import fs from 'fs';

const android = JSON.parse(fs.readFileSync('./low-star.json', 'utf8'));
const ios = JSON.parse(fs.readFileSync('./ios-low-star.json', 'utf8'));
const playStatus = fs.existsSync('./play-console-status.json')
  ? JSON.parse(fs.readFileSync('./play-console-status.json', 'utf8'))
  : { available: false };

// Reuse category keywords lightly
const categories = [
  { id: 'login_auth', name: 'Login / Authentication', keywords: [/\blogin\b/i, /\bmpin\b/i, /\bm-?pin\b/i, /\botp\b/i, /\bbiometric\b/i, /\bfingerprint\b/i, /\bface\s?id\b/i, /\bpassword\b/i, /\bsession\b/i] },
  { id: 'crash_stability', name: "Crash / won't open", keywords: [/\bcrash/i, /\bforce.?clos/i, /\bfreezes\b/i, /\bfreezing\b/i, /\bhang/i, /\bnot open/i, /\bwon'?t open/i, /\bstuck\b/i, /\bnot working\b/i] },
  { id: 'network_errors', name: 'Network / slow / loading', keywords: [/\bnetwork\b/i, /\binternet\b/i, /\bslow\b/i, /\bloading\b/i, /\btimeout\b/i, /\bconnection\b/i, /\bserver\b/i] },
  { id: 'upi_payments', name: 'UPI / payments', keywords: [/\bupi\b/i, /\bpayment\b/i, /\btransfer\b/i, /\bneft\b/i, /\bimps\b/i] },
  { id: 'cards', name: 'Cards', keywords: [/\bcredit card\b/i, /\bdebit card\b/i, /\bcards?\b/i] },
  { id: 'update_install', name: 'Update / install', keywords: [/\bupdate\b/i, /\binstall\b/i, /\breinstall\b/i] },
  { id: 'ux_performance', name: 'UX / lag', keywords: [/\blag/i, /\bui\b/i, /\bux\b/i, /\bdesign\b/i, /\bconfus/i, /\bcomplicat/i, /\bworst app\b/i] },
  { id: 'customer_support', name: 'Customer support', keywords: [/\bcustomer care\b/i, /\bsupport\b/i, /\bhelpline\b/i, /\bcomplaint\b/i] },
];

function primaryTheme(text) {
  for (const c of categories) {
    if (c.keywords.some((re) => re.test(text || ''))) return c;
  }
  return { id: 'other', name: 'Other / unclear' };
}

function themeCounts(reviews) {
  const m = {};
  for (const r of reviews) {
    const t = primaryTheme(r.text || r.title || '');
    if (!m[t.id]) m[t.id] = { id: t.id, name: t.name, count: 0, one: 0, two: 0 };
    m[t.id].count++;
    if (r.score === 1) m[t.id].one++;
    else m[t.id].two++;
  }
  return Object.values(m).sort((a, b) => b.count - a.count);
}

function versionMix(reviews, n = 12) {
  const m = {};
  for (const r of reviews) {
    const v = r.version || 'unknown';
    m[v] = (m[v] || 0) + 1;
  }
  return Object.entries(m)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([version, count]) => ({
      version,
      count,
      pct: +((100 * count) / reviews.length).toFixed(1),
    }));
}

const androidReplies = android.reviews.filter((r) => r.replyText);
const genericReply = /regret the inconvenience|emailing us at support|write to us/i;
const androidReplyQuality = {
  withReply: androidReplies.length,
  withReplyPct: +((100 * androidReplies.length) / android.reviews.length).toFixed(1),
  genericTemplatePct: +(
    (100 * androidReplies.filter((r) => genericReply.test(r.replyText)).length) /
    Math.max(androidReplies.length, 1)
  ).toFixed(1),
  sampleReplies: androidReplies
    .filter((r) => (r.replyText || '').length > 40)
    .slice(0, 5)
    .map((r) => ({
      score: r.score,
      date: (r.date || '').slice(0, 10),
      review: (r.text || '').slice(0, 160),
      reply: (r.replyText || '').slice(0, 200),
    })),
};

const iosTagged = ios.reviews.map((r) => {
  const t = primaryTheme(`${r.title || ''} ${r.text || ''}`);
  return { ...r, primary: t.id, primaryName: t.name };
});

const cross = {
  generatedAt: new Date().toISOString(),
  days: 200,
  android: {
    platform: 'android',
    appId: android.appId,
    appName: android.appName,
    count: android.reviews.length,
    byScore: android.byScore,
    versions: versionMix(android.reviews),
    themes: themeCounts(android.reviews),
    developerReplies: androidReplyQuality,
    deviceData: false,
    note: 'Public Play feed. Device/OS requires Play Console credentials.',
  },
  ios: {
    platform: 'ios',
    appId: ios.appId,
    appName: ios.title || ios.appName,
    bundleId: ios.bundleId,
    url: ios.url,
    count: ios.count,
    byScore: ios.byScore,
    storeScore: ios.score,
    storeRatings: ios.ratingsIncluded,
    version: ios.version,
    versions: versionMix(ios.reviews),
    themes: themeCounts(iosTagged),
    apiNote: ios.apiNote,
    samples: iosTagged
      .filter((r) => (r.text || '').length > 30)
      .sort((a, b) => (b.text || '').length - (a.text || '').length)
      .slice(0, 40)
      .map((r) => ({
        score: r.score,
        date: (r.date || '').slice(0, 10),
        version: r.version,
        title: r.title,
        text: r.text,
        primaryName: r.primaryName,
      })),
  },
  playConsole: playStatus,
  parity: {
    androidLowStar: android.reviews.length,
    iosLowStarPublic: ios.count,
    iosApiCap:
      'Apple public API max ~500 recent reviews (10 pages); 1★/2★ subset after filter. Not App Store Connect full export.',
    sharedTopThemes: ['network_errors / slow', 'login_auth', 'crash_stability'],
  },
};

fs.writeFileSync('./cross-platform.json', JSON.stringify(cross, null, 2));
console.log('Wrote cross-platform.json', {
  android: cross.android.count,
  ios: cross.ios.count,
  playConsole: cross.playConsole.available,
  iosThemes: cross.ios.themes.slice(0, 5),
});
