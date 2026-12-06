/* Monde 4 · Tests d'adéquation — cours 4 : niveaux 1 à 3.
   Source : session6.ipynb (S6) : 1. présentation des trois tests, 2. influence du nombre de classes, 3. khi-deux
   d'adéquation (le dé), 4. Kolmogorov–Smirnov (100 tirages 𝒩(0, 1)), 5. Shapiro–Wilk (échantillons normal et
   exponentiel), 6. synthèse, 7. questions de révision. Page de cours : projet campus, cours/04-tests-adequation.md.
   Chaque sortie R affichée a été exécutée avec R 4.6.1 et les mêmes set.seed que le notebook : identique au notebook.
   Écart relevé : avec breaks = 5 et 10, hist() dessine 4 et 8 classes (R arrondit à des bornes rondes) alors que les
   titres du notebook annoncent 5 et 10 intervalles ; signalé à l'étape « Combien de classes ? » du niveau 1. */
(() => {
const { D, H } = JEU;
const VIOLET = '#6d28d9', LILAS = '#a78bfa', ROUGE = '#b42318', VERT = '#157347', BLEU = '#2554c7', GRIS = '#55607a', ENCRE = '#1b2440';
const vu = (r, k) => r.i > k || (r.i === k && r.repondu);
const neuf = (r, k) => (r.i === k && r.repondu ? 'new' : '');
const t = (x, y, s, o = '') => D.txt(x, y, s, o);
const att = (taille, coul = ENCRE, gras = 700) => `font-size="${taille}" font-weight="${gras}" fill="${coul}"`;

/* --- console R avec des zones cliquables sur des morceaux de ligne : zones = [[ligne, début, fin, clé], …] --- */
const CW = 8.4; // largeur d'un caractère de la console (14 px, chasse fixe)
async function consoleR(S, cfg, anim, zones = [], allume = []) {
  await APD.taper(S, cfg, anim);
  if (!zones.length) return;
  const { x = 40, y = 30 } = cfg;
  S.dessine(`<g>${zones.map(([l, a, b, k]) => { const on = allume.includes(k);
    return `<g data-k="${k}"><rect class="cadre" x="${(x + 14 + a * CW - 6).toFixed(1)}" y="${y + 50 + l * 21 - 16}" width="${((b - a) * CW + 12).toFixed(1)}" height="22" rx="5" fill="#ffd84d" fill-opacity="${on ? 0.45 : 0.001}" stroke="${on ? '#b45309' : 'none'}" stroke-width="2"/></g>`; }).join('')}</g>`);
}
/* étiquette avec un trait vers un point de la scène */
const etiquette = (x1, y1, x2, y2, s, c = VIOLET) => { const l = x1 + s.replace(/<[^>]+>/g, '').length * 8.2 + 6;
  return `<g><path d="M${l} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="2"/><circle cx="${x2}" cy="${y2}" r="3.5" fill="${c}"/>${t(x1, y1 + 5, s, `${att(14, c, 800)} text-anchor="start"`)}</g>`; };

/* --- les trois tests du cours, en cartes --- */
const CARTES = [
  ['c-khi', 'Khi-deux', ['effectifs par classe :', 'observés contre théoriques'], 'chisq.test'],
  ['c-ks', 'Kolmogorov–Smirnov', ['fonctions de répartition :', 'empirique contre théorique'], 'ks.test'],
  ['c-sw', 'Shapiro–Wilk', ['spécifique à', 'la loi normale'], 'shapiro.test']
];
function icone(k) {
  if (k === 'c-khi') return `<path d="M-100 42H100" stroke="${GRIS}" stroke-width="2"/>` + [50, 72, 40, 62, 46].map((h, i) =>
    `<rect x="${-96 + i * 39}" y="${42 - h}" width="16" height="${h}" fill="${LILAS}" stroke="${VIOLET}" stroke-width="1.5"/><rect x="${-79 + i * 39}" y="-12" width="16" height="54" fill="none" stroke="${GRIS}" stroke-width="1.5" stroke-dasharray="4 3"/>`).join('');
  if (k === 'c-ks') return `<path d="M-100 42H100" stroke="${GRIS}" stroke-width="2"/><path d="M-98 40C-40 38 -20 -52 98 -56" fill="none" stroke="${BLEU}" stroke-width="3"/><path d="M-98 42H-66V28H-44V6H-24V-14H6V-30H36V-46H66V-56H98" fill="none" stroke="${VIOLET}" stroke-width="2.5"/>`;
  return `<path d="M-100 42H100" stroke="${GRIS}" stroke-width="2"/><path d="M-98 40C-46 38 -30 -56 0 -56S46 38 98 40Z" fill="#ede9fe" stroke="${VIOLET}" stroke-width="3"/>`;
}
function cartes(S, o = {}) {
  let h = '';
  CARTES.forEach(([k, titre, lignes, f], j) => {
    const x = 40 + j * 280, y = 36, on = o.hl === k;
    h += `<g data-k="${k}">${on ? `<rect x="${x - 7}" y="${y - 7}" width="274" height="342" rx="24" fill="#ffd84d" opacity=".7"/>` : ''}`
      + `<rect class="cadre" x="${x}" y="${y}" width="260" height="328" rx="18" fill="#fff" stroke="${VIOLET}" stroke-width="2.5"/>`
      + t(x + 130, y + 40, titre, att(19, VIOLET, 800)) + `<g transform="translate(${x + 130} ${y + 140})">${icone(k)}</g>`
      + lignes.map((l, i) => t(x + 130, y + 236 + i * 24, l, att(15, ENCRE, i ? 600 : 700))).join('')
      + (o.r ? t(x + 130, y + 302, f, `font-size="15" font-weight="700" fill="${GRIS}" ${D.MONO}`) : '') + '</g>';
  });
  return S.dessine(`<g>${h}</g>`);
}

/* =====================================================================
   Niveau 1 · Le khi-deux d'adéquation — test d'adéquation, trois tests, nombre de classes, H0 sur des classes,
   effectifs observés et théoriques, statistique E, loi χ² à k − 1 (k − 1 − c) ddl, région critique (qchisq),
   chisq.test et sa sortie, conditions d'utilisation, règle de Sturges, conclusion, pièges.
   S6, parties 1 à 3. Le dé : ni = 18 15 17 20 14 16, n = 100, pi = 1/6 ; E = 1,4, ddl = 5, seuil 11,0705,
   p-valeur 0,9243 (R 4.6.1, identique au notebook).
   ===================================================================== */
const NI = [18, 15, 17, 20, 14, 16], NPI = 100 / 6;
const CONTRIB = NI.map(n => (n - NPI) ** 2 / NPI);                    // géométrie seulement
const CLAB = ['0,107', '0,167', '0,007', '0,667', '0,427', '0,027'];   // R : (ni - 100/6)^2 / (100/6)
const PCOUL = ['#c4b5fd', '#a78bfa', '#ddd6fe', '#6d28d9', '#8b5cf6', '#ede9fe'];
const BX = i => 110 + i * 78;

/* les effectifs du dé : observés (pleins), théoriques (pointillés), écarts (traits) */
function barres(S, o = {}) {
  const f = o.fois || 1, base = 330, haut = 240, ymax = 22 * f, Y = v => base - v / ymax * haut;
  let h = `<path d="M62 ${base}H582" stroke="${GRIS}" stroke-width="2"/><path d="M62 ${base}V${base - haut - 6}" stroke="${GRIS}" stroke-width="2"/>`
    + [0, 5, 10, 15, 20].map(g => `<path d="M62 ${Y(g * f)}h-6" stroke="${GRIS}" stroke-width="2"/>` + t(52, Y(g * f) + 5, String(g * f), 'font-size="13" fill="#55607a" text-anchor="end"')).join('')
    + t(68, base - haut - 14, f === 1 ? 'effectif (sur 100 lancers)' : 'effectif (sur 1 000 lancers)', 'font-size="13" font-weight="700" fill="#55607a" text-anchor="start"');
  NI.forEach((n, i) => {
    const v = n * f, cx = BX(i), w = o.theo ? 30 : 40, xo = o.theo ? cx - 32 : cx - 20, yo = Y(v), ye = Y(NPI * f);
    let g = '';
    if (o.hl === i) g += `<rect x="${cx - 38}" y="${(Math.min(yo, ye) - 30).toFixed(1)}" width="76" height="${(base - Math.min(yo, ye) + 54).toFixed(1)}" rx="12" fill="#ffd84d" opacity=".6"/>`;
    g += `<rect class="cadre" x="${xo}" y="${yo.toFixed(1)}" width="${w}" height="${(base - yo).toFixed(1)}" rx="3" fill="${LILAS}" stroke="${VIOLET}" stroke-width="2"/>`
      + t(xo + w / 2, yo - 8, String(v), att(14, VIOLET, 800));
    if (o.theo) g += `<rect x="${cx + 2}" y="${ye.toFixed(1)}" width="30" height="${(base - ye).toFixed(1)}" rx="3" fill="#fff" fill-opacity=".7" stroke="${GRIS}" stroke-width="2" stroke-dasharray="5 4"/>`;
    if (o.ecarts) g += `<path d="M${cx} ${yo.toFixed(1)}V${ye.toFixed(1)}" stroke="${n > NPI ? ROUGE : BLEU}" stroke-width="4" stroke-linecap="round"/>`;
    g += t(cx, base + 22, `face ${i + 1}`, att(14));
    h += `<g data-k="f${i + 1}">${g}</g>`;
  });
  if (o.theo) h += `<rect x="250" y="30" width="16" height="16" rx="2" fill="${LILAS}" stroke="${VIOLET}" stroke-width="1.5"/>` + t(272, 43, 'observé', `${att(14)} text-anchor="start"`)
    + `<rect x="350" y="30" width="16" height="16" rx="2" fill="#fff" stroke="${GRIS}" stroke-width="1.5" stroke-dasharray="4 3"/>` + t(372, 43, `théorique : ${f === 1 ? '16,67' : '166,67'}`, `${att(14)} text-anchor="start"`);
  return S.dessine(`<g>${h}</g>`);
}
/* la pile des parts (ni − n pi)² / (n pi) qui forment E */
function pile(S, n = 6, o = {}) {
  const x = 640, w = 58, base = 330, f = o.fois || 1, k = 150 / f;
  let h = `<path d="M${x - 10} ${base}H${x + w + 10}" stroke="${GRIS}" stroke-width="2"/>`, y = base;
  for (let i = 0; i < n; i++) { const hh = CONTRIB[i] * f * k; y -= hh; h += `<rect x="${x}" y="${y.toFixed(1)}" width="${w}" height="${hh.toFixed(1)}" fill="${PCOUL[i]}" stroke="${VIOLET}" stroke-width="1"/>`; }
  if (n === 6) h += t(x + w / 2, y - 12, f === 1 ? 'E = 1,4' : 'E = 14', att(20, f === 1 ? VIOLET : ROUGE, 800));
  h += t(x + w / 2, base + 22, 'E', att(15, ENCRE, 800)) + t(800, 92, f === 1 ? 'les parts de E' : 'mêmes proportions,', att(14, GRIS));
  if (f === 1) h += NI.map((_, i) => `<rect x="728" y="${110 + i * 30}" width="14" height="14" fill="${PCOUL[i]}" stroke="${VIOLET}"/>`
    + t(748, 122 + i * 30, `face ${i + 1} : ${i < n ? CLAB[i] : '…'}`, `font-size="14" font-weight="${o.hl === i ? 800 : 600}" fill="${ENCRE}" text-anchor="start"`)).join('');
  else h += t(800, 114, '10 fois plus de lancers :', att(14, GRIS)) + t(800, 150, 'E 10 fois plus grand', att(15, ROUGE, 800));
  return S.dessine(`<g>${h}</g>`);
}
async function pileAnimee(S, anim, o = {}) {
  if (!anim) return pile(S, 6, o);
  for (let n = 1; n <= 6; n++) { const g = pile(S, n, o); if (n < 6) { await S.pause(420); g.remove(); } }
}
/* le dé de la mission */
const DE = `<rect x="-52" y="-52" width="104" height="104" rx="18" fill="#fff" stroke="${ENCRE}" stroke-width="4"/>`
  + [[-24, -24], [24, -24], [-24, 24], [24, 24]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${VIOLET}"/>`).join('');

/* --- histogrammes de l'échantillon n = 25 (S6, partie 2) : bornes et densités données par hist() dans R --- */
const HIST = [
  { k: 5, br: [-2, -1, 0, 1, 2], d: [0.24, 0.4, 0.24, 0.12] },
  { k: 10, br: [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2], d: [0.24, 0.24, 0.48, 0.32, 0.24, 0.24, 0.16, 0.08] },
  { k: 20, br: Array.from({ length: 21 }, (_, i) => -2 + i * 0.2), d: [0.4, 0, 0.4, 0.2, 0.2, 0.2, 0.6, 0.4, 0.2, 0.6, 0.2, 0.4, 0, 0.4, 0.2, 0, 0.2, 0.2, 0, 0.2] }
];
function histos(S) {
  let h = '';
  HIST.forEach((o, j) => {
    const R = APD.repere({ x: 36 + j * 292, y: 92, w: 250, h: 216, de: -4, a: 4, ymax: 0.62, grad: [-4, -2, 0, 2, 4] });
    h += R.svg + o.d.map((d, c) => { const x1 = R.X(o.br[c]), x2 = R.X(o.br[c + 1]), y = R.Y(d);
      return `<rect x="${x1.toFixed(1)}" y="${y.toFixed(1)}" width="${(x2 - x1).toFixed(1)}" height="${(R.base - y).toFixed(1)}" fill="${LILAS}" stroke="${VIOLET}" stroke-width="1.5"/>`; }).join('')
      + R.courbe(x => APD.loi.dnorm(x), { couleur: ENCRE, ep: 2.5 })
      + t(R.X(0), 40, `breaks = ${o.k}`, `${att(16, VIOLET, 800)} ${D.MONO}`) + t(R.X(0), 63, `${o.d.length} classes dessinées`, att(14, GRIS));
  });
  return S.dessine(`<g>${h}</g>`);
}

/* --- la loi χ² à 5 ddl, sa région critique, E et la p-valeur --- */
const chi5 = x => APD.loi.dchisq(x, 5);
const SEUIL = 11.0705;
const RC = APD.repere({ x: 70, y: 40, w: 760, h: 250, de: 0, a: 20, ymax: 0.2, grad: [0, 5, 10, 15, 20], titre: 'valeur de E' });
const RCm = APD.repere({ x: 200, y: 222, w: 500, h: 112, de: 0, a: 20, ymax: 0.2, grad: [0, 5, 10, 15, 20] });
const RCp = APD.repere({ x: 600, y: 74, w: 270, h: 150, de: 0, a: 20, ymax: 0.2, grad: [0, 10, 20] });
async function chi(S, o = {}) {
  const R = o.taille === 'p' ? RCp : o.taille === 'm' ? RCm : RC;
  const top = o.taille === 'p' ? 74 : o.taille === 'm' ? 222 : 40, hh = o.taille === 'p' ? 150 : o.taille === 'm' ? 112 : 250;
  let h = R.svg;
  if (o.zones) h += `<g data-k="nonrc"><rect class="cadre" x="${R.X(0)}" y="${top}" width="${(R.X(SEUIL) - R.X(0)).toFixed(1)}" height="${hh}" fill="${VERT}" fill-opacity=".07" stroke="none"/>${t((R.X(0) + R.X(SEUIL)) / 2, top + 24, 'on conserve H₀', att(15, VERT, 800))}</g>`
    + `<g data-k="rc"><rect class="cadre" x="${R.X(SEUIL).toFixed(1)}" y="${top}" width="${(R.X(20) - R.X(SEUIL)).toFixed(1)}" height="${hh}" fill="${ROUGE}" fill-opacity=".06" stroke="none"/>${R.aire(chi5, SEUIL, 20, { couleur: ROUGE, opacite: 0.5 })}${t((R.X(SEUIL) + R.X(20)) / 2, top + 24, 'région critique', att(15, ROUGE, 800))}</g>`;
  if (o.pval) h += R.aire(chi5, 1.4, 20, { couleur: VIOLET, opacite: 0.28 });
  h += R.courbe(chi5, { couleur: ENCRE, ep: o.taille ? 2.5 : 3 });
  if (o.loi) h += t(R.X(o.taille ? 9.5 : 7), R.Y(o.taille ? 0.12 : 0.105), 'loi χ² à 5 ddl', att(o.taille ? 14 : 16, ENCRE, 800));
  if (o.pval) h += t(R.X(o.taille ? 9 : 4.3), R.Y(o.taille ? 0.06 : 0.035), 'p-valeur = 0,9243', att(o.taille ? 13 : 16, VIOLET, 800));
  if (o.seuil) h += R.marque(SEUIL, { label: o.taille ? '11,07' : 'seuil : 11,07', couleur: ROUGE, haut: hh * (o.taille ? 0.55 : 0.45), taille: o.taille ? 12 : 14 });
  const gb = S.dessine(`<g>${h}</g>`);
  if (!o.E) return gb;
  const m = S.dessine(R.marque(1.4, { label: 'E = 1,4', couleur: VIOLET, haut: hh * 0.84, pointille: false, ep: 3, taille: o.taille ? 12 : 15 }));
  if (o.anim) { const dx = R.X(0) - R.X(1.4); await S.tween(900, k => m.setAttribute('transform', `translate(${(dx * (1 - k)).toFixed(1)} 0)`)); }
  return gb;
}

/* --- cases d'effectifs : les degrés de liberté --- */
const CADENAS = '<rect x="-8" y="-2" width="16" height="12" rx="2" fill="#55607a"/><path d="M-5 -2v-4a5 5 0 0 1 10 0v4" fill="none" stroke="#55607a" stroke-width="2.5"/>';
function cases(S, o) {
  const n = o.vals.length, w = 80, gap = 14, x0 = 450 - (n * w + (n - 1) * gap) / 2, y = o.y ?? 50;
  let h = '';
  o.vals.forEach((v, i) => {
    const b = o.bloque?.[i], x = x0 + i * (w + gap);
    h += `<rect x="${x}" y="${y}" width="${w}" height="62" rx="12" fill="${b ? '#f1f5f9' : '#ede9fe'}" stroke="${b ? GRIS : VIOLET}" stroke-width="2.5" ${b ? 'stroke-dasharray="6 4"' : ''}/>`
      + t(x + w / 2, y + 39, v, att(18, b ? GRIS : VIOLET, 800))
      + (b ? `<g transform="translate(${x + w - 13} ${y + 13})">${CADENAS}</g>` + b.map((l, j) => t(x + w / 2, y + 84 + j * 16, l, att(12.5, GRIS))).join('') : '');
  });
  h += t(450, y + (o.bilanY ?? 140), o.bilan, att(18, ENCRE, 800));
  return S.dessine(`<g>${h}</g>`);
}

/* --- les conditions d'utilisation --- */
const CHECK = `<circle r="13" fill="${VERT}"/><path d="M-6 0l4 5 8-10" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
function conditions(S, regroupe) {
  const L = [['L\'effectif total est supérieur à 50', 'n = 100', true], ['Les effectifs théoriques n·pᵢ sont supérieurs à 5', '16,67 pour chaque face', true],
    ['Sinon : regrouper des classes voisines', 'inutile pour le dé', false], ['Nombre de classes : règle de Sturges', 'k ≈ log₂(n) + 1', false]];
  let h = `<rect x="50" y="22" width="800" height="${regroupe ? 250 : 300}" rx="18" fill="#fff" stroke="#d6deee" stroke-width="2"/>` + t(450, 56, 'Le dé remplit-il les conditions du khi-deux ?', att(18, VIOLET, 800));
  L.forEach(([c, v, ok], i) => {
    const y = 100 + i * 46;
    h += (ok ? `<g transform="translate(90 ${y - 5})">${CHECK}</g>` : `<circle cx="90" cy="${y - 5}" r="6" fill="${GRIS}"/>`)
      + t(116, y, c, `${att(16)} text-anchor="start"`) + t(820, y, v, `font-size="15" font-weight="700" fill="${ok ? VERT : GRIS}" text-anchor="end"`);
  });
  if (regroupe) {
    const boite = (x, w, s, c, f) => `<rect x="${x}" y="300" width="${w}" height="52" rx="10" fill="${f}" stroke="${c}" stroke-width="2.5"/>` + t(x + w / 2, 331, s, att(14, c, 800));
    h += boite(120, 150, 'classe rare : n·pᵢ &lt; 5', ROUGE, '#fdebea') + boite(286, 120, 'classe voisine', VIOLET, '#ede9fe')
      + D.fleche(430, 326, 520, 326, { couleur: ENCRE }) + boite(540, 230, 'une seule classe : n·pᵢ &gt; 5', VERT, '#e3f6ec');
  }
  return S.dessine(`<g>${h}</g>`);
}

/* --- console du khi-deux : la ligne 7 porte X-squared, df, p-value --- */
const CONS_CHI = ['> ni <- c(18, 15, 17, 20, 14, 16)', '> pi <- rep(1/6, 6)', '> chisq.test(x = ni, p = pi)', '',
  '    Chi-squared test for given probabilities', '', 'data:  ni', 'X-squared = 1.4, df = 5, p-value = 0.9243'];
const Z_CHI = [[7, 0, 15, 'z-stat'], [7, 17, 23, 'z-df'], [7, 25, 41, 'z-p']];

function dossier1(r) {
  let d = H.champ('Expérience', 'un dé lancé n = 100 fois') + H.champ('Effectifs observés n<sub>i</sub>', '18 15 17 20 14 16');
  if (vu(r, 4)) d += H.champ('Effectif théorique n p<sub>i</sub>', '100 × 1/6 = 16,67', neuf(r, 4));
  let te = '';
  if (vu(r, 3)) te += H.champ('H₀', 'p<sub>i</sub> = 1/6 pour chaque face', neuf(r, 3)) + H.champ('H₁', 'le dé n\'obéit pas à ce modèle', neuf(r, 3));
  if (vu(r, 5)) te += H.champ('Statistique', 'E = 1,4', neuf(r, 5));
  if (vu(r, 7)) te += H.champ('Loi de E sous H₀', 'χ² à 5 ddl', neuf(r, 7));
  if (vu(r, 9)) te += H.champ('Seuil (α = 5 %)', 'qchisq(0.95, 5) = 11,07', neuf(r, 9)) + H.champ('Décision', '1,4 &lt; 11,07 : H₀ conservée', neuf(r, 9));
  if (vu(r, 10)) te += H.champ('p-valeur', '0,9243', neuf(r, 10));
  let c = '';
  if (vu(r, 12)) c += H.champ('n &gt; 50', '100 : oui', neuf(r, 12)) + H.champ('n p<sub>i</sub> &gt; 5', '16,67 : oui', neuf(r, 12));
  return H.env('data', 'Les données', 'ce qu\'on observe', d)
    + (te ? H.env('paquet', 'Le test', 'khi-deux d\'adéquation', te) : '')
    + (c ? H.env('trame', 'Les conditions', 'à vérifier', c) : '')
    + (r.i < 3 ? H.vide('Les hypothèses et les calculs s\'ajouteront ici.') : '');
}

JEU.niveau('m4-n1', {
  panneauTitre: 'Le dossier',
  description: 'Les effectifs d\'un dé lancé 100 fois, observés contre théoriques, puis la loi du khi-deux et sa région critique',
  astuce: 'Lis « Le cours » avant de répondre. Le dossier, à droite, garde ce que tu as établi. Flèches ← → pour avancer ou reculer.',
  panneau: dossier1,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Un joueur soupçonne un <b>dé</b> d'être truqué. On le lance <b>100 fois</b> et l'on compte les sorties de chaque face : 18, 15, 17, 20, 14 et 16.
        <p>Avec un dé équilibré, les six faces sortiraient à peu près autant de fois chacune. Les écarts observés sont-ils dus au <b>hasard</b>, ou le dé est-il truqué ?</p>
        <p>Ta mission : trancher avec un <b>test d'adéquation</b> (goodness-of-fit test), le test du <b>khi-deux</b>, d'abord à la main, puis avec R.</p>`,
      async scene(S, r) {
        S.dessine(`<g transform="translate(770 150)">${DE}</g>` + t(770, 250, '× 100 lancers', att(20, ENCRE, 800)));
        const g = barres(S);
        if (r.anim) await S.apparait(g, 600);
      } },

    { titre: 'Trois tests, trois distances', source: 'S6 · partie 1',
      texte: 'Avant le dé, un mot sur la famille de tests que tu vas apprendre dans ce monde.',
      lecon: H.def('Test d\'adéquation :', 'un test dont l\'hypothèse nulle H₀ dit « les données suivent telle loi ». La décision repose sur une <b>distance</b> entre ce qu\'on observe et ce que la loi prévoit.')
        + '<p>Le cours en présente trois :</p>'
        + H.table(['Test', 'Ce qu\'il compare'], [['<b>khi-deux</b> (χ²)', 'la distribution empirique (les effectifs par classe) et la distribution théorique'],
          ['<b>Kolmogorov–Smirnov</b>', 'la fonction de répartition empirique et la fonction de répartition théorique'], ['<b>Shapiro–Wilk</b>', 'il est spécifique à la loi normale']])
        + '<p>Le khi-deux s\'applique aux variables discrètes ou continues ; il sert aussi à tester l\'indépendance de deux variables (cours 6).</p>',
      q: { p: 'Pour le dé, on a des effectifs par face. Quel test convient ? (tu peux cliquer sur une carte)', o: [
        ['Le khi-deux', true, 'Il compare des effectifs observés, classe par classe (ici, face par face), aux effectifs que prévoit la loi testée.', 'c-khi'],
        ['Kolmogorov–Smirnov', false, 'Ce test compare des fonctions de répartition, dans le cas continu (niveau 2). Le dé donne des effectifs par face : c\'est le khi-deux.', 'c-ks'],
        ['Shapiro–Wilk', false, 'Shapiro–Wilk ne teste qu\'une loi : la loi normale (niveau 3). Ici, la loi testée est « les six faces ont la même probabilité ».', 'c-sw']] },
      scene(S, r) { cartes(S, { hl: r.repondu ? 'c-khi' : null }); } },

    { titre: 'Combien de classes ?', source: 'S6 · partie 2',
      texte: 'Pour des données continues, il faut d\'abord les ranger dans des <b>classes</b> (des intervalles) : c\'est l\'<b>histogramme</b>.',
      lecon: '<p>Le notebook tire n = 25 valeurs d\'une loi normale 𝒩(0, 1) et trace leur histogramme en demandant 5, 10 puis 20 classes, sous la densité théorique :</p>'
        + APD.r(['set.seed(30)', 'x <- rnorm(25)', 'for (k in c(5, 10, 20)) {', '  hist(x, breaks = k, probability = TRUE, xlim = c(-4, 4))', '  curve(dnorm(x), add = TRUE, lwd = 2)', '}'])
        + '<ul><li><b>trop peu</b> de classes masquent une partie de la structure des données ;</li><li><b>trop</b> de classes donnent un dessin très irrégulier pour un petit échantillon ;</li>'
        + '<li>le choix des classes peut donc <b>influencer un test</b> fondé sur des effectifs regroupés, en particulier le khi-deux.</li></ul>'
        + '<p class="sous">Remarque sur le notebook : <code>breaks</code> n\'est qu\'une indication. R choisit des bornes rondes et dessine ici 4, 8 et 20 classes, alors que les titres annoncent 5, 10 et 20.</p>',
      q: { p: 'Pourquoi ce choix compte-t-il pour un test ?', colonne: true, o: [
        ['Le même échantillon peut sembler conforme avec un découpage et pas avec un autre : un test sur des effectifs regroupés en dépend', true, 'C\'est le piège du khi-deux : les effectifs par classe, donc la statistique, changent avec le découpage. L\'œil ne suffit pas, et le test lui-même dépend des classes choisies.'],
        ['Il ne compte pas : les données sont les mêmes', false, 'Les données sont les mêmes, mais les effectifs par classe changent avec le découpage : compare les trois dessins. Un test qui travaille sur ces effectifs en dépend.'],
        ['Plus il y a de classes, plus le test est fiable', false, 'Avec 20 classes pour 25 valeurs, le dessin devient très irrégulier : des classes vides, d\'autres à 3 valeurs. Trop de classes ne rend rien plus fiable.']] },
      scene(S) { histos(S); } },

    { titre: 'Les hypothèses du khi-deux', source: 'S6 · partie 3',
      texte: 'Le cadre général d\'abord, le dé ensuite.',
      lecon: '<p>On a un échantillon de <b>n</b> observations indépendantes et de même loi (i.i.d.) d\'une variable X, réparties dans <b>k classes</b> C<sub>1</sub>, …, C<sub>k</sub>. '
        + 'On note <b>p<sub>i</sub></b> la probabilité qu\'une observation tombe dans la classe C<sub>i</sub> si la loi testée est la bonne.</p>'
        + APD.f('H<sub>0</sub> : P(X ∈ C<sub>i</sub> | H<sub>0</sub>) = p<sub>i</sub>, pour chaque classe i')
        + '<p><b>H₁</b> : X n\'obéit pas au modèle testé.</p><p>Pour le dé, les classes sont les <b>6 faces</b> (k = 6), et « dé équilibré » veut dire que les six faces ont la même probabilité.</p>',
      q: { p: 'Pour le dé, que vaut p<sub>i</sub> sous H₀ ?', o: [
        ['1/6 pour chacune des six faces', true, 'Six faces équiprobables : chacune a la probabilité 1/6, et les six font bien 1. Le notebook l\'écrit <code>pi &lt;- rep(1/6, 6)</code> : le vecteur (1/6, 1/6, 1/6, 1/6, 1/6, 1/6).'],
        ['18/100 pour la face 1, 15/100 pour la face 2…', false, 'Ce sont les fréquences observées. Sous H₀, p<sub>i</sub> vient de la loi testée, pas des données.'],
        ['1/100 pour chaque face', false, '100 est le nombre de lancers, pas le nombre de faces. Les six probabilités doivent faire 1 : 6 × 1/6 = 1.']] },
      scene(S, r) {
        barres(S);
        let h = `<rect x="618" y="60" width="250" height="230" rx="16" fill="#fff" stroke="${VIOLET}" stroke-width="2"/>` + t(743, 92, 'la loi testée (H₀)', att(16, VIOLET, 800))
          + `<path d="M640 250H846" stroke="${GRIS}" stroke-width="2"/>`;
        for (let i = 0; i < 6; i++) h += `<rect x="${646 + i * 33}" y="160" width="24" height="90" fill="#ede9fe" stroke="${VIOLET}" stroke-width="2"/>` + t(658 + i * 33, 270, String(i + 1), att(13));
        h += t(743, 145, r.repondu ? 'chaque face : 1/6' : 'chaque face : ?', att(17, ENCRE, 800));
        S.dessine(`<g>${h}</g>`);
      } },

    { titre: 'Effectifs observés et théoriques', source: 'S6 · partie 3',
      texte: 'Pour comparer la loi aux données, on compare des <b>effectifs</b> : des nombres d\'observations.',
      lecon: H.def('Effectif observé n<sub>i</sub> :', 'le nombre d\'observations tombées dans la classe C<sub>i</sub>. Pour le dé : 18, 15, 17, 20, 14, 16.')
        + H.def('Effectif théorique n p<sub>i</sub> :', 'le nombre d\'observations <b>attendu</b> dans la classe C<sub>i</sub> si H₀ est vraie : n fois la probabilité de la classe.')
        + APD.f('effectif théorique = n × p<sub>i</sub>'),
      q: { p: 'Pour le dé (n = 100, p<sub>i</sub> = 1/6), que vaut l\'effectif théorique de chaque face ?', saisie: {
        verifier: APD.nombre(100 / 6, 0.006, 'Multiplie le nombre de lancers par la probabilité d\'une face.'), aide: 'un nombre, par exemple 12,5', essai: '16,67',
        ex: '100 × 1/6 = 16,67 : si le dé est équilibré, on attend environ 16,67 sorties par face (barres en pointillés). Les effectifs observés tournent autour, de 14 à 20.' } },
      async scene(S, r) {
        const g = barres(S, { theo: r.repondu });
        if (r.repondu && r.anim) await S.apparait(g, 500);
      } },

    { titre: 'La statistique E', source: 'S6 · partie 3',
      texte: 'Il reste à résumer les six écarts en <b>un seul nombre</b> : la <b>statistique du test</b>.',
      lecon: APD.f(`E = Σ<sub>i=1</sub><sup>k</sup> ${APD.frac('(n<sub>i</sub> − n p<sub>i</sub>)²', 'n p<sub>i</sub>')}`)
        + '<p>Pour chaque classe : l\'écart entre l\'effectif observé et l\'effectif théorique, <b>mis au carré</b>, puis <b>divisé par l\'effectif théorique</b> '
        + '(un écart de 5 est énorme si l\'on attendait 6, négligeable si l\'on attendait 600). Puis on additionne les k parts.</p>'
        + '<p>E vaut 0 quand tout colle, et <b>grandit avec le désaccord</b>.</p>',
      q: { p: 'Sur la scène, les traits rouges et bleus sont les écarts n<sub>i</sub> − n p<sub>i</sub>. Quelle face pèse le plus dans E ? (tu peux cliquer sur sa barre)', o: [
        ['La face 4', true, 'Son écart est le plus grand : 20 − 16,67 = 3,33. Toutes les faces ont le même effectif théorique, donc le plus grand écart donne la plus grande part : 3,33² / 16,67 = 0,667, presque la moitié de E.', 'f4'],
        ['La face 5', false, 'Son écart, 14 − 16,67 = −2,67, compte beaucoup : le carré efface le signe, et sa part vaut 0,427. Mais la face 4 s\'écarte davantage (3,33), donc pèse plus.', 'f5'],
        ['La face 1', false, 'La face 1 est sortie 18 fois : écart 1,33, part 0,107. La face 4 s\'écarte bien plus (20 contre 16,67).', 'f1']] },
      async scene(S, r) {
        barres(S, { theo: true, ecarts: true, hl: r.repondu ? 3 : null });
        if (!r.repondu) { S.dessine(t(700, 200, 'E = ?', att(26, VIOLET, 800))); return; }
        await pileAnimee(S, r.anim, { hl: 3 });
      } },

    { titre: 'Calculer E avec R', source: 'S6 · partie 3',
      texte: 'La formule se tape telle quelle en R.',
      lecon: APD.r(['ni <- c(18, 15, 17, 20, 14, 16)', 'pi <- rep(1/6, 6)', 'n <- sum(ni)', 'effectifs_theoriques <- n * pi',
        'E <- sum((ni - effectifs_theoriques)^2 / effectifs_theoriques)', 'E'], ['[1] 1.4'])
        + '<p>Le calcul se fait sur les <b>vecteurs</b> (cours 1) : <code>ni - effectifs_theoriques</code> donne les six écarts d\'un coup, <code>^2</code> les met au carré, <code>sum</code> additionne les six parts. Elles sont empilées sur la scène : E = 1,4.</p>',
      q: { p: 'Pourquoi met-on les écarts au carré ?', colonne: true, o: [
        ['Pour que les écarts positifs et négatifs ne se compensent pas', true, 'La somme des écarts bruts vaut toujours 0 : les effectifs observés totalisent n = 100, les effectifs théoriques aussi (6 × 100/6 = 100). Au carré, chaque écart compte, quel que soit son signe.'],
        ['Pour que E soit plus grand, donc le test plus sévère', false, 'Le carré ne sert pas à grossir E : il fait compter un écart négatif autant qu\'un écart positif. Sans lui, la somme des écarts vaudrait toujours 0.'],
        ['Parce que R l\'exige', false, 'R calcule ce qu\'on lui demande. Le carré vient de la formule de E : il empêche les écarts positifs et négatifs de s\'annuler.']] },
      scene(S) { barres(S, { theo: true, ecarts: true }); pile(S); } },

    { titre: 'La loi de E sous H₀', source: 'S6 · partie 3',
      texte: 'Pour savoir si E = 1,4 est « grand », il faut savoir comment E se comporte quand H₀ est vraie.',
      lecon: '<p>Lorsque les probabilités p<sub>i</sub> sont <b>entièrement spécifiées</b> par H₀ (données, pas estimées) :</p>'
        + APD.f('E ∼ χ²<sub>k−1</sub> sous H<sub>0</sub>')
        + '<p>C\'est la <b>loi du khi-deux</b> à k − 1 <b>degrés de liberté</b> (ddl ; en R, <code>df</code>) : une loi de probabilité sur les nombres positifs, que R connaît. '
        + 'Pourquoi k − 1 ? Les k effectifs ne sont pas libres : leur somme vaut n. Dès qu\'on en connaît k − 1, le dernier est imposé (sur la scène : 100 − 84 = 16).</p>',
      q: { p: 'Pour le dé, combien de degrés de liberté a la loi de E ?', saisie: {
        verifier: APD.nombre(5, 0, 'k − 1, où k est le nombre de classes, ici le nombre de faces.'), aide: 'un nombre entier', essai: '5',
        ex: 'k = 6 faces, donc k − 1 = 5 : sous H₀, E suit la loi χ² à 5 degrés de liberté, dessinée sous les cases.' } },
      async scene(S, r) {
        cases(S, { vals: ['18', '15', '17', '20', '14', '16'], bloque: { 5: ['imposé :', '100 − 84'] }, bilan: r.repondu ? '5 effectifs libres : 5 degrés de liberté' : '? effectifs libres', bilanY: 152 });
        if (!r.repondu) return;
        const g = await chi(S, { taille: 'm', loi: true });
        if (r.anim) await S.apparait(g, 500);
      } },

    { titre: 'Quand on estime des paramètres', source: 'S6 · partie 3',
      texte: 'Parfois, H₀ ne donne pas toute la loi : on estime certains de ses <b>paramètres</b> sur les données.',
      lecon: '<p>Si <b>c</b> paramètres du modèle sont estimés à partir des données, le nombre de degrés de liberté devient :</p>'
        + APD.f('ddl = k − 1 − c')
        + '<p>Chaque paramètre estimé enlève une liberté de plus : on a déjà ajusté le modèle aux données. Exemple : tester une loi normale dont on a estimé la <b>moyenne</b> et l\'<b>écart-type</b> sur les données, avec 8 classes.</p>',
      q: { p: 'Dans cet exemple (8 classes, moyenne et écart-type estimés), combien de degrés de liberté ?', saisie: {
        verifier: APD.nombre(5, 0, 'k − 1 − c : 8 classes, et compte les paramètres estimés.'), aide: 'un nombre entier', essai: '5',
        ex: '8 − 1 − 2 = 5 : une liberté en moins pour la somme des effectifs, deux pour les deux paramètres estimés.' } },
      scene(S, r) {
        cases(S, { y: 90, vals: ['C₁', 'C₂', 'C₃', 'C₄', 'C₅', 'C₆', 'C₇', 'C₈'], bloque: { 5: ['somme', '= n'], 6: ['moyenne', 'estimée'], 7: ['écart-type', 'estimé'] },
          bilan: r.repondu ? '8 − 1 − 2 = 5 degrés de liberté' : '8 classes : combien de degrés de liberté ?', bilanY: 170 });
      } },

    { titre: 'La région critique', source: 'S6 · partie 3',
      texte: 'Grand E veut dire grand désaccord : on ne rejette H₀ que pour les <b>grandes</b> valeurs de E. La région critique est <b>à droite</b>.',
      lecon: '<p>Au niveau α, on rejette H₀ lorsque</p>' + APD.f('E &gt; χ²<sub>k−1 ; 1−α</sub>')
        + '<p>χ²<sub>k−1 ; 1−α</sub> est le <b>quantile</b> d\'ordre 1 − α de la loi χ²<sub>k−1</sub> : la valeur que E ne dépasse qu\'avec la probabilité α quand H₀ est vraie. En R, c\'est <code>qchisq</code> :</p>'
        + APD.r(['qchisq(0.95, df = length(ni) - 1)'], ['[1] 11.0705'])
        + '<p><code>length(ni) - 1</code> = 6 − 1 = 5 degrés de liberté ; 0.95 = 1 − α pour α = 5 %.</p>',
      q: { p: 'Au risque α = 5 %, E = 1,4 tombe-t-il dans la région critique ? (tu peux cliquer sur la courbe)', colonne: true, o: [
        ['Non : 1,4 &lt; 11,07, E est dans la zone où l\'on conserve H₀', true, 'E = 1,4 est très loin à gauche du seuil 11,07. Le désaccord entre le dé et la loi « six faces équiprobables » est petit : on conserve H₀.', 'nonrc'],
        ['Oui : on rejette H₀, le dé est truqué', false, 'Il faudrait E &gt; 11,07, dans la zone rouge à droite. E = 1,4 en est très loin.', 'rc'],
        ['On ne peut pas savoir sans connaître la vraie loi du dé', false, 'La règle n\'a besoin que de E et du seuil calculé sous H₀ : 1,4 &lt; 11,07, on conserve H₀. C\'est tout l\'intérêt de connaître la loi de E sous H₀.']] },
      async scene(S, r) {
        await chi(S, { zones: true, seuil: true, E: true, loi: true });
        if (!r.repondu) return;
        const g = S.dessine(APD.tampon(450, 108, 'H₀ CONSERVÉE', VERT));
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'La p-valeur avec chisq.test', source: 'S6 · partie 3',
      texte: 'R fait tout le test en une ligne, et donne la <b>p-valeur</b> au lieu du seuil.',
      lecon: APD.r(['ni <- c(18, 15, 17, 20, 14, 16)', 'pi <- rep(1/6, 6)', 'chisq.test(x = ni, p = pi)'],
        ['\tChi-squared test for given probabilities', '', 'data:  ni', 'X-squared = 1.4, df = 5, p-value = 0.9243'])
        + '<ul><li><code>x</code> : les effectifs observés ; <code>p</code> : les probabilités théoriques p<sub>i</sub>, données avec leur nom.</li>'
        + '<li><code>X-squared</code> : la statistique E ; <code>df</code> : les degrés de liberté ; <code>p-value</code> : la p-valeur.</li></ul>'
        + '<p>Ici, la p-valeur est la probabilité, sous H₀, d\'obtenir un E au moins aussi grand que 1,4 : l\'aire à droite de 1,4 sous la courbe χ²<sub>5</sub>. On rejette H₀ si elle est inférieure à α (monde 3).</p>',
      q: { p: 'Où lis-tu la p-valeur, et que décides-tu au risque 5 % ? (tu peux cliquer dans la console)', colonne: true, o: [
        ['p-value = 0.9243 : supérieure à 0,05, on conserve H₀', true, '0,9243 &gt; 0,05 : avec un dé équilibré, un E au moins aussi grand que 1,4 arrive 92 fois sur 100. Même décision qu\'avec le seuil 11,07 : les deux règles sont équivalentes.', 'z-p'],
        ['X-squared = 1.4 : comme 1,4 &gt; 0,05, on rejette H₀', false, 'X-squared est la statistique E, pas une p-valeur : on la compare au seuil 11,07, pas à α. La p-valeur est la dernière valeur de la ligne.', 'z-stat'],
        ['df = 5 : comme 5 &gt; 0,05, on conserve H₀', false, 'df est le nombre de degrés de liberté de la loi χ² : il ne se compare à rien. La p-valeur est 0,9243.', 'z-df']] },
      async scene(S, r) {
        await consoleR(S, { x: 20, y: 20, w: 556, lignes: CONS_CHI }, r.repondu && r.anim, Z_CHI, r.repondu ? ['z-p'] : []);
        await chi(S, { taille: 'p', pval: true, E: true });
      } },

    { titre: 'À toi de taper', source: 'S6 · partie 3',
      texte: 'À l\'examen, c\'est toi qui écris l\'appel. Les vecteurs <code>ni</code> et <code>pi</code> sont déjà dans la console.',
      lecon: '<p>La forme du test du khi-deux d\'adéquation :</p>' + APD.r(['chisq.test(x = <effectifs observés>, p = <probabilités théoriques>)'])
        + '<p>Écris <code>p</code> avec son nom, comme le notebook : <code>p = pi</code>.</p>',
      q: { p: 'Tape l\'appel R qui teste si le dé est équilibré.', saisie: {
        verifier: APD.codeR(['chisq.test(x = ni, p = pi)', 'chisq.test(ni, p = pi)', 'chisq.test(x = ni, p = rep(1/6, 6))', 'chisq.test(ni, p = rep(1/6, 6))'],
          'chisq.test, avec les effectifs observés ni, puis l\'argument nommé p = pi.'),
        aide: 'chisq.test(…)', essai: 'chisq.test(x = ni, p = pi)',
        ex: '<code>chisq.test(x = ni, p = pi)</code> : R répond X-squared = 1.4, df = 5, p-value = 0.9243.' } },
      async scene(S, r) {
        if (!r.repondu) { APD.taper(S, { x: 40, y: 40, w: 600, lignes: [CONS_CHI[0], CONS_CHI[1], '> '] }, false); return; }
        await APD.taper(S, { x: 40, y: 40, w: 600, lignes: CONS_CHI }, r.anim);
      } },

    { titre: 'Les conditions d\'utilisation', source: 'S6 · partie 3',
      texte: 'La loi χ² de E n\'est fiable que sous certaines conditions.',
      lecon: '<ul><li>l\'effectif total doit être <b>supérieur à 50</b> ;</li><li>les effectifs théoriques n p<sub>i</sub> doivent être <b>supérieurs à 5</b> ;</li>'
        + '<li>si nécessaire, on <b>regroupe des classes voisines</b> ;</li><li>le choix des classes influence le résultat du test.</li></ul>'
        + '<p>Pour choisir le nombre de classes, une règle possible est la <b>règle de Sturges</b> :</p>' + APD.f('k ≈ log<sub>2</sub>(n) + 1')
        + '<p>Le dé remplit les deux premières : n = 100 &gt; 50 et 16,67 &gt; 5.</p>',
      q: { p: 'Dans un autre exemple, une classe a un effectif théorique inférieur à 5. Que fait-on ?', colonne: true, o: [
        ['On la regroupe avec une classe voisine', true, 'C\'est la règle du cours : en fusionnant deux classes voisines, leurs effectifs théoriques s\'additionnent et peuvent repasser au-dessus de 5. Il y a alors une classe de moins, donc un degré de liberté de moins.'],
        ['On la supprime, avec ses observations', false, 'Supprimer des observations fausse le test : l\'effectif total ne vaut plus n. Le cours dit de regrouper des classes voisines.'],
        ['Rien : le khi-deux s\'applique quand même', false, 'Le cours demande des effectifs théoriques supérieurs à 5 ; sinon, on regroupe des classes voisines.']] },
      async scene(S, r) {
        const g = conditions(S, r.repondu);
        if (r.repondu && r.anim) await S.apparait(g, 400);
      } },

    { titre: 'La conclusion', source: 'S6 · partie 3',
      texte: 'Toutes les pièces sont là : H₀, E, sa loi, la p-valeur, les conditions.',
      lecon: '<p>Une conclusion de test se rédige en trois temps : la <b>décision</b>, le <b>risque</b>, et ce qu\'elle veut dire <b>dans le problème</b>. '
        + 'Et, comme au monde 3, <b>conserver H₀ ne la prouve pas</b> : on a seulement échoué à la contredire.</p><p>Pour le dé : ' + APD.verdict(false) + '</p>',
      q: { p: 'Quelle conclusion écrire ?', colonne: true, o: [
        ['Au risque 5 %, on ne rejette pas H₀ (p = 0,92) : rien n\'indique que le dé soit truqué', true, 'C\'est la bonne formulation : la décision, le risque et le sens concret, sans prétendre avoir démontré que le dé est équilibré.'],
        ['Le dé est équilibré : c\'est prouvé', false, 'Conserver H₀ ne la prouve pas : on a seulement échoué à la contredire, avec un risque de seconde espèce β que l\'on ne connaît pas.'],
        ['Le dé est truqué avec une probabilité de 92 %', false, 'La p-valeur n\'est pas la probabilité que le dé soit truqué : c\'est la probabilité, sous H₀, d\'un écart au moins aussi grand que celui observé.']] },
      async scene(S, r) {
        await chi(S, { pval: true, E: true, seuil: true, loi: true });
        if (!r.repondu) return;
        const g = S.dessine(APD.tampon(450, 108, 'H₀ CONSERVÉE', VERT));
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Deux pièges', source: 'S6 · partie 3',
      texte: 'Deux erreurs fréquentes avec ce test.',
      lecon: '<p><b>1. Des effectifs, jamais des pourcentages.</b> E dépend du nombre d\'observations : les mêmes proportions avec dix fois plus de lancers donnent un E dix fois plus grand.</p>'
        + APD.r(['chisq.test(x = 10 * ni, p = pi)'], ['X-squared = 14, df = 5, p-value = 0.01561'])
        + '<p><b>2. <code>pi</code> écrase π.</b> Dans le notebook, <code>pi</code> est le vecteur des probabilités : il remplace la constante π de R pour le reste de la session.</p>',
      q: { p: 'Avec 1 000 lancers et exactement les mêmes proportions (180, 150, 170, 200, 140, 160), que devient la conclusion au risque 5 % ?', colonne: true, o: [
        ['On rejette H₀ : E = 14 et p = 0,0156 &lt; 0,05', true, 'Les proportions n\'ont pas changé, mais sur 1 000 lancers, des écarts de même proportion sont bien moins plausibles sous le seul hasard. C\'est pourquoi on donne toujours les effectifs à chisq.test.'],
        ['La même : les proportions sont identiques', false, 'E travaille sur les effectifs : avec 10 fois plus de lancers, il est 10 fois plus grand (14 au lieu de 1,4), et la p-valeur tombe à 0,0156.'],
        ['On ne peut pas faire le test avec 1 000 lancers', false, 'Rien ne l\'interdit : les conditions (n &gt; 50, effectifs théoriques &gt; 5) sont encore mieux remplies. Simplement, E vaut 14 et l\'on rejette H₀.']] },
      async scene(S, r) {
        barres(S, { theo: true, ecarts: true, fois: 10 });
        if (!r.repondu) { S.dessine(t(700, 200, 'E = ?', att(26, ROUGE, 800))); return; }
        await pileAnimee(S, r.anim, { fois: 10 });
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu as mené ton premier test d\'adéquation, de la formule à R.'
        + H.cle('le <b>khi-deux d\'adéquation</b> compare des <b>effectifs observés</b> n<sub>i</sub> aux <b>effectifs théoriques</b> n p<sub>i</sub> : E = Σ (n<sub>i</sub> − n p<sub>i</sub>)² / (n p<sub>i</sub>), '
          + 'qui suit sous H₀ une loi <b>χ² à k − 1 ddl</b> (k − 1 − c si c paramètres sont estimés). On rejette H₀ si E dépasse <code>qchisq(1 - α, ddl)</code>, '
          + 'ou si la p-valeur de <code>chisq.test(x = ni, p = pi)</code> est inférieure à α. Conditions : n &gt; 50, effectifs théoriques &gt; 5, sinon regrouper des classes voisines.'),
      scene(S) { barres(S, { theo: true, ecarts: true }); pile(S); S.dessine(APD.tampon(790, 335, 'H₀ CONSERVÉE', VERT)); } }
  ]
});

/* =====================================================================
   Niveau 2 · Kolmogorov–Smirnov — fonction de répartition F0 (pnorm), observations ordonnées, fonction de répartition
   empirique (escalier, marches de 1/n), ecdf, H0 : F = F0, statistique Dn = sup |F̂n − F0|, pas de classes,
   décision par la p-valeur, ks.test et sa sortie, loi entièrement spécifiée.
   S6, partie 4. set.seed(30) ; x <- rnorm(100) ; ks.test(x, "pnorm", mean = 0, sd = 1) : D = 0.090577,
   p-value = 0.3848. Écart maximal à x(41) = −0,4693 : F̂ = 0,41, F0 = 0,3194 (R 4.6.1).
   ===================================================================== */
const X100 = [-2.9344, -2.0336, -1.834, -1.8194, -1.7252, -1.7137, -1.6689, -1.6395, -1.5113, -1.4212, -1.4093, -1.3837, -1.2932, -1.2885, -1.2427, -1.0964, -1.066,
  -1.0233, -0.9956, -0.9194, -0.9155, -0.9121, -0.8664, -0.849, -0.7608, -0.7406, -0.7304, -0.7252, -0.6715, -0.6699, -0.6678, -0.6326, -0.6255, -0.6197, -0.5662, -0.5342,
  -0.5249, -0.5216, -0.5116, -0.48, -0.4693, -0.4289, -0.3477, -0.3176, -0.2905, -0.2218, -0.1972, -0.1583, -0.1522, -0.0852, -0.0593, -0.0422, -0.0256, -0.0196, 0.1002,
  0.1105, 0.1232, 0.1759, 0.2119, 0.216, 0.2204, 0.2319, 0.2613, 0.2685, 0.2696, 0.2745, 0.3483, 0.3544, 0.3872, 0.3992, 0.4006, 0.4505, 0.5016, 0.5315, 0.5644, 0.5727,
  0.6149, 0.7158, 0.7269, 0.7544, 0.7999, 0.8463, 0.8515, 0.8802, 0.9741, 1.1054, 1.1148, 1.134, 1.1696, 1.2735, 1.4906, 1.5721, 1.5766, 1.6578, 1.7697, 1.8245, 2.0109,
  2.1697, 2.2187, 2.5984]; // set.seed(30) ; sort(rnorm(100)), arrondi à 4 décimales
const RK = APD.repere({ x: 90, y: 46, w: 730, h: 260, de: -3.2, a: 3.2, ymax: 1, grad: [-3, -2, -1, 0, 1, 2, 3], titre: 'x' });
const Fn = x => X100.filter(v => v <= x).length / 100;
/* les trois écarts marqués : [clé, x, F̂n, F0] (F0 calculée par R : pnorm) */
const ECARTS = [['dmax', -0.4693, 0.41, 0.3194], ['d0', -0.0196, 0.54, 0.4922], ['d2', 1.5721, 0.91, 0.942]];
function escalier(nb = 100) {
  let d = `M${RK.X(-3.2).toFixed(1)} ${RK.Y(0).toFixed(1)}`;
  for (let i = 0; i < nb; i++) d += `H${RK.X(X100[i]).toFixed(1)}V${RK.Y((i + 1) / 100).toFixed(1)}`;
  return d + `H${(nb === 100 ? RK.X(3.2) : RK.X(X100[nb])).toFixed(1)}`;
}
function axeF() {
  return RK.svg + `<path d="M${RK.X(-3.2)} ${RK.base}V${RK.Y(1) - 14}" stroke="${GRIS}" stroke-width="2"/>`
    + [[0, '0'], [0.5, '0,5'], [1, '1']].map(([v, s]) => `<path d="M${RK.X(-3.2)} ${RK.Y(v)}h-7" stroke="${GRIS}" stroke-width="2"/>` + t(RK.X(-3.2) - 12, RK.Y(v) + 5, s, 'font-size="13" fill="#33415f" text-anchor="end"')).join('')
    + `<path d="M${RK.X(-3.2)} ${RK.Y(1)}H${RK.X(3.2)}" stroke="#c3cde0" stroke-width="1.5" stroke-dasharray="5 5"/>` + t(RK.X(-3.2) + 8, RK.Y(1) - 18, 'F(x)', `${att(14, GRIS, 800)} text-anchor="start"`);
}
async function ks(S, o = {}) {
  if (o.seul) return ecartsKS(S, o);
  let h = axeF();
  if (o.rug !== false) h += X100.map(v => `<path d="M${RK.X(v).toFixed(1)} ${RK.base}v-9" stroke="${VIOLET}" stroke-width="1.5" opacity=".75"/>`).join('');
  if (o.f0) h += RK.courbe(APD.loi.pnorm, { couleur: BLEU, ep: 3 }) + t(RK.X(2.15), RK.Y(0.86), 'F₀ = pnorm', att(15, BLEU, 800));
  const base = S.dessine(`<g>${h}</g>`);
  if (o.animRug) await S.apparait(base, 700);
  if (o.esc) {
    const p = S.dessine(`<path d="${escalier(o.animEsc ? 0 : 100)}" fill="none" stroke="${VIOLET}" stroke-width="2.5" stroke-linejoin="round"/>`);
    S.dessine(t(RK.X(-1.1), RK.Y(0.5), 'F̂₁₀₀', att(16, VIOLET, 800)));
    if (o.animEsc) await S.tween(1600, k => p.setAttribute('d', escalier(Math.round(k * 100))));
  }
  if (o.ecarts) ecartsKS(S, o);
}
function ecartsKS(S, o) {
  let e = '';
  ECARTS.forEach(([k, x, fn, f0]) => {
    const X = RK.X(x), on = o.allume === k, c = on ? ROUGE : '#b45309';
    e += `<g data-k="${k}"><circle class="cadre" cx="${X.toFixed(1)}" cy="${((RK.Y(fn) + RK.Y(f0)) / 2).toFixed(1)}" r="18" fill="${on ? '#ffd84d' : '#fff'}" fill-opacity="${on ? 0.6 : 0.001}" stroke="${on ? ROUGE : '#b45309'}" stroke-width="2" stroke-dasharray="${on ? 'none' : '4 3'}"/>`
      + `<path d="M${X.toFixed(1)} ${RK.Y(fn).toFixed(1)}V${RK.Y(f0).toFixed(1)}" stroke="${c}" stroke-width="${on ? 6 : 4}" stroke-linecap="round"/></g>`;
  });
  if (o.allume === 'dmax') { e += etiquette(RK.X(-2.9), RK.Y(0.62), RK.X(-0.4693) - 18, RK.Y(0.365), 'D = 0,0906', ROUGE); loupe(S); }
  return S.dessine(`<g>${e}</g>`);
}
/* la loupe : l'écart maximal agrandi (valeurs de R : F̂(−0,4693) = 0,41 ; pnorm(−0,4693) = 0,3194) */
function loupe(S) {
  const bx = 565, by = 128, bw = 300, bh = 160, x0 = -0.75, x1 = -0.2, f0 = 0.22, f1 = 0.5;
  const LX = v => bx + (v - x0) / (x1 - x0) * bw, LY = f => by + bh - (f - f0) / (f1 - f0) * bh;
  let d = `M${LX(x0).toFixed(1)} ${LY(Fn(x0)).toFixed(1)}`, c = '';
  X100.forEach((v, i) => { if (v > x0 && v <= x1) d += `H${LX(v).toFixed(1)}V${LY((i + 1) / 100).toFixed(1)}`; });
  d += `H${LX(x1).toFixed(1)}`;
  for (let k = 0; k <= 60; k++) { const v = x0 + (x1 - x0) * k / 60; c += `${k ? 'L' : 'M'}${LX(v).toFixed(1)} ${LY(APD.loi.pnorm(v)).toFixed(1)}`; }
  const gx = LX(-0.4693), ya = LY(0.41), yb = LY(0.3194);
  return S.dessine(`<g><path d="M${RK.X(x0)} ${RK.Y(f1)}H${RK.X(x1)}V${RK.Y(f0)}H${RK.X(x0)}Z" fill="none" stroke="${GRIS}" stroke-width="1.5" stroke-dasharray="4 3"/>`
    + `<path d="M${RK.X(x1)} ${RK.Y(f1)}L${bx} ${by}M${RK.X(x1)} ${RK.Y(f0)}L${bx} ${by + bh}" stroke="#c3cde0" stroke-width="1.5"/>`
    + `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="10" fill="#fff" stroke="${GRIS}" stroke-width="2"/>`
    + `<path d="${c}" fill="none" stroke="${BLEU}" stroke-width="3"/><path d="${d}" fill="none" stroke="${VIOLET}" stroke-width="3"/>`
    + `<path d="M${gx.toFixed(1)} ${ya.toFixed(1)}V${yb.toFixed(1)}" stroke="${ROUGE}" stroke-width="6" stroke-linecap="round"/>`
    + t(bx + 10, by + 20, 'loupe', `${att(13, GRIS, 800)} text-anchor="start"`)
    + t(gx - 10, ya - 8, 'F̂₁₀₀ = 0,41', `${att(14, VIOLET, 800)} text-anchor="end"`)
    + t(gx + 10, yb + 20, 'F₀ = 0,32', `${att(14, BLEU, 800)} text-anchor="start"`)
    + t(gx + 12, (ya + yb) / 2 + 5, 'D = 0,0906', `${att(15, ROUGE, 800)} text-anchor="start"`) + '</g>');
}
/* le balayage : un curseur parcourt l'axe et montre l'écart, le plus grand reste allumé */
async function balayage(S) {
  const curseur = S.dessine(`<path d="M0 ${RK.Y(1) - 6}V${RK.base}" stroke="${GRIS}" stroke-width="1.5" stroke-dasharray="4 4"/>`);
  const seg = S.dessine(`<path d="M0 0" stroke="${ROUGE}" stroke-width="5" stroke-linecap="round"/>`);
  await S.tween(2200, k => {
    const x = -3.2 + 6.4 * k, X = RK.X(x).toFixed(1);
    curseur.setAttribute('d', `M${X} ${RK.Y(1) - 6}V${RK.base}`);
    seg.setAttribute('d', `M${X} ${RK.Y(Fn(x)).toFixed(1)}V${RK.Y(APD.loi.pnorm(x)).toFixed(1)}`);
  });
  curseur.remove(); seg.remove();
}
const CONS_KS = ['> set.seed(30)', '> x <- rnorm(100, mean = 0, sd = 1)', '> ks.test(x, "pnorm", mean = 0, sd = 1)', '',
  '    Asymptotic one-sample Kolmogorov-Smirnov test', '', 'data:  x', 'D = 0.090577, p-value = 0.3848', 'alternative hypothesis: two-sided'];
const Z_KS = [[7, 0, 12, 'z-d'], [7, 14, 30, 'z-p'], [8, 24, 33, 'z-alt']];

function dossier2(r) {
  let d = H.champ('Échantillon', 'n = 100 valeurs') + H.champ('En R', 'set.seed(30) ; rnorm(100)');
  if (vu(r, 2)) d += H.champ('Marche de F̂<sub>n</sub>', '1/n = 0,01', neuf(r, 2));
  let te = '';
  if (vu(r, 1)) te += H.champ('Loi testée F₀', '𝒩(0, 1) : pnorm', neuf(r, 1));
  if (vu(r, 4)) te += H.champ('H₀', 'F = F₀', neuf(r, 4)) + H.champ('H₁', 'F ≠ F₀', neuf(r, 4));
  if (vu(r, 5)) te += H.champ('Statistique', 'D = 0,0906 (vers x = −0,47)', neuf(r, 5));
  if (vu(r, 8)) te += H.champ('p-valeur', '0,3848', neuf(r, 8));
  if (vu(r, 10)) te += H.champ('Décision (α = 5 %)', 'adéquation non rejetée', neuf(r, 10));
  return H.env('data', 'Les données', 'ce qu\'on observe', d)
    + (te ? H.env('paquet', 'Le test', 'Kolmogorov–Smirnov', te) : '')
    + (r.i < 1 ? H.vide('La loi testée et le test s\'ajouteront ici.') : '');
}

JEU.niveau('m4-n2', {
  panneauTitre: 'Le dossier',
  description: 'Cent valeurs sur un axe, la fonction de répartition théorique (courbe) et la fonction de répartition empirique (escalier), et leur écart maximal',
  astuce: 'Courbe bleue : F₀, la loi testée. Escalier violet : les données. Lis « Le cours » avant de répondre. Flèches ← → pour avancer ou reculer.',
  panneau: dossier2,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le notebook tire <b>100 valeurs</b> au hasard dans une loi normale 𝒩(0, 1), avec <code>set.seed(30)</code>. Chaque trait violet, sur l'axe, est une valeur.
        <p>Ces 100 valeurs sont-elles compatibles avec la loi 𝒩(0, 1) ? Le khi-deux obligerait à les ranger dans des classes, et tu as vu que le résultat dépendrait du découpage.</p>
        <p>Ta mission : un test <b>sans classes</b>, le test de <b>Kolmogorov–Smirnov</b>, qui compare deux <b>fonctions de répartition</b>. En R : <code>ks.test</code>.</p>`,
      scene: (S, r) => ks(S, { animRug: r.anim }) },

    { titre: 'La fonction de répartition', source: 'S6 · partie 4',
      texte: 'Le test repose sur un objet que tu as croisé au cours 1 avec <code>pnorm</code>.',
      lecon: H.def('Fonction de répartition F(x) :', 'la probabilité que la variable soit inférieure ou égale à x : F(x) = P(X ≤ x). Elle monte de 0 à 1.')
        + '<p>Pour la loi testée, on la note <b>F<sub>0</sub></b>. Pour la loi 𝒩(0, 1), F<sub>0</sub> est la fonction <code>pnorm</code> de R : c\'est la courbe bleue.</p>',
      q: { p: 'Que vaut F<sub>0</sub>(0) pour la loi 𝒩(0, 1) ?', saisie: {
        verifier: APD.nombre(0.5, 0.001, 'La loi 𝒩(0, 1) est symétrique autour de 0 : quelle part de la probabilité est à gauche de 0 ?'), aide: 'un nombre, par exemple 0,25', essai: '0,5',
        ex: '<code>pnorm(0)</code> vaut 0,5 : la moitié des valeurs d\'une loi 𝒩(0, 1) sont inférieures ou égales à 0.' } },
      scene(S, r) {
        ks(S, { f0: true });
        if (r.repondu) S.dessine(etiquette(RK.X(-2.6), RK.Y(0.72), RK.X(0), RK.Y(0.5), 'F₀(0) = 0,5', BLEU));
      } },

    { titre: 'La fonction de répartition empirique', source: 'S6 · partie 4',
      texte: 'Côté données, on construit la même chose, mais avec l\'échantillon.',
      lecon: '<p>On range les observations par ordre croissant :</p>' + APD.f('x<sub>(1)</sub> ≤ x<sub>(2)</sub> ≤ … ≤ x<sub>(n)</sub>')
        + H.def('Fonction de répartition empirique F̂<sub>n</sub>(x) :', 'la <b>proportion d\'observations</b> inférieures ou égales à x.')
        + '<p>C\'est une fonction <b>en escalier</b> : elle vaut 0 à gauche de x<sub>(1)</sub>, puis monte d\'une marche à chaque observation, jusqu\'à 1 après x<sub>(n)</sub>.</p>',
      q: { p: 'Avec n = 100 observations, quelle est la hauteur d\'une marche ?', saisie: {
        verifier: APD.nombre(0.01, 0, 'À chaque observation franchie, la proportion gagne une observation sur n.'), aide: 'un nombre', essai: '0,01',
        ex: '1/100 = 0,01 : à chaque observation franchie, la proportion d\'observations ≤ x gagne 1 sur 100. Après les 100 marches, l\'escalier atteint 1.' } },
      scene: (S, r) => ks(S, { f0: true, esc: r.repondu, animEsc: r.repondu && r.anim }) },

    { titre: 'Les deux fonctions en R', source: 'S6 · partie 4',
      texte: 'R trace l\'escalier et la courbe en deux lignes.',
      lecon: APD.r(['plot(ecdf(x))', 'curve(pnorm(x), add = TRUE)'])
        + '<ul><li><code>ecdf(x)</code> (empirical cumulative distribution function) : la fonction de répartition <b>empirique</b> de x, l\'escalier ; <code>plot</code> la dessine.</li>'
        + '<li><code>curve(pnorm(x), add = TRUE)</code> : ajoute la courbe de F<sub>0</sub> sur le même dessin.</li></ul>',
      q: { p: 'Dans ce code, quelle ligne dessine l\'escalier ?', o: [
        ['plot(ecdf(x))', true, '<code>ecdf(x)</code> calcule la fonction de répartition empirique des 100 valeurs, et <code>plot</code> la dessine : l\'escalier violet.'],
        ['curve(pnorm(x), add = TRUE)', false, 'Cette ligne ajoute la courbe lisse de F₀ = pnorm, la loi 𝒩(0, 1) : c\'est la courbe bleue, pas l\'escalier.'],
        ['Aucune : R ne trace pas d\'escalier', false, '<code>ecdf</code> existe justement pour cela : <code>plot(ecdf(x))</code> trace l\'escalier de la fonction de répartition empirique.']] },
      scene: S => ks(S, { f0: true, esc: true }) },

    { titre: 'Les hypothèses', source: 'S6 · partie 4',
      texte: 'Le test s\'applique ici au <b>cas continu</b>.',
      lecon: APD.f('H<sub>0</sub> : F(x | H<sub>0</sub>) = F<sub>0</sub>(x)') + APD.f('H<sub>1</sub> : F(x) ≠ F<sub>0</sub>(x)')
        + '<p>F est la vraie fonction de répartition des données, inconnue. Si H₀ est vraie, l\'escalier doit rester <b>proche</b> de la courbe F₀.</p>',
      q: { p: 'Dans l\'exemple, que dit H₀ ?', colonne: true, o: [
        ['Les données suivent la loi 𝒩(0, 1) : leur fonction de répartition est pnorm', true, 'H₀ fixe toute la loi : normale, de moyenne 0 et d\'écart-type 1. F₀ est alors pnorm.'],
        ['L\'escalier et la courbe sont exactement confondus', false, 'Même sous H₀, un escalier de 100 marches ne colle jamais parfaitement à une courbe lisse. H₀ porte sur la vraie loi F des données, pas sur l\'escalier.'],
        ['Les données ne suivent pas la loi 𝒩(0, 1)', false, 'C\'est H₁. H₀ est l\'hypothèse de référence : les données suivent la loi testée.']] },
      scene: S => ks(S, { f0: true, esc: true }) },

    { titre: 'La statistique Dₙ', source: 'S6 · partie 4',
      texte: 'Il faut un nombre qui mesure l\'écart entre l\'escalier et la courbe.',
      lecon: '<p>La statistique est l\'<b>écart maximal</b> entre les deux fonctions :</p>' + APD.f('D<sub>n</sub> = sup<sub>x</sub> | F̂<sub>n</sub>(x) − F<sub>0</sub>(x) |')
        + '<p>« sup » se lit « la plus grande valeur atteinte » quand x parcourt tout l\'axe. Sur la scène : le plus grand <b>écart vertical</b> entre l\'escalier et la courbe, que l\'escalier soit au-dessus ou en dessous.</p>',
      q: { p: 'Trois écarts sont marqués en orange. Lequel est D<sub>100</sub> ? (tu peux cliquer dessus)', o: [
        ['Celui vers x = −0,47', true, 'C\'est le plus grand : à x = −0,47, l\'escalier vaut 0,41 (41 observations sur 100) et la courbe 0,32. Cet écart de 0,0906 est le maximum : D<sub>100</sub> = 0,0906.', 'dmax'],
        ['Celui vers x = 0', false, 'Il vaut environ 0,05 (0,54 contre 0,49) : c\'est un écart, pas le plus grand. D<sub>n</sub> est le maximum de tous les écarts.', 'd0'],
        ['Celui vers x = 1,57', false, 'Ici l\'escalier passe sous la courbe, d\'environ 0,03 (0,91 contre 0,94). La valeur absolue compte les deux sens, mais cet écart reste plus petit que celui de x = −0,47.', 'd2']] },
      async scene(S, r) {
        if (!r.repondu) return ks(S, { f0: true, esc: true, ecarts: true });
        if (!r.anim) return ks(S, { f0: true, esc: true, ecarts: true, allume: 'dmax' });
        await ks(S, { f0: true, esc: true });
        await balayage(S);
        ks(S, { seul: true, ecarts: true, allume: 'dmax' });
      } },

    { titre: 'Pas de classes', source: 'S6 · partie 4',
      texte: 'C\'est ce qui distingue ce test du khi-deux.',
      lecon: '<p>Contrairement au khi-deux, il n\'est <b>pas nécessaire de regrouper</b> les observations en classes : on compare directement F̂<sub>n</sub> à F<sub>0</sub>. Le résultat ne dépend donc d\'aucun découpage.</p>'
        + H.table(['', 'khi-deux', 'Kolmogorov–Smirnov'], [['compare', 'des effectifs par classe', 'des fonctions de répartition'], ['classes', 'oui : le résultat en dépend', 'non'], ['données', 'discrètes ou regroupées', 'continues']]),
      q: { p: 'Pour les 100 valeurs continues, quel avantage a Kolmogorov–Smirnov sur le khi-deux ?', colonne: true, o: [
        ['Son résultat ne dépend d\'aucun choix de classes', true, 'Il utilise chaque valeur telle quelle, à sa place dans l\'escalier. Le khi-deux, lui, dépend du découpage (niveau 1, histogrammes à 4, 8 et 20 classes).'],
        ['Il n\'a pas besoin d\'hypothèse H₀', false, 'Il en a une : F = F₀. Tout test oppose H₀ et H₁.'],
        ['Il rejette H₀ plus souvent', false, 'Le cours ne dit rien de tel. Son avantage est de se passer des classes, donc de ne pas dépendre d\'un découpage.']] },
      scene: S => ks(S, { f0: true, esc: true }) },

    { titre: 'Grand écart, petite p-valeur', source: 'S6 · partie 4',
      texte: 'Comment décider à partir de D<sub>n</sub> ?',
      lecon: '<p>D<sub>n</sub> vaut 0 si l\'escalier colle à la courbe, et grandit avec le désaccord : on rejette H₀ pour les <b>grandes</b> valeurs de D<sub>n</sub>. '
        + 'R connaît la loi de D<sub>n</sub> sous H₀ et en déduit la <b>p-valeur</b> : la probabilité, si H₀ est vraie, d\'obtenir un écart maximal au moins aussi grand que celui observé.</p>'
        + APD.f('p-valeur &lt; α ⟹ on rejette H<sub>0</sub>'),
      q: { p: 'Si H₀ est fausse, à quoi faut-il s\'attendre ?', colonne: true, o: [
        ['Un grand écart D<sub>n</sub>, donc une petite p-valeur', true, 'Si les données ne suivent pas F₀, l\'escalier s\'éloigne de la courbe quelque part : D<sub>n</sub> grandit et la p-valeur diminue.'],
        ['Un D<sub>n</sub> proche de 0', false, 'D<sub>n</sub> proche de 0 veut dire que l\'escalier colle à F₀ : c\'est ce qu\'on attend quand H₀ est vraie.'],
        ['Une p-valeur proche de 1', false, 'Une p-valeur proche de 1 signale un écart tout à fait ordinaire sous H₀ : elle ne plaide pas contre H₀.']] },
      scene: S => ks(S, { f0: true, esc: true, ecarts: true, allume: 'dmax' }) },

    { titre: 'Le test avec ks.test', source: 'S6 · partie 4',
      texte: 'Voici l\'appel du notebook et sa sortie.',
      lecon: APD.r(['set.seed(30)', 'x <- rnorm(100, mean = 0, sd = 1)', 'ks.test(x, "pnorm", mean = 0, sd = 1)'],
        ['\tAsymptotic one-sample Kolmogorov-Smirnov test', '', 'data:  x', 'D = 0.090577, p-value = 0.3848', 'alternative hypothesis: two-sided'])
        + '<ul><li><code>x</code> : les données ; <code>"pnorm"</code> : le <b>nom</b> de la fonction de répartition théorique, entre guillemets ; <code>mean = 0, sd = 1</code> : ses paramètres.</li>'
        + '<li><code>D</code> : la statistique D<sub>n</sub> ; <code>p-value</code> : la p-valeur ; <code>two-sided</code> : H₁ est F ≠ F₀.</li></ul>',
      q: { p: 'Que vaut la statistique du test, et que mesure-t-elle ? (tu peux cliquer dans la console)', colonne: true, o: [
        ['D = 0.090577 : l\'écart maximal entre l\'escalier et la courbe', true, 'C\'est l\'écart vu sur la scène, vers x = −0,47 : 0,41 − 0,32 ≈ 0,09.', 'z-d'],
        ['p-value = 0.3848 : c\'est l\'écart maximal', false, '0,3848 est la p-valeur, pas l\'écart. L\'écart maximal se lit après « D = ».', 'z-p'],
        ['two-sided : l\'écart des deux côtés', false, '« two-sided » rappelle seulement que H₁ est F ≠ F₀. La statistique est D = 0.090577.', 'z-alt']] },
      scene: (S, r) => consoleR(S, { x: 60, y: 40, w: 640, lignes: CONS_KS }, r.repondu && r.anim, Z_KS, r.repondu ? ['z-d'] : []) },

    { titre: 'À toi de taper', source: 'S6 · partie 4',
      texte: 'À toi d\'écrire l\'appel. Le vecteur <code>x</code> est déjà dans la console.',
      lecon: '<p>La forme de l\'appel :</p>' + APD.r(['ks.test(<données>, "<fonction de répartition>", <ses paramètres>)'])
        + '<p>La loi testée doit être <b>entièrement spécifiée</b> : ici, moyenne 0 et écart-type 1.</p>',
      q: { p: 'Tape l\'appel R qui teste si x suit la loi 𝒩(0, 1).', saisie: {
        verifier: APD.codeR(['ks.test(x, "pnorm", mean = 0, sd = 1)', 'ks.test(x, "pnorm", 0, 1)', 'ks.test(x, pnorm, mean = 0, sd = 1)'],
          'ks.test(x, "pnorm", …), puis la moyenne et l\'écart-type : mean = 0, sd = 1.'),
        aide: 'ks.test(…)', essai: 'ks.test(x, "pnorm", mean = 0, sd = 1)',
        ex: '<code>ks.test(x, "pnorm", mean = 0, sd = 1)</code> : R répond D = 0.090577, p-value = 0.3848.' } },
      async scene(S, r) {
        if (!r.repondu) { APD.taper(S, { x: 60, y: 40, w: 640, lignes: [CONS_KS[0], CONS_KS[1], '> '] }, false); return; }
        await APD.taper(S, { x: 60, y: 40, w: 640, lignes: CONS_KS }, r.anim);
      } },

    { titre: 'La conclusion', source: 'S6 · partie 4',
      texte: 'La p-valeur vaut 0,3848.',
      lecon: '<p>Même raisonnement qu\'au niveau 1 : on compare la p-valeur à α, puis on rédige, sans oublier que <b>conserver H₀ ne la prouve pas</b>.</p>',
      q: { p: 'Au risque 5 %, quelle conclusion ?', colonne: true, o: [
        ['0,3848 &gt; 0,05 : on ne rejette pas l\'adéquation des données à la loi 𝒩(0, 1)', true, 'L\'écart maximal de 0,09 est ordinaire sous H₀ : rien ne permet de dire que les données ne suivent pas 𝒩(0, 1). Ce n\'est pas une preuve qu\'elles la suivent.'],
        ['0,3848 &gt; 0,05 : les données suivent la loi 𝒩(0, 1), c\'est démontré', false, 'La décision est la bonne, pas la phrase : conserver H₀ ne la démontre pas, on a seulement échoué à la contredire.'],
        ['D = 0,0906 &gt; 0,05 : on rejette H₀', false, 'D est la statistique, pas une p-valeur : on ne la compare pas à α. La p-valeur, 0,3848, est supérieure à 0,05 : on ne rejette pas H₀.']] },
      async scene(S, r) {
        await ks(S, { f0: true, esc: true, ecarts: true, allume: 'dmax' });
        if (!r.repondu) return;
        const g = S.dessine(APD.tampon(640, 250, 'H₀ CONSERVÉE', VERT));
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Le piège : une loi entièrement spécifiée', source: 'S6 · partie 4',
      texte: 'Dernier point, propre à ce test.',
      lecon: '<p>Pour Kolmogorov–Smirnov, H₀ doit donner <b>toute</b> la loi : ici, la moyenne 0 et l\'écart-type 1 sont <b>donnés</b> par l\'énoncé, pas estimés sur les données. '
        + 'C\'est pour cela que l\'appel les écrit en toutes lettres : <code>mean = 0, sd = 1</code>.</p>',
      q: { p: 'D\'après le cours, que faut-il pour appliquer ks.test ?', colonne: true, o: [
        ['Une loi entièrement spécifiée dans H₀, paramètres compris', true, 'H₀ : F = F₀, avec F₀ connue en entier. Ici, 𝒩(0, 1) : la loi normale, la moyenne 0 et l\'écart-type 1.'],
        ['Seulement le nom de la loi : les paramètres se déduisent des données', false, 'Le cours demande une loi entièrement spécifiée : les paramètres sont donnés dans H₀, pas tirés des données.'],
        ['Des données rangées en classes', false, 'Justement non : Kolmogorov–Smirnov se passe des classes. Il lui faut en revanche une loi F₀ entièrement spécifiée.']] },
      scene: S => ks(S, { f0: true, esc: true }) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais tester une loi continue sans découper les données.'
        + H.cle('le test de <b>Kolmogorov–Smirnov</b> compare la <b>fonction de répartition empirique</b> F̂<sub>n</sub> (l\'escalier, <code>ecdf</code>) à la fonction de répartition théorique F<sub>0</sub>, dans le cas continu et <b>sans classes</b>. '
          + 'Statistique : D<sub>n</sub> = sup | F̂<sub>n</sub> − F<sub>0</sub> |, l\'écart maximal ; on rejette H₀ quand D<sub>n</sub> est grand, c\'est-à-dire quand la p-valeur est inférieure à α. '
          + 'En R : <code>ks.test(x, "pnorm", mean = 0, sd = 1)</code>, avec une loi entièrement spécifiée.'),
      scene: S => ks(S, { f0: true, esc: true, ecarts: true, allume: 'dmax' }) }
  ]
});

/* =====================================================================
   Niveau 3 · Shapiro–Wilk — test spécifique à la loi normale, H0 / H1, bonne puissance pour les petits
   échantillons (n > 30), le meilleur des trois pour la normalité, shapiro.test et sa sortie (W, p-value),
   règle au niveau 5 %, ne pas rejeter n'est pas démontrer, synthèse des trois tests.
   S6, parties 5 et 6. set.seed(30) : x_normal <- rnorm(40) : W = 0.98887, p-value = 0.958 ;
   set.seed(30) : x_exp <- rexp(40) : W = 0.89165, p-value = 0.001102 (R 4.6.1, identique au notebook).
   Le notebook ne détaille pas le calcul de W : on décide avec la p-valeur.
   ===================================================================== */
const XN = [-2.934, -1.834, -1.819, -1.725, -1.511, -1.421, -1.409, -1.289, -1.243, -1.096, -1.023, -0.912, -0.761, -0.67, -0.668, -0.534, -0.525, -0.522, -0.348, -0.158,
  -0.059, -0.042, -0.02, 0.111, 0.216, 0.22, 0.232, 0.269, 0.275, 0.531, 0.615, 0.727, 0.754, 0.8, 0.88, 1.273, 1.491, 1.77, 1.825, 2.17]; // set.seed(30) ; sort(rnorm(40))
const XE = [0.029, 0.055, 0.088, 0.095, 0.132, 0.155, 0.155, 0.183, 0.216, 0.219, 0.461, 0.533, 0.661, 0.699, 0.702, 0.792, 0.792, 0.799, 0.819, 0.832, 0.855, 0.871,
  0.88, 0.883, 0.901, 0.902, 1.013, 1.123, 1.282, 1.334, 1.346, 1.515, 1.567, 1.725, 2.125, 2.322, 2.349, 2.66, 2.839, 2.874]; // set.seed(30) ; sort(rexp(40))
const ECH = {
  n: { xs: XN, de: -3, a: 2.5, pas: 0.5, grad: [-3, -2, -1, 0, 1, 2], nom: 'x_normal', loi: 'tiré de rnorm(40)', w: 'W = 0.98887', p: 'p-value = 0.958' },
  e: { xs: XE, de: 0, a: 3, pas: 0.25, grad: [0, 1, 2, 3], nom: 'x_exp', loi: 'tiré de rexp(40)', w: 'W = 0.89165', p: 'p-value = 0.001102' }
};
/* un échantillon en points empilés par intervalle (pour voir sa forme) */
function points(S, cle, b, o = {}) {
  const e = ECH[cle], X = v => b.x + (v - e.de) / (e.a - e.de) * b.w, piles = {};
  let h = `<path d="M${b.x - 8} ${b.y}H${b.x + b.w + 8}" stroke="${GRIS}" stroke-width="2"/>`
    + e.grad.map(g => `<path d="M${X(g)} ${b.y}v6" stroke="${GRIS}" stroke-width="2"/>` + t(X(g), b.y + 22, String(g).replace('.', ',').replace('-', '−'), 'font-size="13" fill="#33415f"')).join('');
  e.xs.forEach(v => {
    const c = Math.min(Math.floor((v - e.de) / e.pas), Math.round((e.a - e.de) / e.pas) - 1), n = piles[c] = (piles[c] || 0) + 1;
    h += `<circle cx="${(X(e.de + (c + 0.5) * e.pas)).toFixed(1)}" cy="${b.y - 9 - (n - 1) * (b.r ? b.r * 2.3 : 13)}" r="${b.r || 5.5}" fill="${b.couleur || LILAS}" stroke="${VIOLET}" stroke-width="1.2"/>`;
  });
  h += t(b.x + b.w / 2, b.titreY ?? b.y - 150, `${e.nom}`, `${att(17, VIOLET, 800)} ${D.MONO}`) + t(b.x + b.w / 2, (b.titreY ?? b.y - 150) + 20, `n = 40, ${e.loi}`, att(13, GRIS));
  if (o.res) h += t(b.x + b.w / 2, b.y + 48, `${e.w} · ${e.p}`, `font-size="14" font-weight="700" fill="${ENCRE}" ${D.MONO}`);
  return S.dessine(`<g>${h}</g>`);
}
/* la jauge des p-valeurs : zone de rejet (p < 0,05) et zone de non-rejet ; o.label : texte de la p-valeur */
function jauge(S, p, o = {}) {
  const x0 = 90, x1 = 830, y = o.y ?? 330, X = v => x0 + v * (x1 - x0);
  let h = t(450, y - 82, o.titre || '', att(15, ENCRE, 800))
    + `<g data-k="zr"><rect class="cadre" x="${X(0)}" y="${y - 36}" width="${(X(0.05) - X(0)).toFixed(1)}" height="36" fill="${ROUGE}" fill-opacity=".8" stroke="none"/></g>`
    + `<g data-k="zc"><rect class="cadre" x="${X(0.05).toFixed(1)}" y="${y - 36}" width="${(X(1) - X(0.05)).toFixed(1)}" height="36" fill="${VERT}" fill-opacity=".16" stroke="none"/>${t((X(0.05) + X(1)) / 2, y - 13, 'p ≥ 0,05 : on ne rejette pas H₀', att(14, VERT, 800))}</g>`
    + t(X(0), y + 46, '↑ p &lt; 0,05 : rejet de H₀', `${att(13, ROUGE, 800)} text-anchor="start"`)
    + [[0, '0'], [0.05, '0,05'], [0.5, '0,5'], [1, '1']].map(([v, s]) => `<path d="M${X(v)} ${y}v6" stroke="${GRIS}" stroke-width="2"/>` + t(X(v) + (v === 0.05 ? 10 : 0), y + 22, s, 'font-size="13" fill="#33415f"')).join('');
  if (p != null) h += `<g transform="translate(${X(p).toFixed(1)} ${y - 38})"><path d="M0 0l-9 -16h18z" fill="${ENCRE}"/></g>` + t(Math.min(Math.max(X(p), 140), 780), y - 62, o.label, att(15, ENCRE, 800));
  return S.dessine(`<g>${h}</g>`);
}
const CONS_SWN = ['> set.seed(30)', '> x_normal <- rnorm(40)', '> shapiro.test(x_normal)', '', '    Shapiro-Wilk normality test', '', 'data:  x_normal', 'W = 0.98887, p-value = 0.958'];
const CONS_SWE = ['> set.seed(30)', '> x_exp <- rexp(40)', '> shapiro.test(x_exp)', '', '    Shapiro-Wilk normality test', '', 'data:  x_exp', 'W = 0.89165, p-value = 0.001102'];
const Z_SW = [[7, 0, 11, 'z-w'], [7, 13, 28, 'z-p'], [6, 0, 15, 'z-data']];

function dossier3(r) {
  let n = H.champ('Échantillon', 'n = 40, rnorm(40)');
  if (vu(r, 3)) n += H.champ('Sortie', 'W = 0,98887 ; p = 0,958', neuf(r, 3));
  if (vu(r, 4)) n += H.champ('Décision (α = 5 %)', 'normalité non rejetée', neuf(r, 4));
  let e = H.champ('Échantillon', 'n = 40, rexp(40)');
  if (vu(r, 5)) e += H.champ('Sortie', 'W = 0,89165 ; p = 0,0011', neuf(r, 5));
  if (vu(r, 6)) e += H.champ('Décision (α = 5 %)', 'normalité rejetée', neuf(r, 6));
  const te = vu(r, 1) ? H.champ('H₀', 'X suit une loi normale', neuf(r, 1)) + H.champ('H₁', 'X ne suit pas une loi normale', neuf(r, 1)) : '';
  return (te ? H.env('paquet', 'Le test', 'Shapiro–Wilk', te) : H.vide('Les hypothèses s\'ajouteront ici.'))
    + H.env('data', 'x_normal', 'set.seed(30)', n) + H.env('trame', 'x_exp', 'set.seed(30)', e);
}

JEU.niveau('m4-n3', {
  panneauTitre: 'Le dossier',
  description: 'Deux échantillons de 40 valeurs en points empilés, la console R et une jauge de p-valeur avec la zone de rejet',
  astuce: 'Chaque point est une valeur, empilée dans son intervalle. Lis « Le cours » avant de répondre. Flèches ← → pour avancer ou reculer.',
  panneau: dossier3,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Les tests du cours 5 (sur des moyennes et des variances) supposent des données <b>gaussiennes</b>, c'est-à-dire de loi normale. Avant de les appliquer, il faut vérifier que la loi normale est plausible.
        <p>Le notebook fabrique deux échantillons de <b>40 valeurs</b>, avec la même graine 30 : <code>x_normal</code>, tiré d'une loi normale, et <code>x_exp</code>, tiré d'une loi exponentielle. Chaque point est une valeur.</p>
        <p>Ta mission : décider, pour chacun, si la normalité est plausible, avec le test de <b>Shapiro–Wilk</b> (<code>shapiro.test</code>).</p>`,
      async scene(S, r) {
        const a = points(S, 'n', { x: 60, y: 300, w: 360, titreY: 70 }), b = points(S, 'e', { x: 490, y: 300, w: 360, titreY: 70 });
        if (r.anim) { await S.apparait(a, 500); await S.apparait(b, 500); }
      } },

    { titre: 'Un test pour la loi normale', source: 'S6 · partie 5',
      texte: 'Les deux premiers tests du monde marchent pour n\'importe quelle loi. Le troisième est fait pour une seule.',
      lecon: H.def('Test de Shapiro–Wilk :', 'un test d\'adéquation <b>spécifique à la loi normale</b>.')
        + APD.f('H<sub>0</sub> : X suit une loi normale') + APD.f('H<sub>1</sub> : X ne suit pas une loi normale')
        + '<p>H₀ ne fixe ni la moyenne ni l\'écart-type : seulement la loi normale.</p>',
      q: { p: 'Que signifie « rejeter H₀ » dans ce test ?', colonne: true, o: [
        ['Les données ne sont pas compatibles avec une loi normale', true, 'Rejeter H₀, c\'est choisir H₁ : X ne suit pas une loi normale. Les tests gaussiens du cours 5 ne seraient alors pas justifiés.'],
        ['Les données suivent une loi normale', false, 'C\'est ce que dit H₀. Rejeter H₀, c\'est l\'inverse : choisir H₁, « X ne suit pas une loi normale ».'],
        ['La moyenne des données n\'est pas 0', false, 'H₀ ne parle pas de moyenne : seulement de la loi normale, quelle que soit sa moyenne.']] },
      scene(S) { points(S, 'n', { x: 60, y: 300, w: 360, titreY: 70 }); points(S, 'e', { x: 490, y: 300, w: 360, titreY: 70 }); } },

    { titre: 'Pourquoi Shapiro–Wilk ?', source: 'S6 · parties 5-6',
      texte: 'Le cours le préfère aux deux autres pour la normalité.',
      lecon: '<p>Une caractéristique du test de Shapiro–Wilk est sa <b>bonne puissance pour les petits échantillons</b> (puissance : la probabilité de détecter H₁ quand elle est vraie, monde 3). '
        + 'Il peut généralement s\'appliquer dès que l\'effectif de l\'échantillon <b>dépasse 30</b>.</p>'
        + '<p>Pour tester une hypothèse de normalité, le cours le juge <b>le meilleur des trois</b> : c\'est le seul utilisé dans les cas pratiques de la suite.</p>',
      q: { p: 'Pourquoi le cours choisit-il Shapiro–Wilk pour vérifier la normalité ?', colonne: true, o: [
        ['Il est fait pour la loi normale et reste puissant sur de petits échantillons', true, 'C\'est sa qualité : il détecte bien une loi non normale même avec peu de données (dès n &gt; 30 en général). Ici, n = 40.'],
        ['C\'est le seul des trois tests qui donne une p-valeur', false, 'Les trois tests donnent une p-valeur (chisq.test, ks.test, shapiro.test). Sa qualité est sa bonne puissance sur de petits échantillons.'],
        ['Il prouve que les données sont normales', false, 'Aucun test ne prouve H₀. Shapiro–Wilk est choisi pour sa bonne puissance, pas pour une preuve.']] },
      scene(S) {
        cartes(S, { hl: 'c-sw', r: true });
      } },

    { titre: 'La sortie de shapiro.test', source: 'S6 · partie 5',
      texte: 'Premier échantillon, celui qui vient d\'une loi normale.',
      lecon: APD.r(['set.seed(30)', 'x_normal <- rnorm(40)', 'shapiro.test(x_normal)'], ['\tShapiro-Wilk normality test', '', 'data:  x_normal', 'W = 0.98887, p-value = 0.958'])
        + '<p>Un seul argument : le vecteur des données. R affiche la statistique du test, <b>W</b>, et la <b>p-valeur</b>. Le cours ne détaille pas le calcul de W : pour décider, on lit la p-valeur.</p>',
      q: { p: 'Dans cette sortie, quelle valeur compare-t-on à α ? (tu peux cliquer dans la console)', o: [
        ['p-value = 0.958', true, 'La décision se prend avec la p-valeur : 0,958, à comparer à α = 0,05.', 'z-p'],
        ['W = 0.98887', false, 'W est la statistique du test ; le cours ne donne pas sa loi, on ne la compare donc pas à α. On lit la p-valeur.', 'z-w'],
        ['data: x_normal', false, 'Cette ligne dit seulement sur quelles données le test a porté. La valeur à comparer à α est la p-valeur.', 'z-data']] },
      scene: (S, r) => consoleR(S, { x: 60, y: 40, w: 560, lignes: CONS_SWN }, r.repondu && r.anim, Z_SW, r.repondu ? ['z-p'] : []) },

    { titre: 'La règle au niveau 5 %', source: 'S6 · partie 5',
      texte: 'Le cours donne la règle de lecture.',
      lecon: '<p>Au niveau α = 5 % :</p><ul><li>si la p-valeur est <b>inférieure à 0,05</b>, on rejette H₀ ;</li><li>sinon, on <b>ne rejette pas</b> l\'hypothèse de normalité.</li></ul>',
      q: { p: 'Pour x_normal (p = 0,958), quelle décision ? (tu peux cliquer sur la jauge)', colonne: true, o: [
        ['On ne rejette pas l\'hypothèse de normalité', true, '0,958 &gt; 0,05 : la p-valeur tombe dans la zone verte. Rien ne contredit la loi normale.', 'zc'],
        ['On rejette l\'hypothèse de normalité', false, 'Il faudrait une p-valeur inférieure à 0,05, dans la petite zone rouge à gauche. 0,958 en est très loin.', 'zr'],
        ['On ne peut pas décider : W est trop proche de 1', false, 'On ne décide pas avec W mais avec la p-valeur : 0,958 &gt; 0,05, on ne rejette pas la normalité.']] },
      async scene(S, r) {
        points(S, 'n', { x: 270, y: 200, w: 360, titreY: 40, r: 4.5 });
        jauge(S, 0.958, { label: 'x_normal : p = 0,958' });
      } },

    { titre: 'À toi de taper', source: 'S6 · partie 5',
      texte: 'Deuxième échantillon : <code>x_exp</code> est déjà dans la console.',
      lecon: '<p>La forme de l\'appel :</p>' + APD.r(['shapiro.test(<données>)']),
      q: { p: 'Tape l\'appel R qui teste la normalité de x_exp.', saisie: {
        verifier: APD.codeR(['shapiro.test(x_exp)', 'shapiro.test(x = x_exp)'], 'shapiro.test, avec le vecteur x_exp entre les parenthèses.'),
        aide: 'shapiro.test(…)', essai: 'shapiro.test(x_exp)',
        ex: '<code>shapiro.test(x_exp)</code> : R répond W = 0.89165, p-value = 0.001102.' } },
      async scene(S, r) {
        if (!r.repondu) { APD.taper(S, { x: 60, y: 40, w: 560, lignes: [CONS_SWE[0], CONS_SWE[1], '> '] }, false); return; }
        await APD.taper(S, { x: 60, y: 40, w: 560, lignes: CONS_SWE }, r.anim);
      } },

    { titre: 'La décision pour x_exp', source: 'S6 · partie 5',
      texte: 'La p-valeur vaut 0,001102.',
      lecon: APD.r(['shapiro.test(x_exp)'], ['\tShapiro-Wilk normality test', '', 'data:  x_exp', 'W = 0.89165, p-value = 0.001102'])
        + '<p>Même règle : on compare la p-valeur à 0,05.</p>',
      q: { p: 'Au risque 5 %, que décides-tu pour x_exp ? (tu peux cliquer sur la jauge)', colonne: true, o: [
        ['On rejette l\'hypothèse de normalité : 0,0011 &lt; 0,05', true, 'La p-valeur tombe dans la zone rouge : une forme aussi éloignée de la loi normale serait très rare si H₀ était vraie. Les points le montrent : beaucoup de petites valeurs, une longue traîne à droite.', 'zr'],
        ['On ne rejette pas : W = 0,89 est proche de 1', false, 'On ne décide pas avec W, dont le cours ne donne pas la loi, mais avec la p-valeur : 0,0011 &lt; 0,05, on rejette.'],
        ['On ne rejette pas : 0,0011 est presque nul', false, 'Une p-valeur presque nulle est justement ce qui fait rejeter H₀ : elle est sous 0,05.', 'zc']] },
      async scene(S, r) {
        points(S, 'e', { x: 270, y: 200, w: 360, titreY: 40, r: 4.5 });
        jauge(S, 0.001102, { label: 'x_exp : p = 0,0011' });
        if (!r.repondu) return;
        const g = S.dessine(APD.tampon(760, 110, 'NORMALITÉ REJETÉE', ROUGE));
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Ne pas rejeter n\'est pas démontrer', source: 'S6 · partie 5',
      texte: 'Le point le plus important pour rédiger.',
      lecon: '<p>Ne pas rejeter H₀ ne signifie pas que la normalité est démontrée. On a seulement échoué à la contredire, avec un risque de seconde espèce β que l\'on ne connaît pas (monde 3). '
        + 'C\'est pourquoi la <b>puissance</b> du test compte, et pourquoi on demande un effectif suffisant.</p>'
        + '<p>Conséquence : la conclusion qui arrange (« les données sont normales ») est la moins solide, car son risque β n\'est pas contrôlé, alors que rejeter H₀ se fait avec un risque α fixé.</p>',
      q: { p: 'Quelle phrase écrire pour x_normal ?', colonne: true, o: [
        ['Au risque 5 %, on ne rejette pas l\'hypothèse de normalité (p = 0,958)', true, 'C\'est la bonne formulation : on dit ce que les données permettent, sans prétendre avoir démontré la normalité.'],
        ['x_normal suit une loi normale : c\'est démontré', false, 'Conserver H₀ ne la démontre pas : le risque β de cette décision n\'est pas connu.'],
        ['x_normal suit une loi normale avec une probabilité de 95,8 %', false, 'La p-valeur n\'est pas la probabilité que H₀ soit vraie : c\'est une probabilité calculée en supposant H₀ vraie.']] },
      scene(S, r) {
        points(S, 'n', { x: 60, y: 300, w: 360, titreY: 70 }, { res: true }); points(S, 'e', { x: 490, y: 300, w: 360, titreY: 70 }, { res: true });
        S.dessine(APD.tampon(240, 128, 'NON REJETÉE', VERT) + APD.tampon(670, 128, 'REJETÉE', ROUGE) + (r.repondu ? APD.tampon(240, 180, '≠ DÉMONTRÉE', ROUGE) : ''));
      } },

    { titre: 'Les trois tests côte à côte', source: 'S6 · partie 6',
      texte: 'La synthèse du cours 4.',
      lecon: H.table(['Test', 'H₀', 'Données', 'Principe', 'En R'], [
        ['khi-deux', 'distribution spécifiée', 'discrètes ou regroupées', 'effectifs observés contre théoriques', '<code>chisq.test(x = ni, p = pi)</code>'],
        ['Kolmogorov–Smirnov', 'fonction de répartition spécifiée', 'continues', 'écart maximal entre les fonctions de répartition', '<code>ks.test(x, "pnorm", …)</code>'],
        ['Shapiro–Wilk', 'normalité', 'quantitatives', 'spécifique à la loi normale', '<code>shapiro.test(x)</code>']])
        + '<p>Dans la suite du cours, seul Shapiro–Wilk sert à tester la normalité.</p>',
      q: { p: 'Le même échantillon peut sembler conforme avec 5 classes et pas avec 20. Quel test est concerné ? (tu peux cliquer sur une carte)', o: [
        ['Le khi-deux', true, 'Lui seul travaille sur des effectifs regroupés en classes : ses effectifs, donc E et ses degrés de liberté, dépendent du découpage.', 'c-khi'],
        ['Kolmogorov–Smirnov', false, 'Il compare directement les fonctions de répartition, sans classes : aucun découpage n\'intervient.', 'c-ks'],
        ['Shapiro–Wilk', false, 'Il prend le vecteur des données tel quel : <code>shapiro.test(x)</code>. Pas de classes.', 'c-sw']] },
      scene(S, r) { cartes(S, { r: true, hl: r.repondu ? 'c-khi' : null }); } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais vérifier la normalité avant un test gaussien, et tu connais les trois tests d\'adéquation du cours.'
        + H.cle('le test de <b>Shapiro–Wilk</b> est spécifique à la loi normale : H₀ « X suit une loi normale ». Il a une bonne puissance sur les petits échantillons (dès n &gt; 30) ; c\'est le seul utilisé dans la suite. '
          + 'En R : <code>shapiro.test(x)</code> ; au niveau 5 %, on rejette la normalité si la p-valeur est inférieure à 0,05. '
          + 'Ne pas rejeter ne démontre pas la normalité. Khi-deux : effectifs par classe ; Kolmogorov–Smirnov : fonctions de répartition ; Shapiro–Wilk : la loi normale.'),
      scene(S) { points(S, 'n', { x: 60, y: 300, w: 360, titreY: 70 }, { res: true }); points(S, 'e', { x: 490, y: 300, w: 360, titreY: 70 }, { res: true });
        S.dessine(APD.tampon(240, 128, 'NON REJETÉE', VERT) + APD.tampon(670, 128, 'REJETÉE', ROUGE)); } }
  ]
});
})();
