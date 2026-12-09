package scheduler

import (
	"log"
	"os"
	"time"
)

type Refresher interface {
	RefreshNow() error
}

// Start optionally runs RefreshNow once, then on every interval until stop is closed.
// When runOnStart is false (typical for air-gapped pods using embedded seed data),
// no network fetch is attempted at startup — only the ticker runs if you later enable it.
func Start(interval time.Duration, runOnStart bool, r Refresher, stop <-chan struct{}) {
	logger := log.New(os.Stdout, "[scheduler] ", log.LstdFlags|log.Lmsgprefix)
	if interval <= 0 {
		interval = 24 * time.Hour
	}
	go func() {
		if runOnStart {
			logger.Printf("startup refresh (network)")
			if err := r.RefreshNow(); err != nil {
				logger.Printf("startup refresh error: %v", err)
			}
		} else {
			logger.Printf("skip startup network refresh (using embedded/in-memory seed)")
		}
		if !runOnStart {
			// Still allow a long-lived ticker only when explicitly fetching;
			// air-gapped deploys typically leave fetch-on-start=false and never hit the network.
			<-stop
			logger.Printf("stopped")
			return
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
