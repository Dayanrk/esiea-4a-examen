/* Monde 10 · Tests multiples — niveaux m10-n1 à m10-n3 (version 3 : uniquement le code du notebook S8).
   Source (non affichée) : APD_S8_Tests_multiples_Bonferroni_Dunn_Sidak (1).ipynb : 1. les capteurs (Zj ∼ 𝒩(δj, 1),
   pj = 2{1 − Φ(|Zj|)}, 1 - (1 - alpha)^m), 2. le FWER (V, P(V ≥ 1), contrôle fort), 3. Bonferroni (inégalité, alpha/m,
   data.frame des seuils), 4. Dunn–Šidák (1-(1-alpha)^(1/m), sous indépendance), 5. simulate_global_null, 6-8. Holm
   (holm_decision : order, threshold, logical, boucle avec break, reject[ord] <- reject_sorted), Holm–Šidák, 9. famille de
   10 tests (comparison, rangs et seuils), 10. p.adjust, 11. puissance, 12. dépendance, 13. lignes de production
   (binom.test, p_binom, p.adjust(p_binom, method = "holm")), 14. résumé, exercices 1 et 2.
   Tout le code juste du jeu est une ligne du notebook (contrôle : _r-verif.js --source). Données : les 20 capteurs du
   niveau 1 sont la 1re série de simulate_global_null (set.seed(123), z <- rnorm(m)) ; la famille de 10 tests ; les 8
   p-valeurs de l'exercice 2 ; les 12 lignes (set.seed(321)).
   Nombres (Rscript, identiques à la source) : 1 - 0.95^20 = 0.6415141 ; seul p[18] = 0.04922736 ≤ 0.05 ; 1 - 0.95^m pour
   m = 2…100 : 0.0975 0.226 0.401 0.642 0.923 0.994 ; simulate_global_null() : 0.64440 0.05205 0.05320 ; famille de 10
   tests : 7 rejets sans correction, 2 avec Bonferroni, Dunn–Šidák, Holm ; exercice 1 : 0.001666667, 0.001708316 ;
   exercice 2 : 3 rejets, p.adjust holm 0.008 0.028 0.036 0.055 … ; lignes : Holm 1.358542e-03 4.075948e-04 6.015227e-06
   pour les lignes 10 à 12. Cités sans code : 1 - 0.95^30 = 0.7853612, les 12 premières séries de la simulation (V),
   puissance (set.seed(456)) et dépendance ρ = 0.6 (set.seed(789)).
   La fonction binom.test des lignes de production n'est pas enseignée : les 12 p-valeurs sont calculées dans le prélude
   (code de la source) et données dans p_binom. */
(() => {
const { D, H } = JEU;
const ORANGE = '#c2410c', ABRICOT = '#fdba74', CREME = '#fff7ed', ROUGE = '#b42318', VERT = '#157347', BLEU = '#2554c7', GRIS = '#55607a', ENCRE = '#1b2440', GRISC = '#cbd5e1', VIOLET = '#6d28d9';
const T = D.txt;
const att = (taille, coul = ENCRE, gras = 700) => `font-size="${taille}" font-weight="${gras}" fill="${coul}"`;
const G = ' text-anchor="start"', DR = ' text-anchor="end"';
const sup = s => `<tspan baseline-shift="super" font-size="70%">${s}</tspan>`;
const sub = s => `<tspan baseline-shift="sub" font-size="70%">${s}</tspan>`;
const HALO = 'paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round"';
const MONO = c => `font-size="14" font-weight="800" fill="${c}" ${D.MONO}`;
const virg = (v, d = 3) => String(Math.round(v * 10 ** d) / 10 ** d).replace('.', ',');
const fait = (r, k) => r.i > k || (r.i === k && r.repondu);
const neuf = (r, k) => (r.i === k && r.repondu ? 'new' : '');
const encadre = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 14}" fill="${o.fond || '#fff'}" stroke="${o.trait || '#d6deee'}" stroke-width="${o.ep || 2}"/>`;
/* panneau « Ton script » : SCRIPT = [[étape, ligne], …] (étape −1 : déjà connu) */
function script(SCRIPT, r) {
  const lignes = SCRIPT.filter(([k]) => fait(r, k)).map(([, l]) => l);
  const neuves = SCRIPT.filter(([k]) => r.i === k && r.repondu).length;
  return H.code(lignes, neuves ? lignes.length - 1 : -1);
}

/* --- p-valeurs sur une échelle logarithmique (chaque graduation divise par 10) --- */
const ETQ = ['1', '0,1', '0,01', '0,001', '0,0001', '10⁻⁵', '10⁻⁶', '10⁻⁷'];
const ST = { rejet: [ABRICOT, ORANGE], neutre: [GRISC, GRIS], garde: ['#f1f5f9', '#94a3b8'], stop: ['#fee2e2', ROUGE] };
function axeP(o) {
  const { x, y, w, h, pmin = 3e-4 } = o, bas = y + h, L = -Math.log10(pmin);
  const LY = p => bas - (Math.log10(Math.max(p, pmin)) + L) / L * h;
  let s = '';
  for (let k = 0; 10 ** -k >= pmin * 0.999; k++) { const yy = LY(10 ** -k).toFixed(1);
    s += `<path d="M${x} ${yy}H${x + w}" stroke="#e2e8f0" stroke-width="1.5"/><path d="M${x - 6} ${yy}H${x}" stroke="${GRIS}" stroke-width="2"/>` + T(x - 10, +yy + 5, ETQ[k], `font-size="13" fill="${GRIS}"` + DR); }
  s += `<path d="M${x} ${bas}H${x + w}" stroke="${GRIS}" stroke-width="2"/><path d="M${x} ${bas}V${y - 8}" stroke="${GRIS}" stroke-width="2"/>`;
  if (o.titre !== false) s += T(x - 52, y - 26, o.titre || 'p-valeur (une graduation = ÷ 10)', `font-size="13" font-weight="700" fill="${GRIS}"` + G);
  return { LY, bas, svg: s };
}
/* rangée de barres : o = { x, y, w, h, pmin, vals, noms, sous, etat(i), hl(i), larg } → { s, A, cx, pas } */
function barresP(o) {
  const A = axeP(o), n = o.vals.length, pas = o.w / n, bw = Math.min(o.larg || 40, pas * 0.62);
  const cx = i => o.x + pas * (i + 0.5);
  let s = A.svg;
  o.vals.forEach((p, i) => {
    const [f, c] = ST[o.etat ? o.etat(i) : 'neutre'], yy = A.LY(p);
    s += (o.hl && o.hl(i) ? `<rect x="${(cx(i) - pas / 2 + 3).toFixed(1)}" y="${o.y - 4}" width="${(pas - 6).toFixed(1)}" height="${A.bas - o.y + 48}" rx="10" fill="#ffd84d" opacity=".55"/>` : '')
      + `<rect x="${(cx(i) - bw / 2).toFixed(1)}" y="${yy.toFixed(1)}" width="${bw.toFixed(1)}" height="${(A.bas - yy).toFixed(1)}" rx="3" fill="${f}" stroke="${c}" stroke-width="2"/>`
      + (o.noms ? T(cx(i), A.bas + 20, o.noms[i], att(o.tn || 13, ENCRE, 700)) : '')
      + (o.sous ? T(cx(i), A.bas + 38, o.sous[i], `font-size="12" font-weight="600" fill="${GRIS}"`) : '');
  });
  return { s, A, cx, pas };
}
/* ligne de seuil horizontale, étiquetée à droite */
const ligneP = (A, x1, x2, p, label, c = ROUGE, o = {}) => { const yy = A.LY(p).toFixed(1);
  return `<g ${o.pale ? 'opacity=".45"' : ''}><path d="M${x1} ${yy}H${x2}" stroke="${c}" stroke-width="${o.ep || 3}" ${o.plein ? '' : 'stroke-dasharray="9 6"'}/>`
    + (label ? T(x2 + 6, +yy + (o.dy || 5), label, att(14, c, 800) + G) : '') + '</g>'; };
/* escalier de seuils, un palier au-dessus de chaque barre */
function escalier(R, seuils, o = {}) {
  if (!seuils.length) return '';
  let d = '';
  seuils.forEach((s, i) => { const yy = R.A.LY(s).toFixed(1), x1 = (R.cx(i) - R.pas / 2).toFixed(1), x2 = (R.cx(i) + R.pas / 2).toFixed(1); d += (i ? `L${x1} ${yy}` : `M${x1} ${yy}`) + `L${x2} ${yy}`; });
  return `<path d="${d}" fill="none" stroke="${o.c || BLEU}" stroke-width="3" ${o.pale ? 'stroke-opacity=".35" stroke-dasharray="6 5"' : ''} stroke-linejoin="round"/>`;
}

/* --- un capteur centré en (x, y) --- */
function capteur(x, y, num, alerte, o = {}) {
  return `<g transform="translate(${x} ${y}) scale(${o.e || 1})">`
    + (alerte ? `<circle cy="-30" r="17" fill="${ROUGE}" opacity=".22"/>` : '')
    + `<rect x="-27" y="-20" width="54" height="42" rx="8" fill="#fff" stroke="${ENCRE}" stroke-width="2.5"/>`
    + `<path d="M-20 2q5 -12 10 0t10 0t10 0t10 0" fill="none" stroke="${alerte ? ROUGE : BLEU}" stroke-width="2.5"/>`
    + `<circle cy="-30" r="7" fill="${alerte ? ROUGE : '#22c55e'}" stroke="${ENCRE}" stroke-width="1.5"/>`
    + (num ? T(0, 40, String(num), att(14, ENCRE, 800)) : '')
    + (o.p ? T(0, 60, o.p, att(13, alerte ? ROUGE : GRIS, 700)) : '') + '</g>';
}

/* =====================================================================
   Niveau 1 · Trop de tests — 20 capteurs conformes, un test chacun ; faux positif (any) ; P(aucune fausse alerte) =
   (1 − α)^m, P(au moins une) = 1 − (1 − α)^m ; inflation avec m ; V, FWER = P(V ≥ 1), contrôle (fort).
   Source : S8 tests multiples, parties 1, 2 et 5.
   ===================================================================== */
const PRELUDE1 = 'alpha <- 0.05\nm <- 20\nset.seed(123)\nz <- rnorm(m)\np <- 2*(1-pnorm(abs(z)))';
const P20 = ['0,575', '0,818', '0,119', '0,944', '0,897', '0,086', '0,645', '0,206', '0,492', '0,656', '0,221', '0,719', '0,689', '0,912', '0,578', '0,074', '0,619', '0,049', '0,483', '0,636']; // R : round(p, 3)
const TOURS = [[18], [], [4], [10, 12], [17], [], [15], [9], [4, 14], [16], [1], []];   // R : which(p <= 0.05), séries 1 à 12 de simulate_global_null (set.seed(123))
const CAP = j => [75 + (j % 10) * 83, j < 10 ? 100 : 250];
function sceneCapteurs(S, o = {}) {
  let h = T(450, 30, o.titre || '20 capteurs conformes : toutes les H₀ sont vraies', att(15, GRIS, 800));
  for (let j = 0; j < 20; j++) { const [x, y] = CAP(j); h += capteur(x, y, j + 1, (o.alerte || []).includes(j + 1), { p: o.pv ? P20[j] : '' }); }
  if (o.bas) h += T(450, 384, o.bas, att(16, o.cbas || ROUGE, 800));
  S.dessine(`<g>${h}</g>`);
}
/* la barre de longueur 1 : « aucune fausse alerte » (0,95^m, vert) et « au moins une » (orange) */
const BX = 100, BW = 700;
function barreRisque(S, m, o = {}) {
  const a = 0.95 ** m, w = BW * a;
  let h = T(BX, 50, `${m} test${m > 1 ? 's' : ''} indépendants, toutes les H₀ vraies`, att(16, ENCRE, 800) + G);
  for (let j = 0; j < Math.min(m, 20); j++) h += capteur(BX + 22 + j * 34, 100, '', false, { e: 0.5 });
  if (m > 20) h += T(BX + 22 + 20 * 34 - 10, 106, '…', att(18, GRIS, 800));
  h += `<rect x="${BX}" y="170" width="${w.toFixed(1)}" height="60" rx="6" fill="#bbf7d0" stroke="${VERT}" stroke-width="2.5"/>`
    + `<rect x="${(BX + w).toFixed(1)}" y="170" width="${(BW - w).toFixed(1)}" height="60" rx="6" fill="${o.fwer != null ? ABRICOT : '#f8fafc'}" stroke="${o.fwer != null ? ORANGE : GRIS}" stroke-width="2.5"/>`
    + [0, 0.25, 0.5, 0.75, 1].map(v => `<path d="M${BX + BW * v} 230v8" stroke="${GRIS}" stroke-width="2"/>` + T(BX + BW * v, 256, String(v).replace('.', ','), `font-size="13" fill="${GRIS}"`)).join('');
  const xa = Math.max(BX + 70, BX + w / 2), xb = Math.min(BX + BW - 60, BX + w + (BW - w) / 2);
  h += T(xa, 206, o.aucune != null ? virg(o.aucune, 3) : '?', att(17, VERT, 800)) + T(xa, 290, 'aucune fausse alerte', att(14, VERT, 800))
    + T(xb, 206, o.fwer != null ? virg(o.fwer, 3) : '?', att(17, o.fwer != null ? ORANGE : GRIS, 800)) + T(xb, 312, 'au moins une', att(14, o.fwer != null ? ORANGE : GRIS, 800))
    + T(450, 360, o.bas || 'les deux événements sont contraires : ils se partagent la barre (total 1)', att(14, GRIS, 600));
  S.dessine(`<g>${h}</g>`);
}
/* le risque global sans correction en fonction de m */
const RF = APD.repere({ x: 110, y: 50, w: 620, h: 262, de: 0, a: 100, ymax: 1, grad: [0, 20, 40, 60, 80, 100], titre: 'nombre de tests m' });
const PTS = [[5, 0.2262191, '0,226'], [10, 0.4012631, '0,401'], [20, 0.6415141, '0,642'], [50, 0.9230550, '0,923'], [100, 0.9940795, '0,994']];
function courbe(S, o = {}) {
  let h = [[0, '0'], [0.25, '0,25'], [0.5, '0,5'], [0.75, '0,75'], [1, '1']].map(([v, l]) => `<path d="M110 ${RF.Y(v).toFixed(1)}H730" stroke="#e2e8f0" stroke-width="1.5"/>` + T(102, RF.Y(v) + 5, l, `font-size="13" fill="${GRIS}"` + DR)).join('')
    + RF.svg + `<path d="M110 ${RF.Y(0.05).toFixed(1)}H730" stroke="${ROUGE}" stroke-width="2.5" stroke-dasharray="8 6"/>` + T(736, RF.Y(0.05) + 5, 'α = 0,05', att(13, ROUGE, 800) + G)
    + T(60, 30, `risque d'au moins une fausse alerte : 1 − 0,95${sup('m')}`, att(15, ORANGE, 800) + G);
  if (o.trace) h += RF.courbe(m => 1 - 0.95 ** m, { couleur: ORANGE, ep: 3, de: 1 })
    + PTS.map(([m, v, s], j) => `<circle cx="${RF.X(m)}" cy="${RF.Y(v).toFixed(1)}" r="7" fill="#fff" stroke="${ORANGE}" stroke-width="3"/>`
      + T(RF.X(m) + (j === 4 ? -10 : 10), RF.Y(v) + (j > 2 ? 22 : 14), `m = ${m} : ${s}`, att(13, ENCRE, 800) + (j === 4 ? DR : G))).join('');
  if (o.m30 != null) h += `<circle cx="${RF.X(30)}" cy="${RF.Y(o.m30).toFixed(1)}" r="9" fill="${VIOLET}"/>` + T(RF.X(30) + 12, RF.Y(o.m30) - 10, `m = 30 : ${virg(o.m30, 3)}`, att(14, VIOLET, 800) + G);
  S.dessine(`<g>${h}</g>`);
}
/* les 12 premières séries de 20 tests */
function sceneTours(S, montre) {
  let h = T(60, 40, 'série', att(13, GRIS, 800) + G) + T(375, 40, 'les 20 capteurs : rouge si p ≤ 0,05', att(13, GRIS, 800)) + T(712, 40, 'V', att(14, GRIS, 800));
  TOURS.forEach((l, b) => {
    const y = 52 + b * 24;
    h += T(60, y + 14, String(b + 1), att(13, ENCRE, 700) + G);
    for (let j = 0; j < 20; j++) { const on = montre && l.includes(j + 1); h += `<rect x="${125 + j * 25}" y="${y}" width="21" height="17" rx="3" fill="${on ? '#fecaca' : '#f1f5f9'}" stroke="${on ? ROUGE : GRISC}" stroke-width="${on ? 2.5 : 1.5}"/>`; }
    h += T(712, y + 14, montre ? String(l.length) : '?', MONO(montre && l.length ? ORANGE : GRIS));
  });
  if (montre) h += T(375, 366, 'V ≥ 1 dans 9 séries sur 12 : 0,75', att(15, ORANGE, 800));
  S.dessine(`<g>${h}</g>`);
}

const SCRIPT1 = [
  [-1, '# Les 20 capteurs (déjà dans R)'], [-1, 'alpha <- 0.05'], [-1, 'm <- 20'], [-1, 'set.seed(123)'], [-1, 'z <- rnorm(m)'], [-1, 'p <- 2*(1-pnorm(abs(z)))'],
  [2, '# Le risque global, par la formule'], [2, '1 - (1 - alpha)^m']
];
function panneau1(r) {
  const nb = [H.champ('Système', '20 capteurs, un test chacun, α = 5 %')];
  if (fait(r, 1)) nb.push(H.champ('Capteur 18', 'p = 0,049 : faux positif', neuf(r, 1)));
  if (fait(r, 2)) nb.push(H.champ('P(au moins une fausse alerte)', '1 − 0,95²⁰ ≈ 0,642', neuf(r, 2)));
  if (fait(r, 3)) nb.push(H.champ('Avec m = 100', '0,994', neuf(r, 3)));
  if (fait(r, 4)) nb.push(H.champ('FWER', 'P(V ≥ 1)', neuf(r, 4)));
  return script(SCRIPT1, r) + H.env('data', 'La famille de tests', 'les 20 capteurs', nb.join(''));
}

JEU.niveau('m10-n1', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE1 },
  description: '20 capteurs en parfait état, un test chacun : combien de chances qu\'au moins un déclenche une fausse alerte ?',
  astuce: 'Choisis le code dans les menus : il tourne pour de vrai dans R (▶ Exécuter, gratuit). Seul « Vérifier » compte. À droite, ton script se construit.',
  panneau: panneau1,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Une usine surveille un système de <b>20 capteurs</b>. Pour chaque capteur j, une statistique standardisée Z<sub>j</sub> suit la loi 𝒩(δ<sub>j</sub>, 1) : δ<sub>j</sub> = 0 si le capteur est conforme.
        <p>Pour chaque capteur, un test bilatéral : H<sub>0j</sub> : δ<sub>j</sub> = 0 contre H<sub>1j</sub> : δ<sub>j</sub> ≠ 0, de p-valeur p<sub>j</sub> = 2(1 − Φ(|Z<sub>j</sub>|)), au niveau <b>α = 5 %</b>. Une p-valeur ≤ 0,05 déclenche une alerte.</p>
        <p>Aujourd'hui, les 20 capteurs sont <b>tous conformes</b> : toutes les H<sub>0</sub> sont vraies. Dans R, <code>alpha</code>, <code>m</code>, les 20 statistiques <code>z</code> (tirées dans la loi 𝒩(0, 1)) et les 20 p-valeurs <code>p</code> sont déjà calculés (à droite).</p>
        <p>Quel est le risque qu'au moins un capteur déclenche quand même une alerte ? Ta mission : calculer ce <b>risque global</b> dans R.</p>`,
      scene: (S) => sceneCapteurs(S) },

    { titre: 'Une fausse alerte',
      cours: [
        { texte: '<p>Rappel : on rejette H<sub>0j</sub> (alerte) quand p<sub>j</sub> ≤ α. <code>p &lt;= alpha</code> donne TRUE ou FALSE pour chaque capteur. <code>any(x)</code> vaut TRUE si <b>au moins un</b> élément du vecteur logique x est TRUE.</p>',
          faire: 'Exécute.', action: { r: 'p\np <= alpha\nany(p <= alpha)' },
          apres: '<p>Le capteur 18 a une p-valeur de 0,049 ≤ 0,05 : TRUE, il déclenche une alerte, et <code>any</code> vaut TRUE. Pourtant il est conforme.</p>',
          scene: (S, c) => sceneCapteurs(S, { pv: c.fait, alerte: c.fait ? [18] : [], bas: c.fait ? 'capteur 18 : p = 0,049 ≤ 0,05 → alerte' : '' }) }
      ],
      q: { p: 'Le capteur 18 déclenche une alerte alors que tous les capteurs sont conformes. Qu\'est-ce que c\'est ?', colonne: true, o: [
        ['Un faux positif (erreur de première espèce) : pour un capteur conforme, sa probabilité est α = 0,05', true, 'On rejette H<sub>0</sub> alors qu\'elle est vraie. Chaque test, pris seul, a une probabilité α de le faire.'],
        ['Une erreur de deuxième espèce, de probabilité β', false, 'β est le risque de garder H<sub>0</sub> quand elle est fausse. Ici H<sub>0</sub> est vraie, et on la rejette.'],
        ['Une vraie détection : p ≤ α prouve que le capteur 18 est défectueux', false, 'Avec des capteurs conformes, une p-valeur ≤ 0,05 arrive par hasard environ une fois sur 20 : ici sur le capteur 18.']] },
      scene: (S) => sceneCapteurs(S, { pv: true, alerte: [18], bas: 'faux positif : H₀ vraie, rejetée quand même', cbas: ORANGE }) },

    { titre: 'Au moins une fausse alerte',
      cours: [
        { texte: '<p>Pour un capteur conforme, la probabilité de <b>ne pas</b> déclencher d\'alerte est 1 − α = 0,95.</p>'
            + '<p>Si les tests sont <b>indépendants</b>, les probabilités se multiplient (monde 3, avec remise) :</p>' + APD.f(`P(aucune fausse alerte) = (1 − α)${sup('m')}`)
            + '<p>« Au moins une fausse alerte » est l\'événement <b>contraire</b> :</p>' + APD.f(`P(au moins une fausse alerte) = 1 − (1 − α)${sup('m')}`),
          faire: 'Change le nombre de tests m.', action: { bascule: ['m = 2', 'm = 5', 'm = 10'] },
          apres: c => { const m = [2, 5, 10][c.choix ?? 0], a = 0.95 ** m; return `<p>Avec ${m} tests : aucune fausse alerte 0,95${sup(m)} ≈ ${virg(a, 3)}, au moins une ${virg(1 - a, 3)}. Chaque test ajouté multiplie la part verte par 0,95.</p>`; },
          scene: (S, c) => { const m = [2, 5, 10][c.choix ?? 0]; barreRisque(S, m, c.choix != null ? { aucune: 0.95 ** m, fwer: 1 - 0.95 ** m } : {}); } }
      ],
      q: { p: 'Les 20 capteurs, chacun testé au niveau α = 5 % : calcule le risque d\'au moins une fausse alerte.', r: {
        depart: 'alpha <- 0.05\nm <- 20\n1 - ___^___',
        choix: [
          ['(1 - alpha)', ['1 - alpha', 'Sans parenthèses, la puissance passe avant la soustraction : R calcule 1 − 1 − 0,05²⁰, un nombre négatif presque nul.'], ['alpha', '0,05²⁰ est la probabilité que les 20 tests se trompent <b>tous</b> : presque 0, et R trouve 1.']],
          ['m', ['(1/m)', 'La puissance 1/m sert à autre chose (niveau suivant) : R trouve 0,00256, pas le risque de 20 tests.'], ['2', 'Seulement 2 tests : R trouve 0,0975. Il y en a m = 20.']]
        ],
        indices: ['Aucune fausse alerte : chacun des m tests ne se trompe pas, avec probabilité 1 − α.', 'Au moins une, c\'est le contraire de aucune : 1 − (1 − α)^m.'],
        ex: '1 − 0,95²⁰ ≈ 0,642 : près de deux chances sur trois d\'au moins une fausse alerte, alors que chaque test, seul, n\'a que 5 % de risque.' } },
      scene: (S, r) => barreRisque(S, 20, r.repondu ? { aucune: 0.3584859, fwer: 0.6415141 } : {}) },

    { titre: 'Plus de tests, plus de risque',
      cours: [
        { texte: '<p>Que devient ce risque quand le nombre de tests augmente ? R calcule la formule pour tout un vecteur de m d\'un coup.</p>',
          faire: 'Exécute.', action: { r: 'alpha <- 0.05\nm <- c(2,5,10,20,50,100)\n1 - (1 - alpha)^m' },
          apres: '<p>0,0975 ; 0,226 ; 0,401 ; 0,642 ; 0,923 ; 0,994. Le risque grimpe vers 1 : multiplier les tests sans correction change profondément le risque global.</p>',
          scene: (S, c) => courbe(S, { trace: c.fait }) }
      ],
      q: { p: 'Un laboratoire teste <b>30</b> gènes, chacun au niveau 5 %, alors qu\'aucun n\'a d\'effet. Quel est le risque d\'annoncer au moins une fausse découverte ?', colonne: true, o: [
        ['Environ 0,785', true, '1 − 0,95³⁰ ≈ 0,785 : entre 0,642 (m = 20) et 0,923 (m = 50), sur la courbe.'],
        ['0,05, puisque chaque test est fait à 5 %', false, '5 % est le risque d\'<b>un</b> test. Pour 30 tests, le risque global est 1 − 0,95³⁰ ≈ 0,785.'],
        ['1,5, soit 30 × 0,05', false, 'Une probabilité ne dépasse jamais 1 : additionner les risques ne donne pas la bonne formule. C\'est 1 − 0,95³⁰ ≈ 0,785.']] },
      scene: (S, r) => courbe(S, { trace: true, m30: r.repondu ? 0.7853612 : null }) },

    { titre: 'Le FWER',
      cours: [
        { texte: '<p>On note <b>V</b> le nombre de rejets erronés (fausses alertes) parmi les hypothèses nulles vraies.</p>'
            + H.def('FWER', '(<i>Family-Wise Error Rate</i>), le risque global de première espèce : la probabilité d\'au moins une fausse alerte dans la famille de tests.') + APD.f('FWER = P(V ≥ 1)')
            + H.def('Contrôler le FWER au niveau α :', 'garantir P(V ≥ 1) ≤ α. Le contrôle est dit <b>fort</b> s\'il est assuré quelle que soit la configuration des hypothèses vraies et fausses.')
            + '<p>Refaisons 12 fois la série des 20 tests (de nouveaux tirages de z), et comptons V à chaque fois.</p>',
          faire: 'Lance les 12 séries.', action: { bouton: 'Tirer 12 séries' },
          apres: '<p>V change d\'une série à l\'autre : 0, 1 ou 2 fausses alertes. Dans 9 séries sur 12, V ≥ 1. Sur un très grand nombre de séries, cette proportion s\'approche du FWER, 0,642 (on le vérifiera par simulation au niveau suivant).</p>',
          scene: (S, c) => sceneTours(S, c.fait) }
      ],
      q: { p: 'Une procédure contrôle le FWER au niveau 5 %. Quand toutes les H<sub>0</sub> sont vraies, que garantit-elle ?', colonne: true, o: [
        ['Sur un grand nombre de séries de tests, au plus 5 % contiennent au moins une fausse alerte', true, 'C\'est P(V ≥ 1) ≤ 0,05 : le risque porte sur la famille entière, série par série.'],
        ['Dans chaque série, au plus 5 % des tests sont des fausses alertes', false, 'Le FWER ne parle pas de la proportion de tests erronés : il porte sur l\'événement « au moins une fausse alerte » dans la série, V ≥ 1.'],
        ['Aucune fausse alerte n\'est possible', false, 'P(V ≥ 1) ≤ 0,05 : une fausse alerte devient rare, pas impossible.']] },
      scene: (S) => sceneTours(S, true) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Avec 20 tests à 5 %, le risque global d\'au moins une fausse alerte est de 64 % : il faudra le corriger (niveau suivant).'
        + H.cle('le <b>FWER</b> est la probabilité d\'au moins une fausse alerte dans la famille, P(V ≥ 1). Pour m tests indépendants, toutes les H<sub>0</sub> vraies : '
          + '<code>1 - (1 - alpha)^m</code>, qui grimpe vers 1 quand m augmente. On le contrôle au niveau α si P(V ≥ 1) ≤ α. '
          + '<code>any(p &lt;= alpha)</code> dit si une série contient au moins une alerte.'),
      scene: (S) => courbe(S, { trace: true }) }
  ]
});


/* =====================================================================
   Niveau 2 · Bonferroni et Šidák — famille de 10 tests ; inégalité de Bonferroni, seuil α/m, aucune hypothèse
   d'indépendance ; le prix (moins de détections) ; Dunn–Šidák 1 − (1 − α)^(1/m) sous indépendance ; comparaison
   des seuils (exercice 1, m = 30) ; simulate_global_null (trois règles) ; choisir sous dépendance.
   Source : S8 tests multiples, parties 3, 4, 5, 9, 12, 14 et exercice 1.
   ===================================================================== */
const P10 = [0.0008, 0.004, 0.009, 0.013, 0.021, 0.031, 0.044, 0.071, 0.18, 0.62];
const P10T = ['0,0008', '0,004', '0,009', '0,013', '0,021', '0,031', '0,044', '0,071', '0,18', '0,62'];
const P10R = 'p <- c(0.0008, 0.004, 0.009, 0.013, 0.021, 0.031, 0.044, 0.071, 0.18, 0.62)';
const PRELUDE2 = P10R + '\nalpha <- 0.05\nm <- length(p)';
const F10 = { x: 120, y: 60, w: 640, h: 250, pmin: 3e-4 };
/* la famille : barres, une ligne de seuil, orange si p ≤ seuil */
function famille(S, o = {}) {
  const s = o.seuil;
  const R = barresP({ ...F10, vals: P10, noms: P10T, sous: P10.map((_, i) => `test ${i + 1}`), etat: i => s != null && P10[i] <= s ? 'rejet' : 'neutre' });
  let h = R.s + ligneP(R.A, F10.x - 4, F10.x + F10.w + 4, 0.05, 'α = 0,05', ROUGE, { pale: s != null && s < 0.05 });
  if (s != null && s < 0.05) h += ligneP(R.A, F10.x - 4, F10.x + F10.w + 4, s, o.nom || '', o.c || VERT, { plein: true, dy: o.dy || 5 });
  if (o.bas) h += T(450, 392, o.bas, att(15, o.cbas || ORANGE, 800));
  S.dessine(`<g>${h}</g>`);
}
/* trois événements E1, E2, E3 : séparés ou qui se recoupent */
function venn(S, choix) {
  const lie = choix === 1, C = lie ? [[232, 178], [312, 178], [272, 246]] : [[150, 150], [370, 150], [260, 290]], rr = lie ? 78 : 62;
  let h = `<rect x="40" y="40" width="460" height="330" rx="16" fill="#fff" stroke="${GRIS}" stroke-width="2"/>` + T(54, 64, 'toutes les séries de tests possibles', att(13, GRIS, 700) + G);
  if (choix != null) h += C.map(([x, y], j) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="${ORANGE}" fill-opacity=".22" stroke="${ORANGE}" stroke-width="2.5"/>`
    + T(x + (j === 2 ? 0 : j ? 34 : -34), y + (j === 2 ? 34 : -20), `E${sub(j + 1)}`, att(18, ORANGE, 800))).join('');
  if (lie) h += T(272, 112, 'zones communes : comptées 2 ou 3 fois', att(13, '#b45309', 800) + ' ' + HALO);
  const tx = 530;
  h += T(tx, 90, `E${sub('j')} : le test j rejette à tort`, att(15) + G)
    + T(tx, 140, `P(⋃ E${sub('j')}) : la surface orange totale`, att(15, ORANGE, 800) + G)
    + T(tx, 164, '(au moins une fausse alerte)', `font-size="14" fill="${GRIS}"` + G)
    + T(tx, 212, `Σ P(E${sub('j')}) : la somme des trois disques`, att(15, ORANGE, 800) + G)
    + (choix === 0 ? T(tx, 270, 'disques séparés : surface = somme', att(16, VERT, 800) + G) : '')
    + (lie ? T(tx, 270, 'disques qui se recoupent : surface < somme', att(16, VERT, 800) + G) : '')
    + (choix != null ? T(tx, 320, `toujours : P(⋃ E${sub('j')}) ≤ Σ P(E${sub('j')})`, att(16, ENCRE, 800) + G) : '');
  S.dessine(`<g>${h}</g>`);
}
/* le seuil de Bonferroni pour quelques valeurs de m */
function regle(S, mChoisi, seuil) {
  let h = encadre(190, 40, 520, 110, { fond: CREME, trait: ORANGE }) + T(450, 78, 'chaque test au niveau α / m', att(16, GRIS, 700))
    + T(450, 122, `FWER ≤ m × α / m = α`, att(22, ORANGE, 800));
  [[10, '0,005'], [20, '0,0025'], [100, '0,0005']].forEach(([m, v], j) => { const x = 230 + j * 220, on = m === mChoisi;
    h += encadre(x - 90, 200, 180, 120, { fond: on ? '#fff3d6' : '#fff', trait: on ? ORANGE : '#d6deee' }) + T(x, 236, `m = ${m}`, att(17, ENCRE, 800))
      + T(x, 286, on && seuil != null ? virg(seuil, 4).replace(/0+$/, '') : (on ? '?' : '…'), att(22, on ? ORANGE : GRIS, 800)); });
  h += T(450, 360, 'plus il y a de tests, plus le seuil de chacun est sévère', att(14, GRIS, 600));
  S.dessine(`<g>${h}</g>`);
}
/* Šidák : le FWER obtenu avec un seuil individuel donné (m = 10 tests indépendants) */
function jaugeSidak(S, a, f) {
  const x0 = 120, w = 660, X = v => x0 + v / 0.1 * w;
  let h = T(450, 50, 'm = 10 tests indépendants, chacun au seuil α_ind', att(16, GRIS, 800))
    + T(450, 100, a != null ? `α_ind = ${String(a).replace('.', ',')}` : 'α_ind = ?', att(20, ENCRE, 800))
    + `<rect x="${x0}" y="170" width="${w}" height="50" rx="8" fill="#f8fafc" stroke="${GRIS}" stroke-width="2"/>`
    + [0, 0.025, 0.05, 0.075, 0.1].map(v => `<path d="M${X(v)} 220v8" stroke="${GRIS}" stroke-width="2"/>` + T(X(v), 248, virg(v, 3), `font-size="13" fill="${GRIS}"`)).join('')
    + `<path d="M${X(0.05)} 150V240" stroke="${ROUGE}" stroke-width="3" stroke-dasharray="8 6"/>` + T(X(0.05), 142, 'α = 0,05 visé', att(14, ROUGE, 800));
  if (f != null) { const ok = Math.abs(f - 0.05) < 1e-6;
    h += `<rect x="${x0}" y="170" width="${(X(Math.min(f, 0.1)) - x0).toFixed(1)}" height="50" rx="8" fill="${ok ? '#bbf7d0' : f < 0.05 ? '#dbeafe' : '#fecaca'}" stroke="${ok ? VERT : f < 0.05 ? BLEU : ROUGE}" stroke-width="2.5"/>`
      + T(450, 300, `FWER = 1 − (1 − α_ind)¹⁰ = ${virg(f, 4)}`, att(19, ok ? VERT : f < 0.05 ? BLEU : ROUGE, 800))
      + T(450, 336, ok ? 'exactement α : le seuil de Šidák' : f < 0.05 ? 'un peu moins que α : prudent' : 'plus que α : risque global dépassé', att(15, GRIS, 700)); }
  S.dessine(`<g>${h}</g>`);
}
/* les seuils des deux corrections en fonction de m */
const RS2 = APD.repere({ x: 110, y: 70, w: 360, h: 230, de: 1, a: 100, ymax: 0.05, grad: [1, 25, 50, 75, 100], titre: 'nombre de tests m' });
function seuils2(S, o = {}) {
  let h = [[0, '0'], [0.01, '0,01'], [0.02, '0,02'], [0.03, '0,03'], [0.04, '0,04'], [0.05, '0,05']].map(([v, l]) => `<path d="M110 ${RS2.Y(v).toFixed(1)}H470" stroke="#e2e8f0" stroke-width="1.5"/>` + T(102, RS2.Y(v) + 5, l, `font-size="13" fill="${GRIS}"` + DR)).join('')
    + RS2.svg + T(110, 44, 'seuil de chaque test', att(13, GRIS, 800) + G);
  if (o.trace) h += RS2.courbe(m => 0.05 / m, { couleur: ROUGE, ep: 3 }) + RS2.courbe(m => 1 - 0.95 ** (1 / m), { couleur: ENCRE, ep: 2.5, pointille: true })
    + `<path d="M230 100h34" stroke="${ROUGE}" stroke-width="3"/>` + T(270, 105, 'Bonferroni α/m', att(13, ROUGE) + G)
    + `<path d="M230 124h34" stroke="${ENCRE}" stroke-width="2.5" stroke-dasharray="8 6"/>` + T(270, 129, 'Šidák', att(13) + G) + T(270, 160, 'presque confondues', `font-size="13" font-style="italic" fill="${GRIS}"` + G);
  const lignes = o.m30 ? [['m = 30', o.m30[0], o.m30[1]]] : o.trace ? [['m = 2', '0,025', '0,02532'], ['m = 10', '0,005', '0,005116'], ['m = 100', '0,0005', '0,0005128']] : [];
  h += T(690, 80, 'Bonferroni', att(15, ROUGE, 800)) + T(810, 80, 'Šidák', att(15, ENCRE, 800));
  lignes.forEach(([m, b, sd], j) => { const y = 124 + j * 50; h += T(560, y, m, att(15, ENCRE, 800) + G) + T(690, y, b, att(16, ROUGE, 800)) + T(810, y, sd, att(16, ENCRE, 800)); });
  if (lignes.length) h += T(700, 300, 'Šidák : toujours un peu plus grand', att(14, GRIS, 700));
  S.dessine(`<g>${h}</g>`);
}
/* FWER simulé des trois règles (m = 20, 20 000 séries) */
function simu2(S, montre) {
  const base = 320, hh = 250, Y = v => base - v / 0.7 * hh;
  let h = T(450, 40, '20 tests indépendants, toutes les H₀ vraies : FWER simulé sur 20 000 séries', att(14, GRIS, 800))
    + `<path d="M150 ${base}H760" stroke="${GRIS}" stroke-width="2"/><path d="M150 ${Y(0.05).toFixed(1)}H760" stroke="${ROUGE}" stroke-width="2.5" stroke-dasharray="8 6"/>` + T(766, Y(0.05) + 5, 'α', att(14, ROUGE, 800) + G);
  [[260, 0.6444, '0,644', 'sans correction', ABRICOT, ORANGE], [450, 0.05205, '0,052', 'Bonferroni', '#bbf7d0', VERT], [640, 0.0532, '0,053', 'Šidák', '#dbeafe', BLEU]].forEach(([x, v, l, nom, f, c]) => {
    h += montre ? `<rect x="${x - 55}" y="${Y(v).toFixed(1)}" width="110" height="${(base - Y(v)).toFixed(1)}" rx="4" fill="${f}" stroke="${c}" stroke-width="2.5"/>` + T(x, Y(v) - 10, l, att(17, c, 800)) : T(x, base - 30, '?', att(26, GRIS, 800));
    h += T(x, base + 24, nom, att(14));
  });
  S.dessine(`<g>${h}</g>`);
}
/* les deux corrections, côte à côte */
function cartesCorr(S, o = {}) {
  const C = [['Bonferroni', `p${sub('j')} ≤ α/m`, 'm = 10 : 0,005', 'dépendance quelconque', VERT], ['Šidák', `p${sub('j')} ≤ 1 − (1 − α)${sup('1/m')}`, 'm = 10 : 0,00512', 'indépendance seulement', '#b45309']];
  let h = '';
  C.forEach(([nom, regleT, seuil, gar, c], j) => { const x = 90 + j * 400, on = o.hl === j;
    h += (on ? `<rect x="${x - 8}" y="42" width="336" height="316" rx="24" fill="#ffd84d" opacity=".65"/>` : '')
      + `<rect x="${x}" y="50" width="320" height="300" rx="18" fill="#fff" stroke="${ORANGE}" stroke-width="2.5"/>`
      + T(x + 160, 92, nom, att(21, ORANGE, 800)) + T(x + 160, 150, regleT, att(18)) + T(x + 160, 190, seuil, `font-size="15" fill="${GRIS}"`)
      + T(x + 160, 262, 'garantie FWER ≤ α :', att(15, GRIS, 700)) + `<rect x="${x + 30}" y="280" width="260" height="40" rx="10" fill="${c}" fill-opacity=".12" stroke="${c}" stroke-width="2"/>`
      + T(x + 160, 306, gar, att(16, c, 800));
  });
  S.dessine(`<g>${h}</g>`);
}

const SIMULE = 'simulate_global_null <- function(B=20000, m=20, alpha=0.05) {\n  any_naive <- any_bonf <- any_sidak <- logical(B)\n  bonf <- alpha/m\n  sidak <- 1-(1-alpha)^(1/m)\n  for (b in seq_len(B)) {\n    z <- rnorm(m)\n    p <- 2*(1-pnorm(abs(z)))\n    any_naive[b] <- any(p <= alpha)\n    any_bonf[b] <- any(p <= bonf)\n    any_sidak[b] <- any(p <= sidak)\n  }\n  c(Sans_correction=mean(any_naive), Bonferroni=mean(any_bonf), Dunn_Sidak=mean(any_sidak))\n}\nset.seed(123)\nsimulate_global_null()';
const SCRIPT2 = [
  [-1, '# La famille de 10 tests (déjà connue)'], [-1, P10R], [-1, 'alpha <- 0.05'], [-1, 'm <- length(p)'],
  [1, '# 1. Bonferroni'], [1, '1 - (1 - alpha)^m'], [1, 'data.frame('], [1, '  test=seq_along(p), p_value=p,'], [1, '  Sans_correction=p<=alpha,'], [1, '  Bonferroni=p<=alpha/m'], [1, ')'],
  [3, '# 2. Dunn–Šidák'], [3, 'data.frame('], [3, '  test=seq_along(p), p_value=p,'], [3, '  Bonferroni=p<=alpha/m,'], [3, '  Dunn_Sidak=p<=1-(1-alpha)^(1/m)'], [3, ')'],
  [4, '# 3. Exercice : m = 30'], [4, 'm <- 30'], [4, 'alpha_bonf <- alpha / m'], [4, 'alpha_sidak <- 1 - (1 - alpha)^(1/m)']
];
function panneau2(r) {
  const nb = [H.champ('Sans correction', '7 alertes ; FWER ≈ 0,401')];
  if (fait(r, 1)) nb.push(H.champ('Bonferroni : α / m', '0,005 : tests 1 et 2', neuf(r, 1)));
  if (fait(r, 2)) nb.push(H.champ('Avec m = 20', '0,0025', neuf(r, 2)));
  if (fait(r, 3)) nb.push(H.champ('Dunn–Šidák : 1 − (1 − α)<sup>1/m</sup>', '0,00512 : tests 1 et 2', neuf(r, 3)));
  if (fait(r, 4)) nb.push(H.champ('m = 30', '0,001667 et 0,001708', neuf(r, 4)));
  if (fait(r, 5)) nb.push(H.champ('Tests dépendants', 'Bonferroni', neuf(r, 5)));
  return script(SCRIPT2, r) + H.env('data', 'Les corrections', 'famille de 10 tests', nb.join(''));
}

JEU.niveau('m10-n2', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE2 },
  description: 'Dix capteurs, dix p-valeurs : abaisser le seuil de chaque test pour que le risque global ne dépasse pas 5 %',
  astuce: 'Choisis le code dans les menus : il tourne pour de vrai dans R (▶ Exécuter, gratuit). Seul « Vérifier » compte. À droite, ton script se construit.',
  panneau: panneau2,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Sur une autre installation, <b>10 capteurs</b> ont chacun passé un test bilatéral de conformité. Leurs p-valeurs sont rangées dans <code>p</code> (déjà dans R, à droite, avec <code>alpha</code> et <code>m</code>) :
        <p>0,0008 ; 0,004 ; 0,009 ; 0,013 ; 0,021 ; 0,031 ; 0,044 ; 0,071 ; 0,18 ; 0,62.</p>
        <p>Sans correction, au seuil 0,05, <b>7 alertes</b>. Mais avec 10 tests, le risque d'au moins une fausse alerte (le FWER) est 1 − 0,95¹⁰ ≈ 0,40 : trop.</p>
        <p>Ta mission : <b>corriger</b> le seuil de chaque test pour garantir un FWER d'au plus 5 %, avec deux méthodes, <b>Bonferroni</b> et <b>Dunn–Šidák</b>, dans R, puis savoir laquelle choisir.</p>`,
      scene: (S) => famille(S, { seuil: 0.05, bas: 'sans correction : 7 alertes' }) },

    { titre: 'Bonferroni',
      cours: [
        { texte: '<p>Notons E<sub>j</sub> l\'événement « le test j rejette à tort H<sub>0j</sub> ». « Au moins une fausse alerte », c\'est E<sub>1</sub> <b>ou</b> E<sub>2</sub> ou … : la réunion des E<sub>j</sub>.</p>'
            + H.def('Inégalité de Bonferroni :', '') + APD.f(`P(⋃ E${sub('j')}) ≤ Σ P(E${sub('j')})`),
          faire: 'Compare les deux situations.', action: { bascule: ['Erreurs séparées', 'Erreurs qui se recoupent'] },
          apres: ['<p>Si les erreurs ne peuvent pas arriver ensemble, la surface totale est exactement la somme des surfaces.</p>',
            '<p>Si elles se recoupent, la somme compte plusieurs fois les zones communes : la surface totale est plus petite que la somme. Dans tous les cas, P(⋃ E<sub>j</sub>) ≤ Σ P(E<sub>j</sub>), sans aucune hypothèse d\'indépendance.</p>'],
          scene: (S, c) => venn(S, c.choix) },
        { texte: H.def('Correction de Bonferroni :', 'chaque test est fait au niveau α / m. Alors FWER ≤ m × α/m = α.')
            + '<p>La règle : on rejette H<sub>0j</sub> si p<sub>j</sub> ≤ α / m. Cette garantie ne demande <b>aucune</b> hypothèse d\'indépendance entre les tests. <code>data.frame</code> range des colonnes côte à côte.</p>',
          faire: 'Exécute.', action: { r: 'alpha <- 0.05\nm <- c(2,5,10,20,50,100)\ndata.frame(m=m, seuil_Bonferroni=alpha/m)' },
          apres: '<p>Plus il y a de tests, plus le seuil de chacun est petit : 0,005 pour 10 tests, 0,0025 pour 20, 0,0005 pour 100.</p>',
          scene: (S, c) => regle(S, c.fait ? 10 : null, c.fait ? 0.005 : null) }
      ],
      q: { p: 'Sur les 10 capteurs : calcule le risque global sans correction, puis compare chaque p-valeur au seuil 0,05 et au seuil de Bonferroni.', r: {
        depart: '1 - ___\ndata.frame(\n  test=seq_along(p), p_value=p,\n  Sans_correction=p<=alpha,\n  Bonferroni=p<=___/___\n)',
        choix: [
          ['(1 - alpha)^m', ['(1 - alpha)', 'Il manque la puissance m : R trouve 0,05, le risque d\'un seul test.'], ['alpha^m', 'Sans parenthèses autour de 1 − α : R calcule 1 − 0,05¹⁰ ≈ 1.']],
          ['alpha', ['1 - alpha', 'On partage le risque α, pas 1 − α : le seuil vaudrait 0,095 et R garderait 8 alertes.']],
          ['m', ['2', 'Le 2 du test bilatéral n\'a rien à voir : on partage α entre les m tests. Seuil 0,025 : R garde 5 alertes.'], ['m^2', 'On divise par m, pas par m² : seuil 0,0005, R ne garde plus aucune alerte.']]
        ],
        indices: ['Rappel : le risque global sans correction, c\'est 1 − (1 − α)^m.', 'Bonferroni : on rejette si p ≤ α / m.'],
        ex: 'Sans correction, FWER ≈ 0,401 et 7 TRUE. Seuil de Bonferroni 0,05 / 10 = 0,005 : seuls les tests 1 et 2 restent en alerte.' } },
      scene: (S, r) => famille(S, fait(r, 1) ? { seuil: 0.005, nom: 'α/m = 0,005', bas: 'Bonferroni : 2 alertes (tests 1 et 2)' } : { seuil: 0.05 }) },

    { titre: 'Le prix',
      cours: [
        { texte: '<p>Bonferroni protège contre les fausses alertes. Que perd-on ?</p>',
          faire: 'Bascule entre les deux seuils.', action: { bascule: ['Sans correction (0,05)', 'Bonferroni (0,005)'] },
          apres: ['<p>Au seuil 0,05 : 7 alertes, mais un risque global de 40 % qu\'au moins une soit fausse.</p>',
            '<p>Au seuil 0,005 : 2 alertes seulement. Les tests 3 à 7 ne sont plus rejetés : ce n\'est pas une preuve que ces capteurs sont conformes, seulement pas assez de preuves au niveau global de 5 %. Le prix de la protection : <b>moins de détections</b>.</p>'],
          scene: (S, c) => famille(S, c.choix === 1 ? { seuil: 0.005, nom: 'α/m = 0,005', bas: 'Bonferroni : 2 alertes' } : { seuil: 0.05, bas: c.choix === 0 ? 'sans correction : 7 alertes' : '' }) }
      ],
      q: { p: 'On ajoute 10 capteurs : m = 20 tests. Que devient le seuil de Bonferroni, et le test 2 (p = 0,004) ?', colonne: true, o: [
        ['Le seuil devient 0,05 / 20 = 0,0025 : le test 2 n\'est plus rejeté', true, '0,004 &gt; 0,0025. Plus de tests, seuil plus sévère : seul le test 1 (0,0008) resterait en alerte.'],
        ['Le seuil reste 0,005 : il ne dépend que de α', false, 'Le seuil de Bonferroni est α / m : il dépend du nombre de tests. Avec m = 20, c\'est 0,0025.'],
        ['Le seuil devient 0,1 : plus de tests, seuil plus large', false, 'C\'est l\'inverse : on partage α entre plus de tests, chacun reçoit moins. α / 20 = 0,0025.']] },
      scene: (S, r) => famille(S, r.repondu ? { seuil: 0.0025, nom: 'α/20 = 0,0025', dy: 14, bas: 'm = 20 : seul le test 1 reste en alerte' } : { seuil: 0.005, nom: 'α/10 = 0,005' }) },

    { titre: 'Dunn–Šidák',
      cours: [
        { texte: '<p>Si les tests sont <b>indépendants</b>, on connaît le risque global exactement. Avec chaque test au niveau α<sub>ind</sub> :</p>'
            + APD.f(`P(aucune fausse alerte) = (1 − α${sub('ind')})${sup('m')}`)
            + '<p>On choisit α<sub>ind</sub> pour que le FWER vaille exactement α :</p>' + APD.f(`1 − (1 − α${sub('ind')})${sup('m')} = α  ⟺  α${sub('ind')} = 1 − (1 − α)${sup('1/m')}`)
            + H.def('Correction de Dunn–Šidák :', 'on rejette H<sub>0j</sub> si p<sub>j</sub> ≤ 1 − (1 − α)<sup>1/m</sup>. Sa garantie suppose l\'indépendance des tests.'),
          faire: 'Essaie trois seuils individuels pour 10 tests.', action: { bascule: ['0,005', '0,005116', '0,01'] },
          apres: ['<p>Avec 0,005 (Bonferroni), le FWER vaut 0,0489 : un peu moins que 0,05.</p>', '<p>Avec 0,005116, le FWER vaut exactement 0,05 : c\'est le seuil de Dunn–Šidák pour 10 tests, un peu plus grand que celui de Bonferroni.</p>', '<p>Avec 0,01, le FWER vaut 0,0956 : le risque global est dépassé.</p>'],
          scene: (S, c) => { const a = c.choix == null ? null : [0.005, 0.005116197, 0.01][c.choix]; jaugeSidak(S, a, a != null ? 1 - (1 - a) ** 10 : null); } },
        { texte: '<p>Les deux seuils, côte à côte, pour plusieurs nombres de tests.</p>',
          faire: 'Exécute.', action: { r: 'alpha <- 0.05\nm <- c(2,5,10,20,50,100)\ndata.frame(\n  m=m,\n  Bonferroni=alpha/m,\n  Dunn_Sidak=1-(1-alpha)^(1/m)\n)' },
          apres: '<p>Le seuil de Dunn–Šidák est toujours un peu plus grand : elle est un peu moins <b>conservatrice</b> (elle rejette un peu plus facilement), quand les tests sont indépendants. Les deux courbes sont presque confondues.</p>',
          scene: (S, c) => seuils2(S, { trace: c.fait }) }
      ],
      q: { p: 'Sur les 10 capteurs : ajoute la décision de Dunn–Šidák à côté de celle de Bonferroni.', r: {
        depart: 'data.frame(\n  test=seq_along(p), p_value=p,\n  Bonferroni=p<=alpha/m,\n  Dunn_Sidak=p<=1-(___)^___\n)',
        choix: [
          ['1-alpha', ['alpha', 'On élève la probabilité de ne pas se tromper, 1 − α : avec α, le seuil vaut 0,259 et R garde 9 alertes.'], ['1-alpha/m', 'Le partage par m se fait par la puissance 1/m, pas dans la parenthèse : seuil minuscule (0,0005), R ne garde aucune alerte.']],
          ['(1/m)', ['1/m', 'Sans parenthèses, R calcule (1 − α)¹ / 10 = 0,095, puis 1 − 0,095 = 0,905 : les 10 capteurs en alerte.'], ['m', 'Avec la puissance m, on retrouve le FWER sans correction, 0,401 : 9 alertes.']]
        ],
        indices: ['α_ind = 1 − (1 − α)^(1/m).', 'La puissance 1/m doit être entre parenthèses.'],
        ex: 'Seuil de Dunn–Šidák ≈ 0,005116 : le FWER vaut exactement 0,05 (sous indépendance). Ici, les mêmes alertes qu\'avec Bonferroni : tests 1 et 2.' } },
      scene: (S, r) => famille(S, fait(r, 3) ? { seuil: 0.005116197, nom: 'Šidák : 0,00512', c: BLEU, bas: 'Dunn–Šidák : 2 alertes (tests 1 et 2)', cbas: BLEU } : { seuil: 0.05 }) },

    { titre: 'Exercice : m = 30',
      cours: [
        { texte: '<p>Rappel des deux seuils : Bonferroni α / m ; Dunn–Šidák 1 − (1 − α)<sup>1/m</sup>, toujours un peu plus grand.</p>',
          faire: 'Regarde les deux courbes.', action: { bouton: 'Tracer les seuils' },
          apres: '<p>Pour m = 2 : 0,025 et 0,02532 ; pour m = 10 : 0,005 et 0,005116 ; pour m = 100 : 0,0005 et 0,0005128.</p>',
          scene: (S, c) => seuils2(S, { trace: c.fait }) }
      ],
      q: { p: 'Exercice : pour m = 30 tests et α = 0,05, calcule les seuils de Bonferroni et de Dunn–Šidák.', r: {
        depart: 'alpha <- 0.05\nm <- 30\n\nalpha_bonf <- ___\nalpha_sidak <- ___\n\nc(\n  Bonferroni = alpha_bonf,\n  Dunn_Sidak = alpha_sidak\n)',
        choix: [
          ['alpha / m', ['1 - (1 - alpha)^(1/m)', 'C\'est le seuil de Dunn–Šidák (0,001708), pas celui de Bonferroni.'], ['alpha * m', 'On partage α entre les m tests : on divise. 0,05 × 30 = 1,5, ce n\'est même pas une probabilité.']],
          ['1 - (1 - alpha)^(1/m)', ['1 - (1 - alpha)^m', 'C\'est le FWER sans correction pour 30 tests (0,785), pas un seuil.'], ['(1 - alpha)^(1/m)', 'Il manque « 1 − » devant : R trouve 0,998.']]
        ],
        indices: ['Bonferroni : α / m ; Dunn–Šidák : 1 − (1 − α)^(1/m).'],
        valeurs: ['alpha_bonf', 'alpha_sidak'],
        ex: 'Bonferroni 0,05 / 30 ≈ 0,001667 ; Dunn–Šidák 1 − 0,95^(1/30) ≈ 0,001708 : légèrement plus grand.' } },
      scene: (S, r) => seuils2(S, { trace: true, m30: (r.repondu || r.R.alpha_bonf != null) ? ['0,001667', '0,001708'] : ['?', '?'] }) },

    { titre: 'Laquelle choisir ?',
      cours: [
        { texte: '<p>Vérifions les deux corrections par simulation : 20 000 séries de m = 20 tests indépendants, toutes les H<sub>0</sub> vraies. <code>logical(B)</code> crée B fois FALSE ; à chaque série, <code>any</code> note s\'il y a eu au moins une alerte ; à la fin, <code>mean</code> donne la proportion de séries avec une fausse alerte : le FWER simulé.</p>',
          faire: 'Exécute (quelques secondes).', action: { r: SIMULE },
          apres: '<p>Sans correction, 0,644 (la formule donnait 0,642). Avec Bonferroni ou Dunn–Šidák, le FWER retombe près de 0,05 (les petits écarts viennent du hasard de la simulation). Mais ces tests étaient indépendants : c\'est le cas favorable à Dunn–Šidák.</p>',
          scene: (S, c) => simu2(S, c.fait) }
      ],
      q: { p: 'Les 10 capteurs sont branchés sur la même alimentation : une panne peut les faire dévier ensemble (tests <b>dépendants</b>). Quelle correction garantit un FWER d\'au plus 5 % ?', colonne: true, o: [
        ['Bonferroni : sa garantie ne suppose aucune indépendance', true, 'L\'inégalité P(⋃ E<sub>j</sub>) ≤ Σ P(E<sub>j</sub>) est toujours vraie. Avec des capteurs corrélés (ρ = 0,6), une simulation donne un FWER de 0,028 pour Bonferroni : toujours sous 0,05.'],
        ['Dunn–Šidák : son seuil est plus grand, donc plus de détections', false, 'Plus de détections, oui, mais sa garantie repose sur (1 − α<sub>ind</sub>)<sup>m</sup>, vrai seulement pour des tests indépendants.'],
        ['Aucune : la dépendance supprime le problème', false, 'Le problème reste : avec des capteurs corrélés (ρ = 0,6), sans correction, une simulation donne encore un FWER de 0,354.']] },
      scene: (S, r) => cartesCorr(S, { hl: r.repondu ? 0 : null }) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais corriger le seuil de chaque test pour que le risque global ne dépasse pas α.'
        + H.cle('<b>Bonferroni</b> : <code>p&lt;=alpha/m</code>, garanti sans hypothèse d\'indépendance (inégalité P(⋃ E<sub>j</sub>) ≤ Σ P(E<sub>j</sub>)). '
          + '<b>Dunn–Šidák</b> : <code>p&lt;=1-(1-alpha)^(1/m)</code>, un seuil un peu plus grand, garanti sous indépendance seulement. '
          + 'Le prix : moins de détections, d\'autant plus que m est grand.'),
      scene: (S) => cartesCorr(S, {}) }
  ]
});


/* =====================================================================
   Niveau 3 · Holm et p.adjust — 12 lignes de production (test binomial exact par ligne, p-valeurs dans le prélude) ;
   ranger (order), seuils α/(m − i + 1), boucle avec break jusqu'au premier échec, remise dans l'ordre des lignes
   (reject[ord] <- reject_sorted) ; Holm au moins aussi puissante que Bonferroni ; p-valeurs ajustées et p.adjust ;
   Holm–Šidák et le choix d'une procédure. Holm sur la famille de 10 tests et sur les 8 p-valeurs de l'exercice 2.
   Source : S8 tests multiples, parties 6, 7, 8, 10, 11, 13, 14 et exercice 2.
   ===================================================================== */
const PROD = 'set.seed(321)\n\nm <- 12\nn <- 100\np0 <- 0.05\n\np_true <- c(rep(0.05, 9), 0.12, 0.15, 0.20)\n\nx <- rbinom(m, size = n, prob = p_true)\n\np_binom <- sapply(\n  x,\n  function(xj)\n    binom.test(xj, n, p = p0, alternative = "two.sided")$p.value\n)';
const PRELUDE3 = PROD + '\n' + PRELUDE2;
const DEF = [9, 9, 3, 3, 4, 4, 5, 4, 5, 15, 16, 19];                       // R : x
const PL = [0.1001708, 0.1001708, 0.4918247, 0.4918247, 0.8199822, 0.8199822, 1, 0.8199822, 1, 1.358542e-04, 3.705408e-05, 5.012689e-07];  // R : p
const PLT = ['0,10', '0,10', '0,49', '0,49', '0,82', '0,82', '1', '0,82', '1', '0,00014', '3,7e-5', '5,0e-7'];
const ORD = [12, 11, 10, 1, 2, 3, 4, 5, 6, 8, 7, 9];                      // R : order(p)
const S12 = ORD.map((_, i) => 0.05 / (12 - i));                          // R : alpha / (m - 1:m + 1)
const S12T = ['0,00417', '0,00455', '0,005', '0,00556', '0,00625', '0,00714', '0,00833', '0,01', '0,0125', '0,0167', '0,025', '0,05'];
const HADJ = ['0,90', '0,90', '1', '1', '1', '1', '1', '1', '1', '0,0014', '0,00041', '6,0e-6'];   // R : p.adjust(p, method = "holm")
const P8 = [0.001, 0.004, 0.006, 0.011, 0.018, 0.041, 0.12, 0.48], P8T = ['0,001', '0,004', '0,006', '0,011', '0,018', '0,041', '0,12', '0,48'];
const H8 = [0.00625, 0.007142857, 0.008333333, 0.01, 0.0125, 0.016666667, 0.025, 0.05];   // R : 0.05 / (8 - 1:8 + 1)
const H8T = ['0,00625', '0,00714', '0,00833', '0,01', '0,0125', '0,0167', '0,025', '0,05'];
const CADRE12 = { x: 120, y: 60, w: 660, h: 250, pmin: 1e-7 };
const CFG8 = { cadre: { x: 150, y: 60, w: 600, h: 250, pmin: 3e-4 }, vals: P8, noms: P8T, sous: H8T, seuils: H8, seuilsSous: true };
const S10 = P10.map((_, i) => 0.05 / (10 - i)), S10T = ['0,005', '0,00556', '0,00625', '0,00714', '0,00833', '0,01', '0,0125', '0,0167', '0,025', '0,05'];   // R : alpha/remaining
const CFG10 = { cadre: { x: 120, y: 60, w: 640, h: 250, pmin: 3e-4 }, vals: P10, noms: P10T, sous: S10T, seuils: S10, seuilsSous: true };
const CFG12 = { cadre: CADRE12, vals: ORD.map(l => PL[l - 1]), noms: ORD.map(l => PLT[l - 1]), sous: ORD.map(l => `ligne ${l}`), seuils: S12 };
/* les 12 lignes dans leur ordre ; rang : afficher le rang de chaque p-valeur */
function sceneLignes(S, o = {}) {
  const R = barresP({ ...CADRE12, vals: PL, noms: PLT, sous: DEF.map((d, i) => `L${i + 1} : ${d}`), etat: i => (o.rejet || []).includes(i + 1) ? 'rejet' : 'neutre', larg: 34 });
  let h = R.s + (o.alpha ? ligneP(R.A, CADRE12.x - 4, CADRE12.x + CADRE12.w + 4, 0.05, 'α = 0,05') : '') + T(CADRE12.x + CADRE12.w + 8, R.A.bas + 38, 'défauts', `font-size="12" font-weight="700" fill="${GRIS}"` + G);
  if (o.rang) PL.forEach((_, i) => { h += `<circle cx="${R.cx(i)}" cy="${CADRE12.y - 22}" r="12" fill="${BLEU}"/>` + T(R.cx(i), CADRE12.y - 17, String(ORD.indexOf(i + 1) + 1), att(13, '#fff', 800)); });
  if (o.rang) h += T(CADRE12.x - 14, CADRE12.y - 17, 'rang', att(12, BLEU, 800) + DR);
  S.dessine(`<g>${h}</g>`);
}
/* Holm pas à pas : etape = nombre de comparaisons faites (0 : aucune) */
function holmDessin(cfg, etape, o = {}) {
  const n = cfg.vals.length, a = cfg.vals.findIndex((p, i) => p > cfg.seuils[i]), fin = a < 0 ? n : a, f = Math.min(etape, fin + 1);
  const etat = i => i < Math.min(f, fin) ? 'rejet' : (i === fin && f > fin) ? 'stop' : f > fin ? 'garde' : 'neutre';
  const R = barresP({ ...cfg.cadre, vals: cfg.vals, noms: cfg.noms, sous: o.sansSeuils && cfg.seuilsSous ? cfg.sous.map(() => '') : cfg.sous, etat, larg: 34, hl: i => etape > 0 && etape <= fin + 1 && i === f - 1 });
  let s = R.s + (cfg.seuilsSous && !o.sansSeuils ? T(cfg.cadre.x - 14, R.A.bas + 38, 'seuil', `font-size="12" font-weight="800" fill="${BLEU}"` + DR) : '');
  if (!o.sansSeuils) s += escalier(R, cfg.seuils, { pale: true }) + escalier(R, cfg.seuils.slice(0, f));
  if (o.seuilsVus) s += escalier(R, cfg.seuils);
  for (let i = 0; i < f; i++) s += T(R.cx(i), R.A.LY(cfg.seuils[i]) - 9, i < fin ? 'rejet' : 'arrêt', att(13, i < fin ? ORANGE : ROUGE, 800) + ' ' + HALO);
  if (f > fin && fin < n - 1) { const x1 = R.cx(fin + 1) - R.pas / 2 + 4, x2 = R.cx(n - 1) + R.pas / 2 - 4, yb = cfg.cadre.y - 4;
    s += `<path d="M${x1} ${yb + 8}V${yb}H${x2}V${yb + 8}" fill="none" stroke="${GRIS}" stroke-width="2"/>` + T((x1 + x2) / 2, yb - 7, 'conservées, sans être comparées', att(13, GRIS, 700)); }
  if (o.bas) s += T(450, 394, o.bas, att(15, o.cbas || ORANGE, 800));
  return s;
}
async function holmAnime(S, cfg, c, o = {}) {
  const a = cfg.vals.findIndex((p, i) => p > cfg.seuils[i]), fin = a < 0 ? cfg.vals.length : a;
  if (c.anim) for (let e = 0; e <= fin; e++) { const g = S.dessine(`<g>${holmDessin(cfg, e)}</g>`); await S.pause(e ? 950 : 450); g.remove(); }
  S.dessine(`<g>${holmDessin(cfg, c.fait || c.anim ? fin + 1 : 0, c.fait || c.anim ? o : {})}</g>`);
}
/* Bonferroni (seuil constant) contre Holm (escalier), sur les 8 p-valeurs rangées */
function bonfHolm(S, choix) {
  const R = barresP({ ...CFG8.cadre, vals: P8, noms: P8T, sous: H8T.map(() => ''), etat: i => choix == null ? 'neutre' : i < 3 ? 'rejet' : choix === 1 && i === 3 ? 'stop' : 'garde', larg: 34 });
  let h = R.s;
  if (choix === 0) h += ligneP(R.A, CFG8.cadre.x - 4, CFG8.cadre.x + CFG8.cadre.w + 4, 0.00625, 'α/m = 0,00625', VERT, { plein: true }) + T(450, 394, 'Bonferroni : 3 rejets, même seuil pour tous', att(15, VERT, 800));
  if (choix === 1) h += escalier(R, H8) + ligneP(R.A, CFG8.cadre.x - 4, CFG8.cadre.x + CFG8.cadre.w + 4, 0.00625, '', VERT, { pale: true, plein: true }) + T(450, 394, 'Holm : même 1er seuil, puis des seuils plus grands ; 3 rejets', att(15, BLEU, 800));
  S.dessine(`<g>${h}</g>`);
}
/* une rangée de p-valeurs et une rangée de p-valeurs ajustées */
function rangees(S, o) {
  const n = o.p.length, pas = Math.min(82, 760 / n), X = i => 450 - (n - 1) * pas / 2 + i * pas, w = pas - 8;
  let h = T(450, 40, o.titre, att(15, GRIS, 800)) + T(X(0) - pas / 2 - 4, 106, 'p', MONO(ENCRE) + DR) + T(X(0) - pas / 2 - 4, 196, o.nom, MONO(ORANGE) + DR);
  o.p.forEach((v, i) => { const on = o.ok && o.ok(i);
    h += T(X(i), 70, o.noms[i], att(12, GRIS, 700)) + encadre(X(i) - w / 2, 82, w, 36, { rx: 8 }) + T(X(i), 106, v, att(o.t || 14, ENCRE, 800))
      + encadre(X(i) - w / 2, 172, w, 36, { rx: 8, fond: on ? ABRICOT : '#fff', trait: on ? ORANGE : GRISC }) + T(X(i), 196, o.adj ? o.adj[i] : '?', att(o.t || 14, on ? ORANGE : GRIS, 800)); });
  if (o.bas) h += T(450, 262, o.bas, att(15, o.cbas || ORANGE, 800));
  S.dessine(`<g>${h}</g>`);
}
/* le résumé des quatre procédures */
const METH = [['Bonferroni', 'simultanée', 'p ≤ α/m', 'dépendance quelconque'], ['Šidák', 'simultanée', 'p ≤ 1 − (1 − α)^(1/m)', 'indépendance'],
  ['Holm', 'pas à pas', 'p(i) ≤ α/(m − i + 1)', 'dépendance quelconque'], ['Holm–Šidák', 'pas à pas', 'p(i) ≤ 1 − (1 − α)^(1/(m − i + 1))', 'indépendance']];
function tableMeth(S, hl) {
  const cols = [['procédure', 140], ['type', 120], ['règle', 300], ['garantie FWER ≤ α', 200]], x0 = 70, y0 = 60, hh = 56;
  let h = '', cx = x0;
  cols.forEach(([t, w]) => { h += `<rect x="${cx}" y="${y0}" width="${w}" height="36" fill="${CREME}" stroke="${ABRICOT}" stroke-width="1.5"/>` + T(cx + w / 2, y0 + 24, t, att(14, ORANGE, 800)); cx += w; });
  METH.forEach((l, j) => { let xx = x0; const yy = y0 + 36 + j * hh, on = hl === j;
    l.forEach((c, k) => { const w = cols[k][1], ind = k === 3 && c === 'indépendance';
      h += `<rect x="${xx}" y="${yy}" width="${w}" height="${hh}" fill="${on ? '#fff3d6' : '#fff'}" stroke="${on ? ORANGE : '#e2e8f0'}" stroke-width="${on ? 2.5 : 1.5}"/>` + T(xx + w / 2, yy + hh / 2 + 5, c, att(k === 2 ? 13 : 14, ind ? '#b45309' : k === 3 ? VERT : ENCRE, k ? 700 : 800)); xx += w; }); });
  h += T(450, 360, 'Holm : même robustesse que Bonferroni, puissance au moins aussi bonne', att(15, BLEU, 800));
  S.dessine(`<g>${h}</g>`);
}

const HOLM = 'holm_decision <- function(p, alpha=0.05) {\n  m <- length(p)\n  ord <- order(p)\n  ps <- p[ord]\n  threshold <- alpha/(m-seq_len(m)+1)\n  reject_sorted <- logical(m)\n  for (i in seq_len(m)) {\n    if (ps[i] <= threshold[i]) reject_sorted[i] <- TRUE else break\n  }\n  reject <- logical(m); reject[ord] <- reject_sorted\n  data.frame(test=seq_len(m), p_value=p, reject=reject)\n}';
const HOLM_Q = HOLM.replace('alpha/(m-seq_len(m)+1)', 'alpha/(___)').replace('ps[i] <= threshold[i]', 'ps[i] ___ threshold[i]').replace('TRUE else break', 'TRUE else ___');
const P8R = 'p <- c(0.001, 0.004, 0.006, 0.011,\n       0.018, 0.041, 0.12, 0.48)';
const SCRIPT3 = [
  [-1, '# Déjà dans R : les 10 capteurs (p, alpha, m), les 12 lignes (p_binom)'],
  [1, '# 1. Ranger les p-valeurs'], [1, 'ord <- order(p); ps <- p[ord]'],
  [2, '# 2. Les seuils de Holm'], [2, 'i <- seq_along(ps); remaining <- m-i+1'], [2, 'seuil_Holm=alpha/remaining'],
  [3, '# 3. Pas à pas, jusqu\'au premier échec'], [3, 'threshold <- alpha/(m-seq_len(m)+1)'], [3, 'reject_sorted <- logical(m)'], [3, 'for (i in seq_len(m)) {'],
  [3, '  if (ps[i] <= threshold[i]) reject_sorted[i] <- TRUE else break'], [3, '}'], [3, 'reject <- logical(m); reject[ord] <- reject_sorted'],
  [5, '# 4. Les 12 lignes, en une ligne'], [5, 'Holm = p.adjust(p_binom, method = "holm")']
];
function panneau3(r) {
  const nb = [H.champ('Défauts sur 100 pièces', '9 9 3 3 4 4 5 4 5 15 16 19')];
  if (fait(r, 1)) nb.push(H.champ('10 capteurs : ord', '1, 2, …, 10 (déjà rangées)', neuf(r, 1)));
  if (fait(r, 2)) nb.push(H.champ('Seuils de Holm', '0,005 ; 0,00556 ; … ; 0,05', neuf(r, 2)));
  if (fait(r, 3)) nb.push(H.champ('Holm pas à pas', 'capteurs : 2 rejets ; exercice : 3 rejets', neuf(r, 3)));
  if (fait(r, 5)) nb.push(H.champ('p.adjust, « holm »', 'lignes 10, 11, 12', neuf(r, 5)));
  if (fait(r, 6)) nb.push(H.champ('Tests dépendants', 'Holm', neuf(r, 6)));
  return script(SCRIPT3, r) + H.env('data', 'Holm', '12 lignes de production', nb.join(''));
}

JEU.niveau('m10-n3', {
  panneauTitre: 'Ton script',
  large: true,
  r: { prelude: PRELUDE3 },
  description: 'Douze lignes de production : ranger les p-valeurs, monter un escalier de seuils, s\'arrêter au premier échec',
  astuce: 'Choisis le code dans les menus : il tourne pour de vrai dans R (▶ Exécuter, gratuit). Seul « Vérifier » compte. À droite, ton script se construit.',
  panneau: panneau3,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Une entreprise suit <b>12 lignes de production</b>. Sur chaque ligne, 100 pièces sont contrôlées ; le taux de défaut normal est p<sub>0</sub> = 5 %.
        <p>Pour chaque ligne j : H<sub>0j</sub> : p<sub>j</sub> = p<sub>0</sub> contre H<sub>1j</sub> : p<sub>j</sub> ≠ p<sub>0</sub>, par un test binomial exact. Les 12 p-valeurs sont déjà dans R : <code>p_binom</code>. Nombres de défauts : 9, 9, 3, 3, 4, 4, 5, 4, 5, 15, 16, 19.</p>
        <p>Ta mission : décider quelles lignes signaler, avec un FWER d'au plus 5 %, par la <b>procédure de Holm</b>. Tu l'apprends d'abord pas à pas sur les 10 capteurs du niveau précédent (<code>p</code>, <code>alpha</code>, <code>m</code>, aussi dans R), puis tu l'appliques aux 12 lignes en une ligne, avec <code>p.adjust</code>.</p>`,
      scene: (S) => sceneLignes(S, { alpha: true }) },

    { titre: 'Ranger les p-valeurs',
      cours: [
        { texte: '<p>Holm est une procédure <b>pas à pas</b> (<i>step-down</i>) : elle utilise les p-valeurs rangées de la plus petite à la plus grande, notées p<sub>(1)</sub> ≤ p<sub>(2)</sub> ≤ … ≤ p<sub>(m)</sub>.</p>'
            + '<p><code>order(p)</code> donne les <b>positions</b> des valeurs de p, de la plus petite à la plus grande ; <code>p[order(p)]</code> range donc les valeurs. Exemple sur les 12 lignes.</p>',
          faire: 'Range les 12 lignes.', action: { bascule: ['Dans l\'ordre des lignes', 'Rangées'] },
          apres: ['<p>Le numéro bleu au-dessus de chaque ligne est son rang : la ligne 12 a la plus petite p-valeur, puis la 11, puis la 10.</p>',
            '<p>Rangées : order(p) vaudrait 12, 11, 10, 1, 2, 3, 4, 5, 6, 8, 7, 9. On garde ces positions : elles serviront à retrouver qui est qui.</p>'],
          scene: (S, c) => c.choix === 1 ? S.dessine(`<g>${holmDessin(CFG12, 0, { sansSeuils: true, bas: 'les 12 p-valeurs rangées, avec leur ligne', cbas: BLEU })}</g>`) : sceneLignes(S, { rang: c.choix === 0 }) }
      ],
      q: { p: 'Range les p-valeurs des 10 capteurs : leurs positions dans <code>ord</code>, les valeurs rangées dans <code>ps</code>.', r: {
        depart: 'ord <- ___(p); ps <- p[___]\nord\nps',
        choix: [
          ['order', ['which', 'which attend une condition (TRUE / FALSE), pas des nombres : R répond par une erreur.'], ['sort', 'sort donne les valeurs rangées, pas leurs positions : p[0.0008] n\'a pas de sens (indice arrondi à 0), ps est vide.']],
          ['ord', ['-ord', 'Un indice négatif retire des éléments : p[-ord] retire les 10 capteurs, ps est vide.'], ['order', 'Sans parenthèses ni argument, order est la fonction elle-même, pas un résultat : R répond par une erreur.']]
        ],
        indices: ['La fonction qui donne les positions dans l\'ordre croissant : order.', 'On range p en l\'indiçant par ces positions.'],
        valeurs: ['ord', 'ps'],
        ex: 'ord vaut 1, 2, …, 10 : les p-valeurs des capteurs étaient déjà rangées, ps est identique à p. Sur les 12 lignes, ce ne serait pas le cas.' } },
      scene: (S, r) => r.repondu ? S.dessine(`<g>${holmDessin(CFG10, 0, { sansSeuils: true, bas: 'déjà rangées : ord = 1, 2, …, 10', cbas: BLEU })}</g>`) : S.dessine(`<g>${holmDessin(CFG10, 0, { sansSeuils: true })}</g>`) },

    { titre: 'Des seuils qui montent',
      cours: [
        { texte: H.def('Procédure de Holm :', 'à l\'étape i, on compare p<sub>(i)</sub> au seuil α / (m − i + 1). On commence donc par α / m, puis α / (m − 1), … jusqu\'à α. Dès qu\'une comparaison échoue, on s\'arrête : toutes les hypothèses restantes sont conservées.')
            + '<p>Exemple avec 8 tests (α = 0,05) : <code>seq_along(p)</code> donne les rangs 1, 2, …, 8 ; le nombre de tests restant à l\'étape i est m − i + 1.</p>',
          faire: 'Exécute.', action: { r: P8R + '\n\nalpha <- 0.05\nm <- length(p)\n\ndata.frame(\n  rang = seq_along(p),\n  p_value = p,\n  seuil_Holm = alpha / (m - seq_along(p) + 1)\n)' },
          apres: '<p>8, 7, …, 1 tests restants : les seuils montent de 0,05/8 = 0,00625 jusqu\'à 0,05. Le premier seuil est celui de Bonferroni ; les suivants sont moins sévères.</p>',
          scene: (S, c) => S.dessine(`<g>${holmDessin(CFG8, 0, { sansSeuils: !c.fait, seuilsVus: c.fait })}</g>`) }
      ],
      q: { p: 'Calcule les 10 seuils de Holm pour les capteurs.', r: {
        depart: 'ord <- order(p); ps <- p[ord]; i <- seq_along(ps); remaining <- m-___\ndata.frame(\n  rang=i, test=ord, p_ordonne=ps,\n  seuil_Holm=alpha/___\n)',
        choix: [
          ['i+1', ['i', 'Il manque + 1 : à la dernière étape, m − m = 0 et R donne Inf (division par 0). Les seuils sont aussi tous décalés.']],
          ['remaining', ['m', 'Un seuil constant α / m : c\'est Bonferroni, pas Holm.'], ['i', 'C\'est l\'escalier à l\'envers : α, α/2, … Le premier seuil doit être le plus sévère, α / m.']]
        ],
        indices: ['À l\'étape i, il reste m − i + 1 tests.', 'Le seuil de l\'étape i est α / (m − i + 1).'],
        ex: 'seuil_Holm = 0,05/10 = 0,005, puis 0,05/9 ≈ 0,00556, …, jusqu\'à 0,05 à la 10e étape.' } },
      scene: (S, r) => S.dessine(`<g>${holmDessin(CFG10, 0, r.repondu ? { seuilsVus: true } : { sansSeuils: true })}</g>`) },

    { titre: 'Pas à pas, jusqu\'au premier échec',
      cours: [
        { texte: '<p>Appliquons Holm aux 10 capteurs : chaque p-valeur rangée face à son seuil.</p>',
          faire: 'Lance les comparaisons.', action: { bouton: 'Comparer pas à pas' },
          apres: '<p>Étape 1 : 0,0008 ≤ 0,005 ; étape 2 : 0,004 ≤ 0,00556 : rejet. Étape 3 : 0,009 &gt; 0,00625 : <b>arrêt</b>. Les tests 3 à 10 sont conservés, sans même être comparés.</p>',
          scene: (S, c) => holmAnime(S, CFG10, c, { bas: 'arrêt à l\'étape 3 : 2 rejets' }) },
        { texte: '<p>En R, une fonction : <code>logical(m)</code> crée m fois FALSE ; <code>reject_sorted</code> note les rejets dans l\'ordre des p-valeurs rangées ; <code>break</code> fait <b>sortir de la boucle</b> dès le premier échec. Enfin <code>reject[ord] &lt;- reject_sorted</code> remet les décisions dans l\'ordre de départ : la i-ème p-valeur rangée est celle du test ord[i].</p>',
          faire: 'Exécute.', action: { r: HOLM + '\nholm_decision(p,alpha)$reject' },
          apres: '<p>TRUE, TRUE, puis FALSE : les capteurs 1 et 2, comme Bonferroni sur cette famille.</p>',
          scene: (S, c) => S.dessine(`<g>${holmDessin(CFG10, 11, { bas: c.fait ? 'reject : TRUE TRUE FALSE … : capteurs 1 et 2' : 'arrêt à l\'étape 3 : 2 rejets' })}</g>`) }
      ],
      q: { p: 'Exercice : applique Holm aux 8 p-valeurs 0,001 ; 0,004 ; 0,006 ; 0,011 ; 0,018 ; 0,041 ; 0,12 ; 0,48. Complète la fonction.', r: {
        depart: P8R + '\nalpha <- 0.05\n' + HOLM_Q + '\nholm_decision(p,alpha)$reject',
        choix: [
          ['m-seq_len(m)+1', ['m-seq_len(m)', 'Il manque + 1 : les seuils sont décalés (0,05/7, 0,05/6…) et le dernier vaut Inf. R rejette 4 tests au lieu de 3.'], ['seq_len(m)', 'C\'est l\'escalier à l\'envers : α, α/2, α/3… Le premier seuil doit être le plus sévère. R rejette 4 tests.']],
          ['<=', ['>=', 'On rejette quand la p-valeur est sous le seuil. Avec &gt;=, la 1re comparaison échoue : aucun rejet.'], ['==', 'Une p-valeur n\'est presque jamais exactement égale au seuil : la 1re comparaison échoue, aucun rejet.']],
          ['break', ['stop()', 'stop arrête tout avec une erreur : on veut seulement sortir de la boucle.']]
        ],
        indices: ['À l\'étape i, il reste m − i + 1 tests.', 'On rejette tant que ps[i] &lt;= threshold[i] ; au premier échec, on sort de la boucle.'],
        ex: 'Étapes 1 à 3 : 0,001 ≤ 0,05/8 ; 0,004 ≤ 0,05/7 ; 0,006 ≤ 0,05/6 : rejet. Étape 4 : 0,011 &gt; 0,05/5 = 0,01 : arrêt. Trois rejets.' } },
      scene: (S, r) => S.dessine(`<g>${holmDessin(CFG8, r.repondu ? 9 : 0, r.repondu ? { bas: 'arrêt à l\'étape 4 : 3 rejets' } : { seuilsVus: true })}</g>`) },

    { titre: 'Au moins aussi bien que Bonferroni',
      cours: [
        { texte: '<p>Comparons Holm et Bonferroni sur les 8 p-valeurs de l\'exercice.</p>',
          faire: 'Bascule entre les deux procédures.', action: { bascule: ['Bonferroni', 'Holm'] },
          apres: ['<p>Bonferroni compare toutes les p-valeurs au même seuil, α/m = 0,00625 : 3 rejets.</p>',
            '<p>Holm commence au même seuil, α/m, puis les seuils montent : ici aussi 3 rejets. Holm contrôle fortement le FWER au niveau α, <b>sans hypothèse d\'indépendance</b>, et elle est au moins aussi puissante que Bonferroni.</p>'],
          scene: (S, c) => bonfHolm(S, c.choix) }
      ],
      q: { p: 'Un test est rejeté par Bonferroni. Est-il forcément rejeté par Holm ?', colonne: true, o: [
        ['Oui : les tests rejetés par Bonferroni ont les plus petites p-valeurs, toutes ≤ α/m, et chaque seuil de Holm est ≥ α/m', true, 'Holm traite ces p-valeurs en premier, et chacune passe son seuil. Holm rejette donc tout ce que Bonferroni rejette, parfois davantage.'],
        ['Non : Holm s\'arrête au premier échec, elle peut s\'arrêter avant', false, 'Pour s\'arrêter avant, il faudrait qu\'une des premières p-valeurs dépasse son seuil, qui est ≥ α/m : impossible si elles sont toutes ≤ α/m.'],
        ['Non : les seuils de Holm sont plus petits que α/m', false, 'C\'est l\'inverse : le premier seuil de Holm vaut α/m, les suivants sont plus grands.']] },
      scene: (S) => bonfHolm(S, 1) },

    { titre: 'p.adjust',
      cours: [
        { texte: H.def('p-valeur ajustée :', 'on corrige la p-valeur elle-même, pour la comparer directement à α. Bonferroni : min(m p<sub>j</sub>, 1). Holm, sur les p-valeurs rangées : p<sub>(i)</sub><sup>adj</sup> = max<sub>j ≤ i</sub> min{(m − j + 1) p<sub>(j)</sub>, 1}.')
            + '<p>On rejette H<sub>0j</sub> si sa p-valeur ajustée est ≤ α. En R, <code>p.adjust(p, method = "holm")</code> fait le calcul, et renvoie les p-valeurs ajustées dans l\'ordre de p.</p>',
          faire: 'Exécute.', action: { r: P8R + '\n\nalpha <- 0.05\nm <- length(p)\n\ndata.frame(\n  rang = seq_along(p),\n  p_value = p,\n  seuil_Holm = alpha / (m - seq_along(p) + 1),\n  p_ajustee_Holm = p.adjust(p, method = "holm"),\n  rejet = p.adjust(p, method = "holm") <= alpha\n)' },
          apres: '<p>p-valeurs ajustées de Holm : 0,008 ; 0,028 ; 0,036 ; 0,055… Trois sont ≤ 0,05 : les mêmes 3 rejets que pas à pas. La 2e vaut max(8 × 0,001 ; 7 × 0,004) = 0,028.</p>',
          scene: (S, c) => rangees(S, { titre: 'les 8 p-valeurs de l\'exercice et leurs p-valeurs ajustées de Holm', nom: 'holm', p: P8T, noms: P8T.map((_, i) => `test ${i + 1}`), adj: c.fait ? ['0,008', '0,028', '0,036', '0,055', '0,072', '0,123', '0,24', '0,48'] : null, ok: c.fait ? (i => i < 3) : null, bas: c.fait ? '3 p-valeurs ajustées ≤ 0,05' : '' }) }
      ],
      q: { p: 'Les 12 lignes de production : ajoute la colonne des p-valeurs ajustées de Holm.', r: {
        depart: 'm <- 12\ndata.frame(\n  Ligne = seq_len(m),\n  Defauts = x,\n  p_value = p_binom,\n  Holm = p.adjust(___, method = ___)\n)',
        choix: [
          ['p_binom', ['p', 'p contient les 10 capteurs, pas les 12 lignes : les colonnes n\'ont pas la même longueur, R répond par une erreur.'], ['sort(p_binom)', 'Avec les p-valeurs déjà rangées, les résultats sortent dans l\'ordre des rangs, plus dans l\'ordre des lignes : la ligne 1 recevrait la p-valeur ajustée de la ligne 12.']],
          ['"holm"', ['"Holm"', 'R distingue majuscules et minuscules : « Holm » n\'est pas une méthode connue, R répond par une erreur.'], ['"bonferroni"', 'Ce sont les p-valeurs ajustées de Bonferroni (ligne 10 : 0,0016 au lieu de 0,0014) : pas Holm.']]
        ],
        indices: ['p.adjust prend les p-valeurs des lignes, dans l\'ordre des lignes.', 'method = "holm", en minuscules.'],
        ex: 'Holm vaut 0,0014 ; 0,00041 ; 6·10⁻⁶ pour les lignes 10 à 12 (≤ 0,05), et 0,90 ou 1 pour les autres : on signale les lignes 10, 11 et 12.' } },
      scene: (S, r) => rangees(S, { titre: 'les 12 lignes : p-valeurs et p-valeurs ajustées de Holm', nom: 'Holm', p: PLT, noms: PLT.map((_, i) => `L${i + 1}`), t: 12, adj: r.repondu ? HADJ : null, ok: r.repondu ? (i => i >= 9) : null, bas: r.repondu ? 'signaler les lignes 10, 11 et 12' : '' }) },

    { titre: 'Choisir sa correction',
      cours: [
        { texte: H.def('Holm–Šidák :', 'la version pas à pas de Dunn–Šidák. À l\'étape i, le seuil est 1 − (1 − α)<sup>1/(m − i + 1)</sup>. Dès le premier non-rejet, on s\'arrête. Sous indépendance, elle est un peu moins conservatrice que Holm.')
            + '<p>Une simulation (20 tests, dont 3 vraies anomalies) donne la proportion moyenne d\'anomalies détectées : sans correction 0,795 (mais FWER 0,585), Bonferroni 0,414, Dunn–Šidák 0,417, Holm 0,419, Holm–Šidák 0,421.</p>',
          faire: 'Passe en revue les quatre procédures.', action: { bascule: ['Bonferroni', 'Dunn–Šidák', 'Holm', 'Holm–Šidák'] },
          apres: ['<p>Simultanée : un seul seuil α/m. Valide sous dépendance quelconque.</p>', '<p>Simultanée : un seuil un peu plus grand, garanti sous indépendance seulement.</p>',
            '<p>Pas à pas : seuils α/(m − i + 1). Valide sous dépendance quelconque, au moins aussi puissante que Bonferroni.</p>', '<p>Pas à pas, version Dunn–Šidák : la plus puissante des quatre, mais garantie sous indépendance seulement.</p>'],
          scene: (S, c) => tableMeth(S, c.choix) }
      ],
      q: { p: 'Les 12 lignes partagent les mêmes machines : leurs tests sont <b>dépendants</b>. Tu veux garantir un FWER d\'au plus 5 % avec le plus de détections possible. Quelle procédure ?', colonne: true, o: [
        ['Holm', true, 'Même garantie que Bonferroni sous dépendance quelconque, et elle rejette au moins autant : c\'est souvent le meilleur choix.'],
        ['Holm–Šidák', false, 'Un peu plus puissante, mais sa garantie suppose des tests indépendants : pas ici.'],
        ['Bonferroni', false, 'Valide sous dépendance, mais Holm rejette au moins autant, avec la même garantie.']] },
      scene: (S, r) => tableMeth(S, r.repondu ? 2 : null) },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Les lignes 10, 11 et 12 sont à signaler, avec un risque global d\'au plus 5 % de fausse alerte.'
        + H.cle('<b>Holm</b> : <code>ord &lt;- order(p)</code> ; <code>ps &lt;- p[ord]</code> ; <code>threshold &lt;- alpha/(m-seq_len(m)+1)</code> ; '
          + 'une boucle <code>if (ps[i] &lt;= threshold[i]) reject_sorted[i] &lt;- TRUE else break</code> ; puis <code>reject[ord] &lt;- reject_sorted</code>. '
          + 'En une ligne : <code>p.adjust(p_binom, method = "holm")</code>, à comparer à α. Holm est valide sans indépendance et au moins aussi puissante que Bonferroni.'),
      scene: (S) => S.dessine(`<g>${holmDessin(CFG12, 13, { bas: 'signaler les lignes 10, 11 et 12' })}</g>`) }
  ]
});

})();
