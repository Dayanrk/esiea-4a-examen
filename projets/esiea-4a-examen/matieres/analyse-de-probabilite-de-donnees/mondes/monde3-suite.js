/* Monde 3 · Tests d'hypothèses — suite : niveaux 2 à 6 (le niveau 1, modèle de la matière, est dans monde3.js).
   Source : APD_S5a_Tests_hypotheses_presentation_generale_SY02 (1).ipynb : partie 1 (choix du seuil, risque β),
   parties 3 à 6 (région critique, statistique décisionnelle, méthode, propriétés des risques, catégories de tests,
   p-valeur, t.test) et partie 8 (exercice « Excès de sel »). Page de cours : projet campus,
   cours/03-tests-hypotheses.md, sections 1 (à partir de « Comment choisir le seuil ») à 9 ; la section 2, déjà vue
   dans m3-n1, n'est pas répétée.
   Tous les nombres et toutes les sorties R affichés ont été recalculés avec Rscript (R 4.6.1).
   Écarts du notebook, signalés dans l'étape concernée : β = 0,377 affiché au lieu de 0,296 (ceiling(100*0.28) vaut 29,
   m3-n3 étape 5) ; seuil médian écrit (m0 − m1)/2 au lieu de (m0 + m1)/2 (m3-n6 étape 13).
   Niveaux : m3-n2 (14 étapes), m3-n3 (14), m3-n4 (13), m3-n5 (14), m3-n6 (16). */
(() => {
const { D, H } = JEU;

/* =====================================================================
   Aides communes aux cinq niveaux (locales à ce fichier)
   ===================================================================== */
const BLEU = '#2554c7', VERT = '#157347', ROUGE = '#b42318', JAUNE = '#f59e0b', ROSE = '#e8836f';
const VERT_C = '#a7dcbf', BLEU_C = '#c9d8ff', ENCRE = '#1b2440', GRIS = '#55607a';
const vu = (r, k) => r.i > k || (r.i === k && r.repondu);
const neuf = (r, k) => (r.i === k && r.repondu ? 'new' : '');
const tx = (x, y, s, { t = 15, c = ENCRE, g = 700, a = '' } = {}) => D.txt(x, y, s, `font-size="${t}" font-weight="${g}" fill="${c}" ${a}`);
const MONO = D.MONO;
const HALO = 'stroke="#fff" stroke-width="4" paint-order="stroke" stroke-linejoin="round"';
/* encadré de texte : lignes = [[texte, couleur?], …] */
function boite(x, y, w, lignes, { bord = ENCRE, fond = '#fff', t = 15, k = '', mono = false } = {}) {
  const hh = 14 + lignes.length * (t + 9);
  return `<g ${k ? `data-k="${k}"` : ''}><rect class="cadre" x="${x}" y="${y}" width="${w}" height="${hh}" rx="12" fill="${fond}" stroke="${bord}" stroke-width="2.2"/>`
    + lignes.map(([s, c], i) => tx(x + w / 2, y + 4 + (i + 1) * (t + 9) - 4, s, { t, c: c || ENCRE, a: mono ? MONO : '' })).join('') + '</g>';
}
const binom = (n, j) => `<span class="m3s-bi">(<span class="m3s-bc"><span>${n}</span><span>${j}</span></span>)</span>`;
JEU.css(`.m3s-bi{display:inline-flex;align-items:center}.m3s-bc{display:inline-flex;flex-direction:column;line-height:1.05;font-size:.78em;margin:0 1px;text-align:center}`);

/* surligne la ligne i d'une console APD.console de configuration cfg */
const surligne = (cfg, i, c = JAUNE) => `<rect x="${cfg.x + 6}" y="${cfg.y + 34 + i * 21}" width="${cfg.w - 12}" height="21" rx="5" fill="${c}" fill-opacity=".22" stroke="${c}" stroke-width="2"/>`;
/* console affichée avant la réponse (invite vide), puis tapée après */
async function consoleSaisie(S, r, cfg, avant, apres) {
  if (!r.repondu) return S.dessine(APD.console({ ...cfg, lignes: avant }));
  return APD.taper(S, { ...cfg, lignes: apres }, r.anim);
}

/* --- saisie d'une expression R : on l'évalue (nombres, + − * / ^, parenthèses, pnorm, qnorm, pbinom, sqrt,
       arguments nommés), on vérifie la fonction demandée et la valeur. Sert quand plusieurs écritures sont justes. --- */
const FORMELS = { pnorm: ['q', 'mean', 'sd', 'lower.tail'], qnorm: ['p', 'mean', 'sd', 'lower.tail'], pbinom: ['q', 'size', 'prob', 'lower.tail'], sqrt: ['x'] };
const APPEL = {
  pnorm: a => { const p = APD.loi.pnorm(a.q, a.mean, a.sd); return a['lower.tail'] ? p : 1 - p; },
  qnorm: a => a.mean + a.sd * APD.loi.qnorm(a['lower.tail'] ? a.p : 1 - a.p),
  pbinom: a => { if (a.size == null || a.prob == null) throw 0; const p = APD.loi.pbinom(a.q, a.size, a.prob); return a['lower.tail'] ? p : 1 - p; },
  sqrt: a => Math.sqrt(a.x)
};
function evalR(src) {
  const s = String(src).trim().replace(/;+$/, '').replace(/^[A-Za-z.][\w.]*\s*(<-|=(?!=))\s*/, '');
  const toks = s.match(/\d+\.?\d*(?:e[-+]?\d+)?|\.\d+(?:e[-+]?\d+)?|[A-Za-z.][\w.]*|\S/gi) || [];
  let i = 0; const fns = new Set();
  const voir = () => toks[i];
  const prendre = t => { if (i >= toks.length || (t != null && toks[i] !== t)) throw 0; return toks[i++]; };
  const expr = () => { let v = terme(); while (voir() === '+' || voir() === '-') { const o = prendre(), w = terme(); v = o === '+' ? v + w : v - w; } return v; };
  const terme = () => { let v = unaire(); while (voir() === '*' || voir() === '/') { const o = prendre(), w = unaire(); v = o === '*' ? v * w : v / w; } return v; };
  const unaire = () => { if (voir() === '-') { prendre(); return -unaire(); } if (voir() === '+') { prendre(); return unaire(); } return puiss(); };
  const puiss = () => { const v = atome(); if (voir() === '^') { prendre(); return v ** unaire(); } return v; };
  function atome() {
    const t = prendre();
    if (/^(\d|\.\d)/.test(t)) return Number(t);
    if (t === '(') { const v = expr(); prendre(')'); return v; }
    if (t === 'TRUE' || t === 'T') return true;
    if (t === 'FALSE' || t === 'F') return false;
    if (!FORMELS[t]) throw 0;
    prendre('(');
    const pos = [], nom = {};
    if (voir() !== ')') for (;;) {
      if (/^[A-Za-z.]/.test(voir() || '') && toks[i + 1] === '=' && toks[i + 2] !== '=') { const k = prendre(); prendre('='); nom[k] = expr(); }
      else pos.push(expr());
      if (voir() === ',') { prendre(); continue; }
      break;
    }
    prendre(')');
    const libres = FORMELS[t].filter(f => !(f in nom));
    if (pos.length > libres.length || Object.keys(nom).some(k => !FORMELS[t].includes(k))) throw 0;
    const a = { mean: 0, sd: 1, 'lower.tail': true, ...nom };
    pos.forEach((v, j) => { a[libres[j]] = v; });
    fns.add(t);
    return APPEL[t](a);
  }
  try { const v = expr(); return i === toks.length && typeof v === 'number' && Number.isFinite(v) ? { val: v, fns } : null; } catch { return null; }
}
const verifExpr = (cible, fn, indice, tol = 1e-4) => v => {
  const r = evalR(v);
  if (!r) return `Écris une expression R complète, avec ${fn}(…). ${indice}`;
  if (fn && !r.fns.has(fn)) return `Utilise la fonction ${fn}. ${indice}`;
  return Math.abs(r.val - cible) <= tol ? true : indice;
};
/* appel de fonction : les variantes de APD.codeR, ou toute expression qui donne la bonne valeur avec la bonne fonction */
const verifR = (liste, cible, fn, indice) => { const c = APD.codeR(liste, indice), e = verifExpr(cible, fn, indice, 1e-6); return v => (c(v) === true || e(v) === true ? true : c(v)); };

/* --- loi de X (écoles concernées sur 100) sous H0 : B(100 ; 0,2), et sous H1 : B(100 ; 0,3) --- */
const RB = APD.repere({ x: 60, y: 66, w: 780, h: 250, de: 9.5, a: 42.5, ymax: 0.11, grad: [10, 15, 20, 25, 30, 35, 40], titre: 'X : écoles concernées sur 100' });
const LB = 780 / 33 * 0.82;
const P0 = j => APD.loi.dbinom(j, 100, 0.2), P1 = j => APD.loi.dbinom(j, 100, 0.3);
/* valeurs exactes calculées avec R : k → [P(X = k | H0), α(k) = P(X ≥ k | H0), π(k) = P(X ≥ k | H1)] et β(k) = 1 − π(k) */
const TAB = { 24: ['0,0577', '0,1891', '0,924'], 25: ['0,0439', '0,1314', '0,886'], 26: ['0,0316', '0,0875', '0,837'],
  27: ['0,0217', '0,0558', '0,776'], 28: ['0,0141', '0,0342', '0,704'], 29: ['0,0088', '0,0200', '0,623'] };
const ALPHA_K = { 24: 0.1891, 25: 0.1314, 26: 0.0875, 27: 0.0558, 28: 0.0342, 29: 0.0200 };
const BETA_K = { 24: '0,076', 25: '0,114', 26: '0,163', 27: '0,224', 28: '0,296', 29: '0,377' };
const rect = (x, y, w, h, f, plus = '') => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" fill="${f}"${plus}/>`;
/* o.k : seuil (on choisit H1 si X ≥ k) ; o.h1 : loi sous H1 à côté ; o.beta / o.puiss : colorer β / la puissance ;
   o.alpha === false : ne pas colorer α ; o.pv : p-valeur P(X ≥ pv) en jaune ; o.barre : barre cerclée ; o.obs : X observé ;
   o.k2 : second seuil (trait gris) ; o.seuil / o.seuil2 : étiquettes des traits */
function loiX(o = {}) {
  const { k = null, h1 = false, pv = null } = o;
  const lw = h1 ? LB / 2 - 0.5 : LB, g = { garde: '', alpha: '', beta: '', puiss: '' };
  for (let j = 10; j <= 42; j++) {
    const x0 = RB.X(j) - LB / 2, dans = pv != null ? j >= pv : k != null && j >= k, y0 = RB.Y(P0(j));
    const c0 = pv != null ? (dans ? JAUNE : VERT_C) : dans && o.alpha !== false ? ROUGE : VERT_C;
    g[dans ? 'alpha' : 'garde'] += rect(x0, y0, lw, RB.base - y0, c0, o.barre === j ? ` stroke="${ENCRE}" stroke-width="2.5"` : '');
    if (h1) {
      const y1 = RB.Y(P1(j)), c1 = dans ? (o.puiss ? BLEU : BLEU_C) : (o.beta ? ROSE : BLEU_C);
      g[dans ? 'puiss' : 'beta'] += rect(x0 + LB / 2 + 0.5, y1, lw, RB.base - y1, c1, ` stroke="${BLEU}" stroke-width="1"`);
    }
  }
  let h = '';
  const xs = k != null ? RB.X(k - 0.5) : null;
  if (xs != null) h += `<rect x="${xs.toFixed(1)}" y="44" width="${(RB.X(42.5) - xs).toFixed(1)}" height="${RB.base - 44}" fill="${ROUGE}" opacity=".05"/>`;
  h += RB.svg + Object.entries(g).map(([c, s]) => (s ? `<g data-k="${c}">${s}</g>` : '')).join('');
  if (o.k2 != null) { const x2 = RB.X(o.k2 - 0.5); h += `<path d="M${x2.toFixed(1)} ${RB.base}V62" stroke="${GRIS}" stroke-width="2.5" stroke-dasharray="4 5"/>` + tx(x2 - 6, 60, o.seuil2 || `X ≥ ${o.k2}`, { t: 14, c: GRIS, a: 'text-anchor="end"' }); }
  if (xs != null) h += `<path d="M${xs.toFixed(1)} ${RB.base}V46" stroke="${ENCRE}" stroke-width="2.5" stroke-dasharray="7 5"/>` + tx(xs, 34, o.seuil || `seuil : X ≥ ${k}`, { t: 15 });
  if (o.lois !== false) {
    h += tx(RB.X(20), RB.Y(P0(20)) - 10, 'H₀ : B(100 ; 0,2)', { t: 14, c: VERT });
    if (h1) h += tx(RB.X(31.5), RB.Y(P1(30)) - 10, 'H₁ : B(100 ; 0,3)', { t: 14, c: BLEU });
  }
  if (o.obs != null) {
    const xo = RB.X(o.obs), yt = RB.Y(Math.max(P0(o.obs), h1 ? P1(o.obs) : 0)) - 10;
    h += `<path d="M${xo.toFixed(1)} ${yt}l-8 -14h16z" fill="${ENCRE}"/>` + tx(xo, yt - 20, `observé : X = ${o.obs}`, { t: 14, a: HALO });
  }
  if (o.barre != null && o.barreTexte) {
    /* à droite de la barre si elle est dans la région X ≥ k, à gauche sinon : l'étiquette ne coupe pas le trait du seuil */
    const [xa, an] = k == null ? [RB.X(o.barre), 'middle'] : o.barre >= k ? [RB.X(o.barre) - LB / 2, 'start'] : [RB.X(o.barre) + LB / 2, 'end'];
    h += tx(xa, RB.Y(P0(o.barre)) - 14, o.barreTexte, { t: 14, a: `text-anchor="${an}" ${HALO}` });
  }
  return h;
}
/* le seuil glisse de « de » à « a », un cran à la fois ; dessin(k) rend le contenu SVG pour le seuil k */
async function glisse(S, dessin, de, a, anim, pas = 600) {
  const g = S.dessine(`<g>${dessin(anim ? de : a)}</g>`);
  if (!anim || de === a) return g;
  const sens = a > de ? 1 : -1;
  for (let k = de + sens; sens > 0 ? k <= a : k >= a; k += sens) { await S.pause(pas); g.innerHTML = dessin(k); }
  return g;
}

/* --- teneur moyenne en sel m̂ : deux courbes normales (H0 et H1), seuil, zones α, β, 1 − β, p-valeur --- */
const RS = APD.repere({ x: 60, y: 60, w: 780, h: 240, de: 1.17, a: 2.15, ymax: 4.4,
  grad: [[1.3, '1,3'], [1.4, '1,4'], [1.52, '1,52'], [1.8, '1,80'], [1.9, '1,9'], [2.0, '2,0'], [2.1, '2,1']], titre: 'm̂ : teneur moyenne (g / 100 g)' });
/* o : m0, m1, sd, s (seuil), cote 'g' (région critique à gauche) ou 'd', zones ['alpha', 'beta', 'puiss'], pv (aire au-delà de 1,67),
   obs (point jaune 1,67), n0 / n1 (étiquettes des courbes), ls (étiquette du seuil), un : n'afficher que la courbe de H0 */
function sel(o = {}) {
  const { m0 = 1.8, m1 = 1.52, sd = 0.1, s = null, cote = 'g', zones = [] } = o;
  const f0 = x => APD.loi.dnorm(x, m0, sd), f1 = x => APD.loi.dnorm(x, m1, sd);
  let h = RS.svg;
  if (s != null) {
    const [wa, wb] = cote === 'g' ? [RS.de, s] : [s, RS.a], [ga, gb] = cote === 'g' ? [s, RS.a] : [RS.de, s];
    if (zones.includes('puiss')) h += RS.aire(f1, wa, wb, { couleur: BLEU, opacite: 0.28, k: 'puiss' });
    if (zones.includes('beta')) h += RS.aire(f1, ga, gb, { couleur: ROSE, opacite: 0.75, k: 'beta' });
  }
  if (o.pv) { const [a, b] = cote === 'g' ? [RS.de, 1.67] : [1.67, RS.a]; h += RS.aire(f0, a, b, { couleur: JAUNE, opacite: 0.6 }); }
  if (s != null && zones.includes('alpha')) { const [wa, wb] = cote === 'g' ? [RS.de, s] : [s, RS.a]; h += RS.aire(f0, wa, wb, { couleur: ROUGE, opacite: 0.8, k: 'alpha' }); }
  if (!o.un) h += RS.courbe(f1, { couleur: BLEU });
  h += RS.courbe(f0, { couleur: VERT });
  h += tx(RS.X(m0), RS.Y(f0(m0)) - 12, o.n0 || 'H₀ : m = 1,80', { c: VERT });
  if (!o.un) h += tx(RS.X(m1), RS.Y(f1(m1)) - 12, o.n1 || 'H₁ : m = 1,52', { c: BLEU });
  if (s != null) h += RS.marque(s, { label: o.ls ?? '', haut: o.hs || 238, ep: 2.5, dx: o.dxs || 0 });
  if (o.obs) h += pointObs();
  return h;
}
const pointObs = (t = 'm̂ = 1,67') => `<circle cx="${RS.X(1.67).toFixed(1)}" cy="${RS.base}" r="8" fill="#ffd84d" stroke="${ENCRE}" stroke-width="2"/>` + tx(RS.X(1.67), RS.base + 26, t, { t: 14 });

/* --- les sept étapes d'un test, en cartes (data-k e1 … e7) --- */
const ETAPES7 = [
  ['Hypothèses', ['choisir', 'H₀ et H₁'], ['p = 0,2 contre', 'p = 0,3']],
  ['Statistique', ['rechercher', 't(X)'], ['p̂ = X / n']],
  ['Allure', ['allure de la', 'région critique'], ['p̂ ≥ s']],
  ['Bornes', ['bornes selon α', '(le seuil)'], ['α = 5 % :', 's = 0,28']],
  ['Puissance', ['calculer', '1 − β'], ['1 − β = 0,704']],
  ['Ajuster', ['agir sur α', 'ou sur n'], ['on garde', 's = 0,28']],
  ['Décider', ['avec la valeur', 'observée t(x)'], ['0,25 &lt; 0,28 :', 'H₀ conservée']]
];
/* o.rempli : nombre de cartes dont l'exemple des écoles est montré ; o.abstrait : sans la case exemple ; o.halo : index */
function cartes7(o = {}) {
  const hh = o.abstrait ? 200 : 290;
  return ETAPES7.map(([titre, desc, ex], i) => {
    const x = 14 + i * 126, y = 50, w = 118, cx = x + w / 2, on = o.halo === i;
    let h = `<g data-k="e${i + 1}">${on ? `<rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${hh + 12}" rx="18" fill="#ffd84d" opacity=".75"/>` : ''}`
      + `<rect class="cadre" x="${x}" y="${y}" width="${w}" height="${hh}" rx="14" fill="#f7f9fd" stroke="#c3cde0" stroke-width="2.5"/>`
      + `<circle cx="${cx}" cy="${y + 34}" r="18" fill="${BLEU}"/>` + tx(cx, y + 40, i + 1, { t: 17, c: '#fff', g: 800 })
      + tx(cx, y + 84, titre, { t: 16, g: 800 }) + desc.map((d, j) => tx(cx, y + 112 + j * 20, d, { t: 13.5, g: 500, c: '#33415f' })).join('');
    if (!o.abstrait) {
      h += `<path d="M${x + 12} ${y + 166}H${x + w - 12}" stroke="#c3cde0" stroke-width="2"/>`;
      h += i < (o.rempli ?? 7) ? ex.map((e, j) => tx(cx, y + 200 + j * 22, e, { t: 14, c: BLEU, g: 800 })).join('') : tx(cx, y + 214, '?', { t: 26, c: '#9aa6bd', g: 800 });
    }
    return h + '</g>';
  }).join('');
}

/* =====================================================================
   Niveau 2 · Où placer le seuil ? — loi binomiale sous H0, risque d'un seuil α(k), le plus petit k tel que α(k) ≤ α,
   threshold_for_alpha, le k − 1 de pbinom, risque réel, décision. S5a, partie 1 ; page de cours, section 1,
   « Comment choisir le seuil » (les sept pas et le tableau k = 24 … 29).
   ===================================================================== */
/* deux axes alignés : la proportion p̂ et le nombre d'écoles X */
function deuxAxes(o = {}) {
  const X = v => 90 + (v - 10) / 30 * 720;
  let h = `<path d="M70 150H830M70 290H830" stroke="${GRIS}" stroke-width="2.5"/>`
    + tx(70, 112, 'proportion p̂', { t: 16, a: 'text-anchor="start"' }) + tx(70, 252, 'nombre d\'écoles X', { t: 16, a: 'text-anchor="start"' })
    + D.fleche(40, 162, 40, 280, { couleur: GRIS, ep: 2.5 }) + tx(46, 226, '× 100', { t: 14, c: GRIS, a: 'text-anchor="start"' });
  for (let v = 10; v <= 40; v += 5) h += `<path d="M${X(v)} 150v8M${X(v)} 290v8" stroke="${GRIS}" stroke-width="2"/>` + tx(X(v), 178, `0,${v}`, { t: 14, g: 500, c: '#33415f' }) + tx(X(v), 318, v, { t: 14, g: 500, c: '#33415f' });
  const lien = (v, c, gauche) => `<rect x="${X(v)}" y="142" width="${X(40) - X(v)}" height="8" fill="${c}" opacity=".45"/><rect x="${X(v)}" y="282" width="${X(40) - X(v)}" height="8" fill="${c}" opacity=".45"/>`
    + `<path d="M${X(v)} 150V290" stroke="${c}" stroke-width="3" stroke-dasharray="7 5"/>`
    + tx(gauche ? X(v) - 8 : X(v) + 8, 222, `0,${v} ⟺ ${v}`, { t: 16, c, g: 800, a: `text-anchor="${gauche ? 'end' : 'start'}"` });
  h += lien(28, BLEU, false) + tx(X(34), 132, 'p̂ ≥ 0,28', { t: 15, c: BLEU }) + tx(X(34), 272, 'X ≥ 28', { t: 15, c: BLEU });
  if (o.v26) h += lien(26, ROUGE, true);
  return h;
}
/* tableau des seuils k = 24 … 29 (data-k k24 … k29) ; lim : 0,05 ou 0,10 ; hl : ligne retenue */
function tableK(o = {}) {
  const lim = o.lim ?? 0.05, cols = [100, 215, 365, 510, 660, 800];
  const ent = ['k', 's = k / 100', 'P(X = k | H₀)', 'α(k)', `α(k) ≤ ${lim === 0.1 ? '0,10' : '0,05'} ?`, 'π(k)'];
  let h = `<rect x="30" y="20" width="840" height="350" rx="18" fill="#fff" stroke="#d6deee" stroke-width="2"/>` + ent.map((e, j) => tx(cols[j], 60, e, { t: 15, c: GRIS })).join('');
  [24, 25, 26, 27, 28, 29].forEach((k, i) => {
    const y = 80 + i * 46, ok = ALPHA_K[k] <= lim, hl = o.hl === k;
    h += `<g data-k="k${k}"><rect class="cadre" x="44" y="${y}" width="812" height="40" rx="10" fill="${hl ? '#e3f6ec' : i % 2 ? '#f7f9fd' : '#fff'}" stroke="${hl ? VERT : '#e3e8f2'}" stroke-width="${hl ? 3 : 1.5}"/>`
      + [k, `0,${k}`, TAB[k][0], TAB[k][1], ok ? 'oui' : 'non', TAB[k][2]].map((v, j) => tx(cols[j], y + 26, v, { t: 16, c: j === 4 ? (ok ? VERT : ROUGE) : j === 5 ? BLEU : ENCRE, g: j === 0 || j === 3 ? 800 : 600 })).join('') + '</g>';
  });
  return h;
}
const FONCTION_SEUIL = ['> n <- 100', '> p0 <- 0.2', '> threshold_for_alpha <- function(alpha, n = 100, p0 = 0.2) {', '+   for (k in 0:n) {',
  '+     if (pbinom(k - 1, size = n, prob = p0, lower.tail = FALSE) <= alpha) {', '+       return(k / n)', '+     }', '+   }', '+   return(1)', '+ }',
  '> threshold_for_alpha(0.05, n, p0)', '[1] 0.28', '> threshold_for_alpha(0.10, n, p0)', '[1] 0.26'];

function dossier2(r) {
  let d = H.champ('Échantillon', 'n = 100 écoles') + H.champ('Observé', 'X = 25, p̂ = 0,25');
  let t = H.champ('H₀ / H₁', 'p = 0,2 / p = 0,3') + H.champ('Règle', 'H₁ si p̂ ≥ s');
  if (vu(r, 1)) t += H.champ('Règle sur X', 'H₁ si X ≥ k (k = 100 s)', neuf(r, 1));
  if (vu(r, 2)) t += H.champ('Loi de X sous H₀', 'B(100 ; 0,2)', neuf(r, 2));
  let s = '';
  if (vu(r, 3)) s += H.champ('α(27) = P(X ≥ 27 | H₀)', '0,0558', neuf(r, 3));
  if (vu(r, 4)) s += H.champ('α(28)', '0,0342', neuf(r, 4));
  if (vu(r, 5)) s += H.champ('π(28) = P(X ≥ 28 | H₁)', '0,704', neuf(r, 5));
  if (vu(r, 6)) s += H.champ('α = 5 %', 'k* = 28, s = 0,28', neuf(r, 6));
  if (vu(r, 7)) s += H.champ('α = 10 %', 'k* = 26, s = 0,26', neuf(r, 7));
  if (vu(r, 10)) s += H.champ('En R', 'pbinom(27, 100, 0.2, lower.tail = FALSE)', neuf(r, 10));
  if (vu(r, 11)) s += H.champ('Risque réel (k = 28)', '0,034', neuf(r, 11));
  if (vu(r, 12)) t += H.champ('Décision (p̂ = 0,25)', 'H₀ conservée à 5 % et à 10 %', neuf(r, 12));
  return H.env('data', 'Les données', 'ce qu\'on observe', d) + H.env('paquet', 'Le test', 'ce qu\'on décide', t)
    + (s ? H.env('trame', 'Les seuils', 'ce qu\'on calcule', s) : H.vide('Les risques et les seuils calculés s\'ajouteront ici.'));
}

JEU.niveau('m3-n2', {
  titre: 'Où placer le seuil ?',
  panneauTitre: 'Le dossier',
  description: 'La loi binomiale du nombre d\'écoles concernées sous H0, en barres, avec la région X ≥ k où l\'on choisit H1',
  astuce: 'Les barres vertes sont la loi de X si H₀ est vraie ; en rouge, les valeurs où l\'on choisit H₁. Flèches ← → pour avancer ou reculer.',
  panneau: dossier2,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Au niveau 1, tu as appliqué la règle « choisir H₁ si p̂ ≥ s » avec un seuil <b>s = 0,28</b> donné tout fait. D'où vient ce nombre ?
        <p>Ta mission : <b>calculer le seuil toi-même</b>, pour un risque α = 5 %, puis α = 10 %, d'abord pas à pas, puis avec R.
        Les barres de la scène montrent ce que donneraient 100 écoles si H₀ (p = 0,2) était vraie : c'est l'outil qui va fixer le seuil.</p>`,
      async scene(S, r) {
        const g = S.dessine(`<g>${loiX({ obs: 25 })}${boite(650, 96, 210, [['Règle : H₁ si p̂ ≥ s'], ['s = ?', ROUGE]])}</g>`);
        if (r.anim) await S.apparait(g, 700);
      } },

    { titre: 'Compter les écoles', source: 'S5a · partie 1',
      texte: 'Première idée : travailler avec un <b>nombre d\'écoles</b> plutôt qu\'avec une proportion.',
      lecon: H.def('Comptage :', 'X est le nombre d\'écoles concernées parmi les n = 100. La proportion observée s\'en déduit.')
        + APD.f(`p̂ = ${APD.frac('X', 'n')} = ${APD.frac('25', '100')} = 0,25`)
        + '<p>Une règle sur p̂ se réécrit donc sur X, avec <b>k = 100 s</b>, le seuil compté en écoles :</p>'
        + APD.f('p̂ ≥ s ⟺ X ≥ k') + APD.f('p̂ ≥ 0,28 ⟺ X ≥ 28')
        + '<p>Ici, 0,28 sert seulement d\'exemple de conversion : n\'importe quel seuil ferait l\'affaire. On va le retrouver par le calcul.</p>',
      q: { p: 'Comment s\'écrit la règle « p̂ ≥ 0,26 » sur le nombre d\'écoles X ?', o: [
        ['X ≥ 26', true, '26 écoles sur 100, c\'est une proportion de 0,26 : k = 100 × 0,26 = 26.'],
        ['X ≥ 0,26', false, 'X compte des écoles : c\'est un nombre entier entre 0 et 100. Le seuil en écoles est k = 100 × s = 26.'],
        ['X ≥ 74', false, '74 = 100 − 26 compterait les écoles non concernées. X compte les écoles concernées : k = 100 × 0,26 = 26.']] },
      async scene(S, r) {
        const g = S.dessine(`<g>${deuxAxes({ v26: r.repondu })}</g>`);
        if (r.repondu && r.anim) await S.apparait(g, 400);
      } },

    { titre: 'La loi de X sous H₀', source: 'S5a · partie 1',
      texte: 'Si H₀ est vraie, on sait calculer la probabilité de chaque valeur de X. C\'est ce qui va permettre de fixer le seuil.',
      lecon: H.def('Loi binomiale :', 'la loi du nombre de succès parmi n essais indépendants qui ont tous la même probabilité de succès. Ici, un essai = une école, un succès = une école concernée.')
        + '<p>Sous H₀, cette probabilité vaut p₀ = 0,2 : X suit la loi binomiale B(100 ; 0,2).</p>'
        + APD.f(`P(X = j | H₀) = ${binom('n', 'j')} p₀<sup>j</sup> (1 − p₀)<sup>n − j</sup>`)
        + APD.f(`P(X = 27 | H₀) = ${binom('100', '27')} 0,2<sup>27</sup> 0,8<sup>73</sup> = 0,0217`)
        + `<p>${binom('n', 'j')} est le nombre de façons de choisir les j écoles concernées parmi les n. Chaque barre de la scène est une de ces probabilités.</p>`,
      q: { p: 'Sous H₀, quelle est la loi de X ?', o: [
        ['B(100 ; 0,2)', true, '100 écoles, chacune concernée avec la probabilité de H₀, p₀ = 0,2.'],
        ['B(100 ; 0,3)', false, '0,3 est la valeur de H₁. « Sous H₀ » veut dire : en supposant p = 0,2.'],
        ['B(100 ; 0,25)', false, '0,25 est p̂, l\'observation. La loi sous H₀ se calcule avec la valeur de H₀, p₀ = 0,2, pas avec ce qu\'on a observé.']] },
      scene(S) { S.dessine(`<g>${loiX({ barre: 27, barreTexte: 'P(X = 27 | H₀) = 0,0217' })}</g>`); } },

    { titre: 'Le risque d\'un seuil', source: 'S5a · partie 1',
      texte: 'Avec le seuil k, on choisit H₁ dès que X ≥ k. Quel risque prend-on si H₀ est vraie ?',
      lecon: '<p>On choisit H₁ à tort pour <b>chaque</b> valeur de X à partir de k. Le risque du seuil k est donc la <b>somme</b> de leurs probabilités sous H₀ :</p>'
        + APD.f(`α(k) = P(X ≥ k | H₀) = Σ<sub>j = k</sub><sup>n</sup> ${binom('n', 'j')} p₀<sup>j</sup> (1 − p₀)<sup>n − j</sup>`)
        + APD.f('α(27) = P(X ≥ 27 | H₀) = 0,0558')
        + '<p>Sur la scène, le seuil est k = 27 : les barres en rouge sont celles où l\'on choisit H₁.</p>',
      q: { p: 'α(27), c\'est la somme de quelles barres ? (tu peux cliquer sur la scène)', o: [
        ['Toutes les barres à partir de 27, X ≥ 27', true, 'Toutes ces valeurs font choisir H₁ : leurs probabilités s\'additionnent. Sous H₀, cela arrive avec la probabilité 0,0558.', 'alpha'],
        ['Les barres à gauche du trait, X &lt; 27', false, 'À gauche, on conserve H₀ : ce n\'est pas une erreur quand H₀ est vraie. Leur total vaut 1 − 0,0558.', 'garde'],
        ['La seule barre X = 27', false, 'Elle ne compte qu\'une des valeurs qui font choisir H₁. Avec X = 28, 29, … on choisit aussi H₁ : il faut toutes les additionner.']] },
      async scene(S, r) {
        S.dessine(`<g>${loiX({ k: 27 })}</g>`);
        if (!r.repondu) return;
        const b = S.dessine(`<g>${boite(660, 96, 200, [['α(27) = 0,0558', ROUGE]])}</g>`);
        if (r.anim) await S.apparait(b, 400);
      } },

    { titre: 'Monter le seuil d\'un cran', source: 'S5a · partie 1',
      texte: 'Que se passe-t-il si l\'on monte le seuil de 27 à 28 ?',
      lecon: '<p>La barre X = 27 sort de la région où l\'on choisit H₁ : on la retire de la somme.</p>'
        + APD.f('α(k + 1) = α(k) − P(X = k | H₀)')
        + '<p>Donc <b>α(k) diminue quand k augmente</b> : un seuil plus haut fait moins souvent rejeter H₀ à tort.</p>',
      q: { p: 'Avec α(27) = 0,0558 et P(X = 27 | H₀) = 0,0217, calcule α(28).', saisie: {
        verifier: APD.nombre(0.0341, 0.00015, 'Retire la barre X = 27 de la somme : α(28) = α(27) − P(X = 27 | H₀).'), aide: 'un nombre, par exemple 0,05', essai: '0,0341',
        ex: '0,0558 − 0,0217 = 0,0341. R donne exactement 0,03415, arrondi à 0,0342 (les deux nombres de départ étaient déjà arrondis).' } },
      anim: true,
      async scene(S, r) {
        const dessin = k => loiX({ k, barre: 27, barreTexte: k === 27 ? 'P(X = 27 | H₀) = 0,0217' : 'sortie de la somme' })
          + boite(660, 96, 200, [[`α(${k}) = ${TAB[k][1]}`, ROUGE]]);
        if (!r.repondu) { S.dessine(`<g>${dessin(27)}</g>`); return; }
        await glisse(S, dessin, 27, 28, r.anim, 900);
      } },

    { titre: 'Sous H₁, la même somme', source: 'S5a · partie 1',
      texte: 'Le seuil a aussi un effet quand c\'est <b>H₁</b> qui est vraie. La scène ajoute la loi de X sous H₁, B(100 ; 0,3), en bleu.',
      lecon: '<p>La même somme, calculée avec p₁ = 0,3, donne la probabilité de choisir H₁ quand elle est vraie, c\'est-à-dire de la <b>détecter</b> :</p>'
        + APD.f('π(k) = P(X ≥ k | H₁)') + APD.f('π(27) = 0,776') + APD.f('π(28) = 0,704')
        + '<p>Elle aussi diminue quand k monte : un seuil plus haut fait <b>perdre en détection</b>.</p>',
      q: { p: 'On monte le seuil de 28 à 29. Que deviennent α(k) et π(k) ?', o: [
        ['Ils diminuent tous les deux', true, 'α(29) = 0,0200 et π(29) = 0,623 : une barre de moins dans chaque somme. On se trompe moins souvent sous H₀, mais on détecte moins souvent H₁.'],
        ['α(k) diminue, π(k) augmente', false, 'π(k) est aussi une somme des barres à partir de k (les bleues) : monter le seuil en retire une, donc π diminue.'],
        ['Ils ne changent pas', false, 'Chaque cran retire une barre de chaque somme : les deux diminuent.']] },
      anim: true,
      async scene(S, r) {
        const dessin = k => loiX({ k, h1: true, puiss: true }) + boite(680, 96, 180, [[`α(${k}) = ${TAB[k][1]}`, ROUGE], [`π(${k}) = ${TAB[k][2]}`, BLEU]]);
        if (!r.repondu) { S.dessine(`<g>${dessin(28)}</g>`); return; }
        await glisse(S, dessin, 28, 29, r.anim, 900);
      } },

    { titre: 'Le plus petit seuil qui passe', source: 'S5a · partie 1',
      texte: 'On a tout pour choisir : α(k) et π(k) diminuent quand k monte.',
      lecon: '<p>On veut α(k) ≤ α, la limite fixée à l\'avance. Parmi les seuils qui respectent cette limite, on prend le <b>plus petit</b> : c\'est lui qui garde la détection π(k) la plus grande.</p>'
        + APD.f('k* = min { k : α(k) ≤ α }') + APD.f(`s = ${APD.frac('k*', 'n')}`)
        + '<p>Le tableau de la scène donne, pour k = 24 à 29, les valeurs calculées avec R.</p>',
      q: { p: 'Pour α = 5 %, quel est le seuil k* ? (tu peux cliquer dans le tableau)', o: [
        ['k* = 28', true, 'α(27) = 0,0558 dépasse 0,05, α(28) = 0,0342 passe dessous : 28 est le premier seuil qui respecte la limite. D\'où s = 28 / 100 = 0,28, le seuil du niveau 1.', 'k28'],
        ['k* = 27', false, 'α(27) = 0,0558 est plus grand que 0,05 : avec ce seuil, on rejetterait H₀ à tort plus de 5 fois sur 100.', 'k27'],
        ['k* = 29', false, 'α(29) = 0,0200 respecte bien la limite, mais 28 aussi, et il est plus petit : il garde une meilleure détection (π(28) = 0,704 contre 0,623).', 'k29']] },
      scene(S, r) { S.dessine(`<g>${tableK({ lim: 0.05, hl: r.repondu ? 28 : null })}</g>`); } },

    { titre: 'Et pour α = 10 % ?', source: 'S5a · partie 1',
      texte: 'Même méthode, avec une limite plus large.',
      lecon: '<p>La règle ne change pas : le premier k tel que α(k) ≤ 0,10. Une limite plus large laisse passer des seuils plus <b>bas</b>.</p>'
        + '<p>En une ligne : le seuil est le premier k où la somme P(X ≥ k | H₀) descend sous α.</p>',
      q: { p: 'Pour α = 10 %, quel est le seuil s (en proportion) ?', saisie: {
        verifier: APD.nombre(0.26, 0.0001, 'Cherche dans le tableau le premier k tel que α(k) ≤ 0,10, puis divise par 100.'), aide: 'un nombre, par exemple 0,30', essai: '0,26',
        ex: 'α(25) = 0,1314 dépasse 0,10 et α(26) = 0,0875 passe dessous : k* = 26, donc s = 0,26. Le notebook trouve les mêmes seuils : 0,28 pour 5 %, 0,26 pour 10 %.' } },
      scene(S, r) { S.dessine(`<g>${tableK({ lim: 0.1, hl: r.repondu ? 26 : null })}</g>`); } },

    { titre: 'Le code du notebook', source: 'S5a · partie 1',
      texte: 'R fait ce calcul avec une boucle. La console montre la fonction du notebook et ses deux résultats.',
      lecon: '<p><code>for (k in 0:n)</code> essaie k = 0, 1, 2, …, 100 dans l\'ordre. Le <code>if</code> teste si le risque du seuil k est inférieur ou égal à <code>alpha</code> ; '
        + 'dès que c\'est vrai, <code>return(k / n)</code> rend le seuil et <b>arrête</b> la fonction. C\'est le pas « premier k tel que α(k) ≤ α ».</p>'
        + '<p>Le calcul du risque, <code>pbinom(k - 1, …)</code>, est expliqué à l\'étape suivante.</p>',
      q: { p: 'Pourquoi la fonction rend-elle 0,28 et pas 0,29 ou 0,30, qui respectent aussi α ≤ 5 % ?', colonne: true, o: [
        ['Elle s\'arrête au premier k qui passe : le plus petit', true, 'Les k sont essayés dans l\'ordre croissant, et return() sort de la fonction au premier succès : k = 28. C\'est le plus petit seuil, celui qui garde la meilleure détection.'],
        ['Elle essaie les k du plus grand au plus petit', false, '0:n va de 0 à 100, dans l\'ordre croissant. Le premier k qui passe est donc le plus petit.'],
        ['Elle choisit le k dont le risque est le plus proche de 0,05', false, 'Le test du if est « &lt;= alpha », pas « le plus proche ». La fonction rend le premier k qui passe sous la limite.']] },
      anim: true,
      async scene(S, r) {
        const cfg = { x: 30, y: 24, w: 840, lignes: FONCTION_SEUIL, titre: 'Console R · threshold_for_alpha', taille: 13 };
        await APD.taper(S, cfg, r.anim);
        if (r.repondu) S.dessine(surligne(cfg, 11, VERT) + surligne(cfg, 13, VERT));
      } },

    { titre: 'Le k − 1 de pbinom', source: 'S5a · partie 1',
      texte: 'Dans la boucle, le risque du seuil k s\'écrit <code>pbinom(k - 1, …, lower.tail = FALSE)</code>. Pourquoi k − 1 ?',
      lecon: '<p>Rappel du monde 1 : <code>pbinom(q, size, prob)</code> donne P(X ≤ q) ; avec <code>lower.tail = FALSE</code>, il donne la probabilité <b>strictement au-dessus</b>, P(X &gt; q).</p>'
        + APD.f('P(X &gt; k − 1 | H₀) = P(X ≥ k | H₀) = α(k)')
        + '<p>X est un nombre entier : « au-dessus de 27 » et « au moins 28 », c\'est la même chose.</p>'
        + APD.r('pbinom(27, 100, 0.2, lower.tail = FALSE)', '[1] 0.03415163') + '<p>C\'est α(28).</p>',
      q: { p: 'Que calcule pbinom(28, 100, 0.2, lower.tail = FALSE) ?', o: [
        ['P(X ≥ 29 | H₀) = α(29)', true, 'Strictement au-dessus de 28, c\'est au moins 29 : le risque du seuil 29, 0,0200.'],
        ['P(X ≥ 28 | H₀) = α(28)', false, 'lower.tail = FALSE exclut la valeur 28 elle-même : c\'est P(X &gt; 28) = P(X ≥ 29). Pour α(28), on écrit 27, donc k − 1.'],
        ['P(X ≤ 28 | H₀)', false, 'Ce serait sans lower.tail = FALSE. Avec lui, R donne le côté droit, strictement au-dessus de 28.']] },
      scene(S) {
        S.dessine(`<g>${loiX({ k: 28, barre: 27, barreTexte: '27 : exclu', seuil: 'X &gt; 27, c\'est X ≥ 28' })}`
          + `${boite(626, 96, 244, [['pbinom(27, 100, 0.2,'], ['lower.tail = FALSE)'], ['= 0.03415163', ROUGE]], { t: 14, mono: true })}</g>`);
      } },

    { titre: 'À toi de taper', source: 'S5a · partie 1',
      texte: 'Le seuil retenu pour α = 5 % est k = 28. Écris toi-même le calcul de son risque dans R.',
      lecon: '<p>Les arguments de <code>pbinom</code>, dans l\'ordre : la valeur <code>q</code>, le nombre d\'essais <code>size</code>, la probabilité <code>prob</code>, puis <code>lower.tail</code>. Pour « au moins k », on donne <b>k − 1</b>.</p>',
      q: { p: 'Écris l\'appel R qui calcule α(28) = P(X ≥ 28 | H₀).', saisie: {
        verifier: verifR(['pbinom(27, 100, 0.2, lower.tail = FALSE)', 'pbinom(27, size = 100, prob = 0.2, lower.tail = FALSE)', 'pbinom(q = 27, size = 100, prob = 0.2, lower.tail = FALSE)',
          'pbinom(27, 100, prob = 0.2, lower.tail = FALSE)', 'pbinom(27, 100, 0.2, FALSE)'], 0.03415163, 'pbinom',
          'pbinom(k − 1, size, prob, lower.tail = FALSE), avec k = 28, size = 100 et prob = 0,2 (la valeur de H₀).'),
        aide: 'pbinom(…)', essai: 'pbinom(27, 100, 0.2, lower.tail = FALSE)',
        ex: 'R répond [1] 0.03415163 : le risque du seuil 28. Avec 28 au lieu de 27, tu aurais calculé α(29) = 0,0200.' } },
      anim: true,
      scene(S, r) {
        return consoleSaisie(S, r, { x: 130, y: 120, w: 640, titre: 'Console R' },
          ['> # risque du seuil k = 28 : P(X >= 28 | H0)', '> '], ['> # risque du seuil k = 28 : P(X >= 28 | H0)', '> pbinom(27, 100, 0.2, lower.tail = FALSE)', '[1] 0.03415163']);
      } },

    { titre: 'Le risque réel', source: 'S5a · partie 1',
      texte: 'On a visé α = 5 %. Quel risque prend-on vraiment avec le seuil 28 ?',
      lecon: APD.r(['k <- 28', 'pbinom(k - 1, size = n, prob = p0, lower.tail = FALSE)   # risque alpha réel'], '[1] 0.03415163')
        + '<p>Le risque réel est <b>0,034</b>, pas 0,05. La loi binomiale est <b>discrète</b> : α(k) saute d\'une valeur à l\'autre (0,0558 pour 27, 0,0342 pour 28) et ne tombe jamais pile sur 5 %. On prend le premier seuil qui passe sous la limite.</p>',
      q: { p: 'Avec la règle X ≥ 28, quelle est la probabilité de rejeter H₀ alors qu\'elle est vraie ?', o: [
        ['0,034', true, 'C\'est α(28), lu dans la sortie de R : 0.03415163. Il est sous la limite de 5 %, sans l\'atteindre.'],
        ['0,05 exactement', false, '0,05 est la limite qu\'on s\'est fixée. Le vrai risque du seuil choisi est α(28) = 0,034 : la loi discrète ne permet pas d\'obtenir exactement 5 %.'],
        ['0,0558', false, '0,0558 est le risque du seuil 27, écarté parce qu\'il dépasse 5 %.']] },
      scene(S, r) {
        S.dessine(`<g>${loiX({ k: 28 })}${boite(640, 96, 230, [['α(27) = 0,0558 &gt; 0,05', GRIS], ['α(28) = 0,0342 ≤ 0,05', ROUGE]].concat(r.repondu ? [['risque réel : 0,034', ROUGE]] : []), { t: 14 })}</g>`);
      } },

    { titre: 'La décision', source: 'S5a · partie 1',
      texte: 'Les seuils sont calculés. Seulement maintenant, on regarde l\'échantillon : X = 25 écoles, p̂ = 0,25.',
      lecon: '<p>À α = 5 %, s = 0,28 ; à α = 10 %, s = 0,26. Comme 0,25 &lt; 0,28 et 0,25 &lt; 0,26, l\'échantillon conduit à <b>conserver H₀</b> dans les deux cas.</p>'
        + '<p>La décision dépend du risque α fixé à l\'avance : un autre échantillon pourrait donner des décisions différentes à 5 % et à 10 %.</p>',
      q: { p: 'Un autre échantillon donne X = 27 écoles. Que décide-t-on à α = 5 % (seuil 28), puis à α = 10 % (seuil 26) ?', colonne: true, o: [
        ['À 5 % on conserve H₀, à 10 % on choisit H₁', true, '27 &lt; 28 : on reste sous le seuil de 5 %. 27 ≥ 26 : on dépasse celui de 10 %. Un risque α plus grand rend le rejet plus facile.'],
        ['On choisit H₁ dans les deux cas', false, 'À 5 %, il faut X ≥ 28 : 27 n\'y est pas.'],
        ['On conserve H₀ dans les deux cas', false, 'À 10 %, le seuil est 26 : 27 ≥ 26, on choisit H₁.']] },
      scene(S, r) {
        S.dessine(`<g>${loiX({ k: 28, k2: 26, obs: r.repondu ? 27 : 25, seuil: 's = 0,28 (α = 5 %)', seuil2: 's = 0,26 (α = 10 %)' })}`
          + (r.repondu ? '' : APD.tampon(700, 190, 'H₀ CONSERVÉE', VERT)) + '</g>');
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais d\'où vient le seuil 0,28, et tu sais le calculer avec R.'
        + H.cle('le seuil se calcule avec la <b>loi de la statistique sous H₀</b>. Pour les écoles, X ~ B(100 ; 0,2) et le risque du seuil k est la somme <b>α(k) = P(X ≥ k | H₀)</b>, '
          + 'qui diminue quand k monte. On prend le <b>plus petit k</b> tel que α(k) ≤ α : k = 28 (s = 0,28) pour 5 %, k = 26 (s = 0,26) pour 10 %. '
          + 'En R : <code>pbinom(k - 1, 100, 0.2, lower.tail = FALSE)</code>, avec k − 1 car lower.tail = FALSE donne P(X &gt; q). Le risque réel (0,034) reste sous α : la loi est discrète.'),
      scene(S) { S.dessine(`<g>${loiX({ k: 28, obs: 25, seuil: 's = 0,28' })}${APD.tampon(700, 190, 'H₀ CONSERVÉE', VERT)}</g>`); } }
  ]
});

/* =====================================================================
   Niveau 3 · La puissance — β et puissance du seuil 0,28 avec pbinom, l'écart 0,377 du notebook, le test en entier
   étape par étape, propriétés des risques (1 − β ≥ α, sens inverse à n fixé, n → ∞), compute_power.
   S5a, parties 1 et 4 ; page de cours, sections 1 (« Le risque de cette décision », « Le test en entier ») et 4.
   ===================================================================== */
const PN = [[25, '0,360', 0.3230719, '0,323'], [50, '0,320', 0.4308216, '0,431'], [100, '0,280', 0.7036338, '0,704'], [200, '0,250', 0.9494082, '0,949'], [500, '0,232', 0.9997146, '0,9997']];
/* puissance selon n (sortie de compute_power) ; k de 0 à 1 pour la croissance des barres ; hl : n surligné */
function puissN(k = 1, hl = null) {
  const base = 300, HT = 220, x0 = 170, pas = 140, lw = 76;
  let h = `<path d="M90 ${base}H860" stroke="${GRIS}" stroke-width="2.5"/><path d="M90 ${base - HT}H860" stroke="${BLEU}" stroke-width="2" stroke-dasharray="6 6"/>`
    + tx(80, base - HT + 5, '1', { t: 15, c: BLEU, a: 'text-anchor="end"' }) + tx(80, base + 5, '0', { t: 15, c: GRIS, a: 'text-anchor="end"' })
    + tx(475, 40, 'puissance 1 − β selon la taille n (α proche de 5 %)', { t: 16 });
  PN.forEach(([n, s, p, ps], j) => {
    const x = x0 + j * pas, hb = p * HT * k, on = hl === n;
    h += `${on ? `<rect x="${x - lw / 2 - 8}" y="${base - hb - 34}" width="${lw + 16}" height="${hb + 82}" rx="12" fill="#ffd84d" opacity=".55"/>` : ''}`
      + rect(x - lw / 2, base - hb, lw, hb, on ? BLEU : '#7d9be6')
      + (k > 0.99 ? (p > 0.9 ? tx(x, base - hb + 24, ps, { t: 15, c: '#fff', g: 800 }) : tx(x, base - hb - 10, ps, { t: 15, c: BLEU, g: 800 })) : '')
      + tx(x, base + 22, `n = ${n}`, { t: 15 }) + tx(x, base + 42, `seuil ${s}`, { t: 13, g: 500, c: GRIS });
  });
  return h;
}
async function scenePN(S, anim, hl) {
  const g = S.dessine(`<g>${puissN(anim ? 0 : 1, hl)}</g>`);
  if (anim) await S.tween(1100, k => { g.innerHTML = puissN(k, hl); });
  return g;
}
const SORTIE_PN = ['       n seuil puissance', '[1,]  25 0.360 0.3230719', '[2,]  50 0.320 0.4308216', '[3,] 100 0.280 0.7036338', '[4,] 200 0.250 0.9494082', '[5,] 500 0.232 0.9997146'];

function dossier3(r) {
  let t = H.champ('H₀ / H₁', 'p = 0,2 / p = 0,3') + H.champ('Règle (α = 5 %)', 'H₁ si X ≥ 28 (p̂ ≥ 0,28)') + H.champ('Risque α réel', '0,034');
  let k = '';
  if (vu(r, 2)) k += H.champ('β = P(X ≤ 27 | p = 0,3)', '0,296', neuf(r, 2));
  if (vu(r, 3)) k += H.champ('Puissance 1 − β', '0,704', neuf(r, 3));
  if (vu(r, 4)) k += H.champ('Notebook : 0,377', 'faux : ceiling(100*0.28) = 29', neuf(r, 4));
  if (vu(r, 6)) k += H.champ('Avec α = 10 % (s = 0,26)', 'puissance 0,837', neuf(r, 6));
  let p = '';
  if (vu(r, 7)) p += H.champ('Propriété 1', '1 − β ≥ α', neuf(r, 7));
  if (vu(r, 8)) p += H.champ('Propriété 2', 'n fixé : α ↓ ⟹ β ↑', neuf(r, 8));
  if (vu(r, 9)) p += H.champ('Propriété 3', 'n → ∞ ⟹ 1 − β → 1', neuf(r, 9)) + H.champ('Puissance, n = 50', '0,431', neuf(r, 9));
  if (vu(r, 10)) p += H.champ('Puissance, n = 200', '0,949', neuf(r, 10));
  return H.env('paquet', 'Le test', 'fixé au niveau 2', t) + (k ? H.env('trame', 'Les risques', 'ce qu\'on évalue', k) : H.vide('β et la puissance s\'ajouteront ici.'))
    + (p ? H.env('segment', 'Les propriétés', 'α, β et n', p) : '');
}

JEU.niveau('m3-n3', {
  titre: 'La puissance',
  panneauTitre: 'Le dossier',
  description: 'Les lois du nombre d\'écoles concernées sous H0 (vert) et sous H1 (bleu), côte à côte, avec le seuil 28',
  astuce: 'Barres vertes : la loi de X si H₀ est vraie ; barres bleues : si H₁ est vraie. Le trait est le seuil. Flèches ← → pour avancer ou reculer.',
  panneau: dossier3,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le seuil est calculé : on choisit H₁ si <b>X ≥ 28</b> (s = 0,28), avec un risque α réel de 0,034. Mais cette règle sait-elle <b>détecter</b> H₁ quand H₁ est vraie ?
        <p>Ta mission : calculer <b>β</b> et la <b>puissance</b> de la règle avec R, mener le test des écoles du début à la fin, puis voir comment α, β et la taille n de l'échantillon jouent les uns sur les autres.</p>`,
      async scene(S, r) {
        const g = S.dessine(`<g>${loiX({ k: 28, h1: true })}${boite(680, 96, 180, [['β = ?', ROSE], ['1 − β = ?', BLEU]])}</g>`);
        if (r.anim) await S.apparait(g, 700);
      } },

    { titre: 'β, une somme sous H₁', source: 'S5a · partie 1',
      texte: 'Rappel du niveau 1 : β = P(D̄₁ | H₁), conserver H₀ alors que H₁ est vraie. Avec la règle X ≥ 28, on conserve H₀ quand X ≤ 27.',
      lecon: APD.f('β = P(X &lt; 28 | H₁) = P(X ≤ 27 | p = 0,3)')
        + '<p>C\'est la somme des barres <b>bleues</b> (la loi sous H₁) situées <b>à gauche</b> du seuil. Attention : le seuil reste celui calculé <b>sous H₀</b> ; seule la loi change.</p>',
      q: { p: 'Quelle zone de la scène représente β ? (tu peux cliquer)', colonne: true, o: [
        ['Les barres bleues à gauche du seuil', true, 'H₁ est vraie (barres bleues) et X tombe sous 28 : on conserve H₀ à tort. Leur somme vaut 0,296.', 'beta'],
        ['Les barres bleues à droite du seuil', false, 'Là, H₁ est vraie et X ≥ 28 : on choisit H₁, c\'est une bonne décision. Cette somme est la puissance, 1 − β.', 'puiss'],
        ['Les barres rouges (loi sous H₀) à droite du seuil', false, 'Ce sont les valeurs où l\'on rejette H₀ alors qu\'elle est vraie : leur somme est α(28) = 0,034, l\'erreur de première espèce.', 'alpha']] },
      async scene(S, r) {
        const g = S.dessine(`<g>${loiX({ k: 28, h1: true, beta: r.repondu, puiss: r.repondu })}${r.repondu ? boite(680, 96, 180, [['β = 0,296', ROSE], ['1 − β = 0,704', BLEU]]) : ''}</g>`);
        if (r.repondu && r.anim) await S.apparait(g, 400);
      } },

    { titre: 'β avec R', source: 'S5a · partie 1',
      texte: 'Sans <code>lower.tail</code>, pbinom donne la probabilité à gauche, P(X ≤ q). C\'est justement ce qu\'il faut pour β.',
      lecon: '<p><code>pbinom(q, size, prob)</code> = P(X ≤ q). Ici q = 27 (on conserve H₀ jusqu\'à 27 inclus), size = 100, et prob = 0,3, la valeur de <b>H₁</b>.</p>',
      q: { p: 'Écris l\'appel R qui calcule β = P(X ≤ 27 | p = 0,3).', saisie: {
        verifier: verifR(['pbinom(27, 100, 0.3)', 'pbinom(27, size = 100, prob = 0.3)', 'pbinom(q = 27, size = 100, prob = 0.3)', 'pbinom(27, 100, prob = 0.3)', 'pbinom(27, 100, 0.3, lower.tail = TRUE)'],
          0.2963662, 'pbinom', 'pbinom(q, size, prob) avec q = 27, size = 100 et prob = 0,3 (H₁), sans lower.tail.'),
        aide: 'pbinom(…)', essai: 'pbinom(27, 100, 0.3)',
        ex: 'R répond [1] 0.2963662 : β = 0,296, le nombre annoncé au niveau 1.' } },
      anim: true,
      scene(S, r) {
        return consoleSaisie(S, r, { x: 130, y: 120, w: 640, titre: 'Console R' },
          ['> # beta : conserver H0 (X <= 27) alors que p = 0,3', '> '], ['> # beta : conserver H0 (X <= 27) alors que p = 0,3', '> pbinom(27, 100, 0.3)', '[1] 0.2963662']);
      } },

    { titre: 'La puissance dans la sortie', source: 'S5a · partie 1',
      texte: 'La page de cours calcule les trois probabilités de la règle d\'un coup. Lis la sortie.',
      lecon: '<p>Le même seuil k = 28 dans les trois lignes ; seuls la loi (<code>p0</code> ou <code>p1</code>) et le côté (<code>lower.tail</code>) changent :</p>'
        + '<ul><li>sous H₀, à droite : le risque α réel ;</li><li>sous H₁, à gauche : β ;</li><li>sous H₁, à droite : la puissance 1 − β.</li></ul>',
      q: { p: 'Que vaut la puissance de la règle X ≥ 28 ?', o: [
        ['0,7036', true, 'Troisième calcul : sous H₁ (prob = p1), à droite (lower.tail = FALSE). Et 0,2963662 + 0,7036338 = 1.'],
        ['0,2964', false, 'C\'est β : sous H₁, mais à gauche (pas de lower.tail). La puissance est l\'autre côté.'],
        ['0,0342', false, 'C\'est le risque α réel : prob = p0, la loi sous H₀. La puissance se calcule sous H₁.']] },
      anim: true,
      async scene(S, r) {
        const cfg = { x: 60, y: 40, w: 780, titre: 'Console R', lignes: ['> n <- 100; p0 <- 0.2; p1 <- 0.3', '> k <- 28', '> pbinom(k - 1, size = n, prob = p0, lower.tail = FALSE)', '[1] 0.03415163',
          '> pbinom(k - 1, size = n, prob = p1)', '[1] 0.2963662', '> pbinom(k - 1, size = n, prob = p1, lower.tail = FALSE)', '[1] 0.7036338'] };
        await APD.taper(S, cfg, r.repondu && r.anim);
        if (r.repondu) S.dessine(surligne(cfg, 7, BLEU) + tx(cfg.x + cfg.w - 20, cfg.y + 50 + 7 * 21, '← puissance', { t: 15, c: '#9ec1ff', a: 'text-anchor="end"' }));
      } },

    { titre: 'Le 0,377 du notebook', source: 'S5a · partie 1',
      texte: 'Dans le notebook, la cellule du risque β affiche <b>0,377</b>, alors que son texte annonce 0,296. Qui a raison ?',
      lecon: '<p>La cellule calcule le seuil en écoles par <code>k &lt;- ceiling(n*s)</code> avec s = 0.28 (<code>ceiling</code> arrondit à l\'entier supérieur). '
        + 'Or, en machine, <code>100*0.28</code> vaut 28,000000000000004 : les décimaux sont stockés en binaire, avec une infime erreur. <code>ceiling</code> rend donc <b>29</b>, et toute la cellule calcule le seuil 29.</p>'
        + H.table(['k', 'α(k)', 'π(k)', 'β = 1 − π(k)'], [['27', '0,0558', '0,776', '0,224'], ['28', '0,0342', '0,704', '0,296'], ['29', '0,0200', '0,623', '0,377']])
        + '<p>Avec k = 28, R redonne bien 0,296 : <b>le texte du notebook a raison</b>, la sortie de sa cellule est fausse.</p>',
      q: { p: 'La cellule affiche α = 0,0200, β = 0,377 et une puissance de 0,623. À quel seuil correspondent ces trois nombres ?', o: [
        ['k = 29', true, 'Ligne 29 du tableau : α(29) = 0,0200, π(29) = 0,623 et β = 0,377. La cellule a calculé le seuil 29 à cause de l\'arrondi de ceiling(100*0.28).'],
        ['k = 28', false, 'Pour k = 28, R donne α = 0,0342, β = 0,296 et une puissance de 0,704 (étape précédente). Les nombres de la cellule sont ceux d\'un cran plus haut.'],
        ['k = 27', false, 'Pour k = 27, α(27) = 0,0558, au-dessus de 5 %. Les nombres de la cellule sont plus petits : ils viennent d\'un seuil plus haut.']] },
      anim: true,
      async scene(S, r) {
        const l = ['> s <- 0.28', '> k <- ceiling(n*s)', '> alpha_exact <- pbinom(k - 1, size=n, prob=p0, lower.tail=FALSE)', '> beta_exact  <- pbinom(k - 1, size=n, prob=p1)',
          '> alpha_exact', '[1] 0.02002021', '> beta_exact', '[1] 0.3767782', '> 1 - beta_exact', '[1] 0.6232218'];
        const cfg = { x: 60, y: 30, w: 780, titre: 'Console R · cellule du notebook', lignes: r.repondu ? l.concat(['> k   # ligne ajoutée pour voir le problème', '[1] 29']) : l };
        await APD.taper(S, cfg, r.repondu && r.anim);
        S.dessine(surligne(cfg, 7, ROUGE));
        if (r.repondu) S.dessine(surligne(cfg, 11, ROUGE));
      } },

    { titre: 'Le test en entier (1)', source: 'S5a · parties 1 et 4',
      texte: 'On reprend les écoles du début à la fin, dans l\'ordre où l\'on mène un test. L\'ordre compte : tout est fixé <b>avant</b> de regarder l\'échantillon.',
      lecon: '<ol><li><b>Poser les hypothèses</b> : H₀ : p = 0,2 contre H₁ : p = 0,3.</li><li><b>Choisir ce qu\'on calcule</b> : un seul nombre qui résume les 100 écoles, p̂ = X / n.</li>'
        + '<li><b>Trouver la forme de la règle</b> : 0,3 &gt; 0,2, donc ce sont les grandes valeurs de p̂ qui contredisent H₀ : choisir H₁ si p̂ ≥ s.</li>'
        + '<li><b>Fixer le risque, puis calculer le seuil</b> : α = 0,05, d\'où s = 0,28 (niveau 2).</li></ol><p>Les étapes 5 à 7 viennent à l\'étape suivante.</p>',
      q: { p: 'À quelle étape utilise-t-on la valeur observée p̂ = 0,25 ? (tu peux cliquer sur une carte)', colonne: true, o: [
        ['À la dernière, la 7e', true, 'L\'échantillon n\'intervient qu\'à la fin. Tout le reste (hypothèses, règle, seuil, puissance) se décide sans le regarder.', 'e7'],
        ['À la 4e, pour calculer le seuil', false, 'Le seuil se calcule avec la loi de X sous H₀ et α, pas avec p̂. Choisir le seuil après avoir vu p̂ permettrait d\'obtenir la conclusion voulue.', 'e4'],
        ['À la 2e, puisqu\'on y calcule p̂', false, 'L\'étape 2 choisit quoi calculer (la formule p̂ = X / n), pas sa valeur. La valeur observée attend l\'étape 7.', 'e2']] },
      scene(S, r) { S.dessine(`<g>${cartes7({ rempli: 4, halo: r.repondu ? 6 : null })}</g>`); } },

    { titre: 'Le test en entier (2)', source: 'S5a · parties 1 et 4',
      texte: 'La règle est complète : choisir H₁ si p̂ ≥ 0,28. Restent trois étapes.',
      lecon: '<ol start="5"><li><b>Calculer ce que la règle détecte</b> : P(p̂ ≥ 0,28 | p = 0,3) = 0,704, donc β = 0,296.</li>'
        + '<li><b>Juger si cela suffit, sinon ajuster</b> : deux leviers, accepter un α plus grand ou prendre plus d\'écoles. Avec α = 0,10, le seuil descend à s = 0,26 et la détection monte : P(p̂ ≥ 0,26 | p = 0,3) = 0,837. Ici, on garde α = 0,05 et s = 0,28.</li>'
        + '<li><b>Regarder l\'échantillon et décider</b> : p̂ = 0,25 &lt; 0,28, on conserve H₀.</li></ol>',
      q: { p: 'Pourquoi la détection monte-t-elle de 0,704 à 0,837 quand on accepte α = 0,10 ?', colonne: true, o: [
        ['Le seuil descend de 0,28 à 0,26 : plus de valeurs font choisir H₁', true, 'Un α plus grand autorise un seuil plus bas. La région où l\'on choisit H₁ s\'élargit, sous H₀ (plus de risque α) comme sous H₁ (plus de détection).'],
        ['Parce que p̂ = 0,25 est plus proche de 0,26', false, 'La détection ne dépend pas de p̂ : elle se calcule avant de regarder l\'échantillon, avec la loi de X sous H₁.'],
        ['Parce que H₁ devient plus probable', false, 'H₁ ne change pas (p = 0,3). Ce qui change, c\'est la règle : un seuil plus bas.']] },
      scene(S, r) { S.dessine(`<g>${cartes7({ rempli: 7, halo: r.repondu ? 5 : null })}</g>`); } },

    { titre: 'Propriété : 1 − β ≥ α', source: 'S5a · partie 4',
      texte: 'Trois propriétés relient les risques. La première compare la puissance à α.',
      lecon: H.def('Propriété 1 :', 'la puissance est au moins égale au risque de première espèce.') + APD.f('1 − β ≥ α')
        + '<p>Pour les écoles : 1 − β = 0,704 et α = 0,034. Sur la scène, les barres bleues à droite du seuil pèsent bien plus que les barres rouges.</p>',
      q: { p: 'Un camarade annonce un test avec α = 0,05 et une puissance de 0,03. Qu\'en dis-tu ?', colonne: true, o: [
        ['Impossible : la puissance est toujours au moins égale à α', true, '0,03 &lt; 0,05 contredit la propriété 1 − β ≥ α : il y a une erreur dans son calcul.'],
        ['C\'est possible si l\'échantillon est petit', false, 'Même avec un petit n, la propriété 1 − β ≥ α tient. Une puissance plus petite que α signale une erreur de calcul.'],
        ['C\'est normal : la puissance est souvent petite', false, 'Elle peut être faible, mais jamais sous α : 1 − β = 0,03 &lt; α = 0,05 est impossible.']] },
      scene(S) { S.dessine(`<g>${loiX({ k: 28, h1: true, beta: true, puiss: true })}${boite(680, 96, 180, [['1 − β = 0,704', BLEU], ['α = 0,034', ROUGE]])}</g>`); } },

    { titre: 'Propriété : sens inverse', source: 'S5a · partie 4',
      texte: 'Deuxième propriété : que se passe-t-il quand on déplace le seuil, sans changer n ?',
      lecon: H.def('Propriété 2 :', 'à taille d\'échantillon n fixée, α et β varient en <b>sens inverse</b> : diminuer l\'un augmente l\'autre.')
        + '<p>Pourquoi : diminuer α, c\'est rétrécir la région critique (monter le seuil). Ce qui en sort entre dans la région où l\'on conserve H₀, y compris quand H₁ est vraie : β grandit.</p>'
        + H.table(['seuil k', 'α(k)', 'β(k)'], [['26', '0,0875', '0,163'], ['27', '0,0558', '0,224'], ['28', '0,0342', '0,296'], ['29', '0,0200', '0,377']]),
      q: { p: 'On passe de α = 10 % (seuil 26) à α = 5 % (seuil 28). Que devient β ?', o: [
        ['Il augmente, de 0,163 à 0,296', true, 'Le seuil monte, la région critique rétrécit : moins de risque α, mais H₁ est plus souvent manquée.'],
        ['Il diminue aussi', false, 'À n fixé, α et β vont en sens inverse : les barres bleues qui sortent de la région critique passent du côté de β.'],
        ['Il ne bouge pas : β ne dépend que de H₁', false, 'β dépend de H₁ et du seuil. Le seuil change, donc β change : de 0,163 à 0,296.']] },
      anim: true,
      async scene(S, r) {
        const dessin = k => loiX({ k, h1: true, beta: true }) + boite(680, 96, 180, [[`seuil k = ${k}`], [`α = ${TAB[k][1]}`, ROUGE], [`β = ${BETA_K[k]}`, ROSE]]);
        if (!r.repondu) { S.dessine(`<g>${dessin(26)}</g>`); return; }
        await glisse(S, dessin, 26, 28, r.anim, 1000);
      } },

    { titre: 'Propriété : l\'effet de n', source: 'S5a · partie 4',
      texte: 'Troisième propriété : que gagne-t-on avec un plus grand échantillon ?',
      lecon: H.def('Propriété 3 :', 'quand la taille de l\'échantillon augmente, β tend vers 0.') + APD.f('n → ∞ ⟹ 1 − β → 1')
        + '<p>Le notebook le montre avec <code>compute_power</code> : pour chaque n, la même boucle qu\'au niveau 2 cherche le seuil (α proche de 5 %), puis <code>pbinom</code> calcule la puissance. '
        + '<code>sapply</code> l\'applique à chaque n, <code>t()</code> met un n par ligne.</p>'
        + APD.r(['compute_power <- function(n, p0 = 0.2, p1 = 0.3, alpha = 0.05) {', '  kcrit <- NA', '  for (k in 0:n) {', '    a <- pbinom(k - 1, n, p0, lower.tail = FALSE)',
          '    if (a <= alpha) {', '      kcrit <- k', '      break', '    }', '  }', '  power <- pbinom(kcrit - 1, n, p1, lower.tail = FALSE)', '  c(n = n, seuil = kcrit / n, puissance = power)', '}',
          't(sapply(c(25, 50, 100, 200, 500), compute_power))'], SORTIE_PN),
      q: { p: 'Lis la sortie : avec n = 50 écoles, que vaut la puissance ?', colonne: true, o: [
        ['0,431 : le test détecte p = 0,3 moins d\'une fois sur deux', true, 'Ligne n = 50, dernière colonne : 0.4308216.'],
        ['0,320', false, '0.320 est dans la colonne seuil : avec 50 écoles, on choisit H₁ si p̂ ≥ 0,32 (16 écoles). La puissance est la dernière colonne.'],
        ['0,323', false, '0.3230719 est la puissance pour n = 25, la ligne du dessus.']] },
      anim: true,
      scene(S, r) { return scenePN(S, r.repondu && r.anim, r.repondu ? 50 : null); } },

    { titre: 'compute_power, à toi', source: 'S5a · partie 4',
      texte: 'La fonction compute_power est définie. Tu veux la puissance pour 200 écoles.',
      lecon: '<p><code>compute_power(n, p0 = 0.2, p1 = 0.3, alpha = 0.05)</code> : seul <code>n</code> est obligatoire. Les autres arguments ont une <b>valeur par défaut</b>, celle des écoles.</p>',
      q: { p: 'Écris l\'appel R qui donne le seuil et la puissance pour n = 200.', saisie: {
        verifier: APD.codeR(['compute_power(200)', 'compute_power(n = 200)', 'compute_power(200, 0.2, 0.3, 0.05)', 'compute_power(200, p0 = 0.2, p1 = 0.3, alpha = 0.05)'],
          'Le nom de la fonction, puis la taille n entre parenthèses.'),
        aide: 'compute_power(…)', essai: 'compute_power(200)',
        ex: 'R répond n = 200, seuil = 0.25, puissance = 0.9494082 : avec 200 écoles, la règle détecte p = 0,3 environ 95 fois sur 100.' } },
      anim: true,
      scene(S, r) {
        return consoleSaisie(S, r, { x: 130, y: 120, w: 640, titre: 'Console R' }, ['> # puissance pour 200 écoles', '> '],
          ['> # puissance pour 200 écoles', '> compute_power(200)', '          n       seuil   puissance ', '200.0000000   0.2500000   0.9494082 ']);
      } },

    { titre: 'Baisser α et β ensemble', source: 'S5a · partie 4',
      texte: 'Tu voudrais à la fois moins de risque α et moins de risque β.',
      lecon: '<p>À n fixé, c\'est impossible (propriété 2). Avec un n plus grand, p̂ fluctue moins autour de la vraie valeur : le seuil se rapproche de 0,2 (0,36 pour n = 25, 0,232 pour n = 500) '
        + 'et la puissance monte vers 1 (propriété 3), tout en gardant α proche de 5 %.</p>',
      q: { p: 'Sur quoi faut-il agir pour diminuer α et β en même temps ?', o: [
        ['Sur la taille de l\'échantillon n', true, 'Seul un n plus grand fait baisser les deux ensemble : avec 500 écoles, la puissance vaut 0,9997, donc β ≈ 0,0003.'],
        ['Sur le seuil', false, 'Bouger le seuil fait varier α et β en sens inverse (propriété 2) : on gagne sur l\'un, on perd sur l\'autre.'],
        ['Sur le choix de H₀ et H₁', false, 'Échanger les hypothèses change le rôle des deux risques, pas leur taille. Pour réduire les deux, il faut plus de données.']] },
      scene(S, r) { return scenePN(S, false, r.repondu ? 500 : null); } },

    { titre: 'Le piège du petit échantillon', source: 'S5a · partie 4',
      texte: 'Imagine qu\'on n\'ait observé que 25 écoles, et que le test conserve H₀.',
      lecon: '<p>Avec n = 25, la puissance n\'est que <b>0,323</b> : même si p valait 0,3, on conserverait H₀ environ 2 fois sur 3. '
        + 'Un test <b>non significatif</b> (qui ne rejette pas H₀) sur un petit échantillon <b>ne prouve rien</b> : H₀ aurait été conservée de toute façon.</p>',
      q: { p: 'Avec 25 écoles, le test conserve H₀. Que conclure ?', colonne: true, o: [
        ['On ne peut pas rejeter p = 0,2, mais avec une puissance de 0,32 ce résultat ne dit presque rien', true, 'Conserver n\'est pas prouver, et c\'est encore plus vrai quand la puissance est faible : β ≈ 0,68.'],
        ['p = 0,2 est démontré', false, 'Conserver H₀ ne la démontre jamais. Ici, on l\'aurait conservée environ 2 fois sur 3 même avec p = 0,3.'],
        ['p = 0,3 est exclu', false, 'Si p = 0,3, ce test le manque environ 2 fois sur 3 (β ≈ 0,68) : rien n\'exclut p = 0,3.']] },
      async scene(S, r) {
        await scenePN(S, false, 25);
        if (!r.repondu) return;
        const t = S.dessine(APD.tampon(250, 130, '≠ H₀ PROUVÉE', ROUGE));
        if (r.anim) await S.apparait(t, 400);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais ce que ta règle détecte, et comment le régler.'
        + H.cle('avec le seuil fixé sous H₀, <b>β = P(X ≤ 27 | p = 0,3) = 0,296</b> (<code>pbinom(27, 100, 0.3)</code>) et la <b>puissance 1 − β = 0,704</b> (même appel avec <code>lower.tail = FALSE</code>). '
          + 'Un test se mène dans l\'ordre : hypothèses, statistique, forme de la règle, α puis seuil, puissance, ajustement, et l\'échantillon seulement à la fin. '
          + 'Trois propriétés : <b>1 − β ≥ α</b> ; à n fixé, <b>α et β varient en sens inverse</b> ; <b>n → ∞ ⟹ 1 − β → 1</b>.'),
      scene(S) { return scenePN(S, false, null); } }
  ]
});

/* =====================================================================
   Niveau 4 · La méthode en 7 étapes — échantillon dans ℝⁿ, région critique W, statistique décisionnelle t(X) et I_W,
   exemple R (mean), méthode, choix de H0, catégories de tests (paramétrique HS / HC, HS-HS, non paramétrique, adéquation).
   S5a, parties 3 à 5 ; page de cours, sections 3 à 5.
   ===================================================================== */
const CONC = (() => { const s = new Set(); let a = 7; while (s.size < 25) { a = (a * 21 + 11) % 100; s.add(a); } return s; })();
const RP = APD.repere({ x: 470, y: 120, w: 380, h: 110, de: 0.1, a: 0.4, ymax: 1, grad: [[0.1, '0,1'], [0.2, '0,2'], [0.28, '0,28'], [0.4, '0,4']], titre: 'p̂' });
/* l'échantillon des 100 écoles, résumé par un seul nombre t(X) = p̂ ; k de 0 à 1 : avancement de l'animation */
function resume100(k = 1, iw = false) {
  let h = tx(140, 46, 'X = (X₁, …, X₁₀₀) : un point de ℝ¹⁰⁰', { t: 15 });
  for (let i = 0; i < 100; i++) {
    const c = CONC.has(i), on = k >= (i + 1) / 100 * 0.5;
    h += `<rect x="${50 + (i % 10) * 18}" y="${66 + Math.floor(i / 10) * 18}" width="14" height="14" rx="3" fill="${c && on ? BLEU : '#fff'}" stroke="${c && on ? BLEU : '#9aa6bd'}" stroke-width="1.5"/>`;
  }
  h += tx(140, 270, '1 = école concernée (25), 0 = non', { t: 13, g: 500, c: GRIS });
  if (k > 0.55) h += D.fleche(250, 156, 440, 156, { couleur: ENCRE, ep: 3 }) + tx(345, 140, 't(X) = p̂ = X / n', { t: 16, c: ENCRE });
  if (k > 0.75) {
    if (iw) h += `<rect x="${RP.X(0.28)}" y="${RP.base - 100}" width="${RP.X(0.4) - RP.X(0.28)}" height="100" fill="${BLEU}" opacity=".14"/>` + tx((RP.X(0.28) + RP.X(0.4)) / 2, RP.base - 108, 'I<tspan font-size="11" dy="4">W</tspan>', { t: 16, c: BLEU });
    h += RP.svg + (iw ? RP.marque(0.28, { couleur: BLEU, haut: 100, pointille: false }) : '')
      + `<path d="M${RP.X(0.25)} ${RP.base - 4}l-10 -18h20z" fill="${ENCRE}"/>` + tx(RP.X(0.25), RP.base - 30, 'p̂ = 0,25', { t: 15 });
    h += tx(660, 330, 'un seul nombre, sur une droite', { t: 14, g: 500, c: GRIS });
  }
  return h;
}
/* le cas n = 2 : l'échantillon est un point du plan, W est une zone du plan */
function plan2(obs = true) {
  const x0 = 70, y0 = 40, L = 290;
  let h = `<rect x="${x0}" y="${y0}" width="${L}" height="${L}" fill="${VERT_C}" opacity=".5"/>`
    + `<g data-k="W"><path class="cadre" d="M${x0 + 90} ${y0}H${x0 + L}V${y0 + L - 90}Z" fill="${BLEU_C}" stroke="${BLEU}" stroke-width="1"/></g>`
    + `<path d="M${x0 + 90} ${y0}L${x0 + L} ${y0 + L - 90}" stroke="${ENCRE}" stroke-width="2.5" stroke-dasharray="7 5"/>`
    + D.fleche(x0, y0 + L, x0 + L + 20, y0 + L, { couleur: GRIS, ep: 2.5 }) + D.fleche(x0, y0 + L, x0, y0 - 18, { couleur: GRIS, ep: 2.5 })
    + tx(x0 + L + 24, y0 + L + 22, 'x₁', { t: 16, c: GRIS }) + tx(x0 - 18, y0 - 4, 'x₂', { t: 16, c: GRIS })
    + tx(x0 + L - 40, y0 + 30, 'W', { t: 22, c: BLEU, g: 800 }) + tx(x0 + L - 40, y0 + 50, 'choisir H₁', { t: 14, c: BLEU })
    + tx(x0 + 96, y0 + L - 70, 'W̄', { t: 22, c: VERT, g: 800 }) + tx(x0 + 96, y0 + L - 48, 'conserver H₀', { t: 14, c: VERT });
  [[120, 250], [170, 200], [230, 270], [140, 150], [290, 130], [210, 110]].forEach(([a, b]) => { h += `<circle cx="${a}" cy="${b}" r="5" fill="${GRIS}" opacity=".6"/>`; });
  if (obs) h += `<circle cx="330" cy="170" r="8" fill="#ffd84d" stroke="${ENCRE}" stroke-width="2"/>` + tx(330, 196, 'x observé', { t: 13 });
  h += tx(400, 90, 'n = 2 : un échantillon (x₁, x₂) est un point du plan ℝ².', { t: 15, a: 'text-anchor="start"' })
    + tx(400, 116, 'La règle coupe le plan en deux régions : W et W̄.', { t: 15, g: 500, a: 'text-anchor="start"' })
    + tx(400, 190, 'n = 100 : un point de ℝ¹⁰⁰,', { t: 15, a: 'text-anchor="start"' })
    + tx(400, 216, 'impossible à dessiner : on le résumera', { t: 15, g: 500, a: 'text-anchor="start"' })
    + tx(400, 242, 'par un seul nombre t(X).', { t: 15, g: 500, a: 'text-anchor="start"' });
  return h;
}
/* les 20 valeurs de rnorm(20, mean = 0.4, sd = 1) après set.seed(123) (R), arrondies pour le dessin */
const X20 = [-0.16, 0.17, 1.959, 0.471, 0.529, 2.115, 0.861, -0.865, -0.287, -0.046, 1.624, 0.76, 0.801, 0.511, -0.156, 2.187, 0.898, -1.567, 1.101, -0.073];
/* les 30 valeurs de rnorm(30, mean = 0.5, sd = 1) après set.seed(42) (R), arrondies pour le dessin */
const X30 = [1.871, -0.065, 0.863, 1.133, 0.904, 0.394, 2.012, 0.405, 2.518, 0.437, 1.805, 2.787, -0.889, 0.221, 0.367, 1.136, 0.216, -2.156, -1.94, 1.82, 0.193, -1.281, 0.328, 1.715, 2.395, 0.07, 0.243, -1.263, 0.96, -0.14];
/* nuage de points sur un axe ; k de 0 à 1 : part des points posés ; marques : [[valeur, étiquette, couleur], …] */
function nuage(xs, { y = 230, k = 1, marques = [] } = {}) {
  const R = APD.repere({ x: 60, y: y - 120, w: 780, h: 120, de: -2.5, a: 3, ymax: 1, grad: [-2, -1, 0, 1, 2, 3] });
  const pile = {};
  let h = R.svg;
  xs.forEach((v, i) => {
    if ((i + 1) / xs.length > k + 1e-9) return;
    const b = Math.round(v * 4); pile[b] = (pile[b] || 0) + 1;
    h += `<circle cx="${R.X(v).toFixed(1)}" cy="${R.base - 9 - (pile[b] - 1) * 15}" r="6.5" fill="${BLEU_C}" stroke="${BLEU}" stroke-width="2"/>`;
  });
  marques.forEach(([v, t, c, dx = 0]) => { h += R.marque(v, { label: t, couleur: c, haut: 108, pointille: false, ep: 3, dx }); });
  return h;
}
/* les familles de tests ; o.lignes : lignes du tableau HS/HC montrées, o.types : nombre de types révélés, o.np / o.ad : boîtes remplies */
const EXEMPLES = [['X ~ P(λ)', 'λ = λ₀', 'HS'], ['X ~ P(λ)', 'λ &gt; λ₀', 'HC'], ['X ~ N(m, σ²), σ connu', 'm = m₀', 'HS'], ['X ~ N(m, σ²), σ inconnu', 'm = m₀', 'HC']];
function familles(o = {}) {
  const { lignes = 4, types = 4 } = o;
  let h = `<g data-k="param"><rect class="cadre" x="20" y="20" width="470" height="360" rx="18" fill="#f4f7fc" stroke="${BLEU}" stroke-width="2.5"/>`
    + tx(255, 52, 'Tests paramétriques', { t: 18, c: BLEU, g: 800 }) + tx(255, 78, 'modèle connu f(x | θ₁, …, θ<tspan font-size="10" dy="4">q</tspan><tspan dy="-4">)</tspan>', { t: 14, g: 500 })
    + tx(255, 106, 'HS : fixe toute la loi · HC : ne la fixe pas toute', { t: 13.5, g: 600, c: GRIS })
    + tx(40, 150, 'Modèle', { t: 14, c: GRIS, a: 'text-anchor="start"' }) + tx(290, 150, 'Hypothèse', { t: 14, c: GRIS, a: 'text-anchor="start"' }) + tx(440, 150, 'Type', { t: 14, c: GRIS });
  EXEMPLES.slice(0, lignes).forEach(([m, hy, ty], i) => {
    const y = 162 + i * 50;
    h += `<rect x="32" y="${y}" width="446" height="42" rx="10" fill="#fff" stroke="#d6deee" stroke-width="1.5"/>`
      + tx(42, y + 27, m, { t: 15, g: 600, a: 'text-anchor="start"' }) + tx(292, y + 27, hy, { t: 15, g: 600, a: 'text-anchor="start"' })
      + (i < types ? tx(440, y + 27, ty, { t: 16, g: 800, c: ty === 'HS' ? VERT : ROUGE }) : tx(440, y + 28, '?', { t: 20, g: 800, c: '#9aa6bd' }));
  });
  h += '</g>';
  /* plein : undefined = famille pas encore vue (titre caché), false = titre seul, true = titre et description */
  const autre = (k, y, titre, l, plein) => `<g data-k="${k}"><rect class="cadre" x="510" y="${y}" width="370" height="170" rx="18" fill="${plein ? '#f4fbf7' : '#f7f9fd'}" stroke="${plein ? VERT : '#c3cde0'}" stroke-width="2.5"/>`
    + tx(695, y + 40, plein === undefined ? 'autre famille' : titre, { t: 18, c: plein ? VERT : GRIS, g: 800 })
    + (plein ? l.map((s, j) => tx(695, y + 78 + j * 24, s, { t: 14.5, g: 500 })).join('') : tx(695, y + 100, '?', { t: 26, c: '#9aa6bd', g: 800 })) + '</g>';
  h += autre('nonparam', 20, 'Tests non paramétriques', ['pas forcément de modèle de loi', 'souvent : comparer deux ou', 'plusieurs populations'], o.np);
  h += autre('adeq', 210, 'Tests d\'adéquation', ['un modèle théorique contre', 'la distribution observée', '(ex. : normalité, cours 4)'], o.ad);
  return h;
}
/* les situations où l'on choisit H0 */
function tuilesH0(barre) {
  const T = [['on y tient', 'particulièrement'], ['hypothèse', 'de prudence'], ['solidement', 'établie'], ['la plus simple', 'à formuler']];
  let h = tx(450, 50, 'Pourquoi mettre une hypothèse en H₀ ?', { t: 17 });
  T.forEach(([a, b], i) => {
    const x = 40 + i * 210;
    h += `<rect x="${x}" y="80" width="190" height="110" rx="16" fill="#e3f6ec" stroke="${VERT}" stroke-width="2.5"/>` + tx(x + 95, 128, a, { t: 16, c: VERT }) + tx(x + 95, 152, b, { t: 16, c: VERT });
  });
  h += `<rect x="250" y="230" width="400" height="90" rx="16" fill="#fdebea" stroke="${ROUGE}" stroke-width="2.5" stroke-dasharray="${barre ? '0' : '8 6'}"/>`
    + tx(450, 268, 'celle que l\'échantillon favorise,', { t: 16, c: ROUGE }) + tx(450, 292, 'choisie après l\'avoir regardé ?', { t: 16, c: ROUGE });
  if (barre) h += `<path d="M262 240L638 312M638 240L262 312" stroke="${ROUGE}" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;
  return h;
}

function dossier4(r) {
  let v = '';
  if (vu(r, 1)) v += H.champ('Région critique W', 'X ∈ W ⟹ D₁', neuf(r, 1)) + H.champ('Risques', 'α = P(X ∈ W | H₀), β = P(X ∈ W̄ | H₁)', neuf(r, 1));
  if (vu(r, 2)) v += H.champ('Statistique', 't(X) ∈ I_W ⟹ D₁ ; écoles : p̂ ≥ 0,28', neuf(r, 2));
  if (vu(r, 3)) v += H.champ('Exemple R', 't_obs = mean(x) = 0,5416', neuf(r, 3));
  let m = '';
  if (vu(r, 5)) m += H.champ('Méthode', 'H₀/H₁ → t(X) → I_W → bornes → 1 − β → ajuster → décider', neuf(r, 5));
  if (vu(r, 6)) m += H.champ('Choix de H₀', 'avant les données', neuf(r, 6));
  let f = '';
  if (vu(r, 7)) f += H.champ('Paramétrique', 'HS : loi fixée ; HC : non', neuf(r, 7));
  if (vu(r, 8)) f += H.champ('N(m, σ²), σ inconnu, m = m₀', 'HC', neuf(r, 8));
  if (vu(r, 9)) f += H.champ('Écoles', 'test HS-HS', neuf(r, 9));
  if (vu(r, 10)) f += H.champ('Non paramétrique', 'comparer des populations', neuf(r, 10));
  if (vu(r, 11)) f += H.champ('Adéquation', 'modèle contre données', neuf(r, 11));
  return (v ? H.env('data', 'Le vocabulaire', 'région, statistique', v) : H.vide('Le vocabulaire général des tests s\'ajoutera ici.'))
    + (m ? H.env('paquet', 'La méthode', 'dans l\'ordre', m) : '') + (f ? H.env('trame', 'Les familles', 'de tests', f) : '');
}

JEU.niveau('m3-n4', {
  titre: 'La méthode en 7 étapes',
  panneauTitre: 'Le dossier',
  description: 'De l\'échantillon à la statistique décisionnelle, la méthode en sept cartes, puis les familles de tests',
  astuce: 'Ce niveau donne le cadre général, valable pour tous les tests de la suite. Flèches ← → pour avancer ou reculer.',
  panneau: dossier4,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Tu sais mener le test des écoles. Le cours donne maintenant le cadre <b>général</b>, valable pour tous les tests de la suite : où vit l'échantillon, comment on le résume, la méthode en 7 étapes, et les grandes familles de tests.
        <p>Ta mission : passer de l'exemple au vocabulaire officiel (<b>région critique W</b>, <b>statistique décisionnelle t(X)</b>, <b>HS / HC</b>), celui des énoncés d'examen.</p>`,
      async scene(S, r) {
        const g = S.dessine(`<g>${resume100(r.anim ? 0 : 1)}</g>`);
        if (r.anim) await S.tween(2200, (k, u) => { g.innerHTML = resume100(u); });
      } },

    { titre: 'La région critique W', source: 'S5a · partie 3',
      texte: 'Avant tout résumé, l\'échantillon entier est une liste de n nombres.',
      lecon: '<p>L\'échantillon X = (X₁, …, Xₙ) est un point de ℝⁿ ; sa loi dépend d\'un paramètre θ (pour les écoles, θ = p), de densité f<sub>X</sub>(x | θ).</p>'
        + H.def('Région critique W :', 'une règle de décision partage ℝⁿ en deux régions : W, qui contient les réalisations favorables à H₁ (on choisit H₁ si X ∈ W), et son complémentaire W̄ (on conserve H₀).')
        + APD.f('α = P(X ∈ W | H₀)') + APD.f('β = P(X ∈ W̄ | H₁)') + '<p>La scène dessine le cas n = 2, où ℝ² est un plan.</p>',
      q: { p: 'Que vaut P(X ∈ W | H₁) ?', o: [
        ['La puissance 1 − β', true, 'X tombe dans W, on choisit H₁, et H₁ est vraie : bonne décision, de probabilité 1 − β = P(D₁ | H₁).'],
        ['Le risque β', false, 'β = P(X ∈ W̄ | H₁) : X tombe hors de W, on conserve H₀ à tort. Ici, X est dans W.'],
        ['Le risque α', false, 'α = P(X ∈ W | H₀) : la même région, mais dans le monde où H₀ est vraie.']] },
      scene(S) { S.dessine(`<g>${plan2()}</g>`); } },

    { titre: 'La statistique décisionnelle', source: 'S5a · partie 3',
      texte: 'Décrire une région de ℝ¹⁰⁰ est impraticable. On résume donc l\'échantillon par un seul nombre.',
      lecon: H.def('Statistique décisionnelle :', 'un nombre calculé sur l\'échantillon, sur lequel on décide.') + APD.f('Y = t(X)')
        + '<p>La région critique devient une région I<sub>W</sub> de la droite des valeurs de t, souvent un intervalle, et la règle s\'écrit :</p>' + APD.f('D₁ si t(X) ∈ I<sub>W</sub>')
        + '<p>Pour les écoles, t(X) = p̂ : 100 réponses résumées par une proportion.</p>',
      q: { p: 'Pour les écoles, avec α = 5 %, quelle est la région I<sub>W</sub> ?', o: [
        ['Les valeurs p̂ ≥ 0,28', true, 'C\'est l\'intervalle des valeurs de p̂ qui font choisir H₁ : de 0,28 à 1.'],
        ['Les valeurs p̂ &lt; 0,28', false, 'C\'est la région où l\'on conserve H₀. I_W contient les valeurs favorables à H₁.'],
        ['La seule valeur p̂ = 0,25', false, '0,25 est la valeur observée, t(x). I_W est fixée avant de regarder l\'échantillon : toutes les valeurs qui feraient choisir H₁.']] },
      async scene(S, r) {
        const g = S.dessine(`<g>${resume100(1, r.repondu)}</g>`);
        if (r.repondu && r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Résumer en R', source: 'S5a · partie 3',
      texte: 'Le notebook illustre l\'idée avec un échantillon gaussien.',
      lecon: '<p><code>set.seed(123)</code> fixe le hasard ; <code>rnorm(20, mean = 0.4, sd = 1)</code> tire 20 nombres d\'une loi normale de moyenne 0,4 et d\'écart-type 1 (monde 1). '
        + 'Pour un échantillon gaussien, la statistique naturelle est la <b>moyenne</b>, <code>mean</code>.</p>'
        + APD.r(['set.seed(123)', 'x <- rnorm(20, mean = 0.4, sd = 1)', 't_obs <- mean(x)', 't_obs'], '[1] 0.5416238'),
      q: { p: 'Que représente 0.5416238 ?', colonne: true, o: [
        ['La valeur observée t(x) de la statistique : 20 nombres résumés par un seul', true, 'C\'est ce nombre que l\'on comparerait aux bornes de la région critique I_W.'],
        ['La vraie moyenne m de la population', false, 'La loi du tirage a pour moyenne 0,4 ; en pratique, la vraie moyenne est inconnue. 0,54 est la moyenne des 20 valeurs tirées : une estimation.'],
        ['Le risque α du test', false, 'α est fixé à l\'avance, ce n\'est pas un calcul sur l\'échantillon. 0,54 est t(x).']] },
      anim: true,
      async scene(S, r) {
        const cfg = { x: 40, y: 16, w: 560, titre: 'Console R', lignes: ['> set.seed(123)', '> x <- rnorm(20, mean = 0.4, sd = 1)', '> t_obs <- mean(x)', '> t_obs', '[1] 0.5416238'] };
        await APD.taper(S, cfg, r.repondu && r.anim);
        const g = S.dessine(`<g>${nuage(X20, { y: 330, marques: [[0.5416, 'moyenne 0,54', ROUGE]] })}</g>`);
        if (r.repondu && r.anim) await S.tween(900, (k, u) => { g.innerHTML = nuage(X20, { y: 330, k: u, marques: u > 0.99 ? [[0.5416, 'moyenne 0,54', ROUGE]] : [] }); });
      } },

    { titre: 'À toi : t_obs', source: 'S5a · partie 3',
      texte: 'Les 20 valeurs sont dans le vecteur x. Refais le résumé toi-même.',
      lecon: '<p>Une seule fonction, <code>mean</code>, appliquée au vecteur <code>x</code>. On range le résultat dans <code>t_obs</code> avec <code>&lt;-</code>.</p>',
      q: { p: 'Écris la ligne R qui range la moyenne de x dans t_obs.', saisie: {
        verifier: APD.codeR(['t_obs <- mean(x)'], 'La fonction mean, appliquée à x ; à gauche, t_obs &lt;-.'), aide: 't_obs <- …', essai: 't_obs <- mean(x)',
        ex: 'R garde 0.5416238 dans t_obs ; il suffit ensuite de taper t_obs pour l\'afficher.' } },
      anim: true,
      scene(S, r) {
        return consoleSaisie(S, r, { x: 130, y: 120, w: 640, titre: 'Console R' }, ['> # x contient les 20 valeurs', '> '],
          ['> # x contient les 20 valeurs', '> t_obs <- mean(x)', '> t_obs', '[1] 0.5416238']);
      } },

    { titre: 'La méthode en 7 étapes', source: 'S5a · partie 4',
      texte: 'Le cours résume la mise en œuvre d\'un test en sept étapes. Tu les as déjà suivies pour les écoles (niveau 3).',
      lecon: '<ol><li>choisir H₀ et H₁ ;</li><li>rechercher une statistique décisionnelle t(X) ;</li><li>déterminer l\'allure de la région critique I<sub>W</sub> ;</li>'
        + '<li>calculer les bornes de la région critique en fonction de α ;</li><li>calculer la puissance 1 − β ;</li><li>ajuster éventuellement la puissance en agissant sur α ou sur n ;</li>'
        + '<li>prendre une décision à partir de la valeur observée t(x).</li></ol>',
      q: { p: 'Quelle étape vient juste après « calculer les bornes de la région critique en fonction de α » ? (tu peux cliquer sur une carte)', colonne: true, o: [
        ['Calculer la puissance 1 − β', true, 'Étape 5 : une fois la règle complète, on regarde ce qu\'elle détecte. Pour les écoles : 0,704.', 'e5'],
        ['Prendre la décision', false, 'La décision est la dernière étape, la 7e. Avant, on vérifie que la règle détecte assez bien H₁ (5) et on l\'ajuste au besoin (6).', 'e7'],
        ['Ajuster α ou n', false, 'On ne peut juger s\'il faut ajuster qu\'après avoir calculé la puissance : l\'ajustement est l\'étape 6.', 'e6']] },
      scene(S, r) { S.dessine(`<g>${cartes7({ abstrait: true, halo: r.repondu ? 4 : null })}${tx(450, 290, 'les sept étapes, dans l\'ordre', { t: 15, g: 500, c: GRIS })}</g>`); } },

    { titre: 'Le choix de H₀', source: 'S5a · partie 4',
      texte: 'Étape 1 : laquelle des deux hypothèses mettre en H₀ ?',
      lecon: '<p>H₀ est protégée : on ne l\'abandonne qu\'avec un risque α choisi. Le cours cite quatre situations fréquentes :</p>'
        + '<ul><li>H₀ est une hypothèse à laquelle on <b>tient particulièrement</b> ;</li><li>une hypothèse de <b>prudence</b> ;</li><li>une hypothèse <b>solidement établie</b> ;</li>'
        + '<li>la plus <b>simple</b> à formuler, ou la plus simple s\'opposant à H₁.</li></ul><p>Dans tous les cas, c\'est l\'étape 1 : elle se fait avant de voir les données.</p>',
      q: { p: 'Peut-on regarder l\'échantillon, puis mettre en H₀ l\'hypothèse qu\'il favorise ?', colonne: true, o: [
        ['Non : H₀ se choisit à l\'étape 1, pour une raison de fond', true, 'L\'échantillon n\'intervient qu\'à l\'étape 7. Choisir H₀ après coup permettrait d\'obtenir la conclusion voulue, comme choisir le seuil après coup.'],
        ['Oui, c\'est le plus logique', false, 'Ce serait faire dire aux données ce qu\'on veut : H₀ étant protégée, on la conserverait presque à coup sûr. On choisit H₀ avant, pour l\'une des quatre raisons du cours.'],
        ['Oui, à condition de garder α = 5 %', false, 'α ne garde son sens que si tout est fixé avant de voir les données, y compris H₀.']] },
      async scene(S, r) {
        const g = S.dessine(`<g>${tuilesH0(r.repondu)}</g>`);
        if (r.repondu && r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Tests paramétriques : HS et HC', source: 'S5a · partie 5',
      texte: 'Les tests se rangent en familles. La première : les tests paramétriques.',
      lecon: H.def('Test paramétrique :', 'on suppose connu un modèle f<sub>X</sub>(x | θ₁, θ₂, …, θ<sub>q</sub>) et l\'on teste une hypothèse portant sur un ou plusieurs paramètres inconnus.')
        + H.def('Hypothèse simple (HS) :', 'elle spécifie <b>complètement</b> le modèle : la loi est entièrement fixée.') + H.def('Hypothèse composite (HC) :', 'elle ne le spécifie pas complètement.')
        + '<p>Exemple : X suit une loi de Poisson P(λ), qui n\'a qu\'un paramètre λ. L\'hypothèse λ = λ₀ fixe complètement la loi : c\'est une HS.</p>',
      q: { p: 'X suit une loi de Poisson P(λ). L\'hypothèse « λ &gt; λ₀ » est…', o: [
        ['Composite (HC)', true, 'λ peut prendre une infinité de valeurs au-dessus de λ₀ : la loi n\'est pas entièrement fixée.'],
        ['Simple (HS)', false, 'Une HS donne une seule loi. « λ &gt; λ₀ » en autorise une infinité, une par valeur de λ.'],
        ['Simple, car λ₀ est connu', false, 'Connaître λ₀ ne suffit pas : l\'hypothèse autorise toutes les valeurs de λ au-dessus. La loi n\'est pas fixée, c\'est une HC.']] },
      scene(S, r) { S.dessine(`<g>${familles({ lignes: 2, types: r.repondu ? 2 : 1 })}</g>`); } },

    { titre: 'σ connu ou inconnu', source: 'S5a · partie 5',
      texte: 'Avec la loi normale, il y a deux paramètres : la moyenne m et l\'écart-type σ.',
      lecon: '<p>X ~ N(m, σ²). Si σ est <b>connu</b>, l\'hypothèse m = m₀ fixe les deux paramètres : la loi est entièrement connue, c\'est une <b>HS</b>. Les tests gaussiens sont le sujet du cours 5.</p>',
      q: { p: 'X ~ N(m, σ²) avec σ inconnu. L\'hypothèse m = m₀ est…', colonne: true, o: [
        ['Composite (HC) : σ reste libre', true, 'm est fixé, mais pas σ : il reste une infinité de lois possibles, une par valeur de σ.'],
        ['Simple (HS), puisqu\'elle s\'écrit avec un signe =', false, 'Le signe = ne suffit pas. Pour une HS, tous les paramètres doivent être fixés ; ici σ est inconnu.'],
        ['On ne peut pas la tester si σ est inconnu', false, 'On peut la tester (c\'est un test du cours 5) ; l\'hypothèse est simplement composite.']] },
      scene(S, r) { S.dessine(`<g>${familles({ lignes: 4, types: r.repondu ? 4 : 3 })}</g>`); } },

    { titre: 'HS-HS, HS-HC', source: 'S5a · parties 5 et 8',
      texte: 'Un test se nomme d\'après ses deux hypothèses.',
      lecon: '<p>On écrit le type de H₀, puis celui de H₁. Un test <b>HS-HS</b> oppose deux hypothèses simples ; un test <b>HS-HC</b> oppose une H₀ simple à une H₁ composite, par exemple H₀ : m = m₀ contre H₁ : m &gt; m₀. Le niveau 6 en montre un de chaque.</p>',
      q: { p: 'Les écoles : X ~ B(100, p), H₀ : p = 0,2 contre H₁ : p = 0,3. Quel type de test ?', o: [
        ['HS-HS', true, 'Le seul paramètre inconnu de la loi binomiale est p (n = 100 est connu). Chaque hypothèse donne une valeur de p : les deux lois sont entièrement fixées.'],
        ['HS-HC', false, 'H₁ : p = 0,3 fixe aussi la loi, B(100 ; 0,3) : elle est simple. Une H₁ composite serait p &gt; 0,2.'],
        ['HC-HC', false, 'Chaque hypothèse donne une seule loi binomiale, B(100 ; 0,2) ou B(100 ; 0,3) : toutes deux sont simples.']] },
      scene(S, r) { S.dessine(`<g>${loiX({ h1: true })}${r.repondu ? boite(680, 96, 180, [['test HS-HS', ENCRE], ['deux lois fixées', GRIS]]) : ''}</g>`); } },

    { titre: 'Tests non paramétriques', source: 'S5a · partie 5',
      texte: 'Deuxième famille : quand on n\'a pas de modèle de loi.',
      lecon: H.def('Test non paramétrique :', 'on ne dispose pas nécessairement d\'un modèle paramétrique explicite. Les hypothèses portent souvent sur la <b>comparaison de deux ou plusieurs populations</b>.'),
      q: { p: 'On veut comparer deux populations sans supposer de loi pour les données. Quelle famille ? (tu peux cliquer sur la scène)', colonne: true, o: [
        ['Un test non paramétrique', true, 'Pas de modèle f(x | θ), et une comparaison de populations : c\'est la définition.', 'nonparam'],
        ['Un test paramétrique', false, 'Un test paramétrique suppose un modèle de loi connu, avec des paramètres. Ici, on n\'en suppose pas.', 'param'],
        ['Un test HS-HS', false, 'HS et HC qualifient des hypothèses sur les paramètres d\'un modèle : sans modèle de loi, ces mots n\'ont pas de sens.']] },
      scene(S, r) { S.dessine(`<g>${familles({ np: r.repondu })}</g>`); } },

    { titre: 'Tests d\'adéquation', source: 'S5a · partie 5',
      texte: 'Troisième famille, essentielle pour la suite du cours.',
      lecon: H.def('Test d\'adéquation :', 'on teste l\'adéquation entre un <b>modèle théorique</b> et la <b>distribution empirique</b> d\'un échantillon (la répartition des valeurs observées).')
        + '<p>Ces tests sont fondamentaux pour les tests paramétriques : ils vérifient par exemple que les données peuvent venir d\'une loi normale, <b>avant</b> d\'appliquer un test qui le suppose. C\'est le cours 4.</p>',
      q: { p: 'Avant d\'appliquer un test qui suppose les données normales, que fait-on ? (tu peux cliquer sur la scène)', colonne: true, o: [
        ['Un test d\'adéquation à la loi normale', true, 'Il vérifie que la distribution observée est compatible avec le modèle normal ; ensuite seulement, le test paramétrique a un sens.', 'adeq'],
        ['Un test non paramétrique de comparaison', false, 'Il compare des populations ; il ne vérifie pas qu\'un échantillon suit un modèle de loi.', 'nonparam'],
        ['Rien : un test paramétrique vérifie lui-même son modèle', false, 'Un test paramétrique suppose son modèle connu, il ne le vérifie pas. C\'est le rôle du test d\'adéquation.', 'param']] },
      scene(S, r) { S.dessine(`<g>${familles({ np: true, ad: r.repondu })}</g>`); } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu as le vocabulaire général des tests, celui des énoncés.'
        + H.cle('la <b>région critique W</b> regroupe les échantillons qui font choisir H₁ : α = P(X ∈ W | H₀), β = P(X ∈ W̄ | H₁). On la décrit avec une <b>statistique décisionnelle</b> t(X) : D₁ si t(X) ∈ I<sub>W</sub>. '
          + 'Méthode : H₀ et H₁, t(X), allure de I<sub>W</sub>, bornes selon α, puissance, ajustement (α ou n), décision avec t(x). H₀ se choisit avant les données. '
          + 'Familles : <b>paramétrique</b> (hypothèses <b>HS</b> ou <b>HC</b>), <b>non paramétrique</b>, <b>adéquation</b>.'),
      scene(S) { S.dessine(`<g>${familles({ np: true, ad: true })}</g>`); } }
  ]
});

/* =====================================================================
   Niveau 5 · La p-valeur — définition unilatérale (écoles) et bilatérale, règle p-valeur < α, argument alternative,
   lecture complète de t.test, res$p.value, piège « 0,7 ≠ H0 vraie à 70 % ». S5a, partie 6 ; page de cours, section 6.
   ===================================================================== */
const RT = APD.repere({ x: 60, y: 60, w: 780, h: 240, de: -4, a: 4, ymax: 0.42, grad: [[-2.4814, '−2,48'], [0, '0'], [2.4814, '2,48']], titre: 't (loi sous H₀)' });
const FT = x => APD.loi.dt(x, 29);
/* densité de t sous H0 ; o.t : valeur observée ; o.deux : deux aires ; o.val : étiquettes des aires */
function densiteT(o = {}) {
  const t0 = o.t ?? 2.4814;
  let h = RT.svg + RT.aire(FT, t0, 4, { couleur: JAUNE, opacite: 0.75 });
  if (o.deux !== false) h += RT.aire(FT, -4, -t0, { couleur: JAUNE, opacite: 0.75 });
  h += RT.courbe(FT, { couleur: VERT }) + tx(RT.X(0), RT.Y(FT(0)) - 12, 'sous H₀ : t symétrique autour de 0', { t: 14, c: VERT });
  h += RT.marque(t0, { label: o.lt ?? 't* = 2,48', haut: 160, couleur: ENCRE });
  if (o.deux !== false) h += RT.marque(-t0, { label: o.lt2 ?? '−2,48', haut: 160, couleur: ENCRE });
  if (o.val) {
    h += tx(RT.X(3.3), RT.base - 40, o.val[0], { t: 15, c: '#b45309' });
    if (o.deux !== false) h += tx(RT.X(-3.3), RT.base - 40, o.val[1] ?? o.val[0], { t: 15, c: '#b45309' });
  }
  if (o.boite) h += boite(650, 6, 230, o.boite);
  return h;
}
/* trois petites courbes : aire à gauche, aire à droite, deux aires (data-k gauche, droite, deux) */
function troisAires(legende) {
  const cas = [['gauche', 'H₁ : m &lt; m₀', 'alternative = "less"'], ['droite', 'H₁ : m &gt; m₀', 'alternative = "greater"'], ['deux', 'H₁ : m ≠ m₀', 'alternative = "two.sided"']];
  return cas.map(([k, h1, alt], j) => {
    const x = 30 + j * 290, R = APD.repere({ x: x + 20, y: 110, w: 240, h: 130, de: -3.5, a: 3.5, ymax: 0.42 }), f = v => APD.loi.dnorm(v);
    let h = `<g data-k="${k}"><rect class="cadre" x="${x}" y="70" width="280" height="230" rx="16" fill="#fff" stroke="#c3cde0" stroke-width="2.5"/>` + R.svg;
    if (k !== 'droite') h += R.aire(f, -3.5, -1.8, { couleur: JAUNE, opacite: 0.8 });
    if (k !== 'gauche') h += R.aire(f, 1.8, 3.5, { couleur: JAUNE, opacite: 0.8 });
    h += R.courbe(f, { couleur: VERT });
    if (legende) h += tx(x + 140, 330, h1, { t: 16 }) + tx(x + 140, 356, alt, { t: 13, g: 600, c: GRIS, a: MONO });
    return h + '</g>';
  }).join('') + tx(450, 44, 'Quelle aire donne la p-valeur ?', { t: 17 });
}
const SORTIE_T = ['> set.seed(42)', '> x <- rnorm(30, mean = 0.5, sd = 1)', '> res <- t.test(x, mu = 0, alternative = "two.sided")', '> res', '',
  '        One Sample t-test', '', 'data:  x', 't = 2.4814, df = 29, p-value = 0.01913', 'alternative hypothesis: true mean is not equal to 0',
  '95 percent confidence interval:', ' 0.09995165 1.03722202', 'sample estimates:', 'mean of x ', '0.5685868 '];
/* l'échelle des p-valeurs : p = 0,08 face à α = 5 % et α = 10 % */
function echelleP(rev) {
  const X = v => 100 + v / 0.15 * 700;
  let h = tx(450, 50, 'p-valeur = 0,08 : quelle décision ?', { t: 17 });
  [[0.05, '5 %', 130], [0.1, '10 %', 250]].forEach(([a, t, y]) => {
    h += `<rect x="${X(0)}" y="${y - 22}" width="${X(a) - X(0)}" height="44" rx="8" fill="${ROUGE}" opacity=".14"/>`
      + `<path d="M${X(0)} ${y}H${X(0.15)}" stroke="${GRIS}" stroke-width="2.5"/>` + `<path d="M${X(a)} ${y - 30}V${y + 12}" stroke="${ROUGE}" stroke-width="3" stroke-dasharray="6 5"/>`
      + tx(X(0) - 12, y + 5, `α = ${t}`, { t: 15, a: 'text-anchor="end"' }) + tx(X(a) / 2 + X(0) / 2, y - 30, 'p &lt; α : rejet de H₀', { t: 13, c: ROUGE })
      + `<path d="M${X(0.08)} ${y - 4}l-9 -16h18z" fill="${JAUNE}" stroke="${ENCRE}" stroke-width="1.5"/>`;
    [0, 0.05, 0.1, 0.15].forEach(v => { h += tx(X(v), y + 26, String(v).replace('.', ','), { t: 13, g: 500, c: GRIS }); });
    if (rev) h += tx(X(0.08), y + 50, a === 0.05 ? 'H₀ conservée' : 'H₀ rejetée', { t: 15, c: a === 0.05 ? VERT : ROUGE, g: 800 });
  });
  return h;
}

function dossier5(r) {
  let e = H.champ('Observé', 'X = 25 ; H₁ : p = 0,3 (à droite)');
  if (vu(r, 1)) e += H.champ('p-valeur', 'P(X ≥ 25 | H₀)', neuf(r, 1));
  if (vu(r, 2)) e += H.champ('Valeur', '0,1314 ≥ 0,05 : H₀ conservée', neuf(r, 2));
  if (vu(r, 3)) e += H.champ('En R', 'pbinom(24, 100, 0.2, lower.tail = FALSE)', neuf(r, 3));
  let t = H.champ('Données', '30 mesures, x') + H.champ('H₀ / H₁', 'm = 0 / m ≠ 0 (bilatéral)');
  if (vu(r, 4)) t += H.champ('p-valeur bilatérale', '2 × 0,0096 ≈ 0,019', neuf(r, 4));
  if (vu(r, 6)) t += H.champ('t.test : p-value', '0,01913', neuf(r, 6)) + H.champ('df', '29', neuf(r, 6));
  if (vu(r, 8)) t += H.champ('Statistique t*', '2,4814', neuf(r, 8));
  if (vu(r, 9)) t += H.champ('Décision', 'α = 5 % : rejet ; α = 1 % : H₀ conservée', neuf(r, 9));
  if (vu(r, 10)) t += H.champ('Extraire', 'res$p.value', neuf(r, 10));
  return H.env('data', 'Les écoles', 'unilatéral', e) + H.env('paquet', 'Le t.test', 'bilatéral', t);
}

JEU.niveau('m3-n5', {
  titre: 'La p-valeur',
  panneauTitre: 'Le dossier',
  description: 'La p-valeur comme aire au-delà de la statistique observée, une aire en unilatéral, deux en bilatéral, puis la sortie de t.test',
  astuce: 'En jaune : la p-valeur, toujours calculée sous H₀. Flèches ← → pour avancer ou reculer.',
  panneau: dossier5,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Jusqu'ici, on décidait en comparant la statistique à un <b>seuil</b>. Le cours donne une autre façon, celle qu'utilisent <b>toutes</b> les fonctions de test de R : la <b>p-valeur</b> (p-value).
        <p>Ta mission : la calculer sur les écoles, puis lire la sortie complète d'un <code>t.test</code> sur 30 mesures (H₀ : leur moyenne vaut 0, contre H₁ : elle est différente de 0) et conclure.</p>`,
      async scene(S, r) {
        const marques = [[0, 'H₀ : m = 0', VERT, -40], [0.5686, 'moyenne 0,569', BLEU, 50]];
        const g = S.dessine(`<g>${tx(450, 60, 'les 30 mesures du notebook', { t: 16 })}${nuage(X30, { y: 300, k: r.anim ? 0 : 1, marques: r.anim ? [] : marques })}</g>`);
        if (r.anim) await S.tween(1600, (k, u) => { g.innerHTML = tx(450, 60, 'les 30 mesures du notebook', { t: 16 }) + nuage(X30, { y: 300, k: u, marques: u > 0.99 ? marques : [] }); });
      } },

    { titre: 'La p-valeur, cas unilatéral', source: 'S5a · partie 6',
      texte: 'On note t* = t(x*) la valeur observée de la statistique décisionnelle.',
      lecon: H.def('p-valeur :', 'la probabilité, <b>sous H₀</b>, d\'observer une statistique qui s\'éloigne <b>encore plus</b> de H₀, dans la direction de H₁, que celle qu\'on a observée.')
        + '<p>Cas <b>unilatéral</b>, selon le sens du test :</p>' + APD.f('p-valeur = P(t(X) ≥ t* | H₀)   si H₁ est à droite') + APD.f('p-valeur = P(t(X) ≤ t* | H₀)   si H₁ est à gauche'),
      q: { p: 'Pour les écoles, t* = X = 25 et H₁ : p = 0,3 est à droite de H₀. Quelle est la p-valeur ?', o: [
        ['P(X ≥ 25 | H₀)', true, 'H₁ est à droite : « plus loin de H₀ dans la direction de H₁ », ce sont les valeurs 25 et plus. Ce sont les barres jaunes.'],
        ['P(X ≤ 25 | H₀)', false, 'Les petites valeurs vont vers H₀, pas vers H₁. H₁ est à droite : on prend X ≥ 25.'],
        ['P(X ≥ 25 | H₁)', false, 'La p-valeur se calcule toujours sous H₀, avec la loi B(100 ; 0,2).']] },
      async scene(S, r) {
        const g = S.dessine(`<g>${loiX({ pv: r.repondu ? 25 : null, obs: 25 })}${r.repondu ? boite(660, 96, 200, [['P(X ≥ 25 | H₀)', '#b45309']]) : ''}</g>`);
        if (r.repondu && r.anim) await S.apparait(g, 500);
      } },

    { titre: 'Décider avec la p-valeur', source: 'S5a · partie 6',
      texte: 'Comment décider avec ce nombre ?',
      lecon: H.def('Règle de décision :', 'on choisit H₁ si la p-valeur est inférieure à α.') + APD.f('D₁ si p-valeur &lt; α')
        + '<p>L\'intérêt : la décision se lit directement sur l\'échelle de α, sans calculer de seuil. Pour les écoles, P(X ≥ 25 | H₀) est la somme α(25) du niveau 2 :</p>' + APD.f('p-valeur = 0,1314'),
      q: { p: 'p-valeur = 0,1314 et α = 5 %. Que décide-t-on ?', colonne: true, o: [
        ['On conserve H₀ : 0,1314 n\'est pas inférieure à 0,05', true, 'Même conclusion qu\'avec le seuil : 25 &lt; 28.'],
        ['On choisit H₁ : 0,1314 est une petite probabilité', false, 'La règle compare à α : il faudrait p-valeur &lt; 0,05. 0,1314 est plus grande.'],
        ['On ne peut pas décider sans le seuil', false, 'C\'est justement l\'intérêt de la p-valeur : on la compare directement à α.']] },
      async scene(S, r) {
        S.dessine(`<g>${loiX({ pv: 25, obs: 25 })}${boite(660, 96, 200, [['p-valeur = 0,1314', '#b45309'], ['α = 0,05', ROUGE]])}</g>`);
        if (!r.repondu) return;
        const t = S.dessine(APD.tampon(720, 200, 'H₀ CONSERVÉE', VERT));
        if (r.anim) await S.apparait(t, 400);
      } },

    { titre: 'La p-valeur avec R', source: 'S5a · partie 6',
      texte: 'Même astuce qu\'au niveau 2 : « au moins 25 », c\'est « strictement au-dessus de 24 ».',
      lecon: '<p><code>pbinom(q, size, prob, lower.tail = FALSE)</code> donne P(X &gt; q). Pour P(X ≥ 25), on donne q = 24.</p>',
      q: { p: 'Écris l\'appel R qui calcule la p-valeur P(X ≥ 25 | H₀).', saisie: {
        verifier: verifR(['pbinom(24, 100, 0.2, lower.tail = FALSE)', 'pbinom(24, size = 100, prob = 0.2, lower.tail = FALSE)', 'pbinom(q = 24, size = 100, prob = 0.2, lower.tail = FALSE)',
          'pbinom(24, 100, prob = 0.2, lower.tail = FALSE)', 'pbinom(24, 100, 0.2, FALSE)'], 0.1313532, 'pbinom',
          'pbinom(q, size, prob, lower.tail = FALSE), avec q = 25 − 1, size = 100 et prob = 0,2 (sous H₀).'),
        aide: 'pbinom(…)', essai: 'pbinom(24, 100, 0.2, lower.tail = FALSE)',
        ex: 'R répond [1] 0.1313532 : la p-valeur 0,131. La barre X = 25 est comptée, d\'où le 24.' } },
      anim: true,
      scene(S, r) {
        return consoleSaisie(S, r, { x: 130, y: 120, w: 640, titre: 'Console R' }, ['> # p-valeur des écoles : P(X >= 25 | H0)', '> '],
          ['> # p-valeur des écoles : P(X >= 25 | H0)', '> pbinom(24, 100, 0.2, lower.tail = FALSE)', '[1] 0.1313532']);
      } },

    { titre: 'Le cas bilatéral', source: 'S5a · partie 6',
      texte: 'Quand H₁ dit seulement « différent », les écarts comptent dans les deux sens.',
      lecon: '<p>Un test est <b>unilatéral</b> quand H₁ est d\'un seul côté de H₀ (plus grand, ou plus petit). Il est <b>bilatéral</b> quand H₁ dit seulement « différent ». Dans le cas bilatéral symétrique :</p>'
        + APD.f('p-valeur = 2 min{ P(t(X) ≤ t* | H₀), P(t(X) ≥ t* | H₀) }')
        + '<p>Sur la scène : une statistique symétrique autour de 0 sous H₀, observée en t* = 2,48. L\'aire au-delà de 2,48 vaut 0,0096 ; l\'écart symétrique, sous −2,48, compte autant.</p>',
      q: { p: 'Que vaut la p-valeur bilatérale ?', saisie: {
        verifier: APD.nombre(0.0191, 0.0004, 'Deux aires égales : double la plus petite des deux, 2 × 0,0096.'), aide: 'un nombre, par exemple 0,05', essai: '0,0192',
        ex: '2 × 0,0096 ≈ 0,019. R, avec plus de décimales, donne 0,01913 : c\'est la p-valeur du t.test de la mission.' } },
      anim: true,
      async scene(S, r) {
        const g = S.dessine(`<g>${densiteT({ val: ['0,0096'], boite: r.repondu ? [['p-valeur bilatérale'], ['2 × 0,0096 ≈ 0,019', '#b45309']] : null })}</g>`);
        if (r.repondu && r.anim) await S.apparait(g, 500);
      } },

    { titre: 'Quel côté ?', source: 'S5a · partie 6 · S6b',
      texte: 'C\'est la forme de H₁ qui dit quelles aires compter.',
      lecon: '<p>Dans les fonctions de test de R, le sens se donne avec l\'argument <code>alternative</code> :</p>'
        + '<ul><li><code>"two.sided"</code> : H₁ « différent » (bilatéral), le choix par défaut ;</li><li><code>"greater"</code> : H₁ « plus grand » ;</li><li><code>"less"</code> : H₁ « plus petit ».</li></ul>'
        + '<p>Le cours 5 s\'en sert pour chaque test gaussien.</p>',
      q: { p: 'H₀ : m = 1,52 contre H₁ : m &gt; 1,52. Quelle aire donne la p-valeur ? (clique sur un dessin)', colonne: true, o: [
        ['L\'aire à droite seulement', true, 'H₁ est à droite de H₀ : seules les grandes valeurs s\'éloignent de H₀ dans la direction de H₁. Test unilatéral, alternative = "greater".', 'droite'],
        ['Les deux aires', false, 'Deux aires, c\'est le cas bilatéral, quand H₁ dit seulement « différent ». Ici H₁ donne un sens : plus grand.', 'deux'],
        ['L\'aire à gauche seulement', false, 'Les petites valeurs ne vont pas dans le sens de H₁ : m &gt; 1,52 regarde à droite.', 'gauche']] },
      scene(S, r) { S.dessine(`<g>${troisAires(r.repondu)}</g>`); } },

    { titre: 't.test : lire la sortie', source: 'S5a · partie 6',
      texte: 'Retour aux 30 mesures de la mission. R mène tout le test en une ligne.',
      lecon: '<p><code>t.test(x, mu = 0, alternative = "two.sided")</code> teste H₀ : la moyenne vaut 0 (<code>mu</code>), contre H₁ : elle est différente (bilatéral). La sortie, ligne par ligne :</p>'
        + '<ul><li><code>t = 2.4814</code> : la statistique observée t* ;</li><li><code>df = 29</code> : ses degrés de liberté (degrees of freedom), le paramètre de sa loi sous H₀, ici n − 1 = 29 (loi de Student, cours 5) ;</li>'
        + '<li><code>p-value = 0.01913</code> : la p-valeur ;</li><li><code>alternative hypothesis</code> : H₁ en clair ;</li><li><code>mean of x</code> : la moyenne de l\'échantillon.</li></ul>'
        + '<p>L\'intervalle de confiance (confidence interval) ne sert pas dans ce chapitre.</p>',
      q: { p: 'Où lis-tu la p-valeur ?', colonne: true, o: [
        ['p-value = 0.01913', true, 'Dans la ligne « t = …, df = …, p-value = … », c\'est le dernier nombre : 0,01913.'],
        ['t = 2.4814', false, '2.4814 est la statistique observée t*. La p-valeur est l\'aire au-delà de ±t*, calculée à partir d\'elle.'],
        ['df = 29', false, '29 est le nombre de degrés de liberté, le paramètre de la loi de t sous H₀. La p-valeur suit « p-value = ».']] },
      anim: true,
      async scene(S, r) {
        const cfg = { x: 60, y: 10, w: 780, titre: 'Console R', lignes: SORTIE_T };
        await APD.taper(S, cfg, r.repondu && r.anim);
        if (r.repondu) S.dessine(surligne(cfg, 8, JAUNE));
      } },

    { titre: 'À toi : t.test', source: 'S5a · partie 6',
      texte: 'Le vecteur x des 30 mesures est chargé.',
      lecon: '<p>Premier argument : les données. Puis <code>mu</code>, la valeur de H₀. <code>alternative = "two.sided"</code> est le choix par défaut : on peut l\'écrire ou l\'omettre.</p>',
      q: { p: 'Écris l\'appel R qui teste H₀ : moyenne = 0 contre H₁ : moyenne ≠ 0 sur x.', saisie: {
        verifier: APD.codeR(['t.test(x, mu = 0)', 't.test(x, mu = 0, alternative = "two.sided")', 't.test(x)', 't.test(x, alternative = "two.sided")'],
          't.test(données, mu = valeur de H₀), éventuellement avec alternative = "two.sided".'),
        aide: 't.test(…)', essai: 't.test(x, mu = 0)',
        ex: 'R rend la sortie de l\'étape précédente : t = 2.4814, df = 29, p-value = 0.01913. mu = 0 est aussi la valeur par défaut, mais l\'écrire rend H₀ visible.' } },
      anim: true,
      scene(S, r) {
        return consoleSaisie(S, r, { x: 100, y: 90, w: 700, titre: 'Console R' }, ['> # x : les 30 mesures', '> '],
          ['> # x : les 30 mesures', '> t.test(x, mu = 0)', '', '        One Sample t-test', '', 'data:  x', 't = 2.4814, df = 29, p-value = 0.01913', '…']);
      } },

    { titre: 'Lire la statistique', source: 'S5a · partie 6',
      texte: 'La p-valeur se calcule à partir de la statistique observée.',
      lecon: '<p>Sous H₀, la statistique t suit une loi symétrique autour de 0. Plus t* est loin de 0, plus les deux aires au-delà de −t* et de t* sont petites, donc plus la p-valeur est faible.</p>',
      q: { p: 'Dans la sortie du t.test, quelle est la valeur observée de la statistique t ?', saisie: {
        verifier: APD.nombre(2.4814, 0.00005, 'Cherche « t = » dans la ligne qui contient aussi df et p-value.'), aide: 'un nombre', essai: '2,4814',
        ex: 't* = 2,4814 : les deux aires au-delà de −2,4814 et de 2,4814 font 0,01913, la p-valeur.' } },
      scene(S, r) { S.dessine(`<g>${densiteT({ lt: r.repondu ? 't* = 2,4814' : 't* = ?', lt2: r.repondu ? '−2,4814' : '', val: r.repondu ? ['0,0096'] : null })}</g>`); } },

    { titre: 'Décider', source: 'S5a · partie 6',
      texte: 'Dernière étape : comparer la p-valeur au risque α fixé à l\'avance.',
      lecon: APD.f('0,019 &lt; 0,05') + '<p>Au risque α = 5 %, on <b>rejette H₀</b> : la moyenne est différente de 0. Le notebook l\'écrit en R :</p>'
        + APD.r(['alpha <- 0.05', 'if (res$p.value < alpha) {', '  "Rejet de H0"', '} else {', '  "H0 n\'est pas rejetée"', '}'], '[1] "Rejet de H0"')
        + '<p><code>res$p.value</code> extrait la p-valeur de l\'objet <code>res</code> rendu par t.test.</p>',
      q: { p: 'Avec la même p-valeur 0,019, que décide-t-on au risque α = 1 % ?', colonne: true, o: [
        ['On conserve H₀ : 0,019 n\'est pas inférieure à 0,01', true, 'La décision dépend de α : rejet à 5 %, conservation à 1 %. D\'où l\'importance de fixer α avant de regarder.'],
        ['On rejette H₀, comme à 5 %', false, 'Il faudrait p-valeur &lt; 0,01. Or 0,019 est plus grande que 0,01.'],
        ['On rejette H₀ avec 98,1 % de certitude', false, 'Cette phrase n\'a pas de sens : on compare la p-valeur à α, et on rejette ou on conserve H₀ au risque α.']] },
      scene(S, r) {
        S.dessine(`<g>${densiteT({ val: ['0,0096'], boite: [['p-valeur = 0,019', '#b45309'], ['α = 5 % : H₀ rejetée', ROUGE]].concat(r.repondu ? [['α = 1 % : H₀ conservée', VERT]] : []) })}</g>`);
      } },

    { titre: 'Extraire la p-valeur', source: 'S5a · partie 6',
      texte: 'Dans un script, on récupère la p-valeur pour s\'en servir, comme dans le if du notebook.',
      lecon: '<p>Les fonctions de test de R rendent toutes un objet du même format ; ses champs se lisent avec <code>$</code> (monde 1). La p-valeur est le champ <code>p.value</code>.</p>',
      q: { p: 'res contient le résultat du t.test. Écris l\'expression R qui donne sa p-valeur.', saisie: {
        verifier: APD.codeR(['res$p.value'], 'Le nom de l\'objet, le signe $, puis le nom du champ, p.value.'), aide: 'res…', essai: 'res$p.value',
        ex: 'R affiche [1] 0.01912687, la p-valeur avec plus de décimales.' } },
      anim: true,
      scene(S, r) { return consoleSaisie(S, r, { x: 130, y: 120, w: 640, titre: 'Console R' }, ['> res <- t.test(x, mu = 0)', '> '], ['> res <- t.test(x, mu = 0)', '> res$p.value', '[1] 0.01912687']); } },

    { titre: 'Le piège', source: 'S5a · parties 6 et 8',
      texte: 'Une p-valeur ne se lit que dans un sens.',
      lecon: '<p>La p-valeur est un indice d\'<b>absence de véracité</b> de H₀, pas un indice de justesse. Seules les <b>petites</b> valeurs s\'interprètent : plus elle est faible, plus les données contredisent H₀. '
        + 'Une grande p-valeur dit seulement que les données ne contredisent pas H₀.</p>',
      q: { p: 'Un test donne une p-valeur de 0,7. Que peux-tu dire ?', colonne: true, o: [
        ['Les données ne contredisent pas H₀ : on la conserve, sans l\'avoir prouvée', true, '0,7 ≥ α : on conserve H₀. Mais une grande p-valeur ne mesure pas la vérité de H₀.'],
        ['H₀ est vraie à 70 %', false, 'Piège classique. La p-valeur est calculée en supposant H₀ vraie : ce n\'est pas la probabilité que H₀ soit vraie.'],
        ['H₁ a 30 % de chances d\'être vraie', false, '1 − 0,7 n\'a pas de sens ici. La p-valeur n\'est pas une probabilité sur les hypothèses.']] },
      async scene(S, r) {
        S.dessine(`<g>${densiteT({ t: 0.389, lt: 't*', lt2: '−t*', boite: [['p-valeur = 0,7', '#b45309']] })}</g>`);
        if (!r.repondu) return;
        const t = S.dessine(APD.tampon(450, 360, '≠ H₀ VRAIE À 70 %', ROUGE));
        if (r.anim) await S.apparait(t, 400);
      } },

    { titre: 'Le risque fixé à l\'avance', source: 'S5a · partie 6',
      texte: 'Dernier cas, tiré de la page de cours.',
      lecon: '<p>La règle « D₁ si p-valeur &lt; α » dépend du risque α, choisi <b>avant</b> de regarder les données. La même p-valeur peut conduire à rejeter H₀ à un risque et à la conserver à un autre.</p>',
      q: { p: 'Un test rend une p-valeur de 0,08. Que décide-t-on à α = 5 %, puis à α = 10 % ?', colonne: true, o: [
        ['À 5 % on conserve H₀, à 10 % on la rejette', true, '0,08 n\'est pas inférieure à 0,05, mais l\'est à 0,10.'],
        ['On la rejette dans les deux cas', false, 'À 5 %, il faudrait p-valeur &lt; 0,05 : 0,08 ne l\'est pas.'],
        ['On la conserve dans les deux cas', false, 'À 10 %, 0,08 &lt; 0,10 : on rejette H₀.']] },
      scene(S, r) { S.dessine(`<g>${echelleP(r.repondu)}</g>`); } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais décider avec une p-valeur et lire la sortie d\'un test R.'
        + H.cle('la <b>p-valeur</b> est la probabilité, sous H₀, d\'une statistique encore plus éloignée de H₀, dans la direction de H₁, que la valeur observée t*. '
          + 'Unilatéral : une aire, P(t(X) ≥ t* | H₀) ou P(t(X) ≤ t* | H₀) ; bilatéral : 2 min{…}, deux aires. Règle : <b>D₁ si p-valeur &lt; α</b>. '
          + 'Dans <code>t.test(x, mu = 0)</code>, on lit t, df et p-value ; <code>res$p.value</code> l\'extrait. Une grande p-valeur ne prouve pas H₀ : 0,7 ne veut pas dire « H₀ vraie à 70 % ».'),
      scene(S) { S.dessine(`<g>${densiteT({ val: ['0,0096'], boite: [['p-valeur = 0,019', '#b45309'], ['&lt; 0,05 : H₀ rejetée', ROUGE]] })}</g>`); } }
  ]
});

/* =====================================================================
   Niveau 6 · L'excès de sel — exercice complet : hypothèses de 3APA (HS-HS), loi de m̂, région critique et u_α (qnorm),
   seuil, décision par le seuil et par la p-valeur (pnorm), figure des risques, β, permutation (fabricant), deux
   conclusions, deux solutions (seuil milieu, n plus grand), test HS-HC. S5a, partie 8 ; page de cours, section 7.
   ===================================================================== */
const PIZZA = `<circle r="96" fill="#f4c26b" stroke="#b45309" stroke-width="5"/><circle r="80" fill="#e0533d"/>`
  + [[-30, -36], [24, -44], [44, 6], [-46, 14], [0, 38], [8, -6], [-14, 60], [52, 44]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#fff6d5"/>`).join('')
  + [[-8, -52], [-40, -10], [30, 26], [-22, 34], [56, -22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#1b2440"/>`).join('');
function mission6(k = 1) {
  let h = `<g transform="translate(170 190)">${PIZZA}</g>` + boite(60, 310, 220, [['étiquette : 1,52 g / 100 g', ENCRE]], { t: 14 });
  if (k > 0.3) h += D.bulle(470, 120, '3APA : plutôt 1,80 g !', { couleur: BLEU, taille: 17 });
  if (k > 0.6) h += `<g transform="translate(700 190)"><path d="M-14 -60h28v40l34 70a10 10 0 0 1 -9 14h-78a10 10 0 0 1 -9 -14l34 -70z" fill="#e9f0ff" stroke="${ENCRE}" stroke-width="3" stroke-linejoin="round"/><path d="M-36 28h72l12 24h-96z" fill="#bfd3ff"/></g>`
    + tx(700, 300, 'laboratoire : n = 25 pizzas', { t: 15 }) + tx(700, 322, 'X ~ N(m, σ²), σ = 0,50 connu', { t: 14, g: 500, c: GRIS });
  if (k > 0.9) h += boite(590, 336, 220, [['moyenne mesurée : 1,67', '#b45309']], { t: 15 });
  return h;
}
/* drapeaux des deux valeurs sur l'axe des moyennes ; rev : rôles H0 / H1 de 3APA */
function drapeaux(rev) {
  const dr = (v, k, t, c) => { const x = RS.X(v), b = RS.base; return `<g data-k="${k}"><path d="M${x} ${b}V${b - 168}" stroke="${c}" stroke-width="3"/><path class="cadre" d="M${x} ${b - 168}h128l-12 15 12 15h-128z" fill="${c}" stroke="${c}" stroke-width="1"/>${tx(x + 58, b - 147, t, { t: 14, c: '#fff', g: 800 })}</g>`; };
  return RS.svg + dr(1.52, 'f152', rev ? 'H₁ : m = 1,52' : 'fabricant : 1,52', rev ? BLEU : '#7c89a8') + dr(1.8, 'f180', rev ? 'H₀ : m = 1,80' : '3APA : 1,80', rev ? VERT : '#7c89a8') + pointObs('moyenne 1,67');
}
/* bandes de décision pour 3APA (data-k W et garde) */
function bandes3APA() {
  const xs = RS.X(1.635515);
  return `<g data-k="W"><rect class="cadre" x="${RS.X(RS.de)}" y="24" width="${xs - RS.X(RS.de)}" height="${RS.base - 24}" fill="${BLEU}" opacity=".08"/>${tx((RS.X(RS.de) + xs) / 2, 42, 'région critique : on choisit H₁', { t: 14, c: BLEU })}</g>`
    + `<g data-k="garde"><rect class="cadre" x="${xs}" y="24" width="${RS.X(RS.a) - xs}" height="${RS.base - 24}" fill="${VERT}" opacity=".07"/>${tx((xs + RS.X(RS.a)) / 2 + 70, 42, 'on conserve H₀', { t: 14, c: VERT })}</g>`;
}
const legende = lignes => boite(660, 90, 210, lignes, { t: 14 });
/* les deux tests côte à côte : 3APA rejette 1,80 sous 1,636 ; le fabricant rejette 1,52 au-dessus de 1,684 */
function deuxTests() {
  const a = RS.X(1.635515), b = RS.X(1.684485);
  return `<rect x="${RS.X(RS.de)}" y="40" width="${a - RS.X(RS.de)}" height="${RS.base - 40}" fill="${BLEU}" opacity=".08"/><rect x="${a}" y="40" width="${b - a}" height="${RS.base - 40}" fill="#ffd84d" opacity=".35"/>`
    + `<rect x="${b}" y="40" width="${RS.X(RS.a) - b}" height="${RS.base - 40}" fill="${VERT}" opacity=".08"/>`
    + sel({ n0: 'm = 1,80 (3APA)', n1: 'm = 1,52 (fabricant)' })
    + RS.marque(1.635515, { label: '1,636', haut: 196, dx: -26, pointille: false }) + RS.marque(1.684485, { label: '1,684', haut: 196, dx: 26, pointille: false })
    + tx(RS.X(1.27), 110, 'm̂ ≤ 1,636 :', { t: 14, c: BLEU }) + tx(RS.X(1.27), 128, '3APA rejette 1,80', { t: 14, c: BLEU })
    + tx(RS.X(2.03), 110, 'm̂ ≥ 1,684 :', { t: 14, c: VERT }) + tx(RS.X(2.03), 128, 'le fabricant rejette 1,52', { t: 14, c: VERT })
    + pointObs('') + tx(RS.X(1.66) - 120, RS.base + 54, 'entre les deux seuils : chacun conserve son H₀', { t: 14, c: '#b45309' });
}
/* n = 25 … 35 : β de 3APA (valeurs R) */
const BETA_N = { 25: '0,124', 26: '0,113', 27: '0,103', 28: '0,094', 29: '0,085', 30: '0,077', 31: '0,070', 32: '0,064', 33: '0,058', 34: '0,053', 35: '0,048' };
const selN = n => { const sd = 0.5 / Math.sqrt(n); return sel({ sd, s: 1.8 + APD.loi.qnorm(0.05) * sd, zones: ['alpha', 'beta'], ls: 'seuil' }) + legende([[`n = ${n}`], [`β = ${BETA_N[n]}`, n === 35 ? VERT : ROUGE], ['α = 0,05', ROUGE]]); };
/* H1 composite : m > 1,52, une infinité de lois */
function hsHC() {
  let h = sel({ m0: 1.52, s: 1.684485, cote: 'd', zones: ['alpha'], un: true, n0: 'H₀ : m = 1,52', ls: 's = 1,684' });
  [1.6, 1.7, 1.8, 1.9, 2.0].forEach(m => { h += RS.courbe(x => APD.loi.dnorm(x, m, 0.1), { couleur: BLEU, ep: 2, pointille: true }); });
  return h + boite(40, 60, 200, [['H₁ : m &gt; 1,52', BLEU], ['une infinité de lois', GRIS], ['α = 0,05 connu', ROUGE]], { t: 14 });
}

function dossier6(r) {
  let d = H.champ('Teneur X', 'N(m, σ²), σ = 0,50 connu') + H.champ('Échantillon', 'n = 25, m̂ = 1,67');
  let a = '';
  if (vu(r, 1)) a += H.champ('H₀ / H₁', 'm = 1,80 / m = 1,52', neuf(r, 1));
  if (vu(r, 2)) a += H.champ('Type', 'HS-HS', neuf(r, 2));
  if (vu(r, 3)) a += H.champ('Loi de m̂', 'N(m ; 0,1²)', neuf(r, 3));
  if (vu(r, 5)) a += H.champ('Seuil s₂(0,05)', '1,636 (H₁ si m̂ ≤ 1,636)', neuf(r, 5));
  if (vu(r, 6)) a += H.champ('Décision', 'H₀ conservée', neuf(r, 6));
  if (vu(r, 7)) a += H.champ('p-valeur', '0,0968 &gt; 0,05', neuf(r, 7));
  if (vu(r, 9)) a += H.champ('β', '0,124 &gt; α', neuf(r, 9));
  let f = '';
  if (vu(r, 10)) f += H.champ('H₀* / H₁*', 'm = 1,52 / m = 1,80', neuf(r, 10)) + H.champ('Seuil, p-valeur', '1,684 ; 0,067 : H₀* conservée', neuf(r, 10)) + H.champ('β*', '0,124', neuf(r, 10));
  let s = '';
  if (vu(r, 12)) s += H.champ('Seuil milieu', '(m₀ + m₁) / 2 = 1,66 ; risques 0,081', neuf(r, 12));
  if (vu(r, 13)) s += H.champ('Plus de pizzas', 'n = 35 : β = 0,048', neuf(r, 13));
  return H.env('data', 'Les données', 'le laboratoire', d) + (a ? H.env('paquet', 'Le test de 3APA', 'H₀ : 1,80', a) : H.vide('Le test de 3APA s\'ajoutera ici.'))
    + (f ? H.env('segment', 'Le test du fabricant', 'H₀* : 1,52', f) : '') + (s ? H.env('trame', 'Les solutions', 'risques égaux', s) : '');
}

JEU.niveau('m3-n6', {
  titre: 'L\'excès de sel',
  panneauTitre: 'Le dossier',
  description: 'Les deux courbes normales de la moyenne de sel, sous H0 et sous H1, avec le seuil et les risques alpha, beta et la puissance',
  astuce: 'Courbe verte : la loi de m̂ si H₀ est vraie ; bleue : si H₁ est vraie. Point jaune : la moyenne mesurée. Flèches ← → pour avancer ou reculer.',
  panneau: dossier6,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `L'OMS recommande au plus 5 g de sel par jour. L'emballage d'une nouvelle pizza annonce <b>1,52 g de sel pour 100 g</b>. L'association <b>3APA</b> (amateurs de pizza authentique) soupçonne une sous-estimation : pour elle, la teneur est plutôt de <b>1,80 g</b>.
        <p>Un laboratoire mesure n pizzas prises au hasard. On note X la teneur d'une pizza et on admet X ~ N(m, σ²), avec <b>σ = 0,50</b> connu. Résultat sur <b>n = 25</b> pizzas : une moyenne de <b>1,67 g</b>.</p>
        <p>Ta mission : mener le test complet avec R (seuil, p-valeur, β), puis comprendre pourquoi 3APA et le fabricant tirent deux conclusions opposées des mêmes mesures.</p>`,
      async scene(S, r) {
        const g = S.dessine(`<g>${mission6(r.anim ? 0 : 1)}</g>`);
        if (r.anim) await S.tween(1800, (k, u) => { g.innerHTML = mission6(u); });
      } },

    { titre: 'Les hypothèses de 3APA', source: 'S5a · partie 8',
      texte: 'Tu es membre de 3APA. Pose H₀ et H₁.',
      lecon: '<p>Rappel du niveau 4 : H₀ est protégée ; on y met par exemple une hypothèse à laquelle on <b>tient particulièrement</b>. 3APA affirme 1,80 : elle en fait son hypothèse de référence (aussi appelée hypothèse de travail), et la valeur du fabricant devient l\'alternative.</p>',
      q: { p: 'Pour 3APA, quelle est l\'hypothèse nulle H₀ ? (tu peux cliquer sur un drapeau)', o: [
        ['m = m₀ = 1,80', true, '3APA tient à sa valeur : elle la protège en la mettant en H₀. H₁ : m = m₁ = 1,52.', 'f180'],
        ['m = 1,52', false, '1,52 est la valeur du fabricant. Pour 3APA, c\'est l\'alternative : elle ne l\'adoptera que si les mesures y poussent nettement.', 'f152'],
        ['m = 1,67', false, '1,67 est la moyenne observée sur 25 pizzas, pas une hypothèse : les hypothèses portent sur la vraie moyenne m.']] },
      async scene(S, r) {
        const g = S.dessine(`<g>${drapeaux(r.repondu)}</g>`);
        if (r.repondu && r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Un test HS-HS', source: 'S5a · partie 8',
      texte: 'De quel type est ce test ?',
      lecon: '<p>Rappel du niveau 4 : une hypothèse <b>simple</b> fixe complètement la loi. Ici, σ = 0,50 est <b>connu</b> :</p>' + APD.f('H₀ : X ~ N(1,80 ; 0,50²)') + APD.f('H₁ : X ~ N(1,52 ; 0,50²)'),
      q: { p: 'Pourquoi le test de 3APA est-il HS-HS ?', colonne: true, o: [
        ['σ est connu : chaque hypothèse fixe m et σ, donc toute la loi', true, 'Les deux paramètres de la loi normale sont connus sous H₀ comme sous H₁ : deux hypothèses simples.'],
        ['Parce que les deux hypothèses ont un signe =', false, 'Le signe = ne suffit pas : si σ était inconnu, m = 1,80 serait composite (niveau 4).'],
        ['Parce que H₁ est à gauche de H₀', false, 'La position de H₁ donne la forme de la règle, pas le type des hypothèses.']] },
      scene(S) { S.dessine(`<g>${drapeaux(true)}${boite(60, 24, 250, [['H₁ : X ~ N(1,52 ; 0,50²)', BLEU]], { t: 14 })}${boite(590, 24, 260, [['H₀ : X ~ N(1,80 ; 0,50²)', VERT]], { t: 14 })}</g>`); } },

    { titre: 'La loi de la moyenne', source: 'S5a · partie 8',
      texte: 'La statistique décisionnelle est la moyenne des 25 mesures, notée m̂.',
      lecon: '<p>Prérequis : la moyenne de n variables normales indépendantes N(m, σ²) suit encore une loi normale, de même moyenne m, mais de variance σ² / n, donc d\'écart-type <b>σ / √n</b> :</p>'
        + APD.f(`m̂ ~ N(m, ${APD.frac('σ²', 'n')})`) + '<p>La moyenne fluctue beaucoup moins qu\'une mesure seule.</p>',
      q: { p: 'Avec σ = 0,50 et n = 25, que vaut l\'écart-type de m̂, σ / √n ?', saisie: {
        verifier: APD.nombre(0.1, 0.0001, '√25 = 5, puis 0,50 / 5.'), aide: 'un nombre', essai: '0,1',
        ex: '0,50 / √25 = 0,50 / 5 = 0,1. Sous H₀, m̂ ~ N(1,80 ; 0,1²) ; sous H₁, m̂ ~ N(1,52 ; 0,1²) : les deux courbes de la scène se resserrent.' } },
      anim: true,
      async scene(S, r) {
        const dessin = sd => sel({ sd, n0: sd > 0.3 ? 'H₀' : 'H₀ : m = 1,80', n1: sd > 0.3 ? 'H₁' : 'H₁ : m = 1,52' })
          + legende(sd > 0.3 ? [['une mesure X'], ['écart-type 0,5']] : [['moyenne de 25 mesures'], ['écart-type 0,1', BLEU]]);
        if (!r.repondu) { S.dessine(`<g>${dessin(0.5)}</g>`); return; }
        const g = S.dessine(`<g>${dessin(r.anim ? 0.5 : 0.1)}</g>`);
        if (r.anim) await S.tween(1400, k => { g.innerHTML = dessin(0.5 - 0.4 * k); });
      } },

    { titre: 'La région critique et u_α', source: 'S5a · partie 8',
      texte: 'H₁ (1,52) est à <b>gauche</b> de H₀ (1,80) : ce sont les petites moyennes qui font choisir H₁.',
      lecon: '<p>La règle du cours : choisir H₁ si m̂ est sous le seuil</p>' + APD.f(`s₂(α) = m₀ + u<sub>α</sub> ${APD.frac('σ', APD.rac('n'))}`)
        + '<p>u<sub>α</sub> est le <b>quantile d\'ordre α</b> de la loi normale centrée réduite N(0, 1) : la valeur qui laisse α à sa gauche (<code>qnorm</code>, monde 1). Pour les α usuels, il est <b>négatif</b>, donc le seuil est bien à gauche de m₀.</p>'
        + APD.r('qnorm(c(0.10, 0.05, 0.01))', '[1] -1.281552 -1.644854 -2.326348'),
      q: { p: 'Lis la sortie : que vaut u<sub>0,05</sub> ?', o: [
        ['−1,644854', true, 'Deuxième valeur du vecteur, celle de 0.05. Elle est négative : 5 % de la loi N(0, 1) se trouve sous −1,645.'],
        ['−1,281552', false, 'C\'est u<sub>0,10</sub>, le premier élément : c(0.10, 0.05, 0.01) donne trois quantiles, dans cet ordre.'],
        ['−2,326348', false, 'C\'est u<sub>0,01</sub>, le troisième élément. Pour 0,05, c\'est celui du milieu.']] },
      anim: true,
      async scene(S, r) {
        const cfg = { x: 30, y: 30, w: 440, titre: 'Console R', lignes: ['> qnorm(c(0.10, 0.05, 0.01))', '[1] -1.281552 -1.644854 -2.326348'] };
        await APD.taper(S, cfg, r.repondu && r.anim);
        const R = APD.repere({ x: 500, y: 150, w: 370, h: 150, de: -3.5, a: 3.5, ymax: 0.42, grad: [[-1.645, '−1,645'], [0, '0']], titre: 'N(0, 1)' }), f = v => APD.loi.dnorm(v);
        S.dessine(`<g>${R.svg}${R.aire(f, -3.5, -1.645, { couleur: ROUGE, opacite: 0.7 })}${R.courbe(f, { couleur: ENCRE })}${R.texte(-2.6, 0.12, '5 %', `font-size="15" font-weight="800" fill="${ROUGE}"`)}</g>`);
        if (r.repondu) S.dessine(surligne(cfg, 1, JAUNE));
      } },

    { titre: 'Le seuil en R', source: 'S5a · partie 8',
      texte: 'Passe de la formule au code, avec m₀ = 1,80, σ = 0,5, n = 25 et α = 0,05.',
      lecon: '<p>Dans R, <code>qnorm(0.05)</code> donne u<sub>0,05</sub> et <code>sqrt(25)</code> donne √25.</p>' + APD.f(`s₂(0,05) = 1,80 + u<sub>0,05</sub> × ${APD.frac('0,5', APD.rac('25'))}`),
      q: { p: 'Écris le calcul R du seuil s₂(0,05).', saisie: {
        verifier: verifExpr(1.635515, 'qnorm', 'm0 + qnorm(0.05) * sigma / sqrt(n), avec les nombres de l\'énoncé.'), aide: '1.8 + …', essai: '1.8 + qnorm(0.05) * .5 / sqrt(25)',
        ex: 'R répond [1] 1.635515 : on choisit H₁ si m̂ ≤ 1,636. Le notebook l\'écrit 1.8+qnorm(0.05)*.5/sqrt(25).' } },
      anim: true,
      async scene(S, r) {
        const g = S.dessine(`<g>${sel(r.repondu ? { s: 1.635515, ls: 's₂ = 1,636' } : {})}${r.repondu ? boite(622, 6, 272, [['1.8 + qnorm(0.05) * .5 / sqrt(25)'], ['[1] 1.635515', BLEU]], { t: 13, mono: true }) : ''}</g>`);
        if (r.repondu && r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Décider avec le seuil', source: 'S5a · partie 8',
      texte: 'Le laboratoire a trouvé m̂ = 1,67 : le point jaune.',
      lecon: '<p>La région critique de 3APA est m̂ ≤ 1,636, à gauche du trait. On regarde où tombe la valeur observée.</p>',
      q: { p: 'Que décide 3APA au risque 5 % ? (tu peux cliquer sur une zone)', colonne: true, o: [
        ['Conserver H₀ : 1,67 &gt; 1,636, hors de la région critique', true, 'Décision D̄₁ : 3APA conserve m = 1,80. Comme on conserve H₀, le risque à évaluer est β.', 'garde'],
        ['Rejeter H₀ : 1,67 est plus petit que 1,80', false, 'Être sous 1,80 ne suffit pas : il faut passer sous le seuil 1,636. Une moyenne de 1,67 reste compatible avec H₀ au risque 5 %.', 'W'],
        ['On ne peut pas décider sans la p-valeur', false, 'Le seuil suffit pour décider ; la p-valeur est une autre façon d\'arriver à la même décision (étape suivante).']] },
      scene(S) { S.dessine(`<g>${bandes3APA()}${sel({ s: 1.635515, ls: 's₂ = 1,636', obs: true })}</g>`); } },

    { titre: 'Décider avec la p-valeur', source: 'S5a · partie 8',
      texte: 'Deuxième façon de décider. H₁ est à gauche : la p-valeur est l\'aire <b>à gauche</b> de 1,67, sous H₀.',
      lecon: APD.f('p-valeur = P(m̂ ≤ 1,67 | H₀)') + '<p>On <b>centre et on réduit</b> : sous H₀, Z = (m̂ − m₀) / (σ / √n) suit N(0, 1), dont la fonction de répartition est <code>pnorm</code>.</p>'
        + APD.f(`p-valeur = P(Z ≤ ${APD.frac('1,67 − 1,80', '0,5 / √25')}) = P(Z ≤ −1,3)`) + APD.r('pnorm((1.67 - 1.80) / .5 * sqrt(25))', '[1] 0.09680048'),
      q: { p: 'p-valeur = 0,0968 au risque α = 5 %. Que décide 3APA ?', colonne: true, o: [
        ['On conserve H₀, comme avec le seuil', true, '0,0968 n\'est pas inférieure à 0,05 : le test n\'est pas significatif. Les deux méthodes donnent la même décision D̄₁ : m = 1,80, avec un risque β à évaluer.'],
        ['On rejette H₀ : la p-valeur est petite', false, 'Il faudrait p-valeur &lt; 0,05. 0,0968 est plus grande.'],
        ['On conserve H₀, mais le seuil disait de la rejeter', false, 'Le seuil disait aussi de conserver H₀ : 1,67 &gt; 1,636. Seuil et p-valeur donnent la même décision.']] },
      anim: true,
      async scene(S, r) {
        const cfg = { x: 20, y: 14, w: 400, titre: 'Console R', lignes: ['> pnorm((1.67 - 1.80) / .5 * sqrt(25))', '[1] 0.09680048'] };
        S.dessine(`<g>${sel({ pv: true, obs: true, un: true })}${tx(RS.X(1.5), RS.base - 30, 'p-valeur', { t: 14, c: '#b45309' })}</g>`);
        await APD.taper(S, cfg, r.repondu && r.anim);
        if (r.repondu) S.dessine(APD.tampon(720, 190, 'H₀ CONSERVÉE', VERT));
      } },

    { titre: 'La figure des risques', source: 'S5a · partie 8',
      texte: 'Le notebook dessine les trois probabilités de la règle sur les deux courbes, avec le seuil s₂ = 1,636.',
      lecon: '<ul><li><b>α</b> : sous la courbe de H₀ (verte), dans la région critique, à gauche du seuil ;</li><li><b>β</b> : sous la courbe de H₁ (bleue), hors de la région critique, à droite du seuil ;</li>'
        + '<li><b>1 − β</b> : sous la courbe de H₁, dans la région critique.</li></ul>',
      q: { p: 'Quelle zone représente β ? (clique sur la scène)', colonne: true, o: [
        ['Sous la courbe bleue, à droite du seuil', true, 'H₁ vraie (courbe de 1,52), mais m̂ au-dessus de 1,636 : on conserve H₀ à tort.', 'beta'],
        ['Sous la courbe verte, à gauche du seuil', false, 'C\'est α : H₀ vraie (courbe de 1,80) et m̂ tombe dans la région critique.', 'alpha'],
        ['Sous la courbe bleue, à gauche du seuil', false, 'C\'est la puissance 1 − β : H₁ vraie, m̂ tombe dans la région critique, on la détecte.', 'puiss']] },
      scene(S, r) {
        S.dessine(`<g>${sel({ s: 1.635515, zones: ['alpha', 'beta', 'puiss'], ls: 's₂(α)', obs: true })}${r.repondu ? legende([['α = 0,05', ROUGE], ['β = 0,124', '#c2410c'], ['1 − β = 0,876', BLEU]]) : ''}</g>`);
      } },

    { titre: 'Calculer β', source: 'S5a · partie 8',
      texte: 'On a conservé H₀ : l\'erreur possible est de seconde espèce. Que vaut β ?',
      lecon: '<p>Idée : se placer sous H₁ et demander la probabilité de tomber quand même au-dessus du seuil.</p>' + APD.f('β = P<sub>H₁</sub>[ m̂ &gt; m₀ + u<sub>α</sub> σ / √n ]')
        + '<p>Sous H₁, Z₁ = √n (m̂ − m₁) / σ suit N(0, 1), de fonction de répartition F<sub>Z₁</sub>. On retranche m₁ et on divise par σ / √n des deux côtés :</p>'
        + APD.f('β = 1 − F<sub>Z₁</sub>( √n (m₀ − m₁) / σ + u<sub>α</sub> )') + APD.f('β = 1 − F<sub>Z₁</sub>( 5 × 0,28 / 0,5 − 1,645 ) = 1 − F<sub>Z₁</sub>(1,155)')
        + APD.r('1 - pnorm((1.80 - 1.52) / .5 * sqrt(25) + qnorm(.05))', '[1] 0.1240152'),
      q: { p: 'Dans ce calcul, la région critique (le seuil 1,636) a été calculée sous…', colonne: true, o: [
        ['H₀ ; seule la loi utilisée pour la probabilité passe sous H₁', true, 'Le seuil vient de α et de H₀. Pour β, on garde ce seuil et on calcule la probabilité avec la loi de m̂ sous H₁. Résultat : β = 0,124, plus grand que α = 0,05.'],
        ['H₁, puisqu\'on calcule β', false, 'Changer de seuil changerait la règle. β mesure ce que fait la règle déjà fixée quand H₁ est vraie.'],
        ['Les deux à la fois', false, 'Le seuil est fixé une seule fois, sous H₀, avec α. Seule la loi de calcul change.']] },
      scene(S, r) { S.dessine(`<g>${sel({ s: 1.635515, zones: ['beta'], ls: 's₂ = 1,636 (fixé sous H₀)', obs: true })}${legende([['β = 0,124', '#c2410c']].concat(r.repondu ? [['&gt; α = 0,05', ROUGE]] : []))}</g>`); } },

    { titre: 'Le point de vue du fabricant', source: 'S5a · partie 8',
      texte: 'Le fabricant refait toute la démarche en <b>permutant</b> les hypothèses (on note * ce qui le concerne).',
      lecon: APD.f('H₀* : m = 1,52   contre   H₁* : m = 1,80')
        + '<p>H₁* est maintenant à <b>droite</b> : on la choisit si m̂ ≥ s₂*(α) = m₀* + u<sub>1−α</sub> σ / √n, et la p-valeur est l\'aire <b>à droite</b> de 1,67, sous H₀*.</p>'
        + APD.r(['1.52 + qnorm(0.95) * .5 / sqrt(25)                  # seuil', 'pnorm((1.52 - 1.80) / .5 * sqrt(25) + qnorm(1 - .05))  # beta*'], ['[1] 1.684485', '[1] 0.1240152']),
      q: { p: 'Écris le calcul R de la p-valeur du fabricant, P(m̂ ≥ 1,67 | m = 1,52).', saisie: {
        verifier: verifExpr(0.0668072, 'pnorm', 'Aire à droite : 1 − pnorm(…) appliqué à la valeur centrée réduite (1.67 − 1.52) / (0.5 / sqrt(25)).'),
        aide: '1 - pnorm(…)', essai: '1 - pnorm((1.67 - 1.52) / .5 * sqrt(25))',
        ex: 'R répond [1] 0.0668072 : 0,067 &gt; 0,05, et 1,67 &lt; 1,684. Le fabricant conserve m = 1,52. Et β* = β = 0,124 : la situation est symétrique, car u<sub>1−α</sub> = −u<sub>α</sub>.' } },
      anim: true,
      async scene(S, r) {
        const g = S.dessine(`<g>${sel({ m0: 1.52, m1: 1.8, s: 1.684485, cote: 'd', zones: r.repondu ? ['beta'] : ['alpha', 'beta'], pv: r.repondu, obs: true, n0: 'H₀* : m = 1,52', n1: 'H₁* : m = 1,80', ls: 's₂* = 1,684' })}`
          + `${legende([['α = 0,05', ROUGE], ['β* = 0,124', '#c2410c']].concat(r.repondu ? [['p-valeur = 0,067', '#b45309']] : []))}</g>`);
        if (r.repondu && r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Mêmes données, deux conclusions', source: 'S5a · partie 8',
      texte: 'Mets les deux tests côte à côte.',
      lecon: '<p>3APA rejette 1,80 si m̂ ≤ 1,636 ; le fabricant rejette 1,52 si m̂ ≥ 1,684. Entre les deux seuils, <b>chacun conserve sa propre H₀</b>, et la moyenne 1,67 tombe justement dans cette zone.</p>'
        + '<p>Avec les mêmes mesures, 3APA conclut « 1,80 » et le fabricant « 1,52 ». Chacun a intérêt à mettre sa valeur en H₀, puisque c\'est H₀ qui est protégée.</p>',
      q: { p: 'Si tu défends 3APA, quel jeu d\'hypothèses as-tu intérêt à promouvoir ?', colonne: true, o: [
        ['H₀ : m = 1,80 contre H₁ : m = 1,52', true, 'Ta valeur est en H₀, donc protégée : avec 1,67, tu conclus « 1,80 ». Le fabricant, lui, préfère l\'inverse.'],
        ['H₀ : m = 1,52 contre H₁ : m = 1,80', false, 'Avec ce jeu, 1,67 &lt; 1,684 : on conserve 1,52, la valeur du fabricant. C\'est lui qui a intérêt à ce choix.'],
        ['Peu importe, la conclusion est la même', false, 'Justement non : avec les mêmes données, 3APA conclut 1,80 et le fabricant 1,52. Le choix de H₀ pèse sur la décision.']] },
      scene(S) { S.dessine(`<g>${deuxTests()}</g>`); } },

    { titre: 'Solution 1 : le seuil du milieu', source: 'S5a · partie 8',
      texte: 'Pour que le choix des hypothèses ne pèse plus, il faut rendre les deux risques <b>égaux</b>.',
      lecon: '<p>Première solution : prendre comme seuil unique la moyenne des deux seuils. Comme u<sub>1−α</sub> = −u<sub>α</sub>, les termes en u s\'annulent, et il reste le milieu des deux valeurs confrontées :</p>'
        + APD.f(`${APD.frac('s₂(α) + s₂*(α)', '2')} = ${APD.frac('m₀ + m₁', '2')}`) + '<p>Les deux risques valent alors 0,081 chacun.</p>'
        + '<p><b>Remarque sur le notebook</b> : il écrit ce résultat (m₀ − m₁) / 2. C\'est une coquille : avec ses propres définitions des deux seuils, la somme donne bien (m₀ + m₁) / 2 (vérifié avec R).</p>',
      q: { p: 'Que vaut ce seuil unique pour 1,80 et 1,52 ?', saisie: {
        verifier: APD.nombre(1.66, 0.0001, '(m₀ + m₁) / 2 : additionne 1,80 et 1,52, puis divise par 2.'), aide: 'un nombre', essai: '1,66',
        ex: '(1,80 + 1,52) / 2 = 1,66. La moyenne observée 1,67 est au-dessus : elle fait pencher vers 1,80. Avec la formule du notebook, (1,80 − 1,52) / 2 = 0,14 : un seuil absurde, c\'est bien une coquille.' } },
      scene(S, r) {
        S.dessine(`<g>${sel({ s: 1.66, zones: ['alpha', 'beta'], ls: r.repondu ? 'seuil 1,66' : 'seuil = ?', obs: true })}${r.repondu ? legende([['α = 0,081', ROUGE], ['β = 0,081', '#c2410c']]) : ''}</g>`);
      } },

    { titre: 'Solution 2 : plus de pizzas', source: 'S5a · partie 8',
      texte: 'Deuxième solution : garder α = 5 % et augmenter n jusqu\'à ce que β passe, lui aussi, sous 5 %.',
      lecon: '<p>Quand n augmente, σ / √n diminue : les deux courbes s\'affinent et se séparent, et β baisse (propriété 3 du niveau 3). On cherche la <b>première</b> taille n pour laquelle β &lt; 5 % ; les deux risques sont alors du même ordre.</p>'
        + APD.r(['1 - pnorm((1.80 - 1.52) / .5 * sqrt(34) + qnorm(.05))', '1 - pnorm((1.80 - 1.52) / .5 * sqrt(35) + qnorm(.05))'], ['[1] 0.05256466', '[1] 0.04764287']),
      q: { p: 'À partir de quelle taille d\'échantillon β passe-t-il sous 5 % ?', o: [
        ['n = 35', true, 'Pour n = 34, β = 0,0526 ; pour n = 35, β = 0,0476 &lt; 0,05. Les deux risques sont alors proches : α = 0,05, β = 0,048.'],
        ['n = 34', false, 'Pour n = 34, R donne β = 0,0526 : encore au-dessus de 5 %.'],
        ['n = 25 suffit', false, 'Avec n = 25, β = 0,124 : plus du double de α.']] },
      anim: true,
      async scene(S, r) {
        if (!r.repondu) { S.dessine(`<g>${selN(25)}</g>`); return; }
        const g = S.dessine(`<g>${selN(r.anim ? 25 : 35)}</g>`);
        if (!r.anim) return;
        for (let n = 26; n <= 35; n++) { await S.pause(420); g.innerHTML = selN(n); }
      } },

    { titre: 'Si 3APA disait seulement « plus salé »', source: 'S5a · partie 8',
      texte: 'Dernière question du notebook : et si 3APA n\'avançait pas de valeur précise ?',
      lecon: '<p>Si 3APA affirme seulement que la teneur est <b>supérieure</b> à celle de l\'étiquette, on fait un test HS-HC unilatéral (niveau 4) :</p>' + APD.f('H₀ : m = 1,52   contre   H₁ : m &gt; 1,52')
        + '<p>H₁ est composite : elle ne fixe pas m. Si le test est <b>significatif</b>, la décision en faveur de 3APA est associée à un risque de première espèce <b>connu, égal à α</b>.</p>',
      q: { p: 'Dans ce test HS-HC, si l\'on rejette H₀, quel risque d\'erreur est connu ?', colonne: true, o: [
        ['Le risque de première espèce, égal à α', true, 'Rejeter H₀ à tort a la probabilité α, fixée à l\'avance : la conclusion « plus salé » est garantie à ce risque près.'],
        ['Le risque de seconde espèce β', false, 'β concerne la décision de conserver H₀. Ici on a rejeté H₀ : l\'erreur possible est de première espèce, de risque α.'],
        ['Aucun, puisque H₁ est composite', false, 'C\'est H₀ qui sert à calculer α, et H₀ : m = 1,52 est simple : α est connu.']] },
      scene(S) { S.dessine(`<g>${hsHC()}</g>`); } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu as mené un test complet, du choix des hypothèses au risque β, et tu sais pourquoi le choix de H₀ compte.'
        + H.cle('pour une moyenne gaussienne de σ connu : m̂ ~ N(m, σ²/n). Si H₁ est à gauche, on choisit H₁ si m̂ ≤ m₀ + u<sub>α</sub> σ/√n (<code>qnorm(α)</code>) ; '
          + 'p-valeur : <code>pnorm((m̂ − m₀) / σ * sqrt(n))</code>. Seuil et p-valeur donnent la même décision. β se calcule sous H₁ avec le seuil fixé sous H₀ (ici 0,124). '
          + 'Permuter les hypothèses peut renverser la conclusion, car H₀ est protégée ; pour que ce choix ne pèse plus : seuil au milieu, (m₀ + m₁)/2, ou n plus grand. '
          + 'Sans valeur précise pour H₁ : test HS-HC, de risque connu α si l\'on rejette H₀.'),
      scene(S) { S.dessine(`<g>${sel({ s: 1.635515, zones: ['alpha', 'beta', 'puiss'], ls: 's₂(α)', obs: true })}${legende([['α = 0,05', ROUGE], ['β = 0,124', '#c2410c'], ['1 − β = 0,876', BLEU]])}</g>`); } }
  ]
});
})();
