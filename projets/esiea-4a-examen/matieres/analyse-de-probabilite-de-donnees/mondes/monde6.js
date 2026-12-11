/* Monde 6 · Variances et deux échantillons — khi-deux, Fisher, Student, Welch : niveaux m6-n1 à m6-n5 (version 2, modèle m5-n2).
   Le jeu se suffit à lui-même (aucun renvoi aux supports) ; tout le code choisi par le joueur tourne dans le vrai R de la page.
   Le panneau « Ton script » se remplit au fil des étapes, avec les nombres trouvés.
   Réalignement du 2026-12-08 : tout le code juste (cours, réponses, préludes) est celui des notebooks, à la lettre, données
   comprises (mêmes set.seed, mêmes appels). Sans code dans la source, une notion est enseignée sans code (scène, QCM) :
   variance commune et statistique de Student, T de Welch, n − 1 (somme des écarts nulle), μ connue contre estimée.

   Source (non affichée) : APD_S6b_Tests_parametriques_gaussiens, parties 3 à 7 (variance m connue, m inconnue, deux variances,
   deux moyennes, synthèse) ; APD_S7_ExercicesTestAdeGaus_R (fonction test_variance_mu_connue, exercices 1 à 5, sigma.test,
   var.test, t.test, Welch, shapiro.test, remarque méthodologique). Données et notations de S7 gardées telles quelles (exo1,
   data_exo2, fil_A, fil_B, ech1, ech2, x_exo5, y_exo5), comme au monde 7 qui les reprend pour la puissance.

   Progression (PROGRESSION-R.md) :
   - acquis dans tout le monde : vecteurs, résumés, calcul, lois (pchisq, qchisq, pf, qf), test (les cinq temps), seuil et
     p-valeur → déjà écrits (la décision if (p_val < alpha), alpha, les quantiles d'ordre alpha/2…) ;
   - m6-n1 : variance μ connue nouvelle (Σ(x − μ)²/σ0², pchisq à n ddl) ; alternative et ta fonction en rappel (un menu par
     expression) ; student en rappel (dans un piège seulement) ;
   - m6-n2 : variance (n − 1)s²/σ0², n − 1 ddl, sigma.test nouveaux ; la brique m6-n1 (2 × min) en rappel ;
   - m6-n3 : Fisher nouveau ; alternative et ta fonction acquises ; 2 × min en rappel ;
   - m6-n4 : deux moyennes nouvelles (variance commune, t.test(x, y, var.equal), Welch, ν) ; Fisher en rappel ;
   - m6-n5 : ordre des tests nouveau (shapiro.test : syntaxe et lecture « p > α : normalité non rejetée ») ; Fisher et deux
     moyennes en rappel.

   Écarts des supports (le jeu donne le contenu juste, détaillés en tête de chaque niveau) :
   - S6b partie 5, cellule « Calcul explicite » : F_observe 0,4004587 au lieu de 0,5543541 (autre état du générateur) ;
   - S6b partie 6.2 : la cellule ν (58,84866) est calculée sur les données de 6.1 ; sur celles de Welch, ν = 53,48147 ;
   - S7 exercice 4 : var.test(ech1, ech2) donne p = 0,03662 < 0,05, et pourtant t.test(…, var.equal = TRUE) est appliqué
     (la démarche conduirait à Welch) ; ici ech1 / ech2 sont traités par Welch ;
   - S7 exercice 5 : « deux échantillons de taille 10 » alors que x_exo5 et y_exo5 ont 40 valeurs chacun.
   Paquet TeachingDemos (sigma.test) absent en local : ses nombres sont recalculés avec le code source de sigma.test exécuté en
   R de base (identique à la sortie de S7 : X-squared = 11.223, df = 30, p-value = 0.001461). */
(() => {
const { D, H } = JEU;
const L = APD.loi;
const ROSE = '#be185d', VERT = '#157347', ROUGE = '#b42318', BLEU = '#2554c7', VIOLET = '#7c3aed', ENCRE = '#1b2440', GRIS = '#55607a';

/* ---------------- aides communes au monde ---------------- */
const virg = (v, d = 3) => v == null || !Number.isFinite(v) ? '?' : String(Math.round(v * 10 ** d) / 10 ** d).replace('.', ',').replace('-', '−');
const T = (x, y, t, taille = 15, couleur = ENCRE, plus = '') =>
  D.txt(x, y, t, `font-size="${taille}" font-weight="800" fill="${couleur}" stroke="#fff" stroke-width="4" paint-order="stroke" ${plus}`);
const fini = v => v != null && Number.isFinite(v);
/* valeurs lues dans R, complétées par les valeurs vérifiées si une lecture manque */
const vals = (R, defaut) => { const o = { ...defaut }; for (const k in R) if (fini(R[k])) o[k] = R[k]; return o; };
const vecR = (nom, v) => `${nom} <- c(${v.join(', ')})`;
const chi = k => x => L.dchisq(x, k), fis = (a, b) => x => L.df(x, a, b), stu = k => x => L.dt(x, k);

/* densité d'une loi : zones de rejet (rouge), aire d'une p-valeur (violet), bornes, statistique observée qui glisse */
const REP = { x: 60, y: 40, w: 780, h: 250 };
async function loi(S, o) {
  let ymax = o.ymax;
  if (!ymax) {
    let m = 0;
    for (const f of [o.f, ...(o.autres || []).map(c => c.f)]) for (let i = 1; i < 240; i++) { const d = f(o.de + (o.a - o.de) * i / 240); if (Number.isFinite(d)) m = Math.max(m, d); }
    ymax = m * 1.12;
  }
  const R = APD.repere({ ...REP, de: o.de, a: o.a, ymax, grad: o.grad, titre: o.titre });
  let h = R.svg;
  for (const [u, v] of o.rejet || []) h += R.aire(o.f, u, v, { couleur: ROUGE, opacite: 0.4 });
  for (const [u, v] of o.aire || []) h += R.aire(o.f, u, v, { couleur: VIOLET, opacite: 0.5 });
  for (const c of o.autres || []) h += R.courbe(c.f, { couleur: c.couleur || GRIS, pointille: true, ep: 2.5 }) + (c.nom ? T(R.X(c.nom[0]), R.Y(c.nom[1] * ymax), c.nom[2], 15, c.couleur || GRIS) : '');
  h += R.courbe(o.f, { couleur: o.couleur || ROSE, ep: 3.5 });
  if (o.nom) h += T(R.X(o.nom[0]), R.Y(o.nom[1] * ymax), o.nom[2], 16, o.couleur || ROSE);
  for (const b of o.bornes || []) h += R.marque(b[0], { label: b[1], couleur: b[2] || ROUGE, haut: b[3] || 190, dx: b[4] || 0 });
  for (const t of o.textes || []) h += T(R.X(t[0]), R.Y(t[1] * ymax), t[2], t[4] || 15, t[3] || ENCRE);
  const g = S.dessine(`<g>${h}</g>`);
  if (fini(o.stat)) {
    const v = Math.max(o.de, Math.min(o.a, o.stat)), xs = R.X(v), droite = xs > REP.x + REP.w * 0.68;
    const sg = S.dessine(`<g><path d="M${xs} ${R.base}V${R.base - 224}" stroke="${ENCRE}" stroke-width="3.5"/><path d="M${xs} ${R.base - 4}l-9 -16h18z" fill="${ENCRE}"/>`
      + T(xs + (droite ? -10 : 10), R.base - 230, o.statNom || '', 17, ENCRE, `text-anchor="${droite ? 'end' : 'start'}"`) + '</g>');
    if (o.anim) { const x0 = R.X(o.depuis ?? (o.de + o.a) / 2); await S.tween(900, k => sg.setAttribute('transform', `translate(${((x0 - xs) * (1 - k)).toFixed(1)} 0)`)); }
  } else if (o.anim) await S.apparait(g, 350);
  return R;
}

/* les valeurs dans l'ordre, chacune reliée à une valeur centrale (traits, ou barres si o.barres) */
async function ecarts(S, vals, o) {
  const x = 80, y = 34, w = 770, h = 280, n = vals.length;
  const X = i => x + (i + 0.5) * w / n, Y = v => y + h - (v - o.de) / (o.a - o.de) * h;
  let s = `<path d="M${x} ${y + h}H${x + w}M${x} ${y}V${y + h}" stroke="${GRIS}" stroke-width="1.5"/>`
    + o.grad.map(v => `<path d="M${x - 6} ${Y(v)}h6" stroke="${GRIS}" stroke-width="1.5"/>` + T(x - 10, Y(v) + 5, APD.num(v), 13, '#33415f', 'text-anchor="end"')).join('')
    + T(x + w / 2, y + h + 26, o.titre || `les ${n} valeurs, dans l'ordre`, 14, GRIS);
  vals.forEach((v, i) => {
    const c = v >= o.centre ? ROSE : BLEU;
    s += o.barres ? `<path d="M${X(i).toFixed(1)} ${Y(o.centre).toFixed(1)}V${Y(v).toFixed(1)}" stroke="${c}" stroke-width="${Math.max(5, w / n * 0.6).toFixed(1)}" opacity=".55"/>`
      : `<path d="M${X(i).toFixed(1)} ${Y(o.centre).toFixed(1)}V${Y(v).toFixed(1)}" stroke="${c}" stroke-width="2.5" opacity=".85"/><circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="4.5" fill="${c}"/>`;
  });
  if (o.autre) s += `<path d="M${x} ${Y(o.autre[0])}H${x + w}" stroke="${GRIS}" stroke-width="2" stroke-dasharray="3 5"/>` + T(x + 8, Y(o.autre[0]) + 22, o.autre[1], 14, GRIS, 'text-anchor="start"');
  s += `<path d="M${x} ${Y(o.centre)}H${x + w}" stroke="${o.couleurCentre || VERT}" stroke-width="3" stroke-dasharray="8 5"/>` + T(x + w - 4, Y(o.centre) - 10, o.label || '', 16, o.couleurCentre || VERT, 'text-anchor="end"');
  if (o.note) s += T(x + w / 2, y + 14, o.note, 17, o.noteCouleur || ROSE);
  const g = S.dessine(`<g>${s}</g>`);
  if (o.anim) await S.apparait(g, 700);
  return g;
}

/* un échantillon sur un axe horizontal (points empilés), avec sa moyenne sous l'axe */
async function points(S, vals, o) {
  const { y, de, a, grad = [], couleur = ROSE, titre = '' } = o, x = 70, w = 760, r = 6;
  const X = v => x + (v - de) / (a - de) * w, larg = (a - de) / 60, piles = {};
  let s = `<path d="M${x - 10} ${y}H${x + w + 10}" stroke="${GRIS}" stroke-width="2"/>`
    + grad.map(g => `<path d="M${X(g)} ${y}v7" stroke="${GRIS}" stroke-width="2"/>` + T(X(g), y + 23, APD.num(g), 13, '#33415f')).join('');
  if (titre) s += T(x, y - 96, titre, 15, couleur, 'text-anchor="start"');
  const pts = vals.map(v => { const b = Math.round(v / larg); piles[b] = (piles[b] || 0) + 1; return [X(v), y - r - 2 - (piles[b] - 1) * (2 * r - 1)]; });
  s += pts.map(([px, py]) => `<circle class="m6-pt" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r}" fill="${couleur}" fill-opacity=".35" stroke="${couleur}" stroke-width="1.8"/>`).join('');
  if (o.moy) s += `<path d="M${X(o.moy[0])} ${y + 3}l-8 14h16z" fill="${couleur}"/>` + T(X(o.moy[0]), y + 44, o.moy[1], 14, couleur);
  const g = S.dessine(`<g>${s}</g>`);
  if (o.anim) await S.apparait(g, 500);
  return g;
}

/* une console R dessinée ; o.ligne : index (ou liste) des lignes surlignées ; o.zone : [ligne, 1er caractère, nb de caractères] */
function console6(S, lignes, o = {}) {
  const x = o.x ?? 40, y = o.y ?? 14, w = o.w ?? 820, taille = o.taille ?? 14, cw = 0.602 * taille;
  const g = S.dessine(APD.console({ x, y, w, lignes, titre: o.titre || 'Console R', taille }));
  [].concat(o.ligne ?? []).forEach(l => S.dessine(`<rect x="${x + 10}" y="${y + 50 + l * 21 - 16}" width="${w - 20}" height="22" rx="6" fill="#facc15" opacity=".35"/>`));
  if (o.zone) { const [l, d, nb] = o.zone; S.dessine(`<rect x="${(x + 14 + d * cw - 4).toFixed(1)}" y="${y + 50 + l * 21 - 17}" width="${(nb * cw + 8).toFixed(1)}" height="24" rx="6" fill="#facc15" opacity=".45" stroke="#facc15" stroke-width="2"/>`); }
  return g;
}

/* des barres verticales : items = [[valeur, étiquette, couleur, texte de la valeur]] */
function barres(S, items, o = {}) {
  const base = 330, k = o.echelle, lw = o.largeur || 130;
  let s = `<path d="M${o.x0 ?? 60} ${base}H${o.x1 ?? 600}" stroke="${GRIS}" stroke-width="2"/>`;
  items.forEach(([v, lab, c, vt], i) => {
    const x = (o.x0 ?? 60) + 50 + i * (lw + 50);
    s += `<rect x="${x}" y="${base - v * k}" width="${lw}" height="${v * k}" rx="8" fill="${c}" opacity=".75"/>` + T(x + lw / 2, base + 26, lab, 15, c) + T(x + lw / 2, base - v * k - 10, vt, 16);
  });
  return S.dessine(`<g>${s}</g>`);
}

/* carte de texte (lignes : [texte, taille, couleur]) */
function carte(x, y, w, h, titre, lignes, o = {}) {
  let s = `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${o.fond || '#fff'}" stroke="${o.bord || '#d6deee'}" stroke-width="${o.ep || 2}"/>`;
  if (titre) s += T(x + w / 2, y + 30, titre, 15, o.couleur || GRIS);
  lignes.forEach((l, i) => { const [t, taille = 17, c = ENCRE] = [].concat(l); s += T(x + w / 2, y + (titre ? 68 : 40) + i * (o.pas || 36), t, taille, c, o.mono ? D.MONO : ''); });
  return s + '</g>';
}

/* le panneau « Ton script » : SCRIPT = [[étape, ligne]] (étape −1 : déjà connu), champs = [[étape, nom, valeur]] */
function fabriquePanneau(SCRIPT, champs, titre, sous) {
  return r => {
    const fait = k => k < 0 || r.i > k || (r.i === k && r.repondu);
    const lignes = SCRIPT.filter(([k]) => fait(k)).map(([, l]) => l);
    const neuves = SCRIPT.filter(([k]) => k >= 0 && r.i === k && r.repondu).length;
    const nb = champs.filter(([k]) => fait(k)).map(([k, nom, val]) => H.champ(nom, val, k >= 0 && r.i === k ? 'new' : ''));
    return H.code(lignes, neuves ? lignes.length - 1 : -1) + H.env('data', titre, sous, nb.join(''));
  };
}

/* ---------------- les données de la source (pour R, et pour dessiner) ---------------- */
const EXO1 = [40.34, 52.22, 58.68, 31.23, 53.43, 54.05, 45.40, 45.63, 45.48, 42.88, 46.18, 42.01,
  43.79, 50.52, 57.68, 49.12, 45.91, 42.71, 43.30, 69.33, 51.07, 46.07, 46.48, 53.68,
  44.45, 38.41, 54.60, 41.81, 49.88, 42.51, 58.82, 46.20, 44.32, 45.99, 36.97];
const EXO2 = [1.16, 2.7, -0.06, 2.01, 1.65, 0.89, 0.06, -1.28, 3.89, 3.18, -0.45, 1.93, 1.53, 2.06, 1.9, 1.27,
  2.62, 0.85, 1.1, 1.37, 0.33, 3.95, 0.79, 2.08, -0.12, 1.52, 3.25, 0.89, 2.43, 2.08, 1.23];
const FIL_A = [1.073, 1.09, 1.103, 1.071, 1.097, 1.128, 0.974, 0.985, 0.95, 1.071, 0.984, 1.074, 0.953, 0.962, 0.942, 1.069, 1, 0.963, 0.898, 1.021,
  0.959, 1.047, 1.02, 0.938, 0.873, 0.995, 1.039, 1.021, 1.104, 0.99, 1.012, 0.963, 0.935, 1.027, 0.916, 1.083, 1.055, 1.049, 0.919, 0.875];
const FIL_B = [1.056, 1.068, 1.048, 0.969, 1.134, 1.103, 1.052, 1.001, 1.062, 1.037, 1.152, 1.014, 1.037, 1.063, 0.986, 1.074, 1.102, 1.001, 1.082, 1.014,
  1.068, 1.063, 1.021, 1.104, 1.106, 1.016, 1.073, 1.038, 1.025, 1.057, 0.985, 1.029, 1.101];
const ECH1 = [4.651, 9.499, 6.919, 8.527, 6.318, 12.572, 13.919, 2.205, 10.357, 10.602, 4.698, 10.606, 7.162, 8.305, 10.079, 9.19, 8.081, 8.5,
  7.524, 7.133, 8.671, 0.103, 9.233, 12.994, 4.467, 5.01, 12.387, 5.219, 11.49, 5.57, 7.05, 5.691];
const ECH2 = [5.228, 6.768, 4.779, 6.718, 3.893, 2.311, 3.687, 4.813, 6.944, 0, 4.369, 4.153, 4.65, 6.683, 2.232, 8.404, 5.492, 0.01,
  4.311, 7.947, 7.604, 3.724, 4.774, 4.268, 6.433, 1.129, 5.911, 4.961, 5.591, 3.226, 3.661, 6.543, 2.584, 4.188, 5.794, 1.301, 0.03];
const X_EXO5 = [15.705, 14.359, 15.41, 13.456, 14.187, 15.059, 14.535, 15.165, 15.481, 15.109, 14.673, 14.544, 13.085, 15.168, 16.064, 14.64, 15.806, 16.014,
  16.144, 13.999, 14.032, 14.456, 14.224, 13.811, 15.605, 14.118, 13.751, 13.832, 15.449, 14.586, 15.735, 15.949, 16.006, 14.637, 14.514, 15.722,
  14.524, 14.505, 13.862, 13.471];
const Y_EXO5 = [12.502, 12.988, 14.329, 12.863, 13.411, 16.138, 13.157, 13.817, 16.489, 12.954, 12.481, 15.329, 15.252, 14.838, 12.316, 13.55, 15.904, 14.914,
  15.185, 13.999, 14.776, 15.965, 14.96, 15.086, 14.735, 14.495, 11.698, 15.192, 14.679, 15.222, 14.103, 14.256, 13.923, 13.88, 11.84, 13.698,
  15.756, 13.763, 12.214, 14.594];
/* tirages de S6b, arrondis, pour DESSINER seulement (R les recalcule avec set.seed) */
const X1_36 = [10.62, 11.70, 11.41, 13.40, 7.31, 8.86, 10.12, 7.13, 10.39, 10.05, 9.01, 9.12, 10.92, 12.86, 10.01, 10.27, 12.12, 8.98, 10.64, 9.02,
  13.05, 8.03, 12.88, 7.65, 8.47, 13.44, 6.12, 12.66, 11.51, 9.16];
const X2_36 = [10.68, 9.73, 16.43, 10.04, 14.72, 8.69, 15.51, 12.62, 13.84, 7.51, 14.25, 11.04, 10.38, 13.98, 12.81, 12.94, 12.32, 18.53, 13.03, 12.31,
  15.06, 12.12, 12.14, 13.36, 9.99, 12.83, 13.64, 4.46, 10.97, 9.75, 12.94, 13.92, 10.47, 12.29, 8.19];
const X2_61 = [11.12, 10.48, 14.95, 10.69, 13.81, 9.79, 14.34, 12.41, 13.22, 9.01, 13.50, 11.36, 10.92, 13.32, 12.54, 12.63, 12.21, 16.35, 12.69, 12.21,
  14.04, 12.08, 12.09, 12.90, 10.66, 12.55, 13.09, 6.97, 11.31, 10.50, 12.63, 13.28, 10.98, 12.19, 9.46];
const Y1_37 = [10.25, 10.76, 11.16, 9.41, 8.34, 9.33, 9.62, 12.73, 11.71, 10.43, 9.24, 10.08, 12.85, 11.96, 10.62, 6.66, 4.59, 6.53, 10.81, 8.54,
  9.44, 12.57, 11.65, 5.23, 11.48, 9.08, 10.17, 10.05, 5.79, 10.93];
const Y2_37 = [12.43, 8.91, 13.62, 10.12, 12.24, 11.52, 9.15, 11.20, 10.14, 14.60, 12.17, 7.18, 6.15, 17.52, 3.20, 12.75, 10.23, 15.39, 7.08, 7.72,
  13.43, 11.78, 16.39, 16.91, 11.52, 15.62, 4.34, 7.02, 17.10, 8.43, 11.70, 9.58, 4.25, 18.52, 5.22];

const SRC_ALPHA = "alpha <- 0.05";
const SRC_EXO1 = "exo1 <- c(\n 40.34, 52.22, 58.68, 31.23, 53.43, 54.05, 45.40, 45.63, 45.48, 42.88, 46.18, 42.01,\n 43.79, 50.52, 57.68, 49.12, 45.91, 42.71, 43.30, 69.33, 51.07, 46.07, 46.48, 53.68,\n 44.45, 38.41, 54.60, 41.81, 49.88, 42.51, 58.82, 46.20, 44.32, 45.99, 36.97\n)";
const SRC_EXO2 = "data_exo2 <- c(\n    1.16, 2.7, -0.06, 2.01, 1.65, 0.89, 0.06, -1.28, 3.89, 3.18, -0.45, 1.93, 1.53, 2.06, 1.9, 1.27,\n    2.62, 0.85, 1.1, 1.37, 0.33, 3.95, 0.79, 2.08, -0.12, 1.52, 3.25, 0.89, 2.43, 2.08, 1.23\n)";
const SRC_FIL_A = "fil_A <- c(1.073, 1.09, 1.103, 1.071, 1.097, 1.128, 0.974, 0.985, 0.95, 1.071, 0.984,\n           1.074, 0.953, 0.962, 0.942, 1.069, 1, 0.963, 0.898, 1.021, 0.959, 1.047,\n           1.02, 0.938, 0.873, 0.995, 1.039, 1.021, 1.104, 0.99, 1.012, 0.963,\n           0.935, 1.027, 0.916, 1.083, 1.055, 1.049, 0.919, 0.875\n          )";
const SRC_FIL_B = "fil_B <- c(1.056, 1.068, 1.048, 0.969, 1.134, 1.103, 1.052, 1.001, 1.062, 1.037,\n           1.152, 1.014, 1.037, 1.063, 0.986, 1.074, 1.102, 1.001, 1.082, 1.014,\n           1.068, 1.063, 1.021, 1.104, 1.106, 1.016, 1.073, 1.038, 1.025, 1.057,\n           0.985, 1.029, 1.101\n          )";
const SRC_ECH = "ech1 <- c(4.651, 9.499, 6.919, 8.527, 6.318, 12.572, 13.919, 2.205, 10.357,\n          10.602, 4.698, 10.606, 7.162, 8.305, 10.079, 9.19, 8.081, 8.5,\n          7.524, 7.133, 8.671, 0.103, 9.233, 12.994, 4.467, 5.01, 12.387,\n          5.219, 11.49, 5.57, 7.05, 5.691\n)\n\nech2 <- c(5.228, 6.768, 4.779, 6.718, 3.893, 2.311, 3.687, 4.813, 6.944,\n          0, 4.369, 4.153, 4.65, 6.683, 2.232, 8.404, 5.492, 0.01,\n          4.311, 7.947, 7.604, 3.724, 4.774, 4.268, 6.433, 1.129, 5.911,\n          4.961, 5.591, 3.226, 3.661, 6.543, 2.584, 4.188, 5.794, 1.301, 0.03\n)";
const SRC_XY5 = "x_exo5 <- c(\n    15.705, 14.359, 15.41, 13.456, 14.187, 15.059, 14.535, 15.165, 15.481,\n    15.109, 14.673, 14.544, 13.085, 15.168, 16.064, 14.64, 15.806, 16.014,\n    16.144, 13.999, 14.032, 14.456, 14.224, 13.811, 15.605, 14.118, 13.751,\n    13.832, 15.449, 14.586, 15.735, 15.949, 16.006, 14.637, 14.514, 15.722,\n    14.524, 14.505, 13.862, 13.471\n)\ny_exo5 <- c(\n    12.502, 12.988, 14.329, 12.863, 13.411, 16.138, 13.157, 13.817, 16.489,\n    12.954, 12.481, 15.329, 15.252, 14.838, 12.316, 13.55, 15.904, 14.914,\n    15.185, 13.999, 14.776, 15.965, 14.96, 15.086, 14.735, 14.495, 11.698,\n    15.192, 14.679, 15.222, 14.103, 14.256, 13.923, 13.88, 11.84, 13.698,\n    15.756, 13.763, 12.214, 14.594\n)";
const SRC_FONCTION = "test_variance_mu_connue <- function(x, mu, sigma0_carre, alternative = \"two.sided\") {\n  n <- length(x)\n\n  # Calcul de la statistique de test avec la vraie moyenne connue mu\n  Y_obs <- sum((x - mu)^2) / sigma0_carre\n\n  # Calcul de la p-value selon l'hypothèse alternative\n  if (alternative == \"less\") {\n    p_val <- pchisq(Y_obs, df = n)\n  } else if (alternative == \"greater\") {\n    p_val <- pchisq(Y_obs, df = n, lower.tail = FALSE)\n  } else { # \"two.sided\" (bilatéral)\n    p_val <- 2 * min(pchisq(Y_obs, df = n), pchisq(Y_obs, df = n, lower.tail = FALSE))\n  }\n\n  # Affichage des résultats\n  cat(\"--- Test d'une variance avec moyenne connue ---\\n\")\n  cat(\"Statistique du Khi-deux (Y obs) :\", Y_obs, \"\\n\")\n  cat(\"Degrés de liberté (df)          :\", n, \"\\n\")\n  cat(\"p-value                         :\", p_val, \"\\n\")\n\n  return(invisible(list(statistic = Y_obs, df = n, p.value = p_val)))\n}";

/* =====================================================================
   m6-n1 · Une variance, moyenne connue.
   Tout le code juste est celui des supports, tel quel (vérifié par _r-verif.js --source).
   Source : S7, exercice 1 : exo1 (cellule 10), vérification round(sum((exo1-50)^2),2) (cellule 12), calcul à la main
   n <- 35, sigma0_sq <- 100, sum_sq_known_mean, Q_obs, p_value_less, c(statistic, df, p_value, reject_H0) (cellule 20),
   valeur critique critical_Q <- qchisq(alpha, df = n) (cellule 22), la fonction test_variance_mu_connue (cellule 4) et ses
   appels "less" (cellule 18) et "two.sided" (cellule 25) ; S6b, partie 3 (cellule 13 : set.seed(32), n <- 50, m <- 10,
   sigma0_sq <- 4, sigma2_hat_known_m, stat, lower, upper, rejet_H0).
   Vérifié avec Rscript 4.6.1 : somme 1993,24 ; Q_obs = 19,93243 ; p_value_less = 0,01920886 ; critical_Q = 22,46502 ;
   bilatéral 0,03841772 (2 × max : 1,961582 ; sum : 2 ; "greater" : 0,9807911) ; pièges : écarts à mean(exo1) → 17,67691,
   sans carré → −0,8885, ÷ sqrt(sigma0_sq) → 199,3243, ÷ n → 56,9498 ; pt → 1 ; df = n − 1 → 0,02631591.
   S6b partie 3 : variance 3,698789, stat 46,234864, bornes 32,357364 et 71,420195, rejet 0 ; queues 0,3747698 et 0,6252302.
   ===================================================================== */
const V1 = { Y: 19.93243, pg: 0.01920886, pd: 0.9807911, pbi: 0.03841772, binf: 20.56938, bsup: 53.20335, q05: 22.46502,
  xY: 46.234864, xinf: 32.357364, xsup: 71.420195, xpg: 0.3747698, xp: 0.7495396 };
const PRELUDE1 = [SRC_ALPHA, SRC_EXO1].join('\n');
const CHI35 = { f: chi(35), de: 0, a: 76, grad: [0, 10, 20, 30, 40, 50, 60, 70], titre: 'valeurs de Q si H₀ est vraie : χ² à 35 ddl' };
const CHI50 = { f: chi(50), de: 0, a: 110, grad: [0, 20, 40, 60, 80, 100], titre: 'valeurs de stat si H₀ est vraie : χ² à 50 ddl' };
const ECARTS1 = { centre: 50, de: 28, a: 72, grad: [30, 40, 50, 60, 70], label: 'μ = 50 (connue)', autre: [47.46143, 'mean(exo1) = 47,46'] };
const chi35 = (S, o = {}) => loi(S, { ...CHI35, statNom: fini(o.stat) ? `Q_obs = ${virg(o.stat, 2)}` : '', depuis: 35, ...o });
const DEBUT1 = 'n <- 35\nsigma0_sq <- 100\nsum_sq_known_mean <- sum((exo1-50)^2)\n\nQ_obs <- sum_sq_known_mean / sigma0_sq';
const APPEL_LESS = 'test_variance_mu_connue(x = exo1, mu = 50, sigma0_carre = 100, alternative = "less")';
const sortieFonction = (appel, p) => ['> ' + appel, '--- Test d\'une variance avec moyenne connue ---', 'Statistique du Khi-deux (Y obs) : 19.93243',
  'Degrés de liberté (df)          : 35', 'p-value                         : ' + p];
const S6B_32 = 'set.seed(32)\nn <- 50\nm <- 10\nsigma0_sq <- 4\nx <- rnorm(n, mean = m, sd = 2.4)\n\nsigma2_hat_known_m <- mean((x - m)^2)\nstat <- n * sigma2_hat_known_m / sigma0_sq\n\n'
  + 'lower <- qchisq(alpha/2, df = n)\nupper <- qchisq(1-alpha/2, df = n)\n\nc(variance_estimee = sigma2_hat_known_m,\n  chi2_observe = stat,\n  borne_inf = lower,\n  borne_sup = upper,\n  rejet_H0 = stat < lower || stat > upper)';

const SCRIPT1 = [
  [-1, 'alpha <- 0.05'], [-1, 'exo1 <- c(40.34, 52.22, …, 36.97)'],
  [1, 'n <- 35'], [1, 'sigma0_sq <- 100'], [1, 'sum_sq_known_mean <- sum((exo1-50)^2)'], [1, 'Q_obs <- sum_sq_known_mean / sigma0_sq'],
  [3, 'p_value_less <- pchisq(Q_obs, df = n)'], [3, 'c(statistic = Q_obs, df = n, p_value = p_value_less,'], [3, '  reject_H0 = p_value_less < alpha)'],
  [4, 'test_variance_mu_connue <- function(x, mu, sigma0_carre, alternative = "two.sided") { … }'],
  [4, 'test_variance_mu_connue(x = exo1, mu = 50, sigma0_carre = 100, alternative = "less")'],
  [5, 'test_variance_mu_connue(x = exo1, mu = 50, sigma0_carre = 100, alternative = "two.sided")']
];
const panneau1 = fabriquePanneau(SCRIPT1, [[-1, 'n ; μ ; σ₀²', '35 ; 50 ; 100'], [1, 'Q_obs', '19,93'], [3, 'p (H₁ : σ² &lt; 100)', '0,0192 : rejet'],
  [4, 'ta fonction', 'p = 0,0192'], [5, 'bilatéral', 'p = 0,0384 : rejet']], 'Le test', 'H₀ : σ² = 100 · α = 5 %');

JEU.niveau('m6-n1', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE1 },
  description: 'Les écarts des 35 valeurs à μ = 50, puis la loi du khi-deux avec la statistique, les zones de rejet et les p-valeurs',
  astuce: 'Choisis le code dans les menus : il tourne pour de vrai dans R (▶ Exécuter, gratuit). Seul « Vérifier » compte. À droite, ton script se construit.',
  panneau: panneau1,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `On a mesuré <b>35 valeurs</b> d'une variable X qui suit une loi normale N(μ, σ²). Elles sont rangées dans R, dans le vecteur <code>exo1</code>.
        <p>Ici, la moyenne est <b>connue</b> : l'énoncé donne <b>μ = 50</b>. Ce n'est pas la moyenne des 35 valeurs (qui vaut 47,46) : c'est la vraie moyenne de la population. La question porte sur la <b>variance</b> σ² :</p>
        ${APD.f('H<sub>0</sub> : σ² = 100 &nbsp; contre &nbsp; H<sub>1</sub> : σ² &lt; 100, &nbsp; au risque α = 5 %')}
        <p>Ta mission : écrire ce test dans R (statistique, loi, p-valeur), puis le ranger dans <b>ta propre fonction</b> : pour une variance à moyenne connue, R n'a pas de fonction toute faite. Enfin, sa version bilatérale.</p>
        <p>Sur la scène, chaque trait relie une valeur à μ = 50 : la variance mesure la taille de ces écarts.</p>`,
      scene: (S, r) => ecarts(S, EXO1, { ...ECARTS1, anim: r.anim }) },

    { titre: 'La statistique',
      cours: [
        { texte: '<p>La variance est la moyenne des <b>carrés des écarts</b>. Quand μ est connue, on mesure les écarts à μ elle-même :</p>'
            + APD.f('σ̂² = (1/n) Σ (x<sub>i</sub> − μ)²')
            + '<p>Pour le test, on divise la somme des carrés par la variance σ₀² de H₀. On obtient la <b>statistique de test</b> Q :</p>'
            + APD.f(`Q = ${APD.frac('Σ (x<sub>i</sub> − μ)²', 'σ<sub>0</sub>²')} = ${APD.frac('n σ̂²', 'σ<sub>0</sub>²')}`)
            + '<p>En R : <code>(exo1-50)^2</code> met chaque écart au carré, <code>sum</code> les additionne, <code>round(…, 2)</code> arrondit à deux décimales.</p>',
          faire: 'Exécute.', action: { r: 'round(sum((exo1-50)^2),2)' },
          apres: '<p>La somme des carrés vaut 1993,24. Divisée par σ₀² = 100, elle donnera Q ≈ 19,93. Si σ² valait vraiment 100, Q serait-il si petit ? Pour le savoir, il faut la loi de Q.</p>',
          scene: (S, c) => ecarts(S, EXO1, { ...ECARTS1, note: c.fait ? 'Σ (xᵢ − 50)² = 1993,24' : 'Σ (xᵢ − 50)² = ?' }) }
      ],
      q: { p: 'Choisis le code de la statistique <code>Q_obs</code> (n = 35, μ = 50, H₀ : σ² = 100).', r: {
        depart: 'n <- 35\nsigma0_sq <- 100\nsum_sq_known_mean <- sum(___)\n\nQ_obs <- sum_sq_known_mean / ___\nQ_obs',
        choix: [
          ['(exo1-50)^2', ['(exo1-mean(exo1))^2', 'μ = 50 est connue : on mesure les écarts à μ, pas à la moyenne des données (47,46). R trouverait Q = 17,68.'],
            ['exo1-50', 'Sans le carré, les écarts positifs et négatifs se compensent : R trouve −0,89, une « variance » négative.']],
          ['sigma0_sq', ['sqrt(sigma0_sq)', 'σ₀² = 100 est une variance ; sa racine, 10, est l\'écart-type. En divisant par 10, R trouve 199,32.'],
            ['n', 'Diviser par n donne σ̂² (56,95), l\'estimation de la variance, pas la statistique du test : on divise par σ₀² = 100.']]
        ],
        indices: ['La somme porte sur les carrés des écarts à μ = 50.', 'On divise par la variance de H₀, sigma0_sq.'],
        valeurs: ['Q_obs'],
        ex: 'Q_obs ≈ 19,93 : la somme des carrés des écarts à μ, mesurée en unités de σ₀². Reste à savoir si c\'est petit.' } },
      scene: (S, r) => ecarts(S, EXO1, { ...ECARTS1, note: fini(r.R.Q_obs) ? `Q_obs = ${virg(r.R.Q_obs, 2)}` : r.repondu ? 'Q_obs = 19,93' : '' }) },

    { titre: 'La loi : khi-deux à n ddl',
      cours: [
        { texte: H.def('Théorème.', 'Si X suit N(μ, σ²) et si H₀ : σ² = σ₀² est vraie, alors Q = Σ (X<sub>i</sub> − μ)² / σ₀² suit la <b>loi du khi-deux à n degrés de liberté</b>, notée χ²<sub>n</sub>.')
            + '<p>Pourquoi : chaque (X<sub>i</sub> − μ) / σ₀ suit N(0, 1), et la somme des carrés de n variables N(0, 1) indépendantes suit, par définition, la loi χ²<sub>n</sub>.</p>',
          faire: 'Compare deux lois du khi-deux.', action: { bascule: ['χ² à 10 ddl', 'χ² à 35 ddl'] },
          apres: ['<p>Une somme de carrés est toujours <b>positive</b> : la courbe part de 0. Elle n\'est <b>pas symétrique</b> : sa queue de droite est longue.</p>',
            '<p>Avec 35 ddl, la courbe se décale vers la droite et s\'étale : son sommet est vers 33. C\'est la loi de Q pour nos 35 valeurs.</p>'],
          scene: (S, c) => loi(S, { de: 0, a: 76, grad: [0, 10, 20, 30, 40, 50, 60, 70], titre: 'valeurs d\'une somme de carrés', ymax: 0.11,
            f: c.choix === 0 ? chi(10) : chi(35), nom: c.choix === 0 ? [20, 0.78, 'χ² à 10 ddl'] : [50, 0.42, 'χ² à 35 ddl'],
            autres: c.vus?.size > 1 ? [{ f: c.choix === 0 ? chi(35) : chi(10) }] : [], anim: c.anim }) },
        { texte: '<p>Les <b>degrés de liberté</b> valent ici <b>n</b>, et non n − 1, parce que <b>rien n\'est estimé</b> : μ est donnée par l\'énoncé. (Au niveau suivant, μ sera inconnue : on l\'estimera, et on perdra un degré de liberté.)</p>'
            + '<p>Dans R, le khi-deux s\'écrit <code>chisq</code> : <code>pchisq(q, df = n)</code> pour une aire à gauche, <code>qchisq(p, df = n)</code> pour un quantile.</p>',
          scene: (S) => chi35(S, { nom: [50, 0.5, 'χ² à 35 ddl'] }) }
      ],
      q: { p: 'Autre cas : μ est connue et on a <b>50</b> mesures. Quelle est la loi de la statistique si H₀ est vraie ?', colonne: true, o: [
        ['Khi-deux à 50 degrés de liberté', true, 'μ est donnée : rien n\'est estimé, donc n = 50 ddl. Dans R : df = n.'],
        ['Khi-deux à 49 degrés de liberté', false, 'On ne perd un degré de liberté que si la moyenne est estimée sur les données. Ici μ est connue : 50 ddl.'],
        ['Student à 49 degrés de liberté', false, 'Rappel : Student sert à tester une moyenne quand σ est inconnu. Ici on teste une variance : loi du khi-deux.']] },
      scene: (S) => chi35(S, { nom: [50, 0.5, 'χ² à 35 ddl'] }) },

    { titre: 'Unilatéral : pchisq',
      cours: [
        { texte: '<p>H₁ : σ² &lt; 100. Une petite variance donne de petits écarts, donc un <b>petit Q</b>. On rejette H₀ quand Q_obs est trop petit : la zone de rejet est <b>à gauche</b>.</p>'
            + '<p>La valeur critique est le quantile d\'ordre α de la loi χ²₃₅ : <code>qchisq(alpha, df = n)</code>.</p>',
          faire: 'Exécute.', action: { r: 'n <- 35\ncritical_Q <- qchisq(alpha, df = n)\ncritical_Q', valeurs: ['critical_Q'] },
          apres: '<p>critical_Q ≈ 22,47 : 5 % des valeurs de χ²₃₅ sont en dessous. Q_obs = 19,93 est dessous : on rejette H₀.</p>',
          scene: (S, c) => { const q = fini(c.R.critical_Q) ? c.R.critical_Q : null;
            return chi35(S, { stat: V1.Y, rejet: q ? [[0, q]] : [], bornes: q ? [[q, `critical_Q = ${virg(q, 2)}`, ROUGE, 160, 50]] : [], textes: q ? [[q / 2, 0.08, '5 %', ROUGE, 16]] : [] }); } },
        { texte: '<p>Avec la p-valeur : c\'est l\'aire à gauche de Q_obs sous la loi χ²₃₅, <code>pchisq(Q_obs, df = n)</code> (une aire à gauche, par défaut). On rejette H₀ si elle est plus petite que α.</p>',
          faire: 'Regarde l\'aire.', action: { bascule: ['l\'aire à gauche de Q_obs'] },
          apres: ['<p>L\'aire à gauche de 19,93 vaut environ 0,019 : moins de 5 %.</p>'],
          scene: (S) => chi35(S, { stat: V1.Y, aire: [[0, V1.Y]], textes: [[9, 0.3, 'p ≈ 0,019', VIOLET, 17]] }) }
      ],
      q: { p: 'Complète la p-valeur du test unilatéral (H₁ : σ² &lt; 100) et la décision.', r: {
        depart: DEBUT1 + '\np_value_less <- ___(Q_obs, df = ___)\n\nc(\n  statistic = Q_obs,\n  df = n,\n  p_value = p_value_less,\n  reject_H0 = p_value_less ___ alpha\n)',
        choix: [
          ['pchisq', ['qchisq', 'qchisq donne un quantile (une frontière), pas une aire : Q_obs n\'est pas une probabilité, R renvoie NaN.'],
            ['pt', 'Rappel : pt est la loi de Student, celle d\'une moyenne. Q suit une loi du khi-deux : pchisq. (R trouve 1.)']],
          ['n', ['n - 1', 'μ est connue : rien n\'est estimé, la loi a n = 35 ddl. Avec 34, R trouverait 0,0263.']],
          ['<', ['>', 'On rejette H₀ quand la p-valeur est plus petite que α. Avec &gt;, R répond reject_H0 = 0 : on conserverait H₀ à tort.']]
        ],
        indices: ['Une p-valeur est une aire : la fonction commence par p, et la loi est celle du khi-deux. μ connue : combien de ddl ?', 'pchisq(Q_obs, df = n) ; rejet si p &lt; α.'],
        valeurs: ['Q_obs', 'p_value_less'],
        ex: 'p ≈ 0,0192 &lt; 0,05 : reject_H0 = 1. Au risque 5 %, la variance est significativement inférieure à 100. Même décision qu\'avec la valeur critique : 19,93 &lt; 22,47.' } },
      scene: (S, r) => {
        const p = r.R.p_value_less ?? (r.repondu ? V1.pg : null), gauche = !fini(p) || p < 0.5;
        return chi35(S, { stat: r.R.Q_obs ?? V1.Y, aire: fini(p) ? [gauche ? [0, V1.Y] : [V1.Y, 76]] : [],
          textes: fini(p) ? [[gauche ? 9 : 52, 0.3, `p = ${virg(p, 4)}`, VIOLET, 17]] : [], anim: r.anim && fini(r.R.p_value_less) });
      } },

    { titre: 'Ta fonction',
      cours: [
        { texte: '<p>R n\'a <b>pas</b> de fonction toute faite pour ce test : celle du paquet TeachingDemos (niveau suivant) <b>estime</b> la moyenne, même quand l\'énoncé la donne. On écrit donc la sienne.</p>'
            + '<p>Rappel du monde 5 : une fonction de test prend les données et les paramètres en arguments, choisit la p-valeur selon <code>alternative</code>, et renvoie une liste. Dans la fonction, la statistique s\'appelle <code>Y_obs</code>. Les trois p-valeurs :</p>'
            + H.table(['alternative', 'H₁', 'p-valeur'], [['"less"', 'σ² &lt; σ₀²', '<code>pchisq(Y_obs, df = n)</code>'],
              ['"greater"', 'σ² &gt; σ₀²', '<code>pchisq(Y_obs, df = n, lower.tail = FALSE)</code>'], ['"two.sided"', 'σ² ≠ σ₀²', '2 × la plus petite des deux']]),
          faire: 'Regarde chaque cas sur la loi de Y.', action: { bascule: ['"less"', '"greater"', '"two.sided"'] },
          apres: ['<p>L\'aire à gauche de 19,93 : p = 0,0192.</p>', '<p>L\'aire à droite (<code>lower.tail = FALSE</code>) : p = 0,981. De petits écarts ne plaident pas pour σ² &gt; 100.</p>', '<p>Deux fois la plus petite aire : p = 2 × 0,0192 = 0,0384.</p>'],
          scene: (S, c) => chi35(S, { stat: V1.Y, statNom: 'Y_obs = 19,93', aire: c.choix === 1 ? [[V1.Y, 76]] : [[0, V1.Y]],
            textes: [[c.choix === 1 ? 52 : 9, 0.3, `p = ${virg([V1.pg, V1.pd, V1.pbi][c.choix ?? 0], 4)}`, VIOLET, 17]] }) }
      ],
      q: { p: 'Complète ta fonction <code>test_variance_mu_connue</code>. L\'appel de la fin essaie la branche "less".', r: {
        depart: SRC_FONCTION.replace('test_variance_mu_connue <- function(x, mu, sigma0_carre, alternative = "two.sided") {', 'test_variance_mu_connue <- ___ {')
          .replace('if (alternative == "less") {', 'if (___) {').replace('return(invisible(list(statistic = Y_obs, df = n, p.value = p_val)))', 'return(___)') + '\n' + APPEL_LESS,
        choix: [
          ['function(x, mu, sigma0_carre, alternative = "two.sided")', ['function(x, sigma0_carre, alternative = "two.sided")', 'mu manque dans les arguments : R refuse l\'appel (« unused argument (mu = 50) »), et la fonction ne saurait pas de quelle valeur mesurer les écarts.'],
            ['function(x, mu, alternative = "two.sided")', 'sigma0_carre manque : R refuse l\'appel (« unused argument (sigma0_carre = 100) »).']],
          ['alternative == "less"', ['alternative = "less"', 'Un seul = n\'est pas une comparaison : dans un if, R refuse (erreur de syntaxe). Pour comparer, ==.'],
            ['alternative == less', 'Sans guillemets, R cherche un objet nommé less, qui n\'existe pas : erreur.']],
          ['invisible(list(statistic = Y_obs, df = n, p.value = p_val))', ['c(Y_obs, n, p_val)', 'Un vecteur sans noms : on ne pourrait pas lire la p-valeur avec $p.value. On renvoie une liste nommée (invisible : elle ne s\'affiche pas une 2e fois).'],
            ['p_val', 'La fonction ne renverrait qu\'un nombre : on perd la statistique et les ddl.']]
        ],
        indices: ['Rappel du monde 5 : tous les arguments dans function(…), une comparaison avec == dans le if, une liste nommée à la fin.', 'function(x, mu, sigma0_carre, alternative = "two.sided") ; alternative == "less".'],
        ex: 'La fonction affiche Y obs = 19,93, 35 ddl et p = 0,0192 : le calcul à la main, en une ligne. Les cat() font l\'affichage, invisible(list(…)) renvoie les résultats sans les répéter.' } },
      scene: (S, r) => r.repondu ? console6(S, sortieFonction(APPEL_LESS, '0.01920886'), { taille: 12, y: 70, ligne: 4, titre: 'Console R · ta fonction' }) : chi35(S, { stat: V1.Y, statNom: 'Y_obs = 19,93' }) },

    { titre: 'Bilatéral : deux bornes',
      cours: [
        { texte: '<p>H₁ : σ² ≠ σ₀² : on rejette si la statistique est trop petite <b>ou</b> trop grande, avec α/2 dans chaque queue.</p>'
            + '<p>Mais la loi du khi-deux n\'est <b>pas symétrique</b> : la borne de droite n\'est pas l\'opposée de celle de gauche. On calcule deux quantiles, <code>qchisq(alpha/2, df = n)</code> et <code>qchisq(1-alpha/2, df = n)</code>.</p>'
            + '<p>Exemple : un échantillon <code>x</code> de 50 valeurs tiré dans R, μ = m = 10 connue, H₀ : σ² = 4. Ici la statistique s\'écrit n σ̂² / σ₀², avec σ̂² = <code>mean((x - m)^2)</code> : c\'est la même.</p>',
          faire: 'Exécute.', action: { r: S6B_32, valeurs: ['stat', 'lower', 'upper'] },
          apres: '<p>Bornes 32,36 et 71,42. Le sommet de la courbe est vers 48 : la borne de droite en est bien plus loin que celle de gauche. stat = 46,23 est entre les deux : rejet_H0 = 0, on conserve H₀.</p>',
          scene: (S, c) => { const v = vals(c.R, { stat: V1.xY, lower: V1.xinf, upper: V1.xsup });
            return loi(S, { ...CHI50, stat: c.fait ? v.stat : null, statNom: `stat = ${virg(v.stat, 2)}`, depuis: 50, anim: c.anim,
              rejet: c.fait ? [[0, v.lower], [v.upper, 110]] : [], bornes: c.fait ? [[v.lower, virg(v.lower, 2), ROUGE, 160, -36], [v.upper, virg(v.upper, 2), ROUGE, 160, 36]] : [] }); } },
        { texte: '<p>La p-valeur bilatérale : on prend l\'aire de la queue <b>du côté de la statistique</b>, la plus petite des deux, et on la double.</p>'
            + APD.f('p = 2 × min( P(Y ≤ y<sub>obs</sub>) ; P(Y ≥ y<sub>obs</sub>) )'),
          faire: 'Regarde les deux queues.', action: { bascule: ['à gauche', 'à droite'] },
          apres: ['<p>Pour l\'exemple x : à gauche de 46,23, l\'aire vaut 0,375.</p>', '<p>À droite, 0,625. La plus petite est 0,375 : p = 2 × 0,375 = 0,750, bien plus que 0,05.</p>'],
          scene: (S, c) => loi(S, { ...CHI50, stat: V1.xY, statNom: 'stat = 46,23', aire: c.choix === 1 ? [[V1.xY, 110]] : [[0, V1.xY]],
            textes: [[c.choix === 1 ? 80 : 25, 0.35, c.choix === 1 ? 'à droite : 0,625' : 'à gauche : 0,375', VIOLET, 16]] }) }
      ],
      q: { p: 'Retour à <code>exo1</code>, en bilatéral (H₁ : σ² ≠ 100). Complète la branche bilatérale de ta fonction, et l\'appel.', r: {
        depart: SRC_FONCTION.replace('p_val <- 2 * min(', 'p_val <- 2 * ___(') + '\ntest_variance_mu_connue(x = exo1, mu = 50, sigma0_carre = 100, alternative = ___)',
        choix: [
          ['min', ['max', 'Deux fois la plus grande aire : R trouve 1,96, plus grand que 1 : ce n\'est pas une probabilité.'],
            ['sum', 'Les deux aires font 1 en tout : 2 × 1 = 2, ce n\'est pas une p-valeur.']],
          ['"two.sided"', ['"less"', '"less" fait le test unilatéral (p = 0,0192). H₁ : σ² ≠ 100 est bilatérale : "two.sided".'],
            ['"greater"', '"greater" teste σ² &gt; 100 : p = 0,981. Ici H₁ : σ² ≠ 100.']]
        ],
        indices: ['On double l\'aire de la queue où tombe Y_obs : la plus petite des deux.', 'Bilatéral : alternative = "two.sided".'],
        ex: 'p = 0,0384 &lt; 0,05 : en bilatéral aussi, on rejette H₀. (Y_obs = 19,93 est sous la borne de gauche, 20,57.)' } },
      scene: (S, r) => r.repondu
        ? console6(S, sortieFonction('test_variance_mu_connue(x = exo1, mu = 50, sigma0_carre = 100, alternative = "two.sided")', '0.03841772'), { taille: 12, y: 70, ligne: 4, titre: 'Console R · ta fonction' })
        : chi35(S, { stat: V1.Y, rejet: [[0, V1.binf], [V1.bsup, 76]], bornes: [[V1.binf, '20,57', ROUGE, 175, -40], [V1.bsup, '53,20', ROUGE, 175, 30]] }) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais tester une variance quand la moyenne est connue, et tu as ta propre fonction pour le faire.'
        + H.cle('μ connue : <code>Q_obs &lt;- sum_sq_known_mean / sigma0_sq</code>, avec <code>sum((exo1-50)^2)</code>, suit sous H₀ la loi du khi-deux à <b>n</b> ddl (rien n\'est estimé) ; σ₀² est une <b>variance</b>. '
          + 'p-valeur : <code>pchisq(Q_obs, df = n)</code> si H₁ : σ² &lt; σ₀², <code>lower.tail = FALSE</code> si σ² &gt; σ₀², <code>2 * min(…, …)</code> en bilatéral ; '
          + 'bornes <code>qchisq(alpha/2, df = n)</code> et <code>qchisq(1-alpha/2, df = n)</code>, pas symétriques. '
          + 'Pas de fonction dans R : <code>test_variance_mu_connue(x = exo1, mu = 50, sigma0_carre = 100, alternative = "less")</code>, la tienne.'),
      scene: (S) => chi35(S, { stat: V1.Y, rejet: [[0, V1.q05]], bornes: [[V1.q05, '22,47', ROUGE, 160, 40]] }) }
  ]
});

/* =====================================================================
   m6-n2 · Une variance, moyenne inconnue.
   Tout le code juste est celui des supports, tel quel.
   Source : S6b, partie 4 (cellule 16 : set.seed(33), x <- rnorm(50, mean = 10, sd = 2.4), n, sigma0_sq <- 4,
   sigma2_hat <- var(x), stat <- (n - 1) * sigma2_hat / sigma0_sq, lower et upper à n − 1 ddl, c(…, rejet_H0)) ; S7, exercice 2
   (data_exo2, cellule 27 ; TeachingDemos::sigma.test(data_exo2, sigmasq = 4, alternative = "two.sided", conf.level = 0.95),
   cellule 32 ; test_exo2 et la lecture de $estimate, $statistic, $parameter, $p.value, cellule 34).
   Vérifié avec Rscript 4.6.1 : exemple x : sigma2_hat = 4,150193, stat = 50,83987, bornes (49 ddl) 31,554916 et 70,222414,
   rejet 0 ; pièges : n × … → 51,87742 ; sd → 24,95573 ; ÷ sqrt(sigma0_sq) → 101,6797 ; lower à n ddl 32,35736 ;
   upper qchisq(1-alpha) 66,33865 ; qchisq(alpha/2) 31,55492. data_exo2 (sigma.test recopié de TeachingDemos en R de base) :
   X-squared = 11.223, df = 30, p-value = 0.001461, intervalle 0,9555582 2,6735757, variance 1,49638 ; pièges sigma = 4 →
   X-squared 2,805713, p = 6,608403e-11 ; mu = 4 (ignoré, σ² = 1) → p = 0,07901823 ; t.test → p = 1,25256e-07.
   exo1 : μ connue → p = 0,01920886 ; moyenne estimée → p = 0,009448067 (nombres affichés seulement, sans code).
   À vérifier dans webR : les lignes TeachingDemos::sigma.test (paquet absent en local).
   ===================================================================== */
const V2 = { stat: 11.22285, binf: 16.79077, bsup: 46.97924, p: 0.001461114, xstat: 50.83987, xinf: 31.554916, xsup: 70.222414 };
const PRELUDE2 = [SRC_ALPHA, SRC_EXO2].join('\n');
const ECARTS2 = { centre: 1.51, de: -2, a: 4.5, grad: [-2, -1, 0, 1, 2, 3, 4], label: 'm̂ = mean(data_exo2) = 1,51', titre: 'les 31 valeurs de data_exo2, dans l\'ordre' };
const CHI30 = { f: chi(30), de: 0, a: 62, grad: [0, 10, 20, 30, 40, 50, 60], titre: 'valeurs de la statistique si H₀ est vraie : χ² à 30 ddl' };
const CHI49 = { f: chi(49), de: 0, a: 100, grad: [0, 20, 40, 60, 80, 100], titre: 'χ² à 49 ddl' };
const SORTIE_EXO2 = ['> TeachingDemos::sigma.test(data_exo2, sigmasq = 4, alternative = "two.sided", conf.level = 0.95)', '', '    One sample Chi-squared test for variance', '', 'data:  data_exo2',
  'X-squared = 11.223, df = 30, p-value = 0.001461', 'alternative hypothesis: true variance is not equal to 4', '95 percent confidence interval:', ' 0.9555582 2.6735757',
  'sample estimates:', 'var of data_exo2 ', '         1.49638 '];
const S6B_33 = 'set.seed(33)\nx <- rnorm(50, mean = 10, sd = 2.4)\nn <- length(x)\nsigma0_sq <- 4\n\n';

const SCRIPT2 = [
  [-1, 'alpha <- 0.05'], [-1, 'data_exo2 <- c(1.16, 2.7, …, 1.23)'],
  [1, '# exemple : set.seed(33) ; x <- rnorm(50, mean = 10, sd = 2.4)'], [1, 'sigma2_hat <- var(x)'], [1, 'stat <- (n - 1) * sigma2_hat / sigma0_sq'],
  [2, 'lower <- qchisq(alpha/2, df = n - 1)'], [2, 'upper <- qchisq(1-alpha/2, df = n - 1)'],
  [3, 'TeachingDemos::sigma.test(data_exo2, sigmasq = 4,'], [3, '  alternative = "two.sided", conf.level = 0.95)'],
  [4, 'test_exo2$estimate ; test_exo2$statistic ; test_exo2$parameter ; test_exo2$p.value']
];
const panneau2 = fabriquePanneau(SCRIPT2, [[-1, 'σ₀²', '4'], [1, 'stat (exemple x)', '50,84'], [2, 'bornes (49 ddl)', '31,55 et 70,22'],
  [3, 'sigma.test (data_exo2)', 'p = 0,001461'], [4, 'variance estimée', '1,50']], 'Le test', 'H₀ : σ² = 4 · H₁ : σ² ≠ 4 · α = 5 %');

JEU.niveau('m6-n2', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE2, paquets: ['TeachingDemos'] },
  description: 'Les écarts des valeurs à leur moyenne, la loi du khi-deux à n − 1 ddl, puis la sortie de sigma.test',
  astuce: 'Choisis le code dans les menus : il tourne pour de vrai dans R (▶ Exécuter, gratuit). Seul « Vérifier » compte. À droite, ton script se construit.',
  panneau: panneau2,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Nouvel échantillon : <b>31 valeurs</b> d'une loi normale, dans le vecteur <code>data_exo2</code>. Cette fois, <b>la moyenne μ est inconnue</b> : l'énoncé ne la donne pas.
        ${APD.f('H<sub>0</sub> : σ² = 4 &nbsp; contre &nbsp; H<sub>1</sub> : σ² ≠ 4, &nbsp; au risque α = 5 %')}
        <p>Ta mission : adapter le test du niveau précédent à une moyenne inconnue (statistique, degrés de liberté), d'abord sur un échantillon <code>x</code> tiré dans R, puis faire le test de <code>data_exo2</code> en une ligne avec la fonction <code>sigma.test</code>, et lire sa sortie.</p>
        <p>Sur la scène, sans μ, on mesure les écarts à la seule moyenne qu'on a : celle des données, m̂ = 1,51.</p>`,
      scene: (S, r) => ecarts(S, EXO2, { ...ECARTS2, anim: r.anim }) },

    { titre: 'La statistique',
      cours: [
        { texte: '<p>μ est inconnue : on la remplace par son estimation m̂ = <code>mean(x)</code>. La variance s\'estime alors en divisant par <b>n − 1</b> : c\'est exactement <code>var(x)</code>.</p>'
            + APD.f(`σ̂² = ${APD.frac('1', 'n − 1')} Σ (x<sub>i</sub> − m̂)²`)
            + '<p>La statistique devient :</p>'
            + APD.f(`${APD.frac('Σ (x<sub>i</sub> − m̂)²', 'σ<sub>0</sub>²')} = ${APD.frac('(n − 1) σ̂²', 'σ<sub>0</sub>²')}`),
          faire: 'Compare les deux cas.', action: { bascule: ['μ connue', 'μ inconnue'] },
          apres: ['<p>μ connue (niveau précédent) : la somme des carrés des écarts à μ, divisée par σ₀². Autrement dit n σ̂² / σ₀², avec σ̂² = moyenne des carrés des écarts à μ.</p>',
            '<p>μ inconnue : les écarts à m̂, et σ̂² = <code>var(x)</code>, qui divise par n − 1. Donc (n − 1) × <code>var(x)</code> redonne la somme des carrés, et on divise par σ₀².</p>'],
          scene: (S, c) => S.dessine(carte(70, 80, 360, 200, 'μ connue', ['n σ̂² / σ₀²', ['σ̂² = mean((x - m)^2)', 15, GRIS]], { bord: c.choix === 0 ? ROSE : '#d6deee', ep: c.choix === 0 ? 4 : 2, pas: 60 })
            + carte(470, 80, 360, 200, 'μ inconnue', ['(n − 1) σ̂² / σ₀²', ['σ̂² = var(x)', 15, GRIS]], { bord: c.choix === 1 ? ROSE : '#d6deee', ep: c.choix === 1 ? 4 : 2, pas: 60 })) }
      ],
      q: { p: 'Exemple : <code>x</code>, 50 valeurs tirées dans R, moyenne inconnue, H₀ : σ² = 4. Complète la statistique.', r: {
        depart: S6B_33 + 'sigma2_hat <- ___(x)\nstat <- (___) * sigma2_hat / ___\nstat',
        choix: [
          ['var', ['sd', 'sd est l\'écart-type, la racine de la variance : la statistique porte sur la variance. R trouverait 24,96.']],
          ['n - 1', ['n', 'var divise déjà par n − 1 : il faut remultiplier par n − 1 pour retrouver la somme des carrés. Avec n, R trouve 51,88.']],
          ['sigma0_sq', ['sqrt(sigma0_sq)', 'σ₀² = 4 est une variance ; sa racine, 2, est l\'écart-type. En divisant par 2, R trouve 101,68.']]
        ],
        indices: ['(n − 1) × la variance estimée, divisée par la variance de H₀.', 'var(x) divise par n − 1 ; sigma0_sq = 4.'],
        valeurs: ['stat', 'sigma2_hat'],
        ex: 'stat ≈ 50,84, avec une variance estimée de 4,15. Reste à la comparer à la bonne loi.' } },
      scene: (S, r) => loi(S, { ...CHI49, stat: r.R.stat ?? (r.repondu ? V2.xstat : null), statNom: `stat = ${virg(r.R.stat ?? V2.xstat, 2)}`, depuis: 49 }) },

    { titre: 'La loi : n − 1 ddl',
      cours: [
        { texte: H.def('Théorème.', 'Si X suit N(m, σ²) et si H₀ : σ² = σ₀² est vraie, alors (n − 1) σ̂² / σ₀² suit la loi du khi-deux à <b>n − 1</b> degrés de liberté.')
            + '<p>Pourquoi n − 1 et pas n : la moyenne m̂ a été calculée <b>avec les mêmes données</b>. Les écarts à m̂ ne sont plus libres : leur somme vaut toujours 0, donc le dernier est imposé par les autres. On perd un degré de liberté.</p>',
          faire: 'Regarde les écarts à la moyenne de data_exo2.', action: { bascule: ['les écarts à m̂'] },
          apres: ['<p>Les écarts positifs (en rose) compensent exactement les écarts négatifs (en bleu) : leur somme vaut 0. Au niveau précédent, μ était donnée : rien n\'était estimé, n ddl.</p>'],
          scene: (S) => ecarts(S, EXO2, { ...ECARTS2, barres: true, note: 'somme des écarts à m̂ = 0' }) },
        { texte: '<p>Pour l\'exemple <code>x</code> (50 valeurs), les bornes du test bilatéral à 5 % dépendent des ddl.</p>',
          faire: 'Compare 49 et 50 ddl.', action: { bascule: ['n − 1 = 49 ddl', 'n = 50 ddl'] },
          apres: ['<p>49 ddl : bornes 31,55 et 70,22. C\'est la bonne loi.</p>', '<p>50 ddl : 32,36 et 71,42. Les bornes bougent : avec le mauvais nombre de ddl, la décision peut changer.</p>'],
          scene: (S, c) => { const k = c.choix === 1 ? 50 : 49, bi = c.choix === 1 ? 32.357364 : V2.xinf, bs = c.choix === 1 ? 71.420195 : V2.xsup;
            return loi(S, { f: chi(k), de: 0, a: 100, grad: [0, 20, 40, 60, 80, 100], titre: `χ² à ${k} ddl`, stat: V2.xstat, statNom: 'stat = 50,84',
              rejet: [[0, bi], [bs, 100]], bornes: [[bi, virg(bi, 2), ROUGE, 160, -36], [bs, virg(bs, 2), ROUGE, 160, 36]] }); } }
      ],
      q: { p: 'Toujours sur <code>x</code> : complète les bornes du test bilatéral à 5 %.', r: {
        depart: S6B_33 + 'sigma2_hat <- var(x)\nstat <- (n - 1) * sigma2_hat / sigma0_sq\nlower <- qchisq(alpha/2, df = ___)\nupper <- qchisq(___, df = n - 1)\n\n'
          + 'c(variance_estimee = sigma2_hat,\n  chi2_observe = stat,\n  borne_inf = lower,\n  borne_sup = upper,\n  rejet_H0 = stat < lower || stat > upper)',
        choix: [
          ['n - 1', ['n', 'μ a été estimée par la moyenne des données : on perd un ddl. Avec n, la borne de gauche devient 32,36.']],
          ['1-alpha/2', ['1-alpha', 'Bilatéral : α/2 de chaque côté. Avec 1 − α, R trouve 66,34 : la borne d\'un test unilatéral à droite.'],
            ['alpha/2', 'alpha/2 redonne la borne de gauche (31,55). La borne de droite laisse α/2 à sa droite : 1 − α/2.']]
        ],
        indices: ['La moyenne est estimée : n − 1 ddl. La borne de droite laisse α/2 au-delà.', 'qchisq(alpha/2, df = n - 1) et qchisq(1-alpha/2, df = n - 1).'],
        valeurs: ['stat', 'lower', 'upper'],
        ex: 'Bornes 31,55 et 70,22 ; stat = 50,84 est entre les deux : rejet_H0 = 0, on conserve H₀ pour x.' } },
      scene: (S, r) => { const bi = r.R.lower ?? (r.repondu ? V2.xinf : null), bs = r.R.upper ?? V2.xsup;
        return loi(S, { ...CHI49, stat: V2.xstat, statNom: 'stat = 50,84', depuis: 49,
          rejet: fini(bi) ? [[0, bi], [bs, 100]] : [], bornes: fini(bi) ? [[bi, virg(bi, 2), ROUGE, 160, -36], [bs, virg(bs, 2), ROUGE, 160, 36]] : [] }); } },

    { titre: 'La fonction : sigma.test',
      cours: [
        { texte: '<p>Ce test existe tout fait, dans le paquet <b>TeachingDemos</b> : <code>sigma.test</code>. Elle estime la moyenne (n − 1 ddl), comme ici. On peut l\'appeler sans charger le paquet, en écrivant <code>TeachingDemos::sigma.test</code>.</p>'
            + '<p>Ses arguments :</p>',
          faire: 'Clique sur chaque argument.', action: { bascule: ['les données', 'sigmasq', 'alternative', 'conf.level'] },
          apres: ['<p>Le vecteur des valeurs, en premier.</p>', '<p><code>sigmasq</code> (pour <i>sigma squared</i>, sigma au carré) : la <b>variance</b> σ₀² de H₀. Attention, <code>sigma</code> serait l\'écart-type.</p>',
            '<p><code>alternative</code> : <code>"two.sided"</code> (par défaut), <code>"less"</code> ou <code>"greater"</code>.</p>', '<p><code>conf.level</code> : le niveau de l\'intervalle de confiance, 0,95 par défaut.</p>'],
          scene: (S, c) => S.dessine(carte(150, 90, 600, 200, 'TeachingDemos::sigma.test(', [['données,', 17, c.choix === 0 ? ROSE : ENCRE], ['sigmasq = variance de H₀,', 17, c.choix === 1 ? ROSE : ENCRE],
            ['alternative = …, conf.level = …)', 17, c.choix >= 2 ? ROSE : ENCRE]], { pas: 40 })) }
      ],
      q: { p: 'Fais le test de <code>data_exo2</code> (H₀ : σ² = 4, bilatéral) en une ligne.', r: {
        depart: '___(\n  data_exo2,\n  ___ = 4,\n  alternative = "two.sided",\n  conf.level = 0.95\n)',
        choix: [
          ['TeachingDemos::sigma.test', ['t.test', 'Rappel : t.test teste une moyenne (ici μ = 0) ; il ignore sigmasq sans rien dire. R donne p = 1,3 × 10⁻⁷ : la réponse à une autre question.'],
            ['var.test', 'var.test compare deux variances : avec un seul échantillon, R plante (« argument "y" is missing »).']],
          ['sigmasq', ['sigma', 'sigma est l\'écart-type : sigma = 4 veut dire σ² = 16. R teste alors σ² = 16 (X-squared = 2,81, p = 6,6 × 10⁻¹¹).'],
            ['mu', 'sigma.test n\'a pas d\'argument mu : il est ignoré sans erreur, et la variance testée reste celle par défaut, σ² = 1 (p = 0,079). Piège silencieux.']]
        ],
        indices: ['La fonction du paquet TeachingDemos pour une variance, et l\'argument qui donne σ₀² (une variance).', 'TeachingDemos::sigma.test(…, sigmasq = 4, …).'],
        ex: 'X-squared = 11,22, df = 30, p = 0,001461 &lt; 0,05 : on rejette H₀.' } },
      scene: (S, r) => r.repondu ? console6(S, SORTIE_EXO2, { taille: 12, ligne: 5, titre: 'Console R · sigma.test' }) : ecarts(S, EXO2, ECARTS2) },

    { titre: 'Lire la sortie',
      cours: [
        { texte: '<p>La sortie de <code>sigma.test</code> sur <code>data_exo2</code>. Chaque morceau a un sens.</p>',
          faire: 'Clique sur chaque morceau.', action: { bascule: ['X-squared', 'df', 'p-value', 'intervalle', 'var of data_exo2'] },
          apres: ['<p><b>X-squared = 11.223</b> : la statistique (n − 1) σ̂² / σ₀².</p>',
            '<p><b>df = 30</b> : les degrés de liberté, n − 1. La moyenne a été estimée.</p>',
            '<p><b>p-value = 0.001461</b> : la p-valeur, bilatérale (la ligne suivante dit « not equal to 4 »).</p>',
            '<p><b>95 percent confidence interval</b> : un intervalle de confiance à 95 % pour la variance σ². On ne s\'en sert pas pour la décision ici.</p>',
            '<p><b>var of data_exo2 = 1.49638</b> : la variance estimée σ̂², c\'est-à-dire <code>var(data_exo2)</code>.</p>'],
          scene: (S, c) => console6(S, SORTIE_EXO2, { taille: 12, titre: 'Console R · sigma.test',
            zone: [[5, 0, 18], [5, 20, 7], [5, 29, 18], [8, 0, 20], [11, 0, 16]][c.choix ?? 0] }) },
        { texte: '<p>Le résultat se range dans un objet ; chaque morceau se lit avec <code>$</code> : <code>$estimate</code> (la variance estimée), <code>$statistic</code>, <code>$parameter</code> (les ddl), <code>$p.value</code>. <code>unname</code> retire le nom collé au nombre.</p>',
          faire: 'Exécute.', action: { r: 'test_exo2 <- TeachingDemos::sigma.test(\n  data_exo2, sigmasq = 4, alternative = "two.sided"\n)\n\nc(\n  sample_variance = unname(test_exo2$estimate),\n  statistic = unname(test_exo2$statistic),\n  df = unname(test_exo2$parameter),\n  p_value = test_exo2$p.value\n)' },
          apres: '<p>1,496 ; 11,22 ; 30 ; 0,001461. Avec <code>$p.value</code>, la décision s\'écrit comme à la main.</p>',
          scene: (S) => console6(S, SORTIE_EXO2, { taille: 12, titre: 'Console R · sigma.test', ligne: 5 }) }
      ],
      q: { p: 'Que conclure du test sur <code>data_exo2</code>, au risque 5 % ?', colonne: true, o: [
        ['On rejette H₀ : la variance diffère de 4 (p = 0,0015). Il y a 31 valeurs.', true, 'p = 0,001461 &lt; 0,05 : rejet. df = 30 = n − 1, donc n = 31.'],
        ['On rejette H₀, et il y a 30 valeurs, puisque df = 30.', false, 'df = n − 1 quand la moyenne est estimée : 30 ddl, c\'est 31 valeurs.'],
        ['On conserve H₀, car X-squared = 11,22 est plus petit que df = 30.', false, 'On ne compare pas la statistique aux ddl, mais aux bornes (16,79 et 46,98), ou la p-valeur à α. Ici 11,22 &lt; 16,79 : rejet.']] },
      scene: (S) => loi(S, { ...CHI30, stat: V2.stat, statNom: 'X-squared = 11,22', rejet: [[0, V2.binf], [V2.bsup, 62]],
        bornes: [[V2.binf, '16,79', ROUGE, 175, -30], [V2.bsup, '46,98', ROUGE, 175, 30]] }) },

    { titre: 'μ connue ou inconnue ?',
      cours: [
        { texte: '<p>Les deux tests ne donnent pas la même réponse. Exemple : les 35 valeurs <code>exo1</code>, H₀ : σ² = 100, H₁ : σ² &lt; 100.</p>',
          faire: 'Compare les deux calculs.', action: { bascule: ['μ = 50 connue', 'moyenne estimée'] },
          apres: ['<p>Avec μ = 50 (ta fonction, 35 ddl) : p = 0,0192.</p>',
            '<p>En estimant la moyenne (34 ddl) : p = 0,0094. Ce ne sont pas les mêmes calculs. La règle : <b>si l\'énoncé donne μ</b>, on l\'utilise (ta fonction, n ddl) ; <b>sinon</b>, on l\'estime (<code>sigma.test</code>, n − 1 ddl). <code>sigma.test</code> estime toujours la moyenne.</p>'],
          scene: (S, c) => barres(S, [[0.01920886, 'μ = 50 connue (n ddl)', ROSE, '0,0192'], [0.009448067, 'moyenne estimée (n − 1 ddl)', BLEU, '0,0094']].slice(0, (c.choix ?? 0) + 1), { echelle: 11000, largeur: 200, x0: 120, x1: 780 }) }
      ],
      q: { p: 'Pour <code>exo1</code>, l\'énoncé donne <b>μ = 50</b>, et on teste H₀ : σ² = 100 contre σ² &lt; 100. Quel appel ?', colonne: true, o: [
        ['<code>test_variance_mu_connue(x = exo1, mu = 50, sigma0_carre = 100, alternative = "less")</code>', true, 'μ est donnée : on l\'utilise, loi du khi-deux à n = 35 ddl. C\'est ta fonction.'],
        ['<code>TeachingDemos::sigma.test(exo1, sigmasq = 100, alternative = "less")</code>', false, 'sigma.test estime la moyenne (34 ddl) et n\'utilise pas μ = 50 : on jette une information donnée par l\'énoncé.'],
        ['<code>TeachingDemos::sigma.test(exo1, sigma = 100, alternative = "less")</code>', false, 'Double erreur : la moyenne est estimée, et sigma = 100 veut dire σ² = 10 000.'],
        ['<code>test_variance_mu_connue(x = exo1, mu = mean(exo1), sigma0_carre = 100, alternative = "less")</code>', false, 'mean(exo1) est une estimation, pas μ = 50. Et ta fonction garderait n ddl alors qu\'une moyenne estimée en fait perdre un.']] },
      scene: (S) => S.dessine(carte(80, 70, 340, 230, 'μ donnée par l\'énoncé', ['ta fonction', 'sum((x - mu)^2) / sigma0_carre', 'khi-deux à n ddl'], { bord: ROSE, ep: 3, pas: 44 })
        + carte(480, 70, 340, 230, 'μ inconnue', ['sigma.test(x, sigmasq = …)', '(n - 1) * var(x) / sigma0_sq', 'khi-deux à n − 1 ddl'], { bord: BLEU, ep: 3, pas: 44 })) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais tester une variance quand la moyenne est inconnue, à la main et avec sigma.test.'
        + H.cle('μ inconnue : <code>sigma2_hat &lt;- var(x)</code>, <code>stat &lt;- (n - 1) * sigma2_hat / sigma0_sq</code> suit, sous H₀, la loi du khi-deux à <b>n − 1</b> ddl (la moyenne est estimée) ; '
          + 'bornes <code>qchisq(alpha/2, df = n - 1)</code> et <code>qchisq(1-alpha/2, df = n - 1)</code>. '
          + 'Tout fait : <code>TeachingDemos::sigma.test(data_exo2, sigmasq = 4, alternative = "two.sided", conf.level = 0.95)</code> ; <b>sigmasq</b> est la variance (sigma, l\'écart-type) ; '
          + 'on lit <code>$estimate</code>, <code>$statistic</code>, <code>$parameter</code> (ddl), <code>$p.value</code>. μ donnée : ta fonction, n ddl.'),
      scene: (S) => loi(S, { ...CHI30, stat: V2.stat, statNom: 'X-squared = 11,22', rejet: [[0, V2.binf], [V2.bsup, 62]],
        bornes: [[V2.binf, '16,79', ROUGE, 175, -30], [V2.bsup, '46,98', ROUGE, 175, 30]] }) }
  ]
});

/* =====================================================================
   m6-n3 · Deux variances.
   Tout le code juste est celui des supports, tel quel.
   Source : S6b, partie 5 (cellule 18 : set.seed(36), x1 <- rnorm(30, mean = 10, sd = 2), x2 <- rnorm(35, mean = 12, sd = 3),
   var.test(x1, x2, alternative = "two.sided") ; cellule 19 : F_obs, df1, df2, c(F_observe, borne_inf = qf(alpha/2, df1, df2),
   borne_sup = qf(1-alpha/2, df1, df2)) ; propriété F(n1−1 ; n2−1 ; p) = 1 / F(n2−1 ; n1−1 ; 1 − p)) ; S7, exercice 3
   (fil_A, fil_B, round(c(var_A = var(fil_A), var_B = var(fil_B)),3), var.test(fil_A, fil_B, alternative = "greater",
   ratio = 1, conf.level = 0.90)) et exercice 4, question 1 (variance_test_exo5 <- var.test(ech1, ech2, "two.sided", …)).
   Écart : S6b « Calcul explicite » affiche F_observe = 0,4004587 (autre état du générateur) : le code, réexécuté, donne
   0,5543541, la valeur de var.test. S7 ex. 3 arrondit les variances à 0,005 et 0,002 (F exact 2,398, et non 2,5).
   Vérifié avec Rscript 4.6.1 : x1 / x2 : variances 4,0076033 et 7,2293200, F = 0,5543541, ddl 29 et 34, bornes 0,484905 et
   2,020678 ; var.test : « F = 0.55435, num df = 29, denom df = 34, p-value = 0.1087 » ; pièges F : sd(x1)/var(x2) = 0,276914,
   var(x1) − var(x2) = −3,221717, var(x1)/sd(x2) = 1,490514 ; bornes : qf(alpha) 0,5459 ; qf(1-alpha) 1,802 ; df1 = 30 →
   0,4893 et 2,0118. fil : 0,005 et 0,002 (arrondis) ; var.test "greater" p = 0,006387 ("less" 0,9936134 ; "two.sided"
   0,01277327 ; fil_B puis fil_A 0,9936134 ; un échantillon deux fois 0,5). ech1 / ech2 : F = 2,0709, p = 0,03662 ("greater"
   0,01830843, "less" 0,9816916).
   ===================================================================== */
const V3 = { F: 2.397633, p: 0.006386633, crit10: 1.55904, xF: 0.5543541, xinf: 0.484905, xsup: 2.020678, eF: 2.070878, ep: 0.03661687 };
const PRELUDE3 = [SRC_ALPHA, SRC_FIL_A, SRC_FIL_B, SRC_ECH].join('\n');
const SEL = { de: 0.86, a: 1.16, grad: [0.9, 0.95, 1, 1.05, 1.1, 1.15] };
const deuxSel = (S, anim) => Promise.all([
  points(S, FIL_A, { ...SEL, y: 160, couleur: ROSE, titre: 'fil_A : 40 mesures (mg/L)', moy: [1.0057, 'moyenne 1,006'], anim }),
  points(S, FIL_B, { ...SEL, y: 335, couleur: BLEU, titre: 'fil_B : 33 mesures (mg/L)', moy: [1.052758, 'moyenne 1,053'], anim })]);
const FIS39 = { f: fis(39, 32), de: 0, a: 3.5, grad: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], titre: 'valeurs de F si H₀ est vraie : Fisher (39, 32)' };
const FIS29 = { f: fis(29, 34), de: 0, a: 3, grad: [0, 0.5, 1, 1.5, 2, 2.5, 3], titre: 'valeurs de F si H₀ est vraie : Fisher (29, 34)' };
const FIS31 = { f: fis(31, 36), de: 0, a: 3.5, grad: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], titre: 'valeurs de F si H₀ est vraie : Fisher (31, 36)' };
const S6B_36 = 'set.seed(36)\nx1 <- rnorm(30, mean = 10, sd = 2)\nx2 <- rnorm(35, mean = 12, sd = 3)\n\n';
const SORTIE_V = ['> var.test(x1, x2, alternative = "two.sided")', '', '    F test to compare two variances', '', 'data:  x1 and x2', 'F = 0.55435, num df = 29, denom df = 34, p-value = 0.1087',
  'alternative hypothesis: true ratio of variances is not equal to 1', '95 percent confidence interval:', ' 0.2743406 1.1432222', 'sample estimates:', 'ratio of variances ', '         0.5543541 '];

const SCRIPT3 = [
  [-1, 'alpha <- 0.05'], [-1, 'fil_A <- c(…) ; fil_B <- c(…) ; ech1 <- c(…) ; ech2 <- c(…)'],
  [1, '# exemple : set.seed(36) ; x1 (30 valeurs), x2 (35 valeurs)'], [1, 'F_obs <- var(x1) / var(x2)'],
  [3, 'df1 <- length(x1) - 1'], [3, 'df2 <- length(x2) - 1'], [3, 'c(F_observe = F_obs, borne_inf = qf(alpha/2, df1, df2),'], [3, '  borne_sup = qf(1-alpha/2, df1, df2))'],
  [4, 'variance_test_exo5 <- var.test(ech1, ech2, alternative = "two.sided",'], [4, '  ratio = 1, conf.level = 0.95)'],
  [5, 'var.test(fil_A, fil_B, alternative = "greater", ratio = 1, conf.level = 0.90)']
];
const panneau3 = fabriquePanneau(SCRIPT3, [[1, 'F_obs (x1 / x2)', '0,554'], [2, 'loi (fil)', 'Fisher (39, 32)'], [3, 'bornes (x1 / x2)', '0,485 et 2,021'],
  [4, 'ech1 / ech2', 'p = 0,0366 : rejet'], [5, 'fil_A / fil_B', 'p = 0,006387 : rejet']], 'Les tests', 'H₀ : σ₁² = σ₂²');

JEU.niveau('m6-n3', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE3 },
  description: 'Deux séries de mesures, leurs variances, puis la loi de Fisher avec la statistique F et les zones de rejet',
  astuce: 'Choisis le code dans les menus : il tourne pour de vrai dans R (▶ Exécuter, gratuit). Seul « Vérifier » compte. À droite, ton script se construit.',
  panneau: panneau3,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `On mesure la <b>teneur en sel</b> (en mg/L) de deux séries de production : <code>fil_A</code> (40 mesures) et <code>fil_B</code> (33 mesures). Les deux suivent des lois normales, de moyennes inconnues.
        <p>Sur la scène, la série A semble plus <b>étalée</b>. Est-ce significatif ?</p>
        ${APD.f('H<sub>0</sub> : σ<sub>A</sub>² = σ<sub>B</sub>² &nbsp; contre &nbsp; H<sub>1</sub> : σ<sub>A</sub>² &gt; σ<sub>B</sub>², &nbsp; au risque α = 10 %')}
        <p>Ta mission : construire le test de Fisher (statistique, loi, bornes) sur un exemple tiré dans R, puis faire les tests avec <code>var.test</code> : sur deux séries de résistances, puis sur les teneurs en sel.</p>`,
      scene: (S, r) => deuxSel(S, r.anim) },

    { titre: 'Le rapport des variances',
      cours: [
        { texte: '<p>Pour comparer deux variances, on ne les soustrait pas : on les <b>divise</b>. La statistique de test est le rapport des variances estimées :</p>'
            + APD.f(`F = ${APD.frac('σ̂<sub>1</sub>²', 'σ̂<sub>2</sub>²')}`)
            + '<p>Si H₀ est vraie (variances égales), F est proche de 1. Les variances des teneurs en sel, arrondies à 3 décimales :</p>',
          faire: 'Exécute.', action: { r: 'round(c(var_A = var(fil_A), var_B = var(fil_B)),3)' },
          apres: '<p>0,005 et 0,002 : la variance de A est environ 2,4 fois celle de B (avec les valeurs exactes, 0,004537 / 0,001892 ≈ 2,40 ; les arrondis donneraient 2,5). Loin de 1 ? Il faudra la loi de F.</p>',
          scene: (S, c) => { barres(S, [[0.004536626, 'var(fil_A)', ROSE, c.fait ? '0,005' : '?'], [0.001892127, 'var(fil_B)', BLEU, c.fait ? '0,002' : '?']], { echelle: 50000, largeur: 160, x0: 60, x1: 520 });
            S.dessine(carte(560, 110, 300, 150, 'le rapport', [c.fait ? 'F ≈ 2,40' : 'F = ?', ['(1 si variances égales)', 15, GRIS]], { pas: 44 })); } }
      ],
      q: { p: 'Exemple : deux échantillons tirés dans R, <code>x1</code> (30 valeurs) et <code>x2</code> (35 valeurs). Complète la statistique de Fisher (x1 en haut).', r: {
        depart: S6B_36 + 'F_obs <- ___(x1) ___ ___(x2)\nF_obs',
        choix: [
          ['var', ['sd', 'sd est l\'écart-type : le test porte sur les variances. Avec sd en haut, R trouve 0,277.']],
          ['/', ['-', 'On compare deux variances par leur rapport, pas leur différence : sous H₀, c\'est le rapport qui suit une loi connue. R trouverait −3,22.']],
          ['var', ['sd', 'Il faut une variance en bas aussi : avec sd(x2), R trouve 1,49.']]
        ],
        indices: ['Un rapport de deux variances estimées.', 'var(x1) / var(x2).'],
        valeurs: ['F_obs'],
        ex: 'F ≈ 0,554 : moins que 1, car la variance du haut (4,01) est la plus petite (7,23 en bas).' } },
      scene: (S, r) => { barres(S, [[4.0076033, 'var(x1)', ROSE, '4,01'], [7.22932, 'var(x2)', BLEU, '7,23']], { echelle: 30, largeur: 160, x0: 60, x1: 520 });
        S.dessine(carte(560, 110, 300, 150, 'le rapport', [fini(r.R.F_obs) ? `F_obs = ${virg(r.R.F_obs, 3)}` : r.repondu ? 'F_obs = 0,554' : 'F_obs = ?'], { pas: 44 })); } },

    { titre: 'La loi de Fisher',
      cours: [
        { texte: H.def('Théorème.', 'Deux échantillons indépendants, de lois normales, de tailles n₁ et n₂. Si H₀ : σ₁² = σ₂² est vraie, F = σ̂₁² / σ̂₂² suit la <b>loi de Fisher</b> à (n₁ − 1, n₂ − 1) degrés de liberté.')
            + '<p>Chaque variance estimée fait perdre un ddl (sa moyenne est estimée). Le <b>premier</b> ddl est celui du <b>numérateur</b>. Dans R, la loi de Fisher s\'écrit <code>f</code> : <code>qf(p, df1, df2)</code> pour un quantile. Pour x1 et x2 :</p>',
          faire: 'Calcule les ddl.', action: { r: S6B_36 + 'df1 <- length(x1) - 1\ndf2 <- length(x2) - 1\ndf1\ndf2', valeurs: ['df1', 'df2'] },
          apres: '<p>29 et 34 : F suit la loi de Fisher (29, 34). Elle est positive (un rapport de variances), pas symétrique, avec un sommet près de 1.</p>',
          scene: (S, c) => { const v = vals(c.R, { df1: 29, df2: 34 }); return c.fait ? loi(S, { ...FIS29, f: fis(v.df1, v.df2), titre: `Fisher (${v.df1}, ${v.df2})`, nom: [1.7, 0.7, `Fisher (${v.df1}, ${v.df2})`], anim: c.anim })
            : deuxSel(S, false); } },
        { texte: '<p>L\'ordre compte : Fisher (29, 34) n\'est pas Fisher (34, 29). Si on met x2 en haut, le rapport s\'inverse, et les ddl aussi.</p>',
          faire: 'Compare les deux lois.', action: { bascule: ['Fisher (29, 34)', 'Fisher (34, 29)'] },
          apres: ['<p>La loi de var(x1) / var(x2).</p>', '<p>La loi de var(x2) / var(x1) : une autre courbe.</p>'],
          scene: (S, c) => loi(S, { ...FIS29, ymax: 1.4, f: c.choix === 1 ? fis(34, 29) : fis(29, 34), nom: [1.8, 0.7, c.choix === 1 ? 'Fisher (34, 29)' : 'Fisher (29, 34)'],
            autres: c.vus?.size > 1 ? [{ f: c.choix === 1 ? fis(29, 34) : fis(34, 29) }] : [], titre: 'deux lois de Fisher' }) }
      ],
      q: { p: 'Teneurs en sel : F = <code>var(fil_A) / var(fil_B)</code>, avec 40 mesures dans fil_A et 33 dans fil_B. Quelle est la loi de F sous H₀ ?', colonne: true, o: [
        ['Fisher (39, 32)', true, 'fil_A est au numérateur : 40 − 1 = 39 en premier, puis 33 − 1 = 32.'],
        ['Fisher (32, 39)', false, 'Le premier ddl est celui du numérateur, ici fil_A : Fisher (39, 32).'],
        ['Fisher (40, 33)', false, 'Chaque variance estimée fait perdre un ddl : 40 − 1 et 33 − 1.'],
        ['Student à 71 ddl', false, 'Rappel : Student sert pour les moyennes. Un rapport de deux variances suit une loi de Fisher.']] },
      scene: (S) => loi(S, { ...FIS39, nom: [2, 0.6, 'Fisher (39, 32)'] }) },

    { titre: 'Bilatéral : deux bornes',
      cours: [
        { texte: '<p>H₁ : σ₁² ≠ σ₂² : on rejette si F est trop petit <b>ou</b> trop grand, α/2 de chaque côté. Les bornes sont deux quantiles de la loi de Fisher.</p>'
            + '<p>Une propriété utile : le quantile d\'ordre p de Fisher (n₁ − 1, n₂ − 1) est l\'inverse du quantile d\'ordre 1 − p de Fisher (n₂ − 1, n₁ − 1).</p>'
            + APD.f(`F<sub>n₁−1 ; n₂−1 ; p</sub> = ${APD.frac('1', 'F<sub>n₂−1 ; n₁−1 ; 1−p</sub>')}`),
          faire: 'Regarde les deux bornes.', action: { bascule: ['borne de gauche', 'borne de droite'] },
          apres: ['<p>Elle laisse α/2 = 2,5 % de l\'aire à sa gauche : le quantile d\'ordre α/2.</p>', '<p>Elle laisse α/2 à sa droite : le quantile d\'ordre 1 − α/2. Elle n\'est pas à la même distance de 1 que celle de gauche : la loi n\'est pas symétrique.</p>'],
          scene: (S, c) => loi(S, { ...FIS29, rejet: c.choix === 1 ? [[V3.xsup, 3]] : [[0, V3.xinf]], bornes: c.choix === 1 ? [[V3.xsup, 'ordre 1 − α/2', ROUGE, 160, 40]] : [[V3.xinf, 'ordre α/2', ROUGE, 160, -40]] }) }
      ],
      q: { p: 'Sur x1 et x2, test bilatéral à 5 % : complète les ddl et les bornes.', r: {
        depart: S6B_36 + 'F_obs <- var(x1) / var(x2)\ndf1 <- ___\ndf2 <- length(x2) - 1\n\nc(F_observe = F_obs,\n  borne_inf = qf(___, df1, df2),\n  borne_sup = qf(___, df1, df2))',
        choix: [
          ['length(x1) - 1', ['length(x1)', 'La variance de x1 est estimée avec sa moyenne : on perd un ddl, n₁ − 1.'],
            ['length(x2) - 1', 'df1 est le ddl du numérateur, var(x1) : il vient de x1.']],
          ['alpha/2', ['alpha', 'Bilatéral : α/2 de chaque côté. Avec α, R trouve 0,546, la borne d\'un test unilatéral à gauche.']],
          ['1-alpha/2', ['1-alpha', 'Bilatéral : α/2 à droite. Avec 1 − α, R trouve 1,80, la borne d\'un test unilatéral.'],
            ['alpha/2', 'alpha/2 redonne la borne de gauche. La borne de droite laisse α/2 à sa droite : 1 − α/2.']]
        ],
        indices: ['Les ddl du numérateur viennent de x1 ; chaque borne laisse α/2 au-delà.', 'qf(alpha/2, df1, df2) et qf(1-alpha/2, df1, df2).'],
        valeurs: ['F_obs'],
        ex: 'Bornes 0,485 et 2,021 ; F = 0,554 est entre les deux : on conserve H₀, les variances ne diffèrent pas significativement.' } },
      scene: (S, r) => loi(S, { ...FIS29, stat: V3.xF, statNom: 'F_obs = 0,554', depuis: 1,
        rejet: r.repondu ? [[0, V3.xinf], [V3.xsup, 3]] : [], bornes: r.repondu ? [[V3.xinf, '0,485', ROUGE, 150, -40], [V3.xsup, '2,021', ROUGE, 160, 30]] : [] }) },

    { titre: 'La fonction : var.test',
      cours: [
        { texte: '<p>R fait tout le test avec <code>var.test(x, y, alternative = …)</code>. Elle calcule <code>var(x) / var(y)</code> : le <b>premier</b> échantillon est au numérateur.</p>',
          faire: 'Exécute sur x1 et x2.', action: { r: S6B_36 + 'var.test(x1, x2, alternative = "two.sided")' },
          apres: '<p>F = 0,554, ddl 29 et 34 : les nombres trouvés à la main. Et la p-valeur, 0,109.</p>',
          scene: (S, c) => c.fait ? console6(S, SORTIE_V, { taille: 13, ligne: 5, titre: 'Console R · var.test' }) : loi(S, { ...FIS29, stat: V3.xF, statNom: 'F_obs = 0,554' }) },
        { texte: '<p>Les morceaux de la sortie :</p>',
          faire: 'Clique sur chaque morceau.', action: { bascule: ['F', 'num df', 'denom df', 'p-value', 'ratio of variances'] },
          apres: ['<p><b>F = 0.55435</b> : la statistique, var(x1) / var(x2).</p>', '<p><b>num df = 29</b> : les ddl du numérateur, n₁ − 1.</p>',
            '<p><b>denom df = 34</b> : les ddl du dénominateur, n₂ − 1.</p>', '<p><b>p-value = 0.1087</b> : bilatérale (« not equal to 1 » : le rapport des variances vaut 1 sous H₀). 0,109 &gt; 0,05 : on conserve H₀.</p>',
            '<p><b>ratio of variances</b> : le rapport estimé, égal à F.</p>'],
          scene: (S, c) => console6(S, SORTIE_V, { taille: 13, titre: 'Console R · var.test', zone: [[5, 0, 11], [5, 13, 11], [5, 26, 13], [5, 41, 16], [11, 0, 18]][c.choix ?? 0] }) }
      ],
      q: { p: 'Résistances électriques (en Ω) : <code>ech1</code> (32 valeurs) et <code>ech2</code> (37 valeurs). Test bilatéral à 5 % de H₀ : σ₁² = σ₂². Complète.', r: {
        depart: 'variance_test_exo5 <- ___(\n  ech1, ech2,\n  alternative = ___,\n  ratio = 1,\n  conf.level = 0.95\n)\n\nvariance_test_exo5',
        choix: [
          ['var.test', ['t.test', 'Rappel : t.test compare les moyennes, pas les variances (et ignore ratio).']],
          ['"two.sided"', ['"greater"', '"greater" teste σ₁² &gt; σ₂² (p = 0,018). Ici H₁ : σ₁² ≠ σ₂², bilatérale.'],
            ['"less"', '"less" teste σ₁² &lt; σ₂² (p = 0,98). Ici H₁ est bilatérale.']]
        ],
        indices: ['La fonction des deux variances, et l\'alternative bilatérale.', 'var.test(…, alternative = "two.sided", …).'],
        valeurs: ['variance_test_exo5$p.value'],
        ex: 'F = 2,07, p = 0,0366 &lt; 0,05 : on rejette H₀, les variances des résistances diffèrent. On s\'en souviendra au niveau suivant.' } },
      scene: (S, r) => loi(S, { ...FIS31, stat: V3.eF, statNom: 'F = 2,07', depuis: 1, rejet: [[0, 0.4966146], [1.977786, 3.5]],
        bornes: [[0.4966146, '0,497', ROUGE, 150, -40], [1.977786, '1,978', ROUGE, 160, -40]], textes: r.repondu ? [[3, 0.6, 'p = 0,0366', VIOLET, 17]] : [] }) },

    { titre: 'Unilatéral : l\'ordre compte',
      cours: [
        { texte: '<p>Retour aux teneurs en sel : H₁ : σ<sub>A</sub>² &gt; σ<sub>B</sub>². Si A varie plus, la variance du haut est grande : <b>F est grand</b>, la zone de rejet est <b>à droite</b>.</p>'
            + '<p>Avec <code>var.test</code>, <code>alternative = "greater"</code> veut dire : « la variance du <b>1er</b> échantillon est plus grande ». L\'ordre des échantillons décide donc de ce qu\'on teste.</p>',
          faire: 'Compare les deux ordres.', action: { bascule: ['fil_A puis fil_B', 'fil_B puis fil_A'] },
          apres: ['<p>F = var(fil_A) / var(fil_B) ≈ 2,40, loin à droite de Fisher (39, 32) : c\'est H₁ : σA² &gt; σB².</p>', '<p>F = var(fil_B) / var(fil_A) ≈ 0,42 : avec "greater", on testerait σB² &gt; σA², l\'inverse de la question.</p>'],
          scene: (S, c) => c.choix === 1 ? loi(S, { ...FIS39, f: fis(32, 39), titre: 'Fisher (32, 39)', stat: 1 / V3.F, statNom: 'F = 0,42' })
            : loi(S, { ...FIS39, stat: V3.F, statNom: 'F = 2,40', rejet: [[V3.crit10, 3.5]], bornes: [[V3.crit10, '10 %', ROUGE, 160, -40]] }) }
      ],
      q: { p: 'Fais le test des teneurs en sel (H₁ : σ<sub>A</sub>² &gt; σ<sub>B</sub>², α = 10 %).', r: {
        depart: 'var.test(\n  ___,\n  ___,\n  alternative = ___,\n  ratio = 1,\n  conf.level = 0.90\n)',
        choix: [
          ['fil_A', ['fil_B', 'Le 1er échantillon va au numérateur, et « greater » veut dire : la variance du 1er est plus grande. Pour H₁ : σA² &gt; σB², fil_A d\'abord.']],
          ['fil_B', ['fil_A', 'Le 2e échantillon est celui du dénominateur : fil_B. Avec deux fois fil_A, R compare A à lui-même.']],
          ['"greater"', ['"less"', '"less" teste σA² &lt; σB² : p = 0,994.'], ['"two.sided"', 'C\'est le test bilatéral (p = 0,0128). H₁ : σA² &gt; σB² est unilatérale.']]
        ],
        indices: ['var.test(x, y) calcule var(x) / var(y) ; « greater » : la variance de x est plus grande.', 'fil_A, fil_B, alternative = "greater".'],
        ex: 'F = 2,40, p = 0,006387 &lt; 0,10 : on rejette H₀. La teneur en sel de A varie significativement plus que celle de B.' } },
      scene: (S, r) => r.repondu
        ? console6(S, ['> var.test(fil_A, fil_B, alternative = "greater", ratio = 1, conf.level = 0.90)', '', '    F test to compare two variances', '', 'data:  fil_A and fil_B',
          'F = 2.3976, num df = 39, denom df = 32, p-value = 0.006387', 'alternative hypothesis: true ratio of variances is greater than 1'], { taille: 13, y: 60, ligne: 5, titre: 'Console R · var.test' })
        : deuxSel(S, false) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais comparer deux variances : avec la loi de Fisher, et avec var.test.'
        + H.cle('<code>F_obs &lt;- var(x1) / var(x2)</code> suit, sous H₀ : σ₁² = σ₂², la loi de <b>Fisher (n₁ − 1, n₂ − 1)</b> : <code>df1 &lt;- length(x1) - 1</code> (numérateur) d\'abord. '
          + 'Bornes bilatérales <code>qf(alpha/2, df1, df2)</code> et <code>qf(1-alpha/2, df1, df2)</code>. '
          + 'Tout fait : <code>var.test(x, y, alternative = …, ratio = 1, conf.level = …)</code> ; le 1er échantillon est au numérateur, « greater » = la variance du 1er est plus grande.'),
      scene: (S) => loi(S, { ...FIS39, stat: V3.F, statNom: 'F = 2,40', rejet: [[V3.crit10, 3.5]], aire: [[V3.F, 3.5]], bornes: [[V3.crit10, '1,56', ROUGE, 160, -40]] }) }
  ]
});

/* =====================================================================
   m6-n4 · Deux moyennes.
   Tout le code juste est celui des supports, tel quel. La variance commune et la statistique de Student n'ont pas de code
   dans les supports (formules seulement) : elles sont enseignées par des QCM et des scènes, sans code.
   Source : S6b, partie 6 (formules de la variance commune, de T, de Welch et de ν ; 6.1 cellule 23 : set.seed(36),
   x2 <- rnorm(35, mean = 12, sd = 2), t.test(x1, x2, alternative = "two.sided", var.equal = TRUE) ; cellule 25 : n1, n2,
   s1sq, s2sq, nu ; 6.2 cellule 26 : set.seed(37), x2 <- rnorm(35, mean = 11, sd = 4), t.test(…, var.equal = FALSE)) ;
   S7, remarque méthodologique (Welch = valeur par défaut de t.test).
   Écart : S6b affiche ν = 58,84866 juste après 6.1 : c'est bien le ν des données de 6.1 (celui de la sortie de Welch sur ces
   données, df = 58,849) ; pour les données de 6.2, le même code donne 53,48147 (le df de la sortie de 6.2).
   Vérifié avec Rscript 4.6.1 : 6.1 : moyennes 10,229566 et 12,065958, variances 4,007603 et 3,213031, s2 = 3,578787,
   t = −3,9015, df = 63, p = 0,000235 ; pièges : var.test → 0,5326693 ; "less" → 0,0001174917 ; "greater" → 0,9998825 ;
   var.equal = FALSE → Welch df 58,849, p = 0,0002768 ; ν = 58,84866. 6.2 : ν = 53,48147 (pièges 60917,92 ; 85,37888 ;
   53,68782 ; 54,40397) ; Welch t = −1,6039, df = 53,481, p = 0,1146 ; pièges : TRUE → Student df 63, p = 0,1296 ;
   var.test → 0,000923257 ; "less" → 0,05730946.
   ===================================================================== */
const V4 = { m1: 10.229566, m2: 12.065958, s2: 3.578787, t: -3.901535, p: 0.0002349834, q63: 1.998341, yt: -1.603932, ynu: 53.48147 };
const PRELUDE4 = SRC_ALPHA;
const deuxEch = (S, a, b, o) => Promise.all([
  points(S, a, { de: o.de, a: o.a, grad: o.grad, y: 160, couleur: ROSE, titre: o.ta, moy: o.ma, anim: o.anim }),
  points(S, b, { de: o.de, a: o.a, grad: o.grad, y: 335, couleur: BLEU, titre: o.tb, moy: o.mb, anim: o.anim })]);
const EX61 = { de: 5, a: 17, grad: [6, 8, 10, 12, 14, 16], ta: 'x1 : 30 valeurs (set.seed(36))', tb: 'x2 : 35 valeurs', ma: [10.229566, 'm̂₁ = 10,23'], mb: [12.065958, 'm̂₂ = 12,07'] };
const EX62 = { de: 2, a: 20, grad: [4, 8, 12, 16, 20], ta: 'x1 : 30 valeurs (set.seed(37), sd ≈ 2,2)', tb: 'x2 : 35 valeurs (sd ≈ 4,1)', ma: [9.733715, 'm̂₁ = 9,73'], mb: [11.003156, 'm̂₂ = 11,00'] };
const stuLoi = (S, k, o) => loi(S, { f: stu(k), de: -6, a: 6, grad: [-6, -4, -2, 0, 2, 4, 6], titre: `valeurs de la statistique si H₀ est vraie : Student à ${APD.num(Math.round(k * 100) / 100)} ddl`, depuis: 0, ...o });
const S6B_61 = 'set.seed(36)\nx1 <- rnorm(30, mean = 10, sd = 2)\nx2 <- rnorm(35, mean = 12, sd = 2)\n\n';
const S6B_62 = 'set.seed(37)\nx1 <- rnorm(30, mean = 10, sd = 2)\nx2 <- rnorm(35, mean = 11, sd = 4)\n\n';
const WELCH_NU = 'n1 <- length(x1)\nn2 <- length(x2)\ns1sq <- var(x1)\ns2sq <- var(x2)\n\n';
const SORTIE_T = ['> t.test(x1, x2, alternative = "two.sided", var.equal = TRUE)', '', '    Two Sample t-test', '', 'data:  x1 and x2', 't = -3.9015, df = 63, p-value = 0.000235',
  'alternative hypothesis: true difference in means is not equal to 0', '95 percent confidence interval:', ' -2.7769801 -0.8958041', 'sample estimates:', 'mean of x mean of y ', ' 10.22957  12.06596 '];
const SORTIE_W = ['> t.test(x1, x2, alternative = "two.sided", var.equal = FALSE)', '', '    Welch Two Sample t-test', '', 'data:  x1 and x2', 't = -1.6039, df = 53.481, p-value = 0.1146',
  'alternative hypothesis: true difference in means is not equal to 0'];

const SCRIPT4 = [
  [-1, 'alpha <- 0.05'],
  [3, '# variances égales : set.seed(36) ; x1, x2 (sd = 2)'], [3, 't.test(x1, x2,'], [3, '       alternative = "two.sided",'], [3, '       var.equal = TRUE)'],
  [4, '# ddl de Welch'], [4, 'nu <- (s1sq/n1 + s2sq/n2)^2 /'], [4, '      ((s1sq/n1)^2/(n1-1) + (s2sq/n2)^2/(n2-1))'],
  [5, '# variances différentes : set.seed(37) ; x1 (sd = 2), x2 (sd = 4)'], [5, 't.test(x1, x2,'], [5, '       alternative = "two.sided",'], [5, '       var.equal = FALSE)']
];
const panneau4 = fabriquePanneau(SCRIPT4, [[1, 's2 (commune)', '3,58'], [2, 'ddl de Student', 'n₁ + n₂ − 2 = 63'], [3, 'Student', 't = −3,90 ; p = 0,000235'],
  [4, 'ν (6.2)', '53,48'], [5, 'Welch', 'p = 0,1146']], 'Les tests', 'H₀ : m₁ = m₂ · α = 5 %');

JEU.niveau('m6-n4', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE4 },
  description: 'Deux échantillons sur deux axes avec leurs moyennes, puis la loi de Student avec la statistique et les zones de rejet',
  astuce: 'Choisis le code dans les menus : il tourne pour de vrai dans R (▶ Exécuter, gratuit). Seul « Vérifier » compte. À droite, ton script se construit.',
  panneau: panneau4,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Deux populations normales indépendantes, de moyennes m₁ et m₂ et de <b>variances inconnues</b>. On veut savoir si leurs moyennes diffèrent :
        ${APD.f('H<sub>0</sub> : m<sub>1</sub> = m<sub>2</sub> &nbsp; contre &nbsp; H<sub>1</sub> : m<sub>1</sub> ≠ m<sub>2</sub>, &nbsp; au risque α = 5 %')}
        <p>Il faut distinguer deux situations selon les <b>variances</b> :</p>
        <ul><li><b>égales</b> : test de <b>Student</b>. Exemple : <code>x1</code> (30 valeurs) et <code>x2</code> (35 valeurs) tirés dans R avec le même écart-type, 2 ;</li>
        <li><b>différentes</b> : test de <b>Welch</b>. Exemple : un autre tirage, d'écarts-types 2 et 4.</li></ul>
        <p>Ta mission : comprendre les deux tests, puis les faire avec <code>t.test</code>.</p>`,
      scene: (S, r) => deuxEch(S, X1_36, X2_61, { ...EX61, anim: r.anim }) },

    { titre: 'La variance commune',
      cours: [
        { texte: '<p>Si les deux variances sont égales (σ₁² = σ₂² = σ²), on estime cette variance commune avec <b>les deux échantillons à la fois</b> : une moyenne des deux variances estimées, pondérée par leurs degrés de liberté.</p>'
            + APD.f(`σ̂² = ${APD.frac('(n<sub>1</sub> − 1) σ̂<sub>1</sub>² + (n<sub>2</sub> − 1) σ̂<sub>2</sub>²', 'n<sub>1</sub> + n<sub>2</sub> − 2')}`),
          faire: 'Regarde les deux variances et leur moyenne pondérée.', action: { bascule: ['les deux variances', 'la variance commune'] },
          apres: ['<p>Pour x1 et x2 : 30 et 35 valeurs, variances 4,01 et 3,21. Les poids sont n₁ − 1 = 29 et n₂ − 1 = 34.</p>',
            '<p>σ̂² = (29 × 4,01 + 34 × 3,21) / 63 ≈ 3,58 : entre les deux, plus près de la variance de x2, qui a plus de valeurs.</p>'],
          scene: (S, c) => { barres(S, [[4.007603, 'var(x1) · poids 29', ROSE, '4,01'], [3.213031, 'var(x2) · poids 34', BLEU, '3,21']], { echelle: 50, largeur: 200, x0: 120, x1: 780 });
            if (c.choix === 1) S.dessine(`<path d="M120 ${330 - V4.s2 * 50}H780" stroke="${VERT}" stroke-width="3" stroke-dasharray="8 5"/>` + T(775, 330 - V4.s2 * 50 - 10, 'σ̂² = 3,58', 17, VERT, 'text-anchor="end"')); } }
      ],
      q: { p: 'Par quoi divise-t-on, dans la variance commune ?', colonne: true, o: [
        ['Par n₁ + n₂ − 2 : la somme des poids (n₁ − 1) + (n₂ − 1).', true, 'Pour x1 et x2 : 29 + 34 = 63, et σ̂² ≈ 3,58.'],
        ['Par n₁ + n₂ : le nombre total de valeurs.', false, 'Chaque variance pèse ses ddl, n − 1 : on divise par la somme des poids, n₁ + n₂ − 2.'],
        ['Par 2 : c\'est la moyenne des deux variances.', false, 'Ce n\'est pas une moyenne simple : chaque variance est pondérée par ses ddl.']] },
      scene: (S) => { barres(S, [[4.007603, 'var(x1)', ROSE, '4,01'], [3.213031, 'var(x2)', BLEU, '3,21']], { echelle: 50, largeur: 200, x0: 120, x1: 780 });
        S.dessine(`<path d="M120 ${330 - V4.s2 * 50}H780" stroke="${VERT}" stroke-width="3" stroke-dasharray="8 5"/>` + T(775, 330 - V4.s2 * 50 - 10, 'σ̂² = 3,58', 17, VERT, 'text-anchor="end"')); } },

    { titre: 'Le test de Student',
      cours: [
        { texte: '<p>On compare l\'écart des moyennes estimées à ce qu\'il vaudrait par hasard. Pour un test bilatéral, la règle de décision est fondée sur :</p>'
            + APD.f(`${APD.frac('|m̂<sub>1</sub> − m̂<sub>2</sub>|', `σ̂ ${APD.rac('1/n<sub>1</sub> + 1/n<sub>2</sub>')}`)}`)
            + H.def('Théorème.', 'Si les deux populations sont normales, de même variance, et si H₀ : m₁ = m₂ est vraie, cette statistique (sans valeur absolue) suit la loi de <b>Student à n₁ + n₂ − 2</b> degrés de liberté.')
            + '<p>σ̂ est la racine de la variance commune. On a estimé deux moyennes : on perd deux ddl.</p>',
          faire: 'Regarde l\'écart des moyennes.', action: { bascule: ['les deux moyennes', 'la statistique'] },
          apres: ['<p>10,23 et 12,07 : un écart de −1,84.</p>', '<p>Divisé par √3,58 × √(1/30 + 1/35) ≈ 0,47 : t ≈ −3,90, loin dans la queue de gauche de Student à 63 ddl.</p>'],
          scene: (S, c) => c.choix === 1 ? stuLoi(S, 63, { stat: V4.t, statNom: 't = −3,90', rejet: [[-6, -V4.q63], [V4.q63, 6]] })
            : deuxEch(S, X1_36, X2_61, EX61).then(() => S.dessine(D.fleche(70 + (V4.m1 - 5) / 12 * 760, 252, 70 + (V4.m2 - 5) / 12 * 760, 252, { couleur: VERT })
              + T(70 + ((V4.m1 + V4.m2) / 2 - 5) / 12 * 760, 244, 'écart −1,84', 15, VERT))) }
      ],
      q: { p: 'Pour x1 (30 valeurs) et x2 (35 valeurs), variances supposées égales : combien de degrés de liberté pour la loi de Student ?', colonne: true, o: [
        ['63 = n₁ + n₂ − 2', true, 'Deux moyennes estimées : on perd deux ddl.'],
        ['65 = n₁ + n₂', false, 'Les deux moyennes sont estimées : on perd deux ddl, 63.'],
        ['29 = n₁ − 1', false, 'Les deux échantillons comptent : n₁ + n₂ − 2 = 63.']] },
      scene: (S) => stuLoi(S, 63, { stat: V4.t, statNom: 't = −3,90', rejet: [[-6, -V4.q63], [V4.q63, 6]], bornes: [[-V4.q63, '−2,00', ROUGE, 150, -30], [V4.q63, '2,00', ROUGE, 150, 30]] }) },

    { titre: 'La fonction : t.test',
      cours: [
        { texte: '<p><code>t.test</code> compare aussi deux moyennes : on lui donne les deux échantillons. L\'argument <code>var.equal</code> dit ce qu\'on suppose des variances :</p>',
          faire: 'Regarde les deux valeurs.', action: { bascule: ['var.equal = TRUE', 'var.equal = FALSE'] },
          apres: ['<p>Variances supposées <b>égales</b> : variance commune et Student à n₁ + n₂ − 2 ddl.</p>', '<p>Variances <b>différentes</b> : le test de Welch (étape suivante).</p>'],
          scene: (S, c) => S.dessine(carte(70, 60, 360, 270, 'var.equal = TRUE', ['variances égales', 'une variance commune', 'n₁ + n₂ − 2 ddl', ['Student', 17, ROSE]], { bord: ROSE, ep: c.choix === 0 ? 5 : 2, pas: 46 })
            + carte(470, 60, 360, 270, 'var.equal = FALSE', ['variances différentes', 'chacun sa variance', 'ν ddl approchés', ['Welch', 17, BLEU]], { bord: BLEU, ep: c.choix === 1 ? 5 : 2, pas: 46 })) }
      ],
      q: { p: 'Test bilatéral de Student sur x1 et x2 (variances égales). Complète l\'appel.', r: {
        depart: S6B_61 + '___(x1, x2,\n       alternative = ___,\n       var.equal = ___)',
        choix: [
          ['t.test', ['var.test', 'var.test compare les variances, pas les moyennes (et ignore var.equal). R trouverait p = 0,533.']],
          ['"two.sided"', ['"less"', '"less" teste m₁ &lt; m₂ (p = 0,000117). Ici H₁ : m₁ ≠ m₂, bilatérale.'], ['"greater"', '"greater" teste m₁ &gt; m₂ (p = 0,99988). Ici H₁ est bilatérale.']],
          ['TRUE', ['FALSE', 'FALSE fait Welch (df = 58,85, p = 0,000277). Les variances sont supposées égales : TRUE.']]
        ],
        indices: ['La fonction des moyennes ; H₁ bilatérale ; variances égales.', 't.test(x1, x2, alternative = "two.sided", var.equal = TRUE).'],
        ex: 't = −3,90, df = 63, p = 0,000235 &lt; 0,05 : on rejette H₀, les moyennes diffèrent.' } },
      scene: (S, r) => r.repondu ? console6(S, SORTIE_T, { taille: 13, ligne: 5, titre: 'Console R · t.test' }) : stuLoi(S, 63, { stat: V4.t, statNom: 't = −3,90' }) },

    { titre: 'Variances différentes : Welch',
      cours: [
        { texte: '<p>Si les variances sont différentes, pas de variance commune : chaque échantillon garde la sienne. C\'est le test de <b>Welch</b> :</p>'
            + APD.f(`T = ${APD.frac('m̂<sub>1</sub> − m̂<sub>2</sub>', APD.rac('σ̂<sub>1</sub>²/n<sub>1</sub> + σ̂<sub>2</sub>²/n<sub>2</sub>'))}`)
            + '<p>Sous H₀, T suit à peu près une loi de Student, avec des ddl <b>approchés</b> ν (pas forcément entiers) :</p>'
            + APD.f(`ν = ${APD.frac('(σ̂<sub>1</sub>²/n<sub>1</sub> + σ̂<sub>2</sub>²/n<sub>2</sub>)²', `${APD.frac('(σ̂<sub>1</sub>²/n<sub>1</sub>)²', 'n<sub>1</sub> − 1')} + ${APD.frac('(σ̂<sub>2</sub>²/n<sub>2</sub>)²', 'n<sub>2</sub> − 1')}`)}`)
            + '<p>En R, sur x1 et x2 de l\'étape précédente :</p>',
          faire: 'Exécute.', action: { r: S6B_61 + WELCH_NU + 'nu <- (s1sq/n1 + s2sq/n2)^2 /\n      ((s1sq/n1)^2/(n1-1) + (s2sq/n2)^2/(n2-1))\n\nnu', valeurs: ['nu'] },
          apres: '<p>ν ≈ 58,85 : un peu moins que n₁ + n₂ − 2 = 63.</p>',
          scene: (S, c) => { const v = vals(c.R, { nu: 58.84866 }); return c.fait ? stuLoi(S, v.nu, { anim: c.anim, nom: [3, 0.7, `ν = ${virg(v.nu, 2)}`] }) : deuxEch(S, X1_36, X2_61, EX61); } }
      ],
      q: { p: 'Autre tirage, d\'écarts-types très différents (2 et 4) : complète le calcul de ν.', r: {
        depart: S6B_62 + WELCH_NU + 'nu <- (___)^2 /\n      ((s1sq/n1)^2/(___) + (s2sq/n2)^2/(n2-1))\n\nnu',
        choix: [
          ['s1sq/n1 + s2sq/n2', ['s1sq + s2sq', 'Chaque variance est divisée par la taille de son échantillon. Sans les n, R trouve ν ≈ 60 918, absurde.'],
            ['sqrt(s1sq/n1 + s2sq/n2)', 'Pas de racine dans ν : on élève la somme au carré. R trouverait 85,4, plus que n₁ + n₂ − 2.']],
          ['n1-1', ['n1', 'Chaque terme est divisé par les ddl de son échantillon, n₁ − 1. R trouverait 53,69.'], ['n2-1', 'Le terme de x1 va avec n₁ − 1, pas n₂ − 1. R trouverait 54,40.']]
        ],
        indices: ['En haut : la somme des variances divisées par leurs tailles, au carré. En bas : chaque terme sur ses ddl.', '(s1sq/n1 + s2sq/n2)^2 ; (n1-1).'],
        valeurs: ['nu'],
        ex: 'ν ≈ 53,48, bien moins que 63 : les variances sont très différentes.' } },
      scene: (S, r) => { const nu = r.R.nu ?? (r.repondu ? V4.ynu : null);
        return fini(nu) && nu < 500 ? stuLoi(S, nu, { nom: [3, 0.7, `ν = ${virg(nu, 2)}`] }) : deuxEch(S, Y1_37, Y2_37, EX62); } },

    { titre: 'La fonction : Welch',
      cours: [
        { texte: '<p>Avec <code>t.test</code>, c\'est <code>var.equal = FALSE</code> qui fait Welch. C\'est d\'ailleurs la <b>valeur par défaut</b> : sans var.equal, t.test fait Welch.</p>',
          faire: 'Regarde les deux tirages.', action: { bascule: ['écarts-types 2 et 2', 'écarts-types 2 et 4'] },
          apres: ['<p>Variances proches : Student (var.equal = TRUE) convient.</p>', '<p>Variances très différentes : Welch (var.equal = FALSE).</p>'],
          scene: (S, c) => c.choix === 1 ? deuxEch(S, Y1_37, Y2_37, EX62) : deuxEch(S, X1_36, X2_61, EX61) }
      ],
      q: { p: 'Sur ce tirage (écarts-types 2 et 4), fais le test bilatéral de Welch.', r: {
        depart: S6B_62 + '___(x1, x2,\n       alternative = "two.sided",\n       var.equal = ___)',
        choix: [
          ['t.test', ['var.test', 'var.test compare les variances (p = 0,00092), pas les moyennes.']],
          ['FALSE', ['TRUE', 'TRUE fait Student, avec une variance commune (df = 63, p = 0,1296). Les variances diffèrent : FALSE.']]
        ],
        indices: ['La fonction des moyennes, avec des variances différentes.', 't.test(…, var.equal = FALSE).'],
        ex: 't = −1,60, df = 53,481 (ton ν), p = 0,1146 &gt; 0,05 : on conserve H₀.' } },
      scene: (S, r) => r.repondu ? console6(S, SORTIE_W, { taille: 13, y: 60, ligne: 5, titre: 'Console R · t.test' }) : deuxEch(S, Y1_37, Y2_37, EX62) },

    { titre: 'Student ou Welch ?',
      cours: [
        { texte: '<p>Les deux tests comparent deux moyennes. Ils diffèrent par ce qu\'ils supposent des variances.</p>',
          faire: 'Compare.', action: { bascule: ['Student', 'Welch'] },
          apres: ['<p>Variances <b>égales</b> : une variance commune, Student à n₁ + n₂ − 2 ddl. <code>var.equal = TRUE</code>.</p>',
            '<p>Variances <b>différentes</b> : chacun sa variance, Student à ν ddl approchés. <code>var.equal = FALSE</code>, la valeur par défaut.</p>'],
          scene: (S, c) => S.dessine(carte(70, 60, 360, 270, 'Student', ['variances égales', 'une variance commune', 'n₁ + n₂ − 2 ddl', ['var.equal = TRUE', 17, ROSE]], { bord: ROSE, ep: c.choix === 0 ? 5 : 2, pas: 46 })
            + carte(470, 60, 360, 270, 'Welch', ['variances différentes', 'chacun sa variance', 'ν ddl approchés', ['var.equal = FALSE (défaut)', 17, BLEU]], { bord: BLEU, ep: c.choix === 1 ? 5 : 2, pas: 46 })) }
      ],
      q: { p: 'Que change <code>var.equal = TRUE</code> dans un appel de <code>t.test</code> à deux échantillons ?', colonne: true, o: [
        ['R suppose les variances égales : une variance commune, estimée avec les deux échantillons, et n₁ + n₂ − 2 ddl.', true, 'C\'est le test de Student. Il suppose l\'égalité, il ne la vérifie pas.'],
        ['R teste d\'abord si les variances sont égales, puis choisit le bon test.', false, 't.test ne teste rien sur les variances : il suppose ce qu\'on lui dit. Le test des variances, c\'est var.test (niveau suivant : dans quel ordre).'],
        ['R suppose les variances connues.', false, 'Elles restent inconnues et estimées : c\'est pour cela que la loi est celle de Student.'],
        ['Rien : TRUE est la valeur par défaut.', false, 'Par défaut, var.equal = FALSE : t.test fait Welch.']] },
      scene: (S) => S.dessine(carte(70, 60, 360, 270, 'Student', ['variances égales', 'une variance commune', 'n₁ + n₂ − 2 ddl', ['var.equal = TRUE', 17, ROSE]], { bord: ROSE, ep: 2, pas: 46 })
        + carte(470, 60, 360, 270, 'Welch', ['variances différentes', 'chacun sa variance', 'ν ddl approchés', ['var.equal = FALSE (défaut)', 17, BLEU]], { bord: BLEU, ep: 2, pas: 46 })) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais comparer deux moyennes, à variances égales (Student) ou différentes (Welch).'
        + H.cle('Variances égales : variance commune ((n₁ − 1) σ̂₁² + (n₂ − 1) σ̂₂²) / (n₁ + n₂ − 2), Student à <b>n₁ + n₂ − 2</b> ddl ; <code>t.test(x1, x2, alternative = "two.sided", var.equal = TRUE)</code>. '
          + 'Variances différentes (Welch) : chacun sa variance, ddl approchés <code>nu &lt;- (s1sq/n1 + s2sq/n2)^2 / ((s1sq/n1)^2/(n1-1) + (s2sq/n2)^2/(n2-1))</code> ; '
          + '<code>t.test(x1, x2, alternative = "two.sided", var.equal = FALSE)</code>, la <b>valeur par défaut</b>. Le niveau suivant dit comment décider si les variances sont égales.'),
      scene: (S) => stuLoi(S, 63, { stat: V4.t, statNom: 't = −3,90', rejet: [[-6, -V4.q63], [V4.q63, 6]], bornes: [[-V4.q63, '−2,00', ROUGE, 150, -30], [V4.q63, '2,00', ROUGE, 150, 30]] }) }
  ]
});

/* =====================================================================
   m6-n5 · Quel test, dans quel ordre ?
   Tout le code juste est celui des supports, tel quel.
   Source : S7, exercice 5 (x_exo5, y_exo5, cellule 64 ; shapiro.test(x_exo5) et shapiro.test(y_exo5), cellules 65-66 ;
   variance_test_exo5 <- var.test(…), cellule 69 ; mean_test_exo5 <- t.test(…, var.equal = FALSE, …), cellule 71, « conformément
   à la démarche » car p = 0,01712) ; S7, exercices 1, 2, 4 (shapiro.test(exo1) : W = 0.95314, p = 0.1414 ; shapiro.test(data_exo2) :
   W = 0.98654, p = 0.9562, « la normalité des données est donc acceptée au seuil de 5 % » ; shapiro.test(ech1), (ech2) ;
   variance_test_exo5 <- var.test(ech1, ech2, …), cellule 53 ; mean_test_exo5 <- t.test(ech1, ech2, …), cellule 59) et la
   remarque méthodologique (Welch directement ; tests multiples) ; S6b, partie 7 (synthèse).
   Écarts : S7 ex. 5 annonce « deux échantillons de taille 10 » : x_exo5 et y_exo5 ont 40 valeurs. S7 ex. 4 applique Student
   (var.equal = TRUE) alors que var.test donne p = 0,03662 &lt; 0,05 : ici la démarche est suivie, var.equal = FALSE (Welch), avec
   les lignes du même exercice (var.equal = FALSE, comme à l'exercice 5).
   Vérifié avec Rscript 4.6.1 : shapiro x_exo5 W = 0,95726, p = 0,1349 ; y_exo5 p = 0,5572 ; var.test(x_exo5, y_exo5) p = 0,01712
   (F = 0,45939) ; Welch : t = 2,5664, df = 68,588, p = 0,01246 ; Student : p = 0,01218914 ; t.test(x_exo5) : p = 1,5e-50.
   ech1 / ech2 : shapiro W = 0,98554, p = 0,9349 et p = 0,2555 ; var.test p = 0,03662 ; Welch t = 5,2809, df = 54,165,
   p = 2,336e-06 ; Student p = 8,819095e-07 ; t.test(ech1) p = 3,3e-15.
   ===================================================================== */
const PRELUDE5 = [SRC_ALPHA, SRC_EXO1, SRC_ECH, SRC_XY5].join('\n');
const EX5 = { de: 11.4, a: 16.8, grad: [12, 13, 14, 15, 16], ta: 'x_exo5 : 40 valeurs', tb: 'y_exo5 : 40 valeurs', ma: [14.7848, 'm̂₁ = 14,78'], mb: [14.18127, 'm̂₂ = 14,18'] };
const VT5 = (a, b) => `variance_test_exo5 <- ___(\n  ${a},\n  ${b},\n  alternative = "two.sided",\n  ratio = 1,\n  conf.level = 0.95\n)\n\nvariance_test_exo5`;
const MT5 = (a, b) => `mean_test_exo5 <- t.test(\n  ${a},\n  ${b},\n  alternative = "two.sided",\n  var.equal = ___,\n  conf.level = 0.95\n)\n\nmean_test_exo5`;

/* la démarche : normalité → variances → moyennes (o.actif : 0, 1, 2 ; o.notes : un texte par case ; o.branche : 'student' | 'welch') */
function chaine(S, o = {}) {
  const cases = [['1. normalité', 'shapiro.test(x)'], ['2. variances', 'var.test(x, y)'], ['3. moyennes', 't.test(x, y, …)']];
  let s = '';
  cases.forEach(([t, code], i) => {
    const x = 30 + i * 295, actif = o.actif === i;
    s += `<rect x="${x}" y="30" width="250" height="125" rx="16" fill="${actif ? '#fdf2f8' : '#fff'}" stroke="${actif ? ROSE : '#d6deee'}" stroke-width="${actif ? 4 : 2}"/>`
      + T(x + 125, 60, t, 16, actif ? ROSE : GRIS) + T(x + 125, 98, code, 15, ENCRE, D.MONO)
      + (o.notes?.[i] ? T(x + 125, 136, o.notes[i], 14, VERT) : '');
    if (i < 2) s += D.fleche(x + 254, 92, x + 291, 92, { couleur: GRIS });
  });
  const b = o.branche;
  s += D.fleche(450, 158, 300, 222, { couleur: b === 'student' ? ROSE : '#b8c2d6' }) + D.fleche(460, 158, 610, 222, { couleur: b === 'welch' ? BLEU : '#b8c2d6' })
    + carte(130, 228, 330, 140, 'p_var ≥ α : variances égales', ['var.equal = TRUE', ['test de Student', 16, ROSE]], { bord: b === 'student' ? ROSE : '#d6deee', ep: b === 'student' ? 4 : 2, pas: 40 })
    + carte(480, 228, 330, 140, 'p_var &lt; α : variances différentes', ['var.equal = FALSE', ['test de Welch', 16, BLEU]], { bord: b === 'welch' ? BLEU : '#d6deee', ep: b === 'welch' ? 4 : 2, pas: 40 });
  const g = S.dessine(`<g>${s}</g>`);
  return o.anim ? S.apparait(g, 600) : g;
}
/* un axe des p-valeurs de 0 à 1, la zone p ≤ α en rouge */
function axeP(S, o) {
  const x = 80, w = 740, y = 230, X = p => x + p * w;
  let s = `<rect x="${x}" y="${y - 30}" width="${0.05 * w}" height="30" fill="${ROUGE}" opacity=".35"/><path d="M${x} ${y}H${x + w}" stroke="${GRIS}" stroke-width="2.5"/>`
    + [0, 0.05, 0.25, 0.5, 0.75, 1].map(v => `<path d="M${X(v)} ${y}v8" stroke="${GRIS}" stroke-width="2"/>` + T(X(v), y + 28, APD.num(v), 13, '#33415f')).join('')
    + T(X(0.025), y - 42, 'α = 0,05', 14, ROUGE) + T(x + w / 2, y + 62, o.titre || 'p-valeur du test de Shapiro-Wilk', 15, GRIS);
  if (fini(o.p)) s += `<path d="M${X(o.p)} ${y - 4}V${y - 110}" stroke="${o.couleur || VERT}" stroke-width="3.5"/>` + T(X(o.p) + 8, y - 116, o.label || `p = ${virg(o.p, 3)}`, 16, o.couleur || VERT, 'text-anchor="start"');
  if (o.zone) s += `<rect x="${x}" y="${y - 90}" width="${0.05 * w}" height="86" fill="${ROUGE}" opacity=".25"/>` + T(x + 50, y - 100, o.zone, 16, ROUGE, 'text-anchor="start"');
  if (o.verdict) s += T(x + w / 2, 70, o.verdict, 18, o.couleurVerdict || VERT);
  return S.dessine(`<g>${s}</g>`);
}

const SCRIPT5 = [
  [-1, 'alpha <- 0.05'], [-1, 'x_exo5 <- c(…) ; y_exo5 <- c(…)'],
  [1, '# 1. Normalité de chaque échantillon'], [1, 'shapiro.test(x_exo5)'], [1, 'shapiro.test(y_exo5)'],
  [3, '# 2. Égalité des variances'], [3, 'variance_test_exo5 <- var.test(x_exo5, y_exo5, alternative = "two.sided",'], [3, '  ratio = 1, conf.level = 0.95)'],
  [3, '# 3. Les moyennes : p = 0,0171 < alpha → Welch'], [3, 'mean_test_exo5 <- t.test(x_exo5, y_exo5, alternative = "two.sided",'], [3, '  var.equal = FALSE, conf.level = 0.95)'],
  [4, '# Résistances : shapiro.test(ech1), (ech2) → var.test → p = 0,0366 → Welch']
];
const panneau5 = fabriquePanneau(SCRIPT5, [[1, 'normalité', '0,135 et 0,557 : OK'], [3, 'variances', 'p = 0,0171 : différentes'], [3, 'moyennes (Welch)', 'p = 0,0125 : rejet'],
  [4, 'ech1 / ech2', 'Welch : p = 2,3 × 10⁻⁶']], 'La démarche', 'normalité → variances → moyennes');

JEU.niveau('m6-n5', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE5 },
  description: 'La démarche en trois cases : normalité, variances, moyennes, avec la branche Student ou Welch',
  astuce: 'Choisis le code dans les menus : il tourne pour de vrai dans R (▶ Exécuter, gratuit). Seul « Vérifier » compte. À droite, ton script se construit.',
  panneau: panneau5,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Deux échantillons indépendants de <b>40 valeurs</b> chacun : <code>x_exo5</code> et <code>y_exo5</code>. On veut tester, au risque α = 5 % :
        ${APD.f('H<sub>0</sub> : m<sub>1</sub> = m<sub>2</sub> &nbsp; contre &nbsp; H<sub>1</sub> : m<sub>1</sub> ≠ m<sub>2</sub>')}
        <p>Mais quel test ? Les tests de ce monde supposent des <b>populations normales</b>, et le test des moyennes dépend des <b>variances</b>. D'où une démarche en trois temps :</p>
        <ol><li>la normalité de chaque échantillon : <code>shapiro.test</code> ;</li><li>l'égalité des variances : <code>var.test</code> ;</li><li>les moyennes : <code>t.test</code>, Student ou Welch selon le 2.</li></ol>
        <p>Ta mission : dérouler cette démarche dans R, dans le bon ordre.</p>`,
      scene: (S, r) => chaine(S, { anim: r.anim }) },

    { titre: 'La normalité : shapiro.test',
      cours: [
        { texte: '<p>Le <b>test de Shapiro-Wilk</b> teste la normalité d\'un échantillon :</p>'
            + APD.f('H<sub>0</sub> : les données suivent une loi normale &nbsp; contre &nbsp; H<sub>1</sub> : elles n\'en suivent pas une')
            + '<p>Dans R : <code>shapiro.test(x)</code>, <b>un seul</b> échantillon à la fois. Sa sortie donne une statistique W et une p-valeur. Exemple sur <code>exo1</code> :</p>',
          faire: 'Exécute.', action: { r: 'shapiro.test(exo1)' },
          apres: '<p>W = 0,953 et p = 0,141. On décide avec la p-valeur, comme pour les autres tests.</p>',
          scene: (S, c) => c.fait ? console6(S, ['> shapiro.test(exo1)', '', '    Shapiro-Wilk normality test', '', 'data:  exo1', 'W = 0.95314, p-value = 0.1414'], { taille: 14, y: 70, ligne: 5, titre: 'Console R · shapiro.test' })
            : chaine(S, { actif: 0 }) }
      ],
      q: { p: 'Étape 1 de la démarche : la normalité de x_exo5 et de y_exo5. Complète.', r: {
        depart: '___(x_exo5)\nshapiro.test(y_exo5)',
        choix: [
          ['shapiro.test', ['var.test', 'var.test compare deux variances : avec un seul échantillon, R plante (« argument "y" is missing »).'],
            ['t.test', 'Rappel : t.test(x) teste la moyenne μ = 0, pas la normalité. R trouve p ≈ 10⁻⁵⁰ : la réponse à une autre question.']]
        ],
        indices: ['Le test de normalité, un échantillon à la fois.', 'shapiro.test(x_exo5).'],
        ex: 'p = 0,135 et 0,557, toutes deux &gt; 0,05 : on ne rejette la normalité pour aucun des deux. Les tests gaussiens sont permis.' } },
      scene: (S, r) => chaine(S, { actif: 0, notes: [r.repondu ? 'p = 0,135 et 0,557' : ''] }) },

    { titre: 'Lire Shapiro-Wilk',
      cours: [
        { texte: '<p>Attention au sens : ici, H₀ est ce qu\'on <b>espère</b> (la normalité). Une grande p-valeur est une bonne nouvelle.</p>',
          faire: 'Regarde les deux cas.', action: { bascule: ['p &gt; α', 'p ≤ α'] },
          apres: ['<p><b>p &gt; α</b> : on ne rejette pas H₀. La normalité est acceptée au seuil α : on peut appliquer les tests gaussiens (khi-deux, Fisher, Student, Welch). Exemple : x_exo5, p = 0,135.</p>',
            '<p><b>p ≤ α</b> : on rejette H₀, les données ne sont pas normales. Les tests de ce monde ne s\'appliquent pas tels quels.</p>'],
          scene: (S, c) => c.choix === 1 ? axeP(S, { zone: 'p ≤ 0,05 : normalité rejetée', verdict: 'on rejette la normalité : pas de test gaussien', couleurVerdict: ROUGE })
            : axeP(S, { p: 0.1349278, label: 'x_exo5 : p = 0,135', verdict: 'normalité non rejetée : tests gaussiens permis' }) }
      ],
      q: { p: '<code>shapiro.test(data_exo2)</code> affiche <code>W = 0.98654, p-value = 0.9562</code>. Que conclure à 5 % ?', colonne: true, o: [
        ['p = 0,9562 &gt; 0,05 : on ne rejette pas la normalité (acceptée au seuil de 5 %). Les tests gaussiens sont permis.', true, 'Grande p-valeur : rien ne s\'oppose à la normalité.'],
        ['p est grand, donc on rejette la normalité.', false, 'On rejette H₀ (la normalité) quand p est petit, ≤ α. Ici p est grand.'],
        ['W = 0,98654 est plus petit que 1 : les données ne sont pas normales.', false, 'On décide avec la p-valeur, pas avec W.']] },
      scene: (S) => axeP(S, { p: 0.9562, label: 'p = 0,9562', couleur: VIOLET }) },

    { titre: 'Variances, puis moyennes',
      cours: [
        { texte: '<p>Normalité acceptée ? On compare les variances avec <code>var.test</code>, et sa p-valeur choisit le test des moyennes.</p>',
          faire: 'Regarde les deux branches.', action: { bascule: ['p ≥ α', 'p &lt; α'] },
          apres: ['<p>On ne rejette pas l\'égalité des variances : variance commune, test de <b>Student</b>, <code>var.equal = TRUE</code>.</p>',
            '<p>On rejette l\'égalité des variances : test de <b>Welch</b>, <code>var.equal = FALSE</code>.</p>'],
          scene: (S, c) => chaine(S, { actif: c.choix == null ? 1 : 2, branche: c.choix === 1 ? 'welch' : 'student' }) }
      ],
      q: { p: 'Étapes 2 et 3 pour x_exo5 et y_exo5. Complète (var.test donnera p = 0,0171).', r: {
        depart: VT5('x_exo5', 'y_exo5') + '\n' + MT5('x_exo5', 'y_exo5'),
        choix: [
          ['var.test', ['t.test', 'Au 2e temps, on compare les variances : t.test compare les moyennes (et ignore ratio).'],
            ['shapiro.test', 'shapiro.test ne prend qu\'un échantillon, et teste la normalité (1er temps) : R plante (« unused argument »).']],
          ['FALSE', ['TRUE', 'p = 0,0171 &lt; 0,05 : les variances diffèrent, il faut Welch. TRUE ferait Student (df = 78, p = 0,0122).']]
        ],
        indices: ['Le test de Fisher, puis : variances égales ou non ?', 'var.test(…) ; p &lt; α → var.equal = FALSE.'],
        ex: 'p = 0,0171 &lt; 0,05 : variances différentes, donc Welch. t = 2,57, df = 68,59, p = 0,0125 &lt; 0,05 : on rejette H₀, les moyennes diffèrent (14,78 contre 14,18).' } },
      scene: (S, r) => chaine(S, { actif: 2, branche: r.repondu ? 'welch' : null, notes: ['p = 0,135 et 0,557', r.repondu ? 'p = 0,0171' : '', r.repondu ? 'Welch : p = 0,0125' : ''] }) },

    { titre: 'Toute la démarche',
      cours: [
        { texte: '<p>Cette démarche en trois temps est la démarche classique, celle qu\'on applique ici. Une remarque de méthode, pourtant : en pratique, on préfère souvent faire <b>Welch directement</b> (<code>var.equal = FALSE</code>, la valeur par défaut), plutôt que de choisir Student ou Welch après un pré-test des variances. La raison : enchaîner plusieurs tests pose le problème des <b>tests multiples</b>, qu\'on verra plus loin.</p>',
          faire: 'Compare les deux façons.', action: { bascule: ['la démarche en 3 temps', 'Welch directement'] },
          apres: ['<p>shapiro.test, puis var.test, puis t.test avec le bon var.equal. C\'est ce qu\'on demande ici.</p>',
            '<p>shapiro.test, puis t.test avec <code>var.equal = FALSE</code> : Welch, sans pré-test des variances.</p>'],
          scene: (S, c) => c.choix === 1
            ? S.dessine(carte(60, 120, 330, 150, '1. normalité', ['shapiro.test(x)'], { mono: true }) + D.fleche(395, 195, 505, 195, { couleur: GRIS })
              + carte(510, 120, 330, 150, '2. moyennes', ['t.test(x, y)', ['Welch, par défaut', 16, BLEU]], { mono: true, bord: BLEU, ep: 4 }))
            : chaine(S, {}) }
      ],
      q: { p: 'Résistances <code>ech1</code> et <code>ech2</code>. Déroule toute la démarche (var.test donnera p = 0,0366).', r: {
        depart: '___(ech1)\nshapiro.test(ech2)\n' + `variance_test_exo5 <- ___(\n  ech1, ech2,\n  alternative = "two.sided",\n  ratio = 1,\n  conf.level = 0.95\n)\n\nvariance_test_exo5\n` + MT5('ech1', 'ech2'),
        choix: [
          ['shapiro.test', ['var.test', 'var.test demande deux échantillons : R plante (« argument "y" is missing »).'],
            ['t.test', 't.test(ech1) teste la moyenne μ = 0 : R trouve p ≈ 3 × 10⁻¹⁵, rien à voir avec la normalité.']],
          ['var.test', ['t.test', 't.test compare les moyennes : sa p-valeur ne dit rien des variances.']],
          ['FALSE', ['TRUE', 'p = 0,0366 &lt; 0,05 : on rejette l\'égalité des variances, la démarche donne Welch. TRUE ferait Student (p = 8,8 × 10⁻⁷).']]
        ],
        indices: ['Dans l\'ordre : normalité (un échantillon), variances (deux), moyennes (var.equal selon la p-valeur de var.test).', 'shapiro.test, var.test, puis var.equal = FALSE si p &lt; α.'],
        ex: 'Normalité : p = 0,935 et 0,256, acceptée. Variances : p = 0,0366, différentes. Welch : t = 5,28, df = 54,17, p = 2,3 × 10⁻⁶ &lt; 0,05 : on rejette H₀, les moyennes diffèrent.' } },
      scene: (S, r) => chaine(S, { actif: r.repondu ? 2 : 0, branche: r.repondu ? 'welch' : null,
        notes: r.repondu ? ['p = 0,935 et 0,256', 'p = 0,0366', 'Welch : p = 2,3 × 10⁻⁶'] : [] }) },

    { titre: 'Quel test ?',
      cours: [
        { texte: '<p>Tous les tests gaussiens, sur une ou deux populations normales :</p>',
          faire: 'Choisis le nombre de populations.', action: { bascule: ['une population', 'deux populations'] },
          apres: [H.table(['problème', 'loi', 'dans R'], [['moyenne, σ connu', 'normale', 'à la main (pnorm)'], ['moyenne, σ inconnu', 'Student', '<code>t.test(x, mu = …)</code>'],
            ['variance, m connue', 'χ² à n ddl', 'ta fonction'], ['variance, m inconnue', 'χ² à n − 1 ddl', '<code>TeachingDemos::sigma.test(x, sigmasq = …)</code>']]),
            H.table(['problème', 'loi', 'dans R'], [['deux variances', 'Fisher', '<code>var.test(x, y)</code>'], ['deux moyennes, variances égales', 'Student', '<code>t.test(x, y, var.equal = TRUE)</code>'],
              ['deux moyennes, variances différentes', 'Welch', '<code>t.test(x, y, var.equal = FALSE)</code>']])],
          scene: (S, c) => c.choix === 1
            ? S.dessine(carte(40, 70, 260, 230, 'deux variances', ['Fisher', ['var.test(x, y)', 15, ROSE]], { pas: 50 }) + carte(320, 70, 260, 230, 'deux moyennes, σ² égales', ['Student', ['var.equal = TRUE', 15, ROSE]], { pas: 50 })
              + carte(600, 70, 260, 230, 'deux moyennes, σ² ≠', ['Welch', ['var.equal = FALSE', 15, BLEU]], { pas: 50 }))
            : S.dessine(carte(30, 70, 200, 230, 'moyenne, σ connu', ['normale'], { pas: 50 }) + carte(245, 70, 200, 230, 'moyenne, σ inconnu', ['Student', ['t.test', 15, ROSE]], { pas: 50 })
              + carte(460, 70, 200, 230, 'variance, m connue', ['χ² à n ddl', ['ta fonction', 15, ROSE]], { pas: 50 }) + carte(675, 70, 200, 230, 'variance, m inconnue', ['χ² à n − 1', ['sigma.test', 15, ROSE]], { pas: 50 })) }
      ],
      q: { p: '<code>data_exo2</code> : 31 valeurs d\'une loi normale, de moyenne inconnue. L\'écart-type vaut-il 2 ? Quel appel ?', colonne: true, o: [
        ['<code>TeachingDemos::sigma.test(data_exo2, sigmasq = 4)</code>', true, 'Une variance, m inconnue : sigma.test, avec σ₀² = 2² = 4.'],
        ['<code>TeachingDemos::sigma.test(data_exo2, sigmasq = 2)</code>', false, 'sigmasq est une variance : un écart-type de 2 donne σ₀² = 4.'],
        ['<code>t.test(data_exo2, mu = 2)</code>', false, 't.test teste une moyenne, pas un écart-type.'],
        ['<code>test_variance_mu_connue(x = data_exo2, mu = mean(data_exo2), sigma0_carre = 4)</code>', false, 'La moyenne est inconnue : mean(data_exo2) est une estimation, et ta fonction garderait n ddl au lieu de n − 1.']] },
      scene: (S) => S.dessine(carte(150, 90, 600, 200, 'data_exo2 : moyenne inconnue', ['l\'écart-type vaut-il 2 ?', ['une variance, m inconnue → ?', 17, ROSE]], { pas: 50 })) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais choisir le test et l\'ordre : normalité, variances, moyennes.'
        + H.cle('1. Normalité de chaque échantillon : <code>shapiro.test(x_exo5)</code> (H₀ : loi normale ; p &gt; α : normalité acceptée). '
          + '2. Variances : <code>variance_test_exo5 &lt;- var.test(x_exo5, y_exo5, alternative = "two.sided", ratio = 1, conf.level = 0.95)</code>. '
          + '3. Moyennes : <code>t.test(…, var.equal = TRUE)</code> (Student) si p ≥ α, sinon <code>var.equal = FALSE</code> (Welch, le défaut). '
          + 'Remarque : on fait souvent Welch directement, pour éviter d\'enchaîner les tests.'),
      scene: (S) => chaine(S, { actif: 2, branche: 'welch', notes: ['p = 0,135 et 0,557', 'p = 0,0171', 'Welch : p = 0,0125'] }) }
  ]
});
})();
