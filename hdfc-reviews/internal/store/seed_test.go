package store

import (
	"testing"
)

func TestInMemorySave(t *testing.T) {
	st, err := Open("", "")
	if err != nil {
		t.Fatal(err)
	}
	if err := st.SaveAndroid(&ReviewBundle{
		Platform: "android",
		AppID:    "com.hdfcbank.android.now",
		Reviews: []Review{
			{ID: "a1", Platform: "android", Score: 1, Text: "slow network", Date: "2026-12-01"},
		},
	}); err != nil {
		t.Fatal(err)
	}
	if err := st.SaveIOS(&ReviewBundle{
		Platform: "ios",
		AppID:    "6504402552",
		Reviews: []Review{
			{ID: "i1", Platform: "ios", Score: 1, Text: "crash", Date: "2026-12-01"},
		},
	}); err != nil {
		t.Fatal(err)
	}
	meta := st.Meta()
	if meta.AndroidCount != 1 || meta.IOSCount != 1 {
		t.Fatalf("meta=%+v", meta)
	}
}

func TestSeedFromDirOptional(t *testing.T) {
	st, err := Open("", "")
	if err != nil {
		t.Fatal(err)
	}
	if err := st.SeedFromDir("/workspace/hdfc-reviews"); err != nil {
		t.Fatal(err)
	}
	meta := st.Meta()
	if meta.AndroidCount == 0 || meta.IOSCount == 0 {
		t.Fatalf("expected seed counts, got meta=%+v", meta)
	}
}
