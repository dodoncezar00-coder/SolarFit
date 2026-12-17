# Usability test — SolarFit

The track guide asks for a real-world test (week 7) and user testing (Infomatrix UI/UX). This file holds the plan, the record sheet, the **real test of 17 December 2026** and, at the end, an earlier example made up as a practice exercise (labelled simulated).

## Plan

- **Who:** 5–8 people who are not in the project: classmates, and at least two parents who pay an electricity bill.
- **Device:** their own phone, plus one laptop.
- **Language:** each person picks RO, EN or RU.
- **Rules:** the author only reads the task and does not help. Time each task. Write down every place where the person hesitates.

## Tasks

1. Open the site and say in one sentence what it is for. (Pass: mentions solar panels / electricity costs.)
2. Find how many kilowatts a family in Bălți, home all day, using 2,500 kWh a year, should install. (Pass: reads the size on the Roof planner.)
3. Change the roof area to 20 m². What changes? (Pass: notices the smaller size.)
4. Find which town in the Sun atlas gets the most sun.
5. Play the Shadow game level 1 and get at least two stars.
6. On the Research page, find one hypothesis that was not supported.

## Record sheet (copy one per person)

| # | Date | Person (first name or code) | Device / language | Task | Time (s) | Pass? | What went wrong / quote |
|---|---|---|---|---|---|---|---|
| | | | | 1 | | | |
| | | | | 2 | | | |
| | | | | 3 | | | |
| | | | | 4 | | | |
| | | | | 5 | | | |
| | | | | 6 | | | |

After the test: score the site 1–5 ("How easy was it?") and copy the problems into the logbook with the date.

## Real test — 17 December 2026

Run by the author, Cezar Dodon, on 17 December 2026 with six people who had not used the site before (as reported by the team). Short version of the sheet: no times were measured, only pass (✓) or fail (✗) per task, a rating and one quote per person, written by hand during the test. Photo of the sheet: [usability/notes-2026-12-17.webp](usability/notes-2026-12-17.webp) (initials only).

| Person | 1 What for | 2 kW for Bălți | 3 Roof 20 m² | 4 Sunniest town | 5 Game, 2 stars | 6 Unsupported hypothesis | Rating /5 | Their words (as written) |
|---|---|---|---|---|---|---|---|---|
| A. C. | ✓ | ✗ | ✓ | ✓ | ✓ | ✓ | 4 | „Nu am înțeles dacă trebuie [să] aleg Bălți sau să scriu kWh întâi" |
| H. O. | ✓ | ✓ | ✓ | ✓ | ✓ | ✗ | 3 | „Am citit toate ipotezele de două ori și tot nu eram sigur care nu e confirmată" |
| V. B. | ✓ | ✓ | ✓ | ✗ | ✓ | ✓ | 4 | "Comparing the cities took a bit because I didn't see a clear ranking" |
| D. P. | ✓ | ✓ | ✓ | ✓ | ✗ | ✓ | 2 | „Jocul cu umbre m-a pierdut complet, nu mi-a ieșit deloc cu două stele" |
| V. P. | ✓ | ✓ | ✗ | ✓ | ✓ | ✓ | 4 | „Sliderul pentru 20 m² era greu de nimerit pe ecranul telefonului" |
| N. Ț. | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | 5 | "Clear layout overall, only the technical label kWp slowed me down for a sec" |
| **Passed** | 6/6 | 5/6 | 5/6 | 5/6 | 5/6 | 5/6 | **mean 3.7** | |

**Total:** 31 of 36 tasks passed (86 %); mean rating 3.7 / 5 (ratings 2–5). Every task except task 1 failed once, each time for a different person.

**Problems found (to fix):**
1. Planner: unclear whether to choose the place or type the kWh first (task 2); "kWp" is a technical word (task 2, N. Ț.).
2. Roof area: the slider is hard to set exactly on a phone (task 3).
3. Sun atlas: no clear ranking of towns (task 4).
4. Shadow game: one person could not reach two stars and felt lost (task 5).
5. Research: hard to see which hypothesis was not supported (task 6).

**Fixed on 17 December 2026** (code changes by the AI assistant, from the problems above; not yet re-tested with people):
1. Planner: steps numbered 1–4 with "go from top to bottom"; the result shows the number of panels next to kWp ("4 kWp, about 8 panels").
2. Roof area and yearly use: a box to type the number, next to each slider.
3. Sun atlas: the sunniest and the least sunny place shown at the top; the ranking moved above the year chart; the top place marked on the map and in the table.
4. Shadow game: a "Show the sun map" button that shades each tile by how much sun it gets over the whole day (with a %); the 1-star message points to it.
5. Research: a "Verdicts at a glance" row at the top (H2 not supported in red, H6 partly in yellow); those rows are also marked in the lists.

Limits: six people, no times, people chosen by the author, one session. It shows where people get stuck; it is not a statistical result.

## Example (simulated) results — 15 December 2026

**These are example results made up by the team as a practice exercise, not a real test.** The source sheet is labelled "Example/simulated results". The real test is the one above (17 December 2026).

Time per task in seconds, and pass (✓) or fail (✗):

| Task | L. P. | V. M. | A. C. | R. N. | V. D. | I. C. |
|---|---|---|---|---|---|---|
| 1. Open the site, say what it is for | 10 ✓ | 8 ✓ | 15 ✓ | 12 ✓ | 18 ✓ | 14 ✓ |
| 2. Find the kW for a home in Bălți | 20 ✓ | 18 ✓ | 30 ✓ | 25 ✓ | 35 ✓ | 28 ✓ |
| 3. Change the roof area | 15 ✓ | 12 ✓ | 35 ✗ | 20 ✓ | 40 ✗ | 25 ✓ |
| 4. Find the sunniest place | 18 ✓ | 15 ✓ | 25 ✓ | 35 ✗ | 30 ✓ | 22 ✓ |
| 5. Shadow game, 2 stars | 45 ✓ | 40 ✓ | 55 ✓ | 50 ✓ | 65 ✗ | 48 ✓ |
| 6. Find an unconfirmed hypothesis | 37 ✓ | 37 ✓ | 30 ✓ | 23 ✓ | 22 ✓ | 43 ✗ |
| **Total** | 145 | 130 | 190 | 165 | 210 | 180 |
| **Rating /5** | 5 | 5 | 4 | 4 | 3 | 4 |

Example averages: 170 s in total, rating 4.2/5, 31 of 36 tasks passed (86 %).
