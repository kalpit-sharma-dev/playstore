# App Store Connect (iOS depth)

Public Apple RSS often returns few/zero reviews. For deeper iOS history, bind App Store Connect API keys.

## Env vars

```bash
export ASC_ISSUER_ID="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
export ASC_KEY_ID="XXXXXXXXXX"
export ASC_PRIVATE_KEY_PATH="/path/to/AuthKey_XXXXXXXXXX.p8"
# or paste PEM:
# export ASC_PRIVATE_KEY="$(cat AuthKey_XXXXXXXXXX.p8)"
```

## Behaviour

On `POST /api/refresh` or `-fetch-on-start` / `-refresh-once`, `FetchIOS` tries Connect first.
If credentials are missing, invalid, or return 0 rows, it falls back to public RSS.

Connect still does **not** expose device model / OS the way Play Console can. It does deepen review volume beyond the ~500 RSS cap.

## Create a key

App Store Connect → Users and Access → Integrations → App Store Connect API → generate key with **App Manager** (or access to Customer Reviews).
