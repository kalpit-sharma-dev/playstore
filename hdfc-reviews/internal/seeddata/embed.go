// Package seeddata embeds Android/iOS review JSON into the binary at build time.
// Pods with no internet load this data on startup.
//
// Refresh before building:
//
//	cp all-ratings.json internal/seeddata/android.json   # or low-star.json
//	cp ios-all-ratings.json internal/seeddata/ios.json   # or ios-low-star.json
//	go build -o bin/service ./cmd/hdfc-reviews
package seeddata

import _ "embed"

//go:embed android.json
var AndroidJSON []byte

//go:embed ios.json
var IOSJSON []byte
