# Matière : Analyse probabiliste des données (Mission Probas)

Règles propres à la matière. Elles complètent `esiea-4a-examen/CLAUDE.md` (règles de tous les niveaux) et `campus/CLAUDE.md`.

- **Cours** : Analyse probabiliste des données (APD), 4A.
- **Examen** (Dayan, 2026-12-05, précisé le 2026-12-07) : sur **ordinateur, avec R/RStudio**. Du code R à écrire à partir
  d'un énoncé, très orienté **tests d'hypothèses** et **réseaux bayésiens** (tout ce qui vient après les probabilités de
  base). Ce qui est dur pour Dayan, c'est **implémenter** : le jeu est donc tourné vers l'écriture de code R.
- **Version 2 (Dayan, 2026-12-07) : le jeu se suffit à lui-même.** Les étudiants n'ont **pas** les supports du cours.
  Jamais « le cours / le notebook / le prof dit… », jamais de renvoi à une diapo : tout est expliqué à l'écran. Le champ
  `source` n'est pas utilisé (il s'afficherait) : la source est citée en commentaire en tête de chaque niveau. Une erreur
  des supports se signale à Dayan (et dans `SUIVI.md`), le jeu donne directement le contenu juste.
- **Uniquement le code de la prof (Dayan, 2026-12-08)** : « on veut pas du code qui ne soit pas de la prof ». Chaque ligne
  de code juste (cours, bonnes réponses, préludes, variantes justes) vient des notebooks telle quelle : mêmes noms, mêmes
  formules, mêmes données (même `set.seed`, mêmes appels dans le même ordre). Aucun exemple ni fonction inventés ; seuls
  les pièges sont des variantes fausses de ses lignes. Contrôle : `_r-verif.js … --source "<dossier des notebooks>"`
  (les deux dossiers source), objectif 0 ligne « absente des notebooks ».
- **Tout passe par R, du vrai** : `/plateforme/jeu/r.js` fait tourner R dans la page (webR v0.6.1, R 4.6). Chaque test
  suit le même chemin : (1) à la main en R (statistique avec `mean`, `sd`, `sqrt`… ; valeur critique avec `q…` ; p-valeur
  avec `p…` ; décision avec `if`), (2) la fonction toute faite (`t.test`, `chisq.test`…) et la lecture de sa sortie
  (`$p.value`), (3) sa propre fonction quand R n'en a pas (ex. variance à moyenne connue). Le raisonnement reste le même :
  H₀ / H₁, statistique, loi sous H₀, région critique ou p-valeur, décision, conclusion.
- **Questions de code = menus déroulants** (Dayan, 2026-12-07 : « taper ligne par ligne, c'est trop chiant ») :
  `q.r = { depart: 'code avec ___', choix: [[…], …], indices, valeurs }`, un menu par `___`. Dans chaque menu, la
  **1re option est la bonne** (l'ordre affiché est mélangé) ; une option `['code', 'pourquoi c'est faux']` est un piège
  expliqué, `['code', true]` une variante juste équivalente (ex. `sqrt(var(x))` pour `sd(x)`). Les pièges sont les
  vraies erreurs d'examen (parenthèses, `qt`/`pt`, `n`/`n - 1`, `lower.tail`, `mu`…). Le code choisi tourne dans R.
  L'éditeur libre (`q.r` sans `choix`, avec `solution`) reste possible mais n'est plus utilisé.
- Écrans du cours : `action: { r: … }` (avec `choix` si l'élève change une valeur, ex. α), la vraie sortie de R
  s'affiche, et la scène se redessine avec les valeurs calculées (`c.R`, `r.R`). API en tête de `r.js`.
- **Progression (Dayan, 2026-12-07 : « ce qu'on a déjà appris en R, on le réutilisera de moins en moins »)** : règle et
  tableau des briques dans `PROGRESSION-R.md`. Une brique est **nouvelle** (enseignée, menus au mot près), puis en
  **rappel** (un seul menu pour l'expression entière, pas réexpliquée), puis **acquise** (déjà écrite, en pâle dans la
  question). Monde 13 : tout revient en rappel.
- Le panneau de droite montre **le script de Dayan** qui se construit au fil du niveau (modèle : `m5-n2`).
- **Vérification** avant publication : `node plateforme/jeu/_r-verif.js <dossier de la matière> [--monde m5] --detail`
  (depuis `campus`) exécute dans Rscript chaque code du cours, chaque bonne réponse et chaque piège (format, erreurs R,
  variantes justes, pièges qui donneraient le même résultat). Puis partie complète dans le navigateur avec
  `/plateforme/jeu/_joueur.js` (en avant puis en arrière, sauvegarde redirigée vers `__test__…`).
- **Source, en lecture seule** : `~/Documents/Cours /analyse_de_probabilite/` (le dossier `Cours ` a une espace finale)
  et l'ancien `~/Documents/Cours /Analyse de probabilite /` (`session4.ipynb`, `Diabete_dataset.rds`).
- **Contrainte dure (Dayan, 16 nov 2026) : ne pas dépasser le contenu du dossier source.** Aucune notion, aucun
  théorème, aucune fonction R qui n'y figure pas. Chiffres et sorties R vérifiés avec `Rscript` avant publication
  (webR donne les mêmes résultats : même R, même générateur aléatoire).
- **Paquets dans webR** : `gRain`, `gRbase`, `pwr`, `TeachingDemos`, `vcd`, `Barnard` existent (`r: { paquets: […] }` du
  niveau). Ils ne sont pas installés en local : leurs nombres se vérifient dans le navigateur.
- **`bnlearn` n'existe pas en WebAssembly** : `donnees/bnlearn-leger.R` (chargé par le prélude de la matière) redonne en
  R de base `empty.graph`, `amat`, `nbr`, `arcs`, `ci.test`, `gs`, `hc`, `tiers2blacklist`, `bn.fit`, `as.grain` (vers le
  vrai `gRain`), `plot`, `bn.fit.barchart`, avec les mêmes noms et arguments ; `library(bnlearn)` est accepté. Vérifié le
  2026-12-07 contre les sorties de bnlearn des notebooks : les 6 graphes de `gs` / `hc` (avec liste noire, blanche, ordre),
  `ci.test` (0,3439651), les tables de `bn.fit`, et dans webR les inférences `querygrain` (0,5026498 ; 0,797347 ;
  0,6132083 ; MAP 0,5582982). Pas de préfixe `bnlearn::` dans le code du jeu. Signalé à l'écran au monde 11.

## Fichiers
- `index.html` : charge le moteur, `r.js`, `matiere.js`, `outils.js`, puis `mondes/*.js`.
- `matiere.js` : 13 mondes, 54 niveaux, clé de sauvegarde `mission-probas-v2` ; `r.fichiers` copie
  `donnees/Diabete_dataset.rds` et `donnees/bnlearn-leger.R` dans le dossier de travail de R, le prélude source la
  bibliothèque.
- `PROGRESSION-R.md` : ce qui est nouveau, rappelé, acquis, niveau par niveau.
- `outils.js` : objet `APD`, aides de dessin communes (lois, repère de densités et région critique, console dessinée,
  formules `APD.f`, cartes, graphes). API en tête du fichier.
- `mondes/mondeN.js` : un fichier par monde. `m5-n2` (σ inconnu : le test de Student) est le **niveau modèle** de la v2.
- `ancien/` : la version 1 (44 niveaux, clé `mission-probas-v1`), encore jouable, en lecture seule.
- Adresse : `http://localhost:8001/projets/esiea-4a-examen/matieres/analyse-de-probabilite-de-donnees/` ; un niveau : `#m5-n2`.
