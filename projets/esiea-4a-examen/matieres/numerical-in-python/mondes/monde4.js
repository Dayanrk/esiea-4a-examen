/* Monde 4 · Le simplexe — niveaux m4-n1 à m4-n6.
   Source : Cours 2, diapos 4 à 40 (transport et pivot de Gauss 4-12 ; forme standard et dictionnaire 14-16 ; changement
   de base 17-21 ; méthode générale 23-29 ; tableau du simplexe 31-40) et Cours 1, diapo 33 (exercice x + 2y + 2z = 2 …).
   Chiffres vérifiés en Python (fractions, numpy, scipy.optimize.linprog) :
   - exercice : (x, y, z) = (3, −1, 1/2) ; L₂ − L₁ = 0 1 −4 | −3 ; L₃ − 3L₁ = 0 −1 2 | 2 ; L₃ + L₂ = 0 0 −2 | −1.
   - transport : d − a = 0 1 1 −1 0 0 | 64 ; d − b = 0 0 1 −1 −1 0 | −202 ; d − c = 0 0 0 −1 −1 −1 | −394 = −e ;
     a − e = 1 0 0 0 −1 −1 | −252 ; rang 4 ; t = 8x₂₂ − 14x₂₃ + 12 880 (−2268 + 4256 + 5376 + 5516) ;
     solution (0, 206, 0, 142, 60, 192), t = 10 672 = 8x₁₁ + 22x₁₃ + 10 672 ; linprog : 10 672 au même point.
   - simplexe : rapports 5/2, 11/4, 8/3 ; dictionnaire et tableau après un pivot (diapos 20 et 37) ; rapports 5 et 1 ;
     dictionnaire et tableau finals (diapos 21 et 40) ; base (x₃, x₅, x₆) : (0, 0, 5, 0, 1, −2), z = 15 ; linprog : 13 en (2, 0, 1).
   Exemples d'entraînement inventés (notions des diapos seulement) :
   - n1 : un fabricant à deux aciéries (300, 250) et trois chaînes (200, 150, 200).
   - n2 : t = −3x₂₂ + 5x₂₃ + 100 ; t = 8x₁₁ − 3x₁₃ + 10 000 ; max z = 50 − 2x₃ − x₅.
   - n3, n4, n6 : « PL d'entraînement » max z = 3x₁ + 2x₂ ; x₁ + x₂ ≤ 4 ; x₁ + 3x₂ ≤ 6 (linprog : z = 12 en (4, 0)) ;
     dictionnaire initial x₃ = 4 − x₁ − x₂, x₄ = 6 − x₁ − 3x₂ ; final x₁ = 4 − x₂ − x₃, x₄ = 2 − 2x₂ + x₃, z = 12 − x₂ − 3x₃ ;
     tableaux correspondants ; point (1, 1, 1) du PL du cours : x₅ = 4.
   - n4 : x₁ isolé dans la ligne de x₆ (x₁ = 8/3 − …) donne x₄ = −1/3 ; ligne z = 4 − x₁ + 3x₂ − 2x₃.
   - n5 : simplexe (plus grand coût réduit) sur les yaourts du cours 1 : (0, 0) → (0, 300) → (100, 300) → (300, 200),
     z = 0, 1500, 1900, 2200 (vérifié avec des fractions) ; n = 2, m = 4 ; lignes de z 30 − 2x₂ + x₄ − 3x₅,
     8 + x₂ + 4x₅ − 2x₆, 20 + 3x₁ − x₂ + 7x₄ ; rapports égaux (6 − 2x₁, 9 − 3x₁) ; non borné (4 + x₁, 2 + 2x₁) ;
     dictionnaire x₃ = 6 − 3x₁ + x₂, x₄ = 4 + 2x₁ − x₂, x₅ = 10 − 2x₁.
   Erreurs des diapos signalées dans les étapes : diapo 15 (« z = 5x₂ + 4x₂ + 3x₃ ») ; diapo 39 (« Éliminer les
   coefficients de x₆ » : on élimine ceux de x₃, la variable entrante). */
(() => {
const { D, H } = JEU;
const BRUN = '#b45309', BLEU = '#2563eb', ROUGE = '#b42318', VERT = '#16a34a', ENCRE = '#1b2440', GRIS = '#55607a', JAUNE = '#fde68a';

/* ---------------- aides communes au monde ---------------- */
/* « x11 » → x avec l'indice 11 (SVG, via NUM.t) ; html() : la même chose en HTML */
const sv = s => String(s).replace(/x(\d+)/g, 'x<$1>');
const html = s => String(s).replace(/x(\d+)/g, 'x<sub>$1</sub>');
const T = (x, y, s, o = {}) => NUM.t(x, y, sv(s), `font-size="${o.t || 16}" font-weight="${o.g || 700}" fill="${o.c || ENCRE}" text-anchor="${o.a || 'start'}"${o.mono ? ' ' + D.MONO : ''}${o.op != null ? ` opacity="${o.op}"` : ''}`);
/* lignes de texte : [texte, couleur, taille, graisse, mono] ; une ligne vide laisse un blanc */
const lignesTxt = (x, y, l, pas = 28) => l.map((m, i) => m && m[0] ? T(x, y + i * pas, m[0], { c: m[1], t: m[2] || 16, g: m[3] || 700, mono: m[4] }) : '').join('');
const info = (S, l, o = {}) => S.dessine(`<g>${lignesTxt(o.x || 506, o.y || 52, l, o.pas || 28)}</g>`);
const boite = (x, y, w, h, fond = '#f7f9fd') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${fond}" stroke="#d6deee" stroke-width="2"/>`;
/* zone cliquable (data-k) ; o.contenu est dessiné par-dessus le cadre */
const zone = (k, x, y, w, h, o = {}) => `<g data-k="${k}"><rect class="cadre" x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${o.fond || 'transparent'}" stroke="${o.trait || '#94a3b8'}" stroke-width="2" ${o.plein ? '' : 'stroke-dasharray="6 5"'}/>${o.contenu || ''}</g>`;
const mq = v => v === 'new' ? 'new' : '';
const gris = t => `<span style="color:#9aa6bd">${t}</span>`;
/* une égalité à partir d'une ligne de matrice [coefficients…, second membre] */
function eq(v, vars) {
  let s = '';
  v.slice(0, -1).forEach((a, j) => {
    if (!a) return;
    const m = Math.abs(a) === 1 ? '' : NUM.n(Math.abs(a));
    s += s ? (a < 0 ? ' − ' : ' + ') + m + vars[j] : (a < 0 ? '−' : '') + m + vars[j];
  });
  return (s || '0') + ' = ' + NUM.n(v[v.length - 1]);
}
/* le système, ligne par ligne, dans la boîte de droite : lignes = [[étiquette, égalité, surlignée]] */
function systeme(lignes, titre = 'Le système, ligne par ligne') {
  let s = T(506, 50, titre, { t: 14, g: 800, c: GRIS });
  lignes.forEach(([lab, txt, surl], i) => {
    const y = 82 + i * 30;
    if (surl) s += `<rect x="498" y="${y - 20}" width="374" height="28" rx="8" fill="${JAUNE}" opacity=".7"/>`;
    s += T(506, y, lab, { t: 15, g: 800, c: BRUN }) + T(552, y, txt, { t: 15, mono: true });
  });
  return s;
}
/* calcul posé sous une matrice : rows = [[étiquette, valeurs, estRésultat]] ; g = { cx, xl, y0, xmax, sep } */
function calc(rows, g) {
  let s = '';
  rows.forEach(([lab, v, res], i) => {
    const y = g.y0 + i * 30 + (res ? 8 : 0);
    if (res) s += `<path d="M${g.xl - 26} ${y - 22}H${g.xmax}" stroke="${ENCRE}" stroke-width="2"/>`;
    s += T(g.xl, y, lab, { t: 15, g: 800, a: 'middle', c: res ? BRUN : ENCRE });
    v.forEach((a, j) => { s += T(g.cx(j), y, NUM.n(a), { t: 15, g: res ? 800 : 600, a: 'middle', mono: true, c: res ? BRUN : ENCRE }); });
  });
  if (rows.length) s += `<path d="M${g.sep} ${g.y0 - 20}V${g.y0 + (rows.length - 1) * 30 + 14}" stroke="#c9d3e6" stroke-width="2"/>`;
  return s;
}
/* dictionnaire dans la scène : lignes = [['x4', '5', '−2x1', …], …, ['z', '', '5x1', …]] (dernière ligne séparée)
   o = { x, y, lh, wt, t, k: i => clé de ligne, kv: i => clé du nom, kt: (i, j) => clé du terme, coul: (i, j) => couleur
   (j = 0 : constante), pale: (i, j) => terme estompé, coulVar: i => couleur du nom, surl: [lignes surlignées], droite: i => texte } */
function dico(o) {
  const { x = 28, y = 64, lh = 38, wt = 84, t = 18, lignes } = o;
  const nt = Math.max(...lignes.map(l => l.length)) - 2, W = 128 + nt * wt, sep = o.sep !== false && lignes.length > 1;
  const yl = i => y + i * lh + (sep && i === lignes.length - 1 ? 12 : 0);
  let s = '<g>';
  lignes.forEach((l, i) => {
    const yy = yl(i), haut = yy - lh * .66;
    if (sep && i === lignes.length - 1) s += `<path d="M${x - 4} ${haut - 5}H${x + W + 4}" stroke="${GRIS}" stroke-width="2"/>`;
    if ((o.surl || []).includes(i)) s += `<rect x="${x - 4}" y="${haut}" width="${W + 8}" height="${lh - 4}" rx="8" fill="${o.fondSurl || JAUNE}" opacity=".7"/>`;
    const k = o.k?.(i), kv = o.kv?.(i);
    s += `<g ${k ? `data-k="${k}"` : ''}>` + (k ? `<rect class="cadre" x="${x - 4}" y="${haut}" width="${W + 8}" height="${lh - 4}" rx="8" fill="transparent" stroke="${o.trait?.(i) || '#94a3b8'}" stroke-width="2" stroke-dasharray="6 5"/>` : '');
    const nom = T(x + 4, yy, l[0], { t, g: 800, c: o.coulVar?.(i) || ENCRE });
    s += kv ? `<g data-k="${kv}"><rect class="cadre" x="${x - 2}" y="${haut}" width="46" height="${lh - 4}" rx="8" fill="${o.fondVar?.(i) || '#fff'}" stroke="#94a3b8" stroke-width="2"/>${nom}</g>` : nom;
    s += T(x + 58, yy, '=', { t, a: 'middle' });
    const cell = (j, txt, xr) => {
      if (!txt) return '';
      const kt = o.kt?.(i, j), tx = T(xr, yy, txt, { t, a: 'end', c: o.coul?.(i, j) || ENCRE, mono: true, g: o.coul?.(i, j) ? 800 : 700 });
      const op = o.pale?.(i, j) ? ' opacity=".22"' : '';
      return kt ? `<g data-k="${kt}"${op}><rect class="cadre" x="${xr - wt + 10}" y="${haut}" width="${wt - 4}" height="${lh - 4}" rx="8" fill="#fff" stroke="#94a3b8" stroke-width="2"/>${tx}</g>` : `<g${op}>${tx}</g>`;
    };
    s += cell(0, l[1], x + 128);
    l.slice(2).forEach((m, j) => { s += cell(j + 1, m, x + 128 + (j + 1) * wt); });
    if (o.droite?.(i)) s += T(x + W + 16, yy, o.droite(i)[0], { t: 16, g: 800, c: o.droite(i)[1] || BRUN });
    s += '</g>';
  });
  return s + '</g>';
}
/* vecteur solution (petit tableau) : noms et valeurs */
function vecteur(x, y, noms, vals, o = {}) {
  const lc = o.lc || 52, W = noms.length * lc;
  let s = `<rect x="${x}" y="${y}" width="${W}" height="58" rx="8" fill="#fff" stroke="#c9d3e6" stroke-width="2"/><path d="M${x} ${y + 28}H${x + W}" stroke="#c9d3e6" stroke-width="1.5"/>`;
  noms.forEach((n, j) => { s += T(x + j * lc + lc / 2, y + 20, n, { t: 14, g: 800, a: 'middle', c: BRUN }) + T(x + j * lc + lc / 2, y + 49, vals[j], { t: 15, g: 800, a: 'middle', mono: true, c: o.coul?.(j) || ENCRE }); });
  return s;
}

/* ---------------- le réseau du transport (monde 2, diapo 4) ---------------- */
const NOEUDS = { A1: [90, 120], A2: [90, 300], M1: [370, 70], M2: [370, 210], M3: [370, 350] };
const CAP = { A1: 206, A2: 394, M1: 142, M2: 266, M3: 192 };
const COUT = { 11: 9, 12: 16, 13: 28, 21: 14, 22: 29, 23: 19 };
const LPOS = { 11: .5, 12: .5, 13: .28, 21: .28, 22: .5, 23: .5 };
const IJ = ['11', '12', '13', '21', '22', '23'];
/* o = { label: ij => texte | null, coul: ij => couleur, ep: ij => épaisseur, pale: ij => bool, vif: [nœuds], cap } */
function reseau(o = {}) {
  let s = '<g>';
  const cap = o.cap || CAP;
  for (const ij of IJ) {
    const a = NOEUDS['A' + ij[0]], b = NOEUDS['M' + ij[1]], r = 28;
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
    const x1 = a[0] + ux * r, y1 = a[1] + uy * r, x2 = b[0] - ux * r, y2 = b[1] - uy * r;
    const coul = o.coul?.(ij) || '#7c89a8', pale = o.pale?.(ij);
    s += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${coul}" stroke-width="${o.ep?.(ij) || 3}" stroke-linecap="round" ${pale ? 'stroke-dasharray="6 6" opacity=".4"' : ''}/>`;
    const lab = o.label ? o.label(ij) : String(COUT[ij]);
    if (lab != null) { const p = LPOS[ij]; s += NUM.etiquette(x1 + (x2 - x1) * p, y1 + (y2 - y1) * p, lab, coul === '#7c89a8' ? GRIS : coul, { taille: 13 }); }
  }
  for (const [k, [x, y]] of Object.entries(NOEUDS)) {
    const vif = (o.vif || []).includes(k);
    s += NUM.noeud(x, y, k.replace(/(\d)/, '<$1>'), { r: 28, fond: vif ? JAUNE : k[0] === 'A' ? '#fff7ed' : '#eff6ff', couleur: k[0] === 'A' ? BRUN : BLEU, sous: String(cap[k]) });
  }
  return s + '</g>';
}

/* ======================================================================================================
   m4-n1 · Le pivot de Gauss (Cours 2 diapos 4 à 8 ; Cours 1 diapo 33)
   ====================================================================================================== */
const V1 = ['x11', 'x12', 'x13', 'x21', 'x22', 'x23'];
const M0 = { a: [1, 0, 0, 1, 0, 0, 142], b: [0, 1, 0, 0, 1, 0, 266], c: [0, 0, 1, 0, 0, 1, 192], d: [1, 1, 1, 0, 0, 0, 206], e: [0, 0, 0, 1, 1, 1, 394] };
const OPS1 = [
  { nom: 'd ← d − a', l: 'd', par: 'a', res: [0, 1, 1, -1, 0, 0, 64] },
  { nom: 'd ← d − b', l: 'd', par: 'b', res: [0, 0, 1, -1, -1, 0, -202] },
  { nom: 'd ← d − c', l: 'd', par: 'c', res: [0, 0, 0, -1, -1, -1, -394] },
  { nom: '(d) = −(e)', l: 'd' },
  { nom: 'a ← a − e', l: 'a', par: 'e', res: [1, 0, 0, 0, -1, -1, -252] }];
function etat1(k) {
  const m = { ...M0 }; let noms = ['a', 'b', 'c', 'd', 'e'];
  OPS1.slice(0, k).forEach(o => { if (o.res) m[o.l] = o.res; else noms = noms.filter(n => n !== o.l); });
  return noms.map(n => [n, m[n]]);
}
const G1 = { x: 16, y: 24, l0: 50, lc: 52, lh: 34 };
const W1 = G1.l0 + 7 * G1.lc;
const CALC1 = { cx: j => G1.x + G1.l0 + j * G1.lc + G1.lc / 2, xl: G1.x + G1.l0 / 2, y0: 272, xmax: G1.x + W1, sep: G1.x + G1.l0 + 6 * G1.lc };
/* la matrice après k opérations ; o = { l: ligne surlignée, flash: ligne qui clignote, vide: [lignes pas encore écrites] } */
function mat1(k, o = {}) {
  const et = etat1(k), vide = o.vide || [], iL = et.findIndex(([n]) => n === o.l), iF = et.findIndex(([n]) => n === o.flash);
  return NUM.tableSVG({ ...G1, cols: V1.map(sv).concat('b'), zSepare: false,
    lignes: et.map(([n, v]) => [`(${n})`, ...v.map(a => vide.includes(n) ? '' : NUM.n(a))]),
    ligne: iL >= 0 ? iL : null, flash: iF >= 0 ? [0, 1, 2, 3, 4, 5, 6].map(j => `${iF},${j}`) : [] });
}
const blocBleu = () => `<rect x="${G1.x + G1.l0 + 3}" y="${G1.y + G1.lh + 3}" width="${4 * G1.lc - 6}" height="${4 * G1.lh - 6}" rx="6" fill="#bfdbfe" fill-opacity=".35" stroke="${BLEU}" stroke-width="3"/>`;
const bandes1 = (idx, coul = '#fca5a5') => idx.map(i => `<rect x="${G1.x + 2}" y="${G1.y + G1.lh * (i + 1) + 1}" width="${W1 - 4}" height="${G1.lh - 2}" fill="${coul}" fill-opacity=".4"/>`).join('');
const sys1 = (k, surl = []) => systeme(etat1(k).map(([n, v]) => [`(${n})`, eq(v, V1), surl.includes(n)]));
const EXPR1 = { a: 'x11 = −252 + x22 + x23', b: 'x12 = 266 − x22', c: 'x13 = 192 − x23', e: 'x21 = 394 − x22 − x23' };
/* écran « appliquer l'opération k » : la ligne, la ligne retirée, le résultat posé sous la matrice, puis la matrice à jour */
async function sceneOp1(S, k, anim, fait) {
  const op = OPS1[k - 1], g = S.dessine('<g></g>'), d = S.dessine('<g></g>'), cg = S.dessine('<g></g>');
  const av = Object.fromEntries(etat1(k - 1));
  const rows = [[`(${op.l})`, av[op.l]], [`− (${op.par})`, av[op.par]], ['=', op.res, true]];
  const poser = (e, n) => {
    g.innerHTML = mat1(e, { l: op.l, flash: e === k && anim ? op.l : null }) + (e === 5 ? blocBleu() : '');
    d.innerHTML = sys1(e, [op.l, op.par]) + T(506, 262, `Opération : ${op.nom}`, { t: 18, g: 800, c: BRUN })
      + (e === k ? T(506, 296, `nouvelle (${op.l}) :`, { t: 14, g: 800, c: GRIS }) + T(506, 324, eq(op.res, V1), { t: 16, mono: true, g: 800 }) : '');
    cg.innerHTML = calc(rows.slice(0, n), CALC1);
  };
  if (!anim) return poser(fait ? k : k - 1, fait ? 3 : 0);
  poser(k - 1, 0);
  for (let n = 1; n <= 3; n++) { await S.pause(650); poser(k - 1, n); }
  await S.pause(500); poser(k, 3);
}
/* l'exercice du cours 1 (diapo 33) */
const X0 = { L1: [1, 2, 2, 2], L2: [1, 3, -2, -1], L3: [3, 5, 8, 8] };
const XOPS = [{ L2: [0, 1, -4, -3], L3: [0, -1, 2, 2] }, { L3: [0, 0, -2, -1] }];
const etatX = k => { const m = { ...X0 }; XOPS.slice(0, k).forEach(o => Object.assign(m, o)); return ['L1', 'L2', 'L3'].map(n => [n, m[n]]); };
const nomL = n => n.replace(/(\d)/, '<$1>');
const VX = ['x', 'y', 'z'];
const GX = { x: 16, y: 24, l0: 56, lc: 66, lh: 38 };
const CALCX = { cx: j => GX.x + GX.l0 + j * GX.lc + GX.lc / 2, xl: GX.x + GX.l0 / 2, y0: 232, xmax: GX.x + GX.l0 + 4 * GX.lc, sep: GX.x + GX.l0 + 3 * GX.lc };
function matX(k, o = {}) {
  const et = etatX(k), idx = n => et.findIndex(([m]) => m === n);
  return NUM.tableSVG({ ...GX, cols: ['x', 'y', 'z', 'b'], zSepare: false,
    lignes: et.map(([n, v]) => [nomL(n), ...v.map(a => n === o.cache ? '?' : NUM.n(a))]),
    ligne: o.l ? idx(o.l) : null, flash: (o.flash || []).flatMap(n => [0, 1, 2, 3].map(j => `${idx(n)},${j}`)) });
}
const sysX = (k, surl = [], cache) => systeme(etatX(k).map(([n, v]) => [nomL(n), n === cache ? '?' : eq(v, VX), surl.includes(n)]), 'L’exercice du cours 1 (diapo 33)');
async function sceneX(S, c, e0, rows, ops) {
  const g = S.dessine('<g></g>'), d = S.dessine('<g></g>'), cg = S.dessine('<g></g>');
  const poser = (e, n) => {
    g.innerHTML = matX(e, { flash: e > e0 && c.anim ? Object.keys(XOPS[e0]) : [] });
    d.innerHTML = sysX(e, Object.keys(XOPS[e0])) + lignesTxt(506, 236, ops.map(t => [t, BRUN, 17, 800]), 30);
    cg.innerHTML = calc(rows.slice(0, n), CALCX);
  };
  if (!c.anim) return poser(c.fait ? e0 + 1 : e0, c.fait ? 3 : 0);
  poser(e0, 0);
  for (let n = 1; n <= 3; n++) { await S.pause(650); poser(e0, n); }
  await S.pause(500); poser(e0 + 1, 3);
}

function carnet1(o = {}) {
  let h = H.champ('Inconnues', 'x<sub>11</sub> … x<sub>23</sub>') + H.champ('Capacités', 'A<sub>1</sub> 206 · A<sub>2</sub> 394') + H.champ('Besoins', 'M<sub>1</sub> 142 · M<sub>2</sub> 266 · M<sub>3</sub> 192');
  if (o.egal) h += H.champ('Totaux', '600 = 600 ⇒ 5 égalités', mq(o.egal));
  let p = '';
  if (o.lignes != null) p += H.champ('Matrice', o.lignes === 5 ? '5 lignes, (a) à (e)' : `${o.lignes} ligne${o.lignes > 1 ? 's' : ''} sur 5`, mq(o.lignesNew));
  if (o.ops) p += H.table(['Opération', 'Ligne obtenue'], OPS1.slice(0, o.ops).map(op => [op.nom, op.res ? `${op.res.slice(0, 6).map(a => NUM.n(a)).join(' ')} | ${NUM.n(op.res[6])}` : '(d) retirée']), { nouv: o.opsNew ? o.ops - 1 : -1 });
  let e = '';
  if (o.libres) e += H.champ('Variables libres', 'x<sub>22</sub>, x<sub>23</sub>', mq(o.libres));
  if (o.expr) e += ['a', 'b', 'c', 'e'].slice(0, o.expr).map(n => `<div class="champ"><code>${html(EXPR1[n])}</code></div>`).join('');
  if (o.exo) e += H.champ('Exercice (cours 1)', o.exo === 'esc' ? 'en escalier' : '(x, y, z) = (3, −1, 1/2)', mq(o.exoNew));
  return H.env('data', 'Le problème', 'transport d’acier', h) + (p ? H.env('paquet', 'Le pivot de Gauss', 'opérations sur les lignes', p) : '')
    + (e ? H.env('trame', 'La forme échelonnée', 'diapo 8', e) : '') + (o.vide ? H.vide(o.vide) : '');
}
const ESC_INFO = (cap, rep) => [['Capacités', GRIS, 14, 800], [`x11 + x12 + x13 ${rep || '≤'} 206`, rep ? VERT : ENCRE, 15, 700, 1], [`x21 + x22 + x23 ${rep || '≤'} 394`, rep ? VERT : ENCRE, 15, 700, 1],
  ['Besoins', GRIS, 14, 800], [`x11 + x21 ${rep || '≥'} 142`, rep ? VERT : ENCRE, 15, 700, 1], [`x12 + x22 ${rep || '≥'} 266`, rep ? VERT : ENCRE, 15, 700, 1], [`x13 + x23 ${rep || '≥'} 192`, rep ? VERT : ENCRE, 15, 700, 1]];

JEU.niveau('m4-n1', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'Le transport d’acier : le réseau des aciéries et des chaînes, puis la matrice du système transformée ligne par ligne',
  astuce: 'Fais ce que demande « Le cours » sur la figure ; le carnet, à droite, garde les résultats. Flèches ← → pour avancer ou reculer.',
  init(S) { S.ajoute(S.fond.objets, boite(490, 20, 390, 380)); },
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Au monde 2, tu as écrit le problème du fabricant d’automobiles : deux aciéries A<sub>1</sub> et A<sub>2</sub> livrent l’acier à trois chaînes
        de montage M<sub>1</sub>, M<sub>2</sub>, M<sub>3</sub>. x<sub>ij</sub> est la quantité envoyée de A<sub>i</sub> à M<sub>j</sub> ; une unité coûte le nombre
        écrit sur la flèche, et on veut <b>minimiser</b> le coût t.
        <p><b>Ta mission :</b> simplifier le système des contraintes par le <b>pivot de Gauss</b>, jusqu’à exprimer quatre quantités en fonction des deux autres.</p>`,
      panneau: () => carnet1({ vide: 'Le carnet se remplira au fil des étapes.' }),
      async scene(S, r) {
        const g = S.dessine(reseau());
        info(S, [['Capacités des aciéries', GRIS, 14, 800], ['A<1> : 206 · A<2> : 394', BRUN, 16, 800], ['Besoins des chaînes', GRIS, 14, 800], ['M<1> : 142 · M<2> : 266 · M<3> : 192', BLEU, 16, 800], null,
          ['Coût total à minimiser (diapo 5)', GRIS, 14, 800], ['t = 9x11 + 16x12 + 28x13', ROUGE, 16, 800], ['+ 14x21 + 29x22 + 19x23', ROUGE, 16, 800], null, ['6 inconnues, 5 contraintes', GRIS, 15], ['→ le pivot de Gauss', BRUN, 18, 800]]);
        if (r.anim) await S.apparait(g, 700);
      } },

    { titre: 'Cinq égalités', source: 'Cours 2 · diapo 5',
      cours: [
        { texte: 'Les contraintes du monde 2 : chaque aciérie livre <b>au plus</b> sa capacité (≤), chaque chaîne reçoit <b>au moins</b> son besoin (≥). Le cours compare les deux totaux.',
          faire: 'Affiche les deux totaux.',
          action: { bascule: ['Capacités des aciéries', 'Besoins des chaînes'] },
          apres: ['206 + 394 = <b>600</b>.', '142 + 266 + 192 = <b>600</b>. Les deux totaux sont égaux : le cours en conclut que les 5 inégalités sont des <b>égalités</b> (diapo 5).'],
          scene(S, c) {
            S.dessine(reseau({ vif: c.choix === 0 ? ['A1', 'A2'] : c.choix === 1 ? ['M1', 'M2', 'M3'] : [] }));
            const deux = c.vus.size === 2;
            info(S, ESC_INFO(true, deux ? '=' : '').concat([null, [c.vus.has(0) ? '206 + 394 = 600' : '', BRUN, 17, 800], [c.vus.has(1) ? '142 + 266 + 192 = 600' : '', BLEU, 17, 800], [deux ? '600 = 600 ⇒ 5 égalités' : '', VERT, 17, 800]]));
          },
          panneau: c => carnet1({ egal: c.vus.size === 2 ? 'new' : false }) }],
      texte: 'Retour à la mission. Un autre fabricant a deux aciéries de capacités <b>300</b> et <b>250</b>, et trois chaînes dont les besoins sont <b>200</b>, <b>150</b> et <b>200</b>.',
      q: { p: 'Ses 5 contraintes de capacité et de besoin sont-elles des égalités ?', colonne: true, o: [
        ['Oui : 300 + 250 = 550 et 200 + 150 + 200 = 550, les deux totaux sont égaux', true, 'Même raisonnement que la diapo 5 : capacités totales = besoins totaux (550), donc les 5 inégalités sont des égalités.'],
        ['Non : il y a deux aciéries mais trois chaînes', false, 'Le nombre d’usines ne compte pas : on compare les totaux. 300 + 250 = 550 et 200 + 150 + 200 = 550 sont égaux : ce sont des égalités.'],
        ['Non : seules les 3 contraintes des chaînes (≥) deviennent des égalités', false, 'La diapo 5 transforme les 5 contraintes, capacités comprises, dès que les deux totaux sont égaux : ici 550 = 550.']] },
      panneau: () => carnet1({ egal: true }),
      scene(S, r) {
        S.dessine(reseau({ cap: { A1: 300, A2: 250, M1: 200, M2: 150, M3: 200 }, label: () => null }));
        info(S, [['Un autre fabricant (entraînement)', GRIS, 14, 800], ['Aciéries : 300 et 250', BRUN, 16, 800], ['Chaînes : 200, 150 et 200', BLEU, 16, 800], null]
          .concat(r.repondu ? [['300 + 250 = 550', BRUN, 17, 800], ['200 + 150 + 200 = 550', BLEU, 17, 800], ['550 = 550 ⇒ 5 égalités', VERT, 17, 800]] : [['Compare les deux totaux.', GRIS, 15]]));
      } },

    { titre: 'Le système en matrice', source: 'Cours 2 · diapo 6',
      cours: [
        { texte: `Le pivot de Gauss travaille sur la <b>matrice</b> du système : une ligne par égalité, un coefficient par inconnue (1 si elle est
            présente, 0 sinon), puis le second membre après la barre. Le cours nomme les lignes (a) à (e).`,
          faire: 'Clique sur les 5 égalités (à droite) pour remplir la matrice.',
          action: { clic: ['ea', 'eb', 'ec', 'ed', 'ee'] },
          apres: 'Exemple, ligne (d) : x<sub>11</sub> + x<sub>12</sub> + x<sub>13</sub> = 206 donne 1 1 1 0 0 0 | 206. La matrice contient tout le système.',
          scene(S, c) {
            const noms = ['a', 'b', 'c', 'd', 'e'], dern = c.dernier ? c.dernier.slice(1) : null;
            S.dessine(mat1(0, { vide: noms.filter(n => !c.vus.has('e' + n)), l: dern, flash: c.anim ? dern : null }));
            let s = T(506, 50, 'Les 5 égalités (diapo 6)', { t: 14, g: 800, c: GRIS });
            noms.forEach((n, i) => {
              const y = 86 + i * 38, vu = c.vus.has('e' + n);
              s += zone('e' + n, 498, y - 22, 374, 32, { fond: vu ? '#dcfce7' : '#fff', trait: vu ? VERT : '#94a3b8', plein: vu, contenu: T(506, y, `(${n})`, { t: 15, g: 800, c: BRUN }) + T(552, y, eq(M0[n], V1), { t: 15, mono: true }) });
            });
            S.dessine(s);
            if (dern) info(S, [[`(${dern}) devient la ligne`, GRIS, 14, 800], [`${M0[dern].slice(0, 6).join(' ')} | ${M0[dern][6]}`, BRUN, 18, 800, 1]], { y: 302 });
            else info(S, [['Clique sur une égalité.', GRIS, 15]], { y: 302 });
          },
          panneau: c => carnet1({ egal: true, lignes: c.vus.size, lignesNew: c.anim }) }],
      texte: 'Retour à la mission. Échauffement sur l’exercice du cours 1 (diapo 33) : trois égalités en x, y, z (à droite). Ses lignes L<sub>1</sub> et L<sub>3</sub> sont déjà dans la matrice.',
      q: { p: 'Écris la ligne L<sub>2</sub> de sa matrice : les coefficients de x, y, z, puis le second membre.', saisie: {
        verifier: NUM.nombres([1, 3, -2, -1], 0, 'L₂ : x + 3y − 2z = −1. Le signe moins fait partie du coefficient.'), aide: 'x ; y ; z ; second membre', essai: '1 ; 3 ; −2 ; −1',
        ex: 'x + 3y − 2z = −1 donne la ligne 1 3 −2 | −1 : le coefficient de x est 1, celui de z est −2.' } },
      panneau: () => carnet1({ egal: true, lignes: 5 }),
      scene(S, r) {
        S.dessine(matX(0, { cache: r.repondu ? null : 'L2', l: 'L2', flash: r.anim ? ['L2'] : [] }));
        S.dessine(sysX(0, ['L2']));
        info(S, r.repondu ? [['L<2> : x + 3y − 2z = −1', GRIS, 15], ['→ 1 3 −2 | −1', BRUN, 18, 800, 1]] : [['L<2> : x + 3y − 2z = −1', GRIS, 15], ['→ ? ? ? | ?', BRUN, 18, 800, 1]], { y: 248 });
      } },

    { titre: 'Soustraire une ligne', source: 'Cours 2 · diapo 7',
      cours: [
        { texte: 'Pour <b>éliminer</b> x<sub>11</sub> de la ligne (d), le prof lui retire la ligne (a), qui contient aussi x<sub>11</sub> : on note <b>d ← d − a</b>. On soustrait colonne par colonne, second membre compris.',
          faire: 'Applique l’opération.',
          action: { bouton: 'Appliquer d ← d − a' },
          apres: '206 − 142 = 64 : la ligne (d) devient 0 1 1 −1 0 0 | 64. Le 1 sous x<sub>11</sub> a disparu.',
          scene: (S, c) => sceneOp1(S, 1, c.anim, c.fait),
          panneau: c => carnet1({ egal: true, lignes: 5, ops: c.fait ? 1 : 0, opsNew: true }) },
        { texte: 'La ligne (d) contient encore x<sub>12</sub>. La ligne (b) le contient aussi : on fait <b>d ← d − b</b>.',
          faire: 'Applique l’opération.',
          action: { bouton: 'Appliquer d ← d − b' },
          apres: '64 − 266 = −202 : la ligne (d) devient 0 0 1 −1 −1 0 | −202.',
          scene: (S, c) => sceneOp1(S, 2, c.anim, c.fait),
          panneau: c => carnet1({ egal: true, lignes: 5, ops: c.fait ? 2 : 1, opsNew: c.fait }) }],
      texte: 'Retour à la mission. Il reste x<sub>13</sub> dans la ligne (d) ; la ligne (c) le contient. L’opération suivante est <b>d ← d − c</b>.',
      q: { p: 'Écris la nouvelle ligne (d) : les 6 coefficients, puis le second membre.', saisie: {
        verifier: NUM.nombres([0, 0, 0, -1, -1, -1, -394], 0, 'Soustrais (c) = 0 0 1 0 0 1 | 192 à (d) = 0 0 1 −1 −1 0 | −202, colonne par colonne.'), aide: '7 nombres séparés par ;', essai: '0 ; 0 ; 0 ; −1 ; −1 ; −1 ; −394',
        ex: '(d) − (c) : 1 − 1 = 0 sous x<sub>13</sub>, 0 − 1 = −1 sous x<sub>23</sub>, −202 − 192 = −394. La ligne (d) devient 0 0 0 −1 −1 −1 | −394.' } },
      panneau: r => carnet1({ egal: true, lignes: 5, ops: r.repondu ? 3 : 2, opsNew: r.repondu }),
      scene(S, r) {
        if (r.repondu) return sceneOp1(S, 3, r.anim, true);
        S.dessine(mat1(2, { l: 'd' }) + bandes1([2], '#bfdbfe'));
        S.dessine(sys1(2, ['c', 'd']) + T(506, 262, 'Opération : d ← d − c', { t: 18, g: 800, c: BRUN }) + T(506, 296, 'nouvelle (d) : ?', { t: 15, g: 800, c: GRIS }));
      } },

    { titre: 'La forme échelonnée', source: 'Cours 2 · diapos 7 et 8',
      cours: [
        { texte: 'Compare la nouvelle ligne (d) et la ligne (e) : la diapo 7 les surligne en rouge.',
          faire: 'Compare les deux lignes.',
          action: { bouton: 'Comparer (d) et (e)' },
          apres: '(d) = 0 0 0 −1 −1 −1 | −394 est exactement l’<b>opposée</b> de (e) = 0 0 0 1 1 1 | 394 : elle n’apporte rien de nouveau. Le prof la retire ; il reste <b>4</b> lignes (diapo 7).',
          async scene(S, c) {
            const g = S.dessine('<g></g>'), d = S.dessine('<g></g>');
            const TX = [['(d) = −(e)', ROUGE, 22, 800], ['(d) n’apporte rien de nouveau :', GRIS, 15], ['on la retire, il reste 4 lignes.', GRIS, 15]];
            const poser = (barre, n) => {
              g.innerHTML = mat1(3) + bandes1([3, 4]) + (barre ? `<path d="M${G1.x + 8} ${G1.y + G1.lh * 4.5}H${G1.x + W1 - 8}" stroke="${ROUGE}" stroke-width="3"/>` : '');
              d.innerHTML = sys1(3, ['d', 'e']) + lignesTxt(506, 262, TX.slice(0, n), 30);
            };
            if (!c.anim) return poser(c.fait, c.fait ? 3 : 0);
            poser(false, 0); await S.pause(700); poser(false, 1); await S.pause(1300); poser(true, 3);
          },
          panneau: c => carnet1({ egal: true, lignes: 5, ops: c.fait ? 4 : 3, opsNew: c.fait }) },
        { texte: 'Dernière opération du prof : <b>a ← a − e</b>, pour éliminer x<sub>21</sub> de la ligne (a).',
          faire: 'Applique l’opération.',
          action: { bouton: 'Appliquer a ← a − e' },
          apres: `Les colonnes x<sub>11</sub>, x<sub>12</sub>, x<sub>13</sub>, x<sub>21</sub> (en bleu) ont un seul 1 par ligne, et des 0 ailleurs : c’est la
            <b>forme échelonnée</b>. Les deux autres inconnues, x<sub>22</sub> et x<sub>23</sub>, apparaissent comme <b>libres</b> (diapo 8).`,
          scene: (S, c) => sceneOp1(S, 5, c.anim, c.fait),
          panneau: c => carnet1({ egal: true, lignes: 5, ops: c.fait ? 5 : 4, opsNew: c.fait, libres: c.fait ? 'new' : false }) },
        { texte: 'Chaque ligne se relit comme une égalité. Ligne (a) : x<sub>11</sub> − x<sub>22</sub> − x<sub>23</sub> = −252, donc <b>x<sub>11</sub> = −252 + x<sub>22</sub> + x<sub>23</sub></b> : les variables libres passent de l’autre côté en changeant de signe.',
          faire: 'Clique sur les lignes (a), (b) et (c) de la matrice pour les relire.',
          action: { clic: ['la', 'lb', 'lc'] },
          apres: 'Les inconnues du bloc bleu s’écrivent en fonction des seules variables libres x<sub>22</sub> et x<sub>23</sub> (diapo 8).',
          scene(S, c) {
            S.dessine(mat1(5, { l: c.dernier ? c.dernier.slice(1) : null }) + blocBleu());
            S.dessine(['a', 'b', 'c'].map((n, i) => zone('l' + n, G1.x + 1, G1.y + G1.lh * (i + 1) + 1, W1 - 2, G1.lh - 2, { trait: c.vus.has('l' + n) ? VERT : '#94a3b8' })).join(''));
            S.dessine(T(G1.x, 268, 'Bloc bleu : x11, x12, x13, x21', { t: 15, c: BLEU, g: 800 }) + T(G1.x, 296, 'Variables libres : x22, x23', { t: 15, c: BRUN, g: 800 }));
            info(S, [['Lecture des lignes', GRIS, 14, 800]].concat(['a', 'b', 'c'].map(n => c.vus.has('l' + n) ? [`(${n}) ${EXPR1[n]}`, ENCRE, 16, 700, 1] : [`(${n}) ?`, GRIS, 16, 700, 1])), { pas: 34 });
          },
          panneau: c => carnet1({ egal: true, lignes: 5, ops: 5, libres: true, expr: ['la', 'lb', 'lc'].filter(k => c.vus.has(k)).length === 3 ? 3 : 0 }) }],
      texte: 'Retour à la mission. Il reste la ligne (e) : 0 0 0 1 1 1 | 394.',
      q: { p: 'Que vaut x<sub>21</sub> en fonction des variables libres ?', colonne: true, o: [
        ['x<sub>21</sub> = 394 − x<sub>22</sub> − x<sub>23</sub>', true, 'Ligne (e) : x<sub>21</sub> + x<sub>22</sub> + x<sub>23</sub> = 394. On fait passer x<sub>22</sub> et x<sub>23</sub> de l’autre côté : x<sub>21</sub> = 394 − x<sub>22</sub> − x<sub>23</sub>.'],
        ['x<sub>21</sub> = 394 + x<sub>22</sub> + x<sub>23</sub>', false, 'En changeant de côté, x<sub>22</sub> et x<sub>23</sub> changent de signe : x<sub>21</sub> = 394 − x<sub>22</sub> − x<sub>23</sub>.'],
        ['x<sub>21</sub> = 394', false, 'x<sub>22</sub> et x<sub>23</sub> sont aussi dans la ligne (e) (les deux 1 à droite) : x<sub>21</sub> = 394 − x<sub>22</sub> − x<sub>23</sub>.']] },
      panneau: r => carnet1({ egal: true, lignes: 5, ops: 5, libres: true, expr: r.repondu ? 4 : 3 }),
      scene(S, r) {
        S.dessine(mat1(5, { l: 'e' }) + blocBleu());
        S.dessine(T(G1.x, 268, 'Bloc bleu : x11, x12, x13, x21', { t: 15, c: BLEU, g: 800 }) + T(G1.x, 296, 'Variables libres : x22, x23', { t: 15, c: BRUN, g: 800 }));
        info(S, [['Lecture des lignes', GRIS, 14, 800]].concat(['a', 'b', 'c'].map(n => [`(${n}) ${EXPR1[n]}`, ENCRE, 16, 700, 1]), [[r.repondu ? `(e) ${EXPR1.e}` : '(e) x21 = ?', r.repondu ? VERT : ROUGE, 16, 800, 1]]), { pas: 34 });
      } },

    { titre: 'L’exercice du cours 1', source: 'Cours 1 · diapo 33',
      cours: [
        { texte: 'Retour à l’exercice : on élimine x des lignes L<sub>2</sub> et L<sub>3</sub> avec L<sub>1</sub>. L<sub>3</sub> commence par 3x : on lui retire <b>trois fois</b> L<sub>1</sub>, L<sub>3</sub> ← L<sub>3</sub> − 3L<sub>1</sub> (le prof retire aussi des multiples de lignes, diapo 36 du cours 2).',
          faire: 'Applique les deux opérations.',
          action: { bouton: 'Appliquer L₂ ← L₂ − L₁ et L₃ ← L₃ − 3L₁' },
          apres: 'L<sub>2</sub> devient 0 1 −4 | −3 et L<sub>3</sub> devient 0 −1 2 | 2 : plus de x sous la première ligne.',
          scene: (S, c) => sceneX(S, c, 0, [['L<3>', X0.L3], ['− 3L<1>', X0.L1.map(a => 3 * a)], ['=', XOPS[0].L3, true]], ['L<2> ← L<2> − L<1>', 'L<3> ← L<3> − 3L<1>']),
          panneau: c => carnet1({ egal: true, lignes: 5, ops: 5, libres: true, expr: 4, exo: c.fait ? 'esc' : false }) },
        { texte: 'Il reste à éliminer y de L<sub>3</sub>. L<sub>3</sub> contient −y et L<sub>2</sub> contient +y : on les <b>ajoute</b>, L<sub>3</sub> ← L<sub>3</sub> + L<sub>2</sub>.',
          faire: 'Applique l’opération.',
          action: { bouton: 'Appliquer L₃ ← L₃ + L₂' },
          apres: 'L<sub>3</sub> devient 0 0 −2 | −1 : elle ne contient plus que z, donc −2z = −1. On <b>remonte</b> ensuite : L<sub>2</sub> donne y, puis L<sub>1</sub> donne x.',
          scene: (S, c) => sceneX(S, c, 1, [['L<3>', XOPS[0].L3], ['+ L<2>', XOPS[0].L2], ['=', XOPS[1].L3, true]], ['L<3> ← L<3> + L<2>']),
          panneau: () => carnet1({ egal: true, lignes: 5, ops: 5, libres: true, expr: 4, exo: 'esc' }) }],
      texte: 'Retour à la mission. Le système de l’exercice est maintenant en escalier (à gauche).',
      q: { p: 'Résous-le : écris x ; y ; z.', saisie: {
        verifier: NUM.nombres([3, -1, 0.5], 1e-9, 'Commence par L₃ : −2z = −1. Puis L₂ : y − 4z = −3. Puis L₁ : x + 2y + 2z = 2.'), aide: 'x ; y ; z', essai: '3 ; −1 ; 1/2',
        ex: 'L<sub>3</sub> : z = 1/2. L<sub>2</sub> : y = −3 + 4 × 1/2 = −1. L<sub>1</sub> : x = 2 − 2 × (−1) − 2 × 1/2 = 3. Solution (3, −1, 1/2) ; vérification sur l’ancienne L<sub>3</sub> : 9 − 5 + 4 = 8.' } },
      panneau: r => carnet1({ egal: true, lignes: 5, ops: 5, libres: true, expr: 4, exo: r.repondu ? 'sol' : 'esc', exoNew: r.repondu ? 'new' : '' }),
      scene(S, r) {
        S.dessine(matX(2));
        S.dessine(sysX(2));
        info(S, r.repondu ? [['On remonte :', GRIS, 14, 800], ['L<3> : z = 1/2', BRUN, 17, 800], ['L<2> : y = −3 + 4 × 1/2 = −1', BRUN, 17, 800], ['L<1> : x = 2 + 2 − 1 = 3', BRUN, 17, 800], ['(x, y, z) = (3, −1, 1/2)', VERT, 19, 800]]
          : [['On remonte :', GRIS, 14, 800], ['L<3> : z = ?', BRUN, 17, 800], ['L<2> : y = ?', BRUN, 17, 800], ['L<1> : x = ?', BRUN, 17, 800]], { y: 216 });
        S.dessine(T(GX.x, 222, 'En escalier :', { t: 14, g: 800, c: GRIS }) + T(GX.x, 250, 'L<3> ne contient plus que z,', { t: 15, c: GRIS }) + T(GX.x, 274, 'L<2> plus que y et z.', { t: 15, c: GRIS }));
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Le système du transport est échelonné : quatre quantités ne dépendent plus que de x<sub>22</sub> et x<sub>23</sub>. Au niveau suivant, on s’en sert pour trouver le plan le moins cher.'
        + H.cle('le <b>pivot de Gauss</b> transforme la matrice du système par des opérations sur les lignes (d ← d − a, ou un multiple : L<sub>3</sub> ← L<sub>3</sub> − 3L<sub>1</sub>) pour faire apparaître des 0. '
          + 'Une ligne opposée à une autre n’apporte rien et disparaît. Dans la <b>forme échelonnée</b>, les inconnues hors du bloc sont <b>libres</b> ; les autres s’expriment en fonction d’elles : '
          + 'x<sub>11</sub> = −252 + x<sub>22</sub> + x<sub>23</sub>, x<sub>12</sub> = 266 − x<sub>22</sub>, x<sub>13</sub> = 192 − x<sub>23</sub>, x<sub>21</sub> = 394 − x<sub>22</sub> − x<sub>23</sub>.'),
      panneau: () => carnet1({ egal: true, lignes: 5, ops: 5, libres: true, expr: 4, exo: 'sol' }),
      scene(S) {
        S.dessine(mat1(5) + blocBleu());
        S.dessine(T(G1.x, 268, 'Bloc bleu : x11, x12, x13, x21', { t: 15, c: BLEU, g: 800 }) + T(G1.x, 296, 'Variables libres : x22, x23', { t: 15, c: BRUN, g: 800 }));
        info(S, [['La forme échelonnée (diapo 8)', GRIS, 14, 800]].concat(['a', 'b', 'c', 'e'].map(n => [EXPR1[n], ENCRE, 16, 700, 1])), { pas: 34 });
      } }
  ]
});

/* ======================================================================================================
   m4-n2 · Le transport résolu (Cours 2 diapos 8 à 12)
   ====================================================================================================== */
const VAL2 = (a, b) => [-252 + a + b, 266 - a, 192 - b, 394 - a - b, a, b];
const SOL2 = [0, 206, 0, 142, 60, 192];
const EXPR2 = ['x11 = −252 + x22 + x23', 'x12 = 266 − x22', 'x13 = 192 − x23', 'x21 = 394 − x22 − x23'];
const T2 = 't = 8x22 − 14x23 + 12 880';
/* les six quantités en barres (bleu : bloc ; brun : variables libres ; rouge : négative, interdite) */
function barres(x22, x23) {
  const v = VAL2(x22, x23), B = 230, k = .4;
  let s = `<path d="M24 ${B}H444" stroke="${GRIS}" stroke-width="2"/>` + T(20, B + 5, '0', { t: 13, a: 'end', c: GRIS });
  v.forEach((a, i) => {
    const cx = 60 + i * 68, h = Math.abs(a) * k, neg = a < -1e-6, libre = i >= 4, coul = neg ? ROUGE : libre ? BRUN : BLEU;
    if (h > .5) s += `<rect x="${cx - 22}" y="${neg ? B : B - h}" width="44" height="${h}" rx="5" fill="${coul}" opacity=".85"/>`;
    s += T(cx, neg ? B + h + 18 : B - h - 8, NUM.n(Math.round(a)), { t: 14, g: 800, a: 'middle', c: coul });
    s += T(cx, 404, V1[i], { t: 16, g: 800, a: 'middle', c: libre ? BRUN : ENCRE });
  });
  return s + T(24, 28, 'rouge : quantité négative, interdite', { t: 13, c: ROUGE, g: 700 });
}
const IDX2 = { 11: 0, 12: 1, 13: 2, 21: 3, 22: 4, 23: 5 };
/* le plan de transport sur le réseau ; sel = '1' ou '2' : l'aciérie mise en avant */
const flots = sel => reseau({
  label: ij => SOL2[IDX2[ij]] ? String(SOL2[IDX2[ij]]) : null, pale: ij => !SOL2[IDX2[ij]],
  ep: ij => SOL2[IDX2[ij]] ? 3 + SOL2[IDX2[ij]] / 50 : 2,
  coul: ij => !SOL2[IDX2[ij]] ? '#7c89a8' : sel && ij[0] !== sel ? '#9aa6bd' : BRUN, vif: sel ? ['A' + sel] : [] });
/* les quatre expressions dans la boîte de droite, cliquables ou non, avec un commentaire à droite de chacune */
function expressions(S, o = {}) {
  let s = '';
  EXPR2.forEach((e, i) => {
    const y = (o.y || 150) + i * 36, k = o.k?.(i), com = o.com?.(i);
    const contenu = T(510, y, e, { t: 15, mono: true }) + (com ? T(866, y, com[0], { t: 15, g: 800, a: 'end', c: com[1] || BRUN }) : '');
    s += k ? zone(k, 498, y - 23, 374, 32, { fond: '#fff', trait: o.vu?.(i) ? VERT : '#94a3b8', plein: o.vu?.(i), contenu }) : contenu;
  });
  S.dessine(s);
}
const tAvant = S => S.dessine(T(506, 50, 'Le coût avant remplacement', { t: 14, g: 800, c: GRIS }) + T(506, 80, 't = 9x11 + 16x12 + 28x13', { t: 16, c: ROUGE, g: 800 }) + T(506, 106, '+ 14x21 + 29x22 + 19x23', { t: 16, c: ROUGE, g: 800 }));
function carnet2(o = {}) {
  const h = ['a', 'b', 'c', 'e'].map((n, i) => `<div class="champ"><span>(${n})</span><code>${html(EXPR2[i])}</code></div>`).join('');
  let c = '';
  if (o.k22) c += H.champ('Coefficient de x<sub>22</sub>', '8', mq(o.k22));
  if (o.k0) c += H.champ('Constante', '12 880', mq(o.k0));
  if (o.t) c += H.champ('Coût', html(T2), mq(o.t));
  if (o.sens) c += H.champ('Pour minimiser', 'x<sub>22</sub> petit, x<sub>23</sub> grand', mq(o.sens));
  let s = '';
  if (o.x23) s += H.champ('x<sub>23</sub> = 192', 'car x<sub>13</sub> = 192 − x<sub>23</sub> ≥ 0', mq(o.x23));
  if (o.x22) s += H.champ('x<sub>22</sub> = 60', 'car x<sub>11</sub> = x<sub>22</sub> − 60 ≥ 0', mq(o.x22));
  if (o.sol) s += H.champ('Plan', '(0, 206, 0, 142, 60, 192)', mq(o.sol));
  if (o.cout) s += H.champ('Coût', 't = 10 672', mq(o.cout));
  if (o.opt) s += H.champ('Preuve', html('t = 8x11 + 22x13 + 10 672'), mq(o.opt));
  if (o.regle) s += H.champ('Optimal si', 'min : coeff. ≥ 0 · max : coeff. ≤ 0', mq(o.regle));
  return H.env('data', 'Le système échelonné', 'niveau 1', h) + (c ? H.env('paquet', 'Le coût', 'en variables libres', c) : '')
    + (s ? H.env('trame', 'La solution', 'diapos 9 à 12', s) : '') + (o.vide ? H.vide(o.vide) : '');
}
const CONTRIB22 = [['+9', BRUN], ['−16', BRUN], ['0', GRIS], ['−14', BRUN]];
const CONTRIB0 = [['−2268', BRUN], ['4256', BRUN], ['5376', BRUN], ['5516', BRUN]];

JEU.niveau('m4-n2', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'Les six quantités du transport en barres, puis le plan de transport sur le réseau des aciéries et des chaînes',
  astuce: 'Fais ce que demande « Le cours » sur la figure ; le carnet, à droite, garde les résultats. Flèches ← → pour avancer ou reculer.',
  init(S) { S.ajoute(S.fond.objets, boite(490, 20, 390, 380)); },
  panneau: () => carnet2(),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Au niveau 1, le pivot de Gauss a exprimé quatre quantités en fonction des variables libres x<sub>22</sub> et x<sub>23</sub> (à droite).
        Si x<sub>22</sub> = x<sub>23</sub> = 0, x<sub>11</sub> vaut −252 : impossible, une quantité est positive ou nulle (barre rouge).
        <p><b>Ta mission :</b> choisir x<sub>22</sub> et x<sub>23</sub> pour que le coût t soit le plus petit possible, sans aucune quantité négative.</p>`,
      panneau: () => carnet2({ vide: 'Le carnet se remplira au fil des étapes.' }),
      async scene(S, r) {
        const g = S.dessine(barres(0, 0));
        info(S, [['Le système échelonné (niveau 1)', GRIS, 14, 800]].concat(EXPR2.map(e => [e, ENCRE, 15, 700, 1]), [null, ['Coût à minimiser', GRIS, 14, 800], ['t = 9x11 + 16x12 + 28x13', ROUGE, 15, 800], ['+ 14x21 + 29x22 + 19x23', ROUGE, 15, 800], null, ['Contrainte : x<ij> ≥ 0', BRUN, 17, 800]]), { pas: 30 });
        if (r.anim) await S.apparait(g, 700);
      } },

    { titre: 'Le coût en variables libres', source: 'Cours 2 · diapo 8',
      cours: [
        { texte: 'On remplace dans t les quatre quantités du bloc par leur expression : t ne dépendra plus que de x<sub>22</sub> et x<sub>23</sub>. Commençons par la part de x<sub>22</sub>.',
          faire: 'Clique sur les quatre expressions pour récolter leurs termes en x₂₂.',
          action: { clic: ['v0', 'v1', 'v2', 'v3'] },
          apres: '9 × (+1) + 16 × (−1) + 28 × 0 + 14 × (−1), plus les 29x<sub>22</sub> déjà dans t : 9 − 16 + 0 − 14 + 29 = <b>8</b>. Le coefficient de x<sub>22</sub> est 8.',
          scene(S, c) {
            S.dessine(barres(0, 0));
            tAvant(S);
            S.dessine(T(506, 136, 'termes en x22 (coût × coefficient) :', { t: 13, c: GRIS, g: 800 }));
            expressions(S, { y: 168, k: i => 'v' + i, vu: i => c.vus.has('v' + i), com: i => c.vus.has('v' + i) ? CONTRIB22[i] : null });
            if (c.fait) info(S, [['9 − 16 + 0 − 14 + 29 = 8', BRUN, 17, 800], ['→ 8x22 dans t', BRUN, 17, 800]], { y: 330 });
          },
          panneau: c => carnet2({ k22: c.fait ? 'new' : false }) },
        { texte: 'Même calcul pour les nombres seuls, la <b>constante</b> de t : chaque coût multiplie le nombre de son expression.',
          faire: 'Calcule la constante.',
          action: { bouton: 'Calculer la constante' },
          apres: '9 × (−252) + 16 × 266 + 28 × 192 + 14 × 394 = −2268 + 4256 + 5376 + 5516 = <b>12 880</b>.',
          async scene(S, c) {
            S.dessine(barres(0, 0));
            tAvant(S);
            S.dessine(T(506, 136, 'constantes (coût × nombre) :', { t: 13, c: GRIS, g: 800 }));
            const e = S.dessine('<g></g>'), fin = () => info(S, [['−2268 + 4256 + 5376 + 5516', BRUN, 16, 800], ['= 12 880', BRUN, 18, 800]], { y: 330 });
            const poser = m => { let h = ''; expressions({ dessine: x => { h += x; } }, { y: 168, com: i => i < m ? CONTRIB0[i] : null }); e.innerHTML = h; };
            if (!c.anim) { poser(c.fait ? 4 : 0); if (c.fait) fin(); return; }
            for (let m = 0; m <= 4; m++) { poser(m); await S.pause(550); }
            fin();
          },
          panneau: c => carnet2({ k22: true, k0: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Il reste la part de x<sub>23</sub> : il apparaît dans x<sub>11</sub> (+x<sub>23</sub>), x<sub>13</sub> (−x<sub>23</sub>) et x<sub>21</sub> (−x<sub>23</sub>), et t contient déjà 19x<sub>23</sub>.',
      q: { p: 'Quel est le coefficient de x<sub>23</sub> dans t ?', saisie: {
        verifier: NUM.nombre(-14, 0, 'Calcule 9 × (+1) + 16 × 0 + 28 × (−1) + 14 × (−1) + 19.'), aide: 'un nombre', essai: '−14',
        ex: '9 + 0 − 28 − 14 + 19 = −14. Finalement <b>t = 8x<sub>22</sub> − 14x<sub>23</sub> + 12 880</b> (diapo 8).' } },
      panneau: r => carnet2({ k22: true, k0: true, t: r.repondu ? 'new' : false }),
      scene(S, r) {
        S.dessine(barres(0, 0));
        tAvant(S);
        S.dessine(T(506, 136, 'termes en x23 (coût × coefficient) :', { t: 13, c: GRIS, g: 800 }));
        const C = [['+9', BRUN], ['0', GRIS], ['−28', BRUN], ['−14', BRUN]];
        expressions(S, { y: 168, com: i => r.repondu ? C[i] : ['?', GRIS] });
        info(S, r.repondu ? [['9 + 0 − 28 − 14 + 19 = −14', BRUN, 17, 800], [T2, ROUGE, 17, 800]] : [['… + 19 (déjà dans t) = ?', BRUN, 17, 800]], { y: 330 });
      } },

    { titre: 'Dans quel sens ?', source: 'Cours 2 · diapo 8',
      cours: [
        { texte: `Maintenant ${html(T2)}. Le coefficient d’une variable libre dit ce que coûte <b>une unité de plus</b>.`,
          faire: 'Augmente chaque variable libre d’une unité.',
          action: { bascule: ['x₂₂ + 1', 'x₂₃ + 1'] },
          apres: ['x<sub>22</sub> passe de 0 à 1 : t <b>augmente</b> de 8. Pour <b>minimiser</b> t, on veut x<sub>22</sub> <b>le plus petit possible</b>.',
            'x<sub>23</sub> passe de 0 à 1 : t <b>baisse</b> de 14. On veut x<sub>23</sub> <b>le plus grand possible</b> (diapo 8).'],
          scene(S, c) {
            S.dessine(T(40, 80, T2, { t: 22, c: ROUGE, g: 800 }));
            if (c.choix === 0) S.dessine(T(40, 150, 'x22 : 0 → 1', { t: 26, c: BRUN, g: 800 }) + T(40, 200, 't = 8 × 1 − 14 × 0 + 12 880', { t: 18 }) + T(40, 250, '= 12 888 : t monte de 8', { t: 22, c: ROUGE, g: 800 }) + D.fleche(400, 330, 400, 230, { couleur: ROUGE, ep: 6 }));
            if (c.choix === 1) S.dessine(T(40, 150, 'x23 : 0 → 1', { t: 26, c: BRUN, g: 800 }) + T(40, 200, 't = 8 × 0 − 14 × 1 + 12 880', { t: 18 }) + T(40, 250, '= 12 866 : t baisse de 14', { t: 22, c: VERT, g: 800 }) + D.fleche(400, 230, 400, 330, { couleur: VERT, ep: 6 }));
            info(S, [['Pour minimiser t (diapo 8)', GRIS, 14, 800], [c.vus.has(0) ? 'x22 : le plus petit possible' : 'x22 : ?', BRUN, 17, 800], [c.vus.has(1) ? 'x23 : le plus grand possible' : 'x23 : ?', BRUN, 17, 800], null, ['Attention : x<ij> ≥ 0 pour tout i, j', GRIS, 15]]);
          },
          panneau: c => carnet2({ k22: true, k0: true, t: true, sens: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Imagine qu’un autre calcul ait donné <b>t = −3x<sub>22</sub> + 5x<sub>23</sub> + 100</b> (exemple d’entraînement).',
      q: { p: 'Pour minimiser ce t, que faut-il viser ?', colonne: true, o: [
        ['x<sub>22</sub> le plus grand possible, x<sub>23</sub> le plus petit possible', true, 'Coefficient −3 : chaque unité de x<sub>22</sub> fait baisser t de 3, on l’augmente. Coefficient +5 : chaque unité de x<sub>23</sub> fait monter t de 5, on le garde petit.'],
        ['x<sub>22</sub> le plus petit possible, x<sub>23</sub> le plus grand possible', false, 'C’était vrai pour t = 8x<sub>22</sub> − 14x<sub>23</sub> + 12 880. Ici les signes sont inversés : −3 devant x<sub>22</sub> (on l’augmente), +5 devant x<sub>23</sub> (on le garde petit).'],
        ['Les deux le plus petit possible', false, 'Le coefficient −3 dit qu’une unité de x<sub>22</sub> fait baisser t de 3 : on a intérêt à l’augmenter.']] },
      panneau: () => carnet2({ k22: true, k0: true, t: true, sens: true }),
      scene(S, r) {
        S.dessine(T(40, 80, 't = −3x22 + 5x23 + 100', { t: 24, c: ROUGE, g: 800 }) + T(40, 112, '(exemple d’entraînement)', { t: 14, c: GRIS }));
        if (r.repondu) S.dessine(T(40, 180, 'x22 + 1 : t baisse de 3', { t: 20, c: VERT, g: 800 }) + T(40, 222, '→ x22 le plus grand possible', { t: 17, c: BRUN }) + T(40, 290, 'x23 + 1 : t monte de 5', { t: 20, c: ROUGE, g: 800 }) + T(40, 332, '→ x23 le plus petit possible', { t: 17, c: BRUN }));
        info(S, [['Règle de l’étape', GRIS, 14, 800], ['coefficient > 0 : garder petit', BRUN, 16, 800], ['coefficient < 0 : faire grandir', BRUN, 16, 800], ['(pour minimiser t)', GRIS, 15]]);
      } },

    { titre: 'Jusqu’où ?', source: 'Cours 2 · diapos 8 et 9',
      cours: [
        { texte: 'On fait grandir x<sub>23</sub> (x<sub>22</sub> reste à 0). Mais toutes les quantités doivent rester positives ou nulles (∀ i, j, x<sub>ij</sub> ≥ 0, diapo 8). Or x<sub>13</sub> = 192 − x<sub>23</sub> diminue.',
          faire: 'Fais grandir x₂₃ et regarde x₁₃.',
          action: { bouton: 'Augmenter x₂₃' },
          apres: 'À x<sub>23</sub> = <b>192</b>, x<sub>13</sub> tombe à 0 : impossible d’aller plus loin. On prend x<sub>23</sub> = 192 et x<sub>13</sub> = 0 (diapo 9).',
          async scene(S, c) {
            const g = S.dessine('<g></g>'), d = S.dessine('<g></g>');
            const poser = b => {
              g.innerHTML = barres(0, b);
              d.innerHTML = lignesTxt(506, 52, [['x22 = 0', BRUN, 18, 800], [`x23 = ${Math.round(b)}`, BRUN, 22, 800], null, [`x13 = 192 − x23 = ${Math.round(192 - b)}`, b >= 191.5 ? VERT : ENCRE, 16, 800, 1], [`x11 = −252 + x23 = ${Math.round(-252 + b)}`, ROUGE, 16, 700, 1], null, [b >= 191.5 ? 'x13 = 0 : on s’arrête à 192' : '', VERT, 17, 800]], 30);
            };
            if (!c.anim) return poser(c.fait ? 192 : 0);
            await S.tween(2600, k => poser(192 * k));
          },
          panneau: c => carnet2({ k22: true, k0: true, t: true, sens: true, x23: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Avec x<sub>23</sub> = 192, la ligne (a) donne x<sub>11</sub> = −252 + x<sub>22</sub> + 192 = <b>x<sub>22</sub> − 60</b> : x<sub>11</sub> est encore négatif (barre rouge). Et on veut x<sub>22</sub> le plus petit possible.',
      q: { p: 'Quelle est la plus petite valeur de x<sub>22</sub> qui rend x<sub>11</sub> positif ou nul ?', saisie: {
        verifier: NUM.nombre(60, 0, 'Il faut x₂₂ − 60 ≥ 0.'), aide: 'un nombre', essai: '60',
        ex: 'x<sub>11</sub> = x<sub>22</sub> − 60 ≥ 0 impose x<sub>22</sub> ≥ 60 ; le plus petit possible : <b>x<sub>22</sub> = 60</b>, et alors x<sub>11</sub> = 0 (diapo 9).' } },
      panneau: r => carnet2({ k22: true, k0: true, t: true, sens: true, x23: true, x22: r.repondu ? 'new' : false }),
      async scene(S, r) {
        const g = S.dessine('<g></g>'), d = S.dessine('<g></g>');
        const poser = a => {
          g.innerHTML = barres(a, 192);
          d.innerHTML = lignesTxt(506, 52, [[`x22 = ${r.repondu ? Math.round(a) : '?'}`, BRUN, 22, 800], ['x23 = 192', BRUN, 18, 800], null, [`x11 = x22 − 60${r.repondu ? ' = ' + Math.round(a - 60) : ''}`, r.repondu && a >= 59.5 ? VERT : ROUGE, 16, 800, 1], [r.repondu ? 'x22 ≥ 60 : le plus petit, 60' : 'x11 ≥ 0 impose x22 ≥ ?', BRUN, 16, 800]], 30);
        };
        if (!r.repondu) return poser(0);
        if (!r.anim) return poser(60);
        await S.tween(1400, k => poser(60 * k));
      } },

    { titre: 'La solution', source: 'Cours 2 · diapos 9 et 11',
      cours: [
        { texte: 'Avec x<sub>22</sub> = 60 et x<sub>23</sub> = 192, les lignes (b) et (e) donnent les deux dernières quantités.',
          faire: 'Clique sur les expressions de x₁₂ et de x₂₁.',
          action: { clic: ['v1', 'v3'] },
          apres: 'x<sub>12</sub> = 266 − 60 = <b>206</b> et x<sub>21</sub> = 394 − 60 − 192 = <b>142</b>. Toutes les quantités sont positives ou nulles : <b>(0, 206, 0, 142, 60, 192)</b> (diapo 9).',
          scene(S, c) {
            S.dessine(barres(60, 192));
            S.dessine(T(506, 50, 'x22 = 60 et x23 = 192', { t: 17, c: BRUN, g: 800 }) + T(506, 80, 'ce que vaut chaque expression :', { t: 13, c: GRIS, g: 800 }));
            const V = [['0', VERT], ['206', VERT], ['0', VERT], ['142', VERT]];
            expressions(S, { y: 116, k: i => i % 2 ? 'v' + i : null, vu: i => c.vus.has('v' + i), com: i => i % 2 === 0 || c.vus.has('v' + i) ? V[i] : ['?', GRIS] });
            if (c.dernier === 'v1') info(S, [['x12 = 266 − 60 = 206', VERT, 17, 800]], { y: 300 });
            if (c.dernier === 'v3') info(S, [['x21 = 394 − 60 − 192 = 142', VERT, 17, 800]], { y: 300 });
            if (c.fait) info(S, [['Tout est ≥ 0 : solution réalisable', VERT, 15, 800]], { y: 340 });
          },
          panneau: c => carnet2({ k22: true, k0: true, t: true, sens: true, x23: true, x22: true, sol: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Le plan de transport est trouvé (à gauche, sur le réseau).',
      q: { p: 'Que coûte-t-il ? Calcule t = 8x<sub>22</sub> − 14x<sub>23</sub> + 12 880.', saisie: {
        verifier: NUM.nombre(10672, 0, 'Calcule 8 × 60 − 14 × 192 + 12 880.'), aide: 'un nombre', essai: '10672',
        ex: '8 × 60 − 14 × 192 + 12 880 = 480 − 2688 + 12 880 = <b>10 672</b>. Même résultat avec la formule de départ : 16 × 206 + 14 × 142 + 29 × 60 + 19 × 192 = 10 672.' } },
      panneau: r => carnet2({ k22: true, k0: true, t: true, sens: true, x23: true, x22: true, sol: true, cout: r.repondu ? 'new' : false }),
      scene(S, r) {
        S.dessine(flots());
        info(S, [['Le plan (diapo 11)', GRIS, 14, 800], ['A<1> → M<2> : 206', BRUN, 16, 800], ['A<2> → M<1> : 142', BRUN, 16, 800], ['A<2> → M<2> : 60', BRUN, 16, 800], ['A<2> → M<3> : 192', BRUN, 16, 800], null, [T2, ROUGE, 15, 800], [r.repondu ? 't = 480 − 2688 + 12 880' : 't = 8 × 60 − 14 × 192 + 12 880', ROUGE, 15, 700], [r.repondu ? 't = 10 672' : 't = ?', ROUGE, 22, 900]]);
      } },

    { titre: 'Est-ce optimal ?', source: 'Cours 2 · diapo 10',
      cours: [
        { texte: 'Est-ce le coût le plus bas ? Le prof change de variables libres : x<sub>11</sub> et x<sub>13</sub>, qui valent 0 dans la solution. Les lignes (a) et (c) donnent x<sub>22</sub> = x<sub>11</sub> + x<sub>13</sub> + 60 et x<sub>23</sub> = 192 − x<sub>13</sub>.',
          faire: 'Remplace x₂₂ et x₂₃ dans t.',
          action: { bouton: 'Remplacer' },
          apres: 't = 8(x<sub>11</sub> + x<sub>13</sub> + 60) − 14(192 − x<sub>13</sub>) + 12 880 = <b>8x<sub>11</sub> + 22x<sub>13</sub> + 10 672</b> (diapo 10).',
          async scene(S, c) {
            S.dessine(flots());
            const L = [['x22 = x11 + x13 + 60 (a et c)', ENCRE, 15, 700, 1], ['x23 = 192 − x13 (c)', ENCRE, 15, 700, 1], null, [T2, ROUGE, 15, 800], ['t = 8(x11 + x13 + 60)', ROUGE, 15, 700], ['− 14(192 − x13) + 12 880', ROUGE, 15, 700], ['t = 8x11 + 22x13 + 10 672', ROUGE, 18, 900]];
            const g = S.dessine('<g></g>');
            if (!c.anim) { g.innerHTML = lignesTxt(506, 52, c.fait ? L : L.slice(0, 2), 32); return; }
            for (let n = 2; n <= L.length; n++) { g.innerHTML = lignesTxt(506, 52, L.slice(0, n), 32); await S.pause(500); }
          },
          panneau: c => carnet2({ k22: true, k0: true, t: true, sens: true, x23: true, x22: true, sol: true, cout: true, opt: c.fait ? 'new' : false }) },
        { texte: 'x<sub>11</sub> et x<sub>13</sub> ne peuvent qu’augmenter (≥ 0), et leurs coefficients 8 et 22 sont positifs.',
          faire: 'Essaie de rendre x₁₁ ou x₁₃ non nul.',
          action: { bascule: ['x₁₁ = 1', 'x₁₃ = 1'] },
          apres: ['t = 8 + 10 672 = 10 680 : plus cher.', 't = 22 + 10 672 = 10 694 : plus cher. On cherche un minimum et les coefficients sont tous positifs : la solution est <b>optimale</b> (diapo 10).'],
          scene(S, c) {
            S.dessine(flots());
            info(S, [['t = 8x11 + 22x13 + 10 672', ROUGE, 17, 900], null,
              [c.choix === 0 ? 'x11 = 1 : t = 8 + 10 672' : c.choix === 1 ? 'x13 = 1 : t = 22 + 10 672' : 'Choisis une variable.', ENCRE, 16, 700],
              [c.choix === 0 ? '= 10 680 > 10 672' : c.choix === 1 ? '= 10 694 > 10 672' : '', ROUGE, 18, 800], null,
              [c.vus.size === 2 ? 'Coefficients tous positifs :' : '', VERT, 16, 800], [c.vus.size === 2 ? 'la solution est optimale.' : '', VERT, 16, 800]]);
          },
          panneau: () => carnet2({ k22: true, k0: true, t: true, sens: true, x23: true, x22: true, sol: true, cout: true, opt: true }) }],
      texte: 'Retour à la mission. Imagine qu’on ait obtenu <b>t = 8x<sub>11</sub> − 3x<sub>13</sub> + 10 000</b>, avec x<sub>11</sub> = x<sub>13</sub> = 0 dans la solution (exemple d’entraînement).',
      q: { p: 'Cette solution serait-elle optimale ?', colonne: true, o: [
        ['Non : augmenter x<sub>13</sub> ferait baisser t de 3 par unité', true, 'Pour un minimum, il faut des coefficients tous positifs ou nuls. Le −3 devant x<sub>13</sub> montre qu’on peut encore faire baisser t.'],
        ['Oui : la constante 10 000 est plus petite que 10 672', false, 'La constante est le coût de cette solution ; mais le −3 devant x<sub>13</sub> montre qu’on peut encore faire baisser t en augmentant x<sub>13</sub>.'],
        ['Oui : le coefficient de x<sub>11</sub> est positif', false, 'Il faut que <b>tous</b> les coefficients soient positifs ou nuls ; celui de x<sub>13</sub> vaut −3.']] },
      panneau: () => carnet2({ k22: true, k0: true, t: true, sens: true, x23: true, x22: true, sol: true, cout: true, opt: true }),
      scene(S, r) {
        S.dessine(T(40, 90, 't = 8x11 − 3x13 + 10 000', { t: 24, c: ROUGE, g: 800 }) + T(40, 122, '(exemple d’entraînement)', { t: 14, c: GRIS }));
        if (r.repondu) S.dessine(T(40, 200, 'x13 = 1 : t = −3 + 10 000 = 9997', { t: 18, c: VERT, g: 800 }) + T(40, 240, 'moins cher : pas optimale', { t: 18, c: ROUGE, g: 800 }));
        info(S, [['Règle (minimisation)', GRIS, 14, 800], ['optimale si les coefficients', BRUN, 16, 800], ['des variables libres sont', BRUN, 16, 800], ['tous positifs ou nuls', BRUN, 16, 800]]);
      } },

    { titre: 'Le bilan', source: 'Cours 2 · diapos 11 et 12',
      cours: [
        { texte: 'La diapo 11 récapitule la solution sur le tableau des coûts : A<sub>1</sub> envoie 206 à M<sub>2</sub> ; A<sub>2</sub> envoie 142 à M<sub>1</sub>, 60 à M<sub>2</sub> et 192 à M<sub>3</sub>.',
          faire: 'Affiche les envois de chaque aciérie.',
          action: { bascule: ['Aciérie A₁', 'Aciérie A₂'] },
          apres: ['A<sub>1</sub> : 0 + 206 + 0 = 206, toute sa capacité.', 'A<sub>2</sub> : 142 + 60 + 192 = 394. Chaque chaîne reçoit son besoin : M<sub>2</sub> reçoit 206 + 60 = 266.'],
          scene(S, c) {
            S.dessine(flots(c.choix === 0 ? '1' : c.choix === 1 ? '2' : null));
            info(S, [['Les envois (diapo 11)', GRIS, 14, 800], [c.vus.has(0) ? 'A<1> : 0 + 206 + 0 = 206' : 'A<1> : ?', BRUN, 16, 800], [c.vus.has(1) ? 'A<2> : 142 + 60 + 192 = 394' : 'A<2> : ?', BRUN, 16, 800], null,
              [c.vus.size === 2 ? 'M<1> : 142 · M<3> : 192' : '', BLEU, 16, 800], [c.vus.size === 2 ? 'M<2> : 206 + 60 = 266' : '', BLEU, 16, 800], null, [c.vus.size === 2 ? 't = 10 672' : '', ROUGE, 20, 900]]);
          },
          panneau: () => carnet2({ k22: true, k0: true, t: true, sens: true, x23: true, x22: true, sol: true, cout: true, opt: true }) },
        { texte: 'Le bilan du prof (diapo 12) : réécrire le problème en système d’équations avec positivité ; trouver le rang (4 lignes utiles) et écrire l’objectif en variables libres ; puis regarder les signes.',
          faire: 'Compare minimisation et maximisation.',
          action: { bascule: ['Minimisation', 'Maximisation'] },
          apres: ['Pour une <b>minimisation</b>, la solution est optimale si les coefficients des variables libres dans l’objectif sont tous <b>positifs ou nuls</b>.',
            'Pour une <b>maximisation</b>, ils doivent être tous <b>négatifs ou nuls</b>. Généraliser cette méthode, c’est la <b>méthode du simplexe</b> (diapo 12).'],
          scene(S, c) {
            S.dessine(flots());
            info(S, [['Bilan (diapo 12)', GRIS, 14, 800], ['1. système d’équations, x ≥ 0', ENCRE, 15], ['2. rang, objectif en variables libres', ENCRE, 15], ['3. signes des coefficients :', ENCRE, 15], null,
              [c.vus.has(0) ? 'min : tous ≥ 0 ⇒ optimal' : 'min : ?', c.choix === 0 ? ROUGE : BRUN, 17, 800], [c.vus.has(1) ? 'max : tous ≤ 0 ⇒ optimal' : 'max : ?', c.choix === 1 ? ROUGE : BRUN, 17, 800], null, [c.vus.size === 2 ? '→ méthode du simplexe' : '', VERT, 17, 800]]);
          },
          panneau: c => carnet2({ k22: true, k0: true, t: true, sens: true, x23: true, x22: true, sol: true, cout: true, opt: true, regle: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Un problème de <b>maximisation</b> donne <b>z = 50 − 2x<sub>3</sub> − x<sub>5</sub></b>, avec les variables libres x<sub>3</sub> = x<sub>5</sub> = 0 dans la solution (exemple d’entraînement).',
      q: { p: 'Cette solution est-elle optimale ?', colonne: true, o: [
        ['Oui : pour un maximum, les coefficients −2 et −1 sont bien négatifs', true, 'Augmenter x<sub>3</sub> ou x<sub>5</sub> ne peut que faire baisser z : z = 50 est le maximum.'],
        ['Non : les coefficients devraient être positifs', false, 'C’est la règle d’une minimisation. Pour une maximisation, ils doivent être négatifs ou nuls : c’est le cas ici.'],
        ['Non : il faudrait que la constante 50 soit nulle', false, 'La constante 50 est la valeur de z en cette solution ; seul compte le signe des coefficients, ici −2 et −1.']] },
      panneau: () => carnet2({ k22: true, k0: true, t: true, sens: true, x23: true, x22: true, sol: true, cout: true, opt: true, regle: true }),
      scene(S, r) {
        S.dessine(T(40, 90, 'max z = 50 − 2x3 − x5', { t: 24, c: ROUGE, g: 800 }) + T(40, 122, '(exemple d’entraînement)', { t: 14, c: GRIS }));
        if (r.repondu) S.dessine(T(40, 200, 'x3 = 1 : z = 48', { t: 18, c: ROUGE, g: 800 }) + T(40, 236, 'x5 = 1 : z = 49', { t: 18, c: ROUGE, g: 800 }) + T(40, 290, 'z = 50 est le maximum', { t: 20, c: VERT, g: 800 }));
        info(S, [['Règle (maximisation)', GRIS, 14, 800], ['optimale si les coefficients', BRUN, 16, 800], ['des variables libres sont', BRUN, 16, 800], ['tous négatifs ou nuls', BRUN, 16, 800]]);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Le transport est résolu, et la preuve d’optimalité tient en une ligne.'
        + H.cle('on écrit le coût en <b>variables libres</b> : t = 8x<sub>22</sub> − 14x<sub>23</sub> + 12 880. On pousse chaque variable dans le bon sens tant que les quantités restent ≥ 0 : '
          + 'x<sub>23</sub> = 192, puis x<sub>22</sub> = 60. Plan <b>(0, 206, 0, 142, 60, 192)</b>, <b>t = 10 672</b>. Preuve : en variables libres x<sub>11</sub>, x<sub>13</sub>, '
          + 't = 8x<sub>11</sub> + 22x<sub>13</sub> + 10 672, coefficients tous positifs. Minimisation : optimal si tous ≥ 0 ; maximisation : si tous ≤ 0.'),
      panneau: () => carnet2({ k22: true, k0: true, t: true, sens: true, x23: true, x22: true, sol: true, cout: true, opt: true, regle: true }),
      scene(S) {
        S.dessine(flots());
        info(S, [['Plan optimal', GRIS, 14, 800], ['(0, 206, 0, 142, 60, 192)', BRUN, 17, 800], null, ['Preuve (diapo 10)', GRIS, 14, 800], ['t = 8x11 + 22x13 + 10 672', ROUGE, 16, 800], ['coefficients ≥ 0 : minimum', VERT, 16, 800], null, ['t = 10 672', ROUGE, 24, 900]]);
      } }
  ]
});

/* ======================================================================================================
   m4-n3 · Le dictionnaire (Cours 2 diapos 14 à 16) et m4-n4 · Changer de base (diapos 17 à 21)
   ====================================================================================================== */
const D0 = [['x4', '5', '−2x1', '−3x2', '−x3'], ['x5', '11', '−4x1', '−x2', '−2x3'], ['x6', '8', '−3x1', '−4x2', '−2x3'], ['z', '', '5x1', '+4x2', '+3x3']];
const DB = [['x3', '5', '−2x1', '−3x2', '−x4'], ['x5', '1', '', '+5x2', '+2x4'], ['x6', '−2', '+x1', '+2x2', '+2x4'], ['z', '15', '−x1', '−5x2', '−3x4']];
const D1 = [['x1', '5/2', '−3/2x2', '−1/2x3', '−1/2x4'], ['x5', '1', '+5x2', '', '+2x4'], ['x6', '1/2', '+1/2x2', '−1/2x3', '+3/2x4'], ['z', '25/2', '−7/2x2', '+1/2x3', '−5/2x4']];
const D2 = [['x1', '2', '−2x2', '−2x4', '+x6'], ['x3', '1', '+x2', '+3x4', '−2x6'], ['x5', '1', '+5x2', '+2x4', ''], ['z', '13', '−3x2', '−x4', '−x6']];
const E0D = [['x3', '4', '−x1', '−x2'], ['x4', '6', '−x1', '−3x2'], ['z', '', '3x1', '+2x2']];
const EFD = [['x1', '4', '−x2', '−x3'], ['x4', '2', '−2x2', '+x3'], ['z', '12', '−x2', '−3x3']];
const NOMS6 = ['x1', 'x2', 'x3', 'x4', 'x5', 'x6'];
const PL_COURS = [['max z =', '5x1 + 4x2 + 3x3', ROUGE], ['', '2x1 + 3x2 + x3 ≤ 5'], ['', '4x1 + x2 + 2x3 ≤ 11'], ['', '3x1 + 4x2 + 2x3 ≤ 8'], ['', 'x1, x2, x3 ≥ 0', GRIS]];
const PL_ENTR = [['max z =', '3x1 + 2x2', ROUGE], ['', 'x1 + x2 ≤ 4'], ['', 'x1 + 3x2 ≤ 6'], ['', 'x1, x2 ≥ 0', GRIS]];
/* le programme dans la boîte du haut, à droite : le PL du cours, celui d'entraînement, ou un titre seul */
function pl(S, quel = 'cours', titre) {
  const L = quel === 'entr' ? PL_ENTR : quel === 'cours' ? PL_COURS : [];
  S.dessine(`<g>${T(506, 46, titre || (quel === 'entr' ? 'PL d’entraînement (exemple inventé)' : quel === 'cours' ? 'Le PL du cours (diapo 15)' : ''), { t: 14, g: 800, c: GRIS })}${L.map(([a, b, c], i) => T(578, 74 + i * 24, a, { t: 15, g: 800, a: 'end' }) + T(588, 74 + i * 24, b, { t: 15, mono: true, c: c || ENCRE })).join('')}</g>`);
}
const bas = (S, l, pas = 26) => info(S, l, { y: 230, pas });
const fondsPL = S => S.ajoute(S.fond.objets, boite(490, 20, 390, 166, '#fff') + boite(490, 198, 390, 202));
/* forme standard : les trois contraintes alignées, avec ou sans variable d'écart */
const CONTR = [['2x1 + 3x2 + x3', 'x4', '5'], ['4x1 + x2 + 2x3', 'x5', '11'], ['3x1 + 4x2 + 2x3', 'x6', '8']];
function contrainte(i, ecart, o = {}) {
  const y = (o.y || 66) + i * (o.pas || 50), [g, e, b] = CONTR[i];
  return T(250, y, g, { t: 18, mono: true, a: 'end' }) + (ecart ? T(262, y, '+ ' + e, { t: 18, mono: true, c: BLEU, g: 800 }) : '') + T(350, y, (ecart ? '= ' : '≤ ') + b, { t: 18, mono: true });
}

function carnet3(o = {}) {
  let h = H.champ('Objectif', html('max z = 5x1 + 4x2 + 3x3')) + H.champ('Contraintes', '3, toutes ≤');
  if (o.ecart) h += H.champ('Variables d’écart', 'x<sub>4</sub>, x<sub>5</sub>, x<sub>6</sub> ≥ 0', mq(o.ecart));
  let d = '';
  if (o.dico) d += NUM.dico(D0.map(l => l.map(html)));
  if (o.base) d += H.champ('En base x<sub>ℬ</sub>', 'x<sub>4</sub>, x<sub>5</sub>, x<sub>6</sub>', mq(o.base)) + H.champ('Hors base x<sub>ℵ</sub>', 'x<sub>1</sub>, x<sub>2</sub>, x<sub>3</sub>', mq(o.base));
  let s = '';
  if (o.sol) s += H.champ('Solution de base', '(0, 0, 0, 5, 11, 8)', mq(o.sol)) + H.champ('Objectif', 'z = 0', mq(o.sol));
  if (o.real) s += H.champ('Réalisable ?', 'oui : x<sub>ℬ</sub> ≥ 0', mq(o.real));
  if (o.opt) s += H.champ('Optimale ?', 'non : 5, 4, 3 > 0', mq(o.opt));
  return H.env('data', 'Le PL du cours', 'diapo 15', h) + (d ? H.env('paquet', 'Le dictionnaire', 'forme canonique', d) : '')
    + (s ? H.env('trame', 'Sa solution', 'diapo 16', s) : '') + (o.vide ? H.vide(o.vide) : '');
}

JEU.niveau('m4-n3', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'Le programme linéaire à trois variables du cours 2 et son dictionnaire, ligne par ligne',
  astuce: 'Fais ce que demande « Le cours » sur la figure ; le carnet, à droite, garde les résultats. Flèches ← → pour avancer ou reculer.',
  init: fondsPL,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le cours 2 passe à un programme à <b>trois</b> variables (à droite) : maximiser z = 5x<sub>1</sub> + 4x<sub>2</sub> + 3x<sub>3</sub> sous trois contraintes.
        Trois variables, c’est trop pour la résolution graphique du monde 3.
        <p><b>Ta mission :</b> l’écrire sous la forme qu’utilise la méthode du <b>simplexe</b>, le <b>dictionnaire</b>, et lire la première solution qu’il donne.</p>`,
      panneau: () => carnet3({ vide: 'Le carnet se remplira au fil des étapes.' }),
      async scene(S, r) {
        pl(S);
        const g = S.dessine(`<g>${T(28, 40, 'Le dictionnaire, à écrire', { t: 14, g: 800, c: GRIS })}${dico({ lignes: [['x4', '?'], ['x5', '?'], ['x6', '?'], ['z', '?']], coul: () => '#9aa6bd' })}</g>`);
        bas(S, [['3 variables : x1, x2, x3', ENCRE, 16], ['3 contraintes ≤', ENCRE, 16], null, ['→ le dictionnaire', BRUN, 19, 800]]);
        if (r.anim) await S.apparait(g, 700);
      } },

    { titre: 'Les variables d’écart', source: 'Cours 2 · diapos 14 et 15',
      cours: [
        { texte: `Forme standard (diapo 14) : à chaque contrainte ≤, on ajoute une <b>variable d’écart</b> positive qui la change en égalité. Une variable d’écart par contrainte : ici x<sub>4</sub>, x<sub>5</sub>, x<sub>6</sub>.
            ${H.def('Variable d’écart :', 'x<sub>n+j</sub> ≥ 0, associée à la contrainte j : Σ a<sub>ij</sub>x<sub>i</sub> + x<sub>n+j</sub> = b<sub>j</sub>.')}`,
          faire: 'Clique sur les trois contraintes.',
          action: { clic: ['k0', 'k1', 'k2'] },
          apres: '2x<sub>1</sub> + 3x<sub>2</sub> + x<sub>3</sub> + x<sub>4</sub> = 5, et de même x<sub>5</sub> pour la 2<sup>e</sup>, x<sub>6</sub> pour la 3<sup>e</sup> : c’est la <b>forme standard</b>, avec x<sub>4</sub>, x<sub>5</sub>, x<sub>6</sub> ≥ 0.',
          scene(S, c) {
            pl(S);
            S.dessine(T(28, 34, 'Cliquer : ajouter la variable d’écart', { t: 14, g: 800, c: GRIS }) + [0, 1, 2].map(i => zone('k' + i, 24, 42 + i * 50, 446, 36, { fond: c.vus.has('k' + i) ? '#eff6ff' : '#fff', trait: c.vus.has('k' + i) ? BLEU : '#94a3b8', plein: c.vus.has('k' + i), contenu: contrainte(i, c.vus.has('k' + i)) })).join(''));
            if (c.fait) S.dessine(T(28, 228, 'x4, x5, x6 ≥ 0', { t: 18, mono: true, c: BLEU, g: 800 }));
            const d = c.dernier ? +c.dernier[1] : null;
            bas(S, d == null ? [['Clique sur une contrainte.', GRIS, 15]] : [[`x${d + 4} : l’écart de la contrainte ${d + 1}`, BLEU, 16, 800], ['ce qui manque pour atteindre', GRIS, 15], [`le second membre ${CONTR[d][2]}`, GRIS, 15]]);
          },
          panneau: c => carnet3({ ecart: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Prends le point x<sub>1</sub> = 1, x<sub>2</sub> = 1, x<sub>3</sub> = 1.',
      q: { p: 'Que vaut alors la variable d’écart x<sub>5</sub> de la 2<sup>e</sup> contrainte, 4x<sub>1</sub> + x<sub>2</sub> + 2x<sub>3</sub> + x<sub>5</sub> = 11 ?', saisie: {
        verifier: NUM.nombre(4, 0, 'Calcule 4 × 1 + 1 + 2 × 1, puis ce qui manque pour aller à 11.'), aide: 'un nombre', essai: '4',
        ex: '4 × 1 + 1 + 2 × 1 = 7, donc x<sub>5</sub> = 11 − 7 = <b>4</b> : il reste 4 sur les 11 de la contrainte.' } },
      panneau: () => carnet3({ ecart: true }),
      scene(S, r) {
        pl(S);
        S.dessine(`<rect x="24" y="${66 + 50 - 26}" width="446" height="36" rx="8" fill="${JAUNE}" opacity=".7"/>` + [0, 1, 2].map(i => contrainte(i, true, { y: 66 })).join('') + T(28, 228, 'x1 = 1, x2 = 1, x3 = 1', { t: 18, mono: true, c: BRUN, g: 800 }));
        bas(S, [['2e contrainte au point (1, 1, 1)', GRIS, 14, 800], ['4 × 1 + 1 + 2 × 1 + x5 = 11', ENCRE, 16, 700], [r.repondu ? '7 + x5 = 11 ⇒ x5 = 4' : 'x5 = ?', r.repondu ? VERT : BRUN, 18, 800]]);
      } },

    { titre: 'Le dictionnaire', source: 'Cours 2 · diapo 15',
      cours: [
        { texte: 'Le <b>dictionnaire</b> (forme canonique) exprime les variables d’écart et z en fonction de x<sub>1</sub>, x<sub>2</sub>, x<sub>3</sub> : on isole x<sub>4</sub>, x<sub>5</sub>, x<sub>6</sub> dans chaque égalité.',
          faire: 'Isole les variables d’écart.',
          action: { bouton: 'Isoler x₄, x₅, x₆' },
          apres: 'x<sub>4</sub> = 5 − 2x<sub>1</sub> − 3x<sub>2</sub> − x<sub>3</sub> : en changeant de côté, les termes changent de signe. La ligne de z reste z = 5x<sub>1</sub> + 4x<sub>2</sub> + 3x<sub>3</sub>. (Coquille : le texte de la diapo 15 écrit « z = 5x<sub>2</sub> + 4x<sub>2</sub> + 3x<sub>3</sub> » ; il faut lire 5x<sub>1</sub>, comme sur la diapo 16.)',
          async scene(S, c) {
            pl(S);
            const g = S.dessine('<g></g>'), h = S.dessine('<g></g>');
            const avant = [0, 1, 2].map(i => contrainte(i, true, { y: 64, pas: 38 })).join('') + T(28, 190, 'z = 5x1 + 4x2 + 3x3', { t: 18, mono: true });
            const apres = dico({ lignes: D0, coulVar: i => i < 3 ? BLEU : ENCRE });
            bas(S, [['Isoler x4 dans', GRIS, 14, 800], ['2x1 + 3x2 + x3 + x4 = 5', ENCRE, 16, 700, 1], ['donne x4 = 5 − 2x1 − 3x2 − x3', BLEU, 16, 800, 1]]);
            if (!c.anim) { g.innerHTML = c.fait ? apres : avant; return; }
            g.innerHTML = avant; await S.pause(500);
            await S.tween(500, k => { g.style.opacity = 1 - k; });
            g.innerHTML = apres; await S.tween(600, k => { g.style.opacity = k; });
          },
          panneau: c => carnet3({ ecart: true, dico: c.fait }) }],
      texte: 'Retour à la mission. Le <b>PL d’entraînement</b> (à droite, exemple inventé) a deux contraintes ; ses variables d’écart sont x<sub>3</sub> et x<sub>4</sub>.',
      q: { p: 'Quelle est la ligne de x<sub>4</sub> dans son dictionnaire ?', o: [
        ['x<sub>4</sub> = 6 − x<sub>1</sub> − 3x<sub>2</sub>', true, 'x<sub>1</sub> + 3x<sub>2</sub> + x<sub>4</sub> = 6 : on isole x<sub>4</sub>, les termes changent de signe.'],
        ['x<sub>4</sub> = 6 + x<sub>1</sub> + 3x<sub>2</sub>', false, 'En passant de l’autre côté du signe =, x<sub>1</sub> et 3x<sub>2</sub> changent de signe : x<sub>4</sub> = 6 − x<sub>1</sub> − 3x<sub>2</sub>.'],
        ['x<sub>4</sub> = 4 − x<sub>1</sub> − x<sub>2</sub>', false, 'C’est la ligne de x<sub>3</sub> (1<sup>re</sup> contrainte). x<sub>4</sub> est l’écart de la 2<sup>e</sup> : x<sub>4</sub> = 6 − x<sub>1</sub> − 3x<sub>2</sub>.']] },
      panneau: () => carnet3({ ecart: true, dico: true }),
      scene(S, r) {
        pl(S, 'entr');
        S.dessine(T(28, 34, 'Dictionnaire d’entraînement', { t: 14, g: 800, c: GRIS }) + dico({ lignes: r.repondu ? E0D : [E0D[0], ['x4', '?'], E0D[2]], coulVar: i => i < 2 ? BLEU : ENCRE, surl: [1] }));
        bas(S, [['x1 + 3x2 + x4 = 6', ENCRE, 16, 700, 1], [r.repondu ? 'x4 = 6 − x1 − 3x2' : 'x4 = ?', r.repondu ? VERT : BRUN, 18, 800, 1]]);
      } },

    { titre: 'En base, hors base', source: 'Cours 2 · diapo 16',
      cours: [
        { texte: 'Les variables écrites à gauche du dictionnaire sont les variables <b>en base</b>, notées x<sub>ℬ</sub>. Les autres, à droite, sont les variables <b>hors base</b>, x<sub>ℵ</sub> (diapo 16).',
          faire: 'Clique sur les trois variables en base.',
          action: { clic: ['b0', 'b1', 'b2'] },
          apres: 'Base : x<sub>4</sub>, x<sub>5</sub>, x<sub>6</sub>. Hors base : x<sub>1</sub>, x<sub>2</sub>, x<sub>3</sub>, les variables du problème.',
          scene(S, c) {
            pl(S);
            S.dessine(dico({ lignes: D0, kv: i => i < 3 ? 'b' + i : null, fondVar: i => c.vus.has('b' + i) ? '#dbeafe' : '#fff', coulVar: i => c.vus.has('b' + i) ? BLEU : ENCRE, coul: (i, j) => c.fait && j > 0 ? BRUN : null }));
            bas(S, [['En base x<ℬ> :', GRIS, 14, 800], [[0, 1, 2].filter(i => c.vus.has('b' + i)).map(i => D0[i][0]).join(', ') || '…', BLEU, 18, 800], null, ['Hors base x<ℵ> :', GRIS, 14, 800], [c.fait ? 'x1, x2, x3' : '…', BRUN, 18, 800]]);
          },
          panneau: c => carnet3({ ecart: true, dico: true, base: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Plus tard, le simplexe transformera le dictionnaire d’entraînement en celui de gauche.',
      q: { p: 'Quelles sont ses variables hors base ?', colonne: true, o: [
        ['x<sub>2</sub> et x<sub>3</sub>', true, 'Elles sont à droite du signe = ; la base est (x<sub>1</sub>, x<sub>4</sub>), à gauche.'],
        ['x<sub>1</sub> et x<sub>4</sub>', false, 'x<sub>1</sub> et x<sub>4</sub> sont écrites à gauche : ce sont les variables en base.'],
        ['x<sub>3</sub> et x<sub>4</sub>, les variables d’écart', false, 'Être hors base ne dépend pas du type de variable, seulement de sa place dans le dictionnaire : ici x<sub>2</sub> et x<sub>3</sub>, à droite.']] },
      panneau: () => carnet3({ ecart: true, dico: true, base: true }),
      scene(S, r) {
        pl(S, 'entr');
        S.dessine(T(28, 34, 'Le dictionnaire d’entraînement, plus tard', { t: 14, g: 800, c: GRIS }) + dico({ lignes: EFD, coulVar: i => r.repondu && i < 2 ? BLEU : ENCRE, coul: (i, j) => r.repondu && j > 0 ? BRUN : null }));
        bas(S, r.repondu ? [['En base : x1, x4', BLEU, 17, 800], ['Hors base : x2, x3', BRUN, 17, 800]] : [['Hors base : ?', BRUN, 17, 800]]);
      } },

    { titre: 'La solution de base', source: 'Cours 2 · diapo 16',
      cours: [
        { texte: 'Chaque dictionnaire définit une <b>solution de base</b> : on l’obtient en posant les variables hors base à 0, x<sub>ℵ</sub> = 0 (diapo 16).',
          faire: 'Pose x₁ = x₂ = x₃ = 0.',
          action: { bouton: 'Poser x_ℵ = 0' },
          apres: 'Il reste x<sub>4</sub> = 5, x<sub>5</sub> = 11, x<sub>6</sub> = 8 et z = 0 : la solution initiale est <b>(0, 0, 0, 5, 11, 8)</b>, avec z = 0.',
          async scene(S, c) {
            pl(S);
            const g = S.dessine('<g></g>'), v = S.dessine('<g></g>');
            const poser = (p, fin) => {
              g.innerHTML = dico({ lignes: D0, coulVar: i => i < 3 ? BLEU : ENCRE, pale: (i, j) => p && j > 0, coul: (i, j) => fin && j === 0 ? VERT : null })
                + (fin ? T(28 + 128, 190, '0', { t: 18, mono: true, a: 'end', c: VERT, g: 800 }) : '');
              v.innerHTML = fin ? T(506, 230, 'Solution de base', { t: 14, g: 800, c: GRIS }) + vecteur(512, 246, NOMS6, ['0', '0', '0', '5', '11', '8'], { coul: j => j > 2 ? VERT : GRIS }) + T(506, 344, 'z = 0', { t: 20, g: 900, c: ROUGE }) : T(506, 230, 'x1 = x2 = x3 = 0 ?', { t: 16, c: GRIS });
            };
            if (!c.anim) return poser(c.fait, c.fait);
            poser(false, false); await S.pause(400);
            poser(true, false); await S.pause(900); poser(true, true);
          },
          panneau: c => carnet3({ ecart: true, dico: true, base: true, sol: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Le dictionnaire d’entraînement de départ (à gauche) : x<sub>3</sub> = 4 − x<sub>1</sub> − x<sub>2</sub>, x<sub>4</sub> = 6 − x<sub>1</sub> − 3x<sub>2</sub>.',
      q: { p: 'Quelle est sa solution de base ? Écris x<sub>1</sub> ; x<sub>2</sub> ; x<sub>3</sub> ; x<sub>4</sub>.', saisie: {
        verifier: NUM.nombres([0, 0, 4, 6], 0, 'Hors base : x₁ = x₂ = 0. Lis ensuite les constantes des lignes de x₃ et x₄.'), aide: 'x₁ ; x₂ ; x₃ ; x₄', essai: '0 ; 0 ; 4 ; 6',
        ex: 'x<sub>1</sub> = x<sub>2</sub> = 0 (hors base), puis x<sub>3</sub> = 4 et x<sub>4</sub> = 6 : solution (0, 0, 4, 6), z = 0.' } },
      panneau: () => carnet3({ ecart: true, dico: true, base: true, sol: true }),
      scene(S, r) {
        pl(S, 'entr');
        S.dessine(T(28, 34, 'Dictionnaire d’entraînement', { t: 14, g: 800, c: GRIS }) + dico({ lignes: E0D, coulVar: i => i < 2 ? BLEU : ENCRE, pale: (i, j) => r.repondu && j > 0, coul: (i, j) => r.repondu && j === 0 ? VERT : null }));
        S.dessine(T(506, 230, 'Solution de base', { t: 14, g: 800, c: GRIS }) + vecteur(512, 246, ['x1', 'x2', 'x3', 'x4'], r.repondu ? ['0', '0', '4', '6'] : ['?', '?', '?', '?'], { coul: j => r.repondu ? (j > 1 ? VERT : GRIS) : GRIS }));
      } },

    { titre: 'Réalisable ? Optimale ?', source: 'Cours 2 · diapo 16',
      cours: [
        { texte: 'Deux questions à poser à un dictionnaire (diapo 16).',
          faire: 'Pose les deux questions.',
          action: { bascule: ['Réalisable ?', 'Optimale ?'] },
          apres: ['Un dictionnaire est <b>réalisable</b> si sa solution de base vérifie x<sub>ℬ</sub> ≥ 0. Ici 5, 11 et 8 sont ≥ 0 : <b>réalisable</b>.',
            'Pour une maximisation, la solution est <b>optimale</b> si les coefficients des variables hors base (les variables libres) dans z sont tous <b>négatifs ou nuls</b>. Ici 5, 4, 3 &gt; 0 : <b>non optimale</b>.'],
          scene(S, c) {
            pl(S);
            S.dessine(dico({ lignes: D0, coulVar: i => i < 3 ? BLEU : ENCRE, coul: (i, j) => c.choix === 0 && j === 0 && i < 3 ? VERT : c.choix === 1 && i === 3 && j > 0 ? ROUGE : null, surl: c.choix === 1 ? [3] : [] }));
            bas(S, [[c.vus.has(0) ? 'Réalisable : x<ℬ> = (5, 11, 8) ≥ 0' : 'Réalisable ?', c.vus.has(0) ? VERT : GRIS, 16, 800], null, [c.vus.has(1) ? 'Optimale : non, 5, 4, 3 > 0' : 'Optimale ?', c.vus.has(1) ? ROUGE : GRIS, 16, 800], [c.vus.has(1) ? 'augmenter x1, x2 ou x3 fait monter z' : '', GRIS, 15]]);
          },
          panneau: c => carnet3({ ecart: true, dico: true, base: true, sol: true, real: c.vus.has(0) ? 'new' : false, opt: c.vus.has(1) ? 'new' : false }) }],
      texte: 'Retour à la mission. Le dictionnaire d’entraînement transformé (à gauche) : x<sub>1</sub> = 4 − x<sub>2</sub> − x<sub>3</sub> ; x<sub>4</sub> = 2 − 2x<sub>2</sub> + x<sub>3</sub> ; z = 12 − x<sub>2</sub> − 3x<sub>3</sub>.',
      q: { p: 'Que dire de sa solution de base ?', colonne: true, o: [
        ['Réalisable et optimale', true, 'Solution (4, 0, 0, 2) : x<sub>1</sub> = 4 ≥ 0 et x<sub>4</sub> = 2 ≥ 0, réalisable. Coefficients de z : −1 et −3, tous négatifs : optimale, avec z = 12.'],
        ['Réalisable mais pas optimale', false, 'Regarde les coefficients de z = 12 − x<sub>2</sub> − 3x<sub>3</sub> : −1 et −3 sont négatifs, donc la solution est optimale.'],
        ['Non réalisable, car x<sub>3</sub> a un coefficient positif dans la ligne de x<sub>4</sub>', false, 'Réalisable se lit sur les valeurs des variables en base (4 et 2, positives), pas sur les coefficients.']] },
      panneau: () => carnet3({ ecart: true, dico: true, base: true, sol: true, real: true, opt: true }),
      scene(S, r) {
        pl(S, 'entr');
        S.dessine(T(28, 34, 'Le dictionnaire d’entraînement, plus tard', { t: 14, g: 800, c: GRIS }) + dico({ lignes: EFD, coulVar: i => i < 2 ? BLEU : ENCRE, coul: (i, j) => r.repondu && j === 0 && i < 2 ? VERT : r.repondu && i === 2 && j > 0 ? VERT : null }));
        bas(S, r.repondu ? [['Solution (4, 0, 0, 2), z = 12', ENCRE, 16, 800], ['x<ℬ> = (4, 2) ≥ 0 : réalisable', VERT, 16, 800], ['z : −1, −3 ≤ 0 : optimale', VERT, 16, 800]] : [['Réalisable ?', GRIS, 16, 800], ['Optimale ?', GRIS, 16, 800]]);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Le PL du cours est écrit en dictionnaire, et sa première solution est lue.'
        + H.cle('on ajoute une <b>variable d’écart</b> par contrainte, puis on isole les variables d’écart et z : c’est le <b>dictionnaire</b>. À gauche, les variables <b>en base</b> ; à droite, les variables <b>hors base</b>, '
          + 'posées à 0 pour lire la <b>solution de base</b> : (0, 0, 0, 5, 11, 8), z = 0. Elle est <b>réalisable</b> (x<sub>ℬ</sub> ≥ 0) mais <b>pas optimale</b> : dans z, des coefficients sont positifs.'),
      panneau: () => carnet3({ ecart: true, dico: true, base: true, sol: true, real: true, opt: true }),
      scene(S) {
        pl(S);
        S.dessine(dico({ lignes: D0, coulVar: i => i < 3 ? BLEU : ENCRE, coul: (i, j) => i === 3 && j > 0 ? ROUGE : null }));
        S.dessine(T(506, 230, 'Solution de base', { t: 14, g: 800, c: GRIS }) + vecteur(512, 246, NOMS6, ['0', '0', '0', '5', '11', '8']) + T(506, 340, 'z = 0 : réalisable,', { t: 16, g: 800, c: VERT }) + T(506, 366, 'pas optimale', { t: 16, g: 800, c: ROUGE }));
      } }
  ]
});

/* ------------------------------ m4-n4 · Changer de base ------------------------------ */
/* barres horizontales des variables en base pendant qu'une variable entrante augmente :
   rows = [[étiquette, valeur, texte à droite (ou ''), couleur du texte]] */
function barresH(rows, o = {}) {
  let s = '';
  rows.forEach(([lab, v, droite, cd], i) => {
    const y = (o.y0 || 262) + i * (o.pas || 48), L = Math.max(0, v) * (o.k || 9);
    s += T(30, y, lab, { t: 15, mono: true }) + `<rect x="206" y="${y - 16}" width="${Math.max(L, 2)}" height="22" rx="4" fill="${v < 1e-6 ? ROUGE : BLEU}" opacity=".85"/>`
      + T(214 + L, y, NUM.n(v, 2), { t: 14, g: 800, c: v < 1e-6 ? ROUGE : ENCRE });
    if (droite) s += T(o.xd || 376, y, droite, { t: 14, g: 800, c: cd || BRUN });
  });
  return s;
}
function carnet4(o = {}) {
  let h = '';
  if (o.dico) h += NUM.dico(o.dico.map(l => l.map(html)));
  let p = '';
  if (o.hasard) p += H.champ('Base (x<sub>3</sub>, x<sub>5</sub>, x<sub>6</sub>)', 'x<sub>6</sub> = −2 : non réalisable', mq(o.hasard));
  if (o.entre) p += H.champ('Entrante', 'coefficient > 0 dans z', mq(o.entre));
  if (o.sort) p += H.champ('Sortante', 'première à s’annuler (rapport min.)', mq(o.sort));
  if (o.p1) p += H.champ('Pivot 1', 'x<sub>1</sub> entre, x<sub>4</sub> sort : z = 25/2', mq(o.p1));
  if (o.p2) p += H.champ('Pivot 2', 'x<sub>3</sub> entre, x<sub>6</sub> sort : z = 13', mq(o.p2));
  return H.env('data', 'Le dictionnaire', o.nom || 'diapo 16', h) + (p ? H.env('trame', 'Changer de base', 'diapos 17 à 21', p) : '') + (o.vide ? H.vide(o.vide) : '');
}
const RAP = { 0: ['0 en 5/2', ROUGE], 1: ['0 en 11/4', BRUN], 2: ['0 en 8/3', BRUN] };

JEU.niveau('m4-n4', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'Le dictionnaire du PL du cours 2, transformé pivot après pivot jusqu’à la solution optimale',
  astuce: 'Fais ce que demande « Le cours » sur la figure ; le carnet, à droite, garde les résultats. Flèches ← → pour avancer ou reculer.',
  init: fondsPL,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Au niveau 3, le dictionnaire initial a donné la solution (0, 0, 0, 5, 11, 8), z = 0 : réalisable, mais <b>pas optimale</b>
        (dans z, les coefficients 5, 4, 3 sont positifs). Pour aller plus haut, il faut <b>changer de base</b>.
        <p><b>Ta mission :</b> trouver comment changer de base, puis le faire jusqu’à la solution optimale.</p>`,
      panneau: () => carnet4({ dico: D0, vide: 'Le carnet se remplira au fil des étapes.' }),
      async scene(S, r) {
        pl(S);
        const g = S.dessine(dico({ lignes: D0, coulVar: i => i < 3 ? BLEU : ENCRE, coul: (i, j) => i === 3 && j > 0 ? ROUGE : null }));
        bas(S, [['Solution : (0, 0, 0, 5, 11, 8)', ENCRE, 16, 800], ['z = 0, réalisable', VERT, 16, 800], ['pas optimale : 5, 4, 3 > 0', ROUGE, 16, 800], null, ['Quelle nouvelle base ?', BRUN, 18, 800]]);
        if (r.anim) await S.apparait(g, 700);
      } },

    { titre: 'Une base au hasard', source: 'Cours 2 · diapos 17 et 18',
      cours: [
        { texte: '« Au pif ? » demande la diapo 17. Essayons la base (x<sub>3</sub>, x<sub>5</sub>, x<sub>6</sub>) : on isole x<sub>3</sub> dans la ligne de x<sub>4</sub>, x<sub>3</sub> = 5 − 2x<sub>1</sub> − 3x<sub>2</sub> − x<sub>4</sub>, puis on remplace x<sub>3</sub> dans les autres lignes.',
          faire: 'Change de base.',
          action: { bouton: 'Mettre x₃ en base' },
          apres: 'Nouveau dictionnaire : x<sub>5</sub> = 1 + 5x<sub>2</sub> + 2x<sub>4</sub>, x<sub>6</sub> = −2 + x<sub>1</sub> + 2x<sub>2</sub> + 2x<sub>4</sub>, z = 15 − x<sub>1</sub> − 5x<sub>2</sub> − 3x<sub>4</sub> (diapo 18).',
          async scene(S, c) {
            pl(S);
            const g = S.dessine('<g></g>');
            const avant = dico({ lignes: D0, coulVar: i => i < 3 ? BLEU : ENCRE, surl: [0], coul: (i, j) => i === 0 && j === 3 ? ROUGE : null });
            const apres = dico({ lignes: DB, coulVar: i => i < 3 ? BLEU : ENCRE });
            bas(S, [['Ligne de x4 : on isole x3', GRIS, 14, 800], ['x3 = 5 − 2x1 − 3x2 − x4', BLEU, 16, 800, 1], ['puis on remplace x3 partout', GRIS, 15]]);
            if (!c.anim) { g.innerHTML = c.fait ? apres : avant; return; }
            g.innerHTML = avant; await S.pause(900);
            await S.tween(450, k => { g.style.opacity = 1 - k; });
            g.innerHTML = apres; await S.tween(600, k => { g.style.opacity = k; });
          },
          panneau: c => carnet4({ dico: c.fait ? DB : D0, nom: c.fait ? 'base (x₃, x₅, x₆)' : 'initial' }) },
        { texte: 'Lisons la solution de base de ce dictionnaire : les variables hors base x<sub>1</sub>, x<sub>2</sub>, x<sub>4</sub> valent 0.',
          faire: 'Clique sur les trois lignes de la base.',
          action: { clic: ['l0', 'l1', 'l2'] },
          apres: 'Solution (0, 0, 5, 0, 1, −2), z = 15 : z a monté, mais <b>x<sub>6</sub> = −2 &lt; 0</b>. Elle n’est <b>pas réalisable</b> : « NOT GOOD » (diapo 18).',
          scene(S, c) {
            pl(S);
            S.dessine(dico({ lignes: DB, coulVar: i => i < 3 ? BLEU : ENCRE, k: i => i < 3 ? 'l' + i : null, trait: i => c.vus.has('l' + i) ? VERT : null,
              droite: i => i < 3 && c.vus.has('l' + i) ? [`= ${DB[i][1]}`, DB[i][1] === '−2' ? ROUGE : VERT] : null }));
            if (c.fait) S.dessine(T(506, 230, 'Solution de base', { t: 14, g: 800, c: GRIS }) + vecteur(512, 246, NOMS6, ['0', '0', '5', '0', '1', '−2'], { coul: j => j === 5 ? ROUGE : ENCRE }) + T(506, 340, 'z = 15', { t: 18, g: 900, c: ROUGE }) + NUM.tampon(770, 352, 'NOT GOOD', ROUGE));
            else bas(S, [['Hors base : x1 = x2 = x4 = 0', GRIS, 15], ['Clique sur une ligne de la base.', GRIS, 15]]);
          },
          panneau: c => carnet4({ dico: DB, nom: 'base (x₃, x₅, x₆)', hasard: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Autre essai au hasard : faire entrer x<sub>1</sub> en l’isolant dans la ligne de x<sub>6</sub>, x<sub>1</sub> = 8/3 − 4/3x<sub>2</sub> − 2/3x<sub>3</sub> − 1/3x<sub>6</sub>, puis le remplacer dans la ligne de x<sub>4</sub>.',
      q: { p: 'Que vaut alors x<sub>4</sub> dans la solution de base (x<sub>2</sub> = x<sub>3</sub> = x<sub>6</sub> = 0) ?', saisie: {
        verifier: NUM.nombre(-1 / 3, 1e-6, 'Dans la solution de base, x₁ = 8/3. Remplace dans x₄ = 5 − 2x₁.'), aide: 'un nombre ou une fraction', essai: '−1/3',
        ex: 'x<sub>1</sub> = 8/3, donc x<sub>4</sub> = 5 − 2 × 8/3 = 15/3 − 16/3 = <b>−1/3</b> &lt; 0 : encore une base non réalisable. Il faut une règle pour choisir.' } },
      panneau: () => carnet4({ dico: D0, nom: 'initial', hasard: true }),
      scene(S, r) {
        pl(S);
        S.dessine(dico({ lignes: D0, coulVar: i => i < 3 ? BLEU : ENCRE, surl: [0, 2], coul: (i, j) => i === 2 && j === 1 ? ROUGE : null }));
        bas(S, [['Ligne de x6 : x1 = 8/3 − 4/3x2 − …', BLEU, 15, 800, 1], ['dans la solution de base : x1 = 8/3', GRIS, 15], ['x4 = 5 − 2x1 − 3x2 − x3', ENCRE, 15, 700, 1], [r.repondu ? 'x4 = 5 − 16/3 = −1/3 < 0' : 'x4 = ?', r.repondu ? ROUGE : BRUN, 18, 800]]);
      } },

    { titre: 'La variable entrante', source: 'Cours 2 · diapo 19',
      cours: [
        { texte: 'La méthode du cours repart du dictionnaire initial, réalisable. Pour augmenter z = 5x<sub>1</sub> + 4x<sub>2</sub> + 3x<sub>3</sub>, on augmente <b>une</b> variable hors base, sans modifier les deux autres.',
          faire: 'Essaie chaque variable hors base.',
          action: { bascule: ['x₁', 'x₂', 'x₃'] },
          apres: ['Chaque unité de x<sub>1</sub> rapporte <b>5</b> à z.', 'Chaque unité de x<sub>2</sub> rapporte 4.', 'Chaque unité de x<sub>3</sub> rapporte 3. Le cours augmente x<sub>1</sub>, celle qui rapporte le plus : c’est la <b>variable entrante</b> (diapo 19).'],
          scene(S, c) {
            pl(S);
            S.dessine(dico({ lignes: D0, coulVar: i => i < 3 ? BLEU : ENCRE, coul: (i, j) => i === 3 && j === (c.choix ?? -2) + 1 ? VERT : null, surl: c.choix != null ? [3] : [] }));
            const v = [5, 4, 3];
            bas(S, [[c.choix != null ? `x${c.choix + 1} = 1, les autres à 0` : 'Choisis une variable.', GRIS, 15], [c.choix != null ? `z = ${v[c.choix]}` : '', VERT, 20, 900], null, [c.vus.size === 3 ? 'x1 rapporte le plus (5) :' : '', BRUN, 16, 800], [c.vus.size === 3 ? 'variable entrante' : '', BRUN, 16, 800]], 32);
          },
          panneau: c => carnet4({ dico: D0, nom: 'initial', hasard: true, entre: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Un autre dictionnaire (exemple d’entraînement) a pour ligne de z : <b>z = 4 − x<sub>1</sub> + 3x<sub>2</sub> − 2x<sub>3</sub></b>.',
      q: { p: 'Quelle variable hors base faut-il augmenter pour faire monter z ?', o: [
        ['x<sub>2</sub>', true, 'Seule x<sub>2</sub> a un coefficient positif (+3) : chaque unité de x<sub>2</sub> ajoute 3 à z.'],
        ['x<sub>1</sub>', false, 'Le coefficient de x<sub>1</sub> est −1 : augmenter x<sub>1</sub> ferait baisser z.'],
        ['x<sub>3</sub>', false, 'Le coefficient de x<sub>3</sub> est −2 : augmenter x<sub>3</sub> ferait baisser z.']] },
      panneau: () => carnet4({ dico: D0, nom: 'initial', hasard: true, entre: true }),
      scene(S, r) {
        pl(S, null, 'Exemple d’entraînement');
        S.dessine(T(28, 34, 'Ligne de z d’un autre dictionnaire', { t: 14, g: 800, c: GRIS }) + dico({ lignes: [['z', '4', '−x1', '+3x2', '−2x3']], sep: false, coul: (i, j) => r.repondu ? (j === 2 ? VERT : j > 0 ? ROUGE : null) : null }));
        bas(S, r.repondu ? [['x1 : −1, z baisse', ROUGE, 16, 800], ['x2 : +3, z monte', VERT, 16, 800], ['x3 : −2, z baisse', ROUGE, 16, 800]] : [['Quel coefficient fait monter z ?', GRIS, 15]]);
      } },

    { titre: 'Le rapport minimal', source: 'Cours 2 · diapo 19',
      cours: [
        { texte: 'x<sub>1</sub> augmente, x<sub>2</sub> = x<sub>3</sub> = 0 : alors x<sub>4</sub> = 5 − 2x<sub>1</sub>, x<sub>5</sub> = 11 − 4x<sub>1</sub>, x<sub>6</sub> = 8 − 3x<sub>1</sub> diminuent. On augmente x<sub>1</sub> tant qu’aucune variable ne devient négative.',
          faire: 'Fais grandir x₁.',
          action: { bouton: 'Augmenter x₁' },
          apres: 'x<sub>4</sub> s’annule en 5/2, x<sub>5</sub> en 11/4, x<sub>6</sub> en 8/3. La première : x<sub>1</sub> = min(5/2, 11/4, 8/3) = <b>5/2</b>. x<sub>4</sub> devient nulle : c’est la <b>variable sortante</b> (diapo 19).',
          async scene(S, c) {
            pl(S);
            S.dessine(dico({ lignes: D0, coulVar: i => i < 3 ? BLEU : ENCRE, coul: (i, j) => j === 1 ? BRUN : null }));
            const g = S.dessine('<g></g>'), d = S.dessine('<g></g>');
            const poser = (x, fin) => {
              g.innerHTML = barresH([['x4 = 5 − 2x1', 5 - 2 * x, fin ? RAP[0][0] : '', ROUGE], ['x5 = 11 − 4x1', 11 - 4 * x, fin ? RAP[1][0] : ''], ['x6 = 8 − 3x1', 8 - 3 * x, fin ? RAP[2][0] : '']]);
              d.innerHTML = lignesTxt(506, 230, [[`x1 = ${NUM.n(x, 2)}`, BRUN, 20, 800], [`z = 5x1 = ${NUM.n(5 * x, 2)}`, VERT, 17, 800], null, [fin ? 'min(5/2, 11/4, 8/3) = 5/2' : '', BRUN, 16, 800], [fin ? 'x4 = 0 : variable sortante' : '', ROUGE, 16, 800]], 28);
            };
            if (!c.anim) return poser(c.fait ? 2.5 : 0, c.fait);
            await S.tween(2600, k => poser(2.5 * k, false));
            poser(2.5, true);
          },
          panneau: c => carnet4({ dico: D0, nom: 'initial', hasard: true, entre: true, sort: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Le dictionnaire d’entraînement (à gauche) : on fait entrer x<sub>1</sub>.',
      q: { p: 'Quelle variable sort de la base ? (tu peux cliquer sur sa ligne)', o: [
        ['x<sub>3</sub>', true, 'x<sub>3</sub> = 4 − x<sub>1</sub> s’annule en x<sub>1</sub> = 4, x<sub>4</sub> = 6 − x<sub>1</sub> en x<sub>1</sub> = 6. min(4, 6) = 4 : x<sub>3</sub> s’annule la première, elle sort, et x<sub>1</sub> = 4.', 'r0'],
        ['x<sub>4</sub>', false, 'x<sub>4</sub> s’annule en x<sub>1</sub> = 6, mais x<sub>3</sub> s’annule avant, en x<sub>1</sub> = 4 : à x<sub>1</sub> = 6, x<sub>3</sub> vaudrait −2.', 'r1'],
        ['x<sub>2</sub>', false, 'x<sub>2</sub> est hors base : elle reste à 0. La variable sortante est une variable en base, la première à s’annuler.']] },
      panneau: () => carnet4({ dico: D0, nom: 'initial', hasard: true, entre: true, sort: true }),
      scene(S, r) {
        pl(S, 'entr');
        S.dessine(T(28, 34, 'Dictionnaire d’entraînement', { t: 14, g: 800, c: GRIS }) + dico({ lignes: E0D, coulVar: i => i < 2 ? BLEU : ENCRE, k: i => i < 2 && !r.repondu ? 'r' + i : null, surl: r.repondu ? [0] : [], coul: (i, j) => j === 1 ? BRUN : null,
          droite: i => r.repondu && i < 2 ? [i ? '0 en 6' : '0 en 4', i ? BRUN : ROUGE] : null }));
        bas(S, r.repondu ? [['x1 entre, x2 = 0', GRIS, 15], ['min(4, 6) = 4 : x3 sort', ROUGE, 17, 800]] : [['x1 entre, x2 = 0', GRIS, 15], ['Qui s’annule en premier ?', BRUN, 16, 800]]);
      } },

    { titre: 'Le pivot', source: 'Cours 2 · diapo 20',
      cours: [
        { texte: 'x<sub>1</sub> entre, x<sub>4</sub> sort. On remet le dictionnaire sous forme canonique, en fonction des nouvelles variables hors base. D’abord, isoler x<sub>1</sub> dans la ligne de x<sub>4</sub>.',
          faire: 'Isole x₁.',
          action: { bouton: 'Isoler x₁' },
          apres: 'x<sub>4</sub> = 5 − 2x<sub>1</sub> − 3x<sub>2</sub> − x<sub>3</sub> donne 2x<sub>1</sub> = 5 − 3x<sub>2</sub> − x<sub>3</sub> − x<sub>4</sub>, donc <b>x<sub>1</sub> = 5/2 − 3/2x<sub>2</sub> − 1/2x<sub>3</sub> − 1/2x<sub>4</sub></b>.',
          async scene(S, c) {
            pl(S);
            const g = S.dessine('<g></g>');
            const mixte = [D1[0], D0[1], D0[2], D0[3]];
            bas(S, [['Ligne de x4 :', GRIS, 14, 800], ['2x1 = 5 − 3x2 − x3 − x4', ENCRE, 16, 700, 1], [c.fait || c.anim ? 'x1 = 5/2 − 3/2x2 − 1/2x3 − 1/2x4' : '', BLEU, 15, 800, 1]]);
            if (!c.anim) { g.innerHTML = dico({ lignes: c.fait ? mixte : D0, surl: [0], coulVar: i => i < 3 ? BLEU : ENCRE }); return; }
            g.innerHTML = dico({ lignes: D0, surl: [0], coulVar: i => i < 3 ? BLEU : ENCRE }); await S.pause(700);
            g.innerHTML = dico({ lignes: mixte, surl: [0], coulVar: i => i < 3 ? BLEU : ENCRE }); await S.apparait(g, 500);
          },
          panneau: () => carnet4({ dico: D0, nom: 'initial', hasard: true, entre: true, sort: true }) },
        { texte: 'Ensuite, remplacer x<sub>1</sub> par cette expression dans chaque autre ligne. Ligne de x<sub>5</sub> : x<sub>5</sub> = 11 − 4x<sub>1</sub> − x<sub>2</sub> − 2x<sub>3</sub>.',
          faire: 'Remplace x₁ dans la ligne de x₅.',
          action: { bouton: 'Remplacer' },
          apres: 'x<sub>5</sub> = 11 − 4(5/2 − 3/2x<sub>2</sub> − 1/2x<sub>3</sub> − 1/2x<sub>4</sub>) − x<sub>2</sub> − 2x<sub>3</sub> = 11 − 10 + 6x<sub>2</sub> + 2x<sub>3</sub> + 2x<sub>4</sub> − x<sub>2</sub> − 2x<sub>3</sub> = <b>1 + 5x<sub>2</sub> + 2x<sub>4</sub></b>.',
          async scene(S, c) {
            pl(S);
            const g = S.dessine('<g></g>'), d = S.dessine('<g></g>');
            const L = [['x5 = 11 − 4x1 − x2 − 2x3', GRIS, 15, 700, 1], ['= 11 − 10 + 6x2 + 2x3 + 2x4', ENCRE, 15, 700, 1], ['− x2 − 2x3', ENCRE, 15, 700, 1], ['= 1 + 5x2 + 2x4', BLEU, 17, 800, 1]];
            const poser = (n, fin) => {
              g.innerHTML = dico({ lignes: [D1[0], fin ? D1[1] : D0[1], D0[2], D0[3]], surl: [1], coulVar: i => i < 3 ? BLEU : ENCRE });
              d.innerHTML = lignesTxt(506, 230, L.slice(0, n), 30);
            };
            if (!c.anim) return poser(c.fait ? 4 : 1, c.fait);
            for (let n = 1; n <= 4; n++) { poser(n, false); await S.pause(600); }
            poser(4, true);
          },
          panneau: () => carnet4({ dico: D0, nom: 'initial', hasard: true, entre: true, sort: true }) }],
      texte: 'Retour à la mission. La ligne de x<sub>6</sub> est faite de la même façon. Reste la ligne de z : z = 5x<sub>1</sub> + 4x<sub>2</sub> + 3x<sub>3</sub>.',
      q: { p: 'Une fois x<sub>1</sub> remplacé, que vaut la constante de la ligne de z, c’est-à-dire z dans la nouvelle solution de base ?', saisie: {
        verifier: NUM.nombre(12.5, 1e-9, 'Seul 5x₁ apporte une constante : 5 × 5/2.'), aide: 'un nombre ou une fraction', essai: '25/2',
        ex: '5 × 5/2 = <b>25/2</b>. La ligne complète : z = 25/2 − 7/2x<sub>2</sub> + 1/2x<sub>3</sub> − 5/2x<sub>4</sub>. Solution (5/2, 0, 0, 0, 1, 1/2) : z est passé de 0 à 25/2 (diapo 20).' } },
      panneau: r => carnet4({ dico: r.repondu ? D1 : D0, nom: r.repondu ? 'après le pivot 1' : 'initial', hasard: true, entre: true, sort: true, p1: r.repondu ? 'new' : false }),
      scene(S, r) {
        pl(S);
        S.dessine(dico({ lignes: r.repondu ? D1 : [D1[0], D1[1], D1[2], ['z', '?', '…', '…', '…']], surl: [3], coulVar: i => i < 3 ? BLEU : ENCRE }));
        bas(S, r.repondu ? [['z = 5(5/2 − …) + 4x2 + 3x3', GRIS, 15, 700, 1], ['= 25/2 − 7/2x2 + 1/2x3 − 5/2x4', BLEU, 15, 800, 1], ['Solution (5/2, 0, 0, 0, 1, 1/2)', ENCRE, 15, 800], ['z = 25/2', VERT, 20, 900]]
          : [['z = 5x1 + 4x2 + 3x3', GRIS, 15, 700, 1], ['avec x1 = 5/2 − 3/2x2 − …', GRIS, 15, 700, 1], ['constante de z = ?', BRUN, 18, 800]]);
      } },

    { titre: 'Le second pivot', source: 'Cours 2 · diapo 20',
      cours: [
        { texte: 'Le nouveau dictionnaire est réalisable (5/2, 1, 1/2 ≥ 0) mais <b>pas optimal</b> : un coefficient de z est positif (« c<sub>3</sub> &gt; 0 », diapo 20).',
          faire: 'Clique sur le terme de z qui empêche l’optimum.',
          action: { clic: 'tz' },
          apres: 'C’est +1/2x<sub>3</sub> : chaque unité de x<sub>3</sub> ajoute 1/2 à z. x<sub>3</sub> est la nouvelle <b>variable entrante</b>.',
          scene(S, c) {
            pl(S);
            S.dessine(dico({ lignes: D1, coulVar: i => i < 3 ? BLEU : ENCRE, kt: (i, j) => i === 3 && j === 2 ? 'tz' : null, coul: (i, j) => c.fait && i === 3 && j === 2 ? VERT : null }));
            bas(S, [['Solution (5/2, 0, 0, 0, 1, 1/2)', ENCRE, 15, 800], ['z = 25/2, réalisable', VERT, 16, 800], null, [c.fait ? 'c<3> = +1/2 > 0 : x3 entre' : 'Optimale ?', c.fait ? VERT : GRIS, 17, 800]]);
          },
          panneau: () => carnet4({ dico: D1, nom: 'après le pivot 1', hasard: true, entre: true, sort: true, p1: true }) },
        { texte: 'Qui sort ? x<sub>3</sub> augmente, x<sub>2</sub> = x<sub>4</sub> = 0. Commence par la ligne de x<sub>5</sub> : x<sub>5</sub> = 1 + 5x<sub>2</sub> + 2x<sub>4</sub>.',
          faire: 'Fais grandir x₃ et regarde x₅.',
          action: { bouton: 'Augmenter x₃' },
          apres: 'x<sub>5</sub> ne contient pas x<sub>3</sub> : elle reste à 1, quoi qu’il arrive. Elle ne limite pas x<sub>3</sub> et ne peut pas sortir.',
          async scene(S, c) {
            pl(S);
            S.dessine(dico({ lignes: D1, coulVar: i => i < 3 ? BLEU : ENCRE, surl: [1] }));
            const g = S.dessine('<g></g>');
            const poser = (x, fin) => { g.innerHTML = barresH([['x5 = 1 + 5x2 + 2x4', 1, fin ? 'jamais 0' : '', VERT]], { k: 60, y0: 270, xd: 300 }) + lignesTxt(506, 230, [[`x3 = ${NUM.n(x, 1)}`, BRUN, 20, 800], ['x5 = 1, toujours', VERT, 17, 800], [fin ? 'pas de limite : x5 ne sort pas' : '', VERT, 16, 800]], 30); };
            if (!c.anim) return poser(c.fait ? 3 : 0, c.fait);
            await S.tween(2000, k => poser(3 * k, false));
            poser(3, true);
          },
          panneau: () => carnet4({ dico: D1, nom: 'après le pivot 1', hasard: true, entre: true, sort: true, p1: true }) }],
      texte: 'Retour à la mission. Les lignes de x<sub>1</sub> et de x<sub>6</sub>, elles, contiennent −1/2x<sub>3</sub>.',
      q: { p: 'Quelle variable sort de la base ? (tu peux cliquer sur sa ligne)', o: [
        ['x<sub>6</sub>', true, 'x<sub>1</sub> = 5/2 − 1/2x<sub>3</sub> s’annule en x<sub>3</sub> = 5 ; x<sub>6</sub> = 1/2 − 1/2x<sub>3</sub> en x<sub>3</sub> = 1. min(5, 1) = 1 : x<sub>6</sub> sort (diapo 20).', 'l2'],
        ['x<sub>1</sub>', false, 'x<sub>1</sub> s’annule en x<sub>3</sub> = (5/2) ÷ (1/2) = 5, mais x<sub>6</sub> s’annule avant, en x<sub>3</sub> = (1/2) ÷ (1/2) = 1.', 'l0'],
        ['x<sub>5</sub>', false, 'x<sub>5</sub> = 1 + 5x<sub>2</sub> + 2x<sub>4</sub> ne contient pas x<sub>3</sub> : elle ne s’annule jamais quand x<sub>3</sub> augmente.', 'l1']] },
      panneau: r => carnet4({ dico: D1, nom: 'après le pivot 1', hasard: true, entre: true, sort: true, p1: true }),
      scene(S, r) {
        pl(S);
        S.dessine(dico({ lignes: D1, coulVar: i => i < 3 ? BLEU : ENCRE, k: i => i < 3 && !r.repondu ? 'l' + i : null, coul: (i, j) => j === 2 && i < 3 ? BRUN : null, surl: r.repondu ? [2] : [],
          droite: i => r.repondu && i < 3 ? [['0 en 5', 'jamais', '0 en 1'][i], i === 2 ? ROUGE : BRUN] : null }));
        bas(S, r.repondu ? [['x1 : (5/2) ÷ (1/2) = 5', ENCRE, 16, 800], ['x6 : (1/2) ÷ (1/2) = 1', ENCRE, 16, 800], ['min(5, 1) = 1 : x6 sort', ROUGE, 17, 800]] : [['x3 entre, x2 = x4 = 0', GRIS, 15], ['Qui s’annule en premier ?', BRUN, 16, 800]]);
      } },

    { titre: 'La solution optimale', source: 'Cours 2 · diapo 21',
      cours: [
        { texte: 'x<sub>3</sub> entre, x<sub>6</sub> sort : on isole x<sub>3</sub> dans la ligne de x<sub>6</sub>, puis on le remplace partout. Même travail qu’au premier pivot.',
          faire: 'Fais le second pivot.',
          action: { bouton: 'Pivoter' },
          apres: 'Nouveau dictionnaire (diapo 21, caché sous le logo Moodle : c’est l’exercice) : x<sub>1</sub> = 2 − 2x<sub>2</sub> − 2x<sub>4</sub> + x<sub>6</sub> ; x<sub>3</sub> = 1 + x<sub>2</sub> + 3x<sub>4</sub> − 2x<sub>6</sub> ; x<sub>5</sub> = 1 + 5x<sub>2</sub> + 2x<sub>4</sub> ; <b>z = 13 − 3x<sub>2</sub> − x<sub>4</sub> − x<sub>6</sub></b>.',
          async scene(S, c) {
            pl(S);
            const g = S.dessine('<g></g>');
            bas(S, [['Ligne de x6 : on isole x3', GRIS, 14, 800], ['x3 = 1 + x2 + 3x4 − 2x6', BLEU, 16, 800, 1], ['puis on remplace x3 partout', GRIS, 15]]);
            const avant = dico({ lignes: D1, surl: [2], coulVar: i => i < 3 ? BLEU : ENCRE }), apres = dico({ lignes: D2, coulVar: i => i < 3 ? BLEU : ENCRE });
            if (!c.anim) { g.innerHTML = c.fait ? apres : avant; return; }
            g.innerHTML = avant; await S.pause(700);
            await S.tween(450, k => { g.style.opacity = 1 - k; });
            g.innerHTML = apres; await S.tween(600, k => { g.style.opacity = k; });
          },
          panneau: c => carnet4({ dico: c.fait ? D2 : D1, nom: c.fait ? 'après le pivot 2' : 'après le pivot 1', hasard: true, entre: true, sort: true, p1: true }) }],
      texte: 'Retour à la mission. Voici le nouveau dictionnaire (à gauche).',
      q: { p: 'Quelle est sa solution de base ? Écris x<sub>1</sub> ; x<sub>2</sub> ; x<sub>3</sub> ; x<sub>4</sub> ; x<sub>5</sub> ; x<sub>6</sub>.', saisie: {
        verifier: NUM.nombres([2, 0, 1, 0, 1, 0], 1e-9, 'Hors base (= 0) : x₂, x₄, x₆. Les variables en base valent la constante de leur ligne.'), aide: 'six nombres séparés par ;', essai: '2 ; 0 ; 1 ; 0 ; 1 ; 0',
        ex: 'Solution <b>(2, 0, 1, 0, 1, 0)</b>, z = 13. Réalisable (2, 1, 1 ≥ 0) et <b>optimale</b> : les coefficients de z, −3, −1, −1, sont tous négatifs (diapo 21).' } },
      panneau: r => carnet4({ dico: D2, nom: 'après le pivot 2', hasard: true, entre: true, sort: true, p1: true, p2: r.repondu ? 'new' : false }),
      scene(S, r) {
        pl(S);
        S.dessine(dico({ lignes: D2, coulVar: i => i < 3 ? BLEU : ENCRE, coul: (i, j) => r.repondu && i === 3 && j > 0 ? VERT : null }));
        S.dessine(T(506, 230, 'Solution de base', { t: 14, g: 800, c: GRIS }) + vecteur(512, 246, NOMS6, r.repondu ? ['2', '0', '1', '0', '1', '0'] : ['?', '?', '?', '?', '?', '?'], { coul: j => r.repondu && [0, 2, 4].includes(j) ? VERT : GRIS })
          + (r.repondu ? T(506, 338, 'z = 13 : −3, −1, −1 ≤ 0', { t: 16, g: 800, c: VERT }) + T(506, 364, 'optimale', { t: 18, g: 900, c: VERT }) : ''));
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Deux pivots ont suffi : z est passé de 0 à 25/2, puis à 13.'
        + H.cle('changer de base <b>au hasard</b> peut donner une solution non réalisable. La méthode : la <b>variable entrante</b> a un coefficient positif dans z ; on l’augmente jusqu’à ce que la première variable en base s’annule, '
          + 'c’est le <b>rapport minimal</b> (min(5/2, 11/4, 8/3) = 5/2) ; elle devient la <b>variable sortante</b>. On isole l’entrante dans sa ligne et on la remplace partout : c’est le <b>pivot</b>. '
          + 'Optimum <b>z = 13</b> en (2, 0, 1, 0, 1, 0).'),
      panneau: () => carnet4({ dico: D2, nom: 'après le pivot 2', hasard: true, entre: true, sort: true, p1: true, p2: true }),
      scene(S) {
        pl(S);
        S.dessine(dico({ lignes: D2, coulVar: i => i < 3 ? BLEU : ENCRE, coul: (i, j) => i === 3 && j > 0 ? VERT : null }));
        bas(S, [['z : 0 → 25/2 → 13', BRUN, 18, 800], ['Optimum (2, 0, 1, 0, 1, 0)', ENCRE, 16, 800], ['z = 13', VERT, 24, 900]], 34);
      } }
  ]
});

/* ======================================================================================================
   m4-n5 · La méthode générale (Cours 2 diapos 23 à 29)
   ====================================================================================================== */
const PY = NUM.plan({ x: 70, y: 24, w: 340, h: 340, xmin: -30, xmax: 450, ymin: -30, ymax: 450,
  gradX: [0, 100, 200, 300, 400], gradY: [0, 100, 200, 300, 400], titreX: 'x<A>', titreY: 'x<B>' });
const REGY = PY.region([[2, 1, 800], [1, 2, 700], [0, 1, 300], [-1, 0, 0], [0, -1, 0]]);
const CHEMIN = [[0, 0], [0, 300], [100, 300], [300, 200]];
const ZCH = [0, 1500, 1900, 2200];
const yaourts = () => PY.svg + PY.poly(REGY, { fond: '#bbf7d0', couleur: VERT, opacite: .6 });
/* les 4 étapes du bilan (diapo 29), en cycle */
const ALGO = [['1. Coûts réduits', 'tous ≤ 0 ?', 'oui : optimal, fin'], ['2. Sinon, choisir', 'l’entrante et', 'la sortante (Dantzig)'], ['3. Pivoter :', 'l’entrante entre,', 'la sortante sort'], ['4. Retour en 1', '', '']];
const POSA = [[24, 40], [250, 40], [250, 226], [24, 226]];
function cycle(ici = -1, fin = false) {
  let s = '';
  ALGO.forEach((l, i) => {
    const [x, y] = POSA[i], on = i === ici;
    s += `<rect x="${x}" y="${y}" width="200" height="124" rx="14" fill="${on ? (fin ? '#dcfce7' : JAUNE) : '#fff'}" stroke="${on ? (fin ? VERT : BRUN) : '#c9d3e6'}" stroke-width="${on ? 4 : 2}"/>`
      + l.map((t, j) => t ? T(x + 14, y + 36 + j * 30, t, { t: 15, g: j ? 700 : 800, c: j === 2 && i === 0 ? VERT : ENCRE }) : '').join('');
  });
  return `<g>${s}${D.fleche(226, 102, 248, 102, { couleur: GRIS }) + D.fleche(350, 166, 350, 224, { couleur: GRIS }) + D.fleche(248, 288, 226, 288, { couleur: GRIS }) + D.fleche(124, 224, 124, 166, { couleur: GRIS })}</g>`;
}
const TOURS = [['Tour 1 : 5, 4, 3 > 0', ENCRE, 15, 700], ['x1 entre, x4 sort : z = 25/2', BRUN, 15, 800], ['Tour 2 : +1/2 > 0 (x3)', ENCRE, 15, 700], ['x3 entre, x6 sort : z = 13', BRUN, 15, 800], ['Tour 3 : −3, −1, −1 ≤ 0', ENCRE, 15, 700], ['fin : optimal, z = 13', VERT, 17, 900]];
const REMARQUES = [['Remarque 1', 'Le type de la variable (initiale ou d’écart)', 'n’est pas pris en compte lors du pivotage.'],
  ['Remarque 2', 'Faire sortir les variables d’écart pour faire', 'entrer les initiales : pas une bonne stratégie.'],
  ['Remarque 3', 'Seuls les coûts réduits comptent : on s’arrête', 'quand tous sont ≤ 0, pas quand z ne s’améliore pas.']];
function carnet5(o = {}) {
  let h = '';
  if (o.base) h += H.champ('Base initiale', 'les variables d’écart, ℬ = {n+1, …, n+m}', mq(o.base));
  if (o.arete) h += H.champ('Un pivot', 'un point extrême voisin, le long d’une arête', mq(o.arete));
  let p = '';
  if (o.cout) p += H.champ('Coûts réduits c̄<sub>j</sub>', 'effet de x<sub>j</sub> sur z', mq(o.cout)) + H.champ('Optimal', 'si et seulement si c̄<sub>j</sub> ≤ 0 pour tout j', mq(o.cout));
  if (o.entre) p += H.champ('Entrante', 'c̄<sub>k</sub> > 0 ; règle : plus grand c̄, ou plus petit indice', mq(o.entre));
  if (o.sort) p += H.champ('Sortante', 'argmin b̄<sub>i</sub> / ā<sub>ik</sub>, ā<sub>ik</sub> > 0', mq(o.sort)) + H.champ('Cas', 'égalité : dégénérée ; aucun ā<sub>ik</sub> > 0 : non borné', mq(o.sort));
  if (o.arret) p += H.champ('Arrêt', 'tous les c̄<sub>j</sub> ≤ 0 (pas « z stagne »)', mq(o.arret));
  return H.env('data', 'Au départ', 'diapos 23 à 25', h || H.vide('…')) + (p ? H.env('trame', 'Une itération', 'diapos 26 à 29', p) : '') + (o.vide ? H.vide(o.vide) : '');
}
const ZGEN = ['z = z̄ + Σ c̄<j> x<j>   (j hors base, j ∈ ℵ)', 'x<i> = b̄<i> − Σ ā<ij> x<j>   (i en base, i ∈ ℬ)'];

JEU.niveau('m4-n5', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'La méthode du simplexe en général : base initiale, pivot le long d’une arête, coûts réduits, choix des variables entrante et sortante',
  astuce: 'Fais ce que demande « Le cours » sur la figure ; le carnet, à droite, garde les résultats. Flèches ← → pour avancer ou reculer.',
  init(S) { S.ajoute(S.fond.objets, boite(490, 20, 390, 380)); },
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Au niveau 4, tu as fait deux pivots sur un exemple. Les diapos 23 à 29 écrivent la même méthode pour <b>n’importe quel</b> programme linéaire : n variables, m contraintes.
        <p><b>Ta mission :</b> reconstruire l’algorithme du simplexe avec les mots du cours, et savoir quand il s’arrête.</p>`,
      panneau: () => carnet5({ vide: 'Le carnet se remplira au fil des étapes.' }),
      async scene(S, r) {
        const g = S.dessine(cycle(-1));
        info(S, [['Le dictionnaire général (diapo 26)', GRIS, 14, 800], [ZGEN[0], ENCRE, 15, 700], [ZGEN[1], ENCRE, 15, 700], null, ['n variables, m contraintes ≤', ENCRE, 16], ['4 étapes à comprendre (à gauche)', BRUN, 16, 800]], { pas: 32 });
        if (r.anim) await S.apparait(g, 700);
      } },

    { titre: 'La base initiale', source: 'Cours 2 · diapos 23 et 24',
      cours: [
        { texte: 'Forme normale : n variables, m contraintes ≤. On ajoute m variables d’écart x<sub>n+1</sub>, …, x<sub>n+m</sub> et une variable objectif z : x<sub>n+j</sub> = b<sub>j</sub> − Σ a<sub>ij</sub>x<sub>i</sub> (diapo 24).',
          faire: 'Compare le cas général et l’exemple du cours.',
          action: { bascule: ['Cas général', 'Exemple : n = 3, m = 3'] },
          apres: ['La <b>base initiale</b> est formée des variables d’écart : ℬ = {n + 1, …, n + m}. Hors base : les variables du problème, ℵ = {1, …, n}.',
            'ℬ = {4, 5, 6}, ℵ = {1, 2, 3}. Attention : la base initiale peut ne pas être réalisable (diapo 24) ; on verra plus tard quoi faire.'],
          scene(S, c) {
            if (c.choix === 1) S.dessine(dico({ lignes: D0, coulVar: i => i < 3 ? BLEU : ENCRE, coul: (i, j) => j > 0 ? BRUN : null }));
            else S.dessine(T(28, 64, 'max z = Σ c<i> x<i>', { t: 20, g: 800, c: ROUGE }) + T(28, 112, 'x<n+j> = b<j> − Σ a<ij> x<i>', { t: 20, g: 800 }) + T(28, 146, 'pour j = 1, …, m', { t: 15, c: GRIS }) + T(28, 190, 'x<i> ≥ 0, x<n+j> ≥ 0', { t: 18, c: GRIS }));
            info(S, [['Base initiale (diapo 24)', GRIS, 14, 800], [c.vus.has(0) ? 'ℬ = {n+1, …, n+m}' : '', BLEU, 18, 800], [c.vus.has(0) ? 'ℵ = {1, …, n}' : '', BRUN, 18, 800], null,
              [c.vus.has(1) ? 'Exemple : ℬ = {4, 5, 6}' : '', BLEU, 18, 800], [c.vus.has(1) ? 'ℵ = {1, 2, 3}' : '', BRUN, 18, 800], null, [c.vus.size === 2 ? 'Attention : peut ne pas' : '', ROUGE, 15, 800], [c.vus.size === 2 ? 'être réalisable' : '', ROUGE, 15, 800]], { pas: 30 });
          },
          panneau: c => carnet5({ base: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Un programme a <b>n = 2</b> variables et <b>m = 4</b> contraintes ≤ (exemple d’entraînement).',
      q: { p: 'Quelle est sa base initiale ℬ ?', o: [
        ['{3, 4, 5, 6}', true, 'Les variables d’écart vont de x<sub>n+1</sub> = x<sub>3</sub> à x<sub>n+m</sub> = x<sub>6</sub> : elles forment la base initiale.'],
        ['{1, 2}', false, 'x<sub>1</sub> et x<sub>2</sub> sont les variables du problème : elles sont hors base au départ, ℵ = {1, 2}.'],
        ['{3, 4}', false, 'Il y a une variable d’écart par contrainte, donc 4 : de x<sub>3</sub> à x<sub>6</sub>.']] },
      panneau: () => carnet5({ base: true }),
      scene(S, r) {
        S.dessine(T(28, 64, 'n = 2 variables : x1, x2', { t: 20, g: 800, c: BRUN }) + T(28, 112, 'm = 4 contraintes ≤', { t: 20, g: 800 }) + T(28, 146, '(exemple d’entraînement)', { t: 14, c: GRIS }));
        info(S, r.repondu ? [['Variables d’écart :', GRIS, 14, 800], ['x<n+1> = x3, …, x<n+m> = x6', BLEU, 16, 800], ['ℬ = {3, 4, 5, 6}', BLEU, 20, 900], ['ℵ = {1, 2}', BRUN, 18, 800]] : [['ℬ = {n+1, …, n+m} = ?', BLEU, 18, 800]], { pas: 32 });
      } },

    { titre: 'Un pivot, une arête', source: 'Cours 2 · diapo 25',
      cours: [
        { texte: 'À chaque itération, une variable hors base <b>entre</b> dans la base, une variable en base en <b>sort</b> : c’est le <b>pivotage</b>. Cela revient à aller d’un point extrême à un point extrême <b>voisin</b>, le long d’une arête du polyèdre (diapo 25). Exemple d’entraînement : le simplexe sur les yaourts du cours 1.',
          faire: 'Lance le simplexe sur les yaourts.',
          action: { bouton: 'Pivoter trois fois' },
          apres: 'Trois pivots : (0, 0) → (0, 300) → (100, 300) → (300, 200), et z = 0, 1500, 1900, 2200. Chaque pivot suit une arête de la région, jusqu’au sommet optimal du monde 3.',
          async scene(S, c) {
            S.dessine(yaourts());
            const g = S.dessine('<g></g>'), d = S.dessine('<g></g>');
            const L = ['départ (0, 0) : z = 0', 'pivot 1 → (0, 300) : z = 1500', 'pivot 2 → (100, 300) : z = 1900', 'pivot 3 → (300, 200) : z = 2200'];
            const poser = (n, p) => { // n sommets atteints, p : position courante [x, y]
              let s = '';
              for (let i = 1; i < n; i++) s += PY.seg(...CHEMIN[i - 1], ...CHEMIN[i], { couleur: BRUN, ep: 5 });
              CHEMIN.slice(0, n).forEach(q => { s += PY.point(q[0], q[1], { r: 6, fond: '#fff', couleur: BRUN }); });
              s += PY.point(p[0], p[1], { r: 9, fond: BRUN, couleur: ENCRE });
              g.innerHTML = s;
              d.innerHTML = lignesTxt(506, 52, [['Max 4x<A> + 5x<B> (yaourts)', GRIS, 14, 800]].concat(L.slice(0, n).map((t, i) => [t, i === n - 1 ? BRUN : ENCRE, 15, 800])), 34);
            };
            if (!c.anim) return poser(c.fait ? 4 : 1, c.fait ? CHEMIN[3] : CHEMIN[0]);
            poser(1, CHEMIN[0]);
            for (let i = 1; i < 4; i++) {
              await S.pause(400);
              const [a, b] = [CHEMIN[i - 1], CHEMIN[i]];
              await S.tween(900, k => poser(i, [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]));
              poser(i + 1, b);
            }
          },
          panneau: c => carnet5({ base: true, arete: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Sur la figure, le simplexe est au sommet <b>(100, 300)</b>.',
      q: { p: 'Où peut l’emmener le pivot suivant ? (tu peux cliquer sur le point)', colonne: true, o: [
        ['En (300, 200) : un point extrême voisin, au bout d’une arête', true, 'Un pivot va d’un point extrême à un point extrême voisin, le long d’une arête : depuis (100, 300), les voisins sont (0, 300) et (300, 200).', 'c2'],
        ['En (400, 0), en traversant la région', false, '(400, 0) n’est pas voisin de (100, 300) : aucune arête ne les relie. Un pivot suit une arête.', 'c1'],
        ['En (200, 150), au milieu de la région', false, '(200, 150) n’est pas un point extrême : un pivot mène toujours d’un point extrême à un point extrême voisin.', 'cm']] },
      panneau: () => carnet5({ base: true, arete: true }),
      scene(S, r) {
        S.dessine(yaourts());
        S.dessine(PY.point(100, 300, { r: 9, fond: BRUN, label: '(100, 300)', dy: -16 }));
        if (r.repondu) S.dessine(PY.fleche(110, 295, 290, 205, { couleur: BRUN, ep: 4 }));
        S.dessine(PY.point(300, 200, { k: 'c2', r: 8, fond: r.repondu ? BRUN : '#fff', label: '(300, 200)', dx: 12, dy: -12, ancre: 'start' })
          + PY.point(400, 0, { k: 'c1', r: 8, fond: '#fff', label: '(400, 0)', dy: -16 }) + PY.point(200, 150, { k: 'cm', r: 8, fond: '#fff', label: '(200, 150)', dy: 26 }));
        info(S, [['Le simplexe est en (100, 300)', GRIS, 15, 800], ['Un pivot = une arête', BRUN, 17, 800], null].concat(r.repondu ? [['→ (300, 200), z = 2200', VERT, 17, 800]] : [['Quel point peut-il atteindre ?', GRIS, 15]]), { pas: 32 });
      } },

    { titre: 'Les coûts réduits', source: 'Cours 2 · diapo 26',
      cours: [
        { texte: `Après chaque pivot, le dictionnaire s’écrit : z = z̄ + Σ c̄<sub>j</sub>x<sub>j</sub> (j hors base) et x<sub>i</sub> = b̄<sub>i</sub> − Σ ā<sub>ij</sub>x<sub>j</sub> (i en base).
            ${H.def('Coûts réduits :', 'les coefficients c̄<sub>k</sub>, k ∈ ℵ. Ils représentent l’impact de l’augmentation d’une variable sur l’objectif (diapo 26).')}`,
          faire: 'Regarde les coûts réduits des trois dictionnaires du niveau 4.',
          action: { bascule: ['Initial', 'Après 1 pivot', 'Final'] },
          apres: ['z = 0 + 5x<sub>1</sub> + 4x<sub>2</sub> + 3x<sub>3</sub> : z̄ = 0, coûts réduits 5, 4, 3.',
            'z = 25/2 − 7/2x<sub>2</sub> + 1/2x<sub>3</sub> − 5/2x<sub>4</sub> : il reste un coût réduit positif, +1/2.',
            'z = 13 − 3x<sub>2</sub> − x<sub>4</sub> − x<sub>6</sub> : tous ≤ 0. <b>Condition d’optimalité</b> : la solution de base est optimale <b>si et seulement si</b> c̄<sub>j</sub> ≤ 0 pour tout j hors base.'],
          scene(S, c) {
            const L = [D0, D1, D2][c.choix ?? 0];
            S.dessine(dico({ lignes: L, coulVar: i => i < 3 ? BLEU : ENCRE, surl: [3], coul: (i, j) => i === 3 && j > 0 ? (L[3][j + 1].startsWith('−') ? VERT : ROUGE) : null }));
            const V = [['z̄ = 0 ; c̄ = 5, 4, 3', 'non optimale', ROUGE], ['z̄ = 25/2 ; c̄ = −7/2, +1/2, −5/2', 'non optimale', ROUGE], ['z̄ = 13 ; c̄ = −3, −1, −1', 'optimale', VERT]][c.choix ?? 0];
            S.dessine(T(28, 250, 'rouge : coût réduit > 0', { t: 14, c: ROUGE, g: 800 }) + T(28, 276, 'vert : coût réduit ≤ 0', { t: 14, c: VERT, g: 800 }));
            info(S, [[ZGEN[0], ENCRE, 14, 700]].concat(c.choix == null ? [] : [null, [V[0], ENCRE, 16, 800], [V[1], V[2], 18, 900]], [null, [c.vus.size === 3 ? 'Optimale ⇔ c̄<j> ≤ 0 pour tout j' : '', VERT, 16, 800]]), { pas: 32 });
          },
          panneau: c => carnet5({ base: true, arete: true, cout: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Le dictionnaire d’un autre problème (exemple d’entraînement) a pour ligne de z : <b>z = 30 − 2x<sub>2</sub> + x<sub>4</sub> − 3x<sub>5</sub></b>.',
      q: { p: 'Sa solution de base est-elle optimale ?', colonne: true, o: [
        ['Non : le coût réduit de x<sub>4</sub> vaut +1 &gt; 0', true, 'Augmenter x<sub>4</sub> ferait monter z de 1 par unité : la condition c̄<sub>j</sub> ≤ 0 pour tout j n’est pas remplie.'],
        ['Oui : deux coûts réduits sur trois sont négatifs', false, 'La condition demande que <b>tous</b> les coûts réduits soient ≤ 0 ; celui de x<sub>4</sub> vaut +1.'],
        ['Oui : z̄ = 30 est positif', false, 'z̄ est la valeur de z dans la solution ; l’optimalité se lit sur les coûts réduits, et celui de x<sub>4</sub> vaut +1.']] },
      panneau: () => carnet5({ base: true, arete: true, cout: true }),
      scene(S, r) {
        S.dessine(T(28, 34, 'Ligne de z (exemple d’entraînement)', { t: 14, g: 800, c: GRIS }) + dico({ lignes: [['z', '30', '−2x2', '+x4', '−3x5']], sep: false, coul: (i, j) => r.repondu && j > 0 ? (j === 2 ? ROUGE : VERT) : null }));
        info(S, r.repondu ? [['c̄ = −2, +1, −3', ENCRE, 17, 800], ['+1 > 0 : non optimale', ROUGE, 18, 900], ['x4 peut encore faire monter z', GRIS, 15]] : [['c̄<j> ≤ 0 pour tout j ?', GRIS, 16, 800]], { pas: 32 });
      } },

    { titre: 'Qui entre ?', source: 'Cours 2 · diapo 27',
      cours: [
        { texte: 'Variable entrante : on choisit une variable hors base x<sub>k</sub> dont le coût réduit c̄<sub>k</sub> est <b>positif</b>. S’il y a plusieurs candidates, la <b>règle de pivotage</b> choisit (diapo 27). Exemple d’entraînement : z = 8 + x<sub>2</sub> + 4x<sub>5</sub> − 2x<sub>6</sub>.',
          faire: 'Applique les deux règles du cours.',
          action: { bascule: ['Plus grand coût réduit', 'Plus petit indice'] },
          apres: ['Candidates : x<sub>2</sub> (+1) et x<sub>5</sub> (+4). Le plus grand coût réduit est 4 : <b>x<sub>5</sub></b> entre.',
            'Parmi les candidates x<sub>2</sub> et x<sub>5</sub>, le plus petit indice est 2 : <b>x<sub>2</sub></b> entre. x<sub>6</sub> (−2) n’est jamais candidate.'],
          scene(S, c) {
            S.dessine(T(28, 34, 'Ligne de z (exemple d’entraînement)', { t: 14, g: 800, c: GRIS }) + dico({ lignes: [['z', '8', '+x2', '+4x5', '−2x6']], sep: false,
              coul: (i, j) => j === 3 ? ROUGE : c.choix === 0 && j === 2 ? VERT : c.choix === 1 && j === 1 ? VERT : j > 0 ? BRUN : null }));
            S.dessine(T(28, 120, 'candidates (c̄ > 0) : x2, x5', { t: 17, g: 800, c: BRUN }) + T(28, 152, 'x6 : c̄ = −2, pas candidate', { t: 15, c: ROUGE }));
            info(S, [['Règles de pivotage (diapo 27)', GRIS, 14, 800], [c.vus.has(0) ? 'plus grand coût réduit : x5' : 'plus grand coût réduit : ?', c.choix === 0 ? VERT : ENCRE, 16, 800], [c.vus.has(1) ? 'plus petit indice : x2' : 'plus petit indice : ?', c.choix === 1 ? VERT : ENCRE, 16, 800]], { pas: 32 });
          },
          panneau: c => carnet5({ base: true, arete: true, cout: true, entre: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Autre ligne de z (exemple d’entraînement) : <b>z = 20 + 3x<sub>1</sub> − x<sub>2</sub> + 7x<sub>4</sub></b>.',
      q: { p: 'Quelle variable entre, selon chaque règle ?', colonne: true, o: [
        ['Plus grand coût réduit : x<sub>4</sub> ; plus petit indice : x<sub>1</sub>', true, 'Candidates : x<sub>1</sub> (+3) et x<sub>4</sub> (+7). Le plus grand coût réduit désigne x<sub>4</sub>, le plus petit indice x<sub>1</sub>.'],
        ['x<sub>2</sub> pour la règle du plus petit indice', false, 'x<sub>2</sub> a un coût réduit négatif (−1) : elle n’est pas candidate. Seules x<sub>1</sub> et x<sub>4</sub> le sont.'],
        ['x<sub>4</sub> avec les deux règles', false, 'La règle du plus petit indice choisit, parmi les candidates x<sub>1</sub> et x<sub>4</sub>, celle d’indice le plus petit : x<sub>1</sub>.']] },
      panneau: () => carnet5({ base: true, arete: true, cout: true, entre: true }),
      scene(S, r) {
        S.dessine(T(28, 34, 'Ligne de z (exemple d’entraînement)', { t: 14, g: 800, c: GRIS }) + dico({ lignes: [['z', '20', '+3x1', '−x2', '+7x4']], sep: false, coul: (i, j) => r.repondu && j > 0 ? (j === 2 ? ROUGE : VERT) : null }));
        info(S, r.repondu ? [['candidates : x1 (+3), x4 (+7)', BRUN, 16, 800], ['plus grand coût réduit : x4', VERT, 16, 800], ['plus petit indice : x1', VERT, 16, 800]] : [['Candidates ?', GRIS, 16, 800]], { pas: 32 });
      } },

    { titre: 'Qui sort ?', source: 'Cours 2 · diapo 27',
      cours: [
        { texte: 'Variable sortante : la première variable en base à s’annuler quand x<sub>k</sub> augmente, s = argmin { b̄<sub>i</sub> / ā<sub>ik</sub> , ā<sub>ik</sub> &gt; 0 }. Attention au signe : la ligne s’écrit x<sub>i</sub> = b̄<sub>i</sub> − ā<sub>ik</sub>x<sub>k</sub> − …, donc un terme −2x<sub>k</sub> veut dire ā<sub>ik</sub> = 2.',
          faire: 'Regarde trois cas.',
          action: { bascule: ['Cas du cours', 'Égalité', 'Aucun candidat'] },
          apres: ['x<sub>1</sub> entre (niveau 4) : 5/2, 11/4, 8/3, le minimum est 5/2 : x<sub>4</sub> sort.',
            'Exemple d’entraînement : x<sub>3</sub> = 6 − 2x<sub>1</sub> et x<sub>4</sub> = 9 − 3x<sub>1</sub> donnent 6/2 = 9/3 = 3. Plusieurs candidates pour sortir : la base suivante sera <b>dégénérée</b>.',
            'Exemple d’entraînement : x<sub>3</sub> = 4 + x<sub>1</sub>, x<sub>4</sub> = 2 + 2x<sub>1</sub>. Tous les ā<sub>ik</sub> sont ≤ 0 : aucune candidate pour sortir, le problème est <b>non borné</b>.'],
          scene(S, c) {
            const cas = c.choix ?? 0;
            const L = [[D0[0].slice(0, 3), D0[1].slice(0, 3), D0[2].slice(0, 3)], [['x3', '6', '−2x1'], ['x4', '9', '−3x1']], [['x3', '4', '+x1'], ['x4', '2', '+2x1']]][cas];
            const R = [[['5/2', ROUGE], ['11/4', BRUN], ['8/3', BRUN]], [['6/2 = 3', ROUGE], ['9/3 = 3', ROUGE]], [['ā = −1 ≤ 0', GRIS], ['ā = −2 ≤ 0', GRIS]]][cas];
            if (c.choix != null) S.dessine(T(28, 34, `x1 entre ${cas ? '(exemple d’entraînement)' : '(PL du cours)'}`, { t: 14, g: 800, c: GRIS }) + dico({ lignes: L, sep: false, coul: (i, j) => j === 1 ? BRUN : null, droite: i => R[i] }));
            info(S, [['s = argmin { b̄<i> / ā<ik> , ā<ik> > 0 }', ENCRE, 15, 800], null].concat(c.choix == null ? [['Choisis un cas.', GRIS, 15]]
              : [[['min = 5/2 : x4 sort', 'égalité : base suivante', 'aucun ā<ik> > 0 :'][cas], cas === 2 ? ROUGE : BRUN, 17, 800], [['', 'dégénérée', 'problème non borné'][cas], cas === 2 ? ROUGE : BRUN, 17, 800]]), { pas: 32 });
          },
          panneau: c => carnet5({ base: true, arete: true, cout: true, entre: true, sort: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. x<sub>1</sub> entre dans ce dictionnaire (exemple d’entraînement, à gauche).',
      q: { p: 'Quelle variable sort ? (tu peux cliquer sur sa ligne)', o: [
        ['x<sub>3</sub>', true, 'Candidates (ā<sub>i1</sub> &gt; 0, terme en −…x<sub>1</sub>) : x<sub>3</sub> (6/3 = 2) et x<sub>5</sub> (10/2 = 5). Le minimum est 2 : x<sub>3</sub> sort.', 'r0'],
        ['x<sub>4</sub>', false, 'x<sub>4</sub> = 4 + 2x<sub>1</sub> − x<sub>2</sub> augmente avec x<sub>1</sub> (ā = −2 ≤ 0) : elle ne s’annule jamais, ce n’est pas une candidate.', 'r1'],
        ['x<sub>5</sub>', false, 'x<sub>5</sub> s’annule en x<sub>1</sub> = 10/2 = 5, mais x<sub>3</sub> s’annule avant, en 6/3 = 2.', 'r2']] },
      panneau: () => carnet5({ base: true, arete: true, cout: true, entre: true, sort: true }),
      scene(S, r) {
        const L = [['x3', '6', '−3x1', '+x2'], ['x4', '4', '+2x1', '−x2'], ['x5', '10', '−2x1', '']];
        S.dessine(T(28, 34, 'x1 entre (exemple d’entraînement)', { t: 14, g: 800, c: GRIS }) + dico({ lignes: L, sep: false, k: i => r.repondu ? null : 'r' + i, coul: (i, j) => j === 1 ? BRUN : null, surl: r.repondu ? [0] : [],
          droite: i => r.repondu ? [['6/3 = 2', '—', '10/2 = 5'][i], i === 0 ? ROUGE : BRUN] : null }));
        info(S, [['s = argmin { b̄<i> / ā<ik> , ā<ik> > 0 }', ENCRE, 15, 800], ['x2 est hors base : x2 = 0', GRIS, 15]].concat(r.repondu ? [null, ['min(2, 5) = 2 : x3 sort', ROUGE, 17, 800]] : []), { pas: 32 });
      } },

    { titre: 'Le bilan', source: 'Cours 2 · diapos 28 et 29',
      cours: [
        { texte: 'Le bilan du cours (diapo 29), pour un PL sous forme standard avec b ≥ 0 : 1. si tous les coûts réduits sont ≤ 0, la solution est optimale ; 2. sinon, choisir la variable entrante et la sortante (<b>critère de Dantzig</b>) ; 3. pivoter ; 4. retour en 1.',
          faire: 'Déroule l’algorithme sur l’exemple du cours.',
          action: { bouton: 'Dérouler' },
          apres: 'Tour 1 : x<sub>1</sub> entre, x<sub>4</sub> sort (z = 25/2). Tour 2 : x<sub>3</sub> entre, x<sub>6</sub> sort (z = 13). Tour 3 : tous les coûts réduits sont ≤ 0, on s’arrête.',
          async scene(S, c) {
            const g = S.dessine('<g></g>'), d = S.dessine('<g></g>');
            const ETAPES = [[0, 1], [1, 2], [2, 2], [3, 2], [0, 3], [1, 4], [2, 4], [3, 4], [0, 6]];
            const poser = ([ici, n], fin) => { g.innerHTML = cycle(ici, fin); d.innerHTML = lignesTxt(506, 52, [['L’exemple du cours (niveau 4)', GRIS, 14, 800]].concat(TOURS.slice(0, n)), 34); };
            if (!c.anim) return poser(c.fait ? [0, 6] : [-1, 0], c.fait);
            for (let i = 0; i < ETAPES.length; i++) { poser(ETAPES[i], i === ETAPES.length - 1); await S.pause(650); }
          },
          panneau: c => carnet5({ base: true, arete: true, cout: true, entre: true, sort: true }) },
        { texte: 'Et trois remarques du cours (diapo 28).',
          faire: 'Clique sur les trois remarques pour les lire.',
          action: { clic: ['q0', 'q1', 'q2'] },
          apres: 'Seuls les coûts réduits guident le simplexe, et seuls eux disent quand s’arrêter.',
          scene(S, c) {
            S.dessine(REMARQUES.map(([t, a, b], i) => {
              const y = 30 + i * 124, vu = c.vus.has('q' + i);
              return zone('q' + i, 24, y, 446, 108, { fond: vu ? '#fff7ed' : '#fff', trait: vu ? BRUN : '#94a3b8', plein: vu,
                contenu: T(40, y + 32, t, { t: 16, g: 800, c: BRUN }) + (vu ? T(40, y + 62, a, { t: 14 }) + T(40, y + 88, b, { t: 14 }) : T(40, y + 62, 'clique pour lire', { t: 14, c: GRIS })) });
            }).join(''));
            info(S, [['Remarques (diapo 28)', GRIS, 14, 800], [c.vus.size === 3 ? 'Seuls les coûts réduits' : '', BRUN, 17, 800], [c.vus.size === 3 ? 'comptent.' : '', BRUN, 17, 800]], { pas: 32 });
          },
          panneau: c => carnet5({ base: true, arete: true, cout: true, entre: true, sort: true, arret: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Pendant un simplexe, un pivot laisse z inchangé (base dégénérée), et la nouvelle ligne de z a encore un coût réduit positif.',
      q: { p: 'Que fait-on ?', colonne: true, o: [
        ['On continue : on ne s’arrête que quand tous les coûts réduits sont ≤ 0', true, 'Diapo 28 : on s’arrête lorsque tous les coûts réduits sont négatifs ou nuls, pas quand une itération n’est pas améliorante.'],
        ['On s’arrête : l’itération n’a pas amélioré z', false, 'C’est justement ce que la diapo 28 écarte : le critère d’arrêt, ce sont les coûts réduits, tous ≤ 0.'],
        ['On fait sortir une variable d’écart pour faire entrer une variable initiale', false, 'Diapo 28 : ce n’est pas une bonne stratégie, le type de variable ne compte pas. Seuls les coûts réduits guident le choix.']] },
      panneau: () => carnet5({ base: true, arete: true, cout: true, entre: true, sort: true, arret: true }),
      scene(S, r) {
        S.dessine(cycle(r.repondu ? 1 : 0));
        info(S, [['Un pivot sans gain de z', GRIS, 15, 800], ['un coût réduit > 0 reste', ROUGE, 16, 800], null].concat(r.repondu ? [['→ on continue (étape 2)', VERT, 17, 800]] : [['On s’arrête ou on continue ?', GRIS, 15]]), { pas: 32 });
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu as reconstruit l’algorithme du simplexe avec les mots du cours.'
        + H.cle('base initiale : les variables d’écart. À chaque itération, si tous les <b>coûts réduits</b> c̄<sub>j</sub> sont ≤ 0, la solution est <b>optimale</b> ; sinon une variable de coût réduit positif <b>entre</b> '
          + '(règle : plus grand coût réduit, ou plus petit indice) et la variable en base qui s’annule la première <b>sort</b>, s = argmin b̄<sub>i</sub>/ā<sub>ik</sub> (ā<sub>ik</sub> &gt; 0). '
          + 'Égalité : base suivante dégénérée ; aucun ā<sub>ik</sub> &gt; 0 : problème non borné. Un pivot = un point extrême voisin, le long d’une arête.'),
      panneau: () => carnet5({ base: true, arete: true, cout: true, entre: true, sort: true, arret: true }),
      scene(S) { S.dessine(cycle(0, true)); info(S, [['Le simplexe (diapo 29)', GRIS, 14, 800], ['entrante : c̄<k> > 0', BRUN, 16, 800], ['sortante : rapport minimal', BRUN, 16, 800], ['arrêt : tous les c̄<j> ≤ 0', VERT, 16, 800]], { pas: 34 }); } }
  ]
});

/* ======================================================================================================
   m4-n6 · Le tableau du simplexe (Cours 2 diapos 31 à 40)
   ====================================================================================================== */
const G6 = { x: 16, y: 24, l0: 76, lc: 52, lh: 40 };
const COLS6 = ['x<1>', 'x<2>', 'x<3>', 'x<4>', 'x<5>', 'x<6>', 'b'];
const TB0 = [['x<4>', '2', '3', '1', '1', '0', '0', '5'], ['x<5>', '4', '1', '2', '0', '1', '0', '11'], ['x<6>', '3', '4', '2', '0', '0', '1', '8'], ['max z', '5', '4', '3', '0', '0', '0', '0']];
const TBa = [['x<1>', '1', '3/2', '1/2', '1/2', '0', '0', '5/2'], TB0[1], TB0[2], TB0[3]];
const TB1 = [TBa[0], ['x<5>', '0', '−5', '0', '−2', '1', '0', '1'], ['x<6>', '0', '−1/2', '1/2', '−3/2', '0', '1', '1/2'], ['max z', '0', '−7/2', '1/2', '−5/2', '0', '0', '−25/2']];
const TB1p = [TB1[0], TB1[1], TB1[2], TB0[3]];
const TBc = [TB1[0], TB1[1], ['x<3>', '0', '−1', '1', '−3', '0', '2', '1'], TB1[3]];
const TB2 = [['x<1>', '1', '2', '0', '2', '0', '−1', '2'], TB1[1], TBc[2], ['max z', '0', '−3', '0', '−1', '0', '−1', '−13']];
const EC = ['x<1>', 'x<2>', 'x<3>', 'x<4>', 'b'];
const ET0 = [['x<3>', '1', '1', '1', '0', '4'], ['x<4>', '1', '3', '0', '1', '6'], ['max z', '3', '2', '0', '0', '0']];
const ETF = [['x<1>', '1', '1', '1', '0', '4'], ['x<4>', '0', '2', '−1', '1', '2'], ['max z', '0', '−1', '−3', '0', '−12']];
const tab = (lignes, o = {}) => NUM.tableSVG({ ...G6, coin: 'base', cols: o.cols || COLS6, lignes, ligne: o.ligne, col: o.col, pivot: o.pivot, flash: o.flash, k: o.k });
const flashL = (...is) => is.flatMap(i => [0, 1, 2, 3, 4, 5, 6].map(j => `${i},${j}`));
const colZ = (j, n, k, vu) => zone(k, G6.x + G6.l0 + j * G6.lc + 2, G6.y + 2, G6.lc - 4, G6.lh * (n + 1) - 4, { trait: vu ? VERT : '#94a3b8' });
const rowZ = (i, nc, k, vu) => zone(k, G6.x + 2, G6.y + G6.lh * (i + 1) + 2, G6.l0 + nc * G6.lc - 4, G6.lh - 4, { trait: vu ? VERT : '#94a3b8' });
const bloc6 = (i0, i1, j0, j1, coul) => `<rect x="${G6.x + G6.l0 + j0 * G6.lc + 3}" y="${G6.y + G6.lh * (i0 + 1) + 3}" width="${(j1 - j0 + 1) * G6.lc - 6}" height="${(i1 - i0 + 1) * G6.lh - 6}" rx="8" fill="${coul}" fill-opacity=".2" stroke="${coul}" stroke-width="3"/>`;
const STD = [['s. c.', '2x1 + 3x2 + x3 + x4 = 5'], ['', '4x1 + x2 + 2x3 + x5 = 11'], ['', '3x1 + 4x2 + 2x3 + x6 = 8'], ['max', 'z = 5x1 + 4x2 + 3x3']];
const STDE = [['s. c.', 'x1 + x2 + x3 = 4'], ['', 'x1 + 3x2 + x4 = 6'], ['max', 'z = 3x1 + 2x2']];
const forme = (L, titre, surl = -1) => T(506, 50, titre, { t: 14, g: 800, c: GRIS }) + L.map(([a, b], i) => (i === surl ? `<rect x="498" y="${62 + i * 30}" width="374" height="28" rx="8" fill="${JAUNE}" opacity=".7"/>` : '') + T(546, 82 + i * 30, a, { t: 15, g: 800, a: 'end', c: GRIS }) + T(556, 82 + i * 30, b, { t: 15, mono: true, c: i === L.length - 1 ? ROUGE : ENCRE })).join('');
const info6 = (S, l, y = 230) => info(S, l, { y, pas: 28 });
function carnet6(o = {}) {
  let h = '';
  if (o.ecrit) h += H.champ('Tableau', '[Ā  b ; c̄ᵀ  −z]', mq(o.ecrit)) + H.champ('Blocs', 'Ā = (A  I), c̄ᵀ = (cᵀ  0)', mq(o.ecrit));
  if (o.lit) h += H.champ('Lecture', 'base : colonnes de l’identité ; solution dans b ; coin = −z', mq(o.lit));
  let p = '';
  if (o.pivot) p += H.champ('Colonne entrante', 'plus grand coefficient > 0 de z', mq(o.pivot)) + H.champ('Ligne sortante', 'plus petit b / coefficient > 0', mq(o.pivot));
  if (o.norm) p += H.champ('Normaliser', 'ligne du pivot ÷ pivot', mq(o.norm)) + H.champ('Éliminer', 'L ← L − (coefficient) × ligne du pivot', mq(o.norm));
  if (o.it1) p += H.champ('Itération 1', 'x<sub>1</sub> entre, x<sub>4</sub> sort, z = 25/2', mq(o.it1));
  if (o.it2) p += H.champ('Itération 2', 'x<sub>3</sub> entre, x<sub>6</sub> sort, z = 13', mq(o.it2));
  return H.env('data', 'Le tableau', 'diapos 32 à 34', h || H.vide('…')) + (p ? H.env('trame', 'Les itérations', 'diapos 35 à 40', p) : '') + (o.vide ? H.vide(o.vide) : '');
}

JEU.niveau('m4-n6', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'Le tableau du simplexe du cours 2 : écriture, lecture, choix du pivot, normalisation, jusqu’au tableau final',
  astuce: 'Fais ce que demande « Le cours » sur le tableau ; le carnet, à droite, garde les règles. Flèches ← → pour avancer ou reculer.',
  init(S) { S.ajoute(S.fond.objets, boite(490, 20, 390, 380)); },
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Même programme qu’aux niveaux 3 et 4 : max z = 5x<sub>1</sub> + 4x<sub>2</sub> + 3x<sub>3</sub>. Le cours range maintenant le dictionnaire dans un <b>tableau</b> de nombres (diapos 31 à 40).
        <p><b>Ta mission :</b> écrire ce tableau, refaire les deux pivots dedans, et y lire la solution optimale.</p>`,
      panneau: () => carnet6({ vide: 'Le carnet se remplira au fil des étapes.' }),
      async scene(S, r) {
        const g = S.dessine(tab(TB0.map(l => [l[0], ...l.slice(1).map(() => '?')])));
        S.dessine(forme(STD, 'Forme standard (diapo 31)'));
        info6(S, [['6 colonnes de variables', ENCRE, 16], ['+ la colonne b', ENCRE, 16], ['3 lignes de contraintes', ENCRE, 16], ['+ la ligne de z', ENCRE, 16], null, ['→ le tableau du simplexe', BRUN, 18, 800]]);
        if (r.anim) await S.apparait(g, 700);
      } },

    { titre: 'Écrire le tableau', source: 'Cours 2 · diapos 32 et 33',
      cours: [
        { texte: 'Chaque égalité de la forme standard donne une ligne : ses coefficients sous x<sub>1</sub> … x<sub>6</sub>, puis b. La dernière ligne, « max z », porte les coefficients de z = 5x<sub>1</sub> + 4x<sub>2</sub> + 3x<sub>3</sub> + 0x<sub>4</sub> + 0x<sub>5</sub> + 0x<sub>6</sub>, et 0 sous b (diapo 32).',
          faire: 'Remplis le tableau ligne par ligne.',
          action: { bouton: 'Remplir' },
          apres: 'Le tableau : trois lignes de contraintes, nommées par leur variable d’écart, et la ligne de z en bas.',
          async scene(S, c) {
            const g = S.dessine('<g></g>'), d = S.dessine('<g></g>');
            const poser = n => { g.innerHTML = tab(TB0.map((l, i) => i < n ? l : [l[0], ...l.slice(1).map(() => '')]), { ligne: n > 0 && n <= 4 && c.anim ? n - 1 : null, flash: c.anim && n ? flashL(n - 1) : [] }); d.innerHTML = forme(STD, 'Forme standard (diapo 32)', n - 1); };
            if (!c.anim) return poser(c.fait ? 4 : 0);
            for (let n = 1; n <= 4; n++) { poser(n); await S.pause(700); }
          },
          panneau: c => carnet6({ vide: c.fait ? '' : 'Remplis le tableau.' }) },
        { texte: 'La diapo 33 l’écrit en blocs, pour un PL sous forme standard avec b ≥ 0 : en haut Ā et b, en bas c̄<sup>T</sup> et <b>−z</b>, avec Ā = (A I) et c̄<sup>T</sup> = (c<sup>T</sup> 0).',
          faire: 'Montre les trois parties.',
          action: { bascule: ['Ā = (A  I)', 'c̄ᵀ = (cᵀ  0)', 'Le coin : −z'] },
          apres: ['A : les coefficients des contraintes ; I : les colonnes des variables d’écart, des 1 en diagonale.', 'La ligne du bas : c, puis des 0 sous les variables d’écart.', 'En bas à droite : <b>−z</b>, ici 0. Ce signe moins compte pour lire z.'],
          scene(S, c) {
            S.dessine(tab(TB0));
            if (c.choix === 0) S.dessine(bloc6(0, 2, 0, 2, BLEU) + bloc6(0, 2, 3, 5, VERT));
            if (c.choix === 1) S.dessine(bloc6(3, 3, 0, 2, ROUGE) + bloc6(3, 3, 3, 5, GRIS));
            if (c.choix === 2) S.dessine(bloc6(3, 3, 6, 6, BRUN));
            info6(S, [['Tableau du simplexe (diapo 33)', GRIS, 14, 800], ['Ā | b', ENCRE, 18, 800, 1], ['c̄ᵀ | −z', ENCRE, 18, 800, 1], null,
              [c.choix === 0 ? 'bleu : A ; vert : I' : c.choix === 1 ? 'rouge : c ; gris : 0' : c.choix === 2 ? 'coin : −z = 0' : '', BRUN, 17, 800]], 52);
          },
          panneau: c => carnet6({ ecrit: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Le PL d’entraînement : max z = 3x<sub>1</sub> + 2x<sub>2</sub> ; x<sub>1</sub> + x<sub>2</sub> ≤ 4 ; x<sub>1</sub> + 3x<sub>2</sub> ≤ 6, variables d’écart x<sub>3</sub> et x<sub>4</sub>.',
      q: { p: 'Écris la ligne de x<sub>4</sub> de son tableau : coefficients de x<sub>1</sub>, x<sub>2</sub>, x<sub>3</sub>, x<sub>4</sub>, puis b.', saisie: {
        verifier: NUM.nombres([1, 3, 0, 1, 6], 0, 'x₁ + 3x₂ + 0x₃ + x₄ = 6.'), aide: 'cinq nombres séparés par ;', essai: '1 ; 3 ; 0 ; 1 ; 6',
        ex: 'x<sub>1</sub> + 3x<sub>2</sub> + x<sub>4</sub> = 6 donne 1 3 0 1 | 6 : un 0 sous x<sub>3</sub> (l’écart de l’autre contrainte), un 1 sous x<sub>4</sub>.' } },
      panneau: () => carnet6({ ecrit: true }),
      scene(S, r) {
        S.dessine(tab(r.repondu ? ET0 : [ET0[0], ['x<4>', '?', '?', '?', '?', '?'], ET0[2]], { cols: EC, ligne: 1, flash: r.anim ? flashL(1) : [] }));
        S.dessine(forme(STDE, 'PL d’entraînement (exemple inventé)', 1));
        info6(S, r.repondu ? [['x1 + 3x2 + 0x3 + x4 = 6', ENCRE, 16, 700, 1], ['→ 1 3 0 1 | 6', VERT, 18, 800, 1]] : [['Ligne de x4 : ? ? ? ? | ?', BRUN, 17, 800, 1]]);
      } },

    { titre: 'Lire le tableau', source: 'Cours 2 · diapo 34',
      cours: [
        { texte: 'Les colonnes des variables en base forment l’identité (un seul 1, des 0 ailleurs) ; les autres colonnes sont hors base (diapo 34). La solution de base se lit dans la colonne b.',
          faire: 'Clique sur les colonnes des trois variables en base.',
          action: { clic: ['c3', 'c4', 'c5'] },
          apres: 'Base x<sub>4</sub>, x<sub>5</sub>, x<sub>6</sub> ; hors base x<sub>1</sub>, x<sub>2</sub>, x<sub>3</sub> = 0. Solution (0, 0, 0, 5, 11, 8), réalisable (b ≥ 0). Le coin vaut −z = 0, donc z = 0.',
          scene(S, c) {
            S.dessine(tab(TB0, { col: c.dernier ? +c.dernier[1] : null }));
            S.dessine([3, 4, 5].map(j => colZ(j, 4, 'c' + j, c.vus.has('c' + j))).join(''));
            const L = { c3: 'x4 : 1 0 0 → x4 = 5', c4: 'x5 : 0 1 0 → x5 = 11', c5: 'x6 : 0 0 1 → x6 = 8' };
            info6(S, [['Variables en base', GRIS, 14, 800]].concat(['c3', 'c4', 'c5'].map(k => [c.vus.has(k) ? L[k] : '…', c.vus.has(k) ? BLEU : GRIS, 16, 800]),
              c.fait ? [null, ['Solution (0, 0, 0, 5, 11, 8)', ENCRE, 16, 800], ['coin : −z = 0, donc z = 0', BRUN, 16, 800]] : []), 52);
          },
          panneau: c => carnet6({ ecrit: true, lit: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Voici le tableau final du PL d’entraînement (à gauche).',
      q: { p: 'Que vaut z pour sa solution de base ?', saisie: {
        verifier: NUM.nombre(12, 0, 'Le coin en bas à droite contient −z.'), aide: 'un nombre', essai: '12',
        ex: 'Le coin vaut −z = −12, donc <b>z = 12</b>. C’est la valeur trouvée au niveau 3 avec le dictionnaire z = 12 − x<sub>2</sub> − 3x<sub>3</sub> : la ligne du bas porte ses coefficients, 0 −1 −3 0.' } },
      panneau: () => carnet6({ ecrit: true, lit: true }),
      scene(S, r) {
        S.dessine(tab(ETF, { cols: EC, flash: r.anim ? ['2,4'] : [] }));
        S.dessine(bloc6(2, 2, 4, 4, BRUN));
        S.dessine(forme(STDE, 'PL d’entraînement (exemple inventé)'));
        info6(S, r.repondu ? [['coin : −z = −12', BRUN, 17, 800], ['donc z = 12', VERT, 20, 900], ['solution (4, 0, 0, 2)', ENCRE, 16, 800]] : [['coin en bas à droite : −12', BRUN, 17, 800], ['z = ?', BRUN, 20, 900]]);
      } },

    { titre: 'Choisir le pivot', source: 'Cours 2 · diapo 35',
      cours: [
        { texte: 'Dans la ligne de z, le plus grand coefficient positif est 5, sous x<sub>1</sub> : <b>x<sub>1</sub> entre</b> en base, comme au niveau 4.',
          faire: 'Clique sur la colonne de x₁.',
          action: { clic: 'c0' },
          apres: 'La colonne de x<sub>1</sub> est la colonne entrante (en bleu).',
          scene(S, c) {
            S.dessine(tab(TB0, { col: c.fait ? 0 : null }));
            S.dessine(colZ(0, 4, 'c0', c.fait) + bloc6(3, 3, 0, 0, ROUGE));
            info6(S, [['Ligne de z : 5 4 3 0 0 0', ENCRE, 16, 800, 1], ['plus grand coefficient : 5', ROUGE, 16, 800], [c.fait ? 'x1 entre en base' : '', BLEU, 17, 800]], 52);
          },
          panneau: () => carnet6({ ecrit: true, lit: true }) },
        { texte: 'Pour la ligne : on divise b par le coefficient de x<sub>1</sub> de chaque ligne, 5/2 = 2,5 ; 11/4 = 2,75 ; 8/3 ≈ 2,67. Le plus petit rapport désigne la ligne qui sort.',
          faire: 'Clique sur la ligne qui sort.',
          action: { clic: 'r0' },
          apres: 'x<sub>4</sub> sort. Le nombre à la croisée de la colonne de x<sub>1</sub> et de la ligne de x<sub>4</sub>, <b>2</b>, est le <b>pivot</b> (en gras bleu sur la diapo 35).',
          scene(S, c) {
            S.dessine(tab(TB0, { col: 0, ligne: c.fait ? 0 : null, pivot: c.fait ? [0, 0] : null }));
            S.dessine(rowZ(0, 7, 'r0', c.fait));
            info6(S, [['b ÷ coefficient de x1', GRIS, 14, 800], ['x4 : 5/2 = 2,5', c.fait ? ROUGE : ENCRE, 16, 800], ['x5 : 11/4 = 2,75', ENCRE, 16, 700], ['x6 : 8/3 ≈ 2,67', ENCRE, 16, 700], null, [c.fait ? 'x4 sort ; pivot = 2' : '', BLEU, 18, 800]], 52);
          },
          panneau: c => carnet6({ ecrit: true, lit: true, pivot: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Le tableau initial du PL d’entraînement (à gauche).',
      q: { p: 'Où est le pivot ? (tu peux cliquer sur la case)', colonne: true, o: [
        ['Ligne de x<sub>3</sub>, colonne de x<sub>1</sub> : 1', true, 'x<sub>1</sub> entre (3, le plus grand coefficient de z). Rapports : 4/1 = 4 et 6/1 = 6 ; le plus petit est sur la ligne de x<sub>3</sub>. Le pivot est le 1 à la croisée.', 'p00'],
        ['Ligne de x<sub>4</sub>, colonne de x<sub>2</sub> : 3', false, 'La colonne entrante est celle du plus grand coefficient de z : 3, sous x<sub>1</sub>, pas sous x<sub>2</sub>.', 'p11'],
        ['Ligne de x<sub>4</sub>, colonne de x<sub>1</sub> : 1', false, 'x<sub>1</sub> entre, mais la ligne de x<sub>4</sub> a le rapport 6/1 = 6, plus grand que 4/1 = 4 sur la ligne de x<sub>3</sub>.', 'p10']] },
      panneau: () => carnet6({ ecrit: true, lit: true, pivot: true }),
      scene(S, r) {
        S.dessine(tab(ET0, { cols: EC, pivot: r.repondu ? [0, 0] : null, col: r.repondu ? 0 : null, ligne: r.repondu ? 0 : null, k: r.repondu ? null : (i, j) => ['00', '11', '10'].includes(`${i}${j}`) ? `p${i}${j}` : null }));
        S.dessine(forme(STDE, 'PL d’entraînement (exemple inventé)'));
        info6(S, r.repondu ? [['x1 entre (3)', BLEU, 16, 800], ['x3 : 4/1 = 4 ; x4 : 6/1 = 6', ENCRE, 16, 800], ['x3 sort ; pivot = 1', ROUGE, 17, 800]] : [['Colonne entrante ?', GRIS, 16], ['Ligne sortante ?', GRIS, 16]]);
      } },

    { titre: 'Normaliser, éliminer', source: 'Cours 2 · diapos 35 à 37',
      cours: [
        { texte: 'On divise la ligne du pivot par le pivot : <b>a ← a / pivot</b>, ici a ← a / 2. Le pivot devient 1 (diapos 35 et 36).',
          faire: 'Divise la ligne (a).',
          action: { bouton: 'a ← a / pivot' },
          apres: 'La ligne (a) devient 1 3/2 1/2 1/2 0 0 | 5/2, et prend le nom de x<sub>1</sub> : x<sub>1</sub> entre en base.',
          async scene(S, c) {
            const g = S.dessine('<g></g>');
            info6(S, [['a ← a / 2', BRUN, 20, 800], ['2 3 1 1 0 0 | 5', ENCRE, 16, 700, 1], [c.fait || c.anim ? '→ 1 3/2 1/2 1/2 0 0 | 5/2' : '', BLEU, 16, 800, 1]], 52);
            if (!c.anim) { g.innerHTML = tab(c.fait ? TBa : TB0, { pivot: [0, 0], ligne: 0 }); return; }
            g.innerHTML = tab(TB0, { pivot: [0, 0], ligne: 0 }); await S.pause(800);
            g.innerHTML = tab(TBa, { pivot: [0, 0], ligne: 0, flash: flashL(0) });
          },
          panneau: () => carnet6({ ecrit: true, lit: true, pivot: true }) },
        { texte: 'Puis on <b>élimine</b> les autres coefficients de x<sub>1</sub> en retirant des multiples de la ligne (a) : b ← b − 4a, c ← c − 3a (diapo 36).',
          faire: 'Élimine x₁ des lignes (b) et (c).',
          action: { bouton: 'Éliminer' },
          apres: 'La colonne de x<sub>1</sub> devient 1 0 0 au-dessus de la ligne de z. Par exemple, colonne b : 11 − 4 × 5/2 = 1 et 8 − 3 × 5/2 = 1/2.',
          async scene(S, c) {
            const g = S.dessine('<g></g>');
            info6(S, [['b ← b − 4a : 11 − 4 × 5/2 = 1', ENCRE, 15, 800], ['c ← c − 3a : 8 − 3 × 5/2 = 1/2', ENCRE, 15, 800], ['d ← d − 5a : à faire', GRIS, 15, 800]], 52);
            if (!c.anim) { g.innerHTML = tab(c.fait ? TB1p : TBa, { pivot: [0, 0] }); return; }
            g.innerHTML = tab(TBa, { pivot: [0, 0] }); await S.pause(700);
            g.innerHTML = tab(TB1p, { pivot: [0, 0], flash: flashL(1, 2) });
          },
          panneau: c => carnet6({ ecrit: true, lit: true, pivot: true, norm: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Reste la ligne de z : <b>d ← d − 5a</b>, avec a = 1 3/2 1/2 1/2 0 0 | 5/2.',
      q: { p: 'Que devient le coin en bas à droite (−z) ?', saisie: {
        verifier: NUM.nombre(-12.5, 1e-9, 'Coin : 0 − 5 × 5/2.'), aide: 'un nombre ou une fraction', essai: '−25/2',
        ex: '0 − 5 × 5/2 = <b>−25/2</b>, donc z = 25/2, comme au niveau 4. La ligne de z devient 0 −7/2 1/2 −5/2 0 0 | −25/2 (diapo 37).' } },
      panneau: r => carnet6({ ecrit: true, lit: true, pivot: true, norm: true, it1: r.repondu ? 'new' : false }),
      scene(S, r) {
        S.dessine(tab(r.repondu ? TB1 : [TB1p[0], TB1p[1], TB1p[2], [...TB0[3].slice(0, 7), '?']], { ligne: 3, flash: r.anim ? flashL(3) : [] }));
        info6(S, r.repondu ? [['d ← d − 5a', BRUN, 18, 800], ['coin : 0 − 5 × 5/2 = −25/2', ENCRE, 16, 800], ['−z = −25/2 : z = 25/2', VERT, 18, 900]] : [['d ← d − 5a', BRUN, 18, 800], ['coin : 0 − 5 × 5/2 = ?', ENCRE, 16, 800]], 52);
      } },

    { titre: 'Deuxième itération', source: 'Cours 2 · diapos 37 et 38',
      cours: [
        { texte: 'Lis le nouveau tableau (diapo 37) : quelles colonnes forment l’identité ?',
          faire: 'Clique sur les colonnes des trois variables en base.',
          action: { clic: ['c0', 'c4', 'c5'] },
          apres: 'Base x<sub>1</sub>, x<sub>5</sub>, x<sub>6</sub> ; hors base x<sub>2</sub>, x<sub>3</sub>, x<sub>4</sub>. Solution (5/2, 0, 0, 0, 1, 1/2), z = 25/2. Dans la ligne de z, seul x<sub>3</sub> a un coefficient positif (1/2) : <b>x<sub>3</sub> entre</b>.',
          scene(S, c) {
            S.dessine(tab(TB1, { col: c.dernier ? +c.dernier[1] : null }));
            S.dessine([0, 4, 5].map(j => colZ(j, 4, 'c' + j, c.vus.has('c' + j))).join(''));
            info6(S, [['Variables en base', GRIS, 14, 800], [['c0', 'c4', 'c5'].filter(k => c.vus.has(k)).map(k => ({ c0: 'x1', c4: 'x5', c5: 'x6' })[k]).join(', ') || '…', BLEU, 18, 800]].concat(c.fait ? [null, ['Solution (5/2, 0, 0, 0, 1, 1/2)', ENCRE, 15, 800], ['z = 25/2', VERT, 17, 800], ['z : seul 1/2 > 0 → x3 entre', BRUN, 16, 800]] : []), 52);
          },
          panneau: () => carnet6({ ecrit: true, lit: true, pivot: true, norm: true, it1: true }) },
        { texte: 'Pour les rapports, on ne divise b que par les coefficients <b>positifs</b> de la colonne entrante (la règle ā<sub>ik</sub> &gt; 0 du niveau 5).',
          faire: 'Clique sur la ligne de x₅.',
          action: { clic: 'r1' },
          apres: 'Sous x<sub>3</sub>, la ligne de x<sub>5</sub> porte un 0 : pas de rapport, elle ne peut pas sortir.',
          scene(S, c) {
            S.dessine(tab(TB1, { col: 2, ligne: c.fait ? 1 : null }));
            S.dessine(rowZ(1, 7, 'r1', c.fait));
            info6(S, [['Colonne de x3 : 1/2, 0, 1/2', BLEU, 16, 800], ['Colonne b : 5/2, 1, 1/2', ENCRE, 16, 800], null, [c.fait ? 'ligne de x5 : 0 sous x3' : '', ROUGE, 16, 800], [c.fait ? 'pas de rapport' : '', ROUGE, 16, 800]], 52);
          },
          panneau: () => carnet6({ ecrit: true, lit: true, pivot: true, norm: true, it1: true }) }],
      texte: 'Retour à la mission. Colonne de x<sub>3</sub> : 1/2, 0, 1/2 ; colonne b : 5/2, 1, 1/2.',
      q: { p: 'Où est le pivot ? (tu peux cliquer sur la case)', colonne: true, o: [
        ['Ligne de x<sub>6</sub>, colonne de x<sub>3</sub> : 1/2', true, 'Rapports : (5/2) ÷ (1/2) = 5 et (1/2) ÷ (1/2) = 1. Le plus petit est sur la ligne de x<sub>6</sub> : x<sub>6</sub> sort, et le pivot est 1/2 (diapo 38).', 'p22'],
        ['Ligne de x<sub>1</sub>, colonne de x<sub>3</sub> : 1/2', false, 'Rapport (5/2) ÷ (1/2) = 5, plus grand que (1/2) ÷ (1/2) = 1 sur la ligne de x<sub>6</sub>.', 'p02'],
        ['Ligne de x<sub>5</sub>, colonne de x<sub>3</sub> : 0', false, 'On ne divise pas par 0 : seuls les coefficients positifs de la colonne comptent.', 'p12']] },
      panneau: () => carnet6({ ecrit: true, lit: true, pivot: true, norm: true, it1: true }),
      scene(S, r) {
        S.dessine(tab(TB1, { col: 2, pivot: r.repondu ? [2, 2] : null, ligne: r.repondu ? 2 : null, k: r.repondu ? null : (i, j) => j === 2 && i < 3 ? `p${i}${j}` : null }));
        info6(S, r.repondu ? [['x1 : (5/2) ÷ (1/2) = 5', ENCRE, 16, 800], ['x5 : 0, pas de rapport', GRIS, 16, 800], ['x6 : (1/2) ÷ (1/2) = 1', ROUGE, 16, 800], ['x6 sort ; pivot = 1/2', BLEU, 18, 800]] : [['x3 entre', BLEU, 17, 800], ['Ligne sortante ?', GRIS, 16]], 52);
      } },

    { titre: 'Le tableau final', source: 'Cours 2 · diapos 38 à 40',
      cours: [
        { texte: 'Même pivot qu’avant : c ← c / pivot (÷ 1/2), puis a ← a − 1/2 c et d ← d − 1/2 c pour éliminer les autres coefficients de x<sub>3</sub>. (La diapo 39 écrit « Éliminer les coefficients de x<sub>6</sub> » : ce sont ceux de x<sub>3</sub>, la variable entrante, qu’on élimine.)',
          faire: 'Fais le pivot.',
          action: { bouton: 'Pivoter' },
          apres: 'Tableau final (diapo 40) : la ligne de z vaut 0 −3 0 −1 0 −1 | −13. Tous ses coefficients sont ≤ 0 : la solution est <b>optimale</b>.',
          async scene(S, c) {
            const g = S.dessine('<g></g>'), d = S.dessine('<g></g>');
            const L = [['c ← c / (1/2)', BRUN, 17, 800], ['a ← a − 1/2 c', BRUN, 17, 800], ['d ← d − 1/2 c', BRUN, 17, 800], null, ['ligne de z : tous ≤ 0', VERT, 16, 800], ['→ optimal', VERT, 18, 900]];
            if (!c.anim) { g.innerHTML = tab(c.fait ? TB2 : TB1, { pivot: [2, 2] }); d.innerHTML = c.fait ? lignesTxt(506, 52, L, 30) : ''; return; }
            g.innerHTML = tab(TB1, { pivot: [2, 2] }); await S.pause(600);
            g.innerHTML = tab(TBc, { pivot: [2, 2], flash: flashL(2) }); d.innerHTML = lignesTxt(506, 52, L.slice(0, 1), 30); await S.pause(1100);
            g.innerHTML = tab(TB2, { pivot: [2, 2], flash: flashL(0, 3) }); d.innerHTML = lignesTxt(506, 52, L, 30);
          },
          panneau: c => carnet6({ ecrit: true, lit: true, pivot: true, norm: true, it1: true, it2: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Lis le tableau final (à gauche), comme le demande la diapo 40.',
      q: { p: 'Quelles sont les variables de la base, et que vaut z ?', colonne: true, o: [
        ['Base x<sub>1</sub>, x<sub>5</sub>, x<sub>3</sub> ; z = 13', true, 'Les colonnes de x<sub>1</sub>, x<sub>5</sub>, x<sub>3</sub> forment l’identité. Le coin vaut −z = −13, donc z = 13, en (2, 0, 1, 0, 1, 0) : comme au niveau 4.'],
        ['Base x<sub>1</sub>, x<sub>5</sub>, x<sub>3</sub> ; z = −13', false, 'Le coin en bas à droite contient −z : −z = −13, donc z = 13.'],
        ['Base x<sub>2</sub>, x<sub>4</sub>, x<sub>6</sub> ; z = 13', false, 'x<sub>2</sub>, x<sub>4</sub>, x<sub>6</sub> sont hors base (= 0) : leurs colonnes ne sont pas celles de l’identité. La base, ce sont les noms des lignes : x<sub>1</sub>, x<sub>5</sub>, x<sub>3</sub>.']] },
      panneau: () => carnet6({ ecrit: true, lit: true, pivot: true, norm: true, it1: true, it2: true }),
      scene(S, r) {
        S.dessine(tab(TB2));
        if (r.repondu) S.dessine(bloc6(0, 2, 0, 0, BLEU) + bloc6(0, 2, 2, 2, BLEU) + bloc6(0, 2, 4, 4, BLEU) + bloc6(3, 3, 6, 6, BRUN));
        info6(S, r.repondu ? [['Base : x1, x5, x3', BLEU, 17, 800], ['Solution (2, 0, 1, 0, 1, 0)', ENCRE, 16, 800], ['−z = −13 : z = 13', VERT, 20, 900]] : [['Variables en base ?', GRIS, 16], ['z ?', GRIS, 16]], 52);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Le tableau donne le même optimum que le dictionnaire, avec des opérations sur les lignes.'
        + H.cle('le tableau [Ā b ; c̄<sup>T</sup> −z] range le PL : Ā = (A I), c̄<sup>T</sup> = (c<sup>T</sup> 0), et <b>−z</b> en bas à droite. Une itération : la colonne du plus grand coefficient positif de z <b>entre</b> ; '
          + 'le plus petit rapport b / coefficient (coefficients positifs) désigne la ligne qui <b>sort</b> ; on divise cette ligne par le <b>pivot</b>, puis on élimine la colonne ailleurs. '
          + 'On s’arrête quand la ligne de z est ≤ 0 : <b>z = 13</b> en (2, 0, 1, 0, 1, 0).'),
      panneau: () => carnet6({ ecrit: true, lit: true, pivot: true, norm: true, it1: true, it2: true }),
      scene(S) { S.dessine(tab(TB2) + bloc6(3, 3, 6, 6, BRUN)); info6(S, [['Tableau final (diapo 40)', GRIS, 14, 800], ['Base : x1, x5, x3', BLEU, 17, 800], ['Solution (2, 0, 1, 0, 1, 0)', ENCRE, 16, 800], ['z = 13', VERT, 24, 900]], 52); } }
  ]
});
})();
