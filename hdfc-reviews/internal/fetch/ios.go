package fetch

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strconv"
	"time"

	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/internal/store"
)

type IOSOptions struct {
	AppID      string
	Country    string
	Days       int
	IssuerID   string // App Store Connect (optional)
	KeyID      string
	PrivateKey string // PEM or .p8 path
}

// FetchIOS prefers App Store Connect when credentials are set; otherwise public RSS.
func FetchIOS(opts IOSOptions) (*store.ReviewBundle, error) {
	if opts.AppID == "" {
		opts.AppID = "6504402552"
	}
	if opts.Country == "" {
		opts.Country = "in"
	}
	if opts.Days <= 0 {
		opts.Days = 200
	}
	if opts.IssuerID != "" && opts.KeyID != "" && opts.PrivateKey != "" {
		bundle, err := FetchIOSConnect(IOSConnectOptions{
			AppID:      opts.AppID,
			IssuerID:   opts.IssuerID,
			KeyID:      opts.KeyID,
			PrivateKey: opts.PrivateKey,
			Days:       opts.Days,
		})
		if err == nil && bundle != nil && bundle.Count > 0 {
			return bundle, nil
		}
		if err != nil {
			fmt.Printf("app store connect unavailable, falling back to public RSS: %v\n", err)
		} else {
			fmt.Printf("app store connect returned 0 reviews, falling back to public RSS\n")
		}
	}
	cutoff := time.Now().UTC().AddDate(0, 0, -opts.Days)
	seen := map[string]struct{}{}
	var all []store.Review

	client := &http.Client{Timeout: 45 * time.Second}

	// Apple public RSS supports pages 1..10
	for page := 1; page <= 10; page++ {
		url := fmt.Sprintf("https://itunes.apple.com/%s/rss/customerreviews/page=%d/id=%s/sortby=mostrecent/json", opts.Country, page, opts.AppID)
		entries, err := fetchIOSPage(client, url)
		if err != nil {
			if page == 1 {
				return nil, err
			}
			break
		}
		if len(entries) == 0 {
			break
		}
		pastCutoff := false
		for _, e := range entries {
			if e.Score < 1 || e.Score > 5 {
				continue
			}
			ts, _ := time.Parse(time.RFC3339, e.Date)
			if !ts.IsZero() && ts.Before(cutoff) {
				pastCutoff = true
				continue
			}
			if _, ok := seen[e.ID]; ok {
				continue
			}
			seen[e.ID] = struct{}{}
			all = append(all, e)
		}
		if pastCutoff {
			break
		}
		time.Sleep(250 * time.Millisecond)
	}

	// helpful sort pass (best effort)
	for page := 1; page <= 10; page++ {
		url := fmt.Sprintf("https://itunes.apple.com/%s/rss/customerreviews/page=%d/id=%s/sortby=mosthelpful/json", opts.Country, page, opts.AppID)
		entries, err := fetchIOSPage(client, url)
		if err != nil || len(entries) == 0 {
			break
		}
		for _, e := range entries {
			if e.Score < 1 || e.Score > 5 {
				continue
			}
			ts, _ := time.Parse(time.RFC3339, e.Date)
			if !ts.IsZero() && ts.Before(cutoff) {
				continue
			}
			if _, ok := seen[e.ID]; ok {
				continue
			}
			seen[e.ID] = struct{}{}
			all = append(all, e)
		}
		time.Sleep(250 * time.Millisecond)
	}

	byScore := map[string]int{"1": 0, "2": 0, "3": 0, "4": 0, "5": 0}
	for _, r := range all {
		key := fmt.Sprintf("%d", r.Score)
		if _, ok := byScore[key]; ok {
			byScore[key]++
		}
	}

	return &store.ReviewBundle{
		Platform:        "ios",
		AppID:           store.FlexString(opts.AppID),
		Title:           "HDFC Bank App: Banking & Cards",
		BundleID:        "com.hdfcbank.ios.now",
		URL:             fmt.Sprintf("https://apps.apple.com/%s/app/id%s", opts.Country, opts.AppID),
		Days:            opts.Days,
		CutoffISO:       cutoff.Format(time.RFC3339),
		FetchedAt:       time.Now().UTC().Format(time.RFC3339),
		Count:           len(all),
		ByScore:         byScore,
		RatingsIncluded: []int{1, 2, 3, 4, 5},
		Reviews:         all,
		APINote:         "Apple public Customer Reviews API returns max 10 pages (≈500 reviews) per sort. Combined mostRecent + mostHelpful, deduped, all star ratings 1★–5★.",
	}, nil
}

func fetchIOSPage(client *http.Client, url string) ([]store.Review, error) {
	req, err := http.NewRequest(http.MethodGet, url, nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("User-Agent", "hdfc-reviews-go/1.0")
	res, err := client.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()
	if res.StatusCode >= 400 {
		b, _ := io.ReadAll(io.LimitReader(res.Body, 2048))
		return nil, fmt.Errorf("ios fetch %s: %s", res.Status, string(b))
	}
	var raw map[string]any
	if err := json.NewDecoder(res.Body).Decode(&raw); err != nil {
		return nil, err
	}
	feed, _ := raw["feed"].(map[string]any)
	if feed == nil {
		return nil, nil
	}
	entries, _ := feed["entry"].([]any)
	out := make([]store.Review, 0, len(entries))
	for _, item := range entries {
		m, ok := item.(map[string]any)
		if !ok {
			continue
		}
		// first entry is often app metadata without rating
		if _, hasRating := m["im:rating"]; !hasRating {
			continue
		}
		id := nestedLabel(m, "id")
		if id == "" {
			if attrs, ok := m["id"].(map[string]any); ok {
				if lab, ok := attrs["label"].(string); ok {
					id = lab
				}
			}
		}
		score := atoi(nestedLabel(m, "im:rating"))
		title := nestedLabel(m, "title")
		text := nestedLabel(m, "content")
		user := ""
		if a, ok := m["author"].(map[string]any); ok {
			user = nestedLabel(a, "name")
		}
		version := nestedLabel(m, "im:version")
		updated := nestedLabel(m, "updated")
		out = append(out, store.Review{
			ID:       id,
			Platform: "ios",
			UserName: user,
			Date:     updated,
			Score:    score,
			Title:    title,
			Text:     text,
			Version:  version,
			Source:   "ios-rss",
		})
	}
	return out, nil
}

func nestedLabel(m map[string]any, key string) string {
	v, ok := m[key]
	if !ok {
		return ""
	}
	switch t := v.(type) {
	case string:
		return t
	case map[string]any:
		if lab, ok := t["label"].(string); ok {
			return lab
		}
	}
	return ""
}

func atoi(s string) int {
	n, _ := strconv.Atoi(s)
	return n
}
