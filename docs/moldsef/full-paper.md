# SolarFit: Hour-by-Hour Rooftop Solar Sizing for Moldovan Households under Net Billing

**Cezar DODON** · Liceul Teoretic „Orizont”, filiala Durlești · Supervisor: Azamat Jauysh\
MoldSEF category III. Information Technology · Infomatrix: Software Development · December 2026

## Abstract

Moldova imported about 80 % of its electricity in 2025 and household tariffs rose to 4.58–4.99 lei/kWh in November 2026. Since 2024, new rooftop solar systems are paid by net billing: exported energy earns the supplier's monthly purchase price, less than the retail tariff. We built SolarFit, a free web planner that sizes a home system by simulating every hour of five years of PVGIS sun data against the household's use, and tested it in a pre-registered benchmark of 120 synthetic households at 40 places. Each method sized the system on 2015–2019 and was judged on 2020–2023. At 2026 prices the hourly method chose systems worth 180,900 lei more over 20 years than the common rule of thumb (95 % CI 175,600–186,000), but exactly as much as a monthly spreadsheet, because an exported kWh already pays for a panel and every sensible method builds the 10 kW maximum. In a second registered experiment with the 2024 export credit (1.19 lei/kWh) the hourly method beat the spreadsheet by only 1.3 % but decided correctly about batteries in 97.5 % of homes. An exploratory sweep shows the hourly advantage grows to +10 % at 1.00 lei and +73 % at 0.75 lei.

## 1. Introduction

### 1.1 The problem

Until the end of 2024 most of Moldova's electricity came from the Cuciurgan (MGRES) power plant; the National Bank of Moldova reports it covered about 68 % of needs in 2024 and stopped supplying the right bank on 1 January 2025. In 2025 imports covered around 80 % of demand (IES Lublin commentary 28/2026). On 25 November 2026 the regulator ANRE approved new household prices of 4.58 lei/kWh (Premier Energy, centre and south) and 4.99 lei/kWh (FEE Nord), up from 3.56 and 3.95 lei (press reports by TV8 and Moldova1). UN Sustainable Development Goal 7 asks for affordable, reliable, sustainable and modern energy for all [1]. For a household, the most direct step towards that goal is to produce its own electricity on the roof.

### 1.2 Net billing

Under the old net metering, a kWh exported in summer could be taken back in winter at full price, so the right size was simply "enough to cover the yearly bill". Since 1 January 2024 new prosumers use net billing. Premier Energy explains that energy delivered to the grid is bought at the average closing price of the day-ahead market over the billing period (until that market is liquid, the average purchase price of all sources); the monthly prices it published range from 1.19 lei/kWh (April 2024) to 4.11 lei/kWh (October 2026), with a mean of 2.87 lei/kWh in January–October 2026. A positive balance is carried to the next bill for up to 12 months and can be paid out at year end on request [5]. Because a kWh used at home saves 4.58 lei while an exported one earns 2.87 lei, the timing of use now matters, at least in principle [3].

### 1.3 How families size systems today

The usual rule divides the yearly consumption by about 1,200 kWh produced per kWp. Engineering tools such as PVsyst (about CHF 700 per year, secondary sources) or installer platforms such as Aurora Solar (about US$159 per user per month, as reported from the vendor's page) model hourly energy flows, but they are not built for families and do not include Moldovan net billing. The EU's free PVGIS gives energy, not money [2].

### 1.4 Aim

To build a free planner that uses the professional method (hourly simulation) with Moldovan prices and rules, and to test whether it really gives families more value than the simpler methods.

## 2. Hypotheses

The hypotheses, thresholds, seeds and analysis were committed to Git before any method code existed (`research/PREREGISTRATION.md`, commit `722554b`). NPV is the 20-year net present value measured on held-out years.

{{tableHypotheses}}

H6–H9 were added as Amendment 1 after experiment 1 had run and before experiment 2 ran; the reason is given in section 5.

## 3. Materials and methods

### 3.1 Sun data

PVGIS 5.3 (radiation from SARAH3, weather from ERA5) provides the hourly AC output of a 1 kWp system, facing south, tilted 35°, with 14 % system losses, including the shading of the horizon computed from terrain. We downloaded 2015–2023 for 40 places (Chișinău, Bălți and district towns; coordinates approximate to ±0.05°), 78,888 hours each. The yearly yield ranged from about 1,100 to 1,360 kWh per kWp; the southern towns receive up to 13 % more than the northern ones. Years 2015–2019 (43,824 hours) are the **design years** that methods may see; 2020–2023 (35,064 hours) are the **evaluation years** hidden from them.

### 3.2 Household use

No public hourly meter data for Moldovan homes was found, so household use is synthetic (main limitation). Three types use daily shapes by local hour: (1) away at work, with morning and evening peaks and more daytime use on weekends, 1,800–4,000 kWh/year; (2) home all day, 1,500–3,500 kWh/year; (3) electric-heavy, with a water heater in the morning and evening and air conditioning on summer afternoons, 3,500–7,000 kWh/year. Winter use is 20 % higher than summer use. Day-to-day (log-normal, σ = 0.15) and hour-to-hour (σ = 0.35) variation is added and the series is scaled to the yearly total. The design and evaluation loads of the same home use different random seeds. Local time is UTC+2 (daylight saving ignored).

### 3.3 Energy simulation

For each hour, PV output (kWp × PVGIS value) first covers home use. A surplus charges the battery (if any) and the rest is exported; a deficit is covered by the battery and the rest is imported. The battery has 90 % round-trip efficiency (√0.9 each way), a 10 % minimum charge and at most 0.5 C. Yearly savings = (kWh used at home) × tariff + (kWh exported) × export credit.

### 3.4 Economics

A PV system costs 780 €/kWp plus 500 € (a Moldovan installer lists 5 kW for 3,900 € with about 500 € of grid work extra); a battery costs 300 €/kWh plus a 600 € hybrid-inverter premium and is replaced once in year 10 (assumption: no Moldovan battery price list was found). 19.8 lei/€ (National Bank of Moldova average for December 2025). NPV over 20 years at a 5 % discount rate, with 0.5 % yearly degradation, upkeep of 1 % of the PV cost per year and no tariff growth (conservative).

{{tableCosts}}

### 3.5 Methods compared

All methods choose 0–10 kWp in 0.5 kWp steps (10 kW is the household limit reported for net billing from June 2025).

- **A, rule of thumb:** kWp = yearly use ÷ 1,200, rounded to 0.5. No battery.
- **B, monthly balance:** for each size, PV and use are compared month by month; PV up to the month's use counts as used at home. The size with the best NPV wins. No battery.
- **C, SolarFit hourly optimiser:** for each of 21 sizes × 3 batteries (0, 5, 10 kWh) it simulates all 43,824 design hours and keeps the best NPV.
- **Hindsight optimum:** C run on the evaluation years themselves. No real method can reach it; it shows how much is left on the table.

### 3.6 Experimental design and statistics

N = 40 places × 3 household types = 120 homes; yearly use drawn uniformly with seed 2026 + index. Each method sizes on the design years and is valued on the evaluation years. Differences and ratios of means get paired bootstrap 95 % intervals (10,000 resamples, seed 20261215) [6]. Battery decisions are compared with the hindsight optimum in 2×2 confusion matrices. Run time: median of 5 timed repeats after one warm-up, Node 24 on an Intel i7-9700K desktop.

### 3.7 Architecture

{{figArch}}

One TypeScript engine (`src/utils/solar/`) is used by the website, the 36 unit tests and both benchmark scripts. The documents and the poster read the result files directly, so no number is typed by hand.

## 4. Results

### 4.1 Experiment 1: 2026 prices

{{tableE1}}

The rule of thumb built 2.9 kWp on average. B, C and the hindsight optimum chose **10 kWp in all 120 homes, never with a battery**. The reason is visible in the numbers: one kWp makes about 1,250 kWh a year; even if all of it is exported at 2.87 lei, it earns about 3,600 lei a year, while it costs about 15,400 lei. Each extra kWp therefore pays for itself in about 4–5 years without any self-consumption, and the best size is simply the largest allowed. C − A = **180,900 lei** per home (CI 175,600–186,000), +216 % of A: **H1 supported**. C − B = 0 in every home: **H2 not supported**. H3 (ratio 1.000) and H4 (100 % agreement) are supported only trivially, because nobody chose a battery. C ran in a median 12.6 ms: **H5 supported**. Even with a battery at 150 €/kWh or an export credit of 2.30 lei (exploratory), no battery was chosen and B still equalled C.

### 4.2 Experiment 2: export credit 1.19 lei/kWh

{{tableE2}}

At the April 2024 credit, exports alone no longer pay for every panel, so the size depends on how much of the PV the home uses. B chose 8.9 kWp on average and C 9.5 kWp. C beat B by **619 lei** per home (CI 438–808), only **+1.3 %**: H6 partially supported (direction right, 5 % threshold missed). C beat A by 11,800 lei (+33 %): **H7 supported**. C kept 99.8 % of the hindsight optimum: **H8 supported**. C recommended a 5 kWh battery for 16 homes, all of them electric-heavy; the hindsight optimum chose one for 19; C was right in 97.5 % of homes, with no false recommendation: **H9 supported**. A and B can never recommend a battery and were right in 84.2 % of homes.

### 4.3 Exploratory: when does hourly sizing matter?

{{tableSweep}}

{{figSweep}}

## 5. Discussion

**Why the main hypothesis about hourly sizing failed.** The plan assumed that net billing would make self-consumption decisive. With the 2026 credit it does not: the credit is high enough that an exported kWh already pays for a panel. In that regime the best answer is "build the maximum", and any method that values exports correctly (B or C) finds it. We reported H2 as not supported and did not change its threshold.

**Why an amendment, and why it is not p-hacking.** After experiment 1 we did not look for a setting in which C wins and then claim it. We registered one new condition with a real-world justification (the credit was 1.19–1.27 lei in the first half of 2024), with new hypotheses and thresholds, before running it. Its main hypothesis (H6) was again only partially supported. The sweep that follows is labelled exploratory.

**What the result means for families.** The strongest finding is practical: the rule of thumb, still common, leaves most of a roof's value unused at 2026 prices. A family that uses about 3,000 kWh a year and has 40 m² of south roof would, according to the planner, gain about 207,500 lei of 20-year value with 8 kWp instead of about 67,900 lei with the 2.5 kWp from the rule. The hourly engine still matters for the battery decision and protects families if the credit falls, which is possible because it follows the market price.

**Limitations.** (1) Household loads are synthetic. (2) The benchmark uses south-facing panels at 35° only; the planner offers five roof directions using yearly factors the author measured on PVGIS for Orhei (south-east 94.5 %, east 79.8 %), which scale every hour equally; local shading is not modelled (the shadow game teaches this). (3) Prices are 2026 snapshots; we did not verify whether the tariffs include VAT; the battery price is an assumption. (4) The credit is modelled as a flat yearly average, while the real one changes monthly and follows the market. (5) Net billing scales exported energy if a system is larger than the individual capacity ceiling, and the total national quota is limited; both are not modelled. (6) The benchmark ran on the development PC; on 17 December 2026 the tests (36/36) and experiment 2 were repeated on a MacBook Air (Apple M2, Node.js 26.13.1) with identical results; this MacBook is the laptop used at the stand (re-checked the same evening).

## 6. Economic analysis (30-point block)

- **Unit cost of the product:** 0 lei per user. SolarFit is a static website on a free hosting plan; all calculations run in the user's browser, so there is no server cost per user. Build cost: US$24 (Claude Pro subscription for the AI assistant) and about 6 hours of the author's work (his estimate); hosting and code storage use free plans.
- **Benefit per household:** +180,900 lei of 20-year value compared with the rule of thumb at 2026 prices (+216 %), from the registered experiment; at the 2024 credit level, +11,800 lei (+33 %).
- **Scale:** 1,000 households choosing with SolarFit instead of the rule ≈ 181 million lei of extra value over 20 years (if each had the roof and connection for 10 kWp, which many will not; the planner limits the size by roof area).
- **Commercial alternatives:** PVsyst Professional ≈ CHF 700/year; Aurora Solar Basic ≈ US$159/user/month; OpenSolar core app free but for installers; PVGIS free but without money or net billing. SolarFit is the only option in this list that is free, made for families and includes Moldovan net billing.
- **Savings for the country (qualitative):** each kWh made on Moldovan roofs is a kWh not imported.

## 7. Responsible AI and data

An AI assistant (Claude Opus 5.5, Anthropic) wrote most of the code and text from the team's prompts; prompts, outputs and checks are listed in `docs/AI_USAGE.md`. AI output was checked by 36 automated tests, by running the website in a browser, and by checking every figure in the documents against the result files. The website has no AI and no server; it collects no personal data and stores nothing.

## 8. Conclusions

1. Under Moldovan net billing at 2026 prices, the right rooftop system for most families is the largest their roof and the 10 kW limit allow; the yearly-bill rule of thumb leaves about 181,000 lei per home on the table over 20 years (H1 supported).
2. Hourly simulation is not better than a monthly spreadsheet at 2026 prices (H2 not supported) and only slightly better at the 2024 credit (H6 partial), but it is the only one of the three that can decide about batteries, correctly in 97.5 % of homes (H9), and its advantage grows quickly if the export credit falls below about 1 lei.
3. The MVP is complete: a planner, a sun atlas, a shadow game and a research page in three languages, running the same tested engine in about 40 ms in a browser.

**Next steps:** real hourly meter data from volunteer families; east/west roofs; monthly export prices; fixing the five problems found in the first usability test (17 Dec 2026: 6 people, 31 of 36 tasks passed, rating 3.7/5) and testing again.

## References

[1] United Nations (2015). *Transforming our world: the 2030 Agenda for Sustainable Development* (A/RES/70/1), Goal 7.\
[2] Huld, T., Müller, R., Gambardella, A. (2012). A new solar radiation database for estimating PV performance in Europe and Africa. *Solar Energy*, 86(6), 1803–1815.\
[3] Luthander, R., Widén, J., Nilsson, D., Palm, J. (2015). Photovoltaic self-consumption in buildings: a review. *Applied Energy*, 142, 80–94.\
[4] ANRE (2026). Decision on regulated electricity prices of 25 November 2026, as reported by TV8.md and Moldova1.md (25 November 2026).\
[5] Premier Energy (2026). *Mecanismul de facturare netă* (FAQ and monthly prosumer purchase prices). premierenergy.md, accessed 15 December 2026.\
[6] Efron, B., Tibshirani, R. J. (1993). *An Introduction to the Bootstrap*. Chapman & Hall.\
[7] National Bank of Moldova (2025). *Inflation Report*, November 2025, Box 2.\
[8] IES Lublin (2026). Commentary 28/2026: The price of security: Moldova's electricity market in 2025.

{{sha}}
