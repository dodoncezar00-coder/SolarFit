# SolarFit ☀ — sunlight, sized right

**Should a Moldovan family put solar panels on the roof, and how many?** SolarFit answers by simulating every hour of five years of real sun data (PVGIS, EU) against the family's daily rhythm, under Moldova's 2026 net-billing rules and tariffs.

- **UN Sustainable Development Goal 7:** affordable and clean energy.
- **Competitions:** Infomatrix (Software Development) · MoldSEF (III. Information Technology)
- **Author:** Cezar Dodon · Liceul Teoretic „Orizont”, filiala Durlești · Supervisor: Azamat Jauysh
- **Live site:** https://solar-fit-bay.vercel.app
- **Languages:** English, Română, Русский

## 1. The problem

Moldova imported about 80 % of its electricity in 2025, and on 25 November 2026 ANRE raised household tariffs to 4.58 lei/kWh (Premier Energy) and 4.99 lei/kWh (FEE Nord). Since 2024 new home solar systems use **net billing**: a kWh used at home saves the full tariff, a kWh exported earns only the supplier's monthly purchase price (2.87 lei/kWh on average in 2026). Families and installers still size systems with a rule of thumb (yearly use ÷ 1,200). Professional tools cost hundreds of euros a year and do not know Moldovan rules.

## 2. The solution

| Page | What it does |
|---|---|
| **Roof planner** | Town (40 places), household type, yearly use, roof area → best size and battery, cost, payback, 20-year value, month-by-month and average-day charts, comparison of the three methods |
| **Sun atlas** | Yearly solar yield of 40 places, 2015–2023, map and ranking |
| **Shadow game** | Place panels on a roof with a chimney, a tree and a neighbour's house; watch the sun move; score against the best layout (3 levels) |
| **Research** | Hypotheses, verdicts, results, confusion matrices, speed, economics, limitations |
| Problem · Solution · About | The story, the method, sources, Responsible AI |

Everything runs in the browser: no server, no account, no cookies, no tracking.

## 3. Architecture

```mermaid
flowchart LR
  P[PVGIS 5.3 hourly PV<br/>40 places, 2015–2023] --> E
  L[Load model<br/>3 household types] --> E
  C[Prices: ANRE, Premier Energy,<br/>installer lists] --> E
  E[Sizing engine — TypeScript<br/>simulate · net billing · NPV<br/>methods A, B, C] --> W[Website — React + Vite<br/>planner · atlas · game]
  E --> B[Benchmark — Node<br/>120 homes, 2 experiments]
  B --> R[results/*.json] --> D[MoldSEF PDFs and A0 poster]
  R --> W
```

- `src/utils/solar/` — engine: `load.ts`, `simulate.ts`, `economics.ts`, `methods.ts`, `locations.ts` (27 tests)
- `src/utils/game/` — sun position and shadow geometry for the game (9 tests)
- `research/` — `PREREGISTRATION.md`, `fetchPvgis.ts`, `benchmark.ts`, `benchmarkExp2.ts`, `stats.ts`, `data/pv/`, `results/`
- `docs/moldsef/` — abstract, visual annex, research paper, research plan, logbook (Markdown sources + PDFs), `poster/`
- `docs/` — `AI_USAGE.md`, `PITCH.md` (EN + RO), `DEFENCE_NOTES.md`, `USABILITY_TEST.md`

## 4. Research (summary)

Pre-registered before any method code (commit `722554b`). Three methods — **A** rule of thumb, **B** monthly balance, **C** SolarFit hourly optimiser (21 sizes × 3 batteries) — on **120 synthetic households at 40 places**. Each method sizes on 2015–2019 and is judged on **2020–2023**.

| | Experiment 1 · credit 2.87 lei (2026) | Experiment 2 · credit 1.19 lei (Apr 2024), Amendment 1 |
|---|---|---|
| Mean 20-year NPV A / B / C / optimum | 83,800 / 264,700 / 264,700 / 264,700 lei | 36,100 / 47,300 / 47,900 / 48,000 lei |
| C vs A | **+180,900 lei** (CI 175,600–186,000), H1 supported | +11,800 lei (+33 %), H7 supported |
| C vs B | **0** — H2 not supported | +619 lei (+1.3 %), H6 partially supported |
| C vs hindsight optimum | 1.000 (H3, trivially) | 0.998, H8 supported |
| Battery decision | 100 % (H4, trivially: nobody buys one) | 97.5 %, H9 supported |
| Speed of C | median 12.6 ms (H5 supported) | — |

**Main finding:** at 2026 prices an exported kWh already pays for a panel, so the best system is the largest allowed (10 kW). The rule of thumb builds 2.9 kWp on average and leaves ≈ 181,000 lei per home on the table. Hourly sizing matters only when the export credit is low (+10 % over B at 1.00 lei, +73 % at 0.75 lei, exploratory) and for battery decisions.

Reproduce:

```bash
npm install
npm test                  # 36 tests
npm run benchmark         # experiment 1  → research/results/benchmark.json (≈ 30 s)
npm run benchmark:exp2    # experiment 2  → research/results/benchmark_exp2.json
npm run docs:moldsef      # PDFs (needs Google Chrome)
npm run poster            # A0 poster (needs Google Chrome)
```

The SHA-256 of `research/PREREGISTRATION.md` is stored in each result file. Experiment 1's value matches the file as committed in `722554b` (before Amendment 1); experiment 2's matches the current file.

## 5. Economic benefit

| Item | Value |
|---|---|
| Cost of SolarFit for a family | 0 lei (static site, free hosting, runs in the browser) |
| 5 kWp / 10 kWp system | ≈ 87,100 / 164,300 lei (780 €/kWp + 500 €) |
| Extra 20-year value vs rule of thumb | +180,900 lei per home (+216 %) |
| 1,000 homes | ≈ 181 million lei |
| PVsyst Professional | ≈ CHF 700 / year (secondary sources) |
| Aurora Solar Basic | ≈ US$159 / user / month (as reported from the vendor page) |
| PVGIS (EU) | free, energy only, no Moldovan net billing |

**Cost to build:** US$24 (Claude Pro subscription for the AI assistant); GitHub and Vercel free plans, so US$0 for hosting. Working time: about 6 hours by the author (his estimate), not priced.

## 6. Infomatrix checklist

- [x] Original problem tied to a UN goal (SDG 7), local data (Moldova)
- [x] Working product: 8 pages, 3 languages, responsive, no login
- [x] Scientific method: pre-registered hypotheses, 3 methods, N = 120, held-out years, bootstrap CIs, confusion matrices, latency
- [x] Economic analysis: unit cost, competitor prices, % gain
- [x] Responsible AI: models, prompts and checks in `docs/AI_USAGE.md`; no personal data
- [x] Documentation: abstract (2 pages), visual annex (1 page), research paper, research plan, logbook, A0 poster, EN/RO pitch
- [ ] Usability test with recorded results (`docs/USABILITY_TEST.md`, not yet run)
- [ ] Author's own checks and logbook entries
- [ ] Supervisor review of the hypotheses and Amendment 1

## 7. Timeline

| Date | Step |
|---|---|
| 15 Dec 2026 | Topic chosen; pre-registration; engine and tests; PVGIS data; experiment 1; Amendment 1; experiment 2; website; documents and poster (with an AI assistant, see `docs/AI_USAGE.md`) |

## 8. Problems faced

- **H2 failed.** The export credit in 2026 is high enough that panels pay off from exports alone, so the monthly method finds the same answer as the hourly one. Reported as is; a second experiment was registered before it ran.
- **PVGIS dropped the connection** during the download (40 files of ~7 MB); the script now retries.
- **A wrong test:** the first shadow-game test assumed December shadows always cost more than June ones; in June the sun rises in the north-east and casts long morning shadows too. The test failed and was replaced.
- **Chrome's new `scrollTo`** returns a promise, which broke a React effect; fixed.

## 9. Licence and data

Code: MIT. Sun data: PVGIS © European Union, 2001–2026 (re-use allowed with attribution). Fonts: Outfit and Geist Mono (SIL Open Font Licence), self-hosted.
