package store

import (
	"encoding/json"
	"fmt"
	"time"
)

type Review struct {
	ID          string   `json:"id"`
	Platform    string   `json:"platform"` // android | ios
	UserName    string   `json:"userName"`
	Date        string   `json:"date"`
	Score       int      `json:"score"`
	Title       string   `json:"title,omitempty"`
	Text        string   `json:"text"`
	ThumbsUp    int      `json:"thumbsUp,omitempty"`
	Version     string   `json:"version,omitempty"`
	ReplyText   string   `json:"replyText,omitempty"`
	Device      string   `json:"device,omitempty"`
	OSVersion   string   `json:"osVersion,omitempty"`
	URL         string   `json:"url,omitempty"`
	Source      string   `json:"source,omitempty"`
	Primary     string   `json:"primary,omitempty"`
	Tags        []string `json:"tags,omitempty"`
	PrimaryName string   `json:"primaryName,omitempty"`
}

// FlexString accepts JSON strings or numbers (Apple app ids are numeric in RSS dumps).
type FlexString string

func (f *FlexString) UnmarshalJSON(b []byte) error {
	if string(b) == "null" {
		*f = ""
		return nil
	}
	var s string
	if err := json.Unmarshal(b, &s); err == nil {
		*f = FlexString(s)
		return nil
	}
	var n json.Number
	if err := json.Unmarshal(b, &n); err == nil {
		*f = FlexString(n.String())
		return nil
	}
	var v any
	if err := json.Unmarshal(b, &v); err != nil {
		return err
	}
	*f = FlexString(fmt.Sprint(v))
	return nil
}

func (f FlexString) String() string { return string(f) }

type ReviewBundle struct {
	Platform        string         `json:"platform"`
	AppID           FlexString     `json:"appId"`
	AppName         string         `json:"appName,omitempty"`
	Title           string         `json:"title,omitempty"`
	BundleID        string         `json:"bundleId,omitempty"`
	AppScore        float64        `json:"appScore,omitempty"`
	Score           float64        `json:"score,omitempty"`
	AppRatings      int            `json:"appRatings,omitempty"`
	AppVersion      string         `json:"appVersion,omitempty"`
	Version         string         `json:"version,omitempty"`
	URL             string         `json:"url,omitempty"`
	Days            int            `json:"days"`
	CutoffISO       string         `json:"cutoffISO"`
	FetchedAt       string         `json:"fetchedAt"`
	Count           int            `json:"count"`
	ByScore         map[string]int `json:"byScore"`
	Reviews         []Review       `json:"reviews"`
	APINote         string         `json:"apiNote,omitempty"`
	RatingsIncluded any            `json:"ratingsIncluded,omitempty"`
}

type Meta struct {
	UpdatedAt      time.Time `json:"updatedAt"`
	LastFetchAt    time.Time `json:"lastFetchAt"`
	LastFetchError string    `json:"lastFetchError,omitempty"`
	AndroidCount   int       `json:"androidCount"`
	IOSCount       int       `json:"iosCount"`
	Encrypted      bool      `json:"encrypted"`
}

type ImportPayload struct {
	Android *ReviewBundle `json:"android,omitempty"`
	IOS     *ReviewBundle `json:"ios,omitempty"`
	// Also accept raw arrays
	Reviews []Review `json:"reviews,omitempty"`
}
