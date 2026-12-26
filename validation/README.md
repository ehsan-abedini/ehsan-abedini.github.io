# Validation dossier · Questionnaire & SEM Sample Sizer

**`local-analytic/1` · `PENDING_VALIDATION`**

The linked evidence files describe the 2026-12-18 development snapshot, not a test of the current deployment. The current browser suite exercises the workspace in both development and production builds on loopback.

آزمون‌های این پوشه رفتار نرم‌افزار و چند محاسبهٔ مشخص را بررسی می‌کنند؛ تأیید علمی همهٔ روش‌ها یا مجوز انتشار نیستند. `PASS` برای نمونهٔ موجود فقط به معیار انتخاب‌شده و مفروضات همان اجرا مربوط است. نتیجهٔ نامعین، شاهد کفایت نمونه نیست. توان رد برازش دقیق به معنی تأیید برازش خوب نیست و برازش نزدیک فقط راهنما دارد. پروندهٔ `CASE-028` فاقد ورودی‌های لازم است؛ مثال‌های عددی زیر هیچ ارتباطی با آن ندارند.

Historical base site: `main` at `ae284e9ee1024c971f5f022f16ceb9bc074ddcbd`, plus local changes. All fixtures are synthetic or published aggregate examples. [Local use and privacy](../README.md) · [Example request](examples/recruitment.json) · [Example run record](evidence/recruitment-record.json).

## What has and has not been tested

- [Site checks](evidence/site.txt): 15 Node regression tests, strict compilation of the CLI/core/tests, Excel contract and real XLSX round-trip, lint and production build. [Install](evidence/install.txt) used a populated cache with lifecycle scripts disabled. npm deprecation warnings and Vite's large-chunk warning are not a security audit or a performance certification.
- [Chromium checks](evidence/browser.txt): actual bilingual development workspace, RTL/LTR, a 360 px viewport, the 16-step planner and five quick-check criteria. The planner tests cover local project exchange, record comparison, scenario recalculation, invalidation and three DOCX templates in both languages. Set `SIZER_REPORT_DIR` to an empty directory outside the source tree to keep the six synthetic DOCX downloads and two record files. The quick check also covers invalid files, guidance-only paths and reload. The test observes no external HTTP requests in the loopback development session; it checks storage snapshots and monitors transfers during workspace actions. This does not certify all browsers, extensions or navigation outside the preview. The current production check blocks off-origin requests, requires the built engine and workspace markers, and runs the bilingual workspace scenarios instead of expecting a placeholder. It does **not** say the public site itself is offline.
- The Pabon Lasso practice and analysis routes, reload and return are exercised in both modes. Its operational source is unchanged. Only its workbook **test** uses the ExcelJS default import for interop. Card metadata and lifecycle copy are shared with the production site. [AppRouter.tsx](../src/app/AppRouter.tsx) now serves the workspace in both modes.
- [Independent numerical checks](evidence/math.txt) generate requests for the Node CLI and compare all 15 protocols to separate Python/SciPy computations on selected synthetic inputs. The CLI and browser **share** the TypeScript engine; their agreement tests integration, not statistical independence. [Prior webR replay](evidence/webr.txt) checks selected cases and upstream behavior, including expected failures. It is historical evidence, not a fresh run on the extracted archive, a runtime dependency, a server or an automatic fallback.
- The initial clean-package trial exceeded the old 12-second navigation timeout on the first development page (Pabon Lasso) during cold startup. It did not complete the browser suite. The packaged harness now allows up to 120 seconds for navigation, reports time through the first visible heading, and retains the 12-second interaction limit and all test assertions. This change affects only tests. Consult the separate ZIP-specific verification log for the new run.
- These logs are working-tree witnesses from before ZIP creation, not evidence that any later download is intact. Terminal colors and trailing whitespace in the site log were stripped. Check the archive digest and the internal file manifest separately. Timings are observations on this test host, not benchmarks. Concurrent heavy jobs were terminated in an earlier run; the checks were rerun serially.

## Numerical acceptance criteria

[Registry and domains](../src/features/toolbox/sample-sizer/scientific-core/registry.ts) · [TypeScript calculations](../src/features/toolbox/sample-sizer/computation/analytic.ts) · [Independent oracle](independent-oracles/analytic.py).

The examples below are **criterion boundaries under specified assumptions**, not sample size recommendations. A boundary has to meet its target, and the previous admissible integer has to miss it. The independent oracle also compares both scores to the CLI with absolute error below `1e-10`. The engine separately applies an absolute guard of `1e-11` on relevant comparisons; that guard is not an error proof. The search ceiling is 100,000 in the method's own unit. At the model's lower admissible limit there is no previous comparison.

| Protocol and assumptions | Independent calculation and synthetic boundary |
|---|---|
| `srs-fpc` · simple random sampling without replacement, population 1,000, proportion .5, two-sided 95%, approximate half-width ≤ .05 | Invert the finite-population variance using a normal quantile, then evaluate both counts. **278 respondents**, not invitations. No clustering, nonresponse adjustment or exact coverage guarantee. |
| `recruitment` · independent equal response probability .8, at least 278 usable responses with probability ≥ .95, cap 1,000 | Integer binomial sum, SciPy survival function and R `pbinom`. **363 invitations**: probability .941989 at 362, .952591 at 363. Simple division gives 348 but only .553218 probability. Additional cases invert the negative binomial distribution. Does not eliminate selection bias. |
| `wilson` · one binomial proportion, 95% interval, worst **full** width ≤ .08 | Enumerate all success counts for each adjacent size, not just .5. **597 respondents**: .08002577 at 596, .07995903 at 597. No simultaneous-coverage claim. [Wilson (1927)](https://doi.org/10.1080/01621459.1927.10502953). |
| `rare-union` · 12 items, two equal groups, one specified rare category per item, probability ≥ .01, independent respondents within group, joint success target .95 | Bound the probability of any empty cell by `24 × .99^n`. **615 per group** is sufficient under this bound, not necessarily minimal for the unknown joint law. No proof of estimability in ordinal CFA. |
| `latent-correlation` · two factors, three normal continuous indicators each, common standardized loading .5, independent errors and cases, alternative correlation .2, α=.05, power .8 | Matrix log determinants and trace, noncentral χ² survival function, Δdf=1 and `(N−1)F₀`. **782 respondents** for this nested ML test only. The admissible search starts at `2k+1` with `k` indicators per factor. Not a convergence guarantee, mediation test or test of overall fit. |

**Additional synthetic checks.** `other_protocols()` in the Python oracle compares both sides of each additional integer boundary to CLI output. The checks use the full covariance matrix of an equal cluster, a matrix delta variance for an indirect effect, precision for a mean and an individual agreement limit, noncentral χ² tails for two means, pairs, Pearson correlation, event counts and SEM exact-fit power, and a difference of exponentials for calibration O/E. These examples check the specified arithmetic, not the applicability of a sampling model to an actual study.

**Rare-category sensitivity.** In a separate, deliberately specified joint law with disjoint rare categories within each respondent, exact integer occupancy recursion and inclusion–exclusion agree. Independent groups cross at 612 per group; the two-group Fréchet lower bound crosses at 614. Neither is a drop-in replacement for the union bound. A counterexample with exchangeable triples shows that equal marginal probability and ICC do not determine empty-cell probabilities. These exercises are not cluster corrections.

## Reference discrepancies and negative controls

### Two-factor CFA · effect-specific power

The normalized composite correlation in this example is .1, so `F₀ = −log(1−.1²)`. Independent continuous root: 781.955047. Power at 781 is .799519923246; at 782 it is .800022572379. [R probe](independent-oracles/probe.R) checks a nested fit in `lavaan` 0.7.3 using the known covariance matrix and Wishart scaling: χ² difference 7.8493123016 at N=782, Δdf=1. This is not a Monte Carlo study.

[Tagged source replay](independent-oracles/semPower.R) isolates two different issues:

1. The initial numerical optimizer returned 782.2265625, not the continuous root. Direct `F0` calls in [2.1.1](https://github.com/cran/semPower/blob/2.1.1/R/aPriori.R) and [2.1.3](https://github.com/cran/semPower/blob/2.1.3/R/aPriori.R) returned **783**. [2.2.0](https://github.com/cran/semPower/blob/2.2.0/R/aPriori.R) returned **782**, matching the first passing integer. The old value meets the power target but is not the first such integer here.
2. With `lavaan` 0.7.3 the default `powerCFA` call in both older sources was **blocked**, not a successful 783: `Both muHat and mu must be defined when effect is determined from covariance matrices and meanstructures.` For the 2.1.3 binary, the null fit returned six fitted means with NULL supplied means. Explicit synthetic zero means gave 783 as a separate diagnostic; `meanstructure=FALSE` alone did not fix it. The 2.2.0 source CFA call returned 782. No silent changes to user inputs or automatic package substitutions are made.

### Fixed clusters and binary prediction-model calibration

The fixed-cluster trial reconstruction is a reference exercise, not the planner's cluster-mean precision protocol. The planner offers **only** the direct O/E width inversion for calibration, not the package's SE grid or full sample-size algorithm.

- [Hemming et al. (2011) reconstruction, erratum and sources](hemming.md): four Table 1 scenarios reproduced. At 90% power and ICC .005 the reconstructed count per arm rounds to **515**, versus **519** in the prose. Both imply 30 people per equal cluster in this example. The 2017 correction to equation 16 does not resolve the text discrepancy.
- [pmvalsampsize 0.1.0 source](https://github.com/cran/pmvalsampsize/blob/0.1.0/R/pmvalsampsize_bin.R) · [source replay](independent-oracles/oe.R) · [decimal inversion](independent-oracles/oe.py). Check **only binary criterion 1**, not the package's overall maximum sample size. Read the ratio as observed/expected, not its reciprocal. For prevalence `p`, ratio `r`, full width `w` and the source constant `z=1.96`, `width(n)=2r sinh(z √((1−p)/(pn)))`. Invert with `s=asinh(w/(2r))/z` then `ceil((1−p)/(p s²))` and verify both neighboring counts. This is an inversion of the same approximate width model, not a new coverage guarantee.

| p, O/E, target full width | Default SE grid (step .0001) | Achieved width at grid-derived count | First passing integer by inversion |
|---|---:|---:|---:|
| .018, 1, 1 | 905 | 1.000037121074 | 906 |
| .10, .8, .2 | 2,219 | .200237709185 | 2,225 |
| .10, 1.25, .2 | 5,407 | .200125252019 | 5,414 |

The grid chooses an SE at which width reaches or exceeds the target. After conversion to an integer, width can remain too large. For ratio .8, steps `1e-5` and `1e-6` produced 2,224 and 2,225. The latter agrees for this example, not necessarily in general. The R experiment sources the selected files directly; `pmvalsampsize not loaded` refers to the installed namespace, not to the separate source check.

## Interpretation and stop conditions

- `sample-sizer/request` v1 accepts only registered fields and an allowed origin for each value. `unknown` must be paired with `null`. [Parser](../src/features/toolbox/sample-sizer/scientific-core/parseRequest.ts) limits input to 16,384 bytes and rejects invalid UTF-8 and duplicate keys. A result record is **not** a request. A normalized request hash includes provenance and the available count; it is not a digital signature or anonymization.
- `BOUNDARY_CHECKED` is conditional on the chosen protocol. `PASS` or `FAIL` refers only to the specified **available count**, in the displayed unit. No available count means `NOT_EVALUATED`. In the example record `FAIL` is an expected scientific comparison, not a software test failure. Every record has `recommendationAllowed: false`.
- Blank assumptions stop execution. Rejected inputs, unsupported methods and engine failures do not cause a substitute computation. An explicit capacity that cannot meet the target is distinct from a search limit or a near-tie (`COMPUTATION_INCONCLUSIVE`). Neither warrants a claim of adequacy. CLI exit status alone cannot distinguish scientific outcomes; inspect `result.state` and `verification`.
- **Close fit** is guidance only (`ENGINE_UNSUPPORTED`). The separate `sem-exact` protocol estimates power to reject exact fit under a specified population RMSEA. A close-fit test requires distinct null and alternative misfit levels. Neither non-rejection nor power for a specific path is proof of fit.
- **CASE-028 remains `INSUFFICIENT_INFORMATION`**. Document the indirect-effect contrast, ordinal measurement, cross-group constraints, hospital dependence, allocation, participation/missingness, inference and resources. Checking boxes supplies no values. There is no combined engine in this preview. No numerical conclusion, external processing or transfer is authorized by the checklist. Actual study inputs, a suitable reviewed method and explicit consent before any external processing would be required.

## Reproduction from the project root

Tested on Linux x64 with Node 24.22.1, npm 11.19.1, Python 3.11.16, NumPy 1.26.4, SciPy 1.13.1, `playwright-core` 1.63.0 and Chromium 153.0.8010.12. Use a POSIX shell. Run the [install command](../README.md) first. No test command downloads dependencies or submits a study. Run heavy tasks one at a time and stop the interactive server first.

```sh
sh validation/check.sh site
sh validation/check.sh math
# Set this only if playwright-core is provided by a separate test host:
export NODE_PATH=/absolute/path/to/test-host/node_modules
sh validation/check.sh browser
sh validation/check.sh webr /absolute/path/to/verified-archives
```

`site` builds `dist` before `browser` uses it. `math` needs Python assertions enabled, NumPy and SciPy. `browser` and `webr` require an external Playwright installation and its matching Chromium headless shell. These are not site dependencies. The last check also needs `tar`, local archives and sufficient memory. If a prerequisite is missing, report the affected check as **not run**, not passed.

### Optional webR archive provenance

The supplied [check script](check.sh) verifies the SHA-512 of the [webR 0.6.1 npm archive](https://registry.npmjs.org/webr/-/webr-0.6.1.tgz) before extraction. [webR.mjs](independent-oracles/webR.mjs) pins SHA-256 for each remaining archive before use. Keep these files in a separate directory, not in the site or public build. Obtain only from trusted sources and do not bypass a digest mismatch.

- `webr-0.6.1.tgz` (R 4.6.0).
- [R-Wasm repository for R 4.6](https://repo.r-wasm.org/bin/emscripten/contrib/4.6/): `MASS_7.3-66.tgz`, `mnormt_2.1.1.tgz`, `numDeriv_2016.8-1.1.tgz`, `pbivnorm_0.6.0.tgz`, `quadprog_1.5-8.tgz`, `lavaan_0.7-3.tgz`, `semPower_2.1.3.tgz`.
- GitHub CRAN mirror tag archives, URL pattern `https://codeload.github.com/cran/{package}/tar.gz/refs/tags/{version}`. Save as `semPower-2.1.1.tar.gz`, `semPower-2.1.3.tar.gz`, `semPower-2.2.0.tar.gz`, `pmvalsampsize-0.1.0.tar.gz`.

A passing webR test means that the **expected outputs and specific compatibility failures** were reproduced. It does not certify those upstream packages, resolve the discrepancies or enable recommendations. Broader scientific review, further browser and accessibility testing and separate release authorization remain outstanding.
