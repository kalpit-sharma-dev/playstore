# Play Store + App Store review analysis

**HDFC Review Intelligence** — analyse **Google Play** and **App Store** reviews for the HDFC Bank mobile app (all ratings **1★–5★**), surface what made customers **happy** vs **sad/blocked**, and drive a prioritised fix playbook.

| | |
|--|--|
| Android | [`com.hdfcbank.android.now`](https://play.google.com/store/apps/details?id=com.hdfcbank.android.now&hl=en_IN&gl=IN) |
| iOS | [id 6504402552](https://apps.apple.com/in/app/hdfc-bank-app-banking-cards/id6504402552) / `com.hdfcbank.ios.now` |
| Default window | Last **200 days** (configurable) |

---

## Full feature & business-logic documentation

**→ [`hdfc-reviews/FEATURES.md`](hdfc-reviews/FEATURES.md)** — complete reference for:

- Ingestion rules (Android pagination, iOS RSS vs App Store Connect)
- Rating buckets (happy 4–5★ / mixed 3★ / issues 1–2★)
- Issue & praise theme taxonomies
- Fix-playbook sizing rules
- Regression alerts & version overlays
- Text spam cleaning
- Dashboard UI behaviour
- HTTP APIs & environment variables
- Air-gapped Go host / seed embed

---

## Quick start (Go host — recommended)

Single binary; review JSON **embedded at build** (works offline / air-gapped K8s).

```bash
cd hdfc-reviews
./scripts/sync-seed.sh          # after a scrape, if refreshing seed
go build -o bin/service ./cmd/hdfc-reviews
export ADMIN_TOKEN=change-me ADDR=:8080
export BASE_PATH=/digital-banking-telemetry FETCH_ON_START=false
./bin/service
# open http://localhost:8080/digital-banking-telemetry/
```

See **`hdfc-reviews/GO-HOST.md`**, `Dockerfile`, `deploy/k8s.yaml`.

---

## Feature summary

| Area | What you get |
|------|----------------|
| **All ratings** | 1★–5★ fetch + rating-mix chart |
| **Happy vs issues** | Praise themes (4–5★) vs pain themes (1–2★) + evidence |
| **Fix playbook** | P0/P1/P2 backlog sized from Android low-star volume |
| **Alerts** | WoW spikes on issue volume / themes / versions (+ optional webhook) |
| **Version overlay** | First-seen version markers on weekly chart |
| **Explorer** | Server search, presets, deep-links, CSV export |
| **iOS depth** | Public RSS fallback; App Store Connect when `ASC_*` set |
| **Text clean** | Collapse `.....` / symbol spam; drop unreadable junk |
| **Themes** | Black dark theme by default (toggle to light) |

---

## Node scrape / static dashboard

Requires **Node.js ≥ 18.17**.

```bash
cd hdfc-reviews
npm install
npm run rebuild              # fetch + build dashboard.html
npm run rebuild:skip-fetch   # rebuild from existing JSON only
```

| Script | Role |
|--------|------|
| `fetch-reviews.mjs` | Android 1★–5★ → `all-ratings.json` |
| `fetch-ios-reviews.mjs` | iOS reviews → `ios-all-ratings.json` / legacy names |
| `scripts/sync-seed.sh` | Copy scrapes into `internal/seeddata/` for embed |

Optional: Play Console device/OS — **`hdfc-reviews/PLAY-CONSOLE.md`**.  
ASC credentials — **`hdfc-reviews/APP-STORE-CONNECT.md`**.

---

## Key paths

| Path | Description |
|------|-------------|
| `hdfc-reviews/FEATURES.md` | **Features + business logic (source of truth)** |
| `hdfc-reviews/cmd/hdfc-reviews` | Go service entrypoint |
| `hdfc-reviews/web/` | CSP-safe dashboard UI |
| `hdfc-reviews/internal/analyze/` | Themes, sentiment, alerts, search, text clean |
| `hdfc-reviews/internal/fetch/` | Play + iOS/ASC clients |
| `hdfc-reviews/internal/seeddata/` | Embedded Android/iOS JSON |
| `hdfc-reviews/FIX-PLAN.md` | Engineering backlog summary |

---

## Verify

```bash
cd hdfc-reviews
go test ./...
go build -o bin/service ./cmd/hdfc-reviews
```
