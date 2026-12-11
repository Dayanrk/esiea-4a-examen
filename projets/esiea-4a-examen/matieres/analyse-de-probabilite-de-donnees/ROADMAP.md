# Roadmap — Analyse probabiliste des données (Mission Probas, version 2)

**Jouer :** [Mission Probas](/projets/esiea-4a-examen/matieres/analyse-de-probabilite-de-donnees/). L'ancienne version : [ancien/](/projets/esiea-4a-examen/matieres/analyse-de-probabilite-de-donnees/ancien/).
Examen sur ordinateur avec R : priorité aux tests (mondes 4 à 10) et aux réseaux bayésiens (11, 12), puis le monde 13.
Un vrai R tourne dans le jeu : on écrit, on exécute et on vérifie chaque test.

État (2026-12-08) : mondes 1 à 12 écrits sur le modèle de `m5-n2` (menus déroulants, progression de `PROGRESSION-R.md`),
vérifiés dans Rscript et joués de bout en bout dans le navigateur ; monde 13 (l'examen) en cours d'écriture.

| Monde | Niveaux |
|---|---|
| 1 · R, la boîte à outils | La console et les vecteurs · Choisir dans un vecteur · Les tableaux de données · Écrire une fonction · Répéter sans recopier |
| 2 · Les lois dans R | La loi normale · Student, khi-deux, Fisher · La loi binomiale · Simuler |
| 3 · Probabilités (blackjack) | Le sabot · Avec ou sans remise · Bayes et probabilités totales |
| 4 · Le principe d'un test | Deux hypothèses, deux erreurs · Le seuil, calculé par R · La puissance · La p-valeur · L'excès de sel |
| 5 · Tester une moyenne | σ connu : le test Z à la main · σ inconnu : le test de Student (niveau modèle) · Unilatéral ou bilatéral · Ta fonction de test |
| 6 · Variances et deux échantillons | Une variance, moyenne connue · Une variance, moyenne inconnue · Deux variances · Deux moyennes · Quel test, dans quel ordre ? |
| 7 · Puissance et taille d'échantillon | La puissance d'un test Z · Puissance des tests de variance · Le plus petit n |
| 8 · Tests d'adéquation | Le khi-deux d'adéquation · Kolmogorov–Smirnov · Shapiro–Wilk |
| 9 · Variables qualitatives | Le tableau de contingence · Le khi-deux d'indépendance · Yates et les résidus · Les tests exacts |
| 10 · Tests multiples | Trop de tests · Bonferroni et Šidák · Holm et p.adjust |
| 11 · Graphe de connaissance | Le graphe complet · Couper les arêtes · L'indépendance conditionnelle · Orienter le graphe · Les algorithmes de bnlearn |
| 12 · Réseau bayésien | Graphe et loi jointe · Estimer les tables · L'inférence · D-séparation · Le maximum a posteriori |
| 13 · L'examen | Quel test choisir ? · Un exercice gaussien · Un exercice sur un tableau · Un réseau bayésien de bout en bout · Examen blanc |
