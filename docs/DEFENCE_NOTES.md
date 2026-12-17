# Defence notes — SolarFit

For the 7-minute Q&A. The author should be able to say all of this without notes. Work the calculations by hand first; the check values are here so you know when you are right.

## 1. Calculations to do by hand (show them in the logbook)

**a) Cost of a 5 kWp system.** 780 €/kWp × 5 + 500 € = ? €; × 19.8 lei/€ = ? lei.\
Check: 4,400 € → 87,120 lei.

**b) What one exported kWp earns.** 1 kWp in Chișinău makes about 1,250 kWh a year (Sun atlas page). If all of it is exported at 2.87 lei/kWh, how much is that per year? How many years to pay back the 780 € (15,444 lei) the extra kWp costs?\
Check: ≈ 3,590 lei/year → ≈ 4.3 years. *This is the whole reason H2 failed: an extra panel pays for itself even if nobody at home uses its power.*

**c) Net present value.** NPV = −cost + Σ (savings × 0.995^(t−1) − upkeep) / 1.05^t for t = 1…20. Do it for a 5 kWp system with 20,000 lei savings in year 1 and upkeep 1 % of the PV cost (871 lei/year). Use a calculator or a spreadsheet, not the project code.\
Check: ≈ 141,700 lei (the code gives 141,682 for `npv(5, 0, 20000)` in `src/utils/solar/economics.ts`).

**d) Battery round trip.** A battery stores 10 kWh of surplus. With 90 % round-trip efficiency, how much comes back? Under the 2026 prices, what is that worth compared with exporting the 10 kWh?\
Check: 9 kWh × 4.58 = 41.2 lei vs 10 × 2.87 = 28.7 lei → 12.5 lei a day at best, ~3,000–4,500 lei a year for a full battery every sunny day. A 10 kWh battery costs 3,000 € + 600 € ≈ 71,300 lei and is replaced once in year 10; about 4,000 lei a year for 20 years is worth only ≈ 50,000 lei today at 5 %, so it does not pay back. That is why no battery was chosen in experiment 1.

## 2. Likely questions and short answers

- **Why did your main hypothesis fail?** Because at 2026 prices the export credit (2.87 lei) is high enough that every panel pays for itself even if all its power is exported. The best answer is "the maximum allowed", and the monthly spreadsheet finds that too. I reported it honestly and did not move the threshold.
- **Isn't the second experiment just looking for a win?** It was registered with new thresholds before it ran, and justified by a real price: the credit was 1.19–1.27 lei in the first half of 2024. Its main hypothesis H6 was again only partially supported (+1.3 %).
- **Why synthetic households?** No public hourly meter data for Moldovan homes was found. Three different types test the method on very different rhythms. Real data from volunteer families is the next step.
- **Why judge on 2020–2023?** If a method is judged on the same data it was tuned on, it looks better than it is. A family sizes a system on the past and lives with it in the future.
- **What is the hindsight optimum?** The best system if you had known 2020–2023 in advance. No real method can reach it; it shows how much value is left. SolarFit kept 99.8 % of it in experiment 2.
- **Is 10 kWp realistic for every house?** No. Many roofs and connections are smaller; the planner limits the size by roof area. The 181 million lei per 1,000 homes assumes each could take 10 kWp.
- **Where do the prices come from?** ANRE decision of 25 Nov 2026 (press), Premier Energy's published monthly purchase prices, Moldovan installer price lists. Battery price is an assumption.
- **What did the AI do and what did you do?** (Answer honestly from your own logbook column.)
- **Confusion matrix — what are the 3 false negatives?** Three electric-heavy homes where a battery would have paid a little in 2020–2023 but not in 2015–2019. No false positives: SolarFit never recommended a battery that did not pay.
- **Why is C slower than B but still fine?** C simulates 63 × 43,824 hours ≈ 2.8 million steps: 12.6 ms in Node, ≈ 40 ms in a browser. The limit was 250 ms.

## 3. Things not to claim

- Not "SolarFit always beats other methods" — it equals the monthly method at 2026 prices.
- Not "tested with real families" — loads are synthetic; there was no field test yet.
- Not "official prices" for PVsyst or Aurora — those came from secondary pages.

## 4. Sources the author read (17 December 2026)

The author's summaries, as he sent them. He read the abstracts and summary pages, not the full texts. The assistant had first given a one-line "why we cite it" note for each; the details after the dash are what he added from the sources.

- [2] Huld et al. (2012): This paper explains how PVGIS builds its solar radiation datasets from satellite data, which SolarFit cites because that same PVGIS data powers its sun estimates—and I saw they derive the irradiance models from geostationary satellite observations like Meteosat and compare them against ground station measurements.
- [3] Luthander et al. (2015): This review looks at how much solar power households actually use themselves and shows that batteries boost self-consumption more than just shifting when appliances run, which connects to why only 18% of the solar energy was used directly at home in the case study—and in their conclusions they note that more research is still needed on larger datasets and combined demand-side measures like smart controls or electric vehicles.
- [6] Efron & Tibshirani (1993): A bootstrap repeatedly resamples your actual data with replacement to estimate uncertainty and confidence intervals, and SolarFit cites this classic book because it's the statistical method behind the confidence intervals shown on the Research page—and the publisher description notes it's aimed at applied statisticians, data analysts, and researchers who want computer-based inference without heavy theoretical formulas.

Assistant's check: the Meteosat / ground-station detail and the publisher's description of the book's readers match the sources. For [3], the paper's highlights name behavioural responses and the effect on the distribution grid as topics for further study; the detail above (larger datasets, smart controls, electric vehicles) was not checked against the full text.
