package analyze

import (
	"fmt"
	"sort"
	"strings"
	"time"

	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/internal/store"
)

// BuildAlerts compares the last 7 days vs the prior 7 days for volume, themes, and versions.
func BuildAlerts(reviews []store.Review, now time.Time) []map[string]any {
	if now.IsZero() {
		now = time.Now().UTC()
	}
	curFrom := now.AddDate(0, 0, -7)
	prevFrom := now.AddDate(0, 0, -14)
	cur := inWindow(reviews, curFrom, now)
	prev := inWindow(reviews, prevFrom, curFrom)

	out := make([]map[string]any, 0)
	curN, prevN := len(cur), len(prev)
	if spike, ratio := isSpike(curN, prevN, 8, 1.5); spike {
		out = append(out, map[string]any{
			"id":       "volume-wow",
			"severity": "P0",
			"kind":     "volume",
			"title":    "1★/2★ volume spiked week-over-week",
			"detail":   fmt.Sprintf("%d issue reviews in last 7d vs %d in prior 7d (×%.1f)", curN, prevN, ratio),
			"current":  curN,
			"previous": prevN,
			"ratio":    trimFloat(ratio),
		})
	}

	for _, row := range themeDelta(cur, prev, 5, 1.6) {
		out = append(out, map[string]any{
			"id":       "theme-" + row.id,
			"severity": row.severity,
			"kind":     "theme",
			"title":    "Theme pressure up: " + row.name,
			"detail":   fmt.Sprintf("%s — %d last 7d vs %d prior (×%.1f)", row.name, row.cur, row.prev, row.ratio),
			"themeId":  row.id,
			"current":  row.cur,
			"previous": row.prev,
			"ratio":    trimFloat(row.ratio),
		})
	}

	for _, row := range versionDelta(cur, prev, 4, 1.7) {
		out = append(out, map[string]any{
			"id":       "version-" + row.id,
			"severity": row.severity,
			"kind":     "version",
			"title":    "Version regression signal: v" + row.id,
			"detail":   fmt.Sprintf("v%s — %d last 7d vs %d prior (×%.1f)", row.id, row.cur, row.prev, row.ratio),
			"version":  row.id,
			"current":  row.cur,
			"previous": row.prev,
			"ratio":    trimFloat(row.ratio),
		})
	}

	sort.Slice(out, func(i, j int) bool {
		si := severityRank(fmt.Sprint(out[i]["severity"]))
		sj := severityRank(fmt.Sprint(out[j]["severity"]))
		if si != sj {
			return si < sj
		}
		return toFloat(out[i]["ratio"]) > toFloat(out[j]["ratio"])
	})
	if len(out) > 12 {
		out = out[:12]
	}
	return out
}

// VersionMarkers returns first-seen week for top app versions (proxy for release timing).
func VersionMarkers(reviews []store.Review, limit int) []map[string]any {
	first := map[string]string{}
	counts := map[string]int{}
	for _, r := range reviews {
		v := strings.TrimSpace(r.Version)
		if v == "" || strings.EqualFold(v, "unknown") {
			continue
		}
		counts[v]++
		if len(r.Date) < 10 {
			continue
		}
		d := r.Date[:10]
		if prev, ok := first[v]; !ok || d < prev {
			first[v] = d
		}
	}
	type kv struct {
		v string
		n int
	}
	arr := make([]kv, 0, len(counts))
	for v, n := range counts {
		arr = append(arr, kv{v, n})
	}
	sort.Slice(arr, func(i, j int) bool { return arr[i].n > arr[j].n })
	if limit <= 0 {
		limit = 8
	}
	if len(arr) > limit {
		arr = arr[:limit]
	}
	out := make([]map[string]any, 0, len(arr))
	for _, x := range arr {
		d := first[x.v]
		week := d
		if t, err := time.Parse("2006-01-02", d); err == nil {
			wd := int(t.Weekday())
			if wd == 0 {
				wd = 7
			}
			week = t.AddDate(0, 0, -(wd - 1)).Format("2006-01-02")
		}
		out = append(out, map[string]any{
			"version":   x.v,
			"count":     x.n,
			"firstSeen": d,
			"weekStart": week,
			"label":     "v" + x.v,
		})
	}
	sort.Slice(out, func(i, j int) bool {
		return fmt.Sprint(out[i]["firstSeen"]) < fmt.Sprint(out[j]["firstSeen"])
	})
	return out
}

type deltaRow struct {
	id, name, severity string
	cur, prev          int
	ratio              float64
}

func themeDelta(cur, prev []store.Review, minCur int, minRatio float64) []deltaRow {
	cMap, pMap := map[string]int{}, map[string]int{}
	for _, r := range cur {
		if r.Primary != "" && r.Primary != "other" {
			cMap[r.Primary]++
		}
	}
	for _, r := range prev {
		if r.Primary != "" && r.Primary != "other" {
			pMap[r.Primary]++
		}
	}
	var rows []deltaRow
	for id, c := range cMap {
		p := pMap[id]
		ok, ratio := isSpike(c, p, minCur, minRatio)
		if !ok {
			continue
		}
		sev := "P1"
		if ratio >= 2.2 || c >= 40 {
			sev = "P0"
		}
		rows = append(rows, deltaRow{id: id, name: nameOf(id), severity: sev, cur: c, prev: p, ratio: ratio})
	}
	sort.Slice(rows, func(i, j int) bool { return rows[i].ratio > rows[j].ratio })
	if len(rows) > 6 {
		rows = rows[:6]
	}
	return rows
}

func versionDelta(cur, prev []store.Review, minCur int, minRatio float64) []deltaRow {
	cMap, pMap := map[string]int{}, map[string]int{}
	for _, r := range cur {
		v := strings.TrimSpace(r.Version)
		if v != "" {
			cMap[v]++
		}
	}
	for _, r := range prev {
		v := strings.TrimSpace(r.Version)
		if v != "" {
			pMap[v]++
		}
	}
	var rows []deltaRow
	for id, c := range cMap {
		p := pMap[id]
		ok, ratio := isSpike(c, p, minCur, minRatio)
		if !ok {
			continue
		}
		sev := "P1"
		if ratio >= 2.5 || c >= 50 {
			sev = "P0"
		}
		rows = append(rows, deltaRow{id: id, name: id, severity: sev, cur: c, prev: p, ratio: ratio})
	}
	sort.Slice(rows, func(i, j int) bool { return rows[i].ratio > rows[j].ratio })
	if len(rows) > 5 {
		rows = rows[:5]
	}
	return rows
}

func isSpike(cur, prev, minCur int, minRatio float64) (bool, float64) {
	if cur < minCur {
		return false, 0
	}
	base := prev
	if base < 1 {
		base = 1
	}
	ratio := float64(cur) / float64(base)
	if prev == 0 && cur >= minCur*2 {
		return true, ratio
	}
	return ratio >= minRatio, ratio
}

func inWindow(reviews []store.Review, from, to time.Time) []store.Review {
	out := make([]store.Review, 0, len(reviews)/8)
	for _, r := range reviews {
		if len(r.Date) < 10 {
			continue
		}
		t, err := time.Parse("2006-01-02", r.Date[:10])
		if err != nil {
			continue
		}
		if !t.Before(from) && t.Before(to) {
			out = append(out, r)
		}
	}
	return out
}

func severityRank(s string) int {
	switch s {
	case "P0":
		return 0
	case "P1":
		return 1
	default:
		return 2
	}
}
