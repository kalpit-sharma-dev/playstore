package httpserver

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"io/fs"
	"log"
	"net/http"
	"os"
	"strings"
	"sync"
	"time"

	"github.com/gorilla/mux"

	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/internal/analyze"
	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/internal/config"
	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/internal/fetch"
	"github.com/kalpit-sharma-dev/playstore/hdfc-reviews/internal/store"
)

type Server struct {
	cfg      config.Config
	store    *store.Store
	shell    string
	static   fs.FS
	mu       sync.Mutex // refresh lock
	logger   *log.Logger
}

func New(cfg config.Config, st *store.Store, dashboardShell string, staticFS fs.FS) *Server {
	return &Server{
		cfg:    cfg,
		store:  st,
		shell:  dashboardShell,
		static: staticFS,
		logger: log.New(os.Stdout, "[http] ", log.LstdFlags|log.Lmsgprefix),
	}
}

func (s *Server) Handler() http.Handler {
	r := mux.NewRouter()
	base := s.cfg.BasePath // "" or "/digital-banking-telemetry"

	root := r
	if base != "" {
		r.HandleFunc(base, func(w http.ResponseWriter, req *http.Request) {
			http.Redirect(w, req, base+"/"+querySuffix(req), http.StatusFound)
		}).Methods(http.MethodGet)
		root = r.PathPrefix(base).Subrouter()
	}
	// Root probes for BackendConfig / kube (hit pod :8080 directly, no ingress prefix)
	r.HandleFunc("/healthz", s.handleHealth).Methods(http.MethodGet)
	r.HandleFunc("/health", s.handleHealth).Methods(http.MethodGet)

	// Same-origin static assets (works with CSP style-src/script-src 'self')
	staticRoot, err := fs.Sub(s.static, "static")
	if err != nil {
		s.logger.Printf("static fs: %v", err)
		staticRoot = s.static
	}
	fileServer := http.FileServer(http.FS(staticRoot))
	staticStrip := "/static/"
	if base != "" {
		staticStrip = base + "/static/"
	}
	root.PathPrefix("/static/").Handler(http.StripPrefix(staticStrip, fileServer))

	root.HandleFunc("/", s.handleIndex).Methods(http.MethodGet)
	root.HandleFunc("/healthz", s.handleHealth).Methods(http.MethodGet)
	root.HandleFunc("/health", s.handleHealth).Methods(http.MethodGet)
	root.HandleFunc("/api/health", s.handleHealth).Methods(http.MethodGet)
	root.HandleFunc("/api/meta", s.handleMeta).Methods(http.MethodGet)
	root.HandleFunc("/api/dashboard", s.handleDashboard).Methods(http.MethodGet)
	root.HandleFunc("/api/reviews", s.handleReviews).Methods(http.MethodGet)
	root.HandleFunc("/api/import", s.handleImport).Methods(http.MethodPost)
	root.HandleFunc("/api/refresh", s.handleRefresh).Methods(http.MethodPost)
	return withSecurityHeaders(r)
}

func querySuffix(r *http.Request) string {
	if r.URL.RawQuery == "" {
		return ""
	}
	return "?" + r.URL.RawQuery
}

func withSecurityHeaders(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Referrer-Policy", "no-referrer")
		w.Header().Set("X-Frame-Options", "DENY")
		next.ServeHTTP(w, r)
	})
}

func (s *Server) handleHealth(w http.ResponseWriter, r *http.Request) {
	meta := s.store.Meta()
	writeJSON(w, http.StatusOK, map[string]any{
		"ok":           true,
		"updatedAt":    meta.UpdatedAt,
		"lastFetchAt":  meta.LastFetchAt,
		"androidCount": meta.AndroidCount,
		"iosCount":     meta.IOSCount,
		"encrypted":    meta.Encrypted,
	})
}

func (s *Server) handleMeta(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, s.store.Meta())
}

func (s *Server) handleDashboard(w http.ResponseWriter, r *http.Request) {
	if !s.cfg.AllowPublicRead {
		http.Error(w, "forbidden", http.StatusForbidden)
		return
	}
	rangeKey := r.URL.Query().Get("range")
	if rangeKey == "" {
		rangeKey = "all"
	}
	month := r.URL.Query().Get("month")
	payload := analyze.BuildDashboard(s.store.Android(), s.store.IOS(), rangeKey, month)
	writeJSON(w, http.StatusOK, payload)
}

func (s *Server) handleReviews(w http.ResponseWriter, r *http.Request) {
	if !s.cfg.AllowPublicRead {
		http.Error(w, "forbidden", http.StatusForbidden)
		return
	}
	q := analyze.ReviewQuery{
		Q:        r.URL.Query().Get("q"),
		Platform: r.URL.Query().Get("platform"),
		Score:    r.URL.Query().Get("score"),
		Theme:    r.URL.Query().Get("theme"),
		Version:  r.URL.Query().Get("version"),
		Sort:     r.URL.Query().Get("sort"),
		Limit:    100,
	}
	if v := r.URL.Query().Get("limit"); v != "" {
		fmt.Sscanf(v, "%d", &q.Limit)
	}
	if v := r.URL.Query().Get("offset"); v != "" {
		fmt.Sscanf(v, "%d", &q.Offset)
	}
	if q.Limit <= 0 || q.Limit > 500 {
		q.Limit = 100
	}
	if q.Offset < 0 {
		q.Offset = 0
	}
	rows, total, facets := analyze.SearchReviews(s.store.Android(), s.store.IOS(), q)
	writeJSON(w, http.StatusOK, map[string]any{
		"total":   total,
		"limit":   q.Limit,
		"offset":  q.Offset,
		"reviews": rows,
		"facets":  facets,
	})
}

func (s *Server) handleIndex(w http.ResponseWriter, r *http.Request) {
	// Slim HTML shell only — CSS/JS stay intact. Review data loads via /api/dashboard
	// (avoids multi‑MB inline JSON that breaks/truncates the page behind ingress).
	html := strings.ReplaceAll(s.shell, "__BASE_PATH_VALUE__", s.cfg.BasePath)
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	_, _ = w.Write([]byte(html))
}

func (s *Server) handleImport(w http.ResponseWriter, r *http.Request) {
	if !s.authorize(r) {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}
	defer r.Body.Close()
	body, err := io.ReadAll(io.LimitReader(r.Body, 64<<20))
	if err != nil {
		http.Error(w, "read failed", http.StatusBadRequest)
		return
	}
	var payload store.ImportPayload
	if err := json.Unmarshal(body, &payload); err != nil {
		http.Error(w, "invalid JSON: "+err.Error(), http.StatusBadRequest)
		return
	}
	// Prefer explicit android/ios wrappers; otherwise accept a bare ReviewBundle
	// (same shape as low-star.json / ios-low-star.json) or a top-level reviews array.
	if payload.Android == nil && payload.IOS == nil {
		var bundle store.ReviewBundle
		if err := json.Unmarshal(body, &bundle); err == nil && len(bundle.Reviews) > 0 {
			switch strings.ToLower(bundle.Platform) {
			case "ios":
				payload.IOS = &bundle
				payload.Reviews = nil
			case "android":
				payload.Android = &bundle
				payload.Reviews = nil
			default:
				// Heuristic: Play dumps omit platform; Apple dumps set platform=ios.
				if strings.Contains(strings.ToLower(bundle.AppID.String()), "hdfcbank") || strings.Contains(bundle.AppID.String(), ".") {
					payload.Android = &bundle
					payload.Reviews = nil
				} else if bundle.AppID.String() != "" {
					payload.IOS = &bundle
					payload.Reviews = nil
				}
			}
		}
	}
	if err := s.store.Import(payload); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"ok": true, "meta": s.store.Meta()})
}

func (s *Server) handleRefresh(w http.ResponseWriter, r *http.Request) {
	if !s.authorize(r) {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}
	if err := s.RefreshNow(); err != nil {
		http.Error(w, err.Error(), http.StatusBadGateway)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"ok": true, "meta": s.store.Meta()})
}

func (s *Server) authorize(r *http.Request) bool {
	if s.cfg.AdminToken == "" {
		// fail closed for mutating routes when no token configured
		return false
	}
	got := r.Header.Get("X-Admin-Token")
	if got == "" {
		got = r.URL.Query().Get("token")
	}
	return got != "" && got == s.cfg.AdminToken
}

// RefreshNow fetches Android + iOS and merges into the durable store.
func (s *Server) RefreshNow() error {
	s.mu.Lock()
	defer s.mu.Unlock()

	s.logger.Printf("refresh start lookback=%dd", s.cfg.LookbackDays)
	var errs []string

	android, err := fetch.FetchAndroid(fetch.AndroidOptions{
		AppID:   s.cfg.AndroidAppID,
		Lang:    s.cfg.Lang,
		Country: s.cfg.Country,
		Days:    s.cfg.LookbackDays,
	})
	if err != nil {
		errs = append(errs, "android: "+err.Error())
		s.logger.Printf("android fetch failed: %v", err)
	} else if _, err := s.store.MergeReviews("android", android.Reviews, android); err != nil {
		errs = append(errs, "android save: "+err.Error())
	} else {
		s.logger.Printf("android refresh ok count=%d", len(android.Reviews))
	}

	ios, err := fetch.FetchIOS(fetch.IOSOptions{
		AppID:      s.cfg.IOSAppID,
		Country:    s.cfg.Country,
		Days:       s.cfg.LookbackDays,
		IssuerID:   s.cfg.ASCIssuerID,
		KeyID:      s.cfg.ASCKeyID,
		PrivateKey: s.cfg.ASCPrivateKey,
	})
	if err != nil {
		errs = append(errs, "ios: "+err.Error())
		s.logger.Printf("ios fetch failed: %v", err)
	} else if ios == nil || len(ios.Reviews) == 0 {
		s.logger.Printf("ios fetch returned 0 reviews — keeping previous in-memory iOS set")
	} else if _, err := s.store.MergeReviews("ios", ios.Reviews, ios); err != nil {
		errs = append(errs, "ios save: "+err.Error())
	} else {
		s.logger.Printf("ios refresh ok count=%d note=%q", len(ios.Reviews), ios.APINote)
	}

	var fetchErr error
	if len(errs) > 0 {
		fetchErr = errJoin(errs)
	}
	_ = s.store.SetFetchResult(fetchErr)
	s.maybePostAlerts()
	return fetchErr
}

func (s *Server) maybePostAlerts() {
	if s.cfg.AlertWebhookURL == "" {
		return
	}
	dash := analyze.BuildDashboard(s.store.Android(), s.store.IOS(), "all", "")
	var alerts []map[string]any
	switch v := dash["alerts"].(type) {
	case []map[string]any:
		alerts = v
	case []any:
		for _, item := range v {
			if m, ok := item.(map[string]any); ok {
				alerts = append(alerts, m)
			}
		}
	}
	if len(alerts) == 0 {
		return
	}
	p0 := 0
	for _, a := range alerts {
		if fmt.Sprint(a["severity"]) == "P0" {
			p0++
		}
	}
	if p0 == 0 {
		return
	}
	payload, _ := json.Marshal(map[string]any{
		"text":   fmt.Sprintf("HDFC review alerts: %d P0 regression signal(s)", p0),
		"alerts": alerts,
	})
	req, err := http.NewRequest(http.MethodPost, s.cfg.AlertWebhookURL, bytes.NewReader(payload))
	if err != nil {
		return
	}
	req.Header.Set("Content-Type", "application/json")
	go func() {
		client := &http.Client{Timeout: 10 * time.Second}
		res, err := client.Do(req)
		if err != nil {
			s.logger.Printf("alert webhook error: %v", err)
			return
		}
		res.Body.Close()
		s.logger.Printf("alert webhook status=%s p0=%d", res.Status, p0)
	}()
}

func errJoin(parts []string) error {
	return &joinedError{parts: parts}
}

type joinedError struct{ parts []string }

func (e *joinedError) Error() string { return strings.Join(e.parts, "; ") }

func writeJSON(w http.ResponseWriter, code int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(code)
	enc := json.NewEncoder(w)
	enc.SetEscapeHTML(false)
	_ = enc.Encode(v)
}

// ListenAndServe starts the HTTP server.
func (s *Server) ListenAndServe() error {
	srv := &http.Server{
		Addr:              s.cfg.Addr,
		Handler:           s.Handler(),
		ReadHeaderTimeout: 10 * time.Second,
	}
	s.logger.Printf("listening on %s base=%q (in-memory store, fetch on start)", s.cfg.Addr, s.cfg.BasePath)
	return srv.ListenAndServe()
}
