import fs from 'fs';

const INPUT = fs.existsSync('./low-star.json')
  ? './low-star.json'
  : fs.existsSync('./low-star-200d.json')
    ? './low-star-200d.json'
    : './low-star-60d.json';
const data = JSON.parse(fs.readFileSync(INPUT, 'utf8'));
const reviews = data.reviews;
console.log(`Categorizing ${reviews.length} reviews from ${INPUT} (days=${data.days})`);

const categories = [
  {
    id: 'login_auth',
    name: 'Login / Authentication failures',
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
    keywords: [
      /\boffer\b/i, /\breward\b/i, /\bcashback\b/i, /\bpoints\b/i, /\bvoucher\b/i, /\bpromot/i,
      /\bcoupon\b/i, /\bsmartbuy\b/i, /\bredeem\b/i,
    ],
  },
  {
    id: 'loans_fd',
    name: 'Loans / FD / investment features',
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

function samples(list, n = 8) {
  return [...list]
    .filter((r) => r.text && r.text.length > 15)
    .sort((a, b) => b.thumbsUp - a.thumbsUp || b.text.length - a.text.length)
    .slice(0, n)
    .map((r) => ({
      date: r.date.slice(0, 10),
      score: r.score,
      thumbsUp: r.thumbsUp,
      version: r.version,
      text: r.text.replace(/\s+/g, ' ').slice(0, 320),
      userName: r.userName,
    }));
}

function analyze(subset) {
  const byCat = Object.fromEntries([...categories.map((c) => [c.id, []]), ['other', []]]);
  const primaryCount = Object.fromEntries([...categories.map((c) => [c.id, 0]), ['other', 0]]);
  for (const r of subset) {
    const tags = categorize(r.text);
    primaryCount[tags[0]]++;
    for (const t of tags) byCat[t].push(r);
  }
  const sorted = Object.entries(primaryCount).sort((a, b) => b[1] - a[1]);
  const byWeek = {};
  for (const r of subset) {
    const d = new Date(r.date);
    const weekStart = new Date(
      Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - d.getUTCDay())
    );
    const key = weekStart.toISOString().slice(0, 10);
    byWeek[key] = (byWeek[key] || 0) + 1;
  }
  const signals = {
    'Slow/loading': /\bslow|loading|spinner|hang/i,
    'App not opening': /\b(not|can'?t|cannot|won'?t) open/i,
    Crash: /\bcrash|force.?clos/i,
    'MPIN issues': /\bm-?pin\b/i,
    Biometric: /\bbiometric|fingerprint|face\s?id|face unlock/i,
    'Balance issues': /\bbalance/i,
    'UPI mentioned': /\bupi\b/i,
    'After update': /\bafter (the )?(latest |new )?update/i,
    'Customer care': /\bcustomer (care|support|service)|helpline/i,
    'OTP issues': /\botp\b/i,
  };
  return {
    primaryCounts: sorted.map(([id, n]) => ({
      id,
      name:
        categories.find((c) => c.id === id)?.name ||
        'Other / unclear / general dissatisfaction',
      count: n,
      pct: +((100 * n) / Math.max(subset.length, 1)).toFixed(1),
    })),
    weeklyVolume: Object.keys(byWeek)
      .sort()
      .map((k) => ({ weekStart: k, count: byWeek[k] })),
    signalMentions: Object.entries(signals)
      .map(([name, re]) => {
        const n = subset.filter((r) => re.test(r.text)).length;
        return { name, count: n, pct: +((100 * n) / Math.max(subset.length, 1)).toFixed(1) };
      })
      .sort((a, b) => b.count - a.count),
    byCat,
    primaryCount,
  };
}

const one = reviews.filter((r) => r.score === 1);
const two = reviews.filter((r) => r.score === 2);
const aAll = analyze(reviews);
const a1 = analyze(one);
const a2 = analyze(two);

console.log('=== COMBINED 1★+2★ PRIMARY ===');
for (const row of aAll.primaryCounts.slice(0, 8)) {
  console.log(`${row.count}\t${row.pct}%\t${row.id}\t${row.name}`);
}
console.log('\n=== 2★ PRIMARY ===');
for (const row of a2.primaryCounts.slice(0, 8)) {
  console.log(`${row.count}\t${row.pct}%\t${row.id}\t${row.name}`);
}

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
    ratingsIncluded: [1, 2],
    totalReviews: reviews.length,
    byScore: data.byScore || { 1: one.length, 2: two.length },
    note: 'Source: public Google Play review feed filtered to 1★ and 2★, sorted newest, country=IN.',
  },
  combined: {
    primaryCounts: aAll.primaryCounts,
    weeklyVolume: aAll.weeklyVolume,
    signalMentions: aAll.signalMentions,
  },
  byRating: {
    1: {
      count: one.length,
      primaryCounts: a1.primaryCounts,
      signalMentions: a1.signalMentions,
      weeklyVolume: a1.weeklyVolume,
    },
    2: {
      count: two.length,
      primaryCounts: a2.primaryCounts,
      signalMentions: a2.signalMentions,
      weeklyVolume: a2.weeklyVolume,
    },
  },
  categories: [
    ...categories.map((c) => ({
      id: c.id,
      name: c.name,
      primaryCount: aAll.primaryCount[c.id],
      multiLabelCount: aAll.byCat[c.id].length,
      byScore: {
        1: a1.byCat[c.id].length,
        2: a2.byCat[c.id].length,
      },
      samples: samples(aAll.byCat[c.id], 10),
      samples2Star: samples(a2.byCat[c.id], 5),
    })),
    {
      id: 'other',
      name: 'Other / unclear / general dissatisfaction',
      primaryCount: aAll.primaryCount.other,
      multiLabelCount: aAll.byCat.other.length,
      byScore: { 1: a1.byCat.other.length, 2: a2.byCat.other.length },
      samples: samples(aAll.byCat.other, 8),
      samples2Star: samples(a2.byCat.other, 5),
    },
  ],
};

fs.writeFileSync('./categorized-report.json', JSON.stringify(report, null, 2));

const esc = (s) => `"${String(s ?? '').replace(/"/g, '""')}"`;
const header = ['score', 'date', 'userName', 'thumbsUp', 'version', 'source', 'text'];
const toCsv = (list) =>
  [header.join(',')]
    .concat(
      list.map((r) =>
        [r.score, r.date, r.userName, r.thumbsUp, r.version, r.source, r.text].map(esc).join(',')
      )
    )
    .join('\n');

const days = data.days || 200;
fs.writeFileSync('./low-star.csv', toCsv(reviews));
fs.writeFileSync('./one-star.csv', toCsv(one));
fs.writeFileSync('./two-star.csv', toCsv(two));
fs.writeFileSync(`./low-star-${days}d.csv`, toCsv(reviews));
fs.writeFileSync(`./one-star-${days}d.csv`, toCsv(one));
fs.writeFileSync(`./two-star-${days}d.csv`, toCsv(two));
// Legacy names
fs.writeFileSync('./low-star-60d.csv', toCsv(reviews));
fs.writeFileSync('./one-star-60d.csv', toCsv(one));
fs.writeFileSync('./two-star-60d.csv', toCsv(two));

console.log(`\nWrote categorized-report.json`);
console.log(
  `CSV: low-star.csv / low-star-${days}d.csv (${reviews.length}), one-star (${one.length}), two-star (${two.length})`
);
