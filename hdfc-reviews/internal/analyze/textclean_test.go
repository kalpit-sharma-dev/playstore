package analyze

import "testing"

func TestCleanReviewTextCollapsesSpam(t *testing.T) {
	cases := []struct {
		in, want string
	}{
		{"worst app...... please fix", "worst app… please fix"},
		{"very .................very bed", "very …very bed"},
		{"login!!!### crash", "login!# crash"},
		{"good    app", "good app"},
		{"  hello  ", "hello"},
		{"app😡😡😡😡😡 bad", "app😡 bad"},
		{"Amazing App 5 *****", "Amazing App 5 *"},
	}
	for _, c := range cases {
		got := CleanReviewText(c.in)
		if got != c.want {
			t.Fatalf("CleanReviewText(%q)=%q want %q", c.in, got, c.want)
		}
	}
}

func TestIsLowSignalReview(t *testing.T) {
	if !IsLowSignalReview("..........") {
		t.Fatal("dots only should be low signal")
	}
	if !IsLowSignalReview("### &&& ***") {
		t.Fatal("symbol spam should be low signal")
	}
	if !IsLowSignalReview("hi") {
		t.Fatal("too short should be low signal")
	}
	if IsLowSignalReview("app keeps crashing on login every time") {
		t.Fatal("normal review should not be low signal")
	}
}
