import fs from 'fs';

const data = fs.readFileSync('./dashboard-data.json', 'utf8');
const fontDisplay = fs.readFileSync('./fonts/BricolageGrotesque.woff2.b64', 'utf8');
const fontBody = fs.readFileSync('./fonts/PlusJakartaSans.woff2.b64', 'utf8');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>HDFC Bank App — Android + iOS Low-Star Intelligence</title>
<style>
@font-face {
  font-family: "Bricolage Grotesque";
  src: url("data:font/woff2;base64,${fontDisplay}") format("woff2");
  font-weight: 200 800; font-style: normal; font-display: swap;
}
@font-face {
  font-family: "Plus Jakarta Sans";
  src: url("data:font/woff2;base64,${fontBody}") format("woff2");
  font-weight: 200 800; font-style: normal; font-display: swap;
}
:root, [data-theme="light"] {
  --bg: #f3f8ff;
  --bg2: #eef7f2;
  --surface: #ffffff;
  --surface2: #f7fbff;
  --stroke: rgba(15, 50, 80, 0.12);
  --text: #12263a;
  --muted: #4d6478;
  --faint: #7a90a4;
  --accent: #ff8a3d;
  --accent2: #0f9f8a;
  --danger: #e5484d;
  --info: #2f80ed;
  --one: #e5484d;
  --two: #f5a524;
  --android: #1faa59;
  --android-dim: rgba(31, 170, 89, 0.12);
  --android-border: rgba(31, 170, 89, 0.35);
  --ios: #2f80ed;
  --ios-dim: rgba(47, 128, 237, 0.12);
  --ios-border: rgba(47, 128, 237, 0.35);
  --nav-bg: rgba(255, 255, 255, 0.86);
  --bar-bg: rgba(255, 255, 255, 0.9);
  --panel-shadow: 0 10px 30px rgba(18, 48, 80, 0.08);
  --grid-line: rgba(18, 48, 80, 0.05);
  --table-head: #e8f2ff;
  --radius: 18px;
  --font-display: "Bricolage Grotesque", "Segoe UI", sans-serif;
  --font-body: "Plus Jakarta Sans", "Segoe UI", sans-serif;
  --hero-grad: linear-gradient(120deg, #1faa59, #ff8a3d 45%, #2f80ed);
  --bg-glow-a: rgba(31, 170, 89, 0.18);
  --bg-glow-b: rgba(47, 128, 237, 0.16);
  --bg-glow-c: rgba(255, 138, 61, 0.12);
}
[data-theme="dark"] {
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
  --android: #3ddc84;
  --android-dim: rgba(61, 220, 132, 0.14);
  --android-border: rgba(61, 220, 132, 0.38);
  --ios: #64b5f6;
  --ios-dim: rgba(100, 181, 246, 0.14);
  --ios-border: rgba(100, 181, 246, 0.4);
  --nav-bg: rgba(12, 26, 36, 0.82);
  --bar-bg: rgba(8, 20, 28, 0.88);
  --panel-shadow: 0 0 0 1px var(--stroke);
  --grid-line: rgba(255,255,255,0.035);
  --table-head: #153044;
  --hero-grad: linear-gradient(120deg, var(--android), var(--accent), var(--ios));
  --bg-glow-a: rgba(61, 220, 132, 0.12);
  --bg-glow-b: rgba(100, 181, 246, 0.14);
  --bg-glow-c: rgba(244, 184, 97, 0.1);
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  font-family: var(--font-body);
  font-size: 15px; line-height: 1.5; color: var(--text);
  -webkit-font-smoothing: antialiased;
  background:
    radial-gradient(1100px 560px at 6% -10%, var(--bg-glow-a), transparent 55%),
    radial-gradient(900px 520px at 96% 0%, var(--bg-glow-b), transparent 50%),
    radial-gradient(700px 420px at 50% 100%, var(--bg-glow-c), transparent 55%),
    linear-gradient(180deg, var(--bg) 0%, var(--bg2) 48%, var(--bg) 100%);
  min-height: 100vh;
  transition: background .35s ease, color .25s ease;
}
body::before {
  content: ""; position: fixed; inset: 0; pointer-events: none; opacity: 0.35; z-index: 0;
  background-image:
    linear-gradient(var(--grid-line) 1px, transparent 1px),
    linear-gradient(90deg, var(--grid-line) 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: radial-gradient(ellipse at center, black 18%, transparent 72%);
}
a { color: var(--accent2); text-decoration: none; }
a:hover { text-decoration: underline; }
.wrap { position: relative; z-index: 1; max-width: 1240px; margin: 0 auto; padding: 24px 20px 88px; }

.topnav {
  display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between;
  margin-bottom: 18px; padding: 10px 12px 10px 14px; border: 1px solid var(--stroke);
  border-radius: 999px; background: var(--nav-bg); backdrop-filter: blur(14px);
  position: sticky; top: 12px; z-index: 40; box-shadow: var(--panel-shadow);
}
.theme-toggle {
  border: 1px solid var(--stroke); background: var(--surface2); color: var(--text);
  border-radius: 999px; padding: 8px 12px; font: inherit; font-size: 12px; font-weight: 700;
  cursor: pointer; display: inline-flex; align-items: center; gap: 6px; white-space: nowrap;
  box-shadow: var(--panel-shadow);
}
.theme-toggle:hover { border-color: var(--accent2); color: var(--accent2); background: var(--surface); }
.brand-pill {
  display: flex; align-items: center; gap: 10px;
  font-family: var(--font-display); font-weight: 700; font-size: 0.98rem; letter-spacing: -0.02em;
}
.brand-mark {
  width: 34px; height: 34px; border-radius: 11px;
  background: linear-gradient(135deg, var(--android), #f4b861 48%, var(--ios));
  display: grid; place-items: center; font-size: 12px; font-weight: 800; color: #071018;
  font-family: var(--font-display);
}
.nav-links { display: flex; flex-wrap: wrap; gap: 4px; }
.nav-links a {
  color: var(--muted); font-size: 13px; font-weight: 600; padding: 8px 12px; border-radius: 999px;
  text-decoration: none; transition: color .2s, background .2s, box-shadow .2s;
}
.nav-links a:hover, .nav-links a.active { color: var(--text); background: color-mix(in srgb, var(--accent2) 10%, transparent); }
.nav-links a.active { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--accent2) 45%, transparent); color: var(--accent2); }

.platform-bar {
  display: flex; flex-wrap: wrap; gap: 8px; align-items: center;
  margin: 0 0 28px; padding: 8px 10px; border-radius: 16px;
  background: var(--bar-bg); border: 1px solid var(--stroke);
  position: sticky; top: 74px; z-index: 35; backdrop-filter: blur(14px);
  box-shadow: var(--panel-shadow);
}
.platform-bar .hint { color: var(--faint); font-size: 12px; font-weight: 600; margin: 0 6px 0 8px; }
.range-bar {
  position: sticky; top: 118px; z-index: 34; backdrop-filter: blur(14px);
  display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
  padding: 10px 18px; margin: 0 auto 8px; max-width: 1180px;
  border: 1px solid var(--stroke); border-radius: 14px; background: var(--bar-bg);
}
.range-bar .hint { color: var(--faint); font-size: 12px; font-weight: 600; margin-right: 4px; }
.range-btn {
  border: 1px solid var(--stroke); background: transparent; color: var(--muted);
  border-radius: 999px; padding: 6px 12px; font: 600 12px/1.2 var(--font-body);
  cursor: pointer;
}
.range-btn:hover { color: var(--text); border-color: color-mix(in srgb, var(--accent2) 40%, transparent); }
.range-btn.active { color: #fff; background: var(--accent2); border-color: var(--accent2); }
.range-bar select {
  border: 1px solid var(--stroke); background: var(--surface); color: var(--text);
  border-radius: 999px; padding: 6px 12px; font: 600 12px/1.2 var(--font-body);
}

.plat-btn {
  border: 1px solid var(--stroke); background: var(--surface); color: var(--muted);
  border-radius: 12px; padding: 10px 16px; font: inherit; font-size: 13px; font-weight: 700;
  cursor: pointer; transition: .2s ease; display: inline-flex; align-items: center; gap: 8px;
}
.plat-btn:hover { color: var(--text); border-color: color-mix(in srgb, var(--accent2) 45%, transparent); background: var(--surface2); }
.plat-btn.active[data-plat="all"] { color: #fff; background: var(--accent); border-color: var(--accent); }
.plat-btn.active[data-plat="android"] { color: #fff; background: var(--android); border-color: var(--android); }
.plat-btn.active[data-plat="ios"] { color: #fff; background: var(--ios); border-color: var(--ios); }
.plat-count {
  font-size: 11px; font-weight: 800; padding: 2px 7px; border-radius: 999px;
  background: color-mix(in srgb, var(--muted) 16%, transparent); font-variant-numeric: tabular-nums;
}
.plat-btn.active .plat-count { background: rgba(255,255,255,0.22); color: inherit; }

.hero { margin: 6px 0 22px; animation: rise .7s ease both; scroll-margin-top: 150px; }
.eyebrow {
  display: inline-flex; align-items: center; gap: 8px;
  color: var(--accent2); font-size: 11px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase;
}
.hero h1 {
  font-family: var(--font-display); font-weight: 700; letter-spacing: -0.035em;
  font-size: clamp(2rem, 4.6vw, 3.2rem); line-height: 1.08; margin: 14px 0 14px; max-width: 22ch;
}
.hero h1 span {
  background: var(--hero-grad);
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.hero-lead { color: var(--muted); font-size: 1.02rem; max-width: 70ch; line-height: 1.6; margin: 0 0 16px; }
.meta-row { display: flex; flex-wrap: wrap; gap: 8px; }
.chip {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 7px 12px; border-radius: 999px; border: 1px solid var(--stroke);
  background: var(--surface); color: var(--muted); font-size: 12px; font-weight: 600;
  box-shadow: var(--panel-shadow);
}
.chip strong { color: var(--text); font-weight: 700; font-variant-numeric: tabular-nums; }
kbd, code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.9em;
  background: var(--surface2);
  border: 1px solid var(--stroke);
  border-radius: 6px;
  padding: 1px 6px;
  color: var(--text);
}

.lane-grid {
  display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 8px 0 28px;
}
@media (max-width: 900px) { .lane-grid { grid-template-columns: 1fr; } }

.lane {
  position: relative; overflow: hidden;
  border-radius: 22px; padding: 20px 20px 18px;
  background: var(--surface);
  box-shadow: var(--panel-shadow);
  animation: rise .65s ease both;
}
.lane.android {
  background:
    linear-gradient(160deg, var(--android-dim), transparent 42%),
    var(--surface);
  box-shadow: 0 0 0 1px var(--android-border), var(--panel-shadow);
}
.lane.ios {
  background:
    linear-gradient(160deg, var(--ios-dim), transparent 42%),
    var(--surface);
  box-shadow: 0 0 0 1px var(--ios-border), var(--panel-shadow);
}
.lane::before {
  content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 4px;
}
.lane.android::before { background: linear-gradient(180deg, var(--android), #1faa59); }
.lane.ios::before { background: linear-gradient(180deg, var(--ios), #2f7ec7); }
.lane-head {
  display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px;
}
.lane-title {
  display: flex; align-items: center; gap: 10px;
  font-family: var(--font-display); font-weight: 700; font-size: 1.2rem; letter-spacing: -0.02em;
}
.lane-icon {
  width: 36px; height: 36px; border-radius: 11px; display: grid; place-items: center;
  font-size: 15px; font-weight: 800; font-family: var(--font-display);
}
.lane.android .lane-icon { background: var(--android-dim); color: var(--android); }
.lane.ios .lane-icon { background: var(--ios-dim); color: var(--ios); }
.lane-kicker { color: var(--faint); font-size: 12px; font-weight: 600; }
.lane-metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 14px; }
.lane-metric {
  padding: 12px; border-radius: 14px; background: var(--surface2); border: 1px solid var(--stroke);
}
.lane-metric .lm-label { color: var(--faint); font-size: 10px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
.lane-metric .lm-value {
  font-family: var(--font-display); font-size: 1.55rem; font-weight: 700; letter-spacing: -0.03em;
  margin-top: 4px; font-variant-numeric: tabular-nums; line-height: 1;
}
.lane.android .lane-metric .lm-value { color: var(--android); }
.lane.ios .lane-metric .lm-value { color: var(--ios); }
.lane-metric .lm-sub { color: var(--muted); font-size: 11px; margin-top: 6px; }
.lane-themes { display: flex; flex-direction: column; gap: 8px; }
.mini-bar { display: grid; grid-template-columns: 1fr 48px; gap: 8px; align-items: center; }
.mini-bar .name { font-size: 12px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mini-bar .track { height: 7px; border-radius: 999px; background: color-mix(in srgb, var(--muted) 18%, transparent); overflow: hidden; grid-column: 1 / -1; }
.mini-bar .fill { height: 100%; border-radius: 999px; width: 0; transition: width 1s cubic-bezier(.2,.8,.2,1); }
.lane.android .mini-bar .fill { background: linear-gradient(90deg, #1faa59, var(--android)); }
.lane.ios .mini-bar .fill { background: linear-gradient(90deg, #2f7ec7, var(--ios)); }
.mini-bar .val { font-size: 11px; font-weight: 700; text-align: right; font-variant-numeric: tabular-nums; color: var(--text); }
.lane-foot { margin-top: 14px; display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.lane-link {
  font-size: 12px; font-weight: 700; padding: 7px 12px; border-radius: 999px;
  border: 1px solid var(--stroke); color: var(--text); text-decoration: none;
  background: var(--surface2);
}
.lane.android .lane-link:hover { border-color: var(--android); color: var(--android); text-decoration: none; }
.lane.ios .lane-link:hover { border-color: var(--ios); color: var(--ios); text-decoration: none; }

.section { margin: 44px 0; scroll-margin-top: 150px; }
.section[data-platform] { transition: opacity .25s ease; }
body.view-android .section[data-platform="ios"],
body.view-ios .section[data-platform="android"] { display: none; }
body.view-android #compare,
body.view-ios #compare { display: none; }
body.view-android .lane-grid .lane.ios,
body.view-ios .lane-grid .lane.android { opacity: 0.35; filter: grayscale(0.4); transform: scale(0.985); }
.section-head { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
.section-head h2 {
  font-family: var(--font-display); font-size: clamp(1.4rem, 2.8vw, 1.9rem);
  letter-spacing: -0.03em; margin: 0; font-weight: 700;
}
.section-head p { margin: 6px 0 0; color: var(--muted); font-size: 0.95rem; max-width: 62ch; }

.platform-tag {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 11px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase;
  padding: 5px 10px; border-radius: 999px;
}
.platform-tag.android { color: var(--android); background: var(--android-dim); border: 1px solid var(--android-border); }
.platform-tag.ios { color: var(--ios); background: var(--ios-dim); border: 1px solid var(--ios-border); }
.platform-tag.shared { color: var(--accent); background: rgba(244,184,97,0.12); border: 1px solid rgba(244,184,97,0.35); }

.grid { display: grid; gap: 14px; }
.grid-4 { grid-template-columns: repeat(4, 1fr); }
.grid-3 { grid-template-columns: repeat(3, 1fr); }
.grid-2 { grid-template-columns: repeat(2, 1fr); }
@media (max-width: 980px) {
  .grid-4 { grid-template-columns: repeat(2, 1fr); }
  .grid-3, .grid-2 { grid-template-columns: 1fr; }
  .topnav { border-radius: 20px; }
  .lane-metrics { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 560px) {
  .grid-4 { grid-template-columns: 1fr; }
  .hero h1 { max-width: none; }
  .lane-metrics { grid-template-columns: 1fr; }
}

.stat {
  padding: 18px; border-radius: var(--radius); background: var(--surface);
  box-shadow: var(--panel-shadow); position: relative; overflow: hidden;
  transition: transform .25s ease, box-shadow .25s ease;
  border: 1px solid var(--stroke);
}
.stat:hover { transform: translateY(-2px); box-shadow: 0 0 0 1px var(--accent2), var(--panel-shadow); }
.stat .label { color: var(--muted); font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.09em; }
.stat .value {
  font-family: var(--font-display); font-size: 2.1rem; font-weight: 700; letter-spacing: -0.04em;
  margin-top: 8px; font-variant-numeric: tabular-nums; line-height: 1;
}
.stat .sub { color: var(--faint); font-size: 12px; margin-top: 8px; line-height: 1.35; }
.stat.accent .value { color: var(--accent); }
.stat.teal .value { color: var(--accent2); }
.stat.danger .value { color: var(--danger); }
.stat.android .value { color: var(--android); }
.stat.ios .value { color: var(--ios); }

.panel {
  background: var(--surface); border-radius: var(--radius);
  box-shadow: var(--panel-shadow); padding: 18px; border: 1px solid var(--stroke);
}
.panel.android-panel { border-color: var(--android-border); }
.panel.ios-panel { border-color: var(--ios-border); }
.panel.meta-panel {
  border-color: rgba(255, 138, 61, 0.35);
  background:
    linear-gradient(135deg, rgba(255,138,61,0.08), rgba(47,128,237,0.06) 50%, rgba(31,170,89,0.08)),
    var(--surface);
}
.coverage-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
@media (max-width: 900px) { .coverage-grid { grid-template-columns: repeat(2, 1fr); } }
.coverage-card {
  padding: 14px; border-radius: 14px; border: 1px solid var(--stroke); background: var(--surface2);
}
.coverage-card .c-label { font-size: 11px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--faint); }
.coverage-card .c-value { font-family: var(--font-display); font-size: 1.55rem; font-weight: 700; margin-top: 6px; letter-spacing: -0.03em; }
.coverage-card .c-sub { color: var(--muted); font-size: 12px; margin-top: 6px; line-height: 1.4; }
.coverage-card.ok .c-value { color: var(--android); }
.coverage-card.warn .c-value { color: var(--accent); }
.coverage-card.missing .c-value { color: var(--danger); }
.panel h3 {
  font-family: var(--font-display); font-size: 1.05rem; margin: 0 0 12px;
  letter-spacing: -0.02em; font-weight: 700;
}
.muted { color: var(--muted); }
.faint { color: var(--faint); font-size: 12px; }

.insight {
  padding: 16px; border-radius: 16px;
  background: linear-gradient(165deg, var(--surface2) 0%, var(--surface) 70%);
  border: 1px solid var(--stroke); height: 100%;
  box-shadow: var(--panel-shadow);
}
.insight .n { font-family: var(--font-display); color: var(--accent); font-size: 12px; font-weight: 700; letter-spacing: 0.12em; }
.insight h4 { margin: 8px 0; font-size: 1.02rem; letter-spacing: -0.02em; font-family: var(--font-display); font-weight: 700; }
.insight p { margin: 0; color: var(--muted); font-size: 0.92rem; line-height: 1.55; }

.bars { display: flex; flex-direction: column; gap: 10px; }
.bar-row { display: grid; grid-template-columns: minmax(150px, 240px) 1fr 56px; gap: 10px; align-items: center; }
.bar-label { font-size: 13px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bar-track { height: 10px; border-radius: 999px; background: color-mix(in srgb, var(--muted) 18%, transparent); overflow: hidden; }
.bar-fill {
  height: 100%; border-radius: 999px; width: 0;
  background: linear-gradient(90deg, var(--accent2), var(--accent));
  transition: width 1s cubic-bezier(.2,.8,.2,1);
}
.bar-fill.one { background: linear-gradient(90deg, #ff8a8a, var(--one)); }
.bar-fill.two { background: linear-gradient(90deg, #ffd089, var(--two)); }
.bar-fill.android { background: linear-gradient(90deg, #1faa59, var(--android)); }
.bar-fill.ios { background: linear-gradient(90deg, #2f7ec7, var(--ios)); }
.bar-val { font-size: 12px; font-weight: 700; text-align: right; font-variant-numeric: tabular-nums; }

.week-chart {
  display: grid; grid-auto-flow: column; grid-auto-columns: minmax(28px, 1fr);
  gap: 6px; align-items: end; min-height: 180px; padding-top: 8px;
  overflow-x: auto; padding-bottom: 4px;
}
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
  padding: 14px; border-radius: 14px; background: var(--surface2); border: 1px solid var(--stroke);
}
.compare .side h4 { margin: 0 0 6px; font-size: 13px; color: var(--muted); font-weight: 700; }
.compare .side .num {
  font-family: var(--font-display); font-size: 1.7rem; font-weight: 700; letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
}
.compare .vs { font-family: var(--font-display); font-size: 12px; font-weight: 700; color: var(--faint); letter-spacing: 0.08em; }

.compare-theme {
  display: grid; grid-template-columns: minmax(140px, 1.1fr) 1fr 1fr; gap: 10px; align-items: center;
  padding: 10px 0; border-bottom: 1px solid var(--stroke);
}
.compare-theme:last-child { border-bottom: 0; }
.compare-theme .theme-name { font-size: 13px; font-weight: 700; color: var(--text); }
.compare-theme .side-bar { display: grid; grid-template-columns: 1fr 42px; gap: 8px; align-items: center; }
.compare-theme .side-bar .track { height: 8px; border-radius: 999px; background: color-mix(in srgb, var(--muted) 18%, transparent); overflow: hidden; }
.compare-theme .side-bar .fill { height: 100%; border-radius: 999px; }
.compare-theme .side-bar .n { font-size: 11px; font-weight: 700; text-align: right; font-variant-numeric: tabular-nums; }
.compare-head {
  display: grid; grid-template-columns: minmax(140px, 1.1fr) 1fr 1fr; gap: 10px;
  margin-bottom: 6px; color: var(--faint); font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;
}

.chips { display: flex; flex-wrap: wrap; gap: 8px; }
.chip-btn {
  border: 1px solid var(--stroke); background: var(--surface2); color: var(--muted);
  border-radius: 999px; padding: 8px 12px; font: inherit; font-size: 12px; font-weight: 700; cursor: pointer;
}
.chip-btn:hover { color: var(--text); border-color: color-mix(in srgb, var(--accent2) 40%, transparent); }
.chip-btn.active { color: #fff; background: var(--accent2); border-color: var(--accent2); }

.issue {
  border-radius: var(--radius); background: var(--surface);
  box-shadow: var(--panel-shadow); border: 1px solid var(--stroke); overflow: hidden; margin-bottom: 12px;
}
.issue-head {
  display: grid; grid-template-columns: 1fr auto; gap: 12px; padding: 16px 18px;
  cursor: pointer; align-items: start; user-select: none;
}
.issue-head:hover { background: color-mix(in srgb, var(--accent2) 6%, transparent); }
.issue-title { font-family: var(--font-display); font-size: 1.12rem; margin: 0 0 6px; letter-spacing: -0.02em; font-weight: 700; }
.issue-summary { margin: 0; color: var(--muted); font-size: 0.92rem; line-height: 1.5; }
.issue-meta { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.badge {
  font-size: 11px; font-weight: 700; padding: 4px 9px; border-radius: 999px; letter-spacing: 0.03em;
  border: 1px solid var(--stroke);
}
.badge.P0 { color: var(--danger); background: color-mix(in srgb, var(--danger) 12%, transparent); border-color: color-mix(in srgb, var(--danger) 35%, transparent); }
.badge.P1 { color: #b76e00; background: color-mix(in srgb, var(--two) 16%, transparent); border-color: color-mix(in srgb, var(--two) 40%, transparent); }
.badge.P2 { color: var(--info); background: color-mix(in srgb, var(--info) 12%, transparent); border-color: color-mix(in srgb, var(--info) 35%, transparent); }
[data-theme="dark"] .badge.P1 { color: #ffe4b8; }
.badge.neutral { color: var(--muted); background: var(--surface2); }
.badge.android { color: var(--android); background: var(--android-dim); border-color: var(--android-border); }
.badge.ios { color: var(--ios); background: var(--ios-dim); border-color: var(--ios-border); }
.issue-stats { text-align: right; min-width: 110px; }
.issue-stats .big {
  font-family: var(--font-display); font-size: 1.85rem; font-weight: 700;
  letter-spacing: -0.03em; font-variant-numeric: tabular-nums;
}
.issue-body { display: none; border-top: 1px solid var(--stroke); padding: 0 18px 18px; }
.issue.open .issue-body { display: block; animation: rise .35s ease both; }
.sev-bar { height: 3px; width: 100%; background: color-mix(in srgb, var(--muted) 16%, transparent); }
.sev-bar > i { display: block; height: 100%; }
.sev-bar.P0 > i { width: 100%; background: var(--danger); }
.sev-bar.P1 > i { width: 70%; background: var(--accent); }
.sev-bar.P2 > i { width: 40%; background: var(--info); }
.chev { transition: transform .25s ease; color: var(--muted); font-size: 18px; line-height: 1; }
.issue.open .chev { transform: rotate(180deg); }

.review { padding: 12px 0; border-bottom: 1px solid var(--stroke); }
.review:last-child { border-bottom: 0; }
.review-top { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 6px; }
.star {
  display: inline-flex; align-items: center; gap: 4px;
  font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 999px;
  font-variant-numeric: tabular-nums;
}
.star svg { width: 11px; height: 11px; flex: none; }
.star.s1 { background: color-mix(in srgb, var(--one) 16%, transparent); color: var(--one); }
.star.s2 { background: color-mix(in srgb, var(--two) 18%, transparent); color: #b76e00; }
[data-theme="dark"] .star.s2 { color: #ffd9a0; }
.review-text { margin: 0; line-height: 1.55; font-size: 0.94rem; color: var(--text); }
.review-text mark { background: rgba(244,184,97,0.28); color: var(--text); border-radius: 3px; padding: 0 2px; }
.show-more, .btn {
  margin-top: 12px; background: var(--surface); border: 1px solid var(--stroke); color: var(--text);
  border-radius: 999px; padding: 8px 14px; font: inherit; font-weight: 600; cursor: pointer;
  box-shadow: var(--panel-shadow);
}
.show-more:hover, .btn:hover { border-color: var(--accent2); color: var(--accent2); background: var(--surface2); }

.playbook-grid { display: grid; gap: 12px; }
.playbook-card {
  background: var(--surface); border-radius: var(--radius);
  box-shadow: var(--panel-shadow); border: 1px solid var(--stroke); padding: 16px 18px;
}
.playbook-card h3 {
  font-family: var(--font-display); font-size: 1.12rem; margin: 0 0 8px;
  letter-spacing: -0.02em; font-weight: 700;
}
.detail-cols { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-top: 12px; }
@media (max-width: 800px) { .detail-cols { grid-template-columns: 1fr; } }
.detail-box {
  background: var(--surface2); border: 1px solid var(--stroke);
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

.fix {
  padding: 16px; border-radius: 16px; background: var(--surface);
  box-shadow: var(--panel-shadow); border: 1px solid var(--stroke); margin-bottom: 12px;
}
.fix table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 0.92rem; }
.fix th, .fix td { text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--stroke); vertical-align: top; }
.fix th { color: var(--faint); font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; }

.toolbar { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; align-items: center; }
input[type="search"], select {
  background: var(--surface); border: 1px solid var(--stroke); color: var(--text);
  border-radius: 12px; padding: 10px 12px; font: inherit; min-width: 140px;
  box-shadow: var(--panel-shadow);
}
input[type="search"] { flex: 1; min-width: 200px; }
input[type="search"]:focus, select:focus {
  outline: 2px solid rgba(62,207,191,0.35); border-color: var(--accent2);
}
.table-wrap { overflow: auto; max-height: 560px; border-radius: 14px; border: 1px solid var(--stroke); }
table.reviews { width: 100%; border-collapse: collapse; font-size: 13px; }
table.reviews th {
  position: sticky; top: 0; background: var(--table-head); z-index: 1;
  text-align: left; padding: 10px; color: var(--muted); font-size: 11px;
  letter-spacing: 0.06em; text-transform: uppercase; font-weight: 700;
}
table.reviews td { padding: 10px; border-top: 1px solid var(--stroke); vertical-align: top; }
table.reviews tr:hover td { background: color-mix(in srgb, var(--accent2) 6%, transparent); }
td.text-cell { max-width: 480px; line-height: 1.45; }
.words { display: flex; flex-wrap: wrap; gap: 8px; }
.word {
  padding: 6px 10px; border-radius: 999px; background: var(--surface2);
  border: 1px solid var(--stroke); font-size: 12px; color: var(--muted);
}
.word b { color: var(--text); font-weight: 700; }

.footer {
  margin-top: 48px; padding-top: 18px; border-top: 1px solid var(--stroke);
  color: var(--faint); font-size: 12px; line-height: 1.55;
}
.toast {
  position: fixed; bottom: 20px; right: 20px; z-index: 50;
  background: var(--surface); border: 1px solid var(--accent2); color: var(--text);
  padding: 10px 14px; border-radius: 12px; font-size: 13px; font-weight: 600;
  opacity: 0; transform: translateY(8px); transition: .25s ease; pointer-events: none;
  box-shadow: var(--panel-shadow);
}
.toast.show { opacity: 1; transform: translateY(0); }
@keyframes rise {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}
@media print {
  body { background: white; color: #111; }
  .topnav, .platform-bar, .range-bar, .show-more, .btn, .toast { display: none !important; }
}
</style>
<script>
(function(){
  const saved = localStorage.getItem('hdfc-theme');
  document.documentElement.setAttribute('data-theme', saved === 'dark' ? 'dark' : 'light');
})();
</script>
</head>
<body class="view-all">
<div class="wrap">
  <nav class="topnav">
    <div class="brand-pill"><div class="brand-mark">HB</div> HDFC Review Intelligence</div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
      <div class="nav-links" id="navLinks">
        <a href="#overview" data-nav="overview">Overview</a>
        <a href="#android" data-nav="android">Android</a>
        <a href="#ios" data-nav="ios">iOS</a>
        <a href="#compare" data-nav="compare">Compare</a>
        <a href="#versions" data-nav="versions">Versions</a>
        <a href="#playbook" data-nav="playbook">Fix playbook</a>
        <a href="#explorer" data-nav="explorer">Explorer</a>
      </div>
      <button type="button" class="theme-toggle" id="themeToggle" aria-label="Toggle color theme">Light</button>
    </div>
  </nav>

  <div class="platform-bar" id="platformBar">
    <span class="hint">Focus</span>
    <button type="button" class="plat-btn active" data-plat="all">Both platforms</button>
    <button type="button" class="plat-btn" data-plat="android">Android <span class="plat-count" id="androidCountBtn">0</span></button>
    <button type="button" class="plat-btn" data-plat="ios">iOS <span class="plat-count" id="iosCountBtn">0</span></button>
  </div>

  <div class="range-bar" id="rangeBar">
    <span class="hint">Time</span>
    <button type="button" class="range-btn" data-range="1d">1 day</button>
    <button type="button" class="range-btn" data-range="7d">Week</button>
    <button type="button" class="range-btn" data-range="30d">Month</button>
    <button type="button" class="range-btn" data-range="90d">Quarter</button>
    <button type="button" class="range-btn" data-range="365d">Year</button>
    <button type="button" class="range-btn" data-range="all">All</button>
    <button type="button" class="range-btn" data-range="monthwise">Month-wise</button>
    <select id="monthSelect" aria-label="Month" hidden>
      <option value="">All months</option>
    </select>
  </div>

  <header class="hero" id="overview">
    <div class="eyebrow">Android Play · iOS App Store · Last 200 days</div>
    <h1>Low-star voice of the customer for <span>HDFC Bank App</span></h1>
    <p class="hero-lead" id="heroLead"></p>
    <div class="meta-row" id="metaChips"></div>
  </header>

  <div class="lane-grid" id="platformLanes"></div>

  <section class="section" id="versions">
    <div class="section-head">
      <div>
        <div class="platform-tag shared">Metadata coverage</div>
        <h2>App version &amp; device model</h2>
        <p>What we have from public feeds today, and what still needs Play Console credentials.</p>
      </div>
    </div>
    <div class="panel meta-panel">
      <div class="coverage-grid" id="coverageCards"></div>
      <p class="muted" id="deviceNote" style="margin:14px 0 0"></p>
    </div>
    <div class="grid grid-2" style="margin-top:14px">
      <div class="panel android-panel">
        <h3>Top Android app versions</h3>
        <div class="bars" id="androidVersionBars"></div>
      </div>
      <div class="panel ios-panel">
        <h3>Top iOS app versions</h3>
        <div class="bars" id="iosVersionOverviewBars"></div>
      </div>
    </div>
  </section>

  <section class="section" id="compare">
    <div class="section-head">
      <div>
        <div class="platform-tag shared">Cross-platform</div>
        <h2>Android vs iOS compare</h2>
        <p>Same window, side-by-side theme pressure — use this to prioritize shared reliability work.</p>
      </div>
    </div>
    <div class="grid grid-3" id="compareKpis" style="margin-bottom:14px"></div>
    <div class="panel">
      <div class="compare-head">
        <div>Theme</div>
        <div style="color:var(--android)">Android</div>
        <div style="color:var(--ios)">iOS</div>
      </div>
      <div id="compareThemes"></div>
    </div>
    <div class="grid grid-3" id="insightGrid" style="margin-top:14px"></div>
  </section>

  <section class="section" id="android" data-platform="android">
    <div class="section-head">
      <div>
        <div class="platform-tag android">Android · Google Play</div>
        <h2>Android deep dive</h2>
        <p>Full public 1★ + 2★ comment set for <code style="color:var(--android)">com.hdfcbank.android.now</code> — themes, weekly volume, and issue detail.</p>
      </div>
    </div>
    <div class="grid grid-4" id="androidKpis" style="margin-bottom:14px"></div>
    <div class="panel android-panel" style="margin-bottom:14px" id="androidRatingCompare"></div>
    <div class="grid grid-2">
      <div class="panel android-panel">
        <h3>Weekly 1★ + 2★ volume (Android)</h3>
        <div class="week-chart" id="weekChart"></div>
        <div class="legend">
          <span><i class="dot" style="background:var(--one)"></i> 1-star</span>
          <span><i class="dot" style="background:var(--two)"></i> 2-star</span>
        </div>
      </div>
      <div class="panel android-panel">
        <h3>Primary theme share (Android)</h3>
        <div class="bars" id="themeBars"></div>
      </div>
    </div>
    <div class="grid grid-2" style="margin-top:14px">
      <div class="panel android-panel">
        <h3>Top terms in Android comments</h3>
        <div class="words" id="wordCloud"></div>
      </div>
      <div class="panel android-panel">
        <h3>Comment length &amp; app versions</h3>
        <div id="auxStats"></div>
      </div>
    </div>
    <div class="panel android-panel" style="margin-top:14px">
      <h3>Developer replies &amp; Play Console</h3>
      <div id="androidEnrich"></div>
      <div id="playConsoleStatus" style="margin-top:12px"></div>
    </div>
    <div class="section-head" style="margin-top:28px">
      <div>
        <h2 style="font-size:1.45rem">Android issues in detail</h2>
        <p>Every primary-tagged Android review, grouped by issue.</p>
      </div>
      <div class="toolbar" style="margin:0">
        <div class="chips" id="severityChips"></div>
        <button class="btn" id="expandAll" type="button">Expand all</button>
        <button class="btn" id="collapseAll" type="button">Collapse all</button>
      </div>
    </div>
    <div id="issueList"></div>
  </section>

  <section class="section" id="ios" data-platform="ios">
    <div class="section-head">
      <div>
        <div class="platform-tag ios">iOS · App Store</div>
        <h2>iOS deep dive</h2>
        <p>Public Customer Reviews API sample for App Store id <code style="color:var(--ios)">6504402552</code> — same 200-day 1★/2★ filter.</p>
      </div>
    </div>
    <div class="grid grid-4" id="iosKpis" style="margin-bottom:14px"></div>
    <div class="grid grid-2">
      <div class="panel ios-panel">
        <h3>Primary theme share (iOS)</h3>
        <div class="bars" id="iosThemeBars"></div>
        <div class="faint" id="iosApiNote" style="margin-top:10px"></div>
      </div>
      <div class="panel ios-panel">
        <h3>Top terms &amp; versions (iOS)</h3>
        <div class="words" id="iosWordCloud" style="margin-bottom:14px"></div>
        <div class="bars" id="iosVersionBars"></div>
      </div>
    </div>
    <div class="panel ios-panel" style="margin-top:14px">
      <h3>iOS customer evidence</h3>
      <div id="iosSamples"></div>
    </div>
  </section>

  <section class="section" id="playbook">
    <div class="section-head">
      <div>
        <div class="platform-tag shared">Shared fix backlog</div>
        <h2>Fix playbook</h2>
        <p>Root causes, verification, done-when, telemetry, and evidence — primarily sized from Android volume, validated against iOS themes.</p>
      </div>
    </div>
    <div class="playbook-grid" id="playbookList"></div>
    <div class="section-head" style="margin-top:28px">
      <div>
        <h2 style="font-size:1.45rem">Fix plan backlog</h2>
        <p>Assignable actions — start with P0 reliability.</p>
      </div>
    </div>
    <div id="fixList"></div>
  </section>

  <section class="section" id="explorer">
    <div class="section-head">
      <div>
        <h2>Comment explorer</h2>
        <p>Search Android and iOS 1★/2★ comments. Filter by platform. Press <kbd>/</kbd> to focus search.</p>
      </div>
    </div>
    <div class="toolbar">
      <input type="search" id="q" placeholder="Search comments, users, versions…" autocomplete="off" />
      <select id="platformFilter">
        <option value="all">Both platforms</option>
        <option value="android">Android only</option>
        <option value="ios">iOS only</option>
      </select>
      <select id="scoreFilter">
        <option value="all">All ratings</option>
        <option value="1">1-star only</option>
        <option value="2">2-star only</option>
      </select>
      <select id="themeFilter"><option value="all">All themes</option></select>
      <select id="versionFilter"><option value="all">All versions</option></select>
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
            <th>Platform</th>
            <th>Date</th>
            <th>Rating</th>
            <th>Theme</th>
            <th>User</th>
            <th>Helpful</th>
            <th>App version</th>
            <th>Device</th>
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
const x = DATA.crossPlatform || {};
const vc = m.versionCoverage || {};
const androidReviews = DATA.reviews.filter(r => r.platform === 'android');
const iosReviews = DATA.reviews.filter(r => r.platform === 'ios');
const STAR = (n) => \`<span class="star s\${n}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.7.9-4.8 4.6 1.2 6.6L12 17.8 6 20.7l1.2-6.6L2.4 9.5l6.7-.9L12 2.5z"/></svg>\${n}</span>\`;
const PLAT = (p) => p === 'ios'
  ? '<span class="badge ios">iOS</span>'
  : '<span class="badge android">Android</span>';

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
  { cls: 'ok', label: 'Android app version', value: (vc.androidWithVersionPct ?? 0) + '%', sub: \`\${Number(vc.androidWithVersion||0).toLocaleString()} of \${(m.androidTotal||0).toLocaleString()} reviews\` },
  { cls: 'ok', label: 'iOS app version', value: (vc.iosWithVersionPct ?? 0) + '%', sub: \`\${Number(vc.iosWithVersion||0).toLocaleString()} of \${(m.iosTotal||0).toLocaleString()} reviews\` },
  { cls: 'missing', label: 'Device model', value: 'Not in public API', sub: 'Needs Play Console export' },
  { cls: 'warn', label: 'Android OS version', value: 'Not in public API', sub: 'Same Console credential path' },
].map(c => \`<div class="coverage-card \${c.cls}"><div class="c-label">\${esc(c.label)}</div><div class="c-value" style="font-size:1.2rem">\${esc(c.value)}</div><div class="c-sub">\${esc(c.sub)}</div></div>\`).join('');
document.getElementById('deviceNote').innerHTML =
  \`<strong style="color:var(--accent)">Device model is not included</strong> in the public Google Play or App Store feeds we scraped.
  App <strong>version is included</strong> (Android \${vc.androidWithVersionPct ?? 0}%, iOS \${vc.iosWithVersionPct ?? 0}%).
  To add device + Android OS, bind <span class="mono">GOOGLE_PLAY_SERVICE_ACCOUNT_JSON</span> and run <span class="mono">node fetch-play-console.mjs</span> — see PLAY-CONSOLE.md.\`;

(function(){
  const aVers = (DATA.versions || []).slice(0, 8);
  const iVers = (DATA.iosVersions || []).slice(0, 8);
  const aMax = Math.max(...aVers.map(v => v.count), 1);
  const iMax = Math.max(...iVers.map(v => v.count), 1);
  document.getElementById('androidVersionBars').innerHTML = aVers.map(v => \`
    <div class="bar-row">
      <div class="bar-label">v\${esc(v.version)}</div>
      <div class="bar-track"><div class="bar-fill android" data-w="\${(100*v.count/aMax).toFixed(1)}%"></div></div>
      <div class="bar-val">\${v.count}</div>
    </div>\`).join('') || '<p class="muted">No Android versions.</p>';
  document.getElementById('iosVersionOverviewBars').innerHTML = iVers.map(v => \`
    <div class="bar-row">
      <div class="bar-label">v\${esc(v.version)}</div>
      <div class="bar-track"><div class="bar-fill ios" data-w="\${(100*v.count/iMax).toFixed(1)}%"></div></div>
      <div class="bar-val">\${v.count}</div>
    </div>\`).join('') || '<p class="muted">No iOS versions.</p>';
  requestAnimationFrame(() => {
    document.querySelectorAll('#androidVersionBars .bar-fill, #iosVersionOverviewBars .bar-fill').forEach(el => { el.style.width = el.dataset.w; });
  });
})();

document.getElementById('heroLead').innerHTML =
  \`Separated views for <strong style="color:var(--android)">Android Play</strong> (\${(m.androidTotal||0).toLocaleString()} low-star comments)
  and <strong style="color:var(--ios)">iOS App Store</strong> (\${(m.iosTotal||0).toLocaleString()} low-star comments)
  over <strong>\${m.days || 200} days</strong>. Use the focus control above to switch platforms — nothing is mixed into one pile.\`;

document.getElementById('metaChips').innerHTML = [
  ['Window', m.windowLabel],
  ['Fetched', m.fetchedLabel],
  ['Android package', m.appId],
  ['iOS app id', m.iosAppId],
].map(([k,v]) => \`<span class="chip">\${esc(k)}: <strong>\${esc(v)}</strong></span>\`).join('');

/* Dual platform lanes */
(function(){
  const aThemes = (x.android?.themes || DATA.combined.primaryCounts || []).filter(t => t.id !== 'other').slice(0, 5);
  const iThemes = (DATA.iosThemes || []).filter(t => t.id !== 'other').slice(0, 5);
  const aMax = Math.max(...aThemes.map(t => t.count), 1);
  const iMax = Math.max(...iThemes.map(t => t.count), 1);
  const a1 = m.androidByScore?.[1] ?? m.byScore?.[1] ?? 0;
  const a2 = m.androidByScore?.[2] ?? m.byScore?.[2] ?? 0;
  const i1 = m.iosByScore?.[1] ?? 0;
  const i2 = m.iosByScore?.[2] ?? 0;
  document.getElementById('platformLanes').innerHTML = \`
    <article class="lane android">
      <div class="lane-head">
        <div class="lane-title"><span class="lane-icon">A</span> Android · Play Store</div>
        <div class="lane-kicker">Public feed</div>
      </div>
      <div class="lane-metrics">
        <div class="lane-metric"><div class="lm-label">Low-star</div><div class="lm-value">\${(m.androidTotal||0).toLocaleString()}</div><div class="lm-sub">with comments</div></div>
        <div class="lane-metric"><div class="lm-label">1-star</div><div class="lm-value">\${Number(a1).toLocaleString()}</div><div class="lm-sub">\${((100*a1)/(m.androidTotal||1)).toFixed(0)}% of set</div></div>
        <div class="lane-metric"><div class="lm-label">2-star</div><div class="lm-value">\${Number(a2).toLocaleString()}</div><div class="lm-sub">Score \${Number(m.appScore||0).toFixed(2)}</div></div>
      </div>
      <div class="lane-themes">
        \${aThemes.map(t => \`
          <div class="mini-bar">
            <div class="name">\${esc(shortTheme(t.name))}</div>
            <div class="val">\${t.count}</div>
            <div class="track"><div class="fill" data-w="\${(100*t.count/aMax).toFixed(1)}%"></div></div>
          </div>\`).join('')}
      </div>
      <div class="lane-foot">
        <a class="lane-link" href="#android">Open Android section →</a>
        <span class="faint">v\${esc(m.appVersion || '—')} · replies ~\${x.android?.developerReplies?.withReplyPct ?? '—'}%</span>
      </div>
    </article>
    <article class="lane ios">
      <div class="lane-head">
        <div class="lane-title"><span class="lane-icon"></span> iOS · App Store</div>
        <div class="lane-kicker">Public API sample</div>
      </div>
      <div class="lane-metrics">
        <div class="lane-metric"><div class="lm-label">Low-star</div><div class="lm-value">\${(m.iosTotal||0).toLocaleString()}</div><div class="lm-sub">1★/2★ filtered</div></div>
        <div class="lane-metric"><div class="lm-label">1-star</div><div class="lm-value">\${Number(i1).toLocaleString()}</div><div class="lm-sub">\${((100*i1)/(m.iosTotal||1)).toFixed(0)}% of set</div></div>
        <div class="lane-metric"><div class="lm-label">2-star</div><div class="lm-value">\${Number(i2).toLocaleString()}</div><div class="lm-sub">Score \${m.iosScore != null ? Number(m.iosScore).toFixed(2) : '—'}</div></div>
      </div>
      <div class="lane-themes">
        \${iThemes.map(t => \`
          <div class="mini-bar">
            <div class="name">\${esc(shortTheme(t.name))}</div>
            <div class="val">\${t.count}</div>
            <div class="track"><div class="fill" data-w="\${(100*t.count/iMax).toFixed(1)}%"></div></div>
          </div>\`).join('')}
      </div>
      <div class="lane-foot">
        <a class="lane-link" href="#ios">Open iOS section →</a>
        <span class="faint">v\${esc(m.iosVersion || '—')} · API capped ~500</span>
      </div>
    </article>\`;
  requestAnimationFrame(() => document.querySelectorAll('#platformLanes .fill').forEach(el => { el.style.width = el.dataset.w; }));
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

/* Android KPIs + enrich */
document.getElementById('androidKpis').innerHTML = [
  { label: 'Android low-star', value: (m.androidTotal||0).toLocaleString(), sub: '1★ + 2★ with text', cls: 'android' },
  { label: 'Mention slow / loading', value: (m.slowPct||0) + '%', sub: 'Strongest lexical signal', cls: 'danger' },
  { label: 'Primary: login / auth', value: (DATA.issueDetails.find(i=>i.id==='login_auth')?.pctPrimary||0) + '%', sub: 'Cannot enter the product', cls: 'accent' },
  { label: "Primary: crash / won't open", value: (DATA.issueDetails.find(i=>i.id==='crash_stability')?.pctPrimary||0) + '%', sub: 'Blocks all journeys', cls: 'accent' },
].map(s => \`<div class="stat \${s.cls}"><div class="label">\${esc(s.label)}</div><div class="value" style="font-size:1.7rem">\${esc(s.value)}</div><div class="sub">\${esc(s.sub)}</div></div>\`).join('');

document.getElementById('androidRatingCompare').innerHTML = \`
  <div class="compare">
    <div class="side">
      <h4>Android 1-star</h4>
      <div class="num" style="color:var(--one)">\${Number(m.androidByScore?.[1]||m.byScore[1]).toLocaleString()}</div>
      <div class="faint">Play Store public comments</div>
    </div>
    <div class="vs">VS</div>
    <div class="side" style="text-align:right">
      <h4>Android 2-star</h4>
      <div class="num" style="color:var(--two)">\${Number(m.androidByScore?.[2]||m.byScore[2]).toLocaleString()}</div>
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
    return \`<div class="week-col" title="\${w.weekStart}: \${one}×1★, \${two}×2★">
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
      <div class="bar-label" title="\${esc(r.name)}">\${esc(shortTheme(r.name))}</div>
      <div class="bar-track"><div class="bar-fill android" data-w="\${(100*r.count/max).toFixed(1)}%"></div></div>
      <div class="bar-val">\${r.count}</div>
    </div>\`).join('');
  requestAnimationFrame(() => document.querySelectorAll('#themeBars .bar-fill').forEach(el => { el.style.width = el.dataset.w; }));
})();

document.getElementById('wordCloud').innerHTML = (DATA.words||[]).slice(0, 36).map(w =>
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
          <div class="bar-track"><div class="bar-fill android" style="width:\${(100*n/total).toFixed(1)}%"></div></div>
          <div class="bar-val">\${n}</div>
        </div>\`).join('')}
    </div>
    <div class="faint" style="margin-bottom:8px">Top reported Android app versions</div>
    <div class="bars">
      \${versions.map(v => \`
        <div class="bar-row">
          <div class="bar-label">\${esc(v.version)}</div>
          <div class="bar-track"><div class="bar-fill android" style="width:\${(100*v.count/(m.androidTotal||1)).toFixed(1)}%"></div></div>
          <div class="bar-val">\${v.count}</div>
        </div>\`).join('')}
    </div>\`;
})();

(function(){
  const dr = x.android?.developerReplies || {};
  const vers = (x.android?.versions || DATA.versions || []).slice(0, 5);
  const pc = x.playConsole || {};
  document.getElementById('androidEnrich').innerHTML = \`
    <p class="muted" style="margin-top:0">Public Play already includes developer replies (<strong style="color:var(--android)">\${dr.withReplyPct ?? '—'}%</strong>) and app version. Device model / OS still need Console.</p>
    <div class="faint" style="margin:8px 0 12px">Generic template reply rate: <strong style="color:var(--text)">\${dr.genericTemplatePct ?? '—'}%</strong></div>
    <div class="bars">\${vers.map(v => \`
      <div class="bar-row">
        <div class="bar-label">v\${esc(v.version)}</div>
        <div class="bar-track"><div class="bar-fill android" style="width:\${v.pct || (100*v.count/(m.androidTotal||1)).toFixed(1)}%"></div></div>
        <div class="bar-val">\${v.count}</div>
      </div>\`).join('')}</div>
    \${(dr.sampleReplies||[]).slice(0,2).map(s => \`<div class="quote">\${STAR(s.score)} <span class="faint">\${esc(s.date)}</span><br><strong style="color:var(--text)">Review:</strong> \${esc(s.review)}<br><strong style="color:var(--android)">Reply:</strong> \${esc(s.reply)}</div>\`).join('')}
  \`;
  document.getElementById('playConsoleStatus').innerHTML = pc.available
    ? \`<p class="muted">Play Console connected.</p>\`
    : \`<p class="muted" style="margin:0"><strong style="color:var(--accent)">Play Console not connected.</strong> Bind <span class="mono">GOOGLE_PLAY_SERVICE_ACCOUNT_JSON</span> for device/OS export — see PLAY-CONSOLE.md.</p>\`;
})();

/* iOS section */
document.getElementById('iosKpis').innerHTML = [
  { label: 'iOS low-star', value: (m.iosTotal||0).toLocaleString(), sub: 'Public API · 200d filter', cls: 'ios' },
  { label: '1-star', value: Number(m.iosByScore?.[1]||0).toLocaleString(), sub: 'of iOS low-star set', cls: 'danger' },
  { label: 'Top theme', value: shortTheme((DATA.iosThemes||[]).find(t=>t.id!=='other')?.name || '—'), sub: 'Primary tag leader', cls: 'accent' },
  { label: 'Store score', value: m.iosScore != null ? Number(m.iosScore).toFixed(2) : '—', sub: 'App version ' + (m.iosVersion || '—'), cls: 'teal' },
].map(s => \`<div class="stat \${s.cls}"><div class="label">\${esc(s.label)}</div><div class="value" style="font-size:1.55rem">\${esc(s.value)}</div><div class="sub">\${esc(s.sub)}</div></div>\`).join('');

(function(){
  const rows = (DATA.iosThemes || []).filter(t => t.id !== 'other').slice(0, 8);
  const max = Math.max(...rows.map(r => r.count), 1);
  document.getElementById('iosThemeBars').innerHTML = rows.map(r => \`
    <div class="bar-row">
      <div class="bar-label" title="\${esc(r.name)}">\${esc(shortTheme(r.name))}</div>
      <div class="bar-track"><div class="bar-fill ios" data-w="\${(100*r.count/max).toFixed(1)}%"></div></div>
      <div class="bar-val">\${r.count}</div>
    </div>\`).join('') || '<p class="muted">No iOS themes.</p>';
  requestAnimationFrame(() => document.querySelectorAll('#iosThemeBars .bar-fill').forEach(el => { el.style.width = el.dataset.w; }));
  document.getElementById('iosApiNote').textContent = m.iosApiNote || x.ios?.apiNote || '';
})();

document.getElementById('iosWordCloud').innerHTML = (DATA.iosWords||[]).slice(0, 24).map(w =>
  \`<span class="word"><b>\${esc(w.word)}</b> · \${w.count}</span>\`
).join('') || '<p class="muted">No iOS terms.</p>';

(function(){
  const vers = DATA.iosVersions || [];
  const max = Math.max(...vers.map(v => v.count), 1);
  document.getElementById('iosVersionBars').innerHTML = \`<div class="faint" style="margin-bottom:8px">Top iOS app versions in low-star reviews</div>\` +
    vers.slice(0,6).map(v => \`
      <div class="bar-row">
        <div class="bar-label">v\${esc(v.version)}</div>
        <div class="bar-track"><div class="bar-fill ios" style="width:\${(100*v.count/max).toFixed(1)}%"></div></div>
        <div class="bar-val">\${v.count}</div>
      </div>\`).join('');
})();

document.getElementById('iosSamples').innerHTML = iosReviews
  .filter(r => (r.text||'').length > 30)
  .sort((a,b) => (b.text||'').length - (a.text||'').length)
  .slice(0, 14)
  .map(s => \`
    <div class="review">
      <div class="review-top">
        \${PLAT('ios')}
        \${STAR(s.score)}
        <span class="faint">\${esc(s.date)}</span>
        <span class="faint">v\${esc(s.version || '—')}</span>
        <span class="badge neutral">\${esc(shortTheme(s.primaryName))}</span>
      </div>
      \${s.title ? \`<div style="font-weight:700;margin-bottom:4px">\${esc(s.title)}</div>\` : ''}
      <p class="review-text">\${esc(s.text)}</p>
    </div>\`).join('') || '<p class="muted">No iOS samples.</p>';

/* Compare */
document.getElementById('compareKpis').innerHTML = [
  { label: 'Android comments', value: (m.androidTotal||0).toLocaleString(), sub: 'Play public feed', cls: 'android' },
  { label: 'iOS comments', value: (m.iosTotal||0).toLocaleString(), sub: 'App Store public API', cls: 'ios' },
  { label: 'Shared P0 themes', value: 'Login · Crash · Network', sub: 'Appear on both platforms', cls: 'accent' },
].map(s => \`<div class="stat \${s.cls}"><div class="label">\${esc(s.label)}</div><div class="value" style="font-size:1.45rem">\${esc(s.value)}</div><div class="sub">\${esc(s.sub)}</div></div>\`).join('');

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
    return \`<div class="compare-theme">
      <div class="theme-name">\${esc(shortTheme(name))}</div>
      <div class="side-bar">
        <div class="track"><div class="fill" style="width:\${(100*ac/aMax).toFixed(1)}%;background:linear-gradient(90deg,#1faa59,var(--android))"></div></div>
        <div class="n" style="color:var(--android)">\${ac}</div>
      </div>
      <div class="side-bar">
        <div class="track"><div class="fill" style="width:\${(100*ic/iMax).toFixed(1)}%;background:linear-gradient(90deg,#2f7ec7,var(--ios))"></div></div>
        <div class="n" style="color:var(--ios)">\${ic}</div>
      </div>
    </div>\`;
  }).join('');
})();

document.getElementById('insightGrid').innerHTML = DATA.insights.map((ins, i) => \`
  <div class="insight">
    <div class="n">0\${i+1}</div>
    <h4>\${esc(ins.title)}</h4>
    <p>\${esc(ins.body)}</p>
  </div>\`).join('');

/* Android issues */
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
            <span class="badge android">Android</span>
            <span class="badge \${issue.severity}">\${issue.severity}</span>
            <span class="badge neutral">Owner: \${esc(issue.ownerHint)}</span>
            <span class="badge neutral">1★ \${issue.oneStar}</span>
            <span class="badge neutral">2★ \${issue.twoStar}</span>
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
        <div class="faint" style="padding:12px 0 4px">Android primary-tagged comments (\${issue.reviews.length})</div>
        \${slice.map(r => \`
          <div class="review">
            <div class="review-top">
              \${PLAT('android')}
              \${STAR(r.score)}
              <span class="faint">\${esc(r.date)}</span>
              <span class="faint">\${esc(r.userName)}</span>
              <span class="faint">Helpful \${r.thumbsUp}</span>
              <span class="faint">v\${esc(r.version || '—')}</span>
            </div>
            <p class="review-text">\${esc(r.text)}</p>
          </div>\`).join('') || '<p class="muted">No reviews.</p>'}
        <div class="detail-cols">
          <div class="detail-box"><h4>Likely root causes</h4><ul>\${(issue.rootCauses||[]).map(x=>\`<li>\${esc(x)}</li>\`).join('') || '<li>TBD</li>'}</ul></div>
          <div class="detail-box"><h4>How to verify / repro</h4><ul>\${(issue.howToVerify||[]).map(x=>\`<li>\${esc(x)}</li>\`).join('') || '<li>TBD</li>'}</ul></div>
          <div class="detail-box"><h4>Done when</h4><ul>\${(issue.doneWhen||[]).map(x=>\`<li>\${esc(x)}</li>\`).join('') || '<li>TBD</li>'}</ul></div>
          <div class="detail-box"><h4>Telemetry</h4><ul>\${(issue.telemetry||[]).map(x=>\`<li><span class="mono">\${esc(x)}</span></li>\`).join('') || '<li>TBD</li>'}</ul></div>
        </div>
        <div class="detail-box" style="margin-top:12px">
          <h4>Top customer evidence</h4>
          \${(issue.evidence||[]).map(q => \`<div class="quote">\${STAR(q.score)} <span class="faint">\${esc(q.date)} · helpful \${q.thumbsUp}</span><br>\${esc(q.text)}</div>\`).join('') || '<p class="muted">No evidence.</p>'}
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
  renderIssues(); toast('Expanded Android issues');
});
document.getElementById('collapseAll').addEventListener('click', () => {
  DATA.issueDetails.forEach(i => { issueState[i.id] = { open: false, shown: issueState[i.id]?.shown || PAGE }; });
  renderIssues();
});
renderIssues();

/* Playbook + fix list */
document.getElementById('playbookList').innerHTML = DATA.fixPlan.map(f => \`
  <article class="playbook-card" id="\${esc(f.id)}">
    <div class="issue-meta" style="margin-bottom:8px">
      <span class="badge \${f.priority}">\${f.priority}</span>
      <span class="badge android">Android-sized</span>
      <span class="badge neutral">\${esc(f.theme)}</span>
      <span class="badge neutral">\${f.reviews} primary reviews</span>
      <a class="badge neutral" href="#issue-\${esc(f.issueId||'')}">Android issue</a>
    </div>
    <h3>\${esc(f.title)}</h3>
    <div class="detail-cols">
      <div class="detail-box"><h4>Root causes</h4><ul>\${(f.rootCauses||[]).map(x=>\`<li>\${esc(x)}</li>\`).join('')}</ul></div>
      <div class="detail-box"><h4>How to verify</h4><ul>\${(f.howToVerify||[]).map(x=>\`<li>\${esc(x)}</li>\`).join('')}</ul></div>
    </div>
    <table style="width:100%;border-collapse:collapse;margin-top:12px;font-size:0.92rem">
      <thead><tr><th style="text-align:left;padding:8px 10px;color:var(--faint);font-size:11px;letter-spacing:.08em;text-transform:uppercase">Owner</th><th style="text-align:left;padding:8px 10px;color:var(--faint);font-size:11px;letter-spacing:.08em;text-transform:uppercase">Fix action</th><th style="text-align:left;padding:8px 10px;color:var(--faint);font-size:11px;letter-spacing:.08em;text-transform:uppercase">Done when</th></tr></thead>
      <tbody>\${f.actions.map(a => \`<tr>
        <td style="padding:8px 10px;border-bottom:1px solid var(--stroke);vertical-align:top">\${esc(a[0])}</td>
        <td style="padding:8px 10px;border-bottom:1px solid var(--stroke);vertical-align:top">\${esc(a[1])}</td>
        <td style="padding:8px 10px;border-bottom:1px solid var(--stroke);vertical-align:top;color:var(--muted)">\${esc(a[2]||'')}</td>
      </tr>\`).join('')}</tbody>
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
      <span class="badge android">Android-sized</span>
      <span class="badge neutral">\${esc(f.theme)}</span>
      <a class="badge neutral" href="#\${esc(f.id)}">Playbook</a>
    </div>
    <h3 style="margin:0 0 4px;font-family:var(--font-display);letter-spacing:-0.02em;font-weight:700">\${esc(f.title)}</h3>
    <table>
      <thead><tr><th>Owner</th><th>Action</th><th>Done when</th></tr></thead>
      <tbody>\${f.actions.map(a => \`<tr><td>\${esc(a[0])}</td><td>\${esc(a[1])}</td><td>\${esc(a[2]||'')}</td></tr>\`).join('')}</tbody>
    </table>
  </div>\`).join('');

/* Explorer */
const themeSelect = document.getElementById('themeFilter');
DATA.issueDetails.forEach(i => {
  const opt = document.createElement('option');
  opt.value = i.id; opt.textContent = i.name;
  themeSelect.appendChild(opt);
});
const versionSelect = document.getElementById('versionFilter');
[...new Set(DATA.reviews.map(r => r.version).filter(Boolean))]
  .sort((a,b) => String(b).localeCompare(String(a), undefined, { numeric: true }))
  .slice(0, 40)
  .forEach(v => {
    const opt = document.createElement('option');
    opt.value = v; opt.textContent = 'v' + v;
    versionSelect.appendChild(opt);
  });
{
  const opt = document.createElement('option');
  opt.value = '__none__'; opt.textContent = 'Missing version';
  versionSelect.appendChild(opt);
}

let explorerPage = 0;
const EX_PAGE = 100;
function filteredReviews() {
  const q = document.getElementById('q').value.trim().toLowerCase();
  const plat = document.getElementById('platformFilter').value;
  const score = document.getElementById('scoreFilter').value;
  const theme = document.getElementById('themeFilter').value;
  const version = document.getElementById('versionFilter').value;
  const sort = document.getElementById('sortFilter').value;
  let rows = DATA.reviews.filter(r => {
    if (plat !== 'all' && r.platform !== plat) return false;
    if (score !== 'all' && String(r.score) !== score) return false;
    if (theme !== 'all' && r.primary !== theme) return false;
    if (version === '__none__' && r.version) return false;
    if (version !== 'all' && version !== '__none__' && r.version !== version) return false;
    if (!q) return true;
    return ((r.title||'') + ' ' + r.text + ' ' + r.userName + ' ' + (r.version||'') + ' ' + (r.device||'') + ' ' + r.primaryName + ' ' + r.platform).toLowerCase().includes(q);
  });
  rows = rows.slice().sort((a,b) => {
    if (sort === 'date-asc') return a.date.localeCompare(b.date);
    if (sort === 'thumbs-desc') return (b.thumbsUp||0) - (a.thumbsUp||0);
    if (sort === 'len-desc') return ((b.text||'')+(b.title||'')).length - ((a.text||'')+(a.title||'')).length;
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
  const aN = rows.filter(r => r.platform === 'android').length;
  const iN = rows.filter(r => r.platform === 'ios').length;
  document.getElementById('explorerCount').textContent =
    \`Showing \${Math.min(rows.length, (explorerPage+1)*EX_PAGE).toLocaleString()} of \${rows.length.toLocaleString()} matching · Android \${aN.toLocaleString()} · iOS \${iN.toLocaleString()} (dataset \${DATA.reviews.length.toLocaleString()})\`;
  const slice = rows.slice(0, (explorerPage + 1) * EX_PAGE);
  document.getElementById('explorerBody').innerHTML = slice.map(r => \`
    <tr>
      <td>\${PLAT(r.platform)}</td>
      <td>\${esc(r.date)}</td>
      <td>\${STAR(r.score)}</td>
      <td>\${esc(shortTheme(r.primaryName))}</td>
      <td>\${esc(r.userName)}</td>
      <td>\${r.thumbsUp || '—'}</td>
      <td>\${esc(r.version || '—')}</td>
      <td class="faint">\${esc(r.device || r.deviceModel || '—')}</td>
      <td class="text-cell">\${r.title ? \`<strong>\${highlight(r.title, q)}</strong><br>\` : ''}\${highlight(r.text, q)}</td>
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
    moreBtn.textContent = \`Load more (\${rows.length - slice.length} remaining)\`;
  } else if (moreBtn) moreBtn.style.display = 'none';
}
['q','platformFilter','scoreFilter','themeFilter','versionFilter','sortFilter'].forEach(id => {
  document.getElementById(id).addEventListener('input', () => { explorerPage = 0; renderExplorer(); });
  document.getElementById(id).addEventListener('change', () => { explorerPage = 0; renderExplorer(); });
});
renderExplorer();

document.getElementById('exportCsv').addEventListener('click', () => {
  const { rows } = filteredReviews();
  const escCsv = (s) => '"' + String(s ?? '').replace(/"/g, '""') + '"';
  const lines = [['platform','score','date','theme','userName','thumbsUp','version','device','title','text'].join(',')].concat(
    rows.map(r => [r.platform, r.score, r.date, r.primaryName, r.userName, r.thumbsUp, r.version, r.device || r.deviceModel || '', r.title, r.text].map(escCsv).join(','))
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
  if (e.key === '/' && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)) {
    e.preventDefault();
    document.getElementById('q').focus();
  }
});

const sections = ['overview','versions','compare','android','ios','playbook','explorer'];
const navLinks = [...document.querySelectorAll('#navLinks a')];
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const id = entry.target.id;
    navLinks.forEach(a => a.classList.toggle('active', a.dataset.nav === id));
  });
}, { rootMargin: '-30% 0px -55% 0px', threshold: 0.01 });
sections.forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });


/* Time range — with Go host, reloads ?range= so server injects filtered data */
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
      location.search = p.toString();
    });
  });
  const sel = document.getElementById('monthSelect');
  if (sel && Array.isArray(DATA.months)) {
    if (range === 'monthwise') {
      sel.hidden = false;
      sel.innerHTML = '<option value="">All months</option>' + DATA.months.map(m =>
        `<option value="${esc(m.month)}">${esc(m.month)} (${Number(m.count||0).toLocaleString()})</option>`
      ).join('');
      if (month) sel.value = month;
      sel.addEventListener('change', () => {
        const p = new URLSearchParams(location.search);
        p.set('range', 'monthwise');
        if (sel.value) p.set('month', sel.value); else p.delete('month');
        location.search = p.toString();
      });
    }
  }
  const eyebrow = document.querySelector('.hero .eyebrow');
  if (eyebrow && DATA.meta && DATA.meta.rangeLabel) {
    eyebrow.textContent = `Android Play · iOS App Store · ${DATA.meta.rangeLabel}`;
  }
})();

document.getElementById('footerNote').innerHTML =
  \`Android Play + iOS App Store public 1★/2★ (\${m.days||200}d). Generated \${esc(m.generatedLabel)}. Platform lanes are separated — use Focus to switch. Play Console device export optional via PLAY-CONSOLE.md.\`;
</script>
</body>
</html>`;

fs.writeFileSync('./dashboard.html', html);
console.log('Wrote dashboard.html', (fs.statSync('./dashboard.html').size / 1e6).toFixed(2), 'MB');
