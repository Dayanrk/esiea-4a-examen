/* Monde 9 · Variables qualitatives — deux variables qualitatives sont-elles liées ? Tableau de contingence, khi-deux, tests exacts.
   Version 2 de la matière (Dayan, 2026-12-07) : le jeu se suffit à lui-même (aucun renvoi aux supports) et tout passe par R.
   Modèle suivi : m5-n2 (mondes/monde5.js) : écrans du cours où le code tourne, questions à menus, panneau « Ton script ».

   Source (lecture seule) : APD_S8_Association_variables_qualitatives (souris d'Essenberg : matrix, chisq.test, correct, $expected,
   $residuals, $stdres, barplot + abline, fisher.test, barnard.test du paquet Barnard, Fisher-Freeman-Halton simulé sur yeux ×
   cheveux, exercices : cas 1 rang × dispersion (exo1), cas 2 photographies (exo2), cas 3 laminoir (exo3), mosaicplot, vcd::assoc) ;
   sessionChapitre3.ipynb (fonction indepTest à trous, diabete, diabeteDoui, diabeteDnon). Faits repris de ancien/mondes/monde6.js
   et monde8.js, revérifiés.
   Code du jeu : uniquement les lignes des notebooks (Dayan, 2026-12-08), contrôlé par _r-verif.js --source ; tab_souris est
   défini dans une cellule brute de S8 (l'outil ne la lit pas) ; les deux lignes à trous de indepTest sont remplies par l'élève.
   Niveaux : m9-n1 (tableau de contingence, matrix + rownames / colnames, marges, c_ij = m_i. m_.j / n sans code, chi_souris$expected) ;
   m9-n2 (khi-deux d'indépendance : (I − 1)(J − 1) ddl, chisq.test, $expected, conditions n ≥ 50 et c_ij ≥ 5 ; cas 1 et 2) ;
   m9-n3 (Yates, correct =, $residuals, $stdres, barplot et ±2, mosaicplot, vcd::assoc ; cas 1) ;
   m9-n4 (fisher.test, barnard.test, Fisher-Freeman-Halton simulé avec set.seed, indepTest sur diabete, diabeteDoui, diabeteDnon).

   Nombres vérifiés avec Rscript 4.6.1 (scripts du scratchpad et sorties de _r-verif.js --detail) :
   souris 19 13 / 21 2, marges 32 / 23 et 40 / 15, n = 55 ; attendus 23,27 ; 8,727 ; 16,73 ; 6,273 ; X² sans Yates 6,8781
   (p = 0,008726), avec Yates 5,3625 (p = 0,02057) ; $residuals −0,886 ; 1,446 ; 1,045 ; −1,706 ; $stdres ±2,6226 ;
   fisher.test p = 0,01304 ; barnard.test (source) : score 2,62262, p = 0,0052676 (unilatéral), 0,00938447 (bilatéral).
   exo1 : marges 497 / 400 / 453 et 1200 / 150, n = 1350 ; attendus 441,78 ; 355,56 ; 402,67 ; 55,22 ; 44,44 ; 50,33 ;
   X-squared = 28.491, df = 2, p = 6,505e-07 ; qchisq(0,95 ; 2) = 5,991 ; $stdres 5,07 / −1,05 / −4,16 (et opposés).
   exo2 : attendus 117,5 / 13,5 / 9 ; X-squared = 0.66194, p = 0,7182. exo3 : X-squared = 130.31, p = 5,045e-29.
   yeux × cheveux (n = 120) : 6 attendus &lt; 5 ; set.seed(123) : fisher.test(simulate.p.value = TRUE, B = 500000) p = 0,000168 ;
   chisq.test(simulate.p.value = TRUE) p = 0,0004998 ; sans simulation, fisher.test s'arrête (FEXACT error 6).
   diabete : indepTest("S", "I", …) = 8,98304e-96 (tout), 0,9053318 (D = OUI), 0,1813274 (D = NON, Fisher).
   souris : 16 tableaux de mêmes marges (n11 de 17 à 32), P(observé) = 0,007385524 ; non-diabétiques S × I : 1 / 304 / 59 / 4611,
   attendu 3,678, fisher.test 0,1813274 (chisq.test 0,2382186) ; graine 1 : Fisher-Freeman-Halton simulé 0,000186 ;
   diabeteDoui : n = 5025, plus petit attendu 99,48.

   Erreurs des supports (le jeu donne directement le contenu juste, signalées dans le rapport) : cas 3, H1 écrite « indépendants »
   (lire « associés ») ; « data: exo41 » / « exo47 » au lieu de exo1 / exo2 ; Fisher-Freeman-Halton : 0,000194 dans le texte,
   0,000168 en sortie ; khi-deux simulé : 0,000500 dans le texte, 0,0009995 en sortie (la graine n'est pas refixée ; avec
   set.seed(123) juste avant, R donne 0,0004998) ; cas 4 vide ; légende de la mosaïque : « rouge = valeur
   absolue des résidus inférieure à 2 » (lire : résidu inférieur à −2) ; D(γ) : produit sur j = 1..h au lieu de 1..k (formule non reprise) ;
   « il existe un total de 8,061168 × 10^283 tableaux » : c'est le dénominateur de P(γ) pour le tableau observé (Π n_ij! × n!, vérifié
   dans R), pas le nombre de tableaux de mêmes marges (le jeu dit seulement « beaucoup trop de tableaux »).
   Progression (PROGRESSION-R.md) : vecteurs, résumés, indices, tables, fonctions, si, boucles, apply, lois, p-valeur, test : acquis.
   données (matrix, nrow, ncol, df[cond, ]) en rappel ; adéquation en rappel en m9-n1 puis acquise ; ordre des tests, Kolmogorov,
   Shapiro acquis ; contingence nouvelle en m9-n1 ; indépendance en m9-n2 ; Yates en m9-n3 ; tests exacts en m9-n4. */
(() => {
const { D, H } = JEU;
const VERT = '#15803d', ROUGE = '#b42318', BLEU = '#2554c7', GRIS = '#55607a', ENCRE = '#1b2440', VIOLET = '#7c3aed', ORANGE = '#c2410c';
const virg = (v, d = 3) => String(Math.round(v * 10 ** d) / 10 ** d).replace('.', ',');
const fait = (r, k) => r.i > k || (r.i === k && r.repondu);
function script(S, r) {
  const lignes = S.filter(([k]) => fait(r, k)).map(([, l]) => l);
  const neuves = S.filter(([k]) => r.i === k && r.repondu).length;
  return H.code(lignes, neuves ? lignes.length - 1 : -1);
}

/* ---------------- les tableaux (valeurs vérifiées dans R) ---------------- */
const SOURIS = { lignes: ['Contrôle', 'Traitement'], cols: ['Présente', 'Absente'], tl: 'Groupe', tc: 'Tumeur', val: [[19, 13], [21, 2]],
  att: [[23.27273, 8.727273], [16.72727, 6.272727]], ml: [32, 23], mc: [40, 15], n: 55 };
const EXO1 = { lignes: ['Court', 'Moyen', 'Long'], cols: ['Faible', 'Importante'], tl: 'Rang', tc: 'Dispersion', val: [[470, 27], [350, 50], [380, 73]],
  att: [[441.7778, 55.22222], [355.5556, 44.44444], [402.6667, 50.33333]], ml: [497, 400, 453], mc: [1200, 150], n: 1350,
  stdres: [[5.07, -5.07], [-1.05, 1.05], [-4.16, 4.16]], resid: [[1.343, -3.798], [-0.295, 0.833], [-1.130, 3.195]] };
const EXO2 = { lignes: ['A', 'B'], cols: ['S', 'SUE', 'SE'], tl: 'Procédé', tc: 'Catégorie', val: [[115, 15, 10], [120, 12, 8]],
  att: [[117.5, 13.5, 9], [117.5, 13.5, 9]], ml: [140, 140], mc: [235, 27, 18], n: 280 };
const EXO3 = { lignes: ['A', 'B'], cols: ['Satisfaisant', 'Médiocre', 'Défectueux'], tl: 'Type', tc: 'Catégorie', val: [[870, 98, 73], [122, 86, 10]],
  att: [[820.2319, 152.1398, 68.62828], [171.7681, 31.86021, 14.37172]], ml: [1041, 218], mc: [992, 184, 83], n: 1259,
  stdres: [[9.07, -11.42, 1.31], [-9.07, 11.42, -1.31]] };
const YC = { lignes: ['Marron', 'Noisette', 'Vert', 'Bleu'], cols: ['Brun', 'Châtain', 'Roux', 'Blond'], tl: 'Yeux', tc: 'Cheveux',
  val: [[14, 24, 5, 1], [3, 11, 3, 2], [1, 6, 3, 3], [4, 17, 4, 19]],
  att: [[8.07, 21.27, 5.5, 9.17], [3.48, 9.18, 2.38, 3.96], [2.38, 6.28, 1.62, 2.71], [8.07, 21.27, 5.5, 9.17]], ml: [44, 19, 13, 44], mc: [22, 58, 15, 25], n: 120 };

/* le code des tableaux, tel quel (S8 ; tab_souris est dans une cellule « raw » du notebook) */
const R_SOURIS = 'tab_souris <- matrix(c(19, 13,\n                       21,  2),\n                     nrow = 2, byrow = TRUE,\n                     dimnames = list(\n'
  + '                       Groupe = c("Contrôle", "Traitement"),\n                       Tumeur = c("Présente", "Absente")\n                     ))';
const R_EXO1 = 'exo1 <- matrix(c(470,350,380,27,50,73),nrow=3)\nrownames(exo1) <- c("Court","Moyen","Long")\ncolnames(exo1) <- c("Faible","Importante")';
const R_EXO2 = 'exo2 <- matrix(c(115,120,15,12,10,8),nrow=2)\nrownames(exo2) <- c("A","B")\ncolnames(exo2) <- c("S","SUE","SE")';
const R_YC = 'tab_yeux_cheveux <- matrix(\n  c(14,24,5,1,\n     3,11,3,2,\n     1,6,3,3,\n     4,17,4,19),\n  nrow = 4, byrow = TRUE,\n  dimnames = list(\n'
  + '    Yeux = c("Marron", "Noisette", "Vert", "Bleu"),\n    Cheveux = c("Brun", "Châtain", "Roux", "Blond")\n  )\n)';
const R_DIAB = 'diabete <- readRDS(\'./Diabete_dataset.rds\')\ndiabeteDoui <- diabete[diabete$D == "OUI",]\ndiabeteDnon <- diabete[diabete$D == "NON",]';

/* ---------------- dessin d'un tableau de contingence ----------------
   o : x, y, cw (largeur d'une case), ch (hauteur), marges, att (afficher les attendus sous les observés), seulAtt,
       focus [i, j], k (cases cliquables data-k="cij"), coul(i, j) → couleur de fond, titre, montre(i, j) → afficher la case */
function tableau(T, o = {}) {
  const I = T.lignes.length, J = T.cols.length, cw = o.cw || 120, ch = o.ch || (o.att ? 62 : 48), lw = o.lw || 130;
  const x0 = o.x ?? (450 - (lw + J * cw + (o.marges ? cw : 0)) / 2), y0 = o.y ?? 70;
  let s = '';
  if (o.titre) s += D.txt(x0 + (lw + J * cw + (o.marges ? cw : 0)) / 2, y0 - 36, o.titre, `font-size="16" font-weight="800" fill="${ENCRE}"`);
  s += D.txt(x0 + lw / 2, y0 - 8, `${T.tl} \\ ${T.tc}`, `font-size="13" font-weight="700" fill="${GRIS}"`);
  T.cols.forEach((c, j) => { s += D.txt(x0 + lw + j * cw + cw / 2, y0 - 8, c, `font-size="15" font-weight="800" fill="${ENCRE}"`); });
  if (o.marges) s += D.txt(x0 + lw + J * cw + cw / 2, y0 - 8, 'Total', `font-size="15" font-weight="800" fill="${GRIS}"`);
  T.lignes.forEach((l, i) => {
    const y = y0 + i * ch;
    s += D.txt(x0 + lw - 12, y + ch / 2 + 6, l, `font-size="15" font-weight="800" fill="${ENCRE}" text-anchor="end"`);
    T.cols.forEach((c, j) => {
      const x = x0 + lw + j * cw, foc = o.focus && o.focus[0] === i && o.focus[1] === j, vis = !o.montre || o.montre(i, j);
      const fond = o.coul ? o.coul(i, j) : (foc ? '#fef3c7' : '#fff');
      s += `<g ${o.k ? `data-k="c${i + 1}${j + 1}" style="cursor:pointer"` : ''}><rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="${fond}" stroke="${foc ? ORANGE : '#94a3b8'}" stroke-width="${foc ? 4 : 1.5}"/>`;
      if (vis && !o.seulAtt) s += D.txt(x + cw / 2, y + (o.att ? 27 : ch / 2 + 7), String(T.val[i][j]), `font-size="${o.att ? 19 : 20}" font-weight="800" fill="${ENCRE}"`);
      if (vis && (o.att || o.seulAtt) && T.att) s += D.txt(x + cw / 2, y + (o.seulAtt ? ch / 2 + 7 : 50), virg(T.att[i][j], 2), `font-size="${o.seulAtt ? 19 : 15}" font-weight="800" fill="${VERT}"`);
      s += '</g>';
    });
    if (o.marges) s += `<rect x="${x0 + lw + J * cw}" y="${y}" width="${cw}" height="${ch}" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.5"/>` + D.txt(x0 + lw + J * cw + cw / 2, y + ch / 2 + 7, String(T.ml[i]), `font-size="18" font-weight="800" fill="${BLEU}"`);
  });
  if (o.marges) {
    const y = y0 + I * ch;
    s += D.txt(x0 + lw - 12, y + ch / 2 + 6, 'Total', `font-size="15" font-weight="800" fill="${GRIS}" text-anchor="end"`);
    T.cols.forEach((c, j) => { s += `<rect x="${x0 + lw + j * cw}" y="${y}" width="${cw}" height="${ch}" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.5"/>` + D.txt(x0 + lw + j * cw + cw / 2, y + ch / 2 + 7, String(T.mc[j]), `font-size="18" font-weight="800" fill="${BLEU}"`); });
    s += `<rect x="${x0 + lw + J * cw}" y="${y}" width="${cw}" height="${ch}" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/>` + D.txt(x0 + lw + J * cw + cw / 2, y + ch / 2 + 7, `n = ${T.n}`, `font-size="17" font-weight="800" fill="${ENCRE}"`);
  }
  return s;
}
async function montreTableau(S, T, o = {}) {
  const g = S.dessine(`<g>${tableau(T, o)}${o.legende ? D.txt(450, 372, o.legende, `font-size="14" font-weight="700" fill="${GRIS}"`) : ''}</g>`);
  if (o.anim) await S.apparait(g, 500);
  return g;
}

/* la loi du khi-deux sous H0 (ddl 1 ou 2), la statistique (flèche si elle sort du dessin), la p-valeur */
async function khi2(S, o = {}) {
  const ddl = o.ddl || 1, a = o.a || 12;
  const R = APD.repere({ x: 60, y: 40, w: 780, h: 250, de: 0, a, ymax: 0.5, grad: Array.from({ length: a / 2 + 1 }, (_, i) => i * 2), titre: `valeurs de X² si H₀ est vraie (khi-deux à ${ddl} ddl)` });
  const f = v => APD.loi.dchisq(Math.max(v, 0.04), ddl);
  let h = R.svg;
  if (o.crit != null) h += R.aire(f, o.crit, a, { couleur: ROUGE, opacite: 0.45 }) + R.marque(o.crit, { label: `valeur critique ${virg(o.crit, 2)}`, couleur: ROUGE, haut: 170 });
  h += R.courbe(f, { couleur: VERT, ep: 3.5, de: 0.04 });
  if (o.x2 != null) {
    if (o.x2 <= a) h += `<path d="M${R.X(o.x2)} ${R.base}V${R.base - 220}" stroke="${ENCRE}" stroke-width="3.5"/>` + D.txt(R.X(o.x2) + 10, R.base - 226, `X² = ${virg(o.x2, 3)}`, `font-size="17" font-weight="800" fill="${ENCRE}" text-anchor="start"`);
    else h += D.fleche(R.X(a - 2.2), R.base - 150, R.X(a) + 20, R.base - 150, { couleur: ENCRE, ep: 3.5 }) + D.txt(R.X(a - 2.2), R.base - 162, `X² = ${virg(o.x2, 2)} (loin à droite)`, `font-size="17" font-weight="800" fill="${ENCRE}"`);
  }
  if (o.p != null) h += D.txt(R.X(a * 0.62), R.base - 90, `p = ${o.ptxt || virg(o.p, 4)}`, `font-size="18" font-weight="800" fill="${VIOLET}"`);
  const g = S.dessine(`<g>${h}</g>`);
  if (o.anim) await S.apparait(g, 400);
}

/* console R dessinée, une ligne surlignée */
function console9(S, lignes, ligne, taille = 15) {
  S.dessine(APD.console({ x: 40, y: 16, w: 820, lignes, titre: 'Console R', taille }));
  if (ligne != null) [].concat(ligne).forEach(l => S.dessine(`<rect x="52" y="${16 + 50 + l * 21 - 16}" width="796" height="22" rx="6" fill="#facc15" opacity=".35"/>`));
}

/* ====================================================================================================
   Niveau 1 · Le tableau de contingence (S8 : introduction, notations m_ij, marges, c_ij ; exo1 du cas 1)
   ==================================================================================================== */
const PRELUDE1 = R_SOURIS + '\n' + R_EXO1;
/* les proportions de tumeurs dans chaque groupe, observées ou sous indépendance */
function proportions(S, indep) {
  const base = 320, H0 = 230, xs = [300, 600], w = 130;
  let s = `<path d="M180 ${base}H720" stroke="${GRIS}" stroke-width="2"/>`;
  const p = indep ? [40 / 55, 40 / 55] : [19 / 32, 21 / 23], txt = indep ? ['72,7 %', '72,7 %'] : ['19/32 = 59,4 %', '21/23 = 91,3 %'];
  xs.forEach((x, i) => {
    const hP = p[i] * H0;
    s += `<rect x="${x - w / 2}" y="${base - H0}" width="${w}" height="${H0}" fill="#e2e8f0" stroke="#94a3b8"/>`
      + `<rect x="${x - w / 2}" y="${base - hP}" width="${w}" height="${hP}" fill="${indep ? '#bbf7d0' : '#fecaca'}" stroke="${indep ? VERT : ROUGE}" stroke-width="2"/>`
      + D.txt(x, base - hP + 26, txt[i], `font-size="16" font-weight="800" fill="${indep ? VERT : ROUGE}"`)
      + D.txt(x, base + 26, SOURIS.lignes[i], `font-size="16" font-weight="800" fill="${ENCRE}"`);
  });
  s += `<path d="M180 ${base - 40 / 55 * H0}H720" stroke="${VERT}" stroke-width="2.5" stroke-dasharray="8 6"/>`
    + D.txt(725, base - 40 / 55 * H0 + 5, 'tous : 40/55', `font-size="14" font-weight="800" fill="${VERT}" text-anchor="start"`)
    + D.txt(450, 52, indep ? 'Sous indépendance : la même proportion de tumeurs dans les deux groupes' : 'Observé : proportion de souris avec une tumeur', `font-size="16" font-weight="800" fill="${ENCRE}"`);
  S.dessine(`<g>${s}</g>`);
}
/* l'ordre de remplissage de matrix : par ligne (byrow = TRUE) ou par colonne */
function remplissage(S, parLigne) {
  const x0 = 330, y0 = 110, c = 120, h = 70;
  const v = parLigne ? [[19, 13], [21, 2]] : [[19, 21], [13, 2]], ordre = parLigne ? [[0, 0], [0, 1], [1, 0], [1, 1]] : [[0, 0], [1, 0], [0, 1], [1, 1]];
  let s = D.txt(450, 60, `c(19, 13, 21, 2) rangé ${parLigne ? 'ligne par ligne (byrow = TRUE)' : 'colonne par colonne (par défaut)'}`, `font-size="16" font-weight="800" fill="${ENCRE}"`);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) s += `<rect x="${x0 + j * c}" y="${y0 + i * h}" width="${c}" height="${h}" fill="#fff" stroke="#94a3b8" stroke-width="1.5"/>` + D.txt(x0 + j * c + c / 2, y0 + i * h + h / 2 + 8, String(v[i][j]), `font-size="22" font-weight="800" fill="${ENCRE}"`);
  for (let k = 0; k < 3; k++) { const [i1, j1] = ordre[k], [i2, j2] = ordre[k + 1];
    s += D.fleche(x0 + j1 * c + c / 2 + 18, y0 + i1 * h + h / 2 - 14, x0 + j2 * c + c / 2 - 18, y0 + i2 * h + h / 2 - 14, { couleur: ORANGE, ep: 2.5, pointille: true }); }
  s += D.txt(450, 300, parLigne ? 'Juste : c\'est le tableau des souris.' : 'Faux pour les souris : 13 et 21 ont changé de place.', `font-size="16" font-weight="800" fill="${parLigne ? VERT : ROUGE}"`);
  S.dessine(`<g>${s}</g>`);
}

const SCRIPT1 = [
  [2, '# Exemple souris, exposition et tumeur'], [2, 'tab_souris <- matrix(c(19, 13, 21, 2), nrow = 2, byrow = TRUE,'], [2, '                     dimnames = list(Groupe = …, Tumeur = …))'],
  [2, 'exo1 <- matrix(c(470,350,380,27,50,73),nrow=3)'], [2, 'rownames(exo1) <- c("Court","Moyen","Long")'], [2, 'colnames(exo1) <- c("Faible","Importante")'],
  [3, 'sum(exo1)'],
  [5, '# Effectifs attendus sous indépendance'], [5, 'chisq.test(exo1)$expected']
];
function panneau1(r) {
  const nb = [H.champ('souris', '55 : 2 groupes × tumeur oui / non')];
  if (fait(r, 3)) nb.push(H.champ('exo1', 'n = 1350 ; lignes 497 / 400 / 453, colonnes 1200 / 150', r.i === 3 ? 'new' : ''));
  if (fait(r, 4)) nb.push(H.champ('attendu Traitement / Absente', '6,273', r.i === 4 ? 'new' : ''));
  if (fait(r, 5)) nb.push(H.champ('attendus d\'exo1', '441,78 · 355,56 · 402,67 · 55,22 · 44,44 · 50,33', r.i === 5 ? 'new' : ''));
  return script(SCRIPT1, r) + H.env('data', 'La question', 'Le groupe et la présence d\'une tumeur sont-ils liés ?', nb.join(''));
}

JEU.niveau('m9-n1', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE1 },
  description: 'Le tableau de contingence des 55 souris (groupe × tumeur), ses marges, puis le tableau qu\'on attendrait si les deux variables étaient indépendantes',
  astuce: 'Noir : ce qu\'on a observé ; bleu : les totaux (marges) ; vert : ce qu\'on attendrait sous indépendance. Choisis le code dans les menus : il tourne pour de vrai.',
  panneau: panneau1,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `En 1952, on a exposé des souris à la fumée de cigarette (groupe <b>Traitement</b>) ou non (groupe <b>Contrôle</b>), puis compté celles qui ont développé une tumeur au poumon.
        <p>Question : existe-t-il une <b>association</b> entre l'exposition à la fumée et l'apparition d'une tumeur ?</p>
        <p>Les deux variables, Groupe et Tumeur, sont <b>qualitatives</b> : leurs valeurs sont des modalités (Contrôle / Traitement, Présente / Absente), pas des nombres.</p>
        <p>Ta mission dans ce niveau : ranger ce tableau dans R, comprendre ses totaux, puis le tableau qu'on <b>attendrait</b> si les deux variables étaient indépendantes. Le test lui-même viendra au niveau suivant.</p>`,
      scene: (S, r) => montreTableau(S, SOURIS, { anim: r.anim, titre: '55 souris' }) },

    { titre: 'Le tableau de contingence',
      cours: [
        { texte: '<p>Avec deux variables qualitatives, <b>les moyennes et les variances n\'existent plus</b> : on ne fait pas la moyenne de « Présente ». Le coefficient de corrélation linéaire non plus.</p>'
            + '<p>Il ne reste qu\'une chose : la <b>loi conjointe</b> du couple, c\'est-à-dire le nombre d\'individus pour chaque combinaison de modalités. Ce tableau s\'appelle le <b>tableau de contingence</b> (en anglais <i>contingency table</i>).</p>'
            + '<p>On note m<sub>i,j</sub> l\'effectif de la ligne i et de la colonne j.</p>',
          faire: 'Clique les quatre cases.', action: { clic: ['c11', 'c12', 'c21', 'c22'] },
          apres: '<p>m<sub>1,1</sub> = 19 souris Contrôle avec tumeur, m<sub>1,2</sub> = 13 sans ; m<sub>2,1</sub> = 21 souris Traitement avec tumeur, m<sub>2,2</sub> = 2 sans.</p>',
          scene: (S, c) => { const d = c.dernier ? [+c.dernier[1] - 1, +c.dernier[2] - 1] : null; return montreTableau(S, SOURIS, { k: true, focus: d, legende: d ? `m${'₁₂'[d[0]]},${'₁₂'[d[1]]} = ${SOURIS.val[d[0]][d[1]]} souris ${SOURIS.lignes[d[0]]}, tumeur ${SOURIS.cols[d[1]].toLowerCase()}` : 'Clique une case' }); } }
      ],
      q: { p: 'Avec deux variables qualitatives, que peut-on encore étudier ?', colonne: true, o: [
        ['Leur loi conjointe : les effectifs de chaque combinaison de modalités, rangés dans un tableau de contingence.', true, 'C\'est la seule information qui reste ; toute la suite du monde part de ce tableau.'],
        ['La moyenne et la variance de la variable Tumeur.', false, 'Tumeur vaut « Présente » ou « Absente » : pas de moyenne ni de variance.'],
        ['Le coefficient de corrélation linéaire entre Groupe et Tumeur.', false, 'Il suppose des variables quantitatives : il n\'a plus de sens ici.']] },
      scene: (S) => montreTableau(S, SOURIS, {}) },

    { titre: 'Le tableau dans R : matrix',
      cours: [
        { texte: '<p>Un tableau de contingence se range dans une matrice : <code>matrix(valeurs, nrow = …)</code>. Par défaut, R remplit <b>colonne par colonne</b> ; avec <code>byrow = TRUE</code>, ligne par ligne. Pour nommer les lignes et les colonnes, <code>dimnames</code> reçoit une <b>liste</b> : un vecteur de noms par dimension, chacun avec le nom de sa variable.</p>',
          faire: 'Exécute, puis passe byrow à FALSE et relance.', action: { r: R_SOURIS.replace('byrow = TRUE', 'byrow = ___') + '\ntab_souris', choix: [['TRUE', 'FALSE']], valeurs: ['tab_souris[1, 2]'] },
          apres: '<p>On a écrit les nombres ligne par ligne (19, 13 puis 21, 2) : il faut <code>byrow = TRUE</code>. Sans, 13 et 21 changent de place. C\'est <code>tab_souris</code>, qui servira tout le monde.</p>',
          scene: (S, c) => c.fait ? remplissage(S, (c.R['tab_souris[1, 2]'] ?? 13) === 13) : montreTableau(S, SOURIS, { titre: 'tab_souris' }) },
        { texte: '<p>Autre façon de nommer : créer la matrice, puis lui donner ses noms de lignes avec <code>rownames</code> et de colonnes avec <code>colnames</code>. Voici le tableau d\'un industriel : le <b>rang</b> et la <b>dispersion</b> du calibre de 1350 pièces métalliques.</p>',
          faire: 'Exécute.', action: { r: R_EXO1 + '\nexo1', lignes: 4 },
          apres: '<p>Les six nombres arrivent colonne par colonne (Faible : 470, 350, 380 ; Importante : 27, 50, 73) : pas besoin de byrow.</p>',
          scene: (S) => montreTableau(S, EXO1, { titre: 'exo1 : rang × dispersion' }) }
      ],
      q: { p: 'Range à nouveau le tableau de l\'industriel : 3 rangs (Court, Moyen, Long) en lignes, 2 dispersions (Faible, Importante) en colonnes.', r: {
        depart: 'exo1 <- matrix(c(470,350,380,27,50,73),nrow=___)\nrownames(exo1) <- ___\ncolnames(exo1) <- ___\nexo1',
        choix: [
          ['3', ['2', 'Il y a 3 lignes (Court, Moyen, Long) : avec nrow = 2, R fait 2 lignes de 3 et refuse ensuite les 3 noms de lignes (« length of \'dimnames\' [1] not equal to array extent »).'], ['6', 'nrow est le nombre de LIGNES (3), pas le nombre de cases : R refuse ensuite les 3 noms de lignes.']],
          ['c("Court","Moyen","Long")', ['c("Faible","Importante")', 'Les lignes sont les rangs : 2 noms pour 3 lignes, R refuse (« length of \'dimnames\' [1] not equal to array extent »).']],
          ['c("Faible","Importante")', ['c("Court","Moyen","Long")', 'Les colonnes sont les dispersions : 3 noms pour 2 colonnes, R refuse (« length of \'dimnames\' [2] … »).']]
        ],
        indices: ['Combien de modalités pour le rang ? Ce sont les lignes.', 'rownames : les noms des lignes ; colnames : ceux des colonnes.'],
        valeurs: ['exo1[1, 2]'],
        ex: 'exo1 : 470, 350, 380 dans la colonne Faible, 27, 50, 73 dans Importante.' } },
      scene: (S) => montreTableau(S, EXO1, { titre: 'exo1 : rang × dispersion' }) },

    { titre: 'Les marges',
      cours: [
        { texte: '<p>Les totaux du tableau s\'appellent les <b>marges</b> :</p>'
            + H.table(['Notation', 'Sens'], [['m<sub>i,•</sub>', 'total de la ligne i (somme sur j)'], ['m<sub>•,j</sub>', 'total de la colonne j (somme sur i)'], ['n = m<sub>•,•</sub>', 'effectif total']])
            + '<p>En R, <code>sum</code> sur le tableau donne l\'effectif total n.</p>',
          faire: 'Affiche les marges des souris.', action: { bouton: 'Afficher les marges' },
          apres: '<p>32 souris Contrôle, 23 Traitement ; 40 tumeurs, 15 sans ; n = 55.</p>',
          scene: (S, c) => montreTableau(S, SOURIS, { marges: c.fait }) }
      ],
      q: { p: 'Combien de pièces l\'industriel a-t-il examinées ? Complète.', r: {
        depart: '___(exo1)',
        choix: [['sum', ['length', 'length compte les cases (6), pas les pièces.'], ['nrow', 'nrow compte les lignes (3), pas les pièces.']]],
        indices: ['n est la somme de toutes les cases.', 'sum additionne.'],
        valeurs: ['sum(exo1)'],
        ex: 'n = 1350 pièces. Marges : lignes 497, 400, 453 ; colonnes 1200 et 150.' } },
      scene: (S, r) => montreTableau(S, EXO1, { marges: r.repondu, titre: 'exo1' }) },

    { titre: 'L\'effectif attendu sous indépendance',
      cours: [
        { texte: '<p>Si Groupe et Tumeur étaient <b>indépendants</b>, être exposé ne changerait rien : la proportion de tumeurs serait la même dans les deux groupes.</p>',
          faire: 'Compare.', action: { bascule: ['Observé', 'Sous indépendance'] },
          apres: ['<p>Observé : 59,4 % de tumeurs chez les Contrôle, 91,3 % chez les Traitement.</p>',
            '<p>Sous indépendance : 40 tumeurs sur 55 souris, soit 72,7 %, dans <b>chaque</b> groupe. Les 32 souris Contrôle auraient donc 32 × 40/55 tumeurs.</p>'],
          scene: (S, c) => proportions(S, c.choix === 1) },
        { texte: '<p>D\'où l\'<b>effectif attendu</b> (ou théorique) de la case (i, j), à marges fixées :</p>'
            + APD.f(`c<sub>i,j</sub> = ${APD.frac('m<sub>i,•</sub> × m<sub>•,j</sub>', 'n')}`),
          faire: 'Exécute : R calcule tous les effectifs attendus (le morceau $expected du test du khi-deux, qu\'on verra au niveau suivant).', action: { r: 'chi_souris <- chisq.test(tab_souris, correct = FALSE)\nchi_souris$expected', lignes: 2 },
          apres: '<p>Case Contrôle / Présente : 32 × 40 / 55 = 23,27 tumeurs attendues ; on en a observé 19. Les autres : 8,73 ; 16,73 ; 6,27.</p>',
          scene: (S, c) => montreTableau(S, SOURIS, { marges: true, focus: [0, 0], legende: c.fait ? 'case Contrôle / Présente : 19 observées, 23,27 attendues' : '' }) }
      ],
      q: { p: 'Calcule à la main l\'effectif attendu de la case <b>Traitement / Absente</b> (marges : ligne 23, colonne 15, n = 55).', colonne: true, o: [
        ['23 × 15 / 55 = 6,27', true, 'Total de sa ligne × total de sa colonne, divisé par n : 6,27 souris attendues ; on en a observé 2.'],
        ['2 × 15 / 55 = 0,55', false, '2 est l\'effectif OBSERVÉ de la case : l\'attendu se calcule avec les marges.'],
        ['23 × 15 / 2 = 172,5', false, 'On divise par l\'effectif total n = 55 : 172,5 dépasse le nombre de souris.']] },
      scene: (S, r) => montreTableau(S, SOURIS, { marges: true, focus: [1, 1], legende: r.repondu ? 'case Traitement / Absente : 2 observées, 6,27 attendues' : '' }) },

    { titre: 'Tout le tableau attendu : $expected',
      cours: [
        { texte: '<p>Le tableau attendu garde les mêmes marges que l\'observé : seules les cases changent. Pour un tableau quelconque, R le donne avec <code>chisq.test(tableau)$expected</code>.</p>',
          faire: 'Exécute.', action: { r: 'chi_souris <- chisq.test(tab_souris, correct = FALSE)\nchi_souris$expected', lignes: 2 },
          apres: '<p>23,27 et 8,73 ; 16,73 et 6,27 : totaux 32, 23, 40 et 15, comme l\'observé.</p>',
          scene: (S, c) => montreTableau(S, SOURIS, { att: c.fait, marges: true, legende: c.fait ? 'noir : observé · vert : attendu sous indépendance' : '' }) }
      ],
      q: { p: 'Affiche le tableau des effectifs attendus de l\'industriel (<code>exo1</code>).', r: {
        depart: 'chisq.test(___)$___',
        choix: [
          ['exo1', ['exo2', 'exo2 est un autre tableau (des photographies), pas celui de l\'industriel.']],
          ['expected', ['observed', '$observed redonne le tableau observé, exo1 lui-même.'], ['residuals', '$residuals contient des écarts (les résidus), pas les effectifs attendus.']]
        ],
        indices: ['chisq.test reçoit le tableau observé.', 'Attendu se dit expected en anglais.'],
        valeurs: ['chisq.test(exo1)$expected[1, 1]'],
        ex: '441,78 ; 355,56 ; 402,67 (Faible) et 55,22 ; 44,44 ; 50,33 (Importante).' } },
      scene: (S, r) => montreTableau(S, EXO1, { att: r.repondu, titre: 'exo1', legende: r.repondu ? 'noir : observé · vert : attendu sous indépendance' : '' }) },

    { titre: 'Observé contre attendu',
      cours: [
        { texte: '<p>La méthode : comparer le tableau <b>observé</b> au tableau <b>attendu sous indépendance</b>. S\'ils étaient identiques, les variables seraient indépendantes ; s\'ils diffèrent, elles ne le sont pas.</p>'
            + '<p>Mais en pratique, même avec des variables vraiment indépendantes, on n\'observe presque jamais exactement l\'attendu, pour deux raisons : on observe un <b>échantillon</b>, pas toute la population ; et il y a des <b>erreurs de mesure</b>.</p>',
          faire: 'Compare les deux tableaux.', action: { bascule: ['Observé', 'Attendu'] },
          apres: ['<p>Observé : 19 et 13, 21 et 2.</p>', '<p>Attendu : 23,27 et 8,73, 16,73 et 6,27. Mêmes totaux, cases différentes.</p>'],
          scene: (S, c) => montreTableau(S, SOURIS, { marges: true, seulAtt: c.choix === 1, titre: c.choix === 1 ? 'Attendu sous indépendance' : 'Observé' }) }
      ],
      q: { p: 'Chez les souris exposées, 21 tumeurs observées pour 16,73 attendues. Que peut-on conclure à ce stade ?', colonne: true, o: [
        ['Rien encore : même sous indépendance, l\'échantillonnage crée des écarts. Il faut un test pour savoir si celui-ci est trop grand.', true, 'C\'est le rôle du test du khi-deux d\'indépendance, au niveau suivant.'],
        ['Les deux variables sont liées, puisque 21 est différent de 16,73.', false, 'Un écart existe presque toujours, même entre variables indépendantes : seul un test dit s\'il est significatif.'],
        ['Les deux variables sont indépendantes, puisque les totaux sont les mêmes.', false, 'Les marges sont égales par construction : c\'est l\'intérieur du tableau qui compte.']] },
      scene: (S) => montreTableau(S, SOURIS, { att: true, legende: 'noir : observé · vert : attendu sous indépendance' }) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais ranger un tableau de contingence dans R et obtenir le tableau attendu sous indépendance.'
        + H.cle('<code>matrix(c(…), nrow = …, byrow = TRUE, dimnames = list(X = c(…), Y = c(…)))</code> (byrow = TRUE si les nombres sont donnés ligne par ligne), '
          + 'ou <code>rownames(exo1) &lt;- …</code> et <code>colnames(exo1) &lt;- …</code> ; n = <code>sum(exo1)</code> ; '
          + 'effectif attendu c<sub>i,j</sub> = m<sub>i,•</sub> × m<sub>•,j</sub> / n, toutes les cases avec <code>chisq.test(exo1)$expected</code>. '
          + 'Observé ≠ attendu ne suffit pas : il faut un test.'),
      scene: (S) => montreTableau(S, SOURIS, { att: true, marges: true }) }
  ]
});

/* ====================================================================================================
   Niveau 2 · Le khi-deux d'indépendance (S8 : statistique, (I − 1)(J − 1) ddl, conditions ; cas 1 exo1, cas 2 exo2)
   ==================================================================================================== */
const PRELUDE2 = [R_SOURIS, R_EXO1, R_EXO2, R_YC].join('\n');
const V2 = { X2: 28.49105, p: 6.504991e-07, crit: 5.991465, p2: 0.7182272, X22: 0.66194 };
const SORTIE_EXO1 = ['> chisq.test(exo1)', '', '        Pearson\'s Chi-squared test', '', 'data:  exo1', 'X-squared = 28.491, df = 2, p-value = 6.505e-07'];
const choixTab = v => v === 1 ? SOURIS : v === 9 ? YC : v === 2 ? EXO2 : EXO1;

const SCRIPT2 = [
  [-1, '# Le tableau (déjà rangé)'], [-1, 'exo1 <- matrix(c(470,350,380,27,50,73),nrow=3)'],
  [1, '# Test du khi-deux d\'indépendance'], [1, 'chi_souris <- chisq.test(tab_souris, correct = FALSE)'], [1, 'chi_souris'],
  [3, 'chisq.test(exo1)'], [3, 'chisq.test(exo1)$p.value'], [3, 'chisq.test(exo1)$p.value <= .05'],
  [4, '# Les conditions'], [4, 'sum(exo1)'], [4, 'all(chisq.test(exo1)$expected >= 5)'],
  [5, 'chisq.test(exo2)']
];
function panneau2(r) {
  const nb = [H.champ('exo1', '3 rangs × 2 dispersions, n = 1350')];
  if (fait(r, 1)) nb.push(H.champ('exo1 : ddl', '(3 − 1)(2 − 1) = 2', r.i === 1 ? 'new' : ''));
  if (fait(r, 2)) nb.push(H.champ('X-squared, p-value', '28,49 ; 6,5e-07 : rejet de H₀', r.i === 2 ? 'new' : ''));
  if (fait(r, 3)) nb.push(H.champ('p.value &lt;= .05', 'TRUE', r.i === 3 ? 'new' : ''));
  if (fait(r, 4)) nb.push(H.champ('conditions', 'n ≥ 50 et attendus ≥ 5 : TRUE', r.i === 4 ? 'new' : ''));
  return script(SCRIPT2, r) + H.env('data', 'Le test', 'H₀ : rang et dispersion indépendants · H₁ : ils sont associés · α = 5 %', nb.join(''));
}

JEU.niveau('m9-n2', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE2 },
  description: 'Le tableau rang × dispersion de l\'industriel, puis la loi du khi-deux à 2 degrés de liberté sous H0, avec la statistique observée loin à droite',
  astuce: 'Noir : observé ; vert : attendu sous indépendance. Plus ils s\'écartent, plus X² est grand. Choisis le code dans les menus : il tourne pour de vrai.',
  panneau: panneau2,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Un industriel veut savoir si la <b>dispersion</b> (Faible / Importante) et le <b>rang</b> (Court / Moyen / Long) du calibre de pièces métalliques dépendent l'un de l'autre. Les 1350 pièces ont été tirées de manière indépendante. Le tableau est rangé dans R : <code>exo1</code>.
        ${APD.f('H<sub>0</sub> : le rang et la dispersion sont indépendants &nbsp; contre &nbsp; H<sub>1</sub> : ils sont associés')}
        <p>Risque α = 5 %.</p>
        <p>Ta mission : comprendre le <b>test du khi-deux d'indépendance</b> (statistique, degrés de liberté, p-valeur), le lancer avec <code>chisq.test</code>, sans oublier ses conditions. Puis un deuxième cas, des photographies.</p>`,
      scene: (S, r) => montreTableau(S, EXO1, { marges: true, anim: r.anim, titre: 'exo1 : 1350 pièces' }) },

    { titre: 'La statistique et ses degrés de liberté',
      cours: [
        { texte: '<p>La statistique est la même distance que pour l\'adéquation, sur <b>toutes les cases</b> : observé m<sub>i,j</sub> contre attendu c<sub>i,j</sub>.</p>'
            + APD.f(`X² = Σ<sub>i</sub> Σ<sub>j</sub> ${APD.frac('(m<sub>i,j</sub> − c<sub>i,j</sub>)²', 'c<sub>i,j</sub>')}`)
            + H.def('Théorème.', 'Si H₀ est vraie et si les conditions sont remplies, X² suit approximativement la <b>loi du khi-deux à (I − 1)(J − 1) degrés de liberté</b>, I lignes et J colonnes.')
            + '<p>Pourquoi ? Les marges sont fixées : dans exo1, une fois 2 cases connues (en jaune), toutes les autres s\'en déduisent. (3 − 1)(2 − 1) = 2.</p>',
          scene: (S) => montreTableau(S, EXO1, { marges: true, coul: (i, j) => j === 0 && i < 2 ? '#fef3c7' : '#fff' }) },
        { texte: '<p>R fait le test avec <code>chisq.test</code>. Sur les souris (2 × 2), sans correction (<code>correct = FALSE</code>, expliqué au niveau suivant) :</p>',
          faire: 'Exécute.', action: { r: 'chi_souris <- chisq.test(tab_souris, correct = FALSE)\nchi_souris', lignes: 2 },
          apres: '<p>X-squared = 6.8781 : la statistique. df = 1 : (2 − 1)(2 − 1). p-value = 0.008726.</p>',
          scene: (S) => montreTableau(S, SOURIS, { att: true, legende: '(2 − 1) × (2 − 1) = 1 ddl' }) }
      ],
      q: { p: 'Combien de degrés de liberté pour le tableau de l\'industriel (3 rangs × 2 dispersions) ?', colonne: true, o: [
        ['(3 − 1) × (2 − 1) = 2', true, 'Une fois 2 cases connues, les marges donnent toutes les autres.'],
        ['3 × 2 − 1 = 5', false, 'Les marges sont fixées : on retire une contrainte par ligne et par colonne, (I − 1)(J − 1).'],
        ['1350 − 1 = 1349', false, 'Les ddl comptent les cases libres du tableau, pas les pièces.']] },
      scene: (S, r) => khi2(S, { ddl: 2, x2: r.repondu ? V2.X2 : null }) },

    { titre: 'La p-valeur et la conclusion',
      cours: [
        { texte: '<p>Rappel : la p-valeur est l\'aire à droite de X² sous la loi du khi-deux, ici à 2 ddl. Lançons le test de l\'industriel.</p>',
          faire: 'Exécute.', action: { r: 'chisq.test(exo1)', lignes: 1 },
          apres: '<p>X-squared = 28.491, df = 2, p-value = 6.505e-07 (e-07 : × 10⁻⁷), soit 0,00000065 : bien moins que 0,05. Même conclusion avec la valeur critique du khi-deux à 2 ddl : 28,49 &gt; 5,99.</p>',
          scene: (S, c) => khi2(S, { ddl: 2, x2: V2.X2, crit: c.fait ? V2.crit : null, p: c.fait ? V2.p : null, ptxt: '6,5e-07' }) },
        { texte: '<p>Pour conclure : rejeter H₀, l\'indépendance, c\'est conclure que les variables sont <b>associées</b> (liées). Le risque de cette décision est α. À l\'inverse, conserver H₀ laisse un risque β, celui de passer à côté d\'une association.</p>',
          scene: (S) => khi2(S, { ddl: 2, x2: V2.X2, crit: V2.crit, p: V2.p, ptxt: '6,5e-07' }) }
      ],
      q: { p: 'Quelle conclusion écrire pour l\'industriel ?', colonne: true, o: [
        ['Au risque 5 %, on rejette H₀ : le rang et la dispersion sont significativement associés (p = 6,5e-07). Le risque de cette décision est α = 5 %.', true, 'Décision, conclusion dans les mots de l\'énoncé, p-valeur et risque : tout y est.'],
        ['Au risque 5 %, on rejette H₀ : le rang et la dispersion sont indépendants.', false, 'H₀ est l\'indépendance : la rejeter, c\'est conclure à l\'association. « Indépendants » est la conclusion inverse.'],
        ['On conserve H₀, car X² = 28,49 est plus grand que 5 %.', false, 'On compare la p-valeur à α (ou X² à la valeur critique 5,99), pas X² à 5 %.']] },
      scene: (S) => khi2(S, { ddl: 2, x2: V2.X2, crit: V2.crit, p: V2.p, ptxt: '6,5e-07' }) },

    { titre: 'Lire la sortie de chisq.test',
      cours: [
        { texte: '<p>Les morceaux du résultat se lisent avec <code>$</code> : <code>$p.value</code> pour la p-valeur, <code>$expected</code> pour les effectifs attendus. La décision tient en une comparaison.</p>',
          faire: 'Exécute.', action: { r: 'chisq.test(exo1)$p.value\nchisq.test(exo1)$p.value <= .05', lignes: 2 },
          apres: '<p>6.504991e-07, puis TRUE : la p-valeur est inférieure ou égale à 0,05, on rejette H₀. (<code>.05</code> s\'écrit aussi 0.05.)</p>',
          scene: (S, c) => console9(S, SORTIE_EXO1, c.fait ? 5 : null) }
      ],
      q: { p: 'Récupère la p-valeur du test de l\'industriel, puis écris la règle de rejet au risque 5 %.', r: {
        depart: 'chisq.test(exo1)$___\nchisq.test(exo1)$p.value ___ .05',
        choix: [
          ['p.value', ['statistic', '$statistic est X² = 28,49, pas la p-valeur.'], ['expected', '$expected est le tableau des effectifs attendus.']],
          ['<=', ['>=', 'C\'est l\'inverse : on rejette quand la p-valeur est PETITE. R répondrait FALSE.']]
        ],
        indices: ['Le morceau qui contient la p-valeur.', 'On rejette H₀ si p ≤ α.'],
        valeurs: ['chisq.test(exo1)$p.value'],
        ex: 'p = 6,505e-07 ≤ 0,05 : TRUE, on rejette H₀.' } },
      scene: (S) => console9(S, SORTIE_EXO1, 5) },

    { titre: 'Les conditions d\'application',
      cours: [
        { texte: '<p>La loi du khi-deux n\'est qu\'une approximation. Trois conditions :</p><ul>'
            + '<li>des réalisations <b>indépendantes</b> (l\'énoncé le dit, ou pas) ;</li>'
            + '<li>un effectif total <b>n ≥ 50</b> ;</li>'
            + '<li>tous les effectifs attendus <b>c<sub>i,j</sub> ≥ 5</b>.</li></ul>'
            + '<p>Sinon : fusionner des modalités (mais le test ne porte plus sur les mêmes variables), corriger, utiliser un test exact ou une p-valeur simulée (niveaux suivants). Le test ne s\'applique pas non plus à des échantillons appariés, et ne tient pas compte d\'un ordre éventuel des modalités.</p>',
          faire: 'Exécute.', action: { r: 'sum(exo1)\nchisq.test(exo1)$expected\nall(chisq.test(exo1)$expected >= 5)', lignes: 3 },
          apres: '<p>n = 1350 ≥ 50 et tous les attendus ≥ 5 (le plus petit vaut 44,44) : les conditions sont remplies pour l\'industriel. <code>all</code> répond TRUE si toutes les cases vérifient la condition.</p>',
          scene: (S) => montreTableau(S, EXO1, { seulAtt: true, marges: false, titre: 'exo1 : effectifs attendus, tous ≥ 5' }) }
      ],
      q: { p: 'Couleur des yeux × couleur des cheveux de 120 personnes (<code>tab_yeux_cheveux</code>, 4 × 4) : affiche les effectifs attendus, arrondis à 2 décimales. (<code>suppressWarnings</code> fait taire l\'avertissement de R sur l\'approximation.)', r: {
        depart: 'chi_yeux_cheveux <- suppressWarnings(\n  chisq.test(tab_yeux_cheveux, correct = FALSE)\n)\nround(chi_yeux_cheveux$___, 2)',
        choix: [['expected', ['observed', '$observed redonne le tableau observé.'], ['residuals', '$residuals contient les résidus, pas les effectifs attendus.']]],
        indices: ['Attendu se dit expected.', 'Le morceau $expected.'],
        valeurs: ['sum(chi_yeux_cheveux$expected < 5)'],
        ex: 'n = 120 ≥ 50, mais 6 cases sur 16 attendent moins de 5 personnes (dont 4 moins de 3) : le khi-deux n\'est pas fiable ici. Il faudra un test exact (niveau 4).' } },
      scene: (S) => montreTableau(S, YC, { seulAtt: true, cw: 100, ch: 44, coul: (i, j) => YC.att[i][j] < 5 ? '#fee2e2' : '#fff', titre: 'tab_yeux_cheveux : effectifs attendus (en rouge : moins de 5)' }) },

    { titre: 'Un deuxième cas : les photographies',
      cours: [
        { texte: '<p>Des photographies sont tirées avec deux <b>procédés</b>, A et B, puis classées en trois <b>catégories</b> : satisfaisantes (S), surexposées (SUE), sous-exposées (SE). Échantillonnage indépendant. Le tableau : <code>exo2</code>.</p>'
            + APD.f('H<sub>0</sub> : procédé et catégorie indépendants &nbsp; contre &nbsp; H<sub>1</sub> : ils sont associés'),
          faire: 'Exécute.', action: { r: 'sum(exo2)\nchisq.test(exo2)$expected\nchisq.test(exo2)\nchisq.test(exo2)["p.value"]', lignes: 4 },
          apres: '<p>n = 280 ≥ 50, attendus 117,5 / 13,5 / 9, tous ≥ 5 : conditions remplies. X² = 0,662 avec 2 ddl, p = 0,718.</p>',
          scene: (S, c) => montreTableau(S, EXO2, { att: c.fait, marges: !c.fait, titre: 'exo2 : 280 photographies' }) }
      ],
      q: { p: 'Quelle conclusion écrire pour les photographies (p = 0,718) ?', colonne: true, o: [
        ['Au risque 5 %, on ne rejette pas H₀ : aucune association significative entre procédé et catégorie (p = 0,718). Le risque de cette décision est β, qu\'il faudrait évaluer.', true, 'p &gt; α : on conserve H₀, avec un risque de deuxième espèce β.'],
        ['Le procédé et la catégorie sont indépendants : c\'est démontré.', false, 'Conserver H₀ ne la démontre pas : on n\'a pas de preuve d\'association, c\'est tout.'],
        ['On rejette H₀ car p = 0,718 est plus grand que 0,05.', false, 'C\'est l\'inverse : on rejette quand la p-valeur est PLUS PETITE que α.']] },
      scene: (S) => khi2(S, { ddl: 2, x2: V2.X22, crit: V2.crit, p: V2.p2 }) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais faire le test du khi-deux d\'indépendance dans R avec chisq.test.'
        + H.cle('H₀ : X et Y indépendants, H₁ : associés. X² = Σ (observé − attendu)² / attendu, khi-deux à (I − 1)(J − 1) ddl. '
          + '<code>chisq.test(exo1)</code>, <code>chisq.test(exo1)$expected</code>, <code>chisq.test(exo1)$p.value &lt;= .05</code>. '
          + 'Conditions : réalisations indépendantes, <code>sum(exo1)</code> ≥ 50, <code>all(chisq.test(exo1)$expected &gt;= 5)</code>. Rejet : risque α ; non-rejet : risque β.'),
      scene: (S) => khi2(S, { ddl: 2, x2: V2.X2, crit: V2.crit }) }
  ]
});

/* ====================================================================================================
   Niveau 3 · Yates et les résidus (S8 : correction de Yates, chisq.test(correct =), $residuals, $stdres, barplot + abline ;
   cas 1 : mosaicplot(exo1, shade = TRUE, type = "pearson"), vcd::assoc(exo1))
   ==================================================================================================== */
const PRELUDE3 = [R_SOURIS, R_EXO1].join('\n');
const V3 = { X2: 6.878114, p: 0.008725761, X2y: 5.362531, py: 0.02057389, resid: [[-0.8856896, 1.446325], [1.0447024, -1.705992]], z: 2.622616 };
const SORTIE_YATES = ['> chi_souris', '        Pearson\'s Chi-squared test   X-squared = 6.8781, p = 0.008726', '> chisq.test(tab_souris, correct = TRUE)', '',
  '   Pearson\'s Chi-squared test with Yates\' continuity correction', '', 'data:  tab_souris', 'X-squared = 5.3625, df = 1, p-value = 0.02057'];
/* diagramme en barres de résidus standardisés, avec les lignes ±2 */
function barresZ(S, vals, noms, o = {}) {
  const base = 200, ech = o.ech || 40, x0 = 450 - (vals.length - 1) * (o.pas || 140) / 2, pas = o.pas || 140, w = o.w || 80;
  let s = `<path d="M110 ${base}H790" stroke="${GRIS}" stroke-width="2"/>`;
  [2, -2].forEach(v => { s += `<path d="M110 ${base - v * ech}H790" stroke="${ROUGE}" stroke-width="2" stroke-dasharray="8 6"/>` + D.txt(100, base - v * ech + 5, v > 0 ? '+2' : '−2', `font-size="15" font-weight="800" fill="${ROUGE}" text-anchor="end"`); });
  vals.forEach((v, i) => {
    const x = x0 + i * pas, h = Math.max(-4.6, Math.min(4.6, v)) * ech, fort = Math.abs(v) > 2;
    s += `<rect x="${x - w / 2}" y="${Math.min(base, base - h)}" width="${w}" height="${Math.abs(h)}" fill="${v > 0 ? (fort ? '#93c5fd' : '#dbeafe') : (fort ? '#fca5a5' : '#fee2e2')}" stroke="${v > 0 ? BLEU : ROUGE}" stroke-width="2"/>`
      + D.txt(x, v > 0 ? base - h - 8 : base - h + 22, virg(v, 2), `font-size="15" font-weight="800" fill="${ENCRE}"`)
      + D.txt(x, v > 0 ? base + 24 : base - 12, noms[i], `font-size="13" font-weight="700" fill="${ENCRE}"`);
  });
  if (o.titre) s += D.txt(450, 26, o.titre, `font-size="16" font-weight="800" fill="${ENCRE}"`);
  S.dessine(`<g>${s}</g>`);
}
/* la mosaïque d'exo1 : largeur ∝ total de la ligne, hauteur ∝ proportion ; bleu : résidu > 2, rouge : résidu < −2 */
function mosaique(S, o = {}) {
  const x0 = 170, y0 = 60, W = 560, Hh = 270, gap = 8, tot = EXO1.n;
  let s = '', x = x0;
  EXO1.lignes.forEach((l, i) => {
    const w = (W - 2 * gap) * EXO1.ml[i] / tot; let y = y0;
    EXO1.cols.forEach((c, j) => {
      const h = (Hh - gap) * EXO1.val[i][j] / EXO1.ml[i], r = EXO1.resid[i][j];
      const fond = !o.couleur ? '#f1f5f9' : r > 2 ? '#93c5fd' : r < -2 ? '#fca5a5' : '#fff';
      s += `<rect x="${x}" y="${y}" width="${w}" height="${Math.max(h, 2)}" fill="${fond}" stroke="${ENCRE}" stroke-width="1.5" ${o.couleur && r < -2 ? 'stroke-dasharray="6 4"' : ''}/>`;
      if (h > 16) s += D.txt(x + w / 2, y + Math.min(h / 2 + 6, 26), `${c} : ${EXO1.val[i][j]}`, `font-size="13" font-weight="700" fill="${ENCRE}"`);
      else s += D.txt(x + w / 2, y + h + 18, `${c} : ${EXO1.val[i][j]}${o.couleur ? ` (résidu ${virg(r, 2)})` : ''}`, `font-size="13" font-weight="800" fill="${r > 2 ? BLEU : r < -2 ? ROUGE : ENCRE}"`);
      y += h + gap;
    });
    s += D.txt(x + w / 2, y0 - 12, l, `font-size="15" font-weight="800" fill="${ENCRE}"`);
    x += w + gap;
  });
  if (o.couleur) s += D.txt(450, 384, 'bleu : résidu > 2, plus que l\'attendu · rouge (tirets) : résidu < −2, moins que l\'attendu', `font-size="14" font-weight="700" fill="${GRIS}"`);
  S.dessine(`<g>${s}</g>`);
}

const SCRIPT3 = [
  [1, '# Sans, puis avec la correction de Yates'], [1, 'chi_souris <- chisq.test(tab_souris, correct = FALSE)'], [1, 'chisq.test(tab_souris, correct = TRUE)'],
  [3, '# Résidus de Pearson et résidus standardisés'], [3, 'chi_souris$residuals'], [4, 'chi_souris$stdres'],
  [4, 'barplot(as.vector(chi_souris$stdres), …)'], [4, 'abline(h = c(-2, 2), lty = 2)'],
  [5, 'mosaicplot(exo1, shade = TRUE,type="pearson")'], [5, 'vcd::assoc(exo1)']
];
function panneau3(r) {
  const nb = [H.champ('souris', 'X² sans correction : 6,878')];
  if (fait(r, 1)) nb.push(H.champ('chisq.test', 'avec Yates 5,36 (p = 0,0206) ; sans 6,88 (p = 0,0087)', r.i === 1 ? 'new' : ''));
  if (fait(r, 2)) nb.push(H.champ('avec Yates', '5,3625', r.i === 2 ? 'new' : ''));
  if (fait(r, 3)) nb.push(H.champ('résidus', '−0,89 · 1,45 · 1,04 · −1,71', r.i === 3 ? 'new' : ''));
  if (fait(r, 4)) nb.push(H.champ('stdres', '±2,62 : au-delà de 2', r.i === 4 ? 'new' : ''));
  return script(SCRIPT3, r) + H.env('data', 'Le test', 'H₀ : exposition et tumeur indépendantes · H₁ : associées · α = 5 %', nb.join(''));
}

JEU.niveau('m9-n3', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE3, paquets: ['vcd'] },
  description: 'Le tableau des souris, la loi du khi-deux à 1 degré de liberté avec et sans correction de Yates, puis les résidus standardisés en barres avec les lignes ±2 et la mosaïque colorée d\'un tableau 3 × 2',
  astuce: 'Les résidus disent quelles cases font l\'association : en bleu, plus que l\'attendu ; en rouge, moins. Au-delà de ±2, l\'écart compte. Choisis le code dans les menus : il tourne pour de vrai.',
  panneau: panneau3,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Retour aux <b>souris</b> : l'exposition à la fumée et l'apparition d'une tumeur sont-elles associées ? Le tableau <code>tab_souris</code> est prêt.
        ${APD.f('H<sub>0</sub> : exposition et tumeur indépendantes &nbsp; contre &nbsp; H<sub>1</sub> : elles sont associées')}
        <p>Sans correction, X² = 6,878. Mais avec <code>correct = TRUE</code>, R répond 5,36. Qui a raison ?</p>
        <p>Ta mission : comprendre la <b>correction de Yates</b>, puis lire les <b>résidus</b>, qui disent quelles cases font l'association.</p>`,
      scene: (S, r) => montreTableau(S, SOURIS, { att: true, anim: r.anim, legende: 'noir : observé · vert : attendu sous indépendance' }) },

    { titre: 'Une surprise : la correction de Yates',
      cours: [
        { texte: '<p>Comparons le test sans correction et avec correction.</p>',
          faire: 'Exécute.', action: { r: 'chi_souris <- chisq.test(tab_souris, correct = FALSE)\nchi_souris\nchisq.test(tab_souris, correct = TRUE)', lignes: 3 },
          apres: '<p>6,878 sans correction, 5,3625 avec : la sortie le dit, « with Yates\' continuity correction ». Pour un tableau <b>2 × 2</b>, <code>correct = TRUE</code> est le défaut : R applique une <b>correction de continuité</b>, celle de Yates.</p>',
          scene: (S, c) => console9(S, SORTIE_YATES, c.fait ? [1, 7] : null) },
        { texte: '<p>L\'argument <code>correct</code> la règle : <code>TRUE</code> (le défaut) ou <code>FALSE</code>. R n\'applique la correction <b>que</b> pour les tableaux 2 × 2, et jamais quand la p-valeur est simulée (niveau suivant).</p>',
          faire: 'Exécute, puis passe à FALSE et relance.', action: { r: 'chisq.test(tab_souris, correct = ___)', choix: [['TRUE', 'FALSE']] },
          apres: '<p>Avec Yates : X² = 5,36, p = 0,0206. Sans : X² = 6,88, p = 0,0087. Ici, les deux rejettent H₀ au risque 5 %.</p>',
          scene: (S, c) => khi2(S, { ddl: 1, a: 10, x2: V3.X2y, p: V3.py }) }
      ],
      q: { p: 'Pour le tableau 3 × 2 de l\'industriel, <code>chisq.test(exo1)</code> applique-t-il la correction de Yates ?', colonne: true, o: [
        ['Non : par défaut, R ne la fait que pour les tableaux 2 × 2. La sortie dit simplement « Pearson\'s Chi-squared test ».', true, 'Pour exo1, correct = TRUE ou FALSE donne le même X² = 28,49.'],
        ['Oui : correct = TRUE est le défaut, donc la correction s\'applique toujours.', false, 'correct = TRUE ne joue que sur les tableaux 2 × 2.'],
        ['Oui, parce que n = 1350 est grand.', false, 'La correction ne dépend pas de n : seulement de la taille du tableau (2 × 2).']] },
      scene: (S) => khi2(S, { ddl: 1, a: 10, x2: V3.X2y, p: V3.py }) },

    { titre: 'La formule de Yates',
      cours: [
        { texte: '<p>Quand certains effectifs attendus sont <b>inférieurs à 5</b>, on peut corriger la statistique, à condition qu\'ils soient tous <b>supérieurs à 3</b>. La correction de Yates retire 1/2 à chaque écart, pris en valeur absolue :</p>'
            + APD.f(`X²<sub>Yates</sub> = Σ<sub>i</sub> Σ<sub>j</sub> ${APD.frac('( |m<sub>i,j</sub> − c<sub>i,j</sub>| − 1/2 )²', 'c<sub>i,j</sub>')}`)
            + '<p>Pour les souris, le plus petit attendu vaut 6,27 : la correction n\'est pas obligatoire, mais c\'est le choix par défaut de R pour un 2 × 2.</p>',
          scene: (S) => montreTableau(S, SOURIS, { att: true, legende: 'les écarts |observé − attendu| valent tous 4,27 ici' }) }
      ],
      q: { p: 'Lance le test des souris <b>avec</b> la correction de Yates (statistique 5,3625).', r: {
        depart: 'chisq.test(tab_souris, correct = ___)',
        choix: [['TRUE', ['FALSE', 'FALSE retire la correction : R trouve X² = 6,878, p = 0,0087.'], ['"Yates"', 'correct attend TRUE ou FALSE : R s\'arrête.']]],
        indices: ['La correction s\'allume avec une valeur logique.', 'TRUE.'],
        ex: 'X-squared = 5.3625, p-value = 0.02057 : la statistique corrigée.' } },
      scene: (S, r) => khi2(S, { ddl: 1, a: 10, x2: r.repondu ? V3.X2y : null }) },

    { titre: 'Les résidus de Pearson',
      cours: [
        { texte: '<p>Le test dit s\'il y a association, pas <b>où</b>. Pour le savoir, on regarde chaque case : son <b>résidu de Pearson</b>.</p>'
            + APD.f(`r<sub>i,j</sub> = ${APD.frac('m<sub>i,j</sub> − c<sub>i,j</sub>', APD.rac('c<sub>i,j</sub>'))}`)
            + '<p>Positif : plus d\'observations que l\'attendu ; négatif : moins. La somme des carrés des résidus redonne X² (sans correction).</p>',
          faire: 'Exécute.', action: { r: 'chi_souris <- chisq.test(tab_souris, correct = FALSE)\nchi_souris$residuals', lignes: 2 },
          apres: '<p>Contrôle / Présente : −0,89 (moins de tumeurs que prévu) ; Traitement / Absente : −1,71 ; Contrôle / Absente : +1,45 ; Traitement / Présente : +1,04. La somme de leurs carrés redonne 6,878.</p>',
          scene: (S, c) => barresZ(S, c.fait ? [V3.resid[0][0], V3.resid[0][1], V3.resid[1][0], V3.resid[1][1]] : [0, 0, 0, 0], ['Contrôle / Présente', 'Contrôle / Absente', 'Traitement / Présente', 'Traitement / Absente'], { pas: 170, titre: 'res$residuals : résidus de Pearson' }) }
      ],
      q: { p: 'Affiche les résidus de Pearson du test des souris.', r: {
        depart: 'chi_souris <- chisq.test(tab_souris, correct = FALSE)\nchi_souris$___',
        choix: [['residuals', ['expected', '$expected donne les effectifs attendus, pas les écarts.'], ['stdres', '$stdres donne les résidus STANDARDISÉS (±2,62), pas ceux de Pearson.']]],
        indices: ['Résidu se dit residual en anglais.', 'Le morceau $residuals.'],
        ex: '−0,886 ; 1,446 ; 1,045 ; −1,706 : (observé − attendu) / racine de l\'attendu.' } },
      scene: (S) => barresZ(S, [V3.resid[0][0], V3.resid[0][1], V3.resid[1][0], V3.resid[1][1]], ['Contrôle / Présente', 'Contrôle / Absente', 'Traitement / Présente', 'Traitement / Absente'], { pas: 170, titre: 'résidus de Pearson' }) },

    { titre: 'Les résidus standardisés',
      cours: [
        { texte: '<p>Les <b>résidus standardisés</b> (<code>$stdres</code>) se lisent comme une loi normale centrée réduite : une case dont le résidu standardisé dépasse <b>2</b> en valeur absolue contribue nettement à l\'association.</p>'
            + '<p>Le dessin classique : un diagramme en barres, avec deux lignes en ±2.</p>',
          faire: 'Exécute.', action: { r: 'chi_souris <- chisq.test(tab_souris, correct = FALSE)\nchi_souris$residuals\nchi_souris$stdres\nbarplot(as.vector(chi_souris$stdres),\n        names.arg = paste(rep(rownames(tab_souris), each = ncol(tab_souris)),\n                          rep(colnames(tab_souris), times = nrow(tab_souris)),\n                          sep = " / "),\n        las = 2,\n        ylab = "Résidu standardisé",\n        main = "Résidus standardisés du test du khi-deux")\nabline(h = c(-2, 2), lty = 2)', lignes: 11 },
          apres: '<p>Les quatre cases valent ±2,62 : toutes dépassent 2. Les souris exposées (Traitement) ont <b>plus</b> de tumeurs que prévu sous indépendance (+2,62), les souris Contrôle moins (−2,62).</p><p>Attention : <code>as.vector</code> lit le tableau colonne par colonne (Contrôle / Présente, Traitement / Présente, puis la colonne Absente), alors que les étiquettes <code>names.arg</code> sont rangées ligne par ligne : ici ça ne change rien (Contrôle / Absente et Traitement / Présente valent tous deux +2,62), mais sur un autre tableau les noms seraient décalés.</p>',
          scene: (S, c) => barresZ(S, c.fait ? [-V3.z, V3.z, V3.z, -V3.z] : [0, 0, 0, 0], ['Contrôle / Présente', 'Traitement / Présente', 'Contrôle / Absente', 'Traitement / Absente'], { pas: 170, titre: 'res$stdres, dans l\'ordre de as.vector' }) }
      ],
      q: { p: 'Pour le tableau de l\'industriel (<code>exo1</code>), les résidus standardisés valent 5,07 / −1,05 / −4,16 (Faible) et −5,07 / 1,05 / 4,16 (Importante). Combien de cases contribuent nettement à l\'association ?', colonne: true, o: [
        ['4 : Court et Long, dans les deux colonnes (|résidu| &gt; 2).', true, 'Les pièces courtes ont moins souvent une dispersion importante que prévu, les longues plus souvent. Moyen (±1,05) reste dans les clous.'],
        ['2 : seulement les résidus positifs au-dessus de 2.', false, 'On regarde la valeur absolue : −5,07 et −4,16 comptent aussi.'],
        ['6 : toutes les cases, puisque le test rejette H₀.', false, 'Le test dit qu\'il y a association ; les résidus disent où. Moyen (±1,05) ne dépasse pas 2.']] },
      scene: (S) => barresZ(S, [5.07, -1.05, -4.16, -5.07, 1.05, 4.16], ['Court / F', 'Moyen / F', 'Long / F', 'Court / I', 'Moyen / I', 'Long / I'], { pas: 112, w: 70, ech: 28, titre: 'exo1 : résidus standardisés (F : Faible, I : Importante)' }) },

    { titre: 'La mosaïque',
      cours: [
        { texte: '<p>Une <b>mosaïque</b> dessine le tableau : la largeur d\'une colonne suit le total de la modalité, la hauteur de chaque pavé la proportion. Avec <code>shade = TRUE, type = "pearson"</code>, les pavés se colorient selon leur résidu de Pearson.</p>',
          faire: 'Exécute : R dessine la mosaïque d\'exo1.', action: { r: 'mosaicplot(exo1, shade = TRUE, type = "pearson")', lignes: 1 },
          apres: '<p><b>Bleu</b> : résidu supérieur à 2, plus d\'observations que l\'attendu sous indépendance (Long / Importante, 3,20). <b>Rouge</b> (bord en tirets) : résidu inférieur à −2, moins que l\'attendu (Court / Importante, −3,80). Sans couleur : entre −2 et 2.</p>',
          scene: (S, c) => mosaique(S, { couleur: c.fait }) },
        { texte: '<p>Le paquet <code>vcd</code> propose le même genre de dessin : <code>vcd::assoc</code> trace pour chaque case une barre vers le haut (plus que l\'attendu) ou vers le bas (moins). <code>vcd::</code> dit à R de prendre la fonction dans le paquet vcd.</p>',
          faire: 'Exécute.', action: { r: 'vcd::assoc(exo1)', lignes: 1 },
          apres: '<p>Les grandes barres sont dans la colonne Importante : vers le bas pour Court, vers le haut pour Long.</p>',
          scene: (S) => mosaique(S, { couleur: true }) }
      ],
      q: { p: 'Dans la mosaïque d\'exo1, le pavé Court / Importante est rouge. Que veut dire ce rouge ?', colonne: true, o: [
        ['Il y a moins de pièces courtes à dispersion importante que l\'attendu sous indépendance (résidu inférieur à −2).', true, '27 observées pour 55,22 attendues : résidu −3,80.'],
        ['Il y a plus de pièces courtes à dispersion importante que l\'attendu.', false, 'Plus que l\'attendu, c\'est le bleu (résidu &gt; 2).'],
        ['Le résidu de cette case est, en valeur absolue, inférieur à 2.', false, 'Un résidu entre −2 et 2 laisse le pavé sans couleur ; rouge veut dire résidu &lt; −2.']] },
      scene: (S) => mosaique(S, { couleur: true }) },

    { titre: 'Conclure',
      cours: [
        { texte: '<p>Une conclusion complète donne la décision, puis le sens de l\'association, lu sur les résidus standardisés.</p>',
          scene: (S) => barresZ(S, [-V3.z, V3.z, V3.z, -V3.z], ['Contrôle / Présente', 'Traitement / Présente', 'Contrôle / Absente', 'Traitement / Absente'], { pas: 170, titre: 'souris : résidus standardisés' }) }
      ],
      q: { p: 'Quelle conclusion écrire pour les souris ?', colonne: true, o: [
        ['Au risque 5 %, on rejette H₀ (p = 0,0087, ou 0,0206 avec la correction de Yates) : exposition et tumeur sont associées ; les souris exposées ont plus de tumeurs que prévu (résidu standardisé 2,62 &gt; 2).', true, 'Décision, p-valeur, et le sens de l\'association lu sur les résidus.'],
        ['Au risque 5 %, on rejette H₀ : les souris exposées ont moins de tumeurs que prévu.', false, 'Le résidu standardisé de Traitement / Présente est positif (+2,62) : plus de tumeurs que prévu.'],
        ['Avec la correction de Yates, l\'association disparaît : on conserve H₀.', false, 'Avec Yates, p = 0,0206 &lt; 0,05 : on rejette toujours H₀.']] },
      scene: (S) => barresZ(S, [-V3.z, V3.z, V3.z, -V3.z], ['Contrôle / Présente', 'Traitement / Présente', 'Contrôle / Absente', 'Traitement / Absente'], { pas: 170, titre: 'souris : résidus standardisés' }) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais corriger le khi-deux d\'un tableau 2 × 2 et lire les résidus pour savoir d\'où vient l\'association.'
        + H.cle('Tableau 2 × 2 : <code>chisq.test(tab_souris, correct = TRUE)</code> applique Yates (le défaut), si tous les attendus sont &gt; 3 ; <code>correct = FALSE</code> sans correction. '
          + 'Résidus : <code>chi_souris$residuals</code> = (observé − attendu) / racine(attendu) ; standardisés <code>chi_souris$stdres</code>, à comparer à ±2 '
          + '(<code>barplot(as.vector(chi_souris$stdres), …)</code> ; <code>abline(h = c(-2, 2), lty = 2)</code>). Mosaïque : <code>mosaicplot(exo1, shade = TRUE,type="pearson")</code>, <code>vcd::assoc(exo1)</code>.'),
      scene: (S) => mosaique(S, { couleur: true }) }
  ]
});

/* ====================================================================================================
   Niveau 4 · Les tests exacts (S8 : tests exacts de Fisher (loi hypergéométrique), de Barnard (barnard.test du paquet Barnard),
   de Fisher-Freeman-Halton (simulate.p.value = TRUE, B = 500000, set.seed(123)), chisq.test simulé ; cas 4 : reprendre les cas
   avec un test exact ; sessionChapitre3 : indepTest à trous (n >= 50, expected > 5, fisher.test), diabete, diabeteDnon)
   Sans code (scènes) : les 16 tableaux de mêmes marges que les souris (loi hypergéométrique), le tableau S × I des non-diabétiques
   (attendu 3,678). Nombres (Rscript) : indepTest 8,98304e-96 / 0,9053318 / 0,1813274 ; piège expected > 3 : 0,2382186 sur Dnon ;
   piège n >= 10000 : Fisher 0,8609488 sur Doui. Graine 1 : Fisher-Freeman-Halton simulé 0,000186.
   ==================================================================================================== */
const PRELUDE4 = [R_SOURIS, R_YC, R_DIAB].join('\n');
const pv = v => v < 1e-3 ? v.toExponential(2).replace('.', ',') : virg(v, 4);
/* les 16 tableaux de mêmes marges que les souris : n11 de 17 à 32, probabilité sous H0 (loi hypergéométrique H(55 ; 32 ; 40/55)) */
const HYP = { x: Array.from({ length: 16 }, (_, i) => 17 + i),
  d: [0.000048, 0.000911, 0.007386, 0.033604, 0.096012, 0.182422, 0.237942, 0.216697, 0.138686, 0.062231, 0.019361, 0.004086, 0.000564, 0.000048, 0.0000022, 0.00000004],
  pobs: 0.007385524, p: 0.01304 };
const TNON = { lignes: ['OUI', 'NON'], cols: ['OUI', 'NON'], tl: 'S', tc: 'I', val: [[1, 304], [59, 4611]],
  att: [[3.678392, 301.3216], [56.32161, 4613.678]], ml: [305, 4670], mc: [60, 4915], n: 4975 };
const DIAB = { lignes: ['OUI', 'NON'], cols: ['OUI', 'NON'], tl: 'S', tc: 'I', val: [[686, 4008], [160, 5146]],
  att: [[397.1124, 4296.888], [448.8876, 4857.112]], ml: [4694, 5306], mc: [846, 9154], n: 10000 };
const SORTIE_BARNARD = ['> library(Barnard)', '> barnard.test(tab_souris[1, 1], tab_souris[2, 1], tab_souris[1, 2], tab_souris[2, 2])',
  'Barnard\'s Unconditional Test', '           Treatment I Treatment II', 'Outcome I           19           21', 'Outcome II          13            2',
  'Null hypothesis: Treatments have no effect on the outcomes', 'Score statistic = 2.62262',
  'Nuisance parameter = 0.194 (One sided), 0.615 (Two sided)', 'P-value = 0.0052676 (One sided), 0.00938447 (Two sided)'];

/* les 16 tableaux possibles et leur probabilité sous H0 ; o.balai : on les parcourt un par un ; o.p : la p-valeur en rouge */
async function hyper(S, o = {}) {
  const base = 320, pas = 46, w = 34, x0 = 450 - 15 * pas / 2 + 60, ech = 185 / 0.237942;
  const rouge = i => o.p && HYP.d[i] <= HYP.pobs * (1 + 1e-6);
  const barre = i => {
    const x = x0 + i * pas, h = Math.max(HYP.d[i] * ech, 1.5), obs = HYP.x[i] === 19;
    const fond = rouge(i) ? '#fca5a5' : obs ? '#fed7aa' : '#bfdbfe', bord = rouge(i) ? ROUGE : obs ? ORANGE : BLEU;
    return `<rect x="${x - w / 2}" y="${base - h}" width="${w}" height="${h}" fill="${fond}" stroke="${bord}" stroke-width="${obs ? 3 : 1.5}"/>`
      + D.txt(x, base + 20, String(HYP.x[i]), `font-size="13" font-weight="${obs ? 800 : 600}" fill="${rouge(i) ? ROUGE : obs ? ORANGE : ENCRE}"`);
  };
  const mini = n => {
    const v = [[n, 32 - n], [40 - n, n - 17]], X = 40, Y = 60, c = 58, h = 30;
    let s = D.txt(X + 135, Y - 30, `n₁₁ = ${n}`, `font-size="16" font-weight="800" fill="${n === 19 ? ORANGE : BLEU}"`)
      + D.txt(X + 90 + c / 2, Y - 8, 'Prés.', `font-size="12" font-weight="700" fill="${GRIS}"`) + D.txt(X + 90 + 1.5 * c, Y - 8, 'Abs.', `font-size="12" font-weight="700" fill="${GRIS}"`);
    ['Contrôle', 'Traitement'].forEach((l, i) => {
      s += D.txt(X + 84, Y + i * h + 20, l, `font-size="13" font-weight="700" fill="${ENCRE}" text-anchor="end"`);
      v[i].forEach((e, j) => { s += `<rect x="${X + 90 + j * c}" y="${Y + i * h}" width="${c}" height="${h}" fill="${i === 0 && j === 0 ? '#fef3c7' : '#fff'}" stroke="#94a3b8"/>` + D.txt(X + 90 + j * c + c / 2, Y + i * h + 21, String(e), `font-size="15" font-weight="800" fill="${ENCRE}"`); });
      s += D.txt(X + 90 + 2 * c + 22, Y + i * h + 21, String([32, 23][i]), `font-size="14" font-weight="800" fill="${BLEU}"`);
    });
    [40, 15].forEach((m, j) => { s += D.txt(X + 90 + j * c + c / 2, Y + 2 * h + 20, String(m), `font-size="14" font-weight="800" fill="${BLEU}"`); });
    return s;
  };
  let fond = `<path d="M${x0 - 30} ${base}H${x0 + 15 * pas + 30}" stroke="${GRIS}" stroke-width="2"/>`
    + D.txt(x0 + 15 * pas / 2, base + 46, 'n₁₁ = souris Contrôle avec tumeur ; les marges (en bleu) ne changent pas', `font-size="14" font-weight="700" fill="${GRIS}"`)
    + D.txt(x0 + 15 * pas / 2 + 40, 36, 'Si H₀ est vraie : la probabilité de chacun des 16 tableaux', `font-size="16" font-weight="800" fill="${ENCRE}"`);
  const etiq = D.txt(x0 + 2 * pas - 30, base - 30, 'observé : P = 0,0074', `font-size="14" font-weight="800" fill="${ORANGE}"`)
    + (o.p ? D.txt(x0 + 11.5 * pas, 84, `p-valeur = somme des barres rouges = ${virg(o.pval ?? HYP.p, 5)}`, `font-size="16" font-weight="800" fill="${ROUGE}"`)
      + D.txt(x0 + 11.5 * pas, 106, '(les tableaux aussi improbables que l\'observé, ou plus)', `font-size="13" font-weight="700" fill="${ROUGE}"`) : '');
  S.dessine(`<g>${fond}</g>`);
  if (o.balai) {
    const gm = S.dessine('<g></g>'), gb = S.dessine('<g></g>');
    let bars = '';
    for (let i = 0; i < 16; i++) { gm.innerHTML = mini(HYP.x[i]); bars += barre(i); gb.innerHTML = bars; await S.pause(230); }
    gm.innerHTML = mini(19);
    await S.apparait(S.dessine(`<g>${etiq}</g>`), 400);
  } else S.dessine(`<g>${HYP.x.map((_, i) => barre(i)).join('')}${mini(19)}${etiq}</g>`);
}

/* le tableau yeux × cheveux avec ses marges, et une p-valeur */
async function yeux(S, o = {}) {
  await montreTableau(S, YC, { marges: true, cw: 96, ch: 42, y: 60, anim: o.anim,
    coul: o.rose ? (i, j) => YC.att[i][j] < 5 ? '#fee2e2' : '#fff' : null, legende: o.legende });
  if (o.p != null) S.dessine(D.txt(450, 335, `${o.quoi || 'p-valeur'} = ${pv(o.p)}`, `font-size="20" font-weight="800" fill="${VIOLET}"`));
}

/* l'aiguillage de indepTest : o.n, o.min (plus petit attendu), o.nom ; o.res : lignes de résultats à gauche */
function boite(x, y, w, h, txt, coul, fond, gras) {
  return `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="12" fill="${fond}" stroke="${coul}" stroke-width="${gras ? 4.5 : 2}"/>`
    + D.txt(x, y + 6, txt, `font-size="16" font-weight="800" fill="${coul}"`);
}
function aiguillage(S, o = {}) {
  const okN = o.n != null ? o.n >= 50 : null, okE = o.min != null ? o.min > 5 : null;
  const chi = okN === true && okE === true, non1 = okN === false, non2 = okN === true && okE === false, fis = non1 || non2;
  const trait = (b, c) => `stroke="${b ? c : GRIS}" stroke-width="${b ? 4.5 : 2.5}"`;
  let s = boite(450, 40, 340, 44, 'indepTest(X, Y, dataset)', ENCRE, '#f8fafc', false)
    + D.fleche(450, 62, 450, 103, { couleur: GRIS, ep: 2.5 })
    + boite(450, 130, 240, 50, 'n ≥ 50 ?', BLEU, '#eff6ff', okN != null)
    + D.fleche(450, 155, 450, 198, { couleur: okN === true ? VERT : GRIS, ep: okN === true ? 4.5 : 2.5 }) + D.txt(472, 183, 'oui', `font-size="14" font-weight="800" fill="${VERT}"`)
    + boite(450, 225, 300, 50, 'tous les attendus > 5 ?', BLEU, '#eff6ff', okN === true && okE != null)
    + D.fleche(450, 250, 450, 301, { couleur: chi ? VERT : GRIS, ep: chi ? 4.5 : 2.5 }) + D.txt(472, 282, 'oui', `font-size="14" font-weight="800" fill="${VERT}"`)
    + boite(450, 328, 300, 50, 'stats::chisq.test(…)$p.value', VERT, '#f0fdf4', chi)
    + `<path d="M570 130H770V225" fill="none" ${trait(non1, VIOLET)}/>` + D.txt(640, 120, 'non', `font-size="14" font-weight="800" fill="${VIOLET}"`)
    + `<path d="M600 225H770" fill="none" ${trait(non2, VIOLET)}/>` + D.txt(660, 215, 'non', `font-size="14" font-weight="800" fill="${VIOLET}"`)
    + D.fleche(770, 225, 770, 301, { couleur: fis ? VIOLET : GRIS, ep: fis ? 4.5 : 2.5 })
    + boite(770, 328, 230, 50, 'stats::fisher.test(…)$p.value', VIOLET, '#f5f3ff', fis);
  const g = (x, y, t, c, a = 'start') => D.txt(x, y, t, `font-size="15" font-weight="800" fill="${c}" text-anchor="${a}"`);
  if (o.nom) s += g(30, 70, o.nom, ENCRE);
  if (o.n != null) s += g(30, 136, `n = ${o.n}`, okN ? VERT : VIOLET);
  if (o.min != null) s += g(30, 231, `plus petit attendu : ${virg(o.min, 2)}`, okE ? VERT : VIOLET);
  (o.res || []).forEach((r, k) => { s += g(30, 120 + k * 64, r[0], ENCRE) + g(30, 142 + k * 64, r[1], r[2]); });
  S.dessine(`<g>${s}</g>`);
}

const SCRIPT4 = [
  [-1, '# Les données (déjà chargées)'], [-1, "diabete <- readRDS('./Diabete_dataset.rds')"], [-1, 'diabeteDoui <- diabete[diabete$D == "OUI",]'], [-1, 'diabeteDnon <- diabete[diabete$D == "NON",]'],
  [1, '# 1. Test exact de Fisher'], [1, 'fisher.test(tab_souris)'],
  [2, '# 2. Test exact de Barnard (2 × 2, paquet Barnard)'], [2, 'library(Barnard)'], [2, 'barnard.test(tab_souris[1,1],tab_souris[2,1],tab_souris[1,2],tab_souris[2,2])'],
  [3, '# 3. Plus grand : Fisher-Freeman-Halton simulé'], [3, 'set.seed(123)'], [3, 'fisher.test(tab_yeux_cheveux,'], [3, '            simulate.p.value = TRUE,'], [3, '            B = 500000)'],
  [5, '# 4. Ta fonction : le bon test, tout seul'], [5, 'indepTest <- function(X, Y, dataset){ … }'], [5, 'indepTest("S", "I", diabete)'], [5, 'indepTest("S", "I", diabeteDoui)'], [5, 'indepTest("S", "I", diabeteDnon)']
];
function panneau4(r) {
  const nb = [H.champ('souris', 'khi-deux 0,0087 ; avec Yates 0,0206')];
  if (fait(r, 1)) nb.push(H.champ('Fisher', 'souris 0,01304', r.i === 1 ? 'new' : ''));
  if (fait(r, 2)) nb.push(H.champ('Barnard', 'souris 0,0094 (bilatéral)', r.i === 2 ? 'new' : ''));
  if (fait(r, 3)) nb.push(H.champ('yeux × cheveux', 'p simulée 0,000168', r.i === 3 ? 'new' : ''));
  if (fait(r, 5)) nb.push(H.champ('indepTest', 'tous 8,98e-96 · OUI 0,905 · NON 0,181', r.i === 5 ? 'new' : ''));
  return script(SCRIPT4, r) + H.env('data', 'Le test', 'H₀ : les deux variables sont indépendantes · H₁ : elles sont liées', nb.join(''));
}

JEU.niveau('m9-n4', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE4, paquets: ['Barnard'] },
  description: 'Le tableau des couleurs des yeux et des cheveux, les 16 tableaux de mêmes marges que celui des souris avec leur probabilité, un tableau de résultats, puis l\'aiguillage de ta fonction indepTest entre khi-deux et Fisher',
  astuce: 'Quand le khi-deux n\'est pas permis, un test exact ne demande rien sur les effectifs. Choisis le code dans les menus : il tourne pour de vrai.',
  panneau: panneau4,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `On a noté la couleur des <b>yeux</b> et des <b>cheveux</b> de 120 personnes. Sont-elles liées ?
        ${APD.f('H<sub>0</sub> : couleur des yeux et des cheveux indépendantes &nbsp; contre &nbsp; H<sub>1</sub> : elles sont liées')}
        <p>Problème : sur 16 cases, <b>6</b> ont un effectif attendu inférieur à 5, dont 4 inférieur à 3. Le khi-deux n'est pas permis, la correction de Yates non plus.</p>
        <p>Ta mission : apprendre les <b>tests exacts</b> (Fisher, Barnard, Fisher-Freeman-Halton), puis écrire ta fonction <code>indepTest</code>, qui choisit seule entre khi-deux et Fisher.</p>`,
      scene: (S, r) => montreTableau(S, YC, { att: true, cw: 110, anim: r.anim, coul: (i, j) => YC.att[i][j] < 5 ? '#fee2e2' : '#fff', legende: 'noir : observé · vert : attendu sous indépendance · rose : attendu < 5' }) },

    { titre: 'Le test exact de Fisher',
      cours: [
        { texte: '<p>Deux populations (les souris Contrôle et Traitement), une modalité A (avoir une tumeur), de fréquences inconnues π<sub>A,1</sub> et π<sub>A,2</sub>.</p>'
            + APD.f('H<sub>0</sub> : π<sub>A,1</sub> = π<sub>A,2</sub> &nbsp; contre &nbsp; H<sub>1</sub> : π<sub>A,1</sub> ≠ π<sub>A,2</sub>')
            + '<p>C\'est la même question que « groupe et tumeur sont-ils indépendants ? ». Conditions : deux échantillons indépendants, de tailles n<sub>1</sub> et n<sub>2</sub> pas forcément égales. <b>Aucune condition sur les effectifs.</b></p>'
            + '<p>L\'idée : on garde les marges du tableau. Alors n<sub>11</sub> (les Contrôle avec tumeur) suffit à remplir tout le tableau, et si H₀ est vraie, il suit la <b>loi hypergéométrique</b> H(55 ; 32 ; 40/55).</p>',
          faire: 'Parcours les tableaux qui ont les mêmes marges.', action: { bouton: 'Parcourir les tableaux' },
          apres: '<p>16 tableaux possibles, de n<sub>11</sub> = 17 à 32. Le tableau observé (19) est rare si H₀ est vraie : probabilité 0,0074.</p>',
          scene: (S, c) => hyper(S, { balai: c.anim && c.fait }) },
        { texte: '<p>La p-valeur additionne les probabilités des tableaux <b>aussi improbables que l\'observé, ou plus</b>, des deux côtés. Rien n\'est approché : c\'est pour ça qu\'on dit test <b>exact</b>. En R : <code>fisher.test(tab)</code>.</p>',
          faire: 'Exécute.', action: { r: 'fisher.test(tab_souris)' },
          apres: '<p>p = 0,01304 ≤ 0,05 : on rejette H₀, comme le khi-deux (0,0087) et le khi-deux corrigé de Yates (0,0206). La sortie donne aussi un « odds ratio » : on ne s\'en sert pas ici, on lit la p-valeur.</p>',
          scene: (S, c) => hyper(S, { p: c.fait, pval: c.fait ? 0.01304 : null }) }
      ],
      q: { p: 'Chez les patients non diabétiques, le tableau S × I a un effectif attendu de 3,68 (n = 4975). Quel test faire ?', colonne: true, o: [
        ['Le test exact de Fisher : il ne demande rien sur les effectifs.', true, 'Un attendu &lt; 5 interdit le khi-deux ; Fisher n\'a aucune condition sur les effectifs (il donne p = 0,181).'],
        ['Le khi-deux : n = 4975 est grand, ça suffit.', false, 'Il faut aussi que tous les attendus dépassent 5 : 3,68 ne passe pas. R prévient « Chi-squared approximation may be incorrect ».'],
        ['Un test de Student (t.test) sur les 4 cases.', false, 't.test compare des moyennes de nombres : ça n\'a pas de sens pour un tableau de contingence.']] },
      scene: (S) => montreTableau(S, TNON, { att: true, coul: (i, j) => TNON.att[i][j] < 5 ? '#fee2e2' : '#fff', legende: 'non-diabétiques : noir observé · vert attendu · rose : attendu < 5' }) },

    { titre: 'Le test exact de Barnard',
      cours: [
        { texte: '<p>Le test exact de <b>Barnard</b> pose les <b>mêmes hypothèses</b> et les <b>mêmes conditions</b> que Fisher, pour les tableaux 2 × 2. Sa statistique est trop complexe pour être calculée à la main : on lit la p-valeur que donne R, et on décide :</p>'
            + APD.f('p-valeur ≤ α : on rejette H<sub>0</sub> &nbsp; ; &nbsp; p-valeur &gt; α : on conserve H<sub>0</sub>')
            + '<p>Il est dans le paquet <code>Barnard</code> : <code>library(Barnard)</code> le charge. <code>barnard.test</code> prend les 4 effectifs, colonne par colonne : <code>tab[1, 1]</code>, <code>tab[2, 1]</code>, <code>tab[1, 2]</code>, <code>tab[2, 2]</code>.</p>',
          faire: 'Exécute.', action: { r: 'library(Barnard)\nbarnard.test(tab_souris[1,1],tab_souris[2,1],tab_souris[1,2],tab_souris[2,2])', lignes: 2 },
          apres: '<p>Barnard range les groupes en colonnes (Treatment I : Contrôle, Treatment II : Traitement) et les issues en lignes (Outcome I : tumeur présente). Il donne deux p-valeurs : <b>One sided</b> (unilatérale) 0,0053 et <b>Two sided</b> (bilatérale) 0,0094.</p>',
          scene: (S, c) => console9(S, SORTIE_BARNARD, c.fait ? 9 : null) }
      ],
      q: { p: 'Pour les souris, H₁ : π<sub>A,1</sub> ≠ π<sub>A,2</sub>. Quelle p-valeur de Barnard lire, et que décider au risque 5 % ?', colonne: true, o: [
        ['La bilatérale (Two sided) : 0,0094 ≤ 0,05, on rejette H₀ : groupe et tumeur sont liés.', true, 'H₁ « ≠ » regarde les deux côtés : p-valeur bilatérale. Même décision que Fisher (0,013).'],
        ['L\'unilatérale (One sided) : 0,0053 ≤ 0,05, on rejette H₀.', false, 'La décision est la même ici, mais H₁ « ≠ » est bilatérale : on lit Two sided.'],
        ['Score statistic = 2,62 &gt; 0,05 : on rejette H₀.', false, '2,62 est la statistique, pas une p-valeur : on compare la p-valeur à α.']] },
      scene: (S) => console9(S, SORTIE_BARNARD, 9) },

    { titre: 'Plus grand que 2 × 2 : Fisher-Freeman-Halton',
      cours: [
        { texte: '<p>Freeman et Halton (1951) ont étendu le test exact de Fisher aux tableaux h × k. On garde les marges ; (h − 1)(k − 1) cases suffisent alors à remplir le tableau. Si H₀ est vraie, la probabilité d\'un tableau γ de mêmes marges vaut :</p>'
            + APD.f(`P(γ) = ${APD.frac('Π<sub>i</sub> n<sub>i,•</sub>! × Π<sub>j</sub> n<sub>•,j</sub>!', '( Π<sub>i</sub> Π<sub>j</sub> n<sub>i,j</sub>! ) × n!')}`)
            + '<p>La p-valeur additionne P(γ) sur les tableaux aussi anormaux que l\'observé, ou plus. Pour 4 × 4 et n = 120, il y a beaucoup trop de tableaux : <code>fisher.test(tab_yeux_cheveux)</code> s\'arrête (« FEXACT error 6 »). On <b>simule</b> : R tire B tableaux de mêmes marges au hasard (<code>simulate.p.value = TRUE</code>, <code>B = 500000</code>).</p>',
          scene: (S) => yeux(S, { legende: 'les marges (en bleu) restent fixes' }) },
        { texte: '<p>Une simulation dépend du hasard : <code>set.seed</code> fixe la graine, pour retrouver le même résultat.</p>',
          faire: 'Exécute, puis change la graine et relance.', action: { r: 'set.seed(___)\nfisher.test(tab_yeux_cheveux,\n            simulate.p.value = TRUE,\n            B = 500000)', choix: [['123', '1']] },
          apres: '<p>Graine 123 : p = 0,000168 ; graine 1 : 0,000186. La p-valeur bouge un peu, la décision non : p ≤ 0,05, couleur des yeux et des cheveux sont liées (risque de première espèce 5 %).</p>',
          scene: (S, c) => yeux(S, { rose: true, p: c.fait ? 0.000168 : null, quoi: 'p-valeur simulée (Fisher-Freeman-Halton)' }) },
        { texte: '<p><code>chisq.test</code> sait aussi simuler sa p-valeur, avec B = 2000 tableaux par défaut. Avec une p-valeur simulée, R ne fait jamais la correction de Yates.</p>',
          faire: 'Exécute.', action: { r: 'set.seed(123)\nchisq.test(tab_yeux_cheveux, simulate.p.value = TRUE)' },
          apres: '<p>X-squared = 29,471, « df = NA » : la loi du khi-deux ne sert plus, la p-valeur vient des 2000 tableaux simulés. p = 0,0005 ≤ 0,05 : même conclusion.</p>',
          scene: (S, c) => yeux(S, { rose: true, p: c.fait ? 0.0005 : null, quoi: 'p-valeur simulée (khi-deux)' }) }
      ],
      q: { p: 'Écris le test de Fisher-Freeman-Halton simulé sur 500 000 tableaux.', r: {
        depart: 'set.seed(123)\n___(tab_yeux_cheveux,\n            simulate.p.value = ___,\n            B = 500000)',
        choix: [
          ['fisher.test', ['chisq.test', 'C\'est le khi-deux simulé (p = 0,000508), pas le test exact de Fisher-Freeman-Halton demandé.'],
            ['t.test', 't.test compare une moyenne : il prend les 16 cases comme une série de nombres (p = 0,00083) et ignore simulate.p.value.']],
          ['TRUE', ['FALSE', 'Sans simulation, R essaie de parcourir tous les tableaux et s\'arrête : « FEXACT error 6 … Try increasing the size of the workspace ».'],
            ['"oui"', 'simulate.p.value attend TRUE ou FALSE : R s\'arrête (« argument is not interpretable as logical »).']]
        ],
        indices: ['Le test exact qui s\'étend aux grands tableaux, c\'est celui de Fisher.', 'La simulation s\'allume avec une valeur logique.'],
        ex: 'p = 0,000168 ≤ 0,05 : on rejette H₀, les deux couleurs sont liées. set.seed(123) juste avant le test permet de retrouver ce nombre.' } },
      scene: (S, r) => yeux(S, { rose: true, p: r.repondu ? 0.000168 : null, quoi: 'p-valeur simulée' }) },

    { titre: 'Quel test choisir ?',
      cours: [
        { texte: '<p>Le bon test dépend des effectifs. Le khi-deux demande <b>n ≥ 50</b> <b>et</b> des effectifs attendus <b>tous supérieurs à 5</b>. Sinon, un test exact : Fisher (tout tableau, simulé s\'il est trop grand) ou Barnard (2 × 2). Aucune condition sur les effectifs pour eux.</p>',
          faire: 'Suis le chemin.', action: { bouton: 'Montrer l\'aiguillage' },
          apres: '<p>Les deux questions se posent dans l\'ordre : si n &lt; 50, inutile de regarder les attendus, c\'est un test exact.</p>',
          scene: (S, c) => aiguillage(S, c.fait ? { nom: 'exemple : n = 40', n: 40 } : {}) }
      ],
      q: { p: 'Une enquête croise deux variables OUI / NON sur 36 personnes. Le plus petit effectif attendu vaut 2,5. Quel test faire ?', colonne: true, o: [
        ['Un test exact : <code>fisher.test(tab)</code>, ou <code>barnard.test</code> puisque le tableau est 2 × 2.', true, 'Aucune condition sur les effectifs : c\'est l\'outil quand le khi-deux n\'est pas permis.'],
        ['<code>chisq.test(tab)</code> : pour un 2 × 2, R fait la correction de Yates, ça suffit.', false, 'Yates demande des attendus tous supérieurs à 3 : 2,5 ne passe pas. Et n = 36 &lt; 50.'],
        ['<code>chisq.test(tab, correct = FALSE)</code>', false, 'n = 36 &lt; 50 et un attendu &lt; 5 : les conditions du khi-deux ne sont pas remplies.']] },
      scene: (S) => aiguillage(S, {}) },

    { titre: 'Ta fonction indepTest',
      cours: [
        { texte: '<p>Dans un fichier de patients, chaque variable est une <b>colonne</b> (OUI / NON), pas un tableau tout fait. <code>chisq.test(x, y)</code> accepte deux colonnes : il construit lui-même le tableau de contingence.</p>'
            + '<p>Avec <code>X &lt;- "S"</code>, <code>diabete[, X]</code> est la colonne S. Le préfixe <code>stats::</code> dit à R de prendre la fonction dans le paquet <code>stats</code> (celui de R de base), comme <code>vcd::</code>.</p>',
          faire: 'Exécute.', action: { r: 'str(diabete)', lignes: 1 },
          apres: '<p>10 000 patients, 6 colonnes OUI / NON (des facteurs). Pour S et I sur tous les patients, le plus petit effectif attendu vaut 397 : le khi-deux est permis.</p>',
          scene: (S) => montreTableau(S, DIAB, { att: true, cw: 140, legende: 'les 10 000 patients : noir observé · vert attendu' }) },
        { texte: '<p>La règle de ta fonction : le khi-deux si <b>n ≥ 50</b> <b>et</b> si <b>tous</b> les effectifs attendus dépassent 5 ; sinon, le test exact de Fisher. En R, <code>&amp;&amp;</code> veut dire « et » : la condition n\'est vraie que si les deux le sont.</p>',
          faire: 'Regarde les non-diabétiques.', action: { r: 'summary(diabeteDnon)', lignes: 1 },
          apres: '<p>diabeteDnon : 4975 patients, n ≥ 50. Mais dans le tableau S × I, un effectif attendu vaut 3,68 &lt; 5 : Fisher. Pour les diabétiques (5025 patients), le plus petit attendu vaut 99,5 : khi-deux.</p>',
          scene: (S, c) => aiguillage(S, c.fait ? { nom: 'S, I · diabeteDnon', n: 4975, min: 3.678 } : {}) }
      ],
      q: { p: 'Complète ta fonction, puis teste S et I sur tous les patients, sur les diabétiques, puis sur les non-diabétiques.', r: {
        depart: 'indepTest <- function(X, Y, dataset){\n    expected <- stats::chisq.test(dataset[,X], dataset[,Y])$expected \n    n <- nrow(dataset)\n  if ((n >= ___) && (all(expected > ___) == TRUE)){\n'
          + '    stats::chisq.test(dataset[,X], \n               dataset[,Y])$p.value\n  }else{\n    stats::___(dataset[,X], \n                dataset[,Y])$p.value\n  }\n}\n'
          + 'indepTest("S", "I", diabete)\nindepTest("S", "I", diabeteDoui)\nindepTest("S", "I", diabeteDnon)',
        choix: [
          ['50', ['10000', 'Le seuil de l\'effectif total est 50 : avec 10000, seuls les 10 000 patients passeraient au khi-deux, et les diabétiques (n = 5025) partiraient vers Fisher (0,861 au lieu de 0,905).']],
          ['5', ['3', '3 est le seuil de Yates, pas celui du khi-deux : l\'attendu 3,68 passerait, et les non-diabétiques auraient la p-valeur du khi-deux (0,238), qui n\'est pas fiable.'],
            ['0.05', '0,05 est le risque α, pas un effectif : tous les attendus le dépassent, et les non-diabétiques auraient la p-valeur du khi-deux (0,238).']],
          ['fisher.test', ['chisq.test', 'Ce serait le khi-deux dans les deux branches : les non-diabétiques auraient 0,238, alors que ses conditions ne sont pas remplies.'],
            ['t.test', 't.test compare des moyennes de nombres : sur des colonnes OUI / NON, R s\'arrête (« Calling var(x) on a factor x is defunct »).']]
        ],
        indices: ['Les deux seuils : 50 pour l\'effectif total, 5 pour chaque effectif attendu.', 'Sinon, le test exact de Fisher.'],
        ex: '8,98e-96 (khi-deux : S et I liées sur les 10 000 patients) ; 0,905 (khi-deux : chez les diabétiques, pas de lien démontré) ; 0,181 (Fisher : un attendu vaut 3,68). L\'avertissement « Chi-squared approximation may be incorrect » vient de la ligne expected sur les non-diabétiques : la fonction passe justement à Fisher.' } },
      scene: (S, r) => aiguillage(S, { res: r.repondu ? [
        ['S, I · diabete', `khi-deux : ${pv(8.98304e-96)}`, VERT], ['S, I · diabeteDoui', `khi-deux : ${pv(0.9053318)}`, VERT],
        ['S, I · diabeteDnon', `Fisher : ${pv(0.1813274)}`, VIOLET]] : [] }) },

    { titre: 'Lire le résultat',
      cours: [
        { texte: '<p>Pour lire une p-valeur de <code>indepTest</code>, il faut savoir quelle branche a tourné : l\'aiguillage le dit.</p>',
          faire: 'Suis le chemin des non-diabétiques.', action: { bouton: 'Aiguiller' },
          scene: (S, c) => aiguillage(S, c.fait ? { nom: 'S, I · diabeteDnon', n: 4975, min: 3.678 } : {}) }
      ],
      q: { p: 'Chez les non-diabétiques, n = 4975, le plus petit attendu vaut 3,68, et <code>indepTest("S", "I", diabeteDnon)</code> = 0,181. Quel test a tourné, et que conclure au risque 5 % ?', colonne: true, o: [
        ['Fisher, car un attendu est inférieur à 5 ; p = 0,181 &gt; 0,05 : on conserve H₀, pas de lien démontré entre S et I.', true, 'Les deux conditions doivent être vraies (&amp;&amp;) : l\'attendu 3,68 suffit à envoyer vers Fisher, même avec n = 4975.'],
        ['Le khi-deux, car n ≥ 50 ; pas de lien démontré.', false, 'Il faut aussi que tous les attendus dépassent 5 : avec 3,68, la fonction passe à Fisher.'],
        ['Fisher ; p = 0,181, donc S et I sont liées.', false, 'p &gt; 0,05 : on ne rejette pas H₀ (indépendance). On ne montre pas de lien.']] },
      scene: (S) => aiguillage(S, { nom: 'S, I · diabeteDnon', n: 4975, min: 3.678 }) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais tester l\'indépendance quand le khi-deux n\'est pas permis, et ta fonction choisit seule le bon test.'
        + H.cle('Khi-deux interdit (n &lt; 50 ou un attendu ≤ 5) : test exact, sans condition sur les effectifs. 2 × 2 : <code>fisher.test(tab)</code> '
          + '(loi hypergéométrique) ou <code>barnard.test(tab[1, 1], tab[2, 1], tab[1, 2], tab[2, 2])</code> du paquet Barnard (lire Two sided). '
          + 'Plus grand (Fisher-Freeman-Halton), trop de tableaux : <code>set.seed(123)</code> puis '
          + '<code>fisher.test(tab, simulate.p.value = TRUE, B = 500000)</code>. <code>chisq.test(tab, simulate.p.value = TRUE)</code> simule aussi, sans Yates. '
          + 'Ta fonction : <code>if ((n &gt;= 50) &amp;&amp; (all(expected &gt; 5) == TRUE))</code> le khi-deux, sinon <code>stats::fisher.test</code>.'),
      scene: (S) => aiguillage(S, { res: [['S, I · diabete', 'khi-deux : 8,98e-96', VERT], ['S, I · diabeteDoui', 'khi-deux : 0,9053', VERT], ['S, I · diabeteDnon', 'Fisher : 0,1813', VIOLET]] }) }
  ]
});

})();
