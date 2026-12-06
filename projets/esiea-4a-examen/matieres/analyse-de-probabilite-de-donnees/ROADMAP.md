# Roadmap — Analyse probabiliste des données

**Jouer :** [Mission Probas](/projets/esiea-4a-examen/matieres/analyse-de-probabilite-de-donnees/). Un monde par cours, à faire dans l'ordre ;
le monde 10 s'entraîne sur des énoncés d'examen. Rythme et date d'examen : à fixer avec Dayan.

Priorités pour l'examen : monde 3 (tests d'hypothèses), monde 5 (tests gaussiens en R), monde 9 (réseau bayésien),
monde 2 (probabilités), puis le monde 10.

## Monde 1 · Les bases de R — cours 1
1. La console — valeurs, affectation <-, commentaires, vecteurs
2. Indexer et compter — x[i], conditions, table, prop.table
3. Le hasard et les fonctions — set.seed, sample, function, if, for
4. Ranger les données — listes, matrices, data.frame, sapply
5. Les lois dans R — d, p, q, r, lower.tail, lire un test

## Monde 2 · Probabilités discrètes — cours 2 (le blackjack)
1. Le sabot — probabilité discrète, estimation par simulation
2. Avec ou sans remise — indépendance, probabilité conditionnelle
3. Bayes et probabilités totales
4. Compter les cartes — loi sachant les cartes vues, High-Low

## Monde 3 · Tests d'hypothèses — cours 3 (présentation générale)
1. Deux hypothèses, deux erreurs — H0, H1, règle de décision, α, β, puissance
2. Où placer le seuil ? — loi binomiale sous H0, seuil, pbinom
3. La puissance — β, puissance, effet de α et de n
4. La méthode en 7 étapes — région critique, statistique, catégories de tests
5. La p-valeur — unilatéral, bilatéral, p-valeur < α, t.test
6. L'excès de sel — exemple complet : pnorm, qnorm, β

## Monde 4 · Tests d'adéquation — cours 4
1. Le khi-deux d'adéquation · 2. Kolmogorov–Smirnov · 3. Shapiro–Wilk

## Monde 5 · Tests gaussiens — cours 5
1. Moyenne, σ connu · 2. Moyenne, σ inconnu (t.test) · 3. Tester une variance · 4. Deux variances (var.test)
5. Deux moyennes (Student, Welch) · 6. Quel test gaussien ?

## Monde 6 · Variables qualitatives — cours 6
1. Le tableau de contingence · 2. Le khi-deux d'indépendance · 3. Yates et les résidus · 4. Les tests exacts

## Monde 7 · Tests multiples — cours 7
1. Trop de tests (FWER) · 2. Bonferroni et Šidák · 3. Holm et p-valeurs ajustées

## Monde 8 · Graphe de connaissance — cours 8
1. Le graphe complet · 2. Couper les arêtes · 3. Les trois connexions · 4. Orienter le graphe

## Monde 9 · Réseau bayésien — cours 9
1. Graphe et tables · 2. Les parents suffisent · 3. Estimer les tables · 4. L'inférence · 5. D-séparation et MAP

## Monde 10 · L'examen — tout le cours
1. Quel test choisir ? · 2. Exercices gaussiens · 3. Exercices sur les tableaux · 4. Examen blanc
