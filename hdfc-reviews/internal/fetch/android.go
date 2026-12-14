package fetch

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"

	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/internal/store"
)

type AndroidOptions struct {
	AppID   string
	Lang    string
	Country string
	Days    int
	Max     int // safety cap
}

const playRPC = "oCPfdb"
const playBase = "https://play.google.com"

// FetchAndroid pulls 1★–5★ newest reviews via Play batchexecute (same approach as google-play-scraper).
func FetchAndroid(opts AndroidOptions) (*store.ReviewBundle, error) {
	if opts.AppID == "" {
		opts.AppID = "com.hdfcbank.android.now"
	}
	if opts.Lang == "" {
		opts.Lang = "en"
	}
	if opts.Country == "" {
		opts.Country = "in"
	}
	if opts.Days <= 0 {
		opts.Days = 200
	}
	if opts.Max <= 0 {
		opts.Max = 25000
	}
	cutoff := time.Now().UTC().AddDate(0, 0, -opts.Days)
	client := &http.Client{Timeout: 60 * time.Second}
	seen := map[string]struct{}{}
	var all []store.Review
	pageCap := map[int]int{1: 80, 2: 60, 3: 40, 4: 40, 5: 50}

	for _, stars := range []int{1, 2, 3, 4, 5} {
		token := ""
		maxPages := pageCap[stars]
		for pages := 0; pages < maxPages && len(all) < opts.Max; pages++ {
			batch, next, err := fetchAndroidPage(client, opts, stars, token)
			if err != nil {
				if pages == 0 && stars == 1 {
					return nil, err
				}
				break
			}
			added := 0
			past := false
			for _, r := range batch {
				ts, _ := time.Parse(time.RFC3339, r.Date)
				if !ts.IsZero() && ts.Before(cutoff) {
					past = true
					continue
				}
				if _, ok := seen[r.ID]; ok {
					continue
				}
				seen[r.ID] = struct{}{}
				all = append(all, r)
				added++
			}
			if next == "" || added == 0 && past {
				break
			}
			if past {
				// still may have mixed pages; stop after one past-heavy page
				break
			}
			token = next
			time.Sleep(300 * time.Millisecond)
		}
	}

	byScore := map[string]int{"1": 0, "2": 0, "3": 0, "4": 0, "5": 0}
	for _, r := range all {
		key := fmt.Sprintf("%d", r.Score)
		if _, ok := byScore[key]; ok {
			byScore[key]++
		}
	}

	return &store.ReviewBundle{
		Platform:        "android",
		AppID:           store.FlexString(opts.AppID),
		AppName:         "HDFC Bank App: Banking & Cards",
		Days:            opts.Days,
		CutoffISO:       cutoff.Format(time.RFC3339),
		FetchedAt:       time.Now().UTC().Format(time.RFC3339),
		Count:           len(all),
		ByScore:         byScore,
		RatingsIncluded: []int{1, 2, 3, 4, 5},
		Reviews:         all,
	}, nil
}

func fetchAndroidPage(client *http.Client, opts AndroidOptions, stars int, token string) ([]store.Review, string, error) {
	paging := []any{150}
	if token != "" {
		paging = []any{150, nil, token}
	}
	filters := []any{nil, stars, nil, nil, nil, nil, nil, nil, nil}
	inner := []any{nil, []any{2, 2 /* NEWEST */, paging, nil, filters}, []any{opts.AppID, 7}}
	innerJSON, _ := json.Marshal(inner)
	envelope := []any{[]any{[]any{playRPC, string(innerJSON), nil, "generic"}}}
	body := "f.req=" + url.QueryEscape(mustJSON(envelope))

	u := fmt.Sprintf("%s/_/PlayStoreUi/data/batchexecute?rpcids=%s&hl=%s&gl=%s", playBase, playRPC, opts.Lang, opts.Country)
	req, err := http.NewRequest(http.MethodPost, u, strings.NewReader(body))
	if err != nil {
		return nil, "", err
	}
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded;charset=UTF-8")
	req.Header.Set("User-Agent", "Mozilla/5.0 (compatible; hdfc-reviews-go/1.0)")
	res, err := client.Do(req)
	if err != nil {
		return nil, "", err
	}
	defer res.Body.Close()
	raw, err := io.ReadAll(io.LimitReader(res.Body, 8<<20))
	if err != nil {
		return nil, "", err
	}
	if res.StatusCode >= 400 {
		return nil, "", fmt.Errorf("android fetch %s: %s", res.Status, string(raw[:min(200, len(raw))]))
	}
	text := string(raw)
	if strings.HasPrefix(text, ")]}'") {
		text = strings.TrimSpace(text[4:])
	}
	var outer []any
	if err := json.Unmarshal([]byte(text), &outer); err != nil {
		return nil, "", fmt.Errorf("parse outer: %w", err)
	}
	if len(outer) == 0 {
		return nil, "", nil
	}
	row, _ := outer[0].([]any)
	if len(row) < 3 {
		return nil, "", nil
	}
	payloadStr, _ := row[2].(string)
	if payloadStr == "" {
		return nil, "", nil
	}
	var data []any
	if err := json.Unmarshal([]byte(payloadStr), &data); err != nil {
		return nil, "", err
	}
	if len(data) == 0 || data[0] == nil {
		return nil, "", nil
	}
	list, _ := data[0].([]any)
	reviews := make([]store.Review, 0, len(list))
	for _, item := range list {
		arr, ok := item.([]any)
		if !ok || len(arr) < 5 {
			continue
		}
		id, _ := arr[0].(string)
		user := ""
		if u, ok := arr[1].([]any); ok && len(u) > 0 {
			user, _ = u[0].(string)
		}
		score := toInt(arr[2])
		textRev, _ := arr[4].(string)
		thumbs := 0
		if len(arr) > 6 {
			thumbs = toInt(arr[6])
		}
		version := ""
		if len(arr) > 10 {
			version, _ = arr[10].(string)
		}
		reply := ""
		if len(arr) > 7 {
			if r, ok := arr[7].([]any); ok && len(r) > 1 {
				reply, _ = r[1].(string)
			}
		}
		date := ""
		if len(arr) > 5 {
			date = playDate(arr[5])
		}
		reviews = append(reviews, store.Review{
			ID:        id,
			Platform:  "android",
			UserName:  user,
			Date:      date,
			Score:     score,
			Text:      strings.TrimSpace(textRev),
			ThumbsUp:  thumbs,
			Version:   version,
			ReplyText: reply,
			Source:    "android-play",
		})
	}
	next := ""
	if len(data) > 1 {
		if t, ok := data[1].([]any); ok && len(t) > 1 {
			next, _ = t[1].(string)
		}
	}
	return reviews, next, nil
}

func playDate(v any) string {
	arr, ok := v.([]any)
	if !ok || len(arr) == 0 {
		return ""
	}
	// Play batchexecute date is [unixSeconds, nanosFraction] as numbers.
	// Formatting floats with %v yields scientific notation and breaks parsing.
	sec := floatToInt64(arr[0])
	if sec <= 0 {
		return ""
	}
	var nsec int64
	if len(arr) > 1 {
		frac := floatToInt64(arr[1])
		if frac > 0 && frac < 1_000_000_000 {
			nsec = frac
		}
	}
	return time.Unix(sec, nsec).UTC().Format(time.RFC3339)
}

func floatToInt64(v any) int64 {
	switch t := v.(type) {
	case float64:
		return int64(t)
	case json.Number:
		n, _ := t.Int64()
		return n
	case int64:
		return t
	case int:
		return int64(t)
	case string:
		var n int64
		fmt.Sscanf(t, "%d", &n)
		return n
	default:
		return 0
	}
}

func toInt(v any) int {
	switch t := v.(type) {
	case float64:
		return int(t)
	case json.Number:
		n, _ := t.Int64()
		return int(n)
	case string:
		var n int
		fmt.Sscanf(t, "%d", &n)
		return n
	default:
		return 0
	}
}

func mustJSON(v any) string {
	b, _ := json.Marshal(v)
	return string(b)
}

func min(a, b int) int {
	if a < b {
		return a
	}
	return b
}
