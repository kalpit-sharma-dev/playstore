# HDFC Reviews — Go host (single binary)

Serves the dashboard from one Go binary. **Review JSON is embedded at build time**, so Kubernetes pods with **no internet** still show data.

## How data gets into the pod

1. On a machine with network (or from existing scrapes), refresh JSON.
   Needs **Node >= 18.17** (20 LTS recommended). Node 17 fails with `ReadableStream is not defined`.
   ```bash
   cd hdfc-reviews
   nvm install 20 && nvm use 20   # if needed
   rm -rf node_modules && npm install
   npm run rebuild                # re-scrape Play/App Store
   ./scripts/sync-seed.sh         # copies into internal/seeddata/
   ```
   Corporate TLS (`unable to get local issuer certificate`):
   ```bash
   export NODE_EXTRA_CA_CERTS=/path/to/corp-root-ca.pem
   # or temporarily:
   HDFC_INSECURE_TLS=1 npm run rebuild
   ```
   Scrapes now include **all ratings 1★–5★** (page caps on 3★–5★). Outputs:
   `all-ratings.json` (+ legacy `low-star.json`) and `ios-all-ratings.json` (+ legacy `ios-low-star.json`).
   If you already have those files and only need to rebuild HTML:
   `npm run rebuild:skip-fetch`
2. Build binary (embeds `android.json` + `ios.json`):
   ```bash
   CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o bin/service ./cmd/hdfc-reviews
   ```
3. Docker/Jenkins packages `bin/service` — no PVC, no mkdir, no runtime fetch.

On start the process loads the embedded seed into memory. Set `FETCH_ON_START=true` only if the pod can reach Play/App Store.

## Build + Docker

```bash
cd hdfc-reviews
./scripts/sync-seed.sh
CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o bin/service ./cmd/hdfc-reviews
docker build -t hdfc-reviews:latest -f Dockerfile .
```

## Helm env (air-gapped)

```yaml
env:
  digital_banking_telemetry:
    - name: ADDR
      value: ":8080"
    - name: BASE_PATH
      value: /digital-banking-telemetry   # must match vsconfig.value
    - name: ALLOW_PUBLIC_READ
      value: "true"
    - name: FETCH_ON_START
      value: "false"
    - name: ADMIN_TOKEN
      valueFrom:
        secretKeyRef:
          name: hdfc-reviews-secrets
          key: ADMIN_TOKEN
```

No `DATA_DIR`, volumes, or seed mounts.

Open: `https://<host>/digital-banking-telemetry/`

Health: BackendConfig `requestPath: /health` on port `8080`.

## Updating data later

Re-scrape → `./scripts/sync-seed.sh` → rebuild binary → redeploy image. That is the only way to refresh data when the cluster has no egress.

## Optional: richer iOS + alerts

```yaml
- name: ASC_ISSUER_ID
  valueFrom: { secretKeyRef: { name: hdfc-reviews-secrets, key: ASC_ISSUER_ID } }
- name: ASC_KEY_ID
  valueFrom: { secretKeyRef: { name: hdfc-reviews-secrets, key: ASC_KEY_ID } }
- name: ASC_PRIVATE_KEY
  valueFrom: { secretKeyRef: { name: hdfc-reviews-secrets, key: ASC_PRIVATE_KEY } }
- name: ALERT_WEBHOOK_URL
  valueFrom: { secretKeyRef: { name: hdfc-reviews-secrets, key: ALERT_WEBHOOK_URL } }
```

See `APP-STORE-CONNECT.md`. Explorer deep-links: `?q=login&theme=login&version=11.1.0#explorer`. Server search: `GET /api/reviews`.
