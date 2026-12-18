# Stage 3 — chart selection (candidate)
Changes only BenchmarkPlot.tsx. No indicator calculations, storage or coordinates changed.
Persistent selection via dropdown, keyboard and chart selection table; nearby units within 18 SVG viewBox units. Proximity is visual, not statistical.
The selection table is inside the chart; the data-entry editing table is not synchronized in this increment.
Selection is transient and not persisted on refresh.
Run from project root: python pabon-stage3/apply_stage3.py
Then: git diff --check && npm run build
Installer version/backup checks tested. TypeScript and browser tests must be run locally: dependencies were unavailable in the preparation environment.
Test with synthetic data: A;80;40;7.3 and B;80;40;7.3 and C;81;41;7.2.
Select each separately via dropdown and chart table; confirm details, selection ring and near-unit buttons. Test Enter/Space on points, switching language, clearing rows and loading sample.
Do not push/deploy yet.
