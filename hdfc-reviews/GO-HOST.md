# HDFC Reviews — Go host (single binary)

Serves the existing dashboard UI from one Go binary, persists Android + iOS review files under `DATA_DIR` (mount a PVC in Kubernetes), refreshes daily, and accepts authenticated external imports in the same JSON format.

## Build

```bash
cd hdfc-reviews
go build -o hdfc-reviews ./cmd/hdfc-reviews
```

Docker:

```bash
docker build -t hdfc-reviews:latest -f Dockerfile .
```

## Run locally

```bash
export DATA_DIR=./data
export SEED_DIR=.          # seeds low-star.json + ios-low-star.json on empty store
export ADMIN_TOKEN=dev-token
export DATA_ENCRYPTION_KEY='optional-passphrase'   # AES-GCM at rest when set
export ADDR=:8080
./hdfc-reviews
```

Open `http://localhost:8080/` — anyone can read. Time filters: 1 day / week / month / quarter / year / all / month-wise.

### Daily refresh

- Automatic every `REFRESH_EVERY` (default `24h`).
- Manual: `curl -X POST -H "X-Admin-Token: $ADMIN_TOKEN" http://localhost:8080/api/refresh`
- One-shot CLI: `./hdfc-reviews -refresh-once`

### Import external data (same format)

POST JSON with `android` and/or `ios` review bundles (same shape as `low-star.json` / `ios-low-star.json`), or a `reviews` array with `platform` set:

```bash
curl -X POST http://localhost:8080/api/import \
  -H "X-Admin-Token: $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  --data-binary @low-star.json
```

Bare bundles without a wrapper are accepted when `platform` is `android` or `ios`.

## API

| Method | Path | Auth | Notes |
|--------|------|------|-------|
| GET | `/` | public | Dashboard HTML with injected filtered data (`?range=` / `?month=`) |
| GET | `/api/dashboard?range=30d` | public | JSON payload used by the UI |
| GET | `/api/meta` | public | Store metadata |
| GET | `/healthz` | public | Liveness |
| POST | `/api/refresh` | `X-Admin-Token` | Fetch Android + iOS now |
| POST | `/api/import` | `X-Admin-Token` | Load external JSON |

`range` values: `1d`, `7d`, `30d`, `90d`, `365d`, `all`, `monthwise`. Optional `month=YYYY-MM` with `monthwise`.

## Kubernetes

See `deploy/k8s.yaml`. Mount a PVC at `/data` so pod restarts keep review files. Set `ADMIN_TOKEN` and `DATA_ENCRYPTION_KEY` via Secret. Optionally seed via a ConfigMap mounted at `/seed`.

## Persistence after pod redeploy

Yes — reviews survive redeploys **when `DATA_DIR` is a PVC** (see `deploy/k8s.yaml` → `/data`). The process reloads `android/reviews.json` + `ios/reviews.json` on boot. Without a volume, container disk is wiped.

The daily scheduler also checks `LastFetchAt` on startup: if the last fetch is older than `REFRESH_EVERY`, it refreshes immediately so short-lived pods still pick up new reviews.

## iOS fetch note

Apple’s public Customer Reviews RSS is used for iOS. If that feed returns empty from your network (datacenter egress sometimes sees an empty feed), existing PVC/seed data still serves the UI; use `POST /api/import` with `ios-low-star.json`-shaped payloads as a fallback. Android Play batchexecute continues to refresh normally.

## Security notes

- Data directory permissions are `0700`; files written `0600`.
- Optional AES-GCM encryption when `DATA_ENCRYPTION_KEY` is set (magic header `HDFC1`).
- Mutating endpoints require `ADMIN_TOKEN` (fail closed if unset).
- Public read is controlled by `ALLOW_PUBLIC_READ` (default `true` so the shared URL works).
- Keep `DATA_ENCRYPTION_KEY` stable across redeploys or encrypted files will not open.
