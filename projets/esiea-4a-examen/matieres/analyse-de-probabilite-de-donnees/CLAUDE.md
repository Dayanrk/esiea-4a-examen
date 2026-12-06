# Matière : Analyse probabiliste des données (Mission Probas)

Règles propres à la matière. Elles complètent `esiea-4a-examen/CLAUDE.md` (règles de tous les niveaux) et `campus/CLAUDE.md`.

- **Cours** : Analyse probabiliste des données (APD), 4A.
- **Examen** (Dayan, 2026-12-05) : du **code R** à écrire à partir d'un énoncé simple, et la théorie des **tests d'hypothèses**,
  des **réseaux bayésiens** et des **bases de probabilités**. Dayan part de zéro sur les tests et les réseaux bayésiens.
  D'où : dans chaque niveau qui utilise R, le code est montré, **tapé par Dayan** (saisie) et sa sortie lue ; chaque test
  suit le même raisonnement (H₀ / H₁, statistique, loi sous H₀, p-valeur ou région critique, décision, conclusion).
- **Source, en lecture seule** : `~/Documents/Cours /analyse_de_probabilite/` (le dossier `Cours ` a une espace finale)
  et l'ancien `~/Documents/Cours /Analyse de probabilite /` (`session4.ipynb`, `Diabete_dataset.rds`, `Entrainement (4).R`).
- **Contrainte dure (Dayan, 16 nov 2026) : ne pas dépasser le contenu du dossier source.** Aucune notion, aucun
  théorème, aucune fonction R qui n'y figure pas. Chiffres et sorties R vérifiés avec `Rscript` avant publication.
- Le projet campus `analyse-de-probabilite-de-donnees` contient 9 pages de cours textuelles tirées de la même source :
  elles servent de base aux niveaux (un monde = une page), chaque fait se revérifie dans les notebooks.
- `source` d'une leçon : notebook court + partie (`S5a · partie 2`). Abréviations : `S1`, `Entraînement`, `S5a`, `S6`,
  `S6b`, `S7`, `S8 association`, `S8 tests multiples`, `Chapitre 3`, `S4`.

## Fichiers
- `index.html` : charge le moteur, `matiere.js`, `outils.js`, puis `mondes/*.js`.
- `matiere.js` : 10 mondes (les 9 cours + « L'examen »), 44 niveaux, clé de sauvegarde `mission-probas-v1`.
- `outils.js` : objet `APD`, aides communes aux mondes (lois pour dessiner, repère de densités et région critique,
  console R animée, formules, saisie de code R tolérante `APD.codeR`, saisie de nombres `APD.nombre`, cartes, graphes).
  API documentée en tête du fichier. Les aides propres à un monde restent dans son fichier.
- `mondes/` : `monde1.js` … `monde10.js` ; le monde 3 est en deux fichiers (`monde3.js` : niveau 1, le **modèle** de la
  matière ; `monde3-suite.js` : niveaux 2 à 6).
- Toute saisie a un champ `essai` (une bonne réponse) : il sert aux tests automatiques.
- Adresse : `http://localhost:8001/projets/esiea-4a-examen/matieres/analyse-de-probabilite-de-donnees/` ; un niveau : `#m3-n1`.
