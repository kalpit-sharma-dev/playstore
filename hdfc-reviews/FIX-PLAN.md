# HDFC Bank App — 1★ + 2★ issues (last 200 days)

**Android:** [HDFC Bank App: Banking & Cards](https://play.google.com/store/apps/details?id=com.hdfcbank.android.now&hl=en_IN&gl=IN) (`com.hdfcbank.android.now`)  
**iOS:** [App Store](https://apps.apple.com/in/app/hdfc-bank-app-banking-cards/id6504402552) (`6504402552`)  
**Window:** last **200 days** (Asia/Calcutta)  

> Public APIs only unless Play Console credentials are bound (`PLAY-CONSOLE.md`). Apple’s public Customer Reviews API caps at ~500 reviews (10 pages); iOS counts are a 1★/2★ subset after filter, not a full App Store Connect export.

## Open first

1. **`dashboard.html`** — intelligence UI + **iOS + Console** tab + fix playbook  
2. **`low-star.csv`** / **`ios-low-star.csv`** — every 1★ + 2★ comment  
3. This file — backlog summary  

```bash
cd hdfc-reviews
npm install
node fetch-reviews.mjs
node fetch-ios-reviews.mjs
node categorize.mjs
node enrich-platforms.mjs
node build-dashboard-data.mjs && node generate-dashboard-html.mjs
```

## What to fix (priority)

### P0
- Slow open / false network / loading hangs  
- Login / MPIN / biometric / auth loops  
- Crash / won’t open / reinstall folklore  

### P1
- Post-update regressions  
- Card PIN / rewards CTA / bill-pay  
- UPI pending vs failed clarity  

### P2
- UX lag simplification  
- Support ticket status + outage banners  

Each item in the dashboard **Fix playbook** includes: root causes, verification steps, owner actions, done-when criteria, telemetry names, and customer evidence quotes.

## Platform parity notes

- Android public feed: developer replies + app version available; **device/OS need Console**.  
- iOS public API: same theme pressure (login, network/slow, crash) on a smaller sample.  
- Cross-platform summary: `cross-platform.json` and dashboard **iOS + Console** section.  
