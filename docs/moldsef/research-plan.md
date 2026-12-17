# SolarFit — Research Plan

**Author:** Cezar DODON · **Supervisor:** Azamat Jauysh · **Institution:** Liceul Teoretic „Orizont”, filiala Durlești\
**Category:** III. Information Technology (MoldSEF) · Software Development (Infomatrix)\
**Compiled:** 15 December 2026 from `research/PREREGISTRATION.md` (committed 15 December 2026, before any method code; Amendment 1 committed before experiment 2). Drafted with an AI assistant; the author must read and be able to defend every point.

## 1. Problem

Moldova's households pay 4.58–4.99 lei/kWh for electricity after the ANRE decision of 25 November 2026. Rooftop solar can cut that bill, but since 1 January 2024 new systems are paid by **net billing**: an exported kWh earns the supplier's monthly purchase price, less than the retail tariff. Sizing rules made for the old net metering may now be wrong.

## 2. Research question

Does sizing a home system by simulating every hour of real sun data against the family's use give more value than the rules families and installers use today?

## 3. Hypotheses (registered before the run)

| # | Hypothesis | Decision rule |
|---|---|---|
| H1 | Hourly optimiser C beats the rule of thumb A | mean NPV(C) − NPV(A) > 0 with 95 % CI lower bound > 0, and gain ≥ 10 % of mean NPV(A) |
| H2 | C beats the monthly balance B | as H1, gain ≥ 5 % of mean NPV(B) |
| H3 | C, sized on 2015–2019, keeps the value on 2020–2023 | mean NPV(C) ÷ mean NPV(hindsight optimum) ≥ 0.95 |
| H4 | C decides about a battery correctly | agreement with the hindsight optimum ≥ 90 % of homes |
| H5 | C is fast enough for a web page | median ≤ 250 ms per home |
| H6–H9 | Same as H2, H1, H3, H4 with the export credit at 1.19 lei/kWh | Amendment 1, registered after experiment 1 and before experiment 2 |

## 4. Variables

- **Independent:** sizing method (A, B, C); in experiment 2 and the exploratory sweep, the export credit.
- **Dependent:** 20-year NPV on the held-out years (lei); chosen kWp and battery; share of PV used at home; payback; run time.
- **Controlled:** the same 120 homes, seeds, sun data, prices and code for all methods.

## 5. Materials and data

- PVGIS 5.3 hourly PV output, 40 places, 2015–2023 (EU Joint Research Centre), downloaded once with `research/fetchPvgis.ts`; raw-response SHA-256 values in `research/data/pv/meta.json`.
- Synthetic household loads (`src/utils/solar/load.ts`): three types, 1,500–7,000 kWh/year. **Limitation:** no public hourly Moldovan meter data was found.
- Prices: ANRE tariffs (press reports of 25 Nov 2026), Premier Energy's monthly prosumer purchase prices (2024–2026), Moldovan installer price lists; battery price and financial parameters are assumptions.
- Software: TypeScript, Node 24, Vitest; hardware: desktop PC, Intel i7-9700K.

## 6. Procedure

1. Commit the pre-registration (done: commit `722554b`).
2. Write the engine, the three methods and unit tests on made-up data only.
3. Download the PVGIS data and commit it.
4. Run `npm run benchmark` once (experiment 1) and commit the results unchanged.
5. If the results show a regime not covered by the plan, register an amendment **before** any new run (done: Amendment 1, experiment 2, `npm run benchmark:exp2`).
6. Report every verdict, including failures.

## 7. Analysis

Paired bootstrap 95 % confidence intervals (10,000 resamples, seed 20261215) for mean NPV differences and ratios; 2×2 confusion matrices for the battery decision; median run time from 5 timed repeats after one warm-up.

## 8. Risks and how they are handled

| Risk | Handling |
|---|---|
| Synthetic loads may not match real homes | Declared as the main limitation; three different types tested; real meter data is the next step |
| Prices change | Exploratory sweep of the export credit; planner lets the user change every price |
| Testing on the data used for sizing | Methods see 2015–2019 only; they are judged on 2020–2023 |
| Changing hypotheses after seeing results | Hypotheses committed first; SHA-256 stored with results; changes only as dated amendments |

## 9. Timeline

| Date | Step | Status |
|---|---|---|
| 15 Dec 2026 | Topic chosen; pre-registration; engine; data; experiments 1 and 2; website; documents | done (with AI assistant) |
| 17 Dec 2026 | Tests and experiment 2 repeated on a second computer (MacBook Air, Apple M2): identical results | done |
| 17 Dec 2026 | Usability test with 6 real people (31/36 tasks, rating 3.7/5) | done |
| next weekly review | Supervisor reviews hypotheses and Amendment 1 | open |
| before the competition | Author's checks: hand calculation of one NPV, re-run on own laptop, real meter data from at least one family, usability test | open |
