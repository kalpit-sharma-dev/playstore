(function(){
  const saved = localStorage.getItem('hdfc-theme');
  // Default to black dark theme unless the user explicitly chose light.
  document.documentElement.setAttribute('data-theme', saved === 'light' ? 'light' : 'dark');
})();

window.__BASE_PATH__ = document.documentElement.getAttribute("data-base-path") || "";

(async function () {
  async function __loadDashboard() {
    const params = new URLSearchParams(location.search);
    if (!params.get('range')) params.set('range', 'all');
    const base = window.__BASE_PATH__ || '';
    const url = base + '/api/dashboard?' + params.toString();
    const res = await fetch(url, { credentials: 'same-origin' });
    if (!res.ok) throw new Error('Failed to load ' + url + ' (' + res.status + ')');
    return res.json();
  }

  let DATA;
  try {
    DATA = await __loadDashboard();
  } catch (err) {
    console.error(err);
    document.body.insertAdjacentHTML('afterbegin',
      '<div class="error-banner">Failed to load dashboard data: '
      + String(err).replace(/</g,'&lt;') + '</div>');
    DATA = { meta: { androidTotal: 0, iosTotal: 0, byScore: {}, androidByScore: {}, iosByScore: {} }, reviews: [], crossPlatform: {}, issueDetails: [], fixPlan: [], insights: [], words: [], happyWords: [], iosWords: [], iosHappyWords: [], versions: [], iosVersions: [], iosThemes: [], iosHappyThemes: [], combined: { primaryCounts: [], weeklyVolume: [], happyCounts: [] }, byRating: {}, sentiment: { happy: {}, issues: {}, mixed: {}, byScore: {} }, pulse: {}, lengthBuckets: { all: {} }, signalLexicon: [], months: [] };
  }
  const m = DATA.meta || {};
  const x = DATA.crossPlatform || {};
  const vc = m.versionCoverage || {};
  const androidReviews = (DATA.reviews || []).filter(r => r.platform === 'android');
  const iosReviews = (DATA.reviews || []).filter(r => r.platform === 'ios');

const STAR = (n) => `<span class="star s${n}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.7.9-4.8 4.6 1.2 6.6L12 17.8 6 20.7l1.2-6.6L2.4 9.5l6.7-.9L12 2.5z"/></svg>${n}</span>`;
const PLAT = (p) => p === 'ios'
  ? '<span class="badge ios">iOS</span>'
  : '<span class="badge android">Android</span>';

function barSvg(pct, kind) {
  const w = Number(pct);
  const width = Number.isFinite(w) ? Math.max(0, Math.min(100, w)).toFixed(1) : '0';
  return `<svg class="bar-svg" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><rect class="${kind}" x="0" y="0" width="${width}" height="10"></rect></svg>`;
}
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove('show'), 2200);
}
function shortTheme(name) {
  return String(name || '').replace(' / ', ' · ').replace(' failures', '').replace('App ', '');
}
function syncThemeButton() {
  const theme = document.documentElement.getAttribute('data-theme') || 'light';
  const btn = document.getElementById('themeToggle');
  if (btn) btn.textContent = theme === 'dark' ? 'Dark' : 'Light';
}
document.getElementById('themeToggle').addEventListener('click', () => {
  const next = (document.documentElement.getAttribute('data-theme') || 'light') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('hdfc-theme', next);
  syncThemeButton();
  toast(next === 'light' ? 'Switched to light theme' : 'Switched to dark theme');
});
syncThemeButton();

document.getElementById('androidCountBtn').textContent = (m.androidTotal || androidReviews.length).toLocaleString();
document.getElementById('iosCountBtn').textContent = (m.iosTotal || iosReviews.length).toLocaleString();

/* Version + device coverage */
document.getElementById('coverageCards').innerHTML = [
  { cls: 'ok', label: 'Android app version', value: (vc.androidWithVersionPct ?? 0) + '%', sub: `${Number(vc.androidWithVersion||0).toLocaleString()} of ${(m.androidTotal||0).toLocaleString()} reviews` },
  { cls: 'ok', label: 'iOS app version', value: (vc.iosWithVersionPct ?? 0) + '%', sub: `${Number(vc.iosWithVersion||0).toLocaleString()} of ${(m.iosTotal||0).toLocaleString()} reviews` },
  { cls: 'missing', label: 'Device model', value: 'Not in public API', sub: 'Needs Play Console export' },
  { cls: 'warn', label: 'Android OS version', value: 'Not in public API', sub: 'Same Console credential path' },
].map(c => `<div class="coverage-card ${c.cls}"><div class="c-label">${esc(c.label)}</div><div class="c-value u-fs-12">${esc(c.value)}</div><div class="c-sub">${esc(c.sub)}</div></div>`).join('');
document.getElementById('deviceNote').innerHTML =
  `<strong class="u-color-accent">Device model is not included</strong> in the public Google Play or App Store feeds we scraped.
  App <strong>version is included</strong> (Android ${vc.androidWithVersionPct ?? 0}%, iOS ${vc.iosWithVersionPct ?? 0}%).
  To add device + Android OS, bind <span class="mono">GOOGLE_PLAY_SERVICE_ACCOUNT_JSON</span> and run <span class="mono">node fetch-play-console.mjs</span> — see PLAY-CONSOLE.md.`;

(function(){
  const aVers = (DATA.versions || []).slice(0, 8);
  const iVers = (DATA.iosVersions || []).slice(0, 8);
  const aMax = Math.max(...aVers.map(v => v.count), 1);
  const iMax = Math.max(...iVers.map(v => v.count), 1);
  document.getElementById('androidVersionBars').innerHTML = aVers.map(v => `
    <div class="bar-row">
      <div class="bar-label">v${esc(v.version)}</div>
      <div class="bar-track">${barSvg((100*v.count/aMax).toFixed(1), "android")}</div>
      <div class="bar-val">${v.count}</div>
    </div>`).join('') || '<p class="muted">No Android versions.</p>';
  document.getElementById('iosVersionOverviewBars').innerHTML = iVers.map(v => `
    <div class="bar-row">
      <div class="bar-label">v${esc(v.version)}</div>
      <div class="bar-track">${barSvg((100*v.count/iMax).toFixed(1), "ios")}</div>
      <div class="bar-val">${v.count}</div>
    </div>`).join('') || '<p class="muted">No iOS versions.</p>';
})();

document.getElementById('heroLead').innerHTML =
  `Separated views for <strong class="u-color-android">Android Play</strong> (${(m.androidTotal||0).toLocaleString()} reviews, all ratings)
  and <strong class="u-color-ios">iOS App Store</strong> (${(m.iosTotal||0).toLocaleString()} reviews)
  over <strong>${m.days || 200} days</strong>. See <a href="#sentiment">Happy vs issues</a> for what delighted customers and what blocked them.`;

document.getElementById('metaChips').innerHTML = [
  ['Window', m.windowLabel],
  ['Android data', m.androidFetchedLabel || m.fetchedLabel],
  ['iOS data', m.iosFetchedLabel || m.fetchedLabel],
  ['Android package', m.appId],
  ['iOS app id', m.iosAppId],
].map(([k,v]) => `<span class="chip">${esc(k)}: <strong>${esc(v)}</strong></span>`).join('');

/* Pulse KPIs */
(function renderPulse(){
  const p = DATA.pulse || m.pulse || {};
  const worst = p.worstVersion || {};
  const el = document.getElementById('pulseKpis');
  if (!el) return;
  el.innerHTML = [
    { label: 'Avg rating (window)', value: (p.avgRating ?? '—'), sub: `Android ${p.androidAvg ?? '—'} · iOS ${p.iosAvg ?? '—'}`, cls: 'accent' },
    { label: 'NPS-like gap', value: (p.npsLike ?? 0), sub: `${p.happyPct ?? 0}% happy − ${p.issuePct ?? 0}% issues`, cls: (p.npsLike||0) >= 0 ? 'teal' : 'danger' },
    { label: 'P0 share of issues', value: (p.p0ShareOfIssues ?? 0) + '%', sub: `${Number(p.p0IssueCount||0).toLocaleString()} login/crash/network`, cls: 'danger' },
    { label: 'Unanswered 1★–2★', value: (p.unansweredPct ?? 0) + '%', sub: `${Number(p.unansweredIssues||0).toLocaleString()} with no developer reply`, cls: 'android' },
    { label: 'Issue comments', value: Number(p.issueCount||0).toLocaleString(), sub: `${p.issuePct ?? 0}% of all ratings`, cls: 'danger' },
    { label: 'Happy comments', value: Number(p.happyCount||0).toLocaleString(), sub: `${p.happyPct ?? 0}% of all ratings`, cls: 'teal' },
    { label: 'Reply rate (Android)', value: (p.replyPct ?? '—') + '%', sub: `Generic template ${p.genericReplyPct ?? '—'}%`, cls: 'ios' },
    { label: 'Riskiest Android version', value: worst.version ? ('v' + worst.version) : '—', sub: worst.version ? `${worst.issueRate}% issue rate · ${worst.count} reviews` : 'Need ≥25 reviews/version', cls: 'accent' },
  ].map(s => `<div class="stat ${s.cls}"><div class="label">${esc(s.label)}</div><div class="value u-fs-155">${esc(s.value)}</div><div class="sub">${esc(s.sub)}</div></div>`).join('');
})();

/* Trend / regression alerts */
(function renderAlerts(){
  const el = document.getElementById('alertBanner');
  const alerts = DATA.alerts || [];
  if (!el || !alerts.length) return;
  el.classList.remove('u-hidden');
  el.innerHTML = `<h3>Regression alerts (last 7d vs prior 7d)</h3>
    <ul class="alert-list">${alerts.map(a => `
      <li>
        <span class="alert-sev ${String(a.severity||'').toLowerCase()}">${esc(a.severity || 'P1')}</span>
        <div><strong>${esc(a.title)}</strong><span>${esc(a.detail)}</span></div>
      </li>`).join('')}</ul>`;
})();

/* Dual platform lanes */
(function(){
  const aThemes = (x.android?.themes || DATA.combined.primaryCounts || []).filter(t => t.id !== 'other').slice(0, 5);
  const iThemes = (DATA.iosThemes || []).filter(t => t.id !== 'other').slice(0, 5);
  const aMax = Math.max(...aThemes.map(t => t.count), 1);
  const iMax = Math.max(...iThemes.map(t => t.count), 1);
  const aBy = m.androidByScore || m.byScore || {};
  const iBy = m.iosByScore || {};
  const a1 = aBy[1] ?? aBy['1'] ?? 0;
  const a5 = aBy[5] ?? aBy['5'] ?? 0;
  const i1 = iBy[1] ?? iBy['1'] ?? 0;
  const i5 = iBy[5] ?? iBy['5'] ?? 0;
  document.getElementById('platformLanes').innerHTML = `
    <article class="lane android">
      <div class="lane-head">
        <div class="lane-title"><span class="lane-icon">A</span> Android · Play Store</div>
        <div class="lane-kicker">Public feed · 1★–5★</div>
      </div>
      <div class="lane-metrics">
        <div class="lane-metric"><div class="lm-label">All ratings</div><div class="lm-value">${(m.androidTotal||0).toLocaleString()}</div><div class="lm-sub">${(m.androidLowStar||0).toLocaleString()} issues · ${(m.androidHappy||0).toLocaleString()} happy</div></div>
        <div class="lane-metric"><div class="lm-label">1-star</div><div class="lm-value">${Number(a1).toLocaleString()}</div><div class="lm-sub">${((100*a1)/(m.androidTotal||1)).toFixed(0)}% of set</div></div>
        <div class="lane-metric"><div class="lm-label">5-star</div><div class="lm-value">${Number(a5).toLocaleString()}</div><div class="lm-sub">Score ${Number(m.appScore||0).toFixed(2)}</div></div>
      </div>
      <div class="lane-themes">
        ${aThemes.map(t => `
          <div class="mini-bar">
            <div class="name">${esc(shortTheme(t.name))}</div>
            <div class="val">${t.count}</div>
            <div class="track">${barSvg((100*t.count/aMax).toFixed(1), "android")}</div>
          </div>`).join('')}
      </div>
      <div class="lane-foot">
        <a class="lane-link" href="#android">Open Android section →</a>
        <span class="faint">v${esc(m.appVersion || '—')} · replies ~${x.android?.developerReplies?.withReplyPct ?? '—'}%</span>
      </div>
    </article>
    <article class="lane ios">
      <div class="lane-head">
        <div class="lane-title"><span class="lane-icon"></span> iOS · App Store</div>
        <div class="lane-kicker">Public API sample</div>
      </div>
      <div class="lane-metrics">
        <div class="lane-metric"><div class="lm-label">All ratings</div><div class="lm-value">${(m.iosTotal||0).toLocaleString()}</div><div class="lm-sub">${(m.iosLowStar||0).toLocaleString()} issues · ${(m.iosHappy||0).toLocaleString()} happy</div></div>
        <div class="lane-metric"><div class="lm-label">1-star</div><div class="lm-value">${Number(i1).toLocaleString()}</div><div class="lm-sub">${((100*i1)/(m.iosTotal||1)).toFixed(0)}% of set</div></div>
        <div class="lane-metric"><div class="lm-label">5-star</div><div class="lm-value">${Number(i5).toLocaleString()}</div><div class="lm-sub">Score ${m.iosScore != null ? Number(m.iosScore).toFixed(2) : '—'}</div></div>
      </div>
      <div class="lane-themes">
        ${iThemes.map(t => `
          <div class="mini-bar">
            <div class="name">${esc(shortTheme(t.name))}</div>
            <div class="val">${t.count}</div>
            <div class="track">${barSvg((100*t.count/iMax).toFixed(1), "ios")}</div>
          </div>`).join('')}
      </div>
      <div class="lane-foot">
        <a class="lane-link" href="#ios">Open iOS section →</a>
        <span class="faint">v${esc(m.iosVersion || '—')} · API capped ~500</span>
      </div>
    </article>`;
})();

/* Platform focus switcher */
(function(){
  const bar = document.getElementById('platformBar');
  function setPlat(plat, { syncExplorer = true, announce = true } = {}) {
    document.body.classList.remove('view-all','view-android','view-ios');
    document.body.classList.add('view-' + plat);
    bar.querySelectorAll('.plat-btn').forEach(b => b.classList.toggle('active', b.dataset.plat === plat));
    if (syncExplorer) {
      const pf = document.getElementById('platformFilter');
      if (pf) {
        pf.value = plat === 'all' ? 'all' : plat;
        explorerPage = 0;
        if (typeof renderExplorer === 'function') renderExplorer();
      }
    }
    if (announce) {
      toast(plat === 'all' ? 'Showing both platforms' : 'Focused on ' + (plat === 'ios' ? 'iOS' : 'Android'));
    }
  }
  bar.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-plat]'); if (!btn) return;
    setPlat(btn.dataset.plat);
  });
  document.getElementById('navLinks').addEventListener('click', (e) => {
    const a = e.target.closest('a[data-nav]'); if (!a) return;
    const nav = a.dataset.nav;
    if (nav === 'android') setPlat('android', { announce: false });
    else if (nav === 'ios') setPlat('ios', { announce: false });
    else if (nav === 'overview' || nav === 'compare') setPlat('all', { announce: false });
  });
  window.setPlatformFocus = setPlat;
})();

/* Sentiment: happy vs issues */
(function(){
  const s = DATA.sentiment || {};
  const happy = s.happy || {};
  const issues = s.issues || {};
  const mixed = s.mixed || {};
  const by = (s.byScore && s.byScore.combined) || m.byScore || {};
  document.getElementById('sentimentKpis').innerHTML = [
    { label: 'Happy (4★–5★)', value: Number(happy.count||0).toLocaleString(), sub: (happy.pctOfTotal||0) + '% of reviews · ' + (happy.scoreRange||'4★–5★'), cls: 'teal' },
    { label: 'Issues (1★–2★)', value: Number(issues.count||0).toLocaleString(), sub: (issues.pctOfTotal||0) + '% of reviews · fix-plan source', cls: 'danger' },
    { label: 'Mixed (3★)', value: Number(mixed.count||0).toLocaleString(), sub: (mixed.pctOfTotal||0) + '% · neither praise nor crisis', cls: 'accent' },
  ].map(x => `<div class="stat ${x.cls}"><div class="label">${esc(x.label)}</div><div class="value u-fs-17">${esc(x.value)}</div><div class="sub">${esc(x.sub)}</div></div>`).join('');

  const totalStars = [1,2,3,4,5].reduce((n, k) => n + Number(by[k] ?? by[String(k)] ?? 0), 0) || 1;
  document.getElementById('ratingMix').innerHTML = [1,2,3,4,5].map(star => {
    const n = Number(by[star] ?? by[String(star)] ?? 0);
    const pct = Math.max(0, Math.round(1000 * n / totalStars) / 10);
    return `<div class="rating-mix-row">
      <div class="rm-label">${star}★</div>
      <div class="rm-track">${barSvg(pct, "star-" + star)}</div>
      <div class="rm-val">${n.toLocaleString()}</div>
    </div>`;
  }).join('');

  const happyThemes = (happy.themes || DATA.combined.happyCounts || []).filter(t => t.id !== 'praise_other').slice(0, 8);
  const sadThemes = (issues.themes || DATA.combined.primaryCounts || []).filter(t => t.id !== 'other').slice(0, 8);
  const hMax = Math.max(...happyThemes.map(t => t.count), 1);
  const sMax = Math.max(...sadThemes.map(t => t.count), 1);
  document.getElementById('happyThemeBars').innerHTML = happyThemes.map(t => `
    <div class="bar-row">
      <div class="bar-label" title="${esc(t.name)}">${esc(shortTheme(t.name))}</div>
      <div class="bar-track">${barSvg((100*t.count/hMax).toFixed(1), "happy")}</div>
      <div class="bar-val">${Number(t.count).toLocaleString()}</div>
    </div>`).join('') || '<p class="muted">No praise themes yet — fetch 4★/5★ reviews.</p>';
  document.getElementById('sadThemeBars').innerHTML = sadThemes.map(t => `
    <div class="bar-row">
      <div class="bar-label" title="${esc(t.name)}">${esc(shortTheme(t.name))}</div>
      <div class="bar-track">${barSvg((100*t.count/sMax).toFixed(1), "danger")}</div>
      <div class="bar-val">${Number(t.count).toLocaleString()}</div>
    </div>`).join('') || '<p class="muted">No issue themes.</p>';

  const wordSlice = 16;
  document.getElementById('happyWordCloud').innerHTML = (happy.words || DATA.happyWords || []).slice(0, wordSlice).map(w =>
    `<span class="word happy"><b>${esc(w.word)}</b> · ${w.count}</span>`
  ).join('') || '<p class="muted">No happy terms.</p>';
  document.getElementById('sadWordCloud').innerHTML = (issues.words || DATA.words || []).slice(0, wordSlice).map(w =>
    `<span class="word sad"><b>${esc(w.word)}</b> · ${w.count}</span>`
  ).join('') || '<p class="muted">No issue terms.</p>';

  const quoteSlice = 5;
  document.getElementById('happyEvidence').innerHTML = (happy.evidence || []).slice(0, quoteSlice).map(q =>
    `<div class="quote">${STAR(q.score)} <span class="faint">${esc(q.date)}</span><br>${esc(q.text)}</div>`
  ).join('') || '<p class="muted">No happy evidence quotes yet.</p>';
  document.getElementById('sadEvidence').innerHTML = (issues.evidence || []).slice(0, quoteSlice).map(q =>
    `<div class="quote">${STAR(q.score)} <span class="faint">${esc(q.date)}</span><br>${esc(q.text)}</div>`
  ).join('') || '<p class="muted">No issue evidence quotes.</p>';
})();

/* Android KPIs + enrich */
document.getElementById('androidKpis').innerHTML = [
  { label: 'Android reviews', value: (m.androidTotal||0).toLocaleString(), sub: '1★–5★ with text', cls: 'android' },
  { label: 'Issues (1★–2★)', value: (m.androidLowStar||0).toLocaleString(), sub: (m.slowPct||0) + '% mention slow/loading', cls: 'danger' },
  { label: 'Happy (4★–5★)', value: (m.androidHappy||0).toLocaleString(), sub: 'Praise themes below', cls: 'teal' },
  { label: "Primary: crash / won't open", value: (DATA.issueDetails.find(i=>i.id==='crash_stability')?.pctPrimary||0) + '%', sub: 'Of issue set', cls: 'accent' },
].map(s => `<div class="stat ${s.cls}"><div class="label">${esc(s.label)}</div><div class="value u-fs-17">${esc(s.value)}</div><div class="sub">${esc(s.sub)}</div></div>`).join('');

(function(){
  const by = m.androidByScore || m.byScore || {};
  document.getElementById('androidRatingCompare').innerHTML = `
    <div class="rating-strip">
      ${[1,2,3,4,5].map(star => {
        const n = Number(by[star] ?? by[String(star)] ?? 0);
        return `<div class="rating-tile star-${star}">
          <div class="rt-label">${star}★</div>
          <div class="rt-num">${n.toLocaleString()}</div>
        </div>`;
      }).join('')}
    </div>`;
})();

(function(){
  const weeks = DATA.combined.weeklyVolume || [];
  const byWeek = {};
  for (let s = 1; s <= 5; s++) {
    byWeek[s] = Object.fromEntries((DATA.byRating?.[s]?.weeklyVolume || DATA.byRating?.[String(s)]?.weeklyVolume || []).map(w => [w.weekStart, w.count]));
  }
  const markers = DATA.versionMarkers || [];
  const byWeekMarker = {};
  markers.forEach(mk => {
    if (!mk.weekStart) return;
    (byWeekMarker[mk.weekStart] ||= []).push(mk.label || ('v' + mk.version));
  });
  const max = Math.max(...weeks.map(w => w.count), 1);
  document.getElementById('weekChart').innerHTML = weeks.map(w => {
    const counts = [1,2,3,4,5].map(s => byWeek[s][w.weekStart] || 0);
    const heights = counts.map(c => Math.max(c ? 3 : 0, Math.round((c / max) * 110)));
    const tip = counts.map((c,i) => `${c}×${i+1}★`).join(', ');
    const gap = 7;
    const rects = heights.map((h,i) => `<rect class="s${i+1}" x="${2+i*gap}" y="${120-h}" width="5" height="${h}"></rect>`).join('');
    const marks = byWeekMarker[w.weekStart] || [];
    const markCls = marks.length ? ' has-marker' : '';
    const markLabel = marks.slice(0, 2).join(', ');
    const titleExtra = marks.length ? ` · first seen ${marks.join(', ')}` : '';
    return `<div class="week-col${markCls}" data-marker="${esc(markLabel)}" title="${w.weekStart}: ${tip}${titleExtra}">
      <div class="week-stack">
        <svg class="week-svg" viewBox="0 0 40 120" preserveAspectRatio="none" aria-hidden="true">${rects}</svg>
      </div>
      <div class="week-label">${w.weekStart.slice(5)}</div>
    </div>`;
  }).join('');
  const legend = document.getElementById('versionMarkerLegend');
  if (legend) {
    legend.textContent = markers.length
      ? ('Version first-seen markers: ' + markers.map(mk => `${mk.label} (${mk.firstSeen})`).join(' · '))
      : '';
  }
})();

(function(){
  const rows = (DATA.combined.primaryCounts || []).filter(c => c.id !== 'other').slice(0, 8);
  const max = Math.max(...rows.map(r => r.count), 1);
  document.getElementById('themeBars').innerHTML = rows.map(r => `
    <div class="bar-row">
      <div class="bar-label" title="${esc(r.name)}">${esc(shortTheme(r.name))}</div>
      <div class="bar-track">${barSvg((100*r.count/max).toFixed(1), "android")}</div>
      <div class="bar-val">${r.count}</div>
    </div>`).join('');
})();

document.getElementById('wordCloud').innerHTML = (DATA.words||[]).slice(0, 36).map(w =>
  `<span class="word"><b>${esc(w.word)}</b> · ${w.count}</span>`
).join('');

(function(){
  const lb = DATA.lengthBuckets.all;
  const total = lb.short + lb.medium + lb.long;
  const versions = DATA.versions.slice(0, 6);
  document.getElementById('auxStats').innerHTML = `
    <div class="bars u-mb-16">
      ${[['Short (<80 chars)', lb.short],['Medium (80–249)', lb.medium],['Long (250+)', lb.long]].map(([label, n]) => `
        <div class="bar-row">
          <div class="bar-label">${label}</div>
          <div class="bar-track"><svg class="bar-svg" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><rect class="android" x="0" y="0" width="${(100*n/total).toFixed(1)}" height="10"></rect></svg></div>
          <div class="bar-val">${n}</div>
        </div>`).join('')}
    </div>
    <div class="faint u-mb-8">Top reported Android app versions</div>
    <div class="bars">
      ${versions.map(v => `
        <div class="bar-row">
          <div class="bar-label">${esc(v.version)}</div>
          <div class="bar-track"><svg class="bar-svg" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><rect class="android" x="0" y="0" width="${(100*v.count/(m.androidTotal||1)).toFixed(1)}" height="10"></rect></svg></div>
          <div class="bar-val">${v.count}</div>
        </div>`).join('')}
    </div>`;
})();

(function(){
  const dr = x.android?.developerReplies || {};
  const vers = (x.android?.versions || DATA.versions || []).slice(0, 5);
  const pc = x.playConsole || {};
  document.getElementById('androidEnrich').innerHTML = `
    <p class="muted u-mt-0">Public Play already includes developer replies (<strong class="u-color-android">${dr.withReplyPct ?? '—'}%</strong>) and app version. Device model / OS still need Console.</p>
    <div class="faint u-my-8-12">Generic template reply rate: <strong class="u-color-text">${dr.genericTemplatePct ?? '—'}%</strong></div>
    <div class="bars">${vers.map(v => `
      <div class="bar-row">
        <div class="bar-label">v${esc(v.version)}</div>
        <div class="bar-track"><svg class="bar-svg" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><rect class="android" x="0" y="0" width="${v.pct || (100*v.count/(m.androidTotal||1)).toFixed(1)}" height="10"></rect></svg></div>
        <div class="bar-val">${v.count}</div>
      </div>`).join('')}</div>
    ${(dr.sampleReplies||[]).slice(0,2).map(s => `<div class="quote">${STAR(s.score)} <span class="faint">${esc(s.date)}</span><br><strong class="u-color-text">Review:</strong> ${esc(s.review)}<br><strong class="u-color-android">Reply:</strong> ${esc(s.reply)}</div>`).join('')}
  `;
  document.getElementById('playConsoleStatus').innerHTML = pc.available
    ? `<p class="muted">Play Console connected.</p>`
    : `<p class="muted u-mt-0"><strong class="u-color-accent">Play Console not connected.</strong> Bind <span class="mono">GOOGLE_PLAY_SERVICE_ACCOUNT_JSON</span> for device/OS export — see PLAY-CONSOLE.md.</p>`;
})();

/* iOS section */
document.getElementById('iosKpis').innerHTML = [
  { label: 'iOS reviews', value: (m.iosTotal||0).toLocaleString(), sub: 'Public API · 1★–5★', cls: 'ios' },
  { label: 'Issues (1★–2★)', value: (m.iosLowStar||0).toLocaleString(), sub: Number(m.iosByScore?.[1]||0).toLocaleString() + ' are 1★', cls: 'danger' },
  { label: 'Happy (4★–5★)', value: (m.iosHappy||0).toLocaleString(), sub: 'Praise sample', cls: 'teal' },
  { label: 'Store score', value: m.iosScore != null ? Number(m.iosScore).toFixed(2) : '—', sub: 'App version ' + (m.iosVersion || '—'), cls: 'accent' },
].map(s => `<div class="stat ${s.cls}"><div class="label">${esc(s.label)}</div><div class="value u-fs-155">${esc(s.value)}</div><div class="sub">${esc(s.sub)}</div></div>`).join('');

(function(){
  const rows = (DATA.iosThemes || []).filter(t => t.id !== 'other').slice(0, 8);
  const max = Math.max(...rows.map(r => r.count), 1);
  document.getElementById('iosThemeBars').innerHTML = rows.map(r => `
    <div class="bar-row">
      <div class="bar-label" title="${esc(r.name)}">${esc(shortTheme(r.name))}</div>
      <div class="bar-track">${barSvg((100*r.count/max).toFixed(1), "ios")}</div>
      <div class="bar-val">${r.count}</div>
    </div>`).join('') || '<p class="muted">No iOS themes.</p>';
  document.getElementById('iosApiNote').textContent = m.iosApiNote || x.ios?.apiNote || '';
})();

document.getElementById('iosWordCloud').innerHTML = (DATA.iosWords||[]).slice(0, 24).map(w =>
  `<span class="word"><b>${esc(w.word)}</b> · ${w.count}</span>`
).join('') || '<p class="muted">No iOS terms.</p>';

(function(){
  const vers = DATA.iosVersions || [];
  const max = Math.max(...vers.map(v => v.count), 1);
  document.getElementById('iosVersionBars').innerHTML = `<div class="faint u-mb-8">Top iOS app versions in reviews</div>` +
    vers.slice(0,6).map(v => `
      <div class="bar-row">
        <div class="bar-label">v${esc(v.version)}</div>
        <div class="bar-track"><svg class="bar-svg" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><rect class="ios" x="0" y="0" width="${(100*v.count/max).toFixed(1)}" height="10"></rect></svg></div>
        <div class="bar-val">${v.count}</div>
      </div>`).join('');
})();

document.getElementById('iosSamples').innerHTML = iosReviews
  .filter(r => (r.score === 1 || r.score === 2) && (r.text||'').length > 30)
  .sort((a,b) => (b.text||'').length - (a.text||'').length)
  .slice(0, 14)
  .map(s => `
    <div class="review">
      <div class="review-top">
        ${PLAT('ios')}
        ${STAR(s.score)}
        <span class="faint">${esc(s.date)}</span>
        <span class="faint">v${esc(s.version || '—')}</span>
        <span class="badge neutral">${esc(shortTheme(s.primaryName))}</span>
      </div>
      ${s.title ? `<div class="u-fw-700 u-mb-4">${esc(s.title)}</div>` : ''}
      <p class="review-text">${esc(s.text)}</p>
    </div>`).join('') || '<p class="muted">No iOS samples.</p>';

/* Compare */
document.getElementById('compareKpis').innerHTML = [
  { label: 'Android comments', value: (m.androidTotal||0).toLocaleString(), sub: 'Play public feed', cls: 'android' },
  { label: 'iOS comments', value: (m.iosTotal||0).toLocaleString(), sub: 'App Store public API', cls: 'ios' },
  { label: 'Shared P0 themes', value: 'Login · Crash · Network', sub: 'Appear on both platforms', cls: 'accent' },
].map(s => `<div class="stat ${s.cls}"><div class="label">${esc(s.label)}</div><div class="value u-fs-145">${esc(s.value)}</div><div class="sub">${esc(s.sub)}</div></div>`).join('');

(function(){
  const aMap = Object.fromEntries((DATA.combined.primaryCounts || []).map(t => [t.id, t]));
  const iMap = Object.fromEntries((DATA.iosThemes || []).map(t => [t.id, t]));
  const ids = [...new Set([
    ...Object.keys(aMap).filter(id => id !== 'other'),
    ...Object.keys(iMap).filter(id => id !== 'other'),
  ])].slice(0, 8);
  const aMax = Math.max(...ids.map(id => aMap[id]?.count || 0), 1);
  const iMax = Math.max(...ids.map(id => iMap[id]?.count || 0), 1);
  document.getElementById('compareThemes').innerHTML = ids.map(id => {
    const name = aMap[id]?.name || iMap[id]?.name || id;
    const ac = aMap[id]?.count || 0;
    const ic = iMap[id]?.count || 0;
    return `<div class="compare-theme">
      <div class="theme-name">${esc(shortTheme(name))}</div>
      <div class="side-bar">
        <div class="track"><svg class="bar-svg" viewBox="0 0 100 10" preserveAspectRatio="none"><rect class="android" x="0" y="0" width="${(100*ac/aMax).toFixed(1)}" height="10"></rect></svg></div>
        <div class="n u-color-android">${ac}</div>
      </div>
      <div class="side-bar">
        <div class="track"><svg class="bar-svg" viewBox="0 0 100 10" preserveAspectRatio="none"><rect class="ios" x="0" y="0" width="${(100*ic/iMax).toFixed(1)}" height="10"></rect></svg></div>
        <div class="n u-color-ios">${ic}</div>
      </div>
    </div>`;
  }).join('');
})();

document.getElementById('insightGrid').innerHTML = DATA.insights.map((ins, i) => `
  <div class="insight">
    <div class="n">0${i+1}</div>
    <h4>${esc(ins.title)}</h4>
    <p>${esc(ins.body)}</p>
  </div>`).join('');

/* Android issues */
const PAGE = 25;
const issueState = {};
let severityFilter = 'all';
document.getElementById('severityChips').innerHTML = ['all','P0','P1','P2'].map(v =>
  `<button type="button" class="chip-btn ${v==='all'?'active':''}" data-sev="${v}">${v==='all'?'All priorities':v}</button>`
).join('');
document.getElementById('severityChips').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-sev]'); if (!btn) return;
  severityFilter = btn.dataset.sev;
  document.querySelectorAll('#severityChips .chip-btn').forEach(b => b.classList.toggle('active', b.dataset.sev === severityFilter));
  renderIssues();
});

function renderIssues() {
  const list = DATA.issueDetails.filter(i => severityFilter === 'all' || i.severity === severityFilter);
  document.getElementById('issueList').innerHTML = list.map(issue => {
    const open = issueState[issue.id]?.open ? 'open' : '';
    const shown = issueState[issue.id]?.shown || PAGE;
    const slice = issue.reviews.slice(0, shown);
    const remaining = issue.reviews.length - slice.length;
    return `
    <article class="issue ${open}" id="issue-${issue.id}" data-id="${issue.id}">
      <div class="sev-bar ${issue.severity}"><i></i></div>
      <div class="issue-head" data-toggle="${issue.id}">
        <div>
          <h3 class="issue-title">${esc(issue.name)}</h3>
          <p class="issue-summary">${esc(issue.summary)}</p>
          <div class="issue-meta">
            <span class="badge ${issue.severity}">${issue.severity}</span>
            <span class="badge android">Android ${issue.androidCount ?? '—'}</span>
            <span class="badge ios">iOS ${issue.iosCount ?? '—'}</span>
            <span class="badge neutral">Owner: ${esc(issue.ownerHint)}</span>
            <span class="badge neutral">Impact ${issue.impact ?? '—'}</span>
            <span class="badge neutral">1★ ${issue.oneStar}</span>
            <span class="badge neutral">2★ ${issue.twoStar}</span>
          </div>
        </div>
        <div class="u-flex-start">
          <div class="issue-stats">
            <div class="big">${issue.primaryCount}</div>
            <div class="faint">${issue.pctPrimary}% primary</div>
          </div>
          <div class="chev">▾</div>
        </div>
      </div>
      <div class="issue-body">
        <div class="faint u-p-12-0-4">Primary-tagged comments (${issue.reviews.length})</div>
        ${slice.map(r => `
          <div class="review">
            <div class="review-top">
              ${PLAT(r.platform || 'android')}
              ${STAR(r.score)}
              <span class="faint">${esc(r.date)}</span>
              <span class="faint">${esc(r.userName)}</span>
              <span class="faint">Helpful ${r.thumbsUp}</span>
              <span class="faint">v${esc(r.version || '—')}</span>
            </div>
            <p class="review-text">${esc(r.text)}</p>
          </div>`).join('') || '<p class="muted">No reviews.</p>'}
        <div class="detail-cols">
          <div class="detail-box"><h4>Likely root causes</h4><ul>${(issue.rootCauses||[]).map(x=>`<li>${esc(x)}</li>`).join('') || '<li>TBD</li>'}</ul></div>
          <div class="detail-box"><h4>How to verify / repro</h4><ul>${(issue.howToVerify||[]).map(x=>`<li>${esc(x)}</li>`).join('') || '<li>TBD</li>'}</ul></div>
          <div class="detail-box"><h4>Done when</h4><ul>${(issue.doneWhen||[]).map(x=>`<li>${esc(x)}</li>`).join('') || '<li>TBD</li>'}</ul></div>
          <div class="detail-box"><h4>Telemetry</h4><ul>${(issue.telemetry||[]).map(x=>`<li><span class="mono">${esc(x)}</span></li>`).join('') || '<li>TBD</li>'}</ul></div>
        </div>
        <div class="detail-box u-mt-12">
          <h4>Top customer evidence</h4>
          ${(issue.evidence||[]).map(q => `<div class="quote">${STAR(q.score)} <span class="faint">${esc(q.date)} · helpful ${q.thumbsUp}</span><br>${esc(q.text)}</div>`).join('') || '<p class="muted">No evidence.</p>'}
        </div>
        ${remaining > 0 ? `<button class="show-more" type="button" data-more="${issue.id}">Show ${Math.min(PAGE, remaining)} more (${remaining} left)</button>` : ''}
      </div>
    </article>`;
  }).join('');
}
document.getElementById('issueList').addEventListener('click', (e) => {
  const toggle = e.target.closest('[data-toggle]');
  if (toggle) {
    const id = toggle.getAttribute('data-toggle');
    issueState[id] = issueState[id] || { open: false, shown: PAGE };
    issueState[id].open = !issueState[id].open;
    renderIssues();
    return;
  }
  const more = e.target.closest('[data-more]');
  if (more) {
    const id = more.getAttribute('data-more');
    issueState[id] = issueState[id] || { open: true, shown: PAGE };
    issueState[id].shown += PAGE;
    issueState[id].open = true;
    renderIssues();
  }
});
document.getElementById('expandAll').addEventListener('click', () => {
  DATA.issueDetails.forEach(i => { issueState[i.id] = { open: true, shown: issueState[i.id]?.shown || PAGE }; });
  renderIssues(); toast('Expanded all issues');
});
document.getElementById('collapseAll').addEventListener('click', () => {
  DATA.issueDetails.forEach(i => { issueState[i.id] = { open: false, shown: issueState[i.id]?.shown || PAGE }; });
  renderIssues();
});
renderIssues();

/* Playbook + fix list */
document.getElementById('playbookList').innerHTML = DATA.fixPlan.map(f => `
  <article class="playbook-card" id="${esc(f.id)}">
    <div class="issue-meta u-mb-8">
      <span class="badge ${f.priority}">${f.priority}</span>
      <span class="badge neutral">Impact ${f.impact ?? '—'}</span>
      <span class="badge android">Android ${f.androidCount ?? f.reviews}</span>
      <span class="badge ios">iOS ${f.iosCount ?? 0}</span>
      <span class="badge neutral">${esc(f.theme)}</span>
      <span class="badge neutral">${f.reviews} primary reviews</span>
      <a class="badge neutral" href="#issue-${esc(f.issueId||'')}">Issue detail</a>
    </div>
    <h3>${esc(f.title)}</h3>
    <div class="detail-cols">
      <div class="detail-box"><h4>Root causes</h4><ul>${(f.rootCauses||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
      <div class="detail-box"><h4>How to verify</h4><ul>${(f.howToVerify||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
    </div>
    <table class="table-plain">
      <thead><tr><th>Owner</th><th>Fix action</th><th>Done when</th></tr></thead>
      <tbody>${f.actions.map(a => `<tr>
        <td>${esc(a[0])}</td>
        <td>${esc(a[1])}</td>
        <td>${esc(a[2]||'')}</td>
      </tr>`).join('')}</tbody>
    </table>
    <div class="detail-box u-mt-12">
      <h4>Telemetry</h4>
      <div>${(f.telemetry||[]).map(t => `<span class="chip u-chip-gap"><span class="mono">${esc(t)}</span></span>`).join('')}</div>
    </div>
    <div class="detail-box u-mt-12">
      <h4>Customer evidence</h4>
      ${(f.evidence||[]).slice(0,4).map(q => `<div class="quote">${STAR(q.score)} <span class="faint">${esc(q.date)}</span><br>${esc(q.text)}</div>`).join('')}
    </div>
  </article>`).join('');

document.getElementById('fixList').innerHTML = DATA.fixPlan.map(f => `
  <div class="fix">
    <div class="issue-meta u-mb-8">
      <span class="badge ${f.priority}">${f.priority}</span>
      <span class="badge neutral">Impact ${f.impact ?? '—'}</span>
      <span class="badge android">Android ${f.androidCount ?? f.reviews}</span>
      <span class="badge ios">iOS ${f.iosCount ?? 0}</span>
      <span class="badge neutral">${esc(f.theme)}</span>
      <a class="badge neutral" href="#${esc(f.id)}">Playbook</a>
    </div>
    <h3>${esc(f.title)}</h3>
    <table>
      <thead><tr><th>Owner</th><th>Action</th><th>Done when</th></tr></thead>
      <tbody>${f.actions.map(a => `<tr><td>${esc(a[0])}</td><td>${esc(a[1])}</td><td>${esc(a[2]||'')}</td></tr>`).join('')}</tbody>
    </table>
  </div>`).join('');

/* Explorer — server-side /api/reviews + deep-links + presets */
const PRESET_KEY = 'hdfc-explorer-presets';
const themeSelect = document.getElementById('themeFilter');
const versionSelect = document.getElementById('versionFilter');
let explorerOffset = 0;
const EX_PAGE = 100;
let explorerTotal = 0;
let explorerRows = [];
let explorerQ = '';
let explorerTimer = null;
let facetsReady = false;

function explorerState() {
  return {
    q: document.getElementById('q').value.trim(),
    platform: document.getElementById('platformFilter').value,
    score: document.getElementById('scoreFilter').value,
    theme: document.getElementById('themeFilter').value,
    version: document.getElementById('versionFilter').value,
    sort: document.getElementById('sortFilter').value,
  };
}
function applyExplorerState(st) {
  if (!st) return;
  if (st.q != null) document.getElementById('q').value = st.q;
  if (st.platform) document.getElementById('platformFilter').value = st.platform;
  if (st.score) document.getElementById('scoreFilter').value = st.score;
  if (st.theme) document.getElementById('themeFilter').value = st.theme;
  if (st.version) document.getElementById('versionFilter').value = st.version;
  if (st.sort) document.getElementById('sortFilter').value = st.sort;
}
function syncExplorerDeepLink() {
  const st = explorerState();
  const p = new URLSearchParams(location.search);
  ['q','platform','score','theme','version','sort'].forEach(k => {
    const v = st[k];
    if (!v || v === 'all' || (k === 'sort' && v === 'date-desc')) p.delete(k);
    else p.set(k, v);
  });
  const qs = p.toString();
  const path = (window.__BASE_PATH__ || '') + '/';
  const hash = location.hash || '';
  history.replaceState(null, '', qs ? `${path}?${qs}${hash}` : `${path}${hash}`);
}
function loadPresets() {
  try { return JSON.parse(localStorage.getItem(PRESET_KEY) || '[]'); } catch { return []; }
}
function savePresets(list) {
  localStorage.setItem(PRESET_KEY, JSON.stringify(list.slice(0, 20)));
}
function refreshPresetSelect() {
  const sel = document.getElementById('presetSelect');
  if (!sel) return;
  const list = loadPresets();
  sel.innerHTML = '<option value="">Presets…</option>' + list.map((p, i) =>
    `<option value="${i}">${esc(p.name)}</option>`
  ).join('');
}
function fillFacetSelects(facets) {
  if (!facets || facetsReady) return;
  const themes = facets.themes || [];
  themes.forEach(t => {
    const opt = document.createElement('option');
    opt.value = t.id; opt.textContent = t.name || t.id;
    themeSelect.appendChild(opt);
  });
  (facets.versions || []).slice(0, 40).forEach(v => {
    const opt = document.createElement('option');
    opt.value = v; opt.textContent = 'v' + v;
    versionSelect.appendChild(opt);
  });
  const opt = document.createElement('option');
  opt.value = '__none__'; opt.textContent = 'Missing version';
  versionSelect.appendChild(opt);
  facetsReady = true;
  // re-apply deep-link theme/version now that options exist
  const params = new URLSearchParams(location.search);
  if (params.get('theme')) themeSelect.value = params.get('theme');
  if (params.get('version')) versionSelect.value = params.get('version');
}
function highlight(text, q) {
  const safe = esc(text);
  if (!q) return safe;
  const re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
  return safe.replace(re, '<mark>$1</mark>');
}
async function fetchExplorer({ append = false } = {}) {
  const st = explorerState();
  explorerQ = st.q.toLowerCase();
  if (!append) explorerOffset = 0;
  const params = new URLSearchParams({
    q: st.q,
    platform: st.platform,
    score: st.score,
    theme: st.theme,
    version: st.version,
    sort: st.sort,
    limit: String(EX_PAGE),
    offset: String(explorerOffset),
  });
  const url = (window.__BASE_PATH__ || '') + '/api/reviews?' + params.toString();
  const res = await fetch(url, { credentials: 'same-origin' });
  if (!res.ok) throw new Error('reviews ' + res.status);
  const payload = await res.json();
  fillFacetSelects(payload.facets);
  explorerTotal = payload.total || 0;
  const batch = payload.reviews || [];
  explorerRows = append ? explorerRows.concat(batch) : batch;
  const aN = explorerRows.filter(r => r.platform === 'android').length;
  const iN = explorerRows.filter(r => r.platform === 'ios').length;
  document.getElementById('explorerCount').textContent =
    `Showing ${explorerRows.length.toLocaleString()} of ${explorerTotal.toLocaleString()} matching · Android ${aN.toLocaleString()} · iOS ${iN.toLocaleString()} (server search)`;
  document.getElementById('explorerBody').innerHTML = explorerRows.map(r => `
    <tr>
      <td>${PLAT(r.platform)}</td>
      <td>${esc(r.date)}</td>
      <td>${STAR(r.score)}</td>
      <td>${esc(shortTheme(r.primaryName))}</td>
      <td>${esc(r.userName)}</td>
      <td>${r.thumbsUp || '—'}</td>
      <td>${esc(r.version || '—')}</td>
      <td class="faint">${esc(r.device || r.deviceModel || '—')}</td>
      <td class="text-cell">${r.title ? `<strong>${highlight(r.title, explorerQ)}</strong><br>` : ''}${highlight(r.text, explorerQ)}</td>
    </tr>`).join('');
  let moreBtn = document.getElementById('exMore');
  if (explorerRows.length < explorerTotal) {
    if (!moreBtn) {
      moreBtn = document.createElement('button');
      moreBtn.id = 'exMore'; moreBtn.className = 'show-more'; moreBtn.type = 'button';
      document.getElementById('explorer').appendChild(moreBtn);
      moreBtn.addEventListener('click', () => {
        explorerOffset = explorerRows.length;
        fetchExplorer({ append: true }).catch(err => toast(String(err)));
      });
    }
    moreBtn.classList.remove('u-hidden');
    moreBtn.textContent = `Load more (${(explorerTotal - explorerRows.length).toLocaleString()} remaining)`;
  } else if (moreBtn) moreBtn.classList.add('u-hidden');
  syncExplorerDeepLink();
}
function scheduleExplorer() {
  clearTimeout(explorerTimer);
  explorerTimer = setTimeout(() => {
    fetchExplorer().catch(err => {
      console.error(err);
      document.getElementById('explorerCount').textContent = 'Search failed — ' + err;
    });
  }, 200);
}

// Deep-link bootstrap from ?q=&theme=&version=…
{
  const params = new URLSearchParams(location.search);
  applyExplorerState({
    q: params.get('q') || '',
    platform: params.get('platform') || 'all',
    score: params.get('score') || 'all',
    theme: params.get('theme') || 'all',
    version: params.get('version') || 'all',
    sort: params.get('sort') || 'date-desc',
  });
}
refreshPresetSelect();
['q','platformFilter','scoreFilter','themeFilter','versionFilter','sortFilter'].forEach(id => {
  document.getElementById(id).addEventListener('input', scheduleExplorer);
  document.getElementById(id).addEventListener('change', scheduleExplorer);
});
document.getElementById('savePreset')?.addEventListener('click', () => {
  const name = prompt('Preset name');
  if (!name) return;
  const list = loadPresets();
  list.unshift({ name: name.trim(), ...explorerState() });
  savePresets(list);
  refreshPresetSelect();
  toast('Preset saved');
});
document.getElementById('presetSelect')?.addEventListener('change', (e) => {
  const list = loadPresets();
  const item = list[Number(e.target.value)];
  if (!item) return;
  applyExplorerState(item);
  scheduleExplorer();
});
document.getElementById('copyDeepLink')?.addEventListener('click', async () => {
  syncExplorerDeepLink();
  try {
    await navigator.clipboard.writeText(location.href);
    toast('Deep link copied');
  } catch {
    toast(location.href);
  }
});
scheduleExplorer();

document.getElementById('exportCsv').addEventListener('click', async () => {
  const st = explorerState();
  const params = new URLSearchParams({
    q: st.q, platform: st.platform, score: st.score, theme: st.theme,
    version: st.version, sort: st.sort, limit: '500', offset: '0',
  });
  const url = (window.__BASE_PATH__ || '') + '/api/reviews?' + params.toString();
  try {
    const res = await fetch(url, { credentials: 'same-origin' });
    const payload = await res.json();
    const rows = payload.reviews || [];
    const escCsv = (s) => '"' + String(s ?? '').replace(/"/g, '""') + '"';
    const lines = [['platform','score','date','theme','userName','thumbsUp','version','device','title','text'].join(',')].concat(
      rows.map(r => [r.platform, r.score, r.date, r.primaryName, r.userName, r.thumbsUp, r.version, r.device || r.deviceModel || '', r.title, r.text].map(escCsv).join(','))
    );
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'hdfc-filtered-reviews.csv';
    a.click();
    URL.revokeObjectURL(a.href);
    toast('Exported ' + rows.length.toLocaleString() + ' comments');
  } catch (err) {
    toast('Export failed: ' + err);
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === '/' && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)) {
    e.preventDefault();
    document.getElementById('q').focus();
  }
});

const sections = ['overview','pulse','sentiment','playbook','android','ios','compare','versions','explorer'];
const navLinks = [...document.querySelectorAll('#navLinks a')];
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const id = entry.target.id;
    navLinks.forEach(a => a.classList.toggle('active', a.dataset.nav === id));
  });
}, { rootMargin: '-30% 0px -55% 0px', threshold: 0.01 });
sections.forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });


/* Time range filter — navigates with ?range= so the Go host can inject filtered data */
(function initRangeBar(){
  const params = new URLSearchParams(location.search);
  let range = params.get('range') || (DATA.meta && DATA.meta.range) || 'all';
  const month = params.get('month') || '';
  const bar = document.getElementById('rangeBar');
  if (!bar) return;
  bar.querySelectorAll('.range-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.range === range);
    btn.addEventListener('click', () => {
      const p = new URLSearchParams(location.search);
      p.set('range', btn.dataset.range);
      if (btn.dataset.range !== 'monthwise') p.delete('month');
      const base = (window.__BASE_PATH__ || '') + '/';
      location.href = base + '?' + p.toString();
    });
  });
  const sel = document.getElementById('monthSelect');
  if (sel && Array.isArray(DATA.months)) {
    if (range === 'monthwise') {
      sel.hidden = false;
      const cur = sel.value;
      sel.innerHTML = '<option value="">All months</option>' + DATA.months.map(m =>
        `<option value="${esc(m.month)}">${esc(m.month)} (${Number(m.count||0).toLocaleString()})</option>`
      ).join('');
      if (month) sel.value = month;
      sel.addEventListener('change', () => {
        const p = new URLSearchParams(location.search);
        p.set('range', 'monthwise');
        if (sel.value) p.set('month', sel.value); else p.delete('month');
        const base = (window.__BASE_PATH__ || '') + '/';
        location.href = base + '?' + p.toString();
      });
    }
  }
  const eyebrow = document.querySelector('.hero .eyebrow');
  if (eyebrow && DATA.meta && DATA.meta.rangeLabel) {
    eyebrow.textContent = `Android Play · iOS App Store · 1★–5★ · ${DATA.meta.rangeLabel}`;
  }
})();

document.getElementById('footerNote').innerHTML =
  `Android Play + iOS App Store public 1★–5★ (${m.days||200}d). Happy = 4★/5★ praise · Issues = 1★/2★ fix plan. Generated ${esc(m.generatedLabel)}. Play Console device export optional via PLAY-CONSOLE.md.`;


})().catch(function (err) { console.error(err); });
