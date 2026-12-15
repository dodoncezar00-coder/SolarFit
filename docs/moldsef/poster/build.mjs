// Builds the vertical A0 poster (841 × 1189 mm) from the result files and the screenshots in ./img.
// Run from the project root:  npm run poster      (needs Google Chrome; set CHROME if it is elsewhere)
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import * as fig from '../figures.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(here, '../../..')
const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const font = pathToFileURL(path.join(root, 'node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2')).href
const img = (f) => pathToFileURL(path.join(here, 'img', f)).href
const { e1, e2, n0, pct } = fig
const h = { ...e1.hypotheses, ...e2.hypotheses }
const chip = (v) => `<span class="chip ${v.replace(/ /g, '-')}">${v}</span>`

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>SolarFit — A0 poster</title><style>
@font-face { font-family: Outfit; src: url(${font}) format('woff2'); font-weight: 100 900 }
@page { size: 841mm 1189mm; margin: 0 }
* { box-sizing: border-box; margin: 0; padding: 0 }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact }
body { width: 841mm; height: 1189mm; overflow: hidden; background: #efebe1; color: #20201b; font-family: Outfit, 'Segoe UI', sans-serif; font-size: 17pt; line-height: 1.32 }
header { background: #20201b; color: #efebe1; padding: 26mm 30mm 20mm; position: relative; overflow: hidden }
header .glow { position: absolute; inset: 0; background: radial-gradient(circle at 85% 20%, rgba(212,255,143,.35), transparent 45%), radial-gradient(circle at 70% 90%, rgba(255,200,87,.25), transparent 40%) }
.label { font-family: Consolas, monospace; letter-spacing: .08em; text-transform: uppercase; font-size: 14pt; display: flex; align-items: center; gap: 4mm }
.label::before { content: ''; width: 4mm; height: 4mm; background: #b9ec67 }
header h1 { font-size: 118pt; font-weight: 500; letter-spacing: -.03em; line-height: 1; margin-top: 8mm; position: relative }
header .sub { font-size: 30pt; max-width: 640mm; margin-top: 6mm; color: #e6e0d2; position: relative }
header .who { margin-top: 10mm; font-size: 18pt; color: #cec5b0; position: relative }
main { padding: 14mm 22mm 0; display: grid; grid-template-columns: 1fr 1fr; gap: 10mm }
section { background: #f7f4ed; border-radius: 6mm; padding: 9mm 10mm }
section.dark { background: #20201b; color: #efebe1 }
section h2 { font-size: 32pt; font-weight: 500; letter-spacing: -.02em; margin: 3mm 0 4mm; line-height: 1.05 }
.num { font-size: 15pt; font-family: Consolas, monospace; color: #7a756a }
.dark .num { color: #b9ec67 }
.facts { display: grid; grid-template-columns: 1fr 1fr; gap: 5mm; margin-top: 3mm }
.fact b { display: block; font-size: 36pt; font-weight: 500; line-height: 1 }
.fact span { font-size: 13.5pt; color: #4b4840 }
.dark .fact span { color: #cec5b0 }
ul { padding-left: 7mm } li { margin-bottom: 2mm }
table { width: 100%; border-collapse: collapse; font-size: 13.5pt; margin-top: 3mm }
th, td { text-align: left; padding: 1.6mm 2mm; border-bottom: .4mm solid #ddd6c6 } th { font-weight: 600 }
.chip { font-family: Consolas, monospace; font-size: 11pt; text-transform: uppercase; padding: .6mm 2mm; border-radius: 1.5mm; white-space: nowrap }
.supported { background: #d4ff8f } .partially-supported { background: #ffc857 } .not-supported { background: #f0a37a }
svg { width: 100%; height: auto; display: block; margin-top: 3mm }
.shots { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; margin-top: 4mm }
.shots img { width: 100%; border-radius: 3mm; display: block; aspect-ratio: 1440 / 900; object-fit: cover; object-position: top }
.big { font-size: 58pt; font-weight: 500; line-height: 1; color: #20201b }
.dark .big { color: #d4ff8f }
.span2 { grid-column: span 2 }
footer { padding: 8mm 22mm; font-size: 11.5pt; color: #5d594f; display: flex; justify-content: space-between; gap: 10mm }
</style></head><body>
<header><div class="glow"></div>
<p class="label" style="position:relative">UN Sustainable Development Goal 7 · Affordable and clean energy</p>
<h1>SolarFit</h1>
<p class="sub">Hour-by-hour rooftop solar sizing for Moldovan homes under net billing, with a free web planner.</p>
<p class="who">Cezar DODON · Liceul Teoretic „Orizont”, filiala Durlești · Supervisor: Azamat Jauysh · MoldSEF III. Information Technology · Infomatrix: Software Development</p>
</header>
<main>
<section class="dark"><p class="label">01 · The problem</p><h2>Power got expensive. Solar got confusing.</h2>
<div class="facts">
<div class="fact"><b>≈ 80 %</b><span>of Moldova's electricity was imported in 2025 (IES Lublin)</span></div>
<div class="fact"><b>4.58–4.99</b><span>lei/kWh: household tariffs approved by ANRE on 25 Nov 2026 (+26–29 %)</span></div>
<div class="fact"><b>2.87</b><span>lei/kWh: average net-billing credit for an exported kWh in 2026 (Premier Energy)</span></div>
<div class="fact"><b>1,200</b><span>kWh per kWp: the rule of thumb most families still hear (size = yearly use / 1,200)</span></div>
</div></section>

<section><p class="label">02 · Hypotheses (registered before any code)</p><h2>Does hourly sizing pay?</h2>
<table><tbody>
<tr><td>H1 · C beats rule of thumb A by ≥ 10 %</td><td>${chip(h.H1.verdict)}</td></tr>
<tr><td>H2 · C beats monthly balance B by ≥ 5 %</td><td>${chip(h.H2.verdict)}</td></tr>
<tr><td>H3 · C keeps ≥ 95 % of hindsight optimum</td><td>${chip(h.H3.verdict)}</td></tr>
<tr><td>H4 · battery decision right in ≥ 90 %</td><td>${chip(h.H4.verdict)}</td></tr>
<tr><td>H5 · C runs in &lt; 250 ms per home</td><td>${chip(h.H5.verdict)}</td></tr>
<tr><td colspan="2"><i>Amendment 1, registered before experiment 2 (credit 1.19 lei):</i></td></tr>
<tr><td>H6 · C beats B by ≥ 5 %</td><td>${chip(h.H6.verdict)}</td></tr>
<tr><td>H7 · C beats A by ≥ 10 %</td><td>${chip(h.H7.verdict)}</td></tr>
<tr><td>H8 · C keeps ≥ 95 % of optimum</td><td>${chip(h.H8.verdict)}</td></tr>
<tr><td>H9 · battery decision right in ≥ 90 %</td><td>${chip(h.H9.verdict)}</td></tr>
</tbody></table></section>

<section class="span2"><p class="label">03 · Method</p><h2>120 homes · 40 places · sized on 2015–2019, judged on 2020–2023</h2>
<div style="display:grid;grid-template-columns:1.15fr 1fr;gap:8mm;align-items:center">
${fig.figArchitecture()}
<ul>
<li><b>Sun:</b> PVGIS 5.3 hourly PV, 1 kWp south 35°, 78,888 hours per place.</li>
<li><b>Homes:</b> 3 synthetic types (away at work, home all day, electric-heavy), 1,500–7,000 kWh/year.</li>
<li><b>A</b> rule of thumb · <b>B</b> monthly balance · <b>C</b> SolarFit: 21 sizes × 3 batteries, every hour, net billing, 20-year NPV.</li>
<li>Paired bootstrap 95 % CI, 10,000 resamples · 36 unit tests · SHA-256 of the plan stored with the results.</li>
</ul></div></section>

<section><p class="label">04 · Experiment 1 · 2026 prices</p><h2>The rule of thumb leaves most of the roof unused.</h2>
${fig.figNpv(640, 260)}
<p style="margin-top:3mm"><span class="big">+${n0(h.H1.diffLei.value)} lei</span><br>per home over 20 years, C vs A (95 % CI ${n0(h.H1.diffLei.low)}–${n0(h.H1.diffLei.high)}). B = C: at 2.87 lei an exported kWh already pays for a panel, so both build the 10 kW maximum.</p></section>

<section><p class="label">05 · When does hourly matter? (exploratory)</p><h2>Only when the export credit is low.</h2>
${fig.figSweep(640, 250)}
<p style="margin-top:3mm">At 1.19 lei (April 2024) C beat B by just <b>+${pct(h.H6.gain, 1)}</b> (CI ${n0(h.H6.diffLei.low)}–${n0(h.H6.diffLei.high)} lei); at 1.00 lei by +10 %; at 0.75 lei by +73 %.</p></section>

<section><p class="label">06 · Batteries and speed</p><h2>Right about batteries in ${pct(h.H9.accuracy, 1)} of homes.</h2>
${fig.figConfusionLatency(640, 150)}
<p style="margin-top:3mm">Only C can recommend a battery: 16 of 120 homes at 1.19 lei, all electric-heavy, no false alarm. At 2026 prices no battery paid, even at 150 €/kWh. C needs ${e1.latency.hourly.median.toFixed(1)} ms per home (≈ 40 ms in a browser).</p></section>

<section class="dark"><p class="label">07 · Economic benefit</p><h2>Free tool, six-figure difference.</h2>
<table><tbody>
<tr><td>SolarFit</td><td><b>0 lei</b> · open source, runs in the browser</td></tr>
<tr><td>PVsyst Professional</td><td>≈ CHF 700 / year (engineers)</td></tr>
<tr><td>Aurora Solar Basic</td><td>≈ US$159 / user / month (installers)</td></tr>
<tr><td>PVGIS (EU)</td><td>free, energy only, no net billing</td></tr>
<tr><td>10 kWp system</td><td>≈ 164,300 lei · median payback 4.6 years</td></tr>
<tr><td>1,000 homes with SolarFit</td><td><b>≈ ${n0(h.H1.diffLei.value / 1000)} million lei</b> more value than with the rule</td></tr>
</tbody></table></section>

<section class="span2"><p class="label">08 · The product · solarfit (EN / RO / RU)</p><h2>Roof planner · sun atlas · shadow game · open research</h2>
<div class="shots" style="grid-template-columns:1fr 1fr 1fr 1fr"><img src="${img('home.png')}"><img src="${img('planner.png')}"><img src="${img('atlas.png')}"><img src="${img('game.png')}"></div></section>

<section><p class="label">09 · Conclusions</p><h2>Build as big as the roof allows.</h2>
<ul><li>At 2026 prices the best home system is the largest allowed; sizing to the yearly bill wastes ≈ 181,000 lei per home (H1 supported).</li>
<li>Hourly sizing ≈ monthly spreadsheet at 2026 prices (H2 not supported); ahead only at low credits and for batteries.</li>
<li>Limits: synthetic loads, south roofs only, price snapshot. Next: real meter data from volunteer families.</li></ul></section>

<section><p class="label">10 · Responsible AI & reproducibility</p><h2>Every number can be re-run.</h2>
<ul><li>AI assistant (Claude, Anthropic) helped write code and text; all prompts and checks in <b>docs/AI_USAGE.md</b>.</li>
<li>No personal data; the site has no server and no AI.</li>
<li><b>npm run benchmark</b> · plan SHA-256 ${e2.preregistrationSha256.slice(0, 16)}…</li>
<li>github.com/dodoncezar00-coder/SolarFit</li></ul></section>
</main>
<footer><span>[1] UN A/RES/70/1, Goal 7 · [2] Huld et al. (2012) Solar Energy 86 · [3] Luthander et al. (2015) Applied Energy 142 · [4] ANRE, 25 Nov 2026 · [5] Premier Energy, net billing FAQ · [6] Efron &amp; Tibshirani (1993)</span><span>Sun data: PVGIS © European Union</span></footer>
</body></html>`

const htmlFile = path.join(here, 'poster.html')
const pdfFile = path.join(here, 'SolarFit_poster_A0.pdf')
fs.writeFileSync(htmlFile, html)
fs.rmSync(pdfFile, { force: true })
execFileSync(chrome, ['--headless=new', '--no-pdf-header-footer', '--virtual-time-budget=6000', `--print-to-pdf=${pdfFile}`, pathToFileURL(htmlFile).href], { stdio: 'ignore' })
const pdf = fs.readFileSync(pdfFile)
const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page(?![s])/g) ?? []).length
console.log(`SolarFit_poster_A0.pdf: ${pages} page(s), ${(pdf.length / 1024 / 1024).toFixed(1)} MB${pages !== 1 ? '  <-- must be 1 page' : ''}`)
if (pages !== 1) process.exitCode = 1
