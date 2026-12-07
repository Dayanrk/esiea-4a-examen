/* Monde 2 · Programmes linéaires — niveaux m2-n1 à m2-n4.
   Source : Cours 1 (« Numerical in Python - Course 1 - FR »), diapos 35 à 48 :
     37 à 39  production de yaourts (tableau des proportions, les trois questions de la modélisation, programme linéaire) ;
     40 à 42  transport d'acier (coûts, capacités, besoins, graphe, variables x_ij, programme du prof) ;
     44       règles de réécriture (= en deux inégalités, ≥ en ≤ par −1, max ≡ min de −c) ;
     45, 46   écriture générale, linéarité, continuité, programmes non linéaires (x_i x_i, x_i ∈ ℕ, « ou ») ;
     47, 48   forme normale, écriture matricielle max cᵀx s. c. Ax ≤ b, fabricant de voitures (c, A, b).
   Notions du monde 1 réutilisées : objectif, contraintes, point admissible, min f ⇔ max −f (diapo 23).
   L'exemple « x_i ∈ ℝ ∩ [l1, u1] ∩ [l2, u2] » de la diapo 46 n'est pas utilisé (ambigu).
   Chiffres vérifiés en Python (numpy, scipy) :
     yaourts  z(100, 200) = 1400 ; z(150, 100) = 1100 ; fraises (100, 200) 400 ≤ 800, (400, 100) 900 > 800 ;
              (−100, 200) : 0 ≤ 800, 300 ≤ 700, 200 ≤ 300 ; (200, 260) : 660 ≤ 800, 720 > 700, 260 ≤ 300 ;
     transport 20 × 9 = 180 ; 16 × 100 + 19 × 50 = 2550 ; 100 + 50 + 40 = 190 ≤ 206, 100 + 80 + 40 = 220 > 206 ;
              plan 1 (x11 142, x12 64, x22 202, x23 192) t = 11808, plan 2 (x11 142, x13 64, x22 266, x23 128)
              t = 13216, tous deux admissibles ; 3 aciéries × 4 chaînes : 12 variables, 3 + 4 = 7 contraintes ;
     réécriture (100, 50) : 150 ≥ 142 et −150 ≤ −142 ; (100, 20) : les deux fausses ; programme inventé
              min x1 + 2x2 s. c. x1 + x2 ≥ 3, x1 − x2 ≤ 1 (linprog : optimum (2, 1), valeur 4) ;
     voitures c = (16000, 10000), A = [[1, 1], [2, 1]], b = (400, 600) ; yaourts A ∈ ℝ^{3×2}, 3e ligne (0, 1).
   Exemples d'entraînement inventés : yaourt C (3e variable) ; productions (100, 200), (300, 50), (150, 100),
     (400, 100), (−100, 200), (200, 260) ; stock de lait porté à 800 kg ; envois de 20 unités, de 100 + 50 unités,
     de 100 + 50 + 40 et 100 + 80 + 40 unités ; 3 aciéries et 4 chaînes ; contraintes x_A × x_B ≤ 20 000,
     3x_A − x_B ≤ 0, x_A ≤ 250 ; x_ij ∈ ℕ ; points (4, 4, 7) et (4, 7, 4) ; égalité x1 + x2 = 10 ; lait utilisé
     en entier (x_A + 2x_B = 700) ; plans de transport 1 et 2 ; programme min x1 + 2x2 ; c et 3e ligne de A des
     yaourts ; taille de A du transport sous forme normale (5 × 6) ; programme d'un collègue
     c = (5, 4), A = [[1, 2], [3, 1]], b = (8, 9).
   Patron : celui du niveau modèle (monde3-modele.js) — décor fixe dans init, zone d'information, carnet à droite,
   cours interactifs (clic, bascule, bouton) avant chaque question, question qui applique la règle à un autre cas. */
(() => {
const { D, H } = JEU;
const BLEU = '#2563eb', ORANGE = '#f59e0b', ORANGE_T = '#b45309', VERT = '#16a34a', VERT_T = '#15803d', ROUGE = '#b42318',
  ENCRE = '#1b2440', GRIS = '#55607a', PALE = '#9aa6bd', CYAN = '#0891b2', BRUN = '#c2410c', VIOLET = '#7c3aed',
  FOND = '#f7f9fd', TRAIT = '#d6deee';

/* ---------------- Aides communes du monde 2 ---------------- */
/* texte SVG : « x<A> » indice, « ℝ^{2×2} » exposant */
const sup = s => NUM.indices(s).replace(/\^\{([^}]{1,6})\}/g, (_, x) => `<tspan baseline-shift="super" font-size=".7em">${x}</tspan>`);
const T = (x, y, s, o = {}) => D.txt(x, y, sup(s), `font-size="${o.taille || 15}" font-weight="${o.poids || 700}" fill="${o.couleur || ENCRE}" text-anchor="${o.ancre || 'start'}"${o.mono ? ' ' + D.MONO : ''}`);
/* lignes de texte : [[texte, couleur, taille, poids], …] */
const lignes = (x, y, L, pas = 30) => `<g>${L.map((l, i) => l && l[0] ? T(x, y + i * pas, l[0], { couleur: l[1] || ENCRE, taille: l[2] || 16, poids: l[3] || 700 }) : '').join('')}</g>`;
/* cadre arrondi, avec un titre à gauche et une source à droite */
const cadre = (x, y, w, h, titre = '', o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${o.fond || '#fff'}" stroke="${TRAIT}" stroke-width="2"/>`
  + (titre ? T(x + 18, y + 26, titre, { taille: 14, poids: 800, couleur: GRIS }) : '')
  + (o.sous ? T(x + w - 16, y + 26, o.sous, { taille: 13, poids: 600, couleur: PALE, ancre: 'end' }) : '');
/* zone cliquable transparente (contour en pointillés quand elle est à cliquer) */
const cible = (k, x, y, w, h, rx = 8) => `<g data-k="${k}"><rect class="cadre m2-c" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="transparent" stroke="transparent" stroke-width="2"/></g>`;
/* étiquette arrondie (largeur calculée sans compter les balises d'indice) */
function etq(x, y, txt, coul = ENCRE, o = {}) {
  const taille = o.taille || 13, vis = String(txt).replace(/<([^>]{1,4})>/g, (_, s) => s.slice(0, Math.ceil(s.length * .72)));
  const l = vis.length * taille * .6 + 16, h = taille + 10;
  return `<g><rect x="${x - l / 2}" y="${y - h / 2}" width="${l}" height="${h}" rx="${h / 2}" fill="${o.fond || '#fff'}" stroke="${coul}" stroke-width="2"/>${T(x, y + taille * .36, txt, { ancre: 'middle', taille, poids: 800, couleur: o.couleurTexte || coul })}</g>`;
}
/* programme écrit en colonnes, comme sur les diapos : rows = [{ lab, cells: [...], rel, coul, fond, tick }, …] */
function progCols(x0, y0, rows, o = {}) {
  const lw = o.lw ?? 46, cw = o.cw ?? 54, pas = o.pas ?? 24, taille = o.taille ?? 14, nc = o.nc ?? 6, rw = o.rw ?? 64;
  return rows.map((r, i) => {
    if (!r) return '';
    const y = y0 + i * pas, col = r.coul || ENCRE;
    let s = `<g opacity="${r.op ?? 1}">`;
    if (r.fond) s += `<rect x="${x0 + 2}" y="${y - taille - 3}" width="${lw + nc * cw + rw - 6}" height="${taille + 10}" rx="7" fill="${r.fond}" fill-opacity=".2"/>`;
    if (r.lab) s += T(x0 + lw - 8, y, r.lab, { ancre: 'end', taille, poids: 800, couleur: r.labCoul || GRIS });
    if (r.tick) s += `<rect x="${x0 + lw - 2}" y="${y - taille * .7}" width="12" height="5" rx="2" fill="${r.tick}"/>`;
    r.cells.forEach((c, j) => { if (c) s += T(x0 + lw + (j + 1) * cw - 4, y, c, { ancre: 'end', taille, mono: true, couleur: r.cellCoul?.[j] || col }); });
    if (r.rel) s += T(x0 + lw + nc * cw + 8, y, r.rel, { taille, mono: true, couleur: r.relCoul || col });
    return s + '</g>';
  }).join('');
}
/* saisie d'un nombre, avec des pièges reconnus : pieges = [[valeur, message en texte brut], …] */
const verif = (val, pieges = [], defaut = 'Refais le calcul.') => v => {
  const x = NUM.lireNombre(v);
  if (Number.isNaN(x)) return 'Écris un nombre, par exemple 1200.';
  if (Math.abs(x - val) < 1e-9) return true;
  const p = pieges.find(([w]) => Math.abs(x - w) < 1e-9);
  return p ? p[1] : defaut;
};
/* saisie de plusieurs nombres, avec des pièges : pieges = [[[a, b], message], …] */
const verifs = (vals, pieges = [], defaut = 'Relis le cours.') => v => {
  const r = NUM.nombres(vals, 0, defaut)(v);
  if (r === true) return true;
  const p = pieges.find(([w]) => NUM.nombres(w, 0)(v) === true);
  return p ? p[1] : r;
};
/* vecteurs et matrices entre crochets (SVG) : rows = [['1', '1'], ['2', '1']] ; centre vertical yc ; rend [svg, largeur] */
function matrice(x, yc, rows, o = {}) {
  const taille = o.taille || 16, pas = o.pas || 26, cw = o.cw || Math.max(...rows.flat().map(v => String(v).replace(/<[^>]+>/g, '').length)) * taille * .6 + 12;
  const nc = rows[0].length, w = nc * cw + 12, h = rows.length * pas + 6, y1 = yc - h / 2, y2 = yc + h / 2;
  let s = `<path d="M${x + 7} ${y1}H${x}V${y2}H${x + 7}M${x + w - 7} ${y1}H${x + w}V${y2}H${x + w - 7}" stroke="${o.trait || ENCRE}" stroke-width="2" fill="none"/>`;
  rows.forEach((r, i) => r.forEach((v, j) => {
    const cx = x + 6 + cw * (j + .5), cy = y1 + 3 + pas * (i + .5);
    const lum = o.lum?.(i, j);
    if (lum) s += `<rect x="${cx - cw / 2 + 2}" y="${cy - pas / 2 + 1}" width="${cw - 4}" height="${pas - 2}" rx="6" fill="${lum}" fill-opacity=".22"/>`;
    s += T(cx, cy + taille * .36, String(v), { ancre: 'middle', taille, mono: true, couleur: v === '?' ? PALE : (o.coul?.(i, j) || ENCRE) });
  }));
  return [s, w];
}
/* carnet : une matrice en HTML */
const matH = rows => `<span class="m2-m" style="grid-template-columns:repeat(${rows[0].length},auto)">${rows.flat().map(v => `<span>${v}</span>`).join('')}</span>`;

JEU.css(`
#scene .cible .m2-c{stroke:${CYAN};stroke-width:3;stroke-dasharray:6 4;animation:m2-pulse 1.3s ease-in-out infinite}
#scene .cible .m2-h{stroke:#67e8f9;animation:m2-pulse 1.3s ease-in-out infinite}
#scene .cible:hover .m2-c,#scene .cible:focus-visible .m2-c{stroke:${ENCRE};stroke-dasharray:none;animation:none}
#scene .cible:hover .m2-h,#scene .cible:focus-visible .m2-h{stroke:#22d3ee;animation:none}
@keyframes m2-pulse{50%{stroke-opacity:.3}}
@media(prefers-reduced-motion:reduce){#scene .cible .m2-c,#scene .cible .m2-h{animation:none}}
.m2-m{display:inline-grid;vertical-align:middle;column-gap:10px;border-left:2px solid currentColor;border-right:2px solid currentColor;border-radius:5px;padding:0 6px;margin:2px 0;text-align:center;line-height:1.35}
`);

/* =====================================================================================================
   m2-n1 · Les yaourts (Cours 1, diapos 37 à 39)
   ===================================================================================================== */
{
const LIG = [
  { k: 'rF', nom: 'Fraise', a: 2, b: 1, s: '800 kg', c: BLEU, ct: BLEU },
  { k: 'rL', nom: 'Lait', a: 1, b: 2, s: '700 kg', c: ORANGE, ct: ORANGE_T },
  { k: 'rS', nom: 'Sucre', a: 0, b: 1, s: '300 kg', c: VERT, ct: VERT_T }];
const TX = 30, TW = 410, TY = 150, RH = 36, PY = TY + 4 * RH + 10;     // PY : haut de la ligne des profits
const COL = { A: 195, B: 285, C: 385, S: 385 };
const rowY = i => TY + RH * (i + 1);

/* le tableau des proportions (diapo 37) ; o.gris : constantes en gris ; o.lum : ligne surlignée ; o.k : lignes cliquables ; o.colA */
function tableau(S, o = {}) {
  const tc = o.gris ? PALE : ENCRE, k = o.k || [];
  let s = `<rect x="${TX}" y="${TY}" width="${TW}" height="${RH * 4}" rx="12" fill="#fff" stroke="#c9d3e6" stroke-width="2"/>`
    + `<rect x="${TX + 2}" y="${TY + 2}" width="${TW - 4}" height="${RH - 2}" rx="11" fill="${CYAN}" fill-opacity=".1"/>`
    + `<path d="M${TX + 10} ${TY + RH}H${TX + TW - 10}M${TX + 120} ${TY + 6}V${TY + 4 * RH - 6}M${TX + 300} ${TY + 6}V${TY + 4 * RH - 6}" stroke="#c9d3e6" stroke-width="2"/>`;
  if (o.colA) s += `<rect x="${TX + 124}" y="${TY + 3}" width="82" height="${4 * RH - 6}" rx="8" fill="${CYAN}" fill-opacity=".16"/>`;
  if (o.gris) s += T(TX + 60, TY + 24, 'constantes', { ancre: 'middle', taille: 13, couleur: PALE, poids: 800 });
  s += T(COL.A, TY + 24, 'A', { ancre: 'middle', poids: 900, couleur: CYAN, taille: 16 }) + T(COL.B, TY + 24, 'B', { ancre: 'middle', poids: 900, couleur: CYAN, taille: 16 })
    + T(COL.S, TY + 24, 'Stock', { ancre: 'middle', poids: 800, couleur: GRIS, taille: 14 });
  LIG.forEach((l, i) => {
    const y = rowY(i);
    if (o.lum === l.k) s += `<rect x="${TX + 3}" y="${y + 2}" width="${TW - 6}" height="${RH - 4}" rx="8" fill="${l.c}" fill-opacity=".2"/>`;
    s += `<rect x="${TX + 10}" y="${y + 11}" width="6" height="14" rx="2" fill="${l.c}"/>`
      + T(TX + 24, y + 24, l.nom, { taille: 15, poids: 800, couleur: o.gris ? PALE : l.ct })
      + T(COL.A, y + 24, String(l.a), { ancre: 'middle', mono: true, taille: 16, couleur: tc })
      + T(COL.B, y + 24, String(l.b), { ancre: 'middle', mono: true, taille: 16, couleur: tc })
      + T(COL.S, y + 24, l.s, { ancre: 'middle', mono: true, taille: 15, couleur: tc });
    if (k.includes(l.k)) s += cible(l.k, TX + 3, y + 3, TW - 6, RH - 6);
  });
  s += `<rect x="${TX}" y="${PY}" width="${TW}" height="${RH}" rx="12" fill="#fff" stroke="#c9d3e6" stroke-width="2"/>`;
  if (o.lum === 'rP') s += `<rect x="${TX + 3}" y="${PY + 3}" width="${TW - 6}" height="${RH - 6}" rx="9" fill="${ROUGE}" fill-opacity=".15"/>`;
  if (o.colA) s += `<rect x="${TX + 124}" y="${PY + 3}" width="82" height="${RH - 6}" rx="8" fill="${CYAN}" fill-opacity=".16"/>`;
  s += `<rect x="${TX + 10}" y="${PY + 11}" width="6" height="14" rx="2" fill="${ROUGE}"/>`
    + T(TX + 24, PY + 24, 'Profit', { taille: 15, poids: 800, couleur: o.gris ? PALE : ROUGE })
    + T(COL.A, PY + 24, '4 €', { ancre: 'middle', mono: true, taille: 16, couleur: tc })
    + T(COL.B, PY + 24, '5 €', { ancre: 'middle', mono: true, taille: 16, couleur: tc })
    + T(COL.S, PY + 24, 'par kg', { ancre: 'middle', taille: 14, couleur: o.gris ? PALE : GRIS });
  if (k.includes('rP')) s += cible('rP', TX + 3, PY + 3, TW - 6, RH - 6);
  s += T(TX + TW / 2, PY + RH + 30, 'Proportions de matières premières (diapo 37)', { ancre: 'middle', taille: 13, couleur: PALE, poids: 600 });
  return S.dessine(`<g>${s}</g>`);
}

/* un pot de yaourt ; o.niveau : remplissage de 0 à 1 ; o.fantome : pot en pointillés */
function pot(cx, nom, o = {}) {
  const y0 = 22, f = Math.max(0, Math.min(1, o.niveau || 0)), yl = y0 + 74 - f * 56, hw = 22 + 6 * f, fa = o.fantome;
  const contour = `M${cx - 28} ${y0 + 18}L${cx - 22} ${y0 + 74}Q${cx} ${y0 + 80} ${cx + 22} ${y0 + 74}L${cx + 28} ${y0 + 18}`;
  let s = `<path d="${contour}Z" fill="#fff"/>`;
  if (f > 0) s += `<path d="M${cx - 22} ${y0 + 74}Q${cx} ${y0 + 80} ${cx + 22} ${y0 + 74}L${cx + hw} ${yl}L${cx - hw} ${yl}Z" fill="#f9a8d4"/>`;
  s += `<path d="${contour}" fill="none" stroke="${fa ? PALE : ENCRE}" stroke-width="2.5" ${fa ? 'stroke-dasharray="5 4"' : ''}/>`
    + `<rect x="${cx - 32}" y="${y0 + 6}" width="64" height="13" rx="5" fill="${fa ? '#e5e9f2' : CYAN}"/>`
    + T(cx, y0 + 58, nom, { ancre: 'middle', taille: 22, poids: 900, couleur: fa ? PALE : ENCRE });
  return o.k ? `<g data-k="${o.k}"><rect class="cadre m2-c" x="${cx - 40}" y="${y0 - 2}" width="80" height="90" rx="12" fill="transparent" stroke="transparent" stroke-width="2"/>${s}</g>` : `<g>${s}</g>`;
}
/* les pots A, B (et C) avec leur étiquette ; o.lab, o.col, o.niv : par pot ; o.k : pots cliquables */
function potsSvg(o = {}) {
  const lab = o.lab || { A: '? kg', B: '? kg' }, col = o.col || {}, niv = o.niv || {};
  let s = T(32, 66, 'Production', { taille: 15, couleur: GRIS, poids: 800 });
  if (o.variables) s += T(32, 88, '(variables)', { taille: 14, couleur: CYAN, poids: 800 });
  ['A', 'B'].concat(o.C ? ['C'] : []).forEach(n => {
    s += pot(COL[n], n, { k: (o.k || []).includes('p' + n) ? 'p' + n : null, niveau: niv[n], fantome: n === 'C' && o.C !== 'vu' });
    if (lab[n]) s += T(COL[n], 124, lab[n], { ancre: 'middle', taille: 15, poids: 800, couleur: col[n] || GRIS });
  });
  return `<g>${s}</g>`;
}
const pots = (S, o) => S.dessine(potsSvg(o));
/* pots qui se remplissent jusqu'aux quantités (a, b), animés si anim */
async function potsRemplis(S, a, b, o = {}, anim = false) {
  const g = S.dessine('<g></g>'), poser = k => { g.innerHTML = potsSvg({ ...o, niv: { A: k * Math.max(0, a) / 400, B: k * Math.max(0, b) / 400 } }); };
  if (!anim) return poser(1);
  poser(0); await S.tween(800, k => poser(k));
}

/* le programme linéaire, rempli au fil du niveau (diapo 39) */
const PROG = [
  { lab: 'max', cells: ['4x<A>', '+ 5x<B>'], rel: '', coul: ROUGE, tick: ROUGE },
  { lab: 's. c.', cells: ['2x<A>', '+ x<B>'], rel: '≤ 800', tick: BLEU },
  { lab: '', cells: ['x<A>', '+ 2x<B>'], rel: '≤ 700', tick: ORANGE },
  { lab: '', cells: ['', 'x<B>'], rel: '≤ 300', tick: VERT },
  { lab: '', cells: ['x<A>,', 'x<B>'], rel: '≥ 0', tick: '#94a3b8' }];
const PX = 480, PY0 = 74, PPAS = 24, POPT = { lw: 58, cw: 82, nc: 2, pas: PPAS, taille: 15, rw: 72 };
const TOUT = [0, 1, 2, 3, 4];
function programme(S, vus, o = {}) {
  const rows = PROG.map((l, i) => vus.includes(i) && !(o.anim && i === o.nouv) ? { ...l, fond: o.lum === i ? l.tick : null, ...(o.rel?.[i] ? { rel: o.rel[i], relCoul: ORANGE_T } : {}) } : null);
  let s = progCols(PX, PY0, rows, POPT);
  PROG.forEach((l, i) => { if (!vus.includes(i)) s += `<path d="M562 ${PY0 + i * PPAS - 5}H790" stroke="#dfe5f0" stroke-width="2" stroke-dasharray="4 5"/>`; });
  if (o.colA) s += `<rect x="${PX + 58 + 6}" y="${PY0 - 19}" width="74" height="${PPAS * 4 - 2}" rx="8" fill="${CYAN}" fill-opacity=".16"/>`;
  S.dessine(`<g>${s}</g>`);
  if (o.anim && o.nouv != null && vus.includes(o.nouv)) {
    const g = S.dessine(`<g>${progCols(PX, PY0, PROG.map((l, i) => i === o.nouv ? l : null), POPT)}</g>`);
    return S.apparait(g, 700);
  }
}
const info = (S, L, pas = 30) => S.dessine(lignes(500, 234, L, pas));

/* jauge des fraises utilisées (0 à 1000 kg, stock 800) */
async function jauge(S, util, calc, anim) {
  const X = v => 500 + v * .36, ok = util <= 800;
  S.dessine(`<g>${T(500, 234, 'Fraises utilisées', { taille: 15, couleur: GRIS, poids: 800 })}${T(500, 264, calc, { taille: 18, poids: 800, couleur: BLEU })}
    <rect x="500" y="282" width="360" height="22" rx="11" fill="#e8edf6"/></g>`);
  const barre = S.dessine(`<rect x="500" y="282" width="0" height="22" rx="11" fill="${ok ? '#86efac' : '#fca5a5'}"/>`);
  S.dessine(`<g><path d="M${X(800)} 274V312" stroke="${ENCRE}" stroke-width="3"/>${T(X(800), 330, 'stock 800 kg', { ancre: 'middle', taille: 13, poids: 800 })}${T(500, 330, '0', { taille: 13, couleur: GRIS })}</g>`);
  const fin = () => S.dessine(T(500, 358, ok ? `${util} ≤ 800 : respectée ✓` : `${util} > 800 : non respectée ✗`, { taille: 16, poids: 800, couleur: ok ? VERT_T : ROUGE }));
  if (!anim) { barre.setAttribute('width', util * .36); fin(); return; }
  await S.tween(900, k => barre.setAttribute('width', k * util * .36));
  await S.apparait(fin(), 300);
}

/* le carnet */
const CONS = [['Fraises', '2x<sub>A</sub> + x<sub>B</sub> ≤ 800'], ['Lait', 'x<sub>A</sub> + 2x<sub>B</sub> ≤ 700'], ['Sucre', 'x<sub>B</sub> ≤ 300'], ['Positivité', 'x<sub>A</sub>, x<sub>B</sub> ≥ 0']];
function carnet(o = {}) {
  let m = '';
  if (o.vars) m += H.champ('Variables', 'x<sub>A</sub>, x<sub>B</sub> (kg)', o.vars === 'new' ? 'new' : '');
  if (o.obj) m += H.champ('Objectif', 'max 4x<sub>A</sub> + 5x<sub>B</sub>', o.obj === 'new' ? 'new' : '');
  (o.cons || []).forEach(i => { m += H.champ(CONS[i][0], CONS[i][1], o.nouv === i || (o.nouvs || []).includes(i) ? 'new' : ''); });
  return H.env('data', 'L\'énoncé', 'diapo 37', H.champ('Stocks (kg)', 'fraises 800 · lait 700 · sucre 300') + H.champ('Profit par kg', 'A : 4 € · B : 5 €'))
    + (m ? H.env('paquet', 'Le modèle', 'diapo 38', m) : '') + (o.vide ? H.vide(o.vide) : '');
}
const VARS = { A: 'x<A> kg', B: 'x<B> kg' }, VCOL = { A: CYAN, B: CYAN };

JEU.niveau('m2-n1', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'Les pots de yaourt A et B, le tableau des proportions de fraises, lait et sucre avec les stocks et les profits, et le programme linéaire qui se remplit',
  astuce: 'Lis « Le cours » et fais ce qu\'il demande sur la figure. Le programme, en haut à droite, se remplit au fil des étapes. Flèches ← → pour avancer ou reculer.',
  init(S) { S.ajoute(S.fond.objets, `<g>${cadre(480, 20, 400, 166, 'Le programme linéaire', { sous: 'diapo 39' })}${cadre(480, 198, 400, 172, '', { fond: FOND })}</g>`); },
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Un fabricant produit deux yaourts à la fraise, <b>A</b> et <b>B</b>, avec des fraises, du lait et du sucre, dans les proportions du tableau.
        Il dispose de <b>800 kg</b> de fraises, <b>700 kg</b> de lait et <b>300 kg</b> de sucre. La vente de 1 kg de yaourt A rapporte <b>4 €</b>,
        celle de 1 kg de B <b>5 €</b>. Il cherche à <b>maximiser son profit</b>.
        <p><b>Ta mission :</b> traduire cet énoncé en <b>programme linéaire</b> (<i>linear program</i>), en suivant les trois questions du cours.
        On ne le résout pas ici : ce sera le monde 3.</p>`,
      panneau: () => carnet({ vide: 'Le modèle se remplira au fil des étapes.' }),
      async scene(S, r) {
        pots(S, {});
        const g = tableau(S);
        programme(S, []);
        info(S, [['Les trois questions du cours (diapo 38) :', GRIS, 15], ['1. Sur quelles quantités travailler ?', ENCRE, 16], ['2. Que cherche-t-on à optimiser ?', ENCRE, 16], ['3. Quelles sont les contraintes ?', ENCRE, 16]], 32);
        if (r.anim) await S.apparait(g, 600);
      } },

    { titre: 'Les variables', source: 'Cours 1 · diapo 38',
      cours: [
        { texte: `Première question du cours : <b>sur quelles quantités peut-on travailler ?</b> Les nombres de l'énoncé (proportions, stocks, profits)
            sont fixés : ce sont des <b>constantes</b>. Reste ce que le fabricant <b>décide</b> : combien produire de chaque yaourt.`,
          faire: 'Clique sur les deux pots de yaourt.',
          action: { clic: ['pA', 'pB'] },
          apres: `Les seules valeurs non constantes sont les quantités produites : ce sont les <b>variables</b> (de décision, <i>decision variables</i>),
            <b>x<sub>A</sub></b> kg de yaourt A et <b>x<sub>B</sub></b> kg de yaourt B.`,
          scene(S, c) {
            pots(S, { k: ['pA', 'pB'], lab: { A: c.vus.has('pA') ? VARS.A : '? kg', B: c.vus.has('pB') ? VARS.B : '? kg' }, col: VCOL, variables: c.fait });
            tableau(S, { gris: true }); programme(S, []);
            const d = c.dernier && c.dernier.slice(1);
            info(S, c.fait ? [['Les variables (diapo 38) :', GRIS, 15], ['x<A> = kg de yaourt A produits', CYAN, 18, 800], ['x<B> = kg de yaourt B produits', CYAN, 18, 800]]
              : d ? [[`Pot ${d} : la quantité produite`, GRIS, 15], [`x<${d}> kg, choisie par le fabricant`, CYAN, 19, 800]]
              : [['Le tableau est donné par l\'énoncé :', GRIS, 15], ['ce sont des constantes.', GRIS, 15], ['Qu\'est-ce qui n\'est pas fixé ?', ENCRE, 17, 800]]);
          },
          panneau: c => carnet({ vars: c.fait ? 'new' : false }) },
        { texte: 'Une variable change d\'une production à l\'autre ; les constantes du tableau, elles, ne bougent pas.',
          faire: 'Essaie deux productions.',
          action: { bascule: ['100 kg de A, 200 kg de B', '300 kg de A, 50 kg de B'] },
          apres: ['Ici x<sub>A</sub> = 100 et x<sub>B</sub> = 200. Le tableau, les stocks et les profits n\'ont pas changé.',
            'Ici x<sub>A</sub> = 300 et x<sub>B</sub> = 50 : les variables ont changé, le tableau non.'],
          async scene(S, c) {
            tableau(S, { gris: true }); programme(S, []);
            if (c.choix == null) { pots(S, { lab: VARS, col: VCOL, variables: true }); info(S, [['Choisis une production.', GRIS, 15]]); return; }
            const [a, b] = [[100, 200], [300, 50]][c.choix];
            info(S, [['Production choisie :', GRIS, 15], [`x<A> = ${a} kg, x<B> = ${b} kg`, CYAN, 19, 800], ['tableau, stocks, profits : inchangés', GRIS, 15]]);
            await potsRemplis(S, a, b, { lab: { A: `x<A> = ${a}`, B: `x<B> = ${b}` }, col: VCOL, variables: true }, c.anim);
          },
          panneau: () => carnet({ vars: true }) }],
      texte: 'Retour à la mission. Le fabricant envisage un troisième yaourt à la fraise, <b>C</b>.',
      q: { p: 'Quelles seraient alors les variables du problème ?', colonne: true, o: [
        ['x<sub>A</sub>, x<sub>B</sub> et x<sub>C</sub> : une par yaourt produit', true, 'La quantité de C n\'est pas fixée par l\'énoncé : le fabricant la choisit. Une variable par quantité produite, donc trois variables.'],
        ['x<sub>A</sub> et x<sub>B</sub> seulement : C n\'est pas dans le tableau', false, 'Si le fabricant produit C, la quantité de C n\'est pas fixée d\'avance : c\'est une nouvelle variable, x<sub>C</sub>.'],
        ['x<sub>A</sub>, x<sub>B</sub>, x<sub>C</sub> et les trois stocks', false, 'Les stocks (800, 700 et 300 kg) sont donnés par l\'énoncé : ce sont des constantes, pas des variables.']] },
      panneau: () => carnet({ vars: true }),
      scene(S, r) {
        pots(S, { C: r.repondu ? 'vu' : true, lab: { ...VARS, C: r.repondu ? 'x<C> kg' : '? kg' }, col: { ...VCOL, C: r.repondu ? CYAN : PALE }, variables: true });
        tableau(S, { gris: true }); programme(S, []);
        info(S, r.repondu ? [['Avec un 3e yaourt C :', GRIS, 15], ['x<A>, x<B>, x<C> : trois variables', CYAN, 19, 800]] : [['Un 3e yaourt C :', GRIS, 15], ['quelles variables ?', ENCRE, 18, 800]]);
      } },

    { titre: 'La fonction objectif', source: 'Cours 1 · diapo 38',
      cours: [
        { texte: 'Deuxième question : <b>que cherche-t-on à optimiser ?</b> Le profit z. Chaque kg de A rapporte 4 €, chaque kg de B 5 €.',
          faire: 'Vends une production de 100 kg de A et 200 kg de B.',
          action: { bouton: 'Vendre' },
          apres: `100 kg de A rapportent 4 × 100 = 400 €, 200 kg de B rapportent 5 × 200 = 1000 € : le profit est <b>z = 1400 €</b>.
            Pour x<sub>A</sub> kg de A et x<sub>B</sub> kg de B, le profit est <b>z = 4x<sub>A</sub> + 5x<sub>B</sub></b>.`,
          async scene(S, c) {
            pots(S, { lab: { A: '100 kg', B: '200 kg' }, col: { A: ENCRE, B: ENCRE }, niv: { A: .25, B: .5 } });
            tableau(S, { lum: 'rP' }); programme(S, []);
            const L = [['A : 4 × 100 = 400 €', ENCRE, 18, 800], ['B : 5 × 200 = 1000 €', ENCRE, 18, 800], ['z = 400 + 1000 = 1400 €', ROUGE, 22, 900]];
            if (!c.anim) { info(S, c.fait ? [['Production (100, 200) vendue :', GRIS, 15], ...L] : [['Production : 100 kg de A, 200 kg de B', GRIS, 15], ['Profit z = ?', ROUGE, 22, 900]]); return; }
            info(S, [['Production (100, 200) vendue :', GRIS, 15]]);
            for (let i = 0; i < 3; i++) {
              if (i < 2) {
                const x0 = i ? COL.B : COL.A, j = S.dessine(`<g><circle r="14" fill="#fde68a" stroke="${ORANGE_T}" stroke-width="2"/>${D.txt(0, 5, '€', `font-size="15" font-weight="900" fill="${ORANGE_T}"`)}</g>`);
                await S.tween(650, k => j.setAttribute('transform', `translate(${x0 + (515 - x0) * k} ${60 + (258 + 30 * i - 60) * k})`));
                j.remove();
              }
              await S.apparait(S.dessine(lignes(500, 264 + 30 * i, [L[i]])), 300);
            }
          },
          panneau: () => carnet({ vars: true }) },
        { texte: `Le profit est calculé à partir de x<sub>A</sub> et x<sub>B</sub> : c'est la fonction objectif.
            ${H.def('Fonction objectif (<i>objective function</i>) :', 'z = 4x<sub>A</sub> + 5x<sub>B</sub>, ce que le fabricant cherche à optimiser (diapo 38).')}`,
          faire: 'Clique sur la ligne « Profit » du tableau pour écrire l\'objectif dans le programme.',
          action: { clic: 'rP' },
          apres: 'Le fabricant cherche à <b>maximiser</b> son profit : la première ligne du programme est <b>max 4x<sub>A</sub> + 5x<sub>B</sub></b>.',
          async scene(S, c) {
            pots(S, { lab: VARS, col: VCOL, variables: true });
            tableau(S, { k: ['rP'], lum: c.fait ? 'rP' : null });
            info(S, c.fait ? [['Fonction objectif :', GRIS, 15], ['z = 4x<A> + 5x<B>', ROUGE, 22, 900], ['à maximiser : max 4x<A> + 5x<B>', GRIS, 15]]
              : [['Chaque kg de A rapporte 4 €,', GRIS, 15], ['chaque kg de B rapporte 5 €.', GRIS, 15], ['z = ? (avec x<A> et x<B>)', ROUGE, 18, 800]]);
            await programme(S, c.fait ? [0] : [], { nouv: 0, anim: c.anim });
          },
          panneau: c => carnet({ vars: true, obj: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Le fabricant prévoit une autre production : <b>150 kg de A et 100 kg de B</b>.',
      q: { p: 'Quel profit z rapporte-t-elle (en €) ?', saisie: {
        verifier: verif(1100, [[1150, 'Tu as échangé les profits : A rapporte 4 € par kg, B 5 € : z = 4 × 150 + 5 × 100.'], [600, 'Il manque le yaourt B : 5 × 100 = 500 €.'], [500, 'Il manque le yaourt A : 4 × 150 = 600 €.']], 'z = 4 × x_A + 5 × x_B, avec x_A = 150 et x_B = 100.'),
        essai: '1100', aide: 'un nombre, en €',
        ex: 'z = 4 × 150 + 5 × 100 = 600 + 500 = <b>1100 €</b>.' } },
      panneau: () => carnet({ vars: true, obj: true }),
      scene(S, r) {
        pots(S, { lab: { A: '150 kg', B: '100 kg' }, col: { A: ENCRE, B: ENCRE }, niv: { A: 150 / 400, B: 100 / 400 } });
        tableau(S, { lum: 'rP' }); programme(S, [0]);
        info(S, [['Production : 150 kg de A, 100 kg de B', GRIS, 15], ['z = 4 × 150 + 5 × 100', ROUGE, 19, 800], [r.repondu ? 'z = 600 + 500 = 1100 €' : 'z = ?', ROUGE, 22, 900]]);
      } },

    { titre: 'La contrainte des fraises', source: 'Cours 1 · diapo 38',
      cours: [
        { texte: `Troisième question : <b>quelles sont les contraintes ?</b> (<i>constraints</i>) Chaque matière première est limitée par son stock.
            Pour les fraises, x<sub>A</sub> kg de A en demandent 2x<sub>A</sub>, x<sub>B</sub> kg de B en demandent x<sub>B</sub>.`,
          faire: 'Clique sur la ligne « Fraise » du tableau.',
          action: { clic: 'rF' },
          apres: `Les fraises utilisées, 2x<sub>A</sub> + x<sub>B</sub>, ne peuvent pas dépasser le stock : <b>2x<sub>A</sub> + x<sub>B</sub> ≤ 800</b>.
            Les coefficients viennent de la ligne du tableau, le second membre est le stock.`,
          async scene(S, c) {
            pots(S, { lab: VARS, col: VCOL, variables: true });
            tableau(S, { k: ['rF'], lum: c.fait ? 'rF' : null });
            info(S, c.fait ? [['Fraises utilisées : 2x<A> + 1x<B>', BLEU, 17, 800], ['Stock de fraises : 800 kg', GRIS, 15], ['2x<A> + x<B> ≤ 800', BLEU, 22, 900]]
              : [['Une contrainte par matière première.', GRIS, 15], ['Commençons par les fraises.', GRIS, 15]]);
            await programme(S, c.fait ? [0, 1] : [0], { nouv: 1, anim: c.anim });
          },
          panneau: c => carnet({ vars: true, obj: true, cons: c.fait ? [0] : [], nouv: 0 }) },
        { texte: 'Vérifions la contrainte des fraises sur deux productions.',
          faire: 'Essaie les deux productions.',
          action: { bascule: ['(100, 200)', '(400, 100)'] },
          apres: ['Fraises : 2 × 100 + 200 = 400 ≤ 800. La contrainte est respectée : il reste des fraises.',
            'Fraises : 2 × 400 + 100 = 900 &gt; 800. La contrainte n\'est pas respectée : il manque 100 kg de fraises.'],
          async scene(S, c) {
            tableau(S, { lum: 'rF' }); programme(S, [0, 1]);
            if (c.choix == null) { pots(S, { lab: VARS, col: VCOL, variables: true }); info(S, [['Choisis une production.', GRIS, 15]]); return; }
            const [a, b] = [[100, 200], [400, 100]][c.choix];
            potsRemplis(S, a, b, { lab: { A: `${a} kg`, B: `${b} kg` }, col: { A: ENCRE, B: ENCRE } }, c.anim);
            await jauge(S, 2 * a + b, `2 × ${a} + ${b} = ${2 * a + b} kg`, c.anim);
          },
          panneau: () => carnet({ vars: true, obj: true, cons: [0] }) }],
      texte: 'Retour à la mission. Au tour du <b>lait</b>.',
      q: { p: 'Quelle est la contrainte du lait ?', o: [
        ['x<sub>A</sub> + 2x<sub>B</sub> ≤ 700', true, 'Ligne « Lait » : 1 pour A, 2 pour B. Le lait utilisé, x<sub>A</sub> + 2x<sub>B</sub>, ne dépasse pas le stock de 700 kg.'],
        ['2x<sub>A</sub> + x<sub>B</sub> ≤ 700', false, 'Ce sont les coefficients des fraises (2 et 1). Pour le lait, le tableau donne 1 pour A et 2 pour B.'],
        ['x<sub>A</sub> + 2x<sub>B</sub> ≥ 700', false, 'Le stock est une limite : on ne peut pas utiliser plus de 700 kg de lait. Le sens est « ≤ ».']] },
      panneau: r => carnet({ vars: true, obj: true, cons: r.repondu ? [0, 1] : [0], nouv: r.repondu ? 1 : -1 }),
      async scene(S, r) {
        pots(S, { lab: VARS, col: VCOL, variables: true });
        tableau(S, { lum: 'rL' });
        info(S, r.repondu ? [['Lait utilisé : x<A> + 2x<B>', ORANGE_T, 17, 800], ['Stock de lait : 700 kg', GRIS, 15], ['x<A> + 2x<B> ≤ 700', ORANGE_T, 22, 900]]
          : [['Ligne « Lait » du tableau', GRIS, 15], ['et son stock.', GRIS, 15], ['Contrainte du lait : ?', ENCRE, 18, 800]]);
        await programme(S, r.repondu ? [0, 1, 2] : [0, 1], { nouv: 2, anim: r.anim });
      } },

    { titre: 'Sucre et positivité', source: 'Cours 1 · diapo 38',
      cours: [
        { texte: 'Le sucre : 0 pour A, 1 pour B, et 300 kg en stock.',
          faire: 'Clique sur la ligne « Sucre ».',
          action: { clic: 'rS' },
          apres: `On obtient 0x<sub>A</sub> + 1x<sub>B</sub> ≤ 300. Le terme en x<sub>A</sub> vaut 0 : on ne l'écrit pas. La contrainte du sucre est <b>x<sub>B</sub> ≤ 300</b>.`,
          async scene(S, c) {
            pots(S, { lab: VARS, col: VCOL, variables: true });
            tableau(S, { k: ['rS'], lum: c.fait ? 'rS' : null });
            info(S, c.fait ? [['Sucre : 0x<A> + 1x<B> ≤ 300', VERT_T, 17, 800], ['0 × x<A> = 0 : on ne l\'écrit pas', GRIS, 15], ['x<B> ≤ 300', VERT_T, 22, 900]]
              : [['Dernière matière première :', GRIS, 15], ['le sucre.', GRIS, 15]]);
            await programme(S, c.fait ? [0, 1, 2, 3] : [0, 1, 2], { nouv: 3, anim: c.anim });
          },
          panneau: c => carnet({ vars: true, obj: true, cons: c.fait ? [0, 1, 2] : [0, 1], nouv: 2 }) },
        { texte: 'Les trois stocks suffisent-ils à décrire les productions possibles ? Prends la production « −100 kg de A, 200 kg de B ».',
          faire: 'Teste-la sur les trois contraintes.',
          action: { bouton: 'Tester (−100, 200)' },
          apres: `Les trois stocks sont respectés, mais produire −100 kg n'a pas de sens. Le cours ajoute la <b>positivité</b> :
            <b>x<sub>A</sub>, x<sub>B</sub> ≥ 0</b>.`,
          async scene(S, c) {
            potsRemplis(S, 0, 200, { lab: { A: '−100 kg', B: '200 kg' }, col: { A: ROUGE, B: ENCRE } });
            tableau(S);
            const L = [['Fraises : 2 × (−100) + 200 = 0 ≤ 800 ✓', BLEU, 16, 800], ['Lait : −100 + 2 × 200 = 300 ≤ 700 ✓', ORANGE_T, 16, 800],
              ['Sucre : 200 ≤ 300 ✓', VERT_T, 16, 800], ['Mais x<A> = −100 kg : impossible ✗', ROUGE, 17, 900]];
            if (!c.anim) {
              programme(S, c.fait ? TOUT : [0, 1, 2, 3]);
              info(S, c.fait ? L : [['Production proposée :', GRIS, 15], ['x<A> = −100 kg, x<B> = 200 kg', ENCRE, 18, 800], ['Respecte-t-elle les contraintes ?', GRIS, 15]], 32);
              return;
            }
            programme(S, [0, 1, 2, 3]);
            for (let i = 0; i < 4; i++) { await S.apparait(S.dessine(lignes(500, 234 + 32 * i, [L[i]])), 350); await S.pause(250); }
            await programme(S, TOUT, { nouv: 4, anim: true });
          },
          panneau: c => carnet({ vars: true, obj: true, cons: c.fait ? [0, 1, 2, 3] : [0, 1, 2], nouv: 3 }) }],
      texte: 'Retour à la mission. Le fabricant propose <b>200 kg de A et 260 kg de B</b>.',
      q: { p: 'Quelle contrainte n\'est pas respectée ? (tu peux cliquer sur la ligne du tableau)', o: [
        ['Les fraises', false, 'Fraises : 2 × 200 + 260 = 660 ≤ 800 : respectée.', 'rF'],
        ['Le lait', true, 'Lait : 200 + 2 × 260 = 720 &gt; 700 : il manque 20 kg de lait. Les fraises (660 ≤ 800), le sucre (260 ≤ 300) et la positivité sont respectés.', 'rL'],
        ['Le sucre', false, 'Sucre : 260 ≤ 300 : respectée.', 'rS'],
        ['La positivité', false, '200 et 260 sont positifs : respectée.']] },
      panneau: () => carnet({ vars: true, obj: true, cons: [0, 1, 2, 3] }),
      scene(S, r) {
        pots(S, { lab: { A: '200 kg', B: '260 kg' }, col: { A: ENCRE, B: ENCRE }, niv: { A: .5, B: .65 } });
        tableau(S, { k: r.repondu ? [] : ['rF', 'rL', 'rS'], lum: r.repondu ? 'rL' : null });
        programme(S, TOUT, { lum: r.repondu ? 2 : null });
        info(S, r.repondu ? [['Fraises : 400 + 260 = 660 ≤ 800 ✓', BLEU, 16, 800], ['Lait : 200 + 520 = 720 > 700 ✗', ROUGE, 17, 900], ['Sucre : 260 ≤ 300 ✓', VERT_T, 16, 800], ['Positivité ✓', GRIS, 16, 800]]
          : [['Production : x<A> = 200, x<B> = 260', GRIS, 15], ['Vérifie chaque contrainte', ENCRE, 17, 800], ['du programme.', ENCRE, 17, 800]], 32);
      } },

    { titre: 'Le programme linéaire', source: 'Cours 1 · diapo 39',
      cours: [
        { texte: `Le programme rassemble tout : la ligne <b>max</b> (l'objectif), puis les contraintes après <b>s. c.</b> (« sous contraintes »).
            Il se lit comme le tableau de l'énoncé.`,
          faire: 'Regarde une colonne, puis une ligne.',
          action: { bascule: ['La colonne de x<sub>A</sub>', 'La ligne du lait'] },
          apres: ['Les coefficients de x<sub>A</sub> (4, puis 2, 1, et 0 pour le sucre) sont ceux de la colonne A du tableau : son profit et ses proportions.',
            'La contrainte du lait reprend la ligne « Lait » : les proportions 1 et 2, et le stock 700 comme second membre.'],
          scene(S, c) {
            pots(S, { lab: VARS, col: VCOL, variables: true });
            tableau(S, { colA: c.choix === 0, lum: c.choix === 1 ? 'rL' : null });
            programme(S, TOUT, { colA: c.choix === 0, lum: c.choix === 1 ? 2 : null });
            info(S, c.choix === 0 ? [['Colonne de x<A> dans le programme :', GRIS, 15], ['4, 2, 1 et 0 (absent du sucre)', CYAN, 18, 800], ['= la colonne A du tableau', GRIS, 15]]
              : c.choix === 1 ? [['Ligne du lait dans le programme :', GRIS, 15], ['x<A> + 2x<B> ≤ 700', ORANGE_T, 21, 900], ['= la ligne « Lait » et son stock', GRIS, 15]]
              : [['Le programme se lit', GRIS, 15], ['comme le tableau de l\'énoncé.', GRIS, 15]]);
          },
          panneau: () => carnet({ vars: true, obj: true, cons: [0, 1, 2, 3] }) }],
      texte: 'Retour à la mission. Une livraison arrive : le fabricant a maintenant <b>800 kg de lait</b> au lieu de 700.',
      q: { p: 'Quelle ligne du programme change, et comment ?', colonne: true, o: [
        ['La contrainte du lait devient x<sub>A</sub> + 2x<sub>B</sub> ≤ 800', true, 'Le stock de lait est le second membre de la contrainte du lait : 700 devient 800. Les proportions 1 et 2 ne changent pas, ni le reste du programme.'],
        ['La contrainte des fraises devient 2x<sub>A</sub> + x<sub>B</sub> ≤ 800', false, 'La ligne des fraises vaut déjà 800 (le stock de fraises) et ne parle pas du lait. C\'est le second membre du lait qui change.'],
        ['Aucune : le programme ne dépend pas des stocks', false, 'Les stocks sont les seconds membres des contraintes : celui du lait passe de 700 à 800.']] },
      panneau: () => carnet({ vars: true, obj: true, cons: [0, 1, 2, 3] }),
      scene(S, r) {
        pots(S, { lab: VARS, col: VCOL, variables: true });
        tableau(S, { lum: r.repondu ? 'rL' : null });
        programme(S, TOUT, { lum: r.repondu ? 2 : null, rel: r.repondu ? { 2: '≤ 800' } : null });
        info(S, r.repondu ? [['Nouveau stock de lait : 800 kg', GRIS, 15], ['x<A> + 2x<B> ≤ 800', ORANGE_T, 22, 900], ['le reste ne change pas', GRIS, 15]]
          : [['Stock de lait : 700 → 800 kg', GRIS, 15], ['Quelle ligne change ?', ENCRE, 18, 800]]);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu as écrit le programme linéaire des yaourts, comme à la diapo 39.'
        + H.cle('pour modéliser, on répond aux trois questions du cours : les <b>variables</b> (les quantités non constantes, x<sub>A</sub> et x<sub>B</sub>), '
          + 'la <b>fonction objectif</b> (z = 4x<sub>A</sub> + 5x<sub>B</sub>, à maximiser) et les <b>contraintes</b> : une par matière première '
          + '(coefficients du tableau ≤ stock), plus la positivité x<sub>A</sub>, x<sub>B</sub> ≥ 0. Le tout forme le <b>programme linéaire</b> : max … s. c. …'),
      panneau: () => carnet({ vars: true, obj: true, cons: [0, 1, 2, 3] }),
      scene(S) {
        pots(S, { lab: VARS, col: VCOL, variables: true }); tableau(S); programme(S, TOUT);
        info(S, [['Programme linéaire des yaourts :', GRIS, 15], ['2 variables, 1 objectif (max),', ENCRE, 17, 800], ['3 contraintes de stock + positivité', ENCRE, 17, 800], ['Résolution : monde 3', GRIS, 15]]);
      } }
  ]
});
}

/* =====================================================================================================
   m2-n2 · Le transport d'acier (Cours 1, diapos 40 à 42)
   ===================================================================================================== */
{
const NA = [[132, 150], [132, 310]], NM = [[365, 88], [365, 220], [365, 352]];
const COUT = [[9, 16, 28], [14, 29, 19]], CAP = [206, 394], BES = [142, 266, 192];
const CA = [CYAN, BRUN], CBES = VERT_T;
const TOUS = [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]];
const LV = [[.3, .3, .2], [.2, .3, .3]];   // position des étiquettes de variable sur les arcs (évite les croisements)
const kA = (i, j) => `a${i + 1}${j + 1}`;
const xij = (i, j) => `x<${i + 1}${j + 1}>`;
const geo = (i, j) => { const a = NA[i], b = NM[j], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
  return { x1: a[0] + ux * 28, y1: a[1] + uy * 28, x2: b[0] - ux * 30, y2: b[1] - uy * 30 }; };
const pt = (g, s) => [g.x1 + (g.x2 - g.x1) * s, g.y1 + (g.y2 - g.y1) * s];

/* un trajet A_i → M_j : flèche, coût près de l'arrivée, étiquette (variable ou quantité) près du départ */
function arcSvg(i, j, o = {}) {
  const g = geo(i, j), col = o.pale ? '#cbd5e1' : CA[i];
  let s = o.k ? `<g data-k="${kA(i, j)}"><path class="m2-h" d="M${g.x1} ${g.y1}L${g.x2} ${g.y2}" stroke="transparent" stroke-width="18" stroke-linecap="round" fill="none"/>` : '<g>';
  s += D.fleche(g.x1, g.y1, g.x2, g.y2, { couleur: col, ep: o.fort ? 4.5 : 2.5 });
  const [cx, cy] = pt(g, .74);
  s += etq(cx, cy, String(COUT[i][j]), o.pale ? PALE : col, { taille: 13 });
  if (o.lab) { const [vx, vy] = pt(g, LV[i][j]); s += etq(vx, vy, o.lab, o.pale ? PALE : col, { taille: 13, fond: o.fort ? '#fef9c3' : '#fff' }); }
  return s + '</g>';
}
function noeudSvg(nom, x, y, o = {}) {
  const A = nom[0] === 'A';
  return `<g ${o.k ? `data-k="${o.k}"` : ''}><circle class="${o.k ? 'cadre m2-c' : ''}" cx="${x}" cy="${y}" r="26" fill="${A ? '#bfdbfe' : '#cffafe'}" stroke="${o.fort ? ENCRE : '#3b6fb6'}" stroke-width="${o.fort ? 4 : 2.5}"/>`
    + T(x, y + 6, `${nom[0]}<${nom[1]}>`, { ancre: 'middle', taille: 17, poids: 800 }) + '</g>';
}
/* le graphe de la diapo 41 ; o.arc(i, j) → options du trajet ; o.n : { A1: {k, fort}, M1: … } */
function graphe(S, o = {}) {
  let s = T(80, 32, 'Capacités', { ancre: 'middle', taille: 13, couleur: GRIS, poids: 800 }) + T(250, 32, 'Coût d\'une unité', { ancre: 'middle', taille: 13, couleur: GRIS, poids: 800 })
    + T(412, 32, 'Besoins', { ancre: 'middle', taille: 13, couleur: GRIS, poids: 800 });
  TOUS.forEach(([i, j]) => { s += arcSvg(i, j, o.arc ? o.arc(i, j) || {} : {}); });
  const n = o.n || {};
  NA.forEach(([x, y], i) => { s += noeudSvg(`A${i + 1}`, x, y, n[`A${i + 1}`]) + T(x - 34, y + 6, String(CAP[i]), { ancre: 'end', taille: 18, poids: 800, couleur: CA[i] }); });
  NM.forEach(([x, y], j) => { s += noeudSvg(`M${j + 1}`, x, y, n[`M${j + 1}`]) + T(x + 35, y + 6, String(BES[j]), { ancre: 'start', taille: 18, poids: 800, couleur: CBES }); });
  return S.dessine(`<g>${s}</g>`);
}
const nomme = (i, j) => ({ lab: xij(i, j) });

/* le programme du prof (diapo 42), rempli au fil du niveau */
const PT = [
  { lab: 't =', cells: ['9x<11>', '+16x<12>', '+28x<13>', '+14x<21>', '+29x<22>', '+19x<23>'], rel: '', coul: ROUGE },
  { lab: 's. c.', cells: ['x<11>', '+x<12>', '+x<13>', '', '', ''], rel: '≤ 206', coul: CYAN },
  { lab: '', cells: ['', '', '', 'x<21>', '+x<22>', '+x<23>'], rel: '≤ 394', coul: BRUN },
  { lab: '', cells: ['x<11>', '', '', '+x<21>', '', ''], rel: '≥ 142', coul: CBES },
  { lab: '', cells: ['', 'x<12>', '', '', '+x<22>', ''], rel: '≥ 266', coul: CBES },
  { lab: '', cells: ['', '', 'x<13>', '', '', '+x<23>'], rel: '≥ 192', coul: CBES },
  { lab: '', cells: ['x<11>,', 'x<12>,', 'x<13>,', 'x<21>,', 'x<22>,', 'x<23>'], rel: '≥ 0', coul: GRIS }];
const TOPT = { lw: 38, cw: 50, nc: 6, pas: 21, taille: 13.5, rw: 56 };
/* vus : lignes montrées ; o.t : masque des termes de t ; o.nouv : lignes qui apparaissent (animées si o.anim) ; o.lum : lignes surlignées */
function progT(S, vus, o = {}) {
  const nouv = [].concat(o.nouv ?? []), lum = [].concat(o.lum ?? []);
  const ligne = (l, i) => ({ ...l, cells: i === 0 && o.t ? l.cells.map((c, j) => o.t[j] ? c : '') : l.cells, fond: lum.includes(i) ? (l.coul === GRIS ? '#94a3b8' : l.coul) : null });
  const rows = PT.map((l, i) => vus.includes(i) && !(o.anim && nouv.includes(i)) ? ligne(l, i) : null);
  const met = x => o.dans ? S.ajoute(o.dans, x) : S.dessine(x);
  let s = progCols(480, 66, rows, TOPT);
  PT.forEach((l, i) => { if (!vus.includes(i)) s += `<path d="M524 ${66 + 21 * i - 5}H840" stroke="#dfe5f0" stroke-width="2" stroke-dasharray="4 5"/>`; });
  met(`<g>${s}</g>`);
  if (o.anim && nouv.some(i => vus.includes(i))) {
    const g = met(`<g>${progCols(480, 66, PT.map((l, i) => nouv.includes(i) && vus.includes(i) ? ligne(l, i) : null), TOPT)}</g>`);
    return S.apparait(g, 700);
  }
}
const info = (S, L, pas = 30) => S.dessine(lignes(490, 258, L, pas));

function carnet(o = {}) {
  let m = '';
  if (o.vars) m += H.champ('Variables', 'x<sub>ij</sub> : de A<sub>i</sub> vers M<sub>j</sub>', o.vars === 'new' ? 'new' : '');
  if (o.obj) m += H.champ('Objectif', 'min t = 9x<sub>11</sub> + … + 19x<sub>23</sub>', o.obj === 'new' ? 'new' : '');
  if (o.cap) m += H.champ('Capacité A<sub>1</sub>', 'x<sub>11</sub> + x<sub>12</sub> + x<sub>13</sub> ≤ 206', o.cap === 'new' ? 'new' : '');
  if (o.cap2) m += H.champ('Capacité A<sub>2</sub>', 'x<sub>21</sub> + x<sub>22</sub> + x<sub>23</sub> ≤ 394', o.cap2 === 'new' ? 'new' : '');
  if (o.bes) m += H.champ('Besoin M<sub>1</sub>', 'x<sub>11</sub> + x<sub>21</sub> ≥ 142', o.bes === 'new' ? 'new' : '');
  if (o.bes3) m += H.champ('Besoins M<sub>2</sub>, M<sub>3</sub>', 'x<sub>12</sub> + x<sub>22</sub> ≥ 266 ; x<sub>13</sub> + x<sub>23</sub> ≥ 192', o.bes3 === 'new' ? 'new' : '');
  if (o.pos) m += H.champ('Positivité', 'x<sub>ij</sub> ≥ 0', o.pos === 'new' ? 'new' : '');
  return H.env('data', 'L\'énoncé', 'diapo 40', H.champ('Capacités', 'A<sub>1</sub> 206 · A<sub>2</sub> 394') + H.champ('Besoins', 'M<sub>1</sub> 142 · M<sub>2</sub> 266 · M<sub>3</sub> 192'))
    + (m ? H.env('paquet', 'Le modèle', 'diapo 42', m) : '') + (o.vide ? H.vide(o.vide) : '');
}
const TOUT = [0, 1, 2, 3, 4, 5, 6];
const camion = q => `<rect x="-21" y="-12" width="42" height="24" rx="6" fill="#fef3c7" stroke="${ORANGE_T}" stroke-width="2.5"/>${D.txt(0, 5, q, `font-size="13" font-weight="900" fill="${ORANGE_T}"`)}`;

JEU.niveau('m2-n2', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'Le graphe du transport : deux aciéries A1 et A2 à gauche avec leurs capacités, trois chaînes de montage M1, M2, M3 à droite avec leurs besoins, six trajets avec leur coût, et le programme linéaire qui se remplit',
  astuce: 'Lis « Le cours » et fais ce qu\'il demande sur le graphe. Le programme, en haut à droite, se remplit au fil des étapes. Flèches ← → pour avancer ou reculer.',
  init(S) { S.ajoute(S.fond.objets, `<g>${cadre(470, 20, 415, 192, 'Minimiser t', { sous: 'diapo 42' })}${cadre(470, 224, 415, 180, '', { fond: FOND })}</g>`); },
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Un fabricant d'automobiles possède trois chaînes de montage <b>M<sub>1</sub>, M<sub>2</sub>, M<sub>3</sub></b>. Son acier vient de deux aciéries
        <b>A<sub>1</sub></b> et <b>A<sub>2</sub></b>. Le graphe donne le coût de transport d'une unité d'acier sur chaque trajet, les capacités de production des
        aciéries (206 et 394 unités) et les besoins des chaînes (142, 266 et 192).
        <p><b>Ta mission :</b> écrire le programme linéaire qui <b>minimise les coûts de transport</b>.</p>`,
      panneau: () => carnet({ vide: 'Le modèle se remplira au fil des étapes.' }),
      async scene(S, r) {
        const g = graphe(S); progT(S, []);
        S.dessine(`<g>${NUM.tableSVG({ x: 520, y: 240, cols: ['M<1>', 'M<2>', 'M<3>'], lignes: [['A<1>', '9', '16', '28'], ['A<2>', '14', '29', '19']], lc: 64, lh: 30, l0: 60, bSepare: false, zSepare: false, couleur: CYAN })}
          ${T(678, 368, 'Coût d\'une unité de A<i> vers M<j> (diapo 40)', { ancre: 'middle', taille: 13, couleur: GRIS, poids: 600 })}</g>`);
        if (r.anim) await S.apparait(g, 700);
      } },

    { titre: 'Une variable par trajet', source: 'Cours 1 · diapo 42',
      cours: [
        { texte: `On ne décide pas des productions, mais des <b>envois</b> : combien d'unités d'acier passent sur chaque trajet. Le prof note
            <b>x<sub>ij</sub></b> le nombre d'unités envoyées de l'aciérie A<sub>i</sub> vers la chaîne M<sub>j</sub>, pour i = 1, 2 et j = 1, 2, 3.`,
          faire: '<b>Clique sur les trois trajets qui partent de A<sub>1</sub>.</b>',
          action: { clic: ['a11', 'a12', 'a13'] },
          apres: `A<sub>1</sub> → M<sub>1</sub> porte x<sub>11</sub>, A<sub>1</sub> → M<sub>2</sub> porte x<sub>12</sub>, A<sub>1</sub> → M<sub>3</sub> porte x<sub>13</sub>.
            Le <b>1er indice</b> est l'aciérie de départ, le <b>2e</b> la chaîne d'arrivée.`,
          scene(S, c) {
            graphe(S, { arc: (i, j) => i === 0 ? { k: true, lab: c.vus.has(kA(i, j)) ? xij(i, j) : null, fort: c.vus.has(kA(i, j)) } : { pale: true } });
            progT(S, []);
            const d = c.dernier;
            info(S, d ? [[`Trajet A<1> → M<${d[2]}>`, GRIS, 15], [`x<1${d[2]}> unités d'acier`, CYAN, 20, 800], ['1er indice : départ · 2e : arrivée', GRIS, 15]]
              : [['x<ij> = unités envoyées', GRIS, 16, 800], ['de l\'aciérie A<i>', GRIS, 15], ['vers la chaîne M<j>', GRIS, 15]]);
          },
          panneau: c => carnet({ vars: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Les trajets qui partent de A<sub>2</sub> n\'ont pas encore de nom.',
      q: { p: 'Quel trajet porte la variable x<sub>21</sub> ? (tu peux cliquer sur le trajet)', o: [
        ['A<sub>2</sub> → M<sub>1</sub>', true, '1er indice 2 : départ de l\'aciérie A<sub>2</sub> ; 2e indice 1 : arrivée à la chaîne M<sub>1</sub>.', 'a21'],
        ['A<sub>1</sub> → M<sub>2</sub>', false, 'Ce trajet porte x<sub>12</sub> : les indices sont inversés. Le 1er indice est l\'aciérie de départ.', 'a12'],
        ['A<sub>2</sub> → M<sub>2</sub>', false, 'Ce trajet porte x<sub>22</sub>. Pour x<sub>21</sub>, le 2e indice 1 désigne la chaîne M<sub>1</sub>.', 'a22']] },
      panneau: () => carnet({ vars: true }),
      scene(S, r) {
        graphe(S, { arc: (i, j) => ({ k: !r.repondu, lab: i === 0 || r.repondu ? xij(i, j) : null, fort: r.repondu && i === 1 && j === 0 }) });
        progT(S, []);
        info(S, r.repondu ? [['A<2> → M<1> : x<21>', BRUN, 20, 800], ['Six trajets, six variables :', GRIS, 15], ['x<11>, x<12>, x<13>, x<21>, x<22>, x<23>', ENCRE, 16, 800]]
          : [['x<21> : départ ?', GRIS, 16, 800], ['arrivée ?', GRIS, 16, 800]]);
      } },

    { titre: 'Le coût du transport', source: 'Cours 1 · diapo 42',
      cours: [
        { texte: 'Sur le trajet A<sub>1</sub> → M<sub>1</sub>, une unité d\'acier coûte 9. Envoyer x<sub>11</sub> unités coûte donc 9x<sub>11</sub>.',
          faire: '<b>Envoie 20 unités de A<sub>1</sub> vers M<sub>1</sub>.</b>',
          action: { bouton: 'Envoyer 20 unités' },
          apres: '20 unités à 9 l\'unité : 20 × 9 = 180. Le coût d\'un trajet est <b>coût unitaire × nombre d\'unités</b>.',
          async scene(S, c) {
            graphe(S, { arc: (i, j) => i === 0 && j === 0 ? { fort: true, lab: 'x<11>' } : { pale: true, lab: xij(i, j) } });
            progT(S, []);
            const fin = [['A<1> → M<1> : 9 par unité', GRIS, 15], ['20 unités : 20 × 9 = 180', CYAN, 20, 900], ['x<11> unités : 9x<11>', CYAN, 18, 800]];
            if (!c.anim) { info(S, c.fait ? fin : [['Une unité de A<1> vers M<1> coûte 9.', GRIS, 15], ['Combien coûtent 20 unités ?', ENCRE, 17, 800]]); return; }
            info(S, [fin[0]]);
            const g0 = geo(0, 0), cam = S.dessine(`<g>${camion('20')}</g>`);
            await S.tween(1500, k => { const [x, y] = pt(g0, k); cam.setAttribute('transform', `translate(${x} ${y - 18})`); });
            cam.remove();
            await S.apparait(S.dessine(lignes(490, 288, [fin[1]])), 300);
            await S.pause(250);
            await S.apparait(S.dessine(lignes(490, 318, [fin[2]])), 300);
          },
          panneau: () => carnet({ vars: true }) },
        { texte: 'Le coût total <b>t</b> est la somme des coûts des six trajets.',
          faire: 'Clique sur les six trajets pour construire t.',
          action: { clic: TOUS.map(([i, j]) => kA(i, j)) },
          apres: `<b>t = 9x<sub>11</sub> + 16x<sub>12</sub> + 28x<sub>13</sub> + 14x<sub>21</sub> + 29x<sub>22</sub> + 19x<sub>23</sub></b>.
            L'objectif est de <b>minimiser t</b> (diapo 42).`,
          scene(S, c) {
            graphe(S, { arc: (i, j) => ({ k: true, lab: xij(i, j), fort: c.vus.has(kA(i, j)) }) });
            progT(S, c.vus.size ? [0] : [], { t: TOUS.map(([i, j]) => c.vus.has(kA(i, j))) });
            const d = c.dernier, i = d ? +d[1] - 1 : 0, j = d ? +d[2] - 1 : 0;
            info(S, c.fait ? [['Coût total : la somme des six', GRIS, 15], ['coûts unitaires × quantités', GRIS, 15], ['Objectif : minimiser t', ROUGE, 20, 900]]
              : d ? [[`Trajet A<${i + 1}> → M<${j + 1}>`, GRIS, 15], [`${COUT[i][j]} × x<${i + 1}${j + 1}> = ${COUT[i][j]}x<${i + 1}${j + 1}>`, CA[i], 20, 800], ['s\'ajoute à t', GRIS, 15]]
              : [['Clique sur chaque trajet :', GRIS, 15], ['son coût s\'ajoute à t.', GRIS, 15]]);
          },
          panneau: c => carnet({ vars: true, obj: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Un premier essai : <b>100 unités de A<sub>1</sub> vers M<sub>2</sub></b> et <b>50 unités de A<sub>2</sub> vers M<sub>3</sub></b>, rien sur les autres trajets.',
      q: { p: 'Combien coûte ce transport ?', saisie: {
        verifier: verif(2550, [[1600, 'Il manque le trajet A2 → M3 : 50 × 19.'], [950, 'Il manque le trajet A1 → M2 : 100 × 16.'], [3700, 'Tu as pris le coût de A1 → M3 (28) au lieu de A1 → M2 (16).']], 'Coût = coût unitaire × unités, sur chaque trajet utilisé, puis on additionne.'),
        essai: '2550', aide: 'un nombre',
        ex: 't = 16 × 100 + 19 × 50 = 1600 + 950 = <b>2550</b>. Les autres x<sub>ij</sub> valent 0.' } },
      panneau: () => carnet({ vars: true, obj: true }),
      scene(S, r) {
        graphe(S, { arc: (i, j) => i === 0 && j === 1 ? { fort: true, lab: '100' } : i === 1 && j === 2 ? { fort: true, lab: '50' } : { pale: true } });
        progT(S, [0]);
        info(S, [['100 unités de A<1> vers M<2>', CYAN, 16, 800], ['50 unités de A<2> vers M<3>', BRUN, 16, 800], [r.repondu ? 't = 16 × 100 + 19 × 50 = 2550' : 't = ?', ROUGE, 19, 900]]);
      } },

    { titre: 'Les capacités', source: 'Cours 1 · diapo 42',
      cours: [
        { texte: 'L\'aciérie A<sub>1</sub> produit au plus 206 unités : tout ce qui <b>part</b> de A<sub>1</sub>, sur ses trois trajets, ne peut pas dépasser 206.',
          faire: '<b>Clique sur l\'aciérie A<sub>1</sub>.</b>',
          action: { clic: 'nA1' },
          apres: 'Ce qui part de A<sub>1</sub> : x<sub>11</sub> + x<sub>12</sub> + x<sub>13</sub>. Contrainte de capacité : <b>x<sub>11</sub> + x<sub>12</sub> + x<sub>13</sub> ≤ 206</b>.',
          async scene(S, c) {
            graphe(S, { arc: (i, j) => c.fait ? (i === 0 ? { fort: true, lab: xij(i, j) } : { pale: true, lab: xij(i, j) }) : nomme(i, j), n: { A1: { k: 'nA1', fort: c.fait } } });
            info(S, c.fait ? [['Ce qui part de A<1> :', GRIS, 15], ['x<11> + x<12> + x<13>', CYAN, 20, 800], ['≤ 206 (capacité de A<1>)', CYAN, 18, 800]]
              : [['Capacité de A<1> : 206 unités', GRIS, 15], ['au plus.', GRIS, 15]]);
            await progT(S, c.fait ? [0, 1] : [0], { nouv: 1, anim: c.anim });
          },
          panneau: c => carnet({ vars: true, obj: true, cap: c.fait ? 'new' : false }) },
        { texte: 'Vérifions la capacité de A<sub>1</sub> sur deux envois.',
          faire: 'Essaie les deux envois.',
          action: { bascule: ['100, 50 et 40 unités', '100, 80 et 40 unités'] },
          apres: ['100 + 50 + 40 = 190 ≤ 206 : la capacité est respectée.', '100 + 80 + 40 = 220 &gt; 206 : A<sub>1</sub> ne peut pas envoyer autant. La contrainte n\'est pas respectée.'],
          scene(S, c) {
            const q = c.choix == null ? null : [[100, 50, 40], [100, 80, 40]][c.choix];
            graphe(S, { arc: (i, j) => i === 0 ? { fort: true, lab: q ? String(q[j]) : xij(i, j) } : { pale: true }, n: { A1: { fort: true } } });
            progT(S, [0, 1], { lum: 1 });
            if (!q) { info(S, [['Choisis un envoi.', GRIS, 15]]); return; }
            const s = q[0] + q[1] + q[2], ok = s <= 206;
            info(S, [['Ce qui part de A<1> :', GRIS, 15], [`${q.join(' + ')} = ${s}`, CYAN, 20, 800], [ok ? `${s} ≤ 206 : respectée ✓` : `${s} > 206 : non respectée ✗`, ok ? VERT_T : ROUGE, 18, 900]]);
          },
          panneau: () => carnet({ vars: true, obj: true, cap: true }) }],
      texte: 'Retour à la mission. Au tour de l\'aciérie <b>A<sub>2</sub></b>.',
      q: { p: 'Quelle est sa contrainte de capacité ?', o: [
        ['x<sub>21</sub> + x<sub>22</sub> + x<sub>23</sub> ≤ 394', true, 'Les trois trajets qui partent de A<sub>2</sub> portent x<sub>21</sub>, x<sub>22</sub> et x<sub>23</sub> ; leur total ne dépasse pas la capacité 394.'],
        ['x<sub>12</sub> + x<sub>22</sub> ≤ 394', false, 'x<sub>12</sub> et x<sub>22</sub> sont les trajets qui <b>arrivent</b> à M<sub>2</sub>. Pour la capacité de A<sub>2</sub>, on additionne ce qui <b>part</b> de A<sub>2</sub>.'],
        ['x<sub>21</sub> + x<sub>22</sub> + x<sub>23</sub> ≥ 394', false, 'Une capacité est un maximum : A<sub>2</sub> envoie au plus 394 unités. Le sens est « ≤ ».']] },
      panneau: r => carnet({ vars: true, obj: true, cap: true, cap2: r.repondu ? 'new' : false }),
      async scene(S, r) {
        graphe(S, { arc: (i, j) => r.repondu ? (i === 1 ? { fort: true, lab: xij(i, j) } : { pale: true, lab: xij(i, j) }) : nomme(i, j), n: { A2: { fort: r.repondu } } });
        info(S, r.repondu ? [['Ce qui part de A<2> :', GRIS, 15], ['x<21> + x<22> + x<23>', BRUN, 20, 800], ['≤ 394 (capacité de A<2>)', BRUN, 18, 800]]
          : [['Capacité de A<2> : 394 unités', GRIS, 15], ['Contrainte : ?', ENCRE, 18, 800]]);
        await progT(S, r.repondu ? [0, 1, 2] : [0, 1], { nouv: 2, anim: r.anim });
      } },

    { titre: 'Les besoins', source: 'Cours 1 · diapo 42',
      cours: [
        { texte: 'La chaîne M<sub>1</sub> a besoin de 142 unités : ce qui <b>arrive</b> à M<sub>1</sub> doit valoir <b>au moins</b> 142.',
          faire: '<b>Clique sur la chaîne M<sub>1</sub>.</b>',
          action: { clic: 'nM1' },
          apres: `Ce qui arrive à M<sub>1</sub> vient de A<sub>1</sub> (x<sub>11</sub>) et de A<sub>2</sub> (x<sub>21</sub>). Contrainte de besoin :
            <b>x<sub>11</sub> + x<sub>21</sub> ≥ 142</b>. Cette fois, le sens est « ≥ ».`,
          async scene(S, c) {
            graphe(S, { arc: (i, j) => c.fait ? (j === 0 ? { fort: true, lab: xij(i, j) } : { pale: true, lab: xij(i, j) }) : nomme(i, j), n: { M1: { k: 'nM1', fort: c.fait } } });
            info(S, c.fait ? [['Ce qui arrive à M<1> :', GRIS, 15], ['x<11> + x<21>', CBES, 20, 800], ['≥ 142 (besoin de M<1>)', CBES, 18, 800]]
              : [['Besoin de M<1> : 142 unités', GRIS, 15], ['au moins.', GRIS, 15]]);
            await progT(S, c.fait ? [0, 1, 2, 3] : [0, 1, 2], { nouv: 3, anim: c.anim });
          },
          panneau: c => carnet({ vars: true, obj: true, cap: true, cap2: true, bes: c.fait ? 'new' : false }) },
        { texte: 'Capacité ou besoin : on n\'additionne pas les mêmes trajets, et le sens de l\'inégalité change.',
          faire: 'Compare les deux contraintes.',
          action: { bascule: ['Capacité de A<sub>1</sub>', 'Besoin de M<sub>1</sub>'] },
          apres: ['A<sub>1</sub> ne peut pas envoyer <b>plus</b> que 206 : on additionne ce qui <b>part</b> de A<sub>1</sub>, et le sens est « ≤ ».',
            'M<sub>1</sub> doit recevoir <b>au moins</b> 142 : on additionne ce qui <b>arrive</b> à M<sub>1</sub>, et le sens est « ≥ ».'],
          scene(S, c) {
            const cap = c.choix === 0, bes = c.choix === 1;
            graphe(S, { arc: (i, j) => c.choix == null ? nomme(i, j) : (cap && i === 0) || (bes && j === 0) ? { fort: true, lab: xij(i, j) } : { pale: true, lab: xij(i, j) },
              n: { A1: { fort: cap }, M1: { fort: bes } } });
            progT(S, [0, 1, 2, 3], { lum: cap ? 1 : bes ? 3 : [] });
            info(S, cap ? [['Part de A<1> : au plus 206', CYAN, 17, 800], ['x<11> + x<12> + x<13> ≤ 206', CYAN, 19, 800]]
              : bes ? [['Arrive à M<1> : au moins 142', CBES, 17, 800], ['x<11> + x<21> ≥ 142', CBES, 19, 800]] : [['Choisis une contrainte.', GRIS, 15]]);
          },
          panneau: () => carnet({ vars: true, obj: true, cap: true, cap2: true, bes: true }) }],
      texte: 'Retour à la mission. La chaîne <b>M<sub>3</sub></b> a besoin de 192 unités.',
      q: { p: 'Quelle est sa contrainte de besoin ?', o: [
        ['x<sub>13</sub> + x<sub>23</sub> ≥ 192', true, 'Ce qui arrive à M<sub>3</sub> : x<sub>13</sub> (de A<sub>1</sub>) et x<sub>23</sub> (de A<sub>2</sub>), au moins 192. De même pour M<sub>2</sub> : x<sub>12</sub> + x<sub>22</sub> ≥ 266.'],
        ['x<sub>13</sub> + x<sub>23</sub> ≤ 192', false, 'M<sub>3</sub> doit recevoir <b>au moins</b> 192 unités : c\'est un besoin, le sens est « ≥ ».'],
        ['x<sub>31</sub> + x<sub>32</sub> ≥ 192', false, 'Le 1er indice est l\'aciérie : il n\'y a pas d\'aciérie A<sub>3</sub>. Ce qui arrive à M<sub>3</sub> porte un 2e indice 3 : x<sub>13</sub> et x<sub>23</sub>.']] },
      panneau: r => carnet({ vars: true, obj: true, cap: true, cap2: true, bes: true, bes3: r.repondu ? 'new' : false }),
      async scene(S, r) {
        graphe(S, { arc: (i, j) => r.repondu ? (j === 2 ? { fort: true, lab: xij(i, j) } : { pale: true, lab: xij(i, j) }) : nomme(i, j), n: { M3: { fort: r.repondu } } });
        info(S, r.repondu ? [['Ce qui arrive à M<3> :', GRIS, 15], ['x<13> + x<23> ≥ 192', CBES, 20, 800], ['et pour M<2> : x<12> + x<22> ≥ 266', CBES, 16, 800]]
          : [['Besoin de M<3> : 192 unités', GRIS, 15], ['Contrainte : ?', ENCRE, 18, 800]]);
        await progT(S, r.repondu ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3], { nouv: [4, 5], anim: r.anim });
      } },

    { titre: 'Le programme complet', source: 'Cours 1 · diapo 42',
      cours: [
        { texte: `Comme pour les yaourts, on ne transporte pas de quantités négatives : <b>x<sub>ij</sub> ≥ 0</b> pour les six variables (positivité).
            Relisons le programme du prof, bloc par bloc.`,
          faire: 'Relis le programme.',
          action: { bouton: 'Relire le programme' },
          apres: `Minimiser t sous les contraintes : <b>6 variables</b> (2 aciéries × 3 chaînes), <b>2 capacités</b> (≤, une par aciérie),
            <b>3 besoins</b> (≥, un par chaîne), et la positivité. Chaque colonne du programme est un trajet.`,
          async scene(S, c) {
            graphe(S, { arc: nomme });
            const BLOCS = [[[0], 'Objectif : minimiser t', ROUGE], [[1, 2], 'Capacités : une par aciérie (≤)', CYAN], [[3, 4, 5], 'Besoins : un par chaîne (≥)', CBES], [[6], 'Positivité : x<ij> ≥ 0', GRIS]];
            const fin = [['6 variables : 2 aciéries × 3 chaînes', ENCRE, 16, 800], ['2 capacités (≤) + 3 besoins (≥)', ENCRE, 16, 800], ['+ la positivité x<ij> ≥ 0', GRIS, 16, 800]];
            if (!c.anim) { progT(S, c.fait ? TOUT : [0, 1, 2, 3, 4, 5]); info(S, c.fait ? fin : [['Il manque la positivité.', GRIS, 15]]); return; }
            const g = S.dessine('<g></g>'), t = S.dessine('<g></g>');
            for (const [ls, txt, col] of BLOCS) {
              g.innerHTML = '';
              await progT(S, ls.includes(6) ? TOUT : [0, 1, 2, 3, 4, 5], { lum: ls, nouv: ls.includes(6) ? 6 : [], anim: ls.includes(6), dans: g });
              t.innerHTML = lignes(490, 258, [[txt, col, 18, 900]]);
              await S.pause(900);
            }
            g.innerHTML = ''; t.innerHTML = '';
            progT(S, TOUT, { dans: g });
            await S.apparait(S.dessine(lignes(490, 258, fin)), 400);
          },
          panneau: c => carnet({ vars: true, obj: true, cap: true, cap2: true, bes: true, bes3: true, pos: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Le fabricant ouvre une <b>3e aciérie</b> A<sub>3</sub> et une <b>4e chaîne</b> M<sub>4</sub>.',
      q: { p: 'Combien le programme aurait-il de variables, et de contraintes sans compter la positivité ? Écris variables ; contraintes.', saisie: {
        verifier: verifs([12, 7], [[[6, 5], 'Ça, c\'est le problème du prof (2 aciéries, 3 chaînes). Refais le compte avec 3 aciéries et 4 chaînes.'], [[7, 12], 'Dans l\'ordre : les variables d\'abord, puis les contraintes.'], [[12, 12], 'Une contrainte par aciérie et une par chaîne, pas une par trajet.'], [[7, 7], 'Une variable par trajet : 3 aciéries × 4 chaînes.']],
          'Une variable par trajet (aciéries × chaînes) ; une contrainte par aciérie et une par chaîne.'),
        essai: '12 ; 7', aide: 'variables ; contraintes',
        ex: '<b>12 variables</b> : un x<sub>ij</sub> par trajet, 3 × 4 = 12. <b>7 contraintes</b> : une capacité par aciérie (3) et un besoin par chaîne (4).' } },
      panneau: () => carnet({ vars: true, obj: true, cap: true, cap2: true, bes: true, bes3: true, pos: true }),
      scene(S, r) {
        graphe(S, { arc: nomme }); progT(S, TOUT);
        info(S, r.repondu ? [['3 aciéries, 4 chaînes :', GRIS, 15], ['3 × 4 = 12 variables x<ij>', ENCRE, 18, 800], ['3 capacités + 4 besoins = 7', ENCRE, 18, 800]]
          : [['Ici : 2 aciéries, 3 chaînes', GRIS, 15], ['→ 6 variables, 5 contraintes', GRIS, 15], ['Avec 3 aciéries et 4 chaînes ?', ENCRE, 18, 800]]);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu as écrit le programme du transport d\'acier, comme à la diapo 42.'
        + H.cle('pour un transport, une variable <b>x<sub>ij</sub></b> par trajet (de l\'aciérie A<sub>i</sub> vers la chaîne M<sub>j</sub>) ; '
          + 'l\'objectif <b>t</b> = somme des coûts unitaires × quantités, à <b>minimiser</b> ; une contrainte de <b>capacité</b> par aciérie '
          + '(ce qui part ≤ capacité), une de <b>besoin</b> par chaîne (ce qui arrive ≥ besoin), et x<sub>ij</sub> ≥ 0.'),
      panneau: () => carnet({ vars: true, obj: true, cap: true, cap2: true, bes: true, bes3: true, pos: true }),
      scene(S) {
        graphe(S, { arc: nomme }); progT(S, TOUT);
        info(S, [['Programme du transport :', GRIS, 15], ['min t, 6 variables', ROUGE, 18, 800], ['2 capacités (≤), 3 besoins (≥)', ENCRE, 17, 800], ['x<ij> ≥ 0', GRIS, 16, 800]]);
      } }
  ]
});
}

/* =====================================================================================================
   m2-n3 · La forme normale (Cours 1, diapos 44 à 47)
   ===================================================================================================== */
{
/* la forme normale du prof (diapo 47), colonne de gauche ; les zones à surligner */
const FN = () => `<g>${cadre(20, 20, 282, 384, '')}
  ${T(38, 50, 'La forme normale', { taille: 16, poids: 800, couleur: CYAN })}${T(38, 72, 'Cours 1 · diapo 47', { taille: 13, poids: 600, couleur: PALE })}
  ${T(40, 136, 'max', { taille: 18, poids: 800 })}${T(112, 141, 'Σ', { ancre: 'middle', taille: 30, poids: 400 })}${T(112, 106, 'n', { ancre: 'middle', taille: 13, poids: 600 })}
  ${T(112, 166, 'i = 1', { ancre: 'middle', taille: 13, poids: 600 })}${T(132, 136, 'c<i>x<i>', { taille: 19, poids: 700 })}
  ${T(38, 222, 's. c.', { taille: 16, poids: 800, couleur: GRIS })}${T(102, 227, 'Σ', { ancre: 'middle', taille: 30, poids: 400 })}${T(102, 192, 'n', { ancre: 'middle', taille: 13, poids: 600 })}
  ${T(102, 252, 'i = 1', { ancre: 'middle', taille: 13, poids: 600 })}${T(122, 222, 'a<ij>x<i>', { taille: 19, poids: 700 })}${T(186, 222, '≤ b<j>', { taille: 19, poids: 700 })}
  ${T(122, 278, '(j = 1, …, m)', { taille: 14, poids: 600, couleur: GRIS })}
  ${T(40, 326, 'x<i> ∈ ℝ', { taille: 19, poids: 800 })}${T(40, 352, '(i = 1, …, n)', { taille: 14, poids: 600, couleur: GRIS })}
  ${T(40, 388, 'un max · que des ≤ · x<i> réels', { taille: 13, poids: 700, couleur: GRIS })}</g>`;
const ZONES = { max: [32, 114, 54, 32], c: [94, 92, 96, 82], a: [86, 178, 92, 82], inf: [180, 200, 60, 32], reel: [32, 304, 92, 32] };
const surligne = (S, parts, coul = '#facc15') => S.dessine(`<g>${[].concat(parts).map(p => { const [x, y, w, h] = ZONES[p]; return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${coul}" fill-opacity=".3" stroke="${coul}" stroke-width="2"/>`; }).join('')}</g>`);
const titre = (S, t) => S.dessine(T(338, 52, t, { taille: 15, poids: 800, couleur: GRIS }));

/* le transport (diapo 42), écrit en colonnes ; TRN : sa forme normale */
const TR = [
  { lab: 'min', cells: ['9x<11>', '+16x<12>', '+28x<13>', '+14x<21>', '+29x<22>', '+19x<23>'], rel: '', coul: ENCRE },
  { lab: 's. c.', cells: ['x<11>', '+x<12>', '+x<13>', '', '', ''], rel: '≤ 206' },
  { lab: '', cells: ['', '', '', 'x<21>', '+x<22>', '+x<23>'], rel: '≤ 394' },
  { lab: '', cells: ['x<11>', '', '', '+x<21>', '', ''], rel: '≥ 142' },
  { lab: '', cells: ['', 'x<12>', '', '', '+x<22>', ''], rel: '≥ 266' },
  { lab: '', cells: ['', '', 'x<13>', '', '', '+x<23>'], rel: '≥ 192' },
  { lab: '', cells: ['x<11>,', 'x<12>,', 'x<13>,', 'x<21>,', 'x<22>,', 'x<23>'], rel: '≥ 0', coul: GRIS }];
const TRN = [
  { lab: 'max', cells: ['−9x<11>', '−16x<12>', '−28x<13>', '−14x<21>', '−29x<22>', '−19x<23>'], rel: '', coul: ROUGE, labCoul: ROUGE, fond: ROUGE },
  TR[1], TR[2],
  { lab: '', cells: ['−x<11>', '', '', '−x<21>', '', ''], rel: '≤ −142', coul: VIOLET, fond: VIOLET },
  { lab: '', cells: ['', '−x<12>', '', '', '−x<22>', ''], rel: '≤ −266', coul: VIOLET, fond: VIOLET },
  { lab: '', cells: ['', '', '−x<13>', '', '', '−x<23>'], rel: '≤ −192', coul: VIOLET, fond: VIOLET },
  TR[6]];
const WOPT = { lw: 46, cw: 54, nc: 6, pas: 24, taille: 14, rw: 70 };
const transport = (S, rows) => S.dessine(`<g>${progCols(338, 90, rows, WOPT)}</g>`);
const aChanger = TR.map((l, i) => ({ ...l, labCoul: i === 0 ? ROUGE : l.labCoul, relCoul: i >= 3 && i <= 5 ? ROUGE : l.relCoul }));

/* cartes à trier (linéarité) */
const CARTES = [
  { k: 'e1', t: '4x<A> + 5x<B>', lin: true },
  { k: 'e2', t: 'x<1>x<1> + x<2>x<2> + … + x<n>x<n>', lin: false },
  { k: 'e3', t: '9x<11> + 16x<12> + … + 19x<23>', lin: true },
  { k: 'e4', t: 'x<A> + 2x<B> ≤ 700', lin: true }];
const GRILLE = i => [345 + (i % 2) * 264, 64 + Math.floor(i / 2) * 50];
const CASE = (lin, n) => [lin ? 345 : 609, 206 + n * 50];
const carte = (c, x, y, o = {}) => `<g ${o.k ? `data-k="${c.k}"` : ''} transform="translate(${x} ${y})"><rect class="${o.k ? 'cadre m2-c' : ''}" width="244" height="40" rx="10" fill="#fff" stroke="${o.coul || '#c9d3e6'}" stroke-width="2.5"/>${T(122, 26, c.t, { ancre: 'middle', taille: 15, poids: 700, couleur: o.coul && o.coul !== '#c9d3e6' ? o.coul : ENCRE })}</g>`;
const bacs = () => `<g><rect x="338" y="168" width="258" height="228" rx="14" fill="#f0fdf4" stroke="${VERT}" stroke-width="2" stroke-dasharray="6 5"/>${T(467, 192, 'Linéaire', { ancre: 'middle', taille: 15, poids: 800, couleur: VERT_T })}
  <rect x="602" y="168" width="258" height="228" rx="14" fill="#fef2f2" stroke="${ROUGE}" stroke-width="2" stroke-dasharray="6 5"/>${T(731, 192, 'Non linéaire', { ancre: 'middle', taille: 15, poids: 800, couleur: ROUGE })}</g>`;
/* trie : cartes déjà triées (ordre de tri) dans les bacs, les autres dans la grille ; anim : la dernière glisse */
async function trier(S, tries, o = {}) {
  S.dessine(bacs());
  let nl = 0, nn = 0; const pos = {};
  tries.forEach(k => { const c = CARTES.find(x => x.k === k); pos[k] = CASE(c.lin, c.lin ? nl++ : nn++); });
  if (nl) S.dessine(T(467, 386, 'coefficients constants', { ancre: 'middle', taille: 13, poids: 700, couleur: VERT_T }));
  if (nn) S.dessine(T(731, 386, 'x<i> × x<i> : variable × variable', { ancre: 'middle', taille: 13, poids: 700, couleur: ROUGE }));
  let g = null, de = null, a = null;
  CARTES.forEach((c, i) => {
    if (!tries.includes(c.k)) { if (!o.cacheGrille) S.dessine(carte(c, ...GRILLE(i), { k: true })); return; }
    const el = S.dessine(carte(c, ...pos[c.k], { coul: c.lin ? VERT_T : ROUGE }));
    if (o.anim && c.k === o.dernier) { g = el; de = GRILLE(i); a = pos[c.k]; }
  });
  if (g) await S.tween(600, k => g.setAttribute('transform', `translate(${de[0] + (a[0] - de[0]) * k} ${de[1] + (a[1] - de[1]) * k})`));
}
/* droite numérique */
const QCARTES = [{ k: 'q1', t: 'x<A> × x<B> ≤ 20 000' }, { k: 'q2', t: '3x<A> − x<B> ≤ 0' }, { k: 'q3', t: 'x<A> ≤ 250' }];

function carnet(o = {}) {
  const pl = (o.lin ? H.champ('Linéarité', 'c<sub>i</sub>, a<sub>ij</sub> constants', o.lin === 'new' ? 'new' : '') : '')
    + (o.cont ? H.champ('Continuité', 'x<sub>i</sub> ∈ ℝ', o.cont === 'new' ? 'new' : '') : '')
    + (o.lin ? H.champ('Non linéaires', 'Σ x<sub>i</sub>x<sub>i</sub>' + (o.cont ? ' ; x<sub>i</sub> ∈ ℕ ; « ou »' : ''), o.lin === 'new' || o.cont === 'new' ? 'new' : '') : '');
  const rg = (o.ge ? H.champ('≥ → ≤', '× (−1) : ≥ b devient ≤ −b', o.ge === 'new' ? 'new' : '') : '')
    + (o.eq ? H.champ('= → ≤ et ≥', '= b : ≤ b et ≥ b', o.eq === 'new' ? 'new' : '') : '')
    + (o.mm ? H.champ('min → max', 'min Σ c<sub>i</sub>x<sub>i</sub> ≡ max Σ −c<sub>i</sub>x<sub>i</sub>', o.mm === 'new' ? 'new' : '') : '');
  return H.env('data', 'La forme normale', 'diapo 47', H.champ('Objectif', 'max Σ c<sub>i</sub>x<sub>i</sub>') + H.champ('Contraintes', 'Σ a<sub>ij</sub>x<sub>i</sub> ≤ b<sub>j</sub>') + H.champ('Variables', 'x<sub>i</sub> ∈ ℝ'))
    + (pl ? H.env('paquet', 'Programme linéaire ?', 'diapos 45-46', pl) : '')
    + (rg ? H.env('trame', 'Réécrire', 'diapo 44', rg) : '') + (o.extra || '') + (o.vide ? H.vide(o.vide) : '');
}
const PLANS = H.table(['Plan', 'Envois (les autres x<sub>ij</sub> = 0)', 't'], [
  ['1', 'x<sub>11</sub> 142 · x<sub>12</sub> 64<br>x<sub>22</sub> 202 · x<sub>23</sub> 192', '11808'],
  ['2', 'x<sub>11</sub> 142 · x<sub>13</sub> 64<br>x<sub>22</sub> 266 · x<sub>23</sub> 128', '13216']]);
const PLAN_T = [11808, 13216];
const TERMES = [['t11', 9, '11'], ['t12', 16, '12'], ['t13', 28, '13'], ['t21', 14, '21'], ['t22', 29, '22'], ['t23', 19, '23']];
/* objectif terme à terme : ligne min t, ligne max −t ; faits : termes déjà changés de signe */
function objectifs(S, faits, o = {}) {
  let s = T(338, 112, 'min t =', { taille: 16, poids: 800, couleur: ENCRE }) + T(338, 192, 'max −t =', { taille: 16, poids: 800, couleur: VIOLET });
  TERMES.forEach(([k, c, ij], j) => {
    const x = 424 + j * 74, f = faits.includes(k), clic = (o.k || []).includes(k);
    s += `<g ${clic ? `data-k="${k}"` : ''}><rect class="${clic ? 'cadre m2-c' : ''}" x="${x}" y="${90}" width="68" height="32" rx="8" fill="#fff" stroke="${f ? VIOLET : '#c9d3e6'}" stroke-width="2"/>${T(x + 34, 112, `${c}x<${ij}>`, { ancre: 'middle', taille: 15, mono: true })}</g>`;
    s += `<rect x="${x}" y="170" width="68" height="32" rx="8" fill="${f ? '#f5f3ff' : '#fff'}" stroke="${f ? VIOLET : '#e3e8f2'}" stroke-width="2" ${f ? '' : 'stroke-dasharray="5 4"'}/>`
      + T(x + 34, 192, f ? `−${c}x<${ij}>` : '?', { ancre: 'middle', taille: 15, mono: true, couleur: f ? VIOLET : PALE });
    if (f) s += D.fleche(x + 34, 126, x + 34, 164, { couleur: VIOLET, ep: 2 });
  });
  return S.dessine(`<g>${s}</g>`);
}
/* barres t et −t des deux plans */
function barres(S, choix, vus) {
  const y0 = 222, k = 120 / 13216, X = [430, 580];
  let s = `<path d="M400 ${y0}H690" stroke="${GRIS}" stroke-width="2"/>` + T(392, y0 - 50, 't', { ancre: 'end', taille: 18, poids: 900, couleur: ROUGE }) + T(392, y0 + 62, '−t', { ancre: 'end', taille: 18, poids: 900, couleur: VIOLET });
  PLAN_T.forEach((t, p) => {
    const h = t * k, x = X[p], gagne = p === 0;
    s += `<rect x="${x}" y="${y0 - h}" width="70" height="${h}" rx="4" fill="${ROUGE}" fill-opacity="${choix === 0 ? .75 : .18}" ${choix === 0 && gagne ? `stroke="${ENCRE}" stroke-width="3"` : ''}/>`
      + `<rect x="${x}" y="${y0}" width="70" height="${h}" rx="4" fill="${VIOLET}" fill-opacity="${choix === 1 ? .75 : .18}" ${choix === 1 && gagne ? `stroke="${ENCRE}" stroke-width="3"` : ''}/>`
      + T(x + 35, y0 - h - 8, String(t), { ancre: 'middle', taille: 14, mono: true, couleur: ROUGE }) + T(x + 35, y0 + h + 20, `−${t}`, { ancre: 'middle', taille: 14, mono: true, couleur: VIOLET })
      + etq(x + 35, y0, `Plan ${p + 1}`, ENCRE, { taille: 13 });
  });
  if (vus.has(0)) s += lignes(712, 110, [['min t :', ROUGE, 16, 900], ['le plus petit t', GRIS, 15], ['→ plan 1', ENCRE, 17, 900]], 26);
  if (vus.has(1)) s += lignes(712, 270, [['max −t :', VIOLET, 16, 900], ['le plus grand −t', GRIS, 15], ['→ plan 1 aussi', ENCRE, 17, 900]], 26);
  return S.dessine(`<g>${s}</g>`);
}

JEU.niveau('m2-n3', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'À gauche, la forme normale du prof : max somme des c_i x_i, sous les contraintes somme des a_ij x_i ≤ b_j, x_i réels. À droite, l\'atelier où l\'on réécrit les programmes',
  astuce: 'La forme normale reste à gauche : chaque étape en explique une partie (en jaune). L\'atelier, à droite, change à chaque étape. Flèches ← → pour avancer ou reculer.',
  init(S) { S.ajoute(S.fond.objets, `<g>${FN()}${cadre(318, 20, 562, 384, '', { fond: FOND })}</g>`); },
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Les yaourts cherchaient un <b>max</b> avec des contraintes <b>≤</b> ; le transport cherche un <b>min</b> avec des besoins <b>≥</b>.
        Le prof annonce que <b>tout programme linéaire peut s'écrire sous forme normale</b> (à gauche, diapo 47) : un <b>max</b>, des contraintes
        toutes en <b>≤</b>, des variables <b>réelles</b>.
        <p><b>Ta mission :</b> savoir reconnaître un programme linéaire, puis réécrire le transport sous forme normale.</p>`,
      panneau: () => carnet({ vide: 'Les règles du prof s\'ajouteront au fil des étapes.' }),
      async scene(S, r) {
        const h = surligne(S, ['max', 'inf', 'reel']);
        titre(S, 'Le transport (diapo 42)');
        transport(S, aChanger);
        S.dessine(lignes(338, 296, [['Le transport : un min, et des ≥', ROUGE, 17, 800], ['La forme normale : un max, et que des ≤', VERT_T, 17, 800], ['→ il faudra le réécrire.', GRIS, 15]], 32));
        if (r.anim) await S.apparait(h, 700);
      } },

    { titre: 'Linéarité', source: 'Cours 1 · diapos 45 et 46',
      cours: [
        { texte: `Dans la forme normale, l'objectif et les contraintes sont des <b>sommes</b> : chaque variable x<sub>i</sub> est multipliée par un nombre fixé.
            ${H.def('Linéarité (<i>linearity</i>) :', 'objectif et contraintes sont des fonctions linéaires des variables de décision ; les coefficients c<sub>i</sub> et a<sub>ij</sub> sont constants (diapo 45).')}`,
          faire: 'Clique sur les quatre expressions pour les trier.',
          action: { clic: CARTES.map(c => c.k) },
          apres: `Une seule n'est pas linéaire : x<sub>1</sub>x<sub>1</sub> + … + x<sub>n</sub>x<sub>n</sub>, l'objectif d'un contre-exemple du prof (min Σ x<sub>i</sub>x<sub>i</sub>, diapo 46).
            Chaque x<sub>i</sub> y est multiplié par x<sub>i</sub>, une <b>variable</b>, et non par une constante.`,
          async scene(S, c) {
            surligne(S, ['c', 'a']);
            titre(S, 'Trie ces expressions');
            await trier(S, [...c.vus], { anim: c.anim, dernier: c.dernier });
          },
          panneau: c => carnet({ lin: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Un collègue propose d\'ajouter une de ces contraintes au problème des yaourts.',
      q: { p: 'Laquelle rendrait le programme non linéaire ? (tu peux cliquer sur la carte)', o: [
        ['x<sub>A</sub> × x<sub>B</sub> ≤ 20 000', true, 'x<sub>A</sub> est multiplié par x<sub>B</sub>, une variable : ce n\'est pas un coefficient constant. Comme Σ x<sub>i</sub>x<sub>i</sub> chez le prof, ce n\'est pas linéaire.', 'q1'],
        ['3x<sub>A</sub> − x<sub>B</sub> ≤ 0', false, 'Les coefficients 3 et −1 sont des constantes : c\'est une contrainte linéaire (un coefficient peut être négatif).', 'q2'],
        ['x<sub>A</sub> ≤ 250', false, 'C\'est 1 × x<sub>A</sub> ≤ 250 : coefficient constant, contrainte linéaire.', 'q3']] },
      panneau: r => carnet({ lin: true }),
      scene(S, r) {
        surligne(S, ['c', 'a']);
        titre(S, r.repondu ? 'x<A> × x<B> : variable × variable' : 'Trois contraintes proposées');
        S.dessine(bacs());
        CARTES.forEach((c, i) => { const n = CARTES.slice(0, i).filter(x => x.lin === c.lin).length; S.dessine(carte(c, ...CASE(c.lin, n), { coul: c.lin ? VERT_T : ROUGE })); });
        S.dessine(T(467, 386, 'coefficients constants', { ancre: 'middle', taille: 13, poids: 700, couleur: VERT_T }));
        QCARTES.forEach((q, i) => {
          const x = 338 + i * 176, mauvais = r.repondu && q.k === 'q1';
          S.dessine(`<g ${r.repondu ? '' : `data-k="${q.k}"`}><rect class="cadre m2-c" x="${x}" y="${66}" width="170" height="40" rx="10" fill="#fff" stroke="${mauvais ? ROUGE : r.repondu ? VERT_T : '#c9d3e6'}" stroke-width="2.5"/>${T(x + 85, 92, q.t, { ancre: 'middle', taille: 14, poids: 700, couleur: mauvais ? ROUGE : ENCRE })}</g>`);
        });
      } },

    { titre: 'Continuité', source: 'Cours 1 · diapos 45 et 46',
      cours: [
        { texte: `Dans la forme normale, <b>x<sub>i</sub> ∈ ℝ</b> : chaque variable peut prendre n'importe quelle valeur réelle.
            ${H.def('Continuité (<i>continuity</i>) :', 'les variables peuvent prendre n\'importe quelle valeur réelle respectant les contraintes linéaires (diapo 45).')}`,
          faire: 'Compare les deux cas du prof.',
          action: { bascule: ['x<sub>i</sub> ∈ ℝ', 'x<sub>i</sub> ∈ ℕ'] },
          apres: ['Toutes les valeurs sont permises, même 2,5 : la droite est pleine. C\'est la continuité.',
            'Seuls les entiers 0, 1, 2, 3… sont permis : 2,5 est interdit. Le prof range ce programme parmi les <b>non linéaires</b> (diapo 46).'],
          scene(S, c) {
            surligne(S, 'reel');
            const X = v => 400 + v * 86, N = c.choix === 1;
            titre(S, c.choix == null ? 'Les valeurs permises pour x<i>' : N ? 'x<i> ∈ ℕ (diapo 46)' : 'x<i> ∈ ℝ (diapos 45 et 47)');
            let s = `<path d="M${X(0) - 10} 160H${X(5) + 10}" stroke="${PALE}" stroke-width="2"/>`;
            for (let v = 0; v <= 5; v++) s += `<path d="M${X(v)} 152V168" stroke="${GRIS}" stroke-width="2"/>` + T(X(v), 192, String(v), { ancre: 'middle', taille: 14, couleur: GRIS });
            if (c.choix === 0) s += `<path d="M${X(0)} 160H${X(5)}" stroke="${VERT}" stroke-width="9" stroke-linecap="round" opacity=".8"/><circle cx="${X(2.5)}" cy="160" r="9" fill="#fff" stroke="${VERT_T}" stroke-width="3"/>`
              + T(X(2.5), 130, '2,5 ✓', { ancre: 'middle', taille: 16, poids: 900, couleur: VERT_T });
            if (N) { for (let v = 0; v <= 5; v++) s += `<circle cx="${X(v)}" cy="160" r="8" fill="${VERT}"/>`; s += T(X(2.5), 168, '✗', { ancre: 'middle', taille: 26, poids: 900, couleur: ROUGE }) + T(X(2.5), 130, '2,5 interdit', { ancre: 'middle', taille: 16, poids: 900, couleur: ROUGE }); }
            S.dessine(`<g>${s}</g>`);
            S.dessine(lignes(338, 256, c.choix == null ? [['Choisis un cas.', GRIS, 15]] : N ? [['x<i> ∈ ℕ : seulement 0, 1, 2, 3…', ROUGE, 17, 800], ['pas de continuité', ROUGE, 16, 800], ['→ rangé parmi les non linéaires (diapo 46)', GRIS, 15]]
              : [['x<i> ∈ ℝ : toutes les valeurs réelles', VERT_T, 17, 800], ['continuité ✓', VERT_T, 16, 800]], 32));
          },
          panneau: c => carnet({ lin: true, cont: c.fait ? 'new' : false }) },
        { texte: `Autre contre-exemple du prof (diapo 46) : la contrainte « x<sub>1</sub> = x<sub>2</sub> <b>ou</b> x<sub>1</sub> = x<sub>3</sub> ».
            Dans un programme linéaire, toutes les contraintes doivent être respectées <b>en même temps</b>.`,
          faire: 'Teste les deux points.',
          action: { bascule: ['(x<sub>1</sub>, x<sub>2</sub>, x<sub>3</sub>) = (4, 4, 7)', '(4, 7, 4)'] },
          apres: ['x<sub>1</sub> = x<sub>2</sub> est vraie, x<sub>1</sub> = x<sub>3</sub> est fausse : le « ou » accepte ce point, une liste de contraintes le refuserait.',
            'Cette fois, c\'est x<sub>1</sub> = x<sub>3</sub> qui est vraie : le « ou » accepte aussi ce point. Avec « ou », une seule des deux suffit : ce n\'est pas une liste de contraintes toutes vraies. Le prof range ce programme parmi les non linéaires.'],
          scene(S, c) {
            surligne(S, 'a');
            titre(S, 'x<1> = x<2> ou x<1> = x<3> (diapo 46)');
            if (c.choix == null) { S.dessine(lignes(338, 110, [['Choisis un point.', GRIS, 15]])); return; }
            const p = [[4, 4, 7], [4, 7, 4]][c.choix], e2 = p[0] === p[1], e3 = p[0] === p[2];
            S.dessine(lignes(338, 104, [[`(x<1>, x<2>, x<3>) = (${p.join(', ')})`, ENCRE, 20, 800], [`x<1> = x<2> : ${p[0]} = ${p[1]} ${e2 ? '✓' : '✗'}`, e2 ? VERT_T : ROUGE, 17, 800], [`x<1> = x<3> : ${p[0]} = ${p[2]} ${e3 ? '✓' : '✗'}`, e3 ? VERT_T : ROUGE, 17, 800]], 40));
            S.dessine(lignes(338, 262, [['« ou » : une des deux suffit → accepté ✓', VERT_T, 17, 800], ['Liste de contraintes (toutes vraies) → refusé ✗', ROUGE, 17, 800]], 36));
          },
          panneau: () => carnet({ lin: true, cont: true }) }],
      texte: 'Retour à la mission. On exige que chaque envoi du transport soit un nombre entier d\'unités : <b>x<sub>ij</sub> ∈ ℕ</b>.',
      q: { p: 'Est-ce encore un programme linéaire ?', colonne: true, o: [
        ['Non : les variables ne peuvent plus prendre toutes les valeurs réelles', true, 'La continuité demande x<sub>ij</sub> ∈ ℝ. Avec x<sub>ij</sub> ∈ ℕ, on retrouve un contre-exemple du prof (diapo 46).'],
        ['Oui : l\'objectif et les contraintes restent des sommes à coefficients constants', false, 'C\'est vrai, la linéarité est respectée. Mais il faut aussi la continuité : x<sub>ij</sub> ∈ ℕ interdit 2,5 unités, comme le contre-exemple x<sub>i</sub> ∈ ℕ du prof.'],
        ['Oui, tant que les coûts restent les mêmes', false, 'Les coûts n\'y changent rien : c\'est l\'ensemble des valeurs permises pour x<sub>ij</sub> qui compte. Avec ℕ, la continuité est perdue.']] },
      panneau: () => carnet({ lin: true, cont: true }),
      scene(S, r) {
        surligne(S, 'reel');
        titre(S, 'Le transport, en nombres entiers');
        transport(S, TR.map((l, i) => i === 6 ? { ...l, rel: '∈ ℕ', relCoul: ROUGE, fond: ROUGE } : l));
        S.dessine(lignes(338, 300, r.repondu ? [['x<ij> ∈ ℕ : la continuité est perdue', ROUGE, 17, 800], ['→ ce n\'est plus un programme linéaire', ROUGE, 16, 800]] : [['x<ij> ∈ ℕ au lieu de x<ij> ≥ 0 réels', GRIS, 16, 800]], 32));
      } },

    { titre: '≥ devient ≤', source: 'Cours 1 · diapo 44',
      cours: [
        { texte: `La forme normale n'a que des contraintes <b>≤</b>. Règle du prof : on multiplie les deux membres par −1, ce qui <b>inverse</b> le sens de l'inégalité.
            ${NUM.f('Σ a<sub>i</sub>x<sub>i</sub> ≥ b &nbsp;≡&nbsp; Σ −a<sub>i</sub>x<sub>i</sub> ≤ −b')}`,
          faire: '<b>Applique la règle au besoin de M<sub>1</sub> : x<sub>11</sub> + x<sub>21</sub> ≥ 142.</b>',
          action: { bouton: 'Multiplier par −1' },
          apres: 'On obtient <b>−x<sub>11</sub> − x<sub>21</sub> ≤ −142</b> : chaque coefficient change de signe, le second membre aussi, et ≥ devient ≤.',
          async scene(S, c) {
            surligne(S, 'inf');
            titre(S, 'Le besoin de M<1> (transport)');
            S.dessine(T(599, 112, 'x<11> + x<21> ≥ 142', { ancre: 'middle', taille: 26, poids: 800, mono: true }));
            const fleche = `<g>${D.fleche(599, 128, 599, 172, { couleur: VIOLET, ep: 3 })}${T(614, 156, '× (−1)', { taille: 16, poids: 800, couleur: VIOLET })}</g>`;
            const res = T(599, 210, '−x<11> − x<21> ≤ −142', { ancre: 'middle', taille: 26, poids: 800, mono: true, couleur: VIOLET });
            const note = lignes(338, 270, [['Coefficients : 1 → −1 ; second membre : 142 → −142', GRIS, 15], ['et le sens s\'inverse : ≥ devient ≤', GRIS, 15]], 28);
            if (!c.anim) { if (c.fait) S.dessine(fleche + res + note); else S.dessine(T(599, 210, '?', { ancre: 'middle', taille: 26, poids: 800, couleur: PALE })); return; }
            await S.apparait(S.dessine(fleche), 450);
            await S.apparait(S.dessine(res), 600);
            await S.apparait(S.dessine(note), 400);
          },
          panneau: c => carnet({ lin: true, cont: true, ge: c.fait ? 'new' : false }) },
        { texte: 'Les deux écritures acceptent exactement les mêmes envois.',
          faire: '<b>Teste deux envois vers M<sub>1</sub>.</b>',
          action: { bascule: ['x<sub>11</sub> = 100, x<sub>21</sub> = 50', 'x<sub>11</sub> = 100, x<sub>21</sub> = 20'] },
          apres: ['150 ≥ 142 : vrai ; −150 ≤ −142 : vrai aussi.', '120 ≥ 142 : faux ; −120 ≤ −142 : faux aussi. Les deux contraintes disent la même chose.'],
          scene(S, c) {
            surligne(S, 'inf');
            titre(S, 'Deux écritures, mêmes envois ?');
            S.dessine(lignes(338, 100, [['x<11> + x<21> ≥ 142', ENCRE, 20, 800], ['−x<11> − x<21> ≤ −142', VIOLET, 20, 800]], 36));
            if (c.choix == null) { S.dessine(lignes(338, 230, [['Choisis un envoi.', GRIS, 15]])); return; }
            const [a, b] = [[100, 50], [100, 20]][c.choix], s = a + b, ok = s >= 142;
            S.dessine(lignes(338, 214, [[`x<11> = ${a}, x<21> = ${b}`, GRIS, 16, 800], [`${a} + ${b} = ${s} ≥ 142 : ${ok ? 'vrai ✓' : 'faux ✗'}`, ok ? VERT_T : ROUGE, 18, 800],
              [`−${a} − ${b} = −${s} ≤ −142 : ${ok ? 'vrai ✓' : 'faux ✗'}`, ok ? VERT_T : ROUGE, 18, 800], ['même réponse pour les deux écritures', GRIS, 15]], 34));
          },
          panneau: () => carnet({ lin: true, cont: true, ge: true }) }],
      texte: 'Retour à la mission. Le besoin de M<sub>2</sub> : <b>x<sub>12</sub> + x<sub>22</sub> ≥ 266</b>.',
      q: { p: 'Que devient-il sous forme normale ?', o: [
        ['−x<sub>12</sub> − x<sub>22</sub> ≤ −266', true, '× (−1) : les coefficients 1 et 1 deviennent −1 et −1, 266 devient −266, et ≥ devient ≤.'],
        ['−x<sub>12</sub> − x<sub>22</sub> ≤ 266', false, 'Le second membre change de signe lui aussi : −266. Avec 266, l\'envoi x<sub>12</sub> = x<sub>22</sub> = 0 serait accepté, alors que 0 ≥ 266 est faux.'],
        ['x<sub>12</sub> + x<sub>22</sub> ≤ −266', false, 'On multiplie les <b>deux</b> membres par −1 : les coefficients deviennent −1, pas seulement le second membre.']] },
      panneau: () => carnet({ lin: true, cont: true, ge: true }),
      scene(S, r) {
        surligne(S, 'inf');
        titre(S, 'Le besoin de M<2> (transport)');
        S.dessine(`<g>${T(599, 112, 'x<12> + x<22> ≥ 266', { ancre: 'middle', taille: 26, poids: 800, mono: true })}${D.fleche(599, 128, 599, 172, { couleur: VIOLET, ep: 3 })}${T(614, 156, '× (−1)', { taille: 16, poids: 800, couleur: VIOLET })}
          ${r.repondu ? T(599, 210, '−x<12> − x<22> ≤ −266', { ancre: 'middle', taille: 26, poids: 800, mono: true, couleur: VIOLET }) : T(599, 210, '?', { ancre: 'middle', taille: 26, poids: 800, couleur: PALE })}</g>`);
      } },

    { titre: '= devient deux inégalités', source: 'Cours 1 · diapo 44',
      cours: [
        { texte: `Une égalité, c'est deux inégalités à la fois (règle du prof) :
            <div class="formule num-sys"><span>Σ a<sub>i</sub>x<sub>i</sub> = b ≡</span><span class="num-acc">{</span><span class="num-sys-l"><span>Σ a<sub>i</sub>x<sub>i</sub> ≤ b</span><span>Σ a<sub>i</sub>x<sub>i</sub> ≥ b</span></span></div>
            Exemple : x<sub>1</sub> + x<sub>2</sub> = 10.`,
          faire: '<b>Essaie trois valeurs de la somme x<sub>1</sub> + x<sub>2</sub>.</b>',
          action: { bascule: ['x<sub>1</sub> + x<sub>2</sub> = 8', '= 10', '= 12'] },
          apres: ['8 ≤ 10 : vrai ; 8 ≥ 10 : faux. L\'égalité est fausse, et l\'une des deux inégalités aussi.', '10 ≤ 10 et 10 ≥ 10 : les deux sont vraies, comme l\'égalité.',
            '12 ≥ 10 : vrai ; 12 ≤ 10 : faux. Il faut les <b>deux</b> inégalités pour retrouver l\'égalité.'],
          scene(S, c) {
            surligne(S, 'inf');
            titre(S, 'Une égalité = deux inégalités (diapo 44)');
            const X = v => 400 + (v - 6) * 55;
            let s = `<rect x="${X(6)}" y="138" width="${X(10) - X(6)}" height="12" rx="4" fill="${BLEU}" fill-opacity=".4"/><rect x="${X(10)}" y="170" width="${X(14) - X(10)}" height="12" rx="4" fill="${ORANGE}" fill-opacity=".55"/>`
              + `<path d="M${X(6) - 10} 160H${X(14) + 10}" stroke="${GRIS}" stroke-width="2"/>`
              + T(X(6), 124, 'x<1> + x<2> ≤ 10', { taille: 15, poids: 800, couleur: BLEU }) + T(X(14), 124, 'x<1> + x<2> ≥ 10', { ancre: 'end', taille: 15, poids: 800, couleur: ORANGE_T });
            for (let v = 6; v <= 14; v++) s += `<path d="M${X(v)} 154V166" stroke="${GRIS}" stroke-width="2"/>` + T(X(v), 208, String(v), { ancre: 'middle', taille: 14, couleur: v === 10 ? ENCRE : GRIS, poids: v === 10 ? 900 : 600 });
            if (c.choix != null) {
              const v = [8, 10, 12][c.choix], a = v <= 10, b = v >= 10;
              s += `<path d="M${X(v)} 132V190" stroke="${ENCRE}" stroke-width="2" stroke-dasharray="4 4"/><circle cx="${X(v)}" cy="160" r="8" fill="${ENCRE}"/>` + T(X(v), 236, `x<1> + x<2> = ${v}`, { ancre: 'middle', taille: 15, poids: 800 });
              s += lignes(338, 286, [[`${v} ≤ 10 : ${a ? 'vrai ✓' : 'faux ✗'}`, BLEU, 17, 800], [`${v} ≥ 10 : ${b ? 'vrai ✓' : 'faux ✗'}`, ORANGE_T, 17, 800], [`${v} = 10 : ${a && b ? 'vrai ✓' : 'faux ✗'}`, a && b ? VERT_T : ROUGE, 17, 900]], 32);
            }
            S.dessine(`<g>${s}</g>`);
          },
          panneau: c => carnet({ lin: true, cont: true, ge: true, eq: c.fait ? 'new' : false }) },
        { texte: 'La forme normale n\'a que des ≤ : le « ≥ » obtenu se réécrit avec la règle de l\'étape précédente.',
          faire: '<b>Mets x<sub>1</sub> + x<sub>2</sub> = 10 sous forme normale.</b>',
          action: { bouton: 'Tout mettre en ≤' },
          apres: '<b>x<sub>1</sub> + x<sub>2</sub> = 10</b> devient deux contraintes ≤ : <b>x<sub>1</sub> + x<sub>2</sub> ≤ 10</b> et <b>−x<sub>1</sub> − x<sub>2</sub> ≤ −10</b>.',
          async scene(S, c) {
            surligne(S, 'inf');
            titre(S, 'x<1> + x<2> = 10 en forme normale');
            S.dessine(T(599, 96, 'x<1> + x<2> = 10', { ancre: 'middle', taille: 24, poids: 800, mono: true }));
            const p = [
              `<g>${D.fleche(560, 108, 480, 140, { couleur: BLEU, ep: 2.5 })}${D.fleche(640, 108, 720, 140, { couleur: ORANGE_T, ep: 2.5 })}${T(460, 168, 'x<1> + x<2> ≤ 10', { ancre: 'middle', taille: 21, poids: 800, mono: true, couleur: BLEU })}${T(740, 168, 'x<1> + x<2> ≥ 10', { ancre: 'middle', taille: 21, poids: 800, mono: true, couleur: ORANGE_T })}</g>`,
              `<g>${D.fleche(740, 180, 740, 218, { couleur: VIOLET, ep: 2.5 })}${T(754, 205, '× (−1)', { taille: 15, poids: 800, couleur: VIOLET })}${T(740, 250, '−x<1> − x<2> ≤ −10', { ancre: 'middle', taille: 21, poids: 800, mono: true, couleur: VIOLET })}</g>`,
              T(599, 320, 'Que des ≤ : x<1> + x<2> ≤ 10 et −x<1> − x<2> ≤ −10', { ancre: 'middle', taille: 16, poids: 800, couleur: VERT_T })];
            if (!c.anim) { if (c.fait) S.dessine(p.join('')); return; }
            for (const x of p) { await S.apparait(S.dessine(x), 500); await S.pause(200); }
          },
          panneau: c => carnet({ lin: true, cont: true, ge: true, eq: true }) }],
      texte: 'Retour à la mission. Le fabricant de yaourts veut utiliser <b>exactement</b> tout son lait : <b>x<sub>A</sub> + 2x<sub>B</sub> = 700</b>.',
      q: { p: 'Sous forme normale (que des ≤), cette contrainte devient :', colonne: true, o: [
        ['x<sub>A</sub> + 2x<sub>B</sub> ≤ 700 et −x<sub>A</sub> − 2x<sub>B</sub> ≤ −700', true, '= donne ≤ 700 et ≥ 700 ; puis × (−1) sur la seconde : −x<sub>A</sub> − 2x<sub>B</sub> ≤ −700.'],
        ['x<sub>A</sub> + 2x<sub>B</sub> ≤ 700 seulement', false, 'Cela permet d\'utiliser moins de 700 kg de lait. L\'égalité demande aussi x<sub>A</sub> + 2x<sub>B</sub> ≥ 700.'],
        ['x<sub>A</sub> + 2x<sub>B</sub> ≤ 700 et x<sub>A</sub> + 2x<sub>B</sub> ≥ 700', false, 'C\'est juste, mais la forme normale n\'a que des ≤ : la seconde se multiplie par −1, −x<sub>A</sub> − 2x<sub>B</sub> ≤ −700.']] },
      panneau: () => carnet({ lin: true, cont: true, ge: true, eq: true }),
      scene(S, r) {
        surligne(S, 'inf');
        titre(S, 'Les yaourts : tout le lait');
        S.dessine(T(599, 100, 'x<A> + 2x<B> = 700', { ancre: 'middle', taille: 24, poids: 800, mono: true }));
        S.dessine(r.repondu ? `<g>${T(460, 172, 'x<A> + 2x<B> ≤ 700', { ancre: 'middle', taille: 19, poids: 800, mono: true, couleur: BLEU })}${T(740, 172, '−x<A> − 2x<B> ≤ −700', { ancre: 'middle', taille: 19, poids: 800, mono: true, couleur: VIOLET })}</g>`
          : T(599, 172, '?', { ancre: 'middle', taille: 24, poids: 800, couleur: PALE }));
      } },

    { titre: 'min devient max', source: 'Cours 1 · diapo 44',
      cours: [
        { texte: `La forme normale cherche un <b>max</b>. Règle du prof : ${NUM.f('max Σ c<sub>i</sub>x<sub>i</sub> ≡ min Σ −c<sub>i</sub>x<sub>i</sub>')}
            Lue dans l'autre sens : min t ≡ max −t. Au monde 1 (diapo 23), min f et max −f ont les mêmes solutions optimales. Deux plans de transport admissibles sont dans le carnet.`,
          faire: 'Compare les deux plans avec t, puis avec −t.',
          action: { bascule: ['Le plus petit t', 'Le plus grand −t'] },
          apres: ['Le plan 1 coûte t = 11808, le plan 2 t = 13216 : pour min t, le meilleur est le plan 1.',
            '−11808 &gt; −13216 : le plus grand −t est aussi celui du plan 1. Même gagnant : min t et max −t ont la même solution.'],
          scene(S, c) {
            surligne(S, 'max');
            titre(S, 'Deux plans de transport');
            barres(S, c.choix, c.vus);
          },
          panneau: c => carnet({ lin: true, cont: true, ge: true, eq: true, mm: c.fait ? 'new' : false, extra: H.env('appli', 'Deux plans', 'inventés', PLANS) }) },
        { texte: 'Pour passer de min t à max −t, on change le signe de <b>chaque</b> coefficient de t.',
          faire: '<b>Clique sur les trois termes de A<sub>1</sub> pour changer leur signe.</b>',
          action: { clic: ['t11', 't12', 't13'] },
          apres: '9x<sub>11</sub> devient −9x<sub>11</sub>, 16x<sub>12</sub> devient −16x<sub>12</sub>, 28x<sub>13</sub> devient −28x<sub>13</sub>. Les trois autres termes suivent la même règle.',
          scene(S, c) {
            surligne(S, 'max');
            titre(S, 'Changer le signe de chaque coefficient');
            objectifs(S, [...c.vus], { k: ['t11', 't12', 't13'] });
            const d = TERMES.find(t => t[0] === c.dernier);
            S.dessine(lignes(338, 270, c.fait ? [['Chaque coefficient change de signe :', GRIS, 15], ['min t ≡ max −t', VIOLET, 22, 900]]
              : d ? [[`${d[1]}x<${d[2]}> devient −${d[1]}x<${d[2]}>`, VIOLET, 19, 800]] : [['Clique sur un terme de A<1>.', GRIS, 15]], 34));
          },
          panneau: () => carnet({ lin: true, cont: true, ge: true, eq: true, mm: true }) }],
      texte: 'Retour à la mission. Il reste les trois termes de A<sub>2</sub>.',
      q: { p: 'Quel est le coefficient de x<sub>22</sub> dans max −t ?', saisie: {
        verifier: verif(-29, [[29, 'Dans max −t, chaque coefficient de t change de signe.'], [-14, 'x_22 est le trajet A2 → M2 : son coût est 29, pas 14.'], [-19, 'x_22 est le trajet A2 → M2 : son coût est 29, pas 19.']], 'Cherche le terme de x_22 dans t, puis change son signe.'),
        essai: '−29', aide: 'un nombre',
        ex: '29x<sub>22</sub> devient <b>−29x<sub>22</sub></b> : le coefficient est −29.' } },
      panneau: () => carnet({ lin: true, cont: true, ge: true, eq: true, mm: true }),
      scene(S, r) {
        surligne(S, 'max');
        titre(S, 'Changer le signe de chaque coefficient');
        objectifs(S, r.repondu ? TERMES.map(t => t[0]) : ['t11', 't12', 't13']);
        S.dessine(lignes(338, 270, r.repondu ? [['max −9x<11> − 16x<12> − 28x<13>', VIOLET, 17, 800], ['    − 14x<21> − 29x<22> − 19x<23>', VIOLET, 17, 800]] : [['x<22> : coefficient dans max −t ?', ENCRE, 18, 800]], 32));
      } },

    { titre: 'Le transport en forme normale', source: 'Cours 1 · diapo 47',
      cours: [
        { texte: `On applique les règles à tout le transport : l'objectif passe en max −t, les besoins (≥) sont multipliés par −1, les capacités (déjà ≤) ne bougent pas.
            Comme le prof avec « x, y ≥ 0 » dans son exemple de la diapo 48, on garde la positivité à part.`,
          faire: 'Réécris le transport.',
          action: { bouton: 'Réécrire' },
          apres: 'Le transport est sous forme normale : un <b>max</b>, des contraintes toutes en <b>≤</b>, des coefficients constants et des variables réelles.',
          async scene(S, c) {
            surligne(S, ['max', 'inf', 'reel']);
            titre(S, 'Le transport sous forme normale');
            const notes = [['min → max : chaque coefficient de t change de signe', ROUGE, 15, 800], ['≥ → ≤ : les trois besoins multipliés par −1', VIOLET, 15, 800],
              ['≤ : les deux capacités ne changent pas', GRIS, 15, 700], ['x<ij> ≥ 0 : gardée à part, comme à la diapo 48', GRIS, 15, 700]];
            if (!c.anim) {
              transport(S, c.fait ? TRN : aChanger);
              S.dessine(lignes(338, 290, c.fait ? notes : [['Le transport : un min, et des ≥', ROUGE, 16, 800]], 28));
              return;
            }
            const lignesG = TR.map((l, i) => S.dessine(`<g>${progCols(338, 90, TR.map((x, j) => j === i ? aChanger[i] : null), WOPT)}</g>`));
            for (const [i, n] of [[0, 0], [3, 1], [4, 1], [5, 1], [1, 2], [2, 2]]) {
              if (TRN[i] !== TR[i]) {
                await S.tween(350, k => { lignesG[i].style.opacity = 1 - k; });
                lignesG[i].innerHTML = progCols(338, 90, TRN.map((x, j) => j === i ? x : null), WOPT);
                await S.tween(400, k => { lignesG[i].style.opacity = k; });
              } else await S.pause(250);
              if (i !== 4 && i !== 3) await S.apparait(S.dessine(lignes(338, 290 + 28 * n, [notes[n]])), 300);
            }
            await S.apparait(S.dessine(lignes(338, 290 + 28 * 3, [notes[3]])), 300);
          },
          panneau: c => carnet({ lin: true, cont: true, ge: true, eq: true, mm: true }) }],
      texte: 'Retour à la mission. Un dernier programme (inventé) : <b>min x<sub>1</sub> + 2x<sub>2</sub></b> s. c. <b>x<sub>1</sub> + x<sub>2</sub> ≥ 3</b> et <b>x<sub>1</sub> − x<sub>2</sub> ≤ 1</b>.',
      q: { p: 'Quelle est sa forme normale ?', colonne: true, o: [
        ['max −x<sub>1</sub> − 2x<sub>2</sub> s. c. −x<sub>1</sub> − x<sub>2</sub> ≤ −3 et x<sub>1</sub> − x<sub>2</sub> ≤ 1', true, 'min → max en changeant tous les signes de l\'objectif ; le ≥ multiplié par −1 ; le ≤ reste tel quel.'],
        ['max x<sub>1</sub> + 2x<sub>2</sub> s. c. −x<sub>1</sub> − x<sub>2</sub> ≤ −3 et x<sub>1</sub> − x<sub>2</sub> ≤ 1', false, 'min devient max <b>en changeant les signes</b> : max −x<sub>1</sub> − 2x<sub>2</sub>. Sans le signe moins, on chercherait la plus grande valeur de x<sub>1</sub> + 2x<sub>2</sub>, l\'inverse du problème.'],
        ['max −x<sub>1</sub> − 2x<sub>2</sub> s. c. −x<sub>1</sub> − x<sub>2</sub> ≤ −3 et −x<sub>1</sub> + x<sub>2</sub> ≤ −1', false, 'La 2e contrainte est déjà en ≤ : on n\'y touche pas. Multipliée par −1, elle deviendrait −x<sub>1</sub> + x<sub>2</sub> ≥ −1, pas ≤ −1.']] },
      panneau: () => carnet({ lin: true, cont: true, ge: true, eq: true, mm: true }),
      scene(S, r) {
        surligne(S, ['max', 'inf', 'reel']);
        titre(S, 'Un autre programme (inventé)');
        const o = { lw: 54, cw: 72, nc: 2, pas: 34, taille: 18, rw: 60 };
        S.dessine(`<g>${progCols(338, 112, [{ lab: 'min', cells: ['x<1>', '+ 2x<2>'], rel: '' }, { lab: 's. c.', cells: ['x<1>', '+ x<2>'], rel: '≥ 3' }, { lab: '', cells: ['x<1>', '− x<2>'], rel: '≤ 1' }], o)}</g>`);
        if (r.repondu) S.dessine(`<g>${D.fleche(590, 146, 618, 146, { couleur: VERT_T, ep: 3 })}${progCols(620, 112, [{ lab: 'max', cells: ['−x<1>', '− 2x<2>'], rel: '', coul: ROUGE }, { lab: 's. c.', cells: ['−x<1>', '− x<2>'], rel: '≤ −3', coul: VIOLET }, { lab: '', cells: ['x<1>', '− x<2>'], rel: '≤ 1' }], o)}</g>`);
        else S.dessine(T(740, 150, '?', { ancre: 'middle', taille: 26, poids: 800, couleur: PALE }));
        S.dessine(lignes(338, 270, r.repondu ? [['objectif : tous les signes changent', ROUGE, 16, 800], ['≥ : × (−1) ; ≤ : inchangée', VIOLET, 16, 800]] : [['Applique les trois règles.', GRIS, 15]], 30));
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais reconnaître un programme linéaire et l\'écrire sous forme normale.'
        + H.cle('un programme linéaire a un objectif et des contraintes <b>linéaires</b> (coefficients constants) et des variables <b>réelles</b> (continuité) : '
          + 'pas de produit x<sub>i</sub>x<sub>i</sub>, pas de x<sub>i</sub> ∈ ℕ, pas de « ou ». Pour l\'écrire sous <b>forme normale</b> (un max, que des ≤) : '
          + '= devient ≤ et ≥ ; ≥ devient ≤ en multipliant par −1 ; min Σ c<sub>i</sub>x<sub>i</sub> devient max Σ −c<sub>i</sub>x<sub>i</sub>.'),
      panneau: () => carnet({ lin: true, cont: true, ge: true, eq: true, mm: true }),
      scene(S) {
        surligne(S, ['max', 'inf', 'reel']);
        titre(S, 'Le transport sous forme normale');
        transport(S, TRN);
        S.dessine(lignes(338, 296, [['Un max, que des ≤, des variables réelles', VERT_T, 17, 800], ['(positivité x<ij> ≥ 0 gardée à part)', GRIS, 15]], 30));
      } }
  ]
});
}

/* =====================================================================================================
   m2-n4 · L'écriture matricielle (Cours 1, diapos 47 et 48)
   ===================================================================================================== */
{
const VOIT = { c: [16000, 10000], A: [[1, 1], [2, 1]], b: [400, 600], com: ['(caoutchouc)', '(acier)'] };
const COLL = { c: [5, 4], A: [[1, 2], [3, 1]], b: [8, 9], com: ['', ''] };
const RY = [78, 112, 146, 180];
const KC = ['k-c1', 'k-c2'], KA = [['k-a11', 'k-a12'], ['k-a21', 'k-a22']], KB = ['k-b1', 'k-b2'];
const CC = ROUGE, CAm = VIOLET, CB = VERT_T;

/* un coefficient du programme (aligné à droite en xd) ; o.cache : le 1 implicite ; o.k : cliquable ; o.lum : couleur de surlignage */
function coef(v, xd, y, o = {}) {
  const txt = String(v), w = txt.length * 9.6;
  if (o.cache && !o.k && !o.lum && !o.montre) return '';
  let s = o.k ? `<g data-k="${o.k}">` : '<g>';
  if (o.k || o.lum) s += `<rect class="${o.k ? 'cadre m2-c' : ''}" x="${xd - w - 5}" y="${y - 18}" width="${w + 10}" height="25" rx="6" fill="${o.lum || 'transparent'}" fill-opacity="${o.lum ? .22 : 0}" stroke="transparent" stroke-width="2"/>`;
  s += T(xd, y, txt, { ancre: 'end', taille: 16, mono: true, couleur: o.cache && !o.lum ? PALE : o.lum ? o.couleur || ENCRE : ENCRE, poids: o.lum ? 900 : 700 });
  return s + '</g>';
}
/* le programme (diapo 48) ; o.vis : lignes visibles ; o.k : clés cliquables ; o.lum : { clé: couleur } ; o.un : 1 implicites montrés ; o.ligne : ligne surlignée */
function programme(S, d, o = {}) {
  const vis = o.vis ?? 4, k = o.k || [], lum = o.lum || {}, un = o.un;
  let s = '';
  if (o.ligne != null) s += `<rect x="30" y="${RY[o.ligne] - 22}" width="400" height="31" rx="8" fill="${o.ligneCoul || CAm}" fill-opacity=".14"/>`;
  const cf = (key, v, xd, y, coul) => coef(v, xd, y, { k: k.includes(key) ? key : null, lum: lum[key], couleur: coul, cache: v === 1, montre: un });
  RY.forEach((y, i) => {
    if (i >= vis) { s += `<path d="M110 ${y - 6}H400" stroke="#dfe5f0" stroke-width="2" stroke-dasharray="4 5"/>`; return; }
    if (i === 0) s += T(100, y, 'max z =', { ancre: 'end', taille: 16, poids: 800, couleur: ROUGE }) + cf(KC[0], d.c[0], 160, y, CC) + T(163, y, 'x', { taille: 16, mono: true })
      + T(190, y, '+', { ancre: 'middle', taille: 16, mono: true }) + cf(KC[1], d.c[1], 258, y, CC) + T(261, y, 'y', { taille: 16, mono: true });
    if (i === 1 || i === 2) {
      const r = i - 1;
      s += (i === 1 ? T(100, y, 's. c.', { ancre: 'end', taille: 16, poids: 800, couleur: GRIS }) : '')
        + cf(KA[r][0], d.A[r][0], 160, y, CAm) + T(163, y, 'x', { taille: 16, mono: true }) + T(190, y, '+', { ancre: 'middle', taille: 16, mono: true })
        + cf(KA[r][1], d.A[r][1], 258, y, CAm) + T(261, y, 'y', { taille: 16, mono: true }) + T(282, y, '≤', { taille: 16, mono: true })
        + coef(d.b[r], 340, y, { k: k.includes(KB[r]) ? KB[r] : null, lum: lum[KB[r]], couleur: CB }) + (d.com[r] ? T(348, y, d.com[r], { taille: 13, couleur: GRIS, poids: 600 }) : '');
    }
    if (i === 3) s += T(152, y, 'x, y ≥ 0', { taille: 16, mono: true }) + (d.com[0] ? T(348, y, '(positivité)', { taille: 13, couleur: GRIS, poids: 600 }) : '');
  });
  return o.dans ? S.ajoute(o.dans, `<g>${s}</g>`) : S.dessine(`<g>${s}</g>`);
}
/* les matrices c, A, b (diapos 47-48) ; o.vus : { c: [b, b], A: [[b, b], [b, b]], b: [b, b] } (montrés) ; o.lum ; o.ligne */
function matrices(S, d, o = {}) {
  const vu = o.vus || { c: [1, 1], A: [[1, 1], [1, 1]], b: [1, 1] }, lum = o.lum || {};
  const val = (ok, v) => ok ? String(v) : '?';
  const [sc] = matrice(512, 117, [[val(vu.c[0], d.c[0])], [val(vu.c[1], d.c[1])]], { cw: 64, pas: 34, lum: i => lum[KC[i]] && CC, coul: () => CC });
  const [sa] = matrice(638, 117, d.A.map((r, i) => r.map((v, j) => val(vu.A[i][j], v))), { cw: 46, pas: 34, lum: (i, j) => (lum[KA[i][j]] || o.ligne === i) && CAm, coul: () => CAm });
  const [sb] = matrice(792, 117, [[val(vu.b[0], d.b[0])], [val(vu.b[1], d.b[1])]], { cw: 52, pas: 34, lum: i => (lum[KB[i]] || (o.ligne === i && vu.b[i])) && CB, coul: () => CB });
  return S.dessine(`<g>${T(478, 123, 'c =', { taille: 17, poids: 800, couleur: CC })}${sc}${T(600, 123, 'A =', { taille: 17, poids: 800, couleur: CAm })}${sa}${T(752, 123, 'b =', { taille: 17, poids: 800, couleur: CB })}${sb}
    ${T(670, 184, 'max c^{T}x   s. c.   Ax ≤ b', { ancre: 'middle', taille: 16, poids: 800 })}</g>`);
}
const tousVus = { c: [1, 1], A: [[1, 1], [1, 1]], b: [1, 1] };
const rien = { c: [0, 0], A: [[0, 0], [0, 0]], b: [0, 0] };
/* les deux voitures (décor) */
function voiture(cx, cy, l, coul) {
  return `<g transform="translate(${cx} ${cy})"><path d="M${-l * .3} -12L${-l * .18} -32H${l * .2}L${l * .32} -12Z" fill="${coul}" fill-opacity=".55" stroke="${ENCRE}" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="${-l / 2}" y="-14" width="${l}" height="24" rx="9" fill="${coul}" stroke="${ENCRE}" stroke-width="2.5"/>
    <circle cx="${-l * .28}" cy="12" r="9" fill="${ENCRE}"/><circle cx="${l * .28}" cy="12" r="9" fill="${ENCRE}"/><circle cx="${-l * .28}" cy="12" r="3.5" fill="#cbd5e1"/><circle cx="${l * .28}" cy="12" r="3.5" fill="#cbd5e1"/></g>`;
}
const DONNEES = () => `<g>${cadre(20, 210, 420, 194, 'Les voitures', { sous: 'diapo 48' })}
  ${voiture(120, 274, 120, '#93c5fd')}${voiture(322, 278, 86, '#fda4af')}
  ${T(120, 320, 'Grosse : 16000 €', { ancre: 'middle', taille: 15, poids: 800 })}${T(120, 342, '1 caoutchouc · 2 acier', { ancre: 'middle', taille: 13, poids: 600, couleur: GRIS })}
  ${T(322, 320, 'Petite : 10000 €', { ancre: 'middle', taille: 15, poids: 800 })}${T(322, 342, '1 caoutchouc · 1 acier', { ancre: 'middle', taille: 13, poids: 600, couleur: GRIS })}
  ${T(230, 384, 'Stocks : 400 caoutchouc · 600 acier', { ancre: 'middle', taille: 15, poids: 800, couleur: ORANGE_T })}</g>`;
const varsVoit = (S, o = {}) => S.dessine(`<g>${(o.k || []).includes('vG') ? cible('vG', 52, 238, 136, 64, 12) : ''}${(o.k || []).includes('vP') ? cible('vP', 270, 244, 104, 58, 12) : ''}
  ${o.x ? etq(204, 268, 'x', CYAN, { taille: 16 }) : ''}${o.y ? etq(392, 272, 'y', CYAN, { taille: 16 }) : ''}</g>`);
const info = (S, L, pas = 30) => S.dessine(lignes(480, 246, L, pas));
/* produit ligne × colonne : (a b) × (x ; y) = résultat */
function produit(x, yc, ligne, res, coul, o = {}) {
  const [s1, w1] = matrice(x, yc, [ligne.map(String)], { cw: o.cw || 60, pas: 28, coul: () => coul });
  const [s2, w2] = matrice(x + w1 + 30, yc, [['x'], ['y']], { cw: 24, pas: 26 });
  const xe = x + w1 + 30 + w2 + 14;
  return `<g>${s1}${T(x + w1 + 15, yc + 6, '×', { ancre: 'middle', taille: 17, poids: 800 })}${s2}${T(xe, yc + 6, '= ' + res, { taille: 16, poids: 800, mono: true, couleur: coul })}</g>`;
}

function carnet(o = {}) {
  let m = '';
  if (o.c) m += H.champ('c', matH([[16000], [10000]]), o.c === 'new' ? 'new' : '');
  if (o.A) m += H.champ('A', matH([[1, 1], [2, 1]]), o.A === 'new' ? 'new' : '');
  if (o.b) m += H.champ('b', matH([[400], [600]]), o.b === 'new' ? 'new' : '');
  if (o.tailles) m += H.champ('Tailles', 'c ∈ ℝ<sup>n</sup>, A ∈ ℝ<sup>m×n</sup>, b ∈ ℝ<sup>m</sup>', o.tailles === 'new' ? 'new' : '');
  if (o.forme) m += H.champ('Programme', 'max c<sup>T</sup>x s. c. Ax ≤ b', o.forme === 'new' ? 'new' : '');
  const pg = o.prog ? H.champ('Variables', 'x grosses, y petites') + H.champ('Objectif', 'max z = 16000x + 10000y') + H.champ('Contraintes', o.prog > 1 ? 'x + y ≤ 400 ; 2x + y ≤ 600' : 'x + y ≤ 400 ; …', o.prog === 'new' ? 'new' : '') : '';
  return H.env('data', 'Les voitures', 'diapo 48', H.champ('Prix', 'grosse 16000 € · petite 10000 €') + H.champ('Stocks', 'caoutchouc 400 · acier 600'))
    + (pg ? H.env('paquet', 'Le programme', 'diapo 48', pg) : '')
    + (m ? H.env('trame', 'Écriture matricielle', 'diapos 47-48', m) : '') + (o.vide ? H.vide(o.vide) : '');
}
const VUS_C = { c: [1, 1], A: [[0, 0], [0, 0]], b: [0, 0] }, VUS_CA = { c: [1, 1], A: [[1, 1], [1, 1]], b: [0, 0] };

JEU.niveau('m2-n4', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'Le programme du fabricant de voitures en haut à gauche, les matrices c, A et b en haut à droite, les deux voitures et les stocks en bas à gauche, une zone d\'information en bas à droite',
  astuce: 'Clique sur les coefficients du programme (à gauche) pour les ranger dans c, A ou b (à droite). Flèches ← → pour avancer ou reculer.',
  init(S) { S.ajoute(S.fond.objets, `<g>${cadre(20, 20, 420, 178, 'Le programme', { sous: 'diapo 48' })}${cadre(460, 20, 420, 178, 'Écriture matricielle', { sous: 'diapo 47' })}${DONNEES()}${cadre(460, 210, 420, 194, '', { fond: FOND })}</g>`); },
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Un fabricant d'automobiles vend des <b>grosses</b> voitures (<b>16000 €</b>) et des <b>petites</b> (<b>10000 €</b>), et il écoule tous ses modèles.
        Une petite voiture demande 1 unité de caoutchouc et 1 unité d'acier ; une grosse, 1 unité de caoutchouc et 2 d'acier. Il a <b>400</b> unités de caoutchouc
        et <b>600</b> d'acier. Combien de grosses et de petites voitures produire pour <b>maximiser son chiffre d'affaires</b> ?
        <p><b>Ta mission :</b> écrire ce problème comme le prof, en <b>écriture matricielle</b> (<i>matrix form</i>) : trouver c, A et b. Pas de résolution ici.</p>`,
      panneau: () => carnet({ vide: 'Le programme et les matrices se rempliront au fil des étapes.' }),
      async scene(S, r) {
        programme(S, VOIT, { vis: 0 }); const g = matrices(S, VOIT, { vus: rien });
        info(S, [['À trouver :', GRIS, 15], ['les variables et le programme,', ENCRE, 17, 800], ['puis c, A et b', ENCRE, 17, 800]]);
        if (r.anim) await S.apparait(g, 600);
      } },

    { titre: 'Le programme des voitures', source: 'Cours 1 · diapo 48',
      cours: [
        { texte: 'Comme pour les yaourts, les variables sont les quantités produites. Le prof note <b>x</b> le nombre de grosses voitures et <b>y</b> le nombre de petites.',
          faire: 'Clique sur les deux voitures.',
          action: { clic: ['vG', 'vP'] },
          apres: 'Chiffre d\'affaires : <b>z = 16000x + 10000y</b>, à maximiser. Caoutchouc : 1 unité par voiture, grosse ou petite, donc <b>x + y ≤ 400</b>.',
          scene(S, c) {
            varsVoit(S, { k: ['vG', 'vP'], x: c.vus.has('vG'), y: c.vus.has('vP') });
            programme(S, VOIT, { vis: c.fait ? 2 : 0 }); matrices(S, VOIT, { vus: rien });
            info(S, c.fait ? [['z = 16000x + 10000y (max)', ROUGE, 18, 800], ['caoutchouc : x + y ≤ 400', ENCRE, 18, 800]]
              : c.dernier ? [[c.dernier === 'vG' ? 'x = nombre de grosses voitures' : 'y = nombre de petites voitures', CYAN, 17, 800]] : [['Quelles sont les variables ?', GRIS, 15]]);
          },
          panneau: c => carnet({ prog: c.fait ? 1 : 0 }) }],
      texte: 'Retour à la mission. Il reste l\'<b>acier</b> : 2 unités pour une grosse voiture, 1 pour une petite, 600 en stock.',
      q: { p: 'Quelle est la contrainte de l\'acier ?', o: [
        ['2x + y ≤ 600', true, 'x grosses voitures demandent 2x unités d\'acier, y petites en demandent y : 2x + y ≤ 600.'],
        ['x + 2y ≤ 600', false, 'Attention : x compte les <b>grosses</b> voitures, celles qui demandent 2 unités d\'acier. Le 2 va devant x.'],
        ['2x + y ≥ 600', false, 'Le stock d\'acier est une limite : on ne peut pas en utiliser plus de 600. Le sens est « ≤ ».']] },
      panneau: r => carnet({ prog: r.repondu ? 'new' : 1 }),
      scene(S, r) {
        varsVoit(S, { x: true, y: true });
        programme(S, VOIT, { vis: r.repondu ? 4 : 2 }); matrices(S, VOIT, { vus: rien });
        info(S, r.repondu ? [['acier : 2x + y ≤ 600', ENCRE, 18, 800], ['positivité : x, y ≥ 0', GRIS, 16, 800]] : [['Acier : grosse 2, petite 1', GRIS, 15], ['stock 600', GRIS, 15], ['Contrainte de l\'acier : ?', ENCRE, 18, 800]]);
      } },

    { titre: 'Le vecteur c', source: 'Cours 1 · diapos 47 et 48',
      cours: [
        { texte: 'En écriture matricielle, le prof range les coefficients de l\'objectif dans un vecteur colonne <b>c</b>, un par variable, dans l\'ordre x puis y.',
          faire: 'Clique sur les deux coefficients de l\'objectif.',
          action: { clic: KC },
          apres: '<b>c = (16000 ; 10000)</b>, en colonne : le coefficient de x, puis celui de y.',
          scene(S, c) {
            varsVoit(S, { x: true, y: true });
            const lum = {}; KC.forEach(k => { if (c.vus.has(k)) lum[k] = CC; });
            programme(S, VOIT, { k: KC, lum }); matrices(S, VOIT, { vus: { ...rien, c: KC.map(k => c.vus.has(k)) }, lum });
            info(S, c.dernier ? [[c.dernier === 'k-c1' ? '16000 : coefficient de x' : '10000 : coefficient de y', CC, 18, 800], [c.dernier === 'k-c1' ? '→ 1re case de c' : '→ 2e case de c', GRIS, 15]]
              : [['L\'objectif : max z = 16000x + 10000y', GRIS, 15]]);
          },
          panneau: c => carnet({ prog: 2, c: c.fait ? 'new' : false }) },
        { texte: `L'objectif s'écrit <b>c<sup>T</sup>x</b> : c<sup>T</sup> (c « transposé ») est c écrit en ligne, et x = (x ; y) la colonne des variables.
            Ligne × colonne : on multiplie terme à terme, puis on additionne.`,
          faire: '<b>Calcule c<sup>T</sup>x.</b>',
          action: { bouton: 'Calculer cᵀx' },
          apres: '(16000 10000) × (x ; y) = 16000x + 10000y : on retrouve z, l\'objectif du programme.',
          async scene(S, c) {
            varsVoit(S, { x: true, y: true });
            programme(S, VOIT, { lum: { 'k-c1': CC, 'k-c2': CC } }); matrices(S, VOIT, { vus: VUS_C, lum: { 'k-c1': CC, 'k-c2': CC } });
            S.dessine(T(480, 240, 'c^{T}x : la ligne c^{T} fois la colonne x', { taille: 15, poids: 700, couleur: GRIS }));
            const p = produit(480, 296, [16000, 10000], '16000x + 10000y', CC), fin = T(480, 368, '= z, l\'objectif du programme', { taille: 17, poids: 900, couleur: CC });
            if (!c.anim) { if (c.fait) S.dessine(p + fin); return; }
            await S.apparait(S.dessine(p), 700); await S.pause(300); await S.apparait(S.dessine(fin), 400);
          },
          panneau: () => carnet({ prog: 2, c: true }) }],
      texte: 'Retour à la mission. Entraîne-toi sur les yaourts : <b>max 4x<sub>A</sub> + 5x<sub>B</sub></b>.',
      q: { p: 'Que vaut c pour les yaourts ? Écris ses deux nombres, dans l\'ordre (x<sub>A</sub> puis x<sub>B</sub>).', saisie: {
        verifier: verifs([4, 5], [[[5, 4], 'Dans l\'ordre des variables : x_A d\'abord (4 €), puis x_B (5 €).'], [[800, 700], 'Ce sont des stocks : ils vont dans b. c contient les coefficients de l\'objectif.']], 'c contient les coefficients de l\'objectif, un par variable.'),
        essai: '4 ; 5', aide: 'c₁ ; c₂',
        ex: 'c = (4 ; 5) : le coefficient de x<sub>A</sub> puis celui de x<sub>B</sub> dans l\'objectif.' } },
      panneau: () => carnet({ prog: 2, c: true }),
      scene(S, r) {
        varsVoit(S, { x: true, y: true });
        programme(S, VOIT); matrices(S, VOIT, { vus: VUS_C });
        info(S, [['Yaourts : max 4x<A> + 5x<B>', GRIS, 16, 800]]);
        S.dessine(`<g>${T(480, 312, 'c =', { taille: 18, poids: 800, couleur: CC })}${matrice(520, 306, [[r.repondu ? '4' : '?'], [r.repondu ? '5' : '?']], { cw: 40, pas: 30, coul: () => CC })[0]}</g>`);
      } },

    { titre: 'La matrice A', source: 'Cours 1 · diapo 48',
      cours: [
        { texte: 'Les coefficients des contraintes forment la matrice <b>A</b> : <b>une ligne par contrainte</b>, <b>une colonne par variable</b>. Attention aux coefficients cachés : x, c\'est 1·x.',
          faire: 'Clique sur les quatre coefficients des contraintes (les 1 cachés sont en gris).',
          action: { clic: KA.flat() },
          apres: '<b>A = (1 1 ; 2 1)</b> : la ligne 1 est le caoutchouc (1, 1), la ligne 2 l\'acier (2, 1). La colonne 1 porte les coefficients de x, la colonne 2 ceux de y.',
          scene(S, c) {
            varsVoit(S, { x: true, y: true });
            const lum = { 'k-c1': CC, 'k-c2': CC }; KA.flat().forEach(k => { if (c.vus.has(k)) lum[k] = CAm; });
            programme(S, VOIT, { k: KA.flat(), lum, un: true }); matrices(S, VOIT, { vus: { ...VUS_C, A: KA.map(r => r.map(k => c.vus.has(k))) }, lum });
            const d = c.dernier, i = d ? +d[3] - 1 : 0, j = d ? +d[4] - 1 : 0;
            info(S, d ? [[`ligne ${i + 1} (${i ? 'acier' : 'caoutchouc'}), colonne ${j + 1} (${j ? 'y' : 'x'})`, CAm, 16, 800], [VOIT.A[i][j] === 1 ? `${j ? 'y' : 'x'} = 1·${j ? 'y' : 'x'} : coefficient 1` : `coefficient ${VOIT.A[i][j]}`, GRIS, 15]]
              : [['Une ligne par contrainte,', GRIS, 15], ['une colonne par variable.', GRIS, 15]]);
          },
          panneau: c => carnet({ prog: 2, c: true, A: c.fait ? 'new' : false }) },
        { texte: 'Chaque ligne de A, multipliée par la colonne (x ; y), redonne le membre de gauche d\'une contrainte.',
          faire: 'Regarde chaque ligne.',
          action: { bascule: ['Ligne 1', 'Ligne 2'] },
          apres: ['(1 1) × (x ; y) = x + y : le caoutchouc, ≤ 400.', '(2 1) × (x ; y) = 2x + y : l\'acier, ≤ 600.'],
          scene(S, c) {
            varsVoit(S, { x: true, y: true });
            programme(S, VOIT, { ligne: c.choix == null ? null : c.choix + 1, un: true }); matrices(S, VOIT, { vus: VUS_CA, ligne: c.choix });
            if (c.choix == null) { info(S, [['Choisis une ligne de A.', GRIS, 15]]); return; }
            const l = VOIT.A[c.choix];
            S.dessine(produit(480, 280, l, c.choix ? '2x + y' : 'x + y', CAm, { cw: 30 }));
            info(S, [[c.choix ? 'Ligne 2 de A : l\'acier' : 'Ligne 1 de A : le caoutchouc', GRIS, 15]]);
            S.dessine(T(480, 356, c.choix ? '2x + y ≤ 600' : 'x + y ≤ 400', { taille: 19, poids: 900, couleur: CAm }));
          },
          panneau: () => carnet({ prog: 2, c: true, A: true }) }],
      texte: 'Retour à la mission. Pour les yaourts, A a trois lignes (fraises, lait, sucre). La dernière contrainte est <b>x<sub>B</sub> ≤ 300</b>.',
      q: { p: 'Quelle est la 3e ligne de A ? Écris ses deux nombres (colonne x<sub>A</sub>, puis x<sub>B</sub>).', saisie: {
        verifier: verifs([0, 1], [[[1, 0], 'L\'ordre des colonnes : x_A d\'abord. x_B ≤ 300, c\'est 0·x_A + 1·x_B.'], [[0, 300], '300 est le second membre : il va dans b. A ne contient que les coefficients des variables.'], [[1, 1], 'x_A n\'apparaît pas dans la contrainte du sucre : son coefficient est 0.']], 'x_B ≤ 300 s\'écrit 0·x_A + 1·x_B ≤ 300.'),
        essai: '0 ; 1', aide: 'colonne x_A ; colonne x_B',
        ex: 'x<sub>B</sub> ≤ 300 s\'écrit 0x<sub>A</sub> + 1x<sub>B</sub> ≤ 300 : la ligne est <b>(0 1)</b>. Une variable absente a le coefficient 0.' } },
      panneau: () => carnet({ prog: 2, c: true, A: true }),
      scene(S, r) {
        varsVoit(S, { x: true, y: true });
        programme(S, VOIT, { un: true }); matrices(S, VOIT, { vus: VUS_CA });
        info(S, [['A des yaourts :', GRIS, 15]]);
        const [sm] = matrice(600, 300, [['2', '1'], ['1', '2'], r.repondu ? ['0', '1'] : ['?', '?']], { cw: 34, pas: 28, coul: () => CAm, lum: i => i === 2 && r.repondu && CAm });
        S.dessine(`<g>${T(480, 306, 'A =', { taille: 18, poids: 800, couleur: CAm })}${sm}${T(700, 278, 'fraises', { taille: 13, couleur: GRIS, poids: 600 })}${T(700, 306, 'lait', { taille: 13, couleur: GRIS, poids: 600 })}${T(700, 334, 'sucre : x<B> ≤ 300', { taille: 13, couleur: GRIS, poids: 600 })}</g>`);
      } },

    { titre: 'Le vecteur b et les tailles', source: 'Cours 1 · diapos 47 et 48',
      cours: [
        { texte: 'Les seconds membres des contraintes (les stocks) forment le vecteur colonne <b>b</b>.',
          faire: 'Clique sur les deux seconds membres.',
          action: { clic: KB },
          apres: '<b>b = (400 ; 600)</b> : une case par contrainte, dans le même ordre que les lignes de A.',
          scene(S, c) {
            varsVoit(S, { x: true, y: true });
            const lum = {}; KB.forEach(k => { if (c.vus.has(k)) lum[k] = CB; });
            programme(S, VOIT, { k: KB, lum }); matrices(S, VOIT, { vus: { ...VUS_CA, b: KB.map(k => c.vus.has(k)) }, lum });
            info(S, c.dernier ? [[c.dernier === 'k-b1' ? '400 : stock de caoutchouc' : '600 : stock d\'acier', CB, 18, 800], [c.dernier === 'k-b1' ? '→ 1re case de b (ligne 1 de A)' : '→ 2e case de b (ligne 2 de A)', GRIS, 15]]
              : [['Les seconds membres :', GRIS, 15], ['à droite des ≤', GRIS, 15]]);
          },
          panneau: c => carnet({ prog: 2, c: true, A: true, b: c.fait ? 'new' : false }) },
        { texte: `Le prof précise les tailles (diapo 47) : avec <b>n</b> variables et <b>m</b> contraintes, c ∈ ℝ<sup>n</sup>, A ∈ ℝ<sup>m×n</sup> et b ∈ ℝ<sup>m</sup>.
            A a <b>m lignes</b> (une par contrainte) et <b>n colonnes</b> (une par variable).`,
          faire: 'Compare les voitures et les yaourts.',
          action: { bascule: ['Voitures', 'Yaourts'] },
          apres: ['2 variables, 2 contraintes : c ∈ ℝ², A ∈ ℝ<sup>2×2</sup>, b ∈ ℝ².', '2 variables (x<sub>A</sub>, x<sub>B</sub>), 3 contraintes : c ∈ ℝ², A ∈ ℝ<sup>3×2</sup> (3 lignes, 2 colonnes), b ∈ ℝ³.'],
          scene(S, c) {
            varsVoit(S, { x: true, y: true });
            programme(S, VOIT); matrices(S, VOIT);
            if (c.choix == null) { info(S, [['Choisis un exemple.', GRIS, 15]]); return; }
            const Y = c.choix === 1, dc = Y ? [['4'], ['5']] : [['16000'], ['10000']], dA = Y ? [['2', '1'], ['1', '2'], ['0', '1']] : [['1', '1'], ['2', '1']], db = Y ? [['800'], ['700'], ['300']] : [['400'], ['600']];
            const m = Y ? 3 : 2, yc = 290;
            const [s1] = matrice(482, yc, dc, { cw: 62, pas: 26, coul: () => CC }), [s2] = matrice(600, yc, dA, { cw: 30, pas: 26, coul: () => CAm }), [s3] = matrice(722, yc, db, { cw: 44, pas: 26, coul: () => CB });
            S.dessine(`<g>${T(480, 238, Y ? 'Yaourts : n = 2, m = 3' : 'Voitures : n = 2, m = 2', { taille: 15, poids: 800, couleur: GRIS })}${s1}${s2}${s3}
              ${T(518, 362, 'c ∈ ℝ^{2}', { ancre: 'middle', taille: 15, poids: 800, couleur: CC })}${T(642, 362, `A ∈ ℝ^{${m}×2}`, { ancre: 'middle', taille: 15, poids: 800, couleur: CAm })}${T(750, 362, `b ∈ ℝ^{${m}}`, { ancre: 'middle', taille: 15, poids: 800, couleur: CB })}
              ${T(480, 390, `A : ${m} lignes (contraintes), 2 colonnes (variables)`, { taille: 13, poids: 700, couleur: GRIS })}</g>`);
          },
          panneau: () => carnet({ prog: 2, c: true, A: true, b: true, tailles: 'new' }) }],
      texte: 'Retour à la mission. Le transport d\'acier, sous forme normale, a <b>6 variables</b> et <b>5 contraintes</b> (sans la positivité).',
      q: { p: 'Quelle est la taille de sa matrice A ?', colonne: true, o: [
        ['5 × 6 : 5 lignes, 6 colonnes', true, 'Une ligne par contrainte (m = 5), une colonne par variable (n = 6) : A ∈ ℝ<sup>5×6</sup>. Et b ∈ ℝ<sup>5</sup>, c ∈ ℝ<sup>6</sup>.'],
        ['6 × 5 : 6 lignes, 5 colonnes', false, 'Les lignes de A sont les contraintes (m = 5), les colonnes les variables (n = 6) : A ∈ ℝ<sup>5×6</sup>.'],
        ['6 × 6', false, 'A n\'est pas forcément carrée : m = 5 contraintes, n = 6 variables, donc A ∈ ℝ<sup>5×6</sup>.']] },
      panneau: () => carnet({ prog: 2, c: true, A: true, b: true, tailles: true }),
      scene(S, r) {
        varsVoit(S, { x: true, y: true });
        programme(S, VOIT); matrices(S, VOIT);
        info(S, r.repondu ? [['Transport : n = 6, m = 5', GRIS, 15], ['A ∈ ℝ^{5×6} : 5 lignes, 6 colonnes', CAm, 18, 900], ['b ∈ ℝ^{5}, c ∈ ℝ^{6}', GRIS, 16, 800]]
          : [['Transport : 6 variables, 5 contraintes', GRIS, 15], ['A ∈ ℝ^{? × ?}', CAm, 20, 900]], 34);
      } },

    { titre: 'Tout ensemble', source: 'Cours 1 · diapo 48',
      cours: [
        { texte: 'Le prof écrit tout le programme avec c, A et b : <b>max c<sup>T</sup>x s. c. Ax ≤ b</b>, et garde la positivité x, y ≥ 0 à part.',
          faire: 'Déplie l\'écriture matricielle.',
          action: { bouton: 'Déplier' },
          apres: '(16000 10000) × (x ; y) donne l\'objectif ; (1 1 ; 2 1) × (x ; y) ≤ (400 ; 600) donne les deux contraintes, ligne par ligne. On retrouve exactement le programme de départ.',
          async scene(S, c) {
            varsVoit(S, { x: true, y: true });
            matrices(S, VOIT);
            const [m1] = matrice(526, 246, [['16000', '10000']], { cw: 60, pas: 28, coul: () => CC }), [v1] = matrice(682, 246, [['x'], ['y']], { cw: 24, pas: 24 });
            const l1 = `<g>${T(480, 252, 'max', { taille: 16, poids: 800, couleur: CC })}${m1}${T(670, 252, '×', { ancre: 'middle', taille: 16, poids: 800 })}${v1}</g>`;
            const [m2] = matrice(520, 330, [['1', '1'], ['2', '1']], { cw: 30, pas: 26, coul: () => CAm }), [v2] = matrice(616, 330, [['x'], ['y']], { cw: 24, pas: 26 }), [b2] = matrice(684, 330, [['400'], ['600']], { cw: 44, pas: 26, coul: () => CB });
            const l2 = `<g>${T(480, 336, 's. c.', { taille: 15, poids: 800, couleur: GRIS })}${m2}${T(604, 336, '×', { ancre: 'middle', taille: 16, poids: 800 })}${v2}${T(668, 336, '≤', { ancre: 'middle', taille: 17, poids: 800 })}${b2}${T(756, 336, 'x, y ≥ 0', { taille: 15, poids: 700 })}</g>`;
            if (!c.anim) { programme(S, VOIT); if (c.fait) S.dessine(l1 + l2); return; }
            const g = S.dessine('<g></g>');
            const prog = o => { g.innerHTML = ''; programme(S, VOIT, { ...o, dans: g }); };
            prog({});
            await S.apparait(S.dessine(l1), 500); prog({ ligne: 0, ligneCoul: CC }); await S.pause(900);
            await S.apparait(S.dessine(l2), 500); prog({ ligne: 1 }); await S.pause(700); prog({ ligne: 2 }); await S.pause(700); prog({ ligne: 3, ligneCoul: GRIS }); await S.pause(600);
            prog({});
          },
          panneau: c => carnet({ prog: 2, c: true, A: true, b: true, tailles: true, forme: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Un collègue t\'envoie un autre programme (inventé), écrit avec ses matrices : <b>c = (5 ; 4)</b>, <b>A = (1 2 ; 3 1)</b>, <b>b = (8 ; 9)</b>, et x, y ≥ 0.',
      q: { p: 'Quel est ce programme ?', colonne: true, o: [
        ['max 5x + 4y s. c. x + 2y ≤ 8 et 3x + y ≤ 9', true, 'c<sup>T</sup>x = 5x + 4y ; ligne 1 de A avec b<sub>1</sub> : x + 2y ≤ 8 ; ligne 2 avec b<sub>2</sub> : 3x + y ≤ 9.'],
        ['max 5x + 4y s. c. x + 3y ≤ 8 et 2x + y ≤ 9', false, 'Tu as lu A par colonnes. Chaque <b>ligne</b> de A donne une contrainte : (1 2) → x + 2y, (3 1) → 3x + y.'],
        ['max 8x + 9y s. c. x + 2y ≤ 5 et 3x + y ≤ 4', false, 'Tu as échangé b et c : c donne l\'objectif (5x + 4y), b les seconds membres (8 et 9).']] },
      panneau: () => carnet({ prog: 2, c: true, A: true, b: true, tailles: true, forme: true }),
      scene(S, r) {
        varsVoit(S, { x: true, y: true });
        programme(S, COLL, { vis: r.repondu ? 4 : 0 }); matrices(S, COLL);
        info(S, r.repondu ? [['Ligne 1 de A, b<1> : x + 2y ≤ 8', CAm, 16, 800], ['Ligne 2 de A, b<2> : 3x + y ≤ 9', CAm, 16, 800], ['c^{T}x = 5x + 4y', CC, 16, 800]]
          : [['Le programme d\'un collègue (inventé) :', GRIS, 15], ['c, A et b sont en haut à droite.', GRIS, 15], ['Quel programme ?', ENCRE, 18, 800]]);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu as écrit le problème des voitures en écriture matricielle, comme à la diapo 48.'
        + H.cle('en <b>écriture matricielle</b>, un programme sous forme normale s\'écrit <b>max c<sup>T</sup>x s. c. Ax ≤ b</b> : c contient les n coefficients de l\'objectif, '
          + 'A les coefficients des contraintes (m lignes = contraintes, n colonnes = variables, 0 pour une variable absente), b les m seconds membres. '
          + 'Voitures : c = (16000 ; 10000), A = (1 1 ; 2 1), b = (400 ; 600), avec x, y ≥ 0.'),
      panneau: () => carnet({ prog: 2, c: true, A: true, b: true, tailles: true, forme: true }),
      scene(S) {
        varsVoit(S, { x: true, y: true });
        programme(S, VOIT, { un: true }); matrices(S, VOIT);
        info(S, [['max c^{T}x  s. c.  Ax ≤ b', ENCRE, 20, 900], ['c ∈ ℝ^{2}, A ∈ ℝ^{2×2}, b ∈ ℝ^{2}', GRIS, 16, 800], ['x, y ≥ 0 à part', GRIS, 15]], 34);
      } }
  ]
});
}
})();
