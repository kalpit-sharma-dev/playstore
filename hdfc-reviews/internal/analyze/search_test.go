package analyze

import (
	"testing"

	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/internal/store"
)

func TestSearchReviewsFiltersAndPaginates(t *testing.T) {
	android := &store.ReviewBundle{Reviews: []store.Review{
		{ID: "a1", Platform: "android", Score: 1, Date: "2026-12-01", Text: "login failed", UserName: "u1", Version: "11.1.0"},
		{ID: "a2", Platform: "android", Score: 2, Date: "2026-12-02", Text: "crash on open", UserName: "u2", Version: "11.0.0"},
		{ID: "a3", Platform: "android", Score: 1, Date: "2026-12-03", Text: "upi pending", UserName: "u3", Version: "11.1.0"},
	}}
	ios := &store.ReviewBundle{Reviews: []store.Review{
		{ID: "i1", Platform: "ios", Score: 1, Date: "2026-12-04", Text: "login loop", Title: "bad", UserName: "u4", Version: "11.1.0"},
	}}

	rows, total, facets := SearchReviews(android, ios, ReviewQuery{Q: "login", Limit: 10})
	if total != 2 {
		t.Fatalf("login total=%d want 2 rows=%v", total, rows)
	}
	rows, total, _ = SearchReviews(android, ios, ReviewQuery{Platform: "ios", Limit: 10})
	if total != 1 || rows[0].ID != "i1" {
		t.Fatalf("ios filter total=%d", total)
	}
	rows, total, _ = SearchReviews(android, ios, ReviewQuery{Version: "11.1.0", Limit: 1, Offset: 0})
	if total != 3 || len(rows) != 1 {
		t.Fatalf("version page total=%d len=%d", total, len(rows))
	}
	if facets == nil || facets["themes"] == nil {
		t.Fatal("expected facets")
	}
}
