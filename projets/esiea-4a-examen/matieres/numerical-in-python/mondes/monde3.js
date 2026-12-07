/* Monde 3 · Résolution graphique — niveaux 1, 3, 4, 5 et 6. Le niveau 2 (le modèle de la matière) est dans monde3-modele.js.
   Source : Cours 1 (PDF « Numerical in Python - Course 1 - FR »), une diapo = une page du PDF.
     m3-n1 : diapos 50 à 55 (représentation graphique des yaourts, terminologie), diapos 37 à 39 et 48 (yaourts, voitures).
     m3-n3 : diapos 57 à 60 (quatre possibilités, sur l'exemple min/max x + 2y, x ≤ 5, x + y ≥ 3).
     m3-n4 : diapos 61 à 63 (proposition, corollaire, polyèdre convexe, convexité, point extrême, théorèmes, rappel).
     m3-n5 : diapos 65 à 72 (forme standard, recherche gloutonne et C(n, m), algorithme géométrique, bilan).
     m3-n6 : diapos 73 à 82 (NumPy, ndarray, différences avec les listes, c = a * b, Matplotlib, pyplot, Seaborn, pandas, Anaconda).
   Chiffres vérifiés en Python (numpy, scipy.optimize.linprog) :
     m3-n1 : (100,100) → 300 ≤ 800 ; (350,300) → 1000 > 800 ; (200,260) → lait 720 > 700 ; (20,320) → seul le sucre est violé ;
       (200,100) réalisable ; (380,120) → fraises 880 > 800 ; (100,300) → lait 700, sucre 300 (frontière) ; (250,250) → lait 750 > 700 ;
       lait coupe l'axe x_B en 350 ; voitures : (250,100) → 350 ≤ 400 et 600 ≤ 600, coin (200,200).
     m3-n3 (linprog) : min x + 2y = 3 en (3,0) ; max x + 2y non borné ; + x + y ≤ −1 : impossible ; max x = 5 en (5, y) ;
       min 2x + y = 3 en (0,3) ; avec y ≤ 4 : max x + 2y = 13 en (5,4) ; + x + y ≤ 2 : impossible, + y ≤ 1 ou x ≥ 4 : réalisable ;
       min x + y = 3 sur le segment (0,3)–(3,0) ; max x − y = 5 en (5,0) seulement.
     m3-n4 : ½(300,200) + ½(100,300) = (200,250) ; λ = ½ entre (40,260) et (360,60) → (200,160) ; profits 1900, 2050, 2200 ;
       (350,100) = milieu de (400,0) et (300,200) ; (200,100) = 0,375·(0,0) + 0,125·(400,0) + 0,5·(300,200) ;
       (175,175) = 0,25·(0,0) + 0,5·(300,200) + 0,25·(100,300) ; max 3x_A + x_B = 1200 en (400,0) (sommets 0, 1200, 1100, 600, 300).
     m3-n5 : s₁ en (100,100), (300,200), (380,120) : 500, 0, −80 ; s₂ en (400,0) : 300 ; s aux sommets (400,0) (0,300,300),
       (300,200) (0,0,100), (100,300) (300,0,0) ; (200,250) : s = (150, 0, 50) ; C(4,2) = 6 ; C(6,3) = 20 ;
       C(50,25) = 126 410 606 437 752 ≈ 1,26·10¹⁴ ; C(60,25) = 51 915 437 974 328 292 ≈ 5,19·10¹⁶ ; chemin 0 → 1600 → 2200.
     m3-n6 : [1, 2, 3] et [4, 5, 6] : la boucle et a * b donnent 4, 10, 18 (repr NumPy « array([ 4, 10, 18]) »).
   Erreurs et imprécisions des diapos, signalées dans les étapes concernées :
     diapo 70 : la droite qui passe par (400, 0) est étiquetée « 4x_A + 5x_B = 2000 » ; en ce point z = 1600.
     diapo 67 : « 10¹⁴ solutions (4 ans) » correspond à 10⁶ solutions par seconde ; à cette vitesse, 5·10¹⁶ solutions
       demanderaient environ 1 600 ans, pas 98 : les deux durées ne sont pas calculées à la même vitesse.
     diapo 63 : la définition du point extrême écrit « x = λx₁ + (1 − λ)x₂ » : il faut lire x₀, avec x₁ ≠ x₂ et λ strictement entre 0 et 1.
   Exemples d'entraînement inventés (le cours montre la règle sur un cas, la question l'applique à un autre) :
     m3-n1 : points (100,100), (350,300), (200,260), (20,320), (200,100), (380,120), (250,250) ; voitures (250,100).
     m3-n3 : min 2x + y ; ajout de y ≤ 4 ; ajouts x + y ≤ 2, y ≤ 1, x ≥ 4 ; min x + y ; max x − y (même région que la diapo 57).
     m3-n4 : points x = (40,260), y = (360,60) ; λ = ½ entre (300,200) et (100,300) ; points (150,100), (200,250), (350,100),
       (200,100), (175,175) ; « le sucre seul » (x_B ≤ 300, x_A, x_B ≥ 0) comme polyèdre non borné ; objectif 3x_A + x_B ; n = 3.
     m3-n5 : s₁ en (100,100), (300,200), (380,120) ; s₂ en (400,0) ; n = 4, m = 2 et n = 6, m = 3 ; départ par l'axe x_B ;
       point (200,250) ; l'algorithme sur max x + 2y (diapo 58) et sur max x (diapo 60).
     m3-n6 : a = [1, 2, 3], b = [4, 5, 6] ; la matrice A et les stocks b des voitures (diapo 48) dans un ndarray ;
       un 4e stock ; la boucle d = [] … x[i]*y[i].
   « variables d'écart » : nom donné aux s_j par le Cours 2 (diapo 14), cité comme tel. */
(() => {
const { D, H } = JEU;
const BLEU = '#2563eb', ORANGE = '#f59e0b', BRUN = '#b45309', VERT = '#16a34a', ROUGE = '#b42318', ENCRE = '#1b2440', GRIS = '#55607a',
  VIOLET = '#7c3aed', CYAN = '#0e7490', ROSE = '#fecaca', PALE = '#94a3b8';

JEU.css(`
.m3-bin{display:inline-flex;flex-direction:column;vertical-align:middle;line-height:1.05;font-size:.8em;text-align:center;margin:0 1px}
`);

/* ---------------- aides communes ---------------- */
/* zone d'information : lignes [texte, couleur, taille, graisse] */
const info = (S, lignes, o = {}) => S.dessine(`<g>${lignes.map((l, i) => NUM.t(o.x ?? 500, (o.y ?? 230) + i * (o.pas ?? 26), l[0],
  `font-size="${l[2] || 16}" font-weight="${l[3] || 700}" fill="${l[1] || ENCRE}" text-anchor="start"`)).join('')}</g>`);
/* les deux cadres de droite (programme en haut, information en bas), comme dans le modèle, et les dégradés des régions non bornées */
const DEFS = `<defs><linearGradient id="m3-fondu" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#86efac"/><stop offset=".72" stop-color="#bbf7d0"/><stop offset="1" stop-color="#bbf7d0" stop-opacity=".05"/></linearGradient>`
  + `<linearGradient id="m3-fonduD" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#86efac"/><stop offset=".72" stop-color="#bbf7d0"/><stop offset="1" stop-color="#bbf7d0" stop-opacity=".05"/></linearGradient></defs>`;
function cadres(S) {
  S.ajoute(S.fond.objets, `<g>${DEFS}<rect x="480" y="20" width="400" height="166" rx="16" fill="#fff" stroke="#d6deee" stroke-width="2"/>`
    + `<rect x="480" y="198" width="400" height="172" rx="16" fill="#f7f9fd" stroke="#d6deee" stroke-width="2"/></g>`);
}
/* le programme linéaire, dans le cadre du haut : lignes { g (max, s. c.), t, c (couleur), op, k (clé cliquable), fond } */
function prog(S, titre, lignes) {
  return S.dessine(`<g>${NUM.t(500, 44, titre, `font-size="14" font-weight="800" fill="${GRIS}" text-anchor="start"`)}${lignes.map((l, i) => {
    const y = 72 + i * 24;
    return `<g opacity="${l.op ?? 1}" ${l.k ? `data-k="${l.k}"` : ''}>`
      + (l.k || l.fond ? `<rect class="cadre" x="490" y="${y - 17}" width="380" height="23" rx="8" fill="${l.fond || '#fff'}" stroke="${l.k ? '#c9d3e6' : 'none'}" stroke-width="1.5"/>` : '')
      + NUM.t(530, y, l.g || '', `font-size="15" font-weight="800" fill="${ENCRE}" text-anchor="end"`)
      + `<rect x="542" y="${y - 11}" width="14" height="5" rx="2" fill="${l.c}"/>`
      + NUM.t(566, y, l.t, `font-size="15" font-weight="700" fill="${ENCRE}" text-anchor="start" ${D.MONO}`) + '</g>';
  }).join('')}</g>`);
}
/* rose partout dans la fenêtre du repère, sauf dans le polygone pts (côtés interdits, comme sur les figures du prof) */
function horsRegion(P, pts, o = {}) {
  const cadre = `M${P.x} ${P.y}H${P.x + P.w}V${P.y + P.h}H${P.x}Z`;
  const trou = pts.length > 2 ? pts.map((p, i) => `${i ? 'L' : 'M'}${P.X(p[0]).toFixed(1)} ${P.Y(p[1]).toFixed(1)}`).join('') + 'Z' : '';
  return `<path d="${cadre}${trou}" fill-rule="evenodd" fill="${o.fond || ROSE}" opacity="${o.opacite ?? .6}"/>`;
}
/* droite cliquable : un trait large invisible pour viser facilement */
function droiteK(P, a, b, c, o) {
  const d = P.droiteD(a, b, c);
  return `<g data-k="${o.k}"><path d="${d}" stroke="transparent" stroke-width="22" fill="none"/><path class="cadre" d="${d}" stroke="${o.couleur}" stroke-width="${o.ep || 3}" fill="none" stroke-linecap="round"/></g>`;
}
/* droite a·x + b·y = z en pointillés, avec son étiquette posée en x0 (ou en y0 si la droite est verticale) */
function zLigne(S, P, a, b, z, o = {}) {
  const coul = o.couleur || ROUGE;
  let s = P.droite(a, b, z, { couleur: coul, pointille: !o.plein, ep: o.pale ? 2 : (o.ep || 3) });
  if (!o.pale && o.label !== false) {
    let lx, ly;
    if (Math.abs(b) > 1e-9) { lx = o.x0 ?? -1; ly = (z - a * lx) / b; } else { ly = o.y0 ?? 7.5; lx = z / a; }
    s += NUM.etiquette(P.X(lx) + (Math.abs(b) > 1e-9 ? 0 : 36), P.Y(ly), o.texte || `z = ${NUM.n(z)}`, coul, { taille: 13 });
  }
  return S.dessine(`<g opacity="${o.pale ? .35 : 1}">${s}</g>`);
}
/* le morceau de la droite a·x + b·y = z dans le polygone pts (trait épais, ou point) */
function morceau(P, pts, a, b, z, coul = ROUGE) {
  const c = P.corde(pts, a, b, z); if (!c) return '';
  return Math.hypot(c[0][0] - c[1][0], c[0][1] - c[1][1]) > (P.xmax - P.xmin) / 300
    ? P.seg(c[0][0], c[0][1], c[1][0], c[1][1], { couleur: coul, ep: 7 }) : P.point(c[0][0], c[0][1], { r: 6, fond: coul, couleur: coul });
}
const gris = t => `<span style="color:#9aa6bd">${t}</span>`;

/* ---------------- les yaourts (diapos 37 à 39, 51 à 56) ---------------- */
const PLANY = { x: 80, y: 20, w: 350, h: 350, xmin: -30, xmax: 450, ymin: -30, ymax: 450, gradX: [0, 100, 200, 300, 400], gradY: [0, 100, 200, 300, 400] };
const PY = NUM.plan({ ...PLANY, titreX: 'x<A>', titreY: 'x<B>' });
const CY = [{ k: 'fraises', a: 2, b: 1, c: 800, coul: BLEU, t: '2x<A> + x<B> ≤ 800' },
  { k: 'lait', a: 1, b: 2, c: 700, coul: ORANGE, t: 'x<A> + 2x<B> ≤ 700' },
  { k: 'sucre', a: 0, b: 1, c: 300, coul: VERT, t: 'x<B> ≤ 300' }];
const POS = [[-1, 0, 0], [0, -1, 0]];
const REGY = PY.region([...CY.map(c => [c.a, c.b, c.c]), ...POS]);
const COINS = [{ k: 'c0', p: [0, 0], dx: 30, dy: -12 }, { k: 'c1', p: [400, 0], dx: 34, dy: -12 }, { k: 'c2', p: [300, 200], dx: 46, dy: -8 },
  { k: 'c3', p: [100, 300], dx: 22, dy: -16 }, { k: 'c4', p: [0, 300], dx: 32, dy: 20 }];
const zY = (a, b) => 4 * a + 5 * b;
const TITRE_Y = 'Les yaourts (Cours 1, diapos 37 à 39)';
/* lignes du programme des yaourts ; op(i) : opacité de la contrainte i (0 à 3, 3 = positivité) ; o.k : clés cliquables ; o.fond(i) */
const lignesY = (op = () => 1, o = {}) => [{ g: 'max', t: '4x<A> + 5x<B>', c: ROUGE },
  ...CY.map((c, i) => ({ g: i ? '' : 's. c.', t: c.t, c: c.coul, op: op(i), k: o.k?.[i], fond: o.fond?.(i) })),
  { g: '', t: 'x<A>, x<B> ≥ 0', c: GRIS, op: op(3), k: o.k?.[3], fond: o.fond?.(3) }];
/* repère des yaourts : région verte (o.region), droites (o.lignes), programme (o.prog) */
function fondY(S, o = {}) {
  let s = PY.svg;
  if (o.region !== false) s += PY.poly(REGY, { fond: '#bbf7d0', couleur: VERT, opacite: o.pale ? .4 : .75 });
  if (o.lignes !== false) CY.forEach(c => { s += PY.droite(c.a, c.b, c.c, { couleur: c.coul, ep: 2 }); });
  S.dessine(`<g>${s}</g>`);
  if (o.prog !== false) prog(S, TITRE_Y, lignesY());
}
const sym = (v, b) => v <= b ? '≤' : '>';
/* les trois stocks testés en un point */
function testY(a, b) {
  const f = 2 * a + b, l = a + 2 * b;
  return { ok: f <= 800 && l <= 700 && b <= 300 && a >= 0 && b >= 0, lignes: [
    [`fraises : 2 × ${a} + ${b} = ${f} ${sym(f, 800)} 800 ${f <= 800 ? '✓' : '✗'}`, BLEU, 15],
    [`lait : ${a} + 2 × ${b} = ${l} ${sym(l, 700)} 700 ${l <= 700 ? '✓' : '✗'}`, BRUN, 15],
    [`sucre : ${b} ${sym(b, 300)} 300 ${b <= 300 ? '✓' : '✗'}`, VERT, 15]] };
}
const coinY = (S, k, o = {}) => { const C = COINS.find(c => c.k === k); return S.dessine(PY.point(C.p[0], C.p[1], { r: 7, ...o })); };
const nomCoin = C => `(${C.p[0]}, ${C.p[1]})`;

/* ---------------- l'exemple des diapos 57 à 60 ---------------- */
const Q = NUM.plan({ x: 80, y: 20, w: 350, h: 350, xmin: -2, xmax: 8, ymin: -2, ymax: 8, gradX: [0, 1, 2, 3, 4, 5, 6, 7], gradY: [0, 1, 2, 3, 4, 5, 6, 7], titreX: 'x', titreY: 'y' });
const REG57 = Q.region([[1, 0, 5], [-1, -1, -3], [-1, 0, 0], [0, -1, 0]]);
/* la région de la diapo 57 : elle monte sans fin (dégradé et flèches vertes) */
function dessin57(S, o = {}) {
  let s = Q.svg + `<g opacity="${o.pale ? .4 : 1}">${Q.poly(REG57, { fond: 'url(#m3-fondu)', opacite: 1, ep: 0 })}`
    + `<path d="M${Q.X(0)} ${Q.Y(8)}V${Q.Y(3)}L${Q.X(3)} ${Q.Y(0)}H${Q.X(5)}V${Q.Y(8)}" fill="none" stroke="${VERT}" stroke-width="2.5"/>`
    + (o.pale ? '' : [1.2, 3.8].map(u => D.fleche(Q.X(u), Q.Y(5.6), Q.X(u), Q.Y(6.9), { couleur: VERT, ep: 3 })).join('')) + '</g>';
  s += Q.droite(1, 0, 5, { couleur: BLEU, ep: 2.5 }) + Q.droite(1, 1, 3, { couleur: ORANGE, ep: 2.5 });
  return S.dessine(`<g>${s}</g>`);
}
const COINS57 = [{ k: 'k03', p: [0, 3], l: '(0, 3)', dx: 30, dy: -10 }, { k: 'k30', p: [3, 0], l: '(3, 0)', dx: -26, dy: 22 }, { k: 'k50', p: [5, 0], l: '(5, 0)', dx: 28, dy: 22 }];
function coins57(S, o = {}) {
  COINS57.forEach(C => S.dessine(Q.point(C.p[0], C.p[1], { k: o.clic ? C.k : null, r: o.clic ? 8 : 6, fond: (o.rouge || []).includes(C.k) ? ROUGE : '#fff',
    label: o.labels === false ? '' : C.l, dx: C.dx, dy: C.dy })));
}
const TITRE_57 = 'L\'exemple du cours (diapos 57 à 60)';
const lignes57 = (obj, extra) => [{ g: obj[0], t: obj[1], c: ROUGE }, { g: 's. c.', t: 'x ≤ 5', c: BLEU }, { t: 'x + y ≥ 3', c: ORANGE },
  ...(extra ? [{ t: extra, c: VIOLET }] : []), { t: 'x, y ≥ 0', c: GRIS }];
/* le bord x = 5 tout entier, en rouge épais, avec sa flèche vers le haut */
const BORD5 = `${Q.seg(5, 0, 5, 7.3, { couleur: ROUGE, ep: 7 })}${D.fleche(Q.X(5), Q.Y(7), Q.X(5), Q.Y(7.9), { couleur: ROUGE, ep: 4 })}`;
const bord5 = S => S.dessine(`<g>${BORD5}</g>`);
/* étiquette d'une droite verticale x = z : à droite de la droite, en haut */
const etiqV = (P, z, texte) => NUM.etiquette(P.X(z) + 36, P.Y(7.5), texte, ROUGE, { taille: 13 });

/* ========================================================================================= m3-n1 · La région réalisable */
{
const P = PY;
const cs1 = n => [...CY.slice(0, Math.min(n, 3)).map(c => [c.a, c.b, c.c]), ...(n >= 4 ? POS : [])];
/* le repère et les n premières contraintes (n = 4 : avec x_A, x_B ≥ 0) ; o.rose : côtés interdits ; o.vert : région ; o.clic : droites cliquables */
function plan1(S, n, o = {}) {
  let s = P.svg;
  if (n && o.rose !== false) s += horsRegion(P, P.region(cs1(n)));
  if (o.vert) s += P.poly(P.region(cs1(n)), { fond: '#bbf7d0', couleur: VERT, opacite: .8 });
  CY.slice(0, Math.min(n, 3)).forEach(c => { s += o.clic ? droiteK(P, c.a, c.b, c.c, { k: c.k, couleur: c.coul }) : P.droite(c.a, c.b, c.c, { couleur: c.coul, ep: 2.5 }); });
  return S.dessine(`<g>${s}</g>`);
}
const progY = (S, n = 4) => prog(S, TITRE_Y, lignesY(i => i < n ? 1 : .3));
const pt = (S, a, b, o) => S.dessine(P.point(a, b, o));

/* les voitures (diapo 48) : x grosses, y petites */
const PV = NUM.plan({ ...PLANY, titreX: 'x', titreY: 'y' });
const CV = [{ a: 1, b: 1, c: 400, coul: VIOLET }, { a: 2, b: 1, c: 600, coul: CYAN }];
function voitures(k) {   // k : 0 rien, 1 caoutchouc, 2 + acier, 3 + région verte
  const cs = [...CV.slice(0, Math.min(k, 2)).map(c => [c.a, c.b, c.c]), ...POS];
  let s = PV.svg;
  if (k >= 1) s += horsRegion(PV, PV.region(cs));
  if (k >= 3) s += PV.poly(PV.region(cs), { fond: '#bbf7d0', couleur: VERT, opacite: .8 });
  CV.slice(0, Math.min(k, 2)).forEach(c => { s += PV.droite(c.a, c.b, c.c, { couleur: c.coul, ep: 2.5 }); });
  return s;
}
const progV = (S, k = 2) => prog(S, 'Les voitures (Cours 1, diapo 48)', [{ g: 'max', t: '16 000x + 10 000y', c: ROUGE },
  { g: 's. c.', t: 'x + y ≤ 400', c: VIOLET, op: k >= 1 ? 1 : .3 }, { t: '2x + y ≤ 600', c: CYAN, op: k >= 2 ? 1 : .3 }, { t: 'x, y ≥ 0', c: GRIS }]);

/* le carnet */
function carnet(o = {}) {
  let a = H.champ('Variables', 'x<sub>A</sub>, x<sub>B</sub> (kg)');
  if (o.d >= 1) a += H.champ('Fraises', '2x<sub>A</sub> + x<sub>B</sub> = 800', o.nouv === 'd1' ? 'new' : '');
  if (o.d >= 2) a += H.champ('Lait', 'x<sub>A</sub> + 2x<sub>B</sub> = 700', o.nouv === 'd2' ? 'new' : '');
  let b = '';
  if (o.tests) b += H.table(['Point', 'Fraises', ''], o.tests);
  if (o.cote) b += H.champ('Une contrainte ≤', 'un côté permis, un interdit', o.nouv === 'cote' ? 'new' : '');
  if (o.inter) b += H.champ('Toutes les contraintes', 'leur partie commune', o.nouv === 'inter' ? 'new' : '');
  let c = '';
  if (o.voc) c += H.champ('Solution', 'valeurs de x<sub>A</sub>, x<sub>B</sub>') + H.champ('Solution réalisable', 'satisfait chaque contrainte')
    + H.champ('Région réalisable', 'les solutions réalisables', o.nouv === 'voc' ? 'new' : '');
  if (o.voit) c += H.champ('Voitures', '4 côtés, coin (200, 200)', o.nouv === 'voit' ? 'new' : '');
  return H.env('data', 'Les frontières', 'une droite par contrainte', a) + (b ? H.env('paquet', 'Les côtés', 'diapos 52 à 54', b) : '')
    + (c ? H.env('trame', 'Le vocabulaire', 'diapo 55', c) : '') + (o.vide ? H.vide(o.vide) : '');
}
const TESTS = [['(100, 100)', '300 ≤ 800', '✓'], ['(350, 300)', '1000 > 800', '✗']];
const INFO4 = [
  [['Fraises : 2x<A> + x<B> ≤ 800', BLEU, 17, 800], ['interdit : au-dessus de la droite bleue', GRIS, 15]],
  [['+ lait : x<A> + 2x<B> ≤ 700', BRUN, 17, 800], ['interdit : au-dessus de la droite orange', GRIS, 15]],
  [['+ sucre : x<B> ≤ 300', VERT, 17, 800], ['interdit : au-dessus de la droite verte', GRIS, 15]],
  [['+ x<A> ≥ 0 et x<B> ≥ 0', GRIS, 17, 800], ['interdit : à gauche et sous les axes', GRIS, 15], ['reste en blanc : une zone à 5 côtés', ENCRE, 16, 800]]];
const SOLS = [{ k: 's1', p: [200, 100], dx: 0, dy: -16 }, { k: 's2', p: [380, 120], dx: 0, dy: -16 }, { k: 's3', p: [100, 300], dx: 0, dy: -16 }];

JEU.niveau('m3-n1', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'Le repère x_A, x_B des yaourts : on pose les contraintes une à une, leurs côtés interdits en rose, et la région réalisable apparaît',
  astuce: 'Lis « Le cours » et fais ce qu\'il demande sur la figure. Le carnet, à droite, garde ce que tu as trouvé. Flèches ← → pour avancer ou reculer.',
  init: cadres,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Retour au fabricant de yaourts du monde 2 : deux variables, x<sub>A</sub> et x<sub>B</sub>, les kg de yaourts A et B produits.
        Avec <b>deux variables</b>, on peut résoudre un programme linéaire <b>graphiquement</b>, dans un repère : cela aide à comprendre la structure
        du problème (diapo 50). Plusieurs algorithmes existent, dont le simplexe, au prochain cours.
        <p><b>Ta mission :</b> dessiner dans le repère (x<sub>A</sub>, x<sub>B</sub>) toutes les productions qui respectent les stocks
        de fraises, de lait et de sucre.</p>`,
      panneau: () => carnet({ vide: 'Le carnet se remplira au fil des étapes.' }),
      async scene(S, r) {
        plan1(S, 0); progY(S);
        const g = info(S, [['Stocks : 800 kg de fraises,', GRIS, 15], ['700 kg de lait, 300 kg de sucre.', GRIS, 15],
          ['Quelles productions (x<A>, x<B>)', ENCRE, 17, 800], ['respectent les trois stocks ?', ENCRE, 17, 800]], { pas: 30 });
        if (r.anim) await S.apparait(g, 600);
      } },

    { titre: 'Une droite par contrainte', source: 'Cours 1 · diapo 52',
      cours: [
        { texte: `Première contrainte, les fraises : <b>2x<sub>A</sub> + x<sub>B</sub> ≤ 800</b>. Les productions qui utilisent <b>exactement</b>
            les 800 kg vérifient ${NUM.f('2x<sub>A</sub> + x<sub>B</sub> = 800')}Ces points forment une <b>droite</b> : la frontière de la contrainte,
            en bleu sur la figure du prof. Deux de ses points sont marqués.`,
          faire: 'Clique sur les deux points marqués.',
          action: { clic: ['f1', 'f2'] },
          apres: `Les deux points vérifient l'égalité : la droite bleue passe par eux. Pour trouver où une droite coupe un axe, on annule l'autre
            variable : x<sub>B</sub> = 0 donne 2x<sub>A</sub> = 800, donc x<sub>A</sub> = 400.`,
          scene(S, c) {
            plan1(S, 0); progY(S, 1);
            if (c.fait) S.dessine(P.droite(2, 1, 800, { couleur: BLEU }));
            [['f1', 400, 0, '(400, 0)', -42, -12], ['f2', 200, 400, '(200, 400)', 46, 5]].forEach(([k, a, b, l, dx, dy]) =>
              pt(S, a, b, { k, r: 8, fond: c.vus.has(k) ? BLEU : '#fff', couleur: c.vus.has(k) ? BLEU : ENCRE, label: l, dx, dy }));
            info(S, c.dernier === 'f1' ? [['Sur l\'axe x<A>, x<B> = 0 :', GRIS, 15], ['2x<A> = 800 ⇒ x<A> = 400', BLEU, 18, 800], ['2 × 400 + 0 = 800 ✓', ENCRE, 16]]
              : c.dernier === 'f2' ? [['Point (200, 400)', GRIS, 15], ['2 × 200 + 400 = 800 ✓', BLEU, 18, 800]]
              : [['Clique sur un point marqué.', GRIS, 15]], { pas: 32 });
          },
          panneau: c => carnet({ d: c.fait ? 1 : 0, nouv: 'd1' }) }],
      texte: 'Retour à la mission. Deuxième contrainte, le lait : <b>x<sub>A</sub> + 2x<sub>B</sub> ≤ 700</b>.',
      q: { p: 'Sa droite x<sub>A</sub> + 2x<sub>B</sub> = 700 coupe l\'axe vertical (où x<sub>A</sub> = 0) en un point. Combien vaut x<sub>B</sub> en ce point ?',
        saisie: { verifier: NUM.nombre(350, 0, 'Sur l\'axe vertical, x_A = 0 : il reste 2x_B = 700.'), essai: '350', aide: 'x_B = ?',
          ex: 'x<sub>A</sub> = 0 donne 2x<sub>B</sub> = 700, donc x<sub>B</sub> = 350 : la droite orange passe par (0, 350). Elle passe aussi par (300, 200), car 300 + 2 × 200 = 700.' } },
      panneau: r => carnet({ d: r.repondu ? 2 : 1, nouv: 'd2' }),
      scene(S, r) {
        plan1(S, 1, { rose: false }); progY(S, 2);
        if (r.repondu) { S.dessine(P.droite(1, 2, 700, { couleur: ORANGE })); pt(S, 0, 350, { r: 8, fond: ORANGE, label: '(0, 350)', dx: 42, dy: -6 }); }
        info(S, [['Lait : x<A> + 2x<B> = 700', BRUN, 17, 800], ['Sur l\'axe vertical, x<A> = 0 :', GRIS, 15],
          [r.repondu ? '2x<B> = 700 ⇒ x<B> = 350' : '2x<B> = 700 ⇒ x<B> = ?', ENCRE, 18, 800]], { pas: 32 });
      } },

    { titre: 'Le côté permis', source: 'Cours 1 · diapo 52',
      cours: [
        { texte: `La droite des fraises coupe le plan en <b>deux côtés</b> (deux demi-plans). D'un côté, les productions respectent
            2x<sub>A</sub> + x<sub>B</sub> ≤ 800 ; de l'autre, non. Pour savoir lequel, on <b>teste un point</b> : on remplace x<sub>A</sub>
            et x<sub>B</sub> par ses coordonnées.`,
          faire: 'Teste les deux points : clique sur chacun.',
          action: { clic: ['t1', 't2'] },
          apres: `(100, 100) respecte la contrainte, (350, 300) non. Tout le côté de (100, 100) est <b>permis</b> ; l'autre côté est <b>interdit</b> :
            il est en <b>rose</b>, comme sur la figure du prof.`,
          scene(S, c) {
            plan1(S, 1, { rose: c.fait }); progY(S, 1);
            pt(S, 100, 100, { k: 't1', r: 8, fond: c.vus.has('t1') ? VERT : '#fff', label: '(100, 100)', dy: -16 });
            pt(S, 350, 300, { k: 't2', r: 8, fond: c.vus.has('t2') ? ROUGE : '#fff', label: '(350, 300)', dy: -16 });
            info(S, c.dernier === 't1' ? [['Point (100, 100)', GRIS, 15], ['2 × 100 + 100 = 300 ≤ 800', VERT, 18, 800], ['la contrainte est respectée ✓', VERT, 15]]
              : c.dernier === 't2' ? [['Point (350, 300)', GRIS, 15], ['2 × 350 + 300 = 1000 > 800', ROUGE, 18, 800], ['la contrainte est violée ✗', ROUGE, 15]]
              : [['Clique sur un point.', GRIS, 15]], { pas: 32 });
          },
          panneau: c => carnet({ d: 2, tests: TESTS.filter((_, i) => c.vus.has('t' + (i + 1))), cote: c.fait, nouv: 'cote' }) }],
      texte: 'Retour à la mission. Le lait, <b>x<sub>A</sub> + 2x<sub>B</sub> ≤ 700</b>, et la production <b>(200, 260)</b>.',
      q: { p: 'Cette production respecte-t-elle la contrainte du lait ?', colonne: true, o: [
        ['Non : 200 + 2 × 260 = 720 > 700, elle est du côté interdit', true, 'On remplace : 200 + 2 × 260 = 720, plus que les 700 kg de lait. Le point est du côté rose de la droite orange, tout près d\'elle.'],
        ['Oui : 200 + 260 = 460 ≤ 700', false, 'Le coefficient de x<sub>B</sub> est 2 : un kg de yaourt B prend 2 kg de lait. 200 + 2 × 260 = 720 > 700.'],
        ['Oui : elle respecte les fraises, 2 × 200 + 260 = 660 ≤ 800', false, 'Chaque contrainte se teste à part. Les fraises sont respectées, mais la question porte sur le lait : 200 + 2 × 260 = 720 > 700.']] },
      panneau: r => carnet({ d: 2, tests: TESTS, cote: true }),
      scene(S, r) {
        if (r.repondu) plan1(S, 2); else { plan1(S, 1); S.dessine(P.droite(1, 2, 700, { couleur: ORANGE, ep: 2.5 })); }
        progY(S, 2);
        pt(S, 200, 260, { r: 8, fond: r.repondu ? ROUGE : '#fff', label: '(200, 260)', dx: -50, dy: -12 });
        info(S, r.repondu ? [['Lait en (200, 260) :', GRIS, 15], ['200 + 2 × 260 = 720 > 700', ROUGE, 18, 800], ['côté interdit ✗', ROUGE, 15]]
          : [['Lait en (200, 260) :', GRIS, 15], ['200 + 2 × 260 = ?', BRUN, 18, 800]], { pas: 32 });
      } },

    { titre: 'Toutes les contraintes', source: 'Cours 1 · diapos 53 et 54',
      cours: [
        { texte: 'Le prof ajoute les contraintes <b>une par une</b> : chacune colorie en rose son côté interdit. Les productions possibles sont celles qui restent en <b>blanc</b>.',
          faire: 'Ajoute les contraintes une à une.',
          action: { bascule: ['Fraises', '+ Lait', '+ Sucre', '+ x<sub>A</sub>, x<sub>B</sub> ≥ 0'] },
          apres: [
            'Une seule contrainte : tout le côté sous la droite bleue est permis.',
            'Le lait retire une autre zone : il ne reste en blanc que ce qui respecte <b>les deux</b> contraintes.',
            'Le sucre, x<sub>B</sub> ≤ 300, coupe le haut : sa droite est horizontale.',
            'La positivité, x<sub>A</sub> ≥ 0 et x<sub>B</sub> ≥ 0, garde le côté droit de l\'axe vertical et le dessus de l\'axe horizontal. Il reste une zone blanche à <b>cinq côtés</b> : ce qui respecte <b>toutes</b> les contraintes.'],
          scene(S, c) {
            const n = c.choix == null ? 0 : c.choix + 1;
            plan1(S, n); progY(S, n);
            info(S, n ? INFO4[n - 1] : [['Choisis une étape.', GRIS, 15]], { pas: 30 });
          },
          panneau: c => carnet({ d: 2, tests: TESTS, cote: true, inter: c.fait, nouv: 'inter' }) }],
      texte: 'Retour à la mission. La production <b>(20, 320)</b> reste blanche tant qu\'on n\'a posé que les fraises et le lait.',
      q: { p: 'Quelle contrainte l\'élimine ? (tu peux cliquer sur sa droite)', o: [
        ['Le sucre', true, 'x<sub>B</sub> = 320 > 300 : le point est au-dessus de la droite verte, du côté interdit. Les autres sont respectées : fraises 2 × 20 + 320 = 360 ≤ 800, lait 20 + 2 × 320 = 660 ≤ 700.', 'sucre'],
        ['Le lait', false, '20 + 2 × 320 = 660 ≤ 700 : le lait est respecté. Teste x<sub>B</sub> ≤ 300.', 'lait'],
        ['Les fraises', false, '2 × 20 + 320 = 360 ≤ 800 : les fraises sont respectées. Teste x<sub>B</sub> ≤ 300.', 'fraises']] },
      panneau: r => carnet({ d: 2, tests: TESTS, cote: true, inter: true }),
      scene(S, r) {
        plan1(S, 4, { clic: !r.repondu }); progY(S);
        if (r.repondu) S.dessine(P.droite(0, 1, 300, { couleur: VERT, ep: 6 }));
        pt(S, 20, 320, { r: 8, fond: r.repondu ? ROUGE : '#fff', label: '(20, 320)', dx: 48, dy: -8 });
        info(S, r.repondu ? testY(20, 320).lignes.concat([['→ éliminé par le sucre', ROUGE, 16, 800]]) : [['Point (20, 320) :', GRIS, 15], ['quelle droite le met du côté rose ?', GRIS, 15]], { pas: 28 });
      } },

    { titre: 'Le vocabulaire', source: 'Cours 1 · diapo 55',
      cours: [
        { texte: `Le cours nomme ce que tu viens de dessiner. Une <b>solution</b> est une affectation de valeurs aux variables : n'importe quel point
            (x<sub>A</sub>, x<sub>B</sub>) du repère. ${H.def('Solution réalisable :', 'une solution dont les valeurs satisfont <b>l\'ensemble</b> des contraintes.')}`,
          faire: 'Teste les trois solutions marquées.',
          action: { clic: SOLS.map(s => s.k) },
          apres: `(200, 100) et (100, 300) sont réalisables, (380, 120) ne l'est pas. (100, 300) est sur deux frontières : « ≤ » permet l'égalité,
            un point du bord est réalisable. La <b>région réalisable</b> est l'ensemble des solutions réalisables : la zone verte, bords compris.`,
          scene(S, c) {
            plan1(S, 4, { vert: c.fait }); progY(S);
            SOLS.forEach(({ k, p, dx, dy }) => { const v = c.vus.has(k), ok = testY(...p).ok;
              pt(S, p[0], p[1], { k, r: 8, fond: v ? (ok ? VERT : ROUGE) : '#fff', label: `(${p[0]}, ${p[1]})`, dx, dy }); });
            const d = SOLS.find(s => s.k === c.dernier);
            if (!d) { info(S, [['Clique sur une solution.', GRIS, 15]]); return; }
            const T = testY(...d.p);
            info(S, [[`Solution (${d.p[0]}, ${d.p[1]})`, GRIS, 15], ...T.lignes, [T.ok ? '→ solution réalisable' : '→ solution non réalisable', T.ok ? VERT : ROUGE, 17, 800]]);
          },
          panneau: c => carnet({ d: 2, cote: true, inter: true, voc: c.fait, nouv: 'voc' }) }],
      texte: 'Retour à la mission. Le fabricant propose <b>250 kg de A et 250 kg de B</b>.',
      q: { p: 'Qu\'est-ce que (250, 250) ?', colonne: true, o: [
        ['Une solution non réalisable : elle dépasse le lait', true, 'Lait : 250 + 2 × 250 = 750 > 700. Les fraises (750 ≤ 800) et le sucre (250 ≤ 300) sont respectés, mais une solution réalisable doit satisfaire <b>toutes</b> les contraintes.'],
        ['Une solution réalisable : 2 × 250 + 250 = 750 ≤ 800', false, 'Les fraises sont respectées, mais il faut <b>l\'ensemble</b> des contraintes : le lait donne 250 + 2 × 250 = 750 > 700.'],
        ['Pas une solution : elle est hors de la région', false, 'Toute affectation de valeurs aux variables est une solution (diapo 55). Hors de la région, elle est seulement <b>non réalisable</b> : le lait donne 750 > 700.']] },
      panneau: r => carnet({ d: 2, cote: true, inter: true, voc: true }),
      scene(S, r) {
        plan1(S, 4, { vert: true }); progY(S);
        pt(S, 250, 250, { r: 8, fond: r.repondu ? ROUGE : '#fff', label: '(250, 250)', dx: 50, dy: -10 });
        info(S, r.repondu ? [['Solution (250, 250)', GRIS, 15], ...testY(250, 250).lignes, ['→ solution non réalisable', ROUGE, 17, 800]]
          : [['Solution (250, 250) :', GRIS, 15], ['réalisable ou non ?', GRIS, 15]]);
      } },

    { titre: 'Une autre usine', source: 'Cours 1 · diapo 48',
      cours: [
        { texte: `Même méthode pour le fabricant de voitures du monde 2 (diapo 48) : x grosses voitures, y petites. Caoutchouc : <b>x + y ≤ 400</b> ;
            acier : <b>2x + y ≤ 600</b> ; et x, y ≥ 0.`,
          faire: 'Dessine sa région réalisable.',
          action: { bouton: 'Poser les contraintes' },
          apres: `Chaque contrainte retire son côté interdit. Il reste une région à <b>quatre côtés</b> : les deux axes, la droite du caoutchouc
            (violette) et celle de l'acier (bleu-vert). Ces deux droites se croisent en (200, 200) : 200 + 200 = 400 et 2 × 200 + 200 = 600.`,
          async scene(S, c) {
            const g = S.dessine('<g></g>');
            prog(S, 'Les voitures (Cours 1, diapo 48)', []);
            const p = S.dessine('<g></g>'), t = S.dessine('<g></g>');
            const poser = k => {
              g.innerHTML = voitures(k);
              p.innerHTML = '';
              p.innerHTML = [{ g: 'max', t: '16 000x + 10 000y', c: ROUGE }, { g: 's. c.', t: 'x + y ≤ 400', c: VIOLET, op: k >= 1 ? 1 : .3 },
                { t: '2x + y ≤ 600', c: CYAN, op: k >= 2 ? 1 : .3 }, { t: 'x, y ≥ 0', c: GRIS }].map((l, i) => `<g opacity="${l.op ?? 1}">`
                + NUM.t(530, 72 + i * 24, l.g || '', `font-size="15" font-weight="800" fill="${ENCRE}" text-anchor="end"`)
                + `<rect x="542" y="${61 + i * 24}" width="14" height="5" rx="2" fill="${l.c}"/>`
                + NUM.t(566, 72 + i * 24, l.t, `font-size="15" font-weight="700" fill="${ENCRE}" text-anchor="start" ${D.MONO}`) + '</g>').join('');
              t.innerHTML = [[['Clique sur le bouton.', GRIS, 15]], [['Caoutchouc : x + y ≤ 400', VIOLET, 17, 800], ['interdit au-dessus (rose)', GRIS, 15]],
                [['Acier : 2x + y ≤ 600', CYAN, 17, 800], ['interdit au-dessus (rose)', GRIS, 15]],
                [['Région réalisable des voitures', VERT, 17, 800], ['4 côtés ; coin (200, 200)', GRIS, 15]]][k]
                .map((l, i) => NUM.t(500, 230 + i * 30, l[0], `font-size="${l[2]}" font-weight="${l[3] || 700}" fill="${l[1]}" text-anchor="start"`)).join('');
            };
            if (!c.anim) { poser(c.fait ? 3 : 0); return; }
            for (let k = 1; k <= 3; k++) { poser(k); await S.pause(900); }
          },
          panneau: c => carnet({ d: 2, cote: true, inter: true, voc: true, voit: c.fait, nouv: 'voit' }) }],
      texte: 'Retour à la mission. Le fabricant de voitures veut construire <b>250 grosses voitures et 100 petites</b>.',
      q: { p: 'La production (250, 100) est-elle une solution réalisable ?', colonne: true, o: [
        ['Oui : 250 + 100 = 350 ≤ 400 et 2 × 250 + 100 = 600 ≤ 600', true, 'Les deux contraintes sont respectées, et x, y ≥ 0. Tout l\'acier est utilisé : le point est sur la frontière de l\'acier, « ≤ » permet l\'égalité.'],
        ['Non : 2 × 250 + 100 = 600 n\'est pas plus petit que 600', false, '« ≤ 600 » permet l\'égalité : un point de la frontière est réalisable (comme (100, 300) chez les yaourts).'],
        ['Non : 250 + 100 = 350 dépasse le stock de caoutchouc', false, '350 ≤ 400 : il reste même 50 unités de caoutchouc.']] },
      panneau: r => carnet({ d: 2, cote: true, inter: true, voc: true, voit: true }),
      scene(S, r) {
        S.dessine(`<g>${voitures(3)}</g>`); progV(S);
        S.dessine(PV.point(250, 100, { r: 8, fond: r.repondu ? VERT : '#fff', label: '(250, 100)', dx: -50, dy: -12 }));
        info(S, r.repondu ? [['Point (250, 100)', GRIS, 15], ['caoutchouc : 250 + 100 = 350 ≤ 400 ✓', VIOLET, 15], ['acier : 2 × 250 + 100 = 600 ≤ 600 ✓', CYAN, 15], ['→ solution réalisable', VERT, 17, 800]]
          : [['Point (250, 100)', GRIS, 15], ['caoutchouc : 250 + 100 = ?', VIOLET, 15], ['acier : 2 × 250 + 100 = ?', CYAN, 15]], { pas: 28 });
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu as dessiné la région réalisable des yaourts, puis celle des voitures.'
        + H.cle('chaque contrainte « ≤ » a une <b>droite</b> frontière ; elle garde un côté (on <b>teste un point</b>) et interdit l\'autre (en rose). '
          + 'Une <b>solution</b> donne des valeurs aux variables ; elle est <b>réalisable</b> si elle satisfait toutes les contraintes, bords compris. '
          + 'La <b>région réalisable</b> est l\'ensemble des solutions réalisables : ce qui reste quand toutes les contraintes sont posées. Au niveau 2, on y cherche la meilleure production.'),
      panneau: () => carnet({ d: 2, cote: true, inter: true, voc: true, voit: true }),
      scene(S) {
        plan1(S, 4, { vert: true, rose: false }); progY(S);
        info(S, [['Région réalisable des yaourts', VERT, 17, 800], ['5 côtés : les 2 axes,', GRIS, 15], ['les fraises, le lait, le sucre', GRIS, 15]], { pas: 30 });
      } }
  ]
});
}

/* ========================================================================================= m3-n3 · Quatre possibilités */
{
const P = Q;
const CAS = [['min x + 2y', 'unique : (3, 0), z = 3'], ['max x + 2y', 'non bornée : z = ∞'], ['+ x + y ≤ −1', 'pas de solution'], ['max x', 'infinité : (5, y), z = 5']];
const ESSAIS = ['min 2x + y : unique, (0, 3)', '+ y ≤ 4 : borné, (5, 4), z = 13', '+ x + y ≤ 2 : impossible', 'min x + y : infinité', 'max x − y : unique, (5, 0)'];
function carnet(n, o = {}) {
  let h = H.champ('Région', 'x ≤ 5, x + y ≥ 3, x, y ≥ 0');
  if (n) h += H.table(['Cas', 'Résultat'], CAS.slice(0, n), { nouv: o.nouv ? n - 1 : -1 });
  const e = o.essais ? ESSAIS.slice(0, o.essais).map(t => `<div>${t}</div>`).join('') : '';
  return H.env('data', 'Quatre possibilités', 'diapos 57 à 60', h) + (e ? H.env('paquet', 'Tes essais', 'même région', `<div style="font-size:13.5px;line-height:1.6">${e}</div>`) : '')
    + (o.vide ? H.vide(o.vide) : '');
}
const Z4 = [6, 5, 3, 0];
/* les quatre cas, sur le même repère */
function cas(S, i) {
  if (i === 2) {
    dessin57(S, { pale: true });
    S.dessine(`<g>${P.poly(P.region([[1, 1, -1]]), { fond: '#ddd6fe', couleur: VIOLET, opacite: .8, ep: 0 })}</g>`);
    zLigne(S, P, 1, 1, -1, { couleur: VIOLET, plein: true, x0: 0.6, texte: 'x + y = −1' });
  } else dessin57(S);
  if (i === 0) { zLigne(S, P, 1, 2, 3); S.dessine(P.point(3, 0, { r: 8, fond: ROUGE, label: '(3, 0)', dy: 24 })); }
  if (i === 1) { zLigne(S, P, 1, 2, 14); S.dessine(D.fleche(P.X(6.4), P.Y(3.5), P.X(6.4), P.Y(7.2), { couleur: ROUGE, ep: 4 })); }
  if (i === 3) { bord5(S); S.dessine(etiqV(P, 5, 'z = 5')); }
  prog(S, TITRE_57, [lignes57(['min', 'x + 2y']), lignes57(['max', 'x + 2y']), lignes57(['max', 'x + 2y'], 'x + y ≤ −1'), lignes57(['max', 'x'])][i]);
  info(S, [[['min x + 2y', ROUGE, 18, 800], ['une seule solution optimale :', ENCRE, 16], ['(3, 0), z = 3', GRIS, 15]],
    [['max x + 2y', ROUGE, 18, 800], ['solution non bornée :', ENCRE, 16], ['z grandit sans fin, z = ∞', GRIS, 15]],
    [['+ x + y ≤ −1 (incompatible)', VIOLET, 18, 800], ['pas de solution :', ENCRE, 16], ['la région réalisable est vide', GRIS, 15]],
    [['max x', ROUGE, 18, 800], ['une infinité de solutions :', ENCRE, 16], ['z = 5 pour tous les (5, y)', GRIS, 15]]][i], { pas: 30 });
}

JEU.niveau('m3-n3', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'Le repère x, y de l\'exemple du cours : la région x ≤ 5, x + y ≥ 3, x, y ≥ 0 monte sans fin ; on change l\'objectif ou on ajoute une contrainte',
  astuce: 'Lis « Le cours » et fais ce qu\'il demande sur la figure. Le carnet, à droite, garde ce que tu as trouvé. Flèches ← → pour avancer ou reculer.',
  init: cadres,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le cours prend un nouvel exemple (diapo 57) : ${NUM.sys(['min z = x + 2y', 'x ≤ 5', 'x + y ≥ 3', 'x, y ≥ 0'])}
        Sa région réalisable (en vert) n'a pas de bord en haut : elle <b>monte sans fin</b>. Le cours garde cette région, change l'objectif ou ajoute
        une contrainte, et trouve <b>quatre possibilités</b> pour la solution optimale.
        <p><b>Ta mission :</b> reconnaître les quatre cas, puis les retrouver sur d'autres objectifs.</p>`,
      panneau: () => carnet(0, { vide: 'Le carnet se remplira au fil des étapes.' }),
      async scene(S, r) {
        const g = dessin57(S); coins57(S); prog(S, TITRE_57, lignes57(['min', 'x + 2y']));
        info(S, [['Région : x ≤ 5, x + y ≥ 3, x, y ≥ 0', GRIS, 15], ['elle monte sans fin (flèches)', GRIS, 15], ['Existe-t-il une solution optimale ?', ENCRE, 17, 800]], { pas: 32 });
        if (r.anim) await S.apparait(g, 700);
      } },

    { titre: 'Une solution unique', source: 'Cours 1 · diapo 57',
      cours: [
        { texte: `Objectif : <b>min x + 2y</b>. Comme au niveau 2, les droites x + 2y = z sont parallèles ; pour <b>minimiser</b>, on les fait glisser
            dans le sens où z <b>diminue</b>. La figure du prof en trace quatre : z = 6, 5, 3 et 0.`,
          faire: 'Affiche chacune des quatre droites.',
          action: { bascule: Z4.map(z => `z = ${z}`) },
          apres: c => ['z = 6 : la droite passe par le coin (0, 3) et traverse la région.', 'z = 5 : elle coupe encore la région, de (1, 2) à (5, 0).',
            'z = 3 : elle ne touche plus la région qu\'en <b>un seul point</b>, (3, 0).', 'z = 0 : plus aucun point de la région.'][c.choix]
            + (c.fait ? ' <b>Le minimum est z = 3, atteint seulement en (3, 0) : une solution optimale unique</b> (diapo : z = 3, x = 3, y = 0).' : ''),
          scene(S, c) {
            dessin57(S); prog(S, TITRE_57, lignes57(['min', 'x + 2y']));
            Z4.forEach((z, i) => { if (c.vus.has(i) && i !== c.choix) zLigne(S, P, 1, 2, z, { pale: true }); });
            if (c.choix != null) { const z = Z4[c.choix]; zLigne(S, P, 1, 2, z); S.dessine(`<g>${morceau(P, REG57, 1, 2, z)}</g>`); }
            coins57(S, { labels: true, rouge: c.choix === 2 ? ['k30'] : [] });
            const z = Z4[c.choix];
            info(S, c.choix == null ? [['Choisis une droite.', GRIS, 15]] : [[`x + 2y = ${z}`, ROUGE, 19, 800],
              [z === 0 ? 'aucun point de la région' : z === 3 ? 'un seul point : (3, 0)' : 'un segment de la région', GRIS, 15]], { pas: 32 });
          },
          panneau: c => carnet(c.fait ? 1 : 0, { nouv: true }) }],
      texte: 'Retour à la mission. Même région, autre objectif : <b>min 2x + y</b>.',
      q: { p: 'En quel point le minimum est-il atteint ? (tu peux cliquer sur le coin)', o: [
        ['(0, 3)', true, '2 × 0 + 3 = 3. La droite 2x + y = 3 ne touche la région qu\'en (0, 3) ; plus bas, elle la quitte. Solution optimale unique, z = 3.', 'k03'],
        ['(3, 0)', false, '2 × 3 + 0 = 6, plus que 3 : ici, x coûte deux fois plus que y.', 'k30'],
        ['(5, 0)', false, '2 × 5 + 0 = 10 : c\'est le coin le plus cher.', 'k50']] },
      panneau: r => carnet(1, { essais: r.repondu ? 1 : 0 }),
      scene(S, r) {
        dessin57(S); prog(S, TITRE_57, lignes57(['min', '2x + y']));
        if (r.repondu) zLigne(S, P, 2, 1, 3, { texte: '2x + y = 3', x0: -0.6 });
        coins57(S, { clic: !r.repondu, rouge: r.repondu ? ['k03'] : [] });
        info(S, r.repondu ? [['min 2x + y = 3 en (0, 3)', ROUGE, 18, 800], ['une seule solution optimale', GRIS, 15]]
          : [['min 2x + y', ROUGE, 18, 800], ['quel coin touche la dernière droite ?', GRIS, 15]], { pas: 32 });
      } },

    { titre: 'Solution non bornée', source: 'Cours 1 · diapo 58',
      cours: [
        { texte: 'Même région, mais on <b>maximise</b> : <b>max x + 2y</b>. La droite x + 2y = z glisse maintenant dans le sens où z <b>augmente</b> : vers le haut.',
          faire: 'Fais glisser la droite vers le haut.',
          action: { bouton: 'Faire glisser la droite' },
          apres: `La région monte sans fin : la droite la coupe toujours, aussi grand que soit z. Il n'y a pas de maximum : <b>solution non bornée</b>
            (diapo : z = ∞, x = 5, y = ∞).`,
          async scene(S, c) {
            dessin57(S); prog(S, TITRE_57, lignes57(['max', 'x + 2y']));
            const g = S.dessine('<g></g>'), t = S.dessine('<g></g>');
            const poser = z => {
              g.innerHTML = P.droite(1, 2, z, { couleur: ROUGE, pointille: true }) + morceau(P, REG57, 1, 2, z)
                + NUM.etiquette(P.X(-1), P.Y((z + 1) / 2), `z = ${Math.round(z)}`, ROUGE, { taille: 13 });
              t.innerHTML = NUM.t(500, 236, `z = ${Math.round(z)}`, `font-size="24" font-weight="900" fill="${ROUGE}" text-anchor="start"`)
                + NUM.t(500, 270, 'la droite coupe encore la région', `font-size="16" font-weight="700" fill="${VERT}" text-anchor="start"`)
                + (z > 13.5 ? NUM.t(500, 304, 'et ainsi de suite : z = ∞', `font-size="16" font-weight="800" fill="${ROUGE}" text-anchor="start"`) : '');
            };
            if (!c.anim) { poser(c.fait ? 14 : 3); return; }
            await S.tween(4000, (k, u) => poser(3 + 11 * u));
          },
          panneau: c => carnet(c.fait ? 2 : 1, { nouv: true, essais: 1 }) }],
      texte: 'Retour à la mission. On ajoute une contrainte au problème max x + 2y : <b>y ≤ 4</b>.',
      q: { p: 'Le problème est-il encore non borné ?', colonne: true, o: [
        ['Non : la région est fermée en haut ; la dernière droite touche le coin (5, 4), z = 13', true, 'Avec y ≤ 4 et x ≤ 5, la droite ne peut plus glisser sans fin. Elle quitte la région au coin (5, 4) : z = 5 + 2 × 4 = 13, une solution unique.'],
        ['Oui : x + 2y peut toujours grandir', false, 'Plus maintenant : x ≤ 5 et y ≤ 4, donc x + 2y ≤ 5 + 8 = 13. La région ne monte plus sans fin.'],
        ['Il n\'y a plus de solution', false, 'Le point (3, 0) respecte toujours toutes les contraintes (0 ≤ 4) : la région n\'est pas vide, elle est juste coupée en haut.']] },
      panneau: r => carnet(2, { essais: r.repondu ? 2 : 1 }),
      scene(S, r) {
        if (r.repondu) {
          S.dessine(`<g>${P.svg}${P.poly(P.region([[1, 0, 5], [-1, -1, -3], [-1, 0, 0], [0, -1, 0], [0, 1, 4]]), { fond: '#bbf7d0', couleur: VERT, opacite: .85 })}</g>`);
          S.dessine(`<g>${P.droite(1, 0, 5, { couleur: BLEU, ep: 2.5 })}${P.droite(1, 1, 3, { couleur: ORANGE, ep: 2.5 })}</g>`);
          zLigne(S, P, 1, 2, 13); S.dessine(P.point(5, 4, { r: 8, fond: ROUGE, label: '(5, 4)', dx: 30, dy: -8 }));
        } else {
          dessin57(S);
          S.dessine(`<g>${horsRegion(P, P.region([[0, 1, 4]]))}</g>`);
        }
        S.dessine(P.droite(0, 1, 4, { couleur: VIOLET, ep: 3 }));
        prog(S, TITRE_57, lignes57(['max', 'x + 2y'], 'y ≤ 4'));
        info(S, r.repondu ? [['max x + 2y = 13 en (5, 4)', ROUGE, 18, 800], ['la région est fermée en haut', GRIS, 15]]
          : [['+ y ≤ 4 (droite violette)', VIOLET, 17, 800], ['la droite peut-elle encore', GRIS, 15], ['glisser sans fin ?', GRIS, 15]], { pas: 30 });
      } },

    { titre: 'Pas de solution', source: 'Cours 1 · diapo 59',
      cours: [
        { texte: `Retour à max x + 2y, avec une contrainte de plus : <b>x + y ≤ −1</b>. La diapo l'écrit en rouge, « incompatible ».`,
          faire: 'Regarde le côté permis de chacune des deux contraintes.',
          action: { bascule: ['x + y ≥ 3', 'x + y ≤ −1'] },
          apres: c => ['Avec x ≤ 5 et x, y ≥ 0, les points permis forment la région verte, au-dessus de la droite x + y = 3.',
            'Les points permis sont sous la droite violette x + y = −1, en bas à gauche : loin de la région verte.'][c.choix]
            + (c.fait ? ' <b>Aucun point ne vérifie à la fois x + y ≥ 3 et x + y ≤ −1 : la région réalisable est vide, pas de solution.</b>' : ''),
          scene(S, c) {
            dessin57(S, { pale: c.choix === 1 });
            if (c.choix === 1 || c.fait) {
              S.dessine(`<g>${P.poly(P.region([[1, 1, -1]]), { fond: '#ddd6fe', couleur: VIOLET, opacite: .8, ep: 0 })}</g>`);
              zLigne(S, P, 1, 1, -1, { couleur: VIOLET, plein: true, x0: 0.6, texte: 'x + y = −1' });
            }
            prog(S, TITRE_57, lignes57(['max', 'x + 2y'], 'x + y ≤ −1'));
            const L = c.choix == null ? [['Choisis une contrainte.', GRIS, 15]]
              : c.choix === 0 ? [['x + y ≥ 3', BRUN, 18, 800], ['permis : la région verte', GRIS, 15]]
              : [['x + y ≤ −1', VIOLET, 18, 800], ['permis : sous la droite violette', GRIS, 15]];
            if (c.fait) L.push(['aucun point commun : vide', ROUGE, 17, 800]);
            info(S, L, { pas: 30 });
          },
          panneau: c => carnet(c.fait ? 3 : 2, { nouv: true, essais: 2 }) }],
      texte: 'Retour à la mission. Le problème de la diapo 57, et trois contraintes qu\'on pourrait lui ajouter.',
      q: { p: 'Laquelle le rend impossible (pas de solution) ?', o: [
        ['x + y ≤ 2', true, 'On ne peut pas avoir à la fois x + y ≥ 3 et x + y ≤ 2 : la région réalisable est vide.'],
        ['y ≤ 1', false, 'Le point (3, 0) la respecte (0 ≤ 1), avec toutes les autres : la région n\'est pas vide.'],
        ['x ≥ 4', false, 'Le point (4, 0) : 4 ≤ 5, 4 + 0 ≥ 3, 4 ≥ 4. La région n\'est pas vide.']] },
      panneau: r => carnet(3, { essais: r.repondu ? 3 : 2 }),
      scene(S, r) {
        dessin57(S, { pale: r.repondu });
        if (r.repondu) {
          S.dessine(`<g>${P.poly(P.region([[1, 1, 2], [-1, 0, 0], [0, -1, 0]]), { fond: '#ddd6fe', couleur: VIOLET, opacite: .8, ep: 0 })}</g>`);
          zLigne(S, P, 1, 1, 2, { couleur: VIOLET, plein: true, texte: 'x + y = 2', x0: -0.6 });
        }
        prog(S, TITRE_57, lignes57(['max', 'x + 2y'], r.repondu ? 'x + y ≤ 2' : '?'));
        info(S, r.repondu ? [['x + y ≤ 2 et x + y ≥ 3 :', VIOLET, 17, 800], ['aucun point commun', GRIS, 15], ['→ pas de solution', ROUGE, 17, 800]]
          : [['Ajouts possibles :', GRIS, 15], ['x + y ≤ 2 ;  y ≤ 1 ;  x ≥ 4', ENCRE, 17, 800]], { pas: 30 });
      } },

    { titre: 'Une infinité de solutions', source: 'Cours 1 · diapo 60',
      cours: [
        { texte: 'Même région (sans la contrainte incompatible), objectif <b>max x</b>. Les droites x = z sont <b>verticales</b> ; pour maximiser, elles glissent vers la droite.',
          faire: 'Fais glisser la droite.',
          action: { bouton: 'Faire glisser la droite x = z' },
          apres: `À z = 5, la droite se pose sur <b>tout le bord</b> x = 5 de la région : tous les points (5, y), y ≥ 0, donnent z = 5, et aucun point ne fait mieux.
            <b>Une infinité de solutions optimales</b> (diapo : z = 5, x = 5, ∀y).`,
          async scene(S, c) {
            dessin57(S); prog(S, TITRE_57, lignes57(['max', 'x']));
            const g = S.dessine('<g></g>'), t = S.dessine('<g></g>');
            const poser = z => {
              g.innerHTML = P.droite(1, 0, z, { couleur: ROUGE, pointille: true }) + etiqV(P, z, `z = ${NUM.n(Math.round(z * 10) / 10)}`);
              t.innerHTML = NUM.t(500, 236, `x = ${NUM.n(Math.round(z * 10) / 10)}`, `font-size="24" font-weight="900" fill="${ROUGE}" text-anchor="start"`)
                + NUM.t(500, 270, z < 4.99 ? 'la droite coupe la région' : 'la droite est sur le bord x = 5', `font-size="16" font-weight="700" fill="${z < 4.99 ? VERT : ROUGE}" text-anchor="start"`);
            };
            if (!c.anim) { if (c.fait) { bord5(S); } poser(c.fait ? 5 : 0); return; }
            await S.tween(3000, (k, u) => poser(5 * u));
            const b = bord5(S); await S.apparait(b, 500);
          },
          panneau: c => carnet(c.fait ? 4 : 3, { nouv: true, essais: 3 }) }],
      texte: 'Retour à la mission. Même région, objectif <b>min x + y</b>.',
      q: { p: 'Combien y a-t-il de solutions optimales ?', colonne: true, o: [
        ['Une infinité : tout le segment de (0, 3) à (3, 0), où z = 3', true, 'Les droites x + y = z sont parallèles au bord x + y = 3. La dernière qui touche la région se pose sur tout ce bord : chacun de ses points donne z = 3.'],
        ['Une seule : (3, 0)', false, '(0, 3) donne aussi 0 + 3 = 3, et (1,5 ; 1,5) aussi : tout le bord x + y = 3 donne 3.'],
        ['Aucune : le problème est non borné', false, 'On minimise, et x + y ≥ 3 : z ne descend jamais sous 3. Le minimum existe, il vaut 3.']] },
      panneau: r => carnet(4, { essais: r.repondu ? 4 : 3 }),
      scene(S, r) {
        dessin57(S); prog(S, TITRE_57, lignes57(['min', 'x + y']));
        if (r.repondu) { S.dessine(`<g>${P.seg(0, 3, 3, 0, { couleur: ROUGE, ep: 7 })}</g>`); zLigne(S, P, 1, 1, 3, { texte: 'z = 3', x0: -1 }); }
        coins57(S);
        info(S, r.repondu ? [['min x + y = 3', ROUGE, 18, 800], ['sur tout le segment (0, 3)–(3, 0)', GRIS, 15], ['→ une infinité de solutions', ENCRE, 16, 800]]
          : [['min x + y', ROUGE, 18, 800], ['où la dernière droite touche-t-elle ?', GRIS, 15]], { pas: 30 });
      } },

    { titre: 'Les quatre cas', source: 'Cours 1 · diapos 57 à 60',
      cours: [
        { texte: 'Les quatre possibilités du cours, sur le même repère.',
          faire: 'Revois chacun des quatre cas.',
          action: { bascule: ['Unique', 'Non bornée', 'Pas de solution', 'Infinité'] },
          apres: ['Une seule solution optimale, sur un coin : (3, 0), z = 3.', 'La région monte sans fin et z avec : pas de maximum, z = ∞.',
            'Les contraintes sont incompatibles : région vide, pas de solution.', 'La dernière droite se pose sur un bord entier : une infinité de solutions, z = 5.'],
          scene(S, c) { if (c.choix == null) { dessin57(S); prog(S, TITRE_57, lignes57(['min', 'x + 2y'])); info(S, [['Choisis un cas.', GRIS, 15]]); return; } cas(S, c.choix); },
          panneau: () => carnet(4, { essais: 4 }) }],
      texte: 'Retour à la mission. Même région, objectif <b>max x − y</b>.',
      q: { p: 'Quel est ce cas ?', colonne: true, o: [
        ['Une solution optimale unique : (5, 0), z = 5', true, 'x − y est le plus grand avec x au plus grand (5) et y au plus petit (0). La droite x − y = 5 ne touche la région qu\'en (5, 0) ; (5, 1) ne donne que 4.'],
        ['Une solution non bornée', false, 'Monter fait <b>baisser</b> x − y : la région monte sans fin, mais z, lui, ne grandit pas sans fin. Le maximum est 5.'],
        ['Pas de solution', false, 'La région n\'est pas vide : (3, 0) respecte toutes les contraintes.'],
        ['Une infinité de solutions', false, 'Seul (5, 0) donne 5 : en (5, 1), z = 4 ; en (4, 0), z = 4.']] },
      panneau: r => carnet(4, { essais: r.repondu ? 5 : 4 }),
      scene(S, r) {
        dessin57(S); prog(S, TITRE_57, lignes57(['max', 'x − y']));
        if (r.repondu) zLigne(S, P, 1, -1, 5, { x0: 7, texte: 'x − y = 5' });
        coins57(S, { rouge: r.repondu ? ['k50'] : [] });
        info(S, r.repondu ? [['max x − y = 5 en (5, 0)', ROUGE, 18, 800], ['une seule solution optimale', GRIS, 15]] : [['max x − y', ROUGE, 18, 800], ['quel cas ?', GRIS, 15]], { pas: 32 });
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu reconnais les quatre possibilités du cours.'
        + H.cle('un programme linéaire peut avoir <b>une solution optimale unique</b> (un coin), <b>une infinité</b> de solutions (la dernière droite se pose sur un bord), '
          + 'une solution <b>non bornée</b> (la région s\'étend sans fin dans le sens où z s\'améliore : z = ∞), ou <b>pas de solution</b> (contraintes incompatibles : région vide). '
          + 'La même région donne des cas différents selon l\'objectif.'),
      panneau: () => carnet(4, { essais: 5 }),
      scene(S) { cas(S, 0); } }
  ]
});
}

/* ========================================================================================= m3-n4 · Sommets et polyèdres */
{
const P = PY;
function carnet(o = {}) {
  let a = '';
  if (o.convexe) a += H.champ('Convexe (λ ∈ [0, 1])', 'λx + (1 − λ)y ∈ S', o.nouv === 'convexe' ? 'new' : '');
  if (o.poly) a += H.champ('Polyèdre convexe', 'système fini d\'inégalités', o.nouv === 'poly' ? 'new' : '');
  if (o.borne) a += H.champ('Borné ?', 'yaourts oui, sucre seul non', o.nouv === 'borne' ? 'new' : '');
  if (o.extreme) a += H.champ('Point extrême', 'dans aucun segment de S', o.nouv === 'extreme' ? 'new' : '');
  if (o.sommets) a += H.champ('Yaourts', `${o.sommets} point${o.sommets > 1 ? 's' : ''} extrême${o.sommets > 1 ? 's' : ''} sur 5`, o.nouv === 'sommets' ? 'new' : '');
  let b = '';
  if (o.th1) b += H.champ('S borné de ℝ<sup>n</sup> (diapo 63)', 'n + 1 points extrêmes', o.nouv === 'th1' ? 'new' : '');
  if (o.rappel) b += H.champ('Rappel (diapo 63)', 'ax ≤ max{ay, az}', o.nouv === 'rappel' ? 'new' : '');
  if (o.th2) b += H.champ('PL borné (diapo 63)', 'optimum sur un sommet', o.nouv === 'th2' ? 'new' : '')
    + H.champ('Corollaire (diapo 61)', 'examiner les sommets');
  return (a ? H.env('data', 'Les mots', 'diapos 61 à 63', a) : '') + (b ? H.env('trame', 'Les théorèmes', 'diapos 61 et 63', b) : '') + (o.vide ? H.vide(o.vide) : '');
}
/* la bande « sucre seul » : x_B ≤ 300, x_A, x_B ≥ 0, qui part à l'infini vers la droite */
function bande(S) {
  S.dessine(`<g>${P.svg}${P.poly(P.region([[0, 1, 300], ...POS]), { fond: 'url(#m3-fonduD)', opacite: 1, ep: 0 })}`
    + `<path d="M${P.X(450)} ${P.Y(300)}H${P.X(0)}V${P.Y(0)}H${P.X(450)}" fill="none" stroke="${VERT}" stroke-width="2.5"/>`
    + P.droite(0, 1, 300, { couleur: VERT, ep: 2 }) + D.fleche(P.X(300), P.Y(150), P.X(440), P.Y(150), { couleur: VERT, ep: 4 }) + '</g>');
  prog(S, 'Le sucre seul (exemple)', [{ g: 's. c.', t: 'x<B> ≤ 300', c: VERT }, { t: 'x<A>, x<B> ≥ 0', c: GRIS }]);
}
/* l'exemple de la diapo 57 en petit, dans la zone d'information */
const QM = NUM.plan({ x: 720, y: 214, w: 140, h: 136, xmin: -1, xmax: 7, ymin: -1, ymax: 7, gradX: [0, 5], gradY: [0, 3] });
const mini57 = S => S.dessine(`<g>${QM.svg}${QM.poly(QM.region([[1, 0, 5], [-1, -1, -3], [-1, 0, 0], [0, -1, 0]]), { fond: 'url(#m3-fondu)', opacite: 1, ep: 0 })}`
  + `<path d="M${QM.X(0)} ${QM.Y(7)}V${QM.Y(3)}L${QM.X(3)} ${QM.Y(0)}H${QM.X(5)}V${QM.Y(7)}" fill="none" stroke="${VERT}" stroke-width="2"/>${QM.droite(1, 0, 5, { couleur: BLEU, ep: 1.5 })}${QM.droite(1, 1, 3, { couleur: ORANGE, ep: 1.5 })}</g>`);
const XA = [40, 260], YB = [360, 60];
const LIGNES_R = ['r1', 'r2', 'r3', 'r4'];
const CS_R = { r1: [[2, 1, 800]], r2: [[1, 2, 700]], r3: [[0, 1, 300]], r4: POS };
const EXT = [{ k: 'p1', p: [150, 100], seg: [[50, 100], [250, 100]] }, { k: 'p2', p: [200, 250], seg: [[300, 200], [100, 300]] }, { k: 'p3', p: [300, 200], seg: null }];
const TRI = [{ k: 't1', p: [200, 100], s: [[0, 0], [400, 0], [300, 200]], w: ['0,375', '0,125', '0,5'], f: '#fde68a', c: BRUN },
  { k: 't2', p: [175, 175], s: [[0, 0], [300, 200], [100, 300]], w: ['0,25', '0,5', '0,25'], f: '#bfdbfe', c: BLEU }];
const coinsLab = (S, o = {}) => COINS.forEach(C => coinY(S, C.k, { k: o.clic ? C.k : null, r: 8, fond: (o.rouge || []).includes(C.k) ? ROUGE : (o.vus || []).includes(C.k) ? VERT : '#fff',
  label: o.labels === false ? '' : nomCoin(C), dx: C.dx, dy: C.dy }));

JEU.niveau('m3-n4', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'La région réalisable des yaourts : segments entre deux points, polyèdre convexe, points extrêmes (les sommets) et l\'optimum sur un sommet',
  astuce: 'Lis « Le cours » et fais ce qu\'il demande sur la figure. Le carnet, à droite, garde ce que tu as trouvé. Flèches ← → pour avancer ou reculer.',
  init: cadres,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Au niveau 2, l'optimum des yaourts était un <b>coin</b> de la région verte. Le cours en fait une règle (diapo 61) :
        ${H.def('Proposition :', 's\'il en existe, il y a toujours une solution optimale sur un <b>sommet</b> (point extrême) de la région réalisable.')}
        <p><b>Ta mission :</b> comprendre les mots de cette règle (convexe, polyèdre, point extrême) et les théorèmes qui la garantissent.</p>`,
      panneau: () => carnet({ vide: 'Le carnet se remplira au fil des étapes.' }),
      async scene(S, r) {
        fondY(S); const g = S.dessine('<g></g>');
        COINS.forEach(C => { g.insertAdjacentHTML('beforeend', P.point(C.p[0], C.p[1], { r: 7, fond: ORANGE })); });
        info(S, [['La région a 5 coins.', GRIS, 15], ['Pourquoi l\'optimum est-il', ENCRE, 17, 800], ['toujours sur l\'un d\'eux ?', ENCRE, 17, 800]], { pas: 30 });
        if (r.anim) await S.apparait(g, 700);
      } },

    { titre: 'Convexe', source: 'Cours 1 · diapo 62',
      cours: [
        { texte: `${H.def('Ensemble convexe :', 'S est convexe si, pour tous points x et y de S, le <b>segment</b> qui les joint reste dans S (rappel, diapo 62).')}
            La figure du prof montre un hexagone gris et un segment entre deux de ses points.`,
          faire: 'Clique sur les deux points de la région verte.',
          action: { clic: ['a', 'b'] },
          apres: 'Le segment de x à y reste dans la région verte, et c\'est vrai pour <b>tous</b> les couples de points de cette région : elle est <b>convexe</b>.',
          scene(S, c) {
            fondY(S);
            if (c.fait) S.dessine(P.seg(...XA, ...YB, { couleur: ENCRE, ep: 3.5 }));
            S.dessine(P.point(...XA, { k: 'a', r: 8, fond: c.vus.has('a') ? ENCRE : '#fff', label: 'x', dx: -16, dy: -10 }));
            S.dessine(P.point(...YB, { k: 'b', r: 8, fond: c.vus.has('b') ? ENCRE : '#fff', label: 'y', dx: 16, dy: -10 }));
            const L = [];
            if (c.vus.has('a')) L.push(['x = (40, 260)', ENCRE, 17, 800]);
            if (c.vus.has('b')) L.push(['y = (360, 60)', ENCRE, 17, 800]);
            if (c.fait) L.push(['le segment reste dans la région ✓', VERT, 16, 800]);
            info(S, L.length ? L : [['Clique sur un point.', GRIS, 15]], { pas: 32 });
          },
          panneau: c => carnet({ convexe: c.fait, nouv: 'convexe' }) },
        { texte: `La diapo l'écrit avec un nombre λ : S est convexe si ${NUM.f('∀x, y ∈ S, ∀λ ∈ [0, 1] : λx + (1 − λ)y ∈ S')}
            Quand λ va de 0 à 1, le point λx + (1 − λ)y parcourt le segment : λ = 0 donne y, λ = 1 donne x.`,
          faire: 'Fais varier λ.',
          action: { bouton: 'Faire varier λ de 0 à 1' },
          apres: 'λ = 0 : y ; λ = 1 : x ; λ = 1/2 : le milieu (200, 160). Tous ces points sont dans S.',
          async scene(S, c) {
            fondY(S); S.dessine(P.seg(...XA, ...YB, { couleur: ENCRE, ep: 3 }));
            S.dessine(P.point(...XA, { r: 7, fond: ENCRE, label: 'x : λ = 1', dy: -14 }));
            S.dessine(P.point(...YB, { r: 7, fond: ENCRE, label: 'y : λ = 0', dx: -44, dy: 22 }));
            const m = S.dessine('<g></g>'), t = S.dessine('<g></g>');
            const poser = l => {
              const px = l * XA[0] + (1 - l) * YB[0], py = l * XA[1] + (1 - l) * YB[1];
              m.innerHTML = P.point(px, py, { r: 8, fond: ORANGE });
              t.innerHTML = NUM.t(500, 236, `λ = ${NUM.n(l, 2)}`, `font-size="22" font-weight="900" fill="${BRUN}" text-anchor="start"`)
                + NUM.t(500, 272, `λx + (1 − λ)y = (${Math.round(px)}, ${Math.round(py)})`, `font-size="16" font-weight="800" fill="${ENCRE}" text-anchor="start"`);
            };
            const final = () => {
              m.innerHTML = P.point(200, 160, { r: 7, fond: ORANGE, label: 'λ = 1/2', dx: 40, dy: -14 }); t.innerHTML = '';
              info(S, [['λ = 0 → y = (360, 60)', ENCRE, 16], ['λ = 1/2 → (200, 160)', BRUN, 16, 800], ['λ = 1 → x = (40, 260)', ENCRE, 16]], { pas: 30 });
            };
            if (!c.anim) { if (c.fait) final(); else poser(0); return; }
            await S.tween(3200, (k, u) => poser(u));
            await S.pause(400); final();
          },
          panneau: () => carnet({ convexe: true }) }],
      texte: 'Retour à la mission. Deux coins de la région : <b>x = (300, 200)</b> et <b>y = (100, 300)</b>, et <b>λ = 1/2</b>.',
      q: { p: 'Quel point λx + (1 − λ)y obtiens-tu ? Écris x<sub>A</sub> ; x<sub>B</sub>.', saisie: {
        verifier: NUM.nombres([200, 250], 0, 'Calcule ½ × (300, 200) + ½ × (100, 300), coordonnée par coordonnée.'), essai: '200 ; 250', aide: 'x_A ; x_B',
        ex: '½ × (300, 200) + ½ × (100, 300) = (150 + 50, 100 + 150) = (200, 250). C\'est la production (200, 250) du niveau 2 : sur le segment entre deux points de la région, elle est dans la région.' } },
      panneau: () => carnet({ convexe: true }),
      scene(S, r) {
        fondY(S);
        S.dessine(P.seg(300, 200, 100, 300, { couleur: ENCRE, ep: 3.5 }));
        coinY(S, 'c2', { fond: ENCRE, label: 'x', dx: 16, dy: -10 });
        coinY(S, 'c3', { fond: ENCRE, label: 'y', dx: 12, dy: -12 });
        S.dessine(P.point(200, 250, { r: 8, fond: r.repondu ? ORANGE : '#fff', label: r.repondu ? '(200, 250)' : '?', dy: 28 }));
        info(S, r.repondu ? [['λ = 1/2 : le milieu', GRIS, 15], ['(150 + 50, 100 + 150)', ENCRE, 17, 800], ['= (200, 250)', BRUN, 18, 800]]
          : [['λ = 1/2', BRUN, 18, 800], ['½ × (300, 200) + ½ × (100, 300) = ?', ENCRE, 16]], { pas: 32 });
      } },

    { titre: 'Polyèdre convexe', source: 'Cours 1 · diapo 62',
      cours: [
        { texte: `${H.def('Polyèdre convexe :', 'l\'ensemble des solutions d\'un système <b>fini</b> d\'inégalités <b>linéaires</b> (diapo 62).')}
            Les yaourts ont cinq inégalités linéaires : les trois stocks, et x<sub>A</sub> ≥ 0, x<sub>B</sub> ≥ 0 (la dernière ligne en compte deux).`,
          faire: 'Clique sur les quatre lignes du programme.',
          action: { clic: LIGNES_R },
          apres: `Leurs solutions communes forment la région verte : c'est un polyèdre convexe. Pour tout programme linéaire, <b>l'ensemble des solutions
            admissibles est donc un polyèdre convexe</b> (diapo 62).`,
          scene(S, c) {
            const vus = LIGNES_R.filter(k => c.vus.has(k)), cs = vus.flatMap(k => CS_R[k]);
            let s = P.svg;
            if (cs.length) s += horsRegion(P, P.region(cs));
            if (c.fait) s += P.poly(REGY, { fond: '#bbf7d0', couleur: VERT, opacite: .8 });
            CY.forEach((C, i) => { if (c.vus.has(LIGNES_R[i])) s += P.droite(C.a, C.b, C.c, { couleur: C.coul, ep: 2.5 }); });
            S.dessine(`<g>${s}</g>`);
            prog(S, 'Les yaourts : un système d\'inégalités', lignesY(() => 1, { k: LIGNES_R, fond: i => c.vus.has(LIGNES_R[i]) ? '#fef3c7' : '#fff' }));
            info(S, c.fait ? [['5 inégalités linéaires', ENCRE, 17, 800], ['→ un polyèdre convexe', VERT, 18, 800]]
              : [['Chaque inégalité garde un côté.', GRIS, 15], [`${vus.length} ligne${vus.length > 1 ? 's' : ''} sur 4`, ENCRE, 17, 800]], { pas: 32 });
          },
          panneau: c => carnet({ convexe: true, poly: c.fait, nouv: 'poly' }) },
        { texte: 'La diapo 62 ajoute : « on s\'intéressera dans un premier temps aux polyèdres <b>bornés</b> ». Un polyèdre est borné s\'il ne part pas à l\'infini.',
          faire: 'Compare deux polyèdres.',
          action: { bascule: ['Les yaourts', 'Le sucre seul'] },
          apres: ['La région des yaourts tient dans le repère : polyèdre convexe <b>borné</b>.',
            'Avec le seul stock de sucre (x<sub>B</sub> ≤ 300, x<sub>A</sub>, x<sub>B</sub> ≥ 0), les solutions forment une bande qui part à l\'infini vers la droite : polyèdre convexe <b>non borné</b>.'],
          scene(S, c) {
            if (c.choix === 1) { bande(S); info(S, [['x<B> ≤ 300, x<A>, x<B> ≥ 0', VERT, 17, 800], ['une bande sans fin à droite', GRIS, 15], ['→ non borné', ROUGE, 17, 800]], { pas: 30 }); return; }
            fondY(S);
            info(S, c.choix === 0 ? [['La région des yaourts', VERT, 17, 800], ['ne part pas à l\'infini', GRIS, 15], ['→ bornée', VERT, 17, 800]] : [['Choisis un polyèdre.', GRIS, 15]], { pas: 30 });
          },
          panneau: c => carnet({ convexe: true, poly: true, borne: c.fait, nouv: 'borne' }) }],
      texte: 'Retour à la mission. La région de la diapo 57 : <b>x ≤ 5, x + y ≥ 3, x, y ≥ 0</b> (en petit, en bas à droite).',
      q: { p: 'Est-ce un polyèdre convexe ?', colonne: true, o: [
        ['Oui, un polyèdre convexe non borné', true, 'C\'est l\'ensemble des solutions d\'un système fini d\'inégalités linéaires : un polyèdre convexe. Il monte sans fin : il n\'est pas borné.'],
        ['Non, car il n\'est pas borné', false, 'La définition ne demande pas d\'être borné : un système fini d\'inégalités linéaires suffit. Il est convexe et non borné.'],
        ['Non, car x + y ≥ 3 n\'est pas une inégalité « ≤ »', false, 'Une inégalité « ≥ » est aussi linéaire ; elle s\'écrit −x − y ≤ −3 (règles de réécriture, diapo 44).']] },
      panneau: () => carnet({ convexe: true, poly: true, borne: true }),
      scene(S, r) {
        fondY(S, { pale: true }); mini57(S);
        info(S, r.repondu ? [['Diapo 57 :', GRIS, 15], ['polyèdre convexe', VERT, 16, 800], ['non borné', ROUGE, 16, 800]]
          : [['Diapo 57 :', GRIS, 15], ['x ≤ 5', ENCRE, 16], ['x + y ≥ 3', ENCRE, 16], ['x, y ≥ 0', ENCRE, 16]], { pas: 28, y: 236 });
      } },

    { titre: 'Points extrêmes', source: 'Cours 1 · diapos 61 et 63',
      cours: [
        { texte: `${H.def('Point extrême :', 'un point x<sub>0</sub> d\'un convexe S est extrême s\'il n\'existe pas deux points x<sub>1</sub>, x<sub>2</sub> de S tels que x<sub>0</sub> = λx<sub>1</sub> + (1 − λ)x<sub>2</sub>.')}
            Autrement dit : x<sub>0</sub> n'est à l'intérieur d'<b>aucun segment</b> de S. (La diapo 63 écrit « x = » : il faut lire x<sub>0</sub>, avec x<sub>1</sub> ≠ x<sub>2</sub> et λ strictement entre 0 et 1.)`,
          faire: 'Clique sur les trois points marqués.',
          action: { clic: EXT.map(e => e.k) },
          apres: '(150, 100) et (200, 250) sont au milieu d\'un segment de la région : pas extrêmes. Le coin (300, 200) n\'est à l\'intérieur d\'aucun segment : <b>point extrême</b>.',
          scene(S, c) {
            fondY(S);
            EXT.forEach(e => { if (c.vus.has(e.k) && e.seg) S.dessine(P.seg(e.seg[0][0], e.seg[0][1], e.seg[1][0], e.seg[1][1], { couleur: ENCRE, ep: 3.5 })); });
            EXT.forEach(e => S.dessine(P.point(e.p[0], e.p[1], { k: e.k, r: 8, fond: c.vus.has(e.k) ? (e.seg ? '#fff' : ROUGE) : '#fff', label: `(${e.p[0]}, ${e.p[1]})`,
              dx: e.k === 'p3' ? 48 : 0, dy: e.k === 'p3' ? -8 : e.k === 'p1' ? 24 : 28 })));
            const d = EXT.find(e => e.k === c.dernier);
            info(S, !d ? [['Clique sur un point.', GRIS, 15]] : d.seg ? [[`(${d.p[0]}, ${d.p[1]}) : milieu de`, GRIS, 15], [`(${d.seg[0][0]}, ${d.seg[0][1]}) et (${d.seg[1][0]}, ${d.seg[1][1]})`, ENCRE, 17, 800], ['→ pas un point extrême', ROUGE, 16, 800]]
              : [['(300, 200) : sur aucun segment', GRIS, 15], ['entre deux autres points de S', GRIS, 15], ['→ point extrême', VERT, 17, 800]], { pas: 30 });
          },
          panneau: c => carnet({ convexe: true, poly: true, borne: true, extreme: c.fait, nouv: 'extreme' }) },
        { texte: 'Les points extrêmes d\'une région réalisable sont ses <b>sommets</b> : la diapo 61 dit « sommet (point extrême) ».',
          faire: 'Clique sur tous les points extrêmes de la région.',
          action: { clic: COINS.map(C => C.k) },
          apres: 'La région des yaourts a <b>cinq</b> points extrêmes : ses cinq sommets.',
          scene(S, c) {
            fondY(S);
            COINS.forEach(C => coinY(S, C.k, { k: C.k, r: 8, fond: c.vus.has(C.k) ? VERT : '#fff', label: c.vus.has(C.k) ? nomCoin(C) : '', dx: C.dx, dy: C.dy }));
            info(S, [['Points extrêmes trouvés :', GRIS, 15], [`${c.vus.size} sur 5`, VERT, 20, 900]], { pas: 32 });
          },
          panneau: c => carnet({ convexe: true, poly: true, borne: true, extreme: true, sommets: c.vus.size, nouv: c.fait ? 'sommets' : '' }) }],
      texte: 'Retour à la mission. Le point <b>(350, 100)</b>, sur le bord bleu de la région (fraises).',
      q: { p: 'Est-ce un point extrême ?', colonne: true, o: [
        ['Non : c\'est le milieu de (400, 0) et (300, 200)', true, '½ × (400, 0) + ½ × (300, 200) = (350, 100) : il est à l\'intérieur d\'un segment de la région, donc pas extrême.'],
        ['Oui : il est sur le bord de la région', false, 'Être sur le bord ne suffit pas : (350, 100) est au milieu du segment de (400, 0) à (300, 200). Seuls les coins sont extrêmes.'],
        ['Non : il n\'est pas dans la région', false, 'Il y est : 2 × 350 + 100 = 800 ≤ 800, 350 + 2 × 100 = 550 ≤ 700, 100 ≤ 300. Mais il est au milieu de (400, 0) et (300, 200).']] },
      panneau: () => carnet({ convexe: true, poly: true, borne: true, extreme: true, sommets: 5 }),
      scene(S, r) {
        fondY(S);
        if (r.repondu) { S.dessine(P.seg(400, 0, 300, 200, { couleur: ENCRE, ep: 4 })); coinY(S, 'c1', { fond: ENCRE }); coinY(S, 'c2', { fond: ENCRE }); }
        S.dessine(P.point(350, 100, { r: 8, fond: r.repondu ? '#fff' : ORANGE, label: '(350, 100)', dx: -56, dy: 0 }));
        info(S, r.repondu ? [['(350, 100) = ½ (400, 0) + ½ (300, 200)', ENCRE, 16, 800], ['→ pas un point extrême', ROUGE, 16, 800]] : [['(350, 100) : 2 × 350 + 100 = 800', BLEU, 16], ['point extrême ?', GRIS, 15]], { pas: 32 });
      } },

    { titre: 'Trois sommets suffisent', source: 'Cours 1 · diapo 63',
      cours: [
        { texte: `${H.def('Théorème (diapo 63) :', 'soit S un ensemble convexe borné de ℝ<sup>n</sup> et S<sup>e</sup> ses points extrêmes. Tout x de S s\'écrit comme une <b>combinaison convexe</b> de n + 1 éléments de S<sup>e</sup>.')}
            Combinaison convexe : comme λx + (1 − λ)y, mais avec plus de points, des poids positifs de somme 1. Dans le plan, n = 2 : <b>trois sommets</b>.`,
          faire: 'Clique sur les deux points marqués.',
          action: { clic: TRI.map(t => t.k) },
          apres: 'Chaque point de la région est un « mélange » de trois sommets, avec des poids positifs de somme 1.',
          scene(S, c) {
            fondY(S);
            TRI.forEach(t => { if (c.vus.has(t.k)) S.dessine(P.poly(t.s, { fond: t.f, couleur: t.c, opacite: .75, ep: 2.5 })); });
            COINS.forEach(C => coinY(S, C.k, { r: 6, fond: '#fff' }));
            TRI.forEach(t => S.dessine(P.point(t.p[0], t.p[1], { k: t.k, r: 8, fond: c.vus.has(t.k) ? t.c : '#fff', label: `(${t.p[0]}, ${t.p[1]})`, dy: 26 })));
            const d = TRI.find(t => t.k === c.dernier);
            info(S, d ? [[`(${d.p[0]}, ${d.p[1]}) =`, ENCRE, 17, 800], [`${d.w[0]} × (${d.s[0]}) + ${d.w[1]} × (${d.s[1].join(', ')})`.replace('(0,0)', '(0, 0)'), d.c, 15, 800],
              [`+ ${d.w[2]} × (${d.s[2].join(', ')})`, d.c, 15, 800], ['poids ≥ 0, de somme 1', GRIS, 15]] : [['Clique sur un point.', GRIS, 15]], { pas: 30 });
          },
          panneau: c => carnet({ convexe: true, poly: true, borne: true, extreme: true, sommets: 5, th1: c.fait, nouv: 'th1' }) }],
      texte: 'Retour à la mission. Un programme linéaire à <b>trois variables</b> : sa région est un convexe borné de ℝ<sup>3</sup>.',
      q: { p: 'D\'après le théorème, avec combien de points extrêmes s\'écrit chacun de ses points ?', saisie: {
        verifier: NUM.nombre(4, 0, 'Le théorème dit n + 1 ; ici n = 3.'), essai: '4', aide: 'un nombre',
        ex: 'n = 3, donc n + 1 = 4 points extrêmes. Dans le plan (n = 2), il en faut 3 : les triangles du cours.' } },
      panneau: () => carnet({ convexe: true, poly: true, borne: true, extreme: true, sommets: 5, th1: true }),
      scene(S, r) {
        fondY(S);
        TRI.forEach(t => S.dessine(P.poly(t.s, { fond: t.f, couleur: t.c, opacite: .55, ep: 2 })));
        info(S, [['Dans ℝ² : n = 2 → 3 sommets', ENCRE, 16], [r.repondu ? 'Dans ℝ³ : n = 3 → 4 points' : 'Dans ℝ³ : n = 3 → ?', BRUN, 17, 800]], { pas: 34 });
      } },

    { titre: 'L\'optimum sur un sommet', source: 'Cours 1 · diapos 61 et 63',
      cours: [
        { texte: `Rappel de la diapo 63 : ${NUM.f('x = λy + (1 − λ)z ⇒ ∀a, ax ≤ max{ay, az}')}(λ entre 0 et 1). Avec a = (4, 5), ax est le profit
            4x<sub>A</sub> + 5x<sub>B</sub>. Prenons y = (300, 200) et z = (100, 300).`,
          faire: 'Fais glisser x de z à y.',
          action: { bouton: 'Faire glisser x sur le segment' },
          apres: 'Le profit va de 1900 à 2200 et ne dépasse jamais le meilleur des deux bouts, 2200. Un point qui n\'est pas un sommet ne fait donc jamais mieux que les sommets.',
          async scene(S, c) {
            fondY(S); S.dessine(P.seg(100, 300, 300, 200, { couleur: ENCRE, ep: 3.5 }));
            coinY(S, 'c3', { fond: ENCRE, label: 'z : 1900', dy: -16 });
            coinY(S, 'c2', { fond: ENCRE, label: 'y : 2200', dx: 44, dy: -8 });
            const m = S.dessine('<g></g>'), t = S.dessine('<g></g>');
            const poser = u => {
              const px = 100 + 200 * u, py = 300 - 100 * u;
              m.innerHTML = P.point(px, py, { r: 8, fond: ORANGE });
              t.innerHTML = NUM.t(500, 236, `x = (${Math.round(px)}, ${Math.round(py)})`, `font-size="17" font-weight="800" fill="${ENCRE}" text-anchor="start"`)
                + NUM.t(500, 270, `4x<A> + 5x<B> = ${Math.round(zY(px, py))}`, `font-size="20" font-weight="900" fill="${ROUGE}" text-anchor="start"`)
                + NUM.t(500, 304, '≤ max{2200, 1900} = 2200', `font-size="16" font-weight="700" fill="${GRIS}" text-anchor="start"`);
            };
            if (!c.anim) { if (c.fait) { S.dessine(P.point(200, 250, { r: 7, fond: ORANGE, label: '2050', dy: 28 })); } poser(c.fait ? 0.5 : 0); return; }
            await S.tween(3500, (k, u) => poser(u));
          },
          panneau: c => carnet({ convexe: true, poly: true, extreme: true, sommets: 5, th1: true, rappel: c.fait, nouv: 'rappel' }) },
        { texte: `${H.def('Théorème (diapo 63) :', 'si le polyèdre des solutions d\'un PL est <b>borné</b>, il existe au moins une solution optimale, et l\'une d\'elles est sur un point extrême.')}
            D'où le corollaire (diapo 61) : pour trouver l'optimum, il « suffit » d'examiner les points extrêmes. Sur la figure, l'objectif est le profit 4x<sub>A</sub> + 5x<sub>B</sub>.`,
          faire: 'Compare un polyèdre borné et un non borné.',
          action: { bascule: ['Borné : les yaourts', 'Non borné : le sucre seul'] },
          apres: ['Borné : l\'optimum existe, et il est sur un sommet, (300, 200), z = 2200.',
            'Non borné : en allant vers la droite, le profit grandit sans fin. Pas d\'optimum : le théorème demande un polyèdre borné.'],
          scene(S, c) {
            if (c.choix === 1) {
              bande(S); zLigne(S, P, 4, 5, 1600, { label: false }); zLigne(S, P, 4, 5, 2400, { label: false });
              info(S, [['max 4x<A> + 5x<B>', ROUGE, 17, 800], ['z grandit sans fin vers la droite', GRIS, 15], ['→ pas d\'optimum', ROUGE, 17, 800]], { pas: 30 });
              return;
            }
            fondY(S);
            if (c.choix === 0) { zLigne(S, P, 4, 5, 2200, { x0: 415, texte: 'z = 2200' }); coinY(S, 'c2', { r: 9, fond: ROUGE, label: '(300, 200)', dx: 46, dy: -8 }); }
            info(S, c.choix === 0 ? [['max 4x<A> + 5x<B> = 2200', ROUGE, 17, 800], ['sur un sommet : (300, 200)', GRIS, 15]] : [['Choisis un polyèdre.', GRIS, 15]], { pas: 30 });
          },
          panneau: c => carnet({ convexe: true, poly: true, extreme: true, sommets: 5, th1: true, rappel: true, th2: c.fait, nouv: 'th2' }) }],
      texte: 'Retour à la mission. Un autre objectif sur la région des yaourts : <b>max 3x<sub>A</sub> + x<sub>B</sub></b>.',
      q: { p: 'Avec le corollaire, quel est le maximum de 3x<sub>A</sub> + x<sub>B</sub> ?', saisie: {
        verifier: NUM.nombre(1200, 0, 'Calcule 3x_A + x_B aux cinq sommets et garde le plus grand.'), essai: '1200', aide: 'un nombre',
        ex: 'Aux sommets : (0, 0) → 0 ; (400, 0) → 1200 ; (300, 200) → 1100 ; (100, 300) → 600 ; (0, 300) → 300. Le maximum est <b>1200</b>, en (400, 0). La région est bornée : le théorème garantit qu\'il existe.' } },
      panneau: r => carnet({ convexe: true, poly: true, extreme: true, sommets: 5, th1: true, rappel: true, th2: true }),
      scene(S, r) {
        fondY(S);
        if (r.repondu) zLigne(S, P, 3, 1, 1200, { x0: 270, texte: 'z = 1200' });
        coinsLab(S, { rouge: r.repondu ? ['c1'] : [] });
        info(S, r.repondu ? [['max 3x<A> + x<B> = 1200', ROUGE, 17, 800], ['au sommet (400, 0)', GRIS, 15]] : [['max 3x<A> + x<B>', ROUGE, 17, 800], ['examine les cinq sommets', GRIS, 15]], { pas: 32 });
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais pourquoi l\'optimum des yaourts est sur un sommet.'
        + H.cle('la région réalisable d\'un PL est un <b>polyèdre convexe</b> : les solutions d\'un système fini d\'inégalités linéaires ; le segment entre deux de ses points y reste. '
          + 'Ses <b>points extrêmes</b> (sommets) ne sont à l\'intérieur d\'aucun segment. Si le polyèdre est <b>borné</b>, une solution optimale existe, et l\'une d\'elles est sur un point extrême : '
          + 'il « suffit » d\'examiner les sommets.'),
      panneau: () => carnet({ convexe: true, poly: true, extreme: true, sommets: 5, th1: true, rappel: true, th2: true }),
      scene(S) { fondY(S); coinsLab(S, { rouge: ['c2'] }); info(S, [['5 sommets à examiner', ENCRE, 17, 800], ['le meilleur : (300, 200), z = 2200', ROUGE, 16, 800]], { pas: 32 }); } }
  ]
});
}

/* ========================================================================================= m3-n5 · Vers le simplexe */
{
const P = PY;
const ALGO = ['Partir d\'un point extrême x', 'Arête où z monte ? Sinon STOP', 'Aller au point extrême y', 'Pas de y : non borné, STOP', 'x ← y, revenir en 2'];
const S_PTS = [{ k: 'p1', p: [100, 100] }, { k: 'p2', p: [300, 200] }, { k: 'p3', p: [380, 120] }];
const s1 = (a, b) => 800 - 2 * a - b;
const SAT = [{ k: 'v1', p: [400, 0], s: [0, 300, 300], C: 'C1' }, { k: 'v2', p: [300, 200], s: [0, 0, 100], C: 'C1, C2' }, { k: 'v3', p: [100, 300], s: [300, 0, 0], C: 'C2, C3' }];
const fondB = S => S.dessine('<rect x="0" y="0" width="900" height="420" fill="#fff"/>');
const bin = (n, m) => `(<span class="m3-bin"><span>${n}</span><span>${m}</span></span>)`;
function carnet(o = {}) {
  let a = '';
  if (o.std) a += H.champ('Forme standard', '… + s<sub>j</sub> = b<sub>j</sub>, s<sub>j</sub> ≥ 0', o.nouv === 'std' ? 'new' : '');
  if (o.s1) a += H.table(['Point', 's<sub>1</sub> = 800 − 2x<sub>A</sub> − x<sub>B</sub>'], o.s1);
  if (o.enum) a += H.champ('Tout énumérer', `${bin('n', 'm')} = n! / (m! (n − m)!)`, o.nouv === 'enum' ? 'new' : '');
  if (o.chiffres) a += H.table(['n, m', 'solutions', 'diapo'], [['50, 25', '≈ 10<sup>14</sup>', '4 ans'], ['60, 25', '≈ 5·10<sup>16</sup>', '98 ans']]);
  let b = '';
  if (o.algo != null) b += H.code(ALGO, o.algo);
  if (o.vis) b += H.table(['Sommet', 'z', 'saturées'], o.vis);
  if (o.sat) b += H.table(['Sommet', 's<sub>1</sub>', 's<sub>2</sub>', 's<sub>3</sub>', 'saturées'], o.sat);
  if (o.stop) b += H.champ('STOP', 'étape 2 optimal, 4 non borné', o.nouv === 'stop' ? 'new' : '');
  return (a ? H.env('data', 'Préparer le simplexe', 'diapos 65 à 67', a) : '') + (b ? H.env('trame', 'L\'algorithme géométrique', 'diapos 69 à 71', b) : '') + (o.vide ? H.vide(o.vide) : '');
}
const VIS = [['(0, 0)', '0', '—'], ['(400, 0)', '1600', 'C1'], ['(300, 200)', '2200', 'C1, C2']];
/* le chemin de l'algorithme sur les yaourts, sommets atteints */
function chemin(S, pts, o = {}) {
  for (let i = 0; i + 1 < pts.length; i++) S.dessine(P.fleche(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], { couleur: o.couleur || VERT, ep: 4 }));
}
const pion = (S, a, b) => S.dessine(P.point(a, b, { r: 10, fond: ORANGE }));
/* forme normale / forme standard de l'exemple du prof (diapo 66) ; les ajouts entre {} sont en rouge */
const rouge = t => t.split(/\{([^}]*)\}/).map((u, i) => i % 2 ? `<tspan fill="${ROUGE}">${NUM.indices(u)}</tspan>` : NUM.indices(u)).join('');
const ligneF = (x, y, t, taille = 16) => D.txt(x, y, rouge(t), `font-size="${taille}" font-weight="700" fill="${ENCRE}" text-anchor="start" xml:space="preserve" ${D.MONO}`);
const NORMALE = ['max z = 4x<1> + x<2>', 's. c.  2x<1> + x<2> ≤ 4', '        x<1> + 2x<2> ≤ 10', '              −x<2> ≤ −2', '       x<1>, x<2> ≥ 0'];
const STANDARD = ['max z = 4x<1> + x<2>{ + 0s<1> + 0s<2> + 0s<3>}', 's. c.  2x<1> + x<2>{ + s<1>} = 4', '        x<1> + 2x<2>{ + s<2>} = 10', '              −x<2>{ + s<3>} = −2', '       x<1>, x<2>{, s<1>, s<2>, s<3>} ≥ 0'];
function formes(S, n) {   // n : 1 = forme normale seule, 2 = les deux
  fondB(S);
  S.dessine(`<g><rect x="20" y="40" width="380" height="300" rx="16" fill="#fff" stroke="#d6deee" stroke-width="2"/>${NUM.t(40, 74, 'Forme normale', `font-size="17" font-weight="800" fill="${CYAN}" text-anchor="start"`)}`
    + NORMALE.map((l, i) => ligneF(40, 120 + i * 40, l)).join('') + '</g>');
  S.dessine(`<g><rect x="420" y="40" width="460" height="300" rx="16" fill="${n >= 2 ? '#fff' : '#f7f9fd'}" stroke="#d6deee" stroke-width="2"/>${NUM.t(440, 74, 'Forme standard', `font-size="17" font-weight="800" fill="${n >= 2 ? ROUGE : PALE}" text-anchor="start"`)}`
    + (n >= 2 ? STANDARD.map((l, i) => ligneF(440, 120 + i * 40, l, 15)).join('') : NUM.t(650, 200, '?', `font-size="40" font-weight="900" fill="${PALE}"`)) + '</g>');
  S.dessine(NUM.t(450, 380, 'L\'exemple du prof (diapo 66)', `font-size="15" font-weight="700" fill="${GRIS}"`));
}

JEU.niveau('m3-n5', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'La région des yaourts : variables s_j de la forme standard, nombre de solutions à énumérer, et l\'algorithme géométrique qui va de sommet en sommet',
  astuce: 'Lis « Le cours » et fais ce qu\'il demande sur la figure. Le carnet, à droite, garde ce que tu as trouvé. Flèches ← → pour avancer ou reculer.',
  init: cadres,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le dessin marche avec deux variables. Avec 50 variables, impossible de dessiner : il faut un algorithme, le <b>simplexe</b> (Cours 2).
        La fin du Cours 1 le prépare en trois idées : la <b>forme standard</b>, pourquoi on n'<b>énumère</b> pas tous les sommets, et
        l'<b>algorithme géométrique</b>, qui va de sommet en sommet.
        <p><b>Ta mission :</b> faire tourner cet algorithme sur les yaourts, et comprendre ses deux façons de s'arrêter.</p>`,
      panneau: () => carnet({ vide: 'Le carnet se remplira au fil des étapes.' }),
      async scene(S, r) {
        fondY(S); const g = S.dessine('<g></g>');
        COINS.forEach(C => g.insertAdjacentHTML('beforeend', P.point(C.p[0], C.p[1], { r: 7, fond: ORANGE })));
        info(S, [['De sommet en sommet,', ENCRE, 17, 800], ['en faisant monter z = 4x<A> + 5x<B>,', ENCRE, 17, 800], ['jusqu\'à l\'optimum.', GRIS, 15]], { pas: 30 });
        if (r.anim) await S.apparait(g, 700);
      } },

    { titre: 'La forme standard', source: 'Cours 1 · diapos 65 et 66',
      cours: [
        { texte: `Forme standard (diapo 65) : chaque contrainte « ≤ » devient une <b>égalité</b> grâce à une variable s<sub>j</sub> ≥ 0 :
            ${NUM.f('a<sub>1j</sub>x<sub>1</sub> + … + a<sub>nj</sub>x<sub>n</sub> + s<sub>j</sub> = b<sub>j</sub>, s<sub>j</sub> ≥ 0')}Pour les fraises : 2x<sub>A</sub> + x<sub>B</sub> + s<sub>1</sub> = 800.`,
          faire: 'Clique sur les trois points pour calculer s₁.',
          action: { clic: S_PTS.map(s => s.k) },
          apres: `s<sub>1</sub> est ce qui reste des 800 kg de fraises. s<sub>1</sub> ≥ 0 revient à 2x<sub>A</sub> + x<sub>B</sub> ≤ 800 : en (380, 120), s<sub>1</sub> = −80 &lt; 0,
            le point est hors de la région. (Le Cours 2, diapo 14, appellera les s<sub>j</sub> <b>variables d'écart</b>.)`,
          scene(S, c) {
            fondY(S);
            S_PTS.forEach(({ k, p }) => S.dessine(P.point(p[0], p[1], { k, r: 8, fond: c.vus.has(k) ? (s1(...p) >= 0 ? VERT : ROUGE) : '#fff', label: `(${p[0]}, ${p[1]})`, dx: { p1: 0, p2: 46, p3: 46 }[k], dy: { p1: -16, p2: -8, p3: 4 }[k] })));
            const d = S_PTS.find(s => s.k === c.dernier);
            if (!d) { info(S, [['2x<A> + x<B> + s<1> = 800', BLEU, 18, 800], ['Clique sur un point.', GRIS, 15]], { pas: 32 }); return; }
            const v = s1(...d.p);
            info(S, [[`Point (${d.p[0]}, ${d.p[1]})`, GRIS, 15], [`s<1> = 800 − 2 × ${d.p[0]} − ${d.p[1]}`, ENCRE, 17, 800],
              [v > 0 ? `s<1> = ${v} ≥ 0 ✓` : v === 0 ? 's<1> = 0 : plus de fraises' : `s<1> = −${-v} < 0 ✗`, v >= 0 ? VERT : ROUGE, 18, 800]], { pas: 32 });
          },
          panneau: c => carnet({ std: true, nouv: 'std', s1: S_PTS.filter(s => c.vus.has(s.k)).map(s => [`(${s.p[0]}, ${s.p[1]})`, NUM.n(s1(...s.p))]) }) },
        { texte: 'L\'exemple du prof (diapo 66) : trois contraintes, donc trois variables s<sub>1</sub>, s<sub>2</sub>, s<sub>3</sub>. Elles ont un coefficient <b>0</b> dans z. La forme standard servira dans l\'algorithme du simplexe.',
          faire: 'Passe de la forme normale à la forme standard.',
          action: { bascule: ['Forme normale', 'Forme standard'] },
          apres: ['Trois contraintes « ≤ ». La troisième, −x<sub>2</sub> ≤ −2, est x<sub>2</sub> ≥ 2 réécrite en « ≤ » (diapo 44).',
            'Chaque contrainte reçoit son s<sub>j</sub> (en rouge) et devient une égalité ; z gagne + 0s<sub>1</sub> + 0s<sub>2</sub> + 0s<sub>3</sub> ; tous les s<sub>j</sub> sont ≥ 0.'],
          scene(S, c) { formes(S, c.choix === 1 || c.fait ? 2 : 1); },
          panneau: () => carnet({ std: true, s1: S_PTS.map(s => [`(${s.p[0]}, ${s.p[1]})`, NUM.n(s1(...s.p))]) }) }],
      texte: 'Retour à la mission. En forme standard, le lait des yaourts devient <b>x<sub>A</sub> + 2x<sub>B</sub> + s<sub>2</sub> = 700</b>.',
      q: { p: 'Combien vaut s<sub>2</sub> pour la production (400, 0) ?', saisie: {
        verifier: NUM.nombre(300, 0, 'Remplace : 400 + 2 × 0 + s_2 = 700.'), essai: '300', aide: 's_2 = ?',
        ex: '400 + 2 × 0 + s<sub>2</sub> = 700, donc s<sub>2</sub> = 300 ≥ 0 : il reste 300 kg de lait.' } },
      panneau: () => carnet({ std: true, s1: S_PTS.map(s => [`(${s.p[0]}, ${s.p[1]})`, NUM.n(s1(...s.p))]) }),
      scene(S, r) {
        fondY(S); coinY(S, 'c1', { r: 9, fond: r.repondu ? VERT : '#fff', label: '(400, 0)', dx: 34, dy: -12 });
        info(S, [['x<A> + 2x<B> + s<2> = 700', BRUN, 18, 800], ['400 + 2 × 0 + s<2> = 700', ENCRE, 16], [r.repondu ? 's<2> = 300' : 's<2> = ?', r.repondu ? VERT : GRIS, 18, 800]], { pas: 32 });
      } },

    { titre: 'Tout énumérer ?', source: 'Cours 1 · diapo 67',
      cours: [
        { texte: `Première idée (diapo 67) : 1. énumérer les solutions de base admissibles ; 2. calculer c<sup>T</sup>x pour chacune ; 3. garder la meilleure
            (la plus petite pour un min). Les solutions de base sont aux sommets (diapo 72). Pour n variables et m contraintes, il faut en considérer
            ${NUM.f(`${bin('n', 'm')} = ${NUM.frac('n!', 'm! (n − m)!')}`)}le nombre de façons de choisir m éléments parmi n.`,
          faire: 'Énumère les choix pour n = 4 et m = 2.',
          action: { bouton: 'Énumérer' },
          apres: `Six façons de choisir 2 éléments parmi 4 ; la formule donne bien ${bin(4, 2)} = 4! / (2! × 2!) = 24 / 4 = 6.`,
          async scene(S, c) {
            fondB(S);
            S.dessine(NUM.t(450, 50, 'Choisir m = 2 éléments parmi n = 4', `font-size="18" font-weight="800" fill="${ENCRE}"`));
            [1, 2, 3, 4].forEach((v, i) => S.dessine(NUM.noeud(300 + i * 100, 105, `x<${v}>`, { r: 24, couleur: CYAN })));
            const PAIRES = [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]];
            const g = S.dessine('<g></g>'), f = S.dessine('<g></g>');
            const boite = (p, i) => `<g><rect x="${165 + (i % 3) * 200}" y="${160 + Math.floor(i / 3) * 62}" width="170" height="46" rx="12" fill="#ecfeff" stroke="${CYAN}" stroke-width="2"/>`
              + NUM.t(250 + (i % 3) * 200, 189 + Math.floor(i / 3) * 62, `{x<${p[0]}>, x<${p[1]}>}`, `font-size="17" font-weight="800" fill="${ENCRE}"`) + '</g>';
            const fin = () => { f.innerHTML = NUM.t(450, 320, '6 choix', `font-size="22" font-weight="900" fill="${CYAN}"`)
              + NUM.t(450, 356, '4! / (2! × 2!) = 24 / 4 = 6', `font-size="17" font-weight="800" fill="${ENCRE}" ${D.MONO}`); };
            if (!c.anim) { if (c.fait) { g.innerHTML = PAIRES.map(boite).join(''); fin(); } return; }
            for (let i = 0; i < PAIRES.length; i++) { g.insertAdjacentHTML('beforeend', boite(PAIRES[i], i)); await S.pause(450); }
            fin();
          },
          panneau: c => carnet({ std: true, enum: c.fait, nouv: 'enum' }) },
        { texte: 'Ce nombre <b>explose</b> quand n et m grandissent (diapo 67).',
          faire: 'Regarde les deux exemples du prof.',
          action: { bascule: ['n = 50, m = 25', 'n = 60, m = 25'] },
          apres: ['Environ 10<sup>14</sup> solutions (exactement 126 410 606 437 752) : 4 ans de calcul, d\'après la diapo.',
            `Environ 5 × 10<sup>16</sup> solutions : 98 ans, d'après la diapo. Remarque : 10<sup>14</sup> en 4 ans, c'est 10<sup>6</sup> solutions par seconde ;
             à cette vitesse, 5 × 10<sup>16</sup> demanderait environ 1 600 ans. Les deux durées de la diapo ne sont pas calculées à la même vitesse ;
             retiens surtout que tout énumérer est hors de portée.`],
          scene(S, c) {
            fondB(S);
            const bloc = (i, y) => {
              const vu = c.vus.has(i), ici = c.choix === i;
              const T = [['n = 50, m = 25', '126 410 606 437 752', '≈ 10¹⁴ solutions', '4 ans (diapo 67)'], ['n = 60, m = 25', '51 915 437 974 328 292', '≈ 5 × 10¹⁶ solutions', '98 ans (diapo 67)']][i];
              return `<g opacity="${vu ? (ici ? 1 : .45) : .15}"><rect x="40" y="${y}" width="820" height="150" rx="16" fill="${ici ? '#ecfeff' : '#f7f9fd'}" stroke="${ici ? CYAN : '#d6deee'}" stroke-width="2"/>`
                + NUM.t(70, y + 36, T[0], `font-size="18" font-weight="800" fill="${CYAN}" text-anchor="start"`)
                + NUM.t(70, y + 84, vu ? T[1] : '?', `font-size="30" font-weight="900" fill="${ENCRE}" text-anchor="start" ${D.MONO}`)
                + NUM.t(70, y + 124, vu ? T[2] : '', `font-size="16" font-weight="700" fill="${GRIS}" text-anchor="start"`)
                + NUM.t(830, y + 84, vu ? T[3] : '', `font-size="22" font-weight="900" fill="${ROUGE}" text-anchor="end"`) + '</g>';
            };
            S.dessine(`<g>${bloc(0, 40)}${bloc(1, 220)}</g>`);
          },
          panneau: c => carnet({ std: true, enum: true, chiffres: c.fait }) }],
      texte: 'Retour à la mission. Un petit programme linéaire : <b>n = 6</b> et <b>m = 3</b>.',
      q: { p: 'Combien de solutions la recherche gloutonne doit-elle considérer ?', saisie: {
        verifier: NUM.nombre(20, 0, 'Calcule 6! / (3! × 3!).'), essai: '20', aide: 'un nombre',
        ex: `${bin(6, 3)} = 6! / (3! × 3!) = 720 / 36 = 20.` } },
      panneau: () => carnet({ std: true, enum: true, chiffres: true }),
      scene(S, r) {
        fondB(S);
        S.dessine(NUM.t(450, 110, 'n = 6, m = 3', `font-size="24" font-weight="900" fill="${CYAN}"`));
        S.dessine(NUM.t(450, 190, '6! / (3! × (6 − 3)!)', `font-size="22" font-weight="800" fill="${ENCRE}" ${D.MONO}`));
        S.dessine(NUM.t(450, 260, r.repondu ? '= 720 / 36 = 20' : '= ?', `font-size="24" font-weight="900" fill="${r.repondu ? VERT : PALE}" ${D.MONO}`));
      } },

    { titre: 'L\'algorithme géométrique', source: 'Cours 1 · diapos 69 à 71',
      cours: [
        { texte: `L'algorithme de la diapo 69 (carnet). 1. Partir d'un point extrême : <b>(0, 0)</b>, z = 0. 2. Chercher une arête le long de laquelle
            l'objectif augmente : les deux arêtes de (0, 0) conviennent (flèches vertes) ; le cours suit l'axe x<sub>A</sub>. 3. Aller jusqu'au point extrême suivant.`,
          faire: 'Lance l\'algorithme.',
          action: { bouton: 'Sommet suivant' },
          apres: `En (400, 0), z = 4 × 400 = 1600. La contrainte C1 des fraises est <b>saturée</b> : c'est une égalité, 2 × 400 + 0 = 800, tout le stock est
            utilisé. <b>Erreur de la diapo 70</b> : la droite pointillée qui passe par ce sommet est étiquetée « 4x<sub>A</sub> + 5x<sub>B</sub> = 2000 » ;
            en (400, 0), le calcul donne 1600.`,
          async scene(S, c) {
            fondY(S);
            const fin = () => { zLigne(S, P, 4, 5, 1600, { x0: 100, texte: 'z = 1600' });
              info(S, [['(400, 0) : z = 1600', ROUGE, 18, 800], ['C1 saturée : 2 × 400 + 0 = 800', BLEU, 15], ['diapo 70 : « = 2000 » est une erreur', GRIS, 15]], { pas: 30 }); };
            if (!c.anim) {
              if (c.fait) { chemin(S, [[0, 0], [400, 0]]); pion(S, 400, 0); fin(); return; }
              S.dessine(P.fleche(0, 0, 110, 0, { couleur: '#84cc16', ep: 4 })); S.dessine(P.fleche(0, 0, 0, 110, { couleur: '#84cc16', ep: 4 }));
              pion(S, 0, 0); info(S, [['Départ : (0, 0), z = 0', ENCRE, 18, 800], ['deux arêtes : z monte sur les deux', GRIS, 15]], { pas: 30 });
              return;
            }
            const g = S.dessine('<g></g>'), t = S.dessine('<g></g>');
            await S.tween(1800, k => {
              const a = 400 * k;
              g.innerHTML = P.fleche(0, 0, Math.max(a, 1), 0, { couleur: VERT, ep: 4 }) + P.point(a, 0, { r: 10, fond: ORANGE });
              t.innerHTML = NUM.t(500, 236, `z = 4 × ${Math.round(a)} = ${Math.round(4 * a)}`, `font-size="20" font-weight="900" fill="${ROUGE}" text-anchor="start"`);
            });
            t.innerHTML = ''; fin();
          },
          panneau: c => carnet({ algo: c.fait ? 2 : 0, vis: VIS.slice(0, c.fait ? 2 : 1) }) },
        { texte: 'Étape 5 : x ← y, et retour à l\'étape 2. De (400, 0), deux arêtes : revenir vers (0, 0) fait <b>baisser</b> z (flèche bleue) ; longer la droite des fraises le fait <b>monter</b> (flèche verte).',
          faire: 'Continue.',
          action: { bouton: 'Sommet suivant' },
          apres: 'En (300, 200), z = 2200 : <b>C1 et C2 sont saturées</b>, 2 × 300 + 200 = 800 et 300 + 2 × 200 = 700 (diapo 71).',
          async scene(S, c) {
            fondY(S); chemin(S, [[0, 0], [400, 0]]);
            const fin = () => { zLigne(S, P, 4, 5, 2200, { x0: 415, texte: 'z = 2200' });
              info(S, [['(300, 200) : z = 2200', ROUGE, 18, 800], ['C1 : 2 × 300 + 200 = 800', BLEU, 15], ['C2 : 300 + 2 × 200 = 700', BRUN, 15]], { pas: 30 }); };
            if (!c.anim) {
              if (c.fait) { chemin(S, [[400, 0], [300, 200]]); pion(S, 300, 200); fin(); return; }
              S.dessine(P.fleche(400, 0, 290, 0, { couleur: BLEU, ep: 4 })); S.dessine(P.fleche(400, 0, 350, 100, { couleur: '#84cc16', ep: 4 }));
              pion(S, 400, 0); info(S, [['En (400, 0), z = 1600', ENCRE, 18, 800], ['vers (0, 0) : z baisse', BLEU, 15], ['le long de C1 : z monte', VERT, 15]], { pas: 30 });
              return;
            }
            const g = S.dessine('<g></g>'), t = S.dessine('<g></g>');
            await S.tween(1800, k => {
              const a = 400 - 100 * k, b = 200 * k;
              g.innerHTML = (k > .02 ? P.fleche(400, 0, a, b, { couleur: VERT, ep: 4 }) : '') + P.point(a, b, { r: 10, fond: ORANGE });
              t.innerHTML = NUM.t(500, 236, `z = ${Math.round(zY(a, b))}`, `font-size="20" font-weight="900" fill="${ROUGE}" text-anchor="start"`);
            });
            t.innerHTML = ''; fin();
          },
          panneau: c => carnet({ algo: c.fait ? 2 : 4, vis: VIS.slice(0, c.fait ? 3 : 2) }) },
        { texte: 'Étape 2 encore : de (300, 200), deux arêtes partent, vers (400, 0) et vers (100, 300). L\'une d\'elles fait-elle monter z ?',
          faire: 'Clique sur les deux sommets voisins.',
          action: { clic: ['c1', 'c3'] },
          apres: 'Les deux font baisser z (1600 et 1900 &lt; 2200) : aucune arête ne fait monter l\'objectif, <b>(300, 200) est optimal, STOP</b>. Trois sommets visités sur cinq, sans tout énumérer.',
          scene(S, c) {
            fondY(S); chemin(S, [[0, 0], [400, 0], [300, 200]]);
            [['c1', 400, 0], ['c3', 100, 300]].forEach(([k, a, b]) => { if (c.vus.has(k)) S.dessine(P.fleche(300, 200, 300 + (a - 300) * .55, 200 + (b - 200) * .55, { couleur: BLEU, ep: 4 })); });
            pion(S, 300, 200);
            coinY(S, 'c1', { k: 'c1', r: 8, fond: c.vus.has('c1') ? BLEU : '#fff', label: c.vus.has('c1') ? 'z = 1600' : '', dx: 40, dy: -12 });
            coinY(S, 'c3', { k: 'c3', r: 8, fond: c.vus.has('c3') ? BLEU : '#fff', label: c.vus.has('c3') ? 'z = 1900' : '', dx: 22, dy: -16 });
            const L = [['En (300, 200), z = 2200', ENCRE, 17, 800]];
            if (c.vus.has('c1')) L.push(['vers (400, 0) : z = 1600 < 2200', BLEU, 15]);
            if (c.vus.has('c3')) L.push(['vers (100, 300) : z = 1900 < 2200', BLEU, 15]);
            if (c.fait) L.push(['→ STOP : (300, 200) est optimal', VERT, 17, 800]);
            info(S, L, { pas: 30 });
          },
          panneau: c => carnet({ algo: 1, vis: VIS }) }],
      texte: 'Retour à la mission. Au départ, en (0, 0), l\'algorithme aurait pu suivre l\'<b>autre</b> arête : l\'axe x<sub>B</sub>.',
      q: { p: 'Par quels sommets serait-il passé ?', colonne: true, o: [
        ['(0, 0) → (0, 300) → (100, 300) → (300, 200), STOP', true, 'z : 0 → 1500 → 1900 → 2200. À chaque sommet, une arête fait encore monter z, jusqu\'à (300, 200) où aucune ne le fait. Même optimum, par l\'autre côté.'],
        ['(0, 0) → (0, 300) → (300, 200), STOP', false, 'On se déplace le long des <b>arêtes</b> : de (0, 300), l\'arête suivante mène à (100, 300) (z : 1500 → 1900), pas directement à (300, 200).'],
        ['(0, 0) → (0, 300) → (100, 300), STOP', false, 'De (100, 300), l\'arête vers (300, 200) fait encore monter z (1900 → 2200) : pas de STOP.']] },
      panneau: r => carnet({ algo: 1, vis: VIS }),
      scene(S, r) {
        fondY(S);
        if (r.repondu) { chemin(S, [[0, 0], [0, 300], [100, 300], [300, 200]]); pion(S, 300, 200); }
        else { S.dessine(P.fleche(0, 0, 0, 110, { couleur: '#84cc16', ep: 4 })); pion(S, 0, 0); }
        COINS.slice(1).forEach(C => coinY(S, C.k, { r: 6, fond: '#fff', label: `${nomCoin(C)} : ${zY(...C.p)}`, dx: { c1: -74, c2: -80, c3: 40, c4: 62 }[C.k], dy: { c1: -14, c2: 24, c3: -16, c4: 22 }[C.k] }));
        info(S, r.repondu ? [['z : 0 → 1500 → 1900 → 2200', ROUGE, 17, 800], ['STOP en (300, 200)', VERT, 16, 800]] : [['Départ : (0, 0), le long de x<B>', ENCRE, 16, 800], ['puis toujours une arête où z monte', GRIS, 15]], { pas: 30 });
      } },

    { titre: 'Contraintes saturées', source: 'Cours 1 · diapos 65, 70 et 71',
      cours: [
        { texte: 'Une contrainte est <b>saturée</b> en un point quand elle y est une <b>égalité</b>. En forme standard, c\'est son s<sub>j</sub> qui vaut <b>0</b>. On note C1 les fraises, C2 le lait, C3 le sucre.',
          faire: 'Clique sur les trois sommets.',
          action: { clic: SAT.map(s => s.k) },
          apres: 'En (400, 0), seul s<sub>1</sub> = 0 : C1 saturée. En (300, 200), s<sub>1</sub> = s<sub>2</sub> = 0 : C1 et C2 saturées, comme sur la diapo 71. En (100, 300) : C2 et C3.',
          scene(S, c) {
            fondY(S);
            SAT.forEach(V => S.dessine(P.point(V.p[0], V.p[1], { k: V.k, r: 8, fond: c.vus.has(V.k) ? ROUGE : '#fff', label: `(${V.p[0]}, ${V.p[1]})`,
              dx: { v1: 34, v2: 46, v3: 22 }[V.k], dy: { v1: -12, v2: -8, v3: -14 }[V.k] })));
            const d = SAT.find(V => V.k === c.dernier);
            info(S, d ? [[`(${d.p[0]}, ${d.p[1]})`, GRIS, 15], [`s<1> = ${d.s[0]}, s<2> = ${d.s[1]}, s<3> = ${d.s[2]}`, ENCRE, 17, 800], [`saturées : ${d.C}`, ROUGE, 17, 800]]
              : [['Clique sur un sommet.', GRIS, 15]], { pas: 32 });
          },
          panneau: c => carnet({ algo: 1, vis: VIS, sat: SAT.filter(V => c.vus.has(V.k)).map(V => [`(${V.p[0]}, ${V.p[1]})`, ...V.s.map(String), V.C]) }) }],
      texte: 'Retour à la mission. La production <b>(200, 250)</b> du niveau 2.',
      q: { p: 'Quelle contrainte sature-t-elle ?', colonne: true, o: [
        ['C2, le lait : 200 + 2 × 250 = 700, s<sub>2</sub> = 0', true, 'Tout le lait est utilisé. Les autres ne sont pas saturées : s<sub>1</sub> = 800 − 650 = 150 et s<sub>3</sub> = 300 − 250 = 50.'],
        ['C1, les fraises', false, '2 × 200 + 250 = 650 &lt; 800 : s<sub>1</sub> = 150, il reste des fraises.'],
        ['C3, le sucre', false, '250 &lt; 300 : s<sub>3</sub> = 50, il reste du sucre.']] },
      panneau: () => carnet({ algo: 1, vis: VIS, sat: SAT.map(V => [`(${V.p[0]}, ${V.p[1]})`, ...V.s.map(String), V.C]) }),
      scene(S, r) {
        fondY(S);
        if (r.repondu) S.dessine(P.droite(1, 2, 700, { couleur: ORANGE, ep: 6 }));
        S.dessine(P.point(200, 250, { r: 8, fond: r.repondu ? ORANGE : '#fff', label: '(200, 250)', dy: 28 }));
        info(S, r.repondu ? [['s<1> = 150, s<2> = 0, s<3> = 50', ENCRE, 17, 800], ['saturée : C2 (lait)', ROUGE, 17, 800]] : [['(200, 250) :', GRIS, 15], ['s<1>, s<2>, s<3> = ?', ENCRE, 17, 800]], { pas: 32 });
      } },

    { titre: 'Deux façons de s\'arrêter', source: 'Cours 1 · diapos 58 et 69',
      cours: [
        { texte: 'L\'algorithme s\'arrête de deux façons (diapo 69) : à l\'<b>étape 2</b>, aucune arête ne fait monter l\'objectif, x est <b>optimal</b> ; à l\'<b>étape 4</b>, l\'arête monte sans fin sans point extrême au bout, le problème est <b>non borné</b>.',
          faire: 'Regarde les deux arrêts.',
          action: { bascule: ['Les yaourts', 'max x + 2y (diapo 58)'] },
          apres: ['De (300, 200), les deux arêtes font baisser z : STOP à l\'étape 2, (300, 200) est optimal.',
            'De (3, 0), l\'algorithme va en (5, 0) (z : 3 → 5). Puis l\'arête x = 5 monte sans fin, et z avec elle : pas de point extrême suivant, STOP à l\'étape 4, non borné.'],
          scene(S, c) {
            if (c.choix === 1) {
              dessin57(S); prog(S, TITRE_57, lignes57(['max', 'x + 2y']));
              S.dessine(Q.fleche(3, 0, 5, 0, { couleur: VERT, ep: 4 })); S.dessine(Q.fleche(5, 0, 5, 7.6, { couleur: ROUGE, ep: 4 }));
              S.dessine(Q.point(5, 0, { r: 9, fond: ORANGE, label: '(5, 0)', dy: 24 })); S.dessine(Q.point(3, 0, { r: 6, fond: '#fff', label: '(3, 0)', dy: 24 }));
              info(S, [['De (5, 0) : l\'arête x = 5', GRIS, 15], ['monte sans fin, z aussi', ENCRE, 16, 800], ['→ STOP (étape 4) : non borné', ROUGE, 17, 800]], { pas: 30 });
              return;
            }
            fondY(S);
            if (c.choix === 0) { chemin(S, [[0, 0], [400, 0], [300, 200]]); pion(S, 300, 200); }
            info(S, c.choix === 0 ? [['De (300, 200) : les deux arêtes', GRIS, 15], ['font baisser z', ENCRE, 16, 800], ['→ STOP (étape 2) : optimal', VERT, 17, 800]] : [['Choisis un exemple.', GRIS, 15]], { pas: 30 });
          },
          panneau: c => carnet({ algo: c.choix === 1 ? 3 : 1, vis: VIS, stop: c.fait, nouv: 'stop' }) }],
      texte: 'Retour à la mission. Même région que la diapo 58, objectif <b>max x</b> (diapo 60). L\'algorithme part de (3, 0) et va en (5, 0) : z passe de 3 à 5.',
      q: { p: 'Que fait-il ensuite ?', colonne: true, o: [
        ['STOP à l\'étape 2 : (5, 0) est optimal, z = 5', true, 'Le long de l\'arête x = 5, z = x reste égal à 5 : il n\'augmente pas. Vers (3, 0), il baisse. Aucune arête ne fait monter z. (Les points (5, y) sont aussi optimaux : l\'infinité de solutions du niveau 3.)'],
        ['STOP à l\'étape 4 : le problème est non borné', false, 'L\'arête x = 5 monte sans fin, mais z = x n\'augmente pas le long d\'elle : ce n\'est pas une arête où l\'objectif augmente.'],
        ['Il revient en (3, 0)', false, 'z passerait de 5 à 3 : l\'algorithme ne prend que des arêtes où l\'objectif augmente.']] },
      panneau: () => carnet({ algo: 1, vis: VIS, stop: true }),
      scene(S, r) {
        dessin57(S); prog(S, TITRE_57, lignes57(['max', 'x']));
        S.dessine(Q.fleche(3, 0, 5, 0, { couleur: VERT, ep: 4 }));
        if (r.repondu) bord5(S);
        S.dessine(Q.point(5, 0, { r: 9, fond: ORANGE, label: '(5, 0)', dy: 24 })); S.dessine(Q.point(3, 0, { r: 6, fond: '#fff', label: '(3, 0)', dy: 24 }));
        info(S, r.repondu ? [['le long de x = 5 : z reste 5', GRIS, 15], ['→ STOP (étape 2) : optimal', VERT, 17, 800]] : [['max x : en (5, 0), z = 5', ENCRE, 16, 800], ['une arête où z augmente ?', GRIS, 15]], { pas: 30 });
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Bilan du cours (diapo 72) : en 2 dimensions, les contraintes d\'un PL définissent un <b>polygone convexe</b> ; les solutions de base sont à ses <b>sommets</b>. '
        + 'En N dimensions, c\'est un <b>polytope convexe</b> : {x ∈ ℝ<sup>n</sup> | Ax ≤ b}, A ∈ ℝ<sup>m×n</sup>, b ∈ ℝ<sup>m</sup>.'
        + H.cle('la <b>forme standard</b> ajoute un s<sub>j</sub> ≥ 0 par contrainte pour en faire une égalité (s<sub>j</sub> = 0 : contrainte saturée). '
          + 'Tout énumérer coûte ' + bin('n', 'm') + ' solutions : cela explose. L\'<b>algorithme géométrique</b> va de sommet en sommet le long des arêtes, '
          + 'tant que l\'objectif augmente ; il s\'arrête à l\'optimum (étape 2) ou conclut que le problème est non borné (étape 4). C\'est l\'idée du simplexe (Cours 2).'),
      panneau: () => carnet({ std: true, enum: true, algo: 1, vis: VIS, stop: true }),
      scene(S) {
        fondY(S); chemin(S, [[0, 0], [400, 0], [300, 200]]); pion(S, 300, 200);
        info(S, [['En 2 dimensions : un polygone convexe', ENCRE, 16, 800], ['En N dimensions : un polytope convexe', ENCRE, 16, 800], ['{x ∈ ℝⁿ | Ax ≤ b}', CYAN, 18, 800]], { pas: 32 });
      } }
  ]
});
}

/* ========================================================================================= m3-n6 · La boîte à outils Python */
{
const OUTILS = [
  { k: 'numpy', nom: 'NumPy', sous: 'calcul, ndarray', x: 500, y: 24, c: '#4d77cf' },
  { k: 'matplotlib', nom: 'Matplotlib', sous: 'visualisations', x: 692, y: 24, c: '#11557c' },
  { k: 'pyplot', nom: 'pyplot', sous: 'tracer comme Matlab', x: 500, y: 90, c: '#11557c' },
  { k: 'seaborn', nom: 'Seaborn', sous: 'graphiques statistiques', x: 692, y: 90, c: '#4c72b0' },
  { k: 'pandas', nom: 'pandas', sous: 'analyser des données', x: 500, y: 156, c: '#150458' },
  { k: 'anaconda', nom: 'Anaconda', sous: 'distribution, conda', x: 692, y: 156, c: '#3eb049' }];
/* la boîte à outils : o.vus = outils connus (éclairés), o.clic = cartes cliquables, o.marque = carte entourée */
function boite(S, o = {}) {
  S.dessine(`<g>${OUTILS.map(T => { const on = (o.vus || []).includes(T.k), m = o.marque === T.k;
    return `<g ${o.clic ? `data-k="${T.k}"` : ''}><rect class="cadre" x="${T.x}" y="${T.y}" width="180" height="56" rx="12" fill="${on ? '#fff' : '#f1f5f9'}" stroke="${m ? ROUGE : on ? T.c : '#cbd5e1'}" stroke-width="${m ? 4 : 2}"/>`
      + `<rect x="${T.x + 4}" y="${T.y + 8}" width="6" height="40" rx="3" fill="${on ? T.c : '#cbd5e1'}"/>`
      + NUM.t(T.x + 95, T.y + 24, T.nom, `font-size="16" font-weight="800" fill="${on ? T.c : PALE}"`)
      + NUM.t(T.x + 95, T.y + 44, on ? T.sous : '?', `font-size="13" font-weight="600" fill="${on ? GRIS : PALE}"`) + '</g>'; }).join('')}</g>`);
}
const info6 = (S, lignes, o = {}) => info(S, lignes, { x: 506, y: 262, ...o });
const cellule = (x, y, v, o = {}) => `<g><rect x="${x}" y="${y}" width="${o.w || 56}" height="${o.h || 40}" rx="6" fill="${o.fond || '#eff6ff'}" stroke="${o.coul || '#4d77cf'}" stroke-width="2" ${o.pointille ? 'stroke-dasharray="6 5"' : ''}/>`
  + NUM.t(x + (o.w || 56) / 2, y + (o.h || 40) / 2 + 6, String(v), `font-size="${o.taille || 17}" font-weight="800" fill="${o.texte || ENCRE}" ${D.MONO}`) + '</g>';
const rangee = (x, y, vals, o = {}) => vals.map((v, i) => cellule(x + i * (o.w || 56), y, v, o)).join('');
const BOUCLE = ['>>> c = []', '>>> for i in range(len(a)):', '...     c.append(a[i]*b[i])', '...', '>>> c', '[4, 10, 18]'];
const VECTO = ['>>> c = a * b', '>>> c', 'array([ 4, 10, 18])'];
const DESC = {
  matplotlib: [['Matplotlib (diapo 78)', '#11557c', 17, 800], ['bibliothèque complète pour créer', ENCRE, 15], ['des visualisations statiques,', ENCRE, 15], ['animées et interactives en Python', ENCRE, 15]],
  pyplot: [['matplotlib.pyplot (diapo 79)', '#11557c', 17, 800], ['des fonctions qui font travailler', ENCRE, 15], ['matplotlib comme Matlab ; chacune', ENCRE, 15], ['modifie une figure', ENCRE, 15]],
  seaborn: [['Seaborn (diapo 80)', '#4c72b0', 17, 800], ['visualisation de données, basée', ENCRE, 15], ['sur Matplotlib : des graphiques', ENCRE, 15], ['statistiques attrayants, informatifs', ENCRE, 15]],
  pandas: [['pandas (diapo 81)', '#150458', 17, 800], ['analyse et manipulation de données :', ENCRE, 15], ['rapide, puissant, flexible,', ENCRE, 15], ['open source, construit sur Python', ENCRE, 15]] };
/* les petits dessins de la colonne de gauche */
function picto(S, k) {
  let s = `<rect x="40" y="40" width="420" height="300" rx="16" fill="#fff" stroke="#d6deee" stroke-width="2"/>`;
  if (k === 'matplotlib') {
    s += `<path d="${Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${(80 + i * 5.8).toFixed(1)} ${(205 - 80 * Math.sin(i / 60 * 2 * Math.PI)).toFixed(1)}`).join('')}" fill="none" stroke="#1f77b4" stroke-width="3"/>`
      + `<path d="${Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${(80 + i * 5.8).toFixed(1)} ${(205 - 80 * Math.cos(i / 60 * 2 * Math.PI)).toFixed(1)}`).join('')}" fill="none" stroke="#ff7f0e" stroke-width="3"/>`
      + `<path d="M70 310H440M70 310V100" stroke="${GRIS}" stroke-width="2"/>` + NUM.t(250, 80, 'des tracés en quelques lignes de code', `font-size="15" font-weight="700" fill="${GRIS}"`);
  } else if (k === 'pyplot') {
    ['1. créer une figure', '2. créer une zone de tracé', '3. tracer des lignes', '4. ajouter des étiquettes'].forEach((t, i) => {
      s += `<rect x="80" y="${70 + i * 64}" width="340" height="46" rx="10" fill="#eff6ff" stroke="#11557c" stroke-width="2"/>` + NUM.t(250, 99 + i * 64, t, `font-size="16" font-weight="800" fill="#11557c"`); });
  } else if (k === 'seaborn') {
    s += [40, 75, 130, 170, 150, 100, 60, 30].map((h, i) => `<rect x="${90 + i * 42}" y="${310 - h}" width="38" height="${h}" fill="#4c72b0" opacity=".85"/>`).join('')
      + `<path d="M80 310H440" stroke="${GRIS}" stroke-width="2"/>`
      + NUM.t(250, 80, 'graphique statistique', `font-size="15" font-weight="700" fill="${GRIS}"`);
  } else if (k === 'pandas') {
    s += NUM.t(250, 80, 'un tableau de données', `font-size="15" font-weight="700" fill="${GRIS}"`)
      + [['', 'A', 'B'], ['Fraise', '2', '1'], ['Lait', '1', '2'], ['Sucre', '0', '1']].map((l, i) => l.map((v, j) => cellule(110 + j * 100, 110 + i * 48, v, { w: 100, h: 48, fond: i === 0 || j === 0 ? '#e0e7ff' : '#fff', coul: '#150458', taille: 16 })).join('')).join('');
  }
  S.dessine(`<g>${s}</g>`);
}
const DOMAINES = [['Calcul statistique', 'Statistical Computing', ['Pandas', 'statsmodels', 'Xarray', 'Seaborn']],
  ['Analyse mathématique', 'Mathematical Analysis', ['SciPy', 'SymPy', 'cvxpy', 'FEniCS']],
  ['Traitement d\'image', 'Image Processing', ['Scikit-image', 'OpenCV', 'Mahotas']]];
function carnet(o = {}) {
  let a = '';
  if (o.numpy) a += H.champ('NumPy', 'calcul scientifique ; cœur en C', o.nouv === 'numpy' ? 'new' : '');
  if (o.nd) a += H.champ('ndarray', 'tableau à n dimensions, même type', o.nouv === 'nd' ? 'new' : '');
  if (o.diff) a += H.champ('Tableau NumPy', 'taille fixe à la création', o.nouv === 'diff' ? 'new' : '');
  if (o.vec) a += H.champ('c = a * b', 'sans boucle écrite', o.nouv === 'vec' ? 'new' : '');
  let b = '';
  (o.libs || []).forEach(k => { b += H.champ(OUTILS.find(T => T.k === k).nom, OUTILS.find(T => T.k === k).sous, o.nouv === k ? 'new' : ''); });
  if (o.dom) b += H.champ('Sur NumPy (diapo 77)', 'SciPy, SymPy, Scikit-image…', o.nouv === 'dom' ? 'new' : '');
  return (a ? H.env('data', 'NumPy', 'diapos 73 à 76', a) : '') + (b ? H.env('trame', 'Les autres outils', 'diapos 77 à 82', b) : '') + (o.vide ? H.vide(o.vide) : '');
}

JEU.niveau('m3-n6', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'À gauche, une console Python ou un schéma ; à droite, la boîte à outils : NumPy, Matplotlib, pyplot, Seaborn, pandas, Anaconda',
  astuce: 'Lis « Le cours » et fais ce qu\'il demande sur la figure. Le carnet, à droite, garde ce que tu as trouvé. Flèches ← → pour avancer ou reculer.',
  init(S) { S.ajoute(S.fond.objets, '<rect x="488" y="230" width="392" height="172" rx="16" fill="#f7f9fd" stroke="#d6deee" stroke-width="2"/>'); },
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Dernière partie du Cours 1 : les outils Python du calcul scientifique. La diapo 76 multiplie deux tableaux a et b élément par élément de deux façons :
        une boucle en Python pur, ou <b>une seule ligne</b> avec NumPy.
        <p><b>Ta mission :</b> comprendre pourquoi NumPy suffit d'une ligne, et savoir quel outil sert à quoi : NumPy, Matplotlib, pyplot, Seaborn, pandas, Anaconda.</p>`,
      panneau: () => carnet({ vide: 'Le carnet se remplira au fil des étapes.' }),
      async scene(S, r) {
        boite(S);
        await NUM.taper(S, { x: 24, y: 24, w: 452, titre: 'Python, puis NumPy (diapo 76)', lignes: ['>>> c = []', '>>> for i in range(len(a)):', '...     c.append(a[i]*b[i])', '...', '>>> c = a * b'] }, r.anim);
        info6(S, [['Deux façons de calculer c :', GRIS, 15], ['une boucle de trois lignes,', ENCRE, 16, 800], ['ou une seule ligne. Pourquoi ?', ENCRE, 16, 800]], { pas: 30 });
      } },

    { titre: 'NumPy et ndarray', source: 'Cours 1 · diapos 73 et 74',
      cours: [
        { texte: 'NumPy est le package fondamental du calcul scientifique en Python (diapo 74). Il apporte à Python, langage facile à apprendre, la puissance de calcul de langages comme C et Fortran (diapo 73).',
          faire: 'Clique sur les deux étages du schéma.',
          action: { clic: ['python', 'coeurC'] },
          apres: 'Tu écris du Python simple ; NumPy fait les calculs dans son cœur, un <b>code C bien optimisé</b>. Une solution NumPy est souvent claire et élégante.',
          scene(S, c) {
            boite(S, { vus: c.fait ? ['numpy'] : [] });
            const etage = (k, y, t, sous, f, coul, on) => `<g ${k ? `data-k="${k}"` : ''}><rect class="cadre" x="70" y="${y}" width="360" height="72" rx="14" fill="${on ? f : '#f1f5f9'}" stroke="${coul}" stroke-width="2.5"/>`
              + NUM.t(250, y + 32, t, `font-size="18" font-weight="800" fill="${coul}"`) + NUM.t(250, y + 56, on ? sous : '?', `font-size="14" font-weight="600" fill="${GRIS}"`) + '</g>';
            S.dessine(`<g>${etage('python', 40, 'Ton code Python', 'facile à apprendre et à utiliser', '#fef9c3', BRUN, c.vus.has('python'))}`
              + `${D.fleche(250, 116, 250, 146, { couleur: GRIS })}${etage(null, 150, 'NumPy', 'tableaux et opérations rapides', '#dbeafe', '#4d77cf', true)}`
              + `${D.fleche(250, 226, 250, 256, { couleur: GRIS })}${etage('coeurC', 260, 'Le cœur de NumPy', 'un code C bien optimisé', '#e2e8f0', ENCRE, c.vus.has('coeurC'))}</g>`);
            info6(S, c.dernier === 'python' ? [['Python :', BRUN, 17, 800], ['un langage beaucoup plus facile', ENCRE, 15], ['à apprendre et à utiliser', ENCRE, 15]]
              : c.dernier === 'coeurC' ? [['Le cœur de NumPy :', ENCRE, 17, 800], ['un code C bien optimisé : la', ENCRE, 15], ['puissance de C et Fortran', ENCRE, 15]]
              : [['Clique sur un étage.', GRIS, 15]], { pas: 28 });
          },
          panneau: c => carnet({ numpy: c.fait, nouv: 'numpy' }) },
        { texte: `${H.def('ndarray :', 'l\'objet au cœur de NumPy : un tableau à <b>n dimensions</b> dont les éléments ont tous le <b>même type</b> (diapo 74). Ses opérations tournent en code compilé.')}`,
          faire: 'Regarde un ndarray à 1, 2 et 3 dimensions.',
          action: { bascule: ['1 dimension', '2 dimensions', '3 dimensions'] },
          apres: ['Une seule rangée : les stocks des yaourts, 800, 700 et 300.', 'Des lignes et des colonnes : les proportions des yaourts (diapo 37), fraise, lait, sucre pour A et B.',
            'Des couches de lignes et de colonnes : 2 × 2 × 2 éléments. NumPy fournit aussi des routines rapides sur ces tableaux : maths, tri, algèbre linéaire de base, statistiques…'],
          scene(S, c) {
            boite(S, { vus: ['numpy'] });
            let s = '';
            if (c.choix === 0) s = rangee(166, 170, [800, 700, 300], { w: 56 }) + NUM.t(250, 140, 'les stocks (kg)', `font-size="15" font-weight="700" fill="${GRIS}"`);
            else if (c.choix === 1) s = ['Fraise', 'Lait', 'Sucre'].map((n, i) => NUM.t(170, 137 + i * 44, n, `font-size="15" font-weight="700" fill="${GRIS}" text-anchor="end"`)).join('')
              + ['A', 'B'].map((n, j) => NUM.t(210 + j * 56, 100, n, `font-size="15" font-weight="800" fill="${GRIS}"`)).join('')
              + [[2, 1], [1, 2], [0, 1]].map((l, i) => rangee(182, 110 + i * 44, l, { h: 44 })).join('');
            else if (c.choix === 2) s = [0, 1].map(z => NUM.t(146 + z * 150, 112, `couche ${z + 1}`, `font-size="15" font-weight="700" fill="${GRIS}"`)
              + [[z * 4 + 1, z * 4 + 2], [z * 4 + 3, z * 4 + 4]].map((l, i) => rangee(90 + z * 150, 126 + i * 44, l, { h: 44, fond: z ? '#dbeafe' : '#eff6ff' })).join('')).join('');
            S.dessine(`<g>${s}</g>`);
            info6(S, c.choix == null ? [['Choisis un nombre de dimensions.', GRIS, 15]] : [[['1 dimension : 3 éléments', '#4d77cf', 17, 800], ['2 dimensions : 3 lignes, 2 colonnes', '#4d77cf', 17, 800], ['3 dimensions : 2 × 2 × 2', '#4d77cf', 17, 800]][c.choix],
              ['tous du même type : des entiers', ENCRE, 15]], { pas: 30 });
          },
          panneau: () => carnet({ numpy: true, nd: true, nouv: 'nd' }) }],
      texte: 'Retour à la mission. Le fabricant de voitures (diapo 48) : les stocks <b>b = [400, 600]</b> et la matrice <b>A = [[1, 1], [2, 1]]</b>, rangés dans des ndarray.',
      q: { p: 'Combien de dimensions ont b et A ?', colonne: true, o: [
        ['b : 1 dimension ; A : 2 dimensions', true, 'b est une seule rangée de 2 nombres ; A a des lignes et des colonnes (2 × 2). Les deux ne contiennent que des entiers : même type.'],
        ['b : 2 dimensions ; A : 4 dimensions', false, 'On compte les directions, pas les nombres : b est une rangée (1 dimension) de 2 nombres ; A a lignes et colonnes (2 dimensions) avec 4 nombres.'],
        ['b : 1 dimension ; A : 1 dimension', false, 'A a des lignes <b>et</b> des colonnes : 2 dimensions, comme la matrice des proportions des yaourts.']] },
      panneau: () => carnet({ numpy: true, nd: true }),
      scene(S, r) {
        boite(S, { vus: ['numpy'] });
        S.dessine(`<g>${NUM.t(110, 110, 'b =', `font-size="18" font-weight="800" fill="${ENCRE}"`)}${rangee(140, 88, [400, 600], { w: 70 })}`
          + `${NUM.t(110, 222, 'A =', `font-size="18" font-weight="800" fill="${ENCRE}"`)}${rangee(140, 180, [1, 1], { h: 44 })}${rangee(140, 224, [2, 1], { h: 44 })}`
          + (r.repondu ? NUM.t(340, 114, '1 dimension', `font-size="16" font-weight="800" fill="${VERT}" text-anchor="start"`) + NUM.t(340, 230, '2 dimensions', `font-size="16" font-weight="800" fill="${VERT}" text-anchor="start"`) : '') + '</g>');
        info6(S, [['b : stocks (caoutchouc, acier)', GRIS, 15], ['A : coefficients des contraintes', GRIS, 15]], { pas: 28 });
      } },

    { titre: 'Tableaux et listes', source: 'Cours 1 · diapos 75 et 76',
      cours: [
        { texte: 'Différences entre les tableaux NumPy et les séquences Python standard, comme les listes (diapo 75).',
          faire: 'Compare une liste et un tableau NumPy.',
          action: { bascule: ['Liste Python', 'Tableau NumPy'] },
          apres: ['Dans la boucle de la diapo 76, la liste c commence vide (c = []) et <b>grandit</b> à chaque c.append(…).',
            'Un tableau NumPy a une <b>taille fixe à sa création</b>, et ses éléments sont tous du <b>même type</b>. Il facilite les opérations mathématiques sur un grand nombre de données ; beaucoup de packages scientifiques l\'utilisent.'],
          async scene(S, c) {
            boite(S, { vus: ['numpy'] });
            if (c.choix === 1) {
              S.dessine(`<g>${NUM.t(250, 110, 'stocks : un tableau NumPy', `font-size="16" font-weight="800" fill="#4d77cf"`)}<rect x="152" y="132" width="196" height="64" rx="10" fill="none" stroke="#4d77cf" stroke-width="3"/>${rangee(166, 144, [800, 700, 300])}`
                + NUM.t(250, 240, 'taille fixe : 3 éléments', `font-size="16" font-weight="800" fill="${ENCRE}"`) + NUM.t(250, 270, 'même type : des entiers', `font-size="16" font-weight="800" fill="${ENCRE}"`) + '</g>');
              info6(S, [['Tableau NumPy :', '#4d77cf', 17, 800], ['taille fixe à la création', ENCRE, 15], ['éléments du même type', ENCRE, 15]], { pas: 28 });
              return;
            }
            if (c.choix == null) { info6(S, [['Choisis une séquence.', GRIS, 15]]); return; }
            const g = S.dessine('<g></g>');
            const poser = n => { g.innerHTML = NUM.t(250, 110, n ? `c.append(${[4, 10, 18][n - 1]})` : 'c = []', `font-size="17" font-weight="800" fill="${BRUN}" ${D.MONO}`)
              + NUM.t(90, 175, 'c =', `font-size="18" font-weight="800" fill="${ENCRE}"`) + (n ? rangee(120, 150, [4, 10, 18].slice(0, n), { fond: '#fef9c3', coul: BRUN }) : NUM.t(140, 175, '[ ]', `font-size="18" font-weight="800" fill="${GRIS}"`))
              + NUM.t(250, 250, `la liste a ${n} élément${n > 1 ? 's' : ''}`, `font-size="15" font-weight="700" fill="${GRIS}"`); };
            info6(S, [['Liste Python :', BRUN, 17, 800], ['elle commence vide et grandit', ENCRE, 15], ['à chaque append', ENCRE, 15]], { pas: 28 });
            if (!c.anim) { poser(3); return; }
            for (let n = 0; n <= 3; n++) { poser(n); await S.pause(600); }
          },
          panneau: c => carnet({ numpy: true, nd: true, diff: c.fait, nouv: 'diff' }) }],
      texte: 'Retour à la mission. Les stocks des yaourts sont dans un tableau NumPy de 3 éléments : 800, 700, 300. Dayan veut ajouter un <b>4<sup>e</sup> stock</b>.',
      q: { p: 'Que dit la diapo 75 ?', colonne: true, o: [
        ['La taille est fixée à la création : il faut un nouveau tableau, de taille 4', true, 'Un tableau NumPy a une taille fixe à sa création : pour 4 stocks, on crée un nouveau tableau de 4 éléments.'],
        ['Le tableau s\'allonge tout seul, comme la liste c avec append', false, 'C\'est la liste Python qui grandit avec append. Un tableau NumPy a une taille fixe à sa création.'],
        ['Impossible : un tableau NumPy ne peut jamais avoir plus de 3 éléments', false, 'La taille est fixée à la création, pas limitée à 3 : un nouveau tableau peut en avoir 4, ou un million.']] },
      panneau: () => carnet({ numpy: true, nd: true, diff: true }),
      scene(S, r) {
        boite(S, { vus: ['numpy'] });
        S.dessine(`<g>${NUM.t(250, 100, 'stocks (taille 3)', `font-size="15" font-weight="800" fill="#4d77cf"`)}${rangee(138, 116, [800, 700, 300])}${cellule(322, 116, '+ ?', { pointille: true, fond: '#fff', coul: ROUGE })}`
          + (r.repondu ? NUM.t(250, 220, 'nouveau tableau (taille 4)', `font-size="15" font-weight="800" fill="${VERT}"`) + rangee(138, 236, [800, 700, 300, '…'], { coul: VERT, fond: '#dcfce7' }) : '') + '</g>');
        info6(S, r.repondu ? [['taille fixe à la création :', ENCRE, 16, 800], ['on crée un tableau de 4', VERT, 16, 800]] : [['un 4e stock ?', GRIS, 15]], { pas: 30 });
      } },

    { titre: 'Boucle ou une ligne', source: 'Cours 1 · diapo 76',
      cours: [
        { texte: 'La multiplication élément par élément de la diapo 76, avec <b>a = [1, 2, 3]</b> et <b>b = [4, 5, 6]</b> : en Python pur (a, b des listes), puis avec NumPy (a, b des tableaux NumPy).',
          faire: 'Lance les deux versions.',
          action: { bascule: ['Python : la boucle', 'NumPy : c = a * b'] },
          apres: ['Trois lignes : la boucle for parcourt les indices i et ajoute a[i]*b[i] à la liste c.',
            'Une seule ligne, sans boucle écrite : même résultat, 4, 10, 18. NumPy rend un tableau (array).'],
          async scene(S, c) {
            boite(S, { vus: ['numpy'] });
            if (c.choix == null) { info6(S, [['Choisis une version.', GRIS, 15]]); return; }
            info6(S, [['a : 1, 2, 3', ENCRE, 16, 800], ['b : 4, 5, 6', ENCRE, 16, 800], ['c : 1 × 4, 2 × 5, 3 × 6', GRIS, 15]], { pas: 28 });
            await NUM.taper(S, { x: 24, y: 24, w: 452, titre: c.choix ? 'NumPy (a, b : tableaux)' : 'Python (a, b : listes)', lignes: c.choix ? VECTO : BOUCLE }, c.anim);
          },
          panneau: () => carnet({ numpy: true, nd: true, diff: true }) },
        { texte: `La diapo 76 le dit : cet exemple illustre deux fonctionnalités à la base d'une grande partie de la puissance de NumPy, la <b>vectorisation</b>
            (vectorization) et la <b>diffusion</b> (broadcasting). Ce qu'on y voit : <b>pas de boucle écrite</b>, et * s'applique <b>élément par élément</b>.`,
          faire: 'Lance c = a * b.',
          action: { bouton: 'Lancer c = a * b' },
          apres: 'Les trois produits sont faits par NumPy, dans son code compilé, sans boucle en Python. Une ligne claire, et rapide.',
          async scene(S, c) {
            boite(S, { vus: ['numpy'] });
            S.dessine(`<g>${NUM.t(250, 60, 'c = a * b', `font-size="22" font-weight="900" fill="${BRUN}" ${D.MONO}`)}`
              + NUM.t(120, 112, 'a', `font-size="18" font-weight="800" fill="${ENCRE}"`) + rangee(166, 90, [1, 2, 3])
              + NUM.t(120, 172, 'b', `font-size="18" font-weight="800" fill="${ENCRE}"`) + rangee(166, 150, [4, 5, 6])
              + NUM.t(120, 302, 'c', `font-size="18" font-weight="800" fill="${ENCRE}"`) + '</g>');
            const g = S.dessine('<g></g>');
            const poser = k => {
              g.innerHTML = [0, 1, 2].map(i => `<g opacity="${k}">${NUM.t(194 + i * 56, 230 + (i % 2) * 22, `${i + 1}×${i + 4}`, `font-size="14" font-weight="800" fill="${GRIS}" ${D.MONO}`)}</g>`).join('')
                + rangee(166, 280, k >= 1 ? [4, 10, 18] : ['', '', ''], { fond: k >= 1 ? '#dcfce7' : '#fff', coul: k >= 1 ? VERT : '#cbd5e1' });
            };
            info6(S, [['pas de boucle écrite ;', ENCRE, 15, 800], ['* agit élément par élément', ENCRE, 15, 800], ['diapo 76 : vectorisation et diffusion', GRIS, 15]], { pas: 28 });
            if (!c.anim) { poser(c.fait ? 1 : 0); return; }
            await S.tween(1200, k => poser(k < 1 ? k * .99 : 1));
            poser(1);
          },
          panneau: c => carnet({ numpy: true, nd: true, diff: true, vec: c.fait, nouv: 'vec' }) }],
      texte: 'Retour à la mission. Dayan a écrit cette boucle, où x et y sont des tableaux NumPy :' + NUM.py(['d = []', 'for i in range(len(x)):', '    d.append(x[i]*y[i])']),
      q: { p: 'Écris la version NumPy, en une ligne.', saisie: {
        verifier: NUM.codePy(['d = x * y', 'd = y * x'], 'Une ligne, comme c = a * b, avec les noms d, x et y.'), essai: 'd = x * y', aide: 'd = …',
        ex: '<code>d = x * y</code> : pas de boucle écrite, la multiplication se fait élément par élément, comme <code>c = a * b</code> à la diapo 76.' } },
      panneau: () => carnet({ numpy: true, nd: true, diff: true, vec: true }),
      scene(S, r) {
        boite(S, { vus: ['numpy'] });
        NUM.taper(S, { x: 24, y: 24, w: 452, titre: 'La boucle de Dayan', lignes: ['>>> d = []', '>>> for i in range(len(x)):', '...     d.append(x[i]*y[i])', '...', ...(r.repondu ? ['>>> d = x * y'] : [])] }, false);
        info6(S, r.repondu ? [['d = x * y', VERT, 20, 900], ['même résultat, sans boucle', GRIS, 15]] : [['La version NumPy ?', GRIS, 15]], { pas: 32 });
      } },

    { titre: 'Quelle bibliothèque ?', source: 'Cours 1 · diapos 77 à 81',
      cours: [
        { texte: 'Beaucoup de bibliothèques reposent sur NumPy (diapo 77). Le cours en présente quatre.',
          faire: 'Clique sur les quatre cartes : Matplotlib, pyplot, Seaborn, pandas.',
          action: { clic: ['matplotlib', 'pyplot', 'seaborn', 'pandas'] },
          apres: 'Matplotlib dessine ; pyplot en est la collection de fonctions « à la Matlab » ; Seaborn, basé sur Matplotlib, fait des graphiques statistiques ; pandas analyse et manipule des données.',
          scene(S, c) {
            boite(S, { vus: ['numpy', ...['matplotlib', 'pyplot', 'seaborn', 'pandas'].filter(k => c.vus.has(k))], clic: true });
            if (c.dernier) { picto(S, c.dernier); info6(S, DESC[c.dernier], { pas: 28 }); }
            else info6(S, [['Clique sur une carte.', GRIS, 15]]);
          },
          panneau: c => carnet({ numpy: true, nd: true, diff: true, vec: true, libs: ['matplotlib', 'pyplot', 'seaborn', 'pandas'].filter(k => c.vus.has(k)), nouv: c.dernier }) },
        { texte: 'La diapo 77 range par domaine les bibliothèques qui dépendent de NumPy.',
          faire: 'Regarde trois domaines.',
          action: { bascule: DOMAINES.map(d => d[0]) },
          apres: ['Pandas et Seaborn y sont, avec statsmodels et Xarray.', 'SciPy, SymPy, cvxpy, FEniCS : l\'analyse mathématique.', 'Scikit-image, OpenCV, Mahotas : les images.'],
          scene(S, c) {
            boite(S, { vus: ['numpy', 'matplotlib', 'pyplot', 'seaborn', 'pandas'] });
            if (c.choix == null) { info6(S, [['Choisis un domaine.', GRIS, 15]]); return; }
            const [fr, en, libs] = DOMAINES[c.choix];
            S.dessine(`<g><rect x="40" y="40" width="420" height="300" rx="16" fill="#fff" stroke="#d6deee" stroke-width="2"/>${NUM.t(250, 84, fr, `font-size="19" font-weight="800" fill="${ENCRE}"`)}`
              + NUM.t(250, 110, `(${en})`, `font-size="14" font-weight="600" fill="${GRIS}"`)
              + libs.map((l, i) => `<rect x="130" y="${134 + i * 48}" width="240" height="38" rx="10" fill="#eff6ff" stroke="#4d77cf" stroke-width="2"/>` + NUM.t(250, 159 + i * 48, l, `font-size="16" font-weight="800" fill="#4d77cf"`)).join('') + '</g>');
            info6(S, [['Toutes utilisent NumPy', ENCRE, 16, 800], ['(diapo 77)', GRIS, 15]], { pas: 28 });
          },
          panneau: c => carnet({ numpy: true, nd: true, diff: true, vec: true, libs: ['matplotlib', 'pyplot', 'seaborn', 'pandas'], dom: c.fait, nouv: 'dom' }) }],
      texte: 'Retour à la mission. Dayan veut tracer les droites des contraintes des yaourts et colorier la région réalisable, comme sur les figures du cours.',
      q: { p: 'Quelle bibliothèque choisit-il ? (tu peux cliquer sur sa carte)', o: [
        ['Matplotlib', true, 'Matplotlib crée des visualisations ; avec pyplot, chaque fonction modifie la figure : créer une zone de tracé, tracer des lignes, ajouter des étiquettes.', 'matplotlib'],
        ['pandas', false, 'pandas sert à analyser et manipuler des données, pas à dessiner.', 'pandas'],
        ['NumPy', false, 'NumPy calcule sur des tableaux ; pour les visualisations, le cours donne Matplotlib (diapo 78).', 'numpy']] },
      panneau: () => carnet({ numpy: true, nd: true, diff: true, vec: true, libs: ['matplotlib', 'pyplot', 'seaborn', 'pandas'], dom: true }),
      scene(S, r) {
        boite(S, { vus: ['numpy', 'matplotlib', 'pyplot', 'seaborn', 'pandas'], clic: !r.repondu, marque: r.repondu ? 'matplotlib' : null });
        const M = NUM.plan({ x: 110, y: 50, w: 280, h: 260, xmin: -30, xmax: 450, ymin: -30, ymax: 450, gradX: [0, 200, 400], gradY: [0, 200, 400] });
        S.dessine(`<g>${M.svg}${M.poly(REGY, { fond: '#bbf7d0', couleur: VERT, opacite: .8 })}${CY.map(C => M.droite(C.a, C.b, C.c, { couleur: C.coul, ep: 2 })).join('')}</g>`);
        info6(S, [['À tracer : les droites', ENCRE, 16, 800], ['et la région réalisable', ENCRE, 16, 800]], { pas: 28 });
      } },

    { titre: 'Anaconda', source: 'Cours 1 · diapo 82',
      cours: [
        { texte: 'Anaconda est une <b>distribution</b> libre et open source des langages Python et R, pour la science des données et l\'apprentissage automatique. Elle simplifie la gestion des paquets et le déploiement (diapo 82).',
          faire: 'Clique sur les paquets, puis sur conda.',
          action: { clic: ['paquets', 'conda'] },
          apres: 'Anaconda réunit Python, R et plus de 250 paquets ; <b>conda</b>, son système de gestion de paquets, gère leurs versions.',
          scene(S, c) {
            boite(S, { vus: ['numpy', 'matplotlib', 'pyplot', 'seaborn', 'pandas', ...(c.fait ? ['anaconda'] : [])] });
            const puce = (k, x, y, w, t, on) => `<g ${k ? `data-k="${k}"` : ''}><rect class="cadre" x="${x}" y="${y}" width="${w}" height="50" rx="12" fill="${on ? '#dcfce7' : '#fff'}" stroke="#3eb049" stroke-width="2.5"/>`
              + NUM.t(x + w / 2, y + 31, t, `font-size="16" font-weight="800" fill="${on ? '#166534' : ENCRE}"`) + '</g>';
            S.dessine(`<g><rect x="40" y="40" width="420" height="300" rx="20" fill="#f0fdf4" stroke="#3eb049" stroke-width="3"/>${NUM.t(250, 80, 'Anaconda', `font-size="22" font-weight="900" fill="#3eb049"`)}`
              + puce(null, 80, 110, 150, 'Python', true) + puce(null, 270, 110, 150, 'R', true)
              + puce('paquets', 80, 190, 340, c.vus.has('paquets') ? 'plus de 250 paquets' : 'les paquets', c.vus.has('paquets'))
              + puce('conda', 80, 270, 340, c.vus.has('conda') ? 'conda : gère les versions' : 'conda', c.vus.has('conda')) + '</g>');
            info6(S, c.dernier === 'paquets' ? [['plus de 250 paquets populaires', ENCRE, 15, 800], ['en science des données, pour', ENCRE, 15], ['Windows, Linux et macOS ; plus', ENCRE, 15], ['de 6 millions d\'utilisateurs', ENCRE, 15]]
              : c.dernier === 'conda' ? [['conda :', '#3eb049', 17, 800], ['le système de gestion de paquets', ENCRE, 15], ['gère les versions des paquets', ENCRE, 15]]
              : [['Clique sur un élément.', GRIS, 15]], { pas: 28 });
          },
          panneau: c => carnet({ numpy: true, nd: true, diff: true, vec: true, libs: ['matplotlib', 'pyplot', 'seaborn', 'pandas', ...(c.fait ? ['anaconda'] : [])], dom: true, nouv: 'anaconda' }) }],
      texte: 'Retour à la mission. Dayan prépare un nouvel ordinateur : il veut Python, NumPy, pandas, Matplotlib… installés ensemble, et que les versions des paquets soient gérées pour lui.',
      q: { p: 'Que choisit-il ? (tu peux cliquer sur la carte)', o: [
        ['Anaconda', true, 'Anaconda est une distribution qui simplifie la gestion des paquets et le déploiement ; conda gère les versions des paquets.', 'anaconda'],
        ['pandas', false, 'pandas est un outil d\'analyse de données, pas une distribution : il n\'installe pas les autres paquets.', 'pandas'],
        ['pyplot', false, 'pyplot est une collection de fonctions de tracé de matplotlib.', 'pyplot']] },
      panneau: () => carnet({ numpy: true, nd: true, diff: true, vec: true, libs: ['matplotlib', 'pyplot', 'seaborn', 'pandas', 'anaconda'], dom: true }),
      scene(S, r) {
        boite(S, { vus: ['numpy', 'matplotlib', 'pyplot', 'seaborn', 'pandas', 'anaconda'], clic: !r.repondu, marque: r.repondu ? 'anaconda' : null });
        S.dessine(`<g><rect x="40" y="40" width="420" height="300" rx="16" fill="#fff" stroke="#d6deee" stroke-width="2"/>${NUM.t(250, 80, 'Le nouvel ordinateur de Dayan', `font-size="17" font-weight="800" fill="${ENCRE}"`)}`
          + ['Python', 'NumPy', 'pandas', 'Matplotlib', 'versions gérées pour lui'].map((t, i) => NUM.t(90, 126 + i * 40, `${r.repondu ? '✓' : '□'}  ${t}`, `font-size="16" font-weight="700" fill="${r.repondu ? VERT : ENCRE}" text-anchor="start"`)).join('') + '</g>');
        info6(S, r.repondu ? [['Anaconda + conda', '#3eb049', 18, 800]] : [['Un seul outil pour tout ?', GRIS, 15]], { pas: 30 });
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Ta boîte à outils Python est prête pour le Cours 2.'
        + H.cle('<b>NumPy</b> : le package fondamental du calcul scientifique, cœur en C optimisé ; son objet <b>ndarray</b> est un tableau à n dimensions, de taille fixe, '
          + 'aux éléments du même type. <code>c = a * b</code> remplace la boucle : une ligne, élément par élément ; la diapo 76 y voit la <b>vectorisation</b> et la <b>diffusion</b>. '
          + '<b>Matplotlib</b> et <b>pyplot</b> tracent, <b>Seaborn</b> fait des graphiques statistiques, <b>pandas</b> analyse des données, <b>Anaconda</b> (avec conda) installe et gère les paquets.'),
      panneau: () => carnet({ numpy: true, nd: true, diff: true, vec: true, libs: ['matplotlib', 'pyplot', 'seaborn', 'pandas', 'anaconda'], dom: true }),
      scene(S) {
        boite(S, { vus: OUTILS.map(T => T.k) });
        NUM.taper(S, { x: 24, y: 24, w: 452, titre: 'NumPy (diapo 76)', lignes: VECTO }, false);
        info6(S, [['Six outils dans la boîte', ENCRE, 17, 800], ['et une ligne : c = a * b', BRUN, 16, 800]], { pas: 30 });
      } }
  ]
});
}
})();
