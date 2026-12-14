package store

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"strconv"
	"sync"
	"time"
)

// Store keeps Android/iOS reviews in memory only.
// No mkdir / PVC / disk writes. On start, main loads //go:embed seed JSON
// into this store. Optional network refresh via -fetch-on-start / FETCH_ON_START.
type Store struct {
	mu      sync.RWMutex
	android *ReviewBundle
	ios     *ReviewBundle
	meta    Meta
}

func Open(_, _ string) (*Store, error) {
	return &Store{}, nil
}

func (s *Store) Dir() string { return "" }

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

func (s *Store) refreshMetaCounts() {
	if s.android != nil {
		s.meta.AndroidCount = len(s.android.Reviews)
	} else {
		s.meta.AndroidCount = 0
	}
	if s.ios != nil {
		s.meta.IOSCount = len(s.ios.Reviews)
	} else {
		s.meta.IOSCount = 0
	}
	s.meta.UpdatedAt = time.Now().UTC()
	s.meta.Encrypted = false
}

func (s *Store) SaveAndroid(b *ReviewBundle) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	normalizeBundle(b, "android")
	s.android = b
	s.refreshMetaCounts()
	return nil
}

func (s *Store) SaveIOS(b *ReviewBundle) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	normalizeBundle(b, "ios")
	s.ios = b
	s.refreshMetaCounts()
	return nil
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
	return nil
}

// MergeReviews merges by id into the platform bundle (memory only).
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
	if platform == "android" {
		s.android = current
	} else {
		s.ios = current
	}
	s.refreshMetaCounts()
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
	return nil
}

// SeedFromBytes loads embedded (or any) Android/iOS JSON bundles into memory.
func (s *Store) SeedFromBytes(androidJSON, iosJSON []byte) error {
	var firstErr error
	if len(androidJSON) > 0 {
		var bundle ReviewBundle
		if err := json.Unmarshal(androidJSON, &bundle); err != nil {
			firstErr = fmt.Errorf("seed android: %w", err)
		} else {
			for i := range bundle.Reviews {
				bundle.Reviews[i].Platform = "android"
			}
			bundle.Platform = "android"
			if err := s.SaveAndroid(&bundle); err != nil && firstErr == nil {
				firstErr = err
			}
		}
	}
	if len(iosJSON) > 0 {
		var bundle ReviewBundle
		if err := json.Unmarshal(iosJSON, &bundle); err != nil {
			if firstErr == nil {
				firstErr = fmt.Errorf("seed ios: %w", err)
			}
		} else {
			for i := range bundle.Reviews {
				bundle.Reviews[i].Platform = "ios"
			}
			bundle.Platform = "ios"
			if err := s.SaveIOS(&bundle); err != nil && firstErr == nil {
				firstErr = err
			}
		}
	}
	return firstErr
}

// SeedFromDir optionally loads low-star.json / ios-low-star.json if present (read-only; no mkdir).
func (s *Store) SeedFromDir(seedDir string) error {
	s.mu.RLock()
	empty := (s.android == nil || len(s.android.Reviews) == 0) && (s.ios == nil || len(s.ios.Reviews) == 0)
	s.mu.RUnlock()
	if !empty || seedDir == "" {
		return nil
	}
	androidPath := filepath.Join(seedDir, "all-ratings.json")
	if _, err := os.Stat(androidPath); err != nil {
		androidPath = filepath.Join(seedDir, "low-star.json")
	}
	iosPath := filepath.Join(seedDir, "ios-all-ratings.json")
	if _, err := os.Stat(iosPath); err != nil {
		iosPath = filepath.Join(seedDir, "ios-low-star.json")
	}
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
	byScore := map[string]int{"1": 0, "2": 0, "3": 0, "4": 0, "5": 0}
	for i := range b.Reviews {
		b.Reviews[i].Platform = platform
		if s := b.Reviews[i].Score; s >= 1 && s <= 5 {
			byScore[strconv.Itoa(s)]++
		}
	}
	b.Count = len(b.Reviews)
	b.ByScore = byScore
	if b.RatingsIncluded == nil {
		b.RatingsIncluded = []int{1, 2, 3, 4, 5}
	}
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
