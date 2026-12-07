package store

import (
	"encoding/json"
	"os"
	"path/filepath"
	"testing"
)

func TestSeedFromDir(t *testing.T) {
	dir := t.TempDir()
	st, err := Open(dir, "")
	if err != nil {
		t.Fatal(err)
	}

	androidPath := filepath.Join("/workspace/hdfc-reviews", "low-star.json")
	b, err := os.ReadFile(androidPath)
	t.Logf("read android %v bytes=%d", err, len(b))
	var bundle ReviewBundle
	err = json.Unmarshal(b, &bundle)
	t.Logf("unmarshal android %v count=%d reviews=%d", err, bundle.Count, len(bundle.Reviews))
	if err == nil {
		bundle.Platform = "android"
		if err := st.SaveAndroid(&bundle); err != nil {
			t.Fatalf("save android: %v", err)
		}
	}

	iosPath := filepath.Join("/workspace/hdfc-reviews", "ios-low-star.json")
	b, err = os.ReadFile(iosPath)
	t.Logf("read ios %v bytes=%d", err, len(b))
	var ios ReviewBundle
	err = json.Unmarshal(b, &ios)
	t.Logf("unmarshal ios %v count=%d reviews=%d", err, ios.Count, len(ios.Reviews))
	if err == nil {
		if err := st.SaveIOS(&ios); err != nil {
			t.Fatalf("save ios: %v", err)
		}
	}

	meta := st.Meta()
	t.Logf("meta=%+v", meta)
	if meta.AndroidCount == 0 {
		t.Fatalf("expected android seed, got 0")
	}
	if meta.IOSCount == 0 {
		t.Fatalf("expected ios seed, got 0")
	}
}
