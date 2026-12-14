# Play Console export (fuller than public API)

## What we already have without Console

From the **public** Google Play feed (`google-play-scraper`) for the last 200 days:

| Field | Coverage in our dataset |
|-------|-------------------------|
| Review text | 100% |
| Star rating | 100% (1★ + 2★ filter) |
| App version | ~86% |
| Developer reply text | ~98% |
| Thumbs up | yes |
| Device model / OS | **not available** publicly |
| Exact reply timestamp | partial / not always present |
| Full population of every rating | **not available** (API feed only) |

Device model, Android OS, and a complete dump of every review require **Google Play Console** (or the Play Developer Reporting / Reply to Reviews API) with developer credentials.

## What Console unlocks

- Device + Android OS + app version on each review  
- Full review history export (CSV) beyond the public feed  
- Reply workflows and reply metrics  
- Ratings over time charts tied to releases  
- Vitals (crash/ANR) joined to the same app versions customers name  

## How to connect (when you have access)

1. In Play Console → **Setup → API access**, link a Google Cloud project and create a service account with **View app information** (and Reply to reviews if needed).  
2. Download the JSON key.  
3. Add it as a Cursor secret (do **not** paste into chat), e.g. name:
   - `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON`
4. Run:

```bash
cd hdfc-reviews
# Secret must be available in the environment as GOOGLE_PLAY_SERVICE_ACCOUNT_JSON
node fetch-play-console.mjs
```

The script writes `play-console-export.json` / `.csv` when credentials work; otherwise it exits with a clear message and falls back to the public enrichment already in the dashboard (**developer replies + version mix**).

## Package

`com.hdfcbank.android.now`
