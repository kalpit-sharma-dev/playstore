package main

import (
	"flag"
	"log"
	"os"
	"os/signal"
	"strconv"
	"syscall"

	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/internal/config"
	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/internal/httpserver"
	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/internal/scheduler"
	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/internal/seeddata"
	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/internal/store"
	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/web"
)

func main() {
	refreshOnce := flag.Bool("refresh-once", false, "fetch Android+iOS once and exit")
	skipEmbedded := flag.Bool("no-embed-seed", false, "do not load reviews embedded in the binary")
	// Default false: K8s pods often have no internet; serve embedded seed instead.
	runFetchOnStart := flag.Bool("fetch-on-start", false, "fetch Android+iOS from the network when the server starts")
	flag.Parse()

	// Env can override flag default when set (FETCH_ON_START=true|false)
	if v := os.Getenv("FETCH_ON_START"); v != "" {
		if b, err := strconv.ParseBool(v); err == nil {
			*runFetchOnStart = b
		}
	}

	cfg := config.FromEnv()
	log.SetFlags(log.LstdFlags | log.Lmsgprefix)
	log.SetPrefix("[hdfc-reviews] ")

	st, err := store.Open("", "")
	if err != nil {
		log.Fatalf("open store: %v", err)
	}

	if !*skipEmbedded {
		if err := st.SeedFromBytes(seeddata.AndroidJSON, seeddata.IOSJSON); err != nil {
			log.Printf("embedded seed warning: %v", err)
		} else {
			meta := st.Meta()
			log.Printf("loaded embedded seed android=%d ios=%d", meta.AndroidCount, meta.IOSCount)
		}
	}

	srv := httpserver.New(cfg, st, web.DashboardHTML, web.StaticFS)

	if *refreshOnce {
		if err := srv.RefreshNow(); err != nil {
			log.Fatalf("refresh-once: %v", err)
		}
		log.Printf("refresh-once complete meta=%+v", st.Meta())
		return
	}

	stop := make(chan struct{})
	scheduler.Start(cfg.RefreshEvery, *runFetchOnStart, srv, stop)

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
