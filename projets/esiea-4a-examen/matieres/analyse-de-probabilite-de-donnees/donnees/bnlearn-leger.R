# bnlearn, version légère pour le jeu Mission Probas.
# Le vrai paquet bnlearn n'existe pas dans le R du navigateur (webR). Ce fichier redonne, en R de base, les fonctions
# dont le jeu a besoin, avec les mêmes noms et les mêmes arguments : empty.graph, amat, amat<-, nbr, arcs, ci.test,
# gs, hc, tiers2blacklist, bn.fit, as.grain, plot, bn.fit.barchart. Dans RStudio, c'est library(bnlearn).
# Algorithmes : ceux de bnlearn. gs : grow-shrink (couvertures de Markov, voisins, structures en V, règles de Meek),
# test du rapport de vraisemblance « mi » au seuil 0,05. hc : hill-climbing avec le score BIC.
# Vérifié sur Diabete_dataset contre les sorties de bnlearn des notebooks du cours (graphes de gs et hc, avec liste
# noire, liste blanche et ordre ; p-valeur de ci.test ; tables de bn.fit ; inférences avec gRain).

library <- function(package, help, pos = 2, lib.loc = NULL, character.only = FALSE, ...) {
  p <- if (character.only) package else as.character(substitute(package))
  if (identical(p, "bnlearn")) return(invisible("bnlearn"))
  base::library(p, pos = pos, lib.loc = lib.loc, character.only = TRUE, ...)
}

## ---------- le graphe ----------
.bnl_graphe <- function(noeuds, A = NULL, info = list(algo = "Empty")) {
  if (is.null(A)) A <- matrix(0L, length(noeuds), length(noeuds), dimnames = list(noeuds, noeuds))
  structure(list(nodes = noeuds, amat = A, info = info), class = "bn")
}
empty.graph <- function(nodes, num = 1) .bnl_graphe(as.character(nodes))
amat <- function(x) {
  if (inherits(x, "bn.fit")) x <- attr(x, "dag")
  x$amat
}
`amat<-` <- function(x, check.cycles = TRUE, ignore.cycles = FALSE, debug = FALSE, value) {
  value <- as.matrix(value)
  if (!identical(sort(rownames(value)), sort(x$nodes)) || !identical(sort(colnames(value)), sort(x$nodes)))
    stop("the adjacency matrix must have the same row and column names as the nodes of the graph.")
  value <- value[x$nodes, x$nodes]
  storage.mode(value) <- "integer"
  if (any(diag(value) != 0)) stop("the adjacency matrix must have a zero diagonal.")
  x$amat <- value
  x$info <- list(algo = "Empty")
  x
}
nbr <- function(x, node) {
  A <- amat(x)
  x <- if (inherits(x, "bn.fit")) attr(x, "dag") else x
  x$nodes[A[node, ] == 1 | A[, node] == 1]
}
arcs <- function(x) {
  A <- amat(x)
  w <- which(A == 1, arr.ind = TRUE)
  w <- w[order(w[, 1], w[, 2]), , drop = FALSE]
  N <- rownames(A)
  m <- cbind(from = N[w[, 1]], to = N[w[, 2]])
  rownames(m) <- NULL
  m
}
.bnl_liste <- function(l) {   # liste blanche ou noire → matrice de caractères from / to
  if (is.null(l)) return(matrix(character(0), 0, 2, dimnames = list(NULL, c("from", "to"))))
  l <- as.matrix(as.data.frame(l, stringsAsFactors = FALSE))
  m <- cbind(from = as.character(l[, 1]), to = as.character(l[, 2]))
  rownames(m) <- NULL
  m
}
.bnl_dans <- function(l, a, b) any(l[, 1] == a & l[, 2] == b)
tiers2blacklist <- function(tiers) {
  tiers <- as.list(tiers)
  bl <- matrix(character(0), 0, 2)
  for (i in seq_along(tiers)) for (j in seq_along(tiers))
    if (j > i) for (a in tiers[[j]]) for (b in tiers[[i]]) bl <- rbind(bl, c(a, b))
  colnames(bl) <- c("from", "to")
  bl
}

## ---------- test d'indépendance (conditionnelle) ----------
.bnl_ci <- function(x, y, z, data, test = "mi") {
  X <- factor(data[[x]]); Y <- factor(data[[y]])
  Z <- if (length(z)) interaction(data[z], drop = FALSE, sep = ":") else factor(rep("1", nrow(data)))
  tab <- table(X, Y, Z)
  stat <- 0
  for (k in seq_len(dim(tab)[3])) {
    o <- tab[, , k]; nk <- sum(o)
    if (nk == 0) next
    e <- outer(rowSums(o), colSums(o)) / nk
    if (test == "x2") { ok <- e > 0; stat <- stat + sum((o[ok] - e[ok])^2 / e[ok]) }
    else { ok <- o > 0; stat <- stat + 2 * sum(o[ok] * log(o[ok] / e[ok])) }
  }
  df <- (nlevels(X) - 1) * (nlevels(Y) - 1) * nlevels(Z)
  list(stat = stat, df = df, p = pchisq(stat, df, lower.tail = FALSE))
}
ci.test <- function(x, y, z = NULL, data, test = "mi", ...) {
  if (!test %in% c("mi", "x2")) stop("seuls les tests \"mi\" et \"x2\" sont dans la version légère du jeu.")
  r <- .bnl_ci(x, y, z, data, test)
  structure(list(statistic = setNames(r$stat, test), parameter = c(df = r$df), p.value = r$p,
    method = if (test == "x2") "Pearson's X^2" else "Mutual Information (disc.)",
    data.name = paste0(x, " ~ ", y, if (length(z)) paste0(" | ", paste(z, collapse = " + ")) else ""),
    null.value = c(value = 0), alternative = "greater"), class = c("bn.htest", "htest"))
}

## ---------- gs : grow-shrink ----------
.bnl_sousens <- function(v) {   # toutes les parties d'un ensemble, des plus petites aux plus grandes
  r <- list(character(0))
  if (length(v)) for (k in seq_along(v)) r <- c(r, combn(v, k, simplify = FALSE))
  r
}
.bnl_cycle <- function(A, de, vers) {   # existe-t-il un chemin orienté de « de » à « vers » ?
  vus <- de; pile <- de
  while (length(pile)) {
    n <- pile[1]; pile <- pile[-1]
    suiv <- colnames(A)[A[n, ] == 1 & A[, n] == 0]
    if (vers %in% suiv) return(TRUE)
    suiv <- setdiff(suiv, vus); vus <- c(vus, suiv); pile <- c(pile, suiv)
  }
  FALSE
}
.bnl_meek <- function(A) {   # propage les orientations (règles 1 à 3 de Meek)
  N <- rownames(A)
  adj <- function(a, b) A[a, b] == 1 || A[b, a] == 1
  nonor <- function(a, b) A[a, b] == 1 && A[b, a] == 1
  oriente <- function(a, b) A[a, b] == 1 && A[b, a] == 0
  repeat {
    change <- FALSE
    for (b in N) for (c in N) if (b != c && nonor(b, c)) {
      r1 <- any(vapply(setdiff(N, c(b, c)), function(a) oriente(a, b) && !adj(a, c), TRUE))
      r2 <- any(vapply(setdiff(N, c(b, c)), function(a) oriente(b, a) && oriente(a, c), TRUE))
      r3 <- FALSE
      autres <- setdiff(N, c(b, c))
      for (k in autres) for (l in autres) if (k < l && nonor(b, k) && nonor(b, l) && oriente(k, c) && oriente(l, c) && !adj(k, l)) r3 <- TRUE
      if (r1 || r2 || r3) { A[c, b] <- 0L; change <- TRUE }
    }
    if (!change) break
  }
  A
}
gs <- function(x, cluster = NULL, whitelist = NULL, blacklist = NULL, test = NULL, alpha = 0.05, ...,
               max.sx = NULL, debug = FALSE, undirected = FALSE) {
  data <- x; N <- names(data)
  test <- if (is.null(test)) "mi" else test
  wl <- .bnl_liste(whitelist); bl <- .bnl_liste(blacklist)
  ntests <- 0
  p <- function(a, b, s) { ntests <<- ntests + 1; .bnl_ci(a, b, s, data, test)$p }
  force <- function(a, b) .bnl_dans(wl, a, b) || .bnl_dans(wl, b, a)
  interdit <- function(a, b) .bnl_dans(bl, a, b) && .bnl_dans(bl, b, a)
  # 1. couverture de Markov de chaque nœud : on ajoute tant que c'est dépendant, puis on retire ce qui est en trop
  mb <- setNames(lapply(N, function(X) {
    B <- Filter(function(Y) force(X, Y), setdiff(N, X))
    repeat {
      ajout <- FALSE
      for (Y in setdiff(N, c(X, B))) if (p(X, Y, B) <= alpha) { B <- c(B, Y); ajout <- TRUE }
      if (!ajout) break
    }
    for (Y in B) if (!force(X, Y) && p(X, Y, setdiff(B, Y)) > alpha) B <- setdiff(B, Y)
    B
  }), N)
  for (X in N) mb[[X]] <- Filter(function(Y) X %in% mb[[Y]], mb[[X]])   # symétrie
  # 2. voisins : Y reste voisin de X si aucun sous-ensemble ne les rend indépendants
  vois <- setNames(lapply(N, function(X) Filter(function(Y) {
    if (force(X, Y)) return(TRUE)
    if (interdit(X, Y)) return(FALSE)
    T <- setdiff(mb[[X]], Y); T2 <- setdiff(mb[[Y]], X)
    if (length(T2) < length(T)) T <- T2
    !any(vapply(.bnl_sousens(T), function(S) p(X, Y, S) > alpha, TRUE))
  }, mb[[X]])), N)
  A <- matrix(0L, length(N), length(N), dimnames = list(N, N))
  for (X in N) for (Y in vois[[X]]) if (X %in% vois[[Y]]) A[X, Y] <- A[Y, X] <- 1L
  # 3. structures en V : Y → X ← Z si Y et Z restent dépendants sachant X et tout sous-ensemble
  if (!undirected) {
    for (X in N) {
      v <- N[A[X, ] == 1 | A[, X] == 1]
      if (length(v) < 2) next
      for (paire in combn(v, 2, simplify = FALSE)) {
        Y <- paire[1]; Z <- paire[2]
        if (A[Y, Z] == 1 || A[Z, Y] == 1) next
        T <- setdiff(mb[[Y]], c(X, Z)); T2 <- setdiff(mb[[Z]], c(X, Y))
        if (length(T2) < length(T)) T <- T2
        if (all(vapply(.bnl_sousens(T), function(S) p(Y, Z, c(S, X)) <= alpha, TRUE)))
          { if (A[Y, X] == 1) A[X, Y] <- 0L; if (A[Z, X] == 1) A[X, Z] <- 0L }
      }
    }
    # 4. listes blanche et noire, puis propagation
    for (k in seq_len(nrow(wl))) { a <- wl[k, 1]; b <- wl[k, 2]; A[a, b] <- 1L; A[b, a] <- 0L }
    for (k in seq_len(nrow(bl))) { a <- bl[k, 1]; b <- bl[k, 2]
      if (A[a, b] == 1 && A[b, a] == 1) A[a, b] <- 0L else if (A[a, b] == 1 && A[b, a] == 0) A[a, b] <- 0L }
    A <- .bnl_meek(A)
  }
  .bnl_graphe(N, A, list(algo = "Grow-Shrink", test = test, alpha = alpha, ntests = ntests))
}

## ---------- hc : hill-climbing, score BIC ----------
hc <- function(x, start = NULL, whitelist = NULL, blacklist = NULL, score = NULL, ..., debug = FALSE,
               restart = 0, perturb = 1, max.iter = Inf, maxp = Inf, optimized = TRUE) {
  data <- x; N <- names(data); n <- nrow(data)
  wl <- .bnl_liste(whitelist); bl <- .bnl_liste(blacklist)
  memo <- new.env()
  local <- function(X, pa) {   # BIC du nœud X sachant ses parents : log-vraisemblance − log(n)/2 × paramètres
    cle <- paste(X, paste(sort(pa), collapse = ","))
    if (!is.null(memo[[cle]])) return(memo[[cle]])
    rx <- nlevels(data[[X]])
    if (length(pa)) {
      t <- table(data[c(X, pa)])
      m <- matrix(t, nrow = rx); s <- colSums(m)
      ll <- sum(ifelse(m > 0, m * log(m / rep(s, each = rx)), 0))
      q <- prod(vapply(pa, function(v) nlevels(data[[v]]), 1))
    } else {
      t <- table(data[[X]]); ll <- sum(ifelse(t > 0, t * log(t / n), 0)); q <- 1
    }
    memo[[cle]] <- ll - log(n) / 2 * (rx - 1) * q
  }
  A <- matrix(0L, length(N), length(N), dimnames = list(N, N))
  for (k in seq_len(nrow(wl))) A[wl[k, 1], wl[k, 2]] <- 1L
  pa <- function(X) N[A[, X] == 1]
  iter <- 0
  repeat {
    iter <- iter + 1; if (iter > max.iter) break
    meilleur <- 0; op <- NULL
    for (i in N) for (j in N) {
      if (i == j) next
      if (A[i, j] == 0 && A[j, i] == 0) {
        if (.bnl_dans(bl, i, j) || .bnl_cycle(A, j, i)) next
        d <- local(j, c(pa(j), i)) - local(j, pa(j))
        if (d > meilleur + 1e-9) { meilleur <- d; op <- c("ajouter", i, j) }
      } else if (A[i, j] == 1) {
        if (!.bnl_dans(wl, i, j)) {
          d <- local(j, setdiff(pa(j), i)) - local(j, pa(j))
          if (d > meilleur + 1e-9) { meilleur <- d; op <- c("retirer", i, j) }
          if (!.bnl_dans(bl, j, i)) {
            B <- A; B[i, j] <- 0L
            if (!.bnl_cycle(B, i, j)) {
              d <- local(j, setdiff(pa(j), i)) - local(j, pa(j)) + local(i, c(pa(i), j)) - local(i, pa(i))
              if (d > meilleur + 1e-9) { meilleur <- d; op <- c("inverser", i, j) }
            }
          }
        }
      }
    }
    if (is.null(op)) break
    a <- op[2]; b <- op[3]
    if (op[1] == "ajouter") A[a, b] <- 1L
    if (op[1] == "retirer") A[a, b] <- 0L
    if (op[1] == "inverser") { A[a, b] <- 0L; A[b, a] <- 1L }
  }
  .bnl_graphe(N, A, list(algo = "Hill-Climbing", score = "BIC (disc.)"))
}

## ---------- affichage d'un graphe ----------
.bnl_modele <- function(A) {
  N <- rownames(A)
  if (any(A == 1 & t(A) == 1)) return(NULL)
  reste <- N; ordre <- character(0)
  while (length(reste)) {
    libres <- reste[vapply(reste, function(v) all(!(N[A[, v] == 1] %in% reste)), TRUE)]
    ordre <- c(ordre, libres); reste <- setdiff(reste, libres)
  }
  paste0(vapply(ordre, function(v) { p <- N[A[, v] == 1]; if (length(p)) paste0("[", v, "|", paste(p, collapse = ":"), "]") else paste0("[", v, "]") }, ""), collapse = "")
}
print.bn <- function(x, ...) {
  A <- x$amat; nd <- sum(A == 1 & t(A) == 1) / 2; d <- sum(A == 1 & t(A) == 0)
  titre <- switch(x$info$algo, "Grow-Shrink" = "Bayesian network learned via Constraint-based methods",
    "Hill-Climbing" = "Bayesian network learned via Score-based methods", "Random/Generated Bayesian network")
  ms <- .bnl_modele(A)
  cat("\n  ", titre, "\n\n  model:\n   ", if (is.null(ms)) "[partially directed graph]" else ms, "\n", sep = "")
  l <- function(a, b) cat(formatC(paste0("  ", a), width = -41, flag = "-"), b, "\n")
  l("nodes:", length(x$nodes)); l("arcs:", nd + d); l("  undirected arcs:", nd); l("  directed arcs:", d)
  if (x$info$algo == "Grow-Shrink") { l("learning algorithm:", "Grow-Shrink")
    l("conditional independence test:", if (x$info$test == "x2") "Pearson's X^2" else "Mutual Information (disc.)")
    l("alpha threshold:", x$info$alpha) }
  else if (x$info$algo == "Hill-Climbing") { l("learning algorithm:", "Hill-Climbing"); l("score:", "BIC (disc.)") }
  else l("generation algorithm:", "Empty")
  cat("\n"); invisible(x)
}
plot.bn <- function(x, ...) {   # disposition en cercle, comme bnlearn sans Rgraphviz
  A <- x$amat; N <- x$nodes; k <- length(N)
  ang <- (150 + 360 / k * (seq_len(k) - 1)) * pi / 180
  px <- setNames(cos(ang), N); py <- setNames(sin(ang), N); r <- 0.13
  op <- par(mar = c(0, 0, 0, 0)); on.exit(par(op))
  plot.new(); plot.window(xlim = c(-1.25, 1.25), ylim = c(-1.25, 1.25), asp = 1)
  for (a in N) for (b in N) if (A[a, b] == 1) {
    dx <- px[b] - px[a]; dy <- py[b] - py[a]; l <- sqrt(dx^2 + dy^2)
    x0 <- px[a] + dx / l * r; y0 <- py[a] + dy / l * r; x1 <- px[b] - dx / l * r; y1 <- py[b] - dy / l * r
    if (A[b, a] == 1) { if (a < b) segments(x0, y0, x1, y1) } else arrows(x0, y0, x1, y1, length = 0.12)
  }
  symbols(px, py, circles = rep(r, k), inches = FALSE, add = TRUE, bg = "white")
  text(px, py, N)
  invisible(x)
}

## ---------- bn.fit : les tables de probabilités ----------
bn.fit <- function(x, data, cluster = NULL, method = "mle", ..., keep.fitted = TRUE, debug = FALSE) {
  A <- x$amat; N <- x$nodes
  if (any(A == 1 & t(A) == 1)) stop("the graph is only partially directed.")
  if (method != "mle") stop("seule la méthode \"mle\" est dans la version légère du jeu.")
  r <- lapply(N, function(v) {
    pa <- N[A[, v] == 1]
    prob <- if (length(pa)) prop.table(table(data[c(v, pa)]), margin = seq_along(pa) + 1)
            else { t <- table(data[[v]]); names(dimnames(t)) <- NULL; prop.table(t) }
    structure(list(node = v, parents = pa, children = N[A[v, ] == 1], prob = prob), class = "bn.fit.dnode")
  })
  names(r) <- N
  structure(r, class = c("bn.fit", "bn.fit.dnet"), dag = x)
}
print.bn.fit.dnode <- function(x, ...) {
  cat("\n  Parameters of node ", x$node, " (multinomial distribution)\n\nConditional probability table:\n", sep = "")
  if (length(x$parents)) { cat(" \n"); print(x$prob) } else print(setNames(as.vector(x$prob), names(x$prob)))
  invisible(x)
}
print.bn.fit <- function(x, ...) {
  cat("\n  Bayesian network parameters\n")
  for (v in names(x)) print(x[[v]])
  cat("\n"); invisible(x)
}
`$.bn.fit` <- function(x, name) unclass(x)[[name]]
bn.fit.barchart <- function(fitted, xlab = "Probabilities", ylab = "Levels", main = "Conditional Probabilities", ...) {
  p <- fitted$prob; lv <- dimnames(p)[[1]]
  if (length(dim(p)) <= 1) {
    op <- par(mar = c(4, 4, 3, 1)); on.exit(par(op))
    barplot(setNames(as.vector(p), names(p)), horiz = TRUE, xlim = c(0, 1), main = main, xlab = xlab, las = 1, col = "grey80")
    return(invisible(NULL))
  }
  m <- matrix(p, nrow = length(lv)); cf <- expand.grid(dimnames(p)[-1], stringsAsFactors = FALSE)
  op <- par(mfrow = c(1, ncol(m)), mar = c(4, 4, 3, 1), oma = c(0, 0, 2, 0)); on.exit(par(op))
  for (j in seq_len(ncol(m))) barplot(setNames(m[, j], lv), horiz = TRUE, xlim = c(0, 1), las = 1, col = "grey80", xlab = xlab,
    main = paste(names(cf), "=", unlist(cf[j, ]), collapse = ", "))
  mtext(main, outer = TRUE, font = 2)
  invisible(NULL)
}

## ---------- as.grain : vers gRain, pour l'inférence ----------
as.grain <- function(x) {
  if (!inherits(x, "bn.fit"))  # comme bnlearn : as.grain n'a de méthode que pour un réseau ajusté (bn.fit)
    stop(sprintf("no applicable method for 'as.grain' applied to an object of class \"%s\"", class(x)[1]), call. = FALSE)
  if (!requireNamespace("gRain", quietly = TRUE)) stop("as.grain() a besoin du paquet gRain.")
  cpts <- lapply(unclass(x), function(nd) {
    f <- stats::as.formula(paste0("~", nd$node, if (length(nd$parents)) paste0("|", paste(nd$parents, collapse = ":")) else ""))
    lv <- if (length(nd$parents)) dimnames(nd$prob)[[1]] else names(nd$prob)
    gRain::cptable(f, values = as.vector(nd$prob), levels = lv)
  })
  gRain::grain(gRain::compileCPT(cpts))
}
