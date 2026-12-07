/* Mission Optimum : outils communs à tous les mondes de la matière (chargé après matiere.js, avant mondes/*.js).
 * Le moteur commun reste /plateforme/jeu/moteur.js (JEU.D, JEU.H, S) ; ce fichier ajoute ce qui sert à l'optimisation.
 * Tout nombre affiché au joueur vient des diapos du prof (vérifié en Python avant publication) ; les calculs d'ici
 * servent à DESSINER.
 *
 *  Nombres :
 *    NUM.n(2.5) → '2,5' ; NUM.n(-3) → '−3' ; NUM.n(5200000) → '5 200 000' ; NUM.n(1/3, 3) → '0,333'.
 *    NUM.lireNombre('5/2' | '2,5' | '−3' | '1e-3' | '25 %') → nombre (NaN sinon).
 *    Saisie : q: { saisie: { verifier: NUM.nombre(2200, 0, 'indice'), essai: '2200', aide: 'un nombre' } }.
 *    Saisie de plusieurs nombres : NUM.nombres([300, 200], 0, 'indice') accepte « 300 ; 200 », « (300, 200) », « 300 200 ».
 *
 *  Plan 2D (repère en coordonnées du problème, chaînes SVG) :
 *    const P = NUM.plan({ x: 60, y: 30, w: 420, h: 330, xmin: 0, xmax: 450, ymin: 0, ymax: 450,
 *                         gradX: [0, 100, 200, 300, 400], gradY: [...], titreX: 'x<A>', titreY: 'x<B>' });
 *    P.svg : grille, axes, graduations, titres (dans un titre, « x<A> » s'écrit x avec l'indice A).
 *    P.X(v), P.Y(v) : coordonnées écran ; P.dans(x, y) : le point est-il dans la fenêtre ?
 *    P.droite(a, b, c, o)    : la droite a·x + b·y = c, coupée à la fenêtre ; o = { couleur, ep, pointille, label, lpos (0..1), k }.
 *    P.droiteD(a, b, c)      : son attribut d (pour l'animer avec S.tween).
 *    P.interdit(a, b, c, o)  : hachure rose du côté a·x + b·y > c (le côté interdit de la contrainte a·x + b·y ≤ c).
 *    P.region(cs)            : sommets du polygone { a·x + b·y ≤ c pour [a, b, c] de cs } ∩ fenêtre.
 *    P.corde(pts, a, b, c)   : le morceau de la droite a·x + b·y = c dans le polygone convexe pts ([[x, y], [x, y]] ou null).
 *    P.poly(pts, o)          : polygone (o = { fond, opacite, couleur, ep, k }).
 *    P.point(x, y, o)        : point (o = { r, couleur, fond, label, dx, dy, k, taille }).
 *    P.courbe(f, o)          : graphe de y = f(x) (o = { de, a, couleur, ep, pointille }), coupé hors fenêtre.
 *    P.seg(x1, y1, x2, y2, o), P.fleche(x1, y1, x2, y2, o) : en coordonnées du problème.
 *    P.texte(x, y, t, att)  : texte placé en coordonnées du problème.
 *
 *  Tableaux :
 *    NUM.tableSVG({ x, y, coin: 'base', cols: ['x₁', …, 'b'], lignes: [['x₄', '2', '3', …], …], lc: 54, lh: 30,
 *                   pivot: [i, j], ligne: i, col: j, flash: [[i, j], …], k: (i, j) => clé }) → SVG ;
 *      i et j comptent les lignes et colonnes de valeurs (sans la colonne des noms ni la ligne des en-têtes).
 *      La dernière ligne (« max z ») est séparée par un trait épais si o.zSepare (vrai par défaut).
 *    NUM.tableHTML(cols, lignes, { pivot, ligne, col, coin }) → HTML (panneau, cours).
 *    NUM.dico([['x₄', '5', '−2x₁', '−3x₂', '−x₃'], …], { gras: [[i, j]] }) → HTML d'un dictionnaire aligné.
 *
 *  Formules (HTML) : NUM.f('max z = 4x<sub>A</sub> + 5x<sub>B</sub>') formule centrée ; NUM.frac(n, d) ; NUM.sys([...lignes])
 *    accolade de système ; NUM.py(['c = a * b'], ['sortie']) bloc de code Python.
 *
 *  Dessins : NUM.etiquette(x, y, texte, couleur, o) étiquette arrondie centrée ; NUM.tampon(x, y, texte, couleur) ;
 *    NUM.noeud(x, y, nom, o) ; NUM.arc([x, y], [x, y], o) ; NUM.console({ x, y, w, lignes, titre, vus }) console Python
 *    (lignes « >>> » = code) ; await NUM.taper(S, cfg, anim) : la même, ligne par ligne si anim.
 *  SVG : NUM.ind('x', 'A') → x avec l'indice A (tspan) ; NUM.t(x, y, texte, att) texte qui comprend « x<A> ».
 */
'use strict';
const NUM = (() => {
const { D } = JEU;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------------- Nombres ---------------- */
function n(v, dec = 4) {
  if (!Number.isFinite(v)) return v > 0 ? '+∞' : v < 0 ? '−∞' : '?';
  const r = Math.round(v * 10 ** dec) / 10 ** dec;
  let [e, d] = Math.abs(r).toString().split('.');
  if (e.length > 4) e = e.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (r < 0 ? '−' : '') + e + (d ? ',' + d : '');
}
function lireNombre(v) {
  let s = String(v).trim().replace(/[\s  ]/g, '').replace(/[−–]/g, '-').replace(/,/g, '.');
  const pc = s.endsWith('%'); if (pc) s = s.slice(0, -1);
  const fr = s.match(/^([-+]?\d+(?:\.\d+)?)\/([-+]?\d+(?:\.\d+)?)$/);
  if (fr) return Number(fr[1]) / Number(fr[2]) / (pc ? 100 : 1);
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return NaN;
  return pc ? Number(s) / 100 : Number(s);
}
const nombre = (val, tol = 1e-9, indice = 'Refais le calcul.') => v => {
  const x = lireNombre(v);
  if (Number.isNaN(x)) return 'Écris un nombre, par exemple 2,5 ou 5/2.';
  return Math.abs(x - val) <= tol + 1e-9 * Math.max(1, Math.abs(val)) ? true : indice;
};
const nombres = (vals, tol = 1e-9, indice = 'Refais le calcul.') => v => {
  const s = String(v).replace(/[()[\]{}]/g, ' ').trim();
  /* « 300 ; 200 », « 300, 200 », « 300 200 », ou « 300,200 » (virgule seule) */
  const parts = (s.includes(';') ? s.split(';') : /\s/.test(s) ? s.split(/,\s+|\s+/) : s.split(',')).map(p => p.trim()).filter(Boolean);
  const xs = parts.map(lireNombre);
  if (xs.length !== vals.length || xs.some(Number.isNaN)) return `Écris ${vals.length} nombres séparés par « ; », par exemple ${vals.map(() => '0').join(' ; ')}.`;
  return xs.every((x, i) => Math.abs(x - vals[i]) <= tol + 1e-9) ? true : indice;
};

/* ---------------- Texte SVG avec indices ---------------- */
const ind = (base, sous, taille = '.72em') => `${base}<tspan baseline-shift="sub" font-size="${taille}">${sous}</tspan>`;
/* « x<A> » ou « x<12> » → x avec indice ; le reste est échappé */
const indices = t => esc(t).replace(/&lt;([^&]{1,4})&gt;/g, (_, s) => `<tspan baseline-shift="sub" font-size=".72em">${s}</tspan>`);
const t = (x, y, texte, att = '') => D.txt(x, y, indices(texte), att || 'font-size="14" font-weight="700" fill="#1b2440"');

/* ---------------- Plan 2D ---------------- */
/* coupe le polygone pts par le demi-plan a·x + b·y ≤ c (Sutherland–Hodgman) */
function couper(pts, a, b, c) {
  const out = [], f = p => a * p[0] + b * p[1] - c;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length], fp = f(p), fq = f(q);
    if (fp <= 1e-9) out.push(p);
    if ((fp < -1e-9 && fq > 1e-9) || (fp > 1e-9 && fq < -1e-9)) { const s = fp / (fp - fq); out.push([p[0] + s * (q[0] - p[0]), p[1] + s * (q[1] - p[1])]); }
  }
  return out;
}
function plan(o) {
  const { x = 60, y = 30, w = 400, h = 320, xmin = 0, xmax = 10, ymin = 0, ymax = 10 } = o;
  const X = v => x + (v - xmin) / (xmax - xmin) * w, Y = v => y + h - (v - ymin) / (ymax - ymin) * h;
  const boite = [[xmin, ymin], [xmax, ymin], [xmax, ymax], [xmin, ymax]];
  const dans = (a, b) => a >= xmin - 1e-9 && a <= xmax + 1e-9 && b >= ymin - 1e-9 && b <= ymax + 1e-9;
  const ptsD = pts => pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('') + 'Z';
  /* extrémités de la droite a·x + b·y = c dans la fenêtre (ou null) */
  function bouts(a, b, c) {
    const l = [];
    if (Math.abs(b) > 1e-12) { for (const u of [xmin, xmax]) { const v = (c - a * u) / b; if (v >= ymin - 1e-9 && v <= ymax + 1e-9) l.push([u, v]); } }
    if (Math.abs(a) > 1e-12) { for (const v of [ymin, ymax]) { const u = (c - b * v) / a; if (u >= xmin - 1e-9 && u <= xmax + 1e-9) l.push([u, v]); } }
    const u = []; l.forEach(p => { if (!u.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-7)) u.push(p); });
    return u.length >= 2 ? [u[0], u[u.length - 1]] : null;
  }
  const P = {
    X, Y, dans, x, y, w, h, xmin, xmax, ymin, ymax, bouts,
    droiteD(a, b, c) { const q = bouts(a, b, c); return q ? `M${X(q[0][0]).toFixed(1)} ${Y(q[0][1]).toFixed(1)}L${X(q[1][0]).toFixed(1)} ${Y(q[1][1]).toFixed(1)}` : 'M0 0'; },
    droite(a, b, c, k = {}) {
      const q = bouts(a, b, c); if (!q) return '';
      const coul = k.couleur || '#1b2440';
      let lab = '';
      if (k.label) {
        const s = k.lpos ?? 0.5, lx = X(q[0][0] + s * (q[1][0] - q[0][0])), ly = Y(q[0][1] + s * (q[1][1] - q[0][1]));
        lab = etiquette(lx + (k.dx || 0), ly + (k.dy || 0), k.label, coul, { taille: k.taille || 13 });
      }
      return `<g ${k.k ? `data-k="${k.k}"` : ''}><path d="${P.droiteD(a, b, c)}" stroke="${coul}" stroke-width="${k.ep || 3}" ${k.pointille ? 'stroke-dasharray="8 6"' : ''} stroke-linecap="round" fill="none"/>${lab}</g>`;
    },
    region: cs => cs.reduce((pts, [a, b, c]) => pts.length ? couper(pts, a, b, c) : pts, boite),
    interdit(a, b, c, k = {}) { const pts = couper(boite, -a, -b, -c); return pts.length > 2 ? `<path d="${ptsD(pts)}" fill="${k.fond || '#fecaca'}" opacity="${k.opacite ?? 0.45}"/>` : ''; },
    poly(pts, k = {}) { return pts.length > 2 ? `<path ${k.k ? `data-k="${k.k}"` : ''} d="${ptsD(pts)}" fill="${k.fond || '#bbf7d0'}" fill-opacity="${k.opacite ?? 0.8}" stroke="${k.couleur || '#16a34a'}" stroke-width="${k.ep ?? 2.5}" stroke-linejoin="round"/>` : ''; },
    point(a, b, k = {}) {
      const px = X(a), py = Y(b), r = k.r || 7;
      return `<g ${k.k ? `data-k="${k.k}"` : ''}>${k.k ? `<circle cx="${px}" cy="${py}" r="${r + 12}" fill="transparent"/>` : ''}<circle class="cadre" cx="${px}" cy="${py}" r="${r}" fill="${k.fond || '#f59e0b'}" stroke="${k.couleur || '#1b2440'}" stroke-width="2.5"/>`
        + (k.label ? t(px + (k.dx ?? 0), py + (k.dy ?? -14), k.label, `font-size="${k.taille || 14}" font-weight="800" fill="${k.couleurLabel || '#1b2440'}" ${k.ancre ? `text-anchor="${k.ancre}"` : ''}`) : '') + '</g>';
    },
    courbe(f, k = {}) {
      const de = k.de ?? xmin, a = k.a ?? xmax, pas = (a - de) / (k.n || 300);
      let d = '', dedans = false;
      for (let i = 0; i <= (k.n || 300); i++) {
        const u = de + i * pas, v = f(u);
        if (!Number.isFinite(v) || v < ymin - (ymax - ymin) * 0.02 || v > ymax + (ymax - ymin) * 0.02) { dedans = false; continue; }
        d += `${dedans ? 'L' : 'M'}${X(u).toFixed(1)} ${Y(Math.max(ymin, Math.min(ymax, v))).toFixed(1)}`; dedans = true;
      }
      return `<path d="${d}" fill="none" stroke="${k.couleur || '#b42318'}" stroke-width="${k.ep || 3}" ${k.pointille ? 'stroke-dasharray="8 6"' : ''} stroke-linejoin="round"/>`;
    },
    /* corde : le morceau de la droite a·x + b·y = c à l'intérieur du polygone convexe pts → [[x, y], [x, y]] ou null */
    corde(pts, a, b, c) {
      const l = [];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length], fp = a * p[0] + b * p[1] - c, fq = a * q[0] + b * q[1] - c;
        if (Math.abs(fp) < 1e-9) l.push(p);
        if ((fp < -1e-9 && fq > 1e-9) || (fp > 1e-9 && fq < -1e-9)) { const s = fp / (fp - fq); l.push([p[0] + s * (q[0] - p[0]), p[1] + s * (q[1] - p[1])]); }
      }
      if (!l.length) return null;
      l.sort((u, v) => (u[0] - v[0]) || (u[1] - v[1]));
      return [l[0], l[l.length - 1]];
    },
    seg: (a, b, c, d, k = {}) => `<path d="M${X(a)} ${Y(b)}L${X(c)} ${Y(d)}" stroke="${k.couleur || '#1b2440'}" stroke-width="${k.ep || 2.5}" ${k.pointille ? 'stroke-dasharray="6 5"' : ''} stroke-linecap="round" fill="none"/>`,
    fleche: (a, b, c, d, k = {}) => D.fleche(X(a), Y(b), X(c), Y(d), { couleur: k.couleur || '#1b2440', ep: k.ep || 3, pointille: k.pointille, label: k.label || '' }),
    texte: (a, b, txt, att) => t(X(a), Y(b), txt, att)
  };
  const gx = o.gradX || [], gy = o.gradY || [];
  P.svg = `<g class="num-plan"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/>`
    + gx.map(v => `<path d="M${X(v)} ${y}V${y + h}" stroke="#e3e8f2" stroke-width="1.5"/>`).join('')
    + gy.map(v => `<path d="M${x} ${Y(v)}H${x + w}" stroke="#e3e8f2" stroke-width="1.5"/>`).join('')
    + (xmin <= 0 && xmax >= 0 ? `<path d="M${X(0)} ${y}V${y + h}" stroke="#55607a" stroke-width="2"/>` : '')
    + (ymin <= 0 && ymax >= 0 ? `<path d="M${x} ${Y(0)}H${x + w}" stroke="#55607a" stroke-width="2"/>` : '')
    + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#9aa6bd" stroke-width="1.5"/>`
    + gx.map(v => D.txt(X(v), y + h + 18, typeof v === 'number' ? n(v) : v, 'font-size="13" fill="#33415f"')).join('')
    + gy.map(v => D.txt(x - 8, Y(v) + 4.5, typeof v === 'number' ? n(v) : v, 'font-size="13" fill="#33415f" text-anchor="end"')).join('')
    + (o.titreX ? t(x + w, y + h + 38, o.titreX, 'font-size="15" font-weight="800" fill="#33415f" text-anchor="end"') : '')
    + (o.titreY ? t(x - 6, y - 10, o.titreY, 'font-size="15" font-weight="800" fill="#33415f" text-anchor="start"') : '')
    + '</g>';
  return P;
}

/* ---------------- Tableaux ---------------- */
function tableSVG(o) {
  const { x = 40, y = 30, cols = [], lignes = [], lc = 54, lh = 30, l0 = 70 } = o;
  const nb = lignes.length, W = l0 + cols.length * lc, coul = o.couleur || '#b45309';
  const cx = j => x + l0 + j * lc + lc / 2, cy = i => y + lh * (i + 1) + lh / 2;
  const flash = (o.flash || []).map(String);
  let s = `<g class="num-tab"><rect x="${x}" y="${y}" width="${W}" height="${lh * (nb + 1)}" rx="10" fill="#fff" stroke="#c9d3e6" stroke-width="2"/>`;
  if (o.ligne != null) s += `<rect x="${x + 2}" y="${y + lh * (o.ligne + 1)}" width="${W - 4}" height="${lh}" fill="#fde68a" opacity=".55"/>`;
  if (o.col != null) s += `<rect x="${x + l0 + o.col * lc}" y="${y + 2}" width="${lc}" height="${lh * (nb + 1) - 4}" fill="#bfdbfe" opacity=".55"/>`;
  s += `<rect x="${x}" y="${y}" width="${W}" height="${lh}" rx="10" fill="${coul}" opacity=".12"/>`;
  if (o.coin) s += t(x + l0 / 2, y + lh / 2 + 5, o.coin, 'font-size="13" font-weight="700" fill="#55607a"');
  cols.forEach((c, j) => { s += t(cx(j), y + lh / 2 + 5, c, `font-size="14" font-weight="800" fill="${coul}"`); });
  s += `<path d="M${x + l0} ${y}V${y + lh * (nb + 1)}M${x} ${y + lh}H${x + W}" stroke="#c9d3e6" stroke-width="2"/>`;
  if (o.bSepare !== false && cols.length) s += `<path d="M${x + l0 + (cols.length - 1) * lc} ${y}V${y + lh * (nb + 1)}" stroke="#c9d3e6" stroke-width="2"/>`;
  if (o.zSepare !== false && nb > 1) s += `<path d="M${x} ${y + lh * nb}H${x + W}" stroke="#55607a" stroke-width="2.5"/>`;
  lignes.forEach((l, i) => {
    s += t(x + l0 / 2, cy(i) + 5, l[0], 'font-size="14" font-weight="800" fill="#1b2440"');
    l.slice(1).forEach((v, j) => {
      const piv = o.pivot && o.pivot[0] === i && o.pivot[1] === j, k = o.k ? o.k(i, j) : null;
      if (piv) s += `<rect x="${cx(j) - lc / 2 + 4}" y="${cy(i) - lh / 2 + 3}" width="${lc - 8}" height="${lh - 6}" rx="7" fill="#dbeafe" stroke="#2554c7" stroke-width="2.5"/>`;
      if (flash.includes(`${i},${j}`)) s += `<rect class="num-flash" x="${cx(j) - lc / 2 + 3}" y="${cy(i) - lh / 2 + 2}" width="${lc - 6}" height="${lh - 4}" rx="7" fill="#fde047"/>`;
      s += `<g ${k ? `data-k="${k}"` : ''}>${k ? `<rect class="cadre" x="${cx(j) - lc / 2 + 2}" y="${cy(i) - lh / 2 + 2}" width="${lc - 4}" height="${lh - 4}" rx="6" fill="transparent" stroke="transparent" stroke-width="2"/>` : ''}`
        + t(cx(j), cy(i) + 5, v, `font-size="14" ${piv ? 'font-weight="900" fill="#2554c7"' : 'font-weight="600" fill="#1b2440"'} ${D.MONO}`) + '</g>';
    });
  });
  return s + '</g>';
}
tableSVG.taille = o => ({ w: (o.l0 || 70) + (o.cols || []).length * (o.lc || 54), h: (o.lh || 30) * ((o.lignes || []).length + 1) });
function tableHTML(cols, lignes, o = {}) {
  return `<table class="t num-t">${cols ? `<tr><th>${o.coin || ''}</th>${cols.map(c => `<th>${c}</th>`).join('')}</tr>` : ''}${lignes.map((l, i) =>
    `<tr class="${o.ligne === i ? 'vu' : ''}${o.zSepare !== false && i === lignes.length - 1 && lignes.length > 1 ? ' num-z' : ''}"><th>${l[0]}</th>${l.slice(1).map((c, j) =>
      `<td class="${o.pivot && o.pivot[0] === i && o.pivot[1] === j ? 'num-piv' : ''}${o.col === j ? ' num-col' : ''}">${c}</td>`).join('')}</tr>`).join('')}</table>`;
}
/* dictionnaire : chaque ligne = [variable, constante, termes…], colonnes alignées */
const dico = (lignes, o = {}) => `<table class="num-dico">${lignes.map((l, i) => `<tr class="${o.z !== false && i === lignes.length - 1 && lignes.length > 1 ? 'num-z' : ''}${o.ligne === i ? ' vu' : ''}"><td><b>${l[0]}</b></td><td>=</td>${l.slice(1).map((c, j) =>
  `<td class="${(o.gras || []).some(g => g[0] === i && g[1] === j) ? 'num-g' : ''}">${c}</td>`).join('')}</tr>`).join('')}</table>`;

/* ---------------- HTML ---------------- */
const f = h => `<div class="formule">${h}</div>`;
const frac = (a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`;
const sys = lignes => `<div class="formule num-sys"><span class="num-acc">{</span><span class="num-sys-l">${lignes.map(l => `<span>${l}</span>`).join('')}</span></div>`;
const py = (code, sortie) => `<pre class="py">${[].concat(code).map(esc).join('\n')}</pre>` + (sortie ? `<pre class="py-sortie">${[].concat(sortie).map(esc).join('\n')}</pre>` : '');

/* ---------------- Dessins ---------------- */
function etiquette(x, y, txt, coul = '#1b2440', o = {}) {
  const taille = o.taille || 14, brut = String(txt).replace(/<[^>]+>/g, ''), l = brut.length * taille * 0.56 + 18, h = taille + 12;
  return `<g ${o.k ? `data-k="${o.k}"` : ''}><rect ${o.k ? 'class="cadre"' : ''} x="${x - l / 2}" y="${y - h / 2}" width="${l}" height="${h}" rx="${h / 2}" fill="${o.fond || '#fff'}" stroke="${coul}" stroke-width="2"/>${t(x, y + taille * 0.36, txt, `font-size="${taille}" font-weight="800" fill="${o.couleurTexte || coul}"`)}</g>`;
}
const tampon = (x, y, txt, c = '#b42318') => `<g transform="translate(${x} ${y}) rotate(-8)"><rect x="${-txt.length * 6.9 - 16}" y="-22" width="${txt.length * 13.8 + 32}" height="44" rx="8" fill="#fff" fill-opacity=".88" stroke="${c}" stroke-width="4"/>${D.txt(0, 7, esc(txt), `font-size="20" font-weight="900" fill="${c}" letter-spacing="1"`)}</g>`;
const noeud = (x, y, nom, o = {}) => `<g ${o.k ? `data-k="${o.k}"` : ''} transform="translate(${x} ${y})"><circle class="cadre" r="${o.r || 26}" fill="${o.fond || '#fff'}" stroke="${o.couleur || '#1b2440'}" stroke-width="3"/>`
  + t(0, 5, nom, `font-size="${o.taille || 16}" font-weight="800" fill="#1b2440"`) + (o.sous ? t(0, (o.r || 26) + 18, o.sous, 'font-size="13" font-weight="700" fill="#33415f"') : '') + '</g>';
function arc(a, b, o = {}) {
  const r = o.r || 26, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
  const x1 = a[0] + ux * r, y1 = a[1] + uy * r, x2 = b[0] - ux * (r + 2), y2 = b[1] - uy * (r + 2);
  const lab = o.label ? etiquette(x1 + (x2 - x1) * (o.lpos ?? 0.5), y1 + (y2 - y1) * (o.lpos ?? 0.5), o.label, o.couleurLabel || o.couleur || '#1b2440', { taille: 12 }) : '';
  const trait = o.oriente ? D.fleche(x1, y1, x2, y2, { couleur: o.couleur || '#1b2440', ep: o.ep || 3, pointille: o.pointille })
    : `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${o.couleur || '#1b2440'}" stroke-width="${o.ep || 3}" ${o.pointille ? 'stroke-dasharray="7 6"' : ''} stroke-linecap="round"/>`;
  return `<g ${o.k ? `data-k="${o.k}"` : ''}>${trait}${lab}</g>`;
}

/* ---------------- Console Python ---------------- */
const LH = 21;
function console_(o) {
  const { x = 40, y = 30, w = 520, lignes = [], titre = 'Python', taille = 14 } = o;
  const h = 34 + lignes.length * LH + 10;
  const corps = lignes.map((l, i) => {
    const code = /^(>>>|\.\.\.)( |$)/.test(l);
    const vu = o.vus == null || i < o.vus;
    return `<text class="num-l" data-i="${i}" x="${x + 14}" y="${y + 50 + i * LH}" font-size="${taille}" font-family="ui-monospace,Menlo,monospace" xml:space="preserve" fill="${code ? '#fcd34d' : '#e2e8f0'}" ${code ? 'font-weight="700"' : ''} opacity="${vu ? 1 : 0}">${esc(l)}</text>`;
  }).join('');
  return `<g class="num-console"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#1e293b"/><rect x="${x}" y="${y}" width="${w}" height="26" rx="14" fill="#334155"/><rect x="${x}" y="${y + 13}" width="${w}" height="13" fill="#334155"/>`
    + `<circle cx="${x + 16}" cy="${y + 13}" r="5" fill="#f87171"/><circle cx="${x + 32}" cy="${y + 13}" r="5" fill="#fbbf24"/><circle cx="${x + 48}" cy="${y + 13}" r="5" fill="#34d399"/>`
    + D.txt(x + w / 2, y + 18, esc(titre), 'font-size="13" font-weight="700" fill="#cbd5e1"') + corps + '</g>';
}
console_.hauteur = k => 34 + k * LH + 10;
async function taper(S, o, anim) {
  const g = S.dessine(console_({ ...o, vus: anim ? 0 : null }));
  if (!anim) return g;
  for (const l of g.querySelectorAll('.num-l')) { await S.pause(/^(>>>|\.\.\.)/.test(l.textContent) ? 380 : 140); l.setAttribute('opacity', 1); }
  return g;
}
/* saisie d'une ligne de Python : espaces et guillemets indifférents */
const normPy = s => String(s).trim().replace(/;+$/, '').replace(/\s+/g, '').replace(/"/g, "'");
const codePy = (attendus, indice = 'Relis le code du cours.') => v => [].concat(attendus).some(a => normPy(a) === normPy(v)) ? true : indice;

JEU.css(`
.formule{margin:6px 0;padding:5px 10px;background:#f7f9fd;border-radius:10px;text-align:center;font:600 16.5px/1.7 "STIX Two Math","Cambria Math",Georgia,serif;overflow-x:auto}
.formule sub,.formule sup{font-size:.72em}
.frac{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;margin:0 2px;line-height:1.25}
.frac>span:last-child{border-top:1.6px solid currentColor}
.num-sys{display:flex;align-items:center;justify-content:center;gap:6px}
.num-acc{font-size:2.6em;line-height:1;font-weight:300}
.num-sys-l{display:flex;flex-direction:column;text-align:left}
pre.py,pre.py-sortie{font:13.5px/1.5 var(--mono);border-radius:10px;padding:6px 10px;margin:6px 0;overflow-x:auto;white-space:pre}
pre.py{background:#1e293b;color:#fde68a}
pre.py-sortie{background:#f1f5f9;color:#1b2440;border:1.5px solid var(--trait);margin-top:-2px}
table.num-t td,table.num-t th{text-align:center;font-variant-numeric:tabular-nums}
table.num-t td.num-piv{font-weight:900;color:#2554c7;background:#dbeafe}
table.num-t td.num-col{background:#eff6ff}
table.num-t tr.num-z td,table.num-t tr.num-z th{border-top:2.5px solid var(--gris)}
table.num-dico{border-collapse:collapse;margin:6px auto;font:15px/1.55 "STIX Two Math","Cambria Math",Georgia,serif}
table.num-dico td{padding:0 6px;text-align:right;white-space:nowrap}
table.num-dico td:first-child{text-align:left}
table.num-dico tr.num-z td{border-top:2px solid var(--gris);padding-top:2px}
table.num-dico tr.vu{background:#fff6c9}
table.num-dico td.num-g{font-weight:900;color:#2554c7}
.num-flash{animation:numflash 1.2s ease-out forwards}
@keyframes numflash{from{opacity:.9}to{opacity:0}}
`);

return { esc, n, lireNombre, nombre, nombres, ind, indices, t, couper, plan, tableSVG, tableHTML, dico, f, frac, sys, py,
  etiquette, tampon, noeud, arc, console: console_, taper, normPy, codePy };
})();
