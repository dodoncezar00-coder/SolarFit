# How much does roof direction matter? (Orhei, PVGIS, 1 kWp, 35°)

Measured by Cezar Dodon on PVGIS 5.3 (PVGIS-SARAH3, 14 % loss), 17 Dec 2026.

| Roof faces | Azimuth | kWh per year | % of south |
|---|---|---|---|
| South | 0 | 1202.54 | 100 % |
| South-east | -45 | 1136.46 | 94.5 % |
| East | -90 | 959.07 | 79.8 % |
| South-west | 45 | 1128.46 | 93.8 % |
| West | 90 | 944.66 | 78.6 % |

Comment: I was surprised to see that east actually makes more power than west in Orhei, even though both lose 20% compared to south.

Handwritten notes: [case-study/orientation-notes-2026-12-17.webp](case-study/orientation-notes-2026-12-17.webp).

**Used in the planner (17 Dec 2026):** the author put these factors in `src/utils/solar/orientation.ts` (his commit `6700043`); the assistant added the "Which way does the roof face?" menu, which multiplies every hour of sun by the factor. Limit: the factor scales the whole day equally; an east roof really gets more in the morning and less in the evening, which this simple method does not shift. The research benchmark still uses south roofs only.
