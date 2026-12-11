# Suivi — ESIEA 4A examen

## 2026-12-05
- Création du projet, à la demande de Dayan : une matière par cours d'examen, même concept que Mission Réseau.
- Le moteur du jeu passe dans `plateforme/jeu/`. Réseau devient la matière `matieres/reseau/` (ancien projet `reseau`
  retiré du campus, mis à la corbeille). Les 18 niveaux rejoués sans erreur à la nouvelle adresse.
- Nouvelle matière `matieres/analyse-de-probabilite-de-donnees/` : carte des 9 mondes, niveaux à construire.
- La progression enregistrée de Mission Réseau a été remise à zéro par erreur pendant les tests (un test l'avait
  remplie de 3 étoiles partout).
- Mission Probas construite : 10 mondes, 44 niveaux au format « Le cours », écrits par un agent par chapitre sur le
  modèle `m3-n1` ; tous joués sans erreur dans le navigateur. Détail : `matieres/analyse-de-probabilite-de-donnees/SUIVI.md`.

## 2026-12-07
- Nouvelle matière `matieres/numerical-in-python/` (Mission Optimum), tirée des 3 PDF du prof sans sortir de leur
  contenu : 7 mondes, 37 niveaux au format « Le cours », écrits par un agent par monde sur le modèle `m3-n2` ; tous
  joués sans erreur dans un navigateur à part. Détail : `matieres/numerical-in-python/SUIVI.md`.

## 2026-12-08
- Mission Probas version 2 terminée : 13 mondes, 54 niveaux, code R en menus déroulants avec une progression (nouveau →
  rappel → acquis, `PROGRESSION-R.md`), un vrai R dans la page (webR). Écrits par un agent par monde sur le modèle
  `m5-n2`, vérifiés dans Rscript (`plateforme/jeu/_r-verif.js`) et joués de bout en bout dans le navigateur, en avant puis
  en arrière (`plateforme/jeu/_joueur.js`). Erreurs des supports trouvées : `matieres/analyse-de-probabilite-de-donnees/SUIVI.md`.

## 2026-12-11
- Réseau refait à la demande de Dayan : le jeu *Mission Réseau* (18 niveaux, examen de 100 questions) était trop
  superficiel pour l'examen. Il est mis à la corbeille (`~/.Trash/reseau-jeu-2026-12-11`) et remplacé par une seule page
  de lecture, `matieres/reseau/index.html` : les 4 chapitres en détail, exemples et chiffres du prof, schémas,
  exercices corrigés, erreurs des diapos signalées, fiche finale. Carte de l'accueil : `format: 'page'`.
