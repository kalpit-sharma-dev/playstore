import fs from 'fs';

const data = fs.readFileSync('./dashboard-data.json', 'utf8');
const fontDisplay = fs.readFileSync('./fonts/BricolageGrotesque.woff2.b64', 'utf8');
const fontBody = fs.readFileSync('./fonts/PlusJakartaSans.woff2.b64', 'utf8');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>HDFC Bank App — Low-Star Review Intelligence</title>
<style>
@font-face {
  font-family: "Bricolage Grotesque";
  src: url("data:font/woff2;base64,${fontDisplay}") format("woff2");
  font-weight: 200 800;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "Plus Jakarta Sans";
  src: url("data:font/woff2;base64,${fontBody}") format("woff2");
  font-weight: 200 800;
  font-style: normal;
  font-display: swap;
}
:root {
  --bg: #071018;
  --bg2: #0c1a24;
  --surface: #122230;
  --surface2: #183042;
  --stroke: rgba(186, 216, 230, 0.14);
  --text: #eef6fa;
  --muted: #b4c7d4;
  --faint: #7e96a8;
  --accent: #f4b861;
  --accent2: #3ecfbf;
  --danger: #ff6b6b;
  --info: #5eb8ff;
  --one: #ff6b6b;
  --two: #f4b861;
  --radius: 18px;
  --font-display: "Bricolage Grotesque", "Segoe UI", sans-serif;
  --font-body: "Plus Jakarta Sans", "Segoe UI", sans-serif;
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  font-family: var(--font-body);
  font-size: 15px;
  line-height: 1.5;
  color: var(--text);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
  font-feature-settings: "ss01" on, "kern" on;
  background:
    radial-gradient(1200px 600px at 8% -8%, rgba(62, 207, 191, 0.18), transparent 55%),
    radial-gradient(900px 520px at 96% 0%, rgba(244, 184, 97, 0.14), transparent 50%),
    linear-gradient(180deg, var(--bg) 0%, var(--bg2) 42%, #08141c 100%);
  min-height: 100vh;
}
body::before {
  content: "";
  position: fixed; inset: 0; pointer-events: none; opacity: 0.28; z-index: 0;
  background-image:
    linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: radial-gradient(ellipse at center, black 18%, transparent 72%);
}
a { color: var(--accent2); text-decoration: none; }
a:hover { text-decoration: underline; }
.wrap { position: relative; z-index: 1; max-width: 1220px; margin: 0 auto; padding: 24px 20px 88px; }

.topnav {
  display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between;
  margin-bottom: 26px; padding: 10px 12px 10px 14px; border: 1px solid var(--stroke);
  border-radius: 999px; background: rgba(12, 26, 36, 0.78); backdrop-filter: blur(14px);
  position: sticky; top: 12px; z-index: 30;
}
.brand-pill {
  display: flex; align-items: center; gap: 10px;
  font-family: var(--font-display); font-weight: 700; font-size: 0.98rem; letter-spacing: -0.02em;
}
.brand-mark {
  width: 34px; height: 34px; border-radius: 11px;
  background: linear-gradient(135deg, var(--accent), #ff7a59 48%, var(--accent2));
  display: grid; place-items: center; font-size: 12px; font-weight: 800; color: #071018;
  font-family: var(--font-display);
}
.nav-links { display: flex; flex-wrap: wrap; gap: 4px; }
.nav-links a {
  color: var(--muted); font-size: 13px; font-weight: 600; padding: 8px 12px; border-radius: 999px;
  text-decoration: none; transition: color .2s, background .2s, box-shadow .2s;
}
.nav-links a:hover, .nav-links a.active {
  color: var(--text); background: rgba(255,255,255,0.07);
}
.nav-links a.active { box-shadow: inset 0 0 0 1px rgba(62,207,191,0.35); color: var(--accent2); }

.hero { margin: 10px 0 30px; animation: rise .7s ease both; }
.eyebrow {
  display: inline-flex; align-items: center; gap: 8px;
  color: var(--accent2); font-size: 11px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase;
  font-family: var(--font-body);
}
.hero h1 {
  font-family: var(--font-display); font-weight: 700; letter-spacing: -0.035em;
  font-size: clamp(2.05rem, 4.8vw, 3.35rem); line-height: 1.08; margin: 14px 0 16px; max-width: 18ch;
}
.hero h1 span {
  color: var(--accent);
  background: linear-gradient(120deg, var(--accent), #ff8f6b);
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.hero-lead { color: var(--muted); font-size: 1.04rem; max-width: 68ch; line-height: 1.6; margin: 0 0 18px; }
.meta-row { display: flex; flex-wrap: wrap; gap: 8px; }
.chip {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 7px 12px; border-radius: 999px; border: 1px solid var(--stroke);
  background: rgba(18, 34, 48, 0.85); color: var(--muted); font-size: 12px; font-weight: 600;
}
.chip strong { color: var(--text); font-weight: 700; font-variant-numeric: tabular-nums; }

.section { margin: 44px 0; scroll-margin-top: 84px; }
.section-head { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
.section-head h2 {
  font-family: var(--font-display); font-size: clamp(1.45rem, 2.8vw, 1.95rem);
  letter-spacing: -0.03em; margin: 0; font-weight: 700;
}
.section-head p { margin: 6px 0 0; color: var(--muted); font-size: 0.95rem; max-width: 62ch; }
.grid { display: grid; gap: 14px; }
.grid-4 { grid-template-columns: repeat(4, 1fr); }
.grid-3 { grid-template-columns: repeat(3, 1fr); }
.grid-2 { grid-template-columns: repeat(2, 1fr); }
@media (max-width: 980px) {
  .grid-4 { grid-template-columns: repeat(2, 1fr); }
  .grid-3, .grid-2 { grid-template-columns: 1fr; }
  .topnav { border-radius: 20px; }
}
@media (max-width: 560px) {
  .grid-4 { grid-template-columns: 1fr; }
  .hero h1 { max-width: none; }
}

.stat {
  padding: 18px; border-radius: var(--radius); background: var(--surface);
  box-shadow: 0 0 0 1px var(--stroke); position: relative; overflow: hidden;
  transition: transform .25s ease, box-shadow .25s ease;
}
.stat:hover { transform: translateY(-2px); box-shadow: 0 0 0 1px rgba(62,207,191,0.28); }
.stat::after {
  content: ""; position: absolute; right: -24px; top: -24px; width: 100px; height: 100px; border-radius: 50%;
  background: radial-gradient(circle, rgba(62,207,191,0.16), transparent 70%);
}
.stat .label { color: var(--muted); font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.09em; }
.stat .value {
  font-family: var(--font-display); font-size: 2.2rem; font-weight: 700; letter-spacing: -0.04em;
  margin-top: 8px; font-variant-numeric: tabular-nums; line-height: 1;
}
.stat .sub { color: var(--faint); font-size: 12px; margin-top: 8px; line-height: 1.35; }
.stat.accent .value { color: var(--accent); }
.stat.teal .value { color: var(--accent2); }
.stat.danger .value { color: var(--danger); }

.panel {
  background: var(--surface); border-radius: var(--radius);
  box-shadow: 0 0 0 1px var(--stroke); padding: 18px;
}
.panel h3 {
  font-family: var(--font-display); font-size: 1.05rem; margin: 0 0 12px;
  letter-spacing: -0.02em; font-weight: 700;
}
.muted { color: var(--muted); }
.faint { color: var(--faint); font-size: 12px; }

.insight {
  padding: 16px; border-radius: 16px;
  background: linear-gradient(165deg, #163246 0%, #122230 70%);
  border: 1px solid var(--stroke); height: 100%;
  transition: border-color .2s ease, transform .2s ease;
}
.insight:hover { border-color: rgba(62,207,191,0.35); transform: translateY(-1px); }
.insight .n {
  font-family: var(--font-display); color: var(--accent); font-size: 12px; font-weight: 700; letter-spacing: 0.12em;
}
.insight h4 {
  margin: 8px 0; font-size: 1.02rem; letter-spacing: -0.02em;
  font-family: var(--font-display); font-weight: 700; line-height: 1.25;
}
.insight p { margin: 0; color: var(--muted); font-size: 0.92rem; line-height: 1.55; }

.bars { display: flex; flex-direction: column; gap: 10px; }
.bar-row { display: grid; grid-template-columns: minmax(120px, 210px) 1fr 56px; gap: 10px; align-items: center; }
.bar-label { font-size: 13px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bar-track { height: 10px; border-radius: 999px; background: rgba(255,255,255,0.06); overflow: hidden; }
.bar-fill {
  height: 100%; border-radius: 999px; width: 0;
  background: linear-gradient(90deg, var(--accent2), var(--accent));
  transition: width 1s cubic-bezier(.2,.8,.2,1);
}
.bar-fill.one { background: linear-gradient(90deg, #ff8a8a, var(--one)); }
.bar-fill.two { background: linear-gradient(90deg, #ffd089, var(--two)); }
.bar-val { font-size: 12px; font-weight: 700; text-align: right; font-variant-numeric: tabular-nums; }
.week-chart {
  display: grid; grid-auto-flow: column; grid-auto-columns: minmax(28px, 1fr);
  gap: 6px; align-items: end; min-height: 180px; padding-top: 8px;
  overflow-x: auto; padding-bottom: 4px;
}
.playbook-grid { display: grid; gap: 12px; }
.playbook-card {
  background: var(--surface); border-radius: var(--radius);
  box-shadow: 0 0 0 1px var(--stroke); padding: 16px 18px;
}
.playbook-card h3 {
  font-family: var(--font-display); font-size: 1.12rem; margin: 0 0 8px;
  letter-spacing: -0.02em; font-weight: 700;
}
.detail-cols { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-top: 12px; }
@media (max-width: 800px) { .detail-cols { grid-template-columns: 1fr; } }
.detail-box {
  background: rgba(0,0,0,0.18); border: 1px solid var(--stroke);
  border-radius: 12px; padding: 12px;
}
.detail-box h4 {
  margin: 0 0 8px; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase;
  color: var(--accent2); font-weight: 700;
}
.detail-box ul { margin: 0; padding-left: 18px; color: var(--muted); font-size: 0.9rem; }
.detail-box li { margin: 4px 0; }
.quote {
  border-left: 2px solid var(--accent); padding: 6px 0 6px 10px; margin: 8px 0;
  color: var(--muted); font-size: 0.9rem; line-height: 1.45;
}
.mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px; color: var(--accent2); }
.week-col { display: flex; flex-direction: column; align-items: center; gap: 6px; justify-content: end; }
.week-stack { width: 100%; display: flex; flex-direction: column-reverse; gap: 2px; min-height: 120px; justify-content: end; }
.week-seg { width: 100%; border-radius: 6px 6px 4px 4px; transition: height .8s ease; }
.week-seg.one { background: var(--one); }
.week-seg.two { background: var(--two); }
.week-label { font-size: 10px; color: var(--faint); font-variant-numeric: tabular-nums; }
.legend { display: flex; gap: 14px; flex-wrap: wrap; margin-top: 12px; }
.legend span { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: var(--muted); }
.dot { width: 8px; height: 8px; border-radius: 50%; }

.compare {
  display: grid; grid-template-columns: 1fr auto 1fr; gap: 12px; align-items: center;
  padding: 14px; border-radius: 14px; background: rgba(0,0,0,0.18); border: 1px solid var(--stroke);
}
.compare .side h4 { margin: 0 0 6px; font-size: 13px; color: var(--muted); font-weight: 700; }
.compare .side .num {
  font-family: var(--font-display); font-size: 1.7rem; font-weight: 700; letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
}
.compare .vs {
  font-family: var(--font-display); font-size: 12px; font-weight: 700; color: var(--faint);
  letter-spacing: 0.08em;
}

.chips { display: flex; flex-wrap: wrap; gap: 8px; }
.chip-btn {
  border: 1px solid var(--stroke); background: rgba(255,255,255,0.03); color: var(--muted);
  border-radius: 999px; padding: 8px 12px; font: inherit; font-size: 12px; font-weight: 700; cursor: pointer;
  transition: .2s ease;
}
.chip-btn:hover { color: var(--text); border-color: rgba(255,255,255,0.2); }
.chip-btn.active { color: #071018; background: var(--accent2); border-color: var(--accent2); }

.issue {
  border-radius: var(--radius); background: var(--surface);
  box-shadow: 0 0 0 1px var(--stroke); overflow: hidden; margin-bottom: 12px;
}
.issue-head {
  display: grid; grid-template-columns: 1fr auto; gap: 12px; padding: 16px 18px;
  cursor: pointer; align-items: start; user-select: none;
}
.issue-head:hover { background: rgba(255,255,255,0.025); }
.issue-title {
  font-family: var(--font-display); font-size: 1.12rem; margin: 0 0 6px;
  letter-spacing: -0.02em; font-weight: 700;
}
.issue-summary { margin: 0; color: var(--muted); font-size: 0.92rem; line-height: 1.5; }
.issue-meta { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.badge {
  font-size: 11px; font-weight: 700; padding: 4px 9px; border-radius: 999px; letter-spacing: 0.03em;
  border: 1px solid var(--stroke); font-family: var(--font-body);
}
.badge.P0 { color: #ffd0d0; background: rgba(255,107,107,0.12); border-color: rgba(255,107,107,0.35); }
.badge.P1 { color: #ffe4b8; background: rgba(244,184,97,0.12); border-color: rgba(244,184,97,0.35); }
.badge.P2 { color: #cfefff; background: rgba(94,184,255,0.12); border-color: rgba(94,184,255,0.35); }
.badge.neutral { color: var(--muted); }
.issue-stats { text-align: right; min-width: 110px; }
.issue-stats .big {
  font-family: var(--font-display); font-size: 1.85rem; font-weight: 700;
  letter-spacing: -0.03em; font-variant-numeric: tabular-nums;
}
.issue-body { display: none; border-top: 1px solid var(--stroke); padding: 0 18px 18px; }
.issue.open .issue-body { display: block; animation: rise .35s ease both; }
.sev-bar { height: 3px; width: 100%; background: rgba(255,255,255,0.05); }
.sev-bar > i { display: block; height: 100%; }
.sev-bar.P0 > i { width: 100%; background: var(--danger); }
.sev-bar.P1 > i { width: 70%; background: var(--accent); }
.sev-bar.P2 > i { width: 40%; background: var(--info); }
.chev { transition: transform .25s ease; color: var(--muted); font-size: 18px; line-height: 1; }
.issue.open .chev { transform: rotate(180deg); }

.review { padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,0.06); }
.review:last-child { border-bottom: 0; }
.review-top { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 6px; }
.star {
  display: inline-flex; align-items: center; gap: 4px;
  font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 999px;
  font-variant-numeric: tabular-nums; letter-spacing: 0.02em;
}
.star svg { width: 11px; height: 11px; flex: none; }
.star.s1 { background: rgba(255,107,107,0.18); color: #ffb4b4; }
.star.s2 { background: rgba(244,184,97,0.18); color: #ffd9a0; }
.review-text { margin: 0; line-height: 1.55; font-size: 0.94rem; color: var(--text); }
.review-text mark {
  background: rgba(244,184,97,0.28); color: var(--text); border-radius: 3px; padding: 0 2px;
}
.show-more, .btn {
  margin-top: 12px; background: transparent; border: 1px solid var(--stroke); color: var(--text);
  border-radius: 999px; padding: 8px 14px; font: inherit; font-weight: 600; cursor: pointer;
}
.show-more:hover, .btn:hover { border-color: var(--accent2); color: var(--accent2); }

.fix {
  padding: 16px; border-radius: 16px; background: var(--surface);
  box-shadow: 0 0 0 1px var(--stroke); margin-bottom: 12px;
}
.fix table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 0.92rem; }
.fix th, .fix td { text-align: left; padding: 8px 10px; border-bottom: 1px solid rgba(255,255,255,0.06); vertical-align: top; }
.fix th { color: var(--faint); font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; }

.toolbar { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; align-items: center; }
input[type="search"], select {
  background: var(--bg); border: 1px solid var(--stroke); color: var(--text);
  border-radius: 12px; padding: 10px 12px; font: inherit; min-width: 160px;
}
input[type="search"] { flex: 1; min-width: 220px; }
input[type="search"]:focus, select:focus {
  outline: 2px solid rgba(62,207,191,0.35); border-color: var(--accent2);
}

.table-wrap { overflow: auto; max-height: 560px; border-radius: 14px; border: 1px solid var(--stroke); }
table.reviews { width: 100%; border-collapse: collapse; font-size: 13px; }
table.reviews th {
  position: sticky; top: 0; background: #153044; z-index: 1;
  text-align: left; padding: 10px; color: var(--muted); font-size: 11px;
  letter-spacing: 0.06em; text-transform: uppercase; font-weight: 700;
}
table.reviews td { padding: 10px; border-top: 1px solid rgba(255,255,255,0.05); vertical-align: top; }
table.reviews tr:hover td { background: rgba(255,255,255,0.025); }
td.text-cell { max-width: 520px; line-height: 1.45; }

.words { display: flex; flex-wrap: wrap; gap: 8px; }
.word {
  padding: 6px 10px; border-radius: 999px; background: rgba(255,255,255,0.04);
  border: 1px solid var(--stroke); font-size: 12px; color: var(--muted);
}
.word b { color: var(--text); font-weight: 700; }

.footer {
  margin-top: 48px; padding-top: 18px; border-top: 1px solid var(--stroke);
  color: var(--faint); font-size: 12px; line-height: 1.55;
}
.toast {
  position: fixed; bottom: 20px; right: 20px; z-index: 50;
  background: #163246; border: 1px solid rgba(62,207,191,0.4); color: var(--text);
  padding: 10px 14px; border-radius: 12px; font-size: 13px; font-weight: 600;
  opacity: 0; transform: translateY(8px); transition: .25s ease; pointer-events: none;
}
.toast.show { opacity: 1; transform: translateY(0); }

@keyframes rise {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}
@media print {
  body { background: white; color: #111; }
  .topnav, .show-more, .btn, .toast { display: none !important; }
  .panel, .stat, .issue, .fix, .insight { break-inside: avoid; box-shadow: none; border: 1px solid #ddd; }
}
</style>
</head>
<body>
<div class="wrap">
  <nav class="topnav">
    <div class="brand-pill"><div class="brand-mark">HB</div> HDFC Review Intelligence</div>
    <div class="nav-links" id="navLinks">
      <a href="#overview" data-nav="overview">Overview</a>
      <a href="#insights" data-nav="insights">Insights</a>
      <a href="#trends" data-nav="trends">Trends</a>
      <a href="#issues" data-nav="issues">All issues</a>
      <a href="#platforms" data-nav="platforms">iOS + Console</a>
      <a href="#playbook" data-nav="playbook">Fix playbook</a>
      <a href="#fix" data-nav="fix">Fix plan</a>
      <a href="#explorer" data-nav="explorer">Explorer</a>
    </div>
  </nav>

  <header class="hero" id="overview">
    <div class="eyebrow" id="eyebrow">Play Store · India · Low-star intelligence</div>
    <h1>Low-star voice of the customer for <span>HDFC Bank App</span></h1>
    <p class="hero-lead" id="heroLead"></p>
    <div class="meta-row" id="metaChips"></div>
  </header>

  <section class="grid grid-4" id="kpiRow"></section>

  <section class="section" id="insights">
    <div class="section-head">
      <div>
        <h2>Strategic insights</h2>
        <p>What the combined 1-star + 2-star corpus is really saying — beyond raw counts.</p>
      </div>
    </div>
    <div class="grid grid-3" id="insightGrid"></div>
  </section>

  <section class="section" id="trends">
    <div class="section-head">
      <div>
        <h2>Volume &amp; theme trends</h2>
        <p>Weekly mix of ratings, theme share, 1-star vs 2-star comparison, and lexical hotspots.</p>
      </div>
    </div>
    <div class="panel" style="margin-bottom:14px" id="ratingCompare"></div>
    <div class="grid grid-2">
      <div class="panel">
        <h3>Weekly 1-star + 2-star volume</h3>
        <div class="week-chart" id="weekChart"></div>
        <div class="legend">
          <span><i class="dot" style="background:var(--one)"></i> 1-star</span>
          <span><i class="dot" style="background:var(--two)"></i> 2-star</span>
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
        <h3>Comment length &amp; app versions</h3>
        <div id="auxStats"></div>
      </div>
    </div>
    <div class="panel" style="margin-top:14px">
      <h3>Theme mix: 1-star vs 2-star (multi-tag mentions)</h3>
      <div class="bars" id="vsThemeBars"></div>
    </div>
    <div class="panel" style="margin-top:14px">
      <h3>Fix-relevant signal lexicon</h3>
      <p class="faint" style="margin:0 0 10px">Keyword hits across the full corpus — use these to write monitors and acceptance checks.</p>
      <div class="bars" id="signalBars"></div>
    </div>
  </section>

  <section class="section" id="issues">
    <div class="section-head">
      <div>
        <h2>All issues in detail</h2>
        <p>Every primary-tagged review, grouped by issue. Expand a theme to read comments in full.</p>
      </div>
      <div class="toolbar" style="margin:0">
        <div class="chips" id="severityChips"></div>
        <button class="btn" id="expandAll" type="button">Expand all</button>
        <button class="btn" id="collapseAll" type="button">Collapse all</button>
      </div>
    </div>
    <div id="issueList"></div>
  </section>

  <section class="section" id="platforms">
    <div class="section-head">
      <div>
        <h2>iOS App Store + Play Console</h2>
        <p>Cross-platform parity for the same 200-day window, plus what a true Play Console export would unlock.</p>
      </div>
    </div>
    <div class="grid grid-2" id="platformKpis"></div>
    <div class="grid grid-2" style="margin-top:14px">
      <div class="panel">
        <h3>iOS low-star themes (public API)</h3>
        <div class="bars" id="iosThemeBars"></div>
        <div class="faint" id="iosApiNote" style="margin-top:10px"></div>
      </div>
      <div class="panel">
        <h3>Android public enrichment</h3>
        <div id="androidEnrich"></div>
      </div>
    </div>
    <div class="panel" style="margin-top:14px">
      <h3>Play Console status</h3>
      <div id="playConsoleStatus"></div>
    </div>
    <div class="panel" style="margin-top:14px">
      <h3>iOS customer evidence (sample)</h3>
      <div id="iosSamples"></div>
    </div>
  </section>

  <section class="section" id="playbook">
    <div class="section-head">
      <div>
        <h2>Fix playbook</h2>
        <p>Everything needed to fix each major issue: root causes, verification steps, done-when criteria, telemetry, and customer evidence.</p>
      </div>
    </div>
    <div class="playbook-grid" id="playbookList"></div>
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
        <p>Search and filter every 1-star and 2-star comment in the 60-day window. Press <kbd>/</kbd> to focus search.</p>
      </div>
    </div>
    <div class="toolbar">
      <input type="search" id="q" placeholder="Search comments, users, versions…" autocomplete="off" />
      <select id="scoreFilter">
        <option value="all">All ratings</option>
        <option value="1">1-star only</option>
        <option value="2">2-star only</option>
      </select>
      <select id="themeFilter"><option value="all">All themes</option></select>
      <select id="sortFilter">
        <option value="date-desc">Newest first</option>
        <option value="date-asc">Oldest first</option>
        <option value="thumbs-desc">Most helpful</option>
        <option value="len-desc">Longest comments</option>
      </select>
      <button class="btn" id="exportCsv" type="button" style="margin-top:0">Export filtered CSV</button>
    </div>
    <div class="faint" id="explorerCount" style="margin-bottom:8px"></div>
    <div class="table-wrap">
      <table class="reviews">
        <thead>
          <tr>
            <th>Date</th>
            <th>Rating</th>
            <th>Theme</th>
            <th>User</th>
            <th>Helpful</th>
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
<div class="toast" id="toast"></div>

<script id="dashboard-data" type="application/json">${data.replace(/</g, '\\u003c')}</script>
<script>
const DATA = JSON.parse(document.getElementById('dashboard-data').textContent);
const m = DATA.meta;
const STAR = (n) => \`<span class="star s\${n}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.7.9-4.8 4.6 1.2 6.6L12 17.8 6 20.7l1.2-6.6L2.4 9.5l6.7-.9L12 2.5z"/></svg>\${n}</span>\`;

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove('show'), 2200);
}
function formatKpi(target) {
  const isPct = String(target).includes('%');
  const num = parseFloat(String(target).replace(/[,%]/g, ''));
  if (!isFinite(num)) return String(target);
  return isPct ? num.toFixed(1) + '%' : Math.round(num).toLocaleString();
}

document.getElementById('eyebrow').textContent =
  \`Play Store · India · Last \${m.days || 200} days\`;
document.getElementById('heroLead').innerHTML =
  \`Public Google Play comments for <a href="\${m.playUrl}" target="_blank" rel="noopener">\${esc(m.appName)}</a>
  (<code style="font-size:0.9em;color:var(--accent2)">\${esc(m.appId)}</code>). Combined <strong>\${m.total.toLocaleString()}</strong> low-star reviews with text —
  <strong>\${m.byScore[1].toLocaleString()}</strong> at 1-star and <strong>\${m.byScore[2].toLocaleString()}</strong> at 2-star —
  over <strong>\${m.days || 200} days</strong>, used to prioritize reliability and journey fixes.\`;

document.getElementById('metaChips').innerHTML = [
  ['Window', m.windowLabel],
  ['Fetched', m.fetchedLabel],
  ['Store score', Number(m.appScore).toFixed(2)],
  ['App version', m.appVersion || '—'],
  ['Ratings in store', Number(m.appRatings||0).toLocaleString()],
].map(([k,v]) => \`<span class="chip">\${esc(k)}: <strong>\${esc(v)}</strong></span>\`).join('');

const loginPct = DATA.issueDetails.find(i=>i.id==='login_auth')?.pctPrimary || 0;
const crashPct = DATA.issueDetails.find(i=>i.id==='crash_stability')?.pctPrimary || 0;
document.getElementById('kpiRow').innerHTML = [
  { value: m.total, label: 'Low-star comments', sub: '1-star + 2-star with text', cls: 'teal', raw: m.total },
  { value: m.slowPct, label: 'Mention slow / loading', sub: 'Strongest lexical signal', cls: 'danger', raw: m.slowPct, pct: true },
  { value: loginPct, label: 'Primary: login / auth', sub: 'Cannot enter the product', cls: 'accent', raw: loginPct, pct: true },
  { value: crashPct, label: "Primary: crash / won't open", sub: 'Blocks all journeys', cls: 'accent', raw: crashPct, pct: true },
].map((s) => \`<div class="stat \${s.cls}"><div class="label">\${esc(s.label)}</div><div class="value">\${esc(formatKpi(s.pct ? (s.raw + '%') : s.raw))}</div><div class="sub">\${esc(s.sub)}</div></div>\`).join('');

document.getElementById('insightGrid').innerHTML = DATA.insights.map((ins, i) => \`
  <div class="insight">
    <div class="n">0\${i+1}</div>
    <h4>\${esc(ins.title)}</h4>
    <p>\${esc(ins.body)}</p>
  </div>\`).join('');

document.getElementById('ratingCompare').innerHTML = \`
  <div class="compare">
    <div class="side">
      <h4>1-star comments</h4>
      <div class="num" style="color:var(--one)">\${Number(m.byScore[1]).toLocaleString()}</div>
      <div class="faint">\${((100*m.byScore[1])/m.total).toFixed(1)}% of low-star set</div>
    </div>
    <div class="vs">VS</div>
    <div class="side" style="text-align:right">
      <h4>2-star comments</h4>
      <div class="num" style="color:var(--two)">\${Number(m.byScore[2]).toLocaleString()}</div>
      <div class="faint">Same failure stack, often more descriptive</div>
    </div>
  </div>\`;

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
    return \`<div class="week-col" title="\${w.weekStart}: \${one}×1-star, \${two}×2-star">
      <div class="week-stack">
        <div class="week-seg one" style="height:\${h1}px"></div>
        <div class="week-seg two" style="height:\${h2}px"></div>
      </div>
      <div class="week-label">\${w.weekStart.slice(5)}</div>
    </div>\`;
  }).join('');
})();

(function(){
  const rows = (DATA.combined.primaryCounts || []).filter(c => c.id !== 'other').slice(0, 8);
  const max = Math.max(...rows.map(r => r.count), 1);
  document.getElementById('themeBars').innerHTML = rows.map(r => \`
    <div class="bar-row">
      <div class="bar-label" title="\${esc(r.name)}">\${esc(r.name.replace(' / ', ' · '))}</div>
      <div class="bar-track"><div class="bar-fill" data-w="\${(100*r.count/max).toFixed(1)}%"></div></div>
      <div class="bar-val">\${r.count}</div>
    </div>\`).join('');
  requestAnimationFrame(() => document.querySelectorAll('#themeBars .bar-fill').forEach(el => { el.style.width = el.dataset.w; }));
})();

document.getElementById('wordCloud').innerHTML = DATA.words.slice(0, 36).map(w =>
  \`<span class="word"><b>\${esc(w.word)}</b> · \${w.count}</span>\`
).join('');

(function(){
  const lb = DATA.lengthBuckets.all;
  const total = lb.short + lb.medium + lb.long;
  const versions = DATA.versions.slice(0, 6);
  document.getElementById('auxStats').innerHTML = \`
    <div class="bars" style="margin-bottom:16px">
      \${[['Short (<80 chars)', lb.short],['Medium (80–249)', lb.medium],['Long (250+)', lb.long]].map(([label, n]) => \`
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

(function(){
  const rows = DATA.issueDetails.filter(i => i.id !== 'other').slice(0, 8);
  const max = Math.max(...rows.map(r => Math.max(r.oneStar, r.twoStar)), 1);
  document.getElementById('vsThemeBars').innerHTML = rows.map(r => \`
    <div style="margin-bottom:10px">
      <div class="bar-label" style="margin-bottom:4px">\${esc(r.name)}</div>
      <div class="bar-row" style="grid-template-columns: 52px 1fr 40px">
        <div class="faint">1-star</div>
        <div class="bar-track"><div class="bar-fill one" data-w="\${(100*r.oneStar/max).toFixed(1)}%"></div></div>
        <div class="bar-val">\${r.oneStar}</div>
      </div>
      <div class="bar-row" style="grid-template-columns: 52px 1fr 40px; margin-top:4px">
        <div class="faint">2-star</div>
        <div class="bar-track"><div class="bar-fill two" data-w="\${(100*r.twoStar/max).toFixed(1)}%"></div></div>
        <div class="bar-val">\${r.twoStar}</div>
      </div>
    </div>\`).join('');
  requestAnimationFrame(() => document.querySelectorAll('#vsThemeBars .bar-fill').forEach(el => { el.style.width = el.dataset.w; }));
})();

(function(){
  const rows = DATA.signalLexicon || [];
  if (!rows.length) return;
  const max = Math.max(...rows.map(r => r.count), 1);
  document.getElementById('signalBars').innerHTML = rows.map(r => \`
    <div class="bar-row">
      <div class="bar-label" title="\${esc(r.name)}">\${esc(r.name)}</div>
      <div class="bar-track"><div class="bar-fill" data-w="\${(100*r.count/max).toFixed(1)}%"></div></div>
      <div class="bar-val">\${r.count} · \${r.pct}%</div>
    </div>\`).join('');
  requestAnimationFrame(() => document.querySelectorAll('#signalBars .bar-fill').forEach(el => { el.style.width = el.dataset.w; }));
})();

const PAGE = 25;
const issueState = {};
let severityFilter = 'all';

document.getElementById('severityChips').innerHTML = ['all','P0','P1','P2'].map(v =>
  \`<button type="button" class="chip-btn \${v==='all'?'active':''}" data-sev="\${v}">\${v==='all'?'All priorities':v}</button>\`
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
    return \`
    <article class="issue \${open}" id="issue-\${issue.id}" data-id="\${issue.id}">
      <div class="sev-bar \${issue.severity}"><i></i></div>
      <div class="issue-head" data-toggle="\${issue.id}">
        <div>
          <h3 class="issue-title">\${esc(issue.name)}</h3>
          <p class="issue-summary">\${esc(issue.summary)}</p>
          <div class="issue-meta">
            <span class="badge \${issue.severity}">\${issue.severity}</span>
            <span class="badge neutral">Owner: \${esc(issue.ownerHint)}</span>
            <span class="badge neutral">1-star \${issue.oneStar}</span>
            <span class="badge neutral">2-star \${issue.twoStar}</span>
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
              \${STAR(r.score)}
              <span class="faint">\${esc(r.date)}</span>
              <span class="faint">\${esc(r.userName)}</span>
              <span class="faint">Helpful \${r.thumbsUp}</span>
              <span class="faint">v\${esc(r.version || '—')}</span>
            </div>
            <p class="review-text">\${esc(r.text)}</p>
          </div>\`).join('') || '<p class="muted">No reviews in this primary bucket.</p>'}
        <div class="detail-cols">
          <div class="detail-box">
            <h4>Likely root causes</h4>
            <ul>\${(issue.rootCauses||[]).map(x=>\`<li>\${esc(x)}</li>\`).join('') || '<li>TBD from telemetry</li>'}</ul>
          </div>
          <div class="detail-box">
            <h4>How to verify / repro</h4>
            <ul>\${(issue.howToVerify||[]).map(x=>\`<li>\${esc(x)}</li>\`).join('') || '<li>TBD</li>'}</ul>
          </div>
          <div class="detail-box">
            <h4>Done when</h4>
            <ul>\${(issue.doneWhen||[]).map(x=>\`<li>\${esc(x)}</li>\`).join('') || '<li>TBD</li>'}</ul>
          </div>
          <div class="detail-box">
            <h4>Telemetry to add / watch</h4>
            <ul>\${(issue.telemetry||[]).map(x=>\`<li><span class="mono">\${esc(x)}</span></li>\`).join('') || '<li>TBD</li>'}</ul>
          </div>
        </div>
        <div class="detail-box" style="margin-top:12px">
          <h4>Top customer evidence</h4>
          \${(issue.evidence||[]).map(q => \`<div class="quote">\${STAR(q.score)} <span class="faint">\${esc(q.date)} · helpful \${q.thumbsUp}</span><br>\${esc(q.text)}</div>\`).join('') || '<p class="muted">No long evidence quotes.</p>'}
        </div>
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
document.getElementById('expandAll').addEventListener('click', () => {
  DATA.issueDetails.forEach(i => { issueState[i.id] = { open: true, shown: issueState[i.id]?.shown || PAGE }; });
  renderIssues(); toast('Expanded all issue themes');
});
document.getElementById('collapseAll').addEventListener('click', () => {
  DATA.issueDetails.forEach(i => { issueState[i.id] = { open: false, shown: issueState[i.id]?.shown || PAGE }; });
  renderIssues();
});
renderIssues();

document.getElementById('playbookList').innerHTML = DATA.fixPlan.map(f => \`
  <article class="playbook-card" id="\${esc(f.id)}">
    <div class="issue-meta" style="margin-bottom:8px">
      <span class="badge \${f.priority}">\${f.priority}</span>
      <span class="badge neutral">\${esc(f.theme)}</span>
      <span class="badge neutral">\${f.reviews} primary reviews</span>
      <a class="badge neutral" href="#issue-\${esc(f.issueId||'')}">Open issue detail</a>
    </div>
    <h3>\${esc(f.title)}</h3>
    <div class="detail-cols">
      <div class="detail-box">
        <h4>Root causes to investigate</h4>
        <ul>\${(f.rootCauses||[]).map(x=>\`<li>\${esc(x)}</li>\`).join('')}</ul>
      </div>
      <div class="detail-box">
        <h4>How engineering should verify</h4>
        <ul>\${(f.howToVerify||[]).map(x=>\`<li>\${esc(x)}</li>\`).join('')}</ul>
      </div>
    </div>
    <table style="width:100%;border-collapse:collapse;margin-top:12px;font-size:0.92rem">
      <thead><tr><th style="text-align:left;padding:8px 10px;color:var(--faint);font-size:11px;letter-spacing:.08em;text-transform:uppercase">Owner</th><th style="text-align:left;padding:8px 10px;color:var(--faint);font-size:11px;letter-spacing:.08em;text-transform:uppercase">Fix action</th><th style="text-align:left;padding:8px 10px;color:var(--faint);font-size:11px;letter-spacing:.08em;text-transform:uppercase">Done when</th></tr></thead>
      <tbody>
        \${f.actions.map(a => \`<tr>
          <td style="padding:8px 10px;border-bottom:1px solid rgba(255,255,255,.06);vertical-align:top">\${esc(a[0])}</td>
          <td style="padding:8px 10px;border-bottom:1px solid rgba(255,255,255,.06);vertical-align:top">\${esc(a[1])}</td>
          <td style="padding:8px 10px;border-bottom:1px solid rgba(255,255,255,.06);vertical-align:top;color:var(--muted)">\${esc(a[2]||'')}</td>
        </tr>\`).join('')}
      </tbody>
    </table>
    <div class="detail-box" style="margin-top:12px">
      <h4>Telemetry</h4>
      <div>\${(f.telemetry||[]).map(t => \`<span class="chip" style="margin:0 6px 6px 0"><span class="mono">\${esc(t)}</span></span>\`).join('')}</div>
    </div>
    <div class="detail-box" style="margin-top:12px">
      <h4>Customer evidence</h4>
      \${(f.evidence||[]).slice(0,4).map(q => \`<div class="quote">\${STAR(q.score)} <span class="faint">\${esc(q.date)}</span><br>\${esc(q.text)}</div>\`).join('')}
    </div>
  </article>\`).join('');

document.getElementById('fixList').innerHTML = DATA.fixPlan.map(f => \`
  <div class="fix">
    <div class="issue-meta" style="margin-bottom:8px">
      <span class="badge \${f.priority}">\${f.priority}</span>
      <span class="badge neutral">\${esc(f.theme)}</span>
      <span class="badge neutral">\${f.reviews} primary reviews</span>
      <a class="badge neutral" href="#\${esc(f.id)}">Playbook</a>
    </div>
    <h3 style="margin:0 0 4px;font-family:var(--font-display);letter-spacing:-0.02em;font-weight:700">\${esc(f.title)}</h3>
    <table>
      <thead><tr><th>Owner</th><th>Action</th><th>Done when</th></tr></thead>
      <tbody>\${f.actions.map(a => \`<tr><td>\${esc(a[0])}</td><td>\${esc(a[1])}</td><td>\${esc(a[2]||'')}</td></tr>\`).join('')}</tbody>
    </table>
  </div>\`).join('');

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
  const sort = document.getElementById('sortFilter').value;
  let rows = DATA.reviews.filter(r => {
    if (score !== 'all' && String(r.score) !== score) return false;
    if (theme !== 'all' && r.primary !== theme) return false;
    if (!q) return true;
    return (r.text + ' ' + r.userName + ' ' + (r.version||'') + ' ' + r.primaryName).toLowerCase().includes(q);
  });
  rows = rows.slice().sort((a,b) => {
    if (sort === 'date-asc') return a.date.localeCompare(b.date);
    if (sort === 'thumbs-desc') return b.thumbsUp - a.thumbsUp;
    if (sort === 'len-desc') return (b.text||'').length - (a.text||'').length;
    return b.date.localeCompare(a.date);
  });
  return { rows, q };
}
function highlight(text, q) {
  const safe = esc(text);
  if (!q) return safe;
  const re = new RegExp('(' + q.replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&') + ')', 'ig');
  return safe.replace(re, '<mark>$1</mark>');
}
function renderExplorer() {
  const { rows, q } = filteredReviews();
  document.getElementById('explorerCount').textContent =
    \`Showing \${Math.min(rows.length, (explorerPage+1)*EX_PAGE).toLocaleString()} of \${rows.length.toLocaleString()} matching comments (dataset total \${DATA.reviews.length.toLocaleString()})\`;
  const slice = rows.slice(0, (explorerPage + 1) * EX_PAGE);
  document.getElementById('explorerBody').innerHTML = slice.map(r => \`
    <tr>
      <td>\${esc(r.date)}</td>
      <td>\${STAR(r.score)}</td>
      <td>\${esc(r.primaryName)}</td>
      <td>\${esc(r.userName)}</td>
      <td>\${r.thumbsUp}</td>
      <td>\${esc(r.version || '—')}</td>
      <td class="text-cell">\${highlight(r.text, q)}</td>
    </tr>\`).join('');
  let moreBtn = document.getElementById('exMore');
  if (slice.length < rows.length) {
    if (!moreBtn) {
      moreBtn = document.createElement('button');
      moreBtn.id = 'exMore'; moreBtn.className = 'show-more'; moreBtn.type = 'button';
      document.getElementById('explorer').appendChild(moreBtn);
      moreBtn.addEventListener('click', () => { explorerPage++; renderExplorer(); });
    }
    moreBtn.style.display = '';
    moreBtn.textContent = \`Load more comments (\${rows.length - slice.length} remaining)\`;
  } else if (moreBtn) moreBtn.style.display = 'none';
}
['q','scoreFilter','themeFilter','sortFilter'].forEach(id => {
  document.getElementById(id).addEventListener('input', () => { explorerPage = 0; renderExplorer(); });
  document.getElementById(id).addEventListener('change', () => { explorerPage = 0; renderExplorer(); });
});
renderExplorer();

document.getElementById('exportCsv').addEventListener('click', () => {
  const { rows } = filteredReviews();
  const escCsv = (s) => '"' + String(s ?? '').replace(/"/g, '""') + '"';
  const lines = [['score','date','theme','userName','thumbsUp','version','text'].join(',')].concat(
    rows.map(r => [r.score, r.date, r.primaryName, r.userName, r.thumbsUp, r.version, r.text].map(escCsv).join(','))
  );
  const blob = new Blob([lines.join('\\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'hdfc-filtered-reviews.csv';
  a.click();
  URL.revokeObjectURL(a.href);
  toast('Exported ' + rows.length.toLocaleString() + ' comments');
});

document.addEventListener('keydown', (e) => {
  if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA' && document.activeElement?.tagName !== 'SELECT') {
    e.preventDefault();
    document.getElementById('q').focus();
  }
});

const sections = ['overview','insights','trends','issues','platforms','playbook','fix','explorer'];

/* Platforms / iOS / Play Console */
(function(){
  const x = DATA.crossPlatform;
  if (!x) {
    document.getElementById('platforms').style.display = 'none';
    return;
  }
  document.getElementById('platformKpis').innerHTML = [
    { label: 'Android low-star (public)', value: x.android.count.toLocaleString(), sub: \`1★ \${x.android.byScore[1]} · 2★ \${x.android.byScore[2]}\`, cls: 'teal' },
    { label: 'iOS low-star (public API)', value: x.ios.count.toLocaleString(), sub: \`1★ \${x.ios.byScore[1]} · 2★ \${x.ios.byScore[2]}\`, cls: 'accent' },
    { label: 'Android developer replies', value: (x.android.developerReplies?.withReplyPct || 0) + '%', sub: 'of public low-star reviews', cls: 'accent' },
    { label: 'Play Console device export', value: x.playConsole?.available ? 'Ready' : 'Needs secret', sub: x.playConsole?.available ? 'Connected' : 'Bind GOOGLE_PLAY_SERVICE_ACCOUNT_JSON', cls: 'danger' },
  ].map(s => \`<div class="stat \${s.cls}"><div class="label">\${esc(s.label)}</div><div class="value" style="font-size:1.7rem">\${esc(s.value)}</div><div class="sub">\${esc(s.sub)}</div></div>\`).join('');

  const iosThemes = x.ios.themes || [];
  const maxI = Math.max(...iosThemes.map(t => t.count), 1);
  document.getElementById('iosThemeBars').innerHTML = iosThemes.slice(0, 8).map(t => \`
    <div class="bar-row">
      <div class="bar-label">\${esc(t.name)}</div>
      <div class="bar-track"><div class="bar-fill" data-w="\${(100*t.count/maxI).toFixed(1)}%"></div></div>
      <div class="bar-val">\${t.count}</div>
    </div>\`).join('');
  requestAnimationFrame(() => document.querySelectorAll('#iosThemeBars .bar-fill').forEach(el => { el.style.width = el.dataset.w; }));
  document.getElementById('iosApiNote').textContent = x.ios.apiNote || x.parity?.iosApiCap || '';

  const dr = x.android.developerReplies || {};
  const vers = (x.android.versions || []).slice(0, 6);
  document.getElementById('androidEnrich').innerHTML = \`
    <p class="muted" style="margin-top:0">Public feed already includes developer replies (~\${dr.withReplyPct}%) and app version (~\${vers[0] ? 'yes' : 'partial'}). Device model / OS still need Console.</p>
    <div class="faint" style="margin:8px 0">Generic template reply rate: <strong style="color:var(--text)">\${dr.genericTemplatePct || 0}%</strong></div>
    <div class="bars">
      \${vers.map(v => \`
        <div class="bar-row">
          <div class="bar-label">v\${esc(v.version)}</div>
          <div class="bar-track"><div class="bar-fill" style="width:\${v.pct}%"></div></div>
          <div class="bar-val">\${v.count}</div>
        </div>\`).join('')}
    </div>
    <div class="faint" style="margin-top:10px">Sample bank replies</div>
    \${(dr.sampleReplies||[]).slice(0,3).map(s => \`<div class="quote">\${STAR(s.score)} <span class="faint">\${esc(s.date)}</span><br><strong style="color:var(--text)">Review:</strong> \${esc(s.review)}<br><strong style="color:var(--accent2)">Reply:</strong> \${esc(s.reply)}</div>\`).join('')}
  \`;

  const pc = x.playConsole || {};
  document.getElementById('playConsoleStatus').innerHTML = pc.available
    ? \`<p class="muted">Play Console connected. Exported reviews: <strong>\${pc.count || 'see play-console-export.json'}</strong>.</p>\`
    : \`<p class="muted" style="margin-top:0"><strong style="color:var(--accent)">Not connected.</strong> \${esc(pc.reason || 'No service-account secret bound')}.</p>
       <ul style="color:var(--muted);font-size:0.92rem">
         <li>Device model + Android OS per review are <em>not</em> in the public API</li>
         <li>Bind Cursor secret <span class="mono">GOOGLE_PLAY_SERVICE_ACCOUNT_JSON</span></li>
         <li>Then run <span class="mono">node fetch-play-console.mjs</span> (see <span class="mono">PLAY-CONSOLE.md</span>)</li>
         <li>Until then, use public reply + version enrichment above</li>
       </ul>\`;

  document.getElementById('iosSamples').innerHTML = (x.ios.samples || []).slice(0, 12).map(s => \`
    <div class="review">
      <div class="review-top">
        \${STAR(s.score)}
        <span class="faint">\${esc(s.date)}</span>
        <span class="faint">v\${esc(s.version || '—')}</span>
        <span class="badge neutral">\${esc(s.primaryName || '')}</span>
      </div>
      \${s.title ? \`<div style="font-weight:700;margin-bottom:4px">\${esc(s.title)}</div>\` : ''}
      <p class="review-text">\${esc(s.text)}</p>
    </div>\`).join('') || '<p class="muted">No iOS samples.</p>';
})();

const navLinks = [...document.querySelectorAll('#navLinks a')];
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const id = entry.target.id;
    navLinks.forEach(a => a.classList.toggle('active', a.dataset.nav === id));
  });
}, { rootMargin: '-30% 0px -55% 0px', threshold: 0.01 });
sections.forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });

document.getElementById('footerNote').innerHTML =
  \`Source: \${esc(m.note)} Generated \${esc(m.generatedLabel)}. Fonts: Bricolage Grotesque + Plus Jakarta Sans (embedded). Android + iOS public 1★/2★ (200d) embedded; Play Console device export optional via PLAY-CONSOLE.md.\`;
</script>
</body>
</html>`;

fs.writeFileSync('./dashboard.html', html);
console.log('Wrote dashboard.html', (fs.statSync('./dashboard.html').size / 1024 / 1024).toFixed(2), 'MB');
