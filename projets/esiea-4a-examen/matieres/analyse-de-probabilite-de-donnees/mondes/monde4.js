/* Monde 4 · Le principe d'un test — décider entre deux hypothèses avec un risque mesuré, chaque calcul fait par R.
   Version 2 de la matière (Dayan, 2026-12-07) : le jeu se suffit à lui-même (aucun renvoi aux supports) et tout passe par R.
   Modèle suivi : m5-n2 (mondes/monde5.js) : écrans du cours où le code tourne, questions à menus, panneau « Ton script ».

   Source (lecture seule) : APD_S5a_Tests_hypotheses_presentation_generale_SY02, parties 1 à 8 ; l'estimation d'un risque par
   simulation sous H0 suit APD_S8_Tests_multiples (simulate_global_null, rbinom). Les faits viennent de l'ancienne version
   (ancien/mondes/monde3.js et monde3-suite.js), revérifiés.
   Niveaux : m4-n1 (S5a parties 1, 2, 4 : écoles, H0/H1, D1, quatre cas, α, β, puissance, choix de H0) ;
   m4-n2 (parties 1 et 3 : statistique décisionnelle, région critique, threshold_for_alpha, risque réel) ;
   m4-n3 (parties 1 et 4 : β, puissance, propriétés des risques, compute_power et sapply) ;
   m4-n4 (partie 6 : p-valeur unilatérale et bilatérale, D1 si p < α, if ; le t* = 2,4814 de l'exemple t.test, sans t.test) ;
   m4-n5 (parties 4, 5 et 8 : les cinq temps, HS / HC, familles de tests, exercice « Excès de sel »).
   « La méthode en 7 étapes » de la v1 est fondue dans les niveaux (surtout m4-n5, les cinq temps).

   Nombres vérifiés avec Rscript 4.6.1 (sorties de _r-verif.js --detail) :
   écoles : alpha(k) = P(X >= k | p = 0,2) : 24 → 0,1891 ; 25 → 0,1314 ; 26 → 0,0875 ; 27 → 0,0558 ; 28 → 0,0342 ; 29 → 0,0200 ;
   beta(28) = pbinom(27, 100, 0.3) = 0,2963662, puissance 0,7036338 ; beta(26) = 0,163, beta(29) = 0,377 ;
   threshold_for_alpha(0.05) = 0,28, (0.10) = 0,26 ; set.seed(1) puis rbinom(10000, 100, 0.2) et (…, 0.3) :
   mean(X0 >= 28) = 0,0356, mean(X1 < 28) = 0,2928 ; compute_power : 0,3230719 ; 0,4308216 ; 0,7036338 ; 0,9494082 ; 0,9997146 ;
   p-valeur des écoles P(X >= 25 | H0) = 0,1313532 ; P(X <= 14 | H0) = 0,0804 ; bilatéral : 2 * pt(2.4814, 29, lower.tail = FALSE)
   = 0,01913 ; t* = -1,9 : 0,0674. Sel : se = 0,1 ; s = qnorm(0.05, 1.80, 0.1) = 1,635515 ; p = pnorm(1.67, 1.80, 0.1) = 0,0968 ;
   beta = 0,1240152 ; fabricant : s* = 1,684485, p* = 0,0668 ; seuil milieu 1,66 : alpha = beta = 0,0808 ; n = 34 : 0,0526, n = 35 : 0,0476.

   Erreurs des supports (le jeu donne directement le contenu juste) : la cellule du risque beta affiche 0,377 au lieu de 0,296
   (k <- ceiling(n*s) : 100*0.28 vaut 28,000000000000004 en machine, d'où 29 ; le piège est enseigné en m4-n3 avec round) ;
   le seuil commun est écrit (m0 − m1)/2 au lieu de (m0 + m1)/2 (m4-n5, piège expliqué).

   Progression (PROGRESSION-R.md) : vecteurs, résumés, calcul, indices, tables, simuler, proba, fonctions : acquis (déjà écrits).
   hypothèses nouveau en m4-n1 ; seuil nouveau en m4-n2 ; puissance en m4-n3 ; p-valeur en m4-n4 ; test en m4-n5.
   binomiale en rappel jusqu'à m4-n3 (acquise en m4-n4) ; si et boucles en rappel en m4-n2 (un menu par expression), acquis dès
   m4-n3 ; sapply en rappel en m4-n3 ; normale et lois (pt) en rappel ; la statistique Z centrée réduite (m5-n1) n'est pas
   utilisée : en m4-n5 la moyenne est lue directement sous sa loi, pnorm(m_obs, mean = m0, sd = sigma / sqrt(n)). */
(() => {
const { D, H } = JEU;
const BLEU = '#2554c7', VERT = '#157347', ROUGE = '#b42318', ROSE = '#e8836f', JAUNE = '#f59e0b', ENCRE = '#1b2440', GRIS = '#55607a', VIOLET = '#7c3aed';
const BLEU_C = '#c9d8ff', VERT_C = '#a7dcbf';
const MONO = D.MONO;
const HALO = 'stroke="#fff" stroke-width="4" paint-order="stroke" stroke-linejoin="round"';
const virg = (v, d = 3) => String(Math.round(v * 10 ** d) / 10 ** d).replace('.', ',').replace(/^-/, '−');
const tx = (x, y, s, { t = 15, c = ENCRE, g = 700, a = '' } = {}) => D.txt(x, y, s, `font-size="${t}" font-weight="${g}" fill="${c}" ${a}`);
const nb = v => v != null && Number.isFinite(v);

/* encadré de texte dans une scène : lignes = [[texte, couleur?], …] */
function boite(x, y, w, lignes, { bord = ENCRE, fond = '#fff', t = 15, mono = false } = {}) {
  const hh = 14 + lignes.length * (t + 9);
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="12" fill="${fond}" stroke="${bord}" stroke-width="2.2"/>`
    + lignes.map(([s, c], i) => tx(x + w / 2, y + (i + 1) * (t + 9), s, { t, c: c || ENCRE, a: mono ? MONO : '' })).join('') + '</g>';
}

/* panneau « Ton script » : LIGNES = [[étape, 'ligne'], …] (étape −1 : déjà connu) ; CHAMPS = [[étape, nom, valeur], …] */
function fabriqueScript(LIGNES, CHAMPS, titre, sous) {
  return r => {
    const fait = k => k < 0 || r.i > k || (r.i === k && r.repondu);
    const lignes = LIGNES.filter(([k]) => fait(k)).map(([, l]) => l);
    const neuves = LIGNES.filter(([k]) => k >= 0 && r.i === k && r.repondu).length;
    const ch = CHAMPS.filter(([k]) => fait(k)).map(([k, n, v]) => H.champ(n, v, k >= 0 && r.i === k && r.repondu ? 'new' : ''));
    return H.code(lignes, neuves ? lignes.length - 1 : -1) + H.env('data', titre, sous, ch.join(''));
  };
}

/* ---------- loi binomiale du nombre X d'écoles concernées sur 100 (barres, pour DESSINER ; les nombres viennent de R) ---------- */
const RB = APD.repere({ x: 60, y: 62, w: 780, h: 250, de: 5.5, a: 42.5, ymax: 0.11, grad: [10, 15, 20, 25, 30, 35, 40], titre: 'X : écoles concernées sur 100' });
const LB = 780 / 37 * 0.82;
const B = (j, p) => APD.loi.dbinom(j, 100, p);
/* une série de barres, avec l'axe (sauf place 2) ; coul(j) → couleur ou [couleur, clé data-k] ; place : 0 pleine largeur, 1 moitié gauche, 2 moitié droite */
function serie(p, coul, place = 0) {
  const lw = place ? LB / 2 - 0.5 : LB, grp = {};
  for (let j = 6; j <= 42; j++) {
    const c = [].concat(coul(j)), x0 = RB.X(j) - LB / 2 + (place === 2 ? LB / 2 + 0.5 : 0), y0 = RB.Y(B(j, p));
    (grp[c[1] || ''] ??= []).push(`<rect x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${lw.toFixed(1)}" height="${(RB.base - y0).toFixed(1)}" fill="${c[0]}"/>`);
  }
  return (place === 2 ? '' : RB.svg) + Object.entries(grp).map(([k, l]) => k ? `<g data-k="${k}">${l.join('')}</g>` : l.join('')).join('');
}
/* trait du seuil entre k − 1 et k */
const traitSeuil = (k, label, c = ENCRE) => { const x = RB.X(k - 0.5); return `<path d="M${x.toFixed(1)} ${RB.base}V${RB.base - 268}" stroke="${c}" stroke-width="2.5" stroke-dasharray="7 5"/>` + tx(x, RB.base - 276, label, { t: 15, c }); };
const marqueObs = (v, label, p = 0.2) => { const x = RB.X(v), y = RB.Y(B(v, p)) - 10; return `<path d="M${x.toFixed(1)} ${y}l-8 -14h16z" fill="${ENCRE}"/>` + tx(x, y - 20, label, { t: 14, a: HALO }); };
const nomLoi = (p, c, j) => tx(RB.X(j), RB.Y(B(j, p)) - 12, `p = ${virg(p, 1)} : B(100 ; ${virg(p, 1)})`, { t: 14, c, a: HALO });
/* =====================================================================
   m4-n1 · Deux hypothèses, deux erreurs. Source : S5a, partie 1 (écoles : n = 100, p̂ = 0,25, H0 : p = 0,2, H1 : p = 0,3,
   règle p̂ ≥ s ; code : n <- 100, p0 <- 0.2, p1 <- 0.3), partie 2 (H0, H1, D1, D̄1, tableau des quatre cas, α = P(D1 | H0),
   β = P(D̄1 | H1), puissance, α fixé a priori), partie 4 (choix de H0).
   Code : uniquement celui de la source (Dayan, 2026-12-08). La règle, α et β n'y ont pas de code à ce stade : ils sont
   enseignés sur la scène et vérifiés par des QCM ; les valeurs exactes (seuil 28 : α = 0,0342, β = 0,2964, 1 − β = 0,7036 ;
   seuil 26 : α = 0,0875, β = 0,1631) viennent de R (pbinom) et sont calculées par le joueur aux niveaux 2 et 3.
   ===================================================================== */
const PRELUDE1 = 'n <- 100\np0 <- 0.2\np1 <- 0.3';
const EX1 = { a28: 0.0342, a26: 0.0875, b28: 0.2964, d28: 0.7036 };

/* les 100 écoles de l'échantillon, dont 25 concernées (tirage fixe, pour que la scène soit toujours la même) */
const CONCERNEES = (() => { const s = new Set(); let a = 7; while (s.size < 25) { a = (a * 21 + 11) % 100; s.add(a); } return s; })();
const ECOLE = (c, fond) => `<path d="M-13 1L0 -10L13 1V12H-13Z" fill="${fond}" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><rect x="-3" y="4" width="6" height="8" fill="${c}" opacity=".55"/>`;
async function ecoles(S, anim) {
  let h = '';
  for (let i = 0; i < 100; i++) h += `<g data-i="${i}" transform="translate(${74 + (i % 10) * 38} ${46 + Math.floor(i / 10) * 33})">${ECOLE('#7c89a8', '#fff')}</g>`;
  const g = S.dessine(`<g>${h}</g>`);
  const colorer = i => { g.querySelector(`[data-i="${i}"]`).innerHTML = ECOLE(BLEU, '#bfd3ff'); };
  if (!anim) { CONCERNEES.forEach(colorer); return; }
  for (const i of [...CONCERNEES].sort((a, b) => a - b)) { await S.pause(50); colorer(i); }
}
const resumeEcoles = () => `<g>${tx(665, 92, 'Échantillon : n = 100 écoles', { t: 19, g: 800 })}
  <g transform="translate(560 140)">${ECOLE(BLEU, '#bfd3ff')}</g>${tx(584, 146, 'concernées : x_obs = 25', { t: 18, a: 'text-anchor="start"' })}
  <g transform="translate(560 182)">${ECOLE('#7c89a8', '#fff')}</g>${tx(584, 188, 'non concernées : 75', { t: 18, c: GRIS, a: 'text-anchor="start"' })}
  <rect x="500" y="232" width="330" height="70" rx="16" fill="#e9f0ff" stroke="${BLEU}" stroke-width="2.5"/>${tx(665, 276, 'p̂ = 25 / 100 = 0,25', { t: 21, c: BLEU, g: 800 })}
  ${tx(665, 336, 'p, la vraie proportion : inconnue', { t: 16, c: GRIS })}</g>`;

/* l'axe des proportions, avec les deux hypothèses */
const RP = APD.repere({ x: 70, y: 70, w: 760, h: 200, de: 0.1, a: 0.4, ymax: 1, grad: [[0.1, '0,1'], [0.15, '0,15'], [0.2, '0,2'], [0.25, '0,25'], [0.3, '0,3'], [0.35, '0,35'], [0.4, '0,4']], titre: 'proportion p' });
const drapeau = (v, t, c, k) => { const x = RP.X(v), b = RP.base; return `<g data-k="${k}"><path d="M${x} ${b}V${b - 168}" stroke="${c}" stroke-width="3"/><path d="M${x} ${b - 168}h112l-12 15 12 15h-112z" fill="${c}"/>${tx(x + 50, b - 147, t, { t: 15, c: '#fff', g: 800 })}</g>`; };
function axeHyp(S, hyp) {
  const x = RP.X(0.25), b = RP.base;
  return S.dessine(`<g>${RP.svg}${hyp ? drapeau(0.2, 'H₀ : p = 0,2', VERT, 'h0') + drapeau(0.3, 'H₁ : p = 0,3', BLEU, 'h1') : drapeau(0.2, 'p = 0,2 ?', GRIS, 'h0') + drapeau(0.3, 'p = 0,3 ?', GRIS, 'h1')}`
    + `<path d="M${x} ${b - 4}l-11 -20h22z" fill="${ENCRE}"/>${tx(x, b - 32, 'p̂ = 0,25', { t: 16, g: 800 })}</g>`);
}

/* l'axe des X (nombre d'écoles), la région « choisir H1 » X ≥ k et une enquête observée */
function axeX(o = {}) {
  const X = v => 90 + (v - 10) / 30 * 720, y = 250, k = o.k ?? 28;
  let h = `<rect x="${X(k - 0.5)}" y="${y - 150}" width="${X(40) - X(k - 0.5)}" height="150" fill="${BLEU}" opacity=".12"/>`
    + `<rect x="${X(10)}" y="${y - 150}" width="${X(k - 0.5) - X(10)}" height="150" fill="${VERT}" opacity=".07"/>`
    + tx((X(k - 0.5) + X(40)) / 2, y - 160, 'D₁ : choisir H₁', { t: 16, c: BLEU, g: 800 }) + tx((X(10) + X(k - 0.5)) / 2, y - 160, 'D̄₁ : conserver H₀', { t: 16, c: VERT, g: 800 })
    + `<path d="M70 ${y}H830" stroke="${GRIS}" stroke-width="2.5"/>`;
  for (let v = 10; v <= 40; v += 2) h += `<path d="M${X(v)} ${y}v8" stroke="${GRIS}" stroke-width="2"/>` + (v % 4 === 0 || v === 10 || v === 26 || v === 30 ? tx(X(v), y + 28, v, { t: 14, g: 500, c: '#33415f' }) : '');
  h += `<path d="M${X(k - 0.5)} ${y}V${y - 150}" stroke="${ENCRE}" stroke-width="3" stroke-dasharray="7 5"/>` + tx(X(k - 0.5), y + 52, `seuil : X ≥ ${k}`, { t: 15 })
    + tx(450, y + 92, 'X : écoles concernées sur 100', { t: 14, c: GRIS });
  if (nb(o.x)) {
    const choix = o.x >= k, c = choix ? BLEU : VERT;
    h += `<circle cx="${X(o.x)}" cy="${y - 40}" r="13" fill="${c}"/>` + tx(X(o.x), y - 35, o.x, { t: 13, c: '#fff', g: 800 })
      + tx(X(o.x), y - 66, `x_obs = ${o.x} : ${choix ? 'TRUE' : 'FALSE'}`, { t: 15, c, g: 800, a: HALO });
  }
  return h;
}

/* le tableau des quatre cas : vérité (lignes) × décision (colonnes) ; data-k c00 … c11 */
const CASES = {
  c00: ['Erreur de 1re espèce', 'α = P(D₁ | H₀)', 'err'], c01: ['Bonne décision', '1 − α', 'ok'],
  c10: ['Bonne décision', 'puissance 1 − β = P(D₁ | H₁)', 'ok'], c11: ['Erreur de 2de espèce', 'β = P(D̄₁ | H₁)', 'err']
};
const TOUT = ['c00', 'c01', 'c10', 'c11'];
function tableau(o = {}) {
  const TX = [260, 560], TY = [100, 230], TW = 300, TH = 130, rev = o.rev || [], halo = o.halo || [];
  let h = `<rect x="40" y="30" width="820" height="330" rx="18" fill="#fff" stroke="#d6deee" stroke-width="2"/>`
    + tx(150, 62, 'vérité ↓  décision →', { t: 14, c: GRIS }) + tx(410, 72, 'D₁ : choisir H₁', { t: 18, c: BLEU, g: 800 }) + tx(710, 72, 'D̄₁ : conserver H₀', { t: 18, c: VERT, g: 800 })
    + tx(150, 172, 'H₀ vraie', { t: 19, g: 800 }) + tx(150, 302, 'H₁ vraie', { t: 19, g: 800 });
  if (o.col != null) h += `<rect x="${TX[o.col] + 4}" y="36" width="${TW - 8}" height="318" rx="14" fill="#ffd84d" opacity=".3"/>`;
  [0, 1].forEach(li => [0, 1].forEach(co => {
    const k = `c${li}${co}`, [titre, formule, type] = CASES[k], x = TX[co] + 10, y = TY[li] + 8, w = TW - 20, hh = TH - 16, vu = rev.includes(k), err = type === 'err';
    h += `<g data-k="${k}">${halo.includes(k) ? `<rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${hh + 12}" rx="18" fill="#ffd84d" opacity=".75"/>` : ''}`
      + `<rect class="cadre" x="${x}" y="${y}" width="${w}" height="${hh}" rx="14" fill="${vu ? (err ? '#fdebea' : '#e3f6ec') : '#f4f7fc'}" stroke="${vu ? (err ? ROUGE : VERT) : '#c3cde0'}" stroke-width="2.5"/>`
      + (vu ? tx(x + w / 2, y + 40, titre, { t: 18, c: err ? ROUGE : VERT, g: 800 }) + tx(x + w / 2, y + 70, formule, { t: 15 })
          + (o.val?.[k] ? tx(x + w / 2, y + 98, o.val[k], { t: 16, g: 800, a: MONO }) : '')
        : tx(x + w / 2, y + 66, '?', { t: 30, c: '#9aa6bd', g: 800 })) + '</g>';
  }));
  return h;
}

/* la loi du nombre X d'écoles concernées : sous H0 (risque α en rouge) ou sous H1 (β en orange, puissance en bleu) */
function enquetes(monde, k, val) {
  if (monde === 0) {
    return serie(0.2, j => j >= k ? ROUGE : VERT_C) + traitSeuil(k, `règle : X ≥ ${k}`) + nomLoi(0.2, VERT, 20)
      + boite(612, 70, 250, [['si H₀ est vraie'], [nb(val) ? `P(X ≥ ${k}) = ${virg(val, 3)}` : `P(X ≥ ${k}) = ?`, ROUGE]], { t: 14 });
  }
  return serie(0.3, j => j >= k ? BLEU : ROSE) + traitSeuil(k, `règle : X ≥ ${k}`) + nomLoi(0.3, BLEU, 30)
    + tx(RB.X(21), RB.base - 60, 'manquée : β', { t: 15, c: '#c2410c', g: 800 }) + tx(RB.X(36.5), RB.base - 60, 'détectée : 1 − β', { t: 15, c: BLEU, g: 800 })
    + boite(40, 70, 250, [['si H₁ est vraie'], [nb(val?.[0]) ? `β = ${virg(val[0], 3)}` : 'β = ?', '#c2410c'], [nb(val?.[1]) ? `1 − β = ${virg(val[1], 3)}` : '1 − β = ?', BLEU]], { t: 14 });
}

const SCRIPT1 = [[1, '# Les hypothèses'], [1, 'n <- 100'], [1, 'p0 <- 0.2'], [1, 'p1 <- 0.3']];
const CHAMPS1 = [[-1, 'Échantillon', '100 écoles, 25 concernées : p̂ = 0,25'], [1, 'H₀ / H₁', 'p = 0,2 / p = 0,3'], [2, 'Règle', 'X ≥ 28 : D₁ ; sinon D̄₁'],
  [4, 'α (seuil 28)', '0,034'], [5, 'β, puissance', '0,296 ; 0,704'], [7, 'Décision', '25 &lt; 28 : D̄₁']];

JEU.niveau('m4-n1', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE1 },
  description: 'Les 100 écoles de l\'enquête, les deux hypothèses, la règle de décision, le tableau des quatre cas, puis les risques lus sur la loi du nombre d\'écoles concernées',
  astuce: 'Agis sur la scène (boutons, cases du tableau), puis réponds. À droite, ton script se construit.',
  panneau: fabriqueScript(SCRIPT1, CHAMPS1, 'Le test', 'H₀ : p = 0,2 · H₁ : p = 0,3'),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Une enquête porte sur des <b>écoles</b> : chacune est « concernée » ou non (par exemple, équipée d'ordinateurs). Dans toute la population, une proportion <b>p</b> d'écoles est concernée, mais personne ne la connaît.
        <p>On tire <b>100 écoles</b> au hasard : <b>25</b> sont concernées (en bleu). La proportion observée est p̂ = 25 / 100 = 0,25 (« p chapeau » : le chapeau signale une valeur calculée sur l'échantillon, pas la vraie valeur).</p>
        <p>Deux affirmations s'opposent : <b>p = 0,2</b> et <b>p = 0,3</b>. Ta mission : <b>décider</b> entre les deux à partir de ces 100 écoles, et <b>savoir quel risque de te tromper tu prends</b>. C'est le principe de tout <b>test d'hypothèses</b>.</p>`,
      scene: (S, r) => { S.dessine(resumeEcoles()); return ecoles(S, r.anim); } },

    { titre: 'Les deux hypothèses',
      cours: [
        { texte: H.def('Hypothèse nulle H₀ :', 'l\'hypothèse de <b>référence</b>, conservée <b>par défaut</b>.')
            + H.def('Hypothèse alternative H₁ :', 'celle qu\'on ne choisit que si l\'échantillon <b>contredit H₀ assez nettement</b>.')
            + '<p>Elles sont <b>incompatibles</b> (pas vraies ensemble), mais pas forcément <b>complémentaires</b> : p pourrait valoir 0,25. Si l\'on connaissait p, le nombre X d\'écoles concernées sur 100 suivrait une loi binomiale : regarde les deux.</p>',
          faire: 'Compare les deux valeurs de p.', action: { bascule: ['p = 0,2', 'p = 0,3'] },
          apres: '<p>Même avec p = 0,2, une enquête ne donne pas toujours 20 : X <b>fluctue</b>, et 25 reste possible. Trouver 25 ne suffit donc pas, à lui seul, à rejeter p = 0,2. Il faudra mesurer le risque.</p>',
          scene: (S, c) => {
            const p = c.choix === 1 ? 0.3 : 0.2;
            S.dessine(`<g>${serie(p, () => p === 0.3 ? BLEU_C : VERT_C)}${nomLoi(p, p === 0.3 ? BLEU : VERT, p === 0.3 ? 30 : 20)}${marqueObs(25, 'x_obs = 25', p)}`
              + boite(612, 70, 250, [['les enquêtes possibles'], [`si p = ${virg(p, 1)}`, p === 0.3 ? BLEU : VERT]], { t: 14 }) + '</g>');
          } },
        { texte: '<p>Laquelle mettre en H₀ ? Les situations fréquentes :</p><ul><li>une hypothèse à laquelle on <b>tient particulièrement</b> ;</li><li>une hypothèse de <b>prudence</b> ;</li><li>une hypothèse <b>solidement établie</b> ;</li><li>la plus <b>simple</b> à formuler.</li></ul><p>Et toujours <b>avant</b> de regarder les données. Dans R, on écrit la taille de l\'échantillon et les deux valeurs :</p>',
          faire: 'Exécute.', action: { r: 'n <- 100\np0 <- 0.2\np1 <- 0.3', valeurs: ['p0', 'p1'] },
          apres: '<p>p0 pour H₀, p1 pour H₁ : ces noms reviendront dans tout le monde.</p>',
          scene: (S) => axeHyp(S, false) }
      ],
      q: { p: 'Dans l\'enquête, on ne veut abandonner « p = 0,2 » que si les 100 écoles la contredisent nettement. Quelle est H₀ ? (tu peux cliquer sur un drapeau)', o: [
        ['p = 0,2', true, 'C\'est la valeur gardée par défaut, qu\'on n\'abandonne que sur une contradiction nette. H₁ : p = 0,3. Dans ton script : p0 <- 0.2 et p1 <- 0.3.', 'h0'],
        ['p = 0,3', false, 'p = 0,3 est l\'alternative : on ne la choisit que si les données y poussent nettement.', 'h1'],
        ['p̂ = 0,25', false, 'Une hypothèse porte sur la vraie proportion p, inconnue. p̂ = 0,25 est l\'observation : c\'est elle qui servira à trancher.']] },
      scene: (S, r) => axeHyp(S, r.repondu) },

    { titre: 'La règle de décision',
      cours: [
        { texte: '<p>Une <b>grande</b> valeur de p̂ va dans le sens de H₁ (0,3 &gt; 0,2). On fixe donc une règle :</p>'
            + APD.f('choisir H<sub>1</sub> si p̂ ≥ s')
            + '<p>s est le <b>seuil</b>. En nombre d\'écoles, avec k = 100 × s : choisir H₁ si X ≥ k. On note <b>D₁</b> la décision « choisir H₁ » et <b>D̄₁</b> (« D₁ barre ») la décision « conserver H₀ ». Le niveau 2 calculera le seuil ; pour un risque de 5 %, on trouvera <b>k = 28</b> (s = 0,28).</p>',
          faire: 'Place l\'enquête : 25, 28 ou 31 écoles.', action: { bascule: ['25', '28', '31'] },
          apres: c => `<p>${[25, 28, 31][c.choix] >= 28 ? 'X ≥ 28 : D₁, on choisit H₁.' : 'X &lt; 28 : D̄₁, on conserve H₀.'} ${c.choix === 1 ? 'Avec exactement 28 écoles, la règle « ≥ » choisit déjà H₁.' : ''}</p>`,
          scene: (S, c) => S.dessine(`<g>${axeX({ x: c.choix == null ? null : [25, 28, 31][c.choix] })}</g>`) }
      ],
      q: { p: 'Une autre enquête trouve <b>29</b> écoles concernées. Avec la règle X ≥ 28, quelle décision ?', o: [
        ['D₁ : on choisit H₁ (p = 0,3)', true, '29 ≥ 28 : l\'enquête tombe dans la région où l\'on choisit H₁.'],
        ['D̄₁ : on conserve H₀ (p = 0,2)', false, 'On conserve H₀ seulement si X &lt; 28. Ici X = 29.'],
        ['On ne peut pas décider sans connaître p', false, 'C\'est tout l\'intérêt de la règle : elle décide à partir de l\'échantillon seul, avec un risque d\'erreur mesuré.']] },
      scene: (S, r) => S.dessine(`<g>${axeX({ x: r.repondu ? 29 : null })}</g>`) },

    { titre: 'Bonnes et mauvaises décisions',
      cours: [
        { texte: '<p>La vérité (H₀ ou H₁) est inconnue ; la décision (D₁ ou D̄₁) est la nôtre. Deux vérités, deux décisions : <b>quatre cas</b>, deux bons et deux erreurs.</p>',
          faire: 'Clique les quatre cases du tableau.', action: { clic: TOUT },
          apres: c => ({
            c00: '<p>H₀ vraie, et on choisit H₁ : on rejette une hypothèse vraie. <b>Erreur de première espèce</b>.</p>',
            c01: '<p>H₀ vraie, et on la conserve : <b>bonne décision</b>.</p>',
            c10: '<p>H₁ vraie, et on la choisit : <b>bonne décision</b>. On a détecté H₁.</p>',
            c11: '<p>H₁ vraie, mais on conserve H₀ : on manque H₁. <b>Erreur de seconde espèce</b>.</p>'
          }[c.dernier] || '<p>Deux erreurs : rejeter H₀ à tort (première espèce), conserver H₀ à tort (seconde espèce).</p>'),
          scene: (S, c) => S.dessine(`<g>${tableau({ rev: [...(c.vus || [])], halo: c.dernier ? [c.dernier] : [] })}</g>`) }
      ],
      q: { p: 'Dans la réalité, p vaut 0,3, mais la règle conserve p = 0,2. Quelle case ? (tu peux cliquer dans le tableau)', o: [
        ['Erreur de seconde espèce', true, 'Ligne « H₁ vraie », colonne D̄₁ : on a conservé H₀ alors que H₁ était vraie. On a manqué H₁.', 'c11'],
        ['Erreur de première espèce', false, 'La première espèce, c\'est rejeter H₀ alors qu\'elle est vraie (ligne du haut, colonne D₁). Ici H₀ est fausse et on l\'a conservée.', 'c00'],
        ['Bonne décision', false, 'Conserver H₀ n\'est une bonne décision que si H₀ est vraie. Ici p = 0,3 : H₁ est vraie.', 'c01']] },
      scene: (S, r) => S.dessine(`<g>${tableau({ rev: TOUT, halo: r.repondu ? ['c11'] : [] })}</g>`) },

    { titre: 'Le risque α',
      cours: [
        { texte: H.def('Risque de première espèce α :', 'la probabilité de choisir H₁ alors que H₀ est vraie.') + APD.f('α = P(D<sub>1</sub> | H<sub>0</sub>)')
            + '<p>Une probabilité <b>conditionnelle</b> : on se place dans le monde où H₀ est vraie (barres vertes, p = 0,2), et on additionne les barres où la règle choisit H₁.</p>',
          faire: 'Compare les seuils 28 et 26.', action: { bascule: ['seuil 28', 'seuil 26'] },
          apres: '<p>Seuil 28 : α = 0,034 ; seuil 26 : α = 0,0875. Un seuil plus bas rejette H₀ à tort plus souvent.</p>'
            + '<p>α est <b>fixé à l\'avance</b>, avant de voir les données (souvent 5 % ou 10 %) ; on l\'appelle aussi le <b>seuil de significativité</b>. Le niveau 2 en déduira le seuil k avec R.</p>',
          scene: (S, c) => { const k = c.choix === 1 ? 26 : 28; S.dessine(`<g>${enquetes(0, k, c.choix == null ? null : k === 26 ? EX1.a26 : EX1.a28)}</g>`); } }
      ],
      q: { colonne: true, p: 'Pour la règle X ≥ 28, quelles barres additionne-t-on pour obtenir α ?', o: [
        ['Les barres de la loi sous H₀ (p = 0,2), à partir de 28', true, 'α = P(X ≥ 28 | H₀) : le monde où H₀ est vraie, et la décision D₁. R donnera 0,034.'],
        ['Les barres de la loi sous H₁ (p = 0,3), à partir de 28', false, 'C\'est P(D₁ | H₁) : choisir H₁ quand elle est vraie. C\'est la puissance, pas α.'],
        ['Les barres de la loi sous H₀, en dessous de 28', false, 'Sous H₀, X &lt; 28 donne D̄₁ : la bonne décision. Leur somme vaut 1 − α.']] },
      scene: (S, r) => S.dessine(`<g>${enquetes(0, 28, r.repondu ? EX1.a28 : null)}</g>`) },

    { titre: 'Le risque β et la puissance',
      cours: [
        { texte: H.def('Risque de seconde espèce β :', 'la probabilité de conserver H₀ alors que H₁ est vraie.') + APD.f('β = P(D̄<sub>1</sub> | H<sub>1</sub>)')
            + H.def('Puissance :', 'la probabilité de choisir H₁ quand elle est vraie, c\'est-à-dire de la <b>détecter</b>.') + APD.f('1 − β = P(D<sub>1</sub> | H<sub>1</sub>)')
            + '<p>Dans le monde où H₁ est vraie (p = 0,3), soit on la détecte, soit on la manque : les deux font 1.</p>',
          faire: 'Montre les deux parts.', action: { bascule: ['manquée', 'détectée'] },
          apres: '<p>Si p vaut vraiment 0,3, la règle X ≥ 28 manque H₁ avec une probabilité β = 0,296 et la détecte avec 1 − β = 0,704 : β est bien plus grand que α.</p>',
          scene: (S, c) => S.dessine(`<g>${enquetes(1, 28, c.fait ? [EX1.b28, EX1.d28] : [c.choix === 0 ? EX1.b28 : null, c.choix === 1 ? EX1.d28 : null])}</g>`) }
      ],
      q: { p: 'Avec une autre règle, X ≥ 26, on trouve β = 0,163. Que vaut la puissance ?', o: [
        ['0,837', true, 'La puissance complète β à 1 : 1 − 0,163 = 0,837.'],
        ['0,163', false, '0,163 est β, le risque de manquer H₁. La puissance est l\'autre part : 1 − β.'],
        ['0,9125', false, '0,9125 = 1 − α pour le seuil 26 : la probabilité de conserver H₀ quand elle est vraie, pas la puissance.']] },
      scene: (S, r) => S.dessine(`<g>${enquetes(1, 26, r.repondu ? [0.1631, 0.8369] : null)}</g>`) },

    { titre: 'Qui fixe quoi ?',
      cours: [
        { texte: '<p>Les deux risques ne se traitent pas de la même façon.</p>',
          faire: 'Regarde les deux risques.', action: { bascule: ['α : fixé avant', 'β : évalué après'] },
          apres: ['<p><b>α est fixé a priori</b>, avant de voir les données (5 % ou 10 %) ; on en déduit le seuil (niveau 2). On <b>protège H₀</b> : on ne l\'abandonne qu\'avec un risque d\'erreur choisi soi-même.</p>',
            '<p><b>β est évalué ensuite</b>, une fois la règle fixée, pour savoir ce qu\'elle détecte : c\'est la puissance (niveau 3).</p>'],
          scene: (S, c) => S.dessine(`<g>${tableau({ rev: TOUT, halo: c.choix === 1 ? ['c11'] : c.choix === 0 ? ['c00'] : [] })}</g>`) }
      ],
      q: { p: 'Dans quel ordre mène-t-on un test ?', colonne: true, o: [
        ['On fixe α, on en déduit le seuil, on évalue β, puis on regarde l\'échantillon', true, 'Tout est décidé avant de regarder p̂ : α d\'abord, le seuil ensuite (niveau 2), β pour savoir ce que la règle détecte (niveau 3), et l\'observation en dernier.'],
        ['On regarde p̂, puis on choisit α', false, 'Choisir α (donc le seuil) après avoir vu p̂ permettrait d\'obtenir la conclusion voulue : le risque ne voudrait plus rien dire.'],
        ['On fixe β, puis on évalue α', false, 'C\'est l\'inverse : α est fixé a priori, β est évalué ensuite.']] },
      scene: (S) => S.dessine(`<g>${tableau({ rev: TOUT, val: { c00: 'fixé avant', c11: 'évalué après' } })}</g>`) },

    { titre: 'Notre décision',
      cours: [
        { texte: '<p>Retour à l\'enquête : 25 écoles concernées, règle X ≥ 28. 25 &lt; 28 : la décision est D̄₁, on <b>conserve H₀</b>.</p>',
          faire: 'Applique la décision au tableau.', action: { bouton: 'Appliquer la décision' },
          apres: '<p>Une fois la décision prise, une seule colonne du tableau compte : on a conservé H₀, donc la seule erreur possible est de <b>seconde espèce</b>, de risque β ≈ 0,3.</p>',
          async scene(S, c) {
            const g = S.dessine(`<g>${tableau({ rev: TOUT, col: c.anim || c.fait ? 1 : null, val: { c11: 'β = 0,296' } })}</g>`);
            if (c.anim) await S.apparait(g, 500);
          } },
        { texte: H.def('Conserver H₀', 'veut dire : l\'échantillon ne la contredit pas assez nettement, au risque α choisi. Cela <b>ne prouve pas</b> que H₀ est vraie.')
            + '<p>Avec β ≈ 0,3, même si p valait 0,3, la règle conserverait H₀ presque une fois sur trois.</p>',
          scene: (S) => S.dessine(`<g>${tableau({ rev: TOUT, col: 1, halo: ['c11'], val: { c11: 'β = 0,296' } })}</g>`) }
      ],
      q: { p: 'Comment rédiger la conclusion de l\'enquête ?', colonne: true, o: [
        ['Au risque 5 %, l\'échantillon ne permet pas de rejeter p = 0,2 ; si p vaut 0,3, cette décision se trompe avec un risque β ≈ 0,3', true, 'On dit ce que les données permettent, et le risque de la décision prise (seconde espèce), sans prétendre avoir démontré H₀.'],
        ['Nous avons prouvé que p = 0,2', false, 'Conserver H₀ ne la prouve pas : même avec p = 0,3, la règle conserverait H₀ presque une fois sur trois.'],
        ['On a pu commettre une erreur de première espèce, de risque α', false, 'α concerne la colonne D₁, où l\'on rejette H₀. Nous l\'avons conservée : l\'erreur possible est de seconde espèce.']] },
      async scene(S, r) {
        S.dessine(`<g>${tableau({ rev: TOUT, col: 1, val: { c11: 'β = 0,296' } })}</g>`);
        if (!r.repondu) return;
        const t = S.dessine(APD.tampon(710, 375, '≠ H₀ PROUVÉE', ROUGE));
        if (r.anim) await S.apparait(t, 400);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais poser un test, sa règle de décision, et dire quel risque prend ta décision.'
        + H.cle('un test choisit entre <b>H₀</b> (la référence, conservée par défaut ; <code>p0 &lt;- 0.2</code>) et <b>H₁</b> (<code>p1 &lt;- 0.3</code>), avec une règle « choisir H₁ si X ≥ k » (D₁ ; sinon D̄₁). '
          + 'Deux erreurs : <b>α = P(D₁ | H₀)</b>, fixé à l\'avance, et <b>β = P(D̄₁ | H₁)</b>, évalué ensuite ; la <b>puissance</b> vaut 1 − β. '
          + 'Seuil 28 : α = 0,034, β = 0,296, 1 − β = 0,704. Conserver H₀ ne prouve pas H₀.'),
      scene: (S) => S.dessine(`<g>${tableau({ rev: TOUT, val: { c00: 'α = 0,034', c11: 'β = 0,296', c10: '0,704' } })}</g>`) }
  ]
});

/* =====================================================================
   m4-n2 · Le seuil, calculé par R. Source : S5a, partie 1 (code : n, p0, p1, threshold_for_alpha, s_005, s_010 ;
   0,28 pour 5 %, 0,26 pour 10 % ; décision 0,25 < 0,28 et < 0,26), partie 3 (statistique décisionnelle, région critique ;
   code : set.seed(123), x <- rnorm(20, mean=0.4, sd=1), t_obs <- mean(x) : 0,5416238).
   Code : uniquement celui de la source. Les risques d'un seuil (alpha(k) = P(X >= k | H0) : 24 → 0,1891 ; 25 → 0,1314 ;
   26 → 0,0875 ; 27 → 0,0558 ; 28 → 0,0342 ; 29 → 0,0200 ; 30 → 0,0112, calculés avec pbinom dans R) n'ont pas de ligne
   à eux dans la source : ils sont montrés sur la scène ; le joueur les calcule dans la fonction threshold_for_alpha.
   Pièges : threshold_for_alpha(5) = 0 ; (0.90) = 0,16 ; boucle n:0 → 1 ; >= alpha → 0 ; sans lower.tail → 0.
   ===================================================================== */
const TFA = 'threshold_for_alpha <- function(alpha, n=100, p0=0.2) {\n  for (k in 0:n) {\n    if (pbinom(k - 1, size=n, prob=p0, lower.tail=FALSE) <= alpha) {\n      return(k/n)\n    }\n  }\n  return(1)\n}';
const PRELUDE2 = 'n <- 100\np0 <- 0.2\np1 <- 0.3\n' + TFA;
const ALPHAK = { 24: 0.1891, 25: 0.1314, 26: 0.0875, 27: 0.0558, 28: 0.0342, 29: 0.0200, 30: 0.0112 };

/* les 20 valeurs de rnorm(20, mean = 0.4, sd = 1) après set.seed(123), arrondies pour le dessin */
const X20 = [-0.16, 0.17, 1.959, 0.471, 0.529, 2.115, 0.861, -0.865, -0.287, -0.046, 1.624, 0.76, 0.801, 0.511, -0.156, 2.187, 0.898, -1.567, 1.101, -0.073];
function nuage20(moy) {
  const R = APD.repere({ x: 60, y: 120, w: 780, h: 160, de: -2.5, a: 3, ymax: 1, grad: [-2, -1, 0, 1, 2, 3], titre: 'les 20 valeurs de x' });
  const pile = {};
  let h = R.svg + tx(450, 70, 'un échantillon de 20 nombres…', { t: 16 });
  X20.forEach(v => { const b = Math.round(v * 4); pile[b] = (pile[b] || 0) + 1; h += `<circle cx="${R.X(v).toFixed(1)}" cy="${R.base - 10 - (pile[b] - 1) * 17}" r="7.5" fill="${BLEU_C}" stroke="${BLEU}" stroke-width="2"/>`; });
  if (nb(moy)) h += R.marque(moy, { label: `…résumé par un seul : t_obs = ${virg(moy, 4)}`, couleur: ROUGE, haut: 130, pointille: false, ep: 3.5 });
  return h;
}
/* deux axes alignés : la proportion p̂ et le nombre X ; la région critique en bleu */
function deuxAxes(cas) {
  const X = v => 90 + (v - 10) / 30 * 720;
  let h = `<path d="M70 150H830M70 290H830" stroke="${GRIS}" stroke-width="2.5"/>`
    + tx(70, 112, 'statistique p̂ (proportion)', { t: 16, a: 'text-anchor="start"', c: cas === 1 ? GRIS : ENCRE }) + tx(70, 252, 'statistique X (nombre d\'écoles)', { t: 16, a: 'text-anchor="start"', c: cas === 0 ? GRIS : ENCRE });
  for (let v = 10; v <= 40; v += 5) h += `<path d="M${X(v)} 150v8M${X(v)} 290v8" stroke="${GRIS}" stroke-width="2"/>` + tx(X(v), 178, `0,${v}`, { t: 14, g: 500, c: '#33415f' }) + tx(X(v), 318, v, { t: 14, g: 500, c: '#33415f' });
  h += `<rect x="${X(28)}" y="138" width="${X(40) - X(28)}" height="12" fill="${BLEU}" opacity="${cas === 1 ? 0.2 : 0.5}"/><rect x="${X(28)}" y="278" width="${X(40) - X(28)}" height="12" fill="${BLEU}" opacity="${cas === 0 ? 0.2 : 0.5}"/>`
    + `<path d="M${X(28)} 130V300" stroke="${BLEU}" stroke-width="3" stroke-dasharray="7 5"/>`
    + tx(X(34), 128, 'I_W : p̂ ≥ 0,28', { t: 15, c: BLEU, g: 800 }) + tx(X(34), 268, 'I_W : X ≥ 28', { t: 15, c: BLEU, g: 800 })
    + tx(X(19), 128, 'on conserve H₀', { t: 15, c: VERT }) + tx(X(19), 268, 'on conserve H₀', { t: 15, c: VERT })
    + tx(450, 360, 'même règle, deux écritures : X = 100 × p̂ et k = 100 × s', { t: 15, c: GRIS });
  return h;
}
/* le risque d'un seuil k : barres sous H0, région X ≥ k en rouge ; exclu : barre barrée */
function risqueSeuil(k, val, o = {}) {
  let h = serie(0.2, j => j >= k ? ROUGE : VERT_C) + traitSeuil(k, o.label || `région critique : X ≥ ${k}`) + nomLoi(0.2, VERT, 20);
  if (o.exclu != null) { const x = RB.X(o.exclu), y = RB.Y(B(o.exclu, 0.2)); h += `<path d="M${x - 11} ${y - 6}L${x + 11} ${RB.base - 4}M${x + 11} ${y - 6}L${x - 11} ${RB.base - 4}" stroke="${ENCRE}" stroke-width="3"/>` + tx(x - 14, y - 14, `${o.exclu} : exclu`, { t: 14, a: `text-anchor="end" ${HALO}` }); }
  return h + boite(612, 70, 250, [[o.titre || `α(${k}) = P(X ≥ ${k} | H₀)`], [nb(val) ? `= ${virg(val, 4)}` : '= ?', ROUGE]], { t: 14 });
}
/* tableau des risques α(k) ; lim : limite ; hl : ligne retenue ; montre : valeurs affichées */
function tableK(o = {}) {
  const cols = [110, 250, 450, 640, 790], lim = o.lim ?? 0.05;
  let h = `<rect x="30" y="16" width="840" height="368" rx="18" fill="#fff" stroke="#d6deee" stroke-width="2"/>`
    + ['seuil k', 's = k / 100', 'α(k) = P(X ≥ k | H₀)', 'α(k) ≤ 0,05 ?', 'α(k) ≤ 0,10 ?'].map((e, j) => tx(cols[j], 50, e, { t: 15, c: GRIS })).join('');
  [24, 25, 26, 27, 28, 29, 30].forEach((k, i) => {
    const y = 64 + i * 44, hl = o.hl === k, a = ALPHAK[k];
    const cell = (v, ok, j) => tx(cols[j], y + 26, v, { t: 16, c: ok == null ? ENCRE : ok ? VERT : ROUGE, g: 700 });
    h += `<g data-k="k${k}"><rect class="cadre" x="44" y="${y}" width="812" height="38" rx="10" fill="${hl ? '#e3f6ec' : i % 2 ? '#f7f9fd' : '#fff'}" stroke="${hl ? VERT : '#e3e8f2'}" stroke-width="${hl ? 3 : 1.5}"/>`
      + cell(k, null, 0) + cell(`0,${k}`, null, 1)
      + (o.montre ? cell(virg(a, 4), null, 2) + cell(a <= 0.05 ? 'oui' : 'non', a <= 0.05, 3) + cell(a <= 0.1 ? 'oui' : 'non', a <= 0.1, 4) : cell('?', null, 2)) + '</g>';
  });
  return h;
}

const SCRIPT2 = [
  [-1, '# Les hypothèses (déjà connu)'], [-1, 'n <- 100'], [-1, 'p0 <- 0.2'], [-1, 'p1 <- 0.3'],
  [1, '# 1. Une statistique décisionnelle'], [1, 'set.seed(123)'], [1, 'x <- rnorm(20, mean=0.4, sd=1)'], [1, 't_obs <- mean(x)'],
  [4, '# 2. Le plus petit seuil s = k/n tel que P(X >= k | H0) <= alpha'], ...TFA.split('\n').map(l => [4, l]), [4, 's_005 <- threshold_for_alpha(0.05, n, p0)'],
  [6, '# 3. Pour alpha = 10 %'], [6, 's_010 <- threshold_for_alpha(0.10, n, p0)']
];
const CHAMPS2 = [[-1, 'H₀, observé', 'p = 0,2 ; p̂ = 0,25'], [1, 'Région critique', 'X ≥ k (p̂ ≥ s)'], [2, 'α(26)', '0,0875'], [3, 'k* pour 5 %, 10 %', '28 ; 26'],
  [4, 's_005', '0,28'], [5, 'Risque réel (k = 28)', '0,0342'], [6, 's_010 ; décision', '0,26 ; 0,25 sous les deux seuils : H₀ conservée']];

/* parcours de la boucle : k de 24 à 28, on s'arrête au premier risque ≤ 0,05 */
async function balayage(S, anim) {
  if (!anim) { S.dessine(`<g>${tableK({ montre: true, hl: 28 })}</g>`); return; }
  const g = S.dessine(`<g>${tableK({ montre: false })}</g>`);
  for (const k of [24, 25, 26, 27, 28]) { await S.pause(650); g.innerHTML = tableK({ montre: true, hl: k }); }
}

JEU.niveau('m4-n2', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE2 },
  description: 'La loi binomiale du nombre d\'écoles concernées si H0 est vraie, en barres, avec la région critique X ≥ k et son risque, puis le tableau des risques et la boucle qui trouve le seuil',
  astuce: 'Barres vertes : les valeurs de X si H₀ est vraie ; en rouge, la région critique, où l\'on choisit H₁. Choisis le code dans les menus : il tourne pour de vrai.',
  panneau: fabriqueScript(SCRIPT2, CHAMPS2, 'Le test', 'H₀ : p = 0,2 · H₁ : p = 0,3 · règle X ≥ k'),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Au niveau 1, la règle « choisir H₁ si X ≥ 28 » était donnée toute faite. D'où vient ce 28 ?
        <p>Ta mission : <b>calculer le seuil avec R</b>. On veut le plus petit seuil dont le risque α (rejeter H₀ à tort) reste sous la limite choisie : 5 %, puis 10 %. Tu écriras la fonction <code>threshold_for_alpha</code>, qui cherche ce seuil avec une <b>boucle</b>, puis tu décideras pour les 25 écoles.</p>
        <p>Les barres montrent ce que donneraient 100 écoles si H₀ (p = 0,2) était vraie : c'est l'outil qui fixe le seuil.</p>`,
      async scene(S, r) {
        const g = S.dessine(`<g>${serie(0.2, () => VERT_C)}${nomLoi(0.2, VERT, 20)}${marqueObs(25, 'x_obs = 25')}${boite(612, 70, 250, [['règle : H₁ si X ≥ k'], ['k = ?', ROUGE]], { t: 15 })}</g>`);
        if (r.anim) await S.apparait(g, 600);
      } },

    { titre: 'Résumer, puis découper',
      cours: [
        { texte: '<p>L\'échantillon complet, ce sont n nombres : un point de ℝⁿ, impossible à dessiner. On le résume par <b>un seul nombre</b>, la <b>statistique décisionnelle</b> t(X), et c\'est sur elle qu\'on décide. Pour les écoles : X (ou p̂ = X / n). Pour un échantillon de mesures, souvent la moyenne :</p>',
          faire: 'Exécute.', action: { r: 'set.seed(123)\nx <- rnorm(20, mean=0.4, sd=1)\nt_obs <- mean(x)\nt_obs', valeurs: ['t_obs'] },
          apres: '<p>20 nombres résumés par un seul : t_obs = 0,5416. C\'est ce nombre qu\'on comparerait à la région critique.</p>',
          scene: (S, c) => S.dessine(`<g>${nuage20(c.fait ? (c.R.t_obs ?? 0.5416238) : null)}</g>`) },
        { texte: H.def('Région critique :', 'l\'ensemble des valeurs de la statistique qui font <b>choisir H₁</b> ; notée W pour l\'échantillon, I<sub>W</sub> pour la statistique.')
            + APD.f('D<sub>1</sub> si t(X) ∈ I<sub>W</sub>') + APD.f('α = P(t(X) ∈ I<sub>W</sub> | H<sub>0</sub>)') + APD.f('β = P(t(X) ∉ I<sub>W</sub> | H<sub>1</sub>)'),
          faire: 'Compare les deux écritures.', action: { bascule: ['avec p̂', 'avec X'] },
          apres: ['<p>Sur la proportion : I<sub>W</sub> = { p̂ ≥ 0,28 }.</p>', '<p>Sur le nombre d\'écoles : I<sub>W</sub> = { X ≥ 28 }. C\'est la même région : X = 100 × p̂.</p>'],
          scene: (S, c) => S.dessine(`<g>${deuxAxes(c.choix)}</g>`) }
      ],
      q: { p: 'Avec la règle « choisir H₁ si p̂ ≥ 0,26 », quelle est la région critique, en nombre d\'écoles sur 100 ?', o: [
        ['X ≥ 26', true, '26 écoles sur 100, c\'est une proportion de 0,26 : k = 100 × 0,26 = 26.'],
        ['X ≥ 0,26', false, 'X compte des écoles : un entier entre 0 et 100. Le seuil en écoles est k = 100 × s = 26.'],
        ['X &lt; 26', false, 'Ce sont les valeurs où l\'on conserve H₀ (W̄). La région critique contient celles qui font choisir H₁.']] },
      scene: (S) => S.dessine(`<g>${deuxAxes(null)}</g>`) },

    { titre: 'Le risque d\'un seuil',
      cours: [
        { texte: '<p>Si H₀ est vraie, X suit la loi binomiale B(100 ; 0,2) : ce sont les barres. Avec le seuil k, on choisit H₁ à tort pour <b>chaque</b> valeur à partir de k. Le risque du seuil est la somme de ces barres :</p>'
            + APD.f('α(k) = P(X ≥ k | H<sub>0</sub>)'),
          faire: 'Essaie les seuils 27, 28 et 29.', action: { bascule: ['k = 27', 'k = 28', 'k = 29'] },
          apres: '<p>27 : 0,0558 ; 28 : 0,0342 ; 29 : 0,0200. Monter le seuil retire des barres : <b>α(k) diminue quand k augmente</b>.</p>',
          scene: (S, c) => { const k = [27, 28, 29][c.choix ?? 0]; S.dessine(`<g>${risqueSeuil(k, c.choix == null ? null : ALPHAK[k])}</g>`); } },
        { texte: '<p>Dans R, ce risque s\'écrit <code>pbinom(k - 1, size=n, prob=p0, lower.tail=FALSE)</code>. Rappel : <code>pbinom(q, size, prob)</code> donne P(X ≤ q) ; avec <code>lower.tail=FALSE</code>, l\'aire à droite, P(X &gt; q), <b>strictement</b> au-dessus de q. X est un entier : « X &gt; k − 1 », c\'est « X ≥ k ».</p>',
          faire: 'Compare q = k − 1 et q = k, pour k = 28.', action: { bascule: ['q = 27 (k − 1)', 'q = 28 (k)'] },
          apres: ['<p>P(X &gt; 27) = P(X ≥ 28) = 0,0342 : le risque du seuil 28.</p>', '<p>P(X &gt; 28) = P(X ≥ 29) = 0,0200 : un cran trop haut, la barre 28 est oubliée.</p>'],
          scene: (S, c) => { const q = c.choix === 1 ? 28 : 27; S.dessine(`<g>${risqueSeuil(q + 1, c.choix == null ? null : ALPHAK[q + 1], { exclu: q, label: `X &gt; ${q}, c'est X ≥ ${q + 1}`, titre: `pbinom(${q}, …, lower.tail=FALSE)` })}</g>`); } }
      ],
      q: { colonne: true, p: 'Le risque du seuil k s\'écrit <code>pbinom(k - 1, size=n, prob=p0, lower.tail=FALSE)</code>. Que donnerait <code>pbinom(k, size=n, prob=p0, lower.tail=FALSE)</code> pour k = 26 ?', o: [
        ['P(X ≥ 27) = 0,0558 : la barre 26 est oubliée', true, 'lower.tail=FALSE donne P(X &gt; q) : avec q = 26, c\'est X ≥ 27. Le bon risque du seuil 26 est 0,0875.'],
        ['P(X ≥ 26) = 0,0875, le même résultat', false, 'P(X &gt; 26) ne contient pas X = 26 : c\'est pour cela qu\'on écrit k − 1.'],
        ['P(X ≤ 26), la probabilité de conserver H₀', false, 'Avec lower.tail=FALSE, pbinom donne l\'aire à droite, pas à gauche.']] },
      scene: (S, r) => S.dessine(`<g>${risqueSeuil(27, r.repondu ? ALPHAK[27] : null, { exclu: 26, label: 'X &gt; 26, c\'est X ≥ 27', titre: 'pbinom(26, …, lower.tail=FALSE)' })}</g>`) },

    { titre: 'Le plus petit seuil qui passe',
      cours: [
        { texte: '<p>On veut α(k) ≤ α, la limite fixée à l\'avance. Voici les risques de plusieurs seuils, calculés par R :</p>',
          faire: 'Affiche les risques.', action: { bouton: 'Calculer les risques' },
          apres: '<p>Parmi les seuils qui passent sous la limite, on prend le <b>plus petit</b> : c\'est lui qui garde la meilleure chance de détecter H₁.</p>'
            + APD.f('k* = min { k : α(k) ≤ α }')
            + '<p>Pour α = 5 % : α(27) = 0,0558 dépasse, α(28) = 0,0342 passe. k* = 28, d\'où s = 0,28.</p>',
          async scene(S, c) { const g = S.dessine(`<g>${tableK({ montre: c.anim || c.fait, hl: c.anim || c.fait ? 28 : null })}</g>`); if (c.anim) await S.apparait(g, 500); } }
      ],
      q: { p: 'Pour <b>α = 10 %</b>, quel est le seuil k* ? (tu peux cliquer dans le tableau)', o: [
        ['k* = 26', true, 'α(25) = 0,1314 dépasse 0,10 ; α(26) = 0,0875 passe dessous. k* = 26, s = 0,26.', 'k26'],
        ['k* = 25', false, 'α(25) = 0,1314 est plus grand que 0,10 : ce seuil rejetterait H₀ à tort plus de 10 fois sur 100.', 'k25'],
        ['k* = 28', false, '28 passe aussi, mais 26 est plus petit : il détecte mieux H₁. On prend le premier seuil qui passe.', 'k28']] },
      scene: (S, r) => S.dessine(`<g>${tableK({ montre: true, hl: r.repondu ? 26 : null })}</g>`) },

    { titre: 'La boucle qui cherche',
      cours: [
        { texte: '<p>Pour trouver ce premier k, R essaie k = 0, 1, 2, … <b>dans l\'ordre</b> et regarde si le risque passe sous α. Rappel : <code>for (k in 0:n)</code> répète pour chaque k ; dans une fonction, <code>return()</code> rend une valeur et <b>arrête tout</b>, boucle comprise. Si aucun k ne passe, la fonction rend 1.</p>',
          faire: 'Lance la recherche pour α = 5 %.', action: { bouton: 'Lancer la boucle' },
          apres: '<p>24, 25, 26, 27 : risque au-dessus de 0,05. 28 : 0,0342 ≤ 0,05, la fonction s\'arrête et rend k/n = 0,28.</p>',
          scene: (S, c) => balayage(S, c.anim) }
      ],
      q: { p: 'Complète la fonction qui rend le seuil s pour un risque alpha, puis appelle-la pour <b>α = 5 %</b>.', r: {
        depart: 'threshold_for_alpha <- function(alpha, n=100, p0=0.2) {\n  ___ {\n    if (___) {\n      return(___)\n    }\n  }\n  return(1)\n}\ns_005 <- threshold_for_alpha(0.05, n, p0)\ns_005',
        choix: [
          ['for (k in 0:n)', ['for (k in n:0)', 'La boucle descendrait de 100 à 0 : le premier k qui passe serait 100, le plus grand. R rend 1.'], ['for (k in 0:alpha)', '0:alpha vaut 0:0.05, c\'est-à-dire seulement 0 : un seul essai, qui ne passe pas. R rend 1.']],
          ['pbinom(k - 1, size=n, prob=p0, lower.tail=FALSE) <= alpha',
            ['pbinom(k - 1, size=n, prob=p0, lower.tail=FALSE) >= alpha', 'On cherche un risque au plus égal à α. Avec >=, k = 0 passe tout de suite (risque 1) : R rend 0.'],
            ['pbinom(k - 1, size=n, prob=p0) <= alpha', 'Sans lower.tail=FALSE, c\'est P(X ≤ k − 1), l\'aire à gauche : elle vaut 0 pour k = 0, R rend 0.']],
          ['k/n', ['k', 'La fonction doit rendre le seuil en proportion, s = 0,28, pas 28 écoles.'], ['alpha', 'On veut le seuil, pas le risque : R rendrait 0,05.']]
        ],
        indices: ['Essayer k de 0 à n dans l\'ordre ; rendre le premier dont le risque P(X ≥ k | H₀) est au plus α.', 'Le risque de k s\'écrit avec k − 1 et lower.tail=FALSE ; le seuil se rend en proportion.'],
        valeurs: ['s_005'],
        ex: 's_005 = 0,28 : le seuil du niveau 1, retrouvé par R.' } },
      scene: (S, r) => S.dessine(`<g>${nb(r.R.s_005) && r.R.s_005 >= 0.1 && r.R.s_005 <= 0.4 ? risqueSeuil(Math.round(r.R.s_005 * 100), ALPHAK[Math.round(r.R.s_005 * 100)] ?? null, { label: `s = ${virg(r.R.s_005, 2)}` }) : tableK({ montre: true, hl: r.repondu ? 28 : null })}</g>`) },

    { titre: 'Le risque réel',
      cours: [
        { texte: '<p>On a visé α = 5 % et trouvé k = 28. Quel risque prend-on vraiment ?</p>',
          faire: 'Affiche le risque du seuil 28.', action: { bouton: 'Afficher' },
          apres: '<p>Le risque réel est <b>0,034</b>, pas 0,05. La loi binomiale est <b>discrète</b> : α(k) saute d\'une valeur à l\'autre (0,0558 pour 27, 0,0342 pour 28) et ne tombe jamais pile sur 5 %. On prend le premier seuil qui passe sous la limite.</p>',
          async scene(S, c) { const g = S.dessine(`<g>${risqueSeuil(28, c.anim || c.fait ? ALPHAK[28] : null, { titre: 'risque réel du seuil 28' })}</g>`); if (c.anim) await S.apparait(g, 400); } }
      ],
      q: { p: 'Avec la règle X ≥ 28, quelle est la probabilité de rejeter H₀ alors qu\'elle est vraie ?', o: [
        ['0,034', true, 'C\'est α(28), calculé par R : 0,03415. Il est sous la limite de 5 %, sans l\'atteindre.'],
        ['0,05 exactement', false, '0,05 est la limite qu\'on s\'est fixée. Le vrai risque du seuil choisi est α(28) = 0,034 : la loi discrète ne permet pas d\'obtenir exactement 5 %.'],
        ['0,0558', false, '0,0558 est le risque du seuil 27, écarté parce qu\'il dépasse 5 %.']] },
      scene: (S) => S.dessine(`<g>${risqueSeuil(28, ALPHAK[28], { titre: 'risque réel du seuil 28' })}</g>`) },

    { titre: 'Décider',
      cours: [
        { texte: '<p>Les seuils sont calculés avant de regarder l\'échantillon. La fonction <code>threshold_for_alpha</code> est déjà dans ton script.</p>',
          faire: 'Exécute.', action: { r: 's_005 <- threshold_for_alpha(0.05, n, p0)\ns_005', valeurs: ['s_005'] },
          apres: '<p>s = 0,28 pour α = 5 %. Seulement maintenant, on regarde l\'échantillon : p̂ = 0,25 &lt; 0,28, on <b>conserve H₀</b>.</p>',
          scene: (S) => S.dessine(`<g>${serie(0.2, j => j >= 28 ? ROUGE : VERT_C)}${traitSeuil(28, 's = 0,28')}${marqueObs(25, 'x_obs = 25 : p̂ = 0,25')}</g>`) }
      ],
      q: { p: 'Calcule le seuil pour <b>α = 10 %</b>.', r: {
        depart: '# threshold_for_alpha est définie plus haut dans ton script\ns_010 <- threshold_for_alpha(___, n, p0)\ns_010',
        choix: [
          ['0.10', ['10', 'Un risque s\'écrit en proportion : 10 % = 0.10. Avec 10, k = 0 passe déjà (risque 1 ≤ 10) : s = 0, on rejetterait toujours.'], ['0.90', '0,90 = 1 − α. Avec 0.90, la boucle s\'arrête à k = 16 : s = 0,16, on rejetterait H₀ presque toujours.']]
        ],
        indices: ['α = 10 % s\'écrit 0.10.'],
        valeurs: ['s_010'],
        ex: 's_010 = 0,26. p̂ = 0,25 est sous 0,28 et sous 0,26 : à 5 % comme à 10 %, on conserve H₀.' } },
      async scene(S, r) {
        const k = Math.round((r.R.s_010 ?? 0.26) * 100);
        S.dessine(`<g>${serie(0.2, j => j >= k ? ROUGE : VERT_C)}${k >= 6 && k <= 42 ? traitSeuil(k, `s = ${virg(k / 100, 2)}`) : ''}${marqueObs(25, 'p̂ = 0,25')}</g>`);
        if (!r.repondu) return;
        const t = S.dessine(APD.tampon(700, 190, 'H₀ CONSERVÉE', VERT));
        if (r.anim) await S.apparait(t, 400);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais d\'où vient le seuil 0,28, et tu sais le faire calculer par R.'
        + H.cle('le seuil se calcule avec la <b>loi de la statistique sous H₀</b>. Risque du seuil k : <code>pbinom(k - 1, size=n, prob=p0, lower.tail=FALSE)</code> = P(X ≥ k | H₀) '
          + '(k − 1, car lower.tail=FALSE donne P(X &gt; q) ; prob = p0, la valeur de H₀). On prend le <b>plus petit k</b> tel que ce risque ≤ α : <code>threshold_for_alpha</code>, '
          + 'boucle <code>for (k in 0:n)</code> et <code>return(k/n)</code> ; <code>s_005 &lt;- threshold_for_alpha(0.05, n, p0)</code> = 0,28, <code>s_010</code> = 0,26. Le risque réel (0,034) reste sous α : la loi est discrète. '
          + 'p̂ = 0,25 est sous les deux seuils : on conserve H₀.'),
      scene: (S) => S.dessine(`<g>${serie(0.2, j => j >= 28 ? ROUGE : VERT_C)}${traitSeuil(28, 's = 0,28')}${marqueObs(25, 'p̂ = 0,25')}${APD.tampon(700, 190, 'H₀ CONSERVÉE', VERT)}</g>`) }
  ]
});

/* =====================================================================
   m4-n3 · La puissance. Source : S5a, partie 1 (code : s <- 0.28 ; k <- ceiling(n*s) ; alpha_exact, beta_exact, 1 - beta_exact),
   partie 2 (beta, puissance), partie 4 (remarques sur les risques ; ajuster alpha ou n ; code : compute_power et
   t(sapply(c(25, 50, 100, 200, 500), compute_power))).
   Code : uniquement celui de la source, avec son ceiling : 100*0.28 vaut 28.000000000000004 en machine, ceiling donne 29,
   et la cellule affiche alpha_exact = 0,02002021, beta_exact = 0,3767782, 1 - beta_exact = 0,6232218 (risques du seuil 29) ;
   pour le seuil 0,28 (k = 28), beta = 0,2963662 (texte de la source : 0,296). Le piège est montré sur cette ligne (étape 3).
   R : k = 26 / 28 / 29 / 30 : alpha 0,0875 / 0,0342 / 0,0200 / 0,0112, beta 0,1631 / 0,2964 / 0,3768 / 0,4623 ;
   compute_power : 0,3230719 ; 0,4308216 ; 0,7036338 ; 0,9494082 ; 0,9997146 (seuils 0,36 ; 0,32 ; 0,28 ; 0,25 ; 0,232) ;
   pièges (n = 200) : kcrit → 0,930 ; kcrit/n → 1 ; p0 → 0,049 ; alpha → ~0 ; lower.tail=TRUE → 0,051 ; pbinom(k, …) → 0,245
   et 0,964 ; p1 dans la boucle → 0,36 et 0,040. Pièges de beta_exact : k → 0,4623 ; k + 1 → 0,5491 ; p0 → 0,9800.
   ===================================================================== */
const CP = 'compute_power <- function(n, p0=0.2, p1=0.3, alpha=0.05) {\n  kcrit <- NA\n  for (k in 0:n) {\n    a <- pbinom(k - 1, n, p0, lower.tail=FALSE)\n    if (a <= alpha) {\n      kcrit <- k\n      break\n    }\n  }\n  power <- pbinom(kcrit - 1, n, p1, lower.tail=FALSE)\n  c(n=n, seuil=kcrit/n, puissance=power)\n}';
const PRELUDE3 = 'n <- 100\np0 <- 0.2\np1 <- 0.3\n' + CP;
const AB3 = { 26: [0.0875, 0.1631], 28: [0.0342, 0.2964], 29: [0.0200, 0.3768], 30: [0.0112, 0.4623] };
const PUIS3 = [[25, 0.3230719], [50, 0.4308216], [100, 0.7036338], [200, 0.9494082], [500, 0.9997146]];

/* les deux lois côte à côte : sous H0 (vert, α en rouge) et sous H1 (bleu, β en orange) */
function deuxLois(k, o = {}) {
  return serie(0.2, j => j >= k ? ROUGE : VERT_C, 1) + serie(0.3, j => j < k ? ROSE : BLEU, 2) + traitSeuil(k, `seuil k = ${k}`)
    + nomLoi(0.2, VERT, 20) + nomLoi(0.3, BLEU, 30)
    + boite(40, 70, 220, [['si H₀ est vraie'], [nb(o.a) ? `α = ${virg(o.a, 3)}` : 'α = ?', ROUGE]], { t: 14 })
    + boite(680, 120, 190, [['si H₁ est vraie'], [nb(o.b) ? `β = ${virg(o.b, 3)}` : 'β = ?', '#c2410c'], ...(o.p ? [[nb(o.b) ? `1 − β = ${virg(1 - o.b, 3)}` : '1 − β = ?', BLEU]] : [])], { t: 14 });
}
/* puissance selon n : vals = [[n, puissance | null], …] ; hl : n mis en avant ; cible : trait horizontal */
function grapheN(vals, hl, o = {}) {
  const y0 = 330, HH = 240;
  let h = tx(450, 40, o.titre || 'puissance 1 − β selon le nombre n d\'écoles (α = 5 %)', { t: 16 }) + `<path d="M110 ${y0}H830" stroke="${GRIS}" stroke-width="2"/>`;
  [0, 0.25, 0.5, 0.75, 1].forEach(v => { h += `<path d="M104 ${y0 - v * HH}H830" stroke="#e3e8f2" stroke-width="1.5"/>` + tx(96, y0 - v * HH + 5, virg(v, 2), { t: 13, g: 500, c: GRIS, a: 'text-anchor="end"' }); });
  if (nb(o.cible)) h += `<path d="M110 ${y0 - o.cible * HH}H830" stroke="${JAUNE}" stroke-width="2.5" stroke-dasharray="8 5"/>` + tx(826, y0 - o.cible * HH - 8, `objectif ${virg(o.cible, 2)}`, { t: 14, c: '#b45309', a: 'text-anchor="end"' });
  vals.forEach(([n, p], i) => {
    const x = 180 + i * 140, on = hl === n;
    h += tx(x, y0 + 26, `n = ${n}`, { t: 15, c: on ? ENCRE : GRIS });
    h += nb(p) ? `<rect x="${x - 40}" y="${(y0 - p * HH).toFixed(1)}" width="80" height="${(p * HH).toFixed(1)}" rx="6" fill="${on ? BLEU : BLEU_C}"/>` + tx(x, y0 - p * HH - 10, virg(p, 3), { t: 15, c: BLEU, a: HALO })
      : tx(x, y0 - 20, '?', { t: 20, c: GRIS });
  });
  return h;
}
/* 100 × 0,28 en machine : ceiling donne 29 ; le seuil voulu est 28 */
function arrondi(k) {
  const bloc = (x, l1, l2, c, on) => `<g opacity="${k == null || on ? 1 : 0.35}"><path d="M450 164L${x} 238" stroke="${c}" stroke-width="3"/>`
    + boite(x - 140, 240, 280, [[l1, c], [l2, c]], { t: 15, bord: c }) + '</g>';
  return tx(450, 56, 's <- 0.28 ; k <- ceiling(n*s)', { t: 16, a: MONO })
    + boite(270, 100, 360, [['n*s en machine : 28,000000000000004', ROUGE], ['(0,28 ne tombe pas juste en binaire)', GRIS]], { t: 15 })
    + bloc(240, 'ceiling(n*s) = 29', 'β = P(X ≤ 28 | H₁) = 0,377', ROUGE, k === 29) + bloc(660, 'seuil voulu : k = 28', 'β = P(X ≤ 27 | H₁) = 0,296', VERT, k === 28);
}

const SCRIPT3 = [
  [-1, '# Le test (déjà connu)'], [-1, 'n <- 100'], [-1, 'p0 <- 0.2'], [-1, 'p1 <- 0.3'],
  [1, '# 1. Les risques d\'un seuil fixé à 0.28'], [1, 's <- 0.28'], [1, 'k <- ceiling(n*s)'], [1, 'alpha_exact <- pbinom(k - 1, size=n, prob=p0, lower.tail=FALSE)'], [1, 'beta_exact  <- pbinom(k - 1, size=n, prob=p1)'], [1, '1 - beta_exact'],
  [4, '# 2. Effet de n sur la puissance'], ...CP.split('\n').map(l => [4, l]),
  [5, 't(sapply(c(25, 50, 100, 200, 500), compute_power))']
];
const CHAMPS3 = [[-1, 'Seuil', 's = 0,28 (k = 28, α réel 0,034)'], [1, 'Sortie de R', 'α = 0,020 ; β = 0,377 ; 1 − β = 0,623'], [2, 'ceiling(n*s)', '29 ! Pour k = 28 : β = 0,296'],
  [3, 'k = 26 / 28 / 29', 'β = 0,163 / 0,296 / 0,377'], [4, 'compute_power(200)', 'puissance 0,949'], [5, 'n = 25 → 500', 'puissance 0,323 → 0,9997'], [6, 'Plus de puissance', 'augmenter n (α reste fixé)']];

JEU.niveau('m4-n3', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE3 },
  description: 'Les deux lois binomiales du nombre d\'écoles concernées, si H0 est vraie (vert, risque α en rouge) et si H1 est vraie (bleu, risque β en orange), séparées par le seuil ; puis un graphique en barres de la puissance selon le nombre d\'écoles',
  astuce: 'Barres vertes : si H₀ est vraie ; barres bleues : si H₁ est vraie. Le seuil coupe les deux : à droite en rouge, α ; à gauche en orange, β.',
  panneau: fabriqueScript(SCRIPT3, CHAMPS3, 'Le test', 'H₀ : p = 0,2 · H₁ : p = 0,3 · α = 5 %'),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Avec 25 écoles concernées sur 100, le test a <b>conservé H₀</b> : 0,25 &lt; 0,28. Conserver H₀ n'est pas la prouver : si H₁ (p = 0,3) était vraie, le test a pu la manquer. Ce risque est <b>β</b>, et il faut le calculer dès qu'on conserve H₀.
        <p>Ta mission : <b>calculer β et la puissance 1 − β avec <code>pbinom</code></b>, déjouer un piège d'arrondi, voir comment α et β bougent ensemble, puis mesurer l'effet du nombre d'écoles interrogées avec la fonction <code>compute_power</code> et <code>sapply</code>.</p>`,
      async scene(S, r) {
        const g = S.dessine(`<g>${deuxLois(28, { p: true })}${marqueObs(25, 'x_obs = 25', 0.3)}</g>`);
        if (r.anim) await S.apparait(g, 600);
      } },

    { titre: 'Le risque β',
      cours: [
        { texte: '<p>Si H₁ est vraie, X suit B(100 ; 0,3) : les barres bleues. Le test <b>manque</b> H₁ quand X tombe sous le seuil, X ≤ k − 1 :</p>'
            + APD.f('β = P(X ≤ k − 1 | H<sub>1</sub>)') + '<p>C\'est l\'aire à gauche : <code>pbinom(k - 1, size=n, prob=p1)</code>, sans <code>lower.tail</code>, avec prob = p1.</p>',
          faire: 'Montre β pour le seuil 28.', action: { bascule: ['β'] },
          apres: '<p>Pour le seuil 28 : β = P(X ≤ 27 | H₁) = 0,296. Si H₁ est vraie, ce test la manque presque 3 fois sur 10.</p>',
          scene: (S, c) => S.dessine(`<g>${deuxLois(28, { a: AB3[28][0], b: c.choix === 0 ? AB3[28][1] : null })}</g>`) },
        { texte: H.def('Puissance :', 'la probabilité de choisir H₁ quand H₁ est vraie : 1 − β = P(D<sub>1</sub> | H<sub>1</sub>). C\'est la chance de <b>détecter</b> H₁.'),
          faire: 'Montre la puissance.', action: { bascule: ['1 − β'] },
          apres: '<p>1 − β = 0,704 : 7 fois sur 10, ce test détecte une proportion de 0,3. Dans R : <code>1 - beta_exact</code>.</p>',
          scene: (S, c) => S.dessine(`<g>${deuxLois(28, { a: AB3[28][0], b: AB3[28][1], p: c.choix === 0 })}</g>`) }
      ],
      q: { p: 'Voici le calcul des deux risques pour un seuil fixé à 0,28. Complète la ligne de β, puis exécute.', r: {
        depart: 's <- 0.28\nk <- ceiling(n*s)\nalpha_exact <- pbinom(k - 1, size=n, prob=p0, lower.tail=FALSE)\nbeta_exact  <- pbinom(___, size=n, prob=___)\nalpha_exact\nbeta_exact\n1 - beta_exact',
        choix: [
          ['k - 1', ['k', 'pbinom(k, …) = P(X ≤ k) compte aussi X = k, où l\'on choisit H₁. Ici R trouve 0,462.'], ['k + 1', 'P(X ≤ k + 1) compte deux valeurs où l\'on choisit H₁ : R trouve 0,549.']],
          ['p1', ['p0', 'β se calcule si H₁ est vraie. Avec p0, R trouve 0,980 : la probabilité de conserver H₀ quand H₀ est vraie.']]
        ],
        indices: ['β : on conserve H₀ (X ≤ k − 1) alors que H₁ est vraie (prob = p1). Aire à gauche.', 'pbinom(k - 1, size=n, prob=p1).'],
        valeurs: ['k', 'beta_exact'],
        ex: 'R affiche α = 0,020, β = 0,377 et 1 − β = 0,623 : pas les 0,034 et 0,296 du seuil 28 ! Le code est juste ; c\'est k qui n\'est pas celui qu\'on croit. Étape suivante.' } },
      scene: (S, r) => S.dessine(`<g>${deuxLois(29, { a: r.repondu ? AB3[29][0] : null, b: r.R.beta_exact ?? (r.repondu ? AB3[29][1] : null), p: true })}</g>`) },

    { titre: 'Le piège de l\'arrondi',
      cours: [
        { texte: '<p>Le seuil est donné en proportion, s = 0,28, et la ligne <code>k <- ceiling(n*s)</code> le convertit en nombre d\'écoles. <code>ceiling</code> arrondit <b>vers le haut</b>. Regarde ce que vaut k :</p>',
          faire: 'Exécute.', action: { r: 's <- 0.28\nk <- ceiling(n*s)\nk', valeurs: ['k'] },
          apres: '<p>k = 29, pas 28 ! Un ordinateur calcule en binaire, où 0,28 ne tombe pas juste : n*s vaut 28,000000000000004. <code>ceiling</code> monte alors à 29, et les risques affichés sont ceux du seuil 29 (α = 0,020, β = 0,377). Pour le seuil 28 : α = 0,034, β = 0,296.</p>',
          scene: (S, c) => S.dessine(`<g>${arrondi(c.fait ? 29 : null)}</g>`) }
      ],
      q: { colonne: true, p: 'Pour la règle « choisir H₁ si p̂ ≥ 0,28 », c\'est-à-dire X ≥ 28, que vaut vraiment β ?', o: [
        ['0,296 : P(X ≤ 27 | H₁)', true, 'La règle X ≥ 28 conserve H₀ pour X ≤ 27. Le 0,377 affiché est le β du seuil 29, créé par ceiling(28,000000000000004).'],
        ['0,377 : c\'est ce que R affiche', false, 'R a calculé avec k = 29 : ceiling a arrondi 28,000000000000004 vers le haut. C\'est le β de la règle X ≥ 29.'],
        ['0,704', false, '0,704 est la puissance 1 − β du seuil 28, pas β.']] },
      scene: (S, r) => S.dessine(`<g>${arrondi(r.repondu ? 28 : null)}</g>`) },

    { titre: 'α et β, en sens inverse',
      cours: [
        { texte: '<p>Le seuil k fixe les deux risques à la fois. Déplace-le et regarde.</p>',
          faire: 'Essaie les trois seuils.', action: { bascule: ['k = 26', 'k = 28', 'k = 29'] },
          apres: '<p>k = 26 : α = 0,087, β = 0,163 ; k = 28 : 0,034 et 0,296 ; k = 29 : 0,020 et 0,377. À n fixé, <b>α et β varient en sens inverse</b> : baisser l\'un fait monter l\'autre.</p>'
            + '<p>Toujours : 1 − β ≥ α. Ici 0,704 ≥ 0,034 : on choisit H₁ plus souvent quand elle est vraie que quand elle est fausse.</p>',
          scene: (S, c) => { const k = [26, 28, 29][c.choix ?? 1]; S.dessine(`<g>${deuxLois(k, c.choix == null ? {} : { a: AB3[k][0], b: AB3[k][1] })}</g>`); } }
      ],
      q: { colonne: true, p: 'Avec 100 écoles, on veut un risque α encore plus petit : on prend le seuil k = 30. Que devient β ?', o: [
        ['Il augmente, au-dessus de 0,377', true, 'Monter le seuil retire des barres à droite (α baisse) et en ajoute à gauche (β monte) : β = P(X ≤ 29 | H₁) = 0,462.'],
        ['Il diminue, comme α', false, 'Les deux risques sont de part et d\'autre du même seuil : quand il monte, α diminue et β augmente.'],
        ['Il ne change pas : β ne dépend que de H₁', false, 'β dépend de H₁ et du seuil : c\'est la part des barres bleues sous le seuil. Seuil 30 : β = 0,462.']] },
      scene: (S, r) => S.dessine(`<g>${deuxLois(30, { a: r.repondu ? AB3[30][0] : null, b: r.repondu ? AB3[30][1] : null })}</g>`) },

    { titre: 'Plus d\'écoles, plus de puissance',
      cours: [
        { texte: '<p>Pour chaque nombre n d\'écoles, on cherche le seuil (le premier k de risque ≤ 5 %, comme <code>threshold_for_alpha</code>), puis la puissance. Ici la boucle ne rend pas k : elle le garde dans <code>kcrit</code> et sort avec <code>break</code>, qui arrête la boucle tout de suite.</p>',
          faire: 'Essaie 25, 100 et 500 écoles.', action: { bascule: ['n = 25', 'n = 100', 'n = 500'] },
          apres: '<p>n = 25 : seuil 0,36, puissance 0,323 ; n = 100 : seuil 0,28, 0,704 ; n = 500 : seuil 0,232, 0,9997. Le risque α reste sous 5 % ; la puissance, elle, <b>tend vers 1 quand n grandit</b>.</p>',
          scene: (S, c) => { const n = [25, 100, 500][c.choix ?? 1]; S.dessine(`<g>${grapheN(PUIS3.map(([m, p]) => [m, c.vus?.has([25, 100, 500].indexOf(m)) ? p : null]), c.choix == null ? null : n)}</g>`); } }
      ],
      q: { p: 'La fonction <code>compute_power(n)</code> rend la taille, le seuil (en proportion) et la puissance. Complète-la ; la dernière ligne la calcule pour cinq tailles. Regarde la ligne <b>n = 200</b>.', r: {
        depart: 'compute_power <- function(n, p0=0.2, p1=0.3, alpha=0.05) {\n  kcrit <- NA\n  for (k in 0:n) {\n    a <- ___\n    if (a <= alpha) {\n      kcrit <- k\n      break\n    }\n  }\n  power <- pbinom(___, n, ___, lower.tail=___)\n  c(n=n, seuil=kcrit/n, puissance=power)\n}\n\nt(sapply(c(25, 50, 100, 200, 500), compute_power))',
        choix: [
          ['pbinom(k - 1, n, p0, lower.tail=FALSE)', ['pbinom(k, n, p0, lower.tail=FALSE)', 'C\'est P(X ≥ k + 1) : la boucle s\'arrête un cran trop tôt (n = 200 : seuil 0,245 au lieu de 0,25), et le vrai risque dépasse 5 %.'], ['pbinom(k - 1, n, p1, lower.tail=FALSE)', 'Le seuil se fixe avec la loi de H₀ (p0). Avec p1, R trouve pour n = 200 un seuil de 0,36 et une puissance de 0,04.']],
          ['kcrit - 1', ['kcrit', 'pbinom(kcrit, …, lower.tail=FALSE) = P(X ≥ kcrit + 1) : la valeur kcrit est oubliée. n = 200 : 0,930.'], ['kcrit/n', 'kcrit/n est le seuil en proportion ; pbinom attend un nombre d\'écoles. R trouve 1.']],
          ['p1', ['p0', 'Avec p0, c\'est le risque α réel (0,049 pour n = 200) : la probabilité de choisir H₁ quand H₀ est vraie.'], ['alpha', 'alpha est un risque, pas une proportion d\'écoles : R trouve une puissance quasi nulle.']],
          ['FALSE', ['TRUE', 'L\'aire à gauche sous H₁, c\'est β (0,051 pour n = 200), pas la puissance.']]
        ],
        indices: ['Dans la boucle : le risque du seuil k sous H₀. Après : la probabilité de choisir H₁ (X ≥ kcrit) quand H₁ est vraie.', 'Les deux s\'écrivent pbinom(… - 1, n, …, lower.tail=FALSE) ; seule la loi change : p0 pour le seuil, p1 pour la puissance.'],
        valeurs: ['compute_power(200)[3]'],
        ex: 'n = 200 : seuil 0,25, puissance 0,949. Avec deux fois plus d\'écoles, le test détecte H₁ 95 fois sur 100.' } },
      scene: (S, r) => { const p = r.R['compute_power(200)[3]'] ?? (r.repondu ? PUIS3[3][1] : null); S.dessine(`<g>${grapheN(PUIS3.map(([m, q]) => [m, m === 200 ? p : r.repondu ? q : null]), 200)}</g>`); } },

    { titre: 'Toutes les tailles d\'un coup',
      cours: [
        { texte: '<p>Rappel : <code>sapply(v, f)</code> applique la fonction f à chaque élément de v. Chaque appel de <code>compute_power</code> rend 3 nombres : sapply les range en colonnes, une par n.</p>',
          faire: 'Compare les deux présentations.', action: { bascule: ['sapply seul', 'avec t()'] },
          apres: ['<p>Un tableau de 3 lignes (n, seuil, puissance) et 5 colonnes, une par taille.</p>', '<p><code>t()</code> <b>transpose</b> le tableau : une ligne par taille, plus facile à lire. Les tailles se donnent dans un vecteur, la fonction <b>sans parenthèses</b> : sapply l\'appelle lui-même.</p>'],
          scene: (S, c) => S.dessine(`<g>${grapheN(PUIS3.map(([m, p]) => [m, c.choix != null ? p : null]), null, { titre: c.choix === 1 ? 'une ligne par n : la puissance de chaque taille' : 'puissance 1 − β selon le nombre n d\'écoles (α = 5 %)' })}</g>`) }
      ],
      q: { p: 'Écris la ligne qui calcule le tableau des puissances pour n = 25, 50, 100, 200 et 500 écoles, une ligne par taille.', r: {
        depart: '___',
        choix: [
          ['t(sapply(c(25, 50, 100, 200, 500), compute_power))',
            ['t(sapply(compute_power, c(25, 50, 100, 200, 500)))', 'Les arguments sont inversés : sapply prend d\'abord le vecteur, puis la fonction. R s\'arrête sur une erreur.'],
            ['t(sapply(c(25, 50, 100, 200, 500), compute_power(n)))', 'compute_power(n) appelle déjà la fonction (avec n = 100) : sapply reçoit 3 nombres au lieu d\'une fonction, et s\'arrête sur une erreur.'],
            ['t(sapply(25:500, compute_power))', '25:500 donne toutes les tailles de 25 à 500 : 476 lignes, pas les cinq demandées.']]
        ],
        indices: ['sapply(vecteur, fonction), le tout transposé par t().'],
        ex: 'Puissance : 0,323 ; 0,431 ; 0,704 ; 0,949 ; 0,9997. Le seuil, lui, descend vers 0,2 (0,36 ; 0,32 ; 0,28 ; 0,25 ; 0,232).' } },
      scene: (S, r) => S.dessine(`<g>${grapheN(PUIS3.map(([m, p]) => [m, r.repondu ? p : null]))}</g>`) },

    { titre: 'Ajuster la puissance',
      cours: [
        { texte: '<p>On fixe α <b>d\'abord</b>, puis on évalue β. Avec 100 écoles et α = 5 %, la puissance n\'est que 0,704. Deux leviers pour l\'augmenter :</p>',
          faire: 'Compare les deux leviers.', action: { bascule: ['augmenter α', 'augmenter n'] },
          apres: ['<p>α = 10 % : seuil 26, puissance 0,837. Mais on accepte de rejeter H₀ à tort 8,75 fois sur 100 : on a changé la règle du jeu.</p>',
            '<p>α reste à 5 % et on interroge 200 écoles : puissance 0,949. Le risque fixé à l\'avance ne bouge pas ; c\'est l\'enquête qui coûte plus.</p>'],
          scene: (S, c) => S.dessine(`<g>${c.choix === 1 ? grapheN(PUIS3, 200, { cible: 0.9 }) : deuxLois(26, { a: AB3[26][0], b: c.choix === 0 ? AB3[26][1] : null, p: true })}</g>`) }
      ],
      q: { colonne: true, p: 'Une association veut une puissance d\'au moins <b>0,99</b>, avec α = 5 %. Quel plan d\'enquête choisir ? (le tableau de l\'étape précédente suffit)', o: [
        ['Interroger 500 écoles', true, 'n = 500 donne une puissance de 0,9997 ≥ 0,99, avec un risque α toujours sous 5 %.'],
        ['Interroger 200 écoles', false, 'n = 200 donne 0,949 : c\'est mieux que 0,704, mais sous 0,99.'],
        ['Garder 100 écoles et prendre le seuil 26', false, 'Le seuil 26 a un risque α de 0,0875 : on ne respecte plus α = 5 %. Et sa puissance (0,837) reste sous 0,99.']] },
      scene: (S, r) => S.dessine(`<g>${grapheN(PUIS3, r.repondu ? 500 : null, { cible: 0.99 })}</g>`) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais mesurer le risque de conserver H₀ à tort, et ce qui l\'améliore.'
        + H.cle('β = P(conserver H₀ | H₁) : <code>beta_exact  &lt;- pbinom(k - 1, size=n, prob=p1)</code>, l\'aire à gauche du seuil <b>sous H₁</b> ; puissance <code>1 - beta_exact</code>. '
          + 'Seuil 28 : β = 0,296, 1 − β = 0,704. Attention à <code>k &lt;- ceiling(n*s)</code> : avec s = 0.28, n*s vaut 28,000000000000004 et k devient 29 (β affiché 0,377). '
          + 'À n fixé, α et β varient en sens inverse, et 1 − β ≥ α. Quand n grandit, la puissance tend vers 1 : <code>t(sapply(c(25, 50, 100, 200, 500), compute_power))</code>. On fixe α d\'abord ; pour plus de puissance, on augmente n.'),
      scene: (S) => S.dessine(`<g>${grapheN(PUIS3, 100)}</g>`) }
  ]
});

/* =====================================================================
   m4-n4 · La p-valeur. Source : S5a, partie 6 (p-valeur unilatérale P(t(X) >= t* | H0) ou P(t(X) <= t* | H0) selon le sens ;
   bilatérale symétrique 2 min{P(t(X) <= t*), P(t(X) >= t*)} ; D1 si p-valeur < alpha ; code : set.seed(42),
   x <- rnorm(30, mean=0.5, sd=1), res <- t.test(x, mu=0, alternative="two.sided") : t = 2.4814, df = 29, p-value = 0.01913 ;
   alpha <- 0.05 ; if (res$p.value < alpha) "Rejet de H0" else "H0 n'est pas rejetée"), partie 8 (interprétation).
   Code : uniquement celui de la source. t.test (détaillé en m5-n2) n'est ici qu'exécuté, pour lire sa p-valeur.
   Les p-valeurs binomiales et la formule 2 min n'ont pas de code dans la source : montrées sur la scène (valeurs de R).
   R : P(X >= 25 | H0) = 0,1313532 ; 28 / 31 / 22 : 0,0342 / 0,0061 / 0,346 ; P(X <= 14) = 0,0804 ; P(X <= 12) = 0,0253 ;
   P(X >= 12) = 0,9874 ; pt(2.4814, 29) = 0,9904357, queue droite 0,009564 ; 2 min = 0,0191 ; res$p.value = 0,01912687 ;
   t* = -1,9 : 0,0337 / 0,9663, 2 min = 0,0674.
   ===================================================================== */
const PRELUDE4 = 'n <- 100\np0 <- 0.2\np1 <- 0.3\nset.seed(42)\nx <- rnorm(30, mean=0.5, sd=1)\nres <- t.test(x, mu=0, alternative="two.sided")';
const RT = APD.repere({ x: 60, y: 62, w: 780, h: 250, de: -4.2, a: 4.2, ymax: 0.42, grad: [-4, -3, -2, -1, 0, 1, 2, 3, 4], titre: 't : loi de Student à 29 ddl si H₀ est vraie' });
const fT = x => APD.loi.dt(x, 29);

/* queue de la loi de X sous H0 : sens > 0 : X ≥ x ; sens < 0 : X ≤ x */
function queue(x, sens, val, o = {}) {
  const dedans = j => sens > 0 ? j >= x : j <= x;
  return serie(0.2, j => dedans(j) ? ROUGE : VERT_C) + nomLoi(0.2, VERT, 20) + marqueObs(x, o.label || `x_obs = ${x}`)
    + boite(sens > 0 ? 630 : 40, 70, 230, [[o.titre || (sens > 0 ? `p = P(X ≥ ${x} | H₀)` : `p = P(X ≤ ${x} | H₀)`)], [nb(val) ? `= ${virg(val, 4)}` : '= ?', ROUGE]], { t: 14 });
}
/* loi de Student à 29 ddl ; mode : 'droite', 'gauche', 'deux' */
function student(t, mode, val, o = {}) {
  const a = Math.abs(t), op = { couleur: ROUGE, opacite: 0.55 };
  let h = RT.svg;
  if (mode === 'droite') h += RT.aire(fT, t, 4.2, op);
  if (mode === 'gauche') h += RT.aire(fT, -4.2, t, op);
  if (mode === 'deux') h += RT.aire(fT, -4.2, -a, op) + RT.aire(fT, a, 4.2, op);
  h += RT.courbe(fT) + RT.marque(t, { label: `t* = ${virg(t, 4)}`, couleur: ROUGE, haut: 150 });
  if (mode === 'deux') h += RT.marque(-t, { label: virg(-t, 4), couleur: GRIS, haut: 110 });
  return h + boite(t > 0 ? 40 : 630, 70, 230, [[o.titre || 'p-valeur'], [nb(val) ? `= ${virg(val, 4)}` : '= ?', ROUGE]], { t: 14 });
}
/* le sens de H1 : à droite (hausse) ou à gauche (baisse) de H0 */
function sensH1(cas) {
  const x = cas === 1 ? 12 : 31, s = cas === 1 ? -1 : 1;
  return (cas == null ? serie(0.2, () => VERT_C) + nomLoi(0.2, VERT, 20) : queue(x, s, null, { titre: cas === 1 ? 'extrême : X petit' : 'extrême : X grand', label: cas === 1 ? 'vers H₁ : p = 0,1' : 'vers H₁ : p = 0,3' }))
    + `<path d="M${RB.X(20)} ${RB.base + 44}H${RB.X(cas === 1 ? 10 : 30)}" stroke="${cas == null ? 'none' : BLEU}" stroke-width="3"/>`
    + tx(RB.X(20), RB.base + 62, 'H₀ : p = 0,2', { t: 14, c: VERT });
}

const SCRIPT4 = [
  [-1, '# Les hypothèses (déjà connu)'], [-1, 'n <- 100'], [-1, 'p0 <- 0.2'], [-1, 'p1 <- 0.3'],
  [3, '# Un test bilatéral fait par R'], [3, 'set.seed(42)'], [3, 'x <- rnorm(30, mean=0.5, sd=1)'], [3, 'res <- t.test(x, mu=0, alternative="two.sided")'],
  [4, '# Décision explicite au seuil alpha = 5 %'], [4, 'alpha <- 0.05'], [4, 'if (res$p.value < alpha) {'], [4, '  "Rejet de H0"'], [4, '} else {'], [4, '  "H0 n\'est pas rejetée"'], [4, '}']
];
const CHAMPS4 = [[-1, 'H₀, x_obs', 'p = 0,2 ; 25 écoles'], [1, 'p-valeur (X ≥ 25)', '0,1314'], [2, 'p-valeur (X ≤ 12)', '0,0253'], [3, 'p bilatérale (t* = 2,4814)', '0,0191'],
  [4, 'Décision à 5 %', '0,0191 &lt; 0,05 : rejet de H₀'], [5, 'Sens de H₁', 'choisi avant de voir les données'], [6, 'p = 0,131', 'pas surprenant si H₀ : conservée']];

JEU.niveau('m4-n4', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE4 },
  description: 'La loi binomiale du nombre d\'écoles concernées si H0 est vraie, avec en rouge les valeurs au moins aussi extrêmes que l\'observation (la p-valeur), puis la courbe de Student à 29 degrés de liberté avec une ou deux queues coloriées',
  astuce: 'En rouge : les valeurs au moins aussi éloignées de H₀, du côté de H₁, que ce qu\'on a observé. Leur probabilité sous H₀ est la p-valeur.',
  panneau: fabriqueScript(SCRIPT4, CHAMPS4, 'Le test', 'H₀ : p = 0,2 · α = 5 %'),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Au niveau 2, il fallait un seuil par risque : 0,28 pour α = 5 %, 0,26 pour 10 %. Il y a plus simple : un <b>seul nombre</b>, calculé à partir de l'observation, que l'on compare directement à α. C'est la <b>p-valeur</b>.
        <p>Ta mission : comprendre la p-valeur des 25 écoles, dans un sens puis dans l'autre, lire la p-valeur <b>bilatérale</b> d'un test fait par R, puis <b>décider avec <code>if</code></b>.</p>`,
      async scene(S, r) {
        const g = S.dessine(`<g>${queue(25, 1, null)}</g>`);
        if (r.anim) await S.apparait(g, 600);
      } },

    { titre: 'Au moins aussi loin',
      cours: [
        { texte: H.def('p-valeur :', 'la probabilité, <b>si H₀ est vraie</b>, d\'obtenir une valeur de la statistique au moins aussi éloignée de H₀, <b>dans la direction de H₁</b>, que celle observée.')
            + '<p>Ici H₁ (p = 0,3) est à droite de H₀ : « plus loin » veut dire « plus grand ».</p>' + APD.f('p-valeur = P(X ≥ x<sub>obs</sub> | H<sub>0</sub>)'),
          faire: 'Essaie 28, 31 et 22 écoles.', action: { bascule: ['28', '31', '22'] },
          apres: '<p>28 : 0,034 ; 31 : 0,006 ; 22 : 0,346. Plus l\'observation s\'éloigne de H₀ vers H₁, plus la p-valeur est petite. Pour 28, on retrouve α(28) : la p-valeur est le risque du seuil placé <b>pile sur l\'observation</b>.</p>',
          scene: (S, c) => { const x = [28, 31, 22][c.choix ?? 0]; S.dessine(`<g>${queue(x, 1, c.choix == null ? null : { 28: 0.0342, 31: 0.0061, 22: 0.3460 }[x])}</g>`); } }
      ],
      q: { colonne: true, p: 'Quelle est la p-valeur des <b>25 écoles</b> concernées sur 100 (H₁ : p = 0,3) ?', o: [
        ['P(X ≥ 25 | H₀) = 0,131', true, 'Au moins aussi loin que 25, du côté de H₁, avec la loi de H₀ : 0,131. Si H₀ est vraie, 13 enquêtes sur 100 donneraient au moins 25 écoles.'],
        ['P(X ≥ 25 | H₁) = 0,886', false, 'La p-valeur se calcule <b>si H₀ est vraie</b> (p = 0,2), pas sous H₁.'],
        ['P(X ≥ 26 | H₀) = 0,0875', false, '« Au moins aussi loin » inclut la valeur observée 25 elle-même.']] },
      scene: (S, r) => S.dessine(`<g>${queue(25, 1, r.repondu ? 0.1313532 : null)}</g>`) },

    { titre: 'Dans l\'autre sens',
      cours: [
        { texte: '<p>Le sens de « plus loin » dépend de H₁. Une autre association pense que la proportion a <b>baissé</b> : H₁ : p = 0,1, à gauche de H₀.</p>',
          faire: 'Compare les deux alternatives.', action: { bascule: ['H₁ : p = 0,3', 'H₁ : p = 0,1'] },
          apres: ['<p>H₁ à droite : les valeurs extrêmes sont les <b>grandes</b> valeurs de X. p-valeur = P(X ≥ x<sub>obs</sub> | H₀).</p>',
            '<p>H₁ à gauche : les valeurs extrêmes sont les <b>petites</b> valeurs de X. p-valeur = P(X ≤ x<sub>obs</sub> | H₀).</p>'],
          scene: (S, c) => S.dessine(`<g>${sensH1(c.choix)}</g>`) },
        { texte: '<p>Exemple : H₁ à gauche, 14 écoles sur 100.</p>',
          faire: 'Affiche la p-valeur.', action: { bouton: 'Calculer' },
          apres: '<p>P(X ≤ 14 | H₀) = 0,080 : si H₀ est vraie, 8 enquêtes sur 100 donneraient 14 écoles ou moins.</p>',
          async scene(S, c) { const g = S.dessine(`<g>${queue(14, -1, c.anim || c.fait ? 0.0804 : null)}</g>`); if (c.anim) await S.apparait(g, 400); } }
      ],
      q: { colonne: true, p: 'H₁ : p = 0,1. L\'enquête trouve <b>12 écoles</b> concernées sur 100. Quelle est la p-valeur ?', o: [
        ['P(X ≤ 12 | H₀) = 0,025', true, 'H₁ est à gauche : au moins aussi loin, c\'est X ≤ 12, sous H₀. 12 écoles seraient rares si H₀ était vraie.'],
        ['P(X ≥ 12 | H₀) = 0,987', false, 'C\'est le côté opposé à H₁. Ici les valeurs extrêmes sont les petites.'],
        ['P(X ≤ 11 | H₀) = 0,013', false, '« Au moins aussi loin » inclut la valeur observée 12.']] },
      scene: (S, r) => S.dessine(`<g>${queue(12, -1, r.repondu ? 0.02532875 : null)}</g>`) },

    { titre: 'Des deux côtés',
      cours: [
        { texte: '<p>Une mesure sur 30 objets ; H₀ : moyenne = 0, contre H₁ : <b>moyenne ≠ 0</b>. H₁ est des deux côtés : une statistique très grande <b>ou</b> très petite l\'appuie. R a une fonction qui fait tout le test, <code>t.test</code> (tu la détailleras au monde 5) : lis seulement <code>t</code> et <code>p-value</code>.</p>',
          faire: 'Exécute.', action: { r: 'set.seed(42)\nx <- rnorm(30, mean=0.5, sd=1)\nres <- t.test(x, mu=0, alternative="two.sided")\nres', valeurs: ['res$p.value', 'res$statistic'] },
          apres: '<p>t = 2,4814 et p-value = 0,01913. Si H₀ est vraie, la statistique suit une loi de Student à 29 degrés de liberté (df), symétrique autour de 0. La p-valeur bilatérale compte les deux côtés :</p>'
            + APD.f('p-valeur = 2 min { P(T ≤ t*), P(T ≥ t*) }')
            + '<p>Queue gauche 0,990, queue droite 0,0096 : on prend la plus petite et on la <b>double</b>, 0,0191.</p>',
          scene: (S, c) => S.dessine(`<g>${student(2.4814, 'deux', c.fait ? (c.R['res$p.value'] ?? 0.01912687) : null, { titre: 'p-valeur bilatérale' })}</g>`) },
        { texte: '<p>La loi est symétrique : changer le signe de t* ne change pas la p-valeur bilatérale.</p>',
          faire: 'Compare 2,4814 et −2,4814.', action: { bascule: ['t* = 2,4814', 't* = −2,4814'] },
          apres: '<p>0,0191 dans les deux cas : seule la distance à 0 compte.</p>',
          scene: (S, c) => S.dessine(`<g>${student(c.choix === 1 ? -2.4814 : 2.4814, 'deux', c.choix == null ? null : 0.01912869, { titre: 'p-valeur bilatérale' })}</g>`) }
      ],
      q: { colonne: true, p: 'Une autre mesure donne <b>t* = −1,9</b>, même loi, H₁ : moyenne ≠ 0. Les deux queues valent P(T ≤ −1,9) = 0,0337 et P(T ≥ −1,9) = 0,9663. Quelle est la p-valeur bilatérale ?', o: [
        ['0,0674', true, 'Deux fois la plus petite queue : 2 × 0,0337 = 0,0674 &gt; 0,05, H₀ n\'est pas rejetée.'],
        ['0,0337', false, 'C\'est une seule queue : la p-valeur unilatérale. En bilatéral, l\'autre côté compte autant : on double.'],
        ['1,93', false, 'Deux fois la plus grande queue dépasse 1 : impossible pour une probabilité. On double la plus petite.']] },
      scene: (S, r) => S.dessine(`<g>${student(-1.9, 'deux', r.repondu ? 0.06741778 : null, { titre: 'p-valeur bilatérale' })}</g>`) },

    { titre: 'Décider avec if',
      cours: [
        { texte: '<p>La règle tient en une ligne :</p>' + APD.f('D<sub>1</sub> si p-valeur &lt; α') + '<p>La p-valeur place la décision directement sur l\'échelle de α : un seul calcul, puis on compare au risque fixé à l\'avance. Avec p = 0,0191 :</p>',
          faire: 'Essaie α = 5 % et α = 1 %.', action: { bascule: ['α = 5 %', 'α = 1 %'] },
          apres: ['<p>0,0191 &lt; 0,05 : rejet de H₀.</p>', '<p>0,0191 ≥ 0,01 : H₀ n\'est pas rejetée. D\'où l\'importance de fixer α <b>avant</b> de calculer.</p>'],
          scene: (S, c) => S.dessine(`<g>${student(2.4814, 'deux', 0.01912869, { titre: 'p-valeur bilatérale' })}${c.choix == null ? '' : APD.tampon(640, 220, c.choix === 0 ? 'REJET DE H₀' : 'H₀ CONSERVÉE', c.choix === 0 ? ROUGE : VERT)}</g>`) }
      ],
      q: { p: 'Écris la décision au seuil <b>α = 5 %</b>, avec la p-valeur rangée dans <code>res$p.value</code>. (Rappel : <code>if (condition) { … } else { … }</code>.)', r: {
        depart: 'alpha <- 0.05\nif (res$p.value ___ ___) {\n  "Rejet de H0"\n} else {\n  "H0 n\'est pas rejetée"\n}',
        choix: [
          ['<', ['>', 'C\'est l\'inverse : une petite p-valeur fait rejeter H₀. Ici 0,0191 &gt; 0,05 est faux : tu conserverais H₀.'], ['>=', 'On rejette quand la p-valeur est <b>sous</b> α. Avec >=, R conserverait H₀.']],
          ['alpha', ['0.01', 'α est fixé à 5 % : le changer pour 1 % après avoir vu la p-valeur fausse le risque annoncé. Ici, R conserverait H₀.']]
        ],
        indices: ['D₁ si la p-valeur est strictement plus petite que α.', 'Comparer res$p.value au risque alpha fixé à l\'avance.'],
        valeurs: ['res$p.value'],
        ex: '« Rejet de H0 » : 0,0191 &lt; 0,05. La moyenne n\'est pas nulle, au risque 5 %.' } },
      async scene(S, r) {
        S.dessine(`<g>${student(2.4814, 'deux', 0.01912869, { titre: 'p-valeur bilatérale' })}</g>`);
        if (!r.repondu) return;
        const t = S.dessine(APD.tampon(640, 220, 'REJET DE H₀', ROUGE));
        if (r.anim) await S.apparait(t, 400);
      } },

    { titre: 'Un côté ou deux ?',
      cours: [
        { texte: '<p>Même t* = 2,4814, mais deux alternatives possibles. Le choix de H₁ se fait <b>avant</b> de regarder les données, comme celui de α.</p>',
          faire: 'Compare.', action: { bascule: ['H₁ : moyenne &gt; 0', 'H₁ : moyenne ≠ 0'] },
          apres: ['<p>Unilatéral à droite : p = P(T ≥ 2,4814) = 0,0096.</p>', '<p>Bilatéral : p = 2 × 0,0096 = 0,0191. Deux fois plus grande : la même observation est moins surprenante quand H₁ admet les deux côtés.</p>'],
          scene: (S, c) => S.dessine(`<g>${c.choix === 0 ? student(2.4814, 'droite', 0.009564344, { titre: 'unilatérale' }) : c.choix === 1 ? student(2.4814, 'deux', 0.01912869, { titre: 'bilatérale' }) : student(2.4814, null, null)}</g>`) }
      ],
      q: { colonne: true, p: 'Avec <b>t* = −1,9</b> (Student à 29 ddl) et α = 5 %, que conclut-on selon H₁ ?', o: [
        ['Si H₁ : moyenne &lt; 0, p = 0,034 : rejet de H₀. Si H₁ : moyenne ≠ 0, p = 0,067 : H₀ conservée.', true, 'Unilatéral à gauche : P(T ≤ −1,9) = 0,0337 &lt; 0,05. Bilatéral : 2 × 0,0337 = 0,0674 &gt; 0,05. Le choix de H₁ change la décision : il se fait avant.'],
        ['La même décision dans les deux cas : c\'est la même statistique', false, 'La statistique est la même, pas la p-valeur : 0,0337 en unilatéral, 0,0674 en bilatéral. L\'une passe sous 5 %, l\'autre non.'],
        ['Si H₁ : moyenne &lt; 0, p = 0,966 : H₀ conservée', false, '0,966 est P(T ≥ −1,9), la queue du mauvais côté. Pour H₁ : moyenne &lt; 0, les valeurs extrêmes sont à gauche : P(T ≤ −1,9) = 0,0337.']] },
      scene: (S, r) => S.dessine(`<g>${student(-1.9, r.repondu ? 'gauche' : null, r.repondu ? 0.03370889 : null, { titre: 'H₁ : moyenne &lt; 0' })}</g>`) },

    { titre: 'Ce que dit une p-valeur',
      cours: [
        { texte: '<p>p = 0,131 pour les écoles : si H₀ est vraie, environ 13 enquêtes sur 100 donneraient au moins 25 écoles concernées. Observer 25 n\'a donc rien de surprenant.</p>',
          faire: 'Compare une petite et une grande p-valeur.', action: { bascule: ['p = 0,019', 'p = 0,131'] },
          apres: ['<p>Une p-valeur <b>petite</b> signale que H₀ explique mal l\'observation : on la rejette.</p>',
            '<p>Une p-valeur <b>grande</b> ne prouve pas H₀ : seules les petites valeurs s\'interprètent. Et ce n\'est jamais la probabilité que H₀ soit vraie.</p>'],
          scene: (S, c) => S.dessine(`<g>${c.choix === 0 ? student(2.4814, 'deux', 0.01912869, { titre: 'p-valeur bilatérale' }) : queue(25, 1, c.choix === 1 ? 0.1313532 : null)}</g>`) }
      ],
      q: { colonne: true, p: 'Une autre enquête donne une p-valeur de <b>0,62</b>. Que conclure ?', o: [
        ['L\'observation est banale si H₀ est vraie : on conserve H₀, sans l\'avoir prouvée', true, 'Une grande p-valeur dit seulement que les données ne contredisent pas H₀. Conserver n\'est pas prouver ; le risque est alors β.'],
        ['H₀ est vraie avec une probabilité de 0,62', false, 'La p-valeur se calcule <b>en supposant</b> H₀ vraie : ce n\'est pas la probabilité de H₀.'],
        ['H₀ est prouvée, car la p-valeur est grande', false, 'Seules les petites p-valeurs s\'interprètent (contre H₀). Une grande valeur ne prouve rien.']] },
      scene: (S) => S.dessine(`<g>${queue(25, 1, 0.1313532)}${APD.tampon(300, 200, '≠ H₀ PROUVÉE', GRIS)}</g>`) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais lire une p-valeur et décider avec, d\'un côté ou des deux.'
        + H.cle('p-valeur = P(valeur au moins aussi loin de H₀, vers H₁ | H₀). H₁ à droite : P(X ≥ x_obs | H₀) ; H₁ à gauche : P(X ≤ x_obs | H₀). '
          + 'Bilatéral : deux fois la plus petite queue (t = 2,4814 : 0,0191, lu dans <code>res &lt;- t.test(x, mu=0, alternative="two.sided")</code>). '
          + 'Décision : <code>if (res$p.value &lt; alpha) { "Rejet de H0" } else { "H0 n\'est pas rejetée" }</code>, α et H₁ fixés avant. '
          + 'Une grande p-valeur ne prouve pas H₀ ; ce n\'est jamais la probabilité que H₀ soit vraie.'),
      scene: (S) => S.dessine(`<g>${student(2.4814, 'deux', 0.01912869, { titre: 'p-valeur bilatérale' })}</g>`) }
  ]
});

/* =====================================================================
   m4-n5 · L'excès de sel. Source : S5a, partie 8 (exercice « Excès de sel », questions 1 à 7, 9, 10), partie 5 (HS / HC,
   familles de tests), partie 4 (étapes d'un test, ici en cinq temps).
   Code : uniquement celui de la source : pnorm((1.67-1.80)/.5*sqrt(25)) = 0,09680048 ; 1.8+qnorm(0.05)*.5/sqrt(25) = 1,635515 ;
   1-pnorm((1.80-1.52)/.5*sqrt(25)+qnorm(.05)) = 0,1240152 ; 1-pnorm((1.67-1.52)/.5*sqrt(25)) = 0,0668072 ;
   1.52+qnorm(0.95)*.5/sqrt(25) = 1,684485 ; cellule de la figure : m1 <- 1.80 (H0), sd1 <- .5/sqrt(25), m2 <- 1.52 (HA),
   mobs=1.67, z_crit <- qnorm(0.05, m1, sd1) = 1,635515.
   Pièges : .5^2/sqrt(25) = 0,05 ; .5/25 = 0,02 ; .5/sqrt(24) = 0,102 ; qnorm(0.95, …) = 1,964 ; qnorm(0.025, …) = 1,604 ;
   qnorm(0.05, m2, sd1) = 1,356 ; 1-pnorm((1.67-1.80)/.5*sqrt(25)) = 0,903 ; pnorm((1.67-1.80)/.5) = 0,397 ;
   pnorm((1.67-1.80)/.5/sqrt(25)) = 0,479 ; beta : pnorm(…) = 0,876 ; qnorm(.95) → 4,4e-6 ; sans sqrt(25) → 0,861 ;
   p* : pnorm((1.67-1.52)/.5*sqrt(25)) = 0,933 ; 1-pnorm((1.67-1.80)/.5*sqrt(25)) = 0,903 ; s* : 1,356 ; 1,964.
   Sans code dans la source (enseigné sur la scène) : seuil commun (m0 + m1)/2 = 1,66 avec alpha = beta = 0,0808 (la source
   écrit à tort (m0 − m1)/2) ; beta pour n = 25 / 34 / 35 : 0,124 / 0,0526 / 0,0476 ; u_alpha = −1,28 ; −1,64 ; −2,33.
   ===================================================================== */
const PRELUDE5 = 'm1 <- 1.80  # mu H0\nsd1 <- .5/sqrt(25) # sigma H0\nm2 <- 1.52 # mu HA\nsd2 <- .5/sqrt(25) # sigma HA\nmobs=1.67';
const RN = APD.repere({ x: 60, y: 62, w: 780, h: 250, de: 1.15, a: 2.2, ymax: 4.4, grad: [1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 2.0, 2.1].map(v => [v, virg(v, 1)]), titre: 'm̂ : teneur moyenne en sel sur 25 pizzas (g/100 g)' });
const fS0 = x => APD.loi.dnorm(x, 1.8, 0.1), fS1 = x => APD.loi.dnorm(x, 1.52, 0.1), fX = x => APD.loi.dnorm(x, 1.8, 0.5);
const SEL = { s: 1.635515, s10: 1.671845, p: 0.09680048, b: 0.1240152, sE: 1.684485, pE: 0.0668072, mil: 1.66, am: 0.08075666 };

/* les deux lois de la moyenne : sous 1,80 (vert) et sous 1,52 (bleu) ; o.fab : point de vue du fabricant (H0* = 1,52) */
function sel(o = {}) {
  const op = c => ({ couleur: c, opacite: 0.5 });
  let h = RN.svg;
  if (nb(o.zA)) h += o.fab ? RN.aire(fS1, o.zA, 2.2, op(ROUGE)) : RN.aire(fS0, 1.15, o.zA, op(ROUGE));
  if (nb(o.zB)) h += o.fab ? RN.aire(fS0, 1.15, o.zB, op(JAUNE)) : RN.aire(fS1, o.zB, 2.2, op(JAUNE));
  if (nb(o.zP)) h += o.fab ? RN.aire(fS1, o.zP, 2.2, op(VIOLET)) : RN.aire(fS0, 1.15, o.zP, op(VIOLET));
  if (o.h1 !== false) h += RN.courbe(fS1, { couleur: BLEU }) + tx(RN.X(1.52), RN.Y(3.99) - 10, o.fab ? 'H₀* : m = 1,52' : 'H₁ : m = 1,52', { t: 14, c: BLEU, a: HALO });
  h += RN.courbe(fS0, { couleur: VERT }) + tx(RN.X(1.8), RN.Y(3.99) - 10, o.fab ? 'H₁* : m = 1,80' : 'H₀ : m = 1,80', { t: 14, c: VERT, a: HALO });
  if (nb(o.s)) h += RN.marque(o.s, { label: o.sLab || `seuil ${virg(o.s, 3)}`, couleur: ENCRE, haut: 270 });
  if (nb(o.obs)) h += RN.marque(o.obs, { label: `m̂ = ${virg(o.obs, 2)}`, couleur: ROUGE, haut: 236, pointille: false });
  if (o.g) h += boite(40, 70, 220, o.g, { t: 14 });
  if (o.d) h += boite(650, 70, 210, o.d, { t: 14 });
  return h;
}
/* l'axe des teneurs : l'étiquette, 3APA, la mesure ; o.zone : [de, a] d'une hypothèse composite */
function axeSel(o = {}) {
  const X = v => 90 + (v - 1.4) / 0.5 * 720, y = 230;
  let h = `<path d="M70 ${y}H830" stroke="${GRIS}" stroke-width="2.5"/>`;
  for (let v = 1.4; v <= 1.901; v += 0.1) h += `<path d="M${X(v)} ${y}v8" stroke="${GRIS}" stroke-width="2"/>` + tx(X(v), y + 28, virg(v, 1), { t: 14, g: 500, c: '#33415f' });
  h += tx(450, y + 56, 'm : teneur moyenne en sel (g/100 g)', { t: 14, c: GRIS });
  if (o.zone) h += `<rect x="${X(o.zone[0])}" y="${y - 14}" width="${X(o.zone[1]) - X(o.zone[0])}" height="14" fill="${JAUNE}" opacity="0.6"/>` + tx((X(o.zone[0]) + X(o.zone[1])) / 2, y - 22, o.zoneLab || '', { t: 14, c: '#b45309' });
  const drap = (v, l1, l2, c, hh) => `<path d="M${X(v)} ${y}V${y - hh}" stroke="${c}" stroke-width="3"/><path d="M${X(v)} ${y - hh}h${v > 1.7 ? 70 : -70}v26h${v > 1.7 ? -70 : 70}z" fill="${c}" opacity="0.18" stroke="${c}" stroke-width="2"/>`
    + tx(X(v) + (v > 1.7 ? 35 : -35), y - hh + 18, l1, { t: 14, c }) + tx(X(v), y - hh - 10, l2, { t: 14, c });
  if (o.etiq !== false) h += drap(1.52, '1,52', o.l52 || 'l\'étiquette', BLEU, 120);
  if (o.apa !== false) h += drap(1.8, '1,80', o.l80 || '3APA', VERT, 120);
  if (o.obs) h += `<path d="M${X(1.67)} ${y - 4}l-8 -14h16z" fill="${ROUGE}"/>` + tx(X(1.67), y - 26, 'labo : 1,67', { t: 14, c: ROUGE });
  return h;
}
/* trois familles de tests */
function familles(i) {
  const F = [['Paramétrique', 'un modèle connu, f(x | θ) :', 'on teste le paramètre θ'], ['Non paramétrique', 'pas de modèle explicite :', 'on compare des populations'], ['D\'adéquation', 'le modèle colle-t-il aux données ?', 'ex. : la loi normale']];
  return F.map(([t, a, b], k) => `<g opacity="${i == null || i === k ? 1 : 0.35}">${boite(40 + k * 280, 120, 260, [[t, k === i ? BLEU : ENCRE], [a, GRIS], [b, GRIS]], { t: 15, bord: k === i ? BLEU : '#c9d2e3' })}</g>`).join('')
    + tx(450, 80, 'trois grandes familles de tests', { t: 16 });
}

const SCRIPT5 = [
  [-1, '# Les deux lois de la moyenne (déjà dans ton script)'], [-1, 'm1 <- 1.80  # mu H0'], [-1, 'm2 <- 1.52 # mu HA'], [-1, 'mobs=1.67'],
  [3, 'sd1 <- .5/sqrt(25) # sigma H0'],
  [4, '# Temps 4 : la valeur critique'], [4, 'z_crit <- qnorm(0.05, m1, sd1)'],
  [5, '# La p-valeur'], [5, 'pnorm((1.67-1.80)/.5*sqrt(25))'],
  [6, '# Temps 5 : le risque beta'], [6, '1-pnorm((1.80-1.52)/.5*sqrt(25)+qnorm(.05))'],
  [7, '# Hypothèses permutées : le fabricant'], [7, '1-pnorm((1.67-1.52)/.5*sqrt(25))'], [7, '1.52+qnorm(0.95)*.5/sqrt(25)']
];
const CHAMPS5 = [[-1, 'Énoncé', 'σ = 0,5 ; n = 25 ; m̂ = 1,67 ; α = 5 %'], [1, 'H₀ / H₁', 'm = 1,80 / m = 1,52'], [2, 'Type', 'HS-HS (σ connu)'], [3, 'sd1', '0,1'],
  [4, 'Seuil z_crit', '1,636'], [5, 'p-valeur', '0,0968'], [6, 'Décision ; β', 'H₀ conservée ; β = 0,124'], [7, 'Fabricant : p*, s*', '0,0668 ; 1,684 : H₀* conservée'], [8, 'Seuil 1,66', 'α = β = 0,081']];

JEU.niveau('m4-n5', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE5 },
  description: 'Les deux courbes en cloche de la teneur moyenne en sel de 25 pizzas, centrées sur 1,80 (hypothèse de 3APA, en vert) et sur 1,52 (l\'étiquette, en bleu), avec le seuil, la moyenne mesurée 1,67 et les aires des risques',
  astuce: 'Courbe verte : la moyenne si 3APA a raison (1,80) ; courbe bleue : si l\'étiquette dit vrai (1,52). Les aires coloriées sont des probabilités calculées par R.',
  panneau: fabriqueScript(SCRIPT5, CHAMPS5, 'Le test du sel', 'H₀ : m = 1,80 · H₁ : m = 1,52 · σ connu'),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `L'OMS recommande au plus 5 g de sel par jour. Une nouvelle pizza affiche sur son emballage <b>1,52 g de sel pour 100 g</b>. Les membres de 3APA (Association amicale des amateurs de pizza authentique) la trouvent plus salée : pour eux, la teneur est plutôt de <b>1,80 g/100 g</b>.
        <p>Un laboratoire indépendant mesure <b>n = 25 pizzas</b> prises au hasard dans différents points de vente. On note X la teneur en sel (g/100 g) d'une pizza, et on admet X ~ N(m ; σ²) avec <b>σ = 0,50 connu</b>. Le laboratoire trouve une moyenne de <b>1,67 g/100 g</b>.</p>
        <p>Ta mission : mener le test complet, au risque α = 5 %, en <b>cinq temps</b> : les hypothèses, la statistique, sa loi sous H₀, la règle (seuil et p-valeur), la conclusion. Tout se calcule avec <code>qnorm</code> et <code>pnorm</code>. Puis refaire le test du point de vue du fabricant, et rendre la décision indépendante de celui qui choisit H₀.</p>`,
      async scene(S, r) {
        const g = S.dessine(`<g>${tx(450, 60, 'qui est le plus proche de la réalité ?', { t: 17 })}${axeSel({ obs: true })}</g>`);
        if (r.anim) await S.apparait(g, 600);
      } },

    { titre: 'Temps 1 : les hypothèses',
      cours: [
        { texte: '<p>Rappel : H₀ est l\'hypothèse de référence, celle à laquelle on tient, ou qu\'on ne veut abandonner que sur preuve. On ne la rejette que si les données la contredisent nettement ; l\'autre valeur devient H₁.</p>',
          faire: 'Regarde le point de vue du fabricant.', action: { bouton: 'Le point de vue du fabricant' },
          apres: '<p>Le fabricant tient à son étiquette : pour lui, H₀ : m = 1,52, contre H₁ : m = 1,80. Il ne changera d\'avis que si les mesures le contredisent nettement.</p>',
          async scene(S, c) {
            const vu = c.anim || c.fait, g = S.dessine(`<g>${axeSel({ l52: vu ? 'H₀ du fabricant' : 'l\'étiquette', l80: vu ? 'son H₁' : '3APA' })}</g>`);
            if (c.anim) await S.apparait(g, 500);
          } }
      ],
      q: { colonne: true, p: 'Tu es membre de 3APA. Quelles hypothèses poses-tu ?', o: [
        ['H₀ : m = 1,80 contre H₁ : m = 1,52', true, '3APA affirme 1,80 : c\'est son hypothèse de travail, H₀. La valeur du fabricant devient l\'alternative.'],
        ['H₀ : m = 1,52 contre H₁ : m = 1,80', false, 'Ce sont les hypothèses du fabricant, qui tient à son étiquette. Pour 3APA, la référence est 1,80.'],
        ['H₀ : m = 1,67 contre H₁ : m ≠ 1,67', false, '1,67 est la mesure du laboratoire : les hypothèses se posent avant de voir les données, à partir de ce que chacun affirme.']] },
      scene: (S, r) => S.dessine(`<g>${axeSel({ l80: r.repondu ? 'H₀ de 3APA' : '3APA', l52: r.repondu ? 'H₁' : 'l\'étiquette' })}</g>`) },

    { titre: 'Simple ou composite',
      cours: [
        { texte: H.def('Hypothèse simple (HS) :', 'elle fixe complètement le modèle (tous ses paramètres).') + H.def('Hypothèse composite (HC) :', 'elle ne le fixe pas complètement.')
            + '<p>Pour une loi de Poisson 𝒫(λ) : λ = λ₀ est simple, λ &gt; λ₀ est composite. Pour une loi normale :</p>',
          faire: 'Essaie les trois cas.', action: { bascule: ['m = 1,80, σ connu', 'm &lt; 1,80', 'm = 1,80, σ inconnu'] },
          apres: ['<p><b>Simple</b> : m et σ sont fixés. Nos deux hypothèses sont de ce type : le test est HS-HS.</p>',
            '<p><b>Composite</b> : m peut prendre toute une plage de valeurs.</p>',
            '<p><b>Composite</b> : m est fixé, mais σ reste inconnu.</p>'],
          scene: (S, c) => S.dessine(`<g>${axeSel({ etiq: c.choix !== 1, apa: c.choix !== 1, zone: c.choix === 1 ? [1.4, 1.8] : null, zoneLab: 'm < 1,80 : toute une plage', l80: c.choix === 2 ? 'm = 1,80, σ = ?' : '3APA' })}</g>`) },
        { texte: '<p>Ces tests sur un paramètre d\'un modèle connu sont des tests <b>paramétriques</b>. Il en existe d\'autres familles.</p>',
          faire: 'Ouvre les trois familles.', action: { bascule: ['paramétrique', 'non paramétrique', 'adéquation'] },
          apres: ['<p>Un modèle f(x | θ) est supposé connu ; les hypothèses portent sur θ (ici, la moyenne m).</p>', '<p>Pas de modèle explicite ; on compare souvent deux populations ou plus.</p>',
            '<p>On teste si les données peuvent venir d\'une loi donnée, par exemple normale : c\'est ce qui permet ensuite d\'utiliser un test paramétrique.</p>'],
          scene: (S, c) => S.dessine(`<g>${familles(c.choix)}</g>`) }
      ],
      q: { colonne: true, p: 'Si 3APA disait seulement « la teneur dépasse celle de l\'étiquette », on testerait H₀ : m = 1,52 contre H₁ : m &gt; 1,52 (σ connu). Quel type de test ?', o: [
        ['HS-HC', true, 'H₀ fixe m (et σ est connu) : simple. H₁ : m &gt; 1,52 laisse m libre au-dessus de 1,52 : composite.'],
        ['HS-HS', false, 'H₁ : m &gt; 1,52 ne donne pas une valeur de m mais une plage : elle est composite.'],
        ['HC-HC', false, 'H₀ : m = 1,52 avec σ connu fixe tout le modèle : elle est simple.']] },
      scene: (S, r) => S.dessine(`<g>${axeSel({ apa: false, zone: [1.52, 1.9], zoneLab: r.repondu ? 'H₁ : m > 1,52 (composite)' : 'H₁ : m > 1,52', l52: 'H₀ : m = 1,52' })}</g>`) },

    { titre: 'Temps 2 et 3 : la statistique et sa loi',
      cours: [
        { texte: '<p>Temps 2 : la statistique décisionnelle est la <b>moyenne m̂</b> des 25 mesures. Temps 3 : sa loi si H₀ est vraie. Une moyenne varie moins qu\'une pizza seule :</p>'
            + APD.f('m̂ ~ N(m ; σ² / n) : écart-type σ / √n'),
          faire: 'Compare une pizza et la moyenne de 25.', action: { bascule: ['une pizza', 'la moyenne de 25'] },
          apres: ['<p>Une pizza : écart-type σ = 0,5, une cloche large.</p>', '<p>La moyenne de 25 pizzas : écart-type 0,5 / √25 = 0,1, cinq fois moins. Si H₀ est vraie, m̂ suit N(1,80 ; 0,1²).</p>'],
          scene: (S, c) => S.dessine(`<g>${RN.svg}${RN.courbe(fX, { couleur: GRIS, pointille: c.choix === 1 })}${tx(RN.X(2.05), RN.Y(0.75) - 12, 'une pizza : σ = 0,5', { t: 14, c: GRIS, a: HALO })}${c.choix === 1 ? RN.courbe(fS0, { couleur: VERT }) + tx(RN.X(1.8), RN.Y(3.99) - 10, 'moyenne de 25 : écart-type 0,1', { t: 14, c: VERT, a: HALO }) : ''}</g>`) }
      ],
      q: { p: 'Dans le script, <code>m1</code> est la moyenne de H₀ (1,80) et <code>m2</code> celle de H₁ (1,52). Écris <code>sd1</code>, l\'écart-type de la moyenne des 25 pizzas sous H₀.', r: {
        depart: 'sd1 <- ___/___ # sigma H0\nsd1',
        choix: [
          ['.5', ['.5^2', '.5^2 est la variance d\'une pizza : la variance de m̂ est σ² / n, mais son écart-type est σ / √n. R trouve 0,05.']],
          ['sqrt(25)', ['25', 'σ / n = 0,02 : on divise la variance par n, donc l\'écart-type par √n.'], ['sqrt(24)', 'n − 1 n\'a rien à faire ici : σ est connu. R trouve 0,102.']]
        ],
        indices: ['La variance de la moyenne est σ² / n.', 'L\'écart-type est la racine de la variance : σ / √n = .5/sqrt(25).'],
        valeurs: ['sd1'],
        ex: 'sd1 = 0,1. Si H₀ est vraie, m̂ suit N(1,80 ; 0,1²) : c\'est la courbe verte.' } },
      scene: (S, r) => S.dessine(`<g>${sel({ h1: false, d: r.repondu ? [['si H₀ : N(1,80 ; 0,1²)'], [`sd1 = ${virg(r.R.sd1 ?? 0.1, 3)}`, VERT]] : null })}</g>`) },

    { titre: 'Temps 4 : le seuil',
      cours: [
        { texte: '<p>H₁ (1,52) est à gauche de H₀ (1,80) : on choisit H₁ si m̂ est <b>assez petite</b>, m̂ ≤ s. Le seuil laisse une aire α à gauche sous H₀ :</p>'
            + APD.f('s = m<sub>0</sub> + u<sub>α</sub> σ / √n') + '<p>où u<sub>α</sub> est le quantile d\'ordre α de N(0 ; 1).</p>',
          faire: 'Regarde u_α pour 10 %, 5 % et 1 %.', action: { bascule: ['α = 10 %', 'α = 5 %', 'α = 1 %'] },
          apres: c => `<p>u<sub>α</sub> = ${['−1,28', '−1,64', '−2,33'][c.choix]} : pour les valeurs usuelles de α, u<sub>α</sub> est <b>négatif</b>, et le seuil tombe à gauche de m₀, du bon côté, vers H₁.</p>`,
          scene: (S, c) => { const s = [1.671845, SEL.s, 1.567365][c.choix ?? 1]; S.dessine(`<g>${sel({ zA: c.choix == null ? null : s, s: c.choix == null ? null : s, sLab: 'seuil < 1,80' })}</g>`); } },
        { texte: '<p>Avec la formule, pour α = 5 % :</p>',
          faire: 'Exécute.', action: { r: '1.8+qnorm(0.05)*.5/sqrt(25)', valeurs: [] },
          apres: '<p>s = 1,6355 : on choisit H₁ (l\'étiquette) si la moyenne mesurée est au plus 1,636.</p>',
          scene: (S, c) => S.dessine(`<g>${sel({ zA: c.fait ? SEL.s : null, s: c.fait ? SEL.s : null, g: c.fait ? [['α = 5 %'], ['s = 1,636', ROUGE]] : null })}</g>`) }
      ],
      q: { p: 'Autre écriture : le quantile d\'ordre α de N(m1 ; sd1²), directement. Complète la valeur critique <code>z_crit</code> pour α = 5 %.', r: {
        depart: 'z_crit <- qnorm(___, ___, sd1)\nz_crit',
        choix: [
          ['0.05', ['0.95', 'qnorm(0,95, …) = 1,964 : un seuil à droite de 1,80, du côté opposé à H₁.'], ['0.025', '0,025 = α / 2 sert aux tests bilatéraux. Ici H₁ est d\'un seul côté : R trouve 1,604, un seuil trop sévère.']],
          ['m1', ['m2', 'Le seuil se calcule sous H₀ (m1 = 1,80) : c\'est elle qui fixe le risque α. Avec m2, R trouve 1,356.'], ['mobs', 'Le seuil se fixe avant de voir les données, sous H₀ : jamais avec la mesure.']]
        ],
        indices: ['Une aire α à gauche, sous la loi de H₀.', 'qnorm(0.05, m1, sd1) : la moyenne m1 de H₀, l\'écart-type sd1.'],
        valeurs: ['z_crit'],
        ex: 'z_crit = 1,6355, comme avec la formule : deux écritures du même seuil.' } },
      scene: (S, r) => { const s = r.R.z_crit ?? (r.repondu ? SEL.s : null); const ok = nb(s) && s > 1.15 && s < 2.2; S.dessine(`<g>${sel({ zA: ok ? s : null, s: ok ? s : null, g: [['α : à gauche de s, sous H₀'], [nb(s) ? `s = ${virg(s, 3)}` : 's = ?', ROUGE]] })}</g>`); } },

    { titre: 'Temps 4 : la p-valeur',
      cours: [
        { texte: '<p>Autre façon de décider : la p-valeur. H₁ est à gauche : « au moins aussi loin de H₀ », c\'est une moyenne <b>au plus</b> égale à celle observée, sous H₀.</p>' + APD.f('p-valeur = P(m̂ ≤ m̂<sub>obs</sub> | H<sub>0</sub>)'),
          faire: 'Essaie 1,62 et 1,75.', action: { bascule: ['m̂ = 1,62', 'm̂ = 1,75'] },
          apres: '<p>1,62 : 0,036 ; 1,75 : 0,309. Plus la moyenne s\'éloigne de 1,80 vers 1,52, plus la p-valeur est petite.</p>',
          scene: (S, c) => { const m = c.choix === 1 ? 1.75 : 1.62; S.dessine(`<g>${sel({ zP: c.choix == null ? null : m, obs: m, g: [['p-valeur'], [c.choix == null ? '= ?' : `= ${virg(m === 1.75 ? 0.3085375 : 0.03593032, 4)}`, VIOLET]] })}</g>`); } },
        { texte: '<p>Pour la calculer, on <b>centre et réduit</b> : si H₀ est vraie, (m̂ − 1,80) / (0,5 / √25) suit N(0 ; 1). Diviser par 0,5 / √25, c\'est diviser par 0,5 puis multiplier par √25. On lit ensuite la probabilité avec <code>pnorm</code>, l\'aire à gauche de N(0 ; 1).</p>',
          faire: 'Compare la moyenne et sa version centrée réduite.', action: { bascule: ['m̂ = 1,67', '(1,67 − 1,80) / 0,1'] },
          apres: ['<p>m̂ = 1,67 est à 0,13 sous 1,80.</p>', '<p>−0,13 / 0,1 = −1,3 : la moyenne est à 1,3 écart-type sous H₀.</p>'],
          scene: (S, c) => S.dessine(`<g>${sel({ h1: false, obs: 1.67, g: c.choix === 1 ? [['centrée réduite'], ['(1,67 − 1,80)/0,1 = −1,3', VIOLET]] : null })}</g>`) }
      ],
      q: { p: 'Calcule la p-valeur de la mesure du laboratoire, m̂ = 1,67.', r: {
        depart: '___',
        choix: [
          ['pnorm((1.67-1.80)/.5*sqrt(25))',
            ['1-pnorm((1.67-1.80)/.5*sqrt(25))', 'L\'aire à droite (0,903) regarde du côté opposé à H₁. H₁ = 1,52 est à gauche.'],
            ['pnorm((1.67-1.80)/.5)', 'Sans √25, tu réduis par l\'écart-type d\'une pizza (0,5) au lieu de celui de la moyenne (0,1) : R trouve 0,397.'],
            ['pnorm((1.67-1.80)/.5/sqrt(25))', 'Diviser par 0,5 / √25, c\'est multiplier par √25, pas diviser encore : R trouve 0,479.']]
        ],
        indices: ['Centrer (− 1,80), réduire (÷ 0,5, × √25), puis l\'aire à gauche avec pnorm.'],
        ex: 'p-valeur = 0,0968 : si 3APA a raison, une moyenne aussi basse arrive presque une fois sur dix.' } },
      scene: (S, r) => S.dessine(`<g>${sel({ zP: r.repondu ? 1.67 : null, obs: 1.67, g: [['p-valeur'], [r.repondu ? `= ${virg(SEL.p, 4)}` : '= ?', VIOLET]] })}</g>`) },

    { titre: 'Temps 5 : conclure',
      cours: [
        { texte: '<p>Les deux règles donnent toujours la même décision : <b>D₁ si m̂ ≤ s</b>, ou <b>D₁ si p-valeur &lt; α</b>. Au risque α = 5 % :</p>',
          faire: 'Décide des deux façons.', action: { bascule: ['avec le seuil', 'avec la p-valeur'] },
          apres: ['<p>1,67 &gt; 1,636 : m̂ n\'est pas dans la région critique.</p>', '<p>0,0968 ≥ 0,05 : le test n\'est pas significatif.</p><p>Dans les deux cas, D̄₁ : <b>H₀ est conservée</b>, m = 1,80 pour 3APA.</p>'],
          scene: (S, c) => S.dessine(`<g>${c.choix === 1 ? sel({ zP: 1.67, obs: 1.67, g: [['p = 0,0968'], ['≥ α = 0,05', VERT]] }) : sel({ zA: SEL.s, s: SEL.s, obs: 1.67, g: c.choix === 0 ? [['m̂ = 1,67'], ['&gt; s = 1,636', VERT]] : null })}</g>`) },
        { texte: '<p>H₀ est conservée : on doit évaluer β, la probabilité de la conserver alors que H₁ est vraie, c\'est-à-dire m̂ &gt; s sous H₁. En centrant et réduisant sous H₁ :</p>'
            + APD.f('β = 1 − F(√n (m<sub>0</sub> − m<sub>1</sub>) / σ + u<sub>α</sub>)') + '<p>où F est la fonction de répartition de N(0 ; 1), <code>pnorm</code> dans R.</p>',
          faire: 'Montre β sur la scène.', action: { bouton: 'Montrer β' },
          apres: '<p>L\'aire jaune : à droite du seuil, sous la courbe bleue de H₁.</p>',
          async scene(S, c) { const g = S.dessine(`<g>${sel({ zA: SEL.s, zB: c.anim || c.fait ? SEL.s : null, s: SEL.s })}</g>`); if (c.anim) await S.apparait(g, 400); } }
      ],
      q: { p: 'Calcule β pour α = 5 %.', r: {
        depart: '___',
        choix: [
          ['1-pnorm((1.80-1.52)/.5*sqrt(25)+qnorm(.05))',
            ['pnorm((1.80-1.52)/.5*sqrt(25)+qnorm(.05))', 'Sans le « 1 − », c\'est la puissance 1 − β (0,876) : la probabilité de choisir H₁ quand elle est vraie.'],
            ['1-pnorm((1.80-1.52)/.5*sqrt(25)+qnorm(.95))', 'u<sub>α</sub> est le quantile d\'ordre α = 0,05 (négatif), pas 0,95 : R trouve un β quasi nul.'],
            ['1-pnorm((1.80-1.52)/.5+qnorm(.05))', 'Il manque √n : la moyenne de 25 pizzas a un écart-type 0,5 / √25. R trouve 0,861.']]
        ],
        indices: ['β = 1 − F(√n (m₀ − m₁)/σ + u_α), avec F = pnorm et u_α = qnorm(.05).'],
        ex: 'β = 0,124 : H₀ est conservée avec un risque de seconde espèce plus grand que α = 0,05.' } },
      async scene(S, r) {
        S.dessine(`<g>${sel({ zA: SEL.s, zB: SEL.s, s: SEL.s, obs: 1.67, d: r.repondu ? [['β = 0,124', '#b45309'], ['α = 0,05', ROUGE]] : null })}</g>`);
        if (!r.repondu) return;
        const t = S.dessine(APD.tampon(240, 210, 'H₀ CONSERVÉE', VERT));
        if (r.anim) await S.apparait(t, 400);
      } },

    { titre: 'L\'autre point de vue',
      cours: [
        { texte: '<p>Refaisons le test avec les hypothèses du fabricant : H₀* : m = 1,52 contre H₁* : m = 1,80. Cette fois, H₁* est <b>à droite</b> de H₀*.</p>',
          faire: 'Compare les deux points de vue.', action: { bascule: ['3APA', 'le fabricant'] },
          apres: ['<p>3APA : région critique à gauche (m̂ ≤ s), p-valeur = aire à gauche de m̂ sous 1,80.</p>',
            '<p>Fabricant : région critique à droite (m̂ ≥ s*), avec s* = m₀* + u<sub>1−α</sub> σ/√n ; p-valeur = aire à <b>droite</b> de m̂ sous 1,52, soit 1 − F(…).</p>'],
          scene: (S, c) => S.dessine(`<g>${c.choix === 1 ? sel({ fab: true, obs: 1.67 }) : sel({ zA: SEL.s, s: SEL.s, obs: 1.67 })}</g>`) }
      ],
      q: { p: 'Point de vue du fabricant (H₀* : m = 1,52 ; H₁* : m = 1,80). Calcule la p-valeur p*, puis le seuil s*, à α = 5 %.', r: {
        depart: '___\n___',
        choix: [
          ['1-pnorm((1.67-1.52)/.5*sqrt(25))',
            ['pnorm((1.67-1.52)/.5*sqrt(25))', 'H₁* est à droite : au moins aussi loin, c\'est m̂ ≥ 1,67. L\'aire à gauche (0,933) est du mauvais côté.'],
            ['1-pnorm((1.67-1.80)/.5*sqrt(25))', 'Sous H₀*, la moyenne vaut 1,52 : 1,80 est maintenant l\'alternative. R trouve 0,903.']],
          ['1.52+qnorm(0.95)*.5/sqrt(25)',
            ['1.52+qnorm(0.05)*.5/sqrt(25)', 'Le quantile α (1,356) est à gauche de 1,52 ; la région critique est maintenant à droite : quantile 1 − α.'],
            ['1.8+qnorm(0.95)*.5/sqrt(25)', 'Le seuil se calcule sous H₀*, centrée sur 1,52 : R trouve 1,964 avec 1,8.']]
        ],
        indices: ['Tout se calcule sous H₀* (1,52), du côté droit : 1 − pnorm pour la p-valeur, qnorm(0.95) pour le seuil.'],
        ex: 'p* = 0,0668 ≥ 0,05 et 1,67 &lt; s* = 1,684 : H₀* conservée. Sur les mêmes données, 3APA garde 1,80 et le fabricant garde 1,52 ! Chacun a intérêt à poser sa propre valeur en H₀. Et β* = 0,124, comme β.' } },
      scene: (S, r) => S.dessine(`<g>${sel({ fab: true, zA: r.repondu ? SEL.sE : null, zP: r.repondu ? 1.67 : null, s: r.repondu ? SEL.sE : null, sLab: 's* = 1,684', obs: 1.67, d: r.repondu ? [['p* = 0,0668', VIOLET], ['H₀* conservée', VERT]] : null })}</g>`) },

    { titre: 'Une décision qui ne dépend plus de H₀',
      cours: [
        { texte: '<p>Le choix de H₀ ne pèse plus si les deux risques α et β sont égaux. Première solution : augmenter le nombre de pizzas, jusqu\'à la première taille où β passe sous α = 5 %.</p>',
          faire: 'Essaie 25, 34 et 35 pizzas.', action: { bascule: ['n = 25', 'n = 34', 'n = 35'] },
          apres: '<p>β = 0,124 pour 25 pizzas, 0,0526 pour 34, 0,0476 pour 35 : il faut <b>35 pizzas</b> pour que β passe sous 5 %.</p>',
          scene: (S, c) => { const n = [25, 34, 35][c.choix ?? 0], b = { 25: 0.1240152, 34: 0.05256466, 35: 0.04764287 }[n]; S.dessine(`<g>${grapheN([[25, 1 - 0.1240152], [34, c.vus?.has(1) ? 1 - 0.05256466 : null], [35, c.vus?.has(2) ? 1 - 0.04764287 : null]], n, { titre: 'puissance 1 − β du test de 3APA (α = 5 %)', cible: 0.95 })}${boite(600, 170, 210, [[`n = ${n}`], [c.choix == null ? 'β = ?' : `β = ${virg(b, 4)}`, '#b45309']], { t: 14 })}</g>`); } },
        { texte: '<p>Seconde solution, sans nouvelles mesures : prendre comme seuil le <b>milieu</b> des deux seuils s (3APA) et s* (fabricant).</p>',
          faire: 'Place les deux seuils, puis leur milieu.', action: { bascule: ['s et s*', 'le milieu'] },
          apres: ['<p>s = 1,636 et s* = 1,684.</p>', '<p>(1,636 + 1,684) / 2 = 1,66 : les termes en u<sub>α</sub> se compensent (u<sub>1−α</sub> = −u<sub>α</sub>), et il reste le milieu des deux moyennes.</p>'],
          scene: (S, c) => S.dessine(`<g>${sel({ s: c.choix === 1 ? SEL.mil : null, sLab: 'milieu : 1,66' })}${c.choix != null ? RN.marque(SEL.s, { label: 's', couleur: GRIS, haut: 200 }) + RN.marque(SEL.sE, { label: 's*', couleur: GRIS, haut: 200 }) : ''}</g>`) }
      ],
      q: { colonne: true, p: 'Quel seuil commun rend α et β égaux, quelle que soit l\'hypothèse posée en H₀ ?', o: [
        ['(m₀ + m₁) / 2 = 1,66', true, 'Le milieu des deux moyennes : avec ce seuil, α = β = 0,0808. Et 1,67 &gt; 1,66 : on conclut m = 1,80, quel que soit le choix de H₀.'],
        ['(m₀ − m₁) / 2 = 0,14', false, '0,14 est la demi-distance entre les deux moyennes, pas leur milieu : une erreur de signe fréquente. Un seuil à 0,14 ne choisirait jamais H₁.'],
        ['m₀ + m₁ / 2 = 2,56', false, 'Sans parenthèses, on divise m₁ seul : 1,80 + 0,76 = 2,56. Le milieu est (m₀ + m₁) / 2.']] },
      scene: (S, r) => S.dessine(`<g>${sel({ zA: r.repondu ? SEL.mil : null, zB: r.repondu ? SEL.mil : null, s: SEL.mil, sLab: 's = 1,66', obs: 1.67, d: r.repondu ? [['α = 0,0808', ROUGE], ['β = 0,0808', '#b45309']] : null })}</g>`) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu as mené un test complet, de bout en bout, avec R.'
        + H.cle('les cinq temps : <b>1.</b> hypothèses (H₀ = la valeur qu\'on défend ; HS : modèle entièrement fixé, HC : non) ; <b>2.</b> statistique (la moyenne m̂) ; '
          + '<b>3.</b> sa loi sous H₀ : N(m₀ ; σ²/n), écart-type <code>.5/sqrt(25)</code> ; <b>4.</b> la règle : seuil <code>1.8+qnorm(0.05)*.5/sqrt(25)</code> = <code>qnorm(0.05, m1, sd1)</code> '
          + '(H₁ à gauche ; <code>qnorm(0.95)</code> si H₁ est à droite) ou p-valeur <code>pnorm((1.67-1.80)/.5*sqrt(25))</code> (centrer, réduire, aire du côté de H₁) ; '
          + '<b>5.</b> conclure (D₁ si m̂ ≤ s, ou p &lt; α), et si H₀ est conservée, évaluer β <code>1-pnorm((1.80-1.52)/.5*sqrt(25)+qnorm(.05))</code>. '
          + 'Sel : s = 1,636, p = 0,0968, H₀ conservée, β = 0,124. Chacun garde sa H₀ : pour une décision neutre, seuil (m₀ + m₁)/2 = 1,66 (α = β = 0,081) ou n = 35 pizzas.'),
      scene: (S) => S.dessine(`<g>${sel({ zA: SEL.mil, zB: SEL.mil, s: SEL.mil, sLab: 's = 1,66', obs: 1.67 })}</g>`) }
  ]
});
})();
