# Responsible AI — how AI was used in SolarFit

Infomatrix criterion 09 and the MoldSEF rules ask that every AI model, dataset, licence and prompt is cited and that AI output is checked by people. This file is that record.

## Models

| Date | Tool | Model | Used for |
|---|---|---|---|
| 2026-12-15 | Claude Code (desktop app) | Claude Opus 5.5 (`claude-opus-5-5`), Anthropic | Topic suggestion, research of prices and rules, pre-registration draft, all code, tests, website texts in EN/RO/RU, documents, poster |

No AI model runs inside the website. Nothing a visitor types is sent anywhere.

## Prompts (as typed, in order)

The prompts were typed by a classmate who helps the author with the project, in one session on 15 December 2026. GitHub sign-in messages are summarised; an e-mail address is left out.

1. "Jarvis, new project incoming"
2. "So, project has the same guidelines, give me an idea that wont need a much implications from me/Dodon(friend that im helping), it also should solve a UN Nations Problem"
3. "sure,the site needs to have the same structure as the other ones, problem, solution, some sort of entertaining page/minigame, and RESPECT THE PROFS GUIDELINES. Project design idea: https://www.genomines.com but before everything happens let me give you Dodons Github and you push everything there without asking"
4. (the author's e-mail address) "he will add you as collaborator on repo"
5. "Dodon signs in"
6. "done, he's logged in"

8. *(17 Dec 2026)* Fixes for the usability problems, the case-study check, guidance for the PVGIS roof-direction measurement and the roof-direction menu that uses the author's factors.
7. *(17 Dec 2026)* Step-by-step help to run the tests and experiment 2 on a MacBook (terminal output shared as screenshots for checking).

The assistant proposed three topics (SolarFit for SDG 7, a heat-wave warning, a flood-risk map); SolarFit was chosen.

## What the AI produced and how it was checked

| Output | Check |
|---|---|
| Sizing engine, methods, load model (`src/utils/solar/`) | 27 unit tests on made-up data (energy balance, battery losses, NPV, payback, rule of thumb); results reproduced exactly on a second run of experiment 2 |
| Shadow game physics (`src/utils/game/`) | 9 tests (sun at noon due south with the textbook elevation, shadow length, best layout = 100 %). One test the AI first wrote was wrong (it assumed December shadows always cost more than June ones); it failed and was replaced by a true statement |
| Pre-registration and Amendment 1 | Committed to Git before the code and before each run; SHA-256 stored in the results |
| Benchmark results | Produced by scripts only; no number in the documents is typed by hand (documents and poster read the result files) |
| Prices and rules | Read on the sources: ANRE tariffs (TV8, Moldova1, 25 Nov 2026), Premier Energy net-billing FAQ and monthly prices, installer price lists; PVsyst and Aurora prices only from secondary pages (marked as such) |
| Website | Opened in a browser on desktop and phone sizes; console checked; every page in EN, RO and RU |

## Not verified (honest list)

- References [2] Huld et al. 2012, [3] Luthander et al. 2015 and [6] Efron & Tibshirani 1993 were first cited from the assistant's knowledge. On 17 Dec 2026 the author read their abstracts or summary pages (summaries in `docs/DEFENCE_NOTES.md`, section 4); the full texts have not been read.
- Whether the ANRE tariffs include VAT; the exact date they take effect.
- The 10 kW household limit for net billing (from a search summary of a Moldovan news site).
- Battery price (300 €/kWh) and the financial parameters (5 % discount, 20 years) are assumptions.
- ~~Coordinates of the 40 places were typed from memory of the map (±0.05°).~~ Checked one by one on Google Maps by the author on 17 Dec 2026; all 40 correct (commit `3782b1e`).
- Russian and Romanian texts were written by the AI. The author read the Romanian pages (15 Dec 2026); the Russian ones were read by a native Russian speaker (the author's father) on 17 Dec 2026, who found no mistakes (as reported by the team).

## Human checklist (for the author — tick only what you really did)

- [x] I read the pre-registration and Amendment 1 and can explain why experiment 2 is not p-hacking. _(17 Dec 2026: explained by the assistant, then answered practice questions; ticked on the author's confirmation, as reported by the team)_
- [x] I calculated one NPV by hand (see `docs/DEFENCE_NOTES.md`) and got the same value as the code. _(15 Dec 2026: spreadsheet 141,684 lei vs code 141,682; also the 5 kWp cost, the export payback and the battery payback on paper; photos for the logbook)_
- [ ] I ran `npm install`, `npm test` and `npm run benchmark:exp2` on my own laptop and wrote the result in the logbook. _(17 Dec 2026: run on Mihai's MacBook Air M2, which the team will use at the stand, not on the author's own laptop; same results; logbook #2 and #8)_
- [x] I can explain `simulate.ts`, `methods.ts` and `economics.ts` line by line. _(17 Dec 2026: walked through with the assistant and practised out loud; some first practice answers were written with a chatbot and redone out loud; ticked on the author's confirmation, as reported by the team)_
- [x] I read every page of the website in Romanian. _(done; reported by the team on 15 Dec 2026)_
- [x] I checked at least two prices myself on the original pages. _(done; reported by the team on 15 Dec 2026)_
- [x] My next commits are my own work, with my own messages. _(17 Dec 2026: three commits from the author's account: `3782b1e` town coordinates checked by hand, `747b53f` roof-direction measurements on PVGIS, `6700043` the factors as code. The assistant gave the steps and the file layout; the measurements are the author's. Two commit titles are GitHub's default titles)_
