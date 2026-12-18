# Pabon-Lasso — Stage 1

## Install
Extract this archive in the project root so that `pabon-stage1/apply_stage1.py` exists.
Run from the project root:

```bash
python pabon-stage1/apply_stage1.py
git diff --check
npm run build
npm run preview
```

The installer checks both existing files before changing anything, preserves the current session-storage key, and backs up originals under `.pabon-backups/stage1-TIMESTAMP/`. It stops if the reviewed files have changed. Do not copy `files/` manually: use the installer to preserve the storage key.

Only ToolPage.tsx and DataEntryPanel.tsx are updated; dataOrigin.ts is added. Calculations and plotting are unchanged. No dependencies are added. Old sessions without provenance are retained and explicitly marked unknown. Version 1 of storage remains readable and receives an optional dataOrigin field.

The provenance label is dataset-level and deliberately conservative: modifying the sample retains a sample-derived warning until all rows are cleared or a fresh sample is loaded. It does not certify user entries as real data. This does not change the existing sessionStorage persistence policy; use synthetic data during testing.

## Acceptance tests (synthetic data only)
1. Existing old-session data survive; provenance says unknown, not automatically educational.
2. Load sample, confirm replacement: 8 rows, 365 days, Educational data heading and explanatory text.
3. Click load again without edits: already-loaded feedback, no unnecessary confirmation.
4. Edit a sample value and save: sample-derived warning. Reload and switch language: values and warning survive.
5. Click load, Cancel or Escape: rows, period and unsaved form inputs remain unchanged.
6. Click load and confirm: original sample restored, forms cleared, 365-day period, success feedback.
7. Clear all, add a synthetic unit: user-entered label, not certified real data.
8. With empty table and unsaved form or bulk text, loading sample still requests confirmation.
9. Keyboard: modal focuses Cancel, Tab remains in dialog, Escape cancels, focus returns to trigger.
10. Check Persian/English, mobile and dark mode.

## Verification performed in preparation environment
- 23 assertions covering origin transitions and sample matching passed.
- Strict TypeScript check passed using the available environment compiler (not necessarily the project's pinned compiler).
- JavaScript bundling passed with esbuild; CSS processing was excluded.
- Installer tested against the uploaded sources, altered storage keys, and a deliberately mismatched source.
- Full project `npm run build` and real browser interaction remain to be run in the original project: the uploaded archive does not include its TypeScript/Vite configuration or HTML entry point.

Do not commit the installer folder, archive or `.pabon-backups/` accidentally. No push/deploy is part of this stage.
