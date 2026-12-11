# Matière : Numerical in Python (page de cours)

Règles propres à la matière. Elles complètent `esiea-4a-examen/CLAUDE.md` et `campus/CLAUDE.md`.

- **Format (Dayan, 2026-12-11)** : plus de jeu. Le jeu *Mission Optimum* (7 mondes, 37 niveaux) est remplacé par
  **une seule page de lecture théorique**, bien structurée, pour **comprendre la théorie** : définitions et théorèmes
  encadrés, démonstrations pas à pas, intuition, exemples du prof refaits en entier, pièges, « À retenir ».
  Peu d'interactivité (seulement des corrigés repliables). `matiere.js` a `format: 'page'`.
  L'ancien jeu est dans `~/.Trash/numerical-jeu-2026-12-11/` ; l'ancienne sauvegarde `mission-optimum-v1` du
  `localStorage` n'a pas été touchée.

- **Cours** : Numerical in Python (MAT4052, 4A, Siba Haidar et Antoun Yaacoub).
- **Source** : les 3 PDF du prof, dans `~/Downloads/` : `Numerical in Python - Course 1 - FR.pdf` (82 diapos : optimisation,
  programmation linéaire, résolution graphique, NumPy), `Course 2.pdf` (70 diapos : transport, simplexe, tableau, deux phases,
  dual), `Course 3 FR (1).pdf` (59 diapos : optimisation différentielle, gradient, Newton, hessienne).
  Une diapo = une page du PDF. **La page ne cite jamais de numéro de diapo** (Dayan n'a pas les supports en main).
- **Contrainte dure (Dayan, 2026-12-07) : rester dans le contenu du prof.** Aucune notion, méthode, fonction Python ou
  théorème absents des diapos. Les chiffres viennent des diapos et sont revérifiés en Python avant publication.
  Les démonstrations des théorèmes des diapos sont permises (c'est le but : comprendre).
- Les exercices sur Moodle (Cours 1 diapo 33 mis à part, Cours 2 diapo 70, Cours 3 diapos 12, 23 et 30) ne sont pas
  dans les PDF : à ajouter si Dayan donne les énoncés.
- **Examen** (Dayan, 2026-12-11) : exercices sur les algorithmes, **du simplexe à la descente de gradient** (Cours 2 et 3) ;
  ce qui précède (vocabulaire, modélisation, résolution graphique) tombe en **questions de cours**. Il avait 4 h pour réviser.

## Fichiers
- `index.html` : **la page** (autonome : CSS et figures SVG en ligne, KaTeX local `/plateforme/qcm/katex/`, délimiteurs
  `$…$` et `$$…$$` ; KaTeX ne connaît pas `\multicolumn`). C'est la source : on la modifie directement.
  Plan : `#carte` (la carte du cours), `#p1` vocabulaire · `#p2` programmation linéaire et résolution graphique ·
  `#p3` simplexe (transport, dictionnaire, tableau) · `#p4` deux phases, sensibilité, dualité · `#p5` dérivées et
  descente en 1D, Newton · `#p6` gradient en dimension n, pas optimal, conditionnement, hessienne, Newton, BFGS ·
  `#fiche` (formules, chiffres, pièges). Encadrés : `.def` `.thm` `.intu` `.ex` `.piege` `.ret`, `.err` (erreur des
  supports), `ol.demo` (pas d'une démonstration), `table.tab` (tableaux du simplexe).
- `src/figures.py` : génère les 15 figures (numpy) dans `fig/*.svg` (`python3 -I src/figures.py <dossier>` depuis un
  dossier de travail) ; pour changer une figure, régénérer puis remplacer le `<svg>` correspondant dans `index.html`.
- `fiche.html` : **fiche méthodes** de l'examen (même CSS que `index.html`, copiée) : tableau « quelle méthode ? », puis
  14 recettes (forme standard, simplexe tableau et dictionnaire, deux phases, sensibilité, dual, complémentarité, simplexe
  dual, gradient 1D, Newton 1D, gradient pas fixe et pas optimal, hessienne, Newton n-dim), chacune : étapes, exemple
  du cours, pièges. Reliée depuis le sommaire de `index.html`.
- `simplexe.html` : **le simplexe depuis zéro** pour un débutant (Dayan « ne comprenait rien », 2026-12-11) : tout sur
  les yaourts (dessinables) : variables d'écart, coin = variables à 0, dictionnaire, 3 tours (entrée, sortie, pivot) avec
  le sens concret de chaque coefficient, puis le même calcul en tableau, la recette, des questions et l'exercice du cours.
  Figures : `src/fig_simplexe.py` (utilise `src/figures.py`). Même CSS que `index.html`.
- `matiere.js` : carte de l'accueil (`format: 'page'`, clé `numerical-page`, 6 parties).
- Adresse : `http://localhost:8001/projets/esiea-4a-examen/matieres/numerical-in-python/`.

## Erreurs et imprécisions des diapos (signalées dans la page, encadrés `.err`, sans numéro de diapo)
Cours 1
- Exemple non linéaire de l'optimisation : intersection et union des contraintes confondues (∩ / ∪).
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
  pour α = 0,01 mais 319 pour α = 0,001. La page donne les deux chiffres.
- Diapo 27 : x₀ = 5, α = 0,2 annoncé « convergence vers le minimum local » ; le calcul donne x₁ = 0,2, x₂ = 9,38,
  puis la suite diverge.
- Diapo 33 : « ne converge pas si f″ < 0 » : depuis x₀ = 3, Newton converge, mais vers le maximum local 2,53.
- Vitesse de convergence du gradient à pas optimal : la borne √(κ − 1) est fausse (elle vaut 3 pour κ = 10) ;
  la borne classique en norme de Q est (κ − 1)/(κ + 1), vérifiée en Python (rapport max 0,72 ≤ 9/11).
- Diapo 58 : « Goldfard » pour Goldfarb (BFGS).

Le texte de la diapo 21 du Cours 2 (résultat de l'exercice) est caché par le logo Moodle ; il a été lu dans la couche
texte du PDF et revérifié.
