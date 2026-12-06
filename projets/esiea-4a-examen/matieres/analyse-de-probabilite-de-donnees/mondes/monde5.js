/* Monde 5 · Tests gaussiens — cours 5, tests paramétriques dans le cas gaussien : niveaux m5-n1 à m5-n6.
   Source principale : APD_S6b_Tests_parametriques_gaussiens (1).ipynb, parties 1 à 7 (moyenne σ connu, moyenne σ inconnu,
   variance m connue, variance m inconnue, deux variances, deux moyennes, puissance, synthèse, questions de révision).
   Exemples : APD_S7_ExercicesTestAdeGaus_R (1).ipynb (préparation, sortie de sigma.test de l'exercice 2, démarche) ;
   les exercices de S7 eux-mêmes sont traités dans le monde 10 (« L'examen »).
   Page de cours correspondante : projet campus, cours/05-tests-parametriques-gaussiens.md, et sa figure
   cours/fig/c5-arbre-decision.html (arbre de décision, niveau 6).
   Toutes les sorties R affichées ont été exécutées avec Rscript (R 4.6.1), sauf TeachingDemos::sigma.test (package absent :
   sortie recopiée du notebook S7, recalculée en R de base). Écarts du notebook S6b (autre état du générateur aléatoire) :
   partie 1 (moyenne 9,843 au lieu de 10,382) et partie 5 (F_observe 0,4005 au lieu de 0,5544) ; la cellule ν de la partie 6.2
   est calculée sur les données de 6.1 (58,85). Chaque écart est signalé dans l'étape concernée. */
(() => {
const { D, H } = JEU;
const L = APD.loi, fr = APD.frac, rac = APD.rac;
const ROSE = '#be185d', ROSE_F = '#fce7f3', BLEU = '#2554c7', VERT = '#157347', ROUGE = '#b42318', ENCRE = '#1b2440', GRIS = '#55607a';
const T = (x, y, t, taille = 15, couleur = ENCRE, poids = 700, extra = '') => D.txt(x, y, t, `font-size="${taille}" font-weight="${poids}" fill="${couleur}" ${extra}`);
const NORM = x => L.dnorm(x), DT = k => x => L.dt(x, k), DCHI = k => x => L.dchisq(x, k), DF = (a, b) => x => L.df(x, a, b);

JEU.css(`.m5-note{font-size:13.5px;color:#55607a;border-left:3px solid #be185d;padding:2px 8px;margin:6px 0}
.lecon ol{margin:4px 0;padding-left:22px}.lecon ol li{margin:2px 0}`);

/* ---------------- Aides communes au monde ---------------- */

/* panneau « Le dossier » : groupes = [[type, titre, sous-titre, [[étape, nom, valeur], …]], …] ;
   un champ apparaît à son étape (après la réponse s'il y a une question) */
function dossier(r, etapes, groupes, vide) {
  const ok = k => r.i > k || (r.i === k && (r.repondu || !etapes[k].q));
  const nv = k => k > 0 && r.i === k && (r.repondu || !etapes[k].q) ? 'new' : '';
  const h = groupes.map(([type, titre, sous, champs]) => {
    const c = champs.filter(c => ok(c[0])).map(([k, nom, val]) => H.champ(nom, val, nv(k))).join('');
    return c ? H.env(type, titre, sous, c) : '';
  }).join('');
  return h || H.vide(vide || '');
}

/* valeurs d'un échantillon sur un axe (points empilés) ; o.ref : valeur de référence ; o.moy : triangle de la moyenne */
async function bande(S, vals, o = {}) {
  const { x = 60, y = 220, w = 780, de, a, couleur = ROSE, grad = [], anim = false } = o;
  const X = v => x + (v - de) / (a - de) * w;
  let h = `<path d="M${x - 10} ${y}H${x + w + 10}" stroke="${GRIS}" stroke-width="2"/>`
    + grad.map(g => `<path d="M${X(g)} ${y}v7" stroke="${GRIS}" stroke-width="2"/>` + T(X(g), y + 24, APD.num(g), 13, '#33415f', 400)).join('');
  if (o.titre) h += T(x, y - 68, o.titre, 15, couleur, 800, 'text-anchor="start"');
  vals.forEach((v, i) => { h += `<circle class="m5-pt" cx="${X(v).toFixed(1)}" cy="${y - 10 - (i % 5) * 10}" r="5.5" fill="${couleur}" fill-opacity=".7" stroke="#fff" stroke-width="1" opacity="${anim ? 0 : 1}"/>`; });
  if (o.ref != null) h += `<path d="M${X(o.ref)} ${y + 2}V${y - 78}" stroke="${ENCRE}" stroke-width="2.5" stroke-dasharray="6 5"/>` + T(X(o.ref), y - 86, o.refLabel || '', 14, ENCRE, 800);
  if (o.moy != null) h += `<path d="M${X(o.moy)} ${y + 3}l-8 14h16z" fill="${couleur}"/>` + T(X(o.moy), y + 46, o.moyLabel || '', 13, couleur, 800);
  const g = S.dessine(`<g>${h}</g>`);
  if (anim) for (const c of g.querySelectorAll('.m5-pt')) { await S.pause(20); c.setAttribute('opacity', 1); }
  return g;
}

/* densité : courbes, zones ombrées, traits ; renvoie { R, s } (R : le repère d'APD) */
function graphe(o) {
  const R = APD.repere({ x: o.x ?? 60, y: o.y ?? 50, w: o.w ?? 780, h: o.h ?? 250, de: o.de, a: o.a, ymax: o.ymax, grad: o.grad, titre: o.titre });
  let s = R.svg;
  (o.zones || []).forEach(z => { s += R.aire(z.f || o.f, z.de, z.a, { couleur: z.c || ROUGE, opacite: z.op ?? 0.35, k: z.k }); });
  (o.courbes || [{ f: o.f }]).forEach(c => { s += R.courbe(c.f, { couleur: c.c, ep: c.ep, pointille: c.pt }); });
  (o.marques || []).forEach(m => { s += R.marque(m.v, m); });
  (o.textes || []).forEach(([v, d, t, att]) => { s += R.texte(v, d, t, att || `font-size="14" font-weight="800" fill="${ENCRE}"`); });
  return { R, s };
}
/* statistique observée : un trait plein et un triangle ; glisse depuis o.depuis si o.anim */
async function glisse(S, R, v, o = {}) {
  const c = o.couleur || ENCRE;
  const g = S.dessine(`<g>${R.marque(v, { label: o.label, couleur: c, ep: 3.5, pointille: false, haut: o.haut ?? 200, dx: o.dx || 0, taille: 15 })}<path d="M${R.X(v)} ${R.base + 2}l-8 14h16z" fill="${c}"/></g>`);
  if (o.anim) { const dx = R.X(o.depuis ?? 0) - R.X(v); await S.tween(900, k => g.setAttribute('transform', `translate(${(dx * (1 - k)).toFixed(1)} 0)`)); }
  return g;
}
/* zone cliquable (data-k) entre u et v, au-dessus de l'axe d'un repère */
const zoneClic = (R, u, v, k, on = false, haut = 240) => `<rect data-k="${k}" x="${R.X(u).toFixed(1)}" y="${(R.base - haut).toFixed(1)}" width="${(R.X(v) - R.X(u)).toFixed(1)}" height="${haut}" rx="6" fill="#ffd84d" fill-opacity="${on ? 0.28 : 0}"/>`;

/* console R : zone cliquable sur une partie d'une ligne (colonnes debut à fin, police monospace) */
function zoneConsole(cfg, ligne, debut, fin, k, on = false) {
  const cw = 8.43 * (cfg.taille || 14) / 14, x = (cfg.x ?? 40) + 14 + debut * cw - 3, y = (cfg.y ?? 30) + 50 + ligne * 21 - 16;
  return `<rect data-k="${k}" x="${x.toFixed(1)}" y="${y}" width="${((fin - debut) * cw + 6).toFixed(1)}" height="21" rx="5" fill="#ffd84d" fill-opacity="${on ? 0.35 : 0}" stroke="${on ? '#f59e0b' : 'none'}" stroke-width="2"/>`;
}
/* console qui se tape (APD.taper la dessine avant toute attente) puis ses zones cliquables par-dessus */
function consoleR(S, cfg, anim, zones = []) {
  const p = APD.taper(S, cfg, anim);
  if (zones.length) S.dessine(`<g>${zones.join('')}</g>`);
  return p;
}
/* carte de texte : lignes = 'texte' ou [texte, taille, couleur, poids, mono] */
function carteInfo(x, y, w, h, titre, lignes, o = {}) {
  let s = `<g ${o.k ? `data-k="${o.k}"` : ''}><rect class="cadre" x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${o.fond || '#fff'}" stroke="${o.bord || '#d6deee'}" stroke-width="${o.ep || 2}"/>`;
  if (titre) s += T(x + w / 2, y + 30, titre, 15, o.couleur || GRIS, 800);
  lignes.forEach((l, i) => { const [t, taille = 18, coul = ENCRE, poids = 700, mono = false] = [].concat(l); s += T(x + w / 2, y + (titre ? 66 : 38) + i * (o.pas || 34), t, taille, coul, poids, mono ? D.MONO : ''); });
  return s + '</g>';
}

/* --- l'arbre de décision du cours 5 (figure c5-arbre-decision.html) : 7 feuilles, data-k = R1 … R7 --- */
const NA = {
  racine: [450, 30, 'Une ou deux populations ?'],
  p1: [270, 92, '1 population'], p2: [682, 92, '2 populations'],
  moy1: [137, 156, 'la moyenne'], var1: [402, 156, 'la variance'], var2: [590, 156, 'les variances'], moy2: [775, 156, 'les moyennes'],
  sc: [70, 222, 'σ connu'], si: [205, 222, 'σ inconnu'], mc: [335, 222, 'm connue'], mi: [470, 222, 'm inconnue'], eg: [712, 222, 'σ₁² = σ₂²'], di: [838, 222, 'σ₁² ≠ σ₂²'],
  R1: [70, 306], R2: [205, 306], R3: [335, 306], R4: [470, 306], R5: [590, 306], R6: [712, 306], R7: [838, 306]
};
const FE = { R1: ['Test Z', 'pnorm, qnorm'], R2: ['Student', 't.test(x, mu)'], R3: ['χ² à n ddl', 'pchisq, qchisq'], R4: ['χ² à n − 1 ddl', 'sigma.test'],
  R5: ['Fisher', 'var.test'], R6: ['Student', 'var.equal = TRUE'], R7: ['Welch', 't.test (défaut)'] };
const ARCS = [['racine', 'p1'], ['racine', 'p2'], ['p1', 'moy1'], ['p1', 'var1'], ['p2', 'var2'], ['p2', 'moy2'], ['moy1', 'sc'], ['moy1', 'si'], ['var1', 'mc'], ['var1', 'mi'],
  ['moy2', 'eg'], ['moy2', 'di'], ['sc', 'R1'], ['si', 'R2'], ['mc', 'R3'], ['mi', 'R4'], ['var2', 'R5'], ['eg', 'R6'], ['di', 'R7']];
const CHEMINS = { R1: ['racine', 'p1', 'moy1', 'sc', 'R1'], R2: ['racine', 'p1', 'moy1', 'si', 'R2'], R3: ['racine', 'p1', 'var1', 'mc', 'R3'], R4: ['racine', 'p1', 'var1', 'mi', 'R4'],
  R5: ['racine', 'p2', 'var2', 'R5'], R6: ['racine', 'p2', 'moy2', 'eg', 'R6'], R7: ['racine', 'p2', 'moy2', 'di', 'R7'], moy1: ['racine', 'p1', 'moy1'], var1: ['racine', 'p1', 'var1'], moy2: ['racine', 'p2', 'moy2'] };
function noeudA(id, on) {
  const [x, y, t] = NA[id], w = Math.max(76, t.length * 7.6 + 22);
  return `<g><rect x="${x - w / 2}" y="${y - 14}" width="${w}" height="28" rx="14" fill="${on ? ROSE_F : '#fff'}" stroke="${on ? ROSE : '#b8c3d8'}" stroke-width="${on ? 3 : 2}"/>${T(x, y + 5, t, 13.5, ENCRE, 800)}</g>`;
}
function feuilleA(id, on, vu = []) {
  const [x, y] = NA[id], [t, s] = FE[id];
  return `<g data-k="${id}">${vu.includes(id) ? `<rect x="${x - 64}" y="${y - 32}" width="128" height="64" rx="18" fill="#ffd84d" opacity=".7"/>` : ''}<rect class="cadre" x="${x - 58}" y="${y - 26}" width="116" height="52" rx="12" fill="${on ? ROSE : '#f4f7fc'}" stroke="${on ? ROSE : '#9aa6bd'}" stroke-width="2.5"/>`
    + T(x, y - 4, t, 14, on ? '#fff' : ENCRE, 800) + T(x, y + 15, s, 11, on ? '#fff' : '#33415f', 600, D.MONO) + '</g>';
}
const brancheA = (a, b, on) => {
  const [x1, y1] = NA[a], [x2, y2] = NA[b];
  return `<path d="M${x1} ${y1 + 14}L${x2} ${y2 - (b in FE ? 26 : 14)}" stroke="${on ? ROSE : '#c3cde0'}" stroke-width="${on ? 4 : 2.5}" stroke-linecap="round"/>`;
};
/* o.chemin : feuille (ou 'moy2') dont on allume le chemin, pas à pas si o.anim ; o.vu : feuilles surlignées */
async function arbre(S, o = {}) {
  const ch = o.chemin ? CHEMINS[o.chemin] : [], vu = o.vu || [];
  let h = ARCS.map(([a, b]) => brancheA(a, b, false)).join('');
  Object.keys(NA).forEach(id => { h += id in FE ? feuilleA(id, false, vu) : noeudA(id, false); });
  h += T(450, 382, 'Toutes les feuilles supposent des données gaussiennes : shapiro.test d\'abord (monde 4).', 13, GRIS, 600);
  const g = S.dessine(`<g>${h}</g>`);
  if (!ch.length) { if (o.anim) await S.apparait(g, 700); return; }
  for (let i = 0; i < ch.length; i++) {
    const id = ch[i];
    const el = S.dessine(`<g>${i ? brancheA(ch[i - 1], id, true) : ''}${id in FE ? feuilleA(id, true, vu) : noeudA(id, true)}</g>`);
    if (o.anim) await S.apparait(el, 260);
  }
}

/* trois petits graphiques côte à côte : H₁ « < », « > », « ≠ » (data-k less, greater, two) */
function troisSens(S, o) {
  const P = [['less', 'H₁ « &lt; »', '"less"'], ['greater', 'H₁ « &gt; »', '"greater"'], ['two', 'H₁ « ≠ »', '"two.sided"']];
  let h = '';
  P.forEach(([k, titre, nom], i) => {
    const x0 = 18 + i * 292, on = o.vu === k;
    const R = APD.repere({ x: x0 + 18, y: 110, w: 236, h: 180, de: o.de, a: o.a, ymax: o.ymax, grad: o.grad });
    const z = o.zones[k].map(([u, v]) => R.aire(o.f, u, v, { couleur: o.couleur || ROUGE, opacite: 0.45 })).join('');
    h += `<g data-k="${k}"><rect class="cadre" x="${x0}" y="14" width="272" height="356" rx="16" fill="${on ? '#fdf2f8' : '#fff'}" stroke="${on ? ROSE : '#d6deee'}" stroke-width="${on ? 3 : 2}"/>`
      + T(x0 + 136, 44, (o.titres || [])[i] || titre, 16, ENCRE, 800) + T(x0 + 136, 70, nom, 14, ROSE, 700, D.MONO)
      + R.svg + z + R.courbe(o.f) + (o.obs != null ? R.marque(o.obs, { couleur: ENCRE, ep: 2.5, pointille: false, haut: 150 }) : '')
      + (o.etiq ? T(x0 + 136, 352, o.etiq[k], 16, ROSE, 800) : '') + '</g>';
  });
  return S.dessine(`<g>${h}</g>`);
}

/* =====================================================================
   Niveau 1 · Moyenne, σ connu — cadre, trois formes de H₁, loi de m̂, règles de décision avec u_p = qnorm(p),
   α/2 en bilatéral, calcul en R, région critique, statistique Z, p-valeur, conclusion, erreur de seconde espèce, piège.
   S6b, partie 1 (cellules 2 à 7). Exemple : set.seed(30), n = 40, m0 = 10, σ = 2, rnorm(n, mean = 10.8, sd = sigma).
   Vérifié en R : m̂ = 10,3816645, seuil 0,6197950, z = 1,2069292, p = 0,2274594 ; unilatéral 0,1137297.
   Le notebook affiche 9,8433115, z = −0,4954925, p = 0,6202525 (autre état du générateur) : signalé à l'étape 7.
   ===================================================================== */
const X1 = [8.22, 10.10, 9.76, 13.35, 14.45, 7.78, 11.02, 9.28, 9.46, 11.35, 8.75, 7.16, 9.46, 10.68, 12.56, 11.34, 10.76, 9.75, 7.98, 7.13,
  10.48, 12.31, 8.98, 12.40, 13.78, 8.61, 9.73, 7.96, 8.31, 11.26, 7.35, 12.03, 12.25, 10.72, 11.23, 14.34, 11.24, 11.86, 15.14, 4.93];
const CODE_Z = ['set.seed(30)', 'alpha <- 0.05', 'n <- 40', 'm0 <- 10', 'sigma <- 2', 'x <- rnorm(n, mean = 10.8, sd = sigma)', 'm_hat <- mean(x)',
  'seuil <- sigma / sqrt(n) * qnorm(1 - alpha/2)', 'c(moyenne = m_hat, ecart_a_m0 = abs(m_hat - m0), seuil = seuil)'];
const SORTIE_Z = ['   moyenne ecart_a_m0      seuil ', '10.3816645  0.3816645  0.6197950 '];
const CODE_ZP = ['z <- (m_hat - m0) / (sigma / sqrt(n))', 'c(z = z, p_value = 2 * (1 - pnorm(abs(z))))'];
const SORTIE_ZP = ['        z   p_value ', '1.2069292 0.2274594 '];
const NORMZ = { f: NORM, de: -4, a: 4, ymax: 0.45, grad: [-3, -2, -1, 0, 1, 2, 3] };

/* l'axe des valeurs de m̂ : zones de rejet et de conservation (data-k rejG, acc, rejD) */
async function axeMoyenne(S, r, o = {}) {
  const x0 = 60, w = 780, de = 9, a = 11, y = 250, X = v => x0 + (v - de) / (a - de) * w;
  const zone = (u, v, c, k, t) => `<g data-k="${k}"><rect class="cadre" x="${X(u)}" y="${y - 150}" width="${X(v) - X(u)}" height="150" fill="${c}" fill-opacity="${o.vu === k ? 0.32 : 0.14}" stroke="${c}" stroke-width="${o.vu === k ? 3 : 1.5}"/>${T((X(u) + X(v)) / 2, y - 120, t, 15, c, 800)}</g>`;
  let h = zone(9, 9.380, ROUGE, 'rejG', 'rejet de H₀') + zone(9.380, 10.620, VERT, 'acc', 'H₀ conservée') + zone(10.620, 11, ROUGE, 'rejD', 'rejet de H₀')
    + `<path d="M${x0 - 10} ${y}H${x0 + w + 10}" stroke="${GRIS}" stroke-width="2"/>`
    + [[9, '9'], [9.380, '9,380'], [10, 'm₀ = 10'], [10.620, '10,620'], [11, '11']].map(([v, t]) => `<path d="M${X(v)} ${y}v8" stroke="${GRIS}" stroke-width="2"/>` + T(X(v), y + 26, t, 14, '#33415f', 600)).join('')
    + T(450, y + 60, 'valeur de m̂ (moyenne de l\'échantillon)', 14, GRIS, 800)
    + `<path d="M${X(10)} ${y - 150}V${y}" stroke="${ENCRE}" stroke-width="1.5" stroke-dasharray="4 4"/>`;
  S.dessine(`<g>${h}</g>`);
  if (!o.obs) return;
  const g = S.dessine(`<g><path d="M${X(10.382)} ${y - 4}l-11 -20h22z" fill="${ENCRE}"/>${T(X(10.382), y - 32, 'm̂ = 10,382', 16, ENCRE, 800)}</g>`);
  if (o.anim) { const dx = X(10) - X(10.382); await S.tween(900, k => g.setAttribute('transform', `translate(${(dx * (1 - k)).toFixed(1)} 0)`)); }
}
/* loi de m̂ sous H₀ (m = 10) et sous la vraie moyenne 10,8 */
function deuxLois(S, o = {}) {
  const se = 2 / Math.sqrt(40), f0 = x => L.dnorm(x, 10, se), f1 = x => L.dnorm(x, 10.8, se);
  const R = APD.repere({ x: 60, y: 60, w: 780, h: 240, de: 8.8, a: 12, ymax: 1.45, grad: [9, 9.38, 10, 10.62, 11, 11.5], titre: 'valeur de m̂' });
  let s = `<rect x="${R.X(9.38)}" y="${R.base - 250}" width="${R.X(10.62) - R.X(9.38)}" height="250" fill="${VERT}" opacity=".07"/>` + R.svg;
  if (o.beta) s += R.aire(f1, 9.38, 10.62, { couleur: VERT, opacite: 0.45 }) + R.aire(f1, 10.62, 12, { couleur: ROSE, opacite: 0.3 });
  s += R.courbe(f0, { couleur: GRIS, pointille: true }) + R.courbe(f1, { couleur: ROSE })
    + R.texte(9.75, 1.36, 'si m = 10 (H₀)', `font-size="14" font-weight="800" fill="${GRIS}"`) + R.texte(11.25, 1.36, 'si m = 10,8 (la vérité)', `font-size="14" font-weight="800" fill="${ROSE}"`)
    + R.marque(9.38, { couleur: ROUGE, haut: 250, ep: 2 }) + R.marque(10.62, { couleur: ROUGE, haut: 250, ep: 2 })
    + (o.beta ? R.texte(10.48, 0.5, 'β', `font-size="22" font-weight="900" fill="${VERT}"`) + R.texte(11.35, 0.22, 'puissance', `font-size="15" font-weight="800" fill="${ROSE}"`) : '');
  S.dessine(`<g>${s}</g>`);
  return R;
}

const ET1 = [
  { titre: 'La mission', anim: true,
    texte: `Le prof tire <b>40 valeurs</b> d'une loi normale dont l'écart-type est <b>connu : σ = 2</b>. Il affirme que la moyenne vaut <b>m₀ = 10</b>.
      <p>Ta mission : <b>tester H₀ : m = 10</b> contre l'alternative « la moyenne est différente de 10 », au risque <b>α = 5 %</b>, puis rédiger la conclusion.</p>
      <p>C'est le premier des sept tests du cours 5. À la fin, tu sauras aussi ce que le prof t'a caché.</p>`,
    scene: (S, r) => bande(S, X1, { y: 250, de: 4, a: 16, grad: [4, 6, 8, 10, 12, 14, 16], ref: 10, refLabel: 'm₀ = 10 ?', titre: '40 valeurs · σ = 2 connu', anim: r.anim }) },

  { titre: 'Quel test ? Le cadre', source: 'S6b · partie 1',
    texte: 'Avant de calculer, on repère la situation : c\'est elle qui choisit le test.',
    lecon: `<p>Le cours 5 donne un test pour chaque question posée sur des données <b>gaussiennes</b> (qui suivent une loi normale). Le premier : la <b>moyenne</b> d'<b>une</b> population, quand l'écart-type σ est <b>connu</b>.</p>`
      + H.def('Cadre :', 'X suit une loi normale N(m, σ²) ; on observe un échantillon <b>i.i.d.</b> (indépendant et identiquement distribué) de taille n.')
      + H.def('σ connu :', 'σ est <b>donné par l\'énoncé</b> (par exemple par un constructeur) ; il n\'est pas calculé sur les données.')
      + `<p>Que les données soient gaussiennes se vérifie avec <code>shapiro.test</code> (monde 4). L'arbre de la scène range les sept tests du cours ; tu le parcourras en entier au niveau 6.</p>`,
    q: { p: 'Dans la mission, qu\'est-ce qui est connu ?', colonne: true, o: [
      ['σ = 2 ; la moyenne m est inconnue : c\'est elle qu\'on teste', true, 'L\'énoncé donne σ = 2. La valeur 10 n\'est pas la moyenne connue : c\'est ce qu\'affirme H₀, et le test la met à l\'épreuve.'],
      ['m = 10 et σ = 2', false, '10 est la valeur affirmée par le prof (m₀), pas la vraie moyenne m. Si m était connue, il n\'y aurait rien à tester.'],
      ['Rien : il faut tout calculer sur les 40 valeurs', false, 'σ = 2 est donné : on ne l\'estime pas. C\'est ce qui distingue ce test de celui du niveau 2.']] },
    scene: (S, r) => arbre(S, { chemin: r.repondu ? 'R1' : null, anim: r.anim }) },

  { titre: 'Les trois formes de H₁', source: 'S6b · partie 1',
    texte: 'H₀ est toujours une égalité. H₁, elle, dépend de la question posée.',
    lecon: `<p>L'hypothèse nulle porte sur une valeur de référence m₀ :</p>` + APD.f('H<sub>0</sub> : m = m<sub>0</sub>')
      + `<p>L'hypothèse alternative a <b>trois formes</b>, chacune avec son nom dans R (argument <code>alternative</code>, niveau 2) :</p>`
      + H.table(['H₁', 'Nom', 'Dans R'], [['m &lt; m₀', 'unilatéral à gauche', '<code>"less"</code>'], ['m &gt; m₀', 'unilatéral à droite', '<code>"greater"</code>'], ['m ≠ m₀', 'bilatéral', '<code>"two.sided"</code>']])
      + `<p>On rejette H₀ quand l'observation part <b>du côté de H₁</b> : la <b>région critique</b> (les valeurs qui font rejeter H₀, en rouge) est à gauche, à droite ou des deux côtés. Le sens se choisit d'après la question, <b>avant</b> de voir les données.</p>`,
    q: { p: 'La question est : « la moyenne est-elle différente de 10, dans un sens ou dans l\'autre ? ». Quelle H₁ ? (tu peux cliquer sur un graphique)', o: [
      ['m ≠ 10 : bilatéral', true, '« Différente, dans un sens ou dans l\'autre » : un écart des deux côtés doit faire rejeter H₀. La région critique a deux morceaux.', 'two'],
      ['m &gt; 10 : à droite', false, 'Ce serait la question « la moyenne est-elle plus grande que 10 ? ». Ici, un écart vers le bas compte aussi.', 'greater'],
      ['m &lt; 10 : à gauche', false, 'Ce serait la question « plus petite que 10 ? ». Ici, les deux sens comptent.', 'less']] },
    scene: (S, r) => troisSens(S, { ...NORMZ, grad: [-2, 0, 2], vu: r.repondu ? 'two' : null, titres: ['H₁ : m &lt; m₀', 'H₁ : m &gt; m₀', 'H₁ : m ≠ m₀'],
      zones: { less: [[-4, -1.645]], greater: [[1.645, 4]], two: [[-4, -1.96], [1.96, 4]] } }) },

  { titre: 'La moyenne de l\'échantillon', source: 'S6b · partie 1',
    texte: 'Le test regarde la moyenne des 40 valeurs. Comment varie-t-elle ?',
    lecon: H.def('Estimation de m :', 'la moyenne de l\'échantillon, notée <b>m̂</b> (« m chapeau »), en R <code>mean(x)</code>.')
      + `<p>Rappel du cours 3 : sous H₀, m̂ suit une loi normale de moyenne m₀ et d'écart-type σ/√n.</p>`
      + APD.f(`écart-type de m̂ = ${fr('σ', rac('n'))}`)
      + `<p>La moyenne de 40 valeurs varie beaucoup moins qu'une valeur seule : sa courbe (en rose) est bien plus étroite que celle de X (en pointillé).</p>`,
    q: { p: 'Calcule σ/√n pour σ = 2 et n = 40 (trois décimales).', saisie: {
      verifier: APD.nombre(0.316, 0.0006, 'Divise σ = 2 par √40 ≈ 6,325.'), aide: 'un nombre, par exemple 0,5', essai: '0,316',
      ex: '2 / √40 = 2 / 6,325 = 0,316. En R, <code>sigma / sqrt(n)</code> donne 0,3162278.' } },
    scene(S, r) {
      const { R, s } = graphe({ de: 4, a: 16, ymax: 1.45, grad: [4, 6, 8, 10, 12, 14, 16], titre: 'valeurs', courbes: [{ f: x => L.dnorm(x, 10, 2), c: GRIS, pt: true }, { f: x => L.dnorm(x, 10, 2 / Math.sqrt(40)), c: ROSE }] });
      S.dessine(s + R.texte(13.6, 0.3, 'une valeur X : écart-type σ = 2', `font-size="14" font-weight="800" fill="${GRIS}"`)
        + R.texte(12.3, 1.2, `m̂ : écart-type σ/√n${r.repondu ? ' = 0,316' : ''}`, `font-size="15" font-weight="800" fill="${ROSE}"`));
    } },

  { titre: 'La règle de décision', source: 'S6b · partie 1',
    texte: 'Le notebook donne une règle pour chaque forme de H₁.',
    lecon: `<p><b>u<sub>p</sub></b> est le <b>quantile</b> d'ordre p de la loi normale centrée réduite N(0, 1) : la valeur qui laisse une probabilité p à sa gauche. En R, <code>qnorm(p)</code> (monde 1).</p>`
      + H.table(['H₁', 'On choisit H₁ si'], [['m &lt; m₀', `m̂ &lt; m₀ + ${fr('σ', '√n')} u<sub>α</sub>`], ['m &gt; m₀', `m̂ &gt; m₀ + ${fr('σ', '√n')} u<sub>1−α</sub>`], ['m ≠ m₀', `|m̂ − m₀| &gt; ${fr('σ', '√n')} u<sub>1−α/2</sub>`]])
      + `<p>La loi N(0, 1) est symétrique autour de 0. D'où le rappel du notebook :</p>` + APD.f('u<sub>α</sub> = −u<sub>1−α</sub>'),
    q: { p: 'À α = 5 %, u<sub>α</sub> = qnorm(0.05) = −1,645. Que vaut u<sub>1−α</sub> = qnorm(0.95) ?', o: [
      ['1,645', true, 'u<sub>α</sub> = −u<sub>1−α</sub> : les deux quantiles sont symétriques autour de 0. 5 % de la courbe est à gauche de −1,645, 5 % à droite de 1,645.'],
      ['−1,645', false, 'C\'est u<sub>0,05</sub>. u<sub>0,95</sub> laisse 95 % de la courbe à sa gauche : il est de l\'autre côté de 0, donc positif.'],
      ['0,95', false, '0,95 est l\'ordre du quantile (la probabilité à gauche), pas le quantile. qnorm transforme 0,95 en une valeur de l\'axe.']] },
    scene(S, r) {
      const { R, s } = graphe({ ...NORMZ, titre: 'loi N(0, 1)', zones: [{ de: -4, a: -1.645 }, { de: 1.645, a: 4, c: BLEU }],
        marques: [{ v: -1.645, label: 'u₀,₀₅ = −1,645', couleur: ROUGE, haut: 170, dx: -50 }, { v: 1.645, label: r.repondu ? 'u₀,₉₅ = 1,645' : 'u₀,₉₅ = ?', couleur: BLEU, haut: 170, dx: 50 }] });
      S.dessine(s + R.texte(-2.5, 0.06, '5 %', `font-size="16" font-weight="800" fill="${ROUGE}"`) + R.texte(2.5, 0.06, '5 %', `font-size="16" font-weight="800" fill="${BLEU}"`));
    } },

  { titre: 'Pourquoi α/2 en bilatéral', source: 'S6b · partie 1',
    texte: 'Notre test est bilatéral. Son quantile n\'est pas celui d\'un test unilatéral.',
    lecon: `<p>En bilatéral, la région critique a <b>deux morceaux</b>, un de chaque côté. Pour que leur probabilité totale sous H₀ soit α, chacun reçoit <b>α/2</b>.</p>`
      + APD.f('α = 5 % → 2,5 % à gauche + 2,5 % à droite')
      + `<p>Le quantile utilisé est donc u<sub>1−α/2</sub> = u<sub>0,975</sub>, plus grand que u<sub>0,95</sub> = 1,645 du test unilatéral.</p>`,
    q: { p: 'Écris l\'appel R qui donne u<sub>1−α/2</sub> pour α = 0,05.', saisie: {
      verifier: APD.codeR(['qnorm(0.975)', 'qnorm(1 - 0.05/2)', 'qnorm(1 - alpha/2)', 'qnorm(p = 0.975)', 'qnorm(0.025, lower.tail = FALSE)', 'qnorm(1 - 0.025)'],
        'La fonction des quantiles de la loi normale est qnorm ; l\'ordre vaut 1 − α/2 = 0,975.'),
      aide: 'qnorm(…)', essai: 'qnorm(0.975)',
      ex: '<code>qnorm(0.975)</code> renvoie 1,959964 : 97,5 % de la courbe est à gauche de 1,96, et 2,5 % à droite.' } },
    scene(S, r) {
      const { R, s } = graphe({ ...NORMZ, titre: 'loi N(0, 1)', zones: [{ de: -4, a: -1.96 }, { de: 1.96, a: 4 }],
        marques: [{ v: -1.96, label: r.repondu ? '−1,96' : '', couleur: ROUGE, haut: 170 }, { v: 1.96, label: r.repondu ? '1,96' : 'u₀,₉₇₅', couleur: ROUGE, haut: 170 }] });
      S.dessine(s + R.texte(-2.7, 0.06, 'α/2 = 2,5 %', `font-size="15" font-weight="800" fill="${ROUGE}"`) + R.texte(2.7, 0.06, 'α/2 = 2,5 %', `font-size="15" font-weight="800" fill="${ROUGE}"`)
        + R.texte(0, 0.2, 'H₀ conservée : 95 %', `font-size="16" font-weight="800" fill="${VERT}"`));
    } },

  { titre: 'Le calcul en R', source: 'S6b · partie 1',
    texte: 'Le notebook écrit le test avec trois fonctions : <code>mean</code>, <code>sqrt</code> et <code>qnorm</code>.',
    lecon: APD.r(CODE_Z, SORTIE_Z)
      + `<p><code>seuil</code> = σ/√n × u<sub>0,975</sub> = 0,316 × 1,96 = 0,620. La règle bilatérale compare l'écart entre m̂ et m₀ à ce seuil.</p>`
      + `<p class="m5-note">Remarque sur le notebook : sa sortie affiche moyenne 9,843 (écart 0,157). Elle vient d'un autre état du générateur aléatoire. Les valeurs ci-dessus sont celles du code, exécuté dans R 4.6.1. La conclusion est la même.</p>`,
    q: { p: 'Dans la sortie, quel nombre faut-il comparer au seuil 0,620 ? (tu peux cliquer dans la console)', colonne: true, o: [
      ['0,3816645 (ecart_a_m0)', true, 'C\'est |m̂ − m₀| = |10,382 − 10|, l\'écart entre l\'estimation et la valeur de H₀. La règle bilatérale compare cet écart au seuil.', 'ec'],
      ['10,3816645 (moyenne)', false, 'C\'est m̂ elle-même. La règle ne compare pas m̂ au seuil, mais son écart à m₀ = 10.', 'moy'],
      ['0,05 (alpha)', false, 'α a servi à calculer le seuil (dans qnorm(1 - alpha/2)). On ne compare pas un écart de moyennes à α ; α se compare à une p-valeur (étape 10).', 'al']] },
    async scene(S, r) {
      const cfg = { x: 16, y: 24, w: 600, taille: 13, titre: 'Console R · test Z bilatéral', lignes: CODE_Z.map(l => '> ' + l).concat(SORTIE_Z) };
      const p = consoleR(S, cfg, false, [zoneConsole(cfg, 10, 0, 10, 'moy'), zoneConsole(cfg, 10, 11, 21, 'ec', r.repondu), zoneConsole(cfg, 1, 2, 15, 'al')]);
      await p;
      if (!r.repondu) return;
      const sc = 300, b = v => `<rect x="650" width="${(v * sc).toFixed(1)}" height="30" rx="6"`;
      const g = S.dessine(`<g>${T(760, 100, 'La règle bilatérale', 16, ENCRE, 800)}
        ${T(650, 140, '|m̂ − m₀| = 0,382', 15, ENCRE, 800, 'text-anchor="start"')}${b(0.382)} y="150" fill="${ROSE}"/>
        ${T(650, 216, 'seuil = 0,620', 15, ENCRE, 800, 'text-anchor="start"')}${b(0.620)} y="226" fill="${GRIS}"/>
        ${T(760, 300, '0,382 &lt; 0,620', 18, VERT, 900)}</g>`);
      if (r.anim) await S.apparait(g, 500);
    } },

  { titre: 'La région critique', source: 'S6b · partie 1',
    texte: 'Traduisons la règle en zones sur l\'axe des valeurs de m̂.',
    lecon: H.def('Région critique :', 'l\'ensemble des valeurs de l\'observation pour lesquelles on rejette H₀.')
      + `<p>Ici, on rejette si |m̂ − 10| &gt; 0,620, c'est-à-dire si</p>` + APD.f('m̂ &lt; 10 − 0,620 = 9,380   ou   m̂ &gt; 10 + 0,620 = 10,620')
      + `<p>Entre les deux, on conserve H₀.</p>`,
    q: { p: 'Où tombe m̂ = 10,382 ? (clique sur la zone)', o: [
      ['Entre 9,380 et 10,620 : on conserve H₀', true, '0,382 &lt; 0,620 : m̂ reste dans la zone verte. L\'écart à 10 n\'est pas assez grand pour rejeter H₀.', 'acc'],
      ['Au-delà de 10,620 : on rejette H₀', false, 'Il faudrait m̂ &gt; 10,620. Or 10,382 &lt; 10,620.', 'rejD'],
      ['En dessous de 9,380 : on rejette H₀', false, 'm̂ = 10,382 est au-dessus de 10, loin de 9,380.', 'rejG']] },
    scene: (S, r) => axeMoyenne(S, r, { obs: true, anim: r.anim && r.repondu, vu: r.repondu ? 'acc' : null }) },

  { titre: 'La statistique Z', source: 'S6b · partie 1',
    texte: 'Même test, autre écriture : on ramène tout à la loi N(0, 1).',
    lecon: `<p>On <b>centre</b> et on <b>réduit</b> m̂. La <b>statistique de test</b> Z suit, sous H₀, la loi N(0, 1), quels que soient m₀, σ et n :</p>`
      + APD.f(`Z = ${fr('m̂ − m<sub>0</sub>', 'σ / √n')} ~ N(0, 1) sous H<sub>0</sub>`)
      + `<p>En bilatéral, on rejette H₀ si |Z| &gt; u<sub>1−α/2</sub> = 1,96. Ici :</p>` + APD.f(`z = ${fr('10,382 − 10', '0,316')} = 1,207`),
    q: { p: 'Écris en R le calcul de z avec les variables m_hat, m0, sigma et n.', saisie: {
      verifier: APD.codeR(['(m_hat - m0) / (sigma / sqrt(n))', '(m_hat - m0) / sigma * sqrt(n)', '(m_hat - m0) * sqrt(n) / sigma', 'sqrt(n) * (m_hat - m0) / sigma',
        '(mean(x) - m0) / (sigma / sqrt(n))', '(m_hat - m0) / (sigma/sqrt(n))'], 'Au numérateur m_hat - m0, au dénominateur sigma / sqrt(n), chacun entre parenthèses.'),
      aide: '(… - …) / (…)', essai: '(m_hat - m0) / (sigma / sqrt(n))',
      ex: 'z = 1,2069. On le compare à 1,96 : |1,207| &lt; 1,96, on conserve H₀, comme avec le seuil sur m̂.' } },
    async scene(S, r) {
      const { R, s } = graphe({ ...NORMZ, titre: 'Z sous H₀ : N(0, 1)', zones: [{ de: -4, a: -1.96 }, { de: 1.96, a: 4 }],
        marques: [{ v: -1.96, label: '−1,96', couleur: ROUGE, haut: 120 }, { v: 1.96, label: '1,96', couleur: ROUGE, haut: 120 }] });
      S.dessine(s + R.texte(-3, 0.05, 'rejet', `font-size="15" font-weight="800" fill="${ROUGE}"`) + R.texte(3, 0.05, 'rejet', `font-size="15" font-weight="800" fill="${ROUGE}"`));
      if (r.repondu) await glisse(S, R, 1.207, { label: 'z = 1,207', haut: 215, anim: r.anim, couleur: ROSE });
    } },

  { titre: 'La p-valeur', source: 'S6b · partie 1',
    texte: 'Dernière façon de décider : la p-valeur, comparée à α.',
    lecon: `<p>Rappel du cours 3 : la <b>p-valeur</b> est la probabilité, sous H₀, d'obtenir une statistique au moins aussi extrême que celle observée. On rejette H₀ si p-valeur &lt; α. En bilatéral, « extrême » compte des deux côtés :</p>`
      + APD.r(CODE_ZP, SORTIE_ZP)
      + `<p><code>pnorm(abs(z))</code> est la probabilité à gauche de |z| ; <code>1 - pnorm(abs(z))</code> celle à droite ; on double pour les deux côtés.</p>`
      + `<p>Unilatéral : le notebook écrit <code>1 - pnorm(abs(z))</code> = 0,114, sans le facteur 2. Selon le sens de H₁, c'est <code>1 - pnorm(z)</code> (« greater ») ou <code>pnorm(z)</code> (« less »).</p>`,
    q: { p: 'Écris l\'expression R de la p-valeur bilatérale à partir de z.', saisie: {
      verifier: APD.codeR(['2 * (1 - pnorm(abs(z)))', '2 * pnorm(-abs(z))', '2 * pnorm(abs(z), lower.tail = FALSE)', '2 * (1 - pnorm(z))', '2 * (1 - pnorm(1.207))', '2 * (1 - pnorm(1.2069292))'],
        'Deux fois la probabilité d\'être au-delà de |z| : 2 * (1 - pnorm(…)).'),
      aide: '2 * (…)', essai: '2 * (1 - pnorm(abs(z)))',
      ex: 'On obtient 0,2275 : si H₀ est vraie, on observerait un |z| au moins aussi grand environ 23 fois sur 100.' } },
    scene(S, r) {
      const { R, s } = graphe({ ...NORMZ, titre: 'Z sous H₀ : N(0, 1)', zones: [{ de: -4, a: -1.207, c: ROSE, op: 0.4 }, { de: 1.207, a: 4, c: ROSE, op: 0.4 }],
        marques: [{ v: -1.96, couleur: ROUGE, haut: 110, ep: 2 }, { v: 1.96, couleur: ROUGE, haut: 110, ep: 2, label: '1,96' }, { v: 1.207, label: 'z = 1,207', couleur: ENCRE, haut: 215, pointille: false, ep: 3 }, { v: -1.207, label: '−1,207', couleur: GRIS, haut: 150 }] });
      S.dessine(s + R.texte(-2.2, 0.07, '0,114', `font-size="16" font-weight="800" fill="${ROSE}"`) + R.texte(2.2, 0.07, '0,114', `font-size="16" font-weight="800" fill="${ROSE}"`)
        + (r.repondu ? R.texte(0, 0.2, 'p = 0,114 + 0,114 = 0,227', `font-size="17" font-weight="900" fill="${ROSE}"`) : ''));
    } },

  { titre: 'Lire et conclure', source: 'S6b · partie 1',
    texte: 'Trois chemins, une seule décision.',
    lecon: `<ul><li>sur m̂ : |m̂ − m₀| = 0,382 &lt; 0,620 ;</li><li>sur Z : |z| = 1,207 &lt; 1,96 ;</li><li>sur la p-valeur : 0,227 &gt; 0,05.</li></ul>`
      + `<p>La conclusion se rédige <b>avec le risque</b>, et sans prétendre prouver H₀ (cours 3) : on dit si l'échantillon permet ou non de rejeter H₀.</p>`,
    q: { p: 'Quelle conclusion écrire ?', colonne: true, o: [
      ['Au risque α = 5 %, on ne peut pas rejeter H₀ : m = 10 (p-valeur 0,23)', true, 'La p-valeur dépasse α : les données ne contredisent pas assez H₀. On ne dit pas qu\'elle est vraie.'],
      ['Au risque α = 5 %, on rejette H₀ : la moyenne n\'est pas 10', false, 'On rejette quand p &lt; α. Ici 0,227 &gt; 0,05.'],
      ['On a prouvé que m = 10', false, 'Conserver H₀ n\'est pas la prouver (cours 3) : l\'échantillon ne la contredit simplement pas assez.']] },
    async scene(S, r) {
      await consoleR(S, { x: 40, y: 40, w: 520, titre: 'Console R · p-valeur', lignes: CODE_ZP.map(l => '> ' + l).concat(SORTIE_ZP) }, false);
      S.dessine(T(300, 230, 'm̂ : 0,382 &lt; 0,620   ·   Z : 1,207 &lt; 1,96   ·   p : 0,227 &gt; 0,05', 16, ENCRE, 700));
      if (!r.repondu) return;
      const t = S.dessine(APD.tampon(700, 300, 'H₀ CONSERVÉE', VERT));
      if (r.anim) await S.apparait(t, 400);
    } },

  { titre: 'Le secret du prof', source: 'S6b · partie 1',
    texte: 'Relis la ligne qui a créé les données : <code>x &lt;- rnorm(n, mean = 10.8, sd = sigma)</code>.',
    lecon: `<p>La vraie moyenne était <b>10,8</b> : H₁ était vraie ! Le test a pourtant conservé H₀.</p>`
      + `<p>Sur la scène : la loi de m̂ si m = 10 (H₀, en pointillé) et si m = 10,8 (la vérité, en rose). Les traits rouges bornent la zone où l'on conserve H₀. La partie de la courbe rose qui tombe dans cette zone est la probabilité de conserver H₀ alors que H₁ est vraie : <b>β</b> (cours 3). Le niveau 6 la calcule.</p>`,
    q: { p: 'Quelle erreur le test a-t-il commise ?', colonne: true, o: [
      ['Une erreur de seconde espèce : conserver H₀ alors que H₁ est vraie', true, 'Décision « H₀ conservée » alors que m = 10,8 ≠ 10 : c\'est l\'erreur de seconde espèce, de risque β. La page de cours le dit : « une erreur de seconde espèce, vue en direct ».'],
      ['Une erreur de première espèce', false, 'La première espèce, c\'est rejeter H₀ alors qu\'elle est vraie. Ici, on n\'a pas rejeté H₀, et elle était fausse.'],
      ['Aucune : la p-valeur est grande, donc m = 10', false, 'La vraie moyenne était 10,8. Une grande p-valeur dit seulement que les données ne contredisent pas assez H₀.']] },
    async scene(S, r) {
      const R = deuxLois(S, { beta: r.repondu });
      S.dessine(`<g><path d="M${R.X(10.382)} ${R.base - 4}l-10 -18h20z" fill="${ENCRE}"/>${T(R.X(10.382), R.base - 28, 'm̂ = 10,382', 14, ENCRE, 800)}</g>`);
      if (!r.repondu) return;
      const t = S.dessine(APD.tampon(700, 120, 'ERREUR DE 2de ESPÈCE', ROUGE));
      if (r.anim) await S.apparait(t, 400);
    } },

  { titre: 'Le piège : pas de fonction toute faite', source: 'S6b · partie 1',
    texte: 'À l\'examen, comment écrire ce test en R ?',
    lecon: `<p>Fonctions R citées par le notebook pour ce test :</p><ul><li><code>mean(x)</code> : moyenne arithmétique ;</li><li><code>qnorm(p)</code> : calcul de u<sub>p</sub> ;</li><li><code>pnorm(…)</code> : calcul de probabilités, notamment pour β.</li></ul>`
      + `<p>R n'a <b>pas</b> de fonction toute faite pour ce test : on l'écrit soi-même. <code>t.test</code> ne convient pas : il <b>estime</b> σ sur les données au lieu d'utiliser la valeur connue (niveau 2).</p>`,
    q: { p: 'L\'énoncé donne σ = 2 et n = 40. Que tapes-tu pour tester m = 10 en bilatéral ?', colonne: true, o: [
      ['z &lt;- (mean(x) - 10) / (2 / sqrt(40)), puis 2 * (1 - pnorm(abs(z)))', true, 'C\'est le test Z écrit à la main : la statistique avec σ connu, puis sa p-valeur bilatérale avec pnorm.'],
      ['t.test(x, mu = 10)', false, 't.test remplace σ par son estimation et utilise la loi de Student : c\'est le test du niveau 2, pour σ inconnu.'],
      ['pnorm(mean(x), 10, 2)', false, 'L\'écart-type de m̂ est σ/√n = 0,316, pas σ = 2 ; et une p-valeur bilatérale compte les deux côtés.']] },
    scene: (S, r) => consoleR(S, { x: 60, y: 60, w: 560, titre: 'Test Z : écrit à la main', lignes: ['> z <- (mean(x) - 10) / (2 / sqrt(40))', '> 2 * (1 - pnorm(abs(z)))', '[1] 0.2274594'] }, r.anim && r.repondu) },

  { titre: 'Mission accomplie', fin: true,
    texte: 'Tu sais tester une moyenne quand σ est connu, de trois façons qui donnent la même décision.'
      + H.cle('σ connu → statistique <b>Z = (m̂ − m₀)/(σ/√n)</b>, de loi N(0, 1) sous H₀. Bilatéral : on rejette si |z| &gt; <code>qnorm(1 - alpha/2)</code> = 1,96, '
        + 'ou si la p-valeur <code>2 * (1 - pnorm(abs(z)))</code> est &lt; α. Unilatéral : quantile u<sub>α</sub> ou u<sub>1−α</sub>, sans α/2. '
        + 'Pas de fonction R toute faite : <code>mean</code>, <code>qnorm</code>, <code>pnorm</code> (surtout pas <code>t.test</code>). Conserver H₀ n\'est pas la prouver : ici, la vraie moyenne était 10,8.'),
    scene: (S, r) => arbre(S, { chemin: 'R1', anim: r.anim }) }
];
JEU.niveau('m5-n1', {
  titre: 'Moyenne, σ connu', notions: 'statistique Z, qnorm, pnorm, région critique, p-valeur',
  panneauTitre: 'Le dossier',
  description: 'Les 40 valeurs du prof, la loi N(0, 1) avec sa région critique, la console R et l\'arbre des tests gaussiens',
  astuce: 'Lis « Le cours » avant de répondre. Le dossier, à droite, garde ce que tu as établi. Flèches ← → pour avancer ou reculer.',
  panneau: r => dossier(r, ET1, [
    ['data', 'Les données', 'ce qu\'on observe', [[0, 'Échantillon', 'n = 40'], [0, 'Écart-type (connu)', 'σ = 2'], [0, 'Moyenne m', 'inconnue'], [6, 'Estimation', 'm̂ = 10,382']]],
    ['paquet', 'Le test', 'ce qu\'on décide', [[0, 'Risque', 'α = 5 %'], [0, 'H₀', 'm = 10'], [1, 'Test', 'Z (σ connu)'], [2, 'H₁', 'm ≠ 10 (bilatéral)']]],
    ['trame', 'Les calculs', 'R', [[3, 'σ/√n', '0,316'], [5, 'u<sub>0,975</sub>', '1,960'], [6, 'Seuil', '0,620'], [8, 'z', '1,207'], [9, 'p-valeur', '0,227'], [10, 'Décision', 'H₀ conservée']]],
    ['segment', 'Le secret', 'révélé', [[11, 'Vraie moyenne', '10,8'], [11, 'Erreur', 'seconde espèce']]]
  ]),
  etapes: ET1
});

/* =====================================================================
   Niveau 2 · Moyenne, σ inconnu — σ̂, statistique t, loi de Student à n − 1 ddl, quantile qt, t.test, lecture de la sortie,
   calcul à la main (qt, pt : même p-valeur), argument alternative, piège du sens choisi après coup, conclusion.
   S6b, partie 2 (cellules 9 à 11). Exemple : set.seed(31), x <- rnorm(30, mean = 10.7, sd = 2), H0 : m = 10.
   Vérifié en R : t = 2.1291, df = 29, p = 0.04186 ; less 0.9791 ; greater 0.02093 ; t_obs 2.129144, t_crit 2.045230 ;
   2 * (1 - pt(abs(t_obs), df = n - 1)) = 0.04185874 ; qt(0.975, c(5, 10, 29, 100, 1000)) = 2.571, 2.228, 2.045, 1.984, 1.962.
   ===================================================================== */
const X2 = [10.81, 10.33, 13.89, 12.63, 13.71, 9.81, 11.48, 12.54, 8.15, 9.24, 8.56, 10.03, 11.04, 8.61, 8.72, 8.86, 10.61, 12.41, 10.77, 8.85,
  7.41, 10.30, 11.94, 12.22, 10.46, 10.85, 15.38, 10.74, 10.33, 10.62];
const SORTIE_T1 = ['    One Sample t-test', '', 'data:  x', 't = 2.1291, df = 29, p-value = 0.04186', 'alternative hypothesis: true mean is not equal to 10',
  '95 percent confidence interval:', ' 10.02798 11.39174', 'sample estimates:', 'mean of x ', ' 10.70986 '];
const CODE_TM = ['n <- length(x)', 'm_hat <- mean(x)', 'sigma_hat <- sqrt(var(x))', 't_obs <- (m_hat - 10) / (sigma_hat / sqrt(n))', 't_crit <- qt(1 - alpha/2, df = n - 1)', 'c(t_observe = t_obs, t_critique = t_crit)'];
const STU29 = { f: DT(29), de: -4, a: 4, ymax: 0.45, grad: [-3, -2, -1, 0, 1, 2, 3] };

const ET2 = [
  { titre: 'La mission', anim: true,
    texte: `Le prof tire <b>30 valeurs</b> d'une loi normale. Cette fois, l'énoncé ne donne <b>pas σ</b> : on n'a que les données.
      <p>Ta mission : <b>tester H₀ : m = 10</b> contre <b>H₁ : m ≠ 10</b>, au risque <b>α = 5 %</b>, avec la fonction <code>t.test</code>, puis vérifier le résultat à la main.</p>`,
    scene: (S, r) => bande(S, X2, { y: 250, de: 4, a: 16, grad: [4, 6, 8, 10, 12, 14, 16], ref: 10, refLabel: 'm₀ = 10 ?', titre: '30 valeurs · σ inconnu', anim: r.anim }) },

  { titre: 'Quand σ est inconnu', source: 'S6b · partie 2',
    texte: 'C\'est le cas le plus courant : on ne connaît pas l\'écart-type de la population.',
    lecon: `<p>Lorsque σ est inconnu, le notebook dit : <b>on utilise son estimation σ̂</b> et la <b>loi de Student à n − 1 degrés de liberté</b>.</p>`
      + H.def('σ̂ :', 'l\'écart-type estimé sur l\'échantillon, en R <code>sqrt(var(x))</code> : la racine de la variance estimée <code>var(x)</code>.')
      + `<p>Le cadre ne change pas : une population gaussienne, un test sur sa moyenne.</p>`,
    q: { p: 'Pourquoi ne peut-on pas utiliser le test Z du niveau 1 ici ?', colonne: true, o: [
      ['La formule de Z demande σ, que l\'énoncé ne donne pas', true, 'Z = (m̂ − m₀)/(σ/√n) a besoin de la vraie valeur de σ. Sans elle, on l\'estime, et la loi de la statistique change.'],
      ['Parce que n = 30 est trop petit', false, 'La taille de l\'échantillon n\'est pas le critère du cours. Le critère est : σ est-il connu ?'],
      ['Parce que les données ne sont pas gaussiennes', false, 'Elles le sont (rnorm). Les deux tests supposent d\'ailleurs une population gaussienne : seule la connaissance de σ les distingue.']] },
    scene: (S, r) => arbre(S, { chemin: r.repondu ? 'R2' : null, anim: r.anim }) },

  { titre: 'La statistique t', source: 'S6b · partie 2',
    texte: 'On reprend Z, en remplaçant σ par son estimation.',
    lecon: APD.f(`t = ${fr('m̂ − m<sub>0</sub>', 'σ̂ / √n')}`)
      + `<p>Sous H₀, t suit la <b>loi de Student à n − 1 degrés de liberté</b> (ddl, en anglais <i>degrees of freedom</i>, « df »). Le nombre de degrés de liberté est le paramètre de cette loi.</p>`,
    q: { p: 'Avec n = 30 valeurs, combien de degrés de liberté ?', saisie: {
      verifier: APD.nombre(29, 0, 'Le cours dit : n − 1 degrés de liberté.'), aide: 'un nombre entier', essai: '29',
      ex: 'n − 1 = 30 − 1 = 29. R l\'affichera sous la forme <code>df = 29</code>.' } },
    scene(S, r) {
      S.dessine(carteInfo(40, 70, 390, 230, 'σ connu (niveau 1)', [['Z = (m̂ − m₀) / (σ / √n)', 21], ['loi N(0, 1) sous H₀', 17, GRIS], ['σ : donné par l\'énoncé', 16, GRIS, 600]], { pas: 42 })
        + carteInfo(470, 70, 390, 230, 'σ inconnu (ce niveau)', [[`t = (m̂ − m₀) / (<tspan fill="${ROSE}">σ̂</tspan> / √n)`, 21], [`Student à ${r.repondu ? '29' : 'n − 1'} ddl sous H₀`, 17, ROSE], ['σ̂ = sqrt(var(x)) : estimé', 16, GRIS, 600]], { pas: 42, bord: ROSE, ep: 3 })
        + D.fleche(435, 185, 465, 185, { couleur: ROSE }));
    } },

  { titre: 'La loi de Student', source: 'S6b · partie 2',
    texte: 'Pourquoi une autre loi que la loi normale ?',
    lecon: `<p>Remplacer σ par σ̂ ajoute une incertitude : σ̂ varie d'un échantillon à l'autre. La <b>loi de Student</b> en tient compte : une loi en cloche, symétrique autour de 0, <b>plus étalée</b> que la loi normale. Elle s'en rapproche quand n grandit.</p>`
      + `<p>Ses quantiles, notés <b>t<sub>d;p</sub></b>, s'obtiennent avec <code>qt(p, d)</code>. Ils sont plus grands que ceux de la loi normale :</p>`
      + H.table(['ddl', '5', '10', '29', '100', '1000', 'N(0, 1)'], [['quantile 0,975', '2,571', '2,228', '2,045', '1,984', '1,962', '1,960']]),
    q: { p: 'Pourquoi qt(0.975, 29) = 2,045 est-il plus grand que qnorm(0.975) = 1,960 ?', colonne: true, o: [
      ['σ est estimé : cette incertitude élargit la loi, il faut un écart plus grand pour rejeter H₀', true, 'C\'est une question de révision du notebook. Avec σ̂ au lieu de σ, la statistique varie davantage : le seuil s\'éloigne de 0.'],
      ['Parce que le test est unilatéral', false, 'Les deux quantiles sont d\'ordre 0,975 : on compare deux tests bilatéraux. La différence vient de la loi, pas du sens.'],
      ['Parce que la loi de Student est décalée vers la droite', false, 'Elle est symétrique autour de 0, comme N(0, 1). Elle est plus étalée, pas décalée.']] },
    scene(S, r) {
      const { R, s } = graphe({ de: -4, a: 4, ymax: 0.45, grad: [-3, -2, -1, 0, 1, 2, 3], courbes: [{ f: DT(5), c: '#f9a8d4', ep: 3, pt: true }, { f: NORM, c: BLEU }, { f: DT(29), c: ROSE }],
        marques: r.repondu ? [{ v: 1.96, label: '1,960', couleur: BLEU, haut: 90, dx: -28 }, { v: 2.045, label: '2,045', couleur: ROSE, haut: 130, dx: 30 }] : [] });
      S.dessine(s + T(640, 90, 'loi normale N(0, 1)', 14, BLEU, 800, 'text-anchor="start"') + T(640, 114, 'Student, 29 ddl', 14, ROSE, 800, 'text-anchor="start"')
        + T(640, 138, 'Student, 5 ddl (plus étalée)', 14, '#db2777', 800, 'text-anchor="start"'));
    } },

  { titre: 'La règle de décision', source: 'S6b · partie 2',
    texte: 'La règle du niveau 1, avec σ̂ et un quantile de Student.',
    lecon: `<p>Test bilatéral : on choisit H₁ si</p>` + APD.f(`|m̂ − m<sub>0</sub>| &gt; ${fr('σ̂', '√n')} t<sub>n−1;1−α/2</sub>`)
      + `<p>C'est la même chose que |t| &gt; t<sub>n−1;1−α/2</sub>. Pour les tests unilatéraux, on utilise t<sub>n−1;α</sub> (à gauche) ou t<sub>n−1;1−α</sub> (à droite). En R : <code>qt(p, df = n - 1)</code>.</p>`,
    q: { p: 'Écris l\'appel R du quantile t<sub>29;0,975</sub>.', saisie: {
      verifier: APD.codeR(['qt(0.975, 29)', 'qt(0.975, df = 29)', 'qt(1 - alpha/2, df = n - 1)', 'qt(1 - alpha/2, n - 1)', 'qt(1 - 0.05/2, 29)', 'qt(1 - 0.05/2, df = 29)',
        'qt(0.975, n - 1)', 'qt(0.975, df = n - 1)', 'qt(p = 0.975, df = 29)', 'qt(0.025, 29, lower.tail = FALSE)', 'qt(0.025, df = 29, lower.tail = FALSE)'],
        'Fonction qt : d\'abord l\'ordre 0,975, puis les degrés de liberté.'),
      aide: 'qt(…)', essai: 'qt(0.975, df = 29)',
      ex: '<code>qt(0.975, df = 29)</code> renvoie 2,04523 : on rejette H₀ si |t| &gt; 2,045.' } },
    scene(S, r) {
      const { R, s } = graphe({ ...STU29, titre: 't sous H₀ : Student, 29 ddl', zones: [{ de: -4, a: -2.045 }, { de: 2.045, a: 4 }],
        marques: [{ v: -2.045, label: r.repondu ? '−2,045' : '', couleur: ROUGE, haut: 150 }, { v: 2.045, label: r.repondu ? '2,045' : 't₂₉;₀,₉₇₅', couleur: ROUGE, haut: 150 }] });
      S.dessine(s + R.texte(-2.9, 0.05, '2,5 %', `font-size="15" font-weight="800" fill="${ROUGE}"`) + R.texte(2.9, 0.05, '2,5 %', `font-size="15" font-weight="800" fill="${ROUGE}"`));
    } },

  { titre: 't.test', source: 'S6b · partie 2',
    texte: 'Ici, R a une fonction toute faite.',
    lecon: APD.r(['set.seed(31)', 'x <- rnorm(30, mean = 10.7, sd = 2)', 't.test(x, mu = 10, alternative = "two.sided")'])
      + `<ul><li><code>x</code> : l'échantillon ;</li><li><code>mu</code> : la valeur m₀ de H₀ ;</li><li><code>alternative</code> : la forme de H₁, <code>"two.sided"</code>, <code>"less"</code> ou <code>"greater"</code> ; sans rien préciser, c'est <code>"two.sided"</code>.</li></ul>`,
    q: { p: 'Écris l\'appel qui teste H₀ : m = 10 contre H₁ : m ≠ 10 sur l\'échantillon x.', saisie: {
      verifier: APD.codeR(['t.test(x, mu = 10)', 't.test(x, mu = 10, alternative = "two.sided")'], 'Fonction t.test : l\'échantillon x, puis mu = 10.'),
      aide: 't.test(…)', essai: 't.test(x, mu = 10)',
      ex: 'Les deux écritures sont justes : <code>"two.sided"</code> est la valeur par défaut. La sortie s\'affiche dans la console.' } },
    scene: (S, r) => consoleR(S, { x: 40, y: 30, w: 540, titre: 'Console R', lignes: r.repondu ? ['> t.test(x, mu = 10, alternative = "two.sided")', ...SORTIE_T1] : ['> '] }, r.anim && r.repondu) },

  { titre: 'Lire la sortie', source: 'S6b · partie 2',
    texte: 'La sortie de t.test contient tout ce qu\'il faut pour conclure.',
    lecon: H.table(['Ligne', 'Sens'], [['<code>t = 2.1291</code>', 'la statistique t observée'], ['<code>df = 29</code>', 'les degrés de liberté, n − 1'], ['<code>p-value = 0.04186</code>', 'la p-valeur'],
      ['<code>alternative hypothesis</code>', 'le rappel de H₁ : m ≠ 10'], ['<code>mean of x</code>', 'm̂ = 10,71']])
      + `<p>Les lignes « confidence interval » ne servent pas à la décision dans ce cours.</p>`,
    q: { p: 'Au risque α = 5 %, quelle décision ? (tu peux cliquer dans la console)', colonne: true, o: [
      ['p-value = 0,04186 &lt; 0,05 : on rejette H₀', true, 'On compare la p-valeur à α : 0,042 &lt; 0,05, donc on choisit H₁ : m ≠ 10.', 'p'],
      ['t = 2,1291 &gt; 0,05 : on rejette H₀', false, '2,1291 est la statistique t, pas une probabilité : on la compare au quantile 2,045, pas à α. La p-valeur est sur la même ligne, après « p-value = ».', 't'],
      ['df = 29 &gt; 0,05 : on rejette H₀', false, 'df = 29 donne les degrés de liberté de la loi de Student. Ce n\'est pas une probabilité.', 'df']] },
    scene(S, r) {
      const cfg = { x: 40, y: 30, w: 540, titre: 'Console R', lignes: ['> t.test(x, mu = 10, alternative = "two.sided")', ...SORTIE_T1] };
      return consoleR(S, cfg, false, [zoneConsole(cfg, 4, 0, 10, 't'), zoneConsole(cfg, 4, 12, 19, 'df'), zoneConsole(cfg, 4, 21, 38, 'p', r.repondu)]);
    } },

  { titre: 'Le même test à la main', source: 'S6b · partie 2',
    texte: 'Le notebook refait le calcul avec les formules. Le résultat doit être le même.',
    lecon: APD.r(CODE_TM, [' t_observe t_critique ', '  2.129144   2.045230 '])
      + APD.f(`t = ${fr('10,710 − 10', '1,826 / √30')} = 2,129 &gt; 2,045`)
      + `<p>On rejette H₀, comme t.test. La p-valeur se calcule avec <code>pt</code> (fonction citée par le notebook) : deux fois la probabilité, sous la loi de Student à 29 ddl, d'être au-delà de |t|. On retrouve <b>exactement</b> celle de t.test.</p>`,
    q: { p: 'Écris la p-valeur bilatérale à la main, avec pt, t_obs et n.', saisie: {
      verifier: APD.codeR(['2 * (1 - pt(abs(t_obs), df = n - 1))', '2 * (1 - pt(abs(t_obs), n - 1))', '2 * (1 - pt(t_obs, df = n - 1))', '2 * (1 - pt(t_obs, n - 1))',
        '2 * (1 - pt(abs(t_obs), 29))', '2 * (1 - pt(abs(t_obs), df = 29))', '2 * (1 - pt(t_obs, 29))', '2 * (1 - pt(t_obs, df = 29))', '2 * pt(-abs(t_obs), df = n - 1)',
        '2 * pt(-abs(t_obs), n - 1)', '2 * pt(-abs(t_obs), 29)', '2 * pt(-abs(t_obs), df = 29)', '2 * pt(abs(t_obs), 29, lower.tail = FALSE)',
        '2 * pt(abs(t_obs), df = n - 1, lower.tail = FALSE)', '2 * (1 - pt(2.129144, 29))', '2 * (1 - pt(2.1291, 29))'],
        'Comme au niveau 1 avec pnorm : 2 * (1 - pt(…)), et la loi de Student a besoin de ses degrés de liberté.'),
      aide: '2 * (1 - pt(…))', essai: '2 * (1 - pt(abs(t_obs), df = n - 1))',
      ex: 'R renvoie 0,04185874 : la p-valeur de t.test (0,04186). La fonction et le calcul à la main sont le même test.' } },
    async scene(S, r) {
      const { R, s } = graphe({ ...STU29, titre: 't sous H₀ : Student, 29 ddl', zones: [{ de: -4, a: -2.129, c: ROSE, op: 0.45 }, { de: 2.129, a: 4, c: ROSE, op: 0.45 }],
        marques: [{ v: -2.045, couleur: ROUGE, haut: 110, ep: 2 }, { v: 2.045, couleur: ROUGE, haut: 110, ep: 2, label: '2,045', dx: -30 }] });
      S.dessine(s + R.texte(-3, 0.06, '0,021', `font-size="15" font-weight="800" fill="${ROSE}"`) + R.texte(3, 0.06, '0,021', `font-size="15" font-weight="800" fill="${ROSE}"`)
        + (r.repondu ? R.texte(0, 0.2, 'p = 2 × 0,021 = 0,042', `font-size="17" font-weight="900" fill="${ROSE}"`) : ''));
      await glisse(S, R, 2.129, { label: 't = 2,129', haut: 215, dx: 30, anim: r.anim && r.repondu });
    } },

  { titre: 'Le sens du test', source: 'S6b · partie 2',
    texte: 'Sur les mêmes données, le notebook lance les trois versions du test.',
    lecon: H.table(['alternative', 'H₁', 'p-value'], [['<code>"two.sided"</code>', 'm ≠ 10', '0.04186'], ['<code>"less"</code>', 'm &lt; 10', '0.9791'], ['<code>"greater"</code>', 'm &gt; 10', '0.02093']])
      + `<p>t = 2,13 est à droite de 0 : « greater » donne une petite p-valeur (l'aire à droite de t), « less » une grande (l'aire à gauche). La bilatérale est le <b>double de la plus petite</b> des deux : 2 × 0,02093 = 0,04186.</p>`,
    q: { p: 'Écris l\'appel pour tester H₀ : m = 10 contre H₁ : m &gt; 10.', saisie: {
      verifier: APD.codeR(['t.test(x, mu = 10, alternative = "greater")'], 'Même appel que tout à l\'heure, avec alternative = "greater".'),
      aide: 't.test(…)', essai: 't.test(x, mu = 10, alternative = "greater")',
      ex: 'p-value = 0.02093. Mais attention : ce sens doit avoir été choisi <b>avant</b> de voir les données (étape suivante).' } },
    scene: (S, r) => troisSens(S, { ...STU29, grad: [-2, 0, 2], obs: 2.129, couleur: ROSE, vu: r.repondu ? 'greater' : null,
      zones: { less: [[-4, 2.129]], greater: [[2.129, 4]], two: [[-4, -2.129], [2.129, 4]] }, etiq: { less: 'p = 0,9791', greater: 'p = 0,02093', two: 'p = 0,04186' } }) },

  { titre: 'Le piège : choisir le sens après coup', source: 'S6b · partie 2',
    texte: 'La p-valeur « greater » est deux fois plus petite. Tentant…',
    lecon: `<p>Le sens du test se décide <b>avec les hypothèses</b>, d'après la question posée, <b>avant</b> de regarder les données.</p>`
      + `<p>Choisir « greater » parce qu'on a vu que m̂ &gt; 10 divise la p-valeur par deux sans justification : le risque réel n'est plus α.</p>`,
    q: { p: 'Tu avais prévu un test bilatéral (p = 0,042). Tu vois m̂ = 10,71 &gt; 10 et passes à « greater » (p = 0,021). Est-ce permis ?', colonne: true, o: [
      ['Non : le sens se fixe avant de voir les données', true, 'La question de départ était « différente de 10 ? » : on garde le test bilatéral et sa p-valeur 0,042.'],
      ['Oui : la p-valeur est plus petite, donc le test est meilleur', false, 'Une p-valeur plus petite obtenue en choisissant le côté qui arrange ne vaut rien : le sens a été dicté par les données.'],
      ['Oui, puisque t.test accepte les deux', false, 'R calcule ce qu\'on lui demande. C\'est à toi de choisir H₁ d\'après la question, avant les données.']] },
    async scene(S, r) {
      S.dessine(carteInfo(40, 80, 360, 200, 'prévu avec la question', [['"two.sided"', 20, ROSE, 800, true], ['p = 0,04186', 20]])
        + carteInfo(500, 80, 360, 200, 'après avoir vu m̂ &gt; 10', [['"greater"', 20, ROSE, 800, true], ['p = 0,02093', 20]])
        + D.fleche(405, 180, 495, 180, { couleur: GRIS, label: '?' }));
      if (!r.repondu) return;
      const t = S.dessine(APD.tampon(680, 300, 'INTERDIT', ROUGE));
      if (r.anim) await S.apparait(t, 400);
    } },

  { titre: 'Conclure', source: 'S6b · partie 2',
    texte: 'Rédigeons la conclusion du test bilatéral.',
    lecon: `<p>On écrit le risque, la décision, et les nombres de la sortie :</p><p>« Au risque α = 5 %, on rejette H₀ : la moyenne diffère significativement de 10 (t = 2,13 ; 29 ddl ; p = 0,042). »</p>`
      + `<p>Rappel du cours 3 : une fois la décision prise, une seule erreur est possible. On a rejeté H₀ : seule l'erreur de première espèce est possible.</p>`,
    q: { p: 'Ce rejet peut-il être une erreur ?', colonne: true, o: [
      ['Oui : une erreur de première espèce, de risque α = 5 %', true, 'Rejeter H₀ alors qu\'elle est vraie arrive avec une probabilité α. Ici, les données venaient d\'une moyenne 10,7 : la décision était bonne.'],
      ['Non : la p-valeur est inférieure à 5 %, H₁ est prouvée', false, 'Un test ne prouve rien : même si H₀ est vraie, on la rejette à tort avec une probabilité α.'],
      ['Oui : une erreur de seconde espèce', false, 'La seconde espèce, c\'est conserver H₀ à tort. Ici, on l\'a rejetée : seule l\'erreur de première espèce est possible.']] },
    async scene(S, r) {
      await consoleR(S, { x: 40, y: 40, w: 520, titre: 'Console R', lignes: ['> t.test(x, mu = 10)', 't = 2.1291, df = 29, p-value = 0.04186'] }, false);
      S.dessine(APD.tampon(300, 230, 'H₀ REJETÉE', ROUGE));
      if (!r.repondu) return;
      const g = S.dessine(carteInfo(560, 150, 310, 150, 'le secret du prof', [['rnorm(30, mean = 10.7, …)', 14, ENCRE, 700, true], ['vraie moyenne 10,7 : bonne décision', 15, VERT]]));
      if (r.anim) await S.apparait(g, 400);
    } },

  { titre: 'σ connu ou inconnu ?', source: 'S6b · parties 1-2',
    texte: 'À l\'examen, le choix entre les deux tests de moyenne se lit dans l\'énoncé.',
    lecon: `<ul><li>σ <b>donné</b> (par l'énoncé, par un constructeur…) : test Z, écrit avec <code>pnorm</code> et <code>qnorm</code> ;</li><li>σ <b>non donné</b>, seulement les données : <code>t.test(x, mu = m0)</code>.</li></ul>`,
    q: { p: 'L\'énoncé donne seulement 30 valeurs et demande si leur moyenne vaut 10. Quel test ? (tu peux cliquer sur une feuille)', o: [
      ['Student : t.test(x, mu = 10)', true, 'σ n\'est pas donné : on l\'estime, loi de Student à 29 ddl.', 'R2'],
      ['Le test Z, avec pnorm', false, 'Le test Z demande σ connu. Ici, l\'énoncé ne le donne pas.', 'R1'],
      ['Le khi-deux à n − 1 ddl', false, 'C\'est un test sur la variance (niveau 3). La question porte sur la moyenne.', 'R4']] },
    scene: (S, r) => arbre(S, { chemin: r.repondu ? 'R2' : 'moy1', vu: ['R1', 'R2'], anim: r.anim }) },

  { titre: 'Mission accomplie', fin: true,
    texte: 'Tu sais tester une moyenne quand σ est inconnu, avec t.test et à la main.'
      + H.cle('σ inconnu → <b>t = (m̂ − m₀)/(σ̂/√n)</b>, de loi de Student à <b>n − 1 ddl</b> sous H₀ ; ses quantiles <code>qt(p, n - 1)</code> sont plus grands que ceux de la loi normale. '
        + 'En R : <code>t.test(x, mu = 10, alternative = "two.sided")</code> (ou <code>"less"</code>, <code>"greater"</code>) ; on lit t, df et p-value. '
        + 'À la main : <code>qt</code> pour le seuil, <code>pt</code> pour la p-valeur, même résultat. Le sens du test se choisit avant de voir les données. '
        + 'La puissance de ce test repose sur la loi de Student non centrée (niveau 6).'),
    scene: (S, r) => arbre(S, { chemin: 'R2', anim: r.anim }) }
];
JEU.niveau('m5-n2', {
  titre: 'Moyenne, σ inconnu', notions: 'σ̂, loi de Student, qt, pt, t.test, alternative',
  panneauTitre: 'Le dossier',
  description: 'Les 30 valeurs, la loi de Student comparée à la loi normale, la sortie de t.test et sa région critique',
  astuce: 'Lis « Le cours » avant de répondre. Le dossier, à droite, garde ce que tu as établi. Flèches ← → pour avancer ou reculer.',
  panneau: r => dossier(r, ET2, [
    ['data', 'Les données', 'ce qu\'on observe', [[0, 'Échantillon', 'n = 30'], [0, 'Écart-type σ', 'inconnu'], [6, 'm̂ (mean of x)', '10,710'], [7, 'σ̂ = sqrt(var(x))', '1,826']]],
    ['paquet', 'Le test', 'ce qu\'on décide', [[0, 'H₀', 'm = 10'], [0, 'H₁', 'm ≠ 10'], [0, 'Risque', 'α = 5 %'], [1, 'Test', 'Student (σ inconnu)']]],
    ['trame', 'Les calculs', 'R', [[2, 'ddl', 'n − 1 = 29'], [4, 't<sub>29;0,975</sub>', '2,045'], [6, 't', '2,129'], [6, 'p-valeur', '0,04186'], [7, 'Même p à la main', '0,04185874'], [10, 'Décision', 'H₀ rejetée']]]
  ]),
  etapes: ET2
});

/* =====================================================================
   Niveau 3 · Tester une variance — m connue : σ̂² = 1/n Σ(Xi − m)², n σ̂²/σ0² ~ χ²n, bornes qchisq, p-valeur pchisq (fonction de S7) ;
   m inconnue : σ̂² = var(x), (n − 1) σ̂²/σ0² ~ χ²(n−1), pourquoi n − 1, TeachingDemos::sigma.test, lecture de sa sortie.
   S6b, parties 3 et 4 (cellules 12 à 16) ; S7, préparation (test_variance_mu_connue) et exercice 2 (sortie de sigma.test).
   Vérifié en R : seed 32 → 3.698789, 46.234864, bornes 32.357364 et 71.420195, p bilatérale 0.7495396, pchisq 0.3747698 ;
   seed 33 → 4.150193, 50.839870, bornes 31.554916 et 70.222414, p bilatérale 0.8019847.
   sigma.test (TeachingDemos absent) : sortie recopiée du notebook S7 ; recalcul de base 30 * var(data_exo2) / 4 = 11.22285, p = 0.001461114.
   ===================================================================== */
const X3a = [10.04, 12.10, 7.53, 11.65, 11.08, 10.98, 10.68, 8.50, 12.02, 10.75, 11.14, 9.76, 10.49, 9.77, 10.24, 9.36, 13.23, 9.65, 10.12, 12.00,
  9.30, 7.40, 12.25, 10.87, 11.78, 12.12, 11.27, 5.08, 12.36, 11.14, 11.97, 11.42, 8.05, 12.45, 13.73, 12.36, 9.72, 7.09, 11.59, 9.27,
  10.19, 10.20, 7.77, 9.71, 7.90, 6.16, 7.24, 8.52, 8.46, 7.00];
const X3b = [9.67, 9.90, 12.43, 9.62, 4.82, 11.20, 8.19, 11.87, 11.81, 7.36, 10.40, 9.93, 14.50, 10.59, 11.69, 9.96, 9.66, 10.77, 10.29, 8.57,
  8.94, 10.70, 11.74, 11.10, 10.44, 10.56, 11.42, 14.80, 5.59, 7.93, 13.80, 10.37, 9.34, 11.89, 9.46, 13.34, 8.83, 10.33, 10.01, 8.26,
  8.27, 9.54, 13.20, 10.85, 12.02, 11.86, 10.19, 8.39, 14.41, 9.50];
const CODE_V1 = ['set.seed(32)', 'n <- 50', 'm <- 10', 'sigma0_sq <- 4', 'x <- rnorm(n, mean = m, sd = 2.4)', 'sigma2_hat <- mean((x - m)^2)', 'stat <- n * sigma2_hat / sigma0_sq',
  'c(variance_estimee = sigma2_hat, chi2_observe = stat,', '  borne_inf = qchisq(alpha/2, df = n), borne_sup = qchisq(1 - alpha/2, df = n))'];
const SORTIE_V1 = ['variance_estimee     chi2_observe        borne_inf        borne_sup ', '        3.698789        46.234864        32.357364        71.420195 '];
const CODE_V2 = ['set.seed(33)', 'x <- rnorm(50, mean = 10, sd = 2.4)', 'n <- length(x)', 'stat <- (n - 1) * var(x) / sigma0_sq',
  'c(variance_estimee = var(x), chi2_observe = stat,', '  borne_inf = qchisq(alpha/2, df = n - 1), borne_sup = qchisq(1 - alpha/2, df = n - 1))'];
const SORTIE_V2 = ['variance_estimee     chi2_observe        borne_inf        borne_sup ', '        4.150193        50.839870        31.554916        70.222414 '];
/* sortie de TeachingDemos::sigma.test recopiée du notebook S7 (exercice 2) : le package n'est pas installé ici */
const SIGMA_TEST = ['> TeachingDemos::sigma.test(data_exo2, sigmasq = 4,', '+   alternative = "two.sided", conf.level = 0.95)', '    One sample Chi-squared test for variance', '',
  'data:  data_exo2', 'X-squared = 11.223, df = 30, p-value = 0.001461', 'alternative hypothesis: true variance is not equal to 4', '95 percent confidence interval:',
  ' 0.9555582 2.6735757', 'sample estimates:', 'var of data_exo2 ', '         1.49638 '];
const CHI50 = { f: DCHI(50), de: 0, a: 100, ymax: 0.046, grad: [0, 20, 40, 60, 80, 100] };

/* les valeurs dans l'ordre du tirage, avec leur écart à une valeur centrale (traits, ou barres si o.barres) */
function serie(S, vals, o = {}) {
  const x = 70, y = 36, w = 780, h = 270, de = 4, a = 16, c0 = o.centre;
  const X = i => x + (i + 0.5) * w / vals.length, Y = v => y + h - (v - de) / (a - de) * h;
  let s = `<path d="M${x} ${y + h}H${x + w}M${x} ${y}V${y + h}" stroke="${GRIS}" stroke-width="1.5"/>`
    + [4, 7, 10, 13, 16].map(v => `<path d="M${x - 6} ${Y(v)}h6" stroke="${GRIS}" stroke-width="1.5"/>` + T(x - 10, Y(v) + 5, String(v), 13, '#33415f', 400, 'text-anchor="end"')).join('')
    + T(x + w / 2, y + h + 28, 'les 50 valeurs, dans l\'ordre du tirage', 14, GRIS, 700);
  vals.forEach((v, i) => {
    const c = v >= c0 ? ROSE : BLEU;
    s += `<path d="M${X(i).toFixed(1)} ${Y(c0).toFixed(1)}V${Y(v).toFixed(1)}" stroke="${c}" stroke-width="${o.barres ? 9 : 2.5}" opacity="${o.barres ? 0.6 : 0.85}"/>`
      + (o.barres ? '' : `<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="4.5" fill="${c}"/>`);
  });
  s += `<path d="M${x} ${Y(c0)}H${x + w}" stroke="${ENCRE}" stroke-width="2.5" stroke-dasharray="7 5"/>`
    + T(x + w - 4, Y(c0) - 10, o.centreLabel || '', 15, ENCRE, 800, 'text-anchor="end" stroke="#fff" stroke-width="5" paint-order="stroke"')
    + (o.note ? T(x + w / 2, y + 14, o.note, 15, o.noteCouleur || ENCRE, 800, 'stroke="#fff" stroke-width="5" paint-order="stroke"') : '');
  return S.dessine(`<g>${s}</g>`);
}
/* loi du khi-deux avec ses deux bornes ; o.zones cliquables, o.stat glisse */
async function khiDeux(S, r, o) {
  const { R, s } = graphe({ f: DCHI(o.ddl), de: 0, a: 100, ymax: 0.046, grad: [0, 20, 40, 60, 80, 100], titre: o.titre,
    zones: [{ de: 0, a: o.inf }, { de: o.sup, a: 100 }],
    marques: [{ v: o.inf, label: o.etiq ? APD.num(o.inf) : '', couleur: ROUGE, haut: 150, dx: -24 }, { v: o.sup, label: o.etiq ? APD.num(o.sup) : '', couleur: ROUGE, haut: 150, dx: 24 }] });
  let h = s + R.texte(o.inf / 2, 0.006, '2,5 %', `font-size="15" font-weight="800" fill="${ROUGE}"`) + R.texte((o.sup + 100) / 2, 0.006, '2,5 %', `font-size="15" font-weight="800" fill="${ROUGE}"`);
  if (o.cles) h += zoneClic(R, 0, o.inf, 'rejG', o.vu === 'rejG') + zoneClic(R, o.inf, o.sup, 'acc', o.vu === 'acc') + zoneClic(R, o.sup, 100, 'rejD', o.vu === 'rejD');
  S.dessine(`<g>${h}</g>`);
  if (o.stat != null) await glisse(S, R, o.stat, { label: o.statLabel, haut: 215, couleur: ROSE, anim: o.anim, depuis: o.inf });
}

const ET3 = [
  { titre: 'La mission', anim: true,
    texte: `Le prof tire <b>50 valeurs</b> d'une loi normale. Il affirme que leur <b>variance</b> vaut <b>σ₀² = 4</b> (écart-type 2).
      <p>Ta mission : <b>tester H₀ : σ² = 4</b> contre <b>H₁ : σ² ≠ 4</b>, au risque <b>α = 5 %</b>, dans deux cas : d'abord quand la <b>moyenne est connue</b> (m = 10), puis quand elle <b>ne l'est pas</b>.</p>
      <p>Sur la scène, chaque trait est l'écart d'une valeur à m = 10 : la variance mesure la taille de ces écarts.</p>`,
    async scene(S, r) { const g = serie(S, X3a, { centre: 10, centreLabel: 'm = 10' }); if (r.anim) await S.apparait(g, 800); } },

  { titre: 'Le cadre', source: 'S6b · parties 3-4',
    texte: 'On ne teste plus une moyenne, mais une variance.',
    lecon: `<p>On teste la <b>variance</b> σ² d'une population gaussienne :</p>` + APD.f('H<sub>0</sub> : σ² = σ<sub>0</sub>²')
      + `<p>Deux cas, qui ne donnent pas la même loi :</p><ul><li>la moyenne m est <b>connue</b> (donnée par l'énoncé) ;</li><li>m est <b>inconnue</b> : on l'estime par m̂.</li></ul>`,
    q: { p: 'Première partie de la mission, m = 10 donnée : quelle feuille de l\'arbre ? (tu peux cliquer)', o: [
      ['χ² à n ddl', true, 'Une population, la variance, m connue : khi-deux à n degrés de liberté. La suite du niveau explique pourquoi.', 'R3'],
      ['χ² à n − 1 ddl', false, 'C\'est le cas m inconnue, la seconde partie de la mission. Ici, l\'énoncé donne m = 10.', 'R4'],
      ['Student', false, 'Student sert à tester une moyenne. Ici, on teste une variance.', 'R2']] },
    scene: (S, r) => arbre(S, { chemin: r.repondu ? 'R3' : 'var1', anim: r.anim }) },

  { titre: 'L\'estimateur, m connue', source: 'S6b · partie 3',
    texte: 'Quand m est connue, on mesure les écarts directement à m.',
    lecon: `<p>L'estimateur de la variance, quand m est connue, est la moyenne des carrés des écarts à m :</p>`
      + APD.f(`σ̂² = ${fr('1', 'n')} Σ (X<sub>i</sub> − m)²`)
      + `<p>Sur la scène, chaque trait est un écart X<sub>i</sub> − m. En R, « la moyenne de » s'écrit <code>mean</code>, et « au carré » <code>^2</code>.</p>`,
    q: { p: 'Écris l\'appel R de σ̂² pour l\'échantillon x et m = 10.', saisie: {
      verifier: APD.codeR(['mean((x - 10)^2)', 'mean((x - m)^2)', 'mean((10 - x)^2)', 'sum((x - 10)^2) / 50', 'sum((x - m)^2) / n', 'sum((x - 10)^2) / n', 'sum((x - m)^2) / length(x)'],
        'La moyenne (mean) des carrés (^2) des écarts x - 10.'),
      aide: 'mean(…)', essai: 'mean((x - 10)^2)',
      ex: 'Le notebook écrit <code>mean((x - m)^2)</code> ; sur ces 50 valeurs, σ̂² = 3,699.' } },
    scene: (S, r) => serie(S, X3a, { centre: 10, centreLabel: 'm = 10', note: r.repondu ? 'σ̂² = moyenne des carrés des traits = 3,699' : 'σ̂² = moyenne des carrés des traits', noteCouleur: ROSE }) },

  { titre: 'La loi du khi-deux', source: 'S6b · partie 3',
    texte: 'Quelle loi suit la statistique sous H₀ ?',
    lecon: `<p>Prérequis : la somme des carrés de n variables normales centrées réduites indépendantes suit une loi du <b>khi-deux à n degrés de liberté</b>, notée χ²<sub>n</sub>.</p>`
      + `<p>Sous H₀, chaque (X<sub>i</sub> − m)/σ₀ est normale centrée réduite. Donc :</p>`
      + APD.f(`${fr('n σ̂²', 'σ<sub>0</sub>²')} = Σ ${fr('(X<sub>i</sub> − m)²', 'σ<sub>0</sub>²')} ~ χ²<sub>n</sub> sous H<sub>0</sub>`)
      + `<p>Une loi du khi-deux ne prend que des valeurs positives (c'est une somme de carrés) et n'est <b>pas symétrique</b>.</p>`,
    q: { p: 'Avec n = 50 et m connue, combien de degrés de liberté ?', saisie: {
      verifier: APD.nombre(50, 0, 'm connue : la loi a n degrés de liberté.'), aide: 'un nombre entier', essai: '50',
      ex: 'χ²₅₀ : la somme de 50 carrés, et aucun paramètre estimé.' } },
    scene(S, r) {
      const { R, s } = graphe({ ...CHI50, titre: 'valeurs de n σ̂²/σ₀²', courbes: [{ f: DCHI(50), c: ROSE }] });
      S.dessine(s + R.texte(70, 0.038, r.repondu ? 'loi χ²₅₀' : 'loi χ²ₙ', `font-size="18" font-weight="900" fill="${ROSE}"`)
        + R.texte(75, 0.031, 'valeurs positives, courbe non symétrique', `font-size="14" font-weight="700" fill="${GRIS}"`));
    } },

  { titre: 'La région critique', source: 'S6b · partie 3',
    texte: 'Le test est bilatéral : une variance trop petite ou trop grande fait rejeter H₀.',
    lecon: `<p>Règle bilatérale du notebook : on choisit H₁ si</p>`
      + APD.f(`σ̂² &lt; ${fr('σ<sub>0</sub>² χ²<sub>n;α/2</sub>', 'n')}   ou   σ̂² &gt; ${fr('σ<sub>0</sub>² χ²<sub>n;1−α/2</sub>', 'n')}`)
      + `<p>Autrement dit, on rejette si la statistique n σ̂²/σ₀² est sous le quantile χ²<sub>n;α/2</sub> = <code>qchisq(alpha/2, df = n)</code> ou au-dessus de χ²<sub>n;1−α/2</sub>.</p>`
      + `<p>La loi n'étant pas symétrique, les deux bornes ne sont <b>pas à égale distance</b> du centre : pas de valeur absolue comme pour la moyenne.</p>`,
    q: { p: 'Écris l\'appel R de la borne supérieure, χ²<sub>50;0,975</sub>.', saisie: {
      verifier: APD.codeR(['qchisq(0.975, 50)', 'qchisq(0.975, df = 50)', 'qchisq(1 - alpha/2, df = n)', 'qchisq(1 - alpha/2, n)', 'qchisq(1 - 0.05/2, 50)', 'qchisq(1 - 0.05/2, df = 50)',
        'qchisq(0.975, n)', 'qchisq(0.975, df = n)', 'qchisq(0.025, 50, lower.tail = FALSE)', 'qchisq(0.025, df = 50, lower.tail = FALSE)', 'qchisq(p = 0.975, df = 50)'],
        'Fonction qchisq : l\'ordre 0,975, puis df = 50.'),
      aide: 'qchisq(…)', essai: 'qchisq(0.975, df = 50)',
      ex: '71,42. La borne inférieure, <code>qchisq(0.025, df = 50)</code>, vaut 32,36. On rejette H₀ si la statistique sort de l\'intervalle [32,36 ; 71,42].' } },
    scene: (S, r) => khiDeux(S, r, { ddl: 50, inf: 32.357, sup: 71.420, etiq: r.repondu, titre: 'n σ̂²/σ₀² sous H₀ : χ²₅₀' }) },

  { titre: 'Le calcul en R', source: 'S6b · partie 3',
    texte: 'Le code du notebook calcule l\'estimation, la statistique et les deux bornes.',
    lecon: APD.r(CODE_V1, SORTIE_V1) + `<p>(<code>alpha</code> vaut 0.05, défini au début du notebook.)</p>`,
    q: { p: 'La statistique vaut 46,23. Où tombe-t-elle ? (clique sur la zone)', o: [
      ['Entre les deux bornes : on conserve H₀', true, '32,36 &lt; 46,23 &lt; 71,42 : la statistique est dans la zone de conservation. L\'échantillon ne contredit pas σ² = 4.', 'acc'],
      ['Sous la borne inférieure : on rejette H₀', false, 'La borne inférieure est 32,36, et 46,23 est au-dessus.', 'rejG'],
      ['Au-dessus de la borne supérieure : on rejette H₀', false, 'La borne supérieure est 71,42, et 46,23 est en dessous.', 'rejD']] },
    scene: (S, r) => khiDeux(S, r, { ddl: 50, inf: 32.357, sup: 71.420, etiq: true, titre: 'n σ̂²/σ₀² sous H₀ : χ²₅₀', cles: true, vu: r.repondu ? 'acc' : null,
      stat: 46.235, statLabel: '46,23', anim: r.anim && r.repondu }) },

  { titre: 'La p-valeur avec pchisq', source: 'S7 · préparation',
    texte: 'Pour une variance à moyenne connue, R n\'a pas de test tout fait.',
    lecon: `<p>Le plan du notebook S6b le dit : « pas de test disponible sous R » (il cite seulement <code>sigma2.test</code> du package sigma2tools). Le notebook S7 écrit une fonction qui calcule la p-valeur avec <code>pchisq</code> :</p>`
      + H.table(['H₁', 'p-valeur'], [['σ² &lt; σ₀² (« less »)', '<code>pchisq(stat, df = n)</code>'], ['σ² &gt; σ₀² (« greater »)', '<code>pchisq(stat, df = n, lower.tail = FALSE)</code>'], ['σ² ≠ σ₀² (« two.sided »)', '2 × la plus petite des deux']])
      + `<p>Loi non symétrique : en bilatéral, on double la plus petite des deux queues.</p>`,
    q: { p: 'Écris la p-valeur pour H₁ : σ² &lt; 4, avec stat et n.', saisie: {
      verifier: APD.codeR(['pchisq(stat, df = n)', 'pchisq(stat, n)', 'pchisq(stat, 50)', 'pchisq(stat, df = 50)', 'pchisq(46.234864, 50)', 'pchisq(46.23, 50)', 'pchisq(46.23, df = 50)',
        'pchisq(stat, df = n, lower.tail = TRUE)', 'pchisq(q = stat, df = n)'], 'H₁ à gauche : la probabilité d\'être plus petit que stat, pchisq(stat, …).'),
      aide: 'pchisq(…)', essai: 'pchisq(stat, df = n)',
      ex: '0,3748 ; la bilatérale vaut 2 × 0,3748 = 0,7495 &gt; 0,05. Même décision que la région critique : on conserve H₀.' } },
    scene(S, r) {
      const l = ['> sigma2_hat <- mean((x - m)^2)', '> stat <- n * sigma2_hat / sigma0_sq', '> 2 * min(pchisq(stat, df = n), pchisq(stat, df = n, lower.tail = FALSE))', '[1] 0.7495396'];
      return consoleR(S, { x: 30, y: 60, w: 630, taille: 13, titre: 'Console R · m connue', lignes: r.repondu ? l.concat(['> pchisq(stat, df = n)', '[1] 0.3747698']) : l }, r.anim && r.repondu);
    } },

  { titre: 'Quand m est inconnue', source: 'S6b · partie 4',
    texte: 'Seconde partie de la mission : on ne connaît plus m.',
    lecon: `<p>On remplace m par son estimation m̂, et on divise par n − 1 :</p>` + APD.f(`σ̂² = ${fr('1', 'n − 1')} Σ (X<sub>i</sub> − m̂)²`)
      + `<p>C'est la variance que calcule <code>var(x)</code>. Sous H₀ :</p>` + APD.f(`${fr('(n − 1) σ̂²', 'σ<sub>0</sub>²')} ~ χ²<sub>n−1</sub>`)
      + `<p>Pour un test bilatéral, on rejette H₀ dans les deux queues de la loi.</p>`,
    q: { p: 'Avec n = 50 et m inconnue, quelle loi sous H₀ ?', o: [
      ['χ² à 49 ddl', true, 'm est estimée : n − 1 = 49 degrés de liberté.'],
      ['χ² à 50 ddl', false, 'C\'est le cas m connue. Ici, m est remplacée par m̂ : la loi a n − 1 degrés de liberté.'],
      ['Student à 49 ddl', false, 'Student sert pour une moyenne. Pour une variance, c\'est la loi du khi-deux.']] },
    scene(S, r) {
      S.dessine(carteInfo(30, 60, 400, 260, 'm connue (partie 3)', [['σ̂² = 1/n Σ (Xᵢ − m)²', 18], ['n σ̂² / σ₀²', 18], ['~ χ² à n ddl', 18, GRIS]], { pas: 44 })
        + carteInfo(470, 60, 400, 260, 'm inconnue (partie 4)', [['σ̂² = 1/(n − 1) Σ (Xᵢ − m̂)²', 18], ['= var(x)', 17, ROSE, 800, true], ['(n − 1) σ̂² / σ₀²', 18], [r.repondu ? '~ χ² à 49 ddl' : '~ χ² à ? ddl', 18, ROSE]], { pas: 44, bord: ROSE, ep: 3 }));
    } },

  { titre: 'Pourquoi n − 1', source: 'S6b · questions de révision',
    texte: 'D\'où vient le degré de liberté perdu ?',
    lecon: `<p>m̂ est calculée sur les <b>mêmes données</b>. Les écarts X<sub>i</sub> − m̂ ont alors une <b>somme nulle</b> : sur la scène, les barres roses compensent exactement les bleues. Dès qu'on connaît n − 1 écarts, le dernier est fixé.</p>`
      + H.def('À retenir :', 'un paramètre estimé coûte un degré de liberté, comme au cours 4.'),
    q: { p: 'Pourquoi les degrés de liberté du test sur la variance diffèrent-ils selon que m est connue ou non ?', colonne: true, o: [
      ['Estimer m par m̂ impose une somme nulle aux écarts : un degré de liberté est consommé', true, 'C\'est la réponse du cours : on passe de n à n − 1.'],
      ['Parce que var(x) divise par n − 1 au lieu de n', false, 'C\'est une conséquence, pas la raison : on divise par n − 1 justement parce qu\'un degré de liberté est perdu en estimant m.'],
      ['Parce que la loi du khi-deux n\'est pas symétrique', false, 'L\'asymétrie explique les deux bornes différentes, pas le nombre de degrés de liberté.']] },
    scene: (S, r) => serie(S, X3b, { centre: 10.40654, centreLabel: 'm̂ = 10,41', barres: true, note: 'somme des écarts à m̂ = 0' + (r.repondu ? ' : le dernier est fixé par les autres' : '') }) },

  { titre: 'Le calcul en R, m inconnue', source: 'S6b · partie 4',
    texte: 'Nouvel échantillon de 50 valeurs, même H₀ : σ² = 4.',
    lecon: APD.r(CODE_V2, SORTIE_V2) + `<p>31,55 &lt; 50,84 &lt; 70,22 : on conserve H₀.</p>`,
    q: { p: 'Écris la statistique en R, avec n, x et sigma0_sq.', saisie: {
      verifier: APD.codeR(['(n - 1) * var(x) / sigma0_sq', '(n - 1) * var(x) / 4', '49 * var(x) / 4', '49 * var(x) / sigma0_sq', '(length(x) - 1) * var(x) / sigma0_sq',
        'var(x) * (n - 1) / sigma0_sq', '(n-1)*var(x)/sigma0_sq'], '(n - 1) fois var(x), divisé par sigma0_sq.'),
      aide: '(n - 1) * …', essai: '(n - 1) * var(x) / sigma0_sq',
      ex: '50,84, entre 31,55 et 70,22. Avec pchisq à 49 ddl, la p-valeur bilatérale vaut 0,80.' } },
    scene: (S, r) => khiDeux(S, r, { ddl: 49, inf: 31.555, sup: 70.222, etiq: true, titre: '(n − 1) σ̂²/σ₀² sous H₀ : χ²₄₉', stat: r.repondu ? 50.840 : null, statLabel: '50,84', anim: r.anim }) },

  { titre: 'sigma.test, la fonction toute faite', source: 'S7 · exercice 2',
    texte: 'Quand m est inconnue, un package fait le test d\'un coup.',
    lecon: `<p>Le package <b>TeachingDemos</b> fournit <code>sigma.test</code> : le test du khi-deux d'une variance quand la moyenne est inconnue (il l'estime : n − 1 ddl). Syntaxe :</p>`
      + APD.r(['TeachingDemos::sigma.test(x, sigmasq = 4, alternative = "two.sided")'])
      + `<ul><li><code>sigmasq</code> : la valeur σ₀² de H₀, une <b>variance</b> (pas un écart-type) ;</li><li><code>alternative</code> : la forme de H₁, comme pour t.test.</li></ul>`
      + `<p><code>TeachingDemos::</code> appelle la fonction sans charger le package (sinon, <code>library(TeachingDemos)</code> d'abord). Elle utilise n − 1 ddl : elle <b>ne convient pas</b> si m est connue.</p>`,
    q: { p: 'Écris l\'appel sigma.test qui teste H₀ : σ² = 4 contre H₁ : σ² &lt; 4 sur x.', saisie: {
      verifier: APD.codeR(['sigma.test(x, sigmasq = 4, alternative = "less")', 'TeachingDemos::sigma.test(x, sigmasq = 4, alternative = "less")'],
        'sigma.test(x, sigmasq = 4, …) avec alternative = "less" pour une H₁ « plus petit ».'),
      aide: 'sigma.test(…)', essai: 'sigma.test(x, sigmasq = 4, alternative = "less")',
      ex: 'Avec ou sans <code>TeachingDemos::</code> devant, si le package est chargé. « less » : H₁ dit que la variance est plus petite que 4.' } },
    scene(S, r) {
      const appel = `sigma.test(x, sigmasq = 4, alternative = ${r.repondu ? '"less"' : '"two.sided"'})`, cw = 12.04, x0 = 450 - appel.length * cw / 2, cx = (a, b) => x0 + (a + b) / 2 * cw;
      const lab = (a, b, t, c) => `<path d="M${cx(a, b)} 196V236" stroke="${c}" stroke-width="2.5"/><path d="M${x0 + a * cw} 192H${x0 + b * cw}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>` + T(cx(a, b), 262, t, 15, c, 800);
      const fin = appel.length - 1;
      S.dessine(`<g><rect x="30" y="120" width="840" height="60" rx="14" fill="#1e293b"/>${T(450, 160, appel, 20, '#7dd3fc', 700, D.MONO + ' xml:space="preserve"')}`
        + lab(11, 12, 'l\'échantillon', ROSE) + lab(14, 25, 'σ₀² : une variance', BLEU) + lab(27, fin, 'la forme de H₁', VERT)
        + T(450, 330, 'package TeachingDemos · m estimée · n − 1 ddl', 16, GRIS, 800) + '</g>');
    } },

  { titre: 'Lire la sortie de sigma.test', source: 'S7 · exercice 2',
    texte: 'Voici une sortie de sigma.test, tirée du notebook S7.',
    lecon: `<p>Échantillon <code>data_exo2</code>, H₀ : σ² = 4. (Package absent de cette machine : sortie recopiée du notebook S7, recalculée en R de base avec <code>30 * var(data_exo2) / 4</code> = 11,22 et une p-valeur de 0,001461.)</p>`
      + H.table(['Ligne', 'Sens'], [['<code>X-squared</code>', 'la statistique (n − 1) σ̂²/σ₀²'], ['<code>df</code>', 'les degrés de liberté, n − 1'], ['<code>p-value</code>', 'la p-valeur'], ['<code>var of data_exo2</code>', 'σ̂² = var(x)']]),
    q: { p: 'Combien de valeurs dans data_exo2, et que décides-tu au risque 5 % ? (tu peux cliquer dans la console)', colonne: true, o: [
      ['31 valeurs ; on rejette H₀ (p = 0,0015)', true, 'df = n − 1 = 30, donc n = 31 ; 0,0015 &lt; 0,05 : la variance n\'est pas 4 (elle est estimée à 1,50).', 'p'],
      ['30 valeurs ; on rejette H₀', false, 'df = 30 vaut n − 1 : sigma.test estime la moyenne et perd un degré de liberté. Il y a 31 valeurs.', 'df'],
      ['31 valeurs ; on conserve H₀ car 11,22 &lt; 30', false, 'On ne compare pas la statistique à df. On regarde la p-valeur : 0,0015 &lt; 0,05, on rejette.', 'X']] },
    scene(S, r) {
      const cfg = { x: 30, y: 40, w: 600, taille: 13, titre: 'Console R · notebook S7', lignes: SIGMA_TEST };
      return consoleR(S, cfg, false, [zoneConsole(cfg, 5, 0, 18, 'X'), zoneConsole(cfg, 5, 20, 27, 'df'), zoneConsole(cfg, 5, 29, 47, 'p', r.repondu)]);
    } },

  { titre: 'm connue ou inconnue ?', source: 'S6b · parties 3-4',
    texte: 'Le dernier piège du niveau.',
    lecon: H.table(['', 'm connue', 'm inconnue'], [['σ̂²', '1/n Σ (Xᵢ − m)²', '1/(n − 1) Σ (Xᵢ − m̂)² = var(x)'], ['Statistique', 'n σ̂²/σ₀²', '(n − 1) σ̂²/σ₀²'], ['Loi sous H₀', 'χ² à n ddl', 'χ² à n − 1 ddl'],
      ['En R', 'qchisq, pchisq', 'sigma.test, ou qchisq, pchisq']]),
    q: { p: 'L\'énoncé donne x et dit : « la moyenne de la population est m = 10 ; tester σ² = 4 ». Peut-on utiliser sigma.test ?', colonne: true, o: [
      ['Non : sigma.test estime la moyenne (n − 1 ddl) ; ici, on calcule n σ̂²/σ₀² et on utilise pchisq à n ddl', true, 'Le notebook S7 insiste sur ce point : avec m connue, il faut n ddl, donc un calcul à la main.', 'R3'],
      ['Oui : sigma.test fait tous les tests de variance', false, 'sigma.test estime la moyenne et utilise n − 1 ddl. Avec m connue, il faut n ddl.', 'R4'],
      ['Non : il faut var.test', false, 'var.test compare les variances de deux populations (niveau 4). Ici, une seule population.', 'R5']] },
    scene: (S, r) => arbre(S, { chemin: r.repondu ? 'R3' : 'var1', vu: ['R3', 'R4'], anim: r.anim }) },

  { titre: 'Mission accomplie', fin: true,
    texte: 'Tu sais tester la variance d\'une population gaussienne, que sa moyenne soit connue ou non.'
      + H.cle('H₀ : σ² = σ₀². <b>m connue</b> : σ̂² = 1/n Σ(Xᵢ − m)², statistique n σ̂²/σ₀² ~ χ² à <b>n</b> ddl ; pas de fonction R toute faite : <code>qchisq</code> pour les bornes, <code>pchisq</code> pour la p-valeur. '
        + '<b>m inconnue</b> : σ̂² = <code>var(x)</code>, (n − 1) σ̂²/σ₀² ~ χ² à <b>n − 1</b> ddl (un paramètre estimé coûte un degré de liberté) ; <code>sigma.test(x, sigmasq = 4)</code> du package TeachingDemos. '
        + 'Loi non symétrique : deux bornes distinctes, pas de valeur absolue ; en bilatéral, p = 2 × la plus petite queue.'),
    scene: (S, r) => arbre(S, { chemin: 'R4', vu: ['R3'], anim: r.anim }) }
];
JEU.niveau('m5-n3', {
  titre: 'Tester une variance', notions: 'khi-deux à n ou n − 1 ddl, qchisq, pchisq, sigma.test',
  panneauTitre: 'Le dossier',
  description: 'Les écarts des 50 valeurs, la loi du khi-deux avec ses deux bornes, les consoles R et la sortie de sigma.test',
  astuce: 'Lis « Le cours » avant de répondre. Le dossier, à droite, garde ce que tu as établi. Flèches ← → pour avancer ou reculer.',
  panneau: r => dossier(r, ET3, [
    ['data', 'Le test', 'les deux parties', [[0, 'Échantillon', 'n = 50'], [0, 'H₀', 'σ² = 4'], [0, 'H₁', 'σ² ≠ 4'], [0, 'Risque', 'α = 5 %']]],
    ['paquet', 'm connue', 'm = 10 · partie 3', [[2, 'σ̂²', '3,699'], [3, 'Loi', 'χ² à 50 ddl'], [4, 'Bornes', '32,36 et 71,42'], [5, 'Statistique', '46,23'], [5, 'Décision', 'H₀ conservée'], [6, 'p-valeur', '0,7495']]],
    ['trame', 'm inconnue', 'partie 4', [[7, 'Loi', 'χ² à 49 ddl'], [9, 'σ̂² = var(x)', '4,150'], [9, 'Statistique', '50,84'], [9, 'Bornes', '31,55 et 70,22'], [9, 'Décision', 'H₀ conservée']]]
  ]),
  etapes: ET3
});

/* =====================================================================
   Niveau 4 · Deux variances — cadre, rapport des variances, loi de Fisher (deux ddl), région critique qf, propriété
   F(d1; d2; p) = 1/F(d2; d1; 1 − p), var.test, lecture, calcul à la main (qf, pf : même p-valeur), ordre des arguments,
   alternative, conclusion et manque de puissance.
   S6b, partie 5 (cellules 17 à 20). Exemple : set.seed(36), x1 <- rnorm(30, 10, 2), x2 <- rnorm(35, 12, 3).
   Vérifié en R : F = 0.55435, num df 29, denom df 34, p = 0.1087 ; var(x1) = 4.007603, var(x2) = 7.229320 ; bornes 0.4849050 et 2.0206784 ;
   2 * min(pf(...)) = 0.1087222 ; pf(F_obs, 29, 34) = 0.05436108 = p de alternative = "less" ; var.test(x2, x1) : F = 1.8039, p = 0.1087.
   Le notebook affiche F_observe = 0.4004587 dans la cellule « Calcul explicite » : autre état du générateur, signalé à l'étape 9.
   ===================================================================== */
const X4a = [10.62, 11.70, 11.41, 13.40, 7.31, 8.86, 10.12, 7.13, 10.39, 10.05, 9.01, 9.12, 10.92, 12.86, 10.01, 10.27, 12.12, 8.98, 10.64, 9.02,
  13.05, 8.03, 12.88, 7.65, 8.47, 13.44, 6.12, 12.66, 11.51, 9.16];
const X4b = [10.68, 9.73, 16.43, 10.04, 14.72, 8.69, 15.51, 12.62, 13.84, 7.51, 14.25, 11.04, 10.38, 13.98, 12.81, 12.94, 12.32, 18.53, 13.03, 12.31,
  15.06, 12.12, 12.14, 13.36, 9.99, 12.83, 13.64, 4.46, 10.97, 9.75, 12.94, 13.92, 10.47, 12.29, 8.19];
const SORTIE_VT = ['    F test to compare two variances', '', 'data:  x1 and x2', 'F = 0.55435, num df = 29, denom df = 34, p-value = 0.1087',
  'alternative hypothesis: true ratio of variances is not equal to 1', '95 percent confidence interval:', ' 0.2743406 1.1432222', 'sample estimates:', 'ratio of variances ', '         0.5543541 '];
const SORTIE_VT21 = ['    F test to compare two variances', '', 'data:  x2 and x1', 'F = 1.8039, num df = 34, denom df = 29, p-value = 0.1087',
  'alternative hypothesis: true ratio of variances is not equal to 1', '95 percent confidence interval:', ' 0.8747206 3.6451039', 'sample estimates:', 'ratio of variances ', '          1.803901 '];
const CODE_F = ['F_obs <- var(x1) / var(x2)', 'df1 <- length(x1) - 1', 'df2 <- length(x2) - 1', 'c(F_observe = F_obs,', '  borne_inf = qf(alpha/2, df1, df2),', '  borne_sup = qf(1-alpha/2, df1, df2))'];
const FISH = { f: DF(29, 34), de: 0, a: 3, ymax: 1.35, grad: [0, 0.5, 1, 1.5, 2, 2.5, 3] };

const ET4 = [
  { titre: 'La mission', anim: true,
    texte: `Deux échantillons <b>indépendants</b>, tirés de deux lois normales : <b>x1</b> (30 valeurs) et <b>x2</b> (35 valeurs).
      <p>Ta mission : les deux populations ont-elles la <b>même variance</b> ? Teste <b>H₀ : σ₁² = σ₂²</b> contre <b>H₁ : σ₁² ≠ σ₂²</b>, au risque <b>α = 5 %</b>, avec <code>var.test</code>, puis à la main.</p>`,
    async scene(S, r) {
      await bande(S, X4a, { y: 150, de: 4, a: 19, grad: [4, 7, 10, 13, 16, 19], titre: 'x1 · 30 valeurs', anim: r.anim });
      await bande(S, X4b, { y: 320, de: 4, a: 19, grad: [4, 7, 10, 13, 16, 19], couleur: BLEU, titre: 'x2 · 35 valeurs', anim: r.anim });
    } },

  { titre: 'Le cadre', source: 'S6b · partie 5',
    texte: 'Deux populations cette fois : on bascule dans l\'autre moitié de l\'arbre.',
    lecon: `<p>Deux populations <b>indépendantes</b>, X₁ ~ N(m₁, σ₁²) et X₂ ~ N(m₂, σ₂²), de moyennes <b>inconnues</b>, observées sur des échantillons de tailles n₁ et n₂. On compare leurs <b>variances</b> :</p>`
      + APD.f('H<sub>0</sub> : σ<sub>1</sub>² = σ<sub>2</sub>²   contre   H<sub>1</sub> : σ<sub>1</sub>² ≠ σ<sub>2</sub>²'),
    q: { p: 'Quelle feuille de l\'arbre ? (tu peux cliquer)', o: [
      ['Fisher : var.test', true, 'Deux populations, leurs variances : le test de Fisher, avec var.test.', 'R5'],
      ['Student, var.equal = TRUE', false, 'Ce test compare deux moyennes (niveau 5). Ici, on compare des variances.', 'R6'],
      ['χ² à n − 1 ddl', false, 'C\'est le test de la variance d\'une seule population, comparée à une valeur σ₀² (niveau 3).', 'R4']] },
    scene: (S, r) => arbre(S, { chemin: r.repondu ? 'R5' : null, anim: r.anim }) },

  { titre: 'Le rapport des variances', source: 'S6b · partie 5',
    texte: 'Pour comparer deux variances, on ne fait pas une différence : on fait un rapport.',
    lecon: `<p>Le notebook part de ce résultat :</p>` + APD.f(`${fr('σ̂<sub>1</sub>²', 'σ̂<sub>2</sub>²')} · ${fr('σ<sub>2</sub>²', 'σ<sub>1</sub>²')} ~ F<sub>n₁−1, n₂−1</sub>`)
      + `<p>Sous H₀, σ₁² = σ₂² : les deux vraies variances se simplifient. Il reste le <b>rapport des variances estimées</b> :</p>` + APD.f(`F = ${fr('σ̂<sub>1</sub>²', 'σ̂<sub>2</sub>²')}`)
      + `<p>On rejette H₀ quand F est trop petit ou trop grand.</p>`,
    q: { p: 'Si H₀ est vraie, autour de quelle valeur F devrait-il se trouver ?', o: [
      ['1', true, 'Deux estimations de la même variance sont proches : leur rapport est proche de 1. Ici, F = 4,008 / 7,229 = 0,554.'],
      ['0', false, 'On compare par un rapport, pas par une différence : des variances égales donnent un rapport proche de 1.'],
      ['n₁ / n₂', false, 'Les tailles fixent les degrés de liberté, pas le centre du rapport. Des variances égales donnent un rapport proche de 1.']] },
    async scene(S, r) {
      const y0 = 320, k = 28, barre = (x, v, c, t, vt) => `<rect x="${x}" y="${y0 - v * k}" width="120" height="${v * k}" rx="8" fill="${c}" opacity=".75"/>` + T(x + 60, y0 + 26, t, 15, c, 800) + T(x + 60, y0 - v * k - 10, vt, 16, ENCRE, 800);
      S.dessine(`<g><path d="M80 ${y0}H560" stroke="${GRIS}" stroke-width="2"/>${barre(130, 4.008, ROSE, 'σ̂₁² = var(x1)', '4,008')}${barre(330, 7.229, BLEU, 'σ̂₂² = var(x2)', '7,229')}</g>`);
      if (!r.repondu) return;
      const g = S.dessine(carteInfo(600, 110, 270, 180, 'le rapport', [['F = 4,008 / 7,229', 17], ['= 0,554', 22, ROSE, 900], ['à comparer à 1', 15, GRIS]], { pas: 36, bord: ROSE, ep: 3 }));
      if (r.anim) await S.apparait(g, 400);
    } },

  { titre: 'La loi de Fisher', source: 'S6b · partie 5',
    texte: 'Le rapport de deux variances estimées a sa propre loi.',
    lecon: `<p>La <b>loi de Fisher</b> est la loi d'un tel rapport. Elle a <b>deux</b> nombres de degrés de liberté : celui du <b>numérateur</b> (n₁ − 1), puis celui du <b>dénominateur</b> (n₂ − 1). Elle ne prend que des valeurs positives et n'est pas symétrique.</p>`
      + `<p>En R : <code>qf(p, d1, d2)</code> pour les quantiles, <code>pf(q, d1, d2)</code> pour les probabilités (fonctions citées par le notebook).</p>`,
    q: { p: 'Pour n₁ = 30 et n₂ = 35, combien de degrés de liberté au numérateur ?', saisie: {
      verifier: APD.nombre(29, 0, 'Numérateur : n₁ − 1.'), aide: 'un nombre entier', essai: '29',
      ex: 'F à (29, 34) ddl : 29 au numérateur (x1), 34 au dénominateur (x2).' } },
    scene(S, r) {
      const { R, s } = graphe({ ...FISH, titre: 'F sous H₀', marques: [{ v: 1, label: 'F = 1 : variances égales', couleur: VERT, haut: 230 }] });
      S.dessine(s + R.texte(2.2, 0.8, r.repondu ? 'loi de Fisher, (29, 34) ddl' : 'loi de Fisher, (?, 34) ddl', `font-size="17" font-weight="900" fill="${ROSE}"`));
    } },

  { titre: 'La région critique', source: 'S6b · partie 5',
    texte: 'Test bilatéral : un rapport trop petit ou trop grand fait rejeter H₀.',
    lecon: `<p>On rejette H₀ si F sort de l'intervalle formé par les quantiles d'ordre α/2 et 1 − α/2 de la loi de Fisher :</p>`
      + APD.f('[ F<sub>29;34;0,025</sub> ; F<sub>29;34;0,975</sub> ] = [ 0,485 ; 2,021 ]')
      + `<p>Les bornes se calculent avec <code>qf(alpha/2, df1, df2)</code> et <code>qf(1 - alpha/2, df1, df2)</code>. Elles ne sont pas symétriques autour de 1.</p>`,
    q: { p: 'Écris l\'appel R de la borne inférieure, F<sub>29;34;0,025</sub>.', saisie: {
      verifier: APD.codeR(['qf(0.025, 29, 34)', 'qf(alpha/2, df1, df2)', 'qf(0.05/2, 29, 34)', 'qf(alpha/2, 29, 34)', 'qf(0.025, df1, df2)', 'qf(0.025, df1 = 29, df2 = 34)', 'qf(p = 0.025, df1 = 29, df2 = 34)'],
        'Fonction qf : l\'ordre 0,025, puis les ddl du numérateur et du dénominateur.'),
      aide: 'qf(…)', essai: 'qf(0.025, 29, 34)',
      ex: '<code>qf(0.025, 29, 34)</code> renvoie 0,484905.' } },
    scene(S, r) {
      const { R, s } = graphe({ ...FISH, titre: 'F sous H₀ : Fisher (29, 34)', zones: [{ de: 0, a: 0.485 }, { de: 2.021, a: 3 }],
        marques: [{ v: 0.485, label: r.repondu ? '0,485' : '?', couleur: ROUGE, haut: 150, dx: -20 }, { v: 2.021, label: '2,021', couleur: ROUGE, haut: 150 }, { v: 1, couleur: VERT, haut: 230 }] });
      S.dessine(s + R.texte(0.25, 0.08, '2,5 %', `font-size="14" font-weight="800" fill="${ROUGE}"`) + R.texte(2.5, 0.12, '2,5 %', `font-size="14" font-weight="800" fill="${ROUGE}"`));
    } },

  { titre: 'Une propriété de la loi de Fisher', source: 'S6b · partie 5',
    texte: 'Le notebook ajoute une propriété « qui peut être utile ».',
    lecon: APD.f('F<sub>n₁−1; n₂−1; p</sub> = 1 / F<sub>n₂−1; n₁−1; 1−p</sub>')
      + `<p>Inverser le rapport (mettre σ̂₂² au numérateur) <b>échange les deux ddl</b> et change l'ordre p en <b>1 − p</b>.</p>`,
    q: { p: 'Avec cette propriété, qf(0.025, 29, 34) s\'écrit aussi…', o: [
      ['1 / qf(0.975, 34, 29)', true, 'On échange les ddl (34, 29) et on prend 1 − 0,025 = 0,975. R donne bien 0,484905 des deux façons.'],
      ['1 / qf(0.025, 34, 29)', false, 'Il faut aussi changer p en 1 − p : 0,975, pas 0,025.'],
      ['1 / qf(0.975, 29, 34)', false, 'Il faut aussi échanger les degrés de liberté : (34, 29).']] },
    scene: (S, r) => consoleR(S, { x: 60, y: 80, w: 480, titre: 'Console R', lignes: r.repondu ? ['> qf(0.025, 29, 34)', '[1] 0.484905', '> 1 / qf(0.975, 34, 29)', '[1] 0.484905'] : ['> qf(0.025, 29, 34)', '[1] 0.484905'] }, r.anim && r.repondu) },

  { titre: 'var.test', source: 'S6b · partie 5',
    texte: 'R a une fonction toute faite pour le test de Fisher.',
    lecon: APD.r(['set.seed(36)', 'x1 <- rnorm(30, mean = 10, sd = 2)', 'x2 <- rnorm(35, mean = 12, sd = 3)', 'var.test(x1, x2, alternative = "two.sided")'])
      + `<p><code>var.test(x1, x2)</code> fait le test de Fisher : la variance de <b>x1</b> au numérateur. <code>alternative</code> fonctionne comme pour t.test (<code>"two.sided"</code> par défaut).</p>`,
    q: { p: 'Écris l\'appel qui compare les variances de x1 et x2 (bilatéral).', saisie: {
      verifier: APD.codeR(['var.test(x1, x2)', 'var.test(x1, x2, alternative = "two.sided")'], 'Fonction var.test : x1, puis x2.'),
      aide: 'var.test(…)', essai: 'var.test(x1, x2)',
      ex: 'Les deux écritures sont justes (« two.sided » par défaut). La sortie s\'affiche dans la console.' } },
    scene: (S, r) => consoleR(S, { x: 20, y: 30, w: 590, titre: 'Console R', lignes: r.repondu ? ['> var.test(x1, x2, alternative = "two.sided")', ...SORTIE_VT] : ['> '] }, r.anim && r.repondu) },

  { titre: 'Lire la sortie', source: 'S6b · partie 5',
    texte: 'Même structure que la sortie de t.test.',
    lecon: H.table(['Ligne', 'Sens'], [['<code>F = 0.55435</code>', 'le rapport σ̂₁²/σ̂₂²'], ['<code>num df = 29</code>', 'ddl du numérateur, n₁ − 1'], ['<code>denom df = 34</code>', 'ddl du dénominateur, n₂ − 1'],
      ['<code>p-value = 0.1087</code>', 'la p-valeur'], ['<code>ratio of variances</code>', 'encore F']]),
    q: { p: 'Au risque 5 %, quelle décision ? (tu peux cliquer dans la console)', colonne: true, o: [
      ['p-value = 0,1087 &gt; 0,05 : on ne rejette pas l\'égalité des variances', true, '0,1087 &gt; 0,05 : les données ne contredisent pas assez H₀.', 'p'],
      ['F = 0,554 &lt; 1 : les variances sont différentes', false, 'F n\'est jamais exactement 1 : la question est de savoir si l\'écart à 1 est trop grand pour le hasard. C\'est la p-valeur qui le dit : 0,1087 &gt; 0,05.', 'F'],
      ['denom df = 34 &gt; num df = 29 : la variance de x2 est plus grande', false, 'Les ddl viennent des tailles (35 − 1 et 30 − 1), pas des variances.', 'df']] },
    scene(S, r) {
      const cfg = { x: 20, y: 30, w: 590, titre: 'Console R', lignes: ['> var.test(x1, x2, alternative = "two.sided")', ...SORTIE_VT] };
      return consoleR(S, cfg, false, [zoneConsole(cfg, 4, 0, 11, 'F'), zoneConsole(cfg, 4, 13, 39, 'df'), zoneConsole(cfg, 4, 41, 57, 'p', r.repondu)]);
    } },

  { titre: 'À la main : la même p-valeur', source: 'S6b · partie 5',
    texte: 'Le notebook refait le calcul « explicite ».',
    lecon: APD.r(CODE_F, ['F_observe borne_inf borne_sup ', '0.5543541 0.4849050 2.0206784 '])
      + `<p>0,485 &lt; 0,554 &lt; 2,021 : on conserve H₀. Avec <code>pf</code>, on retrouve la p-valeur de var.test : deux fois la plus petite queue.</p>`
      + APD.r(['2 * min(pf(F_obs, df1, df2), pf(F_obs, df1, df2, lower.tail = FALSE))'], ['[1] 0.1087222'])
      + `<p class="m5-note">Remarque sur le notebook : sa cellule « Calcul explicite » affiche F_observe = 0,4004587, alors que var.test, juste au-dessus, donne 0,55435. Cette sortie vient d'un autre état du générateur aléatoire ; recalculée, elle vaut 0,5543541. Avec 0,400 (sous la borne 0,485), on aurait conclu à tort au rejet.</p>`,
    q: { p: 'Écris, avec pf, la probabilité d\'être à gauche de F_obs sous la loi de Fisher (df1, df2).', saisie: {
      verifier: APD.codeR(['pf(F_obs, df1, df2)', 'pf(F_obs, 29, 34)', 'pf(0.5543541, 29, 34)', 'pf(0.55435, 29, 34)', 'pf(0.554, 29, 34)', 'pf(F_obs, df1 = 29, df2 = 34)', 'pf(F_obs, df1, df2, lower.tail = TRUE)'],
        'À gauche : pf(F_obs, …) avec les deux ddl.'),
      aide: 'pf(…)', essai: 'pf(F_obs, df1, df2)',
      ex: '0,0544 : c\'est la plus petite des deux queues. 2 × 0,0544 = 0,1087, la p-valeur de var.test.' } },
    async scene(S, r) {
      const { R, s } = graphe({ ...FISH, titre: 'F sous H₀ : Fisher (29, 34)', zones: [{ de: 0, a: 0.554, c: ROSE, op: 0.45 }],
        marques: [{ v: 0.485, couleur: ROUGE, haut: 120, ep: 2 }, { v: 2.021, couleur: ROUGE, haut: 120, ep: 2, label: '2,021' }] });
      S.dessine(s + R.texte(0.3, 0.12, '0,0544', `font-size="15" font-weight="800" fill="${ROSE}"`)
        + (r.repondu ? R.texte(2, 0.9, 'p = 2 × 0,0544 = 0,1087', `font-size="17" font-weight="900" fill="${ROSE}"`) : ''));
      await glisse(S, R, 0.554, { label: 'F = 0,554', haut: 215, dx: 34, depuis: 1, anim: r.anim && r.repondu });
    } },

  { titre: 'L\'ordre compte', source: 'S6b · partie 5',
    texte: 'Et si l\'on écrit les échantillons dans l\'autre ordre ?',
    lecon: `<p><code>var.test(x1, x2)</code> met la variance de x1 au numérateur ; <code>var.test(x2, x1)</code> met celle de x2. Les degrés de liberté suivent <b>le même ordre</b>. En bilatéral, un rapport trop petit ou trop grand compte de la même façon.</p>`,
    q: { p: 'Que donne var.test(x2, x1) ?', colonne: true, o: [
      ['F = 1,804 (= 1 / 0,554), num df = 34, denom df = 29, même p-valeur', true, 'Le rapport s\'inverse, les ddl s\'échangent. En bilatéral, la p-valeur ne change pas : 0,1087.'],
      ['F = 0,554, num df = 29, denom df = 34', false, 'C\'est var.test(x1, x2). En inversant l\'ordre, le rapport s\'inverse et les ddl s\'échangent.'],
      ['F = 1,804, mais une p-valeur différente', false, 'Le test bilatéral regarde les deux queues : inverser le rapport ne change pas la p-valeur (0,1087).']] },
    scene: (S, r) => consoleR(S, { x: 20, y: 30, w: 590, titre: 'Console R', lignes: r.repondu ? ['> var.test(x2, x1)', ...SORTIE_VT21] : ['> var.test(x2, x1)'] }, r.anim && r.repondu) },

  { titre: 'Unilatéral : alternative', source: 'S6b · partie 5',
    texte: 'Parfois, la question n\'a qu\'un sens : « la variance de x1 est-elle plus grande ? ».',
    lecon: `<p>Comme pour t.test, l'argument <code>alternative</code> donne la forme de H₁ (x1 au numérateur) :</p>`
      + H.table(['H₁', 'alternative'], [['σ₁² ≠ σ₂²', '<code>"two.sided"</code>'], ['σ₁² &lt; σ₂²', '<code>"less"</code>'], ['σ₁² &gt; σ₂²', '<code>"greater"</code>']])
      + `<p>Sur nos données, <code>"less"</code> donnerait p = 0,0544 : c'est <code>pf(F_obs, 29, 34)</code>, la queue de gauche.</p>`,
    q: { p: 'Écris l\'appel qui teste H₀ : σ₁² = σ₂² contre H₁ : σ₁² &gt; σ₂² sur x1 et x2.', saisie: {
      verifier: APD.codeR(['var.test(x1, x2, alternative = "greater")', 'var.test(x2, x1, alternative = "less")'], 'var.test(x1, x2, …) avec alternative = "greater".'),
      aide: 'var.test(…)', essai: 'var.test(x1, x2, alternative = "greater")',
      ex: 'La variance de x1 est au numérateur : « plus grande » donne <code>"greater"</code>. (<code>var.test(x2, x1, alternative = "less")</code> est équivalent.)' } },
    scene: (S, r) => troisSens(S, { ...FISH, grad: [0, 1, 2, 3], vu: r.repondu ? 'greater' : null, titres: ['H₁ : σ₁² &lt; σ₂²', 'H₁ : σ₁² &gt; σ₂²', 'H₁ : σ₁² ≠ σ₂²'],
      zones: { less: [[0, 0.546]], greater: [[1.802, 3]], two: [[0, 0.485], [2.021, 3]] } }) },

  { titre: 'Conclure', source: 'S6b · partie 5',
    texte: 'Rédigeons la conclusion du test bilatéral.',
    lecon: `<p>« Au risque α = 5 %, on ne peut pas rejeter l'égalité des variances (F = 0,554 ; 29 et 34 ddl ; p = 0,11). »</p>`
      + `<p>Relis pourtant le code : <code>sd = 2</code> pour x1, <code>sd = 3</code> pour x2. Les vraies variances (4 et 9) étaient différentes.</p>`,
    q: { p: 'Que s\'est-il passé ?', colonne: true, o: [
      ['Une erreur de seconde espèce : le test a manqué un vrai écart', true, 'H₁ était vraie et on a conservé H₀. La page de cours parle d\'un « manque de puissance » ; le niveau 6 montre comment calculer une puissance.'],
      ['Une erreur de première espèce', false, 'La première espèce, c\'est rejeter H₀ à tort. Ici, on a conservé H₀ alors qu\'elle était fausse.'],
      ['var.test s\'est trompé de calcul', false, 'Le calcul est juste (on l\'a refait à la main). Un test peut conserver H₀ à tort : c\'est le risque β.']] },
    async scene(S, r) {
      S.dessine(APD.tampon(250, 200, 'H₀ CONSERVÉE', VERT));
      if (!r.repondu) return;
      const g = S.dessine(carteInfo(480, 110, 380, 180, 'le secret du prof', [['x1 : sd = 2 → σ₁² = 4', 16, ENCRE, 700, true], ['x2 : sd = 3 → σ₂² = 9', 16, ENCRE, 700, true], ['H₁ était vraie : seconde espèce', 15, ROUGE]], { pas: 34 }));
      if (r.anim) await S.apparait(g, 400);
    } },

  { titre: 'Mission accomplie', fin: true,
    texte: 'Tu sais comparer les variances de deux populations gaussiennes.'
      + H.cle('Deux populations gaussiennes indépendantes, H₀ : σ₁² = σ₂². Statistique <b>F = σ̂₁²/σ̂₂²</b>, de loi de Fisher à (n₁ − 1, n₂ − 1) ddl sous H₀, proche de 1 si H₀ est vraie ; on rejette si F est trop petit ou trop grand. '
        + 'En R : <code>var.test(x1, x2, alternative = "two.sided")</code> ; à la main : <code>qf</code> pour les bornes, <code>pf</code> pour la p-valeur. '
        + 'L\'ordre compte : x1 au numérateur, ddl dans le même ordre. Propriété : F<sub>d1;d2;p</sub> = 1/F<sub>d2;d1;1−p</sub>.'),
    scene: (S, r) => arbre(S, { chemin: 'R5', anim: r.anim }) }
];
JEU.niveau('m5-n4', {
  titre: 'Deux variances', notions: 'rapport F, loi de Fisher, qf, pf, var.test',
  panneauTitre: 'Le dossier',
  description: 'Les deux échantillons, le rapport des variances, la loi de Fisher et ses bornes, la sortie de var.test',
  astuce: 'Lis « Le cours » avant de répondre. Le dossier, à droite, garde ce que tu as établi. Flèches ← → pour avancer ou reculer.',
  panneau: r => dossier(r, ET4, [
    ['data', 'Les données', 'ce qu\'on observe', [[0, 'x1', 'n₁ = 30'], [0, 'x2', 'n₂ = 35'], [2, 'σ̂₁² = var(x1)', '4,008'], [2, 'σ̂₂² = var(x2)', '7,229']]],
    ['paquet', 'Le test', 'ce qu\'on décide', [[0, 'H₀', 'σ₁² = σ₂²'], [0, 'H₁', 'σ₁² ≠ σ₂²'], [0, 'Risque', 'α = 5 %'], [1, 'Test', 'Fisher (var.test)']]],
    ['trame', 'Les calculs', 'R', [[2, 'F', '0,554'], [3, 'ddl', '29 et 34'], [4, 'Bornes', '0,485 et 2,021'], [7, 'p-valeur', '0,1087'], [7, 'Décision', 'H₀ conservée'], [8, 'Même p à la main', '0,1087222']]]
  ]),
  etapes: ET4
});

/* =====================================================================
   Niveau 5 · Deux moyennes — H₀ : m1 = m2 et ses trois alternatives ; variances égales : variance commune, statistique de Student
   à n1 + n2 − 2 ddl, t.test(var.equal = TRUE), lecture, calcul à la main (pt : même p-valeur) ; variances différentes : statistique de Welch,
   ddl ν, t.test(var.equal = FALSE), piège de la valeur par défaut ; choix entre les deux (var.test, remarque méthodologique).
   S6b, partie 6 (cellules 21 à 26) ; S7, exercices 4-5 (démarche et remarque méthodologique).
   Vérifié en R : seed 36 (sd 2 et 2) → t = -3.9015, df = 63, p = 0.000235 ; variance commune 3.578787 ; 2 * (1 - pt(...)) = 0.0002349834 ;
   seed 37 → t = -1.6039, df = 53.481, p = 0.1146 ; ν = 53.48147 ; t.test(x1, x2) sans var.equal donne la même sortie (Welch).
   La cellule ν du notebook (58.84866) est calculée sur les données de 6.1 (seed 36) : signalé à l'étape 9.
   ===================================================================== */
const X5a = X4a;   /* même tirage set.seed(36) : les 30 premières valeurs sont identiques à celles du niveau 4 */
const X5b = [11.12, 10.48, 14.95, 10.69, 13.81, 9.79, 14.34, 12.41, 13.22, 9.01, 13.50, 11.36, 10.92, 13.32, 12.54, 12.63, 12.21, 16.35, 12.69, 12.21,
  14.04, 12.08, 12.09, 12.90, 10.66, 12.55, 13.09, 6.97, 11.31, 10.50, 12.63, 13.28, 10.98, 12.19, 9.46];
const SORTIE_TS = ['    Two Sample t-test', '', 'data:  x1 and x2', 't = -3.9015, df = 63, p-value = 0.000235', 'alternative hypothesis: true difference in means is not equal to 0',
  '95 percent confidence interval:', ' -2.7769801 -0.8958041', 'sample estimates:', 'mean of x mean of y ', ' 10.22957  12.06596 '];
const SORTIE_TW = ['    Welch Two Sample t-test', '', 'data:  x1 and x2', 't = -1.6039, df = 53.481, p-value = 0.1146', 'alternative hypothesis: true difference in means is not equal to 0',
  '95 percent confidence interval:', ' -2.8565659  0.3176841', 'sample estimates:', 'mean of x mean of y ', ' 9.733715 11.003156 '];
const CODE_NU = ['n1 <- length(x1)', 'n2 <- length(x2)', 's1sq <- var(x1)', 's2sq <- var(x2)', 'nu <- (s1sq/n1 + s2sq/n2)^2 /', '      ((s1sq/n1)^2/(n1-1) + (s2sq/n2)^2/(n2-1))', 'nu'];

const ET5 = [
  { titre: 'La mission', anim: true,
    texte: `Deux échantillons <b>indépendants</b> et gaussiens, <b>x1</b> (30 valeurs) et <b>x2</b> (35 valeurs), de variances inconnues.
      <p>Ta mission : les deux populations ont-elles la <b>même moyenne</b> ? Teste <b>H₀ : m₁ = m₂</b> contre <b>H₁ : m₁ ≠ m₂</b>, au risque <b>α = 5 %</b>.</p>
      <p>Le cours distingue deux cas, selon que les variances sont <b>égales</b> ou <b>différentes</b> : tu vas traiter les deux, chacun sur un exemple du notebook.</p>`,
    async scene(S, r) {
      await bande(S, X5a, { y: 150, de: 5, a: 17, grad: [5, 8, 11, 14, 17], titre: 'x1 · 30 valeurs', moy: 10.230, moyLabel: 'm̂₁ = 10,23', anim: r.anim });
      await bande(S, X5b, { y: 320, de: 5, a: 17, grad: [5, 8, 11, 14, 17], couleur: BLEU, titre: 'x2 · 35 valeurs', moy: 12.066, moyLabel: 'm̂₂ = 12,07', anim: r.anim });
    } },

  { titre: 'Le cadre et les trois H₁', source: 'S6b · partie 6',
    texte: 'Deux populations indépendantes, variances inconnues : on compare leurs moyennes.',
    lecon: APD.f('H<sub>0</sub> : m<sub>1</sub> = m<sub>2</sub>')
      + H.table(['H₁', 'alternative'], [['m₁ &lt; m₂', '<code>"less"</code> (à gauche)'], ['m₁ &gt; m₂', '<code>"greater"</code> (à droite)'], ['m₁ ≠ m₂', '<code>"two.sided"</code> (bilatéral)']])
      + `<p>Le notebook insiste : il faut <b>distinguer deux situations</b> selon que les variances sont <b>égales</b> (test de Student) ou <b>différentes</b> (test de Welch).</p>`,
    q: { p: 'On veut savoir si la population 1 a une moyenne plus petite que la population 2. Quelle valeur d\'alternative ?', o: [
      ['"less"', true, 'H₁ : m₁ &lt; m₂, à gauche : « less ». L\'ordre des échantillons dans l\'appel fixe qui est m₁.'],
      ['"greater"', false, '« greater » correspond à H₁ : m₁ &gt; m₂.'],
      ['"two.sided"', false, '« two.sided » teste une différence dans un sens ou dans l\'autre ; ici, un seul sens est demandé.']] },
    scene: (S, r) => arbre(S, { chemin: 'moy2', vu: r.repondu ? ['R6', 'R7'] : [], anim: r.anim }) },

  { titre: 'Variances égales : la variance commune', source: 'S6b · partie 6.1',
    texte: 'Premier cas : les deux populations ont la même variance.',
    lecon: `<p>Chaque échantillon estime alors la même variance. On fait la moyenne des deux estimations, <b>pondérée par leurs degrés de liberté</b> :</p>`
      + APD.f(`σ̂² = ${fr('(n<sub>1</sub> − 1) σ̂<sub>1</sub>² + (n<sub>2</sub> − 1) σ̂<sub>2</sub>²', 'n<sub>1</sub> + n<sub>2</sub> − 2')}`)
      + `<p>Exemple de la partie 6.1 : σ̂₁² = 4,008 (n₁ = 30) et σ̂₂² = 3,213 (n₂ = 35).</p>`,
    q: { p: 'Calcule la variance commune σ̂² (trois décimales).', saisie: {
      verifier: APD.nombre(3.579, 0.002, '(29 × 4,008 + 34 × 3,213) / 63.'), aide: 'un nombre, par exemple 3,5', essai: '3,579',
      ex: '(29 × 4,008 + 34 × 3,213) / 63 = 225,47 / 63 = 3,579 : entre les deux, plus près de σ̂₂², qui a plus de ddl.' } },
    async scene(S, r) {
      const y0 = 320, k = 50, barre = (x, v, c, t, vt) => `<rect x="${x}" y="${y0 - v * k}" width="130" height="${v * k}" rx="8" fill="${c}" opacity=".75"/>` + T(x + 65, y0 + 26, t, 15, c, 800) + T(x + 65, y0 - v * k - 10, vt, 16, ENCRE, 800);
      S.dessine(`<g><path d="M60 ${y0}H840" stroke="${GRIS}" stroke-width="2"/>${barre(100, 4.008, ROSE, 'σ̂₁² · 29 ddl', '4,008')}${barre(330, 3.213, BLEU, 'σ̂₂² · 34 ddl', '3,213')}</g>`);
      if (!r.repondu) return;
      const g = S.dessine(`<g>${barre(600, 3.579, '#7c3aed', 'σ̂² commune · 63 ddl', '3,579')}${D.fleche(470, 180, 590, 180, { couleur: '#7c3aed' })}</g>`);
      if (r.anim) await S.apparait(g, 500);
    } },

  { titre: 'La statistique de Student', source: 'S6b · partie 6.1',
    texte: 'On compare l\'écart des moyennes à ce que le hasard seul produirait.',
    lecon: `<p>Pour un test bilatéral, la décision repose sur</p>` + APD.f(fr('|m̂<sub>1</sub> − m̂<sub>2</sub>|', `σ̂ ${rac('1/n<sub>1</sub> + 1/n<sub>2</sub>')}`))
      + `<p>et sur une <b>loi de Student à n₁ + n₂ − 2 degrés de liberté</b>. Au numérateur, l'écart entre les moyennes ; au dénominateur, ce que vaut cet écart « en moyenne » par le seul hasard.</p>`,
    q: { p: 'Combien de degrés de liberté pour n₁ = 30 et n₂ = 35 ?', saisie: {
      verifier: APD.nombre(63, 0, 'n₁ + n₂ − 2.'), aide: 'un nombre entier', essai: '63',
      ex: '30 + 35 − 2 = 63 : deux moyennes estimées, deux degrés de liberté perdus.' } },
    scene(S, r) {
      S.dessine(carteInfo(90, 60, 720, 260, 'statistique de Student, partie 6.1', [['t = (m̂₁ − m̂₂) / (σ̂ √(1/n₁ + 1/n₂))', 21], ['= (10,230 − 12,066) / (√3,579 × √(1/30 + 1/35))', 18, GRIS], ['= −3,90', 24, ROSE, 900],
        [r.repondu ? 'loi de Student à 63 ddl sous H₀' : 'loi de Student à n₁ + n₂ − 2 ddl sous H₀', 17, ROSE]], { pas: 44, bord: ROSE, ep: 3 }));
    } },

  { titre: 't.test avec var.equal = TRUE', source: 'S6b · partie 6.1',
    texte: 'En R, toujours t.test, avec un argument de plus.',
    lecon: APD.r(['set.seed(36)', 'x1 <- rnorm(30, mean = 10, sd = 2)', 'x2 <- rnorm(35, mean = 12, sd = 2)', 't.test(x1, x2, alternative = "two.sided", var.equal = TRUE)'])
      + `<p>Deux échantillons au lieu d'un, et pas de <code>mu</code>. <code>var.equal = TRUE</code> demande le test de Student, avec la variance commune.</p>`,
    q: { p: 'Écris l\'appel : x1 contre x2, bilatéral, variances égales.', saisie: {
      verifier: APD.codeR(['t.test(x1, x2, var.equal = TRUE)', 't.test(x1, x2, alternative = "two.sided", var.equal = TRUE)'], 't.test(x1, x2, …) avec var.equal = TRUE.'),
      aide: 't.test(…)', essai: 't.test(x1, x2, var.equal = TRUE)',
      ex: 'La console annonce « Two Sample t-test » : c\'est le test de Student à variance commune.' } },
    scene: (S, r) => consoleR(S, { x: 16, y: 30, w: 610, taille: 13, titre: 'Console R', lignes: r.repondu ? ['> t.test(x1, x2, alternative = "two.sided", var.equal = TRUE)', ...SORTIE_TS] : ['> '] }, r.anim && r.repondu) },

  { titre: 'Lire la sortie', source: 'S6b · partie 6.1',
    texte: 'La sortie ressemble à celle du niveau 2.',
    lecon: H.table(['Ligne', 'Sens'], [['<code>t = -3.9015</code>', 'la statistique de Student'], ['<code>df = 63</code>', 'n₁ + n₂ − 2'], ['<code>p-value = 0.000235</code>', 'la p-valeur'], ['<code>mean of x mean of y</code>', 'm̂₁ = 10,23 et m̂₂ = 12,07']]),
    q: { p: 'Quelle décision au risque 5 % ? (tu peux cliquer dans la console)', colonne: true, o: [
      ['p-value = 0,000235 &lt; 0,05 : on rejette H₀, les moyennes diffèrent', true, '0,000235 est bien plus petit que 0,05 : on rejette l\'égalité des moyennes.', 'p'],
      ['t = −3,90 est négatif : on ne peut pas conclure', false, 'Le signe dit seulement que m̂₁ &lt; m̂₂ (10,23 contre 12,07). En bilatéral, on regarde |t| ou la p-valeur.', 't'],
      ['df = 63 : on conserve H₀', false, '63 = 30 + 35 − 2 est le nombre de degrés de liberté, pas une probabilité.', 'df']] },
    scene(S, r) {
      const cfg = { x: 16, y: 30, w: 610, taille: 13, titre: 'Console R', lignes: ['> t.test(x1, x2, alternative = "two.sided", var.equal = TRUE)', ...SORTIE_TS] };
      return consoleR(S, cfg, false, [zoneConsole(cfg, 4, 0, 11, 't'), zoneConsole(cfg, 4, 13, 20, 'df'), zoneConsole(cfg, 4, 22, 40, 'p', r.repondu)]);
    } },

  { titre: 'À la main : la même p-valeur', source: 'S6b · partie 6.1',
    texte: 'La page de cours vérifie le résultat avec les formules.',
    lecon: APD.r(['n1 <- length(x1); n2 <- length(x2)', 's2 <- ((n1 - 1) * var(x1) + (n2 - 1) * var(x2)) / (n1 + n2 - 2)', 't_obs <- (mean(x1) - mean(x2)) / (sqrt(s2) * sqrt(1/n1 + 1/n2))', 'c(variance_commune = s2, t = t_obs)'],
        ['variance_commune                t ', '        3.578787        -3.901535 '])
      + `<p>On retrouve t = −3,90. La p-valeur bilatérale se calcule avec <code>pt</code>, comme au niveau 2, avec 63 ddl.</p>`,
    q: { p: 'Écris la p-valeur bilatérale avec pt, t_obs et 63 degrés de liberté.', saisie: {
      verifier: APD.codeR(['2 * (1 - pt(abs(t_obs), df = 63))', '2 * (1 - pt(abs(t_obs), 63))', '2 * pt(-abs(t_obs), df = 63)', '2 * pt(-abs(t_obs), 63)', '2 * pt(t_obs, 63)', '2 * pt(t_obs, df = 63)',
        '2 * (1 - pt(abs(t_obs), df = n1 + n2 - 2))', '2 * (1 - pt(abs(t_obs), n1 + n2 - 2))', '2 * pt(-abs(t_obs), df = n1 + n2 - 2)', '2 * pt(-abs(t_obs), n1 + n2 - 2)',
        '2 * pt(abs(t_obs), 63, lower.tail = FALSE)', '2 * pt(-3.9015, 63)', '2 * pt(-3.901535, 63)', '2 * (1 - pt(3.9015, 63))'],
        'Comme au niveau 2 : 2 * (1 - pt(abs(t_obs), …)), avec 63 degrés de liberté.'),
      aide: '2 * (1 - pt(…))', essai: '2 * (1 - pt(abs(t_obs), df = 63))',
      ex: 'R renvoie 0,0002349834 : la p-valeur de t.test (0.000235).' } },
    async scene(S, r) {
      const { R, s } = graphe({ f: DT(63), de: -5, a: 5, ymax: 0.45, grad: [-4, -2, 0, 2, 4], titre: 't sous H₀ : Student, 63 ddl', zones: [{ de: -5, a: -1.998 }, { de: 1.998, a: 5 }],
        marques: [{ v: -1.998, label: '−1,998', couleur: ROUGE, haut: 120, dx: 22 }, { v: 1.998, label: '1,998', couleur: ROUGE, haut: 120 }] });
      S.dessine(s + R.texte(3.6, 0.3, 'bornes : qt(0.975, 63)', `font-size="14" font-weight="700" fill="${GRIS}"`)
        + (r.repondu ? R.texte(0, 0.2, 'p = 0,000235 : presque rien au-delà de |t|', `font-size="16" font-weight="900" fill="${ROSE}"`) : ''));
      await glisse(S, R, -3.902, { label: 't = −3,90', haut: 200, couleur: ROSE, anim: r.anim && r.repondu });
    } },

  { titre: 'Variances différentes : Welch', source: 'S6b · partie 6.2',
    texte: 'Second cas : les variances sont différentes.',
    lecon: `<p>Le test de <b>Welch</b> est alors généralement utilisé : chaque échantillon garde <b>sa propre</b> variance.</p>`
      + APD.f(`T = ${fr('m̂<sub>1</sub> − m̂<sub>2</sub>', rac('σ̂<sub>1</sub>²/n<sub>1</sub> + σ̂<sub>2</sub>²/n<sub>2</sub>'))}`)
      + `<p>C'est une solution <b>approximative</b> ; sa puissance n'est pas calculée dans le cadre du cours.</p>`,
    q: { p: 'Quelle différence entre le test de Student à deux échantillons et le test de Welch ?', colonne: true, o: [
      ['Student regroupe les deux échantillons en une variance commune ; Welch garde une variance par échantillon', true, 'C\'est la réponse du notebook (questions de révision). Les ddl changent aussi : n₁ + n₂ − 2 pour Student, ν pour Welch (étape suivante).'],
      ['Student compare des moyennes, Welch des variances', false, 'Les deux comparent des moyennes. Pour comparer des variances, c\'est Fisher (var.test).'],
      ['Welch exige que σ₁ et σ₂ soient connus', false, 'Non : Welch estime σ̂₁² et σ̂₂² sur les données. Seule la façon de les combiner change.']] },
    scene(S, r) {
      S.dessine(carteInfo(30, 70, 400, 230, 'Student · variances égales', [['(m̂₁ − m̂₂) / (σ̂ √(1/n₁ + 1/n₂))', 17], ['σ̂² : une variance commune', 16, GRIS], ['n₁ + n₂ − 2 ddl', 17, ROSE]], { pas: 44 })
        + carteInfo(470, 70, 400, 230, 'Welch · variances différentes', [['(m̂₁ − m̂₂) / √(σ̂₁²/n₁ + σ̂₂²/n₂)', 17], ['une variance par échantillon', 16, GRIS], [r.repondu ? 'ν ddl (étape suivante)' : '? ddl', 17, ROSE]], { pas: 44, bord: ROSE, ep: 3 }));
    } },

  { titre: 'Les degrés de liberté de Welch', source: 'S6b · partie 6.2',
    texte: 'Pour Welch, les degrés de liberté sont approximés par une formule.',
    lecon: APD.f(`ν = ${fr('(σ̂<sub>1</sub>²/n<sub>1</sub> + σ̂<sub>2</sub>²/n<sub>2</sub>)²', `${fr('(σ̂<sub>1</sub>²/n<sub>1</sub>)²', 'n<sub>1</sub> − 1')} + ${fr('(σ̂<sub>2</sub>²/n<sub>2</sub>)²', 'n<sub>2</sub> − 1')}`)}`)
      + `<p>ν n'est en général <b>pas un entier</b>. Sur l'exemple de Welch du notebook (σ̂₁² = 4,699, σ̂₂² = 16,442), le code de la scène donne ν = 53,48.</p>`
      + `<p class="m5-note">Remarque sur le notebook : sa cellule ν affiche 58,85, car elle est exécutée avant le tirage de l'exemple de Welch : c'est le ν des données de la partie 6.1. Sur les données de Welch, on retrouve 53,48, le df de t.test.</p>`,
    q: { p: 'Dans une sortie de t.test, tu lis df = 53.481. Quel test a été fait ?', o: [
      ['Welch', true, 'df non entier : c\'est le ν de Welch. Avec Student, df vaudrait n₁ + n₂ − 2 = 63, un entier.'],
      ['Student avec var.equal = TRUE', false, 'Student a n₁ + n₂ − 2 degrés de liberté, un entier (63 ici).'],
      ['Fisher', false, 'Une sortie de Fisher (var.test) affiche deux ddl, « num df » et « denom df ».']] },
    scene: (S, r) => consoleR(S, { x: 40, y: 50, w: 560, titre: 'Console R · exemple de Welch (set.seed(37))', lignes: CODE_NU.map((l, i) => (i === 5 ? '+ ' : '> ') + l.trim()).concat(['[1] 53.48147']) }, false) },

  { titre: 't.test pour Welch', source: 'S6b · partie 6.2',
    texte: 'Nouvel exemple du notebook, avec des écarts-types 2 et 4.',
    lecon: APD.r(['set.seed(37)', 'x1 <- rnorm(30, mean = 10, sd = 2)', 'x2 <- rnorm(35, mean = 11, sd = 4)', 't.test(x1, x2, alternative = "two.sided", var.equal = FALSE)'])
      + `<p><code>var.equal = FALSE</code> : test de Welch. La sortie s'intitule « Welch Two Sample t-test ».</p>`,
    q: { p: 'Écris l\'appel de Welch : x1 contre x2, bilatéral, en écrivant var.equal.', saisie: {
      verifier: APD.codeR(['t.test(x1, x2, var.equal = FALSE)', 't.test(x1, x2, alternative = "two.sided", var.equal = FALSE)'], 't.test(x1, x2, …) avec var.equal = FALSE.'),
      aide: 't.test(…)', essai: 't.test(x1, x2, var.equal = FALSE)',
      ex: 't = −1,6039 avec df = 53,481 : le ν calculé à l\'étape précédente.' } },
    scene: (S, r) => consoleR(S, { x: 16, y: 30, w: 610, taille: 13, titre: 'Console R', lignes: r.repondu ? ['> t.test(x1, x2, alternative = "two.sided", var.equal = FALSE)', ...SORTIE_TW] : ['> '] }, r.anim && r.repondu) },

  { titre: 'Le piège : la valeur par défaut', source: 'S6b · partie 6.2',
    texte: 'Que fait t.test quand on ne précise rien ?',
    lecon: `<p>Dans <code>t.test</code>, la valeur par défaut est <code>var.equal = FALSE</code>.</p>`,
    q: { p: 'Tu tapes t.test(x1, x2), sans rien d\'autre. Quel test R fait-il ?', o: [
      ['Le test de Welch', true, 'Sans var.equal, R prend var.equal = FALSE : Welch. La console l\'annonce : « Welch Two Sample t-test ».'],
      ['Le test de Student à variance commune', false, 'Pour Student, il faut écrire var.equal = TRUE. Sans rien, c\'est Welch.'],
      ['R refuse : il manque var.equal', false, 'var.equal a une valeur par défaut, FALSE : R fait Welch.']] },
    scene: (S, r) => consoleR(S, { x: 16, y: 30, w: 610, taille: 13, titre: 'Console R', lignes: r.repondu ? ['> t.test(x1, x2)', ...SORTIE_TW] : ['> t.test(x1, x2)'] }, r.anim && r.repondu) },

  { titre: 'Conclure', source: 'S6b · partie 6.2',
    texte: 'Sortie de Welch : t = −1,6039 ; df = 53,481 ; p-value = 0,1146.',
    lecon: `<p>On compare la p-valeur à α, puis on rédige avec le risque, sans prétendre prouver H₀ (cours 3).</p>`,
    q: { p: 'Quelle conclusion au risque 5 % ?', colonne: true, o: [
      ['Au risque 5 %, on ne peut pas rejeter H₀ : m₁ = m₂ (p = 0,11)', true, '0,1146 &gt; 0,05. Pourtant, le code tirait des moyennes 10 et 11 : le test n\'a pas détecté l\'écart, une erreur de seconde espèce.'],
      ['On rejette H₀ : t = −1,60 est négatif', false, 'Le signe dit seulement que m̂₁ &lt; m̂₂. La p-valeur, 0,1146, est plus grande que 0,05.'],
      ['Les deux moyennes sont égales', false, 'Conserver H₀ n\'est pas la prouver. D\'ailleurs, les vraies moyennes étaient 10 et 11.']] },
    async scene(S, r) {
      const { R, s } = graphe({ f: DT(53.48), de: -4, a: 4, ymax: 0.45, grad: [-3, -2, -1, 0, 1, 2, 3], titre: 'T sous H₀ : Student, ν = 53,48 ddl', zones: [{ de: -4, a: -2.005 }, { de: 2.005, a: 4 }],
        marques: [{ v: -2.005, label: '−2,005', couleur: ROUGE, haut: 120, dx: -26 }, { v: 2.005, label: '2,005', couleur: ROUGE, haut: 120 }] });
      S.dessine(s);
      await glisse(S, R, -1.604, { label: 'T = −1,60', haut: 200, couleur: ROSE, anim: r.anim && r.repondu });
      if (r.repondu) S.dessine(APD.tampon(690, 110, 'H₀ CONSERVÉE', VERT));
    } },

  { titre: 'Student ou Welch ?', source: 'S7 · exercices 4-5',
    texte: 'Comment choisir entre les deux tests ?',
    lecon: `<p>Démarche du notebook S7 : d'abord <code>var.test(x1, x2)</code> (niveau 4). S'il rejette l'égalité des variances, test de Welch ; sinon, test de Student (<code>var.equal = TRUE</code>).</p>`
      + `<p><b>Remarque méthodologique du cours</b> : dans une analyse moderne, on préfère souvent Welch directement, plutôt que de choisir après un pré-test d'égalité des variances. Enchaîner deux tests relève du problème des <b>tests multiples</b> (cours 7).</p>`,
    q: { p: 'Pourquoi la comparaison des variances intervient-elle dans le choix du test sur les moyennes ?', colonne: true, o: [
      ['Le test de Student suppose une variance commune ; si les variances diffèrent, il faut Welch', true, 'C\'est la question de révision du notebook. var.test sert à savoir si l\'hypothèse de variance commune tient.'],
      ['Parce que var.test donne aussi la p-valeur des moyennes', false, 'var.test ne parle que des variances (rapport F). La p-valeur des moyennes vient de t.test.'],
      ['Parce que t.test ne fonctionne qu\'après var.test', false, 't.test fonctionne seul (Welch par défaut). Le pré-test sert à choisir var.equal, et le cours rappelle qu\'on peut aller directement à Welch.']] },
    scene(S) {
      const boite = (x, y, w, t, s, c) => `<rect x="${x}" y="${y}" width="${w}" height="74" rx="14" fill="#fff" stroke="${c}" stroke-width="3"/>` + T(x + w / 2, y + 32, t, 16, c, 800, D.MONO) + T(x + w / 2, y + 56, s, 14, GRIS, 700);
      S.dessine(`<g>${boite(40, 150, 240, 'var.test(x1, x2)', 'Fisher, niveau 4', ENCRE)}${boite(530, 50, 330, 't.test(x1, x2, var.equal = TRUE)', 'Student, variance commune', BLEU)}`
        + `${boite(530, 250, 330, 't.test(x1, x2)', 'Welch (var.equal = FALSE)', ROSE)}${D.fleche(285, 175, 525, 95, { couleur: BLEU, label: 'p ≥ α : égalité conservée' })}`
        + `${D.fleche(285, 205, 525, 280, { couleur: ROSE, label: 'p &lt; α : variances différentes' })}`
        + `<path d="M160 230V350H690V330" fill="none" stroke="${GRIS}" stroke-width="2.5" stroke-dasharray="8 6"/>${T(420, 372, 'pratique moderne : souvent Welch directement (tests multiples, cours 7)', 14, GRIS, 700)}</g>`);
    } },

  { titre: 'Mission accomplie', fin: true,
    texte: 'Tu sais comparer les moyennes de deux populations gaussiennes, dans les deux cas du cours.'
      + H.cle('H₀ : m₁ = m₂ ; alternative <code>"less"</code> (m₁ &lt; m₂), <code>"greater"</code>, <code>"two.sided"</code>. '
        + '<b>Variances égales</b> : Student, variance commune ((n₁ − 1)σ̂₁² + (n₂ − 1)σ̂₂²)/(n₁ + n₂ − 2), n₁ + n₂ − 2 ddl, <code>t.test(x1, x2, var.equal = TRUE)</code>. '
        + '<b>Variances différentes</b> : Welch, une variance par échantillon, ddl ν non entier, <code>t.test(x1, x2)</code> (var.equal = FALSE par défaut !). '
        + 'Le choix passe par var.test, ou directement par Welch.'),
    scene: (S, r) => arbre(S, { chemin: 'R7', vu: ['R6'], anim: r.anim }) }
];
JEU.niveau('m5-n5', {
  titre: 'Deux moyennes', notions: 'Student (var.equal = TRUE), Welch, ddl ν, t.test',
  panneauTitre: 'Le dossier',
  description: 'Les deux échantillons et leurs moyennes, la variance commune, les sorties de t.test de Student et de Welch',
  astuce: 'Lis « Le cours » avant de répondre. Le dossier, à droite, garde ce que tu as établi. Flèches ← → pour avancer ou reculer.',
  panneau: r => dossier(r, ET5, [
    ['data', 'Le test', 'les deux cas', [[0, 'x1, x2', 'n₁ = 30, n₂ = 35'], [0, 'Variances', 'inconnues'], [0, 'H₀', 'm₁ = m₂'], [0, 'H₁', 'm₁ ≠ m₂'], [0, 'Risque', 'α = 5 %']]],
    ['paquet', 'Variances égales', 'Student · 6.1', [[2, 'Variance commune', '3,579'], [3, 'ddl', '63'], [5, 't', '−3,90'], [5, 'p-valeur', '0,000235'], [5, 'Décision', 'H₀ rejetée']]],
    ['trame', 'Variances différentes', 'Welch · 6.2', [[8, 'ν', '53,48'], [11, 'T', '−1,60'], [11, 'p-valeur', '0,1146'], [11, 'Décision', 'H₀ conservée']]]
  ]),
  etapes: ET5
});

/* =====================================================================
   Niveau 6 · Quel test gaussien ? — démarche d'un cas pratique (S7), arbre de décision (figure c5-arbre-decision.html),
   énoncés tirés des exemples de S6b (A à E : feuille, appel R), puissance : définition et test Z (pnorm), power.t.test (lecture, type),
   test de variance par la définition (pchisq), tableau de synthèse, pièges.
   S6b, parties 1, 7 et 8 (synthèse) ; S7, introduction et démarche (sans ses exercices, réservés au monde « L'examen »).
   Vérifié en R : puissance du test Z (n = 40, σ = 2, vraie moyenne 10,8) 0.7156166, β = 0.2843834 ;
   power.t.test(n = 30, delta = 0.7, sd = 2, type = "one.sample") → power = 0.4575878 ;
   puissance du test χ² à 50 ddl (σ₀² = 4, vrai σ = 2,4) : 0.489739.
   ===================================================================== */
const CODE_PZ = ['se <- 2 / sqrt(40)', 'seuil <- se * qnorm(0.975)', 'puissance <- pnorm((10 - seuil - 10.8) / se) +', '  1 - pnorm((10 + seuil - 10.8) / se)', 'puissance'];
const CODE_PT = 'power.t.test(n = 30, delta = 0.7, sd = 2, type = "one.sample")';
const SORTIE_PT = ['', '     One-sample t test power calculation ', '', '              n = 30', '          delta = 0.7', '             sd = 2', '      sig.level = 0.05',
  '          power = 0.4575878', '    alternative = two.sided'];
const CODE_PV = ['ratio <- 4 / 2.4^2', 'pchisq(ratio * qchisq(0.025, 50), 50) +', '  pchisq(ratio * qchisq(0.975, 50), 50, lower.tail = FALSE)'];
const RATIO_V = 4 / 5.76;
const F1_V = q => RATIO_V * L.dchisq(RATIO_V * q, 50);   /* densité de Q si σ² = 5,76 : Q·σ₀²/σ₁² suit χ²₅₀ */

/* énoncé en haut, console en bas (étapes « copie ») */
function copie(S, r, lettre, lignes, appel, sortie = []) {
  S.dessine(carteInfo(50, 16, 800, 66 + lignes.length * 30, `Énoncé ${lettre}`, lignes.map(l => [l, 17]), { pas: 30, bord: BLEU, ep: 2.5, couleur: BLEU }));
  return consoleR(S, { x: 50, y: 200, w: 800, taille: 13, titre: 'Console R', lignes: r.repondu ? ['> ' + appel, ...sortie] : ['> '] }, r.anim && r.repondu);
}
/* les cinq étapes de la démarche (S7) */
function demarche(S, vu) {
  const E = [['1', 'Regarder', 'les données'], ['2', 'Normalité', 'shapiro.test'], ['3', 'Choisir le test', 'l\'arbre'], ['4', 'Décider', 'p-valeur et α'], ['5', 'Puissance', 'si H₀ conservée']];
  let h = '';
  E.forEach(([n, a, b], i) => {
    const x = 22 + i * 176, on = vu && i === 1;
    h += `<rect class="cadre" x="${x}" y="110" width="152" height="120" rx="16" fill="${on ? '#fef2f2' : '#fff'}" stroke="${on ? ROUGE : '#b8c3d8'}" stroke-width="${on ? 3 : 2}"/>`
      + `<circle cx="${x + 76}" cy="110" r="18" fill="${on ? ROUGE : ROSE}"/>` + T(x + 76, 116, n, 17, '#fff', 900)
      + T(x + 76, 166, a, 16, ENCRE, 800) + T(x + 76, 196, b, 14, GRIS, 700, i === 1 ? D.MONO : '');
    if (i < 4) h += D.fleche(x + 154, 170, x + 174, 170, { couleur: GRIS });
  });
  if (vu) h += T(274, 270, 'normalité rejetée', 16, ROUGE, 900) + T(274, 296, '→ aucune feuille de l\'arbre ne s\'applique', 15, ROUGE, 700);
  S.dessine(`<g>${h}</g>`);
}
/* tableau de synthèse (cours 5, partie 8) : une ligne par feuille, data-k R1 … R7 */
function synthese(S, vu, montreDdl) {
  const L7 = [['R1', 'moyenne, σ connu', 'loi normale', '', 'qnorm, pnorm'], ['R2', 'moyenne, σ inconnu', 'Student', 'n − 1', 't.test(x, mu = )'],
    ['R3', 'variance, m connue', 'χ²', 'n', 'qchisq, pchisq'], ['R4', 'variance, m inconnue', 'χ²', 'n − 1', 'sigma.test'],
    ['R5', 'deux variances', 'Fisher', 'n₁ − 1, n₂ − 1', 'var.test(x1, x2)'], ['R6', 'deux moyennes, σ₁² = σ₂²', 'Student', 'n₁ + n₂ − 2', 't.test(…, var.equal = TRUE)'],
    ['R7', 'deux moyennes, σ₁² ≠ σ₂²', 'Welch', 'ν', 't.test(…, var.equal = FALSE)']];
  let h = T(150, 34, 'Problème', 14, GRIS, 800) + T(360, 34, 'Loi sous H₀', 14, GRIS, 800) + T(500, 34, 'ddl', 14, GRIS, 800) + T(720, 34, 'R', 14, GRIS, 800);
  L7.forEach(([k, pb, loi, ddl, code], i) => {
    const y = 48 + i * 46, on = vu === k;
    h += `<g data-k="${k}"><rect class="cadre" x="16" y="${y}" width="868" height="40" rx="10" fill="${on ? '#fdf2f8' : (i % 2 ? '#f6f8fc' : '#fff')}" stroke="${on ? ROSE : '#d6deee'}" stroke-width="${on ? 3 : 1.5}"/>`
      + T(150, y + 26, pb, 14.5, ENCRE, 700) + T(360, y + 26, loi, 14.5, ROSE, 800) + T(500, y + 26, montreDdl || !ddl ? ddl : '?', 14.5, ENCRE, 800) + T(720, y + 26, code, 13, '#33415f', 600, D.MONO) + '</g>';
  });
  h += T(450, 384, 'Hypothèse de toutes les lignes : populations gaussiennes (indépendantes s\'il y en a deux).', 13, GRIS, 600);
  S.dessine(`<g>${h}</g>`);
}

const ET6 = [
  { titre: 'La mission', anim: true,
    texte: `Le jour de l'examen, l'énoncé ne dit pas quel test appliquer. Il donne des données et une question.
      <p>Ta mission : <b>choisir le bon test gaussien</b> parmi les sept du cours, <b>écrire l'appel R</b>, et savoir <b>évaluer la puissance</b> quand H₀ est conservée.</p>
      <p>Sur la scène, l'arbre de décision du cours : chaque feuille est un des tests des niveaux 1 à 5.</p>`,
    scene: (S, r) => arbre(S, { anim: r.anim }) },

  { titre: 'La démarche', source: 'S7 · démarche',
    texte: 'Le notebook S7 suit toujours le même ordre.',
    lecon: `<p>Démarche d'un cas pratique :</p><ol><li>regarder les données ;</li><li>tester la <b>normalité</b> de chaque échantillon avec <code>shapiro.test</code> (monde 4) ;</li>`
      + `<li>choisir le test (tableau ou arbre du cours) ;</li><li>décider avec la p-valeur ;</li><li>évaluer la <b>puissance</b> si H₀ est conservée.</li></ol>`
      + `<p>Tous les tests de ce monde ont la même hypothèse principale : une (ou deux) <b>population(s) gaussienne(s)</b>.</p>`,
    q: { p: 'shapiro.test rejette la normalité d\'un échantillon (p = 0,001). Que dire des tests de ce monde ?', colonne: true, o: [
      ['Ils supposent des données gaussiennes : on ne peut pas les appliquer tels quels à cet échantillon', true, 'Leur hypothèse principale (population gaussienne) n\'est pas remplie. C\'est pour cela que le cours teste la normalité avant de choisir.'],
      ['On applique quand même t.test : il fonctionne toujours', false, 't.test repose sur la loi de Student, valable pour une population gaussienne. Sans normalité, cette hypothèse tombe.'],
      ['On conclut que la moyenne n\'est pas celle annoncée', false, 'shapiro.test teste la normalité, pas la moyenne. Son rejet ne dit rien sur m.']] },
    scene: (S, r) => demarche(S, r.repondu) },

  { titre: 'Lire l\'arbre', source: 'S6b · partie 8',
    texte: 'Le tableau de synthèse du cours se lit comme un arbre.',
    lecon: `<p>Chaque feuille est un chemin de questions :</p><ol><li>une ou deux populations ?</li><li>moyenne ou variance ?</li><li>le paramètre « gênant » est-il connu (σ pour une moyenne, m pour une variance) ? pour deux moyennes : variances égales ou non ?</li></ol>`
      + `<p>La page de cours en donne une version interactive : <a href="/projets/analyse-de-probabilite-de-donnees/cours/fig/c5-arbre-decision.html" target="_blank">l'arbre de décision</a>.</p>`,
    q: { p: 'Deux populations, on compare leurs moyennes, et var.test a rejeté l\'égalité des variances. Clique la feuille.', o: [
      ['Welch', true, 'Deux populations → les moyennes → σ₁² ≠ σ₂² : Welch, t.test(x1, x2) (var.equal = FALSE, la valeur par défaut).', 'R7'],
      ['Student, var.equal = TRUE', false, 'Student suppose une variance commune ; var.test vient de la rejeter.', 'R6'],
      ['Fisher', false, 'Fisher compare les variances : c\'est le var.test déjà fait. La question porte sur les moyennes.', 'R5']] },
    scene: (S, r) => arbre(S, { chemin: r.repondu ? 'R7' : null, vu: r.repondu ? ['R7'] : [], anim: r.anim }) },

  { titre: 'Énoncé A', source: 'S6b · partie 3',
    texte: '« Un échantillon gaussien de <b>moyenne connue</b> m = 10. Sa variance vaut-elle 4 ? »',
    lecon: `<p>Suis l'arbre : une population, la variance, et la moyenne est-elle connue ? Le niveau 3 a montré que le nombre de degrés de liberté en dépend.</p>`,
    q: { p: 'Quelle feuille pour l\'énoncé A ? (clique-la)', o: [
      ['χ² à n ddl', true, 'm connue : on calcule n σ̂²/σ₀² avec σ̂² = mean((x − m)²), de loi χ² à n ddl. Pas de fonction toute faite : qchisq, pchisq.', 'R3'],
      ['χ² à n − 1 ddl', false, 'C\'est le cas où m est inconnue et estimée par m̂. Ici l\'énoncé donne m = 10.', 'R4'],
      ['Student, t.test(x, mu)', false, 'Student teste une moyenne. La question porte sur la variance.', 'R2']] },
    scene: (S, r) => arbre(S, { chemin: r.repondu ? 'R3' : 'var1', vu: r.repondu ? ['R3'] : [], anim: r.anim && r.repondu }) },

  { titre: 'Énoncé B', source: 'S6b · partie 6.1',
    texte: 'Le cas du niveau 5, raconté comme à l\'examen.',
    lecon: `<p>Chemin : deux populations → les moyennes → variances égales (var.test n'a pas rejeté) → <b>Student</b>, avec l'argument qui demande la variance commune.</p>`,
    q: { p: 'Écris l\'appel R pour l\'énoncé B.', saisie: {
      verifier: APD.codeR(['t.test(x1, x2, var.equal = TRUE)', 't.test(x1, x2, alternative = "two.sided", var.equal = TRUE)', 't.test(x2, x1, var.equal = TRUE)', 't.test(x2, x1, alternative = "two.sided", var.equal = TRUE)'],
        'Deux moyennes, variances égales : t.test(x1, x2, …) avec var.equal = TRUE.'),
      aide: 't.test(…)', essai: 't.test(x1, x2, var.equal = TRUE)',
      ex: 'p-value = 0,000235 &lt; 0,05 : au risque 5 %, on rejette l\'égalité des moyennes.' } },
    scene: (S, r) => copie(S, r, 'B', ['Deux groupes indépendants et gaussiens : x1 (30 valeurs) et x2 (35 valeurs).', 'var.test(x1, x2) donne p-value = 0,1087 : égalité des variances conservée.',
      'Les deux moyennes sont-elles égales ? (bilatéral, α = 5 %)'], 't.test(x1, x2, var.equal = TRUE)', SORTIE_TS.slice(0, 4)) },

  { titre: 'Énoncé C', source: 'S6b · partie 4',
    texte: 'Une variance, mais la moyenne n\'est pas donnée.',
    lecon: `<p>Chemin : une population → la variance → m inconnue → <b>χ² à n − 1 ddl</b>. La fonction du cours : <code>sigma.test</code> du package TeachingDemos, argument <code>sigmasq</code> pour σ₀² (niveau 3).</p>`,
    q: { p: 'Écris l\'appel R pour l\'énoncé C.', saisie: {
      verifier: APD.codeR(['sigma.test(x, sigmasq = 4)', 'sigma.test(x, sigmasq = 4, alternative = "two.sided")', 'TeachingDemos::sigma.test(x, sigmasq = 4)', 'TeachingDemos::sigma.test(x, sigmasq = 4, alternative = "two.sided")'],
        'Variance, m inconnue : sigma.test(x, sigmasq = …).'),
      aide: 'sigma.test(…)', essai: 'sigma.test(x, sigmasq = 4)',
      ex: 'sigma.test estime m, donc utilise (n − 1) σ̂²/σ₀², de loi χ² à n − 1 ddl.' } },
    scene: (S, r) => copie(S, r, 'C', ['Un échantillon x de 50 valeurs gaussiennes.', 'La moyenne de la population n\'est pas connue.', 'Sa variance vaut-elle 4 ? (bilatéral, α = 5 %)'],
      'sigma.test(x, sigmasq = 4)', ['# package TeachingDemos : (n - 1) var(x) / 4, loi du khi-deux à n - 1 ddl']) },

  { titre: 'Énoncé D', source: 'S6b · partie 5',
    texte: 'Deux variances, et une question à sens unique.',
    lecon: `<p>Chemin : deux populations → les variances → <b>Fisher</b>, <code>var.test</code> (niveau 4). « Plus dispersée » se traduit par H₁ : σ₁² &gt; σ₂², donc une alternative à droite.</p>`,
    q: { p: 'Écris l\'appel R pour l\'énoncé D (x1 en premier).', saisie: {
      verifier: APD.codeR(['var.test(x1, x2, alternative = "greater")', 'var.test(x2, x1, alternative = "less")'], 'Deux variances : var.test(x1, x2, alternative = …), avec le sens de H₁ : σ₁² &gt; σ₂².'),
      aide: 'var.test(…)', essai: 'var.test(x1, x2, alternative = "greater")',
      ex: 'F = var(x1)/var(x2) ; H₁ : σ₁² &gt; σ₂² → on rejette si F est grand : « greater ».' } },
    scene: (S, r) => copie(S, r, 'D', ['Deux échantillons gaussiens indépendants, x1 et x2.', 'La population 1 est-elle plus dispersée que la population 2 ?', '(α = 5 %)'],
      'var.test(x1, x2, alternative = "greater")', ['# H₁ : σ₁² > σ₂², rejet si F = var(x1) / var(x2) est grand']) },

  { titre: 'Énoncé E', source: 'S6b · partie 2',
    texte: '« Un échantillon x gaussien, écart-type inconnu. La moyenne est-elle <b>inférieure à 10</b> ? »',
    lecon: `<p>Chemin : une population → la moyenne → σ inconnu → <b>Student</b>, <code>t.test(x, mu = …)</code> (niveau 2). « Inférieure » : H₁ : m &lt; 10.</p>`,
    q: { p: 'Quel appel pour l\'énoncé E ?', colonne: true, o: [
      ['t.test(x, mu = 10, alternative = "less")', true, 'Une moyenne, σ inconnu : Student. H₁ : m &lt; 10, à gauche : « less ».', 'a'],
      ['t.test(x, mu = 10, alternative = "greater")', false, '« greater » correspond à H₁ : m &gt; 10. L\'énoncé demande « inférieure ».', 'b'],
      ['t.test(x1, x2, alternative = "less")', false, 'Cet appel compare les moyennes de deux échantillons. Ici, une seule population et une valeur de référence, 10.', 'c']] },
    scene(S, r) {
      const A = [['a', 't.test(x, mu = 10, alternative = "less")'], ['b', 't.test(x, mu = 10, alternative = "greater")'], ['c', 't.test(x1, x2, alternative = "less")']];
      S.dessine(`<g>${A.map(([k, c], i) => carteInfo(120, 40 + i * 110, 660, 86, '', [[c, 18, r.repondu && k === 'a' ? '#fff' : ENCRE, 700, true]],
        { k, fond: r.repondu && k === 'a' ? ROSE : '#fff', bord: r.repondu && k === 'a' ? ROSE : '#b8c3d8', pas: 34 })).join('')}</g>`);
    } },

  { titre: 'La puissance', source: 'S7 · introduction',
    texte: 'Étape 5 de la démarche : H₀ conservée, mais le test avait-il une chance de voir l\'écart ?',
    lecon: `<p>La <b>puissance</b> est la probabilité, <b>sous H₁</b>, d'entrer dans la région de rejet déterminée <b>sous H₀</b>. Elle vaut 1 − β (cours 3).</p>`
      + `<p>Exemple du niveau 1 : n = 40, σ = 2, région de rejet m̂ &lt; 9,380 ou m̂ &gt; 10,620. Si la vraie moyenne est 10,8, m̂ suit une loi normale de moyenne 10,8 et d'écart-type 2/√40 ; on centre et on réduit, puis <code>pnorm</code> (« calcul de probabilités, notamment pour β », dit S6b) :</p>`
      + APD.r(CODE_PZ, ['[1] 0.7156166']),
    q: { p: 'Combien vaut β, le risque de seconde espèce, si m = 10,8 ? (trois décimales)', saisie: {
      verifier: APD.nombre(0.284, 0.0006, 'β = 1 − puissance.'), aide: 'un nombre, par exemple 0,5', essai: '0,284',
      ex: 'β = 1 − 0,716 = 0,284 : environ 28 % de chances de conserver H₀ alors que m = 10,8. C\'est ce qui est arrivé au niveau 1.' } },
    scene(S, r) {
      const R = deuxLois(S, { beta: r.repondu }), f1 = x => L.dnorm(x, 10.8, 2 / Math.sqrt(40));
      if (!r.repondu) S.dessine(`<g>${R.aire(f1, 10.62, 12, { couleur: ROSE, opacite: 0.3 })}${R.texte(11.55, 0.3, 'puissance 0,716', `font-size="15" font-weight="800" fill="${ROSE}"`)}</g>`);
      else S.dessine(R.texte(10.3, 0.08, '0,284', `font-size="15" font-weight="900" fill="${VERT}"`) + R.texte(11.35, 0.08, '0,716', `font-size="15" font-weight="900" fill="${ROSE}"`));
    } },

  { titre: 'power.t.test', source: 'S6b · partie 7',
    texte: 'Pour les tests de Student, R calcule la puissance lui-même.',
    lecon: `<p>Le calcul de la puissance du test de Student repose sur la <b>loi de Student non centrée</b> ; la fonction de R de base est <code>power.t.test</code>.</p>`
      + `<p>Exemple sur le niveau 2 (n = 30, écart-type 2) : si la vraie moyenne est 10,7 (celle du code), l'écart à m₀ = 10 est <code>delta = 0.7</code>.</p>`
      + APD.r(CODE_PT, SORTIE_PT),
    q: { p: 'Dans la sortie, quelle ligne donne la puissance ? (tu peux cliquer)', colonne: true, o: [
      ['power = 0.4575878 : environ 46 % de chances de rejeter H₀ si m = 10,7', true, 'La puissance est sur la ligne « power ». Moins d\'une chance sur deux : un test peu puissant pour un écart de 0,7.', 'pow'],
      ['sig.level = 0.05', false, 'sig.level est α, le risque de première espèce, fixé à l\'avance.', 'sig'],
      ['delta = 0.7', false, 'delta est l\'écart supposé entre la vraie moyenne et m₀ (10,7 − 10), une donnée du calcul.', 'del']] },
    scene(S, r) {
      const cfg = { x: 40, y: 30, w: 700, taille: 13, titre: 'Console R', lignes: ['> ' + CODE_PT, ...SORTIE_PT] };
      return consoleR(S, cfg, false, [zoneConsole(cfg, 5, 10, 21, 'del'), zoneConsole(cfg, 7, 6, 22, 'sig'), zoneConsole(cfg, 8, 10, 27, 'pow', r.repondu)]);
    } },

  { titre: 'Les fonctions de puissance', source: 'S6b · partie 7',
    texte: 'Le notebook liste les fonctions de puissance des tests de Student.',
    lecon: H.table(['Fonction', 'Cas'], [['<code>power.t.test(type = "one.sample")</code>', 'un échantillon (R de base)'], ['<code>power.t.test(type = "two.sample")</code>', 'deux échantillons indépendants'],
        ['<code>power.t.test(type = "paired")</code>', 'deux échantillons appariés'], ['<code>pwr::pwr.t.test(type = …)</code>', 'les trois mêmes cas, package pwr'],
        ['<code>pwr::pwr.t2n.test()</code>', 'deux échantillons d\'effectifs inégaux'], ['<code>WebPower::wp.t(type = …)</code>', 'les mêmes cas, package WebPower'],
        ['<code>MKpower::power.welch.t.test(sd1 = , sd2 = )</code>', 'test de Welch']]),
    q: { p: 'Test de Student sur deux échantillons indépendants de même taille : quel type, en R de base ? (clique la carte)', o: [
      ['power.t.test(type = "two.sample")', true, 'Deux échantillons indépendants : « two.sample ». Si les effectifs diffèrent, le cours cite pwr::pwr.t2n.test().', 'two'],
      ['power.t.test(type = "one.sample")', false, '« one.sample » est pour un seul échantillon comparé à m₀ (niveau 2).', 'one'],
      ['power.t.test(type = "paired")', false, '« paired » est pour deux échantillons appariés ; ici, ils sont indépendants.', 'paired']] },
    scene(S, r) {
      const C = [['one', 'un échantillon', '"one.sample"'], ['two', 'deux échantillons indépendants', '"two.sample"'], ['paired', 'deux échantillons appariés', '"paired"']];
      S.dessine(`<g>${C.map(([k, t, c], i) => carteInfo(20 + i * 290, 50, 270, 170, 'power.t.test', [[t, 15, GRIS], ['type = ' + c, 17, ROSE, 800, true]],
        { k, pas: 44, bord: r.repondu && k === 'two' ? ROSE : '#b8c3d8', ep: r.repondu && k === 'two' ? 3.5 : 2 })).join('')}`
        + T(450, 270, 'packages : pwr::pwr.t.test, WebPower::wp.t (mêmes cas)', 15, GRIS, 700) + T(450, 300, 'effectifs inégaux : pwr::pwr.t2n.test()   ·   Welch : MKpower::power.welch.t.test', 15, GRIS, 700) + '</g>');
    } },

  { titre: 'Puissance d\'un test de variance', source: 'S7 · introduction',
    texte: 'Pour les tests de variance, aucune fonction de puissance : on applique la définition.',
    lecon: `<p>Sous H₁ (vraie variance σ₁²), c'est Q σ₀²/σ₁² qui suit la loi du χ². On calcule donc la probabilité que Q tombe dans la région de rejet, avec <code>pchisq</code> et <code>qchisq</code>.</p>`
      + `<p>Exemple du niveau 3 (m connue, n = 50, σ₀² = 4, région Q &lt; 32,36 ou Q &gt; 71,42) : les données venaient d'un écart-type 2,4, soit σ₁² = 5,76.</p>`
      + APD.r(CODE_PV, ['[1] 0.489739']),
    q: { p: 'Que dit ce résultat sur le test du niveau 3, qui avait conservé H₀ ?', colonne: true, o: [
      ['Puissance ≈ 0,49 : une chance sur deux de détecter σ² = 5,76 ; conserver H₀ ne prouvait rien', true, 'Sous H₁, Q n\'entre dans la région de rejet qu\'une fois sur deux. Le test pouvait facilement manquer l\'écart : c\'est ce qui s\'est passé.'],
      ['0,49 &gt; 0,05 : on conserve H₀', false, '0,49 n\'est pas une p-valeur : c\'est une probabilité calculée sous H₁, celle de rejeter H₀.'],
      ['La puissance vaut toujours α = 0,05', false, 'α est la probabilité de rejeter sous H₀. La puissance est calculée sous H₁ ; ici 0,49.']] },
    scene(S, r) {
      const { s } = graphe({ f: F1_V, de: 0, a: 130, ymax: 0.046, grad: [0, 20, 40, 60, 80, 100, 120], titre: 'Q = n σ̂²/σ₀²',
        zones: [{ de: 0, a: 32.357, c: ROSE, op: 0.4 }, { de: 71.42, a: 130, c: ROSE, op: 0.4 }],
        courbes: [{ f: DCHI(50), c: GRIS, pt: true }, { f: F1_V, c: ROSE }],
        marques: [{ v: 32.357, label: '32,36', couleur: ROUGE, haut: 230, dx: -22 }, { v: 71.42, label: '71,42', couleur: ROUGE, haut: 230, dx: 22 }],
        textes: [[14, 0.036, 'si σ² = 4 (H₀) : χ²₅₀', `font-size="14" font-weight="800" fill="${GRIS}"`], [100, 0.03, 'si σ² = 5,76 (H₁)', `font-size="14" font-weight="800" fill="${ROSE}"`]]
          .concat(r.repondu ? [[110, 0.018, 'puissance ≈ 0,49', `font-size="17" font-weight="900" fill="${ROSE}"`]] : []) });
      S.dessine(s);
    } },

  { titre: 'Le tableau de synthèse', source: 'S6b · partie 8',
    texte: 'Les sept tests du cours, sur une page.',
    lecon: `<p>Chaque ligne : le problème, la loi de la statistique sous H₀, ses degrés de liberté, et la commande R. Toutes supposent des populations gaussiennes.</p>`
      + `<p>Question de révision du notebook : pourquoi les degrés de liberté du test sur la variance changent-ils selon que m est connue ou non ?</p>`,
    q: { p: 'Une seule ligne a n degrés de liberté, et non n − 1. Laquelle ? (clique la ligne)', o: [
      ['variance, m connue', true, 'm connue : rien n\'est estimé, χ² à n ddl. Quand m est estimée par m̂, on perd un degré de liberté : n − 1.', 'R3'],
      ['variance, m inconnue', false, 'm est estimée par m̂ : un degré de liberté perdu, χ² à n − 1.', 'R4'],
      ['moyenne, σ inconnu', false, 'Student à n − 1 ddl : σ est estimé par σ̂.', 'R2']] },
    scene: (S, r) => synthese(S, r.repondu ? 'R3' : null, r.repondu) },

  { titre: 'Les pièges', source: 'S6b · parties 1 et 6.2',
    texte: 'Un seul de ces trois appels est faux pour son énoncé.',
    lecon: `<p>Rappels des niveaux précédents : σ connu → pas de fonction toute faite (<code>pnorm</code>, <code>qnorm</code>) ; <code>t.test(x1, x2)</code> sans rien d'autre fait Welch ; m inconnue → <code>sigma.test</code>.</p>`,
    q: { p: 'Quel appel est faux ? (clique la carte)', o: [
      ['σ = 2 connu : t.test(x, mu = 10)', true, 'Faux : t.test estime σ et utilise Student. σ connu → test Z écrit à la main avec pnorm (niveau 1).', 'a'],
      ['variances différentes : t.test(x1, x2)', false, 'Juste : sans var.equal, t.test fait Welch, le test des variances différentes.', 'b'],
      ['m inconnue : sigma.test(x, sigmasq = 4)', false, 'Juste : sigma.test estime m et utilise χ² à n − 1 ddl.', 'c']] },
    scene(S, r) {
      const C = [['a', ['σ = 2 connu,', 'tester m = 10'], 't.test(x, mu = 10)', false], ['b', ['variances différentes,', 'comparer les moyennes'], 't.test(x1, x2)', true],
        ['c', ['m inconnue,', 'tester σ² = 4'], 'sigma.test(x, sigmasq = 4)', true]];
      S.dessine(`<g>${C.map(([k, en, code, ok], i) => carteInfo(20 + i * 290, 50, 270, 230, '', [[en[0], 16, GRIS], [en[1], 16, GRIS], [code, 15, ENCRE, 700, true],
        [r.repondu ? (ok ? '✓ juste' : '✗ faux') : '', 18, ok ? VERT : ROUGE, 900]], { k, pas: 40, bord: r.repondu && !ok ? ROUGE : '#b8c3d8', ep: r.repondu && !ok ? 3.5 : 2 })).join('')}</g>`);
    } },

  { titre: 'Mission accomplie', fin: true,
    texte: 'Tu sais choisir le test gaussien adapté à un énoncé, écrire son appel R et évaluer sa puissance.'
      + H.cle('Démarche : regarder, <code>shapiro.test</code>, choisir, décider, puissance si H₀ conservée. '
        + 'Arbre : une population → moyenne (σ connu : Z, <code>pnorm</code> ; inconnu : <code>t.test(x, mu = )</code>) ou variance (m connue : χ² à n ddl ; inconnue : <code>sigma.test</code>, n − 1) ; '
        + 'deux populations → variances (<code>var.test</code>) ou moyennes (<code>var.equal = TRUE</code> : Student ; sinon Welch, le défaut). '
        + '<b>Puissance</b> = probabilité, sous H₁, d\'entrer dans la région de rejet fixée sous H₀ = 1 − β : <code>power.t.test</code> pour Student, la définition (<code>pnorm</code>, <code>pchisq</code>) sinon.'),
    scene: (S, r) => arbre(S, { vu: ['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7'], anim: r.anim }) }
];
JEU.niveau('m5-n6', {
  titre: 'Quel test gaussien ?', notions: 'démarche, arbre de décision, énoncés, puissance, power.t.test, synthèse',
  panneauTitre: 'Le dossier',
  description: 'La démarche, le test choisi pour chaque énoncé, et les puissances calculées',
  astuce: 'Lis « Le cours » avant de répondre. Le dossier, à droite, garde ce que tu as établi. Flèches ← → pour avancer ou reculer.',
  panneau: r => dossier(r, ET6, [
    ['data', 'La démarche', 'cas pratique', [[1, '1 · 2', 'regarder, shapiro.test'], [1, '3', 'choisir le test'], [1, '4 · 5', 'p-valeur, puissance']]],
    ['paquet', 'Énoncés', 'le bon test', [[2, 'Moyennes, σ₁² ≠ σ₂²', 'Welch'], [3, 'A', 'χ² à n ddl'], [4, 'B', 't.test(x1, x2, var.equal = TRUE)'], [5, 'C', 'sigma.test(x, sigmasq = 4)'],
      [6, 'D', 'var.test(x1, x2, alternative = "greater")'], [7, 'E', 't.test(x, mu = 10, alternative = "less")']]],
    ['trame', 'Puissance', 'sous H₁', [[8, 'Test Z, m = 10,8', '0,716 (β = 0,284)'], [9, 'Student, delta = 0,7', '0,458'], [11, 'χ², σ² = 5,76', '0,490']]]
  ], 'La démarche apparaîtra ici.'),
  etapes: ET6
});
})();
