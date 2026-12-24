# HDFC Review Intelligence — Features & Business Logic

Complete reference for product behaviour, scoring rules, theme taxonomy, APIs, and data flows.  
Implementation lives under `hdfc-reviews/` (Go host + Node scrapers + dashboard UI).

---

## 1. Product purpose

Turn **public Google Play and App Store reviews** for the HDFC Bank mobile app into an actionable voice-of-customer dashboard:

| Goal | How the product supports it |
|------|-----------------------------|
| See full rating mix | Fetch and analyse **1★–5★** (not only complaints) |
| Know what made customers happy | Praise themes + evidence from **4★–5★** |
| Know what made them sad / blocked | Issue themes + fix plan from **1★–2★** |
| Prioritise engineering work | P0/P1/P2 issue taxonomy, fix playbook, telemetry hints |
| Spot regressions | Week-over-week alerts on volume, themes, versions |
| Operate air-gapped | Embed seed JSON in a single Go binary; optional live fetch |

**Apps**

| Platform | ID |
|----------|-----|
| Android | `com.hdfcbank.android.now` |
| iOS | App Store id `6504402552` / bundle `com.hdfcbank.ios.now` |

Default lookback: **200 days** (`LOOKBACK_DAYS`). Country/lang defaults: **IN / en**.

---

## 2. Architecture overview

```
┌─────────────────┐     scrape      ┌──────────────────┐
│ Google Play /   │ ──────────────► │ Node fetch-*.mjs │
│ App Store / ASC │                 │ or Go fetch pkg  │
└─────────────────┘                 └────────┬─────────┘
                                             │ all-ratings.json / ios-*.json
                                             ▼
                                    ┌──────────────────┐
                                    │ scripts/sync-seed│
                                    │ → seeddata/*.json│
                                    └────────┬─────────┘
                                             │ go:embed at build
                                             ▼
┌──────────────┐  /api/dashboard   ┌──────────────────┐
│ Browser UI   │ ◄──────────────── │ Go binary        │
│ web/dashboard│  /api/reviews     │ cmd/hdfc-reviews │
└──────────────┘                   │ in-memory store  │
                                   └──────────────────┘
```

| Layer | Responsibility |
|-------|----------------|
| **Fetch** | Pull reviews by star (Android) or RSS/ASC (iOS) |
| **Store** | In-memory bundles; seed from embed or import |
| **Analyze** | Clean text, tag themes, sentiment, alerts, fix plan |
| **HTTP** | Dashboard shell + static assets + JSON APIs |
| **UI** | Platform focus, time range, happy/sad, explorer, playbook |

Related ops docs: `GO-HOST.md`, `PLAY-CONSOLE.md`, `APP-STORE-CONNECT.md`, `FIX-PLAN.md`.

---

## 3. Data ingestion business rules

### 3.1 Android (Google Play)

- **Source:** Play `batchexecute` RPC (same approach as `google-play-scraper`).
- **Stars fetched:** `1, 2, 3, 4, 5` (each star paginated separately).
- **Sort:** newest first; stop when past lookback cutoff.
- **Page caps (volume control):** higher stars are capped so 5★ cannot unbounded-grow the seed:

  | Star | Typical page cap (Go / Node) |
  |------|------------------------------|
  | 1★ | high (e.g. 80–250 pages) |
  | 2★ | medium |
  | 3★–5★ | lower caps |

- **Dedup:** by review id.
- **Outputs:** `all-ratings.json` (canonical) + legacy `low-star.json` aliases; per-star files optional.
- **Not available from public API:** device model, Android OS version → needs Play Console (`PLAY-CONSOLE.md`).

### 3.2 iOS (App Store)

**Preferred path — App Store Connect (depth)**  
If `ASC_ISSUER_ID`, `ASC_KEY_ID`, and `ASC_PRIVATE_KEY` (or `_PATH`) are set:

1. Build JWT for ASC API.
2. Resolve app resource id.
3. Pull customer reviews (deeper than public RSS).
4. On failure or empty → fall back to public RSS.

**Fallback — public Customer Reviews RSS**

- Pages 1–10, `mostrecent` + `mosthelpful`, deduped.
- Hard API cap ≈ **500 reviews** total → iOS sample stays thin without ASC.
- All scores **1★–5★** kept (no longer filtered to 1–2 only).

### 3.3 Seed & offline

1. Scrape on a networked machine (`npm run fetch` or Go `-refresh-once`).
2. `./scripts/sync-seed.sh` copies into `internal/seeddata/android.json` + `ios.json` (prefers `all-ratings.json` / `ios-all-ratings.json`).
3. `go build` **embeds** seed via `//go:embed`.
4. Runtime default: `FETCH_ON_START=false` so K8s pods need **no internet**.

### 3.4 Live refresh / import

| Mechanism | Auth | Behaviour |
|-----------|------|-----------|
| `POST /api/refresh` | `ADMIN_TOKEN` (Bearer or header) | Network fetch Android+iOS into memory |
| `POST /api/import` | Admin token | Push JSON bundles without Play/App Store from pod |
| `FETCH_ON_START` / scheduler | — | Optional periodic refresh (`REFRESH_EVERY`, default 24h) |
| `ALERT_WEBHOOK_URL` | — | After refresh, POST P0 alerts to Slack/Teams-style webhook |

---

## 4. Text cleaning (readability rules)

Applied in `analyze.CleanReviewText` before tagging / evidence / explorer:

| Rule | Example |
|------|---------|
| Collapse `...` (3+) to ellipsis `…` | `app......` → `app…` |
| Collapse repeated punctuation / emoji | `!!!!`, `😡😡😡` → single |
| Collapse multi-spaces | `good    app` → `good app` |
| Strip mixed symbol spam runs | `###&&&***` → removed/spaced |
| **Drop low-signal** from evidence & `/api/reviews` | Pure `......` / mostly symbols / &lt; ~8 letters |

Normal multilingual comments (Hindi, etc.) are kept; only spam density is rejected.

---

## 5. Rating buckets & sentiment logic

Every review with score ∈ {1..5} is included in totals and rating mix.

| Bucket | Scores | Business use |
|--------|--------|----------------|
| **Issues (sad)** | 1★–2★ | Theme taxonomy, fix plan, issue detail, regression alerts, “slow/loading” KPI |
| **Mixed** | 3★ | Counted in mix; not primary for praise or P0 sizing |
| **Happy** | 4★–5★ | Praise themes, happy words, happy evidence |

### 5.1 Issue themes (1★–2★)

Regex keyword categories (first match order in code; a review can match multiple tags; **primary** = first tag):

| ID | Severity | Owner hint | Intent |
|----|----------|------------|--------|
| `login_auth` | P0 | Mobile + Identity | Login, MPIN, OTP, biometric, session |
| `crash_stability` | P0 | Mobile + Release Eng | Crash, freeze, won’t open, stuck |
| `network_errors` | P0 | Mobile + Backend | Network, slow, loading, timeout, server |
| `upi_payments` | P1 | Payments | UPI, payment, transfer, NEFT, IMPS |
| `cards` | P1 | Cards | Credit/debit card friction |
| `update_install` | P1 | Release Eng | Update / install / reinstall |
| `ux_performance` | P2 | Design + Mobile | Lag, UI/UX confusion |
| `customer_support` | P2 | Support | Care / helpline / complaint |
| `other` | P2 | Product | No keyword match |

### 5.2 Praise themes (4★–5★)

| ID | Intent |
|----|--------|
| `ease_of_use` | Easy, simple, convenient, smooth |
| `speed_performance` | Fast, quick, instant |
| `upi_payments_love` | UPI / payments working well |
| `features_utility` | Useful features / banking services |
| `ui_design_love` | Design / UI / look |
| `reliability_love` | Reliable / works well |
| `support_love` | Helpful support |
| `overall_love` | Great / recommend / best app |
| `praise_other` | Positive rating but no praise keyword |

### 5.3 Fix playbook sizing

- Built **only from Android 1★–2★ primary themes** (volume is highest and most actionable).
- Ordered backlog: network → login → crash → update → cards → UPI → UX.
- Each item includes: priority, root-cause hints, verify steps, telemetry names, customer evidence quotes.
- iOS themes are shown for **cross-check**, not for sizing the backlog count.

---

## 5.4 Pulse metrics & impact ranking

For the selected time window the dashboard computes:

| Metric | Rule |
|--------|------|
| Average rating | Mean of 1★–5★ scores (Android, iOS, combined) |
| NPS-like gap | `% happy (4–5★) − % issues (1–2★)` |
| P0 share | Login + crash + network primary tags as % of 1★/2★ comments |
| Unanswered issues | 1★/2★ comments with empty developer reply |
| Riskiest Android version | Highest 1★/2★ rate among versions with ≥25 reviews |

**Impact score** for each issue theme:

`impact = primaryCount × severityWeight × (1 + 0.5 × 1★ share)`  
where P0=3, P1=2, P2=1.

Fix playbook is **sorted by impact**, not a hardcoded theme order. Issue details include **Android + iOS** counts.

## 6. Time windows & aggregation

Dashboard `range` query (UI chips):

| Key | Window |
|-----|--------|
| `1d` | Last 1 day |
| `7d` | Last 7 days |
| `30d` | Last 30 days |
| `90d` | Last 90 days |
| `365d` | Last year |
| `all` | All stored reviews |
| `monthwise` | All data; optional `month=YYYY-MM` filter |

**Business rule:** UI range filters charts/KPIs, but:

- **Month picker list** always uses full history.
- **Regression alerts** always use full history, then compare last 7d vs prior 7d on **1★–2★ only**.

Other aggregations: weekly volume (Mon-start weeks), daily counts, top versions, length buckets, word clouds (stopword-filtered), developer-reply stats (generic-template detection).

---

## 7. Regression alerts & version overlays

### 7.1 Alerts (`BuildAlerts`)

Input: **1★–2★ only** (so 5★ volume cannot drown issue spikes).

| Kind | Trigger (approx.) | Severity |
|------|-------------------|----------|
| Volume WoW | Current 7d count ≥ 8 and ≥ 1.5× prior 7d | P0 |
| Theme spike | Theme count ≥ 5 and ≥ 1.6× prior | P0/P1 by theme |
| Version spike | Version count ≥ 4 and ≥ 1.7× prior | P0/P1 |

Max **12** alerts, sorted by severity then ratio. Shown in UI banner; optional webhook if any **P0** after refresh.

### 7.2 Version markers (`VersionMarkers`)

- For top versions by count, mark **first-seen calendar date** and map to week column.
- Overlay on Android weekly chart (“did this build correlate with rating damage?”).
- Proxy for store release date (public feeds do not publish official release calendars).

---

## 8. Dashboard UI features

| Area | Behaviour |
|------|-----------|
| **Platform focus** | Both / Android / iOS — hides opposite deep-dive sections |
| **Time bar** | Range chips + month-wise select |
| **Theme** | Defaults to **black dark**; toggle persists in `localStorage` |
| **Happy vs issues** | Equal-width panels: themes, words, evidence (aligned layout) |
| **Rating mix** | Combined 1★–5★ distribution bars |
| **Android / iOS deep dive** | KPIs, weekly chart (1–5★ stacks + version markers), themes, words, versions |
| **Compare** | Side-by-side theme pressure |
| **Versions** | Coverage cards; device model called out as Console-only |
| **Fix playbook** | Expandable issues + assignable actions |
| **Explorer** | Server `/api/reviews`: search, platform, score (`1`–`5`, `low`, `happy`), theme, version, sort; **presets** (localStorage); **deep-links** (`?theme=&version=&score=&q=`); CSV export |

CSP-safe UI: no inline styles; SVG bars; static CSS/JS under `/static/`.

---

## 9. HTTP API (Go host)

Base path default: `/digital-banking-telemetry` (`BASE_PATH`). Also serves `/healthz` at pod root.

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/` | public* | Dashboard HTML shell |
| GET | `/static/*` | public* | CSS/JS |
| GET | `/healthz`, `/health`, `/api/health` | public | Liveness + store meta |
| GET | `/api/meta` | public* | Counts / fetch status |
| GET | `/api/dashboard?range=&month=` | public* | Full analysed payload |
| GET | `/api/reviews?...` | public* | Paginated explorer search + facets |
| POST | `/api/refresh` | **admin** | Live scrape into memory |
| POST | `/api/import` | **admin** | Replace/merge JSON bundles |

\*When `ALLOW_PUBLIC_READ=true` (default). Admin: `Authorization: Bearer <ADMIN_TOKEN>` or `X-Admin-Token`.

### `/api/reviews` query params

`q`, `platform` (`all|android|ios`), `score` (`all|1|2|3|4|5|low|happy`), `theme`, `version` (`all|__none__|<ver>`), `sort` (`date-desc|date-asc|thumbs-desc|len-desc`), `limit` (default 100, max 500), `offset`.

Low-signal (spam) reviews are excluded from search results.

---

## 10. Configuration (environment)

| Variable | Default | Role |
|----------|---------|------|
| `ADDR` | `:8080` | Listen address |
| `BASE_PATH` | `/digital-banking-telemetry` | Ingress prefix |
| `ADMIN_TOKEN` | empty | Protects refresh/import |
| `ALLOW_PUBLIC_READ` | `true` | Public dashboard/API read |
| `FETCH_ON_START` | `false` | Network scrape on boot |
| `REFRESH_EVERY` | `24h` | Scheduler interval |
| `LOOKBACK_DAYS` | `200` | Fetch window |
| `ANDROID_APP_ID` / `IOS_APP_ID` | HDFC defaults | Targets |
| `COUNTRY` / `LANG` | `in` / `en` | Store locale |
| `ASC_ISSUER_ID` / `ASC_KEY_ID` / `ASC_PRIVATE_KEY` | — | iOS Connect depth |
| `ALERT_WEBHOOK_URL` | — | P0 alert notify |
| `SEED_DIR` | — | Optional dir seed instead of embed |
| `HDFC_INSECURE_TLS` / `NODE_EXTRA_CA_CERTS` | — | Corporate TLS for Node scrapes |

---

## 11. Security & hosting constraints

- **No PVC / mkdir** in the happy path — memory + embedded seed for air-gapped K8s.
- Security headers: `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`.
- Dashboard CSP-oriented: scripts/styles from same origin only.
- Write APIs require admin token; do not expose refresh/import publicly.
- Device model / OS never claimed as available without Console credentials.

---

## 12. Node rebuild pipeline (offline HTML)

For static `dashboard.html` without Go:

```bash
npm run rebuild          # fetch + categorize + build
npm run rebuild:skip-fetch
```

Scripts: `fetch-reviews.mjs`, `fetch-ios-reviews.mjs`, `categorize.mjs`, `enrich-platforms.mjs`, `build-dashboard-data.mjs`, `generate-dashboard-html.mjs`.  
Requires **Node ≥ 18.17**.

---

## 13. Explicit non-goals / limits

| Item | Status |
|------|--------|
| Play Console device/OS | Optional; not in public scrape |
| Full iOS history | Needs ASC; public RSS capped |
| Competitor benchmarks | Not implemented |
| Jira sync / ticket workflow | Fix plan is local backlog only |
| Viewer login beyond network ACL | Optional future; admin token for writes only |
| ML sentiment | Keyword/rules based, deterministic |

---

## 14. Key code map

| Concern | Location |
|---------|----------|
| Android fetch | `internal/fetch/android.go` |
| iOS RSS + ASC | `internal/fetch/ios.go`, `ios_connect.go` |
| Theme / sentiment / fix plan | `internal/analyze/analyze.go` |
| Text clean | `internal/analyze/textclean.go` |
| Alerts / version markers | `internal/analyze/alerts.go` |
| Explorer search | `internal/analyze/search.go` |
| HTTP API | `internal/httpserver/server.go` |
| Config | `internal/config/config.go` |
| In-memory store | `internal/store/` |
| Embedded seed | `internal/seeddata/` |
| UI | `web/dashboard.html`, `web/static/dashboard.{css,js}` |

---

## 15. Verification checklist

```bash
cd hdfc-reviews
go test ./...
go build -o bin/service ./cmd/hdfc-reviews
ADDR=:8080 FETCH_ON_START=false ./bin/service
# open /digital-banking-telemetry/
# confirm: rating mix 1–5, Happy vs issues, alerts/markers, explorer score=happy|low
```
