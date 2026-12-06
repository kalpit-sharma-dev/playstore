# Play Store review analysis

## HDFC Bank App: Banking & Cards (1★ + 2★, last 200 days)

Analysis of public Google Play **1-star and 2-star reviews with comments** for
[`com.hdfcbank.android.now`](https://play.google.com/store/apps/details?id=com.hdfcbank.android.now&hl=en_IN&gl=IN).

### Open first

- **`hdfc-reviews/dashboard.html`** — interactive dashboard + **fix playbook** (root causes, verify steps, done-when, telemetry, evidence)
- **`hdfc-reviews/FIX-PLAN.md`** — backlog summary
- **`hdfc-reviews/low-star.csv`** — all comments

### Rebuild

```bash
cd hdfc-reviews
npm install
node fetch-reviews.mjs                                    # last 200 days, 1★+2★
node categorize.mjs
node build-dashboard-data.mjs && node generate-dashboard-html.mjs
```

### Key artifacts

| File | Description |
|------|-------------|
| `dashboard.html` | Full intelligence + fix playbook UI |
| `low-star.json` / `low-star-200d.json` | Combined raw reviews |
| `low-star.csv` / `low-star-200d.csv` | Combined CSV |
| `one-star.csv` / `two-star.csv` | Per-rating CSV |
| `categorized-report.json` | Theme counts + samples |
| `FIX-PLAN.md` | Prioritized fix backlog |
