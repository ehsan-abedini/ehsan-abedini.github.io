# Stage 3 publication preview
Apply AFTER stage 3. Run from project root:
python pabon-stage3-publication/apply_publication.py
Then git diff --check and npm run build.
Changes BenchmarkPlot and adds PublicationPlot/publicationLayout.
Standalone SVG includes plot, leader labels, period, level, unweighted means, exact-overlap membership and full unit key/values. Black and white; no jitter and no interaction state in export.
Identifiers U01 etc follow CURRENT ROW ORDER, not persistent across reordered/deleted rows. Keep figure and key together. SVG contains all unit names/values; avoid sharing sensitive names. Data provenance is not automatically included; authors must supply and verify the source and figure caption. Exact equality uses underlying numeric BOR/BTO, not rounded labels. No ALOS equality is assumed.
Limitations: no inset, PNG or Word integration yet. Inspect crossings, long names and RTL rendering in the actual SVG viewer before publication. Very large datasets yield tall figures. No promise of readability at journal column size for arbitrary N.
Preparation tests: grouping, non-mutation, label ordering/bounds, esbuild bundling, installer backup/version checks. Full TypeScript and real-browser/export tests required locally.
No push or deploy.
