/* Matière « Analyse probabiliste des données » (APD, 4A) : la configuration lue par le moteur /plateforme/jeu/moteur.js.
   Version 2 (Dayan, 2026-12-07) : le jeu se suffit à lui-même (les étudiants n'ont pas les supports du cours) et il est
   tourné vers l'implémentation en R, comme à l'examen (sur ordinateur, avec R). Un vrai R tourne dans la page
   (/plateforme/jeu/r.js, webR) : on écrit, on exécute et on vérifie du code. L'ancienne version est dans ancien/.
   Source, en lecture seule : ~/Documents/Cours /analyse_de_probabilite/ (notebooks R) et ~/Documents/Cours /Analyse de probabilite /
   (session4.ipynb, Diabete_dataset.rds). Les niveaux sont dans mondes/. */
JEU.matiere({
  id: 'analyse-de-probabilite-de-donnees',
  titre: 'Mission Probas',
  cours: 'Analyse probabiliste des données',
  code: 'APD',
  prof: '',
  couleur: '#0f766e',
  cle: 'mission-probas-v2',
  etat: 'en cours',
  retour: { texte: 'Matières', href: '/projets/esiea-4a-examen/matieres/' },
  /* bnlearn n'existe pas dans webR : donnees/bnlearn-leger.R en redonne les fonctions utilisées (mêmes noms, mêmes arguments) */
  r: { fichiers: { 'Diabete_dataset.rds': '/projets/esiea-4a-examen/matieres/analyse-de-probabilite-de-donnees/donnees/Diabete_dataset.rds',
                   'bnlearn-leger.R': '/projets/esiea-4a-examen/matieres/analyse-de-probabilite-de-donnees/donnees/bnlearn-leger.R' },
       prelude: 'source("bnlearn-leger.R")' },
  logo: '<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><rect x="2" y="2" width="26" height="26" rx="6" fill="#fff" stroke="#1b2440" stroke-width="2"/><circle cx="9" cy="9" r="2.5" fill="#0f766e"/><circle cx="15" cy="15" r="2.5" fill="#0f766e"/><circle cx="21" cy="21" r="2.5" fill="#0f766e"/></svg>',
  mondes: [
    { id: 'm1', nom: 'R, la boîte à outils', chap: 'Ce qu\'il faut savoir taper', c: '#0f766e',
      phare: 'Tout le R dont tu as besoin pour les tests : vecteurs, calculs, tableaux de données, fonctions et boucles. Tu écris et tu exécutes du vrai R.',
      niveaux: [['La console et les vecteurs', 'c(), <-, rep, length, sum, mean, var, sqrt'], ['Choisir dans un vecteur', 'x[i], x[-i], which, match, table, prop.table'],
        ['Les tableaux de données', 'matrix, data.frame, readRDS, str, diabete$D'], ['Écrire une fonction', 'function, return, if / else if, creationSabot'],
        ['Répéter sans recopier', 'for et break, sapply, apply, combn']] },
    { id: 'm2', nom: 'Les lois dans R', chap: 'd, p, q, r', c: '#0369a1',
      phare: 'Les quatre fonctions de chaque loi : densité, aire à gauche, quantile, tirage. C\'est avec elles qu\'on écrit un test à la main.',
      niveaux: [['La loi normale', 'dnorm, pnorm, qnorm'], ['Student, khi-deux, Fisher', 'qt, pchisq, qchisq, qf, degrés de liberté'],
        ['La loi binomiale', 'pbinom, compter des succès'], ['Simuler', 'set.seed, rnorm, sample, rbinom']] },
    { id: 'm3', nom: 'Probabilités', chap: 'Le blackjack', c: '#b45309',
      phare: 'Au blackjack, tu calcules des probabilités en comptant les cartes avec R. Les probabilités conditionnelles serviront aux réseaux bayésiens.',
      niveaux: [['Le sabot', 'probabilité par comptage, estimation par maximum de vraisemblance, sabot mélangé'], ['Avec ou sans remise', 'indépendance, probabilité conditionnelle'],
        ['Bayes et probabilités totales', 'retourner un conditionnement, découper les cas']] },
    { id: 'm4', nom: 'Le principe d\'un test', chap: 'Décider avec un risque', c: '#2554c7',
      phare: 'Décider entre deux hypothèses à partir d\'un échantillon, et mesurer le risque de se tromper. Chaque calcul est fait par R.',
      niveaux: [['Deux hypothèses, deux erreurs', 'H0, H1, α, β, puissance'], ['Le seuil, calculé par R', 'loi binomiale sous H0, boucle for et pbinom'],
        ['La puissance', 'β avec pbinom, effet de n, sapply'], ['La p-valeur', 'unilatéral, bilatéral, décider avec if'],
        ['L\'excès de sel', 'un test complet avec pnorm et qnorm']] },
    { id: 'm5', nom: 'Tester une moyenne', chap: 'Tests Z et de Student', c: '#be185d',
      phare: 'Le test le plus courant, écrit d\'abord à la main (statistique, quantile, p-valeur, décision), puis avec t.test, puis dans ta propre fonction.',
      niveaux: [['σ connu : le test Z à la main', 'statistique Z, qnorm, pnorm'], ['σ inconnu : le test de Student', 't_obs, qt, t.test, $p.value'],
        ['Unilatéral ou bilatéral', 'alternative = "less", "greater", "two.sided"'], ['Une fonction de test', 'test_variance_mu_connue : arguments, if / else if, liste renvoyée']] },
    { id: 'm6', nom: 'Variances et deux échantillons', chap: 'Khi-deux, Fisher, Student, Welch', c: '#9d174d',
      phare: 'Tester une variance, comparer deux variances, puis deux moyennes : quand R a une fonction toute faite, et quand il faut l\'écrire soi-même.',
      niveaux: [['Une variance, moyenne connue', 'Σ(x − μ)² / σ0², pchisq à n ddl, ta fonction'], ['Une variance, moyenne inconnue', '(n − 1)s² / σ0², n − 1 ddl, sigma.test'],
        ['Deux variances', 'F = s1² / s2², pf, var.test'], ['Deux moyennes', 't.test(x, y), var.equal, Welch'],
        ['Quel test, dans quel ordre ?', 'shapiro.test, puis var.test, puis t.test']] },
    { id: 'm7', nom: 'Puissance et taille d\'échantillon', chap: 'β, 1 − β, n', c: '#4d7c0f',
      phare: 'Calculer la probabilité qu\'un test détecte un vrai effet, puis le plus petit échantillon qui atteint une puissance donnée.',
      niveaux: [['La puissance d\'un test Z', 'qnorm, pnorm, β (excès de sel)'], ['Puissance des tests de variance', 'qchisq, pchisq, qf, pf'],
        ['Le plus petit n', 'vapply sur des n candidats, which(…)[1], pwr.t2n.test']] },
    { id: 'm8', nom: 'Tests d\'adéquation', chap: 'Khi-deux, Kolmogorov–Smirnov, Shapiro–Wilk', c: '#6d28d9',
      phare: 'Les données suivent-elles la loi qu\'on suppose ? Indispensable avant un test gaussien.',
      niveaux: [['Le khi-deux d\'adéquation', 'chisq.test(x, p), calcul à la main, qchisq'], ['Kolmogorov–Smirnov', 'ks.test, fonction de répartition, ecdf'],
        ['Shapiro–Wilk', 'shapiro.test, normalité avant un test gaussien']] },
    { id: 'm9', nom: 'Variables qualitatives', chap: 'Tableaux de contingence', c: '#15803d',
      phare: 'Deux variables qualitatives sont-elles liées ? Tableau de contingence, khi-deux, tests exacts : tout en R.',
      niveaux: [['Le tableau de contingence', 'matrix, rownames / colnames, $expected'], ['Le khi-deux d\'indépendance', 'chisq.test, ddl, conditions, $expected'],
        ['Yates et les résidus', 'correct = TRUE, $residuals, $stdres'], ['Les tests exacts', 'fisher.test, simulate.p.value, ta fonction indepTest']] },
    { id: 'm10', nom: 'Tests multiples', chap: 'Bonferroni, Dunn–Šidák, Holm', c: '#c2410c',
      phare: 'Faire beaucoup de tests sans multiplier les fausses découvertes : corriger les seuils ou les p-valeurs.',
      niveaux: [['Trop de tests', '1 − (1 − α)^m, FWER'], ['Bonferroni et Dunn–Šidák', 'α / m, 1 − (1 − α)^(1/m), simulation'],
        ['Holm et p.adjust', 'order, boucle et break, p.adjust']] },
    { id: 'm11', nom: 'Graphe de connaissance', chap: 'Du tableau de données au DAG', c: '#0e7490',
      phare: 'Construire, test après test, le graphe des dépendances entre les variables d\'un jeu de données, puis l\'orienter.',
      niveaux: [['Le graphe complet', 'readRDS, empty.graph, amat, matrice d\'adjacence'], ['Couper les arêtes', 'combn, apply, indepTest, p.adjust'],
        ['L\'indépendance conditionnelle', 'sous-tableaux, ci.test'], ['Orienter le graphe', 'connexions convergentes, arcs restants'],
        ['Les algorithmes de bnlearn', 'gs, hc, blacklist, whitelist']] },
    { id: 'm12', nom: 'Réseau bayésien', chap: 'Tables et inférence', c: '#7c3aed',
      phare: 'Un graphe et ses tables de probabilités : estimer les tables avec R, puis calculer une probabilité sachant une observation.',
      niveaux: [['Graphe et loi jointe', 'règle de la chaîne, factorisation'], ['Estimer les tables', 'bn.fit, prop.table(table(…))'],
        ['L\'inférence', 'compile, as.grain, setEvidence, querygrain'], ['D-séparation', 'chemins bloqués, observations'],
        ['Le maximum a posteriori', 'loi jointe a posteriori, MAP']] },
    { id: 'm13', nom: 'L\'examen', chap: 'Un énoncé, un script', c: '#1b2440',
      phare: 'Comme le jour J : un énoncé, tu choisis la méthode, tu écris le script complet dans R, tu lis la sortie et tu conclus.',
      niveaux: [['Quel test choisir ?', 'de l\'énoncé à la fonction R'], ['Un exercice gaussien', 'shapiro.test, var.test, t.test'],
        ['Un exercice sur un tableau', 'chisq.test, fisher.test, p.adjust'], ['Un réseau bayésien de bout en bout', 'bn.fit, querygrain'],
        ['Examen blanc', 'un sujet complet']] }
  ],
  decors: [
    /* 1 · console R */
    `<rect x="-44" y="-50" width="88" height="58" rx="8" fill="#1e293b" stroke="#0f766e" stroke-width="3"/><text x="-32" y="-26" font-size="15" font-weight="800" fill="#7dd3fc" font-family="ui-monospace,Menlo,monospace">&gt; R</text><path d="M-32 -12h44M-32 -2h30" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round"/>`,
    /* 2 · lois */
    `<path d="M-50 6C-26 4 -18 -52 0 -52S26 4 50 6Z" fill="#bae6fd" stroke="#0369a1" stroke-width="3"/><path d="M0 6V-52" stroke="#0369a1" stroke-width="2" stroke-dasharray="4 4"/><path d="M26 6C30 -4 34 -8 38 -6L50 6Z" fill="#0369a1"/>`,
    /* 3 · cartes */
    `<g transform="rotate(-14 -12 -14)"><rect x="-38" y="-52" width="40" height="58" rx="6" fill="#fff" stroke="#1b2440" stroke-width="2"/><text x="-27" y="-34" font-size="14" font-weight="800" fill="#1b2440">A</text><text x="-18" y="-12" text-anchor="middle" font-size="20" fill="#1b2440">♠</text></g><g transform="rotate(12 16 -14)"><rect x="-4" y="-52" width="40" height="58" rx="6" fill="#fff" stroke="#1b2440" stroke-width="2"/><text x="6" y="-34" font-size="14" font-weight="800" fill="#b42318">R</text><text x="16" y="-12" text-anchor="middle" font-size="20" fill="#b42318">♥</text></g>`,
    /* 4 · balance H0 / H1 */
    `<path d="M0 -52v54M-22 4h44" stroke="#1b2440" stroke-width="4" stroke-linecap="round"/><path d="M-40 -40h80" stroke="#2554c7" stroke-width="4" stroke-linecap="round" transform="rotate(-8)"/><path d="M-46 -32l-10 20h22z" fill="#bfd3ff" stroke="#2554c7" stroke-width="2.5" stroke-linejoin="round"/><path d="M38 -44l-10 20h22z" fill="#bfd3ff" stroke="#2554c7" stroke-width="2.5" stroke-linejoin="round"/><text x="-45" y="-2" text-anchor="middle" font-size="13" font-weight="800" fill="#1b2440">H0</text><text x="39" y="-14" text-anchor="middle" font-size="13" font-weight="800" fill="#1b2440">H1</text>`,
    /* 5 · courbe en cloche */
    `<path d="M-50 6C-26 4 -18 -52 0 -52S26 4 50 6Z" fill="#fbcfe8" stroke="#be185d" stroke-width="3"/><path d="M0 6V-52" stroke="#be185d" stroke-width="2" stroke-dasharray="4 4"/><path d="M26 6C30 -4 34 -8 38 -6L50 6Z" fill="#be185d"/>`,
    /* 6 · deux cloches */
    `<path d="M-54 6C-36 4 -30 -46 -16 -46S2 4 20 6Z" fill="#fbcfe8" stroke="#9d174d" stroke-width="3" opacity=".9"/><path d="M-20 6C-2 4 4 -52 18 -52S38 4 56 6Z" fill="none" stroke="#1b2440" stroke-width="3"/><path d="M-16 6V-46M18 6V-52" stroke="#9d174d" stroke-width="2" stroke-dasharray="4 4"/>`,
    /* 7 · puissance */
    `<path d="M-54 6C-34 4 -26 -50 -10 -50S12 4 30 6Z" fill="none" stroke="#1b2440" stroke-width="3"/><path d="M-30 6C-12 4 -4 -50 12 -50S34 4 54 6Z" fill="#d9f99d" stroke="#4d7c0f" stroke-width="3" opacity=".9"/><path d="M4 8V-56" stroke="#b42318" stroke-width="3"/><text x="30" y="-24" font-size="13" font-weight="800" fill="#4d7c0f">1−β</text>`,
    /* 8 · histogramme et loi */
    `<g fill="#c4b5fd" stroke="#6d28d9" stroke-width="2"><rect x="-44" y="-14" width="16" height="20"/><rect x="-26" y="-36" width="16" height="42"/><rect x="-8" y="-48" width="16" height="54"/><rect x="10" y="-30" width="16" height="36"/><rect x="28" y="-10" width="16" height="16"/></g><path d="M-50 4C-30 2 -22 -54 0 -54S30 2 50 4" fill="none" stroke="#1b2440" stroke-width="3"/>`,
    /* 9 · tableau de contingence */
    `<rect x="-42" y="-50" width="84" height="56" rx="6" fill="#fff" stroke="#15803d" stroke-width="3"/><path d="M-42 -31h84M-42 -12h84M-14 -50v56M14 -50v56" stroke="#15803d" stroke-width="2"/><rect x="-14" y="-31" width="28" height="19" fill="#bbf7d0"/>`,
    /* 10 · p-valeurs et seuil */
    `<g fill="#fed7aa" stroke="#c2410c" stroke-width="2"><rect x="-44" y="-46" width="11" height="52"/><rect x="-28" y="-20" width="11" height="26"/><rect x="-12" y="-38" width="11" height="44"/><rect x="4" y="-6" width="11" height="12"/><rect x="20" y="-30" width="11" height="36"/><rect x="36" y="-2" width="11" height="8"/></g><path d="M-50 -8h100" stroke="#b42318" stroke-width="3" stroke-dasharray="6 4"/>`,
    /* 11 · graphe */
    `<path d="M-30 -36L28 -40M-30 -36L0 2M28 -40L0 2M28 -40L40 -6" stroke="#0e7490" stroke-width="3"/><g fill="#fff" stroke="#0e7490" stroke-width="3"><circle cx="-30" cy="-36" r="10"/><circle cx="28" cy="-40" r="10"/><circle cx="0" cy="2" r="10"/><circle cx="40" cy="-6" r="8"/></g>`,
    /* 12 · réseau bayésien */
    `<g stroke="#7c3aed" stroke-width="3" fill="#7c3aed"><path d="M-26 -34L-6 -6"/><path d="M26 -34L6 -6"/><path d="M-10 -8l6 2-1-7z"/><path d="M10 -8l-6 2 1-7z"/></g><g fill="#fff" stroke="#7c3aed" stroke-width="3"><circle cx="-30" cy="-40" r="11"/><circle cx="30" cy="-40" r="11"/><circle cx="0" cy="4" r="11"/></g><text x="0" y="9" text-anchor="middle" font-size="12" font-weight="800" fill="#7c3aed">P</text>`,
    /* 13 · copie */
    `<rect x="-32" y="-54" width="64" height="62" rx="5" fill="#fff" stroke="#1b2440" stroke-width="3"/><path d="M-22 -40h44M-22 -30h44M-22 -20h30" stroke="#9aa6bd" stroke-width="3" stroke-linecap="round"/><path d="M-6 -6l8 8 18-20" fill="none" stroke="#157347" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`
  ]
});
