/* Monde 5 · Tester une moyenne — tests Z et de Student, écrits en R.
   Niveau 2 : le NIVEAU MODÈLE de la version 2 de la matière (Dayan, 2026-12-07) : le jeu se suffit à lui-même (aucun renvoi
   aux supports du cours, que les étudiants n'ont pas) et tout passe par R : le joueur écrit, exécute et vérifie le test dans
   le vrai R de la page (r.js). Le panneau « Ton script » se remplit au fil des étapes : à la fin, le script complet.
   Progression (PROGRESSION-R.md) : les résumés (length, mean, sd) sont acquis depuis le monde 1, donc déjà écrits ;
   la p-valeur et la région critique sont en rappel (un menu pour l'expression entière) ; Student et t.test sont nouveaux
   (menus au mot près).
   Source (non affichée) : APD_S6b_Tests_parametriques_gaussiens, partie 2 (test de Student à un échantillon, calcul explicite) ;
   APD_S5a, partie 6 (t.test, décision avec if). Données de S6b : set.seed(31) ; x <- rnorm(30, mean = 10.7, sd = 2).
   Vérifié avec Rscript 4.6.1 : n = 30, m = 10,70986, s = 1,826114, t_obs = 2,129144, qt(0,975 ; 29) = 2,04523,
   p = 0,04185874 ; t.test(x, mu = 10) : t = 2.1291, df = 29, p-value = 0.04186.

   Niveaux 1, 3 et 4 (même structure que le modèle ; chaque niveau a son commentaire de tête plus bas) :
   m5-n1 · σ connu, le test Z à la main (APD_S6b partie 1) ; m5-n3 · unilatéral ou bilatéral (S6b parties 1-2, S5a partie 6) ;
   m5-n4 · une fonction de test (APD_S7 : test_variance_mu_connue, recopiée telle quelle).
   Code (Dayan, 2026-12-08) : uniquement le code des notebooks, tel quel (mêmes noms : m_hat, sigma_hat, u, p_value, rejet_H0…) ;
   la p-valeur de Student à la main (pt) n'y figure pas : elle est lue dans la sortie de t.test.
   L'aide nuage() est généralisée (données, repère et valeur de H0 en option) : m5-n2 l'appelle sans option, inchangé. */
(() => {
const { D, H } = JEU;
const ROSE = '#be185d', VERT = '#157347', ROUGE = '#b42318', BLEU = '#2554c7', GRIS = '#55607a';

/* les 30 valeurs, arrondies, pour DESSINER seulement (les calculs sont faits par R sur les vraies valeurs) */
const XS = [10.81, 10.33, 13.89, 12.63, 13.71, 9.81, 11.48, 12.54, 8.15, 9.24, 8.56, 10.03, 11.04, 8.61, 8.72, 8.86, 10.61, 12.41, 10.77, 8.85, 7.41, 10.3, 11.94, 12.22, 10.46, 10.85, 15.38, 10.74, 10.33, 10.62];
const VAL = { m: 10.70986, s: 1.826114, t_obs: 2.129144, t_crit: 2.04523, p_valeur: 0.04185874 };
/* les données, et les résumés déjà connus (acquis depuis le monde 1, écrits en tête du script) */
const PRELUDE = 'alpha <- 0.05\nset.seed(31)\nx <- rnorm(30, mean = 10.7, sd = 2)\nn <- length(x)\nm_hat <- mean(x)\nsigma_hat <- sqrt(var(x))';
const virg = (v, d = 3) => String(Math.round(v * 10 ** d) / 10 ** d).replace('.', ',');

/* --- scène 1 : les 30 mesures sur un axe, la valeur de H0 et la moyenne --- */
const RX = APD.repere({ x: 70, y: 40, w: 760, h: 250, de: 7, a: 16, ymax: 1, grad: [7, 8, 9, 10, 11, 12, 13, 14, 15, 16], titre: 'valeurs mesurées' });
async function nuage(S, o = {}) {   // options : xs (valeurs), R (repère), h0 (valeur de H0) ; sans option, les données de m5-n2
  const xs = o.xs || XS, RR = o.R || RX, h0 = o.h0 ?? 10;
  const piles = {};
  let h = RR.svg;
  const pts = xs.map(v => { const b = Math.round(v * 2) / 2; piles[b] = (piles[b] || 0) + 1; return [RR.X(v), RR.base - 13 - (piles[b] - 1) * 22]; });
  h += `<path d="M${RR.X(h0)} ${RR.base}V${RR.base - 220}" stroke="${VERT}" stroke-width="3" stroke-dasharray="7 6"/>`
    + D.txt(RR.X(h0), RR.base - 228, `H₀ : m = ${String(h0).replace('.', ',')}`, `font-size="16" font-weight="800" fill="${VERT}"`);
  const g = S.dessine(`<g>${h}<g class="pts">${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#fbcfe8" stroke="${ROSE}" stroke-width="2.5"/>`).join('')}</g></g>`);
  if (o.anim) { const c = [...g.querySelectorAll('circle')]; c.forEach(e => e.setAttribute('opacity', 0)); for (const e of c) { await S.pause(35); e.setAttribute('opacity', 1); } }
  if (o.m != null) {
    const xm = RR.X(o.m);
    const mg = S.dessine(`<g><path d="M${xm} ${RR.base}V${RR.base - 190}" stroke="${BLEU}" stroke-width="3.5"/><path d="M${xm} ${RR.base - 4}l-9 -16h18z" fill="${BLEU}"/>`
      + D.txt(xm + 12, RR.base - 196, `m = mean(x) = ${virg(o.m, 2)}`, `font-size="16" font-weight="800" fill="${BLEU}" text-anchor="start"`) + '</g>');
    if (o.anim) await S.apparait(mg, 400);
  }
}

/* --- scène 2 : la loi de T sous H0 (Student à 29 ddl), la statistique, la zone de rejet, la p-valeur --- */
const RT = APD.repere({ x: 60, y: 34, w: 780, h: 262, de: -4.2, a: 4.2, ymax: 0.42, grad: [-4, -3, -2, -1, 0, 1, 2, 3, 4], titre: 'valeurs de T si H₀ est vraie' });
const fT = v => APD.loi.dt(v, 29), fN = v => APD.loi.dnorm(v);
async function student(S, o = {}) {
  let h = RT.svg;
  if (o.crit != null) {
    const c = Math.abs(o.crit);
    h += RT.aire(fT, c, 4.2, { couleur: ROUGE, opacite: 0.45 }) + RT.aire(fT, -4.2, -c, { couleur: ROUGE, opacite: 0.45 })
      + RT.marque(c, { label: `t_crit = ${virg(c)}`, couleur: ROUGE, haut: 200, dx: 34 }) + RT.marque(-c, { label: `−${virg(c)}`, couleur: ROUGE, haut: 200 })
      + D.txt(RT.X(3.45), RT.base - 40, `${virg(o.alpha != null ? o.alpha / 2 * 100 : 2.5, 1)} %`, `font-size="15" font-weight="800" fill="${ROUGE}"`)
      + D.txt(RT.X(-3.45), RT.base - 40, `${virg(o.alpha != null ? o.alpha / 2 * 100 : 2.5, 1)} %`, `font-size="15" font-weight="800" fill="${ROUGE}"`)
      + D.txt(RT.X(0), RT.base - 120, 'on conserve H₀', `font-size="16" font-weight="800" fill="${VERT}"`)
      + D.txt(RT.X(3.4), RT.base - 118, 'rejet', `font-size="15" font-weight="800" fill="${ROUGE}"`) + D.txt(RT.X(-3.4), RT.base - 118, 'rejet', `font-size="15" font-weight="800" fill="${ROUGE}"`);
  }
  if (o.p != null && o.t != null) {
    const t = Math.abs(o.t);
    h += RT.aire(fT, t, 4.2, { couleur: '#7c3aed', opacite: 0.55 }) + RT.aire(fT, -4.2, -t, { couleur: '#7c3aed', opacite: 0.55 })
      + D.txt(RT.X(t) + 16, RT.base - 150, `p = 2 × ${virg(o.p / 2, 4)} = ${virg(o.p, 4)}`, 'font-size="16" font-weight="800" fill="#7c3aed" text-anchor="start"');
  }
  if (o.aires) {   // pt(2) à gauche, lower.tail = FALSE à droite
    h += RT.aire(fT, -4.2, 2, { couleur: BLEU, opacite: 0.3 }) + RT.aire(fT, 2, 4.2, { couleur: ROUGE, opacite: 0.55 })
      + RT.marque(2, { label: 'q = 2', haut: 210 })
      + D.txt(RT.X(-0.6), RT.base - 60, o.aires.g != null ? `pt(2, 29) = ${virg(o.aires.g, 4)}` : 'aire à gauche', `font-size="16" font-weight="800" fill="${BLEU}"`)
      + D.txt(RT.X(3.15), RT.base - 70, o.aires.d != null ? `${virg(o.aires.d, 4)}` : 'à droite', `font-size="16" font-weight="800" fill="${ROUGE}"`)
      + D.txt(RT.X(3.15), RT.base - 50, 'lower.tail = FALSE', `font-size="13" font-weight="700" fill="${ROUGE}"`);
  }
  if (o.normale) h += RT.courbe(fN, { couleur: GRIS, pointille: true, ep: 2.5 }) + D.txt(RT.X(1.55), RT.Y(0.36), 'N(0, 1)', `font-size="15" font-weight="800" fill="${GRIS}"`);
  if (o.loi !== false) h += RT.courbe(fT, { couleur: ROSE, ep: 3.5 }) + (o.normale ? D.txt(RT.X(-1.75), RT.Y(0.33), 'Student, 29 ddl', `font-size="15" font-weight="800" fill="${ROSE}"`) : '');
  const g = S.dessine(`<g>${h}</g>`);
  if (o.t != null) {
    const xt = RT.X(Math.max(-4.1, Math.min(4.1, o.t)));
    const tg = S.dessine(`<g><path d="M${xt} ${RT.base}V${RT.base - 236}" stroke="#1b2440" stroke-width="3.5"/><path d="M${xt} ${RT.base - 4}l-9 -16h18z" fill="#1b2440"/>`
      + D.txt(xt + (o.t > 3 ? -10 : 10), RT.base - 242, `t_obs = ${virg(o.t)}`, `font-size="17" font-weight="800" fill="#1b2440" text-anchor="${o.t > 3 ? 'end' : 'start'}"`) + '</g>');
    if (o.anim) {
      const x0 = RT.X(0);
      await S.tween(900, k => tg.setAttribute('transform', `translate(${(x0 - xt) * (1 - k)} 0)`));
    }
  } else if (o.anim) await S.apparait(g, 350);
}
/* la sortie de t.test, dessinée comme une console, une ligne surlignée */
const SORTIE_TTEST = ['> t.test(x, mu = 10, alternative = "two.sided")', '', '        One Sample t-test', '', 'data:  x', 't = 2.1291, df = 29, p-value = 0.04186',
  'alternative hypothesis: true mean is not equal to 10', '95 percent confidence interval:', ' 10.02798 11.39174', 'sample estimates:', 'mean of x ', ' 10.70986 '];
function sortieTtest(S, ligne, zone) {
  S.dessine(APD.console({ x: 40, y: 14, w: 820, lignes: SORTIE_TTEST, titre: 'Console R', taille: 15 }));
  if (ligne == null) return;
  const y = 14 + 50 + ligne * 21, [x0, w] = zone || [52, 790];
  S.dessine(`<rect x="${x0}" y="${y - 16}" width="${w}" height="22" rx="6" fill="#facc15" opacity=".35"/>`);
}

/* =====================================================================================================================
   Aides communes aux niveaux 1, 3 et 4 (le niveau 2 garde les siennes, plus haut)
   ===================================================================================================================== */
const VIOLET = '#7c3aed', ENCRE = '#1b2440', PALE = '#9aa6bd';
const fN0 = v => APD.loi.dnorm(v);
/* densité générique : o = { R, f, zones: [[u, v, couleur, opacité], …], marques: [{ v, label, couleur, haut, dx }], courbes: [{ f, couleur, pointille }],
   textes: [[v, densité, 'texte', couleur], …], t (statistique observée), tnom, couleur, anim } */
async function cloche(S, o = {}) {
  const R = o.R || RT, f = o.f || fT;
  let h = R.svg;
  (o.zones || []).forEach(([u, v, c, op]) => { h += R.aire(f, u, v, { couleur: c || ROUGE, opacite: op ?? 0.45 }); });
  (o.marques || []).forEach(k => { h += R.marque(k.v, { label: k.label, couleur: k.couleur || ROUGE, haut: k.haut ?? 200, dx: k.dx || 0 }); });
  (o.courbes || []).forEach(c => { h += R.courbe(c.f, { couleur: c.couleur || GRIS, pointille: c.pointille, ep: c.ep || 2.5 }); });
  if (o.loi !== false) h += R.courbe(f, { couleur: o.couleur || ROSE, ep: 3.5 });
  (o.textes || []).forEach(([v, d, t, c]) => { h += R.texte(v, d, t, `font-size="15" font-weight="800" fill="${c || ENCRE}" stroke="#fff" stroke-width="4" paint-order="stroke"`); });
  const g = S.dessine(`<g>${h}</g>`);
  if (o.t != null) {
    const xt = R.X(Math.max(R.de + 0.1, Math.min(R.a - 0.1, o.t))), fin = o.t > R.a - (R.a - R.de) * 0.2;
    const tg = S.dessine(`<g><path d="M${xt} ${R.base}V${R.base - 236}" stroke="${ENCRE}" stroke-width="3.5"/><path d="M${xt} ${R.base - 4}l-9 -16h18z" fill="${ENCRE}"/>`
      + D.txt(xt + (fin ? -10 : 10), R.base - 242, `${o.tnom || 't_obs'} = ${virg(o.t)}`, `font-size="17" font-weight="800" fill="${ENCRE}" text-anchor="${fin ? 'end' : 'start'}"`) + '</g>');
    if (o.anim) { const x0 = R.X(0); await S.tween(900, k => tg.setAttribute('transform', `translate(${(x0 - xt) * (1 - k)} 0)`)); }
  } else if (o.anim) await S.apparait(g, 350);
}
/* une sortie de R dessinée comme une console, une ligne surlignée (ligne : index dans lignes) */
function consoleR(S, lignes, ligne, titre = 'Console R') {
  S.dessine(APD.console({ x: 40, y: 14, w: 820, lignes, titre, taille: 15 }));
  if (ligne == null) return;
  S.dessine(`<rect x="52" y="${14 + 50 + ligne * 21 - 16}" width="796" height="22" rx="6" fill="#facc15" opacity=".35"/>`);
}
/* panneau « Ton script » : script = [[étape, ligne], …] (étape −1 : déjà connu) ; champs = [[étape, nom, valeur], …] */
const panneauScript = (script, champs, titre, sous) => r => {
  const lignes = script.filter(([k]) => fait(r, k)).map(([, l]) => l);
  const neuves = script.filter(([k]) => r.i === k && r.repondu).length;
  const nb = champs.filter(([k]) => k < 0 || fait(r, k)).map(([k, nom, val]) => H.champ(nom, val, r.i === k ? 'new' : ''));
  return H.code(lignes, neuves ? lignes.length - 1 : -1) + H.env('data', titre, sous, nb.join(''));
};

/* =====================================================================================================================
   Niveau 1 · σ connu : le test Z à la main.
   Source (non affichée) : APD_S6b_Tests_parametriques_gaussiens, partie 1 (test sur m, σ connu : règles unilatérales et bilatérale,
   u_α = −u_{1−α} ; exemple bilatéral n = 40, m0 = 10, σ = 2, set.seed(30), x <- rnorm(n, mean = 10.8, sd = sigma), seuil
   sigma / sqrt(n) * qnorm(1 - alpha/2) ; p-valeur 2 * (1 - pnorm(abs(z))) ; fonctions mean, qnorm, pnorm « notamment pour β »).
   Vérifié avec Rscript 4.6.1 : m = 10,38166 ; σ/√n = 0,3162278 ; z = 1,206929 ; qnorm(0,975) = 1,959964 (0,95 : 1,644854 ;
   0,995 : 2,575829) ; seuil = 0,619795, bornes 9,380205 et 10,619795 ; p = 0,2274594 (une queue 0,1137297).
   Erreur des supports : la sortie affichée (moyenne 9,8433115, z = −0,4954925, p = 0,6202525) ne correspond pas au code
   (cellule exécutée sans repasser par set.seed(30)) ; le jeu donne les valeurs du code. La décision (conserver H0) est la même.
   Progression : résumés, normale (qnorm, pnorm, lower.tail), hypothèses : acquis (déjà écrits) ; seuil et p-valeur : rappel
   (un menu par expression) ; brique z nouvelle : statistique au mot près, quantile d'ordre 1 − α/2 au mot près.
   ===================================================================================================================== */
const XS1 = [8.22, 10.10, 9.76, 13.35, 14.45, 7.78, 11.02, 9.28, 9.46, 11.35, 8.75, 7.16, 9.46, 10.68, 12.56, 11.34, 10.76, 9.75, 7.98, 7.13,
  10.48, 12.31, 8.98, 12.40, 13.78, 8.61, 9.73, 7.96, 8.31, 11.26, 7.35, 12.03, 12.25, 10.72, 11.23, 14.34, 11.24, 11.86, 15.14, 4.93];
const VAL1 = { m: 10.38166, se: 0.3162278, z: 1.206929, z_crit: 1.959964, seuil: 0.619795, binf: 9.380205, bsup: 10.619795, p: 0.2274594 };
const PRELUDE1 = 'set.seed(30)\nalpha <- 0.05\nn <- 40\nm0 <- 10\nsigma <- 2\nx <- rnorm(n, mean = 10.8, sd = sigma)\nm_hat <- mean(x)';
const RX1 = APD.repere({ x: 70, y: 40, w: 760, h: 250, de: 4, a: 16, ymax: 1, grad: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], titre: 'valeurs mesurées' });
const RZ = APD.repere({ x: 60, y: 34, w: 780, h: 262, de: -4.2, a: 4.2, ymax: 0.42, grad: [-4, -3, -2, -1, 0, 1, 2, 3, 4], titre: 'valeurs de Z si H₀ est vraie' });
const RM1 = APD.repere({ x: 70, y: 40, w: 760, h: 250, de: 4, a: 16, ymax: 1.35, grad: [4, 6, 8, 10, 12, 14, 16], titre: 'valeurs' });

/* Z sous H0 : zone de rejet bilatérale (c), p-valeur (p), statistique (z) */
function normaleZ(S, o = {}) {
  const zones = [], marques = [], textes = [];
  if (o.crit != null) {
    const c = Math.abs(o.crit), a = o.alpha ?? 0.05;
    zones.push([c, 4.2], [-4.2, -c]);
    marques.push({ v: c, label: `u = ${virg(c, 2)}`, haut: 200, dx: 30 }, { v: -c, label: `−${virg(c, 2)}`, haut: 200 });
    textes.push([3.5, 0.045, `${virg(a / 2 * 100, 1)} %`, ROUGE], [-3.5, 0.045, `${virg(a / 2 * 100, 1)} %`, ROUGE], [0, 0.2, 'on conserve H₀', VERT]);
  }
  if (o.p != null && o.z != null) {
    const z = Math.abs(o.z);
    zones.push([z, 4.2, VIOLET, 0.5], [-4.2, -z, VIOLET, 0.5]);
    textes.push([2.75, 0.3, `p = ${virg(o.p, 4)}`, VIOLET]);
  }
  return cloche(S, { R: RZ, f: fN0, zones, marques, textes, t: o.z, tnom: 'z', anim: o.anim });
}
/* une mesure seule (σ = 2) contre la moyenne de 40 mesures (σ/√n) */
function deuxEchelles(S, c) {
  const f1 = v => APD.loi.dnorm(v, 10, 2), f2 = v => APD.loi.dnorm(v, 10, VAL1.se), voir2 = c.choix === 1 || c.vus?.has(1);
  let h = RM1.svg + RM1.courbe(f1, { couleur: c.choix === 0 ? BLEU : GRIS, ep: c.choix === 0 ? 3.5 : 2.5, pointille: c.choix !== 0 })
    + D.txt(RM1.X(14.2), RM1.Y(0.17), 'une mesure : σ = 2', `font-size="15" font-weight="800" fill="${c.choix === 0 ? BLEU : GRIS}"`);
  if (voir2) h += RM1.courbe(f2, { couleur: ROSE, ep: 3.5 }) + D.txt(RM1.X(11.3), RM1.Y(1.15), 'la moyenne m̂ de 40 mesures : σ/√n ≈ 0,32', `font-size="15" font-weight="800" fill="${ROSE}" text-anchor="start"`);
  const g = S.dessine(`<g>${h}</g>`);
  if (c.anim) return S.apparait(g, 350);
}
/* l'axe des valeurs de m̂ : trois zones cliquables (rejG, acc, rejD) et la moyenne observée */
function axeM(S, o = {}) {
  const x0 = 70, w = 760, de = 9, a = 11, y = 270, X = v => x0 + (v - de) / (a - de) * w;
  const zone = (u, v, c, k, t) => `<g data-k="${k}"><rect x="${X(u).toFixed(1)}" y="${y - 170}" width="${(X(v) - X(u)).toFixed(1)}" height="170" fill="${c}" fill-opacity="${o.vu === k ? 0.32 : 0.13}" stroke="${c}" stroke-width="${o.vu === k ? 3 : 1.5}"/>`
    + D.txt((X(u) + X(v)) / 2, y - 140, t, `font-size="16" font-weight="800" fill="${c}"`) + '</g>';
  let h = zone(de, VAL1.binf, ROUGE, 'rejG', 'rejet') + zone(VAL1.binf, VAL1.bsup, VERT, 'acc', 'on conserve H₀') + zone(VAL1.bsup, a, ROUGE, 'rejD', 'rejet')
    + `<path d="M${x0 - 10} ${y}H${x0 + w + 10}" stroke="${GRIS}" stroke-width="2"/>`
    + [[9, '9'], [VAL1.binf, '9,380'], [10, 'm₀ = 10'], [VAL1.bsup, '10,620'], [11, '11']].map(([v, t]) => `<path d="M${X(v)} ${y}v8" stroke="${GRIS}" stroke-width="2"/>` + D.txt(X(v), y + 26, t, 'font-size="14" font-weight="700" fill="#33415f"')).join('')
    + D.txt(450, y + 54, 'valeur de m̂, la moyenne des 40 mesures', `font-size="14" font-weight="800" fill="${GRIS}"`);
  if (o.obs) h += `<path d="M${X(VAL1.m)} ${y}V${y - 196}" stroke="${BLEU}" stroke-width="3.5"/><path d="M${X(VAL1.m)} ${y - 4}l-9 -16h18z" fill="${BLEU}"/>`
    + D.txt(X(VAL1.m) + 10, y - 200, 'm̂ = 10,38', `font-size="16" font-weight="800" fill="${BLEU}" text-anchor="start"`);
  S.dessine(`<g>${h}</g>`);
}
/* loi de m̂ si H0 est vraie (m = 10) et si m = 10,8 ; o.beta : la part qui tombe dans la zone verte */
function deuxLoisM(S, o = {}) {
  const f0 = v => APD.loi.dnorm(v, 10, VAL1.se), f1 = v => APD.loi.dnorm(v, 10.8, VAL1.se);
  const R = APD.repere({ x: 60, y: 50, w: 780, h: 250, de: 8.8, a: 12, ymax: 1.45, grad: [[9, '9'], [VAL1.binf, '9,38'], [10, '10'], [VAL1.bsup, '10,62'], [10.8, '10,8'], [11.5, '11,5']], titre: 'valeur de m̂' });
  let h = `<rect x="${R.X(VAL1.binf)}" y="${R.base - 250}" width="${R.X(VAL1.bsup) - R.X(VAL1.binf)}" height="250" fill="${VERT}" opacity=".07"/>` + R.svg;
  if (o.beta) h += R.aire(f1, VAL1.binf, VAL1.bsup, { couleur: VERT, opacite: 0.45 });
  h += R.courbe(f0, { couleur: GRIS, pointille: true }) + R.courbe(f1, { couleur: ROSE, ep: 3.5 })
    + R.marque(VAL1.binf, { couleur: ROUGE, haut: 250 }) + R.marque(VAL1.bsup, { couleur: ROUGE, haut: 250 })
    + R.texte(9.55, 1.36, 'si m = 10 (H₀)', `font-size="14" font-weight="800" fill="${GRIS}"`) + R.texte(11.4, 1.36, 'si m = 10,8 (la vérité)', `font-size="14" font-weight="800" fill="${ROSE}"`)
    + (o.beta ? R.texte(10.42, 0.45, 'β', `font-size="24" font-weight="900" fill="${VERT}"`) : '');
  const g = S.dessine(`<g>${h}</g>`);
  if (o.anim) return S.apparait(g, 400);
}

const SCRIPT1 = [
  [-1, '# 1. Les données et l\'énoncé (déjà connu)'], [-1, 'set.seed(30)'], [-1, 'alpha <- 0.05'], [-1, 'n <- 40'], [-1, 'm0 <- 10'], [-1, 'sigma <- 2'],
  [-1, 'x <- rnorm(n, mean = 10.8, sd = sigma)'], [-1, 'm_hat <- mean(x)'],
  [1, '# 2. La statistique Z'], [1, 'z <- (m_hat - m0) / (sigma / sqrt(n))'],
  [2, '# 3. La valeur critique'], [2, 'u <- qnorm(1 - alpha/2)'],
  [3, '# 4. La règle, sur m_hat'], [3, 'seuil <- sigma / sqrt(n) * u'], [3, 'rejet_H0 = abs(m_hat - m0) > seuil'],
  [4, '# 5. La p-valeur'], [4, 'p_value <- 2 * (1 - pnorm(abs(z)))'],
  [5, 'c(z = z, p_value = p_value)']
];
const DEB1 = 'n <- 40\nm0 <- 10\nsigma <- 2\nm_hat <- mean(x)';
const DEB1Z = DEB1 + '\nz <- (m_hat - m0) / (sigma / sqrt(n))';

JEU.niveau('m5-n1', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE1 },
  description: 'Les 40 mesures sur un axe, la loi normale centrée réduite avec la statistique Z, la zone de rejet et la p-valeur, puis la région critique sur la moyenne',
  astuce: 'Choisis le code dans les menus : il tourne pour de vrai dans R (▶ Exécuter, gratuit). Seul « Vérifier » compte. À droite, ton script se construit.',
  panneau: panneauScript(SCRIPT1, [[-1, 'n, m_hat, σ', '40 ; 10,38 ; 2'], [1, 'z', '1,207'], [2, 'u', '1,960'], [3, 'seuil, rejet_H0', '0,620 ; FALSE'], [4, 'p_value', '0,2275']],
    'Le test', 'H₀ : m = 10 · H₁ : m ≠ 10 · α = 5 %'),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `On a mesuré <b>40 valeurs</b>, rangées dans R dans un vecteur nommé <code>x</code>. Cette fois, l'écart-type de la population est <b>connu</b> : l'énoncé donne <b>σ = 2</b> (par exemple, la précision garantie par le fabricant de l'appareil).
        <p>Question : la <b>moyenne théorique m</b> vaut-elle <b>10</b> ?</p>
        ${APD.f('H<sub>0</sub> : m = 10 &nbsp; contre &nbsp; H<sub>1</sub> : m ≠ 10, &nbsp; au risque α = 5 %')}
        <p>Ta mission : <b>écrire ce test dans R, à la main</b> : la statistique, la valeur critique, la p-valeur, la décision. R n'a pas de fonction toute faite pour ce test : à l'examen, c'est toi qui l'écris.</p>
        <p>Ton script commence par ce que tu sais déjà faire : la taille <code>n</code>, la moyenne <code>m_hat</code> (le trait bleu), et les nombres de l'énoncé, après la ligne qui a tiré les mesures. Ces lignes sont déjà écrites, à droite.</p>`,
      scene: (S, r) => nuage(S, { xs: XS1, R: RX1, m: VAL1.m, anim: r.anim }) },

    { titre: 'La statistique Z',
      cours: [
        { texte: '<p>Pour décider, on compare la moyenne observée m̂ à m₀ = 10. Mais de combien m̂ peut-elle s\'écarter de 10 par simple hasard ?</p>'
            + '<p>Une moyenne de n mesures varie beaucoup moins qu\'une mesure seule. Son écart-type s\'appelle l\'<b>erreur-type</b> (standard error) :</p>'
            + APD.f(`écart-type de m̂ = ${APD.frac('σ', APD.rac('n'))}`),
          faire: 'Compare les deux courbes.', action: { bascule: ['Une mesure seule', 'La moyenne de 40 mesures'] },
          apres: ['<p>Une mesure seule varie avec l\'écart-type σ = 2 : la courbe est large et plate.</p>',
            '<p>La moyenne de 40 mesures, si H₀ est vraie, varie avec σ/√40 ≈ 0,32 seulement : sa courbe est étroite, serrée autour de 10.</p>'],
          scene: (S, c) => deuxEchelles(S, c) },
        { texte: '<p>La <b>statistique Z</b> mesure l\'écart entre m̂ et m₀ en nombre d\'erreurs-types :</p>'
            + APD.f(`Z = ${APD.frac('m̂ − m<sub>0</sub>', `σ / ${APD.rac('n')}`)}`)
            + H.def('Théorème.', 'Si les mesures suivent une loi normale et si H₀ : m = m₀ est vraie, Z suit la loi <b>normale centrée réduite N(0, 1)</b>, quels que soient m₀, σ et n.')
            + H.table(['Maths', 'R'], [['m̂', '<code>m_hat</code>'], ['m₀', '<code>m0</code>'], ['σ, donné par l\'énoncé', '<code>sigma</code>'], [APD.rac('n'), '<code>sqrt(n)</code>']]),
          faire: 'Exécute.', action: { r: '(m_hat - m0) / (sigma / sqrt(n))', lignes: 1 },
          apres: '<p>La moyenne observée est à ≈ 1,21 erreur-type au-dessus de 10. Est-ce beaucoup pour une loi N(0, 1) ?</p>',
          scene: (S, c) => normaleZ(S, { z: c.fait ? VAL1.z : null, anim: c.anim }) }
      ],
      q: { p: 'Complète la statistique <code>z</code> du test.', r: {
        depart: DEB1 + '\nz <- ___ / (___ / ___)\nz',
        choix: [
          ['(m_hat - m0)', ['m_hat - m0', 'Sans parenthèses, R divise d\'abord m0 par l\'erreur-type, puis soustrait : R trouve −21,24, pas une statistique.'],
            ['(m0 - m_hat)', 'L\'ordre compte : on écrit (moyenne observée − valeur de H₀). (m0 − m) donne −1,21, le signe à l\'envers : faux dès que le test a un sens (niveau 3).']],
          ['sigma', ['sd(x)', 'sd(x) est l\'écart-type estimé sur les données (2,27). Ici σ est connu, donné par l\'énoncé : on utilise sigma. Avec sd(x), R trouve 1,07.'],
            ['sigma^2', 'σ² est la variance. L\'erreur-type s\'écrit avec l\'écart-type σ : R trouverait 0,60.']],
          ['sqrt(n)', ['n', 'Il faut la racine de n : avec n, R trouve 7,63.'], ['sqrt(n - 1)', 'σ est connu, rien n\'est estimé : c\'est √n. Avec √(n − 1), R trouve 1,19.']]
        ],
        indices: ['Au numérateur : l\'écart entre la moyenne observée et m0, entre parenthèses.', 'Au dénominateur : l\'erreur-type σ/√n, avec le σ donné par l\'énoncé.'],
        valeurs: ['z'],
        ex: 'z ≈ 1,207 : la moyenne observée est à 1,21 erreur-type au-dessus de 10. Assez loin pour rejeter H₀ ? La loi N(0, 1) va le dire.' } },
      scene: (S, r) => normaleZ(S, { z: r.R.z ?? (r.repondu ? VAL1.z : null), anim: r.anim && r.R.z != null }) },

    { titre: 'La valeur critique : qnorm',
      cours: [
        { texte: '<p>Le test est <b>bilatéral</b> (H₁ : m ≠ 10) : on rejette H₀ si Z est trop loin de 0, d\'un côté <b>ou</b> de l\'autre. On partage α : α/2 à gauche, α/2 à droite.</p>'
            + '<p>La frontière de droite est le <b>quantile</b> d\'ordre 1 − α/2 de N(0, 1) : elle laisse 1 − α/2 de l\'aire à sa gauche. Tu connais la fonction des quantiles de la loi normale :</p>'
            + APD.r(['qnorm(1 - alpha/2)']),
          faire: 'Exécute, puis essaie 0.10 et 0.01.', action: { r: 'alpha <- ___\nu <- qnorm(1 - alpha/2)\nu', choix: [['0.05', '0.10', '0.01']], valeurs: ['u', 'alpha'] },
          apres: '<p>α = 5 % : u ≈ 1,96. Avec α = 10 %, la frontière se rapproche (1,64) ; avec 1 %, elle s\'éloigne (2,58).</p><p>Règle, comme au monde 4 : on rejette H₀ si <b>|z| &gt; u</b>.</p>',
          scene: (S, c) => normaleZ(S, { crit: c.R.u ?? (c.fait ? VAL1.z_crit : null), alpha: c.R.alpha ?? 0.05, anim: c.anim }) }
      ],
      q: { p: 'Complète la valeur critique <code>u</code> du test bilatéral.', r: {
        depart: DEB1Z + '\nu <- qnorm(___)\nu',
        choix: [
          ['1 - alpha/2', ['1 - alpha', 'Bilatéral : α est partagé entre les deux queues, donc 1 − α/2. Avec 1 − α, R trouve 1,64 : la frontière d\'un test unilatéral.'],
            ['alpha/2', 'qnorm(alpha/2) donne la frontière de gauche, −1,96 : la règle |z| &gt; u utilise celle de droite.']]
        ],
        indices: ['La frontière de droite laisse α/2 de l\'aire au-delà, donc 1 − α/2 à sa gauche.'],
        valeurs: ['u'],
        ex: 'u ≈ 1,96 et |z| = 1,207 &lt; 1,96 : z reste dans la zone verte. Au risque 5 %, on conserve H₀.' } },
      scene: (S, r) => normaleZ(S, { z: VAL1.z, crit: r.R.u ?? (r.repondu ? VAL1.z_crit : null), anim: r.anim && r.R.u != null }) },

    { titre: 'La région critique, sur m̂',
      cours: [
        { texte: '<p>La même règle peut s\'écrire directement sur la moyenne : |z| &gt; u revient à</p>'
            + APD.f(`|m̂ − m<sub>0</sub>| &gt; ${APD.frac('σ', APD.rac('n'))} × u<sub>1−α/2</sub>`)
            + '<p>u<sub>1−α/2</sub> est le quantile <code>u</code>. Le membre de droite est le <b>seuil</b>. Les valeurs de m̂ qui font rejeter H₀ forment la <b>région critique</b> (critical region).</p>',
          faire: 'Exécute.', action: { r: 'u <- qnorm(1 - alpha/2)\nseuil <- sigma / sqrt(n) * u\nseuil', valeurs: ['seuil'] },
          apres: '<p>seuil ≈ 0,620 : on rejette H₀ si m̂ &lt; 9,380 ou si m̂ &gt; 10,620. Entre les deux, on conserve H₀.</p>',
          scene: (S) => axeM(S) }
      ],
      q: { p: 'Où tombe la moyenne observée, m̂ = 10,38 ? Clique sur la bonne zone.', o: [
        ['Entre 9,380 et 10,620 : on conserve H₀', true, '|10,38 − 10| = 0,38 &lt; 0,620 : m̂ reste dans la zone verte. Même décision qu\'avec z.', 'acc'],
        ['Au-delà de 10,620 : on rejette H₀', false, 'Il faudrait m̂ &gt; 10,620. Or 10,38 &lt; 10,620.', 'rejD'],
        ['En dessous de 9,380 : on rejette H₀', false, 'm̂ = 10,38 est au-dessus de 10, loin de 9,380.', 'rejG']] },
      scene: (S, r) => axeM(S, { obs: true, vu: r.repondu ? 'acc' : null }) },

    { titre: 'La p-valeur : pnorm',
      cours: [
        { texte: '<p>Rappel du monde 4 : la <b>p-valeur</b> est la probabilité, si H₀ est vraie, d\'obtenir une statistique au moins aussi extrême que celle observée. Bilatéral : deux fois l\'aire au-delà de |z|.</p>'
            + APD.f('p = 2 × P(Z ≥ |z|)')
            + '<p>La seule nouveauté : l\'aire se lit sous la loi N(0, 1).</p>',
          scene: (S) => normaleZ(S, { z: VAL1.z, p: VAL1.p }) }
      ],
      q: { p: 'Choisis la ligne qui calcule la p-valeur du test.', r: {
        depart: DEB1Z + '\np_value <- ___\np_value',
        choix: [['2 * (1 - pnorm(abs(z)))',
          ['1 - pnorm(abs(z))', 'C\'est l\'aire d\'une seule queue (0,114) : la p-valeur d\'un test unilatéral. Bilatéral : deux fois.'],
          ['2 * pnorm(abs(z))', 'pnorm donne l\'aire à gauche de |z| : il faut 1 − pnorm pour l\'aire à droite. R trouve 1,77, plus que 1, ce n\'est pas une probabilité.']]],
        indices: ['Deux queues, la loi N(0, 1), l\'aire à droite de |z| : 1 − pnorm(…).'],
        valeurs: ['z', 'p_value'],
        ex: 'p ≈ 0,227 : si H₀ est vraie, un écart au moins aussi grand arrive environ 23 fois sur 100. C\'est bien plus que α = 5 %.' } },
      scene: (S, r) => normaleZ(S, { z: VAL1.z, p: r.R.p_value ?? (r.repondu ? VAL1.p : null), anim: r.anim && r.R.p_value != null }) },

    { titre: 'Décider et conclure',
      cours: [
        { texte: '<p>Trois chemins, une seule décision : la règle sur z, la règle sur m̂, la p-valeur.</p>',
          faire: 'Exécute.', action: { r: 'u <- qnorm(1 - alpha/2)\nseuil <- sigma / sqrt(n) * u\nc(moyenne = m_hat,\n  ecart_a_m0 = abs(m_hat - m0),\n  seuil = seuil,\n  rejet_H0 = abs(m_hat - m0) > seuil)\nz <- (m_hat - m0) / (sigma / sqrt(n))\np_value <- 2 * (1 - pnorm(abs(z)))\nc(z = z, p_value = p_value)' },
          apres: '<p>rejet_H0 vaut FALSE (0,38 &lt; 0,620), |z| = 1,207 &lt; u = 1,96, et p_value = 0,2275 &gt; α : on conserve H₀. Les trois chemins décident toujours pareil : ce sont trois écritures du même test.</p>',
          scene: (S) => normaleZ(S, { z: VAL1.z, crit: VAL1.z_crit, p: VAL1.p }) }
      ],
      q: { p: 'Quelle conclusion écrire sur ta copie ?', colonne: true, o: [
        ['Au risque 5 %, on ne rejette pas H₀ : les données ne montrent pas que la moyenne diffère de 10 (p = 0,23).', true, 'Risque, décision, conclusion dans les mots de l\'énoncé, p-valeur : tout y est. Et on ne prétend pas avoir prouvé H₀.'],
        ['Au risque 5 %, on a prouvé que m = 10.', false, 'Conserver H₀ n\'est pas la prouver : les données ne la contredisent simplement pas assez.'],
        ['On rejette H₀, car p = 0,23 est plus grand que 0,05.', false, 'C\'est l\'inverse : on rejette quand p &lt; α. Ici 0,23 &gt; 0,05, on conserve H₀.']] },
      scene: (S) => normaleZ(S, { z: VAL1.z, crit: VAL1.z_crit, p: VAL1.p }) },

    { titre: 'Le secret des données',
      cours: [
        { texte: '<p>Les 40 mesures ont été tirées au hasard par R, avec la ligne qui ouvre ton script.</p>',
          faire: 'Exécute.', action: { r: 'set.seed(30)\nx <- rnorm(n, mean = 10.8, sd = sigma)\nmean(x)' },
          apres: '<p>La vraie moyenne était <b>10,8</b> : H₁ était vraie. Le hasard de l\'échantillon a donné m̂ = 10,38, dans la zone verte.</p>'
            + '<p>Sur la scène : la loi de m̂ si m = 10 (H₀, en pointillés) et si m = 10,8 (la vérité). Les traits rouges bornent la zone où l\'on conserve H₀.</p>',
          scene: (S, c) => deuxLoisM(S, { anim: c.anim }) }
      ],
      q: { p: 'Quelle erreur le test a-t-il commise ?', colonne: true, o: [
        ['Une erreur de seconde espèce : conserver H₀ alors que H₁ est vraie', true, 'Sa probabilité est β : la part verte de la courbe rose. La calculer, avec la puissance 1 − β, ce sera le monde 7.'],
        ['Une erreur de première espèce', false, 'La première espèce, c\'est rejeter H₀ alors qu\'elle est vraie. Ici, on a conservé H₀, et elle était fausse.'],
        ['Aucune : p &gt; α prouve que m = 10', false, 'La vraie moyenne était 10,8. Une grande p-valeur dit seulement que les données ne contredisent pas assez H₀.']] },
      scene: (S, r) => deuxLoisM(S, { beta: r.repondu, anim: r.anim && r.repondu }) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu as écrit un test Z complet dans R : statistique, valeur critique, région critique sur m̂, p-valeur et décision. R n\'a pas de fonction toute faite pour ce test : tu l\'écris toi-même.'
        + H.cle('σ connu : Z = (m̂ − m₀) / (σ / √n) suit N(0, 1) sous H₀. En R : '
          + '<code>z &lt;- (m_hat - m0) / (sigma / sqrt(n))</code> ; valeur critique bilatérale <code>u &lt;- qnorm(1 - alpha/2)</code> (1,96 à 5 %) ; '
          + 'seuil sur m̂ <code>seuil &lt;- sigma / sqrt(n) * u</code>, rejet si <code>abs(m_hat - m0) &gt; seuil</code> ; p-valeur <code>2 * (1 - pnorm(abs(z)))</code> ; on rejette si p &lt; α. '
          + 'Conserver H₀ ne la prouve pas.'),
      scene: (S) => normaleZ(S, { z: VAL1.z, crit: VAL1.z_crit }) }
  ]
});

/* --- le panneau « Ton script » : ce que le joueur a écrit, étape après étape --- */
const SCRIPT = [
  [-1, '# 1. Résumer l\'échantillon (déjà connu)'], [-1, 'n <- length(x)'], [-1, 'm_hat <- mean(x)'], [-1, 'sigma_hat <- sqrt(var(x))'],
  [2, '# 2. La statistique'], [2, 't_obs <- (m_hat - 10) / (sigma_hat / sqrt(n))'],
  [3, '# 3. Valeur critique et décision'], [3, 'alpha <- 0.05'], [3, 't_crit <- qt(1 - alpha/2, df = n - 1)'], [3, 'c(t_observe = t_obs, t_critique = t_crit,'], [3, '  rejet_H0 = abs(t_obs) > t_crit)'],
  [6, '# 4. La fonction de R'], [6, 't.test(x, mu = 10, alternative = "two.sided")'],
  [6, '# 5. Décider avec $p.value (autre exemple : H0 : m = 0)'], [6, 'res <- t.test(x, mu=0, alternative="two.sided")'], [6, 'if (res$p.value < alpha) {'], [6, '  "Rejet de H0"'], [6, '} else {'], [6, '  "H0 n\'est pas rejetée"'], [6, '}']
];
const fait = (r, k) => r.i > k || (r.i === k && r.repondu);
function panneau(r) {
  const lignes = SCRIPT.filter(([k]) => fait(r, k)).map(([, l]) => l);
  const neuves = SCRIPT.filter(([k]) => r.i === k && r.repondu).length;
  const h = H.code(lignes, neuves ? lignes.length - 1 : -1);
  const nb = [H.champ('n, m_hat, sigma_hat', `30 ; ${virg(VAL.m, 2)} ; ${virg(VAL.s, 2)}`)];
  if (fait(r, 2)) nb.push(H.champ('t_obs', virg(VAL.t_obs), r.i === 2 ? 'new' : ''));
  if (fait(r, 3)) nb.push(H.champ('t_crit, rejet_H0', `${virg(VAL.t_crit)} ; TRUE`, r.i === 3 ? 'new' : ''));
  if (fait(r, 6)) nb.push(H.champ('p-value (t.test)', virg(VAL.p_valeur, 4), r.i === 6 ? 'new' : ''));
  return h + H.env('data', 'Le test', 'H₀ : m = 10 · H₁ : m ≠ 10 · α = 5 %', nb.join(''));
}
const pan = (c) => panneau({ i: c?.i ?? 0, repondu: false });

/* le début du script, repris dans l'éditeur de chaque question */
const DEBUT1 = 'n <- length(x)\nm_hat <- mean(x)\nsigma_hat <- sqrt(var(x))';
const DEBUT3 = DEBUT1 + '\nt_obs <- (m_hat - 10) / (sigma_hat / sqrt(n))';
const DEBUT4 = DEBUT3 + '\nalpha <- 0.05';

JEU.niveau('m5-n2', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE },
  description: 'Les 30 mesures sur un axe, puis la loi de Student sous H0 avec la statistique, la zone de rejet et la p-valeur',
  astuce: 'Choisis le code dans les menus : il tourne pour de vrai dans R (▶ Exécuter, gratuit). Seul « Vérifier » compte. À droite, ton script se construit.',
  panneau,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `On a mesuré <b>30 valeurs</b>. Elles sont déjà rangées dans R, dans un vecteur nommé <code>x</code>.
        <p>Question : la <b>moyenne théorique m</b> de ces mesures vaut-elle <b>10</b> ? On ne connaît <b>pas</b> l'écart-type σ de la population : il faudra l'estimer sur les données.</p>
        ${APD.f('H<sub>0</sub> : m = 10 &nbsp; contre &nbsp; H<sub>1</sub> : m ≠ 10, &nbsp; au risque α = 5 %')}
        <p>Ta mission : <b>construire ce test dans R</b>, morceau par morceau : d'abord à la main (statistique, valeur critique, p-valeur, décision), puis avec la fonction toute faite <code>t.test</code>, et vérifier que les deux disent la même chose. C'est exactement ce qu'on te demandera à l'examen.</p>
        <p>Ton script commence par ce que tu sais déjà faire (monde 1) : la taille <code>n</code>, la moyenne <code>m_hat</code> (le trait bleu) et l'écart-type estimé <code>sigma_hat</code>, la racine de la variance <code>var(x)</code> (le même nombre que <code>sd(x)</code>). Ces lignes sont déjà écrites, à droite.</p>`,
      scene: (S, r) => nuage(S, { m: VAL.m, anim: r.anim }) },

    { titre: 'La statistique de Student',
      cours: [
        { texte: '<p>Pour décider, on mesure l\'écart entre m̂ et 10 <b>en nombre d\'erreurs-types</b>. Si σ était connu, ce serait la statistique Z du niveau 1, de loi N(0, 1) sous H₀ :</p>'
            + APD.f(`Z = ${APD.frac('m̂ − m<sub>0</sub>', `σ / ${APD.rac('n')}`)}`)
            + '<p>Ici σ est <b>inconnu</b> : on le remplace par son estimation s. Cela change la statistique, et surtout sa loi :</p>'
            + APD.f(`T = ${APD.frac('m̂ − m<sub>0</sub>', `s / ${APD.rac('n')}`)}`),
          faire: 'Compare les deux lois.', action: { bascule: ['N(0, 1) : σ connu', 'Student : σ estimé par s'] },
          apres: ['<p>La loi normale centrée réduite : celle de Z, quand σ est connu.</p>',
            '<p>Remplacer σ par s ajoute de l\'incertitude : la loi de T est un peu plus <b>étalée</b>, avec des queues plus épaisses. C\'est la <b>loi de Student</b>.</p>'],
          scene: (S, c) => student(S, { normale: true, loi: c.choix === 1 || c.vus?.has(1), anim: c.anim }) },
        { texte: H.def('Théorème.', 'Si les mesures suivent une loi normale et si H₀ : m = m₀ est vraie, alors T suit la <b>loi de Student à n − 1 degrés de liberté</b>.')
            + '<p>Les <b>degrés de liberté</b> (ddl, en anglais <i>degrees of freedom</i>, <code>df</code> dans R) : n − 1, parce que s est calculé autour de m̂, déjà estimée sur les mêmes données. Pour nos 30 mesures : 29 ddl.</p>'
            + '<p>Plus n est grand, plus la loi de Student se rapproche de N(0, 1).</p>',
          scene: (S) => student(S, { normale: true }) }
      ],
      q: { p: 'Avec un autre échantillon de <b>12</b> mesures, quelle serait la loi de T si H₀ est vraie ?', colonne: true, o: [
        ['Student à 11 degrés de liberté', true, 'n − 1 = 12 − 1 = 11. Dans R, ce serait df = 11.'],
        ['Student à 12 degrés de liberté', false, 'On retire un degré de liberté : s est calculé autour de la moyenne estimée. Donc n − 1.'],
        ['La loi normale N(0, 1)', false, 'N(0, 1) est la loi de Z, quand σ est connu. Ici σ est estimé par s : c\'est la loi de Student.']] },
      scene: (S) => student(S, { normale: true }) },

    { titre: 'Calculer t_obs dans R',
      cours: [
        { texte: '<p>On traduit la formule en R, symbole par symbole :</p>'
            + H.table(['Maths', 'R'], [['m̂', '<code>m_hat</code>'], ['m₀', '<code>10</code>'], ['s', '<code>sigma_hat</code>'], [`${APD.rac('n')}`, '<code>sqrt(n)</code>'], ['fraction', '<code>(…) / (…)</code>']])
            + '<p>Rappel : R fait les divisions avant les soustractions, d\'où les parenthèses autour du numérateur et du dénominateur.</p>',
          faire: 'Exécute.', action: { r: '(m_hat - 10) / (sigma_hat / sqrt(n))', lignes: 1 },
          apres: '<p>La moyenne observée est à ≈ 2,13 erreurs-types au-dessus de 10. Reste à savoir si c\'est beaucoup pour une loi de Student.</p>',
          scene: (S, c) => student(S, { t: c.fait ? VAL.t_obs : null, anim: c.anim }) }
      ],
      q: { p: 'Choisis la bonne formule pour la statistique de Student <code>t_obs</code>.', r: {
        depart: DEBUT1 + '\nt_obs <- ___\nt_obs',
        choix: [['(m_hat - 10) / (sigma_hat / sqrt(n))',
          ['m_hat - 10 / sigma_hat / sqrt(n)', 'Sans parenthèses, R divise d\'abord 10 par s puis par √n, et soustrait ensuite : R affiche 9,71, pas une statistique.'],
          ['(m_hat - 10) / (sigma_hat / n)', 'Le dénominateur est s divisé par la <b>racine</b> de n : sqrt(n). Avec n, R trouve 11,66.'],
          ['(m_hat - 10) / sigma_hat', 'Il manque la division par √n : l\'erreur-type de la moyenne est s / √n, pas s. R trouve 0,39.']]],
        indices: ['Au numérateur : l\'écart entre la moyenne observée et la valeur de H₀. Au dénominateur : s / √n.', 'Regarde où sont les parenthèses : R fait les divisions avant les soustractions.'],
        valeurs: ['t_obs'],
        ex: 't_obs ≈ 2,13 : la moyenne observée est à 2,13 erreurs-types au-dessus de 10. Est-ce beaucoup ? La loi de Student va le dire.' } },
      scene: (S, r) => student(S, { t: r.R.t_obs ?? (r.repondu ? VAL.t_obs : null), anim: r.anim && r.R.t_obs != null }) },

    { titre: 'La valeur critique : qt',
      cours: [
        { texte: '<p>Le test est <b>bilatéral</b> (H₁ : m ≠ 10) : on rejette H₀ si T est trop loin de 0, d\'un côté <b>ou</b> de l\'autre. On partage α en deux : α/2 à gauche, α/2 à droite.</p>'
            + '<p>La frontière de droite est le <b>quantile</b> d\'ordre 1 − α/2 de la loi de Student : la valeur qui laisse 1 − α/2 de l\'aire à sa gauche. En R, les quantiles se calculent avec <code>q</code> + le nom de la loi :</p>'
            + APD.r(['qt(1 - alpha/2, df = n - 1)']),
          faire: 'Exécute, puis choisis 0.10 dans le menu et relance.', action: { r: 'alpha <- ___\nt_crit <- qt(1 - alpha/2, df = n - 1)\nt_crit', choix: [['0.05', '0.10', '0.01']], valeurs: ['t_crit', 'alpha'] },
          apres: '<p>Pour α = 5 % : t_crit ≈ 2,045. La zone rouge contient 5 % de l\'aire en tout. Avec α = 10 %, elle s\'élargit (t_crit ≈ 1,70) : on rejette plus facilement, donc on se trompe plus souvent quand H₀ est vraie.</p><p>Règle, comme au monde 4 : on rejette H₀ si <b>|t_obs| &gt; t_crit</b>.</p>',
          scene: (S, c) => student(S, { crit: c.R.t_crit ?? (c.fait ? VAL.t_crit : null), alpha: c.R.alpha ?? 0.05, anim: c.anim }) }
      ],
      q: { p: 'Complète la valeur critique <code>t_crit</code>, puis <code>rejet_H0</code> : TRUE si on rejette H₀.', r: {
        depart: DEBUT4 + '\nt_crit <- ___(___, df = ___)\n\nc(t_observe = t_obs, t_critique = t_crit,\n  rejet_H0 = ___)',
        choix: [
          ['qt', ['pt', 'pt donne une aire (une probabilité), pas une frontière : pour une valeur critique, il faut un quantile, qt.'], ['qnorm', 'qnorm est le quantile de la loi normale (1,96) : σ est inconnu, la loi est celle de Student, qt.']],
          ['1 - alpha/2', ['1 - alpha', 'Bilatéral : α est partagé entre les deux queues, donc 1 − α/2. Avec 1 − α, R trouve 1,70 : la frontière d\'un test unilatéral.'], ['alpha/2', 'qt(alpha/2, …) donne la frontière de gauche, −2,045 ; la règle |t_obs| &gt; t_crit utilise celle de droite.']],
          ['n - 1', ['n', 'La loi de Student a n − 1 degrés de liberté, pas n.']],
          ['abs(t_obs) > t_crit', ['t_obs < -t_crit', 'Bilatéral : on rejette d\'un côté <b>ou</b> de l\'autre. Ici seul le côté gauche est testé : R répond FALSE alors que t_obs = 2,13 est au-delà de la frontière de droite.'], ['abs(t_obs) < t_crit', 'C\'est l\'inverse : on rejette quand |t_obs| dépasse t_crit. R répond FALSE.']]
        ],
        indices: ['Une valeur critique est un quantile : la fonction commence par q, et la loi est celle de Student.', 'On rejette si |t_obs| est au-delà de la frontière de droite.'],
        valeurs: ['t_obs', 't_crit'],
        ex: '|2,13| &gt; 2,045 : TRUE. Au risque 5 %, on rejette H₀, de justesse.' } },
      scene: (S, r) => student(S, { t: r.R.t_obs ?? VAL.t_obs, crit: r.R.t_crit ?? (r.repondu ? VAL.t_crit : null), anim: r.anim && r.R.t_crit != null }) },

    { titre: 'La p-valeur : pt',
      cours: [
        { texte: '<p>Rappel du monde 4 : la <b>p-valeur</b> est la probabilité, si H₀ est vraie, d\'obtenir une statistique au moins aussi extrême que celle observée. Test bilatéral : deux fois l\'aire au-delà de |t_obs|.</p>'
            + APD.f('p = 2 × P(T ≥ |t<sub>obs</sub>|)')
            + '<p>La seule nouveauté : l\'aire se lit sous la loi de <b>Student à n − 1 ddl</b>. R la calcule pour toi : <code>t.test</code> l\'affiche (étape 7), p = 0,0419.</p>',
          scene: (S) => student(S, { t: VAL.t_obs, p: VAL.p_valeur }) }
      ],
      q: { p: 'Sur la scène, l\'aire violette vaut p = 0,0419. Que représente ce nombre ?', colonne: true, o: [
        ['La probabilité, si H₀ est vraie, d\'obtenir un |T| au moins aussi grand que |t_obs| = 2,13', true, 'C\'est la définition de la p-valeur. Elle est sous α = 0,05 : on rejette H₀, comme avec t_crit. Les deux méthodes donnent toujours la même décision.'],
        ['La probabilité que H₀ soit vraie', false, 'La p-valeur est calculée en supposant H₀ vraie : ce n\'est pas la probabilité que H₀ soit vraie.'],
        ['La moitié de l\'aire rouge de l\'étape précédente', false, 'L\'aire rouge vaut α = 5 % et ne dépend pas des données. La p-valeur, elle, dépend de t_obs.']] },
      scene: (S, r) => student(S, { t: VAL.t_obs, p: VAL.p_valeur, anim: r.anim && r.repondu }) },

    { titre: 'Décider et conclure',
      cours: [
        { texte: '<p>Rappel : on rejette H₀ si p &lt; α. La décision dépend du risque α, choisi <b>avant</b> de regarder les données.</p>',
          faire: 'Compare les deux risques.', action: { bascule: ['α = 5 %', 'α = 1 %'] },
          apres: ['<p>p = 0,0419 &lt; 0,05 : au risque 5 %, on rejette H₀.</p>', '<p>Avec α = 1 %, la même p-valeur ne suffit plus (0,0419 &gt; 0,01) : on conserve H₀.</p>'],
          scene: (S) => student(S, { t: VAL.t_obs, p: VAL.p_valeur }) },
        { texte: '<p>Pour rédiger, trois pièges :</p><ul>'
            + '<li>la p-valeur <b>n\'est pas</b> la probabilité que H₀ soit vraie : elle est calculée en supposant H₀ vraie ;</li>'
            + '<li>rejeter H₀ ne donne pas la vraie valeur de m : on sait seulement qu\'elle n\'est probablement pas 10 ;</li>'
            + '<li>on donne toujours le <b>risque</b> et la <b>p-valeur</b>.</li></ul>',
          scene: (S) => student(S, { t: VAL.t_obs, p: VAL.p_valeur }) }
      ],
      q: { p: 'Quelle conclusion écrire sur ta copie ?', colonne: true, o: [
        ['Au risque 5 %, on rejette H₀ : la moyenne diffère significativement de 10 (p = 0,042).', true, 'Risque, décision, conclusion dans les mots de l\'énoncé, p-valeur : tout y est.'],
        ['H₀ a 4,2 % de chances d\'être vraie, donc on la rejette.', false, 'La p-valeur est calculée en supposant H₀ vraie : ce n\'est pas la probabilité que H₀ soit vraie.'],
        ['On a prouvé que la moyenne vaut 10,71.', false, '10,71 est la moyenne de l\'échantillon. Le test dit seulement que m n\'est probablement pas 10.']] },
      scene: (S) => student(S, { t: VAL.t_obs, p: VAL.p_valeur }) },

    { titre: 'En une ligne : t.test',
      cours: [
        { texte: '<p>R a une fonction qui fait tout le test de Student : <code>t.test</code>. On lui donne les données et la valeur de H₀ (<code>mu</code>).</p>',
          faire: 'Exécute t.test.', action: { r: 't.test(x, mu = 10, alternative = "two.sided")', lignes: 1 },
          apres: '<p>Compare avec ton script : t = 2.1291, df = 29. Ce sont exactement ton t_obs et n − 1. Et la p-value, 0.04186, est l\'aire violette.</p>',
          scene: (S) => sortieTtest(S) },
        { texte: '<p>Ce qu\'il faut savoir lire dans la sortie :</p>',
          faire: 'Clique chaque ligne pour savoir ce qu\'elle dit.', action: { bascule: ['t, df, p-value', 'alternative', 'confidence interval', 'mean of x'] },
          apres: ['<p><b>t</b> : la statistique t_obs ; <b>df</b> : les degrés de liberté n − 1 ; <b>p-value</b> : la p-valeur, à comparer à α.</p>',
            '<p>L\'hypothèse H₁ testée : « la vraie moyenne n\'est pas égale à 10 », donc un test bilatéral. Vérifie toujours cette ligne.</p>',
            '<p>L\'intervalle de confiance à 95 % pour m : [10,03 ; 11,39]. Il ne contient pas 10, ce qui est cohérent avec le rejet de H₀ au risque 5 %.</p>',
            '<p>m̂, la moyenne de l\'échantillon : ton <code>m</code>.</p>'],
          scene: (S, c) => sortieTtest(S, [5, 6, 8, 11][c.choix ?? 0]) },
        { texte: '<p>Pour réutiliser un nombre, on range le résultat dans une variable, puis on prend un morceau avec <code>$</code> : <code>$statistic</code>, <code>$parameter</code> (les ddl), <code>$p.value</code>.</p>'
            + '<p>Un autre exemple : 30 mesures tirées avec une vraie moyenne de 0,5, et H₀ : m = 0.</p>',
          faire: 'Exécute.', action: { r: 'set.seed(42)\nx <- rnorm(30, mean=0.5, sd=1)\n\nres <- t.test(x, mu=0, alternative="two.sided")\nres$p.value', lignes: 5 },
          apres: '<p><code>res$p.value</code> vaut 0,0191 : un simple nombre, qu\'on peut comparer à alpha dans un <code>if</code>.</p>',
          scene: (S) => sortieTtest(S, 5) }
      ],
      q: { p: 'Sur ce nouvel exemple, complète <code>t.test</code> pour H₀ : m = 0, puis la décision au risque 5 % avec sa p-valeur.', r: {
        depart: 'set.seed(42)\nx <- rnorm(30, mean=0.5, sd=1)\n\nres <- t.test(x, ___=0, alternative="two.sided")\nalpha <- 0.05\nif (res$___ < alpha) {\n  "Rejet de H0"\n} else {\n  "H0 n\'est pas rejetée"\n}',
        choix: [
          ['mu', ['y', 'y est une deuxième série de données, pour comparer deux échantillons : avec une seule valeur, R s\'arrête (« not enough \'y\' observations »). La valeur de H₀ se donne avec mu.'], ['alternative', 'alternative sert à choisir le sens de H₁ ("two.sided", "less", "greater") et il est déjà donné : R refuse.']],
          ['p.value', ['statistic', 'res$statistic est la statistique (2,48), pas la p-valeur : 2,48 &lt; 0,05 est faux, R répondrait « H0 n\'est pas rejetée ».'], ['parameter', 'res$parameter donne les degrés de liberté (29) : R répondrait « H0 n\'est pas rejetée ».']]
        ],
        indices: ['La valeur de H₀ se donne avec un argument de deux lettres.', 'Le morceau de res qui contient la p-valeur porte son nom anglais.'],
        valeurs: ['res$p.value'],
        ex: 'res$p.value = 0,0191 &lt; 0,05 : « Rejet de H0 ». À l\'examen, si on te demande « à la main », c\'est ton script ; sinon, t.test suffit, mais lis toujours la ligne alternative.' } },
      scene: (S) => sortieTtest(S, 5) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu as écrit un test de Student complet dans R, à la main puis avec t.test, et les deux donnent la même chose.'
        + H.cle('σ inconnu : T = (m̂ − m₀) / (s / √n) suit, sous H₀, la loi de Student à <b>n − 1</b> ddl. En R : '
          + '<code>sigma_hat &lt;- sqrt(var(x))</code> ; <code>t_obs &lt;- (m_hat - 10) / (sigma_hat / sqrt(n))</code> ; valeur critique <code>t_crit &lt;- qt(1 - alpha/2, df = n - 1)</code> ; '
          + 'rejet si <code>abs(t_obs) &gt; t_crit</code>. '
          + 'En une ligne : <code>t.test(x, mu = 10, alternative = "two.sided")</code> ; rangé dans <code>res</code>, <code>res$p.value</code> donne la p-valeur, et on rejette si <code>res$p.value &lt; alpha</code>.'),
      scene: (S) => student(S, { t: VAL.t_obs, crit: VAL.t_crit }) }
  ]
});

/* =====================================================================================================================
   Niveau 3 · Unilatéral ou bilatéral.
   Source (non affichée) : APD_S6b partie 1 (règles unilatérales et bilatérale du test sur m, u_α = −u_{1−α}) et partie 2
   (t.test(x, mu = 10, alternative = "two.sided" / "less" / "greater") sur les données de m5-n2) ; APD_S5a partie 6 (p-valeur
   unilatérale ; exercice « Excès de sel », question 10 : soupçon « teneur supérieure à l'étiquette 1,52 » → H1 : m > 1,52) ;
   APD_S7 (test_variance_mu_connue : p-valeur "less", "greater", bilatérale 2 * min(…)).
   Données : celles de m5-n2 (set.seed(31) ; x <- rnorm(30, mean = 10.7, sd = 2)).
   Vérifié avec Rscript 4.6.1 : t_obs = 2,129144 ; qt(0,95 ; 29) = 1,699127 ; qt(0,05 ; 29) = −1,699127 ; qt(0,975 ; 29) = 2,04523 ;
   p "greater" = 0,02092937, "less" = 0,9790706, bilatérale 2 × min = 0,04185874 ; t.test : p-value = 0.02093 / 0.9791 / 0.04186 ;
   α = 3 % : qt(0,97) = 1,957293, qt(0,985) = 2,282175 ; α = 1 % : 2,462021 et 2,756386 ; z = 1,206929 : pnorm 0,8862703 et
   0,1137297, 2 × min = 0,2274595. Pièges : m − 10/(s/√n) = −19,28 ; (m − 10)/(s/n) = 11,66 ; pt(−t_obs, lower.tail = FALSE)
   = 0,979 ; pt(0,05 ; 29, lower.tail = FALSE) = 0,480 ; 2 × max = 1,77.
   Progression : student et t.test en rappel (un menu pour t_obs, un pour res$p.value) ; seuil, p-valeur, hypothèses acquis
   (la décision if est déjà écrite) ; alternative nouvelle (ordre du quantile, sens de la règle, lower.tail, 2 * min, argument
   alternative de t.test : menus au mot près). */
const VAL3 = { t_uni: 1.699127, t_bi: 2.04523, p_gr: 0.02092937, p_le: 0.9790706, p_bi: 0.04185874, z: 1.206929, pz_g: 0.8862703, pz_d: 0.1137297, pz_bi: 0.2274595 };
const PRELUDE3 = PRELUDE;
const sg = (v, d = 3) => virg(v, d).replace('-', '−');
/* les trois formes de H1 : zone de rejet de la loi de Student (29 ddl) au risque 5 % */
const SENS = {
  two: { h1: 'H₁ : m ≠ 10', mot: '"two.sided"', zones: [[-4.2, -VAL3.t_bi], [VAL3.t_bi, 4.2]], marques: [{ v: VAL3.t_bi, label: '2,045', dx: 24 }, { v: -VAL3.t_bi, label: '−2,045', dx: -24 }], textes: [[3.3, 0.05, '2,5 %', ROUGE], [-3.3, 0.05, '2,5 %', ROUGE]] },
  greater: { h1: 'H₁ : m > 10', mot: '"greater"', zones: [[VAL3.t_uni, 4.2]], marques: [{ v: VAL3.t_uni, label: '1,699', dx: 24 }], textes: [[3.1, 0.06, '5 %', ROUGE]] },
  less: { h1: 'H₁ : m &lt; 10', mot: '"less"', zones: [[-4.2, -VAL3.t_uni]], marques: [{ v: -VAL3.t_uni, label: '−1,699', dx: -24 }], textes: [[-3.1, 0.06, '5 %', ROUGE]] }
};
function titre3(S, t) { S.dessine(D.txt(450, 24, t, `font-size="17" font-weight="800" fill="${ENCRE}"`)); }
function sens3(S, k, o = {}) {
  const s = SENS[k];
  titre3(S, `${s.h1}  ·  alternative = ${s.mot}`);
  return cloche(S, { zones: s.zones.map(([u, v]) => [u, v, ROUGE, 0.45]), marques: s.marques, textes: s.textes, t: o.t, anim: o.anim });
}
/* la zone de rejet dessinée à partir de la valeur critique calculée par R (bi : les deux queues) */
function frontiere(S, tc, o = {}) {
  const zones = [], marques = [];
  if (tc != null) {
    const a = Math.abs(tc);
    if (o.bi) { zones.push([-4.2, -a], [a, 4.2]); marques.push({ v: a, label: sg(a), dx: 24 }, { v: -a, label: sg(-a), dx: -24 }); }
    else if (tc > 0) { zones.push([tc, 4.2]); marques.push({ v: tc, label: `t_crit = ${sg(tc)}`, dx: 46 }); }
    else { zones.push([-4.2, tc]); marques.push({ v: tc, label: `t_crit = ${sg(tc)}`, dx: -46 }); }
  }
  return cloche(S, { zones: zones.map(([u, v]) => [u, v, ROUGE, 0.45]), marques, t: o.t, anim: o.anim });
}
/* une queue : l'aire calculée par R, à droite de t_obs si elle est petite, à gauche sinon */
function queue(S, p, o = {}) {
  const t = VAL.t_obs, zones = [], textes = [];
  if (p != null && p < 0.5) { zones.push([t, 4.2, VIOLET, 0.6]); textes.push([3.25, 0.1, `p = ${virg(p, 4)}`, VIOLET]); }
  else if (p != null) { zones.push([-4.2, t, VIOLET, 0.3]); textes.push([-0.4, 0.17, `p = ${virg(p, 4)}`, VIOLET]); }
  return cloche(S, { zones, textes, t, anim: o.anim });
}
/* bilatéral : les deux queues de part et d'autre de la statistique, la plus petite doublée */
function deuxQueues(S, o) {
  const R = o.R || RT, f = o.f || fT, t = o.t, zones = [[R.de, t, BLEU, 0.16], [t, R.a, VIOLET, 0.6]], textes = [];
  if (o.g != null) textes.push([t - 2.1, 0.17, `à gauche : ${virg(o.g, 4)}`, BLEU], [t + 1.15, 0.1, `à droite : ${virg(o.d, 4)}`, VIOLET]);
  if (o.p != null) { zones.push([R.de, -t, VIOLET, 0.6]); titre3(S, `p = 2 × min(${virg(o.g, 4)} ; ${virg(o.d, 4)}) = ${virg(o.p, 4)}`); }
  return cloche(S, { R, f, zones, textes, t, tnom: o.tnom, anim: o.anim });
}
/* les sorties de t.test selon alternative (Rscript 4.6.1), ligne « alternative » et ligne de la p-valeur surlignées */
const sortieAlt = (alt, p, ic, mots) => [`> t.test(x, mu = 10, alternative = "${alt}")`, '', '        One Sample t-test', '', 'data:  x',
  `t = 2.1291, df = 29, p-value = ${p}`, `alternative hypothesis: true mean is ${mots} 10`, '95 percent confidence interval:', ic, 'sample estimates:', 'mean of x ', ' 10.70986 '];
const SORTIES3 = {
  greater: sortieAlt('greater', '0.02093', ' 10.14337      Inf', 'greater than'),
  less: sortieAlt('less', '0.9791', '     -Inf 11.27635', 'less than'),
  two: sortieAlt('two.sided', '0.04186', ' 10.02798 11.39174', 'not equal to')
};
const altDeP = p => p == null ? null : p < 0.03 ? 'greater' : p > 0.5 ? 'less' : 'two';
function sortie3(S, k) {
  consoleR(S, SORTIES3[k], 6);
  S.dessine(`<rect x="52" y="${14 + 50 + 5 * 21 - 16}" width="796" height="22" rx="6" fill="${VIOLET}" opacity=".18"/>`);
}
/* unilatéral contre bilatéral : la frontière d'un seul côté est plus proche de 0 */
function uniBi(S, o = {}) {
  const tu = o.tu ?? VAL3.t_uni, tb = o.tb ?? VAL3.t_bi, a = o.alpha ?? 0.05;
  titre3(S, `α = ${virg(a * 100, 0)} % · t_obs = 2,129`);
  return cloche(S, { zones: [[tu, 4.2, ROUGE, 0.45]], marques: [{ v: tu, label: `greater : ${sg(tu)}`, haut: 175, dx: -44 }, { v: tb, label: `two.sided : ${sg(tb)}`, couleur: GRIS, haut: 215, dx: 52 }], t: VAL.t_obs });
}

/* l'excès de sel (monde 4) : la loi de m̂ (25 pizzas, σ = 0,5, écart-type 0,1) centrée sur mu ; zone de rejet d'un côté du seuil, m̂ = 1,67 */
const RSEL = APD.repere({ x: 60, y: 40, w: 780, h: 250, de: 1.4, a: 2.2, ymax: 4.6, grad: [[1.4, '1,4'], [1.5, '1,5'], [1.6, '1,6'], [1.7, '1,7'], [1.8, '1,8'], [1.9, '1,9'], [2, '2'], [2.1, '2,1'], [2.2, '2,2']], titre: 'teneur moyenne en sel de 25 pizzas (g/100 g)' });
function selN(S, o = {}) {
  const mu = o.mu ?? 1.8, f = v => APD.loi.dnorm(v, mu, 0.1), zones = [], marques = [], textes = [];
  if (o.seuil != null) {
    zones.push(o.cote === 'd' ? [o.seuil, 2.2, ROUGE, 0.45] : [1.4, o.seuil, ROUGE, 0.45]);
    marques.push({ v: o.seuil, label: `seuil = ${virg(o.seuil)}`, haut: 215, dx: o.cote === 'd' ? 44 : -44 });
  }
  if (o.p != null) { zones.push(o.cote === 'd' ? [1.67, 2.2, VIOLET, 0.55] : [1.4, 1.67, VIOLET, 0.55]); textes.push([o.cote === 'd' ? 2.02 : 1.5, 1.2, `p = ${virg(o.p, 4)}`, VIOLET]); }
  textes.push([mu, 4.25, `H₀ : m = ${virg(mu, 2)}`, VERT]);
  return cloche(S, { R: RSEL, f, zones, marques, textes, t: o.obs === false ? null : 1.67, tnom: 'm̂', anim: o.anim });
}
/* le test Z du niveau 1 : une queue à droite de z, ou les deux queues */
function queueZ(S, o = {}) {
  const z = VAL3.z, zones = [], textes = [];
  if (o.p != null) { zones.push([z, 4.2, VIOLET, 0.6]); textes.push([2.9, 0.1, `p = ${virg(o.p, 4)}`, VIOLET]); }
  return cloche(S, { R: RZ, f: fN0, zones, textes, t: z, tnom: 'z', anim: o.anim });
}

const SCRIPT3 = [
  [-1, '# 1. Les données (déjà connu)'], [-1, 'set.seed(31)'], [-1, 'x <- rnorm(30, mean = 10.7, sd = 2)'], [-1, 'alpha <- 0.05'],
  [2, '# 2. Un seuil d\'un seul côté (excès de sel)'], [2, 'z_crit <- qnorm(0.05, m1, sd1)'], [2, '1.52+qnorm(0.95)*.5/sqrt(25)'],
  [3, '# 3. La p-valeur d\'une queue (test Z du niveau 1)'], [3, 'p_value <- 1 - pnorm(abs(z))'],
  [5, '# 4. Le sens dans t.test : la mission'], [5, 't.test(x, mu = 10, alternative = "greater")']
];
const DEBZ = 'set.seed(30)\nalpha <- 0.05\nn <- 40\nm0 <- 10\nsigma <- 2\nx <- rnorm(n, mean = 10.8, sd = sigma)\nm_hat <- mean(x)\n\nz <- (m_hat - m0) / (sigma / sqrt(n))';

JEU.niveau('m5-n3', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE3 },
  description: 'La loi sous H0 avec la zone de rejet d\'un seul côté ou des deux, la p-valeur d\'une queue, puis la sortie de t.test selon alternative',
  astuce: 'Choisis le code dans les menus : il tourne pour de vrai dans R (▶ Exécuter, gratuit). Seul « Vérifier » compte. À droite, ton script se construit.',
  panneau: panneauScript(SCRIPT3, [[-1, 'n, m_hat', `30 ; ${virg(VAL.m, 2)}`], [2, 'seuil du fabricant (m &gt; 1,52)', '1,684'],
    [3, 'p_value (test Z, m &gt; 10)', '0,1137'], [5, 'p-value (t.test, greater)', '0,0209']],
    'Le test', 'H₀ : m = 10 · H₁ : m > 10 · α = 5 %'),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Les <b>30 mesures</b> du niveau 2 sont dans R, dans le vecteur <code>x</code>. Cette fois, on ne demande plus si la moyenne <b>diffère</b> de 10, mais si elle est <b>plus grande</b> que 10 (par exemple, un réglage qui ne doit pas dépasser 10).
        ${APD.f('H<sub>0</sub> : m = 10 &nbsp; contre &nbsp; H<sub>1</sub> : m &gt; 10, &nbsp; au risque α = 5 %')}
        <p>H₁ ne regarde plus que <b>d'un côté</b> : c'est un test <b>unilatéral</b> (one-sided). Le test du niveau 2 (m ≠ 10) était <b>bilatéral</b> (two-sided).</p>
        <p>Ta mission : comprendre où se place la zone de rejet, calculer un seuil et une p-valeur d'un seul côté (sur deux tests que tu connais : l'excès de sel et le test Z du niveau 1), puis faire le test de la mission avec <code>t.test</code>.</p>`,
      scene: (S, r) => nuage(S, { m: VAL.m, anim: r.anim }) },

    { titre: 'Les trois formes de H₁',
      cours: [
        { texte: '<p>La statistique ne change pas : T = (m̂ − 10) / (s / √n), de loi de Student à n − 1 ddl sous H₀. Ce qui change, c\'est <b>où</b> se place la zone de rejet : <b>du côté de H₁</b>, avec tout le risque α de ce côté.</p>'
            + H.table(['H₁', 'zone de rejet', 'dans R'], [['m ≠ 10', 'les deux queues, α/2 chacune', '<code>"two.sided"</code>'], ['m &gt; 10', 'la queue de droite, α', '<code>"greater"</code>'], ['m &lt; 10', 'la queue de gauche, α', '<code>"less"</code>']]),
          faire: 'Regarde les trois zones.', action: { bascule: ['H₁ : m ≠ 10', 'H₁ : m > 10', 'H₁ : m &lt; 10'] },
          apres: ['<p>Bilatéral : 2,5 % de chaque côté, frontières ±2,045.</p>',
            '<p>« Plus grand » : les 5 % sont tous à droite. La frontière se rapproche de 0 : 1,699.</p>',
            '<p>« Plus petit » : les 5 % sont tous à gauche, frontière −1,699. Seules de grandes valeurs <b>négatives</b> de T font rejeter H₀.</p>'],
          scene: (S, c) => sens3(S, ['two', 'greater', 'less'][c.choix ?? 0]) }
      ],
      q: { p: 'Une pizza affiche <b>1,52 g</b> de sel pour 100 g. Des clients soupçonnent que la teneur moyenne est <b>supérieure</b> à l\'étiquette. Avec H₀ : m = 1,52, quel test écrire ?', colonne: true, o: [
        ['H₁ : m > 1,52, alternative = "greater"', true, 'Le soupçon a un sens, « plus de sel » : toute la zone de rejet est à droite, du côté des grandes teneurs.'],
        ['H₁ : m < 1,52, alternative = "less"', false, 'C\'est le sens opposé : la zone de rejet serait du côté des petites teneurs, alors qu\'on soupçonne trop de sel.'],
        ['H₁ : m ≠ 1,52, alternative = "two.sided"', false, 'Le soupçon a un sens. Le bilatéral mettrait la moitié du risque du côté « moins de sel », qui n\'intéresse personne ici.']] },
      scene: (S, r) => sens3(S, r.repondu ? 'greater' : 'two') },

    { titre: 'Le seuil d\'un seul côté',
      cours: [
        { texte: '<p>Retour à l\'excès de sel (monde 4). 3APA pose H₀ : m = 1,80 contre H₁ : m = 1,52, plus petit. La moyenne m̂ de 25 pizzas (σ = 0,5) a pour écart-type 0,5 / √25 = 0,1.</p>'
            + '<p>Unilatéral à gauche : tout α est à gauche. Le seuil est le <b>quantile d\'ordre α</b> de la loi de m̂ sous H₀ : <code>qnorm</code> accepte la moyenne et l\'écart-type de la loi.</p>'
            + H.table(['dans le script', 'sens'], [['<code>m1 &lt;- 1.80</code>', 'la moyenne <b>sous H₀</b> (attention au nom)'], ['<code>sd1 &lt;- .5/sqrt(25)</code>', 'l\'écart-type de m̂, 0,1']]),
          faire: 'Exécute, puis choisis 0.95 et relance.', action: { r: 'm1 <- 1.80\nsd1 <- .5/sqrt(25)\nz_crit <- qnorm(___, m1, sd1)\nz_crit', choix: [['0.05', '0.95']], valeurs: ['z_crit'] },
          apres: '<p><code>0.05</code> : 1,636, le seuil de 3APA : on rejette H₀ si m̂ &lt; 1,636. <code>0.95</code> : 1,964, le seuil qu\'il faudrait si H₁ était <b>au-dessus</b> de 1,80 : on rejetterait si m̂ &gt; 1,964.</p><p>Règle : quantile α à gauche, 1 − α à droite (et 1 − α/2 pour le bilatéral).</p>',
          scene: (S, c) => selN(S, { seuil: c.R.z_crit ?? (c.fait ? 1.635515 : null), cote: c.R.z_crit > 1.8 ? 'd' : 'g', obs: false, anim: c.anim }) }
      ],
      q: { p: 'Le fabricant, lui, pose H₀ : m = 1,52 contre H₁ : m = 1,80, <b>plus grand</b>. Complète son seuil (25 pizzas, σ = 0,5), écrit en une ligne.', r: {
        depart: '1.52+qnorm(___)*.5/sqrt(25)',
        choix: [['0.95', ['0.05', 'qnorm(0,05) donne le seuil de gauche (1,356) : H₁ est à droite, au-dessus de 1,52. Il faut le quantile 1 − α.'],
          ['0.975', '0,975 = 1 − α/2, c\'est le partage du bilatéral (R trouve 1,716). Unilatéral : tout α du même côté, 1 − α.']]],
        indices: ['H₁ est au-dessus de 1,52 : la zone de rejet est à droite et laisse α au-delà du seuil.'],
        ex: 'Seuil 1,684 : le fabricant rejette sa H₀ si m̂ &gt; 1,684. Le laboratoire a trouvé 1,67 : il conserve m = 1,52. Et 3APA (seuil 1,636) conserve 1,80 : chacun garde sa valeur !' } },
      scene: (S, r) => selN(S, { mu: 1.52, seuil: r.repondu ? 1.684485 : null, cote: 'd', anim: r.anim && r.repondu }) },

    { titre: 'La p-valeur d\'une seule queue',
      cours: [
        { texte: '<p>La p-valeur est la probabilité, si H₀ est vraie, d\'un résultat au moins aussi extrême que l\'observé <b>dans le sens de H₁</b>. Unilatéral : une seule aire, sans le 2 ×.</p>'
            + H.table(['test', 'p-valeur', 'en R (statistique centrée réduite)'], [['3APA, H₁ à gauche', 'aire à gauche de 1,67', '<code>pnorm((1.67-1.80)/.5*sqrt(25))</code>'], ['fabricant, H₁ à droite', 'aire à droite de 1,67', '<code>1-pnorm((1.67-1.52)/.5*sqrt(25))</code>']]),
          faire: 'Exécute.', action: { r: 'pnorm((1.67-1.80)/.5*sqrt(25))\n1-pnorm((1.67-1.52)/.5*sqrt(25))' },
          apres: '<p>3APA : 0,0968 ; fabricant : 0,0668. Les deux dépassent α = 0,05 : chacun conserve sa H₀. À droite, on prend <b>1 − pnorm</b> : pnorm seul donne l\'aire à gauche.</p>',
          scene: (S, c) => selN(S, { seuil: 1.635515, p: c.fait ? 0.09680048 : null }) }
      ],
      q: { p: 'Retour au test Z du niveau 1 (40 mesures, σ = 2, z = 1,207). Si l\'énoncé avait soupçonné <b>m &gt; 10</b>, quelle p-valeur ?', r: {
        depart: DEBZ + '\np_value <- ___\nc(z = z, p_value = p_value)',
        choix: [['1 - pnorm(abs(z))', ['2 * (1 - pnorm(abs(z)))', 'C\'est la p-valeur bilatérale du niveau 1 (0,2275) : deux queues. Unilatéral : une seule.'],
          ['pnorm(abs(z))', 'pnorm donne l\'aire à <b>gauche</b> de z (0,886) : pour H₁ : m &gt; 10, c\'est l\'aire à droite, 1 − pnorm.']]],
        indices: ['H₁ : m &gt; 10 : une seule aire, à droite de z.'],
        valeurs: ['z', 'p_value'],
        ex: 'p = 0,114 &gt; 0,05 : même dans ce sens, on conserve H₀. C\'est la moitié de la p-valeur bilatérale (0,2275).' } },
      scene: (S, r) => queueZ(S, { p: r.R.p_value ?? (r.repondu ? VAL3.pz_d : null), anim: r.anim && r.R.p_value != null }) },

    { titre: 'Bilatéral : 2 × la plus petite queue',
      cours: [
        { texte: '<p>Le bilatéral regarde les deux sens. Sa p-valeur : la plus petite des deux queues, multipliée par 2.</p>'
            + APD.f('p = 2 × min( P(Z ≤ z) ; P(Z ≥ z) )')
            + '<p>Pour une loi symétrique comme N(0, 1), la plus petite queue est celle au-delà de |z| : d\'où <code>2 * (1 - pnorm(abs(z)))</code>.</p>',
          faire: 'Exécute.', action: { r: DEBZ + '\npnorm(abs(z))                      # P(Z <= |z|)\n1 - pnorm(abs(z))                  # P(Z >= |z|) : la plus petite\np_value <- 2 * (1 - pnorm(abs(z))) # 2 x la plus petite\nc(z = z, p_value = p_value)' },
          apres: '<p>Queue de gauche : 0,8863 ; queue de droite : 0,1137, la plus petite. Le bilatéral la double : 2 × 0,1137 = 0,2275, la p-valeur du niveau 1.</p>',
          scene: (S, c) => deuxQueues(S, c.fait ? { R: RZ, f: fN0, t: VAL3.z, tnom: 'z', g: VAL3.pz_g, d: VAL3.pz_d, p: VAL3.pz_bi } : { R: RZ, f: fN0, t: VAL3.z, tnom: 'z' }) }
      ],
      q: { p: 'Une statistique dont la loi n\'est <b>pas</b> symétrique (le khi-deux, monde 6) laisse 0,0192 à sa gauche et 0,9808 à sa droite. Quelle est la p-valeur bilatérale ?', colonne: true, o: [
        ['2 × 0,0192 = 0,0384', true, 'Deux fois la plus petite des deux queues. C\'est ce que fait 2 * min(…, …) en R, quand les deux queues ne sont pas symétriques.'],
        ['2 × 0,9808 = 1,96', false, 'On double la plus <b>petite</b> queue : 1,96 dépasse 1, ce n\'est pas une probabilité.'],
        ['0,0192', false, 'C\'est la p-valeur d\'un test unilatéral (à gauche). Le bilatéral regarde les deux sens : deux fois plus.']] },
      scene: (S) => deuxQueues(S, { R: RZ, f: fN0, t: VAL3.z, tnom: 'z', g: VAL3.pz_g, d: VAL3.pz_d, p: VAL3.pz_bi }) },

    { titre: 'Le sens dans t.test',
      cours: [
        { texte: '<p><code>t.test</code> a un argument <code>alternative</code> pour le sens de H₁. Ses valeurs sont des textes, entre guillemets :</p>'
            + H.table(['H₁', 'alternative ='], [['m ≠ m₀', '<code>"two.sided"</code> (le défaut)'], ['m &lt; m₀', '<code>"less"</code>'], ['m &gt; m₀', '<code>"greater"</code>']]),
          faire: 'Exécute.', action: { r: 't.test(x, mu = 10, alternative = "two.sided")' },
          apres: '<p>Le test du niveau 2 : t = 2.1291, df = 29, p-value = 0.04186, et la ligne <b>alternative hypothesis</b> : « true mean is not equal to 10 ».</p>',
          scene: (S) => sortie3(S, 'two') },
        { texte: '<p>Changer le sens ne change ni t ni df : seules la p-valeur et la ligne <b>alternative hypothesis</b> bougent.</p>',
          faire: 'Regarde les trois sorties.', action: { bascule: ['"two.sided"', '"less"', '"greater"'] },
          apres: ['<p>« not equal to 10 », p = 0,04186.</p>', '<p>« less than 10 », p = 0,9791 : les données vont dans l\'autre sens.</p>', '<p>« greater than 10 », p = 0,02093.</p>'],
          scene: (S, c) => sortie3(S, ['two', 'less', 'greater'][c.choix ?? 0]) }
      ],
      q: { p: 'Fais le test de la mission (H₁ : m &gt; 10) avec <code>t.test</code>.', r: {
        depart: 't.test(x, mu = 10, alternative = ___)',
        choix: [
          ['"greater"', ['"less"', '"less" teste H₁ : m &lt; 10, le sens opposé : R trouve p = 0,979.'], ['"two.sided"', 'C\'est le bilatéral, H₁ : m ≠ 10 : R trouve p = 0,0419.'],
            ['greater', 'Sans guillemets, R cherche une variable nommée greater et s\'arrête : « object \'greater\' not found ».']]
        ],
        indices: ['Les valeurs d\'alternative sont des textes : entre guillemets.', 'H₁ : m &gt; 10, « plus grand » en anglais.'],
        ex: 'p-value = 0,02093 &lt; 0,05 : on rejette H₀. La ligne alternative dit « true mean is greater than 10 ». C\'est la moitié de la p-valeur bilatérale : t_obs est du côté de H₁.' } },
      scene: (S, r) => sortie3(S, r.repondu ? 'greater' : 'two') },

    { titre: 'Unilatéral ou bilatéral : conclure',
      cours: [
        { texte: '<p>Mêmes données, trois tests. La frontière d\'un seul côté est plus proche de 0 : le test unilatéral rejette plus facilement, <b>de son côté</b>.</p>',
          faire: 'Exécute les trois tests.', action: { r: 't.test(x, mu = 10, alternative = "two.sided")\n\nt.test(x, mu = 10, alternative = "less")\nt.test(x, mu = 10, alternative = "greater")' },
          apres: '<p>p = 0,04186 (two.sided), 0,9791 (less), 0,02093 (greater). Avec α = 3 %, seul « greater » rejetterait (0,0209 &lt; 0,03 &lt; 0,0419) ; avec α = 1 %, aucun.</p><p>Le sens de H₁ se lit donc dans l\'<b>énoncé</b> (ce qu\'on soupçonne : « plus grand », « plus de sel »), jamais dans les données.</p>',
          scene: (S) => uniBi(S) }
      ],
      q: { p: 'Quelle conclusion écrire pour la mission ?', colonne: true, o: [
        ['Au risque 5 %, on rejette H₀ : la moyenne est significativement plus grande que 10 (test unilatéral, p = 0,021).', true, 'Risque, sens du test, décision, conclusion dans le sens de H₁, p-valeur : tout y est.'],
        ['Au risque 5 %, on conserve H₀, car p = 0,021 est plus petit que 0,05.', false, 'C\'est l\'inverse : on rejette quand p &lt; α.'],
        ['H₁ a 97,9 % de chances d\'être vraie.', false, '0,979 est la p-valeur de l\'autre sens (« less »), et une p-valeur n\'est jamais la probabilité qu\'une hypothèse soit vraie.']] },
      scene: (S) => uniBi(S) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais placer la zone de rejet du côté de H₁, calculer un seuil et une p-valeur d\'un seul côté, et donner le sens à t.test.'
        + H.cle('Le sens de H₁ vient de l\'énoncé. Seuil à gauche : quantile α, <code>qnorm(0.05, m1, sd1)</code> ; à droite : quantile 1 − α, <code>1.52+qnorm(0.95)*.5/sqrt(25)</code>. '
          + 'p-valeur d\'une queue : <code>pnorm(…)</code> à gauche, <code>1 - pnorm(…)</code> à droite ; bilatéral : 2 × la plus petite queue, <code>2 * (1 - pnorm(abs(z)))</code>. '
          + 'En une ligne : <code>t.test(x, mu = 10, alternative = "greater")</code> ("less", "two.sided"), et on lit la ligne alternative.'),
      scene: (S) => sens3(S, 'greater', { t: VAL.t_obs }) }
  ]
});

/* =====================================================================================================================
   Niveau 4 · Une fonction de test (titre dans matiere.js : « Ta fonction de test »).
   Source (non affichée) : APD_S7_ExercicesTestAdeGaus_R : la fonction test_variance_mu_connue (cellule 4, recopiée telle
   quelle : arguments, alternative = "two.sided" par défaut, n <- length(x), Y_obs, if / else if / else selon le sens,
   2 * min(…), cat(…), return(invisible(list(…)))) ; exercice 1 : exo1 (35 valeurs), μ = 50 connue, H0 : σ² = 100 contre
   σ² < 100 (appel "less"), puis bilatéral (appel "two.sided") ; le calcul à la main de l'exercice 1 (n <- 35, sigma0_sq,
   sum_sq_known_mean, Q_obs, p_value_less). Le test d'une variance lui-même est le sujet du monde 6 (m6-n1) : ici, seule la
   mécanique de la fonction est enseignée ; la statistique Y = Σ(xᵢ − μ)² / σ0², de loi du khi-deux à n ddl sous H0, est
   donnée (pchisq est connu depuis m2-n2).
   Vérifié avec Rscript 4.6.1 : Y_obs = 19,93243 ; "less" 0,01920886 ; "greater" 0,9807911 ; "two.sided" 0,03841772.
   Pièges : écarts à mean(exo1) → Y = 17,67691 ; sum(x − mu)² → 78,94322 ; sigma0_carre = 10 → 199,3243 (p = 1) ;
   lower.tail = FALSE dans la branche "less" → 0,981 ; 2 × max → 1,961582.
   Progression : fonctions (function, return) et si (if / else) acquis ; la fonction de test nouvelle (arguments et défaut,
   if / else if / else sur alternative, 2 * min, invisible(list(…))) ; lois (pchisq) en rappel. */
const FCT4 = String.raw`test_variance_mu_connue <- function(x, mu, sigma0_carre, alternative = "two.sided") {
  n <- length(x)
  
  # Calcul de la statistique de test avec la vraie moyenne connue mu
  Y_obs <- sum((x - mu)^2) / sigma0_carre
  
  # Calcul de la p-value selon l'hypothèse alternative
  if (alternative == "less") {
    p_val <- pchisq(Y_obs, df = n)
  } else if (alternative == "greater") {
    p_val <- pchisq(Y_obs, df = n, lower.tail = FALSE)
  } else { # "two.sided" (bilatéral)
    p_val <- 2 * min(pchisq(Y_obs, df = n), pchisq(Y_obs, df = n, lower.tail = FALSE))
  }
  
  # Affichage des résultats
  cat("--- Test d'une variance avec moyenne connue ---\n")
  cat("Statistique du Khi-deux (Y obs) :", Y_obs, "\n")
  cat("Degrés de liberté (df)          :", n, "\n")
  cat("p-value                         :", p_val, "\n")
  
  return(invisible(list(statistic = Y_obs, df = n, p.value = p_val)))
}`;
const EXO1_R = String.raw`exo1 <- c(
 40.34, 52.22, 58.68, 31.23, 53.43, 54.05, 45.40, 45.63, 45.48, 42.88, 46.18, 42.01,
 43.79, 50.52, 57.68, 49.12, 45.91, 42.71, 43.30, 69.33, 51.07, 46.07, 46.48, 53.68,
 44.45, 38.41, 54.60, 41.81, 49.88, 42.51, 58.82, 46.20, 44.32, 45.99, 36.97
)`;
const MAIN4 = String.raw`n <- 35
sigma0_sq <- 100
sum_sq_known_mean <- sum((exo1-50)^2)

Q_obs <- sum_sq_known_mean / sigma0_sq
p_value_less <- pchisq(Q_obs, df = n)

c(
  statistic = Q_obs,
  df = n,
  p_value = p_value_less,
  reject_H0 = p_value_less < alpha
)`;
const APPEL_LESS = 'test_variance_mu_connue(x = exo1, mu = 50, sigma0_carre = 100, alternative = "less")';
const APPEL_BI = 'test_variance_mu_connue(x = exo1, mu = 50, sigma0_carre = 100, alternative = "two.sided")';
const PRELUDE4 = 'alpha <- 0.05\n' + EXO1_R + '\n' + FCT4;
const VAL4 = { Y: 19.93243, pl: 0.01920886, pg: 0.9807911, pbi: 0.03841772 };
/* la « machine » : les entrées, les parties de la fonction (faites en vert, en cours en jaune), la liste rendue */
const PARTIES4 = [['n <- length(x)', 'la taille de l\'échantillon'], ['Y_obs <- sum((x - mu)^2) / sigma0_carre', 'la statistique'],
  ['if / else if / else', 'la p-valeur selon le sens'], ['cat(…)', 'affiche les résultats'], ['return(invisible(list(…)))', 'rend les résultats']];
function machine(S, o = {}) {
  const fait = o.fait ?? 0, ici = o.ici || [];
  let h = '';
  [['x', 'exo1 : 35 valeurs'], ['mu', '50'], ['sigma0_carre', '100'], ['alternative', o.alt || '"two.sided"']].forEach(([n, v], i) => {
    const y = 60 + i * 76;
    h += `<rect x="12" y="${y}" width="222" height="58" rx="12" fill="#eef2ff" stroke="${BLEU}" stroke-width="2.5"/>`
      + D.txt(123, y + 24, n, `font-size="16" font-weight="800" fill="${BLEU}" ${D.MONO}`) + D.txt(123, y + 45, H.esc(v), `font-size="13" font-weight="700" fill="${GRIS}" ${D.MONO}`)
      + D.fleche(236, y + 29, 296, 212, { couleur: BLEU, ep: 2.5 });
  });
  h += `<rect x="300" y="24" width="320" height="352" rx="18" fill="#fff" stroke="${ENCRE}" stroke-width="3"/>`
    + D.txt(460, 52, 'test_variance_mu_connue', `font-size="16" font-weight="800" fill="${ENCRE}" ${D.MONO}`);
  PARTIES4.forEach(([code, role], i) => {
    const y = 68 + i * 60, e = i < fait ? 'fait' : ici.includes(i) ? 'ici' : 'vide';
    const fond = { fait: '#dcfce7', ici: '#fef3c7', vide: '#f4f6fb' }[e], bord = { fait: VERT, ici: '#d97706', vide: '#c7cede' }[e];
    h += `<rect x="316" y="${y}" width="288" height="50" rx="10" fill="${fond}" stroke="${bord}" stroke-width="${e === 'ici' ? 3 : 1.8}" ${e === 'vide' ? 'stroke-dasharray="6 5"' : ''}/>`
      + D.txt(460, y + 22, H.esc(code), `font-size="${code.length > 30 ? 11.5 : 14}" font-weight="800" fill="${e === 'vide' ? PALE : ENCRE}" ${D.MONO}`)
      + D.txt(460, y + 41, H.esc(role), `font-size="12.5" font-weight="700" fill="${e === 'vide' ? PALE : GRIS}"`);
  });
  const sor = o.sorties || [['statistic', '?'], ['df', '?'], ['p.value', '?']];
  sor.forEach(([n, v], i) => {
    const y = 80 + i * 92;
    h += `<rect x="680" y="${y}" width="200" height="64" rx="12" fill="#f5f3ff" stroke="${VIOLET}" stroke-width="2.5"/>`
      + D.txt(780, y + 27, `$${n}`, `font-size="16" font-weight="800" fill="${VIOLET}" ${D.MONO}`) + D.txt(780, y + 50, v, `font-size="15" font-weight="800" fill="${ENCRE}"`)
      + D.fleche(622, 212, 678, y + 32, { couleur: VIOLET, ep: 2.5 });
  });
  S.dessine(`<g>${h}</g>`);
}
const SORTIES4 = p => [['statistic', '19,932'], ['df', '35'], ['p.value', p == null ? '?' : virg(p, 4)]];
/* ce qu'affichent les cat(…) de la fonction (Rscript 4.6.1) */
const CAT4 = p => ['> ' + (p === VAL4.pbi ? APPEL_BI : APPEL_LESS).replace('test_variance_mu_connue', 'test_variance_mu_connue'), '--- Test d\'une variance avec moyenne connue ---',
  'Statistique du Khi-deux (Y obs) : 19.93243 ', 'Degrés de liberté (df)          : 35 ', `p-value                         : ${p === VAL4.pbi ? '0.03841772' : '0.01920886'} `];

const SCRIPT4 = [
  [-1, '# Les données et la fonction (déjà dans ton script)'], [-1, 'exo1 <- c(40.34, 52.22, …)    # 35 valeurs'], [-1, 'test_variance_mu_connue <- function(…) { … }'],
  [1, '# 1. H1 : sigma^2 < 100'], [1, APPEL_LESS],
  [2, '# 2. Le même calcul, à la main'], [2, 'Q_obs <- sum_sq_known_mean / sigma0_sq'], [2, 'p_value_less <- pchisq(Q_obs, df = n)'],
  [5, '# 3. Bilatéral'], [5, APPEL_BI]
];

JEU.niveau('m5-n4', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE4 },
  description: 'Une fonction de test vue comme une machine : quatre entrées (les données, mu, sigma0_carre, le sens), ses parties qui s\'allument, et les trois résultats qu\'elle rend',
  astuce: 'Choisis le code dans les menus : il tourne pour de vrai dans R (▶ Exécuter, gratuit). Seul « Vérifier » compte. À droite, ton script se construit.',
  panneau: panneauScript(SCRIPT4, [[-1, 'exo1', '35 valeurs ; μ = 50 connue'], [1, 'Y_obs ; p "less"', '19,932 ; 0,0192'], [2, 'à la main', '0,0192 : pareil'],
    [5, 'p "two.sided"', '0,0384']],
    'Le test', 'H₀ : σ² = 100 · H₁ : σ² &lt; 100 · α = 5 %'),
  etapes: [
    { titre: 'La mission',
      texte: `Pour certains tests, R n'a <b>pas</b> de fonction toute faite. On écrit alors la sienne, qui marche pour n'importe quelles données et n'importe quel sens de H₁.
        <p>L'exemple : 35 mesures rangées dans <code>exo1</code>, d'une loi normale de moyenne <b>connue μ = 50</b>. On se demande si leur variance σ² est plus petite que 100 :</p>
        ${APD.f('H<sub>0</sub> : σ² = 100 &nbsp; contre &nbsp; H<sub>1</sub> : σ² &lt; 100, &nbsp; au risque α = 5 %')}
        <p>La statistique de ce test est Y = Σ(xᵢ − μ)² / σ₀², qui suit la loi du khi-deux à n degrés de liberté si H₀ est vraie (ce test sera le sujet du monde 6). Ici, l'important est la <b>fonction</b> : <code>test_variance_mu_connue</code>, déjà dans ton script.</p>
        <p>Ta mission : comprendre chacune de ses parties (sur la scène), l'appeler, la compléter, et vérifier qu'elle redonne le calcul à la main.</p>`,
      scene: (S) => machine(S) },

    { titre: 'Les arguments et leur valeur par défaut',
      cours: [
        { texte: '<p>La première ligne d\'une fonction donne ses <b>arguments</b> :</p>'
            + APD.r(['test_variance_mu_connue <- function(x, mu, sigma0_carre, alternative = "two.sided") {'])
            + H.table(['argument', 'rôle'], [['<code>x</code>', 'les données'], ['<code>mu</code>', 'la moyenne connue μ'], ['<code>sigma0_carre</code>', 'la variance de H₀, σ₀² (une variance, pas un écart-type)'], ['<code>alternative</code>', 'le sens de H₁ : "less", "greater" ou "two.sided"']])
            + '<p><code>alternative = "two.sided"</code> est une <b>valeur par défaut</b> : si on ne donne pas cet argument, le test est bilatéral.</p>',
          faire: 'Exécute, puis choisis "two.sided" et relance.', action: { r: 'test_variance_mu_connue(x = exo1, mu = 50, sigma0_carre = 100, alternative = ___)', choix: [['"less"', '"two.sided"']] },
          apres: '<p>"less" : p = 0,0192. "two.sided" : p = 0,0384. Même statistique (19,93), même df (35) : seul le sens change la p-valeur.</p>',
          scene: (S) => machine(S, { ici: [0, 1, 2, 3], alt: '"less"' }) }
      ],
      q: { p: 'Appelle la fonction pour la mission : μ = 50, H₀ : σ² = 100, H₁ : σ² &lt; 100.', r: {
        depart: 'test_variance_mu_connue(x = exo1, mu = ___, sigma0_carre = ___, alternative = ___)',
        choix: [
          ['50', ['100', 'mu est la moyenne connue (50) ; 100 est la variance de H₀, elle va dans sigma0_carre.']],
          ['100', ['10', 'sigma0_carre attend une <b>variance</b>, σ₀² = 100, pas l\'écart-type 10 : R trouverait Y = 199,3 et p = 1.']],
          ['"less"', ['"greater"', '"greater" teste σ² &gt; 100, le sens opposé : R trouve p = 0,981.'], ['"two.sided"', 'C\'est le bilatéral (σ² ≠ 100) : R trouve p = 0,0384. H₁ dit « plus petite » : "less".']]
        ],
        indices: ['mu : la moyenne connue ; sigma0_carre : la variance de H₀.', 'H₁ : σ² &lt; 100, « plus petit » en anglais.'],
        ex: 'Y_obs = 19,93 et p = 0,0192 &lt; 0,05 : on rejette H₀, la variance est significativement plus petite que 100.' } },
      scene: (S, r) => machine(S, { fait: r.repondu ? 5 : 0, alt: '"less"', sorties: SORTIES4(r.repondu ? VAL4.pl : null) }) },

    { titre: 'Dans la fonction : la statistique',
      cours: [
        { texte: '<p>Le corps de la fonction refait, pour <b>n\'importe quel</b> x, ce qu\'on écrirait à la main pour exo1. Voici le calcul à la main de la mission :</p>',
          faire: 'Exécute.', action: { r: MAIN4 },
          apres: '<p>statistic = 19,93, p_value = 0,0192, reject_H0 = 1 (TRUE). Dans la fonction, les nombres 35, 50 et 100 deviennent les arguments : <code>length(x)</code>, <code>mu</code>, <code>sigma0_carre</code>.</p>',
          scene: (S) => machine(S, { ici: [0, 1] }) }
      ],
      q: { p: 'Complète la taille et la statistique dans la fonction, puis appelle-la.', r: {
        depart: FCT4.replace('n <- length(x)', 'n <- ___').replace('sum((x - mu)^2) / sigma0_carre', '___ / sigma0_carre') + '\n\n' + APPEL_LESS,
        choix: [
          ['length(x)', ['length(mu)', 'mu est un seul nombre : length(mu) vaut 1, et R calculerait la p-valeur avec 1 degré de liberté. n est le nombre de valeurs des données x.'], ['sum(x)', 'sum(x) est la somme des valeurs (1661), pas leur nombre : pchisq avec 1661 ddl donne p = 0.']],
          ['sum((x - mu)^2)', ['sum((x - mean(x))^2)', 'μ est connue : on mesure les écarts à mu, pas à la moyenne de l\'échantillon. R trouverait Y = 17,68.'],
            ['sum(x - mu)^2', 'Le carré doit porter sur chaque écart, avant la somme. Ici on élève la somme au carré : Y = 78,94.']]
        ],
        indices: ['n : le nombre de valeurs de x, quel que soit x.', 'Y : la somme des carrés des écarts à la moyenne connue mu.'],
        ex: 'Y_obs = 19,93 et p = 0,0192 : exactement le calcul à la main. La fonction marche.' } },
      scene: (S, r) => machine(S, { fait: r.repondu ? 2 : 0, ici: r.repondu ? [] : [0, 1], alt: '"less"' }) },

    { titre: 'La p-valeur selon le sens : if / else if / else',
      cours: [
        { texte: '<p>Une seule fonction, trois sens possibles. Le sens est choisi par une suite de tests : <code>if (…) { … } else if (…) { … } else { … }</code>. R prend la <b>première</b> branche dont la condition est vraie ; <code>else</code> attrape tout le reste.</p>'
            + H.table(['alternative', 'p-valeur', 'en R'], [['"less"', 'aire à gauche de Y_obs', '<code>pchisq(Y_obs, df = n)</code>'], ['"greater"', 'aire à droite', '<code>pchisq(Y_obs, df = n, lower.tail = FALSE)</code>'], ['sinon (bilatéral)', '2 × la plus petite', '<code>2 * min(…, …)</code>']])
            + '<p>La loi du khi-deux n\'est pas symétrique : pour le bilatéral, on prend bien le <b>min</b> des deux aires (niveau 3).</p>',
          faire: 'Clique chaque sens.', action: { bascule: ['"less"', '"greater"', '"two.sided"'] },
          apres: ['<p>"less" : R entre dans la 1re branche, p = 0,0192.</p>', '<p>"greater" : la 1re condition est fausse, R entre dans la 2e, p = 0,981.</p>', '<p>"two.sided" : les deux conditions sont fausses, R va dans le else, p = 2 × min(0,0192 ; 0,981) = 0,0384.</p>'],
          scene: (S, c) => machine(S, { fait: 2, ici: [2], alt: ['"less"', '"greater"', '"two.sided"'][c.choix ?? 0], sorties: SORTIES4([VAL4.pl, VAL4.pg, VAL4.pbi][c.choix ?? 0]) }) }
      ],
      q: { p: 'Complète la branche "less" et la branche bilatérale, puis appelle la fonction dans les deux sens.', r: {
        depart: FCT4.replace('    p_val <- pchisq(Y_obs, df = n)\n', '    p_val <- ___\n').replace('2 * min(', '2 * ___(') + '\n\n' + APPEL_LESS + '\n' + APPEL_BI,
        choix: [
          ['pchisq(Y_obs, df = n)', ['pchisq(Y_obs, df = n, lower.tail = FALSE)', 'C\'est l\'aire à droite, celle de "greater" : pour "less", R trouverait 0,981.'], ['qchisq(Y_obs, df = n)', 'qchisq attend une probabilité et rend un quantile : avec 19,93, R renvoie NaN.']],
          ['min', ['max', 'On double la plus <b>petite</b> aire : avec max, R trouve 1,96, plus que 1.'], ['sum', 'Les deux aires font 1 en tout : R trouverait 2.']]
        ],
        indices: ['"less" : l\'aire à gauche de Y_obs (le défaut de pchisq).', 'Bilatéral : deux fois la plus petite des deux aires.'],
        ex: '"less" : 0,0192 ; "two.sided" : 0,0384. Les deux appels utilisent la même fonction.' } },
      scene: (S, r) => machine(S, { fait: r.repondu ? 3 : 2, ici: r.repondu ? [] : [2], alt: '"two.sided"', sorties: SORTIES4(r.repondu ? VAL4.pbi : null) }) },

    { titre: 'Afficher et rendre les résultats',
      cours: [
        { texte: '<p>La fin de la fonction fait deux choses :</p><ul>'
            + '<li><code>cat(…)</code> <b>affiche</b> des textes et des nombres ; <code>"\\n"</code> passe à la ligne ;</li>'
            + '<li><code>return(invisible(list(statistic = Y_obs, df = n, p.value = p_val)))</code> <b>rend</b> les trois résultats dans une liste nommée, comme <code>t.test</code>. <code>invisible</code> évite de les afficher une deuxième fois.</li></ul>',
          faire: 'Exécute.', action: { r: APPEL_LESS },
          apres: '<p>Seules les lignes de <code>cat</code> s\'affichent. La liste est rendue sans bruit : rangée dans une variable, elle se lirait avec <code>$</code>, par exemple <code>$p.value</code>, comme pour <code>t.test</code>.</p>',
          scene: (S) => consoleR(S, CAT4(VAL4.pl), 4) }
      ],
      q: { p: 'La fonction finit par <code>return(invisible(list(statistic = Y_obs, df = n, p.value = p_val)))</code>. Qu\'est-ce que cela change ?', colonne: true, o: [
        ['Elle rend les trois résultats dans une liste, sans les afficher une deuxième fois', true, 'invisible cache l\'affichage, pas le résultat : la liste est bien rendue, et ses morceaux se lisent avec $statistic, $df, $p.value.'],
        ['Elle n\'affiche rien du tout', false, 'Les cat(…), plus haut dans la fonction, affichent déjà le résumé. invisible ne cache que la liste rendue.'],
        ['Elle efface Y_obs et p_val', false, 'Rien n\'est effacé : la liste contient justement Y_obs, n et p_val, sous les noms statistic, df et p.value.']] },
      scene: (S, r) => machine(S, { fait: r.repondu ? 5 : 3, ici: r.repondu ? [] : [3, 4], alt: '"less"', sorties: SORTIES4(VAL4.pl) }) },

    { titre: 'Conclure, dans les deux sens',
      cours: [
        { texte: '<p>La même fonction répond aussi à la question bilatérale : la variance <b>diffère</b>-t-elle de 100 ?</p>',
          faire: 'Exécute.', action: { r: APPEL_BI },
          apres: '<p>p = 0,0384 &lt; 0,05 : on rejette aussi H₀ en bilatéral. En unilatéral, la p-valeur était deux fois plus petite (0,0192).</p>',
          scene: (S) => consoleR(S, CAT4(VAL4.pbi), 4) }
      ],
      q: { p: 'Quelle conclusion écrire pour la mission (H₁ : σ² &lt; 100) ?', colonne: true, o: [
        ['Au risque 5 %, on rejette H₀ : la variance est significativement plus petite que 100 (p = 0,019).', true, 'Risque, sens du test, décision, conclusion dans le sens de H₁, p-valeur : tout y est.'],
        ['Au risque 5 %, on conserve H₀, car Y_obs = 19,9 est plus petit que 100.', false, 'On ne compare pas Y_obs à σ₀² : on compare la p-valeur (0,019) à α. Elle est plus petite : on rejette.'],
        ['On a prouvé que σ² = 19,9.', false, '19,93 est la statistique Y_obs, pas une estimation de σ². Le test dit seulement que σ² est probablement plus petite que 100.']] },
      scene: (S) => machine(S, { fait: 5, alt: '"less"', sorties: SORTIES4(VAL4.pl) }) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais lire, compléter et appeler une fonction de test écrite pour un test que R n\'a pas.'
        + H.cle('Une fonction de test : <code>function(x, mu, sigma0_carre, alternative = "two.sided")</code> (valeur par défaut) ; <code>n &lt;- length(x)</code> ; '
          + 'la statistique <code>Y_obs &lt;- sum((x - mu)^2) / sigma0_carre</code> ; la p-valeur selon le sens avec <code>if (alternative == "less") { … } else if (alternative == "greater") { … } else { … }</code>, '
          + 'le bilatéral avec <code>2 * min(…, …)</code> ; <code>cat(…)</code> affiche ; <code>return(invisible(list(statistic = …, df = …, p.value = …)))</code> rend les résultats. '
          + 'On la vérifie contre le calcul à la main.'),
      scene: (S) => machine(S, { fait: 5, alt: '"less"', sorties: SORTIES4(VAL4.pl) }) }
  ]
});
})();
