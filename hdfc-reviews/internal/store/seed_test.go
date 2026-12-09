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

func TestSeedFromBytes(t *testing.T) {
	st, err := Open("", "")
	if err != nil {
		t.Fatal(err)
	}
	android := []byte(`{"platform":"android","reviews":[{"id":"1","score":1,"text":"x","date":"2026-01-01"}]}`)
	ios := []byte(`{"platform":"ios","reviews":[{"id":"2","score":1,"text":"y","date":"2026-01-01"}]}`)
	if err := st.SeedFromBytes(android, ios); err != nil {
		t.Fatal(err)
	}
	meta := st.Meta()
	if meta.AndroidCount != 1 || meta.IOSCount != 1 {
		t.Fatalf("meta=%+v", meta)
	}
}
