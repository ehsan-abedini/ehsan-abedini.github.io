# Publication v2 — experimental
Install after the first publication patch, from project root:
python pabon-publication-v2/apply_publication.py
Then: git diff --check && npm run build
No push/deploy.
Desktop: selection table, mobile: dropdown, shared selection; clear selection added.
SVG: removes global right-hand label column. Main coordinates unchanged. Visually close groups (<22 internal SVG units, connected components) receive numbered zoom panels with independent axes and marked source regions. This criterion is visual, NOT statistical. Exactly equal BOR/BTO alone share markers. Educational/user/unknown provenance follows existing session metadata. Full names wrap in a tabular key. No jitter, PNG or Word generation.
Limitations: zoom labels use local offsets, not a general collision solver; many-member clusters or long shared-ID lists can still overlap. Very large datasets produce tall figures. Inspect Persian bidirectional text, point labels and final-size legibility in an actual viewer. Insets do not show reference mean lines; classification remains based on original global means. Identifiers follow row order. Data provenance metadata is not independent source verification. SVG includes all names and values: avoid exporting sensitive data.
Preparation checks: esbuild bundle of ToolPage, existing grouping/layout unit tests, installer backup/version/key-preservation checks. Full TypeScript and real-browser/export checks must run in the user project. Not publication-approved until visual review.
