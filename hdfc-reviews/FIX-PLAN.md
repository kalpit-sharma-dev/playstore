# HDFC Bank App — 1★ + 2★ Play Store issues (last 60 days)

**App:** [HDFC Bank App: Banking & Cards](https://play.google.com/store/apps/details?id=com.hdfcbank.android.now&hl=en_IN&gl=IN) (`com.hdfcbank.android.now`)  
**Store score (at fetch):** 4.55 · **Version:** 11.1.0  
**Window:** 7 Oct 2026 → 6 Dec 2026 (Asia/Calcutta)  
**Dataset:** **2,391** public low-star reviews with comments  
- **1★:** 2,128  
- **2★:** 263  

> Note: Play’s public API returns the reviews it exposes for scraping/display — not a private full dump of every rating. Treat volume as directional for prioritization.

## How to use this pack

| File | Purpose |
|------|---------|
| `low-star-60d.csv` | All **1★ + 2★** comments (score, date, user, thumbsUp, version, text) |
| `one-star-60d.csv` | 1★ only |
| `two-star-60d.csv` | 2★ only |
| `low-star-60d.json` | Combined raw JSON |
| `two-star-60d.json` | 2★ raw JSON |
| `categorized-report.json` | Theme counts (combined + by rating), samples |
| `FIX-PLAN.md` | This backlog — issues in a form ready to assign & fix |
| `fetch-reviews.mjs` / `categorize.mjs` | Re-runnable scripts |

```bash
cd hdfc-reviews && npm install && node fetch-reviews.mjs && node categorize.mjs
```

## Theme breakdown (primary category) — 1★ + 2★ combined

| # | Theme | Reviews | Share |
|---|-------|--------:|------:|
| 1 | Network / connectivity / timeout / slow loading | 560 | 23.4% |
| 2 | Other / general dissatisfaction (short / unclear) | 525 | 22.0% |
| 3 | Login / authentication (MPIN, biometric, loops) | 484 | 20.2% |
| 4 | Crash / freeze / won’t open | 388 | 16.2% |
| 5 | Poor UX / design / performance | 136 | 5.7% |
| 6 | Update / install / device compatibility | 106 | 4.4% |
| 7 | Credit / debit card management | 74 | 3.1% |
| 8 | UPI / payments / transfers | 38 | 1.6% |

### 2★ alone (same themes — useful as “still broken but not rage-quit”)

| Theme | 2★ reviews | Share of 2★ |
|-------|----------:|------------:|
| Network / slow / timeout | 71 | 27.0% |
| Login / authentication | 59 | 22.4% |
| Crash / won’t open | 47 | 17.9% |
| Other / unclear | 47 | 17.9% |
| UX / lag | 13 | 4.9% |
| Update / install | 11 | 4.2% |
| Cards | 7 | 2.7% |

**Takeaway:** 2★ comments reinforce the same P0 reliability stack as 1★ (slow load, login, crash) rather than introducing a different problem set. Treat them as confirmatory signal and slightly more specific UX wording.

---

## Fix form (prioritized backlog)

### P0 — Reliability blockers (do first)

#### P0-1 · Kill slow open / endless loading / false network errors
- **Combined primary:** 560 · **2★ primary:** 71  
- **Customer pain:** Splash hangs, “slow network” on good connectivity, opaque errors.  
- **2★ evidence:** “taking 5min just to login… cannot use the app seamlessly without lagging”

| ID | Owner | Action | Done when |
|----|-------|--------|-----------|
| P0-1a | Mobile + Platform | Cold-start budget: open → login ≤ 3s p95 on mid-range Android; ship RUM | Dashboard shows p50/p95 under budget for 7 days |
| P0-1b | Mobile | Replace generic network/slow-internet strings with typed errors | No “slow network” when device online + APIs up |
| P0-1c | Backend | Alert p95 on bootstrap/session/home APIs; cached read-only home on failure | Page + runbook + degraded mode live |
| P0-1d | Mobile | Loading watchdog + recovery CTA (retry / clear cache / safe mode) | Soft-hang > N sec always offers recovery |

#### P0-2 · Stabilize login, MPIN, biometric & auth loops
- **Combined primary:** 484 · **2★ primary:** 59  
- **Customer pain:** Can’t log in, biometric loops, mid-session logout, login keyboard lag.  
- **2★ evidence:** “most of the time it is unable to login… Speed is very slow as compared to other banking apps”

| ID | Owner | Action | Done when |
|----|-------|--------|-----------|
| P0-2a | Mobile + Identity | Auth funnel analytics with fail reason codes | Weekly top-10 fail codes reviewed |
| P0-2b | Mobile | Fix login keyboard focus/lag; respect system IME + dark mode | No forced broken custom keyboard on Android |
| P0-2c | Mobile | Biometric re-bind after update; break infinite auth loops | Update path QA green; no reinstall required |
| P0-2d | Mobile | Explain forced re-login; preserve draft payment state | Mid-payment logout doesn’t lose intent |

#### P0-3 · Fix won’t-open, freezes, crash loops
- **Combined primary:** 388 · **2★ primary:** 47  
- **2★ evidence:** “app gets frequently crashed.every time I uninstalled the app and reinstalled it”

| ID | Owner | Action | Done when |
|----|-------|--------|-----------|
| P0-3a | Mobile | Triage Crashlytics/Play Vitals ANR+crash top clusters (60d, by OEM/OS) | Top 10 clusters assigned with owners |
| P0-3b | Mobile | Startup circuit breaker; defer non-critical SDK init | Open-fail rate down vs prior 2 weeks |
| P0-3c | Release Eng | Staged rollout with crash/ANR gates | Auto-halt on open-fail spike |
| P0-3d | Mobile / Security | Explain “Risky app detected”; offer secure continue path | No reinstall-only dead end |

### P1 — Journey breakage

#### P1-1 · Post-update regressions & install friction
- Combined update theme: 106 · 2★: 11  
- Staged rollout + smoke (login, balance, UPI); MPIN/biometric upgrade tests; soft force-update with retry/support link.

#### P1-2 · Card PIN, controls, rewards, bill-pay
- Combined cards: 74 · 2★: 7  
- **2★ evidence:** “After entering the point balance in the redeem box there is no option for the submit button”  
- E2E card PIN set; fix rewards Confirm/Submit disappearing; bill-pay refresh; discoverable change-PIN.

#### P1-3 · UPI / payment pending vs failed clarity
- Combined UPI primary is lower (login/network fail first); 2★ still reports “stuck at UPI payment interface for long time”.  
- Pending auto-refresh; dispute CTA; UPI error-code dashboard.

### P2 — Trust & usability

#### P2-1 · UX lag simplification + support handoff
- Cut steps for top 5 tasks; home carousel performance budget; in-app ticket status + human callback; outage banner.

---

## Suggested 2-sprint sequence

1. **Sprint A (P0):** startup/loading watchdog + typed network errors + Crashlytics top ANRs + auth fail-code funnel.  
2. **Sprint B (P0/P1):** biometric/update migration, staged rollout gates, card PIN + rewards CTA bugs, UPI pending UX.  
3. **Ongoing:** weekly re-pull of 1★+2★ comments and compare theme shares before/after releases.

## Sample customer quotes

**1★ — loading:**  
> “Every time I try to open it, it just freezes on the loading screen and does absolutely nothing.”

**2★ — slow login:**  
> “nowadays the banking app is so slow that it is taking 5min just to login and cannot use the app seamlessly without lagging”

**2★ — crash:**  
> “app gets frequently crashed.every time I uninstalled the app and reinstalled it.plz fix it.”

**2★ — rewards:**  
> “Not able to redeem the Debit card point… After entering the point balance… there is no option for the submit button”
