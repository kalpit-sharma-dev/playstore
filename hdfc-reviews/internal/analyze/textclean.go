package analyze

import (
	"regexp"
	"strings"
	"unicode"
)

var (
	reMultiDot   = regexp.MustCompile(`\.{3,}`)
	reMultiSpace = regexp.MustCompile(`[\t \x{00a0}]{2,}`)
	// Mixed punctuation / symbol spam: ......, ###&&, - - - -, etc.
	reMixedJunk = regexp.MustCompile(`(?:[^\p{L}\p{N}\s]|[\s]){6,}`)
)

// CleanReviewText collapses punctuation/space/symbol spam for readable comments.
// Examples: "very ....... bad" → "very … bad", "app!!!###" → "app!#".
func CleanReviewText(s string) string {
	s = strings.TrimSpace(s)
	if s == "" {
		return ""
	}
	// Ellipsis first (before generic run collapse).
	s = reMultiDot.ReplaceAllString(s, "…")
	s = collapseNonAlnumRuns(s, 1)
	s = reMixedJunk.ReplaceAllStringFunc(s, func(m string) string {
		// Keep a single space if the junk was mostly separators; drop pure symbol blobs.
		letters := 0
		for _, r := range m {
			if unicode.IsLetter(r) || unicode.IsNumber(r) {
				letters++
			}
		}
		if letters == 0 {
			return " "
		}
		return " "
	})
	s = reMultiSpace.ReplaceAllString(s, " ")
	return strings.TrimSpace(s)
}

// IsLowSignalReview reports comments that are mostly symbols/spaces after cleaning
// (or too short to read). Callers may drop these from evidence / explorer quotes.
func IsLowSignalReview(s string) bool {
	clean := CleanReviewText(s)
	if clean == "" {
		return true
	}
	letters, nums, other := 0, 0, 0
	for _, r := range clean {
		switch {
		case unicode.IsLetter(r):
			letters++
		case unicode.IsNumber(r):
			nums++
		case unicode.IsSpace(r):
			// ignore
		default:
			other++
		}
	}
	meaningful := letters + nums
	if meaningful < 8 {
		return true
	}
	total := meaningful + other
	if total == 0 {
		return true
	}
	// More than ~65% symbols → spam / unreadable
	if float64(other)/float64(total) > 0.65 {
		return true
	}
	return false
}

func collapseNonAlnumRuns(s string, keep int) string {
	if keep < 1 {
		keep = 1
	}
	var b strings.Builder
	b.Grow(len(s))
	var prev rune
	var hasPrev bool
	count := 0
	for _, r := range s {
		alnum := unicode.IsLetter(r) || unicode.IsNumber(r)
		if hasPrev && r == prev && !alnum {
			count++
			if count > keep {
				continue
			}
		} else {
			prev = r
			hasPrev = true
			count = 1
		}
		b.WriteRune(r)
	}
	return b.String()
}
