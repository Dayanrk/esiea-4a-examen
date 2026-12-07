/* Monde 5 · Deux phases et dualité (Cours 2, diapos 42 à 69). Niveaux m5-n1 à m5-n5.
   Source : Cours 2, diapos 42 à 46 (origine non réalisable, variables artificielles, objectif z′, base initiale,
   résultat de la phase 1), 46 à 51 (exemple max 5x + y : phase 1, phase 2, bilan), 53 à 55 (analyse de sensibilité,
   fabricant de voitures), 56 à 59 (problème du concurrent, dual en matrices, table de passage), 60 à 69 (écarts et excès,
   complémentarité, simplexe dual, exemple de la diapo 63, motivation algorithmique et opérationnelle, dualité faible et forte).
   La diapo 70 renvoie à un exercice sur Moodle : pas repris ici.
   Chiffres vérifiés en Python (fractions exactes et scipy.optimize.linprog) :
   - exemple diapos 46-50 : ligne z′ normalisée 1 2 0 −1 0 −1 0 0 | 11 ; y entre, min(10, 7, 4) = 4, x′4 sort ; x entre,
     min(6, 3, 5) = 3, x′2 sort ; fin de phase 1 en (3, 4, 3, 0, 2, 0, 0, 0), z′ = 0 ; phase 2 : z = 19, x2 entre, x3 sort,
     z = 29 en (5, 4, 1, 2, 0, 0), x4 entre, x1 sort, z = 30 en (5, 5, 0, 3, 0, 1) ; linprog : 30 en (5, 5).
   - voitures : (200, 200) 5 200 000 ; acier 700 → (300, 100) 5 800 000 ; acier 800 → (400, 0) 6 400 000 ;
     acier 600 et caoutchouc 500 → (100, 400) 5 600 000 ; dual (4000, 6000) 5 200 000 (5 800 000 avec acier 700,
     5 600 000 avec caoutchouc 500) ; écarts (200, 200, 0, 0), dual (0, 0, 4000, 6000), produits nuls.
   - diapo 63 : test du rapport du dual y5 : 4/3, y3 : 1 → y3 sort, x3 entre.
   Erreurs des diapos (signalées dans les étapes) : diapo 43 « b_i < 0 » pour b_j ; diapo 57 : la valeur du dual est notée
   « z = 5 200 000 € » (c'est p) ; diapo 60, dual : « x_j ≥ 0, i = 1…m » pour y_{n+i} ≥ 0 et excès « y_j = Σ a_ij x_j − c_j »
   pour Σ a_ij y_{n+i} − c_j ; diapo 63 : la ligne de y3 finit par « +2y1 », le primal donne −1y1 (vérifié : avec −1,
   w − z = Σ x_k y_k pour toutes les valeurs ; avec +2, non).
   Exemples d'entraînement inventés (le cours montre sur l'exemple du prof, la question applique à un autre cas) :
   - PL d'entraînement P (niveaux 1 et 2) : max 3x + 2y ; x + y ≤ 6 ; −x − y ≤ −3 ; −x ≤ −1 ; écarts (0, 0, 6, −3, −1) ;
     ligne z′ normalisée 2 1 0 −1 −1 0 0 | 4 ; x entre, min(6, 3, 1) → x′3 sort ; fin de phase 1 en x = 1, y = 2 ;
     phase 2 : ligne z 0 0 0 2 1 | −7 (z = 7) ; linprog : 18 en (6, 0). Fin de phase 1 avec x′3 = 2 > 0 (niveau 1).
   - niveau 3 : prix de la grosse voiture 18 000 € ; acier 650 → (250, 150) 5 500 000 ; caoutchouc 450 → (150, 300) 5 400 000.
   - niveau 4 : objectif du concurrent avec acier 700 (min 400u + 700v) ; avec caoutchouc 500, min 500u + 600v : sommets
     6 000 000, 5 600 000 en (4000, 6000), 8 000 000 ; p min avec acier 700 = 5 800 000 (7 000 000 et 6 400 000 aux autres
     sommets) ; primal max 3x1 + 5x2, x1 + 2x2 ≤ 8, 3x1 + x2 ≤ 9 (optimum 21 en (2, 3)), dual min 8y1 + 9y2, y1 + 3y2 ≥ 3,
     2y1 + y2 ≥ 5 (optimum 21 en (2,4 ; 0,2)) ; contrainte d'égalité x + y = 400.
   - niveau 5 : offre (6000, 6000) → excès 2000 et 2000, p = 6 000 000 ; production (100, 200) → écarts 100 et 200,
     z = 3 600 000, produits x_k y_k tous non nuls ; production (300, 0) → 4 800 000 ; offre (16000, 0) → 6 400 000 ;
     PL de 40 contraintes et 3 000 inconnues ; x = (0, 4) → 20, y = (3, 0) → 24 ; x = (2, 3) et y = (2,4 ; 0,2) → 21. */
(() => {
const { D, H } = JEU;
const ROSE = '#be123c', BLEU = '#2563eb', ORANGE = '#f59e0b', VERT = '#16a34a', ROUGE = '#b42318', ENCRE = '#1b2440',
  GRIS = '#55607a', VIOLET = '#7c3aed', BRUN = '#b45309';
const n = NUM.n;
/* texte SVG (indices « x<1> ») : o = { t: taille, g: graisse, c: couleur, a: ancre } */
const T = (x, y, s, o = {}) => NUM.t(x, y, s, `font-size="${o.t || 15}" font-weight="${o.g || 700}" fill="${o.c || ENCRE}" text-anchor="${o.a || 'start'}" style="white-space:pre"${o.mono ? ' ' + D.MONO : ''}`);
const boite = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 14}" fill="${o.fond || '#fff'}" stroke="${o.trait || '#d6deee'}" stroke-width="${o.ep || 2}"/>`;
/* HTML : « x_1 », « x′_{n+j} » → indices */
const M = s => s.replace(/_\{([^}]*)\}/g, '<sub>$1</sub>').replace(/_([0-9a-zA-Z]+)/g, '<sub>$1</sub>');
/* zone cliquable : cadre pointillé qui clignote tant que c'est une cible */
const zone = (k, x, y, w, h, o = {}) => `<g data-k="${k}"><rect class="cadre${o.muet ? '' : ' m5-clic'}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 8}" fill="transparent" stroke="${o.muet ? 'transparent' : ROSE}" stroke-width="2.5"/></g>`;
/* lignes de texte : [texte, couleur, taille, graisse] */
const lignes = (S, x, y, ls, pas = 30, a = 'start') => S.dessine(`<g>${ls.map((l, i) => l ? T(x, y + i * pas, l[0], { c: l[1] || ENCRE, t: l[2] || 15, g: l[3] || 700, a }) : '').join('')}</g>`);
const surligne = (x, y, w, h, c = '#fde68a') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${c}" fill-opacity=".45"/>`;
const ok = '✓', ko = '✗';

JEU.css(`
.m5-clic{stroke-dasharray:6 4}
.cible .m5-clic{animation:m5p 1.3s ease-in-out infinite}
@keyframes m5p{50%{stroke-opacity:.2}}
`);

/* tableau du simplexe : rows = nombres (ou chaînes), base = noms des lignes (dernière : « max z ») */
const tab = o => NUM.tableSVG({ x: o.x, y: o.y, coin: 'base', cols: o.cols, lc: o.lc || 46, lh: o.lh || 30, l0: o.l0 || 62, couleur: ROSE,
  lignes: o.rows.map((r, i) => [o.base[i], ...r.map(v => typeof v === 'number' ? n(v) : v)]), pivot: o.pivot, ligne: o.ligne, col: o.col, flash: o.flash });
/* cases qui changent entre deux tableaux (même taille) */
const diff = (A, B) => { const f = []; A.rows.forEach((r, i) => r.forEach((v, j) => { if (B.rows[i] && B.rows[i][j] !== v) f.push([i, j]); })); return f; };
const largeur = o => (o.l0 || 62) + o.cols.length * (o.lc || 46);
/* rapports du test : à droite du tableau, ligne par ligne */
function rapports(o, liste, mini) {
  const x = o.x + largeur(o) + 8, lh = o.lh || 30;
  return liste.map((v, i) => v == null ? '' : T(x, o.y + lh * (i + 1) + lh / 2 + 5, v, { t: 13, c: i === mini ? ROSE : GRIS, g: i === mini ? 800 : 600 })).join('');
}

/* =====================================================================================================
   m5-n1 · Quand l'origine n'est pas réalisable (diapos 42 à 47)
   ===================================================================================================== */
const P1 = NUM.plan({ x: 58, y: 24, w: 330, h: 330, xmin: -0.5, xmax: 10.5, ymin: -0.5, ymax: 10.5,
  gradX: [0, 2, 4, 6, 8, 10], gradY: [0, 2, 4, 6, 8, 10], titreX: 'x', titreY: 'y' });
const PL = {
  ex: { nom: 'La mission (diapo 46)', obj: 'max z = 5x + y',
    cs: [[1, 1, 10, BLEU, 'x + y ≤ 10'], [-1, -1, -7, ORANGE, '−x − y ≤ −7'], [1, 0, 5, VERT, 'x ≤ 5'], [0, -1, -4, VIOLET, '−y ≤ −4']],
    vars: ['x', 'y', 'x<1>', 'x<2>', 'x<3>', 'x<4>', 'x′<2>', 'x′<4>'],
    eq: [[[1, 1, 1, 0, 0, 0, 0, 0], 10], [[-1, -1, 0, 1, 0, 0, -1, 0], -7], [[1, 0, 0, 0, 1, 0, 0, 0], 5], [[0, -1, 0, 0, 0, 1, 0, -1], -4]],
    art: [6, 7], baseCol: [2, 6, 4, 7],
    dico: [['x<1>', '10 − x − y', 10], ['x<2>', '−7 + x + y', -7], ['x<3>', '5 − x', 5], ['x<4>', '−4 + y', -4]] },
  P: { nom: 'Entraînement : le PL P', obj: 'max z = 3x + 2y',
    cs: [[1, 1, 6, BLEU, 'x + y ≤ 6'], [-1, -1, -3, ORANGE, '−x − y ≤ −3'], [-1, 0, -1, VERT, '−x ≤ −1']],
    vars: ['x', 'y', 'x<1>', 'x<2>', 'x<3>', 'x′<2>', 'x′<3>'],
    eq: [[[1, 1, 1, 0, 0, 0, 0], 6], [[-1, -1, 0, 1, 0, -1, 0], -3], [[-1, 0, 0, 0, 1, 0, -1], -1]],
    art: [5, 6], baseCol: [2, 5, 6],
    dico: [['x<1>', '6 − x − y', 6], ['x<2>', '−3 + x + y', -3], ['x<3>', '−1 + x', -1]] }
};
function figure1(S, pl, o = {}) {
  const L = PL[pl], reg = P1.region(L.cs.map(c => c.slice(0, 3)).concat([[-1, 0, 0], [0, -1, 0]]));
  let s = P1.poly(reg, { fond: '#bbf7d0', couleur: VERT, opacite: .75 });
  L.cs.forEach(c => { s += P1.droite(c[0], c[1], c[2], { couleur: c[3], ep: 2.5 }); });
  s += P1.point(0, 0, { r: 8, fond: ROUGE, couleur: ROUGE, label: '(0, 0)', dx: 34, dy: -12 });
  if (o.k) s += zone(o.k, P1.X(0) - 16, P1.Y(0) - 16, 32, 32, { rx: 16 });
  return S.dessine(`<g>${s}</g>`);
}
function programme1(S, pl) {
  const L = PL[pl], places = [[436, 100], [656, 100], [436, 126], [656, 126], [436, 152]];
  let s = T(436, 46, L.nom, { t: 14, c: GRIS, g: 800 }) + T(436, 72, L.obj, { t: 16, g: 800, c: ROSE });
  L.cs.forEach((c, i) => { const [x, y] = places[i]; s += `<rect x="${x}" y="${y - 9}" width="14" height="5" rx="2" fill="${c[3]}"/>` + T(x + 22, y, c[4]); });
  const [x, y] = places[L.cs.length]; s += T(x + 22, y, 'x, y ≥ 0', { c: GRIS });
  return S.dessine(`<g>${s}</g>`);
}
const titreBas = (S, t) => S.dessine(T(436, 198, t, { t: 14, c: GRIS, g: 800 }));
/* forme standard : une équation par ligne, colonnes alignées. o = { art: [lignes avec artificielle], y0, pas, clic: [lignes cliquables],
   cles: { 'i,j': clé } termes cliquables, entoure: [[i, j]], base: [noms à gauche] } */
function equations(S, pl, o = {}) {
  const L = PL[pl], nv = L.vars.length, dx = nv === 8 ? 40 : 46, x0 = 492, xb = x0 + (nv - 0.5) * dx + 10, y0 = o.y0 ?? 236, pas = o.pas ?? 38;
  const art = o.art || [];
  let s = '';
  L.eq.forEach(([cs, b], i) => {
    const y = y0 + i * pas;
    if (o.surligne === i) s += surligne(428, y - 22, 444, 32);
    let premier = true;
    cs.forEach((c, j) => {
      if (!c || (L.art.includes(j) && !art.includes(i))) return;
      const signe = c < 0 ? '−' : premier ? '' : '+', estArt = L.art.includes(j);
      premier = false;
      const x = x0 + j * dx, cle = o.cles && o.cles[`${i},${j}`];
      if (o.entoure && o.entoure.some(([a, bb]) => a === i && bb === j)) s += `<rect x="${x - 20}" y="${y - 19}" width="40" height="27" rx="8" fill="#fff1f2" stroke="${ROSE}" stroke-width="2.5"/>`;
      s += T(x, y, signe + L.vars[j], { a: 'middle', c: estArt ? ROSE : ENCRE, g: estArt ? 800 : 700 });
      if (cle) s += zone(cle, x - 20, y - 19, 40, 27);
    });
    s += T(xb, y, '= ' + n(b), { c: b < 0 ? ROUGE : ENCRE });
    if (o.base && o.base[i]) s += T(446, y, o.base[i], { a: 'middle', c: ROSE, g: 800 });
    if (o.clic && o.clic.includes(i)) s += zone('r' + i, 428, y - 22, 444, 32);
  });
  return S.dessine(`<g>${s}</g>`);
}
/* dictionnaire des variables d'écart et valeurs à l'origine ; vus = nombre de valeurs affichées */
function dico1(S, pl, vus) {
  const L = PL[pl];
  let s = T(860, 198, 'en (0, 0)', { t: 14, c: GRIS, g: 800, a: 'end' });
  L.dico.forEach(([v, e, val], i) => {
    const y = 236 + i * 36;
    s += T(470, y, v, { a: 'end', g: 800 }) + T(480, y, '= ' + e) + T(700, y, '→', { c: GRIS });
    s += i < vus ? T(790, y, n(val), { a: 'end', c: val < 0 ? ROUGE : VERT, g: 800, t: 17 }) + T(812, y, val < 0 ? ko : ok, { c: val < 0 ? ROUGE : VERT, t: 17 })
      : T(790, y, '?', { a: 'end', c: GRIS, t: 17 });
  });
  return S.dessine(`<g>${s}</g>`);
}
function carnet1(o = {}) {
  let a = H.champ('Objectif', 'max z = 5x + y') + H.champ('Départ habituel', '(0, 0)');
  if (o.viole) a += H.champ('Contraintes violées en (0, 0)', '2 et 4 : b &lt; 0', o.viole === 'new' ? 'new' : '');
  if (o.base0) a += H.champ('Base des variables d\'écart', '(0, 0, 10, −7, 5, −4)<br>non réalisable', o.base0 === 'new' ? 'new' : '');
  let b = '';
  if (o.art) b += H.champ('Variables artificielles', M('x′_2, x′_4 (coefficient −1)'), o.art === 'new' ? 'new' : '');
  if (o.obj) b += H.champ('Objectif artificiel', M('max z′ = −x′_2 − x′_4'), o.obj === 'new' ? 'new' : '');
  if (o.zmax) b += H.champ('Au mieux', M('z′ = 0, tous les x′ nuls'), o.zmax === 'new' ? 'new' : '');
  if (o.base) b += H.champ('Base initiale', M('x_1, x′_2, x_3, x′_4 = 10, 7, 5, 4'), o.base === 'new' ? 'new' : '');
  if (o.tableau) b += H.champ('Tableau', 'L<sub>2</sub> ← −L<sub>2</sub>, L<sub>4</sub> ← −L<sub>4</sub>', o.tableau === 'new' ? 'new' : '');
  let c = '';
  if (o.issues) c += H.champ('Un x′ &gt; 0 à la fin', 'problème irréalisable', o.issues === 'new' ? 'new' : '') + H.champ('Tous les x′ = 0', 'phase 2', o.issues === 'new' ? 'new' : '');
  if (o.etapes) c += H.champ('Phase 2', '1. supprimer les x′<br>2. objectif initial<br>3. simplexe', o.etapes === 'new' ? 'new' : '');
  return H.env('data', 'Le programme', 'diapo 46', a)
    + (b ? H.env('paquet', 'Le problème artificiel', 'diapos 44 et 47', b) : '')
    + (c ? H.env('trame', 'Fin de la phase 1', 'diapo 45', c) : '')
    + (o.vide ? H.vide('Le carnet se remplira au fil des étapes.') : '');
}
const TAB_ART = { cols: ['x', 'y', 'x<1>', 'x<2>', 'x<3>', 'x<4>', 'x′<2>', 'x′<4>', 'b'], base: ['x<1>', 'x′<2>', 'x<3>', 'x′<4>', 'max z′'],
  rows: [[1, 1, 1, 0, 0, 0, 0, 0, 10], [1, 1, 0, -1, 0, 0, 1, 0, 7], [1, 0, 0, 0, 1, 0, 0, 0, 5], [0, 1, 0, 0, 0, -1, 0, 1, 4], [0, 0, 0, 0, 0, 0, -1, -1, 0]] };
/* barres des variables artificielles et valeur de z′ */
function barres(S, a, b, noms = ['x′<2>', 'x′<4>']) {
  const base = 386, k = 17;
  let s = T(436, 198, `max z′ = −${noms[0]} − ${noms[1]}`, { t: 16, c: ROSE, g: 800 });
  [[a, 480, noms[0]], [b, 580, noms[1]]].forEach(([v, x, nom]) => {
    s += `<rect x="${x - 26}" y="${base - v * k}" width="52" height="${Math.max(0.5, v * k)}" rx="5" fill="#fecdd3" stroke="${ROSE}" stroke-width="2"/>`
      + T(x, base - v * k - 8, n(Math.round(v * 10) / 10), { a: 'middle', g: 800 }) + T(x, base + 18, nom, { a: 'middle', t: 14, c: GRIS });
  });
  s += `<path d="M440 ${base}H630" stroke="${GRIS}" stroke-width="2"/>`;
  const z = -(a + b);
  s += T(760, 296, `z′ = ${n(Math.round(z * 10) / 10)}`, { a: 'middle', t: 28, g: 900, c: ROSE });
  return S.dessine(`<g>${s}</g>`);
}
/* schéma des deux issues de la phase 1 ; choix : 0 (un x′ > 0), 1 (tous nuls) */
function issues(S, choix) {
  const noeud = (x, y, w, l1, l2, c, on) => `<rect x="${x - w / 2}" y="${y - 22}" width="${w}" height="${l2 ? 54 : 34}" rx="10" fill="${on ? c + '22' : '#fff'}" stroke="${on ? c : '#c9d3e6'}" stroke-width="${on ? 3 : 2}"/>`
    + T(x, y, l1, { a: 'middle', t: 14, c: on ? c : ENCRE, g: 800 }) + (l2 ? T(x, y + 22, l2, { a: 'middle', t: 14, c: on ? c : GRIS, g: 700 }) : '');
  let s = noeud(650, 232, 300, 'Phase 1 : simplexe sur z′', '', ROSE, false);
  s += D.fleche(600, 248, 548, 280, { couleur: choix === 0 ? ROUGE : '#9aa6bd', ep: choix === 0 ? 3 : 2 }) + D.fleche(700, 248, 752, 280, { couleur: choix === 1 ? VERT : '#9aa6bd', ep: choix === 1 ? 3 : 2 });
  s += noeud(540, 308, 210, 'un x′ reste > 0', '→ problème irréalisable', ROUGE, choix === 0);
  s += noeud(760, 308, 210, 'tous les x′ = 0', '→ phase 2', VERT, choix === 1);
  if (choix === 0) s += T(540, 386, 'z′ = −Σ x′ < 0', { a: 'middle', c: ROUGE, t: 16, g: 800 });
  if (choix === 1) s += T(760, 386, 'z′ = 0', { a: 'middle', c: VERT, t: 16, g: 800 });
  return S.dessine(`<g>${s}</g>`);
}
const ETAPES_P2 = [['e1', '1. Supprimer les variables artificielles'], ['e2', '2. Reprendre l\'objectif initial'], ['e3', '3. Simplexe à partir de la solution trouvée']];

JEU.niveau('m5-n1', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'À gauche, la région réalisable du programme de la diapo 46 et l\'origine en rouge, hors de la région ; à droite, le programme, puis la forme standard avec les variables artificielles',
  astuce: 'Lis « Le cours » et fais ce qu\'il demande sur la figure. Le carnet, à droite, garde ce que tu as trouvé. Flèches ← → pour avancer ou reculer.',
  init(S) { S.ajoute(S.fond.objets, `<g>${P1.svg}${boite(420, 20, 460, 146)}${boite(420, 174, 460, 236, { fond: '#f7f9fd' })}</g>`); },
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le simplexe part d'un sommet, puis passe à un sommet voisin qui augmente l'objectif. D'habitude, il part de <b>l'origine 0</b> (diapo 42).
        Voici le programme de la diapo 46 :` + NUM.sys(['max z = 5x + y', 'x + y ≤ 10', '−x − y ≤ −7', 'x ≤ 5', '−y ≤ −4', 'x, y ≥ 0'])
        + `<p>Sa région réalisable est en vert ; l'origine (point rouge) <b>n'en fait pas partie</b>.</p>
        <p><b>Ta mission :</b> construire le <b>problème artificiel</b> de la phase 1, celui qui donne au simplexe un point de départ (diapos 43 à 45).</p>`,
      panneau: () => carnet1({ vide: true }),
      async scene(S, r) {
        programme1(S, 'ex');
        const g = figure1(S, 'ex');
        if (r.anim) await S.apparait(g, 600);
        titreBas(S, 'Le départ');
        lignes(S, 436, 240, [['Départ habituel du simplexe : (0, 0)', ENCRE, 16], ['Le point rouge est hors de la région verte.', GRIS, 15], ['Par où commencer ?', ROSE, 20, 800]], 36);
      } },

    { titre: 'L\'origine n\'est pas réalisable', source: 'Cours 2 · diapos 42 et 46',
      cours: [
        { texte: 'Habituellement, le simplexe choisit 0 comme sommet de départ. Mais 0 n\'est pas toujours une solution réalisable (diapo 42).',
          faire: 'Clique sur l\'origine pour tester les quatre contraintes.',
          action: { clic: 'o' },
          apres: M('En (0, 0) : 0 ≤ 10 et 0 ≤ 5 sont vraies, mais <b>0 ≤ −7</b> et <b>0 ≤ −4</b> sont fausses. Les contraintes violées sont celles dont le second membre b_j est <b>négatif</b>.'),
          scene(S, c) {
            programme1(S, 'ex'); figure1(S, 'ex', { k: c.fait ? null : 'o' });
            titreBas(S, 'Les contraintes en (0, 0)');
            if (!c.fait) return lignes(S, 436, 250, [['Clique sur le point rouge (0, 0).', GRIS, 15]]);
            S.dessine(`<g>${PL.ex.cs.map((cc, i) => { const y = 238 + i * 38, bon = cc[2] >= 0;
              return `<rect x="436" y="${y - 9}" width="14" height="5" rx="2" fill="${cc[3]}"/>` + T(458, y, cc[4]) + T(640, y, `0 ≤ ${n(cc[2])}`, { c: bon ? VERT : ROUGE, g: 800 }) + T(760, y, bon ? `${ok} vraie` : `${ko} fausse`, { c: bon ? VERT : ROUGE, g: 800 }); }).join('')}</g>`);
          },
          panneau: c => carnet1({ viole: c.fait ? 'new' : false }) },
        { texte: M('On ajoute une variable d\'écart par contrainte. Sous forme de dictionnaire (diapo 43) :') + NUM.f(M('x_{n+j} = b_j − Σ<sub>i</sub> a_{ij} x_i'))
            + 'À l\'origine, toutes les variables x et y sont nulles.',
          faire: 'Écris la solution de base des variables d\'écart.',
          action: { bouton: 'Écrire la solution de base' },
          apres: M('x_2 = −7 et x_4 = −4 sont <b>négatives</b> : la solution de base n\'est pas réalisable (diapo 46). Il faut la <b>méthode des deux phases</b>. (La diapo 43 écrit « b_i &lt; 0 » : il s\'agit de b_j.)'),
          async scene(S, c) {
            programme1(S, 'ex'); figure1(S, 'ex');
            titreBas(S, 'Dictionnaire des variables d\'écart');
            if (!c.anim) return dico1(S, 'ex', c.fait ? 4 : 0);
            for (let k = 0; k <= 4; k++) { const g = dico1(S, 'ex', k); if (k < 4) { await S.pause(500); g.remove(); } }
          },
          panneau: c => carnet1({ viole: true, base0: c.fait ? 'new' : false }) }],
      texte: M('Retour à la mission. Entraîne-toi sur un autre programme, le <b>PL d\'entraînement P</b> : max z = 3x + 2y sous x + y ≤ 6, −x − y ≤ −3, −x ≤ −1, x, y ≥ 0, avec les variables d\'écart x_1, x_2, x_3.'),
      q: { p: M('Quelle est la solution de base des variables d\'écart ? Écris x ; y ; x_1 ; x_2 ; x_3.'), saisie: {
        verifier: NUM.nombres([0, 0, 6, -3, -1], 0, 'À l\'origine x = y = 0 : chaque variable d\'écart vaut le second membre de sa contrainte.'),
        aide: 'x ; y ; x1 ; x2 ; x3', essai: '0 ; 0 ; 6 ; −3 ; −1',
        ex: M('x = y = 0, donc x_1 = 6, x_2 = −3 et x_3 = −1. Deux valeurs sont négatives : la base des variables d\'écart de P n\'est pas réalisable, P demande aussi deux phases.') } },
      panneau: () => carnet1({ viole: true, base0: true }),
      scene(S, r) { programme1(S, 'P'); figure1(S, 'P'); titreBas(S, 'Dictionnaire de P'); dico1(S, 'P', r.repondu ? 3 : 0); } },

    { titre: 'Les variables artificielles', source: 'Cours 2 · diapos 44 et 47',
      cours: [
        { texte: M('Pour chaque contrainte j telle que b_j &lt; 0, on ajoute une <b>variable artificielle</b> x′_{n+j}, avec un <b>coefficient −1</b>, en plus de la variable d\'écart (diapo 44) :')
            + NUM.f(M('Σ<sub>i</sub> a_{ij} x_i + x_{n+j} <b style="color:#be123c">− x′_{n+j}</b> = b_j')),
          faire: 'Clique sur les contraintes qui en reçoivent une.',
          action: { clic: ['r1', 'r3'] },
          apres: M('Les contraintes 2 (b = −7) et 4 (b = −4) reçoivent x′_2 et x′_4. Les contraintes 1 et 3 ont b ≥ 0 : leur variable d\'écart suffit (diapo 47).'),
          scene(S, c) {
            programme1(S, 'ex'); figure1(S, 'ex'); titreBas(S, 'Forme standard (diapo 46)');
            const faits = [1, 3].filter(i => c.vus.has('r' + i));
            equations(S, 'ex', { art: faits, clic: [1, 3].filter(i => !c.vus.has('r' + i)) });
          },
          panneau: c => carnet1({ viole: true, base0: true, art: c.fait ? 'new' : false }) },
        { texte: M('Pourquoi −1 ? Essaie x = y = 0 et x_2 = 0 dans la contrainte 2 : il n\'y reste que la variable artificielle.'),
          faire: 'Compare les deux coefficients possibles.',
          action: { bascule: ['Coefficient −1', 'Coefficient +1'] },
          apres: [M('−x′_2 = −7, donc <b>x′_2 = 7</b> : une valeur positive, permise.'),
            M('+x′_2 = −7 donnerait <b>x′_2 = −7</b> : interdit, toutes les variables sont ≥ 0. D\'où le coefficient −1 du prof.')],
          scene(S, c) {
            programme1(S, 'ex'); figure1(S, 'ex'); titreBas(S, 'Problème artificiel');
            equations(S, 'ex', { art: [1, 3], surligne: 1, pas: 34, y0: 232 });
            if (c.choix === 0) lignes(S, 436, 384, [['0 + 0 + 0 − x′<2> = −7  ⇒  x′<2> = 7  ' + ok, VERT, 17, 800]]);
            if (c.choix === 1) lignes(S, 436, 384, [['0 + 0 + 0 + x′<2> = −7  ⇒  x′<2> = −7  ' + ko, ROUGE, 17, 800]]);
          },
          panneau: () => carnet1({ viole: true, base0: true, art: true }) }],
      texte: M('Retour à la mission : le PL d\'entraînement P (contraintes x + y ≤ 6, −x − y ≤ −3, −x ≤ −1 ; écarts x_1, x_2, x_3).'),
      q: { p: 'Quelle équation est correcte pour le problème artificiel de P ?', colonne: true, o: [
        [M('−x + x_3 − x′_3 = −1'), true, M('b_3 = −1 &lt; 0 : la 3e contrainte reçoit x′_3, avec le coefficient −1. Avec x = 0 et x_3 = 0 : x′_3 = 1 ≥ 0. (La 2e contrainte reçoit de même x′_2.)')],
        [M('−x + x_3 + x′_3 = −1'), false, M('Avec +1, x = 0 et x_3 = 0 donnent x′_3 = −1 &lt; 0 : pas permis. Le prof met le coefficient −1.')],
        [M('x + y + x_1 − x′_1 = 6'), false, M('b_1 = 6 ≥ 0 : la 1re contrainte n\'a pas besoin de variable artificielle, x_1 = 6 suffit.')]] },
      panneau: () => carnet1({ viole: true, base0: true, art: true }),
      scene(S, r) { programme1(S, 'P'); figure1(S, 'P'); titreBas(S, 'Forme standard de P'); equations(S, 'P', { art: r.repondu ? [1, 2] : [] }); } },

    { titre: 'L\'objectif artificiel', source: 'Cours 2 · diapos 44 et 47',
      cours: [
        { texte: 'On crée un <b>objectif artificiel</b> (diapo 44) :'
            + NUM.f('z′ = max <span style="font-size:1.3em">Σ</span><sub>j : b<sub>j</sub> &lt; 0</sub> −x′<sub>n+j</sub>') + M('Ici : max z′ = −x′_2 − x′_4 (diapo 47).'),
          faire: 'Compare deux situations.',
          action: { bascule: [M('x′_2 = 7, x′_4 = 4'), M('x′_2 = 0, x′_4 = 0')] },
          apres: [M('Au départ, z′ = −7 − 4 = <b>−11</b>.'),
            M('z′ = −0 − 0 = <b>0</b>. Les x′ sont ≥ 0, donc z′ = −x′_2 − x′_4 est toujours ≤ 0 : sa plus grande valeur possible est 0, quand toutes les variables artificielles sont nulles.')],
          scene(S, c) {
            programme1(S, 'ex'); figure1(S, 'ex');
            if (c.choix == null) return lignes(S, 436, 198, [['max z′ = −x′<2> − x′<4>', ROSE, 16, 800], null, ['Choisis une situation.', GRIS, 15]], 40);
            barres(S, c.choix === 0 ? 7 : 0, c.choix === 0 ? 4 : 0);
          },
          panneau: c => carnet1({ viole: true, base0: true, art: true, obj: 'new', zmax: c.fait ? 'new' : false }) },
        { texte: 'Maximiser z′, c\'est donc pousser les variables artificielles vers 0.',
          faire: 'Maximise z′.',
          action: { bouton: 'Maximiser z′' },
          apres: 'Si le simplexe atteint z′ = 0, toutes les variables artificielles sont nulles : il reste une solution du programme de départ. C\'est le rôle de la phase 1 : trouver une solution réalisable, ou affirmer que le programme est non réalisable (diapo 42).',
          async scene(S, c) {
            programme1(S, 'ex'); figure1(S, 'ex');
            if (!c.anim) return barres(S, c.fait ? 0 : 7, c.fait ? 0 : 4);
            let g = barres(S, 7, 4);
            await S.tween(2200, k => { g.remove(); g = barres(S, 7 * (1 - k), 4 * (1 - k)); });
          },
          panneau: () => carnet1({ viole: true, base0: true, art: true, obj: true, zmax: true }) }],
      texte: M('Retour à la mission : le PL d\'entraînement P, avec ses variables artificielles x′_2 et x′_3 (étape précédente) : −x − y + x_2 − x′_2 = −3 et −x + x_3 − x′_3 = −1.'),
      q: { p: M('Avec x = y = 0 et x_2 = x_3 = 0, que vaut l\'objectif artificiel z′ de P ?'), saisie: {
        verifier: NUM.nombre(-4, 0, 'z′ = −x′2 − x′3 : calcule d\'abord x′2 et x′3 avec x = y = 0.'), aide: 'un nombre', essai: '−4',
        ex: M('−x′_2 = −3 donne x′_2 = 3, et −x′_3 = −1 donne x′_3 = 1. Donc z′ = −3 − 1 = −4.') } },
      panneau: () => carnet1({ viole: true, base0: true, art: true, obj: true, zmax: true }),
      scene(S, r) {
        programme1(S, 'P'); figure1(S, 'P');
        if (r.repondu) return barres(S, 3, 1, ['x′<2>', 'x′<3>']);
        lignes(S, 436, 198, [['max z′ = −x′<2> − x′<3>', ROSE, 16, 800], null, ['x′<2> = ?    x′<3> = ?', ENCRE, 17], ['z′ = ?', ROSE, 26, 900]], 40);
      } },

    { titre: 'La base initiale', source: 'Cours 2 · diapos 44 et 47',
      cours: [
        { texte: M('Une base initiale pour le problème artificiel (diapo 44) : les <b>variables artificielles</b> des contraintes avec b_j &lt; 0, et les <b>variables d\'écart</b> des contraintes avec b_j ≥ 0.'),
          faire: 'Clique sur la variable de base de chaque contrainte.',
          action: { clic: ['b0', 'b1', 'b2', 'b3'] },
          apres: M('Base : x_1, x′_2, x_3, x′_4. Hors base, donc nulles : x, y, x_2, x_4. Chaque contrainte donne alors sa variable de base : x_1 = 10, x′_2 = 7, x_3 = 5, x′_4 = 4. Tout est ≥ 0 : cette base est <b>réalisable</b> pour le problème artificiel.'),
          scene(S, c) {
            programme1(S, 'ex'); figure1(S, 'ex'); titreBas(S, 'Problème artificiel');
            const L = PL.ex, cles = {}, entoure = [], base = [];
            L.baseCol.forEach((j, i) => { if (c.vus.has('b' + i)) { entoure.push([i, j]); base[i] = L.vars[j]; } else cles[`${i},${j}`] = 'b' + i; });
            equations(S, 'ex', { art: [1, 3], cles, entoure, base });
          },
          panneau: c => carnet1({ viole: true, base0: true, art: true, obj: true, zmax: true, base: c.fait ? 'new' : false }) },
        { texte: M('Dans le tableau du simplexe, le prof multiplie les lignes 2 et 4 par −1 (L_2 ← −L_2, L_4 ← −L_4) : chaque variable de base a un coefficient +1 et un second membre positif (diapo 47).'),
          faire: 'Construis le tableau.',
          action: { bouton: 'Écrire le tableau' },
          apres: M('Dernière ligne : l\'objectif z′ = −x′_2 − x′_4, avec −1 sous x′_2 et x′_4, et 0 en bas à droite. C\'est le point de départ de la phase 1, que tu dérouleras au niveau suivant.'),
          async scene(S, c) {
            programme1(S, 'ex'); figure1(S, 'ex');
            const o = { ...TAB_ART, x: 430, y: 180, l0: 58, lc: 43, lh: 37 };
            if (!c.anim && !c.fait) return lignes(S, 436, 250, [['Le tableau s\'écrira ici.', GRIS, 15]]);
            const g = S.dessine(`<g>${tab({ ...o, flash: c.anim ? [1, 3].flatMap(i => o.rows[i].map((_, j) => [i, j])) : [] })}</g>`);
            if (c.anim) { await S.apparait(g, 500); await S.pause(900); }
          },
          panneau: c => carnet1({ viole: true, base0: true, art: true, obj: true, zmax: true, base: true, tableau: c.fait ? 'new' : false }) }],
      texte: M('Retour à la mission : le PL d\'entraînement P (b_1 = 6, b_2 = −3, b_3 = −1), avec ses variables artificielles x′_2 et x′_3.'),
      q: { p: 'Quelle est la base initiale du problème artificiel de P ?', o: [
        [M('x_1, x′_2, x′_3'), true, M('b_1 ≥ 0 : variable d\'écart x_1 = 6 ; b_2 et b_3 &lt; 0 : variables artificielles x′_2 = 3 et x′_3 = 1. Tout est ≥ 0.')],
        [M('x_1, x_2, x_3'), false, M('C\'est la base des variables d\'écart : x_2 = −3 et x_3 = −1, elle n\'est pas réalisable. C\'est justement le problème.')],
        [M('x′_1, x′_2, x′_3'), false, M('b_1 = 6 ≥ 0 : la 1re contrainte n\'a pas de variable artificielle ; on garde son écart x_1.')]] },
      panneau: () => carnet1({ viole: true, base0: true, art: true, obj: true, zmax: true, base: true, tableau: true }),
      scene(S, r) {
        programme1(S, 'P'); figure1(S, 'P'); titreBas(S, 'Problème artificiel de P');
        const L = PL.P;
        equations(S, 'P', { art: [1, 2], entoure: r.repondu ? L.baseCol.map((j, i) => [i, j]) : [], base: r.repondu ? L.baseCol.map(j => L.vars[j]) : [] });
      } },

    { titre: 'Le résultat de la phase 1', source: 'Cours 2 · diapos 44, 45 et 51',
      cours: [
        { texte: 'On résout le problème artificiel avec le simplexe, à partir de cette base (diapo 44). Quand il s\'arrête, deux issues (diapo 45).',
          faire: 'Regarde les deux issues.',
          action: { bascule: ['Un x′ reste &gt; 0', 'Tous les x′ = 0'] },
          apres: ['Les variables artificielles sont <b>nécessaires</b> pour avoir une solution réalisable : le problème initial est <b>irréalisable</b>.',
            'Toutes les variables artificielles sont <b>hors base</b> : la base optimale de la phase 1 donne une <b>solution réalisable</b> du problème initial.'],
          scene(S, c) { programme1(S, 'ex'); figure1(S, 'ex'); titreBas(S, 'À la fin de la phase 1'); issues(S, c.choix); },
          panneau: c => carnet1({ viole: true, base0: true, art: true, obj: true, zmax: true, base: true, tableau: true, issues: c.fait ? 'new' : false }) },
        { texte: 'Dans le second cas, on passe à la <b>phase 2</b> en trois temps (diapo 45).',
          faire: 'Clique sur les trois étapes.',
          action: { clic: ETAPES_P2.map(e => e[0]) },
          apres: 'Supprimer les variables artificielles, reprendre l\'objectif initial, puis le simplexe habituel à partir de la solution trouvée en phase 1 (diapos 45 et 51).',
          scene(S, c) {
            programme1(S, 'ex'); figure1(S, 'ex'); titreBas(S, 'Tous les x′ = 0 : la phase 2');
            S.dessine(`<g>${ETAPES_P2.map(([k, t], i) => { const y = 216 + i * 62, vu = c.vus.has(k);
              return `<rect x="436" y="${y}" width="428" height="46" rx="12" fill="${vu ? '#dcfce7' : '#fff'}" stroke="${vu ? VERT : '#c9d3e6'}" stroke-width="2"/>`
                + T(456, y + 29, t, { t: 15, c: vu ? ENCRE : GRIS, g: vu ? 800 : 600 }) + (vu ? '' : zone(k, 436, y, 428, 46, { rx: 12 })); }).join('')}</g>`);
          },
          panneau: c => carnet1({ viole: true, base0: true, art: true, obj: true, zmax: true, base: true, tableau: true, issues: true, etapes: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission : la phase 1 d\'un autre programme s\'arrête (tous les coefficients de la ligne z′ sont ≤ 0) avec x′<sub>3</sub> = 2 encore en base, et z′ = −2.',
      q: { p: 'Que conclure ?', colonne: true, o: [
        ['Le problème initial est irréalisable', true, M('Une variable artificielle reste &gt; 0 à la fin de la phase 1 (x′_3 = 2, z′ = −2) : elle est nécessaire pour satisfaire les contraintes. Le problème initial n\'a pas de solution réalisable (diapo 45).')],
        [M('On supprime x′_3 et on passe à la phase 2'), false, M('On ne supprime les variables artificielles que si elles sont <b>toutes nulles</b>. Ici x′_3 = 2 &gt; 0.')],
        ['On continue la phase 1 jusqu\'à z′ = 0', false, 'Le simplexe s\'arrête quand tous les coefficients de la ligne z′ sont ≤ 0 : z′ = −2 est déjà le maximum, on ne peut pas atteindre 0.']] },
      panneau: () => carnet1({ viole: true, base0: true, art: true, obj: true, zmax: true, base: true, tableau: true, issues: true, etapes: true }),
      scene(S, r) { programme1(S, 'ex'); figure1(S, 'ex'); titreBas(S, 'Fin de phase 1 : x′₃ = 2, z′ = −2'); issues(S, r.repondu ? 0 : null); } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais construire le problème artificiel de la phase 1.'
        + H.cle(M('si un b_j &lt; 0, la base des variables d\'écart n\'est pas réalisable (l\'origine viole la contrainte j). On ajoute alors une <b>variable artificielle</b> x′ avec le coefficient −1 à chaque contrainte où b_j &lt; 0, '
          + 'et on maximise <b>z′ = −Σ x′</b> par le simplexe, depuis la base « variables artificielles (b_j &lt; 0) + variables d\'écart (b_j ≥ 0) ». '
          + 'À la fin : un x′ &gt; 0 → le problème est <b>irréalisable</b> ; tous les x′ = 0 → on supprime les x′, on reprend l\'objectif initial et on lance la <b>phase 2</b>.')),
      panneau: () => carnet1({ viole: true, base0: true, art: true, obj: true, zmax: true, base: true, tableau: true, issues: true, etapes: true }),
      scene(S) {
        programme1(S, 'ex'); figure1(S, 'ex'); titreBas(S, 'Le problème artificiel (diapo 47)');
        lignes(S, 436, 236, [['max z′ = −x′<2> − x′<4>', ROSE, 18, 800], ['−x − y + x<2> − x′<2> = −7', ENCRE, 16], ['−y + x<4> − x′<4> = −4', ENCRE, 16], ['Base : x<1>, x′<2>, x<3>, x′<4>', VERT, 16, 800], ['Fin : tous les x′ = 0 → phase 2', GRIS, 15]], 34);
      } }
  ]
});

/* =====================================================================================================
   m5-n2 · Phase 1, phase 2 (diapos 46 à 51)
   ===================================================================================================== */
const C8 = ['x', 'y', 'x<1>', 'x<2>', 'x<3>', 'x<4>', 'x′<2>', 'x′<4>', 'b'], C6 = ['x', 'y', 'x<1>', 'x<2>', 'x<3>', 'x<4>', 'b'];
const CP7 = ['x', 'y', 'x<1>', 'x<2>', 'x<3>', 'x′<2>', 'x′<3>', 'b'], CP5 = ['x', 'y', 'x<1>', 'x<2>', 'x<3>', 'b'];
const remplace = (t, i, r) => ({ ...t, rows: t.rows.map((x, k) => k === i ? r : x) });
const EX = {};
EX.t0 = { cols: C8, base: TAB_ART.base, rows: TAB_ART.rows };
EX.t0n = remplace(EX.t0, 4, [1, 2, 0, -1, 0, -1, 0, 0, 11]);
EX.t1 = { cols: C8, base: ['x<1>', 'x′<2>', 'x<3>', 'y', 'max z′'],
  rows: [[1, 0, 1, 0, 0, 1, 0, -1, 6], [1, 0, 0, -1, 0, 1, 1, -1, 3], [1, 0, 0, 0, 1, 0, 0, 0, 5], [0, 1, 0, 0, 0, -1, 0, 1, 4], [1, 0, 0, -1, 0, 1, 0, -2, 3]] };
EX.t2 = { cols: C8, base: ['x<1>', 'x', 'x<3>', 'y', 'max z′'],
  rows: [[0, 0, 1, 1, 0, 0, -1, 0, 3], [1, 0, 0, -1, 0, 1, 1, -1, 3], [0, 0, 0, 1, 1, -1, -1, 1, 2], [0, 1, 0, 0, 0, -1, 0, 1, 4], [0, 0, 0, 0, 0, 0, -1, -1, 0]] };
EX.q0 = { cols: C6, base: ['x<1>', 'x', 'x<3>', 'y', 'max z'],
  rows: [[0, 0, 1, 1, 0, 0, 3], [1, 0, 0, -1, 0, 1, 3], [0, 0, 0, 1, 1, -1, 2], [0, 1, 0, 0, 0, -1, 4], [5, 1, 0, 0, 0, 0, 0]] };
EX.q0n = remplace(EX.q0, 4, [0, 0, 0, 5, 0, -4, -19]);
EX.q1 = { cols: C6, base: ['x<1>', 'x', 'x<2>', 'y', 'max z'],
  rows: [[0, 0, 1, 0, -1, 1, 1], [1, 0, 0, 0, 1, 0, 5], [0, 0, 0, 1, 1, -1, 2], [0, 1, 0, 0, 0, -1, 4], [0, 0, 0, 0, -5, 1, -29]] };
EX.q2 = { cols: C6, base: ['x<4>', 'x', 'x<2>', 'y', 'max z'],
  rows: [[0, 0, 1, 0, -1, 1, 1], [1, 0, 0, 0, 1, 0, 5], [0, 0, 1, 1, 0, 0, 3], [0, 1, 1, 0, -1, 0, 5], [0, 0, -1, 0, -4, 0, -30]] };
const PE = {};
PE.p0 = { cols: CP7, base: ['x<1>', 'x′<2>', 'x′<3>', 'max z′'],
  rows: [[1, 1, 1, 0, 0, 0, 0, 6], [1, 1, 0, -1, 0, 1, 0, 3], [1, 0, 0, 0, -1, 0, 1, 1], [0, 0, 0, 0, 0, -1, -1, 0]] };
PE.p0n = remplace(PE.p0, 3, [2, 1, 0, -1, -1, 0, 0, 4]);
PE.q0 = { cols: CP5, base: ['x<1>', 'y', 'x', 'max z'], rows: [[0, 0, 1, 1, 0, 3], [0, 1, 0, -1, 1, 2], [1, 0, 0, 0, -1, 1], [3, 2, 0, 0, 0, 0]] };
PE.q0n = remplace(PE.q0, 3, [0, 0, 0, 2, 1, -7]);
const TX = 16, TY = 16;
const P2 = NUM.plan({ x: 628, y: 26, w: 246, h: 246, xmin: -0.4, xmax: 10.4, ymin: -0.4, ymax: 10.4,
  gradX: [0, 2, 4, 6, 8, 10], gradY: [0, 2, 4, 6, 8, 10], titreX: 'x', titreY: 'y' });
/* coordonnées d'une case du tableau (i, j comptés sans les noms ni l'en-tête) */
const caseXY = (i, j) => [TX + 62 + j * 46, TY + 30 * (i + 1)];
const tab2 = (t, o = {}) => S_ => S_.dessine(`<g>${tab({ x: TX, y: TY, ...t, ...o })}</g>`);
function figure2(S, pl, pts) {
  const L = PL[pl], reg = P2.region(L.cs.map(c => c.slice(0, 3)).concat([[-1, 0, 0], [0, -1, 0]]));
  let s = P2.poly(reg, { fond: '#bbf7d0', couleur: VERT, opacite: .75, ep: 2 });
  L.cs.forEach(c => { s += P2.droite(c[0], c[1], c[2], { couleur: c[3], ep: 1.8 }); });
  for (let i = 0; i + 1 < pts.length; i++) s += P2.fleche(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], { couleur: ROSE, ep: 2.5 });
  pts.forEach((p, i) => { const der = i === pts.length - 1; s += P2.point(p[0], p[1], { r: der ? 7 : 5, fond: der ? ROSE : '#fff', couleur: ROSE }); });
  return S.dessine(`<g>${s}</g>`);
}
/* le sommet courant se déplace jusqu'au dernier point */
async function chemin2(S, pl, pts, anim) {
  if (!anim || pts.length < 2) return figure2(S, pl, pts);
  const g = figure2(S, pl, pts.slice(0, -1)), a = pts[pts.length - 2], b = pts[pts.length - 1];
  const m = S.dessine(P2.point(a[0], a[1], { r: 7, fond: ROSE, couleur: ROSE }));
  await S.tween(1000, k => m.setAttribute('transform', `translate(${(P2.X(b[0]) - P2.X(a[0])) * k} ${(P2.Y(b[1]) - P2.Y(a[1])) * k})`));
  g.remove(); m.remove(); figure2(S, pl, pts);
}
/* pivot : l'ancien tableau avec la case pivot, puis le nouveau, cases changées en jaune */
async function pivote2(S, avant, apres, pivot, anim) {
  const g = S.dessine('<g></g>');
  if (!anim) { g.innerHTML = tab({ x: TX, y: TY, ...apres }); return; }
  g.innerHTML = tab({ x: TX, y: TY, ...avant, pivot });
  await S.pause(900);
  g.innerHTML = tab({ x: TX, y: TY, ...apres, flash: diff(avant, apres) });
}
/* surligne des lignes entières du tableau */
const lignesTab = (t, is, c = '#fde68a') => is.map(i => surligne(TX + 2, TY + 30 * (i + 1) + 1, largeur(t) - 4, 28, c)).join('');
const info2 = (S, ls) => lignes(S, 32, 242, ls, 32);
const legende = (S, a, b) => S.dessine(`<g>${T(620, 354, a, { t: 15, c: GRIS, g: 800 })}${b ? T(620, 388, b, { t: 19, c: ROSE, g: 900 }) : ''}</g>`);
const ITER = [['<b>Phase 1</b>', '', '', 'z′&nbsp;=&nbsp;−11'], ['itér. 1', 'y', M('x′_4'), 'z′&nbsp;=&nbsp;−3'], ['itér. 2', 'x', M('x′_2'), 'z′&nbsp;=&nbsp;0'],
  ['<b>Phase 2</b>', '', '', 'z&nbsp;=&nbsp;19'], ['itér. 1', M('x_2'), M('x_3'), 'z&nbsp;=&nbsp;29'], ['itér. 2', M('x_4'), M('x_1'), 'z&nbsp;=&nbsp;30']];
function carnet2(k, o = {}) {
  let a = H.champ('Phase 1', M('max z′ = −x′_2 − x′_4')) + H.champ('Phase 2', 'max z = 5x + y');
  if (o.egalite) a += H.champ('Égalité de coefficients', 'la variable initiale entre', o.egalite === 'new' ? 'new' : '');
  if (o.sol1) a += H.champ('Fin de la phase 1', '(3, 4, 3, 0, 2, 0, 0, 0)<br>z′ = 0', o.sol1 === 'new' ? 'new' : '');
  if (o.opt) a += H.champ('Optimum', '(5, 5, 0, 3, 0, 1), z = 30', 'new');
  return H.env('data', 'Le programme', 'diapo 46', a)
    + (k ? H.env('paquet', 'Les itérations', 'diapos 48 à 50', H.table(['', 'Entre', 'Sort', 'Valeur'], ITER.slice(0, k), { nouv: o.nouv ? k - 1 : -1 })) : H.vide('Le carnet se remplira au fil des pivots.'));
}

JEU.niveau('m5-n2', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'À gauche, le tableau du simplexe, qui change à chaque pivot ; à droite, la région réalisable et le chemin du sommet courant, de l\'origine à l\'optimum (5, 5)',
  astuce: 'Lis « Le cours » et fais ce qu\'il demande sur le tableau. Le carnet, à droite, garde les itérations. Flèches ← → pour avancer ou reculer.',
  init(S) { S.ajoute(S.fond.objets, `<g>${P2.svg}${boite(16, 210, 574, 200, { fond: '#f7f9fd' })}${boite(604, 322, 276, 88, { fond: '#f7f9fd' })}</g>`); },
  etapes: [
    { titre: 'La mission', anim: true,
      texte: M(`Le programme de la diapo 46 : max z = 5x + y sous x + y ≤ 10, −x − y ≤ −7, x ≤ 5, −y ≤ −4, x, y ≥ 0.
        Au niveau 1, tu as construit son <b>problème artificiel</b> : max z′ = −x′_2 − x′_4, et son tableau (à gauche, diapo 47).`)
        + '<p><b>Ta mission :</b> le résoudre par la méthode des deux phases : la <b>phase 1</b> jusqu\'à z′ = 0, puis la <b>phase 2</b> jusqu\'à l\'optimum de z (diapos 48 à 50).</p>',
      panneau: () => carnet2(0),
      async scene(S, r) {
        const g = tab2(EX.t0)(S); chemin2(S, 'ex', [[0, 0]]);
        if (r.anim) await S.apparait(g, 600);
        info2(S, [['Phase 1 : max z′ = −x′<2> − x′<4>', ROSE, 17, 800], ['Phase 2 : max z = 5x + y', ENCRE, 16], ['Départ de la phase 1 : l\'origine, hors de la région verte.', GRIS, 15]]);
        legende(S, 'Sommet (0, 0)', 'départ de la phase 1');
      } },

    { titre: 'Normaliser la ligne z′', source: 'Cours 2 · diapo 48',
      cours: [
        { texte: M('Comme au monde 4 : dans le tableau, une variable de base doit avoir un 0 dans la ligne de l\'objectif. Or x′_2 et x′_4 sont en base, avec −1 sous eux. On ajoute leurs lignes à la ligne z′ (diapo 48) :')
            + NUM.f('L<sub>5</sub> ← L<sub>5</sub> + L<sub>2</sub> + L<sub>4</sub>'),
          faire: 'Normalise la ligne z′.',
          action: { bouton: 'Normaliser' },
          apres: M('Ligne z′ : 1 2 0 −1 0 −1 0 0 | 11. Des 0 sous x′_2 et x′_4. En bas à droite, le tableau porte −z′ : 11 = −z′, donc z′ = −11 = −7 − 4.'),
          async scene(S, c) {
            chemin2(S, 'ex', [[0, 0]]); legende(S, 'Sommet (0, 0)', c.fait || c.anim ? 'z′ = −11' : '');
            const fin = () => info2(S, [['L<5> ← L<5> + L<2> + L<4>', ROSE, 17, 800], ['sous x′<2> : −1 + 1 + 0 = 0  ;  sous x′<4> : −1 + 0 + 1 = 0', ENCRE, 15], ['en bas à droite : 0 + 7 + 4 = 11 = −z′', ENCRE, 15]]);
            if (!c.anim) { if (c.fait) { tab2(EX.t0n)(S); return fin(); } tab2(EX.t0)(S); return info2(S, [['x′<2> et x′<4> sont en base,', GRIS, 15], ['mais la ligne z′ porte −1 sous eux.', GRIS, 15]]); }
            const g = tab2(EX.t0)(S), h = S.dessine(`<g>${lignesTab(EX.t0, [1, 3])}</g>`);
            await S.pause(1000);
            g.remove(); h.remove(); tab2(EX.t0n, { flash: diff(EX.t0, EX.t0n) })(S); fin();
          },
          panneau: c => carnet2(c.fait ? 1 : 0, { nouv: true }) }],
      texte: M('Retour à la mission : le PL d\'entraînement P du niveau 1 (max 3x + 2y ; x + y ≤ 6 ; −x − y ≤ −3 ; −x ≤ −1). Son tableau artificiel est à gauche : x′_2 et x′_3 sont en base.'),
      q: { p: M('Normalise la ligne z′ (L_4 ← L_4 + L_2 + L_3). Écris le coefficient de x, celui de y, puis le nombre en bas à droite.'), saisie: {
        verifier: NUM.nombres([2, 1, 4], 0, 'Ajoute, colonne par colonne, les lignes de x′2 et de x′3 à la ligne z′.'), aide: 'x ; y ; en bas à droite', essai: '2 ; 1 ; 4',
        ex: 'x : 0 + 1 + 1 = 2 ; y : 0 + 1 + 0 = 1 ; en bas à droite : 0 + 3 + 1 = 4, donc z′ = −4. Ligne complète : 2 1 0 −1 −1 0 0 | 4.' } },
      panneau: () => carnet2(1),
      scene(S, r) {
        chemin2(S, 'P', [[0, 0]]); legende(S, 'P : sommet (0, 0)', r.repondu ? 'z′ = −4' : '');
        tab2(r.repondu ? PE.p0n : PE.p0, { flash: r.anim ? diff(PE.p0, PE.p0n) : [] })(S);
        info2(S, [['P : x′<2> et x′<3> sont en base.', GRIS, 15], ['L<4> ← L<4> + L<2> + L<3>', ROSE, 17, 800], r.repondu ? ['ligne z′ : 2  1  0  −1  −1  0  0 | 4', ENCRE, 16] : null]);
      } },

    { titre: 'Qui entre, qui sort ?', source: 'Cours 2 · diapo 48',
      cours: [
        { texte: 'Comme au monde 4 : la variable qui <b>entre</b> en base est celle du plus grand coefficient positif de la ligne de l\'objectif.',
          faire: 'Clique sur ce coefficient.',
          action: { clic: 'zy' },
          apres: 'y entre : son coefficient 2 est le plus grand (x n\'a que 1).',
          scene(S, c) {
            chemin2(S, 'ex', [[0, 0]]); legende(S, 'Sommet (0, 0)', 'z′ = −11');
            tab2(EX.t0n, { col: c.fait ? 1 : null })(S);
            if (!c.fait) { const [x, y] = caseXY(4, 1); S.dessine(zone('zy', x + 3, y + 3, 40, 24)); }
            info2(S, c.fait ? [['Coefficients positifs : 1 (x) et 2 (y)', ENCRE, 15], ['le plus grand : 2  →  y entre', ROSE, 17, 800]] : [['Ligne z′ : 1  2  0  −1  0  −1  0  0 | 11', ENCRE, 15]]);
          },
          panneau: () => carnet2(1) },
        { texte: 'Test du rapport : pour chaque ligne où y a un coefficient positif, on divise le second membre par ce coefficient. Le plus petit rapport désigne la variable qui <b>sort</b>.',
          faire: 'Fais le test du rapport.',
          action: { bouton: 'Test du rapport' },
          apres: M('y = min(10, 7, 4) = 4 : x′_4 sort de la base (diapo 48). La ligne de x_3 a un 0 sous y : pas de rapport.'),
          async scene(S, c) {
            chemin2(S, 'ex', [[0, 0]]); legende(S, 'Sommet (0, 0)', 'z′ = −11');
            const o = { x: TX, y: TY, ...EX.t0n }, R = ['10/1 = 10', '7/1 = 7', '—', '4/1 = 4'];
            const g = S.dessine(`<g>${tab({ ...o, col: 1, ligne: c.fait && !c.anim ? 3 : null })}</g>`);
            if (!c.anim && !c.fait) return info2(S, [['y entre : colonne 1, 1, 0, 1', ENCRE, 15], ['seconds membres : 10, 7, 5, 4', ENCRE, 15]]);
            if (c.anim) for (let k = 1; k <= 4; k++) { const h = S.dessine(`<g>${rapports(o, R.slice(0, k), -1)}</g>`); await S.pause(450); h.remove(); }
            g.innerHTML = tab({ ...o, col: 1, ligne: 3 });
            S.dessine(`<g>${rapports(o, R, 3)}</g>`);
            info2(S, [['y = min(10, 7, 4) = 4  →  x′<4> sort', ROSE, 17, 800], ['la ligne de x<3> a un 0 sous y : pas de rapport', GRIS, 15]]);
          },
          panneau: () => carnet2(1) },
        { texte: M('On pivote sur la case (x′_4, y) : y remplace x′_4 dans la base, puis on annule les autres coefficients de la colonne de y (diapo 48).'),
          faire: 'Pivote.',
          action: { bouton: 'Pivoter' },
          apres: 'Nouveau sommet : x = 0, y = 4 ; en bas à droite 3, donc z′ = −3. Le simplexe continue.',
          async scene(S, c) {
            legende(S, c.fait || c.anim ? 'Sommet (0, 4)' : 'Sommet (0, 0)', c.fait || c.anim ? 'z′ = −3' : 'z′ = −11');
            if (!c.anim && !c.fait) { chemin2(S, 'ex', [[0, 0]]); tab2(EX.t0n, { pivot: [3, 1] })(S); return info2(S, [['Pivot : ligne de x′<4>, colonne de y', ENCRE, 15]]); }
            info2(S, [['L<1> ← L<1> − L<4>    L<2> ← L<2> − L<4>    L<5> ← L<5> − 2L<4>', ENCRE, 15], ['nouveau sommet (0, 4) ; z′ = −3', ROSE, 17, 800]]);
            await Promise.all([pivote2(S, EX.t0n, EX.t1, [3, 1], c.anim), chemin2(S, 'ex', [[0, 0], [0, 4]], c.anim)]);
          },
          panneau: c => carnet2(c.fait ? 2 : 1, { nouv: true }) }],
      texte: 'Retour à la mission : le PL d\'entraînement P, après normalisation. Sa ligne z′ est 2 1 0 −1 −1 0 0 | 4 : <b>x entre</b> (coefficient 2).',
      q: { p: 'Quelle variable sort de la base ?', colonne: true, o: [
        [M('x′_3 : rapport 1 ÷ 1 = 1'), true, M('Colonne de x : 1, 1, 1 ; rapports 6/1 = 6, 3/1 = 3, 1/1 = 1. Le plus petit est 1 : x′_3 sort, x entre à la valeur 1.')],
        [M('x_1 : rapport 6 ÷ 1 = 6'), false, M('On prend le plus <b>petit</b> rapport : c\'est la première variable de base qui s\'annule quand x augmente. Avec x = 6, x′_3 = 1 − 6 serait négatif.')],
        [M('x′_2 : rapport 3 ÷ 1 = 3'), false, M('3 n\'est pas le plus petit rapport : 1/1 = 1 (ligne de x′_3) est plus petit.')]] },
      panneau: () => carnet2(2),
      scene(S, r) {
        chemin2(S, 'P', [[0, 0]]); legende(S, 'P : sommet (0, 0)', 'z′ = −4');
        const o = { x: TX, y: TY, ...PE.p0n };
        S.dessine(`<g>${tab({ ...o, col: 0, ligne: r.repondu ? 2 : null })}${r.repondu ? rapports(o, ['6/1 = 6', '3/1 = 3', '1/1 = 1'], 2) : ''}</g>`);
        info2(S, [['P : x entre (coefficient 2)', GRIS, 15], r.repondu ? ['x = min(6, 3, 1) = 1  →  x′<3> sort', ROSE, 17, 800] : ['colonne de x : 1, 1, 1 ; seconds membres : 6, 3, 1', ENCRE, 15]]);
      } },

    { titre: 'Égalité : la variable initiale d\'abord', source: 'Cours 2 · diapo 48',
      cours: [
        { texte: 'Après l\'itération 1, la ligne z′ est 1 0 0 −1 0 1 0 −2 | 3 : <b>deux</b> coefficients positifs <b>égaux</b>.',
          faire: 'Clique sur les deux candidats.',
          action: { clic: ['zx', 'zx4'] },
          apres: M('x et x_4 ont tous deux le coefficient 1. Le prof choisit <b>x</b> et non x_4 : entre deux variables candidates à entrer, si tous les autres critères sont identiques, on privilégie la <b>variable initiale</b> du problème (diapo 48).'),
          scene(S, c) {
            chemin2(S, 'ex', [[0, 0], [0, 4]]); legende(S, 'Sommet (0, 4)', 'z′ = −3');
            tab2(EX.t1, { col: c.fait ? 0 : null })(S);
            [['zx', 0], ['zx4', 5]].forEach(([k, j]) => { const [x, y] = caseXY(4, j);
              S.dessine(c.vus.has(k) ? `<rect x="${x + 3}" y="${y + 3}" width="40" height="24" rx="8" fill="none" stroke="${ROSE}" stroke-width="3"/>` : zone(k, x + 3, y + 3, 40, 24)); });
            info2(S, c.fait ? [['x : 1  et  x<4> : 1, égalité', ENCRE, 16], ['on privilégie la variable initiale : x entre', ROSE, 17, 800]]
              : [['Ligne z′ : 1  0  0  −1  0  1  0  −2 | 3', ENCRE, 15], ['Quels coefficients sont positifs ?', GRIS, 15]]);
          },
          panneau: c => carnet2(2, { egalite: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission : x entre. Sa colonne vaut 1, 1, 1, 0 ; les seconds membres valent 6, 3, 5, 4.',
      q: { p: 'Quelle variable sort de la base ? (tu peux cliquer sur sa ligne)', o: [
        [M('x′_2'), true, M('x = min(6/1, 3/1, 5/1) = 3 : la ligne de x′_2. La ligne de y a un 0 sous x : pas de rapport (diapo 48).'), 'r1'],
        [M('x_3'), false, M('5/1 = 5 n\'est pas le plus petit rapport : 3/1 = 3 (ligne de x′_2).'), 'r2'],
        ['y', false, 'La ligne de y a un 0 dans la colonne de x : pas de rapport pour elle.', 'r3'],
        [M('x_1'), false, '6/1 = 6 n\'est pas le plus petit rapport : 3/1 = 3 l\'est.', 'r0']] },
      panneau: () => carnet2(2, { egalite: true }),
      scene(S, r) {
        chemin2(S, 'ex', [[0, 0], [0, 4]]); legende(S, 'Sommet (0, 4)', 'z′ = −3');
        const o = { x: TX, y: TY, ...EX.t1 };
        S.dessine(`<g>${tab({ ...o, col: 0, ligne: r.repondu ? 1 : null })}${r.repondu ? rapports(o, ['6/1 = 6', '3/1 = 3', '5/1 = 5', '—'], 1) : ''}</g>`);
        if (!r.repondu) S.dessine(`<g>${[0, 1, 2, 3].map(i => zone('r' + i, TX + 3, TY + 30 * (i + 1) + 3, 56, 24)).join('')}</g>`);
        info2(S, [['x entre : colonne 1, 1, 1, 0', ENCRE, 15], r.repondu ? ['x = min(6, 3, 5) = 3  →  x′<2> sort', ROSE, 17, 800] : ['seconds membres : 6, 3, 5, 4', ENCRE, 15]]);
      } },

    { titre: 'Fin de la phase 1', source: 'Cours 2 · diapos 48 et 49',
      cours: [
        { texte: M('On pivote sur la case (x′_2, x) (diapo 48).'),
          faire: 'Pivote.',
          action: { bouton: 'Pivoter' },
          apres: 'Ligne z′ : 0 0 0 0 0 0 −1 −1 | 0. Tous les coefficients sont négatifs ou nuls : on s\'arrête, z′ a atteint son maximum.',
          async scene(S, c) {
            legende(S, c.fait || c.anim ? 'Sommet (3, 4)' : 'Sommet (0, 4)', c.fait || c.anim ? 'z′ = 0' : 'z′ = −3');
            if (!c.anim && !c.fait) { chemin2(S, 'ex', [[0, 0], [0, 4]]); tab2(EX.t1, { pivot: [1, 0] })(S); return info2(S, [['Pivot : ligne de x′<2>, colonne de x', ENCRE, 15]]); }
            info2(S, [['L<1> ← L<1> − L<2>    L<3> ← L<3> − L<2>    L<5> ← L<5> − L<2>', ENCRE, 15], ['ligne z′ : 0  0  0  0  0  0  −1  −1 | 0 : tout ≤ 0', ROSE, 16, 800], ['on s\'arrête : fin de la phase 1', GRIS, 15]]);
            await Promise.all([pivote2(S, EX.t1, EX.t2, [1, 0], c.anim), chemin2(S, 'ex', [[0, 0], [0, 4], [3, 4]], c.anim)]);
          },
          panneau: c => carnet2(c.fait ? 3 : 2, { nouv: true, egalite: true }) }],
      texte: 'Retour à la mission : lis la solution de la fin de la phase 1 (comme au monde 4 : variables hors base nulles, variable de base = second membre de sa ligne).',
      q: { p: M('Écris x ; y ; x′_2 ; x′_4.'), saisie: {
        verifier: NUM.nombres([3, 4, 0, 0], 0, 'x et y sont en base : lis le second membre de leur ligne. x′2 et x′4 sont hors base.'), aide: 'x ; y ; x′2 ; x′4', essai: '3 ; 4 ; 0 ; 0',
        ex: M('x = 3 et y = 4 (en base) ; x′_2 et x′_4 sont hors base : 0. Solution (3, 4, 3, 0, 2, 0, 0, 0), z′ = 0. Toutes les variables artificielles sont nulles : on a une solution de base pour la phase 2 (diapo 48). Sur la figure, (3, 4) est un sommet de la région : le « point de départ phase 2 ».') } },
      panneau: r => carnet2(3, { egalite: true, sol1: r.repondu ? 'new' : false }),
      scene(S, r) {
        chemin2(S, 'ex', [[0, 0], [0, 4], [3, 4]]); legende(S, 'Sommet (3, 4)', r.repondu ? 'départ de la phase 2' : 'z′ = 0');
        tab2(EX.t2)(S);
        info2(S, r.repondu ? [['(x, y, x<1>, x<2>, x<3>, x<4>, x′<2>, x′<4>)', ENCRE, 15], ['= (3, 4, 3, 0, 2, 0, 0, 0)  et  z′ = 0', ROSE, 17, 800], ['tous les x′ sont nuls : en route pour la phase 2', VERT, 15, 800]]
          : [['Hors base : nulles.', GRIS, 15], ['En base : le second membre de leur ligne.', GRIS, 15]]);
      } },

    { titre: 'Phase 2 : l\'objectif initial', source: 'Cours 2 · diapo 49',
      cours: [
        { texte: 'Phase 2 : on supprime les colonnes des variables artificielles et on reprend l\'objectif initial, max z = 5x + y (diapos 45 et 49).',
          faire: 'Prépare le tableau de la phase 2.',
          action: { bouton: 'Supprimer les x′' },
          apres: 'Nouvelle dernière ligne : 5 1 0 0 0 0 | 0. Mais x et y sont en base, avec 5 et 1 sous eux : il faut normaliser.',
          async scene(S, c) {
            chemin2(S, 'ex', [[0, 0], [0, 4], [3, 4]]); legende(S, 'Sommet (3, 4)', 'départ de la phase 2');
            const fin = () => info2(S, [['Colonnes x′<2> et x′<4> supprimées', GRIS, 15], ['dernière ligne, max z = 5x + y :  5  1  0  0  0  0 | 0', ROSE, 16, 800], ['x et y sont en base, avec 5 et 1 sous eux', GRIS, 15]]);
            if (!c.anim) { if (c.fait) { tab2(EX.q0)(S); return fin(); } tab2(EX.t2)(S); return info2(S, [['Tableau de la fin de la phase 1', GRIS, 15]]); }
            const g = tab2(EX.t2)(S), [x] = caseXY(0, 6), h = S.dessine(`<rect x="${x}" y="${TY + 2}" width="92" height="176" fill="${ROUGE}" fill-opacity=".22"/>`);
            await S.pause(1000);
            g.remove(); h.remove(); tab2(EX.q0, { flash: [[4, 0], [4, 1]] })(S); fin();
          },
          panneau: () => carnet2(3, { egalite: true, sol1: true }) },
        { texte: 'On normalise : L<sub>5</sub> ← L<sub>5</sub> − 5L<sub>2</sub> − L<sub>4</sub> (L<sub>2</sub> : ligne de x, L<sub>4</sub> : ligne de y), diapo 49.',
          faire: 'Normalise.',
          action: { bouton: 'Normaliser' },
          apres: 'Ligne z : 0 0 0 5 0 −4 | −19. Solution de base (3, 4, 3, 0, 2, 0) et z = 19 = 5 × 3 + 4.',
          async scene(S, c) {
            chemin2(S, 'ex', [[0, 0], [0, 4], [3, 4]]); legende(S, 'Sommet (3, 4)', c.fait || c.anim ? 'z = 19' : '');
            const fin = () => info2(S, [['L<5> ← L<5> − 5L<2> − L<4>', ROSE, 17, 800], ['sous x<2> : 0 + 5 − 0 = 5   ;   sous x<4> : 0 − 5 + 1 = −4', ENCRE, 15], ['en bas à droite : 0 − 5 × 3 − 4 = −19, donc z = 19', ENCRE, 15]]);
            if (!c.anim) { if (c.fait) { tab2(EX.q0n)(S); return fin(); } tab2(EX.q0)(S); return info2(S, [['Lignes de x (L<2>) et de y (L<4>)', GRIS, 15]]); }
            const g = tab2(EX.q0)(S), h = S.dessine(`<g>${lignesTab(EX.q0, [1, 3])}</g>`);
            await S.pause(1000);
            g.remove(); h.remove(); tab2(EX.q0n, { flash: diff(EX.q0, EX.q0n) })(S); fin();
          },
          panneau: c => carnet2(c.fait ? 4 : 3, { nouv: true, egalite: true, sol1: true }) }],
      texte: M('Retour à la mission : la phase 1 de P s\'arrête en x = 1, y = 2. Phase 2 : on reprend max z = 3x + 2y. Le tableau est à gauche : ligne de y (L_2) et ligne de x (L_3).'),
      q: { p: M('Normalise la ligne z (L_4 ← L_4 − 3L_3 − 2L_2). Écris les coefficients de x_2 et de x_3, puis le nombre en bas à droite.'), saisie: {
        verifier: NUM.nombres([2, 1, -7], 0, 'Colonne par colonne : ligne z − 3 × (ligne de x) − 2 × (ligne de y).'), aide: 'x2 ; x3 ; en bas à droite', essai: '2 ; 1 ; −7',
        ex: M('x_2 : 0 − 3 × 0 − 2 × (−1) = 2 ; x_3 : 0 − 3 × (−1) − 2 × 1 = 1 ; en bas à droite : 0 − 3 × 1 − 2 × 2 = −7, donc z = 7 = 3 × 1 + 2 × 2.') } },
      panneau: () => carnet2(4, { egalite: true, sol1: true }),
      scene(S, r) {
        chemin2(S, 'P', [[0, 0], [1, 0], [1, 2]]); legende(S, 'P : sommet (1, 2)', r.repondu ? 'z = 7' : '');
        tab2(r.repondu ? PE.q0n : PE.q0, { flash: r.anim ? diff(PE.q0, PE.q0n) : [] })(S);
        info2(S, [['P, phase 2 : max z = 3x + 2y', GRIS, 15], ['L<4> ← L<4> − 3L<3> − 2L<2>', ROSE, 17, 800], r.repondu ? ['ligne z : 0  0  0  2  1 | −7 : z = 7 en (1, 2)', ENCRE, 16] : null]);
      } },

    { titre: 'Phase 2 : itérer', source: 'Cours 2 · diapo 50',
      cours: [
        { texte: M('Ligne z : 0 0 0 5 0 −4 | −19. Le seul coefficient positif est 5, sous x_2 : <b>x_2 entre</b>. Test du rapport sur sa colonne : 1, −1, 1, 0.'),
          faire: 'Fais le test du rapport.',
          action: { bouton: 'Test du rapport' },
          apres: M('min(3/1, 2/1) = 2 : <b>x_3 sort</b>. Les lignes de x (−1) et de y (0) n\'ont pas de coefficient positif : pas de rapport.'),
          async scene(S, c) {
            chemin2(S, 'ex', [[0, 0], [0, 4], [3, 4]]); legende(S, 'Sommet (3, 4)', 'z = 19');
            const o = { x: TX, y: TY, ...EX.q0n }, R = ['3/1 = 3', '—', '2/1 = 2', '—'];
            const g = S.dessine(`<g>${tab({ ...o, col: 3 })}</g>`);
            if (!c.anim && !c.fait) return info2(S, [['x<2> entre : seul coefficient positif (5)', ENCRE, 15]]);
            if (c.anim) for (let k = 1; k <= 4; k++) { const h = S.dessine(`<g>${rapports(o, R.slice(0, k), -1)}</g>`); await S.pause(450); h.remove(); }
            g.innerHTML = tab({ ...o, col: 3, ligne: 2 });
            S.dessine(`<g>${rapports(o, R, 2)}</g>`);
            info2(S, [['x<2> entre : seul coefficient positif (5)', ENCRE, 15], ['min(3, 2) = 2  →  x<3> sort', ROSE, 17, 800]]);
          },
          panneau: () => carnet2(4, { egalite: true, sol1: true }) },
        { texte: M('On pivote sur la case (x_3, x_2) (diapo 50).'),
          faire: 'Pivote.',
          action: { bouton: 'Pivoter' },
          apres: 'Solution (5, 4, 1, 2, 0, 0), z = 29. Sur la figure, le sommet passe de (3, 4) à (5, 4).',
          async scene(S, c) {
            legende(S, c.fait || c.anim ? 'Sommet (5, 4)' : 'Sommet (3, 4)', c.fait || c.anim ? 'z = 29' : 'z = 19');
            if (!c.anim && !c.fait) { chemin2(S, 'ex', [[0, 0], [0, 4], [3, 4]]); tab2(EX.q0n, { pivot: [2, 3] })(S); return info2(S, [['Pivot : ligne de x<3>, colonne de x<2>', ENCRE, 15]]); }
            info2(S, [['L<1> ← L<1> − L<3>    L<2> ← L<2> + L<3>    L<5> ← L<5> − 5L<3>', ENCRE, 15], ['sommet (5, 4) : z = 29', ROSE, 17, 800]]);
            await Promise.all([pivote2(S, EX.q0n, EX.q1, [2, 3], c.anim), chemin2(S, 'ex', [[0, 0], [0, 4], [3, 4], [5, 4]], c.anim)]);
          },
          panneau: c => carnet2(c.fait ? 5 : 4, { nouv: true, egalite: true, sol1: true }) }],
      texte: 'Retour à la mission : la ligne z est maintenant 0 0 0 0 −5 1 | −29.',
      q: { p: 'Quelle variable entre, et laquelle sort ?', colonne: true, o: [
        [M('x_4 entre, x_1 sort'), true, M('Seul coefficient positif : 1, sous x_4. Colonne de x_4 : 1, 0, −1, −1 ; seule la ligne de x_1 a un coefficient positif : rapport 1/1 = 1, x_1 sort (diapo 50).')],
        [M('x_3 entre, x_2 sort'), false, M('x_3 a le coefficient −5 : le faire entrer ferait baisser z. Seul x_4 (coefficient 1) est candidat.')],
        [M('x_4 entre, y sort'), false, M('Dans la colonne de x_4, la ligne de y porte −1 : pas de rapport pour elle. Seule la ligne de x_1 (coefficient 1) compte.')]] },
      panneau: () => carnet2(5, { egalite: true, sol1: true }),
      scene(S, r) {
        chemin2(S, 'ex', [[0, 0], [0, 4], [3, 4], [5, 4]]); legende(S, 'Sommet (5, 4)', 'z = 29');
        const o = { x: TX, y: TY, ...EX.q1 };
        S.dessine(`<g>${tab({ ...o, col: r.repondu ? 5 : null, pivot: r.repondu ? [0, 5] : null })}${r.repondu ? rapports(o, ['1/1 = 1', '—', '—', '—'], 0) : ''}</g>`);
        info2(S, [['Ligne z : 0  0  0  0  −5  1 | −29', ENCRE, 16], r.repondu ? ['x<4> entre (1) ; seule la ligne de x<1> a un coefficient > 0', ENCRE, 15] : null, r.repondu ? ['x<1> sort', ROSE, 17, 800] : null]);
      } },

    { titre: 'Mission accomplie', fin: true, anim: true,
      texte: 'Dernier pivot, sur la case (x<sub>1</sub>, x<sub>4</sub>) : la ligne z devient 0 0 −1 0 −4 0 | −30. Tous les coefficients sont négatifs : solution optimale (5, 5, 0, 3, 0, 1), <b>z = 30</b> (diapo 50).'
        + H.cle('si tous les b<sub>j</sub> ≥ 0, on lance directement le simplexe. Sinon, <b>phase 1</b> : simplexe sur le problème artificiel (normaliser d\'abord la ligne z′) ; '
          + 'si un x′ ≠ 0 à la fin, le problème est irréalisable ; si tous les x′ = 0, <b>phase 2</b> : supprimer les colonnes x′, reprendre l\'objectif initial, normaliser, puis simplexe depuis la solution de la phase 1 (diapo 51). '
          + 'En cas d\'égalité entre deux candidates à entrer, le prof privilégie la variable initiale. Ici : z′ = 0 en (3, 4), puis z = 19 → 29 → 30 en (5, 5).'),
      panneau: () => carnet2(6, { egalite: true, sol1: true, opt: true }),
      async scene(S, r) {
        legende(S, 'Optimum (5, 5)', 'z = 30');
        info2(S, [['L<3> ← L<3> + L<1>    L<4> ← L<4> + L<1>    L<5> ← L<5> − L<1>', ENCRE, 15], ['ligne z : 0  0  −1  0  −4  0 | −30 : tout ≤ 0', ROSE, 16, 800], ['optimum (5, 5, 0, 3, 0, 1) : z = 30', VERT, 17, 800]]);
        await Promise.all([pivote2(S, EX.q1, EX.q2, [0, 5], r.anim), chemin2(S, 'ex', [[0, 0], [0, 4], [3, 4], [5, 4], [5, 5]], r.anim)]);
      } }
  ]
});

/* =====================================================================================================
   m5-n3 · La sensibilité (diapos 53 à 55)
   ===================================================================================================== */
const P3 = NUM.plan({ x: 80, y: 20, w: 340, h: 340, xmin: -25, xmax: 525, ymin: -30, ymax: 630,
  gradX: [0, 100, 200, 300, 400, 500], gradY: [0, 100, 200, 300, 400, 500, 600], titreX: 'x (grosses)', titreY: 'y (petites)' });
const zv = (x, y) => 16000 * x + 10000 * y;
const euros = v => n(v) + ' €';
/* variantes : [caoutchouc, acier, optimum] (vérifiées avec linprog) */
const VAR = { base: [400, 600, [200, 200]], a700: [400, 700, [300, 100]], a800: [400, 800, [400, 0]], a650: [400, 650, [250, 150]],
  r450: [450, 600, [150, 300]], r500: [500, 600, [100, 400]] };
function programme3(S, R, A) {
  let s = T(464, 46, 'Le fabricant de voitures (diapo 54)', { t: 14, c: GRIS, g: 800 }) + T(464, 74, 'max z = 16 000x + 10 000y', { t: 16, c: ROSE, g: 800 });
  s += `<rect x="464" y="93" width="14" height="5" rx="2" fill="${BLEU}"/>` + T(486, 102, `x + y ≤ ${R}  (caoutchouc)`, { c: R !== 400 ? ROSE : ENCRE, g: R !== 400 ? 900 : 700 });
  s += `<rect x="464" y="119" width="14" height="5" rx="2" fill="${ORANGE}"/>` + T(486, 128, `2x + y ≤ ${A}  (acier)`, { c: A !== 600 ? ROSE : ENCRE, g: A !== 600 ? 900 : 700 });
  s += T(486, 154, 'x, y ≥ 0', { c: GRIS });
  return S.dessine(`<g>${s}</g>`);
}
function figure3(S, R, A, o = {}) {
  const reg = P3.region([[1, 1, R], [2, 1, A], [-1, 0, 0], [0, -1, 0]]);
  let s = '';
  if (R !== 400) s += P3.droite(1, 1, 400, { couleur: '#9aa6bd', ep: 2, pointille: true });
  if (A !== 600) s += P3.droite(2, 1, 600, { couleur: '#9aa6bd', ep: 2, pointille: true });
  s += P3.poly(reg, { fond: '#bbf7d0', couleur: VERT, opacite: .75 }) + P3.droite(1, 1, R, { couleur: BLEU, ep: 2.5 }) + P3.droite(2, 1, A, { couleur: ORANGE, ep: 2.5 });
  if (o.avant) s += P3.point(o.avant[0], o.avant[1], { r: 6, fond: '#fff', couleur: ROUGE });
  if (o.opt) { const [x, y] = o.opt, bas = y === 0; s += P3.point(x, y, { r: 8, fond: ROUGE, couleur: ENCRE, label: `(${x}, ${y})`, dx: bas ? -10 : 48, dy: bas ? -18 : -6 }); }
  return S.dessine(`<g>${s}</g>`);
}
const info3 = (S, ls) => lignes(S, 466, 218, ls, 32);
const CARTES = [['m1', 'Capacité (stock)', ['un second membre change', 'ex. : acier 600 → 700']], ['m2', 'Objectif', ['un coefficient de z change']],
  ['m3', 'Ajout d\'une variable', ['une nouvelle inconnue']], ['m4', 'Ajout d\'une contrainte', ['une nouvelle inégalité']]];
function cartes(S, vus, o = {}) {
  S.dessine(`<g>${CARTES.map(([k, t, d], i) => {
    const x = 458 + (i % 2) * 212, y = 196 + Math.floor(i / 2) * 106, vu = vus.has(k), on = o.on === k;
    return `<rect x="${x}" y="${y}" width="204" height="96" rx="12" fill="${on ? '#ffe4e6' : vu ? '#fff' : '#f1f5f9'}" stroke="${on ? ROSE : vu ? '#c9d3e6' : '#d6deee'}" stroke-width="${on ? 3 : 2}"/>`
      + T(x + 12, y + 28, t, { t: 14, g: 800, c: on ? ROSE : ENCRE })
      + (vu ? d.map((l, j) => T(x + 12, y + 54 + j * 22, l, { t: 13, c: GRIS, g: 600 })).join('') : T(x + 12, y + 56, 'clique pour voir', { t: 13, c: '#9aa6bd', g: 600 }))
      + ((o.cles || []).includes(k) ? zone(k, x, y, 204, 96, { rx: 12 }) : '');
  }).join('')}</g>`);
}
function carnet3(cles, o = {}) {
  const a = H.champ('Prix', '16 000 € (grosse), 10 000 € (petite)') + H.champ('Stocks', 'caoutchouc 400, acier 600') + H.champ('Optimum (diapo 55)', '(200, 200), z = 5 200 000 €');
  const lignesV = cles.map(k => { const [R, A, [x, y]] = VAR[k]; return [`${R}, ${A}`, `(${x},&nbsp;${y})`, n(zv(x, y)).replace(/ /g, '&nbsp;')]; });
  let c = '';
  if (o.acier) c += H.champ('Acier', '6 000 € par unité', o.acier === 'new' ? 'new' : '');
  if (o.caout) c += H.champ('Caoutchouc', '4 000 € par unité', o.caout === 'new' ? 'new' : '');
  return H.env('data', 'Le fabricant', 'diapos 54 et 55', a)
    + (o.modifs ? H.env('appli', 'Quatre modifications', 'diapo 53', H.champ('', 'stock, objectif,<br>variable, contrainte')) : '')
    + (lignesV.length > 1 ? H.env('paquet', 'Les variantes', 'diapo 55', H.table(['Caoutchouc, acier', 'Optimum', 'z (€)'], lignesV, { nouv: o.nouv ? lignesV.length - 1 : -1 })) : '')
    + (c ? H.env('trame', 'Coût marginal', 'diapos 55 et 57', c) : '');
}

JEU.niveau('m5-n3', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'À gauche, le repère des voitures (x grosses, y petites) : droites du caoutchouc en bleu et de l\'acier en orange, région réalisable en vert, optimum en rouge ; à droite, le programme et les calculs',
  astuce: 'Lis « Le cours » et fais ce qu\'il demande. Les pointillés gris montrent l\'ancienne droite quand un stock change. Flèches ← → pour avancer ou reculer.',
  init(S) { S.ajoute(S.fond.objets, `<g>${P3.svg}${boite(448, 20, 432, 156)}${boite(448, 186, 432, 224, { fond: '#f7f9fd' })}</g>`); },
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Retour au fabricant de voitures (diapo 54) : une <b>grosse</b> voiture se vend 16 000 € et demande 1 unité de caoutchouc et 2 d'acier ;
        une <b>petite</b> se vend 10 000 € et demande 1 unité de caoutchouc et 1 d'acier. Stocks : 400 unités de caoutchouc, 600 d'acier.
        Avec x grosses et y petites voitures :` + NUM.sys(['max z = 16 000x + 10 000y', 'x + y ≤ 400 (caoutchouc)', '2x + y ≤ 600 (acier)', 'x, y ≥ 0'])
        + `<p>La solution optimale est (200, 200), pour un chiffre d'affaires z = 5 200 000 € (diapo 55).</p>
        <p><b>Ta mission :</b> prévoir ce que devient l'optimum quand on <b>modifie</b> les stocks (analyse de sensibilité).</p>`,
      panneau: () => carnet3(['base']),
      async scene(S, r) {
        programme3(S, 400, 600);
        const g = figure3(S, 400, 600, { opt: [200, 200] });
        if (r.anim) await S.apparait(g, 600);
        info3(S, [['Optimum (diapo 55) : (200, 200)', ENCRE, 16], ['z = 5 200 000 €', ROSE, 22, 900], null, ['Et si les stocks changent ?', GRIS, 15]]);
      } },

    { titre: 'Modifier le problème', source: 'Cours 2 · diapo 53',
      cours: [
        { texte: H.def('Analyse de sensibilité :', 'analyser l\'optimalité et la réalisabilité d\'une base optimale lorsque l\'on modifie le problème initial (diapo 53).') + 'Le prof cite quatre modifications.',
          faire: 'Clique sur les quatre cartes.',
          action: { clic: CARTES.map(c => c[0]) },
          apres: 'Ce niveau suit la première : on change les <b>stocks</b> d\'acier et de caoutchouc, les seconds membres des contraintes (diapo 55).',
          scene(S, c) { programme3(S, 400, 600); figure3(S, 400, 600, { opt: [200, 200] }); cartes(S, c.vus, { cles: CARTES.map(x => x[0]).filter(k => !c.vus.has(k)) }); },
          panneau: c => carnet3(['base'], { modifs: c.fait }) }],
      texte: 'Retour à la mission : le fabricant envisage de vendre ses grosses voitures <b>18 000 €</b> au lieu de 16 000 €.',
      q: { p: 'Quelle modification du problème est-ce ? (tu peux cliquer sur la carte)', o: [
        ['L\'objectif', true, 'Le prix est un coefficient de z = 16 000x + 10 000y : c\'est l\'objectif qui change (z = 18 000x + 10 000y), pas les contraintes.', 'm2'],
        ['La capacité (stock)', false, 'Les stocks (400 et 600) ne bougent pas : seul le prix d\'une voiture change, et il est dans z.', 'm1'],
        ['L\'ajout d\'une variable', false, 'Il y a toujours deux modèles, x et y : aucune nouvelle inconnue.', 'm3']] },
      panneau: () => carnet3(['base'], { modifs: true }),
      scene(S, r) { programme3(S, 400, 600); figure3(S, 400, 600, { opt: [200, 200] }); cartes(S, new Set(CARTES.map(c => c[0])), { on: r.repondu ? 'm2' : null, cles: r.repondu ? [] : ['m1', 'm2', 'm3'] }); } },

    { titre: 'Plus d\'acier', source: 'Cours 2 · diapo 55',
      cours: [
        { texte: 'Le stock d\'acier passe de 600 à 700 unités : la droite de l\'acier, 2x + y = 700, glisse vers l\'extérieur et la région réalisable grandit.',
          faire: 'Compare les deux stocks d\'acier.',
          action: { bascule: ['Acier 600', 'Acier 700'] },
          apres: ['Optimum (200, 200), au croisement des droites du caoutchouc et de l\'acier : z = 5 200 000 €.',
            'L\'optimum suit le croisement des deux droites : x + y = 400 et 2x + y = 700 donnent x = 300, y = 100, et z = 16 000 × 300 + 10 000 × 100 = <b>5 800 000 €</b> (diapo 55).'],
          scene(S, c) {
            const A = c.choix === 1 ? 700 : 600, [x, y] = c.choix === 1 ? [300, 100] : [200, 200];
            programme3(S, 400, A); figure3(S, 400, A, { opt: c.choix == null ? null : [x, y] });
            info3(S, c.choix == null ? [['Choisis un stock d\'acier.', GRIS, 15]]
              : [[`x + y = 400 et 2x + y = ${A}`, ENCRE, 16], [`⇒ optimum (${x}, ${y})`, ENCRE, 16], [`z = ${euros(zv(x, y))}`, ROSE, 22, 900]]);
          },
          panneau: c => carnet3(c.fait ? ['base', 'a700'] : ['base'], { nouv: c.fait }) }],
      texte: 'Retour à la mission : la diapo 55 pose la question suivante. Le stock d\'acier passe à <b>800 unités</b> (caoutchouc : toujours 400).',
      q: { p: 'Que vaut alors le chiffre d\'affaires maximal z, en euros ?', saisie: {
        verifier: NUM.nombre(6400000, 0, 'Cherche le croisement de x + y = 400 et 2x + y = 800, puis calcule z = 16 000x + 10 000y.'), aide: 'en euros, par exemple 5 200 000', essai: '6400000',
        ex: 'x + y = 400 et 2x + y = 800 se croisent en (400, 0) : 400 grosses voitures, aucune petite. z = 16 000 × 400 = 6 400 000 €.' } },
      panneau: r => carnet3(r.repondu ? ['base', 'a700', 'a800'] : ['base', 'a700'], { nouv: r.repondu }),
      scene(S, r) {
        programme3(S, 400, 800); figure3(S, 400, 800, { opt: r.repondu ? [400, 0] : null });
        info3(S, r.repondu ? [['x + y = 400 et 2x + y = 800', ENCRE, 16], ['⇒ optimum (400, 0)', ENCRE, 16], ['z = 6 400 000 €', ROSE, 22, 900]]
          : [['Acier : 800 unités', ENCRE, 16], ['Où se croisent les deux droites ?', GRIS, 15], ['z = ?', ROSE, 22, 900]]);
      } },

    { titre: 'Le coût marginal', source: 'Cours 2 · diapos 55 et 57',
      cours: [
        { texte: 'Entre 600 et 700 unités d\'acier, le chiffre d\'affaires maximal passe de 5 200 000 € à 5 800 000 €.',
          faire: 'Calcule ce que rapporte une unité d\'acier de plus.',
          action: { bouton: 'Comparer' },
          apres: '100 unités de plus rapportent 600 000 € : <b>6 000 € par unité</b>. C\'est le <b>coût marginal</b> de l\'acier (diapo 55) : l\'impact d\'une unité de matière première sur l\'objectif (diapo 57).',
          async scene(S, c) {
            programme3(S, 400, 700); figure3(S, 400, 700, { opt: [300, 100], avant: [200, 200] });
            const L = [['acier 600  →  z = 5 200 000 €', ENCRE, 16], ['acier 700  →  z = 5 800 000 €', ENCRE, 16], ['+100 unités  →  +600 000 €', GRIS, 16], ['6 000 € par unité d\'acier', ROSE, 20, 900]];
            if (!c.anim) return info3(S, c.fait ? L : L.slice(0, 2));
            for (let k = 1; k <= 4; k++) { const g = info3(S, L.slice(0, k)); await S.pause(650); if (k < 4) g.remove(); }
          },
          panneau: c => carnet3(['base', 'a700', 'a800'], { acier: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission : avec <b>650 unités d\'acier</b> (et 400 de caoutchouc), l\'optimum reste au croisement des deux droites.',
      q: { p: 'Que vaut z, en euros ?', saisie: {
        verifier: NUM.nombre(5500000, 0, '50 unités d\'acier de plus que 600, à 6 000 € chacune.'), aide: 'en euros', essai: '5500000',
        ex: 'Avec le coût marginal : 5 200 000 + 50 × 6 000 = 5 500 000 €. Vérification : x + y = 400 et 2x + y = 650 donnent (250, 150), et 16 000 × 250 + 10 000 × 150 = 5 500 000 €.' } },
      panneau: r => carnet3(r.repondu ? ['base', 'a700', 'a800', 'a650'] : ['base', 'a700', 'a800'], { acier: true, nouv: r.repondu }),
      scene(S, r) {
        programme3(S, 400, 650); figure3(S, 400, 650, { opt: r.repondu ? [250, 150] : null });
        info3(S, r.repondu ? [['5 200 000 + 50 × 6 000', ENCRE, 16], ['= 5 500 000 €', ROSE, 22, 900], ['en (250, 150)', GRIS, 15]]
          : [['Acier : 650 unités, 50 de plus que 600', ENCRE, 16], ['coût marginal : 6 000 € par unité', GRIS, 15], ['z = ?', ROSE, 22, 900]]);
      } },

    { titre: 'Plus de caoutchouc', source: 'Cours 2 · diapo 55',
      cours: [
        { texte: 'Et si c\'est le caoutchouc qui augmente ? Exemple : <b>450 unités</b> de caoutchouc, acier inchangé (600). La droite x + y = 450 glisse.',
          faire: 'Compare les deux stocks de caoutchouc.',
          action: { bascule: ['Caoutchouc 400', 'Caoutchouc 450'] },
          apres: ['(200, 200) : z = 5 200 000 €.',
            'Croisement de x + y = 450 et 2x + y = 600 : (150, 300), z = <b>5 400 000 €</b>. 50 unités de plus rapportent 200 000 € : 4 000 € par unité de caoutchouc.'],
          scene(S, c) {
            const R = c.choix === 1 ? 450 : 400, [x, y] = c.choix === 1 ? [150, 300] : [200, 200];
            programme3(S, R, 600); figure3(S, R, 600, { opt: c.choix == null ? null : [x, y] });
            info3(S, c.choix == null ? [['Choisis un stock de caoutchouc.', GRIS, 15]]
              : [[`x + y = ${R} et 2x + y = 600`, ENCRE, 16], [`⇒ optimum (${x}, ${y})`, ENCRE, 16], [`z = ${euros(zv(x, y))}`, ROSE, 22, 900], c.choix === 1 ? ['+50 unités → +200 000 €', GRIS, 15] : null]);
          },
          panneau: c => carnet3(c.fait ? ['base', 'a700', 'a800', 'a650', 'r450'] : ['base', 'a700', 'a800', 'a650'], { acier: true, nouv: c.fait }) }],
      texte: 'Retour à la mission : la dernière question de la diapo 55. Stock d\'acier : <b>600 unités</b> et stock de caoutchouc : <b>500 unités</b>.',
      q: { p: 'Que vaut alors z, en euros ?', saisie: {
        verifier: NUM.nombre(5600000, 0, 'Cherche le croisement de x + y = 500 et 2x + y = 600.'), aide: 'en euros', essai: '5600000',
        ex: 'x + y = 500 et 2x + y = 600 se croisent en (100, 400) : z = 16 000 × 100 + 10 000 × 400 = 5 600 000 €. 100 unités de caoutchouc de plus rapportent 400 000 € : <b>4 000 € par unité</b>, le coût marginal du caoutchouc.' } },
      panneau: r => carnet3(r.repondu ? ['base', 'a700', 'a800', 'a650', 'r450', 'r500'] : ['base', 'a700', 'a800', 'a650', 'r450'], { acier: true, caout: r.repondu ? 'new' : false, nouv: r.repondu }),
      scene(S, r) {
        programme3(S, 500, 600); figure3(S, 500, 600, { opt: r.repondu ? [100, 400] : null });
        info3(S, r.repondu ? [['x + y = 500 et 2x + y = 600', ENCRE, 16], ['⇒ optimum (100, 400)', ENCRE, 16], ['z = 5 600 000 €', ROSE, 22, 900]]
          : [['Caoutchouc : 500 unités, acier : 600', ENCRE, 16], ['Où se croisent les deux droites ?', GRIS, 15], ['z = ?', ROSE, 22, 900]]);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais prévoir l\'effet d\'un changement de stock.'
        + H.cle('l\'<b>analyse de sensibilité</b> étudie l\'optimalité et la réalisabilité de la base optimale quand on modifie le problème : stock, objectif, ajout d\'une variable ou d\'une contrainte. '
          + 'Quand un stock change, la droite de la contrainte glisse et l\'optimum suit le croisement des droites. Le <b>coût marginal</b> d\'une ressource est l\'impact d\'une unité de plus sur l\'objectif : '
          + '<b>6 000 €</b> pour l\'acier, <b>4 000 €</b> pour le caoutchouc. Au niveau 4, ces deux nombres vont réapparaître.'),
      panneau: () => carnet3(['base', 'a700', 'a800', 'a650', 'r450', 'r500'], { acier: true, caout: true }),
      scene(S) {
        programme3(S, 400, 600); figure3(S, 400, 600, { opt: [200, 200] });
        info3(S, [['Coûts marginaux du fabricant', GRIS, 15, 800], ['acier : 6 000 € par unité', ORANGE, 18, 900], ['caoutchouc : 4 000 € par unité', BLEU, 18, 900]]);
      } }
  ]
});

/* =====================================================================================================
   m5-n4 · Le problème du concurrent (diapos 56 à 59)
   ===================================================================================================== */
const P4 = NUM.plan({ x: 84, y: 24, w: 330, h: 330, xmin: -600, xmax: 17400, ymin: -400, ymax: 11400,
  gradX: [0, 4000, 8000, 12000, 16000], gradY: [0, 2000, 4000, 6000, 8000, 10000], titreX: 'u (caoutchouc)', titreY: 'v (acier)' });
const REG4 = P4.region([[-1, -2, -16000], [-1, -1, -10000], [-1, 0, 0], [0, -1, 0]]);
/* étiquette avec un liseré blanc (lisible sur une droite) */
const lab = (x, y, s, o = {}) => NUM.t(x, y, s, `font-size="${o.t || 14}" font-weight="800" fill="${o.c || ENCRE}" text-anchor="${o.a || 'start'}" paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round"`);
const C4 = { c1: [0, 10000, '(0, 10 000)', 'start', 12, -10], c2: [4000, 6000, '(4 000, 6 000)', 'start', 12, -10], c3: [16000, 0, '(16 000, 0)', 'end', -4, -16] };
const CAR = { g: [VIOLET, 'u + 2v ≥ 16 000', '(grosse voiture)'], p: [BRUN, 'u + v ≥ 10 000', '(petite voiture)'] };
/* o = { g, p : droites ; reg ; coins : clés à montrer ; clic : clés cliquables ; on : sommet optimal ; cout : [a, b, p] droite pointillée } */
function figure4(S, o = {}) {
  const g = o.g !== false, p = o.p !== false;
  let s = '';
  if (g && p && o.reg !== false) s += P4.poly(REG4, { fond: '#bbf7d0', opacite: .6, ep: 0 });
  if (g) s += P4.droite(1, 2, 16000, { couleur: VIOLET, ep: 2.5 });
  if (p) s += P4.droite(1, 1, 10000, { couleur: BRUN, ep: 2.5 });
  if (o.cout) s += P4.droite(o.cout[0], o.cout[1], o.cout[2], { couleur: ROSE, ep: 2.5, pointille: true });
  for (const k of o.coins || []) {
    const [u, v, t, a, dx, dy] = C4[k], on = o.on === k, cl = (o.clic || []).includes(k);
    s += P4.point(u, v, { r: on ? 8 : 6, fond: on ? ROUGE : '#fff', couleur: on ? ENCRE : ROSE, k: cl ? k : undefined });
    if (!cl || on) s += lab(P4.X(u) + dx, P4.Y(v) + dy, t, { a, c: on ? ROUGE : ENCRE });
  }
  return S.dessine(`<g>${s}</g>`);
}
/* encadrés de droite : le primal (fabricant) et le dual (concurrent) */
function boites4(S, o = {}) {
  const pr = o.prim || ['Le fabricant · primal (diapo 54)', 'max z = 16 000x + 10 000y', 'x + y ≤ 400 ;  2x + y ≤ 600 ;  x, y ≥ 0'];
  let s = T(460, 40, pr[0], { t: 14, c: GRIS, g: 800 }) + T(460, 66, pr[1]) + T(460, 92, pr[2], { c: o.primC || ENCRE, g: o.primC ? 900 : 700 });
  const du = o.dual || {};
  s += T(460, 144, du.titre || 'Le concurrent · dual (diapo 56)', { t: 14, c: ROSE, g: 800 });
  s += T(460, 170, du.obj ?? 'min p = 400u + 600v', { c: du.objC || ENCRE, g: du.objC ? 900 : 700 });
  if (du.signe !== false) s += T(864, 170, du.signe || 'u, v ≥ 0', { a: 'end', c: du.signeC || ENCRE, g: du.signeC ? 900 : 700 });
  (du.cs || [CAR.g, CAR.p]).forEach((c, i) => {
    if (!c) return;
    const y = 196 + 26 * i;
    s += `<rect x="460" y="${y - 9}" width="14" height="5" rx="2" fill="${c[0]}"/>` + T(482, y, c[1]) + (c[2] ? T(640, y, c[2], { t: 13, c: GRIS, g: 600 }) : '');
  });
  if (o.cadre != null) s += boite(444, o.cadre ? 120 : 16, 436, o.cadre ? 124 : 96, { fond: 'none', trait: ROSE, ep: 3 });
  return S.dessine(`<g>${s}</g>`);
}
const info4 = (S, ls) => lignes(S, 460, 282, ls, 28);
/* panneau blanc qui couvre le repère (niveaux sans graphique) */
const panneau4 = S => S.dessine(`<g>${boite(10, 4, 426, 412)}</g>`);
const CARNET4 = [
  ['Offres', 'u € par unité de caoutchouc,<br>v € par unité d\'acier'],
  ['Contraintes', 'u + 2v ≥ 16 000 (grosse)<br>u + v ≥ 10 000 (petite)'],
  ['Objectif', 'min p = 400u + 600v'],
  ['Optimum', '(4 000, 6 000), p = 5 200 000 €'],
  ['Remarque 1', 'p min = z max'],
  ['Remarque 2', 'u*, v* = coûts marginaux'],
  ['En matrices', 'max cᵀx, Ax ≤ b, x ≥ 0<br>min bᵀy, Aᵀy ≥ c, y ≥ 0'],
  ['Table de passage', 'contrainte → variable :<br>≤ → ≥ 0, ≥ → ≤ 0,<br>= → non restreinte<br>variable → contrainte :<br>≥ 0 → ≥, ≤ 0 → ≤,<br>non restreinte → =']];
function carnet4(niv, nouv) {
  const ch = i => i <= niv ? H.champ(CARNET4[i][0], CARNET4[i][1], nouv && i === niv ? 'new' : '') : '';
  return H.env('data', 'Le concurrent', 'diapo 56', ch(0) + ch(1) + ch(2))
    + (niv >= 3 ? H.env('paquet', 'Résolution graphique', 'diapo 57', ch(3) + ch(4) + ch(5)) : '')
    + (niv >= 6 ? H.env('trame', 'Le dual', 'diapos 58 et 59', ch(6) + ch(7)) : '');
}
/* matrice entre crochets : entrées centrées, couleur par case */
function mat(x, y, rows, o = {}) {
  const cw = o.cw || 34, lh = 28, h = rows.length * lh + 6, w = rows[0].length * cw + 12;
  let s = `<path d="M${x + 7} ${y}H${x}V${y + h}H${x + 7}M${x + w - 7} ${y}H${x + w}V${y + h}H${x + w - 7}" fill="none" stroke="${ENCRE}" stroke-width="2"/>`;
  rows.forEach((r, i) => r.forEach((v, j) => { s += T(x + 6 + j * cw + cw / 2, y + 22 + i * lh, String(v), { a: 'middle', g: 800, c: o.c ? o.c(i, j) : ENCRE }); }));
  return s;
}
const colA = (i, j) => j === 0 ? VIOLET : BRUN;
/* le dual en matrices (diapo 58) ; o = { cote : 0 primal, 1 dual ; transpose : Aᵀ visible ; ex : autre exemple } */
function matrices4(S, o = {}) {
  panneau4(S);
  const E = o.ex || { A: [[1, 1], [2, 1]], b: ['400', '600'], c: ['16 000', '10 000'], titre: 'Les nombres du fabricant (monde 2)', y: 'y = (u, v)', cs: ['u + 2v ≥ 16 000', 'u + v ≥ 10 000'], col: colA };
  let s = '';
  if (o.cote != null) s += `<rect x="${o.cote ? 226 : 20}" y="14" width="${o.cote ? 200 : 202}" height="124" rx="10" fill="#ffe4e6" stroke="${ROSE}" stroke-width="2"/>`;
  s += T(32, 38, 'Primal (fabricant)', { t: 14, c: GRIS, g: 800 }) + T(238, 38, 'Dual (concurrent)', { t: 14, c: GRIS, g: 800 });
  s += T(32, 68, 'max cᵀx', { t: 17, g: 800 }) + T(238, 68, 'min bᵀy', { t: 17, g: 800 });
  s += T(32, 96, 's.c.  Ax ≤ b') + T(238, 96, 's.c.  Aᵀy ≥ c');
  s += T(32, 124, 'x ≥ 0') + T(238, 124, 'y ≥ 0');
  s += `<path d="M24 148H424" stroke="#d6deee" stroke-width="2"/>` + T(32, 172, E.titre, { t: 14, c: GRIS, g: 800 });
  s += T(30, 222, 'A =') + mat(64, 186, E.A, { c: E.col }) + T(174, 222, 'b =') + mat(206, 186, E.b.map(v => [v]), { cw: 44 })
    + T(280, 222, 'c =') + mat(312, 186, E.c.map(v => [v]), { cw: 64 });
  if (o.transpose) {
    s += T(30, 306, 'Aᵀ =') + mat(76, 268, E.A[0].map((_, j) => E.A.map(r => r[j])), { c: E.col ? (i, j) => E.col(j, i) : null });
    if (E.cs) s += E.cs.map((t, i) => T(186, 290 + 28 * i, t, { c: E.col ? E.col(0, i) : ROSE, g: 800 })).join('');
  }
  s += T(30, 366, E.y) + T(30, 396, 'Les deux problèmes se résolvent par le simplexe.', { t: 14, c: GRIS, g: 600 });
  return S.dessine(`<g>${s}</g>`);
}
/* la table de passage (diapo 59) ; o = { moitie : 0 ou 1 surlignée ; lignes : clés surlignées ; clic : zones ; vus } */
const TP = [['t1', 'l1', '≤', '≥ 0', 102], ['t2', 'l2', '≥', '≤ 0', 130], ['t3', 'l3', '=', 'non restreinte', 158],
  ['t4', 'l4', '≥ 0', '≥', 228], ['t5', 'l5', '≤ 0', '≤', 256], ['t6', 'l6', 'non restreinte', '=', 284]];
function table4(S, o = {}) {
  panneau4(S);
  let s = '';
  if (o.moitie != null) s += `<rect x="22" y="${o.moitie ? 178 : 52}" width="404" height="120" rx="10" fill="#ffe4e6" stroke="${ROSE}" stroke-width="2"/>`;
  for (const [t, l, , , y] of TP) if ((o.lignes || []).includes(l) || (o.lignes || []).includes(t)) s += surligne(28, y - 20, 392, 28);
  s += T(40, 34, 'Primal (max)', { t: 16, g: 900 }) + T(250, 34, 'Dual (min)', { t: 16, g: 900 }) + `<path d="M24 46H424" stroke="#9aa6bd" stroke-width="2"/>`;
  s += T(40, 74, 'contraintes', { t: 14, c: GRIS, g: 800 }) + T(250, 74, 'variables', { t: 14, c: GRIS, g: 800 });
  s += T(40, 200, 'variables', { t: 14, c: GRIS, g: 800 }) + T(250, 200, 'contraintes', { t: 14, c: GRIS, g: 800 });
  s += `<path d="M24 176H424" stroke="#d6deee" stroke-width="2"/>`;
  for (const [, , a, b, y] of TP) s += T(60, y, a, { t: 16, g: 800 }) + T(196, y, '→', { t: 16, c: GRIS }) + T(250, y, b, { t: 16, g: 800, c: ROSE });
  for (const [t, l, , , y] of TP) {
    if ((o.clic || []).includes(t)) s += zone(t, 238, y - 21, 186, 30);
    if ((o.clic || []).includes(l)) s += zone(l, 26, y - 21, 398, 30);
  }
  s += T(40, 330, 'Chaque contrainte du primal donne une variable', { t: 14, c: GRIS, g: 600 }) + T(40, 354, 'du dual, et chaque variable une contrainte.', { t: 14, c: GRIS, g: 600 });
  s += T(40, 392, 'Diapo 59, du primal (max) au dual (min).', { t: 14, c: GRIS, g: 600 });
  return S.dessine(`<g>${s}</g>`);
}
const PRIM_INV = ['Autre fabricant · primal (exemple)', 'max z = 3x<1> + 5x<2>', 'x<1> + 2x<2> ≤ 8 ;  3x<1> + x<2> ≤ 9 ;  x<1>, x<2> ≥ 0'];

JEU.niveau('m5-n4', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'À gauche, le repère du concurrent (u : prix du caoutchouc, v : prix de l\'acier), avec les droites des deux voitures et la région réalisable en vert ; à droite, le problème du fabricant (primal), celui du concurrent (dual) et les calculs',
  astuce: 'Lis « Le cours » et fais ce qu\'il demande. Les sommets cliquables clignotent. Flèches ← → pour avancer ou reculer.',
  init(S) { S.ajoute(S.fond.objets, `<g>${P4.svg}${boite(444, 16, 436, 96)}${boite(444, 120, 436, 124)}${boite(444, 252, 436, 158, { fond: '#f7f9fd' })}</g>`); },
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le fabricant de voitures du niveau 3 (diapo 54) : max z = 16 000x + 10 000y sous x + y ≤ 400 (caoutchouc) et 2x + y ≤ 600 (acier), x, y ≥ 0.
        Optimum : 5 200 000 € en (200, 200).
        <p>Diapo 56 : un <b>concurrent</b>, pour honorer des commandes en trop grand nombre, se propose de lui <b>racheter tous ses stocks</b>.
        Il doit faire une offre de prix u pour chaque unité de caoutchouc et v pour chaque unité d'acier.</p>
        <p><b>Ta mission :</b> écrire le problème du concurrent, le résoudre, puis comprendre son lien avec celui du fabricant.</p>`,
      panneau: () => carnet4(0),
      async scene(S, r) {
        boites4(S, { dual: { obj: 'min p = ?', signe: 'u, v ≥ 0', cs: [[GRIS, '?', '(grosse voiture)'], [GRIS, '?', '(petite voiture)']] } });
        const g = info4(S, [['Le concurrent propose :', GRIS, 14, 800], ['u € par unité de caoutchouc', BLEU, 15], ['v € par unité d\'acier', ORANGE, 15], ['Quel prix minimal pour tout racheter ?', ROSE, 16, 900]]);
        if (r.anim) await S.apparait(g, 600);
      } },

    { titre: 'Les contraintes du concurrent', source: 'Cours 2 · diapo 56',
      cours: [
        { texte: 'Pour que l\'offre soit acceptée, le prix payé par le concurrent doit être <b>au moins égal</b> à ce que le fabricant pourrait en tirer en produisant des voitures (diapo 56).',
          faire: 'Clique sur les deux voitures.',
          action: { clic: ['g', 'p'] },
          apres: 'Les ressources d\'une grosse voiture (1 caoutchouc, 2 acier) doivent être payées au moins 16 000 € : u + 2v ≥ 16 000. Pour une petite (1 et 1) : u + v ≥ 10 000. La région réalisable (en vert) est au-dessus des deux droites.',
          scene(S, c) {
            const g = c.vus.has('g'), p = c.vus.has('p');
            figure4(S, { g, p });
            boites4(S, { dual: { obj: 'min p = ?', cs: [g ? CAR.g : [GRIS, '?', '(grosse voiture)'], p ? CAR.p : [GRIS, '?', '(petite voiture)']] } });
            [['g', 452, 'Grosse voiture', '1 caoutchouc + 2 acier', 'vendue 16 000 €', CAR.g], ['p', 666, 'Petite voiture', '1 caoutchouc + 1 acier', 'vendue 10 000 €', CAR.p]].forEach(([k, x, t, a, b, ct]) => {
              const vu = c.vus.has(k);
              S.dessine(`<g><rect x="${x}" y="260" width="206" height="142" rx="12" fill="${vu ? '#fff' : '#f1f5f9'}" stroke="${vu ? ct[0] : '#d6deee'}" stroke-width="2.5"/>`
                + T(x + 14, 288, t, { g: 800 }) + T(x + 14, 314, a, { t: 13, c: GRIS, g: 600 }) + T(x + 14, 338, b, { t: 13, c: GRIS, g: 600 })
                + (vu ? T(x + 14, 378, ct[1], { t: 16, g: 900, c: ct[0] }) : T(x + 14, 378, 'clique pour voir', { t: 13, c: '#9aa6bd', g: 600 }))
                + (vu ? '' : zone(k, x, 260, 206, 142, { rx: 12 })) + '</g>');
            });
          },
          panneau: c => carnet4(c.fait ? 1 : 0, true) },
        { texte: 'Le concurrent paie u pour chacune des 400 unités de caoutchouc et v pour chacune des 600 unités d\'acier. Il cherche à payer le moins possible.',
          faire: 'Écris son objectif.',
          action: { bouton: 'Écrire l\'objectif' },
          apres: 'min p = 400u + 600v. C\'est le <b>problème dual</b> (le problème du concurrent) ; celui du fabricant est le <b>problème primal</b> (diapos 56 et 58).',
          async scene(S, c) {
            figure4(S, {});
            const L = [['Le concurrent rachète tous les stocks :', GRIS, 14, 800], ['400 unités de caoutchouc à u € l\'unité', ENCRE, 15], ['600 unités d\'acier à v € l\'unité', ENCRE, 15], ['Il paie p = 400u + 600v,', ENCRE, 15], ['et cherche le prix le plus bas : min p', ROSE, 16, 900]];
            const fin = () => boites4(S, { dual: { obj: 'min p = 400u + 600v', objC: ROSE } });
            if (!c.anim) { if (c.fait) { fin(); return info4(S, L); } boites4(S, { dual: { obj: 'min p = ?' } }); return info4(S, L.slice(0, 3)); }
            const b = boites4(S, { dual: { obj: 'min p = ?' } });
            for (let k = 1; k <= 5; k++) { const g = info4(S, L.slice(0, k)); await S.pause(600); if (k < 5) g.remove(); }
            b.remove(); fin();
          },
          panneau: c => carnet4(c.fait ? 2 : 1, c.fait) }],
      texte: 'Retour à la mission : au niveau 3, le stock d\'acier passait à <b>700 unités</b> (caoutchouc : toujours 400). Le concurrent veut toujours tout racheter.',
      q: { p: 'Quel est alors son objectif ?', colonne: true, o: [
        ['min p = 400u + 700v', true, 'Il paie u pour chacune des 400 unités de caoutchouc et v pour chacune des 700 unités d\'acier. Les contraintes, elles, ne changent pas : elles viennent des recettes et des prix des voitures.'],
        ['min p = 400u + 600v', false, 'C\'est l\'objectif avec 600 unités d\'acier. Les stocks sont les coefficients de p : ici 700 unités d\'acier à v € chacune.'],
        ['min p = 16 000u + 10 000v', false, '16 000 et 10 000 sont les prix des voitures : ce sont les seconds membres des contraintes. Les coefficients de p sont les stocks, 400 et 700.']] },
      panneau: () => carnet4(2),
      scene(S, r) {
        figure4(S, {});
        boites4(S, { prim: ['Le fabricant · primal (niveau 3)', 'max z = 16 000x + 10 000y', 'x + y ≤ 400 ;  2x + y ≤ 700 ;  x, y ≥ 0'], primC: ROSE,
          dual: { obj: r.repondu ? 'min p = 400u + 700v' : 'min p = ?', objC: r.repondu ? ROSE : null } });
        info4(S, [['Stocks : 400 caoutchouc, 700 acier', ENCRE, 15], ['u € par unité de caoutchouc, v € par unité d\'acier', GRIS, 14], null,
          r.repondu ? ['p = 400u + 700v', ROSE, 18, 900] : ['p = ?', ROSE, 18, 900], r.repondu ? ['Les contraintes ne changent pas.', GRIS, 14] : null]);
      } },

    { titre: 'Résolution graphique', source: 'Cours 2 · diapo 57',
      cours: [
        { texte: 'Comme au monde 3, on dessine les contraintes. Elles sont « ≥ » : la région réalisable est <b>au-dessus</b> des deux droites et elle n\'est pas bornée. Ses sommets : (0, 10 000), (4 000, 6 000) et (16 000, 0).',
          faire: 'Clique sur les trois sommets pour calculer p = 400u + 600v.',
          action: { clic: ['c1', 'c2', 'c3'] },
          apres: 'p vaut 6 000 000 €, 5 200 000 € et 6 400 000 € : le plus petit est en (4 000, 6 000).',
          scene(S, c) {
            const vus = ['c1', 'c2', 'c3'].filter(k => c.vus.has(k));
            figure4(S, { coins: ['c1', 'c2', 'c3'], clic: ['c1', 'c2', 'c3'].filter(k => !c.vus.has(k)), on: c.fait ? 'c2' : null });
            boites4(S, {});
            const P = { c1: '(0, 10 000) : p = 6 000 000 €', c2: '(4 000, 6 000) : p = 5 200 000 €', c3: '(16 000, 0) : p = 6 400 000 €' };
            info4(S, [['p = 400u + 600v aux sommets :', GRIS, 14, 800], ...['c1', 'c2', 'c3'].map(k => vus.includes(k) ? [P[k], k === 'c2' && c.fait ? ROSE : ENCRE, 15, k === 'c2' && c.fait ? 900 : 700] : null),
              c.fait ? ['le plus petit : 5 200 000 €', ROSE, 15, 800] : null]);
          },
          panneau: () => carnet4(2) },
        { texte: 'Comme au monde 3, on fait glisser la droite de l\'objectif 400u + 600v = p. Pour un <b>min</b>, on la fait descendre tant qu\'elle touche encore la région.',
          faire: 'Fais glisser la droite.',
          action: { bouton: 'Faire glisser' },
          apres: 'La droite quitte la région en (4 000, 6 000) : u* = 4 000, v* = 6 000 et p = 5 200 000 € (diapo 57).',
          async scene(S, c) {
            boites4(S, {});
            const fin = () => { figure4(S, { coins: ['c2'], on: 'c2', cout: [400, 600, 5200000] }); info4(S, [['La droite 400u + 600v = p descend :', GRIS, 14, 800], ['elle quitte la région en (4 000, 6 000).', ENCRE, 15], ['u* = 4 000   v* = 6 000', ENCRE, 16, 800], ['p = 5 200 000 €', ROSE, 20, 900]]); };
            if (!c.anim) { if (c.fait) return fin(); figure4(S, { cout: [400, 600, 8400000] }); return info4(S, [['La droite 400u + 600v = p', GRIS, 14, 800], ['part de p = 8 400 000 €.', ENCRE, 15]]); }
            const f = figure4(S, {}), d = S.dessine(`<path d="${P4.droiteD(400, 600, 8400000)}" stroke="${ROSE}" stroke-width="2.5" stroke-dasharray="8 6" fill="none"/>`);
            await S.tween(2200, k => d.setAttribute('d', P4.droiteD(400, 600, 8400000 - 3200000 * k)));
            f.remove(); d.remove(); fin();
          },
          panneau: c => carnet4(c.fait ? 3 : 2, c.fait) }],
      texte: 'Retour à la mission : avec <b>500 unités de caoutchouc</b> (et 600 d\'acier, comme dans la dernière question du niveau 3), le concurrent minimise p = 500u + 600v. Les contraintes ne changent pas : la région et ses sommets sont les mêmes.',
      q: { p: 'Quel sommet minimise p ? (tu peux cliquer dessus)', o: [
        ['(4 000, 6 000)', true, 'p = 500 × 4 000 + 600 × 6 000 = 5 600 000 €, contre 6 000 000 € en (0, 10 000) et 8 000 000 € en (16 000, 0). C\'est aussi le chiffre d\'affaires maximal du fabricant avec 500 unités de caoutchouc (niveau 3).', 'c2'],
        ['(0, 10 000)', false, 'p = 500 × 0 + 600 × 10 000 = 6 000 000 € : plus qu\'en (4 000, 6 000), où p = 5 600 000 €.', 'c1'],
        ['(16 000, 0)', false, 'p = 500 × 16 000 = 8 000 000 € : le sommet le plus cher. En (4 000, 6 000), p = 5 600 000 €.', 'c3']] },
      panneau: () => carnet4(3),
      scene(S, r) {
        figure4(S, { coins: ['c1', 'c2', 'c3'], clic: r.repondu ? [] : ['c1', 'c2', 'c3'], on: r.repondu ? 'c2' : null, cout: r.repondu ? [500, 600, 5600000] : null });
        boites4(S, { prim: ['Le fabricant · primal (niveau 3)', 'max z = 16 000x + 10 000y', 'x + y ≤ 500 ;  2x + y ≤ 600 ;  x, y ≥ 0'], primC: ROSE,
          dual: { obj: 'min p = 500u + 600v', objC: ROSE } });
        info4(S, r.repondu ? [['p = 500u + 600v aux sommets :', GRIS, 14, 800], ['(0, 10 000) : p = 6 000 000 €', ENCRE, 15], ['(4 000, 6 000) : p = 5 600 000 €', ROSE, 15, 900], ['(16 000, 0) : p = 8 000 000 €', ENCRE, 15]]
          : [['min p = 500u + 600v', ROSE, 16, 900], ['Même région, mêmes sommets.', GRIS, 15], ['Quel sommet donne le plus petit p ?', GRIS, 15]]);
      } },

    { titre: 'La même valeur', source: 'Cours 2 · diapo 57',
      cours: [
        { texte: 'Diapo 57, première remarque. Compare l\'optimum du fabricant (niveau 3) et celui du concurrent.',
          faire: 'Regarde les deux problèmes.',
          action: { bascule: ['Fabricant (max)', 'Concurrent (min)'] },
          apres: ['Le fabricant gagne au plus 5 200 000 €.',
            'Même valeur : le prix minimal que peut proposer le concurrent est égal au chiffre d\'affaires maximal du fabricant. (La diapo 57 écrit « z = 5 200 000 € » : c\'est la valeur de p.)'],
          scene(S, c) {
            figure4(S, { coins: ['c2'], on: 'c2' });
            boites4(S, { cadre: c.choix == null ? null : c.choix });
            info4(S, c.choix == null ? [['Choisis un des deux problèmes.', GRIS, 15]]
              : c.choix === 0 ? [['Fabricant (niveau 3)', GRIS, 14, 800], ['optimum (x, y) = (200, 200)', ENCRE, 15], ['z = 16 000 × 200 + 10 000 × 200', ENCRE, 15], ['z max = 5 200 000 €', ROSE, 20, 900]]
                : [['Concurrent (diapo 57)', GRIS, 14, 800], ['optimum (u, v) = (4 000, 6 000)', ENCRE, 15], ['p = 400 × 4 000 + 600 × 6 000', ENCRE, 15], ['p min = 5 200 000 €', ROSE, 20, 900]]);
          },
          panneau: c => carnet4(c.fait ? 4 : 3, c.fait) },
        { texte: 'Seconde remarque : la solution du concurrent correspond aux <b>coûts marginaux</b> du fabricant (diapo 57), calculés au niveau 3 : l\'impact d\'une unité de matière première sur l\'objectif.',
          faire: 'Clique sur u* puis sur v*.',
          action: { clic: ['us', 'vs'] },
          apres: 'u* = 4 000 € et v* = 6 000 € : exactement ce que rapporte au fabricant une unité de caoutchouc ou d\'acier de plus.',
          scene(S, c) {
            figure4(S, { coins: ['c2'], on: 'c2' });
            boites4(S, {});
            [['us', 460, 'u* = 4 000', BLEU], ['vs', 668, 'v* = 6 000', ORANGE]].forEach(([k, x, t, col]) => {
              const vu = c.vus.has(k);
              S.dessine(`<g><rect x="${x}" y="264" width="196" height="40" rx="10" fill="${vu ? '#fff' : '#f1f5f9'}" stroke="${vu ? col : '#d6deee'}" stroke-width="2.5"/>`
                + T(x + 98, 290, t, { t: 17, g: 900, a: 'middle', c: col }) + (vu ? '' : zone(k, x, 264, 196, 40, { rx: 10 })) + '</g>');
            });
            lignes(S, 460, 338, [c.vus.has('us') ? ['u* = 4 000 € : coût marginal du caoutchouc', BLEU, 15] : ['Clique sur les deux valeurs.', GRIS, 15],
              c.vus.has('vs') ? ['v* = 6 000 € : coût marginal de l\'acier', ORANGE, 15] : null], 32);
          },
          panneau: c => carnet4(c.fait ? 5 : 4, c.fait) }],
      texte: 'Retour à la mission : au niveau 3, avec <b>700 unités d\'acier</b> (et 400 de caoutchouc), le fabricant gagnait au mieux <b>5 800 000 €</b>.',
      q: { p: 'Quel est le prix minimal p que le concurrent doit proposer pour racheter ces stocks, en euros ?', saisie: {
        verifier: NUM.nombre(5800000, 0, 'Première remarque de la diapo 57 : compare le prix minimal du concurrent et le chiffre d\'affaires maximal du fabricant.'), aide: 'en euros', essai: '5800000',
        ex: 'Les deux optimums sont égaux : p min = z max = 5 800 000 €. Vérification : le concurrent minimise 400u + 700v sur la même région ; en (4 000, 6 000), p = 1 600 000 + 4 200 000 = 5 800 000 €, moins qu\'en (0, 10 000) (7 000 000 €) et qu\'en (16 000, 0) (6 400 000 €).' } },
      panneau: () => carnet4(5),
      scene(S, r) {
        figure4(S, { coins: r.repondu ? ['c2'] : [], on: r.repondu ? 'c2' : null, cout: r.repondu ? [400, 700, 5800000] : null });
        boites4(S, { prim: ['Le fabricant · primal (niveau 3)', 'max z = 16 000x + 10 000y', 'x + y ≤ 400 ;  2x + y ≤ 700 ;  x, y ≥ 0'], primC: ROSE,
          dual: { obj: 'min p = 400u + 700v', objC: ROSE } });
        info4(S, [['Acier : 700 unités', ENCRE, 15], ['Fabricant : z max = 5 800 000 € (niveau 3)', ENCRE, 15], null,
          r.repondu ? ['Concurrent : p min = 5 800 000 €', ROSE, 18, 900] : ['Concurrent : p min = ?', ROSE, 18, 900], r.repondu ? ['en (4 000, 6 000)', GRIS, 14] : null]);
      } },

    { titre: 'Le dual en matrices', source: 'Cours 2 · diapo 58',
      cours: [
        { texte: 'Au monde 2, tu as écrit le fabricant en matrices : max cᵀx sous Ax ≤ b, x ≥ 0. La diapo 58 écrit son dual : min bᵀy sous Aᵀy ≥ c, y ≥ 0.',
          faire: 'Compare les deux problèmes.',
          action: { bascule: ['Primal', 'Dual'] },
          apres: ['Primal : les prix c sont dans l\'objectif, les stocks b à droite des contraintes.',
            'Dual : les rôles s\'échangent. Les stocks b passent dans l\'objectif (400u + 600v) et les prix c à droite des contraintes (16 000 et 10 000).'],
          scene(S, c) {
            matrices4(S, { cote: c.choix });
            boites4(S, { cadre: c.choix == null ? null : c.choix });
            info4(S, c.choix == null ? [['Choisis un des deux problèmes.', GRIS, 15]]
              : c.choix === 0 ? [['Primal : max cᵀx, Ax ≤ b', ROSE, 16, 900], ['c = (16 000, 10 000) : les prix → l\'objectif', ENCRE, 14], ['b = (400, 600) : les stocks → à droite', ENCRE, 14], ['A : une ligne par ressource', ENCRE, 14]]
                : [['Dual : min bᵀy, Aᵀy ≥ c', ROSE, 16, 900], ['b = (400, 600) : les stocks → l\'objectif', ENCRE, 14], ['c = (16 000, 10 000) : les prix → à droite', ENCRE, 14], ['y = (u, v) : un prix par ressource', ENCRE, 14]]);
          },
          panneau: c => carnet4(c.fait ? 6 : 5, c.fait) },
        { texte: 'Reste Aᵀ, la transposée de A : ses lignes sont les colonnes de A. La colonne de la grosse voiture, (1, 2), devient la première contrainte du dual.',
          faire: 'Transpose A.',
          action: { bouton: 'Transposer' },
          apres: 'Aᵀy ≥ c donne u + 2v ≥ 16 000 et u + v ≥ 10 000 : les contraintes du concurrent. Les deux problèmes se résolvent à l\'aide du simplexe (diapo 58).',
          async scene(S, c) {
            boites4(S, { cadre: 1 });
            info4(S, [['Aᵀ : les colonnes de A deviennent des lignes', ENCRE, 14], ['colonne (1, 2) → u + 2v ≥ 16 000', VIOLET, 15], ['colonne (1, 1) → u + v ≥ 10 000', BRUN, 15]]);
            if (!c.anim) return matrices4(S, { transpose: c.fait });
            const g = matrices4(S, {});
            const e = [[0, 0, '1'], [0, 1, '1'], [1, 0, '2'], [1, 1, '1']].map(([i, j, v]) => [S.dessine(T(64 + 6 + j * 34 + 17, 186 + 22 + i * 28, v, { a: 'middle', g: 800, c: colA(i, j) })), i, j]);
            await S.tween(1600, k => e.forEach(([el, i, j]) => el.setAttribute('transform', `translate(${(76 + 6 + i * 34 + 17 - (64 + 6 + j * 34 + 17)) * k} ${(268 + 22 + j * 28 - (186 + 22 + i * 28)) * k})`)));
            e.forEach(([el]) => el.remove()); g.remove(); matrices4(S, { transpose: true });
          },
          panneau: () => carnet4(6) }],
      texte: M('Retour à la mission : un autre fabricant (exemple inventé) résout max z = 3x_1 + 5x_2 sous x_1 + 2x_2 ≤ 8 et 3x_1 + x_2 ≤ 9, x_1, x_2 ≥ 0. Son dual a deux variables y_1 et y_2.'),
      q: { p: 'Quelle est la première contrainte du dual ?', o: [
        [M('y_1 + 3y_2 ≥ 3'), true, M('A = [1 2 ; 3 1], donc Aᵀ = [1 3 ; 2 1]. La première ligne de Aᵀ (la première colonne de A) et le premier prix de c = (3, 5) donnent y_1 + 3y_2 ≥ 3. La seconde : 2y_1 + y_2 ≥ 5.')],
        [M('y_1 + 2y_2 ≥ 3'), false, M('1 et 2 forment la première <b>ligne</b> de A. Le dual utilise Aᵀ, dont les lignes sont les colonnes de A : la première est (1, 3), d\'où y_1 + 3y_2 ≥ 3.')],
        [M('y_1 + 3y_2 ≤ 3'), false, M('Les coefficients sont bons, mais pas le sens : le dual d\'un max sous Ax ≤ b s\'écrit Aᵀy ≥ c (diapo 58). Donc y_1 + 3y_2 ≥ 3.')]] },
      panneau: () => carnet4(6),
      scene(S, r) {
        const col = (i, j) => j === 0 ? ROSE : ENCRE;
        matrices4(S, { transpose: r.repondu, ex: { A: [[1, 2], [3, 1]], b: ['8', '9'], c: ['3', '5'], titre: 'Les nombres de l\'autre fabricant', y: 'y = (y<1>, y<2>)', cs: ['y<1> + 3y<2> ≥ 3', '2y<1> + y<2> ≥ 5'], col } });
        boites4(S, { prim: PRIM_INV, dual: { titre: 'Son dual (diapo 58)', obj: r.repondu ? 'min 8y<1> + 9y<2>' : 'min bᵀy', signe: 'y<1>, y<2> ≥ 0',
          cs: r.repondu ? [[ROSE, 'y<1> + 3y<2> ≥ 3', '(1re colonne de A)'], [ENCRE, '2y<1> + y<2> ≥ 5', '(2e colonne de A)']] : [[GRIS, 'Aᵀy ≥ c : ?', '']] } });
        info4(S, r.repondu ? [['1re colonne de A : (1, 3)', ROSE, 15, 800], ['→ y<1> + 3y<2> ≥ 3', ROSE, 16, 900], ['2e colonne de A : (2, 1)', ENCRE, 15], ['→ 2y<1> + y<2> ≥ 5', ENCRE, 16, 800]]
          : [['A = [1 2 ; 3 1]', ENCRE, 15], ['Les lignes de Aᵀ sont les colonnes de A.', GRIS, 14], ['Première contrainte du dual : ?', ROSE, 16, 900]]);
      } },

    { titre: 'La table de passage', source: 'Cours 2 · diapo 59',
      cours: [
        { texte: 'Diapo 59 : la table de passage du primal (max) au dual (min). Chaque contrainte du primal donne une variable du dual, et chaque variable du primal une contrainte du dual.',
          faire: 'Regarde les deux moitiés de la table.',
          action: { bascule: ['Contraintes → variables', 'Variables → contraintes'] },
          apres: ['Le fabricant a des contraintes « ≤ » : les variables du concurrent sont ≥ 0 (u, v ≥ 0).',
            'Le fabricant a des variables ≥ 0 (x, y ≥ 0) : les contraintes du concurrent sont « ≥ » (u + 2v ≥ 16 000, u + v ≥ 10 000).'],
          scene(S, c) {
            table4(S, { moitie: c.choix });
            boites4(S, { cadre: c.choix == null ? null : 1 });
            info4(S, c.choix == null ? [['Choisis une moitié de la table.', GRIS, 15]]
              : c.choix === 0 ? [['Fabricant : x + y ≤ 400, 2x + y ≤ 600', ENCRE, 15], ['deux contraintes « ≤ »', GRIS, 14], ['→ concurrent : u ≥ 0 et v ≥ 0', ROSE, 16, 900]]
                : [['Fabricant : x ≥ 0 et y ≥ 0', ENCRE, 15], ['deux variables ≥ 0', GRIS, 14], ['→ concurrent : deux contraintes « ≥ »', ROSE, 16, 900], ['u + 2v ≥ 16 000 et u + v ≥ 10 000', ENCRE, 14]]);
          },
          panneau: c => carnet4(c.fait ? 7 : 6, c.fait) },
        { texte: 'Le problème du fabricant n\'utilise que deux lignes de la table.',
          faire: 'Clique sur ces deux lignes.',
          action: { clic: ['l1', 'l4'] },
          apres: 'Contraintes « ≤ » → variables ≥ 0, et variables ≥ 0 → contraintes « ≥ » : c\'est le dual de la diapo 58. Les autres lignes servent quand le primal a des contraintes « ≥ » ou « = », ou des variables ≤ 0 ou non restreintes.',
          scene(S, c) {
            table4(S, { lignes: [...c.vus], clic: ['l1', 'l4'].filter(k => !c.vus.has(k)) });
            boites4(S, {});
            info4(S, [c.vus.has('l1') ? ['≤ → ≥ 0 : u, v ≥ 0', ROSE, 15, 800] : ['Les contraintes du fabricant sont « ≤ ».', GRIS, 14],
              c.vus.has('l4') ? ['≥ 0 → ≥ : u + 2v ≥ 16 000, u + v ≥ 10 000', ROSE, 15, 800] : ['Ses variables sont ≥ 0.', GRIS, 14]]);
          },
          panneau: () => carnet4(7) }],
      texte: 'Retour à la mission : si le fabricant devait utiliser <b>tout</b> son caoutchouc, sa contrainte deviendrait x + y = 400 (une égalité) au lieu de x + y ≤ 400.',
      q: { p: 'Que devient la condition de signe de u, l\'offre pour le caoutchouc ? (tu peux cliquer dans la table)', o: [
        ['u non restreinte', true, 'Table de passage (diapo 59) : une contrainte « = » du primal donne une variable duale <b>non restreinte</b>.', 't3'],
        ['u ≥ 0', false, 'C\'est le cas d\'une contrainte « ≤ », comme x + y ≤ 400 aujourd\'hui. Pour une contrainte « = », la table donne : non restreinte.', 't1'],
        ['u ≤ 0', false, 'C\'est le cas d\'une contrainte « ≥ » dans un primal max. Pour une contrainte « = », la variable duale est non restreinte.', 't2']] },
      panneau: () => carnet4(7),
      scene(S, r) {
        table4(S, { lignes: r.repondu ? ['t3'] : [], clic: r.repondu ? [] : ['t1', 't2', 't3'] });
        boites4(S, { prim: ['Le fabricant · primal (variante)', 'max z = 16 000x + 10 000y', 'x + y = 400 ;  2x + y ≤ 600 ;  x, y ≥ 0'], primC: ROSE,
          dual: { signe: r.repondu ? 'u non restreinte, v ≥ 0' : 'u ? ,  v ≥ 0', signeC: ROSE } });
        info4(S, [['x + y = 400 : une contrainte « = »', ENCRE, 15], ['Quelle ligne de la table ?', GRIS, 14], r.repondu ? ['= → non restreinte', ROSE, 16, 900] : null]);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais écrire et lire le problème du concurrent.'
        + H.cle('le <b>dual</b> du problème du fabricant (le primal, max cᵀx sous Ax ≤ b, x ≥ 0) est le problème du concurrent : min bᵀy sous Aᵀy ≥ c, y ≥ 0 (diapo 58). '
          + 'Ici, min p = 400u + 600v sous u + 2v ≥ 16 000 et u + v ≥ 10 000. Son optimum (4 000, 6 000) donne p = 5 200 000 €, le chiffre d\'affaires maximal du fabricant, '
          + 'et ses valeurs sont les <b>coûts marginaux</b> du fabricant. Table de passage : contrainte ≤, ≥, = → variable ≥ 0, ≤ 0, non restreinte ; variable ≥ 0, ≤ 0, non restreinte → contrainte ≥, ≤, =.'),
      panneau: () => carnet4(7),
      scene(S) {
        figure4(S, { coins: ['c2'], on: 'c2', cout: [400, 600, 5200000] });
        boites4(S, {});
        info4(S, [['p min = z max = 5 200 000 €', ROSE, 17, 900], ['u* = 4 000 € : coût marginal du caoutchouc', BLEU, 15], ['v* = 6 000 € : coût marginal de l\'acier', ORANGE, 15], ['Dual : min bᵀy, Aᵀy ≥ c, y ≥ 0', ENCRE, 15]]);
      } }
  ]
});

/* =====================================================================================================
   m5-n5 · La dualité (diapos 60 à 69)
   ===================================================================================================== */
const CARNET5 = [
  ['Primal et dual', 'fabricant et concurrent :<br>5 200 000 € tous les deux'],
  ['Écart, excès (diapo 60)', M('x_{n+i} = b_i − Σ a_{ij}x_j<br>y_j = Σ a_{ij}y_{n+i} − c_j')],
  ['Complémentarité', M('optimales ⇔ x_k × y_k = 0<br>pour tout k')],
  ['Simplexe dual', 'de « optimale » en « optimale »<br>jusqu\'à la réalisabilité'],
  ['Diapo 63', M('x_4 sort (y_4 entre),<br>x_3 entre (y_3 sort)')],
  ['Motivation', 'la version qui a le moins<br>de contraintes'],
  ['Bornes (diapo 66)', 'solution réalisable → LB<br>solution duale réalisable → UB'],
  ['Dualité faible', M('Σ c_jx_j ≤ Σ b_iy_i')],
  ['Dualité forte', 'LB = UB ⇒ optimales ;<br>x* optimale ⇒ y* optimale,<br>même valeur']];
function carnet5(niv, nouv) {
  const ch = i => i <= niv ? H.champ(CARNET5[i][0], CARNET5[i][1], nouv && i === niv ? 'new' : '') : '';
  return H.env('data', 'Primal et dual', 'diapos 60 et 61', ch(0) + ch(1) + ch(2))
    + (niv >= 3 ? H.env('paquet', 'Algorithmes', 'diapos 62 à 65', ch(3) + ch(4) + ch(5)) : '')
    + (niv >= 6 ? H.env('trame', 'Dualité', 'diapos 66 à 69', ch(6) + ch(7) + ch(8)) : '');
}
/* --- écarts et excès : les quatre paires x_k ↔ y_k (voitures : x1 = x, x2 = y, y3 = u, y4 = v) --- */
const PAIRES = [
  ['k1', 'x<1> = x', 'grosses voitures', 'y<1> = u + 2v − 16 000', 'excès (grosse voiture)'],
  ['k2', 'x<2> = y', 'petites voitures', 'y<2> = u + v − 10 000', 'excès (petite voiture)'],
  ['k3', 'x<3> = 400 − x − y', 'écart (caoutchouc)', 'y<3> = u', 'prix du caoutchouc'],
  ['k4', 'x<4> = 600 − 2x − y', 'écart (acier)', 'y<4> = v', 'prix de l\'acier']];
/* o = { vus : paires révélées, clic, gauche : valeurs à gauche, droite : valeurs à droite } */
function paires5(S, o = {}) {
  let s = T(30, 34, 'Primal (fabricant)', { t: 16, g: 900 }) + T(470, 34, 'Dual (concurrent)', { t: 16, g: 900, c: ROSE })
    + T(30, 60, 'écart : x<n+i> = b<i> − Σ a<ij>x<j>', { t: 14, c: GRIS }) + T(470, 60, 'excès : y<j> = Σ a<ij>y<n+i> − c<j>', { t: 14, c: GRIS });
  PAIRES.forEach(([k, a, da, b, db], i) => {
    const y = 76 + 52 * i, vu = !o.vus || o.vus.has(k), vg = o.gauche?.[i], vd = o.droite?.[i];
    s += `<rect x="24" y="${y}" width="410" height="44" rx="10" fill="#fff" stroke="${vu ? '#c9d3e6' : '#d6deee'}" stroke-width="2"/>`
      + `<rect x="466" y="${y}" width="410" height="44" rx="10" fill="${vu ? '#fff' : '#f1f5f9'}" stroke="${vu ? '#fecdd3' : '#d6deee'}" stroke-width="2"/>`
      + T(38, y + 28, a, { g: 800 }) + (vg != null ? T(420, y + 28, vg, { t: 16, g: 900, c: ROSE, a: 'end' }) : T(420, y + 28, da, { t: 13, c: GRIS, g: 600, a: 'end' }))
      + T(450, y + 28, '↔', { t: 16, c: vu ? ROSE : '#c9d3e6', a: 'middle' })
      + (vu ? T(480, y + 28, b, { g: 800 }) + (vd != null ? T(862, y + 28, vd, { t: 16, g: 900, c: ROSE, a: 'end' }) : T(862, y + 28, db, { t: 13, c: GRIS, g: 600, a: 'end' }))
        : T(480, y + 28, '?', { c: '#9aa6bd', g: 800 }))
      + ((o.clic || []).includes(k) ? zone(k, 24, y, 410, 44, { rx: 10 }) : '');
  });
  return S.dessine(`<g>${s}${boite(16, 290, 868, 120, { fond: '#f7f9fd' })}</g>`);
}
const bas5 = (S, ls) => lignes(S, 34, 322, ls, 32);
/* --- complémentarité : x, y et les produits, colonne par colonne --- */
const CX = [330, 480, 630, 780];
function produits5(S, x, y, o = {}) {
  let s = boite(16, 18, 868, 232);
  (o.cols || []).forEach(j => { s += `<rect x="${CX[j] - 66}" y="30" width="132" height="210" rx="10" fill="#ffe4e6"/>`; });
  s += T(40, 52, 'k', { c: GRIS, t: 14 }) + T(40, 96, 'x<k>  (production)') + T(40, 160, 'y<k>  (offre)') + T(40, 224, 'x<k> × y<k>', { c: ROSE, g: 800 });
  CX.forEach((cx, j) => {
    s += T(cx, 52, String(j + 1), { t: 14, c: GRIS, a: 'middle' }) + T(cx, 96, n4(x[j]), { t: 17, g: 800, a: 'middle' }) + T(cx, 128, '×', { c: GRIS, a: 'middle' })
      + T(cx, 160, n4(y[j]), { t: 17, g: 800, a: 'middle', c: ROSE }) + T(cx, 192, '=', { c: GRIS, a: 'middle' });
    if (o.p && j < o.p) s += T(cx, 224, n4(x[j] * y[j]), { t: 17, g: 900, a: 'middle', c: x[j] * y[j] ? ROUGE : VERT });
    else if (o.p != null) s += T(cx, 224, '?', { t: 17, g: 900, a: 'middle', c: '#9aa6bd' });
    if ((o.clic || []).includes('b' + (j + 1))) s += zone('b' + (j + 1), cx - 66, 30, 132, 210, { rx: 10 });
  });
  return S.dessine(`<g>${s}${boite(16, 262, 868, 148, { fond: '#f7f9fd' })}</g>`);
}
const info5 = (S, ls) => lignes(S, 34, 292, ls, 31);
/* --- diapo 63 : les deux dictionnaires (ligne de y3 corrigée : −1y1 ; la diapo écrit +2y1) --- */
const DP = [['max z′ =', '12', '−4x<5>', '−1x<2>', '−1x<3>'], ['x<4> =', '−4', '+3x<5>', '−11x<2>', '+1x<3>'], ['x<1> =', '3', '−1x<5>', '+3x<2>', '+1x<3>']];
const DD = [['min z′ =', '12', '−4y<4>', '+3y<1>'], ['y<5> =', '4', '−3y<4>', '+1y<1>'], ['y<2> =', '1', '+11y<4>', '−3y<1>'], ['y<3> =', '1', '−1y<4>', '−1y<1>']];
const KD = [null, 'd5', 'd2', 'd3'];
/* o = { lignesP, lignesD : surlignées ; clic ; rapports ; colY4 } */
function dicos5(S, o = {}) {
  let s = boite(16, 12, 868, 172);
  (o.lignesP || []).forEach(i => { s += surligne(24, 50 + 32 * i, 418, 28); });
  (o.lignesD || []).forEach(i => { s += surligne(462, 50 + 32 * i, 414, 28); });
  if (o.colY4) s += surligne(626, 50, 76, 124, '#fecdd3');
  s += T(30, 36, 'Primal (diapo 63)', { t: 14, c: GRIS, g: 800 }) + T(470, 36, 'Dual (diapo 63)', { t: 14, c: GRIS, g: 800 }) + '<path d="M450 24V176" stroke="#d6deee" stroke-width="2"/>';
  DP.forEach((r, i) => { const y = 70 + 32 * i; [130, 178, 262, 352, 432].forEach((x, j) => { s += T(x, y, r[j], { a: 'end', g: j ? 700 : 800, c: i === 1 && j === 1 && o.rouge ? ROUGE : ENCRE }); }); });
  DD.forEach((r, i) => { const y = 70 + 32 * i; [570, 612, 700, 790].forEach((x, j) => { s += T(x, y, r[j], { a: 'end', g: j ? 700 : 800, c: i === 3 && j === 3 ? ROSE : ENCRE }); }); });
  if (o.rapports) ['4/3', '—', '1'].forEach((v, i) => { s += T(812, 102 + 32 * i, v, { t: 14, g: i === 2 ? 900 : 700, c: i === 2 ? ROSE : GRIS }); });
  (o.clic || []).forEach(k => { if (k === 'x4') s += zone('x4', 24, 82, 418, 30); else { const i = KD.indexOf(k); s += zone(k, 462, 50 + 32 * i, 414, 30); } });
  return S.dessine(`<g>${s}${boite(16, 196, 868, 214, { fond: '#f7f9fd' })}</g>`);
}
const info5d = (S, ls) => lignes(S, 34, 226, ls, 30);
/* --- un axe des valeurs : bornes inférieures (LB, en bleu, sous l'axe) et supérieures (UB, en rose, au-dessus) --- */
function axe5(S, o) {
  const X = v => 70 + (v - o.min) / (o.max - o.min) * 780, y = o.y || 210;
  let s = '';
  if (o.bande) s += `<rect x="${X(o.bande[0])}" y="${y - 10}" width="${Math.max(0, X(o.bande[1]) - X(o.bande[0]))}" height="20" fill="#fde68a" opacity=".8"/>`;
  s += `<path d="M60 ${y}H860" stroke="${GRIS}" stroke-width="2.5"/>`;
  for (let v = o.min; v <= o.max + 1e-9; v += o.pas) s += `<path d="M${X(v)} ${y - 6}V${y + 6}" stroke="${GRIS}" stroke-width="2"/>` + T(X(v), y + 30, o.fmt(v), { t: 13, c: GRIS, g: 600, a: 'middle' });
  (o.lb || []).forEach(([v, t, pale]) => { const x = X(v); s += `<path d="M${x} ${y + 3}l-6 11h12z" fill="${BLEU}" opacity="${pale ? .35 : 1}"/>` + (t ? T(x, y + 56, t, { t: 14, g: 800, c: BLEU, a: 'middle' }) : ''); });
  (o.ub || []).forEach(([v, t, pale]) => { const x = X(v); s += `<path d="M${x} ${y - 3}l-6 -11h12z" fill="${ROSE}" opacity="${pale ? .35 : 1}"/>` + (t ? T(x, y - 26, t, { t: 14, g: 800, c: ROSE, a: 'middle' }) : ''); });
  return S.dessine(`<g>${s}</g>`);
}
const M_ = v => n(v / 1e6) + ' M€';
const AXE_V = { min: 3e6, max: 7e6, pas: 1e6, fmt: M_ };
const n4 = v => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const PROD = [['q1', 100, 200, 3600000], ['q2', 300, 0, 4800000], ['q3', 200, 200, 5200000]];
const OFFR = [['o1', 6000, 6000, 6000000], ['o2', 16000, 0, 6400000], ['o3', 4000, 6000, 5200000]];
/* cartes des productions (à gauche) et des offres (à droite) */
function cartes5(S, o = {}) {
  let s = '';
  const carte = (k, x, titre, xy, val, col, vu, cl) => `<rect x="${x}" y="18" width="132" height="92" rx="10" fill="${vu ? '#fff' : '#f1f5f9'}" stroke="${vu ? col : '#d6deee'}" stroke-width="2.5"/>`
    + T(x + 10, 40, titre, { t: 13, c: GRIS, g: 700 }) + T(x + 10, 66, xy, { g: 800 }) + T(x + 10, 94, vu ? val : 'clique pour voir', { t: 13, g: vu ? 800 : 600, c: vu ? col : '#9aa6bd' })
    + (cl ? zone(k, x, 18, 132, 92, { rx: 10 }) : '');
  if (o.prod) PROD.forEach(([k, a, b, v], i) => { s += carte(k, 20 + 140 * i, 'Production', `(${n4(a)}, ${n4(b)})`, 'z = ' + n(v) + ' €', BLEU, o.prod.has(k), (o.clic || []).includes(k)); });
  if (o.offr) OFFR.forEach(([k, a, b, v], i) => { s += carte(k, 468 + 140 * i, 'Offre', `(${n4(a)}, ${n4(b)})`, 'p = ' + n(v) + ' €', ROSE, o.offr.has(k), (o.clic || []).includes(k)); });
  return S.dessine(`<g>${s}${boite(16, 290, 868, 120, { fond: '#f7f9fd' })}</g>`);
}
const TOUS_P = new Set(PROD.map(p => p[0])), TOUS_O = new Set(OFFR.map(p => p[0]));
const lbDe = vus => PROD.filter(p => vus.has(p[0])).map(p => [p[3], M_(p[3])]);
const ubDe = vus => OFFR.filter(p => vus.has(p[0])).map(p => [p[3], M_(p[3])]);
const AXE_EX = { min: 18, max: 26, pas: 1, fmt: v => n(v) };

JEU.niveau('m5-n5', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'Le fabricant (primal) et le concurrent (dual) côte à côte : paires de variables, produits de la complémentarité, dictionnaires de la diapo 63, puis un axe des valeurs avec les bornes inférieures (en bleu) et supérieures (en rose)',
  astuce: 'Lis « Le cours » et fais ce qu\'il demande. Les zones cliquables clignotent. Flèches ← → pour avancer ou reculer.',
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Au niveau 4, deux problèmes ont la même valeur optimale : le fabricant gagne au plus <b>5 200 000 €</b> (primal), et le concurrent
        doit proposer au moins <b>5 200 000 €</b> (dual).
        <p><b>Ta mission :</b> comprendre les liens entre un primal et son dual (diapos 60 à 69) : écarts et excès, complémentarité,
        simplexe dual, motivation, dualité faible et forte.</p>`,
      panneau: () => carnet5(0),
      async scene(S, r) {
        const carte = (x, titre, col, ls, opt) => boite(x, 20, 420, 250, { trait: col, ep: 2.5 }) + T(x + 20, 52, titre, { t: 16, g: 900, c: col })
          + ls.map((l, i) => T(x + 20, 88 + 30 * i, l)).join('') + T(x + 20, 240, opt, { t: 16, g: 900, c: ROSE });
        const g = S.dessine(`<g>${carte(20, 'Le fabricant · primal', ENCRE, ['max z = 16 000x + 10 000y', 'x + y ≤ 400  (caoutchouc)', '2x + y ≤ 600  (acier)', 'x, y ≥ 0'], 'optimum (200, 200) : 5 200 000 €')}
          ${carte(460, 'Le concurrent · dual', ROSE, ['min p = 400u + 600v', 'u + 2v ≥ 16 000  (grosse)', 'u + v ≥ 10 000  (petite)', 'u, v ≥ 0'], 'optimum (4 000, 6 000) : 5 200 000 €')}
          ${boite(20, 284, 860, 126, { fond: '#f7f9fd' })}${T(450, 334, 'La même valeur : un hasard ?', { t: 18, g: 900, c: ROSE, a: 'middle' })}${T(450, 370, 'Les diapos 60 à 69 donnent la réponse.', { c: GRIS, a: 'middle' })}</g>`);
        if (r.anim) await S.apparait(g, 600);
      } },

    { titre: 'Écarts et excès', source: 'Cours 2 · diapo 60',
      cours: [
        { texte: M('Diapo 60 : le primal a n variables x_j et m contraintes ; chaque contrainte i reçoit une <b>variable d\'écart</b> x_{n+i}. Le dual a m variables y_{n+i} ; chaque contrainte j reçoit une <b>variable d\'excès</b> y_j. Pour les voitures, n = m = 2.'),
          faire: 'Clique sur les quatre variables du primal pour voir leur partenaire dans le dual.',
          action: { clic: PAIRES.map(p => p[0]) },
          apres: M('x_k va avec y_k : une variable du primal avec l\'excès de sa contrainte duale, un écart du primal avec la variable duale de sa ressource. (La diapo 60 écrit l\'excès « y_j = Σ a_{ij}x_j − c_j » et, dans le dual, « x_j ≥ 0 » : il faut lire Σ a_{ij}y_{n+i} − c_j et y_{n+i} ≥ 0.)'),
          scene(S, c) {
            paires5(S, { vus: c.vus, clic: PAIRES.map(p => p[0]).filter(k => !c.vus.has(k)) });
            bas5(S, [['u = y<3> : le prix du caoutchouc, v = y<4> : le prix de l\'acier', ENCRE, 15], c.fait ? ['Chaque variable a sa partenaire : x<k> ↔ y<k>, pour k = 1 à 4.', ROSE, 15, 800] : null]);
          },
          panneau: c => carnet5(c.fait ? 1 : 0, c.fait) },
        { texte: 'Calcule les huit variables aux deux optimums : la production (200, 200) du fabricant et l\'offre (4 000, 6 000) du concurrent.',
          faire: 'Calcule.',
          action: { bouton: 'Calculer à l\'optimum' },
          apres: 'x = (200, 200, 0, 0) : les deux stocks sont épuisés. y = (0, 0, 4 000, 6 000) : les deux offres couvrent tout juste le prix des voitures.',
          async scene(S, c) {
            const G = ['= 200', '= 200', '= 0', '= 0'], Dr = ['= 0', '= 0', '= 4 000', '= 6 000'];
            const L = [['x = (200, 200, 0, 0) : les deux écarts sont nuls', ENCRE, 15], ['y = (0, 0, 4 000, 6 000) : les deux excès sont nuls', ROSE, 15, 800]];
            if (!c.anim) { paires5(S, c.fait ? { gauche: G, droite: Dr } : {}); return bas5(S, c.fait ? L : [['Production (200, 200), offre (4 000, 6 000).', GRIS, 15]]); }
            for (let k = 0; k <= 4; k++) { const g = paires5(S, { gauche: G.slice(0, k), droite: Dr.slice(0, k) }); await S.pause(500); if (k < 4) g.remove(); }
            bas5(S, L);
          },
          panneau: () => carnet5(1) }],
      texte: 'Retour à la mission : le concurrent essaie une autre offre (exemple inventé), (u, v) = (6 000, 6 000), donc y<sub>3</sub> = y<sub>4</sub> = 6 000.',
      q: { p: 'Que valent les excès y<sub>1</sub> et y<sub>2</sub> ?', saisie: {
        verifier: NUM.nombres([2000, 2000], 0, 'Remplace u et v par 6 000 dans les excès des deux voitures.'), aide: 'y1 ; y2', essai: '2000 ; 2000',
        ex: M('y_1 = 6 000 + 2 × 6 000 − 16 000 = 2 000 et y_2 = 6 000 + 6 000 − 10 000 = 2 000. Les deux excès sont positifs : l\'offre est réalisable, mais elle paie chaque voiture 2 000 € de plus que son prix.') } },
      panneau: () => carnet5(1),
      scene(S, r) {
        paires5(S, { droite: [r.repondu ? '= 2 000' : '= ?', r.repondu ? '= 2 000' : '= ?', '= 6 000', '= 6 000'] });
        bas5(S, r.repondu ? [['y<1> = 6 000 + 2 × 6 000 − 16 000 = 2 000', ENCRE, 15], ['y<2> = 6 000 + 6 000 − 10 000 = 2 000', ENCRE, 15], ['Offre réalisable, excès positifs.', ROSE, 15, 800]]
          : [['Offre (u, v) = (6 000, 6 000)', ENCRE, 15], ['y<1> = ?   y<2> = ?', ROSE, 16, 900]]);
      } },

    { titre: 'La complémentarité', source: 'Cours 2 · diapo 61',
      cours: [
        { texte: H.def('Complémentarité :', M('une solution x primale réalisable et une solution y duale réalisable sont optimales si, et seulement si, x_k × y_k = 0 pour tout k (diapo 61).')),
          faire: 'Multiplie les deux optimums, paire par paire.',
          action: { bouton: 'Multiplier' },
          apres: 'Les quatre produits sont nuls : la production (200, 200) et l\'offre (4 000, 6 000) sont optimales.',
          async scene(S, c) {
            const x = [200, 200, 0, 0], y = [0, 0, 4000, 6000], fin = ['Les quatre produits sont nuls : x et y sont optimales.', ROSE, 15, 800];
            if (!c.anim) { produits5(S, x, y, { p: c.fait ? 4 : 0 }); return info5(S, [['Production (200, 200), offre (4 000, 6 000)', ENCRE, 15], c.fait ? fin : null]); }
            for (let k = 1; k <= 4; k++) { const g = produits5(S, x, y, { p: k, cols: [k - 1] }), h = info5(S, [['Production (200, 200), offre (4 000, 6 000)', ENCRE, 15]]); await S.pause(550); g.remove(); h.remove(); }
            produits5(S, x, y, { p: 4 }); info5(S, [['Production (200, 200), offre (4 000, 6 000)', ENCRE, 15], fin]);
          },
          panneau: c => carnet5(c.fait ? 2 : 1, c.fait) },
        { texte: M('Diapo 61, suite : x_i est en base si et seulement si y_i est hors base, et inversement.'),
          faire: 'Clique sur la paire 1, puis sur la paire 3.',
          action: { clic: ['b1', 'b3'] },
          apres: M('x_1 = 200 est en base et y_1 = 0 hors base ; x_3 = 0 est hors base et y_3 = 4 000 en base. Dans chaque paire, l\'une des deux est nulle.'),
          scene(S, c) {
            produits5(S, [200, 200, 0, 0], [0, 0, 4000, 6000], { p: 4, cols: [...c.vus].map(k => +k[1] - 1), clic: ['b1', 'b3'].filter(k => !c.vus.has(k)) });
            info5(S, [c.vus.has('b1') ? ['paire 1 : x<1> = 200 en base   ⇔   y<1> = 0 hors base', ENCRE, 15] : ['Clique sur les colonnes 1 et 3.', GRIS, 15],
              c.vus.has('b3') ? ['paire 3 : x<3> = 0 hors base   ⇔   y<3> = 4 000 en base', ROSE, 15, 800] : null]);
          },
          panneau: () => carnet5(2) }],
      texte: 'Retour à la mission : une production réalisable, (100, 200), donne x = (100, 200, 100, 200) ; une offre réalisable, (6 000, 6 000), donne y = (2 000, 2 000, 6 000, 6 000) (exemple inventé).',
      q: { p: 'Ces deux solutions sont-elles optimales ?', colonne: true, o: [
        [M('Non : x_1 × y_1 = 100 × 2 000 ≠ 0'), true, M('La complémentarité exige x_k × y_k = 0 pour tout k. Ici aucun produit n\'est nul : 200 000, 400 000, 600 000 et 1 200 000. En effet, z = 3 600 000 € et p = 6 000 000 €, loin de 5 200 000 €.')],
        ['Oui : x et y sont réalisables', false, M('Réalisables ne suffit pas : il faut aussi x_k × y_k = 0 pour tout k (diapo 61). Ici, x_1 × y_1 = 100 × 2 000 = 200 000.')],
        ['Oui : tous les écarts et tous les excès sont positifs', false, M('La condition porte sur les produits x_k × y_k, qui doivent tous être nuls. Ici, x_1 × y_1 = 100 × 2 000 = 200 000 ≠ 0.')]] },
      panneau: () => carnet5(2),
      scene(S, r) {
        produits5(S, [100, 200, 100, 200], [2000, 2000, 6000, 6000], { p: r.repondu ? 4 : 0 });
        info5(S, [['Production (100, 200) et offre (6 000, 6 000), toutes deux réalisables', ENCRE, 15], r.repondu ? ['Aucun produit n\'est nul : ni x ni y n\'est optimale.', ROUGE, 15, 800] : ['Les produits sont-ils tous nuls ?', GRIS, 15]]);
      } },

    { titre: 'Le simplexe dual', source: 'Cours 2 · diapos 62 et 63',
      cours: [
        { texte: 'Diapo 62 : les conditions d\'optimalité du primal sont les conditions de réalisabilité du dual, et inversement. D\'où deux algorithmes.',
          faire: 'Compare les deux simplexes.',
          action: { bascule: ['Simplexe primal', 'Simplexe dual'] },
          apres: ['Le simplexe primal va de solution réalisable en solution réalisable jusqu\'à l\'obtention de l\'optimalité (monde 4).',
            'Le simplexe dual va de solution « optimale » en solution « optimale » jusqu\'à l\'obtention de la réalisabilité.'],
          scene(S, c) {
            let s = boite(16, 12, 868, 96) + T(450, 50, 'Conditions d\'optimalité du primal  ⇔  Conditions de réalisabilité du dual', { a: 'middle' })
              + T(450, 84, 'Conditions de réalisabilité du primal  ⇔  Conditions d\'optimalité du dual', { a: 'middle' }) + boite(16, 120, 868, 290, { fond: '#f7f9fd' });
            if (c.choix != null) {
              const d = c.choix === 1, ls = d ? ['« optimale »', '« optimale »', '« optimale » et réalisable'] : ['réalisable', 'réalisable', 'réalisable et optimale'];
              s += T(450, 160, d ? 'Simplexe dual' : 'Simplexe primal', { t: 18, g: 900, c: ROSE, a: 'middle' });
              [200, 450, 700].forEach((x, i) => {
                if (i) s += D.fleche(x - 222, 230, x - 28, 230, { couleur: GRIS, ep: 2.5 });
                s += `<circle cx="${x}" cy="230" r="18" fill="${i === 2 ? ROSE : '#fff'}" stroke="${ROSE}" stroke-width="3"/>` + T(x, 280, ls[i], { t: 14, a: 'middle', c: i === 2 ? ROSE : ENCRE, g: 800 });
              });
              s += T(450, 340, d ? 'va de solution « optimale » en solution « optimale »' : 'va de solution réalisable en solution réalisable', { a: 'middle', c: GRIS })
                + T(450, 370, d ? 'jusqu\'à l\'obtention de la réalisabilité' : 'jusqu\'à l\'obtention de l\'optimalité', { a: 'middle', c: GRIS });
            } else s += T(450, 260, 'Choisis un des deux algorithmes.', { a: 'middle', c: GRIS });
            S.dessine(`<g>${s}</g>`);
          },
          panneau: c => carnet5(c.fait ? 3 : 2, c.fait) },
        { texte: M('Diapo 63 : à gauche, un dictionnaire du primal, à droite celui du dual. Les coefficients de max z′ sont tous ≤ 0 : le primal vérifie la condition d\'optimalité, et le dual est réalisable (4, 1, 1 ≥ 0). Mais une variable de base du primal est négative.'),
          faire: 'Clique sur la ligne de la variable du primal qui n\'est pas réalisable.',
          action: { clic: 'x4' },
          apres: M('x_4 = −4 < 0 : le primal n\'est pas réalisable, donc la solution duale n\'est pas optimale. Simplexe dual : x_4 <b>sort</b> de la base du primal, et y_4 <b>entre</b> dans celle du dual (son coefficient −4 dans min z′).'),
          scene(S, c) {
            dicos5(S, { lignesP: c.fait ? [1] : [], colY4: c.fait, rouge: c.fait, clic: c.fait ? [] : ['x4'] });
            info5d(S, [['Primal : coefficients de max z′ : −4, −1, −1 ≤ 0 (optimalité)', ENCRE, 15], ['Dual : y<5> = 4, y<2> = 1, y<3> = 1 ≥ 0 (réalisable)', ENCRE, 15],
              c.fait ? ['x<4> = −4 < 0 : x<4> sort  ⇔  y<4> entre dans le dual', ROSE, 16, 900] : ['Quelle variable de base du primal est négative ?', GRIS, 15]]);
          },
          panneau: () => carnet5(3) }],
      texte: M('Retour à la mission : y_4 entre dans le dual. Comme au monde 4, le test du rapport désigne la variable qui sort : chaque ligne du dual limite la hausse de y_4, car ses variables de base doivent rester ≥ 0.'),
      q: { p: 'Quelle variable sort de la base du dual ? (tu peux cliquer sur sa ligne)', o: [
        [M('y_3, donc x_3 entre dans le primal'), true, M('y_5 = 4 − 3y_4 limite y_4 à 4/3 ; y_3 = 1 − y_4 le limite à 1 ; y_2 = 1 + 11y_4 ne fait que croître. Le plus petit rapport est 1 : y_3 sort, et x_3 entre dans le primal (diapo 63). La diapo écrit « +2y_1 » à la fin de la ligne de y_3 ; le calcul donne −1y_1, comme ici. Le test ne change pas, car y_1 = 0.'), 'd3'],
        [M('y_5, donc x_5 entre'), false, M('y_5 = 4 − 3y_4 laisse monter y_4 jusqu\'à 4/3. Mais y_3 = 1 − y_4 l\'arrête plus tôt, à 1 : c\'est y_3 qui sort.'), 'd5'],
        [M('y_2, donc x_2 entre'), false, M('y_2 = 1 + 11y_4 augmente avec y_4 : cette ligne ne limite rien. Le plus petit rapport est celui de y_3 (1, contre 4/3 pour y_5).'), 'd2']] },
      panneau: r => carnet5(r.repondu ? 4 : 3, r.repondu),
      scene(S, r) {
        dicos5(S, { lignesP: [1], colY4: true, rouge: true, lignesD: r.repondu ? [3] : [], rapports: r.repondu, clic: r.repondu ? [] : ['d5', 'd2', 'd3'] });
        info5d(S, r.repondu ? [['rapports : y<5> : 4/3   ;   y<2> : aucun   ;   y<3> : 1/1 = 1', ENCRE, 15], ['y<3> sort du dual  ⇔  x<3> entre dans le primal', ROSE, 16, 900],
          ['La diapo 63 écrit « +2y<1> » dans la ligne de y<3> ; le calcul donne −1y<1>.', GRIS, 14]]
          : [['y<4> entre : jusqu\'où peut-il monter ?', ENCRE, 15], ['Chaque variable de base du dual doit rester ≥ 0.', GRIS, 15]]);
      } },

    { titre: 'Motivation algorithmique', source: 'Cours 2 · diapo 65',
      cours: [
        { texte: 'Diapo 65 : un primal a m = 1 000 contraintes pour n = 100 inconnues. Son dual échange les rôles : 100 contraintes pour 1 000 inconnues. À chaque étape, le simplexe résout un système de la taille du nombre de contraintes.',
          faire: 'Compare les deux versions.',
          action: { bascule: ['Primal', 'Dual'] },
          apres: ['Primal : 1 000 contraintes, donc un système 1 000 × 1 000 à chaque étape.',
            'Dual : 100 contraintes, donc un système 100 × 100 : beaucoup plus rapide. Mieux vaut considérer la version (primale ou duale) qui possède le moins de contraintes.'],
          scene(S, c) {
            const p = c.choix === 0, d = c.choix === 1;
            S.dessine(`<g><rect x="40" y="30" width="300" height="300" fill="${p ? '#ffe4e6' : '#f1f5f9'}" stroke="${p ? ROSE : '#c9d3e6'}" stroke-width="2.5"/>
              <rect x="380" y="300" width="30" height="30" fill="${d ? '#ffe4e6' : '#f1f5f9'}" stroke="${d ? ROSE : '#c9d3e6'}" stroke-width="2.5"/>
              ${T(190, 362, 'Primal : 1 000 × 1 000', { a: 'middle', c: p ? ROSE : GRIS, g: 800 })}${T(395, 362, 'Dual : 100 × 100', { a: 'middle', c: d ? ROSE : GRIS, g: 800 })}
              ${boite(470, 30, 410, 300, { fond: '#f7f9fd' })}</g>`);
            lignes(S, 488, 74, c.choix == null ? [['Choisis une version.', GRIS, 15]]
              : p ? [['Primal', ROSE, 18, 900], ['m = 1 000 contraintes', ENCRE, 15], ['n = 100 inconnues', ENCRE, 15], ['forme standard : 1 000 contraintes', ENCRE, 15], ['à chaque étape : 1 000 × 1 000', ROSE, 16, 900]]
                : [['Dual', ROSE, 18, 900], ['p = 100 contraintes', ENCRE, 15], ['q = 1 000 inconnues', ENCRE, 15], ['forme standard : 100 contraintes', ENCRE, 15], ['à chaque étape : 100 × 100', ROSE, 16, 900]], 40);
          },
          panneau: c => carnet5(c.fait ? 5 : 4, c.fait) }],
      texte: 'Retour à la mission : un programme linéaire a <b>40 contraintes</b> et <b>3 000 inconnues</b> (exemple inventé).',
      q: { p: 'Quelle version vaut-il mieux résoudre avec le simplexe ?', colonne: true, o: [
        ['Le primal : 40 contraintes, un système 40 × 40 à chaque étape', true, 'Son dual aurait 3 000 contraintes (une par inconnue du primal), donc des systèmes 3 000 × 3 000. Mieux vaut la version qui possède le moins de contraintes (diapo 65) : ici, le primal.'],
        ['Le dual, parce qu\'il a moins d\'inconnues', false, 'Le dual a 40 inconnues mais 3 000 contraintes : des systèmes 3 000 × 3 000 à chaque étape. C\'est le nombre de contraintes qui compte (diapo 65).'],
        ['Le dual, toujours', false, 'Non : la diapo 65 dit de prendre la version qui possède le moins de contraintes. Ici le primal en a 40, son dual 3 000.']] },
      panneau: () => carnet5(5),
      scene(S, r) {
        if (r.repondu) S.dessine(`<g><rect x="40" y="30" width="300" height="300" fill="#f1f5f9" stroke="#c9d3e6" stroke-width="2.5"/><rect x="393" y="326" width="4" height="4" fill="${ROSE}"/>
          ${T(190, 362, 'Dual : 3 000 × 3 000', { a: 'middle', c: GRIS, g: 800 })}${T(395, 362, 'Primal : 40 × 40', { a: 'middle', c: ROSE, g: 800 })}</g>`);
        S.dessine(`<g>${boite(470, 30, 410, 300, { fond: '#f7f9fd' })}</g>`);
        lignes(S, 488, 74, [['Primal : 40 contraintes,', ENCRE, 15], ['3 000 inconnues', ENCRE, 15], r.repondu ? ['Dual : 3 000 contraintes,', ENCRE, 15] : ['Dual : ? contraintes', GRIS, 15], r.repondu ? ['40 inconnues', ENCRE, 15] : null,
          r.repondu ? ['→ résoudre le primal', ROSE, 18, 900] : null], 40);
      } },

    { titre: 'Bornes et dualité faible', source: 'Cours 2 · diapos 66 et 67',
      cours: [
        { texte: 'Diapo 66 : toute solution réalisable du fabricant donne une <b>borne inférieure</b> (LB, lower bound) sur le profit maximum : le maximum est au moins aussi grand.',
          faire: 'Clique sur les trois productions réalisables.',
          action: { clic: PROD.map(p => p[0]) },
          apres: 'Trois bornes inférieures : 3 600 000, 4 800 000 et 5 200 000 €. Le profit maximum vaut au moins 5 200 000 €. Mais rien ne dit encore qu\'on ne peut pas faire mieux.',
          scene(S, c) {
            cartes5(S, { prod: c.vus, clic: PROD.map(p => p[0]).filter(k => !c.vus.has(k)) });
            axe5(S, { ...AXE_V, lb: lbDe(c.vus) });
            lignes(S, 34, 322, [['▲ en bleu : une production réalisable donne une borne inférieure (LB)', BLEU, 15, 800],
              c.fait ? ['meilleure LB : 5 200 000 €  ⇒  profit maximum ≥ 5 200 000 €', ENCRE, 15] : null], 32);
          },
          panneau: c => carnet5(c.fait ? 6 : 5, c.fait) },
        { texte: H.def('Dualité faible (diapo 67) :', M('pour toute solution réalisable x du primal et toute solution réalisable y du dual, Σ c_jx_j ≤ Σ b_iy_i.'))
            + 'Chaque offre réalisable du concurrent donne donc une <b>borne supérieure</b> (UB, upper bound) sur le profit maximum.',
          faire: 'Clique sur les trois offres réalisables.',
          action: { clic: OFFR.map(p => p[0]) },
          apres: 'Trois bornes supérieures : 6 000 000, 6 400 000 et 5 200 000 €. Une UB sert à juger la qualité d\'une solution réalisable, voire à prouver son optimalité si LB = UB (diapo 66).',
          scene(S, c) {
            cartes5(S, { prod: TOUS_P, offr: c.vus, clic: OFFR.map(p => p[0]).filter(k => !c.vus.has(k)) });
            axe5(S, { ...AXE_V, lb: lbDe(TOUS_P), ub: ubDe(c.vus) });
            lignes(S, 34, 322, [['▲ en bleu : production réalisable → borne inférieure (LB)', BLEU, 15, 800], ['▼ en rose : offre réalisable → borne supérieure (UB)', ROSE, 15, 800],
              c.fait ? ['toutes les LB ≤ toutes les UB : le profit maximum est entre les deux', ENCRE, 15] : null], 32);
          },
          panneau: c => carnet5(c.fait ? 7 : 6, c.fait) }],
      texte: M('Retour à la mission : le PL d\'entraînement du niveau 4, max z = 3x_1 + 5x_2 sous x_1 + 2x_2 ≤ 8 et 3x_1 + x_2 ≤ 9, a pour dual min 8y_1 + 9y_2 sous y_1 + 3y_2 ≥ 3 et 2y_1 + y_2 ≥ 5. On prend x = (0, 4) et y = (3, 0), toutes deux réalisables.'),
      q: { p: 'Quelle borne inférieure LB donne x, et quelle borne supérieure UB donne y ?', saisie: {
        verifier: NUM.nombres([20, 24], 0, 'LB : la valeur de 3x1 + 5x2 en x ; UB : la valeur de 8y1 + 9y2 en y.'), aide: 'LB ; UB', essai: '20 ; 24',
        ex: 'LB = 3 × 0 + 5 × 4 = 20 et UB = 8 × 3 + 9 × 0 = 24 : le maximum de z est entre 20 et 24.' } },
      panneau: () => carnet5(7),
      scene(S, r) {
        S.dessine(`<g>${boite(16, 18, 868, 104)}${boite(16, 290, 868, 120, { fond: '#f7f9fd' })}</g>`);
        lignes(S, 34, 50, [['x = (0, 4) : 0 + 8 ≤ 8 et 0 + 4 ≤ 9, réalisable', BLEU, 15, 800], ['y = (3, 0) : 3 + 0 ≥ 3 et 6 + 0 ≥ 5, réalisable', ROSE, 15, 800], ['LB = 3x<1> + 5x<2> = ?   ;   UB = 8y<1> + 9y<2> = ?', ENCRE, 15]], 30);
        axe5(S, { ...AXE_EX, lb: r.repondu ? [[20, 'LB = 20']] : [], ub: r.repondu ? [[24, 'UB = 24']] : [], bande: r.repondu ? [20, 24] : null });
        lignes(S, 34, 322, [r.repondu ? ['3 × 0 + 5 × 4 = 20   et   8 × 3 + 9 × 0 = 24', ENCRE, 15] : ['Calcule les deux valeurs.', GRIS, 15], r.repondu ? ['le maximum de z est entre 20 et 24', ROSE, 15, 800] : null], 32);
      } },

    { titre: 'Dualité forte', source: 'Cours 2 · diapos 68 et 69',
      cours: [
        { texte: 'Corollaire (diapo 68) : si x̄ est une solution réalisable du primal et ȳ une solution réalisable du dual telles que Σ c<sub>j</sub>x̄<sub>j</sub> = Σ b<sub>i</sub>ȳ<sub>i</sub>, alors x̄ est optimale pour le primal et ȳ pour le dual.',
          faire: 'Resserre l\'intervalle entre la meilleure LB et la meilleure UB.',
          action: { bouton: 'Comparer' },
          apres: 'La production (200, 200) et l\'offre (4 000, 6 000) donnent toutes deux 5 200 000 € : LB = UB, donc les deux sont optimales, sans lancer le simplexe.',
          async scene(S, c) {
            cartes5(S, { prod: TOUS_P, offr: TOUS_O });
            const lb = lbDe(new Set(['q1', 'q2'])), ub = ubDe(new Set(['o1', 'o2']));
            const fin = () => { axe5(S, { ...AXE_V, lb: [...lb.map(([v]) => [v, '', true]), [5200000, 'LB = 5,2 M€']], ub: [...ub.map(([v]) => [v, '', true]), [5200000, 'UB = 5,2 M€']] });
              lignes(S, 34, 322, [['meilleure LB = meilleure UB = 5 200 000 €', ROSE, 16, 900], ['⇒ (200, 200) optimale pour le primal, (4 000, 6 000) pour le dual', ENCRE, 15]], 32); };
            if (!c.anim) { if (c.fait) return fin(); axe5(S, { ...AXE_V, lb, ub, bande: [4800000, 6000000] }); return lignes(S, 34, 322, [['Sans (200, 200) ni (4 000, 6 000) : profit maximum', ENCRE, 15], ['entre 4 800 000 et 6 000 000 €', ENCRE, 15]], 32); }
            const g = axe5(S, { ...AXE_V, lb, ub, bande: [4800000, 6000000] });
            const X = v => 70 + (v - 3e6) / 4e6 * 780, band = g.querySelector('rect');
            await S.tween(1800, k => { const a = 4800000 + 400000 * k, b = 6000000 - 800000 * k; band.setAttribute('x', X(a)); band.setAttribute('width', Math.max(0, X(b) - X(a))); });
            g.remove(); fin();
          },
          panneau: () => carnet5(7) },
        { texte: 'La diapo 67 donne la dualité faible ; la diapo 69 va plus loin.',
          faire: 'Compare les deux théorèmes.',
          action: { bascule: ['Dualité faible', 'Dualité forte'] },
          apres: [M('Dualité faible (diapo 67) : Σ c_jx_j ≤ Σ b_iy_i pour toutes les solutions réalisables x et y. Les LB restent sous les UB.'),
            M('Dualité forte (diapo 69) : si le primal a une solution optimale x*, alors le dual a une solution optimale y* telle que Σ c_jx_j* = Σ b_iy_i*. Les deux optimums se rejoignent : 5 200 000 € pour les voitures.')],
          scene(S, c) {
            cartes5(S, { prod: TOUS_P, offr: TOUS_O });
            if (c.choix === 1) axe5(S, { ...AXE_V, lb: [[5200000, 'z* = 5,2 M€']], ub: [[5200000, 'p* = 5,2 M€']] });
            else axe5(S, { ...AXE_V, lb: lbDe(TOUS_P), ub: ubDe(TOUS_O) });
            lignes(S, 34, 322, c.choix == null ? [['Choisis un théorème.', GRIS, 15]]
              : c.choix === 0 ? [['Dualité faible : Σ c<j>x<j> ≤ Σ b<i>y<i>', ROSE, 16, 900], ['pour tout x réalisable du primal et tout y réalisable du dual', ENCRE, 15]]
                : [['Dualité forte : Σ c<j>x<j>* = Σ b<i>y<i>*', ROSE, 16, 900], ['si le primal a une solution optimale x*, le dual en a une, y*', ENCRE, 15]], 32);
          },
          panneau: c => carnet5(c.fait ? 8 : 7, c.fait) }],
      texte: 'Retour à la mission : PL d\'entraînement du niveau 4. x = (2, 3) est réalisable et donne z = 3 × 2 + 5 × 3 = 21 ; y = (2,4 ; 0,2) est réalisable et donne 8 × 2,4 + 9 × 0,2 = 21.',
      q: { p: 'Que peut-on conclure ?', colonne: true, o: [
        ['x et y sont optimales, et le maximum de z vaut 21', true, 'Corollaire de la diapo 68 : x et y sont réalisables et Σ c<sub>j</sub>x<sub>j</sub> = Σ b<sub>i</sub>y<sub>i</sub> = 21. Donc x est optimale pour le primal et y pour le dual : LB = UB = 21.'],
        ['Rien : il faut d\'abord lancer le simplexe', false, 'Pas besoin : une solution réalisable du primal et une du dual de même valeur donnent LB = UB, et les deux sont optimales (diapo 68).'],
        ['x est optimale, mais on ne sait rien de y', false, 'Le corollaire de la diapo 68 conclut pour les deux : x est optimale pour le primal et y pour le dual.']] },
      panneau: () => carnet5(8),
      scene(S, r) {
        S.dessine(`<g>${boite(16, 18, 868, 104)}${boite(16, 290, 868, 120, { fond: '#f7f9fd' })}</g>`);
        lignes(S, 34, 50, [['x = (2, 3) : 2 + 6 ≤ 8 et 6 + 3 ≤ 9, réalisable ; z = 21', BLEU, 15, 800], ['y = (2,4 ; 0,2) : 2,4 + 0,6 ≥ 3 et 4,8 + 0,2 ≥ 5, réalisable ; valeur 21', ROSE, 15, 800], ['Avant : LB = 20 avec (0, 4), UB = 24 avec (3, 0).', GRIS, 14]], 30);
        axe5(S, { ...AXE_EX, lb: [[20, '', true], [21, 'LB = 21']], ub: [[24, '', true], [21, 'UB = 21']] });
        lignes(S, 34, 322, r.repondu ? [['LB = UB = 21', ROSE, 16, 900], ['⇒ x optimale pour le primal, y optimale pour le dual', ENCRE, 15]] : [['LB = 21, UB = 21 : que conclure ?', GRIS, 15]], 32);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais pourquoi le fabricant et le concurrent trouvent la même valeur.'
        + H.cle(M('chaque variable du primal a sa partenaire dans le dual (x_k ↔ y_k : variable ↔ excès, écart ↔ variable duale). <b>Complémentarité</b> : x et y réalisables sont optimales si et seulement si x_k × y_k = 0 pour tout k. '
          + 'Le <b>simplexe dual</b> va de solution « optimale » en solution « optimale » jusqu\'à la réalisabilité. On résout la version qui possède le moins de contraintes. '
          + '<b>Dualité faible</b> : Σ c_jx_j ≤ Σ b_iy_i ; une solution réalisable donne une borne inférieure (LB), une solution duale réalisable une borne supérieure (UB) ; si LB = UB, les deux sont optimales. '
          + '<b>Dualité forte</b> : si le primal a une solution optimale, le dual aussi, avec la même valeur.')),
      panneau: () => carnet5(8),
      scene(S) {
        cartes5(S, { prod: TOUS_P, offr: TOUS_O });
        axe5(S, { ...AXE_V, lb: [...lbDe(new Set(['q1', 'q2'])).map(([v]) => [v, '', true]), [5200000, 'z* = 5,2 M€']], ub: [...ubDe(new Set(['o1', 'o2'])).map(([v]) => [v, '', true]), [5200000, 'p* = 5,2 M€']] });
        lignes(S, 34, 322, [['Dualité faible : toutes les LB ≤ toutes les UB', ENCRE, 15], ['Dualité forte : z* = p* = 5 200 000 €', ROSE, 16, 900]], 32);
      } }
  ]
});
})();
