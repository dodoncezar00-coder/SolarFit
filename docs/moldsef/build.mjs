// Builds the printable MoldSEF documents (PDF) from the Markdown files in this folder and the benchmark results.
// Run from the project root:  npm run docs:moldsef
// Needs Google Chrome (set CHROME to its path if it is not in the default Windows location).
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import * as fig from './figures.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'

// ---------- a small Markdown renderer for the subset these files use ----------
const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const inline = (s) =>
  escapeHtml(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/(^|[\s(„“"])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')

const cells = (row) => row.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())

export function markdown(source, blocks = {}) {
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const out = []
  let i = 0
  const startsBlock = (l) => /^(#{1,4} |- |\d+\. |\||\{\{|> )/.test(l)
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) {
      i++
    } else if (/^\{\{\w+\}\}$/.test(line)) {
      const name = line.slice(2, -2)
      if (!(name in blocks)) throw new Error(`unknown block ${name}`)
      out.push(blocks[name])
      i++
    } else if (/^#{1,4} /.test(line)) {
      const level = line.indexOf(' ')
      out.push(`<h${level}>${inline(line.slice(level + 1))}</h${level}>`)
      i++
    } else if (line.startsWith('|')) {
      const rows = []
      while (i < lines.length && lines[i].startsWith('|')) rows.push(lines[i++])
      const [head, , ...body] = rows
      out.push(`<table><thead><tr>${cells(head).map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`)
    } else if (/^(- |\d+\. )/.test(line)) {
      const ordered = /^\d/.test(line)
      const marker = ordered ? /^\d+\. / : /^- /
      const items = []
      while (i < lines.length && marker.test(lines[i])) items.push(lines[i++].replace(marker, ''))
      const tag = ordered ? 'ol' : 'ul'
      out.push(`<${tag}>${items.map((t) => `<li>${inline(t)}</li>`).join('')}</${tag}>`)
    } else if (line.startsWith('> ')) {
      const quote = []
      while (i < lines.length && lines[i].startsWith('> ')) quote.push(lines[i++].slice(2))
      out.push(`<blockquote>${inline(quote.join(' '))}</blockquote>`)
    } else {
      // A paragraph; a line ending in "\" forces a line break.
      const para = [lines[i++]]
      while (i < lines.length && lines[i].trim() && !startsBlock(lines[i])) para.push(lines[i++])
      out.push(`<p>${para.map((l) => (l.endsWith('\\') ? inline(l.slice(0, -1)) + '<br>' : inline(l) + ' ')).join('')}</p>`)
    }
  }
  return out.join('\n')
}

// ---------- page styles ----------
const base = `
* { box-sizing: border-box; margin: 0; padding: 0 }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact }
body { font-family: 'Times New Roman', Times, serif; color: #000; font-size: 12pt }
a { color: #000; text-decoration: none }
code { font-family: 'Times New Roman', Times, serif }
table { width: 100%; border-collapse: collapse }
th, td { border: 0.6pt solid #555; padding: 2pt 4pt; text-align: left; vertical-align: top }
th { background: #eceef4 }
tr { break-inside: avoid }
`

const styles = {
  abstract: `@page { size: A4 portrait; margin: 17mm 18mm 15mm }
    body { line-height: 1.06 }
    p { text-align: justify; margin-bottom: 3pt; hyphens: auto }
    p:first-of-type { text-align: left }
    h2 { font-size: 12pt; margin: 5pt 0 2.5pt; break-after: avoid }
    ul { padding-left: 16pt; margin-bottom: 3pt } li { text-align: justify }`,
  paper: `@page { size: A4 portrait; margin: 20mm 20mm 20mm }
    body { line-height: 1.2 }
    h1 { font-size: 16pt; text-align: center; margin-bottom: 6pt }
    h2 { font-size: 13pt; margin: 11pt 0 5pt; break-after: avoid }
    h3 { font-size: 12pt; margin: 8pt 0 4pt; break-after: avoid }
    p { text-align: justify; margin-bottom: 5pt; hyphens: auto }
    ul, ol { padding-left: 18pt; margin-bottom: 5pt } li { margin-bottom: 1.5pt }
    table { margin: 3pt 0 8pt; font-size: 10.5pt } table.tight { font-size: 9.5pt }
    figure { break-inside: avoid; margin: 4pt 0 8pt } figure svg { max-width: 100%; height: auto } figcaption { font-size: 10.5pt; margin-top: 2pt }`,
  log: `@page { size: A4 landscape; margin: 12mm }
    body { font-size: 10pt; line-height: 1.18 }
    h1 { font-size: 14pt; margin-bottom: 5pt }
    p { margin-bottom: 4pt }
    table { font-size: 9.5pt; margin: 4pt 0; table-layout: fixed } td:first-child { font-weight: bold }
    th:nth-child(1) { width: 8% } th:nth-child(2) { width: 11% } th:nth-child(3) { width: 16% } th:nth-child(4) { width: 16% }
    th:nth-child(5) { width: 21% } th:nth-child(6) { width: 10% } th:nth-child(7) { width: 18% }`,
  annex: `@page { size: A4 portrait; margin: 10mm 13mm 8mm }
    body { line-height: 1.12 }
    h1 { font-size: 14pt; text-align: center }
    .who { text-align: center; font-size: 11pt; margin-bottom: 4pt }
    figure { margin-bottom: 3pt; break-inside: avoid } figure svg { width: 92%; height: auto; display: block; margin: 0 auto } figcaption { font-size: 9.5pt; margin-top: 1pt; text-align: justify }
    table { font-size: 9pt; margin-top: 2pt } th, td { padding: 1pt 3pt }`,
}

const figure = (body, caption) => `<figure>${body}<figcaption>${caption}</figcaption></figure>`

const blocks = {
  tableHypotheses: fig.tableHypotheses(),
  tableCosts: fig.tableCosts(),
  tableE1: fig.tableResults(fig.e1),
  tableE2: fig.tableResults(fig.e2),
  tableSweep: fig.tableSweep(),
  figSweep: figure(fig.figSweep(), '<b>Figure 2.</b> Exploratory sweep: mean 20-year NPV per home on the evaluation years (2020–2023) as the net-billing export credit changes. Same 120 homes; B and C overlap from about 1.5 lei/kWh up.'),
  figArch: figure(fig.figArchitecture(), '<b>Figure 4.</b> System architecture. One tested TypeScript engine serves the website, the benchmark and the documents.'),
  sha: `<p style="font-size:10pt">SHA-256 of the pre-registration stored with experiment 1 (file at commit 722554b): <code>${fig.e1.preregistrationSha256}</code>; with experiment 2 (after Amendment 1): <code>${fig.e2.preregistrationSha256}</code>.</p>`,
}

const annexBody = `
<h1>SolarFit — Visual Annex</h1>
<p class="who">Cezar DODON · Liceul Teoretic „Orizont”, filiala Durlești · III. Information Technology</p>
${figure(fig.figNpv(), '<b>Figure 1.</b> Mean 20-year NPV per home (lei) on the held-out years 2020–2023, N = 120 homes at 40 places. Experiment 1: B, C and the optimum all chose 10 kWp; the rule of thumb (A) chose 2.9 kWp on average. Experiment 2: C beat B by 1.3 % (CI of the difference 438–808 lei).')}
${figure(fig.figSweep(560, 210), '<b>Figure 2.</b> Exploratory sweep of the export credit. Hourly sizing (C) pulls ahead of the monthly method (B) only below about 1.25 lei/kWh: +10 % at 1.00 lei, +73 % at 0.75 lei.')}
${figure(fig.figConfusionLatency(), '<b>Figure 3.</b> Left: battery decisions in experiment 2 against the hindsight optimum (confusion matrices). Right: median run time per home in experiment 1 (5 repeats, Intel i7-9700K, Node 24).')}
<p style="font-size:9.5pt;margin-top:3pt"><b>Table 1.</b> Registered hypotheses and verdicts (paired bootstrap 95 % CI).</p>
${fig.tableHypotheses()}`

function print(name, title, style, body, { maxPages, maxBytes } = {}) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'solarfit-doc-'))
  const htmlFile = path.join(tmp, `${name}.html`)
  const pdfFile = path.join(here, `${name}.pdf`)
  fs.writeFileSync(htmlFile, `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title><style>${base}${style}</style></head><body>${body}</body></html>`)
  fs.rmSync(pdfFile, { force: true })
  execFileSync(chrome, ['--headless=new', '--no-pdf-header-footer', `--print-to-pdf=${pdfFile}`, pathToFileURL(htmlFile).href], { stdio: 'ignore' })
  if (process.env.KEEP_HTML) fs.copyFileSync(htmlFile, path.join(process.env.KEEP_HTML, `${name}.html`))
  fs.rmSync(tmp, { recursive: true, force: true })
  const pdf = fs.readFileSync(pdfFile)
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page(?![s])/g) ?? []).length
  const problems = []
  if (maxPages && pages > maxPages) problems.push(`more than ${maxPages} pages`)
  if (maxBytes && pdf.length >= maxBytes) problems.push('1 MB or larger')
  console.log(`${name}.pdf: ${pages} page(s), ${(pdf.length / 1024).toFixed(0)} KB${problems.length ? '  <-- ' + problems.join(', ') : ''}`)
  if (problems.length) process.exitCode = 1
}

const doc = (file) => markdown(fs.readFileSync(path.join(here, file), 'utf8'), blocks)
const MB = 1024 * 1024

print('SolarFit_Abstract', 'SolarFit — abstract', styles.abstract, doc('abstract.md'), { maxPages: 2, maxBytes: MB })
print('SolarFit_Visual_Annex', 'SolarFit — visual annex', styles.annex, annexBody, { maxPages: 1, maxBytes: MB })
print('SolarFit_Research_Paper', 'SolarFit — research paper', styles.paper, doc('full-paper.md'))
print('SolarFit_Research_Plan', 'SolarFit — research plan', styles.paper, doc('research-plan.md'))
print('SolarFit_Logbook', 'SolarFit — laboratory logbook', styles.log, doc('logbook.md'))
