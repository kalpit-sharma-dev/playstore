# HDFC Bank App — 1★ Play Store issues (last 60 days)

**App:** [HDFC Bank App: Banking & Cards](https://play.google.com/store/apps/details?id=com.hdfcbank.android.now&hl=en_IN&gl=IN) (`com.hdfcbank.android.now`)  
**Store score (at fetch):** 4.55 · **Version:** 11.1.0  
**Window:** 7 Oct 2026 → 6 Dec 2026 (Asia/Calcutta)  
**Dataset:** **2,128** public 1★ reviews with comments (Google Play India feed, newest, `stars=1`)

> Note: Play’s public API returns the reviews it exposes for scraping/display — not a private full dump of every rating ever submitted. Treat volume as directional for prioritization.

## How to use this pack

| File | Purpose |
|------|---------|
| `one-star-60d.csv` | All 1★ comments (date, user, thumbsUp, version, text) |
| `one-star-60d.json` | Full raw JSON from the fetch |
| `categorized-report.json` | Theme counts, signals, sample quotes |
| `FIX-PLAN.md` | This backlog — issues in a form ready to assign & fix |
| `fetch-reviews.mjs` / `categorize.mjs` | Re-runnable scripts |

```bash
cd hdfc-reviews && npm install && node fetch-reviews.mjs && node categorize.mjs
```

## Theme breakdown (primary category)

| # | Theme | Reviews | Share |
|---|-------|--------:|------:|
| 1 | Network / connectivity / timeout / slow loading | 489 | 23.0% |
| 2 | Other / general dissatisfaction (short / unclear) | 478 | 22.5% |
| 3 | Login / authentication (MPIN, biometric, loops) | 425 | 20.0% |
| 4 | Crash / freeze / won’t open | 341 | 16.0% |
| 5 | Poor UX / design / performance | 123 | 5.8% |
| 6 | Update / install / device compatibility | 95 | 4.5% |
| 7 | Credit / debit card management | 67 | 3.1% |
| 8 | UPI / payments / transfers | 38 | 1.8% |
| 9 | Customer support / complaints | 21 | 1.0% |
| 10 | Balance / statement | 18 | 0.8% |

**Strong multi-label signals:** “slow/loading” in **36%** of all 1★ comments; “app not opening” **5%**; crash **2.7%**; MPIN **2.4%**; biometric **2.3%**.

Weekly 1★ volume stayed elevated (roughly 120–350 exposed reviews/week), with peaks around mid-Oct and early Nov 2026.

---

## Fix form (prioritized backlog)

Use this as the working plan. Each row is an assignable fix item.

### P0 — Reliability blockers (do first)

#### P0-1 · Kill slow open / endless loading / false network errors
- **Reviews (primary / multi-tag):** 489 / 742  
- **Customer pain:** Splash hangs, “slow network” on good 5G, opaque errors, banking blocked.  
- **Fix form:**

| ID | Owner | Action | Done when |
|----|-------|--------|-----------|
| P0-1a | Mobile + Platform | Cold-start budget: open → login ≤ 3s p95 on mid-range Android; ship RUM | Dashboard shows p50/p95 under budget for 7 days |
| P0-1b | Mobile | Replace generic network/slow-internet strings with typed errors | No “slow network” when device online + APIs up |
| P0-1c | Backend | Alert p95 on bootstrap/session/home APIs; cached read-only home on failure | Page + runbook + degraded mode live |
| P0-1d | Mobile | Loading watchdog + recovery CTA (retry / clear cache / safe mode) | Soft-hang > N sec always offers recovery |

#### P0-2 · Stabilize login, MPIN, biometric & auth loops
- **Reviews:** 425  
- **Customer pain:** Can’t log in, biometric loops, mid-session logout, login keyboard lag, “clear cache” folklore.  
- **Fix form:**

| ID | Owner | Action | Done when |
|----|-------|--------|-----------|
| P0-2a | Mobile + Identity | Auth funnel analytics with fail reason codes | Weekly top-10 fail codes reviewed |
| P0-2b | Mobile | Fix login keyboard focus/lag; respect system IME + dark mode | No forced broken custom keyboard on Android |
| P0-2c | Mobile | Biometric re-bind after update; break infinite auth loops | Update path QA green; no reinstall required |
| P0-2d | Mobile | Explain forced re-login; preserve draft payment state | Mid-payment logout doesn’t lose intent |

#### P0-3 · Fix won’t-open, freezes, crash loops
- **Reviews (primary / multi-tag):** 341 / 416  
- **Customer pain:** App dead on launch; only reinstall/clear cache “fixes” it; “Risky app detected” hard block.  
- **Fix form:**

| ID | Owner | Action | Done when |
|----|-------|--------|-----------|
| P0-3a | Mobile | Triage Crashlytics/Play Vitals ANR+crash top clusters (60d, by OEM/OS) | Top 10 clusters assigned with owners |
| P0-3b | Mobile | Startup circuit breaker; defer non-critical SDK init | Open-fail rate down vs prior 2 weeks |
| P0-3c | Release Eng | Staged rollout with crash/ANR gates | Auto-halt on open-fail spike |
| P0-3d | Mobile / Security | Explain “Risky app detected”; offer secure continue path | No reinstall-only dead end |

### P1 — Journey breakage

#### P1-1 · Post-update regressions & install friction
- **Reviews (primary / multi-tag):** 95 / 267  
- **Fix form:** staged rollout + smoke (login, balance, UPI); MPIN/biometric upgrade tests; soft force-update with retry/support link.

#### P1-2 · Card PIN, controls, rewards, bill-pay
- **Reviews (primary / multi-tag):** 67 / 101  
- **Fix form:** E2E card PIN set (stop ₹2 fail loops); fix rewards Confirm button disappearing; bill-pay refresh after pay; discoverable change-PIN without ATM-only path.

#### P1-3 · UPI / payment pending vs failed clarity
- **Reviews (primary / multi-tag):** 38 / 82 *(undercounted as primary — login/network fail first)*  
- **Fix form:** pending auto-refresh to terminal state; dispute CTA on debit-without-credit; UPI error-code dashboard.

### P2 — Trust & usability

#### P2-1 · UX lag simplification + support handoff
- **Reviews:** UX 123 · Support 21 (+ large “other” venting)  
- **Fix form:** cut steps for top 5 tasks; home carousel performance budget; in-app ticket status + human callback for blockers; outage banner when APIs degrade.

---

## Suggested 2-sprint sequence

1. **Sprint A (P0):** startup/loading watchdog + typed network errors + Crashlytics top ANRs + auth fail-code funnel.  
2. **Sprint B (P0/P1):** biometric/update migration, staged rollout gates, card PIN + rewards CTA bugs, UPI pending UX.  
3. **Ongoing:** weekly re-pull of 1★ comments (`node fetch-reviews.mjs`) and compare theme shares before/after releases.

## Sample customer quotes (evidence)

**Loading / won’t open:**  
> “Every time I try to open it, it just freezes on the loading screen and does absolutely nothing.”

**Login:**  
> “it just freezes at the login page for long and works only after clearing the cache.”

**False network:**  
> “This app tells me your mobile network is slow, but I have 5G connectivity… throws up a Risky app detected message… always have to reinstall.”

**Cards:**  
> “unable to add my credit card details… every payment attempt results in a failed transaction of ₹2… wasted 2 hours trying to set my credit card PIN.”

**Rewards bug:**  
> “Whenever I enter an amount… the Confirm button gets disappears completely.”
