/* Monde 7 · Puissance et taille d'échantillon — la probabilité qu'un test détecte un vrai effet, puis le plus petit n.
   Version 2 de la matière (Dayan, 2026-12-07), modèle m5-n2 : le jeu se suffit à lui-même (aucun renvoi aux supports), tout le
   code choisi par le joueur tourne dans le vrai R de la page, le panneau « Ton script » se remplit au fil des étapes.
   Code (Dayan, 2026-12-08) : uniquement le code des notebooks, tel quel (cellules recopiées par String.raw).

   Source (non affichée) : APD_S5a partie 8, « Excès de sel » (β du test de 3APA et β* du fabricant, en une ligne avec pnorm et
   qnorm ; le graphique des deux lois : m1 <- 1.80, sd1 <- .5/sqrt(25), m2 <- 1.52, z_crit <- qnorm(0.05, m1, sd1)) et partie 4
   (β, puissance 1 − β, α et β en sens inverse, n grand ⇒ puissance proche de 1) ; APD_S7_ExercicesTestAdeGaus_R :
   power_variance_known_mean_less (exercice 1), power_variance_unknown_mean_two_sided + vapply + which(…)[1] (exercice 2),
   power_f_test_ratio et sa courbe (exercice 4, ech1 / ech2), pwr::pwr.t2n.test (exercice 4, d = 0,5).
   Le test Z de S6b (m5-n1) n'a pas de calcul de puissance dans les notebooks : m7-n1 travaille sur l'excès de sel.
   power_welch_t_test (S7, exercice 5 : loi de Student non centrale, ncp) n'est pas utilisé : il demanderait une notion de plus.

   Progression (PROGRESSION-R.md) :
   - m7-n1 : puissance Z nouvelle (β en une ligne, 1 − β) ; puissance (m4), normale (pnorm, qnorm) en rappel ;
   - m7-n2 : puissance variance nouvelle (mise à l'échelle sous H1 : σ0²/σ1², / variance_ratio) ; lois acquises ;
   - m7-n3 : n minimal nouveau (vapply, which(…)[1], pwr::pwr.t2n.test) ; puissance variance en rappel.
   Paquet pwr (m7-n3) absent en local : ses nombres sont recalculés en R de base avec la formule de pwr.t2n.test
   (pt non central, ncp = d / sqrt(1/n1 + 1/n2)) : 0,5325073 (d = 0,5), 0,9830964 (d = 1) → à vérifier dans webR. */
(() => {
const { D, H } = JEU;
const L = APD.loi;
const ROSE = '#be185d', VERT = '#157347', ROUGE = '#b42318', BLEU = '#2554c7', VIOLET = '#7c3aed', ENCRE = '#1b2440', GRIS = '#55607a',
  PALE = '#9aa6bd', ORANGE = '#d97706', OLIVE = '#4d7c0f';

/* ---------------- aides communes au monde ---------------- */
const virg = (v, d = 3) => v == null || !Number.isFinite(v) ? '?' : String(Math.round(v * 10 ** d) / 10 ** d).replace('.', ',').replace('-', '−');
const fini = v => v != null && Number.isFinite(v);
const T = (x, y, t, taille = 15, couleur = ENCRE, plus = '') =>
  D.txt(x, y, t, `font-size="${taille}" font-weight="800" fill="${couleur}" stroke="#fff" stroke-width="4" paint-order="stroke" ${plus}`);
const fait = (r, k) => r.i > k || (r.i === k && r.repondu);
/* panneau « Ton script » : script = [[étape, ligne], …] (étape −1 : déjà connu) ; champs = [[étape, nom, valeur], …] */
const panneauScript = (script, champs, titre, sous) => r => {
  const lignes = script.filter(([k]) => fait(r, k)).map(([, l]) => l);
  const neuves = script.filter(([k]) => r.i === k && r.repondu).length;
  const nb = champs.filter(([k]) => k < 0 || fait(r, k)).map(([k, nom, val]) => H.champ(nom, val, r.i === k ? 'new' : ''));
  return H.code(lignes, neuves ? lignes.length - 1 : -1) + H.env('data', titre, sous, nb.join(''));
};
const ymaxDe = (fs, de, a) => { let m = 0; for (const f of fs) for (let i = 1; i < 240; i++) { const d = f(de + (a - de) * i / 240); if (Number.isFinite(d)) m = Math.max(m, d); } return m * 1.15; };
/* densités dans un repère : o = { R, zones: [{ f, u, v, couleur, opacite }], courbes: [{ f, couleur, ep, pointille }],
   marques: [{ v, label, couleur, haut, dx }], textes: [[x, y, texte, couleur, taille]] (en pixels), titre } */
function trace(S, o) {
  let h = o.R.svg;
  (o.zones || []).forEach(z => { h += o.R.aire(z.f, z.u, z.v, { couleur: z.couleur, opacite: z.opacite ?? 0.45 }); });
  (o.courbes || []).forEach(c => { h += o.R.courbe(c.f, { couleur: c.couleur, ep: c.ep || 3, pointille: c.pointille }); });
  (o.marques || []).forEach(m => { h += o.R.marque(m.v, { label: m.label, couleur: m.couleur || ROUGE, haut: m.haut ?? 200, dx: m.dx || 0 }); });
  (o.textes || []).forEach(([x, y, t, c, ta]) => { h += T(x, y, t, ta || 15, c || ENCRE); });
  if (o.titre) h += T(450, 24, o.titre, 17);
  S.dessine(`<g>${h}</g>`);
}
/* une courbe de puissance : pts = [[x, puissance, étiquette?], …] (nombres de R), o = { xmax, xgrad, xlab, seuil, ligne: [[x, p], …], titre } */
function courbeP(S, pts, o = {}) {
  const x0 = 100, y0 = 330, w = 730, h = 270, X = v => x0 + v / o.xmax * w, Y = p => y0 - p * h;
  let s = '';
  [0, 0.25, 0.5, 0.75, 1].forEach(p => { s += `<path d="M${x0} ${Y(p)}H${x0 + w}" stroke="#e3e7f0" stroke-width="1.5"/>` + D.txt(x0 - 14, Y(p) + 5, virg(p, 2), `font-size="13" fill="${GRIS}" text-anchor="end"`); });
  (o.xgrad || []).forEach(v => { s += `<path d="M${X(v)} ${y0}v7" stroke="${GRIS}" stroke-width="2"/>` + D.txt(X(v), y0 + 24, String(v).replace('.', ','), `font-size="13" fill="${GRIS}"`); });
  s += `<path d="M${x0} ${y0}H${x0 + w}M${x0} ${y0}V${y0 - h - 12}" stroke="${GRIS}" stroke-width="2"/>`
    + D.txt(x0 + w, y0 + 46, o.xlab || '', `font-size="14" font-weight="800" fill="#33415f" text-anchor="end"`)
    + D.txt(x0 - 6, y0 - h - 22, 'puissance', `font-size="14" font-weight="800" fill="#33415f" text-anchor="start"`);
  if (fini(o.seuil)) s += `<path d="M${x0} ${Y(o.seuil)}H${x0 + w}" stroke="${ROUGE}" stroke-width="2" stroke-dasharray="7 6"/>` + T(x0 + w - 4, Y(o.seuil) - 8, virg(o.seuil, 2), 14, ROUGE, 'text-anchor="end"');
  if (o.ligne) s += `<path d="M${o.ligne.map(([x, p]) => `${X(x).toFixed(1)} ${Y(p).toFixed(1)}`).join('L')}" fill="none" stroke="${OLIVE}" stroke-width="3" stroke-linejoin="round"/>`;
  pts.forEach(([x, p, lab]) => { if (!fini(p)) return; s += `<circle cx="${X(x)}" cy="${Y(p)}" r="7" fill="#fff" stroke="${BLEU}" stroke-width="3"/>` + (lab ? T(X(x), Y(p) - 14, lab, 14, BLEU) : ''); });
  if (o.titre) s += T(450, 24, o.titre, 17);
  S.dessine(`<g>${s}</g>`);
}

/* ---------------- les cellules des notebooks, recopiées telles quelles ---------------- */
const PVK_CELL = String.raw`power_variance_known_mean_less <- function(n, sigma0_sq, sigma1_sq, alpha = 0.05) {
  critical_Q <- qchisq(alpha, df = n)
  pchisq((sigma0_sq / sigma1_sq) * critical_Q, df = n)
}

power_variance_known_mean_less(
  n = 12, sigma0_sq = 100, sigma1_sq = 50, alpha = 0.05
)

# Bonus : n = 100
power_variance_known_mean_less(
  n = 100, sigma0_sq = 100, sigma1_sq = 50, alpha = 0.05
)`;
const PVU_CELL = String.raw`power_variance_unknown_mean_two_sided <- function(
    n, sigma0_sq, sigma1_sq, alpha = 0.05) {
  df <- n - 1
  lower <- qchisq(alpha / 2, df = df)
  upper <- qchisq(1 - alpha / 2, df = df)
  ratio <- sigma0_sq / sigma1_sq

  pchisq(ratio * lower, df = df) +
    (1 - pchisq(ratio * upper, df = df))
}

candidate_n <- 2:200
candidate_power <- vapply(
  candidate_n,
  power_variance_unknown_mean_two_sided,
  numeric(1),
  sigma0_sq = 4,
  sigma1_sq = 9,
  alpha = 0.05
)

n_required <- candidate_n[which(candidate_power >= 0.95)[1]]

c(
  n_required = n_required,
  power_previous_n = candidate_power[which(candidate_n == n_required - 1)],
  power_at_n = candidate_power[which(candidate_n == n_required)]
)`;
const ECH_CELL = String.raw`ech1 <- c(4.651, 9.499, 6.919, 8.527, 6.318, 12.572, 13.919, 2.205, 10.357, 
          10.602, 4.698, 10.606, 7.162, 8.305, 10.079, 9.19, 8.081, 8.5, 
          7.524, 7.133, 8.671, 0.103, 9.233, 12.994, 4.467, 5.01, 12.387, 
          5.219, 11.49, 5.57, 7.05, 5.691
)

ech2 <- c(5.228, 6.768, 4.779, 6.718, 3.893, 2.311, 3.687, 4.813, 6.944, 
          0, 4.369, 4.153, 4.65, 6.683, 2.232, 8.404, 5.492, 0.01, 
          4.311, 7.947, 7.604, 3.724, 4.774, 4.268, 6.433, 1.129, 5.911, 
          4.961, 5.591, 3.226, 3.661, 6.543, 2.584, 4.188, 5.794, 1.301, 0.03
)

c(
  n1 = length(ech1),
  mean1 = mean(ech1),
  var1 = var(ech1),
  n2 = length(ech2),
  mean2 = mean(ech2),
  var2 = var(ech2)
)`;
const PF_CELL = String.raw`power_f_test_ratio <- function(
    n1, n2, variance_ratio, alpha = 0.05) {
  df1 <- n1 - 1
  df2 <- n2 - 1

  lower <- qf(alpha / 2, df1, df2)
  upper <- qf(1 - alpha / 2, df1, df2)

  pf(lower / variance_ratio, df1, df2) +
    pf(upper / variance_ratio, df1, df2, lower.tail = FALSE)
}

power_ratio_2 <- power_f_test_ratio(
  length(ech1), length(ech2),
  variance_ratio = 2,
  alpha = 0.05
)

power_ratio_2`;
const COURBE_CELL = String.raw`variance_ratios <- seq(0.2, 10, length.out = 300)

powers <- vapply(
  variance_ratios,
  power_f_test_ratio,
  numeric(1),
  n1 = length(ech1),
  n2 = length(ech2),
  alpha = 0.05
)

plot(
  variance_ratios, powers,
  type = "l",
  xlab = expression(sigma[1]^2 / sigma[2]^2),
  ylab = "Puissance",
  ylim = c(0, 1)
)
abline(h = 0.80, lty = 2)`;
const PWR_CELL = String.raw`pwr::pwr.t2n.test(
  n1 = length(ech1),
  n2 = length(ech2),
  d = 0.5,
  sig.level = 0.05,
  alternative = "two.sided"
)`;
const EXO2_CELL = String.raw`data_exo2 <- c(
    1.16, 2.7, -0.06, 2.01, 1.65, 0.89, 0.06, -1.28, 3.89, 3.18, -0.45, 1.93, 1.53, 2.06, 1.9, 1.27, 
    2.62, 0.85, 1.1, 1.37, 0.33, 3.95, 0.79, 2.08, -0.12, 1.52, 3.25, 0.89, 2.43, 2.08, 1.23
)
length(data_exo2)`;

/* =====================================================================================================================
   Niveau 1 · La puissance d'un test Z (l'excès de sel).
   Source (non affichée) : S5a partie 8 (3APA : H0 : m = 1,80 contre H1 : m = 1,52, σ = 0,5, n = 25, m̂ = 1,67 ; seuil
   1.8+qnorm(0.05)*.5/sqrt(25) ; β = 1-pnorm((1.80-1.52)/.5*sqrt(25)+qnorm(.05)) ; le fabricant : H0* : m = 1,52, β* =
   pnorm((1.52-1.80)/.5*sqrt(25)+qnorm(1-.05)) ; graphique : m1 <- 1.80 (μ sous H0), sd1 <- .5/sqrt(25), m2 <- 1.52,
   z_crit <- qnorm(0.05, m1, sd1)) ; partie 4 (puissance 1 − β, α et β en sens inverse, n grand ⇒ puissance → 1).
   Vérifié avec Rscript 4.6.1 : z_crit = 1,635515 ; β = 0,1240152 (puissance 0,8759848) ; β* = 0,1240152 ; n = 50 : 0,01030799 ;
   n = 100 : 3,82439e-05 ; n = 16 : 0,2758728 ; α = 10 % : 0,06445069 ; α = 1 % : 0,317874. Pièges : sqrt(5) → 0,6527131 ;
   sqrt(.5) → 0,8941444 ; qnorm(.95) → 4,4e-06 ; qnorm(.025) → 0,2004441 ; 1 - pnorm (β*) → 0,8759848 ; qnorm(.05) (β*) → 4,4e-06. */
const PRELUDE1 = 'm1 <- 1.80\nsd1 <- .5/sqrt(25)\nm2 <- 1.52\nsd2 <- .5/sqrt(25)\n\nmobs=1.67\n\nz_crit <- qnorm(0.05, m1, sd1)';
const VAL1 = { s: 1.635515, beta: 0.1240152, p: 0.8759848 };
const BETA = { 25: 0.1240152, 50: 0.01030799, 100: 3.82439e-05 };
/* la loi de m̂ sous H0 (pointillés) et sous H1 (vert), le seuil fixé sous H0 ; zone : 'alpha' (rouge), 'beta' (orange), 'puissance' (bleu) ;
   fab : le test du fabricant (H0 : 1,52, H1 : 1,80, rejet à droite) ; n et a changent l'écart-type et le seuil */
function pizza(S, o = {}) {
  const n = o.n ?? 25, a = o.a ?? 0.05, sd = 0.5 / Math.sqrt(n), h0 = o.fab ? 1.52 : 1.8, h1 = o.fab ? 1.8 : 1.52;
  const s = o.fab ? h0 + L.qnorm(1 - a) * sd : h0 + L.qnorm(a) * sd, de = 1.15, A = 2.2;
  const R = APD.repere({ x: 60, y: 46, w: 780, h: 250, de, a: A, ymax: 1.18 * 0.39894 / sd, grad: [[1.2, '1,2'], [1.3, '1,3'], [1.4, '1,4'], [1.5, '1,5'], [1.6, '1,6'], [1.7, '1,7'], [1.8, '1,8'], [1.9, '1,9'], [2, '2'], [2.1, '2,1']], titre: 'teneur moyenne en sel de 25 pizzas (g/100 g)' });
  const f0 = v => L.dnorm(v, h0, sd), f1 = v => L.dnorm(v, h1, sd), rejG = !o.fab;
  const zones = [], courbes = [], marques = [], textes = [];
  if (o.zone === 'alpha' || o.zone === 'tout') zones.push(rejG ? { f: f0, u: de, v: s, couleur: ROUGE } : { f: f0, u: s, v: A, couleur: ROUGE });
  if (o.zone === 'beta' || o.zone === 'tout') zones.push(rejG ? { f: f1, u: s, v: A, couleur: ORANGE, opacite: 0.5 } : { f: f1, u: de, v: s, couleur: ORANGE, opacite: 0.5 });
  if (o.zone === 'puissance' || o.zone === 'tout') zones.push(rejG ? { f: f1, u: de, v: s, couleur: BLEU, opacite: 0.35 } : { f: f1, u: s, v: A, couleur: BLEU, opacite: 0.35 });
  if (o.h0 !== false) courbes.push({ f: f0, couleur: GRIS, pointille: true, ep: 2.5 });
  if (o.h1 !== false) courbes.push({ f: f1, couleur: VERT, ep: 3.5 });
  marques.push({ v: s, label: `seuil ${virg(s)}`, haut: 232, dx: rejG ? -40 : 40 });
  const top = R.Y(0.39894 / sd) + 14;
  if (o.h0 !== false) textes.push([R.X(h0) + (o.fab ? -62 : 62), top, `H₀ : ${virg(h0, 2)}`, GRIS, 14]);
  if (o.h1 !== false) textes.push([R.X(h1) + (o.fab ? 62 : -62), top, `H₁ : ${virg(h1, 2)}`, VERT, 14]);
  if (fini(o.beta)) textes.push([o.fab ? 200 : 700, 84, `β = ${virg(o.beta)}`, ORANGE, 17]);
  if (fini(o.p)) textes.push([o.fab ? 200 : 700, 110, `puissance = ${virg(o.p)}`, BLEU, 17]);
  trace(S, { R, zones, courbes, marques, textes, titre: o.titre });
}

const SCRIPT1 = [
  [-1, '# Les deux lois (déjà connu)'], [-1, 'm1 <- 1.80  # mu H0'], [-1, 'sd1 <- .5/sqrt(25)'], [-1, 'm2 <- 1.52  # mu HA'], [-1, 'z_crit <- qnorm(0.05, m1, sd1)'],
  [2, '# 1. beta du test de 3APA'], [2, '1-pnorm((1.80-1.52)/.5*sqrt(25)+qnorm(.05))'],
  [3, '# 2. beta* du fabricant'], [3, 'pnorm((1.52-1.80)/.5*sqrt(25)+qnorm(1-.05))']
];

JEU.niveau('m7-n1', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE1 },
  description: 'La loi de la teneur moyenne en sel si H0 est vraie (pointillés) et si H1 est vraie (en vert), le seuil fixé sous H0, β en orange et la puissance en bleu',
  astuce: 'Choisis le code dans les menus : il tourne pour de vrai dans R (▶ Exécuter, gratuit). Seul « Vérifier » compte. À droite, ton script se construit.',
  panneau: panneauScript(SCRIPT1, [[-1, 'σ, n, m̂', '0,5 ; 25 ; 1,67'], [-1, 'z_crit', '1,636'], [2, 'β ; puissance (3APA)', '0,124 ; 0,876'], [3, 'β* (fabricant)', '0,124']],
    'L\'excès de sel', 'H₀ : m = 1,80 · H₁ : m = 1,52 · α = 5 %'),
  etapes: [
    { titre: 'La mission',
      texte: `Souviens-toi de l'excès de sel (monde 4) : 3APA pose <b>H₀ : m = 1,80</b> contre <b>H₁ : m = 1,52</b> (l'étiquette), avec 25 pizzas, σ = 0,5 connu, α = 5 %. Le laboratoire a trouvé m̂ = 1,67 : 3APA <b>conserve H₀</b>.
        <p>Mais conserver H₀ peut être une erreur : si en réalité m = 1,52, c'est une erreur de seconde espèce, de probabilité <b>β</b>. Sa complémentaire, <b>1 − β</b>, est la <b>puissance</b> (power) du test : la probabilité de rejeter H₀ quand H₁ est vraie.</p>
        <p>Ta mission : calculer β et la puissance dans R, pour 3APA puis pour le fabricant, et voir ce qui les fait varier.</p>
        <p>Déjà écrit, à droite : les deux lois de m̂ (moyennes <code>m1</code> sous H₀ et <code>m2</code> sous H₁, écart-type <code>sd1</code> = 0,5/√25 = 0,1) et le seuil <code>z_crit</code>.</p>`,
      scene: (S) => pizza(S) },

    { titre: 'Le seuil, vu sous H₁',
      cours: [
        { texte: '<p>Le seuil est fixé <b>sous H₀</b> : c\'est le quantile α de la loi de m̂ si m = 1,80. Attention aux noms : dans ce script, <code>m1</code> est la moyenne <b>sous H₀</b> et <code>m2</code> celle de H₁.</p>',
          faire: 'Exécute.', action: { r: 'm1 <- 1.80\nsd1 <- .5/sqrt(25)\nz_crit <- qnorm(0.05, m1, sd1)\nz_crit', valeurs: ['z_crit'] },
          apres: '<p>z_crit = 1,636 : on rejette H₀ si m̂ &lt; 1,636. Sous H₀, cela arrive avec la probabilité α = 5 % (la zone rouge).</p>',
          scene: (S, c) => pizza(S, { h1: false, zone: c.fait ? 'alpha' : null }) },
        { texte: '<p>Si en réalité m = 1,52, m̂ suit la loi normale centrée sur 1,52, avec le même écart-type 0,1. Le seuil, lui, ne bouge pas.</p>',
          faire: 'Compare les deux mondes.', action: { bascule: ['Si H₀ est vraie (m = 1,80)', 'Si H₁ est vraie (m = 1,52)'] },
          apres: ['<p>Sous H₀ : 5 % de la courbe sous le seuil, c\'est α.</p>', '<p>Sous H₁ : la plus grande part de la courbe verte est sous 1,636, on rejette H₀ à raison. Mais une part dépasse le seuil : là, on conserve H₀ à tort.</p>'],
          scene: (S, c) => c.choix === 1 ? pizza(S, { h0: false, zone: 'puissance' }) : pizza(S, { h1: false, zone: 'alpha' }) }
      ],
      q: { p: 'Sur la scène, où se lit β, le risque de conserver H₀ alors que m = 1,52 ?', colonne: true, o: [
        ['Sous la courbe verte (H₁), à droite du seuil', true, 'À droite du seuil, on conserve H₀ ; sous la courbe de H₁, H₁ est vraie : c\'est l\'erreur de seconde espèce. Le reste de la courbe verte, à gauche, est la puissance.'],
        ['Sous la courbe grise (H₀), à gauche du seuil', false, 'C\'est α : rejeter H₀ alors qu\'elle est vraie, l\'erreur de première espèce.'],
        ['Sous la courbe verte, à gauche du seuil', false, 'À gauche du seuil, on rejette H₀ : si H₁ est vraie, c\'est la bonne décision. Cette aire est la puissance 1 − β.']] },
      scene: (S, r) => pizza(S, { zone: r.repondu ? 'tout' : 'alpha' }) },

    { titre: 'β en une ligne',
      cours: [
        { texte: '<p>β = P(m̂ &gt; seuil) si m = 1,52. On centre et on réduit : le seuil vaut 1,80 + u<sub>α</sub> × σ/√n, et sous H₁ m̂ a pour moyenne 1,52 :</p>'
            + APD.f(`β = 1 − Φ( ${APD.frac('1,80 − 1,52', `σ / ${APD.rac('n')}`)} + u<sub>α</sub> )`)
            + '<p>Φ est la fonction de répartition de N(0, 1) (<code>pnorm</code>), u<sub>α</sub> son quantile (<code>qnorm</code>). Diviser par σ/√n, c\'est multiplier par √n / σ : <code>/.5*sqrt(25)</code>.</p>',
          faire: 'Exécute.', action: { r: '1-pnorm((1.80-1.52)/.5*sqrt(25)+qnorm(.05))' },
          apres: '<p>β = 0,124 : si l\'étiquette dit vrai, 3APA garde à tort 1,80 environ une fois sur huit. La puissance vaut 1 − 0,124 = 0,876. Et β = 0,124 &gt; α = 0,05 : le risque de seconde espèce est le plus grand des deux.</p>',
          scene: (S, c) => pizza(S, { zone: 'tout', beta: c.fait ? VAL1.beta : null, p: c.fait ? VAL1.p : null }) }
      ],
      q: { p: 'Complète β pour le test de 3APA (25 pizzas, α = 5 %).', r: {
        depart: '1-pnorm((1.80-1.52)/.5*sqrt(___)+qnorm(___))',
        choix: [
          ['25', ['5', '√n se calcule dans R : sqrt(25). Avec sqrt(5), R trouve 0,653.'], ['.5', 'σ = 0,5 est déjà au dénominateur ; sous la racine, il faut n = 25. R trouverait 0,894.']],
          ['.05', ['.95', 'Le test de 3APA rejette à gauche : son quantile est u<sub>α</sub> = qnorm(0,05), négatif. Avec 0,95, R trouve 0,0000044.'], ['.025', 'α/2, c\'est pour un test bilatéral. Ici, unilatéral : R trouverait 0,200.']]
        ],
        indices: ['Sous la racine : le nombre de pizzas.', 'Le quantile d\'ordre α du test unilatéral à gauche.'],
        ex: 'β = 0,124 : la puissance du test de 3APA est 0,876.' } },
      scene: (S, r) => pizza(S, { zone: 'tout', beta: r.repondu ? VAL1.beta : null, p: r.repondu ? VAL1.p : null }) },

    { titre: 'β* du fabricant',
      cours: [
        { texte: '<p>Le fabricant pose l\'inverse : H₀* : m = 1,52 contre H₁* : m = 1,80. Il rejette à <b>droite</b>, au-dessus de 1,52 + u<sub>1−α</sub> × 0,1 = 1,684.</p>'
            + '<p>Son β* est la part de la courbe de H₁* (centrée sur 1,80) qui reste <b>sous</b> son seuil : une aire à gauche, donc <code>pnorm</code> sans le 1 −, et le quantile 1 − α.</p>',
          faire: 'Compare les deux tests.', action: { bascule: ['3APA', 'le fabricant'] },
          apres: ['<p>3APA : rejet à gauche de 1,636, β = la part de la courbe de 1,52 au-dessus.</p>', '<p>Le fabricant : rejet à droite de 1,684, β* = la part de la courbe de 1,80 en dessous.</p>'],
          scene: (S, c) => c.choix === 1 ? pizza(S, { fab: true, zone: 'tout' }) : pizza(S, { zone: 'tout' }) }
      ],
      q: { p: 'Complète β* pour le test du fabricant.', r: {
        depart: '___((1.52-1.80)/.5*sqrt(25)+qnorm(___))',
        choix: [
          ['pnorm', ['1 - pnorm', 'β* est une aire à <b>gauche</b> du seuil du fabricant : pnorm seul. 1 − pnorm donne la puissance, 0,876.']],
          ['1-.05', ['.05', 'Le fabricant rejette à droite : quantile 1 − α. Avec qnorm(0,05), R trouve 0,0000044.'], ['1-.05/2', '1 − α/2, c\'est pour un test bilatéral : son test est unilatéral.']]
        ],
        indices: ['Une aire à gauche : pnorm.', 'Rejet à droite : le quantile 1 − α.'],
        ex: 'β* = 0,124, comme β : les deux tests sont symétriques (même écart 0,28, même σ, même n, même α). Chacun a la même chance de se tromper au détriment de l\'autre.' } },
      scene: (S, r) => pizza(S, { fab: true, zone: 'tout', beta: r.repondu ? VAL1.beta : null, p: r.repondu ? VAL1.p : null }) },

    { titre: 'Ce qui fait grandir la puissance',
      cours: [
        { texte: '<p>Deux réglages sont entre les mains de 3APA : le nombre de pizzas n et le risque α. Plus n est grand, plus σ/√n est petit : les deux courbes se resserrent et se séparent.</p>',
          faire: 'Change n et α, et relance.', action: { r: '1-pnorm((1.80-1.52)/.5*sqrt(___)+qnorm(___))', choix: [['25', '50', '100'], ['.05', '.10', '.01']] },
          apres: '<p>À α = 5 % : β = 0,124 pour n = 25 ; 0,0103 pour n = 50 ; 0,00004 pour n = 100. Avec n = 25, α = 10 % fait baisser β (0,064) et α = 1 % le fait monter (0,318).</p><p>À n fixé, α et β varient en sens inverse : on ne gagne sur l\'un qu\'en perdant sur l\'autre. Seul un n plus grand fait baisser les deux.</p>',
          scene: (S) => pizza(S, { n: 50, zone: 'tout', beta: BETA[50], p: 1 - BETA[50], titre: '50 pizzas' }) }
      ],
      q: { p: '3APA veut un β plus petit que α = 5 %, <b>sans</b> prendre plus de risque de première espèce. Que faire ?', colonne: true, o: [
        ['Analyser plus de pizzas : augmenter n', true, 'Avec n = 50, β tombe à 0,0103 &lt; 0,05, et α reste 5 %.'],
        ['Prendre α = 1 %', false, 'Un α plus petit rend le test plus prudent : β monte (0,318 pour n = 25).'],
        ['Prendre α = 10 %', false, 'β baisse (0,064), mais c\'est justement prendre plus de risque de première espèce, ce qu\'on refuse ici. Et 0,064 &gt; 0,05.']] },
      scene: (S) => pizza(S, { n: 50, zone: 'tout', beta: BETA[50], p: 1 - BETA[50], titre: '50 pizzas' }) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais calculer β et la puissance d\'un test sur une moyenne à σ connu, et tu sais ce qui les fait varier.'
        + H.cle('La puissance 1 − β : la probabilité, <b>si H₁ est vraie</b>, de tomber dans la région de rejet <b>fixée sous H₀</b>. '
          + 'Seuil sous H₀ : <code>z_crit &lt;- qnorm(0.05, m1, sd1)</code>. β de 3APA (rejet à gauche) : <code>1-pnorm((1.80-1.52)/.5*sqrt(25)+qnorm(.05))</code> ; '
          + 'β* du fabricant (rejet à droite) : <code>pnorm((1.52-1.80)/.5*sqrt(25)+qnorm(1-.05))</code>. À n fixé, α et β varient en sens inverse ; un n plus grand fait baisser les deux.'),
      scene: (S) => pizza(S, { zone: 'tout', beta: VAL1.beta, p: VAL1.p }) }
  ]
});

/* =====================================================================================================================
   Niveau 2 · Puissance des tests de variance.
   Source (non affichée) : APD_S7 exercice 1 (μ = 50 connue, H0 : σ² = 100 contre H1 : σ² < 100 ; « la puissance pour une variance
   vraie σ1² s'obtient en évaluant, sous H1, la probabilité d'entrer dans la région de rejet déterminée sous H0 » ;
   power_variance_known_mean_less, n = 12 et n = 100, σ1² = 50) ; exercice 4 (ech1 / ech2, power_f_test_ratio, rapport 2,
   courbe de puissance sur seq(0.2, 10, length.out = 300) avec vapply, ligne 0,80). Cellules recopiées telles quelles.
   Vérifié avec Rscript 4.6.1 : qchisq(0,05 ; 12) = 5,226029 ; σ1² = 50 → 0,4236342, 100 → 0,05, 25 → 0,9481978 ; n = 100 → 0,9997022
   (pièges : rapport inversé 0,002285988 ; sigma0_sq seul → 1 ; df = n − 1 → 0,50976 ; df = 12 en dur → 1 pour n = 100).
   Fisher, n1 = 32, n2 = 37 : bornes 0,4966146 et 1,977786 ; puissance rapport 2 : 0,509386 (rapport 1 : 0,05 ; 3 : 0,8798985 ;
   pièges : qf(1 − α) → 0,6333583 ; × → 1,004998 ; + → 1,504839 ; lower.tail = TRUE → 0,4907717) ;
   rapports 1 ; 1,5 ; 2 ; 3 ; 4 : 0,05 0,2123964 0,509386 0,8798985 0,9756914 ; minimum de la courbe 0,05008835 (rapport 0,987). */
const ECH_R = ECH_CELL.split('\n\nc(')[0];
const PVK_FN = PVK_CELL.split('\n\n')[0];
const PF_FN = PF_CELL.split('\n\npower_ratio_2')[0];
const PRELUDE2 = 'alpha <- 0.05\n' + ECH_R + '\n' + PVK_FN + '\n' + PF_FN;
const VAL2 = { q12: 5.226029, p12: 0.4236342, lo30: 16.79077, up30: 46.97924, flo: 0.4966146, fup: 1.977786, pf2: 0.509386,
  courbe: [[1, 0.05], [1.5, 0.2123964], [2, 0.509386], [3, 0.8798985], [4, 0.9756914]] };
/* loi du khi-deux à k ddl sous H0 ; sous H1 la statistique est c × χ²_k (c = σ1² / σ0²) : densité f(x / c) / c.
   o = { k, a (fin de l'axe), grad, c, h1, bornes: [lower, upper] (null si absente), labels, p, legendes, titre } */
function khi(S, o) {
  const k = o.k, A = o.a, c = o.c ?? 1, f0 = x => L.dchisq(x, k), f1 = x => L.dchisq(x / c, k) / c;
  const R = APD.repere({ x: 60, y: 46, w: 780, h: 250, de: 0, a: A, ymax: ymaxDe(o.h1 ? [f0, f1] : [f0], 0.01, A), grad: o.grad, titre: 'valeur de la statistique' });
  const zones = [], courbes = [], marques = [], textes = [...(o.legendes || [])];
  const [lo, up] = o.bornes || [], f = o.h1 ? f1 : f0, coul = o.h1 ? BLEU : ROUGE;
  if (fini(lo)) zones.push({ f, u: 0.001, v: lo, couleur: coul, opacite: 0.5 });
  if (fini(up)) zones.push({ f, u: up, v: A, couleur: coul, opacite: 0.5 });
  courbes.push({ f: f0, couleur: o.h1 ? GRIS : ROSE, pointille: !!o.h1, ep: o.h1 ? 2.5 : 3.5 });
  if (o.h1) courbes.push({ f: f1, couleur: VERT, ep: 3.5 });
  if (fini(lo)) marques.push({ v: lo, label: o.labels?.[0] ?? virg(lo), haut: 222, dx: -26 });
  if (fini(up)) marques.push({ v: up, label: o.labels?.[1] ?? virg(up), haut: 222, dx: 26 });
  if (fini(o.p)) textes.push([690, 80, `puissance = ${virg(o.p)}`, BLEU, 17]);
  trace(S, { R, zones, courbes, marques, textes, titre: o.titre });
}
const G12 = [0, 5, 10, 15, 20, 25, 30], G30 = [0, 20, 40, 60, 80, 100, 120];
const khi12 = (o = {}) => S => khi(S, { k: 12, a: 32, grad: G12, bornes: [VAL2.q12, null], labels: ['q_α = 5,226'], ...o });
const khi30 = (o = {}) => S => khi(S, { k: 30, a: 130, grad: G30, bornes: [VAL2.lo30, VAL2.up30], ...o });
/* loi de Fisher à (31, 36) ddl ; sous H1 (rapport r), F = r × Fisher : densité f(x / r) / r ; div : bornes divisées par r, loi de Fisher seule */
function fisherS(S, o = {}) {
  const r = o.r ?? 1, f0 = x => L.df(x, 31, 36), f1 = x => L.df(x / r, 31, 36) / r, h1 = !o.div && o.h1;
  const lo = o.div ? VAL2.flo / r : VAL2.flo, up = o.div ? VAL2.fup / r : VAL2.fup;
  const R = APD.repere({ x: 60, y: 46, w: 780, h: 250, de: 0, a: 5, ymax: ymaxDe(h1 ? [f0, f1] : [f0], 0.01, 5), grad: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5], titre: 'valeur de F' });
  const f = h1 ? f1 : f0, coul = h1 || (o.div && r !== 1) ? BLEU : ROUGE;
  const zones = [{ f, u: 0.001, v: lo, couleur: coul, opacite: 0.5 }, { f, u: up, v: 5, couleur: coul, opacite: 0.5 }];
  const courbes = [{ f: f0, couleur: h1 ? GRIS : ROSE, pointille: h1, ep: h1 ? 2.5 : 3.5 }];
  if (h1) courbes.push({ f: f1, couleur: VERT, ep: 3.5 });
  const marques = [{ v: lo, label: virg(lo), haut: 222, dx: -26 }, { v: up, label: virg(up), haut: 222, dx: 26 }];
  const textes = fini(o.p) ? [[690, 80, `puissance = ${virg(o.p)}`, BLEU, 17]] : [];
  trace(S, { R, zones, courbes, marques, textes, titre: o.titre });
}

const SCRIPT2 = [
  [-1, '# Données et risque (déjà connu)'], [-1, 'alpha <- 0.05'], [-1, 'ech1 <- c(4.651, 9.499, …)    # 32 résistances'], [-1, 'ech2 <- c(5.228, 6.768, …)    # 37 résistances'],
  [1, '# 1. Variance, mu connue, H1 : sigma^2 < sigma0^2'], ...PVK_FN.split('\n').map(l => [1, l]),
  [2, '# 2. Deux variances (Fisher), bilatéral'], ...PF_FN.split('\n').map(l => [2, l]), [2, 'power_ratio_2 <- power_f_test_ratio(length(ech1), length(ech2), variance_ratio = 2, alpha = 0.05)'],
  [3, '# 3. La courbe de puissance'], [3, 'variance_ratios <- seq(0.2, 10, length.out = 300)'], [3, 'powers <- vapply(variance_ratios, power_f_test_ratio, numeric(1), …)']
];
const COURBE_R = COURBE_CELL.split('\n\nplot(')[0];

JEU.niveau('m7-n2', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE2 },
  description: 'La loi de la statistique sous H0 (khi-deux ou Fisher) et sous H1, la région critique fixée sous H0, la puissance en bleu, puis la courbe de puissance',
  astuce: 'Choisis le code dans les menus : il tourne pour de vrai dans R (▶ Exécuter, gratuit). Seul « Vérifier » compte. À droite, ton script se construit.',
  panneau: panneauScript(SCRIPT2, [[-1, 'α ; ech1, ech2', '0,05 ; 32 et 37 mesures'], [1, 'σ₁² = 50 : n = 12 ; n = 100', '0,424 ; 0,9997'],
    [2, 'rapport 2 (ech1, ech2)', '0,509'], [3, 'rapport 1 ; rapport 4', '0,05 ; 0,976']],
    'Les puissances', 'tests de variance du monde 6'),
  etapes: [
    { titre: 'La mission',
      texte: `Les tests de variance du monde 6 ont, eux aussi, une puissance. Deux situations :
        <ul><li><b>μ connue</b> (μ = 50) : H₀ : σ² = 100 contre H₁ : σ² &lt; 100. Avec n = 12 mesures, quelle chance de détecter σ² = 50 ?</li>
        <li><b>deux échantillons</b> de résistances, <code>ech1</code> (32) et <code>ech2</code> (37) : quelle chance que le test de Fisher détecte un rapport de variances égal à 2 ?</li></ul>
        <p>R n'a pas de fonction pour ces puissances : on les écrit, avec <code>qchisq</code>, <code>pchisq</code>, <code>qf</code> et <code>pf</code>. Une seule idée sert partout : la région de rejet est fixée sous H₀, et on mesure, sous H₁, la probabilité d'y tomber.</p>`,
      scene: khi12() },

    { titre: 'Sous H₁, la statistique change d\'échelle',
      cours: [
        { texte: '<p>μ connue : Q = Σ(xᵢ − μ)² / σ₀² suit la loi du khi-deux à n ddl sous H₀. H₁ : σ² &lt; 100, donc on rejette si Q est petit : Q &lt; q<sub>α</sub> = qchisq(α, n).</p>'
            + '<p>Si la vraie variance est σ₁², c\'est Σ(xᵢ − μ)² / σ₁² qui suit la loi du khi-deux. Donc Q change d\'échelle :</p>'
            + APD.f('Q = (σ₁² / σ₀²) × χ²<sub>n</sub>') + APD.f('Q &lt; q<sub>α</sub> &nbsp; ⟺ &nbsp; χ²<sub>n</sub> &lt; (σ₀² / σ₁²) × q<sub>α</sub>'),
          faire: 'Compare les deux mondes.', action: { bascule: ['Q si σ² = 100 (H₀)', 'Q si σ² = 50'] },
          apres: ['<p>Sous H₀ : 5 % de l\'aire à gauche de q_α = 5,226 (12 mesures).</p>',
            '<p>Si σ² = 50, Q est deux fois plus petit : sa courbe glisse à gauche, et une bien plus grande part passe sous 5,226. Cette part est la puissance.</p>'],
          scene: (S, c) => c.choix === 1 ? khi12({ c: 0.5, h1: true })(S) : khi12()(S) },
        { texte: '<p>La puissance est donc une aire de la loi du khi-deux habituelle, à gauche de la borne mise à l\'échelle. La fonction <code>power_variance_known_mean_less</code> fait ce calcul (son corps : à la question).</p>'
            + APD.f('puissance = P(χ²<sub>n</sub> &lt; (σ₀² / σ₁²) × q<sub>α</sub>)'),
          faire: 'Exécute, puis essaie σ₁² = 100 et 25.', action: { r: 'power_variance_known_mean_less(\n  n = 12, sigma0_sq = 100, sigma1_sq = ___, alpha = 0.05\n)', choix: [['50', '100', '25']] },
          apres: '<p>σ₁² = 50 : 0,424. σ₁² = 25 : 0,948. σ₁² = 100 : 0,05, c\'est α (H₀ est vraie).</p>',
          scene: (S, c) => khi12({ c: 0.5, h1: true, p: c.fait ? VAL2.p12 : null })(S) }
      ],
      q: { p: 'Complète le corps de la fonction (μ connue, H₁ : σ² &lt; σ₀²), puis appelle-la pour n = 12 et n = 100.', r: {
        depart: PVK_CELL.replace('pchisq((sigma0_sq / sigma1_sq) * critical_Q, df = n)', 'pchisq(___ * critical_Q, df = ___)'),
        choix: [
          ['(sigma0_sq / sigma1_sq)', ['(sigma1_sq / sigma0_sq)', 'Le rapport est à l\'envers : la borne bouge dans le mauvais sens. R trouve 0,0023.'],
            ['sigma0_sq', 'Il faut le rapport des deux variances, pas σ₀² seul : R trouve 1.']],
          ['n', ['n - 1', 'μ est connue : rien n\'est estimé, Q a n degrés de liberté. Avec n − 1, R trouve 0,510.'],
            ['12', 'Écrit en dur, 12 ne suit pas l\'argument n : pour n = 100, R trouverait 1 au lieu de 0,9997.']]
        ],
        indices: ['Sous H₁, la borne q_α est multipliée par σ₀² / σ₁².', 'μ connue : n degrés de liberté, comme pour critical_Q.'],
        valeurs: ['power_variance_known_mean_less(n = 12, sigma0_sq = 100, sigma1_sq = 50)'],
        ex: 'n = 12 : 0,424 ; n = 100 : 0,9997. Avec 12 mesures, le test manque σ² = 50 plus d\'une fois sur deux.' } },
      scene: (S, r) => khi12({ c: 0.5, h1: true, p: r.R['power_variance_known_mean_less(n = 12, sigma0_sq = 100, sigma1_sq = 50)'] ?? (r.repondu ? VAL2.p12 : null) })(S) },

    { titre: 'Deux variances : le test de Fisher',
      cours: [
        { texte: '<p>F = S₁² / S₂² suit la loi de Fisher à (n₁ − 1, n₂ − 1) ddl sous H₀ : σ₁² = σ₂². Bilatéral : on rejette sous la borne <code>qf(alpha / 2, df1, df2)</code> ou au-dessus de <code>qf(1 - alpha / 2, df1, df2)</code>.</p>'
            + '<p>Si le vrai rapport σ₁² / σ₂² vaut r, F est r fois une loi de Fisher : la puissance se lit sur la loi de Fisher habituelle, avec les deux bornes <b>divisées par r</b>.</p>',
          faire: 'Compare les deux mondes.', action: { bascule: ['F si σ₁² = σ₂² (H₀)', 'F si σ₁² / σ₂² = 2'] },
          apres: ['<p>Sous H₀ : bornes 0,497 et 1,978 (32 et 37 mesures), 2,5 % de chaque côté.</p>', '<p>Si le rapport vaut 2, F est deux fois plus grand : une grande part de la courbe passe au-delà de 1,978.</p>'],
          scene: (S, c) => fisherS(S, { r: c.choix === 1 ? 2 : 1, h1: c.choix === 1 }) },
        { texte: '<p>La fonction <code>power_f_test_ratio</code> est déjà dans ton script. On l\'appelle avec les tailles des deux échantillons :</p>',
          faire: 'Exécute, puis essaie les rapports 1 et 3.', action: { r: 'power_ratio_2 <- power_f_test_ratio(\n  length(ech1), length(ech2),\n  variance_ratio = ___,\n  alpha = 0.05\n)\n\npower_ratio_2', choix: [['2', '1', '3']], valeurs: ['power_ratio_2'] },
          apres: '<p>Rapport 2 : 0,509. Rapport 3 : 0,880. Rapport 1 : 0,05, c\'est α (H₀ est vraie).</p>',
          scene: (S, c) => fisherS(S, { r: 2, h1: true, p: c.R.power_ratio_2 ?? (c.fait ? VAL2.pf2 : null) }) }
      ],
      q: { p: 'Complète le corps de <code>power_f_test_ratio</code> (bilatéral), puis la puissance pour un rapport 2.', r: {
        depart: PF_CELL.replace('upper <- qf(1 - alpha / 2, df1, df2)', 'upper <- qf(___, df1, df2)').replace('pf(lower / variance_ratio, df1, df2) +', 'pf(lower ___ variance_ratio, df1, df2) +')
          .replace('pf(upper / variance_ratio, df1, df2, lower.tail = FALSE)', 'pf(upper / variance_ratio, df1, df2, lower.tail = ___)'),
        choix: [
          ['1 - alpha / 2', ['1 - alpha', 'Bilatéral : α/2 de chaque côté. Avec 1 − α, la borne haute est trop basse et R trouve 0,633.']],
          ['/', ['*', 'Sous H₁, F est r fois une loi de Fisher : on divise les bornes par r. En multipliant, R trouve 1,005, plus que 1.'], ['-', 'Le rapport agit par multiplication, pas par décalage : R trouverait 1,50.']],
          ['FALSE', ['TRUE', 'Au-dessus de la borne haute, c\'est l\'aire à droite : lower.tail = FALSE. Avec TRUE, R trouve 0,491.']]
        ],
        indices: ['La borne haute laisse α/2 au-delà.', 'Sous H₁, les bornes sont divisées par le rapport.', 'Au-delà de la borne haute : l\'aire à droite.'],
        valeurs: ['power_ratio_2'],
        ex: 'power_ratio_2 = 0,509 : avec 32 et 37 résistances, un rapport de variances de 2 n\'est détecté qu\'une fois sur deux.' } },
      scene: (S, r) => fisherS(S, { r: 2, h1: true, p: r.R.power_ratio_2 ?? (r.repondu ? VAL2.pf2 : null) }) },

    { titre: 'La courbe de puissance',
      cours: [
        { texte: '<p>Pour voir la puissance de <b>tous</b> les rapports d\'un coup, on calcule 300 rapports entre 0,2 et 10 avec <code>seq</code>, puis la puissance de chacun avec <code>vapply</code> (elle appelle la fonction une fois par rapport ; détails au niveau 3). Le graphique trace la courbe, avec une ligne pointillée à 0,80.</p>',
          faire: 'Exécute.', action: { r: COURBE_R, valeurs: ['powers[1]', 'powers[300]'] },
          apres: '<p>Les 300 puissances sont calculées : la courbe passe par 0,05 au rapport 1, puis monte vers 1 des deux côtés (rapport 0,2 : 0,995 ; rapport 10 : 0,99999).</p>',
          scene: (S) => courbeP(S, VAL2.courbe.map(([x, p]) => [x, p, virg(p, 2)]), { xmax: 4.5, xgrad: [0, 1, 2, 3, 4], xlab: 'rapport des variances σ₁² / σ₂²', seuil: 0.8, ligne: VAL2.courbe }) }
      ],
      q: { p: 'Quelle est la puissance au rapport σ₁² / σ₂² = 1 ?', colonne: true, o: [
        ['α = 0,05 : le rapport 1, c\'est H₀ vraie, et rejeter est alors une erreur de première espèce', true, 'Au rapport 1, la courbe touche son minimum, α. Tout test bien construit a une puissance au moins égale à α.'],
        ['0 : on ne rejette jamais', false, 'On rejette encore dans 5 % des cas : le risque α est consommé même quand H₀ est vraie.'],
        ['1 : on rejette toujours', false, 'La puissance tend vers 1 quand le rapport s\'éloigne de 1, pas au rapport 1.']] },
      scene: (S) => courbeP(S, VAL2.courbe.map(([x, p]) => [x, p, virg(p, 2)]), { xmax: 4.5, xgrad: [0, 1, 2, 3, 4], xlab: 'rapport des variances σ₁² / σ₂²', seuil: 0.8, ligne: VAL2.courbe }) },

    { titre: 'Lire la courbe',
      cours: [
        { texte: '<p>La ligne pointillée à 0,80 est une puissance souvent visée. Les points de la courbe : rapport 1,5 : 0,212 ; 2 : 0,509 ; 3 : 0,880 ; 4 : 0,976.</p>',
          faire: 'Compare deux rapports.', action: { bascule: ['rapport 2', 'rapport 3'] },
          apres: ['<p>Rapport 2 : 0,509, sous la ligne 0,80.</p>', '<p>Rapport 3 : 0,880, au-dessus de la ligne.</p>'],
          scene: (S, c) => courbeP(S, VAL2.courbe.filter(([x]) => x === (c.choix === 1 ? 3 : 2)).map(([x, p]) => [x, p, virg(p, 2)]), { xmax: 4.5, xgrad: [0, 1, 2, 3, 4], xlab: 'rapport des variances σ₁² / σ₂²', seuil: 0.8, ligne: VAL2.courbe }) }
      ],
      q: { p: 'Avec 32 et 37 résistances, à partir de quel rapport de variances (plus grand que 1) le test de Fisher atteint-il une puissance de 0,80 ?', colonne: true, o: [
        ['Entre 2 et 3', true, '0,509 au rapport 2, 0,880 au rapport 3 : la courbe croise 0,80 entre les deux. Pour détecter un rapport 2 avec 0,80, il faudrait plus de résistances.'],
        ['Entre 1 et 2', false, 'Au rapport 2, la puissance n\'est que 0,509.'],
        ['Au-delà de 4', false, 'Au rapport 3, la puissance est déjà 0,880.']] },
      scene: (S) => courbeP(S, VAL2.courbe.map(([x, p]) => [x, p, virg(p, 2)]), { xmax: 4.5, xgrad: [0, 1, 2, 3, 4], xlab: 'rapport des variances σ₁² / σ₂²', seuil: 0.8, ligne: VAL2.courbe }) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais calculer la puissance des tests de variance : la région de rejet est fixée sous H₀, et sous H₁ la statistique change d\'échelle.'
        + H.cle('μ connue, H₁ : σ² &lt; σ₀² : <code>critical_Q &lt;- qchisq(alpha, df = n)</code>, puissance <code>pchisq((sigma0_sq / sigma1_sq) * critical_Q, df = n)</code>. '
          + 'Fisher bilatéral : bornes <code>qf(alpha / 2, df1, df2)</code> et <code>qf(1 - alpha / 2, df1, df2)</code>, puissance <code>pf(lower / variance_ratio, df1, df2) + pf(upper / variance_ratio, df1, df2, lower.tail = FALSE)</code>. '
          + 'La courbe : <code>vapply(variance_ratios, power_f_test_ratio, numeric(1), …)</code> ; au rapport 1, la puissance vaut α.'),
      scene: (S) => courbeP(S, VAL2.courbe.map(([x, p]) => [x, p, virg(p, 2)]), { xmax: 4.5, xgrad: [0, 1, 2, 3, 4], xlab: 'rapport des variances σ₁² / σ₂²', seuil: 0.8, ligne: VAL2.courbe }) }
  ]
});

/* =====================================================================================================================
   Niveau 3 · Le plus petit n.
   Source (non affichée) : APD_S7 exercice 2 (H0 : σ² = 4 contre σ² ≠ 4, μ inconnue ; « taille nécessaire pour une puissance d'au
   moins 0,95 si σ = 3 » : la cellule power_variance_unknown_mean_two_sided, candidate_n <- 2:200, vapply(…, numeric(1),
   sigma0_sq = 4, sigma1_sq = 9, alpha = 0.05), n_required <- candidate_n[which(candidate_power >= 0.95)[1]], puissances à n − 1
   et n) ; exercice 4 (pwr::pwr.t2n.test(n1 = length(ech1), n2 = length(ech2), d = 0.5, sig.level = 0.05, alternative = "two.sided")).
   Cellules recopiées telles quelles.
   Vérifié avec Rscript 4.6.1 : puissance pour n = 10, 31, 50 : 0,4902432 0,891622 0,9776293 ; which(… >= 0,95)[1] = 40 → n = 41
   (0,9520293), n = 40 : 0,947869 ; seuil 0,80 → n = 24 ; 0,99 → n = 60. Pièges : df = n → n = 40 ; upper 1 − α ; / ou − ;
   power_variance_known_mean_less à la place → 2,2e-05 pour n = 31 ; candidate_power[…] → 0,952 ; < → n = 2 ; == → NA.
   pwr (absent en local, À VÉRIFIER DANS WEBR) : formule de pwr.t2n.test en R de base, pt(qu, nu, ncp, lower.tail = FALSE) +
   pt(−qu, nu, ncp), ncp = d / sqrt(1/n1 + 1/n2) : (32, 37, d = 0,5) 0,5325073 ; d = 1 : 0,9830964 ; pièges sig.level = 0,95 →
   0,9941293 ; 0,5 → 0,9212676 ; n1 = mean(ech1) ≈ 7,96 → 0,2399058. */
const PVU_FN = PVU_CELL.split('\n\ncandidate_n')[0];
const VAPPLY_R = 'candidate_n' + PVU_CELL.split('\n\ncandidate_n')[1].split('\n\nn_required')[0];
const NREQ_R = 'n_required' + PVU_CELL.split('\n\nn_required')[1];
const PRELUDE3 = 'alpha <- 0.05\n' + ECH_R + '\n' + PVU_FN;
const VAL3 = { p31: 0.891622, p40: 0.947869, p41: 0.9520293, pw: 0.5325073, pw1: 0.9830964 };
const CN = [[2, 0.152], [4, 0.253], [6, 0.34], [8, 0.419], [10, 0.49], [12, 0.554], [14, 0.612], [16, 0.663], [18, 0.708], [20, 0.748], [22, 0.783], [24, 0.813],
  [26, 0.84], [28, 0.863], [30, 0.883], [32, 0.9], [34, 0.915], [36, 0.928], [38, 0.938], [40, 0.948], [42, 0.956], [44, 0.963], [46, 0.969], [48, 0.973], [50, 0.978],
  [52, 0.981], [54, 0.984], [56, 0.987], [58, 0.989], [60, 0.991], [65, 0.994], [70, 0.996], [75, 0.998], [80, 0.998], [85, 0.999], [90, 0.999], [95, 1], [100, 1], [110, 1], [120, 1]];
const courbeN = (S, pts, seuil = 0.95) => courbeP(S, pts, { xmax: 120, xgrad: [0, 20, 40, 60, 80, 100, 120], xlab: 'taille n', seuil, ligne: CN,
  titre: 'Puissance du test de σ² = 4 si σ = 3' });
/* puissance du test Z (m0 = 10, m1 = 10,8, σ = 2) selon n, pour dessiner (les nombres affichés viennent de R) */
function verifN(S, pa, pb) {
  const x0 = 170, w = 600, X = p => x0 + (p - 0.9) / 0.1 * w;
  let h = T(450, 44, 'Zoom : puissance entre 0,90 et 1', 16, GRIS);
  [0.9, 0.92, 0.94, 0.96, 0.98, 1].forEach(v => { h += `<path d="M${X(v)} 300v7" stroke="${GRIS}" stroke-width="2"/>` + D.txt(X(v), 326, virg(v, 2), `font-size="13" fill="${GRIS}"`); });
  h += `<path d="M${x0} 300H${x0 + w}" stroke="${GRIS}" stroke-width="2"/><path d="M${X(0.95)} 80V305" stroke="${ROUGE}" stroke-width="2.5" stroke-dasharray="7 6"/>` + T(X(0.95), 74, '0,95', 14, ROUGE);
  [[40, pa, 120], [41, pb, 200]].forEach(([n, p, y]) => {
    h += D.txt(x0 - 16, y + 27, `n = ${n}`, `font-size="17" font-weight="800" fill="${ENCRE}" text-anchor="end"`);
    if (fini(p)) h += `<rect x="${x0}" y="${y}" width="${Math.max(0, X(p) - x0)}" height="40" rx="8" fill="${p >= 0.95 ? VERT : ORANGE}" opacity=".8"/>` + T(X(p) + 10, y + 27, virg(p), 16, p >= 0.95 ? VERT : ORANGE, 'text-anchor="start"');
  });
  S.dessine(`<g>${h}</g>`);
}
/* deux groupes séparés de d écarts-types, et la puissance lue dans R sur une jauge */
function jauge(S, o = {}) {
  const d = o.d ?? 0.5, R = APD.repere({ x: 150, y: 50, w: 600, h: 160, de: -3.5, a: 4.6, ymax: 0.45, grad: [] });
  let h = R.svg + R.courbe(v => L.dnorm(v), { couleur: BLEU, ep: 3 }) + R.courbe(v => L.dnorm(v, d), { couleur: VERT, ep: 3 })
    + T(R.X(-1.6), R.Y(0.3), 'groupe 1', 14, BLEU) + T(R.X(d + 1.6), R.Y(0.3), 'groupe 2', 14, VERT)
    + `<path d="M${R.X(0)} ${R.Y(0.2)}H${R.X(d)}" stroke="${ENCRE}" stroke-width="3"/>` + T((R.X(0) + R.X(d)) / 2, R.Y(0.2) - 10, `d = ${virg(d, 1)}`, 15);
  const x0 = 120, w = 660, y = 292;
  h += `<rect x="${x0}" y="${y}" width="${w}" height="34" rx="10" fill="#eef2f7" stroke="${GRIS}" stroke-width="1.5"/>`
    + D.txt(x0 - 12, y + 23, '0', `font-size="14" fill="${GRIS}" text-anchor="end"`) + D.txt(x0 + w + 12, y + 23, '1', `font-size="14" fill="${GRIS}" text-anchor="start"`);
  if (fini(o.p)) h += `<rect x="${x0}" y="${y}" width="${w * Math.min(1, o.p)}" height="34" rx="10" fill="${BLEU}" opacity=".75"/>` + T(x0 + w * Math.min(1, o.p), y - 12, `puissance = ${virg(o.p)}`, 16, BLEU);
  [0.8, 0.95].forEach(s => { h += `<path d="M${x0 + w * s} ${y - 4}V${y + 38}" stroke="${ROUGE}" stroke-width="2" stroke-dasharray="5 4"/>` + D.txt(x0 + w * s, y + 56, virg(s, 2), `font-size="13" font-weight="700" fill="${ROUGE}"`); });
  if (o.titre) h += T(450, 24, o.titre, 17);
  S.dessine(`<g>${h}</g>`);
}


const SCRIPT3 = [
  [-1, '# Données et risque (déjà connu)'], [-1, 'alpha <- 0.05'], [-1, 'ech1 <- c(4.651, …) ; ech2 <- c(5.228, …)'],
  [1, '# 1. La puissance, mu inconnue, bilatéral'], ...PVU_FN.split('\n').map(l => [1, l]),
  [2, '# 2. La puissance de chaque taille candidate'], ...VAPPLY_R.split('\n').map(l => [2, l]),
  [3, '# 3. La plus petite taille qui suffit'], [3, 'n_required <- candidate_n[which(candidate_power >= 0.95)[1]]'],
  [5, '# 4. Deux échantillons : pwr'], ...PWR_CELL.split('\n').map(l => [5, l])
];

JEU.niveau('m7-n3', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE3, paquets: ['pwr'] },
  description: 'La courbe de puissance selon la taille n, le seuil 0,95 en pointillés, les tailles candidates, puis la puissance d\'un test à deux échantillons sur une jauge',
  astuce: 'Choisis le code dans les menus : il tourne pour de vrai dans R (▶ Exécuter, gratuit). Seul « Vérifier » compte. À droite, ton script se construit.',
  panneau: panneauScript(SCRIPT3, [[-1, 'α', '0,05'], [1, 'n_required (σ = 3)', '41'], [2, 'puissance pour n = 31', '0,892'], [3, 'n_required', '41'],
    [4, 'n − 1 = 40 ; n = 41', '0,948 ; 0,952'], [5, 'pwr, d = 0,5', '0,533']],
    'Le plus petit n', 'H₀ : σ² = 4 · H₁ : σ² ≠ 4 · σ₁ = 3'),
  etapes: [
    { titre: 'La mission',
      texte: `Avant de mesurer, on choisit <b>combien</b> mesurer. Trop peu : le test manque l'effet. Trop : on gaspille.
        <p>L'exemple : on teste <b>H₀ : σ² = 4</b> contre <b>H₁ : σ² ≠ 4</b>, moyenne inconnue, au risque 5 %. Quelle est la plus petite taille n qui donne une puissance d'au moins <b>0,95</b> si en réalité <b>σ = 3</b> (σ₁² = 9) ?</p>
        <p>Ta mission : écrire la puissance de ce test, la calculer pour toutes les tailles de 2 à 200 avec <code>vapply</code>, garder la première qui suffit avec <code>which(…)[1]</code>, la vérifier, puis faire le même genre de calcul pour deux échantillons avec le paquet <code>pwr</code>.</p>`,
      scene: (S) => courbeN(S, []) },

    { titre: 'La puissance, μ inconnue, bilatéral',
      cours: [
        { texte: '<p>μ inconnue : (n − 1) S² / σ₀² suit la loi du khi-deux à <b>n − 1</b> ddl sous H₀. Bilatéral : bornes <code>qchisq(alpha / 2, df = df)</code> et <code>qchisq(1 - alpha / 2, df = df)</code>.</p>'
            + '<p>Comme au niveau 2, sous H₁ la statistique change d\'échelle : la puissance additionne l\'aire sous la borne basse mise à l\'échelle, et l\'aire au-dessus de la borne haute mise à l\'échelle, avec <code>ratio &lt;- sigma0_sq / sigma1_sq</code>.</p>',
          faire: 'Compare les deux mondes (31 mesures).', action: { bascule: ['Si σ² = 4 (H₀)', 'Si σ² = 9'] },
          apres: ['<p>Sous H₀ : bornes 16,79 et 46,98 (30 ddl), 2,5 % de chaque côté.</p>', '<p>Si σ² = 9, la statistique est 9/4 fois plus grande : la plus grande part de sa courbe passe au-delà de 46,98.</p>'],
          scene: (S, c) => c.choix === 1 ? khi30({ c: 9 / 4, h1: true })(S) : khi30()(S) }
      ],
      q: { p: 'Complète la fonction de puissance. Le reste du script (déjà écrit) cherche la plus petite taille qui suffit.', r: {
        depart: PVU_CELL.replace('df <- n - 1', 'df <- ___').replace('upper <- qchisq(1 - alpha / 2, df = df)', 'upper <- qchisq(___, df = df)').replace('ratio <- sigma0_sq / sigma1_sq', 'ratio <- ___'),
        choix: [
          ['n - 1', ['n', 'μ est inconnue : elle est estimée, on perd un degré de liberté. Avec n, R trouve n_required = 40.']],
          ['1 - alpha / 2', ['1 - alpha', 'Bilatéral : α/2 de chaque côté. Avec 1 − α, la borne haute est trop basse et toutes les puissances sont fausses.']],
          ['sigma0_sq / sigma1_sq', ['sigma1_sq / sigma0_sq', 'Le rapport est à l\'envers : sous H₁, les bornes sont multipliées par σ₀² / σ₁².']]
        ],
        indices: ['μ inconnue : n − 1 degrés de liberté.', 'Bilatéral : la borne haute laisse α/2 au-delà.', 'Sous H₁, les bornes sont multipliées par σ₀² / σ₁².'],
        valeurs: ['n_required'],
        ex: 'n_required = 41 : il faut au moins 41 mesures. Les étapes suivantes démontent les trois lignes qui ont trouvé ce nombre.' } },
      scene: (S, r) => courbeN(S, r.repondu ? [[41, VAL3.p41, 'n = 41']] : []) },

    { titre: 'Une puissance par taille : vapply',
      cours: [
        { texte: '<p><code>candidate_n &lt;- 2:200</code> range les tailles 2, 3, …, 200. <code>vapply(X, FUN, numeric(1), …)</code> appelle la fonction FUN pour chaque élément de X, et range les résultats dans un vecteur :</p>'
            + H.table(['morceau', 'rôle'], [['<code>candidate_n</code>', 'les valeurs données, une à une, au 1er argument de la fonction (n)'], ['<code>power_variance_unknown_mean_two_sided</code>', 'la fonction à appeler (sans parenthèses)'], ['<code>numeric(1)</code>', 'chaque appel doit rendre un seul nombre'], ['<code>sigma0_sq = 4, …</code>', 'les autres arguments, les mêmes à chaque appel']]),
          faire: 'Exécute.', action: { r: VAPPLY_R, valeurs: ['length(candidate_power)', 'candidate_power[candidate_n == 31]'] },
          apres: '<p>199 puissances, une par taille. Pour n = 31 (la taille de l\'échantillon de l\'exercice), 0,892 : pas assez pour 0,95.</p>',
          scene: (S) => courbeN(S, [[10, 0.4902432, '0,490'], [31, VAL3.p31, '0,892'], [50, 0.9776293, '0,978']]) }
      ],
      q: { p: 'Complète l\'appel de <code>vapply</code>.', r: {
        depart: VAPPLY_R.replace('  power_variance_unknown_mean_two_sided,', '  ___,').replace('numeric(1),', '___,'),
        choix: [
          ['power_variance_unknown_mean_two_sided', ['power_variance_known_mean_less', 'C\'est la puissance du test unilatéral à μ connue (niveau 2) : ici μ est inconnue et le test bilatéral. Pour n = 31, R trouverait 0,00002.'],
            ['power_variance_unknown_mean_two_sided(n)', 'On donne la fonction elle-même, sans parenthèses : vapply se charge de l\'appeler. R s\'arrête.']],
          ['numeric(1)', ['logical(1)', 'Chaque appel rend un nombre, pas TRUE / FALSE : R s\'arrête sur une erreur de type.'], ['numeric(199)', 'numeric(1) décrit <b>un</b> résultat (un seul nombre par appel), pas le vecteur entier : R s\'arrête.']]
        ],
        indices: ['La fonction de puissance du test bilatéral, μ inconnue, sans parenthèses.', 'Chaque appel rend un seul nombre.'],
        valeurs: ['candidate_power[candidate_n == 31]'],
        ex: '199 puissances, dont 0,892 pour n = 31.' } },
      scene: (S, r) => courbeN(S, r.repondu ? [[31, VAL3.p31, '0,892']] : []) },

    { titre: 'La première taille qui suffit : which(…)[1]',
      cours: [
        { texte: '<p><code>which(condition)</code> rend les <b>positions</b> où la condition est vraie ; <code>[1]</code> garde la première. Comme les puissances montent avec n, c\'est la plus petite taille qui suffit. Et <code>candidate_n[…]</code> transforme la position en taille.</p>',
          faire: 'Exécute, puis essaie les seuils 0,80 et 0,99.', action: { r: VAPPLY_R + '\n\nn_required <- candidate_n[which(candidate_power >= ___)[1]]\nn_required', choix: [['0.95', '0.80', '0.99']], valeurs: ['n_required'] },
          apres: '<p>0,95 : 41 mesures. 0,80 : 24 seulement. 0,99 : 60. Exiger plus de puissance coûte des mesures.</p>',
          scene: (S, c) => courbeN(S, fini(c.R.n_required) ? [[c.R.n_required, null]] : [], 0.95) }
      ],
      q: { p: 'Complète la ligne qui garde la plus petite taille de puissance au moins 0,95.', r: {
        depart: VAPPLY_R + '\n\nn_required <- ___[which(candidate_power ___ 0.95)[1]]\nn_required',
        choix: [
          ['candidate_n', ['candidate_power', 'which donne une position : appliquée à candidate_power, elle rend la puissance (0,952), pas la taille.']],
          ['>=', ['<', 'On cherche les tailles qui <b>suffisent</b>. Avec &lt;, la première position est n = 2.'], ['==', 'Aucune puissance ne vaut exactement 0,95 : which ne trouve rien et R rend NA.']]
        ],
        indices: ['La position trouvée par which se lit dans le vecteur des tailles.', '« Au moins 0,95 ».'],
        valeurs: ['n_required'],
        ex: 'n_required = 41.' } },
      scene: (S, r) => courbeN(S, r.repondu ? [[41, VAL3.p41, 'n = 41']] : []) },

    { titre: 'Vérifier, puis conclure',
      cours: [
        { texte: '<p>On vérifie toujours la réponse : la puissance à n_required doit dépasser 0,95, et celle à n_required − 1 ne pas l\'atteindre.</p>',
          faire: 'Exécute.', action: { r: VAPPLY_R + '\n\n' + NREQ_R },
          apres: '<p>n = 40 : 0,948, pas assez ; n = 41 : 0,952. 41 est bien la plus petite taille qui suffit.</p>',
          scene: (S) => verifN(S, VAL3.p40, VAL3.p41) }
      ],
      q: { p: 'L\'échantillon de l\'exercice a 31 mesures. Que conclure ?', colonne: true, o: [
        ['Avec 31 mesures, la puissance contre σ = 3 n\'est que 0,892 : il en faudrait au moins 41 pour atteindre 0,95', true, 'C\'est tout l\'intérêt du calcul : on sait, avant de conclure, quel risque β on court (ici 1 − 0,892 = 0,108).'],
        ['31 &lt; 41, donc le test est faux', false, 'Le test reste valable (son risque α est 5 %) ; seule sa puissance contre σ = 3 est plus faible que voulu.'],
        ['Il faut au moins 40 mesures', false, 'À n = 40, la puissance est 0,948, encore sous 0,95.']] },
      scene: (S) => verifN(S, VAL3.p40, VAL3.p41) },

    { titre: 'Deux échantillons : pwr.t2n.test',
      cours: [
        { texte: '<p>Pour le test de Student à deux échantillons (monde 6), le paquet <code>pwr</code> a une fonction toute faite : <code>pwr.t2n.test</code>. <code>pwr::</code> devant le nom dit « la fonction du paquet pwr ».</p>'
            + H.table(['argument', 'rôle'], [['<code>n1</code>, <code>n2</code>', 'les deux tailles'], ['<code>d</code>', 'l\'écart des moyennes à détecter, en nombre d\'écarts-types (taille d\'effet)'], ['<code>sig.level</code>', 'le risque α'], ['<code>alternative</code>', 'le sens de H₁']]),
          faire: 'Exécute, puis essaie d = 1.', action: { r: PWR_CELL.replace('d = 0.5,', 'd = ___,'), choix: [['0.5', '1']] },
          apres: '<p>d = 0,5 : puissance 0,533 (ligne <b>power</b>) ; d = 1 : 0,983. Avec 32 et 37 résistances, un écart d\'un demi écart-type n\'est détecté qu\'une fois sur deux.</p>',
          scene: (S) => jauge(S, { d: 0.5, p: VAL3.pw, titre: 'n1 = 32, n2 = 37' }) }
      ],
      q: { p: 'Complète l\'appel pour les résistances <code>ech1</code> et <code>ech2</code>, au risque 5 %.', r: {
        depart: PWR_CELL.replace('n1 = length(ech1),', 'n1 = ___,').replace('sig.level = 0.05,', 'sig.level = ___,'),
        choix: [
          ['length(ech1)', ['mean(ech1)', 'n1 est la taille du premier échantillon, pas sa moyenne (7,96) : R calculerait la puissance pour 8 mesures.']],
          ['0.05', ['0.95', 'sig.level est le risque α, pas le niveau de confiance 1 − α : R trouverait une puissance de 0,994, avec un test qui rejette presque toujours.'], ['0.5', 'Le risque est 5 % : 0.05. Avec 0,5, R trouverait 0,921, avec un test qui se trompe une fois sur deux sous H₀.']]
        ],
        indices: ['n1 : combien de valeurs dans ech1.', 'sig.level : le risque α.'],
        ex: 'power = 0,533 : la ligne <b>power</b> de la sortie. Pour la relever, il faudrait plus de résistances.' } },
      scene: (S, r) => jauge(S, { d: 0.5, p: r.repondu ? VAL3.pw : null, titre: 'n1 = 32, n2 = 37' }) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais trouver la plus petite taille d\'échantillon qui donne la puissance voulue, et utiliser pwr pour deux échantillons.'
        + H.cle('<code>candidate_n &lt;- 2:200</code> ; <code>candidate_power &lt;- vapply(candidate_n, power_variance_unknown_mean_two_sided, numeric(1), sigma0_sq = 4, sigma1_sq = 9, alpha = 0.05)</code> ; '
          + '<code>n_required &lt;- candidate_n[which(candidate_power &gt;= 0.95)[1]]</code> ; on vérifie la puissance à n − 1 et à n. '
          + 'Deux échantillons : <code>pwr::pwr.t2n.test(n1 = length(ech1), n2 = length(ech2), d = 0.5, sig.level = 0.05, alternative = "two.sided")</code>, ligne power.'),
      scene: (S) => courbeN(S, [[41, VAL3.p41, 'n = 41']]) }
  ]
});
})();
