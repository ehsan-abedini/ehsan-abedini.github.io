#!/bin/sh
# Run from the site directory. No installs, remote job submission or deployment.
set -eu
case "${1:-site}" in
  site)
    node --version
    npm --version
    node --test tests/sampleSizer.test.ts
    tsc=node_modules/.bin/tsc
    "$tsc" --ignoreConfig --noEmit --strict --target es2023 --module nodenext --types node \
      --allowImportingTsExtensions --skipLibCheck independent-runner/analytic.ts tests/sampleSizer.test.ts
    echo 'PASS strict typecheck of runner, core and regression tests'
    out=node_modules/.cache/excel-tests
    "$tsc" --ignoreConfig --strict --module commonjs --target es2023 --types node --skipLibCheck \
      --esModuleInterop --rootDir . --outDir "$out" tests/excelContract.test.ts tests/excelWorkbook.test.ts
    node "$out/tests/excelContract.test.js"
    node "$out/tests/excelWorkbook.test.js"
    npm run lint
    npm run build
    ;;
  math)
    python3 -B -c 'import sys, numpy, scipy; print(sys.version.split()[0], numpy.__version__, scipy.__version__); sys.exit(0 if __debug__ else "Enable Python assertions")'
    python3 -B validation/independent-oracles/analytic.py
    python3 -B validation/independent-oracles/detectable.py
    python3 -B validation/independent-oracles/correlation_precision.py
    python3 -B validation/independent-oracles/hemming.py -v
    python3 -B validation/independent-oracles/oe.py -v
    ;;
  browser)
    node validation/integration/routes.mjs --dev
    node validation/integration/routes.mjs
    ;;
  webr)
    folder=${2:?Supply the directory containing verified webR and reference archives}
    runtime="$folder/webr-0.6.1.tgz"
    node --input-type=module - "$runtime" <<'JS'
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const sri = 'dOyIK2ul4zbtrbylcfSdgS8uC7vygr6f4uUbCVJaqpKaPlSNo2cr+cjjI1RgzrS5GSiwAmrmVSI++M8fTnQupg==';
assert.equal(createHash('sha512').update(readFileSync(process.argv[2])).digest('base64'), sri);
console.log('PASS webr 0.6.1 archive integrity (SHA-512)');
JS
    mkdir -p node_modules/.cache
    dir=$(mktemp -d node_modules/.cache/webr.XXXXXX)
    trap 'rm -rf -- "$dir"' EXIT
    tar -xzf "$runtime" -C "$dir" package/dist
    node validation/independent-oracles/webR.mjs "$dir/package/dist" "$folder" \
      "$folder/semPower-2.1.1.tar.gz" "$folder/semPower-2.1.3.tar.gz" "$folder/semPower-2.2.0.tar.gz" \
      "$folder/pmvalsampsize-0.1.0.tar.gz"
    ;;
  *) echo 'Use: sh validation/check.sh site|math|browser|webr [archive-directory]' >&2; exit 2 ;;
esac
printf 'PASS %s\n' "${1:-site}"
