/* Monde 8 · Graphe de connaissance — cours 8 : construire un DAG à partir des données. Niveaux m8-n1 à m8-n4.
   Source : sessionChapitre3.ipynb (« Chapitre 3 : Graphe de connaissance et réseau bayésien », étapes 1 et 2, sorties texte
   et graphiques plot(graphe), plot(dag), plot(dag_hc)), données Diabete_dataset.rds (ancien dossier).
   Page de cours correspondante : projet campus, cours/08-graphe-de-connaissance.md (sections 1 à 9).
   R : tous les extraits en R de base (readRDS, summary, str, matrix, indepTest, combn, apply, p.adjust, sous-échantillons,
   updateAretes, trios, updateArc) ont été exécutés avec Rscript 4.6.1 sur Diabete_dataset.rds (lecture seule) : sorties identiques
   au notebook. bnlearn n'est pas installé : les sorties de ci.test, conv_vars (nbr) et les graphes de gs / hc / whitelist sont
   recopiés du notebook et signalés. Contrôle : les 60 p-valeurs de ci.test(test = "x2") ont été recalculées en R de base
   (khi-deux de Pearson sommé sur les deux groupes de la variable de conditionnement, 2 ddl, puis Bonferroni) : identiques au notebook.
   Écart signalé (niveau 4, étape « Orienter I − Hy ») : la page de cours (section 7.2) dit que les données ne tranchent pas pour I − Hy ;
   or Hy → I créerait la connexion convergente D → I ← Hy alors que D et Hy sont dépendantes : I → Hy est imposé, comme le
   montrent le graphique du notebook (exercice d'orientation) et gs(diabete). Seul C − S reste libre (gs le laisse sans direction). */
(() => {
const { D, H } = JEU;

/* =====================================================================
   Aides communes aux quatre niveaux : le graphe des six variables, sa matrice d'adjacence, les états successifs
   ===================================================================== */
const TEAL = '#0e7490', BLEU = '#2554c7', VERT = '#157347', ROUGE = '#b42318', ENCRE = '#1b2440', GRIS = '#9aa6bd', PALE = '#c3cde0';
const NOMS = ['C', 'D', 'H', 'Hy', 'I', 'S'];
/* même disposition que plot(graphe) dans le notebook : S en haut, I et Hy à droite, H en bas, D et C à gauche */
const POS = { S: [215, 46], I: [354, 126], Hy: [354, 286], H: [215, 366], D: [76, 286], C: [76, 126] };
const RN = 25;
const cle = (u, v) => NOMS.indexOf(u) < NOMS.indexOf(v) ? `${u}-${v}` : `${v}-${u}`;
const PAIRES = [];                       // les 15 paires, dans l'ordre de combn(noms_variables, 2)
NOMS.forEach((u, i) => NOMS.slice(i + 1).forEach(v => PAIRES.push([u, v])));

/* matrices d'adjacence : { 'U-V': 0 | 1 } = case ligne U, colonne V */
const mat = f => { const m = {}; NOMS.forEach(u => NOMS.forEach(v => { m[`${u}-${v}`] = u === v ? 0 : f(u, v); })); return m; };
const retire = (m, l) => { const n = { ...m }; l.forEach(([u, v]) => { n[`${u}-${v}`] = 0; n[`${v}-${u}`] = 0; }); return n; };
const oriente = (m, l) => { const n = { ...m }; l.forEach(([u, v]) => { n[`${u}-${v}`] = 1; n[`${v}-${u}`] = 0; }); return n; };
const VIDE = mat(() => 0);
const MUN = (() => { const m = {}; NOMS.forEach(u => NOMS.forEach(v => { m[`${u}-${v}`] = 1; })); return m; })();   // avant diag(aretes) <- 0
const M0 = mat(() => 1);                                                    // graphe complet
const INDEP = [['C', 'H'], ['H', 'Hy'], ['H', 'I'], ['H', 'S']];             // paires_indep
const M1 = retire(M0, INDEP);                                               // 11 arêtes
const CINDEP = [['C', 'D', 'S'], ['C', 'Hy', 'D'], ['C', 'I', 'D'], ['D', 'Hy', 'I'], ['Hy', 'S', 'D'], ['I', 'S', 'D']];  // une variable témoin par arête
const M1b = retire(M1, [['I', 'S']]);                                       // S − I retirée à la main (S ⊥⊥ I | D)
const M2 = retire(M1, CINDEP);                                              // squelette : 5 arêtes
const M3 = oriente(M2, [['H', 'D'], ['S', 'D']]);                           // connexion convergente
const M3b = oriente(M3, [['D', 'I']]);
const M4 = oriente(M3b, [['I', 'Hy']]);                                     // = gs(diabete) : C − S sans direction
const M5 = oriente(M4, [['S', 'C']]);                                       // = gs(diabete, whitelist S → C) : DAG du monde 9
const MHC = oriente(VIDE, [['D', 'S'], ['D', 'H'], ['H', 'S'], ['S', 'C'], ['D', 'I'], ['I', 'Hy']]);  // hc(diabete), graphique du notebook
const FANT1 = INDEP.map(([u, v]) => cle(u, v));
const FANT2 = [...FANT1, ...CINDEP.map(([u, v]) => cle(u, v))];

/* p-valeurs corrigées (Bonferroni, 15 tests), dans l'ordre de PAIRES — vérifiées avec Rscript */
const PM = { 'C-D': 0, 'C-H': 1, 'C-Hy': 7.778431e-05, 'C-I': 6.313353e-48, 'C-S': 0, 'D-H': 1.300401e-17, 'D-Hy': 1.745104e-11, 'D-I': 9.809899e-147,
  'D-S': 0, 'H-Hy': 1, 'H-I': 1, 'H-S': 1, 'Hy-I': 7.214548e-185, 'Hy-S': 9.891434e-09, 'I-S': 1.347456e-94 };
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻' };
function fp(x) {
  if (x >= 0.001) return String(+x.toPrecision(3)).replace('.', ',');
  const [m, e] = x.toExponential(1).split('e');
  return m.replace('.', ',') + '·10' + String(+e).split('').map(c => SUP[c]).join('');
}
const lp = x => x === 0 ? 'p ≈ 0' : 'p = ' + fp(x);

/* étiquette arrondie posée sur une arête */
function etiquette(x, y, t, c = ENCRE, fond = '#fff') {
  const w = [...t].length * 7.3 + 16;
  return `<g><rect x="${x - w / 2}" y="${y - 11}" width="${w}" height="22" rx="11" fill="${fond}" stroke="${c}" stroke-width="1.6"/>${D.txt(x, y + 4.5, t, `font-size="12.5" font-weight="800" fill="${c}"`)}</g>`;
}
const LT = { 'C-Hy': 0.3, 'D-I': 0.7, 'H-S': 0.65 };   // les trois grandes diagonales se croisent au centre : étiquettes décalées
const milieu = k => { const [u, v] = k.split('-'), t = LT[k] ?? 0.5, a = POS[u], b = POS[v]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };

/* le graphe, tiré de la matrice m : arête si (U,V) et (V,U) valent 1, arc U → V si seul (U,V) vaut 1.
   o = { fantomes: [arêtes retirées, en pointillé], labels: { 'U-V': texte | {t, c} }, surligne: [arêtes], couleurs: { 'U-V': c },
         noeuds: { X: 'halo' | 'obs' | 'obsHalo' | 'eteint' }, seuls: [nœuds visibles], cles: data-k sur nœuds et arêtes } */
function graphe(m, o = {}) {
  const fant = o.fantomes || [], lab = o.labels || {}, surl = o.surligne || [], nds = o.noeuds || {}, coul = o.couleurs || {};
  let halos = '', liens = '', etiq = '', nh = '';
  PAIRES.forEach(([u, v]) => {
    const k = `${u}-${v}`, a = m[k], b = m[`${v}-${u}`], pa = POS[u], pb = POS[v], c = coul[k] || ENCRE;
    let t;
    if (a && b) t = APD.arc(pa, pb, { r: RN, couleur: c, ep: 3 });
    else if (a) t = APD.arc(pa, pb, { r: RN, oriente: true, couleur: c, ep: 3 });
    else if (b) t = APD.arc(pb, pa, { r: RN, oriente: true, couleur: c, ep: 3 });
    else if (fant.includes(k)) t = APD.arc(pa, pb, { r: RN, couleur: PALE, ep: 2.5, pointille: true });
    else return;
    if (surl.includes(k)) halos += `<path d="M${pa[0]} ${pa[1]}L${pb[0]} ${pb[1]}" stroke="#ffd84d" stroke-width="14" stroke-linecap="round" opacity=".8"/>`;
    const zone = o.cles ? `<path class="m8-z" d="M${pa[0]} ${pa[1]}L${pb[0]} ${pb[1]}" stroke="#f59e0b" stroke-width="20" stroke-linecap="round"/>` : '';
    liens += `<g${o.cles ? ` data-k="e-${k}"` : ''}>${zone}${t}</g>`;
  });
  Object.entries(lab).forEach(([k, t]) => { const [x, y] = milieu(k), obj = typeof t === 'object'; etiq += etiquette(x, y, obj ? t.t : t, obj ? t.c : ENCRE); });
  NOMS.filter(n => !o.seuls || o.seuls.includes(n)).forEach(n => {
    const [x, y] = POS[n], e = nds[n];
    nh += (e === 'halo' || e === 'obsHalo' ? `<circle cx="${x}" cy="${y}" r="${RN + 9}" fill="#ffd84d" opacity=".75"/>` : '')
      + APD.noeud(x, y, n, { r: RN, k: o.cles ? 'n-' + n : '', fond: e === 'obs' || e === 'obsHalo' ? '#cbd5e1' : e === 'eteint' ? '#f4f7fc' : '#fff', couleur: e === 'eteint' ? GRIS : TEAL });
  });
  return `<g>${halos}${liens}${etiq}${nh}</g>`;
}

/* la matrice d'adjacence, à droite du graphe. o = { cellules: [cases encadrées], flash: [cases en jaune], titre, cles, ligne } */
const MX = 548, MY = 52, MC = 40;
function matrice(m, o = {}) {
  const hl = o.cellules || [], fl = o.flash || [];
  let h = D.txt(MX + 20 + 3.5 * MC, MY - 16, o.titre ?? 'aretes', `font-size="15" font-weight="800" fill="${ENCRE}" ${D.MONO}`);
  NOMS.forEach((n, j) => { h += D.txt(MX + MC + j * MC + MC / 2, MY + 26, n, `font-size="15" font-weight="800" fill="${TEAL}"`); });
  NOMS.forEach((n, i) => {
    if (o.ligne === n) h += `<rect x="${MX}" y="${MY + MC + i * MC}" width="${7 * MC}" height="${MC}" rx="8" fill="#ffd84d" opacity=".45"/>`;
    h += D.txt(MX + MC / 2, MY + MC + i * MC + 26, n, `font-size="15" font-weight="800" fill="${TEAL}"`);
  });
  NOMS.forEach((u, i) => NOMS.forEach((v, j) => {
    const k = `${u}-${v}`, val = m[k], x = MX + MC + j * MC + 2, y = MY + MC + i * MC + 2, diag = u === v, enc = hl.includes(k);
    const fond = fl.includes(k) ? '#ffd84d' : diag ? '#e5e9f2' : val ? '#cdeaf0' : '#fff';
    const bord = enc ? '#f59e0b' : diag ? '#d6deee' : val ? TEAL : PALE;
    h += `<g${o.cles && !diag ? ` data-k="c-${k}"` : ''}><rect class="cadre" x="${x}" y="${y}" width="${MC - 4}" height="${MC - 4}" rx="6" fill="${fond}" stroke="${bord}" stroke-width="${enc ? 4 : 1.6}"/>`
      + D.txt(x + (MC - 4) / 2, y + 24, val, `font-size="16" font-weight="800" fill="${val ? TEAL : GRIS}" ${D.MONO}`) + '</g>';
  }));
  h += D.txt(MX + 20 + 3.5 * MC, MY + 7 * MC + 26, 'case (ligne U, colonne V) = 1 : lien de U vers V', 'font-size="13" fill="#55607a"');
  return `<g>${h}</g>`;
}
const plan = (m, o = {}) => graphe(m, o) + matrice(m, o);

/* petit film : une suite d'images SVG ; sans animation, on pose la dernière */
const fr = (svg, ms = 450) => ({ svg, ms });
async function film(S, images, anim) {
  const g = S.dessine(`<g>${(anim ? images[0] : images[images.length - 1]).svg}</g>`);
  if (!anim) return g;
  for (let i = 1; i < images.length; i++) { await S.pause(images[i - 1].ms); g.innerHTML = images[i].svg; }
  return g;
}
const CONS = { x: 440, y: 22, w: 445 };
const console8 = (lignes, o = {}) => APD.console({ ...CONS, taille: 13, titre: 'Console R', ...o, lignes });

/* sorties R exactes (Rscript 4.6.1) */
const R_STR = [`'data.frame':\t10000 obs. of  6 variables:`, ' $ C : Factor w/ 2 levels "OUI","NON": 1 1 1 2 1 1 2 1 2 2 ...', ' $ D : Factor w/ 2 levels "OUI","NON": 1 1 1 2 1 1 2 1 2 2 ...',
  ' $ H : Factor w/ 2 levels "OUI","NON": 2 2 2 2 2 2 2 2 2 2 ...', ' $ Hy: Factor w/ 2 levels "OUI","NON": 2 2 2 2 1 2 2 2 2 2 ...',
  ' $ I : Factor w/ 2 levels "OUI","NON": 1 2 2 2 2 2 1 1 2 2 ...', ' $ S : Factor w/ 2 levels "OUI","NON": 1 1 1 2 1 1 2 1 2 2 ...'];
const R_SUMMARY = ['   C          D          H          Hy         I          S       ', ' OUI:4889   OUI:5025   OUI: 547   OUI:1861   OUI: 846   OUI:4694  ', ' NON:5111   NON:4975   NON:9453   NON:8139   NON:9154   NON:5306  '];
const R_M0 = ['   C D H Hy I S', 'C  0 1 1  1 1 1', 'D  1 0 1  1 1 1', 'H  1 1 0  1 1 1', 'Hy 1 1 1  0 1 1', 'I  1 1 1  1 0 1', 'S  1 1 1  1 1 0'];
const R_M1 = ['   C D H Hy I S', 'C  0 1 0  1 1 1', 'D  1 0 1  1 1 1', 'H  0 1 0  0 0 0', 'Hy 1 1 0  0 1 1', 'I  1 1 0  1 0 1', 'S  1 1 0  1 1 0'];
const R_M3 = ['   C D H Hy I S', 'C  0 0 0  0 0 1', 'D  0 0 0  0 1 0', 'H  0 1 0  0 0 0', 'Hy 0 0 0  0 1 0', 'I  0 1 0  1 0 0', 'S  1 1 0  0 0 0'];
const R_PAIRES = ['     [,1] [,2] [,3] [,4] [,5] [,6] [,7] [,8] [,9] [,10] [,11] [,12] [,13] [,14]',
  '[1,] "C"  "C"  "C"  "C"  "C"  "D"  "D"  "D"  "D"  "H"   "H"   "H"   "Hy"  "Hy" ', '[2,] "D"  "H"  "Hy" "I"  "S"  "H"  "Hy" "I"  "S"  "Hy"  "I"   "S"   "I"   "S"  ',
  '     [,15]', '[1,] "I"  ', '[2,] "S"  '];
const R_BRUTES = [' [1]  0.000000e+00  2.882329e-01  5.185621e-06  4.208902e-49  0.000000e+00', ' [6]  8.669337e-19  1.163403e-12 6.539933e-148  0.000000e+00  5.192839e-01',
  '[11]  7.611912e-02  7.418503e-01 4.809699e-186  6.594289e-10  8.983040e-96'];
const R_CORR = [' [1]  0.000000e+00  1.000000e+00  7.778431e-05  6.313353e-48  0.000000e+00', ' [6]  1.300401e-17  1.745104e-11 9.809899e-147  0.000000e+00  1.000000e+00',
  '[11]  1.000000e+00  1.000000e+00 7.214548e-185  9.891434e-09  1.347456e-94'];
const R_INDEP = ['     [,1] [,2] [,3] [,4]', '[1,] "C"  "H"  "H"  "H" ', '[2,] "H"  "Hy" "I"  "S" '];
const R_TRIOS15 = ['     [,1] [,2] [,3] [,4]', '[1,] "I"  "I"  "I"  "I" ', '[2,] "S"  "S"  "S"  "S" ', '[3,] "C"  "D"  "H"  "Hy"'];
const C_INDEPTEST = ['indepTest <- function(X, Y, dataset) {', '  expected <- stats::chisq.test(dataset[, X], dataset[, Y])$expected', '  n <- nrow(dataset)',
  '  if ((n >= 50) && (all(expected > 5) == TRUE)) {', '    stats::chisq.test(dataset[, X], dataset[, Y])$p.value', '  } else {', '    stats::fisher.test(dataset[, X], dataset[, Y])$p.value', '  }', '}'];
const C_CITEST = 'bnlearn::ci.test(x = "S", y = "I", z = "D", data = diabete, test = "x2")$p.value';
const C_ADJ2 = ['p.adjust(c(indepTest("S", "I", diabete),', `           ${C_CITEST}),`, '         "bonferroni")'];
const C_UPDATEARC = ['updateArc <- function(U, V, adj_mat, update.with = 0) {', '  adj_mat[cbind(U, V)] <- update.with', '  # si l\'arc u -> v existe, l\'arc v -> u n\'existe pas', '  adj_mat[cbind(V, U)] <- 1 - update.with', '  return(adj_mat)', '}'];

/* le dossier : ce qu'on sait, étape après étape */
const vu = (r, k) => r.i > k || (r.i === k && r.repondu);
const neuf = (r, k) => r.i === k && r.repondu ? 'new' : '';

JEU.css(`
.m8-z{stroke-opacity:0}
.cible:hover .m8-z,.cible:focus-visible .m8-z{stroke-opacity:.22}
.lecon ol{margin:4px 0 6px;padding-left:22px}
`);

/* =====================================================================
   Niveau 1 · Le graphe complet — pourquoi un graphe, DAG, les données, noms des variables, graphe complet (15 arêtes),
   matrice d'adjacence (ligne → colonne, arête / arc, diagonale), matrix / diag, empty.graph et amat.
   Chapitre 3, introduction, étapes 1 et 2 (cellules 0 à 12).
   ===================================================================== */
const VARS = [['C', 'avoir un cancer'], ['D', 'être diabétique'], ['H', 'au moins un parent diabétique'], ['Hy', 'non décrite dans le dossier'],
  ['I', 'liée au type de diabète'], ['S', 'non décrite dans le dossier']];
const OUI = { C: 4889, D: 5025, H: 547, Hy: 1861, I: 846, S: 4694 };
const MINI = [
  { k: 'g-dag', nom: 'graphe 1', arcs: [['X', 'Y'], ['Y', 'Z'], ['X', 'Z']], oriente: true, verdict: 'DAG', c: VERT },
  { k: 'g-cycle', nom: 'graphe 2', arcs: [['X', 'Y'], ['Y', 'Z'], ['Z', 'X']], oriente: true, verdict: 'cycle X → Y → Z → X', c: ROUGE },
  { k: 'g-nonor', nom: 'graphe 3', arcs: [['X', 'Y'], ['Y', 'Z'], ['Z', 'X']], oriente: false, verdict: 'liens sans direction', c: ROUGE }
];
function minis(S, r) {
  let h = '';
  MINI.forEach((g, i) => {
    const x0 = 30 + i * 290, P = { X: [x0 + 60, 130], Y: [x0 + 200, 130], Z: [x0 + 130, 255] };
    h += `<g data-k="${g.k}"><rect class="cadre" x="${x0}" y="30" width="260" height="340" rx="18" fill="${r.repondu && i === 0 ? '#e3f6ec' : '#fff'}" stroke="#d6deee" stroke-width="2"/>`
      + D.txt(x0 + 130, 68, g.nom, `font-size="17" font-weight="800" fill="${ENCRE}"`)
      + g.arcs.map(([a, b]) => APD.arc(P[a], P[b], { r: 26, oriente: g.oriente, couleur: ENCRE, ep: 3 })).join('')
      + ['X', 'Y', 'Z'].map(n => APD.noeud(P[n][0], P[n][1], n, { r: 26, couleur: TEAL })).join('')
      + (r.repondu ? D.txt(x0 + 130, 330, g.verdict, `font-size="15" font-weight="800" fill="${g.c}"`) : '') + '</g>';
  });
  S.dessine(`<g>${h}</g>`);
}
const compteur = n => D.txt(650, 190, `${n}`, `font-size="64" font-weight="900" fill="${TEAL}"`) + D.txt(650, 230, n > 1 ? 'arêtes' : 'arête', `font-size="20" font-weight="800" fill="${ENCRE}"`);
function filmComplet() {
  const f = [fr(graphe(VIDE) + compteur(0), 300)];
  let m = VIDE;
  PAIRES.forEach(([u, v], i) => { m = { ...m, [`${u}-${v}`]: 1, [`${v}-${u}`]: 1 }; f.push(fr(graphe(m, { surligne: [`${u}-${v}`] }) + compteur(i + 1), 260)); });
  f.push(fr(graphe(M0) + compteur(15), 0));
  return f;
}
function dos1(r) {
  let d = H.champ('Fichier', 'Diabete_dataset.rds');
  if (vu(r, 3)) d += H.champ('Patients', '10 000', neuf(r, 3)) + H.champ('Variables', '6 facteurs OUI / NON', neuf(r, 3));
  if (vu(r, 4)) d += H.champ('noms_variables', 'C D H Hy I S', neuf(r, 4));
  let g = '';
  if (vu(r, 2)) g += H.champ('Objectif', 'un DAG (orienté, sans cycle)', neuf(r, 2));
  if (vu(r, 5)) g += H.champ('Départ', 'graphe complet : 15 arêtes', neuf(r, 5));
  if (vu(r, 6)) g += H.champ('Matrice d\'adjacence', 'case (U, V) = 1 : lien U → V', neuf(r, 6));
  if (vu(r, 7)) g += H.champ('Arête / arc', 'deux 1 symétriques / un seul 1', neuf(r, 7));
  if (vu(r, 8)) g += H.champ('Diagonale', '0', neuf(r, 8));
  if (vu(r, 10)) g += H.champ('Dans bnlearn', 'amat(graphe) &lt;- aretes', neuf(r, 10));
  return H.env('data', 'Les données', 'le diabète', d) + (g ? H.env('paquet', 'Le graphe', 'ce qu\'on construit', g) : H.vide('Le graphe se construira ici.'));
}

JEU.niveau('m8-n1', {
  titre: 'Le graphe complet',
  notions: 'pourquoi un graphe, DAG, variables, arêtes, matrice d\'adjacence',
  panneauTitre: 'Le dossier',
  description: 'Les six variables du diabète, le graphe où tout est relié à tout, et sa matrice d\'adjacence',
  astuce: 'Lis « Le cours » avant de répondre. Le graphe (à gauche) et sa matrice (à droite) disent toujours la même chose. Flèches ← → pour avancer ou reculer.',
  panneau: dos1,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le cours donne un fichier de <b>10 000 patients</b>. Pour chacun, six variables valent OUI ou NON : C, D, H, Hy, I et S. Certaines dépendent les unes des autres : lesquelles ?
        <p>Plutôt que de lire des dizaines de tests un par un, on va <b>dessiner un graphe</b> : un nœud par variable, un lien quand deux variables dépendent l'une de l'autre.
        Ta mission sur ce monde : <b>construire ce graphe à partir des données</b>, test après test, puis orienter ses liens. Il servira au monde 9, les réseaux bayésiens.</p>
        <p>Ce premier niveau pose le point de départ : les données, le graphe complet et sa matrice d'adjacence.</p>`,
      async scene(S, r) {
        const carte = `<g><rect x="470" y="40" width="400" height="320" rx="18" fill="#fff" stroke="#d6deee" stroke-width="2"/>`
          + D.txt(670, 76, '10 000 patients · 6 variables OUI / NON', `font-size="16" font-weight="800" fill="${ENCRE}"`)
          + VARS.map(([n, t], i) => D.txt(500, 124 + i * 38, n, `font-size="17" font-weight="800" fill="${TEAL}" text-anchor="start"`)
            + D.txt(550, 124 + i * 38, t, `font-size="15" fill="${ENCRE}" text-anchor="start"`)).join('') + '</g>';
        const images = NOMS.map((n, i) => fr(graphe(VIDE, { seuls: NOMS.slice(0, i + 1), noeuds: { [n]: 'halo' } }) + carte, 280));
        images.push(fr(graphe(VIDE) + carte + D.bulle(215, 186, 'Quels liens ?', { taille: 16 }), 0));
        await film(S, images, r.anim);
      } },

    { titre: 'Pourquoi un graphe', source: 'Chapitre 3 · introduction',
      texte: 'Six variables, c\'est déjà quinze paires à comparer.',
      lecon: `<p>Quand le nombre de variables augmente, les <b>tests d'indépendance</b> (monde 6) deviennent vite difficiles à interpréter : il faut multiplier les comparaisons entre paires ou groupes de variables.</p>`
        + H.def('Graphe de connaissance probabiliste :', 'un dessin où chaque <b>nœud</b> est une variable et chaque <b>lien</b> une relation de dépendance. Il montre d\'un coup les dépendances et les indépendances, en tenant compte de <b>toutes les variables à la fois</b>.')
        + `<p>Plutôt que d'étudier séparément de nombreux tests, on lit la structure globale. Les <b>réseaux bayésiens</b> (monde 9) reposent sur ce type de graphe.</p>`,
      q: { p: 'Pourquoi le cours passe-t-il à un graphe ?', colonne: true, o: [
        ['Il résume en un seul dessin les dépendances entre toutes les variables', true, 'C\'est l\'idée du chapitre : au lieu d\'empiler les tests paire par paire, on lit d\'un coup qui dépend de qui, en tenant compte de toutes les variables.'],
        ['Il remplace les tests : plus besoin de p-valeurs', false, 'Non : le graphe se construit justement avec des tests (niveau 2). Il en résume les résultats, il ne les remplace pas.'],
        ['Il prouve quelle variable cause quelle autre', false, 'Un lien représente une dépendance, pas une cause. Le graphe dit qui dépend de qui.']] },
      scene(S, r) {
        let h = '';
        PAIRES.forEach(([u, v], i) => {
          const x = 30 + (i % 3) * 122, y = 34 + Math.floor(i / 3) * 68;
          h += `<g transform="translate(${x} ${y})"><rect width="110" height="54" rx="9" fill="#fff" stroke="${PALE}" stroke-width="2"/>`
            + D.txt(55, 23, `${u} et ${v}`, `font-size="14" font-weight="800" fill="${ENCRE}"`) + D.txt(55, 43, 'test : p = ?', 'font-size="12" fill="#55607a"') + '</g>';
        });
        h += D.fleche(404, 205, 456, 205, { couleur: TEAL, ep: 4 });
        h += `<g transform="translate(468 0)">${graphe(M0, { noeuds: r.repondu ? { C: 'halo', D: 'halo', H: 'halo', Hy: 'halo', I: 'halo', S: 'halo' } : {} })}</g>`;
        S.dessine(`<g>${h}</g>`);
      } },

    { titre: 'Un DAG', source: 'Chapitre 3 · étape 2',
      texte: 'Le graphe qu\'on va construire a un nom précis.',
      lecon: H.def('DAG (Directed Acyclic Graph, graphe orienté acyclique) :', 'des nœuds reliés par des <b>arcs orientés</b> (des flèches), <b>sans cycle</b> : en suivant les flèches, on ne peut jamais revenir à son point de départ.')
        + '<p>Chaque nœud est une variable ; chaque arc, une relation de dépendance. C\'est sur ce type de graphe que reposent les réseaux bayésiens (monde 9).</p>',
      q: { p: 'Lequel de ces trois graphes est un DAG ? (tu peux cliquer dessus)', colonne: true, o: [
        ['Le graphe 1 : X → Y, Y → Z et X → Z', true, 'Tous ses liens sont des flèches, et aucun chemin fléché ne revient à son départ : de Z, on ne repart nulle part. C\'est un DAG.', 'g-dag'],
        ['Le graphe 2 : X → Y → Z → X', false, 'En suivant les flèches X → Y → Z → X, on revient en X : c\'est un cycle. Un DAG est acyclique.', 'g-cycle'],
        ['Le graphe 3 : X − Y − Z − X, sans flèches', false, 'Ses liens n\'ont pas de direction : ce ne sont pas des arcs. Un DAG est orienté.', 'g-nonor']] },
      scene: minis },

    { titre: 'Les données', source: 'Chapitre 3 · étape 1',
      texte: 'On charge le fichier du cours et on le résume.',
      lecon: APD.r(["diabete <- readRDS('./Diabete_dataset.rds')", 'str(diabete)'], R_STR) + APD.r('summary(diabete)', R_SUMMARY)
        + `<p><b>readRDS</b> lit un fichier R (.rds). Le tableau a <b>10 000 lignes</b> (les patients) et <b>6 colonnes</b>. Chaque variable est un <b>facteur</b> (variable qualitative) à deux <b>modalités</b> (levels) : OUI et NON. summary compte les patients de chaque modalité.</p>
        <p>Le notebook ne donne pas de dictionnaire des variables. Ses questions (monde 9) permettent d'en lire trois : <b>D</b> être diabétique, <b>C</b> avoir un cancer, <b>H</b> avoir au moins un parent diabétique ; <b>I</b> est mise en rapport avec le type de diabète. Hy et S ne sont pas décrites.</p>`,
      q: { p: 'D\'après summary, combien de patients ont au moins un parent diabétique ?', o: [
        ['547', true, 'Colonne H, ligne OUI : 547 patients sur 10 000. C\'est une modalité rare.'],
        ['9 453', false, '9 453 est sur la ligne NON de la colonne H : ce sont les patients sans parent diabétique.'],
        ['5 025', false, '5 025 est dans la colonne D : c\'est le nombre de patients diabétiques, pas de ceux qui ont un parent diabétique (H).']] },
      scene(S, r) {
        S.dessine(APD.console({ x: 30, y: 20, w: 840, lignes: ["> diabete <- readRDS('./Diabete_dataset.rds')", '> summary(diabete)', ...R_SUMMARY] }));
        let h = D.txt(40, 206, 'Patients à OUI, sur 10 000', `font-size="14" font-weight="800" fill="#55607a" text-anchor="start"`);
        NOMS.forEach((n, i) => {
          const x = 140 + i * 125, hh = OUI[n] / 10000 * 260, vise = r.repondu && n === 'H';
          h += `<rect x="${x - 30}" y="${358 - hh}" width="60" height="${hh}" rx="5" fill="${vise ? '#ffd84d' : '#cdeaf0'}" stroke="${vise ? '#b45309' : TEAL}" stroke-width="2"/>`
            + D.txt(x, 350 - hh, String(OUI[n]), `font-size="14" font-weight="800" fill="${ENCRE}"`) + D.txt(x, 382, n, `font-size="16" font-weight="800" fill="${TEAL}"`);
        });
        if (r.repondu) h += '<rect x="234" y="117" width="74" height="22" rx="5" fill="none" stroke="#f59e0b" stroke-width="3"/>';
        S.dessine(`<g><path d="M60 358H860" stroke="#55607a" stroke-width="2"/>${h}</g>`);
      } },

    { titre: 'Les variables dans R', source: 'Chapitre 3 · étape 2',
      texte: 'Le notebook range le nombre et les noms des variables dans deux objets.',
      lecon: APD.r(['nb_variables <- ncol(diabete)', 'nb_variables'], '[1] 6') + APD.r(['noms_variables <- names(diabete)', 'noms_variables'], '[1] "C"  "D"  "H"  "Hy" "I"  "S" ')
        + '<p><b>ncol</b> donne le nombre de colonnes ; <b>names</b>, les noms des colonnes d\'un data.frame. Chaque variable deviendra un <b>nœud</b> du graphe.</p>',
      q: { p: 'Tape l\'appel R qui donne les noms des variables de diabete.', saisie: {
        verifier: APD.codeR(['names(diabete)', 'colnames(diabete)'], 'Une fonction d\'un seul argument, le data.frame, qui renvoie les noms de ses colonnes.'),
        aide: 'un appel R, par exemple ncol(diabete)', essai: 'names(diabete)',
        ex: 'names(diabete) renvoie "C" "D" "H" "Hy" "I" "S" : les six nœuds du graphe. (colnames(diabete) donne la même chose.)' } },
      async scene(S, r) {
        S.dessine(graphe(VIDE, { noeuds: r.repondu ? { C: 'halo', D: 'halo', H: 'halo', Hy: 'halo', I: 'halo', S: 'halo' } : {} }));
        await APD.taper(S, { ...CONS, taille: 13, lignes: ['> nb_variables <- ncol(diabete)', '> nb_variables', '[1] 6', ...(r.repondu ? ['> noms_variables <- names(diabete)', '> noms_variables', '[1] "C"  "D"  "H"  "Hy" "I"  "S" '] : [])] }, r.anim);
      } },

    { titre: 'Le graphe complet', source: 'Chapitre 3 · étape 2',
      texte: 'Comment savoir quels liens dessiner ? Le cours part de l\'extrême.',
      lecon: '<p><b>La stratégie :</b> on part d\'un graphe où <b>tout est relié à tout</b>, puis on <b>retire</b> les liens que les données contredisent.</p>'
        + H.def('Arête :', 'un lien <b>sans direction</b> entre deux variables, noté X − Y.') + H.def('Arc :', 'un lien <b>orienté</b>, noté X → Y.')
        + '<p>Dans le <b>graphe complet</b>, il y a une arête pour <b>chaque paire</b> de variables : chaque variable est reliée aux 5 autres (à gauche, les 5 arêtes de S).</p>',
      q: { p: 'Combien d\'arêtes compte le graphe complet à 6 variables ?', saisie: {
        verifier: APD.nombre(15, 0, 'Chaque variable a 5 arêtes, mais chaque arête relie deux variables : ne la compte pas deux fois.'), aide: 'un nombre entier', essai: '15',
        ex: '6 × 5 = 30 bouts d\'arêtes, et chaque arête a deux bouts : 30 / 2 = 15. C\'est le nombre de paires de variables.' } },
      async scene(S, r) {
        if (!r.repondu) { S.dessine(graphe(mat((u, v) => u === 'S' || v === 'S' ? 1 : 0), { noeuds: { S: 'halo' } }) + D.txt(650, 200, 'S : 5 arêtes', `font-size="24" font-weight="800" fill="${TEAL}"`)); return; }
        await film(S, filmComplet(), r.anim);
      } },

    { titre: 'La matrice d\'adjacence', source: 'Chapitre 3 · étape 2',
      texte: 'Pour que R manipule le graphe, on l\'écrit sous forme de tableau.',
      lecon: H.def('Matrice d\'adjacence :', 'un tableau carré, une ligne et une colonne par variable. La case (ligne U, colonne V) vaut <b>1</b> s\'il y a un lien <b>de U vers V</b>, <b>0</b> sinon.')
        + '<p>On la lit toujours <b>ligne → colonne</b>. Le graphe et sa matrice disent exactement la même chose : à droite, la matrice du graphe complet.</p>',
      q: { p: 'Quelle case dit s\'il y a un lien de D vers I ? (clique-la dans la matrice)', o: [
        ['Ligne D, colonne I', true, 'On lit ligne → colonne : de D (la ligne) vers I (la colonne). Elle vaut 1 : dans le graphe complet, D est relié à I.', 'c-D-I'],
        ['Ligne I, colonne D', false, 'Cette case dit s\'il y a un lien de I vers D. On lit toujours de la ligne vers la colonne.', 'c-I-D'],
        ['Ligne D, colonne D', false, 'Cette case parlerait d\'un lien de D vers D lui-même : elle ne dit rien de I.']] },
      scene(S, r) { S.dessine(plan(M0, { cles: !r.repondu, cellules: r.repondu ? ['D-I'] : [], surligne: r.repondu ? ['D-I'] : [] })); } },

    { titre: 'Arête ou arc ?', source: 'Chapitre 3 · étape 2',
      texte: 'La matrice sait aussi dire dans quel sens va un lien.',
      lecon: '<ul><li>Une <b>arête</b> X − Y (sans direction) s\'écrit avec <b>deux 1 symétriques</b> : case (X, Y) = 1 et case (Y, X) = 1.</li>'
        + '<li>Un <b>arc</b> X → Y s\'écrit avec un <b>1 en (X, Y)</b> et un <b>0 en (Y, X)</b>.</li></ul>'
        + '<p>C\'est ainsi qu\'on orientera le graphe au niveau 4 : en mettant à 0 l\'une des deux cases.</p>',
      q: { p: 'Dans la matrice, la case (H, C) vaut 1 et la case (C, H) vaut 0. Que représente-t-on ?', o: [
        ['L\'arc H → C', true, 'Ligne H, colonne C : un lien de H vers C. Le retour (C, H) vaut 0 : il n\'y a pas de lien de C vers H. C\'est un arc.'],
        ['L\'arc C → H', false, 'Il faudrait un 1 en (C, H), ligne C, colonne H. Ici, c\'est (H, C) qui vaut 1 : le lien part de H.'],
        ['L\'arête C − H', false, 'Une arête demande deux 1 symétriques. Avec un seul 1, le lien a un sens : c\'est un arc.']] },
      async scene(S, r) {
        const m = oriente(M0, [['H', 'C']]);
        const avant = graphe(M0, { surligne: ['C-H'] }) + matrice(m, { cellules: ['H-C', 'C-H'] });
        await film(S, [fr(avant, 700), fr(graphe(m, { surligne: ['C-H'], labels: { 'C-H': { t: 'H → C', c: BLEU } } }) + matrice(m, { cellules: ['H-C', 'C-H'] }), 0)].slice(0, r.repondu ? 2 : 1), r.anim && r.repondu);
      } },

    { titre: 'La matrice dans R', source: 'Chapitre 3 · étape 2',
      texte: 'Le notebook fabrique la matrice du graphe complet en quatre lignes.',
      lecon: APD.r(['aretes <- matrix(data = 1, nrow = nb_variables, ncol = nb_variables)', 'colnames(aretes) <- noms_variables', 'rownames(aretes) <- noms_variables', 'diag(aretes) <- 0', 'aretes'], R_M0)
        + '<p><b>matrix(data = 1, nrow, ncol)</b> remplit toutes les cases avec 1. <b>colnames</b> et <b>rownames</b> nomment les colonnes et les lignes. <b>diag(aretes) &lt;- 0</b> remplace la diagonale par des 0.</p>',
      q: { p: 'Pourquoi met-on la diagonale à 0 ?', colonne: true, o: [
        ['Une variable ne s\'influence pas elle-même : pas de lien de X vers X', true, 'C\'est le commentaire du notebook. La case (D, D) parlerait d\'un lien de D vers D : il n\'existe pas.'],
        ['Pour retirer les paires indépendantes', false, 'Les paires indépendantes seront retirées au niveau 2, après des tests. La diagonale ne contient aucune paire : seulement chaque variable face à elle-même.'],
        ['Parce qu\'une arête s\'écrit avec deux 1 symétriques', false, 'La symétrie concerne les cases (U, V) et (V, U), de part et d\'autre de la diagonale. Elle ne dit rien des cases de la diagonale elle-même.']] },
      async scene(S, r) {
        const code = ['> aretes <- matrix(data=1, nrow=nb_variables, ncol=nb_variables)', '> colnames(aretes) <- noms_variables', '> rownames(aretes) <- noms_variables', '> diag(aretes) <- 0', '> aretes', ...R_M0];
        S.dessine(APD.console({ x: 14, y: 30, w: 518, taille: 12, lignes: code }));
        const diag = NOMS.map(n => `${n}-${n}`);
        await film(S, [fr(matrice(MUN, { cellules: diag }), 700), fr(matrice(M0, { flash: diag }), 0)].slice(0, r.repondu ? 2 : 1), r.anim && r.repondu);
      } },

    { titre: 'À toi : la matrice de départ', source: 'Chapitre 3 · étape 2',
      texte: 'Le moment d\'écrire toi-même l\'appel R.',
      lecon: '<p>Rappel du monde 1 : <b>matrix(data, nrow, ncol)</b> fabrique une matrice de <b>nrow</b> lignes et <b>ncol</b> colonnes ; une seule valeur dans <b>data</b> est recopiée dans toutes les cases. Les arguments se donnent par leur nom (data = …) ou dans cet ordre.</p>',
      q: { p: 'Tape l\'appel qui crée une matrice de 6 lignes et 6 colonnes remplie de 1.', saisie: {
        verifier: APD.codeR(['matrix(data = 1, nrow = 6, ncol = 6)', 'matrix(1, 6, 6)', 'matrix(1, nrow = 6, ncol = 6)', 'matrix(data = 1, nrow = nb_variables, ncol = nb_variables)',
          'matrix(1, nb_variables, nb_variables)', 'matrix(1, nrow = nb_variables, ncol = nb_variables)'], 'matrix(data = valeur, nrow = nombre de lignes, ncol = nombre de colonnes).'),
        aide: 'un appel R', essai: 'matrix(data = 1, nrow = 6, ncol = 6)',
        ex: 'matrix(data = 1, nrow = 6, ncol = 6), ou matrix(1, 6, 6). Le notebook écrit nrow = nb_variables, qui vaut 6. Il reste ensuite à nommer lignes et colonnes, et à mettre la diagonale à 0.' } },
      async scene(S, r) {
        S.dessine(graphe(VIDE));
        if (!r.repondu) { S.dessine(matrice(VIDE, { titre: 'matrix(… ?)' })); return; }
        const images = []; let m = { ...VIDE };
        NOMS.forEach(u => { NOMS.forEach(v => { m[`${u}-${v}`] = 1; }); images.push(fr(matrice({ ...m }, { titre: 'matrix(data = 1, nrow = 6, ncol = 6)', ligne: u }), 260)); });
        images.push(fr(matrice(MUN, { titre: 'matrix(data = 1, nrow = 6, ncol = 6)' }), 0));
        await film(S, images, r.anim);
      } },

    { titre: 'Le graphe dans bnlearn', source: 'Chapitre 3 · étape 2',
      texte: 'Il reste à donner cette matrice à un vrai objet « graphe ».',
      lecon: APD.r(['library(bnlearn)', 'graphe <- bnlearn::empty.graph(noms_variables)', 'bnlearn::amat(graphe) <- aretes', 'plot(graphe)'])
        + '<p>Le package <b>bnlearn</b> (bayesian network learning) manipule ces graphes. <b>bnlearn::</b> devant une fonction veut dire « la fonction de ce package ».</p>'
        + '<ul><li><b>empty.graph(noms_variables)</b> crée un graphe avec un nœud par variable et <b>aucun lien</b>.</li>'
        + '<li><b>amat(graphe) &lt;- aretes</b> donne au graphe sa matrice d\'adjacence (adjacency matrix) : il devient complètement connecté.</li>'
        + '<li><b>plot(graphe)</b> le dessine.</li></ul><p>bnlearn n\'est pas installé sur cette machine : le dessin reprend celui du notebook.</p>',
      q: { p: 'Que fait bnlearn::amat(graphe) &lt;- aretes ?', colonne: true, o: [
        ['Il donne au graphe la matrice aretes : le graphe vide devient complet', true, 'Le graphe prend les liens écrits dans la matrice. Toutes les cases hors diagonale valent 1 : chaque paire est reliée.'],
        ['Il crée la matrice aretes à partir du graphe', false, 'C\'est l\'inverse : la matrice existe déjà (étapes précédentes), et la flèche &lt;- l\'affecte au graphe.'],
        ['Il dessine le graphe', false, 'Le dessin, c\'est plot(graphe). amat(graphe) &lt;- aretes change les liens du graphe sans rien afficher.']] },
      async scene(S, r) {
        S.dessine(console8(['> library(bnlearn)', '> graphe <- bnlearn::empty.graph(noms_variables)', '> bnlearn::amat(graphe) <- aretes', '> plot(graphe)', '# dessin du notebook'], { taille: 12 }));
        await film(S, [fr(graphe(VIDE), 600), fr(graphe(M0), 0)].slice(0, r.repondu ? 2 : 1), r.anim && r.repondu);
      } },

    { titre: 'Quelles arêtes garder ?', source: 'Chapitre 3 · étape 2',
      texte: 'Le notebook pose alors la question qui occupe tout le monde 8.',
      lecon: '<p>« Chaque arête représente une relation de dépendance entre deux variables. » Le graphe complet suppose donc que <b>tout dépend de tout</b>. Ce n\'est qu\'un point de départ : aucun test n\'a encore été fait.</p>'
        + '<p><b>Question du cours : comment savoir quels liens il faut conserver ?</b> On retirera les arêtes des paires <b>indépendantes</b>, puis celles des paires indépendantes <b>sachant une troisième variable</b> (niveau 2). On <b>orientera</b> enfin les arêtes restantes (niveaux 3 et 4).</p>',
      q: { p: 'Dans le graphe complet, l\'arête D − I prouve-t-elle que D et I sont dépendantes ?', colonne: true, o: [
        ['Non : on n\'a encore rien testé, toutes les paires sont reliées par principe', true, 'Le graphe complet relie tout à tout avant le moindre test. Les arêtes qui resteront après les tests seront, elles, appuyées par les données.'],
        ['Oui : une arête représente une dépendance', false, 'Une arête représente une dépendance supposée. Dans le graphe complet, elle a été posée par principe, sans test : il faut la vérifier.'],
        ['Oui, puisque amat(graphe) &lt;- aretes l\'a validée', false, 'amat recopie la matrice telle qu\'on l\'a écrite (tout à 1). Il ne fait aucun test sur les données.']] },
      scene(S, r) { S.dessine(plan(M0, { surligne: ['D-I'], labels: { 'D-I': r.repondu ? { t: 'à tester', c: BLEU } : '?' } })); } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Le point de départ est posé : six nœuds, quinze arêtes, une matrice.'
        + H.cle('un <b>DAG</b> est un graphe orienté sans cycle ; chaque nœud est une variable, chaque lien une dépendance. On part du <b>graphe complet</b> (une arête par paire : 15 pour 6 variables) et de sa <b>matrice d\'adjacence</b> : case (U, V) = 1 s\'il y a un lien de U vers V, diagonale à 0. '
          + 'Une <b>arête</b> X − Y = deux 1 symétriques ; un <b>arc</b> X → Y = 1 en (X, Y) et 0 en (Y, X). Dans R : <code>matrix</code>, <code>diag</code>, puis <code>bnlearn::amat(graphe) &lt;- aretes</code>.'),
      scene(S) { S.dessine(plan(M0)); } }
  ]
});

/* =====================================================================
   Niveau 2 · Couper les arêtes — règle (non significatif → arête retirée), indepTest (khi-deux ou Fisher), combn / apply,
   correction de Bonferroni (p.adjust), paires_indep, updateAretes, piège du non-rejet, sous-échantillons selon D,
   indépendance conditionnelle, ci.test, correction des deux tests, les 60 triplets, conditionnement sur plusieurs variables.
   Chapitre 3, étape 2 (cellules 13 à 40). Sorties de ci.test recopiées du notebook (bnlearn absent), recalculées en R de base.
   ===================================================================== */
function filmMarginal() {
  const f = []; let m = M0; const fant = [], lab = {};
  PAIRES.forEach(([u, v]) => {
    const k = `${u}-${v}`, p = PM[k], ind = p > 0.05, cases = [k, `${v}-${u}`];
    f.push(fr(plan(m, { surligne: [k], labels: { ...lab, [k]: { t: lp(p), c: ind ? ROUGE : VERT } }, fantomes: [...fant], cellules: cases }), ind ? 800 : 330));
    if (ind) { m = retire(m, [[u, v]]); fant.push(k); lab[k] = { t: lp(p), c: GRIS }; f.push(fr(plan(m, { labels: { ...lab }, fantomes: [...fant], flash: cases }), 600)); }
  });
  f.push(fr(plan(M1, { labels: lab, fantomes: fant }), 0));
  return f;
}
const LAB1 = Object.fromEntries(FANT1.map(k => [k, { t: 'p = 1', c: GRIS }]));
function filmConditionnel() {
  const f = []; let m = M1b; const fant = [...FANT1, 'I-S'], lab = { 'I-S': { t: '| D : p = 1', c: GRIS } };
  f.push(fr(plan(m, { fantomes: [...fant], labels: { ...lab } }), 500));
  CINDEP.filter(([u, v]) => cle(u, v) !== 'I-S').forEach(([u, v, z]) => {
    const k = cle(u, v), cases = [`${u}-${v}`, `${v}-${u}`], t = `| ${z} : p = 1`;
    f.push(fr(plan(m, { fantomes: [...fant], labels: { ...lab, [k]: { t, c: ROUGE } }, surligne: [k], noeuds: { [z]: 'obsHalo' }, cellules: cases }), 950));
    m = retire(m, [[u, v]]); fant.push(k); lab[k] = { t, c: GRIS };
    f.push(fr(plan(m, { fantomes: [...fant], labels: { ...lab }, flash: cases }), 550));
  });
  f.push(fr(plan(M2, { fantomes: fant, labels: lab }), 0));
  return f;
}
const LAB2 = { 'C-D': { t: '| S', c: GRIS }, 'C-Hy': { t: '| D', c: GRIS }, 'C-I': { t: '| D', c: GRIS }, 'D-Hy': { t: '| I', c: GRIS }, 'Hy-S': { t: '| D', c: GRIS }, 'I-S': { t: '| D', c: GRIS } };
function groupe(x, titre, n, p, note, coupe) {
  const A = [x + 52, 210], B = [x + 158, 210];
  return `<g><rect x="${x}" y="40" width="210" height="320" rx="18" fill="#fff" stroke="#d6deee" stroke-width="2"/>`
    + D.txt(x + 105, 76, titre, `font-size="19" font-weight="800" fill="${TEAL}"`) + D.txt(x + 105, 100, n, 'font-size="14" fill="#33415f"')
    + APD.arc(A, B, { r: 24, couleur: coupe ? PALE : ENCRE, ep: coupe ? 2.5 : 3, pointille: coupe })
    + APD.noeud(A[0], A[1], 'S', { r: 24, couleur: TEAL }) + APD.noeud(B[0], B[1], 'I', { r: 24, couleur: TEAL })
    + etiquette(x + 105, 160, 'p = ' + p, coupe ? ROUGE : ENCRE) + (note ? D.txt(x + 105, 270, note, 'font-size="13" fill="#55607a"') : '')
    + (coupe ? D.txt(x + 105, 318, 'pas de lien', `font-size="17" font-weight="800" fill="${ROUGE}"`) : '') + '</g>';
}
function dos2(r) {
  const n = vu(r, 13) ? 5 : vu(r, 10) ? 10 : vu(r, 6) ? 11 : 15;
  let g = H.champ('Arêtes restantes', `${n}`, [6, 10, 13].includes(r.i) && r.repondu ? 'new' : '') + H.champ('Seuil', 'α = 0,05');
  let a = '';
  if (vu(r, 6)) INDEP.forEach(([u, v]) => { a += H.champ(`${u} − ${v}`, 'p corrigée = 1', neuf(r, 6)); });
  let c = '';
  if (vu(r, 10)) c += H.champ('S − I sachant D', vu(r, 12) ? 'p corrigée = 0,688' : 'S ⊥⊥ I | D', neuf(r, 10) || neuf(r, 12));
  if (vu(r, 13)) CINDEP.filter(([u, v]) => cle(u, v) !== 'I-S').forEach(([u, v, z]) => { c += H.champ(`${u} − ${v} sachant ${z}`, 'p corrigée = 1', neuf(r, 13)); });
  let o = '';
  if (vu(r, 3)) o += H.champ('Test d\'une paire', 'indepTest(X, Y, dataset)', neuf(r, 3));
  if (vu(r, 5)) o += H.champ('Correction', 'p.adjust(p, "bonferroni")', neuf(r, 5));
  if (vu(r, 11)) o += H.champ('Test sachant z', 'ci.test(x, y, z, data, test = "x2")', neuf(r, 11));
  return H.env('data', 'Le graphe', 'ce qui reste', g) + (a ? H.env('paquet', 'Retirées : indépendance', 'paires_indep', a) : '')
    + (c ? H.env('trame', 'Retirées : sachant une 3e', 'indépendance conditionnelle', c) : '') + (o ? H.env('appli', 'Les outils R', '', o) : '')
    + (r.i < 6 ? H.vide('Les arêtes retirées s\'ajouteront ici.') : '');
}

JEU.niveau('m8-n2', {
  titre: 'Couper les arêtes',
  notions: 'indépendance (khi-deux par paires), indépendance conditionnelle (ci.test), correction des p-valeurs',
  panneauTitre: 'Le dossier',
  large: true,
  description: 'Les 15 arêtes du graphe complet, testées une à une : celles que les données contredisent s\'effacent',
  astuce: 'Chaque arête retirée reste en pointillé avec sa p-valeur ; la matrice suit le graphe. Le dossier garde la liste des arêtes retirées.',
  panneau: dos2,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le graphe complet relie les six variables deux à deux : 15 arêtes, posées sans aucune preuve. Ta mission : <b>couper toutes les arêtes que les données contredisent</b>.
        <p>D'abord celles des paires de variables <b>indépendantes</b>. Puis celles des paires qui ne sont liées <b>qu'à travers une troisième variable</b>. À la fin, il ne restera que les liens solides.</p>`,
      async scene(S, r) { await film(S, [fr(plan(VIDE), 300), fr(plan(M0), 0)], r.anim); } },

    { titre: 'La règle', source: 'Chapitre 3 · étape 2',
      texte: 'Pour décider si une arête reste, on fait un test.',
      lecon: '<p>Rappel du monde 6 : un <b>test d\'indépendance</b> entre deux variables qualitatives X et Y oppose</p>'
        + APD.f('H<sub>0</sub> : X et Y indépendantes') + APD.f('H<sub>1</sub> : X et Y dépendantes')
        + H.def('Règle du cours :', 'si le test entre X et Y <b>n\'est pas significatif</b> (p-valeur &gt; α), on considère X et Y comme indépendantes et on <b>retire l\'arête X − Y</b>. S\'il est significatif, l\'arête reste.')
        + '<p>Dans tout le chapitre, α = 0,05.</p>',
      q: { p: 'Le test d\'indépendance entre deux variables donne p = 0,74, au risque α = 5 %. Que devient leur arête ?', colonne: true, o: [
        ['On la retire : on ne peut pas rejeter l\'indépendance', true, '0,74 &gt; 0,05 : le test n\'est pas significatif, on ne rejette pas H₀. La règle dit alors de considérer les deux variables comme indépendantes et de retirer l\'arête.'],
        ['On la garde : les variables sont dépendantes', false, 'Pour conclure « dépendantes », il faudrait rejeter H₀, donc p ≤ 0,05. Avec 0,74, on ne rejette pas.'],
        ['On l\'oriente', false, 'L\'orientation viendra plus tard (niveaux 3 et 4), et seulement pour les arêtes qui restent. Ici, la seule question est : garder ou retirer.']] },
      scene(S, r) {
        const X = [200, 220], Y = [700, 220], coupe = r.repondu;
        S.dessine(`<g>${APD.arc(X, Y, { r: 44, couleur: coupe ? PALE : ENCRE, ep: coupe ? 3 : 5, pointille: coupe })}
          ${APD.noeud(X[0], X[1], 'X', { r: 44, couleur: TEAL, taille: 22 })}${APD.noeud(Y[0], Y[1], 'Y', { r: 44, couleur: TEAL, taille: 22 })}
          <rect x="310" y="50" width="280" height="104" rx="14" fill="#fff" stroke="#d6deee" stroke-width="2"/>
          ${D.txt(450, 82, 'H₀ : X et Y indépendantes', `font-size="16" font-weight="800" fill="${ENCRE}"`)}${D.txt(450, 108, 'H₁ : X et Y dépendantes', `font-size="16" font-weight="800" fill="${ENCRE}"`)}
          ${D.txt(450, 136, 'α = 0,05', 'font-size="15" fill="#55607a"')}
          ${etiquette(450, 220, 'p = 0,74', coupe ? ROUGE : ENCRE)}${coupe ? APD.tampon(450, 330, 'ARÊTE RETIRÉE', ROUGE) : ''}</g>`);
      } },

    { titre: 'Khi-deux ou Fisher', source: 'Chapitre 3 · étape 2',
      texte: 'Le notebook écrit une fonction qui choisit le bon test du monde 6 et renvoie sa p-valeur.',
      lecon: APD.r(C_INDEPTEST)
        + '<p>Le notebook laisse trois blancs dans cette fonction ; ils sont remplis ici d\'après le monde 6 : le <b>khi-deux</b> (chisq.test) demande un effectif total <b>n ≥ 50</b> et des <b>effectifs attendus</b> (sous indépendance) <b>tous supérieurs à 5</b>. Sinon, on fait le <b>test exact de Fisher</b> (fisher.test).</p>'
        + '<p><b>$expected</b> récupère les effectifs attendus, <b>$p.value</b> la p-valeur.</p>',
      q: { p: 'Dans le tableau croisé de deux variables, un effectif attendu vaut 3,7. Quel test indepTest fait-elle ?', o: [
        ['Le test exact de Fisher', true, 'Un effectif attendu n\'est pas supérieur à 5 : la condition all(expected &gt; 5) est fausse, la fonction passe dans le else et appelle fisher.test.'],
        ['Le khi-deux', false, 'Le khi-deux demande tous les effectifs attendus supérieurs à 5. Avec 3,7, la condition est fausse.'],
        ['Aucun : la fonction s\'arrête', false, 'La fonction a prévu ce cas : c\'est le else, qui fait le test exact de Fisher.']] },
      scene(S, r) {
        const non = r.repondu;
        const boite = (x, y, w, h, t, c = ENCRE, fond = '#fff', ep = 2) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="12" fill="${fond}" stroke="${c}" stroke-width="${ep}"/>`
          + [].concat(t).map((l, i, a) => D.txt(x, y + 6 + (i - (a.length - 1) / 2) * 21, l, `font-size="15" font-weight="700" fill="${c}"`)).join('');
        S.dessine(`<g>${boite(450, 48, 330, 44, 'indepTest(X, Y, dataset)', TEAL, '#e2f7f4')}${D.fleche(450, 70, 450, 118)}
          ${boite(450, 160, 480, 72, ['n ≥ 50 et tous les effectifs', 'attendus > 5 ?'])}
          ${D.fleche(330, 196, 240, 262, { label: 'oui' })}${D.fleche(570, 196, 660, 262, { label: 'non', couleur: non ? ROUGE : ENCRE })}
          ${boite(230, 300, 300, 66, ['khi-deux', 'chisq.test(…)$p.value'], VERT, '#e3f6ec')}
          ${boite(670, 300, 300, 66, ['test exact de Fisher', 'fisher.test(…)$p.value'], non ? ROUGE : BLEU, non ? '#fdebea' : '#e9f0ff', non ? 4 : 2)}
          ${non ? D.txt(670, 366, 'effectif attendu 3,7 : pas > 5', `font-size="14" font-weight="800" fill="${ROUGE}"`) : ''}</g>`);
      } },

    { titre: 'Un premier test', source: 'Chapitre 3 · étape 2',
      texte: 'Essayons la fonction sur la paire S, I.',
      lecon: APD.r('indepTest("S", "I", diabete)', '[1] 8.98304e-96')
        + '<p>R écrit <b>8.98304e-96</b> pour 8,98 × 10<sup>−96</sup> : un nombre minuscule. La p-valeur est très inférieure à 0,05 : on rejette l\'indépendance, <b>S et I sont très nettement dépendantes</b>. L\'arête S − I reste, pour l\'instant.</p>',
      q: { p: 'Tape l\'appel qui teste l\'indépendance de C et H sur tout le jeu de données.', saisie: {
        verifier: APD.codeR(['indepTest("C", "H", diabete)', 'indepTest("H", "C", diabete)', 'indepTest(X = "C", Y = "H", dataset = diabete)'], 'Même fonction que pour S et I : indepTest(variable 1, variable 2, données), les noms entre guillemets.'),
        aide: 'un appel R', essai: 'indepTest("C", "H", diabete)',
        ex: 'R répond [1] 0.2882329 : 0,288 &gt; 0,05, le test n\'est pas significatif. C et H sont candidates à l\'indépendance… il reste à corriger les p-valeurs (plus loin).' } },
      async scene(S, r) {
        S.dessine(graphe(M0, { surligne: r.repondu ? ['I-S', 'C-H'] : ['I-S'], labels: { 'I-S': 'p = 9,0·10⁻⁹⁶', ...(r.repondu ? { 'C-H': 'p = 0,288' } : {}) } }));
        await APD.taper(S, { ...CONS, taille: 13, lignes: ['> indepTest("S", "I", diabete)', '[1] 8.98304e-96', ...(r.repondu ? ['> indepTest("C", "H", diabete)', '[1] 0.2882329'] : [])] }, r.anim);
      } },

    { titre: 'Les 15 paires', source: 'Chapitre 3 · étape 2',
      texte: 'Une paire ne suffit pas : il faut tester les quinze.',
      lecon: APD.r(['paires <- combn(noms_variables, 2)', 'p_valeurs <- apply(paires, 2, function(x) indepTest(x[1], x[2], diabete))', 'p_valeurs'], R_BRUTES)
        + '<p><b>combn(noms_variables, 2)</b> forme toutes les paires de variables : une matrice de 2 lignes et 15 colonnes, une colonne par paire (C et D, C et H, …, I et S).</p>'
        + '<p><b>apply(paires, 2, f)</b> applique la fonction f à <b>chaque colonne</b> de paires (1 voudrait dire : chaque ligne). Ici, x est une colonne : x[1] et x[2] sont les deux variables de la paire.</p>',
      q: { p: 'Dans apply(paires, 2, …), que veut dire le 2 ?', colonne: true, o: [
        ['La fonction est appliquée à chaque colonne, donc à chaque paire', true, 'apply parcourt les 15 colonnes de paires : 15 appels à indepTest, 15 p-valeurs.'],
        ['Chaque test porte sur 2 variables', false, 'C\'est vrai, mais ce n\'est pas le rôle de ce 2. Le deuxième argument d\'apply dit dans quel sens parcourir la matrice : 1 les lignes, 2 les colonnes.'],
        ['On ne teste qu\'une paire sur deux', false, 'apply ne saute rien : le 2 désigne les colonnes. Les 15 paires sont toutes testées.']] },
      async scene(S, r) {
        await APD.taper(S, { x: 20, y: 12, w: 860, taille: 12, lignes: ['> paires <- combn(noms_variables, 2)', '> paires', ...R_PAIRES,
          '> p_valeurs <- apply(paires, 2, function(x) indepTest(x[1], x[2], diabete))', '> p_valeurs', ...R_BRUTES] }, r.anim);
      } },

    { titre: 'Corriger les p-valeurs', source: 'Chapitre 3 · étape 2',
      texte: 'Quinze tests d\'un coup : le monde 7 a prévenu du danger.',
      lecon: '<p>Comme plusieurs tests ont été réalisés, les chances d\'obtenir un <b>faux positif</b> ont augmenté (monde 7). Ici, un faux positif, c\'est déclarer deux variables dépendantes à tort, donc <b>garder une arête à tort</b>. Il faut corriger les p-valeurs.</p>'
        + '<p><b>Bonferroni</b> (monde 7) multiplie chaque p-valeur par le nombre de tests, ici 15, sans dépasser 1 :</p>'
        + APD.r(['p_valeurs <- p.adjust(p_valeurs, "bonferroni")', 'p_valeurs'], R_CORR)
        + '<p>Par exemple, la 3e : 5,19 × 10<sup>−6</sup> × 15 = 7,78 × 10<sup>−5</sup>. La 2e : 0,288 × 15 = 4,3, ramenée à 1.</p>',
      q: { p: 'Tape l\'appel qui corrige le vecteur p_valeurs par la méthode de Bonferroni.', saisie: {
        verifier: APD.codeR(['p.adjust(p_valeurs, "bonferroni")', 'p.adjust(p_valeurs, method = "bonferroni")', 'p.adjust(p = p_valeurs, method = "bonferroni")'], 'La fonction du monde 7 : p.adjust(vecteur de p-valeurs, "nom de la méthode").'),
        aide: 'un appel R', essai: 'p.adjust(p_valeurs, "bonferroni")',
        ex: 'p.adjust(p_valeurs, "bonferroni") renvoie les 15 p-valeurs corrigées ; le notebook les range de nouveau dans p_valeurs.' } },
      async scene(S, r) {
        await APD.taper(S, { x: 20, y: 30, w: 860, taille: 13, lignes: ['> p_valeurs        # avant correction', ...R_BRUTES,
          ...(r.repondu ? ['> p_valeurs <- p.adjust(p_valeurs, "bonferroni")', '> p_valeurs        # après correction', ...R_CORR] : [])] }, r.anim);
      } },

    { titre: 'Quelles arêtes tombent ?', source: 'Chapitre 3 · étape 2',
      texte: 'On compare chaque p-valeur corrigée au seuil α = 0,05.',
      lecon: APD.r(['alpha <- 0.05', 'paires_indep <- paires[, p_valeurs > alpha]', 'paires_indep'], R_INDEP)
        + '<p><b>paires[, p_valeurs &gt; alpha]</b> garde les colonnes (les paires) dont la p-valeur corrigée dépasse α : celles dont on ne rejette pas l\'indépendance. Il y en a quatre : C et H, H et Hy, H et I, H et S.</p>',
      q: { p: 'La 3e p-valeur corrigée, celle de la paire (C, Hy), vaut 7.778431e-05. Que devient l\'arête C − Hy ?', colonne: true, o: [
        ['Elle reste : 7,8 × 10⁻⁵ &lt; 0,05, C et Hy sont dépendantes', true, 'Le test est significatif : on rejette l\'indépendance. C − Hy n\'est d\'ailleurs pas dans paires_indep. Regarde les 15 tests défiler : seules 4 arêtes tombent.'],
        ['Elle tombe : 7,78 est plus grand que 0,05', false, 'Attention à l\'écriture de R : 7.778431e-05 veut dire 7,78 × 10⁻⁵ = 0,0000778, bien plus petit que 0,05.'],
        ['Elle tombe : la correction a augmenté sa p-valeur', false, 'La correction l\'a bien augmentée (de 5,2 × 10⁻⁶ à 7,8 × 10⁻⁵), mais elle reste très inférieure à 0,05 : l\'arête reste.']] },
      anim: true,
      async scene(S, r) {
        if (!r.repondu) { S.dessine(plan(M0, { surligne: ['C-Hy'], labels: { 'C-Hy': { t: lp(PM['C-Hy']), c: VERT } }, cellules: ['C-Hy', 'Hy-C'] })); return; }
        await film(S, filmMarginal(), r.anim);
      } },

    { titre: 'Mettre la matrice à jour', source: 'Chapitre 3 · étape 2',
      texte: 'Retirer une arête, c\'est mettre ses deux cases à 0.',
      lecon: APD.r(['updateAretes <- function(U, V, adj_mat, update.with = 0) {', '  adj_mat[cbind(U, V)] <- update.with', '  adj_mat[cbind(V, U)] <- update.with', '  adj_mat', '}',
        'aretes <- updateAretes(paires_indep[1, ], paires_indep[2, ], aretes)', 'aretes'], R_M1)
        + '<p><b>cbind(U, V)</b> colle U et V en colonnes : chaque ligne est un couple (ligne, colonne) de la matrice. La fonction met à 0 les cases (U, V) <b>et</b> (V, U) : une arête, ce sont deux 1 symétriques. Il reste <b>onze arêtes</b>.</p>',
      q: { p: 'Après la mise à jour, une variable n\'est plus reliée qu\'à une seule autre. Laquelle ? (clique-la)', o: [
        ['H', true, 'Ligne H de la matrice : un seul 1, dans la colonne D. H n\'est plus reliée qu\'à D.', 'n-H'],
        ['D', false, 'Ligne D : cinq 1. D est encore reliée à toutes les autres variables.', 'n-D'],
        ['C', false, 'Ligne C : C a perdu son arête avec H, mais reste reliée à D, Hy, I et S.', 'n-C']] },
      scene(S, r) { S.dessine(plan(M1, { fantomes: FANT1, cles: !r.repondu, noeuds: r.repondu ? { H: 'halo' } : {}, ligne: r.repondu ? 'H' : null, surligne: r.repondu ? ['D-H'] : [] })); } },

    { titre: 'Le piège du non-rejet', source: 'Chapitre 3 · étape 2',
      texte: 'La logique de cette méthode est inversée par rapport à l\'usage habituel d\'un test.',
      lecon: '<p>D\'habitude, c\'est le <b>rejet</b> de H₀ qui fait conclure. Ici, c\'est le <b>non-rejet</b> qui déclenche une action : retirer l\'arête.</p>'
        + '<p>Or, monde 3 : <b>conserver H₀ n\'est pas prouver H₀</b>. Ne pas rejeter l\'indépendance ne démontre pas l\'indépendance. Ce qui rend la démarche raisonnable ici : avec <b>10 000 patients</b>, le test est très <b>puissant</b> (la puissance augmente avec n) ; une vraie dépendance serait presque sûrement détectée.</p>',
      q: { p: 'On a retiré l\'arête H − S. Que peut-on écrire ?', colonne: true, o: [
        ['Au risque 5 %, les données ne permettent pas de rejeter l\'indépendance de H et S', true, 'C\'est la formulation juste : on n\'a pas rejeté H₀. Avec 10 000 patients, le test est puissant, ce qui rend raisonnable de retirer l\'arête.'],
        ['Nous avons prouvé que H et S sont indépendantes', false, 'Un test ne prouve jamais H₀ : conserver n\'est pas prouver. On a seulement constaté que les données ne contredisent pas l\'indépendance.'],
        ['H et S sont dépendantes, mais on retire l\'arête pour simplifier', false, 'Non : le test n\'a montré aucune dépendance (p corrigée = 1). On retire l\'arête parce que l\'indépendance n\'est pas rejetée.']] },
      scene(S, r) {
        S.dessine(graphe(M1, { fantomes: FANT1, labels: LAB1, surligne: ['H-S'] }));
        S.dessine(`<g><rect x="470" y="60" width="400" height="200" rx="18" fill="#fff" stroke="#d6deee" stroke-width="2"/>
          ${D.txt(670, 104, 'non-rejet de H₀  →  arête retirée', `font-size="17" font-weight="800" fill="${ENCRE}"`)}
          ${D.txt(670, 150, 'mais conserver n\'est pas prouver', `font-size="16" font-weight="700" fill="${ROUGE}"`)}
          ${D.txt(670, 196, 'n = 10 000 : test puissant', `font-size="16" font-weight="700" fill="${VERT}"`)}
          ${D.txt(670, 226, 'une vraie dépendance serait vue', 'font-size="14" fill="#55607a"')}</g>`);
        if (r.repondu) S.dessine(APD.tampon(670, 330, '≠ INDÉPENDANCE PROUVÉE', ROUGE));
      } },

    { titre: 'Sachant D', source: 'Chapitre 3 · étape 2',
      texte: 'S et I sont dépendantes. Que se passe-t-il si l\'on regarde leur relation <b>sachant</b> l\'état de D ?',
      lecon: '<p>On coupe le jeu de données en deux selon la valeur de D, et on refait le test dans chaque moitié :</p>'
        + APD.r(['diabeteDoui <- diabete[diabete$D == "OUI", ]', 'diabeteDnon <- diabete[diabete$D == "NON", ]', 'indepTest("S", "I", diabeteDoui)', 'indepTest("S", "I", diabeteDnon)'],
          ['[1] 0.9053318', '[1] 0.1813274', 'Warning message:', 'In stats::chisq.test(dataset[, X], dataset[, Y]) :', '  Chi-squared approximation may be incorrect'])
        + '<p><b>diabete[diabete$D == "OUI", ]</b> garde les lignes où D vaut OUI (5 025 patients) ; l\'autre moitié en a 4 975. L\'avertissement vient du groupe D = NON : un effectif attendu y vaut 3,68 &lt; 5, alors indepTest fait le test de Fisher (c\'est lui qui donne 0,181).</p>',
      q: { p: 'Dans chacune des deux moitiés, S et I sont-elles encore dépendantes ?', colonne: true, o: [
        ['Non : 0,905 et 0,181 dépassent 0,05 dans les deux groupes', true, 'Dans chaque groupe, l\'indépendance n\'est pas rejetée. La dépendance vue sur tout le jeu de données disparaît dès qu\'on fixe D.'],
        ['Oui : sur tout le jeu de données, p = 8,98 × 10⁻⁹⁶', false, 'C\'était sans rien savoir de D. Ici, on a coupé selon D : dans chaque moitié, les p-valeurs (0,905 et 0,181) dépassent 0,05.'],
        ['Seulement dans le groupe D = NON', false, 'Dans D = NON, p = 0,181 &gt; 0,05 : pas de dépendance détectée non plus. Aucun des deux groupes ne montre de lien.']] },
      scene(S, r) {
        S.dessine(graphe(M1, { fantomes: FANT1, surligne: ['I-S'], noeuds: { D: 'obsHalo' } }));
        S.dessine(`<g>${groupe(440, 'D = OUI', '5 025 patients', '0,905', 'khi-deux', r.repondu)}${groupe(670, 'D = NON', '4 975 patients', '0,181', 'Fisher (attendu 3,68)', r.repondu)}</g>`);
      } },

    { titre: 'L\'indépendance conditionnelle', source: 'Chapitre 3 · étape 2',
      texte: 'Ce phénomène a un nom.',
      lecon: H.def('Indépendance conditionnelle :', 'X et Z sont indépendantes <b>conditionnellement à</b> Y si, une fois la valeur de Y connue, savoir X n\'apprend plus rien sur Z.')
        + APD.f('X ⊥⊥ Z | Y')
        + '<p>On lit « X indépendante de Z sachant Y ». Sans la barre, X ⊥⊥ Z veut dire « indépendantes » tout court.</p>'
        + '<p>Ici, <b>S ⊥⊥ I | D</b> : S et I ne se « parlent » qu\'à travers D. La dépendance observée passe par D.</p>',
      q: { p: 'Que fait-on de l\'arête S − I ?', colonne: true, o: [
        ['On la retire : le lien direct est inutile, la dépendance passe par D', true, 'S − D et D − I suffisent à porter la dépendance entre S et I. L\'arête directe S − I disparaît du graphe et de la matrice.'],
        ['On la garde : sur tout le jeu de données, S et I sont dépendantes', false, 'Elles le sont, mais seulement à travers D : une fois D connue, plus rien. Un lien direct S − I n\'apporterait rien.'],
        ['On retire S − D et D − I à la place', false, 'Ce sont justement ces deux arêtes qui portent la dépendance entre S et I. C\'est le lien direct S − I qui est inutile.']] },
      async scene(S, r) {
        const avant = plan(M1, { fantomes: FANT1, surligne: ['I-S', 'D-S', 'D-I'], noeuds: { D: 'obsHalo' }, cellules: ['I-S', 'S-I'] });
        if (!r.repondu) { S.dessine(avant); return; }
        await film(S, [fr(avant, 700), fr(plan(M1b, { fantomes: [...FANT1, 'I-S'], labels: { 'I-S': { t: 'S ⊥⊥ I | D', c: ROUGE } }, noeuds: { D: 'obs' }, flash: ['I-S', 'S-I'] }), 0)], r.anim);
      } },

    { titre: 'ci.test en une ligne', source: 'Chapitre 3 · étape 2',
      texte: 'bnlearn fait ce test d\'indépendance conditionnelle directement.',
      lecon: APD.r([C_CITEST, '# sortie recopiée du notebook (bnlearn n\'est pas installé ici)'], '[1] 0.3439651')
        + '<ul><li><b>x</b> et <b>y</b> : les deux variables testées ; <b>z</b> : la variable de conditionnement (le « sachant »).</li>'
        + '<li><b>test = "x2"</b> : un test du khi-deux.</li><li><b>$p.value</b> extrait la p-valeur, comme pour chisq.test.</li></ul>'
        + '<p>ci.test (conditional independence test) fait un seul test pour les deux groupes de D à la fois : sa p-valeur, 0,344, n\'est donc ni 0,905 ni 0,181. Elle dépasse elle aussi 0,05.</p>',
      q: { p: 'Tape l\'appel ci.test qui teste si C et D sont indépendantes sachant S (khi-deux, données diabete).', saisie: {
        verifier: APD.codeR(['ci.test(x = "C", y = "D", z = "S", data = diabete, test = "x2")', 'ci.test("C", "D", "S", diabete, test = "x2")', 'ci.test("C", "D", "S", data = diabete, test = "x2")',
          'ci.test("C", "D", "S", diabete, "x2")', 'ci.test(x = "D", y = "C", z = "S", data = diabete, test = "x2")', 'ci.test("D", "C", "S", diabete, test = "x2")',
          'bnlearn::ci.test(x = "C", y = "D", z = "S", data = diabete, test = "x2")', 'ci.test(x = "C", y = "D", z = "S", data = diabete, test = "x2")$p.value',
          'bnlearn::ci.test(x = "C", y = "D", z = "S", data = diabete, test = "x2")$p.value'],
          'Reprends l\'appel du cours en changeant les variables : x et y les deux variables testées, z celle qu\'on connaît, puis data et test.'),
        aide: 'un appel R', essai: 'ci.test(x = "C", y = "D", z = "S", data = diabete, test = "x2")',
        ex: 'ci.test(x = "C", y = "D", z = "S", data = diabete, test = "x2"). Parmi les 60 tests de la fin du niveau, celui-ci a une p-valeur corrigée de 1 : l\'arête C − D tombera aussi.' } },
      async scene(S, r) {
        S.dessine(graphe(M1b, { fantomes: [...FANT1, 'I-S'], surligne: r.repondu ? ['C-D'] : [], noeuds: r.repondu ? { S: 'obsHalo' } : { D: 'obs' }, labels: { 'I-S': { t: 'S ⊥⊥ I | D', c: GRIS } } }));
        await APD.taper(S, { ...CONS, taille: 12, lignes: ['> bnlearn::ci.test(x = "S", y = "I", z = "D",', '+                  data = diabete, test = "x2")$p.value', '[1] 0.3439651', '# sortie recopiée du notebook',
          ...(r.repondu ? ['> ci.test(x = "C", y = "D", z = "S",', '+         data = diabete, test = "x2")'] : [])] }, r.anim);
      } },

    { titre: 'Corriger les deux tests ensemble', source: 'Chapitre 3 · étape 2',
      texte: 'Sur la paire S, I, on a maintenant fait deux tests.',
      lecon: '<p>Ce test conditionnel s\'ajoute au test d\'indépendance déjà fait sur la même paire : on corrige les <b>deux p-valeurs ensemble</b> par Bonferroni (chacune est multipliée par 2).</p>'
        + APD.r([...C_ADJ2, '# sortie recopiée du notebook'], '[1] 1.796608e-95 6.879302e-01'),
      q: { p: 'Que conclut-on de la 2e valeur, 6.879302e-01 ?', colonne: true, o: [
        ['0,688 &gt; 0,05 : le test n\'est pas significatif, S ⊥⊥ I | D', true, 'C\'est la p-valeur corrigée du test conditionnel. On ne rejette pas l\'indépendance sachant D : S et I sont indépendantes conditionnellement à D, l\'arête S − I tombe.'],
        ['6,88 &gt; 0,05 : S et I sont dépendantes sachant D', false, 'e-01 veut dire × 10⁻¹ : 6.879302e-01 = 0,688. Et une p-valeur au-dessus de α fait conserver H₀ (l\'indépendance), pas la rejeter.'],
        ['S et I ont 68,8 % de chances d\'être indépendantes sachant D', false, 'Piège du monde 3 : une p-valeur n\'est pas la probabilité que H₀ soit vraie. On la compare seulement à α.']] },
      async scene(S, r) {
        S.dessine(graphe(M1b, { fantomes: [...FANT1, 'I-S'], noeuds: { D: 'obs' }, labels: { 'I-S': r.repondu ? { t: 'p = 0,688', c: ROUGE } : '?' }, surligne: ['I-S'] }));
        await APD.taper(S, { ...CONS, taille: 12, lignes: ['> p.adjust(c(indepTest("S", "I", diabete),', '+   bnlearn::ci.test(x = "S", y = "I", z = "D",', '+     data = diabete, test = "x2")$p.value),', '+   "bonferroni")', '[1] 1.796608e-95 6.879302e-01'] }, r.anim);
      } },

    { titre: 'Les 60 triplets', source: 'Chapitre 3 · étape 2',
      texte: 'Le notebook généralise : chaque paire, sachant chacune des autres variables.',
      lecon: APD.r(['trios <- apply(paires, 2, function(x) rbind(x[1], x[2], setdiff(noms_variables, x)), simplify = F)', 'trios[[15]]'], R_TRIOS15)
        + APD.r(['triplets <- do.call(cbind, trios)', '# p_valeurs_ci : les p-valeurs de ci.test pour chaque colonne de triplets, corrigées (exercice du notebook)',
          'paires_c_indep <- triplets[, p_valeurs_ci > alpha]', 'aretes <- updateAretes(paires_c_indep[1, ], paires_c_indep[2, ], aretes)'])
        + '<p>Pour chaque paire x, <b>setdiff(noms_variables, x)</b> donne les variables qui ne sont pas dans la paire (setdiff(a, b) : les éléments de a absents de b) ; <b>rbind</b> les empile sous la paire. Chaque colonne de trios[[15]] est un triplet : la paire (I, S), sachant C, D, H ou Hy.</p>'
        + '<p><b>do.call(cbind, trios)</b> colle toutes ces matrices côte à côte. On corrige toutes les p-valeurs ensemble, puis on retire l\'arête de chaque paire qui a un test non significatif.</p>',
      q: { p: 'Combien de tests d\'indépendance conditionnelle (sachant une variable) faut-il pour les 6 variables ?', saisie: {
        verifier: APD.nombre(60, 0, 'Compte les paires (niveau 1), puis, pour chaque paire, le nombre de variables qui restent.'), aide: 'un nombre entier', essai: '60',
        ex: '15 paires × 4 variables restantes = 60 tests : triplets a 60 colonnes. Regarde les arêtes qui tombent, chacune avec la variable qui la rend indépendante.' } },
      anim: true,
      async scene(S, r) {
        if (!r.repondu) {
          S.dessine(graphe(M1b, { fantomes: [...FANT1, 'I-S'] }));
          S.dessine(console8(['> trios[[15]]', ...R_TRIOS15, '> setdiff(noms_variables, c("I", "S"))', '[1] "C"  "D"  "H"  "Hy"'], { taille: 13 }));
          return;
        }
        await film(S, filmConditionnel(), r.anim);
      } },

    { titre: 'Plusieurs variables sachant', source: 'Chapitre 3 · étape 2',
      texte: 'Un dernier avertissement du notebook.',
      lecon: '<p>Ici, on n\'a conditionné que sur <b>une</b> variable à la fois. Mais parfois deux variables ne deviennent indépendantes que conditionnellement à <b>plusieurs</b> autres variables à la fois : <b>z peut être un vecteur de variables</b>.</p>'
        + '<p>Il faut alors tester toutes les combinaisons de variables qui composent le chemin permettant d\'aller de l\'une à l\'autre.</p>',
      q: { p: 'Que risque-t-on en ne conditionnant que sur une variable à la fois ?', colonne: true, o: [
        ['Garder une arête entre deux variables qui ne deviennent indépendantes que sachant plusieurs variables', true, 'Si l\'indépendance n\'apparaît que sachant deux variables ensemble, aucun test « sachant une seule » ne sera non significatif : l\'arête restera à tort.'],
        ['Retirer des arêtes qui devraient rester', false, 'C\'est l\'inverse : on retire une arête quand un test n\'est pas significatif. Avec moins de tests, on retire moins d\'arêtes, pas plus.'],
        ['Rien : une variable de conditionnement suffit toujours', false, 'Le notebook dit le contraire : z peut devoir être un vecteur de plusieurs variables.']] },
      scene(S, r) { S.dessine(plan(M2, { fantomes: FANT2, labels: r.repondu ? { 'D-S': { t: 'sachant { … } ?', c: BLEU } } : {} })); } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Il ne reste que cinq arêtes : C − S, S − D, H − D, D − I et I − Hy.'
        + H.cle('on retire l\'arête X − Y quand le test d\'<b>indépendance</b> n\'est pas significatif (<code>indepTest</code> : khi-deux si n ≥ 50 et effectifs attendus &gt; 5, Fisher sinon), après <b>correction de Bonferroni</b> (<code>p.adjust</code>), car on fait beaucoup de tests. '
          + 'On retire ensuite celle des paires <b>indépendantes conditionnellement</b> à une troisième variable : <b>X ⊥⊥ Z | Y</b>, testé avec <code>ci.test(x, y, z, data, test = "x2")</code>. Retirer une arête est un non-rejet : ce n\'est pas une preuve d\'indépendance.'),
      scene(S) { S.dessine(plan(M2, { fantomes: FANT2, labels: LAB2 })); } }
  ]
});

/* =====================================================================
   Niveau 3 · Les trois connexions — groupes de trois, série, divergente, convergente, signatures, ce que les tests distinguent,
   S − D − I (série ou divergente), H − D − S (convergente), les trios du squelette.
   Chapitre 3, étape 2, « Orientation du graphe » (cellule 41), et les sorties des cellules 14, 33 et 39.
   ===================================================================== */
const FN = { X: [55, 120], Z: [215, 120], Y: [135, 232] };
const FORMES = {
  serie: { nom: 'En série', forme: 'X → Y → Z', arcs: [['X', 'Y'], ['Y', 'Z']], libre: true, sachant: false },
  div: { nom: 'Divergente', forme: 'X ← Y → Z', arcs: [['Y', 'X'], ['Y', 'Z']], libre: true, sachant: false },
  conv: { nom: 'Convergente', forme: 'X → Y ← Z', arcs: [['X', 'Y'], ['Z', 'Y']], libre: false, sachant: true }
};
const TYPES = ['serie', 'div', 'conv'];
function forme(t, i, o = {}) {
  const F = FORMES[t], x0 = 20 + i * 295, y0 = 16, P = n => [x0 + FN[n][0], y0 + FN[n][1]], obs = o.mode === 'sachant';
  let h = `<rect class="cadre" x="${x0}" y="${y0}" width="270" height="366" rx="18" fill="${o.halo ? '#fff8db' : '#fff'}" stroke="${o.halo ? '#f59e0b' : '#d6deee'}" stroke-width="${o.halo ? 3 : 2}"/>`
    + D.txt(x0 + 135, y0 + 36, o.nom ? F.nom : '?', `font-size="19" font-weight="800" fill="${o.nom ? TEAL : GRIS}"`);
  if (o.mode) {
    const dep = obs ? F.sachant : F.libre, [ax, ay] = P('X'), [bx] = P('Z'), c = dep ? VERT : ROUGE, xm = (ax + bx) / 2;
    h += `<path d="M${ax + 28} ${ay}H${bx - 28}" stroke="${c}" stroke-width="3" stroke-dasharray="7 6"/>`
      + D.txt(xm, ay - 22, dep ? 'dépendantes' : 'indépendantes', `font-size="14" font-weight="800" fill="${c}"`)
      + (dep ? '' : `<path d="M${xm - 9} ${ay - 9}l18 18M${xm + 9} ${ay - 9}l-18 18" stroke="${ROUGE}" stroke-width="4" stroke-linecap="round"/>`);
  }
  F.arcs.forEach(([a, b]) => { h += APD.arc(P(a), P(b), { r: 24, oriente: true, couleur: ENCRE, ep: 3 }); });
  ['X', 'Y', 'Z'].forEach(n => { const [x, y] = P(n); h += APD.noeud(x, y, n, { r: 24, couleur: TEAL, fond: n === 'Y' && obs ? '#cbd5e1' : '#fff' }); });
  h += D.txt(x0 + 135, y0 + 282, o.mode ? (obs ? 'Y connue (sachant Y)' : 'sans rien savoir') : '', 'font-size="13" font-weight="700" fill="#55607a"');
  if (o.nom) h += D.txt(x0 + 135, y0 + 310, F.forme, `font-size="17" font-weight="800" fill="${ENCRE}"`);
  if (o.signature) h += D.txt(x0 + 135, y0 + 334, 'sans rien savoir : ' + (F.libre ? 'dépendantes' : 'indépendantes'), 'font-size="12.5" fill="#33415f"')
    + D.txt(x0 + 135, y0 + 354, 'sachant Y : ' + (F.sachant ? 'dépendantes' : 'indépendantes'), 'font-size="12.5" fill="#33415f"');
  return `<g${o.k ? ` data-k="${t}"` : ''}>${h}</g>`;
}
/* o = { connus: [types], halo: type, modes: { type: 'libre' | 'sachant' }, signature, cles } */
const formes = o => `<g>${TYPES.map((t, i) => forme(t, i, { nom: o.connus.includes(t), halo: o.halo === t, mode: o.modes?.[t], signature: o.signature && o.connus.includes(t), k: o.cles })).join('')}</g>`;
/* après la bonne réponse : la connexion t passe de « sans rien savoir » à « sachant Y » */
async function bascule(S, r, base, t) {
  if (!r.repondu) { S.dessine(formes(base)); return; }
  await film(S, [fr(formes({ ...base, halo: t, modes: { ...base.modes, [t]: 'libre' } }), 1300), fr(formes({ ...base, halo: t, modes: { ...base.modes, [t]: 'sachant' } }), 0)], r.anim);
}
const LABQ = { 'C-S': '?', 'D-S': '?', 'D-H': '?', 'D-I': '?', 'Hy-I': '?' };
const TRIOS = [['S', 'D', 'H'], ['S', 'D', 'I'], ['H', 'D', 'I'], ['C', 'S', 'D'], ['D', 'I', 'Hy']];
function dos3(r) {
  let c = '';
  if (vu(r, 2)) c += H.champ('En série X → Y → Z', 'dép. ; indép. sachant Y', neuf(r, 2));
  if (vu(r, 3)) c += H.champ('Divergente X ← Y → Z', 'dép. ; indép. sachant Y', neuf(r, 3));
  if (vu(r, 4)) c += H.champ('Convergente X → Y ← Z', 'indép. ; dép. sachant Y', neuf(r, 4));
  let e = '';
  if (vu(r, 7)) e += H.champ('S − D − I', 'série ou divergente', neuf(r, 7));
  if (vu(r, 8)) e += H.champ('H et S', 'indépendantes (0,742)', neuf(r, 8));
  if (vu(r, 9)) e += H.champ('H − D − S', 'convergente : H → D ← S', neuf(r, 9));
  if (vu(r, 10)) e += H.champ('Trios du squelette', '5', neuf(r, 10));
  return H.env('data', 'Le squelette', 'niveau 2', H.champ('Arêtes', 'C − S, S − D, H − D, D − I, I − Hy'))
    + (c ? H.env('paquet', 'Les connexions', 'signatures', c) : H.vide('Les trois connexions s\'ajouteront ici.'))
    + (e ? H.env('trame', 'Dans les données', 'le diabète', e) : '');
}

JEU.niveau('m8-n3', {
  titre: 'Les trois connexions',
  notions: 'série, divergente, convergente',
  panneauTitre: 'Le dossier',
  description: 'Trois variables, trois façons de les relier : ce que chaque connexion laisse voir dans les tests',
  astuce: 'Les trois cadres ont les mêmes nœuds : seules les flèches changent. Le pointillé entre X et Z dit si elles sont dépendantes ; Y en gris : Y est connue.',
  panneau: dos3,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le niveau 2 a laissé cinq arêtes : C − S, S − D, H − D, D − I et I − Hy. Mais un DAG est fait d'<b>arcs</b> : chaque lien doit avoir un sens.
        <p>Ta mission : apprendre à lire, dans les tests, ce qui permet d'<b>orienter</b> un lien. Pour cela, on regarde les variables <b>par groupes de trois</b>.</p>`,
      async scene(S, r) { await film(S, [fr(plan(M2), 500), fr(plan(M2, { labels: LABQ }), 0)], r.anim); } },

    { titre: 'Groupes de trois', source: 'Chapitre 3 · orientation du graphe',
      texte: 'Orienter, c\'est choisir le sens de chaque arête.',
      lecon: '<p>Une arête X − Y devient soit l\'arc X → Y, soit l\'arc Y → X. Pour choisir, on analyse le DAG <b>par groupes de trois variables</b> : deux variables X et Z reliées en passant par une troisième, Y.</p>'
        + APD.f('X − Y − Z') + '<p>On distingue <b>trois relations</b>, qu\'on appelle des <b>connexions</b>. Elles arrivent aux étapes suivantes.</p>',
      q: { p: 'Dans le squelette, par quelle variable passe le chemin entre S et I ? (clique-la)', o: [
        ['D', true, 'S − D − I : S et I sont reliées en passant par D. C\'est un groupe de trois, avec Y = D.', 'n-D'],
        ['C', false, 'C n\'est reliée qu\'à S. Le chemin de S à I passe par D : S − D − I.', 'n-C'],
        ['Hy', false, 'Hy n\'est reliée qu\'à I. Le chemin de S à I passe par D : S − D − I.', 'n-Hy']] },
      scene(S, r) { S.dessine(plan(M2, { cles: !r.repondu, noeuds: r.repondu ? { S: 'halo', D: 'halo', I: 'halo' } : { S: 'halo', I: 'halo' }, surligne: r.repondu ? ['D-S', 'D-I'] : [] })); } },

    { titre: 'En série', source: 'Chapitre 3 · orientation du graphe',
      texte: 'Première connexion : les flèches se suivent.',
      lecon: H.def('Connexion en série : X → Y → Z.', 'X agit sur Z à travers Y.')
        + '<ul><li>Sans rien savoir : X et Z sont <b>dépendantes</b>, noté X ⊥̸⊥ Z (le symbole barré).</li><li>Sachant Y : X et Z sont <b>indépendantes</b>, X ⊥⊥ Z | Y. Une fois Y connue, X n\'apporte plus rien sur Z.</li></ul>',
      q: { p: 'Dans X → Y → Z, on connaît déjà Y. Que t\'apprend X sur Z ?', colonne: true, o: [
        ['Plus rien : sachant Y, X et Z sont indépendantes', true, 'Tout ce que X dit de Z passe par Y. Si Y est connue, X n\'ajoute rien : X ⊥⊥ Z | Y.'],
        ['Encore quelque chose : X et Z sont dépendantes', false, 'Elles sont dépendantes sans rien savoir. Une fois Y connue, le chemin est coupé : X n\'apporte plus rien.'],
        ['On ne peut pas le savoir sans tester', false, 'La forme de la connexion suffit : en série, connaître Y rend X et Z indépendantes.']] },
      scene: (S, r) => bascule(S, r, { connus: ['serie'], halo: 'serie', modes: { serie: 'libre' } }, 'serie') },

    { titre: 'Divergente', source: 'Chapitre 3 · orientation du graphe',
      texte: 'Deuxième connexion : les flèches partent de Y.',
      lecon: H.def('Connexion divergente : X ← Y → Z.', 'Y est une <b>cause commune</b> de X et de Z.')
        + '<ul><li>Sans rien savoir : X et Z varient ensemble, mais seulement à cause de Y : <b>dépendantes</b>.</li><li>Sachant Y : le lien disparaît, <b>indépendantes</b> (X ⊥⊥ Z | Y).</li></ul>',
      q: { p: 'Laquelle des trois formes est la connexion divergente ? (clique-la)', o: [
        ['X ← Y → Z', true, 'Les deux flèches partent de Y : Y est la cause commune. C\'est la connexion divergente.', 'div'],
        ['X → Y → Z', false, 'Les flèches se suivent : c\'est la connexion en série, vue à l\'étape précédente.', 'serie'],
        ['X → Y ← Z', false, 'Ici, les deux flèches arrivent en Y : elles ne partent pas de Y. C\'est l\'inverse d\'une cause commune.', 'conv']] },
      scene: (S, r) => bascule(S, r, { connus: r.repondu ? ['serie', 'div'] : ['serie'], cles: !r.repondu, modes: { serie: 'sachant' } }, 'div') },

    { titre: 'Convergente', source: 'Chapitre 3 · orientation du graphe',
      texte: 'Troisième connexion : les flèches arrivent en Y.',
      lecon: H.def('Connexion convergente : X → Y ← Z.', 'X et Z sont deux <b>causes indépendantes</b> d\'un même effet Y.')
        + '<ul><li>Sans rien savoir : X et Z n\'ont aucun lien, <b>indépendantes</b> (X ⊥⊥ Z).</li><li>Sachant Y : elles deviennent <b>dépendantes</b> (X ⊥̸⊥ Z | Y). Connaître l\'effet et l\'une des causes renseigne sur l\'autre.</li></ul>'
        + '<p>C\'est le contraire des deux premières.</p>',
      q: { p: 'Deux variables sont indépendantes, mais deviennent dépendantes dès qu\'on fixe la valeur d\'une troisième, reliée aux deux. Quelle connexion ? (clique-la)', o: [
        ['La convergente', true, 'Indépendantes sans rien savoir, dépendantes sachant Y : c\'est la signature de X → Y ← Z, les deux variables pointent vers la troisième.', 'conv'],
        ['La série', false, 'En série, c\'est l\'inverse : dépendantes sans rien savoir, indépendantes sachant Y.', 'serie'],
        ['La divergente', false, 'En divergente aussi, c\'est l\'inverse : dépendantes sans rien savoir (cause commune), indépendantes sachant Y.', 'div']] },
      scene: (S, r) => bascule(S, r, { connus: r.repondu ? TYPES : ['serie', 'div'], cles: !r.repondu, modes: { serie: 'sachant', div: 'sachant' } }, 'conv') },

    { titre: 'Les signatures', source: 'Chapitre 3 · orientation du graphe',
      texte: 'Rangeons les trois connexions dans un seul tableau.',
      lecon: H.table(['Connexion', 'Forme', 'Sans rien savoir', 'Sachant Y'], [['en série', 'X → Y → Z', 'dépendantes', 'indépendantes'], ['divergente', 'X ← Y → Z', 'dépendantes', 'indépendantes'], ['convergente', 'X → Y ← Z', 'indépendantes', 'dépendantes']])
        + '<p>Ce que disent les tests sur X et Z, sans rien savoir puis sachant Y, s\'appelle la <b>signature</b> de la connexion.</p>',
      q: { p: 'Quelles connexions ont exactement la même signature ?', o: [
        ['La série et la divergente', true, 'Toutes deux : dépendantes sans rien savoir, indépendantes sachant Y. Seule la convergente a la signature inverse.'],
        ['La série et la convergente', false, 'Elles ont des signatures inverses : la série rend X et Z indépendantes sachant Y, la convergente les rend dépendantes.'],
        ['Aucune : chaque connexion a la sienne', false, 'Relis les deux dernières colonnes : la série et la divergente ont les mêmes.']] },
      scene(S, r) { S.dessine(formes({ connus: TYPES, signature: true, modes: r.repondu ? { serie: 'sachant', div: 'sachant' } : {} })); } },

    { titre: 'Par où commencer ?', source: 'Chapitre 3 · orientation du graphe',
      texte: 'Les tests ne mesurent que des dépendances et des indépendances. Que peuvent-ils distinguer ?',
      lecon: '<p>La série et la divergente ont la même signature : <b>les tests ne peuvent pas les départager</b>. La convergente est la <b>seule</b> à avoir la signature inverse : quand les tests la trouvent, on connaît le sens des deux flèches, X → Y ← Z.</p>'
        + '<p>C\'est donc par les connexions <b>convergentes</b> qu\'on commence à orienter le graphe.</p>',
      q: { p: 'Par quelle connexion commence-t-on pour orienter le graphe ? (clique-la)', o: [
        ['La convergente', true, 'Sa signature est unique : si les tests la trouvent, les deux flèches sont fixées.', 'conv'],
        ['La série', false, 'Les tests ne distinguent pas une série d\'une divergente : trouver leur signature ne fixe aucune flèche.', 'serie'],
        ['La divergente', false, 'Les tests ne distinguent pas une divergente d\'une série : trouver leur signature ne fixe aucune flèche.', 'div']] },
      scene(S, r) { S.dessine(formes({ connus: TYPES, signature: true, cles: !r.repondu, halo: r.repondu ? 'conv' : null })); } },

    { titre: 'S, D, I dans les données', source: 'Chapitre 3 · étape 2',
      texte: 'Revenons au diabète, avec les sorties du niveau 2.',
      lecon: APD.r('indepTest("S", "I", diabete)', '[1] 8.98304e-96') + APD.r([...C_ADJ2, '# sortie recopiée du notebook'], '[1] 1.796608e-95 6.879302e-01')
        + '<p>Sans rien savoir : S et I sont dépendantes. Sachant D : indépendantes (0,688 &gt; 0,05).</p>',
      q: { p: 'Quelle connexion forment S, D et I ?', colonne: true, o: [
        ['En série ou divergente en D : les tests ne permettent pas de trancher', true, 'Dépendantes sans rien savoir, indépendantes sachant D : c\'est la signature commune à la série et à la divergente. On ne sait pas encore laquelle.'],
        ['Convergente : S → D ← I', false, 'La convergente aurait la signature inverse : S et I indépendantes sans rien savoir. Or p = 8,98 × 10⁻⁹⁶.'],
        ['En série : S → D → I', false, 'C\'est possible, mais la divergente S ← D → I a exactement la même signature : les tests ne peuvent pas choisir.']] },
      async scene(S, r) {
        S.dessine(graphe(M2, { noeuds: { S: 'halo', D: 'obsHalo', I: 'halo' }, surligne: ['D-S', 'D-I'], labels: r.repondu ? { 'D-S': '?', 'D-I': '?' } : {} }));
        await APD.taper(S, { ...CONS, taille: 12, lignes: ['> indepTest("S", "I", diabete)', '[1] 8.98304e-96', '> p.adjust(c(indepTest("S", "I", diabete),', '+   bnlearn::ci.test(x = "S", y = "I", z = "D",',
          '+     data = diabete, test = "x2")$p.value),', '+   "bonferroni")', '[1] 1.796608e-95 6.879302e-01', ...(r.repondu ? ['# dépendantes, puis indépendantes sachant D', '# série ou divergente : on ne tranche pas'] : [])] }, r.anim);
      } },

    { titre: 'H et S, sans rien savoir', source: 'Chapitre 3 · étape 2',
      texte: 'Autre trio du squelette : H − D − S. Il faut d\'abord savoir si H et S sont indépendantes.',
      lecon: '<p>Pour lire la signature d\'un trio X − Y − Z, il faut deux résultats : X et Z <b>sans rien savoir</b> (indepTest), puis X et Z <b>sachant Y</b> (ci.test).</p>',
      q: { p: 'Tape l\'appel qui teste l\'indépendance de H et S sur tout le jeu de données.', saisie: {
        verifier: APD.codeR(['indepTest("H", "S", diabete)', 'indepTest("S", "H", diabete)', 'indepTest(X = "H", Y = "S", dataset = diabete)'], 'La fonction du niveau 2 : indepTest(variable 1, variable 2, données).'),
        aide: 'un appel R', essai: 'indepTest("H", "S", diabete)',
        ex: 'R répond [1] 0.7418503 : 0,742 &gt; 0,05 (et 1 après la correction de Bonferroni). H et S sont indépendantes : c\'est pour cela que l\'arête H − S est tombée au niveau 2.' } },
      async scene(S, r) {
        S.dessine(graphe(M2, { noeuds: { H: 'halo', D: 'halo', S: 'halo' }, surligne: ['D-H', 'D-S'], fantomes: ['H-S'], labels: r.repondu ? { 'H-S': { t: 'p = 0,742', c: ROUGE } } : {} }));
        if (r.repondu) await APD.taper(S, { ...CONS, taille: 13, lignes: ['> indepTest("H", "S", diabete)', '[1] 0.7418503'] }, r.anim);
      } },

    { titre: 'H et S, sachant D', source: 'Chapitre 3 · étape 2',
      texte: 'Et sachant D ? La réponse est dans les 60 p-valeurs corrigées du niveau 2.',
      lecon: APD.r('p_valeurs_ci[45:48]   # H et S sachant C, D, Hy puis I', '[1] 1.000000e+00 6.263802e-39 1.000000e+00 3.088851e-01')
        + '<p>Les triplets 45 à 48 sont la paire (H, S) sachant C, D, Hy puis I (valeurs du notebook). Sachant <b>D</b> (le 2e) : p = 6,26 × 10<sup>−39</sup>, très inférieure à 0,05.</p>',
      q: { p: 'Quelle connexion forment H, D et S ?', colonne: true, o: [
        ['Convergente : H → D ← S', true, 'Indépendantes sans rien savoir (0,742), dépendantes sachant D (6,26 × 10⁻³⁹) : c\'est la signature inverse, celle de la convergente. Les deux flèches arrivent en D.'],
        ['En série ou divergente en D', false, 'Il faudrait H et S dépendantes sans rien savoir, puis indépendantes sachant D. C\'est l\'inverse ici.'],
        ['Aucune : H et S sont indépendantes, il n\'y a rien à orienter', false, 'Elles sont indépendantes sans rien savoir, mais deviennent dépendantes sachant D. C\'est précisément ce qui révèle une connexion convergente.']] },
      async scene(S, r) {
        const o = { noeuds: { H: 'halo', D: 'obsHalo', S: 'halo' }, surligne: ['D-H', 'D-S'] };
        S.dessine(console8(['> p_valeurs_ci[45:48]   # H, S sachant C, D, Hy, I', '[1] 1.000000e+00 6.263802e-39 1.000000e+00 3.088851e-01'], { taille: 11 }));
        await film(S, [fr(graphe(M2, o), 900), fr(graphe(M3, { ...o, couleurs: { 'D-H': ROUGE, 'D-S': ROUGE } }), 0)].slice(0, r.repondu ? 2 : 1), r.anim && r.repondu);
      } },

    { titre: 'Tous les trios', source: 'Chapitre 3 · orientation du graphe',
      texte: 'Combien de groupes de trois faudra-t-il examiner ?',
      lecon: '<p>Dans le squelette, un trio X − Y − Z, ce sont <b>deux arêtes qui partagent une variable</b> Y. Au niveau 4, on passera tous les trios en revue pour trouver les connexions convergentes, puis orienter le reste.</p>',
      q: { p: 'Combien de trios X − Y − Z le squelette contient-il ?', saisie: {
        verifier: APD.nombre(5, 0, 'Pour chaque variable, compte ses voisins, puis les façons d\'en choisir deux.'), aide: 'un nombre entier', essai: '5',
        ex: 'D a trois voisins (S, H, I) : S − D − H, S − D − I, H − D − I. S a deux voisins : C − S − D. I a deux voisins : D − I − Hy. Total : 5.' } },
      anim: true,
      async scene(S, r) {
        if (!r.repondu) { S.dessine(graphe(M2)); return; }
        const liste = n => `<g><rect x="470" y="40" width="400" height="320" rx="18" fill="#fff" stroke="#d6deee" stroke-width="2"/>${D.txt(670, 76, 'Les trios du squelette', `font-size="17" font-weight="800" fill="${ENCRE}"`)}`
          + TRIOS.slice(0, n).map(([x, y, z], i) => D.txt(670, 124 + i * 46, `${x} − ${y} − ${z}`, `font-size="20" font-weight="800" fill="${i === n - 1 ? TEAL : ENCRE}"`)).join('') + '</g>';
        const images = TRIOS.map(([x, y, z], i) => fr(graphe(M2, { noeuds: { [x]: 'halo', [y]: 'obsHalo', [z]: 'halo' }, surligne: [cle(x, y), cle(y, z)] }) + liste(i + 1), 1000));
        images.push(fr(graphe(M2) + liste(5), 0));
        await film(S, images, r.anim);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais lire la signature d\'un groupe de trois variables.'
        + H.cle('trois connexions relient X et Z par Y : <b>en série</b> X → Y → Z et <b>divergente</b> X ← Y → Z (dépendantes sans rien savoir, indépendantes sachant Y : les tests ne les distinguent pas) ; '
          + '<b>convergente</b> X → Y ← Z (indépendantes sans rien savoir, dépendantes sachant Y). Seule la convergente se reconnaît dans les données : on commence par elle. Dans le diabète : S − D − I est une série ou une divergente ; H → D ← S est convergente.'),
      scene(S) { S.dessine(formes({ connus: TYPES, signature: true })); } }
  ]
});

/* =====================================================================
   Niveau 4 · Orienter le graphe — règle des connexions convergentes (3 conditions), voisins communs, condition 2,
   conv_vars, updateArc, lecture de la matrice, graphe cohérent, D → I, I → Hy, C − S libre, arc ≠ cause,
   gs (Grow-Shrink, basé sur la contrainte), hc (Hill-Climbing, basé sur le score), blacklist / whitelist / tiers2blacklist.
   Chapitre 3, étape 2 (cellules 42 à 51) et « Découverte de la librairie bnlearn » (cellules 52 à 60).
   ===================================================================== */
const C_CONV = ['paires_c_dep <- triplets[, p_valeurs_ci < alpha]', 'conv_vars <- paires_c_dep[, apply(paires_c_dep, 2, function(x) {',
  '    x[3] %in% intersect(bnlearn::nbr(graphe, x[1]), bnlearn::nbr(graphe, x[2])) &&', '      any(apply(paires_indep, 2, identical, x[1:2]))', '  })]', 'conv_vars'];
function dos4(r) {
  let a = '';
  if (vu(r, 3)) a += H.champ('Connexion convergente', 'H → D ← S', neuf(r, 3));
  if (vu(r, 5)) a += H.champ('Arcs écrits', 'H → D, S → D', neuf(r, 5));
  if (vu(r, 8)) a += H.champ('D − I', 'D → I (sinon convergentes en D)', neuf(r, 8));
  if (vu(r, 9)) a += H.champ('I − Hy', 'I → Hy (sinon D → I ← Hy)', neuf(r, 9));
  if (vu(r, 10)) a += H.champ('C − S', 'non tranché par les données', neuf(r, 10));
  let b = '';
  if (vu(r, 12)) b += H.champ('gs(diabete)', 'notre graphe, C − S sans direction', neuf(r, 12));
  if (vu(r, 13)) b += H.champ('hc(diabete)', 'un autre graphe', neuf(r, 13));
  if (vu(r, 14)) b += H.champ('whitelist S → C', 'le DAG du monde 9', neuf(r, 14));
  return H.env('data', 'Le squelette', 'niveau 2', H.champ('Arêtes', 'C − S, S − D, H − D, D − I, I − Hy') + H.champ('paires_indep', '(C, H) (H, Hy) (H, I) (H, S)'))
    + (a ? H.env('paquet', 'L\'orientation', 'à la main', a) : H.vide('Les arcs s\'ajouteront ici.')) + (b ? H.env('appli', 'Avec bnlearn', '', b) : '');
}

JEU.niveau('m8-n4', {
  titre: 'Orienter le graphe',
  notions: 'connexions convergentes, arcs restants, bnlearn (gs, hc, a priori)',
  panneauTitre: 'Le dossier',
  description: 'Les flèches s\'orientent : d\'abord la connexion convergente, puis les arcs restants, puis bnlearn en une ligne',
  astuce: 'Le graphe et la matrice restent synchronisés : un arc U → V, c\'est 1 en (U, V) et 0 en (V, U).',
  panneau: dos4,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le squelette compte cinq arêtes, et le niveau 3 a repéré une connexion convergente. Ta mission : <b>orienter tout le graphe</b> pour obtenir le DAG du diabète.
        <p>D'abord trouver, avec R, toutes les connexions convergentes ; puis orienter les arcs restants sans contredire les tests ; enfin, laisser <b>bnlearn</b> refaire tout le travail en une ligne.</p>`,
      async scene(S, r) { await film(S, [fr(plan(M2), 600), fr(plan(M2, { labels: LABQ }), 0)], r.anim); } },

    { titre: 'La règle des convergentes', source: 'Chapitre 3 · orientation du graphe',
      texte: 'Le notebook transforme la signature de la convergente en trois conditions.',
      lecon: H.def('Règle :', 'le trio (X, Z, Y) forme une connexion convergente X → Y ← Z si :')
        + '<ol><li>X et Z sont <b>indépendantes</b> sans rien savoir : leur paire est dans <b>paires_indep</b> ;</li><li>X et Z sont <b>dépendantes sachant Y</b> ;</li><li>Y est <b>voisine</b> (directement reliée) de X et de Z dans le graphe.</li></ol>',
      q: { p: 'À quoi servent les conditions 1 et 2 ?', colonne: true, o: [
        ['Elles vérifient la signature de la convergente', true, 'Indépendantes sans rien savoir (1), dépendantes sachant Y (2) : c\'est exactement la signature de X → Y ← Z. La condition 3 vérifie que Y est bien entre X et Z dans le graphe.'],
        ['Elles vérifient qu\'il n\'y a pas de cycle', false, 'Les conditions 1 et 2 portent sur des tests d\'indépendance, pas sur des cycles. Elles reproduisent la signature de la convergente.'],
        ['Elles vérifient la signature de la série', false, 'La série a la signature inverse : dépendantes sans rien savoir, indépendantes sachant Y.']] },
      scene(S, r) { S.dessine(formes({ connus: TYPES, signature: true, halo: 'conv', modes: r.repondu ? { conv: 'sachant' } : { conv: 'libre' } })); } },

    { titre: 'Un voisin commun', source: 'Chapitre 3 · orientation du graphe',
      texte: 'Les candidates sont les paires de paires_indep : (C, H), (H, Hy), (H, I) et (H, S).',
      lecon: '<p>Pour chaque paire indépendante, on cherche une variable Y voisine des deux (condition 3).</p>'
        + '<ul><li>C n\'est reliée qu\'à S, H qu\'à D : <b>aucun voisin commun</b>, (C, H) est éliminée.</li><li>Hy n\'est reliée qu\'à I : (H, Hy) est éliminée aussi.</li></ul>',
      q: { p: 'Pour la paire (H, S), quelle variable est voisine des deux ? (clique-la)', o: [
        ['D', true, 'H − D et S − D : D est reliée aux deux. Le trio (H, S, D) passe la condition 3. (Pour la même raison, (H, I, D) la passe aussi : D est voisine de I.)', 'n-D'],
        ['C', false, 'C est voisine de S, mais pas de H : H n\'est reliée qu\'à D.', 'n-C'],
        ['I', false, 'I est voisine de D et de Hy, mais ni de H ni de S.', 'n-I']] },
      scene(S, r) { S.dessine(plan(M2, { cles: !r.repondu, noeuds: r.repondu ? { H: 'halo', S: 'halo', D: 'obsHalo' } : { H: 'halo', S: 'halo' }, surligne: r.repondu ? ['D-H', 'D-S'] : [], fantomes: ['H-S'] })); } },

    { titre: 'La condition 2', source: 'Chapitre 3 · orientation du graphe',
      texte: 'Il reste deux trios candidats : (H, S, D) et (H, I, D).',
      lecon: APD.r('p_valeurs_ci[45:48]   # H et S sachant C, D, Hy puis I', '[1] 1.000000e+00 6.263802e-39 1.000000e+00 3.088851e-01')
        + APD.r('p_valeurs_ci[41:44]   # H et I sachant C, D, Hy puis S', '[1] 0.06052507 1.00000000 1.00000000 0.01686263')
        + '<p>Valeurs du notebook (p-valeurs corrigées). Sachant D, c\'est la 2e de chaque ligne : 6,26 × 10<sup>−39</sup> pour (H, S), 1 pour (H, I).</p>',
      q: { p: 'Lequel des deux trios est une connexion convergente ?', colonne: true, o: [
        ['(H, S, D) seulement : H → D ← S', true, 'H et S deviennent dépendantes sachant D (6,26 × 10⁻³⁹ &lt; 0,05) : les trois conditions sont remplies. Pour H et I, p = 1 sachant D : la condition 2 échoue.'],
        ['(H, I, D) seulement', false, 'Sachant D, H et I ont une p-valeur corrigée de 1 : elles ne deviennent pas dépendantes, la condition 2 n\'est pas remplie.'],
        ['Les deux', false, 'Pour (H, I, D), la p-valeur sachant D vaut 1 : H et I ne deviennent pas dépendantes. Seul (H, S, D) remplit les trois conditions.']] },
      async scene(S, r) {
        S.dessine(console8(['> p_valeurs_ci[45:48]   # H, S sachant C, D, Hy, I', '[1] 1.000000e+00 6.263802e-39 1.000000e+00 3.088851e-01', '> p_valeurs_ci[41:44]   # H, I sachant C, D, Hy, S', '[1] 0.06052507 1.00000000 1.00000000 0.01686263'], { taille: 11 }));
        const o = { noeuds: { H: 'halo', S: 'halo', I: 'halo', D: 'obsHalo' }, surligne: ['D-H', 'D-S', 'D-I'] };
        await film(S, [fr(graphe(M2, o), 800), fr(graphe(M3, { ...o, couleurs: { 'D-H': ROUGE, 'D-S': ROUGE } }), 0)].slice(0, r.repondu ? 2 : 1), r.anim && r.repondu);
      } },

    { titre: 'Le code du notebook', source: 'Chapitre 3 · orientation du graphe',
      texte: 'Le notebook vérifie les trois conditions pour tous les triplets à la fois.',
      lecon: APD.r([...C_CONV, '# sortie recopiée du notebook (bnlearn absent ici)'], '[1] "H" "S" "D"')
        + '<ul><li><b>paires_c_dep</b> : les triplets dont le test conditionnel est significatif (condition 2).</li>'
        + '<li><b>bnlearn::nbr(graphe, x)</b> donne les voisins du nœud x ; <b>intersect</b> garde les voisins communs ; <b>%in%</b> teste l\'appartenance (condition 3).</li>'
        + '<li><b>identical</b> compare la paire x[1:2] à chaque colonne de paires_indep ; <b>any</b> : au moins une est identique (condition 1).</li></ul>',
      q: { p: 'Comment lire la sortie "H" "S" "D" ?', colonne: true, o: [
        ['Un seul trio (X, Z, Y) = (H, S, D) : H → D ← S', true, 'Chaque triplet s\'écrit (X, Z, Y) : X = H, Z = S et Y = D, la variable où arrivent les flèches. C\'est la connexion trouvée au niveau 3.'],
        ['Trois trios : un par variable', false, 'conv_vars est un seul triplet, une seule colonne : (H, S, D). R l\'affiche comme un vecteur de trois noms.'],
        ['Le chemin H → S → D', false, 'L\'ordre est (X, Z, Y) : la variable de conditionnement, au milieu de la connexion, est la 3e. C\'est H → D ← S.']] },
      async scene(S, r) {
        await APD.taper(S, { x: 20, y: 30, w: 860, taille: 12, lignes: C_CONV.map((l, i) => (i === 0 || i === 1 || i === 5 ? '> ' : '+ ') + l).concat(['[1] "H" "S" "D"']) }, r.anim);
        if (r.repondu) S.dessine(APD.tampon(680, 330, 'H → D ← S', TEAL));
      } },

    { titre: 'Écrire les arcs', source: 'Chapitre 3 · orientation du graphe',
      texte: 'Il faut maintenant écrire ces deux arcs dans la matrice d\'adjacence.',
      lecon: APD.r(C_UPDATEARC)
        + '<p>updateArc met <b>update.with</b> en (U, V) et <b>1 − update.with</b> en (V, U). Avec update.with = 0 (la valeur par défaut), la case (U, V) passe à 0 et la case (V, U) à 1 : c\'est l\'<b>arc V → U</b>.</p>',
      q: { p: 'Écris l\'appel updateArc qui oriente H → D et S → D dans aretes (avec update.with = 0, la valeur par défaut).', saisie: {
        verifier: APD.codeR(['updateArc(c("D", "D"), c("H", "S"), aretes)', 'updateArc(c("D", "D"), c("H", "S"), aretes, update.with = 0)', 'updateArc(c("D", "D"), c("H", "S"), aretes, 0)',
          'updateArc(U = c("D", "D"), V = c("H", "S"), adj_mat = aretes)', 'updateArc(c("D", "D"), c("S", "H"), aretes)', 'updateArc(c("D", "D"), c("S", "H"), aretes, update.with = 0)',
          'updateArc(c("H", "S"), c("D", "D"), aretes, update.with = 1)', 'updateArc(c("S", "H"), c("D", "D"), aretes, update.with = 1)', 'updateArc(c("H", "S"), c("D", "D"), aretes, 1)'],
          'Avec update.with = 0, l\'arc va de V vers U : U contient la variable où arrivent les flèches (deux fois), V les deux départs, chacun avec c(...).'),
        aide: 'un appel R', essai: 'updateArc(c("D", "D"), c("H", "S"), aretes)',
        ex: 'aretes &lt;- updateArc(c("D", "D"), c("H", "S"), aretes) : les cases (D, H) et (D, S) passent à 0, (H, D) et (S, D) restent à 1. Ce sont les arcs H → D et S → D.' } },
      async scene(S, r) {
        const cases = ['D-H', 'H-D', 'D-S', 'S-D'];
        await film(S, [fr(plan(M2, { cellules: cases, surligne: ['D-H', 'D-S'] }), 800), fr(plan(M3, { flash: ['D-H', 'D-S'], cellules: ['H-D', 'S-D'], couleurs: { 'D-H': TEAL, 'D-S': TEAL } }), 0)].slice(0, r.repondu ? 2 : 1), r.anim && r.repondu);
      } },

    { titre: 'Lire la matrice', source: 'Chapitre 3 · orientation du graphe',
      texte: 'La matrice après orientation (sortie du notebook, retrouvée avec Rscript) :',
      lecon: APD.r('aretes', R_M3)
        + '<p>Les lignes H et S ont un 1 dans la colonne D ; la ligne D a un 0 dans les colonnes H et S. Les trois autres liens, C − S, D − I et I − Hy, sont encore symétriques : ce sont toujours des arêtes.</p>',
      q: { p: 'Quelle case montre que le lien va de H vers D ? (clique-la)', o: [
        ['Ligne H, colonne D : elle vaut 1', true, 'On lit ligne → colonne : de H vers D. Et la case (D, H) vaut 0 : pas de retour. C\'est l\'arc H → D.', 'c-H-D'],
        ['Ligne D, colonne H : elle vaut 0', false, 'Cette case parle d\'un lien de D vers H : elle vaut 0, il n\'existe pas. Le lien de H vers D est en ligne H, colonne D.', 'c-D-H'],
        ['Ligne D, colonne I : elle vaut 1', false, 'Elle concerne D et I, pas H. Et (I, D) vaut aussi 1 : D − I est encore une arête.', 'c-D-I']] },
      scene(S, r) { S.dessine(plan(M3, { cles: !r.repondu, cellules: r.repondu ? ['H-D', 'D-H'] : [], surligne: r.repondu ? ['D-H'] : [] })); } },

    { titre: 'Un graphe cohérent', source: 'Chapitre 3 · orientation du graphe',
      texte: 'Il reste trois arêtes à orienter : C − S, D − I et I − Hy.',
      lecon: '<p>Le notebook demande de choisir leur orientation « de sorte à créer un graphe de connaissance <b>cohérent</b> » :</p>'
        + '<ul><li><b>sans cycle</b> : c\'est un DAG ;</li><li><b>sans nouvelle connexion convergente</b> : les tests n\'en ont trouvé qu\'une, H → D ← S. Une autre aurait une signature que les tests auraient vue.</li></ul>',
      q: { p: 'Pourquoi refuser une orientation qui crée une nouvelle connexion convergente ?', colonne: true, o: [
        ['Elle contredirait les tests, qui n\'ont trouvé que H → D ← S', true, 'Une convergente se reconnaît dans les données (indépendantes, puis dépendantes sachant Y). Les tests n\'en ont trouvé qu\'une : en ajouter une contredirait les données.'],
        ['Un DAG ne peut contenir qu\'une seule connexion convergente', false, 'Un DAG peut en contenir plusieurs. Ici, ce sont les données qui n\'en montrent qu\'une.'],
        ['Une connexion convergente crée un cycle', false, 'X → Y ← Z ne contient aucun cycle : depuis Y, aucune flèche ne repart. Le problème est ailleurs : les tests ne l\'ont pas vue.']] },
      scene(S) { S.dessine(plan(M3, { surligne: ['C-S', 'D-I', 'Hy-I'], labels: { 'C-S': '?', 'D-I': '?', 'Hy-I': '?' } })); } },

    { titre: 'Orienter D − I', source: 'Chapitre 3 · orientation du graphe',
      texte: 'Première arête : D − I.',
      lecon: '<p>Méthode : pour chaque arête, on essaie les deux sens. Un sens qui fait arriver une flèche sur une variable qui en reçoit déjà une, venue d\'une variable non reliée, crée une connexion convergente X → Y ← Z. Si les tests ne l\'ont pas trouvée, ce sens est interdit.</p>'
        + '<p>Ici, D reçoit déjà deux flèches : H → D et S → D.</p>',
      q: { p: 'Comment orienter D − I ?', colonne: true, o: [
        ['D → I', true, 'Avec I → D, on aurait H → D ← I et S → D ← I : deux connexions convergentes que les tests n\'ont pas trouvées (sachant D, H et I restent indépendantes). D → I ne crée rien de tel.'],
        ['I → D', false, 'D recevrait trois flèches : H → D ← I et S → D ← I seraient deux nouvelles connexions convergentes, absentes des tests.'],
        ['Au choix : les données ne disent rien', false, 'Elles disent quelque chose : I → D créerait des connexions convergentes que les tests n\'ont pas vues. Seul D → I est cohérent.']] },
      async scene(S, r) {
        const avant = plan(M3, { surligne: ['D-I'], labels: { 'D-I': '?' }, cellules: ['D-I', 'I-D'] });
        const faux = plan(oriente(M3, [['I', 'D']]), { couleurs: { 'D-I': ROUGE }, labels: { 'D-I': { t: 'I → D : interdit', c: ROUGE } }, noeuds: { D: 'halo' } });
        await film(S, [fr(avant, 700), fr(faux, 1300), fr(plan(M3b, { couleurs: { 'D-I': TEAL }, flash: ['I-D'], labels: { 'D-I': { t: 'D → I', c: TEAL } } }), 0)].slice(0, r.repondu ? 3 : 1), r.anim && r.repondu);
      } },

    { titre: 'Orienter I − Hy', source: 'Chapitre 3 · orientation du graphe',
      texte: 'Deuxième arête : I − Hy, maintenant que D → I.',
      lecon: '<p>Même méthode. I reçoit maintenant une flèche, venue de D. D et Hy ne sont pas reliées, et le test les trouve <b>dépendantes</b> (p corrigée 1,7 × 10<sup>−11</sup>, niveau 2).</p>',
      q: { p: 'Comment orienter I − Hy ?', colonne: true, o: [
        ['I → Hy', true, 'Avec Hy → I, on aurait D → I ← Hy : une convergente, qui exigerait D et Hy indépendantes sans rien savoir ; or elles sont dépendantes. I → Hy forme la série D → I → Hy, cohérente. (Remarque : la page de cours 8 du campus laissait ce choix libre ; c\'est une erreur, le graphique du notebook oriente bien I → Hy.)'],
        ['Hy → I', false, 'D → I ← Hy serait une connexion convergente : il faudrait D et Hy indépendantes sans rien savoir. Le test les trouve dépendantes (1,7 × 10⁻¹¹).'],
        ['Au choix : aucune orientation ne crée de convergente', false, 'Hy → I en créerait une : D → I ← Hy, contredite par les tests (D et Hy dépendantes).']] },
      async scene(S, r) {
        const avant = plan(M3b, { surligne: ['Hy-I'], labels: { 'Hy-I': '?' }, cellules: ['Hy-I', 'I-Hy'] });
        const faux = plan(oriente(M3b, [['Hy', 'I']]), { couleurs: { 'Hy-I': ROUGE }, labels: { 'Hy-I': { t: 'Hy → I : interdit', c: ROUGE } }, noeuds: { I: 'halo' } });
        await film(S, [fr(avant, 700), fr(faux, 1300), fr(plan(M4, { couleurs: { 'Hy-I': TEAL }, flash: ['Hy-I'], labels: { 'Hy-I': { t: 'I → Hy', c: TEAL } } }), 0)].slice(0, r.repondu ? 3 : 1), r.anim && r.repondu);
      } },

    { titre: 'Et C − S ?', source: 'Chapitre 3 · orientation du graphe',
      texte: 'Dernière arête : C − S.',
      lecon: '<p>S envoie déjà une flèche vers D. Essayons les deux sens :</p><ul><li>C → S donne C → S → D : une <b>série</b> ;</li><li>S → C donne C ← S → D : une <b>divergente</b>.</li></ul><p>Aucun cycle n\'est possible.</p>',
      q: { p: 'Que disent les données sur l\'orientation de C − S ?', colonne: true, o: [
        ['Rien : les deux sens sont cohérents, c\'est la connaissance du domaine qui choisit', true, 'Série et divergente ont la même signature : les tests ne peuvent pas trancher. Le graphique du notebook laisse d\'ailleurs C − S sans direction ; le monde 9 choisira S → C.'],
        ['C → S est imposé', false, 'C → S → D est une série, S → C donnerait une divergente : même signature, les tests ne les distinguent pas. Rien n\'impose C → S.'],
        ['S → C est imposé par les tests', false, 'Les tests ne distinguent pas la divergente C ← S → D de la série C → S → D. S → C sera un choix d\'expert (monde 9), pas un résultat des données.']] },
      scene(S, r) { S.dessine(plan(M4, { surligne: ['C-S', 'D-S'], labels: { 'C-S': r.repondu ? { t: 'au choix', c: BLEU } : '?' } })); } },

    { titre: 'Un arc n\'est pas une cause', source: 'Chapitre 3 · orientation du graphe',
      texte: 'Le graphe est presque orienté. Attention à ce qu\'on lui fait dire.',
      lecon: '<p><b>Un arc n\'est pas une preuve de causalité.</b> Les données fixent les arêtes qui restent et les connexions convergentes ; le reste de l\'orientation découle de la cohérence du graphe, ou de ce qu\'on sait par ailleurs (comme pour C − S).</p>',
      q: { p: 'Le graphe contient l\'arc S → D. Peut-on écrire « S cause le diabète » ?', colonne: true, o: [
        ['Non : l\'arc traduit des dépendances lues dans les données, pas une preuve de cause', true, 'Les tests disent qui dépend de qui et repèrent les convergentes. Affirmer une cause demande d\'autres arguments que ce graphe.'],
        ['Oui : la flèche va de S vers D', false, 'La flèche résume des dépendances et la cohérence du graphe. Elle ne prouve pas une cause.'],
        ['Oui, car S → D a été trouvé par les tests', false, 'Les tests ont trouvé la connexion convergente H → D ← S, c\'est-à-dire un schéma de dépendances. Cela ne démontre pas une cause.']] },
      scene(S, r) { S.dessine(plan(M4, { surligne: ['D-S'], labels: r.repondu ? { 'D-S': { t: '≠ cause', c: ROUGE } } : {} })); } },

    { titre: 'bnlearn : Grow-Shrink', source: 'Chapitre 3 · bnlearn',
      texte: 'Toutes les étapes du monde 8 peuvent se faire en une ligne.',
      lecon: APD.r(['dag <- gs(diabete)', 'plot(dag)'])
        + '<p>L\'algorithme qu\'on vient de reproduire à la main s\'appelle <b>Grow-Shrink (GS)</b>. Il appartient à la famille des algorithmes <b>basés sur la contrainte</b> : ils s\'appuient sur des tests d\'indépendance. À gauche, le graphe tracé par le notebook.</p>',
      q: { p: 'Sur le graphe de gs, quel lien reste sans direction ? (clique-le)', o: [
        ['C − S', true, 'gs laisse C − S sans direction : comme nous, il voit que les données ne tranchent pas. Le reste est identique à notre graphe : H → D ← S, D → I et I → Hy.', 'e-C-S'],
        ['D − I', false, 'D − I est orienté D → I, comme dans notre raisonnement : I → D aurait créé des convergentes non vues.', 'e-D-I'],
        ['I − Hy', false, 'I − Hy est orienté I → Hy, comme dans notre raisonnement : Hy → I aurait créé la convergente D → I ← Hy.', 'e-Hy-I']] },
      scene(S, r) {
        S.dessine(graphe(M4, { cles: !r.repondu, surligne: r.repondu ? ['C-S'] : [], labels: r.repondu ? { 'C-S': { t: 'sans direction', c: BLEU } } : {} }));
        S.dessine(console8(['> library(bnlearn)', '> dag <- gs(diabete)', '> plot(dag)', '# graphique du notebook (bnlearn absent ici)']));
      } },

    { titre: 'Une autre famille : Hill-Climbing', source: 'Chapitre 3 · bnlearn',
      texte: 'D\'autres familles d\'algorithmes existent.',
      lecon: APD.r(['dag_hc <- hc(diabete)', 'plot(dag_hc)'])
        + '<p>Les algorithmes <b>basés sur le score</b> forment une autre famille ; le plus connu est <b>Hill-Climbing (HC)</b>. Le notebook invite à comparer : à gauche le graphe de gs, à droite celui de hc, tous deux tracés par le notebook.</p>',
      q: { p: 'Que montre la comparaison ?', colonne: true, o: [
        ['Sur les mêmes données, les deux algorithmes ne donnent pas le même graphe', true, 'hc relie H et S (H → S), que les tests trouvaient indépendantes, et oriente D → H et D → S. D → I et I → Hy sont communs aux deux. Le résultat dépend de la méthode.'],
        ['Ils donnent le même graphe', false, 'Regarde les flèches autour de D : gs a H → D ← S, hc a D → H, D → S et un lien H → S en plus.'],
        ['hc a raison, puisqu\'il trouve plus de liens', false, 'Plus de liens ne veut pas dire meilleur : hc garde un lien H − S alors que les tests trouvaient H et S indépendantes. Le notebook demande seulement de comparer.']] },
      scene(S, r) {
        const diff = r.repondu ? { 'D-H': ROUGE, 'D-S': ROUGE, 'H-S': ROUGE } : {};
        S.dessine(`<g>${D.txt(24, 26, 'gs(diabete)', `font-size="15" font-weight="800" fill="${TEAL}" text-anchor="start" ${D.MONO}`)}${graphe(M4, { couleurs: diff })}
          <path d="M450 20V380" stroke="#d6deee" stroke-width="2" stroke-dasharray="6 6"/>
          <g transform="translate(455 0)">${D.txt(24, 26, 'hc(diabete)', `font-size="15" font-weight="800" fill="${TEAL}" text-anchor="start" ${D.MONO}`)}${graphe(MHC, { couleurs: diff })}</g></g>`);
      } },

    { titre: 'Les a priori', source: 'Chapitre 3 · bnlearn',
      texte: 'Quand on a une expertise sur l\'orientation de certains arcs, on peut la communiquer à l\'algorithme.',
      lecon: H.table(['Moyen', 'Code'], [['interdire un arc', '<code>gs(diabete, blacklist = data.frame("from" = "C", "to" = "S"))</code>'],
        ['forcer un arc', '<code>gs(diabete, whitelist = data.frame("from" = "S", "to" = "C"))</code>'],
        ['donner un ordre d\'apparition', '<code>gs(diabete, blacklist = tiers2blacklist(list(c("H", "S"), c("D", "I"), c("Hy", "C"))))</code>']])
        + '<p><b>blacklist</b> : arcs interdits ; <b>whitelist</b> : arcs imposés ; <b>tiers2blacklist</b> traduit un ordre d\'apparition des variables (partiel ou total) en liste d\'arcs interdits : aucun arc ne remonte vers un groupe précédent. Chaque liste d\'arcs est un data.frame à deux colonnes, from (départ) et to (arrivée).</p>'
        + '<p>Dans le notebook, les trois donnent le même graphe : celui de gs, avec l\'arc S → C.</p>',
      q: { p: 'Écris l\'appel gs qui impose l\'arc S → C.', saisie: {
        verifier: APD.codeR(['gs(diabete, whitelist = data.frame(from = "S", to = "C"))', 'gs(diabete, whitelist = data.frame("from" = "S", "to" = "C"))',
          'gs(x = diabete, whitelist = data.frame(from = "S", to = "C"))', 'gs(x = diabete, whitelist = data.frame("from" = "S", "to" = "C"))'],
          'Arc imposé = whitelist ; un data.frame avec les colonnes from et to.'),
        aide: 'un appel R', essai: 'gs(diabete, whitelist = data.frame(from = "S", to = "C"))',
        ex: 'gs(diabete, whitelist = data.frame(from = "S", to = "C")) : c\'est l\'appel exact du monde 9 pour obtenir le DAG du diabète.' } },
      async scene(S, r) {
        S.dessine(console8(['> whitelist = data.frame("from"="S", "to"="C")', '> plot(gs(diabete, whitelist=whitelist))', '# graphique du notebook'], { taille: 12 }));
        await film(S, [fr(graphe(M4, { surligne: ['C-S'], labels: { 'C-S': '?' } }), 700), fr(graphe(M5, { surligne: ['C-S'], couleurs: { 'C-S': TEAL }, labels: { 'C-S': { t: 'S → C imposé', c: TEAL } } }), 0)].slice(0, r.repondu ? 2 : 1), r.anim && r.repondu);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Le DAG du diabète est construit : S → C, S → D, H → D, D → I et I → Hy. C\'est lui que le monde 9 transforme en réseau bayésien.'
        + H.cle('on oriente d\'abord les <b>connexions convergentes</b> : (X, Z, Y) avec X et Z indépendantes, dépendantes sachant Y, et Y voisine des deux. On écrit un arc avec <code>updateArc</code> (1 en (U, V), 0 en (V, U)). '
          + 'On oriente le reste sans cycle et <b>sans créer de convergente</b> que les tests n\'ont pas vue ; ce que les données ne tranchent pas (C − S) se décide par expertise. Un arc n\'est pas une cause. '
          + '<code>gs(diabete)</code> (Grow-Shrink, basé sur la contrainte) fait tout en une ligne ; <code>hc</code> (Hill-Climbing, basé sur le score) peut donner un autre graphe ; <code>whitelist</code>, <code>blacklist</code> et <code>tiers2blacklist</code> transmettent les a priori.'),
      scene(S) { S.dessine(plan(M5)); } }
  ]
});
})();
