# Progression R : ce qui est demandé, rappelé, déjà écrit

Demande de Dayan (2026-12-07) : « ce qu'on a déjà appris en R, on le réutilisera de moins en moins au fur et à mesure
de l'apprentissage ». Chaque morceau de R (une **brique**) passe par trois états. Les questions portent sur ce qui est
neuf ; ce qui est connu est déjà écrit dans le code ; ce qui est récent revient, en plus gros morceaux.

## Les trois états d'une brique

| État | Quand | Dans « Le cours » | Dans la question (`q.r`) |
|---|---|---|---|
| **Nouveau** | le niveau qui l'enseigne | expliquée, écrans interactifs, code exécuté | **menus au mot près** : un menu par morceau (la fonction, un argument, un opérateur, un nombre de ddl) ; 2 indices |
| **Rappel** | après ce niveau, jusqu'au niveau « acquis dès » (exclu) | pas réexpliquée : au plus une phrase « Rappel : … » ou une ligne de code exécutée sans commentaire | **un seul menu pour toute l'expression** (3 ou 4 expressions complètes, chaque piège expliqué) ; 1 indice |
| **Acquis** | à partir du niveau « acquis dès » | jamais réexpliquée | **déjà écrite** dans `depart`, sans menu (le jeu l'affiche en pâle : « déjà écrit, tu le connais ») |

- **État d'une ligne** = celui de la brique **la plus récente** de la ligne. `t_crit <- qt(1 - alpha/2, df = n - 1)` dans
  le test de Student : `qt` est en rappel, mais « Student à n − 1 ddl » est nouveau, donc menus au mot près sur ce qui
  est neuf. Les pièges peuvent reprendre les erreurs classiques des briques acquises (parenthèses, `n` au lieu de `n - 1`).
- **Au fil des mondes**, le code déjà écrit s'allonge et les menus se concentrent sur la notion du niveau.
- **Monde 13 (L'examen)** : tout revient. Rien n'est écrit d'avance à part le chargement des données ; chaque ligne est un
  menu « expression entière » (rappel) ; pas d'écran de cours (au plus un écran « méthode ») ; 1 indice.
- Le panneau « Ton script » montre tout le script, y compris les lignes acquises (repérées « déjà connu »).
- Une brique utilisée dans un niveau **avant** son niveau « Nouveau » est une erreur de progression : la déplacer ou
  l'enseigner sur place.

## Les briques

Contenu indicatif : chaque fonction doit figurer dans la source (`CLAUDE.md`, « ne pas dépasser le contenu du dossier »).

| Brique | En R | Nouveau | Acquis dès |
|---|---|---|---|
| vecteurs | `c()`, `<-`, afficher un objet, `seq`, `rep` | m1-n1 | m1-n3 |
| résumés | `length`, `sum`, `mean`, `var`, `sd`, `sqrt`, `round`, `min`, `max` | m1-n1 | m1-n4 |
| calcul | `+ - * / ^`, priorités et parenthèses, `abs` | m1-n1 | m2-n1 |
| indices | `x[i]`, comparaisons, `x[x > 10]`, `which`, `sum(x > 10)` | m1-n2 | m1-n5 |
| tables | `table`, `prop.table`, `names` | m1-n2 | m3-n2 |
| données | `matrix`, `data.frame`, `df$col`, `df[cond, ]`, `nrow`, `ncol`, `readRDS`, `head`, `str` | m1-n3 | m11-n2 |
| fonctions | `function`, `return`, argument par défaut | m1-n4 | m3-n2 |
| si | `if / else` | m1-n4 | m4-n3 |
| boucles | `for` | m1-n5 | m4-n3 |
| sapply | `sapply`, `apply` | m1-n5 | m4-n4 |
| combn | `combn` | m1-n5 | m11-n3 |
| normale | `dnorm`, `pnorm`, `qnorm` (`lower.tail` expliqué sans code) | m2-n1 | m5-n1 |
| lois | `qt`, `pchisq`, `qchisq`, `qf`, `df =` (`pt`, `pf` expliqués sans code) | m2-n2 | m6-n1 |
| binomiale | `pbinom` (P(X = k) = `pbinom(k)` − `pbinom(k − 1)`) | m2-n3 | m4-n4 |
| simuler | `set.seed`, `rnorm`, `sample`, `rbinom` | m2-n4 | m4-n1 |
| proba | probabilité par comptage (`table`, `prop.table`), sabot mélangé | m3-n1 | m4-n1 |
| conditionnelle | P(A \| B), indépendance | m3-n2 | m12-n3 |
| bayes | formule de Bayes, probabilités totales | m3-n3 | m12-n3 |
| hypothèses | H₀, H₁, α, β, puissance (le vocabulaire) | m4-n1 | m5-n1 |
| seuil | région critique, valeur critique (quantile ou boucle) | m4-n2 | m5-n3 |
| puissance | 1 − β = P(rejeter H₀ \| H₁) | m4-n3 | m7-n2 |
| p-valeur | p-valeur unilatérale / bilatérale, `if (p < alpha)` | m4-n4 | m5-n3 |
| test | les cinq temps : hypothèses, statistique, loi sous H₀, règle, conclusion | m4-n5 | m6-n1 |
| z | `(mean(x) - m0) / (sigma / sqrt(n))`, `qnorm`, `pnorm` dans un test | m5-n1 | m7-n2 |
| student | `t_obs`, `qt`, `t.test`, `$p.value` (lignes des notebooks) | m5-n2 | m6-n2 |
| t.test | `t.test(x, mu = …)`, `$statistic`, `$parameter`, `$p.value` | m5-n2 | m6-n2 |
| alternative | `alternative = "less" / "greater" / "two.sided"`, quantile `1 - alpha` ou `alpha`, une queue | m5-n3 | m6-n3 |
| ta fonction | `test_variance_mu_connue` : arguments, `if / else if`, liste renvoyée | m5-n4 | m6-n3 |
| variance, μ connue | `sum((x - mu)^2) / sigma0^2`, `pchisq(…, df = n)` | m6-n1 | m7-n2 |
| variance | `(n - 1) * var(x) / sigma0^2`, n − 1 ddl, `sigma.test` | m6-n2 | m7-n3 |
| Fisher | `var(x) / var(y)`, `pf`, `qf`, `var.test` | m6-n3 | m7-n3 |
| deux moyennes | `t.test(x, y, var.equal = …)`, Welch | m6-n4 | m7-n1 |
| ordre des tests | `shapiro.test`, puis `var.test`, puis `t.test` | m6-n5 | m9-n1 |
| puissance Z | puissance d'un test Z avec `qnorm` et `pnorm` | m7-n1 | m8-n1 |
| puissance variance | puissance des tests de variance (`qchisq`, `pchisq`, `qf`, `pf`) | m7-n2 | m8-n1 |
| n minimal | `vapply` sur des n candidats, `which(…)[1]`, `pwr.t2n.test` | m7-n3 | m8-n1 |
| adéquation | `chisq.test(x, p = …)`, `sum((O - E)^2 / E)`, `qchisq` | m8-n1 | m9-n2 |
| Kolmogorov | `ks.test`, `ecdf` | m8-n2 | m9-n1 |
| Shapiro | `shapiro.test` lu en détail (déjà vu en rappel depuis m6-n5) | m8-n3 | m9-n1 |
| contingence | `matrix(…, dimnames = …)`, effectifs attendus | m9-n1 | m10-n1 |
| indépendance | `chisq.test(tab)`, ddl, conditions, `$expected` | m9-n2 | m10-n1 |
| Yates | `correct =`, `$residuals`, `$stdres` | m9-n3 | m10-n1 |
| tests exacts | `fisher.test`, `simulate.p.value`, sa fonction `indepTest` | m9-n4 | m11-n3 |
| FWER | `1 - (1 - alpha)^m` | m10-n1 | m11-n1 |
| Bonferroni | `alpha / m`, Šidák `1 - (1 - alpha)^(1/m)` | m10-n2 | m11-n1 |
| Holm | `order`, boucle, `p.adjust` | m10-n3 | m11-n3 |
| graphe | `empty.graph`, `amat` | m11-n1 | m11-n4 |
| couper | `combn` + `apply` + `indepTest` + `p.adjust` | m11-n2 | m12-n1 |
| ci.test | `ci.test` | m11-n3 | m12-n1 |
| orienter | connexions convergentes | m11-n4 | m12-n5 |
| algorithmes | `gs`, `hc`, `blacklist`, `whitelist` | m11-n5 | m12-n3 |
| chaîne | règle de la chaîne, factorisation | m12-n1 | m12-n3 |
| bn.fit | `bn.fit`, `prop.table(table(…))` | m12-n2 | monde 13 (rappel) |
| inférence | `compile(as.grain(…))`, `setEvidence`, `querygrain` | m12-n3 | monde 13 (rappel) |
| d-séparation | chemins bloqués | m12-n4 | monde 13 (rappel) |
| MAP | maximum a posteriori | m12-n5 | monde 13 (rappel) |

**Petites fonctions enseignées sur place** (toutes dans la source, sans brique à elles) : `numeric(n)` et `NA` (m1-n5),
indice négatif `x[-1]` (m3-n2), `break` et `t()` (m4-n3), `any` / `all` (m10-n1), `setdiff`, `intersect`, `%in%`,
`rbind`, `do.call`, `identical` (m11-n3, m11-n4). Les lignes d'échafaudage d'un exemple (`set.seed(…)`, extraire une ligne
d'un tableau déjà affiché) peuvent être écrites en pâle même si leur brique est encore en rappel : elles ne sont pas la
notion de la question.

## Exemple : `m5-n2` (le test de Student)

- `n <- length(x)`, `m <- mean(x)`, `sqrt(var(x))` : résumés, acquis dès m1-n4 → **déjà écrits** (pas de question).
- `t_obs <- (m - 10) / (s / sqrt(n))` : brique student, nouvelle → un menu, avec le piège des parenthèses.
- `t_crit <- ___(___, df = ___)` : student, nouveau → menus au mot près ; `rejet <- ___` : seuil, en rappel → un menu
  pour l'expression entière.
- `p_valeur <- ___` : p-valeur, en rappel (nouvelle en m4-n4) → **un menu pour toute l'expression**.
- `res <- t.test(x, ___ = 10)`, `res$___` : t.test, nouveau → menus au mot près.

**Depuis le 2026-12-08** : toutes les lignes justes sont celles des notebooks (`_r-verif.js --source`). Une brique sans code
de la prof est enseignée sans code (scène, QCM) ; voir `SUIVI.md`.
