import fs from 'fs';

const report = JSON.parse(fs.readFileSync('./categorized-report.json', 'utf8'));
const lowPath = fs.existsSync('./low-star.json')
  ? './low-star.json'
  : fs.existsSync('./low-star-200d.json')
    ? './low-star-200d.json'
    : './low-star-60d.json';
const low = JSON.parse(fs.readFileSync(lowPath, 'utf8'));
console.log(`Building dashboard data from ${lowPath} (${low.reviews.length} reviews, ${low.days}d)`);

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
    platform: 'android',
    score: r.score,
    date: (r.date || '').slice(0, 10),
    userName: r.userName || 'Anonymous',
    thumbsUp: r.thumbsUp || 0,
    version: r.version || null,
    title: null,
    text: r.text || '',
    replyText: r.replyText || null,
    primary: tags[0],
    tags,
    primaryName: names[tags[0]],
  };
});

const iosRaw = fs.existsSync('./ios-low-star.json')
  ? JSON.parse(fs.readFileSync('./ios-low-star.json', 'utf8'))
  : null;
const iosReviews = (iosRaw?.reviews || []).map((r) => {
  const blob = `${r.title || ''} ${r.text || ''}`;
  const tags = categorize(blob);
  return {
    id: r.id,
    platform: 'ios',
    score: r.score,
    date: (r.date || '').slice(0, 10),
    userName: r.userName || 'Anonymous',
    thumbsUp: 0,
    version: r.version || null,
    title: r.title || null,
    text: r.text || '',
    replyText: null,
    primary: tags[0],
    tags,
    primaryName: names[tags[0]],
  };
});

function themePrimaryCounts(list) {
  const m = {};
  for (const r of list) {
    if (!m[r.primary]) m[r.primary] = { id: r.primary, name: r.primaryName, count: 0, one: 0, two: 0 };
    m[r.primary].count++;
    if (r.score === 1) m[r.primary].one++;
    else m[r.primary].two++;
  }
  return Object.values(m).sort((a, b) => b.count - a.count);
}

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

const playbookById = {
  network_errors: {
    rootCauses: [
      'Bootstrap/home API latency or timeouts treated as “slow network”',
      'Splash/loading soft-hang with no watchdog',
      'No degraded/cached read-only mode when write APIs fail',
    ],
    howToVerify: [
      'Reproduce on mid-range Android + weak/strong Wi‑Fi; capture charles/network logs',
      'Check RUM p50/p95 cold start → login and home API latency',
      'Confirm error taxonomy: offline vs timeout vs 5xx vs TLS',
    ],
    doneWhen: [
      'Cold start → login p95 ≤ 3s on mid-range devices for 7 days',
      'Generic “slow network” copy gone when device is online and APIs healthy',
      'Loading > N sec always shows retry / safe-mode recovery',
    ],
    telemetry: ['startup_to_login_ms', 'home_api_p95', 'typed_error_code', 'loading_watchdog_fires'],
  },
  login_auth: {
    rootCauses: [
      'Auth loop / biometric rebind failure after update',
      'MPIN/OTP expiry or resend UX unclear',
      'Custom keyboard focus lag blocking credential entry',
      'Forced session kill mid-journey',
    ],
    howToVerify: [
      'Funnel: open → auth method → success/fail reason codes',
      'Upgrade path: old version → new with biometric enrolled',
      'Keyboard/IME on dark mode Android OEMs',
    ],
    doneWhen: [
      'Weekly top-10 auth fail codes reviewed with owners',
      'No reinstall required to recover login',
      'Mid-payment logout preserves draft payment intent',
    ],
    telemetry: ['auth_fail_reason', 'biometric_fail_rate', 'mpin_fail_rate', 'session_force_logout'],
  },
  crash_stability: {
    rootCauses: [
      'Startup ANR/crash clusters by OEM/OS',
      'Non-critical SDK init blocking main thread',
      '“Risky app detected” hard block with reinstall-only escape',
    ],
    howToVerify: [
      'Play Vitals / Crashlytics top clusters last 200 days by device',
      'Cold start soak on low-end devices',
      'Reproduce risky-app gate and recovery path',
    ],
    doneWhen: [
      'Top 10 crash/ANR clusters assigned and trending down',
      'Staged rollout auto-halts on open-fail spike',
      'In-app recovery without reinstall for common launch failures',
    ],
    telemetry: ['crash_free_users', 'anr_rate', 'open_fail_rate', 'risky_app_block_rate'],
  },
  update_install: {
    rootCauses: [
      'Regressions shipped at 100% without crash gates',
      'Token/MPIN migration broken across upgrades',
      'Force-update dead-end when Play download fails',
    ],
    howToVerify: ['Upgrade matrix tests', 'Staged rollout metrics', 'Force-update failure UX'],
    doneWhen: ['Smoke (login, balance, UPI) green before 100%', 'Soft force-update with retry + support link'],
    telemetry: ['upgrade_success_rate', 'force_update_fail', 'post_update_crash_rate'],
  },
  cards: {
    rootCauses: [
      'Card PIN set flow ₹2 fail loops',
      'Rewards Confirm/Submit CTA disappears when amount entered',
      'PIN change not discoverable without ATM/customer care',
    ],
    howToVerify: ['E2E PIN set on debit/credit', 'Rewards redeem CTA states', 'Bill-pay refresh after pay'],
    doneWhen: ['PIN set success rate up; ₹2 loop gone', 'Rewards submit always visible when amount valid'],
    telemetry: ['card_pin_set_success', 'rewards_redeem_cta_missing', 'billpay_stale_pending'],
  },
  upi_payments: {
    rootCauses: [
      'Pending UPI never reaches terminal success/fail UI',
      'Debit-without-credit with no dispute CTA',
      'Opaque NPCI/bank error codes',
    ],
    howToVerify: ['Pending collect/pay polling', 'Dispute deep link', 'Error-code dashboard'],
    doneWhen: ['Pending auto-resolves with timestamp', 'Dispute CTA on debit≠credit cases'],
    telemetry: ['upi_pending_ttl', 'upi_terminal_state_rate', 'upi_error_code'],
  },
  ux_performance: {
    rootCauses: ['Heavy home carousels', 'Too many steps for top tasks', 'Perceived lag after login'],
    howToVerify: ['Step-count audit top 5 tasks', 'Home render budget'],
    doneWhen: ['Top 5 tasks step count reduced', 'Home performance budget enforced'],
    telemetry: ['home_tti_ms', 'task_completion_rate'],
  },
  customer_support: {
    rootCauses: ['IVR/bot dead-ends', 'No in-app ticket status', 'No outage banner during API degradation'],
    howToVerify: ['Ticket status screen', 'Outage banner on login/home fail'],
    doneWhen: ['Blockers show ticket status + callback path', 'Outage banner live when APIs degrade'],
    telemetry: ['ticket_created_from_app', 'outage_banner_impressions'],
  },
  balance_statement: {
    rootCauses: ['Balance refresh failures', 'Statement permission/download issues', 'Stale cache without timestamp'],
    howToVerify: ['Balance refresh on poor network', 'Statement share on Android 13+'],
    doneWhen: ['Stale balance shows timestamp', 'Statement download success rate up'],
    telemetry: ['balance_refresh_fail', 'statement_download_success'],
  },
  kyc_profile: {
    rootCauses: ['Freeze/KYC with unclear next step', 'No documents/CTA in-app'],
    howToVerify: ['Frozen account messaging', 'Video KYC deep link'],
    doneWhen: ['Restriction reason + next-step CTA always shown'],
    telemetry: ['kyc_cta_click', 'freeze_reason_shown'],
  },
  charges_fees: {
    rootCauses: ['Unexpected fee messaging', 'Unauthorized debit distrust'],
    howToVerify: ['Fee disclosure screens', 'Dispute path'],
    doneWhen: ['Unexpected charge flows offer clear explanation + dispute'],
    telemetry: ['fee_dispute_started'],
  },
  offers_rewards: {
    rootCauses: ['Redeem CTA bugs', 'Points not reflecting'],
    howToVerify: ['Redeem amount entry → submit'],
    doneWhen: ['Redeem submit always available for valid amounts'],
    telemetry: ['rewards_redeem_success'],
  },
  loans_fd: {
    rootCauses: ['Loan/FD journey drop-offs', 'EMI views failing'],
    howToVerify: ['FD open + loan status journeys'],
    doneWhen: ['Critical lending/wealth journeys complete without dead-ends'],
    telemetry: ['loan_journey_completion', 'fd_open_success'],
  },
  other: {
    rootCauses: ['Non-specific dissatisfaction / short vents'],
    howToVerify: ['Track volume trend after P0 reliability fixes'],
    doneWhen: ['Other/vent share declines as reliability improves'],
    telemetry: ['low_star_other_share'],
  },
};

function evidenceQuotes(list, n = 5) {
  return list
    .filter((r) => (r.text || '').length > 40)
    .slice(0, n)
    .map((r) => ({
      score: r.score,
      date: r.date,
      thumbsUp: r.thumbsUp,
      text: r.text.replace(/\s+/g, ' ').slice(0, 280),
    }));
}

const issueDetails = [
  ...categories.map((c) => {
    const primary = byPrimary[c.id]
      .slice()
      .sort((a, b) => b.thumbsUp - a.thumbsUp || b.text.length - a.text.length);
    const multi = byMulti[c.id];
    const pb = playbookById[c.id] || playbookById.other;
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
      rootCauses: pb.rootCauses,
      howToVerify: pb.howToVerify,
      doneWhen: pb.doneWhen,
      telemetry: pb.telemetry,
      evidence: evidenceQuotes(primary, 6),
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
    rootCauses: playbookById.other.rootCauses,
    howToVerify: playbookById.other.howToVerify,
    doneWhen: playbookById.other.doneWhen,
    telemetry: playbookById.other.telemetry,
    evidence: evidenceQuotes(byPrimary.other, 6),
    reviews: byPrimary.other
      .slice()
      .sort((a, b) => b.thumbsUp - a.thumbsUp || b.text.length - a.text.length),
  },
].sort((a, b) => b.primaryCount - a.primaryCount);

const slowPct = +(
  (100 * reviews.filter((r) => /slow|loading|spinner|hang/i.test(r.text)).length) /
  reviews.length
).toFixed(1);

const net = issueDetails.find((i) => i.id === 'network_errors');
const login = issueDetails.find((i) => i.id === 'login_auth');
const crash = issueDetails.find((i) => i.id === 'crash_stability');
const otherShare = issueDetails.find((i) => i.id === 'other')?.pctPrimary || 0;
const reliabilityShare = +(
  (net?.pctPrimary || 0) +
  (login?.pctPrimary || 0) +
  (crash?.pctPrimary || 0)
).toFixed(1);
const reinstallN = reviews.filter((r) =>
  /reinstall|clear (the )?cache|clear data/i.test(r.text)
).length;

const insights = [
  {
    title: 'Reliability still blocks the funnel',
    body: `Across ${low.days || 200} days, network/slow (${net?.pctPrimary}%), crash/won’t-open (${crash?.pctPrimary}%), and login/auth (${login?.pctPrimary}%) are ${reliabilityShare}% of primary tags combined. Fix open → login before feature polish.`,
  },
  {
    title: `${otherShare}% “other” vents still need a reliability story`,
    body: `Short non-specific dissatisfaction is large in a 200-day window. It usually falls when open/login/loading stabilize — track other-share as a lagging indicator after P0.`,
  },
  {
    title: `“Slow / loading” appears in ${slowPct}% of comments`,
    body: `Strongest lexical signal across both ratings. Pair with startup RUM and typed network errors before chasing niche feature polish.`,
  },
  {
    title: `Reinstall / clear-cache mentioned ${reinstallN.toLocaleString()} times`,
    body: `Users treating reinstall as a fix implies broken local state recovery, SDK init races, or update migration bugs — ship an in-app recovery path.`,
  },
  {
    title: '2★ confirms the same stack',
    body: `2★ themes mirror 1★ (slow/network, login, crash). Use 2★ comments as confirmatory, often more descriptive, evidence for the same P0 backlog.`,
  },
  {
    title: 'Concrete P1 bugs are already named by customers',
    body: `Card PIN ₹2 fail loops, rewards Submit/Confirm disappearing, and stuck UPI pending states are high-clarity repros — good parallel Sprint B wins.`,
  },
];

function issue(id) {
  return issueDetails.find((i) => i.id === id);
}

const fixPlan = [
  {
    id: 'fix-network',
    issueId: 'network_errors',
    priority: 'P0',
    title: 'Kill slow open / endless loading / false network errors',
    theme: 'Network / performance',
    reviews: issue('network_errors')?.primaryCount || 0,
    actions: [
      ['Mobile + Platform', 'Cold start → login ≤ 3s p95; ship RUM', 'p95 under budget 7 days'],
      ['Mobile', 'Typed errors instead of generic network/slow-internet copy', 'No false slow-network when online'],
      ['Backend', 'Alert p95 on bootstrap/session/home APIs; cached read-only home', 'Alert + degraded mode live'],
      ['Mobile', 'Loading watchdog + recovery CTA (retry / clear cache / safe mode)', 'Hang > N sec always recoverable'],
    ],
    evidence: issue('network_errors')?.evidence || [],
    rootCauses: issue('network_errors')?.rootCauses || [],
    howToVerify: issue('network_errors')?.howToVerify || [],
    telemetry: issue('network_errors')?.telemetry || [],
  },
  {
    id: 'fix-login',
    issueId: 'login_auth',
    priority: 'P0',
    title: 'Stabilize login, MPIN, biometric & auth loops',
    theme: 'Login / Authentication',
    reviews: issue('login_auth')?.primaryCount || 0,
    actions: [
      ['Mobile + Identity', 'Auth funnel analytics with fail reason codes', 'Weekly top-10 fail codes owned'],
      ['Mobile', 'Fix login keyboard focus/lag; respect system IME + dark mode', 'No forced broken keyboard'],
      ['Mobile', 'Biometric re-bind after update; break infinite auth loops', 'Update path QA green'],
      ['Mobile', 'Preserve draft payment state across forced re-login', 'No lost payment intent'],
    ],
    evidence: issue('login_auth')?.evidence || [],
    rootCauses: issue('login_auth')?.rootCauses || [],
    howToVerify: issue('login_auth')?.howToVerify || [],
    telemetry: issue('login_auth')?.telemetry || [],
  },
  {
    id: 'fix-crash',
    issueId: 'crash_stability',
    priority: 'P0',
    title: 'Fix won’t-open, freezes, and crash loops',
    theme: 'Crash / Stability',
    reviews: issue('crash_stability')?.primaryCount || 0,
    actions: [
      ['Mobile', 'Triage Crashlytics/Play Vitals top crash+ANR clusters', 'Top 10 clusters assigned'],
      ['Mobile', 'Startup circuit breaker; defer non-critical SDK init', 'Open-fail rate down'],
      ['Release Eng', 'Staged rollout with crash/ANR gates', 'Auto-halt on spike'],
      ['Mobile / Security', 'Explain “Risky app detected”; secure continue path', 'No reinstall-only dead end'],
    ],
    evidence: issue('crash_stability')?.evidence || [],
    rootCauses: issue('crash_stability')?.rootCauses || [],
    howToVerify: issue('crash_stability')?.howToVerify || [],
    telemetry: issue('crash_stability')?.telemetry || [],
  },
  {
    id: 'fix-update',
    issueId: 'update_install',
    priority: 'P1',
    title: 'Stop post-update regressions & install friction',
    theme: 'Update / Install',
    reviews: issue('update_install')?.primaryCount || 0,
    actions: [
      ['Release Eng', 'Staged rollout + smoke (login, balance, UPI)', 'Gates before 100%'],
      ['Mobile', 'Upgrade-path tests for MPIN/biometric migration', 'Matrix green'],
      ['Mobile', 'Soft force-update with retry + support deep link', 'No dead-end force update'],
    ],
    evidence: issue('update_install')?.evidence || [],
    rootCauses: issue('update_install')?.rootCauses || [],
    howToVerify: issue('update_install')?.howToVerify || [],
    telemetry: issue('update_install')?.telemetry || [],
  },
  {
    id: 'fix-cards',
    issueId: 'cards',
    priority: 'P1',
    title: 'Card PIN, controls, rewards & bill-pay reliability',
    theme: 'Cards / Bills',
    reviews: issue('cards')?.primaryCount || 0,
    actions: [
      ['Cards', 'E2E card PIN set; stop ₹2 fail loops', 'PIN set success up'],
      ['Cards', 'Fix rewards Confirm/Submit disappearing', 'CTA always for valid amount'],
      ['Payments', 'Bill-pay refresh after payment', 'No stale pending'],
      ['Mobile', 'Discoverable change-PIN without ATM-only path', 'In-app PIN entry found'],
    ],
    evidence: issue('cards')?.evidence || [],
    rootCauses: issue('cards')?.rootCauses || [],
    howToVerify: issue('cards')?.howToVerify || [],
    telemetry: issue('cards')?.telemetry || [],
  },
  {
    id: 'fix-upi',
    issueId: 'upi_payments',
    priority: 'P1',
    title: 'Make UPI/payment pending vs failed unmistakable',
    theme: 'UPI / Payments',
    reviews: issue('upi_payments')?.primaryCount || 0,
    actions: [
      ['Payments', 'Pending UPI auto-refresh to terminal state', 'Terminal state + timestamp'],
      ['Payments', 'Dispute CTA when debit succeeds / credit fails', 'CTA live'],
      ['Payments', 'UPI error-code dashboard by NPCI/bank reason', 'Dashboard weekly'],
    ],
    evidence: issue('upi_payments')?.evidence || [],
    rootCauses: issue('upi_payments')?.rootCauses || [],
    howToVerify: issue('upi_payments')?.howToVerify || [],
    telemetry: issue('upi_payments')?.telemetry || [],
  },
  {
    id: 'fix-ux-support',
    issueId: 'ux_performance',
    priority: 'P2',
    title: 'Simplify UX lag & support dead-ends',
    theme: 'UX / Support',
    reviews:
      (issue('ux_performance')?.primaryCount || 0) + (issue('customer_support')?.primaryCount || 0),
    actions: [
      ['Design + Mobile', 'Cut steps for top 5 tasks; home carousel budget', 'Step count down'],
      ['Support', 'In-app ticket status + human callback for blockers', 'Status + callback live'],
      ['Mobile', 'Outage banner when login/home APIs degrade', 'Banner on degradation'],
    ],
    evidence: [
      ...(issue('ux_performance')?.evidence || []).slice(0, 3),
      ...(issue('customer_support')?.evidence || []).slice(0, 3),
    ],
    rootCauses: [
      ...(issue('ux_performance')?.rootCauses || []),
      ...(issue('customer_support')?.rootCauses || []),
    ],
    howToVerify: [
      ...(issue('ux_performance')?.howToVerify || []),
      ...(issue('customer_support')?.howToVerify || []),
    ],
    telemetry: [
      ...(issue('ux_performance')?.telemetry || []),
      ...(issue('customer_support')?.telemetry || []),
    ],
  },
];

const signalLexicon = [
  ['Slow / loading / hang', /slow|loading|spinner|hang/i],
  ['App not opening', /\b(not|can'?t|cannot|won'?t) open/i],
  ['Crash / force close', /\bcrash|force.?clos/i],
  ['MPIN', /\bm-?pin\b/i],
  ['Biometric / fingerprint', /\bbiometric|fingerprint|face\s?id|face unlock/i],
  ['OTP', /\botp\b/i],
  ['UPI', /\bupi\b/i],
  ['After update', /\bafter (the )?(latest |new )?update/i],
  ['Reinstall / clear cache', /\breinstall|clear (the )?cache|clear data/i],
  ['Customer care / helpline', /\bcustomer (care|support|service)|helpline/i],
  ['Balance', /\bbalance\b/i],
  ['Fraud / unauthorized', /\bfraud|unauthori|scam|stolen/i],
].map(([name, re]) => {
  const n = reviews.filter((r) => re.test(r.text)).length;
  return { name, count: n, pct: +((100 * n) / reviews.length).toFixed(1) };
});

const cutoffDate = new Date(low.cutoffISO || Date.now() - (low.days || 200) * 864e5);
const fetchedDate = new Date(low.fetchedAt || Date.now());
const fmtIST = (d) =>
  d.toLocaleString('en-IN', {
    timeZone: 'Asia/Calcutta',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

const cross = fs.existsSync('./cross-platform.json')
  ? JSON.parse(fs.readFileSync('./cross-platform.json', 'utf8'))
  : null;

const allReviews = [...reviews, ...iosReviews].sort((a, b) =>
  (b.date || '').localeCompare(a.date || '')
);

const payload = {
  meta: {
    appName: report.meta.appName || low.appName,
    appId: report.meta.appId || low.appId,
    playUrl:
      report.meta.playUrl ||
      `https://play.google.com/store/apps/details?id=${low.appId}&hl=en_IN&gl=IN`,
    iosAppId: iosRaw?.appId || 6504402552,
    iosBundleId: iosRaw?.bundleId || 'com.hdfcbank.ios.now',
    iosUrl:
      iosRaw?.url ||
      'https://apps.apple.com/in/app/hdfc-bank-app-banking-cards/id6504402552',
    iosTitle: iosRaw?.title || 'HDFC Bank App: Banking & Cards',
    iosScore: iosRaw?.score || null,
    iosVersion: iosRaw?.version || null,
    appScore: report.meta.appScore || low.appScore,
    appVersion: report.meta.appVersion || low.appVersion,
    appRatings: report.meta.appRatings || low.appRatings,
    total: reviews.length,
    byScore: report.meta.byScore || low.byScore,
    androidTotal: reviews.length,
    androidByScore: report.meta.byScore || low.byScore,
    iosTotal: iosReviews.length,
    iosByScore: iosRaw?.byScore || { 1: 0, 2: 0 },
    combinedTotal: allReviews.length,
    days: low.days || 200,
    windowLabel: `${fmtIST(cutoffDate)} → ${fmtIST(fetchedDate)} (Asia/Calcutta)`,
    fetchedLabel:
      fetchedDate.toLocaleString('en-IN', { timeZone: 'Asia/Calcutta' }) + ' IST',
    generatedLabel: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Calcutta' }) + ' IST',
    note: report.meta.note,
    iosApiNote: iosRaw?.apiNote || null,
    slowPct,
    versionCoverage: {
      androidWithVersion: reviews.filter((r) => r.version).length,
      androidWithVersionPct: +(
        (100 * reviews.filter((r) => r.version).length) / Math.max(reviews.length, 1)
      ).toFixed(1),
      iosWithVersion: iosReviews.filter((r) => r.version).length,
      iosWithVersionPct: +(
        (100 * iosReviews.filter((r) => r.version).length) / Math.max(iosReviews.length, 1)
      ).toFixed(1),
      deviceModelAvailable: false,
      deviceModelNote:
        'Device model + Android OS are not in the public Play/App Store feeds. Bind GOOGLE_PLAY_SERVICE_ACCOUNT_JSON and run fetch-play-console.mjs to import them.',
    },
  },
  combined: report.combined,
  byRating: report.byRating,
  insights,
  fixPlan,
  issueDetails,
  signalLexicon,
  words: topWords(reviews, 48),
  iosWords: topWords(iosReviews, 24),
  lengthBuckets: {
    all: lengthBuckets(reviews),
    one: lengthBuckets(reviews.filter((r) => r.score === 1)),
    two: lengthBuckets(reviews.filter((r) => r.score === 2)),
  },
  versions: versionTop(reviews, 12),
  iosVersions: versionTop(iosReviews, 8),
  iosThemes: themePrimaryCounts(iosReviews),
  daily: daily(reviews),
  reviews: allReviews,
  crossPlatform: cross,
};

fs.writeFileSync('./dashboard-data.json', JSON.stringify(payload));
console.log('Wrote dashboard-data.json', {
  bytes: fs.statSync('./dashboard-data.json').size,
  android: reviews.length,
  ios: iosReviews.length,
  issues: issueDetails.length,
});
