# Case study — a real household bill (Orhei, 17 December 2026)

A family the author knows agreed to share its monthly electricity use (no names, no address, no bill photo). The author typed it into the Roof planner on the live site and kept a screenshot: [case-study/orhei-planner-2026-12-17.png](case-study/orhei-planner-2026-12-17.png).

## Input

| | |
|---|---|
| Place | Orhei (Premier Energy area) |
| Household | works from home ("Home all day") |
| Use per month, Jan–Dec (kWh) | 360, 330, 290, 250, 230, 240, 270, 280, 240, 270, 310, 340 |
| Use per year | **3,410 kWh** (about 1,300 lei a month at 4.58 lei/kWh) |
| Free roof | about 38 m², facing **south-east** (the planner assumes south) |

## What SolarFit recommends

| | |
|---|---|
| System | **7.5 kWp** (about 15 panels), no battery: the most that fits on 38 m² |
| Cost | 125,700 lei |
| Saved per year | 28,400 lei |
| Payback | 4.7 years |
| 20-year value (NPV) | 199,300 lei |
| Produced per year | 8,939 kWh |
| Used at home | 18 % |

The same numbers were reproduced by running the engine directly (`makeLoad('homeDay', 3410)`, Orhei PVGIS data 2015–2019): 7.5 kWp, 125,730 lei, 28,433 lei/yr, 4.67 years.

Rule of thumb (method A) would give 3.0 kWp and 87,600 lei of 20-year value; the monthly balance (B) and SolarFit (C) both choose 7.5 kWp (199,300 lei). This is the experiment 1 result in one real home: at today's export credit (2.87 lei/kWh) every extra kWp pays, even though only 18 % of the energy is used in the house.

## Limits

- Only the **yearly total** goes into the planner; the hour-by-hour use is SolarFit's model of a "home all day" family, not this family's meter. Their real winter-heavy months (360 kWh in January, 230 in May) are not used directly.
- The roof faces south-east; the planner assumes south. The author measured the difference on PVGIS for Orhei (`docs/ORIENTATION.md`): a south-east roof makes **94.5 %** of the energy of a south one. So this family would get about 5 % less energy and roughly 5 % less savings than shown; at today's export credit the recommendation (fill the roof, no battery) does not change. Since 17 Dec the planner has a roof-direction choice built from these measurements; with **South-east** it shows 7.5 kWp, 8,447 kWh a year, 27,000 lei saved a year, payback 4.9 years and a 20-year value of 182,100 lei (instead of 28,400 lei, 4.7 years and 199,300 lei for a south roof).
- Prices are the 2026 values in the planner; no installer quote was asked for.
- The first note of the result (6.5 kWp, ~108,000 lei, ~10,700 lei/yr, ~10 years) was not read from the site; it was checked against the planner and replaced by the screenshot values above.

## Author's opinion

> I think my family would definitely do it because the panels pay for themselves in just 4.7 years and save 28,400 lei a year. What surprised me most is that even when they are home all day, they only use 18% of the electricity themselves and the rest gets produced in huge amounts in summer, which still makes no battery the best value.
