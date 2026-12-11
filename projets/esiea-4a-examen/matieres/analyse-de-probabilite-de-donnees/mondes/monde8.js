/* Monde 8 · Tests d'adéquation — les données suivent-elles la loi qu'on suppose ? Khi-deux, Kolmogorov–Smirnov, Shapiro–Wilk.
   Version 2 de la matière (Dayan, 2026-12-07) : le jeu se suffit à lui-même (aucun renvoi aux supports) et tout passe par R.
   Modèle suivi : m5-n2 (mondes/monde5.js) : écrans du cours où le code tourne, questions à menus, panneau « Ton script ».

   Source (lecture seule) : session6.ipynb (= session3.ipynb, même contenu) « Tests d'adéquation », parties 2 à 6 ;
   APD_S7_ExercicesTestAdeGaus_R, exercice 1 (shapiro.test sur 35 mesures). Faits repris de ancien/mondes/monde4.js, revérifiés.
   Code du jeu : uniquement les lignes des notebooks (Dayan, 2026-12-08), contrôlé par _r-verif.js --source.
   Niveaux : m8-n1 (parties 2, 3 : dé, chisq.test(x = ni, p = pi), E et effectifs_theoriques, qchisq, conditions, histogramme, k − 1 − c sans code) ;
   m8-n2 (partie 4 : ks.test(x, "pnorm", mean = 0, sd = 1), plot(ecdf(x)), D = sup |F̂ − F0| sans code) ;
   m8-n3 (parties 5, 6 et S7 exo 1 : shapiro.test(x_normal / x_exp / exo1), H0 normalité, n > 30, synthèse des trois tests).

   Nombres vérifiés avec Rscript 4.6.1 (scripts du scratchpad et sorties de _r-verif.js --detail) :
   dé : ni = 18 15 17 20 14 16, n = 100, n·pi = 16,67 ; contributions 0,107 ; 0,167 ; 0,007 ; 0,667 ; 0,427 ; 0,027 ; X² = 1,4 ;
   qchisq(0,95 ; 5) = 11,0705 (α = 10 % : 9,236 ; 1 % : 15,09) ; p = 0,9243133 ; chisq.test : X-squared = 1.4, df = 5, p-value = 0.9243 ;
   60 lancers : 10 par face ; 30 lancers : 5 par face ; qchisq(0,95 ; 8 − 1 − 2) = 11,07 ;
   hist(rnorm(25) avec set.seed(30), breaks = 5 / 10 / 20) : 4 / 8 / 20 classes ; Sturges log2(25) + 1 = 5,64.
   KS : set.seed(30), x <- rnorm(100) : D = 0.090577, p = 0.3848 ; max(abs(ecdf(x)(x) - pnorm(x))) = 0,09057705 ; Fn(0) = 0,54 ;
   Fn(-1) = 0,18 ; Fn(1) = 0,85 ; Fn(0,5) = 0,72 contre pnorm(0,5) = 0,6915 ; écart maximal en x(41) = −0,469 (F̂ = 0,41, F0 = 0,319) ;
   sd = 2 : D = 0,16994, p = 0,006203 ; "dnorm" au lieu de "pnorm" : D = 0,98636.
   Shapiro : set.seed(30) ; rnorm(40) : W = 0.98887, p = 0.958 ; set.seed(30) ; rexp(40) : W = 0.89165, p = 0.001102 ;
   S7 exo 1 (35 mesures) : W = 0.95314, p = 0.1414.

   Remarques sur la source : breaks = 5 et 10 dessinent 4 et 8 classes (R arrondit les bornes), signalé à l'écran.
   Progression (PROGRESSION-R.md) : vecteurs, résumés, calcul, si, lois, p-valeur, seuil, test, t.test ($p.value) : acquis (déjà écrits).
   adéquation nouvelle en m8-n1 (menus au mot près) ; Kolmogorov nouveau en m8-n2 ; Shapiro nouveau en m8-n3 (sa syntaxe,
   shapiro.test(x), est en rappel depuis m6-n5 : un menu pour l'expression entière) ; ordre des tests en rappel. */
(() => {
const { D, H } = JEU;
const VIOLET = '#6d28d9', VERT = '#157347', ROUGE = '#b42318', BLEU = '#2554c7', GRIS = '#55607a', ENCRE = '#1b2440';
const virg = (v, d = 3) => String(Math.round(v * 10 ** d) / 10 ** d).replace('.', ',');

/* ====================================================================================================
   Niveau 1 · Le khi-deux d'adéquation (le dé)
   ==================================================================================================== */
const NI = [18, 15, 17, 20, 14, 16];
const V1 = { theo: 100 / 6, contrib: [0.1066667, 0.1666667, 0.006666667, 0.6666667, 0.4266667, 0.02666667], X2: 1.4, crit: 11.0705, p: 0.9243133 };
const PRELUDE1 = 'ni <- c(18, 15, 17, 20, 14, 16)\npi <- rep(1/6, 6)';

/* --- scène : les six faces, effectifs observés (barres), théoriques (pointillés), contributions --- */
async function de(S, o = {}) {
  const obs = o.obs || NI, ymax = o.ymax || 25, base = 320, H0 = 230, x0 = 130, pas = 115, lw = 66;
  const Y = v => base - v / ymax * H0;
  let h = `<path d="M${x0 - 60} ${base}H${x0 + 5 * pas + 60}" stroke="${GRIS}" stroke-width="2"/>`;
  const barres = obs.map((v, i) => {
    const x = x0 + i * pas, foc = o.focus === i;
    return `<g data-k="f${i + 1}"><rect class="b" x="${x - lw / 2}" y="${Y(v)}" width="${lw}" height="${base - Y(v)}" rx="5" fill="${foc ? '#c4b5fd' : '#ddd6fe'}" stroke="${VIOLET}" stroke-width="${foc ? 4 : 2}"/>`
      + D.txt(x, Y(v) - 10, virg(v, 2), `font-size="17" font-weight="800" fill="${VIOLET}"`)
      + D.txt(x, base + 26, `face ${i + 1}`, `font-size="15" font-weight="700" fill="${ENCRE}"`) + '</g>';
  }).join('');
  if (o.theo != null) {
    const y = Y(o.theo);
    h += `<path d="M${x0 - 55} ${y}H${x0 + 5 * pas + 55}" stroke="${VERT}" stroke-width="3" stroke-dasharray="9 6"/>`
      + D.txt(x0 + 5 * pas + 58, y + 5, `n·pᵢ = ${virg(o.theo, 2)}`, `font-size="15" font-weight="800" fill="${VERT}" text-anchor="start"`);
  }
  if (o.contrib) {
    o.contrib.forEach((c, i) => { if (c == null) return; const x = x0 + i * pas;
      h += `<rect x="${x - 38}" y="34" width="76" height="28" rx="8" fill="#f5f3ff" stroke="${VIOLET}" stroke-width="1.5"/>` + D.txt(x, 54, virg(c, 3), `font-size="15" font-weight="800" fill="${VIOLET}"`); });
    h += D.txt(x0 - 70, 54, '(nᵢ − n·pᵢ)² / n·pᵢ', `font-size="13" font-weight="700" fill="${VIOLET}" text-anchor="end"`);
    if (o.somme != null) h += D.txt(450, 92, `E = somme = ${virg(o.somme, 3)}`, `font-size="18" font-weight="800" fill="${ENCRE}"`);
  }
  if (o.focus != null && o.theo != null) {
    const x = x0 + o.focus * pas + lw / 2 + 12, y1 = Y(obs[o.focus]), y2 = Y(o.theo);
    if (Math.abs(y1 - y2) > 6) h += D.fleche(x, y2, x, y1, { couleur: ROUGE, ep: 3 });
  }
  if (o.titre) h += D.txt(450, 26, o.titre, `font-size="16" font-weight="800" fill="${ENCRE}"`);
  const g = S.dessine(`<g>${h}<g class="bs">${barres}</g></g>`);
  if (o.anim) {
    const rs = [...g.querySelectorAll('.bs > g')];
    rs.forEach(e => e.setAttribute('opacity', 0));
    for (const e of rs) { await S.pause(140); e.setAttribute('opacity', 1); }
  }
}

/* --- scène : la loi du khi-deux sous H0, la statistique, la zone de rejet, la p-valeur --- */
function repKhi(ddl, a) {
  return APD.repere({ x: 60, y: 40, w: 780, h: 250, de: 0, a, ymax: ddl <= 2 ? 0.52 : 0.17, grad: Array.from({ length: Math.floor(a / 2) + 1 }, (_, i) => i * 2), titre: `valeurs de E si H₀ est vraie (khi-deux à ${ddl} ddl)` });
}
async function khi2(S, o = {}) {
  const ddl = o.ddl || 5, a = o.a || 16, R = repKhi(ddl, a), f = v => APD.loi.dchisq(v, ddl);
  let h = R.svg;
  if (o.crit != null) {
    h += R.aire(f, o.crit, a, { couleur: ROUGE, opacite: 0.45 }) + R.marque(o.crit, { label: `valeur critique ${virg(o.crit, 2)}`, couleur: ROUGE, haut: 180 })
      + D.txt(R.X(Math.min(o.crit + 2.3, a - 0.8)), R.base - 34, `${virg((o.alpha ?? 0.05) * 100, 1)} %`, `font-size="15" font-weight="800" fill="${ROUGE}"`)
      + D.txt(R.X(Math.min(o.crit + 2.3, a - 0.8)), R.base - 90, 'rejet', `font-size="15" font-weight="800" fill="${ROUGE}"`);
  }
  if (o.p != null && o.x2 != null) {
    h += R.aire(f, o.x2, a, { couleur: '#7c3aed', opacite: 0.4 })
      + D.txt(R.X(Math.min(o.x2, a - 4)) + 30, R.Y(f(Math.max(o.x2, 0.3)) * 0.5) - 30, `p = ${virg(o.p, 4)}`, 'font-size="17" font-weight="800" fill="#7c3aed" text-anchor="start"');
  }
  h += R.courbe(f, { couleur: VIOLET, ep: 3.5 });
  S.dessine(`<g>${h}</g>`);
  if (o.x2 != null) {
    const xt = R.X(Math.min(o.x2, a - 0.1));
    const tg = S.dessine(`<g><path d="M${xt} ${R.base}V${R.base - 225}" stroke="${ENCRE}" stroke-width="3.5"/><path d="M${xt} ${R.base - 4}l-9 -16h18z" fill="${ENCRE}"/>`
      + D.txt(xt + 10, R.base - 232, `E = ${virg(o.x2, 3)}`, `font-size="17" font-weight="800" fill="${ENCRE}" text-anchor="start"`) + '</g>');
    if (o.anim) await S.tween(800, k => tg.setAttribute('transform', `translate(${(R.X(0) - xt) * (1 - k)} 0)`));
  }
}

/* --- scène : console R dessinée, une ligne surlignée --- */
function console1(S, lignes, ligne, taille = 15) {
  S.dessine(APD.console({ x: 40, y: 20, w: 820, lignes, titre: 'Console R', taille }));
  if (ligne != null) S.dessine(`<rect x="52" y="${20 + 50 + ligne * 21 - 16}" width="796" height="22" rx="6" fill="#facc15" opacity=".35"/>`);
}
const SORTIE_CHISQ = ['> chisq.test(x = ni, p = pi)', '', '        Chi-squared test for given probabilities', '', 'data:  ni', 'X-squared = 1.4, df = 5, p-value = 0.9243'];

/* --- scène : histogramme de 25 valeurs N(0, 1), selon le nombre de classes (effectifs de R) --- */
const HIST = { 4: [0.24, 0.4, 0.24, 0.12], 8: [0.24, 0.24, 0.48, 0.32, 0.24, 0.24, 0.16, 0.08],
  20: [0.4, 0, 0.4, 0.2, 0.2, 0.2, 0.6, 0.4, 0.2, 0.6, 0.2, 0.4, 0, 0.4, 0.2, 0, 0.2, 0.2, 0, 0.2] };
const RH = APD.repere({ x: 70, y: 40, w: 760, h: 250, de: -4, a: 4, ymax: 0.62, grad: [-4, -3, -2, -1, 0, 1, 2, 3, 4], titre: 'x (25 valeurs)' });
function histo(S, k) {
  const d = HIST[k] || HIST[4], pas = 4 / d.length;
  let h = RH.svg + d.map((v, i) => { const u = -2 + i * pas; return `<rect x="${RH.X(u)}" y="${RH.Y(v)}" width="${RH.X(u + pas) - RH.X(u)}" height="${RH.base - RH.Y(v)}" fill="#ddd6fe" stroke="${VIOLET}" stroke-width="1.5"/>`; }).join('');
  h += RH.courbe(v => APD.loi.dnorm(v), { couleur: ENCRE, ep: 3 }) + D.txt(450, 26, `${d.length} classes`, `font-size="18" font-weight="800" fill="${VIOLET}"`);
  S.dessine(`<g>${h}</g>`);
}

/* --- panneau « Ton script » (lignes de session6, partie 3) --- */
const SCRIPT1 = [
  [-1, '# Exemple : adéquation à une loi uniforme discrète'], [-1, 'ni <- c(18, 15, 17, 20, 14, 16)'], [-1, 'pi <- rep(1/6, 6)'],
  [1, '# Calcul explicite de la statistique'], [1, 'n <- sum(ni)'], [1, 'effectifs_theoriques <- n * pi'],
  [2, 'E <- sum((ni - effectifs_theoriques)^2 / effectifs_theoriques)'], [2, 'E'],
  [3, 'qchisq(0.95, df = length(ni) - 1)'],
  [4, '# Le test en une ligne'], [4, 'chisq.test(x = ni, p = pi)']
];
const fait = (r, k) => r.i > k || (r.i === k && r.repondu);
function script(S, r) {
  const lignes = S.filter(([k]) => fait(r, k)).map(([, l]) => l);
  const neuves = S.filter(([k]) => r.i === k && r.repondu).length;
  return H.code(lignes, neuves ? lignes.length - 1 : -1);
}
function panneau1(r) {
  const nb = [H.champ('ni', '18 · 15 · 17 · 20 · 14 · 16')];
  if (fait(r, 1)) nb.push(H.champ('n, effectifs_theoriques', `100 ; ${virg(V1.theo, 2)} par face`, r.i === 1 ? 'new' : ''));
  if (fait(r, 2)) nb.push(H.champ('E', virg(V1.X2, 1), r.i === 2 ? 'new' : ''));
  if (fait(r, 3)) nb.push(H.champ('valeur critique', virg(V1.crit, 2), r.i === 3 ? 'new' : ''));
  if (fait(r, 4)) nb.push(H.champ('chisq.test', 'X-squared = 1.4, p-value = 0.9243', r.i === 4 ? 'new' : ''));
  return script(SCRIPT1, r) + H.env('data', 'Le test', 'H₀ : pᵢ = 1/6 pour chaque face · H₁ : le dé ne suit pas ce modèle · α = 5 %', nb.join(''));
}
const DEBUT1 = 'n <- sum(ni)\neffectifs_theoriques <- n * pi';
const DEBUT2 = DEBUT1 + '\nE <- sum((ni - effectifs_theoriques)^2 / effectifs_theoriques)\nE';
const R_HIST = 'set.seed(30)\nn <- 25\nx <- rnorm(n)\n\npar(mfrow = c(1, 3))\nfor (k in c(5, 10, 20)) {\n    hist(x, breaks = k, probability = TRUE,\n'
  + '         main = paste("n =", n, "\\nNb intervalles =", k),\n         xlab = "x", xlim = c(-4, 4))\n    curve(dnorm(x), add = TRUE, lwd = 2)\n}\npar(mfrow = c(1, 1))';

JEU.niveau('m8-n1', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE1 },
  description: 'Les six faces d\'un dé : effectifs observés en barres, effectifs théoriques en pointillés, puis la loi du khi-deux sous H0 avec la zone de rejet et la p-valeur',
  astuce: 'Barres violettes : ce qu\'on a observé ; pointillés verts : ce que H₀ annonce. Choisis le code dans les menus : il tourne pour de vrai dans R. À droite, ton script se construit.',
  panneau: panneau1,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `On a lancé un dé <b>100 fois</b>. Les effectifs de chaque face sont rangés dans R, dans le vecteur <code>ni</code> (les barres).
        <p>Question : ce dé est-il <b>équilibré</b> ? Autrement dit, les données suivent-elles la loi qu'on suppose, chaque face avec la probabilité 1/6 ? C'est un <b>test d'adéquation</b> (en anglais <i>goodness of fit</i>).</p>
        ${APD.f('H<sub>0</sub> : P(face i) = p<sub>i</sub> = 1/6 pour chaque face &nbsp; contre &nbsp; H<sub>1</sub> : le dé ne suit pas ce modèle')}
        <p>Le vecteur <code>pi</code> contient les six probabilités p<sub>i</sub> de H₀ : <code>pi &lt;- rep(1/6, 6)</code> (attention, ce nom remplace la constante π de R). Risque α = 5 %.</p>
        <p>Ta mission : écrire dans R le <b>test du khi-deux d'adéquation</b>, d'abord à la main (effectifs théoriques, statistique, valeur critique), puis avec <code>chisq.test</code>.</p>`,
      scene: (S, r) => de(S, { anim: r.anim, titre: '100 lancers : effectifs observés nᵢ' }) },

    { titre: 'Les effectifs théoriques',
      cours: [
        { texte: '<p>Les observations sont réparties en <b>k classes</b> (ici les 6 faces). On compare deux effectifs par classe :</p>'
            + H.table(['Notation', 'Sens', 'En R'], [['nᵢ', 'effectif <b>observé</b> dans la classe i', '<code>ni</code>'], ['n·pᵢ', 'effectif <b>théorique</b> : ce que H₀ annonce en moyenne', '<code>n * pi</code>']])
            + '<p>n est le nombre total d\'observations. Si H₀ est vraie, la classe i reçoit en moyenne n·pᵢ observations.</p>',
          faire: 'Exécute.', action: { r: 'n <- sum(ni)\neffectifs_theoriques <- n * pi\neffectifs_theoriques', valeurs: ['n', 'effectifs_theoriques[1]'] },
          apres: '<p>n = 100 lancers : H₀ annonce 100 × 1/6 = 16,67 lancers par face. Un effectif théorique peut ne pas être entier : c\'est une moyenne attendue.</p>',
          scene: (S, c) => de(S, { theo: c.fait ? (c.R['effectifs_theoriques[1]'] ?? V1.theo) : null, titre: 'Ce que H₀ annonce : n·pᵢ par face' }) }
      ],
      q: { p: 'Complète le nombre total de lancers <code>n</code>, puis les effectifs théoriques.', r: {
        depart: 'n <- ___\neffectifs_theoriques <- ___ * pi\neffectifs_theoriques',
        choix: [
          ['sum(ni)', ['length(ni)', 'length(ni) compte les classes (6 faces), pas les lancers : R trouve 6, et des effectifs théoriques de 1.'], ['mean(ni)', 'mean(ni) est l\'effectif moyen par face (16,67), pas le nombre total de lancers.']],
          ['n', ['ni', 'ni * pi multiplie chaque effectif OBSERVÉ par 1/6 (R trouve 3 ; 2,5 ; …). L\'effectif théorique ne dépend pas de ce qu\'on a observé : c\'est n × pᵢ.'], ['1 / n', 'Il faut multiplier n par pᵢ : R trouve 0,00167.']]
        ],
        indices: ['n : le nombre total de lancers, c\'est la somme des effectifs observés.', 'Si H₀ est vraie, la face i sort en moyenne n × pᵢ fois.'],
        valeurs: ['n', 'effectifs_theoriques[1]'],
        ex: 'n = 100 et effectifs_theoriques vaut 16,67 pour chaque face (les pointillés verts). Reste à mesurer la distance entre les barres et les pointillés.' } },
      scene: (S, r) => de(S, { theo: r.R['effectifs_theoriques[1]'] ?? (r.repondu ? V1.theo : null) }) },

    { titre: 'La statistique du khi-deux',
      cours: [
        { texte: '<p>On mesure la <b>distance</b> entre les effectifs observés et théoriques. Pour chaque classe : l\'écart au carré, divisé par l\'effectif théorique. Puis on additionne les k morceaux. La statistique s\'appelle E :</p>'
            + APD.f(`E = Σ ${APD.frac('(n<sub>i</sub> − n·p<sub>i</sub>)²', 'n·p<sub>i</sub>')}`)
            + '<p>Au carré : un écart négatif compte autant qu\'un positif. Divisé par n·pᵢ : un écart de 3 compte plus quand on attend 5 que quand on attend 1000. R calcule case par case sur les vecteurs.</p>',
          faire: 'Exécute : R calcule les six morceaux.', action: { r: 'n <- sum(ni)\neffectifs_theoriques <- n * pi\n(ni - effectifs_theoriques)^2 / effectifs_theoriques', lignes: 3 },
          apres: '<p>Six morceaux : 0,107 ; 0,167 ; 0,007 ; 0,667 ; 0,427 ; 0,027. La face 4 (20 observés pour 16,67 attendus) pèse le plus.</p>',
          scene: (S, c) => de(S, { theo: V1.theo, focus: c.fait ? 3 : null, contrib: c.fait ? V1.contrib : null }) }
      ],
      q: { p: 'Écris la statistique <code>E</code> : la somme des six morceaux.', r: {
        depart: DEBUT1 + '\nE <- sum(___ / ___)\nE',
        choix: [
          ['(ni - effectifs_theoriques)^2', ['(ni - effectifs_theoriques)', 'Sans le carré, les écarts positifs et négatifs se compensent : R affiche un nombre minuscule, pratiquement 0.'], ['ni - effectifs_theoriques^2', 'Sans parenthèses, R met au carré effectifs_theoriques seul, puis soustrait : R trouve −94. Il faut (nᵢ − n·pᵢ)².']],
          ['effectifs_theoriques', ['ni', 'On divise par l\'effectif THÉORIQUE n·pᵢ, pas par l\'observé : R trouverait 1,38.'], ['n', 'Chaque écart se divise par l\'effectif théorique de SA classe, n·pᵢ, pas par le total n : R trouve 0,233.']]
        ],
        indices: ['Au numérateur : l\'écart entre observé et théorique, au carré.', 'Attention aux parenthèses : (a − b)^2, pas a − b^2. Au dénominateur : l\'effectif théorique.'],
        valeurs: ['E'],
        ex: 'E = 1,4 : la somme des six morceaux. Petite ou grande ? La loi du khi-deux va le dire.' } },
      scene: (S, r) => de(S, { theo: V1.theo, contrib: r.repondu || r.R.E != null ? V1.contrib : null, somme: r.R.E ?? (r.repondu ? V1.X2 : null) }) },

    { titre: 'La loi sous H₀ : qchisq',
      cours: [
        { texte: H.def('Théorème.', 'Si les probabilités pᵢ sont entièrement données par H₀ et si H₀ est vraie, E suit (approximativement) la <b>loi du khi-deux à k − 1 degrés de liberté</b>.')
            + '<p><b>k − 1</b> : les effectifs sont liés par leur total n. Connaissant 5 faces et n = 100, la 6e est imposée. Pour le dé : 6 − 1 = 5 ddl, en R <code>length(ni) - 1</code>.</p>'
            + '<p>Un E <b>grand</b> veut dire « loin du modèle ». Un E petit veut dire que les données collent au modèle : ce n\'est pas une raison de rejeter. On rejette donc H₀ au niveau α si E dépasse le quantile d\'ordre 1 − α :</p>'
            + APD.f('rejet si E &gt; χ²<sub>k−1 ; 1−α</sub>'),
          scene: (S) => khi2(S, {}) },
        { texte: '<p>Le quantile se calcule avec <code>qchisq</code> (q + le nom de la loi), comme qt pour Student. Pour α = 5 %, l\'ordre est 0.95.</p>',
          faire: 'Exécute, puis essaie d\'autres ordres et relance.', action: { r: 'qchisq(___, df = length(ni) - 1)', choix: [['0.95', '0.90', '0.99']] },
          apres: '<p>Ordre 0.95 (α = 5 %) : 11,07. La zone rouge contient α de l\'aire, toute à droite. Ordre 0.90 (α = 10 %) : 9,24 ; ordre 0.99 (α = 1 %) : 15,09 : plus α est petit, plus la frontière recule.</p>',
          scene: (S, c) => khi2(S, { crit: c.fait ? V1.crit : null }) }
      ],
      q: { p: 'Complète la valeur critique du test du dé, au risque 5 %.', r: {
        depart: DEBUT2 + '\n___(___, df = ___)',
        choix: [
          ['qchisq', ['pchisq', 'pchisq donne une aire (une probabilité), pas une frontière : il faut un quantile, qchisq.'], ['qt', 'qt est le quantile de la loi de Student (R trouverait 2,015) : E suit une loi du khi-deux, qchisq.']],
          ['0.95', ['0.975', 'On ne rejette que pour les grands E : tout α est à droite. Avec 0.975, R trouve 12,83.'], ['0.05', 'qchisq(0.05, …) laisse 5 % à GAUCHE : R trouve 1,15. La zone de rejet est à droite.']],
          ['length(ni) - 1', ['length(ni)', 'k classes donnent k − 1 ddl (les effectifs sont liés par leur total). Avec 6, R trouve 12,59.'], ['sum(ni) - 1', 'Les ddl comptent les classes (k = 6), pas les lancers (n = 100) : R trouverait 123,2.']]
        ],
        indices: ['Une valeur critique est un quantile : la fonction commence par q, la loi est celle du khi-deux.', 'Tout α à droite : l\'ordre 1 − 0,05. Les ddl : nombre de classes moins 1.'],
        valeurs: ['E'],
        ex: 'E = 1,4 &lt; 11,07 : au risque 5 %, on conserve H₀.' } },
      scene: (S, r) => khi2(S, { x2: V1.X2, crit: r.repondu ? V1.crit : null, anim: r.anim && r.repondu }) },

    { titre: 'En une ligne : chisq.test',
      cours: [
        { texte: '<p>R fait tout le test avec <code>chisq.test</code> : on lui donne les effectifs observés (<code>x</code>) et les probabilités de H₀ (<code>p</code>).</p>',
          faire: 'Exécute.', action: { r: 'chisq.test(x = ni, p = pi)', lignes: 1 },
          apres: '<p>« for given probabilities » : un test d\'adéquation à des probabilités données. X-squared = 1.4 (ton E), df = 5 (k − 1), et une <b>p-value</b> = 0.9243.</p>',
          scene: (S, c) => console1(S, SORTIE_CHISQ, c.fait ? 5 : null) }
      ],
      q: { p: 'Complète l\'appel de <code>chisq.test</code> pour le test du dé.', r: {
        depart: 'chisq.test(x = ___, p = ___)',
        choix: [
          ['ni', ['100 * pi', '100 * pi, ce sont les effectifs théoriques : on compare H₀ à elle-même, R trouve X-squared = 0 et p = 1. Il faut les effectifs observés.'], ['ni / 100', 'chisq.test veut des effectifs, pas des fréquences : R trouve X-squared = 0,014, p = 1, et avertit que l\'approximation peut être fausse.']],
          ['pi', ['ni / 100', 'Ce sont les fréquences observées, pas les probabilités de H₀ : on compare les données à elles-mêmes, X-squared = 0, p = 1.'], ['1/6', 'R veut une probabilité par classe : « \'x\' and \'p\' must have the same number of elements ». C\'est le vecteur pi.']]
        ],
        indices: ['Le premier argument : les effectifs observés.', 'p : le vecteur des probabilités de H₀.'],
        ex: 'X-squared = 1.4, df = 5, p-value = 0.9243 : ton calcul à la main est juste.' } },
      scene: (S) => console1(S, SORTIE_CHISQ, 5) },

    { titre: 'La p-valeur et la décision',
      cours: [
        { texte: '<p>Rappel : la p-valeur est la probabilité, si H₀ est vraie, d\'obtenir une statistique au moins aussi extrême que celle observée. Ici, « extrême » veut dire grande : l\'aire à droite de E sous la loi du khi-deux à k − 1 ddl.</p>'
            + APD.f('p = P(χ²<sub>k−1</sub> ≥ E)') + '<p>Au niveau α = 5 % : si la p-value est inférieure à 0,05, on rejette H₀ ; sinon, on ne rejette pas H₀.</p>',
          scene: (S) => khi2(S, { x2: V1.X2, p: V1.p }) }
      ],
      q: { p: '<code>chisq.test(x = ni, p = pi)</code> donne p-value = 0.9243. Que décider au risque 5 % ?', colonne: true, o: [
        ['On conserve H₀ : 0,9243 &gt; 0,05, comme E = 1,4 &lt; 11,07.', true, 'Valeur critique et p-valeur donnent toujours la même décision.'],
        ['On rejette H₀ : 0,9243 est proche de 1.', false, 'On rejette quand la p-valeur est PETITE (inférieure à α).'],
        ['On ne peut pas conclure sans pchisq.', false, 'La p-valeur est dans la sortie de chisq.test : on la compare à α.']] },
      scene: (S) => khi2(S, { x2: V1.X2, p: V1.p }) },

    { titre: 'Conserver H₀ n\'est pas prouver H₀',
      cours: [
        { texte: '<p>Que vaut une conclusion « on conserve H₀ » ? Elle dit : les données ne contredisent pas le modèle. Elle ne dit pas que le modèle est vrai : avec peu de données, un petit défaut du dé passe inaperçu.</p>'
            + '<p>Ne pas rejeter H₀ ne signifie pas que H₀ est démontrée. Le risque de cette décision est β, le risque de deuxième espèce.</p>',
          scene: (S) => khi2(S, { x2: V1.X2, p: V1.p }) }
      ],
      q: { p: 'Pour les <b>100 lancers</b> de la mission (p = 0,924), quelle conclusion écrire ?', colonne: true, o: [
        ['Au risque 5 %, on conserve H₀ : les données sont compatibles avec un dé équilibré (p = 0,924).', true, 'Risque, décision, conclusion dans les mots de l\'énoncé, p-valeur : tout y est. Le risque de cette décision est β.'],
        ['On a démontré que le dé est équilibré.', false, 'Ne pas rejeter H₀ ne démontre rien : il n\'y a simplement pas de preuve contre H₀.'],
        ['Le dé a 92,4 % de chances d\'être équilibré.', false, 'La p-valeur est calculée en supposant H₀ vraie : ce n\'est pas la probabilité que H₀ soit vraie.']] },
      scene: (S) => khi2(S, { x2: V1.X2, p: V1.p }) },

    { titre: 'Les conditions d\'application',
      cours: [
        { texte: '<p>La loi du khi-deux n\'est qu\'une <b>approximation</b> de la loi de E. Conditions pratiques :</p><ul>'
            + '<li>l\'effectif total doit être supérieur à <b>50</b> ;</li>'
            + '<li>les effectifs théoriques n·pᵢ doivent être supérieurs à <b>5</b> ;</li>'
            + '<li>si nécessaire, des <b>classes voisines</b> doivent être regroupées (et k diminue).</li></ul>'
            + '<p>Pour le dé : n = 100 &gt; 50 et 16,67 &gt; 5 par face : tout va bien.</p>',
          scene: (S) => de(S, { theo: V1.theo }) }
      ],
      q: { p: 'Un autre test d\'adéquation a 7 classes ; la dernière a un effectif théorique de <b>2</b>. Que faire ?', colonne: true, o: [
        ['Regrouper cette classe avec sa voisine, puis refaire le test avec k = 6 classes.', true, 'Les classes voisines se regroupent jusqu\'à ce que chaque effectif théorique dépasse 5 ; les ddl deviennent 6 − 1 = 5.'],
        ['Supprimer cette classe et ses observations.', false, 'On perdrait des données et H₀ ne serait plus la même : on regroupe, on ne supprime pas.'],
        ['Rien : la loi du khi-deux marche toujours.', false, 'Ce n\'est qu\'une approximation : avec un effectif théorique de 2, elle peut être fausse.']] },
      scene: (S) => de(S, { theo: V1.theo }) },

    { titre: 'Les classes et les degrés de liberté',
      cours: [
        { texte: '<p>Pour une variable <b>continue</b> (des mesures), il faut d\'abord découper les valeurs en classes, comme un histogramme. Ce choix compte. Voici 25 valeurs d\'une loi normale N(0, 1), avec 5, 10 puis 20 intervalles demandés.</p>',
          faire: 'Exécute : R dessine les trois histogrammes.', action: { r: R_HIST, lignes: 13 },
          apres: '<p>Trop peu de classes cachent la forme ; trop de classes, pour 25 valeurs, donnent un dessin très irrégulier. Les effectifs changent, donc le khi-deux aussi. (<code>breaks</code> est une suggestion : R arrondit les bornes, 5 donne 4 classes et 10 en donne 8.)</p>',
          scene: (S) => histo(S, 4) },
        { texte: '<p>Une règle possible pour choisir le nombre de classes, celle de Sturges : k ≈ log₂(n) + 1. Pour 25 valeurs : 5,6, donc 5 ou 6 classes.</p>',
          faire: 'Compare les trois découpages.', action: { bascule: ['5 demandés', '10 demandés', '20 demandés'] },
          apres: ['<p>4 classes : la forme en cloche se devine à peine.</p>', '<p>8 classes : un bon compromis pour 25 valeurs.</p>', '<p>20 classes : des trous et des pics, la forme disparaît.</p>'],
          scene: (S, c) => histo(S, [4, 8, 20][c.choix ?? 0]) },
        { texte: '<p>Dernier point : si H₀ ne donne pas tous les paramètres de la loi et qu\'on en <b>estime c</b> sur les données (par exemple la moyenne et l\'écart-type d\'une loi normale : c = 2), on perd un degré de liberté par paramètre estimé :</p>'
            + APD.f('ddl = k − 1 − c'),
          scene: (S) => histo(S, 8) }
      ],
      q: { p: 'On teste la normalité de mesures découpées en <b>8 classes</b> ; la moyenne et l\'écart-type de la loi normale sont estimés sur les données. Combien de degrés de liberté ?', colonne: true, o: [
        ['8 − 1 − 2 = 5', true, 'k − 1, puis un degré de moins par paramètre estimé (c = 2).'],
        ['8 − 1 = 7', false, 'Deux paramètres ont été estimés sur les données : on retire encore 2.'],
        ['8 − 2 = 6', false, 'Il faut aussi le « − 1 » dû au total : k − 1 − c.']] },
      scene: (S) => histo(S, 8) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu as écrit le test du khi-deux d\'adéquation dans R, à la main puis avec chisq.test.'
        + H.cle('<code>n &lt;- sum(ni)</code> ; <code>effectifs_theoriques &lt;- n * pi</code> ; '
          + '<code>E &lt;- sum((ni - effectifs_theoriques)^2 / effectifs_theoriques)</code> ; sous H₀, khi-deux à <b>k − 1</b> ddl (k − 1 − c si c paramètres sont estimés) ; '
          + 'rejet si E &gt; <code>qchisq(0.95, df = length(ni) - 1)</code>. En une ligne : <code>chisq.test(x = ni, p = pi)</code>, et sa p-value. '
          + 'Conditions : n &gt; 50 et n·pᵢ &gt; 5, sinon regrouper des classes voisines.'),
      scene: (S) => khi2(S, { x2: V1.X2, crit: V1.crit }) }
  ]
});

/* ====================================================================================================
   Niveau 2 · Kolmogorov–Smirnov (session6, partie 4 : set.seed(30), x <- rnorm(100), ks.test, plot(ecdf(x)))
   ==================================================================================================== */
/* les 100 valeurs triées, arrondies, pour DESSINER seulement (les calculs sont faits par R sur les vraies valeurs) */
const XS100 = [-2.93, -2.03, -1.83, -1.82, -1.73, -1.71, -1.67, -1.64, -1.51, -1.42, -1.41, -1.38, -1.29, -1.29, -1.24, -1.10, -1.07, -1.02, -1.00, -0.92,
  -0.92, -0.91, -0.87, -0.85, -0.76, -0.74, -0.73, -0.73, -0.67, -0.67, -0.67, -0.63, -0.63, -0.62, -0.57, -0.53, -0.52, -0.52, -0.51, -0.48,
  -0.47, -0.43, -0.35, -0.32, -0.29, -0.22, -0.20, -0.16, -0.15, -0.09, -0.06, -0.04, -0.03, -0.02, 0.10, 0.11, 0.12, 0.18, 0.21, 0.22,
  0.22, 0.23, 0.26, 0.27, 0.27, 0.27, 0.35, 0.35, 0.39, 0.40, 0.40, 0.45, 0.50, 0.53, 0.56, 0.57, 0.61, 0.72, 0.73, 0.75,
  0.80, 0.85, 0.85, 0.88, 0.97, 1.11, 1.11, 1.13, 1.17, 1.27, 1.49, 1.57, 1.58, 1.66, 1.77, 1.82, 2.01, 2.17, 2.22, 2.60];
const V2 = { D: 0.09057705, p: 0.3848164, xmax: -0.469313, fnmax: 0.41, f0max: 0.319423, D2: 0.16994, p2: 0.006203309 };
const PRELUDE2 = 'set.seed(30)\nx <- rnorm(100, mean = 0, sd = 1)';
const RF = APD.repere({ x: 70, y: 40, w: 760, h: 250, de: -3.2, a: 3.2, ymax: 1, grad: [-3, -2, -1, 0, 1, 2, 3], titre: 'x' });
const Fchap = v => XS100.filter(u => u <= v).length / XS100.length;
function escalier() {
  let d = `M${RF.X(-3.2)} ${RF.Y(0)}`, y = 0;
  XS100.forEach((u, i) => { d += `H${RF.X(u).toFixed(1)}`; y = (i + 1) / 100; d += `V${RF.Y(y).toFixed(1)}`; });
  return `<path d="${d}H${RF.X(3.2)}" fill="none" stroke="${VIOLET}" stroke-width="2.5"/>`;
}
/* o : f0, fn (afficher), sd (de la loi de H0), a (trait vertical avec les deux valeurs), max (écart maximal), balai (animer) */
async function repartition(S, o = {}) {
  const sd = o.sd || 1, F0 = v => APD.loi.pnorm(v, 0, sd);
  let h = RF.svg + [0, 0.5, 1].map(v => `<path d="M${RF.X(-3.2)} ${RF.Y(v)}H${RF.X(3.2)}" stroke="#e2e8f0" stroke-width="1.5"/>` + D.txt(RF.X(-3.2) - 12, RF.Y(v) + 5, virg(v, 1), 'font-size="13" fill="#33415f" text-anchor="end"')).join('');
  if (o.f0 !== false) h += RF.courbe(F0, { couleur: VERT, ep: 3.5 }) + D.txt(RF.X(1.55), RF.Y(0.97) - 8, sd === 1 ? 'F₀ = pnorm' : `F₀ : écart-type ${sd}`, `font-size="15" font-weight="800" fill="${VERT}"`);
  if (o.fn !== false) h += escalier() + D.txt(RF.X(-1.9), RF.Y(0.3) - 6, 'F̂ = ecdf(x)', `font-size="15" font-weight="800" fill="${VIOLET}"`);
  if (o.a != null) {
    const xa = RF.X(o.a), fn = o.fna ?? Fchap(o.a), f0 = o.f0a ?? F0(o.a);
    h += `<path d="M${xa} ${RF.base}V${RF.Y(1)}" stroke="${GRIS}" stroke-width="2" stroke-dasharray="5 5"/>`
      + `<circle cx="${xa}" cy="${RF.Y(fn)}" r="7" fill="${VIOLET}"/><circle cx="${xa}" cy="${RF.Y(f0)}" r="7" fill="${VERT}"/>`
      + D.txt(xa + 12, RF.Y(Math.max(fn, f0)) - 10, `F̂ = ${virg(fn, 2)}`, `font-size="15" font-weight="800" fill="${VIOLET}" text-anchor="start"`)
      + D.txt(xa + 12, RF.Y(Math.min(fn, f0)) + 22, `F₀ = ${virg(f0, 4)}`, `font-size="15" font-weight="800" fill="${VERT}" text-anchor="start"`);
  }
  let hm = '';
  if (o.max) {
    const xm = RF.X(V2.xmax);
    hm = `<path d="M${xm} ${RF.Y(V2.f0max)}V${RF.Y(V2.fnmax)}" stroke="${ROUGE}" stroke-width="5"/>`
      + D.txt(xm - 14, RF.Y((V2.f0max + V2.fnmax) / 2) + 5, `D = ${virg(o.D ?? V2.D, 4)}`, `font-size="17" font-weight="800" fill="${ROUGE}" text-anchor="end"`);
  }
  S.dessine(`<g>${h}${o.balai ? '' : hm}</g>`);
  if (o.balai) {
    const g = S.dessine('<g></g>');
    let best = 0;
    await S.tween(2600, k => {
      const v = -3 + k * 6, fn = Fchap(v), f0 = F0(v), e = Math.abs(fn - f0); if (v <= V2.xmax + 0.005) best = Math.max(best, e);
      g.innerHTML = `<path d="M${RF.X(v)} ${RF.base}V${RF.Y(1)}" stroke="${GRIS}" stroke-width="2" stroke-dasharray="5 5"/><path d="M${RF.X(v)} ${RF.Y(f0)}V${RF.Y(fn)}" stroke="${ROUGE}" stroke-width="4"/>`
        + D.txt(RF.X(v) + 10, RF.Y(1) + 18, `écart ${virg(e, 3)}`, `font-size="15" font-weight="800" fill="${ROUGE}" text-anchor="start"`);
    });
    g.innerHTML = '';
    if (hm) await S.apparait(S.dessine(`<g>${hm}</g>`), 400);
  }
}
/* les 100 valeurs sur un axe (la mission) */
async function nuage2(S, anim) {
  const R = APD.repere({ x: 70, y: 60, w: 760, h: 220, de: -3.2, a: 3.2, ymax: 1, grad: [-3, -2, -1, 0, 1, 2, 3], titre: '100 valeurs mesurées' });
  const piles = {};
  const pts = XS100.map(v => { const b = Math.round(v * 4) / 4; piles[b] = (piles[b] || 0) + 1; return [R.X(v), R.base - 9 - (piles[b] - 1) * 15]; });
  const g = S.dessine(`<g>${R.svg}<g class="pts">${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.5" fill="#ddd6fe" stroke="${VIOLET}" stroke-width="2"/>`).join('')}</g>`
    + D.txt(450, 40, 'Suivent-elles la loi normale N(0, 1) ?', `font-size="18" font-weight="800" fill="${ENCRE}"`) + '</g>');
  if (anim) { const c = [...g.querySelectorAll('circle')]; c.forEach(e => e.setAttribute('opacity', 0)); for (const e of c) { await S.pause(12); e.setAttribute('opacity', 1); } }
}
const SORTIE_KS = ['> ks.test(x, "pnorm", mean = 0, sd = 1)', '', '        Asymptotic one-sample Kolmogorov-Smirnov test', '', 'data:  x', 'D = 0.090577, p-value = 0.3848', 'alternative hypothesis: two-sided'];

const R_PLOT = 'plot(ecdf(x),\n     main = "Fonction de répartition empirique et N(0,1)",\n     xlab = "x", ylab = "F(x)")\ncurve(pnorm(x), add = TRUE, lwd = 2)\n'
  + 'legend("bottomright",\n       legend = c("Empirique", "Théorique N(0,1)"),\n       lty = c(1, 1), lwd = c(1, 2))';
const SCRIPT2 = [
  [-1, '# Exemple : test d\'adéquation à N(0,1)'], [-1, 'set.seed(30)'], [-1, 'x <- rnorm(100, mean = 0, sd = 1)'],
  [1, '# Visualisation de la fonction de répartition empirique'], [1, 'plot(ecdf(x), main = "…", xlab = "x", ylab = "F(x)")'], [1, 'curve(pnorm(x), add = TRUE, lwd = 2)'],
  [3, '# Le test de Kolmogorov–Smirnov'], [3, 'ks.test(x, "pnorm", mean = 0, sd = 1)']
];
function panneau2(r) {
  const nb = [H.champ('x', '100 valeurs')];
  if (fait(r, 1)) nb.push(H.champ('F̂(0), F₀(0)', '0,54 ; 0,5', r.i === 1 ? 'new' : ''));
  if (fait(r, 2)) nb.push(H.champ('D', virg(V2.D, 4), r.i === 2 ? 'new' : ''));
  if (fait(r, 3)) nb.push(H.champ('p-value', virg(V2.p, 4), r.i === 3 ? 'new' : ''));
  if (fait(r, 4)) nb.push(H.champ('décision', 'on conserve H₀', r.i === 4 ? 'new' : ''));
  return script(SCRIPT2, r) + H.env('data', 'Le test', 'H₀ : F = F₀, la loi N(0, 1) · H₁ : F ≠ F₀ · α = 5 %', nb.join(''));
}

JEU.niveau('m8-n2', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE2 },
  description: 'La fonction de répartition de la loi N(0, 1) en vert et l\'escalier de la fonction de répartition empirique des 100 valeurs en violet ; l\'écart maximal entre les deux en rouge',
  astuce: 'Courbe verte : ce que H₀ annonce ; escalier violet : ce qu\'on observe. Le test regarde le plus grand écart vertical entre les deux. Choisis le code dans les menus : il tourne pour de vrai.',
  panneau: panneau2,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `On a <b>100 mesures</b> d'une variable <b>continue</b>, rangées dans R dans le vecteur <code>x</code>.
        <p>Question : suivent-elles la <b>loi normale N(0, 1)</b>, de moyenne 0 et d'écart-type 1 ?</p>
        ${APD.f('H<sub>0</sub> : F = F<sub>0</sub> &nbsp; contre &nbsp; H<sub>1</sub> : F ≠ F<sub>0</sub>')}
        <p>F est la fonction de répartition des mesures, F₀ celle de N(0, 1). Le khi-deux obligerait à découper les mesures en classes, et ce choix change le résultat. Le <b>test de Kolmogorov–Smirnov</b> (KS) travaille directement sur les valeurs : pas de classes.</p>
        <p>Ta mission : construire F₀ et la fonction de répartition des données dans R, mesurer leur plus grand écart, puis lancer <code>ks.test</code> et conclure.</p>`,
      scene: (S, r) => nuage2(S, r.anim) },

    { titre: 'Deux fonctions de répartition',
      cours: [
        { texte: '<p>La <b>fonction de répartition</b> d\'une loi : F(x) = P(X ≤ x). Elle monte de 0 à 1.</p>',
          faire: 'Regarde les deux fonctions.', action: { bascule: ['F₀ : la loi de H₀', 'F̂ : les données'] },
          apres: ['<p>F₀(x) = P(X ≤ x) si X suit N(0, 1). En R : <code>pnorm(x)</code>.</p>',
            '<p>F̂(x) = la <b>proportion des observations ≤ x</b>. C\'est un escalier qui monte de 1/n à chaque observation : la <b>fonction de répartition empirique</b> (en anglais <i>empirical cumulative distribution function</i>). En R : <code>ecdf(x)</code>.</p>'],
          scene: (S, c) => repartition(S, { f0: c.choix === 0 || c.vus?.has(0), fn: c.choix === 1 || c.vus?.has(1) }) },
        { texte: '<p>F̂(a) est la proportion des valeurs ≤ a ; F₀(a) = <code>pnorm(a)</code>. Comparons-les en trois points.</p>',
          faire: 'Choisis les trois points.', action: { bascule: ['a = −1', 'a = 0', 'a = 1'] },
          apres: ['<p>En −1 : 18 % des valeurs sont ≤ −1 (F̂ = 0,18), la loi N(0, 1) en annonce 0,1587.</p>', '<p>En 0 : F̂ = 0,54 contre F₀ = 0,5.</p>', '<p>En 1 : F̂ = 0,85 contre F₀ = 0,8413. Les deux fonctions sont proches partout ?</p>'],
          scene: (S, c) => c.choix == null ? repartition(S, {}) : repartition(S, { a: [-1, 0, 1][c.choix], fna: [0.18, 0.54, 0.85][c.choix], f0a: [0.1586553, 0.5, 0.8413447][c.choix] }) },
        { texte: '<p>Pour les voir ensemble dans R : <code>plot(ecdf(x))</code> dessine l\'escalier (<code>ecdf</code> : <i>empirical cumulative distribution function</i>), puis <code>curve(pnorm(x), add = TRUE)</code> ajoute la courbe de F₀ sur le même dessin.</p>',
          faire: 'Exécute : R dessine les deux.', action: { r: R_PLOT, lignes: 7 },
          apres: '<p><code>add = TRUE</code> ajoute la courbe sur le dessin existant ; <code>lwd = 2</code> l\'épaissit ; <code>legend</code> écrit la légende en bas à droite.</p>',
          scene: (S) => repartition(S, {}) }
      ],
      q: { p: 'Sur le dessin, quelle ligne ajoute la courbe de F₀, la fonction de répartition de N(0, 1) ?', colonne: true, o: [
        ['<code>curve(pnorm(x), add = TRUE, lwd = 2)</code>', true, 'pnorm est la fonction de répartition de la loi normale ; add = TRUE la pose sur l\'escalier.'],
        ['<code>curve(dnorm(x), add = TRUE, lwd = 2)</code>', false, 'dnorm est la densité (la cloche), pas la fonction de répartition : elle ne monte pas de 0 à 1.'],
        ['<code>plot(ecdf(x))</code>', false, 'Cette ligne dessine l\'escalier F̂ des données, pas F₀.']] },
      scene: (S) => repartition(S, {}) },

    { titre: 'La statistique D',
      cours: [
        { texte: '<p>La statistique de KS est le <b>plus grand écart vertical</b> entre l\'escalier et la courbe :</p>'
            + APD.f('D<sub>n</sub> = sup<sub>x</sub> | F̂<sub>n</sub>(x) − F<sub>0</sub>(x) |')
            + '<p>« sup » : le plus grand, sur tous les x. Si H₀ est vraie, D est petit ; un D grand fait rejeter H₀.</p>',
          faire: 'Balaie l\'axe : regarde l\'écart changer.', action: { bouton: 'Balayer' },
          apres: '<p>Le plus grand écart est vers x ≈ −0,47 : F̂ = 0,41 contre F₀ = 0,319. D ≈ 0,0906.</p>',
          scene: (S, c) => repartition(S, { balai: c.anim && c.fait, max: c.fait }) }
      ],
      q: { p: 'Le plus grand écart vaut 0,0906. Que fait-on de D ?', colonne: true, o: [
        ['Si H₀ est vraie, D est petit : un D trop grand fait rejeter H₀.', true, 'D mesure la distance entre les données et le modèle ; ks.test traduit cette distance en p-valeur.'],
        ['On compare D à 0,05.', false, 'D est une distance entre deux fonctions de répartition, pas une probabilité : c\'est la p-valeur qu\'on compare à α.'],
        ['D est la moyenne des écarts.', false, 'D est le plus GRAND écart (sup), pas la moyenne.']] },
      scene: (S, r) => repartition(S, { max: r.repondu }) },

    { titre: 'En une ligne : ks.test',
      cours: [
        { texte: '<p>R fait le test avec <code>ks.test</code> : les données, puis le <b>nom</b> de la fonction de répartition de H₀, entre guillemets, puis les paramètres de cette loi.</p>'
            + H.table(['Argument', 'Rôle'], [['<code>x</code>', 'les données'], ['<code>"pnorm"</code>', 'F₀ : fonction de répartition de la loi normale'], ['<code>mean = 0, sd = 1</code>', 'les paramètres de la loi de H₀']]),
          faire: 'Exécute.', action: { r: 'ks.test(x, "pnorm", mean = 0, sd = 1)', lignes: 1 },
          apres: '<p>D = 0.090577 : le plus grand écart. p-value = 0.3848. « two-sided » : H₁ est F ≠ F₀. « Asymptotic » : la p-valeur est approchée, n = 100 est grand.</p>',
          scene: (S, c) => console1(S, SORTIE_KS, c.fait ? 5 : null) }
      ],
      q: { p: 'Écris le test de Kolmogorov–Smirnov de la mission : loi normale de moyenne 0 et d\'écart-type 1.', r: {
        depart: 'ks.test(x, ___, mean = 0, ___ = 1)',
        choix: [
          ['"pnorm"', ['"dnorm"', 'dnorm est la densité : R calcule sans prévenir une statistique absurde (D = 0,986). KS compare des fonctions de répartition : "pnorm".'], ['"qnorm"', 'qnorm est la fonction des quantiles, pas la fonction de répartition : R renvoie une statistique sans rapport (avec des avertissements).']],
          ['sd', ['var', 'ks.test transmet les arguments à pnorm, qui n\'a pas d\'argument var : R refuse (« unused argument (var = 1) »). L\'écart-type se donne avec sd.'], ['sigma', 'pnorm n\'a pas d\'argument sigma : R refuse (« unused argument (sigma = 1) »). L\'écart-type s\'appelle sd.']]
        ],
        indices: ['Le nom de la fonction de RÉPARTITION de la loi normale, entre guillemets.', 'Comme dans pnorm : mean pour la moyenne, et l\'écart-type ?'],
        ex: 'D = 0,0906 et p = 0,385.' } },
      scene: (S) => repartition(S, { max: true }) },

    { titre: 'Décider et conclure',
      cours: [
        { texte: '<p>Au risque α = 5 % : p-value &lt; 0,05, on rejette H₀ ; sinon, on conserve H₀. Et si H₀ annonçait un autre écart-type ?</p>',
          faire: 'Exécute, puis passe à l\'écart-type 2 et relance.', action: { r: 'ks.test(x, "pnorm", mean = 0, sd = ___)', choix: [['1', '2']] },
          apres: '<p>Écart-type 1 : p = 0,385, on conserve H₀. Écart-type 2 : la courbe verte s\'aplatit, l\'escalier s\'en écarte (D = 0,170), p = 0,0062 : on rejette.</p>',
          scene: (S, c) => repartition(S, { sd: c.fait ? 2 : 1 }) }
      ],
      q: { p: 'Pour la mission (loi N(0, 1), p = 0,385), quelle conclusion écrire ?', colonne: true, o: [
        ['Au risque 5 %, on conserve H₀ : rien ne contredit la loi N(0, 1) (D = 0,091, p = 0,385).', true, 'Décision, conclusion dans les mots de l\'énoncé, statistique et p-valeur. Conserver H₀ ne la démontre pas.'],
        ['Les données suivent exactement la loi N(0, 1).', false, 'Conserver H₀ n\'est pas la démontrer : on n\'a simplement pas de preuve contre.'],
        ['D = 0,091 est plus grand que 0,05 : on conserve H₀.', false, 'On compare la p-valeur à α, pas D : D est une distance entre deux fonctions de répartition, pas une probabilité.']] },
      scene: (S) => repartition(S, { max: true }) },

    { titre: 'Khi-deux ou Kolmogorov–Smirnov ?',
      cours: [
        { texte: '<p>Deux tests d\'adéquation, deux usages :</p>',
          faire: 'Compare les deux tests.', action: { bascule: ['Khi-deux', 'Kolmogorov–Smirnov'] },
          apres: ['<p><b>Khi-deux</b> : variables discrètes ou données regroupées en classes. H₀ donne les probabilités des classes. Compare effectifs observés et théoriques. R : <code>chisq.test(x = ni, p = pi)</code>.</p>',
            '<p><b>Kolmogorov–Smirnov</b> : variables continues, sans classes. H₀ donne une fonction de répartition, avec ses paramètres. Compare F̂ et F₀ (écart maximal). R : <code>ks.test(x, "pnorm", mean = …, sd = …)</code>.</p>'],
          scene: (S, c) => c.choix === 0 ? de(S, { theo: V1.theo, titre: 'Khi-deux : des classes' }) : repartition(S, { max: true }) }
      ],
      q: { p: 'On veut vérifier que 80 durées (variable continue, vecteur <code>durees</code>) suivent la loi normale de moyenne 50 et d\'écart-type 7, sans découper en classes. Quelle ligne écrire ?', colonne: true, o: [
        ['<code>ks.test(durees, "pnorm", mean = 50, sd = 7)</code>', true, 'Variable continue, loi entièrement donnée : Kolmogorov–Smirnov, avec les paramètres de H₀.'],
        ['<code>ks.test(durees, "pnorm")</code>', false, 'Sans paramètres, pnorm prend la moyenne 0 et l\'écart-type 1 : on testerait la loi N(0, 1), pas celle de l\'énoncé.'],
        ['<code>chisq.test(durees, p = pnorm(durees, 50, 7))</code>', false, 'chisq.test veut des effectifs de classes et les probabilités de ces classes : il faudrait d\'abord découper en classes, ce qu\'on veut éviter.']] },
      scene: (S) => repartition(S, {}) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais faire le test de Kolmogorov–Smirnov dans R : fonctions de répartition, statistique D, puis ks.test.'
        + H.cle('Fonction de répartition empirique : <code>ecdf(x)</code>, F₀ : <code>pnorm</code>. '
          + 'Statistique D : le plus grand écart entre les deux. '
          + 'Le test : <code>ks.test(x, "pnorm", mean = 0, sd = 1)</code>, puis sa p-value. Variable continue, pas de classes ; '
          + 'H₀ doit donner la loi ET ses paramètres. Dessin : <code>plot(ecdf(x))</code> puis <code>curve(pnorm(x), add = TRUE)</code>.'),
      scene: (S) => repartition(S, { max: true }) }
  ]
});

/* ====================================================================================================
   Niveau 3 · Shapiro–Wilk (session6, parties 5 et 6 ; S7 exercice 1 : les 35 mesures, W = 0,95314, p = 0,1414)
   ==================================================================================================== */
const V3 = { Wn: 0.98887, pn: 0.958, We: 0.8916455, pe: 0.001102152, Wm: 0.953135, pm: 0.1414358, pt: 0.04485656 };
const PRELUDE3 = 'set.seed(30)\nx_normal <- rnorm(40)\nset.seed(30)\nx_exp <- rexp(40)\n'
  + 'exo1 <- c(\n 40.34, 52.22, 58.68, 31.23, 53.43, 54.05, 45.40, 45.63, 45.48, 42.88, 46.18, 42.01,\n'
  + ' 43.79, 50.52, 57.68, 49.12, 45.91, 42.71, 43.30, 69.33, 51.07, 46.07, 46.48, 53.68,\n'
  + ' 44.45, 38.41, 54.60, 41.81, 49.88, 42.51, 58.82, 46.20, 44.32, 45.99, 36.97\n)';
/* histogrammes (effectifs calculés par R avec hist(…, plot = FALSE)) et la loi normale de même moyenne et écart-type */
const ECH = {
  normal: { nom: 'x_normal', de: -3, pas: 0.5, n: [1, 0, 4, 6, 7, 5, 6, 6, 2, 2, 1], m: -0.209, s: 1.133, a: -3.2, b: 2.8, W: V3.Wn, p: V3.pn },
  exp: { nom: 'x_exp', de: 0, pas: 0.25, n: [10, 1, 4, 11, 2, 3, 3, 0, 1, 2, 1, 2], m: 0.995, s: 0.794, a: -1.6, b: 3.2, W: V3.We, p: V3.pe },
  mesures: { nom: 'exo1', de: 30, pas: 5, n: [1, 2, 10, 11, 7, 3, 0, 1], m: 47.461, s: 7.21, a: 26, b: 72, W: V3.Wm, p: V3.pm }
};
function panneauHisto(e, x, w, o = {}) {
  const tot = e.n.reduce((a, b) => a + b, 0), ymax = Math.max(...e.n) * 1.25, base = 320, h = 220;
  const X = v => x + (v - e.a) / (e.b - e.a) * w, Y = c => base - c / ymax * h;
  let s = `<path d="M${x} ${base}H${x + w}" stroke="${GRIS}" stroke-width="2"/>`
    + e.n.map((c, i) => { const u = e.de + i * e.pas; return `<rect x="${X(u)}" y="${Y(c)}" width="${X(u + e.pas) - X(u)}" height="${base - Y(c)}" fill="#ddd6fe" stroke="${VIOLET}" stroke-width="1.5"/>`; }).join('');
  if (o.courbe !== false) {
    const pts = []; for (let k = 0; k <= 120; k++) { const v = e.a + k / 120 * (e.b - e.a); pts.push(`${X(v).toFixed(1)} ${Y(tot * e.pas * APD.loi.dnorm(v, e.m, e.s)).toFixed(1)}`); }
    s += `<path d="M${pts.join('L')}" fill="none" stroke="${ENCRE}" stroke-width="2.5" stroke-dasharray="7 5"/>`;
  }
  s += D.txt(x + w / 2, 70, `${e.nom} (${tot} valeurs)`, `font-size="17" font-weight="800" fill="${ENCRE}"`);
  if (o.res) s += D.txt(x + w / 2, 96, `W = ${virg(e.W, 3)} · p = ${virg(e.p, 4)}`, `font-size="16" font-weight="800" fill="${e.p < 0.05 ? ROUGE : VERT}"`);
  if (o.verdict) s += APD.tampon(x + w / 2, 160, e.p < 0.05 ? 'NORMALITÉ REJETÉE' : 'NON REJETÉE', e.p < 0.05 ? ROUGE : VERT);
  return s;
}
async function histos(S, o = {}) {
  const qui = o.qui || ['normal', 'exp'];
  const w = qui.length === 1 ? 640 : 380, x0 = qui.length === 1 ? 130 : 50;
  const g = S.dessine(`<g>${qui.map((k, i) => `<g class="p">${panneauHisto(ECH[k], x0 + i * 420, w, o)}</g>`).join('')}`
    + D.txt(450, 30, 'tirets : la loi normale de même moyenne et même écart-type', `font-size="14" font-weight="700" fill="${GRIS}"`) + '</g>');
  if (o.anim) { const ps = [...g.querySelectorAll('.p')]; ps.forEach(e => e.setAttribute('opacity', 0)); for (const e of ps) { await S.pause(250); await S.apparait(e, 400); } }
}
const SORTIE_SW = ['> shapiro.test(x_normal)', '', '        Shapiro-Wilk normality test', '', 'data:  x_normal', 'W = 0.98887, p-value = 0.958'];

const SCRIPT3 = [
  [-1, '# Échantillon normal'], [-1, 'set.seed(30)'], [-1, 'x_normal <- rnorm(40)'], [-1, '# Échantillon non normal : loi exponentielle'], [-1, 'set.seed(30)'], [-1, 'x_exp <- rexp(40)'],
  [-1, 'exo1 <- c(40.34, 52.22, …)   # 35 valeurs'],
  [2, 'shapiro.test(x_normal)'], [2, 'shapiro.test(x_exp)'],
  [4, 'shapiro.test(exo1)']
];
function panneau3(r) {
  const nb = [H.champ('x_normal, x_exp', '40 valeurs chacun')];
  if (fait(r, 2)) nb.push(H.champ('x_exp : W, p', `${virg(V3.We, 3)} ; ${virg(V3.pe, 4)}`, r.i === 2 ? 'new' : ''));
  if (fait(r, 3)) nb.push(H.champ('x_exp', 'normalité rejetée', r.i === 3 ? 'new' : ''));
  if (fait(r, 4)) nb.push(H.champ('exo1 : W, p', `${virg(V3.Wm, 3)} ; ${virg(V3.pm, 4)}`, r.i === 4 ? 'new' : ''));
  return script(SCRIPT3, r) + H.env('data', 'Le test', 'H₀ : X suit une loi normale · H₁ : X ne suit pas une loi normale · α = 5 %', nb.join(''));
}

JEU.niveau('m8-n3', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE3 },
  description: 'Les histogrammes de deux échantillons de 40 valeurs, avec en tirets la loi normale de même moyenne et même écart-type, puis le verdict du test de Shapiro–Wilk',
  astuce: 'Barres : les données ; tirets : la loi normale qui leur ressemble le plus. Shapiro–Wilk dit si l\'écart est trop grand pour le hasard. Choisis le code dans les menus : il tourne pour de vrai.',
  panneau: panneau3,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Avant un test de Student ou un test sur une variance, il faut savoir si les données suivent une <b>loi normale</b> : ces tests le supposent.
        <p>Deux échantillons de 40 valeurs sont rangés dans R : <code>x_normal</code> et <code>x_exp</code>. Lequel peut passer pour normal ?</p>
        <p>Le <b>test de Shapiro–Wilk</b> est un test d'adéquation <b>spécialement fait pour la loi normale</b>. En R : <code>shapiro.test</code>, que tu as déjà croisé avant un test gaussien.</p>
        <p>Ta mission : lancer le test, lire sa sortie en détail, décider, et l'enchaîner avec un test gaussien dans un script.</p>`,
      scene: (S, r) => histos(S, { anim: r.anim }) },

    { titre: 'Les hypothèses',
      cours: [
        { texte: '<p>Shapiro–Wilk teste la normalité <b>tout court</b> : moyenne et variance quelconques. Pas de paramètres à donner, contrairement à ks.test.</p>'
            + APD.f('H<sub>0</sub> : X suit une loi normale &nbsp; contre &nbsp; H<sub>1</sub> : X ne suit pas une loi normale'),
          faire: 'Regarde les deux échantillons.', action: { bascule: ['x_normal', 'x_exp'] },
          apres: ['<p>x_normal : les barres suivent à peu près la cloche en tirets.</p>',
            '<p>x_exp : beaucoup de petites valeurs, une longue traîne à droite, rien en dessous de 0. La cloche colle mal.</p>'],
          scene: (S, c) => histos(S, { qui: [c.choix === 1 ? 'exp' : 'normal'] }) }
      ],
      q: { p: 'Quelle hypothèse H₀ teste <code>shapiro.test</code> ?', colonne: true, o: [
        ['X suit une loi normale, de moyenne et de variance quelconques.', true, 'C\'est pour cela qu\'on ne donne aucun paramètre à shapiro.test.'],
        ['X suit la loi N(0, 1).', false, 'Ça, c\'est ks.test(x, "pnorm", mean = 0, sd = 1). Shapiro–Wilk teste la normalité, quels que soient la moyenne et l\'écart-type.'],
        ['X ne suit pas une loi normale.', false, 'C\'est H₁. H₀ est l\'hypothèse du modèle : la normalité.']] },
      scene: (S) => histos(S, {}) },

    { titre: 'Lancer le test et lire la sortie',
      cours: [
        { texte: '<p>Rappel : <code>shapiro.test(x)</code>.</p>',
          faire: 'Exécute.', action: { r: 'shapiro.test(x_normal)', lignes: 1 },
          apres: '<p>Deux nombres : <b>W</b>, la statistique du test, et la <b>p-value</b>, à comparer à α.</p>',
          scene: (S, c) => console1(S, SORTIE_SW, c.fait ? 5 : null) },
        { texte: '<p>Pour x_normal : W = 0,989 et p = 0,958, très au-dessus de 5 %. Pas de paramètres à donner : seulement les données.</p>',
          scene: (S) => histos(S, { qui: ['normal'], res: true }) }
      ],
      q: { p: 'Teste la normalité de <b>x_exp</b>.', r: {
        depart: '___(___)',
        choix: [
          ['shapiro.test', ['t.test', 't.test teste une moyenne (H₀ : moyenne 0), pas la normalité : R trouve p = 1,2e-09, sans rapport.'], ['ks.test', 'ks.test veut aussi une loi de référence ("pnorm"…) : R s\'arrête (« argument "y" is missing »).']],
          ['x_exp', ['x_normal', 'C\'est l\'échantillon déjà testé à l\'écran : la question porte sur x_exp.']]
        ],
        indices: ['Le test spécifique de la normalité.', 'L\'échantillon tiré d\'une loi exponentielle.'],
        valeurs: ['shapiro.test(x_exp)$p.value'],
        ex: 'x_exp : W = 0,892 et p = 0,0011.' } },
      scene: (S, r) => histos(S, { qui: ['exp'], res: r.repondu || r.R['shapiro.test(x_exp)$p.value'] != null }) },

    { titre: 'Décider',
      cours: [
        { texte: '<p>Au risque α = 5 % : si la p-valeur est inférieure à 0,05, on rejette H₀ (la normalité) ; sinon, on ne la rejette pas.</p>',
          faire: 'Exécute, puis passe à x_exp et relance.', action: { r: 'shapiro.test(___)', choix: [['x_normal', 'x_exp']] },
          apres: '<p>x_normal : p = 0,958, on conserve H₀. x_exp : p = 0,0011, on rejette H₀.</p>',
          scene: (S, c) => histos(S, { res: c.fait, verdict: c.fait }) }
      ],
      q: { p: 'Pour <b>x_exp</b> (p = 0,0011), que conclure au risque 5 % ?', colonne: true, o: [
        ['On rejette H₀ : x_exp ne suit pas une loi normale. Un test qui suppose la normalité, comme Student, n\'est pas adapté.', true, 'p = 0,0011 &lt; 0,05 : rejet, avec un risque α = 5 % de se tromper.'],
        ['On conserve H₀ : la p-valeur est petite, donc les données collent au modèle.', false, 'C\'est l\'inverse : une petite p-valeur fait rejeter H₀.'],
        ['On rejette H₀ car W = 0,892 est inférieur à 1.', false, 'On décide avec la p-valeur comparée à α, pas avec W seul.']] },
      scene: (S) => histos(S, { qui: ['exp'], res: true, verdict: true }) },

    { titre: 'Ne pas rejeter n\'est pas démontrer',
      cours: [
        { texte: '<p>Deux règles pour rédiger :</p><ul>'
            + '<li><b>Ne pas rejeter H₀ ne démontre pas la normalité</b> : on n\'a simplement pas de preuve contre. Le risque de cette décision est β.</li>'
            + '<li>Shapiro–Wilk a une <b>bonne puissance</b> même pour de petits échantillons : il s\'applique dès que l\'effectif dépasse <b>30</b>. Avec n &gt; 30, le risque β d\'un non-rejet est alors satisfaisant.</li></ul>',
          faire: 'Exécute sur 35 autres mesures, le vecteur exo1.', action: { r: 'shapiro.test(exo1)', lignes: 1 },
          apres: '<p>n = 35, W = 0,953, p = 0,141.</p>',
          scene: (S, c) => histos(S, { qui: ['mesures'], res: c.fait }) }
      ],
      q: { p: 'Pour ces <b>35 mesures</b> (p = 0,141), quelle conclusion écrire ?', colonne: true, o: [
        ['Au risque 5 %, on conserve H₀ : la normalité n\'est pas rejetée (p = 0,141). Avec n = 35 &gt; 30, le risque β de cette décision est satisfaisant.', true, 'Décision, risque, et la raison pour laquelle on peut s\'y fier : n dépasse 30.'],
        ['La normalité des mesures est démontrée.', false, 'Ne pas rejeter H₀ ne la démontre pas.'],
        ['On rejette la normalité car p = 0,141 est inférieur à 1.', false, 'On compare la p-valeur à α = 0,05, pas à 1 : 0,141 &gt; 0,05, on conserve H₀.']] },
      scene: (S) => histos(S, { qui: ['mesures'], res: true, verdict: true }) },

    { titre: 'Avant un test gaussien',
      cours: [
        { texte: '<p>Ces 35 mesures servent ensuite à un test sur la variance, qui suppose la normalité. L\'ordre dans un script : d\'abord <code>shapiro.test</code>, puis, si la normalité n\'est pas rejetée, le test gaussien.</p>',
          scene: (S) => histos(S, { qui: ['mesures'], res: true }) }
      ],
      q: { p: 'Un test de Student est prévu sur exo1. <code>shapiro.test(exo1)</code> donne p = 0,141. Que faire ?', colonne: true, o: [
        ['Faire le test de Student : la normalité n\'est pas rejetée (0,141 ≥ 0,05) et n = 35 &gt; 30.', true, 'La condition du test gaussien est vérifiée au risque 5 %.'],
        ['Renoncer au test de Student : 0,141 est une petite p-valeur.', false, 'On ne rejette la normalité que si p &lt; α = 0,05.'],
        ['Faire d\'abord le test de Student, puis shapiro.test.', false, 'On vérifie la condition AVANT le test qui la suppose.']] },
      scene: (S) => histos(S, { qui: ['mesures'], res: true, verdict: true }) },

    { titre: 'Les trois tests d\'adéquation',
      cours: [
        { texte: '<p>Le bilan du monde :</p>'
            + H.table(['Test', 'H₀', 'Données', 'Principe'], [
              ['Khi-deux', 'une loi donnée', 'discrètes ou regroupées en classes', 'effectifs observés contre théoriques'],
              ['Kolmogorov–Smirnov', 'une fonction de répartition donnée', 'continues', 'écart maximal entre F̂ et F₀'],
              ['Shapiro–Wilk', 'la normalité', 'quantitatives', 'test spécifique à la loi normale']])
            + '<p>Pour tester la normalité, on utilise <b>Shapiro–Wilk</b> : c\'est le meilleur des trois pour cette question.</p>',
          scene: (S) => histos(S, {}) }
      ],
      q: { p: 'Avant un test de Student sur un vecteur <code>v</code> de 40 valeurs, quelle ligne vérifie la normalité ?', colonne: true, o: [
        ['<code>shapiro.test(v)</code>', true, 'Le test spécifique de la normalité, le meilleur des trois ici, et sans paramètre à donner.'],
        ['<code>ks.test(v, "pnorm")</code>', false, 'Sans paramètres, on testerait la loi N(0, 1) précise : moyenne 0 et écart-type 1.'],
        ['<code>chisq.test(v, p = rep(1/40, 40))</code>', false, 'Le khi-deux compare des effectifs de classes à des probabilités : ici, ça n\'a pas de sens.']] },
      scene: (S) => histos(S, { res: true }) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais vérifier la normalité dans R avant un test gaussien.'
        + H.cle('H₀ : X suit une loi normale (aucun paramètre à donner). <code>shapiro.test(x_exp)</code> : la statistique W et la p-value ; '
          + 'p &lt; α : normalité rejetée. Ne pas rejeter ne démontre pas la normalité ; fiable dès n &gt; 30. '
          + 'Dans un script : shapiro.test d\'abord, le test gaussien ensuite. Khi-deux : classes ; KS : loi continue donnée ; Shapiro : normalité.'),
      scene: (S) => histos(S, { res: true, verdict: true }) }
  ]
});

})();
