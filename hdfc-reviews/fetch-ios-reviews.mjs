import './tls-bootstrap.mjs';
import store from 'app-store-scraper';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { isTlsCertError, tlsHint } from './tls-bootstrap.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = process.env.HDFC_OUT_DIR
  ? path.resolve(process.env.HDFC_OUT_DIR)
  : __dirname;

const APP_ID = 6504402552;
const DAYS = 200;
const cutoff = Date.now() - DAYS * 24 * 60 * 60 * 1000;
const COUNTRY = 'in';

console.log(`Fetching iOS reviews for ${APP_ID} (${COUNTRY}), last ${DAYS} days`);
console.log(`Cutoff: ${new Date(cutoff).toISOString()}`);

let appMeta = {
  title: 'HDFC Bank App: Banking & Cards',
  bundleId: 'com.hdfcbank.ios.now',
  score: null,
  reviews: null,
  version: null,
  url: `https://apps.apple.com/in/app/hdfc-bank-app-banking-cards/id${APP_ID}`,
};
try {
  const app = await store.app({ id: APP_ID, country: COUNTRY });
  appMeta = {
    title: app.title,
    bundleId: app.bundleId || 'com.hdfcbank.ios.now',
    score: app.score,
    reviews: app.reviews,
    version: app.version,
    url: app.url,
    updated: app.updated,
  };
} catch (e) {
  console.warn('App meta failed:', e.message);
  if (isTlsCertError(e)) console.warn(tlsHint(e).trimEnd());
}

const seen = new Set();
const all = [];

async function pull(sort, label) {
  for (let page = 1; page <= 10; page++) {
    let rows;
    try {
      rows = await store.reviews({
        id: APP_ID,
        country: COUNTRY,
        page,
        sort,
      });
    } catch (e) {
      console.log(`${label} p${page}: ${e.message}`);
      if (page === 1 && isTlsCertError(e)) {
        throw new Error(`App Store TLS failed while fetching ${label} reviews.${tlsHint(e)}`);
      }
      break;
    }
    if (!rows?.length) {
      console.log(`${label} p${page}: empty`);
      break;
    }
    let added = 0;
    let oldest = Infinity;
    for (const r of rows) {
      const ts = r.updated ? new Date(r.updated).getTime() : 0;
      oldest = Math.min(oldest, ts || Infinity);
      if (![1, 2, 3, 4, 5].includes(r.score)) continue;
      if (ts && ts < cutoff) continue;
      const key = r.id || `${r.userName}|${r.updated}|${(r.text || '').slice(0, 40)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      all.push({
        id: String(r.id),
        platform: 'ios',
        userName: r.userName,
        date: r.updated ? new Date(r.updated).toISOString() : null,
        score: r.score,
        title: r.title || '',
        text: (r.text || '').trim(),
        version: r.version || null,
        url: r.url || null,
        source: `ios-${COUNTRY}-${label}`,
      });
      added++;
    }
    console.log(
      `${label} p${page}: ${rows.length} fetched, +${added} in window, oldest=${new Date(oldest).toISOString()}, total=${all.length}`
    );
    if (oldest < cutoff && label === 'recent') {
      console.log(`${label}: past cutoff`);
      break;
    }
    await new Promise((r) => setTimeout(r, 350));
  }
}

await pull(store.sort.RECENT, 'recent');
await pull(store.sort.HELPFUL, 'helpful');

all.sort((a, b) => new Date(b.date) - new Date(a.date));
if (all.length === 0) {
  const prev = path.join(OUT_DIR, 'ios-all-ratings.json');
  const fallback = fs.existsSync(prev) ? prev : path.join(OUT_DIR, 'internal/seeddata/ios.json');
  if (fs.existsSync(fallback)) {
    console.error('iOS public API returned 0 reviews — keeping previous file', fallback);
    process.exit(0);
  }
  throw new Error('Fetched 0 iOS reviews and no previous seed is available.');
}
const byScore = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
for (const r of all) {
  if (byScore[r.score] != null) byScore[r.score]++;
}

const out = {
  platform: 'ios',
  appId: APP_ID,
  ...appMeta,
  country: COUNTRY,
  days: DAYS,
  cutoffISO: new Date(cutoff).toISOString(),
  fetchedAt: new Date().toISOString(),
  ratingsIncluded: [1, 2, 3, 4, 5],
  count: all.length,
  byScore,
  apiNote:
    'Apple public Customer Reviews API returns max 10 pages (≈500 reviews) per sort. Combined mostRecent + mostHelpful, deduped, all star ratings 1★–5★ within 200 days. Not a full private App Store Connect export.',
  reviews: all,
};

function writeOut(filename, contents) {
  const dest = path.join(OUT_DIR, filename);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, contents);
  return dest;
}

console.log(`Output directory: ${OUT_DIR}`);
writeOut('ios-all-ratings-200d.json', JSON.stringify(out, null, 2));
writeOut('ios-all-ratings.json', JSON.stringify(out, null, 2));
// Keep legacy filenames for seed sync
writeOut('ios-low-star-200d.json', JSON.stringify(out, null, 2));
writeOut('ios-low-star.json', JSON.stringify(out, null, 2));

const esc = (s) => `"${String(s ?? '').replace(/"/g, '""')}"`;
const header = ['score', 'date', 'userName', 'version', 'title', 'text', 'source'];
const lines = [header.join(',')].concat(
  all.map((r) =>
    [r.score, r.date, r.userName, r.version, r.title, r.text, r.source].map(esc).join(',')
  )
);
writeOut('ios-all-ratings-200d.csv', lines.join('\n'));
writeOut('ios-low-star-200d.csv', lines.join('\n'));
writeOut('ios-low-star.csv', lines.join('\n'));

console.log('\nSaved', all.length, 'iOS 1★–5★ reviews', byScore);
console.log('with text', all.filter((r) => r.text).length);
