/* Monde 11 · Graphe de connaissance — niveaux m11-n1 à m11-n5 (version 2 : le jeu se suffit à lui-même, tout passe par R).
   Source (non affichée) : sessionChapitre3.ipynb (dossier analyse_de_probabilite), « Chapitre 3 : Graphe de connaissance et
   réseau bayésien » : étape 1 (readRDS, str, head), étape 2 (ncol, names, empty.graph, matrix, colnames, rownames, diag, amat,
   indepTest à trous, combn, apply, p.adjust « bonferroni », paires_indep, updateAretes, sous-tableaux diabeteDoui / diabeteDnon,
   ci.test, correction des deux tests, trios, triplets, p_valeurs_ci, paires_c_indep, les trois connexions, paires_c_dep,
   conv_vars avec nbr / intersect / %in% / identical / any, updateArc, orientation des arcs restants), « Découverte de la
   librairie bnlearn » (gs, hc, blacklist, whitelist, tiers2blacklist). Données : Diabete_dataset.rds (10 000 patients,
   6 facteurs OUI / NON). Ancienne version : ancien/mondes/monde8.js.
   bnlearn n'existe pas dans webR : donnees/bnlearn-leger.R (chargé par matiere.js) en redonne les fonctions, sans le préfixe
   bnlearn:: (écrit dans la source, il planterait ici). Signalé à l'écran au niveau 1 (« dans RStudio : library(bnlearn) »).
   Les trous de indepTest (n ≥ 50, effectifs attendus > 5, fisher.test) sont remplis comme dans la v1 (règle du khi-deux).
   La cellule « p_valeurs_ci <- » de la source est un exercice sans code : le jeu l'écrit avec apply + ci.test(test = "x2")
   + p.adjust « bonferroni », qui redonne les 60 valeurs de la source.
   Nombres vérifiés avec Rscript 4.6.1 (identiques aux sorties de la source) : str / head ; noms C D H Hy I S ; 15 p-valeurs
   brutes 0, 0.2882329, 5.185621e-06, … 8.983040e-96 ; corrigées 0, 1, 7.778431e-05, … 1.347456e-94 ; paires_indep (C,H) (H,Hy)
   (H,I) (H,S) ; indepTest("S","I") 8.98304e-96, sachant D : 0.9053318 (D = OUI, 5 025 patients) et 0.1813274 (D = NON, 4 975,
   Fisher, attendu 3,678) ; ci.test S, I | D x2 = 2.1344, df = 2, p = 0.3439651 ; p.adjust des deux : 1.796608e-95 6.879302e-01 ;
   triplets 3 × 60 ; p_valeurs_ci (60 valeurs de la source) ; 6 arêtes retirées (C-D|S, C-Hy|D, C-I|D, D-Hy|I, Hy-S|D, I-S|D),
   squelette C-S, D-S, D-H, D-I, Hy-I ; conv_vars "H" "S" "D" ; matrice après updateArc = celle de la source ; gs(diabete) :
   C – S, S → D, H → D, D → I, I → Hy ; hc(diabete) : S → C, D → S, H → S, D → H, D → I, I → Hy ; blacklist C → S, whitelist S → C
   et tiers2blacklist(list(c("H","S"), c("D","I"), c("Hy","C"))) : S → C, S → D, H → D, D → I, I → Hy.
   Code (Dayan, 2026-12-08) : uniquement les lignes de la source, telles quelles (préfixe bnlearn:: retiré). Hors source,
   inévitables : graphe = empty.graph(…) et x[3] %in% intersect(nbr(…), (préfixe retiré) ; les trous de indepTest remplis ;
   les cellules d'exercice vides (p_valeurs_ci, les deux appels updateArc). Sans code (scène ou QCM) : cases visées par cbind,
   nombre d'arêtes, setdiff, nbr / intersect, z vecteur, update.with. Nombres des QCM calculés avec R hors source : C, D
   sachant S (sous-tableaux 0,193 / 0,0911 ; corrigé 0,166).
   Scènes : le graphe des 6 variables (même disposition que plot) et sa matrice ; quand R a calculé une matrice d'adjacence,
   la scène la relit (valeur .m11(m) : les 36 cases codées en un seul nombre, colonne par colonne) et la dessine.
   Progression (PROGRESSION-R.md) : données en rappel au niveau 1, acquises ensuite ; combn, tests exacts (indepTest) et
   p.adjust en rappel jusqu'au niveau 2, acquis au niveau 3 ; graphe (empty.graph, amat, matrice d'adjacence avec colnames,
   rownames, diag) nouveau au niveau 1, rappel aux niveaux 2-3, acquis aux niveaux 4-5 ; couper (combn + apply + indepTest +
   p.adjust, updateAretes) nouveau au niveau 2, rappel ensuite ; ci.test nouveau au niveau 3, rappel ensuite ; orienter
   (connexions, conv_vars, updateArc) nouveau au niveau 4, rappel au niveau 5 ; algorithmes (gs, hc, blacklist, whitelist,
   tiers2blacklist) nouveaux au niveau 5. */
(() => {
const { D, H } = JEU;
const T = D.txt;
const TEAL = '#0e7490', TEALF = '#cdeaf0', BLEU = '#2554c7', VERT = '#157347', ROUGE = '#b42318', ENCRE = '#1b2440', GRIS = '#9aa6bd', PALE = '#c3cde0', ORANGE = '#c2410c', JAUNE = '#ffd84d';
const att = (taille, coul = ENCRE, gras = 800) => `font-size="${taille}" font-weight="${gras}" fill="${coul}"`;
const G = ' text-anchor="start"';
const fait = (r, k) => r.i > k || (r.i === k && r.repondu);
const neuf = (r, k) => (r.i === k && r.repondu ? 'new' : '');
const virg = (v, d = 3) => String(Math.round(v * 10 ** d) / 10 ** d).replace('.', ',');
const encadre = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 14}" fill="${o.fond || '#fff'}" stroke="${o.trait || '#d6deee'}" stroke-width="${o.ep || 2}"/>`;
/* panneau « Ton script » : SCRIPT = [[étape, ligne], …] (étape −1 : écrit avant le niveau) */
function script(SCRIPT, r) {
  const lignes = SCRIPT.filter(([k]) => fait(r, k)).map(([, l]) => l);
  const neuves = SCRIPT.filter(([k]) => r.i === k && r.repondu).length;
  return H.code(lignes, neuves ? lignes.length - 1 : -1);
}
/* p-valeur écrite comme un humain : 0,742 ; 7,8·10⁻⁵ ; p ≈ 0 */
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻' };
function fp(x) {
  if (x === 0) return '0';
  if (x >= 0.001) return String(+x.toPrecision(3)).replace('.', ',');
  const [m, e] = x.toExponential(1).split('e');
  return m.replace('.', ',') + '·10' + String(+e).split('').map(c => SUP[c]).join('');
}
const lp = x => (x === 0 ? 'p ≈ 0' : 'p = ' + fp(x));

/* =====================================================================
   Le graphe des six variables et sa matrice d'adjacence
   ===================================================================== */
const NOMS = ['C', 'D', 'H', 'Hy', 'I', 'S'];
/* même disposition que plot(graphe) : S en haut, I et Hy à droite, H en bas, D et C à gauche */
const POS = { S: [215, 52], I: [350, 128], Hy: [350, 282], H: [215, 358], D: [80, 282], C: [80, 128] };
const RN = 25;
const cle = (u, v) => (NOMS.indexOf(u) < NOMS.indexOf(v) ? `${u}-${v}` : `${v}-${u}`);
const PAIRES = [];                        // les 15 paires, dans l'ordre de combn(noms_variables, 2)
NOMS.forEach((u, i) => NOMS.slice(i + 1).forEach(v => PAIRES.push([u, v])));
/* matrice : { 'U-V': 0 | 1 } = case ligne U, colonne V */
const mat = f => { const m = {}; NOMS.forEach(u => NOMS.forEach(v => { m[`${u}-${v}`] = u === v ? 0 : f(u, v); })); return m; };
const retire = (m, l) => { const n = { ...m }; l.forEach(([u, v]) => { n[`${u}-${v}`] = 0; n[`${v}-${u}`] = 0; }); return n; };
const oriente = (m, l) => { const n = { ...m }; l.forEach(([u, v]) => { n[`${u}-${v}`] = 1; n[`${v}-${u}`] = 0; }); return n; };
const VIDE = mat(() => 0);
const UNS = (() => { const m = {}; NOMS.forEach(u => NOMS.forEach(v => { m[`${u}-${v}`] = 1; })); return m; })();   // avant diag(aretes) <- 0
const M0 = mat(() => 1);                                                         // graphe complet, 15 arêtes
const INDEP = [['C', 'H'], ['H', 'Hy'], ['H', 'I'], ['H', 'S']];                 // paires_indep
const M1 = retire(M0, INDEP);                                                    // 11 arêtes
const CINDEP = [['C', 'D', 'S'], ['C', 'Hy', 'D'], ['C', 'I', 'D'], ['D', 'Hy', 'I'], ['Hy', 'S', 'D'], ['I', 'S', 'D']];   // une variable témoin par arête
const M2 = retire(M1, CINDEP);                                                   // squelette : 5 arêtes
const M3 = oriente(M2, [['H', 'D'], ['S', 'D']]);                                // la connexion convergente
const M4 = oriente(M3, [['D', 'I'], ['I', 'Hy']]);                               // = gs(diabete) : C – S sans direction
const M5 = oriente(M4, [['S', 'C']]);                                            // = gs avec blacklist C → S ou whitelist S → C
const M5b = oriente(M4, [['C', 'S']]);                                           // = gs avec blacklist S → C ou whitelist C → S
const MHC = oriente(VIDE, [['D', 'S'], ['D', 'H'], ['H', 'S'], ['S', 'C'], ['D', 'I'], ['I', 'Hy']]);   // hc(diabete)
const FANT1 = INDEP.map(([u, v]) => cle(u, v));
const FANT2 = [...FANT1, ...CINDEP.map(([u, v]) => cle(u, v))];
/* R renvoie .m11(m) = somme des 2^k sur les cases à 1 (k = ligne + 6 × colonne, en partant de 0) : on la décode */
function deR(v) {
  if (v == null || !Number.isFinite(v)) return null;
  const m = {};
  NOMS.forEach((u, i) => NOMS.forEach((w, j) => { m[`${u}-${w}`] = Math.floor(v / 2 ** (i + 6 * j)) % 2; }));
  return m;
}
/* expressions des valeurs (lues après chaque exécution, jamais affichées) : la matrice ou les p-valeurs codées en un nombre */
const M11 = e => `(function(m) { m <- as.matrix(m); if (!identical(dim(m), c(6L, 6L))) NA else sum((m == 1) * 2^(0:35)) })(${e})`;
const M11P = e => `(function(p) if (!is.numeric(p) || length(p) != 15) NA else sum((p > 0.05) * 2^(0:14)))(${e})`;
const M11Q = k => `(function(p) if (!is.numeric(p) || length(p) != 60) NA else sum((p[${(k - 1) * 30} + 1:30] > 0.05) * 2^(0:29)))(p_valeurs_ci)`;
const nbAretes = m => PAIRES.filter(([u, v]) => m[`${u}-${v}`] || m[`${v}-${u}`]).length;

/* étiquette arrondie posée sur une arête */
function etiquette(x, y, t, c = ENCRE, fond = '#fff') {
  const w = [...t].length * 7.2 + 16;
  return `<g><rect x="${x - w / 2}" y="${y - 11}" width="${w}" height="22" rx="11" fill="${fond}" stroke="${c}" stroke-width="1.6"/>${T(x, y + 4.5, t, `font-size="12.5" font-weight="800" fill="${c}"`)}</g>`;
}
const LT = { 'C-Hy': 0.3, 'D-I': 0.7, 'H-S': 0.68 };   // les trois diagonales se croisent au centre : étiquettes décalées
const milieu = k => { const [u, v] = k.split('-'), t = LT[k] ?? 0.5, a = POS[u], b = POS[v]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };

/* le graphe de la matrice m : arête si (U,V) et (V,U) valent 1, arc U → V si seul (U,V) vaut 1.
   o = { fantomes: [arêtes retirées, en pointillé], labels: { 'U-V': texte | {t, c} }, surligne: [arêtes], couleurs: { 'U-V': c },
         noeuds: { X: 'halo' | 'obs' | 'obsHalo' | 'eteint' }, seuls: [nœuds visibles], cles: data-k sur nœuds et arêtes, dx } */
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
    if (surl.includes(k)) halos += `<path d="M${pa[0]} ${pa[1]}L${pb[0]} ${pb[1]}" stroke="${JAUNE}" stroke-width="14" stroke-linecap="round" opacity=".8"/>`;
    const zone = o.cles ? `<path class="m11-z" d="M${pa[0]} ${pa[1]}L${pb[0]} ${pb[1]}" stroke="#f59e0b" stroke-width="20" stroke-linecap="round"/>` : '';
    liens += `<g${o.cles ? ` data-k="e-${k}"` : ''}>${zone}${t}</g>`;
  });
  Object.entries(lab).forEach(([k, t]) => { const [x, y] = milieu(k), obj = typeof t === 'object'; etiq += etiquette(x, y, obj ? t.t : t, obj ? t.c : ENCRE); });
  NOMS.filter(n => !o.seuls || o.seuls.includes(n)).forEach(n => {
    const [x, y] = POS[n], e = nds[n];
    nh += (e === 'halo' || e === 'obsHalo' ? `<circle cx="${x}" cy="${y}" r="${RN + 9}" fill="${JAUNE}" opacity=".75"/>` : '')
      + APD.noeud(x, y, n, { r: RN, k: o.cles ? 'n-' + n : '', fond: e === 'obs' || e === 'obsHalo' ? '#cbd5e1' : e === 'eteint' ? '#f4f7fc' : '#fff', couleur: e === 'eteint' ? GRIS : TEAL });
  });
  const h = `<g>${halos}${liens}${etiq}${nh}</g>`;
  return o.dx ? `<g transform="translate(${o.dx} ${o.dy || 0})">${h}</g>` : h;
}

/* la matrice d'adjacence. o = { cellules: [cases encadrées], flash: [cases en jaune], titre, cles, ligne, x, y } */
function matrice(m, o = {}) {
  const MX = o.x ?? 532, MY = o.y ?? 40, MC = o.c ?? 41, hl = o.cellules || [], fl = o.flash || [];
  let h = T(MX + MC + 3 * MC, MY + 4, o.titre ?? 'aretes', `${att(15)} ${D.MONO}`);
  NOMS.forEach((n, j) => { h += T(MX + MC + j * MC + MC / 2, MY + 28, n, att(15, TEAL)); });
  NOMS.forEach((n, i) => {
    if (o.ligne === n) h += `<rect x="${MX}" y="${MY + MC + i * MC}" width="${7 * MC}" height="${MC}" rx="8" fill="${JAUNE}" opacity=".45"/>`;
    h += T(MX + MC / 2, MY + MC + i * MC + 26, n, att(15, TEAL));
  });
  NOMS.forEach((u, i) => NOMS.forEach((v, j) => {
    const k = `${u}-${v}`, val = m[k], x = MX + MC + j * MC + 2, y = MY + MC + i * MC + 2, diag = u === v, enc = hl.includes(k);
    const fond = fl.includes(k) ? JAUNE : diag ? '#e5e9f2' : val ? TEALF : '#fff';
    const bord = enc ? '#f59e0b' : diag ? '#d6deee' : val ? TEAL : PALE;
    h += `<g${o.cles && !diag ? ` data-k="c-${k}"` : ''}><rect class="cadre" x="${x}" y="${y}" width="${MC - 4}" height="${MC - 4}" rx="6" fill="${fond}" stroke="${bord}" stroke-width="${enc ? 4 : 1.6}"/>`
      + T(x + (MC - 4) / 2, y + 24, val, `${att(16, val ? TEAL : GRIS)} ${D.MONO}`) + '</g>';
  }));
  if (o.legende !== false) h += T(MX + 3.5 * MC, MY + 7 * MC + 26, 'case (ligne U, colonne V) = 1 : lien de U vers V', 'font-size="13" fill="#55607a"');
  return `<g>${h}</g>`;
}
const plan = (m, o = {}) => graphe(m, o) + matrice(m, o.mat || {});

/* petit film : une suite d'images SVG ; sans animation, on pose la dernière */
const fr = (svg, ms = 450) => ({ svg, ms });
async function film(S, images, anim) {
  const g = S.dessine(`<g>${(anim ? images[0] : images[images.length - 1]).svg}</g>`);
  if (!anim) return g;
  for (let i = 1; i < images.length; i++) { await S.pause(images[i - 1].ms); g.innerHTML = images[i].svg; }
  return g;
}
/* les arêtes de m apparaissent une à une, dans l'ordre de combn */
function filmAretes(m, o = {}) {
  const f = [fr(graphe(VIDE, o) + (o.extra || ''), 250)];
  let n = VIDE;
  PAIRES.forEach(([u, v]) => {
    if (!m[`${u}-${v}`] && !m[`${v}-${u}`]) return;
    n = { ...n, [`${u}-${v}`]: m[`${u}-${v}`], [`${v}-${u}`]: m[`${v}-${u}`] };
    f.push(fr(graphe(n, { ...o, surligne: [`${u}-${v}`] }) + (o.extra || ''), 170));
  });
  f.push(fr(graphe(m, o) + (o.extra || ''), 0));
  return f;
}
const compteur = (n, x = 690, y = 190) => T(x, y, `${n}`, `font-size="62" font-weight="900" fill="${TEAL}"`) + T(x, y + 36, n > 1 ? 'arêtes' : 'arête', att(19));
const consoleM = (lignes, o = {}) => APD.console({ x: 448, y: 22, w: 440, taille: 13, titre: 'Console R', ...o, lignes });

JEU.css(`
.m11-z{stroke-opacity:0}
.cible:hover .m11-z,.cible:focus-visible .m11-z{stroke-opacity:.22}
`);

/* =====================================================================
   Niveau 1 · Le graphe complet — les données (rappel), DAG, empty.graph, matrice d'adjacence (ligne → colonne, arête, arc,
   diagonale), matrix + colnames + rownames + diag, amat(graphe) <- aretes, nombre d'arêtes.
   Source : chapitre 3, introduction, étape 1 (cellules 1 à 4), étape 2 (cellules 5 à 12).
   ===================================================================== */
const HEAD = [['OUI', 'OUI', 'NON', 'NON', 'OUI', 'OUI'], ['OUI', 'OUI', 'NON', 'NON', 'NON', 'OUI'], ['OUI', 'OUI', 'NON', 'NON', 'NON', 'OUI'],
  ['NON', 'NON', 'NON', 'NON', 'NON', 'NON'], ['OUI', 'OUI', 'NON', 'OUI', 'NON', 'OUI'], ['OUI', 'OUI', 'NON', 'NON', 'NON', 'OUI']];   // head(diabete)
function tableau(o = {}) {
  const x0 = o.x ?? 470, y0 = 34, cw = 64, lh = 34;
  let h = encadre(x0 - 14, y0 - 6, 7 * cw + 22, 9 * lh, {}) + T(x0 + 3.5 * cw, y0 + 20, 'diabete : 10 000 lignes × 6 colonnes', att(14, '#55607a', 700));
  NOMS.forEach((n, j) => { h += T(x0 + cw + j * cw + cw / 2, y0 + 20 + lh, n, att(16, TEAL)); });
  HEAD.forEach((l, i) => {
    h += T(x0 + cw / 2, y0 + 20 + (i + 2) * lh, String(i + 1), 'font-size="13" fill="#55607a"');
    l.forEach((v, j) => { h += T(x0 + cw + j * cw + cw / 2, y0 + 20 + (i + 2) * lh, v, `font-size="14" font-weight="700" fill="${v === 'OUI' ? VERT : '#55607a'}" ${D.MONO}`); });
  });
  h += T(x0 + 3.5 * cw, y0 + 20 + 8 * lh, '… 9 994 autres patients', 'font-size="13" fill="#55607a"');
  return `<g>${h}</g>`;
}
/* trois petits graphes à trois nœuds, dans des cadres cliquables */
function minis(liste, o = {}) {
  let h = '';
  liste.forEach((g, i) => {
    const x0 = 30 + i * 290, P = { [g.n[0]]: [x0 + 60, 130], [g.n[1]]: [x0 + 200, 130], [g.n[2]]: [x0 + 130, 255] };
    if (g.n[3]) P[g.n[3]] = [x0 + 130, 340];
    const vu = o.verdicts;
    h += `<g ${o.cles ? `data-k="${g.k}"` : ''}><rect class="cadre" x="${x0}" y="22" width="260" height="${g.n[3] ? 360 : 300}" rx="18" fill="${vu && g.ok ? '#e3f6ec' : '#fff'}" stroke="#d6deee" stroke-width="2"/>`
      + T(x0 + 130, 60, g.nom, att(17))
      + g.arcs.map(([a, b]) => APD.arc(P[a], P[b], { r: 25, oriente: g.oriente, couleur: ENCRE, ep: 3 })).join('')
      + Object.keys(P).map(n => APD.noeud(P[n][0], P[n][1], n, { r: 25, couleur: TEAL })).join('')
      + (vu ? T(x0 + 130, g.n[3] ? 378 : 306, g.verdict, att(14.5, g.ok ? VERT : ROUGE)) : '') + '</g>';
  });
  return `<g>${h}</g>`;
}
const MINI_COURS = [
  { k: 'g-dag', nom: 'graphe 1', n: ['X', 'Y', 'Z'], arcs: [['X', 'Y'], ['Y', 'Z'], ['X', 'Z']], oriente: true, ok: true, verdict: 'DAG' },
  { k: 'g-cyc', nom: 'graphe 2', n: ['X', 'Y', 'Z'], arcs: [['X', 'Y'], ['Y', 'Z'], ['Z', 'X']], oriente: true, ok: false, verdict: 'cycle X → Y → Z → X' }
];
const MINI_Q = [
  { k: 'g1', nom: 'graphe A', n: ['A', 'B', 'C', 'E'], arcs: [['A', 'C'], ['B', 'C'], ['C', 'E']], oriente: true, ok: true, verdict: 'DAG' },
  { k: 'g2', nom: 'graphe B', n: ['A', 'B', 'C'], arcs: [['A', 'B'], ['B', 'C'], ['C', 'A']], oriente: true, ok: false, verdict: 'cycle A → B → C → A' },
  { k: 'g3', nom: 'graphe C', n: ['A', 'B', 'C'], arcs: [['A', 'B'], ['B', 'C']], oriente: false, ok: false, verdict: 'liens sans direction' }
];
const MEX = oriente(retire(VIDE, []), [['H', 'D']]);
MEX['S-I'] = 1; MEX['I-S'] = 1;                                                   // exemple : arête S − I et arc H → D
const MDI = oriente(VIDE, [['D', 'I']]);

const SCRIPT1 = [
  [-1, 'library(bnlearn)   # dans RStudio'],
  [1, '# 1. Les données (déjà connu)'], [1, 'diabete <- readRDS("./Diabete_dataset.rds")'], [1, 'nb_variables <- ncol(diabete)'], [1, 'noms_variables <- names(diabete)'],
  [3, '# 2. Un graphe sans lien'], [3, 'graphe = empty.graph(noms_variables)'],
  [5, '# 3. La matrice du graphe complet'], [5, 'aretes <- matrix(data = 1, nrow = nb_variables, ncol = nb_variables)'], [5, 'colnames(aretes) <- noms_variables'],
  [5, 'rownames(aretes) <- noms_variables'], [5, 'diag(aretes) <- 0'],
  [6, '# 4. La donner au graphe'], [6, 'amat(graphe) <- aretes'], [6, 'plot(graphe)'],
];
function panneau1(r) {
  const nb = [H.champ('Données', fait(r, 1) ? '10 000 patients, 6 variables OUI / NON' : 'Diabete_dataset.rds', neuf(r, 1))];
  if (fait(r, 2)) nb.push(H.champ('Le but', 'un DAG : flèches, sans cycle', neuf(r, 2)));
  if (fait(r, 3)) nb.push(H.champ('graphe', '6 nœuds, 0 arête', neuf(r, 3)));
  if (fait(r, 4)) nb.push(H.champ('Matrice d\'adjacence', 'case (U, V) = 1 : lien U → V', neuf(r, 4)));
  if (fait(r, 6)) nb.push(H.champ('graphe', 'complet : 15 arêtes', neuf(r, 6)));
  return script(SCRIPT1, r) + H.env('data', 'Le graphe', 'ce qu\'on construit', nb.join(''));
}
const L_DATA = 'diabete <- readRDS("./Diabete_dataset.rds")';
const DEB_G = 'graphe = empty.graph(noms_variables)';
const DEB_A = 'aretes <- matrix(data = 1, nrow = nb_variables, ncol = nb_variables)\ncolnames(aretes) <- noms_variables\nrownames(aretes) <- noms_variables\ndiag(aretes) <- 0';

JEU.niveau('m11-n1', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: L_DATA + '\nnb_variables <- ncol(diabete)\nnoms_variables <- names(diabete)' },
  description: 'Les six variables du diabète, le graphe où tout est relié à tout, et sa matrice d\'adjacence construite dans R',
  astuce: 'Choisis le code dans les menus : il tourne pour de vrai dans R (▶ Exécuter, gratuit). Le graphe (à gauche) et sa matrice (à droite) disent toujours la même chose.',
  panneau: panneau1,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Un fichier décrit <b>10 000 patients</b>. Pour chacun, six variables valent OUI ou NON : C, D, H, Hy, I et S (D : être diabétique). Certaines dépendent les unes des autres : lesquelles ?
        <p>Plutôt que de lire des dizaines de tests un par un, on va <b>dessiner un graphe</b> : un nœud par variable, un lien quand deux variables dépendent l'une de l'autre.</p>
        <p>Ta mission sur ce monde : <b>construire ce graphe dans R, à partir des données</b>, test après test, puis orienter ses liens. Il servira au monde 12, les réseaux bayésiens.</p>
        <p>Ce niveau pose le point de départ : les données, puis le <b>graphe complet</b> et sa <b>matrice d'adjacence</b>.</p>`,
      async scene(S, r) {
        const images = NOMS.map((n, i) => fr(graphe(VIDE, { seuls: NOMS.slice(0, i + 1), noeuds: { [n]: 'halo' } }) + tableau(), 300));
        images.push(fr(graphe(VIDE) + tableau() + D.bulle(215, 190, 'Quels liens ?', { taille: 16 }), 0));
        await film(S, images, r.anim);
      } },

    { titre: 'Les données',
      cours: [
        { texte: '<p>Rappel du monde 1 : le tableau <code>diabete</code> se relit depuis le fichier <code>Diabete_dataset.rds</code> ; <code>str</code> et <code>head</code> décrivent son contenu.</p>',
          faire: 'Exécute.', action: { r: 'str(diabete)\nhead(diabete)', lignes: 2 },
          apres: '<p>10 000 lignes (les patients), 6 colonnes (les variables). Chaque variable est un <b>facteur</b> à deux modalités (levels), OUI et NON. Chaque colonne deviendra un <b>nœud</b> du graphe.</p>',
          scene: S => S.dessine(tableau({ x: 230 })) }
      ],
      q: { p: 'Écris le début du script : charger les données, puis ranger le nombre de variables et leurs noms.', r: {
        depart: 'diabete <- ___\nnb_variables <- ___\nnoms_variables <- ___\nnb_variables\nnoms_variables',
        choix: [
          ['readRDS("./Diabete_dataset.rds")', ['readRDS(./Diabete_dataset.rds)', 'Sans guillemets, R cherche un objet nommé Diabete_dataset.rds, qui n\'existe pas : erreur « objet introuvable ». Un nom de fichier s\'écrit entre guillemets.'], ['str("./Diabete_dataset.rds")', 'str décrit son argument (ici, le texte du nom) mais ne lit pas le fichier : diabete vaut NULL.']],
          ['ncol(diabete)', ['nrow(diabete)', 'nrow compte les lignes : 10 000, les patients. Les variables sont les colonnes.'], ['head(diabete)', 'head donne les 6 premières lignes du tableau, pas un nombre.']],
          ['names(diabete)', ['diabete$names', 'Le $ prend une colonne : diabete n\'a pas de colonne « names », R renvoie NULL.'], ['head(diabete)', 'head donne les premières lignes du tableau, pas les noms des colonnes.']]
        ],
        indices: ['Rappel du monde 1 : la fonction qui relit un fichier .rds (nom entre guillemets), puis le nombre de colonnes et leurs noms.'],
        valeurs: ['nb_variables'],
        ex: 'nb_variables vaut 6 et noms_variables contient "C" "D" "H" "Hy" "I" "S" : les six nœuds du futur graphe.' } },
      async scene(S, r) {
        if (!r.repondu) { S.dessine(tableau()); return; }
        const images = NOMS.map((n, i) => fr(graphe(VIDE, { seuls: NOMS.slice(0, i + 1), noeuds: { [n]: 'halo' } }) + tableau(), 220));
        images.push(fr(graphe(VIDE) + tableau(), 0));
        await film(S, images, r.anim);
      } },

    { titre: 'Un DAG',
      cours: [
        { texte: H.def('Graphe de connaissance :', 'un dessin où chaque <b>nœud</b> est une variable et chaque <b>lien</b> une relation de dépendance. Il montre d\'un coup qui dépend de qui, en tenant compte de toutes les variables à la fois.')
            + '<p>Un lien peut être de deux sortes :</p>',
          faire: 'Compare les deux sortes de lien.', action: { bascule: ['arête X − Y', 'arc X → Y'] },
          apres: ['<p>Une <b>arête</b> (X − Y) : un lien <b>sans direction</b>.</p>', '<p>Un <b>arc</b> (X → Y) : un lien <b>orienté</b>, une flèche.</p>'],
          scene: (S, c) => S.dessine(`<g>${APD.arc([260, 200], [640, 200], { r: 44, oriente: c.choix === 1, couleur: ENCRE, ep: 5 })}${APD.noeud(260, 200, 'X', { r: 44, couleur: TEAL, taille: 22 })}${APD.noeud(640, 200, 'Y', { r: 44, couleur: TEAL, taille: 22 })}`
            + T(450, 300, c.choix === 1 ? 'arc X → Y' : c.choix === 0 ? 'arête X − Y' : '', att(20)) + '</g>') },
        { texte: H.def('DAG (Directed Acyclic Graph, graphe orienté acyclique) :', 'des nœuds reliés par des <b>arcs</b> (des flèches), <b>sans cycle</b> : en suivant les flèches, on ne revient jamais à son point de départ.')
            + '<p>C\'est sur ce type de graphe que reposent les réseaux bayésiens. C\'est lui qu\'on veut obtenir à la fin du monde.</p>',
          faire: 'Regarde les deux graphes.', action: { bascule: ['graphe 1', 'graphe 2'] },
          apres: ['<p>Toutes les flèches vont « vers l\'avant » : depuis Z, on ne repart nulle part. C\'est un <b>DAG</b>.</p>', '<p>X → Y → Z → X : en suivant les flèches, on revient en X. C\'est un <b>cycle</b> : ce n\'est pas un DAG.</p>'],
          scene: (S, c) => S.dessine(minis(MINI_COURS.filter((_, i) => c.vus?.has(i) || c.choix === i), { verdicts: true })) }
      ],
      q: { p: 'Lequel de ces graphes est un DAG ? (tu peux cliquer dessus)', colonne: true, o: [
        ['Le graphe A : A → C, B → C et C → E', true, 'Toutes les liaisons sont des flèches, et aucun chemin fléché ne revient à son départ. C\'est un DAG.', 'g1'],
        ['Le graphe B : A → B → C → A', false, 'En suivant les flèches A → B → C → A, on revient en A : c\'est un cycle. Un DAG est acyclique.', 'g2'],
        ['Le graphe C : A − B − C, sans flèches', false, 'Ses liens n\'ont pas de direction : ce sont des arêtes, pas des arcs. Un DAG est orienté.', 'g3']] },
      scene: (S, r) => S.dessine(minis(MINI_Q, { cles: !r.repondu, verdicts: r.repondu })) },

    { titre: 'Un graphe sans lien : empty.graph',
      cours: [
        { texte: '<p>Pour manipuler des graphes, R a un paquet : <b>bnlearn</b> (bayesian network learning). <b>Dans RStudio</b>, on le charge d\'abord avec <code>library(bnlearn)</code>. Dans le jeu, une version légère du paquet est déjà chargée : mêmes fonctions, mêmes arguments, mêmes résultats.</p>'
            + '<p><code>empty.graph(noms)</code> crée un graphe avec <b>un nœud par nom</b> et <b>aucun lien</b>.</p>',
          faire: 'Exécute.', action: { r: 'library(bnlearn)\n' + DEB_G + '\nplot(graphe)', valeurs: [M11('amat(graphe)')] },
          apres: '<p><code>plot</code> dessine le graphe sous la console : six cercles (les nœuds), aucun lien.</p>',
          scene: (S, c) => S.dessine(graphe(deR(c.R[M11('amat(graphe)')]) || VIDE, { seuls: c.fait ? NOMS : [] }) + (c.fait ? compteur(0) : '')) }
      ],
      q: { p: 'Crée le graphe de départ : un nœud par variable, aucun lien.', r: {
        depart: 'graphe = ___(___)\nplot(graphe)',
        choix: [
          ['empty.graph', ['amat', 'amat lit la matrice d\'un graphe qui existe déjà ; il ne crée pas de graphe à partir de noms. R s\'arrête sur une erreur.'], ['plot', 'plot dessine ; il ne fabrique pas d\'objet graphe.']],
          ['noms_variables', ['nb_variables', 'empty.graph attend les noms des nœuds (un vecteur de textes), pas leur nombre.'], ['"noms_variables"', 'Entre guillemets, c\'est un seul texte : le graphe aurait un seul nœud, nommé « noms_variables ».']]
        ],
        indices: ['Une fonction de bnlearn qui crée un graphe vide.', 'Son argument : les noms des nœuds.'],
        valeurs: [M11('amat(graphe)')],
        ex: 'graphe a 6 nœuds et 0 arc : c\'est le point de départ.' } },
      scene: (S, r) => S.dessine(graphe(VIDE, { seuls: r.repondu ? NOMS : [] }) + (r.repondu ? compteur(0) : '')) },

    { titre: 'La matrice d\'adjacence',
      cours: [
        { texte: H.def('Matrice d\'adjacence (adjacency matrix) :', 'un tableau carré, une ligne et une colonne par variable. La case (ligne U, colonne V) vaut <b>1</b> s\'il y a un lien <b>de U vers V</b>, <b>0</b> sinon.')
            + '<p>On la lit toujours <b>ligne → colonne</b>. La diagonale vaut 0 : une variable n\'est pas reliée à elle-même.</p>',
          faire: 'Clique les cases (ligne S, colonne I) et (ligne I, colonne S).', action: { clic: ['c-S-I', 'c-I-S'] },
          apres: '<p>Les deux cases valent 1 : un lien de S vers I et un lien de I vers S. Une <b>arête</b> S − I s\'écrit avec <b>deux 1 symétriques</b>.</p>',
          scene: (S, c) => S.dessine(plan(MEX, { surligne: c.fait ? ['I-S'] : [], mat: { cles: true, titre: 'exemple', cellules: [...(c.vus || [])].map(k => k.slice(2)) } })) },
        { texte: '<p>Et un arc ?</p>',
          faire: 'Clique les cases (ligne H, colonne D) et (ligne D, colonne H).', action: { clic: ['c-H-D', 'c-D-H'] },
          apres: '<p>Un seul 1, en (H, D) : un lien de H vers D, pas de retour. Un <b>arc</b> H → D s\'écrit avec <b>1 en (H, D)</b> et <b>0 en (D, H)</b>.</p>',
          scene: (S, c) => S.dessine(plan(MEX, { surligne: c.fait ? ['D-H'] : [], mat: { cles: true, titre: 'exemple', cellules: [...(c.vus || [])].map(k => k.slice(2)) } })) }
      ],
      q: { p: 'Dans une matrice d\'adjacence, la case (ligne D, colonne I) vaut 1 et la case (ligne I, colonne D) vaut 0. Quel lien représente-t-elle ?', colonne: true, o: [
        ['L\'arc D → I', true, 'Ligne D, colonne I : un lien de D vers I. Le retour (I, D) vaut 0 : pas de lien de I vers D. C\'est un arc.'],
        ['L\'arc I → D', false, 'Il faudrait un 1 en (I, D), ligne I, colonne D. Ici c\'est (D, I) qui vaut 1 : le lien part de D.'],
        ['L\'arête D − I', false, 'Une arête demande deux 1 symétriques. Avec un seul 1, le lien a un sens : c\'est un arc.']] },
      scene: (S, r) => S.dessine(plan(r.repondu ? MDI : VIDE, { labels: r.repondu ? { 'D-I': { t: 'D → I', c: BLEU } } : {}, mat: { titre: 'exemple', cellules: ['D-I', 'I-D'], flash: r.repondu ? [] : ['D-I'] } }) + (r.repondu ? '' : T(215, 205, '?', att(40, GRIS)))) },

    { titre: 'La matrice dans R',
      cours: [
        { texte: '<p>Dans le graphe complet, toutes les cases valent 1, sauf la diagonale. Rappel : <code>matrix(data = 1, nrow, ncol)</code> remplit une matrice de 1.</p>'
            + '<p>Nouveau : <code>colnames(m) &lt;- noms</code> et <code>rownames(m) &lt;- noms</code> donnent des <b>noms</b> aux colonnes et aux lignes.</p>',
          faire: 'Exécute.', action: { r: 'aretes <- matrix(data=1, nrow=nb_variables, ncol=nb_variables)\ncolnames(aretes) <- noms_variables\nrownames(aretes) <- noms_variables\naretes', valeurs: [M11('aretes')] },
          apres: '<p>Sans les noms, R écrirait [1,] [,1]… Avec eux, on lit chaque case par ses noms : la case (ligne D, colonne I) vaut 1. Mais la diagonale vaut encore 1.</p>',
          scene: (S, c) => S.dessine(matrice(deR(c.R[M11('aretes')]) || VIDE, { x: 300, cellules: c.fait ? ['D-I'] : [] })) },
        { texte: '<p><code>diag(m)</code> désigne la <b>diagonale</b> d\'une matrice ; <code>diag(m) &lt;- 0</code> la remplace par des 0.</p>',
          faire: 'Exécute.', action: { r: DEB_A + '\n\naretes' },
          apres: '<p>La diagonale passe à 0 : aucune variable n\'est reliée à elle-même. Il reste 30 cases à 1.</p>',
          async scene(S, c) {
            const dg = NOMS.map(n => `${n}-${n}`);
            if (!c.fait) { S.dessine(matrice(UNS, { x: 300, titre: 'aretes', cellules: dg })); return; }
            await film(S, [fr(matrice(UNS, { x: 300, cellules: dg }), 700), fr(matrice(M0, { x: 300, flash: dg }), 0)], c.anim);
          } }
      ],
      q: { p: 'Construis la matrice d\'adjacence du graphe complet, avec les noms des variables.', r: {
        depart: 'aretes <- ___\n___(aretes) <- noms_variables\n___(aretes) <- noms_variables\n___ <- ___\naretes',
        choix: [
          ['matrix(data = 1, nrow = nb_variables, ncol = nb_variables)', ['matrix(data = 0, nrow = nb_variables, ncol = nb_variables)', 'Une matrice de 0, c\'est le graphe vide : aucune arête. Le graphe complet part de 1 partout.'], ['matrix(data = 1, nrow = nb_variables)', 'Sans ncol, R fabrique une seule colonne (une matrice 6 × 1), et colnames refuse 6 noms pour 1 colonne.']],
          ['colnames', ['names', 'names nomme les cases une à une, pas les colonnes : les en-têtes restent [,1] [,2]…'], ['dimnames', 'dimnames attend une liste de deux vecteurs (lignes, colonnes) : avec un seul vecteur, R refuse.']],
          ['rownames', ['nrow', 'nrow compte les lignes ; on ne peut pas lui donner des noms : R ne trouve pas de fonction « nrow<- ».'], ['colnames', 'Les colonnes sont déjà nommées : les lignes resteraient sans nom ([1,] [2,]…).']],
          ['diag(aretes)', ['aretes[1, ]', 'aretes[1, ] est la 1re ligne : C ne serait plus reliée à rien, et la diagonale garderait ses 1.'], ['aretes', 'Toute la matrice passerait à 0 : le graphe vide.']],
          ['0', ['1', 'La diagonale vaut déjà 1 : rien ne change, chaque variable resterait reliée à elle-même.'], ['noms_variables', 'La diagonale recevrait des textes : toute la matrice deviendrait du texte ("1", "C"…).']]
        ],
        indices: ['matrix est connue (monde 1). Puis les noms des colonnes, ceux des lignes, et la diagonale.', 'colnames, rownames, et diag(aretes) &lt;- 0.'],
        valeurs: [M11('aretes')],
        ex: 'aretes a 30 cases à 1 : toutes, sauf les 6 de la diagonale.' } },
      scene: (S, r) => S.dessine(matrice(deR(r.R[M11('aretes')]) || (r.repondu ? M0 : VIDE), { x: 300 })) },

    { titre: 'Donner la matrice au graphe : amat',
      cours: [
        { texte: '<p><code>amat(graphe)</code> (adjacency matrix) donne la matrice d\'adjacence d\'un graphe.</p>',
          faire: 'Exécute.', action: { r: DEB_G + '\namat(graphe)' },
          apres: '<p>Le graphe vide : que des 0.</p>',
          scene: S => S.dessine(plan(VIDE, { mat: { titre: 'amat(graphe)' } })) },
        { texte: '<p>La même fonction sert à <b>changer</b> les liens d\'un graphe : <code>amat(graphe) &lt;- aretes</code> se lit « la matrice du graphe devient aretes ».</p>',
          faire: 'Exécute.', action: { r: DEB_G + '\n' + DEB_A + '\namat(graphe) <- aretes\n\nplot(graphe)', valeurs: [M11('amat(graphe)')] },
          apres: '<p>Chaque variable est reliée aux cinq autres, sans direction : c\'est le <b>graphe complet</b>.</p>',
          async scene(S, c) {
            const m = deR(c.R[M11('amat(graphe)')]) || (c.fait ? M0 : VIDE);
            await film(S, filmAretes(m, { extra: matrice(m, { titre: 'amat(graphe)' }) }), c.anim && c.fait);
          } }
      ],
      q: { p: 'Le graphe est vide et la matrice aretes est prête. Donne-la au graphe.', r: {
        depart: DEB_G + '\n' + DEB_A + '\n___(graphe) ___ aretes\nplot(graphe)',
        choix: [
          ['amat', ['empty.graph', 'empty.graph crée un graphe à partir de noms ; on ne peut pas lui affecter une matrice : R ne trouve pas de fonction « empty.graph<- ».'], ['plot', 'plot dessine ; il ne change pas les liens : R ne trouve pas de fonction « plot<- ».']],
          ['<-', ['==', '== compare les deux matrices sans rien changer : R affiche une matrice de TRUE / FALSE, et le graphe reste vide.'], ['->', '-> affecte vers la droite : la matrice vide du graphe écraserait aretes, et le graphe resterait vide.']]
        ],
        indices: ['La fonction qui lit la matrice d\'un graphe sert aussi à la changer.', 'amat(graphe) &lt;- aretes.'],
        valeurs: [M11('amat(graphe)')],
        ex: 'Le graphe a 15 arêtes : chaque variable est reliée aux cinq autres.' } },
      async scene(S, r) {
        const m = deR(r.R[M11('amat(graphe)')]) || (r.repondu ? M0 : VIDE);
        await film(S, filmAretes(m, { extra: matrice(m, { titre: 'amat(graphe)' }) }), r.anim && nbAretes(m) > 0);
      } },

    { titre: 'Combien d\'arêtes ?',
      cours: [
        { texte: '<p>Chaque arête s\'écrit avec deux 1 dans la matrice. Pour compter les arêtes, on compte les 1, puis on divise par 2.</p>',
          faire: 'Compte.', action: { bouton: 'Compter les 1' },
          apres: '<p>36 cases moins les 6 de la diagonale : 30 cases à 1, donc 15 arêtes : une par <b>paire</b> de variables.</p><p>Attention : ces 15 arêtes sont posées <b>sans aucun test</b>. Le graphe complet suppose que tout dépend de tout. Le niveau suivant retire celles que les données contredisent.</p>',
          async scene(S, c) { await film(S, [fr(plan(M0), 400), fr(plan(M0, { mat: { flash: PAIRES.flatMap(([u, v]) => [`${u}-${v}`, `${v}-${u}`]) } }) + compteur(15, 215, 200), 0)], c.anim && c.fait); } }
      ],
      q: { p: 'Avec 4 variables, combien de cases à 1 dans la matrice du graphe complet, et combien d\'arêtes ?', colonne: true, o: [
        ['12 cases à 1, donc 6 arêtes', true, '4 × 4 = 16 cases, moins les 4 de la diagonale : 12 cases à 1. Chaque arête compte deux fois : 12 / 2 = 6.'],
        ['16 cases à 1, donc 8 arêtes', false, 'La diagonale vaut 0 : il reste 16 − 4 = 12 cases à 1, donc 6 arêtes.'],
        ['12 cases à 1, donc 12 arêtes', false, 'Une arête X − Y s\'écrit avec deux 1, en (X, Y) et en (Y, X) : on divise par 2, 6 arêtes.']] },
      scene(S, r) {
        if (!r.repondu) { S.dessine(plan(M0)); return; }
        const P = { A: [140, 110], B: [320, 110], C: [320, 290], E: [140, 290] }, l = Object.keys(P);
        let h = '';
        l.forEach((a, i) => l.slice(i + 1).forEach(b => { h += APD.arc(P[a], P[b], { r: 28, couleur: ENCRE, ep: 3 }); }));
        l.forEach(n => { h += APD.noeud(P[n][0], P[n][1], n, { r: 28, couleur: TEAL }); });
        S.dessine(`<g>${h}</g>` + compteur(6, 650));
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Le point de départ est posé : six nœuds, quinze arêtes, une matrice.'
        + H.cle('un <b>DAG</b> est un graphe orienté sans cycle. On part du <b>graphe complet</b> et de sa <b>matrice d\'adjacence</b> : case (U, V) = 1 s\'il y a un lien de U vers V ; une arête = deux 1 symétriques, un arc U → V = 1 en (U, V) et 0 en (V, U), diagonale à 0. En R : '
          + '<code>graphe = empty.graph(noms_variables)</code> ; <code>aretes &lt;- matrix(data=1, nrow=nb_variables, ncol=nb_variables)</code>, <code>colnames(aretes) &lt;- noms_variables</code>, <code>rownames(aretes) &lt;- noms_variables</code>, <code>diag(aretes) &lt;- 0</code> ; '
          + 'puis <code>amat(graphe) &lt;- aretes</code> et <code>plot(graphe)</code>. Dans RStudio, on commence par <code>library(bnlearn)</code>.'),
      scene: S => S.dessine(plan(M0)) }
  ]
});

/* =====================================================================
   Niveau 2 · Couper les arêtes — la règle (non significatif → arête retirée), indepTest (rappel), combn + apply sur les
   15 paires, p.adjust « bonferroni », paires[, p_valeurs > alpha], updateAretes (cbind), amat (rappel).
   Source : chapitre 3, étape 2, cellules 12 à 23. Ajout du jeu : indepTest sur diabete[1:100, ] (Fisher) et sur H, I.
   ===================================================================== */
const INDEPTEST = 'indepTest <- function(X, Y, dataset){\n    expected <- stats::chisq.test(dataset[,X], dataset[,Y])$expected\n    n <- nrow(dataset)\n\n  if ((n >= 50) && (all(expected > 5) == TRUE)){\n    stats::chisq.test(dataset[,X],\n               dataset[,Y])$p.value\n  }else{\n    stats::fisher.test(dataset[,X],\n                dataset[,Y])$p.value\n  }\n}';
const UPDATEARETES = 'updateAretes <- function(U, V, adj_mat, update.with=0){\n    adj_mat[cbind(U, V)] <- update.with\n    adj_mat[cbind(V, U)] <- update.with\n    adj_mat\n}';
const DEB_COMPLET = DEB_G + '\n' + DEB_A + '\namat(graphe) <- aretes';
const PRELUDE_BASE = L_DATA + '\nnb_variables <- ncol(diabete)\nnoms_variables <- names(diabete)\n' + DEB_COMPLET;
/* les 15 p-valeurs, brutes puis corrigées (R : apply + indepTest, puis p.adjust « bonferroni ») */
const PB = [0, 0.2882329, 5.185621e-06, 4.208902e-49, 0, 8.669337e-19, 1.163403e-12, 6.539933e-148, 0, 0.5192839, 0.07611912, 0.7418503, 4.809699e-186, 6.594289e-10, 8.983040e-96];
const PC = [0, 1, 7.778431e-05, 6.313353e-48, 0, 1.300401e-17, 1.745104e-11, 9.809899e-147, 0, 1, 1, 1, 7.214548e-185, 9.891434e-09, 1.347456e-94];
const PH = [0, 0.8646988, 2.59281e-05, 3.788012e-48, 0, 6.93547e-18, 8.143821e-12, 7.193926e-147, 0, 1, 0.3044765, 1, 5.771639e-185, 3.956573e-09, 8.98304e-95];   // Holm, pour comparer
const bits = (v, n = 15) => (v == null ? null : Array.from({ length: n }, (_, k) => Math.floor(v / 2 ** k) % 2 === 1));
/* la liste des 15 paires et de leurs p-valeurs, à droite ; grand : p > 0,05 (en rouge) */
function listeP(vals, o = {}) {
  const x0 = o.x ?? 520, y0 = o.y ?? 28, lh = 21.5, grand = o.grand || vals.map(p => p > 0.05);
  let h = encadre(x0 - 12, y0 - 8, 372, 16 * lh + 22) + T(x0 + 4, y0 + 12, o.titre || 'p_valeurs', `${att(14)} ${D.MONO}` + G);
  PAIRES.forEach(([u, v], i) => {
    if (o.n != null && i >= o.n) return;
    const y = y0 + 12 + (i + 1) * lh, rouge = grand[i], vu = o.ici === i;
    if (vu) h += `<rect x="${x0 - 6}" y="${y - 15}" width="360" height="20" rx="6" fill="${JAUNE}" opacity=".5"/>`;
    h += T(x0 + 22, y, `[${i + 1}]`, `font-size="13" fill="#55607a" ${D.MONO} text-anchor="end"`)
      + T(x0 + 34, y, `${u} − ${v}`, att(14, TEAL) + G)
      + T(x0 + 130, y, vals[i] === 0 ? '0' : fp(vals[i]), `${att(14, rouge ? ROUGE : VERT)}` + G)
      + T(x0 + 250, y, rouge ? '> 0,05 : retirer' : '≤ 0,05 : garder', `font-size="13" font-weight="700" fill="${rouge ? ROUGE : '#55607a'}"` + G);
  });
  return `<g>${h}</g>`;
}
/* les 15 tests défilent : chaque arête dont p > 0,05 tombe */
function filmCoupe(vals, grand) {
  const f = []; let m = M0; const fant = [], lab = {};
  PAIRES.forEach(([u, v], i) => {
    const k = `${u}-${v}`, ind = grand[i];
    f.push(fr(graphe(m, { surligne: [k], labels: { ...lab, [k]: { t: lp(vals[i]), c: ind ? ROUGE : VERT } }, fantomes: [...fant] }) + listeP(vals, { grand, n: i + 1, ici: i }), ind ? 800 : 300));
    if (ind) { m = retire(m, [[u, v]]); fant.push(k); lab[k] = { t: lp(vals[i]), c: GRIS }; }
  });
  f.push(fr(graphe(m, { labels: lab, fantomes: fant }) + listeP(vals, { grand }), 0));
  return f;
}
function regle(S, p, coupe) {
  const X = [200, 230], Y = [700, 230];
  S.dessine(`<g>${APD.arc(X, Y, { r: 44, couleur: coupe ? PALE : ENCRE, ep: coupe ? 3 : 5, pointille: coupe })}
    ${APD.noeud(X[0], X[1], 'X', { r: 44, couleur: TEAL, taille: 22 })}${APD.noeud(Y[0], Y[1], 'Y', { r: 44, couleur: TEAL, taille: 22 })}
    ${encadre(300, 40, 300, 110)}${T(450, 74, 'H₀ : X et Y indépendantes', att(16))}${T(450, 100, 'H₁ : X et Y dépendantes', att(16))}${T(450, 130, 'α = 0,05', 'font-size="15" fill="#55607a"')}
    ${p ? etiquette(450, 230, 'p = ' + p, coupe ? ROUGE : VERT) : ''}${p ? APD.tampon(450, 330, coupe ? 'ARÊTE RETIRÉE' : 'ARÊTE GARDÉE', coupe ? ROUGE : VERT) : ''}</g>`);
}
/* le choix du test dans indepTest */
function choixTest(S, o = {}) {
  const boite = (x, y, w, h, t, c = ENCRE, fond = '#fff', ep = 2) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="12" fill="${fond}" stroke="${c}" stroke-width="${ep}"/>`
    + [].concat(t).map((l, i, a) => T(x, y + 6 + (i - (a.length - 1) / 2) * 21, l, `font-size="15" font-weight="700" fill="${c}"`)).join('');
  const k = o.khi, f = o.fisher;
  S.dessine(`<g>${boite(450, 44, 330, 44, 'indepTest(X, Y, dataset)', TEAL, '#e2f7f4')}${D.fleche(450, 66, 450, 112)}
    ${boite(450, 152, 480, 68, ['n ≥ 50 et tous les effectifs', 'attendus > 5 ?'])}
    ${D.fleche(330, 186, 240, 250, { label: 'oui' })}${D.fleche(570, 186, 660, 250, { label: 'non' })}
    ${boite(230, 290, 310, 66, ['khi-deux', 'chisq.test(…)$p.value'], VERT, '#e3f6ec', k ? 4 : 2)}
    ${boite(670, 290, 310, 66, ['test exact de Fisher', 'fisher.test(…)$p.value'], BLEU, '#e9f0ff', f ? 4 : 2)}
    ${k ? T(230, 352, k, att(14, VERT)) : ''}${f ? T(670, 352, f, att(14, BLEU)) : ''}</g>`);
}

const SCRIPT2 = [
  [-1, '# Niveau 1 : données et graphe complet'], [-1, 'diabete <- readRDS("Diabete_dataset.rds")'], [-1, 'noms_variables <- names(diabete)'],
  [-1, 'graphe <- empty.graph(noms_variables)'], [-1, 'aretes <- …   # matrice du graphe complet'], [-1, 'amat(graphe) <- aretes'],
  [2, '# 1. Tester une paire (monde 9)'], [2, 'indepTest <- function(X, Y, dataset) { … }'],
  [3, '# 2. Les 15 paires'], [3, 'paires <- combn(noms_variables, 2)'], [3, 'p_valeurs <- apply(paires, 2, function(x) indepTest(x[1], x[2], diabete))'],
  [4, '# 3. Corriger : 15 tests à la fois'], [4, 'p_valeurs <- p.adjust(p_valeurs, "bonferroni")'],
  [5, '# 4. Les paires indépendantes'], [5, 'alpha <- 0.05'], [5, 'paires_indep <- paires[, p_valeurs > alpha]'],
  [6, '# 5. Retirer leurs arêtes'], [6, 'updateAretes <- function(U, V, adj_mat, update.with = 0) { … }'],
  [6, 'aretes <- updateAretes(paires_indep[1, ], paires_indep[2, ], aretes)'], [6, 'amat(graphe) <- aretes'], [6, 'plot(graphe)']
];
function panneau2(r) {
  const n = fait(r, 6) ? 11 : 15;
  const nb = [H.champ('Arêtes', `${n}`, neuf(r, 6)), H.champ('Règle', 'p &gt; α : on retire l\'arête')];
  if (fait(r, 3)) nb.push(H.champ('p_valeurs', '15 tests, un par paire', neuf(r, 3)));
  if (fait(r, 4)) nb.push(H.champ('Correction', 'Bonferroni : × 15, sans dépasser 1', neuf(r, 4)));
  if (fait(r, 5)) nb.push(H.champ('paires_indep', '(C, H) (H, Hy) (H, I) (H, S)', neuf(r, 5)));
  return script(SCRIPT2, r) + H.env('data', 'Le graphe', 'ce qui reste', nb.join(''));
}
const L_APPLY = 'p_valeurs <- apply(paires,\n                   2,\n                   function(x) indepTest(x[1], x[2], diabete))';
const L_PAIRES = 'paires <- combn(noms_variables, 2)\n' + L_APPLY;
const KSI = 'indepTest("S", "I", diabete)', KDON = 'indepTest("S", "I", diabeteDnon)', KDOUI = 'indepTest("S", "I", diabeteDoui)';
const L_DNON = 'diabeteDnon <- diabete[diabete$D == "NON",]', L_DOUI = 'diabeteDoui <- diabete[diabete$D == "OUI",]';
const L_CORR = L_PAIRES + '\np_valeurs <- p.adjust(p_valeurs, "bonferroni")';
const L_INDEP = L_CORR + '\nalpha <- 0.05\npaires_indep <- paires[, p_valeurs > alpha]';

JEU.niveau('m11-n2', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE_BASE + '\n' + INDEPTEST },
  description: 'Les 15 arêtes du graphe complet, testées une à une dans R : celles que les données contredisent s\'effacent',
  astuce: 'Chaque arête retirée reste en pointillé avec sa p-valeur ; la matrice suit le graphe. Le code tourne pour de vrai dans R.',
  panneau: panneau2,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le graphe complet relie les six variables deux à deux : 15 arêtes, posées sans aucune preuve. Il est déjà dans R (niveau 1) : <code>graphe</code> et sa matrice <code>aretes</code>.
        <p>Ta mission : <b>couper, avec R, les arêtes des paires de variables indépendantes</b>. Un test par paire, une correction parce qu'on fait 15 tests, puis la mise à jour de la matrice.</p>
        <p>Le niveau suivant coupera celles des paires qui ne sont liées qu'à travers une troisième variable.</p>`,
      async scene(S, r) { await film(S, [fr(plan(VIDE), 300), fr(plan(M0), 0)], r.anim); } },

    { titre: 'La règle',
      cours: [
        { texte: '<p>Rappel du monde 9 : un test d\'indépendance entre deux variables qualitatives X et Y oppose</p>'
            + APD.f('H<sub>0</sub> : X et Y indépendantes') + APD.f('H<sub>1</sub> : X et Y dépendantes')
            + H.def('Règle :', 'si le test entre X et Y <b>n\'est pas significatif</b> (p-valeur &gt; α), on considère X et Y comme indépendantes et on <b>retire l\'arête X − Y</b>. S\'il est significatif, l\'arête reste.')
            + '<p>Dans tout le monde 11, α = 0,05.</p>',
          faire: 'Essaie les deux résultats.', action: { bascule: ['p = 0,30', 'p = 0,001'] },
          apres: ['<p>0,30 &gt; 0,05 : on ne rejette pas l\'indépendance, l\'arête est <b>retirée</b>.</p>', '<p>0,001 ≤ 0,05 : on rejette l\'indépendance, X et Y sont dépendantes, l\'arête <b>reste</b>.</p>'],
          scene: (S, c) => regle(S, c.choix === 1 ? '0,001' : c.choix === 0 ? '0,30' : null, c.choix === 0) },
        { texte: '<p>Attention : ne pas rejeter H₀ ne <b>prouve</b> pas l\'indépendance. Ce qui rend la règle raisonnable ici : avec <b>10 000 patients</b>, le test est très puissant (la puissance augmente avec n, monde 7). Une vraie dépendance serait presque sûrement détectée.</p>',
          scene: S => regle(S, '0,30', true) }
      ],
      q: { p: 'Le test d\'indépendance entre deux variables donne p = 0,74, au risque α = 5 %. Que devient leur arête ?', colonne: true, o: [
        ['On la retire : on ne rejette pas l\'indépendance', true, '0,74 &gt; 0,05 : le test n\'est pas significatif. La règle dit de considérer les deux variables comme indépendantes et de retirer l\'arête.'],
        ['On la garde : les variables sont dépendantes', false, 'Pour conclure « dépendantes », il faudrait rejeter H₀, donc p ≤ 0,05. Avec 0,74, on ne rejette pas.'],
        ['On la retire, car on a prouvé que les variables sont indépendantes', false, 'La décision est la bonne, pas la raison : ne pas rejeter H₀ ne prouve pas l\'indépendance. On constate seulement que les données ne la contredisent pas.']] },
      scene: (S, r) => regle(S, '0,74', r.repondu) },

    { titre: 'Tester une paire : indepTest',
      cours: [
        { texte: '<p>Rappel du monde 9 : ta fonction <code>indepTest(X, Y, dataset)</code> fait le khi-deux si ses conditions sont remplies, sinon le test exact de Fisher, et renvoie la p-valeur. Elle est déjà dans R.</p>',
          faire: 'Exécute.', action: { r: KSI, valeurs: [KSI] },
          apres: '<p>R écrit <code>8.98304e-96</code> pour 8,98 × 10<sup>−96</sup> : un nombre minuscule. S et I sont très nettement dépendantes : l\'arête S − I reste, pour l\'instant.</p>',
          scene: (S, c) => S.dessine(graphe(M0, { surligne: ['I-S'], labels: c.R[KSI] != null ? { 'I-S': { t: lp(c.R[KSI]), c: VERT } } : {} }) + matrice(M0, { cellules: ['I-S', 'S-I'] })) }
      ],
      q: { p: 'Complète ta fonction indepTest (les deux trous), puis teste S et I sur tous les patients, et sur les patients non diabétiques (D = NON).', r: {
        depart: 'indepTest <- function(X, Y, dataset){\n    expected <- stats::chisq.test(dataset[,X], dataset[,Y])$expected\n    n <- nrow(dataset)\n\n  if ((n >= 50) && (all(expected > ___) == TRUE)){\n    stats::chisq.test(dataset[,X],\n               dataset[,Y])$p.value\n  }else{\n    stats::___(dataset[,X],\n                dataset[,Y])$p.value\n  }\n}\n' + L_DNON + '\n' + KSI + '\n' + KDON,
        choix: [
          ['5', ['3', 'Le khi-deux demande des effectifs attendus &gt; 5. Avec 3, R ferait le khi-deux chez les patients D = NON, où un effectif attendu vaut 3,7 : un résultat douteux.'], ['0', 'Avec 0, la condition est toujours vraie : R ferait toujours le khi-deux, même quand il est douteux (D = NON).']],
          ['fisher.test', ['chisq.test', 'Dans le else, les conditions du khi-deux ne sont pas remplies : refaire un khi-deux, c\'est justement ce qu\'il faut éviter.'], ['t.test', 't.test compare des moyennes de variables numériques : sur deux facteurs OUI / NON, R s\'arrête.']]
        ],
        indices: ['Rappel du monde 9 : khi-deux si n ≥ 50 et tous les effectifs attendus &gt; 5 ; sinon le test exact de Fisher.'],
        valeurs: [KSI, KDON],
        ex: 'Tous les patients : effectifs attendus tous &gt; 5, khi-deux, p = 8,98·10⁻⁹⁶. Patients D = NON : un effectif attendu vaut 3,7, ta fonction fait le test exact de Fisher, p = 0,181. L\'avertissement « Chi-squared approximation may be incorrect » vient de la ligne expected : R prévient que le khi-deux serait douteux, c\'est pourquoi la fonction passe à Fisher.' } },
      scene: (S, r) => choixTest(S, r.repondu ? { khi: `tous : p = ${fp(r.R[KSI] ?? 8.98304e-96)}`, fisher: `D = NON : p = ${fp(r.R[KDON] ?? 0.1813274)}` } : {}) },

    { titre: 'Les 15 paires : combn et apply',
      cours: [
        { texte: '<p>Rappel du monde 1 : <code>combn(noms_variables, 2)</code> forme toutes les paires de variables, <b>une par colonne</b>. Ici, une colonne = une arête du graphe complet.</p>',
          faire: 'Exécute.', action: { r: 'paires <- combn(noms_variables, 2)\npaires', valeurs: ['ncol(paires)'] },
          apres: '<p>2 lignes, 15 colonnes : les 15 arêtes, dans l\'ordre C − D, C − H, …, I − S.</p>',
          async scene(S, c) {
            if (!c.fait) { S.dessine(graphe(M0)); return; }
            const f = PAIRES.map(([u, v], i) => fr(graphe(M0, { surligne: [`${u}-${v}`], labels: { [`${u}-${v}`]: { t: `colonne ${i + 1}`, c: BLEU } } }) + T(690, 200, `paires[, ${i + 1}] : ${u}, ${v}`, `${att(20, BLEU)} ${D.MONO}`), 260));
            f.push(fr(graphe(M0) + compteur(15), 0));
            await film(S, f, c.anim);
          } },
        { texte: '<p>Pour tester chaque paire, on applique indepTest à <b>chaque colonne</b> : <code>apply(paires, 2, function(x) …)</code>. Dans la fonction, x est une colonne : <code>x[1]</code> et <code>x[2]</code> sont les deux variables de la paire.</p>',
          faire: 'Exécute.', action: { r: L_PAIRES + '\np_valeurs', valeurs: [M11P('p_valeurs')] },
          apres: '<p>15 p-valeurs, une par colonne : la 15e colonne est la paire (I, S), sa p-valeur est la 15e du vecteur. Quatre p-valeurs dépassent 0,05 (en rouge).</p>',
          scene: (S, c) => { const g = bits(c.R[M11P('p_valeurs')]); S.dessine(graphe(M0, { couleurs: g ? Object.fromEntries(PAIRES.filter((_, i) => g[i]).map(([u, v]) => [`${u}-${v}`, ROUGE])) : {} }) + (g ? listeP(PB, { grand: g }) : '')); } }
      ],
      q: { p: 'Écris les deux lignes qui testent les 15 paires de variables.', r: {
        depart: 'paires <- combn(noms_variables, ___)\np_valeurs <- apply(paires,\n                   ___,\n                   function(x) indepTest(___, ___, diabete))\np_valeurs',
        choix: [
          ['2', ['6', 'combn(noms_variables, 6) forme un seul groupe des 6 variables : une seule colonne, et R ne ferait qu\'un test.'], ['15', 'Il n\'y a que 6 variables : on ne peut pas en choisir 15, R refuse (n &lt; m).']],
          ['2', ['1', 'apply(…, 1, …) parcourt les lignes : x serait une ligne de 15 noms, et R ne ferait que 2 tests (C contre C, puis D contre H).']],
          ['x[1]', ['paires[1, 1]', 'paires[1, 1] vaut toujours "C" : les tests opposeraient C à la 2e variable de chaque paire, pas les deux variables de la paire.'], ['x[, 1]', 'x est une colonne, donc un simple vecteur : x[, 1] n\'a pas de sens, R s\'arrête (incorrect number of dimensions).']],
          ['x[2]', ['x[1]', 'indepTest(x[1], x[1], …) teste chaque variable contre elle-même : p = 0 partout.'], ['paires[2, 1]', 'paires[2, 1] vaut toujours "D" : on testerait 15 fois contre D.']]
        ],
        indices: ['Des paires : combn(…, 2). Puis une fonction appliquée à chaque colonne (2).', 'x est la colonne en cours : ses deux éléments sont x[1] et x[2].'],
        valeurs: [M11P('p_valeurs')],
        ex: '15 p-valeurs, une par paire, dans l\'ordre de combn. Quatre dépassent 0,05 : C − H (0,288), H − Hy (0,519), H − I (0,0761) et H − S (0,742).' } },
      scene: (S, r) => { const g = bits(r.R[M11P('p_valeurs')]) || (r.repondu ? PB.map(p => p > 0.05) : null); S.dessine(graphe(M0) + (g ? listeP(PB, { grand: g }) : '')); } },

    { titre: 'Corriger : p.adjust',
      cours: [
        { texte: '<p>Rappel du monde 10 : avec 15 tests à la fois, le risque d\'au moins un <b>faux positif</b> grandit. Ici, un faux positif, c\'est déclarer deux variables dépendantes à tort, donc <b>garder une arête à tort</b>. On corrige les p-valeurs avec <code>p.adjust</code>.</p>'
            + '<p>Bonferroni multiplie chaque p-valeur par le nombre de tests, 15, sans dépasser 1.</p>',
          faire: 'Exécute, puis choisis "holm" et relance.', action: { r: L_PAIRES + '\np_valeurs <- p.adjust(p_valeurs, ___)\np_valeurs', choix: [['"bonferroni"', '"holm"']], valeurs: [M11P('p_valeurs'), 'p_valeurs[2]'] },
          apres: '<p>Avec Bonferroni : 5,19 × 10<sup>−6</sup> × 15 = 7,78 × 10<sup>−5</sup> (3e paire) ; 0,288 × 15 = 4,3, ramenée à 1 (2e paire). Holm donne d\'autres valeurs (0,865 pour C − H), ici la même décision. Dans ce monde, on corrige par <b>Bonferroni</b>.</p>',
          scene: (S, c) => { const g = bits(c.R[M11P('p_valeurs')]), holm = c.R['p_valeurs[2]'] < 1; S.dessine(graphe(M0) + listeP(g ? (holm ? PH : PC) : PB, { grand: g || PB.map(p => p > 0.05), titre: g ? (holm ? 'p_valeurs (holm)' : 'p_valeurs (bonferroni)') : 'p_valeurs' })); } }
      ],
      q: { p: 'Corrige les 15 p-valeurs par la méthode de Bonferroni.', r: {
        depart: L_PAIRES + '\np_valeurs <- ___(p_valeurs, ___)\np_valeurs',
        choix: [
          ['p.adjust', ['p.value', 'p.value est le nom d\'un morceau d\'un test (res$p.value), pas une fonction : R ne la trouve pas.'], ['sum', 'sum additionnerait les p-valeurs (et le texte "bonferroni" le fait planter) : ce n\'est pas une correction.']],
          ['"bonferroni"', ['"Bonferroni"', 'Avec une majuscule, R ne reconnaît pas la méthode et s\'arrête : les noms des méthodes s\'écrivent en minuscules.'], ['"holm"', 'Holm est une autre correction (ici, la même décision), mais on demande Bonferroni : R donnerait d\'autres valeurs, par exemple 0,865 pour C − H au lieu de 1.']]
        ],
        indices: ['La fonction du monde 10 qui corrige un vecteur de p-valeurs.', 'Le nom de la méthode, entre guillemets, en minuscules.'],
        valeurs: [M11P('p_valeurs')],
        ex: 'Après correction, les quatre mêmes paires dépassent 0,05, toutes à 1 (H − I : 0,0761 × 15 = 1,14, ramenée à 1). Les 11 autres restent très petites.' } },
      scene: (S, r) => S.dessine(graphe(M0) + listeP(r.repondu ? PC : PB, { grand: bits(r.R[M11P('p_valeurs')]) || PB.map(p => p > 0.05), titre: r.repondu ? 'p_valeurs (corrigées)' : 'p_valeurs' })) },

    { titre: 'Quelles arêtes tombent ?',
      cours: [
        { texte: '<p>On compare chaque p-valeur corrigée à α. <code>p_valeurs &gt; alpha</code> donne TRUE pour les paires dont on ne rejette pas l\'indépendance ; <code>paires[, p_valeurs &gt; alpha]</code> garde ces colonnes.</p>'
            + '<p>Lecture de R : <code>7.778431e-05</code> veut dire 7,78 × 10<sup>−5</sup> = 0,0000778, bien plus petit que 0,05.</p>',
          faire: 'Exécute.', action: { r: L_CORR + '\nalpha <- 0.05\npaires_indep <- paires[, p_valeurs > alpha]\npaires_indep', valeurs: [M11P('p_valeurs')] },
          apres: '<p>Quatre colonnes : (C, H), (H, Hy), (H, I), (H, S). Regarde les 15 tests défiler : seules ces quatre arêtes tombent.</p>',
          async scene(S, c) {
            const g = bits(c.R[M11P('p_valeurs')]);
            if (!g) { S.dessine(graphe(M0) + listeP(PC, { titre: 'p_valeurs (corrigées)' })); return; }
            await film(S, filmCoupe(PC, g), c.anim);
          } }
      ],
      q: { p: 'Range dans paires_indep les paires dont on ne rejette pas l\'indépendance.', r: {
        depart: L_CORR + '\nalpha <- 0.05\npaires_indep <- ___[, p_valeurs ___ alpha]\npaires_indep',
        choix: [
          ['paires', ['p_valeurs', 'p_valeurs est un vecteur (une seule dimension) : p_valeurs[, …] n\'a pas de sens, R s\'arrête. Les noms des variables sont dans paires.'], ['noms_variables', 'noms_variables est un simple vecteur de 6 noms : R s\'arrête (incorrect number of dimensions).']],
          ['>', ['<', 'On garderait les 11 paires dépendantes (p &lt; α) : ce sont celles dont les arêtes restent.'], ['==', 'Aucune p-valeur ne vaut exactement 0,05 : paires_indep serait vide.']]
        ],
        indices: ['On choisit des colonnes de la matrice des paires.', 'Indépendance non rejetée : p-valeur au-dessus de α.'],
        valeurs: ['ncol(paires_indep)'],
        ex: 'Quatre paires : (C, H), (H, Hy), (H, I), (H, S). Leurs arêtes vont tomber.' } },
      scene: (S, r) => S.dessine(graphe(r.repondu ? M1 : M0, { fantomes: r.repondu ? FANT1 : [], labels: r.repondu ? Object.fromEntries(FANT1.map(k => [k, { t: 'p = 1', c: ROUGE }])) : {} }) + listeP(PC, { titre: 'p_valeurs (corrigées)' })) },

    { titre: 'Retirer les arêtes : updateAretes',
      cours: [
        { texte: '<p>Retirer une arête, c\'est mettre à 0 ses <b>deux</b> cases. Pour viser plusieurs cases d\'un coup, on donne à la matrice un tableau de cases : <code>cbind(U, V)</code> colle deux vecteurs en colonnes, chaque ligne est une case (ligne U, colonne V). Avec U = (C, H) et V = (H, S) : les cases (C, H) et (H, S).</p>',
          faire: 'Clique les cases (C, H) et (H, S).', action: { clic: ['c-C-H', 'c-H-S'] },
          apres: '<p><code>aretes[cbind(U, V)] &lt;- 0</code> met d\'un coup ces cases à 0.</p>',
          scene: (S, c) => S.dessine(plan(M0, { surligne: c.fait ? ['C-H', 'H-S'] : [], mat: { cles: true, cellules: [...(c.vus || [])].map(k => k.slice(2)) } })) },
        { texte: '<p>La fonction <code>updateAretes(U, V, adj_mat)</code> met <code>update.with</code> (0 par défaut) dans les cases (U, V) <b>et</b> (V, U) : une arête, ce sont deux 1 symétriques. Avec U = C et V = H, l\'arête C − H disparaît.</p>',
          faire: 'Exécute.', action: { r: UPDATEARETES },
          apres: '<p>La fonction est prête. Elle prend des <b>vecteurs</b> U et V : une arête par position.</p>',
          async scene(S, c) {
            if (!c.fait) { S.dessine(plan(M0, { mat: { cellules: ['C-H', 'H-C'] } })); return; }
            await film(S, [fr(plan(M0, { surligne: ['C-H'], mat: { cellules: ['C-H', 'H-C'] } }), 700), fr(plan(retire(M0, [['C', 'H']]), { fantomes: ['C-H'], mat: { flash: ['C-H', 'H-C'] } }), 0)], c.anim);
          } }
      ],
      q: { p: 'Complète updateAretes, retire les arêtes des quatre paires indépendantes, puis donne la matrice au graphe.', r: {
        depart: L_INDEP + '\nupdateAretes <- function(U, V, adj_mat, update.with=0){\n    adj_mat[cbind(U, V)] <- update.with\n    adj_mat[___] <- update.with\n    adj_mat\n}\naretes <- updateAretes(___, ___, aretes)\naretes\n___\nplot(graphe)',
        choix: [
          ['cbind(V, U)', ['cbind(U, V)', 'On remettrait à 0 la même case (U, V) : la case symétrique (V, U) garderait son 1, et la matrice ne serait plus symétrique.'], ['cbind(U, U)', 'cbind(U, U) vise la diagonale (C, C), (H, H)… : la case (V, U) garderait son 1.']],
          ['paires_indep[1, ]', ['paires_indep[, 1]', 'paires_indep[, 1] est la 1re colonne, la paire (C, H) : on ne viserait pas les bonnes cases.'], ['paires[1, ]', 'paires contient les 15 paires : on viserait aussi des arêtes dépendantes.']],
          ['paires_indep[2, ]', ['paires_indep[1, ]', 'U et V seraient les mêmes variables : on viserait la diagonale, et aucune arête ne tomberait.']],
          ['amat(graphe) <- aretes', ['graphe <- aretes', 'graphe deviendrait une simple matrice, plus un graphe bnlearn.'], ['amat(aretes) <- graphe', 'C\'est à l\'envers : on donne la matrice au graphe, amat(graphe) &lt;- aretes. R s\'arrête.']]
        ],
        indices: ['Une arête, ce sont deux cases symétriques : (U, V) puis (V, U). U : les 1res variables des paires, V : les 2es.', 'Rappel du niveau 1 : la matrice d\'un graphe se change avec amat(graphe) &lt;- …'],
        valeurs: [M11('amat(graphe)')],
        ex: 'Il reste 11 arêtes. H n\'est plus reliée qu\'à D.' } },
      async scene(S, r) {
        const m = deR(r.R[M11('amat(graphe)')]) || (r.repondu ? M1 : M0);
        if (!r.repondu || !r.anim) { S.dessine(plan(m, { fantomes: r.repondu ? FANT1 : [], noeuds: r.repondu ? { H: 'halo' } : {} })); return; }
        await film(S, [fr(plan(M0, { surligne: FANT1 }), 700), fr(plan(m, { fantomes: FANT1, noeuds: { H: 'halo' }, mat: { ligne: 'H' } }), 0)], true);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Quatre arêtes sont tombées : il en reste 11.'
        + H.cle('on retire l\'arête X − Y quand le test d\'indépendance n\'est <b>pas significatif</b> (p &gt; α), après correction, car on fait 15 tests. En R : '
          + '<code>paires &lt;- combn(noms_variables, 2)</code> ; <code>p_valeurs &lt;- apply(paires, 2, function(x) indepTest(x[1], x[2], diabete))</code> ; '
          + '<code>p_valeurs &lt;- p.adjust(p_valeurs, "bonferroni")</code> ; <code>paires_indep &lt;- paires[, p_valeurs &gt; alpha]</code> ; '
          + '<code>aretes &lt;- updateAretes(paires_indep[1, ], paires_indep[2, ], aretes)</code> (qui met à 0 les cases <code>cbind(U, V)</code> et <code>cbind(V, U)</code>) ; <code>amat(graphe) &lt;- aretes</code>. Retirer une arête n\'est pas prouver l\'indépendance.'),
      scene: S => S.dessine(plan(M1, { fantomes: FANT1, labels: Object.fromEntries(FANT1.map(k => [k, { t: 'p = 1', c: GRIS }])) })) }
  ]
});

/* =====================================================================
   Niveau 3 · L'indépendance conditionnelle — sous-tableaux D = OUI / D = NON (données acquises), X ⫫ Y | Z, ci.test
   (nouveau), correction des deux tests de S, I, z vecteur, triplets (setdiff, rbind, apply simplify = FALSE, do.call),
   les 60 tests, paires_c_indep + updateAretes + amat (rappels).
   Source : chapitre 3, étape 2, cellules 24 à 40. Ajouts du jeu (vérifiés avec R) : C, D selon S (tous : p = 0 ;
   S = OUI, 4 694 patients : 0.1929098 ; S = NON, 5 306 : 0.09111807) ; ci.test C, D | S (x2 = 4.9837, df = 2,
   p = 0.08275703 ; $statistic 4.983693) ; correction 0 / 0.1655141 ; ci.test S, I | D, C (x2 = 3.4286, df = 4, p = 0.4888) ;
   triplets[, 1] C, D | H (p = 0) et triplets[, 60] I, S | Hy (1.312422e-86) ; 24 triplets non significatifs ; squelette.
   ===================================================================== */
const L_COUPE1 = L_INDEP + '\naretes <- updateAretes(paires_indep[1, ], paires_indep[2, ], aretes)\namat(graphe) <- aretes';
const L_TRIOS = 'trios <- apply(paires, 2, function(x) rbind(x[1], x[2], setdiff(noms_variables, x)), simplify=F)';
const L_TRIP = L_TRIOS + '\ntriplets <- do.call(cbind, trios)';
const L_PCI = 'p_valeurs_ci <- apply(triplets, 2, function(x) ci.test(x=x[1], y=x[2], z=x[3], data=diabete, test="x2")$p.value)\np_valeurs_ci <- p.adjust(p_valeurs_ci, "bonferroni")';
const KCI = 'ci.test(x="S", y="I", z="D", data=diabete, test="x2")$p.value';
const L_ADJ2 = 'p.adjust(c(indepTest("S", "I", diabete),\n           ' + KCI + '),\n         "bonferroni")';
const KADJ2 = 'p.adjust(c(indepTest("S", "I", diabete), ' + KCI + '), "bonferroni")[2]';
const PRELUDE3 = PRELUDE_BASE + '\n' + INDEPTEST + '\n' + UPDATEARETES + '\n' + L_COUPE1;
/* les 60 triplets, dans l'ordre de do.call(cbind, trios) : (x, y) dans l'ordre de combn, z dans l'ordre de setdiff */
const TRIP = [];
PAIRES.forEach(([u, v]) => NOMS.filter(n => n !== u && n !== v).forEach(z => TRIP.push([u, v, z])));
const CI24 = 'C D S|C H Hy|C H I|C H S|C Hy D|C Hy I|C Hy S|C I D|C I S|D Hy I|D Hy S|H Hy C|H Hy D|H Hy I|H Hy S|H I C|H I D|H I Hy|H S C|H S Hy|H S I|Hy S D|Hy S I|I S D'.split('|');
const B60 = TRIP.map(t => CI24.includes(t.join(' ')));                 // paires_c_indep (R : 24 colonnes)
const bits60 = (a, b) => (a == null || b == null ? null : bits(a, 30).concat(bits(b, 30)));
const temoins = b => { const t = {}; TRIP.forEach(([u, v, z], i) => { if (b[i]) (t[`${u}-${v}`] = t[`${u}-${v}`] || []).push(z); }); return t; };
const ROSE = '#fde2e0', VERTF = '#e3f6ec';
/* les 60 tests : une ligne par paire, une case par variable fixée ; rouge = non significatif (x ⫫ y | z) */
function grille60(b, o = {}) {
  const x0 = o.x ?? 468, y0 = o.y ?? 14, lh = 24, cw = 84, deja = o.deja || [];
  let h = T(x0 + 28, y0 + 12, 'paire', 'font-size="12.5" font-weight="700" fill="#55607a"')
    + T(x0 + 62 + 2 * cw, y0 + 12, o.titre || 'z : la variable fixée', 'font-size="12.5" font-weight="700" fill="#55607a"');
  PAIRES.forEach(([u, v], k) => {
    if (o.n != null && k >= o.n) return;
    const y = y0 + 20 + k * lh, gris = deja.includes(`${u}-${v}`);
    if (o.ligne === k) h += `<rect x="${x0 - 8}" y="${y - 1}" width="${66 + 4 * cw}" height="${lh}" rx="7" fill="${JAUNE}" opacity=".45"/>`;
    h += T(x0 + 28, y + 16, `${u} − ${v}`, att(13.5, gris ? GRIS : TEAL));
    [0, 1, 2, 3].forEach(j => {
      const i = 4 * k + j, ind = b && b[i], ici = o.ici === i;
      h += `<rect x="${x0 + 62 + j * cw}" y="${y + 1}" width="${cw - 6}" height="${lh - 4}" rx="6" fill="${ind ? ROSE : b ? VERTF : '#fff'}" stroke="${ici ? '#f59e0b' : ind ? ROUGE : b ? '#9fd8b8' : PALE}" stroke-width="${ici ? 3.5 : 1.4}"/>`
        + T(x0 + 62 + j * cw + (cw - 6) / 2, y + 16, `| ${TRIP[i][2]}`, `font-size="13" font-weight="800" fill="${ind ? ROUGE : b ? VERT : '#55607a'}"`);
    });
  });
  return `<g>${h}</g>`;
}
/* tableau croisé 2 × 2 de S (lignes) et I (colonnes) */
const TAB_SI = { tout: [[686, 4008], [160, 5146]], oui: [[685, 3704], [101, 535]], non: [[1, 304], [59, 4611]] };
function t22(x, y, titre, t, o = {}) {
  const c = o.c || '#d6deee', cw = 76;
  let h = encadre(x, y, 260, 150, { trait: c, ep: o.ep || 2, fond: o.fond }) + T(x + 130, y + 24, titre, att(14.5, o.ct || ENCRE));
  h += T(x + 120, y + 50, 'I = OUI', att(12.5, TEAL)) + T(x + 120 + cw, y + 50, 'I = NON', att(12.5, TEAL));
  ['S = OUI', 'S = NON'].forEach((l, i) => {
    h += T(x + 46, y + 78 + i * 30, l, att(12.5, TEAL));
    t[i].forEach((n, j) => { h += T(x + 120 + j * cw, y + 78 + i * 30, `${n}`, `${att(15)} ${D.MONO}`); });
  });
  if (o.p) h += T(x + 130, y + 140, o.p, att(14, o.pc || ENCRE));
  return h;
}
/* trois variables X, Z, Y : X − Y disparaît quand Z est fixée */
function trio3(S, o = {}) {
  const P = { S: [180, 90], D: [450, 320], I: [720, 90] }, fix = o.fixe;
  const lien = (a, b, k) => APD.arc(P[a], P[b], { r: 40, couleur: k === 'gris' ? PALE : ENCRE, ep: k === 'gris' ? 3 : 5, pointille: k === 'gris' });
  S.dessine(`<g>${lien('S', 'D')}${lien('D', 'I')}${lien('S', 'I', fix ? 'gris' : '')}
    ${fix ? `<circle cx="450" cy="320" r="52" fill="${JAUNE}" opacity=".75"/>` : ''}
    ${['S', 'D', 'I'].map(n => APD.noeud(P[n][0], P[n][1], n, { r: 40, couleur: TEAL, taille: 22 })).join('')}
    ${fix ? T(450, 392, 'D fixée : OUI, puis NON', att(15, ORANGE)) : ''}
    ${etiquette(450, 90, o.p || '', fix ? ROUGE : VERT)}
    ${fix ? T(450, 200, 'S ⫫ I | D', `font-size="30" font-weight="900" fill="${ROUGE}"`) : T(450, 200, 'S et I liées', `font-size="24" font-weight="800" fill="${VERT}"`)}</g>`);
}

const SCRIPT3 = [
  [-1, '# Niveaux 1 et 2 : graphe complet, 4 arêtes coupées'], [-1, 'diabete <- readRDS("Diabete_dataset.rds")'], [-1, 'graphe <- empty.graph(noms_variables)'],
  [-1, 'paires <- combn(noms_variables, 2)'], [-1, 'p_valeurs <- p.adjust(apply(paires, 2, …), "bonferroni")'], [-1, 'aretes <- updateAretes(paires_indep[1, ], paires_indep[2, ], aretes)'], [-1, 'amat(graphe) <- aretes   # 11 arêtes'],
  [1, '# 1. Sous-tableaux'], [1, 'diabeteDoui <- diabete[diabete$D == "OUI", ]'], [1, 'diabeteDnon <- diabete[diabete$D == "NON", ]'], [1, 'indepTest("S", "I", diabeteDoui)'], [1, 'indepTest("S", "I", diabeteDnon)'],
  [3, '# 2. Le test sachant une variable'], [3, 'ci.test(x="S", y="I", z="D", data=diabete, test="x2")$p.value'],
  [4, '# 3. Corriger les deux tests de la paire'], [4, 'p.adjust(c(indepTest("S", "I", diabete), ci.test(…)$p.value), "bonferroni")'],
  [5, '# 4. Les triplets (x, y, z)'], [5, 'rbind(x[1], x[2], setdiff(noms_variables, x))'],
  [6, 'trios <- apply(paires, 2, function(x) rbind(…), simplify=F)'], [6, 'triplets <- do.call(cbind, trios)'],
  [7, '# 5. Les 60 tests'], [7, 'p_valeurs_ci <- apply(triplets, 2, function(x) ci.test(x=x[1], y=x[2], z=x[3], data=diabete, test="x2")$p.value)'], [7, 'p_valeurs_ci <- p.adjust(p_valeurs_ci, "bonferroni")'],
  [8, '# 6. Couper'], [8, 'paires_c_indep <- triplets[, p_valeurs_ci > alpha]'], [8, 'aretes <- updateAretes(paires_c_indep[1, ], paires_c_indep[2, ], aretes)'], [8, 'amat(graphe) <- aretes'], [8, 'plot(graphe)']
];
function panneau3(r) {
  const nb = [H.champ('Arêtes', fait(r, 8) ? '5' : '11', neuf(r, 8)), H.champ('Règle', 'X ⫫ Y | Z : on retire l\'arête X − Y')];
  if (fait(r, 4)) nb.push(H.champ('S − I', 'S ⫫ I | D : arête retirée', neuf(r, 4)));
  if (fait(r, 6)) nb.push(H.champ('triplets', '60 tests : 15 paires × 4 variables à fixer', neuf(r, 6)));
  if (fait(r, 7)) nb.push(H.champ('Non significatifs', '24 triplets sur 60', neuf(r, 7)));
  return script(SCRIPT3, r) + H.env('data', 'Le graphe', 'ce qui reste', nb.join(''));
}
const WIT_LAB = t => Object.fromEntries(Object.entries(t).filter(([k]) => !FANT1.includes(k)).map(([k, z]) => [k, { t: '| ' + z.join(', '), c: ROUGE }]));

JEU.niveau('m11-n3', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE3 },
  description: 'Deux variables liées peuvent ne l\'être qu\'à travers une troisième : ci.test le voit, et six arêtes de plus tombent',
  astuce: 'Une arête tombe dès qu\'une variable fixée suffit à rendre ses deux bouts indépendants. Le code tourne pour de vrai dans R.',
  panneau: panneau3,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Il reste 11 arêtes (niveau 2). Mais deux variables peuvent être liées sans arête directe : le lien passe par une troisième.
        <p>Ta mission : <b>trouver, avec R, les paires de variables qui deviennent indépendantes quand on fixe une troisième variable</b>, et couper leurs arêtes.</p>
        <p>Le graphe, la matrice <code>aretes</code>, <code>indepTest</code>, <code>updateAretes</code> et <code>alpha</code> sont déjà dans R.</p>`,
      async scene(S, r) { await film(S, [fr(plan(M0), 500), fr(plan(M1, { fantomes: FANT1 }), 0)], r.anim); } },

    { titre: 'Les sous-tableaux',
      cours: [
        { texte: '<p>Rappel du niveau 2 : sur les 10 000 patients, S et I sont très nettement liées.</p>',
          faire: 'Exécute.', action: { r: KSI, valeurs: [KSI] },
          scene: (S, c) => S.dessine(t22(320, 120, 'diabete : 10 000 patients', TAB_SI.tout, { p: c.R[KSI] != null ? lp(c.R[KSI]) + ' : liées' : '', pc: VERT })) },
        { texte: '<p>Et si l\'on regarde S et I <b>à D fixé</b> ? On découpe le tableau en deux : les patients diabétiques (D = OUI), puis les autres (D = NON), et on refait le test dans chaque <b>sous-tableau</b>. <code>diabete[diabete$D == "OUI",]</code> garde les lignes où D vaut OUI, et toutes les colonnes.</p>',
          faire: 'Exécute.',
          action: { r: L_DOUI + '\n' + L_DNON + '\n' + KDOUI + '\n' + KDON, valeurs: [KDOUI, KDON] },
          apres: '<p>D = OUI (5 025 patients) : p = 0,905. D = NON (4 975 patients) : p = 0,181 ; un effectif attendu vaut 3,7, ta fonction fait le test exact de Fisher (d\'où l\'avertissement). Dans les deux sous-tableaux, p &gt; 0,05 : <b>à D fixé, S et I ne sont plus liées</b>. Leur lien passe par D.</p>',
          scene: (S, c) => {
            const po = c.R[KDOUI], pn = c.R[KDON];
            S.dessine(t22(40, 125, 'diabete : 10 000', TAB_SI.tout, { p: 'p ≈ 0 : liées', pc: VERT })
              + D.fleche(305, 175, 395, 110) + D.fleche(305, 225, 395, 290)
              + t22(400, 20, 'D = OUI : 5 025 patients', TAB_SI.oui, { c: po != null ? ORANGE : undefined, ep: po != null ? 4 : 2, p: po != null ? lp(po) + ' : plus de lien' : '', pc: ROUGE })
              + t22(400, 220, 'D = NON : 4 975 patients', TAB_SI.non, { c: pn != null ? ORANGE : undefined, ep: pn != null ? 4 : 2, p: pn != null ? lp(pn) + ' : plus de lien' : '', pc: ROUGE }));
          } }
      ],
      q: { p: 'Autre paire : sur tous les patients, le test d\'indépendance entre C et D donne p ≈ 0. À S fixé : p = 0,193 chez les 4 694 patients S = OUI, p = 0,0911 chez les 5 306 patients S = NON. Que conclure sur C et D ?', colonne: true, o: [
        ['Elles sont liées à travers S : à S fixé, le lien disparaît', true, 'Liées sur tous les patients (p ≈ 0), plus liées dans aucun des deux sous-tableaux (p &gt; 0,05) : le lien entre C et D passe par S.'],
        ['Elles sont indépendantes : deux tests sur trois donnent p &gt; 0,05', false, 'On ne compte pas les tests. Sur tous les patients, p ≈ 0 : C et D sont bien liées. C\'est à S fixé que le lien disparaît.'],
        ['Elles sont liées directement : p ≈ 0 sur tous les patients', false, 'Un lien direct resterait visible à S fixé. Ici, il disparaît dans les deux sous-tableaux : il passe par S.']] },
      scene: (S, r) => S.dessine(graphe(M1, { fantomes: FANT1, surligne: ['C-D'], noeuds: { S: 'halo' }, labels: r.repondu ? { 'C-D': { t: '| S', c: ROUGE } } : {} })
        + T(660, 120, 'C et D', att(22, TEAL)) + T(660, 160, 'tous : p ≈ 0', att(16, VERT)) + T(660, 200, 'S = OUI : p = 0,193', att(16, ROUGE)) + T(660, 240, 'S = NON : p = 0,0911', att(16, ROUGE))) },

    { titre: 'L\'indépendance conditionnelle',
      cours: [
        { texte: H.def('Indépendance conditionnelle :', 'X et Y sont indépendantes <b>sachant</b> Z quand, pour chaque valeur de Z fixée, X et Y sont indépendantes. On note')
            + APD.f('X ⫫ Y | Z') + '<p>Règle du graphe : si X ⫫ Y | Z, le lien entre X et Y passe par Z. On <b>retire l\'arête X − Y</b>.</p>',
          faire: 'Compare les deux cas.', action: { bascule: ['Tous les patients', 'À D fixé'] },
          apres: ['<p>Sur tous les patients, S et I sont liées (p = 8,98·10⁻⁹⁶).</p>', '<p>À D fixé, elles ne le sont plus (p = 0,905 et 0,181) : S ⫫ I | D. L\'arête S − I peut tomber ; S − D et D − I ont leurs propres tests.</p>'],
          scene: (S, c) => trio3(S, { fixe: c.choix === 1, p: c.choix === 1 ? 'p = 0,905 et 0,181' : c.choix === 0 ? 'p = 8,98·10⁻⁹⁶' : '' }) }
      ],
      q: { p: 'Le test d\'indépendance entre Hy et S est significatif, mais Hy ⫫ S | D. Que devient l\'arête Hy − S ?', colonne: true, o: [
        ['On la retire : le lien entre Hy et S passe par D', true, 'Hy ⫫ S | D : à D fixé, Hy et S ne sont plus liées. Le lien passe par D, l\'arête directe Hy − S tombe.'],
        ['On la garde : le test sans condition est significatif', false, 'Le test sans condition dit seulement que Hy et S sont liées. Sachant D, elles ne le sont plus : le lien passe par D, pas par une arête directe.'],
        ['On retire aussi les arêtes Hy − D et D − S', false, 'Ce test ne dit rien des arêtes Hy − D et D − S : elles ont leurs propres tests. Seule l\'arête Hy − S tombe.']] },
      scene: (S, r) => S.dessine(graphe(r.repondu ? retire(M1, [['Hy', 'S']]) : M1, { fantomes: r.repondu ? [...FANT1, 'Hy-S'] : FANT1, surligne: ['Hy-S'], noeuds: { D: 'halo' }, labels: r.repondu ? { 'Hy-S': { t: '| D', c: ROUGE } } : {} })
        + T(660, 170, 'Hy ⫫ S | D', `font-size="30" font-weight="900" fill="${ROUGE}"`)) },

    { titre: 'Le test : ci.test',
      cours: [
        { texte: '<p>bnlearn fait le test sachant une variable en une ligne, sans découper le tableau : <code>ci.test</code> (<i>conditional independence test</i>).</p>'
            + '<p><code>x</code>, <code>y</code> : les deux variables testées ; <code>z</code> : la variable fixée ; <code>data</code> : le tableau ; <code>test="x2"</code> : le khi-deux (χ², écrit x2).</p>',
          faire: 'Exécute.', action: { r: 'ci.test(x="S", y="I", z="D", data=diabete, test="x2")' },
          apres: '<p>Une seule p-valeur pour les deux sous-tableaux à la fois : p-value = 0.344.</p>',
          scene: (S, c) => S.dessine(graphe(M1, { fantomes: FANT1, surligne: ['I-S'], noeuds: { D: 'halo' } }) + consoleM(c.fait ? ['> ci.test(x="S", y="I", z="D",', '+   data=diabete, test="x2")', '', '        Pearson\'s X^2', '', 'data:  S ~ I | D', 'x2 = 2.1344, df = 2, p-value = 0.344'] : ['> ci.test(x="S", y="I", z="D",', '+   data=diabete, test="x2")'], { x: 470, y: 90, w: 410 })) },
        { texte: '<p>Comme pour tout test de R, la p-valeur se lit avec <code>$p.value</code>.</p>',
          faire: 'Exécute.', action: { r: KCI, valeurs: [KCI] },
          apres: '<p>0,344 &gt; 0,05 : S ⫫ I | D, comme avec les deux sous-tableaux.</p>',
          scene: (S, c) => S.dessine(graphe(M1, { fantomes: FANT1, surligne: ['I-S'], noeuds: { D: 'halo' }, labels: c.R[KCI] != null ? { 'I-S': { t: '| D : ' + lp(c.R[KCI]), c: ROUGE } } : {} })
            + (c.R[KCI] != null ? T(660, 190, 'S ⫫ I | D', `font-size="30" font-weight="900" fill="${ROUGE}"`) : '')) }
      ],
      q: { p: 'Écris le test d\'indépendance de S et I sachant D, et lis sa p-valeur.', r: {
        depart: '___(x="S", y="I", z=___, data=diabete, test=___)$___',
        choix: [
          ['ci.test', ['indepTest', 'indepTest(X, Y, dataset) est le test sans condition : il n\'a pas de z, R s\'arrête (arguments inutilisés).'], ['chisq.test', 'chisq.test ne connaît ni z ni data : R s\'arrête. Le test sachant une variable, c\'est ci.test.']],
          ['"D"', ['"I"', 'z="I" : on fixerait une des deux variables testées. À I fixé, I ne varie plus : p = 1, le test ne dit rien.'], ['"H"', 'On testerait S et I sachant H : la question demande sachant D.']],
          ['"x2"', ['"chisq"', 'Dans ci.test, le khi-deux s\'écrit "x2" : R ne connaît pas "chisq" et s\'arrête.']],
          ['p.value', ['statistic', '$statistic donne la statistique du khi-deux (2,13), pas la p-valeur.'], ['parameter', '$parameter donne le nombre de degrés de liberté (2), pas la p-valeur.']]
        ],
        indices: ['La fonction de bnlearn pour le test sachant une variable ; z : la variable fixée.', 'Le khi-deux s\'écrit "x2" ; la p-valeur se lit avec $p.value.'],
        ex: 'p = 0,344 &gt; 0,05 : S ⫫ I | D. Le lien entre S et I passe par D.' } },
      scene: (S, r) => S.dessine(graphe(M1, { fantomes: FANT1, surligne: ['I-S'], noeuds: { D: 'halo' }, labels: r.repondu ? { 'I-S': { t: '| D : p = 0,344', c: ROUGE } } : {} })) },

    { titre: 'Corriger, et fixer plusieurs variables',
      cours: [
        { texte: '<p>Rappel du niveau 2 : la paire S, I a maintenant deux tests (sans condition, puis sachant D). Plusieurs tests : on corrige.</p>',
          faire: 'Exécute.', action: { r: L_ADJ2, valeurs: [KADJ2] },
          apres: '<p>Sans condition : 1,8·10⁻⁹⁵, liées. Sachant D : 0,688 &gt; 0,05, donc <b>S ⫫ I | D</b> : l\'arête S − I tombe.</p>',
          async scene(S, c) {
            const p = c.R[KADJ2];
            if (p == null) { S.dessine(graphe(M1, { fantomes: FANT1, surligne: ['I-S'], noeuds: { D: 'halo' } })); return; }
            await film(S, [fr(graphe(M1, { fantomes: FANT1, surligne: ['I-S'], noeuds: { D: 'halo' }, labels: { 'I-S': { t: '| D : ' + lp(p), c: ROUGE } } }), 800),
              fr(graphe(retire(M1, [['I', 'S']]), { fantomes: [...FANT1, 'I-S'], noeuds: { D: 'halo' }, labels: { 'I-S': { t: '| D : ' + lp(p), c: GRIS } } }), 0)], c.anim);
          } },
        { texte: '<p><code>z</code> peut aussi être un <b>vecteur</b>, par exemple <code>z=c("D", "C")</code> : on fixe alors plusieurs variables à la fois. Deux variables peuvent ne devenir indépendantes qu\'à plusieurs variables fixées ; en toute rigueur, il faudrait essayer toutes les combinaisons de variables sur les chemins qui vont de l\'une à l\'autre. Ici, on se limite à <b>une</b> variable fixée à la fois.</p>',
          faire: 'Compare les deux cas.', action: { bascule: ['z="D"', 'z=c("D", "C")'] },
          apres: ['<p>Une variable fixée : D.</p>', '<p>Deux variables fixées à la fois : D et C. On ne s\'en servira pas ici.</p>'],
          scene: (S, c) => S.dessine(graphe(M1, { fantomes: FANT1, surligne: ['I-S'], noeuds: c.choix === 1 ? { D: 'halo', C: 'halo' } : c.choix === 0 ? { D: 'halo' } : {} })
            + (c.choix != null ? T(660, 190, c.choix === 1 ? 'S, I | D, C' : 'S, I | D', `font-size="26" font-weight="900" fill="${ORANGE}"`) : '')) }
      ],
      q: { p: 'Pour la paire C, D, la correction de Bonferroni de ses deux tests donne 0 (sans condition) et 0,166 (sachant S). Que devient l\'arête C − D ?', colonne: true, o: [
        ['On la retire : C ⫫ D | S', true, '0,166 &gt; 0,05 : sachant S, on ne rejette pas l\'indépendance. Le lien passe par S, l\'arête C − D tombe.'],
        ['On la garde : 0 &lt; 0,05', false, 'Le test sans condition montre seulement que C et D sont liées. Il suffit qu\'une variable fixée fasse disparaître le lien pour retirer l\'arête.'],
        ['On la garde : la correction a doublé la p-valeur sachant S', false, 'Oui, elle l\'a doublée (0,0828 × 2), mais 0,166 reste &gt; 0,05 : on ne rejette pas l\'indépendance sachant S.']] },
      scene: (S, r) => S.dessine(graphe(r.repondu ? retire(M1, [['I', 'S'], ['C', 'D']]) : retire(M1, [['I', 'S']]), { fantomes: [...FANT1, 'I-S', ...(r.repondu ? ['C-D'] : [])], surligne: ['C-D'], noeuds: { S: 'halo' }, labels: { 'C-D': { t: '| S : p = 0,166', c: r.repondu ? GRIS : ROUGE }, 'I-S': { t: '| D', c: GRIS } } })) },

    { titre: 'Quelle variable fixer ? setdiff et rbind',
      cours: [
        { texte: '<p>Pour une arête, on ne sait pas d\'avance quelle variable fixer : on les essaie <b>toutes</b>. Pour une paire x, ce sont <code>setdiff(noms_variables, x)</code> : les noms de variables qui ne sont pas dans x (<code>setdiff(A, B)</code> : les éléments de A absents de B).</p>',
          faire: 'Pour la paire x = (C, D), clique les 4 variables à fixer.', action: { clic: ['n-H', 'n-Hy', 'n-I', 'n-S'] },
          apres: '<p>Pour la paire (C, D), <code>setdiff(noms_variables, x)</code> donne H, Hy, I et S.</p>',
          scene: (S, c) => S.dessine(graphe(M1, { cles: true, fantomes: FANT1, surligne: ['C-D'], noeuds: Object.fromEntries([...(c.vus || [])].map(k => [k.slice(2), 'halo'])) })
            + T(660, 150, 'x = (C, D)', `${att(20, TEAL)} ${D.MONO}`) + (c.fait ? T(660, 200, 'à fixer : H, Hy, I, S', att(18, ORANGE)) : '')) },
        { texte: '<p><code>rbind</code> colle des vecteurs <b>en lignes</b>. Dans <code>rbind(x[1], x[2], setdiff(noms_variables, x))</code>, x[1] et x[2] n\'ont qu\'un élément : R les répète pour remplir les 4 colonnes.</p>',
          faire: 'Empile les trois lignes.', action: { bouton: 'rbind' },
          apres: '<p>Chaque colonne est un <b>triplet</b> (x, y, z) à tester : C et D sachant H, sachant Hy, sachant I, sachant S.</p>',
          scene: (S, c) => {
            const z = ['H', 'Hy', 'I', 'S'];
            let h = T(450, 60, 'rbind(x[1], x[2], setdiff(noms_variables, x))', `${att(16)} ${D.MONO}`);
            ['x', 'y', 'z'].forEach((l, i) => { h += T(225, 140 + i * 56, l, att(18, ORANGE)); });
            z.forEach((zz, j) => ['C', 'D', zz].forEach((v, i) => {
              const x = 290 + j * 100, y = 110 + i * 56, vu = c.fait || i < 2;
              h += `<rect x="${x}" y="${y}" width="84" height="46" rx="8" fill="${i === 2 ? '#fff3c4' : TEALF}" stroke="${TEAL}" stroke-width="1.6" opacity="${vu ? 1 : 0.25}"/>` + (vu ? T(x + 42, y + 30, `"${v}"`, `${att(16, TEAL)} ${D.MONO}`) : '');
            }));
            if (c.fait) z.forEach((zz, j) => { h += T(332 + j * 100, 300, `C, D | ${zz}`, att(13.5, '#55607a')); });
            S.dessine(`<g>${h}</g>`);
          } }
      ],
      q: { p: 'Forme les triplets de chacune des 15 paires (<code>simplify=F</code> est expliqué juste après).', r: {
        depart: 'trios <- apply(paires, 2, function(x) ___(x[1], x[2], ___), simplify=F)\ntrios',
        choix: [
          ['rbind', ['cbind', 'cbind colle en colonnes : 4 lignes de 3, les triplets seraient en lignes et non en colonnes.'], ['c', 'c met tout bout à bout : un vecteur de 6 noms, il n\'y a plus de triplets.']],
          ['setdiff(noms_variables, x)', ['setdiff(x, noms_variables)', 'L\'ordre compte : on chercherait les éléments de x absents de noms_variables. Il n\'y en a aucun : rien à fixer.'], ['noms_variables', 'On fixerait aussi les deux variables testées : 6 triplets par paire, dont 2 absurdes.']]
        ],
        indices: ['Une ligne par rôle (x, y, z) : on colle en lignes.', 'Les variables à fixer : toutes, sauf les deux de la paire.'],
        valeurs: ['length(trios)', 'ncol(trios[[15]])', 'nrow(trios[[15]])'],
        ex: '15 matrices, une par paire. La dernière, celle de (I, S) : 3 lignes, 4 colonnes, I et S sachant C, D, H, puis Hy.' } },
      scene: (S, r) => S.dessine(graphe(M1, { fantomes: FANT1, surligne: ['I-S'], noeuds: r.repondu ? { C: 'halo', D: 'halo', H: 'halo', Hy: 'halo' } : {} }) + T(660, 150, 'trios[[15]] : (I, S)', `${att(18, TEAL)} ${D.MONO}`)
        + (r.R['ncol(trios[[15]])'] === 4 && r.R['nrow(trios[[15]])'] === 3 ? T(660, 200, 'I, S | C   I, S | D', att(16, ORANGE)) + T(660, 228, 'I, S | H   I, S | Hy', att(16, ORANGE)) : '')) },

    { titre: 'Les 60 triplets : apply et do.call',
      cours: [
        { texte: '<p>Rappel : <code>apply(paires, 2, f)</code> applique f à chaque colonne. Ici, f renvoie une matrice. Avec <code>simplify=F</code> (F pour FALSE), apply garde une <b>liste</b> de 15 matrices au lieu de tout fondre en un seul tableau.</p>',
          faire: 'Exécute avec F, puis avec T (TRUE).', action: { r: 'trios <- apply(paires, 2, function(x) rbind(x[1], x[2], setdiff(noms_variables, x)), simplify=___)\ntrios', choix: [['F', 'T']], valeurs: ['length(trios)'] },
          apres: c => (c.R['length(trios)'] === 180
            ? '<p>Avec T : un seul tableau de 12 lignes et 15 colonnes (180 noms). Les triplets sont perdus.</p>'
            : '<p>Avec F : une liste de 15 matrices, <code>[[1]]</code> à <code>[[15]]</code>, une par paire. Essaie T.</p>'),
          scene: (S, c) => {
            const n = c.R['length(trios)'];
            let h = '';
            if (n === 180) h = `<rect x="250" y="70" width="400" height="260" rx="10" fill="#fde2e0" stroke="${ROUGE}" stroke-width="2"/>` + T(450, 190, '12 × 15', `font-size="40" font-weight="900" fill="${ROUGE}"`) + T(450, 230, 'un seul tableau : triplets mélangés', att(16, ROUGE));
            else PAIRES.forEach(([u, v], k) => {
              const x = 70 + (k % 5) * 160, y = 60 + Math.floor(k / 5) * 110;
              h += `<rect x="${x}" y="${y}" width="140" height="80" rx="10" fill="${n === 15 ? TEALF : '#fff'}" stroke="${TEAL}" stroke-width="1.6"/>` + T(x + 70, y + 34, `trios[[${k + 1}]]`, `font-size="13" fill="#55607a" ${D.MONO}`) + T(x + 70, y + 60, `${u}, ${v} | 4`, att(15, TEAL));
            });
            S.dessine(`<g>${h}</g>`);
          } },
        { texte: '<p><code>do.call(cbind, trios)</code> appelle cbind avec <b>tous les éléments</b> de la liste : <code>cbind(trios[[1]], trios[[2]], …, trios[[15]])</code>. Les 15 matrices sont collées côte à côte.</p>',
          faire: 'Exécute.', action: { r: L_TRIP + '\ntriplets', valeurs: ['ncol(triplets)'] },
          apres: '<p>3 lignes, 60 colonnes : 15 paires × 4 variables à fixer = <b>60 tests</b>.</p>',
          async scene(S, c) {
            const blocs = fus => PAIRES.map(([u, v], k) => {
              const x = fus ? 30 + k * 56 : 70 + (k % 5) * 160, y = fus ? 160 : 60 + Math.floor(k / 5) * 110, w = fus ? 54 : 140, hh = 80;
              return `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${fus ? 3 : 10}" fill="${TEALF}" stroke="${TEAL}" stroke-width="1.6"/>` + T(x + w / 2, y + 46, `${u},${v}`, `font-size="${fus ? 11.5 : 15}" font-weight="800" fill="${TEAL}"`);
            }).join('');
            if (!c.fait) { S.dessine(`<g>${blocs(false)}</g>`); return; }
            await film(S, [fr(`<g>${blocs(false)}</g>`, 600), fr(`<g>${blocs(true)}${T(450, 290, `triplets : 3 lignes × ${c.R['ncol(triplets)'] ?? 60} colonnes`, att(20, TEAL))}${T(450, 130, 'do.call(cbind, trios)', `${att(16)} ${D.MONO}`)}</g>`, 0)], c.anim);
          } }
      ],
      q: { p: 'Écris les deux lignes qui forment la matrice des 60 triplets.', r: {
        depart: 'trios <- apply(paires, 2, function(x) rbind(x[1], x[2], setdiff(noms_variables, x)), simplify=___)\ntriplets <- do.call(___, ___)\ntriplets',
        choix: [
          ['F', ['T', 'apply fondrait les 15 matrices en un tableau de 12 × 15 : trios ne serait plus une liste, et do.call s\'arrête (second argument must be a list).']],
          ['cbind', ['rbind', 'rbind empilerait les matrices : 45 lignes de 4 colonnes, les triplets ne seraient plus des colonnes.'], ['c', 'c mettrait tout bout à bout : un vecteur de 180 noms, sans triplets.']],
          ['trios', ['paires', 'paires est une matrice, pas une liste : do.call s\'arrête (second argument must be a list).']]
        ],
        indices: ['Une liste de matrices à garder telles quelles : apply ne doit pas simplifier.', 'do.call appelle une fonction avec tous les éléments d\'une liste : ici, coller côte à côte les 15 matrices de trios.'],
        valeurs: ['ncol(triplets)'],
        ex: '60 triplets, un par colonne : 60 tests à faire.' } },
      scene: (S, r) => S.dessine(graphe(M1, { fantomes: FANT1 }) + (r.R['ncol(triplets)'] === 60 ? grille60(null, { titre: 'les 60 triplets' }) : '')) },

    { titre: 'Les 60 tests',
      cours: [
        { texte: '<p>Rappel : le test de S et I sachant D. Pour un triplet x = (x, y, z), on met <code>x[1]</code>, <code>x[2]</code> et <code>x[3]</code> à la place de "S", "I" et "D".</p>',
          faire: 'Exécute.', action: { r: KCI, valeurs: [KCI] },
          apres: '<p>Le triplet (I, S, D) est la colonne 58 de <code>triplets</code> : p = 0,344, non significatif.</p>',
          scene: (S, c) => S.dessine(grille60(null, { ici: 57, ligne: 14, titre: 'triplets' })
            + graphe(M1, { fantomes: FANT1, surligne: ['I-S'], noeuds: { D: 'halo' }, labels: c.R[KCI] != null ? { 'I-S': { t: '| D : ' + lp(c.R[KCI]), c: ROUGE } } : {} })) }
      ],
      q: { p: 'Fais les 60 tests en une ligne (la correction de Bonferroni suit).', r: {
        depart: L_TRIP + '\np_valeurs_ci <- apply(___, 2, function(x) ci.test(x=x[1], y=x[2], z=___, data=diabete, test="x2")$___)\np_valeurs_ci <- p.adjust(p_valeurs_ci, "bonferroni")\np_valeurs_ci',
        choix: [
          ['triplets', ['paires', 'paires n\'a que 2 lignes : x[3] n\'existe pas (NA), R s\'arrête.'], ['trios', 'trios est une liste : apply veut un tableau, R s\'arrête (dim(X) must have a positive length).']],
          ['x[3]', ['x[2]', 'z=x[2] : on fixerait la 2e variable testée elle-même. p = 1 partout : les 60 tests ne voient plus rien, toutes les arêtes tomberaient.'], ['x[1:3]', 'z=x[1:3] fixe les trois variables, dont les deux testées : p = 1 partout, le test ne dit plus rien.']],
          ['p.value', ['statistic', 'On rangerait les 60 statistiques du khi-deux, pas les p-valeurs : les comparer à α n\'a pas de sens.']]
        ],
        indices: ['Une colonne par test : apply sur la matrice des 60 triplets.', 'x[1], x[2], x[3] : x, y, puis la variable fixée ; on garde la p-valeur.'],
        valeurs: ['sum(p_valeurs_ci > alpha)', M11Q(1), M11Q(2)],
        ex: '24 tests sur 60 ne sont pas significatifs (en rouge) : pour ces triplets, x ⫫ y | z.' } },
      scene: (S, r) => { const b = bits60(r.R[M11Q(1)], r.R[M11Q(2)]); S.dessine(graphe(M1, { fantomes: FANT1 }) + grille60(b, { deja: FANT1, titre: b ? 'rouge : x ⫫ y | z (p > 0,05)' : 'z : la variable fixée' })); } },

    { titre: 'Couper les arêtes',
      cours: [
        { texte: '<p>Chaque triplet rouge (x, y, z) dit : x ⫫ y | z. L\'arête x − y tombe. Une arête peut avoir plusieurs témoins : une seule variable fixée suffit. Les paires grisées n\'ont plus d\'arête depuis le niveau 2.</p>',
          faire: 'Coupe.', action: { bouton: 'Couper les arêtes' },
          apres: '<p>Six arêtes de plus tombent : C − D, C − Hy, C − I, D − Hy, Hy − S et I − S. Il en reste 5.</p>',
          async scene(S, c) {
            const t = temoins(B60), k6 = Object.keys(WIT_LAB(t));
            if (!c.fait && !c.anim) { S.dessine(graphe(M1, { fantomes: FANT1 }) + grille60(B60, { deja: FANT1, titre: 'rouge : x ⫫ y | z' })); return; }
            const f = [fr(graphe(M1, { fantomes: FANT1 }) + grille60(B60, { deja: FANT1, titre: 'rouge : x ⫫ y | z' }), 500)];
            let m = M1; const fant = [...FANT1], lab = {};
            PAIRES.forEach(([u, v], k) => {
              const kk = `${u}-${v}`;
              if (!k6.includes(kk)) return;
              f.push(fr(graphe(m, { fantomes: fant, surligne: [kk], labels: { ...lab, [kk]: { t: '| ' + t[kk].join(', '), c: ROUGE } } }) + grille60(B60, { deja: FANT1, ligne: k, titre: 'rouge : x ⫫ y | z' }), 750));
              m = retire(m, [[u, v]]); fant.push(kk); lab[kk] = { t: '| ' + t[kk].join(', '), c: GRIS };
            });
            f.push(fr(graphe(m, { fantomes: fant, labels: lab }) + grille60(B60, { deja: FANT1, titre: 'rouge : x ⫫ y | z' }), 0));
            await film(S, f, c.anim);
          } }
      ],
      q: { p: 'Range les triplets non significatifs, retire leurs arêtes, puis donne la matrice au graphe.', r: {
        depart: L_TRIP + '\n' + L_PCI + '\npaires_c_indep <- ___\naretes <- ___\n___\nplot(graphe)',
        choix: [
          ['triplets[, p_valeurs_ci > alpha]', ['triplets[, p_valeurs_ci < alpha]', 'Ce sont les 36 triplets significatifs : x et y restent liées sachant z. On couperait des arêtes qu\'il faut garder.'], ['paires[, p_valeurs_ci > alpha]', 'paires n\'a que 15 colonnes, et il y a 60 tests : R s\'arrête (logical subscript too long).']],
          ['updateAretes(paires_c_indep[1,], paires_c_indep[2,], aretes)', ['updateAretes(paires_c_indep[1,], paires_c_indep[3,], aretes)', 'La 3e ligne est la variable fixée z : on couperait x − z au lieu de x − y.'], ['updateAretes(paires_c_indep[, 1], paires_c_indep[, 2], aretes)', 'paires_c_indep[, 1] est le 1er triplet (C, D, S), pas la ligne des x : on viserait de mauvaises cases.']],
          ['amat(graphe) <- aretes', ['graphe <- aretes', 'graphe deviendrait une simple matrice, plus un graphe bnlearn.'], ['amat(aretes) <- graphe', 'C\'est à l\'envers : on donne la matrice au graphe, amat(graphe) &lt;- aretes. R s\'arrête.']]
        ],
        indices: ['Rappel du niveau 2 : on garde les colonnes non significatives, puis updateAretes(ligne des x, ligne des y, aretes), puis amat(graphe) &lt;- aretes.'],
        valeurs: [M11('amat(graphe)'), 'ncol(paires_c_indep)'],
        ex: 'Il reste 5 arêtes : C − S, D − H, D − I, D − S et Hy − I. C\'est le <b>squelette</b> du graphe : il reste à orienter ses arêtes.' } },
      scene: (S, r) => { const m = deR(r.R[M11('amat(graphe)')]) || (r.repondu ? M2 : M1); S.dessine(plan(m, { fantomes: r.repondu ? FANT2 : FANT1 })); } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Six arêtes de plus sont tombées : il reste le squelette, 5 arêtes.'
        + H.cle('X ⫫ Y | Z (indépendantes sachant Z) : à chaque valeur de Z fixée, X et Y sont indépendantes ; le lien passe par Z et l\'arête X − Y tombe. En R : '
          + '<code>ci.test(x="S", y="I", z="D", data=diabete, test="x2")$p.value</code> (z peut être un vecteur) ; '
          + 'les triplets : <code>trios &lt;- apply(paires, 2, function(x) rbind(x[1], x[2], setdiff(noms_variables, x)), simplify=F)</code> puis <code>triplets &lt;- do.call(cbind, trios)</code> ; '
          + '<code>p_valeurs_ci &lt;- apply(triplets, 2, function(x) ci.test(x=x[1], y=x[2], z=x[3], data=diabete, test="x2")$p.value)</code>, corrigées par Bonferroni ; '
          + '<code>paires_c_indep &lt;- triplets[, p_valeurs_ci &gt; alpha]</code>, puis updateAretes et amat comme au niveau 2.'),
      scene: S => S.dessine(plan(M2, { fantomes: FANT2 })) }
  ]
});


/* =====================================================================
   Niveau 4 · Orienter le graphe — les trois connexions (série, divergente, convergente), reconnaître une connexion
   convergente (indepTest + ci.test + if), voisins communs (nbr, intersect, %in%), conv_vars (identical, any),
   updateArc, les arcs restants (D → I, I → Hy), C − S sans direction. Graphe acquis, ci.test et couper en rappel.
   Source : chapitre 3, étape 2, cellules 41 à 51. Ajouts du jeu (vérifiés avec R) : S, I sans condition 8.98304e-96 et
   sachant D 0.3439651 ; H, S : 0.7418503 et sachant D 1.043967e-40 (x2 = 184.12) ; nbr de chaque nœud du squelette ;
   apply(paires_indep, 2, identical, c("H", "S")) F F F T, avec c("S", "H") tout FALSE ; conv_vars avec paires_c_indep :
   "H" "I" "D" (piège) ; updateArc("D", "H", aretes) : H → D (update.with = 1 : D → H) ; corrigées : S − I 1.347456e-94,
   D − Hy 1.745104e-11 ; print(graphe) : 5 arcs dont 1 sans direction.
   ===================================================================== */
const UPDATEARC = 'updateArc <- function(U, V, adj_mat, update.with=0){\n    adj_mat[cbind(U, V)] <- update.with\n    adj_mat[cbind(V, U)] <- 1-update.with\n  return(adj_mat)\n}';
const L_CDEP = 'paires_c_dep <- triplets[, p_valeurs_ci < alpha]';
const PRELUDE4 = PRELUDE3 + '\n' + L_TRIP + '\n' + L_PCI + '\npaires_c_indep <- triplets[, p_valeurs_ci > alpha]\naretes <- updateAretes(paires_c_indep[1,], paires_c_indep[2,], aretes)\namat(graphe) <- aretes\n' + UPDATEARC;
const L_CONV = 'aretes <- updateArc(c("D", "D"), c("H", "S"), aretes)';
const NBR = { C: ['S'], D: ['H', 'I', 'S'], H: ['D'], Hy: ['I'], I: ['D', 'Hy'], S: ['C', 'D'] };   // nbr(graphe, X) sur le squelette
const M3I = oriente(M3, [['D', 'I']]);
/* une connexion de trois variables X, Y, Z */
function connexion(S, type, o = {}) {
  const P = { X: [170, 120], Y: [450, 250], Z: [730, 120] };
  const fl = (a, b) => APD.arc(P[a], P[b], { r: 40, oriente: true, ep: 4 });
  const arcs = type === 'serie' ? fl('X', 'Y') + fl('Y', 'Z') : type === 'div' ? fl('Y', 'X') + fl('Y', 'Z') : type === 'conv' ? fl('X', 'Y') + fl('Z', 'Y') : '';
  const nom = { serie: 'En série : X → Y → Z', div: 'Divergente : X ← Y → Z', conv: 'Convergente : X → Y ← Z' }[type] || 'X − Y − Z : X et Z ne sont pas reliées';
  const prop = type === 'conv' ? ['X ⫫ Z (indépendantes)', 'X et Z liées sachant Y'] : type ? ['X et Z liées', 'X ⫫ Z | Y'] : [];
  S.dessine(`<g>${type ? arcs : APD.arc(P.X, P.Y, { r: 40, ep: 4 }) + APD.arc(P.Y, P.Z, { r: 40, ep: 4 })}
    ${['X', 'Y', 'Z'].map(n => APD.noeud(P[n][0], P[n][1], n, { r: 40, couleur: TEAL, taille: 22 })).join('')}
    ${T(450, 42, nom, att(21, type === 'conv' ? ORANGE : TEAL))}
    ${prop.length ? encadre(250, 312, 400, 78, { trait: type === 'conv' ? ORANGE : '#d6deee' }) + T(450, 343, prop[0], att(17)) + T(450, 373, prop[1], att(17)) : ''}</g>`);
}
const SCRIPT4 = [
  [-1, '# Niveaux 1 à 3 : le squelette (5 arêtes)'], [-1, 'paires_indep <- paires[, p_valeurs > alpha]'], [-1, 'triplets <- do.call(cbind, trios)'],
  [-1, 'p_valeurs_ci <- p.adjust(apply(triplets, 2, …), "bonferroni")'], [-1, 'amat(graphe) <- aretes   # squelette'],
  [2, '# 1. Connexion convergente ?'], [2, 'indepTest("S", "I", diabete)'], [2, 'ci.test(x="S", y="I", z="D", data=diabete, test="x2")$p.value'],
  [3, '# 2. Voisins communs'], [3, 'intersect(nbr(graphe, x[1]), nbr(graphe, x[2]))'],
  [4, '# 3. Toutes les connexions convergentes'], [4, 'paires_c_dep <- triplets[, p_valeurs_ci < alpha]'], [4, 'conv_vars <- paires_c_dep[,apply(paires_c_dep, 2, function(x){'],
  [4, '  x[3] %in% intersect(nbr(graphe, x[1]), nbr(graphe, x[2])) &&'], [4, '  any(apply(paires_indep, 2, identical, x[1:2])) })]'],
  [5, '# 4. Orienter : H → D ← S'], [5, 'updateArc <- function(U, V, adj_mat, update.with=0){ … }'], [5, L_CONV], [5, 'amat(graphe) <- aretes'],
  [7, '# 5. Les arcs restants : D → I, I → Hy'], [7, 'aretes <- updateArc(c("I", "Hy"), c("D", "I"), aretes)'], [7, 'amat(graphe) <- aretes'], [7, 'plot(graphe)']
];
function panneau4(r) {
  const nb = [H.champ('Arcs', fait(r, 7) ? '4 orientés, C − S sans direction' : fait(r, 5) ? '2 orientés, 3 arêtes' : '5 arêtes sans direction', neuf(r, 5) || neuf(r, 7))];
  if (fait(r, 4)) nb.push(H.champ('Convergente', 'H → D ← S', neuf(r, 4)));
  if (fait(r, 6)) nb.push(H.champ('Règle', 'pas de nouvelle connexion convergente', neuf(r, 6)));
  if (fait(r, 8)) nb.push(H.champ('C − S', 'les données ne tranchent pas', neuf(r, 8)));
  return script(SCRIPT4, r) + H.env('data', 'Le graphe', 'arcs', nb.join(''));
}

JEU.niveau('m11-n4', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE4 },
  description: 'Le squelette n\'a pas de flèches : une seule connexion se lit dans les données, et elle oriente presque tout le reste',
  astuce: 'Une connexion convergente X → Y ← Z est la seule qui se reconnaît dans les données : X ⫫ Z, mais X et Z liées sachant Y.',
  panneau: panneau4,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le squelette a 5 arêtes, sans direction. Un réseau bayésien veut des <b>arcs</b> : qui influence qui ?
        <p>Ta mission : <b>orienter les arêtes avec R</b>, en partant de ce que les tests disent, puis compléter sans contredire les données.</p>
        <p>Le squelette, <code>paires_indep</code>, <code>triplets</code> et <code>p_valeurs_ci</code> (niveaux 2 et 3) sont déjà dans R.</p>`,
      async scene(S, r) { await film(S, [fr(plan(M2, { fantomes: FANT2 }), 600), fr(plan(M4), 0)], r.anim); } },

    { titre: 'Les trois connexions',
      cours: [
        { texte: '<p>Dans un DAG, on regarde les variables <b>trois par trois</b> : X et Z sont reliées à Y, mais pas entre elles. Selon le sens des arcs, il y a trois connexions.</p>',
          faire: 'Regarde les trois.', action: { bascule: ['En série', 'Divergente', 'Convergente'] },
          apres: ['<p>En série X → Y → Z : X et Z sont liées, mais X ⫫ Z | Y. Fixer Y coupe le passage.</p>',
            '<p>Divergente X ← Y → Z : même chose, X et Z liées (Y les influence toutes les deux), mais X ⫫ Z | Y.</p>',
            '<p>Convergente X → Y ← Z : <b>l\'inverse</b>. X ⫫ Z, mais X et Z deviennent liées quand on fixe Y.</p>'],
          scene: (S, c) => connexion(S, ['serie', 'div', 'conv'][c.choix] || '') }
      ],
      q: { p: 'Dans le graphe, H → D ← S. Que dit cette connexion de H et S ?', colonne: true, o: [
        ['H ⫫ S, mais H et S sont liées sachant D', true, 'H → D ← S est convergente : H et S indépendantes, liées dès qu\'on fixe D.'],
        ['H et S sont liées, mais H ⫫ S | D', false, 'C\'est la signature des connexions en série et divergente. Ici, les deux arcs arrivent sur D : convergente.'],
        ['H ⫫ S, et H ⫫ S | D', false, 'Dans une connexion convergente, fixer D crée un lien entre H et S : elles ne sont plus indépendantes sachant D.']] },
      scene: (S, r) => S.dessine(graphe(oriente(VIDE, [['H', 'D'], ['S', 'D']]), { noeuds: { D: r.repondu ? 'halo' : '' }, seuls: ['H', 'D', 'S'] }) + T(660, 170, 'H → D ← S', att(26, ORANGE)) + (r.repondu ? T(660, 215, 'H ⫫ S ; liées sachant D', att(16)) : '')) },

    { titre: 'Reconnaître une connexion convergente',
      cours: [
        { texte: '<p>En série ou divergente, les indépendances sont les mêmes : les données ne peuvent pas les distinguer. La connexion <b>convergente</b>, elle, se reconnaît : X ⫫ Z sans condition, et X, Z liées sachant Y.</p><p>Essai sur S − D − I : le test sans condition, puis sachant D.</p>',
          faire: 'Exécute.', action: { r: KSI + '\n' + KCI, valeurs: [KSI, KCI] },
          apres: '<p>S et I sont liées (8,98·10⁻⁹⁶), puis S ⫫ I | D (0,344) : série ou divergente, <b>pas</b> convergente. On ne sait pas encore orienter S − D − I.</p>',
          scene: (S, c) => S.dessine(graphe(M2, { seuls: NOMS, surligne: ['D-S', 'D-I'], noeuds: { D: 'halo' } })
            + T(660, 140, 'S − D − I', att(24, TEAL)) + (c.R[KSI] != null ? T(660, 185, `S, I : ${lp(c.R[KSI])} (liées)`, att(15, VERT)) + T(660, 215, `sachant D : ${lp(c.R[KCI])}`, att(15, ROUGE)) + T(660, 260, 'série ou divergente', att(18, TEAL)) : '')) }
      ],
      q: { p: 'Connexion H − D − S. Après correction de Bonferroni : H, S sans condition, p = 1 ; H, S sachant D, p = 6,3·10⁻³⁹. Quelle connexion ?', colonne: true, o: [
        ['Convergente H → D ← S : indépendantes sans condition, liées sachant D', true, 'p = 1 &gt; 0,05 : H ⫫ S. Sachant D, p &lt; 0,05 : H et S liées. C\'est la signature de la connexion convergente : H → D ← S.'],
        ['Série ou divergente : H et S sont liées sachant D', false, 'En série ou divergente, H et S seraient liées sans condition et indépendantes sachant D. Ici, c\'est l\'inverse.'],
        ['Aucune : H et S sont indépendantes, il n\'y a rien à orienter', false, 'H et S sont indépendantes sans condition, mais liées sachant D : c\'est justement ce qui révèle la connexion convergente.']] },
      scene: (S, r) => S.dessine(graphe(r.repondu ? M3 : M2, { seuls: NOMS, surligne: ['D-H', 'D-S'], noeuds: { D: 'halo' } }) + T(660, 140, 'H − D − S', att(24, TEAL))
        + T(660, 185, 'H, S : p = 1', att(15, ROUGE)) + T(660, 215, 'sachant D : p = 6,3·10⁻³⁹', att(15, VERT))
        + (r.repondu ? T(660, 262, 'H → D ← S', att(22, ORANGE)) : '')) },

    { titre: 'Les voisins communs : nbr et intersect',
      cours: [
        { texte: '<p>Pour une connexion X − Y − Z, Y doit être relié à X <b>et</b> à Z. <code>nbr(graphe, X)</code> donne les voisins de X : les variables reliées à X par une arête ou un arc.</p>',
          faire: 'Clique H, puis S, pour voir leurs voisins.', action: { clic: ['n-H', 'n-S'] },
          apres: '<p><code>nbr(graphe, "H")</code> : D. <code>nbr(graphe, "S")</code> : C et D.</p>',
          scene: (S, c) => {
            const v = [...(c.vus || [])].map(k => k.slice(2));
            S.dessine(graphe(M2, { cles: true, noeuds: Object.fromEntries(v.map(n => [n, 'halo'])), surligne: v.flatMap(n => NBR[n].map(m => cle(n, m))) })
              + v.map((n, i) => T(660, 160 + 40 * i, `nbr(graphe, "${n}") : ${NBR[n].join(', ')}`, `${att(16, TEAL)} ${D.MONO}`)).join(''));
          } },
        { texte: '<p><code>intersect(A, B)</code> donne les éléments communs à A et B. <code>a %in% B</code> vaut TRUE si a est dans B. Ainsi, <code>x[3] %in% intersect(nbr(graphe, x[1]), nbr(graphe, x[2]))</code> dit si x[3] est un voisin commun de x[1] et x[2].</p>',
          faire: 'Croise les voisins de H et de S.', action: { bouton: 'intersect' },
          apres: '<p>Un seul voisin commun, D : pour x = (H, S, D), x[3] %in% … vaut TRUE. La connexion H − D − S existe bien dans le squelette.</p>',
          scene: (S, c) => S.dessine(graphe(M2, { noeuds: c.fait ? { D: 'halo' } : { H: 'halo', S: 'halo' }, surligne: c.fait ? ['D-H', 'D-S'] : [] })
            + (c.fait ? T(660, 170, 'voisin commun : D', att(18, ORANGE)) + T(660, 210, 'x[3] %in% … : TRUE', `${att(15)} ${D.MONO}`) : '')) }
      ],
      q: { p: 'Pour le triplet x = (D, Hy, I) : quels sont les voisins communs de D et de Hy, et que vaut <code>x[3] %in% intersect(nbr(graphe, x[1]), nbr(graphe, x[2]))</code> ?', colonne: true, o: [
        ['I seulement ; TRUE', true, 'Voisins de D : H, I, S ; voisins de Hy : I. Voisin commun : I, qui est x[3] : TRUE, la connexion D − I − Hy existe.'],
        ['H, I et S ; TRUE', false, 'Ce sont tous les voisins de D. Les voisins communs doivent aussi être voisins de Hy, qui n\'a que I.'],
        ['Aucun ; FALSE', false, 'I est relié à D et à Hy dans le squelette : c\'est un voisin commun.']] },
      scene: (S, r) => S.dessine(graphe(M2, { noeuds: r.repondu ? { I: 'halo' } : { D: 'halo', Hy: 'halo' }, surligne: r.repondu ? ['D-I', 'Hy-I'] : [] }) + T(660, 160, 'x = (D, Hy, I)', `${att(18, TEAL)} ${D.MONO}`)
        + (r.repondu ? T(660, 205, 'voisin commun : I', att(17, ORANGE)) : '')) },

    { titre: 'Toutes les connexions convergentes',
      cours: [
        { texte: '<p>Une connexion convergente x → z ← y demande aussi que (x, y) soit une <b>paire indépendante</b> (niveau 2). <code>identical(a, b)</code> vaut TRUE si a et b sont exactement égaux ; <code>apply(paires_indep, 2, identical, x[1:2])</code> compare chaque colonne de paires_indep à (x, y), et <code>any</code> dit s\'il y a au moins un TRUE.</p>',
          faire: 'Compare avec x[1:2] = (H, S), puis (S, H).', action: { bascule: ['c("H", "S")', 'c("S", "H")'] },
          apres: ['<p>(H, S) : la 4e colonne est (H, S), any donne TRUE.</p>', '<p>(S, H) : tout FALSE. identical tient compte de l\'ordre, et les paires sont rangées dans l\'ordre de combn : (H, S). Les triplets aussi : l\'ordre colle.</p>'],
          scene: (S, c) => {
            const n = c.choix == null ? null : c.choix === 0 ? 1 : 0;
            let h = T(450, 60, 'paires_indep', `${att(16)} ${D.MONO}`);
            INDEP.forEach(([u, v], j) => {
              const x = 190 + j * 140, ok = n === 1 && j === 3;
              h += `<rect x="${x}" y="90" width="110" height="90" rx="10" fill="${ok ? '#e3f6ec' : '#fff'}" stroke="${ok ? VERT : TEAL}" stroke-width="${ok ? 4 : 1.6}"/>` + T(x + 55, 128, u, att(18, TEAL)) + T(x + 55, 162, v, att(18, TEAL))
                + (n != null ? T(x + 55, 210, ok ? 'TRUE' : 'FALSE', `${att(15, ok ? VERT : GRIS)} ${D.MONO}`) : '');
            });
            if (n != null) h += T(450, 280, `any(…) : ${n ? 'TRUE' : 'FALSE'}`, `${att(20, n ? VERT : ROUGE)} ${D.MONO}`);
            S.dessine(`<g>${h}</g>`);
          } },
        { texte: '<p>Les candidats : les triplets où x et y restent <b>liées</b> sachant z (p &lt; α). On les range dans <code>paires_c_dep</code>, à côté des paires indépendantes du niveau 2.</p>',
          faire: 'Exécute.', action: { r: 'paires_indep\n' + L_CDEP + '\npaires_c_dep', valeurs: ['ncol(paires_c_dep)'] },
          apres: '<p>4 paires indépendantes, 36 triplets significatifs. Il reste à garder les triplets qui passent les deux conditions.</p>',
          scene: (S, c) => S.dessine(graphe(M2, { noeuds: { D: 'halo' }, surligne: ['D-H', 'D-S'], fantomes: ['H-S'] })
            + (c.fait ? T(660, 160, 'paires_indep : 4 paires', att(17, TEAL)) + T(660, 200, `paires_c_dep : ${c.R['ncol(paires_c_dep)'] ?? 36} triplets`, att(17, TEAL)) : '')) }
      ],
      q: { p: 'Range les triplets significatifs, puis garde ceux qui sont des connexions convergentes.', r: {
        depart: 'paires_c_dep <- ___\nconv_vars <- paires_c_dep[,apply(paires_c_dep,\n                2,\n                function(x){\n                    x[3] %in% intersect(nbr(graphe, x[1]),\n                                nbr(graphe, x[2])) &&\n                    ___(apply(paires_indep, 2, identical, ___))\n                }\n               )]\nconv_vars',
        choix: [
          ['triplets[, p_valeurs_ci < alpha]', ['triplets[, p_valeurs_ci > alpha]', 'Ce sont les triplets où x ⫫ y | z. La connexion convergente demande x et y liées sachant z : R trouverait (H, I, D), qui n\'en est pas une.'],
            ['paires[, p_valeurs < alpha]', 'paires n\'a que 2 lignes : x[3] n\'existe pas, aucun triplet ne serait retenu.']],
          ['any', ['all', 'all demanderait que (x, y) soit égale à toutes les paires indépendantes à la fois : impossible, aucun triplet retenu.']],
          ['x[1:2]', ['x[2:3]', 'x[2:3] est (y, z) : on chercherait la variable du milieu parmi les paires indépendantes. Aucun triplet retenu.'], ['x', 'x a trois éléments, une paire en a deux : identical donne toujours FALSE.']]
        ],
        indices: ['Les triplets significatifs : p_valeurs_ci &lt; alpha.', '(x, y) doit être égale à au moins une paire indépendante : any, sur les deux premiers éléments de x.'],
        valeurs: ['length(conv_vars)'],
        ex: 'Un seul triplet : (H, S, D). La seule connexion convergente du graphe est H → D ← S.' } },
      scene: (S, r) => S.dessine(graphe(r.repondu ? M3 : M2, { noeuds: r.repondu ? { D: 'halo' } : {} }) + (r.R['length(conv_vars)'] === 3 ? T(660, 170, 'conv_vars : "H" "S" "D"', `${att(16, ORANGE)} ${D.MONO}`) + T(660, 215, 'H → D ← S', att(22, ORANGE)) : '')) },

    { titre: 'Écrire un arc : updateArc',
      cours: [
        { texte: '<p>Un arc U → V, c\'est (U, V) = 1 et (V, U) = 0 dans la matrice. <code>updateArc(U, V, adj_mat, update.with=0)</code> met update.with dans la case (U, V) et 1 − update.with dans la case (V, U). Exemple : U = D, V = H.</p>',
          faire: 'Compare update.with = 0 et 1.', action: { bascule: ['update.with=0', 'update.with=1'] },
          apres: ['<p>update.with = 0 (le défaut) : case (D, H) à 0, case (H, D) à 1 : l\'arc va de <b>H vers D</b>, de V vers U.</p>', '<p>update.with = 1 : case (D, H) à 1, case (H, D) à 0 : l\'arc va de D vers H, de U vers V.</p>'],
          scene: (S, c) => { const m = c.choix === 0 ? oriente(M2, [['H', 'D']]) : c.choix === 1 ? oriente(M2, [['D', 'H']]) : M2; S.dessine(plan(m, { surligne: ['D-H'], mat: { cellules: ['D-H', 'H-D'], flash: c.choix != null ? ['D-H', 'H-D'] : [] } })); } },
        { texte: '<p>La fonction : comme updateAretes, mais la case (V, U) reçoit <code>1-update.with</code>.</p>',
          faire: 'Exécute.', action: { r: UPDATEARC },
          apres: '<p>updateArc est prête. Avec des vecteurs U et V, elle écrit plusieurs arcs d\'un coup.</p>',
          scene: S => S.dessine(plan(M2, { mat: { cellules: ['D-H', 'H-D', 'D-S', 'S-D'] } })) }
      ],
      q: { p: 'Écris la connexion convergente H → D ← S dans la matrice, avec update.with par défaut, puis redessine le graphe.', r: {
        depart: 'aretes <- updateArc(___, ___, aretes)\namat(graphe) <- aretes\nplot(graphe)',
        choix: [
          ['c("D", "D")', ['c("H", "S")', 'U et V inversés : on écrirait D → H et D → S, une connexion divergente. Avec update.with = 0, l\'arc va de V vers U.']],
          ['c("H", "S")', ['c("D", "D")', 'U = V = D : on écrirait sur la diagonale (D, D). R refuse : la diagonale doit rester à 0.']]
        ],
        indices: ['Avec update.with = 0, updateArc(U, V, …) fait l\'arc V → U.', 'Les arcs arrivent sur D : U = D (deux fois), V = H puis S.'],
        valeurs: [M11('amat(graphe)')],
        ex: 'Cases (H, D) et (S, D) à 1, (D, H) et (D, S) à 0 : H → D ← S. Les trois autres arêtes restent sans direction.' } },
      scene: (S, r) => { const m = deR(r.R[M11('amat(graphe)')]) || (r.repondu ? M3 : M2); S.dessine(plan(m, { mat: { cellules: ['D-H', 'H-D', 'D-S', 'S-D'] } })); } },

    { titre: 'Les arcs restants',
      cours: [
        { texte: '<p>Il reste trois arêtes sans direction : C − S, D − I et Hy − I. On les oriente <b>sans créer de nouvelle connexion convergente</b> : les tests n\'en ont trouvé qu\'une, H → D ← S.</p><p>Pour D − I :</p>',
          faire: 'Essaie les deux sens.', action: { bascule: ['I → D', 'D → I'] },
          apres: ['<p>I → D ferait S → D ← I : une connexion convergente, qui demande S ⫫ I. Or S et I sont liées (p = 1,3·10⁻⁹⁴ après correction). Impossible.</p>',
            '<p>D → I donne S → D → I, en série : cohérent avec S ⫫ I | D. On garde <b>D → I</b>.</p>'],
          scene: (S, c) => S.dessine(graphe(c.choix === 0 ? oriente(M3, [['I', 'D']]) : c.choix === 1 ? M3I : M3, { surligne: ['D-I'], couleurs: c.choix === 0 ? { 'D-I': ROUGE, 'D-S': ROUGE } : {} })
            + (c.choix === 0 ? T(660, 160, 'S → D ← I ?', att(22, ROUGE)) + T(660, 200, 'il faudrait S ⫫ I : non', att(16, ROUGE)) : c.choix === 1 ? T(660, 160, 'S → D → I', att(22, VERT)) + T(660, 200, 'en série : S ⫫ I | D', att(16, VERT)) : '')) }
      ],
      q: { p: 'D → I est orienté. Pour l\'arête Hy − I, pourquoi pas Hy → I ?', colonne: true, o: [
        ['D → I ← Hy serait convergente : il faudrait D ⫫ Hy, or D et Hy sont liées (p = 1,7·10⁻¹¹)', true, 'Exact : on n\'a trouvé qu\'une connexion convergente. On oriente donc I → Hy : D → I → Hy, en série.'],
        ['Hy → I créerait un cycle', false, 'Avec D → I et Hy → I, aucun chemin orienté ne revient à son départ : pas de cycle. Le problème est la connexion convergente D → I ← Hy.'],
        ['Hy et I ne sont pas liées', false, 'Leur arête a résisté à tous les tests : Hy et I sont liées. La question est seulement le sens de l\'arc.']] },
      scene: (S, r) => S.dessine(graphe(r.repondu ? M4 : M3I, { surligne: ['Hy-I'], couleurs: r.repondu ? { 'Hy-I': VERT } : {} }) + (r.repondu ? T(660, 170, 'D → I → Hy', att(22, VERT)) : T(660, 170, 'Hy − I : quel sens ?', att(20, TEAL)))) },

    { titre: 'Écrire les arcs restants',
      cours: [
        { texte: '<p>Rappel : avec des vecteurs, updateArc écrit plusieurs arcs d\'un coup, comme pour H → D ← S.</p>',
          faire: 'Exécute.', action: { r: L_CONV + '\namat(graphe) <- aretes\nplot(graphe)', valeurs: [M11('amat(graphe)')] },
          scene: (S, c) => S.dessine(plan(deR(c.R[M11('amat(graphe)')]) || M2)) }
      ],
      q: { p: 'Écris D → I et I → Hy en une seule ligne.', r: {
        depart: L_CONV + '\naretes <- updateArc(___, ___, aretes)\namat(graphe) <- aretes\nplot(graphe)',
        choix: [
          ['c("I", "Hy")', ['c("D", "I")', 'U et V inversés : on écrirait I → D et Hy → I, les deux sens qu\'on vient d\'écarter.']],
          ['c("D", "I")', ['c("I", "Hy")', 'U = V : on écrirait sur la diagonale (I, I) et (Hy, Hy). R refuse : la diagonale doit rester à 0.'], ['c("Hy", "D")', 'On écrirait Hy → I et D → Hy : un arc D → Hy, alors que cette arête a été coupée au niveau 3.']]
        ],
        indices: ['updateArc(U, V, …) fait les arcs V → U : U reçoit, V part.'],
        valeurs: [M11('amat(graphe)')],
        ex: 'D → I et I → Hy sont écrits. Il ne reste qu\'une arête sans direction : C − S.' } },
      scene: (S, r) => { const m = deR(r.R[M11('amat(graphe)')]) || (r.repondu ? M4 : M3); S.dessine(plan(m, { surligne: r.repondu ? ['C-S'] : ['D-I', 'Hy-I'] })); } },

    { titre: 'Et C − S ?',
      cours: [
        { texte: '<p>C − S n\'est dans aucune connexion convergente. Essaie les deux sens.</p>',
          faire: 'Compare.', action: { bascule: ['C → S', 'S → C'] },
          apres: ['<p>C → S → D : en série. Indépendances : C et D liées, C ⫫ D | S.</p>',
            '<p>C ← S → D : divergente. <b>Les mêmes</b> indépendances : C et D liées, C ⫫ D | S. Les données ne peuvent pas choisir ; il faut un savoir extérieur (une expertise).</p>'],
          scene: (S, c) => S.dessine(graphe(c.choix === 0 ? M5b : c.choix === 1 ? M5 : M4, { surligne: ['C-S'] })
            + (c.choix === 0 ? T(660, 160, 'C → S → D', att(22, TEAL)) + T(660, 200, 'série', att(16)) : c.choix === 1 ? T(660, 160, 'C ← S → D', att(22, TEAL)) + T(660, 200, 'divergente', att(16)) : '')
            + (c.choix != null ? T(660, 250, 'C ⫫ D | S dans les deux cas', att(15, ORANGE)) : '')) },
        { texte: '<p>R le confirme : le graphe a 5 arcs, dont un sans direction.</p>',
          faire: 'Exécute.', action: { r: L_CONV + '\naretes <- updateArc(c("I", "Hy"), c("D", "I"), aretes)\namat(graphe) <- aretes\ngraphe' },
          apres: '<p><i>partially directed graph</i> : un graphe partiellement orienté. undirected arcs: 1, c\'est C − S.</p>',
          scene: S => S.dessine(plan(M4, { surligne: ['C-S'] })) }
      ],
      q: { p: 'Trois variables X − Y − Z, X et Z non reliées. X et Z sont liées, et X ⫫ Z | Y. Que peut-on dire du sens des arcs ?', colonne: true, o: [
        ['Série ou divergente : les données ne peuvent pas choisir entre les deux', true, 'X et Z liées, X ⫫ Z | Y : c\'est la signature commune des connexions en série et divergente. Seule la convergente est exclue.'],
        ['Convergente X → Y ← Z', false, 'Une connexion convergente demanderait X ⫫ Z sans condition. Ici, X et Z sont liées.'],
        ['En série X → Y → Z, et seulement elle', false, 'X ← Y → Z (divergente) donne exactement les mêmes indépendances : rien dans les données ne permet de choisir la série.']] },
      scene: (S, r) => connexion(S, r.repondu ? 'serie' : '') },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Le graphe est orienté, sauf C − S : H → D ← S, D → I → Hy.'
        + H.cle('trois connexions : en série X → Y → Z et divergente X ← Y → Z (X et Z liées, X ⫫ Z | Y), convergente X → Y ← Z (X ⫫ Z, liées sachant Y). '
          + 'Seule la convergente se reconnaît dans les données. En R : <code>paires_c_dep &lt;- triplets[, p_valeurs_ci &lt; alpha]</code> ; <code>conv_vars</code> garde les triplets où '
          + '<code>x[3] %in% intersect(nbr(graphe, x[1]), nbr(graphe, x[2]))</code> et <code>any(apply(paires_indep, 2, identical, x[1:2]))</code> ; '
          + '<code>updateArc(U, V, aretes)</code> écrit les arcs V → U. On oriente le reste sans créer de nouvelle connexion convergente ; ce que les données ne tranchent pas (C − S) demande une expertise.'),
      scene: S => S.dessine(plan(M4, { surligne: ['C-S'] })) }
  ]
});


/* =====================================================================
   Niveau 5 · Les algorithmes de bnlearn — gs (Grow-Shrink, basé sur la contrainte), hc (Hill-Climbing, basé sur le score),
   a priori : blacklist, whitelist (data.frame(from, to)), tiers2blacklist, puis le DAG final. Nouveaux : algorithmes.
   Source : chapitre 3, « Découverte de la librairie bnlearn », cellules 52 à 60. Ajouts du jeu (vérifiés avec R et
   bnlearn-leger) : gs sur H, D, S seuls (H → D ← S) ; sum(amat(dag) != aretes) = 0 (gs redonne le graphe des niveaux 2 à 4) ;
   blacklist S → C et whitelist C → S (C → S) ; whitelist S → D (C − S reste sans direction) ; tiers2blacklist(list("S", "C"))
   (1 arc interdit, C → S) et list("C", "S") ; gs avec la liste noire, la liste blanche ou l'ordre : S → C, H → D ← S, D → I → Hy.
   ===================================================================== */
const PRELUDE5 = PRELUDE4 + '\n' + L_CONV + '\naretes <- updateArc(c("I", "Hy"), c("D", "I"), aretes)\namat(graphe) <- aretes';
const L_TIER = 'tierlist = tiers2blacklist(list(c("H", "S"), c("D", "I"), c("Hy", "C")))';
/* le graphe appris, avec ses différences avec ton graphe (M4) en orange */
const diff4 = m => Object.fromEntries(PAIRES.filter(([u, v]) => (m[`${u}-${v}`] !== M4[`${u}-${v}`] || m[`${v}-${u}`] !== M4[`${v}-${u}`]) && (m[`${u}-${v}`] || m[`${v}-${u}`])).map(([u, v]) => [`${u}-${v}`, ORANGE]));
function appris(m, titre, o = {}) {
  return graphe(m, { couleurs: o.diff ? diff4(m) : {}, surligne: o.surligne || [], ...o }) + T(215, 392, titre, `${att(15, TEAL)} ${D.MONO}`);
}
const SCRIPT5 = [
  [-1, '# Niveaux 1 à 4 : ton graphe, construit à la main'], [-1, 'amat(graphe) <- aretes   # H → D ← S, D → I → Hy, C − S'],
  [1, '# 1. Grow-Shrink : basé sur la contrainte'], [1, 'dag <- gs(diabete)'], [1, 'plot(dag)'],
  [2, '# 2. Hill-Climbing : basé sur le score'], [2, 'dag_hc <- hc(diabete)'], [2, 'plot(dag_hc)'],
  [3, '# 3. Arcs interdits, arcs imposés'], [3, 'blacklist = data.frame("from"="C", "to"="S")'], [3, 'plot(gs(diabete, blacklist=blacklist))'],
  [3, 'whitelist = data.frame("from"="S", "to"="C")'], [3, 'plot(gs(diabete, whitelist=whitelist))'],
  [4, '# 4. Un ordre des variables'], [4, L_TIER], [4, 'plot(gs(diabete, blacklist=tierlist))'],
  [5, '# 5. Le DAG final'], [5, 'dag <- gs(diabete, whitelist = data.frame(from = "S", to = "C"))'], [5, 'plot(dag)']
];
function panneau5(r) {
  const nb = [];
  if (fait(r, 1)) nb.push(H.champ('gs', 'ton graphe : C − S sans direction', neuf(r, 1)));
  if (fait(r, 2)) nb.push(H.champ('hc', 'un autre graphe : 6 arcs, dont H → S', neuf(r, 2)));
  if (fait(r, 4)) nb.push(H.champ('A priori', 'liste noire, liste blanche, ordre', neuf(r, 3) || neuf(r, 4)));
  if (fait(r, 5)) nb.push(H.champ('DAG final', 'S → C, H → D ← S, D → I → Hy', neuf(r, 5)));
  return script(SCRIPT5, r) + H.env('data', 'Les graphes', 'appris par bnlearn', nb.join('') || H.champ('À faire', 'apprendre le graphe en une ligne'));
}

JEU.niveau('m11-n5', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE5 },
  description: 'Tout le travail des niveaux 2 à 4 tient en une ligne : gs. Puis hc, et ce qu\'un expert peut imposer',
  astuce: 'gs fait des tests, hc compare des scores. Une liste noire interdit des arcs, une liste blanche en impose.',
  panneau: panneau5,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Aux niveaux 2 à 4, tu as construit le graphe à la main : tests, tests sachant une variable, orientation.
        <p>Ta mission : <b>refaire ce travail avec les algorithmes de bnlearn</b>, en comparer deux, puis leur donner un savoir d'expert pour obtenir un DAG complet.</p>
        <p>Ta matrice <code>aretes</code> (H → D ← S, D → I → Hy, C − S) est déjà dans R.</p>`,
      async scene(S, r) { await film(S, filmAretes(M4, { extra: T(215, 392, 'ton graphe', att(15, TEAL)) }).concat([fr(appris(M4, 'ton graphe') + T(660, 190, 'et bnlearn ?', att(24, ORANGE)), 0)]), r.anim); } },

    { titre: 'Grow-Shrink : gs',
      cours: [
        { texte: '<p>L\'algorithme que tu as refait à la main s\'appelle <b>Grow-Shrink</b> : <code>gs(données)</code>. Il fait les tests d\'indépendance, puis les tests sachant d\'autres variables, puis oriente. C\'est un algorithme <b>basé sur la contrainte</b> : les tests contraignent le graphe.</p>',
          faire: 'Exécute.', action: { r: 'dag <- gs(diabete)\nplot(dag)', valeurs: [M11('amat(dag)'), 'sum(amat(dag) != aretes)'] },
          apres: '<p>À droite, le graphe de gs ; à gauche, le tien. Aucune différence : gs retrouve <b>ton graphe</b>, avec C − S sans direction.</p>',
          scene: (S, c) => { const m = deR(c.R[M11('amat(dag)')]); S.dessine(appris(M4, 'ton graphe') + (m ? graphe(m, { dx: 450, couleurs: diff4(m) }) + T(665, 392, 'gs(diabete)', `${att(15, TEAL)} ${D.MONO}`) + (c.R['sum(amat(dag) != aretes)'] === 0 ? T(450, 30, 'identiques', att(18, VERT)) : '') : '')); } }
      ],
      q: { p: 'Pourquoi gs laisse-t-il, comme toi, l\'arête C − S sans direction ?', colonne: true, o: [
        ['Les deux sens donnent les mêmes indépendances : les tests ne peuvent pas choisir', true, 'C → S → D (série) et C ← S → D (divergente) donnent C et D liées, C ⫫ D | S. gs suit les tests : il ne tranche pas.'],
        ['C et S sont indépendantes', false, 'Non : l\'arête C − S a résisté à tous les tests, C et S sont liées. Seul le sens reste inconnu.'],
        ['gs ne sait orienter que les connexions convergentes, et il s\'est arrêté trop tôt', false, 'gs a orienté D → I → Hy, hors de toute connexion convergente. Pour C − S, aucun sens n\'est imposé par les tests.']] },
      scene: (S, r) => S.dessine(appris(M4, 'gs(diabete)', { surligne: ['C-S'] }) + (r.repondu ? T(660, 160, 'C → S → D', att(20, TEAL)) + T(660, 200, 'C ← S → D', att(20, TEAL)) + T(660, 245, 'mêmes indépendances', att(16, ORANGE)) : T(660, 190, 'C − S ?', att(24, ORANGE)))) },

    { titre: 'Hill-Climbing : hc',
      cours: [
        { texte: '<p>Une autre famille : les algorithmes <b>basés sur le score</b>. Le plus connu est <b>Hill-Climbing</b> : <code>hc(données)</code>. Il ne fait pas de tests d\'indépendance : il donne une note (un score) aux graphes et garde le meilleur qu\'il trouve.</p>',
          faire: 'Exécute.', action: { r: 'dag_hc <- hc(diabete)\nplot(dag_hc)', valeurs: [M11('amat(dag_hc)')] },
          apres: '<p>hc donne un autre graphe : tout est orienté, et il y a 6 arcs. En orange, ce qui diffère de ton graphe : D → H et D → S (sens inversés), S → C, et un arc <b>H → S</b>.</p>',
          scene: (S, c) => { const m = deR(c.R[M11('amat(dag_hc)')]); S.dessine(appris(M4, 'ton graphe') + (m ? graphe(m, { dx: 450, couleurs: diff4(m) }) + T(665, 392, 'hc(diabete)', `${att(15, TEAL)} ${D.MONO}`) : '')); } }
      ],
      q: { p: 'hc relie H et S (H → S), alors que gs ne les relie pas. Comment est-ce possible ?', colonne: true, o: [
        ['Les deux familles d\'algorithmes ne cherchent pas de la même façon : elles peuvent donner deux graphes différents', true, 'gs suit les tests (H ⫫ S : pas d\'arête), hc suit un score. Sur les mêmes données, deux méthodes, deux graphes. D\'où l\'intérêt de comparer.'],
        ['gs s\'est trompé : le test entre H et S était significatif', false, 'Non : p = 0,742 &gt; 0,05, H et S sont indépendantes. gs a suivi ce test et n\'a pas mis d\'arête.'],
        ['hc a utilisé d\'autres données', false, 'Les deux ont reçu le même tableau, diabete. La différence vient de la méthode : tests pour gs, score pour hc.']] },
      scene: (S, r) => S.dessine(appris(M4, 'gs(diabete)') + graphe(MHC, { dx: 450, couleurs: diff4(MHC), surligne: ['H-S'] }) + T(665, 392, 'hc(diabete)', `${att(15, TEAL)} ${D.MONO}`)) },

    { titre: 'Interdire, imposer : blacklist, whitelist',
      cours: [
        { texte: '<p>Un expert sait parfois ce que les données ne disent pas. On le donne à l\'algorithme. <b>Liste noire</b> (<i>blacklist</i>) : les arcs <b>interdits</b>, un par ligne d\'un <code>data.frame("from"=…, "to"=…)</code> (de, vers).</p>',
          faire: 'Interdis C → S, puis S → C.', action: { r: 'blacklist = data.frame(___)\nplot(gs(diabete, blacklist=blacklist))', choix: [['"from"="C", "to"="S"', '"from"="S", "to"="C"']], valeurs: [M11('amat(gs(diabete, blacklist=blacklist))')] },
          apres: c => { const m = deR(c.R[M11('amat(gs(diabete, blacklist=blacklist))')]); return m && m['C-S'] && !m['S-C']
            ? '<p>S → C interdit : il ne reste que C → S.</p>' : '<p>C → S interdit : gs oriente S → C. Le reste ne bouge pas. Essaie l\'autre.</p>'; },
          scene: (S, c) => { const m = deR(c.R[M11('amat(gs(diabete, blacklist=blacklist))')]); S.dessine(appris(m || M4, 'gs(diabete, blacklist=…)', { surligne: ['C-S'] }) + (m ? T(660, 180, m['C-S'] && !m['S-C'] ? 'interdit : S → C' : 'interdit : C → S', att(18, ROUGE)) + T(660, 220, m['C-S'] && !m['S-C'] ? 'reste : C → S' : 'reste : S → C', att(18, VERT)) : '')); } },
        { texte: '<p><b>Liste blanche</b> (<i>whitelist</i>) : les arcs <b>imposés</b>, avec le même data.frame, donné à <code>gs(diabete, whitelist=…)</code>. Imposer un arc C − S oriente tout le graphe.</p>',
          faire: 'Compare : C → S imposé, puis S → C imposé.', action: { bascule: ['imposé : C → S', 'imposé : S → C'] },
          apres: ['<p>C → S imposé : le graphe est entièrement orienté.</p>', '<p>S → C imposé : entièrement orienté aussi, dans l\'autre sens.</p>'],
          scene: (S, c) => S.dessine(appris(c.choix === 0 ? M5b : c.choix === 1 ? M5 : M4, 'gs(diabete, whitelist=…)', { surligne: ['C-S'] }) + (c.choix != null ? T(660, 190, c.choix === 0 ? 'imposé : C → S' : 'imposé : S → C', att(18, VERT)) : '')) }
      ],
      q: { p: 'Un expert affirme que S agit sur C. Impose l\'arc S → C.', r: {
        depart: 'whitelist = data.frame(___)\nplot(gs(diabete, ___=whitelist))',
        choix: [
          ['"from"="S", "to"="C"', ['"from"="C", "to"="S"', 'from est le départ, to l\'arrivée : on imposerait C → S, l\'inverse de l\'expert.'], ['"from"="S", "to"="D"', 'S → D est déjà trouvé par les données : l\'imposer ne change rien, C − S reste sans direction.']],
          ['whitelist', ['blacklist', 'blacklist interdirait S → C : gs orienterait C → S, l\'inverse de l\'expert.']]
        ],
        indices: ['Un arc par ligne : from (de) puis to (vers).', 'Un arc imposé va dans la liste blanche.'],
        ex: 'S → C, H → D ← S, D → I → Hy : le graphe est entièrement orienté. C\'est un DAG.' } },
      scene: (S, r) => S.dessine(appris(r.repondu ? M5 : M4, 'gs(diabete, whitelist=whitelist)', { surligne: ['C-S'] })) },

    { titre: 'Un ordre des variables : tiers2blacklist',
      cours: [
        { texte: '<p>Plutôt que d\'interdire les arcs un par un, on peut donner un <b>ordre d\'apparition</b> des variables : <code>tiers2blacklist(list(niveau 1, niveau 2, …))</code> interdit tout arc qui va d\'un niveau vers un niveau <b>précédent</b>. Le résultat est une liste noire.</p><p>L\'ordre d\'un expert, en trois niveaux : H et S, puis D et I, puis Hy et C.</p>',
          faire: 'Exécute.', action: { r: L_TIER + '\ntierlist\nplot(gs(diabete, blacklist=tierlist))', valeurs: ['nrow(tierlist)', M11('amat(gs(diabete, blacklist=tierlist))')] },
          apres: '<p>12 arcs interdits (2 × 2 + 2 × 2 + 2 × 2) : D et I ne peuvent pas agir sur H ni S, Hy et C sur aucune des quatre autres. gs donne le DAG avec S → C.</p>',
          scene: (S, c) => { const m = deR(c.R[M11('amat(gs(diabete, blacklist=tierlist))')]); S.dessine(appris(m || M4, 'gs(diabete, blacklist=tierlist)', { surligne: ['C-S'] })
            + T(660, 120, 'H, S', att(18, TEAL)) + D.fleche(660, 132, 660, 168) + T(660, 190, 'D, I', att(18, TEAL)) + D.fleche(660, 202, 660, 238) + T(660, 260, 'Hy, C', att(18, TEAL))
            + (c.R['nrow(tierlist)'] != null ? T(660, 310, `${c.R['nrow(tierlist)']} arcs interdits`, att(16, ROUGE)) : '')); } }
      ],
      q: { p: 'Quels arcs interdit tiers2blacklist(list("D", c("H", "I"))) ?', colonne: true, o: [
        ['H → D et I → D', true, 'D est au niveau 1, H et I au niveau 2 : sont interdits les arcs du niveau 2 vers le niveau 1, donc H → D et I → D.'],
        ['D → H et D → I', false, 'C\'est l\'inverse : D vient en premier, il peut agir sur H et I. Ce sont les arcs qui reviennent vers D qui sont interdits.'],
        ['H → I et I → H', false, 'H et I sont dans le même niveau : l\'ordre ne dit rien entre elles.']] },
      scene: (S, r) => S.dessine(graphe(r.repondu ? oriente(VIDE, [['H', 'D'], ['I', 'D']]) : VIDE, { seuls: ['D', 'H', 'I'], couleurs: { 'D-H': ROUGE, 'D-I': ROUGE } })
        + T(660, 150, 'niveau 1 : D', att(18, TEAL)) + T(660, 190, 'niveau 2 : H, I', att(18, TEAL)) + (r.repondu ? T(660, 240, 'interdits : H → D, I → D', att(17, ROUGE)) : '')) },

    { titre: 'Le DAG final',
      cours: [
        { texte: '<p>Rappel : trois façons de donner l\'avis de l\'expert (« S agit sur C ») : interdire C → S, imposer S → C, ou donner l\'ordre des variables. Par exemple l\'ordre :</p>',
          faire: 'Exécute.', action: { r: L_TIER + '\nplot(gs(diabete, blacklist=tierlist))' },
          scene: (S, c) => S.dessine(appris(c.fait ? M5 : M4, 'gs(diabete, blacklist=tierlist)', { surligne: ['C-S'] }) + T(660, 190, c.fait ? 'S → C' : 'S → C ?', att(24, ORANGE))) }
      ],
      q: { p: 'Apprends le DAG final avec gs, en imposant directement l\'arc de l\'expert (S agit sur C) dans l\'appel.', r: {
        depart: 'dag <- gs(diabete, ___ = data.frame(from = ___, to = ___))\nplot(dag)',
        choix: [
          ['whitelist', ['blacklist', 'On interdirait S → C : gs orienterait C → S, l\'inverse de l\'expert.']],
          ['"S"', ['"C"', 'from est le départ de l\'arc : "C" ferait partir l\'arc de C.']],
          ['"C"', ['"D"', 'S → D est déjà trouvé par les données : C − S resterait sans direction.'], ['"S"', 'Un arc de S vers S n\'a pas de sens : R s\'arrête.']]
        ],
        indices: ['Un arc imposé : liste blanche.', 'from : le départ (S), to : l\'arrivée (C).'],
        valeurs: [M11('amat(dag)')],
        ex: 'Le DAG final : S → C, H → D ← S, D → I → Hy. Liste noire, liste blanche ou ordre : les trois donnent le même graphe.' } },
      scene: (S, r) => { const m = deR(r.R[M11('amat(dag)')]) || (r.repondu ? M5 : M4); S.dessine(plan(m, { surligne: ['C-S'], mat: { titre: 'amat(dag)' } })); } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Le graphe de connaissance est complet : un DAG sur les six variables, prêt à devenir un réseau bayésien.'
        + H.cle('<code>gs(diabete)</code> (Grow-Shrink) est basé sur la <b>contrainte</b> : les tests d\'indépendance des niveaux 2 à 4, en une ligne. <code>hc(diabete)</code> (Hill-Climbing) est basé sur le <b>score</b> : il peut donner un autre graphe. '
          + 'Avis d\'expert : <code>blacklist = data.frame("from"="C", "to"="S")</code> puis <code>gs(diabete, blacklist=blacklist)</code> interdit un arc, <code>gs(diabete, whitelist = data.frame(from = "S", to = "C"))</code> l\'impose, '
          + '<code>tierlist = tiers2blacklist(list(c("H", "S"), c("D", "I"), c("Hy", "C")))</code> interdit tout arc vers un niveau précédent.'),
      scene: S => S.dessine(plan(M5)) }
  ]
});

})();
