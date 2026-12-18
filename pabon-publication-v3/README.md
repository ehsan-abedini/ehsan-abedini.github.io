# Publication v3: PNG and nearby selection
Requires publication v2. From project root:
python pabon-publication-v3/apply_publication.py
Then git diff --check && npm run build; npm run preview.
Near-unit panel now includes selected unit plus nearby peers, explicitly marked selected and aria-pressed. Still relative to selected unit, not transitive statistical grouping.
Primary button downloads Pabon–Lasso chart as standalone PNG: 3300 px width (3x SVG), white background, full chart, zooms and table. Secondary vector SVG retained. Export runs locally; no upload or new dependency. Waits for fonts and captures figure at click time. Busy/error states; refuses >32 million pixels or >16384 px on either dimension rather than silently lowering quality. Very tall figures should use SVG. PNG DPI metadata is not guaranteed: 3300 pixels corresponds to 11 inches at 300 pixels/inch. Set print dimensions according to journal requirements.
Checks in preparation: bundle; mocked PNG pipeline (dimensions, MIME, size limit, load failure, cleanup); installer success, backup and repeat-stop. Real-browser PNG rasterization and full TypeScript build still required on user's machine. Verify Persian shaping, no cropped labels, full table, zoom and provenance; open PNG offline/in photo viewer. Not a screenshot of website. Do not push/deploy yet.
