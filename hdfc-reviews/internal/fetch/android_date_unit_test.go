package fetch

import "testing"

func TestPlayDateUnixSeconds(t *testing.T) {
	// Real shape from Play batchexecute: [unixSeconds, nanosFraction]
	got := playDate([]any{float64(1_796_538_238), float64(310_000_000)})
	if got != "2026-12-06T06:23:58Z" {
		t.Fatalf("got %q", got)
	}
	if playDate(nil) != "" {
		t.Fatal("nil should be empty")
	}
}
