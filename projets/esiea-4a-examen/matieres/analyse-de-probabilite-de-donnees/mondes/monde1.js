/* Monde 1 · Les bases de R — cours 1 : niveaux m1-n1 à m1-n5.
   Source : le R de tous les notebooks, surtout session1.ipynb (S1, le blackjack) et Entrainement (4).R ; tableaux de
   S8 association et S8 tests multiples ; données diabète de sessionChapitre3 (Chapitre 3) ; lois et tests de S5a, S6b, S6.
   Page de cours correspondante : projet campus, cours/01-bases-de-r.md (sections 1 à 8 aux niveaux 1 à 4, 9 à 11 au niveau 5).
   Toutes les sorties R affichées ont été exécutées avec Rscript (R 4.6.1, locale fr_FR.UTF-8) avant publication.
   Seules des fonctions R qui figurent dans les notebooks sont présentées (pas de print, identical, etc.).
   Niveaux : 1 La console · 2 Indexer et compter · 3 Le hasard et les fonctions · 4 Ranger les données · 5 Les lois dans R. */
(() => {
const { D, H } = JEU;

/* =====================================================================
   Aides communes aux cinq niveaux
   ===================================================================== */
const C1 = '#0f766e', BLEU = '#2554c7', VERT = '#157347', ROUGE = '#b42318', ORANGE = '#b45309', ENCRE = '#1b2440', GRIS = '#55607a', PALE = '#9aa6bd';
const MONO = D.MONO;
const T = (x, y, s, o = '') => D.txt(x, y, String(s).replace(/</g, '&lt;'), o);   // texte SVG : « < » échappé
const gras = (taille, coul = ENCRE, plus = '') => `font-size="${taille}" font-weight="800" fill="${coul}" ${plus}`;
const virg = v => String(v).replace('.', ',');

/* données de la session 1, vérifiées en R : set.seed(30) ; sabot <- sample(jeu) */
const VALEURS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 10, 10, 11];
const JEU52 = [].concat(VALEURS, VALEURS, VALEURS, VALEURS);
const SABOT = [10, 10, 8, 11, 10, 11, 9, 4, 5, 4, 7, 11, 2, 5, 10, 10, 8, 6, 10, 2, 4, 10, 10, 6, 10,
  10, 8, 8, 3, 7, 7, 5, 2, 5, 3, 3, 7, 3, 6, 2, 10, 10, 6, 9, 9, 10, 11, 10, 10, 9, 4, 10];
const SORTIE_JEU = [' [1]  2  3  4  5  6  7  8  9 10 10 10 10 11  2  3  4  5  6  7  8  9 10 10 10 10',
  '[26] 11  2  3  4  5  6  7  8  9 10 10 10 10 11  2  3  4  5  6  7  8  9 10 10 10', '[51] 10 11'];
const SORTIE_FREQ = ['jeu', '         2          3          4          5          6          7          8 ',
  '0.07692308 0.07692308 0.07692308 0.07692308 0.07692308 0.07692308 0.07692308 ',
  '         9         10         11 ', '0.07692308 0.30769231 0.07692308 '];

/* --- un vecteur : une rangée de cases, le rang écrit au-dessus de chaque case --- */
function geo(o = {}) {
  const { x = 60, y = 120, cw = 56, ch = 48, parLigne = 1e9, dy = 72 } = o;
  return r => ({ x: x + ((r - 1) % parLigne) * cw, y: y + Math.floor((r - 1) / parLigne) * dy, w: cw, h: ch });
}
const croix = p => `<path d="M${p.x + 10} ${p.y + 7}L${p.x + p.w - 10} ${p.y + p.h - 7}M${p.x + p.w - 10} ${p.y + 7}L${p.x + 10} ${p.y + p.h - 7}" stroke="${ROUGE}" stroke-width="3.5" stroke-linecap="round"/>`;
const halo = (p, c = ORANGE) => `<rect x="${p.x}" y="${p.y - 3}" width="${p.w}" height="${p.h + 6}" rx="10" fill="#ffd84d" fill-opacity=".28" stroke="${c}" stroke-width="3.5"/>`;
/* o : x, y, cw, ch, parLigne, dy, taille, nom, on (rangs surlignés), barre (rangs barrés), vert, gris, k (rang → data-k), debut, rangs */
function rangee(vals, o = {}) {
  const g = geo(o), taille = o.taille || 20, on = new Set(o.on || []), barre = new Set(o.barre || []), vert = new Set(o.vert || []), gris = new Set(o.gris || []);
  let h = '';
  if (o.nom) { const p = g(1); h += T(p.x - 12, p.y + p.h / 2 + 7, o.nom, gras(o.tailleNom || 19, ENCRE, `text-anchor="end" ${MONO}`)); }
  vals.forEach((v, i) => {
    const r = i + 1, p = g(r), bool = typeof v === 'boolean';
    const fond = on.has(r) ? '#ffe680' : vert.has(r) ? '#d1fae5' : gris.has(r) ? '#eef1f6' : '#fff';
    const bord = on.has(r) ? ORANGE : vert.has(r) ? VERT : PALE;
    const coul = bool ? (v ? VERT : ROUGE) : gris.has(r) ? PALE : ENCRE;
    const tt = bool ? (o.tailleBool || 13) : taille;
    h += `<g ${o.k ? `data-k="${o.k(r)}"` : ''}><rect class="cadre" x="${p.x + 2}" y="${p.y}" width="${p.w - 4}" height="${p.h}" rx="8" fill="${fond}" stroke="${bord}" stroke-width="2.5"/>`
      + T(p.x + p.w / 2, p.y + p.h / 2 + tt * .36, bool ? (v ? 'TRUE' : 'FALSE') : v, gras(tt, coul, MONO))
      + (o.rangs === false ? '' : T(p.x + p.w / 2, p.y - 7, (o.debut || 0) + r, `font-size="${o.tailleRang || 12}" font-weight="700" fill="${GRIS}"`))
      + (barre.has(r) ? croix(p) : '') + '</g>';
  });
  return `<g>${h}</g>`;
}

/* --- console R (APD.taper) et repères dans ses lignes --- */
const rcons = (S, lignes, o = {}, anim = false) => APD.taper(S, { x: 40, y: 30, w: 520, titre: 'Console R', ...o, lignes }, anim);
const colX = (o, c) => o.x + 14 + c * 0.602 * (o.taille || 14);
const ligneY = (o, i) => o.y + 50 + i * 21;
const surligne = (o, i, c0, c1, c = '#ffd84d', k = '') => `<rect ${k ? `data-k="${k}" class="cadre"` : ''} x="${colX(o, c0) - 3}" y="${ligneY(o, i) - (o.taille || 14) - 1}" width="${(c1 - c0) * 0.602 * (o.taille || 14) + 6}" height="${(o.taille || 14) + 8}" rx="5" fill="${c}" fill-opacity=".35" stroke="${c}" stroke-width="2"/>`;

/* --- matrice ou tableau de données : cases[i][j], noms de lignes et de colonnes --- */
function grille(cases, o = {}) {
  const { x = 300, y = 90, cw = 110, ch = 44, lignes = [], cols = [], taille = 18, wNom = 120 } = o;
  const on = new Set(o.on || []), off = new Set(o.off || []), rouge = new Set(o.rouge || []);
  let h = '';
  if (o.titreC) h += T(x + wNom + cols.length * cw / 2, y - (o.indices ? 52 : 36), o.titreC, gras(14, GRIS));
  if (o.titreL) h += T(x + wNom / 2, y - 12, o.titreL, gras(14, GRIS));
  cols.forEach((c, j) => {
    h += T(x + wNom + j * cw + cw / 2, y - 12, c, gras(o.tailleCol || 15, ENCRE, MONO));
    if (o.indices) h += T(x + wNom + j * cw + cw / 2, y - 32, `[,${j + 1}]`, `font-size="12" font-weight="700" fill="${GRIS}"`);
  });
  cases.forEach((row, i) => {
    const yy = y + i * ch;
    h += T(x + wNom - 12, yy + ch / 2 + 6, lignes[i] ?? '', gras(15, ENCRE, `text-anchor="end" ${MONO}`));
    if (o.indices) h += T(x - 8, yy + ch / 2 + 5, `[${i + 1},]`, `font-size="12" font-weight="700" fill="${GRIS}" text-anchor="end"`);
    row.forEach((v, j) => {
      const xx = x + wNom + j * cw, id = `${i + 1}-${j + 1}`;
      const fond = on.has(id) ? '#ffe680' : rouge.has(id) ? '#fdebea' : off.has(id) ? '#eef1f6' : o.colOn === j + 1 || o.ligneOn === i + 1 ? '#fff4c2' : '#fff';
      const bord = on.has(id) ? ORANGE : rouge.has(id) ? ROUGE : PALE;
      h += `<g ${o.k ? `data-k="${o.k(i + 1, j + 1)}"` : ''}><rect class="cadre" x="${xx + 2}" y="${yy + 2}" width="${cw - 4}" height="${ch - 4}" rx="7" fill="${fond}" stroke="${bord}" stroke-width="2"/>`
        + T(xx + cw / 2, yy + ch / 2 + taille * .36, v, `font-size="${taille}" font-weight="700" fill="${off.has(id) ? PALE : rouge.has(id) ? ROUGE : ENCRE}" ${MONO}`) + '</g>';
    });
  });
  return `<g>${h}</g>`;
}
/* centre de la case (i, j) d'une grille */
const caseG = (o, i, j) => [o.x + (o.wNom ?? 120) + (j - 1) * (o.cw ?? 110) + (o.cw ?? 110) / 2, o.y + (i - 1) * (o.ch ?? 44) + (o.ch ?? 44) / 2];

/* --- la mémoire de R : des boîtes étiquetées --- */
const memoire = (x, y, w, h) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="2"/>${T(x + w / 2, y + 30, 'La mémoire de R', gras(16, GRIS))}</g>`;
function boite(x, y, nom, val, o = {}) {
  const w = o.w || 170, lt = nom.length * 10 + 24;
  return `<g><rect x="${x}" y="${y}" width="${w}" height="62" rx="12" fill="${o.vide ? '#f8fafc' : '#fff'}" stroke="${C1}" stroke-width="3" ${o.vide ? 'stroke-dasharray="7 5"' : ''}/>`
    + `<rect x="${x + 10}" y="${y - 14}" width="${lt}" height="26" rx="8" fill="${C1}"/>` + T(x + 10 + lt / 2, y + 4, nom, gras(15, '#fff', MONO))
    + T(x + w / 2, y + 44, val, gras(22, o.vide ? PALE : ENCRE, MONO)) + '</g>';
}

/* --- une fonction vue comme une machine : on la nourrit d'arguments, elle rend un résultat --- */
function machine(x, y, w, h, nom, corps) {
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#e6f4f1" stroke="${C1}" stroke-width="3"/>`
    + `<path d="M${x} ${y + 34}V${y + 16}a16 16 0 0 1 16 -16H${x + w - 16}a16 16 0 0 1 16 16V${y + 34}Z" fill="${C1}"/>`
    + T(x + w / 2, y + 23, nom, gras(15, '#fff', MONO)) + (corps ? T(x + w / 2, y + h / 2 + 24, corps, gras(14, ENCRE, MONO)) : '') + '</g>';
}
const etiq = (x, y, s, o = {}) => {
  const w = o.w || String(s).replace(/<[^>]+>|&[a-z]+;/g, '·').length * (o.taille || 15) * .6 + 24;
  return `<g><rect x="${x - w / 2}" y="${y - 20}" width="${w}" height="34" rx="10" fill="${o.fond || '#fff'}" stroke="${o.couleur || C1}" stroke-width="2.5" ${o.pointille ? 'stroke-dasharray="6 5"' : ''}/>${T(x, y + 3, s, gras(o.taille || 15, o.couleurTexte || ENCRE, MONO))}</g>`;
};
/* un paquet de 52 cartes (petite pile) */
const paquet = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-15" y="-27" width="34" height="46" rx="5" fill="#fff" stroke="${PALE}" stroke-width="2"/><rect x="-19" y="-23" width="34" height="46" rx="5" fill="#fff" stroke="${ENCRE}" stroke-width="2"/>${T(-2, 6, '52', gras(14, ENCRE))}</g>`;

/* --- panneau « Le dossier » : des rubriques qui se remplissent au fil des étapes ---
   rubriques : [{ type, titre, sous, items: [[étape, aprèsRéponse, nom, valeur], …] }] */
function dossier(rubriques, vide) {
  return r => {
    const vu = ([k, apres]) => r.i > k || (r.i === k && (!apres || r.repondu));
    const neuf = ([k, apres]) => (r.i === k && (!apres || r.repondu) ? 'new' : '');
    const h = rubriques.map(ru => {
      const l = ru.items.filter(vu);
      return l.length ? H.env(ru.type, ru.titre, ru.sous, l.map(e => H.champ(e[2], e[3], neuf(e))).join('')) : '';
    }).join('');
    return h || H.vide(vide);
  };
}

/* --- courbe de la loi normale centrée réduite --- */
const fN = x => APD.loi.dnorm(x);
const RN = APD.repere({ x: 60, y: 60, w: 780, h: 250, de: -4, a: 4, ymax: 0.42, grad: [-3, -2, -1, 0, 1, 2, 3], titre: 'x' });
async function aireAnim(S, R, f, u, v, c, anim) {
  const a = S.dessine(R.aire(f, u, anim ? u : v, c));
  if (anim) await S.tween(900, k => a.setAttribute('d', R.aireD(f, u, u + (v - u) * k)));
  return a;
}
const bulleTxt = (x, y, s, c = ENCRE, taille = 16) => {
  const w = String(s).length * taille * .58 + 20;
  return `<g><rect x="${x - w / 2}" y="${y - taille - 4}" width="${w}" height="${taille + 14}" rx="9" fill="#fff" stroke="${c}" stroke-width="2"/>${T(x, y + 1, s, gras(taille, c))}</g>`;
};

/* =====================================================================
   Niveau 1 · La console — la console et le [1], affectation <-, <- ou =, commentaires, vecteur c(), suite a:b,
   les 13 valeurs d'une famille, rep, length, lire une longue sortie, fonctions de résumé, var (÷ n − 1).
   S1 étapes 1-2 (jeu de 52 cartes), S5a partie 6 (alpha <- 0.05), S6b parties 1-4 (n <- 40, var).
   ===================================================================== */
const G52 = { x: 150, y: 80, cw: 46, ch: 36, parLigne: 13, dy: 64, taille: 15, tailleRang: 10 };
const FAM = ['♠', '♥', '♦', '♣'];
const familles = G => FAM.map((f, i) => T(G.x - 24, G.y + i * G.dy + G.ch / 2 + 7, f, gras(20, i % 2 ? ROUGE : ENCRE))).join('');
const FIG = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R', 'A'];

JEU.niveau('m1-n1', {
  panneauTitre: 'Le dossier',
  description: 'La console R, la mémoire de R, puis les cartes du blackjack rangées dans des vecteurs',
  astuce: 'Lis « Le cours » avant de répondre. Le dossier, à droite, garde les objets que tu as rangés dans R. Flèches ← → pour avancer ou reculer.',
  panneau: dossier([
    { type: 'data', titre: 'L\'environnement', sous: 'les objets rangés', items: [
      [2, false, 'alpha', '0.05'], [3, true, 'n', '40'], [5, false, 'x', 'c(2, 5, 9)'],
      [7, true, 'valeurs_cartes', '2 … 9, 10 ×4, 11'], [8, true, 'jeu', '52 valeurs']] },
    { type: 'paquet', titre: 'La boîte à outils', sous: 'ce que tu sais écrire', items: [
      [1, false, 'calculer', '16 / 52'], [2, false, 'ranger', 'nom &lt;- valeur'], [4, false, 'commenter', '# texte'],
      [5, false, 'coller en vecteur', 'c(2, 5, 9)'], [6, true, 'entiers de a à b', 'a:b'], [8, true, 'répéter', 'rep(v, k)'],
      [9, true, 'longueur', 'length(x)'], [11, true, 'résumer', 'sum, mean, min, max…'], [12, true, 'variance (÷ n − 1)', 'var(x)']] }
  ], 'Les objets que tu rangeras dans R s\'afficheront ici.'),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le cours d'<b>Analyse probabiliste des données</b> fait tous ses calculs en <b>R</b>, un langage fait pour les statistiques. À l'examen, tu devras <b>lire</b> des lignes de R et en <b>écrire</b>.
        <p>Ta première mission vient de la session 1, celle du blackjack : construire, dans la <b>console R</b>, le jeu de <b>52 cartes</b>, en ne gardant que leur valeur. La scène montre où tu vas arriver : trois lignes de R.</p>
        <p>Chaque étape t'apprend une notion dans l'encadré <b>« Le cours »</b>, puis une question vérifie que tu l'as comprise.</p>`,
      async scene(S, r) {
        S.dessine(`<g>${[['2', -18, 0], ['10', -6, 1], ['R', 6, 1], ['A', 18, 0]].map(([v, a, rouge], i) =>
          `<g transform="translate(${690 + i * 42} 200) rotate(${a})">${APD.carte(v, { rouge: !!rouge })}</g>`).join('')}${T(753, 290, '52 cartes', gras(17, GRIS))}</g>`);
        await rcons(S, ['> valeurs_cartes <- c(2:9, 10, 10, 10, 10, 11)', '> jeu <- rep(valeurs_cartes, 4)', '> length(jeu)', '[1] 52'], { x: 40, y: 110, w: 540, taille: 15 }, r.anim);
      } },

    { titre: 'La console', source: 'S1 · étape 2',
      texte: 'R se pilote dans une <b>console</b> : on tape une ligne, R répond.',
      lecon: '<p>Après l\'invite <b>&gt;</b>, on tape une instruction et on valide ; R affiche le résultat sur la ligne suivante.</p>'
        + APD.r(['16 / 52'], ['[1] 0.3076923'])
        + '<p>16 / 52 est la probabilité de tirer un 10 dans le jeu (session 1). Le <b>[1]</b> devant la réponse n\'est pas un calcul : c\'est le <b>rang</b> du premier élément affiché sur la ligne. '
        + 'Le séparateur décimal est le <b>point</b> : on écrit <code>0.05</code>, jamais <code>0,05</code>.</p>',
      q: { p: 'Que veut dire le [1] devant 0.3076923 ?', colonne: true, o: [
        ['C\'est le rang du premier élément affiché sur la ligne', true, 'R numérote les éléments qu\'il affiche. Ici il n\'y en a qu\'un, le résultat 0.3076923 : c\'est l\'élément de rang 1. Tu verras plus loin des lignes qui commencent par [26] ou [51].'],
        ['C\'est le numéro de la commande tapée', false, 'R ne numérote pas les commandes. [1] est le rang du premier élément affiché sur la ligne : ici le résultat 0.3076923.'],
        ['Le résultat vaut 1, puis 0.3076923', false, '[1] n\'est pas un résultat : c\'est un repère d\'affichage, le rang de l\'élément qui suit. Le seul résultat est 0.3076923.']] },
      async scene(S, r) {
        const o = { x: 60, y: 80, w: 420, taille: 18 };
        S.dessine(`<g>${T(700, 150, '16 / 52', gras(40, ENCRE, MONO))}${T(700, 192, 'cartes de valeur 10 / cartes du jeu', gras(15, GRIS))}${T(700, 250, '≈ 0,308 = 30,8 %', gras(22, C1))}</g>`);
        await rcons(S, ['> 16 / 52', '[1] 0.3076923'], o, false);
        if (!r.repondu) return;
        const g = S.dessine(`<g>${surligne(o, 1, 0, 3)}${D.fleche(170, 270, colX(o, 1.5), ligneY(o, 1) + 12, { couleur: ORANGE })}${T(190, 300, 'le rang du 1er élément affiché', gras(16, ORANGE))}</g>`);
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Ranger une valeur', source: 'S5a · partie 6',
      texte: 'Pour réutiliser une valeur, on la <b>range</b> sous un nom.',
      lecon: H.def('Affectation :', '<code>nom &lt;- valeur</code> range la valeur sous ce nom. La flèche <code>&lt;-</code> se tape avec « &lt; » puis « - ». R n\'affiche rien : il a seulement rangé.')
        + APD.r(['alpha <- 0.05', 'alpha'], ['[1] 0.05'])
        + '<p>Taper ensuite le <b>nom seul</b> affiche la valeur rangée. <code>alpha</code> est le nom du risque α, que tu rencontreras au monde 3.</p>',
      q: { p: 'Tu tapes alpha &lt;- 0.05, puis alpha. Qu\'affiche R en tout ?', colonne: true, o: [
        ['Rien après la 1re ligne, puis [1] 0.05', true, 'L\'affectation range la valeur sans rien afficher. C\'est la 2e ligne, le nom seul, qui demande à R d\'afficher ce qu\'il a rangé.'],
        ['[1] 0.05 après chacune des deux lignes', false, 'Une affectation n\'affiche rien. Seule la ligne alpha, le nom seul, affiche [1] 0.05.'],
        ['Le mot alpha', false, 'Taper un nom affiche la valeur rangée sous ce nom, pas le nom lui-même : [1] 0.05.']] },
      async scene(S, r) {
        const o = { x: 40, y: 80, w: 380, taille: 18 };
        await rcons(S, ['> alpha <- 0.05', '> alpha', r.repondu ? '[1] 0.05' : '?'], o, false);
        S.dessine(memoire(540, 70, 320, 230));
        S.dessine(boite(615, 170, 'alpha', '0.05'));
        if (!(r.repondu && r.anim)) return;
        const tok = S.dessine(`<g>${T(0, 0, '0.05', gras(22, C1, MONO))}</g>`);
        const x0 = colX(o, 11), y0 = ligneY(o, 0), x1 = 700, y1 = 214;
        await S.tween(900, k => tok.setAttribute('transform', `translate(${x0 + (x1 - x0) * k} ${y0 + (y1 - y0) * k - 60 * Math.sin(Math.PI * k)})`));
        tok.setAttribute('opacity', 0);
      } },

    { titre: '&lt;- ou =', source: 'S1 · étape 2',
      texte: 'Le notebook de la session 1 range aussi avec un autre signe.',
      lecon: '<p>Le signe <code>=</code> range aussi une valeur : la session 1 écrit <code>Px10 = table(jeu)[9] / sum(table(jeu))</code>. '
        + 'Mais dans un <b>appel de fonction</b>, <code>=</code> sert à <b>nommer un argument</b>, par exemple <code>rnorm(30, mean = 0.5)</code> (niveau 5).</p>'
        + '<p>Règle du cours : <b><code>&lt;-</code> pour ranger, <code>=</code> pour les arguments</b>. La session 6 range ainsi la taille de son échantillon :</p>'
        + APD.r(['n <- 40', 'sigma <- 2']),
      q: { p: 'Écris la ligne qui range la valeur 40 sous le nom n.', saisie: {
        verifier: APD.codeR(['n <- 40'], 'Le nom à gauche, la flèche <-, puis la valeur : nom <- valeur.'), aide: 'nom <- valeur', essai: 'n <- 40',
        ex: '<code>n &lt;- 40</code> range 40 sous le nom n, sans rien afficher. <code>n = 40</code> marche aussi, mais on garde <code>&lt;-</code> pour ranger.' } },
      async scene(S, r) {
        S.dessine(memoire(220, 60, 460, 250));
        S.dessine(boite(260, 170, 'alpha', '0.05'));
        const b = S.dessine(boite(470, 170, 'n', r.repondu ? '40' : '?', { vide: !r.repondu }));
        if (r.repondu) S.dessine(T(450, 350, 'n <- 40   →   rien ne s\'affiche, la valeur est rangée', gras(15, GRIS)));
        if (r.repondu && r.anim) await S.apparait(b, 450);
      } },

    { titre: 'Les commentaires', source: 'S1 · étape 1',
      texte: 'Les notebooks sont pleins de lignes qui commencent par <code>#</code>.',
      lecon: H.def('Commentaire :', 'tout ce qui suit <code>#</code> sur une ligne est <b>ignoré par R</b>. Il explique le code à celui qui le lit.')
        + APD.r(['# Seuil de significativité', 'alpha <- 0.05  # 5 %', 'alpha'], ['[1] 0.05'])
        + '<p>La session 1 écrit par exemple <code>jeu &lt;- rep(valeurs_cartes, 4) # 4 familles (52 cartes)</code>.</p>',
      q: { p: 'Que fait R de « # 5 % » à la fin de la 2e ligne ?', colonne: true, o: [
        ['Il l\'ignore : c\'est un commentaire', true, 'Tout ce qui suit # est pour le lecteur. R exécute alpha &lt;- 0.05 et s\'arrête au #.'],
        ['Il calcule 5 % de alpha', false, 'Après #, R ne lit plus rien : « 5 % » n\'est qu\'une note pour le lecteur. alpha vaut 0.05.'],
        ['Il affiche une erreur', false, 'Un commentaire n\'est jamais une erreur : R l\'ignore. La ligne range 0.05 sous le nom alpha.']] },
      async scene(S, r) {
        const o = { x: 60, y: 70, w: 520, taille: 18 };
        await rcons(S, ['> # Seuil de significativité', '> alpha <- 0.05  # 5 %', '> alpha', '[1] 0.05'], o, false);
        if (!r.repondu) return;
        const voile = (i, c0, c1) => `<rect x="${colX(o, c0) - 3}" y="${ligneY(o, i) - 19}" width="${(c1 - c0) * 10.84 + 6}" height="25" rx="5" fill="#94a3b8" opacity=".6"/>`;
        const g = S.dessine(`<g>${voile(0, 2, 28)}${voile(1, 17, 22)}${T(750, 150, 'ignoré par R', gras(22, GRIS))}`
          + `${D.fleche(670, 140, colX(o, 28) + 10, ligneY(o, 0) - 6, { couleur: GRIS })}${D.fleche(670, 156, colX(o, 22) + 10, ligneY(o, 1) - 6, { couleur: GRIS })}</g>`);
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Le vecteur', source: 'S1 · étape 1',
      texte: 'En R, presque tout est un <b>vecteur</b>.',
      lecon: H.def('Vecteur :', 'une suite <b>ordonnée</b> de valeurs du même type. <code>c(…)</code> le construit en <b>collant</b> ses arguments (c pour combine).')
        + APD.r(['x <- c(2, 5, 9)', 'x'], ['[1] 2 5 9'])
        + '<p>Chaque élément a un <b>rang</b> : 1, 2, 3… (la scène l\'écrit au-dessus de chaque case). Un nombre seul est un vecteur de longueur 1 : d\'où le <code>[1]</code> devant 0.05.</p>',
      q: { p: 'Que renvoie c(c(2, 5), 9) ?', o: [
        ['[1] 2 5 9', true, 'c colle ses arguments bout à bout : le vecteur (2, 5), puis 9, donnent un seul vecteur de 3 éléments.'],
        ['Deux vecteurs : (2, 5) et 9', false, 'c ne range pas les morceaux à part : il les colle en un seul vecteur, 2 5 9.'],
        ['Une erreur', false, 'On peut coller des vecteurs entre eux avec c : le résultat est le vecteur 2 5 9.']] },
      async scene(S, r) {
        const G = { cw: 76, ch: 58, taille: 28 };
        S.dessine(rangee([2, 5, 9], { ...G, x: 340, y: 90, nom: 'x', tailleNom: 24 }) + T(318, 83, 'rang', `font-size="12" font-weight="700" fill="${GRIS}" text-anchor="end"`));
        if (!r.repondu) return;
        const a = S.dessine(`<g>${rangee([2, 5], { ...G, x: 0, y: 0, rangs: false })}</g>`);
        const b = S.dessine(`<g>${rangee([9], { ...G, x: 0, y: 0, rangs: false })}</g>`);
        S.dessine(T(450, 345, 'c(c(2, 5), 9)  →  un seul vecteur : 2 5 9', gras(17, C1, MONO)));
        const pose = k => { a.setAttribute('transform', `translate(${180 + 160 * k} 240)`); b.setAttribute('transform', `translate(${640 - 148 * k} 240)`); };
        if (!r.anim) return pose(1);
        pose(0); await S.pause(300); await S.tween(900, pose);
      } },

    { titre: 'La suite a:b', source: 'S1 · étape 1',
      texte: 'Pour les cartes de 2 à 9, inutile de tout taper.',
      lecon: '<p><code>a:b</code> donne les <b>entiers de a à b</b>, de 1 en 1. La session 1 écrit <code>c(1:11)</code> pour nommer les valeurs de 1 à 11 :</p>'
        + APD.r(['1:11'], [' [1]  1  2  3  4  5  6  7  8  9 10 11']),
      q: { p: 'Écris le vecteur des entiers 2, 3, …, 9, sans les taper un par un.', saisie: {
        verifier: APD.codeR(['2:9', 'c(2:9)'], 'Le premier entier, deux-points, le dernier.'), aide: 'a:b', essai: '2:9',
        ex: '<code>2:9</code> donne <code>[1] 2 3 4 5 6 7 8 9</code>, 8 éléments. Attention : la valeur 2 est au rang 1. Le rang et la valeur ne se confondent pas.' } },
      async scene(S, r) {
        const o = { x: 226, y: 150, cw: 56, ch: 50, taille: 22 };
        if (!r.repondu) {
          S.dessine(rangee(Array(8).fill('?'), { ...o, gris: [1, 2, 3, 4, 5, 6, 7, 8] }) + T(450, 270, '2, 3, 4, 5, 6, 7, 8, 9 : comment l\'écrire vite ?', gras(17, GRIS)));
          return;
        }
        S.dessine(rangee(Array(8).fill(''), o));
        const g = geo(o);
        for (let i = 1; i <= 8; i++) {
          const p = g(i), t = S.dessine(T(p.x + p.w / 2, p.y + p.h / 2 + 8, i + 1, gras(22, ENCRE, MONO)));
          if (r.anim) await S.apparait(t, 140);
        }
        S.dessine(T(450, 260, '2:9  →  [1] 2 3 4 5 6 7 8 9', gras(18, C1, MONO)) + T(450, 300, 'la valeur 2 est au rang 1, la valeur 9 au rang 8', gras(15, GRIS)));
      } },

    { titre: 'Les 13 valeurs d\'une famille', source: 'S1 · étape 1',
      texte: 'Au blackjack, seule la valeur des cartes compte, pas leur couleur.',
      lecon: '<p>Une famille a 13 cartes. Leurs valeurs au blackjack : <b>2 à 9</b> pour les cartes 2 à 9 ; <b>10</b> pour le 10 et pour les trois figures (valet, dame, roi), soit <b>quatre fois 10</b> ; '
        + '<b>11</b> pour l\'as (le notebook le simplifie à 11).</p><p>On colle donc avec <code>c</code> la suite <code>2:9</code>, quatre <code>10</code> et un <code>11</code>, et on range le tout sous le nom <code>valeurs_cartes</code>.</p>',
      q: { p: 'Écris l\'affectation qui range ces 13 valeurs sous le nom valeurs_cartes.', saisie: {
        verifier: v => /^\s*valeurs_cartes\s*(<-|=)/.test(v)
          ? APD.codeR(['valeurs_cartes <- c(2:9, 10, 10, 10, 10, 11)', 'valeurs_cartes <- c(2:10, 10, 10, 10, 11)'], 'Avec c : la suite 2:9, puis quatre fois 10, puis 11, séparés par des virgules.')(v)
          : 'Commence par le nom et la flèche : valeurs_cartes <- c(…)',
        aide: 'valeurs_cartes <- …', essai: 'valeurs_cartes <- c(2:9, 10, 10, 10, 10, 11)',
        ex: 'C\'est la ligne de la session 1. Taper ensuite <code>valeurs_cartes</code> affiche <code>[1]  2  3  4  5  6  7  8  9 10 10 10 10 11</code>. (<code>c(2:10, 10, 10, 10, 11)</code> donne le même vecteur.)' } },
      async scene(S, r) {
        S.dessine(`<g>${FIG.map((f, i) => `<g transform="translate(${90 + i * 60} 130) scale(.85)">${APD.carte(f, { rouge: i >= 8 && i <= 11 })}</g>`).join('')}</g>`);
        const o = { x: 60, y: 230, cw: 60, ch: 46, taille: 20 };
        if (!r.repondu) { S.dessine(rangee(Array(13).fill('?'), { ...o, gris: VALEURS.map((_, i) => i + 1) })); return; }
        const g = S.dessine(rangee(VALEURS, { ...o, on: [9, 10, 11, 12] }) + T(450, 330, 'valeurs_cartes : quatre fois 10 (10, valet, dame, roi), l\'as compté 11', gras(15, C1)));
        if (r.anim) await S.apparait(g, 500);
      } },

    { titre: 'Répéter : rep', source: 'S1 · étape 1',
      texte: 'Un jeu complet a <b>quatre familles</b>.',
      lecon: H.def('rep(v, k) :', 'répète le vecteur <code>v</code> <b>k fois</b>, bout à bout.')
        + APD.r(['jeu <- rep(valeurs_cartes, 4) # 4 familles (52 cartes)'])
        + '<p>Les 13 valeurs reviennent 4 fois : c\'est le jeu de 52 cartes, sans les couleurs (cœur, carreau…), qui ne comptent pas au blackjack.</p>',
      q: { p: 'Que renvoie rep(c(1, 2), 3) ?', o: [
        ['[1] 1 2 1 2 1 2', true, 'Le vecteur entier (1, 2) est recopié 3 fois à la suite : 6 éléments. C\'est ainsi que les 13 valeurs deviennent 52 cartes.'],
        ['[1] 1 1 1 2 2 2', false, 'rep(v, k) recopie le vecteur entier, bout à bout : 1 2, puis 1 2, puis 1 2. Il ne répète pas chaque élément sur place.'],
        ['[1] 3 6', false, 'rep ne multiplie pas : il recopie. (1, 2) recopié 3 fois donne 1 2 1 2 1 2.']] },
      async scene(S, r) {
        S.dessine(familles(G52) + rangee(VALEURS, G52) + T(G52.x + 13 * G52.cw + 14, G52.y + 24, 'valeurs_cartes', gras(14, C1, `text-anchor="start" ${MONO}`)));
        if (!r.repondu) {
          S.dessine(`<g>${[1, 2, 3].map(f => `<rect x="${G52.x + 2}" y="${G52.y + f * G52.dy}" width="${13 * G52.cw - 4}" height="${G52.ch}" rx="8" fill="none" stroke="${PALE}" stroke-width="2" stroke-dasharray="7 6"/>`).join('')}</g>`);
          return;
        }
        for (let f = 1; f < 4; f++) {
          const e = S.dessine(rangee(VALEURS, { ...G52, y: G52.y + f * G52.dy, debut: f * 13 }));
          if (r.anim) await S.apparait(e, 380);
        }
        S.dessine(T(450, 372, 'jeu <- rep(valeurs_cartes, 4)  →  52 valeurs', gras(16, C1, MONO)));
      } },

    { titre: 'Compter : length', source: 'S1 · étape 2',
      texte: 'Combien d\'éléments dans <code>jeu</code> ? R a une fonction pour cela.',
      lecon: H.def('length(x) :', 'le <b>nombre d\'éléments</b> du vecteur <code>x</code>, sa longueur.')
        + APD.r(['length(valeurs_cartes)'], ['[1] 13'])
        + '<p>Une <b>fonction</b> s\'appelle par son nom suivi de parenthèses, qui contiennent ses <b>arguments</b> : ici, le vecteur à mesurer.</p>',
      q: { p: 'Écris l\'appel qui donne le nombre de cartes du vecteur jeu.', saisie: {
        verifier: APD.codeR(['length(jeu)'], 'Le nom de la fonction, puis le vecteur entre parenthèses.'), aide: 'fonction(argument)', essai: 'length(jeu)',
        ex: 'R répond <code>[1] 52</code> : 13 valeurs × 4 familles.' } },
      async scene(S, r) {
        S.dessine(familles(G52) + rangee(JEU52, G52));
        if (!r.repondu) return;
        const g = geo(G52);
        if (r.anim) for (let i = 1; i <= 52; i++) { S.dessine(halo(g(i), C1)); await S.pause(22); }
        else S.dessine(JEU52.map((_, i) => halo(g(i + 1), C1)).join(''));
        S.dessine(T(450, 372, 'length(jeu)  →  [1] 52', gras(18, C1, MONO)));
      } },

    { titre: 'Lire une longue sortie', source: 'S1 · étape 1',
      texte: 'Quand on affiche <code>jeu</code>, la sortie tient sur plusieurs lignes.',
      lecon: '<p>Une sortie trop longue passe à la ligne. Chaque ligne commence par le <b>rang</b>, entre crochets, de son <b>premier élément</b> : '
        + '<code>[26]</code> veut dire « le premier nombre de cette ligne est l\'élément de rang 26 ».</p>' + APD.r(['jeu'], SORTIE_JEU),
      q: { p: 'Lis la sortie : quelle est la valeur de l\'élément de rang 26 de jeu ?', saisie: {
        verifier: APD.nombre(11, 0, 'Cherche la ligne qui commence par [26] : son premier nombre est l\'élément de rang 26.'), aide: 'un nombre', essai: '11',
        ex: 'La 2e ligne commence par <code>[26] 11</code> : l\'élément de rang 26 vaut 11. C\'est l\'as de la 2e famille (13 + 13 = 26).' } },
      async scene(S, r) {
        const o = { x: 40, y: 18, w: 820, taille: 14 };
        await rcons(S, ['> jeu', ...SORTIE_JEU], o, false);
        const G = { ...G52, y: 200, dy: 48, ch: 32 };
        S.dessine(familles(G) + rangee(JEU52, G));
        if (!r.repondu) return;
        const g = S.dessine(`<g>${surligne(o, 2, 0, 7)}${halo(geo(G)(26))}</g>`);
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Résumer un vecteur', source: 'S6b · partie 1',
      texte: 'R a une fonction pour chaque résumé courant d\'un vecteur.',
      lecon: H.table(['Fonction', 'Rôle'], [['<code>sum(x)</code>', 'somme'], ['<code>mean(x)</code>', 'moyenne'], ['<code>sqrt(x)</code>', 'racine carrée'],
        ['<code>abs(x)</code>', 'valeur absolue'], ['<code>min(x)</code>, <code>max(x)</code>', 'plus petit, plus grand'], ['<code>round(x, 2)</code>', 'arrondi à 2 décimales']])
        + APD.r(['x <- c(2, 5, 9)', 'sum(x)'], ['[1] 16'])
        + '<p>Les calculs se font <b>élément par élément</b>, sans boucle : <code>x * 2</code> donne <code>4 10 18</code>. La session 6 calcule ainsi <code>m_hat &lt;- mean(x)</code>.</p>',
      q: { p: 'Écris l\'appel qui calcule la moyenne du vecteur x.', saisie: {
        verifier: APD.codeR(['mean(x)', 'sum(x) / length(x)'], 'Moyenne se dit mean en anglais : nom de la fonction, puis x entre parenthèses.'), aide: 'fonction(x)', essai: 'mean(x)',
        ex: 'R répond <code>[1] 5.333333</code>, soit (2 + 5 + 9) / 3. <code>sum(x) / length(x)</code> donne la même chose.' } },
      async scene(S, r) {
        S.dessine(rangee([2, 5, 9], { x: 110, y: 170, cw: 76, ch: 58, taille: 28, nom: 'x', tailleNom: 24 }));
        const res = [['sum(x)', '16'], ['length(x)', '3'], ['mean(x)', r.repondu ? '5.333333' : '?']];
        let dernier = null;
        res.forEach(([f, v], i) => {
          const y = 95 + i * 95;
          S.dessine(D.fleche(350, 199, 470, y, { couleur: PALE, ep: 2.5 }));
          dernier = S.dessine(`<g><rect x="480" y="${y - 30}" width="330" height="56" rx="14" fill="${i === 2 && r.repondu ? '#e6f4f1' : '#fff'}" stroke="${C1}" stroke-width="2.5"/>`
            + T(500, y + 6, f, gras(19, ENCRE, `text-anchor="start" ${MONO}`)) + T(790, y + 6, '→ ' + v, gras(19, i === 2 && !r.repondu ? PALE : C1, `text-anchor="end" ${MONO}`)) + '</g>');
        });
        if (r.repondu && r.anim) await S.apparait(dernier, 400);
      } },

    { titre: 'La variance divise par n − 1', source: 'S6b · partie 4',
      texte: 'Une fonction de résumé a un piège : <code>var</code>.',
      lecon: H.def('var(x) :', 'la <b>variance</b> de x : la somme des carrés des écarts à la moyenne, divisée par <b>n − 1</b> (et non par n), n étant la longueur de x.')
        + APD.r(['var(x)', 'sqrt(var(x))'], ['[1] 12.33333', '[1] 3.511885'])
        + '<p>C\'est l\'estimateur de la variance quand la moyenne est inconnue (monde 5). Quand la moyenne m est connue, la session 6 écrit elle-même <code>mean((x - m)^2)</code>.</p>',
      q: { p: 'Pour x = c(2, 5, 9), la somme des carrés des écarts à la moyenne vaut 24,67. Par quoi var(x) la divise-t-elle ?', colonne: true, o: [
        ['Par 2, c\'est-à-dire n − 1', true, 'x a n = 3 éléments, donc var divise par 3 − 1 = 2 : 24,67 / 2 = 12,33, la sortie de R.'],
        ['Par 3, la longueur de x', false, '24,67 / 3 = 8,22, ce n\'est pas la sortie 12.33333. var divise par n − 1 = 2.'],
        ['Par rien : la variance est la somme des carrés', false, 'La somme vaut 24,67, or R affiche 12.33333, soit 24,67 / 2. var divise par n − 1.']] },
      async scene(S, r) {
        const X = v => 120 + v * 66, y0 = 150;
        let h = `<path d="M${X(0) - 10} ${y0}H${X(10) + 10}" stroke="${GRIS}" stroke-width="2"/>` + [0, 2, 4, 6, 8, 10].map(v => `<path d="M${X(v)} ${y0}v7" stroke="${GRIS}" stroke-width="2"/>${T(X(v), y0 + 26, v, 'font-size="14" fill="#33415f"')}`).join('');
        h += `<path d="M${X(16 / 3)} ${y0 + 4}V${y0 - 110}" stroke="${C1}" stroke-width="2.5" stroke-dasharray="6 5"/>` + T(X(16 / 3), y0 - 118, 'mean(x) = 5,33', gras(14, C1));
        [[2, -3.33, 11.11], [5, -0.33, 0.11], [9, 3.67, 13.44]].forEach(([v, e], i) => {
          const yy = y0 - 30 - i * 24;
          h += `<path d="M${X(v)} ${yy}H${X(16 / 3)}" stroke="${ORANGE}" stroke-width="3"/>` + T((X(v) + X(16 / 3)) / 2, yy - 6, virg(e), gras(13, ORANGE));
          h += `<circle cx="${X(v)}" cy="${y0}" r="9" fill="${ENCRE}"/>`;
        });
        h += T(450, 240, 'écarts : −3,33   −0,33   3,67', gras(17, ORANGE)) + T(450, 275, 'carrés : 11,11 + 0,11 + 13,44 = 24,67', gras(17, ENCRE));
        h += T(450, 320, `var(x) = 24,67 ÷ ${r.repondu ? '(n − 1) = 24,67 ÷ 2' : '?'} = 12,33`, gras(19, r.repondu ? C1 : ENCRE, MONO));
        const g = S.dessine(`<g>${h}</g>`);
        if (r.repondu && r.anim) await S.apparait(g, 300);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu as construit le jeu de 52 cartes dans R, et tu sais lire ce que la console répond.'
        + H.cle('on range avec <code>nom &lt;- valeur</code> (R n\'affiche rien) et on affiche en tapant le nom ; <code>#</code> ouvre un commentaire ; '
          + '<code>c(…)</code> colle des valeurs en un <b>vecteur</b>, <code>a:b</code> donne les entiers de a à b, <code>rep(v, k)</code> répète ; '
          + '<code>length</code>, <code>sum</code>, <code>mean</code>, <code>var</code> (÷ n − 1) résument un vecteur. Dans une sortie, <code>[26]</code> est le <b>rang</b> du premier élément de la ligne. Les décimales s\'écrivent avec un point.'),
      scene(S) {
        rcons(S, ['> valeurs_cartes <- c(2:9, 10, 10, 10, 10, 11)', '> jeu <- rep(valeurs_cartes, 4) # 4 familles', '> length(jeu)', '[1] 52', '> mean(jeu)', '[1] 7.307692'], { x: 40, y: 60, w: 560, taille: 15 }, false);
        S.dessine(`<g>${[['2', -18, 0], ['10', -6, 1], ['R', 6, 1], ['A', 18, 0]].map(([v, a, rouge], i) =>
          `<g transform="translate(${690 + i * 42} 200) rotate(${a})">${APD.carte(v, { rouge: !!rouge })}</g>`).join('')}</g>`);
      } }
  ]
});

/* =====================================================================
   Niveau 2 · Indexer et compter — x[i], plusieurs rangs, x[-i], comparaisons, x[condition], match, table,
   rang et valeur d'une case, Px10 (le nom de la case), prop.table, additionner des cases, names / as.numeric / unname.
   S1 étapes 1-3 : sabot de set.seed(30), P(X = 10) = 16/52, P(X < 10) = 0,6153846, probaX.
   ===================================================================== */
const VAL10 = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11], EFF10 = [4, 4, 4, 4, 4, 4, 4, 4, 16, 4];
const TB = { x: 130, cw: 64, base: 282, yv: 292, yn: 332 };
const num3 = f => f.toFixed(3).replace('.', ',');
/* le tableau table(jeu) en barres : o.freq (0 effectifs → 1 fréquences), o.on (cases surlignées), o.k, o.rangs, o.guillemets */
function tableauSVG(o = {}) {
  const freq = o.freq ?? 0, on = new Set(o.on || []);
  let h = T(TB.x - 12, TB.yv + 22, 'valeur', `font-size="13" font-weight="700" fill="${GRIS}" text-anchor="end"`)
    + T(TB.x - 12, TB.yn + 22, freq > .5 ? 'fréquence' : 'effectif', `font-size="13" font-weight="700" fill="${GRIS}" text-anchor="end"`);
  VAL10.forEach((v, i) => {
    const r = i + 1, x = TB.x + i * TB.cw, e = EFF10[i], f = e / 52, haut = (1 - freq) * e * 11 + freq * f * 560;
    h += `<g ${o.k ? `data-k="t${r}"` : ''}>`
      + (on.has(r) ? `<rect x="${x}" y="${TB.base - 200}" width="${TB.cw}" height="${TB.yn + 38 - TB.base + 200}" rx="10" fill="#ffd84d" opacity=".32"/>` : '')
      + `<rect class="cadre" x="${x + 12}" y="${(TB.base - haut).toFixed(1)}" width="${TB.cw - 24}" height="${haut.toFixed(1)}" rx="4" fill="${on.has(r) ? ORANGE : '#7fb8ae'}" stroke="none"/>`
      + T(x + TB.cw / 2, TB.base - haut - 7, freq > .5 ? num3(f) : e, gras(13, ENCRE))
      + `<rect x="${x + 2}" y="${TB.yv}" width="${TB.cw - 4}" height="32" rx="6" fill="#eef2f8"/>` + T(x + TB.cw / 2, TB.yv + 22, o.guillemets ? `"${v}"` : v, gras(16, ENCRE, MONO))
      + T(x + TB.cw / 2, TB.yn + 22, freq > .5 ? num3(f) : e, `font-size="${freq > .5 ? 14 : 16}" font-weight="700" fill="${ENCRE}" ${MONO}`)
      + (o.rangs ? T(x + TB.cw / 2, TB.yn + 56, `[${r}]`, `font-size="13" font-weight="700" fill="${GRIS}"`) : '') + '</g>';
  });
  return `<g>${h}</g>`;
}
const GX = { x: 315, y: 120, cw: 90, ch: 70, taille: 32, tailleRang: 16, tailleBool: 18 };
const G13 = { x: 86, y: 130, cw: 56, ch: 48, taille: 20, tailleRang: 13 };
const titre13 = () => T(86, 92, 'sabot : les 13 premières cartes (sur 52)', gras(15, GRIS, 'text-anchor="start"'));
const GSAB = { x: 105, y: 80, cw: 53, ch: 40, parLigne: 13, dy: 74, taille: 17, tailleRang: 11 };

JEU.niveau('m1-n2', {
  panneauTitre: 'Le dossier',
  description: 'Le sabot de la session 1 en cases numérotées, des filtres, puis le tableau des effectifs table(jeu) en barres',
  astuce: 'Le petit numéro au-dessus d\'une case est son rang. Lis « Le cours » avant de répondre. Flèches ← → pour avancer ou reculer.',
  panneau: dossier([
    { type: 'data', titre: 'L\'environnement', sous: 'les objets rangés', items: [
      [0, false, 'jeu', '52 valeurs (niveau 1)'], [0, false, 'sabot', 'jeu mélangé (niveau 3)'], [1, false, 'x', 'c(2, 5, 9)'], [9, false, 'Px10', '0.3076923']] },
    { type: 'paquet', titre: 'La boîte à outils', sous: 'ce que tu sais écrire', items: [
      [1, false, 'prendre le rang i', 'x[i]'], [2, true, 'plusieurs rangs', 'x[1:3]'], [3, false, 'retirer le rang i', 'x[-i]'],
      [4, false, 'comparer', '&lt; &lt;= &gt; &gt;= == !='], [5, true, 'filtrer', 'x[x &gt; 4]'], [6, true, 'rang de v dans x', 'match(v, x)'],
      [7, false, 'effectifs', 'table(x)'], [10, true, 'fréquences', 'prop.table(t)'], [12, false, 'noms des cases', 'names(t)']] }
  ], 'Les objets s\'afficheront ici.'),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le jeu de 52 cartes est construit. La session 1 le <b>mélange</b> pour obtenir le <b>sabot</b>, la réserve de cartes du croupier (tu verras le mélange au niveau 3). La scène montre ce sabot, avec le <b>rang</b> de chaque carte au-dessus.
        <p>Ta mission : <b>retrouver</b> des cartes par leur rang, <b>filtrer</b> celles qui t'intéressent, puis <b>compter</b> les valeurs pour calculer la probabilité de tirer un 10, P(X = 10) = 16 / 52, comme la session 1.</p>`,
      async scene(S, r) {
        S.dessine(T(GSAB.x, 50, 'sabot', gras(18, C1, `text-anchor="start" ${MONO}`)));
        for (let l = 0; l < 4; l++) {
          const e = S.dessine(rangee(SABOT.slice(l * 13, l * 13 + 13), { ...GSAB, y: GSAB.y + l * GSAB.dy, debut: l * 13 }));
          if (r.anim) await S.apparait(e, 350);
        }
      } },

    { titre: 'Prendre un élément : x[i]', source: 'S1 · étape 1',
      texte: 'Pour lire un élément, on donne son rang entre crochets.',
      lecon: H.def('Indexation :', '<code>x[i]</code> renvoie l\'élément de <b>rang i</b>. Les rangs commencent à <b>1</b>.')
        + APD.r(['x <- c(2, 5, 9)', 'x[2]'], ['[1] 5']),
      q: { p: 'Que renvoie x[3] ? (tu peux cliquer sur la case)', o: [
        ['[1] 9', true, 'Le rang 3 est la 3e case : elle contient 9.', 'c3'],
        ['[1] 5', false, '5 est au rang 2 : c\'est x[2]. x[3] lit la 3e case, qui contient 9.', 'c2'],
        ['[1] 2', false, '2 est au rang 1. En R, les rangs commencent à 1 : x[3] est la 3e case, 9.', 'c1']] },
      async scene(S, r) {
        S.dessine(rangee([2, 5, 9], { ...GX, nom: 'x', tailleNom: 26, k: i => 'c' + i, on: r.repondu ? [3] : [] }) + T(GX.x - 12, GX.y - 7, 'rang', `font-size="13" font-weight="700" fill="${GRIS}" text-anchor="end"`));
        if (r.repondu) await rcons(S, ['> x[3]', '[1] 9'], { x: 330, y: 240, w: 240, taille: 16 }, r.anim);
      } },

    { titre: 'Plusieurs rangs d\'un coup', source: 'S1 · étape 3',
      texte: 'On peut demander plusieurs rangs à la fois.',
      lecon: '<p>Entre les crochets, on peut mettre un <b>vecteur de rangs</b> : <code>x[c(1, 3)]</code> renvoie les éléments de rangs 1 et 3, <code>x[1:2]</code> les deux premiers.</p>'
        + APD.r(['x[1:2]'], ['[1] 2 5'])
        + '<p>La session 1 tire ainsi les premières cartes du sabot : <code>cartes &lt;- sabot[1:nb_cartes]</code>.</p>',
      q: { p: 'Écris l\'expression qui renvoie les 3 premières cartes du sabot.', saisie: {
        verifier: APD.codeR(['sabot[1:3]', 'sabot[c(1, 2, 3)]'], 'Le nom du vecteur, puis entre crochets les rangs de 1 à 3.'), aide: 'nom[rangs]', essai: 'sabot[1:3]',
        ex: 'R répond <code>[1] 10 10  8</code> : les trois premières cartes du sabot, celles que la session 1 distribue en début de manche.' } },
      async scene(S, r) {
        S.dessine(titre13() + rangee(SABOT.slice(0, 13), G13));
        if (!r.repondu) return;
        const g = geo(G13);
        for (let i = 1; i <= 3; i++) { S.dessine(halo(g(i))); if (r.anim) await S.pause(250); }
        await rcons(S, ['> sabot[1:3]', '[1] 10 10  8'], { x: 300, y: 230, w: 300, taille: 16 }, r.anim);
      } },

    { titre: 'Retirer un élément : x[-i]', source: 'S1 · étape 1',
      texte: 'Un signe moins devant le rang fait l\'inverse : il <b>retire</b>.',
      lecon: H.def('x[-i] :', 'renvoie le vecteur <b>sans</b> l\'élément de rang i. Le vecteur x lui-même ne change pas.')
        + APD.r(['x[-1]'], ['[1] 5 9'])
        + '<p>C\'est ainsi que la session 1 retire une carte du sabot : <code>sabot[-idx]</code>.</p>',
      q: { p: 'Que renvoie x[-2] ?', o: [
        ['[1] 2 9', true, 'La case de rang 2 (le 5) est retirée ; il reste 2 et 9.'],
        ['[1] 5', false, 'x[2] renverrait 5. Le signe moins fait l\'inverse : tout sauf le rang 2, soit 2 9.'],
        ['[1] 9', false, 'En R, x[-2] ne compte pas depuis la fin : il retire l\'élément de rang 2. Il reste 2 et 9.']] },
      async scene(S, r) {
        S.dessine(rangee([2, 5, 9], { ...GX, y: 80, nom: 'x', tailleNom: 26, barre: r.repondu ? [2] : [] }));
        if (!r.repondu) return;
        const g = S.dessine(`<g>${D.fleche(450, 165, 450, 238, { couleur: C1 })}${rangee([2, 9], { ...GX, x: 360, y: 260, nom: 'x[-2]', tailleNom: 20 })}${T(450, 375, 'les rangs sont renumérotés : 9 passe au rang 2', gras(14, GRIS))}</g>`);
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Comparer', source: 'S1 · étape 3',
      texte: 'Une comparaison pose une question à <b>chaque</b> élément.',
      lecon: '<p>Les opérateurs <code>&lt;</code>, <code>&lt;=</code>, <code>&gt;</code>, <code>&gt;=</code>, <code>==</code> (égal) et <code>!=</code> (différent) comparent <b>chaque élément</b> '
        + 'et renvoient un vecteur de valeurs <b>logiques</b> : <code>TRUE</code> (vrai) ou <code>FALSE</code> (faux).</p>'
        + APD.r(['x > 4'], ['[1] FALSE  TRUE  TRUE']) + '<p>Attention : <code>==</code> compare, <code>=</code> range.</p>',
      q: { p: 'Que renvoie x == 5 ?', o: [
        ['[1] FALSE  TRUE FALSE', true, 'Une réponse par élément : 2 n\'est pas 5, 5 l\'est, 9 ne l\'est pas.'],
        ['[1] 5', false, 'Une comparaison ne renvoie pas les valeurs, mais un TRUE ou un FALSE par élément. Pour garder les 5, il faudra x[x == 5] (étape suivante).'],
        ['[1] TRUE', false, 'R compare chaque élément : x en a 3, donc 3 réponses, FALSE TRUE FALSE.']] },
      async scene(S, r) {
        S.dessine(rangee([2, 5, 9], { ...GX, y: 70, nom: 'x', tailleNom: 26 }));
        const masque = r.repondu ? [false, true, false] : [false, true, true];
        const g = S.dessine(`<g>${[0, 1, 2].map(i => D.fleche(GX.x + 45 + i * 90, 148, GX.x + 45 + i * 90, 212, { couleur: PALE, ep: 2.5 })).join('')}`
          + rangee(masque, { ...GX, y: 225, ch: 60, rangs: false, nom: r.repondu ? 'x == 5' : 'x > 4', tailleNom: 19 }) + '</g>');
        if (r.repondu && r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Filtrer : x[condition]', source: 'S1 · étape 3',
      texte: 'Mettre une comparaison entre crochets <b>filtre</b> le vecteur.',
      lecon: H.def('x[condition] :', 'garde les éléments pour lesquels la condition vaut <code>TRUE</code>.')
        + APD.r(['x[x > 4]'], ['[1] 5 9']),
      q: { p: 'Écris l\'expression qui garde les éléments de x strictement inférieurs à 6.', saisie: {
        verifier: APD.codeR(['x[x < 6]', 'x[x <= 5]', 'x[6 > x]'], 'Le vecteur, puis entre crochets la condition sur x.'), aide: 'x[condition]', essai: 'x[x < 6]',
        ex: '<code>x &lt; 6</code> vaut TRUE TRUE FALSE : R garde 2 et 5, et répond <code>[1] 2 5</code>.' } },
      async scene(S, r) {
        const G = { ...GX, cw: 90, ch: 56, taille: 28 };
        const masque = r.repondu ? [true, true, false] : [false, true, true], garde = r.repondu ? [2, 5] : [5, 9];
        S.dessine(rangee([2, 5, 9], { ...G, y: 46, nom: 'x', tailleNom: 24 }));
        const m = S.dessine(rangee(masque, { ...G, y: 165, rangs: false, nom: r.repondu ? 'x < 6' : 'x > 4', tailleNom: 19 }));
        const fl = masque.map((b, i) => b ? D.fleche(G.x + 45 + i * 90, 228, 360 + 45 + garde.indexOf([2, 5, 9][i]) * 90, 284, { couleur: VERT, ep: 2.5 }) : '').join('');
        const res = S.dessine(`<g>${fl}${rangee(garde, { ...G, x: 360, y: 300, nom: r.repondu ? 'x[x < 6]' : 'x[x > 4]', tailleNom: 19 })}</g>`);
        if (r.repondu && r.anim) { m.style.opacity = 0; res.style.opacity = 0; await S.apparait(m, 400); await S.apparait(res, 400); }
      } },

    { titre: 'Trouver un rang : match', source: 'S1 · étape 3',
      texte: 'Où est le premier as du sabot ? <code>match</code> le dit.',
      lecon: H.def('match(v, x) :', 'le <b>rang</b> de la <b>première</b> apparition de la valeur v dans x.')
        + APD.r(['match(10, sabot)'], ['[1] 1'])
        + '<p>Avec un signe moins, on retire cette carte : la session 1 écrit <code>sabot_t1[-match(11, sabot_t1)]</code>, le sabot sans son premier as (51 cartes).</p>',
      q: { p: 'Lis les cartes du sabot dans la scène. Que renvoie match(11, sabot) ?', saisie: {
        verifier: APD.nombre(4, 0, 'Cherche le premier 11 en partant de la gauche, et lis son rang (le petit numéro au-dessus).'), aide: 'un rang', essai: '4',
        ex: 'Le premier 11 est la 4e carte : <code>[1] 4</code>. Il y a un autre 11 au rang 6, mais match ne donne que la première apparition.' } },
      async scene(S, r) {
        S.dessine(titre13() + rangee(SABOT.slice(0, 13), G13));
        if (!r.repondu) return;
        const g = geo(G13);
        for (let i = 1; i <= 4; i++) { S.dessine(halo(g(i), i === 4 ? VERT : ORANGE)); if (r.anim) await S.pause(260); }
        const p6 = g(6);
        S.dessine(T(g(4).x + 28, 215, 'premier 11 : rang 4', gras(15, VERT)) + T(p6.x + 28, 250, 'un autre 11 (ignoré)', gras(13, GRIS)) + `<path d="M${p6.x + 28} 183V232" stroke="${PALE}" stroke-width="2" stroke-dasharray="4 4"/>`);
        await rcons(S, ['> match(11, sabot)', '[1] 4'], { x: 300, y: 270, w: 300, taille: 16 }, r.anim);
      } },

    { titre: 'Compter : table', source: 'S1 · étape 2',
      texte: 'Pour une probabilité, il faut compter les cartes de chaque valeur.',
      lecon: H.def('table(x) :', 'compte combien de fois chaque valeur apparaît dans x : c\'est le tableau des <b>effectifs</b>. La ligne du haut donne les valeurs, rangées dans l\'ordre ; celle du bas, les effectifs.')
        + APD.r(['table(jeu)'], ['jeu', ' 2  3  4  5  6  7  8  9 10 11 ', ' 4  4  4  4  4  4  4  4 16  4 ']),
      q: { p: 'Que renvoie table(c(10, 10, 8)) ?', colonne: true, o: [
        ['Les valeurs 8 et 10, avec les effectifs 1 et 2', true, 'table range les valeurs dans l\'ordre, 8 puis 10, et compte : un 8, deux 10. R affiche <code>8 10</code> au-dessus de <code>1 2</code>.'],
        ['Les valeurs 10, 10, 8, avec l\'effectif 1 chacune', false, 'table regroupe les valeurs égales : les deux 10 forment une seule case, d\'effectif 2.'],
        ['Le nombre 3', false, '3 est la longueur, length(c(10, 10, 8)). table donne un effectif par valeur : 8 → 1, 10 → 2.']] },
      async scene(S, r) {
        S.dessine(tableauSVG() + T(450, 40, 'table(jeu)', gras(17, C1, MONO)));
        if (!r.repondu) return;
        const g = S.dessine(`<g><rect x="40" y="60" width="230" height="120" rx="14" fill="#fff" stroke="${C1}" stroke-width="2.5"/>${T(155, 88, 'table(c(10, 10, 8))', gras(14, C1, MONO))}`
          + grille([['1', '2']], { x: 50, y: 130, cw: 80, ch: 40, wNom: 30, cols: ['8', '10'], taille: 17 }) + '</g>');
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Le rang n\'est pas la valeur', source: 'S1 · étape 2',
      texte: 'Un tableau se lit lui aussi par rang, avec des crochets.',
      lecon: '<p>Les cases de <code>table(jeu)</code> ont un rang, comme celles d\'un vecteur : la case 1 est celle de la valeur 2, la case 2 celle de la valeur 3, etc. La session 1 écrit <code>table(jeu)[9]</code>.</p>'
        + '<p><b>Le piège</b> : le rang et la valeur ne sont pas la même chose. Compte les cases depuis la gauche.</p>',
      q: { p: 'Quelle valeur de carte est dans la case table(jeu)[9] ? (tu peux cliquer sur la case)', colonne: true, o: [
        ['La valeur 10, d\'effectif 16', true, 'Les cases sont 2, 3, 4, 5, 6, 7, 8, 9, 10, 11 : la 9e est celle de la valeur 10. R répond <code>10</code> au-dessus de <code>16</code>.', 't9'],
        ['La valeur 9', false, 'La valeur 9 est dans la 8e case, car la 1re case est celle de la valeur 2. Le rang n\'est pas la valeur.', 't8'],
        ['La valeur 11', false, 'La valeur 11 est la 10e et dernière case. La 9e est celle de la valeur 10.', 't10']] },
      async scene(S, r) {
        const g = S.dessine(tableauSVG({ rangs: true, k: true, on: r.repondu ? [9] : [] }) + T(450, 40, r.repondu ? 'table(jeu)[9]  →  la case de la valeur 10 : 16 cartes' : 'table(jeu) : les rangs des cases sont écrits en dessous', gras(16, C1)));
        if (r.repondu && r.anim) await S.apparait(g, 300);
      } },

    { titre: 'Une case garde son nom', source: 'S1 · étape 2',
      texte: 'La session 1 calcule ainsi la probabilité de tirer un 10.',
      lecon: '<p>Une probabilité s\'estime par le nombre de cas favorables sur le nombre de cas possibles. <code>sum(table(jeu))</code> additionne les effectifs : 52 cartes.</p>'
        + APD.r(['Px10 = table(jeu)[9] / sum(table(jeu))', 'Px10'], ['       10 ', '0.3076923 '])
        + '<p>Une case de tableau garde son <b>nom</b>, et R l\'affiche au-dessus du nombre.</p>',
      q: { p: 'Dans cette sortie, que signifie le « 10 » au-dessus de 0.3076923 ?', colonne: true, o: [
        ['C\'est le nom de la case : la valeur de carte 10', true, 'Px10 vient de la case nommée « 10 » de table(jeu) ; R garde ce nom et l\'écrit au-dessus. Le résultat est 16 / 52 = 0.3076923.'],
        ['C\'est le rang de la case', false, 'La case est au rang 9, pas 10. Le « 10 » est son nom : la valeur de carte.'],
        ['C\'est un pourcentage : 10 %', false, 'Ce n\'est pas un résultat, c\'est le nom de la case. La probabilité vaut 0.3076923, environ 30,8 %.']] },
      async scene(S, r) {
        const o = { x: 40, y: 14, w: 440, taille: 14 };
        S.dessine(tableauSVG({ on: [9] }));
        await rcons(S, ['> Px10 = table(jeu)[9] / sum(table(jeu))', '> Px10', '       10 ', '0.3076923 '], o, false);
        S.dessine(T(720, 70, '16 / 52 = 0,308', gras(20, ORANGE)));
        if (!r.repondu) return;
        const g = S.dessine(`<g>${surligne(o, 2, 7, 9)}${D.fleche(560, 80, colX(o, 9) + 8, ligneY(o, 2) - 6, { couleur: ORANGE })}${T(600, 105, 'le nom de la case', gras(15, ORANGE))}</g>`);
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Les fréquences : prop.table', source: 'S1 · étape 2',
      texte: 'Toutes les probabilités d\'un coup.',
      lecon: H.def('prop.table(t) :', 'divise chaque effectif du tableau t par le total : c\'est le tableau des <b>fréquences</b>, dont la somme vaut 1.')
        + APD.r(['prop.table(table(jeu))'], SORTIE_FREQ)
        + '<p>Le notebook écrit aussi <code>table(jeu) / sum(table(jeu))</code>, qui donne la même chose. Une fréquence dans le paquet est une probabilité de tirage.</p>',
      q: { p: 'Écris l\'appel qui donne directement le tableau des fréquences des cartes de jeu.', saisie: {
        verifier: APD.codeR(['prop.table(table(jeu))'], 'prop.table s\'applique à un tableau d\'effectifs : prop.table(table(…)).'), aide: 'fonction(fonction(jeu))', essai: 'prop.table(table(jeu))',
        ex: 'Chaque case vaut effectif / 52 : 4 / 52 = 0.07692308 et 16 / 52 = 0.30769231. <code>sum(prop.table(table(jeu)))</code> vaut 1.' } },
      async scene(S, r) {
        const g = S.dessine(`<g>${tableauSVG({ freq: r.repondu ? 1 : 0 })}</g>`);
        S.dessine(T(450, 40, r.repondu ? 'prop.table(table(jeu)) : la somme des fréquences vaut 1' : 'table(jeu) : les effectifs', gras(16, C1)));
        if (r.repondu && r.anim) await S.tween(1100, k => { g.innerHTML = tableauSVG({ freq: k }); });
      } },

    { titre: 'Additionner des cases', source: 'S1 · étape 2',
      texte: 'Un exercice de la session 1 : la probabilité de tirer une carte de valeur inférieure à 10.',
      lecon: '<p>On prend les cases voulues par leurs <b>rangs</b>, puis on additionne avec <code>sum</code>.</p>'
        + APD.r(['sum(prop.table(table(jeu))[1:8])'], ['[1] 0.6153846']),
      q: { p: 'Que calcule cette ligne ?', colonne: true, o: [
        ['La probabilité de tirer une carte de valeur inférieure à 10', true, 'Les cases de rangs 1 à 8 sont les valeurs 2 à 9 : 8 × 4 = 32 cartes, et 32 / 52 = 0,6153846.'],
        ['La probabilité de tirer une carte de valeur 1 à 8', false, 'Piège du rang : les cases 1 à 8 sont les valeurs 2 à 9 (la case 1 est celle de la valeur 2). Et aucune carte ne vaut 1.'],
        ['La probabilité de tirer un 8', false, '[1:8] prend 8 cases, pas la seule case de la valeur 8 ; et sum les additionne.']] },
      async scene(S, r) {
        const g = S.dessine(tableauSVG({ freq: 1, rangs: true, on: r.repondu ? [1, 2, 3, 4, 5, 6, 7, 8] : [] }) + T(450, 40, r.repondu ? 'cases [1] à [8] = valeurs 2 à 9 : somme 0,6153846' : 'prop.table(table(jeu))', gras(16, C1)));
        if (r.repondu && r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Les noms des cases', source: 'S1 · étape 3',
      texte: 'Pour choisir des cases par leur <b>valeur</b> plutôt que par leur rang, il faut leurs noms.',
      lecon: '<p><code>names(t)</code> renvoie les noms des cases sous forme de <b>textes</b> (entre guillemets). <code>as.numeric</code> les change en nombres ; <code>unname</code> enlève les noms.</p>'
        + APD.r(['names(table(jeu))', 'unname(Px10)'], [' [1] "2"  "3"  "4"  "5"  "6"  "7"  "8"  "9"  "10" "11"', '[1] 0.3076923'])
        + '<p>La fonction <code>probaX</code> de la session 1 filtre ainsi par valeur : <code>sum(distrib[as.numeric(names(distrib)) &lt; val])</code>.</p>',
      q: { p: 'Que renvoie names(table(c(10, 10, 8))) ?', o: [
        ['[1] "8"  "10"', true, 'Les noms sont les valeurs, rangées dans l\'ordre, et ce sont des textes : d\'où les guillemets.'],
        ['[1] 8 10', false, 'names renvoie des textes, écrits entre guillemets : "8" "10". Pour en faire des nombres, il faut as.numeric.'],
        ['[1] 1 2', false, '1 et 2 sont les effectifs, pas les noms. Les noms sont les valeurs "8" et "10".']] },
      async scene(S, r) {
        const G = { x: 190, cw: 64, ch: 40, rangs: false, taille: 16 };
        const ligne = (y, lab) => T(G.x, y - 12, lab, gras(14, C1, `text-anchor="start" ${MONO}`));
        S.dessine(ligne(70, 'names(p)   (p <- prop.table(table(jeu)))') + rangee(VAL10.map(v => `"${v}"`), { ...G, y: 70 })
          + ligne(160, 'as.numeric(names(p))') + rangee(VAL10, { ...G, y: 160 }));
        if (!r.repondu) return;
        const g = S.dessine(`<g>${ligne(250, 'as.numeric(names(p)) < 10')}${rangee(VAL10.map(v => v < 10), { ...G, y: 250, tailleBool: 14 })}`
          + T(450, 340, 'sum(p[as.numeric(names(p)) < 10])  →  [1] 0.6153846', gras(16, VERT, MONO)) + T(450, 370, 'le même résultat que [1:8], mais choisi par la valeur', gras(14, GRIS)) + '</g>');
        if (r.anim) await S.apparait(g, 450);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais retrouver, filtrer et compter des cartes, et tu as calculé P(X = 10) comme la session 1.'
        + H.cle('<code>x[i]</code> prend le rang i (les rangs commencent à 1), <code>x[-i]</code> le retire, <code>x[condition]</code> filtre ; une comparaison (<code>&lt;</code>, <code>==</code>, <code>!=</code>…) renvoie un TRUE ou un FALSE par élément ; '
          + '<code>match(v, x)</code> donne le rang de la première apparition de v ; <code>table</code> compte les effectifs, <code>prop.table</code> les change en fréquences (somme 1). '
          + 'Une case a un rang <b>et</b> un nom : <code>table(jeu)[9]</code> est la case de la valeur 10, et <code>names</code> rend les noms sous forme de textes.'),
      scene(S) { S.dessine(tableauSVG({ freq: 1, on: [9] }) + T(450, 40, 'P(X = 10) = prop.table(table(jeu))[9] = 0,3076923', gras(17, C1))); } }
  ]
});

/* =====================================================================
   Niveau 3 · Le hasard et les fonctions — sample, set.seed, la suite des tirages, function et valeur par défaut,
   appel avec arguments, écrire le corps d'actuSabot, if / else, NA / is.na / opérateurs logiques, for, break,
   lire une fonction du notebook (tirerCarte : return(carte) au lieu de cartes, <<-).
   S1 étapes 1 et 3, S5a parties 4 et 6, Entraînement (creer_sabot). Sorties vérifiées : set.seed(30) puis
   a <- sample(jeu) ; b <- sample(jeu) donnent a[1:3] = 10 10 8 et b[1:3] = 9 6 2.
   ===================================================================== */
const G52S = { x: 112, y: 80, cw: 52, ch: 38, parLigne: 13, dy: 68 };
/* rang dans le sabot de chaque carte du jeu rangé (pour animer le mélange de la session 1) */
const VERS_SABOT = (() => {
  const pris = new Set(), t = [];
  SABOT.forEach((v, j) => { const i = JEU52.findIndex((w, k) => w === v && !pris.has(k)); pris.add(i); t[i] = j; });
  return t;
})();
async function melange(S, etat, anim) {
  const g = geo(G52S);
  S.dessine(`<g>${JEU52.map((_, i) => { const p = g(i + 1); return T(p.x + p.w / 2, p.y - 7, i + 1, `font-size="10" font-weight="700" fill="${GRIS}"`); }).join('')}</g>`);
  const els = JEU52.map(v => S.dessine(`<g><rect x="2" y="0" width="${G52S.cw - 4}" height="${G52S.ch}" rx="8" fill="#fff" stroke="${PALE}" stroke-width="2.5"/>${T(G52S.cw / 2, G52S.ch / 2 + 6, v, gras(16, ENCRE, MONO))}</g>`));
  const pose = k => els.forEach((e, i) => { const a = g(i + 1), b = g(VERS_SABOT[i] + 1); e.setAttribute('transform', `translate(${a.x + (b.x - a.x) * k} ${a.y + (b.y - a.y) * k})`); });
  if (!anim) return pose(etat);
  pose(0); await S.pause(450); await S.tween(1700, pose);
}
const etiquette13 = (t, c = GRIS) => T(G52S.x, 50, t, gras(16, c, `text-anchor="start" ${MONO}`));
function machineSabot(S, nb, dejaVu) {
  let h = machine(330, 110, 240, 150, 'creationSabot', 'rep(jeu, nb_jeux)')
    + etiq(170, 150, 'jeu : 52 cartes') + D.fleche(262, 150, 326, 160, { couleur: C1 })
    + etiq(170, 230, nb === 6 ? 'nb_jeux = 6' : nb ? `nb_jeux = ${nb}` : 'nb_jeux = ?', { pointille: nb === 6 }) + D.fleche(250, 230, 326, 215, { couleur: C1 })
    + (nb === 6 ? T(170, 268, 'valeur par défaut', gras(13, GRIS)) : '') + D.fleche(574, 185, 630, 185, { couleur: C1 });
  if (!dejaVu) h += T(720, 195, '?', gras(40, PALE));
  return S.dessine(`<g>${h}</g>`);
}
async function paquets(S, n, anim) {
  for (let i = 0; i < n; i++) { const e = S.dessine(paquet(668 + (i % 3) * 62, 150 + Math.floor(i / 3) * 70)); if (anim) await S.apparait(e, 200); }
  S.dessine(T(730, 330, `${n} × 52 = ${n * 52} cartes`, gras(19, C1)));
}
/* un organigramme de if / else */
function organigramme(S, faux) {
  const vert = faux ? VERT : PALE;
  return S.dessine(`<g>${T(450, 36, 'p_valeur = 0.2     alpha = 0.05', gras(15, GRIS, MONO))}`
    + `<path d="M290 110L450 58L610 110L450 162Z" fill="#fff" stroke="${C1}" stroke-width="3"/>${T(450, 116, 'p_valeur < alpha ?', gras(17, ENCRE, MONO))}`
    + `<path d="M290 110H170V222" fill="none" stroke="${PALE}" stroke-width="3"/>${T(230, 100, 'TRUE', gras(14, VERT))}`
    + `<path d="M610 110H730V222" fill="none" stroke="${vert}" stroke-width="${faux ? 5 : 3}"/>${T(670, 100, 'FALSE', gras(14, ROUGE))}`
    + `<rect x="50" y="224" width="240" height="56" rx="14" fill="#fff" stroke="${PALE}" stroke-width="2.5"/>${T(170, 258, '"Rejet de H0"', gras(16, ENCRE, MONO))}`
    + `<rect x="590" y="224" width="280" height="56" rx="14" fill="${faux ? '#e3f6ec' : '#fff'}" stroke="${vert}" stroke-width="${faux ? 3.5 : 2.5}"/>${T(730, 258, '"H0 n\'est pas rejetée"', gras(16, ENCRE, MONO))}</g>`);
}

JEU.niveau('m1-n3', {
  panneauTitre: 'Le dossier',
  description: 'Le jeu de 52 cartes mélangé en sabot, des fonctions dessinées comme des machines, un organigramme de if / else et des boucles sur le sabot',
  astuce: 'Lis « Le cours » avant de répondre. Le dossier, à droite, garde les objets et les fonctions créés. Flèches ← → pour avancer ou reculer.',
  panneau: dossier([
    { type: 'data', titre: 'L\'environnement', sous: 'les objets rangés', items: [
      [0, false, 'jeu', '52 valeurs (niveau 1)'], [2, false, 'sabot', 'sample(jeu), set.seed(30)'], [4, false, 'creationSabot', 'function(jeu, nb_jeux = 6)'],
      [6, true, 'actuSabot', 'function(sabot, idx = 1)'], [9, false, 'cartes_vues', 'c(10, 10, 8)'], [9, true, 'new_sabot', '49 cartes']] },
    { type: 'paquet', titre: 'La boîte à outils', sous: 'ce que tu sais écrire', items: [
      [1, false, 'mélanger', 'sample(x)'], [2, false, 'hasard reproductible', 'set.seed(30)'], [4, false, 'créer une fonction', 'function(a, b = 6) { … }'],
      [4, false, 'renvoyer', 'return(v)'], [7, false, 'condition', 'if (test) { … } else { … }'], [8, false, 'valeur manquante', 'NA, is.na(x)'],
      [8, false, 'non, et, ou', '! &amp;&amp; ||'], [9, false, 'boucle', 'for (k in v) { … }'], [10, false, 'sortir de la boucle', 'break']] }
  ], 'Les objets s\'afficheront ici.'),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Au blackjack, le croupier ne distribue pas un jeu rangé : il le <b>mélange</b>. La scène montre les 52 cartes du jeu qui deviennent le sabot de la session 1.
        <p>Ta mission : mélanger le jeu <b>de façon reproductible</b>, puis lire et écrire les petites <b>fonctions</b> du notebook (créer un sabot, retirer une carte), décider avec un <code>if</code> et parcourir les cartes vues avec une boucle <code>for</code>.</p>`,
      async scene(S, r) { S.dessine(etiquette13('jeu  →  sabot', C1)); await melange(S, 1, r.anim); } },

    { titre: 'Mélanger : sample', source: 'S1 · étape 1',
      texte: 'R sait mélanger un vecteur.',
      lecon: H.def('sample(x) :', 'renvoie les éléments de x dans un <b>ordre aléatoire</b>, chacun une fois : c\'est un mélange.')
        + APD.r(['sabot <- sample(jeu)'])
        + '<p>Le sabot contient donc les mêmes cartes que le jeu : <code>table(sabot)</code> donne les mêmes effectifs que <code>table(jeu)</code>.</p>',
      q: { p: 'Que contient sabot après sabot &lt;- sample(jeu) ?', colonne: true, o: [
        ['Les 52 mêmes cartes, dans un autre ordre', true, 'sample(x) mélange : chaque carte de jeu est là une fois, seul l\'ordre change.'],
        ['Une seule carte tirée au hasard', false, 'Sans autre argument, sample(jeu) renvoie tout le vecteur, mélangé : 52 cartes.'],
        ['52 cartes tirées au hasard, avec des répétitions possibles', false, 'sample(x) ne remet pas les cartes : chaque élément de jeu apparaît une fois et une seule. C\'est un mélange.']] },
      async scene(S, r) { S.dessine(etiquette13(r.repondu ? 'sabot <- sample(jeu)' : 'jeu', r.repondu ? C1 : GRIS)); await melange(S, r.repondu ? 1 : 0, r.repondu && r.anim); } },

    { titre: 'Un hasard reproductible : set.seed', source: 'S1 · étape 1',
      texte: 'Mais alors, chaque exécution donne-t-elle un autre sabot ?',
      lecon: H.def('set.seed(k) :', 'fixe le <b>point de départ</b> du générateur de hasard de R. Après le même <code>set.seed</code>, les mêmes appels donnent <b>les mêmes tirages</b>.')
        + APD.r(['# Pour la reproductibilité', 'set.seed(30)', 'sabot <- sample(jeu)', 'sabot[1:3]'], ['[1] 10 10  8'])
        + '<p>Sans <code>set.seed</code>, les nombres du cours ne pourraient pas être retrouvés : tous les notebooks commencent par un <code>set.seed</code>.</p>',
      q: { p: 'Demain, tu relances set.seed(30) puis sabot &lt;- sample(jeu). Que vaut sabot[1:3] ?', colonne: true, o: [
        ['[1] 10 10  8, comme aujourd\'hui', true, 'Même point de départ, mêmes appels : même mélange. C\'est pour cela que le sabot de la session 1 se retrouve à l\'identique.'],
        ['Trois autres cartes, au hasard', false, 'Ce serait vrai sans set.seed. Avec set.seed(30) juste avant, le mélange est reproduit à l\'identique : 10 10 8.'],
        ['[1] 30 30 30', false, '30 n\'est pas une carte : c\'est le point de départ du générateur. Le sabot obtenu commence par 10 10 8.']] },
      async scene(S, r) {
        const l = ['> set.seed(30)', '> sabot <- sample(jeu)', '> sabot[1:3]'];
        await rcons(S, [...l, '[1] 10 10  8'], { x: 40, y: 70, w: 390, taille: 16, titre: 'Aujourd\'hui' }, false);
        await rcons(S, [...l, r.repondu ? '[1] 10 10  8' : '?'], { x: 470, y: 70, w: 390, taille: 16, titre: 'Demain' }, false);
        if (!r.repondu) return;
        const g = S.dessine(`<g>${T(450, 290, '= le même sabot', gras(22, VERT))}<path d="M410 320l22 22 40-46" fill="none" stroke="${VERT}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`);
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Le piège : une suite de tirages', source: 'S1 · étape 1',
      texte: 'Le piège de <code>set.seed</code>.',
      lecon: '<p><code>set.seed</code> fixe la <b>suite</b> des tirages, pas un tirage. Deux <code>sample</code> à la suite, après un seul <code>set.seed</code>, donnent deux mélanges <b>différents</b> ; '
        + 'mais toute la suite se retrouve à l\'identique si l\'on recommence depuis le <code>set.seed</code>.</p>'
        + '<p>C\'est pourquoi une cellule de notebook exécutée deux fois peut afficher autre chose que la sortie enregistrée : le générateur avait avancé.</p>',
      q: { p: 'set.seed(30), puis a &lt;- sample(jeu), puis b &lt;- sample(jeu). Les mélanges a et b sont-ils les mêmes ?', colonne: true, o: [
        ['Non : b est le tirage suivant de la suite', true, 'Le générateur a avancé pendant le 1er sample. En R : a[1:3] vaut 10 10 8, b[1:3] vaut 9 6 2.'],
        ['Oui : set.seed(30) fixe tous les mélanges', false, 'set.seed fixe le point de départ de la suite, pas chaque tirage. Le 2e sample prend la suite : b[1:3] vaut 9 6 2, pas 10 10 8.'],
        ['On ne peut pas savoir', false, 'Tout est reproductible depuis le set.seed : a commence par 10 10 8 et b par 9 6 2, à chaque exécution.']] },
      async scene(S, r) {
        const o = { x: 60, y: 40, w: 420, taille: 16 };
        await rcons(S, ['> set.seed(30)', '> a <- sample(jeu)', '> b <- sample(jeu)', '> a[1:3]', '[1] 10 10  8', '> b[1:3]', r.repondu ? '[1] 9 6 2' : '?'], o, false);
        S.dessine(`<g>${T(690, 100, 'la suite des tirages', gras(16, GRIS))}<path d="M560 140H840" stroke="${C1}" stroke-width="4"/>`
          + `<circle cx="580" cy="140" r="9" fill="${C1}"/>${T(580, 175, 'set.seed(30)', gras(13, C1, MONO))}<rect x="610" y="122" width="100" height="36" rx="8" fill="#e6f4f1" stroke="${C1}" stroke-width="2"/>${T(660, 146, 'a', gras(17, ENCRE, MONO))}`
          + `<rect x="720" y="122" width="100" height="36" rx="8" fill="${r.repondu ? '#fff4c2' : '#fff'}" stroke="${r.repondu ? ORANGE : PALE}" stroke-width="2"/>${T(770, 146, 'b', gras(17, ENCRE, MONO))}</g>`);
        if (!r.repondu) return;
        const g = S.dessine(`<g>${T(700, 230, 'a et b : deux mélanges différents', gras(16, ORANGE))}${T(700, 260, 'mais toujours les mêmes depuis set.seed(30)', gras(14, GRIS))}</g>`);
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Écrire une fonction', source: 'S1 · étape 1',
      texte: 'Un calcul qui revient souvent se range dans une <b>fonction</b>.',
      lecon: H.def('Fonction :', '<code>nom &lt;- function(arguments) { corps }</code> crée une fonction ; dans le corps, <code>return(v)</code> renvoie la valeur v. Un argument écrit <code>nom = valeur</code> a une <b>valeur par défaut</b>, utilisée si on ne le donne pas.')
        + APD.r(['# Pour le Black Jack, on joue souvent avec plusieurs jeux (ex: 6 jeux)', 'creationSabot <- function(jeu, nb_jeux = 6) {', '  return(rep(jeu, nb_jeux))', '}'])
        + '<p>On l\'appelle ensuite comme les fonctions de R : <code>creationSabot(jeu)</code>.</p>',
      q: { p: 'Que renvoie length(creationSabot(jeu)) ?', saisie: {
        verifier: APD.nombre(312, 0, 'nb_jeux n\'est pas donné : il prend sa valeur par défaut. Combien de fois 52 cartes ?'), aide: 'un nombre', essai: '312',
        ex: 'nb_jeux vaut 6 par défaut : rep(jeu, 6) contient 6 × 52 = <code>312</code> cartes, un sabot de casino.' } },
      async scene(S, r) { machineSabot(S, 6, r.repondu); if (r.repondu) await paquets(S, 6, r.anim); } },

    { titre: 'Donner les arguments', source: 'S1 · étape 1',
      texte: 'Pour changer le nombre de jeux, on donne le 2e argument.',
      lecon: '<p>Les arguments se donnent <b>dans l\'ordre</b> (<code>creationSabot(jeu, 1)</code>) ou <b>par leur nom</b> (<code>creationSabot(jeu, nb_jeux = 1)</code>). Un argument donné remplace la valeur par défaut.</p>'
        + APD.r(['sabot <- sample(creationSabot(jeu, 1))', 'length(sabot)'], ['[1] 52'])
        + '<p>C\'est la ligne de la session 1 : un sabot d\'<b>un seul</b> jeu, mélangé.</p>',
      q: { p: 'Écris l\'appel de creationSabot qui fabrique un sabot de 4 jeux.', saisie: {
        verifier: APD.codeR(['creationSabot(jeu, 4)', 'creationSabot(jeu, nb_jeux = 4)', 'creationSabot(jeu = jeu, nb_jeux = 4)'], 'Le nom de la fonction, puis entre parenthèses jeu et le nombre de jeux.'),
        aide: 'fonction(argument1, argument2)', essai: 'creationSabot(jeu, 4)',
        ex: '<code>creationSabot(jeu, 4)</code> contient 4 × 52 = 208 cartes. Le script d\'Entraînement a sa propre fonction, <code>creer_sabot(nb_jeux = 4)</code>, qui fait 4 jeux par défaut.' } },
      async scene(S, r) { machineSabot(S, r.repondu ? 4 : 0, r.repondu); if (r.repondu) await paquets(S, 4, r.anim); } },

    { titre: 'Le corps d\'une fonction', source: 'S1 · étape 1',
      texte: 'La session 1 écrit une fonction pour retirer une carte du sabot. À toi d\'écrire ce qu\'elle renvoie.',
      lecon: '<p>Dans le corps, les arguments s\'utilisent comme des objets ordinaires. On veut le sabot <b>sans</b> la carte de rang <code>idx</code> (par défaut la 1re) : c\'est l\'indexation négative du niveau 2.</p>'
        + APD.r(['# Fonction qui retire une carte au sabot (par défaut la première carte du paquet)', 'actuSabot <- function(sabot, idx = 1){', '    return(______)', '}']),
      q: { p: 'Complète le trou : qu\'est-ce qu\'actuSabot doit renvoyer ?', saisie: {
        verifier: APD.codeR(['sabot[-idx]'], 'Le sabot, avec entre crochets le rang idx précédé d\'un signe moins.'), aide: 'une expression', essai: 'sabot[-idx]',
        ex: '<code>return(sabot[-idx])</code> : le sabot sans sa carte de rang idx. <code>actuSabot(c(7, 8, 9))</code> renvoie <code>[1] 8 9</code>, car idx vaut 1 par défaut ; <code>length(actuSabot(sabot))</code> vaut 51.' } },
      async scene(S, r) {
        await rcons(S, ['> actuSabot <- function(sabot, idx = 1){', `+     return(${r.repondu ? 'sabot[-idx]' : '______'})`, '+ }'], { x: 140, y: 30, w: 620, taille: 17 }, false);
        if (!r.repondu) return;
        const G = { cw: 70, ch: 52, taille: 24 };
        S.dessine(T(450, 205, 'actuSabot(c(7, 8, 9))   (idx vaut 1 par défaut)', gras(15, GRIS, MONO)));
        const a = S.dessine(rangee([7, 8, 9], { ...G, x: 150, y: 250, barre: [1] }));
        const b = S.dessine(`<g>${D.fleche(380, 276, 470, 276, { couleur: C1 })}${rangee([8, 9], { ...G, x: 500, y: 250 })}${T(570, 345, '[1] 8 9', gras(17, C1, MONO))}</g>`);
        if (r.anim) { b.style.opacity = 0; await S.apparait(a, 300); await S.apparait(b, 400); }
      } },

    { titre: 'Une condition : if / else', source: 'S5a · partie 6',
      texte: 'Une décision se programme avec une <b>condition</b>.',
      lecon: H.def('if (test) { … } else { … } :', 'si le test vaut <code>TRUE</code>, R exécute le premier bloc ; sinon, le bloc après <code>else</code>. La valeur renvoyée est celle du bloc exécuté.')
        + APD.r(['# Décision explicite au seuil alpha = 5 %', 'alpha <- 0.05', 'if (p_valeur < alpha) {', '  "Rejet de H0"', '} else {', '  "H0 n\'est pas rejetée"', '}'])
        + '<p>C\'est la décision d\'un test (S5a écrit <code>res$p.value</code> là où on a mis <code>p_valeur</code>) ; son sens viendra au monde 3. Ici, seule la condition compte. Un texte s\'écrit entre guillemets.</p>',
      q: { p: 'Avec p_valeur &lt;- 0.2, que renvoie ce code ?', colonne: true, o: [
        ['[1] "H0 n\'est pas rejetée"', true, '0.2 &lt; 0.05 est faux (FALSE) : R saute le premier bloc et exécute celui du else.'],
        ['[1] "Rejet de H0"', false, 'Ce bloc ne s\'exécute que si p_valeur &lt; alpha est vrai. Or 0.2 n\'est pas plus petit que 0.05.'],
        ['Les deux textes', false, 'if / else n\'exécute qu\'un seul des deux blocs : ici celui du else, car 0.2 &lt; 0.05 est faux.']] },
      async scene(S, r) {
        organigramme(S, r.repondu);
        if (!r.repondu) return;
        const tok = S.dessine(`<circle r="11" fill="${VERT}" stroke="#fff" stroke-width="3"/>`);
        const chemin = [[610, 110], [730, 110], [730, 222]];
        const place = (x, y) => tok.setAttribute('transform', `translate(${x} ${y})`);
        if (r.anim) for (let s = 0; s + 1 < chemin.length; s++) {
          const [a, b] = [chemin[s], chemin[s + 1]];
          await S.tween(500, k => place(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k));
        } else place(730, 222);
        S.dessine(T(730, 320, '[1] "H0 n\'est pas rejetée"', gras(16, VERT, MONO)));
      } },

    { titre: 'NA, is.na et la logique', source: 'S1 · étape 3',
      texte: 'Avant de retirer une carte, la session 1 vérifie qu\'elle est bien dans le sabot.',
      lecon: '<p><code>NA</code> veut dire « pas de valeur » : <code>match</code> le renvoie quand la valeur cherchée est absente. <code>is.na(x)</code> vaut <code>TRUE</code> si x est <code>NA</code>.</p>'
        + APD.r(['match(1, sabot)'], ['[1] NA'])
        + H.table(['Écriture', 'Sens'], [['<code>!</code>', 'non : <code>!TRUE</code> vaut FALSE'], ['<code>&amp;&amp;</code>', 'et'], ['<code>||</code>', 'ou'], ['<code>%in%</code>', 'appartient à'],
          ['<code>all(v)</code>, <code>any(v)</code>', 'tout est vrai dans v, au moins un est vrai']]),
      q: { p: 'Aucune carte ne vaut 1. Que vaut !is.na(match(1, sabot)) ?', o: [
        ['FALSE', true, 'match(1, sabot) vaut NA, is.na(NA) vaut TRUE, et ! le change en FALSE. Dans la session 1, la condition if (!is.na(idx)) est alors fausse : on ne retire rien.'],
        ['TRUE', false, 'is.na(NA) vaut TRUE, mais le ! devant l\'inverse : FALSE.'],
        ['NA', false, 'is.na renvoie toujours TRUE ou FALSE, jamais NA. Ici TRUE, puis ! donne FALSE.']] },
      async scene(S, r) {
        S.dessine(T(86, 62, 'sabot : aucune des 52 cartes ne vaut 1', gras(15, GRIS, 'text-anchor="start"')) + rangee(SABOT.slice(0, 13), { ...G13, y: 92, ch: 40, taille: 17 }));
        const lignes = [['match(1, sabot)', 'NA', true], ['is.na(NA)', 'TRUE', r.repondu], ['!is.na(NA)', 'FALSE', r.repondu]];
        for (let i = 0; i < 3; i++) {
          const [a, b, vu] = lignes[i], y = 205 + i * 64;
          S.dessine(etiq(260, y, a, { w: 230 }) + D.fleche(380, y - 3, 470, y - 3, { couleur: PALE }));
          const e = S.dessine(etiq(560, y, vu ? b : '?', { w: 130, couleur: vu ? (b === 'FALSE' ? ROUGE : C1) : PALE, couleurTexte: vu ? ENCRE : PALE }));
          if (r.repondu && r.anim && i > 0) await S.apparait(e, 400);
        }
      } },

    { titre: 'Répéter : for', source: 'S1 · étape 3',
      texte: 'La session 1 retire du sabot <b>chaque</b> carte déjà vue. Pour répéter, on écrit une boucle.',
      lecon: H.def('for (k in v) { … } :', 'répète le bloc une fois <b>pour chaque élément</b> de v ; à chaque tour, k vaut l\'élément suivant.')
        + APD.r(['cartes_vues <- c(10, 10, 8)', 'new_sabot <- sabot', 'for (c in cartes_vues) {', '  idx <- match(c, new_sabot)', '  if (!is.na(idx)) {', '    new_sabot <- actuSabot(new_sabot, idx)', '  }', '}'])
        + '<p>Le notebook appelle la variable de boucle <code>c</code>, comme la fonction <code>c()</code> : R s\'y retrouve, mais un autre nom serait plus clair.</p>',
      q: { p: 'Combien de cartes contient new_sabot après la boucle ? (sabot en a 52)', saisie: {
        verifier: APD.nombre(49, 0, 'La boucle fait un tour par carte vue, et chaque tour retire une carte.'), aide: 'un nombre', essai: '49',
        ex: 'Trois tours, trois cartes retirées : <code>length(new_sabot)</code> vaut 49. À chaque tour, idx vaut 1, car la carte vue est chaque fois la 1re du sabot restant.' } },
      async scene(S, r) {
        const GC = { x: 380, y: 60, cw: 62, ch: 46, taille: 20, rangs: false };
        const GS = { x: 120, y: 200, cw: 56, ch: 46, taille: 19, tailleRang: 12 };
        S.dessine(rangee([10, 10, 8], { ...GC, nom: 'cartes_vues', tailleNom: 16 }) + T(GS.x, 168, 'new_sabot : les 12 premières cartes', gras(14, GRIS, 'text-anchor="start"')) + rangee(SABOT.slice(0, 12), GS));
        if (!r.repondu) { S.dessine(T(450, 320, 'for (c in cartes_vues) : un tour par carte vue', gras(16, C1, MONO))); return; }
        const gc = geo(GC), gs = geo(GS);
        for (let j = 0; j < 3; j++) {
          const h1 = S.dessine(halo(gc(j + 1)));
          const lab = S.dessine(T(450, 310, `tour ${j + 1} : c = ${[10, 10, 8][j]}, idx = match(c, new_sabot) = 1`, gras(16, ORANGE, MONO)));
          if (r.anim) await S.pause(500);
          S.dessine(croix(gs(j + 1)));
          if (r.anim) { await S.pause(500); h1.setAttribute('opacity', 0); lab.setAttribute('opacity', 0); }
          else { h1.setAttribute('opacity', 0); lab.setAttribute('opacity', 0); }
        }
        S.dessine(T(450, 310, '3 tours, 3 cartes retirées', gras(16, ORANGE)) + T(450, 350, 'length(new_sabot)  →  [1] 49', gras(18, C1, MONO)));
      } },

    { titre: 'Arrêter une boucle : break', source: 'S5a · partie 4',
      texte: 'On peut aussi arrêter une boucle avant la fin.',
      lecon: H.def('break :', 'sort de la boucle tout de suite. S5a s\'en sert pour s\'arrêter au premier seuil qui convient : <code>if (a &lt;= alpha) { kcrit &lt;- k ; break }</code>.')
        + APD.r(['for (i in 1:52) {', '  if (sabot[i] == 11) {', '    break', '  }', '}', 'i']),
      q: { p: 'Que vaut i après la boucle ? (regarde les cartes du sabot dans la scène)', saisie: {
        verifier: APD.nombre(4, 0, 'La boucle s\'arrête au premier i pour lequel sabot[i] vaut 11.'), aide: 'un nombre', essai: '4',
        ex: 'sabot[4] est le premier 11 : break arrête la boucle et i vaut <code>[1] 4</code>. C\'est le même résultat que match(11, sabot), vu au niveau 2.' } },
      async scene(S, r) {
        S.dessine(titre13() + rangee(SABOT.slice(0, 13), G13));
        if (!r.repondu) return;
        const g = geo(G13);
        const fin = r.anim ? 1 : 4;
        for (let i = fin; i <= 4; i++) {
          const p = g(i), oui = i === 4;
          if (!r.anim) for (let j = 1; j < 4; j++) { const q = g(j); S.dessine(T(q.x + q.w / 2, 210, 'FALSE', gras(12, ROUGE, MONO))); }
          S.dessine(`<path d="M${p.x + p.w / 2} 110l-9 -14h18z" fill="${ORANGE}"/>` + T(p.x + p.w / 2, p.y + p.h + 32, oui ? 'TRUE' : 'FALSE', gras(12, oui ? VERT : ROUGE, MONO)));
          if (r.anim) await S.pause(450);
        }
        const p = g(4);
        S.dessine(halo(p, VERT) + APD.tampon(p.x + 120, 270, 'break', ORANGE) + T(450, 360, 'sabot[4] == 11 : la boucle s\'arrête, i vaut 4', gras(16, C1)));
      } },

    { titre: 'Lire une fonction du notebook', source: 'S1 · étape 1',
      texte: 'Lire une fonction, c\'est aussi y trouver une erreur. Voici celle de la session 1 qui tire des cartes.',
      lecon: APD.r(['tirerCarte <- function(sabot, nb_cartes = 1, actualiser_sabot=FALSE) {', '    cartes <- sabot[1:nb_cartes]', '    if(actualiser_sabot){', '        sabot <<- actuSabot(sabot, match(cartes, sabot))', '    }', '    return(carte)', '}'])
        + '<p>Un objet créé dans une fonction (ici <code>cartes</code>) n\'existe qu\'à l\'intérieur. Le signe <code>&lt;&lt;-</code> modifie au contraire un objet <b>en dehors</b> de la fonction : à éviter, car la fonction change alors le sabot sans le dire.</p>',
      q: { p: 'Dans une session R neuve (aucun objet nommé carte), que donne tirerCarte(sabot, 3) ?', colonne: true, o: [
        ['Une erreur : objet \'carte\' introuvable', true, 'La fonction range les cartes sous le nom cartes, puis renvoie carte, sans s. R répond : Error in tirerCarte(sabot, 3) : objet \'carte\' introuvable. Il faudrait return(cartes). La sortie 10 10 8 du notebook ne vient donc pas de ce code relu tel quel.'],
        ['[1] 10 10  8', false, 'C\'est ce que la fonction devrait renvoyer, et ce qu\'affiche le notebook. Mais elle renvoie carte, un objet qui n\'existe pas : R s\'arrête sur une erreur.'],
        ['Le sabot sans ses 3 premières cartes', false, 'actualiser_sabot vaut FALSE par défaut : le if ne s\'exécute pas. Et return(carte) provoque une erreur, car carte n\'existe pas.']] },
      async scene(S, r) {
        const o = { x: 30, y: 30, w: 840, taille: 14 };
        const l = ['> tirerCarte <- function(sabot, nb_cartes = 1, actualiser_sabot=FALSE) {', '+     cartes <- sabot[1:nb_cartes]', '+     if(actualiser_sabot){',
          '+         sabot <<- actuSabot(sabot, match(cartes, sabot))', '+     }', '+     return(carte)', '+ }', '> tirerCarte(sabot, 3)'];
        await rcons(S, r.repondu ? [...l, 'Error in tirerCarte(sabot, 3) : objet \'carte\' introuvable'] : [...l, '?'], o, false);
        if (!r.repondu) return;
        const g = S.dessine(`<g>${surligne(o, 1, 6, 12, '#34d399')}${surligne(o, 5, 13, 18, '#f87171')}${surligne(o, 8, 0, 57, '#f87171')}`
          + T(560, 102, 'cartes : avec un s', gras(15, '#34d399', 'text-anchor="start"')) + T(400, 186, 'carte : sans s !', gras(15, '#fca5a5', 'text-anchor="start"')) + '</g>');
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais mélanger un sabot de façon reproductible, écrire et lire des fonctions, des conditions et des boucles.'
        + H.cle('<code>sample(x)</code> mélange ; <code>set.seed(k)</code> rend la <b>suite</b> des tirages reproductible ; <code>nom &lt;- function(arguments) { … return(v) }</code> crée une fonction, un argument <code>nom = valeur</code> a une valeur par défaut ; '
          + '<code>if (test) { … } else { … }</code> n\'exécute qu\'un bloc ; <code>NA</code> = pas de valeur, testé par <code>is.na</code> ; <code>!</code>, <code>&amp;&amp;</code>, <code>||</code> combinent des tests ; '
          + '<code>for (k in v)</code> répète pour chaque élément de v, <code>break</code> sort de la boucle.'),
      scene(S) {
        rcons(S, ['> set.seed(30)', '> sabot <- sample(creationSabot(jeu, 1))', '> sabot[1:3]', '[1] 10 10  8', '> length(actuSabot(sabot))', '[1] 51'], { x: 40, y: 60, w: 470, taille: 15 }, false);
        S.dessine(machine(580, 110, 260, 130, 'actuSabot', 'sabot[-idx]'));
      } }
  ]
});

/* =====================================================================
   Niveau 4 · Ranger les données — la liste et $, la matrice (matrix, byrow, m[i, j], m[i, ], m[, j], nrow, ncol),
   rownames / colnames / diag, le data.frame et d$col, readRDS / str, facteur et summary, head, filtrer des lignes,
   sapply, apply, combn. S1 étape 3, S8 association (tab_souris, exo1), S8 tests multiples parties 3 et 13,
   Chapitre 3 étapes 1 et 2 (diabete, aretes, paires). Sorties vérifiées avec Rscript (R 4.6.1).
   ===================================================================== */
const NV = ['C', 'D', 'H', 'Hy', 'I', 'S'];
const TAB = [[19, 13], [21, 2]];
/* les 10 premières lignes de diabete (head(diabete, 10)) */
const DIAB10 = ['OONNOO', 'OONNNO', 'OONNNO', 'NNNNNN', 'OONONO', 'OONNNO', 'NNNNON', 'OONNOO', 'NNNNNN', 'NNNNNN']
  .map(l => [...l].map(c => (c === 'O' ? 'OUI' : 'NON')));
const DIAB_OUI = [4889, 5025, 547, 1861, 846, 4694];
const GTS = { x: 230, y: 150, cw: 140, ch: 66, wNom: 150, lignes: ['Contrôle', 'Traitement'], cols: ['Présente', 'Absente'], titreC: 'Tumeur', titreL: 'Groupe', indices: true, taille: 28 };
/* une liste vue comme une armoire à tiroirs nommés */
function armoire(x, y, w, nom, tiroirs, xc = 140) {
  let h = `<rect x="${x}" y="${y}" width="${w}" height="${44 + tiroirs.length * 70}" rx="14" fill="#f1f5f9" stroke="${C1}" stroke-width="3"/>`
    + `<path d="M${x} ${y + 34}V${y + 14}a14 14 0 0 1 14 -14H${x + w - 14}a14 14 0 0 1 14 14V${y + 34}Z" fill="${C1}"/>` + T(x + w / 2, y + 23, nom, gras(15, '#fff', MONO));
  tiroirs.forEach((t, i) => {
    const yy = y + 46 + i * 70, dx = t.ouvert ? 30 : 0;
    h += `<g transform="translate(${dx} 0)"><rect x="${x + 12}" y="${yy}" width="${w - 24}" height="58" rx="10" fill="${t.ouvert ? '#fff4c2' : '#fff'}" stroke="${t.ouvert ? ORANGE : PALE}" stroke-width="2.5"/>`
      + `<rect x="${x + 24}" y="${yy + 24}" width="24" height="10" rx="5" fill="${PALE}"/>`
      + T(x + 58, yy + 35, t.nom, gras(16, C1, `text-anchor="start" ${MONO}`))
      + T(x + xc, yy + 35, t.contenu, gras(14, ENCRE, `text-anchor="start" ${MONO}`)) + '</g>';
  });
  return `<g>${h}</g>`;
}
/* bandeau d'en-tête d'un data.frame dessiné avec grille() */
const entete = (o, n) => `<rect x="${o.x + o.wNom}" y="${o.y - 34}" width="${n * o.cw}" height="30" rx="7" fill="#e6f4f1" stroke="${C1}" stroke-width="1.5"/>`;
async function troisObjets(S, anim) {
  const a = S.dessine(`<g>${T(155, 70, 'une liste', gras(17, C1))}${armoire(30, 110, 250, 'res', [{ nom: '$sabot', contenu: '49 cartes' }, { nom: '$proba', contenu: '10 probas' }], 128)}</g>`);
  const gm = { x: 296, y: 160, cw: 80, ch: 50, wNom: 112, lignes: ['Contrôle', 'Traitement'], cols: ['Présente', 'Absente'], taille: 20, tailleCol: 13 };
  const m = S.dessine(`<g>${T(432, 70, 'une matrice', gras(17, C1))}${T(432, 96, 'tab_souris', gras(14, GRIS, MONO))}${grille(TAB, gm)}</g>`);
  const gd = { x: 590, y: 160, cw: 46, ch: 32, wNom: 30, lignes: ['1', '2', '3', '4', '5'], cols: NV, taille: 13, tailleCol: 14 };
  const d = S.dessine(`<g>${T(746, 70, 'un data.frame', gras(17, C1))}${T(746, 96, 'diabete', gras(14, GRIS, MONO))}${entete(gd, 6)}${grille(DIAB10.slice(0, 5), gd)}</g>`);
  if (!anim) return;
  for (const e of [a, m, d]) e.style.opacity = 0;
  for (const e of [a, m, d]) await S.apparait(e, 450);
}

JEU.niveau('m1-n4', {
  panneauTitre: 'Le dossier',
  description: 'Une liste dessinée comme une armoire à tiroirs, des matrices en grilles numérotées, le jeu de données diabète en tableau, et des fonctions appliquées à chaque élément',
  astuce: 'Lis « Le cours » avant de répondre. Dans m[i, j], la ligne vient toujours d\'abord. Flèches ← → pour avancer ou reculer.',
  panneau: dossier([
    { type: 'data', titre: 'L\'environnement', sous: 'les objets rangés', items: [
      [1, false, 'res', 'liste : $sabot, $proba'], [2, false, 'tab_souris', 'matrice 2 × 2'], [3, true, 'exo1', 'matrice 3 × 2'], [5, false, 'aretes', 'matrice 6 × 6'],
      [6, false, 'd', 'data.frame : 6 lignes, 2 colonnes'], [7, false, 'diabete', 'data.frame : 10000 lignes, 6 colonnes'], [10, false, 'diabeteDoui', 'les 5025 patients D = OUI'],
      [13, true, 'paires', 'matrice 2 × 15']] },
    { type: 'paquet', titre: 'La boîte à outils', sous: 'ce que tu sais écrire', items: [
      [1, false, 'liste', 'list(a = …, b = …) ; res$a'], [2, false, 'matrice', 'matrix(v, nrow = 2, byrow = TRUE)'], [2, false, 'une case', 'm[i, j]'],
      [4, false, 'une ligne, une colonne', 'm[i, ] ; m[, j]'], [4, false, 'dimensions', 'nrow(m), ncol(m)'], [5, false, 'noms, diagonale', 'rownames, colnames, diag'],
      [6, false, 'tableau de données', 'data.frame(…) ; d$colonne'], [7, false, 'lire, décrire', 'readRDS(…), str(d)'], [8, false, 'compter les modalités', 'summary(d)'],
      [9, false, 'les premières lignes', 'head(d)'], [10, false, 'filtrer des lignes', 'd[condition, ]'], [11, false, 'pour chaque élément', 'sapply(v, f)'],
      [12, false, 'pour chaque ligne ou colonne', 'apply(m, 1 ou 2, f)'], [13, false, 'combinaisons', 'combn(v, k)']] }
  ], 'Les objets s\'afficheront ici.'),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Jusqu'ici, chaque objet était un vecteur. Les données du cours sont rangées autrement : une <b>liste</b> (ce que renvoient distributionCondi et toutes les fonctions de test), une <b>matrice</b> (un tableau de contingence, la matrice d'adjacence d'un réseau bayésien), un <b>data.frame</b> (le jeu de données diabète).
        <p>Ta mission : construire ces objets, y prendre une case, une ligne ou une colonne, puis appliquer une fonction à chaque élément d'un coup.</p>`,
      async scene(S, r) { await troisObjets(S, r.anim); } },

    { titre: 'La liste et le $', source: 'S1 · étape 3',
      texte: 'Une fonction ne renvoie qu\'un objet. Pour en renvoyer deux, la session 1 les range dans une <b>liste</b>.',
      lecon: H.def('list(nom1 = v1, nom2 = v2) :', 'range plusieurs objets, même de natures différentes, dans un seul, chacun sous un nom. <code>res$nom</code> en sort l\'élément nommé ; <code>names(res)</code> donne les noms.')
        + APD.r(['distributionCondi <- function(sabot, cartes_vues){', '    new_sabot <- sabot', '    for (c in cartes_vues) {', '        idx <- match(c, new_sabot)', '        if (!is.na(idx)) {', '            new_sabot <- actuSabot(new_sabot, idx)', '        }', '    }',
          '    return(list("sabot" = new_sabot,', '                "proba" = prop.table(table(new_sabot))))', '}', 'res <- distributionCondi(sabot, cartes_vues)', 'names(res)', 'sum(res$proba[1:2])'], ['[1] "sabot" "proba"', '[1] 0.1632653'])
        + '<p><code>res$proba[1:2]</code> : les probabilités de tirer un 2 ou un 3 sachant les 3 cartes vues. Les fonctions de test renvoient elles aussi une liste (niveau 5).</p>',
      q: { p: 'Écris le code qui sort de res le sabot privé des 3 cartes vues.', saisie: {
        verifier: APD.codeR(['res$sabot'], 'Le nom de la liste, le signe $, puis le nom de l\'élément voulu.'), aide: 'liste$élément', essai: 'res$sabot',
        ex: '<code>res$sabot</code> est le vecteur new_sabot : 11 10 11 9 4 … ; <code>length(res$sabot)</code> vaut 49.' } },
      async scene(S, r) {
        S.dessine(armoire(60, 60, 600, 'res <- distributionCondi(sabot, cartes_vues)', [{ nom: '$sabot', contenu: 'new_sabot : 49 cartes', ouvert: r.repondu }, { nom: '$proba', contenu: 'prop.table(table(new_sabot))' }], 150));
        if (!r.repondu) return;
        const g = S.dessine(`<g>${T(110, 270, 'res$sabot', gras(15, C1, `text-anchor="start" ${MONO}`))}${rangee(SABOT.slice(3, 13), { x: 110, y: 300, cw: 50, ch: 40, taille: 17, tailleRang: 11 })}`
          + T(690, 326, '… 49 cartes', gras(16, GRIS)) + T(730, 370, 'length(res$sabot) → [1] 49', gras(14, C1, MONO)) + '</g>');
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'La matrice', source: 'S8 association · introduction',
      texte: 'Un tableau à double entrée se range dans une <b>matrice</b> (matrix). L\'exemple du cours : des souris traitées ou non, avec ou sans tumeur.',
      lecon: H.def('matrix(v, nrow = 2, byrow = TRUE) :', 'range les valeurs de v dans un tableau de 2 lignes, <b>ligne par ligne</b> (byrow = TRUE). <code>dimnames</code> nomme les lignes et les colonnes.')
        + APD.r(['tab_souris <- matrix(c(19, 13,', '                       21,  2),', '                     nrow = 2, byrow = TRUE,', '                     dimnames = list(', '                       Groupe = c("Contrôle", "Traitement"),', '                       Tumeur = c("Présente", "Absente")', '                     ))', 'tab_souris'],
          ['            Tumeur', 'Groupe       Présente Absente', '  Contrôle         19      13', '  Traitement       21       2'])
        + H.def('m[i, j] :', 'la case de la ligne i et de la colonne j : <b>la ligne d\'abord</b>, puis la colonne.'),
      q: { p: 'Clique sur la case tab_souris[1, 2].', o: [
        ['13', true, 'Ligne 1 (Contrôle), colonne 2 (Absente) : 13 souris du groupe contrôle sans tumeur. R affiche [1] 13.', 'm1-2'],
        ['21', false, 'C\'est tab_souris[2, 1] : ligne 2, colonne 1. Dans m[i, j], la ligne vient d\'abord.', 'm2-1'],
        ['19', false, 'C\'est tab_souris[1, 1]. Le 2 de [1, 2] désigne la 2e colonne, Absente.', 'm1-1'],
        ['2', false, 'C\'est tab_souris[2, 2]. Le 1 de [1, 2] désigne la 1re ligne, Contrôle.', 'm2-2']] },
      scene(S, r) {
        S.dessine(grille(TAB, { ...GTS, k: (i, j) => `m${i}-${j}`, on: r.repondu ? ['1-2'] : [] }));
        if (r.repondu) S.dessine(T(450, 340, 'tab_souris[1, 2]  →  [1] 13', gras(20, C1, MONO)));
      } },

    { titre: 'Sans byrow : colonne par colonne', source: 'S8 association · exercices',
      texte: 'Attention au sens du remplissage : c\'est un piège classique.',
      lecon: '<p>Sans <code>byrow = TRUE</code>, <code>matrix</code> remplit la matrice <b>colonne par colonne</b> : les nrow premières valeurs forment la colonne 1, les suivantes la colonne 2.</p>'
        + APD.r(['exo1 <- matrix(c(470,350,380,27,50,73),nrow=3)', 'rownames(exo1) <- c("Court","Moyen","Long")', 'colnames(exo1) <- c("Faible","Importante")'])
        + '<p><code>rownames</code> et <code>colnames</code> nomment les lignes et les colonnes après coup.</p>',
      q: { p: 'Que vaut exo1[1, 2] ?', o: [
        ['27', true, 'nrow = 3 : 470, 350, 380 remplissent la colonne 1, puis 27, 50, 73 la colonne 2. La 1re ligne de la colonne 2 vaut 27.'],
        ['350', false, 'Ce serait vrai avec byrow = TRUE (ligne 1 : 470 350). Sans byrow, R remplit par colonnes : 350 est en exo1[2, 1].'],
        ['380', false, '380 est la 3e valeur : elle termine la colonne 1, en exo1[3, 1]. La colonne 2 commence par 27.']] },
      async scene(S, r) {
        const v = [470, 350, 380, 27, 50, 73];
        const gv = { x: 230, y: 70, cw: 74, ch: 44, taille: 18 };
        const go = { x: 280, y: 200, cw: 130, ch: 50, wNom: 110, lignes: ['Court', 'Moyen', 'Long'], cols: ['Faible', 'Importante'], taille: 22, indices: true };
        S.dessine(T(gv.x - 12, gv.y + 29, 'c(…)', gras(16, ENCRE, `text-anchor="end" ${MONO}`)) + rangee(v, gv));
        const plein = r.repondu && !r.anim;
        S.dessine(grille(plein ? [[470, 27], [350, 50], [380, 73]] : [['', ''], ['', ''], ['', '']], { ...go, on: plein ? ['1-2'] : [] }));
        if (!r.repondu) return S.dessine(T(450, 385, 'matrix(c(…), nrow = 3) : où va chaque valeur ?', gras(16, GRIS)));
        if (r.anim) {
          const pv = geo(gv);
          for (let k = 0; k < 6; k++) {
            const a = pv(k + 1), [bx, by] = caseG(go, (k % 3) + 1, Math.floor(k / 3) + 1), ax = a.x + a.w / 2, ay = a.y + a.h / 2;
            const t = S.dessine(`<g>${T(0, 8, v[k], `font-size="22" font-weight="700" fill="${ENCRE}" ${MONO}`)}</g>`);
            await S.tween(380, u => t.setAttribute('transform', `translate(${ax + (bx - ax) * u} ${ay + (by - ay) * u})`));
          }
          S.dessine(grille([[470, 27], [350, 50], [380, 73]], { ...go, on: ['1-2'] }));
        }
        S.dessine(T(450, 385, 'remplissage par colonnes : exo1[1, 2]  →  [1] 27', gras(16, C1, MONO)));
      } },

    { titre: 'Une ligne, une colonne', source: 'S8 association · introduction',
      texte: 'On peut aussi prendre une ligne ou une colonne entière.',
      lecon: H.def('m[i, ] et m[, j] :', 'un indice laissé vide veut dire « tout ». <code>m[i, ]</code> est la ligne i, <code>m[, j]</code> la colonne j. On peut aussi donner le nom : <code>m[, "Présente"]</code>.')
        + APD.r(['tab_souris[1, ]'], ['Présente  Absente ', '      19       13 '])
        + APD.r(['nrow(tab_souris)', 'sum(tab_souris)'], ['[1] 2', '[1] 55'])
        + '<p><code>nrow</code> et <code>ncol</code> comptent les lignes et les colonnes. Les notebooks utilisent aussi <code>t(m)</code>, qui échange lignes et colonnes, et <code>rbind</code> / <code>cbind</code>, qui collent des lignes ou des colonnes.</p>',
      q: { p: 'Écris le code qui renvoie la colonne « Présente » de tab_souris.', saisie: {
        verifier: APD.codeR(['tab_souris[, 1]', 'tab_souris[, "Présente"]', 'tab_souris[1:2, 1]', 'tab_souris[c(1, 2), 1]'], 'Les crochets avec une virgule : rien avant la virgule (toutes les lignes), le numéro de la colonne après.'),
        aide: 'matrice[ , ]', essai: 'tab_souris[, 1]',
        ex: '<code>tab_souris[, 1]</code> renvoie <code>Contrôle 19 Traitement 21</code> : 40 souris avec une tumeur. Les noms des lignes restent attachés aux cases.' } },
      async scene(S, r) {
        const o = { ...GTS, x: 50, wNom: 150, cw: 120 };
        S.dessine(grille(TAB, r.repondu ? { ...o, colOn: 1 } : { ...o, ligneOn: 1 }));
        const l = r.repondu ? ['> tab_souris[, 1]', '  Contrôle Traitement ', '        19         21 '] : ['> tab_souris[1, ]', 'Présente  Absente ', '      19       13 '];
        await rcons(S, l, { x: 500, y: 130, w: 370, taille: 16 }, r.repondu && r.anim);
        S.dessine(T(685, 290, r.repondu ? 'm[, j] : la colonne j' : 'm[i, ] : la ligne i', gras(17, ORANGE, MONO)));
      } },

    { titre: 'Noms et diagonale', source: 'Chapitre 3 · étape 2',
      texte: 'Le réseau bayésien du Chapitre 3 part d\'une matrice d\'adjacence (adjacency matrix) : 1 si une arête relie deux variables, 0 sinon.',
      lecon: APD.r(['noms_variables <- c("C", "D", "H", "Hy", "I", "S")', 'nb_variables <- length(noms_variables)', 'aretes <- matrix(data=1, nrow=nb_variables, ncol=nb_variables)', 'colnames(aretes) <- noms_variables', 'rownames(aretes) <- noms_variables',
        '# Diagonale de la matrice à 0 car les variables ne s\'influencent pas elles-mêmes', 'diag(aretes) <- 0'])
        + '<p><code>matrix(data=1, …)</code> met 1 dans toutes les cases. <code>diag(m) &lt;- 0</code> met à 0 la <b>diagonale</b>, les cases m[i, i]. Le notebook lit les noms dans les données, avec <code>names(diabete)</code> et <code>ncol(diabete)</code> : le jeu diabète arrive plus loin.</p>',
      q: { p: 'Que vaut sum(aretes) ?', saisie: {
        verifier: APD.nombre(30, 0, 'Compte les 1 : 6 × 6 cases, moins celles de la diagonale.'), aide: 'un nombre', essai: '30',
        ex: '36 cases, dont les 6 de la diagonale mises à 0 : <code>sum(aretes)</code> vaut 30.' } },
      async scene(S, r) {
        const o = { x: 170, y: 80, cw: 62, ch: 42, wNom: 60, lignes: NV, cols: NV, taille: 18 };
        const fini = r.repondu && !r.anim;
        S.dessine(grille(NV.map((_, i) => NV.map((_, j) => (fini && i === j ? 0 : 1))), { ...o, rouge: fini ? NV.map((_, i) => `${i + 1}-${i + 1}`) : [] }));
        if (!r.repondu) return S.dessine(T(740, 200, 'diag(aretes) <- 0', gras(16, C1, MONO)) + T(740, 232, 'que devient la grille ?', gras(15, GRIS)));
        if (r.anim) for (let i = 1; i <= 6; i++) {
          const [cx, cy] = caseG(o, i, i);
          S.dessine(`<g><rect x="${cx - o.cw / 2 + 2}" y="${cy - o.ch / 2 + 2}" width="${o.cw - 4}" height="${o.ch - 4}" rx="7" fill="#fdebea" stroke="${ROUGE}" stroke-width="2"/>${T(cx, cy + 6.5, '0', `font-size="18" font-weight="700" fill="${ROUGE}" ${MONO}`)}</g>`);
          await S.pause(250);
        }
        S.dessine(T(770, 190, '36 cases − 6 zéros', gras(16, GRIS)) + T(770, 230, 'sum(aretes) → [1] 30', gras(16, C1, MONO)));
      } },

    { titre: 'Le data.frame', source: 'S8 tests multiples · partie 3',
      texte: 'Un jeu de données se range dans un <b>data.frame</b> (tableau de données).',
      lecon: H.def('data.frame(nom1 = v1, nom2 = v2) :', 'un tableau dont chaque colonne est un vecteur nommé, toutes de même longueur ; une ligne = un individu. <code>d$nom</code> sort une colonne, qui est un vecteur.')
        + APD.r(['alpha <- 0.05', 'm <- c(2,5,10,20,50,100)', 'd <- data.frame(m=m, seuil_Bonferroni=alpha/m)', 'd'],
          ['    m seuil_Bonferroni', '1   2           0.0250', '2   5           0.0100', '3  10           0.0050', '4  20           0.0025', '5  50           0.0010', '6 100           0.0005'])
        + '<p>Le notebook affiche ce tableau sans le ranger ; on l\'a appelé <code>d</code>. <code>alpha/m</code> divise 0,05 par chaque valeur de m : c\'est le seuil de Bonferroni du monde 7.</p>',
      q: { p: 'Que renvoie d$seuil_Bonferroni[3] ?', saisie: {
        verifier: APD.nombre(0.005, 1e-9, 'd$seuil_Bonferroni est un vecteur ; [3] prend sa 3e case.'), aide: 'un nombre', essai: '0.005',
        ex: '<code>d$seuil_Bonferroni</code> est la colonne des seuils ; sa 3e case vaut <code>[1] 0.005</code>, soit 0,05 / 10. On l\'obtient aussi par <code>d[3, 2]</code>, comme dans une matrice.' } },
      scene(S, r) {
        const o = { x: 250, y: 110, cw: 180, ch: 36, wNom: 60, lignes: ['1', '2', '3', '4', '5', '6'], cols: ['m', 'seuil_Bonferroni'], taille: 18 };
        const cases = [[2, '0.0250'], [5, '0.0100'], [10, '0.0050'], [20, '0.0025'], [50, '0.0010'], [100, '0.0005']];
        S.dessine(entete(o, 2) + grille(cases, r.repondu ? { ...o, colOn: 2, on: ['3-2'] } : o));
        S.dessine(T(450, 360, r.repondu ? 'd$seuil_Bonferroni[3]  →  [1] 0.005' : 'd$seuil_Bonferroni : la colonne, un vecteur', gras(17, r.repondu ? C1 : GRIS, MONO)));
      } },

    { titre: 'Lire un fichier : readRDS et str', source: 'Chapitre 3 · étape 1',
      texte: 'Les données du Chapitre 3 sont dans un fichier. On les charge, puis on regarde comment elles sont faites.',
      lecon: '<p><code>readRDS("fichier.rds")</code> lit un objet R enregistré dans un fichier. <code>str(d)</code> (structure) décrit un objet : sa nature, ses dimensions, puis chaque colonne.</p>'
        + APD.r(["diabete <- readRDS('./Diabete_dataset.rds')", 'str(diabete)'], ["'data.frame':   10000 obs. of  6 variables:", ' $ C : Factor w/ 2 levels "OUI","NON": 1 1 1 2 1 1 2 1 2 2 ...', ' $ D : Factor w/ 2 levels "OUI","NON": 1 1 1 2 1 1 2 1 2 2 ...',
          ' $ H : Factor w/ 2 levels "OUI","NON": 2 2 2 2 2 2 2 2 2 2 ...', ' $ Hy: Factor w/ 2 levels "OUI","NON": 2 2 2 2 1 2 2 2 2 2 ...', ' $ I : Factor w/ 2 levels "OUI","NON": 1 2 2 2 2 2 1 1 2 2 ...', ' $ S : Factor w/ 2 levels "OUI","NON": 1 1 1 2 1 1 2 1 2 2 ...'])
        + '<p><code>obs.</code> : les lignes (observations) ; <code>variables</code> : les colonnes. <code>Factor w/ 2 levels "OUI","NON"</code> : la colonne est un <b>facteur</b> (factor), une variable qualitative à 2 modalités (levels). R code OUI par 1 et NON par 2, d\'où les <code>1 1 1 2 …</code>.</p>',
      q: { p: 'Combien de patients (de lignes) contient diabete ?', saisie: {
        verifier: APD.nombre(10000, 0, 'Lis la 1re ligne de la sortie de str : le nombre d\'obs.'), aide: 'un nombre', essai: '10000',
        ex: '<code>10000 obs. of  6 variables</code> : 10 000 patients décrits par 6 variables qualitatives, C, D, H, Hy, I et S. <code>nrow(diabete)</code> le donnerait aussi.' } },
      async scene(S, r) {
        const o = { x: 30, y: 30, w: 840, taille: 14 };
        await rcons(S, ["> diabete <- readRDS('./Diabete_dataset.rds')", '> str(diabete)', "'data.frame':   10000 obs. of  6 variables:", ' $ C : Factor w/ 2 levels "OUI","NON": 1 1 1 2 1 1 2 1 2 2 ...', ' $ D : Factor w/ 2 levels "OUI","NON": 1 1 1 2 1 1 2 1 2 2 ...',
          ' $ H : Factor w/ 2 levels "OUI","NON": 2 2 2 2 2 2 2 2 2 2 ...', ' $ Hy: Factor w/ 2 levels "OUI","NON": 2 2 2 2 1 2 2 2 2 2 ...', ' $ I : Factor w/ 2 levels "OUI","NON": 1 2 2 2 2 2 1 1 2 2 ...', ' $ S : Factor w/ 2 levels "OUI","NON": 1 1 1 2 1 1 2 1 2 2 ...'], o, false);
        if (!r.repondu) return;
        const g = S.dessine(`<g>${surligne(o, 2, 16, 21)}${surligne(o, 2, 31, 42, '#34d399')}${surligne(o, 3, 7, 13, '#7dd3fc')}`
          + T(250, 320, '10000 obs. : 10 000 lignes', gras(16, ORANGE)) + T(500, 320, '6 variables : 6 colonnes', gras(16, VERT)) + T(740, 320, 'Factor : qualitative', gras(16, BLEU)) + '</g>');
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Compter les modalités : summary', source: 'Chapitre 3 · étape 1',
      texte: 'Combien de patients ont chaque modalité ?',
      lecon: H.def('summary(d) :', 'résume chaque colonne du data.frame. Pour un facteur, il compte chaque modalité, comme <code>table</code>.')
        + APD.r(['summary(diabete)'], ['   C          D          H          Hy         I          S       ', ' OUI:4889   OUI:5025   OUI: 547   OUI:1861   OUI: 846   OUI:4694  ', ' NON:5111   NON:4975   NON:9453   NON:8139   NON:9154   NON:5306  ']),
      q: { p: 'Combien de patients ont S = OUI ?', saisie: {
        verifier: APD.nombre(4694, 0, 'Dans la sortie de summary, lis la colonne S, ligne OUI.'), aide: 'un nombre', essai: '4694',
        ex: 'Colonne S : <code>OUI:4694</code> et <code>NON:5306</code>, qui font bien 10 000. <code>table(diabete$S)</code> donnerait les mêmes effectifs.' } },
      async scene(S, r) {
        const y0 = 70, h = 240, base = y0 + h;
        let s = `<rect x="610" y="20" width="16" height="16" rx="3" fill="${C1}"/>${T(632, 33, 'OUI', gras(13, ENCRE, 'text-anchor="start"'))}<rect x="690" y="20" width="16" height="16" rx="3" fill="#dfe5ee"/>${T(712, 33, 'NON', gras(13, ENCRE, 'text-anchor="start"'))}`;
        NV.forEach((v, i) => {
          const x = 120 + i * 120, ho = DIAB_OUI[i] / 10000 * h, cache = v === 'S' && !r.repondu, vu = v === 'S' && r.repondu;
          s += `<rect x="${x}" y="${y0}" width="74" height="${h - ho}" fill="#dfe5ee" stroke="${vu ? ORANGE : 'none'}" stroke-width="3"/>`
            + `<rect x="${x}" y="${base - ho}" width="74" height="${ho}" fill="${cache ? PALE : C1}" stroke="${vu ? ORANGE : 'none'}" stroke-width="3"/>`
            + T(x + 37, base + 26, v, gras(17, ENCRE, MONO)) + T(x + 37, base - ho - 8, cache ? '?' : DIAB_OUI[i], gras(14, vu ? ORANGE : ENCRE));
        });
        S.dessine(`<g>${s}</g>`);
        if (r.repondu) S.dessine(T(450, 378, 'colonne S : OUI:4694, NON:5306', gras(16, C1, MONO)));
      } },

    { titre: 'Les premières lignes : head', source: 'Chapitre 3 · étape 1',
      texte: 'Pour voir les données elles-mêmes, on affiche le début du tableau.',
      lecon: H.def('head(d) :', 'affiche les 6 premières lignes. Les numéros à gauche sont les noms des lignes.')
        + APD.r(['head(diabete)'], ['    C   D   H  Hy   I   S', '1 OUI OUI NON NON OUI OUI', '2 OUI OUI NON NON NON OUI', '3 OUI OUI NON NON NON OUI', '4 NON NON NON NON NON NON', '5 OUI OUI NON OUI NON OUI', '6 OUI OUI NON NON NON OUI'])
        + '<p>Une case se lit comme dans une matrice, <code>diabete[5, 4]</code>, ou comme la case d\'une colonne, <code>diabete$Hy[5]</code>. Le notebook, affiché par Jupyter, aligne les colonnes un peu autrement ; le contenu est le même.</p>',
      q: { p: 'Clique sur la case diabete$Hy[5].', o: [
        ['OUI', true, 'Colonne Hy, ligne 5 : OUI. R affiche [1] OUI puis Levels: OUI NON, car la colonne est un facteur.', 'h5-4'],
        ['NON (ligne 4)', false, 'C\'est diabete$Hy[4] : ligne 4. Le [5] désigne la 5e case de la colonne Hy.', 'h4-4'],
        ['NON (colonne I)', false, 'C\'est diabete$I[5] : la colonne I est à droite de Hy. diabete$Hy prend la colonne Hy.', 'h5-5'],
        ['OUI (colonne S)', false, 'C\'est diabete$S[5]. Le nom après le $ choisit la colonne : ici Hy.', 'h5-6']] },
      scene(S, r) {
        const o = { x: 190, y: 90, cw: 80, ch: 40, wNom: 50, lignes: ['1', '2', '3', '4', '5', '6'], cols: NV, taille: 17, k: (i, j) => `h${i}-${j}` };
        S.dessine(entete(o, 6) + grille(DIAB10.slice(0, 6), r.repondu ? { ...o, colOn: 4, on: ['5-4'] } : o));
        if (r.repondu) S.dessine(T(450, 370, 'diabete$Hy[5]  →  [1] OUI   (Levels: OUI NON)', gras(16, C1, MONO)));
      } },

    { titre: 'Filtrer des lignes', source: 'Chapitre 3 · étape 2',
      texte: 'Le Chapitre 3 étudie séparément les patients D = OUI et D = NON. Il faut donc <b>garder certaines lignes</b>.',
      lecon: '<p>Comme pour un vecteur (niveau 2), une condition entre crochets garde ce qui vaut TRUE. Dans un data.frame, la condition se met <b>avant la virgule</b> (elle choisit les lignes), et rien après (toutes les colonnes).</p>'
        + APD.r(['# Echantillonnage du jeu de données.', 'diabeteDoui <- diabete[diabete$D == "OUI",]', 'head(diabeteDoui)'], ['    C   D   H  Hy   I   S', '1 OUI OUI NON NON OUI OUI', '2 OUI OUI NON NON NON OUI', '3 OUI OUI NON NON NON OUI', '5 OUI OUI NON OUI NON OUI', '6 OUI OUI NON NON NON OUI', '8 OUI OUI NON NON OUI OUI'])
        + '<p>Les lignes 4 et 7 ont disparu : D y vaut NON. Les lignes gardent leur numéro d\'origine. <code>nrow(diabeteDoui)</code> vaut 5025.</p>',
      q: { p: 'Écris le code qui garde les patients qui ont S = OUI, avec toutes les colonnes.', saisie: {
        verifier: APD.codeR(['diabete[diabete$S == "OUI", ]', 'diabete["OUI" == diabete$S, ]'], 'Le data.frame, puis entre crochets : la condition sur la colonne S, une virgule, et rien après.'),
        aide: 'd[condition, ]', essai: 'diabete[diabete$S == "OUI", ]',
        ex: '<code>diabete[diabete$S == "OUI", ]</code> garde 4694 lignes, le nombre donné par summary. Sans la virgule, R chercherait des colonnes.' } },
      async scene(S, r) {
        const o = { x: 180, y: 70, cw: 72, ch: 27, wNom: 50, lignes: DIAB10.map((_, i) => String(i + 1)), cols: NV, taille: 15, tailleCol: 15 };
        const non = DIAB10.map((l, i) => (l[5] === 'NON' ? i + 1 : 0)).filter(Boolean);
        const off = r.repondu ? non.flatMap(i => NV.map((_, j) => `${i}-${j + 1}`)) : [];
        S.dessine(entete(o, 6) + grille(DIAB10, { ...o, colOn: 6, off }));
        if (!r.repondu) return S.dessine(T(790, 200, 'garder les lignes', gras(15, GRIS)) + T(790, 224, 'où S vaut OUI', gras(15, GRIS)));
        const g = S.dessine(`<g>${T(770, 52, 'S == "OUI"', gras(13, GRIS, MONO))}${DIAB10.map((l, i) => T(770, o.y + i * o.ch + 19, l[5] === 'OUI' ? 'TRUE' : 'FALSE', gras(13, l[5] === 'OUI' ? VERT : ROUGE, MONO))).join('')}`
          + T(450, 375, 'nrow(diabete[diabete$S == "OUI", ])  →  [1] 4694', gras(15, C1, MONO)) + '</g>');
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Pour chaque élément : sapply', source: 'S8 tests multiples · partie 13',
      texte: 'Répéter un calcul sur chaque élément d\'un vecteur peut s\'écrire en une ligne, sans boucle.',
      lecon: H.def('sapply(v, f) :', 'applique la fonction f à <b>chaque élément</b> de v et rassemble les résultats dans un vecteur. f s\'écrit souvent sur place, sans nom : <code>function(x) …</code>.')
        + APD.r(['p_binom <- sapply(', '  x,', '  function(xj)', '    binom.test(xj, n, p = p0, alternative = "two.sided")$p.value', ')'])
        + '<p>Le notebook fait un test (binom.test) pour chaque élément de x et garde chaque p-valeur. Avec le sabot du niveau 3 :</p>'
        + APD.r(['sapply(c(1, 4, 6), function(nb) length(creationSabot(jeu, nb)))'], ['[1]  52 208 312'])
        + '<p><code>vapply</code> fait la même chose en précisant le type du résultat.</p>',
      q: { p: 'Que renvoie sapply(c(1, 2), function(nb) length(creationSabot(jeu, nb))) ?', o: [
        ['[1]  52 104', true, 'Un résultat par élément : 1 jeu donne 52 cartes, 2 jeux en donnent 104.'],
        ['[1] 156', false, 'sapply n\'additionne pas : il rend un résultat par élément de c(1, 2), soit 52 et 104.'],
        ['[1] 1 2', false, 'sapply rend ce que renvoie la fonction pour chaque élément, pas les éléments eux-mêmes : 52 et 104.']] },
      async scene(S, r) {
        const gi = { x: 90, y: 165, cw: 76, ch: 54, taille: 24 }, gs = { x: 690, y: 165, cw: 90, ch: 54, taille: 24 };
        S.dessine(T(166, 145, 'c(1, 2)', gras(15, GRIS, MONO)) + rangee([1, 2], gi) + machine(300, 120, 330, 140, 'function(nb)', 'length(creationSabot(jeu, nb))')
          + D.fleche(250, 192, 296, 192, { couleur: C1 }) + D.fleche(634, 192, 684, 192, { couleur: C1 }) + T(780, 145, 'résultats', gras(15, GRIS)));
        const fin = () => S.dessine(rangee([52, 104], { ...gs, vert: [1, 2] }) + T(450, 330, '[1]  52 104', gras(22, C1, `${MONO} xml:space="preserve"`)));
        if (!r.repondu) return S.dessine(rangee(['?', '?'], gs));
        if (!r.anim) return fin();
        for (let k = 0; k < 2; k++) {
          const t = S.dessine(`<g>${T(0, 9, k + 1, gras(24, ORANGE, MONO))}</g>`), x0 = 128 + k * 76;
          await S.tween(500, u => t.setAttribute('transform', `translate(${x0 + (465 - x0) * u} 192)`));
          t.setAttribute('opacity', 0);
          S.dessine(rangee([[52, 104][k]], { ...gs, x: gs.x + k * gs.cw, vert: [1], rangs: false }));
          await S.pause(250);
        }
        fin();
      } },

    { titre: 'Pour chaque ligne ou colonne : apply', source: 'Chapitre 3 · étape 2',
      texte: 'Pour une matrice, on applique une fonction à chaque ligne ou à chaque colonne.',
      lecon: H.def('apply(m, 1, f) et apply(m, 2, f) :', 'applique f à chaque <b>ligne</b> (1) ou à chaque <b>colonne</b> (2) de m.')
        + APD.r(['apply(tab_souris, 1, sum)'], ['  Contrôle Traitement ', '        32         23 '])
        + '<p>Le Chapitre 3 fait un test sur chaque colonne d\'une matrice de paires de variables : <code>apply(paires, 2, function(x) indepTest(x[1], x[2], diabete))</code>.</p>',
      q: { p: 'Écris le code qui calcule le total de chaque colonne de tab_souris.', saisie: {
        verifier: APD.codeR(['apply(tab_souris, 2, sum)', 'apply(tab_souris, 2, function(x) sum(x))'], 'apply, puis la matrice, le numéro qui désigne les colonnes, et la fonction sum.'),
        aide: 'apply(matrice, …, …)', essai: 'apply(tab_souris, 2, sum)',
        ex: '<code>apply(tab_souris, 2, sum)</code> renvoie <code>Présente 40 Absente 15</code> : 40 souris avec tumeur, 15 sans.' } },
      async scene(S, r) {
        const o = { ...GTS, x: 160, y: 110, cw: 130, ch: 60, indices: false, taille: 26 };
        S.dessine(grille(TAB, o));
        S.dessine(`<g>${[32, 23].map((v, i) => D.fleche(580, o.y + i * o.ch + 30, 640, o.y + i * o.ch + 30, { couleur: VERT }) + T(675, o.y + i * o.ch + 38, v, gras(24, VERT, MONO))).join('')}`
          + T(675, 92, 'apply(…, 1, sum)', gras(13, VERT, MONO)) + '</g>');
        if (!r.repondu) return S.dessine(T(450, 330, '1 : chaque ligne →      2 : chaque colonne ↓', gras(16, GRIS)));
        const g = S.dessine(`<g>${[40, 15].map((v, j) => { const x = o.x + o.wNom + j * o.cw + o.cw / 2;
          return D.fleche(x, 236, x, 270, { couleur: ORANGE }) + T(x, 302, v, gras(24, ORANGE, MONO)); }).join('')}${T(450, 360, 'apply(tab_souris, 2, sum)', gras(17, ORANGE, MONO))}</g>`);
        if (r.anim) await S.apparait(g, 450);
      } },

    { titre: 'Toutes les paires : combn', source: 'Chapitre 3 · étape 2',
      texte: 'Pour tester chaque paire de variables, le Chapitre 3 fabrique d\'abord la liste de toutes les paires.',
      lecon: H.def('combn(v, k) :', 'toutes les façons de choisir k éléments de v, sans tenir compte de l\'ordre ; R range une combinaison par <b>colonne</b>.')
        + APD.r(['paires <- combn(noms_variables, 2)', 'paires[, 1]', 'paires[, 2]'], ['[1] "C" "D"', '[1] "C" "H"'])
        + '<p>Chaque colonne de paires est une paire de variables ; c\'est sur ces colonnes que travaille <code>apply(paires, 2, …)</code>.</p>',
      q: { p: 'Combien de colonnes a paires ? (6 variables, des paires sans ordre)', saisie: {
        verifier: APD.nombre(15, 0, 'Chaque variable s\'associe aux 5 autres, et chaque paire est comptée deux fois.'), aide: 'un nombre', essai: '15',
        ex: '6 × 5 / 2 = 15 paires : <code>ncol(paires)</code> vaut 15, de C–D à I–S.' } },
      async scene(S, r) {
        const P = NV.map((_, i) => [450 + 140 * Math.cos(-Math.PI / 2 + i * Math.PI / 3), 205 + 140 * Math.sin(-Math.PI / 2 + i * Math.PI / 3)]);
        const noeuds = () => NV.map((v, i) => APD.noeud(P[i][0], P[i][1], v, { r: 28, fond: '#e6f4f1', couleur: C1 })).join('');
        if (!r.repondu) { S.dessine(noeuds()); S.dessine(T(760, 205, 'combien de paires ?', gras(16, GRIS))); return; }
        const paires = [];
        for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) paires.push([i, j]);
        if (!r.anim) S.dessine(paires.map(([i, j]) => APD.arc(P[i], P[j], { r: 28, couleur: PALE, ep: 2.5 })).join(''));
        S.dessine(noeuds());
        if (r.anim) {
          const lab = S.dessine(`<g>${T(0, 0, '', gras(16, ORANGE))}</g>`);
          for (let n = 0; n < paires.length; n++) {
            const [i, j] = paires[n];
            S.dessine(APD.arc(P[i], P[j], { r: 28, couleur: PALE, ep: 2.5 }));
            lab.innerHTML = T(760, 205, `colonne ${n + 1} : ${NV[i]} – ${NV[j]}`, gras(16, ORANGE));
            await S.pause(160);
          }
          lab.innerHTML = '';
        }
        await rcons(S, ['> ncol(paires)', '[1] 15'], { x: 680, y: 150, w: 190, taille: 15 }, false);
        S.dessine(T(130, 205, '15 paires', gras(20, C1)));
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais ranger des données dans une liste, une matrice ou un data.frame, en sortir ce qu\'il faut, et appliquer une fonction à chaque élément.'
        + H.cle('<code>list(a = …, b = …)</code> et <code>res$a</code> ; <code>matrix(v, nrow = …)</code> remplit par colonnes, sauf avec <code>byrow = TRUE</code> ; <code>m[i, j]</code> : la ligne d\'abord, <code>m[i, ]</code> une ligne, <code>m[, j]</code> une colonne ; '
          + '<code>nrow</code>, <code>ncol</code>, <code>rownames</code>, <code>colnames</code>, <code>diag</code> ; <code>data.frame</code> et <code>d$colonne</code> ; <code>readRDS</code>, <code>str</code>, <code>summary</code>, <code>head</code> ; <code>d[condition, ]</code> garde des lignes ; '
          + '<code>sapply(v, f)</code> : f sur chaque élément ; <code>apply(m, 1 ou 2, f)</code> : sur chaque ligne ou colonne ; <code>combn(v, k)</code> : une combinaison par colonne.'),
      async scene(S) { await troisObjets(S, false); } }
  ]
});

/* =====================================================================
   Niveau 5 · Les lois dans R — le nom des fonctions (d, p, q, r + loi), dnorm = hauteur, pnorm = aire à gauche,
   lower.tail = FALSE = aire à droite, deux queues, qnorm = inverse, moyenne et écart-type, rnorm, pbinom et k − 1,
   lois à degrés de liberté (qt, qchisq), lire la sortie de t.test, res$p.value, décision, packages.
   S5a parties 1, 6 et 8, S6 parties 2 et 3, S6b parties 1 et 2, S7, S8, Chapitre 3. Sorties vérifiées avec Rscript.
   ===================================================================== */
const LOIS = ['norm', 'binom', 't', 'chisq', 'f', 'exp'];
const NOMS_LOIS = ['normale', 'binomiale', 'Student', 'khi-deux', 'Fisher', 'exponentielle'];
const EXISTE = { d: ['norm'], p: ['norm', 'binom', 't', 'chisq', 'f'], q: ['norm', 't', 'chisq', 'f'], r: ['norm', 'binom', 'exp'] };
/* set.seed(42) ; x <- rnorm(30, mean=0.5, sd=1) (arrondis à 3 décimales) */
const X30 = [1.871, -0.065, 0.863, 1.133, 0.904, 0.394, 2.012, 0.405, 2.518, 0.437, 1.805, 2.787, -0.889, 0.221, 0.367, 1.136, 0.216, -2.156, -1.94, 1.82,
  0.193, -1.281, 0.328, 1.715, 2.395, 0.07, 0.243, -1.263, 0.96, -0.14];
const fT29 = x => APD.loi.dt(x, 29);
const SORTIE_T = ['', '        One Sample t-test', '', 'data:  x', 't = 2.4814, df = 29, p-value = 0.01913', 'alternative hypothesis: true mean is not equal to 0', '95 percent confidence interval:', ' 0.09995165 1.03722202', 'sample estimates:', 'mean of x ', '0.5685868 '];
function quatreLettres(S) {
  const R = RN, x1 = R.X(1), y1 = R.Y(fN(1));
  return S.dessine(`<g>${R.svg}${R.aire(fN, -4, 1, { couleur: BLEU, opacite: 0.22 })}${R.courbe(fN)}`
    + `<path d="M${x1} ${R.base}V${y1}" stroke="${ORANGE}" stroke-width="5" stroke-linecap="round"/>${D.fleche(x1 + 60, R.base + 34, x1 + 4, R.base + 6, { couleur: VERT })}`
    + X30.slice(0, 14).map(v => `<circle cx="${R.X(v - 0.5)}" cy="${R.base - 7}" r="5" fill="${ENCRE}" opacity=".7"/>`).join('')
    + `<rect x="620" y="56" width="262" height="128" rx="12" fill="#fff" stroke="${PALE}" stroke-width="2"/>`
    + T(636, 84, 'd : une hauteur', gras(16, ORANGE, 'text-anchor="start"')) + T(636, 112, 'p : une aire à gauche', gras(16, BLEU, 'text-anchor="start"'))
    + T(636, 140, 'q : la valeur x d\'une aire', gras(16, VERT, 'text-anchor="start"')) + T(636, 168, 'r : des tirages au hasard', gras(16, ENCRE, 'text-anchor="start"')) + '</g>');
}

JEU.niveau('m1-n5', {
  panneauTitre: 'Le dossier',
  description: 'La courbe en cloche avec des aires qui se remplissent, des barres de loi binomiale et la sortie d\'un test de Student à lire',
  astuce: 'Pour chaque fonction, demande-toi : hauteur (d), aire à gauche (p), valeur pour une aire (q) ou tirages (r) ? Flèches ← → pour avancer ou reculer.',
  panneau: dossier([
    { type: 'paquet', titre: 'Les quatre lettres', sous: 'devant le nom de la loi', items: [
      [2, false, 'd…', 'la hauteur de la courbe (densité)'], [3, false, 'p…', 'l\'aire à gauche : P(X ≤ x)'], [4, false, 'lower.tail = FALSE', 'l\'aire à droite : P(X > x)'],
      [6, false, 'q…', 'l\'inverse : la valeur x d\'une aire'], [8, false, 'r…', 'des tirages au hasard']] },
    { type: 'data', titre: 'Repères', sous: 'loi normale N(0, 1)', items: [
      [2, true, 'dnorm(0)', '0.3989423'], [3, false, 'pnorm(1.96)', '0.9750021'], [6, false, 'qnorm(0.975)', '1.959964'], [6, true, 'qnorm(0.95)', '1.644854'], [10, false, 'qchisq(0.95, df = 5)', '11.0705']] },
    { type: 'trame', titre: 'Le test', sous: 't.test de S5a', items: [
      [11, false, 'statistique', 't = 2.4814'], [11, false, 'loi sous H<sub>0</sub>', 'Student, df = 29'], [11, true, 'p-valeur', '0.01913'], [12, true, 'en R', 'res$p.value'],
      [13, true, 'décision', 'H<sub>0</sub> rejetée au risque 5 %']] }
  ], 'Les fonctions des lois s\'afficheront ici.'),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Tous les tests du cours finissent sur une loi de probabilité : normale, Student, khi-deux, Fisher, binomiale. R les connaît toutes, avec <b>quatre lettres</b> devant leur nom.
        <p>Ta mission : savoir quelle fonction écrire pour une hauteur, une aire à gauche, une aire à droite, une valeur critique ou des tirages, puis lire la sortie d'un test jusqu'à la décision.</p>`,
      async scene(S, r) {
        const g = quatreLettres(S);
        if (r.anim) await S.apparait(g, 700);
      } },

    { titre: 'Le nom des fonctions', source: 'S6b · parties 1 et 2',
      texte: 'Le nom d\'une fonction de loi se lit en deux morceaux.',
      lecon: H.def('Lettre + loi :', 'une lettre, d, p, q ou r, suivie du nom de la loi : <code>norm</code> (normale), <code>binom</code> (binomiale), <code>t</code> (Student), <code>chisq</code> (khi-deux), <code>f</code> (Fisher), <code>exp</code> (exponentielle).')
        + H.table(['Lettre', 'Ce que la fonction renvoie', 'Dans le cours'], [['d', 'la densité (density) : une hauteur', '<code>dnorm</code>'], ['p', 'une probabilité : une aire à gauche', '<code>pnorm</code>, <code>pbinom</code>, <code>pt</code>, <code>pchisq</code>, <code>pf</code>'],
          ['q', 'un quantile (quantile) : la valeur x qui laisse une aire donnée à sa gauche', '<code>qnorm</code>, <code>qt</code>, <code>qchisq</code>, <code>qf</code>'], ['r', 'des tirages au hasard (random)', '<code>rnorm</code>, <code>rbinom</code>, <code>rexp</code>']]),
      q: { p: 'Clique sur la fonction qui donne un quantile de la loi du khi-deux.', o: [
        ['qchisq', true, 'q pour quantile, chisq pour khi-deux. La session 6 écrit qchisq(0.95, df = length(ni) - 1), qui vaut 11.0705.', 'f-q-chisq'],
        ['pchisq', false, 'p donne une probabilité (une aire), pas un quantile. Le quantile, c\'est q : qchisq.', 'f-p-chisq'],
        ['qt', false, 'q donne bien un quantile, mais t est la loi de Student. Le khi-deux s\'écrit chisq : qchisq.', 'f-q-t']] },
      scene(S, r) {
        const o = { x: 80, y: 110, cw: 120, ch: 52, wNom: 60, lignes: ['d', 'p', 'q', 'r'], cols: LOIS, taille: 17, tailleCol: 16, k: (i, j) => `f-${'dpqr'[i - 1]}-${LOIS[j - 1]}` };
        const cases = [...'dpqr'].map(l => LOIS.map(n => (EXISTE[l].includes(n) ? l + n : '')));
        const off = [];
        cases.forEach((ligne, i) => ligne.forEach((c, j) => { if (!c) off.push(`${i + 1}-${j + 1}`); }));
        S.dessine(T(450, 40, 'lettre + loi = nom de la fonction', gras(17, C1)) + NOMS_LOIS.map((n, j) => T(o.x + o.wNom + j * o.cw + o.cw / 2, 74, n, gras(12, GRIS))).join('')
          + grille(cases, { ...o, off, on: r.repondu ? ['3-4'] : [] }));
        if (r.repondu) S.dessine(T(450, 365, 'qchisq(0.95, df = 5)  →  [1] 11.0705', gras(17, C1, MONO)));
      } },

    { titre: 'd : une hauteur', source: 'S5a · partie 8',
      texte: 'Commençons par la loi normale centrée réduite N(0, 1), la courbe en cloche centrée en 0.',
      lecon: H.def('dnorm(x) :', 'la <b>hauteur</b> de la courbe en cloche au point x (la densité). Ce n\'est pas une probabilité : une probabilité est une <b>aire</b> sous la courbe.')
        + APD.r(['dnorm(0)'], ['[1] 0.3989423'])
        + '<p>La session 6 s\'en sert pour tracer la courbe sur un histogramme : <code>curve(dnorm(x), add = TRUE, lwd = 2)</code>. S5a donne aussi une moyenne et un écart-type : <code>dnorm(x, m1, sd1)</code>.</p>',
      q: { p: 'Sur la courbe, clique sur ce que renvoie dnorm(0).', o: [
        ['La hauteur du sommet', true, 'dnorm(0) = 0,3989 : la hauteur de la courbe au-dessus de x = 0, son sommet.', 'haut'],
        ['L\'aire à gauche de 0', false, 'Une aire se calcule avec p : pnorm(0). dnorm donne la hauteur de la courbe.', 'aire'],
        ['Le point 0 sur l\'axe', false, '0 est la valeur qu\'on donne à la fonction ; dnorm renvoie la hauteur de la courbe au-dessus de ce point.', 'axe']] },
      scene(S, r) {
        const R = RN, X0 = R.X(0), Y0 = R.Y(fN(0));
        S.dessine(R.svg + R.aire(fN, -4, 0, { couleur: BLEU, opacite: 0.22, k: 'aire' }) + R.courbe(fN)
          + `<g data-k="haut"><rect class="cadre" x="${X0 - 14}" y="${Y0}" width="28" height="${R.base - Y0 - 14}" rx="6" fill="#fff" fill-opacity=".01"/><path d="M${X0} ${R.base}V${Y0}" stroke="${ORANGE}" stroke-width="5" stroke-linecap="round"/></g>`
          + `<g data-k="axe"><circle class="cadre" cx="${X0}" cy="${R.base}" r="11" fill="${VERT}" stroke="#fff" stroke-width="3"/></g>`);
        if (r.repondu) S.dessine(bulleTxt(X0 + 170, Y0 + 14, 'dnorm(0) = 0.3989423', ORANGE, 16));
      } },

    { titre: 'p : l\'aire à gauche', source: 'S6b · partie 1',
      texte: 'Une probabilité se lit comme une aire sous la courbe.',
      lecon: H.def('pnorm(x) :', 'la probabilité P(X ≤ x) pour X de loi N(0, 1) : l\'<b>aire sous la courbe à gauche de x</b>. L\'aire totale sous la courbe vaut 1.')
        + APD.r(['pnorm(1.96)'], ['[1] 0.9750021'])
        + '<p>97,5 % de l\'aire est à gauche de 1,96.</p>',
      q: { p: 'Que renvoie pnorm(0) ?', saisie: {
        verifier: APD.nombre(0.5, 1e-9, 'La courbe est symétrique autour de 0 : quelle part de l\'aire est à gauche de 0 ?'), aide: 'un nombre', essai: '0.5',
        ex: 'La courbe est symétrique autour de 0 : la moitié de l\'aire est à gauche. <code>pnorm(0)</code> renvoie <code>[1] 0.5</code>.' } },
      async scene(S, r) {
        const R = RN;
        S.dessine(R.svg);
        if (!r.repondu) {
          S.dessine(R.aire(fN, -4, 1.96, { couleur: BLEU, opacite: 0.25 }) + R.courbe(fN) + R.marque(1.96, { label: '1,96', couleur: BLEU }) + bulleTxt(R.X(-0.4), R.Y(0.14), 'pnorm(1.96) = 0.975', BLEU, 16)
            + T(740, 100, 'pnorm(0) = ?', gras(18, GRIS, MONO)));
          return;
        }
        S.dessine(R.courbe(fN));
        await aireAnim(S, R, fN, -4, 0, { couleur: BLEU, opacite: 0.3 }, r.anim);
        S.dessine(R.marque(0, { label: 'x = 0', couleur: BLEU, haut: 268 }) + bulleTxt(R.X(-1.3), R.Y(0.13), 'pnorm(0) = 0.5', BLEU, 17) + T(R.X(1.4), R.Y(0.13), 'l\'autre moitié : 0,5', gras(15, GRIS)));
      } },

    { titre: 'L\'aire à droite : lower.tail', source: 'S5a · partie 1',
      texte: 'Les tests demandent souvent l\'aire à <b>droite</b> d\'une valeur.',
      lecon: H.def('lower.tail = FALSE :', 'les fonctions p… renvoient alors l\'aire à <b>droite</b>, P(X > x), au lieu de l\'aire à gauche. C\'est la même chose que 1 − pnorm(x).')
        + APD.r(['1 - pnorm(1.96)', 'pnorm(1.96, lower.tail = FALSE)'], ['[1] 0.0249979', '[1] 0.0249979'])
        + '<p>Tous les p… l\'acceptent : S5a écrit <code>pbinom(k - 1, size=n, prob=p0, lower.tail=FALSE)</code>, S7 <code>pchisq(Y_obs, df = n, lower.tail = FALSE)</code>.</p>',
      q: { p: 'Écris un appel R qui calcule l\'aire à droite de 1,64 pour la loi N(0, 1).', saisie: {
        verifier: APD.codeR(['pnorm(1.64, lower.tail = FALSE)', 'pnorm(1.64, 0, 1, lower.tail = FALSE)', 'pnorm(1.64, mean = 0, sd = 1, lower.tail = FALSE)', '1 - pnorm(1.64)'], 'pnorm, la valeur 1.64, puis l\'argument qui demande l\'aire à droite.'),
        aide: 'pnorm(…)', essai: 'pnorm(1.64, lower.tail = FALSE)',
        ex: '<code>pnorm(1.64, lower.tail = FALSE)</code> et <code>1 - pnorm(1.64)</code> renvoient <code>[1] 0.05050258</code> : un peu plus de 5 % de l\'aire est à droite de 1,64.' } },
      async scene(S, r) {
        const R = RN;
        S.dessine(R.svg);
        if (!r.repondu) {
          S.dessine(R.aire(fN, -4, 1.96, { couleur: BLEU, opacite: 0.15 }) + R.aire(fN, 1.96, 4, { couleur: ROUGE, opacite: 0.5 }) + R.courbe(fN) + R.marque(1.96, { label: '1,96', couleur: ROUGE })
            + bulleTxt(R.X(-0.4), R.Y(0.14), 'pnorm(1.96) = 0.975', BLEU, 15) + bulleTxt(R.X(2.6), R.Y(0.2), 'lower.tail = FALSE : 0.025', ROUGE, 15));
          return;
        }
        S.dessine(R.courbe(fN));
        await aireAnim(S, R, fN, 1.64, 4, { couleur: ROUGE, opacite: 0.5 }, r.anim);
        S.dessine(R.marque(1.64, { label: '1,64', couleur: ROUGE }) + bulleTxt(R.X(1.9), R.Y(0.25), 'pnorm(1.64, lower.tail = FALSE) = 0.0505', ROUGE, 15));
      } },

    { titre: 'Les deux queues', source: 'S6b · partie 1',
      texte: 'Souvent, on veut l\'aire des <b>deux queues</b> : au-delà de 1,96 à droite et en deçà de −1,96 à gauche.',
      lecon: '<p>La courbe est symétrique : la queue de gauche a la même aire que celle de droite. L\'aire des deux queues vaut donc 2 fois l\'aire à droite. C\'est la p-valeur d\'un test bilatéral (two-sided), vue au monde 3 ; S6b l\'écrit :</p>'
        + APD.r(['# p-valeur du test Z bilatéral', 'p_value <- 2 * (1 - pnorm(abs(z)))'])
        + '<p><code>abs(z)</code> est la valeur absolue de z : on prend la queue du côté positif, quel que soit le signe de z.</p>',
      q: { p: 'Quel code calcule l\'aire des deux queues, au-delà de ±1,96 ?', colonne: true, o: [
        ['2 * (1 - pnorm(1.96))', true, 'Deux queues de même aire, 0,025 chacune : R renvoie [1] 0.04999579, soit 5 %.'],
        ['1 - pnorm(1.96)', false, 'C\'est une seule queue, celle de droite : 0,025. Il faut la doubler.'],
        ['pnorm(1.96) - pnorm(-1.96)', false, 'C\'est l\'aire du milieu, entre −1,96 et 1,96 : environ 0,95. Les deux queues sont ce qui reste.']] },
      async scene(S, r) {
        const R = RN;
        S.dessine(R.svg + R.aire(fN, -1.96, 1.96, { couleur: BLEU, opacite: 0.12 }) + R.aire(fN, -4, -1.96, { couleur: ROUGE, opacite: 0.5 }) + R.aire(fN, 1.96, 4, { couleur: ROUGE, opacite: 0.5 }) + R.courbe(fN)
          + R.marque(-1.96, { label: '−1,96', couleur: ROUGE, haut: 120 }) + R.marque(1.96, { label: '1,96', couleur: ROUGE, haut: 120 }));
        const t = r.repondu ? '0,025' : '?';
        S.dessine(bulleTxt(R.X(-2.9), R.Y(0.09), t, ROUGE, 16) + bulleTxt(R.X(2.9), R.Y(0.09), t, ROUGE, 16));
        if (r.repondu) S.dessine(T(450, 36, '2 * (1 - pnorm(1.96))  →  [1] 0.04999579', gras(17, ROUGE, MONO)));
      } },

    { titre: 'q : l\'inverse', source: 'S6b · partie 1',
      texte: 'Dans l\'autre sens : on connaît l\'aire, on cherche la valeur x.',
      lecon: H.def('qnorm(p) :', 'l\'<b>inverse</b> de pnorm : la valeur x qui laisse une aire p à sa gauche. Comme <code>pnorm(1.96)</code> vaut 0,975, <code>qnorm(0.975)</code> vaut 1,96.')
        + APD.r(['qnorm(0.975)'], ['[1] 1.959964'])
        + '<p>C\'est ainsi qu\'on obtient une <b>valeur critique</b> : S6b écrit <code>u &lt;- qnorm(1 - alpha/2)</code>, soit qnorm(0.975) pour alpha = 0.05.</p>',
      q: { p: 'Écris l\'appel qui donne la valeur x laissant 95 % de l\'aire à sa gauche (loi N(0, 1)).', saisie: {
        verifier: APD.codeR(['qnorm(0.95)', 'qnorm(1 - 0.05)', 'qnorm(0.95, 0, 1)', 'qnorm(0.95, mean = 0, sd = 1)', 'qnorm(0.05, lower.tail = FALSE)'], 'qnorm, puis l\'aire à gauche de la valeur cherchée, écrite comme une probabilité.'),
        aide: 'qnorm(…)', essai: 'qnorm(0.95)',
        ex: '<code>qnorm(0.95)</code> renvoie <code>[1] 1.644854</code> : 95 % de l\'aire à gauche de 1,645, donc 5 % à droite. C\'est la valeur critique d\'un test unilatéral au risque 5 %.' } },
      async scene(S, r) {
        const R = RN, q = 1.644854;
        S.dessine(R.svg + R.aire(fN, -4, q, { couleur: BLEU, opacite: 0.25 }) + R.courbe(fN) + bulleTxt(R.X(-0.5), R.Y(0.14), 'aire = 0.95', BLEU, 17));
        if (!r.repondu) return S.dessine(R.marque(q, { label: 'x = ?', couleur: VERT, haut: 190 }));
        const g = S.dessine(`<g>${R.marque(q, { label: '1,645', couleur: VERT, haut: 190 })}${D.fleche(R.X(-0.5), R.Y(0.14) + 16, R.X(q) - 6, R.base - 8, { couleur: VERT })}${T(450, 36, 'qnorm(0.95)  →  [1] 1.644854', gras(17, VERT, MONO))}</g>`);
        if (r.anim) await S.apparait(g, 450);
      } },

    { titre: 'Une autre moyenne, un autre écart-type', source: 'S5a · partie 8',
      texte: 'Pas toutes les lois normales sont centrées réduites.',
      lecon: '<p>Sans autre argument, les fonctions …norm utilisent N(0, 1). Pour une loi normale de moyenne m et d\'écart-type s, on les donne à la suite : <code>pnorm(x, m, s)</code>, <code>qnorm(p, m, s)</code>, <code>dnorm(x, m, s)</code>, ou par leur nom, <code>mean = m, sd = s</code>.</p>'
        + APD.r(['m1 <- 1.80  # mu H0', 'sd1 <- .5/sqrt(25) # sigma H0', 'z_crit <- qnorm(0.05, m1, sd1)', 'z_crit'], ['[1] 1.635515'])
        + '<p>Ici sd1 vaut 0,1. S5a trouve la même valeur avec la loi N(0, 1) : <code>1.8+qnorm(0.05)*.5/sqrt(25)</code>.</p>',
      q: { p: 'Écris l\'appel qui calcule P(X ≤ 1,67) pour X de loi normale de moyenne 1,8 et d\'écart-type 0,1.', saisie: {
        verifier: APD.codeR(['pnorm(1.67, 1.8, 0.1)', 'pnorm(1.67, 1.80, 0.1)', 'pnorm(1.67, mean = 1.8, sd = 0.1)', 'pnorm(1.67, mean = 1.80, sd = 0.1)', 'pnorm(1.67, m1, sd1)', 'pnorm(1.67, mean = m1, sd = sd1)', 'pnorm((1.67-1.80)/.5*sqrt(25))', 'pnorm((1.67 - 1.8) / 0.1)'],
          'pnorm, la valeur 1.67, puis la moyenne et l\'écart-type.'),
        aide: 'pnorm(…)', essai: 'pnorm(1.67, 1.8, 0.1)',
        ex: '<code>pnorm(1.67, 1.8, 0.1)</code> renvoie <code>[1] 0.09680048</code>, comme <code>pnorm((1.67-1.80)/.5*sqrt(25))</code> dans S5a : environ 9,7 %.' } },
      async scene(S, r) {
        const R = APD.repere({ x: 60, y: 50, w: 780, h: 260, de: 1.4, a: 2.2, ymax: 4.2, grad: [1.5, 1.6, 1.7, 1.8, 1.9, 2.0, 2.1], titre: 'x' });
        const f = x => APD.loi.dnorm(x, 1.8, 0.1);
        S.dessine(R.svg + R.aire(f, 1.4, 1.635515, { couleur: ORANGE, opacite: 0.45 }) + R.courbe(f) + R.marque(1.635515, { label: '1,6355 : 5 %', couleur: ORANGE, haut: 120, dx: -48 })
          + T(R.X(1.8), 40, 'N(1,8 ; 0,1)', gras(15, GRIS)));
        if (!r.repondu) return S.dessine(R.marque(1.67, { label: '1,67 : ?', couleur: BLEU, haut: 170, dx: 30 }));
        await aireAnim(S, R, f, 1.4, 1.67, { couleur: BLEU, opacite: 0.25 }, r.anim);
        S.dessine(R.marque(1.67, { label: '1,67', couleur: BLEU, haut: 170, dx: 18 }) + bulleTxt(660, 120, 'pnorm(1.67, 1.8, 0.1) = 0.0968', BLEU, 15));
      } },

    { titre: 'r : des tirages', source: 'S5a · partie 6',
      texte: 'La dernière lettre fabrique des données.',
      lecon: H.def('rnorm(n, mean, sd) :', 'tire <b>n nombres au hasard</b> selon la loi normale. Après un set.seed, les tirages sont reproductibles (niveau 3).')
        + APD.r(['set.seed(42)', 'x <- rnorm(30, mean=0.5, sd=1)', 'mean(x)'], ['[1] 0.5685868'])
        + '<p>De même, <code>rbinom</code> tire selon une loi binomiale (S8 tests multiples) et <code>rexp</code> selon une loi exponentielle (S6). La moyenne des 30 tirages, 0,569, est proche de 0,5 sans lui être égale.</p>',
      q: { p: 'Que contient x après x &lt;- rnorm(30, mean=0.5, sd=1) ?', colonne: true, o: [
        ['30 nombres tirés au hasard autour de 0,5', true, 'rnorm tire 30 valeurs de la loi N(0,5 ; 1) : 1.871, −0.065, 0.863… Leur moyenne vaut 0,569.'],
        ['30 fois la valeur 0,5', false, 'rnorm tire au hasard : les 30 valeurs varient autour de 0,5 (1.871, −0.065, 0.863…).'],
        ['La hauteur de la courbe au point 30', false, 'Ce serait dnorm(30, 0.5, 1). La lettre r tire des nombres au hasard.']] },
      async scene(S, r) {
        const R = APD.repere({ x: 60, y: 70, w: 780, h: 230, de: -2.6, a: 3.4, ymax: 0.42, grad: [-2, -1, 0, 0.5, 1, 2, 3], titre: 'x' });
        const f = x => APD.loi.dnorm(x, 0.5, 1);
        S.dessine(R.svg + R.courbe(f, { couleur: PALE }) + R.marque(0.5, { label: 'mean = 0.5', couleur: GRIS, haut: 250 }));
        if (!r.repondu) return S.dessine(T(700, 60, 'rnorm(30, mean=0.5, sd=1) : ?', gras(16, GRIS, MONO)));
        const vus = [];
        for (const v of X30) {
          const x = R.X(v), n = vus.filter(u => Math.abs(u - x) < 11).length;
          vus.push(x);
          S.dessine(`<circle cx="${x}" cy="${R.base - 8 - n * 13}" r="6" fill="${ENCRE}" opacity=".8"/>`);
          if (r.anim) await S.pause(60);
        }
        S.dessine(R.marque(0.5686, { label: 'mean(x) = 0.5686', couleur: ORANGE, haut: 200, dx: 70 }) + T(700, 60, '30 tirages au hasard', gras(16, ENCRE)));
      } },

    { titre: 'La binomiale et le piège k − 1', source: 'S5a · partie 1',
      texte: 'Les mêmes lettres servent pour une loi discrète, comme la loi binomiale.',
      lecon: '<p>X de loi binomiale B(100 ; 0,2) compte les succès en 100 essais, chacun réussi avec la probabilité 0,2. <code>pbinom(k, size, prob)</code> = P(X ≤ k).</p>'
        + H.def('P(X ≥ k) :', 'avec <code>lower.tail = FALSE</code>, pbinom renvoie P(X > k), <b>strictement</b>. Comme X est entier, P(X ≥ k) = P(X > k − 1) : on écrit <code>k - 1</code>.')
        + APD.r(['# P(X >= 28) pour X de loi B(100, 0.2)', 'pbinom(27, size = 100, prob = 0.2, lower.tail = FALSE)'], ['[1] 0.03415163'])
        + '<p>C\'est l\'écriture de S5a : <code>pbinom(k - 1, size=n, prob=p0, lower.tail=FALSE)</code>.</p>',
      q: { p: 'Écris l\'appel qui calcule P(X ≥ 30) pour X de loi B(100 ; 0,2).', saisie: {
        verifier: APD.codeR(['pbinom(29, 100, 0.2, lower.tail = FALSE)', 'pbinom(29, size = 100, prob = 0.2, lower.tail = FALSE)', 'pbinom(29, 100, prob = 0.2, lower.tail = FALSE)', 'pbinom(30 - 1, 100, 0.2, lower.tail = FALSE)',
          'pbinom(30 - 1, size = 100, prob = 0.2, lower.tail = FALSE)', '1 - pbinom(29, 100, 0.2)', '1 - pbinom(29, size = 100, prob = 0.2)'], 'Avec lower.tail = FALSE, pbinom donne P(X > k) : pour P(X ≥ 30), prends k = 29.'),
        aide: 'pbinom(…)', essai: 'pbinom(29, 100, 0.2, lower.tail = FALSE)',
        ex: '<code>[1] 0.01124898</code>. Piège : <code>pbinom(30, 100, 0.2, lower.tail = FALSE)</code> donne P(X > 30) = 0,0061, sans le cas X = 30. '
          + 'Erreur à connaître dans S5a : <code>k &lt;- ceiling(n*s)</code> avec s = 0.28 donne k = 29, pas 28, car en machine 100 × 0,28 vaut 28,000000000000004. Son <code>alpha_exact</code> = 0,0200 est donc P(X ≥ 29) ; P(X ≥ 28) vaut 0,0342.' } },
      async scene(S, r) {
        const R = APD.repere({ x: 60, y: 60, w: 780, h: 240, de: 4, a: 41, ymax: 0.105, grad: [10, 15, 20, 25, 28, 30, 35, 40], titre: 'k' });
        const k0 = r.repondu ? 30 : 28, vals = [];
        for (let k = 5; k <= 40; k++) vals.push([k, APD.loi.dbinom(k, 100, 0.2)]);
        S.dessine(R.svg + R.barres(vals, { largeur: 15, couleur: k => (k >= k0 ? (r.repondu ? ROUGE : ORANGE) : r.repondu && k === 29 ? '#cbd5e1' : '#b9c7e6') }));
        S.dessine(r.repondu
          ? bulleTxt(620, 110, 'P(X ≥ 30) = pbinom(29, …) = 0.0112', ROUGE, 15) + D.fleche(660, 126, R.X(31), R.base - 14, { couleur: ROUGE }) + T(R.X(29), R.Y(APD.loi.dbinom(29, 100, 0.2)) - 10, '29 : exclu', gras(13, GRIS))
          : bulleTxt(620, 110, 'P(X ≥ 28) = pbinom(27, …) = 0.0342', ORANGE, 15) + D.fleche(660, 126, R.X(29.5), R.base - 16, { couleur: ORANGE }));
      } },

    { titre: 'Les lois à degrés de liberté', source: 'S6 · partie 3',
      texte: 'Student, khi-deux et Fisher ont un paramètre de plus.',
      lecon: '<p>Les lois de Student (t), du khi-deux (chisq) et de Fisher (f) dépendent de leurs <b>degrés de liberté</b> (degrees of freedom), l\'argument <code>df</code>. Même logique : p… pour une aire à gauche, q… pour une valeur critique.</p>'
        + APD.r(['qchisq(0.95, df = length(ni) - 1)'], ['[1] 11.0705'])
        + '<p>Dans S6, ni a 6 classes, donc df = 5. S6b écrit <code>t_crit &lt;- qt(1 - alpha/2, df = n - 1)</code> pour Student et <code>qf(1-alpha/2, df1, df2)</code> pour Fisher, qui a deux degrés de liberté.</p>',
      q: { p: 'Écris l\'appel qui donne la valeur laissant 95 % de l\'aire à sa gauche, pour la loi de Student à 29 degrés de liberté.', saisie: {
        verifier: APD.codeR(['qt(0.95, df = 29)', 'qt(0.95, 29)', 'qt(1 - 0.05, df = 29)', 'qt(1 - 0.05, 29)'], 'q pour une valeur, t pour Student, puis l\'aire à gauche et df.'),
        aide: 'qt(…)', essai: 'qt(0.95, df = 29)',
        ex: '<code>qt(0.95, df = 29)</code> renvoie <code>[1] 1.699127</code>, un peu plus que qnorm(0.95) = 1,645 : la loi de Student a des queues plus épaisses.' } },
      async scene(S, r) {
        const RC = APD.repere({ x: 40, y: 80, w: 380, h: 220, de: 0, a: 20, ymax: 0.17, grad: [0, 5, 10, 15, 20], titre: 'df = 5' });
        const fc = x => APD.loi.dchisq(x, 5);
        S.dessine(T(230, 40, 'khi-deux', gras(17, C1)) + RC.svg + RC.aire(fc, 11.0705, 20, { couleur: ROUGE, opacite: 0.5 }) + RC.courbe(fc) + RC.marque(11.0705, { label: '11,07', couleur: ROUGE, haut: 110 })
          + T(230, 66, 'qchisq(0.95, df = 5) = 11.0705', gras(13, ROUGE, MONO)));
        const RT = APD.repere({ x: 480, y: 80, w: 380, h: 220, de: -4, a: 4, ymax: 0.42, grad: [-3, -2, -1, 0, 1, 2, 3], titre: 'df = 29' });
        S.dessine(T(670, 40, 'Student', gras(17, C1)) + RT.svg + RT.courbe(fT29));
        if (!r.repondu) return S.dessine(T(670, 66, 'qt(0.95, df = 29) = ?', gras(13, GRIS, MONO)));
        await aireAnim(S, RT, fT29, -4, 1.699127, { couleur: BLEU, opacite: 0.25 }, r.anim);
        S.dessine(RT.marque(1.699127, { label: '1,699', couleur: BLEU, haut: 150 }) + T(670, 66, 'qt(0.95, df = 29) = 1.699127', gras(13, BLEU, MONO)));
      } },

    { titre: 'Lire la sortie d\'un test', source: 'S5a · partie 6',
      texte: 'Une fonction de test affiche un rapport. Exemple de S5a : la moyenne des 30 tirages vaut-elle 0 ?',
      lecon: APD.r(['# H0 : moyenne = 0', '# H1 : moyenne != 0', 'set.seed(42)', 'x <- rnorm(30, mean=0.5, sd=1)', 'res <- t.test(x, mu=0, alternative="two.sided")', 'res'], SORTIE_T)
        + H.table(['Dans la sortie', 'Sens'], [['<code>t = 2.4814</code>', 'la <b>statistique</b> du test, calculée sur les données'], ['<code>df = 29</code>', 'les degrés de liberté de sa loi quand H<sub>0</sub> est vraie : Student à 29 degrés de liberté'],
          ['<code>p-value = 0.01913</code>', 'la <b>p-valeur</b> : la probabilité, si H<sub>0</sub> est vraie, d\'un écart au moins aussi grand que celui observé'], ['<code>alternative hypothesis</code>', 'H<sub>1</sub> : la vraie moyenne n\'est pas égale à 0']])
        + '<p>H<sub>0</sub> (hypothèse nulle, ici « moyenne = 0 ») et H<sub>1</sub> (hypothèse alternative) sont le sujet du monde 3. En R, <code>!=</code> veut dire « différent de ».</p>',
      q: { p: 'Dans la sortie de la scène, clique sur la p-valeur.', o: [
        ['p-value = 0.01913', true, 'La p-valeur vaut 0,01913, environ 1,9 % : c\'est elle qu\'on compare au risque α.', 'pval'],
        ['t = 2.4814', false, 'C\'est la statistique du test, calculée sur les données. Ce n\'est pas une probabilité.', 'stat'],
        ['df = 29', false, 'Ce sont les degrés de liberté de la loi de Student utilisée pour la statistique. La p-valeur suit, après la virgule.', 'ddl']] },
      scene(S, r) {
        const o = { x: 30, y: 25, w: 560, taille: 14 };
        rcons(S, ['> res <- t.test(x, mu=0, alternative="two.sided")', '> res', ...SORTIE_T], o, false);
        S.dessine(surligne(o, 6, 0, 10, '#7dd3fc', 'stat') + surligne(o, 6, 12, 19, '#34d399', 'ddl') + surligne(o, 6, 21, 38, r.repondu ? '#fbbf24' : '#e2e8f0', 'pval'));
        if (!r.repondu) return;
        S.dessine(T(740, 120, 'statistique : t = 2.4814', gras(15, BLEU)) + T(740, 170, 'loi sous H₀ : Student, 29 ddl', gras(15, VERT)) + T(740, 220, 'p-valeur : 0.01913', gras(17, ORANGE)));
      } },

    { titre: 'Sortir un nombre du rapport', source: 'S5a · partie 6',
      texte: 'Pour décider dans le code, il faut récupérer la p-valeur comme un nombre.',
      lecon: '<p>Le résultat d\'un test est une <b>liste</b> (niveau 4) : chaque nombre du rapport est un élément, qu\'on sort avec <code>$</code>.</p>'
        + H.table(['Élément', 'Contenu', 'Ici'], [['<code>res$statistic</code>', 'la statistique', 't = 2.481441'], ['<code>res$parameter</code>', 'les degrés de liberté', 'df = 29'], ['<code>res$p.value</code>', 'la p-valeur', '0.01912687'],
          ['<code>res$estimate</code>', 'l\'estimation', 'mean of x = 0.5685868'], ['<code>res$expected</code>', 'les effectifs attendus (test du khi-deux)', '—']])
        + '<p>Les fonctions de test du cours (t.test, chisq.test, binom.test, var.test, shapiro.test, ks.test, fisher.test) renvoient toutes une liste de ce genre. S8 écrit ainsi <code>chisq.test(exo1)$p.value</code>.</p>',
      q: { p: 'Écris le code qui sort de res la p-valeur.', saisie: {
        verifier: APD.codeR(['res$p.value'], 'La liste res, le signe $, puis le nom de l\'élément : p.value.'), aide: 'res$…', essai: 'res$p.value',
        ex: '<code>res$p.value</code> renvoie <code>[1] 0.01912687</code>, la valeur complète ; le rapport l\'arrondit à 0.01913.' } },
      async scene(S, r) {
        S.dessine(armoire(110, 40, 680, 'res <- t.test(x, mu=0, alternative="two.sided")', [{ nom: '$statistic', contenu: 't : 2.481441' }, { nom: '$parameter', contenu: 'df : 29' },
          { nom: '$p.value', contenu: r.repondu ? '0.01912687' : '?', ouvert: r.repondu }, { nom: '$estimate', contenu: 'mean of x : 0.5685868' }], 200));
        if (r.repondu) { const g = S.dessine(T(450, 384, 'res$p.value  →  [1] 0.01912687', gras(17, ORANGE, MONO))); if (r.anim) await S.apparait(g, 400); }
      } },

    { titre: 'La décision', source: 'S5a · partie 6',
      texte: 'Il reste à décider entre H<sub>0</sub> et H<sub>1</sub>.',
      lecon: H.def('Règle de décision :', 'on <b>rejette H<sub>0</sub></b> si la p-valeur est plus petite que le risque α choisi (souvent 5 %) ; sinon, on ne peut pas rejeter H<sub>0</sub>.')
        + APD.r(['# Décision explicite au seuil alpha = 5 %', 'alpha <- 0.05', 'if (res$p.value < alpha) {', '  "Rejet de H0"', '} else {', '  "H0 n\'est pas rejetée"', '}'])
        + '<p>Même décision avec la statistique : on rejette H<sub>0</sub> si |t| dépasse la valeur critique <code>qt(0.975, df = 29)</code> = 2.04523 (deux queues de 2,5 %). La région critique est |t| &gt; 2,045.</p>',
      q: { p: 'Avec p-value = 0.01913, que décides-tu au risque α = 5 % ?', colonne: true, o: [
        ['On rejette H<sub>0</sub> : au risque α = 5 %, la moyenne est différente de 0', true, '0,01913 &lt; 0,05 : au risque α = 5 %, on rejette H<sub>0</sub>. ' + APD.verdict(true) + ' Le code de S5a affiche [1] "Rejet de H0", et |t| = 2,48 &gt; 2,045. Au risque 1 %, on ne pourrait pas rejeter H<sub>0</sub> (0,01913 &gt; 0,01).'],
        ['On ne peut pas rejeter H<sub>0</sub>, car la p-valeur est petite', false, 'C\'est l\'inverse : une p-valeur plus petite que α fait rejeter H<sub>0</sub>. Ici 0,01913 &lt; 0,05.'],
        ['On rejette H<sub>0</sub>, car t = 2,48 est plus grand que 0,05', false, 'On ne compare pas t à α : t se compare à la valeur critique 2,045, et la p-valeur à α. La décision est bien le rejet, mais pas pour cette raison.']] },
      async scene(S, r) {
        const R = APD.repere({ x: 60, y: 60, w: 780, h: 240, de: -4, a: 4, ymax: 0.42, grad: [-3, -2, -1, 0, 1, 2, 3], titre: 't' });
        S.dessine(R.svg + R.aire(fT29, -4, -2.4814, { couleur: ORANGE, opacite: 0.6 }) + R.aire(fT29, 2.4814, 4, { couleur: ORANGE, opacite: 0.6 }) + R.courbe(fT29)
          + R.marque(-2.04523, { label: '−2,045', couleur: ROUGE, haut: 150, dx: -12 }) + R.marque(2.04523, { label: '2,045', couleur: ROUGE, haut: 150, dx: -12 })
          + R.marque(2.4814, { label: 't = 2,48', couleur: ORANGE, haut: 100, dx: 30, pointille: false }) + T(450, 40, 'Student, df = 29 : aire orange = p-valeur = 0.01913', gras(15, ORANGE)));
        if (!r.repondu) return;
        const g = S.dessine(APD.tampon(765, 88, 'H₀ REJETÉE', ROUGE) + T(190, 92, '0.01913 < 0.05', gras(17, ROUGE, MONO)));
        if (r.anim) await S.apparait(g, 450);
      } },

    { titre: 'Les packages', source: 'Chapitre 3 · étape 2',
      texte: 'Certaines fonctions ne sont pas dans R de base : elles viennent d\'un <b>package</b>.',
      lecon: '<p>Un package (paquet) s\'installe <b>une fois</b> avec <code>install.packages</code>, puis se charge <b>à chaque session</b> avec <code>library</code>.</p>'
        + APD.r(['install.packages("bnlearn")   # une fois', 'library(bnlearn)              # à chaque session'])
        + '<p><code>paquet::fonction</code> appelle une fonction d\'un paquet installé sans le charger : le Chapitre 3 écrit <code>bnlearn::empty.graph(noms_variables)</code> et <code>stats::chisq.test(…)</code>. Les lois et les tests de base sont dans <code>stats</code>, chargé d\'office.</p>',
      q: { p: 'R répond : « Erreur dans library(bnlearn) : aucun package nommé ‘bnlearn’ n\'est trouvé ». Que faire ?', colonne: true, o: [
        ['Lancer une fois install.packages("bnlearn"), puis library(bnlearn)', true, 'Le paquet n\'est pas installé : install.packages le télécharge une fois pour toutes, library le charge ensuite à chaque session.'],
        ['Relancer library(bnlearn) jusqu\'à ce que ça marche', false, 'library charge un paquet déjà installé. Ici il ne l\'est pas : il faut d\'abord install.packages("bnlearn").'],
        ['Écrire bnlearn::library()', false, ':: appelle une fonction d\'un paquet installé ; il faut d\'abord installer bnlearn avec install.packages.']] },
      async scene(S, r) {
        const l = ['> library(bnlearn)', 'Erreur dans library(bnlearn) : aucun package nommé ‘bnlearn’ n\'est trouvé'];
        await rcons(S, r.repondu ? [...l, '> install.packages("bnlearn")', '> library(bnlearn)', '> graphe = bnlearn::empty.graph(noms_variables)'] : l, { x: 80, y: 60, w: 740, taille: 15, titre: 'Console R' }, r.repondu && r.anim);
        if (!r.repondu) S.dessine(T(450, 260, 'le paquet n\'est pas installé', gras(17, ROUGE)));
        else S.dessine(T(450, 320, 'install.packages : une fois  ·  library : à chaque session', gras(16, C1)));
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais choisir la fonction d\'une loi, lire une aire à gauche ou à droite, trouver une valeur critique et lire la sortie d\'un test jusqu\'à la décision.'
        + H.cle('<b>d</b> = hauteur, <b>p</b> = aire à gauche P(X ≤ x), <b>q</b> = l\'inverse (la valeur x d\'une aire), <b>r</b> = tirages ; <code>lower.tail = FALSE</code> donne l\'aire à droite P(X &gt; x), strictement : pour P(X ≥ k) d\'une loi discrète, écrire <code>k - 1</code> ; '
          + 'deux queues = <code>2 * (1 - pnorm(abs(z)))</code> ; <code>pnorm(x, mean, sd)</code> pour une autre loi normale, <code>df</code> pour Student, khi-deux et Fisher ; '
          + 'la sortie d\'un test donne la statistique, ses degrés de liberté et la p-valeur, que l\'on sort avec <code>res$p.value</code> ; on rejette H<sub>0</sub> si p-valeur &lt; α.'),
      scene(S) { quatreLettres(S); } }
  ]
});
})();
