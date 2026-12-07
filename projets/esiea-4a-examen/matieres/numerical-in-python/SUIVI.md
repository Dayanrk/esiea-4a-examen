# Suivi — Numerical in Python (Mission Optimum)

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
