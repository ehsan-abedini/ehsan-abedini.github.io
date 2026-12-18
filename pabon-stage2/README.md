# Pabon-Lasso — Stage 2: analysis level

## Prerequisite
Install Stage 1 first. This installer expects exactly the reviewed Stage 1 sources. It stops without modifications if any expected file differs. Do not copy the files manually.

## Install
Extract in the project root, then run there:

```bash
python pabon-stage2/apply_stage2.py
git diff --check
npm run build
npm run preview
```

The current session-storage key is preserved. Original files are backed up under `.pabon-backups/stage2-TIMESTAMP/`. Storage version 1 is retained with optional `analysisLevel: 'ward' | 'hospital'`. Legacy sessions remain readable; missing levels default to ward with an explanatory notice. Changing level does not change values, IDs, names, raw activity, reporting period, provenance or computation. No dependencies are added.

## Design
- One dataset uses a single declared level. The tool cannot infer or certify the true level of user-entered records.
- Educational sample rows represent wards. Hospital selection is disabled while the sample or its modified derivative is present; clear all rows before entering an independent hospital dataset.
- Loading the educational sample resets the level to ward, explicitly disclosed in the replacement dialog and helper text.
- Changing the level of non-sample existing data requires confirmation. It is a metadata declaration, not aggregation or conversion.
- Terminology is resolved with explicit placeholders, not by rewriting stored names or values.
- Internal WardRecord names remain unchanged intentionally; a structural rename is not needed to support hospital-level indicators.
- Guide articles and their examples are retained. A scope note explains both levels and the current selection.
- The reference lines remain unweighted arithmetic means. The selection does not implement case-mix adjustment or independently validate comparable peers.

## Acceptance tests — synthetic data only
1. With the sample loaded, ward is selected, and Hospital is disabled with an explanation.
2. Clear all, select Hospital, enter two or more synthetic hospital rows. Form, table, count, plot and interpretation use the selected terminology.
3. Refresh and switch language: level, values, period and provenance survive unchanged.
4. With user rows present, request ward level: Cancel/Escape leaves the level and data unchanged; Confirm changes only the level and text.
5. Load educational sample: confirmation states reset to ward/365 days; cancellation changes nothing; confirmation restores sample and ward level.
6. Restore a pre-Stage-2 session: rows survive; default ward level and explanatory notice are shown.
7. Test mobile, dark mode, keyboard dialog focus and both languages.
8. Verify identical indicators and quadrants before/after a metadata-only level change.

## Checks performed
- 20 analysis-level/terminology/simulated-DOM assertions passed, plus all 23 Stage 1 assertions.
- Strict TypeScript check and JavaScript bundling passed using environment tools (not necessarily pinned project versions; CSS excluded from bundling).
- The computation source and types are byte-identical to Stage 1.
- Installer mismatch protection and storage-key preservation tested.
- Real browser behavior and full project `npm run build` remain to be checked locally; the uploaded archive lacked the original build configuration and HTML entry point.

Do not commit this installer folder, ZIP or `.pabon-backups/` inadvertently. No push/deploy is included.
