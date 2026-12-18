# Source replay for criterion 1 only. See oe.py for independent decimal inversion.
checkOE <- function(path) {
  stopifnot(read.dcf(file.path(path, 'DESCRIPTION'), fields = 'Version')[1, 1] == '0.1.0')
  ns <- new.env(parent = globalenv())
  for (file in c('pmvalsampsize.R', 'pmvalsampsize_errorcheck.R', 'pmvalsampsize_bin.R')) {
    sys.source(file.path(path, 'R', file), envir = ns)
  }
  defaultStep <- formals(ns$pmvalsampsize)$oeseincrement
  stopifnot(defaultStep == .0001)
  check <- function(p, r, target, expected, step = defaultStep, meets = FALSE) {
    # Normal LP path does not call pROC. LP and c-statistic are fixtures for the
    # wrapper, not a joint population model. Do not use sample_size (max over criteria).
    args <- list(type = 'b', prevalence = p, oe = r, oeciwidth = target,
                 cstatistic = .8, lpnormal = c(-5, 2.5), simobs = 1000, seed = 123456)
    if (step != defaultStep) args$oeseincrement <- step
    result <- suppressMessages(do.call(ns$pmvalsampsize, args))
    n <- result$results_table['Criteria 1 - O/E', 'Samp_size']
    s <- result$se_oe
    achieved <- 2*r*sinh(1.96 * sqrt((1-p)/(p*n)))
    stopifnot(n == expected, 2*r*sinh(1.96 * (s-step)) < target,
              result$width_oe >= target, abs(result$width_oe - 2*r*sinh(1.96*s)) < 1e-12,
              abs(result$lb_oe * result$ub_oe - r^2) < 1e-12,
              n == ceiling((1-p)/(p*s^2)), (achieved <= target) == meets)
    sprintf('O/E=%g step=%g SE=%.7f n1=%d grid width=%.12f width(n1)=%.12f',
            r, step, s, n, result$width_oe, achieved)
  }
  paste(c('pmvalsampsize source 0.1.0 (criterion 1 only)', check(.018, 1, 1, 905),
          check(.10, .8, .2, 2219), check(.10, 1.25, .2, 5407),
          check(.10, .8, .2, 2224, 1e-5), check(.10, .8, .2, 2225, 1e-6, meets = TRUE)),
        collapse = '\n')
}
