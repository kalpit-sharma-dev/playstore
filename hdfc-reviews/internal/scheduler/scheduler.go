package scheduler

import (
	"log"
	"os"
	"time"
)

type Refresher interface {
	RefreshNow() error
}

// Start runs RefreshNow when due, then on every interval until stop is closed.
//
// If runOnStart is true, refresh immediately.
// If lastFetch is zero or older than interval, also refresh immediately.
// This matters in Kubernetes: pod redeploys reset in-memory tickers, so relying
// only on time.Ticker would skip daily fetches when the pod lifetime is < interval.
func Start(interval time.Duration, runOnStart bool, lastFetch time.Time, r Refresher, stop <-chan struct{}) {
	logger := log.New(os.Stdout, "[scheduler] ", log.LstdFlags|log.Lmsgprefix)
	if interval <= 0 {
		interval = 24 * time.Hour
	}
	go func() {
		due := runOnStart || lastFetch.IsZero() || time.Since(lastFetch) >= interval
		if due {
			logger.Printf("startup refresh (runOnStart=%v lastFetch=%v)", runOnStart, lastFetch)
			if err := r.RefreshNow(); err != nil {
				logger.Printf("startup refresh error: %v", err)
			}
		} else {
			logger.Printf("skip startup refresh; next due in %s", interval-time.Since(lastFetch))
		}
		t := time.NewTicker(interval)
		defer t.Stop()
		for {
			select {
			case <-t.C:
				logger.Printf("scheduled refresh")
				if err := r.RefreshNow(); err != nil {
					logger.Printf("scheduled refresh error: %v", err)
				}
			case <-stop:
				logger.Printf("stopped")
				return
			}
		}
	}()
}
