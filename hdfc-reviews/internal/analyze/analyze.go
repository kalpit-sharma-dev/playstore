package analyze

import (
	"regexp"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/internal/store"
)

type Category struct {
	ID       string
	Name     string
	Severity string
	Summary  string
	Owner    string
	Patterns []*regexp.Regexp
}

var categories = []Category{
	{ID: "login_auth", Name: "Login / Authentication failures", Severity: "P0", Summary: "Users cannot reach banking features: login hangs, MPIN/biometric loops, mid-session logout.", Owner: "Mobile + Identity", Patterns: comps(`\blogin\b`, `\bsign\s?-?in\b`, `\bregistration\b`, `\bmpin\b`, `\bm-?pin\b`, `\botp\b`, `\bbiometric\b`, `\bfingerprint\b`, `\bface\s?id\b`, `\bpassword\b`, `\bsession\b`, `\bcannot log`, `\bcan'?t log`, `लॉगिन`)},
	{ID: "crash_stability", Name: "App crash / freeze / won't open", Severity: "P0", Summary: "App freezes on splash, refuses to open, or only recovers after reinstall.", Owner: "Mobile + Release Eng", Patterns: comps(`\bcrash`, `\bforce.?clos`, `\bfreezes?\b`, `\bfreezing\b`, `\bhang`, `\bnot open`, `\bwon'?t open`, `\bstuck\b`, `\bnot working\b`, `\bnot responding\b`, `\bblank\b`, `\bunable to (use|access|open)\b`, `\bcan'?t (open|use|access)\b`, `\bnever.{0,24}open\b`, `नहीं खुल`)},
	{ID: "network_errors", Name: "Network / connectivity / timeout errors", Severity: "P0", Summary: "False slow network, endless loading, opaque try-again errors.", Owner: "Mobile + Backend", Patterns: comps(`\bnetwork\b`, `\binternet\b`, `\bslow(ly)?\b`, `\bloading\b`, `\btimeout\b`, `\bconnection\b`, `\bserver\b`, `\btry again\b`)},
	{ID: "upi_payments", Name: "UPI / payments / transfers", Severity: "P1", Summary: "UPI pending/failed clarity and transfer issues.", Owner: "Payments", Patterns: comps(`\bupi\b`, `\bpayment\b`, `\btransfer\b`, `\bneft\b`, `\bimps\b`)},
	{ID: "cards", Name: "Credit / debit card management issues", Severity: "P1", Summary: "Card PIN, rewards, bill-pay friction.", Owner: "Cards", Patterns: comps(`\bcredit card\b`, `\bdebit card\b`, `\bcards?\b`)},
	{ID: "update_install", Name: "Update / install / device compatibility", Severity: "P1", Summary: "Post-update regressions and install failures.", Owner: "Release Eng", Patterns: comps(`\bupdate\b`, `\binstall\b`, `\breinstall\b`)},
	{ID: "ux_performance", Name: "Poor UX / design / performance", Severity: "P2", Summary: "Lag, confusing UI, complicated flows.", Owner: "Design + Mobile", Patterns: comps(`\blag`, `\bui\b`, `\bux\b`, `\bdesign\b`, `\bconfus`, `\bcomplicat`, `\bworst app\b`)},
	{ID: "customer_support", Name: "Customer support / complaint resolution", Severity: "P2", Summary: "Support dead-ends and unresolved complaints.", Owner: "Support", Patterns: comps(`\bcustomer care\b`, `\bsupport\b`, `\bhelpline\b`, `\bcomplaint\b`)},
}

// Praise themes for 4★/5★ reviews (what made customers happy).
var praiseCategories = []Category{
	{ID: "ease_of_use", Name: "Easy to use / simple", Severity: "Happy", Summary: "Customers praise simple navigation and ease of banking.", Owner: "Product + Design", Patterns: comps(`\beasy\b`, `\bsimple\b`, `\bconvenient\b`, `\buser.?friendly\b`, `\bsmooth\b`, `\bhassle.?free\b`)},
	{ID: "speed_performance", Name: "Fast / responsive", Severity: "Happy", Summary: "App feels fast and responsive for everyday tasks.", Owner: "Mobile", Patterns: comps(`\bfast\b`, `\bquick\b`, `\bspeed\b`, `\binstant\b`, `\bspeedy\b`)},
	{ID: "upi_payments_love", Name: "UPI / payments work well", Severity: "Happy", Summary: "Payments and UPI transfers succeed reliably.", Owner: "Payments", Patterns: comps(`\bupi\b`, `\bpayment\b`, `\btransfer\b`, `\btransaction\b`)},
	{ID: "features_utility", Name: "Useful features / services", Severity: "Happy", Summary: "Feature set (cards, statements, FD, etc.) meets needs.", Owner: "Product", Patterns: comps(`\bfeature\b`, `\buseful\b`, `\bservice\b`, `\bbanking\b`, `\bstatement\b`, `\bfixed deposit\b`, `\bfd\b`)},
	{ID: "ui_design_love", Name: "UI / design / look", Severity: "Happy", Summary: "Visual design and layout appreciated.", Owner: "Design", Patterns: comps(`\bdesign\b`, `\bui\b`, `\binterface\b`, `\blook\b`, `\bbeautiful\b`, `\bclean\b`, `\bmodern\b`)},
	{ID: "reliability_love", Name: "Reliable / stable", Severity: "Happy", Summary: "App works consistently without crashes.", Owner: "Mobile", Patterns: comps(`\breliable\b`, `\bstable\b`, `\bworks?\s+(well|fine|great|perfect)\b`, `\bno\s+issue\b`, `\bperfect\b`)},
	{ID: "support_love", Name: "Good support / help", Severity: "Happy", Summary: "Support or in-app help resolved issues.", Owner: "Support", Patterns: comps(`\bsupport\b`, `\bhelp\b`, `\bcustomer\s+care\b`, `\bresolv`)},
	{ID: "overall_love", Name: "Overall love / recommend", Severity: "Happy", Summary: "General satisfaction and recommendations.", Owner: "Brand", Patterns: comps(`\bgreat\b`, `\bexcellent\b`, `\bawesome\b`, `\blove\b`, `\bbest\b`, `\brecommend\b`, `\bamazing\b`, `\bgood\s+app\b`, `\bnice\s+app\b`)},
}

func comps(xs ...string) []*regexp.Regexp {
	out := make([]*regexp.Regexp, 0, len(xs))
	for _, x := range xs {
		out = append(out, regexp.MustCompile(`(?i)`+x))
	}
	return out
}

func categorize(text string) []string {
	var tags []string
	for _, c := range categories {
		for _, p := range c.Patterns {
			if p.MatchString(text) {
				tags = append(tags, c.ID)
				break
			}
		}
	}
	if len(tags) == 0 {
		return []string{"other"}
	}
	return tags
}

func categorizePraise(text string) []string {
	var tags []string
	for _, c := range praiseCategories {
		for _, p := range c.Patterns {
			if p.MatchString(text) {
				tags = append(tags, c.ID)
				break
			}
		}
	}
	if len(tags) == 0 {
		return []string{"praise_other"}
	}
	return tags
}

func nameOf(id string) string {
	for _, c := range categories {
		if c.ID == id {
			return c.Name
		}
	}
	for _, c := range praiseCategories {
		if c.ID == id {
			return c.Name
		}
	}
	if id == "praise_other" {
		return "General praise / unspecified"
	}
	return "Other / unclear / general dissatisfaction"
}

// BuildDashboard produces the dashboard-data payload expected by the UI.
// rangeKey: 1d|7d|30d|90d|365d|all|monthwise; month (YYYY-MM) optional for monthwise.
func BuildDashboard(android, ios *store.ReviewBundle, rangeKey, month string) map[string]any {
	now := time.Now().UTC()
	from, to, label := rangeWindow(rangeKey, now)
	if rangeKey == "monthwise" && month != "" {
		if t, err := time.Parse("2006-01", month); err == nil {
			from = t
			to = t.AddDate(0, 1, 0).Add(-time.Nanosecond)
			label = "Month " + month
		}
	}

	aReviews := filterReviews(nil, android, from, to)
	iReviews := filterReviews(nil, ios, from, to)
	tagReviews(aReviews)
	tagReviews(iReviews)

	aLow := filterScores(aReviews, 1, 2)
	iLow := filterScores(iReviews, 1, 2)
	aHappy := filterScores(aReviews, 4, 5)
	iHappy := filterScores(iReviews, 4, 5)
	aMixed := filterScores(aReviews, 3)
	iMixed := filterScores(iReviews, 3)

	all := append(append([]store.Review{}, aReviews...), iReviews...)
	sort.Slice(all, func(i, j int) bool { return all[i].Date > all[j].Date })

	// Issues / fix plan stay focused on painful 1★/2★ feedback, now combined Android+iOS.
	lowAll := append(append([]store.Review{}, aLow...), iLow...)
	issues := buildIssues(lowAll)
	stampIssuePlatforms(issues, lowAll)
	attachImpact(issues)
	fixPlan := buildFixPlan(issues)
	insights := buildInsights(issues, len(lowAll), aReviews, iReviews)
	sentiment := buildSentiment(aReviews, iReviews, aHappy, iHappy, aLow, iLow, aMixed, iMixed)
	replies := replyStats(aReviews)
	pulse := buildPulse(aReviews, iReviews, aLow, iLow, issues, replies)

	aBy := scoreByMap(aReviews)
	iBy := scoreByMap(iReviews)

	meta := map[string]any{
		"appName":         pick(android, func(b *store.ReviewBundle) string { return b.AppName }, "HDFC Bank App: Banking & Cards"),
		"appId":           pick(android, func(b *store.ReviewBundle) string { return b.AppID.String() }, "com.hdfcbank.android.now"),
		"playUrl":         "https://play.google.com/store/apps/details?id=com.hdfcbank.android.now&hl=en_IN&gl=IN",
		"iosAppId":        pick(ios, func(b *store.ReviewBundle) string { return b.AppID.String() }, "6504402552"),
		"iosBundleId":     pick(ios, func(b *store.ReviewBundle) string { return b.BundleID }, "com.hdfcbank.ios.now"),
		"iosUrl":          pick(ios, func(b *store.ReviewBundle) string { return b.URL }, "https://apps.apple.com/in/app/id6504402552"),
		"iosTitle":        pick(ios, func(b *store.ReviewBundle) string { return first(b.Title, b.AppName) }, "HDFC Bank App: Banking & Cards"),
		"iosScore":        pickF(ios, func(b *store.ReviewBundle) float64 { return firstF(b.Score, b.AppScore) }),
		"iosVersion":      pick(ios, func(b *store.ReviewBundle) string { return first(b.Version, b.AppVersion) }, ""),
		"appScore":        pickF(android, func(b *store.ReviewBundle) float64 { return firstF(b.AppScore, b.Score) }),
		"appVersion":      pick(android, func(b *store.ReviewBundle) string { return first(b.AppVersion, b.Version) }, ""),
		"appRatings":      pickI(android, func(b *store.ReviewBundle) int { return b.AppRatings }),
		"total":           len(aReviews),
		"byScore":         aBy,
		"androidTotal":    len(aReviews),
		"androidByScore":  aBy,
		"androidLowStar":  len(aLow),
		"androidHappy":    len(aHappy),
		"iosTotal":        len(iReviews),
		"iosByScore":      iBy,
		"iosLowStar":      len(iLow),
		"iosHappy":        len(iHappy),
		"combinedTotal":   len(all),
		"ratingsIncluded": []int{1, 2, 3, 4, 5},
		"days":            lookbackDays(from, to, android),
		"windowLabel":     label,
		"fetchedLabel":         dataFetchedLabel(android, ios),
		"androidFetchedLabel":  bundleFetchedLabel(android),
		"iosFetchedLabel":      bundleFetchedLabel(ios),
		"generatedLabel":       time.Now().In(time.FixedZone("IST", 19800)).Format("2/1/2006, 3:04:05 pm") + " IST",
		"note":            "Public store feeds 1★–5★ + optional imported data. Fix plan sized from 1★/2★. Device model requires Play Console.",
		"iosApiNote":      pick(ios, func(b *store.ReviewBundle) string { return b.APINote }, ""),
		"slowPct":         pctMention(lowAll, `(?i)\bslow\b|\bloading\b`),
		"pulse":           pulse,
		"range":           rangeKey,
		"rangeLabel":      label,
		"month":           month,
		"versionCoverage": versionCoverage(aReviews, iReviews),
	}

	cross := map[string]any{
		"android": map[string]any{
			"count":            len(aReviews),
			"byScore":          aBy,
			"themes":           themeCounts(aLow),
			"happyThemes":      praiseThemeCounts(aHappy),
			"versions":         versionTop(aReviews, 12),
			"developerReplies": replies,
		},
		"ios": map[string]any{
			"count":       len(iReviews),
			"byScore":     iBy,
			"themes":      themeCounts(iLow),
			"happyThemes": praiseThemeCounts(iHappy),
			"apiNote":     meta["iosApiNote"],
		},
		"playConsole": map[string]any{"available": false, "reason": "Use Play Console credentials for device/OS"},
	}

	// months always from unfiltered platform history so the month-wise picker stays useful
	var zero time.Time
	monthSource := append([]store.Review{}, filterReviews(nil, android, zero, zero)...)
	monthSource = filterReviews(monthSource, ios, zero, zero)
	for i := range monthSource {
		if len(monthSource[i].Date) >= 10 {
			monthSource[i].Date = monthSource[i].Date[:10]
		}
	}

	byRating := map[string]any{}
	for score := 1; score <= 5; score++ {
		byRating[strconv.Itoa(score)] = map[string]any{"weeklyVolume": weekly(filterScore(aReviews, score))}
	}

	// Alerts always use full history (not the UI range filter) so regressions stay visible.
	// Size alerts from 1★/2★ only — 4★/5★ volume would drown issue spikes after all-ratings fetch.
	fullA := filterReviews(nil, android, zero, zero)
	fullI := filterReviews(nil, ios, zero, zero)
	tagReviews(fullA)
	tagReviews(fullI)
	fullLow := append(append([]store.Review{}, filterScores(fullA, 1, 2)...), filterScores(fullI, 1, 2)...)
	alerts := BuildAlerts(fullLow, now)
	markers := VersionMarkers(aReviews, 8)

	return map[string]any{
		"meta":           meta,
		"combined":       map[string]any{"primaryCounts": themeCounts(aLow), "weeklyVolume": weekly(aReviews), "happyCounts": praiseThemeCounts(aHappy)},
		"pulse":          pulse,
		"byRating":       byRating,
		"sentiment":      sentiment,
		"insights":       insights,
		"fixPlan":        fixPlan,
		"issueDetails":   issues,
		"signalLexicon":  signalLexicon(aLow),
		"words":          topWords(aLow, 48),
		"happyWords":     topWords(aHappy, 36),
		"iosWords":       topWords(iLow, 24),
		"iosHappyWords":  topWords(iHappy, 18),
		"lengthBuckets":  lengthBuckets(aReviews),
		"versions":       versionTop(aReviews, 12),
		"iosVersions":    versionTop(iReviews, 8),
		"iosThemes":      themeCounts(iLow),
		"iosHappyThemes": praiseThemeCounts(iHappy),
		"daily":          daily(aReviews),
		"reviews":        all,
		"crossPlatform":  cross,
		"months":         monthBuckets(monthSource),
		"alerts":         alerts,
		"versionMarkers": markers,
	}
}

func daily(reviews []store.Review) []map[string]any {
	m := map[string]int{}
	for _, r := range reviews {
		if len(r.Date) < 10 {
			continue
		}
		m[r.Date[:10]]++
	}
	keys := make([]string, 0, len(m))
	for k := range m {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	out := make([]map[string]any, 0, len(keys))
	for _, k := range keys {
		out = append(out, map[string]any{"date": k, "count": m[k]})
	}
	return out
}

func rangeWindow(key string, now time.Time) (from, to time.Time, label string) {
	to = now
	switch strings.ToLower(key) {
	case "1d", "day":
		from = now.AddDate(0, 0, -1)
		label = "Last 1 day"
	case "7d", "week":
		from = now.AddDate(0, 0, -7)
		label = "Last 7 days"
	case "30d", "month":
		from = now.AddDate(0, 0, -30)
		label = "Last 30 days"
	case "90d", "quarter":
		from = now.AddDate(0, 0, -90)
		label = "Last quarter (90 days)"
	case "365d", "year":
		from = now.AddDate(0, 0, -365)
		label = "Last year"
	case "monthwise", "by-month":
		// full history; UI uses months list
		from = time.Time{}
		label = "Month-wise (all months)"
	default: // all
		from = time.Time{}
		label = "All available data"
	}
	return from, to, label
}

func filterReviews(dst []store.Review, b *store.ReviewBundle, from, to time.Time) []store.Review {
	if b == nil {
		return dst
	}
	for _, r := range b.Reviews {
		if r.Score < 1 || r.Score > 5 {
			continue
		}
		if !from.IsZero() || !to.IsZero() {
			ts, err := time.Parse(time.RFC3339, r.Date)
			if err != nil {
				ts, _ = time.Parse("2006-01-02", r.Date)
			}
			if !ts.IsZero() {
				if !from.IsZero() && ts.Before(from) {
					continue
				}
				if !to.IsZero() && ts.After(to) {
					continue
				}
			}
		}
		dst = append(dst, r)
	}
	return dst
}

func filterScores(reviews []store.Review, scores ...int) []store.Review {
	want := map[int]struct{}{}
	for _, s := range scores {
		want[s] = struct{}{}
	}
	out := make([]store.Review, 0, len(reviews)/2)
	for _, r := range reviews {
		if _, ok := want[r.Score]; ok {
			out = append(out, r)
		}
	}
	return out
}

func scoreByMap(reviews []store.Review) map[string]int {
	m := map[string]int{"1": 0, "2": 0, "3": 0, "4": 0, "5": 0}
	for _, r := range reviews {
		if r.Score >= 1 && r.Score <= 5 {
			m[strconv.Itoa(r.Score)]++
		}
	}
	return m
}

func buildSentiment(aAll, iAll, aHappy, iHappy, aLow, iLow, aMixed, iMixed []store.Review) map[string]any {
	happyAll := append(append([]store.Review{}, aHappy...), iHappy...)
	lowAll := append(append([]store.Review{}, aLow...), iLow...)
	praise := praiseThemeCounts(happyAll)
	issues := themeCounts(lowAll)
	samplesHappy := evidenceQuotes(happyAll, 8)
	samplesSad := evidenceQuotes(lowAll, 8)
	return map[string]any{
		"happy": map[string]any{
			"label":       "What made customers happy",
			"count":       len(happyAll),
			"android":     len(aHappy),
			"ios":         len(iHappy),
			"pctOfTotal":  pct(len(happyAll), len(aAll)+len(iAll)),
			"themes":      praise,
			"words":       topWords(happyAll, 24),
			"evidence":    samplesHappy,
			"scoreRange":  "4★–5★",
		},
		"issues": map[string]any{
			"label":       "What made customers sad / had issues",
			"count":       len(lowAll),
			"android":     len(aLow),
			"ios":         len(iLow),
			"pctOfTotal":  pct(len(lowAll), len(aAll)+len(iAll)),
			"themes":      issues,
			"words":       topWords(lowAll, 24),
			"evidence":    samplesSad,
			"scoreRange":  "1★–2★",
		},
		"mixed": map[string]any{
			"label":      "Mixed / neutral",
			"count":      len(aMixed) + len(iMixed),
			"android":    len(aMixed),
			"ios":        len(iMixed),
			"pctOfTotal": pct(len(aMixed)+len(iMixed), len(aAll)+len(iAll)),
			"scoreRange": "3★",
		},
		"byScore": map[string]any{
			"android": scoreByMap(aAll),
			"ios":     scoreByMap(iAll),
			"combined": scoreByMap(append(append([]store.Review{}, aAll...), iAll...)),
		},
	}
}

func praiseThemeCounts(reviews []store.Review) []map[string]any {
	m := map[string]*struct {
		ID, Name string
		Count    int
	}{}
	for _, r := range reviews {
		text := strings.TrimSpace(r.Title + " " + r.Text)
		tags := categorizePraise(text)
		id := tags[0]
		if m[id] == nil {
			m[id] = &struct {
				ID, Name string
				Count    int
			}{ID: id, Name: nameOf(id)}
		}
		m[id].Count++
	}
	out := make([]map[string]any, 0, len(m))
	for _, v := range m {
		out = append(out, map[string]any{"id": v.ID, "name": v.Name, "count": v.Count})
	}
	sort.Slice(out, func(i, j int) bool { return out[i]["count"].(int) > out[j]["count"].(int) })
	return out
}

func tagReviews(list []store.Review) {
	for i := range list {
		list[i].Title = CleanReviewText(list[i].Title)
		list[i].Text = CleanReviewText(list[i].Text)
		tags := categorize(strings.TrimSpace(list[i].Title + " " + list[i].Text))
		list[i].Tags = tags
		list[i].Primary = tags[0]
		list[i].PrimaryName = nameOf(tags[0])
		if len(list[i].Date) >= 10 {
			list[i].Date = list[i].Date[:10]
		}
	}
}

func buildIssues(reviews []store.Review) []map[string]any {
	byPrimary := map[string][]store.Review{}
	for _, r := range reviews {
		byPrimary[r.Primary] = append(byPrimary[r.Primary], r)
	}
	out := []map[string]any{}
	for _, c := range categories {
		rows := byPrimary[c.ID]
		one, two := scoreSplit(rows)
		evidence := evidenceQuotes(rows, 6)
		slim := make([]map[string]any, 0, len(rows))
		for _, r := range rows {
			slim = append(slim, map[string]any{
				"id": r.ID, "score": r.Score, "date": r.Date, "userName": r.UserName,
				"thumbsUp": r.ThumbsUp, "version": r.Version, "text": r.Text, "platform": r.Platform,
			})
		}
		out = append(out, map[string]any{
			"id": c.ID, "name": c.Name, "severity": c.Severity, "summary": c.Summary, "ownerHint": c.Owner,
			"primaryCount": len(rows), "oneStar": one, "twoStar": two,
			"pctPrimary": pct(len(rows), len(reviews)), "multiCount": len(rows),
			"rootCauses": defaultRootCauses(c.ID), "howToVerify": defaultVerify(c.ID),
			"doneWhen": defaultDone(c.ID), "telemetry": defaultTelemetry(c.ID),
			"evidence": evidence, "reviews": slim,
		})
	}
	// other
	rows := byPrimary["other"]
	one, two := scoreSplit(rows)
	out = append(out, map[string]any{
		"id": "other", "name": nameOf("other"), "severity": "P2", "summary": "Unclear / general dissatisfaction.",
		"ownerHint": "Product", "primaryCount": len(rows), "oneStar": one, "twoStar": two,
		"pctPrimary": pct(len(rows), len(reviews)), "multiCount": len(rows),
		"rootCauses": []string{"Unstructured feedback"}, "howToVerify": []string{"Sample weekly"},
		"doneWhen": []string{"Other share declines"}, "telemetry": []string{"review_other_rate"},
		"evidence": evidenceQuotes(rows, 4), "reviews": []any{},
	})
	sort.Slice(out, func(i, j int) bool {
		return out[i]["primaryCount"].(int) > out[j]["primaryCount"].(int)
	})
	return out
}

func buildFixPlan(issues []map[string]any) []map[string]any {
	ranked := append([]map[string]any{}, issues...)
	sort.SliceStable(ranked, func(i, j int) bool {
		return toFloat(ranked[i]["impact"]) > toFloat(ranked[j]["impact"])
	})
	out := []map[string]any{}
	for _, is := range ranked {
		id, _ := is["id"].(string)
		if id == "" || id == "other" {
			continue
		}
		n, _ := is["primaryCount"].(int)
		if n == 0 {
			continue
		}
		out = append(out, map[string]any{
			"id": "fix-" + id, "issueId": id, "priority": is["severity"], "theme": is["name"],
			"title": is["name"], "reviews": n, "impact": is["impact"],
			"androidCount": is["androidCount"], "iosCount": is["iosCount"],
			"rootCauses": is["rootCauses"], "howToVerify": is["howToVerify"],
			"telemetry": is["telemetry"], "evidence": is["evidence"],
			"ownerHint": is["ownerHint"],
			"actions": [][]string{
				{fmtString(is["ownerHint"]), "Ship a measurable fix for this theme", "Theme share drops for 2 release cycles"},
				{"QA", "Verify critical journeys on latest build", "No P0 repro on current store version"},
			},
		})
		if len(out) >= 8 {
			break
		}
	}
	return out
}

func buildInsights(issues []map[string]any, total int, aReviews, iReviews []store.Review) []map[string]any {
	find := func(id string) map[string]any {
		for _, is := range issues {
			if is["id"] == id {
				return is
			}
		}
		return map[string]any{"pctPrimary": 0, "name": id, "primaryCount": 0, "impact": 0}
	}
	net, login, crash := find("network_errors"), find("login_auth"), find("crash_stability")
	rel := toFloat(net["pctPrimary"]) + toFloat(login["pctPrimary"]) + toFloat(crash["pctPrimary"])
	topName := "issues"
	topN := 0
	if len(issues) > 0 {
		topName = fmtString(issues[0]["name"])
		if n, ok := issues[0]["primaryCount"].(int); ok {
			topN = n
		}
	}
	iosLow := 0
	for _, r := range iReviews {
		if r.Score <= 2 {
			iosLow++
		}
	}
	return []map[string]any{
		{"title": "Fix the highest-impact reliability theme first", "body": topName + " is the top ranked issue (" + strconv.Itoa(topN) + " primary 1★/2★ comments). Network, crash, and login together are " + trimFloat(rel) + "% of the issue set."},
		{"title": "Unblock open → login before feature polish", "body": "Customers who cannot open or sign in never reach UPI, cards, or statements. Treat crash, network, and login as one funnel."},
		{"title": "iOS shows the same pain on a smaller sample", "body": "Public iOS reviews in this window include " + strconv.Itoa(iosLow) + " issue comments. Shared mobile work beats platform-only patches. Device/OS still needs Console credentials."},
	}
}

func themeCounts(reviews []store.Review) []map[string]any {
	m := map[string]*struct {
		ID, Name       string
		Count, One, Two int
	}{}
	for _, r := range reviews {
		id := r.Primary
		if id == "" {
			id = "other"
		}
		if m[id] == nil {
			m[id] = &struct {
				ID, Name       string
				Count, One, Two int
			}{ID: id, Name: nameOf(id)}
		}
		m[id].Count++
		if r.Score == 1 {
			m[id].One++
		} else {
			m[id].Two++
		}
	}
	out := make([]map[string]any, 0, len(m))
	for _, v := range m {
		out = append(out, map[string]any{"id": v.ID, "name": v.Name, "count": v.Count, "one": v.One, "two": v.Two})
	}
	sort.Slice(out, func(i, j int) bool { return out[i]["count"].(int) > out[j]["count"].(int) })
	return out
}

func versionTop(reviews []store.Review, n int) []map[string]any {
	m := map[string]int{}
	for _, r := range reviews {
		v := r.Version
		if v == "" {
			v = "unknown"
		}
		m[v]++
	}
	type kv struct {
		k string
		v int
	}
	arr := make([]kv, 0, len(m))
	for k, v := range m {
		arr = append(arr, kv{k, v})
	}
	sort.Slice(arr, func(i, j int) bool { return arr[i].v > arr[j].v })
	if len(arr) > n {
		arr = arr[:n]
	}
	out := make([]map[string]any, 0, len(arr))
	for _, x := range arr {
		out = append(out, map[string]any{"version": x.k, "count": x.v, "pct": pct(x.v, len(reviews))})
	}
	return out
}

func weekly(reviews []store.Review) []map[string]any {
	m := map[string]int{}
	for _, r := range reviews {
		if len(r.Date) < 10 {
			continue
		}
		t, err := time.Parse("2006-01-02", r.Date[:10])
		if err != nil {
			continue
		}
		// week start Monday
		weekday := int(t.Weekday())
		if weekday == 0 {
			weekday = 7
		}
		start := t.AddDate(0, 0, -(weekday - 1))
		key := start.Format("2006-01-02")
		m[key]++
	}
	keys := make([]string, 0, len(m))
	for k := range m {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	out := make([]map[string]any, 0, len(keys))
	for _, k := range keys {
		out = append(out, map[string]any{"weekStart": k, "count": m[k]})
	}
	return out
}

func monthBuckets(reviews []store.Review) []map[string]any {
	m := map[string]int{}
	for _, r := range reviews {
		if len(r.Date) >= 7 {
			m[r.Date[:7]]++
		}
	}
	keys := make([]string, 0, len(m))
	for k := range m {
		keys = append(keys, k)
	}
	sort.Slice(keys, func(i, j int) bool { return keys[i] > keys[j] })
	out := make([]map[string]any, 0, len(keys))
	for _, k := range keys {
		out = append(out, map[string]any{"month": k, "count": m[k]})
	}
	return out
}

func topWords(reviews []store.Review, n int) []map[string]any {
	stop := map[string]bool{}
	for _, w := range strings.Fields(`the a an and or but is are was were be been being to of in on for with as at by from this that it i my me we our you your they them their not no yes so if then than very just also only more most all any some can could would should will have has had do does did get got into over after before about when what which who how why hdfc bank app banking mobile money time even still now like make use using used`) {
		stop[w] = true
	}
	counts := map[string]int{}
	for _, r := range reviews {
		seen := map[string]bool{}
		fields := strings.Fields(strings.ToLower(regexp.MustCompile(`[^a-z0-9\s']+`).ReplaceAllString(r.Text, " ")))
		for _, w := range fields {
			if len(w) <= 3 || stop[w] || seen[w] {
				continue
			}
			seen[w] = true
			counts[w]++
		}
	}
	type kv struct {
		k string
		v int
	}
	arr := make([]kv, 0, len(counts))
	for k, v := range counts {
		arr = append(arr, kv{k, v})
	}
	sort.Slice(arr, func(i, j int) bool { return arr[i].v > arr[j].v })
	if len(arr) > n {
		arr = arr[:n]
	}
	out := make([]map[string]any, 0, len(arr))
	for _, x := range arr {
		out = append(out, map[string]any{"word": x.k, "count": x.v})
	}
	return out
}

func lengthBuckets(reviews []store.Review) map[string]any {
	short, med, long := 0, 0, 0
	for _, r := range reviews {
		n := len(r.Text)
		if n < 80 {
			short++
		} else if n < 250 {
			med++
		} else {
			long++
		}
	}
	return map[string]any{"all": map[string]int{"short": short, "medium": med, "long": long}}
}

func signalLexicon(reviews []store.Review) []map[string]any {
	pairs := []struct{ Name, Pat string }{
		{"Slow / loading", `\bslow\b|\bloading\b`},
		{"Crash / freeze", `\bcrash|\bfreeze|\bfreezing`},
		{"Login / MPIN", `\blogin\b|\bmpin\b|\botp\b`},
		{"UPI", `\bupi\b`},
		{"Update", `\bupdate\b`},
	}
	out := []map[string]any{}
	for _, p := range pairs {
		re := regexp.MustCompile(`(?i)` + p.Pat)
		n := 0
		for _, r := range reviews {
			if re.MatchString(r.Text) {
				n++
			}
		}
		out = append(out, map[string]any{"name": p.Name, "count": n, "pct": pct(n, len(reviews))})
	}
	return out
}

func replyStats(reviews []store.Review) map[string]any {
	with := 0
	generic := 0
	re := regexp.MustCompile(`(?i)regret the inconvenience|emailing us at support|write to us`)
	samples := []map[string]any{}
	for _, r := range reviews {
		if strings.TrimSpace(r.ReplyText) == "" {
			continue
		}
		with++
		if re.MatchString(r.ReplyText) {
			generic++
		}
		if len(samples) < 5 && len(r.ReplyText) > 40 {
			samples = append(samples, map[string]any{
				"score": r.Score, "date": r.Date,
				"review": trim(r.Text, 160), "reply": trim(r.ReplyText, 200),
			})
		}
	}
	return map[string]any{
		"withReply": with, "withReplyPct": pct(with, len(reviews)),
		"genericTemplatePct": pct(generic, max(with, 1)), "sampleReplies": samples,
	}
}

func versionCoverage(a, i []store.Review) map[string]any {
	aw := 0
	for _, r := range a {
		if r.Version != "" {
			aw++
		}
	}
	iw := 0
	for _, r := range i {
		if r.Version != "" {
			iw++
		}
	}
	return map[string]any{
		"androidWithVersion": aw, "androidWithVersionPct": pct(aw, max(len(a), 1)),
		"iosWithVersion": iw, "iosWithVersionPct": pct(iw, max(len(i), 1)),
		"deviceModelAvailable": false,
		"deviceModelNote":      "Device model + Android OS require Play Console credentials.",
	}
}

func evidenceQuotes(reviews []store.Review, n int) []map[string]any {
	cp := append([]store.Review{}, reviews...)
	sort.Slice(cp, func(i, j int) bool { return len(cp[i].Text) > len(cp[j].Text) })
	out := []map[string]any{}
	for _, r := range cp {
		text := CleanReviewText(r.Text)
		if IsLowSignalReview(text) || len(text) < 40 {
			continue
		}
		out = append(out, map[string]any{"score": r.Score, "date": r.Date, "thumbsUp": r.ThumbsUp, "text": trim(text, 280)})
		if len(out) >= n {
			break
		}
	}
	return out
}

func scoreSplit(reviews []store.Review) (one, two int) {
	for _, r := range reviews {
		if r.Score == 1 {
			one++
		} else if r.Score == 2 {
			two++
		}
	}
	return
}

func filterScore(reviews []store.Review, score int) []store.Review {
	out := []store.Review{}
	for _, r := range reviews {
		if r.Score == score {
			out = append(out, r)
		}
	}
	return out
}

func pctMention(reviews []store.Review, pat string) float64 {
	re := regexp.MustCompile(pat)
	n := 0
	for _, r := range reviews {
		if re.MatchString(r.Text) {
			n++
		}
	}
	return pct(n, max(len(reviews), 1))
}

func pct(n, d int) float64 {
	if d == 0 {
		return 0
	}
	return float64(int(float64(n)*1000/float64(d))) / 10
}

func pick(b *store.ReviewBundle, f func(*store.ReviewBundle) string, def string) string {
	if b == nil {
		return def
	}
	if v := f(b); v != "" {
		return v
	}
	return def
}
func pickF(b *store.ReviewBundle, f func(*store.ReviewBundle) float64) float64 {
	if b == nil {
		return 0
	}
	return f(b)
}
func pickI(b *store.ReviewBundle, f func(*store.ReviewBundle) int) int {
	if b == nil {
		return 0
	}
	return f(b)
}
func first(a, b string) string {
	if a != "" {
		return a
	}
	return b
}
func firstF(a, b float64) float64 {
	if a != 0 {
		return a
	}
	return b
}
func bundleFetchedLabel(b *store.ReviewBundle) string {
	if b == nil || strings.TrimSpace(b.FetchedAt) == "" {
		return "—"
	}
	ts, err := time.Parse(time.RFC3339, b.FetchedAt)
	if err != nil {
		ts, err = time.Parse(time.RFC3339Nano, b.FetchedAt)
	}
	if err != nil {
		return b.FetchedAt
	}
	return ts.In(time.FixedZone("IST", 19800)).Format("2/1/2006, 3:04:05 pm") + " IST"
}

func dataFetchedLabel(android, ios *store.ReviewBundle) string {
	latest := time.Time{}
	for _, b := range []*store.ReviewBundle{android, ios} {
		if b == nil || b.FetchedAt == "" {
			continue
		}
		ts, err := time.Parse(time.RFC3339, b.FetchedAt)
		if err != nil {
			ts, _ = time.Parse(time.RFC3339Nano, b.FetchedAt)
		}
		if ts.After(latest) {
			latest = ts
		}
	}
	if latest.IsZero() {
		return time.Now().In(time.FixedZone("IST", 19800)).Format("2/1/2006, 3:04:05 pm") + " IST"
	}
	return latest.In(time.FixedZone("IST", 19800)).Format("2/1/2006, 3:04:05 pm") + " IST"
}

func lookbackDays(from, to time.Time, android *store.ReviewBundle) int {
	if !from.IsZero() {
		return int(to.Sub(from).Hours()/24) + 1
	}
	if android != nil && android.Days > 0 {
		return android.Days
	}
	return 200
}
func toFloat(v any) float64 {
	switch t := v.(type) {
	case float64:
		return t
	case int:
		return float64(t)
	default:
		return 0
	}
}
func trimFloat(v float64) string {
	s := strings.TrimRight(strings.TrimRight(formatFloat(v), "0"), ".")
	if s == "" || s == "-" {
		return "0"
	}
	return s
}

func formatFloat(v float64) string {
	return strconv.FormatFloat(v, 'f', 1, 64)
}

func trim(s string, n int) string {
	s = CleanReviewText(s)
	if len(s) <= n {
		return s
	}
	// Avoid cutting mid-rune.
	rs := []rune(s)
	if len(rs) <= n {
		return s
	}
	return string(rs[:n]) + "…"
}

func max(a, b int) int {
	if a > b {
		return a
	}
	return b
}

func defaultRootCauses(id string) []string {
	m := map[string][]string{
		"network_errors":   {"False negative network detection", "Slow bootstrap APIs", "Missing request timeouts"},
		"login_auth":       {"Session invalidation loops", "Biometric/MPIN edge cases", "OTP delivery delays"},
		"crash_stability":  {"Startup race conditions", "Native crash on specific devices", "ANR on main thread I/O"},
		"update_install":   {"Forced update failures", "Migration bugs after upgrade"},
		"cards":            {"PIN set/reset friction", "Rewards CTA gaps"},
		"upi_payments":     {"Pending vs failed ambiguity", "Opaque NPCI error mapping"},
		"ux_performance":   {"Heavy home render", "Confusing navigation"},
		"customer_support": {"No ticket status", "Generic replies"},
	}
	if v, ok := m[id]; ok {
		return v
	}
	return []string{"TBD from telemetry"}
}

func defaultVerify(id string) []string {
	return []string{"Reproduce on latest release", "Compare before/after metrics", "Device matrix smoke"}
}

func defaultDone(id string) []string {
	return []string{"Primary theme share drops for 2 cycles", "No P0 repro in QA"}
}

func defaultTelemetry(id string) []string {
	m := map[string][]string{
		"network_errors":  {"startup_to_login_ms", "home_api_p95", "typed_error_code"},
		"login_auth":      {"auth_fail_reason", "biometric_fail_rate", "mpin_fail_rate"},
		"crash_stability": {"crash_free_users", "anr_rate", "open_fail_rate"},
		"update_install":  {"upgrade_success_rate", "post_update_crash_rate"},
		"cards":           {"card_pin_set_success", "billpay_stale_pending"},
		"upi_payments":    {"upi_pending_ttl", "upi_terminal_state_rate"},
		"ux_performance":  {"home_tti_ms", "task_completion_rate"},
		"customer_support": {"ticket_created_from_app", "outage_banner_impressions"},
	}
	if v, ok := m[id]; ok {
		return v
	}
	return []string{"review_theme_rate"}
}
