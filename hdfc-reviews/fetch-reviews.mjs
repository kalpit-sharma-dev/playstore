import gplay from 'google-play-scraper';
import fs from 'fs';

const APP_ID = 'com.snapwork.hdfc';
const DAYS = 60;
const cutoff = Date.now() - DAYS * 24 * 60 * 60 * 1000;
const MAX_PAGES = 80; // safety cap — 1★ volume can be high
const PAGE_SIZE = 150;

const all = [];
let nextPaginationToken = undefined;
let stoppedEarly = false;

console.log(`Fetching 1★ reviews for ${APP_ID} (IN), last ${DAYS} days...`);
console.log(`Cutoff: ${new Date(cutoff).toISOString()}`);

for (let page = 0; page < MAX_PAGES; page++) {
  const opts = {
    appId: APP_ID,
    lang: 'en',
    country: 'in',
    sort: gplay.sort.NEWEST,
    num: PAGE_SIZE,
    stars: 1,
  };
  opts.paginate = true;
  if (nextPaginationToken) opts.nextPaginationToken = nextPaginationToken;

  let result;
  try {
    result = await gplay.reviews(opts);
  } catch (err) {
    console.error(`Page ${page} failed:`, err.message);
    // retry once
    await new Promise((r) => setTimeout(r, 2000));
    try {
      result = await gplay.reviews(opts);
    } catch (err2) {
      console.error(`Retry failed:`, err2.message);
      break;
    }
  }

  const data = result.data || result;
  if (!data || data.length === 0) {
    console.log(`Page ${page}: empty, stopping`);
    break;
  }

  let inWindow = 0;
  for (const r of data) {
    const ts = r.date ? new Date(r.date).getTime() : 0;
    // Also keep score===1 only
    if (r.score !== 1) continue;
    if (ts >= cutoff) {
      all.push({
        id: r.id,
        userName: r.userName,
        date: r.date,
        score: r.score,
        title: r.title || '',
        text: r.text || '',
        thumbsUp: r.thumbsUp || 0,
        version: r.version || null,
        replyDate: r.replyDate || null,
        replyText: r.replyText || null,
      });
      inWindow++;
    }
  }

  const oldest = data.reduce((min, r) => {
    const t = r.date ? new Date(r.date).getTime() : Infinity;
    return Math.min(min, t);
  }, Infinity);

  console.log(
    `Page ${page}: got ${data.length} reviews, ${inWindow} in window, oldest=${new Date(oldest).toISOString()}, total=${all.length}`
  );

  if (oldest < cutoff) {
    stoppedEarly = true;
    console.log('Reached reviews older than cutoff; stopping.');
    break;
  }

  nextPaginationToken = result.nextPaginationToken;
  if (!nextPaginationToken) {
    console.log('No more pagination token; stopping.');
    break;
  }

  // polite delay
  await new Promise((r) => setTimeout(r, 800));
}

// Deduplicate by id
const seen = new Set();
const unique = [];
for (const r of all) {
  if (seen.has(r.id)) continue;
  seen.add(r.id);
  unique.push(r);
}
unique.sort((a, b) => new Date(b.date) - new Date(a.date));

const out = {
  appId: APP_ID,
  appName: 'HDFC Bank MobileBanking App',
  country: 'in',
  lang: 'en',
  ratingFilter: 1,
  days: DAYS,
  cutoffISO: new Date(cutoff).toISOString(),
  fetchedAt: new Date().toISOString(),
  stoppedEarly,
  count: unique.length,
  reviews: unique,
};

fs.writeFileSync('/workspace/hdfc-reviews/one-star-60d.json', JSON.stringify(out, null, 2));
console.log(`\nSaved ${unique.length} unique 1★ reviews to one-star-60d.json`);
