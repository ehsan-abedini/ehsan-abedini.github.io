# Check specific upstream source releases, not an installed or modified library.
# Rscript -e 'source("semPower.R"); print(checkSource("path/to/semPower-2.2.0"))'
checkSource <- function(path) {
  version <- read.dcf(file.path(path, 'DESCRIPTION'), fields = 'Version')[1, 1]
  expected <- switch(version, '2.1.1' = 783, '2.1.3' = 783, '2.2.0' = 782, stop('Unpinned version'))
  ns <- new.env(parent = globalenv())
  files <- list.files(file.path(path, 'R'), pattern = '[.]R$', full.names = TRUE)
  stopifnot(length(files) > 0)
  for (file in files) sys.source(file, envir = ns)
  f0 <- -log1p(-.01)
  direct <- ns$semPower.aPriori(effect = f0, effect.measure = 'F0', alpha = .05, beta = .2, df = 1)
  stopifnot(direct$requiredN == expected)
  fit <- tryCatch(ns$semPower.powerCFA(type = 'a-priori', Phi = .2, nIndicator = c(3, 3),
                                      loadM = .5, alpha = .05, beta = .2), error = identity)
  if (inherits(fit, 'error')) {
    # Only this specific compatibility failure is a known negative control. Do
    # not pass the direct F0 result off as the outcome of the blocked CFA call.
    stopifnot(version %in% c('2.1.1', '2.1.3'), packageVersion('lavaan') == '0.7.3',
              identical(conditionMessage(fit), paste('Both muHat and mu must be defined when effect',
                                                    'is determined from covariance matrices and meanstructures.')))
    cfa <- paste('BLOCKED:', conditionMessage(fit))
  } else {
    stopifnot(fit$df == 1, abs(fit$fmin - f0) < 1e-8, fit$requiredN == expected)
    cfa <- sprintf('N %d', fit$requiredN)
  }
  crit <- qchisq(.05, 1, ncp = 0, lower.tail = FALSE)
  # Replay aPriori.R's initial optimization before version-specific rounding/refinement.
  opt <- optim(5 * 10^(-floor(log10(f0)) + 1), ns$getBetadiff, critChi = crit,
               logBetaTarget = log(.2), fmin = f0, df = 1, weights = 1,
               method = 'Nelder-Mead', control = list(warn.1d.NelderMead = FALSE))
  power <- function(n) pchisq(crit, 1, ncp = (n - 1) * f0, lower.tail = FALSE)
  root <- uniroot(function(n) power(n) - .8, c(700, 800), tol = 1e-9)$root
  stopifnot(opt$convergence == 0, ceiling(opt$par) == 783, ceiling(root) == 782,
            power(781) < .8, power(782) >= .8)
  sprintf('semPower source %s: optimizer %.9f, root %.9f, direct F0 N %d, CFA %s',
          version, opt$par, root, direct$requiredN, cfa)
}
