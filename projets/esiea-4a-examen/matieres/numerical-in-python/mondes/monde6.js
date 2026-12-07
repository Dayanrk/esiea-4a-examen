/* Monde 6 · Dériver pour optimiser — niveaux m6-n1 à m6-n5 (Mission Optimum, Numerical in Python).
   Source : Cours 3 (« Course 3 FR »), diapos 4 à 24 : objectif min f(x) et applications (4 à 6), dérivées usuelles et
   règles de calcul (8 à 10), dérivées partielles, différentielle totale et gradient (11), optimisation en une dimension (14),
   fonction coercive (16), fonction convexe (17), conditions d'existence (18), caractéristiques des méthodes (19),
   minimisation de f(x) = (x − 1)(x − 2)(x − 3)(x − 5) (20 et 21), direction de descente (22), algorithme à directions de
   descente (24). Rappels du Cours 1 : itinéraires (diapo 11), enclos S(l) = (5 − l) × l, S′(l) = 5 − 2l (diapo 12),
   problèmes équivalents (min f, max −f), exemples −x², exp, sin, ln. Les diapos 12 et 23 (Exercices 1 et 2) renvoient à
   Moodle : aucun exercice inventé à leur place.
   Chiffres vérifiés en Python (python3 -I, numpy) :
     n1 : points (1, 3), (2, 5), (3, 5), ŷ = âx : S(â) = Σ(y − ŷ)² = 14â² − 56â + 59 ; S(0) = 59, S(1) = 17, S(1,5) = 6,5,
          S(2) = 3, S(2,5) = 6,5, S(3) = 17 ; minimum en â = Σxy / Σx² = 2 ; 64 × 10 = 640 ; 10 × 10 × 10 = 1000 ;
          2¹⁰⁰⁰ a 302 chiffres.
     n2 : chaque dérivée vérifiée par différences finies : 1/x³, √x, x^1,5, 2ˣ, x³ + sin x, 5 ln x, x sin x, x²eˣ, x ln x,
          sin x / x, eˣ / x, sin(x²), e³ˣ ; ln 2 ≈ 0,69 ; enclos S(1) = 4, S(2) = 6, S(2,5) = 6,25, S′(l) = 5 − 2l.
     n3 : ∂(3x + y²) = (3, 2y) ; ∂(x²y)/∂x = 2xy ; d(2x + y² + z³) = 2dx + 2y dy + 3z² dz ; ∇(x²) = (2x, 0), en (2, 3) : (4, 0) ;
          ∇(3x + y²)(2, 1) = (3, 2) ; ∇(x₁x₂ + x₃²)(1, 2, 3) = (2, 1, 6) ; ∇(x₁ + x₂² + x₃³)(1, 2, 1) = (1, 4, 3).
     n4 : S′(â) = 28â − 56, S″ = 28 ; S(0,5) = S(3,5) = 34,5 ; (x⁴)″(0) = 0 ; (5l − l²)″ = −2 ; g(x) = 0,8(x − 2,5)² + 1 :
          corde (1 ; 2,8)–(5 ; 6), en t = 0,5 : corde 4,4, courbe 1,2.
     n5 : f = x⁴ − 11x³ + 41x² − 61x + 30, f′ = 4x³ − 33x² + 82x − 61 ; f′ = 0 en 1,3927 (f = −1,3827, minimum local),
          2,5309 (f = 0,9414, maximum local), 4,3263 (f = −6,9141, minimum global) ; f′(1) = −8, f′(2) = 3, f′(3) = −4 ;
          (f(1,1) − f(1)) / 0,1 = −6,669 ; en x = 2 : taux 2,871 et −3,069 (t = 0,1), 2,9897 et −3,0097 (t = 0,01) ;
          f(5,1) = 2,6691, f(4,6) = −5,9904, f(4,4) = −6,8544, f(4,33) = −6,914, f(3,5) = −2,8125 ; f(0,6) = 5,9136, f(1,1) = −0,6669,
          f(1,35) = −1,3701, f(1,39) = −1,3827 ; f′(0,6) = −22,8, f′(4,4) = 1,656, f′(5,1) = 29,5 ; g = 3x⁴ − 4x³ − 12x², g′ = 12x(x + 1)(x − 2) :
          g(−1) = −5, g(0) = 0, g(2) = −32.
   Exemples d'entraînement inventés (le cours montre la règle sur un cas, la question l'applique à un autre) :
     n1 : les trois observations (1, 3), (2, 5), (3, 5) et le modèle ŷ = âx (b = 0) ; â = 1, 2, 3, 1,5 ; la surface en bol
          (dessin) ; réseau 10 × 10 pixels ; 10 puis 2 valeurs testées par paramètre.
     n2 : exemples de chaque ligne du tableau (x³, 1/x², x⁻², x^1,5…), 1/x³, 2ˣ, x³ + sin x, 5 ln x, x sin x, x²eˣ, x ln x,
          sin x / x, eˣ / x, sin(x²), e³ˣ.
     n3 : 3x + y², x²y, 2x + y² + z³, xy + z, x² + y², x₁x₂ + x₃², x₁ + x₂² + x₃³ et les points choisis.
     n4 : courbes f₁ et f₂ redessinées d'après l'allure des figures du prof (diapo 16, valeurs lues à l'œil : creux ≈ −2 et ≈ 3,3) ;
          parabole verte de la diapo 17 (dessin : x = 1, y = 5) ; I = [1, 10] ; x², x⁴ ; la somme des carrés S(â) du niveau 1 ;
          exp sous x ≤ 0, ln sous x ≥ e et −x² sont des exemples du cours 1.
     n5 : la question « 3 jours / 10 secondes » ; x = 1, t = 0,1 ; les flèches en 0,6, 2, 5,1 et 3 ; points de départ et pas de
          l'algorithme (5,1 → 4,6 → 4,4 → 4,33 et 0,6 → 1,1 → 1,35 → 1,39), le pas refusé 3,5 ; la fonction g.
   Erreurs et imprécisions des diapos (signalées dans les étapes et dans le rapport) :
     Cours 3 diapo 9 : dérivée de aˣ écrite « ln x × aˣ » au lieu de ln a × aˣ.
     Cours 3 diapo 18, condition 4 : « f″(x) > 0 » en un minimiseur ; c'est f″(x) ≥ 0 (x⁴ en 0).
     Cours 3 diapo 22 : « si df(x; d) ∗ d < 0 » ; df(x; d) contient déjà d, il faut lire f′(x) × d < 0
          (en x = 2, d = −1 : df(2; −1) × d = 3 > 0 alors que d = −1 descend).
     Cours 3 diapo 17 : « f convexe si f′(x) = 0 n'admet qu'une solution ⇔ minimum global » n'est qu'un repère ; la
          définition est celle des cordes (signalé dans la question sur −x²). */
(() => {
const { D, H } = JEU;
const VIOLET = '#7c3aed', ENCRE = '#1b2440', GRIS = '#55607a', PALE = '#9aa6bd', ROUGE = '#b42318', BLEU = '#2563eb',
  VERT = '#16a34a', ORANGE = '#f59e0b', BRUN = '#b45309';
const n = NUM.n;
const ASTUCE = 'Lis « Le cours » et fais ce qu\'il demande sur la figure. Le carnet, à droite, garde ce que tu as trouvé. Flèches ← → pour avancer ou reculer.';

/* ---------------- aides communes au monde 6 ---------------- */
/* texte avec exposants ^{…} et indices _{…} : en SVG (fmt) et en HTML (ht) */
const fmt = s => NUM.esc(s).replace(/\^\{([^}]*)\}/g, '<tspan baseline-shift="super" font-size=".68em">$1</tspan>')
  .replace(/_\{([^}]*)\}/g, '<tspan baseline-shift="sub" font-size=".7em">$1</tspan>');
const ht = s => NUM.esc(s).replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>').replace(/_\{([^}]*)\}/g, '<sub>$1</sub>');
/* T(x, y, texte, { t: taille, g: graisse, c: couleur, a: ancre }) */
const T = (x, y, s, o = {}) => D.txt(x, y, fmt(s), `font-size="${o.t || 15}" font-weight="${o.g || 700}" fill="${o.c || ENCRE}"${o.a ? ` text-anchor="${o.a}"` : ''}`);
/* lignes de texte [texte, couleur, taille, graisse] (null : ligne vide) à partir de (x, y) */
const lignes = (x, y, L, pas = 30) => `<g>${L.map((l, i) => l ? T(x, y + i * pas, l[0], { c: l[1] || ENCRE, t: l[2] || 16, g: l[3] || 700, a: 'start' }) : '').join('')}</g>`;
const ecrire = (S, x, y, L, pas) => S.dessine(lignes(x, y, L, pas));
const cadre = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 16}" fill="${o.fond || '#f7f9fd'}" stroke="${o.trait || '#d6deee'}" stroke-width="${o.ep || 2}"/>`;
/* puce cliquable (data-k) */
const puce = (k, x, y, w, h, txt, o = {}) => `<g ${k ? `data-k="${k}"` : ''}><rect class="cadre" x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${o.fond || '#fff'}" stroke="${o.trait || '#c9d3e6'}" stroke-width="2.5"/>`
  + T(o.a === 'start' ? x + 14 : x + w / 2, y + h / 2 + (o.t || 15) * 0.36, txt, { t: o.t || 15, g: 800, c: o.c || ENCRE, a: o.a }) + '</g>';
/* d d'un morceau de courbe y = f(x), de → a, coupé à la fenêtre du repère P */
function courbeD(P, f, de, a, nb = 240) {
  let d = '', dedans = false;
  for (let i = 0; i <= nb; i++) {
    const u = de + (a - de) * i / nb, v = f(u);
    if (!Number.isFinite(v) || v < P.ymin || v > P.ymax) { dedans = false; continue; }
    d += `${dedans ? 'L' : 'M'}${P.X(u).toFixed(1)} ${P.Y(v).toFixed(1)}`; dedans = true;
  }
  return d || 'M0 0';
}
const trace = (P, f, de, a, o = {}) => `<path d="${courbeD(P, f, de, a)}" fill="none" stroke="${o.c || BLEU}" stroke-width="${o.ep || 3}" ${o.pointille ? 'stroke-dasharray="7 6"' : ''} stroke-linejoin="round" stroke-linecap="round" ${o.op != null ? `opacity="${o.op}"` : ''}/>`;
const gris = t => `<span style="color:#9aa6bd">${t}</span>`;

/* =====================================================================================================
   m6-n1 · Pourquoi dériver ?  (Cours 3, diapos 4 à 6 ; Cours 1, diapos 11 et 12)
   ===================================================================================================== */
const OBS = [[1, 3], [2, 5], [3, 5]];
const S1 = a => OBS.reduce((s, [x, y]) => s + (y - a * x) ** 2, 0);
const P1 = NUM.plan({ x: 64, y: 26, w: 340, h: 320, xmin: 0, xmax: 4, ymin: 0, ymax: 12,
  gradX: [0, 1, 2, 3, 4], gradY: [0, 2, 4, 6, 8, 10, 12], titreX: 'x', titreY: 'y' });
const P2 = NUM.plan({ x: 530, y: 56, w: 320, h: 200, xmin: 0, xmax: 4, ymin: 0, ymax: 60,
  gradX: [0, 1, 2, 3, 4], gradY: [0, 20, 40, 60], titreX: 'â', titreY: 'S(â) = Σ (y − ŷ)²' });
const P1b = NUM.plan({ x: 70, y: 40, w: 330, h: 270, xmin: 0, xmax: 4, ymin: 0, ymax: 60,
  gradX: [0, 1, 2, 3, 4], gradY: [0, 20, 40, 60], titreX: 'â', titreY: 'S(â)' });
const PE1 = NUM.plan({ x: 70, y: 60, w: 330, h: 260, xmin: 0, xmax: 5, ymin: 0, ymax: 7,
  gradX: [0, 1, 2, 3, 4, 5], gradY: [0, 2, 4, 6], titreX: 'l', titreY: 'S(l)' });
const ENC = l => (5 - l) * l;

/* le nuage de points, la droite ŷ = âx et les écarts y − ŷ (segments rouges) */
function nuageSvg(a, o = {}) {
  let s = P1.svg;
  if (a != null) s += P1.droite(a, -1, 0, { couleur: VIOLET, ep: 3 });
  (o.ecarts || []).forEach(i => {
    const [x, y] = OBS[i], yh = Math.min(12, a * x), e = y - a * x;
    if (Math.abs(e) > 1e-9) s += P1.seg(x, y, x, yh, { couleur: ROUGE, ep: 3.5 })
      + T(P1.X(x) + (e > 0 ? -9 : 9), (P1.Y(y) + P1.Y(yh)) / 2 + 5, (e > 0 ? '+' : '') + n(e), { c: ROUGE, t: 14, g: 800, a: e > 0 ? 'end' : 'start' });
  });
  OBS.forEach(([x, y], i) => { const on = o.vus?.has('o' + i) || o.fort === i; s += P1.point(x, y, { r: 7, fond: on ? ORANGE : '#fff', k: o.cles ? 'o' + i : '' }); });
  if (a != null && o.label !== false) s += NUM.etiquette(P1.X(3.6), P1.Y(Math.min(11.2, 3.6 * a)) - 18, 'â = ' + n(a), VIOLET, { taille: 13 });
  return `<g>${s}</g>`;
}
const nuage = (S, a, o) => S.dessine(nuageSvg(a, o));
const modele1 = () => T(490, 50, 'Estimation de paramètres (diapo 5)', { t: 14, c: GRIS, a: 'start' })
  + T(490, 82, 'ŷ = âx + b     (ici b = 0)', { t: 18, a: 'start' }) + T(490, 114, 'min Σ (y − ŷ)^{2}', { t: 18, c: VIOLET, a: 'start' })
  + '<path d="M490 132H862" stroke="#d6deee" stroke-width="2"/>';

/* la formule de l'objectif (diapo 4), en trois morceaux cliquables */
function formuleSvg(on) {
  const part = (k, x, y, w, h, txt, t) => `<g data-k="${k}"><rect class="cadre" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="14" fill="${on(k) ? '#ede9fe' : '#fff'}" stroke="${on(k) ? VIOLET : '#c9d3e6'}" stroke-width="2.5"/>`
    + T(x, y + t * 0.35, txt, { t, g: 800, c: on(k) ? VIOLET : ENCRE }) + '</g>';
  return `<g>${part('min', 140, 120, 140, 76, 'min', 54)}${part('var', 140, 196, 140, 46, 'x ∈ ℝ^{n}', 26)}${part('f', 310, 120, 160, 76, 'f(x)', 54)}`
    + T(40, 290, 'Application : Intelligence Artificielle', { t: 15, c: GRIS, a: 'start' })
    + T(60, 320, '•  estimation de paramètres', { t: 15, a: 'start' }) + T(60, 348, '•  réseaux de neurones (4A-S2)', { t: 15, a: 'start' }) + '</g>';
}
const INFO_F = {
  min: [['min', VIOLET, 24, 900], ['on cherche la plus petite valeur', ENCRE, 16], ['de f : son minimum', ENCRE, 16]],
  var: [['x ∈ ℝ^{n}', VIOLET, 24, 900], ['x a n coordonnées réelles :', ENCRE, 16], ['n variables, sans contrainte', ENCRE, 16]],
  f: [['f(x)', VIOLET, 24, 900], ['la fonction objectif (cours 1) :', ENCRE, 16], ['le critère à minimiser', ENCRE, 16]]
};

/* la surface S(â, b) en forme de bol, comme la figure « 2 paramètres » de la diapo 5 (dessin) */
function bolSvg(cx, cy, o = {}) {
  const u0 = 0.25, v0 = -0.15, z = (u, v) => (u - u0) ** 2 + (v - v0) ** 2;
  const pr = (u, v, w = z(u, v)) => [cx + (u - v) * 84, cy + (u + v) * 26 - w * 62];
  const ligne = pts => 'M' + pts.map(p => p.map(c => c.toFixed(1)).join(' ')).join('L');
  const vals = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1], fin = Array.from({ length: 21 }, (_, i) => -1 + i / 10);
  let s = `<path d="${ligne([pr(-1, -1, 0), pr(1, -1, 0), pr(1, 1, 0), pr(-1, 1, 0)])}Z" fill="#eef2f7" stroke="${PALE}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
  vals.forEach(c => { s += `<path d="${ligne(fin.map(t => pr(c, t)))}" fill="none" stroke="#7c89a8" stroke-width="1.2"/><path d="${ligne(fin.map(t => pr(t, c)))}" fill="none" stroke="#7c89a8" stroke-width="1.2"/>`; });
  const [ax, ay] = pr(1.3, 0, 0), [bx, by] = pr(0, 1.3, 0);
  s += T(ax + 6, ay + 10, 'â', { t: 16, g: 800, c: GRIS }) + T(bx - 6, by + 10, 'b', { t: 16, g: 800, c: GRIS });
  const pt = (k, u, v, fond) => { const [x, y] = pr(u, v); return `<g ${o.cles ? `data-k="${k}"` : ''}><circle cx="${x}" cy="${y}" r="18" fill="transparent"/><circle class="cadre" cx="${x}" cy="${y}" r="8" fill="${fond}" stroke="${ENCRE}" stroke-width="2.5"/></g>`; };
  if (o.cles || o.gagne) s += pt('coin', -1, -1, '#fff') + pt('bord', 1, -0.6, '#fff') + pt('fond', u0, v0, o.gagne ? VERT : '#fff');
  else s += pt('', u0, v0, ORANGE);
  return `<g>${s}</g>`;
}

/* le réseau de la diapo 6 : une image N × N, des entrées, des sorties */
function reseauSvg(N, on = {}, cles = false) {
  const c = 160 / N, x0 = 36, y0 = 64;
  let img = '';
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const u = (j + 0.5) / N - 0.5, v = (i + 0.5) / N - 0.5, r = Math.hypot(u / 0.36, v / 0.44);
    const g = Math.round(255 * Math.max(0, 1 - Math.abs(r - 0.78) / 0.34));
    img += `<rect x="${(x0 + j * c).toFixed(1)}" y="${(y0 + i * c).toFixed(1)}" width="${c.toFixed(2)}" height="${c.toFixed(2)}" fill="rgb(${g},${g},${g})"/>`;
  }
  let s = `<g ${cles ? 'data-k="image"' : ''}><rect class="cadre" x="${x0 - 5}" y="${y0 - 5}" width="170" height="170" rx="6" fill="#fff" stroke="${on.image ? VIOLET : '#c9d3e6'}" stroke-width="3"/>${img}</g>`;
  s += T(x0 + 80, y0 + 194, `${N} × ${N} pixels`, { t: 14, c: GRIS });
  s += D.fleche(210, 144, 248, 144, { couleur: BLEU, ep: 5 });
  const E = [70, 107, 144, 181, 218], So = [64, 104, 144, 184, 224];
  E.forEach(y => So.forEach(z => { s += `<path d="M270 ${y}L392 ${z}" stroke="#b6c0d4" stroke-width="1.2"/>`; }));
  E.forEach(y => { s += `<circle cx="270" cy="${y}" r="10" fill="${on.image ? '#bbf7d0' : '#fff'}" stroke="${VERT}" stroke-width="2"/>`; });
  s += T(270, 252, '⋮', { t: 20, c: VERT });
  s += `<g ${cles ? 'data-k="sorties"' : ''}><rect class="cadre" x="374" y="44" width="80" height="232" rx="10" fill="${on.sorties ? '#ede9fe' : 'transparent'}" stroke="${on.sorties ? VIOLET : 'transparent'}" stroke-width="2"/>`;
  So.forEach(y => { s += `<circle cx="392" cy="${y}" r="10" fill="#bfdbfe" stroke="${BLEU}" stroke-width="2"/><path d="M402 ${y}H440" stroke="${GRIS}" stroke-width="2"/>`; });
  s += T(392, 262, '⋮', { t: 20, c: BLEU }) + '</g>';
  s += T(270, 300, 'Entrées', { t: 14, c: GRIS }) + T(410, 300, 'Sorties', { t: 14, c: GRIS });
  return `<g>${s}</g>`;
}
const ITI = [['s → A → B → C → s', '1h14'], ['s → A → C → B → s', '1h17'], ['s → B → C → A → s', '1h17'], ['s → B → A → C → s', '1h21'], ['s → C → A → B → s', '1h21'], ['s → C → B → A → s', '1h14']];

const PARAMS = [['ŷ = âx', '1'], ['ŷ = âx + b', '2'], ['réseau de la diapo 6', '640']];
function carnet1(o = {}) {
  let h = H.champ('Observations (x, y)', '(1, 3) (2, 5) (3, 5)') + H.champ('Modèle', 'ŷ = âx (b = 0)');
  if (o.but) h += H.champ('Problème', 'min Σ (y − ŷ)²', o.but === 'new' ? 'new' : '');
  let e = '';
  if (o.ecart) e += H.champ('Écart', 'y − ŷ', o.ecart === 'new' ? 'new' : '');
  if (o.essais?.length) e += H.table(['â', 'Σ (y − ŷ)²'], o.essais.map(a => [n(a), n(S1(a))]), { vu: o.min ? o.essais.indexOf(2) : -1 });
  if (o.estime) e += H.champ('Paramètre estimé', 'â = 2 (Σ = 3)', o.estime === 'new' ? 'new' : '');
  let p = '';
  if (o.params?.length) p += H.table(['Modèle', 'n paramètres'], o.params);
  if (o.essaisTot) p += H.champ('Tout tester (10 valeurs chacun)', o.essaisTot);
  if (o.deriver) p += H.champ('La voie du cours 3', 'dériver', o.deriver === 'new' ? 'new' : '');
  return H.env('data', 'Les données', 'diapo 5', h) + (e ? H.env('paquet', 'La somme des carrés', 'Σ (y − ŷ)²', e) : '')
    + (p ? H.env('trame', 'Les paramètres', 'n variables', p) : '') + (o.vide ? H.vide(o.vide) : '');
}

JEU.niveau('m6-n1', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'Un nuage de trois points et la droite ŷ = âx dont on règle le paramètre â, la somme des carrés des écarts, puis la surface à deux paramètres et le réseau de 640 paramètres',
  astuce: ASTUCE,
  init(S) { S.ajoute(S.fond.objets, cadre(470, 20, 410, 380)); },
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le cours 3 s'ouvre sur son <b>objectif</b> (diapo 4) : trouver le minimum d'une fonction,
        ${NUM.f('min<sub>x ∈ ℝ<sup>n</sup></sub> f(x)')}
        Première application, en intelligence artificielle : l'<b>estimation de paramètres</b> (diapo 5). On a trois observations
        (x, y) : (1, 3), (2, 5) et (3, 5). Le prof écrit le modèle ŷ = âx + b ; prenons d'abord b = 0 : on cherche la droite
        <b>ŷ = âx</b> qui passe au plus près des points.
        <p><b>Ta mission :</b> écrire ce problème comme une minimisation, puis comprendre pourquoi, avec des centaines de
        paramètres, il faut <b>dériver</b>.</p>`,
      panneau: () => carnet1({ vide: 'Le carnet se remplira au fil des étapes.' }),
      async scene(S, r) {
        S.dessine(modele1());
        const g = nuage(S, null);
        ecrire(S, 490, 172, [['Trois observations (x, y)', GRIS, 15], ['(1, 3)    (2, 5)    (3, 5)', ENCRE, 18, 800], ['Quelle droite ŷ = âx', GRIS, 15], ['passe au plus près ?', GRIS, 15], ['â = ?', VIOLET, 24, 900]], 34);
        if (r.anim) await S.apparait(g, 700);
      } },

    { titre: 'Le problème du cours 3', source: 'Cours 3 · diapo 4',
      cours: [
        { texte: 'Voici l\'objectif du cours 3, tel que le prof l\'écrit (diapo 4). La formule a trois morceaux.',
          faire: 'Clique sur les trois morceaux de la formule.',
          action: { clic: ['min', 'var', 'f'] },
          apres: `On cherche la <b>plus petite valeur</b> de f quand x parcourt <b>tout</b> ℝ<sup>n</sup> : x a n coordonnées réelles,
            et <b>aucune contrainte</b> ne le limite. Au cours 1, on appelait cela un problème <b>non contraint</b>.`,
          scene(S, c) {
            S.dessine(formuleSvg(k => c.vus.has(k)));
            ecrire(S, 490, 70, INFO_F[c.dernier] || (c.fait ? [['min f(x),  x ∈ ℝ^{n}', VIOLET, 22, 900], ['la plus petite valeur de f,', ENCRE, 16], ['sur tout ℝ^{n}, sans contrainte', ENCRE, 16]]
              : [['Clique sur un morceau', GRIS, 15], ['de la formule.', GRIS, 15]]), 36);
          },
          panneau: c => carnet1({ but: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Aux mondes 2 à 5, les programmes linéaires (les yaourts, le transport d\'acier…) s\'optimisaient <b>sous des contraintes</b>.',
      q: { p: 'Qu\'est-ce qui change avec le problème du cours 3, min<sub>x ∈ ℝ<sup>n</sup></sub> f(x) ?', colonne: true, o: [
        ['Il n\'y a plus de contraintes : x peut prendre toutes les valeurs de ℝ<sup>n</sup>', true, 'C\'est un problème non contraint (cours 1) : l\'ensemble des contraintes est l\'espace tout entier.'],
        ['Il ne peut plus y avoir qu\'une seule variable', false, 'x ∈ ℝ<sup>n</sup> a n coordonnées : n variables. Le réseau de la diapo 6 en aura 640.'],
        ['On ne peut plus traiter de problème de maximisation', false, 'Si : maximiser f revient à minimiser −f (cours 1, problèmes équivalents). Ce qui change, c\'est l\'absence de contraintes.']] },
      panneau: () => carnet1({ but: true }),
      scene(S, r) {
        S.dessine(formuleSvg(() => true));
        ecrire(S, 490, 60, [['Cours 1 et 2 : programme linéaire', GRIS, 15], ['max z = 4x_{A} + 5x_{B}', ENCRE, 17, 800], ['s. c.  2x_{A} + x_{B} ≤ 800, …', ENCRE, 17, 800], null,
          ['Cours 3 :', GRIS, 15], ['min f(x),  x ∈ ℝ^{n}', VIOLET, 20, 900], r.repondu ? ['aucune contrainte', VERT, 17, 800] : ['et les contraintes ?', GRIS, 16]], 32);
      } },

    { titre: 'Prédire, puis mesurer l\'écart', source: 'Cours 3 · diapo 5',
      cours: [
        { texte: `Le modèle <b>prédit</b> une valeur ŷ = âx pour chaque x. Essayons <b>â = 1</b> : la droite ŷ = x, en violet.
            Le prof compare chaque observation y à sa prédiction ŷ par la différence <b>y − ŷ</b>, l'<b>écart</b>.`,
          faire: 'Clique sur les trois observations.',
          action: { clic: ['o0', 'o1', 'o2'] },
          apres: 'Avec â = 1, la droite passe <b>sous</b> les trois points : les écarts 2, 3 et 2 sont positifs. Chaque écart mesure l\'erreur du modèle sur une observation.',
          scene(S, c) {
            S.dessine(modele1());
            nuage(S, 1, { ecarts: [0, 1, 2].filter(i => c.vus.has('o' + i)), cles: true, vus: c.vus });
            const i = c.dernier ? +c.dernier.slice(1) : -1, tete = ['â = 1 : ŷ = 1 × x', VIOLET, 16, 800];
            if (i < 0) ecrire(S, 490, 172, [tete, [c.fait ? 'écarts : 2, 3 et 2' : 'Clique sur une observation.', c.fait ? ROUGE : GRIS, c.fait ? 18 : 15, 800]], 36);
            else { const [x, y] = OBS[i]; ecrire(S, 490, 172, [tete, [`Observation (${x}, ${y})`, GRIS, 15], [`ŷ = 1 × ${x} = ${x}`, ENCRE, 18, 800], [`écart y − ŷ = ${y} − ${x} = ${y - x}`, ROUGE, 18, 800]], 36); }
          },
          panneau: c => carnet1({ but: true, ecart: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. On essaie maintenant <b>â = 3</b> : la droite ŷ = 3x.',
      q: { p: 'Pour l\'observation (2, 5), que vaut l\'écart y − ŷ ?', saisie: {
        verifier: NUM.nombre(-1, 0, 'Calcule d\'abord la prédiction ŷ = 3 × 2, puis y − ŷ.'), essai: '-1', aide: 'un nombre',
        ex: 'ŷ = 3 × 2 = 6, donc y − ŷ = 5 − 6 = <b>−1</b> : la droite passe au-dessus du point, l\'écart est négatif.' } },
      panneau: () => carnet1({ but: true, ecart: true }),
      scene(S, r) {
        S.dessine(modele1());
        nuage(S, 3, { ecarts: r.repondu ? [1] : [], fort: 1 });
        ecrire(S, 490, 172, [['â = 3 : ŷ = 3x', VIOLET, 16, 800], ['Observation (2, 5)', GRIS, 15]].concat(r.repondu
          ? [['ŷ = 3 × 2 = 6', ENCRE, 18, 800], ['y − ŷ = 5 − 6 = −1', ROUGE, 18, 800]] : [['y − ŷ = ?', ROUGE, 20, 800]]), 36);
      } },

    { titre: 'La somme des carrés', source: 'Cours 3 · diapo 5',
      cours: [
        { texte: 'Le prof ne garde pas les écarts tels quels : il les élève au <b>carré</b>, puis il les additionne. C\'est la quantité Σ (y − ŷ)<sup>2</sup> (Σ se lit « somme de »).',
          faire: 'Calcule la somme des carrés pour â = 1.',
          action: { bouton: 'Élever au carré et additionner' },
          apres: 'Pour â = 1 : Σ (y − ŷ)<sup>2</sup> = 4 + 9 + 4 = <b>17</b>. Plus cette somme est petite, plus la droite passe près des points.',
          async scene(S, c) {
            S.dessine(modele1());
            nuage(S, 1, { ecarts: [0, 1, 2] });
            const L = [['â = 1 : écarts y − ŷ', GRIS, 15], ['2  ;  3  ;  2', ROUGE, 18, 800], ['carrés : 2^{2}, 3^{2}, 2^{2}', GRIS, 15], ['4 + 9 + 4', ENCRE, 18, 800], ['Σ (y − ŷ)^{2} = 17', VIOLET, 22, 900]];
            if (!c.anim) { ecrire(S, 490, 172, c.fait ? L : L.slice(0, 2), 36); return; }
            const ts = [...ecrire(S, 490, 172, L, 36).querySelectorAll('text')];
            ts.slice(2).forEach(t => { t.style.opacity = 0; });
            for (const t of ts.slice(2)) { await S.pause(450); await S.apparait(t, 400); }
          },
          panneau: c => carnet1({ but: true, ecart: true, essais: c.fait ? [1] : [] }) },
        { texte: 'Comparons trois valeurs du paramètre â.',
          faire: 'Essaie les trois valeurs de â.',
          action: { bascule: ['â = 1', 'â = 2', 'â = 3'] },
          apres: c => ['Σ = 4 + 9 + 4 = 17 : la droite passe sous les points.', 'Σ = 1 + 1 + 1 = 3 : la plus petite des trois sommes.', 'Σ = 0 + 1 + 16 = 17 : la droite passe au-dessus.'][c.choix]
            + (c.fait ? ' Le meilleur â est celui qui rend la somme la plus petite : <b>estimer â, c\'est minimiser Σ (y − ŷ)<sup>2</sup></b>.' : ''),
          scene(S, c) {
            S.dessine(modele1());
            const a = [1, 2, 3][c.choix];
            nuage(S, a ?? null, { ecarts: a != null ? [0, 1, 2] : [] });
            if (a == null) { ecrire(S, 490, 172, [['Choisis une valeur de â.', GRIS, 15]]); return; }
            const e = OBS.map(([x, y]) => y - a * x);
            ecrire(S, 490, 172, [[`â = ${a} : écarts ${e.map(v => n(v)).join(' ; ')}`, ROUGE, 16, 800], [`Σ = ${e.map(v => n(v * v)).join(' + ')} = ${n(S1(a))}`, VIOLET, 20, 900]], 38);
          },
          panneau: c => carnet1({ but: true, ecart: true, essais: [1, 2, 3].filter((_, i) => c.vus.has(i)), min: c.fait }) }],
      texte: 'Retour à la mission. Un collègue essaie <b>â = 1,5</b>.',
      q: { p: 'Que vaut alors la somme des carrés Σ (y − ŷ)<sup>2</sup> ?', saisie: {
        verifier: NUM.nombre(6.5, 0.001, 'Les prédictions sont 1,5 ; 3 ; 4,5. Calcule les trois écarts, élève-les au carré, additionne.'), essai: '6,5', aide: 'un nombre',
        ex: 'Écarts : 3 − 1,5 = 1,5 ; 5 − 3 = 2 ; 5 − 4,5 = 0,5. Carrés : 2,25 + 4 + 0,25 = <b>6,5</b>. Mieux que â = 1 (17), moins bien que â = 2 (3).' } },
      panneau: r => carnet1({ but: true, ecart: true, essais: r.repondu ? [1, 1.5, 2, 3] : [1, 2, 3], min: true }),
      scene(S, r) {
        S.dessine(modele1());
        nuage(S, 1.5, { ecarts: r.repondu ? [0, 1, 2] : [] });
        ecrire(S, 490, 172, r.repondu ? [['â = 1,5 : écarts 1,5 ; 2 ; 0,5', ROUGE, 16, 800], ['Σ = 2,25 + 4 + 0,25 = 6,5', VIOLET, 20, 900]]
          : [['â = 1,5 : ŷ = 1,5x', VIOLET, 16, 800], ['Σ (y − ŷ)^{2} = ?', ROUGE, 20, 800]], 38);
      } },

    { titre: 'Une fonction à minimiser', source: 'Cours 3 · diapo 5',
      cours: [
        { texte: 'La somme des carrés change avec â. Faisons varier â de 0 à 4 et notons chaque somme sur un graphique, à droite.',
          faire: 'Fais varier â et regarde la courbe se tracer.',
          action: { bouton: 'Faire varier â de 0 à 4' },
          apres: 'La somme des carrés est une <b>fonction de â</b> : S(â) = Σ (y − ŷ)<sup>2</sup>. Le paramètre estimé est l\'endroit où elle est la plus petite : <b>â = 2</b>, S(2) = 3. C\'est un problème min f(x) avec <b>n = 1</b>.',
          async scene(S, c) {
            const gN = S.dessine('<g></g>'), gC = S.dessine(`<g>${P2.svg}</g>`), gT = S.dessine('<g></g>'), gI = S.dessine('<g></g>');
            const poser = (a, plein) => {
              gN.innerHTML = nuageSvg(a, { ecarts: [0, 1, 2], label: false });
              gT.innerHTML = trace(P2, S1, 0, plein ? 4 : a, { c: VIOLET }) + (plein ? P2.seg(2, 0, 2, 3, { couleur: VIOLET, pointille: true, ep: 2 }) : '') + P2.point(a, S1(a), { r: 6, fond: ORANGE });
              gI.innerHTML = lignes(530, 330, plein ? [['Minimum : â = 2', VIOLET, 18, 800], ['S(2) = 1 + 1 + 1 = 3', ENCRE, 17, 800]]
                : [[`â = ${n(a, 2)}`, VIOLET, 18, 800], [`S(â) = ${n(S1(a), 1)}`, ENCRE, 17, 800]], 32);
            };
            if (!c.anim) return poser(c.fait ? 2 : 0, c.fait);
            await S.tween(4200, (k, u) => poser(4 * u, false));
            poser(2, true);
          },
          panneau: c => carnet1({ but: true, essais: [1, 1.5, 2, 3], min: true, estime: c.fait ? 'new' : false }) },
        { texte: 'Sur la diapo 5, le prof montre deux figures : « 1 paramètre » et « 2 paramètres ».',
          faire: 'Regarde les deux cas.',
          action: { bascule: ['1 paramètre', '2 paramètres'] },
          apres: ['1 paramètre, â : S(â) dépend d\'une seule variable, son graphe est une <b>courbe</b> (n = 1).',
            '2 paramètres, â et b (le modèle complet ŷ = âx + b) : S(â, b) dépend de deux variables, son graphe est une <b>surface</b> au-dessus du plan (â, b) (n = 2).'],
          scene(S, c) {
            S.dessine(`<g opacity="${c.choix === 1 ? 0.35 : 1}">${P1b.svg}${trace(P1b, S1, 0, 4, { c: VIOLET })}${P1b.point(2, 3, { r: 6, fond: ORANGE })}</g>`);
            S.dessine(`<g opacity="${c.choix === 0 ? 0.35 : 1}">${bolSvg(675, 286)}</g>`);
            S.dessine(T(235, 390, '1 paramètre : courbe S(â)', { t: 15, g: 800, c: c.choix === 0 ? VIOLET : GRIS }) + T(675, 390, '2 paramètres : surface S(â, b)', { t: 15, g: 800, c: c.choix === 1 ? VIOLET : GRIS }));
          },
          panneau: c => carnet1({ but: true, estime: true, params: PARAMS.slice(0, c.vus.size) }) }],
      texte: 'Retour à la mission. Avec le modèle complet ŷ = âx + b, la somme des carrés S(â, b) est la surface dessinée à gauche.',
      q: { p: 'Où se trouve le couple estimé (â, b) ? (tu peux cliquer sur la surface)', colonne: true, o: [
        ['Au fond du bol, là où S est la plus petite', true, 'Estimer les paramètres, c\'est minimiser S : avec deux paramètres, le couple estimé est le point le plus bas de la surface.', 'fond'],
        ['Sur le bord, là où la surface remonte', false, 'Sur le bord, S est grande : les écarts y − ŷ y sont grands. On cherche la plus petite somme.', 'bord'],
        ['Au coin le plus haut de la surface', false, 'C\'est le pire couple de la figure : S y est la plus grande.', 'coin']] },
      panneau: () => carnet1({ but: true, estime: true, params: PARAMS.slice(0, 2) }),
      scene(S, r) {
        S.dessine(bolSvg(240, 300, { cles: true, gagne: r.repondu }));
        ecrire(S, 490, 64, [['Modèle complet', GRIS, 15], ['ŷ = âx + b', ENCRE, 18, 800], ['S(â, b) = Σ (y − ŷ)^{2}', VIOLET, 18, 800], null,
          r.repondu ? ['Au fond du bol :', VERT, 17, 800] : ['Où est le couple estimé ?', GRIS, 16], r.repondu ? ['S y est la plus petite.', VERT, 17, 800] : null], 34);
      } },

    { titre: '640 paramètres', source: 'Cours 3 · diapo 6',
      cours: [
        { texte: 'Deuxième application (diapo 6), le cours de réseaux de neurones du 2<sup>e</sup> semestre : une image de chiffre entre dans un réseau, qui minimise la même somme Σ (y − ŷ)<sup>2</sup>.',
          faire: 'Clique sur l\'image, puis sur les sorties.',
          action: { clic: ['image', 'sorties'] },
          apres: 'Chaque entrée est reliée à chaque sortie, un paramètre par lien : <b>64 entrées × 10 sorties = 640 paramètres</b>. Le problème min Σ (y − ŷ)<sup>2</sup> a alors <b>n = 640</b> variables.',
          scene(S, c) {
            S.dessine(reseauSvg(8, { image: c.vus.has('image'), sorties: c.vus.has('sorties') }, true));
            const L = [];
            if (c.vus.has('image')) L.push(['Image : 8 × 8 = 64 pixels', ENCRE, 16, 800], ['→ 64 entrées', VERT, 16, 800]);
            if (c.vus.has('sorties')) L.push(['10 sorties', BLEU, 16, 800]);
            if (c.fait) L.push(null, ['64 × 10 = 640 paramètres', VIOLET, 20, 900], ['min Σ (y − ŷ)^{2} : n = 640', ENCRE, 16, 800]);
            if (!L.length) L.push(['Clique sur l\'image,', GRIS, 15], ['puis sur les sorties.', GRIS, 15]);
            ecrire(S, 490, 70, L, 34);
          },
          panneau: c => carnet1({ but: true, estime: true, params: c.fait ? PARAMS : PARAMS.slice(0, 2) }) }],
      texte: 'Retour à la mission. Un autre réseau lit des images de <b>10 × 10 pixels</b>, avec toujours <b>10 sorties</b>.',
      q: { p: 'Combien de paramètres doit-il régler ?', saisie: {
        verifier: NUM.nombre(1000, 0, 'Compte d\'abord les entrées (une par pixel), puis multiplie par le nombre de sorties.'), essai: '1000', aide: 'un nombre entier',
        ex: '10 × 10 = 100 pixels, donc 100 entrées ; 100 × 10 = <b>1000 paramètres</b> : n = 1000.' } },
      panneau: r => carnet1({ but: true, estime: true, params: PARAMS.concat(r.repondu ? [['réseau 10 × 10 pixels', '1000']] : []) }),
      scene(S, r) {
        S.dessine(reseauSvg(10, { image: true, sorties: true }));
        ecrire(S, 490, 70, [['Image : 10 × 10 pixels', ENCRE, 16, 800], ['10 sorties', BLEU, 16, 800], null,
          r.repondu ? ['100 × 10 = 1000 paramètres', VIOLET, 20, 900] : ['paramètres = ?', ROUGE, 20, 800]], 34);
      } },

    { titre: 'Pourquoi dériver ?', source: 'Cours 3 · diapos 5 et 6 ; Cours 1 · diapos 11 et 12',
      cours: [
        { texte: 'Pour trouver le minimum, on pourrait <b>tout tester</b>. Disons qu\'on essaie 10 valeurs pour chaque paramètre.',
          faire: 'Compte les essais pour 1, 2 et 640 paramètres.',
          action: { bascule: ['1 paramètre', '2 paramètres', '640 paramètres'] },
          apres: ['10 valeurs de â : <b>10</b> calculs de S.', 'Chaque valeur de â avec chaque valeur de b : 10 × 10 = <b>100</b> essais.',
            '10 × 10 × … × 10, 640 fois : <b>10<sup>640</sup></b> essais, un 1 suivi de 640 zéros. Aucun ordinateur n\'en viendra à bout.'],
          scene(S, c) {
            let s = '';
            if (c.choix === 0) { s += `<path d="M60 200H420" stroke="${PALE}" stroke-width="2"/>`; for (let i = 0; i < 10; i++) s += `<circle cx="${78 + i * 36}" cy="200" r="7" fill="${VIOLET}"/>`; s += T(240, 240, 'â : 10 valeurs', { t: 15, c: GRIS }); }
            if (c.choix === 1) { for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) s += `<circle cx="${110 + j * 28}" cy="${60 + i * 28}" r="6" fill="${VIOLET}"/>`; s += T(236, 348, 'â : 10 valeurs', { t: 14, c: GRIS }) + T(80, 190, 'b', { t: 16, c: GRIS }); }
            if (c.choix === 2) s += T(240, 190, '10^{640}', { t: 72, g: 900, c: VIOLET }) + T(240, 240, 'un 1 suivi de 640 zéros', { t: 16, c: GRIS });
            if (c.choix == null) s += T(240, 200, 'Choisis un nombre de paramètres.', { t: 15, c: GRIS });
            S.dessine(`<g>${s}</g>`);
            ecrire(S, 490, 70, [[['1 paramètre (â)', '2 paramètres (â, b)', '640 paramètres (diapo 6)'][c.choix] || 'Tester toutes les valeurs', GRIS, 15],
              [['10 essais', '10 × 10 = 100 essais', '10 × 10 × … × 10'][c.choix] || '', VIOLET, 20, 900], c.choix === 2 ? ['= 10^{640} essais', VIOLET, 22, 900] : null], 36);
          },
          panneau: c => carnet1({ but: true, estime: true, params: PARAMS, essaisTot: c.fait ? '10 ; 100 ; 10⁶⁴⁰' : '' }) },
        { texte: 'Au cours 1, le prof a montré deux façons de chercher une solution optimale.',
          faire: 'Regarde les deux façons.',
          action: { bascule: ['Tester toutes les solutions', 'Étudier les variations'] },
          apres: ['Les itinéraires (cours 1, diapo 11) : 3 lieux, 6 itinéraires, tous testés. Possible avec 6 cas, pas avec 10<sup>640</sup>.',
            'L\'enclos (cours 1, diapo 12) : on étudie les variations de la fonction dérivable S(l), avec sa dérivée S′(l) = 5 − 2l. C\'est la voie du cours 3, l\'<b>optimisation différentielle</b> : on dérive.'],
          scene(S, c) {
            let s = '';
            if (c.choix === 0) s = T(40, 64, 'Cours 1 · diapo 11 : tester tous les itinéraires', { t: 14, c: GRIS, a: 'start' })
              + ITI.map(([a, b], i) => T(56, 110 + i * 36, `${i + 1}.   ${a}`, { t: 16, a: 'start' }) + T(420, 110 + i * 36, b, { t: 16, g: 800, c: b === '1h14' ? VERT : ENCRE, a: 'end' })).join('');
            if (c.choix === 1) s = T(40, 30, 'Cours 1 · diapo 12 : étudier les variations', { t: 14, c: GRIS, a: 'start' }) + PE1.svg + trace(PE1, ENC, 0, 5, { c: ROUGE })
              + PE1.seg(1.6, 6.25, 3.4, 6.25, { couleur: BLEU, pointille: true, ep: 2 }) + PE1.point(2.5, 6.25, { r: 7, fond: ORANGE });
            if (c.choix == null) s = T(240, 200, 'Choisis une façon de chercher.', { t: 15, c: GRIS });
            S.dessine(`<g>${s}</g>`);
            ecrire(S, 490, 70, c.choix === 0 ? [['3 lieux : 6 itinéraires', ENCRE, 17, 800], ['tous testés : 1h14 au mieux', VERT, 16, 800], null, ['640 paramètres :', GRIS, 15], ['10^{640} essais, impossible', ROUGE, 17, 800]]
              : c.choix === 1 ? [['Enclos : S(l) = (5 − l) × l', ENCRE, 17, 800], ['dérivée : S′(l) = 5 − 2l', VIOLET, 17, 800], ['maximum : l = 2,5 ; S = 6,25', ENCRE, 16, 800], null, ['→ le cours 3 : dériver', VIOLET, 19, 900]] : [], 34);
          },
          panneau: c => carnet1({ but: true, estime: true, params: PARAMS, essaisTot: '10 ; 100 ; 10⁶⁴⁰', deriver: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Le réseau 10 × 10 a 1000 paramètres. On n\'essaie que <b>2 valeurs</b> par paramètre.',
      q: { p: 'Combien de combinaisons faudrait-il tester ?', colonne: true, o: [
        ['2<sup>1000</sup> (2 × 2 × … × 2, 1000 fois) : bien trop pour un ordinateur', true, 'Chaque paramètre double le nombre de cas : 2<sup>1000</sup>, un nombre de 302 chiffres. D\'où le cours 3 : dériver au lieu de tout tester.'],
        ['2 × 1000 = 2000', false, 'On n\'additionne pas les choix : chaque valeur d\'un paramètre se combine avec toutes les valeurs des autres. C\'est 2 × 2 × … × 2 = 2<sup>1000</sup>.'],
        ['1000<sup>2</sup> = 1 000 000', false, 'Ce serait 1000 valeurs pour 2 paramètres. Ici, 2 valeurs pour chacun des 1000 paramètres : 2<sup>1000</sup>.']] },
      panneau: () => carnet1({ but: true, estime: true, params: PARAMS, essaisTot: '10 ; 100 ; 10⁶⁴⁰', deriver: true }),
      scene(S, r) {
        S.dessine(`<g>${T(240, 150, '2 × 2 × 2 × … × 2', { t: 34, g: 900, c: VIOLET })}<path d="M80 172Q80 186 94 186H386Q400 186 400 200" fill="none" stroke="${GRIS}" stroke-width="2"/>${T(240, 214, '1000 facteurs : un par paramètre', { t: 15, c: GRIS })}</g>`);
        ecrire(S, 490, 70, [['1000 paramètres', ENCRE, 17, 800], ['2 valeurs pour chacun', ENCRE, 17, 800], null,
          r.repondu ? ['2^{1000} combinaisons', VIOLET, 22, 900] : ['combinaisons = ?', ROUGE, 20, 800], r.repondu ? ['(302 chiffres)', GRIS, 15] : null], 34);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu as écrit l\'estimation de paramètres comme un problème de minimisation.'
        + H.cle('estimer des paramètres (diapos 5 et 6), c\'est résoudre <b>min Σ (y − ŷ)<sup>2</sup></b> : un problème min<sub>x ∈ ℝ<sup>n</sup></sub> f(x) '
          + 'sans contrainte, où n est le nombre de paramètres (1 pour ŷ = âx, 2 pour ŷ = âx + b, 640 pour le réseau de la diapo 6). '
          + 'Tout tester devient impossible : on <b>dérive</b> pour étudier les variations de f.'),
      panneau: () => carnet1({ but: true, estime: true, params: PARAMS, essaisTot: '10 ; 100 ; 10⁶⁴⁰', deriver: true }),
      scene(S) {
        S.dessine(modele1());
        nuage(S, 2, { ecarts: [0, 1, 2] });
        ecrire(S, 490, 172, [['Paramètre estimé', GRIS, 15], ['â = 2', VIOLET, 24, 900], ['Σ (y − ŷ)^{2} = 1 + 1 + 1 = 3', ENCRE, 17, 800], ['640 paramètres : on dérive', ROUGE, 17, 800]], 36);
      } }
  ]
});

/* =====================================================================================================
   m6-n2 · Les dérivées  (Cours 3, diapos 8 à 10 ; Cours 1, diapo 12)
   ===================================================================================================== */
/* le tableau des dérivées usuelles du prof (diapos 8 et 9) : f(x), domaine, f′(x) */
const TAB = [
  ['C constante (x^{0})', 'ℝ', '0'],
  ['x', 'ℝ', '1'],
  ['x^{n},  n ∈ ℕ', 'ℝ', 'nx^{n−1}'],
  ['1/x = x^{−1}', 'ℝ*', '−1/x^{2}'],
  ['1/x^{n} = x^{−n},  n ∈ ℕ', 'ℝ*', '−n/x^{n+1}'],
  ['x^{n},  n ∈ ℤ', 'ℝ*', 'nx^{n−1}'],
  ['√x = x^{1/2}', 'ℝ+*', '1/(2√x)'],
  ['x^{a},  a ∈ ℝ+', 'ℝ+*', 'ax^{a−1}'],
  ['ln x', 'ℝ+*', '1/x'],
  ['e^{x}', 'ℝ', 'e^{x}'],
  ['a^{x},  a ∈ ℝ+*', 'ℝ', 'ln x × a^{x}'],
  ['cos x', 'ℝ', '−sin x'],
  ['sin x', 'ℝ', 'cos x']
];
const AX_JUSTE = 'ln a × a^{x}';
const derTab = (i, corr) => i === 10 && corr ? AX_JUSTE : TAB[i][2];
/* ce que montre le cadre de droite quand on clique une ligne */
const INFO2 = [
  [['Constante', GRIS, 15], ['f(x) = 7   →   f′(x) = 0', ENCRE, 19, 800], ['une constante ne varie pas', GRIS, 15]],
  [['La fonction x', GRIS, 15], ['f(x) = x   →   f′(x) = 1', ENCRE, 19, 800]],
  [['Puissance, n ∈ ℕ', GRIS, 15], ['x^{3}   →   3x^{2}', ENCRE, 19, 800], ['l\'exposant descend devant', GRIS, 15], ['et diminue de 1', GRIS, 15]],
  [['Inverse, sur ℝ* (x ≠ 0)', GRIS, 15], ['1/x   →   −1/x^{2}', ENCRE, 19, 800], ['= (−1)x^{−2}', VIOLET, 17, 800]],
  [['1/x^{n}, n ∈ ℕ, ici n = 2', GRIS, 15], ['1/x^{2}   →   −2/x^{3}', ENCRE, 19, 800], ['= (−2)x^{−3}', VIOLET, 17, 800], ['prof : (−n)x^{−(n+1)}', GRIS, 15]],
  [['x^{n}, n ∈ ℤ : la même règle', GRIS, 15], ['x^{−2}   →   −2x^{−3}', ENCRE, 19, 800], ['n = −2 :  nx^{n−1}', VIOLET, 17, 800]],
  [['Racine, sur ℝ+* (x > 0)', GRIS, 15], ['√x   →   1/(2√x)', ENCRE, 19, 800], ['= ½ x^{−1/2} : la règle x^{a}', VIOLET, 17, 800], ['en x = 4 : 1/(2 × 2) = 1/4', GRIS, 15]],
  [['Puissance réelle, a ≥ 0', GRIS, 15], ['x^{1,5}   →   1,5 x^{0,5}', ENCRE, 19, 800], ['a = 1,5 :  ax^{a−1}', VIOLET, 17, 800]],
  [['Logarithme, sur ℝ+* (x > 0)', GRIS, 15], ['ln x   →   1/x', ENCRE, 19, 800]],
  [['Exponentielle', GRIS, 15], ['e^{x}   →   e^{x}', ENCRE, 19, 800], ['elle est sa propre dérivée', GRIS, 15]],
  [['a^{x}, a > 0 : x est en exposant', GRIS, 15], ['diapo :  a^{x}  →  ln x × a^{x}', ROUGE, 18, 800], ['!  à vérifier plus loin', ROUGE, 15]],
  [['Cosinus', GRIS, 15], ['cos x   →   −sin x', ENCRE, 19, 800], ['attention au signe −', GRIS, 15]],
  [['Sinus', GRIS, 15], ['sin x   →   cos x', ENCRE, 19, 800]]
];
/* tableau SVG : o.vus (Set d'indices dont f′ est montrée), o.cles (indices cliquables), o.fort (indice surligné),
   o.corr (aˣ corrigée) */
function tableauSvg(o = {}) {
  const x0 = 12, xs = [12, 212, 262, 488], y0 = 14, hT = 30, hL = 26;
  let s = `<rect x="${x0}" y="${y0}" width="476" height="${hT + 13 * hL}" rx="8" fill="#fff" stroke="#c9d3e6" stroke-width="2"/>`
    + `<rect x="${x0}" y="${y0}" width="476" height="${hT}" rx="8" fill="#ede9fe"/>`
    + T(112, y0 + 21, 'f(x)', { t: 15, c: VIOLET, g: 800 }) + T(237, y0 + 21, 'D_{f}', { t: 15, c: VIOLET, g: 800 }) + T(375, y0 + 21, 'f′(x)', { t: 15, c: VIOLET, g: 800 });
  TAB.forEach((l, i) => {
    const y = y0 + hT + i * hL, k = o.cles?.includes(i) ? `data-k="r${i}"` : '', vu = o.vus?.has(i), fort = o.fort === i;
    s += `<g ${k}><rect ${k ? 'class="cadre"' : ''} x="${x0 + 2}" y="${y + 1}" width="472" height="${hL - 2}" rx="4" fill="${fort ? '#ede9fe' : k && !vu ? '#fffbeb' : '#fff'}" stroke="${fort ? VIOLET : 'none'}" stroke-width="2"/>`
      + T(xs[0] + 10, y + 18, l[0], { t: 15, a: 'start' }) + T(237, y + 18, l[1], { t: 14, c: GRIS })
      + (vu ? T(375, y + 18, derTab(i, o.corr), { t: 15, g: 800, c: i === 10 ? (o.corr ? VERT : ROUGE) : VIOLET }) : T(375, y + 18, '?', { t: 15, c: PALE }))
      + (i === 10 && vu ? T(480, y + 18, '!', { t: 16, g: 900, c: ROUGE, a: 'end' }) : '') + '</g>';
    if (i) s += `<path d="M${x0 + 8} ${y}H${x0 + 468}" stroke="#eef2f7" stroke-width="1.5"/>`;
  });
  s += `<path d="M${xs[1]} ${y0}V${y0 + hT + 13 * hL}M${xs[2]} ${y0}V${y0 + hT + 13 * hL}" stroke="#e3e8f2" stroke-width="1.5"/>`;
  return `<g>${s}</g>`;
}
const tousVus = new Set(TAB.map((_, i) => i));
const jusqua = m => new Set(TAB.map((_, i) => i).filter(i => i <= m));

/* les cinq règles de la diapo 10, en cartes */
const REG = [['somme', 'Somme', '(f + g)′ = f′ + g′'], ['cst', 'Constante a', '(af)′ = af′'], ['prod', 'Produit', '(fg)′ = f′g + fg′'],
  ['quot', 'Quotient', '(f/g)′ = (f′g − fg′) / g^{2}'], ['comp', 'Composée', '(f ∘ g)′ = g′ × f′ ∘ g']];
function reglesSvg(o = {}) {
  let s = T(250, 26, 'Diapo 10 : f et g dérivables, a une constante', { t: 14, c: GRIS });
  REG.forEach(([k, nom, f], i) => {
    const y = 40 + i * 74, vu = o.vus?.has(k), fort = o.fort === k;
    s += `<rect x="14" y="${y}" width="470" height="60" rx="12" fill="${fort ? '#ede9fe' : '#fff'}" stroke="${fort ? VIOLET : '#c9d3e6'}" stroke-width="${fort ? 3 : 2}"/>`
      + T(32, y + 35, nom, { t: 14, c: GRIS, a: 'start' }) + T(305, y + 37, vu ? f : '?', { t: 20, g: 800, c: vu ? (fort ? VIOLET : ENCRE) : PALE });
  });
  return `<g>${s}</g>`;
}
const REGN = Object.fromEntries(REG.map(r => [r[0], r[1]])), REGF = Object.fromEntries(REG.map(r => [r[0], r[2]]));
const R3 = new Set(['somme', 'cst', 'prod']), R4 = new Set(['somme', 'cst', 'prod', 'quot']), R5 = new Set(REG.map(r => r[0]));

/* la machine f ∘ g de la diapo 10 */
function machineSvg(G, F, o = {}) {
  const boite = (k, y, nom, der) => `<g ${o.cles ? `data-k="${k}"` : ''}><rect class="cadre" x="110" y="${y}" width="280" height="72" rx="14" fill="${o.vus?.has(k) ? '#ede9fe' : '#fff'}" stroke="${o.vus?.has(k) ? VIOLET : '#c9d3e6'}" stroke-width="3"/>`
    + T(250, y + (o.vus?.has(k) ? 31 : 43), nom, { t: 20, g: 800 }) + (o.vus?.has(k) ? T(250, y + 58, der, { t: 16, g: 800, c: VIOLET }) : '') + '</g>';
  return `<g>${T(250, 44, 'x', { t: 22, g: 800 })}${D.fleche(250, 54, 250, 84, { couleur: GRIS, ep: 3 })}${boite('g', 88, G[0], G[1])}`
    + `${D.fleche(250, 164, 250, 194, { couleur: GRIS, ep: 3 })}${boite('f', 198, F[0], F[1])}${D.fleche(250, 274, 250, 304, { couleur: GRIS, ep: 3 })}`
    + T(250, 334, o.sortie, { t: 20, g: 800, c: VIOLET }) + T(250, 380, 'f ∘ g : g d\'abord, puis f (lu « f rond g »)', { t: 14, c: GRIS }) + '</g>';
}

/* l'enclos du cours 1 : courbe S(l) à gauche, rectangle à droite */
function enclosSvg(l, o = {}) {
  let s = T(40, 28, 'Cours 1 · diapo 12 : S(l) = (5 − l) × l', { t: 14, c: GRIS, a: 'start' }) + PE1.svg + trace(PE1, ENC, 0, 5, { c: ROUGE });
  if (o.tangente) s += PE1.seg(1.6, 6.25, 3.4, 6.25, { couleur: BLEU, pointille: true, ep: 2.5 });
  if (l != null) s += PE1.seg(l, 0, l, ENC(l), { couleur: PALE, pointille: true, ep: 2 }) + PE1.point(l, ENC(l), { r: 7, fond: ORANGE });
  if (l != null && o.rect !== false) {
    const L = 5 - l, u = 46, x = 520, y = 40;
    s += `<rect x="${x}" y="${y}" width="${L * u}" height="${l * u}" fill="#fef3c7" stroke="${BRUN}" stroke-width="3"/>`
      + T(x + L * u / 2, y + l * u + 20, `L = 5 − l = ${n(L)}`, { t: 14, c: BRUN }) + T(x + L * u + 10, y + l * u / 2 + 5, `l = ${n(l)}`, { t: 14, c: BRUN, a: 'start' });
  }
  return `<g>${s}</g>`;
}

function carnet2(o = {}) {
  const lg = [...(o.lignes || [])].sort((a, b) => a - b);
  const rows = lg.map(i => [ht(TAB[i][0]), i === 10 ? (o.corr ? `<b style="color:${VERT}">${ht(AX_JUSTE)}</b>` : `<span style="color:${ROUGE}">${ht(TAB[10][2])} (diapo) !</span>`) : ht(TAB[i][2])]);
  let h = rows.length ? H.table(['f(x)', 'f′(x)'], rows) : H.vide('Clique sur les lignes du tableau.');
  let r = (o.regles ? [...o.regles] : []).map(k => H.champ(REGN[k], ht(REGF[k]), o.nouv === k ? 'new' : '')).join('');
  let e = o.enclos ? H.champ('S(l) = (5 − l) × l', o.enclos === true ? 'S′(l) = 5 − 2l' : o.enclos) : '';
  return H.env('data', 'Le tableau', 'diapos 8 et 9', h) + (r ? H.env('paquet', 'Les règles', 'diapo 10', r) : '') + (e ? H.env('trame', 'L\'enclos', 'cours 1', e) : '');
}
const exemple = (S, L, pas = 34) => ecrire(S, 516, 62, L, pas);
async function lignesAnimees(S, L, c, pas = 34, deja = 1) {
  if (!c.anim) { exemple(S, c.fait ? L : L.slice(0, deja), pas); return; }
  const ts = [...exemple(S, L, pas).querySelectorAll('text')];
  ts.slice(deja).forEach(t => { t.style.opacity = 0; });
  for (const t of ts.slice(deja)) { await S.pause(500); await S.apparait(t, 400); }
}

JEU.niveau('m6-n2', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'Le tableau des dérivées usuelles du prof, à révéler ligne par ligne, puis les cinq règles de calcul (somme, constante, produit, quotient, composée) et l\'enclos du cours 1',
  astuce: ASTUCE,
  init(S) { S.ajoute(S.fond.objets, cadre(498, 14, 390, 392)); },
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Au cours 1 (diapo 12), le fermier construisait un enclos rectangulaire de surface S(l) = (5 − l) × l, et le prof
        étudiait ses variations avec la <b>dérivée</b> S′(l) = 5 − 2l. D'où vient-elle ?
        <p>Le cours 3 rappelle les outils : le <b>tableau des dérivées usuelles</b> (diapos 8 et 9) et cinq <b>règles de calcul</b>
        (diapo 10). Ce sont eux qui servent à « dériver pour optimiser ».</p>
        <p><b>Ta mission :</b> remplir le tableau, apprendre les règles, puis retrouver S′(l) toi-même.</p>`,
      panneau: () => carnet2(),
      async scene(S, r) {
        const g = S.dessine(tableauSvg());
        exemple(S, [['Cours 1 · l\'enclos', GRIS, 15], ['S(l) = (5 − l) × l', ENCRE, 20, 800], ['S′(l) = 5 − 2l', VIOLET, 20, 800], ['D\'où vient S′ ?', ROUGE, 18, 800], null,
          ['Diapos 8 et 9 : le tableau', GRIS, 15], ['Diapo 10 : les règles de calcul', GRIS, 15]], 36);
        if (r.anim) await S.apparait(g, 700);
      } },

    { titre: 'Les puissances', source: 'Cours 3 · diapo 8',
      cours: [
        { texte: 'Le prof rappelle les dérivées usuelles (diapo 8). Chaque ligne donne une fonction f, son <b>domaine</b> D<sub>f</sub> (là où elle est définie) et sa <b>dérivée</b> f′.',
          faire: 'Clique sur les trois premières lignes du tableau.',
          action: { clic: ['r0', 'r1', 'r2'] },
          apres: 'Une constante a une dérivée nulle, x a pour dérivée 1, et x<sup>n</sup> devient <b>nx<sup>n−1</sup></b> : l\'exposant descend devant et diminue de 1 (x<sup>3</sup> → 3x<sup>2</sup>).',
          scene(S, c) {
            const vus = new Set([0, 1, 2].filter(i => c.vus.has('r' + i)));
            S.dessine(tableauSvg({ vus, cles: [0, 1, 2], fort: c.dernier ? +c.dernier.slice(1) : -1 }));
            exemple(S, c.dernier ? INFO2[+c.dernier.slice(1)] : [['Clique sur une ligne', GRIS, 15], ['du tableau (en jaune).', GRIS, 15]]);
          },
          panneau: c => carnet2({ lignes: [0, 1, 2].filter(i => c.vus.has('r' + i)) }) },
        { texte: 'Les trois lignes suivantes traitent les <b>puissances négatives</b> : 1/x<sup>n</sup> = x<sup>−n</sup>. Elles sont définies sur ℝ* (tous les réels sauf 0, où l\'on diviserait par 0).',
          faire: 'Clique sur les lignes 4, 5 et 6.',
          action: { clic: ['r3', 'r4', 'r5'] },
          apres: 'C\'est la <b>même règle</b> nx<sup>n−1</sup> avec un exposant négatif : 1/x<sup>2</sup> = x<sup>−2</sup> → (−2)x<sup>−3</sup> = −2/x<sup>3</sup>. La ligne « x<sup>n</sup>, n ∈ ℤ » les résume toutes.',
          scene(S, c) {
            const vus = new Set([0, 1, 2].concat([3, 4, 5].filter(i => c.vus.has('r' + i))));
            S.dessine(tableauSvg({ vus, cles: [3, 4, 5], fort: c.dernier ? +c.dernier.slice(1) : -1 }));
            exemple(S, c.dernier ? INFO2[+c.dernier.slice(1)] : [['Clique sur les lignes 4 à 6', GRIS, 15], ['(en jaune).', GRIS, 15]]);
          },
          panneau: c => carnet2({ lignes: [0, 1, 2].concat([3, 4, 5].filter(i => c.vus.has('r' + i))) }) }],
      texte: 'Retour à la mission. On croise maintenant la fonction <b>f(x) = 1/x<sup>3</sup></b>, définie pour x ≠ 0.',
      q: { p: 'Quelle est sa dérivée f′(x) ?', o: [
        ['−3/x<sup>4</sup>', true, '1/x<sup>3</sup> = x<sup>−3</sup> : n = 3 dans « 1/x<sup>n</sup> → −n/x<sup>n+1</sup> », donc −3/x<sup>4</sup> = (−3)x<sup>−4</sup>.'],
        ['−3/x<sup>2</sup>', false, 'L\'exposant −3 diminue de 1 : −3 − 1 = −4. La dérivée est (−3)x<sup>−4</sup> = −3/x<sup>4</sup>.'],
        ['3x<sup>2</sup>', false, 'C\'est la dérivée de x<sup>3</sup>. Ici x<sup>3</sup> est au dénominateur : 1/x<sup>3</sup> = x<sup>−3</sup> → −3/x<sup>4</sup>.']] },
      panneau: r => carnet2({ lignes: [0, 1, 2, 3, 4, 5] }),
      scene(S, r) {
        S.dessine(tableauSvg({ vus: jusqua(5), fort: 4 }));
        exemple(S, [['f(x) = 1/x^{3} = x^{−3}', ENCRE, 20, 800], ['ligne 1/x^{n}, avec n = 3', GRIS, 15]].concat(r.repondu
          ? [['f′(x) = (−3)x^{−4}', ENCRE, 19, 800], ['= −3/x^{4}', VIOLET, 22, 900]] : [['f′(x) = ?', ROUGE, 20, 800]]), 38);
      } },

    { titre: 'Racine, ln, exp, cos, sin', source: 'Cours 3 · diapo 9',
      cours: [
        { texte: 'La diapo 9 continue le tableau : la racine √x, les puissances réelles x<sup>a</sup>, le logarithme ln et l\'exponentielle e<sup>x</sup>.',
          faire: 'Clique sur les lignes 7 à 10.',
          action: { clic: ['r6', 'r7', 'r8', 'r9'] },
          apres: '√x = x<sup>1/2</sup> suit la règle des puissances : ½ x<sup>−1/2</sup> = 1/(2√x). Ces trois fonctions sont définies pour x > 0 (ℝ+*). ln x → 1/x, et e<sup>x</sup> est <b>sa propre dérivée</b>.',
          scene(S, c) {
            const vus = new Set([...jusqua(5)].concat([6, 7, 8, 9].filter(i => c.vus.has('r' + i))));
            S.dessine(tableauSvg({ vus, cles: [6, 7, 8, 9], fort: c.dernier ? +c.dernier.slice(1) : -1 }));
            exemple(S, c.dernier ? INFO2[+c.dernier.slice(1)] : [['Clique sur les lignes 7 à 10', GRIS, 15], ['(en jaune).', GRIS, 15]]);
          },
          panneau: c => carnet2({ lignes: [...jusqua(5)].concat([6, 7, 8, 9].filter(i => c.vus.has('r' + i))) }) },
        { texte: 'Les trois dernières lignes : a<sup>x</sup> (a > 0, la variable est en <b>exposant</b>), cos x et sin x.',
          faire: 'Clique sur les trois dernières lignes.',
          action: { clic: ['r10', 'r11', 'r12'] },
          apres: 'cos x → −sin x (attention au signe) et sin x → cos x. Pour a<sup>x</sup>, la diapo écrit « ln x × a<sup>x</sup> » : vérifions-le à l\'écran suivant.',
          scene(S, c) {
            const vus = new Set([...jusqua(9)].concat([10, 11, 12].filter(i => c.vus.has('r' + i))));
            S.dessine(tableauSvg({ vus, cles: [10, 11, 12], fort: c.dernier ? +c.dernier.slice(1) : -1 }));
            exemple(S, c.dernier ? INFO2[+c.dernier.slice(1)] : [['Clique sur les trois', GRIS, 15], ['dernières lignes (en jaune).', GRIS, 15]]);
          },
          panneau: c => carnet2({ lignes: [...jusqua(9)].concat([10, 11, 12].filter(i => c.vus.has('r' + i))) }) },
        { texte: 'Testons la ligne a<sup>x</sup> avec <b>a = e</b> : a<sup>x</sup> devient e<sup>x</sup>, dont la dérivée est e<sup>x</sup> (ligne au-dessus). On sait aussi que ln e = 1 (cours 1 : le minimum de ln x pour x ≥ e vaut 1).',
          faire: 'Compare la formule de la diapo et la formule corrigée.',
          action: { bascule: ['Formule de la diapo', 'Formule corrigée'] },
          apres: ['La diapo donne ln x × e<sup>x</sup> : en x = 2, ln 2 × e<sup>2</sup> ≈ 0,69 × e<sup>2</sup>, pas e<sup>2</sup>. <b>La formule de la diapo est fausse.</b>',
            'ln a × a<sup>x</sup> donne ln e × e<sup>x</sup> = 1 × e<sup>x</sup> = e<sup>x</sup> : on retrouve la ligne e<sup>x</sup>. <b>Erreur de la diapo 9</b> : elle écrit « ln x × a<sup>x</sup> » ; la dérivée de a<sup>x</sup> est <b>ln a × a<sup>x</sup></b>.'],
          scene(S, c) {
            S.dessine(tableauSvg({ vus: tousVus, fort: 10, corr: c.choix === 1 }));
            const L = [['Test avec a = e :  a^{x} = e^{x}', GRIS, 15], ['ligne e^{x} :  (e^{x})′ = e^{x}', ENCRE, 17, 800], null];
            if (c.choix === 0) L.push(['Diapo :  ln x × e^{x}', ROUGE, 19, 800], ['en x = 2 : ln 2 × e^{2} ≈ 0,69 e^{2}', ENCRE, 16, 800], ['≠ e^{2} : formule fausse', ROUGE, 17, 800]);
            else if (c.choix === 1) L.push(['Corrigée :  ln a × a^{x}', VERT, 19, 800], ['ln e × e^{x} = 1 × e^{x} = e^{x}', ENCRE, 16, 800], ['on retrouve la ligne e^{x}', VERT, 17, 800]);
            else L.push(['Choisis une formule.', GRIS, 15]);
            L.push(null, ['ln e = 1 : cours 1 (min ln x, x ≥ e)', GRIS, 14]);
            exemple(S, L, 34);
          },
          panneau: c => carnet2({ lignes: tousVus, corr: c.vus.has(1) }) }],
      texte: 'Retour à la mission. On rencontre maintenant la fonction <b>f(x) = 2<sup>x</sup></b>.',
      q: { p: 'Quelle est sa dérivée f′(x) ?', o: [
        ['ln 2 × 2<sup>x</sup>', true, 'C\'est la ligne a<sup>x</sup> avec a = 2, et la formule corrigée ln a × a<sup>x</sup> : ln 2 × 2<sup>x</sup> ≈ 0,69 × 2<sup>x</sup>.'],
        ['x × 2<sup>x−1</sup>', false, 'C\'est la règle des puissances x<sup>a</sup>, où x est la base. Dans 2<sup>x</sup>, x est en exposant : c\'est la ligne a<sup>x</sup>, ln a × a<sup>x</sup>.'],
        ['ln x × 2<sup>x</sup>', false, 'C\'est la formule de la diapo 9, fausse : avec a = e elle ne redonne pas e<sup>x</sup>. La bonne : ln a × a<sup>x</sup>, ici ln 2 × 2<sup>x</sup>.']] },
      panneau: () => carnet2({ lignes: tousVus, corr: true }),
      scene(S, r) {
        S.dessine(tableauSvg({ vus: tousVus, fort: 10, corr: true }));
        exemple(S, [['f(x) = 2^{x}', ENCRE, 20, 800], ['ligne a^{x}, avec a = 2', GRIS, 15]].concat(r.repondu
          ? [['f′(x) = ln 2 × 2^{x}', VIOLET, 22, 900], ['≈ 0,69 × 2^{x}', ENCRE, 17, 800]] : [['f′(x) = ?', ROUGE, 20, 800]]), 38);
      } },

    { titre: 'Somme, constante, produit', source: 'Cours 3 · diapo 10',
      cours: [
        { texte: 'Pour dériver une fonction qui n\'est pas dans le tableau, le prof donne des <b>règles de calcul</b> (diapo 10). f et g sont deux fonctions dérivables, a une constante.',
          faire: 'Regarde les trois premières règles, avec un exemple chacune.',
          action: { bascule: ['Somme', 'Constante', 'Produit'] },
          apres: ['(f + g)′ = f′ + g′ : on dérive chaque terme. (x<sup>3</sup> + sin x)′ = 3x<sup>2</sup> + cos x.',
            '(af)′ = af′ : la constante reste devant. (5 ln x)′ = 5 × 1/x = 5/x.',
            '(fg)′ = f′g + fg′ : <b>pas</b> f′ × g′. (x sin x)′ = 1 × sin x + x × cos x = sin x + x cos x.'],
          scene(S, c) {
            const k = ['somme', 'cst', 'prod'][c.choix];
            S.dessine(reglesSvg({ vus: new Set([...c.vus].map(i => ['somme', 'cst', 'prod'][i])), fort: k }));
            exemple(S, ({ somme: [['Somme : f = x^{3}, g = sin x', GRIS, 15], ['(x^{3} + sin x)′', ENCRE, 19, 800], ['= 3x^{2} + cos x', VIOLET, 21, 900]],
              cst: [['Constante a = 5, f = ln x', GRIS, 15], ['(5 ln x)′ = 5 × 1/x', ENCRE, 19, 800], ['= 5/x', VIOLET, 21, 900]],
              prod: [['Produit : f = x, g = sin x', GRIS, 15], ['f′ = 1,  g′ = cos x', ENCRE, 17, 800], ['f′g + fg′ = 1 × sin x + x cos x', ENCRE, 17, 800], ['= sin x + x cos x', VIOLET, 21, 900]] })[k]
              || [['Choisis une règle.', GRIS, 15]], 36);
          },
          panneau: c => carnet2({ lignes: tousVus, corr: true, regles: [...c.vus].sort().map(i => ['somme', 'cst', 'prod'][i]) }) },
        { texte: 'Appliquons la règle du produit à <b>x<sup>2</sup>e<sup>x</sup></b>, pas à pas : repérer f et g, les dériver avec le tableau, puis assembler.',
          faire: 'Lance le calcul.',
          action: { bouton: 'Dériver x²eˣ pas à pas' },
          apres: '(x<sup>2</sup>e<sup>x</sup>)′ = 2x e<sup>x</sup> + x<sup>2</sup>e<sup>x</sup>. Méthode : <b>repérer f et g</b>, les dériver avec le tableau, appliquer la règle.',
          async scene(S, c) {
            S.dessine(reglesSvg({ vus: R3, fort: 'prod' }));
            await lignesAnimees(S, [['f(x) = x^{2}e^{x} : un produit', GRIS, 15], ['f = x^{2}   →   f′ = 2x', ENCRE, 19, 800], ['g = e^{x}   →   g′ = e^{x}', ENCRE, 19, 800],
              ['f′g + fg′', GRIS, 15], ['= 2x e^{x} + x^{2}e^{x}', VIOLET, 21, 900]], c);
          },
          panneau: () => carnet2({ lignes: tousVus, corr: true, regles: ['somme', 'cst', 'prod'] }) }],
      texte: 'Retour à la mission. Voici <b>f(x) = x ln x</b> (pour x > 0).',
      q: { p: 'Quelle est sa dérivée f′(x) ?', o: [
        ['ln x + 1', true, 'Produit avec f = x, g = ln x : f′g + fg′ = 1 × ln x + x × 1/x = ln x + 1.'],
        ['1/x', false, 'C\'est f′ × g′ = 1 × 1/x : le produit des dérivées. La règle du prof est (fg)′ = f′g + fg′ = ln x + 1.'],
        ['ln x', false, 'Il manque le second terme fg′ = x × 1/x = 1 : (x ln x)′ = ln x + 1.']] },
      panneau: () => carnet2({ lignes: tousVus, corr: true, regles: ['somme', 'cst', 'prod'] }),
      scene(S, r) {
        S.dessine(reglesSvg({ vus: R3, fort: 'prod' }));
        exemple(S, [['f(x) = x ln x', ENCRE, 20, 800], ['f = x,  g = ln x', GRIS, 15]].concat(r.repondu
          ? [['f′g + fg′ = 1 × ln x + x × 1/x', ENCRE, 17, 800], ['= ln x + 1', VIOLET, 22, 900]] : [['f′(x) = ?', ROUGE, 20, 800]]), 38);
      } },

    { titre: 'Le quotient', source: 'Cours 3 · diapo 10',
      cours: [
        { texte: 'Quatrième règle : le <b>quotient</b> f/g (avec g ≠ 0). Appliquons-la à sin x / x.',
          faire: 'Lance le calcul.',
          action: { bouton: 'Dériver sin x / x' },
          apres: '(sin x / x)′ = (x cos x − sin x) / x<sup>2</sup>. On dérive le haut et le bas avec le tableau, puis on assemble.',
          async scene(S, c) {
            S.dessine(reglesSvg({ vus: R4, fort: 'quot' }));
            await lignesAnimees(S, [['f(x) = sin x / x : un quotient', GRIS, 15], ['f = sin x   →   f′ = cos x', ENCRE, 18, 800], ['g = x   →   g′ = 1', ENCRE, 18, 800],
              ['(f′g − fg′) / g^{2}', GRIS, 15], ['= (x cos x − sin x) / x^{2}', VIOLET, 20, 900]], c);
          },
          panneau: c => carnet2({ lignes: tousVus, corr: true, regles: c.fait ? ['somme', 'cst', 'prod', 'quot'] : ['somme', 'cst', 'prod'], nouv: 'quot' }) },
        { texte: 'Les règles du produit et du quotient se ressemblent. Ce qui les distingue :',
          faire: 'Compare les deux règles.',
          action: { bascule: ['Produit', 'Quotient'] },
          apres: ['(fg)′ = f′g + fg′ : un signe <b>+</b>, l\'ordre des deux termes ne compte pas.',
            '(f/g)′ = (f′g − fg′) / g<sup>2</sup> : un signe <b>−</b>, dans cet ordre (f′g d\'abord), et on divise par g<sup>2</sup>.'],
          scene(S, c) {
            const k = ['prod', 'quot'][c.choix];
            S.dessine(reglesSvg({ vus: R4, fort: k }));
            exemple(S, k === 'prod' ? [['Produit', GRIS, 15], ['(fg)′ = f′g + fg′', VIOLET, 21, 900], ['un signe +', ENCRE, 18, 800], ['l\'ordre ne compte pas', GRIS, 15]]
              : k === 'quot' ? [['Quotient (g ≠ 0)', GRIS, 15], ['(f′g − fg′) / g^{2}', VIOLET, 21, 900], ['un signe −, f′g d\'abord', ENCRE, 18, 800], ['on divise par g^{2}', GRIS, 15]]
              : [['Choisis une règle.', GRIS, 15]], 38);
          },
          panneau: () => carnet2({ lignes: tousVus, corr: true, regles: ['somme', 'cst', 'prod', 'quot'] }) }],
      texte: 'Retour à la mission. Voici <b>f(x) = e<sup>x</sup> / x</b> (pour x ≠ 0).',
      q: { p: 'Quelle est sa dérivée f′(x) ?', colonne: true, o: [
        ['(x e<sup>x</sup> − e<sup>x</sup>) / x<sup>2</sup>', true, 'f = e<sup>x</sup>, g = x : (f′g − fg′) / g<sup>2</sup> = (e<sup>x</sup> × x − e<sup>x</sup> × 1) / x<sup>2</sup>.'],
        ['(x e<sup>x</sup> + e<sup>x</sup>) / x<sup>2</sup>', false, 'Le signe + est celui du produit. Le quotient a un signe − : (f′g − fg′) / g<sup>2</sup> = (x e<sup>x</sup> − e<sup>x</sup>) / x<sup>2</sup>.'],
        ['e<sup>x</sup> / 1 = e<sup>x</sup>', false, 'On ne dérive pas le haut et le bas séparément : la règle est (f′g − fg′) / g<sup>2</sup> = (x e<sup>x</sup> − e<sup>x</sup>) / x<sup>2</sup>.']] },
      panneau: () => carnet2({ lignes: tousVus, corr: true, regles: ['somme', 'cst', 'prod', 'quot'] }),
      scene(S, r) {
        S.dessine(reglesSvg({ vus: R4, fort: 'quot' }));
        exemple(S, [['f(x) = e^{x} / x', ENCRE, 20, 800], ['f = e^{x},  g = x', GRIS, 15]].concat(r.repondu
          ? [['(e^{x} × x − e^{x} × 1) / x^{2}', ENCRE, 17, 800], ['= (x e^{x} − e^{x}) / x^{2}', VIOLET, 21, 900]] : [['f′(x) = ?', ROUGE, 20, 800]]), 38);
      } },

    { titre: 'La composée', source: 'Cours 3 · diapo 10',
      cours: [
        { texte: 'Dernière règle : la <b>fonction composée</b> de g suivie de f, (f ∘ g)(x) = f(g(x)), lue « f rond g ». Exemple : sin(x<sup>2</sup>), où g élève au carré, puis f prend le sinus.',
          faire: 'Clique sur la machine g, puis sur la machine f.',
          action: { clic: ['g', 'f'] },
          apres: 'g(x) = x<sup>2</sup> se dérive en 2x ; f(u) = sin u se dérive en cos u (tableau).',
          scene(S, c) {
            S.dessine(machineSvg(['g : x ↦ x^{2}', 'g′(x) = 2x'], ['f : u ↦ sin u', 'f′(u) = cos u'], { cles: true, vus: c.vus, sortie: 'f(g(x)) = sin(x^{2})' }));
            exemple(S, [['(f ∘ g)(x) = f(g(x))', ENCRE, 19, 800], ['lue « f rond g »', GRIS, 15], null].concat(c.vus.has('g') ? [['g′(x) = 2x', VIOLET, 18, 800]] : [])
              .concat(c.vus.has('f') ? [['f′(u) = cos u', VIOLET, 18, 800]] : []).concat(c.vus.size ? [] : [['Clique sur les machines.', GRIS, 15]]), 36);
          },
          panneau: () => carnet2({ lignes: tousVus, corr: true, regles: ['somme', 'cst', 'prod', 'quot'] }) },
        { texte: 'La règle du prof : <b>(f ∘ g)′ = g′ × f′ ∘ g</b>. On dérive la machine extérieure f en gardant g(x) dedans, et on multiplie par g′.',
          faire: 'Lance le calcul.',
          action: { bouton: 'Dériver sin(x²)' },
          apres: '(sin(x<sup>2</sup>))′ = 2x × cos(x<sup>2</sup>) = 2x cos(x<sup>2</sup>). Le facteur g′ = 2x ne s\'oublie pas.',
          async scene(S, c) {
            S.dessine(machineSvg(['g : x ↦ x^{2}', 'g′(x) = 2x'], ['f : u ↦ sin u', 'f′(u) = cos u'], { vus: new Set(['g', 'f']), sortie: 'f(g(x)) = sin(x^{2})' }));
            await lignesAnimees(S, [['(f ∘ g)′ = g′ × f′ ∘ g', VIOLET, 19, 800], ['g′(x) = 2x', ENCRE, 18, 800], ['f′(g(x)) = cos(x^{2})', ENCRE, 18, 800],
              ['(sin(x^{2}))′ = 2x cos(x^{2})', VIOLET, 21, 900]], c);
          },
          panneau: c => carnet2({ lignes: tousVus, corr: true, regles: c.fait ? [...R5] : ['somme', 'cst', 'prod', 'quot'], nouv: 'comp' }) }],
      texte: 'Retour à la mission. Voici <b>f(x) = e<sup>3x</sup></b> : g multiplie par 3, puis f prend l\'exponentielle.',
      q: { p: 'Quelle est sa dérivée f′(x) ?', o: [
        ['3e<sup>3x</sup>', true, 'g(x) = 3x, g′ = 3 ; f(u) = e<sup>u</sup>, f′(g(x)) = e<sup>3x</sup>. Donc g′ × f′ ∘ g = 3e<sup>3x</sup>.'],
        ['e<sup>3x</sup>', false, 'Il manque le facteur g′ = 3 : (f ∘ g)′ = g′ × f′ ∘ g = 3e<sup>3x</sup>.'],
        ['3x e<sup>3x−1</sup>', false, 'C\'est la règle des puissances, qui ne s\'applique pas : la variable est en exposant. Composée : 3 × e<sup>3x</sup>.']] },
      panneau: () => carnet2({ lignes: tousVus, corr: true, regles: [...R5] }),
      scene(S, r) {
        S.dessine(machineSvg(['g : x ↦ 3x', 'g′(x) = 3'], ['f : u ↦ e^{u}', 'f′(u) = e^{u}'], { vus: new Set(r.repondu ? ['g', 'f'] : []), sortie: 'f(g(x)) = e^{3x}' }));
        exemple(S, [['f(x) = e^{3x}', ENCRE, 20, 800], ['(f ∘ g)′ = g′ × f′ ∘ g', GRIS, 15]].concat(r.repondu
          ? [['g′(x) = 3 ;  f′(g(x)) = e^{3x}', ENCRE, 17, 800], ['f′(x) = 3e^{3x}', VIOLET, 22, 900]] : [['f′(x) = ?', ROUGE, 20, 800]]), 38);
      } },

    { titre: 'L\'enclos', source: 'Cours 1 · diapo 12 ; Cours 3 · diapos 8 à 10',
      cours: [
        { texte: 'Retour au cours 1 (diapo 12) : 10 m de barrière, une largeur l et une longueur L = 5 − l. La surface vaut S(l) = (5 − l) × l.',
          faire: 'Essaie trois largeurs.',
          action: { bascule: ['l = 1', 'l = 2', 'l = 2,5'] },
          apres: ['S(1) = 4 × 1 = 4 m<sup>2</sup>.', 'S(2) = 3 × 2 = 6 m<sup>2</sup>.', 'S(2,5) = 2,5 × 2,5 = 6,25 m<sup>2</sup> : la plus grande (le prof : S<sub>max</sub> = 6,25 m<sup>2</sup>).'],
          scene(S, c) {
            const l = [1, 2, 2.5][c.choix];
            S.dessine(enclosSvg(l ?? null));
            ecrire(S, 516, 250, l != null ? [[`S(${n(l)}) = ${n(5 - l)} × ${n(l)}`, ENCRE, 19, 800], [`= ${n(ENC(l))} m^{2}`, VIOLET, 22, 900]] : [['Choisis une largeur l.', GRIS, 15]], 36);
          },
          panneau: () => carnet2({ lignes: tousVus, corr: true, regles: [...R5], enclos: 'S′(l) = ?' }) },
        { texte: 'Pour dériver S, développons d\'abord le produit.',
          faire: 'Développe S(l).',
          action: { bouton: 'Développer S(l)' },
          apres: 'S(l) = 5l − l<sup>2</sup> : une <b>somme</b> de 5 × l (une constante fois l) et de −1 × l<sup>2</sup>. Chaque morceau est dans le tableau.',
          async scene(S, c) {
            S.dessine(enclosSvg(2, { rect: false }));
            await lignesAnimees(S, [['S(l) = (5 − l) × l', ENCRE, 20, 800], ['= 5 × l − l × l', ENCRE, 19, 800], ['= 5l − l^{2}', VIOLET, 22, 900]], c, 38);
          },
          panneau: () => carnet2({ lignes: tousVus, corr: true, regles: [...R5], enclos: 'S′(l) = ?' }) }],
      texte: 'Retour à la mission. S(l) = 5l − l<sup>2</sup>.',
      q: { p: 'Que vaut la dérivée S′(l) ?', o: [
        ['5 − 2l', true, '(5l)′ = 5 × 1 = 5 et (−l<sup>2</sup>)′ = −2l : S′(l) = 5 − 2l, la dérivée du prof. La règle du produit donne pareil : (−1) × l + (5 − l) × 1 = 5 − 2l.'],
        ['−1', false, 'C\'est (5 − l)′ × l′ = (−1) × 1 : le produit des dérivées. Développe : (5l − l<sup>2</sup>)′ = 5 − 2l.'],
        ['5 − l', false, 'La dérivée de l<sup>2</sup> est 2l (x<sup>n</sup> → nx<sup>n−1</sup>), pas l : S′(l) = 5 − 2l.']] },
      panneau: r => carnet2({ lignes: tousVus, corr: true, regles: [...R5], enclos: r.repondu ? true : 'S′(l) = ?' }),
      scene(S, r) {
        S.dessine(enclosSvg(2.5, { rect: false, tangente: r.repondu }));
        ecrire(S, 516, 62, [['S(l) = 5l − l^{2}', ENCRE, 20, 800]].concat(r.repondu
          ? [['S′(l) = 5 − 2l', VIOLET, 22, 900], null, ['S′(2,5) = 5 − 5 = 0', ENCRE, 18, 800], ['tangente horizontale :', GRIS, 15], ['le maximum du cours 1', VERT, 17, 800]]
          : [['S′(l) = ?', ROUGE, 20, 800]]), 38);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu as retrouvé la dérivée de l\'enclos avec le tableau et les règles du prof.'
        + H.cle('le tableau (diapos 8 et 9) : x<sup>n</sup> → nx<sup>n−1</sup>, √x → 1/(2√x), ln x → 1/x, e<sup>x</sup> → e<sup>x</sup>, '
          + 'a<sup>x</sup> → <b>ln a</b> × a<sup>x</sup> (la diapo 9 écrit ln x, c\'est une erreur), cos x → −sin x, sin x → cos x. '
          + 'Les règles (diapo 10) : (f + g)′ = f′ + g′, (af)′ = af′, (fg)′ = f′g + fg′, (f/g)′ = (f′g − fg′)/g<sup>2</sup>, (f ∘ g)′ = g′ × f′ ∘ g.'),
      panneau: () => carnet2({ lignes: tousVus, corr: true, regles: [...R5], enclos: true }),
      scene(S) {
        S.dessine(tableauSvg({ vus: tousVus, corr: true }));
        exemple(S, [['Les outils pour dériver', GRIS, 15], ['tableau : diapos 8 et 9', ENCRE, 17, 800], ['règles : diapo 10', ENCRE, 17, 800], null,
          ['a^{x} → ln a × a^{x}', VERT, 18, 800], ['(diapo 9 : ln x, erreur)', ROUGE, 15], null, ['Enclos : S′(l) = 5 − 2l', VIOLET, 18, 800]], 34);
      } }
  ]
});

/* =====================================================================================================
   m6-n3 · Dérivées partielles et gradient  (Cours 3, diapo 11 ; diapo 12 = Exercice 1, sur Moodle)
   ===================================================================================================== */
const P3 = NUM.plan({ x: 50, y: 30, w: 405, h: 315, xmin: -4.5, xmax: 4.5, ymin: -3.5, ymax: 3.5,
  gradX: [-4, -3, -2, -1, 0, 1, 2, 3, 4], gradY: [-3, -2, -1, 0, 1, 2, 3], titreX: 'x', titreY: 'y' });
const KG = 0.25;   // les flèches du gradient sont dessinées au quart de leur longueur
/* flèche du vecteur (gx, gy) posée au point (x, y) ; vecteur nul : un rond */
function vecteur(x, y, gx, gy, o = {}) {
  const c = o.c || VIOLET;
  if (Math.hypot(gx, gy) < 1e-9) return `<circle cx="${P3.X(x)}" cy="${P3.Y(y)}" r="5" fill="#fff" stroke="${c}" stroke-width="2.5"/>`;
  return D.fleche(P3.X(x), P3.Y(y), P3.X(x + KG * gx), P3.Y(y + KG * gy), { couleur: c, ep: o.ep || 3.5 });
}
const GRILLE = [];
[-3, -1.5, 0, 1.5, 3].forEach(x => [-2, 0, 2].forEach(y => GRILLE.push([x, y])));
function champSvg(grad, o = {}) {
  return GRILLE.map(([x, y]) => `<circle cx="${P3.X(x)}" cy="${P3.Y(y)}" r="3" fill="${PALE}"/>` + vecteur(x, y, ...grad(x, y), { c: o.c, ep: 3 })).join('');
}
const G_X2 = (x, y) => [2 * x, 0], G_R = (x, y) => [2 * x, 2 * y];
const echelle3 = T(50, 392, 'flèches tracées au 1/4 de leur longueur', { t: 13, c: GRIS, a: 'start' });
const droite3 = (S, L, pas = 34) => ecrire(S, 506, 60, L, pas);

/* les quatre points de l'exemple du prof (f = x²) */
const PTS3 = [['A', -2, 1], ['B', 1, -2], ['C', 0, 2], ['D', 3, -1]];
function pointsX2(o = {}) {
  return PTS3.map(([nom, x, y]) => {
    const vu = o.vus?.has(nom);
    return (vu ? vecteur(x, y, 2 * x, 0) : '') + P3.point(x, y, { r: 7, fond: vu ? ORANGE : '#fff', k: o.cles ? nom : '', label: `${nom}(${n(x)}, ${n(y)})`, dy: -16 });
  }).join('');
}

/* la différentielle totale en trois cartes */
const DT = [['tx', '∂f/∂x · dx', '2 dx', 'x', ['y, z constantes :', '(2x)′ = 2 ; y^{2}, z^{3} → 0'], '∂f/∂x = 2'],
  ['ty', '∂f/∂y · dy', '2y dy', 'y', ['x, z constantes :', '(y^{2})′ = 2y ; 2x, z^{3} → 0'], '∂f/∂y = 2y'],
  ['tz', '∂f/∂z · dz', '3z^{2} dz', 'z', ['x, y constantes :', '(z^{3})′ = 3z^{2} ; 2x, y^{2} → 0'], '∂f/∂z = 3z^{2}']];
function differentielleSvg(vus, cles) {
  let s = T(250, 40, 'Diapo 11 : la différentielle totale', { t: 14, c: GRIS }) + T(250, 92, 'f(x, y, z) = 2x + y^{2} + z^{3}', { t: 22, g: 800 })
    + T(40, 211, 'df =', { t: 20, g: 800, a: 'start' });
  DT.forEach(([k, avant, apres], i) => {
    const x = 96 + i * 130, vu = vus.has(k);
    s += `<g ${cles ? `data-k="${k}"` : ''}><rect class="cadre" x="${x}" y="150" width="112" height="96" rx="12" fill="${vu ? '#ede9fe' : '#fff'}" stroke="${vu ? VIOLET : '#c9d3e6'}" stroke-width="2.5"/>`
      + T(x + 56, 184, avant, { t: 15, g: 800, c: vu ? GRIS : ENCRE }) + (vu ? T(x + 56, 222, apres, { t: 20, g: 900, c: VIOLET }) : T(x + 56, 222, '?', { t: 20, c: PALE })) + '</g>';
    if (i) s += T(x - 9, 206, '+', { t: 20, g: 800 });
  });
  if (vus.size === 3) s += T(250, 300, 'df = 2 dx + 2y dy + 3z^{2} dz', { t: 21, g: 900, c: VIOLET });
  return `<g>${s}</g>`;
}

/* le vecteur gradient en colonne, comme sur la diapo 11 */
const C6 = [['c1', '∂f/∂x_{1}', 'x_{2}', ['x_{2}, x_{3} constantes :', '(x_{1}x_{2})′ = x_{2} ; x_{3}^{2} → 0']],
  ['c2', '∂f/∂x_{2}', 'x_{1}', ['x_{1}, x_{3} constantes :', '(x_{1}x_{2})′ = x_{1} ; x_{3}^{2} → 0']],
  ['c3', '∂f/∂x_{3}', '2x_{3}', ['x_{1}, x_{2} constantes :', 'x_{1}x_{2} → 0 ; (x_{3}^{2})′ = 2x_{3}']]];
function colonneSvg(vus, cles, titre = 'f(x_{1}, x_{2}, x_{3}) = x_{1}x_{2} + x_{3}^{2}') {
  let s = T(250, 46, titre, { t: 21, g: 800 }) + T(96, 222, '∇f =', { t: 22, g: 800, a: 'end' })
    + `<path d="M126 92Q106 212 126 332M394 92Q414 212 394 332" fill="none" stroke="${ENCRE}" stroke-width="3"/>`;
  C6.forEach(([k, avant, apres], i) => {
    const y = 100 + i * 78, vu = vus.has(k);
    s += `<g ${cles ? `data-k="${k}"` : ''}><rect class="cadre" x="140" y="${y}" width="240" height="62" rx="12" fill="${vu ? '#ede9fe' : '#fff'}" stroke="${vu ? VIOLET : '#c9d3e6'}" stroke-width="2.5"/>`
      + T(260, y + 38, vu ? `${avant} = ${apres}` : avant, { t: 19, g: 800, c: vu ? VIOLET : ENCRE }) + '</g>';
  });
  return `<g>${s}</g>`;
}

function carnet3(o = {}) {
  let p = '';
  if (o.partielle) p += H.champ('Dérivée partielle ∂f/∂x', 'les autres variables constantes', o.partielle === 'new' ? 'new' : '');
  if (o.diff) p += H.champ('Différentielle totale', 'df = ∂f/∂x dx + ∂f/∂y dy + ∂f/∂z dz', o.diff === 'new' ? 'new' : '');
  let g = '';
  if (o.grad) g += H.champ('Gradient (nabla)', '∇f = (∂f/∂x<sub>1</sub>, …, ∂f/∂x<sub>n</sub>)', o.grad === 'new' ? 'new' : '');
  if (o.res?.length) g += H.table(['f', 'point', '∇f'], o.res);
  if (o.n) g += H.champ('Composantes de ∇f', 'n : une par variable (640 pour le réseau)', o.n === 'new' ? 'new' : '');
  return H.env('data', 'Plusieurs variables', 'diapo 11', p || H.vide('Le carnet se remplira au fil des étapes.')) + (g ? H.env('paquet', 'Le gradient', '∇f', g) : '');
}
const RES3 = [['x<sup>2</sup>', '(x, y)', '(2x, 0)'], ['x<sup>2</sup>', '(2, 3)', '(4, 0)'], ['x<sup>2</sup> + y<sup>2</sup>', '(x, y)', '(2x, 2y)'], ['3x + y<sup>2</sup>', '(2, 1)', '(3, 2)'],
  ['x<sub>1</sub>x<sub>2</sub> + x<sub>3</sub><sup>2</sup>', '(1, 2, 3)', '(2, 1, 6)'], ['x<sub>1</sub> + x<sub>2</sub><sup>2</sup> + x<sub>3</sub><sup>3</sup>', '(1, 2, 1)', '(1, 4, 3)']];

JEU.niveau('m6-n3', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'Un plan (x, y) où l\'on dérive une fonction de deux variables dans une direction puis dans l\'autre, la différentielle totale, et le gradient dessiné en flèches en chaque point',
  astuce: ASTUCE,
  init(S) { S.ajoute(S.fond.objets, cadre(488, 14, 396, 392)); },
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Au niveau 1, la somme des carrés du réseau de la diapo 6 dépendait de <b>640 paramètres</b> : c'est une fonction de
        640 variables. Le tableau du niveau 2 ne dérive que des fonctions d'<b>une</b> variable.
        <p>La diapo 11 donne les outils pour plusieurs variables : les <b>dérivées partielles</b>, la <b>différentielle totale</b>
        et le <b>gradient</b>.</p>
        <p><b>Ta mission :</b> calculer le gradient d'une fonction de plusieurs variables, et le dessiner.</p>`,
      panneau: () => carnet3(),
      async scene(S, r) {
        S.dessine(P3.svg);
        const g = S.dessine(`<g opacity=".35">${champSvg(G_X2)}</g>`);
        droite3(S, [['Une fonction de n variables', GRIS, 15], ['f(x_{1}, x_{2}, …, x_{n})', ENCRE, 19, 800], null, ['Comment la dériver ?', ROUGE, 18, 800],
          ['Que sont ces flèches ?', ROUGE, 18, 800], null, ['Réseau de la diapo 6 : n = 640', GRIS, 15]], 36);
        if (r.anim) await S.apparait(g, 900);
      } },

    { titre: 'Les dérivées partielles', source: 'Cours 3 · diapo 11',
      cours: [
        { texte: `Prenons f(x, y) = 3x + y<sup>2</sup> et le point M(1, 2). Le prof (diapo 11) : quand on dérive f <b>par rapport à x</b>,
            les autres variables sont <b>constantes</b>. On obtient la <b>dérivée partielle</b> ∂f/∂x (∂ se lit « d rond »).`,
          faire: 'Dérive dans une direction, puis dans l\'autre.',
          action: { bascule: ['∂f/∂x : y constant', '∂f/∂y : x constant'] },
          apres: ['On se déplace sur la droite horizontale y = 2 : f = 3x + 4 ne dépend plus que de x. ∂f/∂x = 3.',
            'On se déplace sur la droite verticale x = 1 : f = 3 + y<sup>2</sup> ne dépend plus que de y. ∂f/∂y = 2y, soit 4 en M.'],
          scene(S, c) {
            S.dessine(P3.svg);
            if (c.choix === 0) S.dessine(P3.seg(-4.5, 2, 4.5, 2, { couleur: VIOLET, ep: 4 }) + P3.fleche(1, 2, 2.4, 2, { couleur: VIOLET, ep: 4 }));
            if (c.choix === 1) S.dessine(P3.seg(1, -3.5, 1, 3.5, { couleur: BLEU, ep: 4 }) + P3.fleche(1, 2, 1, 0.6, { couleur: BLEU, ep: 4 }));
            S.dessine(P3.point(1, 2, { r: 7, label: 'M(1, 2)', dy: -16, dx: -40 }));
            const L = [['f(x, y) = 3x + y^{2}', ENCRE, 20, 800], null];
            if (c.choix === 0) L.push(['y reste constant (y = 2) :', GRIS, 15], ['f = 3x + 4, fonction de x', ENCRE, 17, 800], ['∂f/∂x = 3', VIOLET, 22, 900]);
            else if (c.choix === 1) L.push(['x reste constant (x = 1) :', GRIS, 15], ['f = 3 + y^{2}, fonction de y', ENCRE, 17, 800], ['∂f/∂y = 2y', BLEU, 22, 900], ['en M : 2 × 2 = 4', ENCRE, 17, 800]);
            else L.push(['Choisis une direction.', GRIS, 15]);
            droite3(S, L, 36);
          },
          panneau: c => carnet3({ partielle: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Soit maintenant <b>f(x, y) = x<sup>2</sup>y</b>.',
      q: { p: 'Que vaut la dérivée partielle ∂f/∂x ?', o: [
        ['2xy', true, 'y est une constante : (x<sup>2</sup>)′ × y = 2x × y = 2xy (règle (af)′ = af′).'],
        ['x<sup>2</sup>', false, 'C\'est ∂f/∂y : on a dérivé par rapport à y, x constant. Par rapport à x : 2xy.'],
        ['2x', false, 'y ne disparaît pas : c\'est une constante qui multiplie x<sup>2</sup>, et (af)′ = af′ : (x<sup>2</sup> × y)′ = 2x × y = 2xy.']] },
      panneau: () => carnet3({ partielle: true }),
      scene(S, r) {
        S.dessine(P3.svg + P3.seg(-4.5, 2, 4.5, 2, { couleur: VIOLET, ep: 4 }) + P3.point(1, 2, { r: 7, label: 'M(1, 2)', dy: -16, dx: -40 }));
        droite3(S, [['f(x, y) = x^{2}y', ENCRE, 20, 800], ['dériver par rapport à x :', GRIS, 15], ['y est une constante', GRIS, 15], null].concat(r.repondu
          ? [['∂f/∂x = 2x × y = 2xy', VIOLET, 21, 900], ['en M(1, 2) : 2 × 1 × 2 = 4', ENCRE, 16, 800]] : [['∂f/∂x = ?', ROUGE, 20, 800]]), 34);
      } },

    { titre: 'La différentielle totale', source: 'Cours 3 · diapo 11',
      cours: [
        { texte: `Pour trois variables, f(x, y, z). La <b>différentielle totale</b> (diapo 11) additionne les trois dérivées partielles,
            chacune multipliée par un petit accroissement dx, dy ou dz :` + NUM.f('df = ∂f/∂x dx + ∂f/∂y dy + ∂f/∂z dz'),
          faire: 'Clique sur les trois termes pour les calculer.',
          action: { clic: ['tx', 'ty', 'tz'] },
          apres: 'df = 2 dx + 2y dy + 3z<sup>2</sup> dz. Chaque terme est une dérivée partielle (les deux autres variables constantes), multipliée par son accroissement.',
          scene(S, c) {
            S.dessine(differentielleSvg(c.vus, true));
            const d = DT.find(t => t[0] === c.dernier);
            droite3(S, d ? [[`Par rapport à ${d[3]}`, GRIS, 15], [d[4][0], ENCRE, 16, 800], [d[4][1], ENCRE, 16, 800], [d[5], VIOLET, 22, 900]]
              : [['Clique sur un terme', GRIS, 15], ['de df.', GRIS, 15]], 36);
          },
          panneau: c => carnet3({ partielle: true, diff: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Soit <b>f(x, y, z) = xy + z</b>.',
      q: { p: 'Quelle est sa différentielle totale df ?', o: [
        ['y dx + x dy + dz', true, '∂f/∂x = y (y constant), ∂f/∂y = x (x constant), ∂f/∂z = 1 : df = y dx + x dy + dz.'],
        ['dx + dy + dz', false, '∂(xy)/∂x vaut y, pas 1 : y est une constante qui multiplie x. df = y dx + x dy + dz.'],
        ['y dx + x dy', false, 'Il manque le terme ∂f/∂z dz : (z)′ = 1, donc + dz. df = y dx + x dy + dz.']] },
      panneau: () => carnet3({ partielle: true, diff: true }),
      scene(S, r) {
        S.dessine(differentielleSvg(new Set(['tx', 'ty', 'tz']), false));
        droite3(S, [['Autre fonction :', GRIS, 15], ['f(x, y, z) = xy + z', ENCRE, 20, 800], null].concat(r.repondu
          ? [['∂f/∂x = y,  ∂f/∂y = x,  ∂f/∂z = 1', ENCRE, 16, 800], ['df = y dx + x dy + dz', VIOLET, 21, 900]] : [['df = ?', ROUGE, 20, 800]]), 34);
      } },

    { titre: 'Le gradient', source: 'Cours 3 · diapo 11',
      cours: [
        { texte: `Le <b>gradient</b> d'une fonction de n variables, noté ∇f (∇ se lit « nabla »), est le <b>champ de vecteurs</b>
            ∇f = (∂f/∂x<sub>1</sub>, ∂f/∂x<sub>2</sub>, …, ∂f/∂x<sub>n</sub>) : en chaque point, un vecteur. Exemple du prof (diapo 11) :
            f(x, y) = x<sup>2</sup> sur ℝ<sup>2</sup>.`,
          faire: 'Clique sur les quatre points pour y dessiner ∇f.',
          action: { clic: ['A', 'B', 'C', 'D'] },
          apres: '∂f/∂x = 2x et ∂f/∂y = 0 (x<sup>2</sup> ne contient pas y) : <b>∇f = (2x, 0)</b>. Tous les vecteurs sont horizontaux : c\'est le « champ de vecteurs horizontal » du prof. Sur l\'axe x = 0, ∇f = (0, 0).',
          scene(S, c) {
            S.dessine(P3.svg + echelle3);
            S.dessine(pointsX2({ vus: c.vus, cles: true }));
            const p = PTS3.find(q => q[0] === c.dernier);
            droite3(S, [['f(x, y) = x^{2}', ENCRE, 20, 800], ['∇f = (∂f/∂x, ∂f/∂y)', GRIS, 16, 800], ['= (2x, 0)', VIOLET, 21, 900], null].concat(p
              ? [[`en ${p[0]}(${n(p[1])}, ${n(p[2])}) :`, GRIS, 15], [`∇f = (2 × ${n(p[1])}, 0) = (${n(2 * p[1])}, 0)`, ENCRE, 18, 800]].concat(p[1] === 0 ? [['vecteur nul (rond)', GRIS, 15]] : [])
              : [['Clique sur un point.', GRIS, 15]]), 34);
          },
          panneau: c => carnet3({ partielle: true, diff: true, grad: c.fait ? 'new' : false, res: c.fait ? RES3.slice(0, 1) : [] }) }],
      texte: 'Retour à la mission. Toujours f(x, y) = x<sup>2</sup>, au point <b>(2, 3)</b>.',
      q: { p: 'Que vaut le gradient ∇f(2, 3) ? (deux nombres)', saisie: {
        verifier: NUM.nombres([4, 0], 0, 'Remplace x par 2 dans (2x, 0) ; y n\'intervient pas.'), essai: '4 ; 0', aide: 'deux nombres, par exemple 1 ; 2',
        ex: '∇f = (2x, 0) = (2 × 2, 0) = <b>(4, 0)</b> : y = 3 ne change rien, f ne dépend pas de y.' } },
      panneau: r => carnet3({ partielle: true, diff: true, grad: true, res: RES3.slice(0, r.repondu ? 2 : 1) }),
      scene(S, r) {
        S.dessine(P3.svg + echelle3 + (r.repondu ? vecteur(2, 3, 4, 0) : '') + P3.point(2, 3, { r: 7, label: '(2, 3)', dy: -16 }));
        droite3(S, [['f(x, y) = x^{2}', ENCRE, 20, 800], ['∇f = (2x, 0)', VIOLET, 19, 800], null, ['au point (2, 3) :', GRIS, 15],
          r.repondu ? ['∇f(2, 3) = (4, 0)', VIOLET, 22, 900] : ['∇f(2, 3) = ?', ROUGE, 20, 800]], 36);
      } },

    { titre: 'Deux champs de vecteurs', source: 'Cours 3 · diapo 11',
      cours: [
        { texte: 'Comparons le champ du prof, f(x, y) = x<sup>2</sup>, avec celui de f(x, y) = x<sup>2</sup> + y<sup>2</sup>.',
          faire: 'Affiche les deux champs.',
          action: { bascule: ['f = x²', 'f = x² + y²'] },
          apres: ['∇f = (2x, 0) : des flèches horizontales, nulles sur l\'axe x = 0.',
            '∂f/∂x = 2x et ∂f/∂y = 2y : ∇f = (2x, 2y). Les flèches s\'éloignent de (0, 0) et s\'allongent avec la distance ; en (0, 0), ∇f = (0, 0).'],
          scene(S, c) {
            S.dessine(P3.svg + echelle3);
            if (c.choix != null) S.dessine(champSvg(c.choix ? G_R : G_X2, { c: c.choix ? BLEU : VIOLET }));
            droite3(S, c.choix === 0 ? [['f(x, y) = x^{2}', ENCRE, 20, 800], ['∇f = (2x, 0)', VIOLET, 21, 900], ['champ horizontal', GRIS, 15]]
              : c.choix === 1 ? [['f(x, y) = x^{2} + y^{2}', ENCRE, 20, 800], ['∂f/∂x = 2x,  ∂f/∂y = 2y', ENCRE, 17, 800], ['∇f = (2x, 2y)', BLEU, 21, 900], ['en (3, 2) : (6, 4)', GRIS, 15]]
              : [['Choisis une fonction.', GRIS, 15]], 36);
          },
          panneau: c => carnet3({ partielle: true, diff: true, grad: true, res: RES3.slice(0, 2).concat(c.vus.has(1) ? [RES3[2]] : []) }) }],
      texte: 'Retour à la mission. Reprenons f(x, y) = 3x + y<sup>2</sup> (l\'étape des dérivées partielles), au point <b>(2, 1)</b>.',
      q: { p: 'Que vaut le gradient ∇f(2, 1) ? (deux nombres)', saisie: {
        verifier: NUM.nombres([3, 2], 0, 'Calcule ∂f/∂x et ∂f/∂y, puis remplace y par 1.'), essai: '3 ; 2', aide: 'deux nombres, par exemple 1 ; 2',
        ex: '∂f/∂x = 3 et ∂f/∂y = 2y = 2 × 1 = 2 : ∇f(2, 1) = <b>(3, 2)</b>.' } },
      panneau: r => carnet3({ partielle: true, diff: true, grad: true, res: RES3.slice(0, r.repondu ? 4 : 3) }),
      scene(S, r) {
        S.dessine(P3.svg + echelle3 + (r.repondu ? vecteur(2, 1, 3, 2) : '') + P3.point(2, 1, { r: 7, label: '(2, 1)', dy: -16, dx: -30 }));
        droite3(S, [['f(x, y) = 3x + y^{2}', ENCRE, 20, 800], ['∇f = (∂f/∂x, ∂f/∂y)', GRIS, 16, 800], null, ['au point (2, 1) :', GRIS, 15]].concat(r.repondu
          ? [['∇f = (3, 2 × 1) = (3, 2)', VIOLET, 21, 900]] : [['∇f(2, 1) = ?', ROUGE, 20, 800]]), 36);
      } },

    { titre: 'n variables', source: 'Cours 3 · diapo 11',
      cours: [
        { texte: 'Avec n variables x<sub>1</sub>, …, x<sub>n</sub>, le gradient a <b>n composantes</b>, une dérivée partielle par variable. Exemple à 3 variables : f(x<sub>1</sub>, x<sub>2</sub>, x<sub>3</sub>) = x<sub>1</sub>x<sub>2</sub> + x<sub>3</sub><sup>2</sup>.',
          faire: 'Clique sur les trois composantes du gradient.',
          action: { clic: ['c1', 'c2', 'c3'] },
          apres: '∇f = (x<sub>2</sub>, x<sub>1</sub>, 2x<sub>3</sub>). Au point (1, 2, 3) : ∇f = (2, 1, 6).',
          scene(S, c) {
            S.dessine(colonneSvg(c.vus, true));
            const d = C6.find(t => t[0] === c.dernier);
            droite3(S, (d ? [[d[3][0], GRIS, 15], [d[3][1], ENCRE, 16, 800], [`${d[1]} = ${d[2]}`, VIOLET, 21, 900]] : [['Clique sur une composante.', GRIS, 15]])
              .concat(c.fait ? [null, ['en (1, 2, 3) :', GRIS, 15], ['∇f = (2, 1, 6)', VIOLET, 21, 900]] : []), 34);
          },
          panneau: c => carnet3({ partielle: true, diff: true, grad: true, res: RES3.slice(0, 4).concat(c.fait ? [RES3[4]] : []) }) },
        { texte: 'Revenons au réseau de la diapo 6 et à sa somme des carrés S, fonction des 640 paramètres.',
          faire: 'Compare les deux gradients.',
          action: { bascule: ['3 variables', '640 variables'] },
          apres: ['3 variables : ∇f a 3 composantes.', 'Le réseau : ∇S a <b>640 composantes</b>, une dérivée partielle par paramètre. C\'est ce vecteur que le cours 3 va utiliser pour descendre vers le minimum.'],
          scene(S, c) {
            if (c.choix === 1) {
              S.dessine(`<g>${T(250, 46, 'S(x_{1}, x_{2}, …, x_{640}) : le réseau', { t: 20, g: 800 })}${T(96, 222, '∇S =', { t: 22, g: 800, a: 'end' })}`
                + `<path d="M126 70Q104 212 126 354M394 70Q416 212 394 354" fill="none" stroke="${ENCRE}" stroke-width="3"/>`
                + ['∂S/∂x_{1}', '∂S/∂x_{2}', '∂S/∂x_{3}', '⋮', '∂S/∂x_{640}'].map((t, i) => T(260, 104 + i * 58, t, { t: 20, g: 800, c: BLEU })).join('') + '</g>');
            } else S.dessine(colonneSvg(new Set(['c1', 'c2', 'c3']), false));
            droite3(S, c.choix === 1 ? [['640 paramètres (diapo 6)', GRIS, 15], ['∇S : 640 composantes', BLEU, 21, 900], ['une par paramètre', ENCRE, 17, 800]]
              : c.choix === 0 ? [['3 variables', GRIS, 15], ['∇f : 3 composantes', VIOLET, 21, 900], ['une par variable', ENCRE, 17, 800]] : [['Choisis un cas.', GRIS, 15]], 36);
          },
          panneau: c => carnet3({ partielle: true, diff: true, grad: true, res: RES3.slice(0, 5), n: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Soit <b>f(x<sub>1</sub>, x<sub>2</sub>, x<sub>3</sub>) = x<sub>1</sub> + x<sub>2</sub><sup>2</sup> + x<sub>3</sub><sup>3</sup></b>, au point <b>(1, 2, 1)</b>.',
      q: { p: 'Que vaut ∇f(1, 2, 1) ? (trois nombres)', saisie: {
        verifier: NUM.nombres([1, 4, 3], 0, 'Dérive par rapport à x₁, x₂, x₃ (les autres constantes), puis remplace.'), essai: '1 ; 4 ; 3', aide: 'trois nombres, par exemple 1 ; 2 ; 3',
        ex: '∇f = (1, 2x<sub>2</sub>, 3x<sub>3</sub><sup>2</sup>) = (1, 2 × 2, 3 × 1<sup>2</sup>) = <b>(1, 4, 3)</b>.' } },
      panneau: r => carnet3({ partielle: true, diff: true, grad: true, res: RES3.slice(0, r.repondu ? 6 : 5), n: true }),
      scene(S, r) {
        S.dessine(`<g>${T(250, 46, 'f = x_{1} + x_{2}^{2} + x_{3}^{3}', { t: 21, g: 800 })}${T(96, 222, '∇f =', { t: 22, g: 800, a: 'end' })}`
          + `<path d="M126 92Q106 212 126 332M394 92Q414 212 394 332" fill="none" stroke="${ENCRE}" stroke-width="3"/>`
          + (r.repondu ? ['∂f/∂x_{1} = 1', '∂f/∂x_{2} = 2x_{2}', '∂f/∂x_{3} = 3x_{3}^{2}'] : ['∂f/∂x_{1} = ?', '∂f/∂x_{2} = ?', '∂f/∂x_{3} = ?']).map((t, i) => T(260, 138 + i * 78, t, { t: 19, g: 800, c: r.repondu ? VIOLET : ENCRE })).join('') + '</g>');
        droite3(S, [['au point (1, 2, 1) :', GRIS, 15], r.repondu ? ['∇f = (1, 2 × 2, 3 × 1^{2})', ENCRE, 18, 800] : ['∇f(1, 2, 1) = ?', ROUGE, 20, 800],
          r.repondu ? ['= (1, 4, 3)', VIOLET, 22, 900] : null], 36);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais dériver une fonction de plusieurs variables et calculer son gradient. L\'exercice 1 du prof (diapo 12) est sur Moodle.'
        + H.cle('la dérivée partielle ∂f/∂x se calcule en gardant les autres variables <b>constantes</b> ; la différentielle totale est '
          + 'df = ∂f/∂x dx + ∂f/∂y dy + ∂f/∂z dz ; le <b>gradient</b> ∇f = (∂f/∂x<sub>1</sub>, …, ∂f/∂x<sub>n</sub>) est un champ de vecteurs à n composantes '
          + '(exemple du prof : f = x<sup>2</sup> sur ℝ<sup>2</sup>, ∇f = (2x, 0), champ horizontal).'),
      panneau: () => carnet3({ partielle: true, diff: true, grad: true, res: RES3, n: true }),
      scene(S) {
        S.dessine(P3.svg + echelle3 + champSvg(G_X2));
        droite3(S, [['Exemple du prof (diapo 11)', GRIS, 15], ['f(x, y) = x^{2}', ENCRE, 20, 800], ['∇f = (2x, 0)', VIOLET, 21, 900], ['champ horizontal', GRIS, 15], null,
          ['Exercice 1 (diapo 12) :', GRIS, 15], ['sur Moodle', ENCRE, 17, 800]], 34);
      } }
  ]
});

/* =====================================================================================================
   m6-n4 · Existe-t-il un minimum ?  (Cours 3, diapos 14 à 18 ; Cours 1, exemples de minimisation)
   ===================================================================================================== */
/* f₁ et f₂ : redessinées d'après l'allure des figures de la diapo 16 (dessin, pas de valeurs du prof) */
const F1 = x => 1.0357 * (x - 0.039) ** 2 - 1.7032 + 21.2148 * Math.exp(-((x - 0.9929) ** 2) / 4.8454);
const F2 = x => 0.025 * x ** 3 + 12 * Math.sin(0.9 * x);
const GV = x => 0.8 * (x - 2.5) ** 2 + 1;              // la parabole verte de la diapo 17 (dessin)
const M1 = [-1.98, F1(-1.98)], M2 = [3.3, F1(3.3)];    // les deux creux de f₁
const boite4 = { x: 70, y: 30, w: 360, h: 300 };
const PF1 = NUM.plan({ ...boite4, xmin: -10, xmax: 10, ymin: 0, ymax: 110, gradX: [-10, -5, 0, 5, 10], gradY: [0, 20, 40, 60, 80, 100], titreX: 'x', titreY: 'f<1>(x)' });
const PF2 = NUM.plan({ ...boite4, xmin: -15, xmax: 15, ymin: -100, ymax: 100, gradX: [-15, -10, -5, 0, 5, 10, 15], gradY: [-100, -50, 0, 50, 100], titreX: 'x', titreY: 'f<2>(x)' });
const PG = NUM.plan({ ...boite4, xmin: 0, xmax: 6, ymin: 0, ymax: 8 });
const PEX = NUM.plan({ ...boite4, xmin: -6, xmax: 2, ymin: 0, ymax: 8, gradX: [-6, -4, -2, 0, 2], gradY: [0, 2, 4, 6, 8], titreX: 'x', titreY: 'exp(x)' });
const PM = NUM.plan({ ...boite4, xmin: -2.5, xmax: 2.5, ymin: -6, ymax: 1, gradX: [-2, -1, 0, 1, 2], gradY: [-6, -4, -2, 0], titreX: 'x', titreY: '−x²' });
const PL = NUM.plan({ ...boite4, xmin: 0, xmax: 12, ymin: -2, ymax: 3, gradX: [0, 2, 4, 6, 8, 10, 12], gradY: [-2, -1, 0, 1, 2, 3], titreX: 'x', titreY: 'ln x' });
const PX = NUM.plan({ ...boite4, xmin: -1.5, xmax: 1.5, ymin: 0, ymax: 2.5, gradX: [-1, 0, 1], gradY: [0, 1, 2], titreX: 'x', titreY: 'f(x)' });
const PS = NUM.plan({ ...boite4, xmin: 0, xmax: 4, ymin: 0, ymax: 60, gradX: [0, 1, 2, 3, 4], gradY: [0, 20, 40, 60], titreX: 'â', titreY: 'S(â)' });
const S4 = a => 14 * a * a - 56 * a + 59;               // la somme des carrés du niveau 1, développée
const droite4 = (S, L, pas = 34, y = 60) => ecrire(S, 496, y, L, pas);
const legende4 = t => T(250, 398, t, { t: 14, c: GRIS });

const f1Svg = (o = {}) => PF1.svg + trace(PF1, F1, -10, 10, { c: BLEU });
const f2Svg = () => PF2.svg + trace(PF2, F2, -15, 15, { c: BLEU });
/* intervalle I dessiné sur l'axe des x */
const intervalle = (P, a, b, c = VIOLET) => `<path d="M${P.X(a)} ${P.y + P.h}H${P.X(b)}" stroke="${c}" stroke-width="7" stroke-linecap="round" opacity=".75"/>`;
/* la parabole verte et ses cordes (diapo 17) */
function convexeSvg(o = {}) {
  const vus = o.vus || new Set(), deux = vus.has('cx') && vus.has('cy'), bas = PG.y + PG.h;
  let s = PG.svg + trace(PG, GV, 0, 6, { c: VERT, ep: 3.5 });
  if (deux) {
    s += PG.seg(1, 0, 1, GV(1), { couleur: PALE, pointille: true, ep: 2 }) + PG.seg(5, 0, 5, GV(5), { couleur: PALE, pointille: true, ep: 2 })
      + PG.seg(1, GV(1), 5, GV(5), { couleur: ENCRE, ep: 3 });
    s += T(PG.X(1), bas + 22, 'x', { t: 16, g: 800, c: GRIS }) + T(PG.X(5), bas + 22, 'y', { t: 16, g: 800, c: GRIS });
  }
  if (deux && o.t != null) {
    const u = o.t * 1 + (1 - o.t) * 5, cv = o.t * GV(1) + (1 - o.t) * GV(5);
    s += PG.seg(u, 0, u, cv, { couleur: PALE, pointille: true, ep: 2 }) + PG.seg(0, cv, u, cv, { couleur: PALE, pointille: true, ep: 1.5 }) + PG.seg(0, GV(u), u, GV(u), { couleur: PALE, pointille: true, ep: 1.5 })
      + PG.point(u, cv, { r: 6, fond: '#fff' }) + PG.point(u, GV(u), { r: 6, fond: VERT });
    if (o.etiquette !== false) s += T(PG.X(u), bas + 22, 'tx + (1 − t)y', { t: 14, g: 800, c: VIOLET });
  }
  s += PG.point(1, GV(1), { r: 8, fond: vus.has('cx') ? ORANGE : '#fff', k: o.cles ? 'cx' : '' }) + PG.point(5, GV(5), { r: 8, fond: vus.has('cy') ? ORANGE : '#fff', k: o.cles ? 'cy' : '' });
  return `<g>${s}</g>`;
}
/* la corde entre les deux creux de f₁ */
function cordeF1(o = {}) {
  const vus = o.vus || new Set();
  let s = f1Svg();
  if (vus.has('m1') && vus.has('m2')) s += PF1.seg(...M1, ...M2, { couleur: ROUGE, ep: 3 }) + PF1.point(1.3, F1(1.3), { r: 6, fond: ROUGE });
  s += PF1.point(...M1, { r: 8, fond: vus.has('m1') ? ORANGE : '#fff', k: o.cles ? 'm1' : '' }) + PF1.point(...M2, { r: 8, fond: vus.has('m2') ? ORANGE : '#fff', k: o.cles ? 'm2' : '' });
  return `<g>${s}</g>`;
}

const CONDS = [
  ['1', 'I compact ⇒ au moins une solution'],
  ['2', 'I fermé et f coercive sur I ⇒ au moins une solution'],
  ['3', 'minimiseur x intérieur à I, f dérivable ⇒ f′(x) = 0'],
  ['4', 'deux fois dérivable ⇒ f″(x) ≥ 0 (la diapo écrit > 0)'],
  ['5', 'f′(x) = 0 et f″(x) > 0 ⇒ minimum strict local'],
  ['6', 'f convexe ⇒ tout minimum local est global'],
  ['7', 'f strictement convexe ⇒ au plus une solution']];
function carnet4(o = {}) {
  let p = H.champ('Problème (diapo 14)', 'inf<sub>x ∈ I</sub> f(x) : f(x) ≤ f(y) pour tout y ∈ I');
  if (o.local) p += H.champ('Solution locale', 'f(x) ≤ f(y) sur un voisinage de x', o.local === 'new' ? 'new' : '');
  let q = '';
  if (o.coer) q += H.champ('Coercive (diapo 16)', 'f(x) → +∞ quand ‖x‖ → +∞', o.coer === 'new' ? 'new' : '');
  if (o.conv) q += H.champ('Convexe (diapo 17)', 'courbe au-dessous de ses cordes', o.conv === 'new' ? 'new' : '');
  const c = CONDS.slice(0, o.conds || 0);
  return H.env('data', 'Le problème', 'diapo 14', p) + (q ? H.env('paquet', 'Deux propriétés', 'diapos 16 et 17', q) : '')
    + (c.length ? H.env('trame', 'Conditions d\'existence', 'diapo 18', H.table(['n°', 'condition'], c, { vu: o.vu ?? -1 })) : '');
}

JEU.niveau('m6-n4', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'Des courbes de fonctions d\'une variable : minimum global ou local, fonction coercive ou non, cordes d\'une fonction convexe, puis les sept conditions d\'existence du prof',
  astuce: ASTUCE,
  init(S) { S.ajoute(S.fond.objets, cadre(478, 14, 406, 392)); },
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le prof passe à l'optimisation en <b>une dimension</b> (diapo 14) : f est continue sur un intervalle I ⊂ ℝ, et l'on étudie
        ${NUM.f('inf<sub>x ∈ I</sub> f(x)')}
        c'est-à-dire : chercher un réel x ∈ I tel que <b>f(x) ≤ f(y) pour tout y ∈ I</b>. Mais une solution n'existe pas toujours
        (cours 1 : minimiser exp(x) sous x ≤ 0 n'en a pas).
        <p><b>Ta mission :</b> savoir reconnaître quand un minimum existe, avec les propriétés et les sept conditions des diapos 15 à 18.</p>`,
      panneau: () => carnet4(),
      async scene(S, r) {
        const g = S.dessine(f1Svg() + legende4('f₁, la fonction de la diapo 16 (redessinée)'));
        droite4(S, [['Diapo 14', GRIS, 15], ['inf f(x),  x ∈ I', VIOLET, 22, 900], ['trouver x ∈ I tel que', ENCRE, 16, 800], ['f(x) ≤ f(y) pour tout y ∈ I', ENCRE, 16, 800], null,
          ['Où est le minimum ?', ROUGE, 18, 800], ['Existe-t-il toujours ?', ROUGE, 18, 800]], 36);
        if (r.anim) await S.apparait(g, 700);
      } },

    { titre: 'Global ou local', source: 'Cours 3 · diapo 14',
      cours: [
        { texte: `Le prof distingue deux sortes de solutions. Une solution du problème : f(x) ≤ f(y) pour <b>tout</b> y de I (minimum <b>global</b>).
            Une solution <b>locale</b> : f(x) ≤ f(y) seulement sur un <b>voisinage</b> de x dans I, c'est-à-dire pour les y proches de x.`,
          faire: 'Compare les deux creux de f₁, sur I = [−10, 10].',
          action: { bascule: ['Creux en x ≈ −2', 'Creux en x ≈ 3,3'] },
          apres: ['En x ≈ −2, f₁ ≈ 6 : toute la courbe est au-dessus de la ligne pointillée. C\'est une <b>solution</b> du problème : un minimum global.',
            'En x ≈ 3,3, f₁ ≈ 16 : plus bas que ses voisins (bande violette), mais f₁(−2) ≈ 6 est plus petit. C\'est seulement une <b>solution locale</b>.'],
          scene(S, c) {
            let s = f1Svg() + intervalle(PF1, -10, 10);
            if (c.choix === 0) s += PF1.seg(-10, M1[1], 10, M1[1], { couleur: VERT, pointille: true, ep: 2.5 }) + PF1.point(...M1, { r: 8, fond: VERT });
            if (c.choix === 1) s += PF1.poly([[2.3, 0], [4.3, 0], [4.3, 110], [2.3, 110]], { fond: '#ede9fe', opacite: 0.55, couleur: VIOLET, ep: 1.5 }) + trace(PF1, F1, 2.3, 4.3, { c: BLEU })
              + PF1.seg(2.3, M2[1], 4.3, M2[1], { couleur: VIOLET, pointille: true, ep: 2.5 }) + PF1.point(...M2, { r: 8, fond: VIOLET }) + PF1.point(...M1, { r: 6, fond: '#fff' });
            S.dessine(s + legende4('I = [−10, 10] (trait violet sur l\'axe)'));
            droite4(S, c.choix === 0 ? [['x ≈ −2,  f₁ ≈ 6', ENCRE, 18, 800], ['f(x) ≤ f(y) pour tout y ∈ I', ENCRE, 16, 800], ['minimum global', VERT, 21, 900], ['une solution du problème', GRIS, 15]]
              : c.choix === 1 ? [['x ≈ 3,3,  f₁ ≈ 16', ENCRE, 18, 800], ['f(x) ≤ f(y) près de x seulement', ENCRE, 16, 800], ['minimum local', VIOLET, 21, 900], ['f₁(−2) ≈ 6 est plus petit', GRIS, 15]]
              : [['Choisis un creux.', GRIS, 15]], 36);
          },
          panneau: c => carnet4({ local: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. On ne cherche plus le minimum de f₁ que sur <b>I = [1, 10]</b>.',
      q: { p: 'Sur I = [1, 10], le point x ≈ 3,3 est-il une solution du problème inf<sub>x ∈ I</sub> f₁(x) ?', colonne: true, o: [
        ['Oui : sur [1, 10], aucun point de I n\'est plus bas', true, 'Le creux en x ≈ −2 n\'est pas dans I. Sur [1, 10], f₁(x) ≈ 16 ≤ f₁(y) pour tout y ∈ I (f₁(1) ≈ 20, f₁(10) ≈ 100) : c\'est une solution sur I.'],
        ['Non : x ≈ −2 reste plus bas', false, '−2 n\'appartient pas à I = [1, 10] : on ne compare qu\'aux y de I. Sur I, x ≈ 3,3 est le plus bas.'],
        ['Non : ce n\'est qu\'une solution locale', false, 'Sur [−10, 10], oui. Mais le problème a changé : sur I = [1, 10], aucun y de I ne fait mieux, c\'est une solution.']] },
      panneau: () => carnet4({ local: true }),
      scene(S, r) {
        let s = f1Svg() + intervalle(PF1, 1, 10) + PF1.point(...M2, { r: 8, fond: r.repondu ? VERT : '#fff' });
        if (r.repondu) s += PF1.seg(1, M2[1], 10, M2[1], { couleur: VERT, pointille: true, ep: 2.5 });
        S.dessine(s + legende4('I = [1, 10] (trait violet sur l\'axe)'));
        droite4(S, [['I = [1, 10]', VIOLET, 20, 900], ['x ≈ 3,3 :  f₁ ≈ 16', ENCRE, 18, 800], ['f₁(1) ≈ 20,  f₁(10) ≈ 100', GRIS, 15], null,
          r.repondu ? ['solution du problème sur I', VERT, 19, 900] : ['solution sur I ?', ROUGE, 19, 800]], 36);
      } },

    { titre: 'Fonction coercive', source: 'Cours 3 · diapo 16',
      cours: [
        { texte: `Le prof (diapo 16) : une fonction est <b>coercive</b> si
            ${NUM.f('lim f(x) = +∞  quand ‖x‖ → +∞, x ∈ X')}
            ‖x‖ est la longueur de x (en une dimension, |x|) : quand on s'éloigne, <b>dans un sens comme dans l'autre</b>, f monte sans limite.`,
          faire: 'Éloigne-toi vers les deux bords, pour f₁ puis pour f₂.',
          action: { bascule: ['f₁', 'f₂'] },
          apres: ['f₁ (diapo 16, à gauche) : des deux côtés, f₁ monte vers +∞. Elle est <b>coercive</b>.',
            'f₂ (diapo 16, à droite) : quand x → −∞, f₂ descend vers −∞. Elle n\'est <b>pas coercive</b>.'],
          async scene(S, c) {
            if (c.choix == null) { S.dessine(f1Svg()); droite4(S, [['Choisis une fonction.', GRIS, 15]]); return; }
            const P = c.choix ? PF2 : PF1, f = c.choix ? F2 : F1, m = c.choix ? 15 : 10;
            S.dessine(c.choix ? f2Svg() : f1Svg());
            const g = S.dessine('<g></g>');
            const poser = u => { g.innerHTML = P.point(-m * u, f(-m * u), { r: 7, fond: ORANGE }) + P.point(m * u, f(m * u), { r: 7, fond: ORANGE }); };
            const L = c.choix ? [['f₂ :', GRIS, 15], ['x → +∞ :  f₂ → +∞', ENCRE, 17, 800], ['x → −∞ :  f₂ → −∞', ROUGE, 17, 800], ['non coercive', ROUGE, 21, 900]]
              : [['f₁ :', GRIS, 15], ['x → +∞ :  f₁ → +∞', ENCRE, 17, 800], ['x → −∞ :  f₁ → +∞', ENCRE, 17, 800], ['coercive', VERT, 21, 900]];
            S.dessine(legende4(c.choix ? 'Exemple de fonction non coercive (f₂), redessinée' : 'Exemple de fonction coercive (f₁), redessinée'));
            if (c.anim) { poser(0); await S.tween(1600, k => poser(0.02 + 0.98 * k)); }
            poser(1);
            const fl = c.choix ? D.fleche(P.X(-15) + 18, P.Y(-90), P.X(-15) + 18, P.Y(-90) + 26, { couleur: ROUGE, ep: 3 }) : D.fleche(P.X(-10) + 18, P.Y(98), P.X(-10) + 18, P.Y(98) - 26, { couleur: VERT, ep: 3 });
            S.dessine(fl + D.fleche(P.X(m) - 18, P.Y(c.choix ? 88 : 98), P.X(m) - 18, P.Y(c.choix ? 88 : 98) - 26, { couleur: VERT, ep: 3 }));
            droite4(S, L, 36);
          },
          panneau: c => carnet4({ local: true, coer: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Cours 1 : minimiser exp(x) sous la contrainte x ≤ 0, donc sur X = ]−∞, 0].',
      q: { p: 'Sur X = ]−∞, 0], la fonction exp est-elle coercive ?', colonne: true, o: [
        ['Non : quand x → −∞, exp(x) tend vers 0, pas vers +∞', true, 'Le prof (cours 1) : exp tend vers 0 sans jamais l\'atteindre, et ce problème n\'a pas de solution optimale.'],
        ['Oui : exp(x) est toujours positive', false, 'Positive ne suffit pas : il faut f(x) → +∞ quand |x| → +∞ dans X. Ici exp(x) → 0.'],
        ['Oui : exp(x) → +∞ quand x → +∞', false, 'x → +∞ sort de X = ]−∞, 0]. Dans X, s\'éloigner veut dire x → −∞, où exp(x) → 0.']] },
      panneau: () => carnet4({ local: true, coer: true }),
      scene(S, r) {
        S.dessine(PEX.svg + trace(PEX, Math.exp, 0, 2, { c: PALE }) + trace(PEX, Math.exp, -6, 0, { c: BLEU }) + intervalle(PEX, -6, 0)
          + (r.repondu ? D.fleche(PEX.X(-6) + 40, PEX.Y(0.6), PEX.X(-6) + 6, PEX.Y(0.6), { couleur: ROUGE, ep: 3 }) : '') + legende4('X : x ≤ 0 (trait violet sur l\'axe)'));
        droite4(S, [['Cours 1 : min exp(x),  x ≤ 0', ENCRE, 17, 800], ['x → −∞ dans X', GRIS, 15]].concat(r.repondu
          ? [['exp(x) → 0, jamais atteint', ROUGE, 17, 800], ['non coercive', ROUGE, 21, 900], ['pas de solution optimale', GRIS, 15]] : [['coercive ?', ROUGE, 20, 800]]), 36);
      } },

    { titre: 'Fonction convexe', source: 'Cours 3 · diapo 17',
      cours: [
        { texte: 'Le prof (diapo 17) : une fonction est <b>convexe</b> si et seulement si (ssi) sa courbe représentative est <b>au-dessous de ses cordes</b>. Une corde relie deux points de la courbe.',
          faire: 'Clique sur les deux points de la courbe verte.',
          action: { clic: ['cx', 'cy'] },
          apres: 'La corde relie (x, f(x)) et (y, f(y)). Entre x et y, la courbe verte passe sous la corde.',
          scene(S, c) {
            S.dessine(convexeSvg({ vus: c.vus, cles: true }) + legende4('La figure de la diapo 17 (redessinée)'));
            droite4(S, c.vus.size === 2 ? [['La corde', ENCRE, 18, 800], ['relie (x, f(x)) et (y, f(y))', GRIS, 15], ['entre x et y : la courbe', ENCRE, 16, 800], ['est sous la corde', VERT, 18, 800]]
              : [['Clique sur les deux points', GRIS, 15], ['de la courbe.', GRIS, 15]], 36);
          },
          panneau: c => carnet4({ local: true, coer: true }) },
        { texte: 'Les points entre x et y s\'écrivent tx + (1 − t)y, avec t entre 0 et 1 (t = 1 : x ; t = 0 : y). C\'est l\'étiquette de la figure du prof.',
          faire: 'Fais glisser le point de x vers y.',
          action: { bouton: 'Faire glisser t de 1 à 0,5' },
          apres: 'En chaque point tx + (1 − t)y, la courbe (point vert) est sous la corde (point blanc) : en t = 0,5, la courbe vaut 1,2 et la corde 4,4. C\'est vrai pour <b>toutes</b> les cordes : la fonction verte est <b>convexe</b>.',
          async scene(S, c) {
            const g = S.dessine('<g></g>');
            S.dessine(legende4('La figure de la diapo 17 (redessinée)'));
            const L = [['t = 0,5 : le milieu, x = 3', GRIS, 15], ['corde : 4,4', ENCRE, 18, 800], ['courbe : 1,2', VERT, 18, 800], ['la courbe est sous la corde', VERT, 17, 800]];
            const vus = new Set(['cx', 'cy']);
            if (c.anim) await S.tween(1800, k => { g.innerHTML = convexeSvg({ vus, t: 1 - 0.5 * k, etiquette: false }); });
            g.innerHTML = convexeSvg({ vus, t: c.fait || c.anim ? 0.5 : null });
            droite4(S, c.fait || c.anim ? L : [['Lance le glissement.', GRIS, 15]], 36);
          },
          panneau: c => carnet4({ local: true, coer: true, conv: c.fait ? 'new' : false }) },
        { texte: 'Sur la même diapo, le prof pose la question : « f₁ convexe ? ». Traçons une corde de f₁, entre ses deux creux.',
          faire: 'Clique sur les deux creux de f₁.',
          action: { clic: ['m1', 'm2'] },
          apres: 'Entre les deux creux, la bosse de f₁ passe <b>au-dessus</b> de la corde rouge. Réponse à la question du prof : f₁ n\'est <b>pas convexe</b>.',
          scene(S, c) {
            S.dessine(cordeF1({ vus: c.vus, cles: true }) + legende4('f₁ (diapo 17, à gauche), redessinée'));
            droite4(S, c.vus.size === 2 ? [['Corde entre les deux creux', ENCRE, 17, 800], ['la bosse passe au-dessus', ROUGE, 18, 800], ['f₁ n\'est pas convexe', ROUGE, 21, 900]]
              : [['Q du prof : f₁ convexe ?', VIOLET, 18, 800], ['Clique sur les deux creux.', GRIS, 15]], 36);
          },
          panneau: c => carnet4({ local: true, coer: true, conv: true }) }],
      texte: 'Retour à la mission. Cours 1 : minimiser <b>−x<sup>2</sup></b>.',
      q: { p: 'La fonction x ↦ −x<sup>2</sup> est-elle convexe ?', colonne: true, o: [
        ['Non : sa courbe passe au-dessus de ses cordes', true, 'La corde entre x = −1 et x = 1 est à la hauteur −1, et la courbe monte à 0 entre les deux. À noter : la diapo 17 écrit aussi « f convexe si f′(x) = 0 n\'admet qu\'une solution » ; −x<sup>2</sup> a f′(x) = −2x = 0 pour la seule solution x = 0, et pourtant elle n\'est pas convexe (x = 0 est un maximum). Seule la définition par les cordes fait foi.'],
        ['Oui : f′(x) = −2x = 0 n\'a qu\'une solution, x = 0', false, 'C\'est la première phrase de la diapo 17, mais elle est imprécise : x = 0 est un maximum de −x<sup>2</sup>. Par les cordes, −x<sup>2</sup> n\'est pas convexe.'],
        ['Oui : sa courbe est au-dessous de ses cordes', false, 'C\'est l\'inverse : en 0 la courbe vaut 0, et la corde de −1 à 1 vaut −1. La courbe est au-dessus.']] },
      panneau: () => carnet4({ local: true, coer: true, conv: true }),
      scene(S, r) {
        S.dessine(PM.svg + trace(PM, x => -x * x, -2.5, 2.5, { c: BLEU }) + (r.repondu ? PM.seg(-1, -1, 1, -1, { couleur: ROUGE, ep: 3 }) + PM.point(-1, -1, { r: 6, fond: ORANGE }) + PM.point(1, -1, { r: 6, fond: ORANGE }) + PM.point(0, 0, { r: 6, fond: ROUGE }) : '')
          + legende4('Cours 1 : minimiser −x²'));
        droite4(S, [['f(x) = −x^{2}', ENCRE, 20, 800], ['f′(x) = −2x = 0 : x = 0 seul', GRIS, 15]].concat(r.repondu
          ? [['corde de −1 à 1 : hauteur −1', ENCRE, 16, 800], ['courbe en 0 : 0, au-dessus', ROUGE, 17, 800], ['pas convexe', ROUGE, 21, 900]] : [['convexe ?', ROUGE, 20, 800]]), 36);
      } },

    { titre: 'Conditions 1 et 2', source: 'Cours 3 · diapo 18',
      cours: [
        { texte: `La diapo 18 donne sept <b>conditions d'existence</b> pour inf<sub>x ∈ I</sub> f(x). Les deux premières :
            <br>1. Si I est <b>compact</b>, il existe au moins une solution.
            <br>2. Si I est <b>fermé</b> et f est <b>coercive</b> sur I (f(x) → +∞ quand |x| → ∞ en restant dans I), il existe au moins une solution.
            <br>Un intervalle <b>fermé</b> contient ses bornes finies : [a, b], [a, +∞[ ou ℝ tout entier ; <b>compact</b> veut dire fermé et borné, comme [a, b].`,
          faire: 'Examine les trois cas.',
          action: { bascule: ['f₁ sur [−10, 10]', 'f₁ sur ℝ', 'f₂ sur ℝ'] },
          apres: ['[−10, 10] est fermé et borné : compact. <b>Condition 1</b> : une solution existe (le creux en x ≈ −2).',
            'ℝ n\'est pas borné, donc pas compact ; mais ℝ est fermé et f₁ est coercive. <b>Condition 2</b> : une solution existe.',
            'ℝ n\'est pas compact et f₂ n\'est pas coercive : ni la condition 1 ni la 2 ne s\'appliquent. Et en effet f₂ descend vers −∞ : <b>pas de solution</b>.'],
          scene(S, c) {
            if (c.choix === 2) S.dessine(f2Svg() + D.fleche(PF2.X(-15) + 18, PF2.Y(-90), PF2.X(-15) + 18, PF2.Y(-90) + 26, { couleur: ROUGE, ep: 3 }) + legende4('f₂ sur ℝ'));
            else S.dessine(f1Svg() + (c.choix === 0 ? intervalle(PF1, -10, 10) + PF1.point(...M1, { r: 8, fond: VERT }) + legende4('I = [−10, 10] (trait violet)')
              : c.choix === 1 ? D.fleche(PF1.X(-10) + 18, PF1.Y(98), PF1.X(-10) + 18, PF1.Y(98) - 26, { couleur: VERT, ep: 3 }) + D.fleche(PF1.X(10) - 18, PF1.Y(98), PF1.X(10) - 18, PF1.Y(98) - 26, { couleur: VERT, ep: 3 })
                + PF1.point(...M1, { r: 8, fond: VERT }) + legende4('I = ℝ : f₁ → +∞ des deux côtés') : ''));
            droite4(S, c.choix === 0 ? [['I = [−10, 10]', VIOLET, 19, 900], ['fermé et borné : compact', ENCRE, 16, 800], ['condition 1', VERT, 21, 900], ['→ une solution existe', VERT, 16, 800]]
              : c.choix === 1 ? [['I = ℝ', VIOLET, 19, 900], ['pas borné : pas compact', ENCRE, 16, 800], ['fermé, f₁ coercive', ENCRE, 16, 800], ['condition 2', VERT, 21, 900], ['→ une solution existe', VERT, 16, 800]]
                : c.choix === 2 ? [['I = ℝ', VIOLET, 19, 900], ['pas compact', ENCRE, 16, 800], ['f₂ pas coercive', ENCRE, 16, 800], ['ni 1 ni 2', ROUGE, 21, 900], ['f₂ → −∞ : pas de solution', ROUGE, 16, 800]]
                  : [['Choisis un cas.', GRIS, 15]], 36);
          },
          panneau: c => carnet4({ local: true, coer: true, conv: true, conds: 2, vu: c.choix === 0 ? 0 : c.choix === 1 ? 1 : -1 }) }],
      texte: 'Retour à la mission. Cours 1 : minimiser ln(x) sous la contrainte x ≥ e, donc sur I = [e, +∞[ (e ≈ 2,72).',
      q: { p: 'Quelle condition de la diapo 18 garantit une solution ?', colonne: true, o: [
        ['La condition 2 : I est fermé et ln x → +∞ quand x → +∞', true, 'I = [e, +∞[ contient sa borne e : fermé, mais pas borné, donc pas compact. ln est coercive sur I. Le prof (cours 1) : solution unique x* = e, et le minimum vaut 1.'],
        ['La condition 1 : I est compact', false, 'I = [e, +∞[ n\'est pas borné, donc pas compact. C\'est la condition 2 qui s\'applique.'],
        ['Aucune : I n\'est pas borné', false, 'La condition 2 ne demande pas que I soit borné : fermé et f coercive suffisent.']] },
      panneau: () => carnet4({ local: true, coer: true, conv: true, conds: 2, vu: 1 }),
      scene(S, r) {
        S.dessine(PL.svg + trace(PL, Math.log, 0.15, Math.E, { c: PALE }) + trace(PL, Math.log, Math.E, 12, { c: BLEU }) + intervalle(PL, Math.E, 12)
          + PL.point(Math.E, 1, { r: 7, fond: r.repondu ? VERT : '#fff', label: 'x* = e', dy: -16 }) + legende4('I = [e, +∞[ (trait violet sur l\'axe)'));
        droite4(S, [['Cours 1 : min ln(x),  x ≥ e', ENCRE, 17, 800], ['I = [e, +∞[', VIOLET, 19, 900]].concat(r.repondu
          ? [['fermé, pas borné', ENCRE, 16, 800], ['ln x → +∞ : coercive', ENCRE, 16, 800], ['condition 2', VERT, 21, 900], ['x* = e, minimum 1', GRIS, 15]] : [['quelle condition ?', ROUGE, 19, 800]]), 36);
      } },

    { titre: 'Conditions 3, 4 et 5', source: 'Cours 3 · diapo 18',
      cours: [
        { texte: `Les conditions 3 à 5 utilisent la dérivée f′ et la <b>dérivée seconde</b> f″ (la dérivée de f′ : on dérive deux fois).
            <br>3. Si f est dérivable en un point x de l'intérieur de I qui est un minimiseur, alors <b>f′(x) = 0</b>.
            <br>5. Si f′(x) = 0 et <b>f″(x) > 0</b> (x intérieur), alors f admet un <b>minimum strict local</b> au voisinage de x.`,
          faire: 'Applique les conditions à deux fonctions.',
          action: { bascule: ['x² en 0', 'Enclos en 2,5'] },
          apres: ['f(x) = x<sup>2</sup> : f′(x) = 2x, nul en 0 ; f″(x) = 2 > 0. Condition 5 : minimum strict local en 0.',
            'S(l) = 5l − l<sup>2</sup> : S′(2,5) = 0, mais S″(l) = −2 < 0. La condition 5 ne s\'applique pas : l = 2,5 est le <b>maximum</b> de l\'enclos. f′ = 0 ne suffit pas.'],
          scene(S, c) {
            if (c.choix === 1) S.dessine(enclosSvg(2.5, { rect: false, tangente: true }));
            else S.dessine(PX.svg + trace(PX, x => x * x, -1.5, 1.5, { c: BLEU }) + (c.choix === 0 ? PX.seg(-0.6, 0, 0.6, 0, { couleur: VIOLET, pointille: true, ep: 3 }) + PX.point(0, 0, { r: 7, fond: VERT }) : '')
              + legende4('f(x) = x²'));
            droite4(S, c.choix === 0 ? [['f(x) = x^{2}', ENCRE, 20, 800], ['f′(x) = 2x,  f′(0) = 0', ENCRE, 17, 800], ['f″(x) = 2 > 0', ENCRE, 17, 800], ['condition 5 :', GRIS, 15], ['minimum strict local', VERT, 20, 900]]
              : c.choix === 1 ? [['S(l) = 5l − l^{2}', ENCRE, 20, 800], ['S′(2,5) = 5 − 5 = 0', ENCRE, 17, 800], ['S″(l) = −2 < 0', ROUGE, 17, 800], ['pas de minimum en 2,5', ROUGE, 18, 800], ['c\'est le maximum', GRIS, 15]]
                : [['Choisis une fonction.', GRIS, 15]], 36);
          },
          panneau: () => carnet4({ local: true, coer: true, conv: true, conds: 5, vu: 4 }) },
        { texte: 'La condition 4, telle que la diapo l\'écrit : « si f est deux fois dérivable en un tel point (un minimiseur), alors f″(x) > 0 ». Testons-la sur x<sup>4</sup>.',
          faire: 'Compare x² et x⁴ en x = 0.',
          action: { bascule: ['x²', 'x⁴'] },
          apres: ['x<sup>2</sup> : 0 est un minimiseur et f″(0) = 2 > 0.',
            'x<sup>4</sup> : 0 est aussi un minimiseur (x<sup>4</sup> ≥ 0), mais f″(x) = 12x<sup>2</sup> donne f″(0) = 0, pas > 0. <b>Imprécision de la diapo 18</b> : la condition 4 écrit « f″(x) > 0 » ; c\'est <b>f″(x) ≥ 0</b>. La condition 5, elle, est juste.'],
          scene(S, c) {
            const q = c.choix === 1;
            S.dessine(PX.svg + trace(PX, x => x * x, -1.5, 1.5, { c: q ? PALE : BLEU }) + trace(PX, x => x ** 4, -1.5, 1.5, { c: q ? BLEU : PALE }) + PX.point(0, 0, { r: 7, fond: VERT })
              + legende4(q ? 'f(x) = x⁴ (bleu), x² (gris)' : 'f(x) = x² (bleu), x⁴ (gris)'));
            droite4(S, c.choix === 0 ? [['f(x) = x^{2}', ENCRE, 20, 800], ['f′(0) = 0', ENCRE, 17, 800], ['f″(0) = 2 > 0', VERT, 18, 800]]
              : q ? [['f(x) = x^{4}', ENCRE, 20, 800], ['f′(x) = 4x^{3},  f′(0) = 0', ENCRE, 17, 800], ['f″(x) = 12x^{2},  f″(0) = 0', ROUGE, 17, 800], ['0 est un minimiseur', ENCRE, 16, 800], ['diapo : f″ > 0 ; juste : f″ ≥ 0', ROUGE, 17, 800]]
                : [['Choisis une fonction.', GRIS, 15]], 36);
          },
          panneau: () => carnet4({ local: true, coer: true, conv: true, conds: 5, vu: 3 }) }],
      texte: 'Retour à la mission. La somme des carrés du niveau 1, développée : <b>S(â) = 14â<sup>2</sup> − 56â + 59</b>. On a S′(â) = 28â − 56, nul en â = 2.',
      q: { p: 'Que dit la diapo 18 en â = 2 ?', colonne: true, o: [
        ['S′(2) = 0 et S″(2) = 28 > 0 : minimum strict local (condition 5)', true, 'S″(â) = (28â − 56)′ = 28 > 0, et â parcourt ℝ (2 est un point intérieur) : la condition 5 donne un minimum strict local, le â = 2 du niveau 1.'],
        ['S″(2) > 0 : c\'est un maximum', false, 'C\'est l\'inverse : f″ > 0 avec f′ = 0 donne un minimum (x<sup>2</sup> en 0). Le maximum de l\'enclos avait S″ = −2 < 0.'],
        ['On ne peut rien dire sans tracer la courbe', false, 'La condition 5 suffit : S′(2) = 0 et S″(2) = 28 > 0, donc minimum strict local, sans tracer.']] },
      panneau: () => carnet4({ local: true, coer: true, conv: true, conds: 5, vu: 4 }),
      scene(S, r) {
        S.dessine(PS.svg + trace(PS, S4, 0, 4, { c: VIOLET }) + (r.repondu ? PS.seg(1.3, 3, 2.7, 3, { couleur: BLEU, pointille: true, ep: 2.5 }) : '') + PS.point(2, 3, { r: 7, fond: r.repondu ? VERT : '#fff' }) + legende4('S(â) du niveau 1'));
        droite4(S, [['S(â) = 14â^{2} − 56â + 59', ENCRE, 18, 800], ['S′(â) = 28â − 56', ENCRE, 17, 800], ['S′(2) = 0', ENCRE, 17, 800]].concat(r.repondu
          ? [['S″(â) = 28 > 0', VERT, 18, 800], ['minimum strict local', VERT, 20, 900], ['(condition 5)', GRIS, 15]] : [['S″(2) = ?', ROUGE, 19, 800]]), 36);
      } },

    { titre: 'Conditions 6 et 7', source: 'Cours 3 · diapo 18',
      cours: [
        { texte: `Les deux dernières conditions utilisent la convexité :
            <br>6. Si f est <b>convexe</b>, tout point de minimum local est un minimum <b>global</b>.
            <br>7. Si f est <b>strictement convexe</b> (strictement sous ses cordes), il existe <b>au plus une</b> solution.`,
          faire: 'Compare f₁ et la parabole verte.',
          action: { bascule: ['f₁', 'Parabole verte'] },
          apres: ['f₁ n\'est pas convexe : son minimum local en x ≈ 3,3 n\'est pas global (x ≈ −2 est plus bas). La condition 6 ne s\'applique pas.',
            'La parabole est convexe : son minimum local en x = 2,5 est global (condition 6). Strictement sous ses cordes : une seule solution (condition 7).'],
          scene(S, c) {
            if (c.choix === 1) S.dessine(PG.svg + trace(PG, GV, 0, 6, { c: VERT, ep: 3.5 }) + PG.point(2.5, 1, { r: 8, fond: VERT }) + PG.seg(1, GV(1), 5, GV(5), { couleur: PALE, ep: 2.5 }) + legende4('La parabole verte (diapo 17)'));
            else S.dessine(cordeF1({ vus: new Set(c.choix === 0 ? ['m1', 'm2'] : []) }) + legende4('f₁, redessinée'));
            droite4(S, c.choix === 0 ? [['f₁ : pas convexe', ROUGE, 19, 800], ['minimum local en x ≈ 3,3', ENCRE, 16, 800], ['pas global (x ≈ −2 plus bas)', ENCRE, 16, 800], ['condition 6 : non applicable', GRIS, 15]]
              : c.choix === 1 ? [['Parabole : convexe', VERT, 19, 800], ['minimum local en x = 2,5', ENCRE, 16, 800], ['→ global (condition 6)', VERT, 17, 800], ['strictement convexe :', ENCRE, 16, 800], ['une seule solution (cond. 7)', VERT, 17, 800]]
                : [['Choisis une fonction.', GRIS, 15]], 36);
          },
          panneau: () => carnet4({ local: true, coer: true, conv: true, conds: 7, vu: 5 }) }],
      texte: 'Retour à la mission. La courbe S(â) du niveau 1 est une parabole tournée vers le haut, comme la verte : elle est <b>convexe</b>. Et â = 2 est un minimum local (étape précédente).',
      q: { p: 'Que conclure pour â = 2 ?', colonne: true, o: [
        ['C\'est le minimum global : aucun â ne fait mieux (condition 6)', true, 'S convexe, donc tout minimum local est global : â = 2 est la meilleure estimation, S(2) = 3. Et S est strictement convexe : c\'est la seule (condition 7).'],
        ['Ce n\'est qu\'un minimum local', false, 'Pour une fonction convexe, la condition 6 dit que tout minimum local est global.'],
        ['Un autre â pourrait donner une somme plus petite', false, 'Non : S est convexe, donc le minimum local â = 2 est global (condition 6), et unique (condition 7).']] },
      panneau: () => carnet4({ local: true, coer: true, conv: true, conds: 7, vu: 5 }),
      scene(S, r) {
        S.dessine(PS.svg + trace(PS, S4, 0, 4, { c: VIOLET }) + PS.seg(0.5, S4(0.5), 3.5, S4(3.5), { couleur: PALE, ep: 2.5 }) + (r.repondu ? PS.seg(0, 3, 4, 3, { couleur: VERT, pointille: true, ep: 2.5 }) : '')
          + PS.point(2, 3, { r: 7, fond: r.repondu ? VERT : '#fff' }) + legende4('S(â) du niveau 1 et une de ses cordes'));
        droite4(S, [['S(â) convexe', ENCRE, 18, 800], ['â = 2 : minimum local', ENCRE, 17, 800]].concat(r.repondu
          ? [['→ minimum global', VERT, 21, 900], ['(condition 6)', GRIS, 15], ['unique (condition 7)', GRIS, 15]] : [['global ?', ROUGE, 20, 800]]), 36);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais dire si un minimum existe, et s\'il est local ou global.'
        + H.cle('solution de inf<sub>x ∈ I</sub> f(x) : f(x) ≤ f(y) pour tout y ∈ I ; solution locale : sur un voisinage de x. '
          + '<b>Coercive</b> : f(x) → +∞ quand ‖x‖ → +∞. <b>Convexe</b> : courbe au-dessous de ses cordes. Diapo 18 : I compact (1) ou I fermé et f coercive (2) ⇒ une solution ; '
          + 'minimiseur intérieur ⇒ f′(x) = 0 (3) et f″(x) ≥ 0 (4, la diapo écrit > 0) ; f′ = 0 et f″ > 0 ⇒ minimum strict local (5) ; '
          + 'f convexe ⇒ minimum local = global (6) ; strictement convexe ⇒ au plus une solution (7).'),
      panneau: () => carnet4({ local: true, coer: true, conv: true, conds: 7 }),
      scene(S) {
        S.dessine(convexeSvg({ vus: new Set(['cx', 'cy']), t: 0.5 }) + legende4('La figure de la diapo 17 (redessinée)'));
        droite4(S, [['Existe-t-il un minimum ?', GRIS, 15], ['I compact : oui (1)', ENCRE, 17, 800], ['I fermé, f coercive : oui (2)', ENCRE, 17, 800], ['f′(x) = 0, f″(x) > 0 :', ENCRE, 17, 800],
          ['minimum strict local (5)', VIOLET, 17, 800], ['f convexe : local = global (6)', VERT, 17, 800]], 36);
      } }
  ]
});

/* =====================================================================================================
   m6-n5 · Lire le signe de f′  (Cours 3, diapos 19 à 24 ; diapo 23 = Exercice 2, sur Moodle)
   ===================================================================================================== */
const F5 = x => (x - 1) * (x - 2) * (x - 3) * (x - 5);
const DF5 = x => 4 * x ** 3 - 33 * x ** 2 + 82 * x - 61;
const PF5 = NUM.plan({ x: 70, y: 30, w: 390, h: 240, xmin: 0, xmax: 6, ymin: -10, ymax: 10,
  gradX: [0, 1, 2, 3, 4, 5, 6], gradY: [-10, -5, 0, 5, 10], titreX: 'x', titreY: 'f(x)' });
const ZS = [['z1', 1.3927, '1,39', 'minimum local', '−1,38'], ['z2', 2.5309, '2,53', 'maximum local', '0,94'], ['z3', 4.3263, '4,33', 'minimum global', '−6,91']];
const IV = [['i0', 0, 1.3927, '−'], ['i1', 1.3927, 2.5309, '+'], ['i2', 2.5309, 4.3263, '−'], ['i3', 4.3263, 6, '+']];
const droite5 = (S, L, pas = 34, y = 60) => ecrire(S, 510, y, L, pas);
/* la courbe de f, en morceaux (cliquables si o.cles) et ses tangentes horizontales */
function courbe5(o = {}) {
  let s = PF5.svg;
  IV.forEach(([k, a, b, sg]) => {
    const d = courbeD(PF5, F5, a, b), vu = o.morceaux?.has(k), c = vu ? (sg === '+' ? VERT : ROUGE) : BLEU;
    s += `<g ${o.clesI ? `data-k="${k}"` : ''}><path d="${d}" fill="none" stroke="transparent" stroke-width="22"/><path ${o.clesI ? 'class="cadre"' : ''} d="${d}" fill="none" stroke="${c}" stroke-width="${vu ? 4.5 : 3}" stroke-linejoin="round"/></g>`;
  });
  ZS.forEach(([k, x]) => {
    const vu = o.zeros?.has(k), y = F5(x);
    if (vu) s += PF5.seg(x - 0.45, y, x + 0.45, y, { couleur: VIOLET, ep: 2.5, pointille: true });
    if (vu || o.clesZ) s += PF5.point(x, y, { r: 7, fond: vu ? (o.fort === k ? VERT : ORANGE) : '#fff', k: o.clesZ ? k : '' });
  });
  return `<g>${s}</g>`;
}
/* le tableau de signes de f′, sous la courbe (mêmes abscisses que le repère) */
function signesSvg(o = {}) {
  const X = PF5.X, y0 = 314;
  let s = `<rect x="10" y="${y0}" width="460" height="74" rx="8" fill="#fff" stroke="#c9d3e6" stroke-width="2"/><path d="M10 ${y0 + 34}H470M62 ${y0}V${y0 + 74}" stroke="#e3e8f2" stroke-width="1.5"/>`
    + T(36, y0 + 23, 'x', { t: 15, c: VIOLET }) + T(36, y0 + 61, 'f′(x)', { t: 15, c: VIOLET })
    + T(X(0) + 14, y0 + 23, '0', { t: 14, c: GRIS }) + T(X(6) - 6, y0 + 23, '6', { t: 14, c: GRIS });
  ZS.forEach(([k, x, lab]) => { if (o.zeros?.has(k)) s += T(X(x), y0 + 23, lab, { t: 15 }) + T(X(x), y0 + 61, '0', { t: 16, g: 800, c: VIOLET }); });
  IV.forEach(([k, a, b, sg]) => {
    const m = X((Math.max(a, 0.2) + Math.min(b, 5.8)) / 2);
    s += o.signes?.has(k) ? T(m, y0 + 62, sg, { t: 22, g: 900, c: sg === '+' ? VERT : ROUGE }) : T(m, y0 + 61, '?', { t: 15, c: PALE });
  });
  return `<g>${s}</g>`;
}
const tousZ = new Set(ZS.map(z => z[0])), tousI = new Set(IV.map(i => i[0]));
/* flèche de direction d posée au point (x, f(x)) */
function dirSvg(k, x, d, o = {}) {
  const px = PF5.X(x), py = PF5.Y(o.y ?? F5(x)), qx = PF5.X(x + 0.62 * d), c = o.c || VIOLET;
  return (o.y != null ? `<path d="M${px} ${PF5.Y(F5(x))}V${py}" stroke="${PALE}" stroke-width="2" stroke-dasharray="4 4"/>` : '') + `<g ${o.cle ? `data-k="${k}"` : ''}><rect ${o.cle ? 'class="cadre"' : ''} x="${d > 0 ? px + 2 : qx - 4}" y="${py - 14}" width="${Math.abs(qx - px) + 2}" height="28" rx="8" fill="${o.fond || 'transparent'}" stroke="${o.cle ? '#c9d3e6' : 'none'}" stroke-width="1.5"/>`
    + D.fleche(px, py, qx, py, { couleur: c, ep: 4 }) + '</g>';
}
const CRIT = [['rob', 'Robustesse', 'marcher dans le plus grand nombre de cas,', 'depuis le plus de points initiaux possible'],
  ['pre', 'Précision', 'malgré les erreurs d\'approximation et d\'arrondi,', 'un résultat proche du point de minimum'],
  ['vit', 'Vitesse', 'converger rapidement', 'vers un point de minimum']];
function critSvg(fort) {
  return '<g>' + CRIT.map(([k, nom, l1, l2], i) => {
    const y = 26 + i * 124, on = fort === k;
    return `<rect x="14" y="${y}" width="456" height="108" rx="14" fill="${on ? '#ede9fe' : '#fff'}" stroke="${on ? VIOLET : '#c9d3e6'}" stroke-width="${on ? 3 : 2}"/>`
      + T(36, y + 36, `${i + 1}.  ${nom}`, { t: 21, g: 900, c: on ? VIOLET : ENCRE, a: 'start' }) + T(36, y + 66, l1, { t: 15, c: GRIS, a: 'start' }) + T(36, y + 90, l2, { t: 15, c: GRIS, a: 'start' });
  }).join('') + '</g>';
}
/* le tableau de signes de g′ et les valeurs de g (question de l'étape 4) */
function tableauG(o = {}) {
  const col = (k, x) => `<g ${o.cles ? `data-k="${k}"` : ''}><rect class="cadre" x="${x - 30}" y="48" width="60" height="212" rx="10" fill="${o.vu === k ? '#dcfce7' : 'transparent'}" stroke="${o.cles ? '#c9d3e6' : 'none'}" stroke-width="1.5"/></g>`;
  let s = `<rect x="14" y="40" width="456" height="228" rx="10" fill="#fff" stroke="#c9d3e6" stroke-width="2"/><path d="M14 90H470M14 140H470M104 40V268" stroke="#e3e8f2" stroke-width="1.5"/>`
    + col('g1', 220) + col('g0', 300) + col('g2', 380)
    + T(59, 71, 'x', { t: 16, c: VIOLET }) + T(59, 121, 'g′(x)', { t: 16, c: VIOLET }) + T(59, 210, 'g(x)', { t: 16, c: VIOLET })
    + [['−∞', 140], ['−1', 220], ['0', 300], ['2', 380], ['+∞', 450]].map(([t, x]) => T(x, 71, t, { t: 16 })).join('')
    + [['−', 180, ROUGE], ['0', 220, VIOLET], ['+', 260, VERT], ['0', 300, VIOLET], ['−', 340, ROUGE], ['0', 380, VIOLET], ['+', 420, VERT]].map(([t, x, c]) => T(x, 122, t, { t: t === '0' ? 16 : 22, g: 900, c })).join('')
    + T(220, 250, '−5', { t: 17, g: 800 }) + T(300, 166, '0', { t: 17, g: 800 }) + T(380, 250, '−32', { t: 17, g: 800 })
    + D.fleche(150, 160, 202, 228, { couleur: GRIS, ep: 2.5 }) + D.fleche(238, 228, 284, 166, { couleur: GRIS, ep: 2.5 })
    + D.fleche(316, 166, 362, 228, { couleur: GRIS, ep: 2.5 }) + D.fleche(398, 228, 448, 160, { couleur: GRIS, ep: 2.5 })
    + T(242, 304, 'g(x) = 3x^{4} − 4x^{3} − 12x^{2}', { t: 18, g: 800 }) + T(242, 336, 'g′(x) = 12x(x + 1)(x − 2)', { t: 16, c: GRIS });
  return `<g>${s}</g>`;
}
const ALGO = { droite: [[5.1, 2.6691], [4.6, -5.9904], [4.4, -6.8544], [4.33, -6.914]], gauche: [[0.6, 5.9136], [1.1, -0.6669], [1.35, -1.3701], [1.39, -1.3827]] };
function algoSvg(suite, nb) {
  let s = '';
  for (let i = 0; i < nb; i++) {
    const [x, y] = suite[i];
    if (i) { const [x0, y0] = suite[i - 1]; if (Math.hypot(PF5.X(x) - PF5.X(x0), PF5.Y(y) - PF5.Y(y0)) > 22) s += D.fleche(PF5.X(x0), PF5.Y(y0), PF5.X(x), PF5.Y(y), { couleur: VIOLET, ep: 3 }); }
    s += PF5.point(x, y, { r: i === nb - 1 ? 8 : 6, fond: i === nb - 1 ? VERT : ORANGE });
  }
  return `<g>${s}</g>`;
}
const algoLignes = (suite, nb) => [['k', 'x_{k}', 'f(x_{k})']].concat(suite.slice(0, nb).map(([x, y], i) => [String(i), n(x), n(y, 2)]));
function tableAlgo(S, suite, nb, y0 = 150) {
  S.dessine('<g>' + algoLignes(suite, nb).map((l, i) => T(530, y0 + i * 32, l[0], { t: 16, g: i ? 700 : 800, c: i ? ENCRE : GRIS, a: 'start' })
    + T(640, y0 + i * 32, l[1], { t: 16, g: 800, c: i ? ENCRE : GRIS }) + T(780, y0 + i * 32, l[2], { t: 16, g: 800, c: i ? (i === nb ? VERT : ENCRE) : GRIS })).join('') + '</g>');
}

function carnet5(o = {}) {
  let a = '';
  if (o.crit) a += H.champ('Comparer les méthodes (diapo 19)', 'robustesse, précision, vitesse', o.crit === 'new' ? 'new' : '');
  let b = '';
  if (o.signes) b += H.champ('Signes de f′ (diapo 20)', '− 0 + 0 − 0 +', o.signes === 'new' ? 'new' : '') + H.champ('f′(x)', '4x<sup>3</sup> − 33x<sup>2</sup> + 82x − 61');
  if (o.minimums) b += H.table(['x', 'f(x)', ''], [['≈ 1,39', '≈ −1,38', 'minimum local'], ['≈ 2,53', '≈ 0,94', 'maximum local'], ['≈ 4,33', '≈ −6,91', '<b>minimum global</b>']], { vu: 2 });
  let c = '';
  if (o.dirder) c += H.champ('Dérivée directionnelle', 'df(x; d) = lim<sub>t→0+</sub> (f(x + td) − f(x)) / t', o.dirder === 'new' ? 'new' : '');
  if (o.descente) c += H.champ('Direction de descente', 'f′(x) × d < 0 : signes opposés', o.descente === 'new' ? 'new' : '');
  if (o.algo) c += H.champ('Algorithme (diapo 24)', 'pas le long d\'une direction de descente, f décroît', o.algo === 'new' ? 'new' : '');
  return H.env('data', 'Le problème', 'diapo 20', H.champ('f(x)', '(x − 1)(x − 2)(x − 3)(x − 5)') + a) + (b ? H.env('paquet', 'Le signe de f′', 'diapos 20 et 21', b) : '')
    + (c ? H.env('trame', 'Descendre', 'diapos 22 et 24', c) : '');
}

JEU.niveau('m6-n5', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'La courbe de f(x) = (x − 1)(x − 2)(x − 3)(x − 5) et le tableau de signes de sa dérivée, qui se remplit au clic, puis des flèches de direction de descente et un algorithme qui descend vers le minimum',
  astuce: ASTUCE,
  init(S) { S.ajoute(S.fond.objets, cadre(492, 14, 392, 392)); },
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le prof passe à la <b>minimisation unidimensionnelle</b> (diapo 20). Soit la fonction (connue)
        ${NUM.f('f(x) = (x − 1)(x − 2)(x − 3)(x − 5)')}
        On souhaite minimiser f(x), c'est-à-dire trouver x* tel que f(x*) est minimum. Sous la courbe, le prof pose la question :
        « signe de f′(x) ? ».
        <p><b>Ta mission :</b> remplir le tableau de signes de f′, en déduire le minimum global, puis comprendre comment un
        algorithme y <b>descend</b> (diapos 22 et 24).</p>`,
      panneau: () => carnet5(),
      async scene(S, r) {
        S.dessine(PF5.svg + signesSvg());
        const p = S.dessine(`<path d="${courbeD(PF5, F5, 0, 6)}" fill="none" stroke="${BLEU}" stroke-width="3" stroke-linejoin="round"/>`);
        droite5(S, [['Diapo 20', GRIS, 15], ['f(x) = (x − 1)(x − 2)', ENCRE, 19, 800], ['          × (x − 3)(x − 5)', ENCRE, 19, 800], ['trouver x* : f(x*) minimum', ENCRE, 16, 800], null,
          ['Q du prof : signe de f′(x) ?', ROUGE, 18, 800]], 36);
        if (r.anim) { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; await S.tween(1600, k => { p.style.strokeDashoffset = L * (1 - k); }); p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; }
      } },

    { titre: 'Trois critères', source: 'Cours 3 · diapo 19',
      cours: [
        { texte: 'Avant les méthodes, le prof (diapo 19) : la plupart consistent à faire <b>converger une suite de points</b> vers un minimum local. Pour les comparer, trois caractéristiques principales.',
          faire: 'Lis les trois caractéristiques.',
          action: { bascule: ['Robustesse', 'Précision', 'Vitesse'] },
          apres: ['<b>Robustesse</b> : la méthode fonctionne dans le plus grand nombre de cas possible, pour le plus grand ensemble possible de points initiaux.',
            '<b>Précision</b> : malgré les erreurs d\'approximation et d\'arrondi accumulées par l\'ordinateur (qui calcule avec une précision donnée), le résultat est proche du point de minimum.',
            '<b>Vitesse</b> : la méthode converge rapidement vers un point de minimum.'],
          scene(S, c) {
            const k = CRIT[c.choix]?.[0];
            S.dessine(critSvg(k));
            droite5(S, [['Diapo 19', GRIS, 15], ['une méthode fait converger', ENCRE, 17, 800], ['une suite de points', ENCRE, 17, 800], ['vers un minimum local', ENCRE, 17, 800], null,
              k ? [CRIT[c.choix][1], VIOLET, 22, 900] : ['Choisis une caractéristique.', GRIS, 15]], 36);
          },
          panneau: c => carnet5({ crit: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Deux méthodes trouvent le minimum de f avec la même précision, depuis les mêmes points de départ. L\'une met <b>3 jours</b>, l\'autre <b>10 secondes</b>.',
      q: { p: 'Quelle caractéristique les distingue ?', o: [
        ['La vitesse', true, 'Même précision, mêmes cas : ce qui change, c\'est la rapidité de convergence, la vitesse.'],
        ['La robustesse', false, 'Elles marchent depuis les mêmes points de départ : la robustesse est la même. C\'est la vitesse qui diffère.'],
        ['La précision', false, 'L\'énoncé dit « même précision ». C\'est la vitesse (3 jours contre 10 secondes).']] },
      panneau: () => carnet5({ crit: true }),
      scene(S, r) {
        S.dessine(critSvg(r.repondu ? 'vit' : null));
        droite5(S, [['Méthode A : 3 jours', ENCRE, 18, 800], ['Méthode B : 10 secondes', ENCRE, 18, 800], ['même précision', GRIS, 15], ['mêmes points de départ', GRIS, 15], null,
          r.repondu ? ['→ la vitesse', VIOLET, 22, 900] : ['critère ?', ROUGE, 20, 800]], 36);
      } },

    { titre: 'Le signe de f′', source: 'Cours 3 · diapos 20 et 21',
      cours: [
        { texte: 'f′(x) est la pente de la courbe en x. Là où la tangente est <b>horizontale</b>, la pente est nulle : <b>f′(x) = 0</b>. La courbe de f a trois tels points.',
          faire: 'Clique sur les trois points à tangente horizontale.',
          action: { clic: ['z1', 'z2', 'z3'] },
          apres: 'f′ s\'annule en x ≈ 1,39, 2,53 et 4,33 : ce sont les trois « 0 » du tableau de signes du prof.',
          scene(S, c) {
            S.dessine(courbe5({ zeros: c.vus, clesZ: true }) + signesSvg({ zeros: c.vus }));
            const z = ZS.find(q => q[0] === c.dernier);
            droite5(S, z ? [[`x ≈ ${z[2]}`, VIOLET, 21, 900], ['tangente horizontale', ENCRE, 17, 800], ['pente nulle : f′(x) = 0', ENCRE, 17, 800]] : [['Clique sur un point', GRIS, 15], ['de la courbe.', GRIS, 15]], 36);
          },
          panneau: () => carnet5({ crit: true }) },
        { texte: 'Entre deux zéros, f′ garde le même signe. Là où f <b>descend</b>, f′ < 0 ; là où f <b>monte</b>, f′ > 0.',
          faire: 'Clique sur les quatre morceaux de la courbe.',
          action: { clic: ['i0', 'i1', 'i2', 'i3'] },
          apres: 'Signes de f′ : <b>− 0 + 0 − 0 +</b>, exactement la ligne du prof sous la figure (diapo 20).',
          scene(S, c) {
            S.dessine(courbe5({ zeros: tousZ, morceaux: c.vus, clesI: true }) + signesSvg({ zeros: tousZ, signes: c.vus }));
            const i = IV.find(q => q[0] === c.dernier);
            droite5(S, i ? [[i[3] === '+' ? 'f monte' : 'f descend', i[3] === '+' ? VERT : ROUGE, 20, 900], [i[3] === '+' ? 'f′(x) > 0 : signe +' : 'f′(x) < 0 : signe −', ENCRE, 17, 800]]
              : [['Clique sur un morceau', GRIS, 15], ['de la courbe.', GRIS, 15]], 36);
          },
          panneau: c => carnet5({ crit: true, signes: c.fait ? 'new' : false }) },
        { texte: 'Vérifions par le calcul. En développant, f(x) = x<sup>4</sup> − 11x<sup>3</sup> + 41x<sup>2</sup> − 61x + 30 ; le tableau des dérivées (niveau 2) donne f′.',
          faire: 'Lance le calcul.',
          action: { bouton: 'Développer et dériver' },
          apres: 'f′(x) = 4x<sup>3</sup> − 33x<sup>2</sup> + 82x − 61, et f′(2) = 32 − 132 + 164 − 61 = 3 > 0 : x = 2 est bien dans la zone « + ».',
          async scene(S, c) {
            S.dessine(courbe5({ zeros: tousZ, morceaux: tousI }) + signesSvg({ zeros: tousZ, signes: tousI }) + (c.fait || c.anim ? PF5.point(2, 0, { r: 7, fond: VERT }) : ''));
            const L = [['f(x) = x^{4} − 11x^{3} + 41x^{2} − 61x + 30', ENCRE, 16, 800], ['f′(x) = 4x^{3} − 33x^{2} + 82x − 61', VIOLET, 17, 800], ['en x = 2 :', GRIS, 15],
              ['f′(2) = 32 − 132 + 164 − 61', ENCRE, 17, 800], ['= 3 > 0 : zone « + »', VERT, 20, 900]];
            if (!c.anim) { droite5(S, c.fait ? L : L.slice(0, 1), 36); return; }
            const ts = [...droite5(S, L, 36).querySelectorAll('text')];
            ts.slice(1).forEach(t => { t.style.opacity = 0; });
            for (const t of ts.slice(1)) { await S.pause(450); await S.apparait(t, 400); }
          },
          panneau: c => carnet5({ crit: true, signes: true }) }],
      texte: 'Retour à la mission. Contrôlons un autre point du tableau : <b>x = 3</b>.',
      q: { p: 'Que vaut f′(3) ?', saisie: {
        verifier: NUM.nombre(-4, 0, 'Remplace x par 3 dans f′(x) = 4x³ − 33x² + 82x − 61.'), essai: '-4', aide: 'un nombre',
        ex: 'f′(3) = 4 × 27 − 33 × 9 + 82 × 3 − 61 = 108 − 297 + 246 − 61 = <b>−4</b> < 0 : 3 est dans la zone « − », entre 2,53 et 4,33.' } },
      panneau: () => carnet5({ crit: true, signes: true }),
      scene(S, r) {
        S.dessine(courbe5({ zeros: tousZ, morceaux: tousI }) + signesSvg({ zeros: tousZ, signes: tousI }) + PF5.point(3, 0, { r: 7, fond: r.repondu ? ROUGE : '#fff' }));
        droite5(S, [['f′(x) = 4x^{3} − 33x^{2} + 82x − 61', VIOLET, 17, 800], ['en x = 3 :', GRIS, 15]].concat(r.repondu
          ? [['108 − 297 + 246 − 61', ENCRE, 17, 800], ['f′(3) = −4 < 0 : zone « − »', ROUGE, 19, 900]] : [['f′(3) = ?', ROUGE, 20, 800]]), 36);
      } },

    { titre: 'Minimum local et global', source: 'Cours 3 · diapos 20 et 21',
      cours: [
        { texte: 'Le tableau de signes dit ce que fait f autour de chaque zéro de f′ : f′ passe de − à + (f descend puis remonte), ou de + à − (f monte puis redescend).',
          faire: 'Clique sur les trois zéros de f′.',
          action: { clic: ['z1', 'z2', 'z3'] },
          apres: 'De − à + en 1,39 et en 4,33 : deux <b>minimums</b>. De + à − en 2,53 : un <b>maximum local</b>.',
          scene(S, c) {
            S.dessine(courbe5({ zeros: tousZ, morceaux: tousI, clesZ: true, fort: c.dernier }) + signesSvg({ zeros: tousZ, signes: tousI }));
            const z = ZS.find(q => q[0] === c.dernier), i = ZS.indexOf(z);
            droite5(S, z ? [[`x ≈ ${z[2]}`, VIOLET, 20, 900], [i === 1 ? 'f′ : + puis −' : 'f′ : − puis +', ENCRE, 17, 800], [i === 1 ? 'f monte, puis descend' : 'f descend, puis remonte', GRIS, 15], [`f ≈ ${z[4]} : ${z[3] === 'maximum local' ? 'maximum local' : 'un minimum'}`, i === 1 ? ROUGE : VERT, 18, 800]]
              : [['Clique sur un zéro de f′.', GRIS, 15]], 36);
          },
          panneau: () => carnet5({ crit: true, signes: true }) },
        { texte: 'Le prof (diapo 20) marque l\'un des deux minimums « minimum local », l\'autre « minimum global ». Comparons-les.',
          faire: 'Compare les deux minimums.',
          action: { bascule: ['Minimum local', 'Minimum global'] },
          apres: ['En x ≈ 1,39, f ≈ −1,38 : plus bas que ses voisins seulement.',
            'En x ≈ 4,33, f ≈ −6,91 < −1,38 : le plus bas de tous. f est coercive (le terme x<sup>4</sup> l\'emporte : f → +∞ des deux côtés), donc une solution existe (condition 2), avec f′ = 0 (condition 3) : on compare les deux creux, x* ≈ 4,33 gagne.'],
          scene(S, c) {
            const z = c.choix === 1 ? ZS[2] : c.choix === 0 ? ZS[0] : null;
            S.dessine(courbe5({ zeros: tousZ, morceaux: tousI, fort: z?.[0] }) + signesSvg({ zeros: tousZ, signes: tousI })
              + (z ? PF5.seg(0, F5(z[1]), 6, F5(z[1]), { couleur: c.choix ? VERT : VIOLET, pointille: true, ep: 2.5 }) : ''));
            droite5(S, c.choix === 0 ? [['x ≈ 1,39 :  f ≈ −1,38', ENCRE, 18, 800], ['minimum local', VIOLET, 21, 900], ['f ≈ −6,91 plus bas ailleurs', GRIS, 15]]
              : c.choix === 1 ? [['x ≈ 4,33 :  f ≈ −6,91', ENCRE, 18, 800], ['minimum global', VERT, 21, 900], ['f coercive : condition 2', GRIS, 15], ['f′(x*) = 0 : condition 3', GRIS, 15], ['x* ≈ 4,33', VERT, 20, 900]]
                : [['Choisis un minimum.', GRIS, 15]], 36);
          },
          panneau: c => carnet5({ crit: true, signes: true, minimums: c.fait }) }],
      texte: 'Retour à la mission. Voici le tableau de signes d\'une autre fonction, <b>g(x) = 3x<sup>4</sup> − 4x<sup>3</sup> − 12x<sup>2</sup></b>, avec ses valeurs. g est coercive.',
      q: { p: 'Où g atteint-elle son minimum global ? (tu peux cliquer sur une colonne du tableau)', colonne: true, o: [
        ['En x = 2, où g = −32', true, 'g′ passe de − à + en −1 et en 2 : deux minimums. g(2) = −32 < g(−1) = −5 : le minimum global est en x = 2.', 'g2'],
        ['En x = −1, où g = −5', false, 'g′ passe bien de − à + en −1 : c\'est un minimum, mais local. g(2) = −32 est plus bas.', 'g1'],
        ['En x = 0, où g = 0', false, 'En 0, g′ passe de + à − : g monte puis redescend, c\'est un maximum local.', 'g0']] },
      panneau: () => carnet5({ crit: true, signes: true, minimums: true }),
      scene(S, r) {
        S.dessine(tableauG({ cles: true, vu: r.repondu ? 'g2' : null }));
        droite5(S, [['g′ : − 0 + 0 − 0 +', ENCRE, 18, 800], ['deux minimums : en −1 et en 2', GRIS, 15], null].concat(r.repondu
          ? [['g(2) = −32 < g(−1) = −5', ENCRE, 18, 800], ['minimum global : x = 2', VERT, 21, 900]] : [['minimum global ?', ROUGE, 20, 800]]), 36);
      } },

    { titre: 'La dérivée directionnelle', source: 'Cours 3 · diapo 22',
      cours: [
        { texte: 'Rappel du prof (diapo 22) :' + H.def('Dérivée directionnelle', 'de f en x, dans la direction d : df(x; d) := lim<sub>t→0+</sub> (f(x + dt) − f(x)) / t (si cette limite existe).')
            + 'Elle donne la <b>pente</b> de f dans la direction d. En une dimension, d = +1 (vers la droite) ou d = −1 (vers la gauche).',
          faire: 'Fais tendre t vers 0 dans les deux directions, en x = 2.',
          action: { bascule: ['d = +1', 'd = −1'] },
          apres: ['Le taux tend vers 3 : df(2; +1) = 3 > 0. Le prof : si df(x; d) > 0, f est <b>croissante</b> dans la direction d.',
            'Le taux tend vers −3 : df(2; −1) = −3 < 0. Le prof : si df(x; d) < 0, f est <b>décroissante</b> dans la direction d.'],
          async scene(S, c) {
            S.dessine(courbe5({ zeros: tousZ, morceaux: tousI }) + signesSvg({ zeros: tousZ, signes: tousI }));
            if (c.choix == null) { droite5(S, [['Choisis une direction d.', GRIS, 15]]); return; }
            const d = c.choix ? -1 : 1, g = S.dessine('<g></g>'), gt = S.dessine('<g></g>');
            const poser = t => {
              const x1 = 2 + t * d, y1 = F5(x1), pente = (y1 - F5(2)) / (t * d), taux = (y1 - F5(2)) / t;
              g.innerHTML = PF5.seg(1.1, -0.9 * pente, 2.9, 0.9 * pente, { couleur: ORANGE, ep: 2.5 }) + PF5.point(x1, y1, { r: 6, fond: ORANGE }) + PF5.point(2, 0, { r: 7, fond: VIOLET })
                + D.fleche(PF5.X(2), PF5.Y(-7.5), PF5.X(2 + 0.6 * d), PF5.Y(-7.5), { couleur: VIOLET, ep: 3.5 });
              gt.innerHTML = lignes(510, 60, [[`x = 2,  d = ${d > 0 ? '+1' : '−1'}`, VIOLET, 18, 800], ['(f(2 + td) − f(2)) / t', GRIS, 15], [`t = ${n(t, 2)} :  ${n(taux, 4)}`, ENCRE, 18, 800]], 36);
            };
            if (c.anim) await S.tween(2200, k => poser(0.8 * (1 - k) + 0.01 * k));
            poser(0.01);
            S.dessine(lignes(510, 168, [[d > 0 ? 't = 0,1 : 2,871' : 't = 0,1 : −3,069', GRIS, 15], [d > 0 ? 'df(2; +1) = 3 > 0' : 'df(2; −1) = −3 < 0', d > 0 ? VERT : ROUGE, 20, 900], [d > 0 ? 'f croissante vers la droite' : 'f décroissante vers la gauche', ENCRE, 16, 800]], 36));
          },
          panneau: c => carnet5({ crit: true, signes: true, minimums: true, dirder: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Plaçons-nous en <b>x = 1</b>, direction <b>d = +1</b>, avec <b>t = 0,1</b>. (f(1) = 0.)',
      q: { p: 'Que vaut le taux (f(1 + 0,1) − f(1)) / 0,1 ? (à 0,01 près)', saisie: {
        verifier: NUM.nombre(-6.669, 0.01, 'Calcule f(1,1) = 0,1 × (−0,9) × (−1,9) × (−3,9), puis divise par 0,1.'), essai: '-6,669', aide: 'un nombre, par exemple 2,5',
        ex: 'f(1,1) = 0,1 × (−0,9) × (−1,9) × (−3,9) = −0,6669, donc le taux vaut −0,6669 / 0,1 = <b>−6,669</b>. Quand t → 0, il tend vers f′(1) = −8 : df(1; +1) < 0, f décroît vers la droite.' } },
      panneau: () => carnet5({ crit: true, signes: true, minimums: true, dirder: true }),
      scene(S, r) {
        S.dessine(courbe5({ zeros: tousZ, morceaux: tousI }) + signesSvg({ zeros: tousZ, signes: tousI }) + (r.repondu ? PF5.point(1.1, F5(1.1), { r: 6, fond: ORANGE }) : '')
          + PF5.point(1, 0, { r: 7, fond: VIOLET }) + D.fleche(PF5.X(1), PF5.Y(-7.5), PF5.X(1.6), PF5.Y(-7.5), { couleur: VIOLET, ep: 3.5 }));
        droite5(S, [['x = 1,  d = +1,  t = 0,1', VIOLET, 18, 800], ['(f(1,1) − f(1)) / 0,1', GRIS, 15]].concat(r.repondu
          ? [['f(1,1) = −0,6669', ENCRE, 17, 800], ['taux = −6,669', ROUGE, 21, 900], ['t → 0 : f′(1) = −8 < 0', GRIS, 15]] : [['taux = ?', ROUGE, 20, 800]]), 36);
      } },

    { titre: 'Direction de descente', source: 'Cours 3 · diapo 22',
      cours: [
        { texte: `Le prof : quand df(x; d) < 0, on dit que d est une <b>direction de descente</b> de f : f(x + td) < f(x), on descend en avançant dans la direction d.
            À l'étape précédente, df(2; +1) = 3 = f′(2) et df(2; −1) = −3 : en une dimension, df(x; d) = f′(x) × d. Une direction de descente a donc le <b>signe opposé</b> à f′(x).`,
          faire: 'Clique sur les trois flèches.',
          action: { clic: ['a1', 'a2', 'a3'] },
          apres: `Les trois flèches descendent : f′(x) et d sont de <b>signes opposés</b>, f′(x) × d < 0. <b>Attention, diapo 22</b> : elle écrit « si df(x; d) ∗ d < 0 ».
            Or df(x; d) contient déjà d : en x = 2, d = −1, df(2; −1) × d = (−3) × (−1) = 3 > 0, alors que d = −1 descend. Il faut lire <b>f′(x) × d < 0</b>.`,
          scene(S, c) {
            const A = [['a1', 0.6, 1], ['a2', 2, -1], ['a3', 5.1, -1]];
            S.dessine(courbe5({ zeros: tousZ, morceaux: tousI }) + signesSvg({ zeros: tousZ, signes: tousI })
              + A.map(([k, x, d]) => PF5.point(x, F5(x), { r: 6, fond: c.vus.has(k) ? ORANGE : '#fff' }) + dirSvg(k, x, d, { cle: true, c: c.vus.has(k) ? VERT : VIOLET })).join(''));
            const a = A.find(q => q[0] === c.dernier);
            const sg = a ? (DF5(a[1]) > 0 ? '+' : '−') : '';
            droite5(S, (a ? [[`x = ${n(a[1])},  d = ${a[2] > 0 ? '+1' : '−1'}`, VIOLET, 18, 800], [`f′(${n(a[1])}) ≈ ${n(DF5(a[1]), 1)} : signe ${sg}`, ENCRE, 17, 800], [`d : signe ${a[2] > 0 ? '+' : '−'}`, ENCRE, 17, 800], ['signes opposés : descente', VERT, 18, 900]]
              : [['Clique sur une flèche.', GRIS, 15]]).concat(c.fait ? [null, ['diapo : df(x; d) ∗ d < 0', ROUGE, 15], ['à lire : f′(x) × d < 0', VERT, 17, 800]] : []), 34);
          },
          panneau: c => carnet5({ crit: true, signes: true, minimums: true, dirder: true, descente: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. En <b>x = 3</b>, on a calculé f′(3) = −4.',
      q: { p: 'Quelle direction d est une direction de descente en x = 3 ? (tu peux cliquer sur une flèche)', colonne: true, o: [
        ['d = +1, vers la droite', true, 'f′(3) = −4 < 0 et d = +1 > 0 : signes opposés, f′(3) × d = −4 < 0. En allant à droite, f descend vers le minimum global 4,33.', 'dr'],
        ['d = −1, vers la gauche', false, 'f′(3) × (−1) = 4 > 0 : même signe, f monte vers la gauche (vers le maximum local en 2,53).', 'ga'],
        ['Aucune : on est déjà au minimum', false, 'Au minimum, f′ = 0. Ici f′(3) = −4 ≠ 0 : on peut encore descendre, vers la droite.']] },
      panneau: () => carnet5({ crit: true, signes: true, minimums: true, dirder: true, descente: true }),
      scene(S, r) {
        S.dessine(courbe5({ zeros: tousZ, morceaux: tousI }) + signesSvg({ zeros: tousZ, signes: tousI }) + PF5.point(3, 0, { r: 7, fond: VIOLET })
          + dirSvg('dr', 3, 1, { cle: true, y: -7, c: r.repondu ? VERT : VIOLET }) + dirSvg('ga', 3, -1, { cle: true, y: -7, c: r.repondu ? PALE : VIOLET }));
        droite5(S, [['x = 3 :  f′(3) = −4', ENCRE, 19, 800], ['descente : f′(x) × d < 0', GRIS, 15]].concat(r.repondu
          ? [['d = +1 : (−4) × 1 = −4 < 0', VERT, 18, 800], ['on descend vers la droite', VERT, 17, 800]] : [['d = ?', ROUGE, 20, 800]]), 36);
      } },

    { titre: 'L\'algorithme de descente', source: 'Cours 3 · diapo 24',
      cours: [
        { texte: `Le prof (diapo 24) : un <b>algorithme à directions de descente</b> est itératif, il procède par améliorations successives.
            Au point courant, un déplacement est effectué le long d'une direction de descente, de manière à faire <b>décroître</b> f.
            La longueur du déplacement est choisie par la <b>recherche linéaire</b> (line search).`,
          faire: 'Lance l\'algorithme depuis x₀ = 5,1.',
          action: { bouton: 'Lancer depuis x₀ = 5,1' },
          apres: 'En 5,1, f′ > 0 : direction d = −1. À chaque pas, f décroît : 2,67 → −5,99 → −6,85 → −6,91. En x ≈ 4,33, f′ ≈ 0 : plus de direction de descente, on est au <b>minimum global</b>.',
          async scene(S, c) {
            S.dessine(courbe5({ zeros: tousZ, morceaux: tousI }) + signesSvg({ zeros: tousZ, signes: tousI }));
            S.dessine(T(510, 60, 'Départ x_{0} = 5,1,  d = −1', { t: 17, c: VIOLET, a: 'start' }) + T(510, 92, 'pas choisis par recherche linéaire', { t: 14, c: GRIS, a: 'start' }));
            const g = S.dessine('<g></g>'), gt = S.dessine('<g></g>');
            const poser = nb => { g.innerHTML = algoSvg(ALGO.droite, nb); gt.innerHTML = ''; tableAlgo({ dessine: h => { gt.innerHTML = h; } }, ALGO.droite, nb); };
            if (!c.anim) return poser(c.fait ? 4 : 1);
            for (let nb = 1; nb <= 4; nb++) { poser(nb); await S.pause(700); }
          },
          panneau: c => carnet5({ crit: true, signes: true, minimums: true, dirder: true, descente: true, algo: c.fait ? 'new' : false }) },
        { texte: 'Le prof (diapo 19) : la méthode fait converger la suite de points vers un minimum <b>local</b>. Le point de départ compte.',
          faire: 'Compare deux points de départ.',
          action: { bascule: ['Départ 5,1', 'Départ 0,6'] },
          apres: ['Depuis 5,1 : la suite arrive en x ≈ 4,33, le minimum global (f ≈ −6,91).',
            'Depuis 0,6 : f′ < 0, d = +1 ; la suite 0,6 → 1,1 → 1,35 → 1,39 arrive au minimum <b>local</b> (f ≈ −1,38). C\'est la robustesse de la diapo 19 : le résultat dépend du point initial.'],
          scene(S, c) {
            S.dessine(courbe5({ zeros: tousZ, morceaux: tousI }) + signesSvg({ zeros: tousZ, signes: tousI }));
            if (c.choix == null) { droite5(S, [['Choisis un départ.', GRIS, 15]]); return; }
            const suite = c.choix ? ALGO.gauche : ALGO.droite;
            S.dessine(algoSvg(suite, 4) + T(510, 60, c.choix ? 'Départ x_{0} = 0,6,  d = +1' : 'Départ x_{0} = 5,1,  d = −1', { t: 17, c: VIOLET, a: 'start' })
              + T(510, 92, c.choix ? '→ minimum local' : '→ minimum global', { t: 16, c: c.choix ? VIOLET : VERT, a: 'start' }));
            tableAlgo(S, suite, 4);
          },
          panneau: () => carnet5({ crit: true, signes: true, minimums: true, dirder: true, descente: true, algo: true }) }],
      texte: 'Retour à la mission. Depuis x₂ = 4,4 (f = −6,85), un collègue propose un grand pas vers la gauche : <b>x₃ = 3,5</b>, où f(3,5) ≈ −2,81.',
      q: { p: 'L\'algorithme doit-il accepter ce pas ?', colonne: true, o: [
        ['Non : f(3,5) ≈ −2,81 > −6,85, f ne décroît pas', true, 'La direction d = −1 est bonne (f′(4,4) ≈ 1,66 > 0), mais le pas est trop long : on a dépassé le minimum. Le déplacement doit faire décroître f ; sa longueur se règle par la recherche linéaire.'],
        ['Oui : d = −1 est une direction de descente en 4,4', false, 'La direction est bonne, mais f(3,5) ≈ −2,81 est plus grand que f(4,4) ≈ −6,85 : ce pas ne fait pas décroître f.'],
        ['Oui : tout pas vers la gauche fait décroître f', false, 'Seulement pour t assez petit : f(x + td) < f(x) près de x. Ici le pas est trop long, f(3,5) ≈ −2,81 > −6,85.']] },
      panneau: () => carnet5({ crit: true, signes: true, minimums: true, dirder: true, descente: true, algo: true }),
      scene(S, r) {
        S.dessine(courbe5({ zeros: tousZ, morceaux: tousI }) + signesSvg({ zeros: tousZ, signes: tousI }) + algoSvg(ALGO.droite, 3)
          + D.fleche(PF5.X(4.4), PF5.Y(-6.8544), PF5.X(3.5), PF5.Y(-2.8125), { couleur: r.repondu ? ROUGE : ORANGE, ep: 3, pointille: true }) + PF5.point(3.5, -2.8125, { r: 7, fond: r.repondu ? ROUGE : '#fff' }));
        droite5(S, [['x_{2} = 4,4 :  f ≈ −6,85', ENCRE, 18, 800], ['proposé : x_{3} = 3,5', ENCRE, 18, 800], ['f(3,5) ≈ −2,81', ENCRE, 18, 800], null].concat(r.repondu
          ? [['−2,81 > −6,85 : f remonte', ROUGE, 18, 800], ['pas refusé : trop long', ROUGE, 18, 800]] : [['accepter ?', ROUGE, 20, 800]]), 36);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu as trouvé le minimum global de f et compris comment un algorithme y descend. L\'exercice 2 du prof (diapo 23) est sur Moodle.'
        + H.cle('on compare les méthodes par leur <b>robustesse</b>, leur <b>précision</b> et leur <b>vitesse</b> (diapo 19). Pour f(x) = (x − 1)(x − 2)(x − 3)(x − 5), '
          + 'f′ a pour signes − 0 + 0 − 0 + : minimum local en x ≈ 1,39, maximum local en 2,53, <b>minimum global en x ≈ 4,33</b> (f ≈ −6,91). '
          + 'd est une <b>direction de descente</b> si df(x; d) < 0, c\'est-à-dire f′(x) × d < 0 (la diapo 22 écrit df(x; d) ∗ d). '
          + 'Un algorithme à directions de descente avance pas à pas dans une direction de descente, la longueur du pas venant de la recherche linéaire.'),
      panneau: () => carnet5({ crit: true, signes: true, minimums: true, dirder: true, descente: true, algo: true }),
      scene(S) {
        S.dessine(courbe5({ zeros: tousZ, morceaux: tousI, fort: 'z3' }) + signesSvg({ zeros: tousZ, signes: tousI }));
        droite5(S, [['Signes de f′ :  − 0 + 0 − 0 +', ENCRE, 18, 800], ['minimum local : x ≈ 1,39', VIOLET, 17, 800], ['maximum local : x ≈ 2,53', GRIS, 16, 800], ['minimum global : x ≈ 4,33', VERT, 19, 900], null,
          ['descente : f′(x) × d < 0', ENCRE, 17, 800], ['Exercice 2 (diapo 23) : Moodle', GRIS, 15]], 34);
      } }
  ]
});
})();
