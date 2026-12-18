# Only synthetic, aggregate test cases. No installs, writes, or network calls.
probe <- function() {
  stopifnot(ceiling(1000 / (1 + 999 * .05^2 / (.25 * qnorm(.975)^2))) == 278)
  y <- pbinom(277, c(348, 362, 363), .8, lower.tail = FALSE)
  stopifnot(y[1] < .95, y[2] < .95, y[3] > .95)
  # Hemming (2011) Table 1: forward power under the same normal approximation,
  # using the clustered variance directly rather than solving for cluster size.
  m <- c(22, 30, 189, 146)
  rho <- c(.005, .005, .07, .07)
  delta <- c(.10, .10, .12, .14)
  target <- c(.80, .90, .80, .90)
  clusterPower <- function(size) {
    variance <- (.4*.6 + (.4+delta)*(.6-delta)) * (1+(size-1)*rho) / (20*size)
    pnorm(delta/sqrt(variance) - qnorm(.975))
  }
  stopifnot(all(clusterPower(m-1) < target), all(clusterPower(m) >= target))
  f0 <- -log1p(-.1^2)
  p <- pchisq(qchisq(.95, 1), 1, ncp = (781:783 - 1) * f0, lower.tail = FALSE)
  stopifnot(p[1] < .8, p[2] >= .8, p[3] > p[2])
  packages <- c('MASS', 'quadprog', 'lavaan', 'semPower', 'pmvalsampsize')
  versions <- vapply(packages, function(name) {
    if (requireNamespace(name, quietly = TRUE)) as.character(packageVersion(name)) else 'not loaded'
  }, '')
  detail <- 'lavaan fit not attempted'
  if (requireNamespace('lavaan', quietly = TRUE)) {
    s <- matrix(.05, 6, 6)
    s[1:3, 1:3] <- s[4:6, 4:6] <- .25
    diag(s) <- 1
    colnames(s) <- rownames(s) <- paste0('x', 1:6)
    model <- 'a =~ x1 + x2 + x3\nb =~ x4 + x5 + x6'
    fit <- function(syntax) lavaan::cfa(syntax, sample.cov = s, sample.nobs = 782,
                                       likelihood = 'wishart', std.lv = TRUE)
    full <- fit(model)
    null <- fit(paste0(model, '\na ~~ 0*b'))
    stopifnot(lavaan::lavInspect(full, 'converged'), lavaan::lavInspect(null, 'converged'))
    diff <- lavaan::fitMeasures(null, 'chisq') - lavaan::fitMeasures(full, 'chisq')
    stopifnot(abs(unname(diff) - 781 * f0) < 1e-6,
              abs(lavaan::lavInspect(full, 'cor.lv')[1, 2] - .2) < 1e-5,
              lavaan::fitMeasures(null, 'df') - lavaan::fitMeasures(full, 'df') == 1)
    detail <- sprintf('lavaan nested ML chi-square difference: %.10f', diff)
    if (requireNamespace('semPower', quietly = TRUE)) {
      direct <- semPower::semPower.aPriori(effect = f0, effect.measure = 'F0',
                                           alpha = .05, beta = .2, df = 1)
      version <- as.character(packageVersion('semPower'))
      expected <- switch(version, '2.1.1' = 783, '2.1.3' = 783, '2.2.0' = 782, stop('Unpinned version'))
      stopifnot(direct$requiredN == expected)
      detail <- c(detail, sprintf('semPower direct F0 N: %d; first passing integer: 782', direct$requiredN))
      args <- list(type = 'a-priori', Phi = .2, nIndicator = c(3, 3),
                   loadM = .5, alpha = .05, beta = .2)
      cfa <- function(...) do.call(semPower::semPower.powerCFA, c(args, list(...)))
      checkCFA <- function(fit) {
        stopifnot(fit$df == 1, abs(fit$fmin - f0) < 1e-8, fit$requiredN == expected)
        fit$requiredN
      }
      fit.cfa <- tryCatch(cfa(), error = identity)
      if (inherits(fit.cfa, 'error')) {
        msg <- conditionMessage(fit.cfa)
        stopifnot(version == '2.1.3', packageVersion('lavaan') == '0.7.3',
                  grepl('Both muHat and mu must be defined', msg, fixed = TRUE))
        # Replay this version's H0 call to inspect the means returned with NULL input.
        # getLavOptions is internal: use only with the exact pair guarded above.
        opts <- getFromNamespace('getLavOptions', 'semPower')()
        h0 <- do.call(lavaan::lavaan, c(list(model = paste0(model, '\na ~~ 0*b'),
                     sample.cov = s, sample.mean = NULL, estimator = 'ML'), opts))
        muHat <- lavaan::fitted(h0)[['mean']]
        stopifnot(lavaan::lavInspect(h0, 'converged'), length(muHat) == 6)
        # Separate diagnostic: identical population covariance and freely fitted
        # intercepts with explicit, named *synthetic* zero means. Not a fallback.
        paired <- cfa(mu = setNames(rep(0, 6), colnames(s)))
        detail <- c(detail, paste('semPower CFA BLOCKED:', msg),
                    sprintf('H0 supplied means: NULL; fitted means: %d', length(muHat)),
                    sprintf('CFA explicit zero means N: %d', checkCFA(paired)))
        covariance <- tryCatch(cfa(lavOptions = list(meanstructure = FALSE)), error = identity)
        if (inherits(covariance, 'error')) {
          stopifnot(identical(conditionMessage(covariance), msg))
          detail <- c(detail, 'CFA meanstructure=FALSE: same error')
        } else {
          detail <- c(detail, sprintf('CFA meanstructure=FALSE N: %d', checkCFA(covariance)))
        }
      } else {
        detail <- c(detail, sprintf('semPower CFA N: %d', checkCFA(fit.cfa)))
      }
    }
  }
  paste(c(R.version.string, paste(packages, versions), sprintf('recruitment: %.12f', y),
          sprintf('Hemming m=%d power(m-1)=%.12f power(m)=%.12f', m, clusterPower(m-1), clusterPower(m)),
          sprintf('SEM power: %.12f', p), detail), collapse = '\n')
}
probe()
