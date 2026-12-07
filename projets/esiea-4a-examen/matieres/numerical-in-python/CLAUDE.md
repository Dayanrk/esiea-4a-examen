# Matière : Numerical in Python (Mission Optimum)

Règles propres à la matière. Elles complètent `esiea-4a-examen/CLAUDE.md` (règles de tous les niveaux) et `campus/CLAUDE.md`.

- **Cours** : Numerical in Python (MAT4052, 4A, Siba Haidar et Antoun Yaacoub).
- **Source** : les 3 PDF du prof, dans `~/Downloads/` : `Numerical in Python - Course 1 - FR.pdf` (82 diapos : optimisation,
  programmation linéaire, résolution graphique, NumPy), `Course 2.pdf` (70 diapos : transport, simplexe, tableau, deux phases,
  dual), `Course 3 FR (1).pdf` (59 diapos : optimisation différentielle, gradient, Newton, hessienne).
  Une diapo = une page du PDF ; `source` d'une leçon : « Cours 2 · diapo 27 ».
- **Contrainte dure (Dayan, 2026-12-07) : rester dans le contenu du prof.** Aucune notion, méthode, fonction Python ou
  théorème absents des diapos. Les chiffres viennent des diapos et sont revérifiés en Python avant publication.
  Les exemples d'entraînement inventés (le cours montre la règle sur un cas, la question l'applique à un autre)
  n'utilisent que des notions des diapos ; chaque monde les liste en tête de son fichier.
- Les exercices sur Moodle (Cours 1 diapo 33 mis à part, Cours 2 diapo 70, Cours 3 diapos 12, 23 et 30) ne sont pas
  dans les PDF : à ajouter si Dayan donne les énoncés.
- **Examen** : format et date à demander à Dayan.

## Fichiers
- `index.html` : charge le moteur, `matiere.js`, `outils.js`, puis `mondes/*.js`.
- `matiere.js` : 7 mondes, 37 niveaux, clé de sauvegarde `mission-optimum-v1`.
- `outils.js` : objet `NUM`, aides communes (nombres à la française, saisie de nombres et de fractions `NUM.nombre`,
  de plusieurs nombres `NUM.nombres`, repère 2D `NUM.plan` avec droites, région réalisable, cordes, courbes ;
  tableau du simplexe `NUM.tableSVG` / `NUM.tableHTML`, dictionnaire `NUM.dico`, formules, console Python).
  API documentée en tête du fichier.
- `mondes/` : `monde1.js` … `monde7.js` ; le monde 3 a en plus `monde3-modele.js` (niveau 2, **le modèle** de la matière).
- Toute saisie a un champ `essai` (une bonne réponse) : il sert aux tests automatiques.
- Adresse : `http://localhost:8001/projets/esiea-4a-examen/matieres/numerical-in-python/` ; un niveau : `#m3-n2`.

## Erreurs et imprécisions des diapos (signalées dans les étapes concernées)
Cours 1
- Diapo 12 : la contrainte l ≤ L impose l ≤ 2,5, mais S(l) est tracée sur [0, 5].
- Diapo 41 : coûts mal placés sur le graphe du transport ; les tableaux des diapos 40 et 42 font foi.
- Diapos 45 et 47 : Σ a_ij x_i ≤ b_j met la contrainte en 2e indice (transposé par rapport à A ∈ ℝ^{m×n}) ; « linaires ».
- Diapo 63 : définition du point extrême sans x₁ ≠ x₂ ni 0 < λ < 1.
- Diapo 67 : « 10¹⁴ solutions (4 ans) » et « 5·10¹⁶ (98 ans) » ne supposent pas la même vitesse de calcul
  (à la vitesse de la première, la seconde demanderait environ 1 600 ans).
- Diapo 70 : la droite qui passe par le sommet (400, 0) est étiquetée « 4x_A + 5x_B = 2000 » ; en ce point z = 1600.

Cours 2
- Diapo 15 : « z = 5x₂ + 4x₂ + 3x₃ » pour z = 5x₁ + 4x₂ + 3x₃.
- Diapo 39 : « éliminer les coefficients de x₆ » ; on élimine ceux de x₃, la variable entrante.
- Diapo 43 : « b_i < 0 » pour b_j < 0.
- Diapo 57 : la valeur du dual est notée z ; c'est p.
- Diapo 60 : dans le dual, « x_j ≥ 0 » pour y_{n+i} ≥ 0, et l'excès écrit avec x_j au lieu de y_{n+i}.
- Diapo 63 : la ligne de y₃ finit par « +2y₁ » ; le calcul donne −y₁ (sans effet sur le pivot, car y₁ = 0).

Cours 3
- Diapo 9 : dérivée de aˣ écrite « ln x × aˣ » au lieu de ln a × aˣ.
- Diapo 17 : « f convexe si f′(x) = 0 n'admet qu'une solution » est imprécis (−x²) ; la définition par les cordes fait foi.
- Diapo 18, condition 4 : « f″(x) > 0 » en un minimiseur ; c'est f″(x) ≥ 0 (la condition 5, elle, est juste).
- Diapo 22 : « df(x; d) ∗ d < 0 » ; il faut lire f′(x) × d < 0.
- Diapo 26 : 447 itérations (α = 0,001) non reproduites : le critère |x_k − x_{k−1}| < 10⁻⁵ redonne bien 39 itérations
  pour α = 0,01 mais 319 pour α = 0,001. Le jeu garde les chiffres de la diapo.
- Diapo 27 : x₀ = 5, α = 0,2 annoncé « convergence vers le minimum local » ; le calcul donne x₁ = 0,2, x₂ = 9,38,
  puis la suite diverge.
- Diapo 33 : « ne converge pas si f″ < 0 » : depuis x₀ = 3, Newton converge, mais vers le maximum local 2,53.
- Diapo 58 : « Goldfard » pour Goldfarb (BFGS).

Le texte de la diapo 21 du Cours 2 (résultat de l'exercice) est caché par le logo Moodle ; il a été lu dans la couche
texte du PDF et revérifié.
