# REF-CRT-HEMMING-001 · Fixed clusters, two arms

**Disposition:** Table 1 reproduced under the assumptions below. The discrepancy between **515 and 519 remains open**. This is a reference check, not an implemented Sample Sizer method or a justification for using a cluster correction for multilevel SEM.

- [Hemming et al. (2011), worked example and Table 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC3149598/) · [DOI](https://doi.org/10.1186/1471-2288-11-102), especially equations 3, 4, 14 and 16.
- [2017 erratum](https://doi.org/10.1186/s12874-017-0292-x): the denominator of equation 16 requires the ICC factor `ρ`. The correction is not a resolution of the two individual-trial counts in the prose.

## Reconstruction

Use **K = 20 clusters per arm** (40 total), equal allocation, `p₀ = 0.40`, `p₁ = p₀ + Δ`. Reconstruct the independent-trial count per arm with a two-sided 5% normal approximation, unpooled variances, and no continuity correction. `z(q)` is the standard normal quantile. This is a reconstruction consistent with the table, not a claim about the authors' software or intentions.

```text
nI = (z(.975) + z(power))² [p₀(1−p₀) + p₁(1−p₁)] / Δ²
D  = K − nI (1 + CV²) ρ
m* = (1−ρ) nI / D                  only for D > 0
m  = ceil(m*)                        integer size for equal clusters
nC = K m                             clustered count per arm
```

`CV` is the coefficient of variation in cluster sizes. The table uses **CV = 0**. For unequal sizes the corrected equation is an approximation for a mean size. `D = 0` is an asymptote and `D < 0` is infeasible; neither returns a finite size. Keep `nI` unrounded until after solving for `m*`. The displayed individual count is `ceil(nI)`.

| Power | ICC | Δ | nI → displayed | m* → m | nC per arm |
|---|---|---|---|---|---|
| 80% | .005 | .10 | 384.595107 → 385 | 21.168978 → 22 | 440 |
| 90% | .005 | .10 | 514.863730 → 515 | 29.398530 → 30 | 600 |
| 80% | .070 | .12 | 266.861911 → 267 | 188.063899 → 189 | 3,780 |
| 90% | .070 | .14 | 261.827828 → 262 | 145.629365 → 146 | 2,920 |

At ICC .07 the original 10 percentage point change is infeasible at both powers. The limiting changes are approximately .115991 and .134080; .12 and .14 are the first whole percentage points strictly above them, **not** the continuous limits. Rounding `nI` up first would give 190 and 147 instead of 189 and 146.

## What the discrepancy changes

At 90% power and ICC .005 the prose says 519 but the subsequent calculation and table use 515. Substituting those integers separately gives `m* = 29.669922` and `29.407461`, respectively: both round up to 30 per cluster. This agreement does not make the inputs interchangeable. A sensitivity calculation using pooled null variance gives 519 at 90% but 388, not 385, at 80%. It does not reproduce the full table or identify the reason for the discrepancy.

## Reproduce

From the repository root, with Python and SciPy as listed in [README](README.md):

```sh
python -B validation/independent-oracles/hemming.py -v
```

The assertions check the displayed values, clustered totals, and both adjacent effective counts `K m / (1 + ((1 + CV²)m − 1)ρ)` against the unrounded `nI`. Separate synthetic tests cover unequal sizes, the exact feasibility boundary, a negative denominator and zero ICC. No browser, study data or site code is used.
