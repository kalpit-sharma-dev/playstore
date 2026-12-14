package analyze

import (
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/internal/store"
)

// ReviewQuery filters/sorts/paginates reviews for the explorer API.
type ReviewQuery struct {
	Q        string
	Platform string // all|android|ios
	Score    string // all|1|2|3|4|5|low|happy
	Theme    string // all|theme id
	Version  string // all|__none__|version
	Sort     string // date-desc|date-asc|thumbs-desc|len-desc
	Limit    int
	Offset   int
}

// SearchReviews returns a page of matching reviews plus total count.
func SearchReviews(android, ios *store.ReviewBundle, q ReviewQuery) (rows []store.Review, total int, facets map[string]any) {
	var zero time.Time
	all := make([]store.Review, 0, 1024)
	all = filterReviews(all, android, zero, zero)
	all = filterReviews(all, ios, zero, zero)
	tagReviews(all)

	if q.Platform == "" {
		q.Platform = "all"
	}
	if q.Score == "" {
		q.Score = "all"
	}
	if q.Theme == "" {
		q.Theme = "all"
	}
	if q.Version == "" {
		q.Version = "all"
	}
	if q.Sort == "" {
		q.Sort = "date-desc"
	}
	if q.Limit <= 0 || q.Limit > 500 {
		q.Limit = 100
	}
	if q.Offset < 0 {
		q.Offset = 0
	}
	needle := strings.ToLower(strings.TrimSpace(q.Q))

	matched := make([]store.Review, 0, len(all)/4)
	themes := map[string]string{}
	versions := map[string]struct{}{}
	for _, r := range all {
		if r.Primary != "" {
			themes[r.Primary] = r.PrimaryName
		}
		if r.Version != "" {
			versions[r.Version] = struct{}{}
		}
		if q.Platform != "all" && r.Platform != q.Platform {
			continue
		}
		if q.Score != "all" {
			switch q.Score {
			case "low":
				if r.Score != 1 && r.Score != 2 {
					continue
				}
			case "happy":
				if r.Score != 4 && r.Score != 5 {
					continue
				}
			default:
				if strconv.Itoa(r.Score) != q.Score {
					continue
				}
			}
		}
		if q.Theme != "all" && r.Primary != q.Theme {
			continue
		}
		if q.Version == "__none__" && r.Version != "" {
			continue
		}
		if q.Version != "all" && q.Version != "__none__" && r.Version != q.Version {
			continue
		}
		if IsLowSignalReview(r.Title + " " + r.Text) {
			continue
		}
		if needle != "" {
			hay := strings.ToLower(strings.Join([]string{
				r.Title, r.Text, r.UserName, r.Version, r.Device, r.PrimaryName, r.Platform, r.OSVersion,
			}, " "))
			if !strings.Contains(hay, needle) {
				continue
			}
		}
		matched = append(matched, r)
	}

	sort.SliceStable(matched, func(i, j int) bool {
		a, b := matched[i], matched[j]
		switch q.Sort {
		case "date-asc":
			return a.Date < b.Date
		case "thumbs-desc":
			if a.ThumbsUp != b.ThumbsUp {
				return a.ThumbsUp > b.ThumbsUp
			}
			return a.Date > b.Date
		case "len-desc":
			la := len(a.Title) + len(a.Text)
			lb := len(b.Title) + len(b.Text)
			if la != lb {
				return la > lb
			}
			return a.Date > b.Date
		default:
			return a.Date > b.Date
		}
	})

	total = len(matched)
	end := q.Offset + q.Limit
	if q.Offset > total {
		q.Offset = total
	}
	if end > total {
		end = total
	}
	rows = matched[q.Offset:end]

	themeList := make([]map[string]string, 0, len(themes))
	for id, name := range themes {
		themeList = append(themeList, map[string]string{"id": id, "name": name})
	}
	sort.Slice(themeList, func(i, j int) bool { return themeList[i]["name"] < themeList[j]["name"] })
	verList := make([]string, 0, len(versions))
	for v := range versions {
		verList = append(verList, v)
	}
	sort.Slice(verList, func(i, j int) bool {
		return verList[i] > verList[j]
	})
	facets = map[string]any{
		"themes":   themeList,
		"versions": verList,
	}
	return rows, total, facets
}
