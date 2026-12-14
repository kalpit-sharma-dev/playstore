package fetch

import (
	"crypto/ecdsa"
	"crypto/x509"
	"encoding/json"
	"encoding/pem"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/internal/store"
)

// IOSConnectOptions holds App Store Connect API credentials (optional depth path).
type IOSConnectOptions struct {
	AppID      string
	IssuerID   string
	KeyID      string
	PrivateKey string // PEM contents or path to .p8
	Days       int
}

// FetchIOSConnect pulls customer reviews via App Store Connect API when credentials exist.
// Returns nil, nil when credentials are incomplete (caller should fall back to public RSS).
func FetchIOSConnect(opts IOSConnectOptions) (*store.ReviewBundle, error) {
	if opts.IssuerID == "" || opts.KeyID == "" || opts.PrivateKey == "" {
		return nil, nil
	}
	if opts.AppID == "" {
		opts.AppID = "6504402552"
	}
	if opts.Days <= 0 {
		opts.Days = 200
	}
	keyPEM := opts.PrivateKey
	if !strings.Contains(keyPEM, "BEGIN") {
		b, err := os.ReadFile(keyPEM)
		if err != nil {
			return nil, fmt.Errorf("asc private key file: %w", err)
		}
		keyPEM = string(b)
	}
	token, err := makeASCToken(opts.IssuerID, opts.KeyID, keyPEM)
	if err != nil {
		return nil, err
	}

	cutoff := time.Now().UTC().AddDate(0, 0, -opts.Days)
	client := &http.Client{Timeout: 60 * time.Second}
	seen := map[string]struct{}{}
	var all []store.Review

	// Resolve app resource id (numeric store id may differ from ASC internal id)
	appURL := "https://api.appstoreconnect.apple.com/v1/apps?filter[bundleId]=com.hdfcbank.ios.now&limit=1"
	appID, err := ascFindAppID(client, token, appURL, opts.AppID)
	if err != nil {
		return nil, err
	}

	next := fmt.Sprintf("https://api.appstoreconnect.apple.com/v1/apps/%s/customerReviews?limit=200&sort=-createdDate&include=response", url.PathEscape(appID))
	for pages := 0; pages < 40 && next != ""; pages++ {
		body, err := ascGET(client, token, next)
		if err != nil {
			if pages == 0 {
				return nil, err
			}
			break
		}
		var payload struct {
			Data []struct {
				ID         string `json:"id"`
				Attributes struct {
					Rating    int    `json:"rating"`
					Title     string `json:"title"`
					Body      string `json:"body"`
					Reviewer  string `json:"reviewerNickname"`
					Created   string `json:"createdDate"`
					Territory string `json:"territory"`
				} `json:"attributes"`
			} `json:"data"`
			Links struct {
				Next string `json:"next"`
			} `json:"links"`
		}
		if err := json.Unmarshal(body, &payload); err != nil {
			return nil, err
		}
		if len(payload.Data) == 0 {
			break
		}
		past := false
		for _, item := range payload.Data {
			score := item.Attributes.Rating
			if score != 1 && score != 2 {
				continue
			}
			created := item.Attributes.Created
			ts, _ := time.Parse(time.RFC3339, created)
			if !ts.IsZero() && ts.Before(cutoff) {
				past = true
				continue
			}
			id := item.ID
			if id == "" {
				continue
			}
			if _, ok := seen[id]; ok {
				continue
			}
			seen[id] = struct{}{}
			all = append(all, store.Review{
				ID:       id,
				Platform: "ios",
				UserName: item.Attributes.Reviewer,
				Date:     created,
				Score:    score,
				Title:    item.Attributes.Title,
				Text:     strings.TrimSpace(item.Attributes.Body),
				Source:   "ios-asc",
			})
		}
		next = payload.Links.Next
		if past {
			break
		}
		time.Sleep(200 * time.Millisecond)
	}

	one, two := 0, 0
	for _, r := range all {
		if r.Score == 1 {
			one++
		} else {
			two++
		}
	}
	return &store.ReviewBundle{
		Platform:  "ios",
		AppID:     store.FlexString(opts.AppID),
		Title:     "HDFC Bank App: Banking & Cards",
		BundleID:  "com.hdfcbank.ios.now",
		URL:       fmt.Sprintf("https://apps.apple.com/in/app/id%s", opts.AppID),
		Days:      opts.Days,
		CutoffISO: cutoff.Format(time.RFC3339),
		FetchedAt: time.Now().UTC().Format(time.RFC3339),
		Count:     len(all),
		ByScore:   map[string]int{"1": one, "2": two},
		Reviews:   all,
		APINote:   "App Store Connect Customer Reviews API (authenticated). Deeper than public RSS; device/OS still limited by Apple.",
	}, nil
}

func makeASCToken(issuer, keyID, pemStr string) (string, error) {
	block, _ := pem.Decode([]byte(pemStr))
	if block == nil {
		return "", fmt.Errorf("asc: invalid PEM private key")
	}
	var key *ecdsa.PrivateKey
	if k, err := x509.ParsePKCS8PrivateKey(block.Bytes); err == nil {
		var ok bool
		key, ok = k.(*ecdsa.PrivateKey)
		if !ok {
			return "", fmt.Errorf("asc: not an EC private key")
		}
	} else {
		key, err = x509.ParseECPrivateKey(block.Bytes)
		if err != nil {
			return "", fmt.Errorf("asc: parse key: %w", err)
		}
	}
	now := time.Now()
	tok := jwt.NewWithClaims(jwt.SigningMethodES256, jwt.MapClaims{
		"iss": issuer,
		"iat": now.Unix(),
		"exp": now.Add(15 * time.Minute).Unix(),
		"aud": "appstoreconnect-v1",
	})
	tok.Header["kid"] = keyID
	return tok.SignedString(key)
}

func ascGET(client *http.Client, token, rawURL string) ([]byte, error) {
	req, err := http.NewRequest(http.MethodGet, rawURL, nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "Bearer "+token)
	req.Header.Set("User-Agent", "hdfc-reviews-go/1.0")
	res, err := client.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()
	b, _ := io.ReadAll(io.LimitReader(res.Body, 8<<20))
	if res.StatusCode >= 400 {
		return nil, fmt.Errorf("asc %s: %s", res.Status, string(b))
	}
	return b, nil
}

func ascFindAppID(client *http.Client, token, listURL, storeID string) (string, error) {
	b, err := ascGET(client, token, listURL)
	if err != nil {
		// Fall back to using the numeric App Store id directly
		if _, err2 := strconv.Atoi(storeID); err2 == nil {
			return storeID, nil
		}
		return "", err
	}
	var payload struct {
		Data []struct {
			ID string `json:"id"`
		} `json:"data"`
	}
	if err := json.Unmarshal(b, &payload); err != nil {
		return "", err
	}
	if len(payload.Data) == 0 {
		if _, err2 := strconv.Atoi(storeID); err2 == nil {
			return storeID, nil
		}
		return "", fmt.Errorf("asc: app not found for bundle id")
	}
	return payload.Data[0].ID, nil
}
