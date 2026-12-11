/* Monde 12 · Réseau bayésien — niveaux m12-n1 à m12-n5 (version 2 : le jeu se suffit à lui-même, tout passe par R).
   Source (non affichée) : session4.ipynb (dossier « Analyse de probabilite »), « Étape 3 : Apprentissage d'un réseau
   bayésien » : les deux éléments (DAG + tables), gs avec whitelist S → C, règle de la chaîne (les trois cartes), condition de
   Markov locale, couverture de Markov, factorisation, exercice des trois connexions, loi jointe P(c, d, h, hy, i, s),
   bn.fit (mle), bn.fit.barchart(rb$D) et (rb$I), question des types de diabète (prop_DT2 = 0.9) et
   prop.table(table(diabete[, c("I", "D")]), margin = 2), inférence (compile(as.grain(rb)), querygrain, setEvidence,
   exercice P(C | D), remarque « un parent diabétique fait baisser le cancer »), d-séparation (tableau des trois structures,
   définition du chemin actif, question H – C sachant I), MAP (la fonction map, querygrain(…, type = 'joint')).
   Données : Diabete_dataset.rds (10 000 patients, C D H Hy I S, OUI / NON). Ancienne version : ancien/mondes/monde9.js.
   bnlearn n'existe pas dans webR : donnees/bnlearn-leger.R (chargé par matiere.js) donne gs, bn.fit, as.grain…, sans préfixe.
   gRain est le vrai paquet (présent dans webR, absent en local) : r.paquets = ['gRain'] aux niveaux 3 à 5 ; le prélude du
   niveau le charge (library(gRain), protégé par requireNamespace pour que le prélude ne plante pas en local) et le code
   affiché commence par library(gRain), comme dans RStudio.
   Nombres vérifiés avec Rscript 4.6.1 (gs, bn.fit, tables en R de base) : modèle [H][S][C|S][D|H:S][I|D][Hy|I] ; tables
   identiques à la source (C|S 0.8655731 0.1556728 ; D|H,S 0.93869732 0.93480713 0.45804196 0.10059761 ; H 0.0547 ;
   Hy|I 0.5591017 0.1516277 ; I|D 0.1564179 0.0120603 ; S 0.4694) ; comptages C × S 4063 826 631 4480, I × D 786 60 4239 4915.
   Inférences (gRain, à vérifier dans webR) recalculées en R de base par énumération des 64 cases de la loi jointe factorisée :
   P(D = OUI) = 0.5026498, P(C = OUI) = 0.4889, P(D | C) = 0.797347, P(C | D) = 0.7755358, P(C | D, H) = 0.6132083,
   P(D | C, H) = 0.8574903, P(S | D) = 0.8731692, P(S | D, H) = 0.6445068, P(Hy | D) = 0.2153639, P(Hy | I) = 0.5591017
   (avec ou sans D), P(D | S) = 0.9350199 (avec ou sans C), P(S | H) = 0.4694, P(S | I) = 0.8156239, P(S | I, H) = 0.6254386,
   P(C | I) = 0.7346844, P(C | I, H) = 0.5996718, P(C | I, S) = 0.8655731 (avec ou sans H), P(Hy) = 0.1861088,
   P(Hy | S) = 0.2115417, P(Hy | D, S) = 0.2153639 ; loi jointe P(S, D | C = OUI) : 0.7770477 0.0540017 0.0202994 0.1486513 ;
   MAP sachant C = OUI, H = OUI : S = OUI, D = OUI, I = NON, Hy = NON, 0.5582982 (la fonction map de la source, testée en R
   de base sur cette loi jointe rangée S, D, I, Hy). Toutes ces valeurs, données par le coordinateur pour celles de la source,
   coïncident. Contrôle local en plus : un faux paquet gRain (même API, calcul par énumération), installé hors du projet, a
   fait tourner tous les codes et pièges des niveaux 3 à 5 avec ces mêmes sorties.
   Écarts de la source : la cellule de l'exercice P(C | D) est vide (le jeu donne 0.7755358) ; querygrain(preuve,
   type='joint', nodes=) laisse nodes vide : le jeu écrit nodes = c("S", "D", "I", "Hy").
   Progression (PROGRESSION-R.md) : données, tables, couper, ci.test acquis ; conditionnelle et Bayes en rappel aux niveaux
   1-2, acquis ensuite ; gs / whitelist en rappel aux niveaux 1-2 (un menu pour l'appel entier), acquis ensuite (prélude) ;
   connexions convergentes en rappel jusqu'au niveau 4 ; chaîne nouvelle au niveau 1 (rappel au 2) ; bn.fit et
   prop.table(table(…), margin = 2) nouveaux au niveau 2, rappel ensuite ; inférence nouvelle au niveau 3 (menus au mot
   près), rappel aux niveaux 4-5 (un menu pour l'expression entière) ; d-séparation au niveau 4 ; MAP au niveau 5.
   Réalignement (Dayan, 2026-12-08) : tout le code juste est celui de session4 / sessionChapitre3, tel quel (readRDS("./…"),
   gs whitelist, bn.fit, prop.table(table(diabete[, c("I", "D")]), margin = 2), compile(as.grain(rb)), setEvidence et
   querygrain des cellules 19, 21, 23, 32, type = 'joint' avec nodes vide, la fonction map). Sans code de la source, enseigné
   par bascules et QCM : règle de la chaîne (cartes et données), couverture de Markov, comptage des colonnes, probabilités
   totales, démonstrations de la d-séparation (valeurs par énumération), exercice P(C | D) (retiré). */
(() => {
const { D, H } = JEU;
const T = D.txt;
const VIOLET = '#7c3aed', VIOLETF = '#ede4ff', ORANGE = '#c2410c', TEAL = '#0e7490', ROSE = '#be185d', BLEU = '#2554c7',
  VERT = '#157347', ROUGE = '#b42318', ENCRE = '#1b2440', GRIS = '#9aa6bd', GRISF = '#55607a', JAUNE = '#fde68a';
const att = (taille, coul = ENCRE, gras = 800) => `font-size="${taille}" font-weight="${gras}" fill="${coul}"`;
const G = ' text-anchor="start"';
const fait = (r, k) => r.i > k || (r.i === k && r.repondu);
const neuf = (r, k) => (r.i === k && r.repondu ? 'new' : '');
const virg = (v, d = 3) => String(Math.round(v * 10 ** d) / 10 ** d).replace('.', ',');
const num = v => (v == null || !Number.isFinite(v) ? null : v);

/* ---------------- les données et le graphe, déjà connus (monde 11) ---------------- */
const LIRE = 'diabete <- readRDS("./Diabete_dataset.rds")';
const GS = 'dag <- gs(diabete, whitelist = data.frame(from = "S", to = "C"))';
const FIT = 'rb <- bn.fit(dag, diabete, method = "mle")';
const JONC = 'jonction <- compile(as.grain(rb))';
const MODELE = '[H][S][C|S][D|H:S][I|D][Hy|I]';

/* ---------------- le réseau du diabète (même disposition à tous les niveaux) ---------------- */
const RN = 26;
const P = { S: [300, 60], H: [560, 60], C: [140, 175], D: [430, 175], I: [430, 290], Hy: [690, 290] };
const NOEUDS = ['S', 'H', 'C', 'D', 'I', 'Hy'];
const ARCS = [['S', 'C'], ['S', 'D'], ['H', 'D'], ['D', 'I'], ['I', 'Hy']];
const PARENTS = { S: [], H: [], C: ['S'], D: ['H', 'S'], I: ['D'], Hy: ['I'] };
const ENFANTS = { S: ['C', 'D'], H: ['D'], C: [], D: ['I'], I: ['Hy'], Hy: [] };
const DESC = { S: ['C', 'D', 'I', 'Hy'], H: ['D', 'I', 'Hy'], C: [], D: ['I', 'Hy'], I: ['Hy'], Hy: [] };
/* styles de nœud : [trait, fond] */
const ST = { neutre: [ENCRE, '#fff'], actif: [VIOLET, VIOLETF], parent: [ORANGE, '#ffedd5'], enfant: [TEAL, '#cffafe'], desc: [BLEU, '#dbe6ff'],
  copar: [ROSE, '#fce7f3'], ok: [VERT, '#e3f6ec'], bloque: [ROUGE, '#fdebea'], gris: [GRIS, '#f1f4f9'] };
const pastille = (x, y, t, c = ENCRE, taille = 12) => { const w = String(t).replace(/<[^>]+>/g, '').length * taille * 0.6 + 18;
  return `<g><rect x="${x - w / 2}" y="${y - 11}" width="${w}" height="22" rx="11" fill="${c}"/>${T(x, y + 4.5, t, att(taille, '#fff'))}</g>`; };
/* étiquette « observé » : décalage par rapport au nœud (loin des arcs et des jauges) */
const OBS = { S: [44, -30], H: [-44, -30], C: [-66, 0], D: [-74, 0], I: [46, -30], Hy: [0, 46] };
/* o : seuls, nArcs, st {nœud: style}, obs {nœud: 'OUI'}, arcs {'S-C': couleur}, k (nœuds cliquables), estompe, notes, t */
function reseau(o = {}) {
  const seuls = o.seuls || NOEUDS, nArcs = o.nArcs ?? ARCS.length;
  let h = '';
  ARCS.slice(0, nArcs).forEach(([a, b]) => {
    if (!seuls.includes(a) || !seuls.includes(b)) return;
    const c = (o.arcs || {})[`${a}-${b}`];
    h += APD.arc(P[a], P[b], { oriente: true, r: RN, couleur: c || '#7c89a8', ep: c ? 5 : 3 });
  });
  seuls.forEach(n => {
    const [x, y] = P[n], v = (o.obs || {})[n], s = ST[(o.st || {})[n] || 'neutre'];
    h += `<g opacity="${(o.estompe || []).includes(n) ? 0.25 : 1}">`
      + APD.noeud(x, y, n, { r: RN, couleur: v ? ENCRE : s[0], fond: v ? JAUNE : s[1], k: o.k ? n : undefined, taille: 16 })
      + (v ? pastille(x + OBS[n][0], y + OBS[n][1], v, ENCRE) : '') + '</g>';
  });
  Object.entries(o.notes || {}).forEach(([n, [t, c, dx, dy]]) => { if (!seuls.includes(n)) return; const [x, y] = P[n]; h += pastille(x + (dx ?? 0), y + (dy ?? 44), t, c); });
  return `<g${o.t ? ` transform="${o.t}"` : ''}>${h}</g>`;
}
async function construire(S, anim, o = {}) {
  const g = S.dessine('<g></g>');
  if (!anim) { g.innerHTML = reseau(o); return; }
  for (let k = 1; k <= NOEUDS.length; k++) { g.innerHTML = reseau({ ...o, seuls: NOEUDS.slice(0, k), nArcs: 0 }); await S.pause(170); }
  for (let k = 1; k <= ARCS.length; k++) { g.innerHTML = reseau({ ...o, nArcs: k }); await S.pause(260); }
}

/* ---------------- jauges P(nœud = OUI) : valeurs lues dans R (ou vérifiées avec R) ---------------- */
const MPOS = { S: [104, 38], H: [600, 38], C: [52, 214], D: [480, 168], I: [238, 268], Hy: [726, 268] };
function jauge(n, p, o = {}) {
  const [x, y] = o.pos || MPOS[n], w = 160, l = 140;
  const val = p == null ? '?' : virg(p);
  return `<g class="m12-jauge"><rect x="${x}" y="${y}" width="${w}" height="48" rx="9" fill="#fff" stroke="${o.couleur || VIOLET}" stroke-width="2"/>`
    + T(x + 9, y + 18, `P(${n} = OUI)`, att(12.5, o.couleur || VIOLET) + G)
    + `<text class="m12-val" x="${x + w - 9}" y="${y + 18}" text-anchor="end" ${att(14)} ${D.MONO}>${val}</text>`
    + `<rect x="${x + 10}" y="${y + 27}" width="${l}" height="12" rx="6" fill="${VIOLETF}"/>`
    + `<rect class="m12-barre" x="${x + 10}" y="${y + 27}" width="${p == null ? 0 : l * p}" height="12" rx="6" fill="${o.couleur || VIOLET}"/>`
    + (o.avant != null ? `<path d="M${x + 10 + l * o.avant} ${y + 23}v20" stroke="${ENCRE}" stroke-width="2.5" stroke-dasharray="3 2"/>` : '') + '</g>';
}
/* jauges : {nœud: p | [avant, après]} ; si anim, la barre glisse de « avant » à « après » */
async function jauges(S, js, anim, o = {}) {
  const lst = Object.entries(js).map(([n, v]) => { const [de, a] = Array.isArray(v) ? v : [v, v];
    return { de, a, g: S.dessine(jauge(n, anim && de != null ? de : a, { avant: de !== a ? de : null, couleur: (o.couleurs || {})[n] })) }; });
  if (!anim) return;
  await Promise.all(lst.filter(m => m.de != null && m.a != null && m.de !== m.a).map(m => {
    const b = m.g.querySelector('.m12-barre'), t = m.g.querySelector('.m12-val');
    return S.tween(900, k => { const v = m.de + (m.a - m.de) * k; b.setAttribute('width', 140 * v); t.textContent = virg(v); });
  }));
}
/* une impulsion qui suit un chemin de nœuds */
async function impulsion(S, chemin) {
  const [x0, y0] = P[chemin[0]];
  const g = S.dessine(`<circle cx="${x0}" cy="${y0}" r="9" fill="#f59e0b" stroke="#fff" stroke-width="2.5"/>`);
  for (let i = 0; i + 1 < chemin.length; i++) {
    const [ax, ay] = P[chemin[i]], [bx, by] = P[chemin[i + 1]];
    await S.tween(600, k => { g.setAttribute('cx', ax + (bx - ax) * k); g.setAttribute('cy', ay + (by - ay) * k); });
  }
  g.setAttribute('opacity', 0);
}

/* ---------------- tables de probabilités (bn.fit ; recalculées avec prop.table en R de base) ---------------- */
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
/* o : pos, echelle, col (colonne surlignée), ligne, cel [ligne, colonne], vide, kCel (cases cliquables), couleur */
function mini(n, o = {}) {
  const t = TAB[n], lw = t.lab ? 52 : 0, cw = t.cw || 52, w = lw + t.cols.length * cw, hg = t.groupes ? 18 : 0;
  const yc = 36 + hg, H0 = yc + t.lignes.length * 18, [px, py] = o.pos || TPOS[n], e = o.echelle || 1;
  let h = `<rect x="0" y="0" width="${w}" height="${H0}" rx="6" fill="#fff" stroke="${o.couleur || '#c3cde0'}" stroke-width="${o.couleur ? 2.5 : 1.5}"/>`
    + T(w / 2, 13, t.titre, att(12.5, VIOLET));
  [].concat(o.col ?? []).forEach(c => { h += `<rect x="${lw + c * cw + 1}" y="${18 + hg}" width="${cw - 2}" height="${H0 - 19 - hg}" fill="#ffd84d" opacity=".5"/>`; });
  if (o.ligne != null) h += `<rect x="1" y="${yc + o.ligne * 18}" width="${w - 2}" height="18" fill="#fca5a5" opacity=".55"/>`;
  if (o.cel) h += `<rect x="${lw + o.cel[1] * cw + 1}" y="${yc + o.cel[0] * 18}" width="${cw - 2}" height="18" fill="#f59e0b" opacity=".65"/>`;
  (t.groupes || []).forEach((g, j) => { h += T(lw + cw * (2 * j + 1), 31, g, att(11.5, '#33415f')); });
  t.cols.forEach((c, j) => { h += T(lw + cw * j + cw / 2, 18 + hg + 13, c, att(11.5, GRISF, 700)); });
  h += `<path d="M4 ${yc}H${w - 4}" stroke="#d6deee" stroke-width="1"/>`;
  t.lignes.forEach((l, i) => {
    const y = yc + i * 18 + 13;
    if (lw) h += T(lw / 2, y, l[0], att(11.5, '#33415f', 700));
    l.slice(1).forEach((v, j) => { h += T(lw + cw * j + cw / 2, y, o.vide ? '?' : v, `${att(12.5, o.vide ? GRIS : ENCRE, o.vide ? 800 : 600)} ${D.MONO}`); });
  });
  if (o.kCel) t.lignes.forEach((_, i) => t.cols.forEach((_, j) => {
    h += `<g data-k="c-${i}-${j}"><rect class="cadre" x="${lw + j * cw + 1}" y="${yc + i * 18}" width="${cw - 2}" height="18" rx="3" fill="#fff" fill-opacity="0" stroke="none"/></g>`;
  }));
  return `<g transform="translate(${px} ${py})${e !== 1 ? ` scale(${e})` : ''}">${h}</g>`;
}
async function poserTables(S, anim, o = {}) {
  const g = S.dessine('<g></g>');
  for (const n of NOEUDS) { const t = S.ajoute(g, mini(n, { ...(o.tous || {}), ...((o.par || {})[n] || {}) })); if (anim) await S.apparait(t, 220); }
}

/* ---------------- panneau « Ton script » ---------------- */
/* script : [[étape, ligne], …] (étape -1 : déjà connu) ; carnet(r) : html du carnet sous le script */
function panneauScript(script, carnet) {
  return r => {
    const lignes = script.filter(([k]) => k < 0 || fait(r, k)).map(([, l]) => l);
    const neuves = script.filter(([k]) => r.i === k && r.repondu).length;
    return H.code(lignes, neuves ? lignes.length - 1 : -1) + (carnet ? carnet(r) : '');
  };
}

/* =====================================================================
   Niveau 1 · Graphe et loi jointe. Source : session4, étape 3 (markdown 0, 4 à 8 ; code 1 à 3) et sessionChapitre3
   (nbr, sous-tableaux). Vérifié avec Rscript : modèle de gs ; gs avec blacklist S → C ou whitelist C → S :
   [C][H][S|C][D|H:S][I|D][Hy|I] ; hc avec whitelist : [D][H|D][I|D][Hy|I][S|D:H][C|S] ; nbr(dag, "S") : C D ;
   1/52 × 1/51 = 0.0003770739 ; 1/52 × 1/51 × 1/50 = 7.541478e-06 (pièges : 4/52… 3.016591e-05, 1/52 × 1/52 × 1/50
   7.39645e-06…) ; 2^5 = 32 ; P(S = OUI) = 0.4694, P(C = OUI | S = OUI) = 0.8655731, produit 0.4063 = 4063 / 10000 ;
   P(D = OUI) = 0.5025, P(I = OUI | D = OUI) = 0.1564179, produit 0.0786 = 786 / 10000 (pièges : somme 0.6589179,
   quotient 3.2125477, P(I = OUI) = 0.0846, P(D) × P(I) = 0.0425115, 1 dans le sous-tableau).
   ===================================================================== */
const N1 = { pS: 0.4694, pCS: 0.8655731, pD: 0.5025, pID: 0.1564179, pDI: 0.0786 };
const SCRIPT1 = [
  [-1, '# Les données (déjà connu)'], [-1, LIRE],
  [1, '# 1. Le graphe (monde 11)'], [1, GS], [1, 'dag'],
];
function carnet1(r) {
  let a = H.champ('Réseau bayésien', 'un DAG + une table par variable');
  if (fait(r, 1)) a += H.champ('Modèle de dag', MODELE, neuf(r, 1));
  if (fait(r, 2)) a += H.champ('Descendants de H', 'D, I, Hy', neuf(r, 2));
  if (fait(r, 3)) a += H.champ('Couverture de Markov de D', 'H, S, I', neuf(r, 3));
  let b = '';
  if (fait(r, 4)) b += H.champ('Règle de la chaîne', 'P(A) P(B | A) P(C | A, B)', neuf(r, 4));
  if (fait(r, 5)) b += H.champ('Markov locale', 'P(d | s, h, c) = P(d | h, s)', neuf(r, 5));
  if (fait(r, 6)) b += H.champ('Convergente', 'P(x) P(z) P(y | x, z)', neuf(r, 6));
  if (fait(r, 7)) b += H.champ('Loi jointe', 'P(s) P(h) P(c|s) P(d|h,s) P(i|d) P(hy|i)', neuf(r, 7));
  if (fait(r, 8)) b += H.champ('p_DI', '0,0786 = 786 / 10 000', neuf(r, 8));
  return H.env('data', 'Le carnet', 'réseau du diabète', a) + (b ? H.env('paquet', 'La loi jointe', 'règle de la chaîne', b) : '');
}

/* famille d'un nœud : parents, enfants, descendants (o.couverture : ajoute les autres parents des enfants) */
function famille(n, o = {}) {
  if (!n) return { st: {} };
  const st = { [n]: 'actif' };
  DESC[n].forEach(d => { st[d] = 'desc'; });
  ENFANTS[n].forEach(e => { st[e] = 'enfant'; });
  PARENTS[n].forEach(p => { st[p] = 'parent'; });
  if (o.couverture) {
    NOEUDS.forEach(m => { if (!st[m]) st[m] = 'gris'; });
    DESC[n].forEach(d => { if (!ENFANTS[n].includes(d)) st[d] = 'gris'; });
    ENFANTS[n].forEach(e => PARENTS[e].forEach(p => { if (p !== n) st[p] = 'copar'; }));
  }
  const arcs = {};
  ARCS.forEach(([a, b]) => { if (a === n || b === n) arcs[`${a}-${b}`] = b === n ? ORANGE : TEAL; });
  return { st, arcs };
}
function legende(items, y = 378) {
  let x = 30, h = '';
  items.forEach(([t, c]) => { h += `<circle cx="${x + 8}" cy="${y - 5}" r="8" fill="${ST[c][1]}" stroke="${ST[c][0]}" stroke-width="2.5"/>` + T(x + 22, y, t, att(14, ST[c][0]) + G); x += 30 + t.length * 8.2; });
  return `<g>${h}</g>`;
}
function sceneFamille(S, n) {
  const f = famille(n);
  S.dessine(reseau({ st: f.st, arcs: f.arcs, k: true }));
  if (n) S.dessine(legende([[`nœud ${n}`, 'actif'], ['parents', 'parent'], ['enfants', 'enfant'], ['autres descendants', 'desc']]));
}
function sceneCouverture(S, n, montre) {
  if (!montre) { S.dessine(reseau({ st: { [n]: 'actif' } })); return; }
  const f = famille(n, { couverture: true });
  S.dessine(reseau({ st: f.st, arcs: f.arcs }));
  S.dessine(legende([[`nœud ${n}`, 'actif'], ['parents', 'parent'], ['enfants', 'enfant'], ['autres parents des enfants', 'copar']]));
}

/* les cartes : nb tirages montrés (2 ou 3), c3 : le 3e facteur est-il révélé */
function cartes(S, nb, c3) {
  const C3 = [['D', true, '♥', 'A : dame de cœur', 'P(A) = 1/52', '52 cartes'], ['R', false, '♣', 'B : roi de trèfle', 'P(B | A) = 1/51', '51 cartes'],
    ['A', false, '♠', 'C : as de pique', c3 ? 'P(C | A, B) = 1/50' : 'P(C | A, B) = ?', '50 cartes']];
  let h = '';
  C3.slice(0, nb).forEach(([v, rouge, symbole, nom, p, reste], i) => {
    const x = 170 + i * 280;
    h += `<g transform="translate(${x} 115) scale(1.5)">${APD.carte(v, { rouge, symbole })}</g>`
      + T(x, 200, `tirage ${i + 1} · il reste ${reste}`, att(14, GRISF, 700)) + T(x, 226, nom, att(17))
      + T(x, 262, p, att(19, i === 2 && !c3 ? GRIS : VIOLET));
    if (i < nb - 1) h += D.fleche(x + 60, 115, x + 220, 115, { couleur: GRIS, label: 'sans remise' });
  });
  S.dessine(`<g>${h}</g>`);
}
/* l'escalier de la règle de la chaîne : n événements */
function escalier(S, n) {
  const ev = ['A₁', 'A₂', 'A₃'];
  let h = T(450, 40, n === 2 ? 'P(A₁, A₂) =' : 'P(A₁, A₂, A₃) =', att(20, VIOLET));
  for (let i = 0; i < n; i++) {
    const y = 80 + i * 78;
    h += `<rect x="150" y="${y}" width="80" height="46" rx="10" fill="${VIOLETF}" stroke="${VIOLET}" stroke-width="2"/>` + T(190, y + 30, ev[i], att(19, VIOLET));
    if (i) h += T(255, y + 32, '|', att(26, GRISF, 700));
    for (let j = 0; j < i; j++) h += `<rect x="${280 + j * 92}" y="${y}" width="80" height="46" rx="10" fill="#fff" stroke="${GRISF}" stroke-width="2"/>` + T(320 + j * 92, y + 30, ev[j], att(18, '#33415f', 700));
    h += T(560, y + 30, i ? `× P(${ev[i]} | ${ev.slice(0, i).join(', ')})` : `P(${ev[0]})`, att(18) + G);
  }
  h += T(450, 360, 'chaque événement est conditionné par tous ceux qui le précèdent', att(15, GRISF, 700));
  S.dessine(`<g>${h}</g>`);
}
/* le dernier facteur : 32 colonnes (règle de la chaîne seule) ou 2 colonnes (avec le graphe) */
function colonnes(S, avecGraphe) {
  const n = avecGraphe ? 2 : 32, w = avecGraphe ? 120 : 22, x0 = 450 - (n * w) / 2;
  let h = T(450, 50, avecGraphe ? 'P(hy | i) : une colonne par valeur de I' : 'P(hy | s, h, c, d, i) : une colonne par combinaison', att(18, avecGraphe ? VERT : ROUGE));
  for (let j = 0; j < n; j++) h += `<rect x="${x0 + j * w + 2}" y="90" width="${w - 4}" height="150" rx="4" fill="${avecGraphe ? '#e3f6ec' : '#fdebea'}" stroke="${avecGraphe ? VERT : ROUGE}" stroke-width="1.5"/>`;
  h += T(450, 290, avecGraphe ? '2 colonnes' : '2⁵ = 32 colonnes', att(26, avecGraphe ? VERT : ROUGE));
  if (avecGraphe) h += T(450, 335, 'Sachant son parent I, Hy ne dépend plus de S, H, C, D', att(16, GRISF, 700));
  S.dessine(`<g>${h}</g>`);
}
/* trois variables, trois connexions */
const CONN = {
  serie: { titre: 'Série', arcs: [[0, 1], [1, 2]], f: 'P(x) × P(y | x) × P(z | y)' },
  divergente: { titre: 'Divergente', arcs: [[1, 0], [1, 2]], f: 'P(y) × P(x | y) × P(z | y)' },
  convergente: { titre: 'Convergente', arcs: [[0, 1], [2, 1]], f: 'P(x) × P(z) × P(y | x, z)' }
};
function connexion(S, cle, montreF = true) {
  const c = CONN[cle], pos = [[220, 150], [450, 150], [680, 150]], noms = ['X', 'Y', 'Z'];
  let h = T(450, 60, `Connexion ${c.titre.toLowerCase()}`, att(20, VIOLET));
  c.arcs.forEach(([a, b]) => { h += APD.arc(pos[a], pos[b], { oriente: true, r: 32, couleur: ENCRE, ep: 3.5 }); });
  pos.forEach((p, i) => { h += APD.noeud(p[0], p[1], noms[i], { r: 32, taille: 18 }); });
  h += `<rect x="150" y="250" width="600" height="60" rx="14" fill="#f7f3ff" stroke="${VIOLET}" stroke-width="2"/>`
    + T(450, 288, montreF ? `P(x, y, z) = ${c.f}` : 'P(x, y, z) = ?', att(20, montreF ? VIOLET : GRIS));
  S.dessine(`<g>${h}</g>`);
}
/* les facteurs de la loi jointe, posés près de chaque nœud */
const FACT = { S: 'P(s)', H: 'P(h)', C: 'P(c | s)', D: 'P(d | h, s)', I: 'P(i | d)', Hy: 'P(hy | i)' };
const FPOS = { S: [184, 60], H: [676, 60], C: [140, 232], D: [556, 192], I: [318, 290], Hy: [806, 290] };
function facteurs(S, o = {}) {
  const ns = o.seuls || NOEUDS;
  S.dessine(reseau({ st: Object.fromEntries(ns.map(n => [n, 'actif'])), t: o.t }));
  let h = ns.map(n => pastille(FPOS[n][0], FPOS[n][1], FACT[n], VIOLET, 13)).join('');
  if (o.modele) h += `<rect x="190" y="340" width="520" height="40" rx="10" fill="#1e293b"/>` + T(450, 366, MODELE, `${att(17, '#e2e8f0', 700)} ${D.MONO}`)
    + (o.surligne ? `<rect x="${450 + (11 - 15) * 10.2}" y="346" width="${7 * 10.2}" height="28" rx="5" fill="#facc15" opacity=".4"/>` : '');
  S.dessine(`<g>${h}</g>`);
}
/* les patients en une barre de 10 000 : la part p1, puis la part p2 de celle-ci */
function barres(S, o) {
  const x0 = 70, W = 760, p1 = o.p1, p2 = o.p2;
  let h = T(450, 40, '10 000 patients', att(18));
  h += `<rect x="${x0}" y="60" width="${W}" height="54" rx="8" fill="#eef1f7" stroke="#c3cde0" stroke-width="2"/>`;
  if (p1 != null) {
    h += `<rect x="${x0}" y="60" width="${W * p1}" height="54" rx="8" fill="#c4b5fd"/>` + T(x0 + W * p1 / 2, 93, `${o.n1} : ${virg(p1, 4)}`, att(16))
      + T(x0 + W * p1 + (W * (1 - p1)) / 2, 93, `${o.n1.replace('OUI', 'NON')}`, att(15, GRISF, 700));
    h += `<path d="M${x0} 124l0 14h${W * p1}v-14" fill="none" stroke="${VIOLET}" stroke-width="2"/>`;
    h += `<rect x="${x0}" y="160" width="${W * p1}" height="54" rx="8" fill="#eef1f7" stroke="#c3cde0" stroke-width="2"/>`;
    h += T(x0 + W * p1 + 14, 192, `les patients ${o.n1}`, att(15, GRISF, 700) + G);
  }
  if (p1 != null && p2 != null) {
    const w2 = W * p1 * p2, lab = `${o.n2} : ${virg(p2, 4)}`;
    h += `<rect x="${x0}" y="160" width="${w2}" height="54" rx="8" fill="${VIOLET}"/>`
      + (w2 > 170 ? T(x0 + w2 / 2, 193, lab, att(15, '#fff')) : T(x0 + w2 + 10, 193, lab, att(15, VIOLET) + G));
    h += `<rect x="150" y="262" width="600" height="58" rx="14" fill="#f7f3ff" stroke="${VIOLET}" stroke-width="2"/>`
      + T(450, 298, `${o.jointe} = ${virg(p1, 4)} × ${virg(p2, 4)} = ${virg(p1 * p2, 4)}`, att(19, VIOLET));
  }
  S.dessine(`<g>${h}</g>`);
}

JEU.niveau('m12-n1', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: LIRE + '\n' + GS },
  description: 'Le réseau du diabète (six nœuds, cinq arcs), ses parents et descendants, puis la loi jointe écrite facteur par facteur',
  astuce: 'Choisis le code dans les menus : il tourne pour de vrai dans R (▶ Exécuter, gratuit). Seul « Vérifier » compte. À droite, ton script et ton carnet.',
  panneau: panneauScript(SCRIPT1, carnet1),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Retour aux <b>10 000 patients</b> du monde 11, rangés dans le tableau <code>diabete</code>. Six variables, qui valent OUI ou NON :`
        + H.table(['Variable', 'Sens'], [['D', 'être diabétique'], ['C', 'avoir un cancer'], ['H', 'au moins un parent diabétique'], ['I', 'liée au type de diabète'], ['S, Hy', 'deux autres caractéristiques du patient']])
        + `<p>Au monde 11, tu as appris avec R le graphe de leurs dépendances. Un graphe et des tables de probabilités forment un <b>réseau bayésien</b>.</p>
        <p>Ta mission : écrire la <b>loi jointe</b> des six variables, P(c, d, h, hy, i, s), en profitant du graphe, puis vérifier la règle de calcul sur les données avec R.</p>`,
      scene: (S, r) => construire(S, r.anim) },

    { titre: 'Les deux éléments',
      cours: [
        { texte: H.def('Réseau bayésien (en anglais <i>Bayesian network</i>).', 'Il a deux éléments : un <b>DAG</b> (graphe orienté sans cycle), où chaque nœud est une variable aléatoire et chaque arc une dépendance ; et une <b>table de probabilités</b> par variable.'),
          faire: 'Regarde les deux éléments.', action: { bascule: ['Le DAG', 'Les tables'] },
          apres: ['<p>Le DAG du diabète : 6 nœuds, 5 arcs. Il vient des données (monde 11).</p>',
            '<p>Une table par nœud. Elles sont encore vides : tu les rempliras avec R au niveau suivant.</p>'],
          scene: async (S, c) => { S.dessine(reseau()); if (c.choix === 1) await poserTables(S, c.anim, { tous: { vide: true } }); } }
      ],
      q: { p: 'Recrée le DAG du diabète dans R : algorithme Grow-Shrink, avec l\'arc S → C imposé.', r: {
        depart: 'dag <- ___\ndag',
        choix: [['gs(diabete, whitelist = data.frame(from = "S", to = "C"))',
          ['gs(diabete, blacklist = data.frame(from = "S", to = "C"))', 'blacklist INTERDIT l\'arc S → C : R oriente alors C → S (modèle [C][H][S|C]…). Pour imposer un arc : whitelist.'],
          ['gs(diabete, whitelist = data.frame(from = "C", to = "S"))', 'from est le départ de la flèche : ici C → S, l\'inverse de ce qu\'on veut (R affiche [S|C]).'],
          ['hc(diabete, whitelist = data.frame(from = "S", to = "C"))', 'hc est l\'algorithme Hill-Climbing, pas Grow-Shrink : son graphe est différent (6 arcs, [S|D:H]).']]],
        indices: ['Imposer un arc : la liste blanche (whitelist), avec from = le départ de la flèche.'],
        ex: `R affiche le modèle <code>${MODELE}</code> : un crochet par nœud et, après la barre <code>|</code>, ses parents. Tu vas t'en servir pour écrire la loi jointe.` } },
      scene: (S, r) => { S.dessine(reseau()); if (r.repondu) S.dessine(`<g><rect x="190" y="340" width="520" height="40" rx="10" fill="#1e293b"/>${T(450, 366, MODELE, `${att(17, '#e2e8f0', 700)} ${D.MONO}`)}</g>`); } },

    { titre: 'Parents, enfants, descendants',
      cours: [
        { texte: `<p>Dans un DAG, chaque arc va d'un <b>parent</b> vers un <b>enfant</b>. Les <b>descendants</b> d'un nœud : ses enfants, les enfants de ses enfants, et ainsi de suite en suivant les flèches.</p>
            <p>Dans la sortie de R, <code>[D|H:S]</code> se lit : D a pour parents H et S.</p>`,
          faire: 'Clique sur D, puis sur S.', action: { clic: ['D', 'S'] },
          apres: '<p>D : parents H et S, enfant I, descendants I et Hy. S : aucun parent, enfants C et D, descendants C, D, I et Hy.</p>',
          scene: (S, c) => sceneFamille(S, c.dernier) }
      ],
      q: { p: 'Quels sont les descendants de H ?', colonne: true, o: [
        ['D, I et Hy', true, 'H → D → I → Hy : on suit les flèches depuis H.'],
        ['D seulement', false, 'D est le seul enfant de H, mais les descendants continuent : I, puis Hy.'],
        ['D et S', false, 'Aucune flèche ne mène de H à S : S est un autre parent de D, pas un descendant de H.'],
        ['Aucun : H n\'a pas de parent', false, 'Ne pas avoir de parent n\'empêche pas d\'avoir des descendants : H → D → I → Hy.']] },
      scene: (S, r) => sceneFamille(S, r.repondu ? 'H' : null) },

    { titre: 'La couverture de Markov',
      cours: [
        { texte: H.def('Couverture de Markov (en anglais <i>Markov blanket</i>) d\'un nœud :', 'ses parents, ses enfants, et les autres parents de ses enfants.')
            + '<p>Exemple : S. Compare ses voisins (parents et enfants) et sa couverture.</p>',
          faire: 'Compare les deux.', action: { bascule: ['Les voisins de S', 'La couverture de S'] },
          apres: ['<p>Voisins de S : pas de parent, deux enfants, C et D.</p>', '<p>Il faut y ajouter H, l\'autre parent de l\'enfant D. La couverture de Markov de S est donc C, D et H.</p>'],
          scene: (S, c) => sceneCouverture(S, 'S', c.choix === 1) }
      ],
      q: { p: 'Quelle est la couverture de Markov de D ?', colonne: true, o: [
        ['H, S et I', true, 'Parents H et S, enfant I. I n\'a pas d\'autre parent que D : rien à ajouter.'],
        ['H et S', false, 'Ce sont les parents seulement : il faut aussi l\'enfant I.'],
        ['H, S, I et Hy', false, 'Hy est un descendant de D, pas un enfant : il n\'est pas dans la couverture.'],
        ['H, S, I et C', false, 'C est un enfant de S, pas de D : ni parent, ni enfant de D, ni parent d\'un de ses enfants.']] },
      scene: (S, r) => sceneCouverture(S, 'D', r.repondu) },

    { titre: 'La règle de la chaîne',
      cours: [
        { texte: '<p>Rappel (monde 3) : pour deux événements A et B,</p>' + APD.f('P(A, B) = P(A) × P(B | A)')
            + '<p>Exemple : un paquet de 52 cartes, des tirages sans remise. A : tirer la dame de cœur au 1er tirage ; B : tirer le roi de trèfle au 2e.</p>',
          faire: 'Regarde les deux tirages.', action: { bascule: ['1er tirage : A', '2e tirage : B sachant A'] },
          apres: ['<p>P(A) = 1/52 : une carte parmi 52.</p>', '<p>Sachant A, la dame de cœur est sortie : il reste 51 cartes, donc P(B | A) = 1/51, et P(A, B) = 1/52 × 1/51.</p>'],
          scene: (S) => cartes(S, 2) },
        { texte: H.def('Règle de la chaîne (en anglais <i>chain rule</i>).', 'Une loi jointe se décompose en un produit de probabilités conditionnelles : chaque événement est conditionné par tous ceux qui le précèdent.')
            + APD.f('P(A<sub>1</sub>, …, A<sub>n</sub>) = P(A<sub>1</sub>) × P(A<sub>2</sub> | A<sub>1</sub>) × … × P(A<sub>n</sub> | A<sub>1</sub>, …, A<sub>n−1</sub>)'),
          faire: 'Compare deux et trois événements.', action: { bascule: ['2 événements', '3 événements'] },
          apres: ['<p>Deux facteurs : P(A₁) × P(A₂ | A₁).</p>', '<p>Trois facteurs : P(A₁) × P(A₂ | A₁) × P(A₃ | A₁, A₂). Le dernier est conditionné par les deux premiers.</p>'],
          scene: (S, c) => escalier(S, c.choix === 1 ? 3 : 2) }
      ],
      q: { p: 'Un 3e tirage, C : tirer l\'as de pique. Que vaut P(A, B, C) avec la règle de la chaîne ?', colonne: true, o: [
        ['1/52 × 1/51 × 1/50', true, 'P(A) × P(B | A) × P(C | A, B) : il reste 52, puis 51, puis 50 cartes. Chaque tirage est conditionné par tous les précédents.'],
        ['1/52 × 1/52 × 1/52', false, 'Ce serait un tirage avec remise. Sans remise, il reste 51 cartes au 2e tirage et 50 au 3e.'],
        ['4/52 × 1/51 × 1/50', false, '4/52 est la probabilité de tirer une dame, n\'importe laquelle. Ici c\'est LA dame de cœur : 1/52.'],
        ['1/52 + 1/51 + 1/50', false, 'La règle de la chaîne multiplie les probabilités, elle ne les additionne pas.']] },
      scene: (S, r) => cartes(S, 3, r.repondu) },

    { titre: 'La condition de Markov locale',
      cours: [
        { texte: '<p>La règle de la chaîne sur les six variables du diabète, dans l\'ordre s, h, c, d, i, hy :</p>'
            + APD.f('P(s) × P(h | s) × P(c | s, h) × P(d | s, h, c)') + APD.f('× P(i | s, h, c, d) × P(hy | s, h, c, d, i)')
            + '<p>Le dernier facteur dépend de 5 variables à deux valeurs : sa table aurait une colonne par combinaison.</p>',
          faire: 'Compte les colonnes.', action: { bascule: ['5 variables', 'Leurs combinaisons'] },
          apres: ['<p>S, H, C, D et I : cinq variables, chacune OUI ou NON.</p>', '<p>2 × 2 × 2 × 2 × 2 = 32 colonnes pour un seul facteur. Plus il y a de variables, plus l\'expression est longue et lourde à calculer.</p>'],
          scene: (S) => colonnes(S, false) },
        { texte: H.def('Condition de Markov locale.', 'Toute variable est indépendante de ses non-descendants, conditionnellement à ses parents dans le DAG.')
            + '<p>Hy a un parent, I. Ses non-descendants : S, H, C, D. Sachant I, ils n\'apportent plus rien sur Hy :</p>' + APD.f('P(hy | s, h, c, d, i) = P(hy | i)'),
          faire: 'Compare les deux tables.', action: { bascule: ['Règle de la chaîne seule', 'Avec le graphe'] },
          apres: ['<p>P(hy | s, h, c, d, i) : 32 colonnes.</p>', '<p>P(hy | i) : 2 colonnes, une par valeur de I. Le graphe simplifie chaque facteur.</p>'],
          scene: (S, c) => colonnes(S, c.choix === 1) }
      ],
      q: { p: 'Dans le même ordre, le facteur de D est P(d | s, h, c). Que devient-il avec la condition de Markov locale ?', colonne: true, o: [
        ['P(d | h, s)', true, 'Les parents de D sont H et S. C n\'est pas un descendant de D : sachant H et S, il disparaît.'],
        ['P(d | s, h, c)', false, 'C n\'est ni parent ni descendant de D : sachant les parents H et S, il n\'apporte plus rien. Il disparaît.'],
        ['P(d | i)', false, 'I est un enfant de D, pas un parent. Un facteur est conditionné par les parents du nœud.'],
        ['P(d)', false, 'D a deux parents, H et S : il en dépend. Seul un nœud sans parent a un facteur sans condition, comme P(s).']] },
      scene: (S, r) => { S.dessine(reseau({ st: r.repondu ? { D: 'actif', H: 'parent', S: 'parent', C: 'gris' } : { D: 'actif' }, arcs: r.repondu ? { 'H-D': ORANGE, 'S-D': ORANGE } : {} })); if (r.repondu) S.dessine(pastille(FPOS.D[0], FPOS.D[1], 'P(d | h, s)', VIOLET, 14)); } },

    { titre: 'La factorisation',
      cours: [
        { texte: H.def('Factorisation.', 'Dans un réseau bayésien, la loi jointe est le produit, sur tous les nœuds, de la probabilité de chaque nœud sachant ses parents (Pa) :')
            + APD.f('P(A<sub>1</sub>, …, A<sub>n</sub>) = ∏<sub>i</sub> P(A<sub>i</sub> | Pa<sub>i</sub>)')
            + '<p>Un facteur par nœud, et chaque facteur est la table de ce nœud. Avec trois variables, il y a trois façons de les relier (monde 11).</p>',
          faire: 'Regarde deux connexions.', action: { bascule: ['Série X → Y → Z', 'Divergente X ← Y → Z'] },
          apres: ['<p>Série : X n\'a pas de parent, Y a pour parent X, Z a pour parent Y.</p>' + APD.f('P(x, y, z) = P(x) × P(y | x) × P(z | y)'),
            '<p>Divergente : Y est le parent de X et de Z.</p>' + APD.f('P(x, y, z) = P(y) × P(x | y) × P(z | y)')],
          scene: (S, c) => connexion(S, c.choix === 1 ? 'divergente' : 'serie') }
      ],
      q: { p: 'Connexion convergente X → Y ← Z. Quelle est sa loi jointe ?', colonne: true, o: [
        ['P(x) × P(z) × P(y | x, z)', true, 'X et Z n\'ont pas de parent ; Y a deux parents, X et Z.'],
        ['P(x) × P(y | x) × P(z | y)', false, 'C\'est la série X → Y → Z. Ici Z n\'a pas de parent : son facteur est P(z).'],
        ['P(y) × P(x | y) × P(z | y)', false, 'C\'est la divergente : les flèches partiraient de Y. Ici elles arrivent sur Y, d\'où P(y | x, z).'],
        ['P(x) × P(y) × P(z)', false, 'Ce produit suppose les trois variables indépendantes. Or Y dépend de X et de Z.']] },
      scene: (S, r) => connexion(S, 'convergente', r.repondu) },

    { titre: 'La loi jointe du diabète',
      cours: [
        { texte: '<p>Dans la sortie de <code>dag</code>, chaque crochet est un nœud avec ses parents, donc un facteur de la loi jointe : <code>[D|H:S]</code> donne P(d | h, s) ; <code>[H]</code>, sans barre, donne P(h).</p>',
          faire: 'Exécute.', action: { r: 'dag', lignes: 1 },
          apres: '<p>Le crochet [D|H:S] (surligné) : D a pour parents H et S, d\'où le facteur P(d | h, s).</p>',
          scene: (S, c) => facteurs(S, { seuls: c.fait ? ['D'] : [], modele: true, surligne: c.fait }) }
      ],
      q: { p: 'Quelle est la loi jointe P(c, d, h, hy, i, s) du réseau du diabète ?', colonne: true, o: [
        ['P(s) P(h) P(c | s) P(d | h, s) P(i | d) P(hy | i)', true, `Un facteur par crochet de ${MODELE} : chaque nœud sachant ses parents.`],
        ['P(s) P(h | s) P(c | s, h) P(d | s, h, c) P(i | s, h, c, d) P(hy | s, h, c, d, i)', false, 'C\'est la règle de la chaîne sans le graphe : juste, mais pas simplifiée. Le graphe réduit chaque facteur aux parents du nœud.'],
        ['P(s) P(h) P(c) P(d) P(i) P(hy)', false, 'Ce produit suppose les six variables indépendantes. Or C dépend de S, D de H et S…'],
        ['P(c) P(d) P(s | c, d) P(h | d) P(i | d) P(hy | i)', false, 'Les flèches sont retournées : S est un parent de C et de D, pas leur enfant. D\'où P(c | s) et P(d | h, s).']] },
      scene: (S, r) => facteurs(S, { seuls: r.repondu ? NOEUDS : ['D'], modele: true }) },

    { titre: 'La règle de la chaîne sur les données',
      cours: [
        { texte: '<p>Vérifions la règle de la chaîne sur les 10 000 patients, avec l\'arc S → C :</p>' + APD.f('P(S = OUI, C = OUI) = P(S = OUI) × P(C = OUI | S = OUI)')
            + '<p>Rappel : une probabilité conditionnelle se calcule parmi les patients concernés.</p>',
          faire: 'Regarde les deux facteurs.', action: { bascule: ['P(S = OUI)', 'P(C = OUI | S = OUI)'] },
          apres: ['<p>4 694 patients sur 10 000 ont S = OUI : 0,4694.</p>',
            '<p>Parmi eux, 4 063 ont C = OUI : 4 063 / 4 694 = 0,8656. Le produit 0,4694 × 0,8656 = 0,4063 est exactement la proportion des patients S = OUI et C = OUI (4 063 sur 10 000).</p>'],
          scene: (S, c) => barres(S, { p1: N1.pS, p2: c.choix === 1 ? N1.pCS : null, n1: 'S = OUI', n2: 'C = OUI', jointe: 'P(S = OUI, C = OUI)' }) }
      ],
      q: { p: 'Même chose pour l\'arc D → I : P(D = OUI) = 0,5025 et P(I = OUI | D = OUI) = 0,1564. Que vaut P(D = OUI, I = OUI) ?', colonne: true, o: [
        ['0,5025 × 0,1564 = 0,0786', true, 'Règle de la chaîne : 786 patients sur 10 000 ont D = OUI et I = OUI, soit 0,0786.'],
        ['0,5025 + 0,1564 = 0,6589', false, 'La règle de la chaîne multiplie : la somme dépasse P(D = OUI) seule, impossible pour une loi jointe.'],
        ['0,5025 × 0,0846 = 0,0425', false, '0,0846 est P(I = OUI) sur tous les patients : ce produit suppose I indépendante de D.'],
        ['0,1564', false, 'C\'est P(I = OUI | D = OUI) seule : il faut la multiplier par P(D = OUI).']] },
      scene: (S, r) => barres(S, { p1: N1.pD, p2: r.repondu ? N1.pID : null, n1: 'D = OUI', n2: 'I = OUI', jointe: 'P(D = OUI, I = OUI)' }) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais lire un réseau bayésien et écrire sa loi jointe, et tu as vérifié la règle de la chaîne sur les données.'
        + H.cle('un réseau bayésien = un <b>DAG</b> + une <b>table par variable</b>. Règle de la chaîne : P(A₁, …, Aₙ) = P(A₁) P(A₂ | A₁) … P(Aₙ | A₁, …, Aₙ₋₁). '
          + 'Condition de Markov locale : chaque variable, sachant ses parents, est indépendante de ses non-descendants. D\'où la <b>factorisation</b> : un facteur par nœud, sachant ses parents. '
          + `Le modèle affiché par R (<code>${MODELE}</code>) la donne : P(s) P(h) P(c | s) P(d | h, s) P(i | d) P(hy | i). `
          + 'Couverture de Markov : parents, enfants, autres parents des enfants. Sur les données : P(D = OUI, I = OUI) = 0,5025 × 0,1564 = 0,0786.'),
      scene: (S) => facteurs(S, { modele: true }) }
  ]
});


/* =====================================================================
   Niveau 2 · Estimer les tables. Source : session4, cellules 10 à 15 (bn.fit mle, sortie de rb, bn.fit.barchart(rb$D) et
   (rb$I), question des types de diabète, prop.table(table(diabete[, c("I", "D")]), margin = 2)). Vérifié avec Rscript :
   table(diabete$S) 4694 5306 ; I × D : 786 60 / 4239 4915 ; margin = 2 : 0.1564179 0.8435821 | 0.0120603 0.9879397 ;
   margin = 1 : 0.92907801 0.07092199 | 0.46307625 0.53692375 ; C × S margin = 2 : 0.8655731 0.1344269 | 0.1556728
   0.8443272 (pièges : c("S", "C") 0.8310493… ; c("C", "D") 0.7771144 0.1977889 ; margin = 1 : lignes) ; rb$C, rb$I, rb$D
   identiques à la source ; bn.fit(diabete, …), bn.fit(gs, …), gs(dag, …), method = mle, plot(rb$I), barplot(rb$I),
   bn.fit.barchart(rb) et (diabete$I) : erreurs ; prop_DT1 = 0.1.
   ===================================================================== */
const SCRIPT2 = [
  [-1, '# Déjà écrit'], [-1, LIRE], [-1, GS],
  [1, '# 1. Une table à la main'], [1, 'prop.table(table(diabete[, c("I", "D")]), margin = 2)'],
  [3, '# 2. Toutes les tables avec bn.fit'], [3, FIT], [3, 'rb$I'], [4, 'rb$D'], [5, 'bn.fit.barchart(rb$I)'],
  [6, '# 3. Types de diabète'], [6, 'prop_DT2 <- 0.9'], [6, 'prop_DT1 <- 1 - prop_DT2']
];
function carnet2(r) {
  let a = H.champ('Estimer', 'maximum de vraisemblance = fréquences');
  if (fait(r, 1)) a += H.champ('Un parent', 'prop.table(…, margin = 2)', neuf(r, 1));
  if (fait(r, 2)) a += H.champ('Lire', 'chaque colonne fait 1', neuf(r, 2));
  if (fait(r, 3)) a += H.champ('Toutes les tables', 'bn.fit(dag, diabete, method = "mle")', neuf(r, 3));
  if (fait(r, 4)) a += H.champ('P(D = OUI | H = NON, S = NON)', '0,101', neuf(r, 4));
  if (fait(r, 5)) a += H.champ('Tracer', 'bn.fit.barchart(rb$I)', neuf(r, 5));
  if (fait(r, 6)) a += H.champ('I = OUI chez les diabétiques', '15,6 % (monde : 10 %)', neuf(r, 6));
  return H.env('data', 'Le carnet', 'les tables du réseau', a);
}
/* tableau SVG : cols (1er = coin), lignes [étiquette, valeurs…] ; o.col / o.ligne : colonne ou ligne surlignée ; o.tot : ligne de totaux */
function grille(x, y, cols, lignes, o = {}) {
  const cw = o.cw || 140, ch = o.ch || 42, lw = o.lw || 120, W = lw + (cols.length - 1) * cw, HH = ch * (lignes.length + 1);
  let h = `<rect x="${x}" y="${y}" width="${W}" height="${HH}" rx="12" fill="#fff" stroke="#c3cde0" stroke-width="2"/>`;
  [].concat(o.col ?? []).forEach(c => { h += `<rect x="${x + lw + c * cw + 3}" y="${y + 3}" width="${cw - 6}" height="${HH - 6}" rx="10" fill="#ffd84d" opacity=".45"/>`; });
  [].concat(o.ligne ?? []).forEach(l => { h += `<rect x="${x + 3}" y="${y + ch * (l + 1) + 3}" width="${W - 6}" height="${ch - 6}" rx="8" fill="#fca5a5" opacity=".5"/>`; });
  h += `<path d="M${x + 6} ${y + ch}H${x + W - 6}" stroke="#c3cde0" stroke-width="2"/>`;
  if (o.tot) h += `<path d="M${x + 6} ${y + ch * lignes.length}H${x + W - 6}" stroke="#c3cde0" stroke-width="1.5" stroke-dasharray="5 4"/>`;
  cols.slice(1).forEach((c, j) => { h += T(x + lw + j * cw + cw / 2, y + ch / 2 + 6, c, att(o.tailleEnt || 15, VIOLET)); });
  if (cols[0]) h += T(x + lw / 2, y + ch / 2 + 6, cols[0], att(13, GRISF, 700));
  lignes.forEach((l, i) => {
    const yy = y + ch * (i + 1) + ch / 2 + 6, gras = o.tot && i === lignes.length - 1;
    h += T(x + lw / 2, yy, l[0], att(15, '#33415f'));
    l.slice(1).forEach((v, j) => { h += T(x + lw + j * cw + cw / 2, yy, v, `${att(17, ENCRE, gras ? 800 : 600)} ${D.MONO}`); });
  });
  return `<g>${h}</g>`;
}
const v4 = v => (v == null ? '?' : virg(v, 4));
/* la table I × D : comptages à gauche, proportions à droite (lues dans R) */
function sceneID(S, R, fait) {
  const p = [R['tab_I[1, 1]'], R['tab_I[2, 1]'], R['tab_I[1, 2]'], R['tab_I[2, 2]']].map(num);
  const ok = p.every(v => v != null), q = ok ? p : (fait ? [0.1564179, 0.8435821, 0.0120603, 0.9879397] : [null, null, null, null]);
  const col = q[0] != null && Math.abs(q[0] + q[1] - 1) < 1e-6;
  S.dessine(T(225, 30, 'table(diabete[, c("I", "D")])', `${att(14, GRISF, 700)} ${D.MONO}`)
    + grille(20, 44, ['I \\ D', 'OUI', 'NON'], [['OUI', '786', '60'], ['NON', '4 239', '4 915'], ['total', '5 025', '4 975']], { cw: 120, lw: 100, tot: true, col: col ? [0, 1] : [] })
    + T(675, 30, col ? 'prop.table(…, margin = 2)' : 'prop.table(…, margin = 1)', `${att(14, GRISF, 700)} ${D.MONO}`)
    + grille(480, 44, ['I \\ D', 'OUI', 'NON'], [['OUI', v4(q[0]), v4(q[2])], ['NON', v4(q[1]), v4(q[3])]], { cw: 130, lw: 90, col: col ? [0, 1] : [], ligne: q[0] != null && !col ? [0, 1] : [] })
    + (q[0] == null ? '' : T(675, 230, col ? 'chaque colonne fait 1 : c\'est P(I | D)' : 'chaque ligne fait 1 : ce n\'est pas P(I | D)', att(16, col ? VERT : ROUGE)))
    + (q[0] == null ? '' : T(675, 258, col ? `${virg(q[0], 4)} + ${virg(q[1], 4)} = 1` : `${virg(q[0], 4)} + ${virg(q[2], 4)} = 1`, `${att(15, col ? VERT : ROUGE, 700)} ${D.MONO}`)));
}
/* le diagramme en barres d'une table (dessiné comme bn.fit.barchart : un panneau par situation des parents) */
function barchart(S, n, o = {}) {
  const PANS = n === 'D' ? [['H = OUI, S = OUI', 0.93869732], ['H = NON, S = OUI', 0.93480713], ['H = OUI, S = NON', 0.45804196], ['H = NON, S = NON', 0.10059761]]
    : [['D = OUI', 0.1564179], ['D = NON', 0.0120603]];
  const k = PANS.length, w = 820 / k, L = w - 90;
  let h = T(450, 28, `Conditional Probabilities · ${n}`, att(16));
  PANS.forEach(([t, p], j) => {
    const x = 40 + j * w;
    h += `<rect x="${x}" y="44" width="${w - 14}" height="250" rx="10" fill="#f8fafc" stroke="#c3cde0" stroke-width="1.5"/>` + T(x + (w - 14) / 2, 66, t, att(13.5, '#33415f'));
    [['OUI', p], ['NON', 1 - p]].forEach(([lv, v], i) => {
      const y = 100 + i * 90;
      h += T(x + 30, y + 26, lv, att(13, GRISF, 700)) + `<rect x="${x + 56}" y="${y}" width="${L * v * (o.k ?? 1)}" height="40" fill="${i ? '#c4b5fd' : VIOLET}"/>`
        + T(x + 56 + L * v * (o.k ?? 1) + 6, y + 26, virg(v), `${att(13)} ${D.MONO}` + G);
    });
    h += `<path d="M${x + 56} 280h${L}" stroke="${GRISF}" stroke-width="1.5"/>` + T(x + 56, 290 + 6, '0', att(11, GRISF, 600)) + T(x + 56 + L, 290 + 6, '1', att(11, GRISF, 600));
  });
  if (o.note) h += T(450, 340, o.note, att(16, VIOLET));
  S.dessine(`<g>${h}</g>`);
}
JEU.niveau('m12-n2', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: LIRE + '\n' + GS },
  description: 'Le réseau du diabète et ses six tables, remplies à partir des comptages des 10 000 patients',
  astuce: 'Choisis le code dans les menus : il tourne pour de vrai dans R (▶ Exécuter, gratuit). Seul « Vérifier » compte. À droite, ton script.',
  panneau: panneauScript(SCRIPT2, carnet2),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le graphe du diabète est prêt (<code>dag</code>, déjà dans R). Mais ses six tables sont <b>vides</b>.
        <p>Ta mission : les <b>estimer avec R</b> à partir des 10 000 patients, d'abord à la main avec <code>table</code> et <code>prop.table</code>, puis toutes d'un coup avec <code>bn.fit</code> ; et savoir les <b>lire</b> sans te tromper de sens.</p>`,
      scene: async (S, r) => { S.dessine(reseau()); await poserTables(S, r.anim, { tous: { vide: true } }); } },

    { titre: 'Les tables à la main',
      cours: [
        { texte: H.def('Estimer une table par maximum de vraisemblance', '(en anglais <i>maximum likelihood estimation</i>, « mle ») : ici, cela revient à prendre les <b>fréquences observées</b> dans les données.'),
          faire: 'Compare un nœud sans parent et un nœud avec un parent.', action: { bascule: ['S, sans parent', 'I, parent D'] },
          apres: ['<p>S n\'a pas de parent : on compte sur tous les patients. 4 694 sur 10 000 ont S = OUI : P(S = OUI) = 0,4694.</p>',
            '<p>I a un parent, D : on compte <b>dans chaque situation du parent</b>, une colonne par valeur de D, divisée par le total de sa colonne. 786 / 5 025 = 0,156.</p>'],
          scene: (S, c) => { if (c.choix === 1) sceneID(S, {}, true); else { S.dessine(mini('S', { pos: [290, 90], echelle: 2.5 })); S.dessine(T(450, 290, '4 694 / 10 000 = 0,4694', att(20, VIOLET))); } } },
        { texte: `<p>Dans R : <code>table(diabete[, c("I", "D")])</code> compte les patients, la 1re variable en lignes (le nœud), la 2e en colonnes (le parent). <code>prop.table(…, margin = 2)</code> divise par le total de chaque colonne ; <code>margin = 1</code> diviserait par celui de chaque ligne.</p>`,
          faire: 'Compare les deux marges.', action: { bascule: ['margin = 2', 'margin = 1'] },
          apres: ['<p>margin = 2 : chaque colonne fait 1 (0,1564 + 0,8436). C\'est P(I | D), la table de I.</p>',
            '<p>margin = 1 : chaque ligne fait 1 (0,9291 + 0,0709). Ce n\'est plus P(I | D).</p>'],
          scene: (S, c) => sceneID(S, c.choix === 1 ? { 'tab_I[1, 1]': 0.92907801, 'tab_I[2, 1]': 0.46307625, 'tab_I[1, 2]': 0.07092199, 'tab_I[2, 2]': 0.53692375 } : {}, true) }
      ],
      q: { p: 'Écris dans R la table de I, dont le parent est D.', r: {
        depart: 'prop.table(table(diabete[, ___]), margin = ___)',
        choix: [
          ['c("I", "D")', ['c("D", "I")', 'Le nœud d\'abord (en lignes), son parent ensuite (en colonnes). c("D", "I") donne P(D | I) : 0,929 en haut à gauche.'],
            ['c("I", "H")', 'Le parent de I est D, pas H : cette table n\'est pas un facteur du réseau.']],
          ['2', ['1', 'margin = 1 divise par le total de chaque ligne : ce sont les lignes qui font 1 (0,929 + 0,071), ce n\'est pas P(I | D).'],
            ['c(1, 2)', 'R divise chaque case par elle-même : il affiche des 1 partout. La table d\'un nœud se calcule par colonne : margin = 2.']]
        ],
        indices: ['La 1re variable donne les lignes (le nœud), la 2e les colonnes (le parent).', 'Chaque colonne (une valeur du parent) doit faire 1.'],
        ex: 'P(I = OUI | D = OUI) = 786 / 5 025 = 0,156 et P(I = OUI | D = NON) = 60 / 4 975 = 0,012. Chaque colonne fait 1.' } },
      scene: (S, r) => sceneID(S, {}, r.repondu) },

    { titre: 'Lire une table',
      cours: [
        { texte: H.def('Lire une table :', 'chaque <b>colonne</b> est une situation des parents, et elle fait <b>1</b>. Une ligne n\'a aucune raison de faire 1 : ses cases parlent de deux populations différentes.'),
          faire: 'Additionne une colonne, puis une ligne.', action: { bascule: ['Une colonne', 'Une ligne'] },
          apres: ['<p>Colonne S = OUI : 0,866 + 0,134 = 1. Un patient qui a S = OUI a soit C = OUI, soit C = NON.</p>',
            '<p>Ligne C = OUI : 0,866 + 0,156 = 1,022. Ce n\'est pas une erreur : ce sont deux probabilités dans deux situations différentes de S.</p>'],
          scene: (S, c) => { S.dessine(mini('C', { pos: [292, 60], echelle: 2.4, col: c.choix === 1 ? [] : [0], ligne: c.choix === 1 ? 0 : null }));
            S.dessine(T(450, 320, c.choix === 1 ? 'ligne C = OUI : 0,866 + 0,156 = 1,022' : 'colonne S = OUI : 0,866 + 0,134 = 1', att(19, c.choix === 1 ? ROUGE : VERT))); } }
      ],
      q: { p: 'Dans la table de I, P(I = OUI | D = OUI) = 0,156. Que vaut P(I = NON | D = OUI) ?', colonne: true, o: [
        ['0,844', true, 'La colonne D = OUI fait 1 : 1 − 0,156 = 0,844.'],
        ['0,988', false, 'C\'est P(I = NON | D = NON), dans l\'autre colonne.'],
        ['0,012', false, 'C\'est P(I = OUI | D = NON) : même ligne, autre colonne. Une ligne n\'a pas à faire 1.'],
        ['On ne peut pas le savoir sans R', false, 'Si : une colonne fait toujours 1, donc 1 − 0,156 = 0,844.']] },
      scene: (S, r) => { S.dessine(mini('I', { pos: [292, 60], echelle: 2.4, col: [0] })); S.dessine(T(450, 320, r.repondu ? 'colonne D = OUI : 0,156 + 0,844 = 1' : 'colonne D = OUI : 0,156 + ? = 1', att(19, r.repondu ? VERT : ENCRE))); } },

    { titre: 'bn.fit : toutes les tables',
      cours: [
        { texte: `<p><code>bn.fit</code> (paquet bnlearn) estime d'un coup les tables de tous les nœuds, à partir du graphe et des données. <code>method = "mle"</code> : par maximum de vraisemblance, donc les fréquences.</p>
            <p>Le résultat, rangé dans <code>rb</code>, contient une table par nœud : <code>rb$I</code> est celle de I.</p>`,
          faire: 'Exécute.', action: { r: FIT + '\nrb', valeurs: ['rb$C$prob[1, 1]'] },
          apres: '<p>Les six tables d\'un coup. Celle de C : 0,8655731 et 0,1556728 sur la ligne OUI, 4 063 / 4 694 et 826 / 5 306. bn.fit fait les six comptages pour toi.</p>',
          scene: async (S, c) => { S.dessine(reseau()); await poserTables(S, c.anim && c.fait, { tous: { vide: !c.fait } }); } }
      ],
      q: { p: 'Complète l\'appel qui estime toutes les tables, puis affiche celle de I.', r: {
        depart: 'rb <- ___(___, ___, method = ___)\nrb$I',
        choix: [
          ['bn.fit', ['gs', 'gs apprend un graphe, il n\'estime pas de tables : R refuse ces arguments.'], ['prop.table', 'prop.table calcule des proportions sur une table de comptages, pas sur un graphe : R refuse.']],
          ['dag', ['diabete', 'D\'abord le graphe, puis les données : bn.fit(dag, diabete, …). R refuse un tableau de données à la place du graphe.'], ['gs', 'gs est la fonction qui apprend le graphe, pas le graphe : il faut l\'objet dag.']],
          ['diabete', ['"diabete"', 'Avec des guillemets, c\'est un simple texte, pas le tableau de données : R refuse.'], ['dag', 'Le 2e argument, ce sont les données qu\'on compte : diabete.']],
          ['"mle"', ['mle', 'Sans guillemets, R cherche un objet nommé mle : erreur « object \'mle\' not found ». La méthode est un texte.'], ['"MLE"', 'La méthode s\'écrit en minuscules : "mle".']]
        ],
        indices: ['bn.fit(graphe, données, method = "…").', 'Maximum de vraisemblance, en anglais : maximum likelihood estimation, entre guillemets.'],
        valeurs: ['rb$I$prob[1, 1]'],
        ex: 'rb contient les six tables. rb$I : 0,1564179 et 0,0120603 sur la ligne OUI, exactement la table calculée avec prop.table.' } },
      scene: async (S, r) => { S.dessine(reseau()); await poserTables(S, r.anim, { tous: { vide: !r.repondu } }); } },

    { titre: 'Deux parents',
      cours: [
        { texte: `<p>D a deux parents, H et S, qui valent OUI ou NON : 2 × 2 = 4 situations, donc <b>4 colonnes</b>.</p>
            <p>R affiche la table en deux blocs : <code>, , S = OUI</code> puis <code>, , S = NON</code> ; dans chaque bloc, une colonne par valeur de H.</p>`,
          faire: 'Exécute.', action: { r: FIT + '\nrb$D' },
          apres: '<p>Bloc S = OUI : 0,939 et 0,935. Bloc S = NON : 0,458 et 0,101. Chaque colonne fait 1.</p>',
          scene: (S, c) => S.dessine(mini('D', { pos: [205, 80], echelle: 2, col: c.fait ? [0, 1] : [] })) }
      ],
      q: { p: 'Clique sur la case de P(D = OUI | H = NON, S = NON).', o: [
        ['0,101', true, 'Bloc S = NON, colonne H = NON, ligne OUI : 0,101 (R affiche 0.10059761).', 'c-0-3'],
        ['0,935', false, 'C\'est P(D = OUI | H = NON, S = OUI) : bonne colonne H = NON, mais dans le bloc S = OUI.', 'c-0-1'],
        ['0,458', false, 'Bon bloc (S = NON), mais c\'est la colonne H = OUI.', 'c-0-2'],
        ['0,899', false, 'Bonne colonne, mais ligne NON : c\'est P(D = NON | H = NON, S = NON).', 'c-1-3']] },
      scene: (S, r) => S.dessine(mini('D', { pos: [205, 80], echelle: 2, kCel: !r.repondu, cel: r.repondu ? [0, 3] : null })) },

    { titre: 'Tracer une table',
      cours: [
        { texte: '<p><code>bn.fit.barchart</code> dessine la table d\'un nœud : un panneau par situation des parents, une barre par valeur du nœud.</p>',
          faire: 'Exécute.', action: { r: FIT + '\nbn.fit.barchart(rb$D)' },
          apres: '<p>Avec S = OUI, H ne change presque rien (0,939 et 0,935). Avec S = NON, un parent diabétique fait passer P(D = OUI) de 0,101 à 0,458.</p>',
          scene: (S, c) => barchart(S, 'D', { k: 1, note: c.fait ? 'S = NON : de 0,101 (H = NON) à 0,458 (H = OUI)' : '' }) }
      ],
      q: { p: 'Trace la table de I.', r: {
        depart: FIT + '\n___(___)',
        choix: [
          ['bn.fit.barchart', ['plot', 'plot ne sait pas tracer la table d\'un nœud : R refuse. La fonction de bnlearn est bn.fit.barchart.'], ['barplot', 'barplot attend un vecteur ou une matrice ; rb$I est un nœud du réseau : R refuse.']],
          ['rb$I', ['rb', 'rb contient les six tables : bn.fit.barchart en trace une, celle d\'un nœud. R refuse rb.'], ['diabete$I', 'diabete$I est la colonne des données (OUI / NON pour chaque patient), pas la table estimée : R refuse.']]
        ],
        indices: ['La fonction de dessin de bnlearn, puis la table du nœud I dans rb.', 'bn.fit.barchart(rb$…).'],
        ex: 'Un panneau par valeur de D : I = OUI chez 15,6 % des patients D = OUI, et 1,2 % des patients D = NON.' } },
      scene: (S) => barchart(S, 'I') },

    { titre: 'Type 1 ou type 2 ?',
      cours: [
        { texte: '<p>Dans le monde, parmi les patients diabétiques, <b>90 %</b> ont un diabète de type 2 et <b>10 %</b> un diabète de type 1. La variable I est liée au type de diabète. Comparons avec la colonne D = OUI de la table de I.</p>',
          faire: 'Exécute.', action: { r: 'prop_DT2 <- 0.9\nprop_DT1 <- 1 - prop_DT2\nprop_DT1\nprop.table(table(diabete[, c("I", "D")]), margin = 2)' },
          apres: '<p>Colonne D = OUI : 0,156 (I = OUI) et 0,844 (I = NON), à comparer à 0,1 et 0,9.</p>',
          scene: (S) => { const b = (y, t, a, la, lc) => T(450, y - 12, t, att(16)) + `<rect x="120" y="${y}" width="${660 * a}" height="44" fill="${VIOLET}"/><rect x="${120 + 660 * a}" y="${y}" width="${660 * (1 - a)}" height="44" fill="#ddd6fe"/>`
              + T(120 + 330 * a, y + 28, la, att(15, '#fff')) + T(120 + 660 * a + 330 * (1 - a), y + 28, lc, att(15));
            S.dessine(`<g>${b(90, 'Table de I, colonne D = OUI (les 5 025 diabétiques des données)', 0.156, '15,6 %', 'I = NON : 84,4 %')}${b(240, 'Les diabétiques dans le monde', 0.1, '10 %', 'type 2 : 90 %')}</g>`); } }
      ],
      q: { p: 'Les proportions (D = OUI, I = OUI) et (D = OUI, I = NON) de la table de I sont-elles représentatives de la réalité ?', colonne: true, o: [
        ['Pas exactement : 15,6 % et 84,4 % au lieu de 10 % et 90 % ; la table reflète les 10 000 patients des données', true, 'Même ordre de grandeur (une petite et une grande part), mais pas les mêmes valeurs : les tables estimées décrivent l\'échantillon, pas la population mondiale.'],
        ['Oui, exactement', false, '15,6 % n\'est pas 10 %, et 84,4 % n\'est pas 90 %.'],
        ['On ne peut pas comparer : ce sont des probabilités conditionnelles', false, 'La colonne D = OUI donne justement la répartition parmi les diabétiques : on peut la comparer aux 10 % et 90 %.']] },
      scene: (S) => { const b = (y, t, a, la, lc) => T(450, y - 12, t, att(16)) + `<rect x="120" y="${y}" width="${660 * a}" height="44" fill="${VIOLET}"/><rect x="${120 + 660 * a}" y="${y}" width="${660 * (1 - a)}" height="44" fill="#ddd6fe"/>`
          + T(120 + 330 * a, y + 28, la, att(15, '#fff')) + T(120 + 660 * a + 330 * (1 - a), y + 28, lc, att(15));
        S.dessine(`<g>${b(90, 'Table de I, colonne D = OUI', 0.156, '15,6 %', 'I = NON : 84,4 %')}${b(240, 'Les diabétiques dans le monde', 0.1, '10 %', 'type 2 : 90 %')}</g>`); } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Les six tables du réseau sont estimées, et tu sais d\'où vient chaque nombre.'
        + H.cle('chaque table = les <b>fréquences</b> du nœud <b>dans chaque situation de ses parents</b> (maximum de vraisemblance). '
          + 'À la main : <code>prop.table(table(diabete[, c("I", "D")]), margin = 2)</code> (le nœud en lignes, le parent en colonnes, chaque colonne fait 1). '
          + 'Toutes d\'un coup : <code>rb &lt;- bn.fit(dag, diabete, method = "mle")</code>, puis <code>rb$D</code> pour une table (deux parents : 4 colonnes, en deux blocs) '
          + 'et <code>bn.fit.barchart(rb$D)</code> pour la dessiner.'),
      scene: async (S) => { S.dessine(reseau()); await poserTables(S, false); } }
  ]
});


/* =====================================================================
   Niveau 3 · L'inférence. Source : session4, cellules 16 à 26 (inférence, prédiction / diagnostic, compile(as.grain(rb)),
   querygrain marginale, setEvidence C = OUI, D et H, exercice P(C | D), remarque sur H). gRain : à vérifier dans webR ;
   valeurs recalculées en R de base par énumération (voir l'en-tête) : P(D) = 0.5026498 = 0.02410216 + 0.41479619 +
   0.01329413 + 0.05045736 ; P(C) = 0.4889 ; P(D | C) = 0.797347 ; P(C | D) = 0.7755358 ; P(C | D, H) = 0.6132083 ;
   P(D | C, H) = 0.8574903 ; P(S | D) = 0.8731692 ; P(S | D, H) = 0.6445068.
   ===================================================================== */
const N3 = { D: 0.5026498, C: 0.4889, D_C: 0.797347, C_D: 0.7755358, C_DH: 0.6132083, D_CH: 0.8574903, S_D: 0.8731692, S_DH: 0.6445068, S: 0.4694 };
const PRELUDE3 = [LIRE, GS, FIT].join('\n');
const qg = (obj, n) => `querygrain(${obj}, nodes = "${n}")$${n}[1]`;
const SCRIPT3 = [
  [-1, '# Déjà écrit'], [-1, LIRE], [-1, GS],
  [-1, FIT],
  [2, '# 1. Préparer l\'inférence (paquet gRain)'], [2, 'library(gRain)'], [2, JONC], [2, 'querygrain(jonction, nodes = "D")$D'],
  [3, '# 2. Une preuve'], [3, 'preuve <- setEvidence(jonction, nodes = "C", states = "OUI")'], [3, 'querygrain(preuve, nodes = "D")$D'],
  [4, '# 3. Deux preuves'], [4, 'preuve <- setEvidence(jonction, nodes = c("D", "H"), states = c("OUI", "OUI"))'], [4, 'querygrain(preuve, nodes = "C")$C']
];
function carnet3(r) {
  let a = '';
  if (fait(r, 1)) a += H.champ('Preuve', 'ce qu\'on observe', neuf(r, 1)) + H.champ('Diagnostiquer', 'remonter les flèches', neuf(r, 1));
  if (fait(r, 5)) a += H.champ('H = OUI fait baisser C', 'H explique D, donc S baisse', neuf(r, 5));
  let b = '';
  if (fait(r, 2)) b += H.champ('P(D = OUI)', '0,503', neuf(r, 2));
  if (fait(r, 3)) b += H.champ('P(D = OUI | C = OUI)', '0,797', neuf(r, 3));
  if (fait(r, 4)) b += H.champ('P(C = OUI | D, H = OUI)', '0,613', neuf(r, 4));
  return (a ? H.env('data', 'La méthode', 'inférence', a) : '') + (b ? H.env('paquet', 'Les probabilités', 'calculées par gRain', b) : '')
    + (r.i < 1 ? H.vide('Les preuves et les probabilités calculées s\'ajouteront ici.') : '');
}
/* le réseau, des nœuds observés et des jauges ; o.flux : chemin de l'impulsion (si anim) */
async function vue(S, o = {}) {
  S.dessine(reseau({ obs: o.obs, st: o.st, arcs: o.arcs, k: o.k, notes: o.notes }));
  if (o.anim && o.flux) await impulsion(S, o.flux);
  await jauges(S, o.jauges || {}, o.anim);
}
function sens(S, cas) {
  let h = reseau({ st: cas === 0 ? { S: 'parent', D: 'actif' } : { I: 'enfant', D: 'actif' }, obs: cas === 0 ? { S: 'OUI' } : { I: 'OUI' } });
  if (cas === 0) h += D.fleche(318, 105, 383, 163, { couleur: TEAL, ep: 5 }) + T(330, 150, 'prédire', att(16, TEAL) + ' text-anchor="end"')
    + T(450, 375, 'de la cause S vers son effet D : dans le sens de la flèche', att(16, TEAL));
  else h += D.fleche(456, 266, 456, 204, { couleur: VIOLET, ep: 5 }) + T(468, 240, 'diagnostiquer', att(16, VIOLET) + G)
    + T(450, 375, 'de l\'observation I vers sa cause D : contre la flèche', att(16, VIOLET));
  S.dessine(`<g>${h}</g>`);
}
const TERMES = [['h = OUI, s = OUI', '0,9387 × 0,0547 × 0,4694', 0.02410216], ['h = NON, s = OUI', '0,9348 × 0,9453 × 0,4694', 0.41479619],
  ['h = OUI, s = NON', '0,4580 × 0,0547 × 0,5306', 0.01329413], ['h = NON, s = NON', '0,1006 × 0,9453 × 0,5306', 0.05045736]];
function totales(S, p) {
  const COUL = ['#c4b5fd', VIOLET, '#ddd6fe', '#a78bfa'];
  let h = T(450, 30, 'P(D = OUI) = Σ P(D = OUI | h, s) × P(h) × P(s)', att(17, VIOLET));
  TERMES.forEach(([l, f, v], i) => {
    const y = 50 + i * 54;
    h += T(30, y + 27, l, att(15, '#33415f') + G) + T(180, y + 27, f, `${att(15, ENCRE, 600)} ${D.MONO}` + G)
      + `<rect x="480" y="${y + 8}" width="${v * 760}" height="26" rx="4" fill="${COUL[i]}"/>` + T(880, y + 27, virg(v, 4), `${att(15)} ${D.MONO} text-anchor="end"`);
  });
  if (p != null) {
    let x = 480;
    h += T(30, 300, 'somme des 4 termes', att(15, '#33415f') + G);
    TERMES.forEach(([, , v], i) => { h += `<rect x="${x}" y="282" width="${v * 760}" height="30" fill="${COUL[i]}" stroke="#fff"/>`; x += v * 760; });
    h += T(680, 350, `p_D = ${virg(p, 7)}`, att(19, VIOLET));
  }
  S.dessine(`<g>${h}</g>`);
}

JEU.niveau('m12-n3', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE3, paquets: ['gRain'] },
  description: 'Le réseau du diabète avec des jauges de probabilité : une preuve posée sur un nœud (en jaune) change les probabilités des autres',
  astuce: 'Nœud jaune : une preuve, une valeur observée. Les jauges donnent P(nœud = OUI) sachant les preuves, lues dans R. À droite, ton script.',
  panneau: panneauScript(SCRIPT3, carnet3),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Un patient arrive. On sait qu'il a un <b>cancer</b> (C = OUI). Quelle est la probabilité qu'il soit <b>diabétique</b> ?
        <p>Aucun arc ne relie C à D, et pourtant la réponse change. Ta mission : faire parler le réseau avec R (le paquet <b>gRain</b>), en posant ce qu'on sait et en lisant les probabilités qui en découlent.</p>`,
      scene: (S, r) => vue(S, { obs: { C: 'OUI' }, st: { D: 'actif' }, jauges: { D: null }, anim: r.anim }) },

    { titre: 'Preuves et variable d\'intérêt',
      cours: [
        { texte: H.def('Inférence.', 'Calculer la probabilité d\'une ou plusieurs variables <b>d\'intérêt</b> à partir des informations disponibles sur d\'autres variables du réseau, les <b>preuves</b> (en anglais <i>evidence</i>).')
            + '<p>Grâce à la factorisation (niveau 1), ces calculs restent faisables même avec beaucoup de variables. Un réseau sert dans les deux sens :</p>',
          faire: 'Compare les deux sens.', action: { bascule: ['Prédire', 'Diagnostiquer'] },
          apres: ['<p><b>Prédire</b> : calculer un effet à partir d\'une cause, dans le sens des flèches (S observé, on cherche D).</p>',
            '<p><b>Diagnostiquer</b> : remonter d\'une observation vers une cause, contre les flèches (I observé, on cherche D).</p>'],
          scene: (S, c) => sens(S, c.choix === 1 ? 1 : 0) }
      ],
      q: { p: 'On observe H = OUI (un parent diabétique) et on cherche la probabilité que le patient soit diabétique. C\'est…', colonne: true, o: [
        ['une prédiction : la preuve est H, la variable d\'intérêt D, dans le sens de la flèche H → D', true, 'H est une cause de D : on suit la flèche. On prédit.'],
        ['un diagnostic : on remonte de H vers D', false, 'La flèche va de H vers D : aller de H à D, c\'est suivre la flèche, donc prédire.'],
        ['une inférence où la preuve est D', false, 'La preuve est ce qu\'on sait déjà : H = OUI. D est ce qu\'on cherche, la variable d\'intérêt.']] },
      scene: (S, r) => { S.dessine(reseau({ obs: { H: 'OUI' }, st: { D: 'actif' }, arcs: r.repondu ? { 'H-D': TEAL } : {} })); if (r.repondu) S.dessine(T(450, 375, 'H → D : dans le sens de la flèche, on prédit', att(16, TEAL))); } },

    { titre: 'L\'arbre de jonction',
      cours: [
        { texte: `<p>Dans R, l'inférence se fait avec le paquet <b>gRain</b> : <code>library(gRain)</code>. On transforme d'abord le réseau <code>rb</code> en <b>arbre de jonction</b> (en anglais <i>junction tree</i>), la structure sur laquelle gRain calcule. <code>as.grain</code> convertit rb pour gRain, <code>compile</code> prépare l'arbre.</p>`,
          faire: 'Exécute.', action: { r: 'library(gRain)\n' + JONC },
          apres: '<p>Rien ne s\'affiche : l\'arbre est rangé dans <code>jonction</code>, prêt à être interrogé avec <code>querygrain(jonction, nodes = …)</code>, qui donne la loi des nœuds demandés ; <code>$</code> suivi du nom du nœud en extrait le vecteur.</p>',
          scene: (S, c) => vue(S, { st: c.fait ? { S: 'ok', H: 'ok', C: 'ok', D: 'ok', I: 'ok', Hy: 'ok' } : {}, anim: false }) },
        { texte: '<p>Sans aucune preuve, querygrain donne la probabilité <b>marginale</b>. Pour D, c\'est la formule des probabilités totales sur les quatre situations des parents (h, s). H et S n\'ont pas de parent, donc P(h, s) = P(h) × P(s), et les tables de rb donnent le reste.</p>',
          faire: 'Regarde les quatre termes.', action: { bascule: ['Les quatre termes'] },
          apres: '<p>gRain fait ces sommes pour toi, sur tout le réseau. À toi de lui demander la loi de D.</p>',
          scene: (S) => totales(S, null) }
      ],
      q: { p: 'Prépare l\'inférence, puis calcule la loi de D sans aucune preuve.', r: {
        depart: 'library(gRain)\njonction <- ___(___(rb))\nquerygrain(jonction, nodes = ___)$D',
        choix: [
          ['compile', ['querygrain', 'querygrain interroge un arbre déjà préparé ; pour le préparer, c\'est compile.'], ['bn.fit', 'bn.fit estime les tables, et elles sont déjà dans rb. Pour préparer l\'arbre : compile.']],
          ['as.grain', ['bn.fit', 'rb contient déjà les tables : il faut le convertir pour gRain, avec as.grain.'], ['gs', 'gs apprend un graphe à partir de données, pas à partir de rb. Il faut convertir rb : as.grain.']],
          ['"D"', ['D', 'Sans guillemets, R cherche un objet nommé D : erreur. Le nom du nœud est un texte, "D".'], ['"C"', 'querygrain calcule alors la loi de C, et $D est vide (NULL) : le nœud demandé et le $ doivent être le même.']]
        ],
        indices: ['L\'arbre de jonction : convertir rb pour gRain, puis le préparer.', 'compile(as.grain(rb)), puis querygrain(jonction, nodes = "…").'],
        valeurs: [qg('jonction', 'D')],
        ex: 'P(D = OUI) = 0,503 (R : 0.5026498) : la somme des quatre termes, 0,0241 + 0,4148 + 0,0133 + 0,0505. Un patient pris au hasard est diabétique une fois sur deux.' } },
      scene: (S, r) => (r.repondu ? totales(S, num(r.R[qg('jonction', 'D')]) ?? N3.D) : vue(S, { st: { D: 'actif' }, jauges: { D: null } })) },

    { titre: 'Poser une preuve',
      cours: [
        { texte: '<p>Revenons au patient de la mission. <code>setEvidence</code> pose une preuve sur l\'arbre de jonction : le nœud observé (<code>nodes</code>) et sa valeur (<code>states</code>), entre guillemets. Le résultat est un nouvel arbre, qu\'on range dans <code>preuve</code> et qu\'on interroge avec querygrain, comme jonction.</p>',
          faire: 'Pose la preuve sur le réseau.', action: { bascule: ['C = OUI'] },
          apres: '<p>C devient jaune : c\'est une preuve. Toutes les autres probabilités vont en tenir compte.</p>',
          scene: (S) => vue(S, { obs: { C: 'OUI' }, st: { D: 'actif' }, jauges: { D: null } }) }
      ],
      q: { p: 'Calcule la probabilité d\'être diabétique sachant qu\'on a un cancer.', r: {
        depart: 'library(gRain)\n' + JONC + '\npreuve <- setEvidence(jonction, nodes = ___, states = ___)\nquerygrain(___, nodes = ___)$D',
        choix: [
          ['"C"', ['"D"', 'La preuve est ce qu\'on sait : le patient a un cancer, C. D est ce qu\'on cherche.'], ['C', 'Sans guillemets, R cherche un objet nommé C : erreur. Le nom du nœud est un texte.']],
          ['"OUI"', ['"NON"', 'Le patient A un cancer : C = "OUI".'], ['TRUE', 'Les valeurs des variables sont les textes "OUI" et "NON", pas TRUE.']],
          ['preuve', ['jonction', 'jonction n\'a pas de preuve : R donnerait P(D = OUI) = 0,503, la marginale.'], ['rb', 'querygrain interroge un arbre de jonction ; rb est le réseau estimé, pas un arbre : erreur.']],
          ['"D"', ['"C"', 'querygrain calcule alors la loi de C, et $D est vide (NULL). Le nœud d\'intérêt est D.'], ['D', 'Sans guillemets, R cherche un objet nommé D : erreur. Le nom du nœud est un texte.']]
        ],
        indices: ['setEvidence(jonction, nodes = nœud observé, states = sa valeur), puis querygrain sur l\'arbre avec la preuve.', 'La preuve : C = "OUI". La variable d\'intérêt : D.'],
        valeurs: [qg('preuve', 'D')],
        ex: 'P(D = OUI | C = OUI) = 0,797 (R : 0.797347), contre 0,503 sans preuve. Aucun arc ne relie C et D : l\'information passe par leur parent commun S (C ← S → D).' } },
      scene: (S, r) => vue(S, { obs: { C: 'OUI' }, st: { D: 'actif', S: r.repondu ? 'parent' : 'neutre' }, arcs: r.repondu ? { 'S-C': ORANGE, 'S-D': ORANGE } : {},
        jauges: { D: [N3.D, num(r.R[qg('preuve', 'D')]) ?? (r.repondu ? N3.D_C : N3.D)] }, flux: ['C', 'S', 'D'], anim: r.anim && r.repondu }) },

    { titre: 'Plusieurs preuves',
      cours: [
        { texte: '<p>Pour poser plusieurs preuves, on donne deux vecteurs : les nœuds, puis leurs valeurs <b>dans le même ordre</b>. Le 1er état va avec le 1er nœud, le 2e avec le 2e.</p>',
          faire: 'Pose les deux preuves.', action: { bascule: ['D = OUI', 'H = OUI en plus'] },
          apres: ['<p>Une preuve : nodes = "D", states = "OUI".</p>', '<p>Deux preuves : nodes = c("D", "H"), states = c("OUI", "OUI").</p>'],
          scene: (S, c) => vue(S, { obs: c.choix === 1 ? { D: 'OUI', H: 'OUI' } : { D: 'OUI' }, st: { C: 'actif' }, jauges: { C: null } }) }
      ],
      q: { p: 'Probabilité d\'avoir un cancer sachant qu\'on est diabétique ET qu\'au moins un parent l\'est aussi : complète setEvidence.', r: {
        depart: 'library(gRain)\n' + JONC + '\npreuve <- setEvidence(jonction, nodes = ___, states = ___)\nquerygrain(preuve, nodes = "C")$C',
        choix: [
          ['c("D", "H")', ['c("D", "C")', 'C est la variable cherchée, pas une preuve. Les preuves : le diabète D et le parent diabétique H.'], ['"D", "H"', 'Sans c( ), "H" devient un argument à part, pas un nœud : il faut un seul vecteur, c("D", "H").']],
          ['c("OUI", "OUI")', ['"OUI"', 'Il faut une valeur par nœud, dans le même ordre : c("OUI", "OUI").'], ['c("OUI", "NON")', 'Un parent est AUSSI diabétique : H = "OUI", pas "NON".']]
        ],
        indices: ['Deux preuves : un vecteur de nœuds, un vecteur de valeurs, dans le même ordre.', 'nodes = c("D", "H"), states = c("OUI", "OUI").'],
        valeurs: [qg('preuve', 'C')],
        ex: 'P(C = OUI | D = OUI, H = OUI) = 0,613 (R : 0.6132083).' } },
      scene: (S, r) => vue(S, { obs: { D: 'OUI', H: 'OUI' }, st: { C: 'actif' }, jauges: { C: num(r.R[qg('preuve', 'C')]) ?? (r.repondu ? N3.C_DH : null) }, anim: r.anim && r.repondu }) },

    { titre: 'L\'observation étonnante',
      cours: [
        { texte: '<p>Sachant D = OUI seul, P(C = OUI) = 0,776. Sachant D = OUI et H = OUI, elle descend à 0,613 : apprendre qu\'un parent est diabétique fait <b>baisser</b> la probabilité de cancer ! Regarde S.</p>',
          faire: 'Compare les deux situations.', action: { bascule: ['D = OUI', 'D = OUI et H = OUI'] },
          apres: ['<p>D seul : S = 0,873 et C = 0,776.</p>', '<p>D et H : S = 0,645 et C = 0,613. Rappel : H → D ← S est une connexion convergente, le diabète a deux causes possibles dans le graphe.</p>'],
          scene: (S, c) => vue(S, { obs: c.choix === 1 ? { D: 'OUI', H: 'OUI' } : { D: 'OUI' }, st: { S: 'parent', C: 'actif' },
            jauges: c.choix === 1 ? { S: [N3.S_D, N3.S_DH], C: [N3.C_D, N3.C_DH] } : { S: N3.S_D, C: N3.C_D }, anim: c.anim && c.choix === 1 }) }
      ],
      q: { p: 'Pourquoi apprendre H = OUI fait-il baisser la probabilité de cancer ?', colonne: true, o: [
        ['H explique déjà le diabète : la cause S devient moins probable, et C dépend de S', true, 'Une cause trouvée rend l\'autre moins nécessaire (S : 0,873 → 0,645) ; C suit S (0,776 → 0,613).'],
        ['Un parent diabétique protège du cancer', false, 'Aucun arc ne relie H à C : H n\'agit pas directement sur C. L\'effet passe par D (observé), puis par S.'],
        ['C\'est une erreur d\'arrondi de R', false, '0,776 → 0,613 est un vrai écart, retrouvé à la main. Il vient de la connexion convergente en D.']] },
      scene: (S, r) => vue(S, { obs: { D: 'OUI', H: 'OUI' }, st: { S: 'parent', C: 'actif' }, arcs: r.repondu ? { 'H-D': ROSE, 'S-D': ROSE, 'S-C': ROSE } : {},
        jauges: { S: [N3.S_D, N3.S_DH], C: [N3.C_D, N3.C_DH] }, flux: ['H', 'D', 'S', 'C'], anim: r.anim && r.repondu }) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais interroger un réseau bayésien avec R : marginale, une preuve, plusieurs preuves.'
        + H.cle('<b>inférence</b> : probabilité de variables d\'intérêt sachant des <b>preuves</b> ; prédire (dans le sens des flèches) ou diagnostiquer (contre). '
          + 'Dans R : <code>library(gRain)</code>, <code>jonction &lt;- compile(as.grain(rb))</code>, '
          + '<code>preuve &lt;- setEvidence(jonction, nodes = c("D", "H"), states = c("OUI", "OUI"))</code>, puis <code>querygrain(preuve, nodes = "C")$C</code>. '
          + 'P(D = OUI) = 0,503 ; P(D = OUI | C = OUI) = 0,797 ; P(C = OUI | D = OUI) = 0,776 ; P(C = OUI | D, H = OUI) = 0,613.'),
      scene: (S) => vue(S, { obs: { D: 'OUI', H: 'OUI' }, st: { C: 'actif' }, jauges: { C: N3.C_DH } }) }
  ]
});


/* =====================================================================
   Niveau 4 · D-séparation. Source : session4, cellules 26 à 29 (remarque sur H, tableau des trois structures, définition
   du chemin actif, d-séparation, question « état du chemin entre H et C si I est observé »). gRain : à vérifier dans webR ;
   valeurs recalculées par énumération de la loi jointe en R de base :
   P(Hy) = 0.1861088 ; P(Hy | D = OUI / NON) = 0.2153639 / 0.1565420 ; P(Hy | I, D = OUI ou NON) = 0.5591017 ;
   P(D) = 0.5026498 ; P(D | C = OUI / NON) = 0.797347 / 0.2207530 ; P(D | S, C = OUI ou NON) = 0.9350199 ;
   P(D | S = NON, C = OUI) = 0.1201498 (piège) ; P(S) = P(S | H = OUI ou NON) = 0.4694 ; P(S | D) = 0.8731692 ;
   P(S | D, H = OUI / NON) = 0.6445068 / 0.8915487 ; P(S | I) = 0.8156239 ; P(S | I, H = OUI / NON) = 0.6254386 / 0.8302893 ;
   P(S | Hy) = 0.5335463 ; P(S | Hy, H) = 0.5051895 ; P(C | I) = 0.7346844 ; P(C | I, H = OUI / NON) = 0.5996718 / 0.7450954 ;
   P(Hy | S = OUI / NON) = 0.2115417 / 0.1636094 ; P(Hy | D, S = OUI ou NON) = 0.2153639 ; P(C | I, S) = 0.8655731 (avec ou sans H).
   Progression : inférence (n3) en rappel → un menu par expression (jonction, preuve) ; bn.fit en rappel, déjà dans le prélude.
   ===================================================================== */
const N4 = { Hy: 0.1861088, Hy_D: 0.2153639, Hy_I: 0.5591017, D: 0.5026498, D_S: 0.9350199, S: 0.4694, S_D: 0.8731692, S_I: 0.8156239,
  C_I: 0.7346844, C_IH: 0.5996718 };
const arcCle = (a, b) => (ARCS.some(([x, y]) => x === a && y === b) ? `${a}-${b}` : `${b}-${a}`);
const cheminArcs = (ch, c) => { const o = {}; for (let i = 0; i + 1 < ch.length; i++) o[arcCle(ch[i], ch[i + 1])] = c; return o; };
const barriere = n => { const [x, y] = P[n]; return `<circle cx="${x}" cy="${y}" r="${RN + 9}" fill="none" stroke="${ROUGE}" stroke-width="4" stroke-dasharray="7 5"/>`; };
/* un chemin sur le réseau : o.ch (nœuds), o.etat ('actif' | 'bloque' | null), o.en (nœud qui bloque), obs, st, jauges, legende, k */
async function voie(S, o = {}) {
  const c = o.etat === 'actif' ? VERT : o.etat === 'bloque' ? ROUGE : VIOLET;
  S.dessine(reseau({ obs: o.obs, st: o.st, arcs: o.ch ? cheminArcs(o.ch, c) : {}, k: o.k }));
  if (o.etat === 'bloque' && o.en) S.dessine(barriere(o.en));
  if (o.legende) S.dessine(T(450, 386, o.legende, att(16, c)));
  if (o.anim && o.ch) await impulsion(S, o.etat === 'bloque' && o.en ? o.ch.slice(0, o.ch.indexOf(o.en) + 1) : o.ch);
  await jauges(S, o.jauges || {}, o.anim);
}
/* « change X, regarde Z » : bascule X = OUI / NON ; o.vals : P(Z = OUI) dans les deux cas (énumération, voir l'en-tête) */
function sceneVoie(S, c, o) {
  const k = c.choix === 1 ? 1 : 0, x = o.vals[k];
  return voie(S, { ch: o.ch, etat: c.fait ? o.etat : null, en: o.en, obs: { ...(o.obs || {}), [o.n]: k ? 'NON' : 'OUI' }, st: { [o.v]: 'actif' },
    jauges: { [o.v]: [o.avant ?? x, x] }, anim: c.anim, legende: c.fait ? o.legende : null });
}
const CONNEX = [['Série', [['X', 'Y'], ['Y', 'Z']], 'X → Y → Z', [true, false], 'Y observé : X et Z indépendants sachant Y'],
  ['Divergente', [['Y', 'X'], ['Y', 'Z']], 'X ← Y → Z', [true, false], 'Y observé : X et Z indépendants sachant Y'],
  ['Convergente', [['X', 'Y'], ['Z', 'Y']], 'X → Y ← Z', [false, true], 'Y observé : X et Z dépendants sachant Y']];
function troisConnexions(S, k) {
  const [nom, arcs, f, actif, rel] = CONNEX[k];
  let h = T(450, 36, `Connexion ${nom.toLowerCase()} : ${f}`, att(19, VIOLET));
  [0, 1].forEach(j => {
    const cx = j ? 675 : 225, ok = actif[j], c = ok ? VERT : ROUGE, pos = { X: [cx - 140, 195], Y: [cx, 195], Z: [cx + 140, 195] };
    h += `<rect x="${cx - 205}" y="70" width="410" height="250" rx="16" fill="${ok ? '#f0faf4' : '#fdf3f2'}" stroke="${c}" stroke-width="2"/>`
      + T(cx, 106, j ? 'Y observé' : 'Y non observé', att(16, '#33415f'));
    arcs.forEach(([a, b]) => { h += APD.arc(pos[a], pos[b], { oriente: true, r: RN, couleur: c, ep: 4 }); });
    ['X', 'Y', 'Z'].forEach(n => { h += APD.noeud(pos[n][0], pos[n][1], n, { r: RN, couleur: ENCRE, fond: n === 'Y' && j ? JAUNE : '#fff', taille: 16 }); });
    h += pastille(cx, 275, ok ? 'chemin actif' : 'chemin bloqué', c, 15);
  });
  S.dessine(`<g>${h}${T(450, 362, rel, att(16, ENCRE))}</g>`);
}
function sceneHC(S, vus = []) {
  const d = vus.includes('D'), s = vus.includes('S'), tous = d && s;
  S.dessine(reseau({ obs: { I: 'OUI' }, st: { D: d ? 'ok' : 'neutre', S: s ? 'ok' : 'neutre' }, arcs: cheminArcs(['H', 'D', 'S', 'C'], tous ? VERT : VIOLET), k: true }));
  if (d) S.dessine(T(450, 346, 'D : convergent, non observé, mais son descendant I est observé → condition remplie', att(15, VERT)));
  if (s) S.dessine(T(450, 374, 'S : divergent (D ← S → C), non observé → condition remplie', att(15, VERT)));
}
const SCRIPT4 = [
  [-1, '# Déjà écrit'], [-1, LIRE], [-1, GS], [-1, FIT],
  [2, '# Une connexion divergente, S non observé'], [2, 'library(gRain)'], [2, JONC],
  [2, 'preuve <- setEvidence(jonction, nodes = "C", states = "OUI")'], [2, 'querygrain(preuve, nodes = "D")$D']
];
function carnet4(r) {
  let a = '';
  if (fait(r, 1)) a += H.champ('Série X → Y → Z', 'bloquée si Y est observé', neuf(r, 1));
  if (fait(r, 2)) a += H.champ('Divergente X ← Y → Z', 'bloquée si Y est observé', neuf(r, 2));
  if (fait(r, 3)) a += H.champ('Convergente X → Y ← Z', 'active si Y est observé', neuf(r, 3));
  if (fait(r, 4)) a += H.champ('… ou un descendant de Y', 'ouvre aussi la convergente', neuf(r, 4));
  let b = '';
  if (fait(r, 5)) b += H.champ('H – C sachant I', 'actif : 0,735 → 0,600', neuf(r, 5));
  if (fait(r, 6)) b += H.champ('d-séparés', 'tous les chemins bloqués', neuf(r, 6));
  return (a ? H.env('data', 'Les trois connexions', 'chemin actif ou bloqué', a) : '') + (b ? H.env('paquet', 'Le réseau du diabète', 'vérifié dans R', b) : '')
    + (r.i < 1 ? H.vide('Les règles des chemins s\'ajouteront ici.') : '');
}

JEU.niveau('m12-n4', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE3, paquets: ['gRain'] },
  description: 'Le réseau du diabète : un chemin en vert est actif, en rouge il est bloqué (cercle pointillé au nœud qui bloque) ; un nœud jaune est observé',
  astuce: 'Pour tester un chemin dans R : change la valeur d\'une extrémité avec setEvidence et regarde si la probabilité de l\'autre bouge.',
  panneau: panneauScript(SCRIPT4, carnet4),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le patient a I = OUI. Dans le réseau du diabète, H (un parent diabétique) et C (le cancer) sont reliés par le chemin <b>H → D ← S → C</b>.
        <p>Sachant I, l'information circule-t-elle de H à C ? Ta mission : savoir dire si un chemin est <b>actif</b> ou <b>bloqué</b>, puis le vérifier avec R.</p>`,
      scene: (S, r) => voie(S, { ch: ['H', 'D', 'S', 'C'], obs: { I: 'OUI' }, legende: 'H → D ← S → C sachant I : actif ou bloqué ?', anim: r.anim }) },

    { titre: 'La connexion en série',
      cours: [
        { texte: H.def('Chemin.', 'Une suite d\'arcs qui relie deux variables, quel que soit le sens des flèches.')
            + '<p>Un chemin est <b>actif</b> quand l\'information y circule : changer ce qu\'on sait d\'une extrémité change la probabilité de l\'autre. Sinon, il est <b>bloqué</b>. Son état dépend des variables observées.</p>'
            + '<p>Premier cas : D → I → Hy, une connexion en série. I n\'est pas observé.</p>',
          faire: 'Change D : OUI, puis NON.', action: { bascule: ['D = OUI', 'D = NON'] },
          apres: '<p>D = OUI : Hy = 0,215 ; D = NON : Hy = 0,157 (sans preuve : 0,186). Changer D change Hy : l\'information passe par I, le chemin est <b>actif</b>.</p>',
          scene: (S, c) => sceneVoie(S, c, { n: 'D', v: 'Hy', ch: ['D', 'I', 'Hy'], etat: 'actif', avant: N4.Hy, legende: 'I non observé : le chemin D → I → Hy est actif', vals: [0.2153639, 0.1565420] }) },
        { texte: '<p>Maintenant, I est observé (I = OUI). Change encore D.</p>',
          faire: 'Change D : OUI, puis NON.', action: { bascule: ['D = OUI', 'D = NON'] },
          apres: '<p>Hy = 0,559 avec D = OUI comme avec D = NON. Une fois I connu, D n\'apporte plus rien sur Hy : le chemin est <b>bloqué</b> en I.</p><p><b>Série : actif si le nœud du milieu n\'est pas observé, bloqué s\'il l\'est.</b></p>',
          scene: (S, c) => sceneVoie(S, c, { n: 'D', v: 'Hy', obs: { I: 'OUI' }, ch: ['D', 'I', 'Hy'], etat: 'bloque', en: 'I', legende: 'I observé : le chemin est bloqué en I', vals: [0.5591017, 0.5591017] }) }
      ],
      q: { p: 'Chemin S → D → I, avec D observé. Entre S et I, le chemin est…', colonne: true, o: [
        ['bloqué : D, le nœud du milieu de la série, est observé', true, 'Série S → D → I : D observé bloque le chemin. Une fois D connu, S n\'apprend plus rien sur I.'],
        ['actif : S est un parent de D', false, 'Être parent ne suffit pas : dans une série, le nœud du milieu (D) observé bloque le chemin.'],
        ['actif seulement si I est aussi observé', false, 'I est une extrémité du chemin, pas un nœud intermédiaire. Ce qui compte : D, au milieu, est observé. Bloqué.']] },
      scene: (S, r) => voie(S, { ch: ['S', 'D', 'I'], obs: { D: 'OUI' }, etat: r.repondu ? 'bloque' : null, en: 'D',
        legende: r.repondu ? 'D observé : S → D → I est bloqué en D' : 'S → D → I, avec D observé', anim: r.anim && r.repondu }) },

    { titre: 'La connexion divergente',
      cours: [
        { texte: '<p>Deuxième cas : C ← S → D, une connexion <b>divergente</b> (S est la cause commune de C et de D). S n\'est pas observé.</p>',
          faire: 'Change C : OUI, puis NON.', action: { bascule: ['C = OUI', 'C = NON'] },
          apres: '<p>C = OUI : D = 0,797 ; C = NON : D = 0,221 (sans preuve : 0,503). C change D en passant par S : le chemin est <b>actif</b>.</p>',
          scene: (S, c) => sceneVoie(S, c, { n: 'C', v: 'D', ch: ['C', 'S', 'D'], etat: 'actif', avant: N4.D, legende: 'S non observé : le chemin C ← S → D est actif', vals: [0.797347, 0.2207530] }) },
        { texte: '<p>Maintenant, S est observé (S = OUI). Change encore C.</p>',
          faire: 'Change C : OUI, puis NON.', action: { bascule: ['C = OUI', 'C = NON'] },
          apres: '<p>D = 0,935 avec C = OUI comme avec C = NON : la cause commune S est connue, C n\'apporte plus rien sur D. Le chemin est <b>bloqué</b> en S.</p><p><b>Divergente : même règle que la série.</b></p>',
          scene: (S, c) => sceneVoie(S, c, { n: 'C', v: 'D', obs: { S: 'OUI' }, ch: ['C', 'S', 'D'], etat: 'bloque', en: 'S', legende: 'S observé : le chemin est bloqué en S', vals: [0.9350199, 0.9350199] }) }
      ],
      q: { p: 'Vérifie avec R que le chemin C ← S → D est actif quand S n\'est pas observé : prépare l\'arbre, pose la preuve C = OUI et calcule la loi de D (sans preuve, P(D = OUI) = 0,503).', r: {
        depart: 'library(gRain)\njonction <- ___\npreuve <- ___\nquerygrain(preuve, nodes = "D")$D',
        choix: [
          ['compile(as.grain(rb))', ['compile(rb)', 'rb doit d\'abord être converti pour gRain avec as.grain, puis compilé.'], ['compile(as.grain(dag))', 'dag est le graphe seul, sans tables : il faut le réseau estimé rb.']],
          ['setEvidence(jonction, nodes = "C", states = "OUI")',
            ['setEvidence(jonction, nodes = "C", states = "NON")', 'La preuve demandée est C = OUI, pas NON.'],
            ['setEvidence(jonction, nodes = "D", states = "OUI")', 'D est la variable qu\'on regarde, pas la preuve : la preuve porte sur C, à l\'autre bout du chemin.']]
        ],
        indices: ['Rappel : compile(as.grain(…)) pour l\'arbre ; setEvidence(jonction, nodes = …, states = …) pour la preuve.'],
        valeurs: [qg('preuve', 'D')],
        ex: 'P(D = OUI | C = OUI) = 0,797 (R : 0.797347), loin de 0,503 : C change D, le chemin C ← S → D est actif quand S n\'est pas observé.' } },
      scene: (S, r) => voie(S, { ch: ['C', 'S', 'D'], obs: { C: 'OUI' }, st: { D: 'actif' }, etat: r.repondu ? 'actif' : null,
        jauges: { D: [N4.D, num(r.R[qg('preuve', 'D')]) ?? (r.repondu ? 0.797347 : N4.D)] }, anim: r.anim && r.repondu }) },

    { titre: 'La connexion convergente',
      cours: [
        { texte: '<p>Troisième cas : H → D ← S, une connexion <b>convergente</b> (rappel : deux causes, un effet commun). D n\'est pas observé. Change H et regarde S.</p>',
          faire: 'Change H : OUI, puis NON.', action: { bascule: ['H = OUI', 'H = NON'] },
          apres: '<p>S = 0,469 avec H = OUI comme avec H = NON, la même valeur que sans preuve. Les deux causes ne se renseignent pas l\'une sur l\'autre : le chemin est <b>bloqué</b> en D, alors que D n\'est pas observé.</p>',
          scene: (S, c) => sceneVoie(S, c, { n: 'H', v: 'S', ch: ['H', 'D', 'S'], etat: 'bloque', en: 'D', avant: N4.S, legende: 'D non observé : le chemin H → D ← S est bloqué', vals: [0.4694, 0.4694] }) },
        { texte: '<p>Maintenant, D est observé (D = OUI). Change encore H.</p>',
          faire: 'Change H : OUI, puis NON.', action: { bascule: ['H = OUI', 'H = NON'] },
          apres: '<p>H = OUI : S = 0,645 ; H = NON : S = 0,892. Une fois l\'effet D connu, une cause renseigne sur l\'autre (l\'observation étonnante du niveau 3) : le chemin est <b>actif</b>.</p><p><b>Convergente : l\'inverse, bloqué si le nœud convergent n\'est pas observé, actif s\'il l\'est.</b></p>',
          scene: (S, c) => sceneVoie(S, c, { n: 'H', v: 'S', obs: { D: 'OUI' }, ch: ['H', 'D', 'S'], etat: 'actif', avant: N4.S_D, legende: 'D observé : le chemin H → D ← S est actif', vals: [0.6445068, 0.8915487] }) }
      ],
      q: { p: 'On observe seulement C (C = OUI). Le chemin H → D ← S est…', colonne: true, o: [
        ['bloqué : D, le nœud convergent, n\'est pas observé', true, 'Une connexion convergente reste bloquée tant que D n\'est pas observé. C n\'est pas sur ce chemin.'],
        ['actif : une variable du réseau est observée', false, 'Ce qui compte, c\'est le nœud convergent D. Observer C ne l\'ouvre pas.'],
        ['actif : l\'arc S → C relie S à l\'observation', false, 'L\'arc S → C n\'est pas sur le chemin H → D ← S. Le chemin s\'ouvre seulement si D est observé.']] },
      scene: (S, r) => voie(S, { ch: ['H', 'D', 'S'], obs: { C: 'OUI' }, etat: r.repondu ? 'bloque' : null, en: 'D',
        legende: r.repondu ? 'D non observé : H → D ← S est bloqué' : 'H → D ← S, avec C observé', anim: r.anim && r.repondu }) },

    { titre: 'Les descendants',
      cours: [
        { texte: '<p>Un nœud convergent s\'ouvre aussi quand un de ses <b>descendants</b> est observé. Ici, D n\'est pas observé, mais son enfant I l\'est (I = OUI).</p>',
          faire: 'Change H : OUI, puis NON.', action: { bascule: ['H = OUI', 'H = NON'] },
          apres: '<p>H = OUI : S = 0,625 ; H = NON : S = 0,830. H change S : le chemin H → D ← S est <b>actif</b>, parce que I, un descendant de D, est observé.</p>',
          scene: (S, c) => sceneVoie(S, c, { n: 'H', v: 'S', obs: { I: 'OUI' }, ch: ['H', 'D', 'S'], etat: 'actif', avant: N4.S_I, legende: 'I, descendant de D, est observé : le chemin est actif', vals: [0.6254386, 0.8302893] }) },
        { texte: H.def('Chemin actif.', 'Soit E l\'ensemble des variables observées. Un chemin entre deux variables est actif si :<br>• tout nœud intermédiaire <b>non convergent</b> (série ou divergente) n\'est pas dans E ;<br>• tout nœud intermédiaire <b>convergent</b> est dans E ou a au moins un descendant dans E.<br>Sinon, il est bloqué.'),
          faire: 'Revois les trois connexions.', action: { bascule: ['Série', 'Divergente', 'Convergente'] },
          apres: ['<p>Série X → Y → Z : actif si Y n\'est pas observé, bloqué s\'il l\'est.</p>', '<p>Divergente X ← Y → Z : la même règle que la série.</p>',
            '<p>Convergente X → Y ← Z : l\'inverse, actif si Y ou un de ses descendants est observé.</p>'],
          scene: (S, c) => troisConnexions(S, c.choix ?? 0) }
      ],
      q: { p: 'Seul Hy est observé (Hy = OUI). Le chemin H → D ← S est…', colonne: true, o: [
        ['actif : Hy est un descendant de D (D → I → Hy)', true, 'Le nœud convergent D a un descendant observé, Hy : le chemin est actif. Dans R : P(S = OUI | Hy) = 0,534, et 0,505 avec H = OUI en plus.'],
        ['bloqué : D n\'est pas observé', false, 'Pour un nœud convergent, un descendant observé suffit : Hy descend de D (D → I → Hy).'],
        ['bloqué : Hy n\'est pas sur le chemin', false, 'Le descendant n\'a pas besoin d\'être sur le chemin : il suffit qu\'il soit observé.']] },
      scene: (S, r) => voie(S, { ch: ['H', 'D', 'S'], obs: { Hy: 'OUI' }, st: r.repondu ? { I: 'desc' } : {}, etat: r.repondu ? 'actif' : null,
        legende: r.repondu ? 'Hy, descendant de D, est observé : le chemin est actif' : 'H → D ← S, avec Hy observé', anim: r.anim && r.repondu }) },

    { titre: 'Le chemin H – C sachant I',
      cours: [
        { texte: '<p>Retour à la mission : le chemin H → D ← S → C, avec I observé. Il a deux nœuds intermédiaires. Pour chacun : convergent ou non ? La condition est-elle remplie ?</p>',
          faire: 'Clique sur D, puis sur S.', action: { clic: ['D', 'S'] },
          apres: '<p>D est convergent (H → D ← S) et non observé, mais son descendant I est observé : condition remplie. S est divergent (D ← S → C) et non observé : condition remplie. Le chemin est <b>actif</b>.</p>',
          scene: (S, c) => sceneHC(S, [...(c.vus || [])]) }
      ],
      q: { p: 'Dans R, P(C = OUI | I = OUI) = 0,735 et P(C = OUI | I = OUI, H = OUI) = 0,600. Que conclure ?', colonne: true, o: [
        ['Sachant I, le chemin H → D ← S → C est actif : H change C', true, 'Les deux conditions sont remplies (D a son descendant I observé, S n\'est pas observé), et R le confirme : 0,735 → 0,600.'],
        ['Il est bloqué : D n\'est pas observé', false, 'I, un descendant de D, est observé : cela suffit à ouvrir le nœud convergent D. Et les deux probabilités diffèrent.'],
        ['On ne peut rien conclure sans observer S', false, 'S n\'a pas besoin d\'être observé : au contraire, l\'observer bloquerait le chemin (S est divergent).']] },
      scene: (S, r) => voie(S, { ch: ['H', 'D', 'S', 'C'], obs: { I: 'OUI', H: r.repondu ? 'OUI' : undefined }, st: { C: 'actif' }, etat: r.repondu ? 'actif' : null,
        jauges: r.repondu ? { C: [N4.C_I, N4.C_IH] } : {}, anim: r.anim && r.repondu }) },

    { titre: 'La d-séparation',
      cours: [
        { texte: H.def('D-séparation.', 'Deux variables sont <b>d-séparées</b> lorsque tous les chemins qui les relient sont bloqués : l\'information ne circule plus entre elles.')
            + '<p>Entre S et Hy, il n\'y a qu\'un chemin : S → D → I → Hy (l\'arc S → C ne mène nulle part). D est observé (D = OUI) ; change S.</p>',
          faire: 'Change S : OUI, puis NON.', action: { bascule: ['S = OUI', 'S = NON'] },
          apres: '<p>Hy = 0,215 avec S = OUI comme avec S = NON : l\'unique chemin est bloqué en D, S et Hy sont <b>d-séparés</b> sachant D. Sans preuve sur D, S change Hy (S = OUI : 0,212 ; S = NON : 0,164) : ils ne le sont pas.</p>',
          scene: (S, c) => sceneVoie(S, c, { n: 'S', v: 'Hy', obs: { D: 'OUI' }, ch: ['S', 'D', 'I', 'Hy'], etat: 'bloque', en: 'D', legende: 'D observé : S et Hy sont d-séparés', vals: [0.2153639, 0.2153639] }) }
      ],
      q: { p: 'On observe I et S. H et C sont-ils d-séparés ?', colonne: true, o: [
        ['oui : leur seul chemin, H → D ← S → C, est bloqué en S, qui est observé', true, 'D (convergent) a son descendant I observé : condition remplie. Mais S (divergent) est observé : le chemin est bloqué. Dans R : P(C = OUI | I, S) = 0,866, avec ou sans H.'],
        ['non : I est observé, donc le chemin est actif', false, 'I ouvre le nœud convergent D, mais le chemin passe aussi par S, divergent et observé : il est bloqué en S.'],
        ['non : H et C sont reliés par un chemin', false, 'Être reliés ne suffit pas : d-séparés veut dire que tous les chemins sont bloqués, et l\'unique chemin l\'est, en S.']] },
      scene: (S, r) => voie(S, { ch: ['H', 'D', 'S', 'C'], obs: { I: 'OUI', S: 'OUI' }, etat: r.repondu ? 'bloque' : null, en: 'S',
        legende: r.repondu ? 'S observé : H et C sont d-séparés' : 'H → D ← S → C, avec I et S observés', anim: r.anim && r.repondu }) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Sachant I, le chemin H → D ← S → C est actif : apprendre qu\'un parent est diabétique change la probabilité de cancer (0,735 → 0,600).'
        + H.cle('<b>chemin actif</b> : l\'information circule ; <b>bloqué</b> sinon. Série X → Y → Z et divergente X ← Y → Z : bloquées si Y est observé. '
          + 'Convergente X → Y ← Z : bloquée sauf si Y ou un de ses descendants est observé. Deux variables sont <b>d-séparées</b> quand tous les chemins qui les relient sont bloqués. '
          + 'Dans R : changer la valeur d\'une preuve avec <code>setEvidence</code> et regarder si <code>querygrain</code> bouge.'),
      scene: (S) => voie(S, { ch: ['H', 'D', 'S', 'C'], obs: { I: 'OUI' }, etat: 'actif', legende: 'Sachant I : H → D ← S → C est actif' }) }
  ]
});


/* =====================================================================
   Niveau 5 · Le maximum a posteriori. Source : session4, cellules 30 à 32 (définition du MAP, « rarement utilisé car souvent
   très coûteux », fonction map d'après B. Mihaljevic, loi jointe a posteriori sachant C = OUI et H = OUI). gRain : à vérifier
   dans webR ; valeurs recalculées par énumération de la loi jointe en R de base :
   P(S, D | C = OUI) : 0.7770476 (OUI, OUI), 0.0540017 (OUI, NON), 0.0202994 (NON, OUI), 0.1486513 (NON, NON).
   P(S, D, I, Hy | C = OUI, H = OUI) : 16 cases (tableau J16 ci-dessous), maximum 0.5582982 en (OUI, OUI, NON, NON) ;
   somme des 8 cases D = OUI = 0.8574903 = P(D = OUI | C, H) ; 1 - 0.5582982 = 0.4417018.
   Pièges : max avec la seule preuve C = 0.556111 ; avec H = NON 0.5559844 ; nodes = c("S", "D") : 0.7801037.
   La source écrit querygrain(preuve, type = 'joint', nodes=) (argument vide, donc tous les nœuds sans preuve) : le jeu
   l'écrit tel quel (vérifié dans webR : S, D, I, Hy). Le texte du warning de map est celui de la source.
   Progression : inférence en rappel (un menu pour la preuve) ; type = "joint" et map nouveaux (menus au mot près).
   ===================================================================== */
const J16 = [[0.0682228, 0.0537994, 0.0997834, 0.5582982], [0.0003435, 0.0002709, 0.0076316, 0.0426995],
  [0.0067677, 0.0053369, 0.0098985, 0.0553833], [0.0006174, 0.0004869, 0.0137162, 0.0767437]];
const LG16 = [['OUI', 'OUI'], ['OUI', 'NON'], ['NON', 'OUI'], ['NON', 'NON']];
const N5 = { map: 0.5582982, D_CH: 0.8574903, SD: [0.7770476, 0.0540017, 0.0202994, 0.1486513] };
const PREUVE5 = 'preuve <- setEvidence(jonction, nodes = c("C", "H"), states = c("OUI", "OUI"))';
const JOINT5 = 'joint_posterior <- querygrain(preuve, type = \'joint\', nodes = )';
const DEB5 = ['library(gRain)', JONC, PREUVE5, JOINT5].join('\n') + '\n';
const MAPFN = (a = 'max(joint)', b = 'dimnames(joint)', c = 'joint[ind_max]') => `map <- function(joint) {
  stopifnot(!is.null(dim(joint)))
  ind_max <- which(sapply(joint, function(v) isTRUE(all.equal(${a}, v))))
  if (length(ind_max) > 1) {
    warning("More than one MAP. Chosing one randomly.")
    oind_max <- ind_max
    ind_max <- sample(ind_max, size = 1)
    stopifnot(ind_max %in% oind_max)
  }
  ind <- arrayInd(ind_max, .dim = dim(joint))
  state <- mapply('[', ${b}, ind)
  prob <- ${c}
  list(state = state, prob = prob)
}`;
const inconnus = (noms, t = '?') => Object.fromEntries(noms.map(n => [n, [t, VIOLET, OBS[n][0], OBS[n][1]]]));
/* les 16 cases de P(S, D, I, Hy | C = OUI, H = OUI) ; o.vals, o.map (surligner le MAP), o.dOui (lignes D = OUI), o.nb, o.bas */
function tuilesSVG(o = {}) {
  let h = T(565, 26, 'P(S, D, I, Hy | C = OUI, H = OUI)', att(17, VIOLET));
  LG16.forEach(([i, hy], j) => { const x = 290 + j * 140 + 67; h += T(x, 50, `I = ${i}`, att(13.5, '#33415f')) + T(x, 67, `Hy = ${hy}`, att(13.5, '#33415f')); });
  LG16.forEach(([s, d], r) => {
    const y = 78 + r * 64;
    h += T(278, y + 34, `S = ${s}, D = ${d}`, att(14.5, '#33415f') + ' text-anchor="end"');
    if (o.dOui && d === 'OUI') h += `<rect x="285" y="${y - 3}" width="566" height="62" rx="12" fill="none" stroke="${ORANGE}" stroke-width="3"/>`;
    LG16.forEach((_, j) => {
      if (o.nb != null && r * 4 + j >= o.nb) return;
      const v = J16[r][j], m = o.map && r === 0 && j === 3, x = 290 + j * 140;
      const fond = m ? VIOLET : o.vals ? `rgba(124,58,237,${(0.06 + 0.45 * Math.sqrt(v / 0.56)).toFixed(2)})` : '#f1f4f9';
      h += `<rect x="${x}" y="${y}" width="134" height="56" rx="9" fill="${fond}" stroke="${m ? ENCRE : '#c3cde0'}" stroke-width="${m ? 3 : 1.5}"/>`
        + T(x + 67, y + 34, o.vals ? virg(v, 4) : '?', `${att(16, m ? '#fff' : ENCRE, 700)} ${D.MONO}`);
    });
  });
  if (o.bas) h += T(565, 372, o.bas[0], att(16, o.bas[1] || VIOLET));
  return `<g>${h}</g>`;
}
async function tuiles(S, anim, o = {}) {
  const g = S.dessine('<g></g>');
  if (!anim) { g.innerHTML = tuilesSVG(o); return; }
  for (let k = 1; k <= 16; k++) { g.innerHTML = tuilesSVG({ ...o, nb: k, bas: null }); await S.pause(70); }
  g.innerHTML = tuilesSVG(o);
}
const CELL = ['aperm(j, c("S", "D"))["OUI", "OUI"]', 'aperm(j, c("S", "D"))["OUI", "NON"]', 'aperm(j, c("S", "D"))["NON", "OUI"]', 'aperm(j, c("S", "D"))["NON", "NON"]'];
function sceneSD(S, c) {
  const p = CELL.map((e, k) => num(c.R[e]) ?? (c.fait ? N5.SD[k] : null));
  S.dessine(reseau({ obs: { C: 'OUI' }, st: { S: 'actif', D: 'actif' }, t: 'translate(0 60) scale(.45)' }));
  S.dessine(grille(400, 90, ['S \\ D', 'D = OUI', 'D = NON'], [['S = OUI', v4(p[0]), v4(p[1])], ['S = NON', v4(p[2]), v4(p[3])]], { cw: 150, lw: 130, ch: 52 }));
  S.dessine(T(615, 66, 'P(S, D | C = OUI)', att(17, VIOLET)));
  if (p[0] != null) S.dessine(`<rect x="534" y="146" width="142" height="46" rx="9" fill="none" stroke="${VIOLET}" stroke-width="3.5"/>`
    + T(615, 290, `somme des 4 cases : ${virg(p.reduce((a, b) => a + b, 0), 4)}`, att(15, '#33415f')));
}
const SCRIPT5 = [
  [-1, '# Déjà écrit'], [-1, LIRE], [-1, GS], [-1, FIT],
  [2, '# 1. La loi jointe a posteriori'], [2, 'library(gRain)'], [2, JONC], [2, PREUVE5], [2, JOINT5],
  [3, '# 2. Le MAP'], [3, 'map <- function(joint) { … }'], [3, 'map(joint_posterior)']
];
function carnet5(r) {
  let a = '';
  if (fait(r, 1)) a += H.champ('MAP', 'l\'état le plus probable des variables inconnues', neuf(r, 1)) + H.champ('4 inconnues', '2^4 = 16 combinaisons', neuf(r, 1));
  if (fait(r, 2)) a += H.champ('Loi jointe a posteriori', 'querygrain(…, type = "joint")', neuf(r, 2));
  let b = '';
  if (fait(r, 3)) b += H.champ('MAP sachant C, H = OUI', 'S = OUI, D = OUI, I = NON, Hy = NON', '') + H.champ('Sa probabilité', '0,558', neuf(r, 3));
  if (fait(r, 4)) b += H.champ('P(D = OUI | C, H = OUI)', '0,857 : les 8 cases D = OUI', neuf(r, 4));
  return (a ? H.env('data', 'La méthode', 'maximum a posteriori', a) : '') + (b ? H.env('paquet', 'Le patient', 'C = OUI, H = OUI', b) : '')
    + (r.i < 1 ? H.vide('Le MAP du patient s\'ajoutera ici.') : '');
}

JEU.niveau('m12-n5', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE3, paquets: ['gRain'] },
  description: 'Le réseau du diabète avec deux preuves (en jaune), puis les 16 combinaisons des variables inconnues et leurs probabilités sachant ces preuves',
  astuce: 'Une case = une combinaison de valeurs de S, D, I et Hy. Plus elle est foncée, plus elle est probable. La case violette est le MAP.',
  panneau: panneauScript(SCRIPT5, carnet5),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le patient a un <b>cancer</b> (C = OUI) et un <b>parent diabétique</b> (H = OUI). On ne sait rien de S, D, I et Hy.
        <p>Quelle est la combinaison de leurs valeurs la plus probable ? Ta mission : trouver ce <b>maximum a posteriori</b> avec R.</p>`,
      scene: (S, r) => construire(S, r.anim, { obs: { C: 'OUI', H: 'OUI' }, st: { S: 'actif', D: 'actif', I: 'actif', Hy: 'actif' }, notes: inconnus(['S', 'D', 'I', 'Hy']) }) },

    { titre: 'Le maximum a posteriori',
      cours: [
        { texte: H.def('Maximum a posteriori (MAP).', 'Une autre forme d\'inférence : trouver l\'<b>état le plus probable de toutes les variables non connues</b>, sachant une ou plusieurs preuves.')
            + '<p>Ici, 4 variables inconnues (S, D, I, Hy), chacune OUI ou NON : il faut comparer toutes leurs combinaisons.</p>',
          faire: 'Compte les combinaisons.', action: { bascule: ['4 inconnues', 'Leurs combinaisons'] },
          apres: '<p>16 combinaisons, donc 16 probabilités à calculer et à comparer. Chaque inconnue de plus double ce nombre : c\'est pourquoi le MAP, souvent très coûteux à calculer, est rarement utilisé en pratique.</p>',
          scene: (S, c) => (c.choix === 1 ? tuiles(S, c.anim, { bas: ['2 × 2 × 2 × 2 = 16 combinaisons de (S, D, I, Hy)'] })
            : S.dessine(reseau({ obs: { C: 'OUI', H: 'OUI' }, st: { S: 'actif', D: 'actif', I: 'actif', Hy: 'actif' }, notes: inconnus(['S', 'D', 'I', 'Hy']) }))) }
      ],
      q: { p: 'Si seule la preuve C = OUI est posée, combien de combinaisons le MAP doit-il comparer ?', colonne: true, o: [
        ['32 = 2^5 : H, S, D, I et Hy sont inconnues', true, 'Cinq variables inconnues, deux valeurs chacune : 2^5 = 32, deux fois plus qu\'avec la preuve H en plus.'],
        ['16 = 2^4', false, 'C\'est le compte avec deux preuves, C et H. Ici H est inconnue aussi : 5 inconnues, 2^5 = 32.'],
        ['64 = 2^6', false, 'C est connue (c\'est la preuve) : il reste 5 inconnues, 2^5 = 32.']] },
      scene: (S, r) => { S.dessine(reseau({ obs: { C: 'OUI' }, st: { S: 'actif', H: 'actif', D: 'actif', I: 'actif', Hy: 'actif' }, notes: inconnus(['S', 'H', 'D', 'I', 'Hy']) }));
        if (r.repondu) S.dessine(T(450, 380, '5 inconnues : 2^5 = 32 combinaisons', att(17, VIOLET))); } },

    { titre: 'La loi jointe a posteriori',
      cours: [
        { texte: '<p><code>querygrain</code> donne aussi la <b>loi jointe</b> de plusieurs nœuds sachant les preuves, avec <code>type = "joint"</code> : la probabilité de chaque combinaison de leurs valeurs. Exemple avec la preuve C = OUI et deux nœuds, S et D.</p><p>Si l\'on laisse <code>nodes = </code> vide, querygrain prend <b>tous les nœuds sans preuve</b>.</p>',
          faire: 'Regarde la loi jointe de S et D.', action: { bascule: ['P(S, D | C = OUI)'] },
          apres: '<p>4 combinaisons, de somme 1. La plus probable : S = OUI et D = OUI, avec 0,777.</p>',
          scene: (S) => sceneSD(S, { R: {}, fait: true }) }
      ],
      q: { p: 'Pour le patient (C = OUI, H = OUI), calcule la loi jointe a posteriori de toutes les variables inconnues.', r: {
        depart: 'library(gRain)\n' + JONC + '\npreuve <- ___\njoint_posterior <- querygrain(preuve, type = ___, nodes = )\njoint_posterior',
        choix: [
          ['setEvidence(jonction, nodes = c("C", "H"), states = c("OUI", "OUI"))', ['setEvidence(jonction, nodes = "C", states = "OUI")', 'Il manque la preuve H = OUI : le patient a aussi un parent diabétique.'],
            ['setEvidence(jonction, nodes = c("C", "H"), states = c("OUI", "NON"))', 'Le patient a un parent diabétique : H = "OUI".']],
          ['\'joint\'', ['joint', 'Sans guillemets, R cherche un objet nommé joint : erreur. Le type est un texte.'], ['\'jointe\'', 'Le type s\'écrit en anglais : \'joint\'.']]
        ],
        indices: ['Rappel pour la preuve : deux nœuds, deux valeurs. Puis querygrain avec le type de loi.', 'type = \'joint\' ; nodes reste vide : querygrain prend alors S, D, I et Hy, les nœuds sans preuve.'],
        valeurs: ['max(joint_posterior)', 'length(joint_posterior)'],
        ex: 'joint_posterior contient 16 probabilités, une par combinaison de (S, D, I, Hy). La plus grande vaut 0,558 (R : 0.5582982).' } },
      scene: (S, r) => tuiles(S, r.anim && r.repondu, { vals: r.repondu, map: r.repondu,
        bas: r.repondu ? [`${num(r.R['length(joint_posterior)']) ?? 16} cases ; la plus grande : ${virg(num(r.R['max(joint_posterior)']) ?? N5.map, 4)}`] : null }) },

    { titre: 'La fonction map',
      cours: [
        { texte: '<p>R n\'a pas de fonction toute faite pour le MAP : on l\'écrit, <code>map(joint)</code>, où <code>joint</code> est la loi jointe a posteriori. Elle avance en quatre temps.</p>',
          faire: 'Suis les quatre temps.', action: { bascule: ['La case du maximum', 'Ses coordonnées', 'Les noms', 'La probabilité'] },
          apres: ['<p><code>ind_max &lt;- which(sapply(joint, function(v) isTRUE(all.equal(max(joint), v))))</code> : <code>sapply</code> passe sur les 16 cases et répond TRUE pour celle qui vaut <code>max(joint)</code> (<code>all.equal</code> compare deux nombres en tolérant les arrondis, <code>isTRUE</code> rend TRUE ou FALSE) ; <code>which</code> donne le numéro de cette case. Si plusieurs cases sont à égalité, la fonction en tire une au hasard (<code>sample</code>).</p>',
            '<p><code>ind &lt;- arrayInd(ind_max, .dim = dim(joint))</code> traduit ce numéro en coordonnées, une par variable : 1 pour la 1re valeur (OUI), 2 pour la 2e (NON).</p>',
            '<p><code>state &lt;- mapply(\'[\', dimnames(joint), ind)</code> prend, pour chaque variable, le nom de la valeur à sa coordonnée.</p>',
            '<p><code>prob &lt;- joint[ind_max]</code> : la probabilité de la case. La fonction rend <code>list(state = state, prob = prob)</code>.</p>'],
          scene: (S, c) => tuiles(S, false, { vals: true, map: c.choix != null, bas: c.choix === 3 ? ['prob : 0,5583'] : c.choix === 2 ? ['state : S = OUI, D = OUI, I = NON, Hy = NON'] : null }) }
      ],
      q: { p: 'Complète la fonction map, puis applique-la au patient.', r: {
        depart: DEB5 + MAPFN('___', '___', '___') + '\nmap(joint_posterior)',
        choix: [
          ['max(joint)', ['min(joint)', 'min donne la combinaison la moins probable ; le MAP cherche la plus probable.'], ['sum(joint)', 'sum(joint) vaut 1 (c\'est une loi de probabilité) : aucune case ne l\'égale, which ne trouve rien.']],
          ['dimnames(joint)', ['dim(joint)', 'dim donne les tailles (2, 2, 2, 2), pas les noms OUI / NON.'], ['names(joint)', 'Les cases n\'ont pas de nom une par une : les noms OUI / NON des variables sont dans dimnames.']],
          ['joint[ind_max]', ['ind_max', 'ind_max est le numéro de la case, pas sa probabilité.'], ['joint', 'joint est tout le tableau des 16 probabilités ; on veut celle de la case ind_max.']]
        ],
        indices: ['La case cherchée vaut le maximum du tableau ; les noms des valeurs sont dans les dimnames ; la probabilité est la case ind_max du tableau.',
          'max(joint), dimnames(joint), joint[ind_max].'],
        valeurs: ['map(joint_posterior)$prob'],
        ex: 'state : S = OUI, D = OUI, I = NON, Hy = NON ; prob = 0,558 (R : 0.5582982).' } },
      scene: (S, r) => tuiles(S, false, { vals: true, map: r.repondu, bas: r.repondu ? ['MAP : S = OUI, D = OUI, I = NON, Hy = NON'] : null }) },

    { titre: 'Lire le MAP',
      cours: [
        { texte: '<p>Le MAP donne une combinaison de <b>toutes</b> les variables inconnues ensemble. Compare avec ce que querygrain donne pour D seul (niveau 3).</p>',
          faire: 'Compare les deux lectures.', action: { bascule: ['Le MAP', 'D = OUI seul'] },
          apres: ['<p>La case S = OUI, D = OUI, I = NON, Hy = NON : 0,558. C\'est la probabilité de ces quatre valeurs <b>en même temps</b>.</p>',
            '<p>Les 8 cases où D = OUI, additionnées : 0,857 = P(D = OUI | C = OUI, H = OUI), la valeur de querygrain au niveau 3.</p>'],
          scene: (S, c) => tuiles(S, false, c.choix === 1 ? { vals: true, dOui: true, bas: ['8 cases D = OUI : 0,0682 + 0,0538 + … = 0,8575', ORANGE] }
            : { vals: true, map: true, bas: ['MAP : 0,5583'] }) }
      ],
      q: { p: 'Le MAP sachant C = OUI et H = OUI est (S, D, I, Hy) = (OUI, OUI, NON, NON), avec 0,558. Que peut-on dire ?', colonne: true, o: [
        ['C\'est la combinaison la plus probable des quatre variables ensemble ; pour D seul, P(D = OUI | C, H) vaut 0,857', true, '0,558 est la probabilité de la combinaison entière ; D = OUI apparaît aussi dans d\'autres combinaisons, d\'où 0,857 pour D seul.'],
        ['Le patient a 0,558 de chances d\'être diabétique', false, 'Non : 0,558 est la probabilité de la combinaison entière (S, D, I, Hy). Pour D seul, c\'est querygrain sur D : 0,857.'],
        ['Ces quatre valeurs sont certaines', false, 'Le MAP est la combinaison la plus probable, pas une certitude : il reste 0,442 pour les 15 autres combinaisons.']] },
      scene: (S, r) => tuiles(S, false, { vals: true, map: true, dOui: r.repondu, bas: r.repondu ? ['MAP 0,5583 ; D = OUI (8 cases) 0,8575'] : null }) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Le patient (C = OUI, H = OUI) a pour MAP S = OUI, D = OUI, I = NON, Hy = NON, de probabilité 0,558.'
        + H.cle('<b>MAP</b> : l\'état le plus probable de toutes les variables non connues sachant les preuves ; coûteux (2^k combinaisons pour k inconnues), donc rarement utilisé. '
          + 'Dans R : <code>joint_posterior &lt;- querygrain(preuve, type = "joint", nodes = c("S", "D", "I", "Hy"))</code>, puis sa fonction <code>map</code> : '
          + '<code>max</code>, <code>which</code>, <code>arrayInd</code>, <code>mapply(\'[\', dimnames(joint), ind)</code>, <code>joint[ind_max]</code>. '
          + 'La probabilité du MAP (0,558) porte sur la combinaison entière, pas sur une variable seule (P(D = OUI | C, H) = 0,857).'),
      scene: (S) => S.dessine(reseau({ obs: { C: 'OUI', H: 'OUI' }, st: { S: 'actif', D: 'actif', I: 'actif', Hy: 'actif' },
        notes: { S: ['OUI', VIOLET, OBS.S[0], OBS.S[1]], D: ['OUI', VIOLET, OBS.D[0], OBS.D[1]], I: ['NON', VIOLET, OBS.I[0], OBS.I[1]], Hy: ['NON', VIOLET, OBS.Hy[0], OBS.Hy[1]] } })) }
  ]
});

})();
