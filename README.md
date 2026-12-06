# Play Store review analysis

## HDFC Bank App: Banking & Cards (1★, last 60 days)

Analysis of public Google Play **1-star reviews with comments** for
[`com.hdfcbank.android.now`](https://play.google.com/store/apps/details?id=com.hdfcbank.android.now&hl=en_IN&gl=IN).

See **[`hdfc-reviews/FIX-PLAN.md`](hdfc-reviews/FIX-PLAN.md)** for the categorized backlog and fix form.

### Quick start

```bash
cd hdfc-reviews
npm install
node fetch-reviews.mjs   # pulls 1★ reviews (IN, last 60 days)
node categorize.mjs      # themes + fix-plan JSON
```

### Key artifacts

| File | Description |
|------|-------------|
| `hdfc-reviews/one-star-60d.csv` | All 1★ comments |
| `hdfc-reviews/categorized-report.json` | Theme counts + samples |
| `hdfc-reviews/FIX-PLAN.md` | Prioritized fix backlog |
