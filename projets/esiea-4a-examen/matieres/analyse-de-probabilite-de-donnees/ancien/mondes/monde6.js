/* Monde 6 · Variables qualitatives — cours 6, association de deux variables qualitatives : niveaux 1 à 4.
   Source : APD_S8_Association_variables_qualitatives (1).ipynb (« S8 association ») : introduction, description et
   procédure du test du khi-deux d'indépendance, correction de Yates, étude des résidus, tests exacts de Fisher, de
   Barnard et de Fisher-Freeman-Halton, mise en pratique, cas 1 à 4. Page de cours correspondante : projet campus,
   cours/06-association-variables-qualitatives.md (sections 1 à 9).
   Toutes les sorties R affichées ont été exécutées avec Rscript (R 4.6.1), sauf barnard.test (package Barnard absent :
   sortie recopiée du notebook) ; les graphiques vcd::assoc et vcd::mosaic (package vcd absent) sont seulement cités.
   Écarts relevés dans le notebook, signalés dans les étapes concernées :
   - Fisher-Freeman-Halton simulé : texte 0,000194, cellule 0,000168 (retrouvé en R avec set.seed(123)) ;
   - khi-deux simulé sur yeux × cheveux : texte 0,000500, cellule 0,0009995 (retrouvé en R à la suite du même set.seed) ;
   - légende des mosaïques : « rouge : valeur absolue des résidus inférieure 2 », à lire « résidu inférieur à −2 » ;
   - H₁ du cas 3 écrite « indépendants » au lieu de « associés » ; sorties « data: exo41 » au lieu de exo1 ;
   - D(γ) : second produit écrit pour j = 1..h au lieu de j = 1..k ;
   - barplot des résidus (cellule 29) : noms rangés ligne par ligne, valeurs colonne par colonne (as.vector) ;
     sans effet sur ce 2 × 2 car les signes coïncident.
   Les probabilités hypergéométriques dessinées (HYP) viennent de dhyper(17:32, 40, 15, 32) en R (contrôle seulement,
   jamais affichées comme chiffres) ; leur somme sur les tableaux au plus aussi probables que l'observé vaut 0,01304. */
(() => {
const { D, H } = JEU;
const VERT = '#15803d', BLEU = '#2554c7', ROUGE = '#b42318', ORANGE = '#b45309', VIOLET = '#6d28d9', ENCRE = '#1b2440', GRIS = '#55607a';
const vu = (r, k) => r.i > k || (r.i === k && r.repondu);
const neuf = (r, k) => (r.i === k && r.repondu ? 'new' : '');
const ecrit = (x, y, s, taille = 15, c = ENCRE, o = '') => D.txt(x, y, s, `font-size="${taille}" font-weight="800" fill="${c}" ${o}`);
const mono = (x, y, s, taille = 13, c = ENCRE, o = '') => D.txt(x, y, s, `font-size="${taille}" font-weight="700" fill="${c}" ${D.MONO} ${o}`);

/* fait apparaître des morceaux de SVG l'un après l'autre si anim ; sinon les pose tous, sans attendre */
async function montre(S, morceaux, anim, ms = 300) {
  const els = [];
  for (const m of morceaux) {
    if (!m) continue;
    const el = S.dessine(`<g>${m}</g>`); els.push(el);
    if (anim) await S.apparait(el, ms);
  }
  return els;
}

/* ---------- tableau de contingence en SVG ----------
   o = { x, y, lw (colonne des noms), cw, ch, hh (ligne d'en-tête), lignes, cols, coin, marges (true), taille }
   T.cadre : les cases vides et les en-têtes ; T.n(i, j, texte) : nombre dans une case (i = I ou j = J : les marges) ;
   T.sous : petit texte sous le nombre ; T.halo, T.fond : surlignages ; T.cle : zone cliquable data-k. */
function tab(o) {
  const lw = o.lw ?? 150, cw = o.cw ?? 120, ch = o.ch ?? 56, hh = o.hh ?? 42, x = o.x ?? 380, y = o.y ?? 50;
  const L = o.lignes, C = o.cols, I = L.length, J = C.length, M = o.marges !== false;
  const X = j => x + lw + j * cw, Y = i => y + hh + i * ch;
  const T = {
    X, Y, I, J, cw, ch, x, y, lw, hh,
    w: lw + (J + (M ? 1 : 0)) * cw, h: hh + (I + (M ? 1 : 0)) * ch,
    cx: j => X(j) + cw / 2, cy: i => Y(i) + ch / 2,
    n: (i, j, s, c = {}) => D.txt(T.cx(j), T.cy(i) + (c.dy ?? 8), s, `font-size="${c.taille || o.taille || 22}" font-weight="800" fill="${c.couleur || ENCRE}" pointer-events="none"`),
    sous: (i, j, s, c = {}) => D.txt(T.cx(j), T.cy(i) + (c.dy ?? 22), s, `font-size="${c.taille || 12.5}" font-weight="700" fill="${c.couleur || GRIS}" pointer-events="none"`),
    halo: (i, j, c = '#ffd84d', op = 0.55) => `<rect x="${X(j) + 3}" y="${Y(i) + 3}" width="${cw - 6}" height="${ch - 6}" rx="9" fill="${c}" opacity="${op}" pointer-events="none"/>`,
    fond: (i, j, c, op = 1) => `<rect x="${X(j) + 1}" y="${Y(i) + 1}" width="${cw - 2}" height="${ch - 2}" fill="${c}" opacity="${op}" pointer-events="none"/>`,
    cle: (i, j, k) => `<g data-k="${k}"><rect class="cadre" x="${X(j) + 2}" y="${Y(i) + 2}" width="${cw - 4}" height="${ch - 4}" rx="8" fill="#fff" fill-opacity="0"/></g>`
  };
  const bord = (xx, yy, w, h, f) => `<rect x="${xx}" y="${yy}" width="${w}" height="${h}" fill="${f}" stroke="#b9c4d8" stroke-width="1.5"/>`;
  const ent = 'font-size="15" font-weight="800" fill="#14532d"', tot = 'font-size="14" font-weight="800" fill="#55607a"';
  let h = bord(x, y, lw, hh, '#dcfce7') + (o.coin ? D.txt(x + lw / 2, y + hh / 2 + 5, o.coin, 'font-size="12.5" font-weight="700" fill="#33415f"') : '');
  C.forEach((c, j) => { h += bord(X(j), y, cw, hh, '#dcfce7') + D.txt(T.cx(j), y + hh / 2 + 5, c, ent); });
  if (M) h += bord(X(J), y, cw, hh, '#eef1f7') + D.txt(T.cx(J), y + hh / 2 + 5, 'Total', tot);
  L.forEach((l, i) => {
    h += bord(x, Y(i), lw, ch, '#dcfce7') + D.txt(x + lw / 2, T.cy(i) + 5, l, ent);
    C.forEach((_, j) => { h += bord(X(j), Y(i), cw, ch, '#fff'); });
    if (M) h += bord(X(J), Y(i), cw, ch, '#f4f7fc');
  });
  if (M) {
    h += bord(x, Y(I), lw, ch, '#eef1f7') + D.txt(x + lw / 2, T.cy(I) + 5, 'Total', tot);
    for (let j = 0; j <= J; j++) h += bord(X(j), Y(I), cw, ch, '#f4f7fc');
  }
  T.cadre = `<g>${h}</g>`;
  return T;
}
const valeurs = (T, M, c) => M.flatMap((l, i) => l.map((s, j) => (s === '' || s == null ? '' : T.n(i, j, s, c)))).join('');
const bords = (T, tl, tc, n, c = { couleur: GRIS }) => tl.map((s, i) => T.n(i, T.J, s, c)).join('') + tc.map((s, j) => T.n(T.I, j, s, c)).join('') + (n != null ? T.n(T.I, T.J, n, c) : '');
const cles = (T, prefixe) => { let h = ''; for (let i = 0; i < T.I; i++) for (let j = 0; j < T.J; j++) h += T.cle(i, j, `${prefixe}${i}${j}`); return h; };

/* ---------- console R, avec des lignes surlignées (o.surl) ---------- */
async function consoleR(S, o, anim) {
  const cfg = { x: 40, y: 30, w: 600, taille: 13, ...o };
  const g = await APD.taper(S, cfg, anim);
  if (o.surl != null) [].concat(o.surl).forEach(i => S.dessine(`<rect x="${cfg.x + 8}" y="${cfg.y + 35 + i * 21}" width="${cfg.w - 16}" height="20" rx="5" fill="#ffd84d" opacity=".35"/>`));
  return g;
}

/* ---------- échelle des p-valeurs : barres horizontales et seuils α ---------- */
function echelleP(items, alphas, o = {}) {
  const x0 = o.x0 ?? 230, w = o.w ?? 600, max = o.max ?? 0.06, y0 = o.y0 ?? 80, pas = o.pas ?? 56;
  const X = p => x0 + p / max * w, yb = y0 + items.length * pas;
  let h = `<path d="M${x0} ${yb}H${x0 + w + 10}" stroke="#55607a" stroke-width="2"/>`;
  for (let k = 0; k <= Math.round(max / 0.01); k++) h += `<path d="M${X(k / 100)} ${yb}v7" stroke="#55607a" stroke-width="2"/>` + D.txt(X(k / 100), yb + 24, APD.num(k / 100), 'font-size="13" fill="#33415f"');
  items.forEach(([nom, p, t, c = BLEU], k) => {
    const y = y0 + k * pas + 10;
    h += ecrit(x0 - 12, y + 21, nom, 15, ENCRE, 'text-anchor="end"') + `<rect x="${x0}" y="${y}" width="${Math.max(2, X(p) - x0).toFixed(1)}" height="30" rx="5" fill="${c}"/>` + ecrit(X(p) + 8, y + 21, t, 14, c, 'text-anchor="start"');
  });
  alphas.forEach(([a, lab]) => { h += `<path d="M${X(a)} ${y0 - 6}V${yb}" stroke="${ROUGE}" stroke-width="2.5" stroke-dasharray="6 5"/>` + ecrit(X(a), y0 - 14, lab, 14, ROUGE); });
  return h;
}

/* ---------- cartes (rectangles de texte) ---------- */
const carte = (x, y, w, h, titre, sous, c, on = false) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${on ? '#fff7d6' : '#fff'}" stroke="${c}" stroke-width="${on ? 4 : 2.5}"/>`
  + ecrit(x + w / 2, y + (sous ? h / 2 - 4 : h / 2 + 6), titre, 16, c) + (sous ? D.txt(x + w / 2, y + h / 2 + 19, sous, 'font-size="13.5" font-weight="600" fill="#33415f"') : '') + '</g>';

/* =====================================================================
   Les données du prof
   ===================================================================== */
/* souris (Essenberg, Science, 1952) */
const LIG = ['Contrôle', 'Traitement'], COL = ['Présente', 'Absente'];
const OBS = [[19, 13], [21, 2]], TL = [32, 23], TC = [40, 15];
const ATT = [['23,27', '8,73'], ['16,73', '6,27']];
const IND = [['₁,₁', '₁,₂'], ['₂,₁', '₂,₂']];
const marges = (T, c) => bords(T, TL, TC, 55, c);
const tabS = (o = {}) => tab({ x: 380, y: 50, lw: 150, cw: 115, ch: 58, hh: 42, lignes: LIG, cols: COL, coin: 'Groupe ↓ · Tumeur →', ...o });

/* sorties R (Rscript, R 4.6.1) */
const R_TAB = ['tab_souris <- matrix(c(19, 13,', '                       21,  2),', '                     nrow = 2, byrow = TRUE,', '                     dimnames = list(',
  '                       Groupe = c("Contrôle", "Traitement"),', '                       Tumeur = c("Présente", "Absente")', '                     ))', 'tab_souris'];
const S_TAB = ['            Tumeur', 'Groupe       Présente Absente', '  Contrôle         19      13', '  Traitement       21       2'];
const C_TAB = ['> tab_souris <- matrix(c(19, 13,', '+                        21,  2),', '+   nrow = 2, byrow = TRUE,', '+   dimnames = list(Groupe = c("Contrôle", "Traitement"),',
  '+                   Tumeur = c("Présente", "Absente")))', '> tab_souris', ...S_TAB];
const S_EXP = ['            Tumeur', 'Groupe       Présente  Absente', '  Contrôle   23.27273 8.727273', '  Traitement 16.72727 6.272727'];
const S_CHI = ["\tPearson's Chi-squared test", '', 'data:  tab_souris', 'X-squared = 6.8781, df = 1, p-value = 0.008726'];
const S_YATES = ["\tPearson's Chi-squared test with Yates' continuity correction", '', 'data:  tab_souris', 'X-squared = 5.3625, df = 1, p-value = 0.02057'];
const S_RES = ['            Tumeur', 'Groupe         Présente   Absente', '  Contrôle   -0.8856896  1.446325', '  Traitement  1.0447024 -1.705992'];
const S_STD = ['            Tumeur', 'Groupe        Présente   Absente', '  Contrôle   -2.622616  2.622616', '  Traitement  2.622616 -2.622616'];
const S_FISHER = ["\tFisher's Exact Test for Count Data", '', 'data:  tab_souris', 'p-value = 0.01304', 'alternative hypothesis: true odds ratio is not equal to 1',
  '95 percent confidence interval:', ' 0.01398385 0.76252223', 'sample estimates:', 'odds ratio ', ' 0.1438935 '];
/* package Barnard absent : sortie recopiée du notebook (cellule 38) */
const S_BARNARD = ["Barnard's Unconditional Test", '', '           Treatment I Treatment II', 'Outcome I           19           21', 'Outcome II          13            2', '',
  'Null hypothesis: Treatments have no effect on the outcomes', 'Score statistic = 2.62262', 'Nuisance parameter = 0.194 (One sided), 0.615 (Two sided)',
  'P-value = 0.0052676 (One sided), 0.00938447 (Two sided)'];
const S_EXO1 = ["\tPearson's Chi-squared test", '', 'data:  exo1', 'X-squared = 28.491, df = 2, p-value = 6.505e-07'];
const S_EXO2 = ["\tPearson's Chi-squared test", '', 'data:  exo2', 'X-squared = 0.66194, df = 2, p-value = 0.7182'];
const S_EXO3 = ["\tPearson's Chi-squared test", '', 'data:  exo3', 'X-squared = 130.31, df = 2, p-value < 2.2e-16'];

/* yeux × cheveux */
const LY = ['Marron', 'Noisette', 'Vert', 'Bleu'], CY = ['Brun', 'Châtain', 'Roux', 'Blond'];
const OBSY = [[14, 24, 5, 1], [3, 11, 3, 2], [1, 6, 3, 3], [4, 17, 4, 19]], TLY = [44, 19, 13, 44], TCY = [22, 58, 15, 25];
const EXPY = [[8.07, 21.27, 5.50, 9.17], [3.48, 9.18, 2.38, 3.96], [2.38, 6.28, 1.62, 2.71], [8.07, 21.27, 5.50, 9.17]];
const S_YEUX_EXP = ['          Cheveux', 'Yeux       Brun Châtain Roux Blond', '  Marron   8.07   21.27 5.50  9.17', '  Noisette 3.48    9.18 2.38  3.96',
  '  Vert     2.38    6.28 1.62  2.71', '  Bleu     8.07   21.27 5.50  9.17'];
const S_FFH = ["\tFisher's Exact Test for Count Data with simulated p-value (based on", '\t5e+05 replicates)', '', 'data:  tab_yeux_cheveux', 'p-value = 0.000168', 'alternative hypothesis: two.sided'];
const S_CHISIM = ["\tPearson's Chi-squared test with simulated p-value (based on 2000", '\treplicates)', '', 'data:  tab_yeux_cheveux', 'X-squared = 29.471, df = NA, p-value = 0.0009995'];
const tabY = (o = {}) => tab({ x: 150, y: 36, lw: 110, cw: 100, ch: 50, hh: 40, lignes: LY, cols: CY, coin: 'Yeux ↓ · Cheveux →', taille: 19, ...o });

/* loi hypergéométrique du nombre de tumeurs du groupe Contrôle sous H0 : dhyper(17:32, 40, 15, 32), R */
const HYP = [[17, 0.000048], [18, 0.000911], [19, 0.007386], [20, 0.033604], [21, 0.096012], [22, 0.182422], [23, 0.237942], [24, 0.216697],
  [25, 0.138686], [26, 0.062231], [27, 0.019361], [28, 0.004086], [29, 0.000564], [30, 0.000048], [31, 0.000002], [32, 0]];
const QUEUE = k => k <= 19 || k >= 28;   // tableaux au plus aussi probables que l'observé (k = 19)

/* =====================================================================
   Scènes communes aux souris
   ===================================================================== */
const SOURIS = expo => `<path d="M-11 2q-8 2 -10 -5" fill="none" stroke="#7c89a8" stroke-width="1.6" stroke-linecap="round"/><ellipse rx="11" ry="7" fill="${expo ? '#e2e8f0' : '#fff'}" stroke="#7c89a8" stroke-width="1.6"/><circle cx="9" cy="-6" r="3.6" fill="${expo ? '#e2e8f0' : '#fff'}" stroke="#7c89a8" stroke-width="1.6"/><circle cx="12.5" cy="-1" r="1.4" fill="${ENCRE}"/>`;
const posS = (k, y0) => [52 + (k % 8) * 36, y0 + Math.floor(k / 8) * 30];
const corps = (n, y0, expo) => Array.from({ length: n }, (_, k) => { const [x, y] = posS(k, y0); return `<g transform="translate(${x} ${y})">${SOURIS(expo)}</g>`; }).join('');
const tumeurs = (n, y0) => Array.from({ length: n }, (_, k) => { const [x, y] = posS(k, y0); return `<circle cx="${x - 1}" cy="${y}" r="4.2" fill="${ROUGE}"/>`; }).join('');
async function scSouris(S, anim) {
  const T = tabS();
  S.dessine(`<g>${ecrit(34, 66, 'Contrôle · 32 souris', 15, ENCRE, 'text-anchor="start"')}${ecrit(34, 236, 'Traitement (fumée) · 23 souris', 15, ENCRE, 'text-anchor="start"')}
    <circle cx="44" cy="372" r="5" fill="${ROUGE}"/>${ecrit(56, 377, 'tumeur au poumon', 14, GRIS, 'text-anchor="start"')}${T.cadre}</g>`);
  await montre(S, [corps(32, 92, false), corps(23, 262, true), tumeurs(19, 92), T.n(0, 0, 19) + T.n(0, 1, 13), tumeurs(21, 262), T.n(1, 0, 21) + T.n(1, 1, 2), marges(T)], anim, 380);
}
/* observé et théorique côte à côte */
function deuxTab(o = {}) {
  const base = { y: 64, lw: 104, cw: 84, ch: 52, hh: 40, lignes: LIG, cols: COL, taille: 19 };
  const A = tab({ ...base, x: 40, coin: 'm (observé)' }), B = tab({ ...base, x: 500, coin: 'c (théorique)' });
  const hm = T => (o.halo ? [0, 1].map(i => T.halo(i, 2, '#fde68a')).join('') + [0, 1, 2].map(j => T.halo(2, j, '#fde68a')).join('') : '');
  const svg = A.cadre + B.cadre + hm(A) + hm(B) + ecrit(A.x + A.w / 2, 50, 'Observé', 17) + ecrit(B.x + B.w / 2, 50, 'Sous l\'indépendance', 17, BLEU)
    + valeurs(A, OBS) + marges(A) + valeurs(B, o.theo ? ATT : [['?', '?'], ['?', '?']], { couleur: BLEU }) + marges(B);
  return { A, B, svg };
}

/* =====================================================================
   Niveau 1 · Le tableau de contingence — variables qualitatives, loi conjointe, trois questions, méthode, pourquoi un
   test, tableau et notation m_{i,j}, marges, saisie en R (matrix, byrow, dimnames), règle du produit, effectif
   théorique c_{i,j} (case par case), tableau théorique (non entier, mêmes marges), $expected.
   S8 association : introduction (cellules 2-9), description du test (12-14), cellules 10-11 et 27.
   ===================================================================== */
function dossier1(r) {
  let d = H.champ('Échantillon', '55 souris (Essenberg, 1952)') + H.champ('X : groupe', 'Contrôle · Traitement') + H.champ('Y : tumeur', 'Présente · Absente');
  if (vu(r, 1)) d += H.champ('Nature', 'deux variables qualitatives', neuf(r, 1));
  let t = '';
  if (vu(r, 4)) t += H.champ('Effectifs m<sub>i,j</sub>', '19 · 13 · 21 · 2', neuf(r, 4));
  if (vu(r, 5)) t += H.champ('Marges', 'lignes 32, 23 · colonnes 40, 15', neuf(r, 5)) + H.champ('Total', 'n = m<sub>•,•</sub> = 55', neuf(r, 5));
  if (vu(r, 7)) t += H.champ('Dans R', 'matrix(…, nrow = 2, byrow = TRUE)', neuf(r, 7));
  let c = '';
  if (vu(r, 8)) c += H.champ('Règle du produit', 'P(i et j) = P(i) × P(j)', neuf(r, 8));
  if (vu(r, 9)) c += H.champ('Effectif théorique', 'c<sub>i,j</sub> = m<sub>i,•</sub> × m<sub>•,j</sub> / n', neuf(r, 9));
  if (vu(r, 10)) c += H.champ('Tableau théorique', '23,27 · 8,73 · 16,73 · 6,27', neuf(r, 10));
  if (vu(r, 13)) c += H.champ('Dans R', 'chisq.test(tab_souris)$expected', neuf(r, 13));
  return H.env('data', 'Les données', 'ce qu\'on observe', d) + (t ? H.env('paquet', 'Le tableau', 'effectifs observés', t) : '')
    + (c ? H.env('trame', 'Sous l\'indépendance', 'effectifs théoriques', c) : '') + (r.i < 4 ? H.vide('Le tableau et ses effectifs s\'ajouteront ici.') : '');
}
function scVariables(S, r) {
  const boite = (x, titre, mods, c) => `<rect x="${x}" y="34" width="380" height="128" rx="18" fill="#fff" stroke="${c}" stroke-width="3"/>${ecrit(x + 190, 70, titre, 19, c)}`
    + mods.map((m, k) => `<rect x="${x + 25 + k * 170}" y="92" width="160" height="46" rx="23" fill="#f0fdf4" stroke="${c}" stroke-width="2"/>${ecrit(x + 105 + k * 170, 121, m, 16)}`).join('');
  let h = boite(50, 'X = groupe', LIG, VERT) + boite(470, 'Y = tumeur', COL, BLEU);
  ['moyenne', 'variance', 'corrélation'].forEach((m, k) => { const x = 190 + k * 260; h += ecrit(x, 222, m, 20, GRIS) + `<path d="M${x - 64} 215h128" stroke="${ROUGE}" stroke-width="4" stroke-linecap="round"/>`; });
  if (r.repondu) {
    h += ecrit(450, 282, 'Il reste la loi conjointe : P(X = i et Y = j)', 18, VERT);
    ['Contrôle et Présente', 'Contrôle et Absente', 'Traitement et Présente', 'Traitement et Absente'].forEach((m, k) => {
      const x = 30 + k * 212; h += `<rect x="${x}" y="306" width="200" height="44" rx="12" fill="#ecfdf3" stroke="${VERT}" stroke-width="2"/>${ecrit(x + 100, 333, m, 13.5)}`;
    });
  }
  S.dessine(`<g>${h}</g>`);
}
function scMethode(S) {
  const { A, B, svg } = deuxTab({ theo: false });
  S.dessine(`<g>${svg}${D.fleche(A.x + A.w + 14, 160, B.x - 14, 160, { couleur: VERT, ep: 4 })}${D.fleche(B.x - 14, 184, A.x + A.w + 14, 184, { couleur: VERT, ep: 4 })}${ecrit(448, 146, 'comparer', 15, VERT)}
    ${ecrit(450, 320, 'identiques → X et Y indépendantes', 18, VERT)}${ecrit(450, 354, 'différents → X et Y ne sont pas indépendantes', 18, ROUGE)}</g>`);
}
function scTest(S, r) {
  let h = `<rect x="30" y="50" width="330" height="250" rx="40" fill="#f0fdf4" stroke="${VERT}" stroke-width="2.5"/>${ecrit(195, 84, 'Population : toutes les souris', 16, VERT)}`;
  for (let k = 0; k < 24; k++) h += `<g transform="translate(${80 + (k % 6) * 48} ${125 + Math.floor(k / 6) * 44}) scale(.8)">${SOURIS(k % 3 === 0)}</g>`;
  h += D.fleche(372, 165, 480, 165, { couleur: ENCRE, ep: 4, label: '55 souris' });
  const T = tab({ x: 492, y: 60, lw: 104, cw: 84, ch: 50, hh: 38, lignes: LIG, cols: COL, coin: 'observé', taille: 19 });
  h += T.cadre + valeurs(T, OBS) + marges(T) + ecrit(450, 372, 'échantillon + erreurs de mesure → un écart, même sans aucun lien', 16, ORANGE);
  S.dessine(`<g>${h}</g>`);
  if (r.repondu) S.dessine(APD.tampon(668, 300, 'UN TEST TRANCHE', VERT));
}
function scNotation(S, r) {
  const T = tabS();
  let h = T.cadre + (r.repondu ? T.halo(1, 0) : '') + valeurs(T, OBS, { dy: 4 }) + marges(T);
  const lab = (i, j) => T.sous(i, j, 'm' + IND[i][j], { dy: 24, couleur: VERT });
  h += r.repondu ? [0, 1].flatMap(i => [0, 1].map(j => lab(i, j))).join('') : lab(0, 1);
  h += ecrit(T.x - 12, T.cy(0) + 5, 'i = 1', 14, VERT, 'text-anchor="end"') + ecrit(T.x - 12, T.cy(1) + 5, 'i = 2', 14, VERT, 'text-anchor="end"')
    + ecrit(T.cx(0), T.y - 8, 'j = 1', 14, BLEU) + ecrit(T.cx(1), T.y - 8, 'j = 2', 14, BLEU)
    + ecrit(170, 120, 'X → les lignes (I = 2)', 17, VERT) + ecrit(170, 160, 'Y → les colonnes (J = 2)', 17, BLEU)
    + ecrit(170, 220, 'case (i, j) : effectif m', 15) + ecrit(170, 244, 'i = ligne, j = colonne', 14, GRIS) + cles(T, 'c');
  S.dessine(`<g>${h}</g>`);
}
async function scMarges(S, r) {
  const T = tabS(), g = { couleur: GRIS, dy: 4 };
  let h = T.cadre + valeurs(T, OBS) + T.n(0, 2, 32, g) + T.sous(0, 2, 'm₁,•') + T.n(1, 2, 23, g) + T.sous(1, 2, 'm₂,•')
    + T.n(2, 1, 15, g) + T.sous(2, 1, 'm•,₂') + T.n(2, 2, 55, g) + T.sous(2, 2, 'm•,• = n') + ecrit(185, 140, 'les marges :', 17, VERT) + ecrit(185, 170, 'totaux des lignes', 15) + ecrit(185, 196, 'et des colonnes', 15);
  if (!r.repondu) { S.dessine(`<g>${h}${T.halo(2, 0)}${T.n(2, 0, '?', { couleur: ROUGE })}</g>`); return; }
  S.dessine(`<g>${h}</g>`);
  const hl = S.dessine(`<g>${T.halo(0, 0, '#bbf7d0')}${T.halo(1, 0, '#bbf7d0')}</g>`);
  const f = S.dessine(`<g>${ecrit(T.x + T.w / 2, 320, 'm•,₁ = 19 + 21 = 40', 22, VERT)}</g>`);
  if (r.anim) { await S.apparait(hl, 300); await S.apparait(f, 300); }
  const v = S.dessine(`<g>${T.halo(2, 0)}${T.n(2, 0, 40, { couleur: VERT, dy: 4 })}${T.sous(2, 0, 'm•,₁')}</g>`);
  if (r.anim) await S.apparait(v, 400);
}
/* petite grille 2 × 2 avec l'ordre de remplissage */
const grilleMini = (x, y, titre, c) => ecrit(x + 70, y - 14, titre, 14, c) + [0, 1].flatMap(i => [0, 1].map(j => `<rect x="${x + j * 70}" y="${y + i * 50}" width="70" height="50" fill="#fff" stroke="#b9c4d8" stroke-width="1.5"/>`)).join('');
function casesMini(x, y, vals, ordre, c) {
  const l = [];
  [0, 1].forEach(i => [0, 1].forEach(j => {
    const xx = x + j * 70, yy = y + i * 50;
    l[ordre[i][j] - 1] = `${ecrit(xx + 40, yy + 33, vals[i][j], 20)}<circle cx="${xx + 13}" cy="${yy + 13}" r="9" fill="${c}"/>${ecrit(xx + 13, yy + 17.5, ordre[i][j], 11, '#fff')}`;
  }));
  return l;
}
async function scMatrix(S, r) {
  APD.taper(S, { x: 20, y: 30, w: 530, taille: 12.5, lignes: C_TAB }, false);
  S.dessine(`<g>${grilleMini(640, 70, 'byrow = TRUE : ligne par ligne', VERT)}${casesMini(640, 70, [[19, 13], [21, 2]], [[1, 2], [3, 4]], VERT).join('')}</g>`);
  if (!r.repondu) return;
  S.dessine(`<g>${grilleMini(640, 250, 'sans byrow : colonne par colonne', BLEU)}</g>`);
  await montre(S, casesMini(640, 250, [[19, 21], [13, 2]], [[1, 3], [2, 4]], BLEU), r.anim, 320);
}
function scSaisieMatrix(S, r) {
  S.dessine(`<g>${grilleMini(680, 120, 'à obtenir', VERT)}${casesMini(680, 120, [[19, 13], [21, 2]], [[1, 2], [3, 4]], VERT).join('')}</g>`);
  return APD.taper(S, { x: 30, y: 90, w: 580, lignes: r.repondu ? ['> matrix(c(19, 13, 21, 2), nrow = 2, byrow = TRUE)', '     [,1] [,2]', '[1,]   19   13', '[2,]   21    2'] : ['> '] }, r.anim);
}
function scProduit(S, r) {
  const T = tabS(), g = { couleur: GRIS };
  let h = T.cadre + T.n(0, 2, 32, { ...g, dy: 2 }) + T.sous(0, 2, 'P ≈ 32/55', { couleur: VERT }) + T.n(1, 2, 23, g)
    + T.n(2, 0, 40, { ...g, dy: 2 }) + T.sous(2, 0, 'P ≈ 40/55', { couleur: BLEU }) + T.n(2, 1, 15, g) + T.n(2, 2, 55, g) + T.halo(0, 0);
  h += r.repondu ? T.n(0, 0, '≈ 0,423', { taille: 18, dy: 2, couleur: VERT }) + T.sous(0, 0, '32/55 × 40/55', { couleur: VERT }) : T.n(0, 0, '?', { couleur: ROUGE });
  h += ecrit(185, 150, 'fréquences marginales :', 16, VERT) + ecrit(185, 178, 'total ÷ 55', 15);
  h += ecrit(450, 330, 'Sous l\'indépendance : P(Contrôle et Présente) = P(Contrôle) × P(Présente)', 15);
  S.dessine(`<g>${h}</g>`);
}
/* calcule c_{i,j} dans la scène : surligne les deux marges et le total, écrit le calcul, puis la valeur */
async function calcCase(S, T, i, j, anim, garder) {
  const hl = `<g>${T.halo(i, T.J)}${T.halo(T.I, j)}${T.halo(T.I, T.J, '#fde68a')}</g>`;
  const f = `<g>${ecrit(T.x + T.w / 2, 320, `c${IND[i][j]} = ${TL[i]} × ${TC[j]} / 55 = ${ATT[i][j]}`, 24, BLEU)}</g>`;
  const v = `<g>${T.n(i, j, ATT[i][j], { couleur: BLEU })}</g>`;
  if (!anim) { if (garder) { S.dessine(hl); S.dessine(f); } S.dessine(v); return; }
  const a = S.dessine(hl); await S.apparait(a, 280);
  const b = S.dessine(f); await S.apparait(b, 280);
  await S.apparait(S.dessine(v), 320);
  await S.pause(450);
  if (!garder) { a.remove(); b.remove(); }
}
async function scTheo(S, r, mode) {
  const T = tabS();
  S.dessine(`<g>${T.cadre}${marges(T)}${ecrit(185, 120, 'effectif théorique', 17, BLEU)}${ecrit(185, 150, '= total de la ligne', 16)}${ecrit(185, 176, '× total de la colonne', 16)}${ecrit(185, 202, '÷ total général', 16)}</g>`);
  if (mode === 1) {
    if (!r.repondu) { calcCase(S, T, 0, 0, false, true); return; }
    calcCase(S, T, 0, 0, false, false);
    await calcCase(S, T, 0, 1, r.anim, true);
    return;
  }
  if (!r.repondu) {
    [[0, 0], [0, 1], [1, 0]].forEach(([i, j]) => calcCase(S, T, i, j, false, false));
    S.dessine(`<g>${T.halo(1, 2)}${T.halo(2, 1)}${T.halo(2, 2, '#fde68a')}${T.n(1, 1, '?', { couleur: ROUGE })}</g>`);
    return;
  }
  for (const [i, j] of [[0, 0], [0, 1], [1, 0], [1, 1]]) await calcCase(S, T, i, j, r.anim, i === 1 && j === 1);
}
function scDeux(S) {
  const { svg } = deuxTab({ theo: true, halo: true });
  S.dessine(`<g>${svg}${ecrit(450, 318, 'mêmes marges : 32 · 23 · 40 · 15 · 55', 18, ORANGE)}${ecrit(450, 352, 'à l\'intérieur : des comptages (observé), des moyennes attendues (théorique)', 15, GRIS)}</g>`);
}

JEU.niveau('m6-n1', {
  panneauTitre: 'Le dossier',
  description: 'Les souris du prof, leur tableau de contingence, puis le tableau qu\'on aurait sous l\'indépendance, calculé case par case',
  astuce: 'Lis « Le cours » avant de répondre. Le dossier, à droite, garde ce que tu as établi. Flèches ← → pour avancer ou reculer.',
  panneau: dossier1,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `En 1952, une équipe expose des souris à la fumée de cigarette (groupe <b>Traitement</b>) et en garde d'autres à l'abri (groupe <b>Contrôle</b>). Puis elle compte celles qui développent une <b>tumeur au poumon</b> (d'après Essenberg, <i>Science</i>, 1952).
        <p>Ta mission : dire s'il existe une <b>association</b> entre l'exposition à la fumée et l'apparition de la tumeur. Dans ce niveau, tu construis l'outil de base, le <b>tableau de contingence</b>, puis le tableau qu'on aurait si les deux n'avaient <b>aucun lien</b>.</p>`,
      scene: (S, r) => scSouris(S, r.anim) },

    { titre: 'Deux variables qualitatives', source: 'S8 association · introduction',
      texte: 'Chaque souris est décrite par deux informations. Ce ne sont pas des nombres.',
      lecon: H.def('Variable qualitative :', 'ses valeurs sont des catégories, appelées <b>modalités</b>.')
        + '<ul><li><b>X</b> = le groupe, de modalités Contrôle et Traitement ;</li><li><b>Y</b> = la tumeur, de modalités Présente et Absente.</li></ul>'
        + `<p>Avec deux variables qualitatives, <b>les moyennes et les variances n'existent plus</b>, donc le coefficient de corrélation non plus. Il ne reste qu'un élément exploitable : la <b>loi conjointe</b> du couple (X, Y), c'est-à-dire la probabilité de chaque combinaison de modalités.</p>`,
      q: { p: 'Pourquoi ne peut-on pas calculer la moyenne de la variable « groupe » ?', colonne: true, o: [
        ['Ses valeurs sont des catégories, pas des nombres', true, 'On ne peut pas additionner « Contrôle » et « Traitement ». Moyenne, variance et corrélation disparaissent : seule reste la loi conjointe du couple (X, Y).'],
        ['Parce qu\'il n\'y a que 55 souris', false, 'La taille de l\'échantillon n\'y est pour rien : avec un million de souris, « Contrôle » et « Traitement » resteraient des catégories, qu\'on ne peut pas additionner.'],
        ['On peut : il suffit de coder Contrôle = 0 et Traitement = 1', false, 'Ce codage est arbitraire : avec 1 et 2, ou 0 et 10, la « moyenne » changerait. Le cours le dit : avec deux variables qualitatives, moyennes et variances n\'existent plus.']] },
      scene: scVariables },

    { titre: 'Trois questions, une méthode', source: 'S8 association · introduction',
      texte: 'Avec la loi conjointe, le cours pose trois questions naturelles. Ce chapitre traite la première.',
      lecon: `<ol style="margin:4px 0;padding-left:20px"><li>X et Y sont-elles <b>indépendantes</b> ? ← ce chapitre</li><li>Les distributions conditionnelles de Y sachant X sont-elles homogènes ?</li><li>La distribution du couple (X, Y) est-elle proche d'une distribution théorique ?</li></ol>`
        + H.def('La méthode :', '① construire le tableau qu\'on aurait <b>sous l\'hypothèse d\'indépendance</b>, par le produit des fréquences marginales ; ② le <b>comparer</b> au tableau observé.')
        + '<p>Si les deux tableaux sont identiques, les variables sont indépendantes ; s\'ils sont différents, elles ne le sont pas.</p>',
      q: { p: 'Que compare la méthode ?', colonne: true, o: [
        ['Le tableau observé et le tableau qu\'on aurait si X et Y étaient indépendantes', true, 'C\'est tout le principe : on fabrique le tableau « sans lien », puis on mesure l\'écart avec ce qu\'on a observé.'],
        ['Les moyennes des deux groupes', false, 'Il n\'y a pas de moyenne pour des variables qualitatives. On compare deux tableaux d\'effectifs.'],
        ['La ligne Contrôle et la ligne Traitement', false, 'On ne compare pas les lignes entre elles : on compare tout le tableau observé à un tableau théorique construit sous l\'hypothèse d\'indépendance.']] },
      scene: scMethode },

    { titre: 'Pourquoi un test ?', source: 'S8 association · introduction',
      texte: 'Il reste un problème : les deux tableaux ne sont presque jamais identiques.',
      lecon: '<p>Même pour des variables <b>réellement indépendantes</b>, le tableau observé diffère presque toujours du tableau théorique, pour deux raisons :</p><ul><li>on observe un <b>échantillon</b> (55 souris), pas toute la population ;</li><li>il y a des <b>erreurs de mesure</b>.</li></ul>'
        + '<p>Il faut donc un <b>test statistique</b> (monde 3) : il décide si l\'écart dépasse ce que le hasard explique, en maîtrisant les risques d\'erreur.</p>',
      q: { p: 'Le tableau observé diffère un peu du tableau théorique. Que conclure tout de suite ?', colonne: true, o: [
        ['Rien encore : il faut un test pour savoir si l\'écart dépasse le hasard', true, 'Un écart arrive même sans aucun lien, à cause de l\'échantillonnage et des erreurs de mesure. Le test du khi-deux (niveau 2) tranchera.'],
        ['Les variables sont liées, puisque les tableaux diffèrent', false, 'Les tableaux diffèrent presque toujours, même pour des variables indépendantes : l\'échantillon n\'est pas la population. Il faut un test.'],
        ['Les variables sont indépendantes, puisque l\'écart est petit', false, '« Petit » n\'a pas de sens sans référence. Seul un test dit si l\'écart est compatible avec le hasard, avec un risque d\'erreur connu.']] },
      scene: scTest },

    { titre: 'Le tableau de contingence', source: 'S8 association · tableau de données',
      texte: 'Voici l\'outil de base du chapitre, avec ses notations.',
      lecon: H.def('Tableau de contingence :', 'il croise les deux variables : une <b>ligne</b> par modalité de X (I lignes), une <b>colonne</b> par modalité de Y (J colonnes).')
        + '<p>Dans la case de la ligne i et de la colonne j, on écrit l\'<b>effectif observé</b> m<sub>i,j</sub> : le nombre d\'individus qui ont la modalité i de X <b>et</b> la modalité j de Y. Le premier indice est toujours la ligne.</p>'
        + APD.f('m<sub>1,2</sub> = 13 : 13 souris du groupe Contrôle sans tumeur'),
      q: { p: 'Que vaut m<sub>2,1</sub> ? (tu peux cliquer la case)', o: [
        ['21', true, 'Ligne 2 (Traitement), colonne 1 (tumeur présente) : 21 souris exposées ont développé une tumeur.', 'c10'],
        ['13', false, '13, c\'est m<sub>1,2</sub> : ligne 1, colonne 2. Le premier indice donne la ligne, le second la colonne.', 'c01'],
        ['19', false, '19, c\'est m<sub>1,1</sub> : ligne 1 (Contrôle), colonne 1. Il faut la ligne 2.', 'c00'],
        ['2', false, '2, c\'est m<sub>2,2</sub> : la bonne ligne, mais la colonne 2 (tumeur absente). Il faut la colonne 1.', 'c11']] },
      scene: scNotation },

    { titre: 'Les marges', source: 'S8 association · contexte du test',
      texte: 'On ajoute au tableau le total de chaque ligne et de chaque colonne.',
      lecon: '<p>Le <b>point</b> en indice veut dire « somme sur cet indice » :</p>'
        + APD.f('m<sub>i,•</sub> = m<sub>i,1</sub> + … + m<sub>i,J</sub> &nbsp; (total de la ligne i)')
        + APD.f('m<sub>•,j</sub> = m<sub>1,j</sub> + … + m<sub>I,j</sub> &nbsp; (total de la colonne j)')
        + APD.f('m<sub>•,•</sub> = n &nbsp; (effectif total)')
        + '<p>Ces totaux s\'écrivent au bord du tableau : ce sont les <b>marges</b>. Exemple : m<sub>1,•</sub> = 19 + 13 = 32 souris dans le groupe Contrôle.</p>',
      q: { p: 'Que vaut m<sub>•,1</sub>, le nombre total de souris avec une tumeur ?', saisie: {
        verifier: APD.nombre(40, 0, 'Additionne la colonne 1 (tumeur présente), dans les deux groupes.'), aide: 'un nombre entier', essai: '40',
        ex: 'm<sub>•,1</sub> = m<sub>1,1</sub> + m<sub>2,1</sub> = 19 + 21 = 40 souris avec tumeur. De même m<sub>•,2</sub> = 13 + 2 = 15, et n = 40 + 15 = 32 + 23 = 55.' } },
      anim: true, scene: scMarges },

    { titre: 'Le tableau dans R', source: 'S8 association · cellule 10 ; cas 1',
      texte: 'Dans R, un tableau de contingence se saisit comme une matrice.',
      lecon: APD.r(R_TAB, S_TAB)
        + '<ul><li><code>c(19, 13, 21, 2)</code> : les effectifs ;</li><li><code>nrow = 2</code> : deux lignes ;</li><li><code>byrow = TRUE</code> : remplir <b>ligne par ligne</b> ; sans cette option, R remplit <b>colonne par colonne</b> ;</li><li><code>dimnames</code> : les noms des variables et des modalités.</li></ul>'
        + '<p>Les exercices du cours remplissent par colonnes : <code>matrix(c(470, 350, 380, 27, 50, 73), nrow = 3)</code>.</p>',
      q: { p: 'Que donne <code>matrix(c(19, 13, 21, 2), nrow = 2)</code>, sans byrow ?', colonne: true, o: [
        ['Ligne 1 : 19 21 ; ligne 2 : 13 2', true, 'Sans byrow, R remplit la colonne 1 (19, 13), puis la colonne 2 (21, 2). Pour obtenir le tableau des souris par colonnes, il faudrait écrire c(19, 21, 13, 2).'],
        ['Ligne 1 : 19 13 ; ligne 2 : 21 2', false, 'C\'est le résultat avec byrow = TRUE. Sans cette option, R remplit colonne par colonne.'],
        ['Une erreur : il manque byrow', false, 'byrow est facultatif : sans lui, R remplit simplement colonne par colonne.']] },
      anim: true, scene: scMatrix },

    { titre: 'À toi : saisir le tableau', source: 'S8 association · cellule 10',
      texte: 'Tape toi-même l\'appel qui crée le tableau des souris (sans les noms).',
      lecon: '<p>Rappel : <code>matrix(effectifs, nrow = nombre de lignes, byrow = TRUE)</code> remplit ligne par ligne. Les effectifs, ligne par ligne : 19, 13 puis 21, 2.</p>',
      q: { p: 'Écris l\'appel <code>matrix(…)</code> qui range 19, 13, 21, 2 dans un tableau à 2 lignes, ligne par ligne.', saisie: {
        verifier: APD.codeR(['matrix(c(19, 13, 21, 2), nrow = 2, byrow = TRUE)', 'matrix(c(19, 13, 21, 2), 2, byrow = TRUE)', 'matrix(c(19, 13, 21, 2), ncol = 2, byrow = TRUE)',
          'matrix(c(19, 13, 21, 2), nrow = 2, ncol = 2, byrow = TRUE)', 'matrix(c(19, 21, 13, 2), nrow = 2)', 'matrix(c(19, 21, 13, 2), 2)', 'matrix(c(19, 21, 13, 2), ncol = 2)'],
        'La forme : matrix(c(…), nrow = 2, byrow = TRUE).'),
        aide: 'matrix(…)', essai: 'matrix(c(19, 13, 21, 2), nrow = 2, byrow = TRUE)',
        ex: '<code>matrix(c(19, 13, 21, 2), nrow = 2, byrow = TRUE)</code> donne bien 19 13 / 21 2. Sans byrow, il faut donner les effectifs colonne par colonne : <code>c(19, 21, 13, 2)</code>.' } },
      anim: true, scene: scSaisieMatrix },

    { titre: 'Sous l\'indépendance : la règle du produit', source: 'S8 association · introduction ; cours 2',
      texte: 'Construisons le tableau qu\'on aurait si X et Y étaient indépendantes.',
      lecon: '<p>Cours 2 : deux événements A et B sont <b>indépendants</b> quand</p>' + APD.f('P(A et B) = P(A) × P(B)')
        + '<p>On estime la probabilité de chaque modalité par sa <b>fréquence marginale</b> : P(Contrôle) ≈ 32/55 et P(Présente) ≈ 40/55. Sous l\'indépendance, la probabilité d\'être dans la case (Contrôle, Présente) est donc estimée par leur <b>produit</b>.</p>',
      q: { p: 'Sous l\'hypothèse d\'indépendance, comment estime-t-on P(Contrôle et Présente) ?', colonne: true, o: [
        [`${APD.frac('32', '55')} × ${APD.frac('40', '55')}`, true, '32/55 × 40/55 ≈ 0,423 : le produit des deux fréquences marginales, comme le veut la règle du produit.'],
        [APD.frac('19', '55'), false, '19/55 est la fréquence <b>observée</b> de la case. Justement, on veut la comparer à ce qu\'on aurait sous l\'indépendance : elle ne sert pas à construire le tableau théorique.'],
        [APD.frac('19', '32'), false, '19/32 est la proportion de tumeurs dans le groupe Contrôle : une fréquence conditionnelle, observée. La règle du produit n\'utilise que les marges.']] },
      scene: scProduit },

    { titre: 'L\'effectif théorique', source: 'S8 association · contexte du test',
      texte: 'Il reste à passer d\'une probabilité à un nombre de souris.',
      lecon: H.def('Effectif théorique c<sub>i,j</sub> :', 'l\'effectif qu\'on attendrait dans la case (i, j) si X et Y étaient indépendantes, <b>les marges étant fixées</b>.')
        + APD.f(`c<sub>i,j</sub> = n × ${APD.frac('m<sub>i,•</sub>', 'n')} × ${APD.frac('m<sub>•,j</sub>', 'n')} = ${APD.frac('m<sub>i,•</sub> × m<sub>•,j</sub>', 'm<sub>•,•</sub>')}`)
        + '<p>Total de la ligne × total de la colonne ÷ total général. Pour la case (Contrôle, Présente) :</p>'
        + APD.f(`c<sub>1,1</sub> = ${APD.frac('32 × 40', '55')} = 23,27`)
        + '<p>On en observe 19 : <b>moins</b> que prévu sous l\'indépendance.</p>',
      q: { p: 'Quel calcul donne c<sub>1,2</sub> (Contrôle, tumeur absente) ?', o: [
        ['32 × 15 / 55', true, 'Total de la ligne Contrôle (32) × total de la colonne Absente (15) ÷ 55 = 8,73.'],
        ['13 × 15 / 55', false, 'L\'effectif observé de la case (13) n\'entre pas dans le calcul : seules les marges servent. Ligne 32, colonne 15.'],
        ['32 × 40 / 55', false, 'C\'est c<sub>1,1</sub> : 40 est le total de la colonne Présente. Pour la colonne Absente, le total vaut 15.']] },
      anim: true, scene: (S, r) => scTheo(S, r, 1) },

    { titre: 'À toi : la dernière case', source: 'S8 association · contexte du test',
      texte: 'Les trois premières cases sont calculées. À toi la case (Traitement, Absente).',
      lecon: '<p>Même formule : total de la ligne × total de la colonne ÷ total général. Ligne Traitement : 23 ; colonne Absente : 15 ; n = 55.</p>',
      q: { p: 'Que vaut c<sub>2,2</sub> ? (deux décimales)', saisie: {
        verifier: APD.nombre(6.2727, 0.006, 'Calcule 23 × 15, puis divise par 55.'), aide: 'par exemple 12,34', essai: '6,27',
        ex: 'c<sub>2,2</sub> = 23 × 15 / 55 = 345 / 55 = 6,27. Regarde la scène : les quatre cases se calculent de la même façon, case par case.' } },
      anim: true, scene: (S, r) => scTheo(S, r, 2) },

    { titre: 'Le tableau théorique', source: 'S8 association · contexte du test',
      texte: 'Voici les deux tableaux côte à côte.',
      lecon: '<p>Le tableau théorique a <b>les mêmes marges</b> que le tableau observé : 32 et 23 par ligne, 40 et 15 par colonne, 55 en tout. Seules les cases intérieures changent.</p>'
        + H.def('Le piège :', 'un effectif théorique n\'est pas un entier, et c\'est normal : c\'est une <b>moyenne attendue</b>, pas un comptage.'),
      q: { p: 'Le tableau théorique annonce 8,73 souris dans la case (Contrôle, Absente). Est-ce une erreur ?', colonne: true, o: [
        ['Non : c\'est un effectif moyen attendu sous l\'indépendance, pas un comptage', true, 'On ne compte pas 8,73 souris : on dit qu\'en moyenne, sans lien, on en attendrait 8,73. Les décimales se gardent pour la suite du calcul.'],
        ['Oui : il faut arrondir à 9', false, 'Arrondir fausserait le calcul du khi-deux (niveau 2). Un effectif théorique est une moyenne : ses décimales sont normales.'],
        ['Oui : le tableau théorique doit contenir des entiers, comme l\'observé', false, 'Seul le tableau observé compte des individus. Le tableau théorique contient des moyennes attendues ; ses marges, elles, sont les mêmes.']] },
      scene: scDeux },

    { titre: 'Dans R : $expected', source: 'S8 association · cellules 11 et 27',
      texte: 'R calcule le tableau théorique pour toi.',
      lecon: APD.r(['chi_souris <- chisq.test(tab_souris, correct = FALSE)', 'chi_souris$expected'], S_EXP)
        + '<p><code>chisq.test</code> fait le test du khi-deux (niveau 2). Son résultat est une <b>liste</b> : <code>$expected</code> en extrait le tableau des effectifs théoriques. L\'option <code>correct = FALSE</code> sera expliquée au niveau 3 ; elle ne change pas les effectifs théoriques.</p>',
      q: { p: 'D\'après cette sortie, combien de souris exposées sans tumeur attendrait-on sous l\'indépendance ?', o: [
        ['6.272727', true, 'Ligne Traitement, colonne Absente : 6,27, comme ton calcul 23 × 15 / 55.'],
        ['2', false, '2 est l\'effectif observé (m<sub>2,2</sub>). $expected donne les effectifs théoriques.'],
        ['8.727273', false, '8,73 est dans la ligne Contrôle. Les souris exposées sont dans la ligne Traitement.']] },
      scene: (S, r) => consoleR(S, { x: 150, y: 90, w: 600, lignes: ['> chi_souris <- chisq.test(tab_souris, correct = FALSE)', '> chi_souris$expected', ...S_EXP], surl: r.repondu ? 5 : null }, false) },

    { titre: 'À toi : afficher le tableau théorique', source: 'S8 association · cas 1',
      texte: 'Une seule ligne suffit : on lance chisq.test et on prend $expected.',
      lecon: '<p>Le cours l\'écrit aussi en une ligne : <code>chisq.test(exo1)$expected</code> (cas 1). Le tableau des souris s\'appelle <code>tab_souris</code>.</p>',
      q: { p: 'Écris la ligne qui affiche les effectifs théoriques du tableau <code>tab_souris</code>.', saisie: {
        verifier: APD.codeR(['chisq.test(tab_souris)$expected', 'chisq.test(tab_souris, correct = FALSE)$expected', 'chisq.test(tab_souris, correct = TRUE)$expected', 'chi_souris$expected'],
          'La forme : chisq.test(tableau)$expected.'),
        aide: 'chisq.test(…)$…', essai: 'chisq.test(tab_souris)$expected',
        ex: '<code>chisq.test(tab_souris)$expected</code> affiche 23,27 · 8,73 · 16,73 · 6,27. Avec ou sans correct = FALSE, les effectifs théoriques sont les mêmes.' } },
      anim: true, scene: (S, r) => APD.taper(S, { x: 150, y: 100, w: 600, lignes: r.repondu ? ['> chisq.test(tab_souris)$expected', ...S_EXP] : ['> '] }, r.anim) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu as construit le tableau des souris et le tableau qu\'on aurait sans aucun lien. Au niveau 2, tu mesures l\'écart entre les deux.'
        + H.cle('deux variables qualitatives se résument dans un <b>tableau de contingence</b> : effectifs observés m<sub>i,j</sub> (ligne i, colonne j) et marges. '
          + 'Sous l\'indépendance, l\'effectif théorique d\'une case vaut <b>total de la ligne × total de la colonne ÷ total</b> : c<sub>i,j</sub> = m<sub>i,•</sub> m<sub>•,j</sub> / n (jamais l\'effectif observé de la case). '
          + 'Il n\'est pas entier, et le tableau théorique a les mêmes marges. En R : <code>matrix(c(…), nrow = 2, byrow = TRUE)</code>, puis <code>chisq.test(tab)$expected</code>.'),
      scene: scDeux }
  ]
});

/* =====================================================================
   Niveau 2 · Le khi-deux d'indépendance — hypothèses, statistique et contributions, loi du khi-deux, degrés de liberté,
   conditions, région critique et p-valeur (qchisq, pchisq), chisq.test, décision, conclusion et risque (cas 2),
   limites du test, cas pratique complet (cas 1).
   S8 association : procédure de test (cellules 15-19), cellules 11, 27, cas 1 et 2 ; S6 pour qchisq.
   ===================================================================== */
const CONT = [0.784446, 2.091856, 1.091403, 2.910408], CONTt = ['0,784', '2,092', '1,091', '2,910'];
const CONTc = ['#bbf7d0', '#86efac', '#4ade80', '#15803d'];
const f1 = x => APD.loi.dchisq(x, 1);
function dossier2(r) {
  const d = H.champ('Observé', '19 · 13 · 21 · 2') + H.champ('Théorique', '23,27 · 8,73 · 16,73 · 6,27') + H.champ('Risque choisi', 'α = 5 %');
  let t = '';
  if (vu(r, 1)) t += H.champ('H₀', 'X et Y indépendantes', neuf(r, 1)) + H.champ('H₁', 'X et Y liées', neuf(r, 1));
  if (vu(r, 3)) t += H.champ('Statistique', 'χ²(obs) = 6,878', neuf(r, 3));
  if (vu(r, 4)) t += H.champ('Loi sous H₀', 'khi-deux à (I − 1)(J − 1) ddl', neuf(r, 4));
  if (vu(r, 5)) t += H.champ('Degrés de liberté', '(2 − 1)(2 − 1) = 1', neuf(r, 5));
  if (vu(r, 6)) t += H.champ('Conditions', 'n = 55 ≥ 50 · c ≥ 6,27 ≥ 5', neuf(r, 6));
  let dec = '';
  if (vu(r, 7)) dec += H.champ('Région critique', 'χ² ≥ 3,84', neuf(r, 7));
  if (vu(r, 8)) dec += H.champ('p-valeur', '0,008726', neuf(r, 8));
  if (vu(r, 10)) dec += H.champ('Décision', 'H₀ rejetée (à 5 % et à 1 %)', neuf(r, 10));
  let ex = '';
  if (vu(r, 11)) ex += H.champ('Cas 2 · photos', 'p = 0,7182 : H₀ conservée (β)', neuf(r, 11));
  if (vu(r, 14)) ex += H.champ('Cas 1 · pièces', 'p = 6,5 × 10⁻⁷ : H₀ rejetée (α)', neuf(r, 14));
  return H.env('data', 'Les tableaux', 'niveau 1', d) + (t ? H.env('paquet', 'Le test', 'khi-deux d\'indépendance', t) : '')
    + (dec ? H.env('trame', 'La décision', 'souris', dec) : '') + (ex ? H.env('segment', 'Les exercices', 'notebook', ex) : '')
    + (r.i < 1 ? H.vide('Les hypothèses, la statistique et la décision s\'ajouteront ici.') : '');
}
async function scEcarts(S, anim) {
  const { svg } = deuxTab({ theo: true });
  S.dessine(`<g>${svg}</g>`);
  await montre(S, [ecrit(450, 320, 'écarts m − c : −4,27 · +4,27 · +4,27 · −4,27', 18, ROUGE), ecrit(450, 360, 'hasard ou vrai lien ? → χ²(obs) = ?', 20, VERT)], anim, 500);
}
function scHyp(S, r) {
  let h = `<rect x="70" y="60" width="350" height="150" rx="20" fill="#ecfdf3" stroke="${VERT}" stroke-width="3"/>${ecrit(245, 102, 'H₀', 30, VERT)}${ecrit(245, 142, 'X et Y sont indépendantes', 17)}${ecrit(245, 180, 'référence, conservée par défaut', 14, GRIS)}`
    + `<rect x="480" y="60" width="350" height="150" rx="20" fill="#e9f0ff" stroke="${BLEU}" stroke-width="3"/>${ecrit(655, 102, 'H₁', 30, BLEU)}${ecrit(655, 142, 'X et Y ne sont pas indépendantes', 17)}${ecrit(655, 180, 'choisie si les données l\'imposent', 14, GRIS)}`;
  if (r.repondu) h += ecrit(245, 262, 'souris : exposition et tumeur', 16, VERT) + ecrit(245, 288, 'sans lien', 18, VERT) + ecrit(655, 262, 'souris : exposition et tumeur', 16, BLEU) + ecrit(655, 288, 'associées', 18, BLEU);
  S.dessine(`<g>${h}</g>`);
}
function scStat(S, r) {
  S.dessine(`<g>${ecrit(450, 60, 'contribution de la case (Contrôle, Présente)', 18, VERT)}</g>`);
  return montre(S, [ecrit(450, 130, '(m − c)² / c = (19 − 23,27)² / 23,27', 24), ecrit(450, 190, '= (−4,27)² / 23,27', 24), ecrit(450, 250, '= 18,26 / 23,27', 24), ecrit(450, 320, '= 0,784', 30, VERT)], r.anim && r.repondu, 450);
}
async function scContrib(S, r) {
  const T = tab({ x: 230, y: 24, lw: 150, cw: 120, ch: 54, hh: 40, lignes: LIG, cols: COL, marges: false, coin: '(m − c)² / c', taille: 20 });
  let h = T.cadre;
  CONTt.forEach((s, k) => { const i = k >> 1, j = k & 1; h += k < 3 || r.repondu ? T.fond(i, j, CONTc[k], 0.45) + T.n(i, j, s) : T.n(i, j, '?', { couleur: ROUGE }); });
  const X0 = 80, E = 100, Y0 = 240;
  const segs = []; let x = X0;
  CONT.forEach((v, k) => { segs.push([x, v * E]); x += v * E; });
  const seg = (k, w) => `<rect x="${segs[k][0].toFixed(1)}" y="${Y0}" width="${w.toFixed(1)}" height="46" fill="${CONTc[k]}" stroke="#fff" stroke-width="2"/>`;
  const lab = k => ecrit(segs[k][0] + segs[k][1] / 2, Y0 + 29, CONTt[k], 14, k === 3 ? '#fff' : ENCRE);
  h += ecrit(X0, Y0 - 14, 'somme des quatre contributions', 14, GRIS, 'text-anchor="start"') + [0, 1, 2].map(k => seg(k, segs[k][1]) + lab(k)).join('');
  if (!r.repondu) {
    h += `<rect x="${segs[3][0] + 4}" y="${Y0}" width="80" height="46" rx="6" fill="#fff" stroke="${ROUGE}" stroke-width="2" stroke-dasharray="6 4"/>${ecrit(segs[3][0] + 44, Y0 + 30, '?', 20, ROUGE)}`;
    S.dessine(`<g>${h}</g>`); return;
  }
  S.dessine(`<g>${h}</g>`);
  const s4 = S.dessine(`<g>${seg(3, r.anim ? 0 : segs[3][1])}</g>`);
  if (r.anim) { const rc = s4.querySelector('rect'); await S.tween(800, k => rc.setAttribute('width', (segs[3][1] * k).toFixed(1))); }
  S.dessine(`<g>${lab(3)}</g>`);
  const tot = S.dessine(`<g><path d="M${X0} ${Y0 + 56}v10h${(6.878 * E).toFixed(1)}v-10" fill="none" stroke="${ENCRE}" stroke-width="2.5"/>${ecrit(X0 + 6.878 * E / 2, Y0 + 98, 'χ²(obs) = 0,784 + 2,092 + 1,091 + 2,910 = 6,878', 19)}</g>`);
  if (r.anim) await S.apparait(tot, 400);
}
async function scLoi(S, r) {
  const R = APD.repere({ x: 70, y: 50, w: 760, h: 260, de: 0, a: 12, ymax: 0.55, grad: [0, 2, 4, 6, 8, 10, 12], titre: 'valeur du χ²' });
  const f2 = x => APD.loi.dchisq(x, 2), f6 = x => APD.loi.dchisq(x, 6);
  S.dessine(`<g>${R.svg}${R.courbe(f6, { couleur: '#7c89a8', pointille: true })}${R.courbe(f2, { couleur: BLEU })}${R.courbe(f1, { ep: 3.5 })}
    ${R.texte(1.25, 0.42, '1 ddl', `font-size="15" font-weight="800" fill="${ENCRE}"`)}${R.texte(3.3, 0.16, '2 ddl', `font-size="15" font-weight="800" fill="${BLEU}"`)}${R.texte(7.6, 0.13, '6 ddl', 'font-size="15" font-weight="800" fill="#55607a"')}</g>`);
  if (!r.repondu) return;
  const g = S.dessine(`<g>${R.aire(f1, 4, 12, { couleur: ROUGE, opacite: 0.45 })}${D.fleche(R.X(6), R.Y(0.3), R.X(10.5), R.Y(0.3), { couleur: ROUGE, ep: 4 })}
    ${R.texte(8.3, 0.36, 'grandes valeurs : contre H₀', `font-size="16" font-weight="800" fill="${ROUGE}"`)}</g>`);
  if (r.anim) await S.apparait(g, 500);
}
async function scDdl(S, r) {
  const T = tab({ x: 30, y: 70, lw: 110, cw: 80, ch: 50, hh: 38, lignes: LIG, cols: COL, coin: 'marges fixées', taille: 19 });
  S.dessine(`<g>${T.cadre}${marges(T)}${ecrit(T.x + T.w / 2, 48, '2 × 2 : une seule case libre', 16, VERT)}</g>`);
  await montre(S, [T.fond(0, 0, '#bbf7d0') + T.n(0, 0, 19, { couleur: VERT, dy: 2 }) + T.sous(0, 0, 'libre', { couleur: VERT, dy: 20 }),
    T.n(0, 1, 13, { dy: 2 }) + T.sous(0, 1, '32 − 19', { dy: 20 }), T.n(1, 0, 21, { dy: 2 }) + T.sous(1, 0, '40 − 19', { dy: 20 }),
    T.n(1, 1, 2, { dy: 2 }) + T.sous(1, 1, '23 − 21', { dy: 20 })], r.anim, 380);
  if (!r.repondu) return;
  const x0 = 500, y0 = 80, cw = 66, ch = 50, libres = [], deduites = [];
  for (let i = 0; i <= 3; i++) for (let j = 0; j <= 4; j++) {
    const marge = i === 3 || j === 4, libre = i < 2 && j < 3;
    const c = `<rect x="${x0 + j * cw}" y="${y0 + i * ch}" width="${cw}" height="${ch}" fill="${marge ? '#eef1f7' : libre ? '#bbf7d0' : '#e5e7eb'}" stroke="#b9c4d8" stroke-width="1.5"/>`
      + (marge ? ecrit(x0 + j * cw + cw / 2, y0 + i * ch + 30, i === 3 && j === 4 ? 'n' : 'total', 12, GRIS) : ecrit(x0 + j * cw + cw / 2, y0 + i * ch + 30, libre ? 'libre' : 'déduite', 12, libre ? VERT : GRIS));
    (marge ? deduites : libre ? libres : deduites).push(c);
  }
  S.dessine(`<g>${ecrit(x0 + 165, 56, '3 × 4 : (3 − 1)(4 − 1) = 6 cases libres', 16, BLEU)}</g>`);
  await montre(S, [deduites.join(''), ...libres], r.anim, 220);
}
function scConditions(S, r) {
  const T = tabS({ coin: 'c (théorique)' });
  let h = T.cadre + T.halo(1, 1, '#fde68a') + valeurs(T, ATT, { couleur: BLEU }) + marges(T)
    + ecrit(185, 110, 'n = 55', 22) + ecrit(185, 146, 'plus petit c : 6,27', 18, BLEU);
  if (r.repondu) h += ecrit(185, 200, 'n ≥ 50 ✓', 18, VERT) + ecrit(185, 230, 'tous les c ≥ 5 ✓', 18, VERT);
  S.dessine(`<g>${h}</g>`);
  if (r.repondu) S.dessine(APD.tampon(627, 330, 'CONDITIONS REMPLIES', VERT));
}
const repChi = () => APD.repere({ x: 70, y: 60, w: 760, h: 240, de: 0, a: 10, ymax: 0.5, grad: [0, 2, [3.841, '3,84'], 6, 8, 10], titre: 'χ² à 1 ddl' });
function scRegion(S, r) {
  const R = repChi(), b = R.base, top = 50, xs = R.X(3.841);
  let h = `<rect x="${R.X(0)}" y="${top}" width="${xs - R.X(0)}" height="${b - top}" fill="${VERT}" opacity=".07"/><rect x="${xs}" y="${top}" width="${R.X(10) - xs}" height="${b - top}" fill="${ROUGE}" opacity=".08"/>`
    + R.svg + R.aire(f1, 3.841, 10, { couleur: ROUGE, opacite: 0.5 }) + R.courbe(f1)
    + ecrit((R.X(0) + xs) / 2, top + 22, 'on conserve H₀', 15, VERT) + ecrit((xs + R.X(10)) / 2, top + 22, 'région critique : 5 % à droite', 15, ROUGE)
    + R.marque(3.841, { couleur: ROUGE, haut: b - top - 34 }) + R.marque(6.878, { label: 'χ²(obs) = 6,88', haut: 150, pointille: false, ep: 3 });
  if (r.repondu) h += ecrit(R.X(8.4), b - 52, 'p-valeur : l\'aire à droite', 14, ROUGE) + ecrit(R.X(8.4), b - 32, 'de 6,88 = 0,0087', 14, ROUGE);
  h += `<g data-k="acc"><rect class="cadre" x="${R.X(0)}" y="${top}" width="${xs - R.X(0)}" height="${b - top}" fill="#fff" fill-opacity="0"/></g>`
    + `<g data-k="rc"><rect class="cadre" x="${xs}" y="${top}" width="${R.X(10) - xs}" height="${b - top}" fill="#fff" fill-opacity="0"/></g>`;
  S.dessine(`<g>${h}</g>`);
}
async function scSortie(S, r) {
  await consoleR(S, { x: 120, y: 50, w: 660, taille: 15, lignes: ['> chi_souris <- chisq.test(tab_souris, correct = FALSE)', '> chi_souris', ...S_CHI], surl: r.repondu ? 5 : null }, false);
  if (!r.repondu) return;
  const cx = n => 134 + n * 9.03, yb = 236;
  S.dessine(`<g>${D.fleche(cx(9), 300, cx(9), yb, { couleur: VERT })}${ecrit(cx(9), 322, 'statistique χ²(obs)', 14, VERT)}${D.fleche(cx(22.5), 300, cx(22.5), yb, { couleur: ORANGE })}${ecrit(cx(22.5), 344, 'ddl', 14, ORANGE)}
    ${D.fleche(cx(37), 300, cx(37), yb, { couleur: ROUGE })}${ecrit(cx(37) + 20, 322, 'p-valeur', 14, ROUGE)}</g>`);
}
function scDecision(S, r) {
  S.dessine(`<g>${echelleP([['khi-deux', 0.008726, 'p = 0,0087', BLEU]], r.repondu ? [[0.05, 'α = 5 %'], [0.01, 'α = 1 %']] : [[0.05, 'α = 5 %']], { y0: 110 })}</g>`);
  S.dessine(APD.tampon(450, 310, r.repondu ? 'H₀ REJETÉE À 5 % ET À 1 %' : 'H₀ REJETÉE À 5 %', ROUGE));
}
function scCas2(S, r) {
  const T = tab({ x: 30, y: 60, lw: 70, cw: 76, ch: 50, hh: 40, lignes: ['A', 'B'], cols: ['S', 'SUE', 'SE'], coin: 'procédé', taille: 19 });
  S.dessine(`<g>${T.cadre}${valeurs(T, [[115, 15, 10], [120, 12, 8]])}${bords(T, [140, 140], [235, 27, 18], 280)}${ecrit(T.x + T.w / 2, 42, 'Cas 2 · photographies', 16, VERT)}</g>`);
  APD.taper(S, { x: 440, y: 50, w: 440, taille: 12.5, lignes: ['> exo2 <- matrix(c(115, 120, 15, 12, 10, 8), nrow = 2)', '> chisq.test(exo2)', ...S_EXO2] }, false);
  if (r.repondu) { S.dessine(APD.tampon(230, 330, 'H₀ CONSERVÉE', VERT)); S.dessine(APD.tampon(650, 330, '≠ INDÉPENDANCE PROUVÉE', ROUGE)); }
}
const LIMITES = ['Pas pour des échantillons appariés', 'Conditions contraignantes : n ≥ 50, tous les c ≥ 5', 'Sinon : simulation, fusion de modalités, Yates, tests exacts',
  'Ne tient pas compte d\'un ordre des modalités', 'Modèles plus complexes : modèle log-linéaire'];
function scLimites(S, r) {
  S.dessine(`<g>${LIMITES.map((l, k) => `<g><rect x="120" y="${28 + k * 70}" width="660" height="56" rx="14" fill="${r.repondu && k === 0 ? '#fff7d6' : '#fff'}" stroke="${r.repondu && k === 0 ? ROUGE : '#c3cde0'}" stroke-width="${r.repondu && k === 0 ? 4 : 2}"/>
    <circle cx="156" cy="${56 + k * 70}" r="16" fill="${VERT}"/>${ecrit(156, 61 + k * 70, k + 1, 15, '#fff')}${ecrit(190, 62 + k * 70, l, 16, ENCRE, 'text-anchor="start"')}</g>`).join('')}</g>`);
}
const tabExo1 = () => tab({ x: 24, y: 50, lw: 90, cw: 100, ch: 46, hh: 40, lignes: ['Court', 'Moyen', 'Long'], cols: ['Faible', 'Importante'], coin: 'rang ↓', taille: 19 });
function scCas1(S, r, decision) {
  const T = tabExo1();
  S.dessine(`<g>${T.cadre}${valeurs(T, [[470, 27], [350, 50], [380, 73]])}${bords(T, [497, 400, 453], [1200, 150], 1350)}${ecrit(T.x + T.w / 2, 34, 'Cas 1 · dispersion et rang', 16, VERT)}</g>`);
  const lignes = decision || r.repondu ? ['> chisq.test(exo1)', ...S_EXO1] : ['> exo1 <- matrix(c(470, 350, 380, 27, 50, 73), nrow = 3)', '> '];
  const p = consoleR(S, { x: 436, y: 50, w: 456, taille: 12.5, lignes, surl: decision && r.repondu ? 4 : null }, !decision && r.anim);
  if (decision && r.repondu) S.dessine(APD.tampon(660, 300, 'H₀ REJETÉE', ROUGE));
  return p;
}
function scChaine(S, anim) {
  const B = [['Tableau observé', '19 · 13 · 21 · 2'], ['Effectifs théoriques', '23,27 · 8,73 · 16,73 · 6,27'], ['Statistique', 'χ²(obs) = 6,878'],
    ['Loi sous H₀', 'khi-deux à 1 ddl'], ['p-valeur', '0,0087 < 0,05'], ['Décision', 'H₀ rejetée, risque α']];
  const pos = k => [60 + (k % 3) * 290, k < 3 ? 70 : 230];
  const morceaux = B.map(([t, s], k) => { const [x, y] = pos(k); return carte(x, y, 230, 90, t, s, k === 5 ? ROUGE : VERT) + (k % 3 < 2 ? D.fleche(x + 236, y + 45, x + 284, y + 45, { couleur: GRIS }) : ''); });
  morceaux[2] += D.fleche(pos(2)[0] + 115, 166, pos(3)[0] + 115, 224, { couleur: GRIS });
  return montre(S, morceaux, anim, 300);
}

JEU.niveau('m6-n2', {
  panneauTitre: 'Le dossier',
  description: 'Le test du khi-deux sur les souris : contributions qui s\'additionnent, loi du khi-deux, région critique, sortie de chisq.test, puis deux cas du notebook',
  astuce: 'Lis « Le cours » avant de répondre. Le dossier, à droite, garde chaque étape du test. Flèches ← → pour avancer ou reculer.',
  panneau: dossier2,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Au niveau 1, tu as construit deux tableaux : l'observé et le théorique, celui qu'on aurait sans aucun lien. Ils diffèrent : chaque case s'écarte de <b>4,27</b>.
        <p>Ta mission : décider, au risque <b>α = 5 %</b>, si cet écart vient du hasard ou d'une vraie association. L'outil : le <b>test du khi-deux d'indépendance</b> (<i>chi-squared test</i>), avec le raisonnement du monde 3 : hypothèses, statistique, loi sous H₀, p-valeur, décision, conclusion.</p>`,
      scene: (S, r) => scEcarts(S, r.anim) },

    { titre: 'Les hypothèses', source: 'S8 association · procédure de test',
      texte: 'Première étape de tout test : écrire H₀ et H₁.',
      lecon: H.def('H₀ :', 'les variables X et Y sont <b>indépendantes</b>.') + H.def('H₁ :', 'les variables X et Y <b>ne sont pas indépendantes</b> (elles sont liées, associées).')
        + '<p>Comme au monde 3, H₀ est la référence, conservée par défaut : on ne la rejette que si les données la contredisent nettement.</p>',
      q: { p: 'Pour les souris, que dit H₀ ?', colonne: true, o: [
        ['L\'exposition à la fumée et la tumeur sont indépendantes', true, 'H₀ est l\'absence de lien : la fumée ne changerait rien à l\'apparition de la tumeur. H₁ dit qu\'elles sont associées.'],
        ['L\'exposition à la fumée et la tumeur sont associées', false, 'C\'est H₁. L\'hypothèse de référence, H₀, est toujours l\'indépendance.'],
        ['Les deux groupes ont autant de souris', false, 'Les effectifs des groupes (32 et 23) sont des marges : ils sont fixés et ne sont pas testés. H₀ porte sur le lien entre les deux variables.']] },
      scene: scHyp },

    { titre: 'La statistique du khi-deux', source: 'S8 association · statistique du test',
      texte: 'Il faut un nombre qui mesure la distance entre le tableau observé et le tableau théorique.',
      lecon: '<p>On additionne une <b>contribution</b> par case :</p>'
        + APD.f(`χ²(obs) = Σ<sub>i</sub> Σ<sub>j</sub> ${APD.frac('(m<sub>i,j</sub> − c<sub>i,j</sub>)²', 'c<sub>i,j</sub>')}`)
        + '<ul><li>l\'écart est mis <b>au carré</b> : les écarts positifs et négatifs ne se compensent pas ;</li><li>on divise par c<sub>i,j</sub> : un même écart pèse plus là où l\'on attend peu d\'individus.</li></ul>'
        + APD.f(`case (Contrôle, Présente) : ${APD.frac('(19 − 23,27)²', '23,27')} = ${APD.frac('18,26', '23,27')} = 0,784`),
      q: { p: 'Si le tableau observé était exactement le tableau théorique, que vaudrait χ²(obs) ?', o: [
        ['0', true, 'Tous les écarts m − c seraient nuls, donc toutes les contributions aussi. Plus le tableau observé s\'éloigne de l\'indépendance, plus χ²(obs) grandit.'],
        ['1', false, 'Chaque contribution vaudrait 0² / c = 0 : la somme vaut 0, pas 1.'],
        ['55, l\'effectif total', false, 'χ²(obs) n\'additionne pas des effectifs mais des écarts au carré. Sans écart, il vaut 0.']] },
      anim: true, scene: scStat },

    { titre: 'Les contributions s\'additionnent', source: 'S8 association · statistique du test',
      texte: 'Trois contributions sont calculées. À toi la dernière, puis la somme se fait sous tes yeux.',
      lecon: '<p>Les trois premières contributions : 0,784 (Contrôle, Présente), 2,092 (Contrôle, Absente), 1,091 (Traitement, Présente).</p>'
        + '<p>La quatrième case est (Traitement, Absente) : m<sub>2,2</sub> = 2 souris observées, c<sub>2,2</sub> = 6,27 attendues.</p>',
      q: { p: 'Calcule la contribution (2 − 6,27)² / 6,27. (trois décimales)', saisie: {
        verifier: APD.nombre(2.910, 0.006, 'Calcule l\'écart 2 − 6,27, mets-le au carré, puis divise par 6,27.'), aide: 'par exemple 1,234', essai: '2,910',
        ex: '(2 − 6,27)² / 6,27 = 18,26 / 6,27 = 2,910. En tout : χ²(obs) = 0,784 + 2,092 + 1,091 + 2,910 = <b>6,878</b>. Les deux cases au petit effectif théorique (8,73 et 6,27) pèsent le plus.' } },
      anim: true, scene: scContrib },

    { titre: 'La loi du khi-deux', source: 'S8 association · statistique du test',
      texte: 'Pour juger si 6,878 est grand, il faut savoir comment χ²(obs) varie quand H₀ est vraie.',
      lecon: '<p>Si H₀ est vraie et si les conditions d\'application sont remplies (on les verra plus loin), χ²(obs) est une réalisation d\'une variable qui suit <b>approximativement</b> la loi du khi-deux à (I − 1)(J − 1) degrés de liberté.</p>'
        + H.def('Loi du khi-deux :', 'une loi continue sur les nombres positifs (cours 4). Son paramètre, le nombre de <b>degrés de liberté</b> (ddl, en anglais <i>degrees of freedom</i>, « df » dans R), change sa forme.')
        + '<p>χ²(obs) mesure une distance à l\'indépendance : plus il est <b>grand</b>, plus les données contredisent H₀.</p>',
      q: { p: 'Quelles valeurs de χ²(obs) sont défavorables à H₀ ?', colonne: true, o: [
        ['Les grandes valeurs, à droite de la courbe', true, 'Un grand χ² veut dire un tableau observé loin du tableau théorique : la région critique est à droite, et la p-valeur est l\'aire à droite de χ²(obs).'],
        ['Les valeurs proches de 0', false, 'χ²(obs) proche de 0 veut dire : observé presque égal au théorique, ce qui va dans le sens de H₀.'],
        ['Les deux extrémités, comme un test bilatéral', false, 'χ²(obs) est une somme de carrés, toujours positive : il mesure une distance. Seules les grandes valeurs contredisent l\'indépendance.']] },
      anim: true, scene: scLoi },

    { titre: 'Les degrés de liberté', source: 'S8 association · statistique du test ; Fisher-Freeman-Halton',
      texte: 'D\'où vient le nombre (I − 1)(J − 1) ?',
      lecon: '<p>Les marges sont fixées. Une fois choisies (I − 1)(J − 1) cases, toutes les autres se déduisent <b>par soustraction</b>.</p>'
        + '<p>Dans un tableau 2 × 2, une seule case suffit : avec m<sub>1,1</sub> = 19, on a 13 = 32 − 19, 21 = 40 − 19 et 2 = 23 − 21. D\'où (2 − 1)(2 − 1) = <b>1 degré de liberté</b>. D\'ailleurs, les quatre écarts m − c valent tous ± 4,27.</p>',
      q: { p: 'Un tableau a 3 lignes et 4 colonnes. Combien de degrés de liberté pour le khi-deux d\'indépendance ?', saisie: {
        verifier: APD.nombre(6, 0, 'Applique (I − 1)(J − 1) avec I = 3 lignes et J = 4 colonnes.'), aide: 'un nombre entier', essai: '6',
        ex: '(3 − 1)(4 − 1) = 2 × 3 = 6. Dans la scène : 6 cases libres, les autres se déduisent des marges.' } },
      anim: true, scene: scDdl },

    { titre: 'Les conditions d\'application', source: 'S8 association · conditions d\'application',
      texte: 'L\'approximation par la loi du khi-deux a ses conditions.',
      lecon: '<p>Elle n\'est valable que si :</p><ul><li>l\'échantillon est formé de <b>réalisations indépendantes</b> du couple (X, Y), de taille n = m<sub>•,•</sub> ;</li><li>tous les <b>effectifs théoriques</b> vérifient c<sub>i,j</sub> ≥ 5 ;</li><li>l\'effectif total vérifie <b>n ≥ 50</b>.</li></ul>'
        + '<p>Attention : la condition porte sur les effectifs <b>théoriques</b>, pas sur les observés.</p>',
      q: { p: 'Les conditions sont-elles remplies pour les souris ?', colonne: true, o: [
        ['Oui : n = 55 ≥ 50 et le plus petit effectif théorique vaut 6,27 ≥ 5', true, 'Les deux inégalités sont vérifiées, et les souris sont supposées indépendantes : on peut utiliser la loi du khi-deux.'],
        ['Non : la case (Traitement, Absente) ne contient que 2 souris', false, '2 est un effectif observé. La condition porte sur les effectifs théoriques : ici 6,27 ≥ 5.'],
        ['Non : il faudrait n ≥ 100', false, 'Le cours demande n ≥ 50. Avec 55 souris, c\'est bon.']] },
      scene: scConditions },

    { titre: 'Région critique et p-valeur', source: 'S8 association · règle de décision ; S6 · qchisq',
      texte: 'On place χ²(obs) = 6,88 sur la loi du khi-deux à 1 degré de liberté.',
      lecon: '<p>Rappel du monde 3 : la <b>région critique</b> regroupe les valeurs de la statistique qui font rejeter H₀ ; sous H₀, sa probabilité vaut α. Ici, c\'est la partie droite de la loi du khi-deux à 1 ddl :</p>'
        + APD.r(['qchisq(0.95, df = 1)'], ['[1] 3.841459'])
        + '<p>On rejette H₀ si χ²(obs) ≥ 3,84. La <b>p-valeur</b> est l\'aire à droite de χ²(obs) : la probabilité, sous H₀, d\'un écart au moins aussi grand.</p>'
        + APD.r(['pchisq(6.8781, df = 1, lower.tail = FALSE)'], ['[1] 0.008725827'])
        + '<p>Les deux règles disent la même chose : χ²(obs) dans la région critique ⇔ p-valeur &lt; α.</p>',
      q: { p: 'Où tombe χ²(obs) = 6,88 ? (tu peux cliquer sur la courbe)', o: [
        ['Dans la région critique', true, '6,88 ≥ 3,84 : la statistique est dans la zone rouge. Et sa p-valeur, 0,0087, est bien inférieure à 0,05.', 'rc'],
        ['Dans la zone où l\'on conserve H₀', false, 'Cette zone va de 0 à 3,84. Or 6,88 est plus grand que 3,84.', 'acc'],
        ['Exactement sur le seuil', false, 'Le seuil vaut 3,84 ; 6,88 est nettement au-delà.']] },
      scene: scRegion },

    { titre: 'chisq.test dans R', source: 'S8 association · cellules 11 et 27',
      texte: 'En pratique, R fait tout le calcul en une ligne.',
      lecon: APD.r(['chi_souris <- chisq.test(tab_souris, correct = FALSE)', 'chi_souris'], S_CHI)
        + '<p><code>X-squared</code> est χ²(obs), <code>df</code> le nombre de degrés de liberté, <code>p-value</code> la p-valeur. (<code>correct = FALSE</code> : sans correction, voir le niveau 3.)</p>',
      q: { p: 'Que vaut df dans cette sortie ?', o: [
        ['1', true, 'df = 1 : les degrés de liberté, (2 − 1)(2 − 1). Vérifier df, c\'est vérifier que R a bien compris la forme du tableau.'],
        ['6.8781', false, '6.8781 suit X-squared : c\'est la statistique χ²(obs).'],
        ['0.008726', false, '0.008726 suit p-value : c\'est la p-valeur.']] },
      scene: scSortie },

    { titre: 'À toi : lancer le test', source: 'S8 association · cellule 11',
      texte: 'Tape toi-même l\'appel R du test.',
      lecon: '<p>La forme de l\'appel : <code>chisq.test(tableau, correct = FALSE)</code>. Le tableau des souris s\'appelle <code>tab_souris</code>.</p>',
      q: { p: 'Écris l\'appel qui lance le test du khi-deux sans correction sur <code>tab_souris</code>.', saisie: {
        verifier: APD.codeR(['chisq.test(tab_souris, correct = FALSE)', 'chisq.test(x = tab_souris, correct = FALSE)'], 'La forme : chisq.test(tableau, correct = FALSE).'),
        aide: 'chisq.test(…)', essai: 'chisq.test(tab_souris, correct = FALSE)',
        ex: 'R affiche X-squared = 6.8781, df = 1, p-value = 0.008726.' } },
      anim: true, scene: (S, r) => APD.taper(S, { x: 110, y: 110, w: 680, taille: 14, lignes: r.repondu ? ['> chisq.test(tab_souris, correct = FALSE)', ...S_CHI] : ['> '] }, r.anim) },

    { titre: 'La décision', source: 'S8 association · règle de décision',
      texte: 'On compare la p-valeur au risque α choisi avant le test.',
      lecon: APD.f('p-valeur = 0,0087 &lt; α = 0,05') + `<p>Au risque α = 5 %, on <b>rejette H₀</b> ${APD.verdict(true)}. Rappel : α est fixé <b>avant</b> de regarder les données.</p>`,
      q: { p: 'Et si l\'on avait choisi α = 1 % avant le test ?', colonne: true, o: [
        ['On rejette encore H₀ : 0,0087 &lt; 0,01', true, 'La p-valeur ne dépend pas de α : on la compare au nouveau seuil. 0,0087 est sous 0,01 : rejet, même à 1 %.'],
        ['On conserve H₀ : 0,0087 &gt; 0,01', false, 'Compare bien : 0,0087 = 0,87 %, plus petit que 1 %. On rejette encore.'],
        ['Il faut relancer chisq.test avec α = 0,01', false, 'chisq.test ne prend pas α : il donne la p-valeur, et c\'est toi qui la compares au risque choisi.']] },
      scene: scDecision },

    { titre: 'Rédiger la conclusion', source: 'S8 association · remarque ; cas 2',
      texte: 'Une conclusion nomme toujours le risque qu\'elle prend.',
      lecon: '<ul><li><b>Rejet</b> de H₀ : « au risque α = 5 %, l\'exposition et la tumeur sont associées » ; le risque associé est un risque de <b>première espèce</b>, α = 5 %.</li><li><b>Non-rejet</b> : « on ne peut pas rejeter l\'indépendance » ; le risque associé est le risque de <b>seconde espèce</b> β, qu\'il faudrait calculer. Un test non significatif n\'établit pas l\'indépendance.</li></ul>'
        + '<p>Cas 2 du notebook : deux procédés de photographie A et B ; photos satisfaisantes (S), sur-exposées (SUE) ou sous-exposées (SE). Conditions : n = 280, effectifs théoriques 117,5 ; 13,5 ; 9.</p>'
        + APD.r(['exo2 <- matrix(c(115, 120, 15, 12, 10, 8), nrow = 2)', 'chisq.test(exo2)'], S_EXO2),
      q: { p: 'Pour les photographies, quelle conclusion au risque 5 % ?', colonne: true, o: [
        ['On ne peut pas rejeter l\'indépendance entre la qualité et le procédé ; le risque est β, à évaluer', true, '0,7182 &gt; 0,05 : test non significatif. On le dit sans prétendre avoir prouvé l\'indépendance, et le risque associé est β.'],
        ['La qualité ne dépend pas du procédé : c\'est prouvé', false, 'Conserver H₀ ne la prouve pas (monde 3). Le risque d\'erreur est β, qu\'on n\'a pas calculé.'],
        ['On rejette l\'indépendance, avec un risque α = 5 %', false, 'Il faudrait une p-valeur inférieure à 0,05. Ici p = 0,7182 : on ne rejette pas.']] },
      scene: scCas2 },

    { titre: 'Les limites du test', source: 'S8 association · remarque (difficultés)',
      texte: 'Le cours liste les difficultés de ce test.',
      lecon: '<ol style="margin:4px 0;padding-left:20px"><li>Tel quel, il ne s\'applique pas à des échantillons <b>appariés</b>.</li><li>Ses conditions sont <b>contraignantes</b> : n supérieur à 50, effectifs théoriques supérieurs à 5.</li>'
        + '<li>Si elles ne sont pas remplies : p-valeur par <b>simulation</b> (<code>simulate.p.value = TRUE</code>), <b>fusion</b> de modalités (mais on change les variables testées, l\'interprétation devient plus difficile), correction de <b>Yates</b> ou <b>tests exacts</b> (niveaux 3 et 4).</li>'
        + '<li>Il ne tient pas compte d\'un éventuel <b>ordre</b> sur les lignes ou les colonnes.</li><li>Pour des modélisations plus complexes (corrélations partielles), on pourrait utiliser un <b>modèle log-linéaire</b>.</li></ol>',
      q: { p: 'Les données viennent d\'échantillons appariés (les mêmes individus mesurés deux fois). Peut-on utiliser ce test tel quel ?', colonne: true, o: [
        ['Non : tel qu\'il est exposé, il ne s\'applique pas aux échantillons appariés', true, 'C\'est la première limite du cours : le test suppose des réalisations indépendantes du couple (X, Y).'],
        ['Oui, si n ≥ 50', false, 'La taille ne règle pas le problème : des mesures appariées ne sont pas des réalisations indépendantes.'],
        ['Oui, avec correct = FALSE', false, 'L\'option correct concerne la correction de Yates (niveau 3), pas l\'appariement.']] },
      scene: scLimites },

    { titre: 'Un cas complet : dispersion et rang', source: 'S8 association · cas 1',
      texte: 'Le cas 1 du notebook, rédigé comme à l\'examen.',
      lecon: '<p>Énoncé : un industriel veut savoir si la <b>dispersion</b> et le <b>rang</b> du calibre de pièces métalliques dépendent l\'un de l\'autre. α = 5 %, échantillonnage indépendant.</p>'
        + '<ol style="margin:4px 0;padding-left:20px"><li>Question d\'indépendance entre deux variables qualitatives → khi-deux d\'indépendance.</li><li>Saisir le tableau.</li><li>H₀ : rang et dispersion indépendants ; H₁ : associés.</li>'
        + '<li>Conditions : échantillonnage indépendant, n = 1350 ≥ 50, effectifs théoriques ≥ 5 (le plus petit vaut 44,44).</li><li>Lancer le test, vérifier df, comparer la p-valeur à α.</li><li>Conclure en nommant le risque.</li></ol>'
        + APD.r(['exo1 <- matrix(c(470, 350, 380, 27, 50, 73), nrow = 3)', 'rownames(exo1) <- c("Court", "Moyen", "Long")', 'colnames(exo1) <- c("Faible", "Importante")', 'chisq.test(exo1)$expected'],
          ['        Faible Importante', 'Court 441.7778   55.22222', 'Moyen 355.5556   44.44444', 'Long  402.6667   50.33333']),
      q: { p: 'Étape 5 : écris l\'appel qui lance le test sur <code>exo1</code>.', saisie: {
        verifier: APD.codeR(['chisq.test(exo1)', 'chisq.test(exo1, correct = FALSE)', 'chisq.test(x = exo1)'], 'La forme : chisq.test(tableau).'),
        aide: 'chisq.test(…)', essai: 'chisq.test(exo1)',
        ex: 'Le notebook écrit <code>chisq.test(exo1)</code>. Pour un tableau 3 × 2, R n\'applique aucune correction : c\'est le khi-deux classique (niveau 3).' } },
      anim: true, scene: (S, r) => scCas1(S, r, false) },

    { titre: 'La décision du cas 1', source: 'S8 association · cas 1',
      texte: 'Lis la sortie et conclus.',
      lecon: APD.r(['chisq.test(exo1)'], S_EXO1)
        + '<p>df = (3 − 1)(2 − 1) = 2 ✓. Lire la notation scientifique : <code>6.505e-07</code> = 6,505 × 10<sup>−7</sup> = 0,0000006505. (Le notebook affiche « data: exo41 », un ancien nom de variable ; R donne bien exo1.)</p>',
      q: { p: 'Que conclure au risque α = 5 % ?', colonne: true, o: [
        ['On rejette H₀ : le rang et la dispersion sont associés, avec un risque de première espèce de 5 %', true, '6,5 × 10⁻⁷ &lt; 0,05 : test significatif, décision D₁. C\'est la conclusion du notebook.'],
        ['On conserve H₀ : 6.505 est plus grand que 0,05', false, 'Le « e-07 » compte : 6.505e-07 = 0,00000065, minuscule. On rejette H₀.'],
        ['On conserve H₀ : df = 2 est plus grand que 0,05', false, 'df est le nombre de degrés de liberté, pas une probabilité. On compare la p-valeur à α.']] },
      scene: (S, r) => scCas1(S, r, true) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu as mené ton premier test du khi-deux d\'indépendance, du tableau à la conclusion.'
        + H.cle('H₀ « X et Y indépendantes » contre H₁ « liées ». Statistique χ²(obs) = Σ (m − c)² / c ; sous H₀, elle suit approximativement la loi du khi-deux à <b>(I − 1)(J − 1)</b> ddl, si n ≥ 50 et tous les c ≥ 5. '
          + 'Les grandes valeurs font rejeter H₀. En R : <code>chisq.test(tab, correct = FALSE)</code> ; on lit X-squared, df, p-value. Rejet : risque α ; non-rejet : risque β, l\'indépendance n\'est pas prouvée.'),
      scene: (S, r) => scChaine(S, r.anim) }
  ]
});

/* =====================================================================
   Niveau 3 · Yates et les résidus — petits effectifs, correction de continuité, correct = TRUE, réglage par défaut de R,
   résidus de Pearson, résidus standardisés, $residuals et $stdres, barplot des résidus, mosaïque (cas 1), cas 3.
   S8 association : correction de Yates (cellules 20, 22), étude des résidus (23, 28, 29), cas 1 (66-83), cas 3 (106-128).
   ===================================================================== */
const YAT = [0.6115945, 1.630919, 0.8509140, 2.269104], YATt = ['0,612', '1,631', '0,851', '2,269'];
const RESn = [[-0.886, 1.446], [1.045, -1.706]], RESt = [['−0,886', '+1,446'], ['+1,045', '−1,706']];
const STDn = [[-2.622616, 2.622616], [2.622616, -2.622616]];
const couleurRes = v => (v >= 0 ? BLEU : ROUGE);
function dossier3(r) {
  let d = H.champ('Sans correction', 'X-squared = 6,8781 · p = 0,008726');
  if (vu(r, 1)) d += H.champ('Yates si', 'certains c &lt; 5, tous les c &gt; 3', neuf(r, 1));
  if (vu(r, 2)) d += H.champ('Statistique de Yates', '(|m − c| − 1/2)² / c', neuf(r, 2));
  if (vu(r, 3)) d += H.champ('Avec Yates', 'X-squared = 5,3625 · p = 0,02057', neuf(r, 3));
  if (vu(r, 5)) d += H.champ('Défaut de R', '2 × 2 corrigé : correct = FALSE sinon', neuf(r, 5));
  let e = '';
  if (vu(r, 6)) e += H.champ('Résidus', '(m − c) / √c', neuf(r, 6));
  if (vu(r, 7)) e += H.champ('Résidus standardisés', '± 2,62 : |z| &gt; 2, anormal', neuf(r, 7));
  if (vu(r, 8)) e += H.champ('Dans R', '$residuals · $stdres', neuf(r, 8));
  if (vu(r, 10)) e += H.champ('Lecture', 'exposées : plus de tumeurs qu\'attendu', neuf(r, 10));
  if (vu(r, 11)) e += H.champ('Mosaïque', 'bleu : plus · rouge : moins', neuf(r, 11));
  if (vu(r, 12)) e += H.champ('Cas 3', 'B, médiocre : +11,42', neuf(r, 12));
  return H.env('paquet', 'La statistique', 'souris', d) + (e ? H.env('trame', 'Les résidus', 'où est l\'écart ?', e) : '') + (r.i < 6 ? H.vide('Les résidus s\'ajouteront ici.') : '');
}
async function scMission3(S, anim) {
  const { A, B, svg } = deuxTab({ theo: true });
  S.dessine(`<g>${svg}${B.halo(1, 1, '#fed7aa', 0.8)}${B.n(1, 1, '6,27', { couleur: BLEU, taille: 19 })}</g>`);
  await montre(S, [ecrit(B.x + B.w / 2, 320, '6,27 : tout près de 5. Fiable ?', 17, ORANGE), ecrit(A.x + A.w / 2, 320, 'où est l\'écart ?', 17, ROUGE)], anim, 500);
}
function scRegle(S, r) {
  const X = v => 80 + v * 74, y = 150;
  let h = `<rect x="${X(0)}" y="${y}" width="${X(3) - X(0)}" height="56" fill="#fecaca"/><rect x="${X(3)}" y="${y}" width="${X(5) - X(3)}" height="56" fill="#fed7aa"/><rect x="${X(5)}" y="${y}" width="${X(10) - X(5)}" height="56" fill="#bbf7d0"/>`
    + ecrit(X(1.5), y + 25, 'test exact', 15, ROUGE) + ecrit(X(1.5), y + 45, 'ou simulation', 13, ROUGE) + ecrit(X(4), y + 34, 'Yates', 16, ORANGE) + ecrit(X(7.5), y + 34, 'khi-deux classique', 16, VERT)
    + `<path d="M${X(0)} ${y + 56}H${X(10) + 10}" stroke="#55607a" stroke-width="2"/>`
    + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(v => `<path d="M${X(v)} ${y + 56}v7" stroke="#55607a" stroke-width="2"/>` + D.txt(X(v), y + 80, v, 'font-size="13" fill="#33415f"')).join('')
    + ecrit(450, y + 110, 'plus petit effectif théorique du tableau', 15, GRIS) + ecrit(450, 70, 'La règle des petits effectifs', 19);
  const marque = (v, t, c) => `<path d="M${X(v)} ${y - 4}l-9 -16h18z" fill="${c}"/>${ecrit(X(v), y - 28, t, 14, c)}`;
  h += marque(6.27, 'souris : 6,27', VERT);
  if (r.repondu) h += marque(4.2, '4,2 : Yates', ORANGE) + marque(2.4, '2,4 : pas Yates', ROUGE);
  S.dessine(`<g>${h}</g>`);
}
function jauge(x0, y, vals, textes, E, h = 40) {
  let x = x0, s = '';
  vals.forEach((v, k) => { s += `<rect x="${x.toFixed(1)}" y="${y}" width="${(v * E).toFixed(1)}" height="${h}" fill="${CONTc[k]}" stroke="#fff" stroke-width="2"/>` + ecrit(x + v * E / 2, y + h / 2 + 5, textes[k], 13, k === 3 ? '#fff' : ENCRE); x += v * E; });
  return s;
}
async function scYates(S, r) {
  const E = 100, X0 = 120;
  S.dessine(`<g>${ecrit(450, 46, '|écart| = 4,27 → 4,27 − 0,5 = 3,77 dans chaque case', 18, ORANGE)}${ecrit(X0 - 10, 130, 'sans correction', 14, ENCRE, 'text-anchor="end"')}${jauge(X0, 106, CONT, CONTt, E)}${ecrit(X0 + 6.878 * E + 10, 131, '6,878', 16, ENCRE, 'text-anchor="start"')}</g>`);
  if (!r.repondu) return;
  S.dessine(`<g>${ecrit(X0 - 10, 250, 'avec Yates', 14, ORANGE, 'text-anchor="end"')}</g>`);
  const g = S.dessine(`<g>${jauge(X0, 226, r.anim ? CONT : YAT, r.anim ? CONTt : YATt, E)}</g>`);
  if (r.anim) {
    await S.pause(300);
    await S.tween(1000, k => { g.innerHTML = jauge(X0, 226, CONT.map((v, i) => v + (YAT[i] - v) * k), k < 1 ? ['', '', '', ''] : YATt, E); });
    g.innerHTML = jauge(X0, 226, YAT, YATt, E);
  }
  const t = S.dessine(`<g>${ecrit(X0 + 5.3625 * E + 10, 251, '5,363', 16, ORANGE, 'text-anchor="start"')}${ecrit(450, 330, 'contributions plus petites → statistique plus petite → p-valeur plus grande', 16, ORANGE)}</g>`);
  if (r.anim) await S.apparait(t, 400);
}
function scCorrect(S, r) {
  APD.taper(S, { x: 40, y: 24, w: 820, taille: 13.5, lignes: ['> chisq.test(tab_souris, correct = TRUE)', ...S_YATES], surl: null }, false);
  S.dessine(`<g>${echelleP([['sans correction', 0.008726, '0,0087', BLEU], ['avec Yates', 0.02057, '0,0206', ORANGE]], [[0.05, 'α = 5 %'], [0.01, 'α = 1 %']], { y0: 236, pas: 48 })}</g>`);
  if (r.repondu) S.dessine(`<rect x="48" y="${24 + 35 + 4 * 21}" width="804" height="20" rx="5" fill="#ffd84d" opacity=".35"/>`);
}
function scDefaut(S, r) {
  return consoleR(S, { x: 90, y: 40, w: 720, taille: 13.5, lignes: ['> chisq.test(tab_souris)', ...S_YATES, '> chisq.test(tab_souris, correct = FALSE)', ...S_CHI], surl: r.repondu ? [0, 1] : null }, false);
}
async function scResidus(S, r) {
  const T = tab({ x: 230, y: 40, lw: 150, cw: 140, ch: 70, hh: 42, lignes: LIG, cols: COL, marges: false, coin: '(m − c) / √c', taille: 22 });
  S.dessine(`<g>${T.cadre}</g>`);
  const morceaux = [];
  [0, 1].forEach(i => [0, 1].forEach(j => {
    const v = RESn[i][j];
    morceaux.push(T.fond(i, j, couleurRes(v), 0.12 + Math.abs(v) * 0.12) + T.n(i, j, RESt[i][j], { couleur: couleurRes(v), dy: 4 }) + T.sous(i, j, `${OBS[i][j]} contre ${ATT[i][j]}`, { dy: 26 }));
  }));
  await montre(S, morceaux, r.anim && r.repondu, 350);
  S.dessine(`<g><rect x="230" y="270" width="22" height="22" fill="${BLEU}" opacity=".4"/>${ecrit(262, 287, r.repondu ? 'positif : plus qu\'attendu' : 'positif', 15, BLEU, 'text-anchor="start"')}
    <rect x="500" y="270" width="22" height="22" fill="${ROUGE}" opacity=".4"/>${ecrit(532, 287, r.repondu ? 'négatif : moins qu\'attendu' : 'négatif', 15, ROUGE, 'text-anchor="start"')}
    ${ecrit(450, 340, '(−0,886)² = 0,784 : le carré du résidu est la contribution', 15, GRIS)}</g>`);
}
/* droite verticale des valeurs de z, avec les seuils ±2 */
function droiteZ(x, o = {}) {
  const Y = z => 200 - z * 46;
  let h = `<rect x="${x - 40}" y="${Y(3.4)}" width="80" height="${Y(2) - Y(3.4)}" fill="${BLEU}" opacity=".08"/><rect x="${x - 40}" y="${Y(-2)}" width="80" height="${Y(-3.4) - Y(-2)}" fill="${ROUGE}" opacity=".08"/>`
    + `<path d="M${x} ${Y(3.4)}V${Y(-3.4)}" stroke="#55607a" stroke-width="2"/>`
    + [-3, -2, -1, 0, 1, 2, 3].map(z => `<path d="M${x - 6} ${Y(z)}h12" stroke="#55607a" stroke-width="2"/>` + D.txt(x - 14, Y(z) + 5, String(z).replace('-', '−'), 'font-size="13" fill="#33415f" text-anchor="end"')).join('')
    + [2, -2].map(z => `<path d="M${x - 40} ${Y(z)}h80" stroke="${ROUGE}" stroke-width="2" stroke-dasharray="6 5"/>`).join('');
  if (o.simples) h += [-0.886, 1.446, 1.045, -1.706].map(z => `<circle cx="${x - 18}" cy="${Y(z)}" r="6" fill="#9aa6bd"/>`).join('') + ecrit(x - 18, Y(-3.4) + 22, '$residuals', 12, GRIS);
  if (o.std) h += [2.622616, -2.622616].map(z => `<circle cx="${x + 18}" cy="${Y(z)}" r="7" fill="${couleurRes(z)}"/>`).join('') + ecrit(x + 24, Y(-3.4) + 40, '$stdres', 12, VERT);
  return h;
}
function scStd(S, r) {
  const T = tab({ x: 60, y: 60, lw: 130, cw: 120, ch: 70, hh: 42, lignes: LIG, cols: COL, marges: false, coin: 'résidu standardisé', taille: 22 });
  let h = T.cadre;
  [0, 1].forEach(i => [0, 1].forEach(j => {
    const v = STDn[i][j];
    h += T.fond(i, j, couleurRes(v), 0.35) + T.n(i, j, v > 0 ? '+2,62' : '−2,62', { couleur: couleurRes(v) });
    if (r.repondu) h += `<rect x="${T.X(j) + 4}" y="${T.Y(i) + 4}" width="${T.cw - 8}" height="${T.ch - 8}" rx="8" fill="none" stroke="${ENCRE}" stroke-width="3.5"/>`;
  }));
  h += ecrit(T.x + T.w / 2, 280, '−4,27 / √((1 − 32/55)(1 − 40/55) × 23,27) = −2,62', 14, GRIS) + droiteZ(700, { std: true })
    + ecrit(790, 64, 'anormal', 13, BLEU) + ecrit(790, 350, 'anormal', 13, ROUGE);
  if (r.repondu) h += ecrit(T.x + T.w / 2, 330, '|± 2,62| > 2 : les quatre cases sont anormales', 16, ENCRE);
  S.dessine(`<g>${h}</g>`);
}
function scSortieRes(S, r) {
  const p = consoleR(S, { x: 30, y: 30, w: 520, taille: 13, lignes: ['> chi_souris$residuals', ...S_RES, '> chi_souris$stdres', ...S_STD], surl: r.repondu ? [8, 9] : null }, false);
  if (r.repondu) S.dessine(`<g>${droiteZ(720, { simples: true, std: true })}${ecrit(720, 30, 'seuls les $stdres dépassent ± 2', 13, ENCRE)}</g>`);
  return p;
}
const BARRES = [['Contrôle', 'Présente', 0, 0], ['Contrôle', 'Absente', 0, 1], ['Traitement', 'Présente', 1, 0], ['Traitement', 'Absente', 1, 1]];
function scBarplot(S) {
  const y0 = 200, E = 50;
  let h = ecrit(450, 30, 'Résidus standardisés du test du khi-deux', 17)
    + [-2, -1, 0, 1, 2].map(z => `<path d="M140 ${y0 - z * E}h-7" stroke="#55607a" stroke-width="2"/>` + D.txt(126, y0 - z * E + 5, String(z).replace('-', '−'), 'font-size="13" fill="#33415f" text-anchor="end"')).join('')
    + `<path d="M140 ${y0 - 3 * E}V${y0 + 3 * E}" stroke="#55607a" stroke-width="2"/>`;
  BARRES.forEach(([l, c, i, j], k) => {
    const v = STDn[i][j], x = 190 + k * 150, yy = v > 0 ? y0 - v * E : y0;
    h += `<g data-k="b${i}${j}"><rect class="cadre" x="${x}" y="${yy.toFixed(1)}" width="100" height="${(Math.abs(v) * E).toFixed(1)}" fill="${couleurRes(v)}" opacity=".85"/></g>`
      + ecrit(x + 50, v > 0 ? yy - 8 : yy + Math.abs(v) * E + 20, v > 0 ? '+2,62' : '−2,62', 14, couleurRes(v))
      + ecrit(x + 50, 372, l, 13) + ecrit(x + 50, 390, c, 13, GRIS);
  });
  h += `<path d="M140 ${y0}H800" stroke="#55607a" stroke-width="1.5"/>` + [2, -2].map(z => `<path d="M140 ${y0 - z * E}H800" stroke="${ENCRE}" stroke-width="2" stroke-dasharray="7 6"/>`).join('');
  S.dessine(`<g>${h}</g>`);
}
/* mosaïque de exo1 : résidus de Pearson ; bleu si > 2, rouge si < −2 (mosaicplot, shade = TRUE) */
const EXO1 = [[470, 27], [350, 50], [380, 73]], PEARSON1 = [[1.34, -3.80], [-0.29, 0.83], [-1.13, 3.19]];
function scMosaic(S, r) {
  const x0 = 120, y0 = 50, W = 540, Hh = 290, gap = 10, tot = [497, 400, 453], N = 1350, noms = ['Court', 'Moyen', 'Long'];
  let h = mono(x0 + W / 2, 30, 'mosaicplot(exo1, shade = TRUE)', 14), x = x0;
  noms.forEach((nom, i) => {
    const w = (W - 2 * gap) * tot[i] / N; let y = y0;
    [0, 1].forEach(j => {
      const hh = (Hh - gap) * EXO1[i][j] / tot[i], res = PEARSON1[i][j];
      const fill = res > 2 ? '#8080ff' : res < -2 ? '#ff8080' : '#fff';
      h += `<g data-k="mo${i}${j}"><rect class="cadre" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${hh.toFixed(1)}" fill="${fill}" stroke="${ENCRE}" stroke-width="1.5" ${res < 0 ? 'stroke-dasharray="5 4"' : ''}/></g>`;
      if (hh > 30) h += ecrit(x + w / 2, y + hh / 2 + 5, EXO1[i][j], 15, ENCRE, 'pointer-events="none"');
      y += hh + gap;
    });
    h += ecrit(x + w / 2, y0 + Hh + 24, nom, 15);
    x += w + gap;
  });
  h += ecrit(x0 - 10, y0 + 130, 'Faible', 14, ENCRE, 'text-anchor="end"') + ecrit(x0 - 10, y0 + Hh - 14, 'Importante', 14, ENCRE, 'text-anchor="end"')
    + `<rect x="700" y="90" width="26" height="22" fill="#8080ff" stroke="${ENCRE}"/>${ecrit(734, 107, 'résidu > 2', 14, BLEU, 'text-anchor="start"')}`
    + `<rect x="700" y="130" width="26" height="22" fill="#ff8080" stroke="${ENCRE}" stroke-dasharray="5 4"/>${ecrit(734, 147, 'résidu < −2', 14, ROUGE, 'text-anchor="start"')}`
    + `<rect x="700" y="170" width="26" height="22" fill="#fff" stroke="${ENCRE}"/>${ecrit(734, 187, 'entre −2 et 2', 14, GRIS, 'text-anchor="start"')}`
    + ecrit(790, 240, 'surface ∝ effectif', 14, GRIS);
  if (r.repondu) h += ecrit(790, 290, '27 observées', 14, ROUGE) + ecrit(790, 310, 'contre 55,22 attendues', 14, ROUGE);
  S.dessine(`<g>${h}</g>`);
}
const STD3 = [[9.07, -11.42, 1.31], [-9.07, 11.42, -1.31]];
function scCas3(S, r) {
  const T = tab({ x: 30, y: 50, lw: 60, cw: 130, ch: 64, hh: 40, lignes: ['A', 'B'], cols: ['Satisfaisant', 'Médiocre', 'Défectueux'], marges: false, coin: 'type', taille: 20 });
  let h = T.cadre + ecrit(T.x + T.w / 2, 34, 'Cas 3 · laminoir : effectif et résidu standardisé', 15, VERT);
  [[870, 98, 73], [122, 86, 10]].forEach((l, i) => l.forEach((m, j) => {
    const z = STD3[i][j], fort = Math.abs(z) > 2;
    h += (fort ? T.fond(i, j, couleurRes(z), Math.min(0.5, 0.1 + Math.abs(z) * 0.035)) : '') + (r.repondu && i === 1 && j === 1 ? `<rect x="${T.X(1) + 4}" y="${T.Y(1) + 4}" width="${T.cw - 8}" height="${T.ch - 8}" rx="8" fill="none" stroke="${ENCRE}" stroke-width="3.5"/>` : '')
      + T.n(i, j, m, { dy: 2 }) + T.sous(i, j, `z = ${z > 0 ? '+' : '−'}${String(Math.abs(z)).replace('.', ',')}`, { dy: 24, couleur: fort ? couleurRes(z) : GRIS });
  }));
  S.dessine(`<g>${h}${cles(T, 'z')}</g>`);
  APD.taper(S, { x: 510, y: 40, w: 375, taille: 12.5, lignes: ['> chisq.test(exo3)', ...S_EXO3] }, false);
  APD.taper(S, { x: 30, y: 236, w: 450, taille: 13, lignes: ['> round(chisq.test(exo3)$stdres, 2)', '  Satisfaisant Médiocre Défectueux', 'A         9.07   -11.42       1.31', 'B        -9.07    11.42      -1.31'] }, false);
  if (r.repondu) S.dessine(`<g>${ecrit(700, 260, 'B, médiocre :', 16, BLEU)}${ecrit(700, 288, '86 observés', 16, BLEU)}${ecrit(700, 314, 'contre 31,86 attendus', 16, BLEU)}</g>`);
}

JEU.niveau('m6-n3', {
  panneauTitre: 'Le dossier',
  description: 'La correction de Yates qui rétrécit les contributions, puis les résidus colorés des souris, leur diagramme en barres et une mosaïque',
  astuce: 'Lis « Le cours » avant de répondre. Bleu : plus qu\'attendu ; rouge : moins qu\'attendu. Flèches ← → pour avancer ou reculer.',
  panneau: dossier3,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le khi-deux a parlé : p = 0,0087, l'exposition et la tumeur sont associées. Deux questions restent.
        <ul><li>Un effectif théorique vaut <b>6,27</b>, tout près du seuil 5 : l'approximation par la loi du khi-deux est-elle fiable ? Réponse du cours : la <b>correction de Yates</b>.</li>
        <li>Le test dit <b>si</b> les variables sont liées, pas <b>où</b> dans le tableau. Réponse : les <b>résidus</b>.</li></ul>`,
      scene: (S, r) => scMission3(S, r.anim) },

    { titre: 'Entiers contre loi continue', source: 'S8 association · correction de Yates',
      texte: 'Pourquoi les petits effectifs posent-ils problème ?',
      lecon: '<p>Les effectifs sont des <b>entiers</b> ; la loi du khi-deux est <b>continue</b>. Avec de petits effectifs, l\'approximation exagère l\'écart.</p>'
        + H.def('Correction de Yates :', 'une <b>correction de continuité</b> de la statistique, utilisable quand certains effectifs théoriques sont <b>inférieurs à 5</b>, à condition qu\'ils soient <b>tous supérieurs à 3</b>.')
        + '<p>En dessous de 3, il faut une autre solution : simulation ou test exact (niveau 4).</p>',
      q: { p: 'Dans quel cas peut-on utiliser la correction de Yates ?', colonne: true, o: [
        ['Le plus petit effectif théorique vaut 4,2', true, 'Sous 5 mais au-dessus de 3 : c\'est exactement le cas prévu par le cours.'],
        ['Le plus petit effectif théorique vaut 2,4', false, '2,4 est sous 3 : le cours exige que tous les effectifs théoriques dépassent 3. Il faut un test exact ou une simulation (niveau 4).'],
        ['Un effectif observé vaut 2, mais tous les théoriques dépassent 5', false, 'Les conditions portent sur les effectifs théoriques. S\'ils sont tous ≥ 5, le khi-deux classique s\'applique : c\'est le cas des souris (6,27).']] },
      scene: scRegle },

    { titre: 'La statistique de Yates', source: 'S8 association · correction de Yates',
      texte: 'La correction tient en une demi-unité.',
      lecon: '<p>On retire <b>1/2</b> à la valeur absolue de chaque écart avant de l\'élever au carré :</p>'
        + APD.f(`χ²<sub>n</sub> = Σ<sub>i</sub> Σ<sub>j</sub> ${APD.frac('( |N<sub>i,j</sub> − c<sub>i,j</sub>| − 1/2 )²', 'c<sub>i,j</sub>')} &nbsp; avec c<sub>i,j</sub> = ${APD.frac('N<sub>i,•</sub> × N<sub>•,j</sub>', 'n')}`)
        + '<p>(Le notebook note ici N<sub>i,j</sub> les effectifs, les m<sub>i,j</sub> du niveau 1.) Pour les souris : |19 − 23,27| = 4,27 devient 4,27 − 0,5 = 3,77, et la contribution vaut 3,77² / 23,27 = 0,612 au lieu de 0,784.</p>',
      q: { p: 'Quel effet a la correction sur la statistique et la p-valeur ?', colonne: true, o: [
        ['La statistique diminue, donc la p-valeur augmente', true, 'Chaque écart est réduit d\'une demi-unité : les contributions baissent, la statistique aussi (6,88 → 5,36), et l\'aire à droite, la p-valeur, grandit.'],
        ['La statistique augmente, donc la p-valeur diminue', false, 'On retire 1/2 aux écarts : ils rétrécissent, la statistique ne peut que baisser.'],
        ['La statistique diminue, mais la p-valeur ne change pas', false, 'La p-valeur est l\'aire à droite de la statistique : si la statistique recule vers la gauche, cette aire grandit.']] },
      anim: true, scene: scYates },

    { titre: 'Dans R : correct = TRUE', source: 'S8 association · cellule 22',
      texte: 'Le notebook relance le test des souris avec la correction.',
      lecon: APD.r(['chisq.test(tab_souris, correct = TRUE)'], S_YATES)
        + '<p>La statistique passe de 6,88 à <b>5,36</b>, la p-valeur de 0,0087 à <b>0,0206</b> : même conclusion au risque 5 %, mais moins tranchée. (Le notebook applique la correction aux souris pour comparer, bien que tous leurs effectifs théoriques dépassent 5.)</p>',
      q: { p: 'Au risque α = 1 %, que donne le test corrigé ?', colonne: true, o: [
        ['On ne peut pas rejeter H₀ : 0,02057 &gt; 0,01', true, 'Sans correction (0,0087), on rejetait à 1 % ; avec Yates, non. D\'où la règle : choisir son test avant de regarder les résultats.'],
        ['On rejette H₀ : 0,02057 &lt; 0,01', false, 'Compare : 0,02057 = 2,06 %, plus grand que 1 %. On ne rejette pas.'],
        ['On rejette H₀, comme sans correction', false, 'Sans correction, p = 0,0087 &lt; 0,01 : rejet. Avec Yates, p = 0,02057 &gt; 0,01 : pas de rejet. Les deux versions ne concluent pas pareil à 1 %.']] },
      scene: scCorrect },

    { titre: 'À toi : le test corrigé', source: 'S8 association · cellule 22',
      texte: 'Tape l\'appel avec la correction.',
      lecon: '<p>L\'option <code>correct</code> de <code>chisq.test</code> commande la correction : <code>TRUE</code> pour l\'appliquer, <code>FALSE</code> pour le khi-deux classique.</p>',
      q: { p: 'Écris l\'appel qui lance le test avec la correction de Yates sur <code>tab_souris</code>.', saisie: {
        verifier: APD.codeR(['chisq.test(tab_souris, correct = TRUE)', 'chisq.test(tab_souris)', 'chisq.test(x = tab_souris, correct = TRUE)'], 'La forme : chisq.test(tableau, correct = TRUE).'),
        aide: 'chisq.test(…)', essai: 'chisq.test(tab_souris, correct = TRUE)',
        ex: 'R affiche X-squared = 5.3625, df = 1, p-value = 0.02057. Pour un 2 × 2, <code>chisq.test(tab_souris)</code> tout court donne la même chose : c\'est l\'étape suivante.' } },
      anim: true, scene: (S, r) => APD.taper(S, { x: 60, y: 110, w: 780, taille: 14, lignes: r.repondu ? ['> chisq.test(tab_souris, correct = TRUE)', ...S_YATES] : ['> '] }, r.anim) },

    { titre: 'Le réglage par défaut de R', source: 'S8 association · correction de Yates (remarque)',
      texte: 'Un piège classique de l\'examen.',
      lecon: '<p>R n\'applique cette correction <b>par défaut</b> qu\'aux tableaux <b>2 × 2</b> :</p><ul><li>pour un 2 × 2, <code>chisq.test(tab)</code> seul donne la version corrigée ; il faut <code>correct = FALSE</code> pour le khi-deux classique ;</li>'
        + '<li>pour un tableau plus grand (le 3 × 2 du cas 1), aucune correction ;</li><li>si la p-valeur est calculée par simulation (<code>simulate.p.value = TRUE</code>), aucune correction n\'est faite.</li></ul>',
      q: { p: '<code>chisq.test(tab_souris)</code> affiche X-squared = 5.3625. Pourquoi pas 6.8781 ?', colonne: true, o: [
        ['Pour un tableau 2 × 2, R applique la correction de Yates par défaut', true, 'C\'est le piège : sans option, un 2 × 2 est corrigé. Pour retrouver 6.8781, il faut écrire correct = FALSE.'],
        ['Parce qu\'un effectif observé vaut 2', false, 'R ne regarde pas les effectifs pour décider : il corrige par défaut tout tableau 2 × 2.'],
        ['R s\'est trompé', false, 'Pas d\'erreur : 5.3625 est la statistique corrigée de Yates, appliquée par défaut aux 2 × 2.']] },
      scene: scDefaut },

    { titre: 'Les résidus', source: 'S8 association · étude des résidus',
      texte: 'Le test dit si les variables sont associées ; les résidus disent où.',
      lecon: H.def('Résidu (de Pearson) :', 'le terme dont le carré est la contribution de la case au khi-deux.')
        + APD.f(`${APD.frac('N<sub>i,j</sub> − c<sub>i,j</sub>', APD.rac('c<sub>i,j</sub>'))} &nbsp; ; &nbsp; case (Contrôle, Présente) : ${APD.frac('19 − 23,27', APD.rac('23,27'))} = −0,886`)
        + '<p>(−0,886)² = 0,784 : on retrouve la contribution. Sous H₀, les résidus suivent approximativement une loi normale centrée réduite. <b>Positif</b> : plus d\'individus qu\'attendu ; <b>négatif</b> : moins.</p>',
      q: { p: 'Le résidu de la case (Traitement, Présente) vaut +1,045. Que dit le signe + ?', colonne: true, o: [
        ['On observe plus de souris exposées avec tumeur qu\'attendu sous l\'indépendance', true, '21 observées contre 16,73 attendues : l\'écart est positif, la case est en bleu.'],
        ['On observe moins de souris exposées avec tumeur qu\'attendu', false, 'Moins qu\'attendu donnerait un résidu négatif (en rouge), comme pour (Contrôle, Présente) : 19 contre 23,27.'],
        ['La case est anormale', false, 'Le signe dit seulement le sens de l\'écart. Pour juger qu\'une case est anormale, on compare le résidu standardisé à 2 : étape suivante.']] },
      anim: true, scene: scResidus },

    { titre: 'Les résidus standardisés', source: 'S8 association · étude des résidus',
      texte: 'Pour lire un résidu comme une valeur de la loi normale, il faut le standardiser.',
      lecon: '<p>Une meilleure approximation de la loi normale centrée réduite s\'obtient en divisant encore par une estimation de l\'écart-type, ' + APD.rac('(1 − N<sub>i,•</sub>/n)(1 − N<sub>•,j</sub>/n)') + '. On obtient les</p>'
        + H.def('Écarts réduits (résidus standardisés) :', APD.frac('N<sub>i,j</sub> − c<sub>i,j</sub>', APD.rac('(1 − N<sub>i,•</sub>/n)(1 − N<sub>•,j</sub>/n) c<sub>i,j</sub>')))
        + APD.f(`${APD.frac('19 − 23,27', APD.rac('(1 − 32/55)(1 − 40/55) × 23,27'))} = −2,62`)
        + '<p>On les lit comme des valeurs d\'une loi normale centrée réduite : <b>au-delà de 2 en valeur absolue</b>, la case est anormale. On peut aussi les étudier comme des résidus de régression (normalité, valeurs aberrantes).</p>',
      q: { p: 'Les quatre écarts réduits valent ± 2,62. Combien de cases sont anormales ?', o: [
        ['Les quatre', true, '|± 2,62| = 2,62 &gt; 2 dans chaque case : les quatre s\'écartent nettement de l\'indépendance.'],
        ['Aucune', false, '2,62 dépasse 2 : on est au-delà du seuil.'],
        ['Seulement les deux négatives', false, 'On compare la valeur absolue à 2 : −2,62 et +2,62 sont aussi anormales l\'une que l\'autre.']] },
      scene: scStd },

    { titre: 'Dans R : $residuals et $stdres', source: 'S8 association · cellule 28',
      texte: 'R donne les deux sortes de résidus.',
      lecon: APD.r(['chi_souris <- chisq.test(tab_souris, correct = FALSE)', 'chi_souris$residuals', 'chi_souris$stdres'], [...S_RES, ...S_STD])
        + H.def('Le piège :', 'les résidus simples (<code>$residuals</code>) ne dépassent pas 2 ici, alors que le test est significatif. Ce sont les résidus standardisés (<code>$stdres</code>) qu\'on compare à 2.'),
      q: { p: 'Quelle sortie compares-tu à 2 pour repérer les cases anormales ?', o: [
        ['$stdres', true, 'Les résidus standardisés suivent mieux la loi normale centrée réduite : ± 2,62, au-delà de 2.'],
        ['$residuals', false, 'Les résidus simples sont trop petits pour cette lecture (au plus 1,71 ici) : ils cacheraient l\'association.'],
        ['$expected', false, '$expected donne les effectifs théoriques, pas des écarts.']] },
      scene: scSortieRes },

    { titre: 'À toi : les résidus standardisés', source: 'S8 association · cellule 28',
      texte: 'Extrais-les toi-même.',
      lecon: '<p>Comme pour <code>$expected</code>, on extrait les résidus de la liste rendue par <code>chisq.test</code>. Le résultat du test est rangé dans <code>chi_souris</code>.</p>',
      q: { p: 'Écris la ligne qui affiche les résidus standardisés du test rangé dans <code>chi_souris</code>.', saisie: {
        verifier: APD.codeR(['chi_souris$stdres', 'chisq.test(tab_souris, correct = FALSE)$stdres', 'chisq.test(tab_souris)$stdres', 'chisq.test(tab_souris, correct = TRUE)$stdres'], 'Le nom du résultat, un $, puis stdres.'),
        aide: 'chi_souris$…', essai: 'chi_souris$stdres',
        ex: '<code>chi_souris$stdres</code> affiche ± 2,622616 dans les quatre cases.' } },
      anim: true, scene: (S, r) => APD.taper(S, { x: 150, y: 110, w: 600, taille: 14, lignes: r.repondu ? ['> chi_souris$stdres', ...S_STD] : ['> '] }, r.anim) },

    { titre: 'Le diagramme des résidus', source: 'S8 association · cellule 29',
      texte: 'Le notebook dessine les résidus standardisés.',
      lecon: APD.r(['barplot(as.vector(chi_souris$stdres),', '        names.arg = paste(rep(rownames(tab_souris), each = ncol(tab_souris)),', '                          rep(colnames(tab_souris), times = nrow(tab_souris)),',
        '                          sep = " / "),', '        las = 2, ylab = "Résidu standardisé",', '        main = "Résidus standardisés du test du khi-deux")', 'abline(h = c(-2, 2), lty = 2)'])
        + '<p>Une barre qui dépasse une ligne pointillée (−2 ou 2) signale une case anormale ; vers le haut, plus qu\'attendu ; vers le bas, moins.</p>',
      q: { p: 'Quelle barre montre que les souris exposées ont plus de tumeurs qu\'attendu ? (tu peux cliquer)', o: [
        ['Traitement / Présente', true, '+2,62 : au-dessus de la ligne 2. Et Contrôle / Présente à −2,62 : moins de tumeurs qu\'attendu chez les souris de contrôle. (Remarque sur le notebook : son code range les noms ligne par ligne et les valeurs colonne par colonne ; pour ce 2 × 2, les signes coïncident et le graphique reste juste.)', 'b10'],
        ['Contrôle / Présente', false, '−2,62 : sous la ligne −2. Elle montre moins de tumeurs qu\'attendu chez les souris de contrôle.', 'b00'],
        ['Traitement / Absente', false, '−2,62 : moins de souris exposées sans tumeur qu\'attendu. C\'est l\'autre face du même constat, mais la question porte sur les tumeurs.', 'b11']] },
      scene: scBarplot },

    { titre: 'Le graphique en mosaïque', source: 'S8 association · cas 1 (graphiques)',
      texte: 'Pour le cas 1 (dispersion et rang), le notebook trace une mosaïque.',
      lecon: APD.r(['mosaicplot(exo1, shade = TRUE, type = "pearson")'])
        + '<p>Chaque rectangle est une case, de <b>surface proportionnelle à son effectif</b>. Avec <code>shade = TRUE</code>, les résidus (ici de Pearson) colorent les cases : <b>bleu</b> = plus d\'observations qu\'attendu sous l\'indépendance, <b>rouge</b> = moins ; seules les cases dont le résidu dépasse 2 en valeur absolue sont colorées. Le notebook trace aussi <code>vcd::assoc</code> et <code>vcd::mosaic</code> (package vcd, absent ici : graphiques seulement cités).</p>'
        + '<p>Remarque sur le notebook : sa légende écrit « rouge : valeur absolue des résidus inférieure 2 » ; il faut lire « résidu inférieur à −2 ».</p>',
      q: { p: 'Que signifie le rectangle rouge (Court, Importante) ? (tu peux cliquer)', colonne: true, o: [
        ['Il y a moins de pièces courtes à dispersion importante qu\'attendu sous l\'indépendance', true, '27 observées contre 55,22 attendues : résidu −3,80, case rouge. Les résidus standardisés du cas 1 le confirment : −5,07 pour (Court, Importante), +5,07 pour (Court, Faible).', 'mo01'],
        ['Il y a plus de pièces longues à dispersion importante qu\'attendu', false, 'C\'est vrai, mais c\'est le rectangle bleu (Long, Importante), résidu +3,19.', 'mo21'],
        ['La case est rouge parce qu\'elle contient peu de pièces', false, 'La taille du rectangle dit l\'effectif ; la couleur dit le résidu. Une petite case reste blanche si elle est proche de l\'attendu.']] },
      scene: scMosaic },

    { titre: 'Cas 3 : le laminoir', source: 'S8 association · cas 3',
      texte: 'Dernier exercice du notebook sur le khi-deux.',
      lecon: '<p>Énoncé : à la sortie d\'un laminoir, des bobines de tôle sont cerclées avec des feuillards de type A ou B. Cerclages satisfaisants, médiocres ou défectueux, sur 1259 bobines. Le type de feuillard a-t-il une influence sur la qualité du cerclage ?</p>'
        + APD.r(['exo3 <- matrix(c(870, 122, 98, 86, 73, 10), nrow = 2)', 'chisq.test(exo3)'], S_EXO3)
        + '<p><code>&lt; 2.2e-16</code> : plus petit que ce que R affiche (la valeur exacte, lue avec <code>$p.value</code>, vaut 5,0 × 10<sup>−29</sup>). Conditions remplies (plus petit effectif théorique : 14,37). On rejette l\'indépendance. (Le notebook écrit, par coquille, H₁ : « le type et la catégorie sont indépendants » ; il faut lire « associés ».)</p>',
      q: { p: 'Quelle case a le plus grand écart réduit ? (tu peux cliquer)', o: [
        ['B, médiocre (+11,42)', true, '86 cerclages médiocres observés avec le type B contre 31,86 attendus : le type B donne bien plus de cerclages médiocres qu\'attendu.', 'z11'],
        ['A, satisfaisant (+9,07)', false, '+9,07 est grand aussi, mais +11,42 l\'est davantage (et −11,42 pour A, médiocre).', 'z00'],
        ['B, défectueux (−1,31)', false, '|−1,31| &lt; 2 : cette case ne s\'écarte pas nettement de l\'indépendance.', 'z12']] },
      scene: scCas3 },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais corriger le khi-deux pour les petits effectifs, et trouver où se cache l\'association.'
        + H.cle('<b>Yates</b> : quand certains effectifs théoriques sont sous 5 (mais tous au-dessus de 3), on retire 1/2 à chaque |écart| ; la statistique baisse, la p-valeur monte. '
          + 'R corrige <b>par défaut</b> les 2 × 2 : <code>correct = FALSE</code> pour le khi-deux classique. <b>Résidus</b> : <code>$residuals</code> = (m − c) / √c ; on compare à 2 les <b>résidus standardisés</b> <code>$stdres</code>. '
          + 'Positif : plus qu\'attendu (bleu) ; négatif : moins (rouge).'),
      scene: scBarplot }
  ]
});

/* =====================================================================
   Niveau 4 · Les tests exacts — effectifs théoriques trop petits (yeux × cheveux), solutions (simulation, fusion, Yates,
   tests exacts), Fisher (cadre, loi hypergéométrique, fisher.test), Barnard, quatre p-valeurs, Fisher-Freeman-Halton
   (tableaux de mêmes marges, P(γ), D, p₂, remarques), exemple simulé, cas 4, quel test choisir.
   S8 association : remarque (cellule 19), tests exacts (30-58), cas 4 (129).
   ===================================================================== */
function dossier4(r) {
  let d = H.champ('Yeux × cheveux', '4 × 4, n = 120');
  if (vu(r, 1)) d += H.champ('Effectifs théoriques', '6 cases ≤ 5, dont 4 ≤ 3', neuf(r, 1));
  if (vu(r, 2)) d += H.champ('Solution', 'un test exact', neuf(r, 2));
  let s = '';
  if (vu(r, 3)) s += H.champ('H₀ (Fisher)', 'π<sub>A,1</sub> = π<sub>A,2</sub>', neuf(r, 3));
  if (vu(r, 4)) s += H.champ('Loi sous H₀', 'hypergéométrique (exacte)', neuf(r, 4));
  if (vu(r, 5)) s += H.champ('fisher.test', 'p = 0,01304', neuf(r, 5));
  if (vu(r, 7)) s += H.champ('Barnard (bilatéral)', 'p = 0,0094', neuf(r, 7));
  if (vu(r, 8)) s += H.champ('Choix du test', 'avant, d\'après les conditions', neuf(r, 8));
  let f = '';
  if (vu(r, 9)) f += H.champ('Cases libres', '(h − 1)(k − 1) = 9', neuf(r, 9));
  if (vu(r, 10)) f += H.champ('Anormal', 'peu probable sous H₀', neuf(r, 10));
  if (vu(r, 11)) f += H.champ('Niveau', 'au plus α : conservatif', neuf(r, 11));
  if (vu(r, 12)) f += H.champ('Yeux × cheveux', 'p = 0,000168 : H₀ rejetée', neuf(r, 12));
  if (vu(r, 14)) f += H.champ('Cas 1 à 3', 'mêmes conclusions qu\'au khi-deux', neuf(r, 14));
  return H.env('data', 'Les données', 'conditions', d) + (s ? H.env('paquet', 'Souris, 2 × 2', 'Fisher et Barnard', s) : '')
    + (f ? H.env('trame', 'Plus de deux modalités', 'Fisher-Freeman-Halton', f) : '');
}
async function scMissionY(S, anim) {
  const T = tabY();
  S.dessine(`<g>${T.cadre}</g>`);
  await montre(S, [...OBSY.map((l, i) => l.map((m, j) => T.n(i, j, m)).join('')), bords(T, TLY, TCY, 120)], anim, 380);
  const t = S.dessine(`<g>${ecrit(455, 362, '16 cases pour 120 personnes : des effectifs théoriques petits', 16, ORANGE)}</g>`);
  if (anim) await S.apparait(t, 400);
}
const couleurC = c => (c <= 3 ? '#fecaca' : c <= 5 ? '#fed7aa' : '#dcfce7');
function scExpY(S, r) {
  const T = tabY({ coin: 'c (théorique)' });
  let h = T.cadre;
  EXPY.forEach((l, i) => l.forEach((c, j) => { h += T.fond(i, j, couleurC(c)) + T.n(i, j, APD.num(c).replace(/,(\d)$/, ',$10'), { couleur: c <= 3 ? ROUGE : c <= 5 ? ORANGE : ENCRE }); }));
  h += bords(T, TLY, TCY, 120) + `<rect x="200" y="346" width="22" height="20" fill="#fecaca"/>${ecrit(230, 361, 'c ≤ 3 : 4 cases', 14, ROUGE, 'text-anchor="start"')}`
    + `<rect x="420" y="346" width="22" height="20" fill="#fed7aa"/>${ecrit(450, 361, '3 < c ≤ 5 : 2 cases', 14, ORANGE, 'text-anchor="start"')}<rect x="640" y="346" width="22" height="20" fill="#dcfce7"/>${ecrit(670, 361, 'c > 5', 14, VERT, 'text-anchor="start"')}`;
  S.dessine(`<g>${h}</g>`);
  if (r.repondu) S.dessine(APD.tampon(796, 190, 'YATES EXCLU', ROUGE));
}
function scSolutions(S, r) {
  const C = [['Simulation', 'simulate.p.value = TRUE', BLEU], ['Fusionner des modalités', 'change les variables testées', GRIS], ['Correction de Yates', 'seulement si tous les c > 3', ORANGE],
    ['Test exact', 'Fisher, Barnard (2 × 2) · Fisher-Freeman-Halton', VERT]];
  S.dessine(`<g>${ecrit(450, 46, 'Effectifs théoriques trop petits → quatre solutions', 19)}${C.map(([t, s, c], k) => carte(60 + (k % 2) * 400, 80 + Math.floor(k / 2) * 140, 380, 110, t, s, c, r.repondu && k === 3)).join('')}</g>`);
}
function scFisherCadre(S, r) {
  const y0 = 320, HB = 220;
  const barre = (x, nom, n, nA, t) => { const hA = HB * nA / n; return `<rect x="${x}" y="${y0 - HB}" width="130" height="${HB}" fill="#fff" stroke="${ENCRE}" stroke-width="2.5"/><rect x="${x}" y="${(y0 - hA).toFixed(1)}" width="130" height="${hA.toFixed(1)}" fill="${ROUGE}" opacity=".7"/>`
    + ecrit(x + 65, y0 + 26, nom, 16) + ecrit(x + 65, y0 + 46, `n = ${n}, n_A = ${nA}`, 13, GRIS) + ecrit(x + 65, y0 - hA - 10, t, 15, ROUGE); };
  let h = ecrit(450, 40, 'A = tumeur : proportion de A dans chaque groupe', 17) + barre(220, 'Contrôle (population 1)', 32, 19, '19/32 ≈ 0,59') + barre(550, 'Traitement (population 2)', 23, 21, '21/23 ≈ 0,91');
  if (r.repondu) { const y = y0 - HB * 40 / 55; h += `<path d="M190 ${y.toFixed(1)}H710" stroke="${VERT}" stroke-width="3" stroke-dasharray="8 6"/>` + ecrit(450, y - 10, 'si H₀ : 40/55 ≈ 0,73', 15, VERT) + ecrit(450, y + 24, 'même proportion', 14, VERT); }
  S.dessine(`<g>${h}</g>`);
}
function barresH(o) {
  const R = APD.repere({ x: o.x, y: o.y, w: o.w, h: o.h, de: 16.4, a: 32.6, ymax: 0.25, grad: [17, 19, 21, 23, 25, 27, 29, 31], titre: o.titre ?? 'tumeurs dans le groupe Contrôle' });
  return R.svg + R.barres(HYP, { largeur: o.w / 16.2 * 0.72, couleur: k => (o.queue && QUEUE(k) ? ROUGE : k === 19 ? ORANGE : '#86efac') })
    + R.marque(19, { label: 'observé : 19', haut: o.h * 0.62, couleur: ORANGE }) + (o.queue ? R.texte(29.5, 0.2, 'rouge : tableaux au plus', `font-size="13" font-weight="800" fill="${ROUGE}"`) + R.texte(29.5, 0.175, 'aussi probables que 19', `font-size="13" font-weight="800" fill="${ROUGE}"`) : '');
}
function urne() {
  let h = `<path d="M60 90h220v250a20 20 0 0 1 -20 20h-180a20 20 0 0 1 -20 -20z" fill="#f8fafc" stroke="${ENCRE}" stroke-width="3"/>`;
  for (let k = 0; k < 55; k++) h += `<circle cx="${85 + (k % 8) * 24}" cy="${120 + Math.floor(k / 8) * 32}" r="9" fill="${k < 40 ? ROUGE : '#cbd5e1'}" stroke="#fff" stroke-width="1.5"/>`;
  return h + ecrit(170, 70, '55 souris, dont 40 avec tumeur', 15) + ecrit(170, 386, 'on tire 32 souris (Contrôle) sans remise', 14, VERT);
}
function scHyper(S) {
  S.dessine(`<g>${urne()}${D.fleche(300, 220, 360, 220, { couleur: VERT, ep: 4 })}${barresH({ x: 400, y: 60, w: 460, h: 250 })}${ecrit(630, 40, 'loi de n_A,1 sous H₀ : hypergéométrique', 15, VERT)}</g>`);
}
function scFisherR(S, r, saisie) {
  S.dessine(`<g>${barresH({ x: 50, y: 70, w: 380, h: 230, queue: !saisie || r.repondu })}</g>`);
  const lignes = saisie && !r.repondu ? ['> '] : ['> fisher.test(tab_souris)', ...S_FISHER];
  return consoleR(S, { x: 460, y: 30, w: 430, taille: 12, lignes, surl: !saisie && r.repondu ? 4 : null }, saisie && r.anim);
}
function scBarnard(S, r) {
  return consoleR(S, { x: 90, y: 30, w: 720, taille: 13, lignes: ['> # package Barnard absent ici : sortie recopiée du notebook', '> barnard.test(tab_souris[1,1], tab_souris[2,1],', '+              tab_souris[1,2], tab_souris[2,2])', ...S_BARNARD], surl: r.repondu ? 12 : null }, false);
}
function scQuatre(S, r) {
  S.dessine(`<g>${echelleP([['khi-deux', 0.008726, '0,0087', BLEU], ['Yates', 0.02057, '0,0206', ORANGE], ['Fisher', 0.01304, '0,0130', VERT], ['Barnard', 0.00938447, '0,0094', VIOLET]], [[0.05, 'α = 5 %'], [0.01, 'α = 1 %']], { y0: 60, pas: 54 })}</g>`);
  if (r.repondu) S.dessine(APD.tampon(450, 358, 'LE TEST SE CHOISIT AVANT', VERT));
}
async function scGamma(S, r) {
  const T = tabY({ coin: 'mêmes marges' });
  S.dessine(`<g>${T.cadre}${bords(T, TLY, TCY, 120)}${ecrit(455, 362, 'les marges ne disent rien du lien : ce sont les cases intérieures', 15, GRIS)}</g>`);
  if (!r.repondu) { S.dessine(`<g>${OBSY.map((l, i) => l.map((_, j) => T.n(i, j, '?', { couleur: '#9aa6bd' })).join('')).join('')}</g>`); return; }
  const libres = [], deduites = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const libre = i < 3 && j < 3;
    (libre ? libres : deduites).push(T.fond(i, j, libre ? '#bbf7d0' : '#e5e7eb') + T.n(i, j, libre ? 'libre' : 'déduite', { taille: 14, couleur: libre ? VERT : GRIS, dy: 5 }));
  }
  await montre(S, [...libres, deduites.join('')], r.anim, 200);
}
function scGammaSouris(S, r) {
  const x0 = 34, pas = 52, yb = 230, E = 560;
  let h = ecrit(450, 34, 'Exemple : Γ pour les souris, les 16 tableaux de marges 32, 23 / 40, 15', 16, VERT) + `<path d="M${x0 - 6} ${yb}H${x0 + 16 * pas}" stroke="#55607a" stroke-width="2"/>`;
  HYP.forEach(([k, p], idx) => {
    const x = x0 + idx * pas, hb = p > 0 ? Math.max(1.5, p * E) : 0, rouge = r.repondu && QUEUE(k);
    h += `<rect x="${x + 6}" y="${(yb - hb).toFixed(1)}" width="38" height="${hb.toFixed(1)}" fill="${rouge ? ROUGE : k === 19 ? ORANGE : '#86efac'}"/>`;
    const m = [[k, 32 - k], [40 - k, k - 17]];
    h += `<rect x="${x + 1}" y="${yb + 10}" width="48" height="40" rx="4" fill="#fff" stroke="${k === 19 ? ORANGE : '#b9c4d8'}" stroke-width="${k === 19 ? 3 : 1.2}"/>`
      + m.map((l, i) => l.map((v, j) => D.txt(x + 13 + j * 24, yb + 26 + i * 18, v, 'font-size="11" font-weight="700" fill="#1b2440"')).join('')).join('');
  });
  h += ecrit(x0 + 2 * pas + 25, yb - 70, 'observé', 13, ORANGE) + ecrit(450, 312, 'hauteur de la barre : P(γ), probabilité du tableau sous H₀', 15, GRIS);
  if (r.repondu) h += ecrit(450, 348, 'rouge : les tableaux au plus aussi probables que l\'observé', 15, ROUGE) + ecrit(450, 374, 'somme des barres rouges = 0,01304, la p-valeur de fisher.test', 15, ROUGE);
  S.dessine(`<g>${h}</g>`);
}
function scRemarques(S, r) {
  const marches = '<path d="M0 0h20v-12h20v-10h20v-18h20v-24" fill="none" stroke="#2554c7" stroke-width="3"/><path d="M0 -50h90" stroke="#b42318" stroke-width="2" stroke-dasharray="5 4"/>';
  S.dessine(`<g>${carte(40, 80, 260, 150, 'Exact', 'aucune approximation', VERT)}${carte(320, 80, 260, 150, 'Conservatif', 'niveau réel ≤ α (loi discrète)', BLEU, r.repondu)}${carte(600, 80, 260, 150, 'Grands effectifs', 'p-valeur par simulation', ORANGE)}
    <g transform="translate(405 300)">${marches}</g>${ecrit(450, 332, 'les probabilités avancent par marches : on reste sous α', 14, GRIS)}${ecrit(510, 254, 'α', 14, ROUGE)}</g>`);
}
function scFFH(S, r, saisie) {
  const lignes = saisie && !r.repondu ? ['> set.seed(123)', '> '] : ['> set.seed(123)', '> fisher.test(tab_yeux_cheveux,', '+             simulate.p.value = TRUE,', '+             B = 500000)', ...S_FFH];
  const p = consoleR(S, { x: 40, y: 30, w: 820, taille: 13, lignes, surl: !saisie && r.repondu ? 0 : null }, saisie && r.anim);
  S.dessine(`<g>${ecrit(450, 330, 'Γ contient environ 8,06 × 10²⁸³ tableaux : R en tire B = 500 000 au hasard', 16, VERT)}${!saisie || r.repondu ? ecrit(450, 362, '0,000168 < 0,05 : dépendance significative au risque 5 %', 16, ROUGE) : ''}</g>`);
  return p;
}
function scCas4(S) {
  const T = tab({ x: 70, y: 60, lw: 190, cw: 210, ch: 60, hh: 44, lignes: ['Cas 1 · pièces', 'Cas 2 · photos', 'Cas 3 · laminoir'], cols: ['khi-deux', 'Fisher-Freeman-Halton', 'décision à 5 %'], marges: false, coin: 'p-valeurs', taille: 19 });
  const V = [['6,5 × 10⁻⁷', '2,4 × 10⁻⁷', 'association'], ['0,718', '0,733', 'H₀ conservée'], ['5,0 × 10⁻²⁹', '7,2 × 10⁻²⁴', 'association']];
  let h = T.cadre;
  V.forEach((l, i) => l.forEach((s, j) => { h += T.n(i, j, s, { couleur: j === 2 ? (i === 1 ? VERT : ROUGE) : ENCRE }); }));
  h += mono(450, 330, 'fisher.test(exo1) · fisher.test(exo2) · fisher.test(exo3)', 14) + ecrit(450, 364, 'mêmes conclusions : les conditions du khi-deux étaient remplies', 15, VERT);
  S.dessine(`<g>${h}</g>`);
}
function scArbre(S, anim) {
  const b = (x, y, w, h, l1, l2, c) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="14" fill="#fff" stroke="${c}" stroke-width="3"/>` + ecrit(x, l2 ? y - 5 : y + 6, l1, 15, c) + (l2 ? mono(x, y + 17, l2, 12.5) : '');
  return montre(S, [
    b(450, 50, 440, 54, 'Effectifs théoriques ≥ 5 et n ≥ 50 ?', '', ENCRE),
    D.fleche(360, 78, 220, 150, { couleur: VERT, label: 'oui' }) + b(190, 185, 330, 64, 'Khi-deux d\'indépendance', 'chisq.test(tab, correct = FALSE)', VERT),
    D.fleche(540, 78, 640, 155, { couleur: ROUGE, label: 'non' }) + b(660, 185, 280, 54, 'Tous les c > 3 ?', '', ENCRE),
    D.fleche(610, 213, 500, 285, { couleur: ORANGE, label: 'oui' }) + b(460, 318, 320, 64, 'Correction de Yates', 'chisq.test(tab, correct = TRUE)', ORANGE),
    D.fleche(710, 213, 760, 285, { couleur: ROUGE, label: 'non' }) + b(760, 318, 240, 64, 'Test exact', 'fisher.test(tab)', ROUGE)
      + D.txt(640, 378, '2 × 2 : aussi Barnard · grand tableau : simulate.p.value = TRUE', 'font-size="12.5" font-weight="700" fill="#55607a"')
  ], anim, 350);
}

JEU.niveau('m6-n4', {
  panneauTitre: 'Le dossier',
  description: 'Un tableau aux effectifs théoriques trop petits, la loi hypergéométrique des souris, les tableaux de mêmes marges, puis l\'arbre de choix du test',
  astuce: 'Lis « Le cours » avant de répondre. La règle du niveau : effectifs théoriques trop petits → test exact. Flèches ← → pour avancer ou reculer.',
  panneau: dossier4,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Nouveau tableau, celui du notebook : la couleur des <b>yeux</b> et la couleur des <b>cheveux</b> de 120 personnes. Y a-t-il une association ?
        <p>Problème : avec 4 × 4 = 16 cases pour 120 personnes, beaucoup d'effectifs théoriques sont petits, et le khi-deux ne s'applique plus. Ta mission : découvrir les <b>tests exacts</b> (Fisher, Barnard, Fisher-Freeman-Halton), d'abord sur les souris, puis sur ce tableau.</p>`,
      scene: (S, r) => scMissionY(S, r.anim) },

    { titre: 'Quand le khi-deux ne s\'applique pas', source: 'S8 association · Fisher-Freeman-Halton (exemple)',
      texte: 'On commence, comme toujours, par les effectifs théoriques.',
      lecon: APD.r(['tab_yeux_cheveux <- matrix(c(14, 24, 5, 1,  3, 11, 3, 2,', '                             1, 6, 3, 3,  4, 17, 4, 19),', '  nrow = 4, byrow = TRUE, dimnames = list(',
        '    Yeux = c("Marron", "Noisette", "Vert", "Bleu"),', '    Cheveux = c("Brun", "Châtain", "Roux", "Blond")))', 'chi_yeux_cheveux <- suppressWarnings(', '  chisq.test(tab_yeux_cheveux, correct = FALSE))', 'round(chi_yeux_cheveux$expected, 2)'], S_YEUX_EXP)
        + '<p><b>Six</b> cases ont un effectif attendu inférieur ou égal à 5, dont <b>quatre</b> inférieur ou égal à 3 : les conditions du khi-deux ne sont pas remplies. Sans <code>suppressWarnings</code>, R préviendrait : <code>Chi-squared approximation may be incorrect</code>.</p>',
      q: { p: 'Peut-on utiliser la correction de Yates sur ce tableau ?', colonne: true, o: [
        ['Non : certains effectifs théoriques sont inférieurs à 3', true, 'Yates exige que tous les effectifs théoriques dépassent 3. Ici 2,38, 1,62, 2,71… : il faut une autre solution.'],
        ['Oui : elle sert quand des effectifs théoriques sont sous 5', false, 'Seulement s\'ils restent tous au-dessus de 3. Ici, quatre cases sont à 3 ou moins.'],
        ['Oui : R l\'applique par défaut', false, 'R ne l\'applique par défaut qu\'aux tableaux 2 × 2 ; et de toute façon, des effectifs sous 3 l\'excluent.']] },
      scene: scExpY },

    { titre: 'Les solutions', source: 'S8 association · remarque (difficultés) ; cellule 57',
      texte: 'Le cours propose quatre issues quand les conditions manquent.',
      lecon: '<ul><li>calculer la p-valeur <b>par simulation</b> : <code>simulate.p.value = TRUE</code> ;</li><li><b>fusionner</b> des modalités : mais cela change les variables testées et complique l\'interprétation ;</li>'
        + '<li>la correction de <b>Yates</b>, si tous les effectifs théoriques dépassent 3 ;</li><li>un <b>test exact</b> : Fisher ou Barnard (2 × 2), Fisher-Freeman-Halton (plus de deux modalités).</li></ul>'
        + APD.r(['chisq.test(tab_yeux_cheveux, simulate.p.value = TRUE)'], S_CHISIM)
        + '<p>Une p-valeur simulée varie d\'une exécution à l\'autre (ici 2000 tirages). Remarque sur le notebook : son texte annonce 0,000500, sa cellule affiche 0,0009995 (valeur vérifiée en R). Même conclusion : dépendance significative à 5 %.</p>',
      q: { p: 'Un tableau 2 × 2 a un effectif théorique de 1,8. Que faire ?', colonne: true, o: [
        ['Un test exact : Fisher (ou Barnard)', true, 'Sous 3, Yates est exclu ; un test exact n\'a aucune condition sur les effectifs.'],
        ['La correction de Yates', false, 'Yates demande que tous les effectifs théoriques dépassent 3 : 1,8 est trop petit.'],
        ['Le khi-deux sans correction', false, 'Ses conditions (tous les c ≥ 5) ne sont pas remplies : l\'approximation ne vaut plus.'],
        ['Fusionner les deux colonnes', false, 'Dans un 2 × 2, il ne resterait qu\'une colonne : plus rien à tester. Et fusionner change toujours les variables testées.']] },
      scene: scSolutions },

    { titre: 'Le test exact de Fisher : le cadre', source: 'S8 association · test exact de Fisher',
      texte: 'Retour aux souris, vues autrement : deux populations et une proportion.',
      lecon: '<p><b>Cadre</b> : dans deux populations indépendantes, on observe un caractère qui peut prendre la modalité A. Les fréquences de A dans les deux populations sont les nombres inconnus π<sub>A,1</sub> et π<sub>A,2</sub>. On note n<sub>i</sub> la taille de l\'échantillon i et n<sub>A,i</sub> le nombre d\'individus de l\'échantillon i qui présentent A.</p>'
        + APD.f('H<sub>0</sub> : π<sub>A,1</sub> = π<sub>A,2</sub> &nbsp; contre &nbsp; H<sub>1</sub> : π<sub>A,1</sub> ≠ π<sub>A,2</sub>')
        + '<p><b>Conditions</b> : deux échantillons indépendants, formés de réalisations indépendantes ; n<sub>1</sub> et n<sub>2</sub> peuvent être différents. <b>Aucune condition sur les effectifs.</b></p>'
        + '<p>Souris : A = tumeur ; population 1 = Contrôle (n<sub>1</sub> = 32, n<sub>A,1</sub> = 19) ; population 2 = Traitement (n<sub>2</sub> = 23, n<sub>A,2</sub> = 21). Le notebook écrit aussi H₀ : « X et Y indépendantes » : c\'est la même question.</p>',
      q: { p: 'Pour les souris, que dit H₀ ?', colonne: true, o: [
        ['La proportion de souris à tumeur est la même dans les deux groupes', true, 'π<sub>A,1</sub> = π<sub>A,2</sub> : la fumée ne changerait pas la fréquence des tumeurs. Les proportions observées (19/32 ≈ 0,59 et 21/23 ≈ 0,91) n\'en sont que des estimations.'],
        ['19 = 21', false, '19 et 21 sont des effectifs observés. Une hypothèse porte sur les proportions inconnues des populations, π<sub>A,1</sub> et π<sub>A,2</sub>.'],
        ['Les deux groupes ont la même taille', false, 'Les tailles n<sub>1</sub> = 32 et n<sub>2</sub> = 23 peuvent différer : le cours l\'autorise. H₀ porte sur les proportions de A.']] },
      scene: scFisherCadre },

    { titre: 'La loi hypergéométrique', source: 'S8 association · test exact de Fisher (statistique)',
      texte: 'Sous H₀, on connaît exactement la loi du nombre de tumeurs du groupe Contrôle.',
      lecon: '<p>Sous H₀, les 40 souris à tumeur sont réparties au hasard entre les deux groupes. Le nombre de tumeurs du groupe Contrôle, n<sub>A,1</sub>, est alors le nombre de « tumeurs » obtenues en tirant <b>32 souris sans remise</b> parmi 55, dont 40 ont une tumeur.</p>'
        + H.def('Loi hypergéométrique :', 'la loi d\'un tirage sans remise (cours 2). Le notebook la note :')
        + APD.f(`n<sub>A,1</sub> ∼ ℋ( n<sub>•</sub>, n<sub>1</sub>, ${APD.frac('n<sub>A,1</sub> + n<sub>A,2</sub>', 'n<sub>•</sub>')} ) = ℋ( 55, 32, ${APD.frac('40', '55')} )`)
        + '<p>Cette loi est connue <b>exactement</b>, sans approximation par la loi du khi-deux : d\'où le mot « exact ».</p>',
      q: { p: 'Pourquoi le test de Fisher n\'a-t-il pas de condition sur les effectifs ?', colonne: true, o: [
        ['Il utilise la loi exacte du tableau sous H₀, pas une approximation', true, 'La loi du khi-deux n\'est qu\'une approximation, valable pour des effectifs assez grands. La loi hypergéométrique, elle, est exacte quelle que soit la taille.'],
        ['Parce que les souris sont peu nombreuses', false, 'C\'est l\'inverse : peu d\'individus, c\'est justement le cas où le khi-deux devient douteux. Fisher n\'en souffre pas car sa loi est exacte.'],
        ['Parce qu\'il corrige les écarts comme Yates', false, 'Fisher ne corrige rien : il calcule directement les probabilités des tableaux avec la loi hypergéométrique.']] },
      scene: scHyper },

    { titre: 'fisher.test dans R', source: 'S8 association · cellule 21',
      texte: 'R calcule la p-valeur exacte.',
      lecon: APD.r(['fisher.test(tab_souris)'], S_FISHER)
        + '<p>On lit la <b>p-valeur</b> : 0,01304. C\'est la probabilité, sous H₀, des tableaux aussi anormaux ou plus anormaux que celui observé (barres rouges dans la scène). Les autres lignes (odds ratio, intervalle de confiance) ne sont pas commentées dans le cours.</p>',
      q: { p: 'Quelle décision au risque α = 5 % ?', colonne: true, o: [
        ['On rejette H₀ : 0,01304 &lt; 0,05, comme avec le khi-deux', true, 'Les proportions de tumeurs diffèrent significativement entre les deux groupes. Risque de première espèce : 5 %.'],
        ['On conserve H₀ : 0.1438935 &gt; 0,05', false, '0.1438935 est l\'estimation de l\'« odds ratio », pas la p-valeur. La p-valeur est sur la ligne p-value.'],
        ['On conserve H₀ : l\'intervalle 0.014 – 0.763 contient 0,05', false, 'On ne décide pas avec cet intervalle dans ce cours : on compare la p-valeur, 0,01304, à α.']] },
      scene: (S, r) => scFisherR(S, r, false) },

    { titre: 'À toi : le test de Fisher', source: 'S8 association · cellule 21',
      texte: 'Tape l\'appel toi-même.',
      lecon: '<p>La fonction s\'appelle <code>fisher.test</code> ; elle prend le tableau de contingence, ici <code>tab_souris</code>.</p>',
      q: { p: 'Écris l\'appel qui lance le test exact de Fisher sur <code>tab_souris</code>.', saisie: {
        verifier: APD.codeR(['fisher.test(tab_souris)', 'fisher.test(x = tab_souris)'], 'La forme : fisher.test(tableau).'),
        aide: 'fisher.test(…)', essai: 'fisher.test(tab_souris)',
        ex: 'R affiche p-value = 0.01304 : on rejette H₀ au risque 5 %.' } },
      anim: true, scene: (S, r) => scFisherR(S, r, true) },

    { titre: 'Le test exact de Barnard', source: 'S8 association · test exact de Barnard',
      texte: 'Un autre test exact pour les 2 × 2.',
      lecon: '<p>Mêmes hypothèses et mêmes conditions que le test de Fisher. Sa statistique est trop complexe pour être décrite dans le cours : un logiciel donne la p-valeur, et l\'on décide H₁ si p-valeur ≤ α, H₀ sinon. Pour les 2 × 2 : <code>BarnardTest()</code> (package DescTools), <code>barnard.test()</code> (package Barnard), <code>exact.test()</code> (package Exact).</p>'
        + APD.r(['# package Barnard absent ici : sortie recopiée du notebook', 'barnard.test(tab_souris[1,1], tab_souris[2,1], tab_souris[1,2], tab_souris[2,2])'], S_BARNARD)
        + '<p>Rappel du monde 3 : un test <b>unilatéral</b> (<i>one sided</i>) a une alternative orientée ; un test <b>bilatéral</b> (<i>two sided</i>), une alternative « ≠ ».</p>',
      q: { p: 'Quelle p-valeur utiliser pour H₁ : π<sub>A,1</sub> ≠ π<sub>A,2</sub> ?', o: [
        ['0.00938447 (Two sided)', true, 'H₁ dit « différentes », sans sens : test bilatéral. 0,0094 &lt; 0,05 : on rejette H₀, comme avec Fisher.'],
        ['0.0052676 (One sided)', false, 'C\'est la p-valeur unilatérale, pour une alternative orientée. Ici H₁ est « ≠ » : bilatéral.'],
        ['2.62262', false, '2.62262 est la statistique (Score statistic), pas une p-valeur.']] },
      scene: scBarnard },

    { titre: 'Quatre tests, quatre p-valeurs', source: 'S8 association · cellules 11, 21, 22, 38',
      texte: 'Sur les mêmes souris, le notebook a obtenu quatre p-valeurs.',
      lecon: H.table(['Test', 'p-valeur'], [['khi-deux sans correction', '0,0087'], ['khi-deux avec Yates', '0,0206'], ['Fisher exact', '0,0130'], ['Barnard (bilatéral)', '0,0094']])
        + '<p>Elles diffèrent, et c\'est normal : ce sont quatre statistiques différentes. Le test se choisit <b>avant</b> de regarder les résultats, d\'après les conditions d\'application, pas d\'après la p-valeur qui arrange.</p>',
      q: { p: 'Un étudiant lance les quatre tests et garde celui qui l\'arrange. Qu\'en penser ?', colonne: true, o: [
        ['C\'est une faute : le test se choisit avant, d\'après les conditions', true, 'Choisir après coup revient à choisir sa conclusion : le risque α annoncé ne voudrait plus rien dire (comme au monde 3, où α est fixé avant).'],
        ['C\'est permis, puisque les quatre tests sont valables', false, 'Ils ne sont pas valables partout (conditions), et en choisir un d\'après son résultat fausse le risque d\'erreur.'],
        ['Il faut prendre la moyenne des quatre p-valeurs', false, 'Une moyenne de p-valeurs n\'est pas une p-valeur. On choisit un test, avant, et on lit sa p-valeur.']] },
      scene: scQuatre },

    { titre: 'Fisher-Freeman-Halton : les tableaux de mêmes marges', source: 'S8 association · Fisher-Freeman-Halton (contexte)',
      texte: 'Et quand les variables ont plus de deux modalités, comme les yeux et les cheveux ?',
      lecon: '<p>L\'extension du test exact de Fisher à des variables qui ont <b>plus de deux modalités</b> est due à G. H. Freeman et J. H. Halton (1951) : c\'est le test de <b>Fisher-Freeman-Halton</b>. X et Y sont qualitatives (ou quantitatives discrètes), avec h et k modalités.</p>'
        + '<p>Les <b>marges</b> ne disent rien de la dépendance : elles décrivent X seule et Y seule. Ce sont les cases intérieures qui portent le lien.</p>'
        + H.def('Γ (gamma) :', 'l\'ensemble des tableaux d\'entiers qui ont <b>les mêmes marges</b> que le tableau observé.')
        + APD.f('hk − h − k + 1 = (h − 1)(k − 1)')
        + '<p>Les marges étant fixées, la connaissance de (h − 1)(k − 1) cases détermine toutes les autres. Hypothèses : H₀ « X et Y indépendantes » contre H₁ « X et Y liées ». Le test sert aussi à comparer k pourcentages sur l populations.</p>',
      q: { p: 'Pour le tableau yeux × cheveux (4 × 4), combien de cases suffisent à déterminer toutes les autres ?', saisie: {
        verifier: APD.nombre(9, 0, 'Applique (h − 1)(k − 1) avec h = 4 et k = 4.'), aide: 'un nombre entier', essai: '9',
        ex: '(4 − 1)(4 − 1) = 9. C\'est aussi le nombre de degrés de liberté du khi-deux pour ce tableau (df = 9 dans la sortie de chisq.test).' } },
      anim: true, scene: scGamma },

    { titre: 'La probabilité d\'un tableau', source: 'S8 association · Fisher-Freeman-Halton (statistique, décision)',
      texte: 'Chaque tableau de Γ a une probabilité sous H₀. La p-valeur en découle.',
      lecon: '<p>Sous H₀, la probabilité d\'obtenir un tableau γ de Γ suit une loi <b>hypergéométrique généralisée</b> (n! est la factorielle : 4! = 4 × 3 × 2 × 1) :</p>'
        + APD.f(`P(γ) = ${APD.frac('∏<sub>i</sub> n<sub>i,•</sub>! × ∏<sub>j</sub> n<sub>•,j</sub>!', '( ∏<sub>i</sub> ∏<sub>j</sub> n<sub>i,j</sub>! ) × n!')}`)
        + '<p>Le test additionne les probabilités des tableaux <b>aussi anormaux ou plus anormaux</b> que l\'observé :</p>'
        + APD.f('p<sub>2</sub> = Σ<sub>D(γ) ≥ D(γ obs)</sub> P(γ)')
        + `<p>avec D(γ) = −2 ln( K × P(γ) ), où K ne dépend que des marges et des dimensions : K = ${APD.frac('(2π)<sup>(h−1)(k−1)/2</sup>', 'N<sup>(hk−1)/2</sup>')} ∏<sub>i=1..h</sub> n<sub>i,•</sub><sup>(h−1)/2</sup> ∏<sub>j=1..k</sub> n<sub>•,j</sub><sup>(k−1)/2</sup>.</p>`
        + '<p>À cause du −2 ln, un tableau est d\'autant plus « anormal » qu\'il est <b>peu probable</b> sous H₀. Région critique : les tableaux au moins aussi anormaux que l\'observé ; on rejette H₀ si p<sub>2</sub> ≤ α. Dans un 2 × 2, une seule case détermine tout et les tableaux se rangent naturellement par cette case ; au-delà, il n\'y a plus d\'ordre naturel, d\'où la fonction D. (Coquille du notebook : il écrit ∏<sub>j=1..h</sub> dans K ; il faut lire j = 1..k.)</p>',
      q: { p: 'Pour ce test, un tableau est d\'autant plus « anormal » qu\'il est…', o: [
        ['peu probable sous H₀', true, 'D(γ) = −2 ln(K × P(γ)) grandit quand P(γ) diminue. p₂ est donc la probabilité totale des tableaux au plus aussi probables que l\'observé.'],
        ['très probable sous H₀', false, 'C\'est l\'inverse : un tableau très probable sous H₀ est un tableau « normal » quand X et Y sont indépendantes.'],
        ['grand, avec beaucoup d\'individus', false, 'Tous les tableaux de Γ ont le même total n (mêmes marges). L\'anormalité ne dépend que de P(γ).']] },
      scene: scGammaSouris },

    { titre: 'Exact, mais conservatif', source: 'S8 association · Fisher-Freeman-Halton (remarques)',
      texte: 'Trois remarques du cours sur ce test.',
      lecon: '<ul><li><b>Exact</b> : aucune approximation n\'est utilisée pour calculer la p-valeur.</li><li>La loi est <b>discrète</b> : α est un niveau de signification <b>maximal</b>. Le niveau réel est d\'au plus α, parfois bien plus faible : le test est <b>conservatif</b>.</li>'
        + '<li>Quand les effectifs sont grands, le calcul exact devient difficile : les logiciels calculent alors la p-valeur <b>par simulation</b>.</li></ul>',
      q: { p: 'Que veut dire « test conservatif » ici ?', colonne: true, o: [
        ['Son niveau réel peut être plus faible que α : il rejette H₀ à tort moins souvent qu\'annoncé', true, 'Avec une loi discrète, les probabilités avancent par marches : on ne peut pas toujours atteindre exactement α, on reste en dessous.'],
        ['Il conserve toujours H₀', false, 'Il rejette H₀ quand p₂ ≤ α, comme tout test. Il est seulement prudent : son risque réel est au plus α.'],
        ['Il n\'utilise aucune approximation', false, 'Ça, c\'est le sens du mot « exact ». « Conservatif » parle du niveau réel, au plus α.']] },
      scene: scRemarques },

    { titre: 'Les yeux et les cheveux', source: 'S8 association · cellules 55-56',
      texte: 'Le notebook applique Fisher-Freeman-Halton au tableau 4 × 4.',
      lecon: APD.r(['set.seed(123)', 'fisher.test(tab_yeux_cheveux,', '            simulate.p.value = TRUE,', '            B = 500000)'], S_FFH)
        + '<p>Γ contient environ <b>8,06 × 10<sup>283</sup></b> tableaux : impossible de tous les examiner. R en tire <b>B = 500 000</b> au hasard et estime p<sub>2</sub> ; la p-valeur varie donc légèrement d\'une exécution à l\'autre. <code>set.seed(123)</code> fixe le hasard (cours 1).</p>'
        + '<p>0,000168 &lt; 0,05 : dépendance significative au seuil de 5 % entre la couleur des yeux et celle des cheveux ; le risque associé est un risque de première espèce de 5 %. Remarque sur le notebook : son texte cite 0,000194, sa cellule affiche 0,000168 (valeur retrouvée en R avec set.seed(123)).</p>',
      q: { p: 'Pourquoi écrire set.seed(123) avant fisher.test ?', colonne: true, o: [
        ['Pour que la p-valeur simulée soit la même à chaque exécution', true, 'La simulation tire des tableaux au hasard : sans set.seed, chaque exécution donne une p-valeur un peu différente.'],
        ['Pour fixer α', false, 'α n\'apparaît pas dans l\'appel : on compare ensuite la p-valeur à α soi-même.'],
        ['Pour tirer 123 tableaux', false, 'Le nombre de tableaux tirés est B = 500000. 123 est seulement la « graine » du hasard.']] },
      scene: (S, r) => scFFH(S, r, false) },

    { titre: 'À toi : Fisher-Freeman-Halton', source: 'S8 association · cellule 55',
      texte: 'Tape l\'appel qui simule la p-valeur.',
      lecon: '<p>Les options : <code>simulate.p.value = TRUE</code> pour simuler, <code>B</code> pour le nombre de tableaux tirés. Le tableau s\'appelle <code>tab_yeux_cheveux</code>.</p>',
      q: { p: 'Écris l\'appel <code>fisher.test</code> qui simule la p-valeur sur 500000 tableaux pour <code>tab_yeux_cheveux</code>.', saisie: {
        verifier: APD.codeR(['fisher.test(tab_yeux_cheveux, simulate.p.value = TRUE, B = 500000)', 'fisher.test(tab_yeux_cheveux, simulate.p.value = TRUE, B = 5e5)',
          'fisher.test(tab_yeux_cheveux, simulate.p.value = TRUE, B = 5e+05)', 'fisher.test(x = tab_yeux_cheveux, simulate.p.value = TRUE, B = 500000)'],
        'La forme : fisher.test(tableau, simulate.p.value = TRUE, B = …).'),
        aide: 'fisher.test(…)', essai: 'fisher.test(tab_yeux_cheveux, simulate.p.value = TRUE, B = 500000)',
        ex: 'Après set.seed(123), R affiche p-value = 0.000168.' } },
      anim: true, scene: (S, r) => scFFH(S, r, true) },

    { titre: 'Cas 4 : refaire les exercices', source: 'S8 association · cas 4',
      texte: 'Le notebook demande de reprendre les trois cas avec un test exact.',
      lecon: APD.r(['fisher.test(exo1)$p.value', 'fisher.test(exo2)$p.value', 'fisher.test(exo3)$p.value'], ['[1] 2.399846e-07', '[1] 0.7333357', '[1] 7.209711e-24'])
        + '<p>(Corrigé calculé en R : la cellule du notebook est vide.) Les décisions sont les mêmes qu\'avec le khi-deux : les conditions du khi-deux étaient remplies dans les trois cas.</p>',
      q: { p: 'exo1 est un tableau 3 × 2. Quel test fait <code>fisher.test(exo1)</code> ?', o: [
        ['Fisher-Freeman-Halton', true, 'Une variable a trois modalités (Court, Moyen, Long) : c\'est l\'extension de Freeman et Halton. fisher.test fait le test de Fisher sur un 2 × 2, Fisher-Freeman-Halton au-delà.'],
        ['Le test exact de Fisher pour 2 × 2', false, 'Le tableau a 3 lignes : il dépasse le cadre 2 × 2 (deux populations, une modalité A).'],
        ['Le test de Barnard', false, 'Barnard est une autre fonction (barnard.test), réservée aux 2 × 2.']] },
      scene: scCas4 },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais quoi faire quand le khi-deux ne s\'applique plus. L\'arbre résume le choix du test.'
        + H.cle('effectifs théoriques trop petits → <b>test exact</b>, sans condition sur les effectifs. <b>Fisher</b> (2 × 2) : H₀ π<sub>A,1</sub> = π<sub>A,2</sub>, loi hypergéométrique, <code>fisher.test(tab)</code>. '
          + '<b>Barnard</b> (2 × 2) : p-valeur donnée par un logiciel (<code>barnard.test</code>), bilatérale pour « ≠ ». <b>Fisher-Freeman-Halton</b> (plus de deux modalités) : tableaux de mêmes marges, p₂ = probabilité des tableaux au plus aussi probables que l\'observé ; '
          + 'grand tableau : <code>set.seed(123)</code> puis <code>fisher.test(tab, simulate.p.value = TRUE, B = 500000)</code>. Le test se choisit avant, d\'après les conditions.'),
      scene: (S, r) => scArbre(S, r.anim) }
  ]
});
})();
