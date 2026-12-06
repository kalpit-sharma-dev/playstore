import gplay from 'google-play-scraper';
import fs from 'fs';

const APP_ID = 'com.hdfcbank.android.now';
const DAYS = 200;
const MAX_PAGES = 250; // 1★ volume is high; paginate until cutoff
const PAGE_SIZE = 150;
const STARS = [1, 2];
const cutoff = Date.now() - DAYS * 24 * 60 * 60 * 1000;

async function fetchStars(stars) {
  const all = [];
  const seen = new Set();
  let nextPaginationToken = undefined;

  console.log(`\nFetching ${stars}★ reviews for ${APP_ID} (IN), last ${DAYS} days...`);
  console.log(`Cutoff: ${new Date(cutoff).toISOString()}`);

  for (let page = 0; page < MAX_PAGES; page++) {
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
      await new Promise((r) => setTimeout(r, 2000));
      try {
        result = await gplay.reviews(opts);
      } catch (err2) {
        console.error(`Retry failed:`, err2.message);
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
  const name = stars === 1 ? `one-star-${DAYS}d.json` : `two-star-${DAYS}d.json`;
  const canonical = stars === 1 ? 'one-star.json' : 'two-star.json';
  fs.writeFileSync(`/workspace/hdfc-reviews/${name}`, JSON.stringify(single, null, 2));
  fs.writeFileSync(`/workspace/hdfc-reviews/${canonical}`, JSON.stringify(single, null, 2));
  console.log(`Saved ${list.length} ${stars}★ → ${name} (+ ${canonical})`);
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
fs.writeFileSync(`/workspace/hdfc-reviews/low-star-${DAYS}d.json`, JSON.stringify(combined, null, 2));
fs.writeFileSync('/workspace/hdfc-reviews/low-star.json', JSON.stringify(combined, null, 2));
// Keep legacy filename for older scripts during transition
fs.writeFileSync('/workspace/hdfc-reviews/low-star-60d.json', JSON.stringify(combined, null, 2));
console.log(`\nCombined ${allReviews.length} reviews (byScore=${JSON.stringify(byScore)}) → low-star-${DAYS}d.json / low-star.json`);
