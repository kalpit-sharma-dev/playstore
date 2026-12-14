/**
 * Optional Play Console / Android Publisher API export.
 * Requires env GOOGLE_PLAY_SERVICE_ACCOUNT_JSON (full service-account JSON string)
 * and optionally GOOGLE_PLAY_PACKAGE_NAME (default com.hdfcbank.android.now).
 *
 * Without credentials this script documents the gap and exits non-zero.
 */
import fs from 'fs';

const PACKAGE = process.env.GOOGLE_PLAY_PACKAGE_NAME || 'com.hdfcbank.android.now';
const raw = process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON;

if (!raw) {
  console.error(`
Play Console credentials not found.

This environment has no GOOGLE_PLAY_SERVICE_ACCOUNT_JSON secret bound.
Public Play feed enrichment (developer replies + app version mix) is already
in the dashboard from google-play-scraper.

To enable a true Console export:
  1. Play Console → API access → service account JSON key
  2. Bind secret GOOGLE_PLAY_SERVICE_ACCOUNT_JSON in Cursor
  3. Re-run: node fetch-play-console.mjs

See PLAY-CONSOLE.md for details.
`);
  // Still write a status stub for the dashboard
  fs.writeFileSync(
    './play-console-status.json',
    JSON.stringify(
      {
        available: false,
        reason: 'GOOGLE_PLAY_SERVICE_ACCOUNT_JSON not set',
        packageName: PACKAGE,
        publicFallback: {
          replies: true,
          versions: true,
          devices: false,
          fullExport: false,
        },
        checkedAt: new Date().toISOString(),
      },
      null,
      2
    )
  );
  process.exit(2);
}

let credentials;
try {
  credentials = JSON.parse(raw);
} catch {
  console.error('GOOGLE_PLAY_SERVICE_ACCOUNT_JSON is not valid JSON');
  process.exit(1);
}

console.log('Attempting Android Publisher reviews.list for', PACKAGE);

try {
  const { google } = await import('googleapis');
  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/androidpublisher'],
  });
  const androidpublisher = google.androidpublisher({ version: 'v3', auth });

  const reviews = [];
  let token = undefined;
  do {
    const res = await androidpublisher.reviews.list({
      packageName: PACKAGE,
      maxResults: 100,
      token,
    });
    const batch = res.data.reviews || [];
    for (const item of batch) {
      const userComment = item.comments?.find((c) => c.userComment)?.userComment;
      const devComment = item.comments?.find((c) => c.developerComment)?.developerComment;
      if (!userComment) continue;
      const star = userComment.starRating;
      if (star !== 1 && star !== 2) continue;
      reviews.push({
        reviewId: item.reviewId,
        authorName: item.authorName,
        score: star,
        text: userComment.text,
        device: userComment.device,
        androidOsVersion: userComment.androidOsVersion,
        appVersionCode: userComment.appVersionCode,
        appVersionName: userComment.appVersionName,
        seconds: userComment.lastModified?.seconds,
        developerReply: devComment?.text || null,
        developerReplySeconds: devComment?.lastModified?.seconds || null,
      });
    }
    token = res.data.tokenPagination?.nextPageToken;
  } while (token);

  const out = {
    available: true,
    packageName: PACKAGE,
    fetchedAt: new Date().toISOString(),
    count: reviews.length,
    reviews,
  };
  fs.writeFileSync('./play-console-export.json', JSON.stringify(out, null, 2));
  fs.writeFileSync(
    './play-console-status.json',
    JSON.stringify(
      {
        available: true,
        packageName: PACKAGE,
        count: reviews.length,
        checkedAt: new Date().toISOString(),
      },
      null,
      2
    )
  );
  console.log('Wrote play-console-export.json with', reviews.length, '1★/2★ reviews');
} catch (e) {
  console.error('Play Console API failed:', e.message);
  fs.writeFileSync(
    './play-console-status.json',
    JSON.stringify(
      {
        available: false,
        reason: e.message,
        packageName: PACKAGE,
        checkedAt: new Date().toISOString(),
      },
      null,
      2
    )
  );
  process.exit(1);
}
