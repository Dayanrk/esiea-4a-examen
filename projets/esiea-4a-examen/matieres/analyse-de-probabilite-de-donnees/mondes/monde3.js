/* Monde 3 · Probabilités (le blackjack) — niveaux m3-n1 à m3-n3 (version 3 : uniquement le code de session1).
   Source (non affichée) : session1.ipynb (les deux dossiers, « Le Blackjack ») : règles, étape 1 (set.seed(30), valeurs_cartes,
   jeu, creationSabot, sabot <- sample(creationSabot(jeu, 1)), actuSabot), étape 2 (probabilité discrète, estimation par
   maximum de vraisemblance Px10, table / prop.table, exercices 1 et 2, A ∩ B, avec / sans remise, sabot_t1, sabot_t2,
   P_A, P_BsA, P_AB, Bayes, probabilités totales P_nA, P_BsnA, P_B, exercice as puis > 6), étape 3 (blackjack a priori,
   (16*4)/(factorial(52)/(factorial(2)*factorial(50)))).
   Tout le code juste du jeu est une ligne de session1 (contrôle : _r-verif.js --source). Nombres (Rscript, identiques à la
   source) : Px10 = 0.3076923, P(X < 10) = 0.6153846, exercice 2 = 0.1656805, P_BsA = 0.2941176, P_AB = 0.09049774,
   exercice as puis > 6 : 0.04675716, P_nA = 0.6923077, P_BsnA = 0.3137255, P_B = 0.3076923, blackjack 0.04826546.
   Sans code dans la source, donc enseignés sans code : le sabot de 6 paquets (QCM), Bayes P(A | B) (QCM).
   Écart de la source : tirerCarte finit par return(carte) au lieu de return(cartes) (« object 'carte' not found ») ; la
   fonction n'est pas utilisée ici. */
(() => {
const { D, H } = JEU;
const BRUN = '#b45309', VERT = '#157347', ROUGE = '#b42318', BLEU = '#2554c7', ENCRE = '#1b2440', GRIS = '#55607a', VIOLET = '#6d28d9';
const T = D.txt;
const gras = (c = ENCRE, t = 16) => `font-size="${t}" font-weight="800" fill="${c}"`;
const DEB = ' text-anchor="start"', FIN = ' text-anchor="end"';
const virg = (v, d = 3) => String(Math.round(v * 10 ** d) / 10 ** d).replace('.', ',');
const fait = (r, k) => r.i > k || (r.i === k && r.repondu);
const VALS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const FACES = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R', 'A'];
const VFACE = [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 10, 10, 11];
const face = v => v === 11 ? 'A' : String(v);
/* le sabot mélangé : set.seed(30) ; sample(creationSabot(jeu, 1)), sortie de R recopiée (pour dessiner) */
const SABOT = [10, 10, 8, 11, 10, 11, 9, 4, 5, 4, 7, 11, 2, 5, 10, 10, 8, 6, 10, 2, 4, 10, 10, 6, 10,
  10, 8, 8, 3, 7, 7, 5, 2, 5, 3, 3, 7, 3, 6, 2, 10, 10, 6, 9, 9, 10, 11, 10, 10, 9, 4, 10];
const LOI = VALS.map(v => [v, (v === 10 ? 16 : 4) / 52]);

/* ---------------- dessins communs ---------------- */
function carte(t, x, y, o = {}) {
  return `<g ${o.k ? `data-k="${o.k}"` : ''} transform="translate(${x} ${y}) scale(${o.s || 1})" opacity="${o.op ?? 1}">`
    + (o.halo ? `<rect x="-34" y="-46" width="68" height="92" rx="11" fill="${o.halo === true ? '#ffd84d' : o.halo}" opacity=".85"/>` : '')
    + APD.carte(t, { rouge: o.rouge, symbole: o.symbole, dos: o.dos })
    + (o.sous ? T(0, 60, o.sous, gras(o.cs || ENCRE, o.ts || 15)) : '') + '</g>';
}
/* petite carte (28 × 38) */
const mini = (t, x, y, o = {}) => `<g transform="translate(${x} ${y})" opacity="${o.op ?? 1}">`
  + `<rect x="-14" y="-19" width="28" height="38" rx="4" fill="${o.fond || '#fff'}" stroke="${o.trait || ENCRE}" stroke-width="${o.ep || 1.4}" ${o.pointille ? 'stroke-dasharray="3 3"' : ''}/>`
  + T(0, 5, t, `font-size="${t.length > 1 ? 12 : 13}" font-weight="800" fill="${o.ct || ENCRE}"`) + '</g>';
const SURL = { fond: '#fde7c8', trait: BRUN, ep: 2.4 };
const SURLB = { fond: '#dbe7ff', trait: BLEU, ep: 2.4 };
/* les 52 cartes du paquet jeu : une famille par rangée ; style(valeur, rang) → options de mini */
function grilleJeu(x0, y0, style) {
  let h = '';
  for (let f = 0; f < 4; f++) FACES.forEach((t, j) => { h += mini(t, x0 + j * 34, y0 + f * 46, style ? style(VFACE[j], f * 13 + j) || {} : {}); });
  return h;
}
/* le sabot mélangé, 13 colonnes × 4 rangées, dans l'ordre du vecteur sabot */
const grilleSabot = (x0, y0, style) => SABOT.map((v, i) => mini(face(v), x0 + (i % 13) * 34, y0 + Math.floor(i / 13) * 46, style ? style(v, i) || {} : {})).join('');
const tapis = () => '<rect x="8" y="8" width="884" height="384" rx="34" fill="#eaf5ee" stroke="#b9dcc5" stroke-width="2"/>';
function boiteSabot(x, y, lignes = []) {
  let h = `<g transform="translate(${x} ${y})"><path d="M-78 -44h128l28 88h-156z" fill="#7c2d12"/><path d="M-66 -34h110l20 64h-130z" fill="${BLEU}" stroke="#bfe3ff" stroke-width="2"/>`
    + '<path d="M-58 -20h106M-58 -6h110M-58 8h114" stroke="#bfe3ff" stroke-width="1.5" opacity=".55"/><rect x="-84" y="40" width="168" height="14" rx="5" fill="#92400e"/></g>';
  lignes.forEach((t, i) => { h += T(x, y + 82 + i * 22, t, i ? gras(GRIS, 15) : gras(ENCRE, 16)); });
  return h;
}
async function glisse(S, svg, de, vers, anim, duree = 420) {
  const g = S.dessine(`<g transform="translate(${(anim ? de : vers).join(' ')})">${svg}</g>`);
  if (!anim) return g;
  await S.tween(duree, k => g.setAttribute('transform', `translate(${de[0] + (vers[0] - de[0]) * k} ${de[1] + (vers[1] - de[1]) * k})`));
  return g;
}
/* barres par valeur de carte (2 à 11) : vals = [[v, p], …] */
function barres(vals, o = {}) {
  const R = APD.repere({ x: o.x ?? 80, y: o.y ?? 60, w: o.w ?? 740, h: o.h ?? 250, de: 1.4, a: 11.6, ymax: o.ymax ?? 0.34,
    grad: VALS.map(v => [v, v === 11 ? '11 (as)' : String(v)]), titre: o.titre ?? 'valeur de la carte X' });
  let h = R.svg + R.barres(vals, { couleur: o.couleur || (() => BRUN), largeur: o.largeur ?? 46 });
  if (o.etiquette) vals.forEach(([v, p]) => { const t = o.etiquette(v, p); if (t) h += T(R.X(v), R.Y(p) - 9, t, gras(ENCRE, 14)); });
  return { R, svg: h };
}
const accolade = (x1, x2, y, t, c = ENCRE) => `<path d="M${x1} ${y + 10}V${y}H${x2}V${y + 10}" fill="none" stroke="${c}" stroke-width="2.5"/>` + T((x1 + x2) / 2, y - 8, t, gras(c, 15));
const encadre = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 14}" fill="${o.fond || '#fff'}" stroke="${o.trait || '#d6deee'}" stroke-width="${o.ep || 2}"/>`;
/* panneau « Ton script » : SCRIPT = [[étape, ligne], …] (étape −1 : déjà connu) */
function script(SCRIPT, r) {
  const lignes = SCRIPT.filter(([k]) => fait(r, k)).map(([, l]) => l);
  const neuves = SCRIPT.filter(([k]) => r.i === k && r.repondu).length;
  return H.code(lignes, neuves ? lignes.length - 1 : -1);
}

/* =====================================================================
   Niveau 1 · Le sabot — probabilité discrète, estimation par maximum de vraisemblance (table, Px10), la loi de X
   (table / sum, prop.table, somme 1), additionner (exercice 1), 6 paquets (sans code), le sabot mélangé (set.seed, sample).
   Source : session1, règles, étapes 1 et 2.
   ===================================================================== */
const PRELUDE1 = 'valeurs_cartes <- c(2:9, 10, 10, 10, 10, 11)\njeu <- rep(valeurs_cartes, 4)\ncreationSabot <- function(jeu, nb_jeux = 6) {\n  return(rep(jeu, nb_jeux))\n}';

/* la table de jeu : croupier en haut, joueur en bas, une carte qui va sortir */
async function table1(S, anim) {
  S.dessine(`<g>${tapis()}${boiteSabot(130, 175, ['sabot'])}${T(372, 106, 'Croupier', gras(ENCRE, 17) + FIN)}${T(372, 306, 'Joueur', gras(ENCRE, 17) + FIN)}</g>`);
  const de = [194, 175];
  const cs = [[carte('10', 0, 0), [430, 300]], [carte('D', 0, 0, { rouge: true, symbole: '♦' }), [430, 100]], [carte('8', 0, 0, { rouge: true }), [496, 300]], [carte('', 0, 0, { dos: true }), [496, 100]]];
  for (const [svg, p] of cs) await glisse(S, svg, de, p, anim);
  const t = S.dessine(`<g>${T(540, 306, '10 + 8 = 18', gras(ENCRE, 20) + DEB)}${carte('?', 760, 200, { halo: true })}</g>`);
  S.dessine(`<g>${T(760, 268, 'la prochaine carte', gras(GRIS, 15))}${T(760, 290, 'vaut-elle 10 ?', gras(BRUN, 17))}</g>`);
  if (anim) await S.apparait(t, 300);
}
/* une barre de longueur 1 découpée : [[part, texte, nom, couleur]] */
function barreUnite(x, y, w, morceaux, titre) {
  let h = T(x, y - 34, titre, gras(ENCRE, 15) + DEB), xx = x;
  for (const [p, t, nom, c] of morceaux) {
    const l = p * w;
    h += `<rect x="${xx}" y="${y}" width="${l}" height="40" fill="${c}" opacity=".88" stroke="#fff" stroke-width="2"/>` + T(xx + l / 2, y + 26, t, gras('#fff', 14)) + T(xx + l / 2, y - 8, nom, `font-size="13" font-weight="700" fill="${ENCRE}"`);
    xx += l;
  }
  return h;
}
const GROUPES = [[v => v <= 9, VERT], [v => v === 10, BRUN], [v => v === 11, BLEU]];
function sceneUnivers(S, choix) {
  const st = (v) => choix == null ? {} : GROUPES[choix][0](v) ? { fond: choix === 0 ? '#dcf2e5' : choix === 1 ? '#fde7c8' : '#dbe7ff', trait: GROUPES[choix][1], ep: 2.4 } : { op: 0.35 };
  const parts = [[32 / 52, '32/52', 'X ≤ 9', VERT], [16 / 52, '16/52', 'X = 10', BRUN], [4 / 52, '4/52', 'X = 11', BLEU]].map((m, i) => choix == null || choix === i ? m : [m[0], m[1], m[2], '#c9d1e0']);
  S.dessine(`<g>${T(450, 30, 'les 52 cartes du paquet jeu (une famille par rangée)', gras(GRIS, 14))}${grilleJeu(246, 66, st)}${barreUnite(150, 312, 600, parts, 'les trois groupes de cartes : leurs probabilités font 1')}</g>`);
}
function sceneCamarade(S, r) {
  const fixe = `<path d="M150 360V250M750 360V250" stroke="${GRIS}" stroke-width="2" stroke-dasharray="5 5"/>${T(150, 380, '0', gras(GRIS, 15))}${T(750, 380, '1', gras(GRIS, 15))}`;
  let h = fixe + barreUnite(150, 120, 600, [[0.6, '0,6', 'X ≤ 9', '#7c89a8'], [0.4, '0,4', 'X = 10', '#7c89a8'], [0.1, '0,1', 'X = 11', ROUGE]], 'la proposition du camarade');
  if (r.repondu) h += T(816, 146, 'somme 1,1', gras(ROUGE, 15) + DEB) + barreUnite(150, 280, 600, [[32 / 52, '32/52', 'X ≤ 9', VERT], [16 / 52, '16/52', 'X = 10', BRUN], [4 / 52, '4/52', 'X = 11', BLEU]], 'les vraies probabilités : somme 1');
  S.dessine(`<g>${h}</g>`);
}
/* compter : la grille du paquet, les cartes favorables surlignées, la fraction */
function sceneCompter(S, v, n, p, o = {}) {
  const st = val => v != null && val === v ? (v === 11 ? SURLB : SURL) : {};
  let h = T(272, 34, 'jeu : les 52 cartes', gras(GRIS, 14)) + grilleJeu(70, 80, st);
  if (v != null) {
    const c = v === 11 ? BLEU : BRUN;
    h += encadre(560, 70, 310, 220, { fond: '#fffaf1', trait: c })
      + T(715, 104, `X = ${v}${v === 11 ? ' (as)' : ''}`, gras(c, 19))
      + T(580, 146, `favorables : ${n ?? '…'}`, gras(ENCRE, 16) + DEB) + T(580, 176, 'possibles : 52', gras(ENCRE, 16) + DEB)
      + (p != null ? T(715, 236, `${n} / 52 = ${virg(p, 4)}`, gras(c, 22)) : '')
      + T(715, 270, o.nom || 'cas favorables / cas possibles', `font-size="13" font-weight="700" fill="${GRIS}"`);
  }
  S.dessine(`<g>${h}</g>`);
}
function sceneLoi(S, o = {}) {
  const vals = o.plat ? VALS.map(v => [v, 0.1]) : LOI;
  const b = barres(vals, { y: 70, couleur: o.couleur || (() => o.plat ? '#9aa6bd' : BRUN), etiquette: o.etiq ? (v, p) => virg(p, 3) : null });
  let h = T(80, 36, o.titre || 'la loi de X : la probabilité de chaque valeur', gras(GRIS, 15) + DEB) + b.svg;
  if (o.plat) h += T(450, b.R.Y(0.1) - 14, '1/10 pour chaque valeur ?', gras(ROUGE, 16));
  if (o.bas != null) h += accolade(b.R.X(2) - 24, b.R.X(9) + 24, b.R.Y(4 / 52) - 34, `X < 10 : ${virg(o.bas, 3)}`, VERT);
  if (o.haut != null) h += accolade(b.R.X(10) - 24, b.R.X(11) + 24, b.R.Y(16 / 52) - 30, `X ≥ 10 : ${virg(o.haut, 3)}`, BRUN);
  S.dessine(`<g>${h}</g>`);
}
/* effectifs pour 1 paquet et 6 paquets */
function sceneSix(S, six, p) {
  const x0 = 210, pas = 58;
  let h = T(450, 40, 'effectif de chaque valeur', gras(GRIS, 15));
  VALS.forEach((v, j) => { h += T(x0 + j * pas, 80, v === 11 ? 'as' : String(v), gras(ENCRE, 15)); });
  const ligne = (y, nom, f, tot, on) => {
    let s = T(x0 - 40, y + 5, nom, gras(on ? ENCRE : GRIS, 15) + FIN);
    VALS.forEach((v, j) => { const dix = v === 10; s += `<rect x="${x0 + j * pas - 24}" y="${y - 18}" width="48" height="32" rx="6" fill="${dix ? '#fde7c8' : '#f4f7fc'}" stroke="${dix ? BRUN : '#c3cde0'}"/>` + T(x0 + j * pas, y + 5, String(f(v)), gras(ENCRE, 15)); });
    return s + T(x0 + 10 * pas, y + 5, `total ${tot}`, gras(GRIS, 15) + DEB);
  };
  h += ligne(130, '1 paquet', v => v === 10 ? 16 : 4, 52, true) + T(450, 186, 'P(X = 10) = 16 / 52 ≈ 0,308', gras(BRUN, 17));
  if (six) h += ligne(250, '6 paquets', v => v === 10 ? 96 : 24, 312, true) + T(450, 306, p != null ? `P(X = 10) = 96 / 312 ≈ ${virg(p, 3)}` : 'P(X = 10) = 96 / 312 = ?', gras(BRUN, 17));
  if (six && p != null) h += APD.tampon(450, 360, 'MÊME PROBABILITÉ', VERT);
  S.dessine(`<g>${h}</g>`);
}
/* le paquet dans l'ordre, puis le sabot mélangé */
function sceneSabot(S, melange) {
  const h = melange ? T(272, 34, 'sabot <- sample(creationSabot(jeu, 1)) : les 52 cartes mélangées', gras(GRIS, 14)) + grilleSabot(70, 80, (v, i) => i === 0 ? SURL : {})
      + encadre(560, 80, 310, 200, { fond: '#fffaf1', trait: BRUN }) + T(715, 120, 'le sabot mélangé', gras(BRUN, 18))
      + T(580, 162, '52 cartes, 16 de valeur 10', gras(ENCRE, 15) + DEB) + T(580, 192, '1re carte : un 10', gras(ENCRE, 15) + DEB) + T(580, 232, 'set.seed(30) : toujours', gras(GRIS, 14) + DEB) + T(580, 254, 'le même mélange', gras(GRIS, 14) + DEB)
    : T(272, 34, 'creationSabot(jeu, 1) : le paquet, dans l\'ordre', gras(GRIS, 14)) + grilleJeu(70, 80);
  S.dessine(`<g>${h}</g>`);
}

const SCRIPT1 = [
  [-1, '# Le paquet (déjà écrit)'], [-1, 'valeurs_cartes <- c(2:9, 10, 10, 10, 10, 11)'], [-1, 'jeu <- rep(valeurs_cartes, 4)'],
  [-1, 'creationSabot <- function(jeu, nb_jeux = 6) {'], [-1, '  return(rep(jeu, nb_jeux))'], [-1, '}'],
  [2, '# 1. Compter les cas'], [2, 'Px10 = table(jeu)[9] / sum(table(jeu))'],
  [3, '# 2. La loi de X'], [3, 'prop.table(table(jeu))'], [3, 'sum(prop.table(table(jeu))[1:8])'],
  [5, '# 3. Le sabot mélangé'], [5, 'set.seed(30)'], [5, 'sabot <- sample(creationSabot(jeu, 1))']
];
function panneau1(r) {
  const nb = [H.champ('jeu', '52 cartes, 16 de valeur 10')];
  if (fait(r, 2)) nb.push(H.champ('Px10 : P(X = 10)', '16/52 ≈ 0,308', r.i === 2 ? 'new' : ''));
  if (fait(r, 3)) nb.push(H.champ('P(X < 10)', '32/52 ≈ 0,615', r.i === 3 ? 'new' : ''));
  if (fait(r, 4)) nb.push(H.champ('6 paquets : P(X = 10)', '96/312 ≈ 0,308', r.i === 4 ? 'new' : ''));
  if (fait(r, 5)) nb.push(H.champ('sabot', '52 cartes mélangées, la 1re est un 10', r.i === 5 ? 'new' : ''));
  return script(SCRIPT1, r) + H.env('data', 'Les probabilités', 'cas favorables / cas possibles', nb.join(''));
}

JEU.niveau('m3-n1', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE1 },
  description: 'Une table de blackjack, les 52 cartes du paquet, la loi de la valeur d\'une carte, puis le sabot mélangé',
  astuce: 'Choisis le code dans les menus : il tourne pour de vrai dans R (▶ Exécuter, gratuit). Seul « Vérifier » compte. À droite, ton script se construit.',
  panneau: panneau1,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Au <b>blackjack</b> (en anglais <i>Black Jack</i>), on joue contre le croupier. Le but : une main dont le total est le plus proche possible de <b>21</b>, sans le dépasser. Les cartes sortent d'un <b>sabot</b>, une boîte où l'on a mélangé un ou plusieurs paquets.
        <p>Valeur des cartes : 2 à 9 valent leur chiffre ; le 10, le valet (V), la dame (D) et le roi (R) valent <b>10</b> ; l'as vaut <b>11</b> (on simplifie : toujours 11). La couleur (cœur, pique…) ne compte pas.</p>
        <p>Dans R, le paquet de 52 cartes est un vecteur de valeurs, <code>jeu</code>, et la fonction <code>creationSabot(jeu, nb_jeux = 6)</code> répète le paquet <code>nb_jeux</code> fois (6 par défaut) pour faire un sabot. Ces lignes sont déjà écrites, à droite.</p>
        <p>Question : quelle est la probabilité que la prochaine carte vaille <b>10</b> ? Ta mission : <b>calculer des probabilités en comptant les cartes dans R</b>, puis <b>mélanger le sabot</b> pour les niveaux suivants.</p>`,
      scene: (S, r) => table1(S, r.anim) },

    { titre: 'Une probabilité discrète',
      cours: [
        { texte: '<p>On note <b>X</b> la valeur de la carte tirée.</p>'
            + H.def('Univers Ω :', 'l\'ensemble des résultats possibles. Ici, les valeurs 2, 3, …, 11.')
            + H.def('Événement :', 'ce dont on cherche la probabilité, par exemple « X = 10 » ou « X &lt; 10 ».')
            + H.def('Probabilité discrète :', 'elle associe à chaque événement E un nombre P(E) compris entre 0 et 1, et la somme des probabilités de tous les résultats possibles vaut 1.')
            + APD.f('0 ≤ P(E) ≤ 1') + APD.f('∑<sub>E ∈ Ω</sub> P(E) = 1'),
          faire: 'Range les 52 cartes en trois groupes.', action: { bascule: ['X ≤ 9', 'X = 10', 'X = 11'] },
          apres: ['<p>32 cartes valent de 2 à 9 : P(X ≤ 9) = 32/52.</p>',
            '<p>16 cartes valent 10 : le 10, le valet, la dame et le roi de chaque famille. P(X = 10) = 16/52.</p>',
            '<p>4 as : P(X = 11) = 4/52. Les trois groupes couvrent toutes les cartes, sans se recouper : 32/52 + 16/52 + 4/52 = 1.</p>'],
          scene: (S, c) => sceneUnivers(S, c.choix) }
      ],
      q: { p: 'Un camarade propose : P(X ≤ 9) = 0,6 ; P(X = 10) = 0,4 ; P(X = 11) = 0,1. Est-ce une probabilité ?', colonne: true, o: [
        ['Non : ces trois cas couvrent tous les résultats, et leur somme fait 1,1', true, '0,6 + 0,4 + 0,1 = 1,1 &gt; 1. Chaque nombre est bien entre 0 et 1, mais la somme sur tous les résultats doit valoir exactement 1.'],
        ['Oui : chaque nombre est entre 0 et 1', false, 'C\'est la première règle seulement. Il faut aussi que la somme sur tous les résultats vaille 1 : ici 1,1.'],
        ['On ne peut pas savoir sans R', false, 'Les deux règles se vérifient de tête : chaque nombre entre 0 et 1, et une somme égale à 1. Ici, la somme fait 1,1.']] },
      scene: (S, r) => sceneCamarade(S, r) },

    { titre: 'Compter les cartes dans R',
      cours: [
        { texte: H.def('Estimer une probabilité :', 'on fait le rapport entre le nombre de <b>cas favorables</b> (où l\'événement se produit) et le nombre de <b>cas possibles</b>. Cette méthode s\'appelle l\'<b>estimation par maximum de vraisemblance</b>.')
            + APD.f(`P(X = 10) = ${APD.frac('nombre de cartes de valeur 10', 'nombre de cartes')}`)
            + '<p>En R, <code>table(jeu)</code> compte les cartes de chaque valeur, rangées dans l\'ordre 2, 3, …, 11 ; <code>sum(table(jeu))</code> additionne ces effectifs : toutes les cartes. Un numéro entre crochets prend une case du tableau.</p>',
          faire: 'Exécute, puis choisis une autre case dans le menu et relance.',
          action: { r: 'table(jeu)\nsum(table(jeu))\ntable(jeu)[___]', choix: [['9', '10', '1']] },
          apres: '<p>Chaque valeur a 4 cartes, sauf la valeur 10 qui en a 16 (le 10, le valet, la dame et le roi des 4 familles) ; 52 cartes en tout. La valeur 10 est la <b>9e case</b> du tableau (2, 3, 4, 5, 6, 7, 8, 9, <b>10</b>, 11) : <code>table(jeu)[9]</code> vaut 16 ; la 10e case est l\'as (4), la 1re la valeur 2 (4).</p>',
          scene: (S, c) => sceneCompter(S, c.fait ? 10 : null, c.fait ? 16 : null, null, { nom: 'table(jeu)[9] / sum(table(jeu))' }) }
      ],
      q: { p: 'Complète le calcul de <code>Px10</code>, l\'estimation de P(X = 10) : cas favorables / cas possibles.', r: {
        depart: 'Px10 = ___ / ___\nPx10',
        choix: [
          ['table(jeu)[9]', ['table(jeu)[10]', 'La 10e case est la valeur 11 (les as) : R trouve 4/52 ≈ 0,0769, P(X = 11).'], ['table(jeu)[16]', 'Le numéro entre crochets est une case du tableau, pas un effectif : il n\'y a que 10 cases, R trouve NA.']],
          ['sum(table(jeu))', ['length(table(jeu))', 'length compte les cases du tableau (10 valeurs), pas les cartes : R trouve 16/10 = 1,6, plus que 1.'], ['table(jeu)', 'R divise 16 par chaque effectif du tableau : 10 nombres, dont 4 (16/4) et 1 (16/16). Ce n\'est pas une probabilité.']]
        ],
        indices: ['Cas favorables : la case de la valeur 10 dans table(jeu), la 9e.', 'Cas possibles : toutes les cartes, la somme des effectifs.'],
        valeurs: ['Px10'],
        ex: '16 cartes de valeur 10 sur 52 : Px10 = 16/52 ≈ 0,308, presque une carte sur trois.' } },
      scene: (S, r) => sceneCompter(S, 10, 16, r.R.Px10 ?? (r.repondu ? 16 / 52 : null), { nom: 'Px10 = table(jeu)[9] / sum(table(jeu))' }) },

    { titre: 'La loi de X',
      cours: [
        { texte: '<p>La <b>loi</b> de X : la probabilité de chacune de ses valeurs. Il y a 10 valeurs possibles (2 à 11). Une chance sur 10 pour chacune ?</p>',
          faire: 'Compare les deux façons de compter.', action: { bascule: ['« 10 valeurs : 1/10 chacune »', 'En comptant les cartes'] },
          apres: ['<p>Faux : ce serait vrai si chaque valeur avait le même nombre de cartes.</p>',
            '<p>La valeur 10 a 16 cartes, chacune des autres 4 : les valeurs ne sont pas <b>équiprobables</b> (elles n\'ont pas la même probabilité). Une probabilité se compte <b>en cartes</b>, pas en valeurs.</p>'],
          scene: (S, c) => sceneLoi(S, { plat: c.choix !== 1, etiq: c.choix === 1, titre: c.choix === 1 ? 'en cartes : 4/52 ou 16/52' : 'en valeurs : 1/10 pour chacune ?' }) },
        { texte: '<p>On peut tout calculer d\'un coup : diviser tout le tableau par le nombre de cartes. <code>prop.table</code> fait la même chose, plus directement. C\'est toute la loi de X.</p>'
            + '<p>Pour un événement qui regroupe <b>plusieurs valeurs</b>, on <b>additionne</b> leurs probabilités. Par exemple X ≥ 10 : les cases 9 et 10 (valeurs 10 et 11), 16/52 + 4/52 = 20/52.</p>',
          faire: 'Exécute.', action: { r: 'table(jeu) / sum(table(jeu))\nprop.table(table(jeu))\nsum(prop.table(table(jeu)))' },
          apres: '<p>Les deux premières lignes donnent le même tableau : 0,0769 pour chaque valeur, 0,3077 pour la valeur 10. La somme des probabilités vaut bien 1.</p>',
          scene: (S, c) => sceneLoi(S, { etiq: c.fait, haut: c.fait ? 20 / 52 : null }) }
      ],
      q: { p: 'Calcule la probabilité de tirer une carte de valeur <b>inférieure à 10</b> (X &lt; 10).', r: {
        depart: '___(prop.table(table(jeu))[___])',
        choix: [
          ['sum', ['mean', 'mean fait la moyenne des cases (0,0769) : pour « l\'une ou l\'autre de ces valeurs », on additionne.'], ['max', 'max garde la plus grande case (0,0769) : la probabilité d\'une seule valeur.']],
          ['1:8', ['1:9', 'Les cases 1 à 9 vont jusqu\'à la valeur 10 : c\'est P(X ≤ 10), R trouve 0,923.'], ['2:9', 'Les cases se comptent par position : la case 1 est la valeur 2, la case 9 la valeur 10. R trouve 0,846.']]
        ],
        indices: ['La loi de X, c\'est prop.table(table(jeu)) ; on additionne les cases voulues.', 'X &lt; 10 : les valeurs 2 à 9, les cases 1 à 8 du tableau.'],
        ex: '8 × 4/52 = 32/52 ≈ 0,615. C\'est aussi 1 − 20/52 : une carte vaut soit moins de 10, soit 10 ou plus.' } },
      scene: (S, r) => sceneLoi(S, { etiq: true, haut: 20 / 52, bas: r.repondu ? 32 / 52 : null }) },

    { titre: 'Un sabot de 6 paquets',
      cours: [
        { texte: '<p>Au casino, le sabot contient souvent <b>6 paquets</b> mélangés : c\'est la valeur par défaut de <code>creationSabot</code> (<code>nb_jeux = 6</code>, utilisée si on ne donne pas cet argument). Chaque valeur a alors 6 fois plus de cartes.</p>',
          faire: 'Compare un paquet et six paquets.', action: { bascule: ['1 paquet', '6 paquets'] },
          apres: ['<p>1 paquet : 52 cartes, 16 de valeur 10.</p>', '<p>6 paquets : 312 cartes, 24 de chaque valeur, 96 de valeur 10. Six fois plus de 10… mais aussi six fois plus de cartes.</p>'],
          scene: (S, c) => sceneSix(S, c.choix === 1, null) }
      ],
      q: { p: 'Avec un sabot de 6 paquets, quelle est la probabilité de tirer un 10 ?', colonne: true, o: [
        ['96/312 ≈ 0,308 : la même qu\'avec un seul paquet', true, 'Une probabilité est une proportion : mettre 6 fois chaque carte multiplie les cas favorables et les cas possibles par 6, le rapport ne change pas.'],
        ['6 × 16/52 ≈ 1,85', false, 'Plus que 1 : impossible pour une probabilité. Les cas possibles sont aussi 6 fois plus nombreux (312 cartes).'],
        ['16/312 ≈ 0,051', false, 'Il y a 96 cartes de valeur 10 dans 6 paquets, pas 16 : 96/312.']] },
      scene: (S, r) => sceneSix(S, true, r.repondu ? 96 / 312 : null) },

    { titre: 'Le sabot mélangé',
      cours: [
        { texte: '<p>Pour jouer, on <b>mélange</b> le sabot. <code>sample(x)</code> rend les éléments de x dans un ordre au hasard. Avant, <code>set.seed(30)</code> fixe le hasard : on retrouve toujours le même mélange (pour la reproductibilité).</p>'
            + '<p>Ici, le sabot est fait d\'<b>un seul</b> paquet : <code>creationSabot(jeu, 1)</code>.</p>',
          faire: 'Mélange le paquet.', action: { bascule: ['Le paquet dans l\'ordre', 'Après sample'] },
          apres: ['<p><code>creationSabot(jeu, 1)</code> : les 52 cartes, dans l\'ordre du vecteur <code>jeu</code>.</p>', '<p>Les mêmes 52 cartes, mélangées : la 1re est un 10. Le nombre de cartes de chaque valeur ne change pas.</p>'],
          scene: (S, c) => sceneSabot(S, c.choix === 1) }
      ],
      q: { p: 'Fabrique <code>sabot</code> : un sabot d\'<b>un</b> paquet, mélangé.', r: {
        depart: 'set.seed(30)\nsabot <- ___(creationSabot(jeu, ___))\nsabot',
        choix: [
          ['sample', ['table', 'table compte les cartes de chaque valeur (10 effectifs) : ce n\'est plus un sabot de cartes.'], ['sort', 'sort range les cartes de la plus petite à la plus grande : le sabot n\'est pas mélangé.']],
          ['1', ['6', '6 paquets : 312 cartes. On veut un sabot d\'un seul paquet, 52 cartes.'], ['52', 'Le 2e argument est le nombre de paquets : 52 paquets, 2 704 cartes.']]
        ],
        indices: ['sample(x) mélange le vecteur x.', 'Le 2e argument de creationSabot est le nombre de paquets.'],
        valeurs: ['sabot'],
        ex: 'sabot : 52 cartes mélangées, qui commencent par 10, 10, 8, 11… On s\'en sert au niveau suivant.' } },
      scene: (S, r) => sceneSabot(S, r.repondu || r.R.sabot != null) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais calculer une probabilité en comptant les cartes dans R, et fabriquer un sabot mélangé.'
        + H.cle('une probabilité discrète donne à chaque événement un nombre entre 0 et 1, et la somme sur tous les résultats vaut 1. '
          + 'On l\'estime par <b>cas favorables / cas possibles</b> (maximum de vraisemblance) : <code>Px10 = table(jeu)[9] / sum(table(jeu))</code> ; toute la loi d\'un coup : <code>prop.table(table(jeu))</code> ; '
          + 'pour un événement à plusieurs valeurs, on additionne : <code>sum(prop.table(table(jeu))[1:8])</code>. On compte en cartes, pas en valeurs. '
          + 'Le sabot mélangé : <code>set.seed(30)</code> puis <code>sabot &lt;- sample(creationSabot(jeu, 1))</code>.'),
      scene: (S) => sceneLoi(S, { etiq: true, bas: 32 / 52, haut: 20 / 52 }) }
  ]
});

/* ---------------- arbre de deux tirages (niveaux 2 et 3) ---------------- */
const NA = { r: [62, 200], A: [290, 112], Ac: [290, 288], AB: [530, 62], AnB: [530, 162], AcB: [530, 238], AcnB: [530, 338] };
const PARENT = { A: 'r', Ac: 'r', AB: 'A', AnB: 'A', AcB: 'Ac', AcnB: 'Ac' };
const FEUILLES = ['AB', 'AnB', 'AcB', 'AcnB'];
const sup = (b, reste = '') => `${b}<tspan dy="-7" font-size="11">C</tspan><tspan dy="7">${reste}</tspan>`;
const NOMS10 = { A: 'A : un 10', Ac: sup('A', ' : pas un 10'), AB: 'B : un 10', AnB: sup('B', ' : pas un 10'), AcB: 'B : un 10', AcnB: sup('B', ' : pas un 10') };
const BR10 = { A: '16/52', Ac: '36/52', AB: '15/51', AnB: '36/51', AcB: '16/51', AcnB: '35/51' };
/* o = { br, noms, montre, cache (branches « ? »), hl (feuilles dont le chemin est surligné), prod: { feuille: [calcul, résultat] }, k (feuilles cliquables) } */
function arbre(o) {
  const montre = o.montre || ['A', 'Ac', ...FEUILLES], cache = o.cache || [], hl = o.hl || [], prod = o.prod || {}, br = o.br || BR10, noms = o.noms || NOMS10;
  const allume = n => hl.includes(n) || hl.some(f => PARENT[f] === n);
  let h = T(NA.A[0], 30, '1er tirage', gras(GRIS, 14)) + T(NA.AB[0], 30, '2e tirage', gras(GRIS, 14)) + (Object.keys(prod).length ? T(768, 30, 'le long du chemin', gras(GRIS, 14)) : '');
  for (const n of montre) {
    const p = PARENT[n], [x1, y1] = NA[p], [x2, y2] = NA[n], on = allume(n);
    const xa = p === 'r' ? x1 + 14 : x1 + 72, xb = x2 - (FEUILLES.includes(n) ? 78 : 72), mx = (xa + xb) / 2, my = (y1 + y2) / 2;
    h += `<path d="M${xa} ${y1}L${xb} ${y2}" stroke="${on ? BRUN : '#9aa6bd'}" stroke-width="${on ? 5 : 3}" stroke-linecap="round"/>`
      + `<rect x="${mx - 30}" y="${my - 14}" width="60" height="26" rx="8" fill="#fff" stroke="${on ? BRUN : '#d6deee'}" stroke-width="1.5"/>`
      + T(mx, my + 5, cache.includes(n) ? '?' : br[n], gras(cache.includes(n) ? ROUGE : ENCRE, 15));
  }
  h += `<circle cx="${NA.r[0]}" cy="${NA.r[1]}" r="13" fill="${ENCRE}"/>`;
  for (const n of montre) {
    const [x, y] = NA[n], f = FEUILLES.includes(n), w = f ? 156 : 144, on = allume(n);
    h += `<g ${f && o.k ? `data-k="f${n}"` : ''}><rect class="cadre" x="${x - w / 2}" y="${y - 20}" width="${w}" height="40" rx="12" fill="${on ? '#fff3d6' : '#fff'}" stroke="${on ? BRUN : ENCRE}" stroke-width="${on ? 3 : 2}"/>`
      + T(x, y + 6, noms[n], gras(ENCRE, 15))
      + (prod[n] ? T(768, y - 3, prod[n][0], `font-size="14" font-weight="700" fill="${GRIS}"`) + T(768, y + 17, '= ' + prod[n][1], gras(on ? BRUN : ENCRE, 16)) : '') + '</g>';
  }
  return `<g>${h}</g>`;
}

/* =====================================================================
   Niveau 2 · Avec ou sans remise — A, B, A ∩ B ; avec remise : indépendance, Px10 * Px10, exercice 2 ;
   sans remise : dépendance, P(B | A) sur le sabot privé de la carte tirée (sabot_t1, actuSabot, sabot_t2, P_BsA) ;
   P(A ∩ B) = P(B | A) × P(A) (P_AB) ; exercice as puis > 6 ; indépendance.
   Source : session1, étape 2 (intersection, cas indépendant, exercice 2, cas dépendant, exercice final).
   ===================================================================== */
const PRELUDE2 = PRELUDE1 + '\nset.seed(30)\nsabot <- sample(creationSabot(jeu, 1))\nactuSabot <- function(sabot, idx = 1){\n    return(sabot[-idx])\n}';
const SAB2 = [140, 160], P1 = [450, 170], P2 = [650, 170], SORTIE2 = [204, 160];
const decor2 = (S, lignes) => S.dessine(`<g>${tapis()}${boiteSabot(...SAB2, lignes)}${T(P1[0], 100, '1er tirage', gras(GRIS, 15))}${T(P2[0], 100, '2e tirage', gras(GRIS, 15))}</g>`);
const coche = (x, y, nom, ok) => T(x, y, `${ok ? '✓' : '✗'}  ${nom}`, gras(ok ? VERT : ROUGE, 17) + DEB);
async function deuxCartes(S, c1, c2, anim, montre = true) {
  decor2(S, ['52 cartes', 'dont 16 de valeur 10']);
  await glisse(S, carte(c1, 0, 0, { rouge: true, symbole: '♦' }), SORTIE2, P1, anim);
  await glisse(S, carte(c2, 0, 0), SORTIE2, P2, anim);
  if (!montre) return;
  const a = c1 === '10', b = c2 === '10';
  const g = S.dessine(`<g>${encadre(740, 236, 140, 120, { fond: '#fff' })}${coche(756, 268, 'A', a)}${coche(756, 300, 'B', b)}${coche(756, 332, 'A ∩ B', a && b)}</g>`);
  if (anim) await S.apparait(g, 300);
}
/* le carré unité : A prend pa de la largeur, B pb de la hauteur ; A ∩ B est le coin */
function carre(pa, pb, o = {}) {
  const x = 110, y = 60, c = 280, a = pa * c, b = pb * c;
  let h = `<rect x="${x}" y="${y}" width="${c}" height="${c}" fill="#fff" stroke="${ENCRE}" stroke-width="2.5"/>`
    + `<rect x="${x}" y="${y}" width="${a}" height="${c}" fill="${BRUN}" opacity=".18"/><rect x="${x}" y="${y}" width="${c}" height="${b}" fill="${BLEU}" opacity=".16"/>`
    + `<rect x="${x}" y="${y}" width="${a}" height="${b}" fill="${VIOLET}" opacity="${o.produit != null ? 0.55 : 0.25}"/>`
    + T(x + a / 2, y + c + 24, o.na || 'A', gras(BRUN, 15)) + T(x - 12, y + b / 2 + 5, o.nb || 'B', gras(BLEU, 15) + FIN)
    + T(x + a / 2, y - 10, o.pa || '', gras(BRUN, 14)) + T(x + c + 10, y + b / 2 + 5, o.pb || '', gras(BLEU, 14) + DEB);
  h += encadre(480, 110, 380, 170, { fond: '#fffaf1', trait: VIOLET })
    + T(670, 150, o.titre || 'P(A ∩ B) = P(A) × P(B)', gras(VIOLET, 18))
    + T(670, 190, o.calc || '', gras(ENCRE, 16))
    + (o.produit != null ? T(670, 240, `≈ ${virg(o.produit, 4)}`, gras(VIOLET, 24)) : T(670, 240, '?', gras(GRIS, 24)));
  return `<g>${h}</g>`;
}
function grilleRetrait(S, o) {
  const st = (v, i) => i === o.retire ? { op: 0.25, pointille: true } : o.surl(v) ? SURL : {};
  let h = T(70, 40, o.titre, `font-size="14" font-weight="700" fill="${GRIS}" ${D.MONO}` + DEB) + grilleSabot(70, 90, st);
  h += encadre(560, 80, 310, 200, { fond: '#fffaf1', trait: BRUN }) + T(715, 114, o.nom, gras(BRUN, 18))
    + T(580, 154, `reste : ${o.reste} cartes`, gras(ENCRE, 16) + DEB) + T(580, 184, o.compte, gras(ENCRE, 16) + DEB)
    + (o.p != null ? T(715, 246, o.fraction + ' ≈ ' + virg(o.p, 3), gras(BRUN, 21)) : T(715, 246, '?', gras(GRIS, 22)));
  S.dessine(`<g>${h}</g>`);
}
const NOMSAS = { A: 'A : un as', AB: 'B : plus de 6' };

const SCRIPT2 = [
  [-1, '# Déjà dans R : jeu, sabot (mélangé), actuSabot'],
  [2, '# 1. Avec remise : un produit'], [2, 'sum(prop.table(table(jeu))[1:4]) * sum(prop.table(table(jeu))[7:10])'],
  [3, '# 2. Sans remise : P(B | A)'], [3, 'sabot_t1 <- sabot'], [3, 'sabot_t2 <- actuSabot(sabot_t1)'], [3, 'P_BsA <- prop.table(table(sabot_t2))[9]'],
  [4, '# 3. Un as, puis plus de 6'], [4, 'P_A <- prop.table(table(sabot_t1))[10]'], [4, 'P_BsA <- sum(prop.table(table(sabot_t1[-match(11, sabot_t1)]))[6:10])'], [4, 'P_AB <- P_BsA*P_A']
];
function panneau2(r) {
  const nb = [H.champ('deux 10, avec remise', 'Px10 * Px10 ≈ 0,0947')];
  if (fait(r, 2)) nb.push(H.champ('5 ou moins, puis plus de 7 (avec remise)', '≈ 0,166', r.i === 2 ? 'new' : ''));
  if (fait(r, 3)) nb.push(H.champ('P_BsA : un 10 après un 10', '15/51 ≈ 0,294', r.i === 3 ? 'new' : ''));
  if (fait(r, 4)) nb.push(H.champ('P_AB : un as puis plus de 6', '4/52 × 31/51 ≈ 0,0468', r.i === 4 ? 'new' : ''));
  return script(SCRIPT2, r) + H.env('data', 'Deux tirages', 'avec ou sans remise', nb.join(''));
}

JEU.niveau('m3-n2', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE2 },
  description: 'Le sabot et deux tirages successifs : la première carte revient dans le sabot, ou reste sur la table',
  astuce: 'Choisis le code dans les menus : il tourne pour de vrai dans R (▶ Exécuter, gratuit). Seul « Vérifier » compte. À droite, ton script se construit.',
  panneau: panneau2,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `On tire maintenant <b>deux</b> cartes, l'une après l'autre. Quelle est la probabilité d'obtenir <b>deux 10 de suite</b> ?
        <p>Tout dépend d'une question : la première carte <b>revient-elle</b> dans le paquet avant le second tirage ? Au vrai blackjack, non : une carte sortie reste sur la table.</p>
        <p>Dans R, en plus du paquet <code>jeu</code>, le <b>sabot mélangé</b> du niveau 1 est rangé dans <code>sabot</code> (52 cartes ; sa 1re carte est un 10), et une fonction retire une carte du sabot (par défaut la première) :</p>`
        + H.code(['actuSabot <- function(sabot, idx = 1){', '    return(sabot[-idx])', '}'])
        + `<p>Un indice négatif retire la case : <code>sabot[-idx]</code>, c'est le sabot <b>sans</b> sa carte numéro idx.</p>
        <p>Ta mission : calculer ces probabilités <b>avec remise</b>, puis <b>sans remise</b>, dans R, et maîtriser la notion clé pour la suite (les réseaux bayésiens) : la <b>probabilité conditionnelle</b>.</p>`,
      scene: (S, r) => deuxCartes(S, '10', '?', r.anim, false) },

    { titre: 'Deux événements',
      cours: [
        { texte: '<p>Pour calculer, on nomme d\'abord ce dont on parle :</p>'
            + H.def('A :', '« tirer une carte de valeur 10 au <b>premier</b> tirage » ;')
            + H.def('B :', '« tirer une carte de valeur 10 au <b>deuxième</b> tirage » ;')
            + H.def('A ∩ B', '(« A inter B ») : les deux se réalisent, ici <b>deux 10 de suite</b>.'),
          faire: 'Regarde deux tirages possibles.', action: { bascule: ['10 puis 10', '10 puis 7'] },
          apres: ['<p>Un 10, puis un 10 : A, B et A ∩ B se réalisent.</p>', '<p>Un 10, puis un 7 : A se réalise, B non, donc A ∩ B non plus.</p>'],
          scene: (S, c) => deuxCartes(S, '10', c.choix === 1 ? '7' : '10', c.anim, c.choix != null) }
      ],
      q: { p: 'Le 1er tirage donne un 8, le 2e un 10. Qu\'est-ce qui s\'est réalisé ?', o: [
        ['B seulement', true, 'B (un 10 au 2e tirage) : oui. A (un 10 au 1er) : non, c\'est un 8. A ∩ B demande les deux : non.'],
        ['A ∩ B', false, 'A ∩ B veut dire « A et B » : deux 10. Le 1er tirage a donné un 8.'],
        ['A seulement', false, 'A demande un 10 au <b>premier</b> tirage ; on a eu un 8. C\'est le 2e tirage qui donne le 10.']] },
      scene: (S, r) => r.repondu ? deuxCartes(S, '8', '10', r.anim) : deuxCartes(S, '8', '10', false, false) },

    { titre: 'Avec remise : un produit',
      cours: [
        { texte: H.def('Tirage avec remise :', 'la carte tirée est <b>remise</b> dans le paquet avant le tirage suivant. La probabilité de chaque valeur reste la même à chaque tirage : le 1er tirage ne change rien au 2e. Les événements sont <b>indépendants</b>.')
            + '<p>Alors la probabilité que les deux se réalisent est le <b>produit</b> :</p>' + APD.f('P(A ∩ B) = P(A) × P(B)')
            + '<p>Une proportion d\'une proportion : parmi les fois où A se produit, B se produit dans la même proportion que d\'habitude (le carré de la scène). Deux 10 de suite, avec <code>Px10</code> du niveau 1 :</p>',
          faire: 'Exécute.', action: { r: 'Px10 = table(jeu)[9] / sum(table(jeu))\nPx10\nPx10 * Px10', valeurs: ['Px10'] },
          apres: '<p>16/52 × 16/52 ≈ 0,0947 : deux 10 de suite, un peu moins d\'une fois sur dix.</p>',
          scene: (S, c) => S.dessine(carre(16 / 52, 16 / 52, { pa: '16/52', pb: '16/52', na: 'A : un 10', nb: 'B : un 10', calc: '16/52 × 16/52', produit: c.fait ? 16 / 52 * 16 / 52 : null })) }
      ],
      q: { p: 'Avec remise : une carte de valeur <b>5 ou moins</b>, puis une carte de valeur <b>supérieure à 7</b>. Complète le calcul (rappel : les cases de la loi sont les valeurs 2, 3, …, 11).', r: {
        depart: 'sum(prop.table(table(jeu))[___]) ___ sum(prop.table(table(jeu))[___])',
        choix: [
          ['1:4', ['1:5', 'Les cases 1 à 5 sont les valeurs 2 à 6 : 6 n\'est pas « 5 ou moins ». R trouve 0,207.'], ['1:3', 'Les cases 1 à 3 sont les valeurs 2 à 4 : il manque le 5. R trouve 0,124.']],
          ['*', ['+', 'On additionne pour « l\'un <b>ou</b> l\'autre » sur une même carte. Ici c\'est « l\'un <b>puis</b> l\'autre » : on multiplie. R trouve 0,846.'], ['/', 'Diviser n\'a pas de sens ici : R trouve 0,571.']],
          ['7:10', ['6:10', 'La case 6 est la valeur 7 : « supérieure à 7 » l\'exclut. R trouve 0,189.'], ['8:10', 'La case 7 est la valeur 8, qui est bien supérieure à 7 : il manque les 8. R trouve 0,142.']]
        ],
        indices: ['5 ou moins : les valeurs 2 à 5, cases 1 à 4. Plus de 7 : les valeurs 8 à 11, cases 7 à 10.', 'Avec remise, les deux tirages sont indépendants : P(A ∩ B) = P(A) × P(B).'],
        ex: '16/52 × 28/52 ≈ 0,166 : 16 cartes valent 5 ou moins, 28 valent plus de 7.' } },
      scene: (S, r) => S.dessine(carre(16 / 52, 28 / 52, { pa: '16/52', pb: '28/52', na: 'A : 5 ou moins', nb: 'B : plus de 7', calc: '16/52 × 28/52', produit: r.repondu ? 16 / 52 * 28 / 52 : null })) },

    { titre: 'Sans remise : P(B | A)',
      cours: [
        { texte: H.def('Tirage sans remise :', 'les cartes tirées <b>ne reviennent pas</b>. La probabilité d\'une valeur dépend alors des cartes déjà tirées : les événements sont <b>dépendants</b>.')
            + H.def('Probabilité conditionnelle :', 'P(B | A), qu\'on lit « B <b>sachant</b> A », est la probabilité de B quand on sait que A s\'est déjà produit. On la calcule sur le paquet <b>privé</b> des cartes déjà tirées.'),
          faire: 'Change la 1re carte tirée.', action: { bascule: ['1re carte : un 10', '1re carte : un 8'] },
          apres: ['<p>Il reste 51 cartes, dont 15 dix : P(B | A) = 15/51 ≈ 0,294, plus petit que 16/52 ≈ 0,308. Le premier 10 a appauvri le paquet en 10.</p>',
            '<p>Il reste 51 cartes, dont les 16 dix : P(un 10 au 2e | un 8 au 1er) = 16/51 ≈ 0,314. La probabilité du 2e tirage dépend du 1er.</p>'],
          scene: async (S, c) => { decor2(S, c.choix == null ? ['52 cartes'] : ['51 cartes', c.choix === 1 ? 'dont 16 de valeur 10' : 'dont 15 de valeur 10']);
            if (c.choix != null) { await glisse(S, carte(c.choix === 1 ? '8' : '10', 0, 0, { rouge: true }), SORTIE2, P1, c.anim);
              S.dessine(`<g>${carte('?', ...P2, { halo: true })}${T(P2[0], 260, c.choix === 1 ? '16/51 ≈ 0,314' : '15/51 ≈ 0,294', gras(BRUN, 18))}</g>`); } } },
        { texte: '<p>Dans R : <code>sabot_t1</code> est le sabot au 1er tirage ; <code>actuSabot(sabot_t1)</code> retire sa 1re carte (un 10) : c\'est le sabot au 2e tirage, <code>sabot_t2</code>.</p>',
          faire: 'Exécute.', action: { r: 'sabot_t1 <- sabot\ntable(sabot_t1)\nsabot_t2 <- actuSabot(sabot_t1)\ntable(sabot_t2)' },
          apres: '<p>Avant : 52 cartes, dont 16 dix. Après le retrait de la 1re carte : 51 cartes, dont 15 dix.</p>',
          scene: (S, c) => grilleRetrait(S, { retire: c.fait ? 0 : -1, surl: v => v === 10, titre: 'sabot_t2 : le sabot sans sa 1re carte', nom: 'sabot_t2', reste: c.fait ? 51 : 52, compte: c.fait ? 'dont 15 de valeur 10' : 'dont 16 de valeur 10', fraction: '15/51', p: null }) }
      ],
      q: { p: 'Calcule <code>P_BsA</code> : la probabilité de tirer un 10 au 2e tirage, <b>sachant</b> qu\'on a retiré un 10 du sabot.', r: {
        depart: 'sabot_t1 <- sabot\nsabot_t2 <- actuSabot(sabot_t1)\nP_BsA <- ___(table(___))[___]\nP_BsA',
        choix: [
          ['prop.table', ['sum', 'sum(table(sabot_t2)) est un seul nombre (51) : sa 9e case n\'existe pas, R trouve NA.'], ['length', 'length compte les cases du tableau (10) : sa 9e case n\'existe pas, R trouve NA.']],
          ['sabot_t2', ['sabot_t1', 'sabot_t1 est le sabot avant le retrait : c\'est P(A) = 16/52 ≈ 0,308, pas la probabilité sachant A.']],
          ['9', ['10', 'La 10e case est l\'as : R trouve 4/51 ≈ 0,0784.'], ['15', 'Le numéro entre crochets est une case du tableau, pas un effectif : R trouve NA.']]
        ],
        indices: ['Sachant A : on compte sur le sabot après le retrait, sabot_t2.', 'La valeur 10 est la 9e case du tableau des proportions.'],
        valeurs: ['P_BsA'],
        ex: 'Il reste 51 cartes, dont 15 dix : P_BsA = 15/51 ≈ 0,294.' } },
      scene: (S, r) => grilleRetrait(S, { retire: 0, surl: v => v === 10, titre: 'sabot_t2 : le sabot sans sa 1re carte', nom: 'P(B | A)', reste: 51, compte: 'dont 15 de valeur 10', fraction: '15/51', p: r.R.P_BsA ?? (r.repondu ? 15 / 51 : null) }) },

    { titre: 'Le produit, sans remise',
      cours: [
        { texte: '<p>Pour que A et B se produisent, il faut que A se produise, puis que B se produise <b>sachant</b> A :</p>'
            + APD.f('P(A ∩ B) = P(B | A) × P(A)')
            + '<p>On peut aussi partir de B ; les deux écritures donnent le même nombre :</p>'
            + APD.f('P(A ∩ B) = P(A | B) × P(B) = P(B | A) × P(A)')
            + '<p>Sur un <b>arbre</b> : sur chaque branche, la probabilité de l\'étape ; le long du chemin, on multiplie.</p>',
          faire: 'Exécute : deux 10 de suite, sans remise.', action: { r: 'sabot_t1 <- sabot\nP_A <- prop.table(table(sabot_t1))[9]\nsabot_t2 <- actuSabot(sabot_t1)\nP_BsA <- prop.table(table(sabot_t2))[9]\nP_AB <- P_BsA * P_A\nP_AB', valeurs: ['P_AB'] },
          apres: '<p>16/52 × 15/51 ≈ 0,0905 : un peu moins qu\'avec remise (0,0947).</p>',
          scene: (S, c) => S.dessine(arbre({ montre: ['A', 'AB'], hl: c.fait ? ['AB'] : [], prod: c.fait ? { AB: ['16/52 × 15/51', virg(c.R.P_AB ?? 0.09049774, 4)] } : {} })) }
      ],
      q: { p: 'Sans remise : un <b>as</b> au 1er tirage (A), puis une carte de valeur <b>supérieure à 6</b> (B). <code>match(v, x)</code> donne la position de la première valeur v dans x. Complète.', r: {
        depart: 'sabot_t1 <- sabot\nP_A <- prop.table(table(sabot_t1))[___]\nP_BsA <- sum(prop.table(table(sabot_t1[-match(___, sabot_t1)]))[___])\n\nP_AB <- P_BsA*P_A\nP_AB',
        choix: [
          ['10', ['9', 'La 9e case est la valeur 10 : c\'est la probabilité d\'un 10 au 1er tirage. R trouve 0,187.'], ['11', 'Il n\'y a que 10 cases (valeurs 2 à 11) : la 10e est l\'as. R trouve NA.']],
          ['11', ['2', 'On retire un 2 au lieu de l\'as tiré : il resterait 32 cartes de plus de 6 sur 51. R trouve 0,0483.'], ['6', 'On retire un 6 au lieu de l\'as tiré : il resterait 32 cartes de plus de 6 sur 51. R trouve 0,0483.']],
          ['6:10', ['7:10', 'La case 6 est la valeur 7, qui est bien supérieure à 6 : il manque les 7. R trouve 0,0407.'], ['5:10', 'La case 5 est la valeur 6 : « supérieure à 6 » l\'exclut. R trouve 0,0528.']]
        ],
        indices: ['L\'as est la 10e case ; on retire du sabot la première carte de valeur 11.', 'Plus de 6 : les valeurs 7 à 11, cases 6 à 10.'],
        valeurs: ['P_A', 'P_BsA', 'P_AB'],
        ex: 'P(A) = 4/52 ; après l\'as, il reste 51 cartes dont 31 valent plus de 6 (les 7, 8, 9, les 16 dix et les 3 as restants) : P(B | A) = 31/51 ≈ 0,608, et P(A ∩ B) ≈ 0,0468, moins de 5 fois sur 100.' } },
      scene: (S, r) => S.dessine(arbre({ montre: ['A', 'AB'], noms: NOMSAS, br: { A: '4/52', AB: '31/51' }, hl: fait(r, 4) ? ['AB'] : [], prod: { AB: ['4/52 × 31/51', r.R.P_AB != null ? virg(r.R.P_AB, 4) : r.repondu ? '0,0468' : '?'] } })) },

    { titre: 'Indépendants ou pas ?',
      cours: [
        { texte: '<p>Compare les deux façons de tirer deux 10 :</p>',
          faire: 'Bascule entre les deux cas.', action: { bascule: ['Avec remise', 'Sans remise'] },
          apres: ['<p>Avec remise, la 2e branche vaut 16/52 quelle que soit la 1re carte : le 1er tirage ne change rien. A et B sont <b>indépendants</b> : P(B | A) = P(B), et P(A ∩ B) = P(A) × P(B) ≈ 0,0947.</p>',
            '<p>Sans remise, la 2e branche dépend de la 1re carte : 15/51 après un 10, 16/51 après une autre carte. A et B sont <b>dépendants</b> : on doit utiliser P(B | A). P(A ∩ B) ≈ 0,0905.</p>'],
          scene: (S, c) => S.dessine(arbre(c.choix === 0 ? { br: { A: '16/52', Ac: '36/52', AB: '16/52', AnB: '36/52', AcB: '16/52', AcnB: '36/52' }, hl: ['AB'], prod: { AB: ['16/52 × 16/52', '0,0947'] } }
            : c.choix === 1 ? { hl: ['AB'], prod: { AB: ['16/52 × 15/51', '0,0905'] } } : { cache: FEUILLES })) }
      ],
      q: { p: 'Avec remise, pourquoi a-t-on le droit d\'écrire P(A ∩ B) = P(A) × P(B) ?', colonne: true, o: [
        ['La carte revient : la probabilité du 2e tirage ne dépend pas du 1er, P(B | A) = P(B) = 16/52', true, 'C\'est l\'indépendance. Le produit P(B | A) × P(A) devient P(B) × P(A).'],
        ['Parce que deux 10 ne peuvent pas sortir l\'un après l\'autre', false, 'Ils le peuvent : c\'est justement A ∩ B, de probabilité 0,0947.'],
        ['Parce que c\'est toujours vrai, avec ou sans remise', false, 'Sans remise, la 2e branche vaut 15/51 après un 10 : 16/52 × 15/51 ≈ 0,0905, pas 0,0947.']] },
      scene: (S) => S.dessine(arbre({ br: { A: '16/52', Ac: '36/52', AB: '16/52', AnB: '36/52', AcB: '16/52', AcnB: '36/52' }, hl: ['AB'], prod: { AB: ['16/52 × 16/52', '0,0947'] } })) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais calculer la probabilité de deux tirages successifs, avec et sans remise, dans R.'
        + H.cle('<b>avec remise</b>, les tirages sont <b>indépendants</b> : P(A ∩ B) = P(A) × P(B), en R <code>Px10 * Px10</code>. '
          + '<b>Sans remise</b>, ils sont <b>dépendants</b> : la <b>probabilité conditionnelle</b> P(B | A) se calcule sur le sabot privé de la carte tirée, '
          + '<code>sabot_t2 &lt;- actuSabot(sabot_t1)</code> puis <code>P_BsA &lt;- prop.table(table(sabot_t2))[9]</code> ; et P(A ∩ B) = P(B | A) × P(A) : <code>P_AB &lt;- P_BsA * P_A</code>.'),
      scene: (S) => S.dessine(arbre({ hl: ['AB'], prod: { AB: ['16/52 × 15/51', '0,0905'] } })) }
  ]
});


/* =====================================================================
   Niveau 3 · Bayes et probabilités totales — la carte cachée du croupier : P(A | B) quand on connaît B.
   Arbre, événement contraire (P_nA, P_BsnA), formule des probabilités totales (P_B), même loi pour la 2e carte,
   théorème de Bayes (sans code : la source n'a que la formule), P(A | B) ≠ P(B | A) (as / > 6), blackjack a priori.
   Source : session1, étape 2 (Bayes, probabilités totales, P_nA, P_BsnA, P_B) et étape 3 (blackjack a priori).
   ===================================================================== */
const PRELUDE3 = PRELUDE2 + '\nsabot_t1 <- sabot\nP_A <- prop.table(table(sabot_t1))[9]\nsabot_t2 <- actuSabot(sabot_t1)\nP_BsA <- prop.table(table(sabot_t2))[9]\nP_AB <- P_BsA * P_A';
const NOMSAS3 = { A: 'A : un as', Ac: sup('A', ' : pas un as'), AB: 'B : un as', AnB: sup('B', ' : pas un as'), AcB: 'B : un as', AcnB: sup('B', ' : pas un as') };
const BRAS = { A: '4/52', Ac: '48/52', AB: '3/51', AnB: '48/51', AcB: '4/51', AcnB: '47/51' };
const PRODAS = { AB: ['4/52 × 3/51', '0,0045'], AnB: ['4/52 × 48/51', '0,0724'], AcB: ['48/52 × 4/51', '0,0724'], AcnB: ['48/52 × 47/51', '0,8507'] };
const P10 = { AB: ['16/52 × 15/51', '0,0905'], AcB: ['36/52 × 16/51', '0,2172'] };
const somme = (y, t, v, c = VIOLET) => encadre(668, y - 26, 200, 64, { fond: '#fffaf1', trait: c }) + T(768, y, t, `font-size="14" font-weight="700" fill="${GRIS}"`) + T(768, y + 26, v, gras(c, 18));

/* le croupier : la 1re carte cachée, la 2e visible */
async function sceneDonne(S, anim, o = {}) {
  S.dessine(`<g>${tapis()}${boiteSabot(...SAB2, ['sabot : 52 cartes'])}${T(P1[0], 100, '1re carte : cachée', gras(GRIS, 15))}${T(P2[0], 100, '2e carte : visible', gras(GRIS, 15))}</g>`);
  await glisse(S, carte(o.premiere || '', 0, 0, { dos: !o.premiere, rouge: true }), SORTIE2, P1, anim);
  await glisse(S, carte(o.deuxieme || '10', 0, 0, { halo: o.halo2 }), SORTIE2, P2, anim);
  const g = S.dessine(`<g>${T(P1[0], 258, o.sous1 ?? 'un 10 aussi ?', gras(BRUN, 17))}${T(P2[0], 258, o.sous2 ?? 'un 10', gras(ENCRE, 17))}${o.bas ? T(550, 330, o.bas, gras(o.cbas || VIOLET, 19)) : ''}</g>`);
  if (anim) await S.apparait(g, 300);
}
/* les deux écritures de P(A ∩ B), puis le théorème de Bayes */
function sceneBayes(S, choix, fini) {
  const on = k => choix === k || fini;
  let h = encadre(350, 36, 200, 50, { fond: '#f3edff', trait: VIOLET }) + T(450, 68, 'P(A ∩ B)', gras(VIOLET, 20))
    + `<path d="M410 88L250 140M490 88L650 140" stroke="${GRIS}" stroke-width="2.5"/>`
    + encadre(110, 142, 280, 50, { fond: on(0) ? '#fff3d6' : '#fff', trait: on(0) ? BRUN : '#d6deee' }) + T(250, 174, 'P(A | B) × P(B)', gras(on(0) ? BRUN : GRIS, 19))
    + encadre(510, 142, 280, 50, { fond: on(1) ? '#fff3d6' : '#fff', trait: on(1) ? BRUN : '#d6deee' }) + T(650, 174, 'P(B | A) × P(A)', gras(on(1) ? BRUN : GRIS, 19))
    + T(450, 174, '=', gras(fini ? VIOLET : '#c3cde0', 26));
  if (fini) h += encadre(220, 232, 460, 140, { fond: '#fffaf1', trait: VIOLET, ep: 2.5 }) + T(450, 258, 'théorème de Bayes : on divise par P(B)', `font-size="14" font-weight="700" fill="${GRIS}"`)
    + T(380, 322, 'P(A | B) =', gras(VIOLET, 22) + FIN) + T(520, 304, 'P(B | A) × P(A)', gras(VIOLET, 20)) + `<path d="M400 314H640" stroke="${VIOLET}" stroke-width="2.5"/>` + T(520, 344, 'P(B)', gras(VIOLET, 20));
  S.dessine(`<g>${h}</g>`);
}
/* blackjack servi : un 10 et un as, dans un ordre ou dans l'autre */
function sceneBJ(S, o = {}) {
  let h = T(450, 34, 'blackjack servi : un 10 et un as dans les deux premières cartes', gras(GRIS, 15));
  const ligne = (y, c1, c2, calc, v, on) => carte(c1, 150, y, { s: 0.85, op: on ? 1 : 0.35 }) + carte(c2, 228, y, { s: 0.85, rouge: true, op: on ? 1 : 0.35 })
    + T(300, y - 6, calc, gras(on ? ENCRE : '#9aa6bd', 18) + DEB) + T(300, y + 22, v, gras(on ? BRUN : '#9aa6bd', 17) + DEB);
  h += ligne(120, '10', 'A', '10 puis as : 16/52 × 4/51', o.v1 != null ? '≈ ' + virg(o.v1, 4) : '?', true);
  h += ligne(250, 'A', 'R', 'as puis 10 : 4/52 × 16/51', o.deux ? '≈ 0,0241' : '?', !!o.deux);
  if (o.total != null) h += somme(190, 'les deux ordres', '≈ ' + virg(o.total, 4), BRUN);
  S.dessine(`<g>${h}</g>`);
}
function sceneMemeLoi(S, choix, o = {}) {
  const sait = choix === 1;
  const lignes = sait ? ['51 cartes restent', 'dont 15 de valeur 10'] : ['on ne sait rien', 'de la 1re carte'];
  S.dessine(`<g>${tapis()}${boiteSabot(...SAB2, lignes)}${T(P1[0], 100, '1re carte', gras(GRIS, 15))}${T(P2[0], 100, '2e carte', gras(GRIS, 15))}`
    + `${carte(sait ? '10' : '', ...P1, { dos: !sait, rouge: true })}${carte('?', ...P2, { halo: true })}`
    + `${T(P2[0], 262, o.t || (sait ? 'P(B | A) = 15/51 ≈ 0,294' : 'P(B) = 16/52 ≈ 0,308'), gras(o.c || BRUN, 18))}${o.t2 ? T(P2[0], 290, o.t2, gras(GRIS, 15)) : ''}</g>`);
}

const SCRIPT3 = [
  [-1, '# Déjà dans R (niveau 2) : sabot_t1, sabot_t2, P_A, P_BsA, P_AB'],
  [2, '# 1. Les branches de l\'arbre'], [2, 'P_nA <- 1 - P_A'], [2, 'P_BsnA <- table(sabot_t1)[9] / sum(table(sabot_t2))'],
  [3, '# 2. Probabilités totales'], [3, 'P_B <- P_AB + P_BsnA * P_nA'],
  [6, '# 3. Blackjack servi'], [6, '(16*4)/(factorial(52)/(factorial(2)*factorial(50)))']
];
function panneau3(r) {
  const nb = [H.champ('P_A : la carte cachée est un 10', '16/52 ≈ 0,308'), H.champ('P_BsA ; P_AB', '15/51 ; 0,0905')];
  if (fait(r, 2)) nb.push(H.champ('P_nA ; P_BsnA', '0,692 ; 16/51 ≈ 0,314', r.i === 2 ? 'new' : ''));
  if (fait(r, 3)) nb.push(H.champ('P_B : la carte visible est un 10', '≈ 0,308', r.i === 3 ? 'new' : ''));
  if (fait(r, 5)) nb.push(H.champ('P(A | B) : la cachée sachant la visible', 'P_AB / P_B = 15/51 ≈ 0,294', r.i === 5 ? 'new' : ''));
  if (fait(r, 6)) nb.push(H.champ('blackjack servi', '64/1326 ≈ 0,0483', r.i === 6 ? 'new' : ''));
  return script(SCRIPT3, r) + H.env('data', 'La carte cachée', 'Bayes', nb.join(''));
}

JEU.niveau('m3-n3', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE3 },
  description: 'La carte cachée du croupier : retourner une probabilité conditionnelle avec l\'arbre, les probabilités totales et le théorème de Bayes',
  astuce: 'Choisis le code dans les menus : il tourne pour de vrai dans R (▶ Exécuter, gratuit). Seul « Vérifier » compte. À droite, ton script se construit.',
  panneau: panneau3,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le croupier se sert deux cartes du sabot, sans remise : la <b>1re face cachée</b>, la <b>2e face visible</b>. La carte visible est un <b>10</b>.
        <p>Quelle est la probabilité que la carte cachée soit, elle aussi, un 10 ?</p>
        <p>On note A : « la 1re carte est un 10 » et B : « la 2e carte est un 10 ». Au niveau 2, tu as calculé P(B | A) : la 2e carte sachant la 1re. Ici, c'est l'inverse : on connaît la 2e, on cherche <b>P(A | B)</b>.</p>
        <p>Ta mission : <b>retourner</b> la probabilité conditionnelle avec un arbre, la formule des probabilités totales et le <b>théorème de Bayes</b>. En prime : la probabilité d'un blackjack servi. Le script du niveau 2 (<code>sabot_t1</code>, <code>sabot_t2</code>, <code>P_A</code>, <code>P_BsA</code>, <code>P_AB</code>) est déjà dans R.</p>`,
      scene: (S, r) => sceneDonne(S, r.anim) },

    { titre: 'Le théorème de Bayes',
      cours: [
        { texte: '<p>Au niveau 2 : P(A ∩ B) = P(B | A) × P(A). En partant de B plutôt que de A, on a aussi P(A ∩ B) = P(A | B) × P(B).</p>',
          faire: 'Regarde les deux écritures.', action: { bascule: ['En partant de B', 'En partant de A'] },
          apres: ['<p>B se produit (la carte visible est un 10), puis A sachant B.</p>',
            '<p>A se produit, puis B sachant A. Les deux écritures donnent le même nombre P(A ∩ B) : on peut les égaler, puis diviser par P(B).</p>'
              + H.def('Théorème de Bayes :', 'il permet de calculer P(A | B) à partir de P(B | A).') + APD.f(`P(A | B) = ${APD.frac('P(B | A) × P(A)', 'P(B)')}`)],
          scene: (S, c) => sceneBayes(S, c.choix, c.fait) }
      ],
      q: { p: 'Pour la carte cachée, on connaît P(A) = 16/52 et P(B | A) = 15/51. Que manque-t-il pour appliquer le théorème de Bayes ?', colonne: true, o: [
        ['P(B), la probabilité que la 2e carte soit un 10', true, 'Le dénominateur de Bayes est P(B). On le calcule plus loin, avec un arbre.'],
        ['P(A | B)', false, 'C\'est ce que l\'on cherche : Bayes sert justement à le calculer.'],
        ['Rien : on divise par P(A)', false, 'Bayes divise par la probabilité de ce que l\'on <b>sait</b>, ici B : P(B), pas P(A).']] },
      scene: (S) => sceneBayes(S, null, true) },

    { titre: 'L\'arbre',
      cours: [
        { texte: H.def('Événement contraire :', 'A<sup>C</sup> (« A complémentaire ») : A ne se produit pas. Comme une probabilité totale vaut 1 :') + APD.f('P(A<sup>C</sup>) = 1 − P(A)')
            + '<p>Un <b>arbre</b> range tous les cas : à chaque tirage, une branche pour l\'événement, une pour son contraire. Sur chaque branche, la probabilité de l\'étape, sachant ce qui précède ; le long d\'un chemin, on multiplie. Exemple : deux as de suite.</p>',
          faire: 'Clique sur les quatre fins de chemin.', action: { clic: ['fAB', 'fAnB', 'fAcB', 'fAcnB'] },
          apres: '<p>Les deux branches qui partent d\'un même point font 1 (4/52 + 48/52). Les quatre chemins couvrent tous les cas : 0,0045 + 0,0724 + 0,0724 + 0,8507 = 1. Après « pas un as », les 4 as sont tous encore là : 4/51.</p>',
          scene: (S, c) => S.dessine(arbre({ br: BRAS, noms: NOMSAS3, hl: c.dernier ? [c.dernier.slice(1)] : [], k: true,
            prod: Object.fromEntries([...c.vus].map(k => [k.slice(1), PRODAS[k.slice(1)]])) })) }
      ],
      q: { p: 'Revenons aux 10 (A : la 1re carte est un 10, B : la 2e est un 10). Complète les branches A<sup>C</sup> et B | A<sup>C</sup> : si la 1re n\'est pas un 10, les 16 dix du sabot de départ sont encore là, sur 51 cartes.', r: {
        depart: 'P_nA <- ___\nP_BsnA <- table(___)[9] / sum(table(___))\nP_nA\nP_BsnA',
        choix: [
          ['1 - P_A', ['P_A - 1', 'Dans le mauvais sens : une probabilité négative (−0,692).'], ['1 / P_A', 'L\'inverse n\'est pas le contraire : R trouve 3,25, plus que 1.']],
          ['sabot_t1', ['sabot_t2', 'sabot_t2 a perdu un 10 : 15 dix sur 51, c\'est P(B | A) ≈ 0,294. Après A<sup>C</sup>, les 16 dix sont tous là.']],
          ['sabot_t2', ['sabot_t1', 'Au 2e tirage, il ne reste que 51 cartes : diviser par 52 donne 16/52 ≈ 0,308, comme avec remise.']]
        ],
        indices: ['Le contraire de A : 1 − P(A).', 'Cas favorables : les 16 dix du sabot de départ (sabot_t1). Cas possibles : les 51 cartes du 2e tirage (sabot_t2).'],
        valeurs: ['P_nA', 'P_BsnA'],
        ex: 'P(A<sup>C</sup>) = 36/52 ≈ 0,692 ; P(B | A<sup>C</sup>) = 16/51 ≈ 0,314.' } },
      scene: (S, r) => S.dessine(arbre(r.repondu || r.R.P_BsnA != null ? {} : { cache: ['Ac', 'AcB', 'AcnB'] })) },

    { titre: 'Les probabilités totales',
      cours: [
        { texte: '<p>Pour obtenir P(B), on suit <b>tous les chemins</b> qui finissent par B, et on additionne : B arrive soit après A, soit après A<sup>C</sup>.</p>'
            + H.def('Formule des probabilités totales :', '') + APD.f('P(B) = P(B | A) × P(A) + P(B | A<sup>C</sup>) × P(A<sup>C</sup>)')
            + '<p>Le 1er terme, P(B | A) × P(A), c\'est P(A ∩ B). Exemple : la probabilité que la 2e carte soit un as.</p>',
          faire: 'Additionne les deux chemins.', action: { bouton: 'Suivre les chemins vers B' },
          apres: '<p>4/52 × 3/51 + 48/52 × 4/51 ≈ 0,0045 + 0,0724 = 0,0769 : exactement 4/52, la probabilité qu\'une carte soit un as. Retiens ce résultat, on y revient plus loin.</p>',
          scene: (S, c) => S.dessine(`<g>${arbre({ br: BRAS, noms: NOMSAS3, hl: c.fait ? ['AB', 'AcB'] : [], prod: c.fait ? { AB: PRODAS.AB, AcB: PRODAS.AcB } : {} })}${c.fait ? somme(312, 'P(B) = somme', '≈ 0,0769') : ''}</g>`) }
      ],
      q: { p: 'Complète le calcul de <code>P_B</code>, la probabilité que la carte visible (la 2e) soit un 10.', r: {
        depart: 'P_nA <- 1 - P_A\nP_BsnA <- table(sabot_t1)[9] / sum(table(sabot_t2))\n\nP_B <- ___ + ___ * ___\nP_B',
        choix: [
          ['P_AB', ['P_BsA', 'P_BsA est la branche seule : le chemin par A vaut P(B | A) × P(A), c\'est-à-dire P_AB. R trouve 0,511.'], ['P_A', 'Le chemin par A doit finir par B : P(A ∩ B), pas P(A). R trouve 0,525.']],
          ['P_BsnA', ['P_BsA', 'Après A<sup>C</sup> (la 1re n\'est pas un 10), il reste 16 dix sur 51 : c\'est P(B | A<sup>C</sup>). R trouve 0,294.']],
          ['P_nA', ['P_A', 'Le 2e chemin commence par A<sup>C</sup> : on multiplie par P(A<sup>C</sup>). R trouve 0,187.'], ['1', 'Le 2e chemin a deux branches : il faut multiplier aussi par P(A<sup>C</sup>). R trouve 0,404.']]
        ],
        indices: ['Deux chemins mènent à B : par A (P_AB), puis par A<sup>C</sup>.', 'P(B) = P(A ∩ B) + P(B | A<sup>C</sup>) × P(A<sup>C</sup>).'],
        valeurs: ['P_B'],
        ex: '0,0905 + 16/51 × 36/52 ≈ 0,0905 + 0,2172 = 0,3077 = 16/52.' } },
      scene: (S, r) => { const v = r.R.P_B ?? (r.repondu ? 16 / 52 : null);
        S.dessine(`<g>${arbre({ hl: ['AB', 'AcB'], prod: P10 })}${somme(312, 'P(B) = somme', v != null ? '≈ ' + virg(v, 4) : '?')}</g>`); } },

    { titre: 'La même loi',
      cours: [
        { texte: '<p>P(B) = 16/52 : la même probabilité que pour la 1re carte. Pourquoi ?</p>',
          faire: 'Bascule entre les deux situations.', action: { bascule: ['Je ne sais rien de la 1re carte', 'Je sais que la 1re est un 10'] },
          apres: ['<p>Sans rien savoir de la 1re carte, la 2e a la <b>même loi</b> que la 1re : P(B) = P(A) = 16/52. Tirer la 2e carte d\'un paquet dont on a écarté une carte inconnue revient à tirer une carte au hasard.</p>',
            '<p>Dès qu\'on sait quelle est la 1re carte, la loi de la 2e change : P(B | A) = 15/51.</p>'],
          scene: (S, c) => sceneMemeLoi(S, c.choix) }
      ],
      q: { p: 'Le croupier a écarté une carte sans la montrer. Quelle est la probabilité que la carte suivante vaille <b>plus de 6</b> ?', colonne: true, o: [
        ['32/52 ≈ 0,615', true, 'On ne sait rien de la carte écartée : la suivante a la même loi qu\'une carte du paquet complet. 32 cartes valent plus de 6 : les 7, 8, 9 (12 cartes), les 16 dix et les 4 as.'],
        ['31/51', false, 'Ce serait vrai si l\'on savait que la carte écartée vaut plus de 6 : il resterait 31 cartes de plus de 6 sur 51.'],
        ['32/51', false, 'Ce serait vrai si l\'on savait que la carte écartée vaut 6 ou moins. On ne sait rien d\'elle.']] },
      scene: (S, r) => sceneMemeLoi(S, 0, { t: r.repondu ? 'P(plus de 6) = 32/52 ≈ 0,615' : 'P(plus de 6) = ?', t2: 'la carte écartée reste cachée' }) },

    { titre: 'Bayes : retourner la probabilité',
      cours: [
        { texte: '<p>Exemple : sachant que la 2e carte vaut plus de 6 (B), quelle est la probabilité que la 1re soit un as (A) ? On a P(A) = 4/52, P(B | A) = 31/51 (il reste 31 cartes de plus de 6 après un as), donc P(A ∩ B) ≈ 0,0468 (niveau 2) ; et P(B) = 32/52 (étape précédente).</p>',
          faire: 'Applique Bayes.', action: { bouton: 'Diviser par P(B)' },
          apres: '<p>P(A | B) = 0,0468 / 0,615 ≈ 0,076, alors que P(B | A) ≈ 0,608 : on n\'échange pas A et B dans une probabilité conditionnelle. Pour la retourner, il faut Bayes.</p>',
          scene: (S, c) => sceneDonne(S, false, { premiere: '', deuxieme: '8', sous1: 'un as ?', sous2: 'plus de 6', bas: c.fait ? 'P(A | B) = (31/51 × 4/52) / (32/52) ≈ 0,0760' : 'P(A | B) = ?' }) }
      ],
      q: { p: 'Termine la mission : dans R, on a <code>P_AB</code> ≈ 0,0905 et <code>P_B</code> ≈ 0,3077. Quelle est la probabilité que la carte cachée soit un 10, sachant que la carte visible est un 10 ?', colonne: true, o: [
        ['P_AB / P_B ≈ 0,294', true, 'Bayes : P(A | B) = P(B | A) × P(A) / P(B) = P(A ∩ B) / P(B) = 0,0905 / 0,3077 ≈ 0,294 = 15/51. Voir le 10 visible fait baisser la probabilité que la cachée soit un 10 (0,308 → 0,294).'],
        ['P_AB ≈ 0,0905', false, 'C\'est P(A ∩ B) : la probabilité que les deux soient des 10, sans rien savoir. Sachant B, on divise par P(B).'],
        ['P_AB / P_A ≈ 0,294', false, 'Le nombre tombe juste ici, mais c\'est P(B | A) : Bayes divise par la probabilité de ce que l\'on sait, P(B). Avec l\'as et « plus de 6 », diviser par P(A) donnerait 0,608 au lieu de 0,076.']] },
      scene: (S, r) => S.dessine(`<g>${arbre({ hl: ['AB'], prod: P10 })}${somme(312, 'P(A | B) = 0,0905 / 0,3077', r.repondu ? '≈ 0,2941' : '?')}</g>`) },

    { titre: 'Un blackjack servi',
      cours: [
        { texte: '<p>Un <b>blackjack</b> : les deux premières cartes font 21, c\'est-à-dire un 10 et un as. Un 10 <b>puis</b> un as, sans remise : 16/52 × 4/51 ≈ 0,0241. Mais l\'as peut aussi sortir en premier : c\'est un autre chemin.</p>',
          faire: 'Regarde les deux ordres.', action: { bascule: ['10 puis as', 'as puis 10'] },
          apres: ['<p>16/52 × 4/51 ≈ 0,0241.</p>', '<p>4/52 × 16/51 ≈ 0,0241 aussi. Les deux chemins ne se produisent jamais ensemble : on <b>additionne</b>, ≈ 0,0483.</p>'],
          scene: (S, c) => sceneBJ(S, { v1: 16 / 52 * 4 / 51, deux: c.choix === 1, total: c.choix === 1 ? 0.04826546 : null }) },
        { texte: '<p>Autre façon : compter les <b>mains</b> de 2 cartes, sans ordre. Le nombre de façons de choisir 2 cartes parmi 52 est le coefficient binomial :</p>'
            + APD.f(`${APD.frac('52!', '2! × 50!')} = 1 326`)
            + '<p>En R, <code>factorial(n)</code> calcule n! (factorielle : 1 × 2 × … × n).</p>',
          faire: 'Exécute.', action: { r: 'factorial(52)/(factorial(2)*factorial(50))' },
          apres: '<p>1 326 mains possibles. Une main blackjack, c\'est un des 16 dix <b>et</b> un des 4 as.</p>',
          scene: (S, c) => sceneBJ(S, { v1: 16 / 52 * 4 / 51, deux: true, total: 0.04826546 }) }
      ],
      q: { p: 'Calcule la probabilité d\'être servi un blackjack en comptant les mains : mains blackjack / mains possibles.', r: {
        depart: '(___)/(___)',
        choix: [
          ['16*4', ['16+4', 'Chaque dix peut aller avec chacun des 4 as : 16 × 4 mains, pas 16 + 4. R trouve 0,0151.'], ['16*4*2', 'Une main n\'a pas d\'ordre : le 10 et l\'as ensemble, c\'est une seule main. R trouve 0,0965, le double.']],
          ['factorial(52)/(factorial(2)*factorial(50))', ['factorial(52)/factorial(50)', 'Sans le 2! on compte les paires ordonnées (52 × 51 = 2 652) : chaque main compte deux fois. R trouve 0,0241, la moitié.'], ['52', 'Il y a 52 cartes, mais 1 326 mains de deux cartes : R trouve 1,23, plus que 1.']]
        ],
        indices: ['Mains blackjack : un dix (16 choix) et un as (4 choix).', 'Mains possibles : 2 cartes parmi 52, 52! / (2! × 50!).'],
        ex: '64 / 1 326 ≈ 0,0483 : la même valeur que par l\'arbre (2 × 16/52 × 4/51), environ un blackjack servi toutes les 21 donnes.' } },
      scene: (S, r) => sceneBJ(S, { v1: 16 / 52 * 4 / 51, deux: true, total: r.repondu ? 0.04826546 : null }) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'La carte cachée est un 10 avec une probabilité de 15/51 ≈ 0,294, et tu sais retourner une probabilité conditionnelle.'
        + H.cle('un <b>arbre</b> : branches <code>P_A</code>, <code>P_nA &lt;- 1 - P_A</code>, <code>P_BsA</code>, <code>P_BsnA</code> ; on multiplie le long d\'un chemin, on additionne les chemins. '
          + '<b>Probabilités totales</b> : <code>P_B &lt;- P_AB + P_BsnA * P_nA</code>. '
          + '<b>Bayes</b> : P(A | B) = P(B | A) × P(A) / P(B) ; P(A | B) ≠ P(B | A) en général. '
          + 'Blackjack servi : <code>(16*4)/(factorial(52)/(factorial(2)*factorial(50)))</code> ≈ 0,0483.'),
      scene: (S) => S.dessine(`<g>${arbre({ hl: ['AB'], prod: P10 })}${somme(312, 'P(A | B) = 0,0905 / 0,3077', '≈ 0,2941')}</g>`) }
  ]
});

})();
