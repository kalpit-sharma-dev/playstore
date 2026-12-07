package config

import (
	"os"
	"strconv"
	"time"
)

type Config struct {
	Addr            string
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
}

func FromEnv() Config {
	return Config{
		Addr:            getenv("ADDR", ":8080"),
		DataDir:         getenv("DATA_DIR", "./data"),
		AdminToken:      os.Getenv("ADMIN_TOKEN"),
		EncryptionKey:   os.Getenv("DATA_ENCRYPTION_KEY"),
		AndroidAppID:    getenv("ANDROID_APP_ID", "com.hdfcbank.android.now"),
		IOSAppID:        getenv("IOS_APP_ID", "6504402552"),
		Country:         getenv("COUNTRY", "in"),
		Lang:            getenv("LANG", "en"),
		LookbackDays:    getenvInt("LOOKBACK_DAYS", 200),
		RefreshEvery:    getenvDuration("REFRESH_EVERY", 24*time.Hour),
		AllowPublicRead: getenv("ALLOW_PUBLIC_READ", "true") == "true",
		SeedDir:         getenv("SEED_DIR", "."),
	}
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
