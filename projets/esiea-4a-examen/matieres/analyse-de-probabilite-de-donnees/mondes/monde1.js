/* Monde 1 · R, la boîte à outils — niveaux m1-n1 à m1-n5.
   Version « code de la prof » (Dayan, 2026-12-08) : chaque ligne de code juste vient telle quelle des notebooks
   (mêmes noms, mêmes formules) ; seuls les pièges sont des variantes fausses de ses lignes. Aucune donnée inventée.
   Sources (non affichées) :
   - session1.ipynb : set.seed(30), valeurs_cartes, jeu <- rep(valeurs_cartes, 4), creationSabot, sabot <- sample(…),
     actuSabot, table(jeu), sum(table(jeu)), Px10, prop.table, [1:8], [7:10], sabot_t1, P_A, match (note, 11).
   - Session6 / session3 : ni <- c(18, 15, 17, 20, 14, 16), pi <- rep(1/6, 6), n <- sum(ni), effectifs_theoriques, E.
   - APD_S5a : (1.67-1.80)/.5*sqrt(25), (1.80-1.52)/.5*sqrt(25) ; set.seed(42), res <- t.test(…), if (res$p.value < alpha) ;
     compute_power et t(sapply(c(25, 50, 100, 200, 500), compute_power)).
   - APD_S6b : set.seed(31), x <- rnorm(30, mean = 10.7, sd = 2), n <- length(x), m_hat <- mean(x), sigma_hat <- sqrt(var(x)).
   - APD_S7 : exo1 (35 mesures), round(sum((exo1-50)^2),2), test_variance_mu_connue (if / else if / else, argument texte),
     candidate_n, candidate_power, which(candidate_power >= 0.95)[1].
   - APD_S8 Tests multiples : alpha <- 0.05, m <- 20, 1 - (1 - alpha)^m, m <- c(2,5,10,20,50,100), alpha/m, data.frame(…),
     p <- c(0.0008, …), p<=alpha, holm_decision, holm_sidak_decision (order, seq_len, logical, for, break).
   - APD_S8 Association : exo1, exo2, exo3 <- matrix(…, nrow=…), rownames, colnames, sum.
   - sessionChapitre3 : readRDS, str, summary, head, ncol, names, combn(noms_variables, 2), diabeteDoui / diabeteDnon,
     apply(paires, 2, function(x) rbind(x[1], x[2], setdiff(noms_variables, x)), simplify=F), do.call(cbind, trios).
   - session4 : prop.table(table(diabete[, c("I", "D")]), margin = 2).
   Absent du code de la prof, donc non enseigné : sd() (elle écrit sqrt(var(x))), seq(), x[x > 10] sur un vecteur.
   Fonctions de la prof utilisées comme boîtes noires (déjà écrites dans le prélude) : t.test (res), compute_power,
   power_variance_unknown_mean_two_sided ; leur contenu s'apprend aux mondes 2 à 5.
   Nombres vérifiés avec Rscript 4.6.1 et _r-verif.js --detail. */
(() => {
const { D, H } = JEU;

/* =====================================================================
   Aides communes
   ===================================================================== */
const C1 = '#0f766e', BLEU = '#2554c7', VERT = '#157347', ROUGE = '#b42318', ORANGE = '#b45309', ENCRE = '#1b2440', GRIS = '#55607a', PALE = '#9aa6bd';
const MONO = D.MONO;
const T = (x, y, s, o = '') => D.txt(x, y, String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), o);
const gras = (t, c = ENCRE, plus = '') => `font-size="${t}" font-weight="800" fill="${c}" ${plus}`;
const virg = (v, d = 2) => String(Math.round(v * 10 ** d) / 10 ** d).replace('.', ',');
const nb = v => v != null && Number.isFinite(v);
const fx = v => v.toFixed(2);

/* --- les préludes : le code de la prof, tel quel --- */
const PRE_EXO1 = 'exo1 <- c(\n 40.34, 52.22, 58.68, 31.23, 53.43, 54.05, 45.40, 45.63, 45.48, 42.88, 46.18, 42.01,\n 43.79, 50.52, 57.68, 49.12, 45.91, 42.71, 43.30, 69.33, 51.07, 46.07, 46.48, 53.68,\n 44.45, 38.41, 54.60, 41.81, 49.88, 42.51, 58.82, 46.20, 44.32, 45.99, 36.97\n)';
const PRE_X = 'set.seed(31)\nx <- rnorm(30, mean = 10.7, sd = 2)';
const PRE_NI = 'ni <- c(18, 15, 17, 20, 14, 16)\npi <- rep(1/6, 6)';
const L_CREA = ['creationSabot <- function(jeu, nb_jeux = 6) {', '  return(rep(jeu, nb_jeux))', '}'];
const L_ACTU = ['actuSabot <- function(sabot, idx = 1){', '    return(sabot[-idx])', '}'];
const PRE_SABOT = ['set.seed(30)', 'valeurs_cartes <- c(2:9, 10, 10, 10, 10, 11)', 'jeu <- rep(valeurs_cartes, 4)', ...L_CREA, 'sabot <- sample(creationSabot(jeu, 1))'].join('\n');
const PRE_P = 'p <- c(0.0008,0.004,0.009,0.013,0.021,0.031,0.044,0.071,0.18,0.62)\nalpha <- 0.05\nm <- length(p)';
const PRE_POWER = ['power_variance_unknown_mean_two_sided <- function(', '    n, sigma0_sq, sigma1_sq, alpha = 0.05) {', '  df <- n - 1',
  '  lower <- qchisq(alpha / 2, df = df)', '  upper <- qchisq(1 - alpha / 2, df = df)', '  ratio <- sigma0_sq / sigma1_sq', '  pchisq(ratio * lower, df = df) +',
  '    (1 - pchisq(ratio * upper, df = df))', '}', 'candidate_n <- 2:200', 'candidate_power <- vapply(', '  candidate_n,', '  power_variance_unknown_mean_two_sided,',
  '  numeric(1),', '  sigma0_sq = 4,', '  sigma1_sq = 9,', '  alpha = 0.05', ')'].join('\n');
const PRE_DIAB = 'diabete <- readRDS("./Diabete_dataset.rds")';
const PRE_RES = 'set.seed(42)\nx <- rnorm(30, mean=0.5, sd=1)\nres <- t.test(x, mu=0, alternative="two.sided")';
const L_TVMC = ['test_variance_mu_connue <- function(x, mu, sigma0_carre, alternative = "two.sided") {', '  n <- length(x)', '  Y_obs <- sum((x - mu)^2) / sigma0_carre',
  '  if (alternative == "less") {', '    p_val <- pchisq(Y_obs, df = n)', '  } else if (alternative == "greater") {', '    p_val <- pchisq(Y_obs, df = n, lower.tail = FALSE)',
  '  } else {', '    p_val <- 2 * min(pchisq(Y_obs, df = n), pchisq(Y_obs, df = n, lower.tail = FALSE))', '  }',
  '  cat("--- Test d\'une variance avec moyenne connue ---\\n")', '  cat("Statistique du Khi-deux (Y obs) :", Y_obs, "\\n")',
  '  cat("Degrés de liberté (df)          :", n, "\\n")', '  cat("p-value                         :", p_val, "\\n")',
  '  return(invisible(list(statistic = Y_obs, df = n, p.value = p_val)))', '}'];
const L_CP = ['compute_power <- function(n, p0=0.2, p1=0.3, alpha=0.05) {', '  kcrit <- NA', '  for (k in 0:n) {', '    a <- pbinom(k - 1, n, p0, lower.tail=FALSE)',
  '    if (a <= alpha) {', '      kcrit <- k', '      break', '    }', '  }', '  power <- pbinom(kcrit - 1, n, p1, lower.tail=FALSE)', '  c(n=n, seuil=kcrit/n, puissance=power)', '}'];

/* --- un vecteur : des cases, le rang écrit au-dessus --- */
function cases(vals, o = {}) {
  const { x = 60, y = 100, cw = 60, ch = 44, parLigne = 1e9, dy = 70, taille = 17 } = o;
  const on = new Set(o.on || []), vert = new Set(o.vert || []), gris = new Set(o.gris || []), rouge = new Set(o.rouge || []);
  let h = '';
  if (o.nom) h += T(x - 10, y + ch / 2 + 6, o.nom, gras(o.tailleNom || 17, ENCRE, `text-anchor="end" ${MONO}`));
  vals.forEach((v, i) => {
    const r = i + 1, px = x + (i % parLigne) * cw, py = y + Math.floor(i / parLigne) * dy;
    const bool = typeof v === 'boolean';
    const fond = on.has(r) ? '#ffe680' : vert.has(r) ? '#d1fae5' : rouge.has(r) ? '#fde2e1' : gris.has(r) ? '#eef1f6' : '#fff';
    const bord = on.has(r) ? ORANGE : vert.has(r) ? VERT : rouge.has(r) ? ROUGE : PALE;
    const coul = bool ? (v ? VERT : ROUGE) : gris.has(r) ? PALE : ENCRE;
    const tt = bool ? Math.min(taille, 13) : taille;
    const txt = bool ? (v ? 'TRUE' : 'FALSE') : (o.fmt ? o.fmt(v) : v);
    h += `<g><rect x="${px + 2}" y="${py}" width="${cw - 4}" height="${ch}" rx="8" fill="${fond}" stroke="${bord}" stroke-width="${on.has(r) ? 3 : 2}"/>`
      + T(px + cw / 2, py + ch / 2 + tt * 0.36, txt, gras(tt, coul, MONO))
      + (o.rangs === false ? '' : T(px + cw / 2, py - 6, r, `font-size="${o.tailleRang || 11}" font-weight="700" fill="${on.has(r) ? ORANGE : GRIS}"`)) + '</g>';
  });
  return `<g>${h}</g>`;
}

/* --- les 35 mesures exo1 en points sur un axe --- */
const EXO1 = [40.34, 52.22, 58.68, 31.23, 53.43, 54.05, 45.40, 45.63, 45.48, 42.88, 46.18, 42.01,
  43.79, 50.52, 57.68, 49.12, 45.91, 42.71, 43.30, 69.33, 51.07, 46.07, 46.48, 53.68,
  44.45, 38.41, 54.60, 41.81, 49.88, 42.51, 58.82, 46.20, 44.32, 45.99, 36.97];
const RX = APD.repere({ x: 60, y: 40, w: 780, h: 250, de: 28, a: 72, ymax: 1, grad: [30, 35, 40, 45, 50, 55, 60, 65, 70], titre: 'exo1 : 35 mesures' });
async function nuage(S, o = {}) {
  const piles = {};
  let h = RX.svg + `<path d="M${RX.X(50)} ${RX.base}V${RX.base - 228}" stroke="${VERT}" stroke-width="3" stroke-dasharray="7 6"/>` + T(RX.X(50), RX.base - 234, 'μ = 50', gras(15, VERT));
  const pts = EXO1.map(v => { const b = Math.round(v); piles[b] = (piles[b] || 0) + 1; return [RX.X(v), RX.base - 11 - (piles[b] - 1) * 18]; });
  const g = S.dessine(`<g>${h}<g>${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#99f6e4" stroke="${C1}" stroke-width="2.5"/>`).join('')}</g></g>`);
  if (o.anim) { const c = [...g.querySelectorAll('circle')]; c.forEach(e => e.setAttribute('opacity', 0)); for (const e of c) { await S.pause(30); e.setAttribute('opacity', 1); } }
}

/* --- matrice ou tableau : cases[i][j], noms de lignes et de colonnes --- */
function grille(cases_, o = {}) {
  const { x = 300, y = 90, cw = 100, ch = 40, lignes = [], cols = [], taille = 17, wNom = 70 } = o;
  const on = new Set(o.on || []), off = new Set(o.off || []);
  let h = '';
  cols.forEach((c, j) => { h += T(x + wNom + j * cw + cw / 2, y - 12, c, gras(o.tailleCol || 15, o.colOn === j + 1 ? ORANGE : ENCRE, MONO)); });
  cases_.forEach((row, i) => {
    const yy = y + i * ch;
    h += T(x + wNom - 12, yy + ch / 2 + 6, lignes[i] ?? '', gras(14, o.ligneOn === i + 1 ? ORANGE : GRIS, `text-anchor="end" ${MONO}`));
    row.forEach((v, j) => {
      const xx = x + wNom + j * cw, id = `${i + 1}-${j + 1}`, gr = off.has(i + 1);
      const lum = on.has(id) || o.colOn === j + 1 || o.ligneOn === i + 1;
      h += `<rect x="${xx + 2}" y="${yy + 2}" width="${cw - 4}" height="${ch - 4}" rx="7" fill="${on.has(id) ? '#ffe680' : lum ? '#fff4c2' : gr ? '#eef1f6' : '#fff'}" stroke="${lum ? ORANGE : PALE}" stroke-width="${on.has(id) ? 3 : 2}"/>`
        + T(xx + cw / 2, yy + ch / 2 + taille * .36, v, `font-size="${taille}" font-weight="700" fill="${gr ? PALE : ENCRE}" ${MONO}`);
    });
  });
  return `<g>${h}</g>`;
}

/* --- une fonction vue comme une machine --- */
function machine(x, y, w, h, nom, corps = []) {
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#e6f4f1" stroke="${C1}" stroke-width="3"/>`
    + `<path d="M${x} ${y + 34}V${y + 16}a16 16 0 0 1 16 -16H${x + w - 16}a16 16 0 0 1 16 16V${y + 34}Z" fill="${C1}"/>`
    + T(x + w / 2, y + 23, nom, gras(15, '#fff', MONO))
    + corps.map((l, i) => T(x + 16, y + 60 + i * 22, l, `font-size="14" font-weight="700" fill="${ENCRE}" ${MONO} text-anchor="start"`)).join('') + '</g>';
}
const etiq = (x, y, s, o = {}) => {
  const w = o.w || String(s).length * (o.taille || 15) * .62 + 24;
  return `<g><rect x="${x - w / 2}" y="${y - 21}" width="${w}" height="34" rx="10" fill="${o.fond || '#fff'}" stroke="${o.couleur || C1}" stroke-width="2.5"/>${T(x, y + 2, s, gras(o.taille || 15, o.couleurTexte || ENCRE, MONO))}</g>`;
};
function fscene(nom, corps, o = {}) {
  const w = o.w || 460, h = 50 + corps.length * 22, x = 450 - w / 2, y = o.y || 100;
  let s = machine(x, y, w, h, nom, corps);
  if (o.entree) s += etiq(450, y - 50, o.entree, { couleur: BLEU }) + D.fleche(450, y - 32, 450, y - 4, { couleur: BLEU, ep: 2.5 });
  if (o.sortie != null) s += D.fleche(450, y + h + 4, 450, y + h + 34, { couleur: ORANGE, ep: 3 }) + etiq(450, y + h + 58, o.sortie, { couleur: ORANGE, fond: '#fff4c2', taille: 17 });
  return `<g>${s}</g>`;
}

/* --- organigramme d'une condition --- */
function orga(test, branches, actif) {
  const x0 = 450, yT = 70, n = branches.length, pas = n === 2 ? 340 : 270;
  let h = `<g><rect x="${x0 - 210}" y="${yT - 28}" width="420" height="52" rx="26" fill="#eef4ff" stroke="${BLEU}" stroke-width="3"/>` + T(x0, yT + 5, test, gras(16, BLEU, MONO));
  branches.forEach(([lab, res], k) => {
    const bx = x0 + (k - (n - 1) / 2) * pas, on = actif === k, c = on ? ORANGE : PALE;
    h += D.fleche(x0 + (k - (n - 1) / 2) * 60, yT + 26, bx, 205, { couleur: c, ep: on ? 4 : 2.5 })
      + T((x0 + (k - (n - 1) / 2) * 60 + bx) / 2 + (k < (n - 1) / 2 ? -40 : k > (n - 1) / 2 ? 40 : 0), 150, lab, gras(14, on ? ORANGE : GRIS))
      + etiq(bx, 240, res, { couleur: on ? ORANGE : PALE, fond: on ? '#fff4c2' : '#fff', taille: 15 });
  });
  return h + '</g>';
}

/* --- barres d'une table d'effectifs ou de fréquences --- */
function barres(noms, vals, o = {}) {
  const { x = 120, base = 300, w = 660, haut = 200, max = Math.max(...vals) } = o;
  const cw = w / noms.length, on = new Set(o.on || []);
  let h = `<path d="M${x - 10} ${base}H${x + w + 10}" stroke="${GRIS}" stroke-width="2"/>`;
  noms.forEach((nm, i) => {
    const v = vals[i], hh = v / max * haut, xx = x + i * cw, lum = on.has(i + 1);
    h += `<rect x="${xx + cw * 0.15}" y="${base - hh}" width="${cw * 0.7}" height="${hh}" rx="4" fill="${lum ? ORANGE : '#7fb8ae'}"/>`
      + T(xx + cw / 2, base - hh - 8, o.fmt ? o.fmt(v) : v, gras(13, lum ? ORANGE : ENCRE))
      + T(xx + cw / 2, base + 22, nm, gras(15, ENCRE, MONO))
      + (o.rangs ? T(xx + cw / 2, base + 44, `[${i + 1}]`, `font-size="12" font-weight="700" fill="${lum ? ORANGE : GRIS}"`) : '');
  });
  if (o.titre) h += T(x + w / 2, 40, o.titre, gras(16, C1, MONO));
  return `<g>${h}</g>`;
}

/* --- console R dessinée --- */
const rcons = (S, lignes, o = {}) => S.dessine(APD.console({ x: 40, y: 20, w: 820, titre: 'Console R', taille: 14, ...o, lignes }));
/* --- la mémoire de R : des boîtes étiquetées --- */
function memoire(S, boites) {
  let h = `<rect x="140" y="60" width="620" height="260" rx="18" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="2"/>` + T(450, 92, 'la mémoire de R', gras(16, GRIS));
  boites.forEach(([nom, val], i) => {
    const x = 450 - boites.length * 110 + 20 + i * 220, y = 160, lt = nom.length * 10 + 24;
    h += `<rect x="${x}" y="${y}" width="180" height="70" rx="12" fill="#fff" stroke="${C1}" stroke-width="3"/><rect x="${x + 10}" y="${y - 14}" width="${lt}" height="26" rx="8" fill="${C1}"/>`
      + T(x + 10 + lt / 2, y + 4, nom, gras(15, '#fff', MONO)) + T(x + 90, y + 50, val ?? '?', gras(22, val == null ? PALE : ENCRE, MONO));
  });
  S.dessine(`<g>${h}</g>`);
}

/* --- panneau « Ton script » : les lignes apparaissent quand l'étape k est réussie ; k = -1 : déjà écrites --- */
const fait = (r, k) => r.i > k || (r.i === k && r.repondu);
function script(LIGNES, champs) {
  return r => {
    const lignes = LIGNES.filter(([k]) => fait(r, k)).map(([, l]) => l);
    const neuves = LIGNES.filter(([k]) => r.i === k && r.repondu).length;
    const ch = champs ? champs(r).filter(Boolean) : [];
    return H.code(lignes, neuves ? lignes.length - 1 : -1) + (ch.length ? H.env('data', 'Dans R', 'ce que valent tes objets', ch.join('')) : '');
  };
}
const neuf = (r, k) => (r.i === k && r.repondu ? 'new' : '');

/* =====================================================================
   Niveau 1 · La console et les vecteurs — calcul et priorités, sqrt, <-, c(), calcul case par case, rep, a:b,
   length, sum, mean, var, sqrt(var(x)), round, emboîter. Nouveau : vecteurs, résumés, calcul (menus au mot près).
   ===================================================================== */
const SCRIPT1 = [
  [-1, '# Déjà rangés : exo1, x, ni, pi'],
  [1, '(1.80-1.52)/.5*sqrt(25)'],
  [2, 'alpha <- 0.05'], [2, 'm <- 20'], [2, '1 - (1 - alpha)^m'],
  [3, 'note <- c(12,34,54,67,45,12)'],
  [4, 'jeu <- rep(valeurs_cartes, 4)'],
  [5, 'n <- sum(ni)'],
  [6, 'n <- length(x)'], [6, 'm_hat <- mean(x)'], [6, 'sigma_hat <- sqrt(var(x))'],
  [7, 'round(sum((exo1-50)^2),2)']
];
const panneau1 = script(SCRIPT1, r => [
  fait(r, 1) && H.champ('calcul', '2,8', neuf(r, 1)),
  fait(r, 2) && H.champ('1 - (1 - alpha)^m', '0,6415', neuf(r, 2)),
  fait(r, 3) && H.champ('note', '12 34 54 67 45 12', neuf(r, 3)),
  fait(r, 4) && H.champ('jeu', '52 cartes', neuf(r, 4)),
  fait(r, 5) && H.champ('n', '100', neuf(r, 5)),
  fait(r, 6) && H.champ('m_hat ; sigma_hat', '10,71 ; 1,83', neuf(r, 6)),
  fait(r, 7) && H.champ('vérif', '1993,24', neuf(r, 7))]);
function priorites(S, a, b, ra, rb) {
  const bloc = (x, titre, res, c) => `<g><rect x="${x}" y="90" width="380" height="180" rx="16" fill="#fff" stroke="${c}" stroke-width="3"/>`
    + T(x + 190, 140, titre, gras(19, c, MONO)) + T(x + 190, 220, res, gras(24, c, MONO)) + '</g>';
  S.dessine(bloc(50, a, ra, VERT) + bloc(470, b, rb, ROUGE) + T(450, 330, 'ordre : ( ) puis ^ puis * / puis + -', gras(16, GRIS)));
}
const NI = [18, 15, 17, 20, 14, 16];

JEU.niveau('m1-n1', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: [PRE_EXO1, PRE_X, PRE_NI].join('\n') },
  description: 'Des calculs dans la console, des valeurs rangées dans la mémoire de R, des vecteurs en cases numérotées, les résumés d\'un échantillon',
  astuce: 'Choisis le code dans les menus : il tourne pour de vrai dans R (▶ Exécuter, gratuit). Seul « Vérifier » compte. À droite, ton script se construit.',
  panneau: panneau1,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Avant tout test, il faut savoir faire calculer <b>R</b>, le logiciel de l'examen, et résumer des données. Trois jeux de données sont déjà rangés dans R :
        <ul><li><code>exo1</code> : 35 mesures d'une grandeur dont la moyenne vaut μ = 50 (les points de la scène) ;</li>
        <li><code>x</code> : 30 autres mesures ;</li>
        <li><code>ni</code> : les effectifs des 6 faces d'un dé lancé plusieurs fois.</li></ul>
        <p>Ta mission : calculer, ranger des valeurs, fabriquer des vecteurs, compter, puis résumer <code>x</code> (moyenne, écart-type) et calculer Σ (exo1<sub>i</sub> − 50)².</p>`,
      scene: (S, r) => nuage(S, { anim: r.anim }) },

    { titre: 'Calculer dans la console',
      cours: [
        { texte: '<p>R se pilote dans une <b>console</b> (console) : on écrit une instruction, R calcule et répond. Les opérations : <code>+</code>, <code>-</code>, <code>*</code> (fois), <code>/</code> (divisé par), <code>^</code> (puissance), et <code>sqrt</code> pour la <b>racine carrée</b> (square root). Les décimales s\'écrivent avec un <b>point</b> : <code>1.67</code>, et <code>.5</code> veut dire 0,5.</p>',
          faire: 'Exécute.', action: { r: '(1.67-1.80)/.5*sqrt(25)' },
          apres: '<p>R répond <code>[1] -1.3</code> : (1,67 − 1,80) / 0,5 × √25 = −0,26 × 5. Le <code>[1]</code> est le <b>rang</b> du premier nombre affiché.</p>',
          scene: (S, c) => S.dessine(etiq(450, 160, '(1.67-1.80)/.5*sqrt(25)', { taille: 20 }) + (c.fait ? D.fleche(450, 180, 450, 240, { couleur: ORANGE, ep: 3 }) + etiq(450, 270, '[1] -1.3', { couleur: ORANGE, fond: '#fff4c2', taille: 20 }) : '')) },
        { texte: '<p>R suit les <b>priorités</b> des maths : d\'abord <code>^</code>, puis <code>*</code> et <code>/</code>, enfin <code>+</code> et <code>-</code>. Les <b>parenthèses</b> passent avant tout.</p>',
          faire: 'Exécute, puis choisis l\'écriture sans parenthèses et relance.', action: { r: '___', choix: [['(1.67-1.80)/.5*sqrt(25)', '1.67-1.80/.5*sqrt(25)']] },
          apres: '<p>Sans parenthèses, R calcule d\'abord 1,80 / 0,5 × 5 = 18, puis 1,67 − 18 = −16,33. Une parenthèse oubliée est l\'erreur la plus fréquente à l\'examen.</p>',
          scene: (S) => priorites(S, '(1.67-1.80)/.5*sqrt(25)', '1.67-1.80/.5*sqrt(25)', '-1.3', '-16.33') }
      ],
      q: { p: 'Calcule (1,80 − 1,52) divisé par 0,5, fois la racine de 25.', r: {
        depart: '___/.5*sqrt(___)',
        choix: [
          ['(1.80-1.52)', ['1.80-1.52', 'Sans parenthèses, <code>/</code> passe avant <code>-</code> : R calcule 1,80 − 1,52 / 0,5 × 5 = −13,4.']],
          ['25', ['25^2', '<code>sqrt(25^2)</code> vaut 25, pas 5 : R trouve 14.'], ['5', '<code>sqrt(5)</code> vaut 2,24 : on veut √25 = 5.']]
        ],
        indices: ['La différence d\'abord, entre parenthèses ; puis la racine du bon nombre.', '(1.80-1.52) et sqrt(25).'],
        ex: '(1,80 − 1,52) / 0,5 × 5 = 0,56 × 5 = 2,8.' } },
      scene: (S, r) => S.dessine(etiq(450, 160, '(1.80-1.52)/.5*sqrt(25)', { taille: 20 }) + (r.repondu ? D.fleche(450, 180, 450, 240, { couleur: ORANGE, ep: 3 }) + etiq(450, 270, '[1] 2.8', { couleur: ORANGE, fond: '#fff4c2', taille: 20 }) : '')) },

    { titre: 'Ranger une valeur : <-',
      cours: [
        { texte: '<p>Pour réutiliser une valeur, on la <b>range</b> sous un nom : c\'est l\'<b>affectation</b> (assignment). La flèche <code>&lt;-</code> s\'écrit avec « &lt; » puis « - ». R n\'affiche rien : il a seulement rangé. Écrire ensuite le <b>nom seul</b> affiche ce qui est rangé. R distingue majuscules et minuscules : <code>alpha</code> et <code>Alpha</code> sont deux noms différents.</p>',
          faire: 'Exécute.', action: { r: 'alpha <- 0.05\nalpha\nm <- 20\nm' },
          apres: '<p>Les lignes avec <code>&lt;-</code> n\'affichent rien ; <code>alpha</code> affiche <code>[1] 0.05</code>, <code>m</code> affiche <code>[1] 20</code>.</p>',
          scene: (S, c) => memoire(S, [['alpha', c.fait ? '0.05' : null], ['m', c.fait ? '20' : null]]) }
      ],
      q: { p: 'Range 0,05 dans <code>alpha</code>, 20 dans <code>m</code>, puis calcule 1 − (1 − α)<sup>m</sup>.', r: {
        depart: 'alpha ___ 0.05\nm <- 20\n1 - ___^m',
        choix: [
          ['<-', ['->', 'La flèche va de la valeur vers le nom : <code>alpha -&gt; 0.05</code> voudrait ranger alpha dans 0.05, R refuse.'], ['==', '<code>==</code> compare, il ne range pas : alpha n\'existe pas encore (object \'alpha\' not found).']],
          ['(1 - alpha)', ['1 - alpha', 'Sans parenthèses, <code>^</code> passe avant <code>-</code> : R calcule 1 − 1 − 0,05<sup>20</sup>, presque 0.']]
        ],
        indices: ['Le nom à gauche, la flèche, la valeur ; puis ce qui est élevé à la puissance m, entre parenthèses.', 'alpha <- 0.05, puis (1 - alpha)^m.'],
        ex: '1 − (1 − 0,05)<sup>20</sup> = 0,6415. (Ce nombre reviendra au monde 8 : avec 20 tests au risque 5 %, on a 64 % de chances d\'au moins une fausse alerte.)' } },
      scene: (S, r) => memoire(S, [['alpha', r.repondu ? '0.05' : null], ['m', r.repondu ? '20' : null]]) },

    { titre: 'Le vecteur : c()',
      cours: [
        { texte: '<p>Un <b>vecteur</b> (vector) est une suite ordonnée de valeurs. <code>c(…)</code> le fabrique en collant ses arguments, séparés par des virgules (c pour <i>combine</i>). Ici, le nombre de fois où chaque face d\'un dé est sortie :</p>',
          faire: 'Exécute.', action: { r: 'ni <- c(18, 15, 17, 20, 14, 16)\nni' },
          apres: '<p>Chaque valeur a un <b>rang</b> : 1, 2, 3… La face 1 est sortie 18 fois, la face 4 vingt fois.</p>',
          scene: (S, c) => S.dessine(cases(c.fait ? NI : Array(6).fill('?'), { x: 210, y: 150, cw: 80, ch: 54, taille: 20, nom: 'ni', gris: c.fait ? [] : [1, 2, 3, 4, 5, 6] })) },
        { texte: '<p>Un calcul avec un vecteur se fait <b>case par case</b>, sans boucle : <code>alpha/m</code> divise 0,05 par chacune des 6 valeurs de m.</p>',
          faire: 'Exécute.', action: { r: 'alpha <- 0.05\nm <- c(2,5,10,20,50,100)\nalpha/m' },
          apres: '<p>Six résultats d\'un coup : 0,025 0,01 0,005 0,0025 0,001 0,0005.</p>',
          scene(S, c) {
            const o = { x: 210, cw: 80, ch: 50, taille: 17 };
            S.dessine(cases([2, 5, 10, 20, 50, 100], { ...o, y: 90, nom: 'm' }));
            if (c.fait) S.dessine([0, 1, 2, 3, 4, 5].map(i => D.fleche(250 + i * 80, 146, 250 + i * 80, 196, { couleur: PALE, ep: 2.5 })).join('')
              + cases([0.025, 0.01, 0.005, 0.0025, 0.001, 0.0005], { ...o, y: 210, rangs: false, nom: 'alpha/m', fmt: v => String(v), taille: 14 }));
          } }
      ],
      q: { p: 'Range dans <code>note</code> les six notes 12, 34, 54, 67, 45 et 12.', r: {
        depart: 'note ___ ___\nnote',
        choix: [
          ['<-', ['==', '<code>==</code> compare au lieu de ranger : note n\'existe pas (object \'note\' not found).']],
          ['c(12,34,54,67,45,12)', ['c(12 34 54 67 45 12)', 'Sans virgules entre les valeurs, R ne comprend pas : erreur de syntaxe (unexpected numeric constant).'], ['(12,34,54,67,45,12)', 'Sans <code>c</code> devant, des parenthèses ne fabriquent pas un vecteur : erreur de syntaxe.']]
        ],
        indices: ['Un vecteur se fabrique avec c( ), les valeurs séparées par des virgules.', 'note <- c(12,34,54,67,45,12).'],
        valeurs: ['length(note)'],
        ex: '<code>note</code> contient 6 valeurs : <code>[1] 12 34 54 67 45 12</code>.' } },
      scene: (S, r) => S.dessine(cases(r.repondu ? [12, 34, 54, 67, 45, 12] : Array(6).fill('?'), { x: 210, y: 150, cw: 80, ch: 54, taille: 20, nom: 'note', gris: r.repondu ? [] : [1, 2, 3, 4, 5, 6] })) },

    { titre: 'Des suites : a:b, rep',
      cours: [
        { texte: '<p>Deux façons de fabriquer une suite sans tout écrire : <code>a:b</code> donne les entiers de a à b ; <code>rep(v, k)</code> répète v, k fois. Les probabilités d\'un dé équilibré, une suite de 1 à 100, et les valeurs des 13 cartes d\'une couleur (2 à 9, puis 10 pour le 10, le valet, la dame, le roi, et 11 pour l\'as) :</p>',
          faire: 'Exécute.', action: { r: 'pi <- rep(1/6, 6)\npi\nm_grid <- 1:100\nvaleurs_cartes <- c(2:9, 10, 10, 10, 10, 11)\nvaleurs_cartes' },
          apres: '<p><code>rep(1/6, 6)</code> donne six fois 0,1666667. <code>1:100</code> range les entiers de 1 à 100. <code>2:9</code> s\'insère dans <code>c(…)</code> : 13 valeurs.</p>',
          scene: (S, c) => S.dessine(c.fait ? cases([2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 10, 10, 11], { x: 80, y: 150, cw: 58, ch: 50, taille: 17, nom: '' }) + T(450, 260, 'valeurs_cartes : 13 cartes d\'une couleur', gras(17, C1)) : T(450, 200, 'Exécute pour voir les suites.', gras(17, GRIS))) }
      ],
      q: { p: 'Un jeu de 52 cartes, c\'est 4 couleurs : range dans <code>jeu</code> les valeurs des 13 cartes répétées 4 fois.', r: {
        depart: 'valeurs_cartes <- c(2:9, 10, 10, 10, 10, 11)\njeu <- ___(valeurs_cartes, ___)\njeu',
        choix: [
          ['rep', ['c', '<code>c</code> colle tel quel : les 13 valeurs puis le nombre 4, soit 14 valeurs.'], ['sum', '<code>sum</code> additionne tout : 99.']],
          ['4', ['13', '13 fois les 13 valeurs : 169 cartes.'], ['52', '52 fois les 13 valeurs : 676 cartes.']]
        ],
        indices: ['La fonction qui répète ; puis le nombre de couleurs.', 'rep(valeurs_cartes, 4).'],
        valeurs: ['length(jeu)'],
        ex: '<code>jeu</code> contient 52 valeurs : les 13 cartes, quatre fois de suite.' } },
      scene: (S, r) => S.dessine(r.repondu ? cases([].concat(...Array(4).fill([2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 10, 10, 11])), { x: 72, y: 74, cw: 58, ch: 36, parLigne: 13, dy: 56, taille: 15, rangs: false }) + T(450, 330, 'jeu : 52 cartes', gras(17, C1, MONO)) : T(450, 200, 'jeu ?', gras(20, GRIS, MONO))) },

    { titre: 'Compter, additionner : length, sum',
      cours: [
        { texte: '<p>Pour résumer un vecteur, R a des <b>fonctions</b> (functions). On les appelle par leur nom, suivi de parenthèses qui contiennent l\'<b>argument</b> : ici, le vecteur. <code>length(v)</code> donne le nombre de valeurs, <code>sum(v)</code> leur somme.</p>',
          faire: 'Exécute.', action: { r: 'length(ni)\nsum(ni)' },
          apres: '<p><code>ni</code> a 6 valeurs (les 6 faces) et leur somme vaut 100.</p>',
          scene: (S, c) => S.dessine(cases(NI, { x: 210, y: 130, cw: 80, ch: 54, taille: 20, nom: 'ni', on: c.fait ? [1, 2, 3, 4, 5, 6] : [] }) + (c.fait ? T(450, 260, 'length(ni) = 6 · sum(ni) = 100', gras(17, ORANGE, MONO)) : '')) }
      ],
      q: { p: 'Range dans <code>n</code> le <b>nombre total de lancers</b> du dé.', r: {
        depart: 'n <- ___(ni)\nn',
        choix: [
          ['sum', ['length', '<code>length</code> donne 6, le nombre de faces, pas le nombre de lancers.'], ['max', '<code>max</code> donne le plus grand effectif, 20.']]
        ],
        indices: ['Chaque lancer est compté dans une des 6 cases : il faut les additionner.', 'sum(ni).'],
        valeurs: ['n'],
        ex: '<code>n</code> vaut 100 : le dé a été lancé 100 fois.' } },
      scene: (S, r) => S.dessine(cases(NI, { x: 210, y: 130, cw: 80, ch: 54, taille: 20, nom: 'ni', on: r.repondu ? [1, 2, 3, 4, 5, 6] : [] }) + (r.repondu ? T(450, 260, 'n = 18 + 15 + 17 + 20 + 14 + 16 = 100', gras(17, ORANGE, MONO)) : '')) },

    { titre: 'Moyenne, variance, écart-type',
      cours: [
        { texte: '<p>La <b>moyenne</b> (mean) : la somme des valeurs divisée par leur nombre.</p>' + APD.f(`m = ${APD.frac('Σ x<sub>i</sub>', 'n')}`),
          faire: 'Exécute.', action: { r: 'mean(x)' },
          apres: '<p>Les 30 mesures de <code>x</code> ont pour moyenne 10,70986.</p>',
          scene: (S, c) => S.dessine(etiq(450, 180, c.fait ? 'mean(x) = 10.70986' : 'mean(x) = ?', { taille: 20, couleur: BLEU })) },
        { texte: '<p>La <b>variance</b> (variance) mesure la dispersion autour de la moyenne : la somme des carrés des écarts à la moyenne, divisée par <b>n − 1</b>.</p>'
            + APD.f(`s² = ${APD.frac('Σ (x<sub>i</sub> − m)²', 'n − 1')}`)
            + '<p>L\'<b>écart-type</b> (standard deviation) est sa racine carrée. En R : <code>var(x)</code>, et l\'écart-type s\'écrit <code>sqrt(var(x))</code>.</p>',
          faire: 'Exécute.', action: { r: 'var(x)\nsqrt(var(x))' },
          apres: '<p>Variance 3,334692 ; écart-type √3,334692 = 1,826114.</p>',
          scene: (S, c) => S.dessine(etiq(450, 140, c.fait ? 'var(x) = 3.334692' : 'var(x) = ?', { taille: 20, couleur: BLEU }) + etiq(450, 230, c.fait ? 'sqrt(var(x)) = 1.826114' : 'sqrt(var(x)) = ?', { taille: 20, couleur: BLEU })) }
      ],
      q: { p: 'Résume <code>x</code> : sa taille <code>n</code>, sa moyenne <code>m_hat</code> et son écart-type <code>sigma_hat</code>.', r: {
        depart: 'n <- length(x)\nm_hat <- ___(x)\nsigma_hat <- ___(var(x))\nm_hat\nsigma_hat',
        choix: [
          ['mean', ['sum', '<code>sum</code> donne la somme, 321,30, pas la moyenne.'], ['max', '<code>max</code> donne la plus grande mesure, 15,38.']],
          ['sqrt', ['abs', '<code>abs</code> retire le signe : la variance reste 3,33. L\'écart-type est sa racine.'], ['round', '<code>round</code> arrondit la variance : 3. Il faut la racine.']]
        ],
        indices: ['Moyenne se dit mean ; l\'écart-type est la racine carrée de la variance.', 'mean(x), puis sqrt(var(x)).'],
        valeurs: ['m_hat', 'sigma_hat'],
        ex: '<code>m_hat</code> = 10,70986 et <code>sigma_hat</code> = 1,826114. Le chapeau (hat) dit qu\'on <b>estime</b> la vraie moyenne et le vrai écart-type à partir de l\'échantillon.' } },
      scene: (S, r) => S.dessine(etiq(450, 140, r.repondu ? 'm_hat = 10.70986' : 'm_hat = ?', { taille: 20, couleur: BLEU }) + etiq(450, 230, r.repondu ? 'sigma_hat = 1.826114' : 'sigma_hat = ?', { taille: 20, couleur: BLEU })) },

    { titre: 'Emboîter et arrondir : round',
      cours: [
        { texte: '<p>On peut <b>emboîter</b> les calculs : R calcule de l\'intérieur vers l\'extérieur. Avec le dé : n lancers, les effectifs attendus n × 1/6, puis la somme des écarts au carré divisés par l\'attendu.</p>',
          faire: 'Exécute.', action: { r: 'n <- sum(ni)\neffectifs_theoriques <- n * pi\nE <- sum((ni - effectifs_theoriques)^2 / effectifs_theoriques)\nE' },
          apres: '<p>De l\'intérieur : les 6 écarts <code>ni - effectifs_theoriques</code>, leurs carrés, divisés par 16,67, puis leur somme : E = 1,4.</p>',
          scene: (S, c) => S.dessine(cases(NI, { x: 210, y: 90, cw: 80, ch: 50, taille: 18, nom: 'ni' }) + cases(Array(6).fill('16.67'), { x: 210, y: 190, cw: 80, ch: 50, taille: 15, nom: 'attendus', rangs: false }) + (c.fait ? T(450, 310, 'E = 1.4', gras(20, ORANGE, MONO)) : '')) },
        { texte: '<p><code>round(v, 2)</code> arrondit v à 2 décimales.</p>',
          faire: 'Exécute.', action: { r: 'sum((exo1-50)^2)' },
          apres: '<p>La somme des carrés des écarts des 35 mesures à 50 vaut 1993,243.</p>',
          scene: (S, c) => nuage(S, {}) }
      ],
      q: { p: 'Écris la vérification : Σ (exo1<sub>i</sub> − 50)², arrondie à 2 décimales.', r: {
        depart: 'round(___,___)',
        choix: [
          ['sum((exo1-50)^2)', ['sum(exo1-50)^2', 'Le carré est pris après la somme : R calcule (Σ (xᵢ − 50))² et trouve 7894,32.'], ['sum(exo1-50^2)', '<code>^</code> passe avant <code>-</code> : R retire 2500 à chaque mesure et trouve −85838,85.']],
          ['2', ['0', '<code>round(…, 0)</code> arrondit à l\'unité : 1993.'], ['1', 'Une seule décimale : 1993,2.']]
        ],
        indices: ['De l\'intérieur : les écarts, leurs carrés, puis la somme.', 'round(sum((exo1-50)^2),2).'],
        ex: '1993,24 : la valeur attendue. On n\'arrondit qu\'à la fin, pour l\'affichage.' } },
      scene: (S, r) => S.dessine(etiq(450, 180, r.repondu ? 'round(sum((exo1-50)^2),2) = 1993.24' : 'round(…, 2) = ?', { taille: 18 })) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais calculer, ranger et résumer des données dans R : c\'est le début de tous les scripts de test.'
        + H.cle('<code>nom &lt;- valeur</code> range (rien ne s\'affiche), le nom seul affiche ; décimales avec un point ; les parenthèses avant <code>^</code>, <code>*</code> <code>/</code>, <code>+</code> <code>-</code> ; <code>sqrt</code> la racine. '
          + '<code>c(…)</code> fabrique un vecteur, <code>a:b</code> et <code>rep(v, k)</code> des suites ; un calcul sur un vecteur se fait case par case. '
          + 'Résumer : <code>n &lt;- length(x)</code>, <code>m_hat &lt;- mean(x)</code>, <code>var(x)</code> (÷ n − 1), <code>sigma_hat &lt;- sqrt(var(x))</code>, <code>sum</code> ; <code>round(sum((exo1-50)^2),2)</code> se lit de l\'intérieur.'),
      scene: (S) => rcons(S, ['> n <- length(x)', '> m_hat <- mean(x)', '> sigma_hat <- sqrt(var(x))', '> m_hat', '[1] 10.70986', '> sigma_hat', '[1] 1.826114', '> round(sum((exo1-50)^2),2)', '[1] 1993.24'], { x: 140, y: 50, w: 620, taille: 16 }) }
  ]
});

/* =====================================================================
   Niveau 2 · Choisir dans un vecteur — table, prop.table, [i], [a:b], match et rang négatif, comparaisons, which(…)[1].
   Nouveau : indices, tables. Rappel : vecteurs.
   ===================================================================== */
const NOMS_EFF = ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11'], EFF = [4, 4, 4, 4, 4, 4, 4, 4, 16, 4];
const SABOT = [10, 10, 8, 11, 10, 11, 9, 4, 5, 4, 7, 11, 2, 5, 10, 10, 8, 6, 10, 2, 4, 10, 10, 6, 10, 10, 8, 8, 3, 7, 7, 5, 2, 5, 3, 3, 7, 3, 6, 2, 10, 10, 6, 9, 9, 10, 11, 10, 10, 9, 4, 10];   // sabot après set.seed(30)
const PV = [0.0008, 0.004, 0.009, 0.013, 0.021, 0.031, 0.044, 0.071, 0.18, 0.62];
const barresEff = (o = {}) => barres(NOMS_EFF, o.vals || EFF, { x: 130, base: 300, w: 640, haut: 190, ...o });
const sabot52 = (o = {}) => cases(SABOT, { x: 72, y: 74, cw: 58, ch: 36, parLigne: 13, dy: 56, taille: 15, ...o });
const SCRIPT2 = [
  [-1, '# Déjà rangés : jeu, sabot (le jeu mélangé), p, alpha, m'],
  [1, 'table(sabot)'], [2, 'prop.table(table(sabot))'],
  [3, 'sabot_t1 <- sabot'], [3, 'P_A <- prop.table(table(sabot_t1))[9]'],
  [4, 'sum(prop.table(table(jeu))[7:10])'],
  [5, 'sabot_t1[-match(11, sabot_t1)]'],
  [6, 'p<=1-(1-alpha)^(1/m)'],
  [7, 'n_required <- candidate_n[which(candidate_power >= 0.95)[1]]']
];
const panneau2 = script(SCRIPT2, r => [
  fait(r, 1) && H.champ('table(sabot)', '4 par valeur, 16 pour 10', neuf(r, 1)),
  fait(r, 3) && H.champ('P_A', '0,3077', neuf(r, 3)),
  fait(r, 4) && H.champ('P(X ≥ 8)', '0,5385', neuf(r, 4)),
  fait(r, 5) && H.champ('sans le 1er as', '51 cartes', neuf(r, 5)),
  fait(r, 6) && H.champ('rejets Šidák', 'TRUE TRUE puis FALSE', neuf(r, 6)),
  fait(r, 7) && H.champ('n_required', '41', neuf(r, 7))]);

JEU.niveau('m1-n2', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: [PRE_SABOT, PRE_P, PRE_POWER].join('\n') },
  description: 'Un sabot de 52 cartes mélangées en cases numérotées, sa table des effectifs en barres, des p-valeurs comparées à un seuil',
  astuce: 'Les crochets choisissent des cases par leur rang. Exécute pour voir quelles cases s\'allument.',
  panneau: panneau2,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Un jeu de 52 cartes (valeurs 2 à 11) est rangé dans <code>jeu</code> ; mélangé, il forme le <code>sabot</code> du Black Jack (la scène). Dix p-valeurs de tests sont rangées dans <code>p</code>.
        <p>Ta mission, dans R :</p>
        <ul><li>compter les cartes de chaque valeur, puis leurs proportions ;</li>
        <li>lire une case, plusieurs cases, retirer une carte ;</li>
        <li>comparer les p-valeurs à un seuil ;</li>
        <li>trouver le premier rang où une condition est vraie.</li></ul>`,
      async scene(S, r) { const g = S.dessine(sabot52() + T(450, 330, 'sabot : 52 cartes mélangées, rangs 1 à 52', gras(16, C1))); if (r.anim) await S.apparait(g, 500); } },

    { titre: 'Compter les valeurs : table',
      cours: [
        { texte: '<p><code>table(v)</code> compte combien de fois chaque valeur apparaît : c\'est la <b>table des effectifs</b> (frequency table). En haut les valeurs, en dessous leurs effectifs. <code>sum(table(jeu))</code> redonne le nombre total de cartes.</p>',
          faire: 'Exécute.', action: { r: 'table(jeu)\nsum(table(jeu))' },
          apres: '<p>4 cartes pour chaque valeur, sauf 10 : 16 cartes (le 10, le valet, la dame, le roi, dans les 4 couleurs). Au total, 52.</p>',
          scene: (S, c) => S.dessine(c.fait ? barresEff({ titre: 'table(jeu)', on: [9] }) : T(450, 200, 'jeu : 52 cartes', gras(18, GRIS, MONO))) }
      ],
      q: { p: 'Compte les cartes du <b>sabot</b> par valeur.', r: {
        depart: '___(sabot)',
        choix: [
          ['table', ['sum', '<code>sum</code> additionne les valeurs des cartes : 380.'], ['length', '<code>length</code> donne 52, le nombre de cartes.']]
        ],
        indices: ['La fonction qui compte chaque valeur.', 'table(sabot).'],
        valeurs: ['length(table(sabot))'],
        ex: 'Mélanger ne change pas les effectifs : 4 par valeur, 16 pour 10.' } },
      scene: (S, r) => S.dessine(r.repondu ? barresEff({ titre: 'table(sabot)', on: [9] }) : sabot52()) },

    { titre: 'Des proportions : prop.table',
      cours: [
        { texte: '<p>Diviser la table par le total donne les <b>proportions</b> : la probabilité de tirer chaque valeur.</p>',
          faire: 'Exécute.', action: { r: 'table(jeu) / sum(table(jeu))' },
          apres: '<p>Chaque valeur : 4 / 52 = 0,0769 ; le 10 : 16 / 52 = 0,3077.</p>',
          scene: (S, c) => S.dessine(c.fait ? barresEff({ vals: EFF.map(v => v / 52), fmt: v => virg(v, 3), titre: 'table(jeu) / sum(table(jeu))', on: [9] }) : barresEff({ titre: 'table(jeu)' })) },
        { texte: '<p><code>prop.table</code> le fait directement. La somme des proportions vaut 1.</p>',
          faire: 'Exécute.', action: { r: 'prop.table(table(jeu))\nsum(prop.table(table(jeu)))' },
          apres: '<p>Mêmes proportions, et leur somme vaut 1.</p>',
          scene: (S) => S.dessine(barresEff({ vals: EFF.map(v => v / 52), fmt: v => virg(v, 3), titre: 'prop.table(table(jeu))', on: [9] })) }
      ],
      q: { p: 'Calcule les proportions de chaque valeur dans le <b>sabot</b>.', r: {
        depart: '___(___(sabot))',
        choix: [
          ['prop.table', ['sum', '<code>sum</code> additionne les effectifs : 52.'], ['table', '<code>table(table(sabot))</code> compte les effectifs eux-mêmes : 9 fois l\'effectif 4, une fois 16.']],
          ['table', ['sum', '<code>sum(sabot)</code> vaut 380, un seul nombre : sa proportion du total vaut 1.'], ['length', '<code>length(sabot)</code> vaut 52, un seul nombre : sa proportion vaut 1.']]
        ],
        indices: ['D\'abord les effectifs, puis on les divise par le total.', 'prop.table(table(sabot)).'],
        valeurs: ['prop.table(table(sabot))[9]'],
        ex: 'Mêmes proportions que pour le jeu : 0,0769 par valeur, 0,3077 pour le 10.' } },
      scene: (S, r) => S.dessine(barresEff({ vals: r.repondu ? EFF.map(v => v / 52) : EFF, fmt: r.repondu ? v => virg(v, 3) : null, titre: r.repondu ? 'prop.table(table(sabot))' : 'table(sabot)', on: [9] })) },

    { titre: 'Une case par son rang : [i]',
      cours: [
        { texte: '<p>Les <b>crochets</b> choisissent une case par son <b>rang</b> (index), qui commence à 1 : <code>table(jeu)[9]</code> est la 9e case. Attention : les valeurs vont de 2 à 11, donc la 9e case est celle de la valeur <b>10</b>.</p>',
          faire: 'Exécute.', action: { r: 'table(jeu)[9]\nPx10 = table(jeu)[9] / sum(table(jeu))\nPx10' },
          apres: '<p>16 cartes valent 10 ; la probabilité de tirer un 10 vaut 16 / 52 = 0,3077. (<code>Px10 = …</code> range comme <code>&lt;-</code>.)</p>',
          scene: (S, c) => S.dessine(barresEff({ rangs: true, on: c.fait ? [9] : [] }) + T(450, 40, c.fait ? 'table(jeu)[9] : 16' : 'table(jeu)', gras(16, c.fait ? ORANGE : C1, MONO))) }
      ],
      q: { p: 'On garde le sabot sous le nom <code>sabot_t1</code>. Range dans <code>P_A</code> la probabilité que la 1re carte tirée soit un <b>10</b>.', r: {
        depart: 'sabot_t1 <- sabot\nP_A <- prop.table(table(sabot_t1))[___]\nP_A',
        choix: [
          ['9', ['10', 'La 10e case est celle de la valeur 11 (les as) : 0,0769.'], ['"9"', 'Entre guillemets, c\'est la case <b>nommée</b> 9, celle de la valeur 9 : 0,0769.']]
        ],
        indices: ['Les valeurs commencent à 2 : quel est le rang de la valeur 10 ?', 'La 9e case : [9].'],
        valeurs: ['P_A'],
        ex: '<code>P_A</code> vaut 0,3077 : 16 cartes sur 52 valent 10.' } },
      scene: (S, r) => S.dessine(barresEff({ rangs: true, vals: EFF.map(v => v / 52), fmt: v => virg(v, 3), on: r.repondu ? [9] : [] })) },

    { titre: 'Plusieurs cases : [a:b]',
      cours: [
        { texte: '<p>Entre les crochets, on peut mettre <b>plusieurs rangs</b> : <code>[1:8]</code> garde les cases 1 à 8, c\'est-à-dire les valeurs 2 à 9. Leur somme est la probabilité de tirer une carte de 2 à 9.</p>',
          faire: 'Exécute.', action: { r: 'sum(prop.table(table(jeu))[1:8])' },
          apres: '<p>8 × 4/52 = 0,6154.</p>',
          scene: (S, c) => S.dessine(barresEff({ rangs: true, vals: EFF.map(v => v / 52), fmt: v => virg(v, 3), on: c.fait ? [1, 2, 3, 4, 5, 6, 7, 8] : [] })) }
      ],
      q: { p: 'Calcule la probabilité de tirer une carte de valeur <b>8 ou plus</b> (8, 9, 10 ou 11).', r: {
        depart: 'sum(prop.table(table(jeu))[___])',
        choix: [
          ['7:10', ['7', 'Seulement la 7e case (la valeur 8) : 0,0769.'], ['c(7, 10)', 'Les cases 7 et 10 seulement (valeurs 8 et 11) : 0,1538.'], ['-7', 'Un rang négatif <b>retire</b> la case : tout sauf la valeur 8, 0,9231.']]
        ],
        indices: ['La valeur 8 est à la 7e case, la valeur 11 à la 10e.', '[7:10].'],
        ex: '4/52 + 4/52 + 16/52 + 4/52 = 28/52 = 0,5385.' } },
      scene: (S, r) => S.dessine(barresEff({ rangs: true, vals: EFF.map(v => v / 52), fmt: v => virg(v, 3), on: r.repondu ? [7, 8, 9, 10] : [] })) },

    { titre: 'Retirer une carte : match et rang négatif',
      cours: [
        { texte: '<p><code>match(valeur, v)</code> donne le rang de la <b>première</b> case de v égale à cette valeur.</p>',
          faire: 'Exécute.', action: { r: 'note <- c(12,34,54,67,45,12)\nidx <- match(12,note)\nidx' },
          apres: '<p>12 est aux rangs 1 et 6 : <code>match</code> renvoie le premier, 1.</p>',
          scene: (S, c) => S.dessine(cases([12, 34, 54, 67, 45, 12], { x: 210, y: 150, cw: 80, ch: 54, taille: 20, nom: 'note', on: c.fait ? [1] : [] })) },
        { texte: '<p>Un rang <b>négatif</b> retire la case : <code>v[-4]</code> donne tout sauf la 4e. Où est le premier as (11) du sabot ?</p>',
          faire: 'Exécute.', action: { r: 'sabot_t1 <- sabot\nmatch(11, sabot_t1)' },
          apres: '<p>Le premier as est à la 4e place du sabot.</p>',
          scene: (S, c) => S.dessine(sabot52({ on: c.fait ? [4] : [] })) }
      ],
      q: { p: 'Écris le sabot <b>sans son premier as</b>.', r: {
        depart: 'sabot_t1 <- sabot\nsabot_t1[___]',
        choix: [
          ['-match(11, sabot_t1)', ['match(11, sabot_t1)', 'Sans le signe moins, on <b>garde</b> seulement cette carte : 11.'], ['-11', 'On retirerait la 11e carte (un 7), pas le premier as.']]
        ],
        indices: ['Le rang du premier as, avec un signe moins pour le retirer.', '[-match(11, sabot_t1)].'],
        valeurs: ['length(sabot_t1[-match(11, sabot_t1)])'],
        ex: 'Il reste 51 cartes : la 4e (le premier as) a disparu.' } },
      scene: (S, r) => S.dessine(sabot52({ gris: r.repondu ? [4] : [], on: r.repondu ? [] : [4] }) + (r.repondu ? T(450, 330, 'sabot_t1[-4] : 51 cartes', gras(16, ORANGE, MONO)) : '')) },

    { titre: 'Comparer : TRUE ou FALSE',
      cours: [
        { texte: '<p>Une <b>comparaison</b> (comparison) répond TRUE ou FALSE, <b>case par case</b> : <code>&lt;</code>, <code>&gt;</code>, <code>&lt;=</code> (plus petit ou égal), <code>&gt;=</code>, <code>==</code> (égal), <code>!=</code> (différent). Les 10 p-valeurs comparées au seuil α = 0,05 :</p>',
          faire: 'Exécute.', action: { r: 'p<=alpha' },
          apres: '<p>Les 7 premières p-valeurs sont sous 0,05 : TRUE ; les 3 dernières : FALSE.</p>',
          scene: (S, c) => S.dessine(cases(PV, { x: 110, y: 100, cw: 70, ch: 46, taille: 13, nom: 'p', fmt: v => String(v) }) + (c.fait ? cases(PV.map(v => v <= 0.05), { x: 110, y: 200, cw: 70, ch: 46, rangs: false, nom: 'p<=alpha' }) : '')) },
        { texte: '<p>Le seuil peut être un calcul : avec m = 10 tests, la correction de Bonferroni compare chaque p-valeur à α / m.</p>',
          faire: 'Exécute.', action: { r: 'p<=alpha/m' },
          apres: '<p>Seuil 0,005 : seules les deux premières p-valeurs restent TRUE.</p>',
          scene: (S, c) => S.dessine(cases(PV, { x: 110, y: 100, cw: 70, ch: 46, taille: 13, nom: 'p', fmt: v => String(v) }) + (c.fait ? cases(PV.map(v => v <= 0.005), { x: 110, y: 200, cw: 70, ch: 46, rangs: false, nom: 'p<=alpha/m' }) : '')) }
      ],
      q: { p: 'Compare chaque p-valeur au seuil de Dunn-Šidák, 1 − (1 − α)<sup>1/m</sup>.', r: {
        depart: 'p ___ 1-(1-alpha)^___',
        choix: [
          ['<=', ['>=', 'C\'est l\'inverse : FALSE pour les 2 premières, TRUE pour les autres.'], ['=', '<code>=</code> range au lieu de comparer : p serait écrasé par le seuil, et R n\'affiche rien.']],
          ['(1/m)', ['1/m', 'Sans parenthèses, <code>^</code> passe avant <code>/</code> : le seuil devient 0,905 et tout est TRUE.']]
        ],
        indices: ['« Plus petit ou égal » ; l\'exposant 1/m entre parenthèses.', 'p<=1-(1-alpha)^(1/m).'],
        valeurs: ['sum(p<=1-(1-alpha)^(1/m))'],
        ex: 'Seuil 0,00512 : TRUE TRUE puis 8 FALSE, comme Bonferroni ici.' } },
      scene: (S, r) => S.dessine(cases(PV, { x: 110, y: 100, cw: 70, ch: 46, taille: 13, nom: 'p', fmt: v => String(v) }) + (r.repondu ? cases(PV.map(v => v <= 0.005116197), { x: 110, y: 200, cw: 70, ch: 46, rangs: false, nom: 'Šidák' }) : '')) },

    { titre: 'Le premier rang vrai : which(…)[1]',
      cours: [
        { texte: '<p><code>candidate_power</code> contient la puissance d\'un test (un nombre entre 0 et 1, qui grandit avec n) pour chaque taille d\'échantillon de <code>candidate_n</code> = 2, 3, …, 200 ; elle a été calculée pour toi. <code>which(condition)</code> donne les <b>rangs</b> où la condition vaut TRUE ; <code>[1]</code> garde le premier.</p>',
          faire: 'Exécute.', action: { r: 'which(candidate_power >= 0.95)\nwhich(candidate_power >= 0.95)[1]' },
          apres: '<p>La puissance atteint 0,95 à partir du rang 40, et le reste ensuite.</p>',
          scene: (S, c) => S.dessine(cases(['0.15', '0.21', '0.25', '…', '0.94', '0.952', '…'], { x: 200, y: 150, cw: 80, ch: 50, taille: 15, nom: 'candidate_power', on: c.fait ? [6] : [] }) + T(560, 140, c.fait ? 'rang 40' : '', gras(14, ORANGE))) }
      ],
      q: { p: 'Range dans <code>n_required</code> la plus petite taille d\'échantillon dont la puissance atteint 0,95.', r: {
        depart: 'n_required <- candidate_n[___(candidate_power >= 0.95)[1]]\nn_required',
        choix: [
          ['which', ['sum', '<code>sum</code> compte les TRUE (160) : candidate_n[160] vaut 161.'], ['max', 'Le max de TRUE / FALSE vaut 1 (TRUE) : candidate_n[1] vaut 2.']]
        ],
        indices: ['La fonction qui donne les rangs des TRUE.', 'which(…)[1].'],
        valeurs: ['n_required'],
        ex: 'Rang 40 dans candidate_n = 2, 3, … : n = 41 (puissance 0,952).' } },
      scene: (S, r) => S.dessine(etiq(450, 180, r.repondu ? 'n_required = 41' : 'n_required = ?', { taille: 22, couleur: ORANGE })) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais compter, lire des cases et comparer : c\'est ce qui sert à lire des données et des p-valeurs.'
        + H.cle('<code>table(v)</code> les effectifs, <code>prop.table(table(v))</code> les proportions (somme 1). '
          + '<code>t[9]</code> la 9e case (le rang commence à 1), <code>t[7:10]</code> plusieurs cases, <code>v[-4]</code> tout sauf la 4e ; <code>match(11, v)</code> le rang de la première case égale à 11. '
          + 'Une comparaison (<code>&lt;=</code>, <code>&gt;=</code>, <code>==</code>…) répond TRUE / FALSE case par case ; <code>which(…)[1]</code> donne le premier rang vrai.'),
      scene: (S) => rcons(S, ['> prop.table(table(sabot_t1))[9]', '       10 ', '0.3076923 ', '> sum(prop.table(table(jeu))[7:10])', '[1] 0.5384615', '> candidate_n[which(candidate_power >= 0.95)[1]]', '[1] 41'], { x: 110, y: 60, w: 680, taille: 16 }) }
  ]
});

/* =====================================================================
   Niveau 3 · Les tableaux de données — matrix, rownames, colnames, sum, data.frame, readRDS, str, summary, head, ncol,
   names, d[, c("I", "D")], table croisée et margin, diabete[diabete$D == "OUI",].
   Nouveau : données. Rappel : tables, calcul.
   ===================================================================== */
const COLS_D = ['C', 'D', 'H', 'Hy', 'I', 'S'];
const HEAD6 = [['OUI', 'OUI', 'NON', 'NON', 'OUI', 'OUI'], ['OUI', 'OUI', 'NON', 'NON', 'NON', 'OUI'], ['OUI', 'OUI', 'NON', 'NON', 'NON', 'OUI'],
  ['NON', 'NON', 'NON', 'NON', 'NON', 'NON'], ['OUI', 'OUI', 'NON', 'OUI', 'NON', 'OUI'], ['OUI', 'OUI', 'NON', 'NON', 'NON', 'OUI']];
const tete = (o = {}) => grille(HEAD6, { x: 160, y: 80, cw: 90, ch: 32, taille: 15, wNom: 60, lignes: ['1', '2', '3', '4', '5', '6'], cols: COLS_D, ...o });
const SCRIPT3 = [
  [1, 'exo2 <- matrix(c(115,120,15,12,10,8),nrow=2)'],
  [2, 'exo3 <- matrix(c(870,122,98,86,73,10),nrow=2)'], [2, 'rownames(exo3) <- c("A","B")'], [2, 'colnames(exo3) <- c("Satisfaisant","Médiocre","Défectueux")'], [2, 'sum(exo3)'],
  [3, 'data.frame(m=m, Bonferroni=alpha/m, Dunn_Sidak=1-(1-alpha)^(1/m))'],
  [4, 'diabete <- readRDS("./Diabete_dataset.rds")'], [4, 'nb_variables <- ncol(diabete)'], [4, 'noms_variables <- names(diabete)'],
  [5, 'prop.table(table(diabete[, c("I", "D")]), margin = 2)'],
  [6, 'diabeteDnon <- diabete[diabete$D == "NON",]'],
  [7, 'summary(diabeteDnon)']
];
const panneau3 = script(SCRIPT3, r => [
  fait(r, 1) && H.champ('exo2', '2 lignes × 3 colonnes', neuf(r, 1)),
  fait(r, 2) && H.champ('sum(exo3)', '1259', neuf(r, 2)),
  fait(r, 4) && H.champ('nb_variables', '6 : C D H Hy I S', neuf(r, 4)),
  fait(r, 5) && H.champ('I = OUI sachant D', 'OUI 0,156 · NON 0,012', neuf(r, 5)),
  fait(r, 6) && H.champ('diabeteDnon', '4975 lignes', neuf(r, 6)),
  fait(r, 7) && H.champ('S chez D = NON', 'OUI 305 · NON 4670', neuf(r, 7))]);

JEU.niveau('m1-n3', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRE_DIAB },
  description: 'Des matrices en cases avec leurs noms de lignes et de colonnes, un tableau de données, les premières lignes du fichier diabète',
  astuce: 'Dans les crochets d\'un tableau : d\'abord les lignes, puis une virgule, puis les colonnes. Une place vide veut dire « tout ».',
  panneau: panneau3,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Les données d'un test sont souvent un <b>tableau</b>. Le fichier <code>Diabete_dataset.rds</code> décrit <b>10000 personnes</b> par 6 variables codées OUI ou NON, nommées C, D, H, Hy, I et S (la scène montre ses premières lignes).
        <p>Ta mission, dans R :</p>
        <ul><li>ranger des tableaux de comptages (des matrices) et nommer leurs lignes et colonnes ;</li>
        <li>fabriquer un tableau de données à colonnes nommées ;</li>
        <li>charger le fichier et le décrire ;</li>
        <li>croiser deux variables ; garder seulement certaines personnes et les résumer.</li></ul>`,
      async scene(S, r) { const g = S.dessine(tete() + T(450, 330, 'diabete : 10000 lignes, 6 colonnes (ici les 6 premières lignes)', gras(15, C1))); if (r.anim) await S.apparait(g, 500); } },

    { titre: 'La matrice : matrix',
      cours: [
        { texte: '<p>Une <b>matrice</b> (matrix) range des nombres en lignes et colonnes. <code>matrix(v, nrow=3)</code> range les valeurs de v sur 3 lignes en remplissant <b>colonne par colonne</b>. <code>nrow=3</code> est un argument <b>nommé</b> : son nom, le signe =, sa valeur.</p>',
          faire: 'Exécute.', action: { r: 'exo1 <- matrix(c(470,350,380,27,50,73),nrow=3)\nexo1' },
          apres: '<p>La 1re colonne reçoit 470 350 380, la 2e 27 50 73.</p>',
          scene: (S, c) => S.dessine(grille(c.fait ? [[470, 27], [350, 50], [380, 73]] : [['?', '?'], ['?', '?'], ['?', '?']], { x: 300, y: 120, cw: 110, ch: 54, taille: 20, wNom: 80, lignes: ['[1,]', '[2,]', '[3,]'], cols: ['[,1]', '[,2]'] })
            + (c.fait ? D.fleche(435, 140, 435, 270, { couleur: ORANGE, ep: 3 }) + D.fleche(545, 140, 545, 270, { couleur: ORANGE, ep: 3 }) + T(450, 330, 'remplie colonne par colonne', gras(16, ORANGE)) : '')) }
      ],
      q: { p: 'Range les 6 comptages 115, 120, 15, 12, 10, 8 dans une matrice <code>exo2</code> de <b>2 lignes</b>.', r: {
        depart: 'exo2 <- ___(c(115,120,15,12,10,8),nrow=___)\nexo2',
        choix: [
          ['matrix', ['c', '<code>c</code> colle tout : les 6 nombres puis un 7e, nommé nrow, qui vaut 2. Pas de lignes ni de colonnes.'], ['sum', '<code>sum</code> additionne tout, y compris le 2 : 282.']],
          ['2', ['3', '3 lignes de 2 colonnes : ce n\'est pas le tableau demandé.'], ['6', '6 lignes d\'une seule colonne.']]
        ],
        indices: ['La fonction qui range en lignes et colonnes ; puis le nombre de lignes.', 'matrix(…, nrow=2).'],
        valeurs: ['ncol(exo2)'],
        ex: '2 lignes, 3 colonnes : (115, 15, 10) puis (120, 12, 8).' } },
      scene: (S, r) => S.dessine(grille(r.repondu ? [[115, 15, 10], [120, 12, 8]] : [['?', '?', '?'], ['?', '?', '?']], { x: 250, y: 130, cw: 110, ch: 54, taille: 20, wNom: 80, lignes: ['[1,]', '[2,]'], cols: ['[,1]', '[,2]', '[,3]'] })) },

    { titre: 'Nommer les lignes et les colonnes',
      cours: [
        { texte: '<p><code>rownames(m) &lt;- c(…)</code> nomme les lignes, <code>colnames(m) &lt;- c(…)</code> les colonnes : il faut autant de noms que de lignes (ou de colonnes). <code>sum(m)</code> additionne toutes les cases.</p>',
          faire: 'Exécute.', action: { r: 'exo1 <- matrix(c(470,350,380,27,50,73),nrow=3)\nrownames(exo1) <- c("Court","Moyen","Long")\ncolnames(exo1) <- c("Faible","Importante")\nexo1\nsum(exo1)' },
          apres: '<p>Les lignes s\'appellent Court, Moyen, Long ; les colonnes Faible, Importante. Total : 1350.</p>',
          scene: (S, c) => S.dessine(grille([[470, 27], [350, 50], [380, 73]], { x: 260, y: 120, cw: 140, ch: 54, taille: 20, wNom: 100, lignes: c.fait ? ['Court', 'Moyen', 'Long'] : ['[1,]', '[2,]', '[3,]'], cols: c.fait ? ['Faible', 'Importante'] : ['[,1]', '[,2]'] }) + (c.fait ? T(450, 330, 'sum(exo1) = 1350', gras(17, ORANGE, MONO)) : '')) }
      ],
      q: { p: 'La matrice <code>exo3</code> a 2 lignes (A, B) et 3 colonnes. Nomme-les, puis calcule le total.', r: {
        depart: 'exo3 <- matrix(c(870,122,98,86,73,10),nrow=2)\n___(exo3) <- c("A","B")\n___(exo3) <- c("Satisfaisant","Médiocre","Défectueux")\nsum(exo3)',
        choix: [
          ['rownames', ['colnames', '2 noms pour 3 colonnes : R refuse (length of \'dimnames\' [2] not equal to array extent).']],
          ['colnames', ['rownames', '3 noms pour 2 lignes : R refuse (length of \'dimnames\' [1] not equal to array extent).']]
        ],
        indices: ['A et B sont les 2 lignes ; les 3 qualités sont les colonnes.', 'rownames, puis colnames.'],
        valeurs: ['sum(exo3)'],
        ex: '870 + 122 + 98 + 86 + 73 + 10 = 1259.' } },
      scene: (S, r) => S.dessine(grille([[870, 98, 73], [122, 86, 10]], { x: 200, y: 130, cw: 150, ch: 54, taille: 19, wNom: 60, lignes: r.repondu ? ['A', 'B'] : ['[1,]', '[2,]'], cols: r.repondu ? ['Satisfaisant', 'Médiocre', 'Défectueux'] : ['[,1]', '[,2]', '[,3]'] }) + (r.repondu ? T(450, 300, 'sum(exo3) = 1259', gras(17, ORANGE, MONO)) : '')) },

    { titre: 'Le tableau de données : data.frame',
      cours: [
        { texte: '<p>Un <b>tableau de données</b> (data frame) a des colonnes <b>nommées</b>, de même longueur. <code>data.frame(nom1=v1, nom2=v2)</code> le fabrique. Les seuils de Bonferroni pour m = 2, 5, …, 100 tests :</p>',
          faire: 'Exécute.', action: { r: 'alpha <- 0.05\nm <- c(2,5,10,20,50,100)\ndata.frame(m=m, seuil_Bonferroni=alpha/m)' },
          apres: '<p>6 lignes, 2 colonnes nommées m et seuil_Bonferroni.</p>',
          scene: (S, c) => S.dessine(grille([[2, '0.0250'], [5, '0.0100'], [10, '0.0050'], [20, '0.0025'], [50, '0.0010'], [100, '0.0005']], { x: 270, y: 80, cw: 170, ch: 38, taille: 16, wNom: 40, lignes: ['1', '2', '3', '4', '5', '6'], cols: ['m', c.fait ? 'seuil_Bonferroni' : '?'] })) }
      ],
      q: { p: 'Ajoute une troisième colonne, <code>Dunn_Sidak</code>, égale à 1 − (1 − α)<sup>1/m</sup>.', r: {
        depart: 'alpha <- 0.05\nm <- c(2,5,10,20,50,100)\n___(\n  m=m,\n  Bonferroni=alpha/m,\n  Dunn_Sidak=___\n)',
        choix: [
          ['data.frame', ['c', '<code>c</code> colle tout en un seul vecteur de 18 nombres, sans colonnes.'], ['matrix', '<code>matrix</code> n\'accepte pas des colonnes nommées ainsi : unused arguments.']],
          ['1-(1-alpha)^(1/m)', ['1-(1-alpha)^1/m', 'Sans parenthèses autour de 1/m, R divise après la puissance : 0,525 … 0,9905.'], ['(1-alpha)^(1/m)', 'Il manque « 1 − » : 0,975 … 0,9995.']]
        ],
        indices: ['La fonction qui fabrique un tableau à colonnes nommées ; la formule, exposant entre parenthèses (un seul menu : tu la connais).'],
        ex: 'Dunn-Šidák donne 0,02532 pour m = 2 … 0,000513 pour m = 100 : à peine plus que Bonferroni.' } },
      scene: (S, r) => S.dessine(grille([[2, '0.0250', '0.02532'], [5, '0.0100', '0.01021'], [10, '0.0050', '0.00512'], [20, '0.0025', '0.00256'], [50, '0.0010', '0.00103'], [100, '0.0005', '0.00051']].map(l => (r.repondu ? l : [l[0], l[1], '?'])), { x: 200, y: 80, cw: 150, ch: 38, taille: 16, wNom: 40, lignes: ['1', '2', '3', '4', '5', '6'], cols: ['m', 'Bonferroni', 'Dunn_Sidak'], colOn: r.repondu ? 3 : null })) },

    { titre: 'Charger un fichier : readRDS, str, head',
      cours: [
        { texte: '<p>Un fichier <code>.rds</code> contient un objet R enregistré ; <code>readRDS("fichier")</code> le relit. <code>str(d)</code> décrit sa <b>structure</b> : nombre de lignes (obs.), de variables, et leur type.</p>',
          faire: 'Exécute.', action: { r: 'diabete <- readRDS("./Diabete_dataset.rds")\nstr(diabete)' },
          apres: '<p>10000 observations de 6 variables. Chacune est un <b>facteur</b> (Factor) à 2 niveaux (levels), "OUI" et "NON" : une variable qualitative.</p>',
          scene: (S, c) => S.dessine(c.fait ? tete() + T(450, 330, '10000 obs. of 6 variables : Factor w/ 2 levels "OUI","NON"', gras(15, C1, MONO)) : T(450, 200, 'Diabete_dataset.rds', gras(22, GRIS, MONO))) },
        { texte: '<p><code>head(d)</code> affiche les 6 premières lignes ; <code>summary(d)</code> compte les OUI et les NON de chaque variable.</p>',
          faire: 'Exécute.', action: { r: 'head(diabete)\nsummary(diabete)' },
          apres: '<p>Par exemple, 4694 personnes ont S = OUI et 5306 S = NON.</p>',
          scene: (S) => S.dessine(tete()) }
      ],
      q: { p: 'Range dans <code>nb_variables</code> le nombre de variables (de colonnes), et dans <code>noms_variables</code> leurs noms.', r: {
        depart: 'nb_variables <- ___(diabete)\nnb_variables\nnoms_variables <- ___(diabete)\nnoms_variables',
        choix: [
          ['ncol', ['nrow', '<code>nrow</code> donne le nombre de lignes : 10000.'], ['str', '<code>str</code> décrit le tableau mais ne renvoie rien : nb_variables vaut NULL.']],
          ['names', ['head', '<code>head</code> renvoie les 6 premières lignes, pas les noms.'], ['summary', '<code>summary</code> renvoie le résumé des effectifs, pas les noms.']]
        ],
        indices: ['Le nombre de colonnes : number of columns ; les noms : names.', 'ncol, puis names.'],
        valeurs: ['nb_variables'],
        ex: '6 variables : "C" "D" "H" "Hy" "I" "S".' } },
      scene: (S, r) => S.dessine(tete({ colOn: r.repondu ? null : null }) + T(450, 330, r.repondu ? 'nb_variables = 6 · noms_variables = C D H Hy I S' : 'diabete', gras(15, r.repondu ? ORANGE : C1, MONO))) },

    { titre: 'Choisir des colonnes, croiser : d[, c(…)]',
      cours: [
        { texte: '<p><code>diabete[, c("I", "D")]</code> garde <b>toutes les lignes</b> (place vide avant la virgule) et les colonnes nommées I et D. <code>table</code> sur deux colonnes donne un <b>tableau croisé</b> : combien de personnes pour chaque couple de réponses.</p>',
          faire: 'Exécute.', action: { r: 'table(diabete[, c("I", "D")])' },
          apres: '<p>786 personnes ont I = OUI et D = OUI ; 60 ont I = OUI et D = NON ; etc. Les colonnes (D) totalisent 5025 et 4975.</p>',
          scene: (S, c) => S.dessine(grille(c.fait ? [[786, 60], [4239, 4915]] : [['?', '?'], ['?', '?']], { x: 280, y: 130, cw: 130, ch: 54, taille: 20, wNom: 90, lignes: ['I = OUI', 'I = NON'], cols: ['D = OUI', 'D = NON'] })) }
      ],
      q: { p: 'Calcule, <b>dans chaque colonne D</b>, la proportion de I = OUI et de I = NON.', r: {
        depart: 'prop.table(table(diabete[, ___]), margin = ___)',
        choix: [
          ['c("I", "D")', ['"I", "D"', 'Sans <code>c(…)</code>, "D" est pris pour un 3e indice : R refuse.'], ['c(I, D)', 'Sans guillemets, I et D ne sont pas des noms de colonnes : invalid subscript type \'list\'.']],
          ['2', ['1', '<code>margin = 1</code> divise par le total de chaque <b>ligne</b> (I) : on obtiendrait la répartition de D sachant I.'], ['3', 'Le tableau n\'a que 2 dimensions : \'MARGIN\' does not match dim(X).']]
        ],
        indices: ['Les deux colonnes dans c( ) ; margin = 2 : chaque colonne totalise 1.', 'c("I", "D") et margin = 2.'],
        ex: 'Chez D = OUI, 15,6 % ont I = OUI ; chez D = NON, 1,2 %. Chaque colonne totalise 1.' } },
      scene: (S, r) => S.dessine(grille(r.repondu ? [['0.156', '0.012'], ['0.844', '0.988']] : [[786, 60], [4239, 4915]], { x: 280, y: 130, cw: 130, ch: 54, taille: 20, wNom: 90, lignes: ['I = OUI', 'I = NON'], cols: ['D = OUI', 'D = NON'] }) + (r.repondu ? T(450, 300, 'chaque colonne totalise 1', gras(16, ORANGE)) : '')) },

    { titre: 'Garder des lignes : d[condition,]',
      cours: [
        { texte: '<p><code>diabete$D</code> (avec le dollar) est la colonne D, comme un vecteur. Pour garder des <b>lignes</b>, on met une condition <b>avant la virgule</b> : <code>diabete[diabete$D == "OUI",]</code> garde les personnes avec D = OUI, toutes les colonnes. Les valeurs texte s\'écrivent entre guillemets.</p>',
          faire: 'Exécute.', action: { r: 'diabeteDoui <- diabete[diabete$D == "OUI",]\nhead(diabeteDoui)' },
          apres: '<p>Les numéros de ligne d\'origine sont gardés : 1 2 3 5 6 8… (la ligne 4 a D = NON).</p>',
          scene: (S, c) => S.dessine(tete({ colOn: 2, off: c.fait ? [4] : [] })) }
      ],
      q: { p: 'Garde dans <code>diabeteDnon</code> les personnes avec <b>D = NON</b>.', r: {
        depart: 'diabeteDnon <- diabete[___ == ___,]\nhead(diabeteDnon)',
        choix: [
          ['diabete$D', ['D', 'Seul, D n\'est pas la colonne (c\'est une fonction de R) : comparison (==) is possible only for atomic and list types.'], ['diabete$S', 'C\'est la variable S : 5306 personnes ont S = NON.']],
          ['"NON"', ['NON', 'Sans guillemets, NON est cherché comme un objet : object \'NON\' not found.'], ['"non"', 'R distingue majuscules et minuscules : aucune réponse ne vaut "non", il reste 0 ligne.']]
        ],
        indices: ['La colonne D du tableau, comparée au texte NON.', 'diabete$D == "NON".'],
        valeurs: ['nrow(diabeteDnon)'],
        ex: '4975 personnes ont D = NON.' } },
      scene: (S, r) => S.dessine(tete({ colOn: 2, off: r.repondu ? [1, 2, 3, 5, 6] : [] })) },

    { titre: 'Résumer un sous-groupe : summary',
      cours: [
        { texte: '<p><code>summary</code> sur un sous-tableau compte les OUI et les NON <b>dans ce sous-groupe</b>.</p>',
          faire: 'Exécute.', action: { r: 'diabeteDoui <- diabete[diabete$D == "OUI",]\nsummary(diabeteDoui)' },
          apres: '<p>Chez les 5025 personnes avec D = OUI : S = OUI 4389, S = NON 636. Sur tout le fichier, c\'était 4694 et 5306.</p>',
          scene: (S, c) => S.dessine(c.fait ? barres(['S = OUI', 'S = NON'], [4389, 636], { x: 300, w: 300, titre: 'S chez D = OUI' }) : tete({ colOn: 6 })) }
      ],
      q: { p: 'Résume le sous-tableau des personnes avec D = NON.', r: {
        depart: 'diabeteDnon <- diabete[diabete$D == "NON",]\n___(___)',
        choix: [
          ['summary', ['str', '<code>str</code> donne la structure (types, premières valeurs), pas les effectifs.'], ['head', '<code>head</code> montre les 6 premières lignes seulement.']],
          ['diabeteDnon', ['diabete', 'C\'est tout le fichier : S = OUI 4694, S = NON 5306.'], ['diabeteDoui', 'C\'est le groupe D = OUI : 4389 et 636.']]
        ],
        indices: ['La fonction qui compte les OUI et les NON de chaque colonne, sur le sous-tableau D = NON.', 'summary(diabeteDnon).'],
        ex: 'Chez D = NON : S = OUI 305, S = NON 4670. La variable S ne se répartit pas du tout pareil selon D.' } },
      scene: (S, r) => S.dessine(r.repondu ? barres(['S = OUI', 'S = NON'], [305, 4670], { x: 300, w: 300, titre: 'S chez D = NON' }) : tete({ colOn: 6 })) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais ranger, charger et découper un tableau de données : la matière première de tous les tests.'
        + H.cle('<code>matrix(v, nrow=2)</code> remplit colonne par colonne ; <code>rownames</code>, <code>colnames</code> nomment ; <code>sum</code> additionne tout. '
          + '<code>data.frame(a=…, b=…)</code> a des colonnes nommées. <code>readRDS("fichier.rds")</code> charge ; <code>str</code>, <code>head</code>, <code>summary</code> décrivent ; <code>ncol</code>, <code>names</code>. '
          + '<code>d[, c("I", "D")]</code> garde des colonnes, <code>prop.table(table(…), margin = 2)</code> des proportions par colonne ; <code>d[d$D == "OUI",]</code> garde des lignes.'),
      scene: (S) => rcons(S, ['> diabeteDnon <- diabete[diabete$D == "NON",]', '> summary(diabeteDnon)', '   C          D          H          Hy         I          S       ', ' OUI: 984   OUI:   0   OUI: 171   OUI: 787   OUI:  60   OUI: 305  ', ' NON:3991   NON:4975   NON:4804   NON:4188   NON:4915   NON:4670  '], { x: 40, y: 80, w: 820, taille: 14 }) }
  ]
});

/* =====================================================================
   Niveau 4 · Écrire une fonction — function, arguments, corps, return, valeur par défaut, if / else, else if,
   argument texte. Fonctions de la prof : creationSabot, actuSabot, test_variance_mu_connue ; décision de S5a.
   Nouveau : fonctions, si. Acquis : vecteurs, résumés. Rappel : indices, calcul.
   ===================================================================== */
const SCRIPT4 = [
  [-1, '# Déjà rangés : jeu, sabot, exo1, res (un test déjà fait)'],
  ...L_ACTU.map(l => [1, l]), [1, 'sabot_t1 <- sabot'], [1, 'sabot_t2 <- actuSabot(sabot_t1)'],
  ...L_CREA.map(l => [2, l]),
  [3, 'alpha <- 0.05'], [3, 'if (res$p.value < alpha) {'], [3, '  "Rejet de H0"'], [3, '} else {'], [3, '  "H0 n\'est pas rejetée"'], [3, '}'],
  [4, 'test_variance_mu_connue <- function(x, mu, sigma0_carre, alternative = "two.sided") { … }'],
  [4, 'test_variance_mu_connue(x = exo1, mu = 50, sigma0_carre = 100, alternative = "less")']
];
const panneau4 = script(SCRIPT4, r => [
  fait(r, 1) && H.champ('sabot_t2', '51 cartes', neuf(r, 1)),
  fait(r, 2) && H.champ('creationSabot(jeu)', '312 cartes (6 jeux)', neuf(r, 2)),
  fait(r, 3) && H.champ('décision', '"Rejet de H0"', neuf(r, 3)),
  fait(r, 4) && H.champ('p-value (less)', '0,0192', neuf(r, 4))]);

JEU.niveau('m1-n4', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: [PRE_SABOT, PRE_EXO1, PRE_RES, ...L_TVMC].join('\n') },
  description: 'Une fonction dessinée comme une machine : l\'appel entre en haut, le corps est dedans, le résultat sort en bas ; les conditions en organigramme dont la branche prise s\'allume',
  astuce: 'Une fonction s\'écrit une fois et s\'appelle autant qu\'on veut. Regarde ce qui sort de la machine.',
  panneau: panneau4,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Pour le Black Jack, on manipule sans cesse le sabot : le fabriquer, retirer une carte. Plutôt que de recopier ces lignes, on les écrit une fois dans une <b>fonction</b> : une machine qui reçoit des valeurs et renvoie un résultat.
        <p>Ta mission, dans R :</p>
        <ul><li>écrire <code>actuSabot</code>, qui retire une carte du sabot, et <code>creationSabot</code>, qui fabrique un sabot de plusieurs jeux ;</li>
        <li>décider avec <code>if</code> / <code>else</code> ;</li>
        <li>compléter une fonction de test qui choisit son calcul selon un argument texte.</li></ul>`,
      async scene(S, r) { const g = S.dessine(fscene('actuSabot(sabot, idx = 1)', ['return(sabot[-idx])'], { entree: 'sabot : 52 cartes', sortie: '?' })); if (r.anim) await S.apparait(g, 500); } },

    { titre: 'Fabriquer une fonction : function, return',
      cours: [
        { texte: '<p>On fabrique une fonction avec <code>function</code> et on la range sous un nom avec <code>&lt;-</code>. Entre parenthèses, ses <b>arguments</b> (les valeurs qu\'elle reçoit) ; entre accolades <code>{ }</code>, son <b>corps</b> ; <code>return(…)</code> dit ce qu\'elle <b>renvoie</b>.</p>'
            + H.code(L_CREA),
          faire: 'Exécute.', action: { r: L_CREA.join('\n') + '\ncreationSabot(jeu, 1)' },
          apres: '<p>Ranger la fonction n\'affiche rien : elle travaille quand on l\'<b>appelle</b>. <code>creationSabot(jeu, 1)</code> renvoie <code>rep(jeu, 1)</code> : les 52 cartes d\'un jeu.</p>',
          scene: (S, c) => S.dessine(fscene('creationSabot(jeu, nb_jeux)', ['return(rep(jeu, nb_jeux))'], { entree: 'jeu, nb_jeux = 1', sortie: c.fait ? '52 cartes' : '?' })) }
      ],
      q: { p: 'Écris <code>actuSabot</code> : elle reçoit le sabot et un rang <code>idx</code>, et renvoie le sabot <b>sans</b> la carte de ce rang. Puis retire la 1re carte.', r: {
        depart: L_ACTU.join('\n').replace('function', '___').replace('sabot[-idx]', 'sabot[___]') + '\nsabot_t1 <- sabot\nsabot_t2 <- actuSabot(sabot_t1)',
        choix: [
          ['function', ['def', '<code>def</code> n\'existe pas en R (c\'est le mot de Python) : erreur de syntaxe.'], ['Function', 'R distingue majuscules et minuscules : <code>Function</code> ne fabrique pas de fonction, erreur de syntaxe.']],
          ['-idx', ['idx', 'Sans le signe moins, on <b>garde</b> seulement la carte idx : sabot_t2 n\'a plus qu\'une carte.'], ['sabot', '<code>sabot[sabot]</code> prend les cases dont les rangs sont les valeurs des cartes : n\'importe quoi.']]
        ],
        indices: ['Le mot qui fabrique une fonction ; un rang négatif retire la case.', 'function, puis sabot[-idx].'],
        valeurs: ['length(sabot_t2)'],
        ex: '<code>sabot_t2</code> a 51 cartes : la 1re (un 10) a été retirée. On n\'a pas donné idx : il valait 1 par défaut (étape suivante).' } },
      scene: (S, r) => S.dessine(fscene('actuSabot(sabot, idx = 1)', ['return(sabot[-idx])'], { entree: 'sabot_t1 : 52 cartes', sortie: r.repondu ? 'sabot_t2 : 51 cartes' : '?' })) },

    { titre: 'Une valeur par défaut',
      cours: [
        { texte: '<p>Dans <code>function(sabot, idx = 1)</code>, <code>idx = 1</code> est une <b>valeur par défaut</b> : si on ne donne pas idx à l\'appel, R prend 1. Ici, <code>actuSabot(sabot_t1)</code> retire donc la 1re carte.</p>',
          faire: 'Exécute.', action: { r: L_ACTU.join('\n') + '\nsabot_t1 <- sabot\nsabot_t2 <- actuSabot(sabot_t1)\nsabot_t2', valeurs: ['length(sabot_t2)'] },
          apres: '<p>51 cartes : la 1re carte du sabot (un 10) a disparu.</p>',
          scene: (S, c) => S.dessine(sabot52({ gris: c.fait ? [1] : [], on: c.fait ? [] : [1] }) + T(450, 330, c.fait ? 'actuSabot(sabot_t1) : idx vaut 1, la 1re carte part' : 'idx = 1 par défaut', gras(16, ORANGE))) }
      ],
      q: { p: 'Donne à <code>nb_jeux</code> la valeur par défaut <b>6</b> (on joue souvent avec 6 jeux).', r: {
        depart: 'creationSabot <- function(jeu, ___) {\n  return(rep(jeu, nb_jeux))\n}\ncreationSabot(jeu, 1)',
        choix: [
          ['nb_jeux = 6', ['nb_jeux == 6', '<code>==</code> compare : dans la liste des arguments, R refuse (erreur de syntaxe).'], ['6', 'Un argument doit avoir un nom : <code>function(jeu, 6)</code> est une erreur de syntaxe.']]
        ],
        indices: ['Dans la liste des arguments : le nom, le signe =, la valeur par défaut.', 'nb_jeux = 6.'],
        valeurs: ['length(creationSabot(jeu))'],
        ex: 'Avec <code>creationSabot(jeu, 1)</code>, nb_jeux vaut 1 : 52 cartes. Sans le 2e argument, R prendrait 6 jeux : 312 cartes.' } },
      scene: (S, r) => S.dessine(fscene('creationSabot(jeu, nb_jeux = 6)', ['return(rep(jeu, nb_jeux))'], { entree: 'jeu   (nb_jeux : 6 si on ne le donne pas)', sortie: r.repondu ? 'creationSabot(jeu) : 312 cartes' : '?' })) },

    { titre: 'Décider : if / else',
      cours: [
        { texte: '<p><code>res</code> est le résultat d\'un test déjà fait (le monde 5 t\'apprendra à le faire) ; <code>res$p.value</code> est sa <b>p-valeur</b>. On la compare au risque α = 0,05 : la réponse est <b>une seule</b> valeur TRUE ou FALSE.</p>',
          faire: 'Exécute.', action: { r: 'alpha <- 0.05\nres$p.value\nres$p.value < alpha' },
          apres: '<p>p = 0,0191 &lt; 0,05 : TRUE.</p>',
          scene: (S, c) => S.dessine(etiq(450, 180, c.fait ? 'res$p.value = 0.01912687 < 0.05 : TRUE' : 'res$p.value < alpha ?', { taille: 18, couleur: BLEU })) },
        { texte: '<p><code>if (condition) { A } else { B }</code> : si la condition vaut TRUE, R fait A ; sinon, B. Chaque branche va entre accolades, et <code>else</code> se place juste après l\'accolade fermante <code>}</code>.</p>',
          faire: 'Regarde les deux branches.', action: { bascule: ['condition TRUE', 'condition FALSE'] },
          apres: ['<p>TRUE : R prend la première branche.</p>', '<p>FALSE : R prend la branche du <code>else</code>.</p>'],
          scene: (S, c) => S.dessine(orga('if (condition)', [['TRUE', 'A'], ['FALSE', 'else : B']], c.choix ?? null)) }
      ],
      q: { p: 'Écris la décision : si la p-valeur est sous α, R répond "Rejet de H0", sinon "H0 n\'est pas rejetée".', r: {
        depart: 'alpha <- 0.05\n___ (___) {\n  "Rejet de H0"\n} ___ {\n  "H0 n\'est pas rejetée"\n}',
        choix: [
          ['if', ['else', 'La décision commence par <code>if</code> ; <code>else</code> vient après la première branche. Ici : erreur de syntaxe.'], ['return', '<code>return</code> renvoie une valeur, il ne teste rien : erreur de syntaxe.']],
          ['res$p.value < alpha', ['res$p.value > alpha', 'C\'est l\'inverse : R répondrait "H0 n\'est pas rejetée" alors que p = 0,019 &lt; 0,05.'], ['res < alpha', '<code>res</code> est tout le résultat du test, pas un nombre : il faut <code>res$p.value</code>.'], ['res$p.value = alpha', '<code>=</code> range une valeur, il ne compare pas : erreur de syntaxe.']],
          ['else', ['then', '<code>then</code> n\'existe pas en R : erreur de syntaxe.'], ['if', 'Un second <code>if</code> sans condition : erreur de syntaxe.']]
        ],
        indices: ['Le mot qui teste, la comparaison de la p-valeur à alpha, puis le mot qui introduit l\'autre cas.', 'if (res$p.value < alpha) { … } else { … }.'],
        ex: 'p = 0,0191 &lt; 0,05 : R répond "Rejet de H0".' } },
      scene: (S, r) => S.dessine(orga('res$p.value < alpha', [['TRUE', '"Rejet de H0"'], ['FALSE', '"H0 n\'est pas rejetée"']], r.repondu ? 0 : null)) },

    { titre: 'Trois cas et un argument texte : else if',
      cours: [
        { texte: '<p>La fonction <code>test_variance_mu_connue</code> (déjà rangée) reçoit les données, μ, σ₀², et un argument <b>texte</b> <code>alternative</code>, qui vaut "two.sided" par défaut. Selon ce texte, elle choisit son calcul avec <code>if</code>, <code>else if</code> et <code>else</code> : le <b>premier</b> test vrai l\'emporte, le dernier <code>else</code> prend tout le reste. Un texte se compare avec <code>==</code>.</p>',
          faire: 'Exécute, puis choisis "two.sided" et compare.', action: { r: 'test_variance_mu_connue(x = exo1, mu = 50, sigma0_carre = 100, alternative = ___)', choix: [['"less"', '"two.sided"']] },
          apres: '<p>Avec "less" : p-value 0,0192 (1re branche). Avec "two.sided" : 0,0384 (dernier else). Le calcul de chaque branche (pchisq) s\'apprend au monde 2.</p>',
          scene: (S) => S.dessine(orga('alternative', [['== "less"', '1re branche'], ['sinon, == "greater"', '2e branche'], ['sinon', 'else']], null)) }
      ],
      q: { p: 'Complète les tests de <code>test_variance_mu_connue</code>, puis appelle-la avec alternative = "less".', r: {
        depart: L_TVMC.join('\n').replace('if (alternative == "less")', 'if (alternative == ___)').replace('} else if (alternative == "greater")', '} ___ (alternative == "greater")') + '\ntest_variance_mu_connue(x = exo1, mu = 50, sigma0_carre = 100, alternative = "less")',
        choix: [
          ['"less"', ['"greater"', 'Les deux premiers cas auraient le même texte : "less" tomberait dans le dernier else (p = 0,0384).'], ['less', 'Sans guillemets, less est cherché comme un objet : object \'less\' not found.']],
          ['else if', ['if', 'Après l\'accolade fermante, un <code>if</code> seul ne prolonge pas le test : erreur de syntaxe.'], ['else', '<code>else</code> ne prend pas de condition : erreur de syntaxe.']]
        ],
        indices: ['Le texte de la 1re branche, entre guillemets ; le 2e cas s\'enchaîne au 1er.', '"less", puis else if.'],
        ex: 'Avec "less", la 1re branche est prise : Y obs = 19,93, df = 35, p-value = 0,0192.' } },
      scene: (S, r) => S.dessine(orga('alternative = "less"', [['== "less"', 'pchisq(Y_obs, df = n)'], ['sinon, "greater"', '…'], ['sinon', '2 * min(…)']], r.repondu ? 0 : null)) },

    { titre: 'La valeur par défaut d\'un texte',
      q: { p: 'Que fait <code>test_variance_mu_connue(x = exo1, mu = 50, sigma0_carre = 100)</code>, sans alternative ?', colonne: true, o: [
        ['Elle prend alternative = "two.sided" et passe par le dernier else : p-value 0,0384.', true, 'La valeur par défaut "two.sided" n\'est ni "less" ni "greater" : le dernier else est pris.'],
        ['Une erreur : il manque l\'argument alternative.', false, 'alternative a une valeur par défaut, "two.sided" : on peut l\'omettre.'],
        ['Elle prend la 1re branche, "less" : p-value 0,0192.', false, 'Le premier test, alternative == "less", est FALSE pour "two.sided".'],
        ['Elle teste les trois cas et affiche trois p-valeurs.', false, 'Le premier test vrai l\'emporte : une seule branche est calculée.']] },
      scene: (S, r) => S.dessine(orga('alternative = "two.sided"', [['== "less"', '…'], ['sinon, "greater"', '…'], ['sinon', 'p = 0.0384']], r.repondu ? 2 : null)) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais écrire et lire des fonctions, et décider avec if / else : c\'est ainsi qu\'on écrit un test quand R n\'en a pas.'
        + H.cle('<code>nom &lt;- function(a, b = 6) { … return(résultat) }</code> : arguments entre parenthèses, corps entre accolades, <code>return</code> renvoie ; un argument non donné prend sa valeur par défaut. '
          + '<code>if (condition) { … } else if (…) { … } else { … }</code> : la condition est une seule valeur TRUE / FALSE, le premier test vrai l\'emporte ; un texte se compare avec <code>==</code>, entre guillemets.'),
      scene: (S) => rcons(S, ['> sabot_t2 <- actuSabot(sabot_t1)', '> if (res$p.value < alpha) {', '+   "Rejet de H0"', '+ } else {', '+   "H0 n\'est pas rejetée"', '+ }', '[1] "Rejet de H0"'], { x: 140, y: 60, w: 620, taille: 16 }) }
  ]
});

/* =====================================================================
   Niveau 5 · Répéter sans recopier — order, seq_len, logical, for, break (procédure de Holm), la boucle dans une
   fonction, sapply, combn, apply sur les colonnes. Nouveau : boucles, sapply / apply, combn.
   Rappel : fonctions, si, données, calcul. Acquis : vecteurs, résumés, indices.
   ===================================================================== */
const NOMS6 = ['C', 'D', 'H', 'Hy', 'I', 'S'];
const PAIRES = []; for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) PAIRES.push([a, b]);
function graphe(o = {}) {
  const cx = 450, cy = 190, R = 128;
  const pos = NOMS6.map((_, k) => [cx + R * Math.cos(-Math.PI / 2 + k * Math.PI / 3), cy + R * Math.sin(-Math.PI / 2 + k * Math.PI / 3)]);
  const n = o.n ?? 15, on = new Set(o.on || []);
  let h = '';
  PAIRES.slice(0, n).forEach(([a, b], k) => { const lum = on.has(k + 1); h += `<path d="M${pos[a][0]} ${pos[a][1]}L${pos[b][0]} ${pos[b][1]}" stroke="${lum ? ORANGE : '#7fb8ae'}" stroke-width="${lum ? 4.5 : 2.5}" stroke-linecap="round"/>`; });
  pos.forEach(([x, y], k) => { h += `<circle cx="${x}" cy="${y}" r="26" fill="#fff" stroke="${C1}" stroke-width="3"/>` + T(x, y + 6, NOMS6[k], gras(17, ENCRE, MONO)); });
  return `<g>${h}</g>`;
}
const HOLM = [0.005, 0.005556, 0.00625, 0.007143, 0.008333, 0.01, 0.0125, 0.016667, 0.025, 0.05];
const L_HOLM = ['holm_decision <- function(p, alpha=0.05) {', '  m <- length(p)', '  ord <- order(p)', '  ps <- p[ord]', '  threshold <- alpha/(m-seq_len(m)+1)', '  reject_sorted <- logical(m)',
  '  for (i in seq_len(m)) {', '    if (ps[i] <= threshold[i]) reject_sorted[i] <- TRUE else break', '  }', '  reject <- logical(m); reject[ord] <- reject_sorted', '  data.frame(test=seq_len(m), p_value=p, reject=reject)', '}'];
const L_HS = ['holm_sidak_decision <- function(p, alpha=0.05) {', '  m <- length(p)', '  ord <- order(p)', '  ps <- p[ord]', '  remaining <- m-seq_len(m)+1', '  threshold <- 1-(1-alpha)^(1/remaining)',
  '  reject_sorted <- logical(m)', '  for (i in seq_len(m)) {', '    if (ps[i] <= threshold[i]) reject_sorted[i] <- TRUE else break', '  }', '  reject <- logical(m); reject[ord] <- reject_sorted', '  data.frame(test=seq_len(m), p_value=p, reject=reject)', '}'];
const L_TRIOS = 'trios <- apply(paires, 2, function(x) rbind(x[1], x[2], setdiff(noms_variables, x)), simplify=F)';
const SCRIPT5 = [
  [-1, '# Déjà rangés : p (10 p-valeurs), alpha, m, diabete'],
  [1, 'remaining <- m-seq_len(m)+1'], [1, 'threshold <- 1-(1-alpha)^(1/remaining)'], [1, 'reject_sorted <- logical(m)'], [1, 'for (i in seq_len(m)) {'], [1, '  if (ps[i] <= threshold[i]) reject_sorted[i] <- TRUE else break'], [1, '}'],
  [2, 'holm_decision <- function(p, alpha=0.05) { … }'], [2, 'holm_decision(p,alpha)$reject'],
  [3, 't(sapply(c(25, 50, 100, 200, 500), compute_power))'],
  [4, 'noms_variables <- names(diabete)'], [4, 'paires <- combn(noms_variables, 2)'],
  [5, L_TRIOS], [5, 'triplets <- do.call(cbind, trios)']
];
const panneau5 = script(SCRIPT5, r => [
  fait(r, 1) && H.champ('reject_sorted', 'TRUE TRUE puis FALSE', neuf(r, 1)),
  fait(r, 2) && H.champ('Holm', '2 tests rejetés', neuf(r, 2)),
  fait(r, 3) && H.champ('puissance', '0,32 … 0,9997', neuf(r, 3)),
  fait(r, 4) && H.champ('paires', '15 colonnes', neuf(r, 4)),
  fait(r, 5) && H.champ('triplets', '3 lignes × 60 colonnes', neuf(r, 5))]);

JEU.niveau('m1-n5', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: [PRE_P, ...L_CP, PRE_DIAB].join('\n') },
  description: 'Une boucle qui compare des p-valeurs à leurs seuils tour après tour, un calcul répété pour 5 tailles d\'échantillon, les 6 variables du tableau reliées par leurs 15 paires',
  astuce: 'Une boucle, sapply ou apply font le même calcul pour chaque valeur : écris le calcul une fois, R le répète.',
  panneau: panneau5,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Les tests répètent souvent un même calcul : pour chaque p-valeur, pour chaque taille d'échantillon, pour chaque <b>paire</b> de variables. Recopier la ligne 15 fois est long et source d'erreurs : on la fait <b>répéter</b> par R.
        <p>Ta mission, dans R :</p>
        <ul><li>comparer 10 p-valeurs, une par une, à des seuils qui changent (procédures de Holm), avec une <b>boucle</b> ;</li>
        <li>répéter un calcul de puissance pour 5 tailles d'échantillon en une ligne ;</li>
        <li>former les 15 paires des 6 variables du tableau diabète, puis, pour chaque paire, les autres variables.</li></ul>`,
      async scene(S, r) {
        if (!r.anim) { S.dessine(graphe()); return; }
        for (let k = 0; k <= 15; k++) { const g = S.dessine(graphe({ n: k })); await S.pause(90); if (k < 15) g.remove(); }
      } },

    { titre: 'La boucle : for',
      cours: [
        { texte: '<p>Préparer la boucle : <code>order(p)</code> donne les rangs des p-valeurs de la plus petite à la plus grande, <code>ps &lt;- p[ord]</code> les range dans cet ordre. <code>seq_len(m)</code> vaut 1, 2, …, m. Les seuils de Holm : α / m pour la plus petite, α / (m − 1) pour la suivante… jusqu\'à α.</p>',
          faire: 'Exécute.', action: { r: 'ord <- order(p)\nps <- p[ord]\nthreshold <- alpha/(m-seq_len(m)+1)\nthreshold' },
          apres: '<p>10 seuils : 0,005 0,00556 0,00625 … 0,025 0,05.</p>',
          scene: (S, c) => S.dessine(cases(PV, { x: 110, y: 100, cw: 70, ch: 46, taille: 13, nom: 'ps', fmt: v => String(v) }) + (c.fait ? cases(HOLM, { x: 110, y: 200, cw: 70, ch: 46, taille: 12, rangs: false, nom: 'threshold', fmt: v => String(v) }) : '')) },
        { texte: '<p><code>for (i in seq_len(m)) { … }</code> répète le corps : i vaut 1, puis 2, …, puis m. On prépare d\'abord <code>reject_sorted &lt;- logical(m)</code> (m fois FALSE), puis on remplit la case i à chaque tour. <code>break</code> arrête la boucle dès qu\'une p-valeur dépasse son seuil.</p>'
            + H.code(['for (i in seq_len(m)) {', '  if (ps[i] <= threshold[i]) reject_sorted[i] <- TRUE else break', '}']),
          faire: 'Exécute.',
          action: { r: 'ord <- order(p)\nps <- p[ord]\nthreshold <- alpha/(m-seq_len(m)+1)\nreject_sorted <- logical(m)\nfor (i in seq_len(m)) {\n  if (ps[i] <= threshold[i]) reject_sorted[i] <- TRUE else break\n}\nreject_sorted' },
          apres: '<p>Tour 1 : 0,0008 ≤ 0,005, TRUE. Tour 2 : 0,004 ≤ 0,00556, TRUE. Tour 3 : 0,009 &gt; 0,00625 : <code>break</code>, la boucle s\'arrête. Résultat : TRUE TRUE puis 8 FALSE.</p>',
          async scene(S, c) {
            S.dessine(cases(PV, { x: 110, y: 80, cw: 70, ch: 46, taille: 13, nom: 'ps', fmt: v => String(v) }) + cases(HOLM, { x: 110, y: 170, cw: 70, ch: 46, taille: 12, rangs: false, nom: 'threshold', fmt: v => String(v) }));
            const fin = [true, true, false, false, false, false, false, false, false, false];
            if (!c.fait) { S.dessine(cases(Array(10).fill(false), { x: 110, y: 260, cw: 70, ch: 46, rangs: false, nom: 'reject_sorted' })); return; }
            for (let k = c.anim ? 0 : 3; k <= 3; k++) {
              const g = S.dessine(cases(fin.map((v, j) => v && j < k), { x: 110, y: 260, cw: 70, ch: 46, rangs: false, nom: 'reject_sorted', on: k < 3 ? [k + 1] : [] }) + (k === 3 ? T(450, 345, 'tour 3 : 0.009 > 0.00625, break', gras(15, ORANGE, MONO)) : ''));
              if (k < 3) { await S.pause(550); g.remove(); }
            }
          } }
      ],
      q: { p: 'Même boucle avec les seuils de Holm-Šidák, déjà calculés dans <code>threshold</code>.', r: {
        depart: 'ord <- order(p)\nps <- p[ord]\nremaining <- m-seq_len(m)+1\nthreshold <- 1-(1-alpha)^(1/remaining)\nreject_sorted <- logical(m)\n___ (i in ___) {\n  if (ps[i] <= threshold[i]) reject_sorted[___] <- TRUE else break\n}\nreject_sorted',
        choix: [
          ['for', ['if', '<code>if</code> attend une condition : <code>i in …</code> n\'en est pas une, erreur de syntaxe.'], ['function', '<code>function</code> attend des arguments : erreur de syntaxe.']],
          ['seq_len(m)', ['m', 'Un seul tour, avec i = 10 : 0,62 &gt; 0,05, break. Tout reste FALSE.'], ['p', 'i prendrait les p-valeurs elles-mêmes (0,0008…) : ps[0.0008] est vide, et if refuse (argument is of length zero).']],
          ['i', ['1', 'Chaque tour écrit dans la case 1 : TRUE puis 9 FALSE.'], ['m', 'Chaque tour écrit dans la dernière case : 9 FALSE puis TRUE.']]
        ],
        indices: ['Le mot qui répète ; i parcourt 1, 2, …, m ; chaque tour remplit sa propre case.', 'for (i in seq_len(m)) { … reject_sorted[i] … }.'],
        valeurs: ['sum(reject_sorted)'],
        ex: 'TRUE TRUE puis 8 FALSE : les seuils de Šidák (0,00512, 0,00568, 0,00639…) donnent ici le même résultat que Holm.' } },
      scene: (S, r) => S.dessine(cases(PV, { x: 110, y: 100, cw: 70, ch: 46, taille: 13, nom: 'ps', fmt: v => String(v) }) + cases(r.repondu ? [true, true, false, false, false, false, false, false, false, false] : Array(10).fill(false), { x: 110, y: 200, cw: 70, ch: 46, rangs: false, nom: 'reject_sorted' })) },

    { titre: 'La boucle dans une fonction',
      cours: [
        { texte: '<p>Toute la procédure se range dans une fonction, qui renvoie un tableau de données ; <code>$reject</code> en garde la colonne des décisions. La version Šidák :</p>' + H.code(L_HS),
          faire: 'Exécute.', action: { r: L_HS.join('\n') + '\nholm_sidak_decision(p,alpha)$reject' },
          apres: '<p>TRUE TRUE puis 8 FALSE : les tests 1 et 2 sont rejetés. <code>reject[ord] &lt;- reject_sorted</code> remet les décisions dans l\'ordre de départ des p-valeurs.</p>',
          scene: (S, c) => S.dessine(fscene('holm_sidak_decision(p, alpha)', ['seuils de Šidák', 'for (i in seq_len(m)) { … break }', 'data.frame(test, p_value, reject)'], { entree: 'p : 10 p-valeurs', sortie: c.fait ? '$reject : TRUE TRUE FALSE …' : '?' })) }
      ],
      q: { p: 'Dans <code>holm_decision</code>, écris la ligne des seuils de Holm, α / (m − i + 1).', r: {
        depart: L_HOLM.join('\n').replace('  threshold <- alpha/(m-seq_len(m)+1)', '  ___') + '\nholm_decision(p,alpha)$reject',
        choix: [
          ['threshold <- alpha/(m-seq_len(m)+1)', ['threshold <- alpha/m-seq_len(m)+1', 'Sans parenthèses, R divise α par m puis retire i et ajoute 1 : seuls les deux premiers seuils restent positifs, et seul le 1er test est rejeté.'], ['threshold <- 1-(1-alpha)^(1/remaining)', 'C\'est le seuil de Šidák, et <code>remaining</code> n\'existe pas dans cette fonction : object \'remaining\' not found.']]
        ],
        indices: ['α divisé par le nombre de tests restants, m − i + 1, entre parenthèses.'],
        ex: 'Holm rejette aussi les tests 1 et 2.' } },
      scene: (S, r) => S.dessine(fscene('holm_decision(p, alpha)', ['threshold <- alpha/(m-seq_len(m)+1)', 'for (i in seq_len(m)) { … break }', 'data.frame(test, p_value, reject)'], { entree: 'p : 10 p-valeurs', sortie: r.repondu ? '$reject : TRUE TRUE FALSE …' : '?' })) },

    { titre: 'La boucle en une ligne : sapply',
      cours: [
        { texte: '<p><code>sapply(v, f)</code> applique la fonction f à <b>chaque</b> valeur de v et range les résultats côte à côte : c\'est la boucle en une ligne. Ici f est <code>compute_power</code> (déjà rangée) : pour une taille n, elle renvoie 3 nombres, n, le seuil d\'un test et sa puissance (le monde 4 t\'apprendra le calcul).</p>',
          faire: 'Exécute.', action: { r: 'sapply(c(25, 50, 100, 200, 500), compute_power)' },
          apres: '<p>Une colonne par valeur de n, 3 lignes : n, seuil, puissance. La puissance passe de 0,32 (n = 25) à 0,9997 (n = 500).</p>',
          scene: (S, c) => S.dessine(c.fait ? barres(['25', '50', '100', '200', '500'], [0.3230719, 0.4308216, 0.7036338, 0.9494082, 0.9997146], { x: 220, w: 460, max: 1, fmt: v => virg(v, 3), titre: 'puissance pour chaque n' }) : T(450, 200, 'Exécute pour voir les 5 calculs.', gras(17, GRIS))) }
      ],
      q: { p: 'Même calcul, mais avec une <b>ligne par taille n</b> : t( ) retourne le tableau (les lignes deviennent des colonnes).', r: {
        depart: 't(___(c(25, 50, 100, 200, 500), ___))',
        choix: [
          ['sapply', ['compute_power', '<code>compute_power</code> attend une seule taille n : avec 5 valeurs, son if refuse (the condition has length &gt; 1).'], ['apply', '<code>apply</code> travaille sur les lignes ou colonnes d\'une matrice : ici il manque des arguments.']],
          ['compute_power', ['compute_power()', 'Avec des parenthèses, R appelle la fonction tout de suite, sans n : argument "n" is missing.'], ['compute_power(n)', 'n n\'existe pas en dehors de la fonction : object \'n\' not found.']]
        ],
        indices: ['La fonction qui applique un calcul à chaque valeur ; on lui passe le nom de la fonction, sans parenthèses.', 'sapply(…, compute_power).'],
        ex: 'Une ligne par n : seuil 0,36 et puissance 0,32 pour n = 25 … seuil 0,232 et puissance 0,9997 pour n = 500.' } },
      scene: (S, r) => S.dessine(grille([[25, '0.360', '0.323'], [50, '0.320', '0.431'], [100, '0.280', '0.704'], [200, '0.250', '0.949'], [500, '0.232', '0.9997']].map(l => (r.repondu ? l : [l[0], '?', '?'])), { x: 230, y: 90, cw: 130, ch: 40, taille: 17, wNom: 50, lignes: ['[1,]', '[2,]', '[3,]', '[4,]', '[5,]'], cols: ['n', 'seuil', 'puissance'] })) },

    { titre: 'Toutes les paires : combn',
      cours: [
        { texte: '<p>Les 6 noms de variables du tableau diabète :</p>',
          faire: 'Exécute.', action: { r: 'noms_variables <- names(diabete)\nnoms_variables' },
          apres: '<p><code>combn(v, 2)</code> donne toutes les <b>paires</b> d\'éléments de v (combinations), sans ordre ni répétition, <b>une paire par colonne</b> : la 1re ligne porte le 1er nom, la 2e ligne le second. Avec 6 noms : 6 × 5 / 2 = 15 paires (les traits de la scène).</p>',
          scene: (S, c) => S.dessine(graphe({ n: c.fait ? 15 : 0 })) }
      ],
      q: { p: 'Range dans <code>paires</code> toutes les paires des 6 variables.', r: {
        depart: 'noms_variables <- names(diabete)\npaires <- ___(noms_variables, ___)\npaires',
        choix: [
          ['combn', ['rep', '<code>rep(noms_variables, 2)</code> recopie les 6 noms deux fois : 12 noms, pas des paires.'], ['table', '<code>table</code> compte des valeurs, il ne forme pas de paires.']],
          ['2', ['3', 'Des groupes de 3 : 20 triplets.'], ['6', 'Des groupes de 6 parmi 6 : un seul, toutes les variables.']]
        ],
        indices: ['Les combinaisons de 2 parmi les noms.', 'combn(noms_variables, 2).'],
        valeurs: ['ncol(paires)'],
        ex: '15 colonnes : C-D, C-H, C-Hy, C-I, C-S, D-H, … , I-S.' } },
      async scene(S, r) {
        if (!r.repondu) { S.dessine(graphe({ n: 0 })); return; }
        if (!r.anim) { S.dessine(graphe()); return; }
        for (let k = 1; k <= 15; k++) { const g = S.dessine(graphe({ n: k, on: [k] })); await S.pause(110); if (k < 15) g.remove(); }
      } },

    { titre: 'Un calcul par colonne : apply',
      cours: [
        { texte: '<p><code>apply(m, 2, f)</code> applique la fonction f à chaque <b>colonne</b> de la matrice m (2 = les colonnes ; 1 = les lignes). Appliquée à <code>paires</code>, f reçoit une paire <code>x</code> : <code>x[1]</code> et <code>x[2]</code> sont ses deux noms. <code>setdiff(noms_variables, x)</code> donne les 4 <b>autres</b> variables, et <code>rbind</code> empile en lignes.</p>',
          faire: 'Exécute.', action: { r: 'noms_variables <- names(diabete)\npaires <- combn(noms_variables, 2)\npaires' },
          apres: '<p>Pour la paire C-D, la fonction fabriquerait 4 colonnes (C, D, H), (C, D, Hy), (C, D, I), (C, D, S) : la paire, et une troisième variable.</p>',
          scene: (S, c) => S.dessine(grille([['C', 'C', 'C', 'C'], ['D', 'D', 'D', 'D'], ['H', 'Hy', 'I', 'S']], { x: 250, y: 120, cw: 90, ch: 50, taille: 18, wNom: 80, lignes: ['x[1]', 'x[2]', 'autres'], cols: ['[,1]', '[,2]', '[,3]', '[,4]'] }) + T(450, 320, 'pour la paire x = C, D', gras(16, ORANGE))) }
      ],
      q: { p: 'Fais-le pour les 15 paires d\'un coup, puis colle tous les résultats côte à côte dans <code>triplets</code>.', r: {
        depart: 'noms_variables <- names(diabete)\npaires <- combn(noms_variables, 2)\ntrios <- ___(paires, ___, function(x) rbind(x[1], x[2], setdiff(noms_variables, x)), simplify=F)\ntriplets <- do.call(cbind, trios)\ntriplets',
        choix: [
          ['apply', ['sapply', '<code>sapply</code> n\'a pas d\'argument « 2 » pour les colonnes : il prend 2 pour la fonction à appliquer et refuse (\'2\' is not a function).'], ['rbind', '<code>rbind</code> empile ses arguments, il n\'applique pas de fonction aux colonnes.']],
          ['2', ['1', '1 = les lignes : f recevrait 2 lignes de 15 noms, et R ne ferait que 2 calculs.'], ['3', 'Une matrice n\'a que 2 dimensions : \'MARGIN\' does not match dim(X).']]
        ],
        indices: ['La fonction qui applique f à chaque colonne d\'une matrice ; 2 pour les colonnes.', 'apply(paires, 2, …).'],
        valeurs: ['ncol(triplets)'],
        ex: '15 paires × 4 autres variables = 60 colonnes de 3 noms : chaque paire avec chaque variable de conditionnement possible (elles serviront au monde 11).' } },
      scene: (S, r) => S.dessine(graphe({ on: r.repondu ? [1] : [] }) + (r.repondu ? T(450, 375, 'triplets : 3 lignes × 60 colonnes', gras(16, ORANGE, MONO)) : '')) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais faire répéter un calcul par R : pour chaque valeur, chaque colonne, chaque paire. Le monde 1 est terminé : tu as la boîte à outils pour écrire des tests.'
        + H.cle('<code>reject_sorted &lt;- logical(m)</code> puis <code>for (i in seq_len(m)) { … reject_sorted[i] &lt;- … }</code> remplit une case par tour ; <code>break</code> arrête la boucle. '
          + '<code>sapply(v, f)</code> : un résultat par valeur de v (le nom de f sans parenthèses). <code>combn(v, 2)</code> : toutes les paires, une par colonne ; <code>apply(m, 2, function(x) …)</code> : un calcul par colonne (1 : par ligne).'),
      scene: (S) => rcons(S, ['> holm_decision(p,alpha)$reject', ' [1]  TRUE  TRUE FALSE FALSE FALSE FALSE FALSE FALSE FALSE FALSE', '> paires <- combn(noms_variables, 2)', '> ncol(paires)', '[1] 15'], { x: 60, y: 80, w: 780, taille: 15 }) }
  ]
});

/* FIN DES NIVEAUX */
})();
