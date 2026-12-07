package store

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"sync"
	"time"

	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/internal/secure"
)

type Store struct {
	mu      sync.RWMutex
	dir     string
	key     []byte // nil = plaintext
	android *ReviewBundle
	ios     *ReviewBundle
	meta    Meta
}

func Open(dir, encryptionPassphrase string) (*Store, error) {
	if err := secure.EnsurePrivateDir(dir); err != nil {
		return nil, err
	}
	for _, sub := range []string{"android", "ios", "snapshots", "imports"} {
		if err := secure.EnsurePrivateDir(filepath.Join(dir, sub)); err != nil {
			return nil, err
		}
	}
	s := &Store{dir: dir}
	if encryptionPassphrase != "" {
		s.key = secure.DeriveKey(encryptionPassphrase)
		s.meta.Encrypted = true
	}
	if err := s.load(); err != nil {
		return nil, err
	}
	return s, nil
}

func (s *Store) Dir() string { return s.dir }

func (s *Store) Meta() Meta {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return s.meta
}

func (s *Store) Android() *ReviewBundle {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return cloneBundle(s.android)
}

func (s *Store) IOS() *ReviewBundle {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return cloneBundle(s.ios)
}

func (s *Store) AllReviews() []Review {
	s.mu.RLock()
	defer s.mu.RUnlock()
	out := make([]Review, 0)
	if s.android != nil {
		out = append(out, s.android.Reviews...)
	}
	if s.ios != nil {
		out = append(out, s.ios.Reviews...)
	}
	return out
}

func (s *Store) load() error {
	android, err := s.readBundle(filepath.Join(s.dir, "android", "reviews.json"))
	if err != nil && !os.IsNotExist(err) {
		return err
	}
	ios, err := s.readBundle(filepath.Join(s.dir, "ios", "reviews.json"))
	if err != nil && !os.IsNotExist(err) {
		return err
	}
	meta, err := s.readMeta(filepath.Join(s.dir, "meta.json"))
	if err != nil && !os.IsNotExist(err) {
		return err
	}
	s.android = android
	s.ios = ios
	if meta != nil {
		s.meta = *meta
	}
	s.refreshMetaCounts()
	return nil
}

func (s *Store) refreshMetaCounts() {
	if s.android != nil {
		s.meta.AndroidCount = len(s.android.Reviews)
	}
	if s.ios != nil {
		s.meta.IOSCount = len(s.ios.Reviews)
	}
	s.meta.UpdatedAt = time.Now().UTC()
	s.meta.Encrypted = s.key != nil
}

func (s *Store) readBundle(path string) (*ReviewBundle, error) {
	b, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}
	if s.key != nil || secure.IsEncrypted(b) {
		if s.key == nil {
			return nil, fmt.Errorf("%s is encrypted but DATA_ENCRYPTION_KEY is not set", path)
		}
		plain, err := secure.Decrypt(s.key, b)
		if err != nil {
			return nil, err
		}
		b = plain
	}
	var out ReviewBundle
	if err := json.Unmarshal(b, &out); err != nil {
		return nil, err
	}
	return &out, nil
}

func (s *Store) readMeta(path string) (*Meta, error) {
	b, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}
	if s.key != nil || secure.IsEncrypted(b) {
		if s.key == nil {
			return nil, fmt.Errorf("%s is encrypted but DATA_ENCRYPTION_KEY is not set", path)
		}
		plain, err := secure.Decrypt(s.key, b)
		if err != nil {
			return nil, err
		}
		b = plain
	}
	var m Meta
	if err := json.Unmarshal(b, &m); err != nil {
		return nil, err
	}
	return &m, nil
}

func (s *Store) writeJSON(path string, v any) error {
	raw, err := json.MarshalIndent(v, "", "  ")
	if err != nil {
		return err
	}
	if s.key != nil {
		enc, err := secure.Encrypt(s.key, raw)
		if err != nil {
			return err
		}
		raw = enc
	}
	return secure.WriteFileAtomic(path, raw, 0o600)
}

func (s *Store) SaveAndroid(b *ReviewBundle) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	normalizeBundle(b, "android")
	if err := s.writeJSON(filepath.Join(s.dir, "android", "reviews.json"), b); err != nil {
		return err
	}
	_ = s.writeJSON(filepath.Join(s.dir, "snapshots", fmt.Sprintf("android-%s.json", time.Now().UTC().Format("2006-01-02"))), b)
	s.android = b
	s.refreshMetaCounts()
	return s.writeJSON(filepath.Join(s.dir, "meta.json"), s.meta)
}

func (s *Store) SaveIOS(b *ReviewBundle) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	normalizeBundle(b, "ios")
	if err := s.writeJSON(filepath.Join(s.dir, "ios", "reviews.json"), b); err != nil {
		return err
	}
	_ = s.writeJSON(filepath.Join(s.dir, "snapshots", fmt.Sprintf("ios-%s.json", time.Now().UTC().Format("2006-01-02"))), b)
	s.ios = b
	s.refreshMetaCounts()
	return s.writeJSON(filepath.Join(s.dir, "meta.json"), s.meta)
}

func (s *Store) SetFetchResult(err error) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.meta.LastFetchAt = time.Now().UTC()
	if err != nil {
		s.meta.LastFetchError = err.Error()
	} else {
		s.meta.LastFetchError = ""
	}
	s.refreshMetaCounts()
	return s.writeJSON(filepath.Join(s.dir, "meta.json"), s.meta)
}

// MergeReviews merges by id into the platform bundle.
func (s *Store) MergeReviews(platform string, incoming []Review, meta *ReviewBundle) (*ReviewBundle, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	var current *ReviewBundle
	switch platform {
	case "android":
		current = s.android
	case "ios":
		current = s.ios
	default:
		return nil, fmt.Errorf("unknown platform %s", platform)
	}
	if current == nil {
		current = &ReviewBundle{Platform: platform}
		if meta != nil {
			*current = *meta
			current.Reviews = nil
		}
	}
	byID := map[string]Review{}
	for _, r := range current.Reviews {
		byID[r.ID] = r
	}
	for _, r := range incoming {
		r.Platform = platform
		if r.ID == "" {
			continue
		}
		byID[r.ID] = r
	}
	merged := make([]Review, 0, len(byID))
	for _, r := range byID {
		merged = append(merged, r)
	}
	current.Reviews = merged
	normalizeBundle(current, platform)
	if meta != nil {
		if meta.AppName != "" {
			current.AppName = meta.AppName
		}
		if meta.Title != "" {
			current.Title = meta.Title
		}
		if meta.AppScore != 0 {
			current.AppScore = meta.AppScore
		}
		if meta.Score != 0 {
			current.Score = meta.Score
		}
		if meta.AppVersion != "" {
			current.AppVersion = meta.AppVersion
		}
		if meta.Version != "" {
			current.Version = meta.Version
		}
		if meta.URL != "" {
			current.URL = meta.URL
		}
		if meta.BundleID != "" {
			current.BundleID = meta.BundleID
		}
		if meta.AppID.String() != "" {
			current.AppID = meta.AppID
		}
		if meta.Days != 0 {
			current.Days = meta.Days
		}
		if meta.APINote != "" {
			current.APINote = meta.APINote
		}
	}
	current.FetchedAt = time.Now().UTC().Format(time.RFC3339)
	path := filepath.Join(s.dir, platform, "reviews.json")
	if err := s.writeJSON(path, current); err != nil {
		return nil, err
	}
	_ = s.writeJSON(filepath.Join(s.dir, "snapshots", fmt.Sprintf("%s-%s.json", platform, time.Now().UTC().Format("2006-01-02"))), current)
	if platform == "android" {
		s.android = current
	} else {
		s.ios = current
	}
	s.refreshMetaCounts()
	_ = s.writeJSON(filepath.Join(s.dir, "meta.json"), s.meta)
	return cloneBundle(current), nil
}

func (s *Store) Import(payload ImportPayload) error {
	if payload.Android != nil {
		if err := s.SaveAndroid(payload.Android); err != nil {
			return err
		}
	}
	if payload.IOS != nil {
		if err := s.SaveIOS(payload.IOS); err != nil {
			return err
		}
	}
	if len(payload.Reviews) > 0 {
		var a, i []Review
		for _, r := range payload.Reviews {
			switch r.Platform {
			case "ios":
				i = append(i, r)
			default:
				r.Platform = "android"
				a = append(a, r)
			}
		}
		if len(a) > 0 {
			if _, err := s.MergeReviews("android", a, nil); err != nil {
				return err
			}
		}
		if len(i) > 0 {
			if _, err := s.MergeReviews("ios", i, nil); err != nil {
				return err
			}
		}
	}
	// keep a copy of last import under imports/
	raw, _ := json.MarshalIndent(payload, "", "  ")
	name := filepath.Join(s.dir, "imports", time.Now().UTC().Format("2006-01-02T150405")+".json")
	if s.key != nil {
		enc, err := secure.Encrypt(s.key, raw)
		if err == nil {
			raw = enc
		}
	}
	_ = secure.WriteFileAtomic(name, raw, 0o600)
	return nil
}

// SeedFromDir loads classic low-star.json / ios-low-star.json if store empty.
func (s *Store) SeedFromDir(seedDir string) error {
	s.mu.RLock()
	empty := (s.android == nil || len(s.android.Reviews) == 0) && (s.ios == nil || len(s.ios.Reviews) == 0)
	s.mu.RUnlock()
	if !empty {
		return nil
	}
	androidPath := filepath.Join(seedDir, "low-star.json")
	iosPath := filepath.Join(seedDir, "ios-low-star.json")
	var firstErr error
	if b, err := os.ReadFile(androidPath); err == nil {
		var bundle ReviewBundle
		if err := json.Unmarshal(b, &bundle); err != nil {
			firstErr = fmt.Errorf("seed android: %w", err)
		} else {
			for i := range bundle.Reviews {
				bundle.Reviews[i].Platform = "android"
			}
			bundle.Platform = "android"
			if err := s.SaveAndroid(&bundle); err != nil && firstErr == nil {
				firstErr = fmt.Errorf("seed android save: %w", err)
			}
		}
	}
	if b, err := os.ReadFile(iosPath); err == nil {
		var bundle ReviewBundle
		if err := json.Unmarshal(b, &bundle); err != nil {
			if firstErr == nil {
				firstErr = fmt.Errorf("seed ios: %w", err)
			}
		} else {
			for i := range bundle.Reviews {
				bundle.Reviews[i].Platform = "ios"
			}
			bundle.Platform = "ios"
			if err := s.SaveIOS(&bundle); err != nil && firstErr == nil {
				firstErr = fmt.Errorf("seed ios save: %w", err)
			}
		}
	}
	return firstErr
}

func normalizeBundle(b *ReviewBundle, platform string) {
	if b == nil {
		return
	}
	b.Platform = platform
	one, two := 0, 0
	for i := range b.Reviews {
		b.Reviews[i].Platform = platform
		if b.Reviews[i].Score == 1 {
			one++
		} else if b.Reviews[i].Score == 2 {
			two++
		}
	}
	b.Count = len(b.Reviews)
	b.ByScore = map[string]int{"1": one, "2": two}
	if b.FetchedAt == "" {
		b.FetchedAt = time.Now().UTC().Format(time.RFC3339)
	}
}

func cloneBundle(b *ReviewBundle) *ReviewBundle {
	if b == nil {
		return nil
	}
	raw, _ := json.Marshal(b)
	var out ReviewBundle
	_ = json.Unmarshal(raw, &out)
	return &out
}
