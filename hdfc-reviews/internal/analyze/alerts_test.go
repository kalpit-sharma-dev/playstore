package analyze

import (
	"testing"
	"time"

	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/internal/store"
)

func TestBuildAlertsDetectsThemeSpike(t *testing.T) {
	now := time.Date(2026, 12, 14, 12, 0, 0, 0, time.UTC)
	var reviews []store.Review
	// prior week: few login
	for i := 0; i < 3; i++ {
		reviews = append(reviews, store.Review{
			Date: now.AddDate(0, 0, -10).Format("2006-01-02"),
			Text: "login failed again", Score: 1, Platform: "android",
		})
	}
	// current week: many login
	for i := 0; i < 20; i++ {
		reviews = append(reviews, store.Review{
			Date: now.AddDate(0, 0, -2).Format("2006-01-02"),
			Text: "cannot login to the app", Score: 1, Platform: "android",
		})
	}
	tagReviews(reviews)
	alerts := BuildAlerts(reviews, now)
	if len(alerts) == 0 {
		t.Fatal("expected alerts")
	}
	found := false
	for _, a := range alerts {
		if a["kind"] == "theme" || a["kind"] == "volume" {
			found = true
		}
	}
	if !found {
		t.Fatalf("expected theme/volume alert, got %#v", alerts)
	}
}

func TestBuildAlertsIgnoresHappyVolumeWhenOnlyLowStarPassed(t *testing.T) {
	// Callers must pass 1★/2★ only; this guards the spike math on issue volume.
	now := time.Date(2026, 12, 14, 12, 0, 0, 0, time.UTC)
	var reviews []store.Review
	for i := 0; i < 2; i++ {
		reviews = append(reviews, store.Review{
			Date: now.AddDate(0, 0, -10).Format("2006-01-02"),
			Text: "crash on open", Score: 1, Platform: "android",
		})
	}
	for i := 0; i < 15; i++ {
		reviews = append(reviews, store.Review{
			Date: now.AddDate(0, 0, -1).Format("2006-01-02"),
			Text: "app crash freeze stuck", Score: 1, Platform: "android",
		})
	}
	tagReviews(reviews)
	alerts := BuildAlerts(reviews, now)
	if len(alerts) == 0 {
		t.Fatal("expected issue-volume/theme alerts from 1★ spike")
	}
}

func TestVersionMarkers(t *testing.T) {
	reviews := []store.Review{
		{Version: "11.1.0", Date: "2026-10-01"},
		{Version: "11.1.0", Date: "2026-10-08"},
		{Version: "10.0.0", Date: "2026-06-01"},
	}
	m := VersionMarkers(reviews, 5)
	if len(m) != 2 {
		t.Fatalf("got %d markers", len(m))
	}
}
