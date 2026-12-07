package scheduler

import (
	"log"
	"os"
	"time"
)

type Refresher interface {
	RefreshNow() error
}

// Start runs RefreshNow immediately (optional) then on every interval until stop is closed.
func Start(interval time.Duration, runOnStart bool, r Refresher, stop <-chan struct{}) {
	logger := log.New(os.Stdout, "[scheduler] ", log.LstdFlags|log.Lmsgprefix)
	if interval <= 0 {
		interval = 24 * time.Hour
	}
	go func() {
		if runOnStart {
			logger.Printf("initial refresh")
			if err := r.RefreshNow(); err != nil {
				logger.Printf("initial refresh error: %v", err)
			}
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
