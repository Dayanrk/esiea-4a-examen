/* Monde 7 · Descente de gradient — niveaux m7-n1 à m7-n6 (structure du niveau modèle monde3-modele.js).
   Source : Cours 3 (« Numerical in Python - Course 3 FR »), diapos 24 à 59 : algorithme à directions de descente (24),
   descente du gradient en 1D et sensibilité aux paramètres (25-28), condition du 1er ordre (29), exercice 3 sur Moodle (30),
   méthode de Newton (31-33), extension en dimension n, exemples 1 et 2 (35-44), gradient à pas fixe et critères d'arrêt
   (39-40), gradient à pas optimal, cols, vallée, exemples 1 et 2 (45-52), vitesse de convergence (53-54), hessienne (55),
   conditions du 2nd ordre (56-57), Newton en dimension n et BFGS (58), bilan (59).
   Chiffres vérifiés en Python (numpy, scipy, sympy) :
   - f(x) = x⁴ − 11x³ + 41x² − 61x + 30 : f′(1) = −8, f′(2) = 3, f′(3) = −4, f′(5) = 24, f″(5) = 52, f″(1) = 28, f″(3) = −8,
     f″(3,5) = −2 ; points critiques 1,3927 (f = −1,3827), 2,5309 (0,9414), 4,3263 (−6,9141).
     Descente depuis 5, α = 0,01 : 4,76 ; 4,6298 ; 4,5473 ; 4,4911 ; 4,4511 ; pas 0,24 ; 0,1302 ; 0,0825 ; 0,0562 ; 0,04 ;
     0,0293 ; x₃₉ = 4,3264, f = −6,914. α = 0,001 : x₁ = 4,976 ; x₃₉ = 4,5386 (f = −6,377) ; x₄₄₇ = 4,3264.
     α = 0,1 : x₁ = 2,6, x₇ = 4,4972, f′(x₇) = 4,1705, x₈ = 4,0801, puis cycle 4,105 ↔ 4,483. α = 0,2 : 0,2 ; 9,3776 ; −211,54.
     α = 1 : −19 ; 40 949 ; −2,746·10¹⁴. x₀ = 0, 0,5, 1 ou 2 → 1,3927 ; x₀ = 3 ou 5 → 4,3263. f′(4,4) = 1,656.
   - Newton depuis 5 : 4,538462 ; 4,357643 ; 4,327189 ; 4,326346 (écarts 0,674 ; 0,212 ; 0,0313 ; 0,00084 ; 6·10⁻⁷) ;
     depuis 1 : 1,285714 (= 9/7) ; 1,381181 ; 1,392588 ; depuis 3 : 2,5 ; 2,53125 ; 2,530907 (maximum local) ;
     depuis 3,5 : x₁ = 0,125. q autour de 5 : q(x) = 24(x − 5) + 26(x − 5)², minimum −5,54 en 4,5385 ; f(4,5385) = −6,38.
   - x² + y², α = 0,25 depuis (6, 8) : X_k = (6, 8)/2^k, f = 100/4^k, ‖∇f(X_k)‖ = 20/2^k, ‖X_k − X_{k−1}‖ = 10/2^k,
     variation relative de f = 0,75 à chaque pas. Pas optimal depuis (6, 8) : α = 0,5 → (0, 0).
   - Exemple 1 (diapo 50), pas optimal depuis (−2, −7) : α = 0,7525 ; 0,5984 ; … X₁ = (3,2677 ; 0,5253), X₂ = (1,1521 ; 2,0061),
     X₃ = (1,6757 ; 2,754), X₄ = (1,4654 ; 2,9012) : 4 itérations avec |f(x_k) − f(x*)|/|f(x*)| < 10⁻³ ; x* = (1,5 ; 3),
     f* = −6,75. Exemple 2 (diapo 52) : α₀ = 0,1167, X₁ = (0,684 ; −5,833), 15 itérations, x* = (0,3 ; 3), f* = −4,95.
     Sur la droite de l'exemple 1 : α = 0,3 → (0,1 ; −4), f = 19,71 ; 0,75 → (3,25 ; 0,5), f = −0,5625 ; 1,2 → (6,4 ; 5),
     f = 19,26. Exemple 2 : α = 0,05 → 46,79 ; 0,12 → 34,83 ; 0,3 → 125,35 ; f(X₀) = 71,5.
     Newton en dimension 2 : un pas → (1,5 ; 3) (exemple 1) et (0,3 ; 3) (exemple 2).
   - Hessiennes (sympy) : exemple 1 (2, 0 ; 0, 1) ; exemple 2 (10, 0 ; 0, 1) ; x² + 2xy (2, 2 ; 2, 0) ;
     x² + 3xy + 2y² (2, 3 ; 3, 4) ; 3x² − 2y² (6, 0 ; 0, −4). 3x₁² + 3x₂² − 6x₁ : Q = 6I, un pas optimal → (1, 0).
   Erreurs des diapos signalées dans les étapes : diapo 27 (x₀ = 5, α = 0,2 annoncé « convergence vers le minimum local » ;
   le calcul donne x₁ = 0,2, x₂ = 9,38, x₃ = −211,5 : divergence) ; diapo 58 (« Goldfard » pour Goldfarb).
   Diapo 26 : 39 itérations (α = 0,01) et 447 (α = 0,001), critère d'arrêt non précisé. Le critère 3° avec ε₃ = 10⁻⁵ redonne
   39 itérations, mais 319 pour α = 0,001 : le nombre 447 n'a pas pu être reproduit (on garde les chiffres de la diapo).
   Exemples d'entraînement inventés (le cours montre la règle sur un cas, la question l'applique à un autre) :
   n1 : points x = 1, 3, 5, puis x = 2 ; x₁ pour α = 0,001 ; longueur du pas en x = 4,40 ; 39 itérations avec α = 0,001.
   n2 : x₈ avec α = 0,1 ; départ x₀ = 2 ; g(x) = (x − 3)², strictement convexe.
   n3 : Newton depuis x₀ = 1, 3 et 3,5 ; pas α = 1/28.
   n4 : f = x² + y² en (6, 8), (−8, 0), (0, −4), (−4, 2), α = 0,25 ; ε₁ = 0,1 puis 0,5, ε₃ = 0,1, kmax = 4 ; α = 0,1, 0,25,
        0,75 et 1 sur x² + y² (exemple 1) ; 3e initialisation (−1,2 ; 0,6) de l'exemple 2.
   n5 : α = 0,3, 0,75, 1,2 (exemple 1) et 0,05, 0,12, 0,3 (exemple 2) ; matrices Q = (4, 0 ; 0, 4), (3, 0 ; 0, 1), (30, 0 ; 0, 1) ;
        f = 3x₁² + 3x₂² − 6x₁ depuis (4, 5) ; col de x² − y².
   n6 : x² + 2xy ; x² + 3xy + 2y² ; x² + y², −x² − y², x² − y² ; 3x² − 2y² ; n = 2, 3, 1000, 10 000 ; départs 0,5, 2, 3, 5 ;
        trois résultats f = 2,1 ; −3,4 ; −3,4.
   Figures redessinées : le prof ne donne pas les formules des exemples des diapos 41-44 ni de la vallée (diapo 49).
   Pour les dessiner : cercles de x² + y² (exemple 1), x·e^(−x²−y²) (creux et bosse de l'exemple 2), 100(x₂ − x₁²)² + (1 − x₁)²
   (vallée). Ces formules ne sont pas montrées au joueur et aucun chiffre tiré d'elles n'est affiché. */
(() => {
const { D, H } = JEU;
const TEAL = '#0f766e', ROUGE = '#b42318', ORANGE = '#f59e0b', BLEU = '#2563eb', VERT = '#16a34a', ENCRE = '#1b2440',
  GRIS = '#55607a', VIOLET = '#7c3aed', AMBRE = '#b45309';
const n = NUM.n;
/* lignes de niveau : du bas (bleu) vers le haut (rouge), comme les figures du prof */
const PAL = ['#1e3a8a', '#1d4ed8', '#0369a1', '#0891b2', '#0d9488', '#15803d', '#4d7c0f', '#a16207', '#c2410c', '#dc2626', '#b91c1c', '#9f1239'];

/* ---------------- la fonction du cours (diapo 25) ---------------- */
const f = x => x ** 4 - 11 * x ** 3 + 41 * x ** 2 - 61 * x + 30;
const fp = x => 4 * x ** 3 - 33 * x ** 2 + 82 * x - 61;
const fpp = x => 12 * x ** 2 - 66 * x + 82;
const XL = 1.3927479811269474, XM = 2.5309065555152204, XS = 4.326345463357835;
const FX = 'f(x) = x⁴ − 11x³ + 41x² − 61x + 30', FPX = 'f′(x) = 4x³ − 33x² + 82x − 61', FSX = 'f″(x) = 12x² − 66x + 82';
const suite = (x0, a, nb) => { const L = [x0]; let x = x0; for (let k = 0; k < nb; k++) { x -= a * fp(x); L.push(x); if (!(Math.abs(x) < 1e12)) break; } return L; };
const newton = (x0, nb) => { const L = [x0]; let x = x0; for (let k = 0; k < nb; k++) { x -= fp(x) / fpp(x); L.push(x); } return L; };

/* ---------------- aides de dessin ---------------- */
const clipR = (P, id) => `<clipPath id="${id}"><rect x="${P.x}" y="${P.y}" width="${P.w}" height="${P.h}"/></clipPath>`;
const bille = (P, x, y, o = {}) => P.point(x, y, { r: o.r || 8, fond: o.fond || ORANGE, couleur: ENCRE, ...o });
const boite = (x, y, w, h, fond = '#fff') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${fond}" stroke="#d6deee" stroke-width="2"/>`;
/* lignes de texte : [texte, couleur, taille, graisse] ; « x<k> » = x avec l'indice k */
const lignesSVG = (lignes, o = {}) => lignes.map((l, i) => l ? NUM.t(o.x ?? 510, (o.y ?? 170) + i * (o.pas ?? 30), l[0],
  `font-size="${l[2] || 16}" font-weight="${l[3] || 700}" fill="${l[1] || ENCRE}" text-anchor="${o.ancre || 'start'}"`) : '').join('');
const info = (S, lignes, o) => S.dessine(`<g>${lignesSVG(lignes, o)}</g>`);
/* deux cadres à droite : en haut la fonction, en bas la zone d'information */
function cadres(S, titre, lignes, o = {}) {
  const x = o.x ?? 490, w = o.w ?? 390, h1 = o.h1 ?? 104, ou = o.dyn ? S.dyn : S.fond.objets;
  return S.ajoute(ou, `<g>${boite(x, 20, w, h1)}${NUM.t(x + 20, 44, titre, 'font-size="14" font-weight="800" fill="#55607a" text-anchor="start"')}
    ${lignes.map((l, i) => NUM.t(x + 20, 72 + i * 26, l, `font-size="15" font-weight="700" fill="${ENCRE}" text-anchor="start"`)).join('')}
    ${boite(x, 32 + h1, w, 328 - h1, '#f7f9fd')}</g>`);
}
/* tangente de pente s en (x0, y0), longueur 2 × demi pixels */
function tangente(P, x0, y0, s, demi = 50, o = {}) {
  const sx = P.w / (P.xmax - P.xmin), sy = P.h / (P.ymax - P.ymin), vx = sx, vy = -sy * s, l = Math.hypot(vx, vy);
  const ux = vx / l * demi, uy = vy / l * demi, X = P.X(x0), Y = P.Y(y0);
  return `<path d="M${(X - ux).toFixed(1)} ${(Y - uy).toFixed(1)}L${(X + ux).toFixed(1)} ${(Y + uy).toFixed(1)}" stroke="${o.couleur || ROUGE}" stroke-width="${o.ep || 3}" stroke-linecap="round" ${o.pointille ? 'stroke-dasharray="7 5"' : ''}/>`;
}
/* descente 1D en escalier (comme les figures des diapos 26 à 28) : t = nombre de pas faits (réel) */
function escalierD(P, L, F, t) {
  let d = '';
  const nb = Math.min(L.length - 1, Math.floor(t)), s = t - nb, ok = v => Math.abs(v) < 60;
  for (let k = 0; k < nb; k++) { const a = L[k], b = L[k + 1]; if (!ok(a) || !ok(b)) break; d += `M${P.X(a).toFixed(1)} ${P.Y(F(a)).toFixed(1)}H${P.X(b).toFixed(1)}V${P.Y(F(b)).toFixed(1)}`; }
  if (s > 0 && nb < L.length - 1 && ok(L[nb]) && ok(L[nb + 1])) {
    const xa = P.X(L[nb]), xb = P.X(L[nb + 1]), ya = P.Y(F(L[nb])), yb = P.Y(F(L[nb + 1]));
    d += `M${xa.toFixed(1)} ${ya.toFixed(1)}H${(s < .5 ? xa + (xb - xa) * s * 2 : xb).toFixed(1)}` + (s >= .5 ? `V${(ya + (yb - ya) * (s - .5) * 2).toFixed(1)}` : '');
  }
  return d;
}
function posBille(L, F, t) {
  const nb = Math.min(L.length - 1, Math.floor(t)), s = t - nb;
  if (nb >= L.length - 1 || s <= 0) return [L[nb], F(L[nb])];
  const a = L[nb], b = L[nb + 1];
  return s < .5 ? [a + (b - a) * s * 2, F(a)] : [b, F(a) + (F(b) - F(a)) * (s - .5) * 2];
}
/* joue une descente 1D : o = { id (clip), anim, duree, F, couleur, info: t => lignes, infoO, depuis } */
async function joue1D(S, P, L, o = {}) {
  const F = o.F || f, g = S.dessine('<g></g>'), gi = S.dessine('<g></g>');
  const poser = t => {
    const [bx, by] = posBille(L, F, t);
    g.innerHTML = `<g clip-path="url(#${o.id})"><path d="${escalierD(P, L, F, t)}" stroke="${o.couleur || GRIS}" stroke-width="1.8" stroke-dasharray="5 4" fill="none"/></g>`
      + (P.dans(bx, by) ? bille(P, bx, by, o.bille || {}) : '');
    if (o.info) gi.innerHTML = lignesSVG(o.info(Math.floor(t + 1e-9)), o.infoO);
  };
  const T = L.length - 1, t0 = o.depuis || 0;
  if (!o.anim || T <= t0) { poser(T); return; }
  poser(t0);
  await S.tween(o.duree || Math.min(3500, 700 * (T - t0)), (k, u) => poser(t0 + (T - t0) * u));
}
/* chemin en 2D (liste de points), animé : o = { anim, duree, couleur, points, r, fin } */
async function jouePts(S, P, pts, o = {}) {
  const g = S.dessine('<g></g>'), c = o.couleur || ROUGE;
  const poser = t => {
    const nb = Math.min(pts.length - 1, Math.floor(t)), s = t - nb;
    const vis = pts.slice(0, nb + 1).map(p => [P.X(p[0]), P.Y(p[1])]);
    if (s > 0 && nb < pts.length - 1) { const a = pts[nb], b = pts[nb + 1]; vis.push([P.X(a[0] + (b[0] - a[0]) * s), P.Y(a[1] + (b[1] - a[1]) * s)]); }
    const d = vis.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
    const [bx, by] = vis[vis.length - 1];
    g.innerHTML = `<g ${o.clip ? `clip-path="url(#${o.clip})"` : ''}><path d="${d}" stroke="${c}" stroke-width="${o.ep || 2.5}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`
      + (o.points === false ? '' : vis.slice(0, nb + 1).map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.2" fill="${c}"/>`).join('')) + '</g>'
      + (o.sansBille ? '' : `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${o.r || 7}" fill="${o.fond || ORANGE}" stroke="${ENCRE}" stroke-width="2"/>`);
    if (o.suivi) o.suivi(nb);
  };
  const T = o.fin ?? pts.length - 1;
  if (!o.anim) { poser(T); return g; }
  await S.tween(o.duree || Math.min(4000, 400 + 450 * T), (k, u) => poser(T * u));
  return g;
}
/* lignes de niveau F(x, y) = c (carrés marchants), en coordonnées du plan P */
function isos(P, F, niveaux, o = {}) {
  const N = o.n || 70, dx = (P.xmax - P.xmin) / N, dy = (P.ymax - P.ymin) / N, V = [];
  for (let j = 0; j <= N; j++) { const l = []; for (let i = 0; i <= N; i++) l.push(F(P.xmin + i * dx, P.ymin + j * dy)); V.push(l); }
  return niveaux.map((c, li) => {
    let d = '';
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const v = [V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]], x0 = P.xmin + i * dx, y0 = P.ymin + j * dy;
      const co = [[x0, y0], [x0 + dx, y0], [x0 + dx, y0 + dy], [x0, y0 + dy]], pts = [];
      for (let e = 0; e < 4; e++) {
        const a = v[e] - c, b = v[(e + 1) % 4] - c;
        if ((a < 0) !== (b < 0)) { const t = a / (a - b), p = co[e], q = co[(e + 1) % 4]; pts.push([P.X(p[0] + t * (q[0] - p[0])), P.Y(p[1] + t * (q[1] - p[1]))]); }
      }
      for (let m = 0; m + 1 < pts.length; m += 2) d += `M${pts[m][0].toFixed(1)} ${pts[m][1].toFixed(1)}L${pts[m + 1][0].toFixed(1)} ${pts[m + 1][1].toFixed(1)}`;
    }
    const coul = typeof o.couleur === 'function' ? o.couleur(c, li) : o.couleur || PAL[Math.round(li * (PAL.length - 1) / Math.max(1, niveaux.length - 1))];
    return `<path d="${d}" stroke="${coul}" stroke-width="${o.ep || 1.8}" fill="none" stroke-linecap="round" opacity="${o.opacite ?? 1}"/>`;
  }).join('');
}
/* flèche de longueur fixe (pixels) dans la direction (u, v) du problème, depuis le point (x, y) */
function flecheDir(P, x, y, u, v, l = 54, o = {}) {
  const sx = P.w / (P.xmax - P.xmin), sy = P.h / (P.ymax - P.ymin), ex = u * sx, ey = -v * sy, nn = Math.hypot(ex, ey) || 1;
  const X = P.X(x), Y = P.Y(y);
  return D.fleche(X, Y, X + ex / nn * l, Y + ey / nn * l, { couleur: o.couleur || ROUGE, ep: o.ep || 3.5 });
}
/* matrice 2 × 2 (ou n × n) dessinée en SVG, crochets ; o.k(i, j) = clé de clic, o.vu(i, j) = valeur visible */
function matriceSVG(cx, cy, M, o = {}) {
  const nl = M.length, nc = M[0].length, lc = o.lc || 64, lh = o.lh || 44, w = nc * lc, h = nl * lh, x0 = cx - w / 2, y0 = cy - h / 2;
  let s = `<g><path d="M${x0 - 4} ${y0 - 6}h-10v${h + 12}h10M${x0 + w + 4} ${y0 - 6}h10v${h + 12}h-10" stroke="${ENCRE}" stroke-width="3" fill="none"/>`;
  M.forEach((l, i) => l.forEach((v, j) => {
    const k = o.k ? o.k(i, j) : null, vu = o.vu ? o.vu(i, j) : true, X = x0 + j * lc + lc / 2, Y = y0 + i * lh + lh / 2;
    s += `<g ${k ? `data-k="${k}"` : ''}><rect class="cadre" x="${X - lc / 2 + 4}" y="${Y - lh / 2 + 4}" width="${lc - 8}" height="${lh - 8}" rx="8" fill="${vu ? (o.fond ? o.fond(i, j) : '#fff') : '#eef2f8'}" stroke="${k && !vu ? TEAL : '#d6deee'}" stroke-width="2"/>`
      + NUM.t(X, Y + 6, vu ? String(v) : '?', `font-size="${o.taille || 18}" font-weight="800" fill="${vu ? (o.couleur ? o.couleur(i, j) : ENCRE) : '#9aa6bd'}"`) + '</g>';
  }));
  return s + '</g>';
}
/* matrice en HTML (dialogue, carnet, boutons) */
const mat = M => `<span class="m7-mat"><span class="m7-b">[</span><table>${M.map(l => `<tr>${l.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</table><span class="m7-b">]</span></span>`;
JEU.css(`
.m7-mat{display:inline-flex;align-items:center;vertical-align:middle;margin:0 3px}
.m7-mat .m7-b{font-size:2.1em;font-weight:300;line-height:1}
.m7-mat table{border-collapse:collapse;margin:0 1px}
.m7-mat td{padding:0 5px;text-align:center;font:600 15px/1.3 "STIX Two Math","Cambria Math",Georgia,serif}
`);
const aTrouver = t => `<span style="color:#9aa6bd">${t}</span>`;

/* =========================================================================================================
   m7-n1 · Descendre pas à pas (diapos 24 à 26)
   ========================================================================================================= */
const P1 = NUM.plan({ x: 70, y: 20, w: 390, h: 340, xmin: 0, xmax: 6, ymin: -10, ymax: 10,
  gradX: [0, 1, 2, 3, 4, 5, 6], gradY: [-10, -5, 0, 5, 10], titreX: 'x', titreY: 'f(x)' });
function initF(S, P, id, titre, lignes) {
  S.ajoute(S.fond.objets, `<g>${clipR(P, id)}${P.svg}<g clip-path="url(#${id})">${P.courbe(f, { couleur: TEAL, ep: 3 })}</g></g>`);
  cadres(S, titre, lignes);
}
const PENTES = [{ k: 'a1', x: 1 }, { k: 'a3', x: 3 }, { k: 'a5', x: 5 }];
/* tangente et flèche verte de descente (sens de −f′) au point x de la courbe */
function pente(S, P, x, o = {}) {
  const y = f(x), s = fp(x), X = P.X(x), Y = P.Y(y);
  return S.dessine(`<g>${tangente(P, x, y, s, 48)}${o.fleche !== false && s ? D.fleche(X, Y + 26, X - Math.sign(s) * 58, Y + 26, { couleur: VERT, ep: 3.5 }) : ''}${bille(P, x, y, { r: 7, fond: o.fond || '#fff', k: o.k })}</g>`);
}
const L001 = suite(5, 0.01, 39), L0001 = suite(5, 0.001, 447), L0001c = suite(5, 0.001, 39);
function carnet1(o = {}) {
  let h = H.champ('Fonction', 'x⁴ − 11x³ + 41x² − 61x + 30') + H.champ('Dérivée', '4x³ − 33x² + 82x − 61');
  let c = '';
  if (o.pentes) c += H.table(['x', 'f′(x)', 'on descend'], PENTES.concat(o.x2 ? [{ x: 2 }] : []).map(p => o.pentes.has(p.k) || (p.x === 2 && o.x2 === 'vu')
    ? [String(p.x), n(fp(p.x)), fp(p.x) > 0 ? '← à gauche' : '→ à droite'] : [String(p.x), aTrouver('?'), aTrouver('?')]));
  if (o.regle) c += H.champ('Sens de descente', '−f′(x)', o.regle === 'new' ? 'new' : '');
  if (o.algo) c += H.champ('Un pas', 'x<sub>k+1</sub> = x<sub>k</sub> − α f′(x<sub>k</sub>)', o.algo === 'new' ? 'new' : '');
  if (o.iteres != null) c += H.table(['k', 'x<sub>k</sub>', 'f′(x<sub>k</sub>)'], L001.slice(0, o.iteres + 1).map((x, k) => [String(k), n(x, 4), n(fp(x), 3)]), { nouv: o.iteres });
  if (o.longueurs) c += H.table(['k', 'pas |x<sub>k+1</sub> − x<sub>k</sub>|'], L001.slice(0, 6).map((x, k) => [String(k), n(Math.abs(L001[k + 1] - x), 4)]))
    + H.champ('Arrivée (k = 39)', 'x = 4,3264, f = −6,91');
  if (o.comparer) c += H.table(['α', 'x*', 'f(x*)', 'itérations'], [['0,001', '4,32', '−6,91', o.comparer.has(0) ? '447' : aTrouver('?')], ['0,01', '4,32', '−6,91', o.comparer.has(1) ? '39' : aTrouver('?')]]);
  return H.env('data', 'Le problème', 'minimiser f (diapo 25)', h)
    + (c ? H.env('paquet', 'La descente', 'depuis x₀ = 5', c) : '') + (o.vide ? H.vide(o.vide) : '');
}
const infoPas = (L, a, k) => [[`α = ${n(a)}   ·   k = ${k}`, GRIS, 15], [`x<${k}> = ${n(L[k], 4)}`, ENCRE, 19, 800], [`f(x<${k}>) = ${n(f(L[k]), 2)}`, TEAL, 17, 800]];

JEU.niveau('m7-n1', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'La courbe de f(x) = x⁴ − 11x³ + 41x² − 61x + 30 sur [0, 6], une bille qui descend en escalier, et un cadre d\'information',
  astuce: 'Fais ce que demande « Le cours » sur la figure ; le carnet, à droite, garde ce que tu as trouvé. Flèches ← → pour avancer ou reculer.',
  init: S => initF(S, P1, 'm7c1', 'La fonction du cours (diapo 25)', [FX, FPX]),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le cours 3 cherche le minimum de <b>f(x) = x⁴ − 11x³ + 41x² − 61x + 30</b>. Le prof propose un algorithme <b>itératif</b>
        (diapo 24) : partir d'un point, puis faire décroître f par améliorations successives, en se déplaçant dans une direction de descente.
        <p><b>Ta mission :</b> partir de <b>x₀ = 5</b> et descendre pas à pas jusqu'au fond de la courbe, comme une bille.</p>`,
      panneau: () => carnet1({ vide: 'Le carnet se remplira au fil des étapes.' }),
      async scene(S, r) {
        const g = S.dessine(bille(P1, 5, f(5)));
        if (r.anim) await S.apparait(g, 600);
        info(S, [['Départ : x<0> = 5', GRIS, 16], ['f(5) = 0', ENCRE, 19, 800], ['Où est le fond de la courbe ?', TEAL, 17, 800]], { pas: 36 });
      } },

    { titre: 'Où descendre ?', source: 'Cours 3 · diapo 25',
      cours: [
        { texte: `En un point x, la dérivée f′(x) est la <b>pente</b> de la courbe. Diapo 25 : <b>f(x*) minimum ⇒ f′(x*) = 0</b> ; au fond, la pente est nulle.
            Ailleurs, son signe dit de quel côté ça descend.`,
          faire: 'Clique sur les trois points pour voir la pente.',
          action: { clic: PENTES.map(p => p.k) },
          apres: `Si <b>f′(x) &gt; 0</b>, f monte vers la droite : on descend vers la <b>gauche</b>. Si <b>f′(x) &lt; 0</b>, on descend vers la <b>droite</b>.
            On va toujours dans le sens de <b>−f′(x)</b> : c'est une direction de descente (monde 6).`,
          scene(S, c) {
            PENTES.forEach(p => { if (c.vus.has(p.k)) pente(S, P1, p.x, { fond: ROUGE }); else S.dessine(bille(P1, p.x, f(p.x), { r: 8, fond: '#fff', k: p.k })); });
            const d = PENTES.find(p => p.k === c.dernier);
            info(S, d ? [[`x = ${d.x}`, GRIS, 16], [`f′(${d.x}) = ${n(fp(d.x))}`, ROUGE, 21, 800], [fp(d.x) > 0 ? 'f′ > 0 : descendre à gauche' : 'f′ < 0 : descendre à droite', VERT, 17, 800]]
              : [['Clique sur un point blanc.', GRIS, 16]], { pas: 36 });
          },
          panneau: c => carnet1({ pentes: c.vus, regle: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Un autre point de la courbe : <b>x = 2</b>, où la pente vaut <b>f′(2) = 3</b>.',
      q: { p: 'Dans quel sens faut-il aller pour faire baisser f ?', o: [
        ['Vers la gauche (x diminue)', true, 'f′(2) = 3 &gt; 0 : f monte vers la droite, donc on descend vers la gauche, dans le sens de −f′(2).'],
        ['Vers la droite (x augmente)', false, 'Vers la droite, f monte, puisque f′(2) &gt; 0. On va dans le sens de −f′(2) : vers la gauche.'],
        ['Nulle part : on est au fond', false, 'Au fond, la pente est nulle. Ici f′(2) = 3 ≠ 0.']] },
      panneau: r => carnet1({ pentes: new Set(PENTES.map(p => p.k)), x2: r.repondu ? 'vu' : true, regle: true }),
      scene(S, r) {
        pente(S, P1, 2, { fleche: r.repondu, fond: r.repondu ? ROUGE : '#fff' });
        info(S, [['x = 2', GRIS, 16], ['f′(2) = 3', ROUGE, 21, 800], [r.repondu ? 'f′ > 0 : descendre à gauche' : 'gauche ou droite ?', r.repondu ? VERT : GRIS, 17, 800]], { pas: 36 });
      } },

    { titre: 'Un pas de descente', source: 'Cours 3 · diapos 25 et 26', anim: true,
      cours: [
        { texte: `L'algorithme du prof (diapo 25) fait un pas dans le sens de −f′, de longueur proportionnelle à la pente :
            ${NUM.f('x<sub>k+1</sub> = x<sub>k</sub> − α f′(x<sub>k</sub>),   α &gt; 0')}
            ${H.def('Le pas α :', 'un nombre positif choisi au départ ; k compte les itérations.')}`,
          faire: 'Fais le premier pas, avec α = 0,01.',
          action: { bouton: 'Faire un pas' },
          apres: `x₁ = 5 − 0,01 × 24 = <b>4,76</b> : on est allé vers la gauche (f′(5) &gt; 0), et f est passé de 0 à −4,38.`,
          async scene(S, c) {
            await joue1D(S, P1, c.fait || c.anim ? L001.slice(0, 2) : [5], { id: 'm7c1', anim: c.anim, duree: 1600,
              info: k => k ? [['α = 0,01', GRIS, 15], ['x<1> = x<0> − α f′(x<0>)', ENCRE, 17], ['= 5 − 0,01 × 24 = 4,76', ENCRE, 19, 800], ['f(4,76) = −4,38', TEAL, 17, 800]]
                : [['α = 0,01', GRIS, 15], ['x<0> = 5,  f′(5) = 24', ENCRE, 18, 800], ['x<1> = ?', TEAL, 19, 800]], infoO: { pas: 34 } });
          },
          panneau: c => carnet1({ algo: 'new', iteres: c.fait ? 1 : 0 }) },
        { texte: 'On recommence depuis x₁ avec la même règle. En 4,76 la pente est plus douce : f′(4,76) = 13,02.',
          faire: 'Fais quatre pas de plus.',
          action: { bouton: 'Encore 4 pas' },
          apres: 'Chaque pas suit la même règle. La bille descend la courbe en escalier, comme sur la figure de la diapo 26.',
          async scene(S, c) {
            await joue1D(S, P1, L001.slice(0, c.fait || c.anim ? 6 : 2), { id: 'm7c1', anim: c.anim, depuis: 1, duree: 3000,
              info: k => infoPas(L001, 0.01, k), infoO: { pas: 36 } });
          },
          panneau: c => carnet1({ algo: true, iteres: c.fait ? 5 : 1 }) }],
      texte: 'Retour à la mission. Le prof essaie un pas <b>dix fois plus petit</b> : α = 0,001, toujours depuis x₀ = 5 (f′(5) = 24).',
      q: { p: 'Calcule x₁.', saisie: { verifier: NUM.nombre(4.976, 0.0005, 'x₁ = x₀ − α f′(x₀) = 5 − 0,001 × 24.'), essai: '4,976', aide: 'un nombre, par exemple 4,9',
        ex: 'x₁ = 5 − 0,001 × 24 = 5 − 0,024 = 4,976. Le pas est dix fois plus court qu\'avec α = 0,01 (0,024 au lieu de 0,24).' } },
      panneau: r => carnet1({ algo: true, iteres: 5 }),
      async scene(S, r) {
        await joue1D(S, P1, r.repondu ? L0001.slice(0, 2) : [5], { id: 'm7c1', anim: r.anim, duree: 1200,
          info: k => [['α = 0,001', GRIS, 15], ['x<1> = 5 − 0,001 × 24', ENCRE, 18], [k ? '= 4,976' : '= ?', TEAL, 20, 800]], infoO: { pas: 34 } });
      } },

    { titre: 'Des pas de plus en plus courts', source: 'Cours 3 · diapo 26', anim: true,
      cours: [
        { texte: 'Un pas mesure |x<sub>k+1</sub> − x<sub>k</sub>| = α |f′(x<sub>k</sub>)|. Regarde leur longueur pendant la descente, avec α = 0,01.',
          faire: 'Lance la descente jusqu\'au bout.',
          action: { bouton: 'Descendre' },
          apres: `Près du fond, f′(x<sub>k</sub>) tend vers 0 : les pas raccourcissent d'eux-mêmes, sans changer α. La diapo 26 annonce
            <b>x* = 4,32, f(x*) = −6,91, en 39 itérations</b>.`,
          async scene(S, c) {
            await joue1D(S, P1, c.fait || c.anim ? L001 : [5], { id: 'm7c1', anim: c.anim, duree: 3500, info: k => infoPas(L001, 0.01, k), infoO: { pas: 36 } });
          },
          panneau: c => carnet1({ algo: true, longueurs: c.fait }) }],
      texte: 'Retour à la mission. Près du fond, en <b>x<sub>k</sub> = 4,40</b>, la pente vaut <b>f′(4,40) = 1,656</b>.',
      q: { p: 'Avec α = 0,01, quelle est la longueur du pas suivant ?', saisie: { verifier: NUM.nombre(0.01656, 0.0005, 'Un pas mesure α |f′(x_k)|.'), essai: '0,0166', aide: 'un nombre',
        ex: 'α |f′(4,40)| = 0,01 × 1,656 ≈ 0,0166 : quinze fois moins que le premier pas (0,24), alors que α n\'a pas changé.' } },
      panneau: () => carnet1({ algo: true, longueurs: true }),
      async scene(S, r) {
        await joue1D(S, P1, r.repondu ? [4.4, 4.4 - 0.01 * fp(4.4)] : [4.4], { id: 'm7c1', anim: r.anim, duree: 900,
          info: () => [['x<k> = 4,40', GRIS, 16], ['f′(4,40) = 1,656', ROUGE, 18, 800], [r.repondu ? 'pas : 0,01 × 1,656 ≈ 0,0166' : 'pas : α |f′(x<k>)| = ?', TEAL, 18, 800]], infoO: { pas: 36 } });
      } },

    { titre: 'Petit pas ou grand pas ?', source: 'Cours 3 · diapo 26', anim: true,
      cours: [
        { texte: 'La diapo 26 compare deux pas, depuis le même départ x₀ = 5.',
          faire: 'Lance les deux descentes.',
          action: { bascule: ['α = 0,001', 'α = 0,01'] },
          apres: ['Avec α = 0,001 : x* = 4,32, f(x*) = −6,91, en <b>447 itérations</b> (diapo 26).',
            'Avec α = 0,01 : le <b>même</b> minimum, x* = 4,32, f(x*) = −6,91, en <b>39 itérations</b> seulement.'],
          async scene(S, c) {
            if (c.choix == null) { S.dessine(bille(P1, 5, 0)); info(S, [['Choisis un pas α.', GRIS, 16]]); return; }
            const L = c.choix ? L001 : L0001, a = c.choix ? 0.01 : 0.001;
            await joue1D(S, P1, L, { id: 'm7c1', anim: c.anim, duree: c.choix ? 2600 : 3800,
              info: k => [[`α = ${n(a)}`, GRIS, 16], [`k = ${k}`, ENCRE, 19, 800], [`x<k> = ${n(L[k], 4)}`, ENCRE, 18, 800], [`f(x<k>) = ${n(f(L[k]), 2)}`, TEAL, 17, 800]], infoO: { pas: 34 } });
          },
          panneau: c => carnet1({ algo: true, comparer: c.vus }) }],
      texte: 'Retour à la mission. Un camarade lance <b>α = 0,001</b> depuis x₀ = 5, mais arrête le calcul au bout de <b>39 itérations</b>, comme avec α = 0,01.',
      q: { p: 'Où en est-il ?', colonne: true, o: [
        ['Encore loin du fond, vers x = 4,54 : ses pas sont dix fois plus courts', true, 'Après 39 pas de α = 0,001, le calcul donne x₃₉ = 4,54 et f = −6,38. Il lui faut 447 itérations pour atteindre 4,32.'],
        ['Au minimum x = 4,32 : le nombre d\'itérations ne dépend pas de α', false, 'Avec α = 0,001, il faut 447 itérations (diapo 26), contre 39 avec α = 0,01.'],
        ['Plus bas que 4,32, car un petit pas est plus précis', false, 'Les deux pas mènent au même minimum, x* = 4,32. Après 39 petits pas, il n\'y est pas encore (x ≈ 4,54).']] },
      panneau: () => carnet1({ algo: true, comparer: new Set([0, 1]) }),
      async scene(S, r) {
        await joue1D(S, P1, r.repondu ? L0001c : [5], { id: 'm7c1', anim: r.anim, duree: 2400,
          info: k => [['α = 0,001, 39 itérations', GRIS, 16], [r.repondu ? `x<39> = ${n(L0001c[39], 2)}` : 'x<39> = ?', ENCRE, 19, 800], [r.repondu ? `f(x<39>) = ${n(f(L0001c[39]), 2)}` : '', TEAL, 17, 800], [r.repondu ? 'le fond est en 4,32' : '', GRIS, 15]], infoO: { pas: 34 } });
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais descendre une courbe pas à pas.'
        + H.cle('pour minimiser f, on part de x₀ et on répète <b>x<sub>k+1</sub> = x<sub>k</sub> − α f′(x<sub>k</sub>)</b> (α &gt; 0) : on va dans le sens de −f′, '
          + 'et les pas raccourcissent près du fond, où f′ → 0. Depuis x₀ = 5, on trouve <b>x* = 4,32, f(x*) = −6,91</b> : en 447 itérations avec α = 0,001, en 39 avec α = 0,01.'),
      panneau: () => carnet1({ algo: true, comparer: new Set([0, 1]) }),
      scene(S) {
        S.dessine(`<g clip-path="url(#m7c1)"><path d="${escalierD(P1, L001, f, L001.length - 1)}" stroke="${GRIS}" stroke-width="1.8" stroke-dasharray="5 4" fill="none"/></g>`);
        S.dessine(bille(P1, XS, f(XS)));
        info(S, [['Minimum trouvé', GRIS, 16], ['x* = 4,32', ENCRE, 21, 800], ['f(x*) = −6,91', TEAL, 21, 800]], { pas: 36 });
      } }
  ]
});

/* =========================================================================================================
   m7-n2 · Le pas et le départ (diapos 27 à 30)
   ========================================================================================================= */
const P2 = NUM.plan({ x: 70, y: 20, w: 390, h: 340, xmin: -0.5, xmax: 6.5, ymin: -10, ymax: 35,
  gradX: [0, 1, 2, 3, 4, 5, 6], gradY: [-10, 0, 10, 20, 30], titreX: 'x', titreY: 'f(x)' });
const plan1D = (S, P, id, extra = '') => S.dessine(`<g>${clipR(P, id)}${P.svg}<g clip-path="url(#${id})">${P.courbe(f, { couleur: TEAL, ep: 3 })}${extra}</g></g>`);
const L01 = suite(5, 0.1, 40), L02 = suite(5, 0.2, 4), L1 = suite(5, 1, 3), LX0 = suite(0, 0.01, 150), LX2 = suite(2, 0.01, 150);
const CRIT = [{ k: 'p1', x: XL, nom: 'minimum local' }, { k: 'p2', x: XM, nom: 'maximum local' }, { k: 'p3', x: XS, nom: 'minimum global' }];
function carnet2(o = {}) {
  let h = H.champ('Fonction', 'x⁴ − 11x³ + 41x² − 61x + 30') + H.champ('Un pas', 'x<sub>k+1</sub> = x<sub>k</sub> − α f′(x<sub>k</sub>)');
  let a = '';
  if (o.pas) a += H.table(['α (x₀ = 5)', 'ce qui se passe'], [['0,01', 'converge vers 4,32'], ['0,1', o.pas.has(1) ? 'oscillations' : aTrouver('?')],
    ['1', o.pas.has(2) ? 'divergence' : aTrouver('?')]].concat(o.pas.has(3) ? [['0,2', 'divergence (calcul)']] : []));
  let d = '';
  if (o.departs) d += H.table(['x₀ (α = 0,01)', 'x*', 'f(x*)'], [['5', '4,33', '−6,91'], ['0', o.departs.has(1) ? '1,39' : aTrouver('?'), o.departs.has(1) ? '−1,38' : aTrouver('?')]]
    .concat(o.departs.has(2) ? [['2', '1,39', '−1,38']] : []));
  if (o.crit) d += H.table(['point critique', 'nature'], CRIT.map(p => [n(p.x, 2), o.crit.has(p.k) ? p.nom : aTrouver('?')]));
  if (o.unicite) d += H.champ('f strictement convexe', 'au plus une solution', o.unicite === 'new' ? 'new' : '');
  return H.env('data', 'Le problème', 'diapos 27 à 29', h) + (a ? H.env('paquet', 'Le pas α', 'depuis x₀ = 5', a) : '')
    + (d ? H.env('trame', 'Le départ x₀', 'et les points critiques', d) : '') + (o.vide ? H.vide(o.vide) : '');
}
/* une flèche qui sort du repère, avec son étiquette */
const sortie = (x1, y1, x2, y2, t, tx, ty) => D.fleche(x1, y1, x2, y2, { couleur: ROUGE, ep: 3, pointille: true }) + NUM.etiquette(tx, ty, t, ROUGE, { taille: 13 });

JEU.niveau('m7-n2', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'La courbe de f sur [0, 6], des descentes en escalier avec différents pas α et départs x₀, et un cadre d\'information',
  astuce: 'Fais ce que demande « Le cours » sur la figure ; le carnet, à droite, garde ce que tu as trouvé. Flèches ← → pour avancer ou reculer.',
  init: S => cadres(S, 'Sensibilité aux paramètres (diapo 27)', [FX, FPX]),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Au niveau 1, la descente depuis x₀ = 5 marchait avec α = 0,001 et α = 0,01. Le prof pose deux questions :
        <b>comment choisir le pas α ?</b> (diapo 27) et <b>la valeur initiale x₀ ?</b> (diapo 28).
        <p><b>Ta mission :</b> tester des pas plus grands, un autre départ, et comprendre ce que la descente trouve vraiment.</p>`,
      panneau: () => carnet2({ vide: 'Le carnet se remplira au fil des étapes.' }),
      async scene(S, r) {
        plan1D(S, P1, 'm7c2');
        const g = S.dessine(bille(P1, 5, 0));
        if (r.anim) await S.apparait(g, 600);
        info(S, [['Départ : x<0> = 5', GRIS, 16], ['α = ?', ENCRE, 20, 800], ['x<0> = ?', ENCRE, 20, 800]], { pas: 36 });
      } },

    { titre: 'Un pas trop grand', source: 'Cours 3 · diapo 27', anim: true,
      cours: [
        { texte: 'Diapo 27 : même départ x₀ = 5, mais un pas dix fois plus grand qu\'au niveau 1, <b>α = 0,1</b>.',
          faire: 'Compare α = 0,01 et α = 0,1.',
          action: { bascule: ['α = 0,01', 'α = 0,1'] },
          apres: ['α = 0,01 : la bille descend sans dépasser le fond (niveau 1).',
            `α = 0,1 : x₁ = 5 − 0,1 × 24 = 2,6, puis la suite remonte… et saute d'un côté à l'autre du minimum, entre 4,105 et 4,483, sans jamais s'arrêter :
              ce sont les <b>oscillations autour du minimum</b> de la diapo.`],
          async scene(S, c) {
            plan1D(S, P1, 'm7c2');
            if (c.choix == null) { S.dessine(bille(P1, 5, 0)); info(S, [['Choisis un pas α.', GRIS, 16]]); return; }
            const L = c.choix ? L01 : L001;
            await joue1D(S, P1, L, { id: 'm7c2', anim: c.anim, duree: 3600,
              info: k => [[`α = ${c.choix ? '0,1' : '0,01'}   ·   k = ${k}`, GRIS, 16], [`x<k> = ${n(L[k], 3)}`, ENCRE, 19, 800],
                c.choix && k >= 36 ? ['x saute : 4,105 ↔ 4,483', ROUGE, 17, 800] : null], infoO: { pas: 34 } });
          },
          panneau: c => carnet2({ pas: new Set(c.vus.has(1) ? [1] : []) }) }],
      texte: 'Retour à la mission. Avec α = 0,1, le calcul arrive en <b>x₇ = 4,497</b>, juste à droite du minimum (4,33). La pente y vaut <b>f′(x₇) = 4,17</b>.',
      q: { p: 'Calcule x₈.', saisie: { verifier: NUM.nombre(4.0801, 0.002, 'x₈ = x₇ − α f′(x₇) = 4,497 − 0,1 × 4,17.'), essai: '4,08', aide: 'un nombre',
        ex: 'x₈ = 4,497 − 0,1 × 4,17 = 4,497 − 0,417 = 4,08 : on saute <b>par-dessus</b> le minimum, de l\'autre côté. Le pas (0,417) est plus long que la distance au fond (0,17).' } },
      panneau: () => carnet2({ pas: new Set([1]) }),
      async scene(S, r) {
        plan1D(S, P1, 'm7c2');
        await joue1D(S, P1, r.repondu ? L01.slice(7, 9) : [L01[7]], { id: 'm7c2', anim: r.anim, duree: 1200,
          info: k => [['α = 0,1', GRIS, 16], ['x<7> = 4,497   f′(x<7>) = 4,17', ENCRE, 17, 800], [k ? 'x<8> = 4,08 : de l\'autre côté' : 'x<8> = ?', TEAL, 18, 800]], infoO: { pas: 34 } });
      } },

    { titre: 'Beaucoup trop grand', source: 'Cours 3 · diapo 27', anim: true,
      cours: [
        { texte: 'Diapo 27 encore : <b>α = 1</b>, toujours depuis x₀ = 5.',
          faire: 'Lance la descente avec α = 1.',
          action: { bouton: 'Lancer' },
          apres: `x₁ = 5 − 1 × 24 = −19, x₂ = 40 949, x₃ ≈ −2,7 × 10¹⁴ : les itérés s'éloignent de plus en plus. La suite <b>diverge</b> : elle ne s'approche d'aucun minimum.`,
          async scene(S, c) {
            plan1D(S, P1, 'm7c2');
            const fin = c.fait || c.anim, g = S.dessine(bille(P1, 5, 0)), gi = S.dessine('<g></g>');
            const lignes = m => [['α = 1', GRIS, 16], m >= 1 ? ['x<1> = 5 − 1 × 24 = −19', ENCRE, 18, 800] : ['x<1> = ?', ENCRE, 18, 800],
              m >= 2 ? ['x<2> = 40 949', ENCRE, 18, 800] : null, m >= 3 ? ['x<3> ≈ −2,7 × 10¹⁴', ENCRE, 18, 800] : null, m >= 3 ? ['la suite diverge', ROUGE, 18, 800] : null];
            if (!fin) { gi.innerHTML = lignesSVG(lignes(0), { pas: 32 }); return; }
            const fl = [sortie(P1.X(5), P1.Y(0), P1.X(0) + 4, P1.Y(0), 'x₁ = −19 ←', P1.X(1.3), P1.Y(7.5)),
              sortie(P1.X(0.2), P1.Y(-1.5), P1.X(6) - 4, P1.Y(-1.5), 'x₂ = 40 949 →', P1.X(4.4), P1.Y(7.5))];
            if (!c.anim) { g.remove(); S.dessine(fl.join('')); gi.innerHTML = lignesSVG(lignes(3), { pas: 32 }); return; }
            gi.innerHTML = lignesSVG(lignes(0), { pas: 32 });
            await S.tween(900, k => g.setAttribute('transform', `translate(${(P1.X(0) - P1.X(5)) * k} 0)`)); g.remove();
            const a = S.dessine(fl[0]); gi.innerHTML = lignesSVG(lignes(1), { pas: 32 }); await S.apparait(a, 300); await S.pause(500);
            const b = S.dessine(fl[1]); gi.innerHTML = lignesSVG(lignes(2), { pas: 32 }); await S.apparait(b, 300); await S.pause(600);
            gi.innerHTML = lignesSVG(lignes(3), { pas: 32 });
          },
          panneau: c => carnet2({ pas: new Set(c.fait ? [1, 2] : [1]) }) }],
      texte: 'Retour à la mission. La diapo 27 teste aussi <b>α = 0,2</b>, depuis x₀ = 5 (f′(5) = 24).',
      q: { p: 'Calcule x₁.', saisie: { verifier: NUM.nombre(0.2, 0.001, 'x₁ = x₀ − α f′(x₀) = 5 − 0,2 × 24.'), essai: '0,2', aide: 'un nombre',
        ex: `x₁ = 5 − 0,2 × 24 = 5 − 4,8 = 0,2. Puis x₂ = 0,2 − 0,2 × f′(0,2) = 0,2 + 0,2 × 45,89 = 9,38, et x₃ = −211,5 : la suite <b>diverge</b>.
          <b>Attention, erreur de la diapo 27</b> : elle annonce pour α = 0,2 « convergence vers le minimum local » ; le calcul donne une divergence.` } },
      panneau: r => carnet2({ pas: new Set(r.repondu ? [1, 2, 3] : [1, 2]) }),
      async scene(S, r) {
        plan1D(S, P1, 'm7c2');
        if (!r.repondu) { S.dessine(bille(P1, 5, 0)); info(S, [['α = 0,2', GRIS, 16], ['x<1> = 5 − 0,2 × 24 = ?', ENCRE, 18, 800]], { pas: 34 }); return; }
        const g = S.dessine(`<g>${D.fleche(P1.X(5), P1.Y(0), P1.X(0.2), P1.Y(9.4), { couleur: ROUGE, ep: 3, pointille: true })}${NUM.etiquette(P1.X(1.6), P1.Y(8.2), 'x₁ = 0,2 ; f(0,2) = 19,4 ↑', ROUGE, { taille: 13 })}</g>`);
        if (r.anim) await S.apparait(g, 400);
        info(S, [['α = 0,2', GRIS, 16], ['x<1> = 0,2', ENCRE, 18, 800], ['x<2> = 9,38', ENCRE, 18, 800], ['x<3> = −211,5', ENCRE, 18, 800], ['la suite diverge', ROUGE, 18, 800], ['diapo 27 : « convergence » ✗', GRIS, 15]], { pas: 30 });
      } },

    { titre: 'Le point de départ', source: 'Cours 3 · diapo 28', anim: true,
      cours: [
        { texte: 'Diapo 28 : on garde <b>α = 0,01</b>, mais on part de <b>x₀ = 0</b>.',
          faire: 'Compare les départs x₀ = 5 et x₀ = 0.',
          action: { bascule: ['x₀ = 5', 'x₀ = 0'] },
          apres: ['Depuis x₀ = 5 : x* = 4,33, f(x*) = −6,91 : le <b>minimum global</b>.',
            'Depuis x₀ = 0 : f′(0) = −61 &lt; 0, on part vers la droite… et on s\'arrête en x* = 1,39, f(x*) = −1,38 : un <b>minimum local</b> seulement (diapo 28). La descente ne franchit pas la bosse.'],
          async scene(S, c) {
            plan1D(S, P2, 'm7c2b');
            if (c.choix == null) { S.dessine(bille(P2, 5, 0) + bille(P2, 0, 30)); info(S, [['Choisis un départ.', GRIS, 16]]); return; }
            const L = c.choix ? LX0 : L001;
            await joue1D(S, P2, L, { id: 'm7c2b', anim: c.anim, duree: 3000,
              info: k => [[`x<0> = ${c.choix ? 0 : 5}, α = 0,01   ·   k = ${k}`, GRIS, 15], [`x<k> = ${n(L[k], 2)}`, ENCRE, 19, 800], [`f(x<k>) = ${n(f(L[k]), 2)}`, TEAL, 18, 800],
                k === L.length - 1 ? [c.choix ? 'minimum local' : 'minimum global', c.choix ? AMBRE : VERT, 18, 800] : null], infoO: { pas: 34 } });
          },
          panneau: c => carnet2({ pas: new Set([1, 2, 3]), departs: new Set(c.vus.has(1) ? [1] : []) }) }],
      texte: 'Retour à la mission. Un nouveau départ : <b>x₀ = 2</b>, avec α = 0,01. Au niveau 1, tu as vu que f′(2) = 3.',
      q: { p: 'Où la descente s\'arrête-t-elle ? (tu peux cliquer sur un minimum)', colonne: true, o: [
        ['Au minimum local, x* = 1,39', true, 'f′(2) = 3 &gt; 0 : on part vers la gauche, du côté du creux de 1,39. Le calcul donne x* = 1,39, f(x*) = −1,38.', 'm1'],
        ['Au minimum global, x* = 4,33', false, 'Pour aller en 4,33, il faudrait partir vers la droite et passer la bosse (en 2,53). Or f′(2) &gt; 0 : on part vers la gauche.', 'm2'],
        ['Elle reste en x₀ = 2', false, 'La descente ne s\'arrête que là où f′ ≈ 0. Ici f′(2) = 3.']] },
      panneau: r => carnet2({ pas: new Set([1, 2, 3]), departs: new Set(r.repondu ? [1, 2] : [1]) }),
      async scene(S, r) {
        plan1D(S, P2, 'm7c2b');
        S.dessine(`<g data-k="m1">${bille(P2, XL, f(XL), { r: 9, fond: '#fff', couleur: AMBRE })}</g><g data-k="m2">${bille(P2, XS, f(XS), { r: 9, fond: '#fff', couleur: VERT })}</g>`);
        await joue1D(S, P2, r.repondu ? LX2 : [2], { id: 'm7c2b', anim: r.anim, duree: 2400,
          info: k => [['x<0> = 2, α = 0,01', GRIS, 16], ['f′(2) = 3', ROUGE, 18, 800], [r.repondu ? `arrivée : x* = ${n(LX2[k], 2)}` : 'arrivée : ?', ENCRE, 18, 800]], infoO: { pas: 34 } });
      } },

    { titre: 'Point critique', source: 'Cours 3 · diapo 29',
      cours: [
        { texte: `${H.def('Point critique :', 'un point x* où f′(x*) = 0.')} Condition nécessaire du 1er ordre (diapo 29) : si f est différentiable, continue et coercive,
            et si x* est un minimum (global ou local), alors <b>f′(x*) = 0</b>.`,
          faire: 'Clique sur les trois points où f′ s\'annule.',
          action: { clic: CRIT.map(p => p.k) },
          apres: `Les trois sont des points critiques : un minimum local (1,39), un <b>maximum local</b> (2,53) et le minimum global (4,33).
            Un point critique n'est donc pas forcément un minimum global (diapo 29).`,
          scene(S, c) {
            plan1D(S, P1, 'm7c2');
            CRIT.forEach(p => S.dessine(`<g>${c.vus.has(p.k) ? tangente(P1, p.x, f(p.x), 0, 40) : ''}${bille(P1, p.x, f(p.x), { r: 8, fond: c.vus.has(p.k) ? ROUGE : '#fff', k: p.k })}</g>`));
            const d = CRIT.find(p => p.k === c.dernier);
            info(S, d ? [[`x = ${n(d.x, 2)} : f′(x) = 0`, ENCRE, 18, 800], [`f(x) = ${n(f(d.x), 2)}`, TEAL, 18, 800], [d.nom, d.k === 'p2' ? ROUGE : d.k === 'p1' ? AMBRE : VERT, 19, 800]]
              : [['Clique sur un point blanc.', GRIS, 16]], { pas: 36 });
          },
          panneau: c => carnet2({ pas: new Set([1, 2, 3]), departs: new Set([1, 2]), crit: c.vus }) },
        { texte: 'Unicité (diapo 29) : si f est <b>strictement convexe</b>, le problème de minimisation admet <b>au plus une</b> solution.',
          faire: 'Compare f avec une fonction strictement convexe.',
          action: { bascule: ['f du cours', 'g(x) = (x − 3)²'] },
          apres: ['f n\'est pas convexe : trois points critiques, dont deux minima.', 'g(x) = (x − 3)² est strictement convexe : un seul point critique, x = 3, et un seul minimum.'],
          scene(S, c) {
            S.dessine(`<g>${clipR(P1, 'm7c2')}${P1.svg}<g clip-path="url(#m7c2)">${P1.courbe(f, { couleur: TEAL, ep: c.choix === 1 ? 1.5 : 3 })}${c.choix === 1 ? P1.courbe(x => (x - 3) ** 2, { couleur: VIOLET, ep: 3.5 }) : ''}</g></g>`);
            if (c.choix === 1) S.dessine(bille(P1, 3, 0, { fond: VIOLET }));
            else CRIT.forEach(p => S.dessine(bille(P1, p.x, f(p.x), { r: 7, fond: ROUGE })));
            info(S, c.choix == null ? [['Choisis une fonction.', GRIS, 16]] : c.choix ? [['g(x) = (x − 3)²', VIOLET, 19, 800], ['g′(x) = 2(x − 3) = 0 ⇒ x = 3', ENCRE, 17], ['un seul minimum', VERT, 18, 800]]
              : [['f : trois points critiques', TEAL, 18, 800], ['deux minima', ENCRE, 17]], { pas: 36 });
          },
          panneau: c => carnet2({ pas: new Set([1, 2, 3]), departs: new Set([1, 2]), crit: new Set(CRIT.map(p => p.k)), unicite: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Depuis x₀ = 0, la descente s\'arrête en <b>x* = 1,39</b>, où f′(x*) = 0.',
      q: { p: 'Peut-on conclure que x* = 1,39 minimise f ?', colonne: true, o: [
        ['Non : f′(x*) = 0 dit seulement que c\'est un point critique ; ici un minimum local, car f(4,33) = −6,91 &lt; f(1,39) = −1,38', true,
          'La diapo 29 va dans un seul sens : un minimum vérifie f′ = 0. Un point où f′ = 0 peut être un minimum local, un maximum local… ou le minimum global.'],
        ['Oui : f′(x*) = 0 prouve que x* est le minimum', false, 'C\'est le sens inverse de la diapo 29 : un minimum vérifie f′ = 0, mais un point où f′ = 0 peut être un minimum local ou un maximum local.'],
        ['Oui, car f est strictement convexe : un seul minimum', false, 'f a deux minima (1,39 et 4,33) : elle n\'est pas strictement convexe.']] },
      panneau: () => carnet2({ pas: new Set([1, 2, 3]), departs: new Set([1, 2]), crit: new Set(CRIT.map(p => p.k)), unicite: true }),
      scene(S, r) {
        plan1D(S, P1, 'm7c2');
        S.dessine(bille(P1, XL, f(XL), { fond: AMBRE }) + (r.repondu ? bille(P1, XS, f(XS), { fond: VERT }) : ''));
        info(S, [['x* = 1,39 : f′(x*) = 0', ENCRE, 18, 800], ['f(1,39) = −1,38', AMBRE, 18, 800], r.repondu ? ['f(4,33) = −6,91 : plus bas', VERT, 18, 800] : ['minimum de f ?', GRIS, 16]], { pas: 36 });
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais régler le pas et le départ d\'une descente. La diapo 30 renvoie à l\'exercice 3, sur Moodle.'
        + H.cle('le pas α doit être bien choisi : trop petit, la descente est lente (447 itérations) ; trop grand, elle <b>oscille</b> (α = 0,1) ou <b>diverge</b> '
          + '(α = 1, et α = 0,2 d\'après le calcul). Le départ x₀ décide du minimum atteint (x₀ = 0 → minimum local 1,39). La descente s\'arrête sur un '
          + '<b>point critique</b> (f′ = 0), pas forcément le minimum global ; si f est strictement convexe, il y a au plus une solution.'),
      panneau: () => carnet2({ pas: new Set([1, 2, 3]), departs: new Set([1, 2]), crit: new Set(CRIT.map(p => p.k)), unicite: true }),
      scene(S) {
        plan1D(S, P1, 'm7c2');
        CRIT.forEach(p => S.dessine(bille(P1, p.x, f(p.x), { r: 7, fond: p.k === 'p2' ? ROUGE : p.k === 'p1' ? AMBRE : VERT })));
        info(S, [['α : ni trop petit, ni trop grand', ENCRE, 17, 800], ['x<0> : décide du minimum', ENCRE, 17, 800], ['f′ = 0 : point critique', TEAL, 17, 800]], { pas: 36 });
      } }
  ]
});

/* =========================================================================================================
   m7-n3 · La méthode de Newton (diapos 31 à 33)
   ========================================================================================================= */
const PD = NUM.plan({ x: 70, y: 20, w: 390, h: 340, xmin: 0, xmax: 5.5, ymin: -15, ymax: 30,
  gradX: [0, 1, 2, 3, 4, 5], gradY: [-10, 0, 10, 20, 30], titreX: 'x', titreY: 'f′(x)' });
const PT = NUM.plan({ x: 70, y: 20, w: 390, h: 340, xmin: 3.6, xmax: 5.4, ymin: -8, ymax: 4,
  gradX: [4, 4.5, 5], gradY: [-8, -4, 0, 4], titreX: 'x', titreY: 'f(x)' });
const N5 = newton(5, 4), N1 = newton(1, 3), N3 = newton(3, 2);
const planD = S => S.dessine(`<g>${clipR(PD, 'm7c3')}${PD.svg}<g clip-path="url(#m7c3)">${PD.courbe(fp, { couleur: VIOLET, ep: 3 })}</g>${[XL, XM, XS].map(x => `<circle cx="${PD.X(x)}" cy="${PD.Y(0)}" r="4.5" fill="#fff" stroke="${VIOLET}" stroke-width="2.5"/>`).join('')}</g>`);
const planT = (S, extra = '') => S.dessine(`<g>${clipR(PT, 'm7c3t')}${PT.svg}<g clip-path="url(#m7c3t)">${PT.courbe(f, { couleur: TEAL, ep: 3 })}${extra}</g></g>`);
/* une itération de Newton sur la courbe de f′ : point, tangente, x_{k+1} sur l'axe, trait vers la courbe */
function iterNewton(P, xk, o = {}) {
  const yk = fp(xk), s = fpp(xk), x1 = xk - yk / s;
  return `<g opacity="${o.pale ? .45 : 1}"><g clip-path="url(#m7c3)">${P.droite(-s, 1, yk - s * xk, { couleur: ROUGE, ep: o.pale ? 2 : 3 })}
    <path d="M${P.X(x1)} ${P.Y(0)}V${P.Y(fp(x1))}" stroke="${GRIS}" stroke-width="1.6" stroke-dasharray="5 4"/></g>
    <circle cx="${P.X(xk)}" cy="${P.Y(yk)}" r="6" fill="${ORANGE}" stroke="${ENCRE}" stroke-width="2"/>
    ${P.dans(x1, 0) ? `<circle cx="${P.X(x1)}" cy="${P.Y(0)}" r="6.5" fill="${ROUGE}" stroke="${ENCRE}" stroke-width="2"/>` : ''}</g>`;
}
async function joueNewton(S, L, o = {}) {
  const g = S.dessine('<g></g>'), gi = S.dessine('<g></g>');
  const poser = m => { g.innerHTML = L.slice(0, m).map((x, i) => iterNewton(PD, x, { pale: i < m - 1 })).join(''); if (o.info) gi.innerHTML = lignesSVG(o.info(m), o.infoO); };
  const T = L.length - 1, t0 = o.depuis ?? 0;
  if (!o.anim) { poser(T); return; }
  for (let m = t0; m <= T; m++) { poser(m); if (m < T) await S.pause(m === t0 ? 350 : 950); }
}
function carnet3(o = {}) {
  let h = H.champ('Fonction', 'x⁴ − 11x³ + 41x² − 61x + 30') + H.champ('f′(x)', '4x³ − 33x² + 82x − 61') + H.champ('f″(x)', '12x² − 66x + 82');
  let c = '';
  if (o.formule) c += H.champ('Newton', 'x<sub>k+1</sub> = x<sub>k</sub> − f′(x<sub>k</sub>) / f″(x<sub>k</sub>)', o.formule === 'new' ? 'new' : '');
  if (o.iteres != null) c += H.table(['k', 'x<sub>k</sub>', 'écart au minimum'], N5.slice(0, o.iteres + 1).map((x, k) => [String(k), n(x, 4), Math.abs(x - XS) < 1e-5 ? n(Math.abs(x - XS) * 1e7, 0) + ' × 10⁻⁷' : n(Math.abs(x - XS), 5)]));
  if (o.taylor) c += H.champ('Taylor', 'q(x) = f(x<sub>k</sub>) + f′(x<sub>k</sub>)(x − x<sub>k</sub>) + f″(x<sub>k</sub>)(x − x<sub>k</sub>)²/2', o.taylor === 'new' ? 'new' : '')
    + H.champ('Minimum de q', 'q′(x) = 0 ⇒ x = x<sub>k+1</sub>');
  if (o.cond) c += H.champ('f″ &gt; 0', 'convergence quadratique') + H.champ('f″ &lt; 0', 'ne converge pas (vers un minimum)', o.cond === 'new' ? 'new' : '');
  if (o.alpha) c += H.champ('Pas de Newton', 'α = 1 / f″(x<sub>k</sub>)', o.alpha === 'new' ? 'new' : '');
  return H.env('data', 'Le problème', 'un zéro de f′', h) + (c ? H.env('paquet', 'Newton', 'diapos 31 à 33', c) : '') + (o.vide ? H.vide(o.vide) : '');
}

JEU.niveau('m7-n3', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'La courbe de f′ avec les tangentes de la méthode de Newton, ou la courbe de f avec son approximation de Taylor q, et un cadre d\'information',
  astuce: 'Fais ce que demande « Le cours » sur la figure ; le carnet, à droite, garde ce que tu as trouvé. Flèches ← → pour avancer ou reculer.',
  init: S => cadres(S, 'Méthode de Newton (diapo 31)', [FPX, FSX]),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `La descente à pas fixe demande 39 ou 447 itérations. Le prof présente l'une des méthodes les plus connues pour <b>trouver un zéro de la dérivée</b>
        (et donc potentiellement un minimum de f) : la <b>méthode de Newton</b> (diapo 31).
        <p><b>Ta mission :</b> calculer ses itérés depuis x₀ = 5, et savoir quand elle marche.</p>`,
      panneau: () => carnet3({ vide: 'Le carnet se remplira au fil des étapes.' }),
      async scene(S, r) {
        planD(S);
        const g = S.dessine(`<circle cx="${PD.X(5)}" cy="${PD.Y(fp(5))}" r="7" fill="${ORANGE}" stroke="${ENCRE}" stroke-width="2"/>`);
        if (r.anim) await S.apparait(g, 600);
        info(S, [['La courbe violette : y = f′(x)', VIOLET, 16, 800], ['ses zéros (cercles) : f′(x) = 0', ENCRE, 16], ['départ : x<0> = 5, f′(5) = 24', GRIS, 16]], { pas: 36 });
      } },

    { titre: 'La tangente à f′', source: 'Cours 3 · diapo 31', anim: true,
      cours: [
        { texte: `Un minimum de f est un point où la courbe y = f′(x) coupe l'axe des abscisses. Newton : la <b>tangente</b> à cette courbe en x<sub>k</sub>
            coupe l'axe en <b>x<sub>k+1</sub></b>. Sa pente est la dérivée de f′, f″ (f au moins de classe C²).`,
          faire: 'Trace la tangente en x₀ = 5.',
          action: { bouton: 'Tracer la tangente' },
          apres: `La tangente y = 24 + 52(x − 5) coupe l'axe en x₁ = 5 − 24/52 = <b>4,5385</b>. D'où les itérés de la diapo 31 :
            ${NUM.f(`x<sub>k+1</sub> = x<sub>k</sub> − ${NUM.frac('f′(x<sub>k</sub>)', 'f″(x<sub>k</sub>)')}`)}`,
          async scene(S, c) {
            planD(S);
            if (!c.fait && !c.anim) { S.dessine(`<circle cx="${PD.X(5)}" cy="${PD.Y(24)}" r="7" fill="${ORANGE}" stroke="${ENCRE}" stroke-width="2"/>`); info(S, [['x<0> = 5', GRIS, 16], ['f′(5) = 24, f″(5) = 52', ENCRE, 18, 800]], { pas: 36 }); return; }
            const g = S.dessine(iterNewton(PD, 5));
            info(S, [['x<0> = 5', GRIS, 16], ['f′(5) = 24, f″(5) = 52', ENCRE, 18, 800], ['x<1> = 5 − 24/52 = 4,5385', ROUGE, 18, 800]], { pas: 36 });
            if (c.anim) await S.apparait(g, 900);
          },
          panneau: c => carnet3({ formule: c.fait ? 'new' : false, iteres: c.fait ? 1 : 0 }) },
        { texte: 'On recommence depuis x₁, avec la tangente en x₁, et ainsi de suite.',
          faire: 'Fais trois itérations de plus.',
          action: { bouton: 'Itérer' },
          apres: 'x₄ = 4,3263 : le zéro de f′, donc le minimum trouvé au niveau 1, en <b>4 itérations</b> (la descente à pas fixe α = 0,01 en faisait 39).',
          async scene(S, c) {
            planD(S);
            await joueNewton(S, c.fait || c.anim ? N5 : N5.slice(0, 2), { anim: c.anim, depuis: 1,
              info: m => [[`k = ${m}`, GRIS, 16], [`x<${m}> = ${n(N5[m], 4)}`, ROUGE, 20, 800], [m === 4 ? 'zéro de f′ : le minimum' : '', VERT, 17, 800]], infoO: { pas: 36 } });
          },
          panneau: c => carnet3({ formule: true, iteres: c.fait ? 4 : 1 }) }],
      texte: 'Retour à la mission. Pour atteindre le minimum local, on part de <b>x₀ = 1</b> : f′(1) = −8 et f″(1) = 28.',
      q: { p: 'Calcule x₁ par la méthode de Newton.', saisie: { verifier: NUM.nombre(9 / 7, 0.001, 'x₁ = x₀ − f′(x₀)/f″(x₀) = 1 − (−8)/28.'), essai: '1,2857', aide: 'un nombre ou une fraction',
        ex: 'x₁ = 1 − (−8)/28 = 1 + 0,2857 = 1,2857 (= 9/7). Les itérés suivants : 1,3812 ; 1,3926 ; 1,3927, le minimum local.' } },
      panneau: () => carnet3({ formule: true, iteres: 4 }),
      async scene(S, r) {
        planD(S);
        await joueNewton(S, r.repondu ? N1 : [1], { anim: r.anim, depuis: 1,
          info: m => [['x<0> = 1 : f′(1) = −8, f″(1) = 28', ENCRE, 17, 800], [r.repondu ? `x<${m}> = ${n(N1[m], 4)}` : 'x<1> = ?', ROUGE, 20, 800]], infoO: { pas: 36 } });
      } },

    { titre: 'Le développement de Taylor', source: 'Cours 3 · diapo 32', anim: true,
      cours: [
        { texte: `Autre lecture de Newton (diapo 32) : autour de x<sub>k</sub>, on approche f par une <b>forme quadratique</b>, son développement de Taylor :
            ${NUM.f('q(x) = f(x<sub>k</sub>) + f′(x<sub>k</sub>)(x − x<sub>k</sub>) + f″(x<sub>k</sub>) (x − x<sub>k</sub>)²/2')}`,
          faire: 'Trace q autour de x₀ = 5.',
          action: { bouton: 'Tracer q' },
          apres: `On minimise q : q′(x) = f′(x<sub>k</sub>) + f″(x<sub>k</sub>)(x − x<sub>k</sub>) = 0 donne x = x<sub>k</sub> − f′(x<sub>k</sub>)/f″(x<sub>k</sub>).
            <b>Le minimum de q est x<sub>k+1</sub></b>, ici 4,5385. Newton remplace f par q, va au fond de q, puis recommence.`,
          async scene(S, c) {
            const q = x => 24 * (x - 5) + 26 * (x - 5) ** 2, x1 = 5 - 24 / 52;
            planT(S);
            S.dessine(bille(PT, 5, 0, { r: 7 }));
            info(S, [['autour de x<0> = 5 : f(5) = 0', GRIS, 16], ['q(x) = 24(x − 5) + 26(x − 5)²', AMBRE, 17, 800],
              c.fait || c.anim ? ['fond de q : x = 4,5385', ROUGE, 18, 800] : null, c.fait || c.anim ? ['q = −5,54 ; f(4,5385) = −6,38', GRIS, 15] : null], { pas: 36 });
            if (!c.fait && !c.anim) return;
            const g = S.dessine(`<g><g clip-path="url(#m7c3t)">${PT.courbe(q, { couleur: AMBRE, ep: 3, pointille: true })}</g>
              <path d="M${PT.X(x1)} ${PT.Y(q(x1))}V${PT.Y(f(x1))}" stroke="${GRIS}" stroke-width="1.6" stroke-dasharray="4 4"/>
              <circle cx="${PT.X(x1)}" cy="${PT.Y(q(x1))}" r="6.5" fill="${ROUGE}" stroke="${ENCRE}" stroke-width="2"/>
              <circle cx="${PT.X(x1)}" cy="${PT.Y(f(x1))}" r="5" fill="${TEAL}" stroke="${ENCRE}" stroke-width="1.5"/></g>`);
            if (c.anim) await S.apparait(g, 1000);
          },
          panneau: c => carnet3({ formule: true, iteres: 4, taylor: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Newton prend pour x<sub>k+1</sub> le point où q′(x) = 0. Et q″(x) = f″(x<sub>k</sub>) (diapo 32).',
      q: { p: 'À quelle condition ce point est-il un minimum de q (et pas un maximum) ?', o: [
        ['f″(x<sub>k</sub>) &gt; 0', true, 'q″ = f″(x<sub>k</sub>) &gt; 0 : la parabole q est tournée vers le haut, son point q′ = 0 est un minimum. C\'est le cas en x₀ = 5 : f″(5) = 52.'],
        ['f′(x<sub>k</sub>) &gt; 0', false, 'f′(x<sub>k</sub>) est la pente de q en x<sub>k</sub>, pas sa courbure. C\'est q″ = f″(x<sub>k</sub>) qui dit si q est tournée vers le haut.'],
        ['f(x<sub>k</sub>) &gt; 0', false, 'f(x<sub>k</sub>) déplace q vers le haut ou vers le bas sans changer sa forme. Sa courbure est q″ = f″(x<sub>k</sub>).']] },
      panneau: () => carnet3({ formule: true, iteres: 4, taylor: true }),
      scene(S, r) {
        const q = x => 24 * (x - 5) + 26 * (x - 5) ** 2;
        planT(S, PT.courbe(q, { couleur: AMBRE, ep: 3, pointille: true }));
        S.dessine(bille(PT, 5, 0, { r: 7 }));
        info(S, [['q(x) = 24(x − 5) + 26(x − 5)²', AMBRE, 17, 800], ['q″(x) = f″(5) = 52', ENCRE, 18, 800], [r.repondu ? '52 > 0 : q tournée vers le haut' : 'q″ > 0 ou q″ < 0 ?', r.repondu ? VERT : GRIS, 17, 800]], { pas: 36 });
      } },

    { titre: 'Quand f″ < 0', source: 'Cours 3 · diapo 33', anim: true,
      cours: [
        { texte: 'Diapo 33 : la méthode est <b>efficace si f″(x) &gt; 0</b> pour tout x : la convergence est alors <b>quadratique</b>. Par contre, elle <b>ne converge pas si f″(x) &lt; 0</b>.',
          faire: 'Compare deux départs.',
          action: { bascule: ['x₀ = 5 (f″ = 52)', 'x₀ = 3 (f″ = −8)'] },
          apres: ['Les écarts au minimum : 0,67 ; 0,21 ; 0,031 ; 0,00084 ; 0,0000006. Chaque écart est à peu près le <b>carré</b> du précédent : c\'est la convergence quadratique.',
            'f″(3) &lt; 0 : q est tournée vers le bas. x₁ = 3 − (−4)/(−8) = 2,5, puis 2,531 : Newton trouve bien un zéro de f′… mais c\'est le <b>maximum local</b> de f (2,53), pas un minimum.'],
          async scene(S, c) {
            planD(S);
            if (c.choix == null) { info(S, [['Choisis un départ.', GRIS, 16]]); return; }
            const L = c.choix ? N3 : N5;
            await joueNewton(S, L, { anim: c.anim,
              info: m => [[`x<0> = ${c.choix ? 3 : 5} : f″(x<0>) = ${c.choix ? '−8' : '52'}`, c.choix ? ROUGE : VERT, 17, 800], [`x<${m}> = ${n(L[m], 4)}`, ENCRE, 19, 800],
                c.choix ? (m === L.length - 1 ? ['zéro de f′ en 2,53 : un maximum !', ROUGE, 17, 800] : null) : [`écart : ${m === 4 ? '6 × 10⁻⁷' : n(Math.abs(L[m] - XS), 5)}`, GRIS, 16]], infoO: { pas: 36 } });
          },
          panneau: c => carnet3({ formule: true, iteres: 4, taylor: true, cond: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Départ <b>x₀ = 3,5</b>, tout près du minimum 4,33 : f′(3,5) = −6,75 et f″(3,5) = −2.',
      q: { p: 'La méthode de Newton y mène-t-elle au minimum 4,33 ?', colonne: true, o: [
        ['Non : f″(3,5) &lt; 0, et x₁ = 3,5 − (−6,75)/(−2) = 0,125 part loin, du mauvais côté', true, 'f″(3,5) &lt; 0 : q est tournée vers le bas. x₁ = 3,5 − 3,375 = 0,125 : on s\'éloigne de 4,33, alors que f descend vers la droite (f′(3,5) &lt; 0).'],
        ['Oui, en une itération, car on part tout près', false, 'x₁ = 3,5 − (−6,75)/(−2) = 0,125, pas 4,33. Partir près ne suffit pas : il faut f″ &gt; 0.'],
        ['Oui, mais lentement, comme la descente à petit pas', false, 'Le premier itéré est x₁ = 0,125 : la méthode s\'éloigne de 4,33. Diapo 33 : elle ne converge pas si f″ &lt; 0.']] },
      panneau: () => carnet3({ formule: true, iteres: 4, taylor: true, cond: true }),
      async scene(S, r) {
        planD(S);
        await joueNewton(S, r.repondu ? [3.5, 0.125] : [3.5], { anim: r.anim, depuis: 1,
          info: () => [['x<0> = 3,5', GRIS, 16], ['f′(3,5) = −6,75, f″(3,5) = −2', ENCRE, 17, 800], [r.repondu ? 'x<1> = 0,125 : loin de 4,33' : 'x<1> = ?', ROUGE, 18, 800]], infoO: { pas: 36 } });
      } },

    { titre: 'Le pas de Newton', source: 'Cours 3 · diapo 31', anim: true,
      cours: [
        { texte: 'La diapo 31 demande : <b>α optimal = ?</b> Compare la descente x<sub>k+1</sub> = x<sub>k</sub> − α f′(x<sub>k</sub>) et Newton x<sub>k+1</sub> = x<sub>k</sub> − f′(x<sub>k</sub>)/f″(x<sub>k</sub>).',
          faire: 'Compare les deux pas depuis x₀ = 5.',
          action: { bascule: ['Descente, α = 0,01', 'Newton'] },
          apres: ['Pas de la descente : α f′(5) = 0,01 × 24 = 0,24 → x₁ = 4,76.',
            'Pas de Newton : f′(5)/f″(5) = 24/52 = 0,4615 → x₁ = 4,5385. C\'est une descente de pas <b>α = 1/f″(x<sub>k</sub>)</b> = 1/52 ≈ 0,0192, qui change à chaque itération.'],
          async scene(S, c) {
            planT(S);
            if (c.choix == null) { S.dessine(bille(PT, 5, 0)); info(S, [['Choisis une méthode.', GRIS, 16]]); return; }
            const x1 = c.choix ? 5 - 24 / 52 : 4.76;
            await joue1D(S, PT, [5, x1], { id: 'm7c3t', anim: c.anim, duree: 1200, couleur: c.choix ? VIOLET : GRIS,
              info: () => c.choix ? [['Newton : pas = f′(5)/f″(5)', VIOLET, 17, 800], ['= 24/52 = 0,4615', ENCRE, 18, 800], ['α = 1/52 ≈ 0,0192', ROUGE, 19, 800]]
                : [['Descente : pas = α f′(5)', GRIS, 17, 800], ['= 0,01 × 24 = 0,24', ENCRE, 18, 800], ['x<1> = 4,76', ENCRE, 18, 800]], infoO: { pas: 36 } });
          },
          panneau: c => carnet3({ formule: true, iteres: 4, taylor: true, cond: true, alpha: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. En <b>x₀ = 1</b>, f″(1) = 28.',
      q: { p: 'Quel pas α donne, avec la descente, le même x₁ que Newton ?', saisie: { verifier: NUM.nombre(1 / 28, 0.0005, 'α = 1/f″(x₀).'), essai: '1/28', aide: 'un nombre ou une fraction',
        ex: 'α = 1/f″(1) = 1/28 ≈ 0,0357. Vérifie : x₁ = 1 − (1/28) × (−8) = 1,2857, le x₁ de Newton.' } },
      panneau: () => carnet3({ formule: true, iteres: 4, taylor: true, cond: true, alpha: true }),
      scene(S, r) {
        planD(S);
        S.dessine(iterNewton(PD, 1));
        info(S, [['x<0> = 1 : f′(1) = −8, f″(1) = 28', ENCRE, 17, 800], ['Newton : x<1> = 1,2857', ROUGE, 18, 800], [r.repondu ? 'α = 1/28 ≈ 0,0357' : 'α = ?', VIOLET, 19, 800]], { pas: 36 });
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu connais la méthode de Newton.'
        + H.cle('Newton cherche un zéro de f′ : la tangente à y = f′(x) en x<sub>k</sub> coupe l\'axe en <b>x<sub>k+1</sub> = x<sub>k</sub> − f′(x<sub>k</sub>)/f″(x<sub>k</sub>)</b>, '
          + 'le minimum de l\'approximation de Taylor q. Si f″ &gt; 0, la convergence est quadratique (5 → 4,5385 → 4,3576 → 4,3272 → 4,3263) ; si f″ &lt; 0, '
          + 'elle ne mène pas au minimum. Newton est une descente de pas <b>α = 1/f″(x<sub>k</sub>)</b>.'),
      panneau: () => carnet3({ formule: true, iteres: 4, taylor: true, cond: true, alpha: true }),
      scene(S) {
        planD(S);
        S.dessine(N5.slice(0, 4).map((x, i) => iterNewton(PD, x, { pale: i < 3 })).join(''));
        info(S, [['5 → 4,5385 → 4,3576', ENCRE, 18, 800], ['→ 4,3272 → 4,3263', ENCRE, 18, 800], ['4 itérations', VERT, 19, 800]], { pas: 36 });
      } }
  ]
});

/* =========================================================================================================
   m7-n4 · Le gradient en dimension n (diapos 35 à 44)
   ========================================================================================================= */
const PC = NUM.plan({ x: 60, y: 25, w: 340, h: 340, xmin: -10, xmax: 10, ymin: -10, ymax: 10,
  gradX: [-10, -5, 0, 5, 10], gradY: [-10, -5, 0, 5, 10], titreX: 'x', titreY: 'y' });
const PE1 = NUM.plan({ x: 60, y: 25, w: 340, h: 340, xmin: -1.2, xmax: 1.2, ymin: -1.2, ymax: 1.2,
  gradX: [-1, -0.5, 0, 0.5, 1], gradY: [-1, -0.5, 0, 0.5, 1], titreX: 'x', titreY: 'y' });
const PE2 = NUM.plan({ x: 60, y: 25, w: 340, h: 340, xmin: -2, xmax: 2, ymin: -2, ymax: 2,
  gradX: [-2, -1, 0, 1, 2], gradY: [-2, -1, 0, 1, 2], titreX: 'x', titreY: 'y' });
const IX = 450;   // abscisse du texte d'information (cadre de droite)
const cadreD = S => S.dessine(boite(430, 20, 450, 340, '#f7f9fd'));
/* les cercles de x² + y² dans le plan P (rayons donnés) */
const cercles = (P, rayons, o = {}) => `<g clip-path="url(#${o.clip})">${rayons.map((r, i) => `<circle cx="${P.X(0)}" cy="${P.Y(0)}" r="${r * P.w / (P.xmax - P.xmin)}" fill="none" stroke="${PAL[Math.round(i * (PAL.length - 1) / (rayons.length - 1))]}" stroke-width="2"/>`).join('')}</g>`;
const planC = (S, P, id, rayons, extra = '') => S.dessine(`<g>${clipR(P, id)}${P.svg}${cercles(P, rayons, { clip: id })}${extra}</g>`);
const RAY = [2, 4, 6, 8, 10], RAY1 = [0.2, 0.4, 0.6, 0.8, 1, 1.2];
const GRADS = [{ k: 'g1', p: [6, 8] }, { k: 'g2', p: [-6, 0] }, { k: 'g3', p: [0, -4] }];
const pt = p => `(${p.map(v => n(v)).join(', ')})`;
const PAS025 = Array.from({ length: 9 }, (_, k) => [6 / 2 ** k, 8 / 2 ** k]);
/* exemple 2 (diapos 42 à 44) : un creux et une bosse ; formule servant au dessin seulement */
const G2 = (x, y) => x * Math.exp(-x * x - y * y);
const gG2 = (x, y) => { const e = Math.exp(-x * x - y * y); return [(1 - 2 * x * x) * e, -2 * x * y * e]; };
const cheminG2 = (p0, a = 0.3, nb = 60) => { const L = [p0]; let p = p0; for (let k = 0; k < nb; k++) { const g = gG2(...p); p = [p[0] - a * g[0], p[1] - a * g[1]]; L.push(p); } return L; };
const INIT1 = [1.2, 1.9], INIT2 = [-0.5, -1.5], INIT3 = [-1.2, 0.6];
const CH1 = cheminG2(INIT1), CH2 = cheminG2(INIT2), CH3 = cheminG2(INIT3);
const NIV_G2 = [-0.4, -0.3, -0.2, -0.1, -0.05, 0.05, 0.1, 0.2, 0.3, 0.4];
const couleurG2 = c => c < 0 ? ['#1e3a8a', '#1d4ed8', '#0369a1', '#0891b2', '#0d9488'][Math.round((c + 0.4) / 0.1) > 4 ? 4 : Math.max(0, Math.round((c + 0.4) / 0.1))] : ['#ca8a04', '#ea580c', '#dc2626', '#b91c1c', '#9f1239'][Math.min(4, Math.round(c / 0.1))];
function planG2(S, extra = '') {
  return S.dessine(`<g>${clipR(PE2, 'm7c4b')}${PE2.svg}<g clip-path="url(#m7c4b)">${isos(PE2, G2, NIV_G2, { couleur: couleurG2, n: 60 })}</g>
    ${NUM.etiquette(PE2.X(-0.5), PE2.Y(0.45), 'creux', BLEU, { taille: 13, k: 'creux' })}${NUM.etiquette(PE2.X(0.71), PE2.Y(0.45), 'bosse', ROUGE, { taille: 13, k: 'bosse' })}${extra}</g>`);
}
/* petit graphe « f(x, y) en fonction de k » (diapo 44) */
function grapheFk(S, chemins) {
  const x0 = 460, y0 = 200, w = 390, h = 140, kmax = 60, fmin = -0.45, fmax = 0.05;
  const X = k => x0 + k / kmax * w, Y = v => y0 + (fmax - v) / (fmax - fmin) * h;
  let s = `<path d="M${x0} ${y0 - 6}V${y0 + h}H${x0 + w + 6}" stroke="${GRIS}" stroke-width="2" fill="none"/>${NUM.t(x0 + w + 2, y0 + h + 20, 'k', `font-size="14" font-weight="800" fill="${GRIS}" text-anchor="end"`)}
    ${NUM.t(x0 + 6, y0 - 12, 'f(x, y) en fonction de k (diapo 44)', `font-size="14" font-weight="800" fill="${GRIS}" text-anchor="start"`)}`;
  chemins.forEach(({ L, c, nom }) => {
    s += `<path d="${L.map((p, k) => `${k ? 'L' : 'M'}${X(k).toFixed(1)} ${Y(G2(...p)).toFixed(1)}`).join('')}" stroke="${c}" stroke-width="3" fill="none"/>`
      + NUM.t(X(kmax) + 2, Y(G2(...L[L.length - 1])) - 8, nom, `font-size="15" font-weight="800" fill="${c}" text-anchor="end"`);
  });
  return S.dessine(`<g>${s}</g>`);
}
function carnet4(o = {}) {
  let h = H.champ('n variables', 'X = (x<sub>1</sub>, x<sub>2</sub>, …, x<sub>n</sub>)');
  if (o.gradient) h += H.champ('Gradient', '∇f = (∂f/∂x<sub>1</sub>, …, ∂f/∂x<sub>n</sub>)', o.gradient === 'new' ? 'new' : '') + H.champ('x² + y²', '∇f = (2x, 2y)');
  if (o.grads) h += H.table(['X', '∇f(X)'], GRADS.map(g => o.grads.has(g.k) ? [pt(g.p), pt([2 * g.p[0], 2 * g.p[1]])] : [pt(g.p), aTrouver('?')]));
  let a = '';
  if (o.algo) a += H.champ('Un pas', 'X<sub>k+1</sub> = X<sub>k</sub> − α ∇f(X<sub>k</sub>)', o.algo === 'new' ? 'new' : '')
    + H.code(['k = 0', 'tant que critère d\'arrêt non satisfait :', '    X(k+1) = X(k) − α ∇f(X(k)) ; k = k + 1', 'retourner X(k)']);
  if (o.criteres) a += H.table(['', 'critère d\'arrêt (diapo 40)'], [['1°', '‖∇f(x<sub>k</sub>)‖ &lt; ε<sub>1</sub> : gradient proche de 0'],
    ['2°', '|f(x<sub>k+1</sub>) − f(x<sub>k</sub>)| / |f(x<sub>k</sub>)| &lt; ε<sub>2</sub>'], ['3°', '‖x<sub>k+1</sub> − x<sub>k</sub>‖ &lt; ε<sub>3</sub> : x n\'évolue plus'], ['4°', 'k &gt; k<sub>max</sub> : trop lent']], { vu: o.critVu ?? [] })
    + '<p style="margin:2px 0;font-size:13px">On s\'arrête dès que l\'un est vrai (« ou »).</p>';
  if (o.ex1) a += H.champ('Exemple 1 (x² + y²)', 'X<sub>k+1</sub> = (1 − 2α) X<sub>k</sub>');
  if (o.ex2) a += H.champ('Exemple 2', 'le résultat dépend de l\'initialisation', o.ex2 === 'new' ? 'new' : '');
  return H.env('data', 'Dimension n', 'diapo 35', h) + (a ? H.env('paquet', 'L\'algorithme du gradient', 'diapos 39 à 44', a) : '') + (o.vide ? H.vide(o.vide) : '');
}
const TABCRIT = (ligne) => NUM.tableSVG({ x: 30, y: 30, coin: 'k', cols: ['‖∇f(X<k>)‖', '‖X<k> − X<k−1>‖', 'var. rel. de f'], lc: 112, lh: 31, l0: 50, zSepare: false, bSepare: false, ligne,
  lignes: PAS025.map((p, k) => [String(k), n(20 / 2 ** k, 4), k ? n(10 / 2 ** k, 4) : '—', k ? '0,75' : '—']), couleur: TEAL });

JEU.niveau('m7-n4', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'Les lignes de niveau de fonctions de deux variables (cercles, creux et bosse), les flèches du gradient et les chemins de la descente',
  astuce: 'Fais ce que demande « Le cours » sur la figure ; le carnet, à droite, garde ce que tu as trouvé. Flèches ← → pour avancer ou reculer.',
  init: () => {},
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Jusqu'ici, f n'avait qu'une variable. Le prof passe à <b>n variables</b>, X = (x₁, x₂, …, xₙ) (diapo 35), avec l'exemple
        <b>f(x, y) = x² + y²</b> (diapo 37) : un bol dont le fond est en (0, 0). Sur la figure, chaque cercle est une <b>ligne de niveau</b> : les points où f garde
        la même valeur, comme le cercle f(x, y) = 100 de la diapo 37.
        <p><b>Ta mission :</b> descendre ce bol depuis le point (6, 8), puis comprendre les exemples 1 et 2 du prof.</p>`,
      panneau: () => carnet4({ vide: 'Le carnet se remplira au fil des étapes.' }),
      async scene(S, r) {
        planC(S, PC, 'm7c4', RAY, NUM.etiquette(PC.X(-7.07), PC.Y(7.07), 'f = 100', PAL[11], { taille: 13 }));
        cadreD(S);
        const g = S.dessine(bille(PC, 6, 8));
        if (r.anim) await S.apparait(g, 600);
        info(S, [['f(x, y) = x² + y²', ENCRE, 19, 800], ['départ : (6, 8)', GRIS, 16], ['f(6, 8) = 36 + 64 = 100', TEAL, 18, 800], ['cercles : f = 4, 16, 36, 64, 100', GRIS, 15]], { x: IX, y: 70, pas: 40 });
      } },

    { titre: 'Le gradient', source: 'Cours 3 · diapo 35',
      cours: [
        { texte: `Le gradient de f(x₁, …, xₙ) rassemble ses n dérivées partielles (monde 6) :
            ${NUM.f('∇f = (∂f/∂x<sub>1</sub>, ∂f/∂x<sub>2</sub>, …, ∂f/∂x<sub>n</sub>)')} Pour f = x² + y² : <b>∇f = (2x, 2y)</b>.`,
          faire: 'Clique sur les trois points pour tracer ∇f.',
          action: { clic: GRADS.map(g => g.k) },
          apres: `∇f (en rouge) pointe vers l'extérieur, <b>perpendiculaire</b> à la ligne de niveau : c'est la direction où f augmente (figure de la diapo 35).
            Pour descendre, on prend la direction opposée, <b>−∇f</b> (en vert) : vers le centre.`,
          scene(S, c) {
            planC(S, PC, 'm7c4', RAY);
            cadreD(S);
            GRADS.forEach(({ k, p }) => {
              const vu = c.vus.has(k);
              S.dessine(`<g>${vu ? flecheDir(PC, p[0], p[1], p[0], p[1], 52) + flecheDir(PC, p[0], p[1], -p[0], -p[1], 52, { couleur: VERT }) : ''}${bille(PC, p[0], p[1], { r: 8, fond: vu ? ORANGE : '#fff', k })}</g>`);
            });
            const d = GRADS.find(g => g.k === c.dernier);
            info(S, d ? [[`X = ${pt(d.p)}`, GRIS, 17], [`∇f = (2 × ${n(d.p[0])}, 2 × ${n(d.p[1])})`, ENCRE, 18], [`∇f(X) = ${pt([2 * d.p[0], 2 * d.p[1]])}`, ROUGE, 20, 800], ['−∇f : vers le centre', VERT, 18, 800]]
              : [['Clique sur un point blanc.', GRIS, 16]], { x: IX, y: 70, pas: 40 });
          },
          panneau: c => carnet4({ gradient: 'new', grads: c.vus }) },
        { texte: 'Diapo 35 : si ∇f(X) et une direction d sont « de signes opposés » (∇f(X)·d &lt; 0), d est une <b>direction de descente</b>. La figure du prof montre aussi la direction de <b>variation nulle</b>, le long de la ligne de niveau.',
          faire: 'Essaie trois directions depuis (6, 8).',
          action: { bascule: ['d = −∇f', 'd le long du cercle', 'd = ∇f'] },
          apres: ['f diminue : direction de <b>descente</b>.', 'f ne change pas : on reste sur la ligne de niveau, direction de <b>variation nulle</b>.', 'f augmente : c\'est la direction du gradient, la montée.'],
          scene(S, c) {
            planC(S, PC, 'm7c4', RAY);
            cadreD(S);
            const dirs = [[-6, -8, VERT], [8, -6, BLEU], [6, 8, ROUGE]];
            if (c.choix != null) { const [u, v, col] = dirs[c.choix]; S.dessine(flecheDir(PC, 6, 8, u, v, 70, { couleur: col })); }
            S.dessine(bille(PC, 6, 8));
            info(S, c.choix == null ? [['Choisis une direction d.', GRIS, 16]] : [[['d = (−12, −16)', 'd = (16, −12)', 'd = (12, 16)'][c.choix], ENCRE, 18, 800],
              [['∇f·d = −400 < 0', '∇f·d = 0', '∇f·d = 400 > 0'][c.choix], GRIS, 17], [['f diminue : descente', 'f ne change pas', 'f augmente : montée'][c.choix], dirs[c.choix][2], 19, 800]], { x: IX, y: 70, pas: 40 });
          },
          panneau: () => carnet4({ gradient: true, grads: new Set(GRADS.map(g => g.k)) }) }],
      texte: 'Retour à la mission. Un autre point du plan : <b>X = (−4, 2)</b>.',
      q: { p: 'Que vaut ∇f(−4, 2) pour f = x² + y² ? Écris ∂f/∂x ; ∂f/∂y.', saisie: { verifier: NUM.nombres([-8, 4], 0, '∇f = (2x, 2y).'), essai: '−8 ; 4', aide: '∂f/∂x ; ∂f/∂y',
        ex: '∇f(−4, 2) = (2 × (−4), 2 × 2) = (−8, 4). La descente part dans la direction −∇f = (8, −4) : vers le centre (0, 0).' } },
      panneau: () => carnet4({ gradient: true, grads: new Set(GRADS.map(g => g.k)) }),
      scene(S, r) {
        planC(S, PC, 'm7c4', RAY);
        cadreD(S);
        S.dessine((r.repondu ? flecheDir(PC, -4, 2, -8, 4, 52) + flecheDir(PC, -4, 2, 8, -4, 52, { couleur: VERT }) : '') + bille(PC, -4, 2));
        info(S, [['X = (−4, 2)', GRIS, 17], [r.repondu ? '∇f(X) = (−8, 4)' : '∇f(X) = (?, ?)', ROUGE, 20, 800], r.repondu ? ['−∇f = (8, −4) : vers le centre', VERT, 18, 800] : null], { x: IX, y: 70, pas: 40 });
      } },

    { titre: 'Un pas en dimension n', source: 'Cours 3 · diapos 35 et 39', anim: true,
      cours: [
        { texte: `L'algorithme du gradient en dimension n (diapo 35) :
            ${NUM.f('X<sub>k+1</sub> = X<sub>k</sub> − α<sub>k</sub> ∇f(X<sub>k</sub>),   α<sub>k</sub> ≥ 0')}
            Diapo 39, <b>à pas α fixe</b> : on part de X₀ et on répète ce pas tant qu'un critère d'arrêt n'est pas satisfait.`,
          faire: 'Fais un pas depuis X₀ = (6, 8), avec α = 0,25.',
          action: { bouton: 'Faire un pas' },
          apres: 'X₁ = (6, 8) − 0,25 × (12, 16) = (6 − 3, 8 − 4) = <b>(3, 4)</b>, et f(X₁) = 9 + 16 = 25 : on est passé du cercle f = 100 au cercle f = 25.',
          async scene(S, c) {
            planC(S, PC, 'm7c4', RAY);
            cadreD(S);
            const fin = c.fait || c.anim;
            if (fin) S.dessine(flecheDir(PC, 6, 8, -6, -8, 64, { couleur: VERT }));
            await jouePts(S, PC, fin ? PAS025.slice(0, 2) : [PAS025[0]], { anim: c.anim, duree: 1400 });
            info(S, [['α = 0,25 ; ∇f(6, 8) = (12, 16)', GRIS, 16], ['X<1> = (6, 8) − 0,25 × (12, 16)', ENCRE, 17], fin ? ['X<1> = (3, 4)', ROUGE, 20, 800] : ['X<1> = ?', ROUGE, 20, 800], fin ? ['f : 100 → 25', TEAL, 18, 800] : null], { x: IX, y: 70, pas: 40 });
          },
          panneau: c => carnet4({ gradient: true, algo: 'new' }) },
        { texte: 'On continue avec le même pas α = 0,25.',
          faire: 'Fais cinq pas de plus.',
          action: { bouton: 'Encore 5 pas' },
          apres: 'Ici X<sub>k+1</sub> = X<sub>k</sub> − 0,25 × 2X<sub>k</sub> = X<sub>k</sub>/2 : la bille file en <b>ligne droite</b> vers le fond (0, 0), comme le chemin des diapos 36 à 38.',
          async scene(S, c) {
            planC(S, PC, 'm7c4', RAY);
            cadreD(S);
            const gi = S.dessine('<g></g>'), lig = k => [[`k = ${k}`, GRIS, 17], [`X<${k}> = (${n(PAS025[k][0], 3)} ; ${n(PAS025[k][1], 3)})`, ROUGE, 19, 800], [`f(X<${k}>) = ${n(100 / 4 ** k, 4)}`, TEAL, 18, 800]];
            await jouePts(S, PC, PAS025.slice(0, c.fait || c.anim ? 7 : 2), { anim: c.anim, duree: 2600, suivi: k => { gi.innerHTML = lignesSVG(lig(k), { x: IX, y: 70, pas: 40 }); } });
          },
          panneau: c => carnet4({ gradient: true, algo: true }) }],
      texte: 'Retour à la mission. Départ <b>X₀ = (−4, 2)</b>, où tu as calculé ∇f = (−8, 4). Même pas α = 0,25.',
      q: { p: 'Calcule X₁. Écris x ; y.', saisie: { verifier: NUM.nombres([-2, 1], 0.001, 'X₁ = X₀ − α ∇f(X₀) = (−4, 2) − 0,25 × (−8, 4).'), essai: '−2 ; 1', aide: 'x ; y',
        ex: 'X₁ = (−4 + 2, 2 − 1) = (−2, 1), et f passe de 20 à 5.' } },
      panneau: () => carnet4({ gradient: true, algo: true }),
      async scene(S, r) {
        planC(S, PC, 'm7c4', RAY);
        cadreD(S);
        await jouePts(S, PC, r.repondu ? [[-4, 2], [-2, 1]] : [[-4, 2]], { anim: r.anim, duree: 1200 });
        info(S, [['X<0> = (−4, 2) ; ∇f = (−8, 4)', GRIS, 16], ['α = 0,25', GRIS, 16], [r.repondu ? 'X<1> = (−2, 1)' : 'X<1> = ?', ROUGE, 20, 800], r.repondu ? ['f : 20 → 5', TEAL, 18, 800] : null], { x: IX, y: 70, pas: 40 });
      } },

    { titre: 'Les critères d\'arrêt', source: 'Cours 3 · diapo 40',
      cours: [
        { texte: `En théorie, on s'arrête quand ∇f(x<sub>k</sub>) = 0. En pratique, avant, car la convergence est trop lente : on s'arrête dès que <b>l'un</b> des
            4 critères de la diapo 40 est vrai (carnet). Le tableau reprend la descente de x² + y² depuis (6, 8), avec α = 0,25.`,
          faire: 'Regarde quand chaque critère arrête la descente.',
          action: { bascule: ['1° ε₁ = 0,1', '2° variation de f', '3° ε₃ = 0,1', '4° kmax = 4'] },
          apres: ['‖∇f(X<sub>k</sub>)‖ = 20, 10, 5, … est divisé par 2 à chaque pas : il passe sous ε₁ = 0,1 en <b>k = 8</b> (0,0781). Le gradient est proche de 0.',
            'Ici f est divisé par 4 à chaque pas : sa variation relative vaut toujours 0,75. Ce critère n\'arrête jamais cette descente ; heureusement, les autres le peuvent (« ou »).',
            '‖X<sub>k</sub> − X<sub>k−1</sub>‖ = 5 ; 2,5 ; 1,25 ; … passe sous ε₃ = 0,1 en <b>k = 7</b> (0,0781) : la solution n\'évolue presque plus.',
            'Avec k<sub>max</sub> = 4, on s\'arrête dès que k = 5, que les autres critères soient vrais ou non : la convergence est jugée trop lente.'],
          scene(S, c) {
            const ligne = c.choix === 0 ? 8 : c.choix === 2 ? 7 : c.choix === 3 ? 5 : null;
            S.dessine(TABCRIT(ligne));
            cadreD(S);
            info(S, c.choix == null ? [['Choisis un critère.', GRIS, 16]] : [
              [['1° ‖∇f(X<k>)‖ < 0,1', '2° variation relative de f', '3° ‖X<k> − X<k−1>‖ < 0,1', '4° k > kmax = 4'][c.choix], ENCRE, 18, 800],
              [['arrêt en k = 8', 'toujours 0,75 : jamais', 'arrêt en k = 7', 'arrêt en k = 5'][c.choix], c.choix === 1 ? ROUGE : VERT, 20, 800]], { x: IX, y: 70, pas: 40 });
          },
          panneau: c => carnet4({ algo: true, criteres: true, critVu: c.choix != null ? [c.choix] : [] }) }],
      texte: 'Retour à la mission. Le prof garde seulement le critère 1°, avec une précision moins exigeante : <b>ε₁ = 0,5</b>.',
      q: { p: 'À quelle itération k la descente s\'arrête-t-elle ?', saisie: { verifier: NUM.nombre(6, 0, 'Cherche la première ligne du tableau où ‖∇f(X_k)‖ < 0,5.'), essai: '6', aide: 'un entier',
        ex: '‖∇f(X₅)‖ = 0,625 ≥ 0,5, mais ‖∇f(X₆)‖ = 0,3125 &lt; 0,5 : arrêt en k = 6. Une précision moins exigeante arrête plus tôt.' } },
      panneau: () => carnet4({ algo: true, criteres: true, critVu: [0] }),
      scene(S, r) {
        S.dessine(TABCRIT(r.repondu ? 6 : null));
        cadreD(S);
        info(S, [['1° ‖∇f(X<k>)‖ < ε<1>', ENCRE, 18, 800], ['ε<1> = 0,5', GRIS, 17], [r.repondu ? 'arrêt en k = 6 (0,3125)' : 'arrêt en k = ?', VERT, 20, 800]], { x: IX, y: 70, pas: 40 });
      } },

    { titre: 'Exemple 1 : l\'influence de α', source: 'Cours 3 · diapo 41', anim: true,
      cours: [
        { texte: `Exemple 1 (diapo 41) : des lignes de niveau en cercles autour du minimum, une initialisation 1 dans le coin, et la question du prof :
            <b>influence de α ?</b> Prenons f = x² + y², dont les lignes de niveau sont aussi des cercles : un pas donne
            X<sub>k+1</sub> = X<sub>k</sub> − α(2X<sub>k</sub>) = <b>(1 − 2α) X<sub>k</sub></b>.`,
          faire: 'Essaie trois pas α.',
          action: { bascule: ['α = 0,1', 'α = 0,25', 'α = 0,75'] },
          apres: ['1 − 2α = 0,8 : chaque pas ne fait que 20 % du chemin restant. Ça converge, lentement.',
            '1 − 2α = 0,5 : la moitié du chemin à chaque pas.',
            '1 − 2α = −0,5 : on saute de l\'autre côté du centre à chaque pas, de moins en moins loin : ça converge en zigzag.'],
          async scene(S, c) {
            planC(S, PE1, 'm7c4a', RAY1);
            cadreD(S);
            const X0 = [0.9, 0.95];
            if (c.choix == null) { S.dessine(bille(PE1, ...X0)); info(S, [['initialisation 1 : (0,9 ; 0,95)', GRIS, 16], ['Choisis un pas α.', GRIS, 16]], { x: IX, y: 70, pas: 40 }); return; }
            const a = [0.1, 0.25, 0.75][c.choix], r = 1 - 2 * a, nb = [10, 6, 6][c.choix];
            await jouePts(S, PE1, Array.from({ length: nb + 1 }, (_, k) => [X0[0] * r ** k, X0[1] * r ** k]), { anim: c.anim, duree: 2600 });
            info(S, [[`α = ${n(a)}`, ENCRE, 19, 800], [`1 − 2α = ${n(r)}`, ROUGE, 20, 800], [['lent', 'la moitié à chaque pas', 'zigzag autour du centre'][c.choix], GRIS, 17]], { x: IX, y: 70, pas: 40 });
          },
          panneau: () => carnet4({ algo: true, criteres: true, ex1: true }) }],
      texte: 'Retour à la mission. Même initialisation 1, mais <b>α = 1</b>.',
      q: { p: 'Que fait la descente ?', colonne: true, o: [
        ['Elle oscille sans fin entre X₀ et −X₀, car 1 − 2α = −1', true, 'X₁ = −X₀, X₂ = X₀, … : on saute d\'un bord à l\'autre sans jamais descendre, comme les oscillations du niveau 2.'],
        ['Elle arrive au centre en un pas', false, 'C\'est α = 0,5 qui donne 1 − 2α = 0, donc X₁ = (0, 0). Avec α = 1, 1 − 2α = −1.'],
        ['Elle converge plus vite qu\'avec α = 0,75', false, '1 − 2α = −1 : la distance au centre ne diminue jamais. Un pas plus grand n\'est pas plus rapide.']] },
      panneau: () => carnet4({ algo: true, criteres: true, ex1: true }),
      async scene(S, r) {
        planC(S, PE1, 'm7c4a', RAY1);
        cadreD(S);
        const X0 = [0.9, 0.95];
        await jouePts(S, PE1, r.repondu ? Array.from({ length: 5 }, (_, k) => [X0[0] * (-1) ** k, X0[1] * (-1) ** k]) : [X0], { anim: r.anim, duree: 2400 });
        info(S, [['α = 1', ENCRE, 19, 800], [r.repondu ? '1 − 2α = −1' : '1 − 2α = ?', ROUGE, 20, 800], r.repondu ? ['X<0> → −X<0> → X<0> → …', GRIS, 17] : null], { x: IX, y: 70, pas: 40 });
      } },

    { titre: 'Exemple 2 : deux initialisations', source: 'Cours 3 · diapos 42 à 44', anim: true,
      cours: [
        { texte: 'Exemple 2 (diapos 42 à 44) : une fonction avec un <b>creux</b> (à gauche), une <b>bosse</b> (à droite), presque plate ailleurs. Le prof lance deux descentes et trace f(x, y) en fonction de k.',
          faire: 'Lance chaque initialisation.',
          action: { bascule: ['Initialisation 1', 'Initialisation 2'] },
          apres: ['L\'initialisation 1 est sur la partie presque plate : le gradient y est presque nul. La descente avance à peine et f se stabilise <b>haut</b> (courbe 1 de la diapo 44).',
            'L\'initialisation 2 descend jusqu\'au fond du creux, le point X<sub>k</sub> = (x<sub>k</sub>, y<sub>k</sub>) de la diapo 44 : f finit <b>plus bas</b> (courbe 2).'],
          async scene(S, c) {
            planG2(S);
            S.dessine(boite(430, 20, 450, 340, '#f7f9fd'));
            const ch = [{ L: CH1, c: ROUGE, nom: '1' }, { L: CH2, c: VERT, nom: '2' }];
            S.dessine(`${PE2.point(...INIT1, { r: 7, fond: ROUGE, label: '1', dx: -20, dy: 6 })}${PE2.point(...INIT2, { r: 7, fond: VERT, label: '2', dx: 20, dy: 6 })}`);
            info(S, [['Exemple 2 : creux et bosse', ENCRE, 17, 800], [c.choix == null ? 'Choisis une initialisation.' : c.choix ? 'init. 2 : au fond du creux' : 'init. 1 : bloquée sur le plat', c.choix == null ? GRIS : c.choix ? VERT : ROUGE, 17, 800]], { x: IX, y: 60, pas: 34 });
            if (c.choix == null) return;
            grapheFk(S, ch.filter((_, i) => c.vus.has(i) && i !== c.choix));
            const gk = S.dessine('<g></g>');
            await jouePts(S, PE2, ch[c.choix].L, { anim: c.anim, duree: 2600, couleur: ch[c.choix].c, points: false, clip: 'm7c4b',
              suivi: k => { gk.innerHTML = ''; grapheFk({ dessine: s => { gk.innerHTML = s; } }, [{ ...ch[c.choix], L: ch[c.choix].L.slice(0, k + 1) }]); } });
          },
          panneau: c => carnet4({ algo: true, criteres: true, ex1: true, ex2: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Une 3e initialisation, en <b>(−1,2 ; 0,6)</b>, dans les lignes de niveau du creux.',
      q: { p: 'Où va la descente ? (tu peux cliquer sur la figure)', colonne: true, o: [
        ['Au fond du creux, comme l\'initialisation 2', true, '−∇f est perpendiculaire aux lignes de niveau et pointe vers les valeurs plus basses : vers le fond du creux.', 'creux'],
        ['Au sommet de la bosse', false, 'La descente fait baisser f : elle s\'éloigne du sommet de la bosse.', 'bosse'],
        ['Elle reste sur place, comme l\'initialisation 1', false, 'L\'initialisation 1 est sur la partie plate, où ∇f ≈ 0. Ici, on est dans les lignes de niveau du creux : la pente n\'est pas nulle.']] },
      panneau: () => carnet4({ algo: true, criteres: true, ex1: true, ex2: true }),
      async scene(S, r) {
        planG2(S);
        cadreD(S);
        S.dessine(PE2.point(...INIT3, { r: 7, fond: '#fff', label: '3', dx: -20, dy: 6 }));
        if (r.repondu) await jouePts(S, PE2, CH3, { anim: r.anim, duree: 2200, couleur: VERT, points: false, clip: 'm7c4b' });
        info(S, [['initialisation 3 : (−1,2 ; 0,6)', GRIS, 16], [r.repondu ? 'arrivée : le fond du creux' : 'arrivée : ?', r.repondu ? VERT : ENCRE, 18, 800]], { x: IX, y: 70, pas: 40 });
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais descendre une fonction de plusieurs variables.'
        + H.cle('en dimension n, <b>∇f = (∂f/∂x<sub>1</sub>, …, ∂f/∂x<sub>n</sub>)</b> est perpendiculaire aux lignes de niveau et pointe vers la montée ; on descend avec '
          + '<b>X<sub>k+1</sub> = X<sub>k</sub> − α∇f(X<sub>k</sub>)</b>. On s\'arrête dès qu\'un des 4 critères est vrai : gradient proche de 0, variation relative de f proche de 0, '
          + 'X qui n\'évolue plus, k &gt; k<sub>max</sub>. Le résultat dépend du pas α et de l\'initialisation.'),
      panneau: () => carnet4({ algo: true, criteres: true, ex1: true, ex2: true }),
      scene(S) {
        planC(S, PC, 'm7c4', RAY);
        cadreD(S);
        jouePts(S, PC, PAS025.slice(0, 7), { anim: false });
        info(S, [['X<k+1> = X<k> − α ∇f(X<k>)', ROUGE, 19, 800], ['−∇f : perpendiculaire', VERT, 17, 800], ['aux lignes de niveau', VERT, 17, 800]], { x: IX, y: 70, pas: 40 });
      } }
  ]
});

/* =========================================================================================================
   m7-n5 · Le pas optimal (diapos 45 à 54)
   ========================================================================================================= */
const PQ = NUM.plan({ x: 60, y: 25, w: 340, h: 340, xmin: -8, xmax: 8, ymin: -8, ymax: 8,
  gradX: [-8, -4, 0, 4, 8], gradY: [-8, -4, 0, 4, 8], titreX: 'x<1>', titreY: 'x<2>' });
const EX1 = { Q: [2, 1], b: [3, 3], F: (x, y) => x * x + y * y / 2 - 3 * (x + y), xs: [1.5, 3], fs: -6.75, nom: 'Exemple 1', it: 4 };
const EX2 = { Q: [10, 1], b: [3, 3], F: (x, y) => 5 * x * x + y * y / 2 - 3 * (x + y), xs: [0.3, 3], fs: -4.95, nom: 'Exemple 2', it: 15 };
const SNIV = [0.7, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5, 9.5, 10.5, 11.5];
const nivEx = E => SNIV.map(s => s * s + E.fs);
/* gradient à pas optimal pour f = ½xᵀQx − bᵀx, Q diagonale : α = gᵀg / gᵀQg (le minimum de f sur la droite) */
function pasOptimal(E, x0, nb) {
  let x = x0.slice(); const L = [x.slice()], A = [];
  for (let k = 0; k < nb; k++) {
    const g = [E.Q[0] * x[0] - E.b[0], E.Q[1] * x[1] - E.b[1]], gg = g[0] ** 2 + g[1] ** 2;
    if (gg < 1e-24) break;
    const a = gg / (E.Q[0] * g[0] ** 2 + E.Q[1] * g[1] ** 2); A.push(a); x = [x[0] - a * g[0], x[1] - a * g[1]]; L.push(x.slice());
  }
  return { L, A };
}
const OPT1 = pasOptimal(EX1, [-2, -7], EX1.it), OPT2 = pasOptimal(EX2, [-2, -7], EX2.it);
const planQ = (S, E, extra = '') => S.dessine(`<g>${clipR(PQ, 'm7c5')}${PQ.svg}<g clip-path="url(#m7c5)">${isos(PQ, E.F, nivEx(E), { n: 64 })}${extra}</g>
  <circle cx="${PQ.X(E.xs[0])}" cy="${PQ.Y(E.xs[1])}" r="5" fill="#fff" stroke="${BLEU}" stroke-width="2.5"/></g>`);
const IX5 = 450;
/* la vallée (diapo 49) : formule servant au dessin seulement ; recherche linéaire au premier minimum le long de −∇f */
const ROS = (x, y) => 100 * (y - x * x) ** 2 + (1 - x) ** 2;
const gROS = (x, y) => [-400 * x * (y - x * x) - 2 * (1 - x), 200 * (y - x * x)];
let VALLEE = null;
function cheminVallee() {
  if (VALLEE) return VALLEE;
  let p = [-0.5, 0.5]; const L = [p];
  for (let k = 0; k < 400; k++) {
    const g = gROS(...p), F = a => ROS(p[0] - a * g[0], p[1] - a * g[1]);
    let a0 = 0, f0 = F(0), a1 = 1e-4 / Math.max(1, Math.hypot(...g)), f1 = F(a1);
    while (f1 < f0) { a0 = a1; f0 = f1; a1 *= 2; f1 = F(a1); }
    let lo = a0 / 2, hi = a1;
    for (let i = 0; i < 60; i++) { const m1 = lo + (hi - lo) * 0.382, m2 = lo + (hi - lo) * 0.618; if (F(m1) < F(m2)) hi = m2; else lo = m1; }
    const a = (lo + hi) / 2; p = [p[0] - a * g[0], p[1] - a * g[1]]; L.push(p);
  }
  return (VALLEE = L);
}
const PV = NUM.plan({ x: 60, y: 40, w: 340, h: 246, xmin: -0.7, xmax: 1.1, ymin: -0.15, ymax: 1.15,
  gradX: [-0.5, 0, 0.5, 1], gradY: [0, 0.5, 1], titreX: 'x<1>', titreY: 'x<2>' });
const PS = NUM.plan({ x: 60, y: 25, w: 340, h: 340, xmin: -2, xmax: 2, ymin: -2, ymax: 2,
  gradX: [-2, -1, 0, 1, 2], gradY: [-2, -1, 0, 1, 2], titreX: 'x', titreY: 'y' });
const couleurCol = c => c > 0 ? ['#ca8a04', '#ea580c', '#dc2626', '#9f1239'][Math.min(3, Math.floor(c))] : ['#0d9488', '#0369a1', '#1d4ed8', '#1e3a8a'][Math.min(3, Math.floor(-c))];
function planCol(S, P, F, niv, id, extra = '') {
  return S.dessine(`<g>${clipR(P, id)}${P.svg}<g clip-path="url(#${id})">${isos(P, F, niv, { couleur: couleurCol, n: 60 })}</g>${extra}</g>`);
}
function planVallee(S, extra = '') {
  return S.dessine(`<g>${clipR(PV, 'm7c5v')}${PV.svg}<g clip-path="url(#m7c5v)">${isos(PV, ROS, [0.03, 0.15, 0.4, 1, 2, 4, 8, 15, 30, 60, 110], { n: 90, ep: 1.5 })}</g>${extra}</g>`);
}
function carnet5(o = {}) {
  let h = H.champ('Exemple 1', 'x₁² + x₂²/2 − 3(x₁ + x₂)') + H.champ('Exemple 2', '5x₁² + x₂²/2 − 3(x₁ + x₂)') + H.champ('Départ', 'X₀ = (−2, −7)');
  let a = '';
  if (o.optimal) a += H.champ('Pas optimal', 'α<sub>k</sub> = le α qui minimise f(X<sub>k</sub> − α∇f(X<sub>k</sub>))', o.optimal === 'new' ? 'new' : '');
  if (o.iteres) a += H.table(['k', 'X<sub>k</sub> (exemple 1)', 'α<sub>k</sub>'], OPT1.L.map((p, k) => [String(k), `(${n(p[0], 2)} ; ${n(p[1], 2)})`, k < 4 ? n(OPT1.A[k], 4) : '—']))
    + H.champ('Arrêt', '|f(x<sub>k</sub>) − f(x*)| / |f(x*)| &lt; 10⁻³') + H.champ('Diapo 47 (autre fonction)', 'pas optimal 43 itér. ; pas 0,25 : 49 ; pas 0,01 : 1340');
  let c = '';
  if (o.cond) c += H.table(['', 'Q', 'λ<sub>max</sub>/λ<sub>min</sub>', 'itérations'], [['Ex. 1', mat([[2, 0], [0, 1]]), o.cond.has('q1') ? '2' : aTrouver('?'), '4'], ['Ex. 2', mat([[10, 0], [0, 1]]), o.cond.has('q2') ? '10' : aTrouver('?'), '15']]);
  if (o.qI) c += H.champ('Q = qI', 'convergence en une itération', o.qI === 'new' ? 'new' : '');
  if (o.pieges) c += H.champ('Col', '∇f = 0, mais ni minimum ni maximum') + H.champ('Vallée', 'zigzag, la descente peut rester « bloquée »');
  return H.env('data', 'Les exemples', 'diapos 50 à 54', h) + (a ? H.env('paquet', 'Recherche linéaire', 'diapo 45', a) : '')
    + (c ? H.env('trame', 'Vitesse de convergence', 'diapos 53-54', c) : '') + (o.vide ? H.vide(o.vide) : '');
}
const LIGNE1 = [0.3, 0.75, 1.2].map(a => [-2 + 7 * a, -7 + 10 * a]);
const LIGNE2 = [0.05, 0.12, 0.3].map(a => [-2 + 23 * a, -7 + 10 * a]);

JEU.niveau('m7-n5', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'Les lignes de niveau (ellipses) des exemples 1 et 2 du prof, les chemins du gradient à pas optimal, un col et une vallée',
  astuce: 'Fais ce que demande « Le cours » sur la figure ; le carnet, à droite, garde ce que tu as trouvé. Flèches ← → pour avancer ou reculer.',
  init: () => {},
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Avec un pas fixe, il faut deviner α. Diapo 45 : on choisit à chaque itération le pas α<sub>k</sub> pour que la fonction <b>diminue le plus possible</b>.
        Exemple 1 du prof (diapo 50) : <b>f(x) = x₁² + x₂²/2 − 3(x₁ + x₂)</b>, départ X₀ = (−2, −7).
        <p><b>Ta mission :</b> trouver ces pas optimaux, puis comprendre pourquoi l'exemple 2 est plus lent.</p>`,
      panneau: () => carnet5({ vide: 'Le carnet se remplira au fil des étapes.' }),
      async scene(S, r) {
        planQ(S, EX1);
        cadreD(S);
        const g = S.dessine(bille(PQ, -2, -7));
        if (r.anim) await S.apparait(g, 600);
        info(S, [['Exemple 1 (diapo 50)', ENCRE, 18, 800], ['départ X<0> = (−2, −7), f = 55,5', GRIS, 16], ['minimum (cercle bleu) : (1,5 ; 3)', BLEU, 16, 800], ['f* = −6,75', BLEU, 16, 800]], { x: IX5, y: 70, pas: 40 });
      } },

    { titre: 'La recherche linéaire', source: 'Cours 3 · diapos 45 à 47', anim: true,
      cours: [
        { texte: `En X<sub>k</sub>, on part dans la direction −∇f(X<sub>k</sub>). Le <b>pas optimal</b> (diapo 45) est le α qui rend f(X<sub>k</sub> − α∇f(X<sub>k</sub>)) le plus petit :
            c'est la <b>recherche linéaire</b>. En X₀ : ∇f = (2x₁ − 3, x₂ − 3) = (−7, −10).`,
          faire: 'Essaie trois pas sur la droite.',
          action: { bascule: ['α = 0,3', 'α = 0,75', 'α = 1,2'] },
          apres: ['X = (0,1 ; −4) : f = 19,71. On peut aller plus loin.', 'X = (3,25 ; 0,5) : f = −0,56, le plus bas des trois : la droite <b>touche</b> presque une ligne de niveau sans la traverser.', 'X = (6,4 ; 5) : f = 19,26. Trop loin : f remonte.'],
          scene(S, c) {
            const p = c.choix != null ? LIGNE1[c.choix] : null;
            planQ(S, EX1, PQ.droite(10, -7, 10 * -2 - 7 * -7, { couleur: GRIS, ep: 2, pointille: true }) + (p ? isos(PQ, EX1.F, [EX1.F(...p)], { couleur: ORANGE, ep: 3.5, n: 80 }) : ''));
            cadreD(S);
            S.dessine(bille(PQ, -2, -7, { r: 7, fond: BLEU }) + (p ? bille(PQ, ...p) : ''));
            info(S, p ? [[`α = ${['0,3', '0,75', '1,2'][c.choix]}`, ENCRE, 19, 800], [`X = (${n(p[0], 2)} ; ${n(p[1], 2)})`, GRIS, 17], [`f(X) = ${n(EX1.F(...p), 2)}`, AMBRE, 20, 800]]
              : [['La droite : X<0> − α ∇f(X<0>)', GRIS, 16], ['Choisis un pas α.', GRIS, 16]], { x: IX5, y: 70, pas: 40 });
          },
          panneau: () => carnet5({ optimal: 'new' }) },
        { texte: 'Le meilleur pas est α₀ = 0,7525 : la droite y <b>touche</b> une ligne de niveau (diapo 46). L\'itération suivante repart de là, dans la direction de <b>plus grande pente</b> −∇f.',
          faire: 'Descends à pas optimal jusqu\'au critère d\'arrêt.',
          action: { bouton: 'Descendre à pas optimal' },
          apres: 'Chaque pas s\'arrête là où la droite touche une ligne de niveau, et le suivant repart à angle droit. Avec le critère du prof, |f(x<sub>k</sub>) − f(x*)| / |f(x*)| &lt; 10⁻³, il faut <b>4 itérations</b> (diapo 50).',
          async scene(S, c) {
            planQ(S, EX1);
            cadreD(S);
            const gi = S.dessine('<g></g>'), lig = k => [[`k = ${k}`, GRIS, 17], [`X<${k}> = (${n(OPT1.L[k][0], 2)} ; ${n(OPT1.L[k][1], 2)})`, ROUGE, 19, 800], k < 4 ? [`α<${k}> = ${n(OPT1.A[k], 4)}`, ENCRE, 17] : ['critère < 10⁻³ : arrêt', VERT, 18, 800]];
            await jouePts(S, PQ, c.fait || c.anim ? OPT1.L : [OPT1.L[0]], { anim: c.anim, duree: 3000, suivi: k => { gi.innerHTML = lignesSVG(lig(k), { x: IX5, y: 70, pas: 40 }); } });
          },
          panneau: c => carnet5({ optimal: true, iteres: c.fait }) }],
      texte: 'Retour à la mission. Exemple 2 (diapo 51) : f(x) = 5x₁² + x₂²/2 − 3(x₁ + x₂), même départ X₀ = (−2, −7), où f = 71,5 et −∇f(X₀) = (23, 10). Sur cette droite : α = 0,05 → f = 46,79 ; α = 0,12 → f = 34,83 ; α = 0,3 → f = 125,35.',
      q: { p: 'Lequel de ces trois pas est le plus proche du pas optimal α₀ ? (tu peux cliquer sur un point)', o: [
        ['α = 0,12', true, 'f est le plus bas en α = 0,12 (34,83). Le calcul exact donne α₀ = 0,1167 et X₁ = (0,68 ; −5,83).', 'c2'],
        ['α = 0,05', false, 'f = 46,79 : on peut encore descendre en allant plus loin sur la droite (34,83 en α = 0,12).', 'c1'],
        ['α = 0,3', false, 'f = 125,35, plus haut qu\'au départ (71,5) : on est allé trop loin, f remonte.', 'c3']] },
      panneau: () => carnet5({ optimal: true, iteres: true }),
      scene(S, r) {
        planQ(S, EX2, PQ.droite(10, -23, 10 * -2 - 23 * -7, { couleur: GRIS, ep: 2, pointille: true }));
        cadreD(S);
        S.dessine(bille(PQ, -2, -7, { r: 7, fond: BLEU }));
        LIGNE2.forEach((p, i) => S.dessine(PQ.point(...p, { r: 7, fond: r.repondu && i === 1 ? ORANGE : '#fff', k: `c${i + 1}`, label: ['0,05', '0,12', '0,3'][i], dx: i === 1 ? 16 : -4, dy: i === 1 ? 24 : -14, taille: 13 })));
        info(S, [['Exemple 2, départ (−2, −7)', ENCRE, 17, 800], ['α = 0,05 → 46,79', GRIS, 16], ['α = 0,12 → 34,83', GRIS, 16], ['α = 0,3 → 125,35', GRIS, 16], r.repondu ? ['α<0> = 0,1167', VERT, 19, 800] : null], { x: IX5, y: 70, pas: 36 });
      } },

    { titre: 'Exemple 1 contre exemple 2', source: 'Cours 3 · diapos 50 à 54', anim: true,
      cours: [
        { texte: 'Même départ, même critère d\'arrêt : l\'exemple 1 s\'arrête en 4 itérations, l\'exemple 2 en 15 (diapos 50 et 52).',
          faire: 'Lance les deux descentes à pas optimal.',
          action: { bascule: ['Exemple 1', 'Exemple 2'] },
          apres: ['Lignes de niveau peu allongées : <b>4 itérations</b>.', 'Lignes de niveau très allongées : la descente zigzague, <b>15 itérations</b>.'],
          async scene(S, c) {
            const E = c.choix === 1 ? EX2 : EX1, O = c.choix === 1 ? OPT2 : OPT1;
            planQ(S, E);
            cadreD(S);
            if (c.choix == null) { S.dessine(bille(PQ, -2, -7)); info(S, [['Choisis un exemple.', GRIS, 16]], { x: IX5, y: 70 }); return; }
            const gi = S.dessine('<g></g>');
            await jouePts(S, PQ, O.L, { anim: c.anim, duree: c.choix ? 4000 : 2400, suivi: k => { gi.innerHTML = lignesSVG([[E.nom, ENCRE, 19, 800], [`k = ${k}`, ROUGE, 20, 800], k === O.L.length - 1 ? [`${E.it} itérations`, VERT, 19, 800] : null], { x: IX5, y: 70, pas: 40 }); } });
          },
          panneau: () => carnet5({ optimal: true, iteres: true }) },
        { texte: `Diapos 53 et 54 : les deux exemples s'écrivent f(x) = ½ xᵀQx − bᵀx, avec ∇f(x) = Qx − b et b = (3, 3). La convergence est <b>linéaire</b> et dépend du
            <b>conditionnement</b> de Q, le rapport λ<sub>max</sub>(Q)/λ<sub>min</sub>(Q) de ses valeurs propres. Q est diagonale : ses valeurs propres sont sur la diagonale.`,
          faire: 'Clique sur les deux matrices Q.',
          action: { clic: ['q1', 'q2'] },
          apres: 'Exemple 1 : λ<sub>max</sub>/λ<sub>min</sub> = 2/1 = 2 → 4 itérations. Exemple 2 : 10/1 = 10 → 15 itérations. Plus le rapport est grand, plus les ellipses sont allongées et plus la descente est lente.',
          scene(S, c) {
            [['q1', 230, [[2, 0], [0, 1]], 'Exemple 1', '2'], ['q2', 650, [[10, 0], [0, 1]], 'Exemple 2', '10']].forEach(([k, x, M, nom, r]) => {
              const vu = c.vus.has(k);
              S.dessine(`<g data-k="${k}"><rect class="cadre" x="${x - 170}" y="40" width="340" height="300" rx="18" fill="${vu ? '#f0fdfa' : '#fff'}" stroke="${vu ? TEAL : '#d6deee'}" stroke-width="2.5"/>
                ${NUM.t(x, 78, nom, `font-size="19" font-weight="800" fill="${ENCRE}"`)}${NUM.t(x - 92, 152, 'Q =', `font-size="19" font-weight="800" fill="${ENCRE}"`)}
                ${matriceSVG(x + 20, 146, M, { lc: 58, lh: 42 })}
                ${vu ? NUM.t(x, 236, `valeurs propres : ${M[0][0]} et ${M[1][1]}`, `font-size="16" font-weight="700" fill="${GRIS}"`) + NUM.t(x, 272, `λmax/λmin = ${r}`, `font-size="21" font-weight="800" fill="${ROUGE}"`)
                  + NUM.t(x, 308, `${nom === 'Exemple 1' ? 4 : 15} itérations`, `font-size="17" font-weight="800" fill="${VERT}"`) : NUM.t(x, 260, 'clique ici', `font-size="15" font-weight="700" fill="#9aa6bd"`)}</g>`);
            });
          },
          panneau: c => carnet5({ optimal: true, iteres: true, cond: c.vus }) }],
      texte: `Retour à la mission. Trois fonctions quadratiques, de matrices Q = ${mat([[4, 0], [0, 4]])}, ${mat([[3, 0], [0, 1]])} et ${mat([[30, 0], [0, 1]])}.`,
      q: { p: 'Laquelle la descente à pas optimal résout-elle le plus lentement ?', o: [
        [`Q = ${mat([[30, 0], [0, 1]])}`, true, 'λ<sub>max</sub>/λ<sub>min</sub> = 30 : le plus grand conditionnement, les ellipses les plus allongées.'],
        [`Q = ${mat([[3, 0], [0, 1]])}`, false, 'λ<sub>max</sub>/λ<sub>min</sub> = 3, moins que 30.'],
        [`Q = ${mat([[4, 0], [0, 4]])}`, false, 'λ<sub>max</sub>/λ<sub>min</sub> = 4/4 = 1, le plus petit rapport possible : c\'est la plus rapide.']] },
      panneau: () => carnet5({ optimal: true, iteres: true, cond: new Set(['q1', 'q2']) }),
      scene(S, r) {
        [[150, [[4, 0], [0, 4]], '1'], [450, [[3, 0], [0, 1]], '3'], [750, [[30, 0], [0, 1]], '30']].forEach(([x, M, rap], i) => {
          S.dessine(`<g>${boite(x - 130, 70, 260, 240, r.repondu && i === 2 ? '#fef2f2' : '#fff')}${matriceSVG(x, 160, M, { lc: 58, lh: 42 })}
            ${NUM.t(x, 270, r.repondu ? `λmax/λmin = ${rap}` : 'λmax/λmin = ?', `font-size="19" font-weight="800" fill="${r.repondu && i === 2 ? ROUGE : ENCRE}"`)}</g>`);
        });
      } },

    { titre: 'Q = qI : une seule itération', source: 'Cours 3 · diapo 54', anim: true,
      cours: [
        { texte: 'Diapo 54 : si <b>Q = qI</b> (q fois la matrice identité), la convergence se fait <b>en une itération</b>. C\'est le cas de f(x, y) = x² + y² (diapo 37) : Q = 2I, et les lignes de niveau sont des cercles.',
          faire: 'Fais un pas optimal depuis (6, 8).',
          action: { bouton: 'Un pas optimal' },
          apres: '−∇f pointe droit vers le centre des cercles : le pas optimal α₀ = 0,5 mène en X₁ = (6, 8) − 0,5 × (12, 16) = <b>(0, 0)</b>, le minimum, en une itération.',
          async scene(S, c) {
            planC(S, PC, 'm7c5c', RAY);
            cadreD(S);
            const fin = c.fait || c.anim;
            await jouePts(S, PC, fin ? [[6, 8], [0, 0]] : [[6, 8]], { anim: c.anim, duree: 1400 });
            info(S, [['f = x² + y² : Q = 2I', ENCRE, 18, 800], ['∇f(6, 8) = (12, 16)', GRIS, 16], fin ? ['α<0> = 0,5 : X<1> = (0, 0)', ROUGE, 19, 800] : null, fin ? ['une seule itération', VERT, 18, 800] : null], { x: IX5, y: 70, pas: 40 });
          },
          panneau: c => carnet5({ optimal: true, iteres: true, cond: new Set(['q1', 'q2']), qI: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. La fonction f(x) = 3x₁² + 3x₂² − 6x₁ s\'écrit avec <b>Q = 6I</b>, et ∇f = (6x₁ − 6, 6x₂). Départ X₀ = (4, 5).',
      q: { p: 'Où arrive le premier pas optimal ? Écris x₁ ; x₂.', saisie: { verifier: NUM.nombres([1, 0], 0.001, 'Q = qI : une seule itération, donc X₁ est le minimum, là où ∇f = (0, 0).'), essai: '1 ; 0', aide: 'x₁ ; x₂',
        ex: 'Q = 6I = qI : une seule itération, donc X₁ est déjà le minimum, là où ∇f = (6x₁ − 6, 6x₂) = (0, 0) : X₁ = (1, 0).' } },
      panneau: () => carnet5({ optimal: true, iteres: true, cond: new Set(['q1', 'q2']), qI: true }),
      async scene(S, r) {
        const F = (x, y) => 3 * x * x + 3 * y * y - 6 * x;
        S.dessine(`<g>${clipR(PQ, 'm7c5')}${PQ.svg}<g clip-path="url(#m7c5)">${isos(PQ, F, SNIV.map(s => 3 * s * s - 3), { n: 64 })}</g></g>`);
        cadreD(S);
        await jouePts(S, PQ, r.repondu ? [[4, 5], [1, 0]] : [[4, 5]], { anim: r.anim, duree: 1400 });
        info(S, [['f = 3x<1>² + 3x<2>² − 6x<1>', ENCRE, 18, 800], ['Q = 6I, X<0> = (4, 5)', GRIS, 16], [r.repondu ? 'X<1> = (1, 0) : le minimum' : 'X<1> = ?', ROUGE, 19, 800]], { x: IX5, y: 70, pas: 40 });
      } },

    { titre: 'Cols et vallées', source: 'Cours 3 · diapos 48, 49 et 59', anim: true,
      cours: [
        { texte: 'Deux pièges du relief, sur les diapos 48 et 49 : le <b>col</b> (point selle) et la <b>vallée</b>.',
          faire: 'Regarde les deux figures.',
          action: { bascule: ['Un col', 'Une vallée'] },
          apres: ['Au col, ∇f = 0 comme au fond d\'un creux : c\'est un point critique, mais f <b>monte</b> dans une direction et <b>descend</b> dans l\'autre (figure en selle). Le critère 1° (gradient proche de 0) peut y arrêter la descente.',
            'Dans une vallée étroite et courbe, la descente à pas optimal tombe vite au fond, puis avance en <b>zigzag</b>, à tout petits pas : elle peut rester « bloquée » dans la vallée (diapo 59).'],
          async scene(S, c) {
            cadreD(S);
            if (c.choix == null) { info(S, [['Choisis une figure.', GRIS, 16]], { x: IX5, y: 70 }); return; }
            if (c.choix === 0) {
              planCol(S, PS, (x, y) => x * x - y * y, [-3.5, -2.5, -1.5, -0.6, 0.6, 1.5, 2.5, 3.5], 'm7c5s',
                flecheDir(PS, 0, 0, 1, 0, 70, { couleur: ROUGE }) + flecheDir(PS, 0, 0, -1, 0, 70, { couleur: ROUGE }) + flecheDir(PS, 0, 0, 0, 1, 70, { couleur: BLEU }) + flecheDir(PS, 0, 0, 0, -1, 70, { couleur: BLEU })
                + PS.point(0, 0, { r: 7, fond: ORANGE }) + NUM.etiquette(PS.X(0.55), PS.Y(0.55), 'col', ENCRE, { taille: 14 }));
              info(S, [['Un col (diapo 48)', ENCRE, 19, 800], ['∇f = 0 au centre', GRIS, 17], ['→ f monte (rouge)', ROUGE, 17, 800], ['↑ f descend (bleu)', BLEU, 17, 800]], { x: IX5, y: 70, pas: 40 });
              return;
            }
            const V = cheminVallee();
            planVallee(S, flecheDir(PV, 0.55, 0.45, -33.35, 29.5, 52) + NUM.t(PV.X(0.55) - 66, PV.Y(0.45) - 22, '∇f', `font-size="16" font-weight="800" fill="${ROUGE}"`));
            S.dessine(PV.point(-0.5, 0.5, { r: 6, fond: ROUGE, label: 'X₀', dx: 0, dy: -14 }));
            await jouePts(S, PV, V.slice(0, 301), { anim: c.anim, duree: 4000, points: false, ep: 1.6, couleur: ENCRE, r: 5, clip: 'm7c5v' });
            info(S, [['Une vallée (diapo 49)', ENCRE, 19, 800], ['au fond : zigzag', GRIS, 17], ['à tout petits pas', GRIS, 17]], { x: IX5, y: 70, pas: 40 });
          },
          panneau: () => carnet5({ optimal: true, iteres: true, cond: new Set(['q1', 'q2']), qI: true, pieges: true }) }],
      texte: 'Retour à la mission. Dans la vallée, les flèches ∇f de la diapo 49 traversent la vallée, presque perpendiculaires à son fond.',
      q: { p: 'Pourquoi la descente avance-t-elle si mal le long du fond ?', colonne: true, o: [
        ['−∇f est perpendiculaire aux lignes de niveau : il pointe en travers de la vallée, presque pas le long du fond', true, 'Les lignes de niveau longent la vallée, donc −∇f la traverse : chaque pas va d\'un bord à l\'autre et n\'avance que très peu vers le minimum.'],
        ['Le pas optimal est trop grand et fait diverger la suite', false, 'Le pas optimal fait baisser f à chaque itération : pas de divergence. Le problème vient de la direction −∇f.'],
        ['Au fond de la vallée, ∇f = 0 partout', false, '∇f = 0 seulement en un point critique. Le long du fond, ∇f n\'est pas nul, mais il pointe en travers.']] },
      panneau: () => carnet5({ optimal: true, iteres: true, cond: new Set(['q1', 'q2']), qI: true, pieges: true }),
      async scene(S, r) {
        cadreD(S);
        const V = cheminVallee();
        planVallee(S, flecheDir(PV, 0.55, 0.45, -33.35, 29.5, 52) + flecheDir(PV, 0.55, 0.45, 33.35, -29.5, 52, { couleur: VERT }) + NUM.t(PV.X(0.55) - 66, PV.Y(0.45) - 22, '∇f', `font-size="16" font-weight="800" fill="${ROUGE}"`));
        await jouePts(S, PV, V.slice(0, 301), { anim: false, points: false, ep: 1.6, couleur: ENCRE, r: 5, clip: 'm7c5v' });
        info(S, [['vallée : lignes de niveau allongées', GRIS, 16], ['flèche rouge : ∇f', ROUGE, 17, 800], ['flèche verte : −∇f', VERT, 17, 800]], { x: IX5, y: 70, pas: 40 });
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais régler le pas à chaque itération.'
        + H.cle('à pas optimal, α<sub>k</sub> minimise f(X<sub>k</sub> − α∇f(X<sub>k</sub>)) (<b>recherche linéaire</b>) : on s\'arrête là où la droite touche une ligne de niveau. '
          + 'Pour f(x) = ½xᵀQx − bᵀx, la convergence est linéaire et dépend du <b>conditionnement</b> λ<sub>max</sub>(Q)/λ<sub>min</sub>(Q) : 4 itérations pour l\'exemple 1 (rapport 2), '
          + '15 pour l\'exemple 2 (rapport 10), <b>une seule si Q = qI</b>. Un col (∇f = 0 sans minimum) ou une vallée peuvent arrêter ou ralentir la descente.'),
      panneau: () => carnet5({ optimal: true, iteres: true, cond: new Set(['q1', 'q2']), qI: true, pieges: true }),
      scene(S) {
        planQ(S, EX2);
        cadreD(S);
        jouePts(S, PQ, OPT2.L, { anim: false });
        info(S, [['Exemple 2 : 15 itérations', ENCRE, 18, 800], ['λmax/λmin = 10', ROUGE, 18, 800], ['Q = qI : 1 itération', VERT, 18, 800]], { x: IX5, y: 70, pas: 40 });
      } }
  ]
});

/* =========================================================================================================
   m7-n6 · La hessienne (diapos 55 à 59)
   ========================================================================================================= */
const MINI = [0, 1, 2].map(i => NUM.plan({ x: 50 + i * 290, y: 40, w: 230, h: 230, xmin: -2, xmax: 2, ymin: -2, ymax: 2, gradX: [-2, 0, 2], gradY: [-2, 0, 2] }));
const TROIS = [
  { nom: 'x² + y²', F: (x, y) => x * x + y * y, H: [[2, 0], [0, 2]], vp: '2 et 2', nature: 'minimum', c: VERT, niv: [0.3, 0.8, 1.5, 2.5, 3.5, 5] },
  { nom: '−x² − y²', F: (x, y) => -x * x - y * y, H: [[-2, 0], [0, -2]], vp: '−2 et −2', nature: 'maximum', c: ROUGE, niv: [-5, -3.5, -2.5, -1.5, -0.8, -0.3] },
  { nom: 'x² − y²', F: (x, y) => x * x - y * y, H: [[2, 0], [0, -2]], vp: '2 et −2', nature: 'col', c: AMBRE, niv: [-3.5, -2.5, -1.5, -0.6, 0.6, 1.5, 2.5, 3.5] }];
/* flèches −∇f (descente) sur une grille, comme les champs de flèches des diapos 41-42 */
function champ(P, gF, o = {}) {
  let s = '';
  for (let i = -1.5; i <= 1.51; i += 0.75) for (let j = -1.5; j <= 1.51; j += 0.75) {
    if (Math.abs(i) < 0.01 && Math.abs(j) < 0.01) continue;
    const [gx, gy] = gF(i, j), l = Math.hypot(gx, gy); if (l < 1e-9) continue;
    s += flecheDir(P, i, j, -gx, -gy, o.l || 18, { couleur: o.couleur || GRIS, ep: 2 });
  }
  return s;
}
const gradTrois = [(x, y) => [2 * x, 2 * y], (x, y) => [-2 * x, -2 * y], (x, y) => [2 * x, -2 * y]];
function carnet6(o = {}) {
  let h = H.champ('Hessienne', 'H<sub>ij</sub> = ∂²f / ∂x<sub>i</sub>∂x<sub>j</sub>') + H.champ('Symétrique', 'H<sub>ij</sub> = H<sub>ji</sub>');
  if (o.h1) h += H.champ('Exemple 1', mat([[2, 0], [0, 1]]), o.h1 === 'new' ? 'new' : '');
  if (o.h2) h += H.champ('x² + 2xy', mat([[2, 2], [2, 0]]), o.h2 === 'new' ? 'new' : '');
  let a = '';
  if (o.nature) a += H.table(['f', 'H en (0, 0)', 'nature'], TROIS.map((t, i) => [t.nom, mat(t.H), o.nature.has(i) ? t.nature : aTrouver('?')]));
  if (o.suff) a += H.champ('Condition suffisante', '∇f(x*) = 0 et H définie positive (H &gt; 0)', o.suff === 'new' ? 'new' : '');
  let b = '';
  if (o.newton) b += H.champ('Newton (dim. n)', 'X<sub>k+1</sub> = X<sub>k</sub> − H<sub>k</sub>(f)<sup>−1</sup> ∇f(X<sub>k</sub>)', o.newton === 'new' ? 'new' : '')
    + H.champ('Exemples 1 et 2', 'le minimum en une itération');
  if (o.bfgs) b += H.champ('Problème', 'inverser une matrice n × n à chaque itération') + H.champ('Quasi-Newton', 'approcher H<sub>k</sub><sup>−1</sup> : BFGS', o.bfgs === 'new' ? 'new' : '');
  if (o.bilan) b += H.champ('Bilan', 'tester plusieurs initialisations', o.bilan === 'new' ? 'new' : '');
  return H.env('data', 'La hessienne', 'diapo 55', h) + (a ? H.env('paquet', 'Nature d\'un point critique', 'diapos 56-57', a) : '')
    + (b ? H.env('trame', 'Méthode du second ordre', 'diapos 58-59', b) : '') + (o.vide ? H.vide(o.vide) : '');
}
const CASES1 = [['h11', 0, 0, '∂²f/∂x<1>² = ∂(2x<1> − 3)/∂x<1> = 2'], ['h12', 0, 1, '∂²f/∂x<1>∂x<2> = ∂(x<2> − 3)/∂x<1> = 0'],
  ['h21', 1, 0, '∂²f/∂x<2>∂x<1> = ∂(2x<1> − 3)/∂x<2> = 0'], ['h22', 1, 1, '∂²f/∂x<2>² = ∂(x<2> − 3)/∂x<2> = 1']];
const BFGS = [['B', 'Broyden'], ['F', 'Fletcher'], ['G', 'Goldfarb'], ['S', 'Shanno']];
const P6 = NUM.plan({ x: 70, y: 20, w: 390, h: 340, xmin: 0, xmax: 6, ymin: -10, ymax: 10, gradX: [0, 1, 2, 3, 4, 5, 6], gradY: [-10, -5, 0, 5, 10], titreX: 'x', titreY: 'f(x)' });
const DEPARTS = [0.5, 2, 3, 5].map(x0 => suite(x0, 0.01, 300));

JEU.niveau('m7-n6', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'Des matrices hessiennes, les lignes de niveau d\'un minimum, d\'un maximum et d\'un col, la méthode de Newton en dimension 2 et des descentes depuis plusieurs départs',
  astuce: 'Fais ce que demande « Le cours » sur la figure ; le carnet, à droite, garde ce que tu as trouvé. Flèches ← → pour avancer ou reculer.',
  init: () => {},
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Au fond d'un creux, au sommet d'une bosse ou sur un col, ∇f = 0 : le gradient seul ne les distingue pas. Le prof utilise les <b>dérivées secondes</b>,
        rangées dans la <b>matrice hessienne</b> (diapo 55).
        <p><b>Ta mission :</b> lire la nature d'un point critique avec la hessienne, puis accélérer la descente avec Newton en dimension n.</p>`,
      panneau: () => carnet6({ vide: 'Le carnet se remplira au fil des étapes.' }),
      async scene(S, r) {
        const g = S.dessine('<g></g>');
        g.innerHTML = TROIS.map((t, i) => `${clipR(MINI[i], 'm7c6' + i)}${MINI[i].svg}<g clip-path="url(#m7c6${i})">${isos(MINI[i], t.F, t.niv, { couleur: couleurCol, n: 50 })}</g>${MINI[i].point(0, 0, { r: 6, fond: ORANGE })}`
          + NUM.t(MINI[i].x + 115, 312, ['A', 'B', 'C'][i], `font-size="20" font-weight="800" fill="${ENCRE}"`)).join('')
          + NUM.t(450, 350, 'En (0, 0), les trois fonctions ont ∇f = 0. Creux, bosse ou col ?', `font-size="17" font-weight="800" fill="${TEAL}"`);
        if (r.anim) await S.apparait(g, 700);
      } },

    { titre: 'La matrice hessienne', source: 'Cours 3 · diapo 55',
      cours: [
        { texte: `${H.def('Hessienne H(f) :', 'la matrice carrée des dérivées partielles secondes de f, de coefficient H<sub>ij</sub> = ∂²f/∂x<sub>i</sub>∂x<sub>j</sub>.')}
            Exemple 1 du niveau 5 : f = x₁² + x₂²/2 − 3(x₁ + x₂), avec ∂f/∂x₁ = 2x₁ − 3 et ∂f/∂x₂ = x₂ − 3.`,
          faire: 'Clique sur les quatre cases de H.',
          action: { clic: CASES1.map(c => c[0]) },
          apres: 'H = (2, 0 ; 0, 1) : c\'est la matrice Q de l\'exemple 1 (diapo 53 : H(x*) = Q). Elle est la même en tout point.',
          scene(S, c) {
            S.dessine(boite(40, 30, 380, 330) + NUM.t(230, 70, 'H(f) pour l\'exemple 1', `font-size="17" font-weight="800" fill="${ENCRE}"`) + NUM.t(108, 200, 'H =', `font-size="20" font-weight="800" fill="${ENCRE}"`));
            S.dessine(matriceSVG(255, 195, [[2, 0], [0, 1]], { lc: 92, lh: 66, taille: 22, k: (i, j) => CASES1.find(x => x[1] === i && x[2] === j)[0], vu: (i, j) => c.vus.has(CASES1.find(x => x[1] === i && x[2] === j)[0]) }));
            cadreD(S);
            const d = CASES1.find(x => x[0] === c.dernier);
            info(S, d ? [[`case (${d[1] + 1}, ${d[2] + 1})`, GRIS, 16], [d[3].split(' = ').slice(0, 2).join(' = '), ENCRE, 16, 700], [`= ${d[3].split(' = ').pop()}`, ROUGE, 22, 800]]
              : [['Clique sur une case « ? ».', GRIS, 16]], { x: IX, y: 70, pas: 40 });
          },
          panneau: c => carnet6({ h1: c.fait ? 'new' : false }) },
        { texte: 'Les termes <b>croisés</b> ∂²f/∂x₁∂x₂ et ∂²f/∂x₂∂x₁ sont égaux : H est une matrice <b>symétrique</b> (diapo 55). Exemple : f(x, y) = x² + 2xy, avec ∂f/∂x = 2x + 2y et ∂f/∂y = 2x.',
          faire: 'Clique sur les deux termes croisés.',
          action: { clic: ['c12', 'c21'] },
          apres: 'Les deux termes croisés valent 2 : H = (2, 2 ; 2, 0), symétrique. Pour n = 3 variables (x, y, z), H est une matrice 3 × 3 (exemple de la diapo 55).',
          scene(S, c) {
            S.dessine(boite(40, 30, 380, 330) + NUM.t(230, 70, 'H(f) pour f = x² + 2xy', `font-size="17" font-weight="800" fill="${ENCRE}"`) + NUM.t(108, 200, 'H =', `font-size="20" font-weight="800" fill="${ENCRE}"`));
            const cle = (i, j) => i !== j ? (i === 0 ? 'c12' : 'c21') : null;
            S.dessine(matriceSVG(255, 195, [[2, 2], [2, 0]], { lc: 92, lh: 66, taille: 22, k: cle, vu: (i, j) => i === j || c.vus.has(cle(i, j)) }));
            cadreD(S);
            info(S, c.dernier === 'c12' ? [['∂²f/∂x∂y = ∂(2x)/∂x', ENCRE, 17], ['= 2', ROUGE, 22, 800]] : c.dernier === 'c21' ? [['∂²f/∂y∂x = ∂(2x + 2y)/∂y', ENCRE, 17], ['= 2', ROUGE, 22, 800]]
              : [['∂²f/∂x² = 2, ∂²f/∂y² = 0', GRIS, 16], ['Clique sur un terme croisé.', GRIS, 16]], { x: IX, y: 70, pas: 40 });
          },
          panneau: c => carnet6({ h1: true, h2: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Nouvelle fonction : <b>f(x, y) = x² + 3xy + 2y²</b>.',
      q: { p: 'Calcule sa hessienne. Écris H₁₁ ; H₁₂ ; H₂₁ ; H₂₂.', saisie: { verifier: NUM.nombres([2, 3, 3, 4], 0, '∂f/∂x = 2x + 3y et ∂f/∂y = 3x + 4y : dérive encore chacune.'), essai: '2 ; 3 ; 3 ; 4', aide: 'H₁₁ ; H₁₂ ; H₂₁ ; H₂₂',
        ex: '∂f/∂x = 2x + 3y, ∂f/∂y = 3x + 4y. Donc ∂²f/∂x² = 2, ∂²f/∂x∂y = ∂²f/∂y∂x = 3, ∂²f/∂y² = 4 : H = (2, 3 ; 3, 4), symétrique.' } },
      panneau: () => carnet6({ h1: true, h2: true }),
      scene(S, r) {
        S.dessine(boite(40, 30, 380, 330) + NUM.t(230, 70, 'f = x² + 3xy + 2y²', `font-size="17" font-weight="800" fill="${ENCRE}"`) + NUM.t(108, 200, 'H =', `font-size="20" font-weight="800" fill="${ENCRE}"`));
        S.dessine(matriceSVG(255, 195, [[2, 3], [3, 4]], { lc: 92, lh: 66, taille: 22, vu: () => r.repondu }));
        cadreD(S);
        info(S, [['∂f/∂x = 2x + 3y', ENCRE, 17], ['∂f/∂y = 3x + 4y', ENCRE, 17], r.repondu ? ['H = (2, 3 ; 3, 4)', ROUGE, 20, 800] : ['H = ?', ROUGE, 20, 800]], { x: IX, y: 70, pas: 40 });
      } },

    { titre: 'Minimum, maximum ou col', source: 'Cours 3 · diapos 56 et 57', anim: true,
      cours: [
        { texte: `Diapo 56 : en un <b>minimum local</b>, le point est critique et la hessienne est <b>positive</b> ; en un <b>maximum local</b>, elle est <b>négative</b>.
            Si elle a au moins une valeur propre strictement positive et une strictement négative, le point critique est un <b>col</b>. (H diagonale : ses valeurs propres sont sur la diagonale.)`,
          faire: 'Compare trois fonctions en (0, 0).',
          action: { bascule: TROIS.map(t => t.nom) },
          apres: TROIS.map(t => `H = (${t.H[0][0]}, 0 ; 0, ${t.H[1][1]}) : valeurs propres ${t.vp} → <b>${t.nature}</b>${t.nature === 'col' ? ' (point selle, diapo 48)' : ''}.`),
          scene(S, c) {
            cadreD(S);
            if (c.choix == null) { info(S, [['Choisis une fonction.', GRIS, 16]], { x: IX, y: 70 }); return; }
            const t = TROIS[c.choix];
            planCol(S, PS, t.F, t.niv, 'm7c6s', champ(PS, gradTrois[c.choix], { couleur: VERT }) + PS.point(0, 0, { r: 7, fond: ORANGE }));
            info(S, [[`f = ${t.nom}`, ENCRE, 19, 800], [`H = (${t.H[0][0]}, 0 ; 0, ${t.H[1][1]})`, GRIS, 17], [`valeurs propres : ${t.vp}`, GRIS, 17], [t.nature, t.c, 22, 800], ['flèches vertes : −∇f', VERT, 15]], { x: IX, y: 70, pas: 40 });
          },
          panneau: c => carnet6({ h1: true, h2: true, nature: c.vus }) },
        { texte: `Diapo 57 : <b>condition suffisante</b> du 2nd ordre. Si ∇f(x*) = 0 et si H est <b>définie positive</b> (H &gt; 0 : toutes ses valeurs propres positives,
            et xᵀHx &gt; 0 pour x ≠ 0), alors x* est un minimum.`,
          faire: 'Vérifie-la sur l\'exemple 2 du niveau 5, en x* = (0,3 ; 3).',
          action: { bouton: 'Vérifier' },
          apres: 'Les deux conditions sont vraies : (0,3 ; 3) est un minimum, celui que le gradient à pas optimal atteignait en 15 itérations.',
          async scene(S, c) {
            planQ(S, EX2);
            cadreD(S);
            S.dessine(bille(PQ, 0.3, 3, { r: 7 }));
            const L = [['f = 5x<1>² + x<2>²/2 − 3(x<1> + x<2>)', ENCRE, 16, 800], ['∇f = (10x<1> − 3, x<2> − 3)', GRIS, 16], ['∇f(0,3 ; 3) = (0, 0)  ✓', VERT, 18, 800],
              ['H = (10, 0 ; 0, 1)', GRIS, 16], ['valeurs propres 10 et 1 > 0  ✓', VERT, 18, 800], ['⇒ minimum', ROUGE, 20, 800]];
            const gi = S.dessine('<g></g>');
            if (!c.fait && !c.anim) { gi.innerHTML = lignesSVG(L.slice(0, 2), { x: IX5, y: 60, pas: 40 }); return; }
            if (!c.anim) { gi.innerHTML = lignesSVG(L, { x: IX5, y: 60, pas: 40 }); return; }
            for (let m = 2; m <= L.length; m++) { gi.innerHTML = lignesSVG(L.slice(0, m), { x: IX5, y: 60, pas: 40 }); await S.pause(550); }
          },
          panneau: c => carnet6({ h1: true, h2: true, nature: new Set([0, 1, 2]), suff: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. <b>f(x, y) = 3x² − 2y²</b> : en (0, 0), ∇f = (6x, −4y) = (0, 0).',
      q: { p: 'Quelle est la nature du point critique (0, 0) ?', o: [
        ['Un col', true, 'H = (6, 0 ; 0, −4) : une valeur propre strictement positive (6) et une strictement négative (−4) → col (diapo 56).'],
        ['Un minimum', false, 'Il faudrait H positive. Or −4 &lt; 0 : f diminue dans la direction y.'],
        ['Un maximum', false, 'Il faudrait H négative. Or 6 &gt; 0 : f augmente dans la direction x.']] },
      panneau: () => carnet6({ h1: true, h2: true, nature: new Set([0, 1, 2]), suff: true }),
      scene(S, r) {
        cadreD(S);
        planCol(S, PS, (x, y) => 3 * x * x - 2 * y * y, r.repondu ? [-6, -4, -2.5, -1, 1, 2.5, 4, 6, 9] : [], 'm7c6s', (r.repondu ? champ(PS, (x, y) => [6 * x, -4 * y], { couleur: VERT }) : '') + PS.point(0, 0, { r: 7, fond: ORANGE }));
        info(S, [['f = 3x² − 2y²', ENCRE, 19, 800], ['∇f(0, 0) = (0, 0)', GRIS, 17], [r.repondu ? 'H = (6, 0 ; 0, −4)' : 'H = ?', GRIS, 17], r.repondu ? ['6 > 0 et −4 < 0 : col', AMBRE, 20, 800] : null], { x: IX, y: 70, pas: 40 });
      } },

    { titre: 'Newton en dimension n', source: 'Cours 3 · diapo 58', anim: true,
      cours: [
        { texte: `Diapo 58 : en dimension n, Newton remplace 1/f″ par l'<b>inverse de la hessienne</b> :
            ${NUM.f('X<sub>k+1</sub> = X<sub>k</sub> − H<sub>k</sub>(f)<sup>−1</sup> ∇f(X<sub>k</sub>)')}
            Exemple 1, depuis X₀ = (−2, −7) : ∇f(X₀) = (−7, −10) et H = (2, 0 ; 0, 1), diagonale, donc H⁻¹ = (1/2, 0 ; 0, 1).`,
          faire: 'Fais une itération de Newton.',
          action: { bouton: 'Itérer' },
          apres: 'H⁻¹∇f = (−7/2, −10) = (−3,5 ; −10), donc X₁ = (−2 + 3,5 ; −7 + 10) = <b>(1,5 ; 3)</b> : le minimum en <b>une</b> itération, contre 4 pour le gradient à pas optimal (en gris).',
          async scene(S, c) {
            planQ(S, EX1);
            cadreD(S);
            jouePts(S, PQ, OPT1.L, { anim: false, couleur: '#9aa6bd', sansBille: true });
            const fin = c.fait || c.anim;
            await jouePts(S, PQ, fin ? [[-2, -7], [1.5, 3]] : [[-2, -7]], { anim: c.anim, duree: 1500, couleur: VIOLET });
            info(S, [['∇f(X<0>) = (−7, −10)', GRIS, 16], ['H⁻¹ = (1/2, 0 ; 0, 1)', GRIS, 16], fin ? ['H⁻¹∇f = (−3,5 ; −10)', ENCRE, 18, 800] : null, fin ? ['X<1> = (1,5 ; 3) : le minimum', VIOLET, 19, 800] : ['X<1> = ?', VIOLET, 19, 800]], { x: IX5, y: 70, pas: 40 });
          },
          panneau: c => carnet6({ h1: true, h2: true, nature: new Set([0, 1, 2]), suff: true, newton: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Exemple 2 : f = 5x₁² + x₂²/2 − 3(x₁ + x₂), même départ X₀ = (−2, −7). <b>∇f(X₀) = (−23, −10)</b> et <b>H = (10, 0 ; 0, 1)</b>.',
      q: { p: 'Calcule X₁ par Newton. Écris x₁ ; x₂.', saisie: { verifier: NUM.nombres([0.3, 3], 0.001, 'H⁻¹ = (1/10, 0 ; 0, 1) ; X₁ = X₀ − H⁻¹∇f(X₀).'), essai: '0,3 ; 3', aide: 'x₁ ; x₂',
        ex: 'H⁻¹∇f = (−23/10, −10) = (−2,3 ; −10). X₁ = (−2 + 2,3 ; −7 + 10) = (0,3 ; 3) : le minimum en une itération, contre 15 pour le gradient à pas optimal.' } },
      panneau: () => carnet6({ h1: true, h2: true, nature: new Set([0, 1, 2]), suff: true, newton: true }),
      async scene(S, r) {
        planQ(S, EX2);
        cadreD(S);
        jouePts(S, PQ, OPT2.L, { anim: false, couleur: '#9aa6bd', sansBille: true });
        await jouePts(S, PQ, r.repondu ? [[-2, -7], [0.3, 3]] : [[-2, -7]], { anim: r.anim, duree: 1500, couleur: VIOLET });
        info(S, [['∇f(X<0>) = (−23, −10)', GRIS, 16], ['H = (10, 0 ; 0, 1)', GRIS, 16], [r.repondu ? 'X<1> = (0,3 ; 3)' : 'X<1> = ?', VIOLET, 19, 800], r.repondu ? ['1 itération (gradient : 15)', VERT, 17, 800] : null], { x: IX5, y: 70, pas: 40 });
      } },

    { titre: 'Le prix de Newton', source: 'Cours 3 · diapo 58',
      cours: [
        { texte: 'Problème (diapo 58) : il faut <b>inverser une matrice n × n à chaque itération</b>. Avec n variables, H a n × n coefficients.',
          faire: 'Regarde la taille de H.',
          action: { bascule: ['n = 2', 'n = 3', 'n = 1000'] },
          apres: ['2 × 2 = 4 coefficients : facile à inverser, comme dans l\'exemple 1.', '3 × 3 = 9 coefficients (variables x, y, z, exemple de la diapo 55).', '1000 × 1000 = 1 000 000 coefficients à calculer et à inverser, à chaque itération !'],
          scene(S, c) {
            cadreD(S);
            if (c.choix == null) { info(S, [['Choisis une taille n.', GRIS, 16]], { x: IX, y: 70 }); return; }
            const m = [2, 3, 40][c.choix], cote = 300, pas = cote / m, x0 = 80, y0 = 40;
            let s = `<rect x="${x0}" y="${y0}" width="${cote}" height="${cote}" fill="#f0fdfa" stroke="${TEAL}" stroke-width="2.5"/>`;
            for (let i = 1; i < m; i++) s += `<path d="M${x0 + i * pas} ${y0}V${y0 + cote}M${x0} ${y0 + i * pas}H${x0 + cote}" stroke="${TEAL}" stroke-width="${m > 10 ? 0.7 : 2}"/>`;
            if (m <= 3) for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) s += NUM.t(x0 + (j + .5) * pas, y0 + (i + .5) * pas + 6, `H<${i + 1}${j + 1}>`, `font-size="17" font-weight="700" fill="${ENCRE}"`);
            S.dessine(`<g>${s}${NUM.t(x0 + cote / 2, y0 + cote + 34, m > 10 ? '1000 × 1000 (dessin réduit)' : `${m} × ${m}`, `font-size="16" font-weight="800" fill="${GRIS}"`)}</g>`);
            info(S, [[`n = ${['2', '3', '1000'][c.choix]}`, ENCRE, 20, 800], [`n × n = ${['4', '9', '1 000 000'][c.choix]} coefficients`, ROUGE, 19, 800], ['à inverser à chaque itération', GRIS, 16]], { x: IX, y: 70, pas: 40 });
          },
          panneau: () => carnet6({ h1: true, h2: true, nature: new Set([0, 1, 2]), suff: true, newton: true }) },
        { texte: `D'où les méthodes <b>quasi-Newton</b> : au lieu d'inverser H<sub>k</sub>, on <b>approche H<sub>k</sub><sup>−1</sup></b>. La diapo 58 cite la méthode <b>BFGS</b>.`,
          faire: 'Clique sur les quatre lettres de BFGS.',
          action: { clic: BFGS.map(b => b[0]) },
          apres: 'BFGS = Broyden, Fletcher, Goldfarb, Shanno. <b>Coquille de la diapo 58</b> : elle écrit « Goldfard » pour Goldfarb.',
          scene(S, c) {
            BFGS.forEach(([l, nom], i) => {
              const x = 140 + i * 210, vu = c.vus.has(l);
              S.dessine(`<g data-k="${l}"><rect class="cadre" x="${x - 80}" y="80" width="160" height="200" rx="18" fill="${vu ? '#f0fdfa' : '#fff'}" stroke="${vu ? TEAL : '#d6deee'}" stroke-width="2.5"/>
                ${NUM.t(x, 170, l, `font-size="64" font-weight="900" fill="${vu ? TEAL : '#9aa6bd'}"`)}${NUM.t(x, 240, vu ? nom : '?', `font-size="19" font-weight="800" fill="${ENCRE}"`)}</g>`);
            });
            S.dessine(NUM.t(450, 340, c.vus.has('G') ? 'diapo 58 : « Goldfard » (coquille pour Goldfarb)' : 'quasi-Newton : approcher H⁻¹', `font-size="16" font-weight="700" fill="${GRIS}"`));
          },
          panneau: c => carnet6({ h1: true, h2: true, nature: new Set([0, 1, 2]), suff: true, newton: true, bfgs: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Une fonction de <b>n = 10 000</b> variables.',
      q: { p: 'Combien de coefficients a sa hessienne ?', saisie: { verifier: NUM.nombre(1e8, 0, 'H est une matrice n × n.'), essai: '100000000', aide: 'un nombre (1e8 accepté)',
        ex: '10 000 × 10 000 = 100 000 000 coefficients. Les recalculer et inverser la matrice à chaque itération est le problème de la diapo 58 : d\'où les quasi-Newton, comme BFGS.' } },
      panneau: () => carnet6({ h1: true, h2: true, nature: new Set([0, 1, 2]), suff: true, newton: true, bfgs: true }),
      scene(S, r) {
        cadreD(S);
        info(S, [['n = 10 000 variables', ENCRE, 20, 800], ['H : matrice n × n', GRIS, 17], [r.repondu ? '100 000 000 coefficients' : '? coefficients', ROUGE, 20, 800], r.repondu ? ['→ quasi-Newton (BFGS)', VERT, 18, 800] : null], { x: IX, y: 70, pas: 40 });
        S.dessine(`<g><rect x="80" y="40" width="300" height="300" fill="#f0fdfa" stroke="${TEAL}" stroke-width="2.5"/>${Array.from({ length: 49 }, (_, i) => `<path d="M${80 + (i + 1) * 6} 40V340M80 ${40 + (i + 1) * 6}H380" stroke="${TEAL}" stroke-width=".5"/>`).join('')}</g>`);
      } },

    { titre: 'Le bilan du prof', source: 'Cours 3 · diapo 59', anim: true,
      cours: [
        { texte: `Diapo 59 : la descente du gradient trouve <b>un</b> minimum ; ces fonctions ne sont pas convexes (nombreux minima), donc rien ne garantit que ce soit le meilleur.
            Il faut <b>tester plusieurs initialisations</b> et les comparer avant de conclure.`,
          faire: 'Lance quatre descentes sur la fonction du cours (α = 0,01).',
          action: { bouton: 'Lancer 4 descentes' },
          apres: `Deux descentes finissent en x = 1,39 (f = −1,38), deux en x = 4,33 (f = −6,91) : on garde la meilleure, 4,33. La diapo 59 ajoute : la recherche peut ne pas converger
            ou rester « bloquée » (dans une vallée), et un bon choix du pas accélère la convergence sans garantir l'optimalité.`,
          async scene(S, c) {
            S.dessine(`<g>${clipR(P6, 'm7c6f')}${P6.svg}<g clip-path="url(#m7c6f)">${P6.courbe(f, { couleur: TEAL, ep: 3 })}</g></g>`);
            cadres(S, 'Quatre initialisations', ['x<0> = 0,5 ; 2 ; 3 ; 5', 'α = 0,01'], { dyn: true });
            const fin = c.fait || c.anim, g = S.dessine('<g></g>');
            const poser = t => { g.innerHTML = DEPARTS.map(L => { const x = L[Math.min(L.length - 1, Math.round(t * (L.length - 1)))]; return bille(P6, x, f(x), { r: 7 }); }).join(''); };
            const lig = fin ? [['x<0> = 0,5 et 2 → 1,39', AMBRE, 17, 800], ['f = −1,38', AMBRE, 16], ['x<0> = 3 et 5 → 4,33', VERT, 17, 800], ['f = −6,91 : la meilleure', VERT, 16, 800]] : [['Lance les descentes.', GRIS, 16]];
            if (!c.anim) { poser(fin ? 1 : 0); info(S, lig, { pas: 32 }); return; }
            await S.tween(2600, (k, u) => poser(Math.pow(u, 0.5)));
            info(S, lig, { pas: 32 });
          },
          panneau: c => carnet6({ h1: true, h2: true, nature: new Set([0, 1, 2]), suff: true, newton: true, bfgs: true, bilan: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Pour une fonction de 2 variables, trois initialisations donnent trois résultats : <b>f(X*) = 2,1 ; −3,4 ; −3,4</b>.',
      q: { p: 'Que conclure ?', colonne: true, o: [
        ['On garde le X* de f = −3,4, le meilleur trouvé, sans certitude que ce soit le minimum global', true, 'On compare et on garde la meilleure. Mais rien ne permet de s\'assurer de l\'optimalité (diapo 59) : d\'autres initialisations pourraient trouver mieux.'],
        ['Le minimum global vaut −3,4 à coup sûr, puisque deux descentes le trouvent', false, 'Rien ne permet de s\'assurer de l\'optimalité (diapo 59) : une autre initialisation pourrait trouver plus bas.'],
        ['On garde la première, f = 2,1 : les autres initialisations ne servent à rien', false, 'Il faut comparer les initialisations et garder la meilleure : ici f = −3,4 &lt; 2,1.']] },
      panneau: () => carnet6({ h1: true, h2: true, nature: new Set([0, 1, 2]), suff: true, newton: true, bfgs: true, bilan: true }),
      scene(S, r) {
        cadreD(S);
        [['init. 1', '2,1'], ['init. 2', '−3,4'], ['init. 3', '−3,4']].forEach(([a, b], i) => S.dessine(`<g>${boite(60 + i * 120, 120, 100, 150, r.repondu && i ? '#f0fdf4' : '#fff')}${NUM.t(110 + i * 120, 165, a, `font-size="15" font-weight="800" fill="${GRIS}"`)}${NUM.t(110 + i * 120, 225, b, `font-size="22" font-weight="800" fill="${r.repondu && i ? VERT : ENCRE}"`)}</g>`));
        info(S, [['f(X*) trouvés : 2,1 ; −3,4 ; −3,4', ENCRE, 17, 800], r.repondu ? ['on garde −3,4', VERT, 19, 800] : ['que conclure ?', GRIS, 16], r.repondu ? ['minimum global ? pas garanti', ROUGE, 17, 800] : null], { x: IX, y: 70, pas: 40 });
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu as terminé le cours 3 : de la dérivée à la hessienne.'
        + H.cle('la hessienne <b>H<sub>ij</sub> = ∂²f/∂x<sub>i</sub>∂x<sub>j</sub></b> est symétrique. En un point critique : minimum local ⇒ H positive, maximum local ⇒ H négative, '
          + 'valeurs propres de signes opposés ⇒ <b>col</b> ; ∇f = 0 et H définie positive ⇒ minimum. Newton en dimension n : <b>X<sub>k+1</sub> = X<sub>k</sub> − H<sub>k</sub><sup>−1</sup>∇f(X<sub>k</sub>)</b> '
          + '(une itération sur les exemples 1 et 2) ; inverser H coûte cher, d\'où les quasi-Newton comme BFGS. Et toujours : tester plusieurs initialisations.'),
      panneau: () => carnet6({ h1: true, h2: true, nature: new Set([0, 1, 2]), suff: true, newton: true, bfgs: true, bilan: true }),
      scene(S) {
        S.dessine(TROIS.map((t, i) => `${clipR(MINI[i], 'm7c6' + i)}${MINI[i].svg}<g clip-path="url(#m7c6${i})">${isos(MINI[i], t.F, t.niv, { couleur: couleurCol, n: 50 })}</g>${MINI[i].point(0, 0, { r: 6, fond: ORANGE })}`
          + NUM.t(MINI[i].x + 115, 312, `${['A', 'B', 'C'][i]} : ${t.nature}`, `font-size="19" font-weight="800" fill="${t.c}"`)).join('')
          + NUM.t(450, 350, 'H > 0 : minimum · H < 0 : maximum · signes opposés : col', `font-size="17" font-weight="800" fill="${TEAL}"`));
      } }
  ]
});
})();
