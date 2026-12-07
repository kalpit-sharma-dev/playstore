package main

import (
	"flag"
	"log"
	"os"
	"os/signal"
	"syscall"

	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/internal/config"
	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/internal/httpserver"
	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/internal/scheduler"
	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/internal/store"
	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/web"
)

func main() {
	refreshOnce := flag.Bool("refresh-once", false, "fetch Android+iOS once and exit")
	skipSeed := flag.Bool("no-seed", false, "do not seed from SEED_DIR JSON files")
	runFetchOnStart := flag.Bool("fetch-on-start", false, "trigger a store refresh when the server starts")
	flag.Parse()

	cfg := config.FromEnv()
	log.SetFlags(log.LstdFlags | log.Lmsgprefix)
	log.SetPrefix("[hdfc-reviews] ")

	st, err := store.Open(cfg.DataDir, cfg.EncryptionKey)
	if err != nil {
		log.Fatalf("open store: %v", err)
	}
	if !*skipSeed {
		if err := st.SeedFromDir(cfg.SeedDir); err != nil {
			log.Printf("seed warning: %v", err)
		} else {
			meta := st.Meta()
			log.Printf("store ready android=%d ios=%d encrypted=%v", meta.AndroidCount, meta.IOSCount, meta.Encrypted)
		}
	}

	srv := httpserver.New(cfg, st, web.DashboardHTML)

	if *refreshOnce {
		if err := srv.RefreshNow(); err != nil {
			log.Fatalf("refresh-once: %v", err)
		}
		log.Printf("refresh-once complete meta=%+v", st.Meta())
		return
	}

	stop := make(chan struct{})
	scheduler.Start(cfg.RefreshEvery, *runFetchOnStart, st.Meta().LastFetchAt, srv, stop)

	go func() {
		ch := make(chan os.Signal, 1)
		signal.Notify(ch, syscall.SIGINT, syscall.SIGTERM)
		<-ch
		close(stop)
		os.Exit(0)
	}()

	if err := srv.ListenAndServe(); err != nil {
		log.Fatalf("server: %v", err)
	}
}
