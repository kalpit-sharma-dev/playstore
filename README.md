# Play Store review analysis

## HDFC Bank App: Banking & Cards (1★ + 2★, last 60 days)

Analysis of public Google Play **1-star and 2-star reviews with comments** for
[`com.hdfcbank.android.now`](https://play.google.com/store/apps/details?id=com.hdfcbank.android.now&hl=en_IN&gl=IN).

See **[`hdfc-reviews/FIX-PLAN.md`](hdfc-reviews/FIX-PLAN.md)** for the categorized backlog and fix form.

### Quick start

```bash
cd hdfc-reviews
npm install
node fetch-reviews.mjs   # pulls 1★ + 2★ reviews (IN, last 60 days)
node categorize.mjs      # themes + CSVs + report JSON
```

### Key artifacts

| File | Description |
|------|-------------|
| `hdfc-reviews/dashboard.html` | **Interactive HTML dashboard** (open in browser) |
| `hdfc-reviews/low-star-60d.csv` | All **1★ + 2★** comments |
| `hdfc-reviews/one-star-60d.csv` | 1★ only |
| `hdfc-reviews/two-star-60d.csv` | 2★ only |
| `hdfc-reviews/categorized-report.json` | Theme counts (combined + by rating) |
| `hdfc-reviews/FIX-PLAN.md` | Prioritized fix backlog |

```bash
# Rebuild dashboard after re-fetch
node build-dashboard-data.mjs && node generate-dashboard-html.mjs
# Then open dashboard.html (or: python3 -m http.server 8765)
```
