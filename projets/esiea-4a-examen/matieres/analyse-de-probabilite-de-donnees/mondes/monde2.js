/* Monde 2 · Les lois dans R — d, p, q, r : niveaux m2-n1 à m2-n4 (version 2, modèle m5-n2).
   Le jeu se suffit à lui-même (aucun renvoi aux supports) ; tout le code choisi par le joueur tourne dans le vrai R de la page.
   Le panneau « Ton script » est une fiche R qui se remplit au fil des étapes, avec les nombres trouvés.

   Code (Dayan, 2026-12-08) : chaque ligne de code juste vient des notebooks telle quelle (contrôle : _r-verif.js --source).
   Progression (PROGRESSION-R.md) :
   - acquis : vecteurs, résumés, calcul, indices → déjà écrits ; tables en rappel (table(jeu) exécuté sans commentaire au niveau 4).
   - m2-n1 : brique « normale » nouvelle (dnorm, pnorm, qnorm, moyenne / écart-type) → menus au mot près.
   - m2-n2 : brique « lois » nouvelle (qt, qchisq, pchisq, qf, df =) ; pt et pf sans code (aucune ligne simple dans les notebooks).
   - m2-n3 : brique « binomiale » nouvelle (pbinom, lower.tail=FALSE). dbinom ne figure dans aucun notebook.
   - m2-n4 : brique « simuler » nouvelle (set.seed, rnorm, sample, rbinom, hist). L'estimation d'une probabilité par simulation
     (brique « proba », m3-n1) n'est pas abordée.

   Nombres : tous vérifiés avec Rscript 4.6.1 (et par _r-verif.js --detail). Les valeurs arrondies codées en dur ne servent
   qu'à dessiner (tirages de set.seed(30) ; rnorm(25), histogramme de rnorm(10000)). */
(() => {
const { D, H } = JEU;
const C2 = '#0369a1', BLEU = '#2554c7', ROUGE = '#b42318', VERT = '#157347', ORANGE = '#b45309', VIOLET = '#7c3aed',
  ENCRE = '#1b2440', GRIS = '#55607a', PALE = '#9aa6bd';

/* ---------- aides communes au monde ---------- */
const virg = (v, d = 3) => v == null || !Number.isFinite(v) ? '?' : String(Math.round(v * 10 ** d) / 10 ** d).replace('.', ',').replace('-', '−');
const T = (x, y, t, coul = ENCRE, taille = 15, plus = '') =>
  D.txt(x, y, t, `font-size="${taille}" font-weight="800" fill="${coul}" stroke="#fff" stroke-width="4" paint-order="stroke" ${plus}`);
const calques = S => ({ a: S.dessine('<g></g>'), c: S.dessine('<g></g>'), t: S.dessine('<g></g>') });
const borne = (R, v) => Math.max(R.de, Math.min(R.a, v));
const fini = v => v != null && Number.isFinite(v);
/* aire sous f entre u et v, qui se remplit si o.anim (depuis u, ou depuis v si o.depuis === 'v') */
async function remplir(S, g, R, f, u, v, o = {}) {
  const el = S.ajoute(g, `<path d="${R.aireD(f, u, v)}" fill="${o.couleur || ROUGE}" opacity="${o.op ?? 0.4}"/>`);
  if (o.anim && v > u) {
    const dep = o.depuis === 'v';
    await S.tween(o.duree || 700, k => el.setAttribute('d', dep ? R.aireD(f, v - (v - u) * k, v) : R.aireD(f, u, u + (v - u) * k)));
  }
  return el;
}
/* repère de densité dont la hauteur s'adapte à la loi */
function repereLoi(f, de, a, grad, titre, o = {}) {
  let m = 0;
  for (let i = 1; i < 240; i++) { const d = f(de + (a - de) * i / 240); if (Number.isFinite(d)) m = Math.max(m, d); }
  return APD.repere({ x: o.x ?? 60, y: o.y ?? 40, w: o.w ?? 780, h: o.h ?? 262, de, a, ymax: m * 1.12, grad, titre });
}
const graduations = (de, a, pas) => { const g = []; for (let v = Math.ceil(de / pas) * pas; v <= a + 1e-9; v += pas) g.push(Math.round(v * 100) / 100); return g; };
/* panneau « Ton script » : les lignes de l'étape k apparaissent quand elle est faite ; carnet des nombres trouvés */
const fait = (r, k) => r.i > k || (r.i === k && r.repondu);
function ficheR(script, carnet, titre, sous) {
  return r => {
    const lignes = script.filter(([k]) => fait(r, k)).map(([, l]) => l);
    const neuves = script.filter(([k]) => r.i === k && r.repondu).length;
    const nb = carnet.filter(([k]) => fait(r, k)).map(([k, nom, val]) => H.champ(nom, val, r.i === k ? 'new' : ''));
    return H.code(lignes, neuves ? lignes.length - 1 : -1) + (nb.length ? H.env('data', titre, sous, nb.join('')) : '');
  };
}
const liste = (nom, n) => Array.from({ length: n }, (_, i) => `${nom}[${i + 1}]`);
const lus = (R, noms) => noms.map(k => R?.[k]).filter(fini);
/* points posés sur l'axe d'un repère, empilés quand ils sont proches */
function points(R, vals, o = {}) {
  const piles = {}, pas = o.pas ?? (R.a - R.de) / 60;
  return vals.map(v => {
    const b = Math.round(v / pas); piles[b] = (piles[b] || 0) + 1;
    return `<circle cx="${R.X(borne(R, v)).toFixed(1)}" cy="${R.base - 9 - (piles[b] - 1) * (o.dy ?? 15)}" r="${o.r ?? 7}" fill="${o.fond || '#bae6fd'}" stroke="${o.couleur || C2}" stroke-width="2.2"/>`;
  }).join('');
}

/* =====================================================================
   Niveau 1 · La loi normale — dnorm, pnorm, 1 - pnorm, qnorm, moyenne / écart-type.
   Code : uniquement des lignes des notebooks (Dayan, 2026-12-08).
   Source (non affichée) : APD_S5a partie 8 « Excès de sel » (m1 <- 1.80, sd1 <- .5/sqrt(25), seq, y1 / y2 <- dnorm(x, m, sd) ;
   pnorm((1.67-1.80)/.5*sqrt(25)) ; 1-pnorm((1.67-1.52)/.5*sqrt(25)) ; 1.8+qnorm(0.05)*.5/sqrt(25) ; 1.52+qnorm(0.95)*.5/sqrt(25) ;
   z_crit <- qnorm(0.05, m1, sd1), qnorm(1-(0.05), m1, sd1)) ; APD_S6b parties 0-1 (set.seed(30), alpha, n <- 40, x <- rnorm(n, mean = 10.8,
   sd = sigma), m_hat, u <- qnorm(1 - alpha/2), z, p_value <- 2 * (1 - pnorm(abs(z))) et 1 - pnorm(abs(z))).
   lower.tail n'apparaît avec pnorm dans aucun notebook : cité en une phrase, écrit aux niveaux 3 (pbinom).
   Vérifié (Rscript 4.6.1) : max(y1) = 3,989423 (109 points de 1,12 à 2,20) ; dnorm(x, sd2, m2) max 0,2095 ; pnorm(-1,3) = 0,09680048,
   dnorm(-1,3) = 0,1713686, (1.67-1.80)/.5 : 0,3974319 ; 1-pnorm(1,5) = 0,0668072, pnorm(1,5) = 0,9331928, 1-dnorm(1,5) = 0,8704824 ;
   m_hat = 10,381665, z = 1,206929, deux queues 0,2274594, une 0,1137297, 0,5 × : 0,05686485, -abs(z) : 1,7725406 ; u = 1,959964,
   qnorm(0.95) = 1,644854, qnorm(0.9) = 1,281552, pnorm(0.975) = 0,8352199, dnorm(0.975) = 0,2480187 ; 1,635515 ; 1,684485 ;
   z_crit à droite 1,9644854 (sd1, m1 : 3,0607365 ; m1, .5 : 2,6224268 ; m2, sd2 : 1,6844854).
   ===================================================================== */
const RN = APD.repere({ x: 60, y: 40, w: 780, h: 262, de: -4, a: 4, ymax: 0.42, grad: [-3, -2, -1, 0, 1, 2, 3], titre: 'x · loi N(0, 1)' });
const fN = v => APD.loi.dnorm(v);
/* 25 tirages de set.seed(30) ; rnorm(25), arrondis, pour dessiner la lettre r */
const TIRAGES25 = [-1.29, -0.35, -0.52, 1.27, 1.82, -1.51, 0.11, -0.76, -0.67, 0.27, -1.02, -1.82, -0.67, -0.06, 0.88, 0.27, -0.02, -0.52, -1.41, -1.83, -0.16, 0.75, -0.91, 0.80, 1.49];

/* la cloche N(0, 1) : o.h = [x, hauteur] ; o.gauche / o.droite = { q, v, code } ; o.queues = { z, v } ; o.front = [{ q, label, couleur }] */
async function cloche(S, o = {}) {
  const L = calques(S), anim = !!o.anim, jobs = [];
  S.ajoute(L.a, RN.svg);
  if (o.gauche && fini(o.gauche.q)) jobs.push(remplir(S, L.a, RN, fN, -4, borne(RN, o.gauche.q), { couleur: BLEU, op: 0.3, anim }));
  if (o.droite && fini(o.droite.q)) jobs.push(remplir(S, L.a, RN, fN, borne(RN, o.droite.q), 4, { couleur: ROUGE, op: 0.45, anim }));
  if (o.queues && fini(o.queues.z)) {
    const q = Math.min(4, Math.abs(o.queues.z));
    jobs.push(remplir(S, L.a, RN, fN, q, 4, { couleur: ROUGE, op: 0.5, anim }), remplir(S, L.a, RN, fN, -4, -q, { couleur: ROUGE, op: 0.5, anim, depuis: 'v' }));
  }
  S.ajoute(L.c, RN.courbe(fN, { ep: 3 }));
  let t = '';
  if (o.h) {
    const [x, v] = o.h, y = RN.Y(fini(v) ? v : fN(x)), droite = x > 1.2;
    t += `<path d="M${RN.X(x)} ${RN.base}V${y}" stroke="${ORANGE}" stroke-width="6" stroke-linecap="round"/><circle cx="${RN.X(x)}" cy="${y}" r="6" fill="${ORANGE}"/>`
      + T(RN.X(x) + (droite ? -14 : 14), y - 12, `dnorm(${x}) = ${fini(v) ? virg(v, 4) : '?'}`, ORANGE, 17, `text-anchor="${droite ? 'end' : 'start'}"`);
  }
  if (o.gauche && fini(o.gauche.q)) t += RN.marque(borne(RN, o.gauche.q), { couleur: BLEU, haut: 252, label: `q = ${o.gauche.q}` })
    + T(210, 86, `${o.gauche.code || `pnorm(${o.gauche.q})`} = ${fini(o.gauche.v) ? virg(o.gauche.v, 4) : '?'}`, BLEU, 18);
  if (o.droite && fini(o.droite.q)) t += RN.marque(borne(RN, o.droite.q), { couleur: ROUGE, haut: 252, label: `q = ${o.droite.q}` })
    + T(690, 86, `${o.droite.code || 'à droite'} = ${fini(o.droite.v) ? virg(o.droite.v, 4) : '?'}`, ROUGE, 18);
  if (o.queues && fini(o.queues.z)) {
    const q = Math.min(4, Math.abs(o.queues.z));
    t += RN.marque(q, { couleur: ROUGE, haut: 200, label: `|z| = ${virg(q, 2)}` }) + RN.marque(-q, { couleur: ROUGE, haut: 200, label: `−${virg(q, 2)}` })
      + T(450, 70, `deux queues = ${fini(o.queues.v) ? virg(o.queues.v, 4) : '?'}`, ROUGE, 19)
      + (fini(o.queues.v) && o.queues.v <= 1 ? T(RN.X(Math.min(3.4, q + 0.7)), RN.base - 34, virg(o.queues.v / 2, 4), ROUGE, 14) + T(RN.X(Math.max(-3.4, -q - 0.7)), RN.base - 34, virg(o.queues.v / 2, 4), ROUGE, 14) : '');
  }
  (o.front || []).filter(f => fini(f.q)).forEach(f => { t += RN.marque(borne(RN, f.q), { couleur: f.couleur || VERT, haut: f.haut ?? 230, label: f.label, ep: 3.5, pointille: false }); });
  if (o.texte) t += o.texte;
  const g = S.ajoute(L.t, `<g>${t}</g>`);
  await Promise.all(jobs);
  if (anim && t && !jobs.length) await S.apparait(g, 350);
}
/* les quatre lettres sur la cloche : d (hauteur), p (aire à gauche), q (frontière), r (tirages) */
async function quatreLettres(S, anim, lettre) {
  const L = calques(S), on = l => lettre == null || lettre === l;
  S.ajoute(L.a, RN.svg);
  if (on('p')) S.ajoute(L.a, RN.aire(fN, -4, 1, { couleur: BLEU, opacite: 0.25 }));
  S.ajoute(L.c, RN.courbe(fN, { ep: 3 }));
  let t = '';
  if (on('d')) t += `<path d="M${RN.X(-1.6)} ${RN.base}V${RN.Y(fN(-1.6))}" stroke="${ORANGE}" stroke-width="6" stroke-linecap="round"/>` + T(RN.X(-1.6) - 12, RN.Y(fN(-1.6)) - 10, 'd', ORANGE, 22, 'text-anchor="end"');
  if (on('p')) t += T(RN.X(-0.3), RN.Y(0.16), 'p', BLEU, 26);
  if (on('q')) t += RN.marque(1, { couleur: VERT, haut: 248, ep: 3.5, pointille: false }) + T(RN.X(1) + 14, RN.base - 228, 'q', VERT, 22, 'text-anchor="start"');
  if (on('r')) t += points(RN, TIRAGES25, { r: 5, dy: 11, pas: 0.12, couleur: ENCRE, fond: '#e2e8f0' }) + T(RN.X(-2.7), RN.base - 34, 'r', ENCRE, 22);
  t += `<rect x="622" y="44" width="262" height="132" rx="12" fill="#fff" stroke="${PALE}" stroke-width="2"/>`
    + T(638, 74, 'd : une hauteur', ORANGE, 16, 'text-anchor="start"') + T(638, 102, 'p : une aire à gauche', BLEU, 16, 'text-anchor="start"')
    + T(638, 130, 'q : une frontière', VERT, 16, 'text-anchor="start"') + T(638, 158, 'r : des tirages au hasard', ENCRE, 16, 'text-anchor="start"');
  const g = S.ajoute(L.t, `<g>${t}</g>`);
  if (anim) await S.apparait(g, 600);
}
/* une loi normale quelconque, dans son propre repère */
async function normaleMS(S, R, m, s, o = {}) {
  const f = v => APD.loi.dnorm(v, m, s), L = calques(S), jobs = [];
  S.ajoute(L.a, R.svg);
  if (fini(o.gauche)) jobs.push(remplir(S, L.a, R, f, R.de, borne(R, o.gauche), { couleur: o.couleur || ORANGE, op: 0.45, anim: o.anim }));
  if (fini(o.droite)) jobs.push(remplir(S, L.a, R, f, borne(R, o.droite), R.a, { couleur: o.couleur || ROUGE, op: 0.45, anim: o.anim }));
  S.ajoute(L.c, R.courbe(f, { ep: 3, couleur: o.trait || ENCRE }));
  S.ajoute(L.t, (o.marques || []).filter(q => fini(q.v)).map(q => R.marque(borne(R, q.v), { couleur: q.couleur || ENCRE, haut: q.haut ?? 200, label: q.label, dx: q.dx || 0 })).join('') + (o.texte || ''));
  await Promise.all(jobs);
}
/* les deux lois de la teneur moyenne en sel de 25 pizzas : N(1,80 ; 0,1²) (association) et N(1,52 ; 0,1²) (emballage) */
const RP = APD.repere({ x: 60, y: 40, w: 780, h: 262, de: 1.1, a: 2.2, ymax: 4.4, grad: [1.2, 1.4, 1.52, 1.67, 1.8, 2.0, 2.2], titre: 'teneur moyenne en sel des 25 pizzas (g/100 g)' });
const f18 = v => APD.loi.dnorm(v, 1.8, 0.1), f152 = v => APD.loi.dnorm(v, 1.52, 0.1);
/* o.y1, o.y2 : dessiner la courbe ; o.gauche / o.droite = { f, q } : aire colorée ; o.marques = [{ v, label, couleur }] */
async function pizzas(S, o = {}) {
  const L = calques(S), jobs = [];
  S.ajoute(L.a, RP.svg);
  if (o.gauche && fini(o.gauche.q)) jobs.push(remplir(S, L.a, RP, o.gauche.f, RP.de, borne(RP, o.gauche.q), { couleur: o.gauche.couleur || BLEU, op: 0.4, anim: o.anim }));
  if (o.droite && fini(o.droite.q)) jobs.push(remplir(S, L.a, RP, o.droite.f, borne(RP, o.droite.q), RP.a, { couleur: o.droite.couleur || ROUGE, op: 0.45, anim: o.anim }));
  let t = '';
  if (o.y1) { S.ajoute(L.c, RP.courbe(f18, { couleur: ROUGE, ep: 3 })); t += T(RP.X(1.8) + 70, RP.Y(3.6), 'y1 : m1 = 1,80', ROUGE, 15); }
  if (o.y2) { S.ajoute(L.c, RP.courbe(f152, { couleur: BLEU, ep: 3 })); t += T(RP.X(1.52) - 70, RP.Y(3.6), 'y2 : m2 = 1,52', BLEU, 15); }
  t += (o.marques || []).filter(m => fini(m.v)).map(m => RP.marque(borne(RP, m.v), { couleur: m.couleur || ENCRE, haut: m.haut ?? 236, label: m.label, dx: m.dx || 0, ep: 3, pointille: m.pointille })).join('') + (o.texte || '');
  const g = S.ajoute(L.t, `<g>${t}</g>`);
  await Promise.all(jobs);
  if (o.anim && !jobs.length) await S.apparait(g, 400);
}
const PRELUDE1 = 'm1 <- 1.80\nsd1 <- .5/sqrt(25)\nm2 <- 1.52\nsd2 <- .5/sqrt(25)\nmin1 <- m1-sd1*4\nmax1 <- m1+sd1*4\nmin2 <- m2-sd2*4\nmax2 <- m2+sd2*4\nx <- seq(min(min1,min2), max(max1, max2), .01)';
const DONNEES_Z = 'set.seed(30)\nalpha <- 0.05\nn <- 40\nm0 <- 10\nsigma <- 2\nx <- rnorm(n, mean = 10.8, sd = sigma)\nm_hat <- mean(x)\nz <- (m_hat - m0) / (sigma / sqrt(n))';

const SCRIPT1 = [
  [-1, '# Ma fiche R : la loi normale'],
  [1, '# d : la hauteur de la courbe en chaque point x'], [1, 'y2 <- dnorm(x, m2, sd2)'],
  [2, '# p : l\'aire à gauche'], [2, 'pnorm((1.67-1.80)/.5*sqrt(25))'],
  [3, '# l\'aire à droite : 1 - l\'aire à gauche'], [3, '1-pnorm((1.67-1.52)/.5*sqrt(25))'],
  [4, '# les deux queues, au-delà de -|z| et de +|z|'], [4, 'p_value <- 2 * (1 - pnorm(abs(z)))'],
  [5, '# q : la frontière qui laisse 1 - alpha/2 à gauche'], [5, 'u <- qnorm(1 - alpha/2)'],
  [6, '# une autre loi normale : moyenne, écart-type'], [6, 'z_crit <- qnorm(1-(0.05), m1, sd1)']
];
const CARNET1 = [[1, 'sommet de y2', '3,989'], [2, 'moyenne ≤ 1,67 si m = 1,80', '0,0968'], [3, 'moyenne ≥ 1,67 si m = 1,52', '0,0668'],
  [4, 'deux queues, z = 1,207', '0,2275'], [5, 'u, alpha = 0,05', '1,960'], [6, 'z_crit à droite', '1,964']];

JEU.niveau('m2-n1', {
  panneauTitre: 'Ton script',
  large: true,
  description: 'La courbe en cloche de la loi normale, avec la hauteur, les aires à gauche et à droite, les deux queues et les frontières calculées par R',
  astuce: 'Choisis le code dans les menus : il tourne pour de vrai dans R (▶ Exécuter, gratuit). Seul « Vérifier » compte. À droite, ta fiche R se remplit.',
  r: { prelude: PRELUDE1 },
  panneau: ficheR(SCRIPT1, CARNET1, 'Les nombres', 'trouvés par R'),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Presque tous les tests que tu vas écrire finissent de la même façon : on place un nombre sous la courbe d'une <b>loi de probabilité</b>, et on lit une <b>aire</b> ou une <b>frontière</b>.
        <p>R connaît chaque loi par <b>quatre fonctions</b> : une lettre, puis le nom de la loi (<code>norm</code> pour la loi normale).</p>`
        + H.table(['Lettre', 'Ce que la fonction rend', 'Loi normale'], [['d', 'une <b>hauteur</b> de la courbe (la densité, <i>density</i>)', '<code>dnorm</code>'],
          ['p', 'une <b>aire à gauche</b> : une probabilité', '<code>pnorm</code>'], ['q', 'une <b>frontière</b> : le quantile (<i>quantile</i>)', '<code>qnorm</code>'],
          ['r', 'des <b>tirages</b> au hasard (<i>random</i>), au niveau 4', '<code>rnorm</code>']])
        + `<p>Le fil du niveau : une pizza annonce <b>1,52 g de sel pour 100 g</b> ; une association de consommateurs pense que c'est plutôt <b>1,80</b>. Elle analyse <b>25 pizzas</b> : leur teneur moyenne est 1,67. L'écart-type d'une pizza est 0,5, donc celui de la moyenne de 25 pizzas vaut 0,5 / √25 = 0,1.</p>
        <p>Ta mission : écrire dans R la hauteur, l'aire à gauche, l'aire à droite, l'aire des deux queues et la frontière qui laisse une aire donnée. À droite, ta fiche R se remplit.</p>`,
      scene: (S, r) => quatreLettres(S, r.anim) },

    { titre: 'd : une hauteur',
      cours: [
        { texte: '<p>Si l\'association a raison, la teneur moyenne des 25 pizzas suit une loi normale de moyenne 1,80 et d\'écart-type 0,1 ; si l\'emballage dit vrai, de moyenne 1,52 et d\'écart-type 0,1.</p>'
            + H.def('dnorm(x, moyenne, écart-type) :', 'la <b>hauteur</b> de la courbe (la densité) en chaque point x.')
            + '<p>Pour dessiner les deux courbes, R prend des points x de 1,12 à 2,20, tous les 0,01 (<code>seq</code>), et calcule leurs hauteurs.</p>',
          faire: 'Exécute.',
          action: { r: PRELUDE1 + '\ny1 <- dnorm(x, m1, sd1)\ny2 <- dnorm(x, m2, sd2)', valeurs: ['max(y1)', 'length(x)'] },
          apres: '<p>x a 109 points ; y1 et y2 sont leurs hauteurs. Le sommet de chaque cloche vaut 3,99 : plus que 1. Une hauteur n\'est donc pas une probabilité ; une probabilité, c\'est une <b>aire</b> sous la courbe (étape suivante).</p>',
          scene: (S, c) => pizzas(S, { y1: fini(c.R['max(y1)']), y2: fini(c.R['max(y1)']), anim: c.anim, texte: fini(c.R['max(y1)']) ? '' : T(450, 120, 'Exécute pour dessiner les courbes', GRIS, 17) }) }
      ],
      q: { p: 'Complète la ligne qui calcule <code>y2</code>, la courbe de la teneur moyenne si l\'emballage dit vrai (moyenne <code>m2</code>, écart-type <code>sd2</code>). Les variables m1, sd1, m2, sd2 et x sont déjà prêtes.', r: {
        depart: 'y2 <- ___(x, ___)',
        choix: [
          ['dnorm', ['pnorm', 'pnorm rend des aires à gauche, qui montent de 0 à 1 : ce n\'est pas la cloche.'], ['qnorm', 'qnorm attend des aires entre 0 et 1 : avec les points x (1,12 à 2,20), R renvoie NaN.']],
          ['m2, sd2', ['sd2, m2', 'L\'ordre compte : d\'abord la moyenne, puis l\'écart-type. Inversés, R dessine une loi de moyenne 0,1 et d\'écart-type 1,52 : une courbe plate (sommet 0,21).'], ['m1, sd1', 'C\'est la courbe y1, celle de l\'association, centrée en 1,80.']]
        ],
        indices: ['La hauteur de la courbe, c\'est la densité : quelle lettre ?', 'dnorm(x, moyenne, écart-type) : m2 puis sd2.'],
        valeurs: ['max(y2)'],
        ex: 'y2 culmine à 3,99 au-dessus de 1,52. dnorm sert surtout à dessiner une loi ; les tests utilisent p et q.' } },
      scene: (S, r) => pizzas(S, { y1: true, y2: r.repondu || fini(r.R['max(y2)']), anim: r.anim }) },

    { titre: 'p : l\'aire à gauche',
      cours: [
        { texte: '<p>Une probabilité se lit comme une <b>aire sous la courbe</b> ; l\'aire totale vaut 1. <code>pnorm(q)</code> rend l\'aire à gauche de q sous la loi N(0, 1), la cloche centrée en 0 d\'écart-type 1.</p>'
            + '<p>Pour passer de la loi des pizzas à N(0, 1), on <b>centre</b> (on retire la moyenne) et on <b>réduit</b> (on divise par l\'écart-type de la moyenne, 0,5 / √25) :</p>'
            + APD.f(`${APD.frac('1,67 − 1,80', '0,5 / √25')} = −1,3`),
          faire: 'Compare les deux échelles.', action: { bascule: ['loi des pizzas, si m = 1,80', 'loi N(0, 1)'] },
          apres: ['<p>L\'aire à gauche de 1,67 sous la courbe de l\'association…</p>', '<p>… est la même que l\'aire à gauche de −1,3 sous N(0, 1) : 0,0968 (calculé par R à l\'étape suivante).</p>'],
          scene: (S, c) => c.choix === 1 ? cloche(S, { gauche: { q: -1.3, v: 0.09680048, code: 'pnorm(-1.3)' }, anim: c.anim })
            : pizzas(S, { y1: true, gauche: c.choix === 0 ? { f: f18, q: 1.67 } : null, anim: c.anim, marques: [{ v: 1.67, label: 'moyenne observée 1,67', couleur: ENCRE, haut: 200 }] }) }
      ],
      q: { p: 'Si l\'association a raison (m = 1,80), quelle est la probabilité d\'observer une moyenne inférieure ou égale à 1,67 ? Complète.', r: {
        depart: '___(___)',
        choix: [
          ['pnorm', ['dnorm', 'dnorm donne une hauteur de la courbe (0,171), pas une aire.'], ['qnorm', 'qnorm attend une aire entre 0 et 1 : avec −1,3, R renvoie NaN.']],
          ['(1.67-1.80)/.5*sqrt(25)', ['1.67-1.80/.5*sqrt(25)', 'Sans parenthèses, R divise d\'abord 1,80 par 0,5 : il calcule 1,67 − 18 = −16,33, et l\'aire est presque nulle.'], ['(1.67-1.80)/.5', 'Il manque × √25 : c\'est l\'écart-type d\'une pizza (0,5), pas celui de la moyenne de 25 pizzas. R trouve 0,397.']]
        ],
        indices: ['Une probabilité est une aire à gauche : quelle lettre ?', 'Centrer-réduire : (1,67 − 1,80) / 0,5 × √25, avec les parenthèses autour de la différence.'],
        valeurs: ['pnorm((1.67-1.80)/.5*sqrt(25))'],
        ex: 'pnorm((1.67-1.80)/.5*sqrt(25)) ≈ 0,0968 : si la vraie moyenne est 1,80, une moyenne de 1,67 ou moins arrive environ 1 fois sur 10.' } },
      scene: (S, r) => cloche(S, { gauche: { q: -1.3, v: r.repondu ? 0.09680048 : null, code: 'P(moyenne ≤ 1,67)' }, anim: r.anim && r.repondu }) },

    { titre: 'L\'aire à droite',
      cours: [
        { texte: '<p>Les tests demandent souvent l\'aire à <b>droite</b> de q. Comme l\'aire totale vaut 1 :</p>'
            + APD.f('aire à droite de q = 1 − pnorm(q)')
            + '<p>(R a aussi un argument <code>lower.tail = FALSE</code> qui donne directement l\'aire à droite ; tu l\'écriras avec les lois du niveau 2 et la binomiale du niveau 3.)</p>',
          faire: 'Compare les deux aires.', action: { bascule: ['pnorm(1.5) : à gauche', '1 - pnorm(1.5) : à droite'] },
          apres: ['<p>À gauche de 1,5 : 0,9332.</p>', '<p>À droite de 1,5 : 1 − 0,9332 = 0,0668. Les deux font 1.</p>'],
          scene: (S, c) => cloche(S, c.choix === 1 ? { droite: { q: 1.5, v: 0.0668072, code: '1 - pnorm(1.5)' }, anim: c.anim } : { gauche: { q: 1.5, v: 0.9331928, code: 'pnorm(1.5)' }, anim: c.anim && c.choix === 0 }) }
      ],
      q: { p: 'Si l\'emballage dit vrai (m = 1,52), quelle est la probabilité d\'observer une moyenne d\'<b>au moins</b> 1,67 ? Complète.', r: {
        depart: '___((1.67-1.52)/.5*sqrt(25))',
        choix: [['1-pnorm',
          ['pnorm', 'C\'est l\'aire à gauche, 0,933 : la moyenne au plus 1,67. Ici, au moins 1,67 : l\'aire à droite.'],
          ['1-dnorm', 'dnorm est une hauteur : 1 − dnorm(1.5) = 0,870 ne veut rien dire.'],
          ['1-qnorm', 'qnorm attend une aire entre 0 et 1 : avec 1,5, R renvoie NaN.']]],
        indices: ['L\'aire à droite, c\'est 1 moins l\'aire à gauche.', '1-pnorm(…), sans espace dans la formule de l\'énoncé.'],
        valeurs: ['1-pnorm((1.67-1.52)/.5*sqrt(25))'],
        ex: '1-pnorm((1.67-1.52)/.5*sqrt(25)) ≈ 0,0668 : si l\'emballage dit vrai, une moyenne d\'au moins 1,67 n\'arrive que 7 fois sur 100.' } },
      scene: (S, r) => pizzas(S, { y2: true, droite: { f: f152, q: 1.67, couleur: ROUGE }, anim: r.anim && r.repondu, marques: [{ v: 1.67, label: '1,67', haut: 200 }],
        texte: T(690, 86, `au moins 1,67 : ${r.repondu ? '0,0668' : '?'}`, ROUGE, 18) }) },

    { titre: 'Les deux queues',
      cours: [
        { texte: '<p>Autre situation : 40 mesures d\'une machine réglée sur 10 (σ = 2 connu). R les simule (niveau 4), calcule leur moyenne <code>m_hat</code>, puis <b>z</b> : l\'écart à 10 compté en écarts-types de la moyenne (tu verras ce calcul au monde 5).</p>'
            + '<p>On veut souvent l\'aire des <b>deux queues</b> : au-delà de |z| et en deçà de −|z|. La courbe est symétrique : on prend la queue de droite (avec <code>abs</code>, la valeur absolue) et on double.</p>',
          faire: 'Exécute : d\'abord une seule queue.',
          action: { r: DONNEES_Z + '\np_value <- 1 - pnorm(abs(z))\nc(z = z, p_value = p_value)', valeurs: ['z', 'p_value'] },
          apres: '<p>z ≈ 1,207 ; la queue de droite, au-delà de 1,207, vaut 0,1137. Les deux queues ensemble : deux fois plus.</p>',
          scene: (S, c) => cloche(S, fini(c.R.z) ? { droite: { q: c.R.z, v: c.R.p_value, code: 'une queue' }, anim: c.anim } : {}) }
      ],
      q: { p: 'Complète pour obtenir l\'aire des <b>deux</b> queues, rangée dans <code>p_value</code>.', r: {
        depart: DONNEES_Z + '\np_value <- ___ * (1 - pnorm(___))\nc(z = z, p_value = p_value)',
        choix: [
          ['2', ['1', 'Une seule queue : 0,1137. Les deux ensemble : 2 fois plus.'], ['0.5', 'La moitié d\'une queue (0,0569) : il faut doubler, pas diviser.']],
          ['abs(z)', ['-abs(z)', '1 − pnorm(−1,207) est presque toute la courbe : R trouve 1,77, plus que 1. Ce n\'est pas une probabilité.'], ['m_hat', 'm_hat ≈ 10,38 est la moyenne des mesures, pas z : R trouve 0.']]
        ],
        indices: ['Une queue, à droite de |z|, puis on double.', '2 * (1 - pnorm(abs(z))).'],
        valeurs: ['p_value', 'z'],
        ex: 'p_value ≈ 0,2275 : 23 % de l\'aire est au-delà de ±1,207. Au monde 4, ce nombre s\'appellera une p-valeur.' } },
      scene: (S, r) => cloche(S, { queues: { z: r.R.z ?? 1.206929, v: r.R.p_value ?? (r.repondu ? 0.2274594 : null) }, anim: r.anim && r.R.p_value != null }) },

    { titre: 'q : la frontière',
      cours: [
        { texte: '<p>Dans l\'autre sens : on connaît l\'aire, on cherche la valeur.</p>'
            + H.def('qnorm(a) :', 'la frontière qui laisse une aire a à sa gauche sous N(0, 1) : le <b>quantile</b> d\'ordre a. C\'est l\'inverse de pnorm.')
            + '<p>Retour aux pizzas : la frontière qui laisse 5 % à gauche, sur l\'échelle des pizzas, vaut la moyenne + qnorm(0.05) × l\'écart-type de la moyenne.</p>',
          faire: 'Exécute les deux frontières.',
          action: { r: '1.8+qnorm(0.05)*.5/sqrt(25)\n1.52+qnorm(0.95)*.5/sqrt(25)', valeurs: ['1.8+qnorm(0.05)*.5/sqrt(25)', '1.52+qnorm(0.95)*.5/sqrt(25)'] },
          apres: '<p>Si m = 1,80, 5 % des moyennes tombent sous 1,636 ; si m = 1,52, 5 % dépassent 1,684. qnorm(0.05) ≈ −1,645 et qnorm(0.95) ≈ 1,645 : opposés, car la cloche est symétrique.</p>',
          scene: (S, c) => {
            const a = c.R['1.8+qnorm(0.05)*.5/sqrt(25)'], b = c.R['1.52+qnorm(0.95)*.5/sqrt(25)'];
            return pizzas(S, { y1: true, y2: true, gauche: fini(a) ? { f: f18, q: a, couleur: ROUGE } : null, droite: fini(b) ? { f: f152, q: b, couleur: BLEU } : null, anim: c.anim,
              marques: [{ v: a, label: fini(a) ? virg(a) : '', couleur: ROUGE, haut: 250, dx: -30 }, { v: b, label: fini(b) ? virg(b) : '', couleur: BLEU, haut: 250, dx: 30 }] });
          } },
        { texte: '<p>Pour deux queues d\'aire totale <b>alpha</b> (au monde 4, ce sera le risque du test) : alpha/2 de chaque côté. La frontière de droite laisse donc 1 − alpha/2 à sa gauche.</p>',
          faire: 'Compare une et deux queues.', action: { bascule: ['une queue : alpha à droite', 'deux queues : alpha/2 de chaque côté'] },
          apres: ['<p>alpha = 0,05 dans une seule queue : la frontière est qnorm(0.95) ≈ 1,645.</p>', '<p>0,025 de chaque côté : la frontière de droite est qnorm(0.975) ≈ 1,960, celle de gauche −1,960.</p>'],
          scene: (S, c) => c.choix === 1 ? cloche(S, { queues: { z: 1.959964, v: 0.05 }, front: [{ q: 1.959964, label: '1,960', haut: 236 }, { q: -1.959964, label: '−1,960', haut: 236 }], anim: c.anim })
            : cloche(S, c.choix === 0 ? { droite: { q: 1.644854, v: 0.05, code: 'une queue' }, front: [{ q: 1.644854, label: '1,645', haut: 236 }], anim: c.anim } : {}) }
      ],
      q: { p: 'Deux queues de 5 % en tout (alpha = 0,05). Complète pour ranger dans <code>u</code> la frontière de droite.', r: {
        depart: 'alpha <- 0.05\nu <- ___(1 - ___)\nu',
        choix: [
          ['qnorm', ['pnorm', 'pnorm prend une valeur et rend une aire : pnorm(0.975) ≈ 0,835 n\'est pas une frontière.'], ['dnorm', 'dnorm donne une hauteur de la courbe (0,248), pas une frontière.']],
          ['alpha/2', ['alpha', 'Avec 1 − alpha, toute l\'aire est dans la queue de droite : R trouve 1,645, la frontière d\'une seule queue.'], ['2*alpha', '1 − 2 × alpha = 0,90 : R trouve 1,28, la frontière d\'une queue de 10 %.']]
        ],
        indices: ['Une frontière, c\'est un quantile : quelle lettre ?', 'Chaque queue a alpha/2 : u = qnorm(1 - alpha/2).'],
        valeurs: ['u'],
        ex: 'u ≈ 1,960 : 2,5 % de l\'aire à droite de 1,96, et 2,5 % à gauche de −1,96. Tu réécriras cette ligne dans le test Z.' } },
      scene: (S, r) => {
        const q = r.R.u ?? (r.repondu ? 1.959964 : null);
        return cloche(S, { queues: { z: 1.959964, v: 0.05 }, front: fini(q) ? [{ q, label: `u = ${virg(q)}`, couleur: VERT, haut: 236 }] : [], texte: fini(q) ? '' : T(RN.X(1.96), RN.base - 250, 'u = ?', VERT, 17), anim: r.anim && r.R.u != null });
      } },

    { titre: 'Une autre moyenne, un autre écart-type',
      cours: [
        { texte: '<p>On peut aussi donner directement à R la moyenne et l\'écart-type de la loi, après la valeur : <code>qnorm(a, moyenne, écart-type)</code>, comme pour <code>dnorm(x, m1, sd1)</code>. Sans eux, R prend la moyenne 0 et l\'écart-type 1 : la loi N(0, 1).</p>',
          faire: 'Exécute : deux écritures de la même frontière.',
          action: { r: 'z_crit <- qnorm(0.05, m1, sd1)\nz_crit\n1.8+qnorm(0.05)*.5/sqrt(25)', valeurs: ['z_crit'] },
          apres: '<p>1,636 deux fois : avec la moyenne m1 et l\'écart-type sd1, R fait lui-même le passage par N(0, 1).</p>',
          scene: (S, c) => pizzas(S, { y1: true, gauche: fini(c.R.z_crit) ? { f: f18, q: c.R.z_crit, couleur: ORANGE } : null, anim: c.anim,
            marques: [{ v: c.R.z_crit, label: fini(c.R.z_crit) ? `z_crit = ${virg(c.R.z_crit)}` : '', couleur: ORANGE, haut: 240, dx: -40 }] }) }
      ],
      q: { p: 'Complète pour obtenir la frontière qui laisse 5 % de l\'aire à <b>droite</b>, sous la loi de l\'association (moyenne m1, écart-type sd1).', r: {
        depart: 'z_crit <- qnorm(1-(0.05), ___)\nz_crit',
        choix: [['m1, sd1',
          ['sd1, m1', 'D\'abord la moyenne, puis l\'écart-type. Inversés, R trouve 3,06.'],
          ['m1, .5', '0,5 est l\'écart-type d\'une pizza ; pour la moyenne de 25 pizzas, c\'est sd1 = 0,5 / √25. R trouve 2,62.'],
          ['m2, sd2', 'C\'est la loi de l\'emballage (moyenne 1,52) : R trouve 1,684.']]],
        indices: ['qnorm(aire, moyenne, écart-type).', 'La loi de l\'association : m1, puis sd1.'],
        valeurs: ['z_crit'],
        ex: 'z_crit ≈ 1,964 : si m = 1,80, seules 5 % des moyennes de 25 pizzas dépassent 1,964.' } },
      scene: (S, r) => {
        const q = r.R.z_crit ?? (r.repondu ? 1.9644854 : null);
        return pizzas(S, { y1: true, droite: fini(q) ? { f: f18, q, couleur: ORANGE } : null, anim: r.anim && r.R.z_crit != null, marques: [{ v: q, label: fini(q) ? `z_crit = ${virg(q)}` : '', couleur: ORANGE, haut: 240, dx: 40 }] });
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais lire la loi normale dans R : une hauteur, une aire à gauche, une aire à droite, deux queues, une frontière.'
        + H.cle('<code>dnorm(x, m1, sd1)</code> : la hauteur (pour dessiner) ; <code>pnorm(q)</code> : l\'aire à gauche ; <code>1-pnorm(q)</code> : l\'aire à droite ; '
          + '<code>2 * (1 - pnorm(abs(z)))</code> : les deux queues ; <code>qnorm(1 - alpha/2)</code> : la frontière de droite pour deux queues de alpha en tout. '
          + 'Centrer-réduire : <code>(1.67-1.80)/.5*sqrt(25)</code>, parenthèses comprises ; ou donner la moyenne et l\'écart-type : <code>qnorm(0.05, m1, sd1)</code>.'),
      scene: (S) => quatreLettres(S, false) }
  ]
});

/* =====================================================================
   Niveau 2 · Student, khi-deux, Fisher — qt, qchisq, pchisq, qf, df =. Code : uniquement des lignes des notebooks.
   Source (non affichée) : APD_S6b (alpha ; set.seed(31) x <- rnorm(30, mean = 10.7, sd = 2), n <- length(x), t_crit <- qt(1 - alpha/2, df = n - 1) ;
   n <- 50, lower / upper <- qchisq(alpha/2 | 1-alpha/2, df = n) ; set.seed(33) … df = n - 1 ; set.seed(36) x1, x2, F_obs, df1, df2,
   c(F_observe = …, borne_inf = qf(alpha/2, df1, df2), borne_sup = qf(1-alpha/2, df1, df2))) ; session6 (ni, qchisq(0.95, df = length(ni) - 1)) ;
   APD_S7 (exo1, n <- 35, sigma0_sq <- 100, Q_obs, p_value_less <- pchisq(Q_obs, df = n) ; critical_Q <- qchisq(alpha, df = n)).
   pt et pf n'ont pas de ligne simple dans les notebooks (seulement pt(…, ncp = ncp) et pf dans des fonctions de puissance) :
   enseignés sans code (bascule, QCM).
   Vérifié (Rscript 4.6.1) : t_crit = 2,0452296 (df = n : 2,0422725 ; 1 - alpha : 1,699127 ; df = 1 : 12,706205 ; pt : 0,8311882) ;
   t_obs = 2,1291444, deux queues 0,04185874 ; qchisq(0.95, 5) = 11,0705 ; 32,35736 / 71,4202 ; 31,55492 / 70,22241 ; Q_obs = 19,93243,
   pchisq = 0,01920886 (df 34 : 0,02631591 ; à droite 0,9807911) ; critical_Q = 22,46502 ; F_obs = 0,5543541, 0,484905 / 2,0206784
   (inversés 2,0622597 ; 1-alpha 1,8020034 ; pf(0.975) 0,4757841).
   ===================================================================== */
/* une densité dans son repère : aires (gauche, droite, deux queues symétriques, ou inf / sup), marques, courbe comparée */
async function loi(S, R, f, o = {}) {
  const L = calques(S), anim = !!o.anim, jobs = [];
  S.ajoute(L.a, R.svg);
  if (o.gauche != null && fini(o.gauche)) jobs.push(remplir(S, L.a, R, f, R.de, borne(R, o.gauche), { couleur: BLEU, op: 0.3, anim }));
  if (o.droite != null && fini(o.droite)) jobs.push(remplir(S, L.a, R, f, borne(R, o.droite), R.a, { couleur: ROUGE, op: 0.45, anim }));
  if (o.queues != null && fini(o.queues)) {
    const q = Math.abs(o.queues);
    jobs.push(remplir(S, L.a, R, f, borne(R, q), R.a, { couleur: ROUGE, op: 0.5, anim }), remplir(S, L.a, R, f, R.de, borne(R, -q), { couleur: ROUGE, op: 0.5, anim, depuis: 'v' }));
  }
  if (o.inf != null && fini(o.inf)) jobs.push(remplir(S, L.a, R, f, R.de, borne(R, o.inf), { couleur: ROUGE, op: 0.5, anim, depuis: 'v' }));
  if (o.sup != null && fini(o.sup)) jobs.push(remplir(S, L.a, R, f, borne(R, o.sup), R.a, { couleur: ROUGE, op: 0.5, anim }));
  if (o.comparer) S.ajoute(L.c, R.courbe(o.comparer, { couleur: GRIS, pointille: true, ep: 2.5 }));
  S.ajoute(L.c, R.courbe(f, { couleur: o.couleur || C2, ep: 3.5 }));
  const t = (o.marques || []).filter(m => fini(m.q)).map(m => R.marque(borne(R, m.q), { couleur: m.couleur || ENCRE, haut: m.haut ?? 200, label: m.label, dx: m.dx || 0, ep: m.ep, pointille: m.pointille, taille: m.taille })).join('') + (o.texte || '');
  const g = S.ajoute(L.t, `<g>${t}</g>`);
  await Promise.all(jobs);
  if (anim && !jobs.length && t) await S.apparait(g, 350);
}
const fT = d => v => APD.loi.dt(v, d), fK = d => v => APD.loi.dchisq(v, d), fF = (d1, d2) => v => APD.loi.df(v, d1, d2);
const RT = APD.repere({ x: 60, y: 40, w: 780, h: 262, de: -4.5, a: 4.5, ymax: 0.42, grad: [-4, -3, -2, -1, 0, 1, 2, 3, 4], titre: 'x · loi de Student' });
/* repère du khi-deux adapté aux ddl */
function repKhi(d, o = {}) {
  const a = Math.max(20, Math.ceil((d + 5 * Math.sqrt(2 * d)) / 10) * 10);
  return repereLoi(fK(d), 0, a, graduations(0, a, a <= 30 ? 5 : 10), o.titre ?? `x · khi-deux à ${d} ddl`, o);
}
const repF = (d1, d2, a, o = {}) => repereLoi(fF(d1, d2), 0, a, graduations(0, a, 0.5), o.titre ?? `x · Fisher à ${d1} et ${d2} ddl`, o);
const etiquette = (x, y, t, c, taille = 16, ancre = 'middle') => T(x, y, t, c, taille, `text-anchor="${ancre}"`);

/* la mission : les trois lois côte à côte */
async function troisLois(S, anim) {
  const R1 = APD.repere({ x: 30, y: 90, w: 250, h: 200, de: -4, a: 4, ymax: 0.42, grad: [-3, 0, 3], titre: '29 ddl' });
  const R2 = repKhi(10, { x: 330, y: 90, w: 250, h: 200, titre: '10 ddl' });
  const R3 = repF(29, 34, 3, { x: 630, y: 90, w: 250, h: 200, titre: '29 et 34 ddl' });
  const g = S.dessine(`<g>${R1.svg}${R1.courbe(fT(29), { couleur: C2, ep: 3 })}${R2.svg}${R2.courbe(fK(10), { couleur: C2, ep: 3 })}${R3.svg}${R3.courbe(fF(29, 34), { couleur: C2, ep: 3 })}`
    + etiquette(155, 50, 'Student', ENCRE, 19) + etiquette(155, 74, 'pt, qt', C2, 15, 'middle') + etiquette(455, 50, 'khi-deux', ENCRE, 19) + etiquette(455, 74, 'pchisq, qchisq', C2, 15)
    + etiquette(755, 50, 'Fisher', ENCRE, 19) + etiquette(755, 74, 'pf, qf', C2, 15) + '</g>');
  if (anim) await S.apparait(g, 600);
}

const EXO1 = 'exo1 <- c(\n 40.34, 52.22, 58.68, 31.23, 53.43, 54.05, 45.40, 45.63, 45.48, 42.88, 46.18, 42.01,\n 43.79, 50.52, 57.68, 49.12, 45.91, 42.71, 43.30, 69.33, 51.07, 46.07, 46.48, 53.68,\n 44.45, 38.41, 54.60, 41.81, 49.88, 42.51, 58.82, 46.20, 44.32, 45.99, 36.97\n)';
const STUDENT = 'alpha <- 0.05\nset.seed(31)\nx <- rnorm(30, mean = 10.7, sd = 2)\nn <- length(x)';
const FISHER = 'alpha <- 0.05\nset.seed(36)\nx1 <- rnorm(30, mean = 10, sd = 2)\nx2 <- rnorm(35, mean = 12, sd = 3)\nF_obs <- var(x1) / var(x2)\ndf1 <- length(x1) - 1\ndf2 <- length(x2) - 1';
const RK5 = repKhi(5), RK49 = repKhi(49), RK35 = repKhi(35), RK50 = repKhi(50), RF2934 = repF(29, 34, 3.2);

const SCRIPT2 = [
  [-1, '# Ma fiche R : Student, khi-deux, Fisher'],
  [1, '# Student : frontière de droite, deux queues, n - 1 ddl'], [1, 't_crit <- qt(1 - alpha/2, df = n - 1)'],
  [3, '# khi-deux : deux frontières, pas symétriques'], [3, 'lower <- qchisq(alpha/2, df = n - 1)'], [3, 'upper <- qchisq(1-alpha/2, df = n - 1)'],
  [4, '# khi-deux : aire à gauche de Q_obs'], [4, 'p_value_less <- pchisq(Q_obs, df = n)'],
  [5, '# Fisher : deux ddl, dans l\'ordre'], [5, 'borne_sup = qf(1-alpha/2, df1, df2)'],
  [6, '# aire : p…   frontière : q…']
];
const CARNET2 = [[1, 't_crit, 29 ddl', '2,045'], [2, 'pour une aire', 'pt'], [3, 'khi-deux, 49 ddl', '31,55 ; 70,22'], [4, 'aire à gauche de 19,93', '0,0192'],
  [5, 'Fisher (29, 34) : frontière', '2,021'], [6, 'frontière 5 % à gauche', 'qchisq']];

JEU.niveau('m2-n2', {
  panneauTitre: 'Ton script',
  large: true,
  description: 'Les densités de Student, du khi-deux et de Fisher, avec les aires et les frontières calculées par R selon les degrés de liberté',
  astuce: 'Avant chaque ligne : aire (p…) ou frontière (q…) ? quelle loi ? combien de degrés de liberté ? Le code choisi tourne dans R ; seul « Vérifier » compte.',
  r: { prelude: EXO1 },
  panneau: ficheR(SCRIPT2, CARNET2, 'Les nombres', 'trouvés par R'),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Trois autres lois reviennent sans cesse dans les tests : la loi de <b>Student</b>, la loi du <b>khi-deux</b> (χ²) et la loi de <b>Fisher</b>.
        Même schéma que la loi normale : <code>p…</code> pour une aire à gauche, <code>q…</code> pour une frontière.</p>`
        + H.table(['Loi', 'En R', 'Paramètres', 'Allure'], [['Student', '<code>pt</code>, <code>qt</code>', '<code>df</code>', 'une cloche symétrique, plus étalée que N(0, 1)'],
          ['khi-deux', '<code>pchisq</code>, <code>qchisq</code>', '<code>df</code>', 'positive, pas symétrique'], ['Fisher', '<code>pf</code>, <code>qf</code>', '<code>df1</code>, <code>df2</code>', 'positive, pas symétrique']])
        + `<p>Une seule nouveauté : chaque loi dépend de ses <b>degrés de liberté</b> (ddl, en anglais <i>degrees of freedom</i>, l'argument <code>df</code> dans R). Ta mission : pour chaque loi, écrire l'aire ou la frontière dont un test aura besoin, avec les bons ddl.</p>`,
      scene: (S, r) => troisLois(S, r.anim) },

    { titre: 'Student : qt',
      cours: [
        { texte: '<p>La loi de Student ressemble à N(0, 1) : une cloche symétrique autour de 0, mais plus étalée, avec des queues plus épaisses. Sa forme dépend de ses degrés de liberté : plus ils sont nombreux, plus elle se rapproche de N(0, 1).</p>'
            + '<p><code>qt(a, df = …)</code> donne la frontière qui laisse une aire a à gauche. Sans df, R ne sait pas quelle loi de Student utiliser. Pour un échantillon de n mesures, le test de Student utilise <b>n − 1</b> ddl (tu verras pourquoi au monde 5).</p>',
          faire: 'Compare les deux lois.', action: { bascule: ['N(0, 1)', 'Student à 29 ddl'] },
          apres: ['<p>Pour laisser 2,5 % à droite sous N(0, 1) : 1,960.</p>', '<p>Sous la loi de Student à 29 ddl : 2,045, plus loin, car ses queues sont plus épaisses.</p>'],
          scene: (S, c) => c.choix === 1
            ? loi(S, RT, fT(29), { comparer: fN, queues: 2.0452296, anim: c.anim, marques: [{ q: 2.0452296, label: '2,045', couleur: C2, haut: 160 }, { q: -2.0452296, label: '−2,045', couleur: C2, haut: 160 }], texte: etiquette(190, 74, 'Student, 29 ddl', C2, 17) + etiquette(720, 74, 'N(0, 1) en pointillés', GRIS, 15) })
            : loi(S, RT, fN, { queues: c.choix === 0 ? 1.959964 : null, anim: c.anim, marques: c.choix === 0 ? [{ q: 1.959964, label: '1,960', couleur: C2, haut: 160 }, { q: -1.959964, label: '−1,960', couleur: C2, haut: 160 }] : [], texte: etiquette(190, 74, 'N(0, 1)', C2, 17) }) }
      ],
      q: { p: '30 mesures sont simulées dans <code>x</code>. Complète la frontière de droite de la loi de Student, pour deux queues de 5 % en tout (alpha).', r: {
        depart: STUDENT + '\nt_crit <- ___(___, df = ___)\nt_crit',
        choix: [
          ['qt', ['pt', 'pt prend une valeur et rend une aire : pt(0.975, df = 29) ≈ 0,831 n\'est pas une frontière.'],
            ['qnorm', 'qnorm est la loi normale : elle n\'a pas de ddl, et R refuse l\'argument df (« unused argument »).']],
          ['1 - alpha/2', ['1 - alpha', 'Une seule queue de 5 % : R trouve 1,699. Deux queues : alpha/2 chacune, donc 1 − alpha/2.'], ['alpha/2', 'C\'est la frontière de gauche : −2,045.']],
          ['n - 1', ['n', 'La loi a n − 1 = 29 ddl, pas 30 : R trouve 2,042 au lieu de 2,045.'], ['1', 'Avec 1 ddl, les queues sont énormes : R trouve 12,71.']]
        ],
        indices: ['Une frontière : la lettre q, puis t pour la loi de Student.', 'Deux queues : 1 − alpha/2. Les ddl : n − 1.'],
        valeurs: ['t_crit'],
        ex: 't_crit ≈ 2,045, un peu plus que 1,96 pour la loi normale. Tu réécriras cette ligne dans le test de Student.' } },
      scene: (S, r) => {
        const q = r.R.t_crit ?? (r.repondu ? 2.0452296 : null);
        return loi(S, RT, fT(29), { queues: q, anim: r.anim && r.R.t_crit != null, marques: [{ q, label: `t_crit = ${virg(q)}`, couleur: C2, haut: 170, dx: 20 }],
          texte: etiquette(190, 74, 'Student, 29 ddl', C2, 17) + (fini(q) ? '' : etiquette(RT.X(2.05), RT.base - 180, 't_crit = ?', C2, 17)) });
      } },

    { titre: 'Student : pt',
      cours: [
        { texte: '<p><code>pt(q, df = …)</code> : l\'aire à gauche de q sous la loi de Student. C\'est l\'inverse de qt : on lui donne une valeur, il rend une aire. Les deux queues au-delà de ±q valent deux fois l\'aire à droite de q.</p>'
            + '<p>Avec les 30 mesures, la statistique du test vaut t_obs ≈ 2,129 (monde 5).</p>',
          faire: 'Compare l\'aire et la frontière.', action: { bascule: ['l\'aire au-delà de t_obs', 'la frontière t_crit'] },
          apres: ['<p>Au-delà de ±2,129, les deux queues font 0,0419 de l\'aire : c\'est le travail de pt (une aire).</p>', '<p>La frontière 2,045 laisse 2,5 % de chaque côté : c\'est le travail de qt (une frontière).</p>'],
          scene: (S, c) => c.choix === 1
            ? loi(S, RT, fT(29), { queues: 2.0452296, anim: c.anim, marques: [{ q: 2.0452296, label: 't_crit = 2,045', couleur: VERT, haut: 170, dx: 30, ep: 3.5, pointille: false }], texte: etiquette(190, 74, 'Student, 29 ddl', C2, 17) })
            : loi(S, RT, fT(29), { queues: c.choix === 0 ? 2.1291444 : null, anim: c.anim, marques: [{ q: 2.1291444, label: 't_obs = 2,129', haut: 170, dx: 30 }], texte: etiquette(190, 74, 'Student, 29 ddl', C2, 17) + (c.choix === 0 ? etiquette(700, 74, 'deux queues : 0,0419', ROUGE, 16) : '') }) }
      ],
      q: { p: 'Tu veux l\'aire au-delà de t_obs sous la loi de Student à 29 ddl. Quelle fonction de R ?', colonne: true, o: [
        ['pt : on donne une valeur, R rend une aire', true, 'Une aire : la lettre p, puis t. Au monde 5, tu l\'écriras pour la p-valeur du test de Student.'],
        ['qt : on donne une aire, R rend une frontière', false, 'qt rend une frontière comme t_crit ; ici on connaît la valeur t_obs et on cherche l\'aire.'],
        ['pnorm : l\'aire sous la loi normale', false, 'Une aire, oui, mais sous N(0, 1) : avec 29 ddl, la loi est celle de Student, aux queues plus épaisses.']] },
      scene: (S, r) => loi(S, RT, fT(29), { queues: r.repondu ? 2.1291444 : null, anim: r.anim && r.repondu, marques: [{ q: 2.1291444, label: 't_obs = 2,129', haut: 170, dx: 30 }],
        texte: etiquette(190, 74, 'Student, 29 ddl', C2, 17) + (r.repondu ? etiquette(700, 74, 'aire : pt', ROUGE, 17) : '') }) },

    { titre: 'Khi-deux : qchisq',
      cours: [
        { texte: '<p>La loi du khi-deux (χ², <code>chisq</code> dans R) ne prend que des valeurs <b>positives</b> et n\'est pas symétrique : une bosse, puis une longue queue à droite. Elle aussi dépend de ses ddl. Exemple : un dé lancé 100 fois, 6 faces, donc 6 − 1 = 5 ddl.</p>',
          faire: 'Exécute.',
          action: { r: 'ni <- c(18, 15, 17, 20, 14, 16)\nqchisq(0.95, df = length(ni) - 1)', valeurs: ['qchisq(0.95, df = length(ni) - 1)'] },
          apres: '<p>La frontière qui laisse 5 % à droite, avec 5 ddl : 11,07.</p>',
          scene: (S, c) => {
            const q = c.R['qchisq(0.95, df = length(ni) - 1)'];
            return loi(S, RK5, fK(5), { droite: q, anim: c.anim, marques: [{ q, label: fini(q) ? `qchisq(0.95, df = 5) = ${virg(q, 2)}` : '', couleur: ROUGE, haut: 170, dx: 40 }] });
          } },
        { texte: '<p>Deux queues de alpha/2 : la loi n\'est pas symétrique, donc la frontière de gauche n\'est <b>pas</b> l\'opposée de celle de droite. Chacune a son propre quantile. Ici avec n = 50 ddl :</p>',
          faire: 'Exécute.',
          action: { r: 'alpha <- 0.05\nn <- 50\nlower <- qchisq(alpha/2, df = n)\nupper <- qchisq(1-alpha/2, df = n)\nlower\nupper', valeurs: ['lower', 'upper'] },
          apres: '<p>32,36 à gauche et 71,42 à droite : les deux sont positives, et elles ne sont pas à la même distance de la bosse.</p>',
          scene: (S, c) => {
            const i = c.R.lower, s = c.R.upper;
            return loi(S, RK50, fK(50), { inf: i, sup: s, anim: c.anim, marques: [{ q: i, label: fini(i) ? virg(i, 2) : '', couleur: ROUGE, haut: 150 }, { q: s, label: fini(s) ? virg(s, 2) : '', couleur: ROUGE, haut: 150 }] });
          } }
      ],
      q: { p: 'Pour 50 mesures, ce test utilise le khi-deux à n − 1 = 49 ddl. Complète les deux frontières, deux queues de 5 % en tout.', r: {
        depart: 'alpha <- 0.05\nset.seed(33)\nx <- rnorm(50, mean = 10, sd = 2.4)\nn <- length(x)\nlower <- ___(alpha/2, df = n - 1)\nupper <- ___\nlower\nupper',
        choix: [
          ['qchisq', ['pchisq', 'pchisq rend une aire : pchisq(0.025, df = 49) est presque nul, ce n\'est pas une frontière.'], ['qt', 'qt est la loi de Student (−2,01) : ici, la loi est celle du khi-deux.']],
          ['qchisq(1-alpha/2, df = n - 1)', ['-lower', 'La loi du khi-deux n\'est pas symétrique et reste positive : la frontière de droite n\'est pas −31,55. Il lui faut son propre quantile.'],
            ['qchisq(1-alpha/2, df = n)', 'Les ddl sont n − 1 = 49, comme pour lower : avec n, R trouve 71,42 au lieu de 70,22.']]
        ],
        indices: ['Une frontière : q, puis chisq pour le khi-deux.', 'La frontière de droite laisse 1 − alpha/2 à sa gauche, avec les mêmes ddl.'],
        valeurs: ['lower', 'upper'],
        ex: 'Les frontières sont 31,55 et 70,22, pas symétriques autour de la bosse. Pour le khi-deux, écris toujours les deux quantiles.' } },
      scene: (S, r) => {
        const i = r.R.lower ?? (r.repondu ? 31.55492 : null), s = r.R.upper ?? (r.repondu ? 70.22241 : null);
        return loi(S, RK49, fK(49), { inf: i, sup: s > 0 ? s : null, anim: r.anim && r.R.upper != null,
          marques: [{ q: i, label: fini(i) ? `lower = ${virg(i, 2)}` : '', couleur: ROUGE, haut: 170 }, { q: s > 0 ? s : null, label: fini(s) ? `upper = ${virg(s, 2)}` : '', couleur: ROUGE, haut: 170 }],
          texte: fini(s) ? '' : etiquette(450, 74, 'lower = ?    upper = ?', ROUGE, 17) });
      } },

    { titre: 'Khi-deux : pchisq',
      cours: [
        { texte: '<p><code>pchisq(q, df = …)</code> : l\'aire à gauche de q sous la loi du khi-deux. Exemple : 35 mesures (dans <code>exo1</code>) autour d\'une moyenne connue 50 ; on additionne les carrés des écarts à 50 et on divise par la variance annoncée, 100. On obtient Q_obs, à placer sous le khi-deux à 35 ddl (monde 6).</p>',
          faire: 'Exécute.',
          action: { r: 'n <- 35\nsigma0_sq <- 100\nsum_sq_known_mean <- sum((exo1-50)^2)\nQ_obs <- sum_sq_known_mean / sigma0_sq\nQ_obs', valeurs: ['Q_obs'] },
          apres: '<p>Q_obs ≈ 19,93 : une petite valeur pour 35 ddl, dans la queue de gauche.</p>',
          scene: (S, c) => loi(S, RK35, fK(35), { anim: c.anim, marques: [{ q: c.R.Q_obs, label: fini(c.R.Q_obs) ? `Q_obs = ${virg(c.R.Q_obs, 2)}` : '', haut: 200 }] }) }
      ],
      q: { p: 'Complète pour obtenir l\'aire à gauche de Q_obs sous le khi-deux à 35 ddl.', r: {
        depart: 'n <- 35\nsigma0_sq <- 100\nsum_sq_known_mean <- sum((exo1-50)^2)\nQ_obs <- sum_sq_known_mean / sigma0_sq\np_value_less <- ___(Q_obs, df = ___)\np_value_less',
        choix: [
          ['pchisq', ['qchisq', 'qchisq attend une aire entre 0 et 1 : avec 19,93, R renvoie NaN.'], ['pt', 'pt est la loi de Student : R trouve presque 1, sans rapport.']],
          ['n', ['n - 1', 'Ici la moyenne 50 est connue : les ddl sont n = 35 (monde 6). Avec 34, R trouve 0,0263.'], ['sigma0_sq', 'sigma0_sq = 100 est la variance annoncée, pas un nombre de ddl : R trouve un nombre minuscule.']]
        ],
        indices: ['Une aire : p, puis chisq.', 'Les ddl : n.'],
        valeurs: ['p_value_less'],
        ex: 'p_value_less ≈ 0,0192 : moins de 2 % de l\'aire est à gauche de 19,93. L\'argument lower.tail = FALSE donnerait l\'aire à droite, 0,981 : tu l\'écriras au niveau 3.' } },
      scene: (S, r) => {
        const v = r.R.p_value_less ?? (r.repondu ? 0.01920886 : null);
        return loi(S, RK35, fK(35), { gauche: 19.93243, anim: r.anim && r.R.p_value_less != null, marques: [{ q: 19.93243, label: 'Q_obs = 19,93', haut: 200 }],
          texte: etiquette(640, 74, `aire à gauche = ${fini(v) ? virg(v, 4) : '?'}`, BLEU, 18) });
      } },

    { titre: 'Fisher : deux ddl',
      cours: [
        { texte: '<p>La loi de Fisher (<code>f</code> dans R) sert à comparer deux variances par leur rapport. Elle est positive, pas symétrique, et elle a <b>deux</b> ddl : ceux du numérateur (df1), puis ceux du dénominateur (df2). L\'ordre compte. Exemple : deux échantillons de 30 et 35 mesures.</p>',
          faire: 'Exécute.',
          action: { r: FISHER + '\nF_obs\ndf1\ndf2', valeurs: ['F_obs', 'df1', 'df2'] },
          apres: '<p>F_obs ≈ 0,554 : le rapport des deux variances, à placer sous la loi de Fisher à 29 et 34 ddl (monde 6). Comme pour le khi-deux, deux queues demandent deux quantiles : qf(alpha/2, df1, df2) ≈ 0,485 à gauche.</p>',
          scene: (S, c) => loi(S, RF2934, fF(29, 34), { anim: c.anim, inf: fini(c.R.F_obs) ? 0.484905 : null, marques: [{ q: c.R.F_obs, label: fini(c.R.F_obs) ? `F_obs = ${virg(c.R.F_obs)}` : '', haut: 200, dx: -20 }],
            texte: etiquette(660, 74, 'Fisher, 29 et 34 ddl', C2, 17) }) }
      ],
      q: { p: 'Complète la frontière de droite (deux queues de 5 % en tout), dans la ligne qui affiche les résultats.', r: {
        depart: FISHER + '\nc(F_observe = F_obs,\n  borne_inf = qf(alpha/2, df1, df2),\n  borne_sup = ___(___, ___))',
        choix: [
          ['qf', ['pf', 'pf rend une aire : pf(0.975, 29, 34) ≈ 0,476, pas une frontière.'], ['qnorm', 'qnorm prend 29 et 34 pour la moyenne et l\'écart-type d\'une loi normale : absurde ici.']],
          ['1-alpha/2', ['1-alpha', 'Une seule queue de 5 % : R trouve 1,802. Deux queues : 1 − alpha/2.'], ['alpha/2', 'C\'est la frontière de gauche, déjà écrite : 0,485.']],
          ['df1, df2', ['df2, df1', 'L\'ordre compte : df1 (le numérateur) d\'abord. Inversés, R trouve 2,062.'], ['df1', 'La loi de Fisher a deux ddl : sans df2, R s\'arrête (argument « df2 » manquant).']]
        ],
        indices: ['Une frontière : q, puis f pour la loi de Fisher.', 'Deux queues : 1 − alpha/2 ; les ddl dans l\'ordre, df1 puis df2.'],
        valeurs: ['F_obs'],
        ex: 'borne_sup ≈ 2,021. F_obs ≈ 0,554 tombe entre 0,485 et 2,021. Pour la loi de Fisher : deux ddl, dans l\'ordre, et deux quantiles.' } },
      scene: (S, r) => loi(S, RF2934, fF(29, 34), { inf: 0.484905, sup: r.repondu ? 2.0206784 : null, anim: r.anim && r.repondu,
        marques: [{ q: 0.484905, label: '0,485', couleur: ROUGE, haut: 150 }, { q: r.repondu ? 2.0206784 : null, label: 'borne_sup = 2,021', couleur: ROUGE, haut: 150, dx: 20 }],
        texte: etiquette(660, 74, 'Fisher, 29 et 34 ddl', C2, 17) + (r.repondu ? '' : etiquette(RF2934.X(2.02), RF2934.base - 160, 'borne_sup = ?', ROUGE, 17)) }) },

    { titre: 'Aire ou frontière ?',
      cours: [
        { texte: '<p>Avant d\'écrire une ligne, trois questions : <b>aire ou frontière ?</b> <b>quelle loi ?</b> <b>combien de ddl ?</b></p>'
            + H.table(['Je cherche', 'Lettre'], [['l\'aire à gauche d\'une valeur', '<code>p…</code>'], ['la frontière qui laisse une aire donnée', '<code>q…</code>']])
            + '<p>Les ddl : <code>df = …</code> pour Student et le khi-deux ; <code>df1, df2</code>, dans l\'ordre, pour Fisher.</p>',
          faire: 'Compare les deux cas.', action: { bascule: ['Je connais la valeur : une aire', 'Je connais l\'aire : une frontière'] },
          apres: ['<p>On donne la valeur Q_obs = 19,93, R rend l\'aire à gauche : 0,0192 (pchisq).</p>', '<p>On donne l\'aire, 5 % à gauche, R rend la valeur : 22,47 (qchisq).</p>'],
          scene: (S, c) => c.choix === 1
            ? loi(S, RK35, fK(35), { gauche: 22.46502, anim: c.anim, marques: [{ q: 22.46502, label: 'frontière 22,47', couleur: VERT, haut: 170, ep: 3.5, pointille: false }] })
            : loi(S, RK35, fK(35), { gauche: c.choix === 0 ? 19.93243 : null, anim: c.anim, marques: [{ q: 19.93243, label: 'Q_obs = 19,93', haut: 170 }], texte: c.choix === 0 ? etiquette(640, 74, 'aire = 0,0192', BLEU, 16) : '' }) }
      ],
      q: { p: 'Pour 35 mesures, tu veux la <b>frontière</b> qui laisse 5 % de l\'aire à gauche sous le khi-deux à 35 ddl. Quelle fonction ?', colonne: true, o: [
        ['qchisq : une frontière, sous le khi-deux', true, 'R l\'écrit critical_Q <- qchisq(alpha, df = n) : 22,47 pour alpha = 0,05 et n = 35.'],
        ['pchisq : une aire, sous le khi-deux', false, 'pchisq rend une aire ; ici on connaît l\'aire (5 %) et on cherche la valeur.'],
        ['qt : une frontière, sous la loi de Student', false, 'Une frontière, oui, mais la loi est celle du khi-deux.']] },
      scene: (S, r) => loi(S, RK35, fK(35), { gauche: 22.46502, anim: r.anim && r.repondu, marques: [{ q: r.repondu ? 22.46502 : null, label: 'qchisq : 22,47', couleur: VERT, haut: 170, ep: 3.5, pointille: false }] }) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais lire les lois de Student, du khi-deux et de Fisher dans R : une aire ou une frontière, avec les bons degrés de liberté.'
        + H.cle('Même schéma pour toutes les lois : <code>p…</code> = aire à gauche, <code>q…</code> = frontière. '
          + 'Student : <code>t_crit <- qt(1 - alpha/2, df = n - 1)</code>, et pt pour une aire ; '
          + 'khi-deux : deux frontières différentes, <code>qchisq(alpha/2, df = n - 1)</code> et <code>qchisq(1-alpha/2, df = n - 1)</code>, et <code>pchisq(Q_obs, df = n)</code> pour une aire ; '
          + 'Fisher : deux ddl dans l\'ordre, <code>qf(1-alpha/2, df1, df2)</code>. '
          + 'Pièges : qt au lieu de pt, 1 − alpha au lieu de 1 − alpha/2, de mauvais ddl.'),
      scene: (S) => troisLois(S, false) }
  ]
});

/* =====================================================================
   Niveau 3 · La loi binomiale — pbinom, size=, prob=, lower.tail=FALSE. Code : uniquement des lignes des notebooks.
   Source (non affichée) : APD_S5a parties 1-3 (n <- 100, p0 <- 0.2, p1 <- 0.3, s <- 0.28, k <- ceiling(n*s),
   alpha_exact <- pbinom(k - 1, size=n, prob=p0, lower.tail=FALSE), beta_exact <- pbinom(k - 1, size=n, prob=p1), 1 - beta_exact ;
   a <- pbinom(k - 1, n, p0, lower.tail=FALSE)).
   ERREUR DE LA SOURCE (signalée à l'écran) : ceiling(n*s) donne 29, car 100*0.28 = 28,000000000000004 ; alpha_exact est donc P(X ≥ 29).
   dbinom n'apparaît dans aucun notebook : « exactement k » retiré.
   Vérifié (Rscript 4.6.1) : k = 29 ; alpha_exact = 0,02002021 (P(X ≤ 28) = 0,9799798 ; k : 0,01124898 ; k - 2 : 0,03415163) ;
   beta_exact = 0,37677818 (k : 0,46233974 ; p0 : 0,97997979) ; 1 - beta_exact = 0,62322182 ; a = 0,02002021 (p0, n : NaN ; p1 : 0,6232).
   ===================================================================== */
const RB3 = APD.repere({ x: 60, y: 62, w: 780, h: 250, de: 4, a: 46, ymax: 0.11, grad: graduations(5, 45, 5), titre: 'X : écoles concernées sur 100' });
const LB3 = 780 / 42 * 0.8;
const RP3 = APD.repere({ x: 60, y: 62, w: 780, h: 250, de: -0.5, a: 12.5, ymax: 0.3, grad: [0, 2, 4, 6, 8, 10, 12], titre: 'X : pièces défectueuses sur 50' });
/* trait de séparation entre deux barres, avec une étiquette en haut */
const seuil = (R, x, label, c = ENCRE) => `<path d="M${R.X(x).toFixed(1)} ${R.base}V${R.base - 258}" stroke="${c}" stroke-width="2.5" stroke-dasharray="7 5"/>` + (label ? etiquette(R.X(x), R.base - 266, label, c, 15) : '');
/* barres de B(n ; p) (dessinées avec APD.loi.dbinom ; les nombres affichés viennent de R) ; couleur(j) : couleur de la barre j, ou rien */
async function batons(S, o = {}) {
  const R = o.R || RB3, n = o.n ?? 100, p = o.p ?? 0.2, lw = o.largeur ?? LB3, coul = o.couleur || (() => null);
  const vals = [];
  for (let j = Math.max(0, Math.ceil(R.de)); j <= Math.min(n, Math.floor(R.a)); j++) vals.push([j, APD.loi.dbinom(j, n, p)]);
  let fond = R.svg;
  if (o.fantome != null) fond += R.barres(vals.map(([j]) => [j, APD.loi.dbinom(j, n, o.fantome)]), { couleur: '#e3e8f1', largeur: lw });
  fond += R.barres(vals.filter(([j]) => !coul(j)), { couleur: o.base || '#a9b8d4', largeur: lw });
  S.dessine(`<g>${fond}</g>`);
  const sel = vals.filter(([j]) => coul(j));
  const g = sel.length ? S.dessine(`<g>${R.barres(sel, { couleur: coul, largeur: lw })}</g>`) : null;
  if (o.texte) S.dessine(`<g>${o.texte}</g>`);
  if (o.anim && g) await S.apparait(g, 500);
}
const nomB = (p, j, c = C2, n = 100, R = RB3) => etiquette(R.X(j), R.Y(APD.loi.dbinom(j, n, p)) - 14, `B(${n} ; ${virg(p, 2)})`, c, 15);

const ECOLES = 'n <- 100\np0 <- 0.2\np1 <- 0.3\ns <- 0.28\nk <- ceiling(n*s)';

const SCRIPT3 = [
  [-1, '# Ma fiche R : la loi binomiale'], [-1, 'n <- 100'], [-1, 'p0 <- 0.2'], [-1, 'p1 <- 0.3'], [-1, 's <- 0.28'], [-1, 'k <- ceiling(n*s)'],
  [3, '# au plus k - 1 écoles, si p = 0,3'], [3, 'beta_exact  <- pbinom(k - 1, size=n, prob=p1)'],
  [4, '# au moins k écoles, si p = 0,2 : la barre k comptée'], [4, 'alpha_exact <- pbinom(k - 1, size=n, prob=p0, lower.tail=FALSE)'],
  [5, '# au moins k écoles, si p = 0,3'], [5, '1 - beta_exact'],
  [6, '# sans les noms des arguments'], [6, 'a <- pbinom(k - 1, n, p0, lower.tail=FALSE)']
];
const CARNET3 = [[1, 'paramètres', 'size = n, prob = p0'], [2, 'k', '29'], [3, 'au plus 28, p = 0,3', '0,377'], [4, 'au moins 29, p = 0,2', '0,0200'],
  [5, 'au moins 29, p = 0,3', '0,623'], [6, 'a', '0,0200']];

JEU.niveau('m2-n3', {
  panneauTitre: 'Ton script',
  large: true,
  description: 'Les barres de la loi binomiale du nombre d\'écoles concernées sur 100, colorées selon la probabilité que R calcule : au plus, au moins',
  astuce: 'pbinom(q, size, prob) : les barres de 0 à q. Au moins k : la barre k doit être comptée, donc pbinom(k - 1, …, lower.tail=FALSE). Le code choisi tourne dans R ; seul « Vérifier » compte.',
  panneau: ficheR(SCRIPT3, CARNET3, 'Les nombres', 'trouvés par R'),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Une enquête porte sur des <b>écoles</b> : chacune est « concernée » ou non (par exemple, équipée d'ordinateurs). On en tire <b>100</b> au hasard ; chacune est concernée avec la même probabilité <b>p</b>, indépendamment des autres.
        <p>X = le nombre d'écoles concernées parmi les 100. X est un <b>nombre de succès</b> : il vaut 0, 1, 2, …, 100, jamais 25,5. Sa loi se dessine en <b>barres</b>, une par valeur.</p>
        <p>Deux idées s'affrontent : p = 0,2 ou p = 0,3. On décidera « p = 0,3 » si la proportion d'écoles concernées atteint <b>s = 0,28</b>. Il faut alors des probabilités comme « au plus … écoles », « au moins … écoles ».</p>
        <p>Ta mission : les écrire en R, avec <code>pbinom</code>, sans oublier de barre.</p>`,
      scene: (S, r) => batons(S, { p: 0.2, anim: r.anim, couleur: j => j >= 28 ? ORANGE : null,
        texte: nomB(0.2, 20) + seuil(RB3, 27.5, 'proportion ≥ 0,28', ORANGE) + etiquette(700, 110, 'si p = 0,2', GRIS, 16) }) },

    { titre: 'La loi binomiale',
      cours: [
        { texte: H.def('Loi binomiale B(n ; p) :', 'on répète <b>n</b> fois la même épreuve, de façon indépendante ; chaque fois, le succès a la probabilité <b>p</b>. Le nombre de succès X suit la loi binomiale B(n ; p) : ses valeurs sont 0, 1, …, n.')
            + '<p>Ici, une épreuve = une école tirée, un succès = elle est concernée : X suit B(100 ; p). Dans R, les deux paramètres s\'appellent <code>size</code> (n, le nombre d\'épreuves) et <code>prob</code> (p, la probabilité d\'un succès).</p>',
          faire: 'Compare les deux valeurs de p.', action: { bascule: ['p0 = 0,2', 'p1 = 0,3'] },
          apres: ['<p>B(100 ; 0,2) : les barres les plus hautes sont autour de 20 écoles.</p>',
            '<p>B(100 ; 0,3) : les barres glissent vers la droite, autour de 30 écoles (en pâle : p = 0,2).</p>'],
          scene: (S, c) => c.choix === 1
            ? batons(S, { p: 0.3, fantome: 0.2, base: C2, anim: c.anim, texte: nomB(0.3, 30) })
            : batons(S, { p: 0.2, base: c.choix === 0 ? C2 : '#a9b8d4', anim: c.anim, texte: nomB(0.2, 20) }) }
      ],
      q: { p: 'Dans R, les écoles s\'écrivent <code>n <- 100</code> et <code>p0 <- 0.2</code>. Pour la loi B(100 ; 0,2), que faut-il donner à pbinom ?', colonne: true, o: [
        ['size=n (100 écoles) et prob=p0 (0,2)', true, 'size : le nombre d\'épreuves ; prob : la probabilité d\'un succès.'],
        ['size=p0 et prob=n', false, 'Inversés : une probabilité ne vaut jamais 100. R renverrait NaN.'],
        ['size=n et prob=20', false, 'prob est une probabilité, entre 0 et 1 : 20 % s\'écrit 0.2, ici p0.']] },
      scene: (S, r) => batons(S, { p: 0.2, base: C2, texte: nomB(0.2, 20) + (r.repondu ? etiquette(700, 110, 'size=n, prob=p0', C2, 16) : '') }) },

    { titre: 'Le seuil k',
      cours: [
        { texte: '<p>La règle « proportion d\'au moins s = 0,28 » se compte en écoles : au moins n × s = 28 écoles. R arrondit n × s à l\'entier du dessus avec <code>ceiling</code>, pour le cas où n × s ne tombe pas juste.</p>',
          faire: 'Exécute et regarde k.',
          action: { r: ECOLES + '\nk', valeurs: ['k'] },
          apres: '<p>Surprise : R trouve k = 29, pas 28. En machine, 100 × 0,28 vaut 28,000000000000004 (les décimales ne sont pas stockées exactement), et ceiling monte donc à 29. Dans la suite, on garde ce k = 29 : la règle compte <b>au moins 29 écoles</b>.</p>',
          scene: (S, c) => batons(S, { p: 0.2, anim: c.anim, couleur: j => fini(c.R.k) && j >= c.R.k ? ORANGE : null,
            texte: fini(c.R.k) ? seuil(RB3, c.R.k - 0.5, `k = ${c.R.k}`, ORANGE) : seuil(RB3, 27.5, 'n × s = 28 ?', GRIS) }) }
      ],
      q: { p: 'Pourquoi R trouve-t-il k = 29 avec <code>k <- ceiling(n*s)</code>, alors que 100 × 0,28 = 28 ?', colonne: true, o: [
        ['En machine, 100 × 0,28 vaut 28,000000000000004, et ceiling monte à l\'entier du dessus', true, 'Les nombres à virgule sont stockés de façon approchée. Après un ceiling, vérifie toujours le k obtenu.'],
        ['ceiling ajoute toujours 1', false, 'ceiling(28) vaut 28 : il ne monte que si le nombre n\'est pas déjà entier.'],
        ['La règle demande strictement plus de 28 %', false, 'La règle est « au moins 0,28 » ; c\'est le calcul en machine qui donne 29.']] },
      scene: (S) => batons(S, { p: 0.2, couleur: j => j >= 29 ? ORANGE : null, texte: seuil(RB3, 28.5, 'k = 29', ORANGE) }) },

    { titre: 'Au plus : pbinom',
      cours: [
        { texte: '<p><code>pbinom(q, size=n, prob=p)</code> donne P(X ≤ q) : la somme des barres de 0 à q, <b>q compris</b>. C\'est l\'aire à gauche, comme <code>pnorm</code>, mais en barres. « Moins de k écoles », c\'est « au plus k − 1 ».</p>',
          faire: 'Compare les deux lois.', action: { bascule: ['p = 0,3', 'p = 0,2'] },
          apres: ['<p>Si p = 0,3, au plus 28 écoles (les barres bleues) : 0,377.</p>', '<p>Si p = 0,2, au plus 28 écoles : presque toutes les barres, 0,980.</p>'],
          scene: (S, c) => batons(S, { p: c.choix === 1 ? 0.2 : 0.3, anim: c.anim, couleur: j => c.choix != null && j <= 28 ? BLEU : null,
            texte: seuil(RB3, 28.5, 'X ≤ 28') + (c.choix != null ? etiquette(690, 110, c.choix === 1 ? '0,980' : '0,377', BLEU, 17) : '') }) }
      ],
      q: { p: 'Complète pour obtenir la probabilité de compter <b>moins de k</b> écoles (au plus k − 1) si p = 0,3.', r: {
        depart: ECOLES + '\nbeta_exact  <- pbinom(___, size=n, prob=___)\nbeta_exact',
        choix: [
          ['k - 1', ['k', 'pbinom(k, …) compte aussi la barre k = 29 : c\'est « au plus 29 » (0,462).'], ['n', 'pbinom(n, …) compte toutes les barres jusqu\'à 100 : R trouve 1.']],
          ['p1', ['p0', 'p0 = 0,2 : R trouve 0,980. L\'énoncé demande p = 0,3, c\'est p1.'], ['n', 'prob est une probabilité, entre 0 et 1 : avec 100, R renvoie NaN.']]
        ],
        indices: ['Moins de k, c\'est au plus k − 1 ; prob : la probabilité d\'un succès.', 'pbinom(k - 1, size=n, prob=p1).'],
        valeurs: ['beta_exact'],
        ex: 'beta_exact ≈ 0,377 : si p = 0,3, on compte moins de 29 écoles environ 38 fois sur 100. Le nom vient des tests (monde 4).' } },
      scene: (S, r) => {
        const v = r.R.beta_exact ?? (r.repondu ? 0.37677818 : null);
        return batons(S, { p: 0.3, anim: r.anim && r.R.beta_exact != null, couleur: j => j <= 28 ? BLEU : null,
          texte: seuil(RB3, 28.5, 'X ≤ k − 1') + nomB(0.3, 30) + etiquette(690, 110, `beta_exact = ${fini(v) ? virg(v, 4) : '?'}`, BLEU, 17) });
      } },

    { titre: 'Au moins k : lower.tail',
      cours: [
        { texte: '<p>L\'argument <code>lower.tail</code> (« la queue du bas ») choisit le côté : par défaut <code>TRUE</code>, les barres de 0 à q ; avec <code>FALSE</code>, celles <b>au-dessus</b> de q, strictement : P(X &gt; q).</p>'
            + '<p>Pour « au moins k », la barre k doit être comptée : on demande ce qui est au-dessus de <b>k − 1</b>.</p>',
          faire: 'Compare les deux réglages, avec q = k − 1 = 28 et p = 0,2.', action: { bascule: ['lower.tail=TRUE (par défaut)', 'lower.tail=FALSE'] },
          apres: ['<p>Les barres de 0 à 28 : 0,980.</p>', '<p>Les barres de 29 à 100 : 0,0200. Les deux font 1, et la barre 29 est bien du côté droit.</p>'],
          scene: (S, c) => batons(S, { p: 0.2, anim: c.anim, couleur: j => c.choix === 1 ? (j >= 29 ? ROUGE : null) : c.choix === 0 ? (j <= 28 ? BLEU : null) : null,
            texte: seuil(RB3, 28.5, '28 | 29') + (c.choix === 1 ? etiquette(690, 110, 'X ≥ 29 : 0,0200', ROUGE, 17) : c.choix === 0 ? etiquette(250, 110, 'X ≤ 28 : 0,980', BLEU, 17) : '') }) }
      ],
      q: { p: 'Complète pour obtenir la probabilité de compter <b>au moins k</b> écoles si p = 0,2.', r: {
        depart: ECOLES + '\nalpha_exact <- pbinom(___, size=n, prob=p0, ___)\nalpha_exact',
        choix: [
          ['k - 1', ['k', 'Au-dessus de k = 29, strictement : la barre 29 manque (0,0112).'], ['k - 2', 'Au-dessus de 27 : la barre 28 est en trop (0,0342).']],
          ['lower.tail=FALSE', ['lower.tail=TRUE', 'C\'est le réglage par défaut : les barres de 0 à 28 (0,980).'], ['lower.tail=k', 'lower.tail attend TRUE ou FALSE : 29 est lu comme TRUE, et R rend les barres de 0 à 28 (0,980).']]
        ],
        indices: ['lower.tail=FALSE compte les barres strictement au-dessus de la valeur donnée.', 'Pour garder la barre k : k − 1, puis lower.tail=FALSE.'],
        valeurs: ['alpha_exact'],
        ex: 'alpha_exact ≈ 0,0200 : si p = 0,2, compter 29 écoles ou plus arrive 2 fois sur 100. Le nom vient des tests (monde 4).' } },
      scene: (S, r) => {
        const v = r.R.alpha_exact ?? (r.repondu ? 0.02002021 : null);
        return batons(S, { p: 0.2, anim: r.anim && r.R.alpha_exact != null, couleur: j => j >= 29 ? ROUGE : null,
          texte: seuil(RB3, 28.5, 'X ≥ k', ROUGE) + nomB(0.2, 20) + etiquette(690, 110, `alpha_exact = ${fini(v) ? virg(v, 4) : '?'}`, ROUGE, 17) });
      } },

    { titre: 'Le complément',
      cours: [
        { texte: '<p>Les barres font 1 en tout. Si <code>beta_exact</code> compte les barres de 0 à k − 1, alors <b>1 − beta_exact</b> compte toutes les autres, de k à 100 : « au moins k », avec la même loi.</p>',
          faire: 'Compare les deux côtés, si p = 0,3.', action: { bascule: ['beta_exact : X ≤ 28', '1 - beta_exact : X ≥ 29'] },
          apres: ['<p>0,377 à gauche…</p>', '<p>… et 1 − 0,377 = 0,623 à droite.</p>'],
          scene: (S, c) => batons(S, { p: 0.3, anim: c.anim, couleur: j => c.choix === 1 ? (j >= 29 ? ROUGE : null) : c.choix === 0 ? (j <= 28 ? BLEU : null) : null,
            texte: seuil(RB3, 28.5, '28 | 29') + nomB(0.3, 30) }) }
      ],
      q: { p: 'Avec beta_exact déjà calculé, complète la dernière ligne : la probabilité de compter <b>au moins k</b> écoles si p = 0,3.', r: {
        depart: ECOLES + '\nalpha_exact <- pbinom(k - 1, size=n, prob=p0, lower.tail=FALSE)\nbeta_exact  <- pbinom(k - 1, size=n, prob=p1)\n___',
        choix: [['1 - beta_exact',
          ['beta_exact - 1', 'Le résultat est négatif (−0,623) : une probabilité est entre 0 et 1.'],
          ['1 - alpha_exact', 'alpha_exact se calcule avec p = 0,2 : 1 − alpha_exact (0,980) compte les barres de 0 à 28 si p = 0,2.']]],
        indices: ['Toutes les barres font 1 : au moins k, c\'est 1 moins « au plus k − 1 ».'],
        valeurs: ['1 - beta_exact'],
        ex: '1 - beta_exact ≈ 0,623 : si p = 0,3, la règle trouve au moins 29 écoles environ 62 fois sur 100. Au monde 4, ce nombre s\'appellera la puissance.' } },
      scene: (S, r) => batons(S, { p: 0.3, anim: r.anim && r.repondu, couleur: j => j >= 29 ? ROUGE : null,
        texte: seuil(RB3, 28.5, 'X ≥ k', ROUGE) + nomB(0.3, 30) + etiquette(690, 110, `1 - beta_exact = ${r.repondu ? '0,6232' : '?'}`, ROUGE, 17) }) },

    { titre: 'Sans les noms',
      cours: [
        { texte: '<p>On peut omettre <code>size=</code> et <code>prob=</code> : R les reconnaît à leur <b>place</b>, juste après q, dans cet ordre : d\'abord n, puis p. <code>lower.tail</code> se nomme toujours.</p>',
          faire: 'Compare les deux écritures.', action: { bascule: ['avec les noms', 'sans les noms'] },
          apres: ['<p><code>pbinom(k - 1, size=n, prob=p0, lower.tail=FALSE)</code> : 0,0200.</p>', '<p><code>pbinom(k - 1, n, p0, lower.tail=FALSE)</code> : le même 0,0200.</p>'],
          scene: (S, c) => batons(S, { p: 0.2, anim: c.anim, couleur: j => c.choix != null && j >= 29 ? ROUGE : null, texte: seuil(RB3, 28.5, 'X ≥ k', ROUGE) + (c.choix != null ? etiquette(690, 110, '0,0200', ROUGE, 17) : '') }) }
      ],
      q: { p: 'Complète l\'écriture courte de « au moins k écoles si p = 0,2 ».', r: {
        depart: ECOLES + '\na <- pbinom(k - 1, ___, lower.tail=FALSE)\na',
        choix: [['n, p0',
          ['p0, n', 'L\'ordre compte : d\'abord n (size), puis p (prob). Inversés, R renvoie NaN.'],
          ['n, p1', 'p1 = 0,3 : R trouve 0,623. L\'énoncé demande p = 0,2.']]],
        indices: ['Sans les noms, R lit size puis prob, dans cet ordre.'],
        valeurs: ['a'],
        ex: 'a ≈ 0,0200, comme alpha_exact. Sans les noms, l\'ordre (n, puis p) fait tout.' } },
      scene: (S, r) => batons(S, { p: 0.2, anim: r.anim && r.R.a != null, couleur: j => j >= 29 ? ROUGE : null,
        texte: seuil(RB3, 28.5, 'X ≥ k', ROUGE) + nomB(0.2, 20) + etiquette(690, 110, `a = ${fini(r.R.a ?? (r.repondu ? 0.02002021 : null)) ? virg(r.R.a ?? 0.02002021, 4) : '?'}`, ROUGE, 17) }) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais compter des succès avec la loi binomiale dans R : au plus, au moins, avec ou sans les noms des arguments.'
        + H.cle('X = nombre de succès sur n épreuves indépendantes de probabilité p : X suit B(n ; p), et R l\'écrit <code>size=n, prob=p</code>. '
          + 'Au plus k − 1 : <code>pbinom(k - 1, size=n, prob=p1)</code>. Au moins k (barre k comprise) : <code>pbinom(k - 1, size=n, prob=p0, lower.tail=FALSE)</code>, ou <code>1 - </code> l\'aire « au plus k − 1 ». '
          + 'Sans les noms : <code>pbinom(k - 1, n, p0, lower.tail=FALSE)</code>, n puis p. '
          + 'Pièges : <code>lower.tail=FALSE</code> donne P(X &gt; q), sans la barre q ; et <code>ceiling(n*s)</code> peut donner un k trop grand d\'une unité.'),
      scene: (S) => batons(S, { p: 0.2, couleur: j => j >= 29 ? ROUGE : null, texte: seuil(RB3, 28.5, 'X ≥ 29', ROUGE) + nomB(0.2, 20) }) }
  ]
});

/* =====================================================================
   Niveau 4 · Simuler — set.seed, rnorm, sample, rbinom, hist. Code : uniquement des lignes des notebooks.
   Source (non affichée) : session6 (set.seed(30), n <- 25, x <- rnorm(n), boucle hist(x, breaks = k, probability = TRUE, …) + curve(dnorm(x)) ;
   set.seed(30), x <- rnorm(100, mean = 0, sd = 1), x_normal <- rnorm(40)) ; APD_S6b (set.seed(31) rnorm(30, mean = 10.7, sd = 2) ;
   set.seed(33) x <- rnorm(50, mean = 10, sd = 2.4), n <- length(x), m_hat <- mean(x), sigma_hat <- sqrt(var(x))) ; session1 « Le Blackjack »
   (valeurs_cartes, jeu, creationSabot, sabot <- sample(creationSabot(jeu, 1)), table(jeu)) ; APD_S8 tests multiples (set.seed(321), m, n, p0,
   p_true, x <- rbinom(m, size = n, prob = p_true)).
   Vérifié (Rscript 4.6.1) : graine 33 : mean 10,406536 ; graine 31 : 10,709859, graine 42 : 10,837174 ; x[1:3] = −1,2885182 −0,3476894 −0,5216288,
   x_normal sans graine : 0,5116807 −1,1589164 0,6717548, graine 31 : 0,05557024 ; sabot[1:13] = 10 10 8 11 10 11 9 4 5 4 7 11 2 (6 paquets :
   312 cartes ; 52 : 2704) ; rbinom : 9 9 3 3 4 4 5 4 5 15 16 19 (size = m : 2 2 0 … ; p0 : … 7 5 4) ; set.seed(30) rnorm(25) mean −0,234051
   sd 1,012436, rnorm(10000) 0,01200888 / 0,9961634 ; dnorm(25) ≈ 0 ; qnorm(25) NaN.
   ===================================================================== */
const RH = APD.repere({ x: 60, y: 40, w: 780, h: 262, de: -4, a: 4, ymax: 0.5, grad: [-4, -3, -2, -1, 0, 1, 2, 3, 4], titre: 'x · tirages de rnorm' });
const BINS = graduations(-4, 3.5, 0.5);
const EXPR_BINS = BINS.map(b => `mean(x > ${b} & x <= ${b + 0.5}) / 0.5`);
/* set.seed(30) ; x <- rnorm(10000) : hauteurs des 16 tranches (pour DESSINER la mission ; les écrans les recalculent dans R) */
const DENS10000 = [0.0002, 0.0020, 0.0084, 0.0302, 0.0830, 0.1818, 0.3034, 0.3826, 0.3880, 0.2994, 0.1812, 0.0924, 0.0344, 0.0096, 0.0028, 0];
async function histo(S, dens, o = {}) {
  S.dessine(RH.svg);
  const rects = BINS.map((b, i) => {
    const d = dens[i]; if (!fini(d) || d <= 0) return '';
    const x0 = RH.X(b), x1 = RH.X(b + 0.5), y = RH.Y(d);
    return `<rect x="${(x0 + 1).toFixed(1)}" y="${y.toFixed(1)}" width="${(x1 - x0 - 2).toFixed(1)}" height="${(RH.base - y).toFixed(1)}" fill="#bae6fd" stroke="${C2}" stroke-width="1.5"/>`;
  }).join('');
  const g = S.dessine(`<g>${rects}</g>`);
  S.dessine(RH.courbe(fN, { couleur: ROUGE, ep: 3 }));
  if (o.texte) S.dessine(`<g>${o.texte}</g>`);
  if (o.anim && rects) await S.apparait(g, 600);
}
/* une rangée de tirages sur une ligne horizontale (même échelle que le repère R) */
const ligneTirages = (R, vals, y, coul, label) => `<path d="M${R.X(R.de)} ${y}H${R.X(R.a)}" stroke="#c9d1e0" stroke-width="2"/>`
  + vals.map(v => `<circle cx="${R.X(borne(R, v)).toFixed(1)}" cy="${y}" r="9" fill="${coul}" fill-opacity=".25" stroke="${coul}" stroke-width="2.5"/>`).join('')
  + etiquette(R.X(R.de) - 10, y + 6, label, coul, 17, 'end');
/* cartes à jouer : la valeur, ou « ? » tant que R n'a pas tourné */
const carte = (x, y, v, o = {}) => `<g transform="translate(${x} ${y})"><rect width="54" height="76" rx="8" fill="${o.fond || '#fff'}" stroke="${o.couleur || ENCRE}" stroke-width="2.2"/>`
  + D.txt(27, 48, fini(v) ? String(v) : '?', `font-size="24" font-weight="800" fill="${o.couleur || ENCRE}"`) + '</g>';
const rangee = (vals, y, o = {}) => vals.map((v, i) => carte((o.x ?? 60) + i * 62, y, v, o)).join('');
const JEU13 = [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 10, 10, 11];
const RL = APD.repere({ x: 60, y: 70, w: 780, h: 220, de: 0.5, a: 12.5, ymax: 22, grad: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], titre: 'ligne de production' });
/* repère des 30 mesures, à la hauteur de la loi N(10,7 ; s²) */
const repMesures = s => repereLoi(v => APD.loi.dnorm(v, 10.7, s), 4, 17.5, [4, 6, 8, 10, 10.7, 12, 14, 16], 'x · mesures');
function mesures(S, c, s, cle) {
  const R = repMesures(s), xs = lus(c.R, liste('x', 30)), m = c.R[cle];
  S.dessine(R.svg + R.courbe(v => APD.loi.dnorm(v, 10.7, s), { couleur: GRIS, ep: 2.5, pointille: true }) + points(R, xs, { pas: 0.25, dy: 13, r: 6 })
    + (fini(m) ? R.marque(m, { couleur: ROUGE, haut: 236, label: `mean(x) = ${virg(m, 2)}`, ep: 3, pointille: false }) : '')
    + etiquette(200, 74, `rnorm(30, mean = 10.7, sd = ${String(s).replace('.', ',')})`, C2, 16));
}

/* nuage de mesures sous la courbe N(m ; s²) */
function nuage(S, R, m, s, xs, moy, titre) {
  S.dessine(R.svg + R.courbe(v => APD.loi.dnorm(v, m, s), { couleur: GRIS, ep: 2.5, pointille: true }) + points(R, xs, { pas: (R.a - R.de) / 54, dy: 12, r: 6 })
    + (fini(moy) ? R.marque(moy, { couleur: ROUGE, haut: 236, label: `mean(x) = ${virg(moy, 2)}`, ep: 3, pointille: false }) : '')
    + etiquette(200, 74, titre, C2, 16));
}
const RM30 = repereLoi(v => APD.loi.dnorm(v, 10.7, 2), 4, 17.5, [4, 6, 8, 10, 10.7, 12, 14, 16], 'x · mesures');
const RM50 = repereLoi(v => APD.loi.dnorm(v, 10, 2.4), 2, 18, [2, 4, 6, 8, 10, 12, 14, 16, 18], 'x · mesures');
const SABOT = 'set.seed(30)\nvaleurs_cartes <- c(2:9, 10, 10, 10, 10, 11)\njeu <- rep(valeurs_cartes, 4)\ncreationSabot <- function(jeu, nb_jeux = 6) {\n  return(rep(jeu, nb_jeux))\n}';
const LIGNES = 'set.seed(321)\nm <- 12\nn <- 100\np0 <- 0.05\np_true <- c(rep(0.05, 9), 0.12, 0.15, 0.20)';
const HISTO = 'par(mfrow = c(1, 3))\nfor (k in c(5, 10, 20)) {\n    hist(x, breaks = k, ___,\n         main = paste("n =", n, "\\nNb intervalles =", k),\n         xlab = "x", xlim = c(-4, 4))\n    curve(dnorm(x), add = TRUE, lwd = 2)\n}\npar(mfrow = c(1, 1))';

const SCRIPT4 = [
  [-1, '# Ma fiche R : simuler'],
  [1, '# 50 mesures : moyenne 10, écart-type 2,4'], [1, 'x <- rnorm(50, mean = 10, sd = 2.4)'],
  [2, '# rejouer les mêmes tirages : remettre la graine'], [2, 'set.seed(30)'], [2, 'x_normal <- rnorm(40)'],
  [3, '# mélanger le paquet'], [3, 'sabot <- sample(creationSabot(jeu, 1))'],
  [4, '# 12 lignes de 100 pièces'], [4, 'x <- rbinom(m, size = n, prob = p_true)'],
  [5, '# l\'histogramme, à l\'échelle de la courbe'], [5, 'hist(x, breaks = k, probability = TRUE, …)']
];
const CARNET4 = [[1, 'mean(x)', '10,41'], [2, 'x_normal[1]', '−1,289'], [3, '5 premières cartes', '10 10 8 11 10'],
  [4, '12 lignes', '9 9 3 3 4 4 5 4 5 15 16 19'], [5, 'mean(x), 25 tirages', '−0,234']];

JEU.niveau('m2-n4', {
  panneauTitre: 'Ton script',
  large: true,
  description: 'Des tirages au hasard faits par R : points sur la courbe de densité, cartes mélangées, comptes binomiaux, puis un histogramme qui rejoint la courbe quand les tirages se multiplient',
  astuce: 'rnorm(n, mean, sd), rbinom(m, size, prob) : le premier argument est toujours le nombre de tirages. set.seed avant les tirages pour les rejouer. Le code choisi tourne dans R ; seul « Vérifier » compte.',
  panneau: ficheR(SCRIPT4, CARNET4, 'Les nombres', 'trouvés par R'),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Jusqu'ici, R calculait : <code>d…</code> une hauteur, <code>p…</code> une aire, <code>q…</code> une frontière. Reste la 4ᵉ lettre : <code>r…</code> (<i>random</i>) <b>tire des valeurs au hasard</b> selon la loi. On dit qu'on <b>simule</b>.</p>`
        + H.table(['En R', 'Ce que ça fait'], [['<code>rnorm</code>', 'des tirages d\'une loi normale'], ['<code>rbinom</code>', 'des tirages d\'une loi binomiale'],
          ['<code>sample</code>', 'les éléments d\'un vecteur dans un ordre au hasard : un mélange'], ['<code>set.seed</code>', 'fixe la graine du hasard, pour rejouer les mêmes tirages']])
        + `<p>À droite : 10 000 tirages de <code>rnorm</code>, rangés en histogramme. Ils dessinent presque exactement la courbe de N(0, 1), en rouge.</p>
        <p>Ta mission : simuler des mesures, un paquet de cartes mélangé, des lignes de production, et savoir rejouer exactement les mêmes tirages.</p>`,
      scene: (S, r) => histo(S, DENS10000, { anim: r.anim, texte: etiquette(700, 74, '10 000 tirages', C2, 17) + etiquette(700, 98, 'courbe N(0, 1)', ROUGE, 15) }) },

    { titre: 'Tirer : rnorm',
      cours: [
        { texte: '<p><code>rnorm(n)</code> tire <b>n</b> valeurs au hasard selon N(0, 1). À chaque exécution, d\'autres valeurs : c\'est le hasard.</p>',
          faire: 'Exécute plusieurs fois.',
          action: { r: 'n <- 25\nx <- rnorm(n)\nx', valeurs: liste('x', 25) },
          apres: '<p>Les valeurs changent à chaque fois, mais elles tombent surtout là où la courbe est haute, autour de 0 ; rarement au-delà de ±2.</p>',
          scene: (S, c) => S.dessine(RN.svg + RN.courbe(fN, { couleur: GRIS, ep: 2.5, pointille: true }) + points(RN, lus(c.R, liste('x', 25)), { pas: 0.25 })
            + etiquette(200, 74, 'x <- rnorm(n), n = 25', C2, 17)) },
        { texte: '<p>Pour une autre loi normale : <code>rnorm(n, mean = …, sd = …)</code>, avec la moyenne et l\'<b>écart-type</b> (pas la variance). Exemple : 30 mesures autour de 10,7, d\'écart-type 2.</p>',
          faire: 'Exécute plusieurs fois.',
          action: { r: 'x <- rnorm(30, mean = 10.7, sd = 2)\nmean(x)', valeurs: ['mean(x)', ...liste('x', 30)] },
          apres: '<p>Les mesures s\'étalent autour de 10,7 ; leur moyenne en est proche, sans lui être égale, et change à chaque exécution.</p>',
          scene: (S, c) => nuage(S, RM30, 10.7, 2, lus(c.R, liste('x', 30)), c.R['mean(x)'], 'rnorm(30, mean = 10.7, sd = 2)') }
      ],
      q: { p: 'Avec la graine 33, simule <b>50 mesures</b> d\'une loi normale de moyenne <b>10</b> et d\'écart-type <b>2,4</b>.', r: {
        depart: 'set.seed(33)\nx <- rnorm(___, mean = ___, sd = ___)\nn <- length(x)\nm_hat <- mean(x)',
        choix: [
          ['50', ['10', 'Le premier argument est le nombre de tirages : avec 10, x n\'a que 10 valeurs.'], ['2.4', 'R garde la partie entière : 2 tirages seulement.']],
          ['10', ['50', 'mean est la moyenne de la loi : avec 50, les mesures tournent autour de 50.'], ['0', 'Avec mean = 0, les mesures tournent autour de 0.']],
          ['2.4', ['5.76', '5,76 est la variance (2,4²) : sd attend l\'écart-type, 2,4. Les mesures seraient beaucoup trop étalées.'], ['10', '10 est la moyenne, pas l\'écart-type : les mesures seraient beaucoup trop étalées.']]
        ],
        indices: ['rnorm(nombre, mean = …, sd = …) : d\'abord combien de tirages, puis la moyenne, puis l\'écart-type.', '50, mean = 10, sd = 2.4.'],
        valeurs: ['n', 'm_hat', ...liste('x', 50)],
        ex: 'n vaut 50 et m_hat ≈ 10,41 : proche de 10, sans lui être égal. Avec la graine 33, ce sont toujours les mêmes 50 mesures.' } },
      scene: (S, r) => nuage(S, RM50, 10, 2.4, lus(r.R, liste('x', 50)), r.R.m_hat, 'rnorm(50, mean = 10, sd = 2.4)') },

    { titre: 'Rejouer : set.seed',
      cours: [
        { texte: '<p>Pour retrouver exactement les mêmes tirages (refaire un calcul, comparer avec quelqu\'un), on fixe la <b>graine</b> du générateur avant de tirer : <code>set.seed(nombre)</code>. Même graine, mêmes tirages.</p>',
          faire: 'Exécute plusieurs fois, puis change la graine.',
          action: { r: 'set.seed(___)\nx <- rnorm(30, mean = 10.7, sd = 2)\nmean(x)', choix: [['31', '42']], valeurs: ['mean(x)', ...liste('x', 30)] },
          apres: '<p>Graine 31 : mean(x) vaut 10,70986 à chaque exécution. Graine 42 : toujours 10,83717. (Les 30 mesures de la graine 31 reviendront au monde 5.)</p>',
          scene: (S, c) => nuage(S, RM30, 10.7, 2, lus(c.R, liste('x', 30)), c.R['mean(x)'], 'set.seed, puis rnorm(30, …)') },
        { texte: '<p>Après <code>set.seed</code>, chaque tirage fait avancer le générateur : un second <code>rnorm</code> ne redonne pas les mêmes valeurs.</p>',
          faire: 'Exécute.',
          action: { r: 'set.seed(30)\nx <- rnorm(100, mean = 0, sd = 1)\nx_normal <- rnorm(40)', valeurs: [...liste('x', 5), ...liste('x_normal', 5)] },
          apres: '<p>x commence par −1,289 ; −0,348 ; −0,522… et x_normal par 0,512 ; −1,159 ; 0,672… : x_normal continue la suite. Pour rejouer x, il faut remettre la graine.</p>',
          scene: (S, c) => S.dessine(RN.svg + ligneTirages(RN, lus(c.R, liste('x', 5)), 130, BLEU, 'x') + ligneTirages(RN, lus(c.R, liste('x_normal', 5)), 220, ORANGE, 'x_n')
            + etiquette(450, 70, 'les 5 premiers tirages de chacun', ENCRE, 17)) }
      ],
      q: { p: 'Complète la ligne 3 pour que les 40 tirages de <code>x_normal</code> soient <b>exactement</b> les 40 premiers de x.', r: {
        depart: 'set.seed(30)\nx <- rnorm(100, mean = 0, sd = 1)\n___\nx_normal <- rnorm(40)',
        choix: [['set.seed(30)', ['# rien', 'Sans nouvelle graine, x_normal continue la suite : d\'autres valeurs (0,512 au lieu de −1,289 pour le premier).'], ['set.seed(31)', 'Une autre graine donne une autre suite : le premier tirage vaut 0,056.']]],
        indices: ['Pour rejouer les mêmes tirages, il faut repartir du même point.', 'Remets la même graine juste avant x_normal : set.seed(30).'],
        valeurs: [...liste('x', 5), ...liste('x_normal', 5)],
        ex: 'x_normal commence par −1,289 ; −0,348 ; −0,522, comme x : même graine, mêmes tirages. Au début d\'une simulation, écris set.seed(…).' } },
      scene: (S, r) => {
        const xs = lus(r.R, liste('x', 5)), ys = lus(r.R, liste('x_normal', 5));
        const liens = xs.length && ys.length === xs.length ? xs.map((v, i) => Math.abs(v - ys[i]) < 1e-9 ? `<path d="M${RN.X(borne(RN, v)).toFixed(1)} 139V211" stroke="${VERT}" stroke-width="2.5" stroke-dasharray="5 4"/>` : '').join('') : '';
        S.dessine(RN.svg + liens + ligneTirages(RN, xs, 130, BLEU, 'x') + ligneTirages(RN, ys, 220, ORANGE, 'x_n') + etiquette(450, 70, 'x puis x_normal : mêmes tirages ?', ENCRE, 17));
      } },

    { titre: 'Mélanger : sample',
      cours: [
        { texte: '<p>Un paquet de 52 cartes, par valeurs : 2 à 9, puis 10 pour le 10, le valet, la dame et le roi, et 11 pour l\'as ; le tout en 4 familles. La fonction <code>creationSabot</code> empile <code>nb_jeux</code> paquets (6 par défaut) ; <code>sample(x)</code> renvoie les éléments de x dans un <b>ordre au hasard</b> : il mélange.</p>',
          faire: 'Exécute.',
          action: { r: SABOT + '\nsabot <- sample(creationSabot(jeu, 1))\nsabot\ntable(jeu)', valeurs: liste('sabot', 13) },
          apres: '<p>Le sabot mélangé commence par 10, 10, 8, 11, 10… ; table(jeu) montre quatre cartes de chaque valeur et seize 10 : mélanger change l\'ordre, pas le paquet.</p>',
          scene: (S, c) => S.dessine(etiquette(60, 60, 'jeu[1:13]', GRIS, 16, 'start') + rangee(JEU13, 72, { couleur: PALE })
            + etiquette(60, 196, 'sabot[1:13]', C2, 16, 'start') + rangee(liste('sabot', 13).map(k => c.R[k]), 208, { couleur: C2, fond: '#e0f2fe' })) }
      ],
      q: { p: 'Mélange <b>un seul</b> paquet de 52 cartes avec la graine 30.', r: {
        depart: SABOT + '\nsabot <- ___(creationSabot(jeu, ___))\nsabot',
        choix: [
          ['sample', ['rnorm', 'rnorm tire des nombres d\'une loi normale (52, un par carte : −1,29 ; −0,35…), pas des cartes.'], ['set.seed', 'set.seed fixe la graine et ne renvoie rien (NULL) : sabot est vide.']],
          ['1', ['6', 'Sans préciser, creationSabot empile 6 paquets : 312 cartes. L\'énoncé en demande un seul.'], ['52', 'nb_jeux est le nombre de paquets, pas de cartes : 52 paquets, 2704 cartes.']]
        ],
        indices: ['Une fonction qui mélange les éléments d\'un vecteur.', 'sample(creationSabot(jeu, 1)) : un paquet, dans un ordre au hasard.'],
        valeurs: [...liste('sabot', 5), 'length(sabot)'],
        ex: 'sabot commence par 10, 10, 8, 11, 10 et compte 52 cartes. Tu tireras des cartes de ce sabot au monde 3.' } },
      scene: (S, r) => S.dessine(etiquette(450, 90, `sabot[1:5]${fini(r.R['length(sabot)']) ? ` · ${r.R['length(sabot)']} cartes` : ''}`, C2, 17) + rangee(liste('sabot', 5).map(k => r.R[k]), 120, { x: 295, couleur: C2, fond: '#e0f2fe' })) },

    { titre: 'Compter au hasard : rbinom',
      cours: [
        { texte: '<p><code>rbinom(m, size = n, prob = p)</code> fait m tirages de la loi binomiale B(n ; p) : m fois, on compte les succès sur n épreuves. Exemple : 12 lignes de production fabriquent chacune 100 pièces ; on simule le nombre de pièces défectueuses de chaque ligne. <code>prob</code> peut être un vecteur : une probabilité par ligne. Ici, 9 lignes à 5 % de défauts et 3 moins bonnes (12 %, 15 %, 20 %).</p>',
          faire: 'Exécute.',
          action: { r: LIGNES + '\nx <- rbinom(m, size = n, prob = p_true)\nx', valeurs: liste('x', 12) },
          apres: '<p>9, 9, 3, 3, 4, 4, 5, 4, 5 pièces défectueuses pour les 9 bonnes lignes ; 15, 16 et 19 pour les trois moins bonnes.</p>',
          scene: (S, c) => {
            const vals = liste('x', 12).map((k, i) => [i + 1, c.R[k]]).filter(([, v]) => fini(v));
            return S.dessine(RL.svg + RL.barres(vals, { couleur: k => k >= 10 ? ROUGE : C2, largeur: 40 })
              + vals.map(([k, v]) => etiquette(RL.X(k), RL.Y(v) - 8, String(v), k >= 10 ? ROUGE : C2, 15)).join('')
              + etiquette(450, 50, 'prob = p_true : 5 % pour 9 lignes, puis 12 %, 15 %, 20 %', ENCRE, 16));
          } }
      ],
      q: { p: 'Complète la simulation des 12 lignes (m) de 100 pièces (n), avec leurs probabilités <code>p_true</code>.', r: {
        depart: LIGNES + '\nx <- rbinom(___, size = ___, prob = ___)\nx',
        choix: [
          ['m', ['n', '100 tirages : x aurait 100 valeurs. Le premier argument est le nombre de lignes, m = 12.'], ['p0', 'R garde la partie entière de 0,05 : 0 tirage, x est vide.']],
          ['n', ['m', 'size est le nombre de pièces par ligne, 100 : avec 12, R compte sur 12 pièces (2, 2, 0…).'], ['p0', 'size est un nombre d\'épreuves, pas une probabilité : R renvoie NA.']],
          ['p_true', ['p0', 'p0 = 0,05 pour toutes les lignes : les trois moins bonnes donneraient 7, 5, 4.'], ['n', 'prob est une probabilité, entre 0 et 1 : avec 100, R renvoie NA.']]
        ],
        indices: ['rbinom(m, size = n, prob = p) : m tirages, chacun compte les succès sur n épreuves.', 'm lignes, size = n pièces, prob = p_true.'],
        valeurs: liste('x', 12),
        ex: 'x = 9, 9, 3, 3, 4, 4, 5, 4, 5, 15, 16, 19 : les trois dernières lignes sortent du lot. Au monde 10, tu chercheras lesquelles par des tests.' } },
      scene: (S, r) => {
        const vals = liste('x', 12).map((k, i) => [i + 1, r.R[k]]).filter(([, v]) => fini(v));
        return S.dessine(RL.svg + RL.barres(vals, { couleur: k => k >= 10 ? ROUGE : C2, largeur: 40 })
          + vals.map(([k, v]) => etiquette(RL.X(k), RL.Y(v) - 8, String(v), k >= 10 ? ROUGE : C2, 15)).join('') + (vals.length ? '' : etiquette(450, 160, 'x = ?', C2, 18)));
      } },

    { titre: 'Beaucoup de tirages',
      cours: [
        { texte: '<p>Plus on tire, plus l\'histogramme des tirages ressemble à la courbe de densité : la simulation retrouve la loi. Pour être à l\'échelle de la courbe, chaque barre a pour hauteur la proportion des tirages dans sa tranche divisée par la largeur de la tranche (<code>probability = TRUE</code> dans <code>hist</code>).</p>',
          faire: 'Exécute, puis augmente le nombre de tirages.',
          action: { r: 'set.seed(30)\nn <- ___\nx <- rnorm(n)\nmean(x)\nsqrt(var(x))', choix: [['25', '100', '1000', '10000']], valeurs: ['length(x)', 'mean(x)', 'sqrt(var(x))', ...EXPR_BINS] },
          apres: '<p>25 tirages : moyenne −0,234, écart-type 1,012, un histogramme en dents de scie. 10 000 tirages : 0,012 et 0,996, presque 0 et 1, et l\'histogramme épouse la courbe.</p>',
          scene: (S, c) => {
            const n = c.R['length(x)'];
            return histo(S, EXPR_BINS.map(k => c.R[k]), { anim: c.anim, texte: fini(n) ? etiquette(700, 74, `${n} tirages`, C2, 17)
              + etiquette(700, 98, `moyenne ${virg(c.R['mean(x)'], 3)}, écart-type ${virg(c.R['sqrt(var(x))'], 3)}`, C2, 14) : '' });
          } }
      ],
      q: { p: 'Complète : 25 tirages de N(0, 1), puis trois histogrammes (5, 10 et 20 tranches) à l\'échelle de la courbe, avec la courbe par-dessus.', r: {
        depart: 'set.seed(30)\nn <- 25\nx <- ___(n)\n' + HISTO,
        choix: [
          ['rnorm', ['dnorm', 'dnorm donne une hauteur de la courbe, pas des tirages : x n\'est qu\'un nombre, presque 0.'], ['qnorm', 'qnorm attend une aire entre 0 et 1 : avec 25, R renvoie NaN et hist s\'arrête.']],
          ['probability = TRUE', ['freq = TRUE', 'freq = TRUE compte les tirages par tranche : des barres de plusieurs unités de haut, la courbe (sommet 0,4) est écrasée.'], ['probability = FALSE', 'Sans probability = TRUE, hist compte les tirages : la courbe n\'est plus à l\'échelle.']]
        ],
        indices: ['La lettre r tire au hasard ; d, p et q calculent.', 'probability = TRUE met les barres à l\'échelle de la courbe.'],
        valeurs: ['length(x)', 'mean(x)', ...EXPR_BINS],
        ex: 'Avec 25 tirages seulement, les histogrammes restent irréguliers, et plus encore avec 20 tranches. La simulation reviendra souvent : au monde 4, tu rejoueras 10 000 enquêtes.' } },
      scene: (S, r) => {
        const n = r.R['length(x)'];
        return histo(S, EXPR_BINS.map(k => r.R[k]), { anim: r.anim, texte: fini(n) ? etiquette(700, 74, `${n} tirage${n > 1 ? 's' : ''}`, C2, 17) : etiquette(700, 74, 'x <- ___(n)', C2, 17) });
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais faire tirer le hasard à R, et le rejouer à l\'identique.'
        + H.cle('La lettre <code>r</code> tire au hasard ; le premier argument est le nombre de tirages. '
          + '<code>rnorm(50, mean = 10, sd = 2.4)</code> : sd est l\'écart-type, pas la variance. <code>rbinom(m, size = n, prob = p_true)</code> : m tirages, chacun compte les succès sur n épreuves. '
          + '<code>sample(creationSabot(jeu, 1))</code> mélange un paquet. '
          + '<code>set.seed(30)</code> avant les tirages : même graine, mêmes tirages ; chaque tirage fait avancer le générateur, il faut remettre la graine pour rejouer. '
          + 'Plus on tire, plus l\'histogramme (<code>probability = TRUE</code>) ressemble à la densité.'),
      scene: (S) => histo(S, DENS10000, { texte: etiquette(700, 74, '10 000 tirages', C2, 17) }) }
  ]
});

})();
