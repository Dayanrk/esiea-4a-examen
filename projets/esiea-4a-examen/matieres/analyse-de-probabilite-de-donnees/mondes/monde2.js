/* Monde 2 · Probabilités discrètes — cours 2, le blackjack : niveaux m2-n1 à m2-n4.
   Source : session1.ipynb (« Le Blackjack », étapes 1 à 4), Entrainement (4).R (partie contre le croupier, vrai as),
   Untitled.ipynb (sabot de 6 paquets). Page de cours correspondante : projet campus, cours/02-probabilites-discretes.md.
   Tous les nombres viennent de R 4.6.1, avec le set.seed(30) du notebook (même sabot mélangé que le prof).
   Écart du notebook : tirerCarte se termine par return(carte) au lieu de return(cartes) (« object 'carte' not found ») ;
   les cartes vues sont prises avec sabot[1:3] (niveau 4, étape 3).
   Les simulations (niveaux 1 et 2) n'emploient que des fonctions du dossier source : replicate (Entraînement),
   sample(x, n) (S4), table, mean d'un vecteur logique (S8). */
(() => {
const { D, H } = JEU;

/* ---------------- Aides communes au monde 2 ---------------- */
const BRUN = '#b45309', VERT = '#157347', ROUGE = '#b42318', BLEU = '#2554c7', ENCRE = '#1b2440', GRIS = '#55607a', VIOLET = '#6d28d9';
/* le sabot du notebook : sample(creationSabot(jeu, 1)) après set.seed(30), sortie de R recopiée */
const SABOT = [10, 10, 8, 11, 10, 11, 9, 4, 5, 4, 7, 11, 2, 5, 10, 10, 8, 6, 10, 2, 4, 10, 10, 6, 10,
  10, 8, 8, 3, 7, 7, 5, 2, 5, 3, 3, 7, 3, 6, 2, 10, 10, 6, 9, 9, 10, 11, 10, 10, 9, 4, 10];
const VALS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const EFF = v => v === 10 ? 16 : 4;
const face = v => v === 11 ? 'A' : String(v);
const T = (x, y, t, o = '') => D.txt(x, y, t, o);
const gras = (c = ENCRE, taille = 16) => `font-size="${taille}" font-weight="800" fill="${c}"`;
const fin = ' text-anchor="end"', debut = ' text-anchor="start"';
const frac = APD.frac;
const vu = (r, k) => r.i > k || (r.i === k && r.repondu);
const neuf = (r, k) => r.i === k && r.repondu ? 'new' : '';
/* exposant C (« contraire ») dans un texte SVG : sup('A', ' : pas un 10') */
const sup = (b, reste = '') => `${b}<tspan dy="-7" font-size="11">C</tspan><tspan dy="7">${reste}</tspan>`;

/* saisie d'une probabilité : nombre (virgule, point, %) ou fraction « a/b » */
const proba = (val, tol, indice) => v => {
  const m = String(v).replace(/\s/g, '').match(/^(\d+)\/(\d+)$/);
  if (m) return +m[2] > 0 && Math.abs(m[1] / m[2] - val) <= tol + 1e-12 ? true : indice;
  return APD.nombre(val, tol, indice)(v);
};
/* saisie d'un entier, signe moins typographique accepté */
const entier = (val, indice) => v => APD.nombre(val, 0, indice)(String(v).replace(/−/g, '-'));

/* carte à jouer en (x, y) ; v : valeur R (11 = as) ou lettre ('V', 'D', 'R') ; o = { s, rouge, symbole, dos, sous, cs, ts, k, halo, op } */
function carte(v, x, y, o = {}) {
  const t = typeof v === 'number' ? face(v) : v;
  return `<g ${o.k ? `data-k="${o.k}"` : ''} transform="translate(${x} ${y}) scale(${o.s || 1})" opacity="${o.op ?? 1}">`
    + (o.halo ? `<rect x="-34" y="-46" width="68" height="92" rx="11" fill="${o.halo === true ? '#ffd84d' : o.halo}" opacity=".85"/>` : '')
    + APD.carte(t, { rouge: o.rouge, symbole: o.symbole, dos: o.dos })
    + (o.sous ? T(0, 62, o.sous, gras(o.cs || ENCRE, o.ts || 16)) : '') + '</g>';
}
/* petite carte du sabot (28 × 38) */
const mini = (v, x, y, o = {}) => `<g ${o.k ? `data-k="${o.k}"` : ''} transform="translate(${x} ${y})" opacity="${o.op ?? 1}">`
  + `<rect class="cadre" x="-14" y="-19" width="28" height="38" rx="4" fill="${o.fond || '#fff'}" stroke="${o.trait || ENCRE}" stroke-width="${o.ep || 1.4}" ${o.pointille ? 'stroke-dasharray="3 3"' : ''}/>`
  + T(0, 5, face(v), `font-size="${v === 10 ? 12 : 13}" font-weight="800" fill="${o.ct || ENCRE}"`) + '</g>';
/* le sabot mélangé du notebook : 13 colonnes × 4 rangées ; o.style(i, v) → options de mini */
function grille(x0, y0, o = {}) {
  let h = o.titre ? T(x0 - 14, y0 - 34, o.titre, `font-size="14" font-weight="700" fill="${GRIS}" ${D.MONO}` + debut) : '';
  SABOT.forEach((v, i) => { h += mini(v, x0 + (i % 13) * 34, y0 + Math.floor(i / 13) * 46, o.style ? o.style(i, v) || {} : {}); });
  return h;
}
const SURL = { fond: '#fde7c8', trait: BRUN, ep: 2.2 };          // carte surlignée dans la grille
const tapis = () => '<rect x="8" y="8" width="884" height="384" rx="34" fill="#eaf5ee" stroke="#b9dcc5" stroke-width="2"/>';
const boite = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 14}" fill="${o.fond || '#fff'}" stroke="${o.trait || '#d6deee'}" stroke-width="${o.ep || 2}"/>`;
/* le sabot (la boîte d'où sortent les cartes), en (x, y), avec des lignes de texte dessous */
function boiteSabot(x, y, lignes = []) {
  let h = `<g transform="translate(${x} ${y})"><path d="M-78 -44h128l28 88h-156z" fill="#7c2d12"/><path d="M-66 -34h110l20 64h-130z" fill="${BLEU}" stroke="#bfe3ff" stroke-width="2"/>`
    + '<path d="M-58 -20h106M-58 -6h110M-58 8h114" stroke="#bfe3ff" stroke-width="1.5" opacity=".55"/><rect x="-84" y="40" width="168" height="14" rx="5" fill="#92400e"/></g>';
  lignes.forEach((t, i) => { h += T(x, y + 82 + i * 22, t, i ? gras(GRIS, 15) : gras(ENCRE, 16)); });
  return h;
}
/* pose une carte (svg centré en 0,0) : en `vers`, ou en glissant depuis `de` si anim */
async function glisse(S, svg, de, vers, anim, duree = 420) {
  const g = S.dessine(`<g transform="translate(${(anim ? de : vers).join(' ')})">${svg}</g>`);
  if (!anim) return g;
  await S.tween(duree, k => g.setAttribute('transform', `translate(${de[0] + (vers[0] - de[0]) * k} ${de[1] + (vers[1] - de[1]) * k})`));
  return g;
}
/* barres par valeur de carte (2 à 11) : vals = [[v, y], …] */
function barres(vals, o = {}) {
  const R = APD.repere({ x: o.x ?? 80, y: o.y ?? 60, w: o.w ?? 740, h: o.h ?? 250, de: 1.4, a: 11.6, ymax: o.ymax ?? 0.34,
    grad: VALS.map(v => [v, v === 11 ? '11 (as)' : String(v)]), titre: o.titre ?? 'valeur de la carte' });
  let h = R.svg + R.barres(vals, { couleur: o.couleur || (() => BRUN), largeur: o.largeur ?? 46, k: o.k });
  if (o.etiquette) vals.forEach(([v, p]) => { const t = o.etiquette(v, p); if (t) h += T(R.X(v), R.Y(p) - 9, t, gras(ENCRE, 14)); });
  return { R, svg: h };
}
const PROBA = VALS.map(v => [v, EFF(v) / 52]);
const fr3 = x => x.toFixed(3).replace('.', ',');
/* accolade horizontale au-dessus de [x1, x2], à la hauteur y, avec un texte */
const accolade = (x1, x2, y, t, c = ENCRE) => `<path d="M${x1} ${y + 10}V${y}H${x2}V${y + 10}" fill="none" stroke="${c}" stroke-width="2.5"/>` + T((x1 + x2) / 2, y - 8, t, gras(c, 15));

/* la table de jeu : sabot à gauche, croupier en haut, joueur en bas */
const SAB = [130, 175], SORTIE = [SAB[0] + 64, SAB[1]];
const J = [[430, 300], [496, 300], [562, 300]], C = [[430, 100], [496, 100]];
const decorTable = (S, lignes = ['sabot']) => S.dessine(`<g>${tapis()}${boiteSabot(...SAB, lignes)}${T(372, 106, 'Croupier', gras(ENCRE, 17) + fin)}${T(372, 306, 'Joueur', gras(ENCRE, 17) + fin)}</g>`);
/* la manche du notebook : 1re carte au joueur, 2e au croupier, 3e au joueur (10, 10, 8) ; cachee : carte cachée du croupier */
async function manche(S, anim, { cachee = false, lignes } = {}) {
  decorTable(S, lignes);
  const cartes = [[10, J[0], {}], [10, C[0], { rouge: true, symbole: '♦' }], [8, J[1], { rouge: true }]];
  if (cachee) cartes.push(['', C[1], { dos: true }]);
  for (const [v, p, o] of cartes) await glisse(S, carte(v, 0, 0, o), SORTIE, p, anim);
  const t = S.dessine(`<g>${T(616, 306, '10 + 8 = 18', gras(ENCRE, 20) + debut)}${T(cachee ? 616 : 550, 106, cachee ? '10 + carte cachée' : '10', gras(GRIS, 18) + debut)}</g>`);
  if (anim) await S.apparait(t, 300);
}

/* ---------------- Arbre de probabilités : 1er tirage (A : un 10), puis 2e tirage (B : un 10), sans remise ---------------- */
const NA = { r: [62, 200], A: [290, 112], Ac: [290, 288], AB: [530, 62], AnB: [530, 162], AcB: [530, 238], AcnB: [530, 338] };
const PARENT = { A: 'r', Ac: 'r', AB: 'A', AnB: 'A', AcB: 'Ac', AcnB: 'Ac' };
const BR = { A: '16/52', Ac: '36/52', AB: '15/51', AnB: '36/51', AcB: '16/51', AcnB: '35/51' };
const NOM = { A: 'A : un 10', Ac: sup('A', ' : pas un 10'), AB: 'B : un 10', AnB: sup('B', ' : pas un 10'), AcB: 'B : un 10', AcnB: sup('B', ' : pas un 10') };
const CHEMIN = { AB: ['16/52 × 15/51', '0,0905'], AnB: ['16/52 × 36/51', '0,2172'], AcB: ['36/52 × 16/51', '0,2172'], AcnB: ['36/52 × 35/51', '0,4751'] };
const FEUILLES = ['AB', 'AnB', 'AcB', 'AcnB'];
/* o = { montre: nœuds visibles, cache: branches à « ? », hl: nœuds ou feuilles dont le chemin est surligné,
         prod: feuilles dont on écrit le produit, couleur: { nœud: couleur de l'étiquette de sa branche }, k: feuilles cliquables } */
function arbre(o = {}) {
  const montre = o.montre || ['A', 'Ac', ...FEUILLES], cache = o.cache || [], hl = o.hl || [], prod = o.prod || [], coul = o.couleur || {};
  const allume = n => hl.includes(n) || hl.some(f => PARENT[f] === n);
  let h = T(NA.A[0], 30, '1er tirage', gras(GRIS, 14)) + T(NA.AB[0], 30, '2e tirage', gras(GRIS, 14)) + (prod.length ? T(768, 30, 'chemin', gras(GRIS, 14)) : '');
  for (const n of montre) {
    const p = PARENT[n], [x1, y1] = NA[p], [x2, y2] = NA[n], on = allume(n);
    const xa = p === 'r' ? x1 + 14 : x1 + 72, xb = x2 - (FEUILLES.includes(n) ? 78 : 72), mx = (xa + xb) / 2, my = (y1 + y2) / 2;
    h += `<path d="M${xa} ${y1}L${xb} ${y2}" stroke="${on ? BRUN : '#9aa6bd'}" stroke-width="${on ? 5 : 3}" stroke-linecap="round"/>`
      + `<rect x="${mx - 30}" y="${my - 14}" width="60" height="26" rx="8" fill="#fff" stroke="${on ? BRUN : '#d6deee'}" stroke-width="1.5"/>`
      + T(mx, my + 5, cache.includes(n) ? '?' : BR[n], gras(coul[n] || ENCRE, 15));
  }
  h += `<circle cx="${NA.r[0]}" cy="${NA.r[1]}" r="13" fill="${ENCRE}"/>`;
  for (const n of montre) {
    const [x, y] = NA[n], f = FEUILLES.includes(n), w = f ? 156 : 144, on = allume(n);
    h += `<g ${f && o.k ? `data-k="c${n}"` : ''}><rect class="cadre" x="${x - w / 2}" y="${y - 20}" width="${w}" height="40" rx="12" fill="${on ? '#fff3d6' : '#fff'}" stroke="${on ? BRUN : ENCRE}" stroke-width="${on ? 3 : 2}"/>`
      + T(x, y + 6, NOM[n], gras(ENCRE, 15))
      + (prod.includes(n) ? T(768, y - 3, CHEMIN[n][0], `font-size="14" font-weight="700" fill="${GRIS}"`) + T(768, y + 17, '= ' + CHEMIN[n][1], gras(on ? BRUN : ENCRE, 16)) : '') + '</g>';
  }
  return `<g>${h}</g>`;
}

/* =====================================================================
   Niveau 1 · Le sabot — règles du blackjack, valeur des cartes, jeu et sabot en R (rep, function, sample, set.seed),
   table, probabilité discrète (0 ≤ P ≤ 1, somme 1), estimation par maximum de vraisemblance, prop.table, additionner,
   piège des valeurs non équiprobables, estimation par simulation (fréquence simulée ↔ probabilité exacte).
   S1, étapes 1-2 ; Untitled (6 paquets) ; replicate (Entraînement). R vérifié : sabot et table(sabot) du notebook,
   Px10 = 0.3076923, sum(prop.table(table(jeu))[1:8]) = 0.6153846, [9:10] = 0.3846154 ;
   set.seed(30) ; tirages <- replicate(10000, sample(jeu, 1)) : fréquence des 10 = 0.3154 ;
   mean(tirages[1:n] == 10) = 0.6, 0.32, 0.328, 0.3154 pour n = 10, 100, 1000, 10000.
   ===================================================================== */
/* fréquences simulées : prop.table(table(tirages)), sortie de R */
const SIMU = { 2: 0.0807, 3: 0.0748, 4: 0.0784, 5: 0.0751, 6: 0.0727, 7: 0.0751, 8: 0.0760, 9: 0.0789, 10: 0.3154, 11: 0.0729 };
const FAMILLE = [['2', 2], ['3', 3], ['4', 4], ['5', 5], ['6', 6], ['7', 7], ['8', 8], ['9', 9], ['10', 10], ['V', 10], ['D', 10], ['R', 10], ['A', 11]];

/* probabilités exactes (contour) et fréquences simulées (plein), barre par barre */
const RS = APD.repere({ x: 80, y: 74, w: 740, h: 236, de: 1.4, a: 11.6, ymax: 0.34, grad: VALS.map(v => [v, v === 11 ? '11 (as)' : String(v)]), titre: 'valeur de la carte' });
async function compareSimu(S, anim) {
  let h = RS.svg + `<rect x="96" y="22" width="18" height="18" fill="#fff" stroke="${BRUN}" stroke-width="2.5"/>` + T(122, 37, 'probabilité exacte (4/52 ou 16/52)', `font-size="14" font-weight="700" fill="${ENCRE}"` + debut)
    + `<rect x="420" y="22" width="18" height="18" fill="${BLEU}" opacity=".85"/>` + T(446, 37, 'fréquence simulée (10 000 tirages)', `font-size="14" font-weight="700" fill="${ENCRE}"` + debut);
  VALS.forEach(v => { const x = RS.X(v), ye = RS.Y(EFF(v) / 52); h += `<rect x="${x - 25}" y="${ye}" width="23" height="${RS.base - ye}" fill="#fff" stroke="${BRUN}" stroke-width="2.5"/>`; });
  h += T(RS.X(10) - 14, RS.Y(16 / 52) - 8, '0,308', gras(BRUN, 13) + fin) + T(RS.X(10) + 14, RS.Y(SIMU[10]) - 8, '0,315', gras(BLEU, 13) + debut);
  S.dessine(`<g>${h}</g>`);
  const g = S.dessine(`<g>${VALS.map(v => { const ys = RS.Y(SIMU[v]); return `<rect data-v="${v}" x="${RS.X(v) + 2}" y="${anim ? RS.base : ys}" width="23" height="${anim ? 0 : RS.base - ys}" fill="${BLEU}" opacity=".85"/>`; }).join('')}</g>`);
  if (!anim) return;
  const rs = [...g.querySelectorAll('rect')];
  await S.tween(1000, k => rs.forEach(rc => { const ys = RS.Y(SIMU[rc.getAttribute('data-v')] * k); rc.setAttribute('y', ys); rc.setAttribute('height', RS.base - ys); }));
}
/* la fréquence des 10 au fil des tirages */
const RC = APD.repere({ x: 110, y: 50, w: 600, h: 250, de: 0.5, a: 4.5, ymax: 0.7, grad: [[1, '10'], [2, '100'], [3, '1 000'], [4, '10 000']], titre: 'nombre de tirages' });
const CONV = [[1, 0.6, '0,6'], [2, 0.32, '0,32'], [3, 0.328, '0,328'], [4, 0.3154, '0,3154']];
async function convergence(S, anim) {
  const yv = RC.Y(16 / 52);
  S.dessine(`<g>${RC.svg}<path d="M${RC.X(0.6)} ${yv}H${RC.X(4.4)}" stroke="${BRUN}" stroke-width="3" stroke-dasharray="9 6"/>${T(RC.X(4.4) + 10, yv + 5, '16/52 ≈ 0,308', gras(BRUN, 15) + debut)}${T(RC.X(4.4) + 10, yv + 25, 'probabilité exacte', `font-size="13" fill="${BRUN}"` + debut)}</g>`);
  for (let i = 0; i < CONV.length; i++) {
    const [n, f, t] = CONV[i], x = RC.X(n), y = RC.Y(f);
    const seg = i ? `<path d="M${RC.X(CONV[i - 1][0])} ${RC.Y(CONV[i - 1][1])}L${x} ${y}" stroke="${BLEU}" stroke-width="3"/>` : '';
    const g = S.dessine(`<g>${seg}<circle cx="${x}" cy="${y}" r="9" fill="${BLEU}"/>${T(x, y - 16, t, gras(BLEU, 15))}</g>`);
    if (anim) { await S.apparait(g, 280); await S.pause(200); }
  }
}
/* une barre de longueur 1 découpée en morceaux : [[part, valeur affichée, nom, couleur]] */
const UX = 110, UW = 560;
function barreUnite(y, morceaux, titre) {
  let h = T(UX + 10, y - 34, titre, gras(ENCRE, 15) + debut), x = UX;
  for (const [p, t, nom, c] of morceaux) {
    const w = p * UW;
    h += `<rect x="${x}" y="${y}" width="${w}" height="44" fill="${c}" opacity=".85" stroke="#fff" stroke-width="2"/>` + T(x + w / 2, y + 28, t, gras('#fff', 14)) + T(x + w / 2, y - 8, nom, `font-size="13" font-weight="700" fill="${ENCRE}"`);
    x += w;
  }
  return h;
}

function dossier1(r) {
  let p = H.champ('Paquet', '52 cartes = 13 × 4');
  if (vu(r, 1)) p += H.champ('Règle', 'dépasser 21 = perdu', neuf(r, 1));
  if (vu(r, 2)) p += H.champ('Valeurs', '2 à 11 (as = 11)', neuf(r, 2));
  if (vu(r, 3)) p += H.champ('Sabot', 'set.seed(30), 1 paquet', neuf(r, 3));
  if (vu(r, 4)) p += H.champ('Effectifs', '4 par valeur, 16 pour 10', neuf(r, 4));
  let q = '';
  if (vu(r, 5)) q += H.champ('Probabilité', '0 ≤ P ≤ 1, somme 1', neuf(r, 5));
  if (vu(r, 6)) q += H.champ('P(X = 10)', '16/52 ≈ 0,308', neuf(r, 6)) + H.champ('P(X = 11)', '4/52 ≈ 0,077', neuf(r, 6));
  if (vu(r, 7)) q += H.champ('prop.table', 'somme = 1', neuf(r, 7));
  if (vu(r, 8)) q += H.champ('P(X &lt; 10)', '32/52 ≈ 0,615', neuf(r, 8)) + H.champ('P(X ≥ 10)', '20/52 ≈ 0,385', neuf(r, 8));
  let s = '';
  if (vu(r, 10)) s += H.champ('Fréquence simulée des 10', '0,3154', neuf(r, 10)) + H.champ('Probabilité exacte', '0,3077', neuf(r, 10));
  if (vu(r, 11)) s += H.champ('Après 10 tirages', '0,6', neuf(r, 11)) + H.champ('Après 10 000 tirages', '0,3154', neuf(r, 11));
  return H.env('data', 'Le paquet', 'ce qu\'on modélise', p)
    + (q ? H.env('paquet', 'Les probabilités', 'à la main et en R', q) : '')
    + (s ? H.env('trame', 'La simulation', 'replicate + sample', s) : '')
    + (r.i < 5 ? H.vide('Les probabilités s\'ajouteront ici.') : '');
}

JEU.niveau('m2-n1', {
  panneauTitre: 'Le dossier',
  description: 'Une table de blackjack, le sabot mélangé du notebook, puis les probabilités de chaque valeur de carte',
  astuce: 'Lis « Le cours » avant de répondre. Le dossier, à droite, garde ce que tu as établi. Flèches ← → pour avancer ou reculer.',
  panneau: dossier1,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le cours 2 se joue au <b>blackjack</b> (Black Jack), contre le croupier d'un casino. Les cartes sortent d'un <b>sabot</b>, une boîte où l'on a mélangé un ou plusieurs paquets.
        <p>Le prof modélise ce jeu en <b>R</b>, puis calcule des <b>probabilités</b> en comptant les cartes : quelle chance que la prochaine carte vaille 10 ? Faut-il tirer ou rester ? Le sabot restant est-il favorable ?</p>
        <p>Ta mission dans ce niveau : calculer la <b>probabilité de tirer chaque valeur</b>, à la main sur les cartes et avec le code R du notebook, puis la <b>vérifier en simulant</b> des milliers de tirages.</p>`,
      scene: (S, r) => manche(S, r.anim, { cachee: true }) },

    { titre: 'Les règles du jeu', source: 'S1 · les règles',
      texte: 'Avant de compter, il faut savoir ce qu\'on cherche à éviter.',
      lecon: H.def('But du jeu :', 'avoir une main dont le total est le plus proche possible de <b>21</b>, sans le dépasser. On joue contre le <b>croupier</b>, pas contre les autres joueurs.')
        + `<ul><li>Chaque joueur reçoit <b>deux cartes visibles</b> ; le croupier, une visible et une <b>cachée</b>.</li>
          <li>Le joueur peut <b>tirer</b> une carte, <b>rester</b>, <b>doubler</b> sa mise (il ne reçoit alors qu'une carte de plus) ou <b>séparer</b> une paire.</li>
          <li>Le croupier joue ensuite selon une règle fixe : il tire jusqu'à atteindre au moins <b>17</b>.</li>
          <li>Le joueur gagne s'il est plus proche de 21 que le croupier, <b>perd s'il dépasse 21</b> ; même score : égalité. Un <b>blackjack</b> (21 avec les deux premières cartes) rapporte un gain majoré.</li></ul>`,
      q: { p: 'Tu as 10 et 8 (total 18). Tu tires un 5. Que se passe-t-il ?', colonne: true, o: [
        ['Tu as 23 : tu as dépassé 21, tu perds', true, '18 + 5 = 23 &gt; 21 : tu « sautes » (en anglais, bust). La manche est perdue, quoi que fasse le croupier.'],
        ['Tu as 23 : c\'est plus que le croupier, tu gagnes', false, 'Le but n\'est pas d\'avoir le plus gros total, mais le plus proche de 21 <b>sans le dépasser</b>. À 23, tu as perdu.'],
        ['Rien encore : on attend le jeu du croupier', false, 'Dépasser 21, c\'est perdre tout de suite. Le script d\'entraînement du cours affiche alors « Vous avez sauté (Bust) ! Éliminé. »']] },
      async scene(S, r) {
        decorTable(S);
        S.dessine(`<g>${carte(10, ...J[0])}${carte(8, ...J[1], { rouge: true })}${carte(10, ...C[0], { rouge: true, symbole: '♦' })}${carte('', ...C[1], { dos: true })}</g>`);
        if (!r.repondu) { S.dessine(`<g>${carte('', ...J[2], { dos: true, op: .45 })}${T(616, 306, '18… et si je tire ?', gras(ENCRE, 19) + debut)}</g>`); return; }
        await glisse(S, carte(5, 0, 0), SORTIE, J[2], r.anim);
        const t = S.dessine(`<g>${T(616, 298, '10 + 8 + 5 = 23', gras(ROUGE, 20) + debut)}${T(616, 324, '23 &gt; 21 : sauté', gras(ROUGE, 16) + debut)}${APD.tampon(740, 210, 'PERDU', ROUGE)}</g>`);
        if (r.anim) await S.apparait(t, 300);
      } },

    { titre: 'La valeur des cartes, en R', source: 'S1 · étape 1',
      texte: 'Pour calculer, le prof traduit le paquet en un vecteur de nombres.',
      lecon: '<p>Les cartes de 2 à 10 valent leur chiffre ; les figures (valet V, dame D, roi R) valent <b>10</b> ; l\'as vaut 1 ou 11. La couleur (cœur, carreau…) ne compte pas : seule la <b>valeur</b> compte. Le notebook simplifie : <b>l\'as vaut toujours 11</b>.</p>'
        + APD.r(['valeurs_cartes <- c(2:9, 10, 10, 10, 10, 11)', 'jeu <- rep(valeurs_cartes, 4)   # 4 familles (52 cartes)', 'valeurs_cartes'], [' [1]  2  3  4  5  6  7  8  9 10 10 10 10 11'])
        + '<p><code>2:9</code> est la suite 2, 3, …, 9 ; <code>rep(x, 4)</code> répète le vecteur x quatre fois.</p>',
      q: { p: 'Pourquoi le vecteur valeurs_cartes contient-il quatre fois 10 ?', colonne: true, o: [
        ['Le 10, le valet, la dame et le roi valent tous 10', true, 'Une famille compte 13 cartes : 2 à 9, puis 10, V, D, R (quatre cartes de valeur 10), puis l\'as (11).'],
        ['Pour représenter les 4 familles', false, 'Les 4 familles, c\'est le travail de <code>rep(valeurs_cartes, 4)</code>, qui répète tout le vecteur. valeurs_cartes ne décrit qu\'une famille.'],
        ['Parce que le 10 sort plus souvent, par hasard', false, 'Le hasard n\'y est pour rien : valeurs_cartes décrit une famille de 13 cartes, dont quatre valent 10 (10, valet, dame, roi).']] },
      async scene(S, r) {
        let h = T(450, 52, 'une famille : 13 cartes', gras(GRIS, 15));
        FAMILLE.forEach(([t, v], j) => {
          const dix = v === 10;
          h += carte(t, 72 + j * 63, 130, { s: .92, rouge: j % 2 === 1, symbole: j % 2 ? '♥' : '♠', halo: r.repondu && dix, sous: String(v), cs: r.repondu && dix ? BRUN : ENCRE });
        });
        S.dessine(`<g>${h}</g>`);
        await APD.taper(S, { x: 70, y: 250, w: 760, titre: 'Console R', lignes: ['> valeurs_cartes <- c(2:9, 10, 10, 10, 10, 11)', '> valeurs_cartes', ' [1]  2  3  4  5  6  7  8  9 10 10 10 10 11'] }, r.anim);
      } },

    { titre: 'Le sabot', source: 'S1 · étape 1 · Untitled',
      texte: 'Au casino, on ne tire pas dans un paquet posé sur la table, mais dans un sabot.',
      lecon: '<p>Les cartes sortent d\'un <b>sabot</b>, souvent fait de <b>6 paquets</b>. Une carte sortie ne revient pas tout de suite dans le jeu.</p>'
        + APD.r(['creationSabot <- function(jeu, nb_jeux = 6) {', '  return(rep(jeu, nb_jeux))', '}', 'set.seed(30)                            # en tête du notebook', 'sabot <- sample(creationSabot(jeu, 1))  # un seul paquet, mélangé'])
        + '<p><code>nb_jeux = 6</code> est la valeur par défaut, utilisée si on ne donne pas cet argument. <code>sample</code> mélange le vecteur ; <code>set.seed(30)</code> fixe le hasard : tu retrouves exactement le sabot du prof (la scène). '
        + 'Avec 6 paquets, le sabot a 6 × 52 = 312 cartes : 24 de chaque valeur, 96 de valeur 10 (le petit notebook Untitled fait ce décompte).</p>',
      q: { p: 'Écris l\'appel qui fabrique un sabot de 6 paquets à partir de jeu (sans le mélanger).', saisie: {
        verifier: APD.codeR(['creationSabot(jeu, 6)', 'creationSabot(jeu)', 'creationSabot(jeu, nb_jeux = 6)', 'rep(jeu, 6)'], 'Utilise la fonction creationSabot : d\'abord le paquet, puis le nombre de paquets.'),
        aide: 'fonction(arguments)', essai: 'creationSabot(jeu, 6)',
        ex: '<code>creationSabot(jeu, 6)</code> renvoie <code>rep(jeu, 6)</code> : 312 cartes. Comme nb_jeux vaut 6 par défaut, <code>creationSabot(jeu)</code> donne la même chose. Le notebook, lui, travaille avec un seul paquet : <code>creationSabot(jeu, 1)</code>.' } },
      async scene(S, r) {
        const g = S.dessine(`<g>${grille(70, 120, { titre: 'sabot   # 52 cartes, set.seed(30)' })}</g>`);
        S.dessine(`<g>${boiteSabot(700, 130, ['sabot du notebook', '1 paquet : 52 cartes'])}</g>`);
        if (r.anim && !r.repondu) await S.apparait(g, 600);
        if (!r.repondu) return;
        const t = S.dessine(`<g>${boite(560, 285, 290, 76, { fond: '#fff3d6', trait: BRUN })}${T(705, 315, 'creationSabot(jeu, 6) : 312 cartes', gras(BRUN, 15))}${T(705, 341, '24 par valeur, 96 de valeur 10', `font-size="14" font-weight="700" fill="${ENCRE}"`)}</g>`);
        if (r.anim) await S.apparait(t, 400);
      } },

    { titre: 'Compter avec table', source: 'S1 · étapes 1-2',
      texte: 'Combien de cartes de chaque valeur y a-t-il dans le sabot ? R les compte pour nous.',
      lecon: APD.r(['table(sabot)'], ['sabot', ' 2  3  4  5  6  7  8  9 10 11 ', ' 4  4  4  4  4  4  4  4 16  4 '])
        + '<p><code>table</code> compte combien de fois chaque valeur apparaît : 1re ligne, les valeurs ; 2e ligne, les <b>effectifs</b>. Mélanger ne change pas les effectifs : <code>table(jeu)</code> donne le même tableau, et <code>sum(table(jeu))</code> vaut 52.</p>',
      q: { p: 'Dans cette sortie, combien de cartes valent 10 ? (tu peux cliquer sur une barre)', o: [
        ['16', true, 'Sous la valeur 10, l\'effectif est 16 : quatre cartes de valeur 10 par famille (10, valet, dame, roi), fois 4 familles.', 'eff16'],
        ['4', false, '4 est l\'effectif de chacune des autres valeurs (2 à 9, et l\'as). Regarde la colonne 10.', 'eff4'],
        ['10', false, '10 est la valeur, dans la 1re ligne. Le nombre de cartes est dans la 2e ligne, juste en dessous.']] },
      async scene(S, r) {
        const b = barres(VALS.map(v => [v, EFF(v)]), { ymax: 17, couleur: v => r.repondu && v === 10 ? BRUN : '#e0a96b', k: v => v === 10 ? 'eff16' : 'eff4',
          etiquette: r.repondu ? (v, n) => String(n) : null, titre: 'valeur de la carte' });
        const g = S.dessine(`<g>${T(80, 34, 'table(sabot) : effectif de chaque valeur', `font-size="15" font-weight="700" fill="${GRIS}" ${D.MONO}` + debut)}${b.svg}</g>`);
        if (r.repondu && r.anim) await S.apparait(g, 300);
      } },

    { titre: 'Probabilité discrète', source: 'S1 · étape 2',
      texte: 'Une probabilité, au sens du cours, est un nombre qui respecte deux règles.',
      lecon: H.def('Univers Ω :', 'l\'ensemble de tous les résultats possibles. En tirant une carte : les valeurs 2, 3, …, 11.')
        + H.def('Événement :', 'ce dont on demande la probabilité. On note <b>X</b> la valeur de la carte tirée : « la carte vaut 10 » s\'écrit X = 10.')
        + H.def('Probabilité discrète :', 'elle associe à chaque événement E un nombre P(E) compris entre 0 et 1,')
        + APD.f('0 ≤ P(E) ≤ 1')
        + '<p>de sorte que la somme des probabilités de tous les résultats possibles vaille 1 :</p>'
        + APD.f('∑<sub>E ∈ Ω</sub> P(E) = 1'),
      q: { p: 'Un camarade propose : P(X ≤ 9) = 0,6 ; P(X = 10) = 0,4 ; P(X = 11) = 0,1. Est-ce une probabilité ?', colonne: true, o: [
        ['Non : ces trois cas couvrent tous les résultats, et leur somme fait 1,1', true, '0,6 + 0,4 + 0,1 = 1,1 &gt; 1. Chaque nombre est entre 0 et 1, mais la somme sur tous les résultats doit valoir exactement 1. Les vraies valeurs : 32/52 + 16/52 + 4/52 = 1.'],
        ['Oui : chaque nombre est entre 0 et 1', false, 'C\'est la première règle seulement. Il faut aussi que la somme sur tous les résultats vaille 1 : ici 0,6 + 0,4 + 0,1 = 1,1.'],
        ['On ne peut pas savoir sans R', false, 'Les deux règles se vérifient de tête : chaque nombre entre 0 et 1, et une somme égale à 1. Ici, la somme fait 1,1.']] },
      async scene(S, r) {
        const fixe = `<path d="M${UX} 250V60M${UX + UW} 250V60" stroke="${GRIS}" stroke-width="2" stroke-dasharray="5 5"/>${T(UX, 272, '0', gras(GRIS, 15))}${T(UX + UW, 272, '1', gras(GRIS, 15))}`;
        const prop = barreUnite(110, [[0.6, '0,6', 'X ≤ 9', '#7c89a8'], [0.4, '0,4', 'X = 10', '#7c89a8'], [0.1, '0,1', 'X = 11', ROUGE]], 'la proposition du camarade');
        S.dessine(`<g>${fixe}${prop}${r.repondu ? T(UX + 1.1 * UW + 12, 138, 'somme 1,1 &gt; 1', gras(ROUGE, 15) + debut) : ''}</g>`);
        if (!r.repondu) return;
        const g = S.dessine(`<g>${barreUnite(210, [[32 / 52, '32/52', 'X ≤ 9', VERT], [16 / 52, '16/52', 'X = 10', BRUN], [4 / 52, '4/52', 'X = 11', BLEU]], 'les vraies probabilités')}${T(UX + UW + 14, 238, 'somme = 1', gras(VERT, 15) + debut)}</g>`);
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Estimer une probabilité', source: 'S1 · étape 2',
      texte: 'Comment obtenir P(X = 10) ? En comptant les cartes.',
      lecon: H.def('Estimation :', 'la probabilité d\'un événement E s\'estime par le rapport entre le <b>nombre de cas où E est observé</b> et le <b>nombre total de cas possibles</b>. Le cours appelle cette méthode l\'<b>estimation par maximum de vraisemblance</b>.')
        + APD.f(`P(X = 10) = ${frac('16', '52')} ≈ 0,308`)
        + APD.r(['Px10 = table(jeu)[9] / sum(table(jeu))', 'Px10'], ['       10 ', '0.3076923 '])
        + '<p><code>table(jeu)[9]</code> : la 9e case du tableau, celle de la valeur 10 (les cases vont de la valeur 2 à la valeur 11). R recopie le nom de la case, « 10 », au-dessus du résultat.</p>',
      q: { p: 'Calcule à la main P(X = 11), la probabilité de tirer un as.', saisie: {
        verifier: proba(4 / 52, 0.0006, 'Compte les as du paquet, puis divise par le nombre total de cartes.'), aide: 'un nombre ou une fraction, par exemple 0,5 ou 1/2', essai: '4/52',
        ex: '4 as sur 52 cartes : 4/52 ≈ 0,077. En R : <code>table(jeu)[10] / sum(table(jeu))</code>, car l\'as (11) est dans la 10e case.' } },
      async scene(S, r) {
        S.dessine(`<g>${grille(60, 120, { titre: 'les 52 cartes', style: (i, v) => v === 10 ? SURL : r.repondu && v === 11 ? { fond: '#dbe7ff', trait: BLEU, ep: 2.2 } : {} })}</g>`);
        S.dessine(`<g>${T(690, 130, 'P(X = 10)', gras(BRUN, 18))}${T(690, 162, '16 cartes / 52 ≈ 0,308', gras(ENCRE, 17))}</g>`);
        if (!r.repondu) return;
        const g = S.dessine(`<g>${T(690, 236, 'P(X = 11)', gras(BLEU, 18))}${T(690, 268, '4 as / 52 ≈ 0,077', gras(ENCRE, 17))}</g>`);
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Toutes les probabilités d\'un coup', source: 'S1 · étape 2',
      texte: 'Plutôt que de calculer valeur par valeur, R peut tout faire en une ligne.',
      lecon: '<p><code>prop.table</code> divise chaque effectif par le total : c\'est <code>table(jeu) / sum(table(jeu))</code>.</p>'
        + APD.r(['prop.table(table(jeu))'], ['jeu', '         2          3          4          5          6          7          8 ', '0.07692308 0.07692308 0.07692308 0.07692308 0.07692308 0.07692308 0.07692308 ', '         9         10         11 ', '0.07692308 0.30769231 0.07692308 '])
        + APD.r(['sum(prop.table(table(jeu)))'], ['[1] 1'])
        + '<p>La somme fait 1 : c\'est la 2e règle d\'une probabilité discrète.</p>',
      q: { p: 'Écris l\'appel R qui donne d\'un coup la probabilité de chaque valeur du paquet jeu.', saisie: {
        verifier: APD.codeR(['prop.table(table(jeu))', 'table(jeu) / sum(table(jeu))'], 'Deux fonctions emboîtées : on compte avec table, puis prop.table change les effectifs en proportions.'),
        aide: 'fonction(fonction(jeu))', essai: 'prop.table(table(jeu))',
        ex: '<code>prop.table(table(jeu))</code> : 4/52 ≈ 0,0769 pour chaque valeur, sauf 16/52 ≈ 0,3077 pour la valeur 10.' } },
      async scene(S, r) {
        const b = barres(PROBA, { couleur: () => BRUN, etiquette: (v, p) => fr3(p) });
        S.dessine(`<g>${T(80, 34, 'prop.table(table(jeu))', `font-size="15" font-weight="700" fill="${GRIS}" ${D.MONO}` + debut)}${b.svg}</g>`);
        if (!r.repondu) return;
        const g = S.dessine(`<g>${boite(330, 110, 220, 56, { fond: '#e3f6ec', trait: VERT })}${T(440, 145, 'somme des barres = 1', gras(VERT, 17))}</g>`);
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Additionner des probabilités', source: 'S1 · étape 2 (exercice)',
      texte: 'Et pour un événement qui regroupe plusieurs valeurs ?',
      lecon: '<p>Pour un événement qui regroupe <b>plusieurs valeurs</b>, on <b>additionne</b> leurs probabilités. Carte de valeur inférieure à 10 : les valeurs 2 à 9, soit les cases 1 à 8 du tableau.</p>'
        + APD.f(`P(X &lt; 10) = 8 × ${frac('4', '52')} = ${frac('32', '52')} ≈ 0,615`)
        + APD.r(['sum(prop.table(table(jeu))[1:8])'], ['[1] 0.6153846']),
      q: { p: 'Que vaut P(X ≥ 10), la probabilité de tirer un 10 ou un as ?', saisie: {
        verifier: proba(20 / 52, 0.001, 'Additionne la probabilité de la valeur 10 et celle de l\'as.'), aide: 'un nombre ou une fraction', essai: '0,385',
        ex: '16/52 + 4/52 = 20/52 ≈ 0,385. C\'est aussi 1 − 0,615 : une carte vaut soit moins de 10, soit 10 ou plus. En R : <code>sum(prop.table(table(jeu))[9:10])</code>.' } },
      async scene(S, r) {
        const b = barres(PROBA, { couleur: v => v <= 9 ? VERT : r.repondu ? BRUN : '#c9d1e0' });
        const R = b.R;
        let h = b.svg + accolade(R.X(2) - 24, R.X(9) + 24, R.Y(4 / 52) - 30, '[1:8] : 32/52 ≈ 0,615', VERT);
        if (r.repondu) h += accolade(R.X(10) - 24, R.X(11) + 24, R.Y(16 / 52) - 26, '[9:10] : 20/52 ≈ 0,385', BRUN);
        const g = S.dessine(`<g>${h}</g>`);
        if (r.repondu && r.anim) await S.apparait(g, 300);
      } },

    { titre: 'Le piège : compter en cartes', source: 'S1 · étape 2',
      texte: 'Une erreur fréquente consiste à compter les valeurs au lieu des cartes.',
      lecon: '<p>Il y a <b>10 valeurs</b> différentes (2 à 11), mais elles ne pèsent pas pareil : la valeur 10 a 16 cartes, chacune des autres en a 4. Les valeurs ne sont <b>pas équiprobables</b> (elles n\'ont pas toutes la même probabilité).</p>'
        + H.def('Règle :', 'une probabilité se compte <b>en cartes</b>, pas en valeurs.'),
      q: { p: 'Un camarade dit : « il y a 10 valeurs possibles, donc P(X = 10) = 1/10 ». Qu\'en penses-tu ?', colonne: true, o: [
        ['C\'est faux : 16 cartes sur 52 valent 10, donc P(X = 10) ≈ 0,308', true, 'On compte les cas possibles en cartes : 52 cartes, dont 16 de valeur 10. Le 1/10 suppose des valeurs équiprobables, ce qui est faux ici.'],
        ['C\'est juste : chaque valeur a une chance sur dix', false, 'Ce serait vrai si chaque valeur avait le même nombre de cartes. Or la valeur 10 en a 16, quatre fois plus que les autres.'],
        ['C\'est faux : P(X = 10) = 4/52', false, '4/52 est la probabilité d\'une valeur ordinaire (un 7, par exemple). Pour la valeur 10, les figures comptent aussi : 16/52.']] },
      async scene(S, r) {
        const b = barres(PROBA, { couleur: () => BRUN, etiquette: (v, p) => v === 10 ? '0,308' : '' }), R = b.R, y = R.Y(0.1);
        S.dessine(`<g>${b.svg}<path d="M${R.X(1.5)} ${y}H${R.X(11.5)}" stroke="${ROUGE}" stroke-width="3" stroke-dasharray="9 6"/>${T(R.X(1.6), y - 10, '1/10 par valeur : faux', gras(ROUGE, 15) + debut)}</g>`);
        if (!r.repondu) return;
        const g = S.dessine(APD.tampon(400, 110, 'EN CARTES, PAS EN VALEURS', VERT));
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Estimer en simulant', source: 'S1 · étape 2 · Entraînement',
      texte: 'Le rapport « cas observés / cas possibles » marche aussi avec des tirages au hasard. R peut en faire des milliers.',
      lecon: '<p>On tire beaucoup de cartes, en remettant chaque fois le paquet complet, et on compte la <b>proportion</b> de 10. R <b>simule</b> ces tirages :</p>'
        + APD.r(['set.seed(30)', 'tirages <- replicate(10000, sample(jeu, 1))   # 10 000 tirages d\'une carte', 'table(tirages)[9] / sum(table(tirages))      # proportion de 10'], ['    10 ', '0.3154 '])
        + '<p><code>sample(jeu, 1)</code> tire une carte au hasard dans le paquet ; <code>replicate(n, …)</code> répète ce tirage n fois (le script d\'entraînement l\'emploie pour assembler son sabot). On obtient une <b>fréquence simulée</b>, 0,3154, à comparer à la <b>probabilité exacte</b> 16/52 ≈ 0,3077 (la scène compare toutes les valeurs).</p>',
      q: { p: 'Pourquoi la fréquence simulée (0,3154) n\'est-elle pas exactement égale à 16/52 ?', colonne: true, o: [
        ['Les tirages sont aléatoires : la fréquence fluctue autour de la probabilité', true, 'Sur 10 000 tirages, on a obtenu 3 154 dix, pour environ 3 077 « attendus » : un petit écart dû au hasard. Les barres bleues collent aux barres exactes sans les égaler.'],
        ['R s\'est trompé dans le calcul', false, 'R compte exactement les tirages obtenus. C\'est le hasard des tirages qui fait varier la fréquence, pas le calcul.'],
        ['La vraie probabilité est 0,3154', false, 'La probabilité exacte se compte sur le paquet : 16 cartes sur 52, soit 0,3077. 0,3154 est la fréquence observée sur ces 10 000 tirages-là ; avec un autre set.seed, on obtiendrait un autre nombre.']] },
      scene: (S, r) => compareSimu(S, r.anim) },

    { titre: 'Plus on tire, plus on s\'approche', source: 'S1 · étape 2 · S8',
      texte: 'Combien de tirages faut-il pour une bonne estimation ? Regardons la fréquence au fil des mêmes tirages.',
      lecon: APD.r(['mean(tirages[1:10] == 10)      # les 10 premiers tirages', 'mean(tirages[1:100] == 10)', 'mean(tirages[1:1000] == 10)', 'mean(tirages == 10)            # les 10 000'], ['[1] 0.6', '[1] 0.32', '[1] 0.328', '[1] 0.3154'])
        + '<p><code>tirages[1:10] == 10</code> vaut TRUE pour chaque 10 ; la moyenne (<code>mean</code>) d\'un vecteur de TRUE et FALSE est la proportion de TRUE (le notebook des tests multiples l\'emploie aussi pour estimer une probabilité). '
        + 'Avec <b>peu</b> de tirages, la fréquence varie beaucoup ; avec <b>beaucoup</b>, elle se rapproche de la probabilité exacte, 0,308.</p>',
      q: { p: 'Après les 10 premiers tirages, 6 sont des 10 (fréquence 0,6). Que peut-on en conclure ?', colonne: true, o: [
        ['Rien de solide : 10 tirages, c\'est trop peu, la fréquence varie beaucoup', true, 'Avec 100 tirages, on tombe déjà à 0,32 ; avec 10 000, à 0,3154. Une estimation par simulation demande beaucoup de tirages.'],
        ['Que P(X = 10) vaut 0,6', false, 'La probabilité exacte se compte sur le paquet : 16/52 ≈ 0,308. 0,6 est la fréquence d\'un tout petit échantillon de 10 tirages.'],
        ['Que le paquet est truqué', false, 'Le paquet est le jeu de 52 cartes, avec 16 dix. Sur 10 tirages seulement, obtenir 6 dix arrive par hasard ; la fréquence redescend vers 0,308 quand on tire davantage.']] },
      scene: (S, r) => convergence(S, r.anim && r.repondu) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais calculer, en comptant les cartes, la probabilité de chaque valeur, et la vérifier en simulant.'
        + H.cle('une <b>probabilité discrète</b> donne à chaque événement un nombre entre 0 et 1, et la somme sur tous les résultats vaut 1. '
          + 'On l\'estime par <b>cas observés / cas possibles</b> (maximum de vraisemblance) : P(X = 10) = 16/52 ≈ 0,308, en R <code>table(jeu)[9] / sum(table(jeu))</code> ou <code>prop.table(table(jeu))</code>. '
          + 'Pour un événement à plusieurs valeurs, on <b>additionne</b>. On compte <b>en cartes</b>, pas en valeurs. Une <b>simulation</b> donne une fréquence proche de la probabilité, d\'autant plus proche qu\'on tire beaucoup.'),
      scene: S => compareSimu(S, false) }
  ]
});

/* =====================================================================
   Niveau 2 · Avec ou sans remise — événements A, B, A ∩ B ; tirage avec remise, indépendance, produit ;
   exercice 2 ; tirage sans remise, dépendance ; probabilité conditionnelle P(B | A) ; P(A ∩ B) = P(B | A) P(A) ;
   actuSabot ; avec contre sans ; contrôle par simulation ; piège P(A | B) ≠ P(B | A) ; exercice 3 (match).
   S1, étape 2. R vérifié : Px10 * Px10 = 0.09467456 ; exercice 2 = 0.1656805 ; P_BsA = 0.2941176, P_AB = 0.09049774 ;
   exercice 3 = 0.04675716 (match(11, sabot_t1) = 4) ; simulation set.seed(30), 100 000 essais : 0.09548 et 0.09073.
   ===================================================================== */
const SAB2 = [140, 160], P1 = [450, 170], P2 = [650, 170];
const decor2 = (S, lignes) => S.dessine(`<g>${tapis()}${boiteSabot(...SAB2, lignes)}${T(P1[0], 104, '1er tirage', gras(GRIS, 15))}${T(P2[0], 104, '2e tirage', gras(GRIS, 15))}</g>`);
const SORTIE2 = [SAB2[0] + 64, SAB2[1]];
/* le carré unité : A prend 16/52 de la largeur, B 16/52 de la hauteur */
function carre(o = {}) {
  const x = 120, y = 70, c = 270, a = 16 / 52 * c;
  return `<g><rect x="${x}" y="${y}" width="${c}" height="${c}" fill="#fff" stroke="${ENCRE}" stroke-width="2.5"/>`
    + `<rect x="${x}" y="${y}" width="${a}" height="${c}" fill="${BRUN}" opacity=".18"/><rect x="${x}" y="${y}" width="${c}" height="${a}" fill="${BLEU}" opacity=".16"/>`
    + `<rect x="${x}" y="${y}" width="${a}" height="${a}" fill="${BRUN}" opacity="${o.hl ? .85 : .45}" stroke="${BRUN}" stroke-width="2.5"/>`
    + T(x + a / 2, y - 12, 'A : 16/52', gras(BRUN, 15)) + T(x - 10, y + a / 2 + 5, 'B : 16/52', gras(BLEU, 15) + fin)
    + T(x + c / 2, y + c + 28, 'tous les cas : 1', `font-size="14" font-weight="700" fill="${GRIS}"`)
    + (o.hl ? T(x + a / 2, y + a / 2 + 5, 'A ∩ B', gras('#fff', 14)) : '') + '</g>';
}
/* barres verticales : [[libellé, valeur exacte, valeur simulée ou null], …] */
function avecSans(sim, anim) {
  const R = APD.repere({ x: 160, y: 50, w: 580, h: 260, de: 0.4, a: 2.6, ymax: 0.1, grad: [[1, 'avec remise'], [2, 'sans remise']], titre: '' });
  const L = [[1, 16 / 52 * 16 / 52, 0.09548, '16/52 × 16/52', '0,0947', '0,0955'], [2, 15 / 51 * 16 / 52, 0.09073, '15/51 × 16/52', '0,0905', '0,0907']];
  let h = R.svg;
  for (const [i, pe, ps, f, te, ts] of L) {
    const x = R.X(i), ye = R.Y(pe), dx = sim ? 32 : 0;
    h += `<rect x="${x - 55 - dx}" y="${ye}" width="${sim ? 62 : 110}" height="${R.base - ye}" fill="${sim ? '#fff' : BRUN}" stroke="${BRUN}" stroke-width="2.5" ${sim ? '' : 'opacity=".85"'}/>`
      + T(x - dx - (sim ? 24 : 0), ye - 10, te, gras(BRUN, 16)) + T(x, R.base - 20, sim ? '' : f, gras('#fff', 14));
    if (sim) { const ys = R.Y(ps); h += `<rect x="${x + 8}" y="${ys}" width="62" height="${R.base - ys}" fill="${BLEU}" opacity=".85"/>` + T(x + 39, ys - 10, ts, gras(BLEU, 16)); }
  }
  if (sim) h += `<rect x="560" y="22" width="16" height="16" fill="#fff" stroke="${BRUN}" stroke-width="2.5"/>${T(582, 36, 'exacte', `font-size="14" font-weight="700" fill="${ENCRE}"` + debut)}<rect x="660" y="22" width="16" height="16" fill="${BLEU}"/>${T(682, 36, 'simulée (100 000)', `font-size="14" font-weight="700" fill="${ENCRE}"` + debut)}`;
  else h += T(160, 30, 'P(deux 10 de suite)', gras(ENCRE, 16) + debut);
  return h;
}
/* les 20 cartes de valeur ≥ 10 (B) et, dedans, les 4 as (A) */
function venn(r) {
  let h = T(162, 80, 'les 32 autres cartes', gras(GRIS, 15));
  [2, 3, 4, 5, 6, 7, 8, 9].forEach((v, j) => { for (let k = 0; k < 4; k++) h += mini(v, 58 + j * 30, 120 + k * 46, { op: .55 }); });
  h += `<g data-k="zB"><rect class="cadre" x="300" y="44" width="570" height="300" rx="22" fill="#fff6e8" stroke="${BRUN}" stroke-width="3"/>${T(450, 76, 'B : valeur ≥ 10 (20 cartes)', gras(BRUN, 16))}`;
  for (let k = 0; k < 16; k++) h += mini(10, 360 + (k % 4) * 40, 120 + Math.floor(k / 4) * 50);
  h += '</g>';
  h += `<g data-k="zA"><rect class="cadre" x="600" y="100" width="230" height="200" rx="18" fill="#e9f0ff" stroke="${BLEU}" stroke-width="3"/>${T(715, 130, 'A : un as (4 cartes)', gras(BLEU, 15))}`;
  [[680, 180], [750, 180], [680, 240], [750, 240]].forEach(([x, y]) => { h += mini(11, x, y, { trait: BLEU, ep: 2 }); });
  h += '</g>';
  if (r.repondu) h += T(715, 326, 'P(B | A) = 4/4 = 1', gras(BLEU, 16)) + T(450, 366, 'P(A | B) = 4/20 = 0,2', gras(BRUN, 16));
  return h;
}

function dossier2(r) {
  let e = H.champ('A', '10 au 1er tirage') + H.champ('B', '10 au 2e tirage');
  if (vu(r, 1)) e += H.champ('A ∩ B', 'deux 10 de suite', neuf(r, 1));
  let a = '';
  if (vu(r, 2)) a += H.champ('P(10 au 2e)', '16/52, inchangée', neuf(r, 2));
  if (vu(r, 3)) a += H.champ('P(A ∩ B)', '16/52 × 16/52 ≈ 0,0947', neuf(r, 3));
  if (vu(r, 4)) a += H.champ('X ≤ 5 puis X &gt; 7', '≈ 0,166', neuf(r, 4));
  let s = '';
  if (vu(r, 5)) s += H.champ('Paquet du 2e tirage', '51 cartes, 15 dix', neuf(r, 5));
  if (vu(r, 6)) s += H.champ('P(B | A)', '15/51 ≈ 0,294', neuf(r, 6));
  if (vu(r, 7)) s += H.champ('P(A ∩ B)', '15/51 × 16/52 ≈ 0,0905', neuf(r, 7));
  if (vu(r, 10)) s += H.champ('Simulation (100 000)', 'avec 0,0955 · sans 0,0907', neuf(r, 10));
  if (vu(r, 12)) s += H.champ('As puis X &gt; 6', '4/52 × 31/51 ≈ 0,0468', neuf(r, 12));
  return H.env('data', 'Les événements', 'deux tirages successifs', e)
    + (a ? H.env('paquet', 'Avec remise', 'indépendants', a) : '')
    + (s ? H.env('trame', 'Sans remise', 'dépendants', s) : '')
    + (r.i < 2 ? H.vide('Les calculs avec et sans remise s\'ajouteront ici.') : '');
}

JEU.niveau('m2-n2', {
  panneauTitre: 'Le dossier',
  description: 'Le sabot et deux tirages successifs : la première carte revient dans le sabot, ou reste sur la table',
  astuce: 'Lis « Le cours » avant de répondre. Le dossier garde les probabilités calculées. Flèches ← → pour avancer ou reculer.',
  panneau: dossier2,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Au niveau 1, on tirait <b>une</b> carte. On en tire maintenant <b>deux</b>, l'une après l'autre. Quelle est la probabilité d'obtenir <b>deux 10 de suite</b> ?
        <p>Tout dépend d'une question : la première carte <b>revient-elle</b> dans le paquet avant le second tirage ? Au vrai blackjack, non : une carte sortie ne revient pas tout de suite.</p>
        <p>Ta mission : calculer cette probabilité <b>avec remise</b>, puis <b>sans remise</b>, à la main et avec le code R du notebook, et maîtriser la notion clé de l'examen : la <b>probabilité conditionnelle</b>.</p>`,
      async scene(S, r) {
        decor2(S, ['52 cartes', 'dont 16 de valeur 10']);
        await glisse(S, carte(10, 0, 0), SORTIE2, P1, r.anim);
        await glisse(S, carte(10, 0, 0, { rouge: true, symbole: '♥' }), SORTIE2, P2, r.anim);
        const g = S.dessine(`<g>${T(550, 280, 'P(deux 10 de suite) = ?', gras(ENCRE, 20))}<path d="M${P1[0]} 214C${P1[0]} 300 ${SAB2[0] + 110} 300 ${SAB2[0] + 100} 236" fill="none" stroke="${GRIS}" stroke-width="2.5" stroke-dasharray="7 6"/>${T(300, 318, 'la 1re carte revient-elle ?', gras(GRIS, 15))}</g>`);
        if (r.anim) await S.apparait(g, 300);
      } },

    { titre: 'Deux événements', source: 'S1 · étape 2 (intersection d\'événements)',
      texte: 'Pour calculer, il faut d\'abord nommer ce dont on parle.',
      lecon: '<p>On tire deux cartes l\'une après l\'autre. Le notebook pose :</p>'
        + H.def('A :', '« tirer une carte de valeur 10 au <b>premier</b> tirage » ;')
        + H.def('B :', '« tirer une carte de valeur 10 au <b>deuxième</b> tirage ».')
        + H.def('A ∩ B', '(« A inter B ») : les deux événements se réalisent, ici <b>deux 10 de suite</b>.'),
      q: { p: 'Le 1er tirage donne un 10, le 2e un 7. Qu\'est-ce qui s\'est réalisé ?', o: [
        ['A seulement', true, 'A (un 10 au 1er tirage) : oui. B (un 10 au 2e) : non, c\'est un 7. A ∩ B demande les deux : non.'],
        ['A et B', false, 'B demande un 10 au <b>deuxième</b> tirage ; on a eu un 7.'],
        ['A ∩ B', false, 'A ∩ B veut dire « A et B » : deux 10 de suite. Le 2e tirage a donné un 7, donc A ∩ B ne s\'est pas réalisé.']] },
      async scene(S, r) {
        decor2(S, ['52 cartes']);
        S.dessine(`<g>${carte(10, ...P1)}${carte(7, ...P2, { rouge: true, symbole: '♦' })}</g>`);
        if (!r.repondu) return;
        const g = S.dessine(`<g>${T(P1[0], 268, 'A : oui', gras(VERT, 18))}${T(P2[0], 268, 'B : non', gras(ROUGE, 18))}${T(550, 316, 'A ∩ B : non', gras(ROUGE, 18))}</g>`);
        if (r.anim) await S.apparait(g, 300);
      } },

    { titre: 'Tirage avec remise', source: 'S1 · étape 2 (cas indépendant)',
      texte: 'Premier cas : on remet la carte dans le paquet avant de tirer la suivante.',
      lecon: H.def('Tirage avec remise :', 'la carte tirée est <b>remise dans le jeu</b> avant le tirage suivant. La probabilité de chaque valeur reste la même à chaque tirage.')
        + '<p>Le premier tirage ne change donc rien au second : les événements sont dits <b>indépendants</b>.</p>',
      q: { p: 'Avec remise, on vient de tirer un 10. Quelle est la probabilité de tirer un 10 au 2e tirage ?', o: [
        ['16/52', true, 'Le 10 est revenu dans le paquet : il y a de nouveau 52 cartes, dont 16 de valeur 10. Rien n\'a changé.'],
        ['15/51', false, '15/51 correspondrait à un paquet <b>sans</b> le premier 10. Avec remise, il est revenu : 16/52.'],
        ['16/51', false, 'Avec remise, le paquet a toujours 52 cartes, pas 51 : 16/52.']] },
      async scene(S, r) {
        decor2(S, ['52 cartes', 'dont 16 de valeur 10']);
        S.dessine(`<g><path d="M${P1[0] - 10} 214C${P1[0] - 20} 300 ${SAB2[0] + 110} 300 ${SAB2[0] + 100} 236" fill="none" stroke="${VERT}" stroke-width="3" stroke-dasharray="7 6"/>${T(300, 318, 'remise dans le sabot', gras(VERT, 15))}${carte('', ...P2, { dos: true, op: .6 })}</g>`);
        if (!r.repondu) { S.dessine(carte(10, ...P1)); return; }
        await glisse(S, carte(10, 0, 0, { op: r.anim ? 1 : .35 }), P1, r.anim ? SORTIE2 : P1, r.anim, 600);
        const g = S.dessine(`<g>${T(P2[0], 268, 'P(10 au 2e) = 16/52', gras(BRUN, 18))}</g>`);
        if (r.anim) await S.apparait(g, 300);
      } },

    { titre: 'Indépendance : un produit', source: 'S1 · étape 2 (intersection d\'événements)',
      texte: 'Avec remise, comment calculer la probabilité de deux 10 de suite ?',
      lecon: H.def('Événements indépendants :', 'la probabilité que les deux se réalisent est le <b>produit</b> de leurs probabilités.')
        + APD.f('P(A ∩ B) = P(A) × P(B)')
        + '<p><b>Pourquoi un produit ?</b> Sur toutes les fois où A se produit, B se produit dans la même proportion que d\'habitude, puisque rien n\'a changé dans le jeu : on prend une <b>proportion d\'une proportion</b>. '
        + 'Dans le carré de la scène, A occupe 16/52 de la largeur, B 16/52 de la hauteur : A ∩ B est le petit rectangle du coin.</p>',
      q: { p: 'Calcule P(A ∩ B) avec remise : deux 10 de suite.', saisie: {
        verifier: proba(16 / 52 * 16 / 52, 0.0006, 'Multiplie P(A) = 16/52 par P(B) = 16/52.'), aide: 'un nombre ou une fraction', essai: '0,0947',
        ex: '16/52 × 16/52 ≈ 0,0947 : un peu moins d\'une fois sur dix. En R, le notebook écrit <code>Px10 * Px10</code> (la console).' } },
      async scene(S, r) {
        S.dessine(carre({ hl: r.repondu }));
        if (!r.repondu) return;
        await APD.taper(S, { x: 470, y: 110, w: 380, titre: 'Console R', lignes: ['> Px10 * Px10', '        10 ', '0.09467456 '] }, r.anim);
      } },

    { titre: 'Un deuxième exemple', source: 'S1 · étape 2 (exercice 2)',
      texte: 'Le notebook propose un exercice du même type, avec des groupes de valeurs.',
      lecon: '<p>Avec remise : une carte de valeur <b>5 ou moins</b> (valeurs 2 à 5, cases 1 à 4), puis une carte de valeur <b>supérieure à 7</b> (valeurs 8 à 11, cases 7 à 10). Les tirages sont indépendants : on multiplie.</p>'
        + APD.f(`${frac('16', '52')} × ${frac('28', '52')} ≈ 0,166`)
        + APD.r(['sum(prop.table(table(jeu))[1:4]) * sum(prop.table(table(jeu))[7:10])'], ['[1] 0.1656805'])
        + '<p>Chaque facteur additionne des cases (niveau 1) ; puis on multiplie les deux.</p>',
      q: { p: 'Écris le calcul R de P(X ≤ 5) seul, comme dans le notebook.', saisie: {
        verifier: APD.codeR(['sum(prop.table(table(jeu))[1:4])', 'sum(table(jeu)[1:4]) / sum(table(jeu))'], 'On additionne avec sum les cases 1 à 4 de prop.table(table(jeu)) : les valeurs 2, 3, 4 et 5.'),
        aide: 'sum(…)', essai: 'sum(prop.table(table(jeu))[1:4])',
        ex: '<code>sum(prop.table(table(jeu))[1:4])</code> vaut 16/52 ≈ 0,308 : 4 valeurs de 4 cartes. Pour « supérieure à 7 » : <code>sum(prop.table(table(jeu))[7:10])</code> = 28/52 ≈ 0,538.' } },
      scene(S) {
        const b = barres(PROBA, { couleur: v => v <= 5 ? VERT : v >= 8 ? BLEU : '#c9d1e0' }), R = b.R;
        S.dessine(`<g>${b.svg}${accolade(R.X(2) - 24, R.X(5) + 24, R.Y(4 / 52) - 30, '[1:4] : 16/52', VERT)}${accolade(R.X(8) - 24, R.X(11) + 24, R.Y(16 / 52) - 24, '[7:10] : 28/52', BLEU)}${T(80, 34, '16/52 × 28/52 ≈ 0,166', gras(ENCRE, 17) + debut)}</g>`);
      } },

    { titre: 'Tirage sans remise', source: 'S1 · étape 2 (cas dépendant)',
      texte: 'Second cas, celui du vrai blackjack : la carte tirée reste sur la table.',
      lecon: H.def('Tirage sans remise :', 'les cartes tirées <b>ne reviennent pas</b> dans le paquet. La probabilité d\'une valeur dépend alors des cartes déjà tirées : les événements sont <b>dépendants</b>.'),
      q: { p: 'Sans remise, le 1er tirage a donné un 10. Que contient le paquet pour le 2e tirage ?', colonne: true, o: [
        ['51 cartes, dont 15 de valeur 10', true, 'Le 10 tiré est sur la table : il manque une carte, et c\'était un 10.'],
        ['52 cartes, dont 16 de valeur 10', false, 'Ce serait avec remise. Sans remise, le 10 tiré n\'est plus dans le paquet.'],
        ['51 cartes, dont 16 de valeur 10', false, 'Le paquet a bien perdu une carte, mais c\'était un 10 : il n\'en reste que 15.']] },
      async scene(S, r) {
        decor2(S, r.repondu ? ['51 cartes', 'dont 15 de valeur 10'] : ['? cartes', 'dont ? de valeur 10']);
        S.dessine(`<g>${carte(10, ...P1)}${T(P1[0], 252, 'reste sur la table', gras(ROUGE, 15))}${carte('', ...P2, { dos: true, op: .6 })}</g>`);
        if (!r.repondu) return;
        const g = S.dessine(`<g>${T(P2[0], 268, 'P(10 au 2e) = 15/51', gras(BRUN, 18))}</g>`);
        if (r.anim) await S.apparait(g, 300);
      } },

    { titre: 'La probabilité conditionnelle', source: 'S1 · étape 2 (cas dépendant)',
      texte: 'Sans remise, la probabilité du 2e tirage dépend de ce qu\'on sait du 1er. On lui donne un nom.',
      lecon: H.def('Probabilité conditionnelle :', 'P(B | A), qu\'on lit « B <b>sachant</b> A », est la probabilité de B quand on sait que A s\'est déjà produit. On la calcule dans le monde où A a eu lieu : sur le paquet <b>privé</b> des cartes déjà tirées.')
        + APD.f(`P(B | A) = ${frac('15', '51')} ≈ 0,294`)
        + '<p>Elle est plus petite que 16/52 ≈ 0,308 : le premier 10 a appauvri le paquet en 10.</p>',
      q: { p: 'Sans remise, le 1er tirage a donné un 8. Quelle est la probabilité de tirer un 10 au 2e ?', o: [
        ['16/51', true, 'Les seize 10 sont encore là, mais il ne reste que 51 cartes : P(10 au 2e | 8 au 1er) = 16/51 ≈ 0,314.'],
        ['15/51', false, '15/51, c\'est après un premier <b>10</b>. Ici on a tiré un 8 : aucun 10 n\'est parti.'],
        ['16/52', false, 'Sans remise, le 8 n\'est pas revenu : il reste 51 cartes, pas 52.']] },
      async scene(S, r) {
        decor2(S, ['51 cartes', r.repondu ? 'dont 16 de valeur 10' : 'dont ? de valeur 10']);
        S.dessine(`<g>${carte(8, ...P1, { rouge: true })}${T(P1[0], 252, 'reste sur la table', gras(ROUGE, 15))}${carte('', ...P2, { dos: true, op: .6 })}</g>`);
        if (!r.repondu) return;
        const g = S.dessine(`<g>${T(P2[0], 268, 'P(B | 8 au 1er) = 16/51', gras(BRUN, 18))}</g>`);
        if (r.anim) await S.apparait(g, 300);
      } },

    { titre: 'Le produit, sans remise', source: 'S1 · étape 2 (cas dépendant)',
      texte: 'Sans remise, la règle du produit change un peu : le second facteur devient conditionnel.',
      lecon: '<p>Pour que A et B se produisent, il faut que A se produise, puis que B se produise <b>dans le monde où A a eu lieu</b> :</p>'
        + APD.f('P(A ∩ B) = P(B | A) × P(A)')
        + '<p>On peut aussi partir de B ; les deux écritures sont égales :</p>'
        + APD.f('P(A ∩ B) = P(A | B) × P(B) = P(B | A) × P(A)')
        + '<p>Seule différence avec l\'indépendance : le second facteur se calcule sur le paquet <b>modifié</b>. La scène le dessine en <b>arbre</b> : sur chaque branche, la probabilité de l\'étape ; le long du chemin, on multiplie.</p>',
      q: { p: 'Calcule P(A ∩ B) sans remise : deux 10 de suite.', saisie: {
        verifier: proba(15 / 51 * 16 / 52, 0.0006, 'Multiplie P(B | A) = 15/51 par P(A) = 16/52.'), aide: 'un nombre ou une fraction', essai: '0,0905',
        ex: '15/51 × 16/52 ≈ 0,0905.' } },
      async scene(S, r) {
        const g = S.dessine(arbre({ montre: ['A', 'AB'], hl: r.repondu ? ['AB'] : [], prod: r.repondu ? ['AB'] : [] }));
        if (r.repondu && r.anim) await S.apparait(g, 400);
      } },

    { titre: 'En R : retirer une carte', source: 'S1 · étape 2 (cas dépendant)',
      texte: 'Le notebook fait le même calcul sur son sabot mélangé, en retirant la première carte.',
      lecon: APD.r(['actuSabot <- function(sabot, idx = 1){', '    return(sabot[-idx])', '}', 'sabot_t1 <- sabot                        # jeu au premier tirage', 'P_A <- prop.table(table(sabot_t1))[9]    # P(A) = 16/52',
        'sabot_t2 <- actuSabot(sabot_t1)          # on retire la 1re carte (un 10)', 'P_BsA <- prop.table(table(sabot_t2))[9]  # P(B | A)', 'P_BsA', 'P_AB <- P_BsA * P_A                      # P(A ∩ B)', 'P_AB'],
        ['       10 ', '0.2941176 ', '        10 ', '0.09049774 '])
        + '<p><code>sabot[-idx]</code> renvoie le sabot sans la carte de rang idx. La 1re carte du sabot mélangé est un 10 : la retirer, c\'est bien retirer un 10.</p>',
      q: { p: 'Écris l\'appel qui retire la première carte de sabot_t1.', saisie: {
        verifier: APD.codeR(['actuSabot(sabot_t1)', 'actuSabot(sabot_t1, 1)', 'actuSabot(sabot_t1, idx = 1)', 'sabot_t1[-1]'], 'Utilise la fonction actuSabot du notebook ; par défaut, elle retire la carte de rang 1.'),
        aide: 'fonction(sabot_t1)', essai: 'actuSabot(sabot_t1)',
        ex: '<code>actuSabot(sabot_t1)</code> rend <code>sabot_t1[-1]</code> : 51 cartes, dont 15 de valeur 10. <code>prop.table(table(sabot_t2))[9]</code> vaut alors 15/51 ≈ 0,294.' } },
      async scene(S, r) {
        S.dessine(`<g>${grille(60, 120, { titre: r.repondu ? 'sabot_t2   # 51 cartes' : 'sabot_t1   # 52 cartes', style: i => i === 0 ? (r.repondu ? { op: .2, pointille: true } : SURL) : {} })}</g>`);
        S.dessine(`<g>${T(690, 110, r.repondu ? 'carte retirée' : 'sabot_t1[1]', gras(GRIS, 15))}</g>`);
        if (!r.repondu) { S.dessine(carte(10, 690, 180, { halo: true })); return; }
        await glisse(S, carte(10, 0, 0), [60, 120], [690, 180], r.anim, 600);
        const g = S.dessine(`<g>${T(690, 270, 'il reste 51 cartes,', gras(ENCRE, 16))}${T(690, 294, 'dont 15 de valeur 10', gras(BRUN, 16))}</g>`);
        if (r.anim) await S.apparait(g, 300);
      } },

    { titre: 'Avec ou sans : la différence', source: 'S1 · étape 2',
      texte: 'Comparons les deux résultats.',
      lecon: APD.f(`avec remise : ${frac('16', '52')} × ${frac('16', '52')} ≈ 0,0947`) + APD.f(`sans remise : ${frac('15', '51')} × ${frac('16', '52')} ≈ 0,0905`)
        + '<p>Sans remise, deux 10 de suite sont un peu <b>moins</b> probables.</p>',
      q: { p: 'Pourquoi deux 10 de suite sont-ils moins probables sans remise ?', colonne: true, o: [
        ['Le premier 10 ne revient pas : pour le second tirage, il reste 15 dix sur 51 cartes', true, '15/51 ≈ 0,294 au lieu de 16/52 ≈ 0,308 : le premier 10 a appauvri le paquet en 10, donc le second facteur est plus petit.'],
        ['Parce que le sabot est mélangé', false, 'Le mélange est le même dans les deux cas. La différence vient de la carte qui revient (avec remise) ou non (sans remise).'],
        ['C\'est un arrondi de calcul', false, '0,0947 et 0,0905 sont deux valeurs différentes : 16/52 × 16/52 et 15/51 × 16/52. L\'écart vient du second facteur.']] },
      scene(S) { S.dessine(`<g>${avecSans(false)}</g>`); } },

    { titre: 'La simulation confirme', source: 'S1 · étape 2 · Entraînement',
      texte: 'Le hasard peut vérifier ces deux calculs, comme au niveau 1.',
      lecon: '<p>On simule 100 000 fois deux tirages, avec puis sans remise :</p>'
        + APD.r(['set.seed(30)', '# avec remise : deux tirages d\'une carte dans le paquet complet', 'avec <- replicate(100000, sum(c(sample(jeu, 1), sample(jeu, 1)) == 10))', '# sans remise : deux cartes différentes du paquet', 'sans <- replicate(100000, sum(sample(jeu, 2) == 10))', 'mean(avec == 2)   # proportion d\'essais avec deux 10', 'mean(sans == 2)'],
          ['[1] 0.09548', '[1] 0.09073'])
        + '<p><code>sum(… == 10)</code> compte les 10 parmi les deux cartes (TRUE compte pour 1) : 0, 1 ou 2. <code>sample(jeu, 2)</code> tire deux cartes <b>différentes</b> du paquet : c\'est un tirage sans remise.</p>',
      q: { p: 'Que montrent ces deux fréquences simulées ?', colonne: true, o: [
        ['Elles sont proches des valeurs exactes 0,0947 et 0,0905, et la plus petite est bien sans remise', true, '0,0955 contre 0,0947, et 0,0907 contre 0,0905 : la simulation confirme le calcul, avec un petit écart dû au hasard.'],
        ['Que les formules sont fausses, puisque 0,0955 ≠ 0,0947', false, 'Une fréquence simulée fluctue autour de la probabilité (niveau 1). Un écart de 0,0008 sur 100 000 essais est un écart de hasard.'],
        ['Qu\'avec ou sans remise, c\'est la même chose', false, 'Les deux fréquences diffèrent dans le sens prévu : sans remise, deux 10 de suite sont plus rares.']] },
      scene(S) { S.dessine(`<g>${avecSans(true)}</g>`); } },

    { titre: 'Le piège : P(A | B) n\'est pas P(B | A)', source: 'S1 · étape 2',
      texte: 'La barre « | » a un sens : ce qui est à droite est ce qu\'on sait.',
      lecon: '<p>En général, P(A | B) et P(B | A) ne sont <b>pas</b> le même nombre. Seuls les deux produits sont égaux, à P(A ∩ B) :</p>'
        + APD.f('P(A | B) × P(B) = P(B | A) × P(A)')
        + '<p>Exemple sur <b>une seule</b> carte tirée. La scène range le paquet : <b>B</b> = « la carte vaut 10 ou plus » (20 cartes : les seize 10 et les 4 as) et, dedans, <b>A</b> = « c\'est un as ». « Sachant B », on ne regarde que les cartes de B ; « sachant A », que les as.</p>',
      q: { p: 'Que vaut P(B | A), la probabilité que la carte vaille 10 ou plus sachant que c\'est un as ? (tu peux cliquer)', colonne: true, o: [
        ['1 : un as vaut 11, il vaut toujours 10 ou plus', true, 'Dans le monde « c\'est un as », les 4 cartes sont dans B : 4/4 = 1. À l\'inverse, P(A | B) = 4/20 = 0,2. Les produits sont bien égaux : 0,2 × 20/52 = 1 × 4/52.', 'zA'],
        ['4/20 = 0,2', false, '4/20, c\'est P(A | B) : on se place parmi les 20 cartes de B et on compte les as. Ici, on se place parmi les as.', 'zB'],
        ['4/52 ≈ 0,077', false, '4/52 est P(A), la probabilité d\'un as sans condition. « Sachant que c\'est un as », la carte vaut forcément 10 ou plus.']] },
      scene(S, r) { S.dessine(`<g>${venn(r)}</g>`); } },

    { titre: 'Exercice : un as, puis une carte forte', source: 'S1 · étape 2 (exercice)',
      texte: 'Dernier exercice du notebook sur le tirage sans remise.',
      lecon: '<p>Sans remise : un <b>as</b> (11) au premier tirage, puis une carte de valeur <b>supérieure à 6</b> au second. P(A) = 4/52 ; après l\'as, il reste 51 cartes.</p>'
        + APD.r(['P_A <- prop.table(table(sabot_t1))[10]   # P(un as) : case 10', 'P_BsA <- sum(prop.table(table(sabot_t1[-match(11, sabot_t1)]))[6:10])', 'P_AB <- P_BsA * P_A', 'P_AB'], ['        11 ', '0.04675716 '])
        + '<p><code>match(11, sabot_t1)</code> donne le rang du premier 11 du sabot (ici 4) ; <code>sabot_t1[-…]</code> le retire ; les cases 6 à 10 sont les valeurs 7 à 11.</p>',
      q: { p: 'Après le premier as, combien reste-t-il de cartes de valeur supérieure à 6 ?', saisie: {
        verifier: APD.nombre(31, 0, 'Compte les 7, 8, 9, 10 et as qui restent : attention, un as est parti.'), aide: 'un nombre entier', essai: '31',
        ex: '7, 8 et 9 : 4 + 4 + 4 ; valeur 10 : 16 ; as : 3. Total 31, donc P(B | A) = 31/51 ≈ 0,608 et P(A ∩ B) = 4/52 × 31/51 ≈ 0,0468.' } },
      async scene(S, r) {
        const n = v => v === 10 ? 16 : v === 11 ? 3 : 4;
        const b = barres(VALS.map(v => [v, n(v)]), { ymax: 17, couleur: v => v >= 7 ? BRUN : '#c9d1e0', etiquette: (v, k) => String(k) }), R = b.R;
        let h = T(80, 34, 'sabot_t1 sans son premier as : 51 cartes', `font-size="15" font-weight="700" fill="${GRIS}" ${D.MONO}` + debut) + b.svg;
        if (r.repondu) h += accolade(R.X(7) - 24, R.X(11) + 24, R.Y(16) - 34, '[6:10] : 4 + 4 + 4 + 16 + 3 = 31', BRUN);
        const g = S.dessine(`<g>${h}</g>`);
        if (r.repondu && r.anim) await S.apparait(g, 300);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais calculer la probabilité de deux tirages successifs, avec et sans remise.'
        + H.cle('<b>avec remise</b>, les tirages sont <b>indépendants</b> : P(A ∩ B) = P(A) × P(B) (deux 10 : 16/52 × 16/52 ≈ 0,0947). '
          + '<b>Sans remise</b>, ils sont <b>dépendants</b> : P(A ∩ B) = P(B | A) × P(A), où la <b>probabilité conditionnelle</b> P(B | A) se calcule sur le paquet privé des cartes déjà tirées (15/51 ; deux 10 : ≈ 0,0905). '
          + 'En R : <code>actuSabot</code> retire une carte, puis <code>prop.table(table(…))</code> recompte. P(A | B) et P(B | A) sont deux nombres différents en général ; seuls les produits sont égaux.'),
      scene(S) { S.dessine(`<g>${avecSans(true)}</g>`); } }
  ]
});

/* =====================================================================
   Niveau 3 · Bayes et probabilités totales — les deux écritures de P(A ∩ B), formule de Bayes, contraire Aᶜ,
   arbre (multiplier le long d'un chemin), formule des probabilités totales, code R du notebook, P(B) = P(A),
   piège des dénominateurs, Bayes sur l'exemple, P(A | B) ≠ P(B | A) (exercice 3 retourné), blackjack d'entrée.
   S1, étapes 2-3. R vérifié : P_nA = 0.6923077, P_BsnA = 0.3137255, P_B = 0.3076923, P_AB / P_B = 0.2941176 ;
   chemins 0.09049774, 0.2171946, 0.2171946, 0.4751131 ; erreur de dénominateur 0.3017751 ;
   (4/52 × 31/51) / (32/52) = 0.07598039 ; 2 * (16/52) * (4/51) = 0.04826546.
   ===================================================================== */
/* formule de Bayes dessinée : o.manque entoure P(B) */
function bayesSVG(o = {}) {
  const fracSVG = (x, y, n, d, cn = ENCRE, cd = ENCRE, w = 260) => `${T(x, y - 14, n, gras(cn, 22))}<path d="M${x - w / 2} ${y}H${x + w / 2}" stroke="${ENCRE}" stroke-width="2.5"/>${T(x, y + 30, d, gras(cd, 22))}`;
  let h = T(250, 140, 'P(A | B)  =', gras(ENCRE, 24) + fin) + fracSVG(420, 132, 'P(B | A) × P(A)', 'P(B)')
    + T(250, 290, '=', gras(ENCRE, 24) + fin) + fracSVG(420, 282, '15/51 × 16/52', '?', VERT, ROUGE)
    + T(690, 250, 'connus (niveau 2)', gras(VERT, 15)) + `<path d="M612 254L548 254" stroke="${VERT}" stroke-width="2.5"/>`;
  if (o.manque) h += `<circle cx="420" cy="305" r="26" fill="none" stroke="${ROUGE}" stroke-width="3.5"/>` + T(690, 312, 'manque : P(B)', gras(ROUGE, 17)) + `<path d="M612 307L452 307" stroke="${ROUGE}" stroke-width="2.5"/>`;
  return h;
}
/* A et B dans les deux sens : un as au 1er tirage, une carte de valeur > 6 au 2e */
function deuxSens(r) {
  let h = `${boite(70, 160, 190, 70, { fond: '#e9f0ff', trait: BLEU, ep: 3 })}${T(165, 190, 'A', gras(BLEU, 20))}${T(165, 215, 'un as au 1er', `font-size="14" font-weight="700" fill="${ENCRE}"`)}`
    + `${boite(640, 160, 190, 70, { fond: '#fff6e8', trait: BRUN, ep: 3 })}${T(735, 190, 'B', gras(BRUN, 20))}${T(735, 215, 'plus de 6 au 2e', `font-size="14" font-weight="700" fill="${ENCRE}"`)}`
    + D.fleche(270, 170, 630, 170, { couleur: BLEU, ep: 4 }) + T(450, 150, 'P(B | A) = 31/51 ≈ 0,608', gras(BLEU, 17))
    + D.fleche(630, 222, 270, 222, { couleur: BRUN, ep: 4 }) + T(450, 256, r.repondu ? 'P(A | B) = 0,0468 / 0,615 ≈ 0,076' : 'P(A | B) = ?', gras(BRUN, 17))
    + T(450, 330, 'P(A) = 4/52 · P(B) = 32/52 ≈ 0,615 · P(A ∩ B) ≈ 0,0468', `font-size="15" font-weight="700" fill="${GRIS}"`);
  return h;
}
/* les deux ordres du blackjack d'entrée */
function blackjackSVG(r) {
  const nd = (x, y, t, on) => boite(x - 60, y - 20, 120, 40, { fond: on ? '#fff3d6' : '#fff', trait: on ? BRUN : ENCRE, ep: on ? 3 : 2 }) + T(x, y + 6, t, gras(ENCRE, 15));
  const br = (x1, y1, x2, y2, t) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${BRUN}" stroke-width="4" stroke-linecap="round"/>${boite((x1 + x2) / 2 - 30, (y1 + y2) / 2 - 14, 60, 26, { rx: 8, trait: BRUN, ep: 1.5 })}${T((x1 + x2) / 2, (y1 + y2) / 2 + 5, t, gras(ENCRE, 15))}`;
  let h = T(300, 40, '1re carte', gras(GRIS, 14)) + T(540, 40, '2e carte', gras(GRIS, 14)) + T(768, 40, 'chemin', gras(GRIS, 14))
    + br(76, 200, 240, 110, '16/52') + br(76, 200, 240, 290, '4/52') + br(360, 110, 480, 110, '4/51') + br(360, 290, 480, 290, '16/51')
    + `<circle cx="62" cy="200" r="13" fill="${ENCRE}"/>` + nd(300, 110, 'un 10', true) + nd(300, 290, 'un as', true) + nd(540, 110, 'un as', true) + nd(540, 290, 'un 10', true)
    + T(768, 107, '16/52 × 4/51', `font-size="14" font-weight="700" fill="${GRIS}"`) + T(768, 287, '4/52 × 16/51', `font-size="14" font-weight="700" fill="${GRIS}"`);
  if (r.repondu) h += T(768, 129, '≈ 0,0241', gras(BRUN, 16)) + T(768, 309, '≈ 0,0241', gras(BRUN, 16)) + boite(668, 176, 200, 48, { fond: '#e3f6ec', trait: VERT }) + T(768, 207, 'total ≈ 0,0483', gras(VERT, 17));
  return h;
}

function dossier3(r) {
  let c = H.champ('P(A)', '16/52 ≈ 0,308') + H.champ('P(B | A)', '15/51 ≈ 0,294') + H.champ('P(A ∩ B)', '≈ 0,0905');
  let t = '';
  if (vu(r, 3)) t += H.champ('P(A<sup>C</sup>)', '36/52 ≈ 0,692', neuf(r, 3));
  if (vu(r, 4)) t += H.champ('P(B | A<sup>C</sup>)', '16/51', neuf(r, 4)) + H.champ('P(A<sup>C</sup> ∩ B)', '≈ 0,2172', neuf(r, 4));
  if (vu(r, 5)) t += H.champ('P(B)', '≈ 0,3077 = 16/52', neuf(r, 5));
  let b = '';
  if (vu(r, 2)) b += H.champ('Bayes', 'P(A ∩ B) / P(B)', neuf(r, 2));
  if (vu(r, 9)) b += H.champ('P(A | B)', '≈ 0,294', neuf(r, 9));
  if (vu(r, 10)) b += H.champ('As au 1er | X &gt; 6 au 2e', '≈ 0,076', neuf(r, 10));
  if (vu(r, 11)) b += H.champ('Blackjack d\'entrée', '≈ 0,0483', neuf(r, 11));
  return H.env('data', 'Ce qu\'on sait', 'niveau 2, sans remise', c)
    + (t ? H.env('paquet', 'Probabilités totales', 'découper les cas', t) : '')
    + (b ? H.env('trame', 'Bayes', 'retourner la condition', b) : '')
    + (r.i < 2 ? H.vide('Bayes et les probabilités totales s\'ajouteront ici.') : '');
}

JEU.niveau('m2-n3', {
  panneauTitre: 'Le dossier',
  description: 'Une carte cachée, une carte visible, puis l\'arbre des deux tirages avec ses probabilités',
  astuce: 'Sur l\'arbre : on multiplie le long d\'un chemin, on additionne les chemins. Flèches ← → pour avancer ou reculer.',
  panneau: dossier3,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Ton voisin tire la <b>première</b> carte du paquet et la pose <b>face cachée</b>. Tu tires la deuxième : un <b>10</b>.
        <p>Deux questions. Avant de retourner ta carte, quelle était la probabilité qu'elle soit un 10 ? Et maintenant que tu sais que c'en est un, quelle est la probabilité que la carte <b>cachée</b> soit aussi un 10 ?</p>
        <p>La seconde question <b>retourne</b> le conditionnement : on connaît la 2e carte et on demande la 1re. C'est le travail de la <b>formule de Bayes</b>, qui a besoin de la <b>formule des probabilités totales</b>. Les deux sont au programme de l'examen.</p>`,
      async scene(S, r) {
        decor2(S, ['52 cartes au départ']);
        await glisse(S, carte('', 0, 0, { dos: true }), SORTIE2, P1, r.anim);
        await glisse(S, carte(10, 0, 0, { rouge: true, symbole: '♥' }), SORTIE2, P2, r.anim);
        const g = S.dessine(`<g>${T(P1[0], 252, 'cachée (le voisin)', gras(GRIS, 15))}${T(P2[0], 252, 'la tienne : un 10', gras(BRUN, 15))}${T(550, 306, 'P(B) = ?        P(A | B) = ?', gras(ENCRE, 19))}</g>`);
        if (r.anim) await S.apparait(g, 300);
      } },

    { titre: 'Les deux écritures de P(A ∩ B)', source: 'S1 · étape 2 (cas dépendant)',
      texte: 'On repart du niveau 2.',
      lecon: '<p>Mêmes événements qu\'au niveau 2, sans remise : <b>A</b> = un 10 au 1er tirage, <b>B</b> = un 10 au 2e. La probabilité de A ∩ B s\'écrit de deux façons :</p>'
        + APD.f('P(A ∩ B) = P(B | A) × P(A) = P(A | B) × P(B)')
        + '<p>Au niveau 2, on a calculé P(B | A) = 15/51 : on connaît la 1re carte, on la retire, on recompte. C\'est le sens <b>du temps</b>.</p>',
      q: { p: 'Laquelle de ces probabilités se calcule directement en retirant une carte et en recomptant ?', colonne: true, o: [
        ['P(B | A) : on sait que la 1re carte est un 10, on la retire', true, 'C\'est le calcul du niveau 2 : 15/51. Le paquet du 2e tirage est connu dès qu\'on connaît la 1re carte.'],
        ['P(A | B) : on sait que la 2e carte est un 10', false, 'Ici, on connaît la 2e carte et on demande la 1re : on remonte le temps. Aucun paquet à recompter : il faut une formule, celle de Bayes.'],
        ['P(B) : un 10 au 2e tirage', false, 'Sans rien savoir de la 1re carte, on ne sait pas quelle carte retirer. Il faudra découper les cas (étape 4).']] },
      scene(S, r) { S.dessine(arbre({ montre: ['A', 'AB'], hl: r.repondu ? ['AB'] : [], prod: ['AB'] })); } },

    { titre: 'La formule de Bayes', source: 'S1 · étape 2 (formule de Bayes)',
      texte: 'Comment obtenir P(A | B), la probabilité « à rebours » ?',
      lecon: H.def('Formule de Bayes :', 'elle <b>retourne</b> une condition : à partir de P(B | A), elle donne P(A | B).')
        + APD.f(`P(A | B) = ${frac('P(A ∩ B)', 'P(B)')} = ${frac('P(B | A) × P(A)', 'P(B)')}`)
        + '<p><b>D\'où elle vient :</b> les deux écritures de P(A ∩ B) sont égales, P(A | B) × P(B) = P(B | A) × P(A). On divise les deux côtés par P(B).</p>',
      q: { p: 'On connaît P(B | A) = 15/51 et P(A) = 16/52. Que manque-t-il pour calculer P(A | B) ?', colonne: true, o: [
        ['P(B), la probabilité d\'un 10 au 2e tirage, sans rien savoir du 1er', true, 'C\'est le dénominateur de Bayes. La suite du niveau le calcule.'],
        ['P(A)', false, 'P(A) = 16/52 est connu : c\'est la probabilité d\'un 10 au 1er tirage, sur le paquet complet.'],
        ['Rien : P(A | B) = P(B | A)', false, 'En général, P(A | B) et P(B | A) sont différents (niveau 2). Bayes les relie, mais il faut diviser par P(B).']] },
      scene(S, r) { S.dessine(`<g>${bayesSVG({ manque: r.repondu })}</g>`); } },

    { titre: 'Découper les cas : A et son contraire', source: 'S1 · étape 2 (probabilités totales)',
      texte: 'Pour obtenir P(B), il faut envisager tout ce qui a pu arriver au 1er tirage.',
      lecon: '<p>B = « un 10 au 2e tirage », <b>sans rien savoir</b> de la 1re carte. Il faut tenir compte des deux possibilités pour la 1re carte :</p>'
        + H.def('A :', 'la 1re carte était un 10 ;')
        + H.def('A<sup>C</sup>', '(« contraire de A », ou « non A ») : la 1re carte n\'était pas un 10.')
        + '<p>A et A<sup>C</sup> couvrent tous les cas sans se recouper : leurs probabilités font 1.</p>'
        + APD.f('P(A<sup>C</sup>) = 1 − P(A)'),
      q: { p: 'Que vaut P(A<sup>C</sup>), la probabilité que la 1re carte ne soit pas un 10 ?', saisie: {
        verifier: proba(36 / 52, 0.001, 'Le contraire de A : 1 − P(A), avec P(A) = 16/52.'), aide: 'un nombre ou une fraction', essai: '0,692',
        ex: '1 − 16/52 = 36/52 ≈ 0,692 : 36 cartes sur 52 ne valent pas 10. En R : <code>P_nA &lt;- 1 - P_A</code>.' } },
      async scene(S, r) {
        const g = S.dessine(arbre({ montre: ['A', 'Ac'], cache: r.repondu ? [] : ['Ac'], hl: r.repondu ? ['Ac'] : [] }));
        if (r.repondu && r.anim) await S.apparait(g, 300);
      } },

    { titre: 'L\'arbre des probabilités', source: 'S1 · étape 2',
      texte: 'On dessine tous les cas des deux tirages.',
      lecon: '<p>On range tous les cas dans un <b>arbre</b> : le 1er tirage, puis le 2e. Sur chaque branche, la probabilité de l\'étape <b>sachant</b> ce qui précède :</p>'
        + H.table(['après…', 'un 10 au 2e', 'pas un 10 au 2e'], [['A (un 10 est parti)', '15/51', '36/51'], ['A<sup>C</sup> (une autre carte est partie)', '16/51', '35/51']])
        + '<p>Le long d\'un chemin, on <b>multiplie</b> : c\'est P(A ∩ B) = P(B | A) × P(A). Les quatre chemins couvrent tous les cas : leurs probabilités font 1.</p>',
      q: { p: 'Quelle est la probabilité du chemin « A<sup>C</sup> puis B » : pas de 10, puis un 10 ? (tu peux cliquer sur une feuille de l\'arbre)', colonne: true, o: [
        ['36/52 × 16/51 ≈ 0,217', true, 'On multiplie le long du chemin : P(A<sup>C</sup>) = 36/52, puis P(B | A<sup>C</sup>) = 16/51 (les seize 10 sont toujours là).', 'cAcB'],
        ['16/52 × 15/51 ≈ 0,0905', false, 'C\'est le chemin « A puis B » : deux 10 de suite. On cherche le chemin qui commence par « pas un 10 ».', 'cAB'],
        ['36/52 × 35/51 ≈ 0,475', false, 'C\'est le chemin « A<sup>C</sup> puis B<sup>C</sup> » : aucun 10. On cherche celui qui finit par un 10.', 'cAcnB']] },
      async scene(S, r) {
        const g = S.dessine(arbre({ k: true, hl: r.repondu ? ['AcB'] : [], prod: r.repondu ? ['AcB'] : [] }));
        if (r.repondu && r.anim) await S.apparait(g, 300);
      } },

    { titre: 'La formule des probabilités totales', source: 'S1 · étape 2 (probabilités totales)',
      texte: 'B se produit par deux chemins. Sa probabilité est leur somme.',
      lecon: H.def('Formule des probabilités totales :', 'si les événements A<sub>i</sub> couvrent tous les cas possibles sans se recouper, alors')
        + APD.f('P(B) = ∑<sub>i</sub> P(B | A<sub>i</sub>) × P(A<sub>i</sub>)')
        + '<p>Avec deux cas, A et son contraire :</p>'
        + APD.f('P(B) = P(B | A) × P(A) + P(B | A<sup>C</sup>) × P(A<sup>C</sup>)')
        + '<p>Sur l\'arbre : on <b>additionne</b> les chemins qui finissent par B.</p>',
      q: { p: 'Calcule P(B), la probabilité d\'un 10 au 2e tirage.', saisie: {
        verifier: proba(16 / 52, 0.001, 'Additionne les deux chemins qui finissent par B : 15/51 × 16/52 et 16/51 × 36/52.'), aide: 'un nombre ou une fraction', essai: '0,3077',
        ex: '15/51 × 16/52 + 16/51 × 36/52 ≈ 0,0905 + 0,2172 = 0,3077. C\'est exactement 16/52.' } },
      async scene(S, r) {
        S.dessine(arbre({ hl: ['AB', 'AcB'], prod: ['AB', 'AcB'] }));
        if (!r.repondu) return;
        const g = S.dessine(`<g>${boite(672, 128, 196, 64, { fond: '#e3f6ec', trait: VERT })}${T(770, 154, 'P(B) = 0,0905 + 0,2172', gras(VERT, 14))}${T(770, 178, '= 0,3077', gras(VERT, 17))}</g>`);
        if (r.anim) await S.apparait(g, 300);
      } },

    { titre: 'En R, avec le notebook', source: 'S1 · étape 2 (probabilités totales)',
      texte: 'Le notebook calcule P(B) avec les objets du niveau 2.',
      lecon: APD.r(['# p(b) = p(b|a)p(a) + p(b|non_a)p(non_a) = p(a, b) + p(b|non_a)p(non_a)', 'P_nA <- 1 - P_A', 'P_BsnA <- table(sabot_t1)[9] / sum(table(sabot_t2))', 'P_B <- P_AB + P_BsnA * P_nA', 'P_B'], ['       10 ', '0.3076923 '])
        + '<p>Le premier terme, P(B | A) × P(A), est déjà calculé : c\'est <code>P_AB</code> (niveau 2).</p>',
      q: { p: 'Que calcule table(sabot_t1)[9] / sum(table(sabot_t2)) ?', colonne: true, o: [
        ['P(B | A<sup>C</sup>) = 16/51 : les 16 dix du sabot complet, sur les 51 cartes du 2e tirage', true, 'Si la 1re carte n\'était pas un 10, les 16 dix sont tous là (on les compte dans sabot_t1), mais il ne reste que 51 cartes (le total de sabot_t2).'],
        ['P(B | A) = 15/51', false, '<code>table(sabot_t1)[9]</code> compte les 10 du sabot <b>complet</b> : 16, pas 15. 15/51, c\'est P_BsA.'],
        ['P(A) = 16/52', false, 'Le dénominateur est <code>sum(table(sabot_t2))</code> = 51, le paquet du 2e tirage, pas 52.']] },
      async scene(S, r) {
        await APD.taper(S, { x: 30, y: 60, w: 540, titre: 'Console R', lignes: ['> P_nA <- 1 - P_A', '> P_BsnA <- table(sabot_t1)[9] / sum(table(sabot_t2))', '> P_B <- P_AB + P_BsnA * P_nA', '> P_B', '       10 ', '0.3076923 '] }, r.anim && !r.repondu);
        if (!r.repondu) return;
        const g = S.dessine(`<g>${boite(600, 70, 270, 150, { fond: '#fff3d6', trait: BRUN })}${T(735, 100, 'table(sabot_t1)[9] → 16', `font-size="14" font-weight="700" fill="${ENCRE}" ${D.MONO}`)}${T(735, 128, 'sum(table(sabot_t2)) → 51', `font-size="14" font-weight="700" fill="${ENCRE}" ${D.MONO}`)}${T(735, 172, `P_BsnA = 16/51 = P(B | ${sup('A', ')')}`, gras(BRUN, 16))}${T(735, 200, '≈ 0,314', gras(BRUN, 16))}</g>`);
        if (r.anim) await S.apparait(g, 300);
      } },

    { titre: 'Ce que dit le résultat', source: 'S1 · étape 2',
      texte: 'P(B) = 16/52 : exactement la probabilité d\'un 10 au 1er tirage. Ce n\'est pas un hasard.',
      lecon: '<p>Résultat : P(B) = 16/52 = P(A). Tant qu\'on ne sait rien de la 1re carte, la 2e a la <b>même loi</b> que la 1re (les mêmes probabilités pour chaque valeur).</p>'
        + H.def('À retenir :', 'ce n\'est pas le tirage qui change les probabilités, c\'est l\'<b>information</b> sur ce qui a été tiré.'),
      q: { p: 'Sans rien savoir de la 1re carte, quelle est la probabilité que la 2e soit un as ?', o: [
        ['4/52', true, 'Même loi que la 1re carte : 4 as sur 52. (Par les probabilités totales : 3/51 × 4/52 + 4/51 × 48/52 = 4/52.)'],
        ['4/51', false, '4/51 serait juste si l\'on savait que la 1re carte n\'est pas un as. Sans information, la 2e carte a la loi de la 1re : 4/52.'],
        ['3/51', false, '3/51 suppose que la 1re carte était un as. On n\'en sait rien.']] },
      async scene(S, r) {
        decor2(S, ['52 cartes au départ']);
        S.dessine(`<g>${carte('', ...P1, { dos: true })}${carte('', ...P2, { dos: true })}${T(P1[0], 248, 'P(10) = 16/52', gras(BRUN, 16))}${T(P2[0], 248, 'P(10) = 16/52', gras(BRUN, 16))}</g>`);
        if (!r.repondu) return;
        const g = S.dessine(`<g>${T(P1[0], 276, 'P(as) = 4/52', gras(BLEU, 16))}${T(P2[0], 276, 'P(as) = 4/52', gras(BLEU, 16))}${T(550, 326, 'même loi pour les deux cartes', gras(VERT, 17))}</g>`);
        if (r.anim) await S.apparait(g, 300);
      } },

    { titre: 'Le piège des dénominateurs', source: 'S1 · étape 2',
      texte: 'L\'erreur la plus fréquente dans cette formule tient à deux nombres : 52 et 51.',
      lecon: '<p>Dans la somme, les <b>poids</b> P(A) et P(A<sup>C</sup>) sont ceux du <b>1er tirage</b>, sur 52 cartes (en bleu dans l\'arbre) ; les probabilités conditionnelles sont celles du <b>2e tirage</b>, sur 51 cartes (en violet). Mélanger les deux dénominateurs est l\'erreur classique.</p>',
      q: { p: 'Un camarade écrit P(B) = 15/52 × 16/52 + 16/52 × 36/52. Où est l\'erreur ?', colonne: true, o: [
        ['15/52 et 16/52 devraient être 15/51 et 16/51 : ce sont des probabilités du 2e tirage', true, 'Au 2e tirage, il ne reste que 51 cartes. Son résultat, ≈ 0,3018, n\'est pas 16/52 ≈ 0,3077.'],
        ['16/52 et 36/52 devraient être sur 51', false, 'Non : ce sont les poids P(A) et P(A<sup>C</sup>), ceux du 1er tirage, sur le paquet complet de 52 cartes.'],
        ['Il n\'y a pas d\'erreur', false, 'Son calcul donne ≈ 0,3018, pas 16/52 ≈ 0,3077 : les probabilités du 2e tirage doivent être sur 51.']] },
      async scene(S, r) {
        S.dessine(arbre({ couleur: { A: BLEU, Ac: BLEU, AB: VIOLET, AnB: VIOLET, AcB: VIOLET, AcnB: VIOLET } }));
        S.dessine(`<g>${T(690, 110, '1er tirage : sur 52', gras(BLEU, 15) + debut)}${T(690, 134, '2e tirage : sur 51', gras(VIOLET, 15) + debut)}${boite(676, 196, 200, 90, { fond: '#f4f7fc' })}${T(776, 220, 'le camarade :', `font-size="13" font-weight="700" fill="${GRIS}"`)}${T(776, 244, '15/52 × 16/52', gras(r.repondu ? ROUGE : ENCRE, 15))}${T(776, 268, '+ 16/52 × 36/52', gras(ENCRE, 15))}</g>`);
        if (!r.repondu) return;
        const g = S.dessine(`<g><path d="M716 240H836" stroke="${ROUGE}" stroke-width="3"/>${T(776, 312, '≈ 0,3018 : faux', gras(ROUGE, 15))}</g>`);
        if (r.anim) await S.apparait(g, 300);
      } },

    { titre: 'Bayes sur l\'exemple', source: 'S1 · étape 2 (formule de Bayes)',
      texte: 'On a maintenant tout ce qu\'il faut pour répondre à la question de la mission.',
      lecon: '<p>Sur l\'arbre, « sachant B » veut dire : on ne garde que les chemins qui finissent par B. P(A | B) est la <b>part</b> du chemin « A puis B » parmi eux :</p>'
        + APD.f(`P(A | B) = ${frac('P(A ∩ B)', 'P(B)')} = ${frac('0,0905', '0,0905 + 0,2172')}`),
      q: { p: 'Écris le calcul R de P(A | B) avec les objets du notebook, P_AB et P_B.', saisie: {
        verifier: APD.codeR(['P_AB / P_B', 'P_BsA * P_A / P_B'], 'Bayes : P(A ∩ B) divisé par P(B). Les objets s\'appellent P_AB et P_B.'),
        aide: 'objet / objet', essai: 'P_AB / P_B',
        ex: '<code>P_AB / P_B</code> donne 0.2941176 (la console) : sachant que ta carte est un 10, la carte cachée en est un avec la probabilité ≈ 0,294.' } },
      async scene(S, r) {
        S.dessine(arbre({ hl: ['AB'], prod: ['AB', 'AcB'] }));
        if (!r.repondu) return;
        await APD.taper(S, { x: 628, y: 94, w: 250, titre: 'Console R', lignes: ['> P_AB / P_B', '       10 ', '0.2941176 '] }, r.anim);
      } },

    { titre: 'Retourner change le nombre', source: 'S1 · étape 2 (exercice)',
      texte: 'Ici, P(A | B) = P(B | A) = 15/51. Coïncidence ? Pas tout à fait.',
      lecon: '<p>Ici, P(A | B) = P(B | A) parce que P(A) = P(B) : dans Bayes, le rapport P(A) / P(B) vaut 1. Ce n\'est pas le cas en général.</p>'
        + '<p>Reprends l\'exercice du niveau 2 : A = « un as au 1er tirage », B = « une carte de valeur supérieure à 6 au 2e ». On sait que P(A) = 4/52, P(B | A) = 31/51 ≈ 0,608 et P(A ∩ B) ≈ 0,0468. '
        + 'Et P(B) = 32/52 ≈ 0,615 : la 2e carte a la même loi que la 1re, et 32 cartes valent plus de 6.</p>',
      q: { p: 'Que vaut P(A | B), la probabilité que la 1re carte soit un as sachant que la 2e vaut plus de 6 ?', o: [
        ['≈ 0,076', true, 'Bayes : P(A | B) = P(A ∩ B) / P(B) = 0,0468 / 0,615 ≈ 0,076. Très loin de P(B | A) ≈ 0,608 : retourner une condition change le nombre.'],
        ['≈ 0,608', false, '0,608 est P(B | A) : la condition est dans l\'autre sens. Applique Bayes : P(A ∩ B) / P(B).'],
        ['≈ 0,0468', false, '0,0468 est P(A ∩ B), la probabilité des deux événements. Pour « A sachant B », il faut encore diviser par P(B) ≈ 0,615.']] },
      scene(S, r) { S.dessine(`<g>${deuxSens(r)}</g>`); } },

    { titre: 'Exercice : le blackjack d\'entrée', source: 'S1 · étape 3 (exercice)',
      texte: 'Le notebook termine par un exercice qui découpe, lui aussi, en cas.',
      lecon: '<p>Probabilité <b>a priori</b> (avant de voir les cartes) d\'avoir un <b>blackjack</b>, 21, avec les deux premières cartes. Le notebook le note : il faut une carte de valeur 10 et une de valeur 11, dans un ordre ou dans l\'autre.</p>'
        + '<p>Les deux ordres sont deux cas qui ne se recoupent pas : on <b>découpe</b> et on <b>additionne</b>, comme pour les probabilités totales. Chaque cas est un chemin : on multiplie.</p>'
        + APD.f(`P = ${frac('16', '52')} × ${frac('4', '51')} + ${frac('4', '52')} × ${frac('16', '51')}`),
      q: { p: 'Calcule la probabilité d\'un blackjack avec les deux premières cartes.', saisie: {
        verifier: proba(2 * 16 / 52 * 4 / 51, 0.0005, 'Calcule un ordre, 16/52 × 4/51, puis ajoute l\'autre ordre, qui a la même probabilité.'), aide: 'un nombre', essai: '0,0483',
        ex: 'Chaque ordre : 16/52 × 4/51 ≈ 0,0241. Les deux ont la même probabilité, d\'où le code <code>2 * (16/52) * (4/51)</code>, qui donne 0.04826546 : environ une main sur vingt.' } },
      async scene(S, r) {
        const g = S.dessine(`<g>${blackjackSVG(r)}</g>`);
        if (r.repondu && r.anim) await S.apparait(g, 300);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais retourner une probabilité conditionnelle et calculer une probabilité en découpant les cas.'
        + H.cle('la <b>formule de Bayes</b> retourne une condition : P(A | B) = P(A ∩ B) / P(B) = P(B | A) × P(A) / P(B). '
          + 'Son dénominateur vient des <b>probabilités totales</b> : on découpe selon des cas qui couvrent tout sans se recouper, P(B) = P(B | A) × P(A) + P(B | A<sup>C</sup>) × P(A<sup>C</sup>). '
          + 'Sur un arbre : on <b>multiplie</b> le long d\'un chemin, on <b>additionne</b> les chemins. Poids du 1er tirage sur 52, conditionnelles du 2e sur 51. '
          + 'Sans information sur la 1re carte, la 2e a la même loi : P(B) = 16/52. Ici P(A | B) ≈ 0,294.'),
      scene(S) { S.dessine(arbre({ prod: FEUILLES })); } }
  ]
});

/* =====================================================================
   Niveau 4 · Compter les cartes — la manche du notebook (10, 10, 8), cartes sans danger, retirer les cartes vues
   (écart tirerCarte), distributionCondi (match, is.na), loi sachant les cartes vues, P(X ≤ 3 | vues), décision,
   piège des cases, probaX, High-Low, analyseSabot, lecture du compte, mise à jour, vrai as (Entraînement).
   S1, étapes 3-4 ; Entraînement (calculer_score). R vérifié : res$proba (4/49, 3/49, 14/49), sum(res$proba[1:2]) = 0.1632653,
   1 − … = 0.8367347, probaX(res$proba, 3, type = "le") = 0.1632653 ; sans les quatre 2 : [1:2] = 0.1666667 contre 0.08333333 ;
   analyseSabot(cartes_vues) = -2, valeurs[c(5, 6, 10, 3)] = 1 1 -1 1, analyseSabot(c(5, 6, 10, 3), compte = -2) = 0,
   analyseSabot(sabot) = 0 ; calculer_score(as, as, 9) = 21 ; match(10, sabot) = 1, match(12, sabot) = NA.
   ===================================================================== */
const RESTE = v => v === 10 ? 14 : v === 8 ? 3 : 4;                  // le sabot après 10, 10, 8
const LOI4 = VALS.map(v => [v, RESTE(v) / 49]);
/* la jauge du compte High-Low, de −6 à +6 ; aiguille en v */
const GX = v => 450 + v * 52;
const signe = v => v > 0 ? '+' + v : v < 0 ? '−' + (-v) : '0';
function jaugeFond(y0 = 90) {
  let h = `<rect x="${GX(-6.5)}" y="${y0}" width="${GX(-0.5) - GX(-6.5)}" height="56" rx="12" fill="#fdebea"/><rect x="${GX(0.5)}" y="${y0}" width="${GX(6.5) - GX(0.5)}" height="56" rx="12" fill="#e3f6ec"/>`
    + `<rect x="${GX(-0.5)}" y="${y0}" width="${GX(0.5) - GX(-0.5)}" height="56" fill="#f4f7fc"/>`
    + T((GX(-6.5) + GX(-0.5)) / 2, y0 - 36, 'négatif : avantage casino', gras(ROUGE, 15)) + T((GX(0.5) + GX(6.5)) / 2, y0 - 36, 'positif : avantage joueur', gras(VERT, 15))
    + T(GX(0), y0 + 96, 'nul : casino, de peu', `font-size="13" font-weight="700" fill="${GRIS}"`);
  for (let t = -6; t <= 6; t++) h += `<path d="M${GX(t)} ${y0 + 56}v9" stroke="${GRIS}" stroke-width="2"/>` + T(GX(t), y0 + 80, signe(t), `font-size="14" fill="${GRIS}"`);
  return h;
}
const aiguille = (v, y0 = 90) => `<g transform="translate(${GX(v)} 0)"><path d="M0 ${y0 - 2}V${y0 + 58}" stroke="${ENCRE}" stroke-width="4"/><path d="M-11 ${y0 - 26}h22l-11 22z" fill="${ENCRE}"/></g>`;
async function jauge(S, v0, v1, anim, y0 = 90) {
  S.dessine(`<g>${jaugeFond(y0)}</g>`);
  const g = S.dessine(aiguille(anim ? v0 : v1, y0));
  if (anim && v0 !== v1) await S.tween(900, k => g.setAttribute('transform', `translate(${GX(v0 + (v1 - v0) * k) - GX(anim ? v0 : v1)} 0)`));
}
/* une rangée de cases comme dans la sortie de R : noms (valeurs) et probabilités */
function casesR(x, y, noms, probs, titre, hl) {
  let h = T(x, y - 34, titre, `font-size="14" font-weight="700" fill="${GRIS}" ${D.MONO}` + debut);
  noms.forEach((n, j) => {
    const cx = x + j * 64;
    h += T(cx + 32, y - 8, 'case ' + (j + 1), `font-size="12" fill="${GRIS}"`)
      + `<rect x="${cx}" y="${y}" width="64" height="34" fill="${j < 2 ? hl : '#f4f7fc'}" stroke="#c3cde0"/>` + T(cx + 32, y + 23, n, gras(ENCRE, 16))
      + `<rect x="${cx}" y="${y + 34}" width="64" height="28" fill="#fff" stroke="#c3cde0"/>` + T(cx + 32, y + 54, probs[j], `font-size="13" fill="${ENCRE}" ${D.MONO}`);
  });
  return h;
}

function dossier4(r) {
  let m = H.champ('Cartes vues', '10, 10, 8') + H.champ('Joueur', '10 + 8 = 18') + H.champ('Croupier', '10');
  if (vu(r, 1)) m += H.champ('Cartes sans danger', 'valeur ≤ 3', neuf(r, 1));
  let l = '';
  if (vu(r, 2)) l += H.champ('Sabot restant', '49 cartes, 14 dix', neuf(r, 2));
  if (vu(r, 4)) l += H.champ('P(X = 8 | vues)', '3/49 ≈ 0,061', neuf(r, 4));
  if (vu(r, 5)) l += H.champ('P(X ≤ 3 | vues)', '8/49 ≈ 0,163', neuf(r, 5));
  if (vu(r, 6)) l += H.champ('Décision', 'rester (sauter : 0,837)', neuf(r, 6));
  if (vu(r, 8)) l += H.champ('probaX', 'lit les noms des cases', neuf(r, 8));
  let c = '';
  if (vu(r, 9)) c += H.champ('Compte High-Low', '−2', neuf(r, 9));
  if (vu(r, 11)) c += H.champ('Avantage', 'casino', neuf(r, 11));
  if (vu(r, 12)) c += H.champ('Après 5, 6, 10, 3', '0 (équilibré)', neuf(r, 12));
  if (vu(r, 13)) c += H.champ('Vrai as', '11, ou 1 si on dépasse 21', neuf(r, 13));
  return H.env('data', 'La manche', 'sabot du notebook', m)
    + (l ? H.env('paquet', 'La loi sachant les cartes vues', 'distributionCondi', l) : '')
    + (c ? H.env('trame', 'Le comptage', 'High-Low', c) : '')
    + (r.i < 2 ? H.vide('La loi de la prochaine carte s\'ajoutera ici.') : '');
}

JEU.niveau('m2-n4', {
  panneauTitre: 'Le dossier',
  description: 'La première manche du sabot du notebook, la loi de la prochaine carte sachant les cartes vues, puis le compte High-Low',
  astuce: 'Lis « Le cours » avant de répondre. Le dossier garde la manche et le compte. Flèches ← → pour avancer ou reculer.',
  panneau: dossier4,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `On joue une manche avec le sabot du notebook (un paquet, mélangé après <code>set.seed(30)</code>). Les trois premières cartes sont <b>10, 10, 8</b> : le joueur reçoit la 1re et la 3e (10 et 8 : <b>18</b>), le croupier la 2e (un 10).
        <p>Deux décisions t'attendent. <b>Tirer ou rester ?</b> Pour le savoir, il faut la loi de la prochaine carte <b>sachant les cartes déjà vues</b>. Puis : le sabot restant est-il <b>favorable</b> au joueur ou au casino ? C'est le <b>comptage de cartes</b>, avec la méthode High-Low.</p>`,
      scene: (S, r) => manche(S, r.anim, { lignes: ['sabot du notebook'] }) },

    { titre: 'Quelle carte peut-on tirer ?', source: 'S1 · étape 3',
      texte: 'Le joueur a 18. S\'il tire, que doit-il recevoir pour ne pas perdre ?',
      lecon: '<p>Si le joueur tire une carte, il ajoute sa valeur à 18. Dépasser 21, c\'est perdre (niveau 1). Dans le notebook, <b>l\'as vaut toujours 11</b>.</p>',
      q: { p: 'Avec 18, quelles cartes ne font pas dépasser 21 ?', o: [
        ['Les valeurs 2 et 3', true, '18 + 2 = 20 et 18 + 3 = 21 : sans danger. Dès 4, on dépasse : 18 + 4 = 22. Il faut une carte de valeur 3 ou moins.'],
        ['2, 3 et l\'as', false, 'Dans le notebook, l\'as vaut 11 : 18 + 11 = 29, on dépasse. (Avec la vraie règle, l\'as vaudrait 1 : on le verra à la fin.)'],
        ['Toutes les valeurs jusqu\'à 4', false, '18 + 4 = 22 &gt; 21 : un 4 fait déjà perdre. Il faut 3 ou moins.']] },
      async scene(S, r) {
        const X = v => 100 + (v - 17) * 52;
        let h = carte(10, 110, 80, { s: .8 }) + carte(8, 160, 80, { s: .8, rouge: true }) + T(200, 86, '10 + 8 = 18', gras(ENCRE, 18) + debut)
          + `<rect x="${X(17.5)}" y="226" width="${X(21.5) - X(17.5)}" height="20" fill="${VERT}" opacity=".25"/><rect x="${X(21.5)}" y="226" width="${X(30.5) - X(21.5)}" height="20" fill="${ROUGE}" opacity=".2"/>`
          + `<path d="M${X(17)} 246H${X(30.4)}" stroke="${GRIS}" stroke-width="2.5"/>` + T((X(17.5) + X(21.5)) / 2, 278, 'au plus 21 : on reste en jeu', gras(VERT, 14)) + T((X(21.5) + X(30.5)) / 2, 278, 'plus de 21 : perdu', gras(ROUGE, 14));
        for (let v = 17; v <= 30; v++) h += `<path d="M${X(v)} 246v8" stroke="${GRIS}" stroke-width="2"/>` + T(X(v), 300, String(v), `font-size="13" fill="${GRIS}"`);
        h += `<circle cx="${X(18)}" cy="236" r="9" fill="${ENCRE}"/>` + T(X(18) - 14, 214, 'main : 18', gras(ENCRE, 14) + fin);
        S.dessine(`<g>${h}</g>`);
        if (!r.repondu) return;
        const saut = (v, t, c) => `<path d="M${X(v)} 204V222" stroke="${c}" stroke-width="2.5"/><path d="M${X(v) - 5} 216l5 7 5-7" fill="none" stroke="${c}" stroke-width="2.5"/><circle cx="${X(v)}" cy="236" r="7" fill="${c}"/>` + T(X(v), 196, t, gras(c, 14));
        const arcAs = `<path d="M${X(18)} 224Q${(X(18) + X(29)) / 2} 54 ${X(29)} 224" fill="none" stroke="${ROUGE}" stroke-width="3" stroke-dasharray="7 6"/>` + T((X(18) + X(29)) / 2, 130, 'as : +11', gras(ROUGE, 14));
        const g = S.dessine(`<g>${saut(20, '+2', VERT)}${saut(21, '+3', VERT)}${saut(22, '+4', ROUGE)}${arcAs}<circle cx="${X(29)}" cy="236" r="7" fill="${ROUGE}"/></g>`);
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Retirer les cartes vues', source: 'S1 · étape 3',
      texte: 'Pour connaître les chances du joueur, il faut savoir ce qui reste dans le sabot.',
      lecon: '<p>Au niveau 2, on retirait une carte et on recomptait. On <b>généralise</b> : on retire du sabot <b>toutes les cartes déjà vues</b>, puis on recompte. Le tableau obtenu est la <b>loi de la prochaine carte sachant les cartes vues</b>.</p>'
        + APD.r(['cartes_vues <- sabot[1:3]', 'cartes_vues'], ['[1] 10 10  8'])
        + '<p><b>Remarque sur le notebook :</b> il écrit <code>cartes_vues &lt;- tirerCarte(sabot, 3)</code>, mais sa fonction <code>tirerCarte</code> se termine par <code>return(carte)</code> alors que sa variable s\'appelle <code>cartes</code>. Telle quelle, R s\'arrête sur l\'erreur « object \'carte\' not found ». On prend donc directement les trois premières cartes, <code>sabot[1:3]</code>.</p>',
      q: { p: 'Combien reste-t-il de cartes de valeur 10 dans le sabot ?', saisie: {
        verifier: APD.nombre(14, 0, 'Au départ, 16 cartes valent 10. Combien en a-t-on vu ?'), aide: 'un nombre entier', essai: '14',
        ex: '16 − 2 = 14 : un 10 pour le joueur, un pour le croupier. Il reste 49 cartes en tout, dont seulement 3 de valeur 8.' } },
      async scene(S, r) {
        S.dessine(`<g>${grille(60, 110, { titre: 'sabot   # cartes vues en pointillé', style: (i, v) => i < 3 ? { op: .22, pointille: true } : r.repondu && v === 10 ? SURL : {} })}</g>`);
        S.dessine(`<g>${boite(540, 60, 330, 150, { fond: '#f4f7fc' })}${T(705, 86, 'cartes_vues : sorties du sabot', gras(GRIS, 14))}${carte(10, 625, 148, { s: .85 })}${carte(10, 705, 148, { s: .85, rouge: true, symbole: '♦' })}${carte(8, 785, 148, { s: .85, rouge: true })}${T(705, 250, '52 − 3 = 49 cartes restent', gras(ENCRE, 16))}</g>`);
        if (!r.repondu) return;
        const g = S.dessine(`<g>${T(705, 278, 'dont 14 de valeur 10', gras(BRUN, 16))}${T(705, 302, 'et 3 de valeur 8', `font-size="15" font-weight="700" fill="${ENCRE}"`)}</g>`);
        if (r.anim) await S.apparait(g, 300);
      } },

    { titre: 'La fonction distributionCondi', source: 'S1 · étape 3',
      texte: 'Le notebook écrit une fonction qui retire les cartes vues une à une.',
      lecon: APD.r(['distributionCondi <- function(sabot, cartes_vues){', '    new_sabot <- sabot', '    for (c in cartes_vues) {          # chaque carte vue, l\'une après l\'autre', '        idx <- match(c, new_sabot)    # rang de la 1re carte de cette valeur',
        '        if (!is.na(idx)) {', '            new_sabot <- actuSabot(new_sabot, idx)', '        }', '    }', '    return(list("sabot" = new_sabot,', '                "proba" = prop.table(table(new_sabot))))', '}'])
        + '<p><code>match(c, new_sabot)</code> rend le <b>rang</b> de la première carte de valeur c. Si la valeur n\'est plus dans le sabot, <code>match</code> rend <code>NA</code> (valeur manquante) : le test <code>!is.na(idx)</code> évite alors de retirer quoi que ce soit. La fonction rend une liste : le sabot restant, et sa loi.</p>',
      q: { p: 'Avec le sabot du notebook (dans la scène), que renvoie match(10, sabot) ? (tu peux cliquer)', o: [
        ['1', true, 'La première carte du sabot est un 10 : son rang est 1. match s\'arrête à la première carte trouvée.', 'rang1'],
        ['16', false, '16 est le nombre de 10 (table(sabot)[9]). match ne compte pas : il donne le <b>rang</b> de la première carte de cette valeur.'],
        ['NA', false, 'match rend NA seulement si la valeur est absente, par exemple match(12, sabot). Il y a des 10 dans le sabot.']] },
      async scene(S, r) {
        let h = '';
        for (let j = 0; j < 13; j++) h += T(60 + j * 34, 74, String(j + 1), `font-size="12" font-weight="700" fill="${GRIS}"`);
        S.dessine(`<g>${T(46, 50, 'rang :', `font-size="13" font-weight="700" fill="${GRIS}"` + debut)}${h}${grille(60, 120, { style: i => i === 0 ? { k: 'rang1', ...(r.repondu ? SURL : {}) } : {} })}</g>`);
        if (!r.repondu) return;
        const g = S.dessine(`<g>${D.fleche(560, 90, 76, 90, { couleur: BRUN, ep: 3 })}${T(700, 96, 'match(10, sabot) → 1', `font-size="16" font-weight="800" fill="${BRUN}" ${D.MONO}`)}${T(700, 136, 'match(12, sabot) → NA', `font-size="15" font-weight="700" fill="${GRIS}" ${D.MONO}`)}</g>`);
        if (r.anim) await S.apparait(g, 300);
      } },

    { titre: 'La loi sachant les cartes vues', source: 'S1 · étape 3',
      texte: 'On applique la fonction aux trois cartes vues.',
      lecon: APD.r(['res <- distributionCondi(sabot, cartes_vues)', 'res$proba'], ['new_sabot', '         2          3          4          5          6          7          8 ', '0.08163265 0.08163265 0.08163265 0.08163265 0.08163265 0.08163265 0.06122449 ', '         9         10         11 ', '0.08163265 0.28571429 0.08163265 '])
        + '<p>Chaque nombre est un effectif divisé par <b>49</b>, le nombre de cartes restantes. <code>res$proba</code> lit le champ « proba » de la liste.</p>',
      q: { p: 'Quelle valeur a la probabilité 0,06122449, et pourquoi ? (tu peux cliquer sur une barre)', colonne: true, o: [
        ['La valeur 8 : il n\'en reste que 3 sur 49', true, '3/49 ≈ 0,0612 : un 8 est sorti (la 3e carte). Les autres valeurs ordinaires gardent 4/49 ≈ 0,0816.', 'v8'],
        ['La valeur 10 : il en reste 14', false, '14/49 ≈ 0,2857 : c\'est la grande barre. 0,0612 est plus petit que 4/49.', 'v10'],
        ['La valeur 2 : il en reste 4', false, '4/49 ≈ 0,0816 : aucun 2 n\'est sorti. Cherche la valeur dont une carte est partie sans être un 10.', 'v2']] },
      async scene(S, r) {
        const b = barres(LOI4, { couleur: v => r.repondu && v === 8 ? BRUN : '#e0a96b', k: v => 'v' + v, etiquette: r.repondu ? v => RESTE(v) + '/49' : null });
        const g = S.dessine(`<g>${T(80, 34, 'res$proba : loi de la prochaine carte sachant 10, 10, 8', `font-size="15" font-weight="700" fill="${GRIS}" ${D.MONO}` + debut)}${b.svg}</g>`);
        if (r.repondu && r.anim) await S.apparait(g, 300);
      } },

    { titre: 'La probabilité de ne pas sauter', source: 'S1 · étape 3',
      texte: 'Le joueur ne peut tirer sans danger qu\'une carte de valeur 3 ou moins.',
      lecon: '<p>Il faut une carte de valeur <b>3 ou moins</b>. Aucun 2 ni aucun 3 n\'est sorti : il en reste quatre de chaque.</p>'
        + APD.f(`P(X ≤ 3 | cartes vues) = ${frac('4 + 4', '49')}`)
        + '<p>En R, le notebook additionne les deux premières cases : <code>sum(res$proba[1:2])</code>.</p>',
      q: { p: 'Calcule P(X ≤ 3 | cartes vues).', saisie: {
        verifier: proba(8 / 49, 0.001, 'Quatre 2 et quatre 3 restent, sur 49 cartes.'), aide: 'un nombre ou une fraction', essai: '0,163',
        ex: '8/49 ≈ 0,163. <code>sum(res$proba[1:2])</code> donne 0.1632653.' } },
      async scene(S, r) {
        const b = barres(LOI4, { couleur: v => v <= 3 ? VERT : '#c9d1e0' }), R = b.R;
        const g = S.dessine(`<g>${b.svg}${accolade(R.X(2) - 24, R.X(3) + 24, R.Y(4 / 49) - 30, r.repondu ? '[1:2] : 8/49 ≈ 0,163' : '[1:2] : ?', VERT)}</g>`);
        if (r.repondu && r.anim) await S.apparait(g, 300);
      } },

    { titre: 'Tirer ou rester ?', source: 'S1 · étape 3',
      texte: 'Il reste à décider.',
      lecon: '<p>Si le joueur tire, il dépasse 21 dans tous les autres cas : c\'est la probabilité contraire.</p>'
        + APD.f('P(dépasser 21) = 1 − 0,163 = 0,837')
        + APD.r(['1 - sum(res$proba[1:2])'], ['[1] 0.8367347']),
      q: { p: 'Avec 18, que doit faire le joueur ?', colonne: true, o: [
        ['Rester : en tirant, il dépasserait 21 environ 84 fois sur 100', true, 'P(dépasser 21) ≈ 0,837. Le notebook conclut de même : la décision raisonnable est de rester.'],
        ['Tirer : 18, c\'est encore loin de 21', false, 'Il ne reste que 3 points de marge : seules 8 cartes sur 49 (les 2 et les 3) ne le font pas sauter.'],
        ['Tirer : le croupier montre un 10', false, 'La carte du croupier ne change pas le risque de sauter en tirant : 0,837. Rester garde la main à 18.']] },
      async scene(S, r) {
        S.dessine(`<g>${carte(10, 410, 76, { s: .8 })}${carte(8, 460, 76, { s: .8, rouge: true })}${T(500, 82, '18', gras(ENCRE, 20) + debut)}`
          + `${boite(110, 150, 320, 170, { fond: '#fdebea', trait: ROUGE, ep: 3 })}${T(270, 190, 'Tirer', gras(ROUGE, 22))}${T(270, 232, 'P(sauter) = 1 − 0,163', gras(ENCRE, 17))}${T(270, 264, '= 0,837', gras(ROUGE, 22))}`
          + `${boite(470, 150, 320, 170, { fond: '#e3f6ec', trait: VERT, ep: 3 })}${T(630, 190, 'Rester', gras(VERT, 22))}${T(630, 240, 'la main reste à 18', gras(ENCRE, 17))}</g>`);
        if (!r.repondu) return;
        const g = S.dessine(APD.tampon(630, 290, 'RESTER', VERT));
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Le piège des cases', source: 'S1 · étape 3',
      texte: 'Le calcul sum(res$proba[1:2]) a marché ici. Marcherait-il toujours ?',
      lecon: '<p><code>sum(res$proba[1:2])</code> additionne les <b>deux premières cases</b> du tableau. Ce sont les valeurs 2 et 3 seulement parce qu\'il reste des 2 et des 3. Si une valeur disparaît du sabot, sa case disparaît, et les suivantes <b>se décalent</b>.</p>',
      q: { p: 'Si les quatre 2 étaient déjà sortis, que donnerait res$proba[1:2] ?', colonne: true, o: [
        ['Les probabilités des valeurs 3 et 4 : les cases se sont décalées', true, 'Plus de case « 2 » : la case 1 est la valeur 3, la case 2 la valeur 4. La somme vaudrait 0,1667 alors que P(X ≤ 3) ne vaut que 0,0833 (4 cartes sur 48).'],
        ['Les probabilités des valeurs 2 et 3, comme avant', false, 'Une valeur absente n\'a pas de case dans table : les cases se décalent. La case 1 devient la valeur 3.'],
        ['Une erreur de R', false, 'R ne signale rien : il additionne les deux premières cases, quelles qu\'elles soient. C\'est ce qui rend le piège dangereux.']] },
      async scene(S, r) {
        const p1 = ['0,0816', '0,0816', '0,0816', '0,0816', '0,0816', '0,0816', '0,0612', '0,0816', '0,2857', '0,0816'];
        const p2 = ['0,0833', '0,0833', '0,0833', '0,0833', '0,0833', '0,0833', '0,0833', '0,3333', '0,0833'];
        S.dessine(`<g>${casesR(130, 76, ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11'], p1, 'res$proba   # cartes vues : 10, 10, 8', '#e3f6ec')}${T(258, 166, '[1:2] → les valeurs 2 et 3', gras(VERT, 15))}`
          + `${casesR(130, 236, ['3', '4', '5', '6', '7', '8', '9', '10', '11'], p2, 'si les quatre 2 étaient sortis', r.repondu ? '#fdebea' : '#fff6c9')}${T(258, 326, r.repondu ? '[1:2] → les valeurs 3 et 4 !' : '[1:2] → ?', gras(r.repondu ? ROUGE : ENCRE, 15))}</g>`);
      } },

    { titre: 'Une fonction qui lit les noms : probaX', source: 'S1 · étape 3',
      texte: 'Le notebook généralise le calcul dans une fonction qui ne dépend plus de la position des cases.',
      lecon: APD.r(['probaX <- function(distrib, val, type=c(\'l\', \'le\', \'e\', \'ge\', \'g\')){', '    switch(type,', '        l  = { return(sum(distrib[as.numeric(names(distrib)) < val])) },', '        le = { return(sum(distrib[as.numeric(names(distrib)) <= val])) },',
        '        e  = { return(unname(distrib[as.numeric(names(distrib)) == val])) },', '        ge = { return(sum(distrib[as.numeric(names(distrib)) >= val])) },', '        g  = { return(sum(distrib[as.numeric(names(distrib)) > val])) })', '}'])
        + '<p><code>names(distrib)</code> donne les noms des cases (les valeurs des cartes, en texte) ; <code>as.numeric</code> les change en nombres. La fonction additionne les cases dont la <b>valeur</b> vérifie la condition, quelle que soit leur position. '
        + '<code>switch</code> choisit le cas selon <code>type</code> (la scène donne les cinq).</p>',
      q: { p: 'Écris l\'appel probaX qui donne P(X ≤ 3) sachant les cartes vues (la loi est dans res$proba).', saisie: {
        verifier: APD.codeR(['probaX(res$proba, 3, type = "le")', 'probaX(res$proba, 3, "le")', 'probaX(distrib = res$proba, val = 3, type = "le")'], 'probaX(loi, valeur, type) : « inférieur ou égal » s\'écrit "le".'),
        aide: 'probaX(…, …, type = "…")', essai: 'probaX(res$proba, 3, type = "le")',
        ex: 'Le notebook écrit <code>P_Xle3 &lt;- probaX(res$proba, 3, type="le")</code> : 0.1632653, comme <code>sum(res$proba[1:2])</code>, mais sans dépendre de la position des cases.' } },
      async scene(S, r) {
        const L = [['"l"', '&lt;', 'strictement inférieur'], ['"le"', '≤', 'inférieur ou égal'], ['"e"', '=', 'égal'], ['"ge"', '≥', 'supérieur ou égal'], ['"g"', '&gt;', 'strictement supérieur']];
        let h = T(60, 50, 'type', gras(GRIS, 14) + debut) + T(150, 50, 'condition', gras(GRIS, 14) + debut);
        L.forEach(([t, s, m], j) => {
          const y = 70 + j * 52, on = r.repondu && j === 1;
          h += boite(46, y, 380, 44, { rx: 10, fond: on ? '#fff3d6' : '#fff', trait: on ? BRUN : '#d6deee' }) + T(64, y + 28, t, `font-size="16" font-weight="800" fill="${BLEU}" ${D.MONO}` + debut)
            + T(150, y + 29, 'valeur ' + s + ' val', gras(ENCRE, 16) + debut) + T(300, y + 28, m, `font-size="13" fill="${GRIS}"` + debut);
        });
        S.dessine(`<g>${h}</g>`);
        if (!r.repondu) return;
        await APD.taper(S, { x: 460, y: 120, w: 420, titre: 'Console R', lignes: ['> P_Xle3 <- probaX(res$proba, 3, type="le")', '> P_Xle3', '[1] 0.1632653'] }, r.anim);
      } },

    { titre: 'Un seul nombre : High-Low', source: 'S1 · « Tricher » au blackjack',
      texte: 'Au casino, impossible de retenir chaque carte. Le comptage résume le sabot en un nombre.',
      lecon: '<p>Un sabot de 6 paquets compte 312 cartes : impossible de toutes les retenir. La méthode de comptage la plus connue, <b>High-Low</b>, proposée par le probabiliste américain Edward Thorp en 1962, ne garde qu\'<b>un nombre</b> : le <b>compte</b>. À chaque carte vue, on lui ajoute :</p>'
        + H.table(['Valeur de la carte', 'Score'], [['2 à 6 (≤ 6)', '+1'], ['7, 8, 9', '0'], ['10 et as (≥ 10)', '−1']]),
      q: { p: 'Cartes vues : 10, 10, 8. Que vaut le compte ?', saisie: {
        verifier: entier(-2, 'Additionne le score de chaque carte : −1 pour une carte ≥ 10, 0 pour 7, 8 ou 9.'), aide: 'un nombre entier, par exemple 3 ou -1', essai: '-2',
        ex: '(−1) + (−1) + 0 = −2 : deux cartes fortes sont sorties.' } },
      async scene(S, r) {
        const sc = [-1, -1, 0];
        let h = `${boite(110, 290, 200, 46, { fond: '#e3f6ec', trait: VERT })}${T(210, 319, '2 à 6 : +1', gras(VERT, 16))}${boite(350, 290, 200, 46, { fond: '#f4f7fc' })}${T(450, 319, '7, 8, 9 : 0', gras(GRIS, 16))}${boite(590, 290, 200, 46, { fond: '#fdebea', trait: ROUGE })}${T(690, 319, '10 et as : −1', gras(ROUGE, 16))}`;
        [[10, {}], [10, { rouge: true, symbole: '♦' }], [8, { rouge: true }]].forEach(([v, o], j) => { h += carte(v, 230 + j * 110, 130, { s: 1.15, ...o }); });
        S.dessine(`<g>${h}</g>`);
        if (!r.repondu) return;
        const g = S.dessine(`<g>${sc.map((s, j) => T(230 + j * 110, 230, signe(s), gras(s < 0 ? ROUGE : GRIS, 22))).join('')}${boite(600, 100, 220, 70, { fond: '#fff3d6', trait: BRUN, ep: 3 })}${T(710, 145, 'compte = −2', gras(BRUN, 22))}</g>`);
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'High-Low en R : analyseSabot', source: 'S1 · étape 4',
      texte: 'Le notebook range les scores dans un vecteur et va les y chercher.',
      lecon: APD.r(['analyseSabot <- function(cartes_vues, compte=0){', '    # la valeur 1 n\'apparaitra jamais, on lui attribue un score de 0', '    valeurs <- c(0, rep(1, 5), rep(0, 3), rep(-1, 2))', '    names(valeurs) <- c(1:11)', '    compte <- compte + sum(valeurs[cartes_vues])', '    return(compte)', '}', 'analyseSabot(cartes_vues)'], ['[1] -2'])
        + '<p><code>valeurs</code> a 11 cases : la case de rang v contient le score de la carte de valeur v (case 1 : 0 ; cases 2 à 6 : +1 ; cases 7 à 9 : 0 ; cases 10 et 11 : −1). <code>valeurs[cartes_vues]</code> va donc chercher le score de chaque carte vue.</p>',
      q: { p: 'Que renvoie valeurs[c(5, 6, 10, 3)] ?', colonne: true, o: [
        ['1, 1, −1, 1 : les scores des cartes 5, 6, 10 et 3', true, 'Cases 5, 6 et 3 : +1 ; case 10 : −1. R affiche les noms des cases au-dessus (5 6 10 3), puis les scores (1 1 -1 1).'],
        ['5, 6, 10, 3', false, 'Ce sont les cartes elles-mêmes, utilisées comme <b>rangs</b>. valeurs[…] renvoie ce qu\'il y a dans ces cases : les scores.'],
        ['1, 1, 0, 1', false, 'La case 10 contient −1, pas 0 : une carte de valeur 10 fait baisser le compte.']] },
      async scene(S, r) {
        const SC = [0, 1, 1, 1, 1, 1, 0, 0, 0, -1, -1], VX = i => 92 + (i - 1) * 66, choisis = [5, 6, 10, 3];
        let h = T(450, 40, 'valeurs[c(5, 6, 10, 3)]', `font-size="16" font-weight="800" fill="${GRIS}" ${D.MONO}`) + T(40, 214, 'case', `font-size="12" font-weight="700" fill="${GRIS}"` + debut);
        SC.forEach((s, j) => {
          const i = j + 1, on = r.repondu && choisis.includes(i);
          h += T(VX(i), 214, String(i), `font-size="13" font-weight="700" fill="${GRIS}"`) + boite(VX(i) - 28, 222, 56, 44, { rx: 8, fond: on ? '#fff3d6' : s > 0 ? '#e3f6ec' : s < 0 ? '#fdebea' : '#f4f7fc', trait: on ? BRUN : '#c3cde0', ep: on ? 3 : 2 })
            + T(VX(i), 251, signe(s), gras(s > 0 ? VERT : s < 0 ? ROUGE : GRIS, 18));
        });
        choisis.forEach(v => { h += carte(v, VX(v), 110, { s: .8, rouge: v === 6 || v === 3 }); });
        S.dessine(`<g>${h}</g>`);
        if (!r.repondu) return;
        const g = S.dessine(`<g>${choisis.map(v => D.fleche(VX(v), 146, VX(v), 198, { couleur: BRUN, ep: 3 })).join('')}${boite(300, 300, 300, 66, { fond: '#1e293b', trait: '#1e293b' })}${T(450, 326, ' 5  6 10  3 ', `font-size="15" fill="#e2e8f0" ${D.MONO} xml:space="preserve"`)}${T(450, 350, ' 1  1 -1  1 ', `font-size="15" fill="#e2e8f0" ${D.MONO} xml:space="preserve"`)}</g>`);
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Lire le compte', source: 'S1 · étape 4',
      texte: 'Que veut dire un compte de −2 ?',
      lecon: H.table(['Compte', 'Ce qu\'il dit du sabot restant', 'Avantage'], [['négatif', 'il manque des cartes fortes : le croupier a moins de chances de sauter (dépasser 21)', 'casino'], ['nul', 'équilibré', 'casino, de peu'], ['positif', 'il reste beaucoup de cartes fortes', 'joueur']])
        + '<p><b>Attention au signe :</b> on <b>retire</b> 1 quand une carte forte sort, parce que ce qui compte est ce qui <b>reste</b> dans le sabot. Sur un paquet complet, le compte final vaut 0 : 20 cartes à +1 (2 à 6) et 20 à −1 (10 et as) ; <code>analyseSabot(sabot)</code> donne bien 0.</p>',
      q: { p: 'Le compte vaut −2 après 10, 10, 8. Qui est avantagé ?', colonne: true, o: [
        ['Le casino : deux cartes fortes sont parties, il en reste moins dans le sabot', true, 'Compte négatif : déficit de cartes fortes. Sans elles, le croupier saute moins souvent : le jeu favorise le casino.'],
        ['Le joueur : il a reçu un 10', false, 'Le compte ne juge pas ta main : il décrit le sabot <b>restant</b>. Moins de cartes fortes y restent : avantage casino.'],
        ['Personne : le compte ne dit rien', false, 'Il dit de quel côté penche le sabot : négatif, avantage casino ; positif, avantage joueur.']] },
      async scene(S, r) {
        await jauge(S, -2, -2, false);
        S.dessine(`<g>${T(GX(-2), 232, 'compte : −2', gras(ENCRE, 17))}</g>`);
        if (!r.repondu) return;
        const g = S.dessine(APD.tampon(260, 320, 'AVANTAGE CASINO', ROUGE));
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Mettre le compte à jour', source: 'S1 · étape 4',
      texte: 'La partie continue : d\'autres cartes sortent.',
      lecon: '<p>Le compte s\'<b>actualise</b> tout au long de la partie : l\'argument <code>compte</code> reçoit le compte précédent, et on n\'ajoute que les nouvelles cartes vues.</p>'
        + '<p>Il aide à choisir sa <b>mise de départ</b>, et à décider de <b>doubler</b> (mise doublée, une seule carte de plus), ce qui est permis quand le total des deux premières cartes est entre 9 et 11 : le bon choix dépend de à quel point le sabot est favorable.</p>',
      q: { p: 'Le compte vaut −2. Sortent ensuite 5, 6, 10 et 3. Écris l\'appel analyseSabot qui donne le nouveau compte.', saisie: {
        verifier: APD.codeR(['analyseSabot(c(5, 6, 10, 3), compte = -2)', 'analyseSabot(c(5, 6, 10, 3), -2)', 'analyseSabot(cartes_vues = c(5, 6, 10, 3), compte = -2)'], 'D\'abord le vecteur des nouvelles cartes, c(5, 6, 10, 3), puis compte = le compte précédent.'),
        aide: 'analyseSabot(c(…), compte = …)', essai: 'analyseSabot(c(5, 6, 10, 3), compte = -2)',
        ex: 'Il renvoie 0 : −2 + (1 + 1 − 1 + 1) = 0. Trois petites cartes et une forte sont sorties : le sabot redevient équilibré.' } },
      async scene(S, r) {
        const v = r.repondu ? 0 : -2;
        await jauge(S, -2, v, r.anim && r.repondu);
        let h = T(GX(v), 232, 'compte : ' + signe(v), gras(ENCRE, 17));
        [5, 6, 10, 3].forEach((c, j) => { h += carte(c, 300 + j * 100, 310, { s: .75, rouge: j % 2 === 1 }) + (r.repondu ? T(345 + j * 100, 318, signe(c >= 10 ? -1 : 1), gras(c >= 10 ? ROUGE : VERT, 18)) : ''); });
        S.dessine(`<g>${h}</g>`);
      } },

    { titre: 'Le vrai as : 1 ou 11', source: 'Entraînement · calculer_score',
      texte: 'Le notebook compte toujours l\'as 11. Le script d\'entraînement applique la vraie règle.',
      lecon: '<p>Le script <code>Entrainement (4).R</code> fait jouer de vraies manches dans la console (H pour tirer, S pour rester ; sabot de 4 paquets ; le croupier tire tant qu\'il a moins de 17). Il applique la <b>vraie règle de l\'as</b> : 11, sauf si cela fait dépasser 21 ; il vaut alors 1.</p>'
        + APD.r(['# dans calculer_score(main) : chaque as est d\'abord compté 11', 'while (score > 21 && as_compte > 0) {', '  score <- score - 10', '  as_compte <- as_compte - 1', '}'])
        + '<p>Tant que le score dépasse 21 et qu\'il reste un as compté 11, cet as passe à 1 : on retire 10.</p>',
      q: { p: 'Une main as, as, 9 : quel score calcule calculer_score ?', saisie: {
        verifier: entier(21, 'Compte d\'abord chaque as 11, puis retire 10 tant que le score dépasse 21 et qu\'il reste un as compté 11.'), aide: 'un nombre entier', essai: '21',
        ex: '11 + 11 + 9 = 31 &gt; 21 : un as passe à 1, score 21. 21 ne dépasse plus 21 : la boucle s\'arrête (vérifié en R : 21).' } },
      async scene(S, r) {
        const xs = [300, 410, 520];
        S.dessine(`<g>${carte(11, xs[0], 140, { s: 1.15 })}${carte(11, xs[1], 140, { s: 1.15, rouge: true, symbole: '♦' })}${carte(9, xs[2], 140, { s: 1.15 })}`
          + `${T(xs[0], 230, '11', gras(r.repondu ? GRIS : ENCRE, 20))}${T(xs[1], 230, '11', gras(ENCRE, 20))}${T(xs[2], 230, '9', gras(ENCRE, 20))}${T(720, 150, '11 + 11 + 9 = 31', gras(ROUGE, 19))}${T(720, 176, '31 &gt; 21 et un as compté 11', `font-size="14" font-weight="700" fill="${GRIS}"`)}</g>`);
        if (!r.repondu) return;
        if (r.anim) await S.pause(400);
        const g = S.dessine(`<g><path d="M${xs[0] - 16} 223H${xs[0] + 16}" stroke="${ROUGE}" stroke-width="3"/>${T(xs[0], 262, '1', gras(VERT, 24))}${T(720, 250, '1 + 11 + 9 = 21', gras(VERT, 20))}${T(720, 276, 'score : 21, la boucle s\'arrête', `font-size="14" font-weight="700" fill="${GRIS}"`)}</g>`);
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais calculer la loi de la prochaine carte à partir des cartes vues, et résumer le sabot par un compte.'
        + H.cle('la <b>loi de la prochaine carte sachant les cartes vues</b> s\'obtient en retirant ces cartes du sabot, puis en recomptant (<code>distributionCondi</code>) : après 10, 10, 8, P(X ≤ 3) = 8/49 ≈ 0,163, donc on <b>reste</b>. '
          + '<code>probaX</code> lit les <b>noms</b> des cases, pas leur position. <b>High-Low</b> résume le sabot en un nombre : +1 pour 2 à 6, 0 pour 7 à 9, −1 pour 10 et as ; négatif, le casino est avantagé ; positif, le joueur. '
          + '<code>analyseSabot(cartes, compte)</code> le met à jour.'),
      async scene(S) {
        await jauge(S, 0, 0, false);
        S.dessine(`<g>${T(GX(0), 232, 'compte : 0', gras(ENCRE, 17))}${carte(10, 330, 320, { s: .7 })}${carte(10, 380, 320, { s: .7, rouge: true, symbole: '♦' })}${carte(8, 430, 320, { s: .7, rouge: true })}${T(470, 326, 'P(X ≤ 3 | vues) = 8/49 → rester', gras(BRUN, 16) + debut)}</g>`);
      } }
  ]
});
})();
