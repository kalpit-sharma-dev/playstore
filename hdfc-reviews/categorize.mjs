import fs from 'fs';

const data = JSON.parse(fs.readFileSync('./one-star-60d.json', 'utf8'));
const reviews = data.reviews;

const categories = [
  {
    id: 'login_auth',
    name: 'Login / Authentication failures',
    keywords: [
      /\blogin\b/i,
      /\bsign[\s-]?in\b/i,
      /\bpassword\b/i,
      /\bmpin\b/i,
      /\bm-?pin\b/i,
      /\botp\b/i,
      /\bbiometric\b/i,
      /\bfingerprint\b/i,
      /\bface\s?id\b/i,
      /\bunable to (log|sign)/i,
      /\bcannot log/i,
      /\bcan'?t log/i,
      /\bnot able to log/i,
      /\bauthentication\b/i,
      /\bsession\b/i,
      /\blogged out\b/i,
      /\bcredentials\b/i,
      /\bcustomer id\b/i,
      /\buserid\b/i,
      /\buser id\b/i,
      /\bregister(ation)?\b/i,
      /\bonboard/i,
      /\bactivate (the )?app\b/i,
      /\bapp activation\b/i,
    ],
  },
  {
    id: 'crash_stability',
    name: "App crash / freeze / won't open",
    keywords: [
      /\bcrash/i,
      /\bforce.?clos/i,
      /\b(app|screen|phone)\s+freez/i,
      /\bfreezes\b/i,
      /\bfreezing\b/i,
      /\bhang/i,
      /\bnot open/i,
      /\bwon'?t open/i,
      /\bdoesn'?t open/i,
      /\bcannot open/i,
      /\bcan'?t open/i,
      /\bkeeps (closing|stopping)\b/i,
      /\bstopped working\b/i,
      /\bapp stop/i,
      /\bblank screen\b/i,
      /\bwhite screen\b/i,
      /\bstuck\b/i,
      /\bunresponsive\b/i,
      /\bnot working\b/i,
      /\bdoesn'?t work\b/i,
      /\bdon'?t work\b/i,
      /\bnot even open/i,
    ],
  },
  {
    id: 'network_errors',
    name: 'Network / connectivity / timeout errors',
    keywords: [
      /\bnetwork\b/i,
      /\binternet\b/i,
      /\bconnection\b/i,
      /\btimeout\b/i,
      /\btime[\s-]?out\b/i,
      /\bslow\b/i,
      /\bloading\b/i,
      /\bspinner\b/i,
      /\bplease try again\b/i,
      /\bsomething went wrong\b/i,
      /\bserver\b/i,
      /\bunable to connect\b/i,
      /\blow internet\b/i,
      /\bno internet\b/i,
      /\bconnectivity\b/i,
      /\bretry\b/i,
      /\bkeep(s)? (on )?loading\b/i,
      /\btaking (too )?long\b/i,
      /\berror occurred\b/i,
    ],
  },
  {
    id: 'upi_payments',
    name: 'UPI / payments / transfers failures',
    keywords: [
      /\bupi\b/i,
      /\bpayment\b/i,
      /\btransfer\b/i,
      /\bneft\b/i,
      /\bimps\b/i,
      /\brtgs\b/i,
      /\bsend money\b/i,
      /\bmoney (not|didn'?t|doesn'?t) (credit|reflect|receive)/i,
      /\btransaction (fail|pending|stuck|declin)/i,
      /\bfailed transaction\b/i,
      /\bpay(ing|ment)? (fail|not work)/i,
      /\bbhim\b/i,
      /\bvpa\b/i,
      /\bqr\b/i,
      /\bscan (and )?pay\b/i,
      /\breceive money\b/i,
      /\bfund transfer\b/i,
      /\bbeneficiary\b/i,
      /\badd (a )?payee\b/i,
      /\bpayee\b/i,
    ],
  },
  {
    id: 'balance_statement',
    name: 'Balance / statement / account view issues',
    keywords: [
      /\bbalance\b/i,
      /\bstatement\b/i,
      /\bmini statement\b/i,
      /\baccount (not|details|summary)/i,
      /\bpassbook\b/i,
      /\bledger\b/i,
      /\btransaction history\b/i,
      /\bhistory not\b/i,
      /\bwrong balance\b/i,
      /\bbalance not (show|updat|reflect|correct)/i,
      /\bamount not reflect/i,
      /\bnot reflecting\b/i,
    ],
  },
  {
    id: 'cards',
    name: 'Credit / debit card management issues',
    keywords: [
      /\bcredit card\b/i,
      /\bdebit card\b/i,
      /\bcards?\b/i,
      /\bcvv\b/i,
      /\bpin generat/i,
      /\bblock card\b/i,
      /\bunblock card\b/i,
      /\bcard (limit|control)/i,
      /\binternational (usage|transaction)/i,
      /\bcard not (show|visible|working)/i,
      /\brupay\b/i,
      /\bvisa\b/i,
      /\bmastercard\b/i,
    ],
  },
  {
    id: 'update_install',
    name: 'Update / install / device compatibility',
    keywords: [
      /\bupdate\b/i,
      /\binstall\b/i,
      /\breinstall\b/i,
      /\buninstall\b/i,
      /\bdownload\b/i,
      /\bcompatible\b/i,
      /\bcompatibility\b/i,
      /\bandroid\b/i,
      /\bdevice\b/i,
      /\bplay store\b/i,
      /\bkeep(s)? (asking|forcing) (to )?update\b/i,
      /\bnew version\b/i,
      /\bafter update\b/i,
      /\bafter (the )?latest update\b/i,
      /\bstorage\b/i,
      /\bpermission\b/i,
    ],
  },
  {
    id: 'kyc_profile',
    name: 'KYC / profile / video KYC / account freeze',
    keywords: [
      /\bkyc\b/i,
      /\bvideo kyc\b/i,
      /\bvkyc\b/i,
      /\bfreeze/i,
      /\bfrozen account\b/i,
      /\baccount (is )?(block|freeze|restrict|suspend)/i,
      /\bre-?kyc\b/i,
      /\bprofile\b/i,
      /\baadhaar\b/i,
      /\baadhar\b/i,
      /\bpan\b/i,
      /\bnominee\b/i,
      /\baccount closed\b/i,
      /\binoperative\b/i,
    ],
  },
  {
    id: 'customer_support',
    name: 'Customer support / complaint resolution',
    keywords: [
      /\bcustomer care\b/i,
      /\bcustomer support\b/i,
      /\bsupport\b/i,
      /\bhelpline\b/i,
      /\bcomplaint\b/i,
      /\bno response\b/i,
      /\bnot respond/i,
      /\bcall center\b/i,
      /\bticket\b/i,
      /\bescalat/i,
      /\bno one (is )?help/i,
      /\bwaste (of )?time\b/i,
      /\bbank (is )?(worst|pathetic|useless)/i,
    ],
  },
  {
    id: 'charges_fees',
    name: 'Unexpected charges / fees / deductions',
    keywords: [
      /\bcharg(e|es|ed)\b/i,
      /\bfee(s)?\b/i,
      /\bdeduct/i,
      /\bmaintain(ence|ance)? (charge|fee|balance)/i,
      /\bhidden (charge|fee)/i,
      /\bunauthori[sz]ed\b/i,
      /\bfraud\b/i,
      /\bscam\b/i,
      /\bmoney (stolen|deducted|gone)\b/i,
      /\bwithout (my )?consent\b/i,
    ],
  },
  {
    id: 'ux_performance',
    name: 'Poor UX / design / performance',
    keywords: [
      /\bui\b/i,
      /\bux\b/i,
      /\bdesign\b/i,
      /\binterface\b/i,
      /\bconfus/i,
      /\bcomplicat/i,
      /\bhard to (use|find|navigate)/i,
      /\bnavigation\b/i,
      /\blag(gy|ging)?\b/i,
      /\bglitch/i,
      /\bbuggy\b/i,
      /\bbug\b/i,
      /\busability\b/i,
      /\buser.?friendly\b/i,
      /\bworst app\b/i,
      /\bpathetic app\b/i,
      /\buseless app\b/i,
      /\bhorrible app\b/i,
    ],
  },
  {
    id: 'offers_rewards',
    name: 'Offers / rewards / cashback issues',
    keywords: [
      /\boffer\b/i,
      /\breward\b/i,
      /\bcashback\b/i,
      /\bpoints\b/i,
      /\bvoucher\b/i,
      /\bpromot/i,
      /\bcoupon\b/i,
      /\bsmartbuy\b/i,
      /\bredeem\b/i,
    ],
  },
  {
    id: 'loans_fd',
    name: 'Loans / FD / investment features',
    keywords: [
      /\bloan\b/i,
      /\bemi\b/i,
      /\bfd\b/i,
      /\bfixed deposit\b/i,
      /\brd\b/i,
      /\bmutual fund\b/i,
      /\binvest/i,
      /\bprepay\b/i,
      /\bforeclos/i,
      /\bpersonal loan\b/i,
      /\bhome loan\b/i,
    ],
  },
];

function categorize(text) {
  const matched = [];
  for (const cat of categories) {
    if (cat.keywords.some((re) => re.test(text))) matched.push(cat.id);
  }
  return matched.length ? matched : ['other'];
}

const byCat = Object.fromEntries([...categories.map((c) => [c.id, []]), ['other', []]]);
const primaryCount = Object.fromEntries([...categories.map((c) => [c.id, 0]), ['other', 0]]);

for (const r of reviews) {
  const tags = categorize(r.text);
  primaryCount[tags[0]]++;
  for (const t of tags) byCat[t].push(r);
}

console.log('=== PRIMARY CATEGORY COUNTS ===');
const sorted = Object.entries(primaryCount).sort((a, b) => b[1] - a[1]);
for (const [id, n] of sorted) {
  const name =
    categories.find((c) => c.id === id)?.name ||
    'Other / unclear / general dissatisfaction';
  console.log(`${n}\t${((n / reviews.length) * 100).toFixed(1)}%\t${id}\t${name}`);
}

function samples(list, n = 8) {
  return [...list]
    .filter((r) => r.text && r.text.length > 15)
    .sort((a, b) => b.thumbsUp - a.thumbsUp || b.text.length - a.text.length)
    .slice(0, n)
    .map((r) => ({
      date: r.date.slice(0, 10),
      thumbsUp: r.thumbsUp,
      version: r.version,
      text: r.text.replace(/\s+/g, ' ').slice(0, 320),
      userName: r.userName,
    }));
}

const byWeek = {};
for (const r of reviews) {
  const d = new Date(r.date);
  const weekStart = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - d.getUTCDay())
  );
  const key = weekStart.toISOString().slice(0, 10);
  byWeek[key] = (byWeek[key] || 0) + 1;
}
console.log('\n=== WEEKLY VOLUME ===');
Object.keys(byWeek)
  .sort()
  .forEach((k) => console.log(k, byWeek[k]));

const signals = {
  'OTP issues': /\botp\b/i,
  'MPIN issues': /\bm-?pin\b/i,
  Biometric: /\bbiometric|fingerprint|face\s?id|face unlock/i,
  'UPI mentioned': /\bupi\b/i,
  'Network error': /\bnetwork (error|issue|problem|fail)/i,
  'After update': /\bafter (the )?(latest |new )?update/i,
  'App not opening': /\b(not|can'?t|cannot|won'?t) open/i,
  'Transaction pending/fail': /\btransaction (pending|fail|stuck|declin)/i,
  'Account frozen/blocked': /\b(account|a\/c).{0,25}(freeze|frozen|block|restrict)/i,
  'Fraud/unauthorized': /\bfraud|unauthori|scam|stolen/i,
  'Slow/loading': /\bslow|loading|spinner|hang/i,
  Crash: /\bcrash|force.?clos/i,
  'Balance issues': /\bbalance/i,
  'Customer care': /\bcustomer (care|support|service)|helpline/i,
  'Something went wrong': /\bsomething went wrong/i,
  'Please try again': /\bplease try again|try again later/i,
};

console.log('\n=== SIGNAL MENTIONS (multi-label) ===');
for (const [name, re] of Object.entries(signals)) {
  const n = reviews.filter((r) => re.test(r.text)).length;
  console.log(`${n}\t${((n / reviews.length) * 100).toFixed(1)}%\t${name}`);
}

// Suggested fix plan priorities
const fixPlan = [
  {
    id: 'P0-login',
    priority: 'P0',
    categoryId: 'login_auth',
    title: 'Stabilize login, OTP, MPIN & biometric flows',
    why: 'Login/auth is the #1 primary theme in 1★ reviews; users cannot reach any banking feature.',
    suggestedActions: [
      'Instrument login funnel (app open → auth method → OTP/MPIN/biometric → home) with failure reason codes',
      'Audit OTP delivery latency & expiry UX; surface clear retry/resend states',
      'Add offline/poor-network friendly auth errors (not generic "network error")',
      'Regression-test biometric re-enrollment after app update / OS upgrade',
      'Ensure session restore does not force full re-login on every cold start unless required',
    ],
  },
  {
    id: 'P0-stability',
    priority: 'P0',
    categoryId: 'crash_stability',
    title: 'Fix crashes, freezes, and app-won’t-open cases',
    why: 'Large share of 1★ comments say the app will not open, crashes, or hangs after launch/update.',
    suggestedActions: [
      'Triage Play Console / Crashlytics top crash clusters for last 60 days by device & OS',
      'Add startup circuit-breaker: if critical init fails, show recovery screen (clear cache / safe mode)',
      'Soak-test cold start on low-end Android devices and poor network',
      'Verify force-update gate is not blocking open with a broken update loop',
    ],
  },
  {
    id: 'P0-network',
    priority: 'P0',
    categoryId: 'network_errors',
    title: 'Replace opaque network/timeout errors with actionable states',
    why: 'Users repeatedly report network/internet errors despite good connectivity — trust erodes fast.',
    suggestedActions: [
      'Map every "network error / something went wrong / try again" to a typed error (API 5xx, timeout, TLS, captive portal)',
      'Show last-known balances/cached read-only mode when write APIs fail',
      'Add request idempotency + clearer pending states for money-movement APIs',
      'Measure and alert on p95 API latency for login, balance, UPI initiate/status',
    ],
  },
  {
    id: 'P1-upi',
    priority: 'P1',
    categoryId: 'upi_payments',
    title: 'Harden UPI & transfer success/failure clarity',
    why: 'Payment failures and unclear pending states drive high-severity complaints and chargebacks.',
    suggestedActions: [
      'End-to-end status polling UX for pending UPI with auto-refresh and final success/fail copy',
      'Ensure debit-without-credit cases surface ticket/raise-dispute deep link in-app',
      'Regression suite for VPA pay, QR pay, collect requests, and beneficiary add limits',
      'Log and dash UPI error codes by merchant / bank / NPCI reason',
    ],
  },
  {
    id: 'P1-update',
    priority: 'P1',
    categoryId: 'update_install',
    title: 'Reduce post-update breakage and install friction',
    why: 'Many 1★ reviews explicitly blame the latest update for regressions.',
    suggestedActions: [
      'Staged rollout with crash/ANR gates before 100% release',
      'Migration tests for MPIN/biometric tokens across upgrade paths',
      'Avoid mandatory update loops when Play download fails (allow retry / continue with limited mode where safe)',
    ],
  },
  {
    id: 'P1-cards-balance',
    priority: 'P1',
    categoryId: 'cards',
    title: 'Fix card visibility & balance/statement accuracy',
    why: 'Users cannot see cards, balances, or statements — core daily banking jobs.',
    suggestedActions: [
      'Reconcile card list API empty states (no card vs fetch failure)',
      'Show stale-balance timestamp when refresh fails',
      'Statement download/share reliability on Android 13+ storage permissions',
    ],
  },
  {
    id: 'P2-kyc-support',
    priority: 'P2',
    categoryId: 'kyc_profile',
    title: 'Improve KYC / freeze messaging and support handoff',
    why: 'Account freeze/KYC blocks create angry 1★ reviews when the app gives no clear next step.',
    suggestedActions: [
      'In-app explanation of freeze/restriction reason + required documents + branch/video KYC CTA',
      'One-tap complaint status for open tickets inside the app',
      'Reduce dead-end screens that only say contact customer care',
    ],
  },
  {
    id: 'P2-ux',
    priority: 'P2',
    categoryId: 'ux_performance',
    title: 'Simplify high-friction UX paths called out as "complicated / laggy"',
    why: 'General dissatisfaction clusters around complexity and lag once reliability is fixed.',
    suggestedActions: [
      'Audit top 5 tasks (check balance, UPI pay, view statement, card controls, raise complaint) for step count',
      'Performance budget on home screen widgets and offer carousels',
    ],
  },
];

const report = {
  meta: {
    appId: data.appId,
    appName: data.appName,
    developer: data.developer,
    appScore: data.appScore,
    appRatings: data.appRatings,
    appVersion: data.appVersion,
    playUrl: `https://play.google.com/store/apps/details?id=${data.appId}&hl=en_IN&gl=IN`,
    days: data.days,
    cutoffISO: data.cutoffISO,
    fetchedAt: data.fetchedAt,
    totalOneStar: reviews.length,
    note: 'Source: public Google Play review feed filtered to 1★, sorted newest, country=IN. This is the set of reviews Play exposes via its API (not a private full dump of every rating).',
  },
  weeklyVolume: Object.keys(byWeek)
    .sort()
    .map((k) => ({ weekStart: k, count: byWeek[k] })),
  primaryCounts: sorted.map(([id, n]) => ({
    id,
    name:
      categories.find((c) => c.id === id)?.name ||
      'Other / unclear / general dissatisfaction',
    count: n,
    pct: +(100 * n / reviews.length).toFixed(1),
  })),
  signalMentions: Object.entries(signals)
    .map(([name, re]) => {
      const n = reviews.filter((r) => re.test(r.text)).length;
      return { name, count: n, pct: +(100 * n / reviews.length).toFixed(1) };
    })
    .sort((a, b) => b.count - a.count),
  categories: [
    ...categories.map((c) => ({
      id: c.id,
      name: c.name,
      primaryCount: primaryCount[c.id],
      multiLabelCount: byCat[c.id].length,
      samples: samples(byCat[c.id], 10),
    })),
    {
      id: 'other',
      name: 'Other / unclear / general dissatisfaction',
      primaryCount: primaryCount.other,
      multiLabelCount: byCat.other.length,
      samples: samples(byCat.other, 8),
    },
  ],
  fixPlan: fixPlan.map((f) => ({
    ...f,
    primaryCount: primaryCount[f.categoryId] || 0,
    multiLabelCount: (byCat[f.categoryId] || []).length,
    sampleComments: samples(byCat[f.categoryId] || [], 5).map((s) => s.text),
  })),
};

fs.writeFileSync('./categorized-report.json', JSON.stringify(report, null, 2));
console.log('\nWrote categorized-report.json');
console.log('Total reviews:', reviews.length);
