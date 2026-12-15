# Laboratory Logbook (Jurnalul de evidență — Anexa 3) — SolarFit

**Author:** Cezar DODON · **Supervisor:** Azamat Jauysh\
**Authorship:** single author (confirmed by the team on 15 December 2026). The track guide asks for teams of two (Role A: Tech & AI; Role B: Research, UI & Economics), so here one author covers both roles. Supervisor's approval to work alone: ☐ (signature: ______________)

**How to read it.** Entry #1 was drafted on 15 December 2026 by the AI coding assistant (Claude Code; see `docs/AI_USAGE.md`) from the Git history and the result files, so it says what was done, not who typed it. **The author writes in the "Author's own part" column, in their own words, what they personally did and checked.** Every new entry is written by the author on the day it happens. Dates are never added afterwards.

| Entry # & Date | Sprint goal / hypothesis tested | Done with the AI assistant — Tech & AI | Done with the AI assistant — Research, UI & Econ | Quantitative results / bugs / observations | Next step | Author's own part |
|---|---|---|---|---|---|---|
| #1 2026-12-15 | Topic, pre-registration, engine, data, experiments 1–2, website | Engine (load model, hourly simulation with battery, net billing, NPV), methods A/B/C, 36 tests, benchmark scripts; PVGIS download of 40 places (one connection reset, retried); website EN/RO/RU | Topic chosen with the team (UN SDG 7); tariffs and net-billing prices checked on ANRE press reports and Premier Energy; installer prices; pre-registration (commit `722554b`) before any method code; Amendment 1 before experiment 2 | Exp. 1: H1 supported (+180,900 lei per home), **H2 not supported** (B = C: at 2.87 lei every kWp pays even if exported, so all choose 10 kWp). Exp. 2 (1.19 lei): H6 partial (+1.3 %), H7–H9 supported. A game test first failed: the "December shadows are worse" idea was wrong (June has long morning/evening shadows); test replaced by a true one | Supervisor review of hypotheses and Amendment 1; author's checks | |

**Not done yet:** author's own checks (one NPV by hand, re-run on the defence laptop, reading every page), real hourly meter data from at least one household, a usability test with recorded results, a field (classroom) test.
