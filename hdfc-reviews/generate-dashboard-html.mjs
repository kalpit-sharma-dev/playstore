import fs from 'fs';

const data = fs.readFileSync('./dashboard-data.json', 'utf8');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>HDFC Bank App — Low-Star Review Intelligence</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet" />
<style>
:root {
  --bg: #071018;
  --bg2: #0c1a24;
  --surface: #122230;
  --surface2: #183042;
  --stroke: rgba(186, 216, 230, 0.14);
  --text: #e8f2f7;
  --muted: #8fa8b8;
  --faint: #5f7788;
  --accent: #f4b861;
  --accent2: #3ecfbf;
  --danger: #ff6b6b;
  --warn: #f4b861;
  --info: #5eb8ff;
  --one: #ff6b6b;
  --two: #f4b861;
  --radius: 18px;
  --shadow: 0 0 0 1px var(--stroke);
  --font-display: "Syne", sans-serif;
  --font-body: "Manrope", sans-serif;
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  font-family: var(--font-body);
  color: var(--text);
  background:
    radial-gradient(1200px 600px at 10% -10%, rgba(62, 207, 191, 0.16), transparent 55%),
    radial-gradient(900px 500px at 95% 5%, rgba(244, 184, 97, 0.14), transparent 50%),
    linear-gradient(180deg, var(--bg) 0%, var(--bg2) 40%, #08141c 100%);
  min-height: 100vh;
}
body::before {
  content: "";
  position: fixed;
  inset: 0;
  pointer-events: none;
  opacity: 0.35;
  background-image:
    linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: radial-gradient(ellipse at center, black 20%, transparent 75%);
  z-index: 0;
}
a { color: var(--accent2); text-decoration: none; }
a:hover { text-decoration: underline; }
.wrap { position: relative; z-index: 1; max-width: 1180px; margin: 0 auto; padding: 28px 20px 80px; }

/* NAV */
.topnav {
  display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between;
  margin-bottom: 28px; padding: 12px 14px; border: 1px solid var(--stroke);
  border-radius: 999px; background: rgba(12, 26, 36, 0.72); backdrop-filter: blur(10px);
  position: sticky; top: 12px; z-index: 20;
}
.brand-pill { display: flex; align-items: center; gap: 10px; font-family: var(--font-display); font-weight: 700; letter-spacing: -0.02em; }
.brand-mark {
  width: 32px; height: 32px; border-radius: 10px;
  background: linear-gradient(135deg, var(--accent), #ff7a59 45%, var(--accent2));
  display: grid; place-items: center; font-size: 13px; font-weight: 800; color: #071018;
}
.nav-links { display: flex; flex-wrap: wrap; gap: 6px; }
.nav-links a {
  color: var(--muted); font-size: 13px; font-weight: 600; padding: 8px 12px; border-radius: 999px;
  text-decoration: none; transition: color .2s, background .2s;
}
.nav-links a:hover { color: var(--text); background: rgba(255,255,255,0.06); }

/* HERO */
.hero { margin: 18px 0 34px; animation: rise .7s ease both; }
.eyebrow {
  display: inline-flex; align-items: center; gap: 8px;
  color: var(--accent2); font-size: 12px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase;
}
.hero h1 {
  font-family: var(--font-display); font-weight: 800; letter-spacing: -0.04em;
  font-size: clamp(2rem, 5vw, 3.4rem); line-height: 1.05; margin: 12px 0 14px; max-width: 16ch;
}
.hero h1 span { color: var(--accent); }
.hero-lead { color: var(--muted); font-size: 1.05rem; max-width: 62ch; line-height: 1.55; margin: 0 0 18px; }
.meta-row { display: flex; flex-wrap: wrap; gap: 10px; }
.chip {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 7px 12px; border-radius: 999px; border: 1px solid var(--stroke);
  background: rgba(18, 34, 48, 0.8); color: var(--muted); font-size: 12px; font-weight: 600;
}
.chip strong { color: var(--text); font-weight: 700; }

/* LAYOUT */
.section { margin: 42px 0; animation: rise .6s ease both; }
.section-head { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
.section-head h2 {
  font-family: var(--font-display); font-size: clamp(1.4rem, 3vw, 1.9rem); letter-spacing: -0.03em; margin: 0;
}
.section-head p { margin: 6px 0 0; color: var(--muted); font-size: 0.95rem; max-width: 60ch; }
.grid { display: grid; gap: 14px; }
.grid-4 { grid-template-columns: repeat(4, 1fr); }
.grid-3 { grid-template-columns: repeat(3, 1fr); }
.grid-2 { grid-template-columns: repeat(2, 1fr); }
@media (max-width: 960px) {
  .grid-4 { grid-template-columns: repeat(2, 1fr); }
  .grid-3, .grid-2 { grid-template-columns: 1fr; }
  .topnav { border-radius: 18px; }
}
@media (max-width: 560px) {
  .grid-4 { grid-template-columns: 1fr; }
}

.stat {
  padding: 18px 18px 16px; border-radius: var(--radius); background: var(--surface); box-shadow: var(--shadow);
  position: relative; overflow: hidden; transition: transform .25s ease;
}
.stat:hover { transform: translateY(-2px); }
.stat::after {
  content: ""; position: absolute; right: -20px; top: -20px; width: 90px; height: 90px; border-radius: 50%;
  background: radial-gradient(circle, rgba(62,207,191,0.18), transparent 70%);
}
.stat .label { color: var(--muted); font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; }
.stat .value {
  font-family: var(--font-display); font-size: 2.1rem; font-weight: 800; letter-spacing: -0.04em; margin-top: 8px;
}
.stat .sub { color: var(--faint); font-size: 12px; margin-top: 6px; }
.stat.accent .value { color: var(--accent); }
.stat.teal .value { color: var(--accent2); }
.stat.danger .value { color: var(--danger); }

.panel {
  background: var(--surface); border-radius: var(--radius); box-shadow: var(--shadow); padding: 18px;
}
.panel h3 {
  font-family: var(--font-display); font-size: 1.05rem; margin: 0 0 12px; letter-spacing: -0.02em;
}
.muted { color: var(--muted); }
.faint { color: var(--faint); font-size: 12px; }

/* INSIGHTS */
.insight {
  padding: 16px 16px 14px; border-radius: 16px; background: linear-gradient(160deg, #163246, #122230);
  border: 1px solid var(--stroke); height: 100%;
}
.insight .n {
  font-family: var(--font-display); color: var(--accent); font-size: 12px; font-weight: 800; letter-spacing: 0.12em;
}
.insight h4 { margin: 8px 0 8px; font-size: 1rem; letter-spacing: -0.02em; }
.insight p { margin: 0; color: var(--muted); font-size: 0.92rem; line-height: 1.5; }

/* CHARTS */
.bars { display: flex; flex-direction: column; gap: 10px; }
.bar-row { display: grid; grid-template-columns: minmax(120px, 200px) 1fr 52px; gap: 10px; align-items: center; }
.bar-label { font-size: 13px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bar-track { height: 10px; border-radius: 999px; background: rgba(255,255,255,0.06); overflow: hidden; }
.bar-fill {
  height: 100%; border-radius: 999px; width: 0;
  background: linear-gradient(90deg, var(--accent2), var(--accent));
  transition: width 1s cubic-bezier(.2,.8,.2,1);
}
.bar-val { font-size: 12px; font-weight: 700; text-align: right; color: var(--text); }
.week-chart { display: grid; grid-template-columns: repeat(9, 1fr); gap: 8px; align-items: end; min-height: 180px; padding-top: 8px; }
.week-col { display: flex; flex-direction: column; align-items: center; gap: 6px; height: 100%; justify-content: end; }
.week-stack { width: 100%; display: flex; flex-direction: column-reverse; gap: 2px; min-height: 120px; justify-content: end; }
.week-seg { width: 100%; border-radius: 6px 6px 4px 4px; transition: height .8s ease; }
.week-seg.one { background: var(--one); }
.week-seg.two { background: var(--two); }
.week-label { font-size: 10px; color: var(--faint); }
.legend { display: flex; gap: 14px; flex-wrap: wrap; margin-top: 12px; }
.legend span { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: var(--muted); }
.dot { width: 8px; height: 8px; border-radius: 50%; }

/* ISSUE CARDS */
.issue {
  border-radius: var(--radius); background: var(--surface); box-shadow: var(--shadow);
  overflow: hidden; margin-bottom: 14px;
}
.issue-head {
  display: grid; grid-template-columns: 1fr auto; gap: 12px; padding: 16px 18px;
  cursor: pointer; align-items: start; user-select: none;
}
.issue-head:hover { background: rgba(255,255,255,0.02); }
.issue-title { font-family: var(--font-display); font-size: 1.15rem; margin: 0 0 6px; letter-spacing: -0.02em; }
.issue-summary { margin: 0; color: var(--muted); font-size: 0.92rem; line-height: 1.45; }
.issue-meta { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.badge {
  font-size: 11px; font-weight: 700; padding: 4px 9px; border-radius: 999px; letter-spacing: 0.04em;
  border: 1px solid var(--stroke);
}
.badge.P0 { color: #ffd0d0; background: rgba(255,107,107,0.12); border-color: rgba(255,107,107,0.35); }
.badge.P1 { color: #ffe4b8; background: rgba(244,184,97,0.12); border-color: rgba(244,184,97,0.35); }
.badge.P2 { color: #cfefff; background: rgba(94,184,255,0.12); border-color: rgba(94,184,255,0.35); }
.badge.neutral { color: var(--muted); }
.issue-stats { text-align: right; min-width: 110px; }
.issue-stats .big { font-family: var(--font-display); font-size: 1.8rem; font-weight: 800; letter-spacing: -0.03em; }
.issue-body { display: none; border-top: 1px solid var(--stroke); padding: 0 18px 18px; }
.issue.open .issue-body { display: block; animation: rise .35s ease both; }
.chev { transition: transform .25s ease; color: var(--muted); font-size: 18px; }
.issue.open .chev { transform: rotate(180deg); }

.review {
  padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,0.06);
}
.review:last-child { border-bottom: 0; }
.review-top { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 6px; }
.star {
  font-size: 11px; font-weight: 800; padding: 3px 8px; border-radius: 999px;
}
.star.s1 { background: rgba(255,107,107,0.18); color: #ffb4b4; }
.star.s2 { background: rgba(244,184,97,0.18); color: #ffd9a0; }
.review-text { margin: 0; line-height: 1.5; font-size: 0.94rem; color: var(--text); }
.show-more {
  margin-top: 12px; background: transparent; border: 1px solid var(--stroke); color: var(--text);
  border-radius: 999px; padding: 8px 14px; font: inherit; font-weight: 600; cursor: pointer;
}
.show-more:hover { border-color: var(--accent2); color: var(--accent2); }

/* FIX PLAN */
.fix {
  padding: 16px; border-radius: 16px; background: var(--surface); box-shadow: var(--shadow); margin-bottom: 12px;
}
.fix table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 0.92rem; }
.fix th, .fix td { text-align: left; padding: 8px 10px; border-bottom: 1px solid rgba(255,255,255,0.06); vertical-align: top; }
.fix th { color: var(--faint); font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; }

/* FILTER BAR */
.toolbar {
  display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; align-items: center;
}
input[type="search"], select {
  background: var(--bg); border: 1px solid var(--stroke); color: var(--text);
  border-radius: 12px; padding: 10px 12px; font: inherit; min-width: 180px;
}
input[type="search"] { flex: 1; min-width: 220px; }
input[type="search"]:focus, select:focus { outline: 2px solid rgba(62,207,191,0.35); border-color: var(--accent2); }

.table-wrap { overflow: auto; max-height: 560px; border-radius: 14px; border: 1px solid var(--stroke); }
table.reviews { width: 100%; border-collapse: collapse; font-size: 13px; }
table.reviews th {
  position: sticky; top: 0; background: #153044; z-index: 1;
  text-align: left; padding: 10px; color: var(--muted); font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase;
}
table.reviews td { padding: 10px; border-top: 1px solid rgba(255,255,255,0.05); vertical-align: top; }
table.reviews tr:hover td { background: rgba(255,255,255,0.02); }
td.text-cell { max-width: 480px; }

.words { display: flex; flex-wrap: wrap; gap: 8px; }
.word {
  padding: 6px 10px; border-radius: 999px; background: rgba(255,255,255,0.04); border: 1px solid var(--stroke);
  font-size: 12px; color: var(--muted);
}
.word b { color: var(--text); }

.footer {
  margin-top: 48px; padding-top: 18px; border-top: 1px solid var(--stroke);
  color: var(--faint); font-size: 12px; line-height: 1.5;
}

@keyframes rise {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
</head>
<body>
<div class="wrap">
  <nav class="topnav">
    <div class="brand-pill"><div class="brand-mark">HB</div> HDFC Review Intelligence</div>
    <div class="nav-links">
      <a href="#overview">Overview</a>
      <a href="#insights">Insights</a>
      <a href="#trends">Trends</a>
      <a href="#issues">All issues</a>
      <a href="#fix">Fix plan</a>
      <a href="#explorer">Explorer</a>
    </div>
  </nav>

  <header class="hero" id="overview">
    <div class="eyebrow">Play Store · India · Last 60 days</div>
    <h1>Low-star voice of the customer for <span>HDFC Bank App</span></h1>
    <p class="hero-lead" id="heroLead"></p>
    <div class="meta-row" id="metaChips"></div>
  </header>

  <section class="grid grid-4" id="kpiRow"></section>

  <section class="section" id="insights">
    <div class="section-head">
      <div>
        <h2>Strategic insights</h2>
        <p>What the combined 1★ + 2★ corpus is really saying — beyond raw counts.</p>
      </div>
    </div>
    <div class="grid grid-3" id="insightGrid"></div>
  </section>

  <section class="section" id="trends">
    <div class="section-head">
      <div>
        <h2>Volume & theme trends</h2>
        <p>Weekly mix of 1★ vs 2★, primary theme share, and lexical hotspots.</p>
      </div>
    </div>
    <div class="grid grid-2">
      <div class="panel">
        <h3>Weekly 1★ + 2★ volume</h3>
        <div class="week-chart" id="weekChart"></div>
        <div class="legend">
          <span><i class="dot" style="background:var(--one)"></i> 1★</span>
          <span><i class="dot" style="background:var(--two)"></i> 2★</span>
        </div>
      </div>
      <div class="panel">
        <h3>Primary theme share</h3>
        <div class="bars" id="themeBars"></div>
      </div>
    </div>
    <div class="grid grid-2" style="margin-top:14px">
      <div class="panel">
        <h3>Top terms in comments</h3>
        <div class="words" id="wordCloud"></div>
      </div>
      <div class="panel">
        <h3>Comment length & app versions</h3>
        <div id="auxStats"></div>
      </div>
    </div>
  </section>

  <section class="section" id="issues">
    <div class="section-head">
      <div>
        <h2>All issues in detail</h2>
        <p>Every primary-tagged review, grouped by issue. Expand a theme to read customer comments in full.</p>
      </div>
      <div class="toolbar" style="margin:0">
        <select id="severityFilter">
          <option value="all">All priorities</option>
          <option value="P0">P0 only</option>
          <option value="P1">P1 only</option>
          <option value="P2">P2 only</option>
        </select>
        <button class="show-more" id="expandAll" type="button">Expand all</button>
        <button class="show-more" id="collapseAll" type="button">Collapse all</button>
      </div>
    </div>
    <div id="issueList"></div>
  </section>

  <section class="section" id="fix">
    <div class="section-head">
      <div>
        <h2>Fix plan backlog</h2>
        <p>Assignable actions mapped from customer themes — start with P0 reliability.</p>
      </div>
    </div>
    <div id="fixList"></div>
  </section>

  <section class="section" id="explorer">
    <div class="section-head">
      <div>
        <h2>Full comment explorer</h2>
        <p>Search and filter every 1★ and 2★ comment in the 60-day window. Nothing omitted.</p>
      </div>
    </div>
    <div class="toolbar">
      <input type="search" id="q" placeholder="Search comments, users, versions…" />
      <select id="scoreFilter">
        <option value="all">All ratings</option>
        <option value="1">1★ only</option>
        <option value="2">2★ only</option>
      </select>
      <select id="themeFilter">
        <option value="all">All themes</option>
      </select>
    </div>
    <div class="faint" id="explorerCount" style="margin-bottom:8px"></div>
    <div class="table-wrap">
      <table class="reviews">
        <thead>
          <tr>
            <th>Date</th>
            <th>★</th>
            <th>Theme</th>
            <th>User</th>
            <th>👍</th>
            <th>Version</th>
            <th>Comment</th>
          </tr>
        </thead>
        <tbody id="explorerBody"></tbody>
      </table>
    </div>
  </section>

  <footer class="footer" id="footerNote"></footer>
</div>

<script id="dashboard-data" type="application/json">${data.replace(/</g, '\\u003c')}</script>
<script>
const DATA = JSON.parse(document.getElementById('dashboard-data').textContent);
const m = DATA.meta;

document.getElementById('heroLead').innerHTML =
  \`Public Google Play comments for <a href="\${m.playUrl}" target="_blank" rel="noopener">\${m.appName}</a>
  (\${m.appId}). Combined <strong>\${m.total.toLocaleString()}</strong> low-star reviews with text —
  <strong>\${m.byScore[1].toLocaleString()}</strong> at 1★ and <strong>\${m.byScore[2].toLocaleString()}</strong> at 2★ —
  used to prioritize reliability and journey fixes.\`;

document.getElementById('metaChips').innerHTML = [
  ['Window', m.windowLabel],
  ['Fetched', m.fetchedLabel],
  ['Store score', Number(m.appScore).toFixed(2)],
  ['App version', m.appVersion || '—'],
  ['Ratings in store', Number(m.appRatings||0).toLocaleString()],
].map(([k,v]) => \`<span class="chip">\${k}: <strong>\${v}</strong></span>\`).join('');

document.getElementById('kpiRow').innerHTML = [
  { value: m.total.toLocaleString(), label: 'Low-star comments', sub: '1★ + 2★ with text', cls: 'teal' },
  { value: m.slowPct + '%', label: 'Mention slow / loading', sub: 'Strongest lexical signal', cls: 'danger' },
  { value: (DATA.issueDetails.find(i=>i.id==='login_auth')?.pctPrimary||0) + '%', label: 'Primary: login / auth', sub: 'Cannot enter the product', cls: 'accent' },
  { value: (DATA.issueDetails.find(i=>i.id==='crash_stability')?.pctPrimary||0) + '%', label: "Primary: crash / won't open", sub: 'Blocks all journeys', cls: 'accent' },
].map(s => \`<div class="stat \${s.cls}"><div class="label">\${s.label}</div><div class="value">\${s.value}</div><div class="sub">\${s.sub}</div></div>\`).join('');

document.getElementById('insightGrid').innerHTML = DATA.insights.map((ins, i) => \`
  <div class="insight">
    <div class="n">0\${i+1}</div>
    <h4>\${esc(ins.title)}</h4>
    <p>\${esc(ins.body)}</p>
  </div>\`).join('');

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

/* Weekly chart */
(function(){
  const weeks = DATA.combined.weeklyVolume || [];
  const byWeek1 = Object.fromEntries((DATA.byRating?.[1]?.weeklyVolume||[]).map(w => [w.weekStart, w.count]));
  const byWeek2 = Object.fromEntries((DATA.byRating?.[2]?.weeklyVolume||[]).map(w => [w.weekStart, w.count]));
  const max = Math.max(...weeks.map(w => w.count), 1);
  document.getElementById('weekChart').innerHTML = weeks.map(w => {
    const one = byWeek1[w.weekStart] || 0;
    const two = byWeek2[w.weekStart] || 0;
    const h1 = Math.max(4, Math.round((one / max) * 140));
    const h2 = Math.max(two ? 4 : 0, Math.round((two / max) * 140));
    return \`<div class="week-col" title="\${w.weekStart}: \${one}×1★, \${two}×2★">
      <div class="week-stack">
        <div class="week-seg one" style="height:\${h1}px"></div>
        <div class="week-seg two" style="height:\${h2}px"></div>
      </div>
      <div class="week-label">\${w.weekStart.slice(5)}</div>
    </div>\`;
  }).join('');
})();

/* Theme bars */
(function(){
  const rows = (DATA.combined.primaryCounts || []).filter(c => c.id !== 'other').slice(0, 8);
  const max = Math.max(...rows.map(r => r.count), 1);
  document.getElementById('themeBars').innerHTML = rows.map(r => \`
    <div class="bar-row">
      <div class="bar-label" title="\${esc(r.name)}">\${esc(r.name.replace(' / ', ' · '))}</div>
      <div class="bar-track"><div class="bar-fill" data-w="\${(100*r.count/max).toFixed(1)}%"></div></div>
      <div class="bar-val">\${r.count}</div>
    </div>\`).join('');
  requestAnimationFrame(() => {
    document.querySelectorAll('.bar-fill').forEach(el => { el.style.width = el.dataset.w; });
  });
})();

/* Words + aux */
document.getElementById('wordCloud').innerHTML = DATA.words.slice(0, 36).map(w =>
  \`<span class="word"><b>\${esc(w.word)}</b> · \${w.count}</span>\`
).join('');

(function(){
  const lb = DATA.lengthBuckets.all;
  const total = lb.short + lb.medium + lb.long;
  const versions = DATA.versions.slice(0, 6);
  document.getElementById('auxStats').innerHTML = \`
    <div class="bars" style="margin-bottom:16px">
      \${[
        ['Short (<80 chars)', lb.short],
        ['Medium (80–249)', lb.medium],
        ['Long (250+)', lb.long],
      ].map(([label, n]) => \`
        <div class="bar-row">
          <div class="bar-label">\${label}</div>
          <div class="bar-track"><div class="bar-fill" style="width:\${(100*n/total).toFixed(1)}%"></div></div>
          <div class="bar-val">\${n}</div>
        </div>\`).join('')}
    </div>
    <div class="faint" style="margin-bottom:8px">Top reported app versions in low-star comments</div>
    <div class="bars">
      \${versions.map(v => \`
        <div class="bar-row">
          <div class="bar-label">\${esc(v.version)}</div>
          <div class="bar-track"><div class="bar-fill" style="width:\${(100*v.count/DATA.meta.total).toFixed(1)}%; background:linear-gradient(90deg,#5eb8ff,#3ecfbf)"></div></div>
          <div class="bar-val">\${v.count}</div>
        </div>\`).join('')}
    </div>\`;
})();

/* Issues */
const PAGE = 25;
const issueState = {};

function renderIssues() {
  const sev = document.getElementById('severityFilter').value;
  const list = DATA.issueDetails.filter(i => sev === 'all' || i.severity === sev);
  document.getElementById('issueList').innerHTML = list.map(issue => {
    const open = issueState[issue.id]?.open ? 'open' : '';
    const shown = issueState[issue.id]?.shown || PAGE;
    const slice = issue.reviews.slice(0, shown);
    const remaining = issue.reviews.length - slice.length;
    return \`
    <article class="issue \${open}" data-id="\${issue.id}">
      <div class="issue-head" data-toggle="\${issue.id}">
        <div>
          <h3 class="issue-title">\${esc(issue.name)}</h3>
          <p class="issue-summary">\${esc(issue.summary)}</p>
          <div class="issue-meta">
            <span class="badge \${issue.severity}">\${issue.severity}</span>
            <span class="badge neutral">Owner hint: \${esc(issue.ownerHint)}</span>
            <span class="badge neutral">1★ \${issue.oneStar}</span>
            <span class="badge neutral">2★ \${issue.twoStar}</span>
            <span class="badge neutral">Multi-tag \${issue.multiCount}</span>
          </div>
        </div>
        <div style="display:flex;gap:12px;align-items:start">
          <div class="issue-stats">
            <div class="big">\${issue.primaryCount}</div>
            <div class="faint">\${issue.pctPrimary}% primary</div>
          </div>
          <div class="chev">▾</div>
        </div>
      </div>
      <div class="issue-body">
        <div class="faint" style="padding:12px 0 4px">All primary-tagged comments for this issue (\${issue.reviews.length})</div>
        \${slice.map(r => \`
          <div class="review">
            <div class="review-top">
              <span class="star s\${r.score}">\${r.score}★</span>
              <span class="faint">\${esc(r.date)}</span>
              <span class="faint">\${esc(r.userName)}</span>
              <span class="faint">👍 \${r.thumbsUp}</span>
              <span class="faint">v\${esc(r.version || '—')}</span>
            </div>
            <p class="review-text">\${esc(r.text)}</p>
          </div>\`).join('') || '<p class="muted">No reviews in this primary bucket.</p>'}
        \${remaining > 0 ? \`<button class="show-more" type="button" data-more="\${issue.id}">Show \${Math.min(PAGE, remaining)} more (\${remaining} left)</button>\` : ''}
      </div>
    </article>\`;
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
document.getElementById('severityFilter').addEventListener('change', renderIssues);
document.getElementById('expandAll').addEventListener('click', () => {
  DATA.issueDetails.forEach(i => { issueState[i.id] = { open: true, shown: issueState[i.id]?.shown || PAGE }; });
  renderIssues();
});
document.getElementById('collapseAll').addEventListener('click', () => {
  DATA.issueDetails.forEach(i => { issueState[i.id] = { open: false, shown: issueState[i.id]?.shown || PAGE }; });
  renderIssues();
});
renderIssues();

/* Fix plan */
document.getElementById('fixList').innerHTML = DATA.fixPlan.map(f => \`
  <div class="fix">
    <div class="issue-meta" style="margin-bottom:8px">
      <span class="badge \${f.priority}">\${f.priority}</span>
      <span class="badge neutral">\${esc(f.theme)}</span>
      <span class="badge neutral">\${f.reviews} primary reviews</span>
    </div>
    <h3 style="margin:0 0 4px;font-family:var(--font-display);letter-spacing:-0.02em">\${esc(f.title)}</h3>
    <table>
      <thead><tr><th>Owner</th><th>Action</th></tr></thead>
      <tbody>
        \${f.actions.map(a => \`<tr><td>\${esc(a[0])}</td><td>\${esc(a[1])}</td></tr>\`).join('')}
      </tbody>
    </table>
  </div>\`).join('');

/* Explorer */
const themeSelect = document.getElementById('themeFilter');
DATA.issueDetails.forEach(i => {
  const opt = document.createElement('option');
  opt.value = i.id; opt.textContent = i.name;
  themeSelect.appendChild(opt);
});

let explorerPage = 0;
const EX_PAGE = 100;
function filteredReviews() {
  const q = document.getElementById('q').value.trim().toLowerCase();
  const score = document.getElementById('scoreFilter').value;
  const theme = document.getElementById('themeFilter').value;
  return DATA.reviews.filter(r => {
    if (score !== 'all' && String(r.score) !== score) return false;
    if (theme !== 'all' && r.primary !== theme) return false;
    if (!q) return true;
    return (r.text + ' ' + r.userName + ' ' + (r.version||'') + ' ' + r.primaryName).toLowerCase().includes(q);
  });
}
function renderExplorer() {
  const rows = filteredReviews();
  document.getElementById('explorerCount').textContent =
    \`Showing \${Math.min(rows.length, (explorerPage+1)*EX_PAGE).toLocaleString()} of \${rows.length.toLocaleString()} matching comments (dataset total \${DATA.reviews.length.toLocaleString()})\`;
  const slice = rows.slice(0, (explorerPage + 1) * EX_PAGE);
  document.getElementById('explorerBody').innerHTML = slice.map(r => \`
    <tr>
      <td>\${esc(r.date)}</td>
      <td><span class="star s\${r.score}">\${r.score}★</span></td>
      <td>\${esc(r.primaryName)}</td>
      <td>\${esc(r.userName)}</td>
      <td>\${r.thumbsUp}</td>
      <td>\${esc(r.version || '—')}</td>
      <td class="text-cell">\${esc(r.text)}</td>
    </tr>\`).join('');
  let moreBtn = document.getElementById('exMore');
  if (slice.length < rows.length) {
    if (!moreBtn) {
      moreBtn = document.createElement('button');
      moreBtn.id = 'exMore';
      moreBtn.className = 'show-more';
      moreBtn.type = 'button';
      moreBtn.style.marginTop = '12px';
      document.getElementById('explorer').appendChild(moreBtn);
      moreBtn.addEventListener('click', () => { explorerPage++; renderExplorer(); });
    }
    moreBtn.style.display = '';
    moreBtn.textContent = \`Load more comments (\${rows.length - slice.length} remaining)\`;
  } else if (moreBtn) {
    moreBtn.style.display = 'none';
  }
}
['q','scoreFilter','themeFilter'].forEach(id => {
  document.getElementById(id).addEventListener('input', () => { explorerPage = 0; renderExplorer(); });
  document.getElementById(id).addEventListener('change', () => { explorerPage = 0; renderExplorer(); });
});
renderExplorer();

document.getElementById('footerNote').innerHTML =
  \`Source: \${esc(m.note)} Generated \${esc(m.generatedLabel)}. This dashboard embeds the full public 1★+2★ comment set used for the fix plan. Artifacts: low-star-60d.csv, FIX-PLAN.md, categorized-report.json.\`;
</script>
</body>
</html>`;

fs.writeFileSync('./dashboard.html', html);
console.log('Wrote dashboard.html', (fs.statSync('./dashboard.html').size / 1024 / 1024).toFixed(2), 'MB');
