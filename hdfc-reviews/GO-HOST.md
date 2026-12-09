# HDFC Reviews — Go host (single binary)

Serves the dashboard UI from one Go binary. Review data is **in memory only** (no `mkdir`, no PVC, no volume mounts). On every pod start the process fetches the last `LOOKBACK_DAYS` (default 200) of Android + iOS 1★/2★ reviews.

## Build

```bash
cd hdfc-reviews
CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o bin/service ./cmd/hdfc-reviews
docker build -t hdfc-reviews:latest -f Dockerfile .
```

## Run locally

```bash
export ADMIN_TOKEN=dev-token
export ADDR=:8080
export BASE_PATH=/digital-banking-telemetry
./bin/service   # fetches on start by default (-fetch-on-start=true)
```

Open `http://localhost:8080/digital-banking-telemetry/`

## Helm env (simple — no DATA_DIR / volumes)

```yaml
env:
  digital_banking_telemetry:
    - name: ADDR
      value: ":8080"
    - name: BASE_PATH
      value: /digital-banking-telemetry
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
    - name: ADMIN_TOKEN
      valueFrom:
        secretKeyRef:
          name: hdfc-reviews-secrets
          key: ADMIN_TOKEN
```

**Do not set** `DATA_DIR`, `SEED_DIR`, or volume mounts for `/data` / `/seed`.

`vsconfig.value` and `BASE_PATH` must match (e.g. both `/digital-banking-telemetry`).

Open: `https://<host>/digital-banking-telemetry/`

BackendConfig health check (hits pod :8080 directly):

```yaml
backendconfig:
  healthCheck:
    requestPath: /health
    port: 8080
```

## Behaviour

| Event | What happens |
|-------|----------------|
| Pod start / redeploy | Memory is empty → fetch last 200 days Android + iOS |
| Pod running | Re-fetch every `REFRESH_EVERY` (default 24h) |
| Pod deleted | All review data gone (by design) |

Manual refresh: `curl -X POST -H "X-Admin-Token: $ADMIN_TOKEN" http://<host>/digital-banking-telemetry/api/refresh`
