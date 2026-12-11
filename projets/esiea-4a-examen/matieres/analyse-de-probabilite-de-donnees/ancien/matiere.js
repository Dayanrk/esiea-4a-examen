/* Matière « Analyse probabiliste des données » (APD, 4A) : la configuration lue par le moteur /plateforme/jeu/moteur.js.
   Un monde = un chapitre du cours (les 9 cours du projet campus analyse-de-probabilite-de-donnees), plus un monde
   « L'examen » qui mélange tout : de l'énoncé au test, au code R et à la conclusion.
   Source, en lecture seule : ~/Documents/Cours /analyse_de_probabilite/ (notebooks R) et l'ancien dossier
   ~/Documents/Cours /Analyse de probabilite / (session4.ipynb, Entrainement (4).R). Les niveaux sont dans mondes/. */
JEU.matiere({
  id: 'analyse-de-probabilite-de-donnees',
  titre: 'Mission Probas (ancienne version)',
  cours: 'Analyse probabiliste des données',
  code: 'APD',
  prof: '',
  couleur: '#0f766e',
  cle: 'mission-probas-v1',
  etat: 'en cours',
  retour: { texte: 'Nouvelle version', href: '/projets/esiea-4a-examen/matieres/analyse-de-probabilite-de-donnees/' },
  logo: '<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><rect x="2" y="2" width="26" height="26" rx="6" fill="#fff" stroke="#1b2440" stroke-width="2"/><circle cx="9" cy="9" r="2.5" fill="#0f766e"/><circle cx="15" cy="15" r="2.5" fill="#0f766e"/><circle cx="21" cy="21" r="2.5" fill="#0f766e"/></svg>',
  mondes: [
    { id: 'm1', nom: 'Les bases de R', chap: 'Cours 1', c: '#0f766e',
      phare: 'Tu prends en main la console R : vecteurs, indexation, comptages, hasard, fonctions, et les lois de probabilité.',
      niveaux: [['La console', 'valeurs, affectation <-, commentaires, vecteurs'], ['Indexer et compter', 'x[i], conditions, table, prop.table'],
        ['Le hasard et les fonctions', 'set.seed, sample, function, if, for'], ['Ranger les données', 'listes, matrices, data.frame, sapply'],
        ['Les lois dans R', 'd, p, q, r, lower.tail, lire un test']] },
    { id: 'm2', nom: 'Probabilités discrètes', chap: 'Cours 2 · le blackjack', c: '#b45309',
      phare: 'Au blackjack, tu calcules des probabilités en comptant les cartes du sabot, puis tu les vérifies en simulant avec R.',
      niveaux: [['Le sabot', 'probabilité discrète, estimation par simulation'], ['Avec ou sans remise', 'indépendance, probabilité conditionnelle'],
        ['Bayes et probabilités totales', 'retourner un conditionnement, découper les cas'], ['Compter les cartes', 'loi sachant les cartes vues, High-Low']] },
    { id: 'm3', nom: 'Tests d\'hypothèses', chap: 'Cours 3 · présentation générale', c: '#2554c7',
      phare: 'Tu décides entre deux hypothèses à partir d\'un échantillon, et tu mesures le risque de te tromper : α, β, puissance, p-valeur.',
      niveaux: [['Deux hypothèses, deux erreurs', 'H0, H1, règle de décision, α, β, puissance'], ['Où placer le seuil ?', 'loi binomiale sous H0, seuil, pbinom'],
        ['La puissance', 'β, puissance, effet de α et de n'], ['La méthode en 7 étapes', 'région critique, statistique, catégories de tests'],
        ['La p-valeur', 'unilatéral, bilatéral, p-valeur < α, t.test'], ['L\'excès de sel', 'exemple complet : pnorm, qnorm, β']] },
    { id: 'm4', nom: 'Tests d\'adéquation', chap: 'Cours 4', c: '#6d28d9',
      phare: 'Les données suivent-elles la loi qu\'on suppose ? Khi-deux, Kolmogorov–Smirnov, Shapiro–Wilk.',
      niveaux: [['Le khi-deux d\'adéquation', 'classes, effectifs théoriques, chisq.test'], ['Kolmogorov–Smirnov', 'fonction de répartition, ks.test'],
        ['Shapiro–Wilk', 'normalité, shapiro.test, synthèse']] },
    { id: 'm5', nom: 'Tests gaussiens', chap: 'Cours 5 · cas gaussien', c: '#be185d',
      phare: 'Tester une moyenne ou une variance quand les données sont gaussiennes, puis comparer deux populations.',
      niveaux: [['Moyenne, σ connu', 'statistique Z, loi normale'], ['Moyenne, σ inconnu', 'loi de Student, t.test'],
        ['Tester une variance', 'khi-deux à n ou n − 1 degrés de liberté'], ['Deux variances', 'loi de Fisher, var.test'],
        ['Deux moyennes', 'Student, Welch, var.equal'], ['Quel test gaussien ?', 'arbre de décision, puissance']] },
    { id: 'm6', nom: 'Variables qualitatives', chap: 'Cours 6 · association', c: '#15803d',
      phare: 'Deux variables qualitatives sont-elles liées ? Tableau de contingence, khi-deux, tests exacts.',
      niveaux: [['Le tableau de contingence', 'effectifs observés, effectifs théoriques'], ['Le khi-deux d\'indépendance', 'statistique, degrés de liberté, chisq.test'],
        ['Yates et les résidus', 'correction de continuité, résidus'], ['Les tests exacts', 'Fisher, Barnard, Fisher-Freeman-Halton']] },
    { id: 'm7', nom: 'Tests multiples', chap: 'Cours 7 · Bonferroni, Šidák, Holm', c: '#c2410c',
      phare: 'Faire beaucoup de tests sans multiplier les fausses découvertes.',
      niveaux: [['Trop de tests', 'inflation du risque, FWER'], ['Bonferroni et Šidák', 'seuil corrigé α/m, 1 − (1 − α)^(1/m)'],
        ['Holm et p-valeurs ajustées', 'procédure séquentielle, p.adjust']] },
    { id: 'm8', nom: 'Graphe de connaissance', chap: 'Cours 8 · DAG', c: '#0e7490',
      phare: 'Construire un graphe orienté sans cycle (DAG) à partir des données, test après test.',
      niveaux: [['Le graphe complet', 'variables, arêtes, matrice d\'adjacence'], ['Couper les arêtes', 'indépendance, indépendance conditionnelle'],
        ['Les trois connexions', 'série, divergente, convergente'], ['Orienter le graphe', 'connexions convergentes, arcs restants, bnlearn']] },
    { id: 'm9', nom: 'Réseau bayésien', chap: 'Cours 9 · inférence', c: '#7c3aed',
      phare: 'Un graphe et ses tables de probabilités : factoriser la loi jointe, estimer les tables, puis raisonner sur une observation.',
      niveaux: [['Graphe et tables', 'les deux éléments, règle de la chaîne'], ['Les parents suffisent', 'Markov local, factorisation, couverture de Markov'],
        ['Estimer les tables', 'tables de probabilités conditionnelles'], ['L\'inférence', 'probabilité sachant une observation'],
        ['D-séparation et MAP', 'chemins bloqués, maximum a posteriori']] },
    { id: 'm10', nom: 'L\'examen', chap: 'Tout le cours · énoncés et code R', c: '#1b2440',
      phare: 'Un énoncé, une question : tu choisis le test, tu écris le code R, tu lis la sortie et tu conclus.',
      niveaux: [['Quel test choisir ?', 'de la question à la fonction R'], ['Exercices gaussiens', 'shapiro.test, t.test, var.test'],
        ['Exercices sur les tableaux', 'chisq.test, fisher.test, p.adjust'], ['Examen blanc', 'un énoncé de bout en bout']] }
  ],
  decors: [
    /* 1 · console R */
    `<rect x="-44" y="-50" width="88" height="58" rx="8" fill="#1e293b" stroke="#0f766e" stroke-width="3"/><text x="-32" y="-26" font-size="15" font-weight="800" fill="#7dd3fc" font-family="ui-monospace,Menlo,monospace">&gt; R</text><path d="M-32 -12h44M-32 -2h30" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round"/>`,
    /* 2 · cartes */
    `<g transform="rotate(-14 -12 -14)"><rect x="-38" y="-52" width="40" height="58" rx="6" fill="#fff" stroke="#1b2440" stroke-width="2"/><text x="-27" y="-34" font-size="14" font-weight="800" fill="#1b2440">A</text><text x="-18" y="-12" text-anchor="middle" font-size="20" fill="#1b2440">♠</text></g><g transform="rotate(12 16 -14)"><rect x="-4" y="-52" width="40" height="58" rx="6" fill="#fff" stroke="#1b2440" stroke-width="2"/><text x="6" y="-34" font-size="14" font-weight="800" fill="#b42318">R</text><text x="16" y="-12" text-anchor="middle" font-size="20" fill="#b42318">♥</text></g>`,
    /* 3 · balance H0 / H1 */
    `<path d="M0 -52v54M-22 4h44" stroke="#1b2440" stroke-width="4" stroke-linecap="round"/><path d="M-40 -40h80" stroke="#2554c7" stroke-width="4" stroke-linecap="round" transform="rotate(-8)"/><path d="M-46 -32l-10 20h22z" fill="#bfd3ff" stroke="#2554c7" stroke-width="2.5" stroke-linejoin="round"/><path d="M38 -44l-10 20h22z" fill="#bfd3ff" stroke="#2554c7" stroke-width="2.5" stroke-linejoin="round"/><text x="-45" y="-2" text-anchor="middle" font-size="13" font-weight="800" fill="#1b2440">H0</text><text x="39" y="-14" text-anchor="middle" font-size="13" font-weight="800" fill="#1b2440">H1</text>`,
    /* 4 · histogramme et loi */
    `<g fill="#c4b5fd" stroke="#6d28d9" stroke-width="2"><rect x="-44" y="-14" width="16" height="20"/><rect x="-26" y="-36" width="16" height="42"/><rect x="-8" y="-48" width="16" height="54"/><rect x="10" y="-30" width="16" height="36"/><rect x="28" y="-10" width="16" height="16"/></g><path d="M-50 4C-30 2 -22 -54 0 -54S30 2 50 4" fill="none" stroke="#1b2440" stroke-width="3"/>`,
    /* 5 · courbe en cloche */
    `<path d="M-50 6C-26 4 -18 -52 0 -52S26 4 50 6Z" fill="#fbcfe8" stroke="#be185d" stroke-width="3"/><path d="M0 6V-52" stroke="#be185d" stroke-width="2" stroke-dasharray="4 4"/><path d="M26 6C30 -4 34 -8 38 -6L50 6Z" fill="#be185d"/>`,
    /* 6 · tableau de contingence */
    `<rect x="-42" y="-50" width="84" height="56" rx="6" fill="#fff" stroke="#15803d" stroke-width="3"/><path d="M-42 -31h84M-42 -12h84M-14 -50v56M14 -50v56" stroke="#15803d" stroke-width="2"/><rect x="-14" y="-31" width="28" height="19" fill="#bbf7d0"/>`,
    /* 7 · beaucoup de p-valeurs et un seuil */
    `<g fill="#fed7aa" stroke="#c2410c" stroke-width="2"><rect x="-44" y="-46" width="11" height="52"/><rect x="-28" y="-20" width="11" height="26"/><rect x="-12" y="-38" width="11" height="44"/><rect x="4" y="-6" width="11" height="12"/><rect x="20" y="-30" width="11" height="36"/><rect x="36" y="-2" width="11" height="8"/></g><path d="M-50 -8h100" stroke="#b42318" stroke-width="3" stroke-dasharray="6 4"/>`,
    /* 8 · graphe */
    `<path d="M-30 -36L28 -40M-30 -36L0 2M28 -40L0 2M28 -40L40 -6" stroke="#0e7490" stroke-width="3"/><g fill="#fff" stroke="#0e7490" stroke-width="3"><circle cx="-30" cy="-36" r="10"/><circle cx="28" cy="-40" r="10"/><circle cx="0" cy="2" r="10"/><circle cx="40" cy="-6" r="8"/></g>`,
    /* 9 · réseau bayésien (arcs orientés) */
    `<g stroke="#7c3aed" stroke-width="3" fill="#7c3aed"><path d="M-26 -34L-6 -6"/><path d="M26 -34L6 -6"/><path d="M-10 -8l6 2-1-7z"/><path d="M10 -8l-6 2 1-7z"/></g><g fill="#fff" stroke="#7c3aed" stroke-width="3"><circle cx="-30" cy="-40" r="11"/><circle cx="30" cy="-40" r="11"/><circle cx="0" cy="4" r="11"/></g><text x="0" y="9" text-anchor="middle" font-size="12" font-weight="800" fill="#7c3aed">P</text>`,
    /* 10 · copie d'examen */
    `<rect x="-32" y="-54" width="64" height="62" rx="5" fill="#fff" stroke="#1b2440" stroke-width="3"/><path d="M-22 -40h44M-22 -30h44M-22 -20h30" stroke="#9aa6bd" stroke-width="3" stroke-linecap="round"/><path d="M-6 -6l8 8 18-20" fill="none" stroke="#157347" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`
  ]
});
