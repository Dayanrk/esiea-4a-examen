/* Monde 13 · L'examen — niveaux m13-n1 à m13-n5 (version 2 : le jeu se suffit à lui-même, tout passe par R).
   Le jour J simulé : un énoncé, on choisit la méthode, on construit le script complet dans R, on lit la sortie, on conclut.

   Progression (PROGRESSION-R.md, monde 13) : TOUT revient. Rien n'est écrit d'avance à part le chargement des données ; chaque
   ligne du script est un menu « expression entière » (3 ou 4 lignes complètes, chaque piège expliqué) ; aucun écran de cours,
   au plus un écran « méthode » par niveau ; 1 indice par question. Les pièges sont les erreurs d'examen : mauvais test,
   mauvais ddl, mauvaise queue, lower.tail, var.equal, correct =, oubli de p.adjust, conclusion mal lue.
   Le panneau « Ton script » se remplit comme au niveau m5-n2 ; à la fin de chaque niveau, le script complet est visible.

   Sources (non affichées) et données, avec les noms déjà vus dans les mondes 6, 9, 10 et 12 :
   - APD_S6b_Tests_parametriques_gaussiens : set.seed(31) ; x <- rnorm(30, mean = 10.7, sd = 2), t.test(x, mu = 10,
     alternative = "greater") ; set.seed(36) ; x1, x2 (30 et 35 valeurs), var.test, t.test(var.equal = TRUE), Welch.
   - APD_S7_ExercicesTestAdeGaus_R : exo1 (exercice 1, μ = 50 connue, H1 : σ² < 100), data_exo2 (exercice 2, σ² = 4,
     sigma.test), fil_A / fil_B (exercice 3, H1 : σ²_A > σ²_B), ech1 / ech2 (exercice 4, résistances), shapiro.test.
   - APD_S8 (tests d'indépendance) : tab_souris (2 × 2, Yates), cas 1 rang × dispersion, cas 2 photographies (exo2),
     cas 3 laminoir (exo3), yeux_cheveux (Fisher simulé) ; tests multiples : 10 capteurs (monde 10), exercice 2 (p8, Holm).
   - session4.ipynb (réseau bayésien) : Diabete_dataset.rds, gs avec whitelist S → C, bn.fit (mle),
     prop.table(table(diabete[, c("I", "D")]), margin = 2), compile(as.grain(rb)), setEvidence, querygrain, d-séparation.
   bnlearn n'existe pas dans webR : donnees/bnlearn-leger.R (chargé par matiere.js) le remplace, sans préfixe bnlearn::.
   gRain (vrai paquet, présent dans webR, absent en local) : r.paquets = ['gRain'] ; le code écrit library(gRain), comme
   session4. TeachingDemos (sigma.test) : r.paquets, appel TeachingDemos::sigma.test comme S7.
   Réalignement (Dayan, 2026-12-08) : tout le code juste (préludes, depart, cours) est celui des notebooks, ligne pour ligne
   (noms, formules, découpage des appels sur plusieurs lignes) ; les décisions « if … » et les calculs sans code source
   (variance à moyenne inconnue sur data_exo2) passent en QCM.

   Écarts des supports (le jeu donne le contenu juste) : S7 exercice 4, var.test(ech1, ech2) donne p = 0,03662 < 0,05 et
   pourtant var.equal = TRUE est appliqué : ici Welch (comme au monde 6) ; S8 cas 3, H1 écrite « indépendants » au lieu de
   « liés » ; session4, la cellule de l'exercice P(C | D) est vide (0,7755358). Les nombres vérifiés sont en tête de chaque
   niveau (Rscript 4.6.1 ; gRain et TeachingDemos recalculés en R de base, à revoir dans webR). */
(() => {
const { D, H } = JEU;
const L = APD.loi;
const ENCRE = '#1b2440', GRIS = '#55607a', GRISC = '#d6deee', ROUGE = '#b42318', VERT = '#157347', BLEU = '#2554c7', VIOLET = '#7c3aed',
  ROSE = '#be185d', ORANGE = '#c2410c', TEAL = '#0e7490', NUIT = '#1b2440', JAUNE = '#fde68a';

/* ---------------- aides communes au monde ---------------- */
const virg = (v, d = 3) => v == null || !Number.isFinite(v) ? '?' : String(Math.round(v * 10 ** d) / 10 ** d).replace('.', ',').replace('-', '−');
const T = (x, y, t, taille = 15, couleur = ENCRE, plus = '') =>
  D.txt(x, y, t, `font-size="${taille}" font-weight="800" fill="${couleur}" stroke="#fff" stroke-width="4" paint-order="stroke" ${plus}`);
const t0 = (x, y, t, taille = 14, couleur = ENCRE, plus = '') => D.txt(x, y, t, `font-size="${taille}" font-weight="700" fill="${couleur}" ${plus}`);
const fini = v => v != null && Number.isFinite(v);
const vals = (R, defaut) => { const o = { ...defaut }; for (const k in R) if (fini(R[k])) o[k] = R[k]; return o; };
const stu = k => x => L.dt(x, k), chi = k => x => L.dchisq(x, k), fis = (a, b) => x => L.df(x, a, b);
const ASTUCE = 'Choisis chaque ligne dans les menus : elle tourne pour de vrai dans R (▶ Exécuter, gratuit). Seul « Vérifier » compte. À droite, ton script d\'examen se construit.';

/* le panneau « Ton script » : SCRIPT = [[étape, ligne]] (étape −1 : déjà là), champs = [[étape, nom, valeur]] */
function fabriquePanneau(SCRIPT, champs, titre, sous) {
  return r => {
    const fait = k => k < 0 || r.i > k || (r.i === k && r.repondu);
    const lignes = SCRIPT.filter(([k]) => fait(k)).map(([, l]) => l);
    const neuves = SCRIPT.filter(([k]) => k >= 0 && r.i === k && r.repondu).length;
    const nb = champs.filter(([k]) => fait(k)).map(([k, nom, val]) => H.champ(nom, val, k >= 0 && r.i === k ? 'new' : ''));
    return H.code(lignes, neuves ? lignes.length - 1 : -1) + H.env('data', titre, sous, nb.join('') || H.vide('Les résultats arrivent au fil des questions.'));
  };
}

/* carte d'énoncé (sujet d'examen) : lignes = [texte, couleur?, mono?] ; renvoie du SVG */
function enonce(x, y, w, lettre, titre, lignes, o = {}) {
  const c = o.couleur || NUIT, h = o.h || 52 + lignes.length * 27;
  let s = `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#fff" stroke="${c}" stroke-width="${o.ep || 2.5}"/>`
    + `<path d="M${x} ${y + 14}a14 14 0 0 1 14 -14h${w - 28}a14 14 0 0 1 14 14v20h-${w}z" fill="${c}"/>`
    + t0(x + 14, y + 23, `${lettre ? lettre + ' · ' : ''}${titre}`, 15, '#fff', 'text-anchor="start"');
  lignes.forEach((l, i) => {
    const [t, coul = ENCRE, mono] = [].concat(l);
    s += `<path d="M${x + 12} ${y + 62 + i * 27}H${x + w - 12}" stroke="#e8edf6" stroke-width="1.2"/>`
      + t0(x + 16, y + 56 + i * 27, t, mono ? 13.5 : 15, coul, `text-anchor="start" ${mono ? D.MONO : ''}`);
  });
  return s + '</g>';
}

/* densité d'une loi sous H0 : aire de la p-valeur (violet), statistique observée qui glisse ; o.rep : cadre */
const REP = { x: 360, y: 40, w: 500, h: 250 };
async function loi(S, o) {
  const rep = { ...REP, ...(o.rep || {}) };
  let ymax = o.ymax;
  if (!ymax) { let m = 0; for (let i = 1; i < 240; i++) { const d = o.f(o.de + (o.a - o.de) * i / 240); if (Number.isFinite(d)) m = Math.max(m, d); } ymax = m * 1.12; }
  const R = APD.repere({ ...rep, de: o.de, a: o.a, ymax, grad: o.grad, titre: o.titre });
  let h = R.svg;
  for (const [u, v] of o.aire || []) h += R.aire(o.f, u, v, { couleur: VIOLET, opacite: 0.5 });
  h += R.courbe(o.f, { couleur: o.couleur || ROSE, ep: 3.5 });
  if (o.nom) h += T(R.X(o.nom[0]), R.Y(o.nom[1] * ymax), o.nom[2], 15, o.couleur || ROSE);
  for (const t of o.textes || []) h += T(R.X(t[0]), R.Y(t[1] * ymax), t[2], t[4] || 15, t[3] || ENCRE);
  const g = S.dessine(`<g>${h}</g>`);
  if (fini(o.stat)) {
    const v = Math.max(o.de, Math.min(o.a, o.stat)), xs = R.X(v), droite = xs > rep.x + rep.w * 0.6;
    const sg = S.dessine(`<g><path d="M${xs} ${R.base}V${R.base - 205}" stroke="${ENCRE}" stroke-width="3.5"/><path d="M${xs} ${R.base - 4}l-9 -16h18z" fill="${ENCRE}"/>`
      + T(xs + (droite ? -10 : 10), R.base - 210, o.statNom || '', 16, ENCRE, `text-anchor="${droite ? 'end' : 'start'}"`) + '</g>');
    if (o.anim) { const x0 = R.X(o.depuis ?? (o.de + o.a) / 2); await S.tween(900, k => sg.setAttribute('transform', `translate(${((x0 - xs) * (1 - k)).toFixed(1)} 0)`)); }
  } else if (o.anim) await S.apparait(g, 350);
  return R;
}

/* tampon de décision sous la loi */
const decision = (rejet, x = 610, y = 360) => APD.tampon(x, y, rejet ? 'H0 REJETÉE' : 'H0 CONSERVÉE', rejet ? ROUGE : VERT);

/* tableau de contingence : lignes / colonnes nommées, observés (et attendus sous les observés si o.att) */
function grille(x, y, t, o = {}) {
  const cw = o.cw || 110, ch = o.ch || (o.att ? 54 : 40), lw = o.lw || 110;
  let s = `<g>` + t0(x + lw + cw * t.cols.length / 2, y - 12, t.tc || '', 14, GRIS);
  t.cols.forEach((c, j) => { s += t0(x + lw + cw * j + cw / 2, y + 18, c, 14, ENCRE); });
  t.lignes.forEach((l, i) => {
    const yy = y + 30 + i * ch;
    s += t0(x + lw - 10, yy + ch / 2 + 5, l, 14, ENCRE, 'text-anchor="end"');
    t.val[i].forEach((v, j) => {
      const petit = o.att && t.att[i][j] < 5, xx = x + lw + cw * j;
      s += `<rect x="${xx + 3}" y="${yy + 3}" width="${cw - 6}" height="${ch - 6}" rx="8" fill="${petit ? '#fdebea' : '#f7f9fd'}" stroke="${petit ? ROUGE : GRISC}" stroke-width="${petit ? 2.5 : 1.5}"/>`
        + t0(xx + cw / 2, yy + (o.att ? 24 : ch / 2 + 6), v, 17, ENCRE);
      if (o.att) s += t0(xx + cw / 2, yy + 44, virg(t.att[i][j], 2), 13, petit ? ROUGE : BLEU);
    });
  });
  if (o.att) s += t0(x + lw + cw * t.cols.length / 2, y + 30 + t.lignes.length * ch + 22, 'en bleu : effectifs attendus sous H0', 13, BLEU);
  return s + '</g>';
}

/* p-valeurs brutes (bleu) et ajustées par Holm (vert, pleines si ≤ 0,05), échelle logarithmique */
function pointsP(P, AJ, o = {}) {
  const m = P.length, x = 110, w = 720, y = 40, h = 290, X = i => x + (i + 0.5) * w / m, Y = p => y + h * (Math.log10(p) / -4);
  let s = `<path d="M${x} ${y}V${y + h}H${x + w}" stroke="${GRIS}" stroke-width="2" fill="none"/>`;
  [1, 0.1, 0.01, 0.001, 0.0001].forEach(p => { s += `<path d="M${x - 6} ${Y(p)}h6" stroke="${GRIS}" stroke-width="2"/>` + t0(x - 10, Y(p) + 5, String(p).replace('.', ','), 13, GRIS, 'text-anchor="end"'); });
  s += `<path d="M${x} ${Y(0.05)}H${x + w}" stroke="${ROUGE}" stroke-width="2.5" stroke-dasharray="7 5"/>` + T(x + w, Y(0.05) - 8, 'α = 0,05', 14, ROUGE, 'text-anchor="end"');
  P.forEach((p, i) => {
    s += t0(X(i), y + h + 22, i + 1, 14, ENCRE);
    if (o.voir) s += `<path d="M${X(i)} ${Y(p)}V${Y(AJ[i])}" stroke="${GRISC}" stroke-width="3"/><circle cx="${X(i)}" cy="${Y(AJ[i])}" r="8" fill="${AJ[i] <= 0.05 ? VERT : '#fff'}" stroke="${VERT}" stroke-width="2.5"/>`;
    s += `<circle cx="${X(i)}" cy="${Y(p)}" r="7" fill="${BLEU}" opacity="${o.voir ? 0.45 : 1}"/>`;
  });
  s += t0(x + w / 2, y + h + 46, o.nom || 'test', 14, GRIS) + T(x + 12, y + 18, o.voir ? 'bleu : p brutes · vert : p ajustées par Holm (pleines si ≤ 0,05)' : `les ${m} p-valeurs (échelle logarithmique)`, 14, o.voir ? VERT : BLEU, 'text-anchor="start"');
  return `<g>${s}</g>`;
}

/* ---------------- l'arbre de décision : de l'énoncé à la fonction R ---------------- */
const AR = {
  racine: [450, 24, 320, 32, ['l\'énoncé : que mesure-t-on ?']],
  compte: [132, 92, 210, 44, ['des comptages', 'tableau de contingence']],
  mesure: [570, 92, 230, 44, ['des mesures', 'loi normale ?']],
  norm: [570, 158, 250, 30, ['shapiro.test : p-value > α'], true],
  une: [445, 222, 160, 30, ['une population']],
  deux: [757, 222, 160, 30, ['deux populations']],
  khi2: [70, 296, 122, 50, ['attendus ≥ 5', 'chisq.test(tab)']],
  fisher: [195, 296, 122, 50, ['attendus &lt; 5', 'fisher.test(tab)']],
  moy1: [320, 296, 122, 50, ['une moyenne', 't.test(x, mu =)']],
  varc: [445, 296, 122, 50, ['σ², μ connue', 'pchisq(Q_obs, df = n)']],
  vari: [570, 296, 122, 50, ['σ², μ inconnue', 'sigma.test(x)']],
  var2: [695, 296, 122, 50, ['deux variances', 'var.test(x, y)']],
  moy2: [820, 296, 122, 50, ['deux moyennes', 't.test(x, y)']],
  multi: [450, 370, 560, 32, ['plusieurs tests à la fois : p.adjust(p, method = "holm")']]
};
const AR_ARCS = [['racine', 'compte'], ['racine', 'mesure'], ['compte', 'khi2'], ['compte', 'fisher'], ['mesure', 'norm'], ['norm', 'une'], ['norm', 'deux'],
  ['une', 'moy1'], ['une', 'varc'], ['une', 'vari'], ['deux', 'var2'], ['deux', 'moy2']];
/* o.actif : clés surlignées ; o.estompe : tout le reste pâle */
function arbre(o = {}) {
  const actif = o.actif || [], c = o.couleur || BLEU;
  let s = '<g>';
  AR_ARCS.forEach(([a, b]) => {
    const [xa, ya, , ha] = AR[a], [xb, yb, , hb] = AR[b], on = actif.includes(a) && actif.includes(b);
    s += `<path d="M${xa} ${ya + ha / 2}L${xb} ${yb - hb / 2}" stroke="${on ? c : '#b7c2d8'}" stroke-width="${on ? 4 : 2}" opacity="${o.estompe && !on ? 0.35 : 1}"/>`;
  });
  for (const [k, [x, y, w, h, lignes, mono]] of Object.entries(AR)) {
    const on = actif.includes(k), feuille = lignes.length === 2 && h === 50;
    s += `<g data-k="${k}" opacity="${o.estompe && !on ? 0.35 : 1}"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="10" fill="${on ? '#e6eeff' : '#fff'}" stroke="${on ? c : '#9aa6bd'}" stroke-width="${on ? 3.5 : 1.8}"/>`;
    if (lignes.length === 1) s += t0(x, y + 5, lignes[0], mono ? 12.5 : 13.5, ENCRE, mono ? D.MONO : '');
    else s += t0(x, y - 5, lignes[0], 12.5, feuille ? GRIS : ENCRE) + t0(x, y + 14, lignes[1], feuille ? 12 : 12.5, feuille ? (on ? c : ENCRE) : GRIS, feuille ? D.MONO : '');
    s += '</g>';
  }
  return s + '</g>';
}

/* ---------------- les données de la source (pour R, et pour dessiner) ---------------- */
const ECH1 = [4.651, 9.499, 6.919, 8.527, 6.318, 12.572, 13.919, 2.205, 10.357, 10.602, 4.698, 10.606, 7.162, 8.305, 10.079, 9.19, 8.081, 8.5,
  7.524, 7.133, 8.671, 0.103, 9.233, 12.994, 4.467, 5.01, 12.387, 5.219, 11.49, 5.57, 7.05, 5.691];
const ECH2 = [5.228, 6.768, 4.779, 6.718, 3.893, 2.311, 3.687, 4.813, 6.944, 0, 4.369, 4.153, 4.65, 6.683, 2.232, 8.404, 5.492, 0.01,
  4.311, 7.947, 7.604, 3.724, 4.774, 4.268, 6.433, 1.129, 5.911, 4.961, 5.591, 3.226, 3.661, 6.543, 2.584, 4.188, 5.794, 1.301, 0.03];
/* le code des données, tel quel (mêmes lignes que les mondes 6, 9 et 10) */
const SRC_ALPHA = 'alpha <- 0.05';
const SRC_X = 'set.seed(31)\nx <- rnorm(30, mean = 10.7, sd = 2)';
const SRC_X12 = 'set.seed(36)\nx1 <- rnorm(30, mean = 10, sd = 2)\nx2 <- rnorm(35, mean = 12, sd = 2)';
const SRC_EXO1 = "exo1 <- c(\n 40.34, 52.22, 58.68, 31.23, 53.43, 54.05, 45.40, 45.63, 45.48, 42.88, 46.18, 42.01,\n 43.79, 50.52, 57.68, 49.12, 45.91, 42.71, 43.30, 69.33, 51.07, 46.07, 46.48, 53.68,\n 44.45, 38.41, 54.60, 41.81, 49.88, 42.51, 58.82, 46.20, 44.32, 45.99, 36.97\n)";
const SRC_EXO2 = "data_exo2 <- c(\n    1.16, 2.7, -0.06, 2.01, 1.65, 0.89, 0.06, -1.28, 3.89, 3.18, -0.45, 1.93, 1.53, 2.06, 1.9, 1.27,\n    2.62, 0.85, 1.1, 1.37, 0.33, 3.95, 0.79, 2.08, -0.12, 1.52, 3.25, 0.89, 2.43, 2.08, 1.23\n)";
const SRC_FIL_A = "fil_A <- c(1.073, 1.09, 1.103, 1.071, 1.097, 1.128, 0.974, 0.985, 0.95, 1.071, 0.984,\n           1.074, 0.953, 0.962, 0.942, 1.069, 1, 0.963, 0.898, 1.021, 0.959, 1.047,\n           1.02, 0.938, 0.873, 0.995, 1.039, 1.021, 1.104, 0.99, 1.012, 0.963,\n           0.935, 1.027, 0.916, 1.083, 1.055, 1.049, 0.919, 0.875\n          )";
const SRC_FIL_B = "fil_B <- c(1.056, 1.068, 1.048, 0.969, 1.134, 1.103, 1.052, 1.001, 1.062, 1.037,\n           1.152, 1.014, 1.037, 1.063, 0.986, 1.074, 1.102, 1.001, 1.082, 1.014,\n           1.068, 1.063, 1.021, 1.104, 1.106, 1.016, 1.073, 1.038, 1.025, 1.057,\n           0.985, 1.029, 1.101\n          )";
const SRC_ECH = "ech1 <- c(4.651, 9.499, 6.919, 8.527, 6.318, 12.572, 13.919, 2.205, 10.357,\n          10.602, 4.698, 10.606, 7.162, 8.305, 10.079, 9.19, 8.081, 8.5,\n          7.524, 7.133, 8.671, 0.103, 9.233, 12.994, 4.467, 5.01, 12.387,\n          5.219, 11.49, 5.57, 7.05, 5.691\n)\n\nech2 <- c(5.228, 6.768, 4.779, 6.718, 3.893, 2.311, 3.687, 4.813, 6.944,\n          0, 4.369, 4.153, 4.65, 6.683, 2.232, 8.404, 5.492, 0.01,\n          4.311, 7.947, 7.604, 3.724, 4.774, 4.268, 6.433, 1.129, 5.911,\n          4.961, 5.591, 3.226, 3.661, 6.543, 2.584, 4.188, 5.794, 1.301, 0.03\n)";
const R_SOURIS = 'tab_souris <- matrix(c(19, 13,\n                       21,  2),\n                     nrow = 2, byrow = TRUE,\n                     dimnames = list(\n'
  + '                       Groupe = c("Contrôle", "Traitement"),\n                       Tumeur = c("Présente", "Absente")\n                     ))';
const R_YC = 'tab_yeux_cheveux <- matrix(\n  c(14,24,5,1,\n     3,11,3,2,\n     1,6,3,3,\n     4,17,4,19),\n  nrow = 4, byrow = TRUE,\n  dimnames = list(\n'
  + '    Yeux = c("Marron", "Noisette", "Vert", "Bleu"),\n    Cheveux = c("Brun", "Châtain", "Roux", "Blond")\n  )\n)';
const R_P10 = 'p <- c(0.0008,0.004,0.009,0.013,0.021,0.031,0.044,0.071,0.18,0.62)';
const P8R = 'p <- c(0.001, 0.004, 0.006, 0.011,\n       0.018, 0.041, 0.12, 0.48)';

/* =====================================================================================================================
   Niveau 1 · Quel test choisir ? — de l'énoncé à la fonction R : sept énoncés courts, un appel à choisir pour chacun.
   Sources : S6b (x, set.seed(31), t.test greater ; x1 / x2, set.seed(36)) ; S7 exercices 1 et 3 (exo1, fil_A / fil_B) ;
   S8 (cas 1 rang × dispersion, tab_souris, correct =) ; tests multiples (10 capteurs, Holm).
   Nombres vérifiés (Rscript 4.6.1) : x : shapiro p = 0.4877246 (W = 0.96807) ; t.test(x, mu = 10, "greater") t = 2.129144,
   p = 0.02092937 ; bilatéral 0.04185874 ; « less » 0.9790706 ; sans mu 1.600105e-24.
   exo1 : Q = 19.93243 ; pchisq(Q, 35) = 0.01920886 ; df = 34 : 0.02631591 ; lower.tail = FALSE : 0.9807911 ; 2 × : 0.03841772 ;
   (n − 1) var / 100 = 17.67691 ; sum(exo1 − 50)^2 / 100 = 78.94322 ; / 10 : 199.3243.
   fil_A / fil_B : F = 2.3976 (39 et 32 ddl), p = 0.006387 ; bilatéral 0.01277327 ; ordre inversé 0.9936134 ; t.test 0.9996998.
   x1 / x2 : var.test p = 0.5326693 (F = 1.247297), « less » 0.7336653 ; Student t = −3.9015, 63 ddl, p = 0.000235 ;
   Welch p = 0.0002768471 ; Student « less » 0.0001174917 ; t.test(x1, mu = mean(x2)) 2.370326e-05.
   tab_souris : sans Yates X² = 6.8781, p = 0.008725761 ; Yates 5.3625, p = 0.02057389 ; fisher 0.01304364 ; attendus
   23.27, 8.727, 16.73, 6.273 ; vecteur c(19, 13, 21, 2) : 3 ddl, p = 0.001184.
   10 capteurs : 7 rejets sans correction ; Holm 0.008 0.036 0.072 … → capteurs 1 et 2 ; p / 10 : 9 ; Holm ≤ 0,05 / 10 : aucun.
   ===================================================================================================================== */
const PRELUDE1 = [SRC_ALPHA, SRC_X, SRC_EXO1, SRC_FIL_A, SRC_FIL_B, SRC_X12, R_SOURIS, R_P10].join('\n');
const L1C = ['n <- 35', 'sigma0_sq <- 100', 'sum_sq_known_mean <- ___', '', 'Q_obs <- sum_sq_known_mean / sigma0_sq', 'p_value_less <- ___', '',
  'c(', '  statistic = Q_obs,', '  df = n,', '  p_value = p_value_less,', '  reject_H0 = p_value_less < alpha', ')'].join('\n');
const SUJET1 = [
  ['A', 'Rang × dispersion de 1 350 pièces : un lien ?'],
  ['B', '30 mesures x : la moyenne dépasse-t-elle 10 ? (σ inconnu)'],
  ['C', '35 mesures exo1, μ = 50 connue : σ² &lt; 100 ?'],
  ['D', 'Sel : fil_A (40) plus variable que fil_B (33) ?'],
  ['E', 'x1 (30) et x2 (35) : même moyenne ?'],
  ['F', 'Souris : traitement × tumeur, khi-deux sans correction'],
  ['G', 'Dix capteurs testés : lesquels signaler (risque global 5 %) ?']];
async function sujet1(S, o = {}) {
  let s = `<rect x="70" y="10" width="760" height="380" rx="16" fill="#fff" stroke="${NUIT}" stroke-width="2.5"/>`
    + `<path d="M70 26a16 16 0 0 1 16 -16h728a16 16 0 0 1 16 16v18h-760z" fill="${NUIT}"/>` + t0(450, 33, 'Sujet · sept énoncés, sept appels à trouver', 16, '#fff');
  const g = S.dessine(`<g>${s}</g>`);
  for (let i = 0; i < SUJET1.length; i++) {
    const [l, t] = SUJET1[i], y = 80 + i * 44, ok = (o.faits || []).includes(l);
    const li = S.dessine(`<g><path d="M96 ${y + 12}H804" stroke="#e8edf6" stroke-width="1.5"/><circle cx="110" cy="${y - 5}" r="15" fill="${ok ? VERT : NUIT}"/>`
      + t0(110, y, l, 15, '#fff') + t0(138, y, t, 16, ENCRE, 'text-anchor="start"') + (ok ? t0(790, y, '✓', 20, VERT, 'text-anchor="end"') : '') + '</g>');
    if (o.anim) { li.style.opacity = 0; await S.pause(160); await S.apparait(li, 250); }
  }
  return g;
}
const SCRIPT1 = [
  [-1, '# Données déjà chargées : alpha, x, exo1, fil_A, fil_B, x1, x2, tab_souris, p'],
  [1, '# A. un tableau d\'effectifs : chisq.test sur la matrice'],
  [2, '# B. une moyenne, σ inconnu, H1 : m > 10'], [2, 't.test(x, mu = 10, alternative = "greater")'],
  [3, '# C. une variance, μ = 50 connue, H1 : σ² < 100'], [3, 'sum_sq_known_mean <- sum((exo1-50)^2)'], [3, 'Q_obs <- sum_sq_known_mean / sigma0_sq'], [3, 'p_value_less <- pchisq(Q_obs, df = n)'],
  [4, '# D. deux variances, H1 : σ²A > σ²B'], [4, 'var.test('], [4, '  fil_A,'], [4, '  fil_B,'], [4, '  alternative = "greater",'], [4, '  ratio = 1,'], [4, '  conf.level = 0.90'], [4, ')'],
  [5, '# E. deux moyennes'], [5, 'var.test(x1, x2, alternative = "two.sided")'], [5, 't.test(x1, x2,'], [5, '       alternative = "two.sided",'], [5, '       var.equal = TRUE)'],
  [6, '# F. tableau 2 × 2, sans correction de Yates'], [6, 'chi_souris <- chisq.test(tab_souris, correct = FALSE)'],
  [7, '# G. dix tests, risque global 5 % : Holm'], [7, 'p.adjust(p, method = "holm") <= alpha']];
const CHAMPS1 = [[1, 'A · khi-deux', 'chisq.test(tab)'], [2, 'B · Student, une queue', 'p = 0,0209 : rejet'], [3, 'C · χ² à 35 ddl', 'p = 0,0192 : rejet'],
  [4, 'D · Fisher', 'p = 0,0064 : rejet'], [5, 'E · Student', 'p = 0,000235 : rejet'], [6, 'F · khi-deux 2 × 2', 'p = 0,0087 : rejet'], [7, 'G · Holm', 'capteurs 1 et 2']];
const panneau1 = fabriquePanneau(SCRIPT1, CHAMPS1, 'Ta copie', 'une conclusion par énoncé');
const CHEMIN = { A: ['racine', 'compte', 'khi2'], B: ['racine', 'mesure', 'norm', 'une', 'moy1'], C: ['racine', 'mesure', 'norm', 'une', 'varc'],
  D: ['racine', 'mesure', 'norm', 'deux', 'var2'], E: ['racine', 'mesure', 'norm', 'deux', 'moy2'], F: ['racine', 'compte', 'khi2'], G: ['multi'] };

JEU.niveau('m13-n1', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE1 },
  description: 'Une copie d\'examen, sept énoncés courts et l\'arbre de décision qui mène de l\'énoncé à la fonction R ; chaque test se termine par sa loi sous H0 et l\'aire de sa p-valeur',
  astuce: ASTUCE,
  panneau: panneau1,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `<p>Le jour de l'examen, chaque exercice commence par un <b>énoncé</b>, et la première difficulté n'est pas le code : c'est de <b>reconnaître le test</b>. Une fois le test trouvé, l'appel R tient en une ligne.</p>
        <p>Voici sept énoncés courts, comme sur un sujet. Les données sont déjà chargées dans R. Pour chacun, tu choisis l'appel exact (la fonction, l'échantillon, <code>mu</code>, <code>alternative</code>, <code>var.equal</code>, <code>correct</code>…), R l'exécute, et tu lis la p-valeur.</p>
        <p>Ta mission : sept énoncés, sept bons appels. Le risque est α = 5 % partout.</p>`,
      scene: (S, r) => sujet1(S, { anim: r.anim }) },

    { titre: 'L\'arbre de décision',
      cours: [
        { texte: '<p><b>Méthode.</b> Quatre questions, toujours dans le même ordre, mènent de l\'énoncé à la fonction R.</p>',
          faire: 'Passe les quatre questions.', action: { bascule: ['comptages ou mesures ?', 'normalité', 'une ou deux populations ?', 'quel paramètre ?'] },
          apres: ['<p><b>Des comptages</b> croisés dans un tableau (deux variables qualitatives) : test d\'indépendance. <b>Des mesures</b> (des nombres) : tests sur une moyenne ou une variance.</p>',
            '<p>Les tests sur des mesures de ce sujet supposent une <b>loi normale</b> : on le vérifie d\'abord avec <code>shapiro.test</code> sur l\'échantillon. Si sa p-value est &gt; α, la normalité n\'est pas rejetée et on continue.</p>',
            '<p><b>Un</b> échantillon comparé à une valeur fixée (10, 50, 100…), ou <b>deux</b> échantillons comparés entre eux ?</p>',
            '<p>Enfin le paramètre : moyenne ou variance, et pour une variance seule, μ connue (Q à n ddl) ou inconnue (n − 1 ddl, <code>sigma.test</code>). Pour un tableau : les attendus décident entre khi-deux et Fisher. Et si l\'énoncé fait <b>plusieurs tests</b> à la fois : <code>p.adjust</code>.</p>'],
          scene: (S, c) => S.dessine(arbre({ actif: c.choix == null ? [] : [['racine', 'compte', 'mesure'], ['mesure', 'norm'], ['norm', 'une', 'deux'],
            ['une', 'deux', 'khi2', 'fisher', 'moy1', 'varc', 'vari', 'var2', 'moy2', 'multi']][c.choix] })) }
      ],
      q: { p: 'Énoncé A : un industriel classe 1 350 pièces selon le rang (court, moyen, long) et la dispersion (faible, importante). Effectifs : 470 et 27 (court), 350 et 50 (moyen), 380 et 73 (long), rangés dans une matrice 3 × 2. Y a-t-il un lien entre rang et dispersion ? Quel test ?', colonne: true, o: [
        ['<code>chisq.test</code> sur la matrice', true, 'Deux variables qualitatives croisées dans un tableau d\'effectifs : test d\'indépendance du khi-deux (tous les attendus sont grands ici, le plus petit vaut 44,4).'],
        ['<code>t.test</code> sur la matrice', false, 't.test compare des moyennes de mesures. Ici, ce sont des comptages croisés, et la question est le lien entre deux variables.'],
        ['<code>shapiro.test</code> sur la matrice', false, 'La normalité concerne des mesures. Un tableau d\'effectifs ne se teste pas ainsi, et la question porte sur le lien.'],
        ['<code>chisq.test</code> sur le vecteur des six effectifs', false, 'Avec un vecteur, chisq.test fait un test d\'adéquation (les six cases équiprobables ?), pas un test d\'indépendance : il faut le tableau à deux entrées.']] },
      scene: (S, r) => S.dessine(arbre({ actif: r.repondu ? CHEMIN.A : ['racine'] })) },

    { titre: 'B · Une moyenne',
      q: { p: 'Énoncé B : 30 mesures <code>x</code> d\'une machine réglée sur 10, loi normale, σ inconnu. Au risque 5 %, la moyenne dépasse-t-elle 10 ? Écris l\'appel.', r: {
        depart: '___',
        choix: [
          ['t.test(x, mu = 10, alternative = "greater")', ['t.test(x, mu = 10, alternative = "two.sided")', 'H₁ : m &gt; 10 est unilatérale. « two.sided » fait le test bilatéral : p = 0,0419, le double.'],
            ['t.test(x, mu = 10, alternative = "less")', '« less » teste H₁ : m &lt; 10, le sens contraire : p = 0,979.'],
            ['t.test(x, alternative = "greater")', 'Sans mu, R teste m &gt; 0 : p ≈ 1,6 × 10⁻²⁴, la réponse à une autre question.']]
        ],
        indices: ['Student, avec la valeur de l\'énoncé dans mu et le sens de H₁ dans alternative.'],
        valeurs: ['t.test(x, mu = 10, alternative = "greater")$statistic', 't.test(x, mu = 10, alternative = "greater")$p.value'],
        ex: 't = 2,13 avec 29 ddl, p-value = 0,0209 &lt; 0,05 : on rejette H₀, la moyenne dépasse 10.' } },
      scene: async (S, r) => {
        S.dessine(enonce(20, 30, 310, 'B', 'une moyenne', ['30 mesures x, loi normale', 'machine réglée sur 10', 'σ inconnu', 'H0 : m = 10', 'H1 : m > 10', 'α = 5 %']));
        if (!r.repondu) return S.dessine(arbre({ actif: CHEMIN.B, estompe: true }).replace('<g>', '<g transform="translate(560 40) scale(.36)">'));
        const K = 't.test(x, mu = 10, alternative = "greater")', v = vals(r.R, { [K + '$statistic']: 2.129144, [K + '$p.value']: 0.02092937 }), t = v[K + '$statistic'];
        await loi(S, { f: stu(29), de: -4, a: 4, grad: [-2, 0, 2], titre: 'Student, 29 ddl', aire: [[t, 4]], stat: t, statNom: `t = ${virg(t, 2)}`, anim: r.anim, depuis: 0,
          textes: [[2.9, 0.42, `p = ${virg(v[K + '$p.value'], 4)}`, VIOLET]] });
        S.dessine(decision(v[K + '$p.value'] < 0.05));
      } },

    { titre: 'C · Une variance, μ connue',
      q: { p: 'Énoncé C : 35 mesures <code>exo1</code>, loi normale de moyenne <b>connue</b> μ = 50. Au risque 5 % : H₀ : σ² = 100 contre H₁ : σ² &lt; 100. Complète la somme des carrés et la p-valeur.', r: {
        depart: L1C,
        choix: [
          ['sum((exo1-50)^2)', ['sum((exo1-mean(exo1))^2)', 'C\'est la somme des carrés quand μ est inconnue (estimée par la moyenne) : Q = 17,68. Ici μ = 50 est connue : Σ(xᵢ − 50)².'],
            ['sum(exo1-50)^2', 'Le carré est sorti de la somme : on élève au carré la somme des écarts (Q = 78,9) au lieu de sommer les carrés des écarts.'],
            ['sum((exo1-100)^2)', '100 est σ₀², la variance de H₀ (elle divise ensuite) ; la moyenne connue est μ = 50.']],
          ['pchisq(Q_obs, df = n)', ['pchisq(Q_obs, df = n - 1)', 'μ connue : n = 35 degrés de liberté. n − 1 sert quand μ est estimée. p = 0,0263, faux.'],
            ['pchisq(Q_obs, df = n, lower.tail = FALSE)', 'H₁ : σ² &lt; 100 : ce sont les petites valeurs de Q qui accusent H₀, la queue de gauche. lower.tail = FALSE donne la queue de droite : 0,981.'],
            ['2 * pchisq(Q_obs, df = n)', 'Le double sert au test bilatéral (H₁ : σ² ≠ 100). Ici H₁ est unilatérale : 0,0384, faux.']]
        ],
        indices: ['μ est connue : on s\'en sert dans la somme des carrés, et la loi a n ddl. H₁ « &lt; » : la queue de gauche.'],
        valeurs: ['Q_obs', 'p_value_less'],
        ex: 'Q = 19,93, loi du khi-deux à 35 ddl, queue de gauche : p = 0,0192 &lt; 0,05, reject_H0 = 1 (TRUE). On rejette H₀ : la variance est inférieure à 100.' } },
      scene: async (S, r) => {
        S.dessine(enonce(20, 30, 310, 'C', 'une variance', ['35 mesures exo1, loi normale', 'μ = 50 connue', 'H0 : σ² = 100', 'H1 : σ² &lt; 100', 'α = 5 %']));
        if (!r.repondu) return S.dessine(arbre({ actif: CHEMIN.C, estompe: true }).replace('<g>', '<g transform="translate(560 40) scale(.36)">'));
        const w = vals(r.R, { Q_obs: 19.93243, p_value_less: 0.01920886 }), v = { Q: w.Q_obs, p_val: w.p_value_less };
        await loi(S, { f: chi(35), de: 0, a: 75, grad: [0, 20, 35, 50, 70], titre: 'khi-deux, 35 ddl', aire: [[0, v.Q]], stat: v.Q, statNom: `Q = ${virg(v.Q, 2)}`, anim: r.anim, depuis: 35,
          textes: [[60, 0.6, `p = ${virg(v.p_val, 4)}`, VIOLET]] });
        S.dessine(decision(v.p_val < 0.05));
      } },

    { titre: 'D · Deux variances',
      q: { p: 'Énoncé D : teneurs en sel de deux fabrications, <code>fil_A</code> (40 mesures) et <code>fil_B</code> (33), lois normales. Au risque 5 %, la variance de A est-elle plus grande que celle de B ? Complète l\'appel.', r: {
        depart: '___(\n  fil_A,\n  fil_B,\n  alternative = ___,\n  ratio = 1,\n  conf.level = 0.90\n)',
        choix: [
          ['var.test', ['t.test', 't.test compare les moyennes, pas les variances : p = 0,9997, la réponse à une autre question.'],
            ['chisq.test', 'chisq.test croise des comptages ; fil_A et fil_B sont des mesures, et la question porte sur leurs variances.']],
          ['"greater"', ['"two.sided"', 'H₁ : σ²_A &gt; σ²_B est unilatérale. « two.sided » fait le test bilatéral : p = 0,0128, le double.'],
            ['"less"', '« less » teste σ²_A &lt; σ²_B, le sens contraire : p = 0,994.']]
        ],
        indices: ['Deux variances : le test de Fisher, A en premier, et le sens de H₁.'],
        valeurs: ['var.test(fil_A, fil_B, alternative = "greater")$statistic', 'var.test(fil_A, fil_B, alternative = "greater")$p.value'],
        ex: 'F = 2,40 avec 39 et 32 ddl, p-value = 0,0064 &lt; 0,05 : on rejette H₀, la teneur en sel de A est plus variable. (conf.level ne règle que l\'intervalle de confiance affiché, pas la p-valeur.)' } },
      scene: async (S, r) => {
        S.dessine(enonce(20, 30, 310, 'D', 'deux variances', ['fil_A : 40 mesures', 'fil_B : 33 mesures', 'lois normales', 'H0 : σ²A = σ²B', 'H1 : σ²A > σ²B', 'α = 5 %']));
        if (!r.repondu) return S.dessine(arbre({ actif: CHEMIN.D, estompe: true }).replace('<g>', '<g transform="translate(560 40) scale(.36)">'));
        const K = 'var.test(fil_A, fil_B, alternative = "greater")', w = vals(r.R, { [K + '$statistic']: 2.397633, [K + '$p.value']: 0.006387 }),
          v = { 'res$statistic': w[K + '$statistic'], 'res$p.value': w[K + '$p.value'] }, F = v['res$statistic'];
        await loi(S, { f: fis(39, 32), de: 0, a: 3.5, grad: [0, 1, 2, 3], titre: 'Fisher, 39 et 32 ddl', aire: [[F, 3.5]], stat: F, statNom: `F = ${virg(F, 2)}`, anim: r.anim, depuis: 1,
          textes: [[2.9, 0.35, `p = ${virg(v['res$p.value'], 4)}`, VIOLET]] });
        S.dessine(decision(v['res$p.value'] < 0.05));
      } },

    { titre: 'E · Deux moyennes',
      q: { p: 'Énoncé E : <code>x1</code> (30 mesures) et <code>x2</code> (35), lois normales (Shapiro les accepte). Au risque 5 %, les moyennes sont-elles égales ? D\'abord les variances, puis le bon test des moyennes.', r: {
        depart: '___\nt.test(x1, x2,\n       alternative = ___,\n       var.equal = ___)',
        choix: [
          ['var.test(x1, x2, alternative = "two.sided")', ['t.test(x1, x2, alternative = "two.sided")', 'C\'est déjà un test des moyennes (Welch) : il ne dit rien des variances, et c\'est lui qui doit choisir var.equal.'],
            ['var.test(x1, x2, alternative = "less")', 'Pour choisir Student ou Welch, on teste l\'égalité des variances en bilatéral : « less » donne 0,734.']],
          ['"two.sided"', ['"less"', 'H₁ est « m₁ ≠ m₂ » : un test bilatéral. « less » donne la moitié, 0,000117.'],
            ['"greater"', '« greater » teste m₁ &gt; m₂ : p ≈ 1, alors que H₁ est « m₁ ≠ m₂ », bilatérale.']],
          ['TRUE', ['FALSE', 'var.test donne p = 0,533 ≥ 0,05 : variances égales, la démarche donne Student, var.equal = TRUE. FALSE, c\'est Welch (p = 0,00028), pas le test demandé.']]
        ],
        indices: ['p-value de var.test d\'abord ; si elle est ≥ α, variances égales : Student, var.equal = TRUE.'],
        valeurs: ['var.test(x1, x2, alternative = "two.sided")$p.value', 't.test(x1, x2, var.equal = TRUE)$statistic', 't.test(x1, x2, var.equal = TRUE)$p.value'],
        ex: 'var.test : p-value = 0,533 ≥ 0,05, variances égales, donc Student. t = −3,90 avec 63 ddl, p = 0,000235 &lt; 0,05 : on rejette H₀, les moyennes diffèrent (10,23 contre 12,07).' } },
      scene: async (S, r) => {
        S.dessine(enonce(20, 30, 310, 'E', 'deux moyennes', ['x1 : 30 mesures', 'x2 : 35 mesures', 'lois normales', 'H0 : m1 = m2', 'H1 : m1 ≠ m2', 'α = 5 %']));
        if (!r.repondu) return S.dessine(arbre({ actif: CHEMIN.E, estompe: true }).replace('<g>', '<g transform="translate(560 40) scale(.36)">'));
        const K = ['var.test(x1, x2, alternative = "two.sided")$p.value', 't.test(x1, x2, var.equal = TRUE)$statistic', 't.test(x1, x2, var.equal = TRUE)$p.value'],
          w = vals(r.R, { [K[0]]: 0.5326693, [K[1]]: -3.901535, [K[2]]: 0.000235 }), v = { p_var: w[K[0]], 'res$statistic': w[K[1]], 'res$p.value': w[K[2]] }, t = v['res$statistic'];
        await loi(S, { f: stu(63), de: -5, a: 5, grad: [-4, -2, 0, 2, 4], titre: 'Student, 63 ddl', aire: [[-5, -Math.abs(t)], [Math.abs(t), 5]], stat: t, statNom: `t = ${virg(t, 2)}`, anim: r.anim, depuis: 0,
          textes: [[3, 0.55, `p = ${virg(v['res$p.value'], 6)}`, VIOLET], [-3.2, 0.95, `var.test : p = ${virg(v.p_var, 3)}`, GRIS, 14]] });
        S.dessine(decision(v['res$p.value'] < 0.05));
      } },

    { titre: 'F · Un tableau 2 × 2',
      q: { p: 'Énoncé F : 55 souris, traitées ou non, avec ou sans tumeur (la matrice <code>tab_souris</code>). Test du khi-deux d\'indépendance au risque 5 %, <b>sans correction de continuité</b>.', r: {
        depart: 'chi_souris <- ___\nchi_souris\nchi_souris$expected',
        choix: [
          ['chisq.test(tab_souris, correct = FALSE)', ['chisq.test(tab_souris, correct = TRUE)', 'correct = TRUE applique la correction de Yates : X² = 5,36, p = 0,0206. L\'énoncé la refuse : correct = FALSE.'],
            ['chisq.test(c(19, 13, 21, 2))', 'Un vecteur : R fait un test d\'adéquation (quatre cases équiprobables ?), avec 3 ddl et p = 0,0012. Pas un test d\'indépendance : il faut la matrice.'],
            ['fisher.test(tab_souris)', 'Le test exact de Fisher (p = 0,0130) sert quand des effectifs attendus sont trop petits. Ici le plus petit vaut 6,27, et l\'énoncé demande le khi-deux.']]
        ],
        indices: ['Le khi-deux sur la matrice, et l\'argument qui coupe la correction de Yates.'],
        valeurs: ['chi_souris$statistic', 'chi_souris$p.value'],
        ex: 'Attendus 23,27 ; 8,73 ; 16,73 ; 6,27 : tous ≥ 5. X² = 6,88 avec 1 ddl, p = 0,0087 &lt; 0,05 : on rejette H₀, tumeur et traitement sont liés.' } },
      scene: async (S, r) => {
        const t = { lignes: ['Contrôle', 'Traitement'], cols: ['Présente', 'Absente'], tc: 'Tumeur', val: [[19, 13], [21, 2]], att: [[23.27273, 8.727273], [16.72727, 6.272727]] };
        S.dessine(grille(40, 70, t, { att: r.repondu }));
        if (!r.repondu) return S.dessine(arbre({ actif: CHEMIN.F, estompe: true }).replace('<g>', '<g transform="translate(560 40) scale(.36)">'));
        const w = vals(r.R, { 'chi_souris$statistic': 6.878, 'chi_souris$p.value': 0.008725761 }), v = { 'res$statistic': w['chi_souris$statistic'], 'res$p.value': w['chi_souris$p.value'] }, X = v['res$statistic'];
        await loi(S, { f: chi(1), de: 0, a: 10, ymax: 0.6, grad: [0, 2, 4, 6, 8, 10], titre: 'khi-deux, 1 ddl', aire: [[X, 10]], stat: X, statNom: `X² = ${virg(X, 2)}`, anim: r.anim, depuis: 1,
          rep: { x: 420, w: 450 }, textes: [[8.4, 0.3, `p = ${virg(v['res$p.value'], 4)}`, VIOLET]] });
        S.dessine(decision(v['res$p.value'] < 0.05, 650));
      } },

    { titre: 'G · Dix tests à la fois',
      q: { p: 'Énoncé G : dix capteurs, un test chacun ; leurs p-valeurs sont dans <code>p</code> (0,0008 ; 0,004 ; 0,009 ; 0,013 ; 0,021 ; 0,031 ; 0,044 ; 0,071 ; 0,18 ; 0,62). On veut un risque global (FWER) d\'au plus 5 %. Quel code marque TRUE les capteurs à signaler (alpha vaut 0,05) ?', colonne: true, o: [
        ['<code>p.adjust(p, method = "holm") &lt;= alpha</code>', true, 'Holm contrôle le FWER : p-valeurs ajustées 0,008 ; 0,036 ; 0,072… TRUE pour les capteurs 1 et 2.'],
        ['<code>p &lt;= alpha</code>', false, 'Sept capteurs, mais chaque test a son risque de 5 % : sur dix tests, le risque d\'au moins une fausse alarme dépasse largement 5 %. C\'est l\'oubli de p.adjust.'],
        ['<code>p / 10 &lt;= alpha</code>', false, 'Diviser les p-valeurs rend tout plus significatif (neuf capteurs) : c\'est le seuil qu\'on divise (α / m), ou les p-valeurs qu\'on multiplie.'],
        ['<code>p.adjust(p, method = "holm") &lt;= alpha / 10</code>', false, 'Double correction : une p-valeur ajustée se compare à α lui-même. Ici, aucun capteur ne serait signalé.']] },
      scene: (S, r) => S.dessine(pointsP([0.0008, 0.004, 0.009, 0.013, 0.021, 0.031, 0.044, 0.071, 0.18, 0.62], [0.008, 0.036, 0.072, 0.091, 0.126, 0.155, 0.176, 0.213, 0.36, 0.62], { voir: r.repondu, nom: 'capteur' })) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Sept énoncés, sept appels : l\'arbre de décision est ton premier réflexe le jour J.'
        + H.cle('Comptages croisés : <code>chisq.test</code> sur la matrice (2 × 2 : <code>chisq.test(tab_souris, correct = FALSE)</code> si l\'énoncé refuse Yates ; attendus &lt; 5 : <code>fisher.test</code>). '
          + 'Mesures : <code>shapiro.test</code> d\'abord. Une moyenne : <code>t.test(x, mu = 10, alternative = "greater")</code>. '
          + 'Une variance, μ connue : <code>sum((exo1-50)^2)</code> divisée par <code>sigma0_sq</code>, et <code>pchisq(Q_obs, df = n)</code> ; μ inconnue : <code>sigma.test</code>. '
          + 'Deux variances : <code>var.test</code>, fil_A en premier, avec <code>alternative</code>. Deux moyennes : <code>var.equal = TRUE</code> si var.test donne p ≥ α, sinon Welch. '
          + 'Plusieurs tests : <code>p.adjust(p, method = "holm") &lt;= alpha</code>.'),
      scene: (S) => S.dessine(arbre({ actif: Object.keys(AR) })) }
  ]
});

/* =====================================================================================================================
   Niveau 2 · Un exercice gaussien — S7 exercice 4 (résistances électriques, ech1 : 32 valeurs, ech2 : 37) : la démarche
   complète shapiro.test → var.test → t.test → décision → conclusion.
   Écart des supports : S7 applique var.equal = TRUE alors que var.test donne p = 0,03662 < 0,05 ; ici Welch (comme au monde 6).
   Nombres vérifiés (Rscript 4.6.1) : moyennes 7.960375 et 4.462541 ; shapiro p = 0.9349169 (W = 0.98554) et 0.2555243
   (W = 0.96324) ; shapiro(c(ech1, ech2)) 0.3801754 ; ks.test(ech1, "pnorm") 8.88e-16 ; t.test(ech2) 1.43273e-14 ;
   var.test F = 2.070878 (31 et 36 ddl), p = 0.03662 ; « less » 0.9816916 ; Welch t = 5.2809, ν = 54.16496, p = 2.335682e-06 ;
   Student (var.equal = TRUE) t = 5.4182, 67 ddl, p = 8.819095e-07 ; « greater » 1.167841e-06 ; t.test(ech1, mu = mean(ech2))
   5.425904e-07.
   ===================================================================================================================== */
const PRELUDE2 = SRC_ECH;
const L2 = {
  norm: 'shapiro.test(ech1)\nshapiro.test(ech2)',
  var: 'variance_test_exo5 <- var.test(\n  ech1, ech2,\n  alternative = "two.sided",\n  ratio = 1,\n  conf.level = 0.95\n)\n\nvariance_test_exo5',
  moy: 'mean_test_exo5 <- t.test(\n  ech1,\n  ech2,\n  alternative = "two.sided",\n  var.equal = FALSE,\n  conf.level = 0.95\n)\n\nmean_test_exo5'
};
/* un échantillon en points empilés sur un axe, avec sa moyenne */
function nuage(v, y, o) {
  const { de, a, couleur, titre, moy } = o, x = 90, w = 740, r = 6, X = t => x + (t - de) / (a - de) * w, piles = {};
  let s = `<path d="M${x - 10} ${y}H${x + w + 10}" stroke="${GRIS}" stroke-width="2"/>`
    + (o.grad || []).map(g => `<path d="M${X(g)} ${y}v7" stroke="${GRIS}" stroke-width="2"/>` + t0(X(g), y + 23, g, 13, GRIS)).join('')
    + T(x, y - 92, titre, 15, couleur, 'text-anchor="start"');
  v.forEach(t => { const b = Math.round(t / ((a - de) / 60)); piles[b] = (piles[b] || 0) + 1;
    s += `<circle cx="${X(t).toFixed(1)}" cy="${y - r - 2 - (piles[b] - 1) * (2 * r - 1)}" r="${r}" fill="${couleur}" fill-opacity=".35" stroke="${couleur}" stroke-width="1.8"/>`; });
  if (moy) s += `<path d="M${X(moy[0])} ${y + 3}l-8 14h16z" fill="${couleur}"/>` + T(X(moy[0]), y + 44, moy[1], 14, couleur);
  return `<g>${s}</g>`;
}
const deuxNuages = () => nuage(ECH1, 150, { de: 0, a: 14, grad: [0, 2, 4, 6, 8, 10, 12, 14], couleur: ROSE, titre: 'ech1 : 32 résistances (Ω)', moy: [7.960375, 'moyenne 7,96'] })
  + nuage(ECH2, 320, { de: 0, a: 14, grad: [0, 2, 4, 6, 8, 10, 12, 14], couleur: BLEU, titre: 'ech2 : 37 résistances (Ω)', moy: [4.462541, 'moyenne 4,46'] });
/* la démarche en cinq cases ; o.actif : index, o.notes : un texte sous chaque case */
const CASES2 = [['1. hypothèses', 'H0 : m1 = m2'], ['2. normalité', 'shapiro.test'], ['3. variances', 'var.test'], ['4. moyennes', 't.test'], ['5. conclure', 'p &lt; α ?']];
function chaine(o = {}) {
  let s = '<g>';
  const cases = o.cases || CASES2;
  cases.forEach(([t, c], i) => {
    const x = 20 + i * 176, on = o.actif === i, passe = o.actif > i || o.tout;
    s += `<rect x="${x}" y="40" width="160" height="78" rx="12" fill="${on ? '#e6eeff' : passe ? '#e3f6ec' : '#fff'}" stroke="${on ? BLEU : passe ? VERT : '#9aa6bd'}" stroke-width="${on ? 4 : 2}"/>`
      + t0(x + 80, 70, t, 15, ENCRE) + t0(x + 80, 96, c, 13, on ? BLEU : GRIS, D.MONO);
    if (i < cases.length - 1) s += D.fleche(x + 162, 79, x + 174, 79, { couleur: GRIS, ep: 2.5 });
    const n = (o.notes || [])[i];
    if (n) [].concat(n).forEach((l, k) => { s += T(x + 80, 146 + k * 22, l, 13.5, passe || on ? ENCRE : GRIS); });
  });
  return s + '</g>';
}
const NOTES2 = [['m1 = m2', 'contre m1 ≠ m2'], ['p = 0,935', 'et 0,256'], ['p = 0,0366', '→ Welch'], ['t = 5,28', 'p = 2,3e-6'], ['H0 rejetée']];
/* p-valeurs sur un axe de 0 à 1, avec α */
function axeP(ps, o = {}) {
  const x = 90, w = 720, y = o.y ?? 300, X = p => x + p * w;
  let s = `<path d="M${x} ${y}H${x + w}" stroke="${GRIS}" stroke-width="2.5"/>` + [0, 0.25, 0.5, 0.75, 1].map(p => `<path d="M${X(p)} ${y}v8" stroke="${GRIS}" stroke-width="2"/>` + t0(X(p), y + 26, virg(p, 2), 13, GRIS)).join('')
    + `<rect x="${x}" y="${y - 70}" width="${0.05 * w}" height="70" fill="${ROUGE}" opacity=".18"/><path d="M${X(0.05)} ${y - 80}V${y}" stroke="${ROUGE}" stroke-width="2.5" stroke-dasharray="6 4"/>`
    + T(X(0.05) + 6, y - 84, 'α = 0,05', 13, ROUGE, 'text-anchor="start"');
  ps.forEach(([p, t, c], i) => { s += `<circle cx="${X(p)}" cy="${y - 22 - i * 26}" r="9" fill="${c}"/>` + T(X(p) + (p > 0.7 ? -14 : 14), y - 17 - i * 26, t, 14, c, `text-anchor="${p > 0.7 ? 'end' : 'start'}"`); });
  return `<g>${s}</g>`;
}
const SCRIPT2 = [
  [-1, '# Données déjà chargées : ech1 (32 valeurs), ech2 (37)'],
  [1, '# H0 : m1 = m2 contre H1 : m1 ≠ m2, α = 0,05'],
  [2, '# 1. Normalité de chaque échantillon'], [2, 'shapiro.test(ech1)'], [2, 'shapiro.test(ech2)'],
  [3, '# 2. Égalité des variances'], ...L2.var.split('\n').filter(Boolean).map(l => [3, l]),
  [4, '# 3. Les moyennes : Welch, car var.test donne p < 0,05'], ...L2.moy.split('\n').filter(Boolean).map(l => [4, l]),
  [5, '# 4. Décision : p-value = 2,3e-6 < alpha, rejet de H0'],
  [6, '# 5. Les résistances moyennes diffèrent (7,96 contre 4,46 Ω)']];
const CHAMPS2 = [[1, 'hypothèses', 'H0 : m1 = m2 ; H1 : m1 ≠ m2'], [2, 'normalité', 'p = 0,935 et 0,256 : acceptée'], [3, 'variances', 'var.test : p = 0,0366 : Welch'],
  [4, 'Welch', 't = 5,28 ; ν = 54,2 ; p = 2,3e-6'], [5, 'décision', 'H0 rejetée'], [6, 'conclusion', 'moyennes différentes']];

JEU.niveau('m13-n2', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE2 },
  description: 'Deux nuages de résistances, la démarche en cinq cases (hypothèses, normalité, variances, moyennes, conclusion), les p-valeurs face à α et la loi de Student de Welch',
  astuce: ASTUCE,
  panneau: fabriquePanneau(SCRIPT2, CHAMPS2, 'Ta copie', 'exercice des résistances'),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `<p><b>Énoncé.</b> On mesure la résistance (en Ω) de pièces issues de deux fabrications : <code>ech1</code> (32 pièces) et <code>ech2</code> (37 pièces). Les données sont chargées.</p>
        ${APD.f('Au risque α = 5 %, les résistances moyennes des deux fabrications sont-elles égales ?')}
        <p>Sur la copie, on attend tout le chemin : les hypothèses, les conditions du test (normalité, variances), le test lui-même, la décision et une conclusion rédigée.</p>
        <p>Ta mission : écrire ce script de bout en bout, ligne par ligne.</p>`,
      scene: async (S, r) => { const g = S.dessine(deuxNuages()); if (r.anim) await S.apparait(g, 600); } },

    { titre: 'Les hypothèses',
      cours: [
        { texte: '<p><b>Méthode.</b> Un exercice sur deux moyennes se déroule toujours en cinq temps : (1) les hypothèses ; (2) la normalité de <b>chaque</b> échantillon, <code>shapiro.test</code> ; (3) l\'égalité des variances, <code>var.test</code>, qui choisit entre Student (<code>var.equal = TRUE</code>) et Welch (<code>var.equal = FALSE</code>) ; (4) le test des moyennes, <code>t.test</code> ; (5) la décision (p &lt; α ?) et la conclusion dans les mots de l\'énoncé.</p>',
          scene: (S) => S.dessine(chaine({})) }
      ],
      q: { p: 'Quelles hypothèses écrire en tête de la copie ? (m₁, m₂ : résistances moyennes des deux fabrications.)', colonne: true, o: [
        ['H₀ : m₁ = m₂ contre H₁ : m₁ ≠ m₂', true, 'H₀ est l\'égalité, et l\'énoncé ne donne pas de sens : H₁ est bilatérale.'],
        ['H₀ : m₁ ≠ m₂ contre H₁ : m₁ = m₂', false, 'H₀ porte toujours l\'égalité : c\'est sous H₀ qu\'on connaît la loi de la statistique.'],
        ['H₀ : σ₁² = σ₂² contre H₁ : σ₁² ≠ σ₂²', false, 'Ce sont les hypothèses de var.test, une étape intermédiaire. La question de l\'énoncé porte sur les moyennes.'],
        ['H₀ : x̄₁ = x̄₂ contre H₁ : x̄₁ ≠ x̄₂', false, 'Les moyennes des échantillons sont connues (7,96 et 4,46) : on ne teste pas des nombres qu\'on a calculés. Les hypothèses portent sur les moyennes des populations, m₁ et m₂.']] },
      scene: (S, r) => S.dessine(chaine({ actif: 0, notes: r.repondu ? NOTES2.slice(0, 1) : [] })) },

    { titre: 'La normalité',
      q: { p: 'Temps 2 : la normalité de chaque échantillon. Complète les deux lignes.', r: {
        depart: 'shapiro.test(___)\nshapiro.test(___)',
        choix: [
          ['ech1', ['c(ech1, ech2)', 'On mélange les deux fabrications : la question est la normalité de chacune. Un mélange de deux lois normales de moyennes différentes n\'est pas une loi normale.'],
            ['mean(ech1)', 'Une seule valeur (la moyenne) : shapiro.test veut l\'échantillon entier, au moins 3 valeurs. R s\'arrête.']],
          ['ech2', ['ech1', 'Le copier-coller oublié : la ligne 2 refait le test de ech1, et ech2 n\'est jamais testé.'],
            ['c(ech1, ech2)', 'Le mélange des deux fabrications : on teste chacune séparément.']]
        ],
        indices: ['Un shapiro.test par échantillon ; on lit la p-value de chacun.'],
        valeurs: ['shapiro.test(ech1)$p.value', 'shapiro.test(ech2)$p.value'],
        ex: 'p = 0,935 et 0,256, toutes deux &gt; 0,05 : on ne rejette la normalité ni pour ech1 ni pour ech2. Les tests gaussiens sont permis.' } },
      scene: (S, r) => {
        S.dessine(chaine({ actif: 1, notes: NOTES2.slice(0, r.repondu ? 2 : 1) }));
        if (r.repondu) { const w = vals(r.R, { 'shapiro.test(ech1)$p.value': 0.9349169, 'shapiro.test(ech2)$p.value': 0.2555243 }), v = { p1: w['shapiro.test(ech1)$p.value'], p2: w['shapiro.test(ech2)$p.value'] };
          S.dessine(axeP([[v.p1, `ech1 : p = ${virg(v.p1)}`, ROSE], [v.p2, `ech2 : p = ${virg(v.p2)}`, BLEU]], { y: 330 })); }
      } },

    { titre: 'Les variances',
      q: { p: 'Temps 3 : l\'égalité des variances, qui choisira le test des moyennes. Complète l\'appel.', r: {
        depart: L2.norm + '\nvariance_test_exo5 <- ___(\n  ech1, ech2,\n  alternative = ___,\n  ratio = 1,\n  conf.level = 0.95\n)\n\nvariance_test_exo5',
        choix: [
          ['var.test', ['t.test', 'C\'est le test des moyennes, pas celui des variances.'],
            ['chisq.test', 'chisq.test croise des comptages ; ech1 et ech2 sont des mesures, et on compare leurs variances.']],
          ['"two.sided"', ['"less"', 'On teste l\'égalité des variances en bilatéral. « less » donne 0,982 et ferait croire à des variances égales.'],
            ['"greater"', 'Pour choisir entre Student et Welch, on teste l\'égalité des variances, en bilatéral : « greater » donne la moitié, 0,0183.']]
        ],
        indices: ['Le test de Fisher sur les deux échantillons, en bilatéral.'],
        valeurs: ['variance_test_exo5$p.value'],
        ex: 'F = 2,07 avec 31 et 36 ddl, p-value = 0,0366 &lt; 0,05 : on rejette l\'égalité des variances. Le test des moyennes sera celui de Welch.' } },
      scene: async (S, r) => {
        S.dessine(chaine({ actif: 2, notes: NOTES2.slice(0, r.repondu ? 3 : 2) }));
        if (!r.repondu) return;
        const v = { p_var: vals(r.R, { 'variance_test_exo5$p.value': 0.03662 })['variance_test_exo5$p.value'] };
        await loi(S, { f: fis(31, 36), de: 0, a: 3.5, grad: [0, 1, 2, 3], titre: 'Fisher, 31 et 36 ddl', aire: [[2.070878, 3.5]], stat: 2.070878, statNom: 'F = 2,07',
          anim: r.anim, depuis: 1, rep: { x: 90, y: 200, w: 720, h: 150 }, textes: [[2.9, 0.45, `p = 2 × aire = ${virg(v.p_var, 4)}`, VIOLET]] });
      } },

    { titre: 'Les moyennes',
      q: { p: 'Temps 4 : le test des moyennes, avec le bon var.equal. Complète l\'appel.', r: {
        depart: L2.norm + '\n' + L2.var + '\nmean_test_exo5 <- t.test(\n  ech1,\n  ech2,\n  alternative = ___,\n  var.equal = ___,\n  conf.level = 0.95\n)\n\nmean_test_exo5',
        choix: [
          ['"two.sided"', ['"greater"', 'L\'énoncé demande si les moyennes sont égales, sans sens : H₁ : m₁ ≠ m₂, bilatérale. « greater » donne la moitié de la p-valeur.'],
            ['"less"', '« less » teste m₁ &lt; m₂ : p ≈ 1, alors que H₁ est bilatérale.']],
          ['FALSE', ['TRUE', 'var.test donne p = 0,0366 &lt; 0,05 : les variances diffèrent, la variance commune de Student ne tient pas. Student (67 ddl, p = 8,8 × 10⁻⁷) n\'est pas le test valide ici : Welch, var.equal = FALSE.']]
        ],
        indices: ['Variances différentes (var.test : p &lt; α) : var.equal = FALSE, en bilatéral.'],
        valeurs: ['mean_test_exo5$statistic', 'mean_test_exo5$parameter', 'mean_test_exo5$p.value'],
        ex: 'Welch : t = 5,28 avec ν = 54,2 ddl, p-value = 2,3 × 10⁻⁶.' } },
      scene: async (S, r) => {
        S.dessine(chaine({ actif: 3, notes: NOTES2.slice(0, r.repondu ? 4 : 3) }));
        if (!r.repondu) return;
        const w = vals(r.R, { 'mean_test_exo5$statistic': 5.2809, 'mean_test_exo5$parameter': 54.16496, 'mean_test_exo5$p.value': 2.335682e-06 }),
          v = { 'res$statistic': w['mean_test_exo5$statistic'], 'res$parameter': w['mean_test_exo5$parameter'], 'res$p.value': w['mean_test_exo5$p.value'] }, t = v['res$statistic'];
        await loi(S, { f: stu(v['res$parameter']), de: -6, a: 6, grad: [-6, -4, -2, 0, 2, 4, 6], titre: `Student, ν = ${virg(v['res$parameter'], 1)} ddl (Welch)`, aire: [[-6, -t], [t, 6]], stat: t, statNom: `t = ${virg(t, 2)}`,
          anim: r.anim, depuis: 0, rep: { x: 90, y: 200, w: 720, h: 150 }, textes: [[-4, 0.6, `p = ${(v['res$p.value']).toExponential(1).replace('.', ',')}`, VIOLET]] });
      } },

    { titre: 'La décision',
      q: { p: 'Temps 5 : mean_test_exo5 affiche <code>t = 5.2809, df = 54.165, p-value = 2.336e-06</code>. Quelle décision, au risque α = 0,05 ?', colonne: true, o: [
        ['p-value = 2,3 × 10⁻⁶ &lt; 0,05 : on rejette H₀.', true, 'On compare la p-valeur à α : plus petite, on rejette H₀.'],
        ['t = 5,28 &gt; 0,05 : on conserve H₀.', false, 'On compare la p-valeur à α, pas la statistique : t = 5,28 n\'est pas une probabilité.'],
        ['p-value = 2,3 × 10⁻⁶ &lt; 0,05 : on conserve H₀.', false, 'Le sens est inversé : on rejette H₀ quand la p-valeur est PETITE, inférieure à α.'],
        ['df = 54,165 &gt; 0,05 : on rejette H₀.', false, 'df est le nombre de degrés de liberté (54,2), pas une probabilité : il ne se compare pas à α.']] },
      scene: (S, r) => { S.dessine(chaine({ actif: 4, notes: NOTES2.slice(0, r.repondu ? 5 : 4) })); if (r.repondu) S.dessine(decision(true, 450, 300)); } },

    { titre: 'La conclusion',
      q: { p: 'R affiche « On rejette H0 ». Quelle conclusion écrire sur la copie ?', colonne: true, o: [
        ['Au risque 5 %, on rejette H₀ : les résistances moyennes des deux fabrications diffèrent (Welch : t = 5,28, ν = 54,2, p = 2,3 × 10⁻⁶). La fabrication 1 a la moyenne la plus élevée (7,96 Ω contre 4,46 Ω).', true, 'La décision, le test et ses chiffres, puis la réponse dans les mots de l\'énoncé.'],
        ['La probabilité que H₀ soit vraie vaut 2,3 × 10⁻⁶.', false, 'La p-valeur n\'est pas la probabilité de H₀ : c\'est la probabilité, si H₀ est vraie, d\'observer un écart au moins aussi grand. Et rejeter H₀ garde un risque d\'erreur α.'],
        ['Les variances sont différentes, donc les moyennes aussi.', false, 'Deux tests, deux questions : var.test a seulement choisi le test (Welch) ; c\'est t.test qui répond pour les moyennes.'],
        ['Au risque 5 %, on conserve H₀ : les moyennes sont égales.', false, 'p = 2,3 × 10⁻⁶ est bien inférieure à 0,05 : on rejette H₀.']] },
      scene: (S, r) => {
        S.dessine(chaine({ actif: 4, notes: NOTES2, tout: r.repondu }));
        S.dessine(enonce(130, 240, 640, '', 'Conclusion', [r.repondu ? 'Au risque 5 %, les résistances moyennes diffèrent :' : '…', r.repondu ? '7,96 Ω contre 4,46 Ω (Welch, p = 2,3 × 10⁻⁶).' : ''], { couleur: r.repondu ? VERT : NUIT }));
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'L\'exercice gaussien complet, dans l\'ordre : ton script de droite est une copie d\'examen.'
        + H.cle('H₀ : m₁ = m₂ contre H₁ : m₁ ≠ m₂. Normalité : <code>shapiro.test(ech1)</code> et <code>shapiro.test(ech2)</code>, <b>chaque</b> échantillon (p &gt; α). '
          + 'Variances : <code>variance_test_exo5 &lt;- var.test(…, alternative = "two.sided", …)</code>. Moyennes : <code>t.test(…, var.equal = FALSE, …)</code> (Welch) si var.test donne p &lt; α, sinon <code>var.equal = TRUE</code>. '
          + 'Décision : p-value &lt; α, on rejette H₀. Conclusion : la réponse à l\'énoncé, avec les chiffres.'),
      scene: (S) => S.dessine(chaine({ actif: 5, tout: true, notes: NOTES2 })) }
  ]
});

/* =====================================================================================================================
   Niveau 3 · Un exercice sur un tableau — S8 cas 3 (laminoir : feuillards A / B × cerclage satisfaisant / médiocre /
   défectueux, 1 259 bobines), puis yeux × cheveux (Fisher simulé) et huit tests (Holm, exercice 2 des tests multiples).
   Écarts des supports : cas 3, H1 écrite « indépendants » (comme H0) au lieu de « liés » ; Fisher-Freeman-Halton :
   0,000194 dans le texte contre 0,000168 dans la sortie (le jeu donne la sortie de R).
   Nombres vérifiés (Rscript 4.6.1) : exo3 sum = 1259 ; attendus A 820.2319 152.13979 68.62828, B 171.7681 31.86021
   14.37172 ; X² = 130.31, 2 ddl, p = 5.045136e-29 (affiché « < 2.2e-16 ») ; résidus de Pearson A 1.74 −4.39 0.53, B −3.80 9.59 −1.15 ;
   qchisq(0.95, 2) = 5.991465 ; vecteur : X² = 2526, 5 ddl ; t.test(exo3) p = 0.1752503 ; lu ligne par ligne sans byrow :
   lignes 870 73 86 / 98 122 10 ; byrow = TRUE sur le vecteur par colonnes : 870 122 98 / 86 73 10.
   yeux_cheveux : 6 attendus < 5 (le plus petit 1,625) ; set.seed(123), fisher simulé B = 500000 : p = 0.000168 ;
   chisq.test p = 0.000539552 (avec avertissement) ; fisher.test exact : FEXACT error 6.
   p8 : Holm 0.008 0.028 0.036 0.055 0.072 0.123 0.240 0.480 → tests 1 2 3 ; sans correction 1 à 6 ; Bonferroni 0.008 0.032
   0.048 0.088 … → 1 2 3 ; Holm ≤ 0,05 / 8 : aucun.
   ===================================================================================================================== */
const PRELUDE3 = [SRC_ALPHA, R_YC, P8R].join('\n');
const NOMS3 = 'rownames(exo3) <- c("A","B")\ncolnames(exo3) <- c("Satisfaisant","Médiocre","Défectueux")';
const L3 = {
  mat: 'exo3 <- matrix(c(870,122,98,86,73,10),nrow=2)\n' + NOMS3,
  test: 'chisq.test(exo3)'
};
const T3 = { lignes: ['A', 'B'], cols: ['Satisfaisant', 'Médiocre', 'Défectueux'], tc: 'Cerclage', val: [[870, 98, 73], [122, 86, 10]],
  att: [[820.2319, 152.13979, 68.62828], [171.7681, 31.86021, 14.37172]] };
const YC_V = [[14, 24, 5, 1], [3, 11, 3, 2], [1, 6, 3, 3], [4, 17, 4, 19]];
const YC = { lignes: ['Marron', 'Noisette', 'Vert', 'Bleu'], cols: ['Brun', 'Châtain', 'Roux', 'Blond'], tc: 'Cheveux', val: YC_V,
  att: YC_V.map(l => YC_V[0].map((_, j) => l.reduce((a, b) => a + b, 0) * YC_V.reduce((a, li) => a + li[j], 0) / 120)) };
/* résidus de Pearson (O − E) / √E, ceux que mosaicplot(…, shade = TRUE, type = "pearson") colore au-delà de ±2 et ±4 */
const Z3 = [['A × Satisf.', 1.74], ['A × Médiocre', -4.39], ['A × Défect.', 0.53], ['B × Satisf.', -3.80], ['B × Médiocre', 9.59], ['B × Défect.', -1.15]];
function barresZ(z, o = {}) {
  const x = 90, w = 740, y0 = 200, k = 12, bw = 70;
  let s = `<path d="M${x} ${y0}H${x + w}" stroke="${GRIS}" stroke-width="2"/>`;
  [-2, 2].forEach(v => { s += `<path d="M${x} ${y0 - v * k}H${x + w}" stroke="${ROUGE}" stroke-width="2" stroke-dasharray="6 5"/>` + T(x - 6, y0 - v * k + 5, v > 0 ? '+2' : '−2', 13, ROUGE, 'text-anchor="end"'); });
  z.forEach(([nom, v], i) => {
    const cx = x + (i + 0.5) * w / z.length, fort = Math.abs(v) > 2, c = v > 0 ? BLEU : ROUGE;
    s += `<rect x="${cx - bw / 2}" y="${v > 0 ? y0 - v * k : y0}" width="${bw}" height="${Math.abs(v) * k}" rx="6" fill="${c}" opacity="${fort ? 0.8 : 0.3}"/>`
      + T(cx, v > 0 ? y0 - v * k - 8 : y0 - v * k + 20, virg(v, 2), 14, c) + t0(cx, v > 0 ? y0 + 22 : y0 - 10, nom, 12.5, ENCRE);
  });
  if (o.titre) s += T(450, 30, o.titre, 15, ENCRE);
  return `<g>${s}</g>`;
}
const CASES3 = [['1. le tableau', 'matrix(…)'], ['2. hypothèses', 'H0 : indépendance'], ['3. conditions', 'n ≥ 50, att. ≥ 5'], ['4. le test', 'chisq.test'], ['5. où est le lien ?', 'mosaicplot']];
const NOTES3 = [['2 × 3', '1 259 bobines'], ['indépendants', 'contre liés'], ['n = 1 259', 'attendus ≥ 14,4'], ['X² = 130,31', 'p = 5,0e-29'], ['B × Médiocre', '+9,59']];
const SCRIPT3 = [
  [-1, '# Données déjà chargées : alpha, tab_yeux_cheveux, p'],
  [1, '# Exercice 1 · H0 : type et cerclage indépendants ; H1 : liés'],
  [2, 'exo3 <- matrix(c(870,122,98,86,73,10),nrow=2)'], [2, 'rownames(exo3) <- c("A","B")'], [2, 'colnames(exo3) <- c("Satisfaisant","Médiocre","Défectueux")'],
  [3, '# Conditions : n ≥ 50, attendus ≥ 5'], [3, 'sum(exo3)'], [3, 'chisq.test(exo3)$expected'],
  [4, '# Le test et sa p-valeur'], [4, 'chisq.test(exo3)'], [4, 'chisq.test(exo3)["p.value"]'],
  [5, '# X² = 130,31 ; 2 ddl ; p = 5,0e-29 : type et cerclage sont liés'],
  [6, 'mosaicplot(exo3, shade = TRUE,type="pearson")   # résidus au-delà de ±2 : cases colorées'],
  [7, '# Exercice 2 · attendus < 5 : Fisher, p simulée'], [7, 'set.seed(123)'], [7, 'fisher.test(tab_yeux_cheveux,'], [7, '            simulate.p.value = TRUE,'], [7, '            B = 500000)'],
  [8, '# Exercice 3 · huit tests, FWER ≤ 5 % : Holm'], [8, 'p.adjust(p, method = "holm")'], [8, 'p.adjust(p, method = "holm") <= alpha']];
const CHAMPS3 = [[1, 'hypothèses', 'H0 : indépendance ; H1 : liés'], [2, 'exo3', '2 × 3, 1 259 bobines'], [3, 'conditions', 'n = 1 259 ≥ 50 ; attendus ≥ 14,4'],
  [4, 'khi-deux', 'X² = 130,31 ; p = 5,0e-29 : rejet'], [5, 'lecture', '2 ddl ; « < 2.2e-16 »'], [6, 'résidus', 'B × Médiocre +9,59 ; A × Médiocre −4,39'],
  [7, 'Fisher simulé', 'p = 0,000168 : liés'], [8, 'Holm', 'tests 1, 2 et 3']];
const CONSOLE3 = ['> chisq.test(exo3)', '', '    Pearson\'s Chi-squared test', '', 'data:  exo3', 'X-squared = 130.31, df = 2, p-value < 2.2e-16', '', '> chisq.test(exo3)["p.value"]', '$p.value', '[1] 5.045136e-29'];

JEU.niveau('m13-n3', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE3 },
  description: 'Le tableau du laminoir, ses effectifs attendus, la loi du khi-deux à 2 ddl, la sortie de R, les résidus de Pearson face à ±2 (mosaicplot), puis le tableau yeux × cheveux et huit p-valeurs ajustées par Holm',
  astuce: ASTUCE,
  panneau: fabriquePanneau(SCRIPT3, CHAMPS3, 'Ta copie', 'trois exercices sur des comptages'),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `<p><b>Énoncé.</b> À la sortie d'un laminoir, les bobines de tôles sont cerclées de feuillards. Au transport, le cerclage peut être satisfaisant, médiocre (desserré) ou défectueux (rompu). On a utilisé des feuillards de type A, puis de type B. Sur 1 259 bobines :</p>
        ${H.table(['Type', 'Satisfaisant', 'Médiocre', 'Défectueux'], [['A', '870', '98', '73'], ['B', '122', '86', '10']])}
        <p>Au risque 5 %, peut-on admettre que le type de feuillard n'a pas d'influence sur la qualité du cerclage ? Si non, où est la différence ?</p>
        <p>Puis deux exercices courts : un tableau aux petits effectifs, et huit tests à la fois. Ta mission : les trois scripts, sans rien d'écrit d'avance.</p>`,
      scene: async (S, r) => { const g = S.dessine(grille(150, 90, T3, { cw: 170, ch: 60, lw: 90 })); if (r.anim) await S.apparait(g, 500); } },

    { titre: 'Les hypothèses',
      cours: [
        { texte: '<p><b>Méthode.</b> Un exercice sur un tableau d\'effectifs : (1) la matrice dans R ; (2) H₀ : les deux variables sont <b>indépendantes</b>, H₁ : elles sont liées ; (3) les conditions du khi-deux : effectif total ≥ 50 et tous les effectifs attendus ≥ 5 (sinon, le test exact de Fisher) ; (4) <code>chisq.test</code>, décision et lecture de la sortie ; (5) si on rejette, <code>mosaicplot(…, shade = TRUE)</code> colore les cases dont le résidu (O − E) / √E dépasse ±2 : ce sont elles qui font le lien. Plusieurs tests à la fois : <code>p.adjust</code>.</p>',
          scene: (S) => S.dessine(chaine({ cases: CASES3 })) }
      ],
      q: { p: 'Quelles hypothèses écrire en tête de la copie ?', colonne: true, o: [
        ['H₀ : le type de feuillard et la qualité du cerclage sont indépendants ; H₁ : ils sont liés.', true, 'Le test du khi-deux d\'indépendance : H₀ est l\'indépendance, H₁ son contraire.'],
        ['H₀ : le type et la qualité sont indépendants ; H₁ : le type et la qualité sont indépendants.', false, 'H₁ doit être le contraire de H₀ : « ils sont liés » (associés).'],
        ['H₀ : le type et la qualité sont liés ; H₁ : ils sont indépendants.', false, 'C\'est l\'inverse : H₀ est l\'indépendance, car c\'est sous l\'indépendance qu\'on calcule les effectifs attendus.'],
        ['H₀ : les types A et B ont servi pour autant de bobines.', false, 'Ce n\'est pas la question : on compare la répartition des cerclages selon le type, pas le nombre de bobines par type.']] },
      scene: (S, r) => S.dessine(chaine({ cases: CASES3, actif: 1, notes: r.repondu ? NOTES3.slice(0, 2) : NOTES3.slice(0, 1) })) },

    { titre: 'La matrice',
      q: { p: 'Le tableau de l\'énoncé dans R (lignes A et B, colonnes Satisfaisant, Médiocre, Défectueux). Choisis les effectifs.', r: {
        depart: 'exo3 <- matrix(___,nrow=2)\n' + NOMS3 + '\nexo3',
        choix: [
          ['c(870,122,98,86,73,10)', ['c(870,98,73,122,86,10)', 'Les effectifs sont lus ligne par ligne, mais matrix range colonne par colonne : la ligne A devient 870, 73, 86. Il faut les donner colonne par colonne.'],
            ['c(870,122,98,86,73,10),byrow=TRUE', 'Ce vecteur est écrit colonne par colonne : avec byrow = TRUE, R le range par lignes, et la ligne A devient 870, 122, 98.']]
        ],
        indices: ['matrix range colonne par colonne. Compare la sortie au tableau de l\'énoncé.'],
        valeurs: ['exo3[1, 2]', 'exo3[2, 2]'],
        ex: 'exo3 affiche A : 870 98 73 et B : 122 86 10, comme l\'énoncé : les effectifs se donnent colonne par colonne (870, 122, puis 98, 86, puis 73, 10).' } },
      scene: (S, r) => { S.dessine(grille(150, 90, T3, { cw: 170, ch: 60, lw: 90 })); if (r.repondu) S.dessine(T(450, 290, 'exo3 : la même matrice dans R', 16, VERT)); } },

    { titre: 'Les conditions',
      q: { p: 'Les deux conditions du khi-deux : l\'effectif total (au moins 50) et les effectifs attendus sous H₀ (tous au moins 5). Quelles deux lignes les affichent ?', r: {
        depart: L3.mat + '\n___\n___',
        choix: [
          ['sum(exo3)', ['length(exo3)', 'length compte les cases (6), pas les bobines.'],
            ['nrow(exo3)', 'nrow compte les lignes (2) : c\'est l\'effectif total qui doit atteindre 50.']],
          ['chisq.test(exo3)$expected', ['chisq.test(exo3)$residuals', 'La condition porte sur les effectifs attendus sous H₀ ($expected), pas sur les résidus.'],
            ['chisq.test(exo3)$observed', '$observed redonne les effectifs observés (le tableau lui-même) : la condition porte sur les attendus sous H₀.']]
        ],
        indices: ['L\'effectif total, puis les effectifs attendus sous H₀.'],
        valeurs: ['sum(exo3)', 'min(chisq.test(exo3)$expected)'],
        ex: '1 259 bobines ≥ 50, et le plus petit attendu vaut 14,4 (B × Défectueux) ≥ 5. Le khi-deux s\'applique.' } },
      scene: (S, r) => { S.dessine(grille(150, 70, T3, { cw: 170, ch: 64, lw: 90, att: r.repondu })); if (r.repondu) S.dessine(T(450, 330, 'n = 1 259 ≥ 50 · plus petit attendu : 14,37 ≥ 5', 16, VERT)); } },

    { titre: 'Le test et la décision',
      q: { p: 'Le test, puis la ligne qui affiche sa p-valeur seule, à comparer à 5 %.', r: {
        depart: L3.mat + '\n___\n___',
        choix: [
          ['chisq.test(exo3)', ['chisq.test(c(870,122,98,86,73,10))', 'Un vecteur : R fait un test d\'adéquation des six cases à l\'équiprobabilité (X² = 2 526, 5 ddl). Le test d\'indépendance prend la matrice.'],
            ['t.test(exo3)', 't.test traite les six effectifs comme des mesures et teste leur moyenne : p = 0,175, sans rapport avec la question.']],
          ['chisq.test(exo3)["p.value"]', ['chisq.test(exo3)["statistic"]', 'C\'est X² = 130,31, pas une probabilité : on décide avec la p-valeur.'],
            ['chisq.test(exo3)["parameter"]', 'parameter donne les degrés de liberté (2), pas une probabilité.']]
        ],
        indices: ['chisq.test sur la matrice, puis le morceau « p.value » de son résultat.'],
        valeurs: ['chisq.test(exo3)$statistic', 'chisq.test(exo3)$p.value'],
        ex: 'X² = 130,31 avec 2 ddl, p = 5,0 × 10⁻²⁹ &lt; 0,05 : on rejette H₀. Le type de feuillard et la qualité du cerclage sont liés.' } },
      scene: async (S, r) => {
        S.dessine(chaine({ cases: CASES3, actif: 3, notes: NOTES3.slice(0, r.repondu ? 4 : 3) }));
        if (!r.repondu) return;
        await loi(S, { f: chi(2), de: 0, a: 16, ymax: 0.55, grad: [0, 4, 8, 12, 16], titre: 'khi-deux, 2 ddl', aire: [], stat: 16, statNom: 'X² = 130,31 →, bien au-delà', anim: r.anim, depuis: 2,
          rep: { x: 90, y: 200, w: 720, h: 140 } });
        S.dessine(decision(true, 300, 300));
      } },

    { titre: 'Lire la sortie',
      q: { p: 'La sortie affiche <code>X-squared = 130.31, df = 2, p-value &lt; 2.2e-16</code>. Que faut-il en lire ?', colonne: true, o: [
        ['ddl = (2 − 1)(3 − 1) = 2. « &lt; 2.2e-16 » : R n\'écrit pas plus petit, la p-valeur est minuscule (chisq.test(exo3)["p.value"] donne 5,0 × 10⁻²⁹). On rejette H₀.', true, 'Les degrés de liberté valent (lignes − 1)(colonnes − 1), et « &lt; 2.2e-16 » se lit « p presque nulle ».'],
        ['« &lt; 2.2e-16 » veut dire que R n\'a pas pu calculer p : le test n\'est pas valide.', false, 'R a calculé p (5,0 × 10⁻²⁹) ; il affiche simplement « &lt; 2.2e-16 » au-dessous de ce seuil.'],
        ['df = 2 parce que le tableau a 2 lignes.', false, 'df = (2 − 1)(3 − 1) = 2 : la coïncidence ne tient pas en général (un tableau 3 × 3 a 4 ddl).'],
        ['X² = 130,31 est plus grand que 5, donc on rejette H₀.', false, 'Le seuil de X² est le quantile qchisq(0.95, 2) = 5,99, pas 5 (5, c\'est la condition sur les attendus). Le plus simple reste la p-valeur.']] },
      scene: (S) => { S.dessine(APD.console({ x: 120, y: 40, w: 660, lignes: CONSOLE3, titre: 'Console R · chisq.test' })); S.dessine(`<rect x="130" y="${40 + 50 + 5 * 21 - 16}" width="640" height="22" rx="6" fill="#facc15" opacity=".35"/>`); } },

    { titre: 'Où est le lien ?',
      q: { p: 'On rejette H₀ : il faut dire où est le lien. Quelle ligne colore les cases selon leur résidu (O − E) / √E, au-delà de ±2 ?', r: {
        depart: L3.mat + '\n' + L3.test + '\n___',
        choix: [
          ['mosaicplot(exo3, shade = TRUE,type="pearson")', ['chisq.test(exo3)$observed', '$observed redonne le tableau observé : rien ne dit quelles cases s\'écartent de l\'indépendance.'],
            ['chisq.test(exo3)$expected', 'Ce sont les effectifs attendus sous H₀, pas des résidus : rien ne dit quelles cases s\'écartent.'],
            ['chisq.test(exo3)["statistic"]', 'C\'est X² = 130,31, un seul nombre pour tout le tableau : il ne dit pas quelles cases font le lien.']]
        ],
        indices: ['Le graphique mosaïque, avec les couleurs des résidus de Pearson.'],
        valeurs: ['chisq.test(exo3)$residuals[1, 2]', 'chisq.test(exo3)$residuals[2, 2]'],
        ex: 'Cases colorées : B × Médiocre +9,59 (bien plus que prévu sous H₀), A × Médiocre −4,39 et B × Satisfaisant −3,80 (moins). Les autres restent sous ±2. Le type B donne beaucoup plus de cerclages médiocres.' } },
      scene: (S, r) => S.dessine(barresZ(r.repondu ? Z3 : Z3.map(([n]) => [n, 0.0001]), { titre: r.repondu ? 'résidus de Pearson de exo3 : au-delà de ±2, la case fait le lien' : 'résidus de Pearson : à calculer' })) },

    { titre: 'Des effectifs trop petits',
      q: { p: 'Exercice 2 : couleur des yeux × couleur des cheveux de 120 personnes (<code>tab_yeux_cheveux</code>, 4 × 4). Six effectifs attendus sont inférieurs à 5. Test d\'indépendance au risque 5 % : complète l\'appel.', r: {
        depart: 'set.seed(123)\n___(tab_yeux_cheveux,\n            simulate.p.value = ___,\n            B = 500000)',
        choix: [
          ['fisher.test', ['t.test', 't.test traite les seize effectifs comme des mesures : sans rapport avec l\'indépendance.'],
            ['var.test', 'var.test compare les variances de deux échantillons de mesures : ici, un tableau d\'effectifs.']],
          ['TRUE', ['FALSE', 'Sur un tableau 4 × 4 de 120 personnes, le calcul exact est trop lourd : R s\'arrête (FEXACT error). On simule la p-valeur : simulate.p.value = TRUE.']]
        ],
        indices: ['Attendus &lt; 5 : test exact de Fisher ; tableau trop grand pour le calcul exact : p-valeur simulée.'],
        valeurs: [],
        ex: 'Six attendus &lt; 5 : la loi du khi-deux n\'est plus une bonne approximation, d\'où Fisher. p-value = 0,000168 &lt; 0,05 : on rejette H₀, la couleur des yeux et celle des cheveux sont liées.' } },
      scene: (S, r) => { S.dessine(grille(140, 40, YC, { cw: 140, ch: 64, lw: 100, att: true })); if (r.repondu) S.dessine(T(450, 385, 'Fisher, p simulée : 0,000168 → liés', 16, VERT)); } },

    { titre: 'Huit tests à la fois',
      q: { p: 'Exercice 3 : huit tests indépendants ont donné <code>p</code> (0,001 ; 0,004 ; 0,006 ; 0,011 ; 0,018 ; 0,041 ; 0,12 ; 0,48). Quelles hypothèses rejeter avec un FWER d\'au plus 5 %, par la méthode de Holm ? Les p-valeurs ajustées, puis la décision.', r: {
        depart: '___\n___',
        choix: [
          ['p.adjust(p, method = "holm")', ['p.adjust(p, method = "bonferroni")', 'C\'est Bonferroni (p × 8) : ici la même décision, mais ce n\'est pas la méthode demandée, et Holm rejette en général au moins autant.'],
            ['p / 8', 'Diviser les p-valeurs les rend plus petites : tout devient significatif. On divise le seuil (α / m), ou on multiplie les p-valeurs.']],
          ['p.adjust(p, method = "holm") <= alpha', ['p <= alpha', 'L\'oubli de la correction : on compare les p-valeurs brutes, six rejets, et le risque global dépasse 5 %.'],
            ['p.adjust(p, method = "holm") <= alpha / 8', 'Double correction : les p-valeurs ajustées se comparent à α lui-même. Ici, plus aucun rejet.'],
            ['p.adjust(p, method = "holm") > alpha', 'TRUE marque alors les hypothèses conservées, pas celles qu\'on rejette.']]
        ],
        indices: ['p.adjust avec la méthode demandée, puis les p-valeurs ajustées comparées à α.'],
        valeurs: ['sum(p.adjust(p, method = "holm") <= alpha)'],
        ex: 'p-valeurs ajustées par Holm : 0,008 ; 0,028 ; 0,036 ; 0,055 ; … On rejette H₀ pour les tests 1, 2 et 3.' } },
      scene: (S, r) => S.dessine(pointsP([0.001, 0.004, 0.006, 0.011, 0.018, 0.041, 0.12, 0.48], [0.008, 0.028, 0.036, 0.055, 0.072, 0.123, 0.24, 0.48], { voir: r.repondu })) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Trois exercices sur des comptages, trois scripts : ton panneau de droite est une copie complète.'
        + H.cle('<code>exo3 &lt;- matrix(c(870,122,98,86,73,10),nrow=2)</code> (colonne par colonne), puis <code>rownames</code> et <code>colnames</code> ; H₀ : indépendance. '
          + 'Conditions : <code>sum(exo3)</code> ≥ 50 et <code>chisq.test(exo3)$expected</code> tous ≥ 5. Test : <code>chisq.test(exo3)</code>, ddl = (l − 1)(c − 1), décision avec <code>chisq.test(exo3)["p.value"]</code>. '
          + 'Où est le lien : <code>mosaicplot(exo3, shade = TRUE,type="pearson")</code>, résidus au-delà de ±2. Attendus &lt; 5 : <code>fisher.test</code>, avec <code>simulate.p.value = TRUE</code> si le tableau est grand. '
          + 'Plusieurs tests : <code>p.adjust(p, method = "holm") &lt;= alpha</code>.'),
      scene: (S) => S.dessine(chaine({ cases: CASES3, actif: 5, tout: true, notes: NOTES3 })) }
  ]
});

/* =====================================================================================================================
   Niveau 4 · Un réseau bayésien de bout en bout — session4.ipynb : Diabete_dataset.rds (10 000 patients ; C, D, H, Hy, I, S
   valant OUI / NON), gs avec whitelist S → C, factorisation, bn.fit (mle), prop.table(table(diabete[, c("I", "D")]),
   margin = 2), compile(as.grain(rb)), setEvidence, querygrain, connexion convergente H → D ← S.
   Nombres vérifiés : gs(whitelist S → C) → [H][S][C|S][D|H:S][I|D][Hy|I] (bnlearn-leger, Rscript 4.6.1) ; gs(diabete) :
   graphe partiellement orienté ; liste noire S → C → [C][H][S|C][D|H:S][I|D][Hy|I] ; hc(diabete) →
   [D][H|D][I|D][Hy|I][S|D:H][C|S] ; bn.fit(gs(diabete), diabete) → « the graph is only partially directed. » ;
   bn.fit(diabete, dag) → « argument is not a matrix » ; rb$I 0.1564179 et 0.0120603 ; prop.table margin = 1 :
   0.929 / 0.071, 0.463 / 0.537 ; sans margin 0.0786 0.0060 0.4239 0.4915 ; prop.table(table(diabete$D)) 0.5025.
   Inférences (gRain, à vérifier dans webR), recalculées en R de base par énumération des 64 cases de la loi jointe
   factorisée : P(D = OUI) = 0.5026498 ; P(D | C = NON) = 0.220753 ; P(D | C = OUI) = 0.797347 ; P(C | D = OUI) = 0.7755358 ;
   P(C | D = OUI, H = NON) = 0.7885834 ; P(C | D = OUI, H = OUI) = 0.6132083 ; P(S | D) = 0.8731692 ; P(S | D, H) = 0.6445068 ;
   P(C) = 0.4889.
   ===================================================================================================================== */
const L4 = {
  lib: 'library(bnlearn)', grain: 'library(gRain)', lire: 'diabete <- readRDS("./Diabete_dataset.rds")',
  gs: 'dag <- gs(diabete, whitelist = data.frame(from = "S", to = "C"))',
  fit: "rb <- bn.fit(dag, diabete, method='mle')",
  jonc: 'jonction <- compile(as.grain(rb))'
};
const BASE4 = [L4.lib, L4.lire].join('\n');
const BASE4G = [L4.lib, L4.grain, L4.lire, L4.gs, L4.fit].join('\n');
const qg4 = (obj, n) => `querygrain(${obj}, nodes = "${n}")$${n}[1]`;

/* le réseau du diabète (même disposition qu'au monde 12) */
const P4 = { S: [300, 70], H: [560, 70], C: [140, 185], D: [430, 185], I: [430, 300], Hy: [690, 300] };
const ARCS4 = [['S', 'C'], ['S', 'D'], ['H', 'D'], ['D', 'I'], ['I', 'Hy']];
const SENS4 = { S: 'S', H: 'H : parent diabétique', C: 'C : cancer', D: 'D : diabète', I: 'I : type de diabète', Hy: 'Hy' };
/* o : arcs (afficher), surl ['S-C', …], obs {nœud: 'OUI'}, jauge {nœud: [p, texte]}, notes {nœud: texte}, sens (légendes) */
function reseau(o = {}) {
  let h = '';
  if (o.arcs !== false) ARCS4.forEach(([a, b]) => {
    const on = (o.surl || []).includes(`${a}-${b}`);
    h += APD.arc(P4[a], P4[b], { oriente: true, r: 27, couleur: on ? (o.couleurSurl || ORANGE) : '#7c89a8', ep: on ? 5 : 3 });
  });
  for (const [n, [x, y]] of Object.entries(P4)) {
    const v = (o.obs || {})[n];
    h += APD.noeud(x, y, n, { r: 27, couleur: v ? ENCRE : (o.actif || []).includes(n) ? VIOLET : ENCRE, fond: v ? JAUNE : (o.actif || []).includes(n) ? '#ede4ff' : '#fff', taille: 16 });
    if (v) h += `<g><rect x="${x + 26}" y="${y - 44}" width="${v.length * 10 + 34}" height="22" rx="11" fill="${ENCRE}"/>` + t0(x + 43 + v.length * 5, y - 28, `= ${v}`, 12.5, '#fff') + '</g>';
    if (o.sens && SENS4[n] !== n) h += t0(x, y + 46, SENS4[n], 12.5, GRIS);
    const j = (o.jauge || {})[n];
    if (j) {
      const [p, t] = j, jx = x + 34, jy = y + 8;
      h += `<g><rect x="${jx}" y="${jy}" width="120" height="14" rx="7" fill="#eef1f7" stroke="${GRISC}"/><rect x="${jx}" y="${jy}" width="${(120 * p).toFixed(1)}" height="14" rx="7" fill="${VIOLET}"/>`
        + T(jx, jy + 32, t, 13.5, VIOLET, 'text-anchor="start"') + '</g>';
    }
    const no = (o.notes || {})[n];
    if (no) h += T(x, y - 38, no, 13, VIOLET);
  }
  return `<g>${h}</g>`;
}
async function reseauAnime(S, anim, o) {
  const g = S.dessine('<g></g>');
  if (!anim) { g.innerHTML = reseau(o); return; }
  g.innerHTML = reseau({ ...o, arcs: false });
  await S.pause(300);
  g.innerHTML = reseau(o);
  await S.apparait(g.lastElementChild, 500);
}
const MODELE4 = '[H][S][C|S][D|H:S][I|D][Hy|I]';
const CASES4 = [['1. données', 'readRDS'], ['2. structure', 'gs(…)'], ['3. tables', 'bn.fit'], ['4. arbre', 'compile(as.grain)'], ['5. requêtes', 'querygrain']];
const SCRIPT4 = [
  [-1, '# Chargement des données'], [-1, L4.lib], [-1, L4.lire],
  [1, '# 1. La structure, avec l\'arc S → C imposé'], [1, L4.gs],
  [2, '# P(c,d,h,hy,i,s) = P(h)P(s)P(c|s)P(d|h,s)P(i|d)P(hy|i)'],
  [3, '# 2. Les tables'], [3, L4.fit],
  [4, 'prop.table(table(diabete[, c("I", "D")]), margin = 2)   # = rb$I'],
  [5, '# 3. L\'inférence'], [5, L4.grain], [5, L4.jonc], [5, 'querygrain(jonction, nodes = "D")$D'],
  [6, 'preuve <- setEvidence(jonction, nodes = "C", states = "OUI")'], [6, 'querygrain(preuve, nodes = "D")$D'],
  [7, 'preuve <- setEvidence(jonction, nodes = c("D", "H"), states = c("OUI", "OUI"))'], [7, 'querygrain(preuve, nodes = "C")$C'],
  [8, '# H agit sur C sachant D : connexion convergente H → D ← S']];
const CHAMPS4 = [[1, 'structure', MODELE4], [2, 'loi jointe', '6 facteurs, un par nœud'], [3, 'tables', 'P(D = OUI | H, S) : 0,939 … 0,101'], [4, 'P(I = OUI | D)', '0,156 (D = OUI) ; 0,012 (D = NON)'],
  [5, 'P(D = OUI)', '0,503'], [6, 'P(D = OUI | C = OUI)', '0,797'], [7, 'P(C = OUI | D = OUI, H = OUI)', '0,613'], [8, 'explication', 'H → D ← S, D observé']];

JEU.niveau('m13-n4', {
  panneauTitre: 'Ton script',
  large: true,
  r: { paquets: ['gRain'] },
  description: 'Le réseau du diabète à six nœuds : ses arcs appris, sa factorisation, ses tables, puis des jauges de probabilité qui bougent quand on pose une observation (nœud jaune)',
  astuce: ASTUCE,
  panneau: fabriquePanneau(SCRIPT4, CHAMPS4, 'Ta copie', 'réseau bayésien du diabète'),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `<p><b>Énoncé.</b> Le fichier <code>Diabete_dataset.rds</code> décrit 10 000 patients par six variables qui valent OUI ou NON : <b>D</b> être diabétique, <b>C</b> avoir un cancer, <b>H</b> avoir au moins un parent diabétique, <b>I</b> une variable liée au type de diabète, <b>S</b> et <b>Hy</b> deux autres caractéristiques du patient.</p>
        <ol><li>Apprends la structure du réseau avec l'algorithme <code>gs</code>, en imposant l'arc S → C.</li><li>Écris la loi jointe factorisée, puis estime les tables de probabilités.</li>
        <li>Un patient a un cancer : quelle est la probabilité qu'il soit diabétique ?</li><li>Un patient diabétique a un parent diabétique : quelle est la probabilité qu'il ait un cancer ? Explique l'effet de H.</li></ol>
        <p>Ta mission : le script complet, du fichier à la dernière probabilité.</p>`,
      scene: (S) => S.dessine(reseau({ arcs: false, sens: true })) },

    { titre: 'La structure',
      cours: [
        { texte: '<p><b>Méthode.</b> Un réseau bayésien de bout en bout : (1) lire les données ; (2) la structure, avec <code>gs</code> (ou <code>hc</code>), et <code>whitelist</code> / <code>blacklist</code> pour imposer ou interdire un arc ; (3) les tables, <code>bn.fit(dag, diabete, method=\'mle\')</code> ; (4) l\'arbre de jonction, <code>compile(as.grain(rb))</code> ; (5) les requêtes : <code>setEvidence</code> pour ce qu\'on observe, <code>querygrain</code> pour ce qu\'on cherche.</p>',
          scene: (S) => S.dessine(chaine({ cases: CASES4 })) }
      ],
      q: { p: 'Question 1 : la structure, par l\'algorithme gs, avec l\'arc S → C imposé.', r: {
        depart: BASE4 + '\ndag <- ___\ndag',
        choix: [
          ['gs(diabete, whitelist = data.frame(from = "S", to = "C"))', ['gs(diabete)', 'Sans la liste blanche, gs laisse un arc non orienté (graphe partiellement orienté) : bn.fit le refusera ensuite.'],
            ['gs(diabete, blacklist = data.frame(from = "S", to = "C"))', 'La liste noire INTERDIT l\'arc S → C : R oriente alors C → S ([C][H][S|C]…), le contraire de l\'énoncé.'],
            ['hc(diabete)', 'hc est un autre algorithme (par score) : il donne un autre graphe, [D][H|D][I|D][Hy|I][S|D:H][C|S]. L\'énoncé demande gs avec l\'arc S → C.']]
        ],
        indices: ['gs, et l\'arc imposé passe par une liste blanche : un data.frame from / to.'],
        ex: 'model: ' + MODELE4 + ' : six nœuds, cinq arcs, tous orientés. S → C est bien là.' } },
      scene: (S, r) => r.repondu ? reseauAnime(S, r.anim, { surl: ['S-C'], sens: true }) : S.dessine(reseau({ arcs: false, sens: true })) },

    { titre: 'La loi jointe',
      q: { p: 'Question 2 : le graphe appris est ' + MODELE4 + '. Quelle est la loi jointe factorisée ?', colonne: true, o: [
        ['P(c, d, h, hy, i, s) = P(h) P(s) P(c | s) P(d | h, s) P(i | d) P(hy | i)', true, 'Un facteur par nœud : sa probabilité sachant ses parents. H et S n\'ont pas de parent.'],
        ['P(c, d, h, hy, i, s) = P(h) P(s) P(c) P(d) P(i) P(hy)', false, 'C\'est l\'indépendance de toutes les variables : le graphe n\'aurait aucun arc.'],
        ['P(c, d, h, hy, i, s) = P(h) P(s) P(s | c) P(d | h, s) P(i | d) P(hy | i)', false, 'L\'arc va de S vers C : S est le parent de C, donc P(c | s), pas P(s | c).'],
        ['P(c, d, h, hy, i, s) = P(d | h, s) P(i | d) P(hy | i)', false, 'Il manque des facteurs : un par nœud, y compris H, S (sans parent) et C.']] },
      scene: (S, r) => S.dessine(reseau({ sens: !r.repondu, notes: r.repondu ? { S: 'P(s)', H: 'P(h)', C: 'P(c | s)', D: 'P(d | h, s)', I: 'P(i | d)', Hy: 'P(hy | i)' } : {} })) },

    { titre: 'Les tables',
      q: { p: 'Question 2, suite : estime les tables de probabilités du réseau (méthode du maximum de vraisemblance).', r: {
        depart: BASE4 + '\n' + L4.gs + '\nrb <- ___\nrb$D',
        choix: [
          ["bn.fit(dag, diabete, method='mle')", ['bn.fit(diabete, dag)', 'L\'ordre des arguments : d\'abord le graphe, puis les données. R plante.'],
            ['bn.fit(gs(diabete), diabete)', 'Sans la liste blanche, le graphe garde un arc non orienté : R refuse (« the graph is only partially directed »).']]
        ],
        indices: ['bn.fit prend le graphe, puis les données.'],
        valeurs: ['rb$D$prob[1, 1, 1]', 'rb$D$prob[1, 2, 2]'],
        ex: 'rb$D donne P(D | H, S) : 0,939 et 0,935 quand S = OUI, 0,458 et 0,101 quand S = NON.' } },
      scene: (S, r) => {
        S.dessine(reseau({ actif: r.repondu ? ['D'] : [], surl: r.repondu ? ['H-D', 'S-D'] : [] }));
        if (r.repondu) S.dessine(enonce(560, 150, 320, '', 'P(D = OUI | H, S)', [['H = OUI, S = OUI : 0,939'], ['H = NON, S = OUI : 0,935'], ['H = OUI, S = NON : 0,458'], ['H = NON, S = NON : 0,101']], { couleur: VIOLET }));
      } },

    { titre: 'Une table en comptant',
      q: { p: 'Vérifie une table en comptant : la proportion de I = OUI parmi les diabétiques, et parmi les non-diabétiques (c\'est rb$I).', r: {
        depart: BASE4 + '\n' + L4.gs + '\n' + L4.fit + '\n___\nrb$I',
        choix: [
          ['prop.table(table(diabete[, c("I", "D")]), margin = 2)', ['prop.table(table(diabete[, c("I", "D")]), margin = 1)', 'margin = 1 divise par les totaux de lignes : P(D | I) (0,929 et 0,071 pour I = OUI), pas P(I | D).'],
            ['prop.table(table(diabete[, c("I", "D")]))', 'Sans margin, on divise par 10 000 : la loi jointe P(I, D) (0,0786 ; 0,4239 ; …), pas la table conditionnelle.'],
            ['table(diabete[, c("I", "D")])', 'Ce sont les effectifs (786, 4 239…), pas des proportions.']]
        ],
        indices: ['On veut P(I | D) : chaque colonne D doit sommer à 1.'],
        valeurs: ['prop.table(table(diabete[, c("I", "D")]), margin = 2)[1, 1]', 'prop.table(table(diabete[, c("I", "D")]), margin = 2)[1, 2]'],
        ex: 'P(I = OUI | D = OUI) = 0,1564 et P(I = OUI | D = NON) = 0,0121 : exactement rb$I.' } },
      scene: (S, r) => {
        S.dessine(reseau({ actif: r.repondu ? ['I'] : [], surl: r.repondu ? ['D-I'] : [] }));
        if (r.repondu) S.dessine(enonce(560, 170, 320, '', 'P(I = OUI | D)', [['D = OUI : 786 / 5 025 = 0,1564'], ['D = NON : 60 / 4 975 = 0,0121']], { couleur: VIOLET }));
      } },

    { titre: 'L\'arbre de jonction',
      q: { p: 'Question 3, première partie : prépare l\'inférence, puis demande la probabilité d\'être diabétique, sans rien observer.', r: {
        depart: BASE4G + '\njonction <- ___\n___',
        choix: [
          ['compile(as.grain(rb))', ['compile(rb)', 'compile prend un objet de gRain : il faut d\'abord convertir rb avec as.grain.'],
            ['as.grain(dag)', 'dag n\'a que le graphe, sans les tables : on convertit le réseau ajusté, rb.']],
          ['querygrain(jonction, nodes = "D")$D', ['rb$D', 'rb$D est la table de D sachant ses parents H et S (quatre colonnes), pas la probabilité de D seule.'],
            ['querygrain(jonction, nodes = "C")$C', 'C\'est la loi de C (0,489), pas celle de D.']]
        ],
        indices: ['as.grain convertit rb, compile prépare l\'arbre ; querygrain interroge un nœud.'],
        valeurs: [qg4('jonction', 'D')],
        ex: 'P(D = OUI) = 0,503 : sans observation, un patient sur deux est diabétique.' } },
      scene: (S, r) => { const v = vals(r.R, { [qg4('jonction', 'D')]: 0.5026498 })[qg4('jonction', 'D')];
        S.dessine(reseau({ actif: ['D'], jauge: r.repondu ? { D: [v, `P(D = OUI) = ${virg(v)}`] } : {} })); } },

    { titre: 'Une observation',
      q: { p: 'Question 3 : un patient a un cancer. Quelle est la probabilité qu\'il soit diabétique ?', r: {
        depart: BASE4G + '\n' + L4.jonc + '\npreuve <- ___\n___',
        choix: [
          ['setEvidence(jonction, nodes = "C", states = "OUI")', ['setEvidence(jonction, nodes = "C", states = "NON")', 'Le patient A un cancer : states = "OUI". Avec "NON", on calcule P(D | C = NON) = 0,221.'],
            ['setEvidence(jonction, nodes = "D", states = "OUI")', 'La preuve porte sur ce qu\'on observe (C), pas sur ce qu\'on cherche (D).']],
          ['querygrain(preuve, nodes = "D")$D', ['querygrain(jonction, nodes = "D")$D', 'jonction n\'a pas la preuve : on retrouve P(D = OUI) = 0,503, sans information sur le cancer.'],
            ['querygrain(preuve, nodes = "C")$C', 'C\'est la loi de C sachant C = OUI : forcément 1 et 0. On cherche D.']]
        ],
        indices: ['setEvidence pose ce qu\'on observe (nœud, état) ; querygrain interroge l\'arbre qui porte la preuve.'],
        valeurs: [qg4('preuve', 'D')],
        ex: 'P(D = OUI | C = OUI) = 0,797, contre 0,503 sans observation : le cancer rend le diabète bien plus probable.' } },
      scene: (S, r) => { const v = vals(r.R, { [qg4('preuve', 'D')]: 0.797347 })[qg4('preuve', 'D')];
        S.dessine(reseau({ obs: { C: 'OUI' }, actif: ['D'], jauge: r.repondu ? { D: [v, `P(D = OUI | C = OUI) = ${virg(v)}`] } : {} })); } },

    { titre: 'Deux observations',
      q: { p: 'Question 4 : un patient est diabétique, et l\'un de ses parents l\'est aussi. Quelle est la probabilité qu\'il ait un cancer ?', r: {
        depart: BASE4G + '\n' + L4.jonc + '\npreuve <- ___\n___',
        choix: [
          ['setEvidence(jonction, nodes = c("D", "H"), states = c("OUI", "OUI"))', ['setEvidence(jonction, nodes = c("D", "H"), states = c("OUI", "NON"))', 'Les états suivent l\'ordre des nœuds : ici H = NON, alors que le parent est diabétique. On obtiendrait 0,789.'],
            ['setEvidence(jonction, nodes = "D", states = "OUI")', 'H = OUI est oublié : on obtient P(C | D = OUI) = 0,776, pas la probabilité demandée.']],
          ['querygrain(preuve, nodes = "C")$C', ['querygrain(preuve, nodes = "D")$D', 'D est observé : sa loi vaut 1 et 0. On cherche C.'],
            ['querygrain(jonction, nodes = "C")$C', 'jonction n\'a pas les preuves : P(C = OUI) = 0,489, sans information.']]
        ],
        indices: ['Deux nœuds observés : deux vecteurs de même longueur, nodes et states, dans le même ordre.'],
        valeurs: [qg4('preuve', 'C')],
        ex: 'P(C = OUI | D = OUI, H = OUI) = 0,613. Avec D seul, c\'était 0,776 : savoir que le parent est diabétique fait baisser la probabilité de cancer.' } },
      scene: (S, r) => { const v = vals(r.R, { [qg4('preuve', 'C')]: 0.6132083 })[qg4('preuve', 'C')];
        S.dessine(reseau({ obs: { D: 'OUI', H: 'OUI' }, actif: ['C'], jauge: r.repondu ? { C: [v, `P(C | D, H = OUI) = ${virg(v)}`] } : {} })); } },

    { titre: 'Expliquer l\'effet de H',
      q: { p: 'Sachant D = OUI : P(C = OUI) vaut 0,776 ; elle passe à 0,613 si on apprend en plus H = OUI. Pourquoi H change-t-il la probabilité de cancer, alors qu\'aucun arc ne relie H et C ?', colonne: true, o: [
        ['Sachant D, le chemin C ← S → D ← H est actif : D est observé, et H → D ← S est une connexion convergente. Un parent diabétique explique déjà le diabète, S devient moins probable (0,873 → 0,645), et C, qui dépend de S, aussi.', true, 'Observer le nœud central d\'une connexion convergente ouvre le chemin : H et S deviennent dépendants sachant D.'],
        ['Parce qu\'un arc caché relie H et C.', false, 'Le graphe appris n\'a pas d\'arc H – C. L\'effet passe par un chemin, C ← S → D ← H.'],
        ['Parce que H et C sont d-séparés sachant D.', false, 'd-séparés voudrait dire indépendants sachant D : P(C) ne bougerait pas avec H. Ici le chemin est actif.'],
        ['C\'est une erreur de calcul de gRain : sans arc, H ne peut pas agir sur C.', false, 'Sans arc direct, H agit quand même par un chemin actif : c\'est la d-séparation qui dit quand.']] },
      scene: (S, r) => S.dessine(reseau({ obs: { D: 'OUI' }, surl: r.repondu ? ['S-C', 'S-D', 'H-D'] : [], actif: ['C', 'H'],
        jauge: r.repondu ? { S: [0.6445068, 'P(S | D, H) = 0,645'], C: [0.6132083, 'P(C | D, H) = 0,613'] } : { C: [0.7755358, 'P(C | D) = 0,776'] } })) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Le réseau bayésien de bout en bout : le script de droite répond aux quatre questions de l\'énoncé.'
        + H.cle('<code>dag &lt;- gs(diabete, whitelist = data.frame(from = "S", to = "C"))</code> (liste noire pour interdire un arc). '
          + 'Loi jointe : un facteur par nœud sachant ses parents. Tables : <code>rb &lt;- bn.fit(dag, diabete, method=\'mle\')</code>, vérifiables avec <code>prop.table(table(diabete[, c("I", "D")]), margin = 2)</code>. '
          + 'Inférence : <code>library(gRain)</code>, <code>jonction &lt;- compile(as.grain(rb))</code>, <code>preuve &lt;- setEvidence(jonction, nodes = c("D", "H"), states = c("OUI", "OUI"))</code>, <code>querygrain(preuve, nodes = "C")$C</code>. '
          + 'Un nœud sans arc direct agit par un chemin actif (connexion convergente observée).'),
      scene: (S) => S.dessine(reseau({ sens: true })) }
  ]
});

/* =====================================================================================================================
   Niveau 5 · Examen blanc — un sujet en trois parties : A, une variance à moyenne inconnue (S7 exercice 2, data_exo2,
   H0 : σ² = 4 contre σ² ≠ 4, à la main puis sigma.test) ; B, un tableau (S8 cas 2, photographies, exo2) ; C, le réseau
   du diabète (session4 : exercice P(C | D), question de d-séparation H – C sachant I).
   Nombres vérifiés (Rscript 4.6.1) : data_exo2 n = 31, sum = 46.81, var = 1.49638 ; shapiro W = 0.98654, p = 0.9562 ;
   Q = 11.22285 ; n × var / 4 = 11.59695 ; (n − 1) sd / 4 = 9.174496 ; (n − 1) var / 2 = 22.4457 ; (n − 2) var / 4 = 10.84876 ;
   p bilatérale = 0.001461114 ; une queue 0.0007305569 ; n ddl 0.0008594022 ; 2 × pchisq(…, lower.tail = FALSE) = 1.9985 ;
   sigma.test (code source de TeachingDemos exécuté en R de base) X-squared = 11.223, df = 30, p = 0.001461 ; sigmasq = 2 :
   p = 0.3253114 ; t.test(data_exo2, mu = 4) 2.29535e-12 ; var.test(data_exo2, sigmasq = 4) → « argument "y" is missing ».
   exo2 : attendus 117.5, 13.5, 9 ; X² = 0.66194, 2 ddl, p = 0.7182272 ; lu ligne par ligne sans byrow : p = 8.36e-38 ;
   vecteur p = 9.36e-68 ; t.test(exo2) 0.09198.
   Réseau (gRain, à vérifier dans webR ; énumération en R de base) : P(C = OUI | D = OUI) = 0.7755358 ; P(C | I) = 0.7346844 ;
   P(C | I, H) = 0.5996718.
   ===================================================================================================================== */
const PRELUDE5 = [SRC_ALPHA, SRC_EXO2].join('\n');
const L5 = {
  sigma: 'test_exo2 <- TeachingDemos::sigma.test(\n  data_exo2, sigmasq = 4, alternative = "two.sided"\n)',
  c: 'c(\n  sample_variance = unname(test_exo2$estimate),\n  statistic = unname(test_exo2$statistic),\n  df = unname(test_exo2$parameter),\n  p_value = test_exo2$p.value\n)',
  noms2: 'rownames(exo2) <- c("A","B")\ncolnames(exo2) <- c("S","SUE","SE")'
};
const T5 = { lignes: ['A', 'B'], cols: ['S', 'SUE', 'SE'], tc: 'Catégorie', val: [[115, 15, 10], [120, 12, 8]], att: [[117.5, 13.5, 9], [117.5, 13.5, 9]] };
const SUJET5 = [['A', 'Une variance', ['31 mesures data_exo2, loi normale, μ inconnue', 'H0 : σ² = 4 contre H1 : σ² ≠ 4, α = 5 %']],
  ['B', 'Un tableau', ['Photographies : procédé A / B × catégorie S, SUE, SE', 'Procédé et catégorie sont-ils indépendants ?']],
  ['C', 'Un réseau bayésien', ['Diabète : gs avec l\'arc S → C imposé', 'P(diabète | cancer) ? H et C sachant I ?']]];
function sujet5(o = {}) {
  return SUJET5.map(([l, t, lignes], i) => enonce(110, 14 + i * 128, 680, l, t, lignes, { couleur: (o.actif ?? l) === l ? NUIT : '#9aa6bd', ep: o.actif === l ? 4 : 2 })).join('');
}
const SCRIPT5 = [
  [-1, '# Données déjà chargées : alpha, data_exo2'],
  [1, '# A. H0 : σ² = 4 contre H1 : σ² ≠ 4 ; khi-deux à n − 1 ddl'],
  [2, 'length(data_exo2)'], [2, 'shapiro.test(data_exo2)'],
  [3, '# Q = (n − 1) s² / σ0² = 11,22 ; p = 2 × min(queues) = 0,00146 : rejet'],
  ...L5.sigma.split('\n').map(l => [4, l]),
  [5, '# B. H0 : procédé et catégorie indépendants'], [5, 'exo2 <- matrix(c(115,120,15,12,10,8),nrow=2)'], [5, 'rownames(exo2) <- c("A","B")'], [5, 'colnames(exo2) <- c("S","SUE","SE")'],
  [5, 'chisq.test(exo2)$expected'], [5, 'chisq.test(exo2)'],
  [6, '# p = 0,718 > 0,05 : on conserve H0, aucun lien démontré'],
  [7, '# C. Le réseau du diabète'], [7, L4.lib], [7, L4.grain], [7, L4.lire], [7, L4.gs], [7, L4.fit], [7, L4.jonc],
  [7, 'preuve <- setEvidence(jonction, nodes = "C", states = "OUI")'], [7, 'querygrain(preuve, nodes = "D")$D'],
  [8, '# Sachant I, H et C ne sont pas d-séparés (D convergent, I observé)']];
const CHAMPS5 = [[1, 'A · le test', 'khi-deux, 30 ddl, bilatéral'], [2, 'A · n, normalité', 'n = 31 ; p = 0,956'], [3, 'A · à la main', 'Q = 11,22 ; p = 0,00146 : H0 rejetée'],
  [4, 'A · sigma.test', 'X² = 11,223 ; p = 0,001461'], [5, 'B · khi-deux', 'X² = 0,662 ; p = 0,718'], [6, 'B · conclusion', 'H0 conservée'],
  [7, 'C · P(D = OUI | C = OUI)', '0,797'], [8, 'C · d-séparation', 'chemin actif sachant I']];

JEU.niveau('m13-n5', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE5, paquets: ['TeachingDemos', 'gRain'] },
  description: 'Un sujet d\'examen en trois parties (variance, tableau, réseau bayésien) : la loi du khi-deux à 30 ddl et ses deux queues, le tableau des photographies et ses attendus, puis le réseau du diabète avec ses observations',
  astuce: ASTUCE,
  panneau: fabriquePanneau(SCRIPT5, CHAMPS5, 'Ta copie', 'examen blanc, trois parties'),
  etapes: [
    { titre: 'Le sujet', anim: true,
      texte: `<p><b>Examen blanc.</b> Trois parties, comme le jour J. Les données de la partie A sont chargées ; pour B, tu entres le tableau ; pour C, tu lis le fichier.</p>
        <p><b>A.</b> On observe 31 mesures <code>data_exo2</code> d'une loi normale de moyenne inconnue. Au risque 5 %, tester H₀ : σ² = 4 contre H₁ : σ² ≠ 4, à la main puis avec la fonction toute faite.</p>
        <p><b>B.</b> Des photographies sont tirées par deux procédés, A et B, puis classées satisfaisantes (S), sur-exposées (SUE) ou sous-exposées (SE) : A : 115, 15, 10 ; B : 120, 12, 8. Y a-t-il indépendance entre procédé et catégorie ?</p>
        <p><b>C.</b> Avec <code>Diabete_dataset.rds</code> et le réseau appris par <code>gs</code> (arc S → C imposé) : probabilité qu'un patient atteint d'un cancer soit diabétique ? Sachant I, H et C sont-ils d-séparés ?</p>
        <p>Ta mission : la copie complète, sans aide.</p>`,
      scene: async (S, r) => { const g = S.dessine(sujet5({ actif: null })); if (r.anim) await S.apparait(g, 600); } },

    { titre: 'A · Quel test ?',
      cours: [
        { texte: '<p><b>Méthode.</b> Sur chaque partie : reconnaître le test (arbre de décision), écrire les hypothèses, vérifier les conditions, calculer (à la main, puis avec la fonction de R quand elle existe), décider avec la p-valeur, conclure dans les mots de l\'énoncé.</p>',
          scene: (S) => S.dessine(arbre({ actif: ['racine', 'mesure', 'norm', 'une', 'vari'] })) }
      ],
      q: { p: 'Partie A : 31 mesures, loi normale, moyenne inconnue ; H₀ : σ² = 4 contre H₁ : σ² ≠ 4. Quel test ?', colonne: true, o: [
        ['Le khi-deux sur une variance à moyenne inconnue : Q = (n − 1) s² / σ₀², loi du khi-deux à n − 1 = 30 ddl, bilatéral. Dans R : à la main, ou sigma.test.', true, 'μ est estimée par la moyenne : on perd un degré de liberté. H₁ « ≠ » : les deux queues.'],
        ['μ est inconnue, donc Student : t.test(data_exo2, mu = 4).', false, 't.test teste une moyenne. Ici, c\'est la variance qui vaut 4 ou non.'],
        ['Q à n = 31 ddl, comme quand μ est connue.', false, 'μ est inconnue, donc estimée par la moyenne : n − 1 = 30 ddl.'],
        ['Le test de Fisher, var.test.', false, 'var.test compare les variances de deux échantillons. Ici, un seul échantillon face à une valeur fixée.']] },
      scene: (S, r) => { S.dessine(arbre({ actif: r.repondu ? ['racine', 'mesure', 'norm', 'une', 'vari'] : ['racine'], estompe: r.repondu })); } },

    { titre: 'A · L\'effectif et la normalité',
      q: { p: 'Partie A : l\'effectif, puis la normalité des mesures.', r: {
        depart: '___\n___',
        choix: [
          ['length(data_exo2)', ['sum(data_exo2)', 'sum additionne les valeurs (46,81) : ce n\'est pas l\'effectif.'],
            ['var(data_exo2)', 'var donne la variance s² (1,50), pas l\'effectif.']],
          ['shapiro.test(data_exo2)', ['t.test(data_exo2)', 't.test teste la moyenne μ = 0, pas la normalité.'],
            ['sigma.test(data_exo2)', 'sigma.test est le test de la variance lui-même, pas la vérification de la normalité ; et sans TeachingDemos chargé, R ne le trouve pas.']]
        ],
        indices: ['La taille de l\'échantillon, puis le test de Shapiro-Wilk.'],
        valeurs: ['length(data_exo2)', 'shapiro.test(data_exo2)$p.value'],
        ex: 'n = 31. Normalité : W = 0,987, p-value = 0,956 &gt; 0,05, non rejetée : le test du khi-deux sur la variance est permis.' } },
      scene: (S, r) => { S.dessine(sujet5({ actif: 'A' })); if (r.repondu) S.dessine(T(450, 395, 'Q = 11,22 · loi du khi-deux à 30 ddl sous H0', 16, VIOLET)); } },

    { titre: 'A · À la main',
      q: { p: 'Partie A, à la main : n = 31, s² = 1,496 (la variance de l\'échantillon), σ₀² = 4. Quelle statistique, quelle p-valeur bilatérale, quelle décision au risque 5 % ?', colonne: true, o: [
        ['Q = (n − 1) s² / σ₀² = 30 × 1,496 / 4 = 11,22 ; sous H₀, khi-deux à 30 ddl ; p = 2 × min(queue de gauche, queue de droite) = 2 × 0,00073 = 0,00146 &lt; 0,05 : on rejette H₀.', true, 'μ est estimée : n − 1 ddl. Q = 11,2 est loin sous la moyenne 30 de la loi : la plus petite queue est celle de gauche, et le test bilatéral la double.'],
        ['Q = n s² / σ₀² = 11,60, khi-deux à 31 ddl ; on rejette H₀.', false, 'Ce serait le cas μ connue (et encore, avec Σ(xᵢ − μ)²) : ici μ est estimée par la moyenne, d\'où (n − 1) s² et 30 ddl.'],
        ['Q = 11,22 ; p = la queue de gauche seule, 0,00073.', false, 'Une seule queue sert à un test unilatéral. H₁ « σ² ≠ 4 » demande les deux : 2 × la plus petite, 0,00146.'],
        ['Q = 11,22 ; p = 2 × la queue de droite = 2,00 : on conserve H₀.', false, 'Q est dans la queue de GAUCHE : doubler la queue de droite donne plus que 1, ce n\'est pas une probabilité. On double la plus petite des deux.']] },
      scene: async (S, r) => {
        const v = { p_val: 0.001461114 };
        await loi(S, { f: chi(30), de: 0, a: 70, grad: [0, 15, 30, 45, 60], titre: 'khi-deux, 30 ddl', aire: r.repondu ? [[0, 11.22285], [60.83, 70]] : [], stat: 11.22285, statNom: 'Q = 11,22',
          anim: r.anim && r.repondu, depuis: 30, rep: { x: 90, w: 720 }, textes: r.repondu ? [[47, 0.75, `p = 2 × aire de gauche = ${virg(v.p_val, 5)}`, VIOLET]] : [] });
        if (r.repondu) S.dessine(decision(v.p_val < 0.05, 640, 360));
      } },

    { titre: 'A · La fonction toute faite',
      q: { p: 'Partie A : le même test avec la fonction du paquet TeachingDemos. Complète l\'appel.', r: {
        depart: 'test_exo2 <- TeachingDemos::sigma.test(\n  data_exo2, sigmasq = ___, alternative = ___\n)\n\n' + L5.c,
        choix: [
          ['4', ['2', 'sigmasq est la variance σ₀² = 4, pas l\'écart-type 2 : avec 2, p = 0,325, faux.'],
            ['1.496', '1,496 est la variance de l\'échantillon, s² : sigmasq reçoit la valeur de H₀, σ₀² = 4.']],
          ['"two.sided"', ['"less"', 'H₁ est « σ² ≠ 4 » : bilatérale. « less » donne la queue de gauche seule, 0,00073.'],
            ['"greater"', '« greater » teste σ² &gt; 4 : p ≈ 1, alors que H₁ est bilatérale.']]
        ],
        indices: ['sigmasq reçoit la variance de H₀ ; H₁ « ≠ » : bilatéral.'],
        valeurs: ['test_exo2$statistic', 'test_exo2$p.value'],
        ex: 'statistic = 11,223, df = 30, p_value = 0,001461 : ton calcul à la main. Au risque 5 %, on rejette H₀ : σ² ≠ 4 (sample_variance = 1,496, plus petite).' } },
      scene: (S, r) => S.dessine(APD.console({ x: 110, y: 50, w: 680, titre: 'Console R · sigma.test', lignes: r.repondu
        ? ['> c(', '+   sample_variance = unname(test_exo2$estimate),', '+   statistic = unname(test_exo2$statistic),', '+   df = unname(test_exo2$parameter),', '+   p_value = test_exo2$p.value', '+ )',
          'sample_variance       statistic              df         p_value', '    1.496380000    11.222850000    30.000000000     0.001461114']
        : ['> test_exo2 <- TeachingDemos::sigma.test(', '+   data_exo2, sigmasq = ?, alternative = ?', '+ )'] })) },

    { titre: 'B · Le tableau',
      q: { p: 'Partie B : le tableau (lignes A, B ; colonnes S, SUE, SE), les effectifs attendus, puis le test.', r: {
        depart: 'exo2 <- matrix(___,nrow=2)\n' + L5.noms2 + '\n___\n___',
        choix: [
          ['c(115,120,15,12,10,8)', ['c(115,15,10,120,12,8)', 'Lus ligne par ligne mais rangés colonne par colonne : la ligne A devient 115, 10, 12. Il faut les donner colonne par colonne.'],
            ['c(115,120,15,12,10,8),byrow=TRUE', 'Ce vecteur est écrit colonne par colonne : avec byrow = TRUE, la ligne A devient 115, 120, 15.']],
          ['chisq.test(exo2)$expected', ['chisq.test(exo2)$residuals', 'La condition porte sur les effectifs attendus ($expected), pas sur les résidus.'],
            ['chisq.test(exo2)$observed', '$observed redonne le tableau observé : la condition porte sur les attendus sous H₀.']],
          ['chisq.test(exo2)', ['chisq.test(c(115,120,15,12,10,8))', 'Un vecteur : test d\'adéquation à l\'équiprobabilité des six cases, pas d\'indépendance.'],
            ['t.test(exo2)', 't.test traite les effectifs comme des mesures : sans rapport avec l\'indépendance.']]
        ],
        indices: ['matrix range par colonnes ; condition : tous les attendus ≥ 5 ; puis le khi-deux sur la matrice.'],
        valeurs: ['chisq.test(exo2)$statistic', 'chisq.test(exo2)$p.value'],
        ex: 'Attendus 117,5 ; 13,5 ; 9 : tous ≥ 5. X² = 0,662 avec 2 ddl, p-value = 0,718.' } },
      scene: (S, r) => { S.dessine(grille(170, 60, T5, { cw: 160, ch: 64, lw: 90, att: r.repondu })); if (r.repondu) S.dessine(T(450, 330, 'X² = 0,662 · 2 ddl · p = 0,718', 17, VIOLET)); } },

    { titre: 'B · La conclusion',
      q: { p: 'Partie B : la sortie dit <code>X-squared = 0.66194, df = 2, p-value = 0.7182</code>. Quelle conclusion écrire ?', colonne: true, o: [
        ['p = 0,718 &gt; 0,05 : on conserve H₀. Les données ne montrent pas de lien entre procédé et catégorie ; ce n\'est pas une preuve d\'indépendance (risque β de ne pas voir un lien réel).', true, 'Conserver H₀, c\'est ne pas avoir de preuve contre elle, pas l\'avoir démontrée.'],
        ['Il y a 71,8 % de chances que procédé et catégorie soient indépendants.', false, 'La p-valeur n\'est pas la probabilité de H₀ : c\'est la probabilité, sous H₀, d\'un écart au moins aussi grand.'],
        ['On rejette H₀, car X² = 0,66 est inférieur à 5,99.', false, 'On rejette quand X² DÉPASSE le quantile 5,99 (qchisq(0.95, 2)) ; ici X² est petit, et p grand : on conserve.'],
        ['On a démontré que le procédé n\'a aucune influence sur la catégorie.', false, 'Un test ne démontre pas H₀ : on conserve H₀ faute de preuve contre elle.']] },
      scene: (S, r) => { S.dessine(grille(170, 60, T5, { cw: 160, ch: 64, lw: 90, att: true })); if (r.repondu) S.dessine(decision(false, 450, 345)); } },

    { titre: 'C · Le réseau',
      q: { p: 'Partie C : le script complet, du fichier à la probabilité qu\'un patient atteint d\'un cancer soit diabétique.', r: {
        depart: 'library(bnlearn)\nlibrary(gRain)\ndiabete <- readRDS("./Diabete_dataset.rds")\ndag <- ___\nrb <- ___\njonction <- ___\npreuve <- ___\nquerygrain(preuve, nodes = "D")$D',
        choix: [
          ['gs(diabete, whitelist = data.frame(from = "S", to = "C"))', ['gs(diabete, blacklist = data.frame(from = "S", to = "C"))', 'La liste noire interdit S → C, au lieu de l\'imposer.'],
            ['hc(diabete)', 'hc donne un autre graphe ; l\'énoncé demande gs avec l\'arc S → C.']],
          ["bn.fit(dag, diabete, method='mle')", ['bn.fit(diabete, dag)', 'D\'abord le graphe, puis les données : R plante.'],
            ['bn.fit(gs(diabete), diabete)', 'Sans la liste blanche, le graphe garde un arc non orienté : R refuse (« the graph is only partially directed »).']],
          ['compile(as.grain(rb))', ['compile(rb)', 'Il faut d\'abord convertir rb pour gRain : as.grain.'], ['as.grain(dag)', 'dag n\'a pas les tables : on convertit rb.']],
          ['setEvidence(jonction, nodes = "C", states = "OUI")', ['setEvidence(jonction, nodes = "D", states = "OUI")', 'On observe le cancer (C), et on cherche le diabète : la preuve porte sur C.'],
            ['setEvidence(jonction, nodes = "C", states = "NON")', 'Le patient a un cancer : C = "OUI".']]
        ],
        indices: ['gs avec liste blanche, bn.fit (graphe puis données), compile(as.grain(…)), puis la preuve C = OUI.'],
        valeurs: [qg4('preuve', 'D')],
        ex: 'P(D = OUI | C = OUI) = 0,797, contre 0,503 sans observation : chez un patient atteint d\'un cancer, le diabète est bien plus probable.' } },
      scene: (S, r) => { const v = vals(r.R, { [qg4('preuve', 'D')]: 0.797347 })[qg4('preuve', 'D')];
        S.dessine(reseau({ obs: { C: 'OUI' }, actif: ['D'], sens: !r.repondu, jauge: r.repondu ? { D: [v, `P(D = OUI | C = OUI) = ${virg(v)}`] } : {} })); } },

    { titre: 'C · La d-séparation',
      q: { p: 'Partie C : on observe I. Les nœuds H et C sont-ils d-séparés sachant I ?', colonne: true, o: [
        ['Non : sur le chemin H → D ← S → C, D est une connexion convergente dont un descendant, I, est observé ; le chemin est actif. D\'ailleurs P(C | I) = 0,735 et P(C | I, H) = 0,600.', true, 'Une connexion convergente est ouverte si son nœud central, ou l\'un de ses descendants, est observé.'],
        ['Oui : D n\'est pas observé, donc la connexion convergente en D bloque le chemin.', false, 'Elle bloque si ni D ni aucun de ses descendants n\'est observé. Ici I, enfant de D, est observé : le chemin s\'ouvre.'],
        ['Oui : il n\'y a pas d\'arc entre H et C.', false, 'L\'absence d\'arc ne suffit pas : il faut que tous les chemins entre H et C soient bloqués.'],
        ['Non, car I est un parent de C.', false, 'I n\'est pas un parent de C (les parents de C : S). Le chemin actif passe par D, dont I est l\'enfant.']] },
      scene: (S, r) => S.dessine(reseau({ obs: { I: 'OUI' }, actif: ['H', 'C'], surl: r.repondu ? ['H-D', 'S-D', 'S-C', 'D-I'] : [], couleurSurl: ROUGE,
        jauge: r.repondu ? { C: [0.5996718, 'P(C | I, H) = 0,600'] } : { C: [0.7346844, 'P(C | I) = 0,735'] } })) },

    { titre: 'Examen réussi', fin: true,
      texte: 'L\'examen blanc est fini : à droite, ta copie complète, trois parties, chaque ligne choisie par toi.'
        + H.cle('Le jour J : (1) reconnaître le test avec l\'arbre ; (2) hypothèses et conditions (<code>shapiro.test</code>, attendus ≥ 5) ; '
          + '(3) le calcul à la main puis la fonction de R (<code>t.test</code>, <code>var.test</code>, <code>sigma.test</code>, <code>chisq.test</code>, <code>fisher.test</code>, <code>p.adjust</code>) ; '
          + '(4) la décision avec la p-valeur : p &lt; α, on rejette H₀ ; (5) la conclusion dans les mots de l\'énoncé, sans dire qu\'on a « démontré » H₀. '
          + 'Réseau bayésien : <code>gs</code> → <code>bn.fit</code> → <code>compile(as.grain(rb))</code> → <code>setEvidence</code> → <code>querygrain</code>.'),
      scene: (S) => S.dessine(sujet5({ actif: null })) }
  ]
});

})();
