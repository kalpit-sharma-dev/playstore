package analyze

import (
	"testing"
	"time"

	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/internal/store"
)

func TestBuildDashboardAllRatingsSentiment(t *testing.T) {
	now := time.Now().UTC()
	mk := func(score int, text string, daysAgo int) store.Review {
		return store.Review{
			ID:    text[:min(12, len(text))] + string(rune('0'+score)),
			Score: score,
			Text:  text,
			Date:  now.AddDate(0, 0, -daysAgo).Format(time.RFC3339),
		}
	}
	android := &store.ReviewBundle{
		Platform: "android",
		AppName:  "HDFC Bank App: Banking & Cards",
		AppID:    store.FlexString("com.hdfcbank.android.now"),
		Reviews: []store.Review{
			mk(1, "App crash on login every time with OTP failure", 2),
			mk(2, "Network timeout and slow loading forever", 3),
			mk(3, "Okay but sometimes laggy UI design", 4),
			mk(4, "Very easy and convenient banking app", 1),
			mk(5, "Great app fast UPI payments excellent experience", 1),
		},
	}
	ios := &store.ReviewBundle{
		Platform: "ios",
		AppID:    store.FlexString("6504402552"),
		Reviews: []store.Review{
			mk(1, "Cannot login biometric stuck", 2),
			mk(5, "Love this app simple and smooth", 1),
		},
	}

	dash := BuildDashboard(android, ios, "30d", "")
	meta, _ := dash["meta"].(map[string]any)
	if meta["androidTotal"].(int) != 5 {
		t.Fatalf("androidTotal=%v want 5", meta["androidTotal"])
	}
	by, _ := meta["androidByScore"].(map[string]int)
	if by["1"] != 1 || by["5"] != 1 || by["3"] != 1 {
		t.Fatalf("androidByScore=%v", by)
	}
	sent, _ := dash["sentiment"].(map[string]any)
	happy, _ := sent["happy"].(map[string]any)
	issues, _ := sent["issues"].(map[string]any)
	if happy["count"].(int) < 2 {
		t.Fatalf("happy count=%v", happy["count"])
	}
	if issues["count"].(int) < 2 {
		t.Fatalf("issues count=%v", issues["count"])
	}
	themes, _ := happy["themes"].([]map[string]any)
	if len(themes) == 0 {
		t.Fatal("expected happy themes")
	}
	pulse, _ := dash["pulse"].(map[string]any)
	if pulse == nil {
		t.Fatal("expected pulse metrics")
	}
	if pulse["combinedTotal"].(int) != 7 {
		t.Fatalf("combinedTotal=%v", pulse["combinedTotal"])
	}
	issuesList, _ := dash["issueDetails"].([]map[string]any)
	if len(issuesList) == 0 {
		t.Fatal("expected combined issue details")
	}
}

func TestCategorizeOpenAndSlowly(t *testing.T) {
	if got := categorize("Never even open application"); got[0] != "crash_stability" {
		t.Fatalf("open case got %v", got)
	}
	if got := categorize("app good but working very slowly"); got[0] != "network_errors" {
		t.Fatalf("slowly case got %v", got)
	}
}

func min(a, b int) int {
	if a < b {
		return a
	}
	return b
}
