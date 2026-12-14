// Package seeddata embeds Android/iOS review JSON into the binary at build time.
// Pods with no internet load this data on startup.
//
// Refresh before building:
//
//	cp low-star.json internal/seeddata/android.json
//	cp ios-low-star.json internal/seeddata/ios.json
//	go build -o bin/service ./cmd/hdfc-reviews
package seeddata

import _ "embed"

//go:embed android.json
var AndroidJSON []byte

//go:embed ios.json
var IOSJSON []byte
