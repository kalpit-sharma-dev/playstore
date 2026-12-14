import './tls-bootstrap.mjs';
import gplay from 'google-play-scraper';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { isTlsCertError, tlsHint } from './tls-bootstrap.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = process.env.HDFC_OUT_DIR
  ? path.resolve(process.env.HDFC_OUT_DIR)
  : __dirname;

const APP_ID = 'com.hdfcbank.android.now';
const DAYS = 200;
const PAGE_SIZE = 150;
const STARS = [1, 2, 3, 4, 5];
// Cap pages per star — 4★/5★ volume is huge; day cutoff still applies.
const PAGE_CAP = { 1: 250, 2: 120, 3: 80, 4: 80, 5: 100 };
const cutoff = Date.now() - DAYS * 24 * 60 * 60 * 1000;

function writeJSON(filename, data) {
  const dest = path.join(OUT_DIR, filename);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, JSON.stringify(data, null, 2));
  return dest;
}

async function fetchStars(stars) {
  const all = [];
  const seen = new Set();
  let nextPaginationToken = undefined;
  let tlsFailures = 0;

  console.log(`\nFetching ${stars}★ reviews for ${APP_ID} (IN), last ${DAYS} days...`);
  console.log(`Cutoff: ${new Date(cutoff).toISOString()}`);

  const maxPages = PAGE_CAP[stars] || 80;
  for (let page = 0; page < maxPages; page++) {
    const opts = {
      appId: APP_ID,
      lang: 'en',
      country: 'in',
      sort: gplay.sort.NEWEST,
      num: PAGE_SIZE,
      stars,
      paginate: true,
    };
    if (nextPaginationToken) opts.nextPaginationToken = nextPaginationToken;

    let result;
    try {
      result = await gplay.reviews(opts);
    } catch (err) {
      console.error(`Page ${page} failed:`, err.message);
      if (isTlsCertError(err)) tlsFailures++;
      await new Promise((r) => setTimeout(r, 2000));
      try {
        result = await gplay.reviews(opts);
      } catch (err2) {
        console.error(`Retry failed:`, err2.message);
        if (isTlsCertError(err2)) tlsFailures++;
        if (page === 0 && tlsFailures > 0) {
          throw new Error(
            `Google Play TLS failed while fetching ${stars}★ reviews.${tlsHint(err2)}`
          );
        }
        break;
      }
    }

    const data = result.data || [];
    if (!data.length) {
      console.log(`Page ${page}: empty, stopping`);
      break;
    }

    let inWindow = 0;
    let oldest = Infinity;
    for (const r of data) {
      const ts = r.date ? new Date(r.date).getTime() : 0;
      oldest = Math.min(oldest, ts);
      if (r.score !== stars || ts < cutoff) continue;
      const key = r.id || `${r.userName}|${r.date}|${(r.text || '').slice(0, 40)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      all.push({
        id: r.id,
        userName: r.userName,
        date: r.date,
        score: r.score,
        text: (r.text || '').trim(),
        thumbsUp: r.thumbsUp || 0,
        version: r.version || null,
        replyText: r.replyText || null,
        source: 'en-in',
      });
      inWindow++;
    }

    console.log(
      `stars=${stars} p${page}: ${data.length} fetched, +${inWindow}, oldest=${new Date(oldest).toISOString()}, total=${all.length}`
    );

    if (oldest < cutoff) {
      console.log(`stars=${stars}: reached cutoff`);
      break;
    }

    nextPaginationToken = result.nextPaginationToken;
    if (!nextPaginationToken) {
      console.log(`stars=${stars}: no more pages`);
      break;
    }

    await new Promise((r) => setTimeout(r, 700));
  }

  all.sort((a, b) => new Date(b.date) - new Date(a.date));
  return all;
}

console.log(`Output directory: ${OUT_DIR}`);

let appMeta = {
  appName: 'HDFC Bank App: Banking & Cards',
  developer: 'HDFC BANK',
  appScore: null,
  appRatings: null,
  appVersion: null,
};
try {
  const app = await gplay.app({ appId: APP_ID, country: 'in', lang: 'en' });
  appMeta = {
    appName: app.title,
    developer: app.developer,
    appScore: app.score,
    appRatings: app.ratings,
    appVersion: app.version,
  };
} catch (e) {
  console.warn('App metadata fetch failed:', e.message);
  if (isTlsCertError(e)) {
    console.warn(tlsHint(e).trimEnd());
  }
}

const byScore = {};
const allReviews = [];
for (const stars of STARS) {
  const list = await fetchStars(stars);
  byScore[stars] = list.length;
  allReviews.push(...list);
  const single = {
    appId: APP_ID,
    ...appMeta,
    days: DAYS,
    cutoffISO: new Date(cutoff).toISOString(),
    fetchedAt: new Date().toISOString(),
    ratingsIncluded: [stars],
    count: list.length,
    reviews: list,
  };
  const name = `${stars}-star-${DAYS}d.json`;
  const canonical = `${stars}-star.json`;
  writeJSON(name, single);
  writeJSON(canonical, single);
  console.log(`Saved ${list.length} ${stars}★ → ${name} (+ ${canonical})`);
}

if (allReviews.length === 0) {
  throw new Error(
    'Fetched 0 Android reviews. Check network/TLS (HDFC_INSECURE_TLS=1 or NODE_EXTRA_CA_CERTS) and retry.'
  );
}

allReviews.sort((a, b) => new Date(b.date) - new Date(a.date));
const combined = {
  appId: APP_ID,
  ...appMeta,
  days: DAYS,
  cutoffISO: new Date(cutoff).toISOString(),
  fetchedAt: new Date().toISOString(),
  ratingsIncluded: STARS,
  count: allReviews.length,
  byScore,
  reviews: allReviews,
};
writeJSON(`all-ratings-${DAYS}d.json`, combined);
writeJSON('all-ratings.json', combined);
// Keep legacy filenames for seed sync / older scripts
writeJSON(`low-star-${DAYS}d.json`, combined);
writeJSON('low-star.json', combined);
writeJSON('low-star-60d.json', combined);
console.log(
  `\nCombined ${allReviews.length} reviews (byScore=${JSON.stringify(byScore)}) → all-ratings.json / low-star.json`
);
