/* Monde 9 · Réseau bayésien — cours 9 : tables de probabilités et inférence. Niveaux m9-n1 à m9-n5.
   Source : session4.ipynb de l'ancien dossier (~/Documents/Cours /Analyse de probabilite /), « Étape 3 : Apprentissage
   d'un réseau bayésien », données Diabete_dataset.rds. Page de cours : projet campus, cours/09-reseau-bayesien.md (sections 1 à 9).
   bnlearn et gRain ne sont pas installés : les sorties de gs, bn.fit, querygrain et map sont recopiées du notebook.
   Contrôle en R de base (R 4.6.1, Rscript) : les six tables (table, prop.table), la marginale P(D = OUI) = 0,5026498,
   P(D = OUI | C = OUI) = 0,797347, P(C = OUI | D = OUI, H = OUI) = 0,6132083 et le MAP (0,5582982) coïncident avec le
   notebook ; P(C = OUI | D = OUI) = 0,7755358, P(S = OUI | D = OUI) = 0,8731692, P(S = OUI | D = OUI, H = OUI) = 0,6445068
   ont été calculées par énumération des 64 combinaisons de la loi jointe factorisée.
   Écarts du notebook : la cellule de l'exercice « cancer sachant diabétique » est vide (0,776 calculé ici) ; l'argument
   nodes = de querygrain(…, type = 'joint') est laissé vide (complété par les quatre variables non observées). */
(() => {
const { D, H } = JEU;
const txt = D.txt;
const VIOLET = '#7c3aed', ORANGE = '#c2410c', TEAL = '#0e7490', ROSE = '#be185d', BLEU = '#2554c7', VERT = '#157347', ROUGE = '#b42318', ENCRE = '#1b2440', GRIS = '#9aa6bd';
const vu = (r, k) => r.i > k || (r.i === k && r.repondu);
const neuf = (r, k) => (r.i === k && r.repondu ? 'new' : '');
const num3 = v => v.toFixed(3).replace('.', ',');

JEU.css(`
.m9-arc{cursor:pointer}
.m9-arc.cible:hover{filter:drop-shadow(0 0 4px #f59e0b)}
`);

/* ---------------- Le réseau du diabète (S4, cellule 3 : gs avec whitelist S → C) ---------------- */
const RN = 26;
const P = { S: [300, 60], H: [560, 60], C: [140, 175], D: [430, 175], I: [430, 290], Hy: [690, 290] };
const NOEUDS = ['S', 'H', 'C', 'D', 'I', 'Hy'];
const ARCS = [['S', 'C'], ['S', 'D'], ['H', 'D'], ['D', 'I'], ['I', 'Hy']];
const PARENTS = { S: [], H: [], C: ['S'], D: ['H', 'S'], I: ['D'], Hy: ['I'] };
/* styles de nœud : [trait, fond] */
const ST = { neutre: [ENCRE, '#fff'], actif: [VIOLET, '#ede4ff'], parent: [ORANGE, '#ffedd5'], enfant: [TEAL, '#cffafe'], copar: [ROSE, '#fce7f3'],
  indep: [BLEU, '#dbe6ff'], gris: [GRIS, '#f1f4f9'], ok: [VERT, '#e3f6ec'], bloque: [ROUGE, '#fdebea'] };
const pastille = (x, y, t, c = ENCRE) => { const w = String(t).length * 7 + 18;
  return `<g><rect x="${x - w / 2}" y="${y - 11}" width="${w}" height="21" rx="10.5" fill="${c}"/>${txt(x, y + 4.5, t, 'font-size="12" font-weight="800" fill="#fff"')}</g>`; };
const arcsVers = (n, c) => Object.fromEntries(PARENTS[n].map(p => [`${p}-${n}`, c]));
const arcsCoul = (ks, c) => Object.fromEntries(ks.map(k => [k, c]));

/* o : st {nœud: style}, obs [nœuds observés], obsTexte, arcs {'S-C': couleur}, k (nœuds cliquables), kArcs (arcs cliquables),
   estompe, halo, notes {nœud: [texte, couleur, dy, dx]}, seuls (nœuds dessinés), nArcs, t (transform) */
/* pastille « observé » : décalage par rapport au nœud, en haut à droite par défaut, ailleurs quand un arc passe là */
const OBS = { C: [0, 42], D: [68, 0], I: [44, -27] };
function reseau(o = {}) {
  const seuls = o.seuls || NOEUDS, nArcs = o.nArcs ?? ARCS.length;
  let h = '';
  ARCS.slice(0, nArcs).forEach(([a, b]) => {
    if (!seuls.includes(a) || !seuls.includes(b)) return;
    const k = `${a}-${b}`, c = (o.arcs || {})[k];
    const f = APD.arc(P[a], P[b], { oriente: true, r: RN, couleur: c || '#7c89a8', ep: c ? 5 : 3 });
    h += o.kArcs ? `<g class="m9-arc" data-k="a-${k}"><path d="M${P[a][0]} ${P[a][1]}L${P[b][0]} ${P[b][1]}" stroke="#000" stroke-opacity="0" stroke-width="24"/>${f}</g>` : f;
  });
  seuls.forEach(n => {
    const [x, y] = P[n], obs = (o.obs || []).includes(n), s = ST[(o.st || {})[n] || 'neutre'];
    h += `<g opacity="${(o.estompe || []).includes(n) ? 0.25 : 1}">`
      + ((o.halo || []).includes(n) ? `<circle cx="${x}" cy="${y}" r="${RN + 11}" fill="#ffd84d" opacity=".6"/>` : '')
      + APD.noeud(x, y, n, { r: RN, couleur: obs ? ENCRE : s[0], fond: obs ? '#fde68a' : s[1], k: o.k ? n : undefined, taille: 16 })
      + (obs ? pastille(x + (OBS[n] || [34])[0], y + (OBS[n] || [34, -27])[1], (o.obsTexte || {})[n] || 'observé', ENCRE) : '') + '</g>';
  });
  Object.entries(o.notes || {}).forEach(([n, [t, c, dy, dx]]) => { const [x, y] = P[n]; h += pastille(x + (dx ?? 0), y + (dy ?? 42), t, c); });
  return `<g${o.t ? ` transform="${o.t}"` : ''}>${h}</g>`;
}

/* ---------------- Les tables (bn.fit, S4 cellule 10 ; recalculées avec prop.table en R de base) ---------------- */
const TAB = {
  S: { titre: 'P(S)', cw: 64, cols: ['OUI', 'NON'], lignes: [['', '0,4694', '0,5306']] },
  H: { titre: 'P(H)', cw: 64, cols: ['OUI', 'NON'], lignes: [['', '0,0547', '0,9453']] },
  C: { titre: 'P(C | S)', lab: true, cols: ['S=OUI', 'S=NON'], lignes: [['C=OUI', '0,866', '0,156'], ['C=NON', '0,134', '0,844']] },
  D: { titre: 'P(D | H, S)', lab: true, cw: 56, groupes: ['S=OUI', 'S=NON'], cols: ['H=OUI', 'H=NON', 'H=OUI', 'H=NON'],
    lignes: [['D=OUI', '0,939', '0,935', '0,458', '0,101'], ['D=NON', '0,061', '0,065', '0,542', '0,899']] },
  I: { titre: 'P(I | D)', lab: true, cols: ['D=OUI', 'D=NON'], lignes: [['I=OUI', '0,156', '0,012'], ['I=NON', '0,844', '0,988']] },
  Hy: { titre: 'P(Hy | I)', lab: true, cols: ['I=OUI', 'I=NON'], lignes: [['Hy=OUI', '0,559', '0,152'], ['Hy=NON', '0,441', '0,848']] }
};
const TPOS = { S: [120, 30], H: [600, 30], C: [20, 222], D: [492, 128], I: [215, 258], Hy: [724, 258] };
/* o : pos, echelle, col (colonne surlignée), ligne, ligneCouleur, cel [ligne, colonne], vide, cache [[l, c]], kCol, couleur */
function mini(n, o = {}) {
  const t = TAB[n], lw = t.lab ? 52 : 0, cw = t.cw || 52, w = lw + t.cols.length * cw, hg = t.groupes ? 18 : 0;
  const yc = 36 + hg, H0 = yc + t.lignes.length * 18, [px, py] = o.pos || TPOS[n], e = o.echelle || 1;
  let h = `<rect x="0" y="0" width="${w}" height="${H0}" rx="6" fill="#fff" stroke="${o.couleur || '#c3cde0'}" stroke-width="${o.couleur ? 2.5 : 1.5}"/>`
    + txt(w / 2, 13, t.titre, `font-size="12.5" font-weight="800" fill="${VIOLET}"`);
  [].concat(o.col ?? []).forEach(c => { h += `<rect x="${lw + c * cw + 1}" y="${18 + hg}" width="${cw - 2}" height="${H0 - 19 - hg}" fill="#ffd84d" opacity=".5"/>`; });
  if (o.ligne != null) h += `<rect x="1" y="${yc + o.ligne * 18}" width="${w - 2}" height="18" fill="${o.ligneCouleur || '#ffd84d'}" opacity=".5"/>`;
  if (o.cel) h += `<rect x="${lw + o.cel[1] * cw + 1}" y="${yc + o.cel[0] * 18}" width="${cw - 2}" height="18" fill="#f59e0b" opacity=".6"/>`;
  (t.groupes || []).forEach((g, j) => { h += txt(lw + cw * (2 * j + 1), 31, g, 'font-size="11.5" font-weight="800" fill="#33415f"'); });
  t.cols.forEach((c, j) => { h += txt(lw + cw * j + cw / 2, 18 + hg + 13, c, 'font-size="11.5" font-weight="700" fill="#55607a"'); });
  h += `<path d="M4 ${yc}H${w - 4}" stroke="#d6deee" stroke-width="1"/>`;
  t.lignes.forEach((l, i) => {
    const y = yc + i * 18 + 13;
    if (lw) h += txt(lw / 2, y, l[0], 'font-size="11.5" font-weight="700" fill="#33415f"');
    l.slice(1).forEach((v, j) => {
      const cache = o.vide || (o.cache || []).some(([a, b]) => a === i && b === j);
      h += txt(lw + cw * j + cw / 2, y, cache ? '?' : v, `font-size="12.5" font-weight="${cache ? 800 : 600}" fill="${cache ? GRIS : ENCRE}" ${D.MONO}`);
    });
  });
  if (o.kCol) t.cols.forEach((_, j) => { h += `<g data-k="${n}-c${j}"><rect class="cadre" x="${lw + j * cw + 1}" y="18" width="${cw - 2}" height="${H0 - 19}" rx="4" fill="#fff" fill-opacity="0" stroke="none"/></g>`; });
  return `<g transform="translate(${px} ${py})${e !== 1 ? ` scale(${e})` : ''}">${h}</g>`;
}
async function poserTables(S, anim, ns = NOEUDS, opt = {}) {
  const g = S.dessine('<g></g>');
  for (const n of ns) { const t = S.ajoute(g, mini(n, opt[n] || {})); if (anim) await S.apparait(t, 260); }
}
/* encadré de calcul : lignes de texte */
function boiteCalc(x, y, w, lignes, o = {}) {
  const hh = 22 + lignes.length * 30;
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="14" fill="${o.fond || '#f7f3ff'}" stroke="${o.couleur || VIOLET}" stroke-width="2"/>`
    + lignes.map((l, i) => txt(x + 18, y + 36 + i * 30, l, `text-anchor="start" font-size="${o.taille || 17}" font-weight="${i === lignes.length - 1 ? 800 : 600}" fill="${i === lignes.length - 1 ? VIOLET : ENCRE}"`)).join('') + '</g>';
}
/* tableau SVG : cols (1er = coin), lignes [étiquette, valeurs…] ; o.col : colonne de valeurs surlignée ; o.tot : dernière ligne en gras */
function grille(x, y, cols, lignes, o = {}) {
  const cw = o.cw || 140, ch = o.ch || 44, lw = o.lw || 120, W = lw + (cols.length - 1) * cw, HH = ch * (lignes.length + 1);
  let h = `<rect x="${x}" y="${y}" width="${W}" height="${HH}" rx="12" fill="#fff" stroke="#c3cde0" stroke-width="2"/>`;
  if (o.col != null) h += `<rect x="${x + lw + o.col * cw + 2}" y="${y + 2}" width="${cw - 4}" height="${HH - 4}" rx="10" fill="#ffd84d" opacity=".45"/>`;
  h += `<path d="M${x + 6} ${y + ch}H${x + W - 6}" stroke="#c3cde0" stroke-width="2"/>`;
  if (o.tot) h += `<path d="M${x + 6} ${y + ch * lignes.length}H${x + W - 6}" stroke="#c3cde0" stroke-width="1.5" stroke-dasharray="5 4"/>`;
  cols.slice(1).forEach((c, j) => { h += txt(x + lw + j * cw + cw / 2, y + ch / 2 + 6, c, `font-size="${o.tailleEnt || 16}" font-weight="800" fill="${VIOLET}"`); });
  lignes.forEach((l, i) => {
    const yy = y + ch * (i + 1) + ch / 2 + 6, gras = o.tot && i === lignes.length - 1;
    h += txt(x + lw / 2, yy, l[0], 'font-size="16" font-weight="800" fill="#33415f"');
    l.slice(1).forEach((v, j) => { h += txt(x + lw + j * cw + cw / 2, yy, v, `font-size="18" font-weight="${gras ? 800 : 600}" fill="${ENCRE}" ${D.MONO}`); });
  });
  return `<g>${h}</g>`;
}

/* =====================================================================
   Niveau 1 · Graphe et tables — les deux éléments d'un réseau bayésien, parents / enfants / descendants, une table par
   variable, P(A, B) = P(A) P(B | A), les trois cartes, la règle de la chaîne, le problème (2⁵ = 32), le DAG dans R.
   S4, étape 3 (markdown 0, 4, 5 ; code 1 à 3). Chiffres vérifiés en R : 1/52 × 1/51 × 1/50 = 7,541478e-06 ;
   0,4694 × 0,8655731 = 0,4063 (4 063 patients sur 10 000) ; 2^5 = 32.
   ===================================================================== */
async function construireGraphe(S, anim) {
  const g = S.dessine('<g></g>');
  if (!anim) { g.innerHTML = reseau(); return; }
  for (let k = 1; k <= NOEUDS.length; k++) { g.innerHTML = reseau({ seuls: NOEUDS.slice(0, k), nArcs: 0 }); await S.pause(200); }
  for (let k = 1; k <= ARCS.length; k++) { g.innerHTML = reseau({ nArcs: k }); await S.pause(320); }
}
/* une ligne = un événement et ce qui le conditionne : [événement, conditions, cache] */
function escalier(lignes, o = {}) {
  const x0 = o.x || 60, y0 = o.y || 60, pas = o.pas || 62, bw = o.bw || 70;
  let h = '';
  lignes.forEach(([e, conds, cache], i) => {
    const y = y0 + i * pas;
    h += `<rect x="${x0}" y="${y}" width="${bw}" height="40" rx="10" fill="#ede4ff" stroke="${VIOLET}" stroke-width="2"/>` + txt(x0 + bw / 2, y + 26, e, `font-size="17" font-weight="800" fill="${VIOLET}"`);
    if (conds.length) h += txt(x0 + bw + 20, y + 28, '|', 'font-size="24" font-weight="700" fill="#55607a"');
    conds.forEach((c, j) => {
      const x = x0 + bw + 40 + j * (bw + 10);
      h += `<rect x="${x}" y="${y}" width="${bw}" height="40" rx="10" fill="${cache ? '#f1f4f9' : '#fff'}" stroke="${cache ? GRIS : '#55607a'}" stroke-width="2" ${cache ? 'stroke-dasharray="5 4"' : ''}/>`
        + txt(x + bw / 2, y + 26, cache ? '?' : c, 'font-size="16" font-weight="700" fill="#33415f"');
    });
  });
  return h;
}
/* petits carrés : n cases, parLigne par ligne */
function cases(x, y, n, parLigne, t, c, vus = n) {
  let h = '';
  for (let i = 0; i < n; i++) h += `<rect class="m9-case" x="${x + (i % parLigne) * (t + 6)}" y="${y + Math.floor(i / parLigne) * (t + 6)}" width="${t}" height="${t}" rx="5" fill="${c}" opacity="${i < vus ? 1 : 0}"/>`;
  return h;
}
function cartes(S, r) {
  const C3 = [['D', true, '♥', 'A : dame de cœur', 'P(A) = 1/52', 'parmi 52 cartes'], ['R', false, '♣', 'B : roi de trèfle', 'P(B | A) = 1/51', 'parmi 51 cartes'],
    ['A', false, '♠', 'C : as de pique', r.repondu ? 'P(C | A, B) = 1/50' : 'P(C | A, B) = ?', 'parmi 50 cartes']];
  let h = '';
  C3.forEach(([v, rouge, symbole, nom, p, reste], i) => {
    const x = 170 + i * 280;
    h += `<g transform="translate(${x} 120) scale(1.5)">${APD.carte(v, { rouge, symbole })}</g>`
      + txt(x, 205, `Tirage ${i + 1}`, 'font-size="14" font-weight="700" fill="#55607a"') + txt(x, 230, nom, 'font-size="17" font-weight="800" fill="#1b2440"')
      + txt(x, 254, reste, 'font-size="14" fill="#55607a"') + txt(x, 290, p, `font-size="19" font-weight="800" fill="${i === 2 && !r.repondu ? GRIS : VIOLET}"`);
    if (i < 2) h += D.fleche(x + 60, 120, x + 220, 120, { couleur: '#9aa6bd', label: 'sans remise' });
  });
  if (r.repondu) h += `<rect x="150" y="320" width="600" height="50" rx="14" fill="#f7f3ff" stroke="${VIOLET}" stroke-width="2"/>`
    + txt(450, 352, 'P(A, B, C) = 1/52 × 1/51 × 1/50 ≈ 7,5 × 10⁻⁶', `font-size="19" font-weight="800" fill="${VIOLET}"`);
  return S.dessine(`<g>${h}</g>`);
}
function dossier1(r) {
  let h = H.champ('Patients', '10 000') + H.champ('Variables', '6, valeurs OUI / NON') + H.champ('D', 'être diabétique') + H.champ('C', 'avoir un cancer')
    + H.champ('H', 'un parent diabétique au moins') + H.champ('I', 'en rapport avec le type de diabète') + H.champ('S, Hy', 'non décrites dans le dossier');
  let g = '';
  if (vu(r, 1)) g += H.champ('Élément 1', 'le DAG', neuf(r, 1)) + H.champ('Élément 2', 'une table par variable', neuf(r, 1));
  if (vu(r, 2)) g += H.champ('Parents de D', 'H et S', neuf(r, 2));
  if (vu(r, 3)) g += H.champ('Descendants de D', 'I et Hy', neuf(r, 3));
  if (vu(r, 4)) g += H.champ('Nœud sans parent', 'table P(S), P(H)', neuf(r, 4));
  let c = '';
  if (vu(r, 5)) c += H.champ('Deux événements', 'P(A, B) = P(A) P(B | A)', neuf(r, 5));
  if (vu(r, 6)) c += H.champ('Trois cartes', '1/52 × 1/51 × 1/50', neuf(r, 6));
  if (vu(r, 7)) c += H.champ('Règle de la chaîne', '∏ P(Aᵢ | A₁, …, Aᵢ₋₁)', neuf(r, 7));
  if (vu(r, 8)) c += H.champ('Dernier facteur (6 variables)', '2⁵ = 32 cas', neuf(r, 8));
  let rr = '';
  if (vu(r, 9)) rr += H.champ('Apprendre le DAG', 'gs(diabete, whitelist = …)', neuf(r, 9));
  if (vu(r, 10)) rr += H.champ('Arc imposé', 'S → C', neuf(r, 10));
  return H.env('data', 'Les données', 'Diabete_dataset.rds', h) + (g ? H.env('paquet', 'Le réseau', 'graphe et tables', g) : '')
    + (c ? H.env('trame', 'La loi jointe', 'règle de la chaîne', c) : '') + (rr ? H.env('segment', 'Dans R', 'bnlearn', rr) : '');
}

JEU.niveau('m9-n1', {
  panneauTitre: 'Le dossier',
  description: 'Le réseau du diabète : six nœuds, cinq arcs orientés, et une table de probabilités à côté de chaque nœud',
  astuce: 'Lis « Le cours » avant de répondre. Quand la réponse est un nœud ou un arc, tu peux cliquer dessus. Flèches ← → pour avancer ou reculer.',
  panneau: dossier1,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le cours 8 a dessiné, à partir de <b>10 000 patients</b>, un graphe qui relie six variables à deux valeurs (OUI / NON) :
        <b>D</b> (être diabétique), <b>C</b> (avoir un cancer), <b>H</b> (avoir au moins un parent diabétique), et <b>I</b>, <b>Hy</b>, <b>S</b>, que le dossier ne décrit pas.
        <p>Ta mission : faire de ce graphe une <b>machine à calculer des probabilités</b>, un <b>réseau bayésien</b>. Ce premier niveau montre de quoi il est fait,
        et pourquoi on en a besoin : écrire la loi de six variables à la fois devient vite énorme.</p>`,
      async scene(S, r) {
        S.dessine(`<g><rect x="610" y="120" width="270" height="96" rx="16" fill="#f7f3ff" stroke="${VIOLET}" stroke-width="2"/>`
          + txt(745, 150, '10 000 patients', 'font-size="18" font-weight="800" fill="#1b2440"') + txt(745, 176, '6 variables : OUI / NON', 'font-size="15" fill="#33415f"')
          + txt(745, 200, 'le graphe du cours 8', 'font-size="15" fill="#33415f"') + '</g>');
        await construireGraphe(S, r.anim);
      } },

    { titre: 'Les deux éléments', source: 'S4 · étape 3',
      texte: 'Le cours commence par une définition. Tout le reste du chapitre s\'appuie dessus.',
      lecon: H.def('Réseau bayésien :', 'il est composé de deux éléments :')
        + '<ul><li>un <b>DAG</b> (graphe orienté sans cycle, en anglais <i>directed acyclic graph</i>) : chaque <b>nœud</b> représente une variable aléatoire, chaque <b>arc</b> (flèche) une dépendance ;</li>'
        + '<li>des <b>tables de probabilités</b> associées à chaque variable aléatoire.</li></ul>'
        + '<p>« Orienté » : chaque arc a un sens. « Sans cycle » : en suivant les flèches, on ne revient jamais au point de départ. Le DAG du diabète vient du cours 8 (tests d\'indépendance).</p>',
      q: { p: 'Que faut-il ajouter au graphe du cours 8 pour en faire un réseau bayésien ?', colonne: true, o: [
        ['Une table de probabilités pour chaque variable', true, 'Le DAG est le premier élément ; le second, ce sont les tables, une par nœud. Elles viennent de s\'afficher à côté des nœuds.'],
        ['Des arcs non orientés', false, 'Au contraire : les arcs d\'un DAG sont orientés, ce sont des flèches. Ce qui manque, ce sont les tables de probabilités.'],
        ['Un test du khi-deux par arc', false, 'Les tests ont servi à construire le graphe (cours 8). Le réseau bayésien ajoute au graphe des tables de probabilités, une par variable.']] },
      async scene(S, r) { S.dessine(reseau()); if (r.repondu) await poserTables(S, r.anim); } },

    { titre: 'Parents et enfants', source: 'S4 · étape 3',
      texte: 'Pour parler d\'un graphe, il faut trois mots. Les deux premiers d\'abord.',
      lecon: H.def('Parent, enfant :', 'si X → Y, X est un <b>parent</b> de Y, et Y est un <b>enfant</b> de X.')
        + '<p>Les parents d\'un nœud sont donc à l\'<b>origine</b> des flèches qui arrivent sur lui. Dans le réseau du diabète, deux flèches arrivent sur D. L\'une part de S : S est un parent de D.</p>',
      q: { p: 'D a deux parents. L\'un est S. Clique sur l\'autre.', o: [
        ['H', true, 'La flèche H → D fait de H un parent de D. Les parents de D sont H et S.', 'H'],
        ['I', false, 'I est au bout de la flèche D → I : c\'est un enfant de D, pas un parent. Les parents sont à l\'origine des flèches qui arrivent sur D.', 'I'],
        ['C', false, 'Aucune flèche ne va de C à D. C est un enfant de S (S → C).', 'C']] },
      scene(S, r) {
        S.dessine(reseau({ k: true, st: { D: 'actif', S: 'parent', ...(r.repondu ? { H: 'parent' } : {}) },
          arcs: r.repondu ? arcsVers('D', ORANGE) : { 'S-D': ORANGE }, notes: { S: ['parent', ORANGE], ...(r.repondu ? { H: ['parent', ORANGE] } : {}) } }));
      } },

    { titre: 'Les descendants', source: 'S4 · étape 3',
      texte: 'Le troisième mot servira au niveau 2, dans la condition de Markov.',
      lecon: H.def('Descendants de X :', 'ses enfants, les enfants de ses enfants, et ainsi de suite. On les trouve en <b>suivant les flèches</b> à partir de X.')
        + '<p>Le seul enfant de D est I (D → I). Il faut ensuite regarder les enfants de I.</p>',
      q: { p: 'Clique sur un descendant de D qui n\'est pas son enfant.', o: [
        ['Hy', true, 'D → I → Hy : Hy est un enfant d\'un enfant de D, donc un descendant. Les descendants de D sont I et Hy.', 'Hy'],
        ['I', false, 'I est bien un descendant de D, mais c\'est son enfant direct (D → I). La question demande un descendant plus lointain.', 'I'],
        ['S', false, 'S est un parent de D : pour aller de D à S, il faudrait remonter la flèche S → D. Les descendants se trouvent en suivant les flèches.', 'S'],
        ['C', false, 'Aucun chemin qui suit les flèches ne mène de D à C : C est un enfant de S.', 'C']] },
      scene(S, r) {
        S.dessine(reseau({ k: true, st: { D: 'actif', I: 'enfant', ...(r.repondu ? { Hy: 'enfant' } : {}) },
          arcs: r.repondu ? { 'D-I': TEAL, 'I-Hy': TEAL } : { 'D-I': TEAL }, notes: { I: ['enfant', TEAL, 0, -68], ...(r.repondu ? { Hy: ['descendant', TEAL] } : {}) } }));
      } },

    { titre: 'Une table par variable', source: 'S4 · étape 3',
      texte: 'Voici le second élément du réseau, nœud par nœud.',
      lecon: '<p>Chaque variable reçoit une table : ses probabilités <b>sachant ses parents</b>.</p><ul>'
        + '<li>Nœud <b>sans parent</b> (S, H) : une seule ligne de probabilités, par exemple P(S = OUI) = 0,4694 et P(S = NON) = 0,5306.</li>'
        + '<li>Nœud <b>avec parents</b> (C, D, I, Hy) : une <b>colonne par situation des parents</b>. Table de C : une colonne pour S = OUI, une pour S = NON.</li></ul>'
        + '<p>Le niveau 3 montrera comment remplir ces tables à partir des 10 000 patients.</p>',
      q: { p: 'Pourquoi la table de H ne dépend-elle d\'aucune autre variable ?', colonne: true, o: [
        ['Parce que H n\'a pas de parent', true, 'Aucune flèche n\'arrive sur H : sa table donne juste P(H = OUI) et P(H = NON).'],
        ['Parce que H n\'a pas d\'enfant', false, 'H a un enfant, D. Une table dépend des parents, pas des enfants : aucune flèche n\'arrive sur H.'],
        ['Parce que H est indépendante de toutes les autres variables', false, 'Non : H a une flèche vers D. Sa table est simple parce qu\'aucune flèche n\'arrive sur H : elle n\'a pas de parent.']] },
      async scene(S, r) {
        S.dessine(reseau({ halo: r.repondu ? ['H'] : [] }));
        await poserTables(S, false, NOEUDS, { H: r.repondu ? { couleur: VIOLET } : {} });
      } },

    { titre: 'Deux événements', source: 'S4 · règle de la chaîne',
      texte: 'Avec ces tables, on peut déjà calculer la probabilité de deux choses à la fois.',
      lecon: '<p>Rappel du cours 2 : pour deux événements A et B,</p>' + APD.f('P(A, B) = P(A) × P(B | A)')
        + '<p>La virgule se lit « et » : P(A, B) est la probabilité que A <b>et</b> B se réalisent ; on l\'appelle probabilité <b>jointe</b>. '
        + 'Avec le réseau : P(S = OUI, C = OUI) = P(S = OUI) × P(C = OUI | S = OUI). Le premier nombre est dans la table de S, le second dans la table de C.</p>',
      q: { p: 'Calcule P(S = OUI, C = OUI) = 0,4694 × 0,866.', saisie: {
        verifier: APD.nombre(0.4065, 0.0015, 'Multiplie les deux nombres surlignés : 0,4694 × 0,866.'), aide: 'un nombre, par exemple 0,25', essai: '0,406',
        ex: '0,4694 × 0,866 ≈ 0,406 : 40,6 % des patients ont S = OUI et C = OUI (en R : 4 063 patients sur 10 000).' } },
      scene(S, r) {
        S.dessine(reseau({ estompe: ['H', 'D', 'I', 'Hy'], st: { S: 'parent', C: 'actif' }, arcs: { 'S-C': ORANGE } }));
        S.dessine(mini('S', { col: 0 }) + mini('C', { cel: [0, 0] }));
        S.dessine(boiteCalc(515, 110, 360, ['P(S = OUI, C = OUI)', '= P(S = OUI) × P(C = OUI | S = OUI)', '= 0,4694 × 0,866', r.repondu ? '≈ 0,406' : '= ?'], { taille: 16 }));
      } },

    { titre: 'Trois cartes', source: 'S4 · règle de la chaîne',
      texte: 'Et pour plus de deux événements ? Le notebook prend un paquet de cartes.',
      lecon: '<p>Un paquet de 52 cartes, trois tirages <b>sans remise</b>. A : tirer la dame de cœur au 1er tirage. B : le roi de trèfle au 2e. C : l\'as de pique au 3e. '
        + 'Chaque tirage se fait dans le paquet laissé par les précédents :</p>' + APD.f('P(A, B, C) = P(A) × P(B | A) × P(C | A, B)')
        + '<p>P(A) = 1/52. Une fois A réalisé, il reste 51 cartes : P(B | A) = 1/51.</p>',
      q: { p: 'Que vaut P(C | A, B) ?', o: [
        ['1/50', true, 'Après deux tirages sans remise, il reste 50 cartes, dont l\'as de pique. Au total : 1/52 × 1/51 × 1/50 ≈ 7,5 × 10⁻⁶.'],
        ['1/52', false, 'Ce serait vrai avec remise. Ici, les deux cartes tirées ne sont pas remises : il en reste 50.'],
        ['1/51', false, 'C\'est le paquet du 2e tirage. Au 3e, deux cartes sont déjà sorties : il en reste 50.']] },
      scene(S, r) { cartes(S, r); } },

    { titre: 'La règle de la chaîne', source: 'S4 · règle de la chaîne',
      texte: 'Les cartes donnent la forme générale : chaque facteur regarde tout ce qui s\'est passé avant.',
      lecon: H.def('Règle de la chaîne :', 'une probabilité jointe se décompose en un produit de probabilités conditionnelles. Pour n réalisations A₁, …, Aₙ :')
        + APD.f('P(A₁, …, Aₙ) = P(A₁) P(A₂ | A₁) ⋯ P(Aₙ | A₁, …, Aₙ₋₁)')
        + APD.f('P(A₁, …, Aₙ) = ∏<sub>i=1</sub><sup>n</sup> P(Aᵢ | A₁ ∩ ⋯ ∩ Aᵢ₋₁)')
        + '<p>Le symbole ∏ est un <b>produit</b>, comme Σ est une somme. Chaque facteur est la probabilité d\'un événement sachant <b>tous</b> ceux qui le précèdent.</p>',
      q: { p: 'Pour quatre événements, quel est le dernier facteur ?', o: [
        ['P(A₄ | A₁, A₂, A₃)', true, 'Le 4e événement est conditionné par les trois précédents, comme la 3e carte l\'était par les deux premières.'],
        ['P(A₄ | A₃)', false, 'La règle de la chaîne conditionne par tous les événements précédents, pas seulement le dernier. (N\'en garder que certains, ce sera le rôle du graphe, au niveau 2.)'],
        ['P(A₄)', false, 'Ce serait vrai seulement si A₄ était indépendant des trois autres. En général, il faut conditionner par A₁, A₂ et A₃.']] },
      scene(S, r) {
        S.dessine(`<g>${escalier([['A₁', []], ['A₂', ['A₁']], ['A₃', ['A₁', 'A₂']], ['A₄', ['A₁', 'A₂', 'A₃'], !r.repondu]], { x: 120, y: 40, pas: 64 })}`
          + txt(560, 70, 'P(A₁)', 'text-anchor="start" font-size="17" fill="#33415f"') + txt(560, 134, 'P(A₂ | A₁)', 'text-anchor="start" font-size="17" fill="#33415f"')
          + txt(560, 198, 'P(A₃ | A₁, A₂)', 'text-anchor="start" font-size="17" fill="#33415f"')
          + txt(560, 262, r.repondu ? 'P(A₄ | A₁, A₂, A₃)' : '?', `text-anchor="start" font-size="17" font-weight="800" fill="${r.repondu ? VIOLET : GRIS}"`)
          + txt(450, 345, 'chaque facteur : sachant tous les précédents ; la loi jointe est leur produit', 'font-size="16" font-weight="700" fill="#55607a"') + '</g>');
      } },

    { titre: 'Le problème', source: 'S4 · règle de la chaîne',
      texte: 'La règle est exacte, mais regarde ce qu\'elle donne avec les six variables du diabète.',
      lecon: '<p>Rangeons les variables dans l\'ordre S, H, C, D, I, Hy (en minuscules : les valeurs prises, OUI ou NON) :</p>'
        + APD.f('P(s, h, c, d, i, hy) = P(s) P(h | s) P(c | s, h) P(d | s, h, c) P(i | s, h, c, d) P(hy | s, h, c, d, i)')
        + '<p>Plus il y a d\'événements, plus l\'expression est longue. Le dernier facteur dépend des <b>cinq</b> autres variables : il faudrait une probabilité pour <b>chaque combinaison</b> de leurs valeurs.</p>',
      q: { p: 'Cinq variables à deux valeurs : combien de combinaisons ?', saisie: {
        verifier: APD.nombre(32, 0, 'Chaque variable double le nombre de cas : 2 × 2 × 2 × 2 × 2.'), aide: 'un nombre entier', essai: '32',
        ex: '2⁵ = 32 combinaisons : la table du dernier facteur aurait 32 colonnes. Le niveau 2 montre comment le graphe réduit ce nombre.' } },
      async scene(S, r) {
        S.dessine(`<g>${txt(40, 32, 'Règle de la chaîne, ordre S, H, C, D, I, Hy', 'text-anchor="start" font-size="15" font-weight="800" fill="#55607a"')}`
          + escalier([['s', []], ['h', ['s']], ['c', ['s', 'h']], ['d', ['s', 'h', 'c']], ['i', ['s', 'h', 'c', 'd']], ['hy', ['s', 'h', 'c', 'd', 'i']]], { x: 40, y: 48, pas: 56, bw: 50 })
          + txt(745, 100, 'P(hy | s, h, c, d, i)', `font-size="17" font-weight="800" fill="${VIOLET}"`)
          + txt(745, 124, 'une probabilité par combinaison', 'font-size="14" fill="#55607a"') + '</g>');
        if (!r.repondu) { S.dessine(`<g><rect x="610" y="140" width="270" height="130" rx="12" fill="#f1f4f9" stroke="${GRIS}" stroke-width="2" stroke-dasharray="6 5"/>${txt(745, 220, '?', 'font-size="44" font-weight="800" fill="#9aa6bd"')}</g>`); return; }
        const g = S.dessine(`<g>${cases(612, 140, 32, 8, 28, VIOLET, r.anim ? 0 : 32)}${txt(745, 300, '2⁵ = 32 colonnes', `font-size="18" font-weight="800" fill="${VIOLET}"`)}</g>`);
        if (r.anim) { const cs = [...g.querySelectorAll('.m9-case')]; for (const c of cs) { await S.pause(35); c.setAttribute('opacity', 1); } }
      } },

    { titre: 'Le DAG dans R', source: 'S4 · étape 3, cellules 1 à 3',
      texte: 'Le notebook commence par charger les packages et apprendre le graphe. Voici les lignes.',
      lecon: '<p>Le DAG s\'apprend à partir des données avec l\'algorithme <b>Grow-Shrink</b>, la fonction <code>gs</code> du package <code>bnlearn</code> (cours 8). '
        + 'L\'argument <code>whitelist</code> <b>impose</b> un arc, donné par un <code>data.frame</code> à deux colonnes : <code>from</code> (origine) et <code>to</code> (arrivée). Ici, l\'arc S → C.</p>'
        + APD.r(['library(bnlearn)', 'library(gRain)', 'diabete <- readRDS("./Diabete_dataset.rds")', 'dag <- gs(diabete, whitelist = data.frame(from = "S", to = "C"))', 'plot(dag)'])
        + '<p class="sous">bnlearn et gRain ne sont pas installés ici : le graphe affiché est celui que trace le notebook.</p>',
      q: { p: 'Écris l\'appel qui apprend le DAG en imposant l\'arc S → C.', saisie: {
        verifier: APD.codeR(['gs(diabete, whitelist = data.frame(from = "S", to = "C"))', 'gs(diabete, whitelist = data.frame("from" = "S", "to" = "C"))'],
          'La forme : gs(données, whitelist = data.frame(from = …, to = …)).'),
        aide: 'dag <- gs(…)', essai: 'gs(diabete, whitelist = data.frame(from = "S", to = "C"))',
        ex: 'gs apprend le graphe à partir des 10 000 patients ; whitelist force l\'arc S → C. plot(dag) le dessine.' } },
      async scene(S, r) {
        await APD.taper(S, { x: 20, y: 40, w: 455, titre: 'Console R · notebook', lignes: ['> library(bnlearn)', '> library(gRain)', '> diabete <- readRDS("./Diabete_dataset.rds")',
          '> dag <- gs(diabete,', '+   whitelist = data.frame(from = "S", to = "C"))', '> plot(dag)'] }, r.anim);
        const g = S.dessine(`<g>${reseau({ t: 'translate(452 70) scale(.6)' })}${txt(700, 290, 'plot(dag)', `font-size="15" font-weight="800" fill="#55607a" ${D.MONO}`)}</g>`);
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Lire le graphe', source: 'S4 · étape 3, cellule 3',
      texte: '<code>plot(dag)</code> dessine le graphe appris. C\'est le graphe de toute la suite du cours.',
      lecon: '<p>On lit sur le graphe ses cinq arcs : <b>S → C</b>, <b>S → D</b>, <b>H → D</b>, <b>D → I</b>, <b>I → Hy</b>. '
        + 'Au cours 8, les données ne savaient pas orienter le lien entre C et S : c\'est la connaissance du domaine qui choisit. Dans cet appel, l\'arc choisi est passé à <code>whitelist</code>.</p>',
      q: { p: 'Clique sur l\'arc imposé par la whitelist.', o: [
        ['S → C', true, 'whitelist = data.frame(from = "S", to = "C") : l\'arc part de S (from) et arrive sur C (to).', 'a-S-C'],
        ['H → D', false, 'H → D vient des tests : c\'est une branche de la connexion convergente H → D ← S trouvée au cours 8.', 'a-H-D'],
        ['I → Hy', false, 'L\'appel ne passe à whitelist que from = "S", to = "C" : I → Hy n\'est pas imposé.', 'a-I-Hy']] },
      scene(S, r) {
        S.dessine(reseau({ kArcs: true, arcs: r.repondu ? { 'S-C': VIOLET } : {} }));
        if (r.repondu) S.dessine(pastille(165, 100, 'whitelist', VIOLET));
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais de quoi est fait un réseau bayésien, et pourquoi la règle de la chaîne seule ne suffit pas.'
        + H.cle('un <b>réseau bayésien</b> = un <b>DAG</b> (chaque nœud une variable, chaque arc une dépendance) + une <b>table de probabilités par variable</b>, sachant ses <b>parents</b>. '
          + 'X → Y : X est parent de Y, Y enfant de X ; les <b>descendants</b> se trouvent en suivant les flèches. '
          + '<b>Règle de la chaîne</b> : P(A₁, …, Aₙ) = ∏ P(Aᵢ | A₁, …, Aᵢ₋₁), chaque facteur sachant tous les précédents ; avec six variables, le dernier facteur a 2⁵ = 32 cas. '
          + 'Dans R : <code>dag &lt;- gs(diabete, whitelist = data.frame(from = "S", to = "C"))</code>.'),
      async scene(S) { S.dessine(reseau()); await poserTables(S, false); } }
  ]
});

/* =====================================================================
   Niveau 2 · Les parents suffisent — condition de Markov locale, factorisation, les trois connexions, la loi jointe du
   diabète terme par terme, 2² = 4 au lieu de 2⁵ = 32, exacte si le DAG est le bon, couverture de Markov.
   S4, étape 3 (markdown 6, 7 et 8 : propriétés du DAG, exercices des connexions et de P(c, d, h, hy, i, s)).
   ===================================================================== */
/* règle de la chaîne (ordre S, H, C, D, I, Hy) : [nœud, valeur, conditionnement complet, parents gardés] */
const CHAINE = [['S', 's', [], []], ['H', 'h', ['s'], []], ['C', 'c', ['s', 'h'], ['s']], ['D', 'd', ['s', 'h', 'c'], ['h', 's']],
  ['I', 'i', ['s', 'h', 'c', 'd'], ['d']], ['Hy', 'hy', ['s', 'h', 'c', 'd', 'i'], ['i']]];
function ligneChaine(i, barre, gris) {
  const [n, v, cond, garde] = CHAINE[i], y = 76 + i * 50;
  const c = cond.map(l => barre && !garde.includes(l) ? `<tspan fill="${ROUGE}" fill-opacity=".8" style="text-decoration:line-through">${l}</tspan>` : l).join(', ');
  return `<g class="m9-ligne" opacity="${gris ? 0.35 : 1}"><text x="30" y="${y}" font-size="15" font-weight="800" fill="${VIOLET}">${n}</text>`
    + `<text x="66" y="${y}" font-size="18" fill="${ENCRE}">P(${v}${cond.length ? ' | ' + c : ''})</text>`
    + (barre ? `<text x="262" y="${y}" font-size="18" font-weight="800" fill="${VIOLET}">→ P(${v}${garde.length ? ' | ' + garde.join(', ') : ''})</text>` : '') + '</g>';
}
/* la loi jointe du diabète, terme par terme (page 9, section 3) */
const TERMES = [['S', 'P(s)'], ['H', 'P(h)'], ['C', 'P(c | s)'], ['D', 'P(d | h, s)'], ['I', 'P(i | d)'], ['Hy', 'P(hy | i)']];
function bande(nb, o = {}) {
  return `<g><rect x="40" y="336" width="820" height="52" rx="14" fill="#f7f3ff" stroke="${VIOLET}" stroke-width="2"/>`
    + `<text x="450" y="369" text-anchor="middle" font-size="19" font-weight="700" fill="${ENCRE}">P(c, d, h, hy, i, s) =`
    + TERMES.map(([n, t], i) => `<tspan fill="${i === o.ici ? VIOLET : ENCRE}" font-weight="${i === o.ici ? 800 : 700}" fill-opacity="${i < nb ? 1 : 0}">${i === o.trou ? ` P(${t.slice(2, t.indexOf(' |'))} | ?)` : ' ' + t}</tspan>`).join('')
    + '</text></g>';
}
async function construire(S, de, a, anim, o = {}) {
  const g = S.dessine('<g></g>');
  const etat = (k, ici) => {
    const st = {};
    if (ici != null) { const n = TERMES[ici][0]; st[n] = 'actif'; PARENTS[n].forEach(p => { st[p] = 'parent'; }); }
    g.innerHTML = reseau({ st, arcs: ici != null ? arcsVers(TERMES[ici][0], ORANGE) : {} }) + bande(k, { ici, trou: k === o.trouA ? o.trou : undefined });
  };
  if (!anim) { etat(a, o.ici); return; }
  etat(de, null);
  for (let i = de; i < a; i++) { await S.pause(250); etat(i + 1, i); await S.pause(700); }
  etat(a, o.ici);
}
/* les trois connexions du cours 8 */
const CX = [
  { nom: 'en série', ecrit: 'X → Y → Z', pos: { X: [-92, 0], Y: [0, 0], Z: [92, 0] }, arcs: [['X', 'Y'], ['Y', 'Z']], f: 'P(x) P(y | x) P(z | y)' },
  { nom: 'divergente', ecrit: 'X ← Y → Z', pos: { X: [-78, 45], Y: [0, -45], Z: [78, 45] }, arcs: [['Y', 'X'], ['Y', 'Z']], f: 'P(y) P(x | y) P(z | y)' },
  { nom: 'convergente', ecrit: 'X → Y ← Z', pos: { X: [-78, -45], Y: [0, 45], Z: [78, -45] }, arcs: [['X', 'Y'], ['Z', 'Y']], f: 'P(x) P(z) P(y | x, z)' }
];
function connexions(o = {}) {
  let h = '';
  CX.forEach((c, i) => {
    const cx = 150 + i * 300, cy = 165, act = i === o.actif, pos = n => [cx + c.pos[n][0], cy + c.pos[n][1]];
    h += `<g opacity="${act || i < (o.formules || 0) ? 1 : 0.35}">`;
    if (act) h += `<rect x="${cx - 140}" y="30" width="280" height="330" rx="20" fill="#f7f3ff" stroke="${VIOLET}" stroke-width="2.5"/>`;
    h += txt(cx, 62, `Connexion ${c.nom}`, 'font-size="17" font-weight="800" fill="#1b2440"');
    c.arcs.forEach(([a, b]) => { h += APD.arc(pos(a), pos(b), { oriente: true, r: 24, couleur: '#55607a' }); });
    ['X', 'Y', 'Z'].forEach(n => { const [x, y] = pos(n); h += APD.noeud(x, y, n, { r: 24, couleur: n === 'Y' ? VIOLET : ENCRE, fond: n === 'Y' ? '#ede4ff' : '#fff' }); });
    h += txt(cx, 268, c.ecrit, `font-size="16" fill="#55607a" ${D.MONO}`);
    h += i < (o.formules || 0) ? txt(cx, 318, c.f, `font-size="17" font-weight="800" fill="${VIOLET}"`) : txt(cx, 320, '?', `font-size="24" font-weight="800" fill="${GRIS}"`);
    h += '</g>';
  });
  return `<g>${h}</g>`;
}
function dossier2(r) {
  let m = '';
  if (vu(r, 1)) m += H.champ('Markov locale', 'indép. des non-descendants | parents', neuf(r, 1)) + H.champ('I', 'I ⊥⊥ S, H, C | D', neuf(r, 1));
  if (vu(r, 2)) m += H.champ('D', 'D ⊥⊥ C | H, S', neuf(r, 2));
  let f = '';
  if (vu(r, 3)) f += H.champ('Factorisation', '∏ P(Aᵢ | parents de Xᵢ)', neuf(r, 3));
  if (vu(r, 4)) f += H.champ('Série', 'P(x) P(y | x) P(z | y)', neuf(r, 4));
  if (vu(r, 5)) f += H.champ('Divergente', 'P(y) P(x | y) P(z | y)', neuf(r, 5));
  if (vu(r, 6)) f += H.champ('Convergente', 'P(x) P(z) P(y | x, z)', neuf(r, 6));
  if (vu(r, 7)) f += H.champ('Facteur de D', 'P(d | h, s)', neuf(r, 7));
  if (vu(r, 8)) f += H.champ('Facteur de Hy', 'P(hy | i)', neuf(r, 8));
  if (vu(r, 9)) f += H.champ('Table de D', '2² = 4 colonnes (et non 32)', neuf(r, 9));
  let c = '';
  if (vu(r, 11)) c += H.champ('Couverture de S', '{C, D, H}', neuf(r, 11));
  if (vu(r, 12)) c += H.champ('Couverture de D', '{H, S, I}', neuf(r, 12));
  return H.env('data', 'Le graphe', 'S → C, S → D, H → D, D → I, I → Hy', H.champ('Parents', 'C : S · D : H, S · I : D · Hy : I') + H.champ('Sans parent', 'S, H'))
    + (m ? H.env('paquet', 'Indépendances', 'condition de Markov', m) : '') + (f ? H.env('trame', 'La loi jointe', 'factorisée', f) : '')
    + (c ? H.env('segment', 'Couverture de Markov', 'parents, enfants, autres parents', c) : '')
    + (r.i < 1 ? H.vide('Les propriétés du graphe s\'ajouteront ici.') : '');
}

JEU.niveau('m9-n2', {
  panneauTitre: 'Le dossier',
  description: 'Le réseau du diabète ; la loi jointe se construit en bas, un facteur par nœud',
  astuce: 'Lis « Le cours » avant de répondre. Les nœuds se colorent : violet le nœud étudié, orange ses parents. Flèches ← → pour avancer ou reculer.',
  panneau: dossier2,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Au niveau 1, la règle de la chaîne a donné, pour les six variables du diabète, un produit de six facteurs dont le dernier a <b>32 cas</b>.
        <p>Mais le graphe dit <b>qui dépend de qui</b>. Ta mission : t'en servir pour raccourcir chaque facteur, jusqu'à écrire la loi jointe du diabète
        comme le demande l'exercice du notebook. Au passage, tu sauras quels nœuds « entourent » un nœud : sa couverture de Markov.</p>`,
      async scene(S, r) {
        S.dessine(reseau());
        const g = S.dessine(`<g><rect x="40" y="330" width="820" height="60" rx="14" fill="#fdebea" stroke="${ROUGE}" stroke-width="2"/>`
          + txt(450, 356, 'P(s) P(h | s) P(c | s, h) P(d | s, h, c) P(i | s, h, c, d) P(hy | s, h, c, d, i)', 'font-size="17" font-weight="700" fill="#1b2440"')
          + txt(450, 380, 'règle de la chaîne : exacte, mais trop longue', `font-size="13.5" font-weight="800" fill="${ROUGE}"`) + '</g>');
        if (r.anim) await S.apparait(g, 600);
      } },

    { titre: 'La condition de Markov locale', source: 'S4 · étape 3, propriétés du DAG',
      texte: 'Le DAG ne dit pas seulement qui est relié à qui. Il dit aussi ce qui devient inutile une fois certaines variables connues.',
      lecon: H.def('Condition de Markov locale :', 'toute variable est <b>indépendante de ses non-descendants</b> conditionnellement à ses <b>parents</b> dans le DAG.')
        + '<p>« Non-descendants » : les nœuds qui ne sont ni la variable elle-même, ni l\'un de ses descendants. « Conditionnellement à ses parents » : une fois les parents connus. '
        + 'Notation du cours 8 : X ⊥⊥ Z | Y, « X indépendante de Z sachant Y ».</p><p>Pour I : son seul parent est D ; son seul descendant est Hy.</p>',
      q: { p: 'Une fois D connue, de quoi I est-elle indépendante ?', colonne: true, o: [
        ['De S, H et C', true, 'Ce sont ses non-descendants (ni I, ni son descendant Hy, ni son parent D). Une fois D connue, ils n\'apportent plus rien sur I.'],
        ['De Hy seulement', false, 'Hy est un descendant de I (I → Hy) : la condition de Markov ne dit rien sur lui. Les non-descendants de I sont S, H et C.'],
        ['De rien : I dépend de tout le réseau', false, 'Sans information, I dépend bien de S et de H, par D. Mais une fois D connue, S, H et C n\'apportent plus rien : c\'est la condition de Markov.']] },
      scene(S, r) {
        S.dessine(reseau({ obs: ['D'], obsTexte: { D: 'connu' }, st: { I: 'actif', ...(r.repondu ? { S: 'indep', H: 'indep', C: 'indep', Hy: 'gris' } : {}) },
          notes: r.repondu ? { S: ['⊥⊥ I | D', BLEU, -42], H: ['⊥⊥ I | D', BLEU, -42], C: ['⊥⊥ I | D', BLEU], Hy: ['descendant', GRIS] } : {} }));
      } },

    { titre: 'À toi : le nœud D', source: 'S4 · étape 3, propriétés du DAG',
      texte: 'Même règle, appliquée à un nœud qui a deux parents.',
      lecon: '<p>Pour D : ses parents sont <b>H</b> et <b>S</b> ; ses descendants sont <b>I</b> et <b>Hy</b> (D → I → Hy). Ses non-descendants sont donc les nœuds qui restent, hors D, H et S.</p>'
        + '<p>La condition de Markov : une fois H et S connues, D est indépendante de ses non-descendants. Elle ne dit rien des descendants.</p>',
      q: { p: 'Une fois H et S connues, D est indépendante d\'un seul nœud. Clique dessus.', o: [
        ['C', true, 'C n\'est ni un parent, ni un descendant de D : c\'est son seul non-descendant. D ⊥⊥ C | H, S.', 'C'],
        ['I', false, 'I est un enfant de D, donc un descendant : la condition de Markov ne le concerne pas.', 'I'],
        ['Hy', false, 'Hy est un descendant de D (D → I → Hy) : la condition de Markov ne le concerne pas.', 'Hy']] },
      scene(S, r) {
        S.dessine(reseau({ k: true, obs: ['H', 'S'], obsTexte: { H: 'connu', S: 'connu' }, st: { D: 'actif', ...(r.repondu ? { C: 'indep', I: 'gris', Hy: 'gris' } : {}) },
          notes: r.repondu ? { C: ['⊥⊥ D | H, S', BLEU], I: ['descendant', GRIS, 0, -82], Hy: ['descendant', GRIS] } : {} }));
      } },

    { titre: 'La factorisation', source: 'S4 · étape 3, propriétés du DAG', anim: true,
      texte: 'La condition de Markov permet de raccourcir chaque facteur de la règle de la chaîne.',
      lecon: H.def('Factorisation :', 'en appliquant la condition de Markov locale, la probabilité jointe se simplifie :')
        + APD.f('P(A₁, …, Aₙ) = ∏<sub>i=1</sub><sup>n</sup> P(Aᵢ | Pa<sub>Xᵢ</sub><sup>𝒢</sup>)')
        + '<p>Pa<sub>Xᵢ</sub><sup>𝒢</sup> : les valeurs prises par les <b>parents</b> du nœud Xᵢ dans le DAG 𝒢. '
        + '<b>D\'où ça vient</b> : on écrit la règle de la chaîne en rangeant les variables pour que chacune vienne après ses parents (S, H, C, D, I, Hy : possible, puisqu\'il n\'y a pas de cycle). '
        + 'Dans chaque facteur, ce qui précède sont des non-descendants ; une fois les parents connus, ils n\'apportent rien : on les <b>efface</b>.</p>',
      q: { p: 'Dans la règle de la chaîne, le facteur de I est P(i | s, h, c, d). Que devient-il ?', o: [
        ['P(i | d)', true, 'S, H et C sont des non-descendants de I : on les efface. Reste le parent, D.'],
        ['P(i | s, h, c, d)', false, 'C\'est le facteur de la règle de la chaîne, sans simplification. S, H et C sont des non-descendants de I : une fois D connue, on les efface.'],
        ['P(i)', false, 'On efface les non-descendants, pas les parents : D reste, car c\'est le parent de I.']] },
      async scene(S, r) {
        S.dessine(`<g>${txt(30, 36, 'Règle de la chaîne → on efface ce qui n\'est pas un parent', 'text-anchor="start" font-size="15" font-weight="800" fill="#55607a"')}`
          + [0, 1, 2, 3].map(i => ligneChaine(i, true)).join('') + ligneChaine(5, false, true) + '</g>');
        S.dessine(reseau({ t: 'translate(406 58) scale(.65)', st: { I: 'actif', D: 'parent' }, arcs: { 'D-I': ORANGE } }));
        if (!r.repondu) { S.dessine(ligneChaine(4, false)); return; }
        const g = S.dessine(ligneChaine(4, true));
        if (r.anim) await S.apparait(g, 700);
      } },

    { titre: 'Connexion en série', source: 'S4 · exercice des connexions',
      texte: 'Exercice du notebook : la probabilité jointe de chacune des trois connexions du cours 8. On commence par la série.',
      lecon: '<p>La factorisation se résume en une phrase : <b>un nœud sans parent apporte sa probabilité simple ; un nœud avec parents, sa probabilité sachant ses parents</b>. Un facteur par nœud.</p>'
        + '<p>Connexion <b>en série</b> : X → Y → Z. X n\'a pas de parent ; le parent de Y est X ; le parent de Z est Y.</p>',
      q: { p: 'Probabilité jointe P(X = x, Y = y, Z = z) de la connexion en série ?', colonne: true, o: [
        ['P(x) P(y | x) P(z | y)', true, 'Un facteur par nœud : X seul, Y sachant X, Z sachant Y.'],
        ['P(x) P(y | x) P(z | x, y)', false, 'C\'est la règle de la chaîne sans simplification. Le seul parent de Z est Y : on efface x.'],
        ['P(x) P(y) P(z)', false, 'Ce serait vrai si les trois variables étaient indépendantes. Y a un parent (X) et Z aussi (Y) : leurs facteurs sont conditionnels.']] },
      scene(S, r) { S.dessine(connexions({ actif: 0, formules: r.repondu ? 1 : 0 })); } },

    { titre: 'Connexion divergente', source: 'S4 · exercice des connexions',
      texte: 'Deuxième connexion : les flèches partent du nœud du milieu.',
      lecon: '<p>Connexion <b>divergente</b> : X ← Y → Z. Y n\'a pas de parent ; Y est le parent de X et de Z.</p>'
        + '<p>Même règle : un nœud sans parent apporte sa probabilité simple ; un nœud avec parents, sa probabilité sachant ses parents.</p>',
      q: { p: 'Probabilité jointe de la connexion divergente ?', colonne: true, o: [
        ['P(y) P(x | y) P(z | y)', true, 'Y n\'a pas de parent : P(y). X et Z ont chacun Y pour parent : P(x | y) et P(z | y).'],
        ['P(x) P(y | x) P(z | y)', false, 'C\'est la série. Ici les flèches partent de Y : Y n\'a pas de parent, et c\'est le parent de X et de Z.'],
        ['P(x) P(z) P(y | x, z)', false, 'C\'est la convergente, où les flèches arrivent sur Y. Dans la divergente, elles partent de Y.']] },
      scene(S, r) { S.dessine(connexions({ actif: 1, formules: r.repondu ? 2 : 1 })); } },

    { titre: 'Connexion convergente', source: 'S4 · exercice des connexions',
      texte: 'Dernière connexion : les deux flèches arrivent sur le nœud du milieu.',
      lecon: '<p>Connexion <b>convergente</b> : X → Y ← Z. X et Z n\'ont pas de parent ; Y en a deux, X et Z.</p>'
        + '<p>C\'est la connexion de H → D ← S dans le réseau du diabète.</p>',
      q: { p: 'Probabilité jointe de la connexion convergente ?', colonne: true, o: [
        ['P(x) P(z) P(y | x, z)', true, 'X et Z, sans parent, apportent P(x) et P(z) ; Y apporte sa probabilité sachant ses deux parents.'],
        ['P(y) P(x | y) P(z | y)', false, 'C\'est la divergente. Ici, Y n\'est parent de personne : il a deux parents, X et Z.'],
        ['P(x) P(y | x) P(z | y)', false, 'C\'est la série. Ici Z n\'a pas de parent, et Y en a deux : P(y | x, z).']] },
      scene(S, r) { S.dessine(connexions({ actif: 2, formules: r.repondu ? 3 : 2 })); } },

    { titre: 'Le réseau du diabète', source: 'S4 · exercice P(c, d, h, hy, i, s)', anim: true,
      texte: 'Exercice du notebook : écrire la probabilité jointe P(c, d, h, hy, i, s) du réseau du diabète. On la construit nœud par nœud.',
      lecon: '<p>Parents : S et H n\'en ont pas ; C a S ; <b>D a H et S</b> ; I a D ; Hy a I. Un facteur par nœud, conditionné par ses parents. '
        + 'La scène construit les premiers facteurs en surlignant chaque nœud (violet) et ses parents (orange).</p>',
      q: { p: 'Quel est le facteur de D ?', o: [
        ['P(d | h, s)', true, 'Les deux flèches qui arrivent sur D partent de H et de S.'],
        ['P(d | s)', false, 'Il manque H : la flèche H → D fait de H un parent de D.'],
        ['P(d | h, s, c)', false, 'C n\'est pas un parent de D (aucune flèche C → D) : la condition de Markov l\'efface.']] },
      async scene(S, r) {
        if (!r.repondu) await construire(S, 0, 4, r.anim, { trou: 3, trouA: 4, ici: 3 });
        else await construire(S, 3, 4, r.anim, { ici: 3 });
      } },

    { titre: 'À toi : le dernier facteur', source: 'S4 · exercice P(c, d, h, hy, i, s)', anim: true,
      texte: 'Le facteur de I est P(i | d), comme au début du niveau. Il reste Hy.',
      lecon: '<p>Un facteur s\'écrit P(<i>valeur du nœud</i> | <i>valeurs de ses parents</i>), en minuscules. Une seule flèche arrive sur Hy.</p>',
      q: { p: 'Écris le facteur de Hy.', saisie: {
        verifier: v => { const n = s => String(s).toLowerCase().replace(/\s+/g, ''); return n(v) === 'p(hy|i)' ? true : 'Forme P(hy | …) : derrière la barre, la valeur du parent de Hy.'; },
        aide: 'P(… | …)', essai: 'P(hy | i)',
        ex: 'Le parent de Hy est I : P(hy | i). La loi jointe est complète : P(c, d, h, hy, i, s) = P(s) P(h) P(c | s) P(d | h, s) P(i | d) P(hy | i).' } },
      async scene(S, r) {
        if (!r.repondu) await construire(S, 4, 6, r.anim, { trou: 5, trouA: 6, ici: 5 });
        else await construire(S, 5, 6, r.anim, { ici: 5 });
      } },

    { titre: 'Deux variables au lieu de cinq', source: 'S4 · étape 3, propriétés du DAG',
      texte: 'Combien a-t-on gagné ?',
      lecon: '<p>Dans la règle de la chaîne, le dernier facteur dépendait de cinq variables : 2⁵ = 32 situations. '
        + 'Dans la factorisation, le facteur le plus lourd est P(d | h, s) : il dépend de <b>deux</b> variables au lieu de cinq. Sa table a une colonne par situation de (H, S).</p>',
      q: { p: 'Combien de situations des parents la table de D doit-elle couvrir ?', saisie: {
        verifier: APD.nombre(4, 0, 'H a deux valeurs, S aussi : 2 × 2.'), aide: 'un nombre entier', essai: '4',
        ex: '2² = 4 situations de (H, S) : quatre colonnes au lieu de 32. Tu les rempliras au niveau 3.' } },
      async scene(S, r) {
        S.dessine(`<g>${txt(230, 60, 'Règle de la chaîne', 'font-size="18" font-weight="800" fill="#b42318"')}${txt(230, 84, 'P(hy | s, h, c, d, i)', 'font-size="16" fill="#33415f"')}`
          + cases(90, 105, 32, 8, 30, '#fca5a5') + txt(230, 290, '2⁵ = 32 colonnes', 'font-size="18" font-weight="800" fill="#b42318"')
          + txt(660, 60, 'Factorisation', `font-size="18" font-weight="800" fill="${VIOLET}"`) + txt(660, 84, 'P(d | h, s)', 'font-size="16" fill="#33415f"')
          + txt(660, 290, r.repondu ? '2² = 4 colonnes' : '? colonnes', `font-size="18" font-weight="800" fill="${r.repondu ? VIOLET : GRIS}"`) + '</g>');
        if (!r.repondu) return;
        const g = S.dessine(`<g>${cases(591, 160, 4, 4, 30, VIOLET)}</g>`);
        if (r.anim) await S.apparait(g, 500);
      } },

    { titre: 'Le piège', source: 'S4 · étape 3',
      texte: 'La factorisation est-elle une approximation ?',
      lecon: '<p>La factorisation n\'est pas une approximation commode : elle est <b>exacte si le DAG est le bon</b>. '
        + 'Toute la qualité des réponses du réseau dépend donc du graphe construit au cours 8.</p>',
      q: { p: 'Si le graphe du cours 8 avait oublié un arc réel, que vaudrait la factorisation ?', colonne: true, o: [
        ['Elle serait fausse : elle n\'est exacte que si le DAG est le bon', true, 'Avec un arc oublié, on effacerait du conditionnement une variable qui compte : les produits ne donneraient plus la vraie loi jointe.'],
        ['Toujours exacte : c\'est un théorème', false, 'Le théorème suppose que la condition de Markov vaut pour ce DAG. Avec un arc oublié, on efface une variable qui comptait.'],
        ['Une approximation, de toute façon', false, 'Avec le bon DAG, elle n\'est pas approchée : elle est exacte. Elle ne devient fausse que si le graphe l\'est.']] },
      async scene(S, r) {
        await construire(S, 6, 6, false);
        if (!r.repondu) return;
        const t = S.dessine(APD.tampon(720, 165, 'EXACTE SI LE DAG EST BON', VIOLET));
        if (r.anim) await S.apparait(t, 400);
      } },

    { titre: 'La couverture de Markov', source: 'S4 · étape 3, propriétés du DAG', anim: true,
      texte: 'Deuxième propriété du DAG : les nœuds qui « entourent » un nœud.',
      lecon: H.def('Couverture de Markov d\'un nœud :', 'elle est composée de :')
        + '<ul><li>ses <b>parents</b> dans le DAG ;</li><li>ses <b>enfants</b> dans le DAG ;</li><li>les <b>parents communs de ses enfants</b> (les autres parents de ses enfants).</li></ul>'
        + '<p>Couverture de S : S n\'a pas de parent ; ses enfants sont C et D. Il reste à chercher les autres parents de C et de D.</p>',
      q: { p: 'Clique sur le nœud qui complète la couverture de S.', o: [
        ['H', true, 'H est l\'autre parent de D, enfant de S. La couverture de S est {C, D, H}.', 'H'],
        ['I', false, 'I est un enfant de D, pas un parent : il n\'entre pas dans la couverture de S.', 'I'],
        ['Hy', false, 'Hy n\'est relié à S que de loin (S → D → I → Hy) : ni parent, ni enfant, ni autre parent d\'un enfant de S.', 'Hy']] },
      async scene(S, r) {
        S.dessine(reseau({ k: true, st: { S: 'actif', C: 'enfant', D: 'enfant' }, arcs: { 'S-C': TEAL, 'S-D': TEAL }, notes: { C: ['enfant', TEAL], D: ['enfant', TEAL] } }));
        if (!r.repondu) return;
        const g = S.dessine(`<g>${reseau({ seuls: ['H'], st: { H: 'copar' }, notes: { H: ['autre parent de D', ROSE, -42] } })}${APD.arc(P.H, P.D, { oriente: true, r: RN, couleur: ROSE, ep: 5 })}`
          + pastille(720, 365, 'couverture de S = {C, D, H}', VIOLET) + '</g>');
        if (r.anim) await S.apparait(g, 500);
      } },

    { titre: 'À toi : la couverture de D', source: 'S4 · étape 3, propriétés du DAG',
      texte: 'Même recette pour D.',
      lecon: '<p>Couverture de D = ses <b>parents</b> + ses <b>enfants</b> + les <b>autres parents de ses enfants</b>. Attention : un petit-enfant n\'est pas un enfant.</p>',
      q: { p: 'Quelle est la couverture de Markov de D ?', o: [
        ['{H, S, I}', true, 'Parents H et S, enfant I ; I n\'a pas d\'autre parent que D.'],
        ['{H, S, I, Hy}', false, 'Hy est un petit-enfant de D, pas un enfant : il n\'entre pas dans la couverture.'],
        ['{H, S, C, I}', false, 'C est un enfant de S, pas de D : C n\'est ni parent, ni enfant de D, ni parent d\'un enfant de D.']] },
      scene(S, r) {
        S.dessine(reseau({ st: { D: 'actif', ...(r.repondu ? { H: 'parent', S: 'parent', I: 'enfant' } : {}) },
          arcs: r.repondu ? { 'H-D': ORANGE, 'S-D': ORANGE, 'D-I': TEAL } : {}, notes: r.repondu ? { H: ['parent', ORANGE], S: ['parent', ORANGE], I: ['enfant', TEAL] } : {} }));
        if (r.repondu) S.dessine(pastille(720, 365, 'couverture de D = {H, S, I}', VIOLET));
      } },

    { titre: 'Pourquoi les autres parents ?', source: 'S4 · étape 3, propriétés du DAG',
      texte: 'Les deux premières parties de la couverture sont naturelles. La troisième vient de la connexion convergente.',
      lecon: '<p>H et S ne sont reliées par <b>aucun arc</b> : elles sont indépendantes (tests du cours 8). Mais H → D ← S est une connexion <b>convergente</b> : '
        + 'dès que leur enfant commun D est connu, H renseigne sur S. C\'est pour cela que les autres parents d\'un enfant font partie de la couverture.</p>',
      q: { p: 'H → D ← S. Quand H et S deviennent-elles dépendantes ?', o: [
        ['Quand D est connue', true, 'Connaître l\'effet commun relie ses deux causes : c\'est la connexion convergente. Le niveau 4 le montrera avec des nombres.'],
        ['Jamais : il n\'y a pas d\'arc entre elles', false, 'Sans arc, elles sont indépendantes tant que D est inconnue. Mais connaître D les relie : c\'est la connexion convergente.'],
        ['Toujours', false, 'Les tests du cours 8 ont trouvé H et S indépendantes quand D n\'est pas fixée.']] },
      async scene(S, r) {
        S.dessine(reseau({ st: { H: 'copar', S: 'actif', D: 'enfant' }, obs: r.repondu ? ['D'] : [], obsTexte: { D: 'connu' }, arcs: { 'H-D': ROSE, 'S-D': TEAL } }));
        if (!r.repondu) return;
        const g = S.dessine(`<g>${D.fleche(525, 34, 338, 34, { couleur: ROSE, pointille: true })}${D.fleche(338, 34, 525, 34, { couleur: ROSE, pointille: true })}`
          + txt(430, 20, 'H renseigne sur S', `font-size="13.5" font-weight="800" fill="${ROSE}"`) + '</g>');
        if (r.anim) await S.apparait(g, 500);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais écrire la loi jointe d\'un réseau bayésien et trouver la couverture de Markov d\'un nœud.'
        + H.cle('<b>condition de Markov locale</b> : une variable est indépendante de ses non-descendants sachant ses parents. D\'où la <b>factorisation</b> : '
          + 'P(A₁, …, Aₙ) = ∏ P(Aᵢ | parents de Xᵢ), un facteur par nœud. Série : P(x) P(y | x) P(z | y) ; divergente : P(y) P(x | y) P(z | y) ; convergente : P(x) P(z) P(y | x, z). '
          + 'Diabète : P(c, d, h, hy, i, s) = P(s) P(h) P(c | s) P(d | h, s) P(i | d) P(hy | i), exacte si le DAG est le bon. '
          + '<b>Couverture de Markov</b> = parents + enfants + autres parents des enfants (S : {C, D, H} ; D : {H, S, I}).'),
      async scene(S) { await construire(S, 6, 6, false); } }
  ]
});

/* =====================================================================
   Niveau 3 · Estimer les tables — maximum de vraisemblance = fréquences, une colonne par situation des parents,
   lecture en colonne, table à deux parents, bn.fit, prop.table, bn.fit.barchart, la question type 1 / type 2.
   S4, cellules 10 à 15. Comptages et proportions exécutés en R de base sur Diabete_dataset.rds :
   S : 4694 / 5306 ; H : 547 / 9453 ; C×S : 4063, 631 | 826, 4480 ; D×(H, S) : 245/16, 4144/289, 131/155, 505/4515 ;
   I×D : 786, 4239 | 60, 4915 ; Hy×I : 473, 373 | 1388, 7766. Les proportions coïncident avec la sortie de bn.fit du notebook.
   ===================================================================== */
function barre10000(y, nom, oui, non, p) {
  const x0 = 120, w = 660, wo = oui / 10000 * w;
  return `<g>${txt(x0 - 20, y + 26, nom, `text-anchor="end" font-size="26" font-weight="800" fill="${VIOLET}"`)}`
    + `<rect x="${x0}" y="${y}" width="${wo}" height="40" fill="${VIOLET}"/><rect x="${x0 + wo}" y="${y}" width="${w - wo}" height="40" fill="#ddd6fe"/>`
    + txt(x0, y - 10, `OUI : ${oui.toLocaleString('fr-FR')}`, `text-anchor="start" font-size="15" font-weight="800" fill="${VIOLET}"`)
    + txt(x0 + w, y - 10, `NON : ${non.toLocaleString('fr-FR')}`, 'text-anchor="end" font-size="15" font-weight="700" fill="#55607a"')
    + txt(x0 + w / 2, y + 66, `P(${nom} = OUI) = ${p}`, `font-size="18" font-weight="800" fill="${p.includes('?') ? GRIS : ENCRE}"`) + '</g>';
}
const COUT_D = { col: ['S=OUI, H=OUI', 'S=OUI, H=NON', 'S=NON, H=OUI', 'S=NON, H=NON'], p: [0.939, 0.935, 0.458, 0.101] };
function barresD(k = 1) {
  let h = `<path d="M90 320H830" stroke="#55607a" stroke-width="2"/>${txt(60, 84, '1', 'font-size="13" fill="#55607a"')}<path d="M80 80H830" stroke="#d6deee" stroke-dasharray="4 4"/>`;
  COUT_D.p.forEach((p, i) => {
    const x = 180 + i * 190, hh = 240 * p * k;
    h += `<rect x="${x - 50}" y="${320 - hh}" width="100" height="${hh}" rx="6" fill="${i < 2 ? VIOLET : '#a78bfa'}"/>`
      + txt(x, 312 - hh, num3(p), 'font-size="16" font-weight="800" fill="#1b2440"') + txt(x, 342, COUT_D.col[i].split(', ')[1], 'font-size="14" font-weight="700" fill="#33415f"');
  });
  return h + txt(275, 372, 'S = OUI', `font-size="16" font-weight="800" fill="${VIOLET}"`) + txt(655, 372, 'S = NON', 'font-size="16" font-weight="800" fill="#7c3aed"')
    + txt(450, 40, 'P(D = OUI) dans chaque situation des parents', 'font-size="16" font-weight="800" fill="#55607a"');
}
const SORTIE_C = ['  Parameters of node C (multinomial distribution)', '', 'Conditional probability table:', ' ', '     S', 'C           OUI       NON', '  OUI 0.8655731 0.1556728', '  NON 0.1344269 0.8443272'];
const SORTIE_HY = ['  Parameters of node Hy (multinomial distribution)', '', 'Conditional probability table:', ' ', '     I', 'Hy          OUI       NON', '  OUI 0.5591017 0.1516277', '  NON 0.4408983 0.8483723'];
const SORTIE_ID = ['     D', 'I           OUI       NON', '  OUI 0.1564179 0.0120603', '  NON 0.8435821 0.9879397'];
const SORTIE_CS = ['     S', 'C           OUI       NON', '  OUI 0.8655731 0.1556728', '  NON 0.1344269 0.8443272'];
function barchartD() {
  const P4 = [['H=OUI, S=OUI', 0.939], ['H=NON, S=OUI', 0.935], ['H=OUI, S=NON', 0.458], ['H=NON, S=NON', 0.101]];
  let h = txt(450, 26, 'bn.fit.barchart(rb$D) : un panneau par situation des parents', `font-size="15" font-weight="800" fill="#55607a" ${D.MONO}`);
  P4.forEach(([t, p], i) => {
    const x = 40 + (i % 2) * 430, y = 42 + Math.floor(i / 2) * 170, w = 300;
    h += `<rect x="${x}" y="${y}" width="400" height="150" rx="10" fill="#fff" stroke="#c3cde0" stroke-width="2"/><rect x="${x}" y="${y}" width="400" height="26" rx="10" fill="#ede4ff"/>`
      + txt(x + 200, y + 18, t, `font-size="14" font-weight="800" fill="${VIOLET}"`)
      + txt(x + 46, y + 66, 'OUI', 'text-anchor="end" font-size="14" font-weight="700" fill="#33415f"') + txt(x + 46, y + 106, 'NON', 'text-anchor="end" font-size="14" font-weight="700" fill="#33415f"')
      + `<rect x="${x + 56}" y="${y + 50}" width="${w * p}" height="24" fill="${VIOLET}"/><rect x="${x + 56}" y="${y + 90}" width="${w * (1 - p)}" height="24" fill="#a78bfa"/>`
      + `<path d="M${x + 56} ${y + 124}H${x + 56 + w}" stroke="#55607a"/>` + txt(x + 56, y + 140, '0', 'font-size="11" fill="#55607a"') + txt(x + 56 + w, y + 140, '1', 'font-size="11" fill="#55607a"');
  });
  return h;
}
function dossier3(r) {
  let t = '';
  if (vu(r, 1)) t += H.champ('S (sans parent)', '0,4694 / 0,5306', neuf(r, 1)) + H.champ('H (sans parent)', '0,0547 / 0,9453', neuf(r, 1));
  if (vu(r, 2)) t += H.champ('C | S=OUI · S=NON', '0,866 · 0,156', neuf(r, 2));
  if (vu(r, 3)) t += H.champ('I | D=OUI', '0,156 / 0,844', neuf(r, 3));
  if (vu(r, 6)) t += H.champ('D=OUI | 4 situations', '0,939 · 0,935 · 0,458 · 0,101', neuf(r, 6));
  if (vu(r, 9)) t += H.champ('Hy=OUI | I=OUI · I=NON', '0,559 · 0,152', neuf(r, 9));
  let rr = '';
  if (vu(r, 8)) rr += H.champ('Estimer', 'bn.fit(dag, diabete, method = \'mle\')', neuf(r, 8));
  if (vu(r, 10)) rr += H.champ('En R de base', 'prop.table(table(…), margin = 2)', neuf(r, 10));
  if (vu(r, 11)) rr += H.champ('Tracer', 'bn.fit.barchart(rb$I)', neuf(r, 11));
  return H.env('data', 'Les données', '10 000 patients', H.champ('Méthode', 'fréquences (mle)') + H.champ('Règle', 'compter dans chaque colonne'))
    + (t ? H.env('paquet', 'Les tables', 'une colonne = une situation des parents', t) : '') + (rr ? H.env('segment', 'Dans R', 'bnlearn ou R de base', rr) : '')
    + (r.i < 1 ? H.vide('Les tables remplies s\'ajouteront ici.') : '');
}

JEU.niveau('m9-n3', {
  panneauTitre: 'Le dossier',
  description: 'Les comptages des 10 000 patients deviennent les tables de probabilités du réseau',
  astuce: 'Lis « Le cours » avant de répondre. Pour un nombre, la virgule ou le point conviennent. Flèches ← → pour avancer ou reculer.',
  panneau: dossier3,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le graphe est là, la forme de la loi jointe aussi. Mais les tables sont encore <b>vides</b>.
        <p>Ta mission : les remplir à partir des <b>10 000 patients</b>, à la main d'abord (en comptant), puis avec R, comme le notebook. Tu sauras aussi les <b>lire</b> sans te tromper de sens.</p>`,
      async scene(S, r) {
        S.dessine(reseau());
        S.dessine(`<g><rect x="760" y="30" width="125" height="64" rx="12" fill="#f7f3ff" stroke="${VIOLET}" stroke-width="2"/>${txt(822, 56, '10 000', 'font-size="18" font-weight="800" fill="#1b2440"')}${txt(822, 80, 'patients', 'font-size="14" fill="#33415f"')}</g>`);
        await poserTables(S, r.anim, NOEUDS, Object.fromEntries(NOEUDS.map(n => [n, { vide: true }])));
      } },

    { titre: 'Compter les fréquences', source: 'S4 · cellule 10 (bn.fit, mle)',
      texte: 'Commençons par les deux nœuds sans parent.',
      lecon: H.def('Méthode :', 'chaque nœud reçoit la table de ses probabilités <b>sachant ses parents</b>, estimée par <b>maximum de vraisemblance</b> '
        + '(en anglais <i>maximum likelihood estimation</i>, d\'où <code>mle</code>), c\'est-à-dire par les <b>fréquences observées</b> (cours 2).')
        + '<p>Nœud sans parent : on compte sur les 10 000 patients. S = OUI chez 4 694 d\'entre eux :</p>' + APD.f(`P(S = OUI) = ${APD.frac('4 694', '10 000')} = 0,4694`),
      q: { p: 'H = OUI chez 547 patients sur 10 000. Que vaut P(H = OUI) ?', saisie: {
        verifier: APD.nombre(0.0547, 0.00005, 'Divise le nombre de patients avec H = OUI par le nombre total de patients.'), aide: 'un nombre, par exemple 0,25', essai: '0,0547',
        ex: '547 / 10 000 = 0,0547 : un parent diabétique chez 5,47 % des patients. La table de H est (0,0547 ; 0,9453).' } },
      scene(S, r) { S.dessine(barre10000(90, 'S', 4694, 5306, '0,4694') + barre10000(240, 'H', 547, 9453, r.repondu ? '0,0547' : '?')); } },

    { titre: 'Un parent : compter par colonne', source: 'S4 · cellule 10 (bn.fit, mle)',
      texte: 'Pour un nœud qui a un parent, on ne compte plus sur tous les patients.',
      lecon: '<p>On compte <b>dans chaque situation du parent</b>. Pour la table de C, on sépare les patients selon la valeur de S (comptages faits en R) :</p>'
        + H.table(['', 'S = OUI', 'S = NON'], [['C = OUI', '4 063', '826'], ['C = NON', '631', '4 480'], ['<b>total</b>', '<b>4 694</b>', '<b>5 306</b>']])
        + APD.f(`P(C = OUI | S = OUI) = ${APD.frac('4 063', '4 694')} = 0,866`)
        + '<p>On divise par le total de la <b>colonne</b> (les patients qui ont S = OUI), pas par 10 000.</p>',
      q: { p: 'Que vaut P(C = OUI | S = NON) ?', saisie: {
        verifier: APD.nombre(0.1557, 0.0006, 'Dans la colonne S = NON : le nombre de C = OUI, divisé par le total de la colonne.'), aide: 'un nombre, par exemple 0,25', essai: '0,156',
        ex: '826 / 5 306 = 0,156 : 15,6 % de cancers quand S = NON, contre 86,6 % quand S = OUI.' } },
      scene(S, r) {
        S.dessine(grille(190, 50, ['', 'S = OUI', 'S = NON'], [['C = OUI', '4 063', '826'], ['C = NON', '631', '4 480'], ['total', '4 694', '5 306']], { col: 1, cw: 170, lw: 140, ch: 46, tot: true })
          + txt(415, 290, '4 063 / 4 694 ≈ 0,866', `font-size="17" font-weight="800" fill="${VIOLET}"`)
          + txt(585, 320, r.repondu ? '826 / 5 306 ≈ 0,156' : '? / ? = ?', `font-size="17" font-weight="800" fill="${r.repondu ? VIOLET : GRIS}"`));
      } },

    { titre: 'Lire une table', source: 'S4 · cellule 10 (bn.fit, mle)',
      texte: 'Une table de probabilités conditionnelles a un sens de lecture.',
      lecon: H.def('Lire une table :', 'chaque <b>colonne</b> est une situation des parents, et sa somme vaut <b>1</b>.')
        + '<p>Table de C, colonne S = OUI : 0,866 + 0,134 = 1. Un patient qui a S = OUI a soit C = OUI, soit C = NON.</p>',
      q: { p: 'P(I = OUI | D = OUI) = 0,156. Que vaut P(I = NON | D = OUI) ?', saisie: {
        verifier: APD.nombre(0.844, 0.0006, 'Les deux nombres de la colonne D = OUI font 1.'), aide: 'un nombre, par exemple 0,25', essai: '0,844',
        ex: '1 − 0,156 = 0,844 : c\'est la case I = NON de la colonne D = OUI.' } },
      scene(S, r) {
        S.dessine(mini('I', { pos: [302, 70], echelle: 1.9, col: 0, cache: r.repondu ? [] : [[1, 0]] })
          + txt(450, 260, r.repondu ? 'colonne D = OUI : 0,156 + 0,844 = 1' : 'colonne D = OUI : 0,156 + ? = 1', `font-size="18" font-weight="800" fill="${r.repondu ? VIOLET : ENCRE}"`));
      } },

    { titre: 'Le piège', source: 'S4 · cellule 10 (bn.fit, mle)',
      texte: 'Erreur fréquente : additionner une ligne.',
      lecon: '<p>Une table se lit <b>en colonne, pas en ligne</b>. Les deux nombres d\'une ligne parlent de deux populations différentes (S = OUI et S = NON) : ils n\'ont aucune raison de faire 1.</p>',
      q: { p: 'P(C = OUI | S = OUI) + P(C = OUI | S = NON) = 0,866 + 0,156. Que peut-on en dire ?', colonne: true, o: [
        ['Rien de spécial : une ligne n\'a pas à faire 1', true, '0,866 + 0,156 = 1,022, et ce n\'est pas une erreur : ce sont deux probabilités dans deux situations différentes de S.'],
        ['La table est fausse, car la somme dépasse 1', false, 'Seules les colonnes doivent faire 1 (0,866 + 0,134 et 0,156 + 0,844). Une ligne mélange deux populations.'],
        ['La somme vaut P(C = OUI)', false, 'Une simple somme de deux probabilités conditionnelles ne donne pas P(C = OUI) : il faudrait pondérer chaque situation par sa probabilité (probabilités totales, cours 2).']] },
      scene(S, r) {
        S.dessine(mini('C', { pos: [302, 60], echelle: 1.9, ligne: 0, ligneCouleur: '#fca5a5' })
          + txt(612, 150, 'ligne : 1,022', `text-anchor="start" font-size="17" font-weight="800" fill="${ROUGE}"`)
          + txt(450, 232, '= 1', `font-size="18" font-weight="800" fill="${VERT}"`) + txt(549, 232, '= 1', `font-size="18" font-weight="800" fill="${VERT}"`)
          + txt(500, 262, 'chaque colonne fait 1', `font-size="15" font-weight="700" fill="${VERT}"`)
          + (r.repondu ? APD.tampon(450, 330, 'SE LIT EN COLONNE', VIOLET) : ''));
      } },

    { titre: 'Deux parents', source: 'S4 · cellule 10 (bn.fit, mle)',
      texte: 'D a deux parents. Sa table est plus large.',
      lecon: '<p>H et S ont deux valeurs chacun : 2 × 2 = 4 situations, donc <b>4 colonnes</b>. R les range en deux blocs : S = OUI, puis S = NON ; dans chaque bloc, H = OUI puis H = NON.</p>'
        + APD.r('rb', ['  Parameters of node D (multinomial distribution)', '', ', , S = OUI', '', '     H', 'D            OUI        NON', '  OUI 0.93869732 0.93480713', '  NON 0.06130268 0.06519287', '', ', , S = NON', '', '     H',
          'D            OUI        NON', '  OUI 0.45804196 0.10059761', '  NON 0.54195804 0.89940239'])
        + '<p class="sous">Partie « node D » de la sortie de <code>rb</code> (notebook, bnlearn absent ici).</p>',
      q: { p: 'Clique sur la colonne où lire P(D = OUI | H = NON, S = NON).', o: [
        ['La 4e colonne (S = NON, H = NON)', true, 'Bloc S = NON, colonne H = NON : P(D = OUI | H = NON, S = NON) = 0,101.', 'D-c3'],
        ['La 2e colonne (S = OUI, H = NON)', false, 'Cette colonne est bien H = NON, mais dans le bloc S = OUI.', 'D-c1'],
        ['La 3e colonne (S = NON, H = OUI)', false, 'Bon bloc (S = NON), mais c\'est la colonne H = OUI.', 'D-c2']] },
      scene(S, r) {
        S.dessine(txt(450, 70, r.repondu ? 'P(D = OUI | H = NON, S = NON) = 0,101' : 'Clique sur une colonne', `font-size="17" font-weight="800" fill="${r.repondu ? VIOLET : '#55607a'}"`)
          + mini('D', { pos: [215, 100], echelle: 1.7, kCol: true, col: r.repondu ? 3 : undefined }));
      } },

    { titre: 'Compter pour D', source: 'S4 · cellule 10 (bn.fit, mle)',
      texte: 'Même calcul de fréquence, colonne par colonne.',
      lecon: '<p>Comptages des 10 000 patients par situation de (H, S) (calculés en R de base) :</p>'
        + H.table(['', 'S=OUI H=OUI', 'S=OUI H=NON', 'S=NON H=OUI', 'S=NON H=NON'], [['D = OUI', '245', '4 144', '131', '505'], ['D = NON', '16', '289', '155', '4 515'], ['<b>total</b>', '<b>261</b>', '<b>4 433</b>', '<b>286</b>', '<b>5 020</b>']])
        + APD.f(`P(D = OUI | H = NON, S = NON) = ${APD.frac('505', '5 020')} = 0,101`),
      q: { p: 'Que vaut P(D = OUI | H = OUI, S = NON) ?', saisie: {
        verifier: APD.nombre(0.458, 0.0006, 'Colonne S = NON, H = OUI : le nombre de D = OUI, divisé par le total de la colonne.'), aide: 'un nombre, par exemple 0,25', essai: '0,458',
        ex: '131 / 286 = 0,458 : c\'est la valeur de bn.fit, que R affiche 0.45804196.' } },
      scene(S, r) {
        S.dessine(grille(20, 50, ['', 'S=OUI, H=OUI', 'S=OUI, H=NON', 'S=NON, H=OUI', 'S=NON, H=NON'], [['D = OUI', '245', '4 144', '131', '505'], ['D = NON', '16', '289', '155', '4 515'], ['total', '261', '4 433', '286', '5 020']],
          { col: 2, cw: 190, lw: 100, ch: 46, tot: true, tailleEnt: 14 })
          + txt(785, 290, '505 / 5 020 ≈ 0,101', `font-size="16" font-weight="800" fill="${VIOLET}"`)
          + txt(595, 320, r.repondu ? '131 / 286 ≈ 0,458' : '? / ? = ?', `font-size="17" font-weight="800" fill="${r.repondu ? VIOLET : GRIS}"`));
      } },

    { titre: 'Ce que dit la table de D', source: 'S4 · cellule 11 (bn.fit.barchart)', anim: true,
      texte: 'Une fois remplie, la table se lit comme une histoire.',
      lecon: '<p>Sans S (S = NON), avoir un parent diabétique fait passer la probabilité d\'être diabétique de <b>10 %</b> (H = NON) à <b>46 %</b> (H = OUI). '
        + 'Avec S (S = OUI), elle est d\'environ <b>94 %</b> dans les deux cas.</p>',
      q: { p: 'Quand S = OUI, H change-t-il beaucoup la probabilité d\'être diabétique ?', o: [
        ['Non : 0,939 contre 0,935', true, 'Dans le bloc S = OUI, les deux colonnes valent environ 0,94 : H n\'y change presque rien.'],
        ['Oui : de 10 % à 46 %', false, 'Ces chiffres sont ceux du bloc S = NON. Dans le bloc S = OUI, les deux colonnes valent environ 0,94.'],
        ['On ne peut pas le lire dans la table', false, 'Si : il suffit de comparer les colonnes H = OUI et H = NON du bloc S = OUI.']] },
      async scene(S, r) {
        if (!r.anim) { S.dessine(barresD(1)); return; }
        const g = S.dessine('<g></g>');
        await S.tween(900, k => { g.innerHTML = barresD(k); });
      } },

    { titre: 'Dans R : bn.fit', source: 'S4 · cellule 10', anim: true,
      texte: 'Le notebook fait tous ces comptages en une ligne.',
      lecon: '<p><code>bn.fit</code> (package bnlearn) estime toutes les tables d\'un coup, à partir du DAG et des données. <code>method = \'mle\'</code> : maximum de vraisemblance.</p>'
        + APD.r(["rb <- bn.fit(dag, diabete, method = 'mle')", 'rb'], ['  Bayesian network parameters', '', ...SORTIE_C, '  …'])
        + '<p class="sous">Sortie recopiée du notebook (bnlearn n\'est pas installé ici) ; chaque nombre a été recalculé en R de base.</p>',
      q: { p: 'Écris l\'appel qui estime les tables du réseau par maximum de vraisemblance.', saisie: {
        verifier: APD.codeR(["bn.fit(dag, diabete, method = 'mle')", "bn.fit(x = dag, data = diabete, method = 'mle')"], 'La forme : bn.fit(graphe, données, method = \'mle\').'),
        aide: 'rb <- bn.fit(…)', essai: "bn.fit(dag, diabete, method = 'mle')",
        ex: 'rb contient une table par nœud ; taper rb les affiche toutes, dans l\'ordre alphabétique des nœuds (C, D, H, Hy, I, S).' } },
      async scene(S, r) {
        await APD.taper(S, { x: 60, y: 20, w: 780, titre: 'Console R · sortie recopiée du notebook (bnlearn absent ici)',
          lignes: ["> rb <- bn.fit(dag, diabete, method = 'mle')", '> rb', '', '  Bayesian network parameters', '', ...SORTIE_C, '  …'] }, r.anim);
      } },

    { titre: 'Lire la sortie', source: 'S4 · cellule 10',
      texte: 'Plus bas dans la sortie de <code>rb</code>, voici la table de Hy.',
      lecon: '<p>Chaque table de la sortie se lit comme celles de la scène : le nœud en lignes, son parent en colonnes (sous le nom du parent), une colonne par situation du parent, chaque colonne fait 1.</p>',
      q: { p: 'Dans cette sortie, que vaut P(Hy = OUI | I = NON) ?', o: [
        ['0,152', true, 'Ligne OUI, colonne NON (situation I = NON) : 0.1516277, soit environ 0,152.'],
        ['0,559', false, 'C\'est P(Hy = OUI | I = OUI) : la colonne OUI. La situation I = NON est la colonne de droite.'],
        ['0,848', false, 'C\'est P(Hy = NON | I = NON) : bonne colonne, mauvaise ligne.']] },
      scene(S, r) {
        S.dessine(APD.console({ x: 140, y: 50, w: 620, titre: 'Console R · sortie de rb (suite)', lignes: SORTIE_HY }));
        if (r.repondu) S.dessine(`<g><rect x="286" y="210" width="84" height="24" rx="5" fill="none" stroke="#fbbf24" stroke-width="3"/>${pastille(328, 330, 'P(Hy = OUI | I = NON) ≈ 0,152', VIOLET)}</g>`);
      } },

    { titre: 'Sans bnlearn : prop.table', source: 'S4 · cellule 15', anim: true,
      texte: 'Les tables ne sont que des fréquences par colonne : R de base suffit.',
      lecon: '<p><code>table</code> compte les patients pour chaque couple de valeurs ; <code>prop.table(…, margin = 2)</code> divise chaque case par le total de sa <b>colonne</b> (cours 1). '
        + 'La première variable donne les lignes (le nœud), la seconde les colonnes (le parent).</p>'
        + APD.r('prop.table(table(diabete[, c("I", "D")]), margin = 2)', SORTIE_ID) + '<p>C\'est exactement la table de I donnée par bn.fit.</p>',
      q: { p: 'Écris l\'appel qui donne la table de C sachant S.', saisie: {
        verifier: APD.codeR(['prop.table(table(diabete[, c("C", "S")]), margin = 2)', 'prop.table(table(diabete[, c("C", "S")]), 2)',
          'prop.table(table(diabete$C, diabete$S), margin = 2)', 'prop.table(table(diabete$C, diabete$S), 2)'], 'La forme : prop.table(table(diabete[, c(nœud, parent)]), margin = 2).'),
        aide: 'prop.table(…)', essai: 'prop.table(table(diabete[, c("C", "S")]), margin = 2)',
        ex: 'Sortie (exécutée en R) : C = OUI 0.8655731 et 0.1556728, C = NON 0.1344269 et 0.8443272, comme bn.fit.' } },
      async scene(S, r) {
        await APD.taper(S, { x: 20, y: 24, w: 540, titre: 'Console R', lignes: ['> prop.table(table(diabete[, c("I", "D")]), margin = 2)', ...SORTIE_ID] }, r.anim && !r.repondu);
        S.dessine(mini('I', { pos: [620, 50], echelle: 1.3 }));
        if (!r.repondu) return;
        await APD.taper(S, { x: 20, y: 200, w: 540, titre: 'Console R', lignes: ['> prop.table(table(diabete[, c("C", "S")]), margin = 2)', ...SORTIE_CS] }, r.anim);
        S.dessine(mini('C', { pos: [620, 226], echelle: 1.3 }));
      } },

    { titre: 'Tracer une table', source: 'S4 · cellules 11 et 12',
      texte: 'Le notebook dessine aussi les tables.',
      lecon: '<p><code>bn.fit.barchart(rb$D)</code> trace la table de D sous forme de barres : un panneau par situation des parents, une barre par valeur de D. '
        + '<code>rb$D</code> désigne la table du nœud D dans l\'objet <code>rb</code>. (La scène redessine ce graphique ; bnlearn n\'est pas installé ici.)</p>',
      q: { p: 'Écris l\'appel qui trace la table de I (la cellule suivante du notebook).', saisie: {
        verifier: APD.codeR(['bn.fit.barchart(rb$I)'], 'La forme : bn.fit.barchart(rb$nœud).'), aide: 'bn.fit.barchart(…)', essai: 'bn.fit.barchart(rb$I)',
        ex: 'rb$I est la table de I ; bn.fit.barchart la dessine avec un panneau pour D = OUI et un pour D = NON.' } },
      scene(S) { S.dessine(barchartD()); } },

    { titre: 'Type 1 ou type 2 ?', source: 'S4 · cellules 13 à 15',
      texte: 'Le notebook termine par une question sur la table de I.',
      lecon: '<p>Question du notebook : parmi les patients diabétiques dans le monde, <b>90 %</b> sont de type 2 et <b>10 %</b> de type 1. '
        + 'Les proportions (D = oui, I = oui) et (D = oui, I = non) de la table de I sont-elles représentatives de la réalité ?</p>'
        + '<p>Table de I, colonne D = OUI : P(I = OUI | D = OUI) = 0,156 et P(I = NON | D = OUI) = 0,844.</p>',
      q: { p: 'Que répondre ?', colonne: true, o: [
        ['Même ordre de grandeur que 10 % et 90 %, sans coïncider exactement', true, '15,6 % et 84,4 % ressemblent à 10 % et 90 %, mais ne leur sont pas égales.'],
        ['Oui, exactement', false, '15,6 % n\'est pas 10 %, et 84,4 % n\'est pas 90 % : proches, pas égales.'],
        ['Non, elles sont inversées', false, 'La petite proportion (15,6 %) va avec I = OUI et la grande (84,4 %) avec I = NON, comme 10 % et 90 % : même ordre de grandeur.']] },
      scene(S) {
        const b = (y, t, a, c, la, lc) => `${txt(450, y - 12, t, 'font-size="16" font-weight="800" fill="#1b2440"')}<rect x="120" y="${y}" width="${660 * a}" height="44" fill="${VIOLET}"/><rect x="${120 + 660 * a}" y="${y}" width="${660 * c}" height="44" fill="#ddd6fe"/>`
          + txt(120 + 330 * a, y + 28, la, 'font-size="15" font-weight="800" fill="#fff"') + txt(120 + 660 * a + 330 * c, y + 28, lc, 'font-size="15" font-weight="800" fill="#1b2440"');
        S.dessine(`<g>${b(90, 'Table de I, colonne D = OUI', 0.156, 0.844, '15,6 %', 'I = NON : 84,4 %')}${b(240, 'Dans le monde (énoncé du notebook)', 0.1, 0.9, '10 %', 'type 2 : 90 %')}</g>`);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Les six tables du réseau sont remplies, et tu sais d\'où vient chaque nombre.'
        + H.cle('chaque table = les <b>fréquences</b> du nœud <b>dans chaque situation de ses parents</b> (maximum de vraisemblance) : P(C = OUI | S = OUI) = 4 063 / 4 694 = 0,866. '
          + 'Une <b>colonne</b> = une situation des parents, elle fait 1 ; une ligne n\'a pas à faire 1. Deux parents à deux valeurs : 4 colonnes. '
          + 'Dans R : <code>rb &lt;- bn.fit(dag, diabete, method = \'mle\')</code>, ou en R de base <code>prop.table(table(diabete[, c("I", "D")]), margin = 2)</code> ; '
          + '<code>bn.fit.barchart(rb$D)</code> trace une table.'),
      async scene(S) { S.dessine(reseau()); await poserTables(S, false); } }
  ]
});

/* =====================================================================
   Niveau 4 · L'inférence — preuve et variable d'intérêt, prédire / diagnostiquer, arbre de jonction, marginale (probabilités
   totales), setEvidence / querygrain, la recette à la main (somme sur les cachées, normalisation), deux preuves, l'effet
   de la connexion convergente. S4, cellules 16 à 26. Valeurs en R de base (énumération de la loi jointe factorisée) :
   P(D=OUI) = 0,5026498 (termes 0,02410216 ; 0,4147962 ; 0,01329413 ; 0,05045736) ; P(D=OUI | C=OUI) = 0,797347 ;
   P(C=OUI | D=OUI) = 0,7755358 ; P(S=OUI | D=OUI) = 0,8731692 ; produits 0,02410216 et 0,01329413 → P(S=OUI | D, H) = 0,6445068 ;
   P(C=OUI | D=OUI, H=OUI) = 0,6132083.
   ===================================================================== */
const MPOS = { S: [112, 38], H: [600, 38], C: [60, 214], D: [480, 168], I: [248, 268], Hy: [728, 268] };
function moniteur(n, p, o = {}) {
  const [x, y] = o.pos || MPOS[n];
  return `<g class="m9-mon"><rect x="${x}" y="${y}" width="150" height="46" rx="9" fill="#fff" stroke="${VIOLET}" stroke-width="2"/>`
    + txt(x + 9, y + 17, `P(${n} = OUI)`, `text-anchor="start" font-size="12.5" font-weight="800" fill="${VIOLET}"`)
    + `<text class="m9-val" x="${x + 141}" y="${y + 17}" text-anchor="end" font-size="13.5" font-weight="800" fill="${ENCRE}" ${D.MONO}>${p == null ? '?' : num3(p)}</text>`
    + `<rect x="${x + 10}" y="${y + 26}" width="130" height="12" rx="6" fill="#ede4ff"/><rect class="m9-barre" x="${x + 10}" y="${y + 26}" width="${p == null ? 0 : 130 * p}" height="12" rx="6" fill="${VIOLET}"/></g>`;
}
function animeMon(S, m) {
  const b = m.g.querySelector('.m9-barre'), t = m.g.querySelector('.m9-val'), de = m.de ?? 0;
  return S.tween(900, k => { const v = de + (m.a - de) * k; b.setAttribute('width', 130 * v); t.textContent = num3(v); });
}
async function impulsion(S, chemin) {
  const [x0, y0] = P[chemin[0]];
  const g = S.dessine(`<circle cx="${x0}" cy="${y0}" r="9" fill="#f59e0b" stroke="#fff" stroke-width="2.5"/>`);
  for (let i = 0; i + 1 < chemin.length; i++) {
    const [ax, ay] = P[chemin[i]], [bx, by] = P[chemin[i + 1]];
    await S.tween(650, k => { g.setAttribute('cx', ax + (bx - ax) * k); g.setAttribute('cy', ay + (by - ay) * k); });
  }
  g.setAttribute('opacity', 0);
}
/* le réseau avec ses jauges : mons {nœud: p | [avant, après] | null} ; flux : chemin de l'impulsion (si anim) */
async function vue4(S, o = {}) {
  S.dessine(reseau({ obs: o.obs, obsTexte: o.obsTexte, st: o.st, arcs: o.arcs, k: o.k, notes: o.notes }));
  const ms = Object.entries(o.mons || {}).map(([n, v]) => { const [de, a] = Array.isArray(v) ? v : [v, v]; return { de, a, g: S.dessine(moniteur(n, o.anim ? de : a)) }; });
  if (!o.anim) return;
  if (o.flux) await impulsion(S, o.flux);
  await Promise.all(ms.filter(m => m.de !== m.a).map(m => animeMon(S, m)));
}
/* ✓ ou ✗ en haut à gauche d'un nœud */
const marque = (n, ok) => { const [x, y] = P[n]; return `<g transform="translate(${x - 30} ${y - 26})"><circle r="12" fill="${ok ? VERT : ROUGE}"/>${txt(0, 5, ok ? '✓' : '✗', 'font-size="15" font-weight="900" fill="#fff"')}</g>`; };
const TERMES_D = [['h = OUI, s = OUI', '0,939 × 0,0547 × 0,4694', 0.0241], ['h = NON, s = OUI', '0,935 × 0,9453 × 0,4694', 0.4148],
  ['h = OUI, s = NON', '0,458 × 0,0547 × 0,5306', 0.0133], ['h = NON, s = NON', '0,101 × 0,9453 × 0,5306', 0.0505]];
const COULS = ['#c4b5fd', VIOLET, '#ddd6fe', '#a78bfa'];
function totales(r, k = 1) {
  let h = txt(450, 30, 'P(D = OUI) = Σ P(D = OUI | h, s) × P(h) × P(s)', `font-size="17" font-weight="800" fill="${VIOLET}"`);
  TERMES_D.forEach(([l, f, v], i) => {
    const y = 50 + i * 56, cache = i === 3 && !r.repondu;
    h += txt(30, y + 27, l, 'text-anchor="start" font-size="15" font-weight="800" fill="#33415f"') + txt(178, y + 27, f, `text-anchor="start" font-size="15" fill="#1b2440" ${D.MONO}`)
      + `<rect x="470" y="${y + 8}" width="${cache ? 0 : v * 800}" height="26" rx="4" fill="${COULS[i]}"/>`
      + txt(872, y + 27, cache ? '?' : String(v).replace('.', ','), `text-anchor="end" font-size="16" font-weight="800" fill="${cache ? GRIS : ENCRE}" ${D.MONO}`);
  });
  if (r.repondu) {
    let x = 470;
    h += txt(30, 318, 'somme des 4 termes', 'text-anchor="start" font-size="15" font-weight="800" fill="#33415f"');
    TERMES_D.forEach(([, , v], i) => { h += `<rect x="${x}" y="300" width="${v * 800 * k}" height="30" fill="${COULS[i]}" stroke="#fff"/>`; x += v * 800 * k; });
    h += txt(670, 362, 'P(D = OUI) ≈ 0,503', `font-size="19" font-weight="800" fill="${VIOLET}" opacity="${k}"`);
  }
  return h;
}
function recette(r) {
  const f = [['P(s)', 0], ['P(H=OUI)', 0], ['P(c | s)', 1], ['P(D=OUI | H=OUI, s)', 0], ['P(i | D=OUI)', 1], ['P(hy | i)', 1]];
  return `<g><rect x="30" y="324" width="840" height="68" rx="14" fill="#f7f3ff" stroke="${VIOLET}" stroke-width="2"/>`
    + `<text x="450" y="350" text-anchor="middle" font-size="15.5" font-weight="700" fill="${ENCRE}">Σ<tspan dy="5" font-size="11">c, i, hy</tspan><tspan dy="-5"> </tspan>`
    + f.map(([t, c]) => `<tspan fill="${c ? (r.repondu ? GRIS : ENCRE) : VIOLET}"${r.repondu && c ? ' style="text-decoration:line-through"' : ''}>${t}</tspan>`).join(' · ') + '</text>'
    + (r.repondu ? txt(450, 378, '= P(s) × P(H = OUI) × P(D = OUI | H = OUI, s) × 1 × 1 × 1', `font-size="15.5" font-weight="800" fill="${VIOLET}"`) : '') + '</g>';
}
function normalise(r) {
  const barre = (x, y, w, c, v, cache) => (cache ? `<rect x="${x}" y="${y}" width="120" height="34" rx="6" fill="none" stroke="${GRIS}" stroke-width="2" stroke-dasharray="5 4"/>`
    : `<rect x="${x}" y="${y}" width="${w}" height="34" rx="6" fill="${c}"/>`) + txt(x + (cache ? 128 : w + 8), y + 23, cache ? '?' : v, `text-anchor="start" font-size="16" font-weight="800" fill="${cache ? GRIS : ENCRE}" ${D.MONO}`);
  return txt(220, 50, 'Produits (non normalisés)', 'font-size="16" font-weight="800" fill="#55607a"') + txt(660, 50, 'Après normalisation', `font-size="16" font-weight="800" fill="${VIOLET}"`)
    + txt(40, 113, 'S = OUI', 'text-anchor="start" font-size="16" font-weight="800" fill="#33415f"') + txt(40, 193, 'S = NON', 'text-anchor="start" font-size="16" font-weight="800" fill="#33415f"')
    + barre(120, 90, 0.0241 * 6000, '#a78bfa', '0,0241') + barre(120, 170, 0.0133 * 6000, '#ddd6fe', '0,0133')
    + D.fleche(340, 140, 480, 140, { couleur: VIOLET, label: '÷ 0,0374' })
    + barre(500, 90, 0.645 * 300, VIOLET, '0,645', !r.repondu) + barre(500, 170, 0.355 * 300, '#c4b5fd', '0,355', !r.repondu)
    + txt(220, 260, 'somme : 0,0374 = P(D = OUI, H = OUI)', 'font-size="15" font-weight="700" fill="#55607a"')
    + txt(660, 260, 'somme : 1', `font-size="15" font-weight="800" fill="${r.repondu ? VIOLET : GRIS}"`)
    + txt(450, 330, 'P(S = OUI | D = OUI, H = OUI) = 0,0241 / (0,0241 + 0,0133)', 'font-size="17" font-weight="800" fill="#1b2440"');
}
function compare(r) {
  const col = (cx, titre, pS, pC) => txt(cx, 50, titre, 'font-size="16" font-weight="800" fill="#1b2440"')
    + [['P(S = OUI | preuves)', pS, 100], ['P(C = OUI | preuves)', pC, 240]].map(([t, p, y]) => txt(cx, y, t, 'font-size="14" font-weight="700" fill="#55607a"')
      + `<rect x="${cx - 130}" y="${y + 12}" width="260" height="26" rx="6" fill="#ede4ff"/><rect x="${cx - 130}" y="${y + 12}" width="${260 * p}" height="26" rx="6" fill="${VIOLET}"/>`
      + txt(cx, y + 64, num3(p), `font-size="20" font-weight="800" fill="${VIOLET}" ${D.MONO}`)).join('');
  return col(230, 'Preuve : D = OUI', 0.8732, 0.7755) + col(670, 'Preuves : D = OUI et H = OUI', 0.6445, 0.6132)
    + D.fleche(390, 150, 510, 150, { couleur: ROSE, label: 'on apprend H = OUI' }) + D.fleche(390, 290, 510, 290, { couleur: ROSE })
    + (r.repondu ? txt(450, 375, 'H explique déjà le diabète : S devient moins probable, et C suit S', `font-size="16" font-weight="800" fill="${ROSE}"`) : '');
}
function dossier4(r) {
  let m = '';
  if (vu(r, 1)) m += H.champ('Preuve', 'ce qu\'on sait déjà', neuf(r, 1)) + H.champ('Variable d\'intérêt', 'ce qu\'on cherche', neuf(r, 1));
  if (vu(r, 2)) m += H.champ('Diagnostiquer', 'remonter les flèches', neuf(r, 2));
  if (vu(r, 7)) m += H.champ('À la main', 'somme sur les cachées', neuf(r, 7));
  if (vu(r, 8)) m += H.champ('puis', 'normaliser', neuf(r, 8));
  let p = '';
  if (vu(r, 3)) p += H.champ('P(D = OUI)', '0,503', neuf(r, 3));
  if (vu(r, 5)) p += H.champ('P(D = OUI | C = OUI)', '0,797', neuf(r, 5));
  if (vu(r, 6)) p += H.champ('P(C = OUI | D = OUI)', '0,776', neuf(r, 6));
  if (vu(r, 8)) p += H.champ('P(S = OUI | D, H = OUI)', '0,645', neuf(r, 8));
  if (vu(r, 9)) p += H.champ('P(C = OUI | D, H = OUI)', '0,613', neuf(r, 9));
  if (vu(r, 10)) p += H.champ('P(S = OUI | D = OUI)', '0,873', neuf(r, 10));
  let rr = '';
  if (vu(r, 3)) rr += H.champ('Préparer', 'compile(as.grain(rb))', neuf(r, 3)) + H.champ('Interroger', 'querygrain(…, nodes = "D")$D', neuf(r, 3));
  if (vu(r, 5)) rr += H.champ('Poser une preuve', 'setEvidence(…, nodes, states)', neuf(r, 5));
  return (m ? H.env('data', 'La méthode', 'inférence', m) : '') + (p ? H.env('paquet', 'Les probabilités', 'calculées', p) : '') + (rr ? H.env('segment', 'Dans R', 'gRain', rr) : '')
    + (r.i < 1 ? H.vide('Les preuves, les résultats et le code s\'ajouteront ici.') : '');
}

JEU.niveau('m9-n4', {
  panneauTitre: 'Le dossier',
  description: 'Le réseau du diabète avec des jauges de probabilité ; une preuve posée sur un nœud met à jour les autres',
  astuce: 'Nœud jaune : une preuve (valeur observée). Les jauges donnent P(nœud = OUI) sachant les preuves posées. Flèches ← → pour avancer ou reculer.',
  panneau: dossier4,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Un patient arrive. On sait qu'il a un <b>cancer</b> (C = OUI). Quelle est la probabilité qu'il soit <b>diabétique</b> ?
        <p>Aucun arc ne relie C à D, et pourtant la réponse change. Ta mission : faire parler le réseau, avec R comme le notebook, puis <b>à la main</b>, comme à l'examen.</p>`,
      async scene(S, r) { await vue4(S, { obs: ['C'], obsTexte: { C: 'cancer : OUI' }, st: { D: 'actif' }, mons: { D: null }, flux: ['C', 'S', 'D'], anim: r.anim }); } },

    { titre: 'Preuves et variable d\'intérêt', source: 'S4 · inférences, cellule 16',
      texte: 'Le cours donne d\'abord un nom à ce qu\'on fait.',
      lecon: H.def('Inférence :', 'calculer la probabilité d\'une ou plusieurs variables <b>d\'intérêt</b> à partir des informations disponibles sur d\'autres variables du réseau, appelées <b>preuves</b> (en anglais <i>evidence</i>).')
        + '<p>Grâce à la factorisation (niveau 2) et aux indépendances du DAG, ces calculs restent faisables même avec beaucoup de variables.</p>',
      q: { p: 'On sait qu\'un patient a un cancer, et on cherche s\'il est diabétique. Clique sur le nœud de la preuve.', o: [
        ['C', true, 'La preuve est ce qu\'on sait déjà : C = OUI. D est la variable d\'intérêt.', 'C'],
        ['D', false, 'D est la variable d\'intérêt : c\'est elle qu\'on cherche. La preuve est ce qu\'on sait déjà, le cancer.', 'D'],
        ['S', false, 'On ne sait rien de S : c\'est une variable cachée. La preuve est l\'information disponible, C = OUI.', 'S']] },
      scene(S, r) {
        S.dessine(reseau({ k: true, obs: r.repondu ? ['C'] : [], obsTexte: { C: 'preuve' }, st: r.repondu ? { D: 'actif' } : {}, notes: r.repondu ? { D: ['intérêt', VIOLET] } : {} }));
      } },

    { titre: 'Prédire ou diagnostiquer', source: 'S4 · inférences, cellule 16',
      texte: 'Le réseau se lit dans les deux sens.',
      lecon: '<p>Les réseaux bayésiens permettent :</p><ul><li>la <b>prédiction</b> d\'effets à partir de causes (dans le sens des flèches) ;</li>'
        + '<li>le <b>diagnostic</b> de causes à partir d\'observations (en remontant les flèches).</li></ul>',
      q: { p: 'On observe D = OUI et on cherche P(S = OUI | D = OUI). C\'est…', colonne: true, o: [
        ['un diagnostic : on remonte de l\'observation D vers sa cause S', true, 'La flèche va de S vers D ; on part de D pour remonter vers S. C\'est la formule de Bayes du cours 2 qui permet ce retour.'],
        ['une prédiction', false, 'Prédire, c\'est aller d\'une cause vers ses effets, dans le sens des flèches. Ici on part de D pour remonter vers S, contre la flèche S → D.'],
        ['impossible : on ne remonte pas une flèche', false, 'C\'est justement l\'intérêt du réseau : la formule de Bayes (cours 2) permet de remonter les flèches.']] },
      scene(S, r) {
        S.dessine(reseau({ st: { S: 'parent', D: 'actif' }, arcs: { 'S-D': ORANGE } })
          + D.fleche(311, 107, 381, 169, { couleur: TEAL, ep: 4 }) + txt(318, 166, 'prédire', `text-anchor="end" font-size="14" font-weight="800" fill="${TEAL}"`)
          + `<g ${r.repondu ? '' : 'opacity=".85"'}>${D.fleche(419, 128, 349, 66, { couleur: VIOLET, ep: r.repondu ? 6 : 4 })}${txt(392, 80, 'diagnostiquer', `text-anchor="start" font-size="14" font-weight="800" fill="${VIOLET}"`)}</g>`);
      } },

    { titre: 'Dans R : la marginale', source: 'S4 · cellules 17 à 19', anim: true,
      texte: 'Le notebook prépare le réseau pour les calculs, puis l\'interroge sans aucune preuve.',
      lecon: '<p>Le réseau <code>rb</code> (niveau 3) est transformé en <b>arbre de jonction</b>, la structure sur laquelle le package <code>gRain</code> fait ses calculs. Puis <code>querygrain</code> donne la loi d\'un nœud.</p>'
        + APD.r(['jonction <- compile(as.grain(rb))', 'querygrain(jonction, nodes = "D")$D'], ['D', '      OUI       NON ', '0.5026498 0.4973502 '])
        + '<p>Sans preuve, c\'est la probabilité <b>marginale</b> de D. <span class="sous">(Sortie du notebook, gRain absent ici ; valeur recalculée en R de base.)</span></p>',
      q: { p: 'Lis la sortie : que vaut P(D = OUI), sans aucune preuve ?', o: [
        ['0,503', true, 'Colonne OUI : 0.5026498, soit environ 0,503. Un patient pris au hasard est diabétique une fois sur deux.'],
        ['0,497', false, 'C\'est la colonne NON : P(D = NON) = 0,497. Les deux font 1.'],
        ['On ne peut rien dire sans preuve', false, 'Sans preuve, querygrain donne la loi marginale : la probabilité qu\'un patient pris au hasard soit diabétique.']] },
      async scene(S, r) {
        S.dessine(reseau({ t: 'translate(452 40) scale(.6)', st: { D: 'actif' } }));
        await APD.taper(S, { x: 20, y: 40, w: 440, titre: 'Console R · notebook', lignes: ['> jonction <- compile(as.grain(rb))', '> querygrain(jonction, nodes = "D")$D', 'D', '      OUI       NON ', '0.5026498 0.4973502 '] }, false);
        if (!r.repondu) return;
        const m = { de: null, a: 0.5026, g: S.dessine(moniteur('D', r.anim ? null : 0.5026, { pos: [620, 290] })) };
        if (r.anim) await animeMon(S, m);
      } },

    { titre: 'La marginale à la main', source: 'S4 · cellule 19 (cours 2 : probabilités totales)', anim: true,
      texte: 'Comment gRain trouve-t-il 0,503 ? Avec un outil du cours 2.',
      lecon: '<p>C\'est la formule des <b>probabilités totales</b> : on somme sur les quatre situations des parents (H, S), en pondérant chacune par sa probabilité. '
        + 'H et S n\'ont pas de parent : la probabilité d\'une situation est P(h) × P(s).</p>'
        + APD.f('P(D = OUI) = Σ<sub>h, s</sub> P(D = OUI | h, s) × P(h) × P(s)')
        + '<p>Trois termes sont déjà calculés dans la scène, avec les tables du niveau 3.</p>',
      q: { p: 'Calcule le dernier terme : 0,101 × 0,9453 × 0,5306.', saisie: {
        verifier: APD.nombre(0.0506, 0.00035, 'Multiplie les trois nombres : 0,101 × 0,9453, puis × 0,5306.'), aide: 'un nombre, par exemple 0,25', essai: '0,0505',
        ex: '≈ 0,0505. Somme : 0,0241 + 0,4148 + 0,0133 + 0,0505 ≈ 0,503, la valeur de querygrain.' } },
      async scene(S, r) {
        if (!r.repondu || !r.anim) { S.dessine(totales(r)); return; }
        const g = S.dessine('<g></g>');
        await S.tween(1000, k => { g.innerHTML = totales(r, k); });
      } },

    { titre: 'Poser une preuve', source: 'S4 · cellules 20 et 21', anim: true,
      texte: 'Revenons au patient de la mission : il a un cancer.',
      lecon: '<p><code>setEvidence</code> pose une preuve sur l\'arbre de jonction : le nœud observé (<code>nodes</code>) et sa valeur (<code>states</code>). Puis on interroge D comme avant.</p>'
        + APD.r(['preuve <- setEvidence(jonction, nodes = "C", states = "OUI")', 'querygrain(preuve, nodes = "D")$D'], ['D', '     OUI      NON ', '0.797347 0.202653 '])
        + '<p>Sachant le cancer, la probabilité d\'être diabétique passe de 0,503 à <b>0,797</b>.</p>',
      q: { p: 'Aucun arc ne relie C et D. Par où passe l\'information ?', colonne: true, o: [
        ['Par S, leur parent commun : C ← S → D', true, 'Connexion divergente : C renseigne sur S (diagnostic), puis S renseigne sur D (prédiction).'],
        ['Par H', false, 'H n\'a qu\'un arc, H → D : il n\'est pas relié à C. L\'information de C passe par son parent S.'],
        ['Elle ne passe pas : c\'est une coïncidence', false, '0,503 → 0,797 n\'est pas un hasard : le calcul suit le graphe. C et D ont un parent commun, S.']] },
      async scene(S, r) {
        await vue4(S, { obs: ['C'], obsTexte: { C: 'preuve : OUI' }, st: { D: 'actif', ...(r.repondu ? { S: 'parent' } : {}) }, arcs: r.repondu ? { 'S-C': ORANGE, 'S-D': ORANGE } : {},
          mons: { D: r.repondu ? [0.5026, 0.7973] : 0.7973 }, flux: ['C', 'S', 'D'], anim: r.anim && r.repondu });
      } },

    { titre: 'À toi : la preuve D', source: 'S4 · cellules 24 et 25',
      texte: 'Exercice du notebook : calculer la probabilité d\'avoir un cancer sachant qu\'on est diabétique.',
      lecon: '<p>Même schéma : <code>setEvidence</code> pour poser la preuve, puis <code>querygrain</code> sur le nœud d\'intérêt. Ici la preuve porte sur D, de valeur "OUI" ; le nœud d\'intérêt est C.</p>',
      q: { p: 'Écris l\'appel qui pose la preuve D = OUI sur jonction.', saisie: {
        verifier: APD.codeR(['setEvidence(jonction, nodes = "D", states = "OUI")'], 'La forme : setEvidence(jonction, nodes = …, states = …).'),
        aide: 'preuve <- setEvidence(…)', essai: 'setEvidence(jonction, nodes = "D", states = "OUI")',
        ex: 'Puis querygrain(preuve, nodes = "C")$C. La cellule du notebook est vide : la valeur, calculée en R de base, est P(C = OUI | D = OUI) = 0,776.' } },
      async scene(S, r) {
        S.dessine(APD.console({ x: 20, y: 20, w: 600, titre: 'Console R', lignes: [r.repondu ? '> preuve <- setEvidence(jonction, nodes = "D", states = "OUI")' : '> preuve <- setEvidence(  ?  )',
          '> querygrain(preuve, nodes = "C")$C', '# cellule vide dans le notebook', r.repondu ? '# calcul en R de base : P(C = OUI | D = OUI) = 0.7755358' : '# …'] }));
        S.dessine(reseau({ t: 'translate(440 160) scale(.6)', obs: r.repondu ? ['D'] : [], obsTexte: { D: 'OUI' }, st: { C: 'actif' } }));
        if (r.repondu) S.dessine(moniteur('C', 0.7755, { pos: [80, 250] }));
      } },

    { titre: 'La recette à la main', source: 'S4 · inférences (cours 2 : probabilités totales et Bayes)',
      texte: 'À l\'examen, pas de gRain : il faut savoir faire une inférence simple à la main. Exemple : P(S | D = OUI, H = OUI).',
      lecon: '<p>Une inférence à la main se fait en trois temps, avec les outils du cours 2 :</p><ol>'
        + '<li>écrire la loi jointe <b>factorisée</b> (niveau 2) et y <b>fixer les preuves</b> ;</li>'
        + '<li><b>sommer</b> sur les variables <b>cachées</b>, ni demandées ni observées (probabilités totales) ;</li>'
        + '<li><b>normaliser</b> : diviser par la somme sur toutes les valeurs de la variable demandée (formule de Bayes).</li></ol>'
        + '<p>Ici, preuves D = OUI et H = OUI ; demandée : S ; cachées : C, I, Hy. La scène montre la somme.</p>',
      q: { p: 'Dans la somme, pourquoi les facteurs de C, I et Hy disparaissent-ils ?', colonne: true, o: [
        ['Sommé sur toutes les valeurs de sa variable, chacun vaut 1 (une colonne de table fait 1)', true, 'Par exemple P(C = OUI | s) + P(C = NON | s) = 1 : c\'est une colonne de la table de C. De même pour Hy, puis pour I.'],
        ['Parce que C, I et Hy sont indépendantes de S', false, 'C est un enfant de S : elle n\'en est pas indépendante. Ses facteurs disparaissent parce qu\'on somme sur toutes ses valeurs, et qu\'une colonne de table fait 1.'],
        ['On les néglige : leurs probabilités sont petites', false, 'Rien n\'est négligé : le calcul est exact. Chaque facteur, sommé sur toutes les valeurs de sa variable, vaut exactement 1.']] },
      scene(S, r) {
        S.dessine(reseau({ obs: ['D', 'H'], obsTexte: { D: 'OUI', H: 'OUI' }, st: { S: 'actif', C: 'gris', I: 'gris', Hy: 'gris' },
          notes: { C: ['cachée', GRIS, -44], I: ['cachée', GRIS, -44], Hy: ['cachée', GRIS, -44], S: ['demandée', VIOLET] } }) + recette(r));
      } },

    { titre: 'Normaliser', source: 'S4 · inférences (cours 2 : formule de Bayes)', anim: true,
      texte: 'Il reste un produit de trois facteurs, à calculer pour chaque valeur de S.',
      lecon: H.table(['s', 'P(s) × P(H = OUI) × P(D = OUI | H = OUI, s)', 'produit'], [['OUI', '0,4694 × 0,0547 × 0,939', '0,0241'], ['NON', '0,5306 × 0,0547 × 0,458', '0,0133']])
        + '<p>Ces deux nombres ne font pas 1 : ce sont P(S = s, D = OUI, H = OUI). Leur somme vaut P(D = OUI, H = OUI). On <b>normalise</b> : chacun est divisé par la somme.</p>'
        + APD.f(`P(S = OUI | D = OUI, H = OUI) = ${APD.frac('0,0241', '0,0241 + 0,0133')}`),
      q: { p: 'Calcule P(S = OUI | D = OUI, H = OUI).', saisie: {
        verifier: APD.nombre(0.645, 0.002, 'Divise 0,0241 par la somme des deux produits, 0,0241 + 0,0133.'), aide: 'un nombre, par exemple 0,25', essai: '0,645',
        ex: '0,0241 / 0,0374 ≈ 0,645 (valeur exacte en R : 0,6445). P(H = OUI) est dans les deux produits : il se simplifie.' } },
      async scene(S, r) {
        if (!r.repondu || !r.anim) { S.dessine(normalise(r)); return; }
        const g = S.dessine(`<g>${normalise(r)}</g>`);
        await S.apparait(g, 600);
      } },

    { titre: 'Jusqu\'au cancer', source: 'S4 · cellules 22 et 23', anim: true,
      texte: 'Question du notebook : la probabilité d\'avoir un cancer sachant qu\'on est diabétique et qu\'au moins un parent l\'est.',
      lecon: '<p>C ne dépend de D et de H que par S. On termine par les probabilités totales sur S, avec la table de C (0,866 si S = OUI, 0,156 si S = NON) :</p>'
        + APD.f('P(C = OUI | D, H) = P(C = OUI | S = OUI) × 0,645 + P(C = OUI | S = NON) × 0,355'),
      q: { p: 'Calcule P(C = OUI | D = OUI, H = OUI).', saisie: {
        verifier: APD.nombre(0.613, 0.002, 'Calcule 0,866 × 0,645 + 0,156 × 0,355.'), aide: 'un nombre, par exemple 0,25', essai: '0,613',
        ex: '0,866 × 0,645 + 0,156 × 0,355 ≈ 0,613. C\'est la sortie du notebook :'
          + APD.r(['preuve <- setEvidence(jonction, nodes = c("D", "H"), states = c("OUI", "OUI"))', 'querygrain(preuve, nodes = "C")$C'], ['C', '      OUI       NON ', '0.6132083 0.3867917 ']) } },
      async scene(S, r) {
        await vue4(S, { obs: ['D', 'H'], obsTexte: { D: 'OUI', H: 'OUI' }, st: { C: 'actif', S: 'parent' }, arcs: r.repondu ? { 'S-C': ORANGE } : {},
          mons: { S: 0.6445, C: r.repondu ? [null, 0.6132] : null }, flux: ['H', 'D', 'S', 'C'], anim: r.anim && r.repondu });
      } },

    { titre: 'L\'observation étonnante', source: 'S4 · cellule 26',
      texte: 'Le notebook remarque : savoir qu\'un parent est diabétique fait <b>diminuer</b> les chances d\'avoir un cancer. Pourquoi ?',
      lecon: '<p>Sachant seulement le diabète, P(C = OUI | D = OUI) = <b>0,776</b>. En apprenant <b>en plus</b> que H = OUI, elle <b>descend</b> à <b>0,613</b>.</p>'
        + '<p>Regarde S. Sachant D = OUI seul, P(S = OUI | D = OUI) = <b>0,873</b> (calcul en R de base) ; sachant aussi H = OUI, elle tombe à <b>0,645</b>. '
        + 'Rappel : H → D ← S est une connexion <b>convergente</b>, le diabète a deux causes possibles.</p>',
      q: { p: 'Pourquoi apprendre H = OUI fait-il baisser la probabilité de cancer ?', colonne: true, o: [
        ['H explique déjà le diabète : la cause S devient moins nécessaire, et C dépend de S', true, 'Une cause trouvée rend l\'autre moins probable (0,873 → 0,645) ; comme C suit S, elle baisse aussi (0,776 → 0,613).'],
        ['Un parent diabétique protège du cancer', false, 'Aucun arc ne relie H à C : H n\'agit pas sur C. L\'effet passe par D (observé), puis par S.'],
        ['C\'est une erreur d\'arrondi', false, '0,776 → 0,613 est un vrai écart, recalculé en R de base. Il vient de la connexion convergente en D.']] },
      scene(S, r) { S.dessine(compare(r)); } },

    { titre: 'Le piège', source: 'S4 · cellule 26',
      texte: 'Attention à ne pas généraliser trop vite.',
      lecon: '<p>H et C ne sont reliées par aucun arc et sont <b>indépendantes sans preuve</b> (cours 8). C\'est l\'observation de D qui <b>ouvre le passage</b> entre elles. '
        + 'Le niveau 5 en fait une règle : la d-séparation.</p>',
      q: { p: 'Sans aucune preuve, apprendre H = OUI change-t-il la probabilité de cancer ?', colonne: true, o: [
        ['Non : sans preuve sur D, H et C sont indépendantes', true, 'Le passage H → D ← S → C est fermé en D tant que D n\'est pas observé.'],
        ['Oui, elle baisse comme tout à l\'heure', false, 'Tout à l\'heure, D était observé. Sans preuve sur D, H et C sont indépendantes (tests du cours 8).'],
        ['Oui, elle monte', false, 'Sans preuve sur D, le passage entre H et C est fermé en D : H ne change rien pour C.']] },
      scene(S, r) {
        S.dessine(reseau({ st: { H: 'actif', C: 'actif' }, arcs: arcsCoul(['H-D', 'S-D', 'S-C'], VIOLET) }) + (r.repondu ? marque('D', false) : '')
          + pastille(720, 365, r.repondu ? 'fermé en D : H et C indépendantes' : 'D non observé', ROUGE));
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais interroger un réseau bayésien avec R et faire une inférence simple à la main.'
        + H.cle('<b>inférence</b> : probabilité de variables d\'intérêt sachant des <b>preuves</b> ; prédire (sens des flèches) ou diagnostiquer (contre les flèches). '
          + 'Dans R : <code>jonction &lt;- compile(as.grain(rb))</code>, <code>preuve &lt;- setEvidence(jonction, nodes = "C", states = "OUI")</code>, <code>querygrain(preuve, nodes = "D")$D</code>. '
          + 'À la main : loi jointe factorisée, preuves fixées, <b>somme</b> sur les variables cachées, puis <b>normalisation</b>. '
          + 'P(D = OUI) = 0,503 ; P(D = OUI | C = OUI) = 0,797 ; P(C = OUI | D = OUI) = 0,776 ; P(C = OUI | D = OUI, H = OUI) = 0,613.'),
      async scene(S) { await vue4(S, { obs: ['D', 'H'], obsTexte: { D: 'OUI', H: 'OUI' }, mons: { S: 0.6445, C: 0.6132 } }); } }
  ]
});

/* =====================================================================
   Niveau 5 · D-séparation et MAP — chemin actif ou bloqué, série / divergente / convergente, définition du chemin actif
   (descendant d'un nœud convergent), la question du notebook (H et C sachant I), d-séparation, exercices, maximum a
   posteriori (16 combinaisons, map, querygrain type = 'joint'), le piège du maximum variable par variable.
   S4, cellules 27 à 32. MAP vérifié en R de base : P(S=OUI, D=OUI, I=NON, Hy=NON | C=OUI, H=OUI) = 0,5582982 (le plus grand des 16).
   ===================================================================== */
const VERDICT = (t, ok) => pastille(740, 368, t, ok ? VERT : ROUGE);
/* le réseau avec un chemin coloré : o.chemin (arcs), o.couleur, o.obs, o.marques [[nœud, ok]], o.k, o.st, o.verdict [texte, ok] */
function chemin(o = {}) {
  return reseau({ k: o.k, obs: o.obs, obsTexte: o.obsTexte, st: o.st, arcs: arcsCoul(o.chemin || [], o.couleur || VIOLET), notes: o.notes })
    + (o.marques || []).map(([n, ok]) => marque(n, ok)).join('') + (o.verdict ? VERDICT(...o.verdict) : '');
}
async function cheminAnime(S, arcs, couleur, anim, extra = {}) {
  const g = S.dessine('<g></g>');
  if (!anim) { g.innerHTML = chemin({ ...extra, chemin: arcs, couleur }); return; }
  for (let k = 0; k <= arcs.length; k++) { g.innerHTML = chemin({ ...extra, chemin: arcs.slice(0, k), couleur, marques: k === arcs.length ? extra.marques : [], verdict: k === arcs.length ? extra.verdict : null }); await S.pause(380); }
}
const HC = ['H-D', 'S-D', 'S-C'];
/* les 16 combinaisons de (S, D, I, Hy) ; le MAP est (OUI, OUI, NON, NON), indice 3 */
const COMBOS = [];
['OUI', 'NON'].forEach(s => ['OUI', 'NON'].forEach(d => ['OUI', 'NON'].forEach(i => ['OUI', 'NON'].forEach(hy => COMBOS.push([s, d, i, hy])))));
function tuiles(o = {}) {
  let h = reseau({ t: 'translate(-30 110) scale(.6)', obs: ['C', 'H'], obsTexte: { C: 'OUI', H: 'OUI' }, st: { S: 'actif', D: 'actif', I: 'actif', Hy: 'actif' } })
    + txt(200, 70, 'preuves : C = OUI, H = OUI', 'font-size="15" font-weight="800" fill="#1b2440"') + txt(200, 94, 'inconnues : S, D, I, Hy', `font-size="15" font-weight="800" fill="${VIOLET}"`)
    + txt(200, 335, 'O = OUI, N = NON', 'font-size="13" fill="#55607a"');
  COMBOS.forEach((c, i) => {
    const x = 410 + (i % 4) * 120, y = 50 + Math.floor(i / 4) * 80, map = o.map && i === 3, vis = i < (o.vus ?? 16);
    h += `<g class="m9-tuile" opacity="${vis ? 1 : 0}">${map ? `<rect x="${x - 6}" y="${y - 6}" width="120" height="80" rx="14" fill="#ffd84d" opacity=".75"/>` : ''}`
      + `<rect x="${x}" y="${y}" width="108" height="68" rx="10" fill="#fff" stroke="${map ? VIOLET : '#c3cde0'}" stroke-width="${map ? 3 : 1.5}"/>`;
    ['S', 'D', 'I', 'Hy'].forEach((n, j) => {
      const cx = x + 16 + j * 25;
      h += txt(cx, y + 15, n, 'font-size="10.5" font-weight="800" fill="#55607a"') + `<rect x="${cx - 10}" y="${y + 21}" width="20" height="20" rx="4" fill="${c[j] === 'OUI' ? VIOLET : '#fff'}" stroke="${VIOLET}" stroke-width="1.5"/>`
        + txt(cx, y + 36, c[j][0], `font-size="12" font-weight="800" fill="${c[j] === 'OUI' ? '#fff' : VIOLET}"`);
    });
    if (map) h += txt(x + 54, y + 61, 'prob. 0,558', `font-size="12" font-weight="800" fill="${VIOLET}"`);
    h += '</g>';
  });
  if (o.masque) h += `<rect x="410" y="50" width="468" height="308" rx="14" fill="#f1f4f9" stroke="${GRIS}" stroke-width="2" stroke-dasharray="6 5"/>${txt(644, 215, '? combinaisons', 'font-size="26" font-weight="800" fill="#9aa6bd"')}`;
  return h;
}
/* saisie de code R : l'ordre des éléments d'un c("…", "…") ne compte pas (les valeurs d'états sont toutes "OUI") */
const trierC = s => String(s).replace(/c\(([^()]*)\)/g, (m, inner) => /^\s*(["'][^"']*["']\s*,\s*)*["'][^"']*["']\s*$/.test(inner)
  ? 'c(' + inner.split(',').map(x => x.trim().replace(/"/g, "'")).sort().join(', ') + ')' : m);
const codeEns = (attendus, indice) => { const f = APD.codeR(attendus.map(trierC), indice); return v => f(trierC(v)); };
function dossier5(r) {
  let g = '';
  if (vu(r, 2)) g += H.champ('Série, divergente', 'bloque si le nœud est observé', neuf(r, 2));
  if (vu(r, 3)) g += H.champ('Convergente', 'bloque s\'il n\'est pas observé…', neuf(r, 3));
  if (vu(r, 4)) g += H.champ('… ni un descendant', 'un descendant observé suffit à ouvrir', neuf(r, 4));
  let c = '';
  if (vu(r, 5)) c += H.champ('H – C, I observé', 'chemin actif', neuf(r, 5));
  if (vu(r, 6)) c += H.champ('H – C, aucune preuve', 'd-séparées', neuf(r, 6));
  if (vu(r, 7)) c += H.champ('H – C, S et I observés', 'bloqué en S', neuf(r, 7));
  if (vu(r, 8)) c += H.champ('S – Hy, D observé', 'd-séparées', neuf(r, 8));
  let m = '';
  if (vu(r, 9)) m += H.champ('Combinaisons de (S, D, I, Hy)', '2⁴ = 16', neuf(r, 9));
  if (vu(r, 10)) m += H.champ('MAP', 'S = OUI, D = OUI, I = NON, Hy = NON', neuf(r, 10)) + H.champ('Probabilité', '0,558', neuf(r, 10));
  if (vu(r, 11)) m += H.champ('Loi jointe a posteriori', 'querygrain(…, type = \'joint\')', neuf(r, 11));
  return H.env('data', 'Le chemin H – C', 'H → D ← S → C', H.champ('D', 'nœud convergent') + H.champ('S', 'nœud divergent'))
    + (g ? H.env('paquet', 'Les règles', 'nœud intermédiaire', g) : '') + (c ? H.env('trame', 'Les cas', 'actif ou bloqué', c) : '') + (m ? H.env('segment', 'Le MAP', 'preuves C = OUI, H = OUI', m) : '');
}

JEU.niveau('m9-n5', {
  panneauTitre: 'Le dossier',
  description: 'Les chemins du réseau du diabète, colorés selon qu\'ils laissent passer l\'information ; puis les 16 combinaisons du MAP',
  astuce: 'Nœud jaune : observé. ✓ : le nœud laisse passer ; ✗ : il bloque. Quand la réponse est un nœud, tu peux cliquer dessus. Flèches ← → pour avancer ou reculer.',
  panneau: dossier5,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Au niveau 4, H et C étaient indépendantes sans preuve, mais liées dès que D était observé. Peut-on le <b>prévoir sur le graphe</b>, sans aucun calcul ?
        <p>Ta mission : apprendre la règle des <b>chemins bloqués</b>, la <b>d-séparation</b>, puis un dernier type d'inférence, le <b>maximum a posteriori</b>.</p>`,
      async scene(S, r) {
        if (!r.anim) { S.dessine(chemin({ chemin: HC, couleur: VERT, obs: ['I'], marques: [['D', true], ['S', true]], verdict: ['I observé : chemin actif', true] })); return; }
        const g = S.dessine('<g></g>');
        g.innerHTML = chemin({ chemin: HC, couleur: ROUGE, marques: [['D', false]], verdict: ['rien d\'observé : bloqué en D', false] });
        await S.pause(1600);
        g.innerHTML = chemin({ chemin: HC, couleur: VERT, obs: ['I'], marques: [['D', true], ['S', true]], verdict: ['I observé : chemin actif', true] });
      } },

    { titre: 'Les chemins', source: 'S4 · d-séparation, cellule 27', anim: true,
      texte: 'L\'information circule dans le graphe le long des chemins.',
      lecon: '<p>Dans un réseau bayésien, les dépendances entre variables sont déterminées par les <b>chemins</b> du graphe. Un chemin relie deux nœuds par une suite d\'arcs, <b>quel que soit leur sens</b>.</p>'
        + H.def('Chemin actif :', 'il laisse l\'information circuler entre deux variables.') + H.def('Chemin bloqué :', 'il ne la laisse pas passer.')
        + '<p>L\'état d\'un chemin dépend des variables <b>observées</b>.</p>',
      q: { p: 'Quel est le seul chemin entre H et C ?', o: [
        ['H → D ← S → C', true, 'On part de H, on suit H → D, on remonte D ← S, puis S → C. Le sens des arcs n\'empêche pas d\'en faire un chemin.'],
        ['H → C', false, 'Il n\'y a pas d\'arc entre H et C. Un chemin suit les arcs existants : H → D, D ← S, S → C.'],
        ['Aucun : H et C ne sont pas reliées', false, 'Un chemin peut emprunter les arcs dans les deux sens : H → D ← S → C relie H et C.']] },
      async scene(S, r) {
        if (!r.repondu) { S.dessine(reseau({ st: { H: 'actif', C: 'actif' } })); return; }
        await cheminAnime(S, HC, VIOLET, r.anim, { st: { H: 'actif', C: 'actif' } });
      } },

    { titre: 'Série et divergente', source: 'S4 · d-séparation, cellule 27',
      texte: 'Ce qui décide, c\'est chaque nœud intermédiaire du chemin. Deux cas d\'abord.',
      lecon: H.table(['Structure', 'Chemin actif', 'Chemin bloqué', 'Relation'], [['X → Y → Z', 'Y non observée', 'Y observée', 'X ⊥⊥ Z | Y'], ['X ← Y → Z', 'Y non observée', 'Y observée', 'X ⊥⊥ Z | Y']])
        + '<p>Observer un nœud <b>en série</b> ou <b>divergent</b> <b>ferme</b> le passage : tout ce qu\'il pouvait transmettre est déjà connu.</p>',
      q: { p: 'S → D → I. On observe D. Le chemin entre S et I est…', o: [
        ['bloqué', true, 'D est en série et observé : le chemin est bloqué, S ⊥⊥ I | D. C\'est ce qu\'avaient trouvé les tests du cours 8.'],
        ['actif', false, 'Un nœud en série laisse passer seulement s\'il n\'est pas observé. Ici D est observé.'],
        ['ça dépend de H', false, 'Sur ce chemin, seul le nœud intermédiaire compte : D, en série, observé, bloque.']] },
      scene(S, r) {
        S.dessine(chemin({ chemin: ['S-D', 'D-I'], couleur: r.repondu ? ROUGE : VIOLET, obs: ['D'], st: { S: 'actif', I: 'actif' },
          marques: r.repondu ? [['D', false]] : [], verdict: r.repondu ? ['série, D observé : bloqué', false] : null }));
      } },

    { titre: 'Convergente', source: 'S4 · d-séparation, cellule 27',
      texte: 'Le troisième cas fonctionne à l\'envers.',
      lecon: H.table(['Structure', 'Chemin actif', 'Chemin bloqué', 'Relation'], [['X → Y ← Z', 'Y observée', 'Y non observée', 'X et Z dépendantes sachant Y']])
        + '<p>Observer un nœud <b>convergent</b> l\'<b>ouvre</b> : connaître l\'effet relie ses causes (niveau 4 : H et S sachant D). Non observé, il bloque.</p>',
      q: { p: 'H → D ← S, rien n\'est observé. Le chemin entre H et S est…', o: [
        ['bloqué', true, 'Nœud convergent non observé : bloqué. H et S sont indépendantes, comme l\'ont trouvé les tests du cours 8.'],
        ['actif', false, 'Pour un nœud convergent, c\'est l\'observation qui ouvre. Ici rien n\'est observé : bloqué.'],
        ['actif, car il y a deux arcs', false, 'Le nombre d\'arcs ne compte pas : un nœud convergent bloque tant qu\'il n\'est pas observé.']] },
      scene(S, r) {
        S.dessine(chemin({ chemin: ['H-D', 'S-D'], couleur: r.repondu ? ROUGE : VIOLET, st: { H: 'actif', S: 'actif' },
          marques: r.repondu ? [['D', false]] : [], verdict: r.repondu ? ['convergent non observé : bloqué', false] : null }));
      } },

    { titre: 'La définition', source: 'S4 · d-séparation, cellule 27',
      texte: 'Le cours rassemble les trois cas dans une seule définition, avec un détail en plus.',
      lecon: H.def('Chemin actif :', 'soit un chemin reliant deux variables, et E l\'ensemble des variables observées. Le chemin est actif si :')
        + '<ul><li>tout nœud intermédiaire <b>non convergent</b> (série ou divergent) <b>n\'appartient pas</b> à E ;</li>'
        + '<li>tout nœud intermédiaire <b>convergent appartient</b> à E <b>ou possède au moins un descendant</b> dans E.</li></ul>'
        + '<p>Si l\'une de ces conditions n\'est pas satisfaite, le chemin est <b>bloqué</b>. Le détail en plus : pour un nœud convergent, un <b>descendant</b> observé suffit.</p>',
      q: { p: 'On observe seulement Hy. Le nœud convergent D, sur le chemin H → D ← S, laisse-t-il passer ?', colonne: true, o: [
        ['Oui : Hy est un descendant de D', true, 'D → I → Hy : Hy est un descendant de D. Observer un descendant suffit à ouvrir le nœud convergent.'],
        ['Non : D n\'est pas observé', false, 'Pour un nœud convergent, un descendant observé suffit. Hy en est un (D → I → Hy).'],
        ['Non : Hy n\'est pas sur le chemin', false, 'Hy n\'a pas besoin d\'être sur le chemin : la règle regarde les descendants du nœud convergent.']] },
      scene(S, r) {
        S.dessine(reseau({ arcs: { 'D-I': TEAL, 'I-Hy': TEAL } }) + chemin({ chemin: ['H-D', 'S-D'], couleur: r.repondu ? VERT : VIOLET, obs: ['Hy'], st: { H: 'actif', S: 'actif' },
          notes: { I: ['descendants de D', TEAL, -44] }, marques: r.repondu ? [['D', true]] : [], verdict: r.repondu ? ['descendant observé : D ouvert', true] : null }));
      } },

    { titre: 'La question du notebook', source: 'S4 · d-séparation, cellules 28 et 29', anim: true,
      texte: 'Question du notebook : dans le DAG du diabète, quel est l\'état du chemin entre H et C si I est observé ?',
      lecon: '<p>Méthode : prendre le chemin, puis vérifier <b>chaque nœud intermédiaire</b> avec la définition. Le chemin H → D ← S → C a deux nœuds intermédiaires : '
        + '<b>D</b> (convergent : les deux flèches arrivent sur lui) et <b>S</b> (divergent : les deux flèches partent de lui).</p>',
      q: { p: 'État du chemin entre H et C, I étant observé ?', o: [
        ['Actif', true, 'D est convergent, non observé, mais son descendant I l\'est : condition satisfaite. S est divergent, non observé : condition satisfaite. Observer I rend H et C dépendantes.'],
        ['Bloqué en D', false, 'D n\'est pas observé, mais son descendant I l\'est : cela suffit à ouvrir un nœud convergent.'],
        ['Bloqué en S', false, 'S est divergent : il bloquerait s\'il était observé. Il ne l\'est pas.']] },
      async scene(S, r) {
        if (!r.repondu) { S.dessine(chemin({ chemin: HC, obs: ['I'], st: { H: 'actif', C: 'actif' } })); return; }
        const g = S.dessine('<g></g>'), etat = n => chemin({ chemin: HC, couleur: n === 2 ? VERT : VIOLET, obs: ['I'], st: { H: 'actif', C: 'actif' },
          marques: [['D', true], ['S', true]].slice(0, n), verdict: n === 2 ? ['I observé : chemin actif', true] : null });
        if (!r.anim) { g.innerHTML = etat(2); return; }
        for (let n = 0; n <= 2; n++) { g.innerHTML = etat(n); await S.pause(700); }
      } },

    { titre: 'La d-séparation', source: 'S4 · d-séparation, cellule 27',
      texte: 'Il reste à passer des chemins aux variables.',
      lecon: H.def('D-séparation :', 'deux variables sont <b>d-séparées</b> lorsque <b>tous</b> les chemins qui les relient sont <b>bloqués</b>.')
        + '<p>L\'information ne circule alors pas entre elles : c\'est la relation d\'indépendance du tableau (X ⊥⊥ Z | Y quand le chemin est bloqué en Y). La d-séparation se lit sur le graphe seul.</p>',
      q: { p: 'Sans aucune observation, H et C sont-elles d-séparées ?', colonne: true, o: [
        ['Oui : leur seul chemin est bloqué en D', true, 'D, convergent, n\'est pas observé et n\'a aucun descendant observé : bloqué. C\'est l\'indépendance de H et C trouvée par les tests du cours 8.'],
        ['Non : S les relie', false, 'S est divergent et non observé : il laisse passer. Mais le chemin est bloqué plus loin, en D, nœud convergent non observé.'],
        ['On ne peut pas savoir sans les tables', false, 'La d-séparation se lit sur le graphe seul, sans aucun calcul.']] },
      scene(S, r) {
        S.dessine(chemin({ chemin: HC, couleur: r.repondu ? ROUGE : VIOLET, st: { H: 'actif', C: 'actif' },
          marques: r.repondu ? [['D', false], ['S', true]] : [], verdict: r.repondu ? ['H et C d-séparées', false] : null }));
      } },

    { titre: 'À toi : deux observations', source: 'S4 · d-séparation, cellule 27',
      texte: 'Un nœud suffit à bloquer un chemin. Encore faut-il trouver lequel.',
      lecon: '<p>Pour chaque nœud intermédiaire du chemin :</p><ul><li><b>série ou divergent</b> : il bloque s\'il est <b>observé</b> ;</li>'
        + '<li><b>convergent</b> : il bloque s\'il n\'est <b>pas observé</b> et qu\'<b>aucun descendant</b> ne l\'est.</li></ul>',
      q: { p: 'On observe S et I. Clique sur le nœud qui bloque le chemin entre H et C.', o: [
        ['S', true, 'S est divergent sur le chemin, et il est observé : il bloque. H et C sont d-séparées sachant S et I.', 'S'],
        ['D', false, 'D est convergent, et son descendant I est observé : D laisse passer. Le blocage est ailleurs.', 'D'],
        ['I', false, 'I n\'est pas sur le chemin H → D ← S → C. Il sert seulement à ouvrir D.', 'I']] },
      scene(S, r) {
        S.dessine(chemin({ k: true, chemin: HC, couleur: r.repondu ? ROUGE : VIOLET, obs: ['S', 'I'], st: { H: 'actif', C: 'actif' },
          marques: r.repondu ? [['S', false], ['D', true]] : [], verdict: r.repondu ? ['bloqué en S', false] : null }));
      } },

    { titre: 'À toi : S et Hy', source: 'S4 · d-séparation, cellule 27',
      texte: 'Exercice : dans le DAG du diabète, Hy et S sont-elles d-séparées si D est observé ?',
      lecon: '<p>Le seul chemin entre S et Hy est <b>S → D → I → Hy</b>. Ses nœuds intermédiaires, D et I, sont tous deux <b>en série</b>.</p>',
      q: { p: 'D est observé. Clique sur le nœud qui bloque le chemin entre S et Hy.', o: [
        ['D', true, 'D est en série (S → D → I) et observé : le chemin est bloqué. Hy et S sont d-séparées sachant D.', 'D'],
        ['I', false, 'I est en série, mais il n\'est pas observé : il laisse passer.', 'I'],
        ['H', false, 'H n\'est pas sur le chemin S → D → I → Hy.', 'H']] },
      scene(S, r) {
        S.dessine(chemin({ k: true, chemin: ['S-D', 'D-I', 'I-Hy'], couleur: r.repondu ? ROUGE : VIOLET, obs: ['D'], st: { S: 'actif', Hy: 'actif' },
          marques: r.repondu ? [['D', false], ['I', true]] : [], verdict: r.repondu ? ['S et Hy d-séparées sachant D', false] : null }));
      } },

    { titre: 'Le maximum a posteriori', source: 'S4 · MAP, cellule 30', anim: true,
      texte: 'Dernière notion du cours : un autre type d\'inférence.',
      lecon: H.def('Maximum a posteriori (MAP) :', 'il cherche l\'<b>état le plus probable de toutes les variables non connues</b>, sachant une ou plusieurs preuves.')
        + '<p>Au niveau 4, on demandait la loi d\'<b>une</b> variable. Ici, on demande la <b>combinaison complète</b> la plus probable. '
        + 'Dans les faits, le MAP est rarement utilisé, car souvent très coûteux à calculer : le nombre de combinaisons explose avec le nombre de variables.</p>'
        + '<p>Exemple du notebook : le patient a un cancer (C = OUI) et un parent diabétique (H = OUI). Inconnues : S, D, I, Hy.</p>',
      q: { p: 'Combien de combinaisons de valeurs pour (S, D, I, Hy) ?', saisie: {
        verifier: APD.nombre(16, 0, 'Quatre variables à deux valeurs : 2 × 2 × 2 × 2.'), aide: 'un nombre entier', essai: '16',
        ex: '2⁴ = 16 combinaisons : le MAP cherche la plus probable des 16.' } },
      async scene(S, r) {
        if (!r.repondu) { S.dessine(tuiles({ vus: 0, masque: true })); return; }
        const g = S.dessine(`<g>${tuiles({ vus: r.anim ? 0 : 16 })}</g>`);
        if (r.anim) { for (const t of [...g.querySelectorAll('.m9-tuile')]) { await S.pause(60); t.setAttribute('opacity', 1); } }
      } },

    { titre: 'Le MAP dans R', source: 'S4 · MAP, cellules 31 et 32',
      texte: 'Le notebook calcule ce MAP avec une fonction qu\'il définit lui-même.',
      lecon: '<p>La fonction <code>map</code> du notebook (d\'après B. Mihaljevic, « Bayesian networks with R », 2018) repère la case de plus grande probabilité du tableau joint '
        + '(<code>max</code>, <code>arrayInd</code>), puis rend l\'état correspondant (<code>$state</code>) et sa probabilité (<code>$prob</code>). '
        + '<code>querygrain(…, type = \'joint\')</code> donne la loi jointe a posteriori des nœuds demandés.</p>'
        + APD.r(['preuve <- setEvidence(jonction, nodes = c("C", "H"), states = c("OUI", "OUI"))', '# loi jointe a posteriori P(S, D, I, Hy | C = oui, H = oui)',
          'joint_posterior <- querygrain(preuve, type = \'joint\', nodes = c("S", "D", "I", "Hy"))', 'map(joint_posterior)'],
          ['$state', '    S     D     I    Hy ', '"OUI" "OUI" "NON" "NON" ', '', '$prob', '[1] 0.5582982'])
        + '<p class="sous">Dans le notebook, <code>nodes =</code> est laissé vide : on le complète avec les quatre variables non observées. Sortie du notebook (gRain absent ici), recalculée en R de base.</p>',
      q: { p: 'Lis la sortie : quel est l\'état le plus probable, et avec quelle probabilité ?', colonne: true, o: [
        ['S = OUI, D = OUI, I = NON, Hy = NON, avec une probabilité de 0,558', true, '$state donne la combinaison, $prob sa probabilité : 0.5582982. Aucune des 15 autres combinaisons n\'est aussi probable.'],
        ['S = OUI, D = OUI, I = OUI, Hy = OUI, avec une probabilité de 0,558', false, '$state donne I = NON et Hy = NON : relis les deux dernières valeurs.'],
        ['S = OUI, D = OUI, I = NON, Hy = NON, avec une probabilité de 0,442', false, '$prob vaut 0.5582982 : c\'est la probabilité de cette combinaison, sachant les preuves. 0,442 n\'apparaît pas dans la sortie.']] },
      scene(S) { S.dessine(tuiles({ map: true })); } },

    { titre: 'À toi : la loi jointe a posteriori', source: 'S4 · MAP, cellule 32',
      texte: 'Le notebook laisse l\'argument <code>nodes =</code> vide : c\'est à toi de le compléter.',
      lecon: '<p>Pour obtenir la loi jointe a posteriori, on appelle <code>querygrain</code> sur l\'arbre où les preuves sont posées (<code>preuve</code>), avec <code>type = \'joint\'</code> '
        + 'et, dans <code>nodes</code>, le vecteur <code>c(…)</code> des nœuds non observés.</p>',
      q: { p: 'Écris l\'appel qui donne la loi jointe a posteriori de S, D, I et Hy à partir de preuve.', saisie: {
        verifier: codeEns(['querygrain(preuve, type = "joint", nodes = c("S", "D", "I", "Hy"))'], 'La forme : querygrain(preuve, type = \'joint\', nodes = c(…)), avec les quatre nœuds non observés.'),
        aide: 'joint_posterior <- querygrain(…)', essai: 'querygrain(preuve, type = "joint", nodes = c("S", "D", "I", "Hy"))',
        ex: 'joint_posterior est un tableau de 16 cases ; map(joint_posterior) y cherche la plus grande (0,558).' } },
      scene(S) { S.dessine(tuiles({ map: true })); } },

    { titre: 'Le piège', source: 'S4 · MAP, cellule 30',
      texte: 'Une tentation : chercher la combinaison variable par variable.',
      lecon: '<p>L\'état le plus probable <b>ne s\'obtient pas</b> en prenant, variable par variable, la valeur la plus probable : les variables sont liées, il faut maximiser sur la <b>combinaison entière</b>.</p>',
      q: { p: 'Pour trouver le MAP, peut-on prendre séparément la valeur la plus probable de S, puis de D, puis de I, puis de Hy ?', colonne: true, o: [
        ['Non : il faut maximiser sur la combinaison entière', true, 'Les variables sont liées (S → D → I → Hy) : c\'est la combinaison qu\'on compare aux 15 autres, comme le fait map sur le tableau joint.'],
        ['Oui, c\'est équivalent et plus rapide', false, 'Les variables sont liées : les maximums pris un par un ne forment pas forcément la combinaison la plus probable.'],
        ['Oui, car les variables sont indépendantes', false, 'Elles ne le sont pas : le chemin S → D → I → Hy les relie. C\'est pour cela qu\'on cherche le maximum sur la combinaison.']] },
      scene(S, r) { S.dessine(tuiles({ map: true }) + (r.repondu ? APD.tampon(644, 225, 'MAXIMUM SUR LA COMBINAISON', VIOLET) : '')); } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais lire sur le graphe qui renseigne sur qui, et ce que cherche un MAP. Le cours 9 est terminé.'
        + H.cle('un chemin est <b>actif</b> si chaque nœud intermédiaire laisse passer : <b>série ou divergent</b> → passe s\'il n\'est <b>pas observé</b> ; '
          + '<b>convergent</b> → passe s\'il est observé <b>ou</b> qu\'un de ses <b>descendants</b> l\'est. Deux variables sont <b>d-séparées</b> si tous leurs chemins sont bloqués '
          + '(H et C : d-séparées sans preuve, reliées si I est observé ; S et Hy : d-séparées sachant D). '
          + '<b>MAP</b> : la combinaison la plus probable de toutes les inconnues sachant les preuves ; C = OUI, H = OUI → S = OUI, D = OUI, I = NON, Hy = NON (0,558), '
          + 'avec <code>querygrain(preuve, type = \'joint\', nodes = c("S", "D", "I", "Hy"))</code> puis <code>map</code>.'),
      scene(S) { S.dessine(chemin({ chemin: HC, couleur: VERT, obs: ['I'], marques: [['D', true], ['S', true]], verdict: ['I observé : chemin actif', true] })); } }
  ]
});
})();
