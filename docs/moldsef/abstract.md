**THEMATIC CATEGORY:** III. Information Technology\
**PROJECT TITLE:** SolarFit — Hour-by-Hour Rooftop Solar Sizing for Moldovan Households under Net Billing, with a Free Interactive Web Planner (UN SDG 7)\
**AUTHORS:** Cezar DODON\
**GRADE:** Grade 12\
**INSTITUTION:** Liceul Teoretic „Orizont”, filiala Durlești

## 1. AIM OF THE RESEARCH & SCIENTIFIC HYPOTHESIS

Moldova imported about 80 % of its electricity in 2025, and on 25 November 2026 household tariffs rose to 4.58–4.99 lei/kWh [4]. Since 2024 new home solar systems use net billing: a kWh exported to the grid is credited at the supplier's monthly purchase price (2.87 lei/kWh on average in January–October 2026), less than a kWh bought [5]. Families and many installers still size systems with a rule of thumb (yearly use ÷ 1,200 kWh per kWp).

This research hypothesised that sizing a system by **simulating every hour** of real sun data against the household's use (method C) would give **at least 10 % more** 20-year net present value (NPV) than the rule of thumb (A) and **at least 5 % more** than a monthly-balance spreadsheet (B), would keep ≥ 95 % of the hindsight optimum on unseen years, would decide correctly about a battery in ≥ 90 % of homes, and would run in under 250 ms (H1–H5). After the first run, a second experiment was registered for a low export credit (H6–H9).

## 2. TOPICALITY, SCIENTIFIC VALUE & ECONOMIC APPLICABILITY (30-PT FOCUS)

UN SDG 7 asks for affordable and clean energy for all [1]. For a Moldovan home the cheapest kWh is one made on its own roof, but only if the system has the right size. **Unit cost:** a 5 kWp system costs about 87,100 lei and a 10 kWp system about 164,300 lei (780 €/kWp + 500 €, Moldovan installer lists, 19.8 lei/€). **Result:** in 120 simulated homes the rule of thumb chose 2.9 kWp on average where 10 kWp was best; SolarFit's choice was worth **180,900 lei more per home over 20 years** (+216 %; 95 % CI 175,600–186,000 lei), about **181 million lei per 1,000 homes**. Payback stayed short (median 4.6 years). **Comparison with alternatives:** SolarFit is free, open source and runs in the browser; engineering software such as PVsyst costs about CHF 700 a year, installer platforms such as Aurora Solar about US$159 per user per month, and the free EU tool PVGIS gives energy but not money under Moldovan net billing [2]. The team paid only for an AI-assistant subscription; hosting is free.

## 3. METHODOLOGY, ARCHITECTURE & EQUIPMENT USED

**Data:** hourly PV output of 1 kWp (south, 35°, 14 % losses) from PVGIS 5.3 (SARAH3, ERA5) for 40 Moldovan places, 2015–2023 [2]. **Households:** no public hourly metering data was found, so loads are synthetic: three types (away at work, home all day, electric-heavy with air conditioning), 1,500–7,000 kWh/year, with random day and hour variation; N = 40 places × 3 types = **120 homes**. **Methods** choose 0–10 kWp in 0.5 kWp steps: A, rule of thumb; B, monthly balance; C, SolarFit: hourly simulation of all 21 sizes × 3 batteries (0, 5, 10 kWh; 90 % round trip) with net billing [3]. **Honest test:** every method sized the system on 2015–2019 and was judged on **2020–2023**, years it never saw; a hindsight optimum (C run on the test years) is the reference. NPV: 20 years, 5 % discount, 0.5 %/year degradation, battery replaced in year 10. Statistics: paired bootstrap, 10,000 resamples [6]. Hypotheses, thresholds and seeds were committed to Git **before** the code and the run, with a SHA-256 fingerprint stored in the results; the second experiment was added as a dated amendment before it ran. **Equipment:** TypeScript engine shared by the website, tests (36) and benchmark; React + Vite; Node 24; desktop PC, Intel i7-9700K. **Responsible AI and privacy:** an AI assistant (Claude, Anthropic) helped write code and text; prompts and checks are logged in the repository. The website runs fully in the browser and stores no personal data.

## 4. EXPERIMENTAL DATA ANALYSIS & BENCHMARK RESULTS

**Experiment 1 (2026 prices, credit 2.87 lei/kWh).** Mean NPV on the test years: A 83,800 lei, B 264,700, C 264,700, optimum 264,700. An exported kWh already pays for a panel, so B, C and the optimum chose the 10 kWp limit in all 120 homes and never a battery. **H1 supported** (+180,900 lei, +216 %); **H2 not supported** (C = B exactly); H3 and H4 held only trivially; **H5 supported** (median 12.6 ms for C; A 0.04 ms, B 0.43 ms).

**Experiment 2 (credit 1.19 lei/kWh, the April 2024 level).** Mean NPV: A 36,100, B 47,300, C 47,900, optimum 48,000 lei. **H6 partially supported:** C beat B by 619 lei (CI 438–808), only +1.3 %. **H7 supported** (+11,800 lei, +33 %), **H8 supported** (C kept 99.8 % of the optimum), **H9 supported** (battery decision correct in 97.5 % of homes: 16 true buys, 3 missed, 0 false; A and B never buy one, 84.2 %).

**Exploratory sweep of the credit (0.75–3.00 lei/kWh):** above about 1.5 lei all methods except A build the maximum and B = C; below that the hourly method pulls ahead, +10 % over B at 1.00 lei and +73 % at 0.75 lei. Figures 1–3 are in the Visual Annex.

## 5. CONCLUSIONS

- The rule-of-thumb hypothesis was proven strongly (H1, H7): sizing to the yearly bill wastes most of the value of a roof under Moldovan net billing; at 2026 prices families should build as large as the roof and the 10 kW limit allow.
- Hourly simulation did not beat a monthly spreadsheet at 2026 prices (H2 not supported) and only slightly at 1.19 lei (H6 partial); its value appears when the export credit is low and in the battery decision (97.5 % correct).
- The MVP (planner, sun atlas, shadow game, research page in EN/RO/RU) runs the same tested engine in 40 ms in a browser. Limits: synthetic loads, south-facing panels only, 2026 price snapshot.

## 6. BIBLIOGRAPHY

[1] United Nations (2015). *Transforming our world: the 2030 Agenda for Sustainable Development* (A/RES/70/1), Goal 7.\
[2] Huld, T., Müller, R., Gambardella, A. (2012). A new solar radiation database for estimating PV performance in Europe and Africa. *Solar Energy*, 86(6), 1803–1815.\
[3] Luthander, R., Widén, J., Nilsson, D., Palm, J. (2015). Photovoltaic self-consumption in buildings: a review. *Applied Energy*, 142, 80–94.\
[4] ANRE (2026). Decision on regulated electricity prices of 25 November 2026, as reported by TV8.md and Moldova1.md.\
[5] Premier Energy (2026). *Mecanismul de facturare netă*. premierenergy.md (accessed 15 December 2026).\
[6] Efron, B., Tibshirani, R. J. (1993). *An Introduction to the Bootstrap*. Chapman & Hall.
