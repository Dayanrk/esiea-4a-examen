/* Matière « Numerical in Python » (MAT4052, 4A) : la configuration lue par le moteur /plateforme/jeu/moteur.js.
   Un monde = une partie des 3 cours du prof (PDF « Numerical in Python - Course 1 - FR », « Course 2 », « Course 3 FR ») :
   optimisation, programmation linéaire, résolution graphique, simplexe, deux phases et dualité, optimisation
   différentielle, descente de gradient. Les niveaux sont dans mondes/. */
JEU.matiere({
  id: 'numerical-in-python',
  titre: 'Mission Optimum',
  cours: 'Numerical in Python',
  code: 'MAT4052',
  prof: 'Siba Haidar, Antoun Yaacoub',
  couleur: '#4f46e5',
  cle: 'mission-optimum-v1',
  etat: 'en cours',
  retour: { texte: 'Matières', href: '/projets/esiea-4a-examen/matieres/' },
  logo: '<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><rect x="2" y="2" width="26" height="26" rx="6" fill="#fff" stroke="#1b2440" stroke-width="2"/><path d="M6 8C9 22 12 24 15 24S21 22 24 8" fill="none" stroke="#4f46e5" stroke-width="2.6" stroke-linecap="round"/><circle cx="15" cy="24" r="2.6" fill="#f59e0b" stroke="#1b2440" stroke-width="1.2"/></svg>',
  mondes: [
    { id: 'm1', nom: 'Optimiser', chap: 'Cours 1 · optimisation', c: '#4f46e5',
      phare: 'Minimiser ou maximiser une fonction, avec ou sans contraintes : le vocabulaire et les premiers exemples du cours.',
      niveaux: [['Qu\'est-ce qu\'optimiser ?', 'minimiser, maximiser, quantité et configuration, contraintes'],
        ['Deux façons de chercher', 'tester tous les itinéraires, étudier les variations'],
        ['Le vocabulaire', 'fonction objectif, minimiseur et minimum, point admissible, solution optimale'],
        ['Problèmes équivalents', 'min f et max −f, fonctions M et N, unicité du minimum'],
        ['Existe-t-il une solution ?', '−x², exp, sin, ln : aucune, deux ou une solution']] },
    { id: 'm2', nom: 'Programmes linéaires', chap: 'Cours 1 · programmation linéaire', c: '#0891b2',
      phare: 'Traduire un problème de production ou de transport en programme linéaire, puis l\'écrire sous forme normale.',
      niveaux: [['Les yaourts', 'variables de décision, fonction objectif, contraintes'],
        ['Le transport d\'acier', 'variables xᵢⱼ, coût t, capacités et besoins'],
        ['La forme normale', 'règles de réécriture, linéarité, continuité'],
        ['L\'écriture matricielle', 'c, A, b : le fabricant de voitures']] },
    { id: 'm3', nom: 'Résolution graphique', chap: 'Cours 1 · deux dimensions', c: '#16a34a',
      phare: 'Avec deux variables, on dessine les contraintes, on fait glisser l\'objectif, et l\'optimum apparaît sur un sommet.',
      niveaux: [['La région réalisable', 'droites des contraintes, solution réalisable'],
        ['Faire glisser l\'objectif', 'droites 4x_A + 5x_B = z, optimum en (300, 200)'],
        ['Quatre possibilités', 'unique, non bornée, impossible, infinité de solutions'],
        ['Sommets et polyèdres', 'point extrême, polyèdre convexe, théorèmes'],
        ['Vers le simplexe', 'forme standard, explosion combinatoire, algorithme géométrique'],
        ['La boîte à outils Python', 'NumPy, ndarray, vectorisation, Matplotlib, pandas']] },
    { id: 'm4', nom: 'Le simplexe', chap: 'Cours 2 · pivot et tableau', c: '#b45309',
      phare: 'Du pivot de Gauss au tableau du simplexe : aller de sommet en sommet en améliorant l\'objectif.',
      niveaux: [['Le pivot de Gauss', 'système d\'équations, forme échelonnée, variables libres'],
        ['Le transport résolu', 'coût en variables libres, solution optimale'],
        ['Le dictionnaire', 'forme canonique, base, hors-base, solution de base'],
        ['Changer de base', 'variable entrante, rapport minimal, variable sortante'],
        ['La méthode générale', 'coûts réduits, condition d\'optimalité, règles de pivotage'],
        ['Le tableau du simplexe', 'pivot, normalisation, lecture de la solution']] },
    { id: 'm5', nom: 'Deux phases et dualité', chap: 'Cours 2 · phases, dual', c: '#be123c',
      phare: 'Démarrer quand l\'origine n\'est pas réalisable, mesurer la valeur d\'une ressource, et lire le problème du concurrent.',
      niveaux: [['Quand l\'origine n\'est pas réalisable', 'b < 0, variables artificielles, objectif z\''],
        ['Phase 1, phase 2', 'l\'exemple 5x + y jusqu\'à z = 30'],
        ['La sensibilité', 'stocks modifiés, coût marginal'],
        ['Le problème du concurrent', 'le dual, sa solution, la table de passage'],
        ['La dualité', 'complémentarité, dualité faible et forte']] },
    { id: 'm6', nom: 'Dériver pour optimiser', chap: 'Cours 3 · dérivées', c: '#7c3aed',
      phare: 'Dérivées, gradient, fonctions coercives et convexes : les outils pour trouver un minimum sans tester tous les points.',
      niveaux: [['Pourquoi dériver ?', 'min f(x), estimation de paramètres, réseaux de neurones'],
        ['Les dérivées', 'dérivées usuelles, règles de calcul, composée'],
        ['Dérivées partielles et gradient', 'différentielle, ∂f/∂x, ∇f'],
        ['Existe-t-il un minimum ?', 'coercive, convexe, conditions d\'existence'],
        ['Lire le signe de f\'', 'minimum local et global, direction de descente']] },
    { id: 'm7', nom: 'Descente de gradient', chap: 'Cours 3 · algorithmes', c: '#0f766e',
      phare: 'Descendre pas à pas vers un minimum : le pas α, le point de départ, Newton, le gradient en dimension n et la hessienne.',
      niveaux: [['Descendre pas à pas', 'x_{k+1} = x_k − α f\'(x_k)'],
        ['Le pas et le départ', 'oscillation, divergence, minimum local, point critique'],
        ['La méthode de Newton', 'tangente, développement de Taylor, f\'\' > 0'],
        ['Le gradient en dimension n', 'X_{k+1} = X_k − α∇f(X_k), critères d\'arrêt'],
        ['Le pas optimal', 'recherche linéaire, cols, vallées, conditionnement'],
        ['La hessienne', 'dérivées secondes, point col, second ordre, BFGS']] }
  ],
  decors: [
    /* 1 · courbe et son minimum */
    `<path d="M-46 -48C-30 10 -12 10 0 10S30 10 46 -48" fill="none" stroke="#4f46e5" stroke-width="4" stroke-linecap="round"/><circle cy="10" r="7" fill="#f59e0b" stroke="#1b2440" stroke-width="2"/><path d="M0 -6v-26" stroke="#1b2440" stroke-width="2" stroke-dasharray="4 4"/>`,
    /* 2 · un système d'inégalités */
    `<rect x="-42" y="-52" width="84" height="60" rx="8" fill="#fff" stroke="#0891b2" stroke-width="3"/><text x="0" y="-32" text-anchor="middle" font-size="12" font-weight="800" fill="#0891b2">max cᵀx</text><text x="0" y="-15" text-anchor="middle" font-size="12" font-weight="700" fill="#1b2440">Ax ≤ b</text><text x="0" y="1" text-anchor="middle" font-size="12" font-weight="700" fill="#1b2440">x ≥ 0</text>`,
    /* 3 · région réalisable et sommet optimal */
    `<path d="M-40 6L-40 -40L-8 -40L20 -22L34 6Z" fill="#bbf7d0" stroke="#16a34a" stroke-width="3" stroke-linejoin="round"/><path d="M-30 -58L46 -2" stroke="#b42318" stroke-width="2.5" stroke-dasharray="5 4"/><circle cx="20" cy="-22" r="6" fill="#f59e0b" stroke="#1b2440" stroke-width="2"/>`,
    /* 4 · tableau du simplexe avec pivot */
    `<rect x="-44" y="-50" width="88" height="56" rx="6" fill="#fff" stroke="#b45309" stroke-width="3"/><path d="M-44 -36h88M-44 -22h88M-44 -8h88M-22 -50v56M0 -50v56M22 -50v56" stroke="#b45309" stroke-width="1.6"/><rect x="-22" y="-36" width="22" height="14" fill="#fde68a"/><text x="-11" y="-25" text-anchor="middle" font-size="11" font-weight="900" fill="#2554c7">2</text>`,
    /* 5 · balance primal / dual */
    `<path d="M0 -52v54M-22 4h44" stroke="#1b2440" stroke-width="4" stroke-linecap="round"/><path d="M-40 -40h80" stroke="#be123c" stroke-width="4" stroke-linecap="round"/><path d="M-46 -40l-10 20h22z" fill="#fecdd3" stroke="#be123c" stroke-width="2.5" stroke-linejoin="round"/><path d="M46 -40l-10 20h22z" fill="#fecdd3" stroke="#be123c" stroke-width="2.5" stroke-linejoin="round"/><text x="-45" y="-6" text-anchor="middle" font-size="11" font-weight="800" fill="#1b2440">max</text><text x="45" y="-6" text-anchor="middle" font-size="11" font-weight="800" fill="#1b2440">min</text>`,
    /* 6 · tangente à une courbe */
    `<path d="M-46 4C-26 -10 -6 -50 20 -54" fill="none" stroke="#7c3aed" stroke-width="4" stroke-linecap="round"/><path d="M-40 -2L40 -46" stroke="#1b2440" stroke-width="2.5" stroke-dasharray="5 4"/><circle cx="-2" cy="-24" r="5.5" fill="#f59e0b" stroke="#1b2440" stroke-width="2"/>`,
    /* 7 · descente en escalier */
    `<path d="M-46 -52C-30 4 -10 8 4 8S34 0 46 -40" fill="none" stroke="#0f766e" stroke-width="4" stroke-linecap="round"/><path d="M-38 -26h18v18h12v10h8" fill="none" stroke="#b42318" stroke-width="2.5"/><circle cx="2" cy="8" r="5" fill="#f59e0b" stroke="#1b2440" stroke-width="2"/>`
  ]
});
