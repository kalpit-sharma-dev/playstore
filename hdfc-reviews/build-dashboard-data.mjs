import fs from 'fs';

const report = JSON.parse(fs.readFileSync('./categorized-report.json', 'utf8'));
const low = JSON.parse(fs.readFileSync('./low-star-60d.json', 'utf8'));

const categories = [
  {
    id: 'login_auth',
    name: 'Login / Authentication failures',
    severity: 'P0',
    summary:
      'Users cannot reach banking features: login hangs, MPIN/biometric loops, mid-session logout, keyboard lag on the login screen.',
    ownerHint: 'Mobile + Identity',
    keywords: [
      /\blogin\b/i, /\bsign[\s-]?in\b/i, /\bpassword\b/i, /\bmpin\b/i, /\bm-?pin\b/i, /\botp\b/i,
      /\bbiometric\b/i, /\bfingerprint\b/i, /\bface\s?id\b/i, /\bunable to (log|sign)/i,
      /\bcannot log/i, /\bcan'?t log/i, /\bnot able to log/i, /\bauthentication\b/i, /\bsession\b/i,
      /\blogged out\b/i, /\bcredentials\b/i, /\bcustomer id\b/i, /\buserid\b/i, /\buser id\b/i,
      /\bregister(ation)?\b/i, /\bonboard/i, /\bactivate (the )?app\b/i, /\bapp activation\b/i,
    ],
  },
  {
    id: 'crash_stability',
    name: "App crash / freeze / won't open",
    severity: 'P0',
    summary:
      'App freezes on splash, refuses to open, or only recovers after reinstall/clear cache — blocks every journey.',
    ownerHint: 'Mobile + Release Eng',
    keywords: [
      /\bcrash/i, /\bforce.?clos/i, /\b(app|screen|phone)\s+freez/i, /\bfreezes\b/i, /\bfreezing\b/i,
      /\bhang/i, /\bnot open/i, /\bwon'?t open/i, /\bdoesn'?t open/i, /\bcannot open/i, /\bcan'?t open/i,
      /\bkeeps (closing|stopping)\b/i, /\bstopped working\b/i, /\bapp stop/i, /\bblank screen\b/i,
      /\bwhite screen\b/i, /\bstuck\b/i, /\bunresponsive\b/i, /\bnot working\b/i, /\bdoesn'?t work\b/i,
      /\bdon'?t work\b/i, /\bnot even open/i,
    ],
  },
  {
    id: 'network_errors',
    name: 'Network / connectivity / timeout errors',
    severity: 'P0',
    summary:
      'False “slow network” on good connectivity, endless loading, opaque try-again errors, and soft-hangs on bootstrap.',
    ownerHint: 'Mobile + Backend',
    keywords: [
      /\bnetwork\b/i, /\binternet\b/i, /\bconnection\b/i, /\btimeout\b/i, /\btime[\s-]?out\b/i,
      /\bslow\b/i, /\bloading\b/i, /\bspinner\b/i, /\bplease try again\b/i, /\bsomething went wrong\b/i,
      /\bserver\b/i, /\bunable to connect\b/i, /\blow internet\b/i, /\bno internet\b/i,
      /\bconnectivity\b/i, /\bretry\b/i, /\bkeep(s)? (on )?loading\b/i, /\btaking (too )?long\b/i,
      /\berror occurred\b/i,
    ],
  },
  {
    id: 'upi_payments',
    name: 'UPI / payments / transfers failures',
    severity: 'P1',
    summary:
      'Stuck UPI screens, unclear pending vs failed, money-movement distrust when debit/credit states diverge.',
    ownerHint: 'Payments',
    keywords: [
      /\bupi\b/i, /\bpayment\b/i, /\btransfer\b/i, /\bneft\b/i, /\bimps\b/i, /\brtgs\b/i,
      /\bsend money\b/i, /\bmoney (not|didn'?t|doesn'?t) (credit|reflect|receive)/i,
      /\btransaction (fail|pending|stuck|declin)/i, /\bfailed transaction\b/i,
      /\bpay(ing|ment)? (fail|not work)/i, /\bbhim\b/i, /\bvpa\b/i, /\bqr\b/i,
      /\bscan (and )?pay\b/i, /\breceive money\b/i, /\bfund transfer\b/i, /\bbeneficiary\b/i,
      /\badd (a )?payee\b/i, /\bpayee\b/i,
    ],
  },
  {
    id: 'balance_statement',
    name: 'Balance / statement / account view issues',
    severity: 'P1',
    summary: 'Wrong/missing balances, statement refresh failures, account details not loading.',
    ownerHint: 'Mobile + Core Banking APIs',
    keywords: [
      /\bbalance\b/i, /\bstatement\b/i, /\bmini statement\b/i, /\baccount (not|details|summary)/i,
      /\bpassbook\b/i, /\bledger\b/i, /\btransaction history\b/i, /\bhistory not\b/i,
      /\bwrong balance\b/i, /\bbalance not (show|updat|reflect|correct)/i, /\bamount not reflect/i,
      /\bnot reflecting\b/i,
    ],
  },
  {
    id: 'cards',
    name: 'Credit / debit card management issues',
    severity: 'P1',
    summary:
      'Card PIN set failures, controls hard to find, rewards Confirm/Submit disappearing, card details incomplete.',
    ownerHint: 'Cards',
    keywords: [
      /\bcredit card\b/i, /\bdebit card\b/i, /\bcards?\b/i, /\bcvv\b/i, /\bpin generat/i,
      /\bblock card\b/i, /\bunblock card\b/i, /\bcard (limit|control)/i,
      /\binternational (usage|transaction)/i, /\bcard not (show|visible|working)/i,
      /\brupay\b/i, /\bvisa\b/i, /\bmastercard\b/i,
    ],
  },
  {
    id: 'update_install',
    name: 'Update / install / device compatibility',
    severity: 'P1',
    summary: 'Post-update breakage, force-update loops, reinstall cycles, device/permission friction.',
    ownerHint: 'Release Eng + Mobile',
    keywords: [
      /\bupdate\b/i, /\binstall\b/i, /\breinstall\b/i, /\buninstall\b/i, /\bdownload\b/i,
      /\bcompatible\b/i, /\bcompatibility\b/i, /\bandroid\b/i, /\bdevice\b/i, /\bplay store\b/i,
      /\bnew version\b/i, /\bafter update\b/i, /\bafter (the )?latest update\b/i, /\bstorage\b/i,
      /\bpermission\b/i,
    ],
  },
  {
    id: 'kyc_profile',
    name: 'KYC / profile / video KYC / account freeze',
    severity: 'P2',
    summary: 'Account freeze/KYC blocks with unclear next steps and poor handoff to branch/video KYC.',
    ownerHint: 'Onboarding + Support',
    keywords: [
      /\bkyc\b/i, /\bvideo kyc\b/i, /\bvkyc\b/i, /\bfreeze/i, /\bfrozen account\b/i,
      /\baccount (is )?(block|freeze|restrict|suspend)/i, /\bre-?kyc\b/i, /\bprofile\b/i,
      /\baadhaar\b/i, /\baadhar\b/i, /\bpan\b/i, /\bnominee\b/i, /\baccount closed\b/i,
      /\binoperative\b/i,
    ],
  },
  {
    id: 'customer_support',
    name: 'Customer support / complaint resolution',
    severity: 'P2',
    summary: 'IVR/bots, no ticket status, unresolved complaints that turn outages into permanent 1★ ratings.',
    ownerHint: 'Support + Mobile',
    keywords: [
      /\bcustomer care\b/i, /\bcustomer support\b/i, /\bsupport\b/i, /\bhelpline\b/i,
      /\bcomplaint\b/i, /\bno response\b/i, /\bnot respond/i, /\bcall center\b/i, /\bticket\b/i,
      /\bescalat/i, /\bno one (is )?help/i, /\bwaste (of )?time\b/i,
      /\bbank (is )?(worst|pathetic|useless)/i,
    ],
  },
  {
    id: 'charges_fees',
    name: 'Unexpected charges / fees / deductions',
    severity: 'P2',
    summary: 'Unexpected fees, unauthorized deductions, fraud/scam mentions tied to account/app trust.',
    ownerHint: 'Product + Risk',
    keywords: [
      /\bcharg(e|es|ed)\b/i, /\bfee(s)?\b/i, /\bdeduct/i,
      /\bmaintain(ence|ance)? (charge|fee|balance)/i, /\bhidden (charge|fee)/i,
      /\bunauthori[sz]ed\b/i, /\bfraud\b/i, /\bscam\b/i, /\bmoney (stolen|deducted|gone)\b/i,
      /\bwithout (my )?consent\b/i,
    ],
  },
  {
    id: 'ux_performance',
    name: 'Poor UX / design / performance',
    severity: 'P2',
    summary: 'Laggy UI, confusing navigation, complicated flows once reliability partially works.',
    ownerHint: 'Design + Mobile',
    keywords: [
      /\bui\b/i, /\bux\b/i, /\bdesign\b/i, /\binterface\b/i, /\bconfus/i, /\bcomplicat/i,
      /\bhard to (use|find|navigate)/i, /\bnavigation\b/i, /\blag(gy|ging)?\b/i, /\bglitch/i,
      /\bbuggy\b/i, /\bbug\b/i, /\busability\b/i, /\buser.?friendly\b/i, /\bworst app\b/i,
      /\bpathetic app\b/i, /\buseless app\b/i, /\bhorrible app\b/i,
    ],
  },
  {
    id: 'offers_rewards',
    name: 'Offers / rewards / cashback issues',
    severity: 'P2',
    summary: 'Reward redeem CTA bugs, missing offers, cashback/points friction.',
    ownerHint: 'Cards / Offers',
    keywords: [
      /\boffer\b/i, /\breward\b/i, /\bcashback\b/i, /\bpoints\b/i, /\bvoucher\b/i, /\bpromot/i,
      /\bcoupon\b/i, /\bsmartbuy\b/i, /\bredeem\b/i,
    ],
  },
  {
    id: 'loans_fd',
    name: 'Loans / FD / investment features',
    severity: 'P2',
    summary: 'Loan/EMI/FD/investment flows failing or hard to complete in-app.',
    ownerHint: 'Lending / Wealth',
    keywords: [
      /\bloan\b/i, /\bemi\b/i, /\bfd\b/i, /\bfixed deposit\b/i, /\brd\b/i, /\bmutual fund\b/i,
      /\binvest/i, /\bprepay\b/i, /\bforeclos/i, /\bpersonal loan\b/i, /\bhome loan\b/i,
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

const names = Object.fromEntries(categories.map((c) => [c.id, c.name]));
names.other = 'Other / unclear / general dissatisfaction';

const reviews = low.reviews.map((r) => {
  const tags = categorize(r.text || '');
  return {
    id: r.id,
    score: r.score,
    date: (r.date || '').slice(0, 10),
    userName: r.userName || 'Anonymous',
    thumbsUp: r.thumbsUp || 0,
    version: r.version || null,
    text: r.text || '',
    primary: tags[0],
    tags,
    primaryName: names[tags[0]],
  };
});

function topWords(list, n = 45) {
  const stop = new Set(
    `the a an and or but is are was were be been being to of in on for with as at by from this that it i my me we our you your they them their not no yes so if then than very just also only more most all any some can could would should will have has had do does did get got into over after before about when what which who how why been being am its it's im i'm ive i've dont don't cant can't wont won't didnt didn't wasnt wasn't doesnt doesn't hdfc bank app banking mobile money time even still now like make use using used please pleasee`.split(
      /\s+/
    )
  );
  const counts = {};
  for (const rev of list) {
    const words = (rev.text || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s']/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 3 && !stop.has(w));
    for (const w of new Set(words)) counts[w] = (counts[w] || 0) + 1;
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([word, count]) => ({ word, count }));
}

function lengthBuckets(list) {
  const b = { short: 0, medium: 0, long: 0 };
  for (const r of list) {
    const L = (r.text || '').length;
    if (L < 80) b.short++;
    else if (L < 250) b.medium++;
    else b.long++;
  }
  return b;
}

function versionTop(list, n = 12) {
  const m = {};
  for (const r of list) {
    const v = r.version || 'unknown';
    m[v] = (m[v] || 0) + 1;
  }
  return Object.entries(m)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([version, count]) => ({ version, count }));
}

function daily(list) {
  const m = {};
  for (const r of list) {
    const d = r.date;
    if (!m[d]) m[d] = { date: d, one: 0, two: 0, total: 0 };
    if (r.score === 1) m[d].one++;
    else m[d].two++;
    m[d].total++;
  }
  return Object.values(m).sort((a, b) => a.date.localeCompare(b.date));
}

const byPrimary = {};
const byMulti = {};
for (const id of [...categories.map((c) => c.id), 'other']) {
  byPrimary[id] = [];
  byMulti[id] = [];
}
for (const rev of reviews) {
  byPrimary[rev.primary].push(rev);
  for (const t of rev.tags) byMulti[t].push(rev);
}

const issueDetails = [
  ...categories.map((c) => {
    const primary = byPrimary[c.id].slice().sort((a, b) => b.thumbsUp - a.thumbsUp || b.text.length - a.text.length);
    const multi = byMulti[c.id];
    return {
      id: c.id,
      name: c.name,
      severity: c.severity,
      summary: c.summary,
      ownerHint: c.ownerHint,
      primaryCount: primary.length,
      multiCount: multi.length,
      oneStar: multi.filter((r) => r.score === 1).length,
      twoStar: multi.filter((r) => r.score === 2).length,
      pctPrimary: +((100 * primary.length) / reviews.length).toFixed(1),
      reviews: primary,
    };
  }),
  {
    id: 'other',
    name: 'Other / unclear / general dissatisfaction',
    severity: 'P2',
    summary:
      'Short venting or non-specific dissatisfaction without a clear technical failure mode — still useful as sentiment volume.',
    ownerHint: 'Product / CX',
    primaryCount: byPrimary.other.length,
    multiCount: byMulti.other.length,
    oneStar: byMulti.other.filter((r) => r.score === 1).length,
    twoStar: byMulti.other.filter((r) => r.score === 2).length,
    pctPrimary: +((100 * byPrimary.other.length) / reviews.length).toFixed(1),
    reviews: byPrimary.other
      .slice()
      .sort((a, b) => b.thumbsUp - a.thumbsUp || b.text.length - a.text.length),
  },
].sort((a, b) => b.primaryCount - a.primaryCount);

const slowPct = +(
  (100 * reviews.filter((r) => /slow|loading|spinner|hang/i.test(r.text)).length) /
  reviews.length
).toFixed(1);

const insights = [
  {
    title: 'Reliability is the rating killer',
    body: `Network/slow, login, and crash primary themes together dominate low-star volume. Feature bugs matter, but many users never get past open/login.`,
  },
  {
    title: '2★ confirms 1★ — same failure stack',
    body: `2★ distribution mirrors 1★ (slow ~27%, login ~22%, crash ~18%). Use 2★ as confirmatory, often slightly more descriptive, signal.`,
  },
  {
    title: `“Slow / loading” appears in ${slowPct}% of comments`,
    body: `Strongest lexical signal across both ratings. Pair with startup RUM and typed network errors before chasing niche feature polish.`,
  },
  {
    title: 'Reinstall / clear-cache folklore',
    body: `Repeated advice in reviews implies broken local state recovery, SDK init races, or update migration bugs — ship an in-app recovery path instead of forcing reinstall.`,
  },
  {
    title: 'Shippable P1 bugs already named',
    body: `Card PIN ₹2 fail loops and rewards Confirm/Submit disappearing are high-clarity repros — good parallel Sprint B wins while P0 reliability lands.`,
  },
  {
    title: 'Support dead-ends amplify stars down',
    body: `When the app fails and IVR/bots give no ticket status, recoverable outages become permanent 1★. Outage banners + in-app ticket status are CX multipliers.`,
  },
];

const fixPlan = [
  {
    priority: 'P0',
    title: 'Kill slow open / endless loading / false network errors',
    theme: 'Network / performance',
    reviews: issueDetails.find((i) => i.id === 'network_errors')?.primaryCount || 0,
    actions: [
      ['Mobile + Platform', 'Cold start → login ≤ 3s p95; ship RUM'],
      ['Mobile', 'Typed errors instead of generic network/slow-internet copy'],
      ['Backend', 'Alert p95 on bootstrap/session/home APIs; cached read-only home'],
      ['Mobile', 'Loading watchdog + recovery CTA (retry / clear cache / safe mode)'],
    ],
  },
  {
    priority: 'P0',
    title: 'Stabilize login, MPIN, biometric & auth loops',
    theme: 'Login / Authentication',
    reviews: issueDetails.find((i) => i.id === 'login_auth')?.primaryCount || 0,
    actions: [
      ['Mobile + Identity', 'Auth funnel analytics with fail reason codes'],
      ['Mobile', 'Fix login keyboard focus/lag; respect system IME + dark mode'],
      ['Mobile', 'Biometric re-bind after update; break infinite auth loops'],
      ['Mobile', 'Preserve draft payment state across forced re-login'],
    ],
  },
  {
    priority: 'P0',
    title: 'Fix won’t-open, freezes, and crash loops',
    theme: 'Crash / Stability',
    reviews: issueDetails.find((i) => i.id === 'crash_stability')?.primaryCount || 0,
    actions: [
      ['Mobile', 'Triage Crashlytics/Play Vitals top crash+ANR clusters'],
      ['Mobile', 'Startup circuit breaker; defer non-critical SDK init'],
      ['Release Eng', 'Staged rollout with crash/ANR gates'],
      ['Mobile / Security', 'Explain “Risky app detected”; secure continue path'],
    ],
  },
  {
    priority: 'P1',
    title: 'Stop post-update regressions & install friction',
    theme: 'Update / Install',
    reviews: issueDetails.find((i) => i.id === 'update_install')?.primaryCount || 0,
    actions: [
      ['Release Eng', 'Staged rollout + smoke (login, balance, UPI)'],
      ['Mobile', 'Upgrade-path tests for MPIN/biometric migration'],
      ['Mobile', 'Soft force-update with retry + support deep link'],
    ],
  },
  {
    priority: 'P1',
    title: 'Card PIN, controls, rewards & bill-pay reliability',
    theme: 'Cards / Bills',
    reviews: issueDetails.find((i) => i.id === 'cards')?.primaryCount || 0,
    actions: [
      ['Cards', 'E2E card PIN set; stop ₹2 fail loops'],
      ['Cards', 'Fix rewards Confirm/Submit disappearing'],
      ['Payments', 'Bill-pay refresh after payment'],
      ['Mobile', 'Discoverable change-PIN without ATM-only path'],
    ],
  },
  {
    priority: 'P1',
    title: 'Make UPI/payment pending vs failed unmistakable',
    theme: 'UPI / Payments',
    reviews: issueDetails.find((i) => i.id === 'upi_payments')?.primaryCount || 0,
    actions: [
      ['Payments', 'Pending UPI auto-refresh to terminal state'],
      ['Payments', 'Dispute CTA when debit succeeds / credit fails'],
      ['Payments', 'UPI error-code dashboard by NPCI/bank reason'],
    ],
  },
  {
    priority: 'P2',
    title: 'Simplify UX lag & support dead-ends',
    theme: 'UX / Support',
    reviews:
      (issueDetails.find((i) => i.id === 'ux_performance')?.primaryCount || 0) +
      (issueDetails.find((i) => i.id === 'customer_support')?.primaryCount || 0),
    actions: [
      ['Design + Mobile', 'Cut steps for top 5 tasks; home carousel budget'],
      ['Support', 'In-app ticket status + human callback for blockers'],
      ['Mobile', 'Outage banner when login/home APIs degrade'],
    ],
  },
];

const payload = {
  meta: {
    appName: report.meta.appName,
    appId: report.meta.appId,
    playUrl: report.meta.playUrl,
    appScore: report.meta.appScore,
    appVersion: report.meta.appVersion,
    appRatings: report.meta.appRatings,
    total: reviews.length,
    byScore: report.meta.byScore,
    windowLabel: '7 Oct 2026 → 6 Dec 2026 (Asia/Calcutta)',
    fetchedLabel: '6 Dec 2026, ~5:29 PM IST',
    generatedLabel: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Calcutta' }) + ' IST',
    note: report.meta.note,
    slowPct,
  },
  combined: report.combined,
  byRating: report.byRating,
  insights,
  fixPlan,
  issueDetails,
  words: topWords(reviews, 48),
  lengthBuckets: {
    all: lengthBuckets(reviews),
    one: lengthBuckets(reviews.filter((r) => r.score === 1)),
    two: lengthBuckets(reviews.filter((r) => r.score === 2)),
  },
  versions: versionTop(reviews, 12),
  daily: daily(reviews),
  reviews,
};

fs.writeFileSync('./dashboard-data.json', JSON.stringify(payload));
console.log('Wrote dashboard-data.json', {
  bytes: fs.statSync('./dashboard-data.json').size,
  reviews: reviews.length,
  issues: issueDetails.length,
});
