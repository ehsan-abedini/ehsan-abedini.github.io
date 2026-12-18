// Supply an unpacked, integrity-checked webr npm package's dist directory. No CDN or package installs.
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright-core');
const root = resolve(process.argv[2]);
const script = await readFile(new URL('./probe.R', import.meta.url), 'utf8');
// Optional local archives from repo.r-wasm.org/bin/emscripten/contrib/4.6/.
// Pin the exact artifacts used in the experiment. Nothing ships with the app.
const pins = {
  'MASS_7.3-66.tgz': '2abe66de8f442fdc0cd221bdb0e774ea17f56ff963dc0275bcfcd2add27ee3b5',
  'mnormt_2.1.1.tgz': '9b97007a9a397266dd66c3c2d53ca2985a6a0cb87bdbc041f6a148caf1e96842',
  'numDeriv_2016.8-1.1.tgz': 'f5161c0658fcd60e45e70ffe83e2976b182128dcd5c9e4d0fb2a1466bf38a5c6',
  'pbivnorm_0.6.0.tgz': '05e4aa4d8bfe45b872d877b554ff2481373a771f4ccd8320051d42c7a7099877',
  'quadprog_1.5-8.tgz': '083c85ecac583b8f287ca9b76bc559a1663f872d0cede3474c992e77c28a29b8',
  'lavaan_0.7-3.tgz': 'bd96d108ac57da4ea616cc6c4f0d9b0afebbcaf1a891a91bca95b159e2cdad30',
  'semPower_2.1.3.tgz': 'da61e73f6d7d641124449b9db778cddc5c1d088816eff568ea411b173e07a372',
};
const archives = new Map();
if (process.argv[3]) {
  for (const [name, digest] of Object.entries(pins)) {
    const data = await readFile(resolve(process.argv[3], name));
    assert.equal(createHash('sha256').update(data).digest('hex'), digest, name);
    archives.set('/packages/' + name, data);
  }
}
// Accept cran/semPower and cran/pmvalsampsize tag archives in any order, identified by
// their bytes (not filenames). Never execute arbitrary local R sources.
const sources = {
  '2.1.1': 'd92f2e78883cc44a9e13624d25bbb34b04fc8bde83b12543d84141e176bb4459',
  '2.1.3': 'e198a7d9b1ad25acaefb8228bd117ee44621e558748e89499d1847bb87c41ff8',
  '2.2.0': '96fa7f246e17b85f5590e5e9b35358b4c16ead16e85106a66ee397bc5718c009',
};
const oeDigest = 'dead1b18c5bfd554739fa79e6f1c4fb7b6acf77078b40f3d8be0240efc7b7a68';
let oeProbe = '';
const versions = [];
for (const path of process.argv.slice(4)) {
  const archive = await readFile(path);
  const digest = createHash('sha256').update(archive).digest('hex');
  if (digest === oeDigest) {
    assert.ok(!oeProbe, 'Repeated pmvalsampsize archive');
    oeProbe = await readFile(new URL('./oe.R', import.meta.url), 'utf8');
    archives.set('/source-oe.tgz', archive);
    continue;
  }
  const version = Object.keys(sources).find(key => sources[key] === digest);
  assert.ok(version && !versions.includes(version), 'Unknown or repeated source archive');
  versions.push(version);
  archives.set(`/source-${version}.tgz`, archive);
}
const sourceProbe = versions.length ? await readFile(new URL('./semPower.R', import.meta.url), 'utf8') : '';
const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
try {
  const ctx = await browser.newContext({ serviceWorkers: 'block' });
  const origin = 'http://127.0.0.1:4179';
  const mime = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.json': 'application/json' };
  let bytes = 0;
  await ctx.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname === '/') return route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>webR probe</title>' });
    const path = resolve(root, `.${url.pathname}`);
    if (!path.startsWith(root + sep)) return route.abort();
    const body = archives.get(url.pathname) ?? await readFile(path).catch(() => null);
    if (!body) return route.fulfill({ status: 404 });
    bytes += body.byteLength;
    await route.fulfill({ contentType: mime[extname(path)] ?? 'application/octet-stream', body });
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(origin);
  const result = await page.evaluate(async ({ script, paths, sourceProbe, versions, oeProbe }) => {
    const { WebR, ChannelType } = await import('/webr.js');
    const start = performance.now();
    const r = new WebR({ baseUrl: location.origin + '/', channelType: ChannelType.PostMessage });
    try {
      await r.init();
      const ready = performance.now();
      if (paths.length) {
        await r.FS.mkdir('/verified');
        if (sourceProbe || oeProbe) await r.FS.mkdir('/source');
        for (const path of paths) {
          const data = new Uint8Array(await (await fetch(path)).arrayBuffer());
          await r.FS.writeFile('/verified/pkg.tgz', data);
          if (path.startsWith('/source-')) {
            await r.evalRVoid('utils::untar("/verified/pkg.tgz", exdir="/source", tar="internal")');
          } else {
            await r.evalRVoid('utils::untar("/verified/pkg.tgz", exdir="/verified", tar="internal")');
          }
        }
        // probe.R uses explicit namespace access. Do not attach the binary
        // semPower package to the search path of the source checks.
        await r.evalRVoid('.libPaths(c("/verified", .libPaths())); library(lavaan)');
      }
      const loaded = performance.now();
      const output = await r.evalRString(script);
      const evaluated = performance.now();
      const source = [];
      if (sourceProbe) await r.evalRVoid(sourceProbe);
      for (const version of versions) {
        source.push(await r.evalRString(`checkSource("/source/semPower-${version}")`));
      }
      if (oeProbe) await r.evalRVoid(oeProbe);
      const oe = oeProbe ? await r.evalRString('checkOE("/source/pmvalsampsize-0.1.0")') : null;
      return { output, source, oe, initMs: ready - start, loadMs: loaded - ready, evalMs: evaluated - loaded };
    } finally { r.close(); }
  }, { script, paths: [...archives.keys()], sourceProbe, versions, oeProbe });
  assert.deepEqual(errors, []);
  assert.match(result.output, /SEM power:/);
  if (archives.size) {
    assert.match(result.output, /lavaan nested ML chi-square difference:/);
    assert.match(result.output, /semPower direct F0 N: 783/);
    assert.match(result.output, /semPower CFA BLOCKED: Both muHat and mu must be defined/);
    assert.match(result.output, /CFA explicit zero means N: 783/);
  }
  console.log(browser.version(), bytes, 'bytes served', result.initMs, 'ms init', result.loadMs, 'ms packages', result.evalMs, 'ms evaluation');
  console.log(result.output);
  if (oeProbe) {
    assert.match(result.oe, /^pmvalsampsize source 0\.1\.0/);
    console.log(result.oe);
  }
  for (const [index, version] of versions.entries()) {
    const output = result.source[index];
    assert.ok(output.startsWith(`semPower source ${version}:`));
    assert.match(output, version === '2.2.0' ? /direct F0 N 782, CFA N 782$/ : /direct F0 N 783, CFA BLOCKED:/);
    console.log(output);
  }
} finally { await browser.close(); }
