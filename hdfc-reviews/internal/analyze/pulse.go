package analyze

import (
	"sort"
	"strings"
	"time"

	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/internal/store"
)

func severityWeight(sev string) float64 {
	switch strings.ToUpper(sev) {
	case "P0":
		return 3
	case "P1":
		return 2
	default:
		return 1
	}
}

func avgScore(reviews []store.Review) float64 {
	if len(reviews) == 0 {
		return 0
	}
	sum := 0
	for _, r := range reviews {
		sum += r.Score
	}
	return float64(sum) / float64(len(reviews))
}

func round1(v float64) float64 {
	return float64(int(v*10+0.5)) / 10
}

// buildPulse produces executive metrics for the current window.
func buildPulse(aAll, iAll, aLow, iLow []store.Review, issues []map[string]any, replies map[string]any) map[string]any {
	all := append(append([]store.Review{}, aAll...), iAll...)
	low := append(append([]store.Review{}, aLow...), iLow...)
	happyN := 0
	mixedN := 0
	issueN := len(low)
	unanswered := 0
	for _, r := range all {
		switch r.Score {
		case 4, 5:
			happyN++
		case 3:
			mixedN++
		}
	}
	for _, r := range low {
		if strings.TrimSpace(r.ReplyText) == "" {
			unanswered++
		}
	}
	p0 := 0
	for _, is := range issues {
		if is["severity"] == "P0" && is["id"] != "other" {
			if n, ok := is["primaryCount"].(int); ok {
				p0 += n
			}
		}
	}
	total := len(all)
	nps := pct(happyN, max(total, 1)) - pct(issueN, max(total, 1))
	return map[string]any{
		"combinedTotal":   total,
		"androidTotal":    len(aAll),
		"iosTotal":        len(iAll),
		"avgRating":       round1(avgScore(all)),
		"androidAvg":      round1(avgScore(aAll)),
		"iosAvg":          round1(avgScore(iAll)),
		"happyCount":      happyN,
		"issueCount":      issueN,
		"mixedCount":      mixedN,
		"happyPct":        pct(happyN, max(total, 1)),
		"issuePct":        pct(issueN, max(total, 1)),
		"mixedPct":        pct(mixedN, max(total, 1)),
		"npsLike":         round1(nps),
		"p0IssueCount":    p0,
		"p0ShareOfIssues": pct(p0, max(issueN, 1)),
		"unansweredIssues": unanswered,
		"unansweredPct":   pct(unanswered, max(issueN, 1)),
		"replyPct":        replies["withReplyPct"],
		"genericReplyPct": replies["genericTemplatePct"],
		"worstVersion":    worstVersion(aAll, 25),
	}
}

func worstVersion(reviews []store.Review, minN int) map[string]any {
	type agg struct {
		n, low int
	}
	m := map[string]*agg{}
	for _, r := range reviews {
		v := strings.TrimSpace(r.Version)
		if v == "" {
			continue
		}
		if m[v] == nil {
			m[v] = &agg{}
		}
		m[v].n++
		if r.Score <= 2 {
			m[v].low++
		}
	}
	best := ""
	bestRate := -1.0
	bestN := 0
	for v, a := range m {
		if a.n < minN {
			continue
		}
		rate := float64(a.low) / float64(a.n)
		if rate > bestRate || (rate == bestRate && a.n > bestN) {
			best, bestRate, bestN = v, rate, a.n
		}
	}
	if best == "" {
		return map[string]any{"version": "", "issueRate": 0, "count": 0}
	}
	return map[string]any{
		"version":   best,
		"issueRate": round1(bestRate * 100),
		"count":     bestN,
		"lowCount":  m[best].low,
	}
}

func attachImpact(issues []map[string]any) {
	for _, is := range issues {
		n := 0
		if v, ok := is["primaryCount"].(int); ok {
			n = v
		}
		one := 0
		if v, ok := is["oneStar"].(int); ok {
			one = v
		}
		share := 1.0
		if n > 0 {
			share += 0.5 * float64(one) / float64(n)
		}
		impact := float64(n) * severityWeight(fmtString(is["severity"])) * share
		is["impact"] = round1(impact)
	}
	sort.SliceStable(issues, func(i, j int) bool {
		return toFloat(issues[i]["impact"]) > toFloat(issues[j]["impact"])
	})
}

func fmtString(v any) string {
	if s, ok := v.(string); ok {
		return s
	}
	return ""
}

func countPlatform(reviews []store.Review, plat string) int {
	n := 0
	for _, r := range reviews {
		if r.Platform == plat {
			n++
		}
	}
	return n
}

func stampIssuePlatforms(issues []map[string]any, reviews []store.Review) {
	by := map[string][]store.Review{}
	for _, r := range reviews {
		id := r.Primary
		if id == "" {
			id = "other"
		}
		by[id] = append(by[id], r)
	}
	for _, is := range issues {
		id, _ := is["id"].(string)
		rows := by[id]
		is["androidCount"] = countPlatform(rows, "android")
		is["iosCount"] = countPlatform(rows, "ios")
	}
}

func recentIssueShare(reviews []store.Review, days int, now time.Time) float64 {
	if len(reviews) == 0 {
		return 0
	}
	from := now.AddDate(0, 0, -days)
	n := 0
	for _, r := range reviews {
		ts, err := time.Parse("2006-01-02", r.Date)
		if err != nil {
			ts, _ = time.Parse(time.RFC3339, r.Date)
		}
		if !ts.IsZero() && !ts.Before(from) {
			n++
		}
	}
	return pct(n, len(reviews))
}
