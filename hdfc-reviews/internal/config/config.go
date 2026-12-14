package config

import (
	"os"
	"strconv"
	"strings"
	"time"
)

type Config struct {
	Addr            string
	BasePath        string // e.g. "/rating" (no trailing slash); empty = root
	DataDir         string
	AdminToken      string
	EncryptionKey   string // optional 32-byte key or passphrase for at-rest encryption
	AndroidAppID    string
	IOSAppID        string
	Country         string
	Lang            string
	LookbackDays    int
	RefreshEvery    time.Duration
	AllowPublicRead bool
	SeedDir         string // optional path with existing low-star.json / ios-low-star.json
	// App Store Connect (optional iOS depth)
	ASCIssuerID   string
	ASCKeyID      string
	ASCPrivateKey string // PEM contents or path to AuthKey_XXX.p8
	// Optional webhook for regression alerts (Slack/Teams-compatible JSON POST)
	AlertWebhookURL string
}

func FromEnv() Config {
	return Config{
		Addr:            getenv("ADDR", ":8080"),
		BasePath:        normalizeBasePath(getenv("BASE_PATH", "/digital-banking-telemetry")),
		DataDir:         getenv("DATA_DIR", ""), // unused — in-memory store (no mkdir / PVC)
		AdminToken:      os.Getenv("ADMIN_TOKEN"),
		EncryptionKey:   os.Getenv("DATA_ENCRYPTION_KEY"), // unused when ephemeral
		AndroidAppID:    getenv("ANDROID_APP_ID", "com.hdfcbank.android.now"),
		IOSAppID:        getenv("IOS_APP_ID", "6504402552"),
		Country:         getenv("COUNTRY", "in"),
		Lang:            getenv("LANG", "en"),
		LookbackDays:    getenvInt("LOOKBACK_DAYS", 200),
		RefreshEvery:    getenvDuration("REFRESH_EVERY", 24*time.Hour),
		AllowPublicRead: getenv("ALLOW_PUBLIC_READ", "true") == "true",
		SeedDir:         getenv("SEED_DIR", ""), // optional local JSON seed only
		ASCIssuerID:     os.Getenv("ASC_ISSUER_ID"),
		ASCKeyID:        os.Getenv("ASC_KEY_ID"),
		ASCPrivateKey:   firstNonEmpty(os.Getenv("ASC_PRIVATE_KEY"), os.Getenv("ASC_PRIVATE_KEY_PATH")),
		AlertWebhookURL: os.Getenv("ALERT_WEBHOOK_URL"),
	}
}

func firstNonEmpty(vals ...string) string {
	for _, v := range vals {
		if strings.TrimSpace(v) != "" {
			return v
		}
	}
	return ""
}

// normalizeBasePath returns "" for root, or "/rating" style (leading slash, no trailing slash).
func normalizeBasePath(p string) string {
	p = strings.TrimSpace(p)
	if p == "" || p == "/" {
		return ""
	}
	if !strings.HasPrefix(p, "/") {
		p = "/" + p
	}
	return strings.TrimRight(p, "/")
}

func getenv(k, def string) string {
	if v := os.Getenv(k); v != "" {
		return v
	}
	return def
}

func getenvInt(k string, def int) int {
	v := os.Getenv(k)
	if v == "" {
		return def
	}
	n, err := strconv.Atoi(v)
	if err != nil {
		return def
	}
	return n
}

func getenvDuration(k string, def time.Duration) time.Duration {
	v := os.Getenv(k)
	if v == "" {
		return def
	}
	d, err := time.ParseDuration(v)
	if err != nil {
		return def
	}
	return d
}
