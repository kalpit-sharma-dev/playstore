# HDFC Reviews — Go host (single binary)

Serves the existing dashboard UI from one Go binary, persists Android + iOS review files under `DATA_DIR` (mount a PVC in Kubernetes), refreshes daily, and accepts authenticated external imports in the same JSON format.

## Build

```bash
cd hdfc-reviews
go build -o hdfc-reviews ./cmd/hdfc-reviews
```

Docker (enterprise pattern — CI builds the binary, Dockerfile only packages it):

```bash
cd hdfc-reviews
CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o bin/service ./cmd/hdfc-reviews
docker build -t hdfc-reviews:latest -f Dockerfile .
# runtime: mount PVC at /data; set ADMIN_TOKEN / DATA_ENCRYPTION_KEY via Secret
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

Open `http://localhost:8080/digital-banking-telemetry/rating/` locally when using the default base path.
Time filters: 1 day / week / month / quarter / year / all / month-wise. Set `BASE_PATH=/` to serve at root.

### Helm / Ingress 404 checklist

If Ingress/VS path is `/digital-banking-telemetry` and you open
`https://<host>/digital-banking-telemetry/rating`, the pod still sees that **full** path
(unless a rewrite strips the prefix). Set:

```yaml
env:
  digital_banking_telemetry:
    - name: BASE_PATH
      value: /digital-banking-telemetry/rating
```

Then open **`https://<host>/digital-banking-telemetry/rating/`** (trailing slash).

Also set BackendConfig health check to a root probe (hits pod :8080 directly):

```yaml
backendconfig:
  healthCheck:
    requestPath: /health   # or /healthz — both are served at container root
    port: 8080
```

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
| GET | `{BASE_PATH}/` | public | Dashboard HTML with injected filtered data (`?range=` / `?month=`) |
| GET | `{BASE_PATH}/api/dashboard?range=30d` | public | JSON payload used by the UI |
| GET | `{BASE_PATH}/api/meta` | public | Store metadata |
| GET | `{BASE_PATH}/healthz` (and `/healthz`) | public | Liveness |
| POST | `{BASE_PATH}/api/refresh` | `X-Admin-Token` | Fetch Android + iOS now |
| POST | `{BASE_PATH}/api/import` | `X-Admin-Token` | Load external JSON |

Default `BASE_PATH` is `/digital-banking-telemetry/rating` (matches common mb-helmcharts Ingress + `/rating` suffix).

`range` values: `1d`, `7d`, `30d`, `90d`, `365d`, `all`, `monthwise`. Optional `month=YYYY-MM` with `monthwise`.

## Environment variables (YAML)

```yaml
env:
  # Required for K8s persistence (mount PVC here)
  - name: DATA_DIR
    value: /data

  # Required for import/refresh APIs (fail closed if unset)
  - name: ADMIN_TOKEN
    valueFrom:
      secretKeyRef:
        name: hdfc-reviews-secrets
        key: ADMIN_TOKEN

  # Optional but recommended at rest — keep stable across redeploys
  - name: DATA_ENCRYPTION_KEY
    valueFrom:
      secretKeyRef:
        name: hdfc-reviews-secrets
        key: DATA_ENCRYPTION_KEY

  # Optional — defaults shown
  - name: ADDR
    value: ":8080"
  - name: BASE_PATH
    value: /digital-banking-telemetry/rating
  - name: SEED_DIR
    value: /seed
  - name: ALLOW_PUBLIC_READ
    value: "true"
  - name: REFRESH_EVERY
    value: "24h"
  - name: LOOKBACK_DAYS
    value: "200"
  - name: ANDROID_APP_ID
    value: "com.hdfcbank.android.now"
  - name: IOS_APP_ID
    value: "6504402552"
  - name: COUNTRY
    value: "in"
  - name: LANG
    value: "en"
```

| Variable | Default | Notes |
|----------|---------|-------|
| `DATA_DIR` | `./data` | PVC path in K8s (`/data`) |
| `ADMIN_TOKEN` | _(empty)_ | Required for `POST /api/import` and `POST /api/refresh` |
| `DATA_ENCRYPTION_KEY` | _(empty)_ | Optional AES-GCM passphrase |
| `ADDR` | `:8080` | Listen address |
| `BASE_PATH` | `/digital-banking-telemetry/rating` | Full URL prefix the **pod** receives (`/` or empty = root) |
| `SEED_DIR` | `.` | Seeds `low-star.json` / `ios-low-star.json` when store empty |
| `ALLOW_PUBLIC_READ` | `true` | Public dashboard + `/api/dashboard` |
| `REFRESH_EVERY` | `24h` | Daily fetch interval |
| `LOOKBACK_DAYS` | `200` | Fetch window |
| `ANDROID_APP_ID` | `com.hdfcbank.android.now` | Play package |
| `IOS_APP_ID` | `6504402552` | App Store id |
| `COUNTRY` | `in` | Store country |
| `LANG` | `en` | Play language |

## Kubernetes

See `deploy/k8s.yaml` (includes the full `env` block above). Mount a PVC at `/data` so pod restarts keep review files. Set `ADMIN_TOKEN` and `DATA_ENCRYPTION_KEY` via Secret. Optionally seed via a ConfigMap mounted at `/seed`.

Open the dashboard at: `https://<host>/digital-banking-telemetry/rating/` (trailing slash).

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
