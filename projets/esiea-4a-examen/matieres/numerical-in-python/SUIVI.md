# Suivi — Numerical in Python

## 2026-12-07
- Demande de Dayan : nouvelle matière « Numerical in Python », un cours en jeu tiré des 3 PDF du prof, sans sortir de
  leur contenu.
- Lecture des 211 diapos ; chiffres revérifiés en Python (numpy, scipy.optimize.linprog) : yaourts 2200 en (300, 200),
  transport 10 672, simplexe 13 en (2, 0, 1), deux phases 30 en (5, 5), voitures 5 200 000 / 5 800 000 € et dual
  (4000, 6000), descente de gradient (4,32 ; −6,91), pas optimal 4 et 15 itérations depuis (−2, −7).
- Construit : `matiere.js` (7 mondes, 37 niveaux), `outils.js` (NUM), le niveau modèle `m3-n2` (Faire glisser l'objectif).
- Les 7 mondes écrits (un agent par monde, sur le modèle `m3-n2`) : 37 niveaux au format « Le cours » interactif,
  chacun avec ses exemples inventés et ses chiffres vérifiés listés en tête de son fichier.
- Test complet (Chrome sans interface, profil à part : aucune sauvegarde touchée) : 37 niveaux joués de bout en bout,
  0 erreur, 0 texte qui se chevauche.
- Erreurs des diapos relevées : 20 (liste dans `CLAUDE.md`), chacune signalée dans l'étape concernée. Nouvelles depuis
  la lecture : Cours 1 diapo 67 (durées incohérentes), Cours 2 diapos 39, 43, 57, 60, 63, Cours 3 diapos 17, 22, 26
  (447 itérations non reproduites), 33.
- À demander à Dayan : format et date de l'examen, énoncés des exercices Moodle.

## 2026-12-11
- Demande de Dayan : refaire la matière **moins interactive, plus théorique**, pour comprendre la théorie, bien
  structurée, **sur une seule page**. Le jeu *Mission Optimum* est retiré (copie dans `~/.Trash/numerical-jeu-2026-12-11/`,
  sauvegarde `mission-optimum-v1` non touchée).
- Écrit : `index.html`, 6 parties + carte du cours + fiche de révision ; définitions et théorèmes encadrés,
  démonstrations pas à pas (simplexe, dualité faible et forte, conditions d'optimalité, Newton, pas optimal),
  tous les tableaux du simplexe et des deux phases refaits, 15 figures générées en Python (`src/figures.py`).
- Tous les chiffres revérifiés en Python (fractions exactes pour les tableaux) ; 2 nouvelles erreurs des supports
  (∩ / ∪ dans l'exemple non linéaire, borne de convergence du pas optimal).
- Vérifié dans le navigateur : 1030 formules KaTeX sans erreur, 15 figures, liens du sommaire, mobile.
- À demander à Dayan : format et date de l'examen, énoncés des exercices Moodle.
- Section transport (2.1) réécrite pas à pas (Dayan ne comprenait pas la mise en équations) + exemple de plan réalisable
  (11 808). En chat : méthode des 4 questions pour modéliser.
- Dayan, découragé, n'a que 4 h. Périmètre de l'examen appris : exercices du simplexe à la descente de gradient, questions
  de cours avant. Écrit `fiche.html` (fiche méthodes, 14 recettes avec exemples du cours, chiffres revérifiés).
- Dayan « ne comprend vraiment rien » au simplexe : écrit `simplexe.html` (le simplexe depuis zéro, sur les yaourts,
  chemin (0,0) → (0,300) → (100,300) → (300,200), tableaux revérifiés en fractions). Expliqué aussi en chat : programme
  linéaire, idée du simplexe. Suite possible dans le même style : deux phases, dual, gradient et Newton.
