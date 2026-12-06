/* Mission Probas : outils communs à tous les mondes de la matière (chargé après matiere.js, avant mondes/*.js).
 * Le moteur commun reste /plateforme/jeu/moteur.js (JEU.D, JEU.H, S) ; ce fichier ajoute ce qui sert aux probas :
 *
 *  Lois (pour DESSINER seulement ; tout nombre affiché au joueur vient de R, exécuté avant publication) :
 *    APD.loi.dnorm(x, m, s), pnorm, qnorm(p), dt(x, ddl), dchisq(x, ddl), df(x, d1, d2), dbinom(k, n, p), pbinom
 *
 *  Repère pour tracer une densité ou des barres, en chaînes SVG :
 *    const R = APD.repere({ x: 60, y: 40, w: 780, h: 260, de: -4, a: 4, ymax: 0.42, grad: [-2, 0, 2], titre: 'Z' });
 *    S.dessine(R.svg + R.aire(f, 1.64, 4, { couleur: '#b42318' }) + R.courbe(f) + R.marque(2.1, { label: 't obs' }));
 *    R.X(v) et R.Y(d) : coordonnées ; R.aireD(f, a, b) : attribut d (pour animer avec S.tween).
 *    R.barres([[k, p], …], { couleur: k => '#…', largeur }) : loi discrète.
 *
 *  Console R (scène) : APD.console({ x, y, w, lignes: ['> code', 'sortie', …], titre, vus }) → SVG.
 *    Les lignes qui commencent par « > » ou « + » sont du code, les autres la sortie de R.
 *    await APD.taper(S, cfg, r.anim) : la même, ligne par ligne si r.anim.
 *
 *  HTML pour « Le cours » et les textes :
 *    APD.f('H<sub>0</sub> : p = 0,2')  formule centrée, une par ligne ; APD.frac(n, d), APD.rac(x) ;
 *    APD.r(['code', …], ['sortie', …])  bloc de code R suivi de sa sortie ; APD.verdict(rejet) : pastille.
 *
 *  Saisie d'un nombre : q: { saisie: { verifier: APD.nombre(0.704, 0.001, 'indice') } } (virgule, point ou « % »).
 *  Saisie de code R : q: { saisie: { verifier: APD.codeR(["pbinom(27, 100, 0.2, lower.tail = FALSE)", …], 'indice') } }
 *    Tolère espaces, guillemets, T/F, « .05 », « <- » ou « = », l'ordre des arguments nommés et une affectation
 *    « res <- » devant l'appel. Donner les variantes positionnelles dans la liste.
 *
 *  Dessins : APD.carte(valeur, { couleur }), APD.noeud(x, y, nom, o), APD.arc(a, b, o), APD.tampon(x, y, texte, couleur).
 */
'use strict';
const APD = (() => {
const { D } = JEU;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------------- Lois de probabilité (dessin) ---------------- */
const G = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
function lgamma(x) {
  if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
  x -= 1; let a = 0.99999999999980993; const t = x + 7.5;
  for (let i = 0; i < 8; i++) a += G[i] / (x + i + 1);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}
const lchoose = (n, k) => lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1);
function erf(x) { // Abramowitz-Stegun 7.1.26 (précision 1e-7, assez pour dessiner)
  const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x);
  return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x));
}
const loi = {
  dnorm: (x, m = 0, s = 1) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI)),
  pnorm: (x, m = 0, s = 1) => 0.5 * (1 + erf((x - m) / (s * Math.SQRT2))),
  qnorm(p) { // Acklam
    const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239],
      b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572],
      c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783],
      d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
    const q = Math.min(p, 1 - p);
    if (q > 0.02425) { const u = p - 0.5, r = u * u; return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * u / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
    const u = Math.sqrt(-2 * Math.log(q)), x = (((((c[0] * u + c[1]) * u + c[2]) * u + c[3]) * u + c[4]) * u + c[5]) / ((((d[0] * u + d[1]) * u + d[2]) * u + d[3]) * u + 1);
    return p < 0.5 ? x : -x;
  },
  dt: (x, k) => Math.exp(lgamma((k + 1) / 2) - lgamma(k / 2) - 0.5 * Math.log(k * Math.PI) - (k + 1) / 2 * Math.log(1 + x * x / k)),
  dchisq: (x, k) => x <= 0 ? (k === 2 ? 0.5 : 0) : Math.exp((k / 2 - 1) * Math.log(x) - x / 2 - (k / 2) * Math.log(2) - lgamma(k / 2)),
  df: (x, d1, d2) => x <= 0 ? 0 : Math.exp(0.5 * (d1 * Math.log(d1 * x) + d2 * Math.log(d2) - (d1 + d2) * Math.log(d1 * x + d2)) - Math.log(x) - (lgamma(d1 / 2) + lgamma(d2 / 2) - lgamma((d1 + d2) / 2))),
  dbinom: (k, n, p) => k < 0 || k > n ? 0 : Math.exp(lchoose(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p)),
  pbinom(k, n, p) { let s = 0; for (let j = 0; j <= Math.floor(k); j++) s += loi.dbinom(j, n, p); return Math.min(1, s); }
};

/* ---------------- Repère : densités, aires, barres ---------------- */
const num = v => String(Math.round(v * 1000) / 1000).replace('.', ',');
function repere(o) {
  const { x = 60, y = 40, w = 780, h = 260, de = -4, a = 4, ymax = 0.42 } = o;
  const X = v => x + (v - de) / (a - de) * w, Y = d => y + h - Math.min(d, ymax * 1.15) / ymax * h;
  const base = y + h, pas = (a - de) / 240;
  const pts = (f, u, v) => { const l = []; for (let t = u; t < v + pas / 2; t += pas) { const z = Math.min(t, v), d = f(z); l.push([X(z), Number.isFinite(d) ? Y(d) : base]); } return l; };
  const R = {
    X, Y, base, de, a,
    courbe(f, c = {}) {
      const p = pts(f, c.de ?? de, c.a ?? a);
      return `<path d="M${p.map(q => q.map(n => n.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${c.couleur || '#1b2440'}" stroke-width="${c.ep || 3}" ${c.pointille ? 'stroke-dasharray="8 6"' : ''} stroke-linejoin="round"/>`;
    },
    aireD(f, u, v) {
      u = Math.max(u, de); v = Math.min(v, a); if (v <= u) return 'M0 0';
      const p = pts(f, u, v);
      return `M${X(u).toFixed(1)} ${base}L${p.map(q => q.map(n => n.toFixed(1)).join(' ')).join('L')}L${X(v).toFixed(1)} ${base}Z`;
    },
    aire: (f, u, v, c = {}) => `<path d="${R.aireD(f, u, v)}" fill="${c.couleur || '#b42318'}" opacity="${c.opacite ?? 0.35}" ${c.k ? `data-k="${c.k}"` : ''}/>`,
    /* trait vertical à la valeur v, avec une étiquette en haut (c.haut : hauteur du trait, en px depuis l'axe) */
    marque(v, c = {}) {
      const xx = X(v), haut = c.haut ?? h * 0.92, coul = c.couleur || '#1b2440';
      return `<g ${c.k ? `data-k="${c.k}"` : ''}><path d="M${xx} ${base}V${base - haut}" stroke="${coul}" stroke-width="${c.ep || 2.5}" ${c.pointille === false ? '' : 'stroke-dasharray="6 5"'}/>`
        + (c.label ? D.txt(xx + (c.dx || 0), base - haut - 8, c.label, `font-size="${c.taille || 14}" font-weight="800" fill="${coul}"`) : '') + '</g>';
    },
    /* loi discrète : vals = [[k, p], …] */
    barres(vals, c = {}) {
      const lw = c.largeur ?? Math.max(2, w / (a - de) * 0.8);
      return vals.map(([k, p]) => { const col = typeof c.couleur === 'function' ? c.couleur(k) : (c.couleur || '#2554c7'); const yy = Y(p);
        return `<rect x="${(X(k) - lw / 2).toFixed(1)}" y="${yy.toFixed(1)}" width="${lw.toFixed(1)}" height="${(base - yy).toFixed(1)}" fill="${col}" ${c.k ? `data-k="${c.k(k)}"` : ''}/>`; }).join('');
    },
    texte: (v, d, t, att = '') => D.txt(X(v), Y(d), t, att || 'font-size="14" font-weight="700" fill="#1b2440"')
  };
  const grad = o.grad || [];
  R.svg = `<g><path d="M${x - 10} ${base}H${x + w + 10}" stroke="#55607a" stroke-width="2"/>`
    + grad.map(g => { const v = Array.isArray(g) ? g[0] : g, t = Array.isArray(g) ? g[1] : num(g);
      return `<path d="M${X(v)} ${base}v7" stroke="#55607a" stroke-width="2"/>` + D.txt(X(v), base + 24, t, 'font-size="14" fill="#33415f"'); }).join('')
    + (o.titre ? D.txt(x + w + 10, base + 46, o.titre, 'font-size="14" font-weight="800" fill="#33415f" text-anchor="end"') : '') + '</g>';
  return R;
}

/* ---------------- Console R ---------------- */
const LH = 21;
function console_(o) {
  const { x = 40, y = 30, w = 520, lignes = [], titre = 'Console R', taille = 14 } = o;
  const h = 34 + lignes.length * LH + 10;
  const corps = lignes.map((l, i) => {
    const code = /^[>+] /.test(l) || l === '>';
    const vu = o.vus == null || i < o.vus;
    return `<text class="apd-l" data-i="${i}" x="${x + 14}" y="${y + 50 + i * LH}" font-size="${taille}" font-family="ui-monospace,Menlo,monospace" xml:space="preserve" fill="${code ? '#7dd3fc' : '#e2e8f0'}" ${code ? 'font-weight="700"' : ''} opacity="${vu ? 1 : 0}">${esc(l)}</text>`;
  }).join('');
  return `<g class="apd-console"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#1e293b"/><rect x="${x}" y="${y}" width="${w}" height="26" rx="14" fill="#334155"/><rect x="${x}" y="${y + 13}" width="${w}" height="13" fill="#334155"/>`
    + `<circle cx="${x + 16}" cy="${y + 13}" r="5" fill="#f87171"/><circle cx="${x + 32}" cy="${y + 13}" r="5" fill="#fbbf24"/><circle cx="${x + 48}" cy="${y + 13}" r="5" fill="#34d399"/>`
    + D.txt(x + w / 2, y + 18, esc(titre), 'font-size="13" font-weight="700" fill="#cbd5e1"') + corps + '</g>';
}
console_.hauteur = n => 34 + n * LH + 10;
/* affiche la console ; si anim, les lignes apparaissent l'une après l'autre (le code plus lentement que la sortie) */
async function taper(S, o, anim) {
  const g = S.dessine(console_({ ...o, vus: anim ? 0 : null }));
  if (!anim) return g;
  const ls = [...g.querySelectorAll('.apd-l')];
  for (const t of ls) {
    const code = /^[>+] /.test(t.textContent);
    await S.pause(code ? 380 : 140);
    t.setAttribute('opacity', 1);
  }
  return g;
}

/* ---------------- HTML ---------------- */
const f = h => `<div class="formule">${h}</div>`;
const frac = (n, d) => `<span class="frac"><span>${n}</span><span>${d}</span></span>`;
const rac = x => `√<span class="sur">${x}</span>`;
const r = (code, sortie) => `<pre class="r">${[].concat(code).map(esc).join('\n')}</pre>` + (sortie ? `<pre class="r-sortie">${[].concat(sortie).map(esc).join('\n')}</pre>` : '');
const verdict = rejet => rejet ? '<span class="apd-verdict rejet">H<sub>0</sub> rejetée : on choisit H<sub>1</sub></span>' : '<span class="apd-verdict garde">H<sub>0</sub> conservée</span>';

/* ---------------- Saisie de code R ---------------- */
const normR = s => String(s).trim().replace(/;+$/, '').replace(/\s+/g, '').replace(/"/g, "'")
  .replace(/<-/g, '=').replace(/=T(?=[,)])/g, '=TRUE').replace(/=F(?=[,)])/g, '=FALSE')
  .replace(/(^|[^\w.])\.(\d)/g, '$10.$2');
/* coupe « nom(arg1, k=v, …) » au premier niveau ; renvoie null si ce n'est pas un appel */
function appel(s) {
  s = normR(s);
  const aff = s.match(/^([A-Za-z.][\w.]*)=(?=[A-Za-z.][\w.]*\()/); if (aff) s = s.slice(aff[0].length);
  const m = s.match(/^([A-Za-z.][\w.]*)\((.*)\)$/); if (!m) return null;
  const args = []; let prof = 0, cour = '', q = null;
  for (const c of m[2]) {
    if (q) { cour += c; if (c === q) q = null; continue; }
    if (c === "'") { q = c; cour += c; continue; }
    if (c === '(' || c === '[') prof++;
    if (c === ')' || c === ']') prof--;
    if (c === ',' && prof === 0) { args.push(cour); cour = ''; continue; }
    cour += c;
  }
  if (cour !== '' || args.length) args.push(cour);
  const pos = [], nom = {};
  args.forEach(a => { const k = a.match(/^([A-Za-z.][\w.]*)=(?!=)(.*)$/); if (k) nom[k[1]] = k[2]; else pos.push(a); });
  return { f: m[1], pos, nom };
}
function memeAppel(v, att) {
  const a = appel(v), b = appel(att);
  if (!a || !b) return normR(v) === normR(att) || normR(v).replace(/^[A-Za-z.][\w.]*=/, '') === normR(att);
  if (a.f !== b.f || a.pos.length !== b.pos.length || a.pos.some((x, i) => x !== b.pos[i])) return false;
  const ka = Object.keys(a.nom).sort(), kb = Object.keys(b.nom).sort();
  return ka.length === kb.length && ka.every((k, i) => k === kb[i] && a.nom[k] === b.nom[k]);
}
const codeR = (attendus, indice = 'Relis l\'énoncé : le nom de la fonction, puis ses arguments.') => v => {
  if ([].concat(attendus).some(att => memeAppel(v, att))) return true;
  const a = appel(v), fs = [].concat(attendus).map(x => appel(x)?.f).filter(Boolean);
  if (a && fs.length && !fs.includes(a.f)) return `Ce n'est pas la bonne fonction. ${indice}`;
  return indice;
};

/* saisie d'un nombre : virgule ou point, « % » accepté (« 70,4 % » vaut 0,704) ; tol : écart toléré */
const lireNombre = v => { let s = String(v).trim().replace(/\s/g, '').replace(',', '.'); const pc = s.endsWith('%'); if (pc) s = s.slice(0, -1);
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return NaN; return pc ? Number(s) / 100 : Number(s); };
const nombre = (val, tol = 1e-9, indice = 'Refais le calcul.') => v => { const x = lireNombre(v); if (Number.isNaN(x)) return 'Écris un nombre, par exemple 0,25.'; return Math.abs(x - val) <= tol + 1e-12 ? true : indice; };

/* ---------------- Dessins ---------------- */
/* carte à jouer centrée en 0,0 (valeur : 'A', '2'…'10', 'V', 'D', 'R') */
const carte = (v, o = {}) => {
  const c = o.couleur || (o.rouge ? '#b42318' : '#1b2440'), sym = o.symbole || (o.rouge ? '♥' : '♠');
  return `<g><rect x="-26" y="-38" width="52" height="76" rx="7" fill="${o.dos ? '#2554c7' : '#fff'}" stroke="#1b2440" stroke-width="2"/>`
    + (o.dos ? '<rect x="-20" y="-32" width="40" height="64" rx="4" fill="none" stroke="#bfe3ff" stroke-width="2"/>'
      : D.txt(-15, -18, v, `font-size="15" font-weight="800" fill="${c}"`) + D.txt(0, 12, sym, `font-size="26" fill="${c}"`)) + '</g>';
};
/* nœud d'un graphe (cercle) ; o = { r, couleur, fond, k, sous } */
const noeud = (x, y, nom, o = {}) => `<g ${o.k ? `data-k="${o.k}"` : ''} transform="translate(${x} ${y})"><circle class="cadre" r="${o.r || 30}" fill="${o.fond || '#fff'}" stroke="${o.couleur || '#1b2440'}" stroke-width="3"/>`
  + D.txt(0, 5, nom, `font-size="${o.taille || 15}" font-weight="800" fill="#1b2440"`) + (o.sous ? D.txt(0, (o.r || 30) + 18, o.sous, 'font-size="13" fill="#33415f"') : '') + '</g>';
/* arête entre deux nœuds a = [x, y], b = [x, y], raccourcie au bord des cercles ; o.oriente : flèche vers b */
function arc(a, b, o = {}) {
  const r = o.r || 30, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
  const x1 = a[0] + ux * r, y1 = a[1] + uy * r, x2 = b[0] - ux * (r + 2), y2 = b[1] - uy * (r + 2);
  if (o.oriente) return D.fleche(x1, y1, x2, y2, { couleur: o.couleur || '#1b2440', ep: o.ep || 3, pointille: o.pointille, label: o.label || '' });
  return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${o.couleur || '#1b2440'}" stroke-width="${o.ep || 3}" ${o.pointille ? 'stroke-dasharray="7 6"' : ''} stroke-linecap="round"/>`;
}
/* tampon de verdict, légèrement penché */
const tampon = (x, y, t, c = '#b42318') => `<g transform="translate(${x} ${y}) rotate(-8)"><rect x="${-t.length * 6.9 - 16}" y="-22" width="${t.length * 13.8 + 32}" height="44" rx="8" fill="#fff" fill-opacity=".85" stroke="${c}" stroke-width="4"/>${D.txt(0, 7, t, `font-size="20" font-weight="900" fill="${c}" letter-spacing="1"`)}</g>`;

JEU.css(`
.formule{margin:6px 0;padding:5px 10px;background:#f7f9fd;border-radius:10px;text-align:center;font:600 16.5px/1.7 "STIX Two Math","Cambria Math",Georgia,serif;overflow-x:auto}
.formule sub,.formule sup{font-size:.72em}
.frac{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;margin:0 2px;line-height:1.25}
.frac>span:last-child{border-top:1.6px solid currentColor}
.sur{border-top:1.6px solid currentColor;padding:0 1px}
pre.r,pre.r-sortie{font:13.5px/1.5 var(--mono);border-radius:10px;padding:6px 10px;margin:6px 0;overflow-x:auto;white-space:pre}
pre.r{background:#1e293b;color:#e2e8f0}
pre.r-sortie{background:#f1f5f9;color:#1b2440;border:1.5px solid var(--trait);margin-top:-2px}
.apd-verdict{display:inline-block;font-weight:800;border-radius:99px;padding:1px 10px;font-size:14px}
.apd-verdict.rejet{background:var(--rouge-f);color:var(--rouge)}
.apd-verdict.garde{background:var(--vert-f);color:var(--vert)}
`);

return { loi, repere, console: console_, taper, f, frac, rac, r, verdict, normR, appel, memeAppel, codeR, lireNombre, nombre, carte, noeud, arc, tampon, esc, num };
})();
