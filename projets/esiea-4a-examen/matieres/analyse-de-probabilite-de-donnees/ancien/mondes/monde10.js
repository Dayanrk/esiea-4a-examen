/* Monde 10 · L'examen — tout le cours, sur les énoncés du prof : de la question au test, à l'appel R, à la sortie et à la conclusion.
   Niveaux : m10-n1 (Quel test choisir ?), m10-n2 (Exercices gaussiens), m10-n3 (Exercices sur les tableaux), m10-n4 (Examen blanc).
   Sources : APD_S7_ExercicesTestAdeGaus_R (1).ipynb (exercices 1, 2, 3 et 5, avec leurs données),
   APD_S8_Association_variables_qualitatives (1).ipynb (cas 1 à 4, souris, yeux et cheveux), APD_S8_Tests_multiples (exercice 2,
   p.adjust), APD_S6b (Student à un échantillon), session6 (Shapiro–Wilk), session4 (réseau bayésien du diabète) ; figure
   cours/fig/c5-arbre-decision.html et synthèses des pages 4 à 7 du projet campus analyse-de-probabilite-de-donnees.
   Toutes les sorties R affichées ont été exécutées avec Rscript (R 4.6.1), sauf TeachingDemos::sigma.test (package absent :
   sortie recopiée du notebook, contrôlée en R de base : même statistique, même p-valeur, même intervalle) et querygrain
   (gRain absent : P(D = OUI) = 0,5026498 du notebook, recalculée en R de base à partir des tables de bn.fit).
   Écarts relevés dans les notebooks : S7 exercice 5 annonce « deux échantillons de taille 10 » alors que les vecteurs en ont 40 ;
   S8 association cas 3 écrit H1 « indépendants » au lieu de « associés » ; les sorties S8 affichent « data: exo41 » et
   « data: exo47 » (autre nom de variable lors de l'exécution) ; S8 association : fisher.test sans simulation échoue sur le
   tableau yeux × cheveux (FEXACT error 6), d'où simulate.p.value = TRUE. */
(() => {
const { D, H } = JEU;
const esc = APD.esc;

/* =====================================================================
   Aides communes aux quatre niveaux : copie d'examen, arbre de décision, console, courbes, jauge, tableaux, panneau « Ta copie ».
   ===================================================================== */
const ENCRE = '#1b2440', BLEU = '#2554c7', VERT = '#157347', ROUGE = '#b42318', ORANGE = '#b45309', JAUNE = '#f59e0b', PALE = '#c3cde0', GRIS = '#55607a';
const T = (x, y, t, o = '') => D.txt(x, y, t, o);
const gras = t => `<tspan font-weight="800">${t}</tspan>`;
const cod = t => `<tspan ${D.MONO} font-size="13.5" font-weight="700" fill="${BLEU}">${t}</tspan>`;

/* une suite de dessins qui s'enrichit : dessin(k) pour k = 0…n, un pas toutes les ms si anim */
async function progressif(S, anim, n, dessin, ms = 320) {
  let g = S.dessine(`<g>${dessin(anim ? 0 : n)}</g>`);
  if (!anim) return g;
  for (let k = 1; k <= n; k++) { await S.pause(ms); g.remove(); g = S.dessine(`<g>${dessin(k)}</g>`); }
  return g;
}

/* --- copie d'examen : feuille lignée, marge rouge ; lignes = chaînes SVG (tspans permis) --- */
function copie({ x = 20, y = 14, w = 480, titre = '', sous = '', lignes = [], lh = 25, taille = 14.5, hl = [] } = {}) {
  const h = 58 + lignes.length * lh + 8;
  let s = `<g><rect x="${x + 5}" y="${y + 6}" width="${w}" height="${h}" rx="6" fill="${ENCRE}" opacity=".10"/>`
    + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#fffdf5" stroke="#d9cfae" stroke-width="1.5"/>`
    + `<path d="M${x + 36} ${y + 4}V${y + h - 4}" stroke="#f3a3a3" stroke-width="1.5"/>`;
  lignes.forEach((_, i) => { s += `<path d="M${x + 4} ${y + 65 + i * lh}H${x + w - 4}" stroke="#dbe6f5" stroke-width="1"/>`; });
  hl.forEach(i => { s += `<rect x="${x + 40}" y="${y + 58 + i * lh - taille - 1}" width="${w - 50}" height="${taille + 9}" rx="4" fill="#ffd84d" opacity=".45"/>`; });
  s += T(x + 46, y + 32, titre, `font-size="17" font-weight="800" fill="${ENCRE}" text-anchor="start"`)
    + (sous ? T(x + w - 12, y + 32, sous, `font-size="12" font-weight="700" fill="${GRIS}" text-anchor="end"`) : '');
  lignes.forEach((l, i) => { s += `<text x="${x + 46}" y="${y + 58 + i * lh}" font-size="${taille}" fill="${ENCRE}" xml:space="preserve">${l}</text>`; });
  return s + '</g>';
}

/* --- les 7 temps de la méthode, en colonne --- */
const METHODE = ['Hypothèses H₀, H₁ et le sens', 'Choix du test', 'Conditions d\'application', 'Appel R', 'Lecture de la sortie', 'Décision au risque α', 'Conclusion rédigée'];
function methode({ x = 540, y = 26, w = 330, vus = 7, ici = -1 } = {}) {
  return METHODE.map((t, i) => {
    const yy = y + i * 50, on = i < vus, c = i === ici ? JAUNE : ENCRE;
    return `<g opacity="${on ? 1 : .3}"><rect x="${x}" y="${yy}" width="${w}" height="40" rx="12" fill="${i === ici ? '#fff3c4' : '#fff'}" stroke="${c}" stroke-width="${i === ici ? 3.5 : 2}"/>`
      + `<circle cx="${x + 22}" cy="${yy + 20}" r="13" fill="${ENCRE}"/>` + T(x + 22, yy + 25, i + 1, 'font-size="14" font-weight="800" fill="#fff"')
      + T(x + 46, yy + 26, t, `font-size="15" font-weight="700" fill="${ENCRE}" text-anchor="start"`)
      + (i < 6 ? `<path d="M${x + 22} ${yy + 40}v10" stroke="${PALE}" stroke-width="2"/>` : '') + '</g>';
  }).join('');
}

/* --- l'arbre de décision des tests (figure c5-arbre-decision + tableaux du cours 6 + p.adjust) --- */
const NOEUDS = {
  E: [52, 200, 'Énoncé'], quanti: [165, 112, 'quantitatif'], quali: [165, 318, 'qualitatif'],
  p1: [282, 58, '1 population'], p2: [282, 200, '2 populations'],
  moy: [420, 40, 'moyenne'], vari: [420, 120, 'variance'], moy2: [420, 240, 'moyennes'], eff: [420, 325, 'effectifs ?']
};
const FEUILLES = {
  f1: [22, 'σ connu', 'pnorm(z), qnorm(p)'], f2: [58, 'σ inconnu', 't.test(x, mu = m0)'],
  f3: [102, 'm connue', 'pchisq(Q, n)'], f4: [138, 'm inconnue', 'pchisq(Q, n - 1), sigma.test'],
  f5: [182, 'les variances', 'var.test(x1, x2)'], f6: [222, 'var. égales', 't.test(x1, x2, var.equal = TRUE)'],
  f7: [258, 'var. différentes', 't.test(x1, x2)    # Welch'], f8: [305, 'n ≥ 50, c ≥ 5', 'chisq.test(tab)'], f9: [345, 'sinon', 'fisher.test(tab)']
};
const ARETES = [['E', 'quanti'], ['E', 'quali'], ['quanti', 'p1'], ['quanti', 'p2'], ['p1', 'moy'], ['p1', 'vari'], ['moy', 'f1'], ['moy', 'f2'],
  ['vari', 'f3'], ['vari', 'f4'], ['p2', 'f5'], ['p2', 'moy2'], ['moy2', 'f6'], ['moy2', 'f7'], ['quali', 'eff'], ['eff', 'f8'], ['eff', 'f9']];
const LARG = t => t.length * 7.4 + 24, FX = 495, FW = 395;
const posA = id => NOEUDS[id] || [FX, FEUILLES[id][0]];
function arbre({ chemin = [], cle = false, shapiro = false, padjust = false } = {}) {
  const on = new Set(chemin);
  let s = `<path d="M350 30V270" stroke="${shapiro ? JAUNE : PALE}" stroke-width="${shapiro ? 4 : 2}" stroke-dasharray="6 6"/>`
    + T(350, 20, 'shapiro.test : normalité ?', `font-size="12.5" font-weight="800" fill="${shapiro ? ORANGE : GRIS}"`);
  ARETES.forEach(([a, b]) => {
    const [x1, y1] = posA(a), [x2, y2] = posA(b);
    const xa = x1 + LARG(NOEUDS[a][2]) / 2, xb = NOEUDS[b] ? x2 - LARG(NOEUDS[b][2]) / 2 : x2, mx = (xa + xb) / 2, lit = on.has(a) && on.has(b);
    s += `<path d="M${xa} ${y1}C${mx} ${y1} ${mx} ${y2} ${xb} ${y2}" fill="none" stroke="${lit ? JAUNE : PALE}" stroke-width="${lit ? 5 : 2.5}" stroke-linecap="round"/>`;
  });
  Object.entries(NOEUDS).forEach(([id, [x, y, t]]) => {
    const w = LARG(t), lit = on.has(id);
    s += `<g ${cle ? `data-k="n-${id}"` : ''}><rect class="cadre" x="${x - w / 2}" y="${y - 15}" width="${w}" height="30" rx="15" fill="${lit ? '#fff3c4' : '#f4f7fc'}" stroke="${lit ? ENCRE : PALE}" stroke-width="${lit ? 2.5 : 2}"/>`
      + T(x, y + 5, t, `font-size="13.5" font-weight="800" fill="${lit ? ENCRE : GRIS}"`) + '</g>';
  });
  Object.entries(FEUILLES).forEach(([id, [y, lab, c]]) => {
    const lit = on.has(id);
    s += `<g ${cle ? `data-k="${id}"` : ''}><rect class="cadre" x="${FX}" y="${y - 15}" width="${FW}" height="30" rx="8" fill="${lit ? '#e3f6ec' : '#fff'}" stroke="${lit ? VERT : PALE}" stroke-width="${lit ? 2.5 : 1.5}"/>`
      + T(FX + 10, y + 5, lab, `font-size="12.5" font-weight="800" fill="${lit ? VERT : GRIS}" text-anchor="start"`)
      + T(FX + 132, y + 5, esc(c), `font-size="13" font-weight="700" fill="${lit ? ENCRE : '#7c89a8'}" text-anchor="start" xml:space="preserve" ${D.MONO}`) + '</g>';
  });
  s += `<rect x="190" y="370" width="700" height="26" rx="8" fill="${padjust ? '#fff3c4' : '#f4f7fc'}" stroke="${padjust ? JAUNE : PALE}" stroke-width="2"/>`
    + T(200, 388, 'plusieurs tests à la fois :', `font-size="12.5" font-weight="800" fill="${GRIS}" text-anchor="start"`)
    + T(372, 388, esc('p.adjust(p, method = "holm")'), `font-size="13" font-weight="700" fill="${padjust ? ENCRE : '#7c89a8'}" text-anchor="start" ${D.MONO}`);
  return s;
}
/* allume le chemin pas à pas, à partir du nœud n° depuis */
function arbreAnime(S, o, anim, depuis = 0) {
  const c = o.chemin || [], n = Math.max(0, c.length - depuis);
  return progressif(S, anim && n > 0, n, k => arbre({ ...o, chemin: c.slice(0, depuis + k) }), 380);
}

/* --- console R : lignes = code (préfixé « > ») puis sortie (tabulations → espaces) --- */
const cons = (code, sortie = [], vides = true) => [...[].concat(code).map(c => '> ' + c), ...sortie.map(l => l.replace(/\t/g, '    ')).filter(l => vides || l.trim() !== '')];
/* comme APD.taper, mais seules les lignes à partir de « depuis » s'écrivent une à une */
async function taper(S, cfg, anim, depuis = 0) {
  if (!anim) return S.dessine(APD.console(cfg));
  const g = S.dessine(APD.console({ ...cfg, vus: depuis }));
  for (const t of [...g.querySelectorAll('.apd-l')].slice(depuis)) { await S.pause(/^[>+] /.test(t.textContent) ? 380 : 140); t.setAttribute('opacity', 1); }
  return g;
}
/* surligne dans la console le premier passage qui contient sous (cliquable si k) */
function surligne(cfg, sous, { k = '', couleur = JAUNE } = {}) {
  const li = cfg.lignes.findIndex(l => l.includes(sous)); if (li < 0) return '';
  const cw = (cfg.taille || 14) * 0.602, col = cfg.lignes[li].indexOf(sous);
  return `<g ${k ? `data-k="${k}"` : ''}><rect class="cadre" x="${cfg.x + 14 + col * cw - 3}" y="${cfg.y + 50 + li * 21 - 16}" width="${sous.length * cw + 6}" height="21" rx="4" fill="${couleur}" fill-opacity=".25" stroke="${couleur}" stroke-width="2"/></g>`;
}

/* --- courbe d'une loi sous H0 : région critique (rouge), p-valeur (bleu), statistique observée --- */
const maxi = (f, de, a) => { let m = 0; for (let i = 1; i < 200; i++) { const v = f(de + (a - de) * i / 200); if (Number.isFinite(v) && v > m) m = v; } return m * 1.08; };
function densite({ f, de, a, grad, titre = '', x = 60, y = 190, w = 560, h = 160, rc = [], pv = [], obs = null, lab = '', note = '' }) {
  const R = APD.repere({ x, y, w, h, de, a, ymax: maxi(f, de, a), grad, titre });
  let s = R.svg;
  rc.forEach(([u, v, k]) => { s += `<g ${k ? `data-k="${k}"` : ''}><path class="cadre" d="${R.aireD(f, u, v)}" fill="${ROUGE}" fill-opacity=".28" stroke="none"/></g>`; });
  pv.forEach(([u, v]) => { s += `<path d="${R.aireD(f, u, v)}" fill="${BLEU}" fill-opacity=".55"/>`; });
  s += R.courbe(f);
  if (obs != null) s += R.marque(Math.min(Math.max(obs, de), a), { label: lab, couleur: ENCRE, pointille: false, ep: 3, haut: h * 0.82 });
  if (note) s += T(x + w / 2, y - 14, note, `font-size="13" font-weight="700" fill="${GRIS}"`);
  return s;
}
const dt = k => z => APD.loi.dt(z, k), dchi = k => z => APD.loi.dchisq(z, k), dF = (a, b) => z => APD.loi.df(z, a, b);

/* --- jauge : p-valeur(s) contre α (zone rouge à gauche de α, zone verte au-delà) --- */
function jauge({ x = 530, y = 200, w = 340, alpha = 0.05, pts = [], titre = 'La p-valeur comparée à α' } = {}) {
  const cut = x + w * 0.35, X = p => p <= alpha ? x + p / alpha * (cut - x) : cut + (p - alpha) / (1 - alpha) * (x + w - cut);
  let s = T(x + w / 2, y - 70, titre, `font-size="15" font-weight="800" fill="${ENCRE}"`)
    + `<rect x="${x}" y="${y - 14}" width="${cut - x}" height="28" fill="#fdebea" stroke="${ROUGE}" stroke-width="1.5"/><rect x="${cut}" y="${y - 14}" width="${x + w - cut}" height="28" fill="#e3f6ec" stroke="${VERT}" stroke-width="1.5"/>`
    + T((x + cut) / 2, y + 36, 'p &lt; α : rejet de H₀', `font-size="12.5" font-weight="800" fill="${ROUGE}"`)
    + T((cut + x + w) / 2, y + 36, 'p ≥ α : H₀ conservée', `font-size="12.5" font-weight="800" fill="${VERT}"`)
    + T(x, y + 56, '0', `font-size="13" fill="${GRIS}"`) + T(cut, y + 56, `α = ${APD.num(alpha)}`, `font-size="13" font-weight="800" fill="${ENCRE}"`) + T(x + w, y + 56, '1', `font-size="13" fill="${GRIS}"`);
  pts.forEach(([p, lab], i) => { const xx = X(p); s += `<path d="M${xx} ${y - 18 - i * 22}V${y + 14}" stroke="${ENCRE}" stroke-width="2.5"/><circle cx="${xx}" cy="${y}" r="6" fill="${ENCRE}"/>` + T(xx, y - 24 - i * 22, lab, `font-size="13" font-weight="800" fill="${ENCRE}"`); });
  return s;
}

/* --- les trois sens de H1 : trois petites courbes, région critique en rouge --- */
function sens({ y = 40, choisi = null, cle = false } = {}) {
  const P = [['less', 'H₁ : « &lt; »', 'alternative = "less"', [[-4, -1.64]]], ['two', 'H₁ : « ≠ »', 'alternative = "two.sided"', [[-4, -1.96], [1.96, 4]]], ['greater', 'H₁ : « &gt; »', 'alternative = "greater"', [[1.64, 4]]]];
  const f = z => APD.loi.dnorm(z);
  return P.map(([k, t, c, zones], i) => {
    const x0 = 30 + i * 290, R = APD.repere({ x: x0 + 15, y: y + 44, w: 230, h: 90, de: -4, a: 4, ymax: 0.42 }), on = choisi === k;
    return `<g ${cle ? `data-k="${k}"` : ''}><rect class="cadre" x="${x0}" y="${y}" width="260" height="186" rx="16" fill="${on ? '#fff3c4' : '#fff'}" stroke="${on ? JAUNE : PALE}" stroke-width="${on ? 3.5 : 2}"/>`
      + T(x0 + 130, y + 28, t, `font-size="17" font-weight="800" fill="${ENCRE}"`)
      + R.svg + zones.map(([u, v]) => R.aire(f, u, v, { couleur: ROUGE, opacite: .45 })).join('') + R.courbe(f)
      + T(x0 + 130, y + 168, esc(c), `font-size="13.5" font-weight="700" fill="${BLEU}" ${D.MONO}`) + '</g>';
  }).join('');
}

/* --- tableau de contingence : vals[i][j], sous(i, j) : petite ligne (effectif théorique…), fond(i, j), k(i, j) --- */
function grille({ x = 40, y = 20, lignes, cols, vals, cw = 110, ch = 40, rw = 100, fond, sous, k, titre = '' }) {
  let s = titre ? T(x, y + 14, titre, `font-size="14" font-weight="800" fill="${GRIS}" text-anchor="start"`) : '';
  cols.forEach((c, j) => { s += T(x + rw + j * cw + cw / 2, y + 26, c, `font-size="14" font-weight="800" fill="${ENCRE}"`); });
  lignes.forEach((l, i) => {
    const yy = y + 34 + i * ch;
    s += T(x + rw - 10, yy + ch / 2 + 5, l, `font-size="14" font-weight="800" fill="${ENCRE}" text-anchor="end"`);
    cols.forEach((_, j) => {
      const xx = x + rw + j * cw, v = vals[i][j], d = sous ? sous(i, j) : '';
      s += `<g ${k ? `data-k="${k(i, j)}"` : ''}><rect class="cadre" x="${xx + 2}" y="${yy + 2}" width="${cw - 4}" height="${ch - 4}" rx="6" fill="${fond ? fond(i, j) : '#fff'}" stroke="${PALE}" stroke-width="1.5"/>`
        + (v !== '' ? T(xx + cw / 2, yy + (d ? ch / 2 + 1 : ch / 2 + 6), v, `font-size="16" font-weight="800" fill="${ENCRE}" ${D.MONO}`) : '')
        + (d ? T(xx + cw / 2, yy + ch / 2 + 15, d, `font-size="12" font-weight="700" fill="${GRIS}"`) : '') + '</g>';
    });
  });
  return s;
}

/* --- diagramme en barres de p-valeurs : séries côte à côte, ligne α, escalier de seuils facultatif --- */
function barres({ x = 70, y = 50, w = 780, h = 250, max = 0.25, series = [], seuil = 0.05, escalier = null, noms = [] }) {
  const n = series[0].vals.length, pas = w / n, bw = pas * 0.72 / series.length, Y = v => y + h - Math.min(v, max) / max * h;
  let s = `<path d="M${x} ${y + h}H${x + w}" stroke="${GRIS}" stroke-width="2"/><path d="M${x} ${y - 6}V${y + h}" stroke="${GRIS}" stroke-width="2"/>`;
  [0, max / 2, max].forEach(v => { s += T(x - 8, Y(v) + 5, APD.num(v), `font-size="12.5" fill="${GRIS}" text-anchor="end"`); });
  series.forEach((se, j) => se.vals.forEach((v, i) => {
    const bx = x + i * pas + pas * 0.14 + j * bw, by = Y(v), ok = v < seuil;
    s += `<rect x="${bx}" y="${by}" width="${bw - 2}" height="${y + h - by}" rx="2" fill="${se.c(ok)}"/>` + (v > max ? T(bx + bw / 2, y - 8, '↑', `font-size="14" font-weight="800" fill="${GRIS}"`) : '');
  }));
  if (escalier) escalier.forEach((v, i) => { s += `<path d="M${x + i * pas} ${Y(v)}h${pas}" stroke="${ORANGE}" stroke-width="3"/>`; });
  s += `<path d="M${x} ${Y(seuil)}H${x + w}" stroke="${ROUGE}" stroke-width="2.5" stroke-dasharray="7 5"/>` + T(x + w + 4, Y(seuil) + 5, `α = ${APD.num(seuil)}`, `font-size="13" font-weight="800" fill="${ROUGE}" text-anchor="start"`);
  noms.forEach((t, i) => { s += T(x + i * pas + pas / 2, y + h + 20, t, `font-size="12.5" font-weight="700" fill="${GRIS}"`); });
  return s;
}

/* --- carte de formule (un cadre, des lignes centrées) --- */
const carte = (x, y, w, lignes, { c = ENCRE, fond = '#fff', taille = 17 } = {}) => `<g><rect x="${x}" y="${y}" width="${w}" height="${26 + lignes.length * (taille + 12)}" rx="14" fill="${fond}" stroke="${c}" stroke-width="2.5"/>`
  + lignes.map((l, i) => T(x + w / 2, y + 22 + taille * 0.4 + i * (taille + 12) + 6, l, `font-size="${taille}" font-weight="800" fill="${c}"`)).join('') + '</g>';

/* --- panneau « Ta copie » : un champ [étape, nom, valeur] apparaît quand l'étape est faite (0 : dès le début) --- */
function panneauCopie(blocs, etapes, vide) {
  return r => {
    const fait = k => k === 0 || r.i > k || (r.i === k && (r.repondu || !etapes[k].q));
    const h = blocs.map(b => {
      const c = b.champs.filter(([k]) => fait(k)).map(([k, n, v]) => H.champ(n, v, r.i === k && k > 0 ? 'new' : '')).join('');
      return c ? H.env(b.type, b.titre, b.sous || '', c) : '';
    }).join('');
    return h + (r.i < 2 && vide ? H.vide(vide) : '');
  };
}
const tampon = (x, y, rejet, t) => APD.tampon(x, y, t || (rejet ? 'H₀ REJETÉE' : 'H₀ CONSERVÉE'), rejet ? ROUGE : VERT);
async function poserTampon(S, r, x, y, rejet, t) { if (!r.repondu) return; const g = S.dessine(tampon(x, y, rejet, t)); if (r.anim) await S.apparait(g, 400); }

/* =====================================================================
   Sorties R (exécutées avec Rscript, R 4.6.1 ; sigma.test : sortie du notebook S7, package absent)
   ===================================================================== */
const SH_EXO1 = ['', '\tShapiro-Wilk normality test', '', 'data:  exo1', 'W = 0.95314, p-value = 0.1414'];
const T1_GT = ['', '\tOne Sample t-test', '', 'data:  x', 't = 2.1291, df = 29, p-value = 0.02093', 'alternative hypothesis: true mean is greater than 10',
  '95 percent confidence interval:', ' 10.14337      Inf', 'sample estimates:', 'mean of x ', ' 10.70986 '];
const SH_X5 = ['', '\tShapiro-Wilk normality test', '', 'data:  x_exo5', 'W = 0.95726, p-value = 0.1349'];
const SH_Y5 = ['', '\tShapiro-Wilk normality test', '', 'data:  y_exo5', 'W = 0.97637, p-value = 0.5572'];
const VT5 = ['', '\tF test to compare two variances', '', 'data:  x_exo5 and y_exo5', 'F = 0.45939, num df = 39, denom df = 39, p-value = 0.01712',
  'alternative hypothesis: true ratio of variances is not equal to 1', '95 percent confidence interval:', ' 0.2429734 0.8685857', 'sample estimates:', 'ratio of variances ', '         0.4593944 '];
const TT5 = ['', '\tWelch Two Sample t-test', '', 'data:  x_exo5 and y_exo5', 't = 2.5664, df = 68.588, p-value = 0.01246',
  'alternative hypothesis: true difference in means is not equal to 0', '95 percent confidence interval:', ' 0.134344 1.072706', 'sample estimates:', 'mean of x mean of y ', ' 14.78480  14.18127 '];
const VT3 = ['', '\tF test to compare two variances', '', 'data:  fil_A and fil_B', 'F = 2.3976, num df = 39, denom df = 32, p-value = 0.006387',
  'alternative hypothesis: true ratio of variances is greater than 1', '90 percent confidence interval:', ' 1.537891      Inf', 'sample estimates:', 'ratio of variances ', '          2.397633 '];
const CH1 = ['', '\tPearson\'s Chi-squared test', '', 'data:  exo1', 'X-squared = 28.491, df = 2, p-value = 6.505e-07'];
const EXP1 = ['        Faible Importante', 'Court 441.7778   55.22222', 'Moyen 355.5556   44.44444', 'Long  402.6667   50.33333'];
const STD1 = ['      Faible Importante', 'Court   5.07      -5.07', 'Moyen  -1.05       1.05', 'Long   -4.16       4.16'];
const CH2 = ['', '\tPearson\'s Chi-squared test', '', 'data:  exo2', 'X-squared = 0.66194, df = 2, p-value = 0.7182'];
const FYC = ['', '\tFisher\'s Exact Test for Count Data with simulated p-value (based on', '\t5e+05 replicates)', '', 'data:  tab_yeux_cheveux', 'p-value = 0.000168', 'alternative hypothesis: two.sided'];
const SH2 = ['', '\tShapiro-Wilk normality test', '', 'data:  data_exo2', 'W = 0.98654, p-value = 0.9562'];
const SIG2 = ['', '\tOne sample Chi-squared test for variance', '', 'data:  data_exo2', 'X-squared = 11.223, df = 30, p-value = 0.001461',
  'alternative hypothesis: true variance is not equal to 4', '95 percent confidence interval:', ' 0.9555582 2.6735757', 'sample estimates:', 'var of data_exo2 ', '         1.49638 '];

/* =====================================================================
   Niveau 1 · Quel test choisir ? — la méthode en 7 temps (S7, S8 association), l'arbre de décision (figure c5, synthèses
   des pages 4 à 7), Shapiro–Wilk, le sens de H1 (alternative), t.test à un échantillon (S6b), lire une sortie,
   khi-deux ou Fisher, p.adjust. Énoncés : S7 exercices 1, 3 et 5 ; S8 association cas 1 et yeux × cheveux ; S8 tests multiples.
   ===================================================================== */
const COPIE1 = { titre: 'Examen d\'APD · trois énoncés', sous: 'S7 · S8', lignes: [
  `${gras('Ex. 1')}  Teneur en sel de deux fils de production A et B :`,
  'la variance du fil A est-elle plus grande ? (α = 10 %)', '',
  `${gras('Ex. 2')}  Rang (court, moyen, long) et dispersion (faible,`,
  'importante) de 1 350 pièces : sont-ils liés ? (α = 5 %)', '',
  `${gras('Ex. 3')}  Deux échantillons indépendants de 40 mesures :`,
  'leurs moyennes sont-elles égales ? (α = 5 %)'] };
const P10 = [0.0008, 0.004, 0.009, 0.013, 0.021, 0.031, 0.044, 0.071, 0.18, 0.62];
const HOLM10 = [0.008, 0.036, 0.072, 0.091, 0.126, 0.155, 0.176, 0.213, 0.36, 0.62];
const CFG_T1 = { x: 20, y: 30, w: 500, lignes: cons('t.test(x, mu = 10, alternative = "greater")', T1_GT) };

const E1 = [
  { titre: 'La mission', anim: true,
    texte: `À l'examen, chaque exercice tient en quelques lignes : <b>des données et une question</b>. Il faut trouver le bon test, écrire l'appel R, lire la sortie et conclure.
      <p>Les mondes 3 à 7 t'ont appris les tests un par un. Ici, on part de l'<b>énoncé</b>. Ta mission : reconnaître, pour chaque question, le test et sa fonction R, grâce à un <b>arbre de décision</b>.
      Les trois énoncés de la copie sont des exercices du prof.</p>`,
    async scene(S, r) { S.dessine(copie({ ...COPIE1, y: 50 })); await progressif(S, r.anim, 7, k => methode({ vus: k })); } },

  { titre: 'La méthode d\'un exercice', source: 'S7 · démarche ; S8 association · rédaction type',
    texte: 'Tous les exercices du prof se rédigent avec le même plan, en 7 temps.',
    lecon: `<ol><li><b>Hypothèses</b> : écrire H₀ et H₁, et le <b>sens</b> de H₁ (≠, &lt; ou &gt;).</li>
      <li><b>Choix du test</b> : quel paramètre (moyenne, variance, lien entre deux variables) ? Combien de populations ?</li>
      <li><b>Conditions</b> : normalité de chaque échantillon (shapiro.test) pour un test gaussien ; effectifs pour un khi-deux.</li>
      <li><b>Appel R</b> de la fonction de test.</li>
      <li><b>Lecture de la sortie</b> : statistique, degrés de liberté, p-valeur.</li>
      <li><b>Décision</b> : p-valeur &lt; α → on rejette H₀ ; sinon on la conserve.</li>
      <li><b>Conclusion</b> en une phrase, avec le risque : α si l'on rejette, β (à évaluer) si l'on conserve.</li></ol>`,
    q: { p: 'Pourquoi écrit-on H₁ et son sens avant de lancer le test ?', colonne: true, o: [
      ['Le sens se décide avant de voir les données : le choisir après fausserait la p-valeur', true, 'Choisir le sens après avoir vu de quel côté tombent les données divise la p-valeur par deux sans justification (cours 5). Les hypothèses viennent de la question, pas du résultat.'],
      ['Parce que R refuse de lancer un test sans H₀ écrite', false, 'R ne lit pas H₀ en toutes lettres : il reçoit des arguments (mu, alternative…). C\'est une règle de méthode : les hypothèses se fixent avant les données.'],
      ['Ce n\'est pas utile : on lit la sortie, puis on garde l\'hypothèse qui arrange', false, 'C\'est exactement le piège. Si l\'on adapte H₁ au résultat, le risque α annoncé ne veut plus rien dire.']] },
    scene(S) { S.dessine(copie({ ...COPIE1, y: 50 })); S.dessine(methode({ vus: 7, ici: 0 })); } },

  { titre: 'Mesures ou catégories ?', source: 'S8 association · partie 1 ; S6b · synthèse',
    texte: 'Première question de l\'arbre : de quelle nature sont les données ?',
    lecon: H.def('Quantitatif :', 'des <b>mesures</b> (teneurs, résistances…). On teste une <b>moyenne</b> ou une <b>variance</b> : ce sont les tests gaussiens (cours 5).')
      + H.def('Qualitatif :', 'des <b>catégories</b>, comptées dans un tableau (groupe × tumeur, rang × dispersion). Plus de moyenne ni de variance : on teste l\'<b>indépendance</b> des deux variables sur le <b>tableau de contingence</b> (cours 6).'),
    q: { p: 'Ex. 2 de la copie : rang et dispersion de 1 350 pièces. Quelle branche ? (tu peux cliquer dans l\'arbre)', o: [
      ['qualitatif', true, 'Rang (court, moyen, long) et dispersion (faible, importante) sont des catégories : on compte les pièces dans chaque case d\'un tableau 3 × 2.', 'n-quali'],
      ['quantitatif', false, '1 350 est un nombre de pièces, pas une mesure faite sur chacune. Chaque pièce reçoit deux catégories : ce sont deux variables qualitatives.', 'n-quanti']] },
    scene: (S, r) => arbreAnime(S, { chemin: r.repondu ? ['E', 'quali'] : ['E'], cle: !r.repondu }, r.anim && r.repondu, 1) },

  { titre: 'Une ou deux populations ?', source: 'S7 · exercices 1 à 5',
    texte: 'Pour des mesures, l\'arbre demande ensuite à quoi on compare l\'échantillon.',
    lecon: H.def('Une population :', 'un échantillon comparé à une <b>valeur de référence</b> donnée par l\'énoncé : m₀ pour une moyenne, σ₀² pour une variance (« la variance vaut-elle 100 ? »).')
      + H.def('Deux populations :', '<b>deux échantillons indépendants</b> comparés entre eux, sans valeur de référence (fil A contre fil B).'),
    q: { p: 'Ex. 3 de la copie : deux échantillons de 40 mesures, les moyennes sont-elles égales ? (tu peux cliquer dans l\'arbre)', o: [
      ['2 populations', true, 'On compare les deux échantillons entre eux : H₀ : m₁ = m₂. Aucune valeur m₀ n\'est donnée.', 'n-p2'],
      ['1 population', false, 'Il faudrait une valeur de référence m₀ fixée par l\'énoncé. Ici, on compare deux échantillons l\'un à l\'autre.', 'n-p1']] },
    scene: (S, r) => arbreAnime(S, { chemin: r.repondu ? ['E', 'quanti', 'p2'] : ['E', 'quanti'], cle: !r.repondu }, r.anim && r.repondu, 2) },

  { titre: 'La normalité d\'abord', source: 'S7 · exercice 1 ; S6 · partie 5',
    texte: 'Avant tout test gaussien, l\'arbre passe une barrière : les données peuvent-elles venir d\'une loi normale ?',
    lecon: '<p>Les tests gaussiens supposent des données <b>normales</b>. On le vérifie sur <b>chaque</b> échantillon avec le test de Shapiro–Wilk :</p>'
      + APD.f('H₀ : X suit une loi normale') + APD.f('H₁ : X ne suit pas une loi normale')
      + APD.r(['shapiro.test(exo1)'], SH_EXO1)
      + '<p>p-valeur &gt; α : on <b>conserve</b> la normalité et on continue. p-valeur &lt; α : les tests gaussiens ne s\'appliquent pas.</p>',
    q: { p: 'Exercice 1 du prof (35 mesures) : que conclure de cette sortie, au risque 5 % ?', colonne: true, o: [
      ['0,1414 &gt; 0,05 : on conserve la normalité, un test gaussien est possible', true, 'C\'est la conclusion du prof. Conserver H₀ ne la prouve pas ; avec plus de 30 mesures, il juge ce risque satisfaisant.'],
      ['W = 0,95314 &lt; 1 : on rejette la normalité', false, 'On ne compare pas W à 1 : on décide avec la p-valeur, comparée à α = 0,05. Ici 0,1414 &gt; 0,05.'],
      ['0,1414 &gt; 0,05 : la normalité est prouvée', false, 'Conserver H₀ ne prouve rien (cours 3) : on a seulement échoué à la contredire, avec un risque β qu\'on ne connaît pas.']] },
    async scene(S, r) {
      const cfg = { x: 20, y: 60, w: 450, lignes: cons('shapiro.test(exo1)', SH_EXO1) };
      S.dessine(APD.console(cfg) + surligne(cfg, 'p-value = 0.1414'));
      S.dessine(jauge({ pts: [[0.1414, 'p = 0,1414']] }));
      await poserTampon(S, r, 700, 330, false, 'NORMALITÉ CONSERVÉE');
    } },

  { titre: 'Moyenne ou variance ?', source: 'S6b · synthèse ; S7 · exercice 3',
    texte: 'Normalité admise : l\'arbre demande maintenant ce que vise la question.',
    lecon: H.def('Moyenne :', 'la question porte sur le <b>centre</b> de la loi, m (« les moyennes sont-elles égales ? »).')
      + H.def('Variance :', 'elle porte sur la <b>dispersion</b>, σ² (« la variance du fil A est-elle plus grande ? »).')
      + '<p>Deux variances se comparent avec le test de Fisher, <code>var.test(x1, x2)</code> ; deux moyennes avec <code>t.test(x1, x2, …)</code> (cours 5).</p>',
    q: { p: 'Ex. 1 de la copie : la variance du fil A est-elle plus grande que celle du fil B ? Quelle feuille ? (tu peux cliquer dans l\'arbre)', colonne: true, o: [
      ['var.test(x1, x2)', true, 'Deux populations (fil A, fil B), et la question porte sur la dispersion : test de Fisher de comparaison de deux variances.', 'f5'],
      ['t.test(x1, x2, var.equal = TRUE)', false, 't.test compare des moyennes. La question parle de variance.', 'f6'],
      ['pchisq(Q, n)', false, 'Cette feuille teste la variance d\'une seule population contre une valeur σ₀². Ici, on compare deux fils entre eux.', 'f3']] },
    scene: (S, r) => arbreAnime(S, { chemin: r.repondu ? ['E', 'quanti', 'p2', 'f5'] : ['E', 'quanti', 'p2'], cle: !r.repondu, shapiro: true }, r.anim && r.repondu, 3) },

  { titre: 'Le paramètre est-il connu ?', source: 'S6b · parties 1 à 4',
    texte: 'Pour une seule population, l\'arbre pose une dernière question.',
    lecon: '<p>L\'autre paramètre de la loi est-il <b>donné par l\'énoncé</b> (connu) ou <b>calculé sur les données</b> (inconnu) ?</p>'
      + H.table(['Question', 'Loi sous H₀', 'En R'], [['moyenne, σ connu', 'normale', 'pnorm, qnorm (à la main)'], ['moyenne, σ inconnu', 'Student, n − 1 ddl', 't.test(x, mu = m0)'],
        ['variance, m connue', 'khi-deux, n ddl', 'pchisq(Q, n)'], ['variance, m inconnue', 'khi-deux, n − 1 ddl', 'pchisq(Q, n − 1), sigma.test']])
      + '<p>Estimer un paramètre sur les données coûte un degré de liberté.</p>',
    q: { p: 'Exercice 1 du prof : X gaussienne de moyenne connue μ = 50, 35 mesures, H₀ : σ² = 100. Quelle feuille ? (tu peux cliquer)', colonne: true, o: [
      ['m connue · pchisq(Q, n)', true, 'Une population, une variance, et μ = 50 est donnée : Q = Σ(xᵢ − 50)²/100 suit un khi-deux à n = 35 degrés de liberté. Aucune fonction toute faite : on passe par pchisq.', 'f3'],
      ['m inconnue · pchisq(Q, n − 1)', false, 'Ce serait le cas si l\'on devait estimer la moyenne sur les données. Ici μ = 50 est donnée : on garde n degrés de liberté.', 'f4'],
      ['σ inconnu · t.test(x, mu = m0)', false, 't.test teste une moyenne. L\'hypothèse porte sur la variance σ².', 'f2']] },
    scene: (S, r) => arbreAnime(S, { chemin: r.repondu ? ['E', 'quanti', 'p1', 'vari', 'f3'] : ['E', 'quanti', 'p1', 'vari'], cle: !r.repondu, shapiro: true }, r.anim && r.repondu, 4) },

  { titre: 'Deux moyennes : d\'abord les variances', source: 'S7 · exercice 5 ; S6b · partie 6',
    texte: 'Pour deux moyennes, l\'arbre a encore une fourche.',
    lecon: '<p><code>t.test</code> a deux versions :</p><ul><li><b>Student</b> : une variance commune, n₁ + n₂ − 2 ddl, <code>var.equal = TRUE</code> ;</li>'
      + '<li><b>Welch</b> : une variance par échantillon, ddl ν non entier. C\'est le <b>défaut</b> de R.</li></ul>'
      + '<p>Le prof teste d\'abord l\'égalité des variances avec <code>var.test(x1, x2)</code> : conservée → Student ; rejetée → Welch. '
      + '(Sa remarque : en pratique moderne, on va souvent directement à Welch, car enchaîner deux tests pose le problème des tests multiples.)</p>',
    q: { p: 'Ex. 3 de la copie : var.test(x_exo5, y_exo5) donne une p-valeur de 0,01712. Quelle feuille ? (tu peux cliquer)', colonne: true, o: [
      ['var. différentes · t.test(x1, x2)', true, '0,01712 &lt; 0,05 : on rejette l\'égalité des variances. Le prof applique donc le test de Welch, var.equal = FALSE (le défaut).', 'f7'],
      ['var. égales · t.test(x1, x2, var.equal = TRUE)', false, 'Student suppose une variance commune. Or var.test vient de rejeter l\'égalité des variances (0,01712 &lt; 0,05).', 'f6']] },
    scene: (S, r) => arbreAnime(S, { chemin: r.repondu ? ['E', 'quanti', 'p2', 'moy2', 'f7'] : ['E', 'quanti', 'p2', 'moy2'], cle: !r.repondu, shapiro: true }, r.anim && r.repondu, 4) },

  { titre: 'Le sens du test', source: 'S6b · partie 2 ; S7 · exercices 1 et 3',
    texte: 'Une fois le test choisi, il reste à dire à R de quel côté regarde H₁.',
    lecon: '<p>Dans <code>t.test</code> et <code>var.test</code>, l\'argument <code>alternative</code> traduit H₁ :</p>'
      + H.table(['H₁', 'alternative', 'Région critique'], [['≠', '"two.sided" (défaut)', 'deux queues, α/2 chacune'], ['&lt;', '"less"', 'queue de gauche'], ['&gt;', '"greater"', 'queue de droite']])
      + '<p>À deux échantillons, le sens suit l\'ordre des arguments : <code>var.test(fil_A, fil_B, alternative = "greater")</code> teste σ<sub>A</sub>² &gt; σ<sub>B</sub>².</p>',
    q: { p: 'Exercice 1 du prof : H₀ : σ² = 100 contre H₁ : σ² &lt; 100. Quel sens ? (tu peux cliquer sur une courbe)', o: [
      ['"less"', true, 'H₁ est à gauche de H₀ : seules les petites valeurs de la statistique plaident pour H₁. La région critique est la queue de gauche.', 'less'],
      ['"two.sided"', false, '"two.sided" correspond à H₁ : σ² ≠ 100 (c\'est la question 2 du prof, le test bilatéral). Ici H₁ ne regarde qu\'un côté.', 'two'],
      ['"greater"', false, '"greater" correspondrait à H₁ : σ² &gt; 100. Le signe de H₁ est « &lt; ».', 'greater']] },
    async scene(S, r) {
      S.dessine(sens({ y: 50, choisi: r.repondu ? 'less' : null, cle: !r.repondu }));
      const g = S.dessine(carte(250, 290, 400, ['H₀ : σ² = 100   contre   H₁ : σ² &lt; 100'], { taille: 18 }));
      if (r.repondu && r.anim) await S.apparait(g, 300);
    } },

  { titre: 'Écrire l\'appel', source: 'S6b · partie 2',
    texte: 'À l\'examen, il faut taper l\'appel soi-même. Commençons par le test de Student à un échantillon.',
    lecon: '<p>Test sur une moyenne, σ inconnu :</p>' + APD.r(['t.test(x, mu = m0, alternative = "two.sided")'])
      + '<ul><li><code>x</code> : l\'échantillon ;</li><li><code>mu</code> : la valeur m₀ de H₀ ;</li><li><code>alternative</code> : le sens de H₁ ("two.sided", "less" ou "greater").</li></ul>',
    q: { p: 'Le prof (S6b) a un échantillon x de 30 mesures, σ inconnu. Écris l\'appel qui teste H₀ : m = 10 contre H₁ : m &gt; 10.', saisie: {
      verifier: APD.codeR(['t.test(x, mu = 10, alternative = "greater")'], 'Forme : t.test(x, mu = …, alternative = "…"). H₁ dit « > ».'),
      aide: 't.test(…)', essai: 't.test(x, mu = 10, alternative = "greater")',
      ex: 'Sortie du prof (S6b), réexécutée : t = 2,1291, 29 ddl, p-valeur = 0,02093 &lt; 0,05 : on rejette H₀, la moyenne est significativement supérieure à 10. En bilatéral, la p-valeur serait 0,04186.' } },
    async scene(S, r) {
      if (!r.repondu) {
        S.dessine(APD.console({ x: 20, y: 30, w: 500, lignes: ['> '] }));
        S.dessine(carte(560, 60, 310, ['x : 30 mesures', 'σ inconnu', 'H₀ : m = 10', 'H₁ : m &gt; 10'], { taille: 18 }));
        return;
      }
      await taper(S, CFG_T1, r.anim);
    } },

  { titre: 'Lire la sortie', source: 'S5a · partie 6 ; S6b · partie 2',
    texte: 'Toutes les fonctions de test de R répondent avec le même format. Repérer les trois nombres utiles prend deux secondes.',
    lecon: '<ul><li>le <b>nom du test</b>, puis <code>data:</code> (les données) ;</li><li>la <b>statistique</b> observée (t, X-squared, F, W…) ;</li>'
      + '<li><code>df</code> : les <b>degrés de liberté</b> de sa loi sous H₀ ;</li><li><code>p-value</code> : la <b>p-valeur</b>, à comparer à α ;</li>'
      + '<li><code>alternative hypothesis</code> : le sens de H₁, à vérifier.</li></ul>',
    q: { p: 'Dans la sortie de ton appel, où lit-on le nombre à comparer à α ? (tu peux cliquer dans la console)', o: [
      ['p-value = 0.02093', true, 'La p-valeur se compare à α : 0,02093 &lt; 0,05, on rejette H₀. ' + APD.verdict(true), 'pv'],
      ['t = 2.1291', false, 'C\'est la statistique de test observée. La règle de décision compare la p-valeur à α.', 'st'],
      ['df = 29', false, 'Ce sont les degrés de liberté de la loi de Student sous H₀ : n − 1 = 29. Ils servent à vérifier le test, pas à décider.', 'dl']] },
    async scene(S, r) {
      S.dessine(APD.console(CFG_T1));
      if (!r.repondu) S.dessine(surligne(CFG_T1, 't = 2.1291', { k: 'st', couleur: BLEU }) + surligne(CFG_T1, 'df = 29', { k: 'dl', couleur: BLEU }) + surligne(CFG_T1, 'p-value = 0.02093', { k: 'pv', couleur: BLEU }));
      else S.dessine(surligne(CFG_T1, 'p-value = 0.02093', { couleur: VERT }));
      S.dessine(jauge({ x: 555, y: 200, w: 320, pts: r.repondu ? [[0.02093, 'p = 0,02093']] : [] }));
      await poserTampon(S, r, 715, 330, true);
    } },

  { titre: 'Les tableaux : khi-deux ou Fisher ?', source: 'S8 association · parties 3, 6 et 7',
    texte: 'Retour à la branche « qualitatif » : deux variables comptées dans un tableau.',
    lecon: '<ul><li><code>chisq.test(tab)</code>, le khi-deux d\'indépendance, si <b>n ≥ 50</b> et si <b>tous les effectifs théoriques sont ≥ 5</b> (lus dans <code>chisq.test(tab)$expected</code>) ;</li>'
      + '<li>sinon <code>fisher.test(tab)</code>, le test <b>exact</b> de Fisher : aucune condition sur les effectifs. Au-delà de 2 × 2, c\'est le test de Fisher-Freeman-Halton, souvent avec une p-valeur simulée.</li></ul>',
    q: { p: 'Couleur des yeux et des cheveux de 120 personnes : 6 effectifs théoriques sont ≤ 5. Quelle feuille ? (tu peux cliquer)', colonne: true, o: [
      ['sinon · fisher.test(tab)', true, 'La condition « effectifs théoriques ≥ 5 » n\'est pas remplie : le prof utilise le test exact de Fisher-Freeman-Halton, avec une p-valeur simulée.', 'f9'],
      ['n ≥ 50, c ≥ 5 · chisq.test(tab)', false, 'n = 120 ≥ 50, mais 6 effectifs théoriques sont ≤ 5 : l\'approximation par la loi du khi-deux n\'est plus fiable.', 'f8']] },
    scene: (S, r) => arbreAnime(S, { chemin: r.repondu ? ['E', 'quali', 'eff', 'f9'] : ['E', 'quali', 'eff'], cle: !r.repondu }, r.anim && r.repondu, 3) },

  { titre: 'Beaucoup de tests d\'un coup', source: 'S8 tests multiples · parties 1 et 10',
    texte: 'Dernier cas de l\'arbre : l\'énoncé fait faire plusieurs tests à la fois (par exemple dix capteurs, un test par capteur).',
    lecon: '<p>Un test au niveau α rejette H₀ à tort avec probabilité α. Avec <b>m tests</b> indépendants, le risque d\'au moins un faux positif devient</p>'
      + APD.f('1 − (1 − α)<sup>m</sup>') + '<p>soit 64 % pour 20 tests à 5 %. On <b>ajuste</b> alors les p-valeurs avant de les comparer à α :</p>'
      + APD.r(['p.adjust(p, method = "holm")    # ou "bonferroni"'])
      + '<p>Bonferroni multiplie chaque p-valeur par m (plafond 1) ; Holm, séquentielle, est au moins aussi puissante.</p>',
    q: { p: 'Dix capteurs donnent dix p-valeurs. Que fais-tu avant de les comparer à α = 5 % ?', colonne: true, o: [
      ['Je les ajuste avec p.adjust (Holm ou Bonferroni), puis je compare à α', true, 'Sans correction, 7 des 10 p-valeurs passent sous 0,05 ; ajustées par Holm, seules 2 restent sous 0,05. Le risque global de faux positif reste sous 5 %.'],
      ['Je les compare directement à 0,05', false, 'Chaque test respecte 5 %, mais pas la famille : avec 10 tests, le risque d\'au moins un faux positif atteint 1 − 0,95¹⁰ ≈ 40 %.'],
      ['Je garde seulement la plus petite', false, 'Retenir le meilleur résultat parmi dix revient quand même à faire dix tests : le risque de faux positif est le même. Il faut ajuster.']] },
    async scene(S, r) {
      const series = [{ vals: P10, c: ok => ok ? '#f59e0b' : '#fcd9a8' }];
      if (r.repondu) series.push({ vals: HOLM10, c: ok => ok ? VERT : '#9aa6bd' });
      const g = S.dessine(`<g>${barres({ x: 80, y: 60, w: 740, h: 250, max: 0.25, series, noms: P10.map((_, i) => `c${i + 1}`) })}</g>`);
      S.dessine(`<g><rect x="90" y="16" width="18" height="14" fill="#f59e0b"/>${T(114, 28, 'p-valeurs brutes', `font-size="14" font-weight="700" fill="${ENCRE}" text-anchor="start"`)}`
        + (r.repondu ? `<rect x="290" y="16" width="18" height="14" fill="${VERT}"/>${T(314, 28, 'ajustées par Holm : p.adjust(p, "holm")', `font-size="14" font-weight="700" fill="${ENCRE}" text-anchor="start"`)}` : '') + '</g>');
      if (r.repondu && r.anim) await S.apparait(g, 400);
    } },

  { titre: 'Mission accomplie', fin: true,
    texte: 'Tu sais lire un énoncé comme l\'arbre le lit.'
      + H.cle('pour chaque exercice : <b>H₀, H₁ et le sens</b> → <b>le test</b> (mesures ou catégories ? une ou deux populations ? moyenne ou variance ? paramètre connu ?) → '
        + '<b>les conditions</b> (shapiro.test ; n ≥ 50 et effectifs théoriques ≥ 5) → <b>l\'appel R</b> → <b>la p-valeur</b> → décision et conclusion. '
        + 'Fonctions : t.test, var.test, pchisq, sigma.test, chisq.test, fisher.test, et p.adjust pour plusieurs tests.'),
    scene(S) { S.dessine(arbre({ chemin: [...Object.keys(NOEUDS), ...Object.keys(FEUILLES)], shapiro: true, padjust: true })); } }
];
const B1 = [
  { type: 'data', titre: 'La méthode', sous: '7 temps', champs: [[1, '1 · 2 · 3', 'hypothèses · test · conditions'], [1, '4 · 5', 'appel R · lecture de la sortie'], [1, '6 · 7', 'décision · conclusion']] },
  { type: 'paquet', titre: 'L\'arbre', sous: 'question → fonction R', champs: [
    [2, 'Deux variables qualitatives', 'tableau de contingence'], [3, 'Valeur de référence ?', 'oui : 1 population ; non : 2'],
    [4, 'Normalité', 'shapiro.test(x)'], [5, 'Deux variances', 'var.test(x1, x2)'],
    [6, 'Une variance, m connue', 'pchisq(Q, n)'], [6, 'Une moyenne, σ inconnu', 't.test(x, mu = m0)'],
    [7, 'Deux moyennes', 'var.test, puis t.test(x1, x2, …)'], [8, 'Sens de H₁', 'alternative = "less" · "two.sided" · "greater"'],
    [11, 'Tableau', 'chisq.test(tab) ou fisher.test(tab)'], [12, 'Plusieurs tests', 'p.adjust(p, method = "holm")']] },
  { type: 'trame', titre: 'Lire une sortie', champs: [[9, 'Appel', 't.test(x, mu = 10, alternative = "greater")'], [10, 'À repérer', 'statistique · df · p-value']] }
];
JEU.niveau('m10-n1', {
  panneauTitre: 'Ta fiche réflexe',
  description: 'Une copie d\'examen, puis l\'arbre de décision des tests qui s\'allume branche par branche jusqu\'à la fonction R',
  astuce: 'Lis « Le cours » avant de répondre. Dans l\'arbre, tu peux cliquer directement sur la bonne branche ou la bonne feuille. Flèches ← → pour avancer ou reculer.',
  panneau: panneauCopie(B1, E1, 'La méthode et l\'arbre se rempliront ici.'),
  etapes: E1
});

/* =====================================================================
   Niveau 2 · Exercices gaussiens — S7 exercice 5 en entier (shapiro.test ×2, var.test, Welch, décision, conclusion),
   S7 exercice 3 (var.test unilatéral, α = 10 %), S7 exercice 1 (variance à moyenne connue, pchisq).
   Données du prof (x_exo5, y_exo5 : 40 valeurs chacun ; le texte du notebook dit « taille 10 », c'est un écart).
   ===================================================================== */
const X5 = [15.705, 14.359, 15.41, 13.456, 14.187, 15.059, 14.535, 15.165, 15.481, 15.109, 14.673, 14.544, 13.085, 15.168, 16.064, 14.64, 15.806, 16.014,
  16.144, 13.999, 14.032, 14.456, 14.224, 13.811, 15.605, 14.118, 13.751, 13.832, 15.449, 14.586, 15.735, 15.949, 16.006, 14.637, 14.514, 15.722, 14.524, 14.505, 13.862, 13.471];
const Y5 = [12.502, 12.988, 14.329, 12.863, 13.411, 16.138, 13.157, 13.817, 16.489, 12.954, 12.481, 15.329, 15.252, 14.838, 12.316, 13.55, 15.904, 14.914,
  15.185, 13.999, 14.776, 15.965, 14.96, 15.086, 14.735, 14.495, 11.698, 15.192, 14.679, 15.222, 14.103, 14.256, 13.923, 13.88, 11.84, 13.698, 15.756, 13.763, 12.214, 14.594];
/* deux nuages de points empilés (pas de 0,2) avec la moyenne de chacun */
function nuages({ x = 530, w = 340, de = 11.5, a = 16.5 } = {}) {
  const X = v => x + (v - de) / (a - de) * w;
  let s = '';
  [[X5, 165, BLEU, 'x_exo5', 14.7848], [Y5, 305, ORANGE, 'y_exo5', 14.18127]].forEach(([vals, yb, c, nom, m]) => {
    const pile = {};
    s += `<path d="M${x - 6} ${yb}H${x + w + 6}" stroke="${GRIS}" stroke-width="1.5"/>` + T(x, yb - 92, nom, `font-size="14" font-weight="800" fill="${c}" text-anchor="start" ${D.MONO}`);
    vals.forEach(v => { const b = Math.round(v / 0.2); pile[b] = (pile[b] || 0) + 1; s += `<circle cx="${X(b * 0.2).toFixed(1)}" cy="${yb - 6 - (pile[b] - 1) * 9}" r="4.2" fill="${c}" opacity=".8"/>`; });
    s += `<path d="M${X(m)} ${yb + 6}V${yb - 80}" stroke="${ENCRE}" stroke-width="2.5" stroke-dasharray="5 4"/>` + T(X(m) + 6, yb - 70, `moyenne ${APD.num(Math.round(m * 1000) / 1000)}`, `font-size="12.5" font-weight="700" fill="${ENCRE}" text-anchor="start"`);
  });
  [12, 13, 14, 15, 16].forEach(v => { s += T(X(v), 330, v, `font-size="12.5" fill="${GRIS}"`); });
  return s;
}
const COPIE5 = { titre: 'Exercice 5 · comparaison de moyennes', sous: 'S7', w: 480, lignes: [
  'Deux échantillons indépendants, déjà saisis dans R :',
  `${cod('x_exo5')} : 15.705, 14.359, 15.41, 13.456, … (40)`,
  `${cod('y_exo5')} : 12.502, 12.988, 14.329, 12.863, … (40)`,
  'Moyennes : 14,785 et 14,181.', 'Variances : 0,696 et 1,516.', '',
  `${gras('Question.')} Tester l'égalité des moyennes, α = 5 %.`] };
const CFG_SH5 = { x: 20, y: 30, w: 470, lignes: [...cons('shapiro.test(x_exo5)', SH_X5, false), '', ...cons('shapiro.test(y_exo5)', SH_Y5, false)] };
const CFG_VT5 = { x: 20, y: 20, w: 560, taille: 13, lignes: cons('var.test(x_exo5, y_exo5)', VT5) };
const CFG_VT5c = { x: 20, y: 14, w: 500, taille: 13, lignes: cons('var.test(x_exo5, y_exo5)', VT5.slice(0, 5), false) };
const CFG_TT5 = { x: 20, y: 20, w: 570, taille: 13, lignes: cons('t.test(x_exo5, y_exo5)', TT5) };
const CFG_TT5c = { x: 20, y: 14, w: 500, taille: 13, lignes: cons('t.test(x_exo5, y_exo5)', TT5.slice(0, 5), false) };
const COPIE3 = { titre: 'Exercice 3 · teneurs en sel', sous: 'S7', x: 20, y: 10, w: 860, lignes: [
  `Fil A : ${cod('fil_A')}, 40 mesures, variance 0,005 (mg/L)².   Fil B : ${cod('fil_B')}, 33 mesures, variance 0,002 (mg/L)².`,
  'Normalité : Shapiro–Wilk, p-valeur 0,41 (A) et 0,92 (B).',
  `${gras('Question.')} Sous hypothèses gaussiennes, avec α = 10 %, tester H₀ : σ²(A) = σ²(B) contre H₁ : σ²(A) &gt; σ²(B).`], taille: 14 };
const CFG_VT3 = { x: 20, y: 192, w: 560, taille: 13, lignes: cons('var.test(fil_A, fil_B, alternative = "greater")', VT3.slice(0, 6), false) };
const CFG_VT3c = { x: 20, y: 14, w: 560, taille: 13, lignes: cons('var.test(fil_A, fil_B, alternative = "greater")', VT3.slice(0, 6), false) };
const COPIE_E1 = { titre: 'Exercice 1 · variance, moyenne connue', sous: 'S7', x: 20, y: 10, w: 860, taille: 14.5, lignes: [
  `X suit une loi normale N(μ, σ²), avec μ connue, égale à 50. Sur 35 mesures (${cod('exo1')}) :  Σ (xᵢ − 50)² = 1993,24.`,
  'Normalité : Shapiro–Wilk, p-valeur 0,1414.',
  `${gras('Question.')} Tester au seuil α = 5 % :  H₀ : σ² = 100  contre  H₁ : σ² &lt; 100.`] };
const CFG_E1 = { x: 20, y: 14, w: 470, lignes: [...cons(['Q_obs <- sum_sq_known_mean / sigma0_sq', 'Q_obs'], ['[1] 19.93243']), ...cons('pchisq(Q_obs, df = n)', ['[1] 0.01920886'])] };

const E2 = [
  { titre: 'La mission', anim: true,
    texte: `Voici le premier vrai exercice : l'<b>exercice 5</b> de la session 7, avec les données du prof. Tu vas rédiger la copie complète, de H₀ à la conclusion.
      Suivront deux exercices plus courts : la teneur en sel (exercice 3) et une variance à moyenne connue (exercice 1).
      <p>Remarque : le texte du notebook annonce « deux échantillons de taille 10 », mais les vecteurs du prof ont <b>40</b> valeurs chacun (<code>length(x_exo5)</code> vaut 40). On suit les données.</p>`,
    async scene(S, r) { S.dessine(copie({ ...COPIE5, y: 50 })); const g = S.dessine(`<g>${nuages()}</g>`); if (r.anim) await S.apparait(g, 700); } },

  { titre: 'Les hypothèses', source: 'S7 · exercice 5',
    texte: 'Temps 1 : traduire la question en hypothèses.',
    lecon: '<p>On compare la moyenne m₁ de la population de x à la moyenne m₂ de celle de y :</p>' + APD.f('H₀ : m₁ = m₂') + APD.f('H₁ : m₁ ≠ m₂')
      + '<p>« Tester l\'égalité », sans dire dans quel sens : H₁ est <b>bilatérale</b>.</p>',
    q: { p: 'Quel argument alternative correspond à cette H₁ ? (tu peux cliquer sur une courbe)', o: [
      ['"two.sided"', true, 'H₁ : m₁ ≠ m₂ regarde des deux côtés : la région critique a deux morceaux de α/2. C\'est la valeur par défaut de t.test et var.test.', 'two'],
      ['"greater"', false, '"greater" voudrait dire H₁ : m₁ &gt; m₂. L\'énoncé ne donne aucun sens ; choisir "greater" parce que 14,785 &gt; 14,181, ce serait choisir le sens après avoir vu les données.', 'greater'],
      ['"less"', false, '"less" voudrait dire H₁ : m₁ &lt; m₂. L\'énoncé demande seulement si les moyennes sont égales.', 'less']] },
    scene(S, r) { S.dessine(sens({ y: 40, choisi: r.repondu ? 'two' : null, cle: !r.repondu })); S.dessine(carte(250, 285, 400, [r.repondu ? 'H₀ : m₁ = m₂   contre   H₁ : m₁ ≠ m₂' : 'H₀ : m₁ = m₂   contre   H₁ : ?'], { taille: 18 })); } },

  { titre: 'Condition : la normalité', source: 'S7 · exercice 5',
    texte: 'Temps 3 : var.test et t.test supposent que <b>chaque</b> échantillon vient d\'une loi normale. Le prof le vérifie sur les deux.',
    lecon: '<p>Shapiro–Wilk : H₀ « l\'échantillon suit une loi normale ». On conserve la normalité si la p-valeur dépasse α. Pour le premier échantillon :</p>'
      + APD.r(['shapiro.test(x_exo5)'], SH_X5),
    q: { p: 'Écris l\'appel qui teste la normalité du second échantillon.', saisie: {
      verifier: APD.codeR(['shapiro.test(y_exo5)'], 'Même fonction, sur l\'autre vecteur : y_exo5.'), aide: 'shapiro.test(…)', essai: 'shapiro.test(y_exo5)',
      ex: 'Sortie : W = 0,97637, p-valeur = 0,5572.' } },
    async scene(S, r) {
      const cfg = r.repondu ? CFG_SH5 : { ...CFG_SH5, lignes: CFG_SH5.lignes.slice(0, 4) };
      await taper(S, cfg, r.anim, 5);
      S.dessine(jauge({ pts: r.repondu ? [[0.1349, 'x : 0,1349'], [0.5572, 'y : 0,5572']] : [[0.1349, 'x : 0,1349']] }));
    } },

  { titre: 'Décider pour la normalité', source: 'S7 · exercices 1 et 5 ; S6 · partie 5',
    texte: 'Deux p-valeurs de Shapiro–Wilk : 0,1349 pour x, 0,5572 pour y.',
    lecon: '<p>Pour Shapiro–Wilk, H₀ est « normale » : la conclusion qui arrange correspond à <b>conserver</b> H₀. Elle n\'est pas démontrée, le risque associé est β (cours 3). '
      + 'Le prof juge ce risque satisfaisant quand l\'effectif dépasse 30. Il faut conserver la normalité pour <b>les deux</b> échantillons.</p>',
    q: { p: 'Que conclut-on, au risque 5 % ?', colonne: true, o: [
      ['Les deux p-valeurs dépassent 0,05 : on conserve la normalité des deux, les tests gaussiens s\'appliquent', true, '0,1349 &gt; 0,05 et 0,5572 &gt; 0,05. Avec 40 mesures par échantillon, le prof poursuit avec var.test et t.test. ' + APD.verdict(false)],
      ['On a prouvé que les deux échantillons sont normaux', false, 'Conserver H₀ n\'est pas la prouver : on a seulement échoué à la contredire.'],
      ['Il faudrait des p-valeurs inférieures à 0,05 pour continuer', false, 'C\'est l\'inverse : une p-valeur inférieure à 0,05 rejetterait la normalité, et les tests gaussiens ne s\'appliqueraient plus.']] },
    async scene(S, r) {
      S.dessine(jauge({ x: 230, y: 190, w: 440, pts: [[0.1349, 'x_exo5 : 0,1349'], [0.5572, 'y_exo5 : 0,5572']], titre: 'Shapiro–Wilk, au risque α = 5 %' }));
      await poserTampon(S, r, 450, 330, false, 'NORMALITÉ CONSERVÉE (×2)');
    } },

  { titre: 'Les variances sont-elles égales ?', source: 'S7 · exercice 5 ; S6b · partie 5',
    texte: 'Avant de comparer les moyennes, le prof doit choisir entre Student et Welch : il teste l\'égalité des variances.',
    lecon: APD.f('H₀ : σ₁² = σ₂²   contre   H₁ : σ₁² ≠ σ₂²')
      + `<p>Statistique de Fisher : le rapport des variances estimées</p>${APD.f(`F = ${APD.frac('σ̂₁²', 'σ̂₂²')}`)}`
      + '<p>Sous H₀, F suit une loi de Fisher à (n₁ − 1, n₂ − 1) degrés de liberté. En R : <code>var.test(x1, x2)</code> ; l\'ordre des arguments fixe le numérateur.</p>',
    q: { p: 'Écris l\'appel du test de Fisher sur nos deux échantillons, x_exo5 au numérateur.', saisie: {
      verifier: APD.codeR(['var.test(x_exo5, y_exo5)', 'var.test(x_exo5, y_exo5, alternative = "two.sided")', 'var.test(x_exo5, y_exo5, ratio = 1)',
        'var.test(x_exo5, y_exo5, alternative = "two.sided", ratio = 1)', 'var.test(x_exo5, y_exo5, alternative = "two.sided", ratio = 1, conf.level = 0.95)'], 'Forme : var.test(premier échantillon, second échantillon).'),
      aide: 'var.test(…)', essai: 'var.test(x_exo5, y_exo5)',
      ex: 'Le prof écrit var.test(x_exo5, y_exo5, alternative = "two.sided", ratio = 1, conf.level = 0.95) : ce sont les valeurs par défaut, le résultat est le même.' } },
    async scene(S, r) {
      if (!r.repondu) { S.dessine(APD.console({ ...CFG_VT5, lignes: ['> '] })); S.dessine(carte(610, 120, 270, ['F = 0,696 / 1,516', 'loi F(39, 39)'], { taille: 18 })); return; }
      await taper(S, CFG_VT5, r.anim);
      S.dessine(carte(610, 300, 270, ['F = 0,696 / 1,516'], { taille: 17 }));
    } },

  { titre: 'Lire var.test et décider', source: 'S7 · exercice 5',
    texte: 'Temps 5 et 6 pour le test des variances.',
    lecon: APD.r(['var.test(x_exo5, y_exo5)'], VT5.slice(0, 6))
      + '<p><b>F = 0.45939</b> : le rapport 0,696 / 1,516. <b>num df = 39, denom df = 39</b> : n₁ − 1 et n₂ − 1. <b>p-value = 0.01712</b>. '
      + 'Le test est bilatéral : F trop petit ou trop grand fait rejeter H₀.</p>',
    q: { p: 'Au risque α = 5 %, que décides-tu pour les variances ?', colonne: true, o: [
      ['0,01712 &lt; 0,05 : on rejette l\'égalité des variances', true, 'F = 0,459 tombe dans la queue de gauche de la loi F(39, 39). Les variances ne peuvent pas être considérées comme égales : ce sera le test de Welch. ' + APD.verdict(true)],
      ['F = 0,459 est inférieur à 1 : les variances sont égales', false, 'Sous H₀, F est proche de 1 ; c\'est justement un F loin de 1 qui contredit H₀. On décide avec la p-valeur : 0,01712 &lt; 0,05.'],
      ['0,01712 &lt; 0,05 : on conserve l\'égalité des variances', false, 'Une p-valeur inférieure à α fait rejeter H₀, pas la conserver.']] },
    async scene(S, r) {
      S.dessine(APD.console(CFG_VT5c) + surligne(CFG_VT5c, 'p-value = 0.01712'));
      S.dessine(densite({ f: dF(39, 39), de: 0, a: 2.6, grad: [0, 0.5, 1, 1.5, 2, 2.5], titre: 'F sous H₀ : loi F(39, 39)', x: 60, y: 200, w: 560, h: 150,
        rc: [[0, 0.5289], [1.8907, 2.6]], pv: r.repondu ? [[0, 0.45939], [2.1768, 2.6]] : [], obs: 0.45939, lab: 'F = 0,459', note: 'en rouge : région critique (2 × 2,5 %)' }));
      await poserTampon(S, r, 770, 290, true, 'VARIANCES ≠');
    } },

  { titre: 'Le test de Welch', source: 'S7 · exercice 5 ; S6b · partie 6',
    texte: 'Les variances diffèrent : le prof applique le test de Welch.',
    lecon: `<p>Chaque échantillon garde sa propre variance :</p>${APD.f(`T = ${APD.frac('m̂₁ − m̂₂', APD.rac('σ̂₁²/n₁ + σ̂₂²/n₂'))}`)}`
      + '<p>Sous H₀, T suit approximativement une loi de Student à ν degrés de liberté (formule de Welch, ν non entier). En R : <code>t.test(x1, x2, var.equal = FALSE)</code>. '
      + '<code>var.equal = FALSE</code> est la valeur par défaut ; <code>var.equal = TRUE</code> donnerait Student.</p>',
    q: { p: 'Écris l\'appel du test de Welch qui compare les moyennes de x_exo5 et y_exo5.', saisie: {
      verifier: APD.codeR(['t.test(x_exo5, y_exo5)', 't.test(x_exo5, y_exo5, var.equal = FALSE)', 't.test(x_exo5, y_exo5, alternative = "two.sided")',
        't.test(x_exo5, y_exo5, alternative = "two.sided", var.equal = FALSE)', 't.test(x_exo5, y_exo5, alternative = "two.sided", var.equal = FALSE, conf.level = 0.95)'],
        'Forme : t.test(x_exo5, y_exo5, var.equal = …). Les variances diffèrent : var.equal = FALSE, ou rien (c\'est le défaut).'),
      aide: 't.test(…)', essai: 't.test(x_exo5, y_exo5, var.equal = FALSE)',
      ex: 'Le prof écrit t.test(x_exo5, y_exo5, alternative = "two.sided", var.equal = FALSE, conf.level = 0.95) : même résultat, tout est explicite.' } },
    async scene(S, r) {
      if (!r.repondu) { S.dessine(APD.console({ ...CFG_TT5, lignes: ['> '] })); S.dessine(carte(620, 110, 260, ['variances ≠', '→ Welch', 'var.equal = FALSE'], { taille: 18 })); return; }
      await taper(S, CFG_TT5, r.anim);
    } },

  { titre: 'Lire la sortie de t.test', source: 'S7 · exercice 5',
    texte: 'Temps 5 : la sortie du prof, ligne par ligne.',
    lecon: APD.r(['t.test(x_exo5, y_exo5)'], TT5)
      + '<p><b>t = 2.5664</b> : la statistique T. <b>df = 68.588</b> : les degrés de liberté. <b>p-value = 0.01246</b>. '
      + 'Puis l\'intervalle de confiance (confidence interval) à 95 % de la différence des moyennes, et les deux moyennes estimées.</p>',
    q: { p: 'Pourquoi df = 68.588 n\'est-il pas un nombre entier ?', colonne: true, o: [
      ['C\'est le ν du test de Welch, calculé à partir des deux variances estimées', true, 'La formule de Welch donne en général un nombre non entier. C\'est la signature du test de Welch dans une sortie.'],
      ['R s\'est trompé : il faudrait n₁ + n₂ − 2 = 78', false, '78 serait le nombre de degrés de liberté du test de Student, avec une variance commune. Welch garde deux variances et approxime ν.'],
      ['Parce que les deux échantillons n\'ont pas la même taille', false, 'Ils ont tous deux 40 valeurs. Le ν de Welch n\'est pas entier même à tailles égales : il dépend des deux variances.']] },
    scene(S, r) {
      S.dessine(APD.console(CFG_TT5) + surligne(CFG_TT5, 'df = 68.588', { couleur: r.repondu ? VERT : JAUNE }));
      S.dessine(carte(620, 90, 260, ['Student : 78 ddl', 'Welch : ν = 68,588'], { taille: 16, c: r.repondu ? VERT : ENCRE }));
    } },

  { titre: 'Décision et conclusion', source: 'S7 · exercice 5 ; S8 association · rédaction type',
    texte: 'Temps 6 et 7 : la décision, puis la phrase qui va sur la copie.',
    lecon: '<p>On compare la p-valeur à α : <b>0,01246 &lt; 0,05</b>, la statistique t = 2,57 est dans la région critique (|t| &gt; 1,995). '
      + 'Une conclusion complète donne la décision, son sens concret, et le risque : quand on rejette H₀, c\'est le risque de première espèce α.</p>',
    q: { p: 'Quelle conclusion écris-tu sur ta copie ?', colonne: true, o: [
      ['Au risque α = 5 %, on rejette H₀ : les moyennes de x et de y diffèrent significativement', true, 'Décision D₁, avec un risque de première espèce de 5 %. Le sens est donné par les moyennes estimées : 14,785 contre 14,181. ' + APD.verdict(true)],
      ['On conserve H₀ : 0,01246 est très proche de 0', false, 'Une p-valeur proche de 0 contredit H₀ : c\'est un rejet, pas une conservation.'],
      ['On a prouvé que m₁ − m₂ vaut exactement 0,604', false, '0,604 est l\'écart des moyennes estimées. Le test dit seulement que les moyennes diffèrent ; il ne donne pas la vraie valeur de l\'écart.']] },
    async scene(S, r) {
      S.dessine(APD.console(CFG_TT5c) + surligne(CFG_TT5c, 'p-value = 0.01246'));
      S.dessine(densite({ f: dt(68.588), de: -4, a: 4, grad: [-4, -2, 0, 2, 4], titre: 'T sous H₀ : Student, ν = 68,588', x: 60, y: 200, w: 560, h: 150,
        rc: [[-4, -1.995], [1.995, 4]], pv: [[-4, -2.5664], [2.5664, 4]], obs: 2.5664, lab: 't = 2,57', note: 'bleu foncé : p-valeur = 0,01246' }));
      await poserTampon(S, r, 770, 290, true);
    } },

  { titre: 'Exercice 3 : la teneur en sel', source: 'S7 · exercice 3',
    texte: 'Deuxième copie. Deux fils de production, une question sur la dispersion, et un risque de 10 %.',
    lecon: '<p>Comparer deux variances : <code>var.test(x1, x2)</code>. H₁ : σ²(A) &gt; σ²(B), avec <code>fil_A</code> en premier, donne <code>alternative = "greater"</code>. '
      + 'Avec α = 10 %, le prof ajoute <code>conf.level = 0.90</code> (le niveau de l\'intervalle de confiance affiché, 1 − α) : la p-valeur, elle, ne change pas.</p>',
    q: { p: 'Écris l\'appel du test.', saisie: {
      verifier: APD.codeR(['var.test(fil_A, fil_B, alternative = "greater")', 'var.test(fil_A, fil_B, alternative = "greater", conf.level = 0.90)',
        'var.test(fil_A, fil_B, alternative = "greater", ratio = 1)', 'var.test(fil_A, fil_B, alternative = "greater", ratio = 1, conf.level = 0.90)',
        'var.test(fil_B, fil_A, alternative = "less")', 'var.test(fil_B, fil_A, alternative = "less", conf.level = 0.90)',
        'var.test(fil_A, fil_B, alternative = "greater", conf.level = 0.9)', 'var.test(fil_A, fil_B, alternative = "greater", ratio = 1, conf.level = 0.9)', 'var.test(fil_B, fil_A, alternative = "less", conf.level = 0.9)'],
        'Forme : var.test(fil_A, fil_B, alternative = "…"). H₁ : la variance de A est plus grande.'),
      aide: 'var.test(…)', essai: 'var.test(fil_A, fil_B, alternative = "greater", conf.level = 0.90)',
      ex: 'C\'est l\'appel du prof (avec ratio = 1, la valeur par défaut). Écrire var.test(fil_B, fil_A, alternative = "less") testerait la même chose, avec F inversé.' } },
    async scene(S, r) {
      S.dessine(copie(COPIE3));
      if (r.repondu) await taper(S, CFG_VT3, r.anim);
      else S.dessine(APD.console({ ...CFG_VT3, lignes: ['> '] }));
    } },

  { titre: 'Décider avec α = 10 %', source: 'S7 · exercice 3',
    texte: 'La sortie du prof, à lire avec le risque de l\'énoncé.',
    lecon: APD.r(['var.test(fil_A, fil_B, alternative = "greater", ratio = 1, conf.level = 0.90)'], VT3)
      + '<p>F = 2,40 = 0,005 / 0,002 (environ) ; ddl 39 et 32 (n − 1 de chaque fil) ; « greater than 1 » : H₁ est bien σ²(A) / σ²(B) &gt; 1.</p>',
    q: { p: 'Au risque α = 10 %, que décides-tu ?', colonne: true, o: [
      ['0,006387 &lt; 0,10 : on rejette H₀, la variance du fil A est significativement plus grande', true, 'F = 2,40 dépasse le seuil de la queue de droite (1,56 pour α = 10 %). Décision D₁, risque de première espèce 10 %. ' + APD.verdict(true)],
      ['On conserve H₀ : F = 2,40 est trop loin de 0 pour conclure', false, 'Sous H₀, F est proche de 1, pas de 0. Un F grand plaide pour H₁ : σ²(A) &gt; σ²(B). Et la p-valeur 0,006387 est inférieure à 0,10.'],
      ['On ne peut pas conclure : les deux fils n\'ont pas le même nombre de mesures', false, 'var.test accepte des tailles différentes : les degrés de liberté 39 et 32 en tiennent compte.']] },
    async scene(S, r) {
      S.dessine(APD.console(CFG_VT3c) + surligne(CFG_VT3c, 'p-value = 0.006387'));
      S.dessine(densite({ f: dF(39, 32), de: 0, a: 3.2, grad: [0, 1, 2, 3], titre: 'F sous H₀ : loi F(39, 32)', x: 60, y: 210, w: 560, h: 140,
        rc: [[1.559, 3.2]], pv: r.repondu ? [[2.3976, 3.2]] : [], obs: 2.3976, lab: 'F = 2,40', note: 'en rouge : région critique à droite, α = 10 %' }));
      await poserTampon(S, r, 770, 300, true);
    } },

  { titre: 'Exercice 1 : la statistique', source: 'S7 · exercice 1 ; S6b · partie 3',
    texte: 'Troisième copie : une seule population, une variance, et une moyenne <b>connue</b>.',
    lecon: '<p>μ est donnée : on l\'utilise telle quelle. La statistique est</p>' + APD.f(`Q = ${APD.frac('Σ (xᵢ − μ)²', 'σ₀²')}`)
      + '<p>Sous H₀, Q suit une loi du khi-deux à <b>n</b> degrés de liberté (rien n\'est estimé). Aucune fonction R toute faite : le prof écrit une petite fonction, ou calcule à la main.</p>',
    q: { p: 'Calcule la statistique Q observée.', saisie: {
      verifier: APD.nombre(19.93243, 0.006, 'Q = (somme des carrés des écarts à 50) / 100.'), aide: 'un nombre, par exemple 12,5', essai: '19,93',
      ex: 'Q = 1993,24 / 100 = 19,93. R donne 19.93243.' } },
    scene(S, r) {
      S.dessine(copie(COPIE_E1));
      S.dessine(carte(250, 220, 400, r.repondu ? ['Q = Σ (xᵢ − 50)² / 100', '= 1993,24 / 100 = 19,93', 'loi sous H₀ : khi-deux à 35 ddl'] : ['Q = Σ (xᵢ − 50)² / 100', '= ?'], { taille: 18 }));
    } },

  { titre: 'Exercice 1 : la p-valeur', source: 'S7 · exercice 1',
    texte: 'H₁ : σ² &lt; 100 regarde à gauche : ce sont les <b>petites</b> valeurs de Q qui contredisent H₀.',
    lecon: '<p>Le code du prof prépare les morceaux :</p>' + APD.r(['n <- 35', 'sigma0_sq <- 100', 'sum_sq_known_mean <- sum((exo1-50)^2)', 'Q_obs <- sum_sq_known_mean / sigma0_sq'])
      + '<p>p-valeur = P(Q ≤ Q_obs) sous H₀, la probabilité d\'être encore plus à gauche. <code>pchisq(q, df = …)</code> donne l\'aire <b>à gauche</b> de q sous la loi du khi-deux. '
      + '(Bilatéral : 2 × la plus petite des deux queues.)</p>',
    q: { p: 'Q_obs et n sont calculés. Écris l\'appel R qui donne la p-valeur.', saisie: {
      verifier: APD.codeR(['pchisq(Q_obs, df = n)', 'pchisq(Q_obs, n)', 'pchisq(Q_obs, df = 35)', 'pchisq(Q_obs, 35)', 'pchisq(Q_obs, df = n, lower.tail = TRUE)', 'pchisq(Q_obs, df = 35, lower.tail = TRUE)'],
        'Forme : pchisq(Q_obs, df = …). Combien de degrés de liberté, avec μ connue et 35 mesures ?'),
      aide: 'pchisq(…)', essai: 'pchisq(Q_obs, df = n)',
      ex: '[1] 0.01920886 : 0,0192 &lt; 0,05, on rejette H₀. Au risque 5 %, la variance est significativement inférieure à 100. ' + APD.verdict(true)
        + ' (Question 2 du prof, en bilatéral : sa fonction test_variance_mu_connue donnerait 0,0384, rejet aussi ; la cellule n\'est pas exécutée dans le notebook, la valeur est recalculée ici.)' } },
    async scene(S, r) {
      const cfg = r.repondu ? CFG_E1 : { ...CFG_E1, lignes: CFG_E1.lignes.slice(0, 3) };
      await taper(S, cfg, r.anim, 3);
      S.dessine(densite({ f: dchi(35), de: 0, a: 70, grad: [0, 20, 35, 50, 70], titre: 'Q sous H₀ : khi-deux à 35 ddl', x: 60, y: 220, w: 560, h: 130,
        rc: [[0, 22.465]], pv: r.repondu ? [[0, 19.93243]] : [], obs: 19.93243, lab: 'Q = 19,93', note: 'en rouge : région critique à gauche, α = 5 %' }));
      await poserTampon(S, r, 770, 300, true);
    } },

  { titre: 'Mission accomplie', fin: true,
    texte: 'Trois copies rédigées, avec les données et les sorties du prof.'
      + H.cle('deux moyennes : <b>shapiro.test</b> sur chaque échantillon → <b>var.test(x1, x2)</b> → Student (<code>var.equal = TRUE</code>) si l\'égalité est conservée, Welch (défaut) sinon → <b>t.test</b>. '
        + 'Deux variances : <b>var.test</b> avec le bon <code>alternative</code>. Une variance à moyenne connue : Q = Σ(xᵢ − μ)²/σ₀², <b>pchisq(Q, n)</b>. '
        + 'Toujours : p-valeur &lt; α → on rejette H₀, risque α ; sinon on conserve, risque β.'),
    scene(S) { S.dessine(arbre({ chemin: ['E', 'quanti', 'p1', 'p2', 'vari', 'moy2', 'f3', 'f5', 'f7'], shapiro: true })); } }
];
const B2 = [
  { type: 'data', titre: 'Exercice 5', sous: 'deux moyennes · α = 5 %', champs: [
    [0, 'Données', 'x_exo5, y_exo5 : 40 mesures chacun'], [1, 'H₀ / H₁', 'm₁ = m₂ / m₁ ≠ m₂ · "two.sided"'],
    [2, 'Normalité de y', 'shapiro.test(y_exo5) : p = 0,5572'], [3, 'Normalité', 'conservée (0,1349 et 0,5572)'],
    [4, 'Variances', 'var.test(x_exo5, y_exo5)'], [5, 'Décision', 'p = 0,01712 : variances différentes'],
    [6, 'Test', 't.test(x_exo5, y_exo5) · Welch'], [7, 'Sortie', 't = 2,5664 · ν = 68,588 · p = 0,01246'], [8, 'Conclusion', 'H₀ rejetée : moyennes différentes']] },
  { type: 'paquet', titre: 'Exercice 3', sous: 'deux variances · α = 10 %', champs: [
    [9, 'Test', 'var.test(fil_A, fil_B, alternative = "greater")'], [10, 'Sortie', 'F = 2,3976 · ddl 39 et 32 · p = 0,006387'], [10, 'Conclusion', 'H₀ rejetée : σ²(A) &gt; σ²(B)']] },
  { type: 'trame', titre: 'Exercice 1', sous: 'une variance, μ connue · α = 5 %', champs: [
    [11, 'Statistique', 'Q = 1993,24 / 100 = 19,93'], [12, 'p-valeur', 'pchisq(Q_obs, df = 35) = 0,0192'], [12, 'Conclusion', 'H₀ rejetée : σ² &lt; 100']] }
];
JEU.niveau('m10-n2', {
  panneauTitre: 'Ta copie',
  description: 'Les copies d\'examen des exercices 5, 3 et 1 de la session 7, la console R qui tape ton code, et la loi de la statistique sous H₀',
  astuce: 'Tape le code comme dans RStudio : espaces et guillemets sont tolérés. Ta copie, à droite, se remplit à chaque étape. Flèches ← → pour avancer ou reculer.',
  large: true,
  panneau: panneauCopie(B2, E2, 'Les réponses de ta copie s\'inscriront ici.'),
  etapes: E2
});

/* =====================================================================
   Niveau 3 · Exercices sur les tableaux — S8 association : cas 1 en entier (matrix, conditions, ddl, chisq.test, résidus
   standardisés), cas 2, souris (Yates par défaut, Fisher), yeux × cheveux (Fisher-Freeman-Halton simulé), cas 4 ;
   S8 tests multiples, exercice 2 (Holm, p.adjust).
   ===================================================================== */
const L1 = ['Court', 'Moyen', 'Long'], C1 = ['Faible', 'Importante'], V1 = [[470, 27], [350, 50], [380, 73]];
const A1 = [['441,78', '55,22'], ['355,56', '44,44'], ['402,67', '50,33']];
const R1 = [[5.07, -5.07], [-1.05, 1.05], [-4.16, 4.16]];
const COPIE_C1 = { titre: 'Cas 1 · dispersion et rang', sous: 'S8 association', x: 20, y: 14, w: 480, lignes: [
  'Un industriel veut savoir si la dispersion et le rang du',
  'calibre de pièces métalliques dépendent l\'un de l\'autre.',
  'Tester avec α = 5 %. Échantillonnage indépendant.', '', '', '', '', '', ''] };
const tabC1 = (o = {}) => grille({ x: 70, y: 112, lignes: L1, cols: C1, vals: V1, cw: 120, ch: 38, rw: 90, ...o });
const CFG_CH1 = { x: 20, y: 20, w: 500, lignes: cons('chisq.test(exo1)', CH1) };
const L2 = ['A', 'B'], C2 = ['S', 'SUE', 'SE'], V2 = [[115, 15, 10], [120, 12, 8]];
const LS = ['Contrôle', 'Traitement'], CS = ['Présente', 'Absente'], VS = [[19, 13], [21, 2]];
const LY = ['Marron', 'Noisette', 'Vert', 'Bleu'], CY = ['Brun', 'Châtain', 'Roux', 'Blond'];
const VY = [[14, 24, 5, 1], [3, 11, 3, 2], [1, 6, 3, 3], [4, 17, 4, 19]];
const AY = [[8.07, 21.27, 5.50, 9.17], [3.48, 9.18, 2.38, 3.96], [2.38, 6.28, 1.62, 2.71], [8.07, 21.27, 5.50, 9.17]];
const CFG_FYC = { x: 20, y: 214, w: 600, taille: 13, lignes: cons(['set.seed(123)', 'fisher.test(tab_yeux_cheveux, simulate.p.value = TRUE, B = 500000)'], FYC.slice(0, 6), false) };
const P8 = [0.001, 0.004, 0.006, 0.011, 0.018, 0.041, 0.12, 0.48], HOLM8 = [0.008, 0.028, 0.036, 0.055, 0.072, 0.123, 0.240, 0.480];
const SEUILS8 = P8.map((_, i) => 0.05 / (8 - i));

const E3 = [
  { titre: 'La mission', anim: true,
    texte: `Place aux tableaux de contingence. Première copie : le <b>cas 1</b> du prof, un tableau 3 × 2 de 1 350 pièces.
      <p>Ensuite : le cas 2 (photographies), deux tableaux à petits effectifs pour les <b>tests exacts</b> (souris, yeux et cheveux), puis une famille de 8 tests à corriger avec <b>p.adjust</b>.</p>`,
    async scene(S, r) {
      S.dessine(copie(COPIE_C1) + tabC1());
      const cartes = ['Cas 1 · rang × dispersion', 'Cas 2 · photographies', 'Tests exacts · souris, yeux', 'Tests multiples · p.adjust'];
      await progressif(S, r.anim, 4, k => cartes.slice(0, k).map((t, i) => `<g><rect x="560" y="${40 + i * 80}" width="310" height="58" rx="14" fill="${i ? '#fff' : '#e3f6ec'}" stroke="${i ? PALE : VERT}" stroke-width="2.5"/>${T(715, 75 + i * 80, t, `font-size="16" font-weight="800" fill="${ENCRE}"`)}</g>`).join(''), 300);
    } },

  { titre: 'Les hypothèses', source: 'S8 association · cas 1 ; partie 3',
    texte: 'Le prof identifie d\'abord la question : un lien entre deux variables qualitatives, donc un khi-deux d\'indépendance.',
    lecon: H.def('H₀ :', 'les deux variables sont <b>indépendantes</b>. C\'est sous H₀ qu\'on calcule le tableau théorique.')
      + H.def('H₁ :', 'elles sont <b>associées</b> (liées).')
      + '<p>Pas d\'argument <code>alternative</code> : le khi-deux mesure un écart au carré, il ne rejette que pour les <b>grandes</b> valeurs (région critique à droite).</p>',
    q: { p: 'Pour le cas 1, quelle est H₀ ?', colonne: true, o: [
      ['Le rang et la dispersion sont indépendants', true, 'C\'est l\'hypothèse de référence. Le prof écrit : H₀ « le rang et la dispersion sont indépendants » contre H₁ « ils sont associés ».'],
      ['Le rang et la dispersion sont associés', false, 'C\'est H₁. Le tableau théorique, qui sert de référence, se construit en supposant l\'indépendance : c\'est donc H₀.'],
      ['Les pièces longues ont plus souvent une dispersion importante', false, 'C\'est une description possible de l\'écart, qu\'on lira plus tard dans les résidus. H₀ porte sur l\'indépendance des deux variables.']] },
    scene(S, r) {
      S.dessine(copie(COPIE_C1) + tabC1());
      S.dessine(carte(540, 110, 340, r.repondu ? ['H₀ : indépendants', 'H₁ : associés'] : ['H₀ : ?', 'H₁ : ?'], { taille: 19, c: r.repondu ? VERT : ENCRE }));
    } },

  { titre: 'Saisir le tableau', source: 'S8 association · cas 1 ; partie 1',
    texte: 'À l\'examen, le tableau est sur la copie : il faut le saisir dans R.',
    lecon: '<p><code>matrix(c(…), nrow = 3)</code> range les valeurs <b>colonne par colonne</b> (par défaut). Avec <code>byrow = TRUE</code>, elles sont rangées ligne par ligne, comme pour les souris :</p>'
      + APD.r(['tab_souris <- matrix(c(19, 13,', '                       21,  2), nrow = 2, byrow = TRUE)'])
      + '<p><code>rownames</code> et <code>colnames</code> nomment ensuite les lignes et les colonnes.</p>',
    q: { p: 'Écris l\'appel matrix qui crée le tableau du cas 1 (3 lignes Court, Moyen, Long ; 2 colonnes Faible, Importante).', saisie: {
      verifier: APD.codeR(['matrix(c(470, 350, 380, 27, 50, 73), nrow = 3)', 'matrix(c(470, 350, 380, 27, 50, 73), 3)', 'matrix(c(470, 350, 380, 27, 50, 73), ncol = 2)',
        'matrix(c(470, 350, 380, 27, 50, 73), nrow = 3, ncol = 2)', 'matrix(c(470, 27, 350, 50, 380, 73), nrow = 3, byrow = TRUE)', 'matrix(c(470, 27, 350, 50, 380, 73), ncol = 2, byrow = TRUE)'],
        'Colonne par colonne : d\'abord les 3 « Faible », puis les 3 « Importante », et nrow = 3. Ou ligne par ligne avec byrow = TRUE.'),
      aide: 'matrix(c(…), …)', essai: 'matrix(c(470, 350, 380, 27, 50, 73), nrow = 3)',
      ex: 'C\'est l\'appel du prof : exo1 <- matrix(c(470,350,380,27,50,73),nrow=3). R affiche bien Court 470 27, Moyen 350 50, Long 380 73.' } },
    async scene(S, r) {
      S.dessine(T(450, 40, esc('c(470, 350, 380, 27, 50, 73)'), `font-size="18" font-weight="800" fill="${BLEU}" ${D.MONO}`));
      const ordre = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]];
      const dessin = k => { const vu = new Set(ordre.slice(0, k).map(([i, j]) => `${i}${j}`));
        return grille({ x: 240, y: 70, lignes: L1, cols: C1, vals: V1.map((l, i) => l.map((v, j) => vu.has(`${i}${j}`) ? v : '')), cw: 150, ch: 50, rw: 90,
          sous: (i, j) => vu.has(`${i}${j}`) ? `n° ${ordre.findIndex(([a, b]) => a === i && b === j) + 1}` : '', fond: (i, j) => vu.has(`${i}${j}`) ? '#e9f0ff' : '#fff' }); };
      await progressif(S, r.anim && r.repondu, r.repondu ? 6 : 0, dessin, 330);
      if (r.repondu) S.dessine(T(450, 345, 'rangé colonne par colonne (par défaut)', `font-size="15" font-weight="700" fill="${GRIS}"`));
    } },

  { titre: 'Les conditions', source: 'S8 association · cas 1 ; partie 3',
    texte: 'Temps 3 : le khi-deux n\'est valable que sous conditions.',
    lecon: '<ol><li>échantillonnage indépendant (donné par l\'énoncé) ;</li><li>effectif total <b>n ≥ 50</b> ;</li><li>tous les <b>effectifs attendus ≥ 5</b>, avec c<sub>ij</sub> = (total de la ligne × total de la colonne) / n.</li></ol>'
      + APD.r(['sum(exo1)', 'chisq.test(exo1)$expected'], ['[1] 1350', ...EXP1]),
    q: { p: 'Les conditions du khi-deux sont-elles remplies ?', colonne: true, o: [
      ['Oui : n = 1 350 ≥ 50, et le plus petit effectif attendu vaut 44,44 ≥ 5', true, 'Les trois conditions sont vérifiées (l\'échantillonnage indépendant est donné par l\'énoncé). On peut appliquer le khi-deux.'],
      ['Non : la case « Court, Importante » ne contient que 27 pièces, moins que 50', false, '27 est un effectif observé d\'une case. La condition n ≥ 50 porte sur le total, et la condition ≥ 5 sur les effectifs attendus.'],
      ['Non : les effectifs attendus ne sont pas des entiers', false, 'C\'est normal : un effectif attendu est une moyenne, pas un comptage. Seule compte la condition ≥ 5.']] },
    scene(S, r) {
      S.dessine(grille({ x: 160, y: 40, lignes: L1, cols: C1, vals: V1, cw: 190, ch: 60, rw: 100, sous: (i, j) => `attendu ${A1[i][j]}`,
        fond: (i, j) => r.repondu && i === 1 && j === 1 ? '#e3f6ec' : '#fff' }));
      S.dessine(T(450, 290, 'n = 1 350', `font-size="20" font-weight="800" fill="${ENCRE}"`) + (r.repondu ? T(450, 330, 'plus petit attendu : 44,44 ≥ 5', `font-size="17" font-weight="800" fill="${VERT}"`) : ''));
    } },

  { titre: 'Les degrés de liberté', source: 'S8 association · partie 3',
    texte: 'Avant de lancer le test, on sait déjà ce que R doit afficher comme degrés de liberté.',
    lecon: `<p>Statistique :</p>${APD.f(`χ²(obs) = Σ ${APD.frac('(m<sub>ij</sub> − c<sub>ij</sub>)²', 'c<sub>ij</sub>')}`)}`
      + '<p>Sous H₀, elle suit approximativement une loi du khi-deux à <b>(I − 1)(J − 1)</b> degrés de liberté, I lignes et J colonnes : les marges étant fixées, seules (I − 1)(J − 1) cases sont libres.</p>',
    q: { p: 'Combien de degrés de liberté pour le tableau du cas 1 ?', saisie: {
      verifier: APD.nombre(2, 0, 'I = 3 lignes, J = 2 colonnes : (I − 1)(J − 1).'), aide: 'un entier', essai: '2',
      ex: '(3 − 1)(2 − 1) = 2. R l\'affichera (df = 2) : c\'est une vérification que le tableau est bien saisi.' } },
    scene(S, r) {
      S.dessine(grille({ x: 220, y: 50, lignes: L1, cols: C1, vals: V1.map((l, i) => l.map((v, j) => r.repondu && (j === 1 || i === 2) ? '' : v)), cw: 150, ch: 56, rw: 90,
        fond: (i, j) => !r.repondu ? '#fff' : (j === 0 && i < 2 ? '#e9f0ff' : '#f4f7fc'), sous: (i, j) => r.repondu ? (j === 0 && i < 2 ? 'libre' : 'déduite') : '' }));
      S.dessine(T(160, 160, 'I = 3', `font-size="18" font-weight="800" fill="${ORANGE}"`) + T(535, 40, 'J = 2', `font-size="18" font-weight="800" fill="${ORANGE}"`)
        + (r.repondu ? T(450, 330, '(3 − 1)(2 − 1) = 2 cases libres', `font-size="18" font-weight="800" fill="${BLEU}"`) : ''));
    } },

  { titre: 'Lancer le test', source: 'S8 association · cas 1',
    texte: 'Temps 4 : l\'appel R.',
    lecon: '<p><code>chisq.test(tab)</code> calcule tout : effectifs attendus, statistique, degrés de liberté, p-valeur. '
      + 'Pour un tableau 2 × 2 seulement, il ajoute par défaut la correction de Yates ; pour un 3 × 2, il n\'y a rien à préciser.</p>',
    q: { p: 'Écris l\'appel du test sur le tableau exo1.', saisie: {
      verifier: APD.codeR(['chisq.test(exo1)', 'chisq.test(x = exo1)', 'chisq.test(exo1, correct = FALSE)', 'chisq.test(exo1, correct = TRUE)'], 'Une seule fonction, un seul argument : le tableau exo1.'),
      aide: 'chisq.test(…)', essai: 'chisq.test(exo1)',
      ex: 'C\'est l\'appel du prof. (Dans la sortie enregistrée du notebook, la ligne data: affiche « exo41 », un ancien nom de variable ; ici, réexécutée, elle affiche exo1.)' } },
    async scene(S, r) {
      if (!r.repondu) { S.dessine(APD.console({ ...CFG_CH1, lignes: ['> '] })); S.dessine(tabC1({ x: 520, y: 40, cw: 120, rw: 70 })); return; }
      await taper(S, CFG_CH1, r.anim);
      S.dessine(tabC1({ x: 520, y: 220, cw: 120, rw: 70 }));
    } },

  { titre: 'Lire la sortie et décider', source: 'S8 association · cas 1',
    texte: 'Temps 5 et 6.',
    lecon: APD.r(['chisq.test(exo1)'], CH1)
      + '<p>X-squared = 28,491 : la statistique. df = 2 : comme prévu. p-value = <b>6.505e-07</b>, c\'est-à-dire 6,505 × 10⁻⁷ = 0,0000006505 (« e-07 » : × 10⁻⁷).</p>',
    q: { p: 'Que décides-tu au risque 5 % ?', colonne: true, o: [
      ['6,5 × 10⁻⁷ &lt; 0,05 : on rejette H₀, le rang et la dispersion sont associés (risque α = 5 %)', true, 'Le prof : « D₁ donc rejet de H₀ : les deux variables sont significativement associées ». Le risque associé est un risque de première espèce de 5 %. ' + APD.verdict(true)],
      ['6,505 &gt; 0,05 : on conserve H₀', false, '« e-07 » veut dire « × 10⁻⁷ » : la p-valeur vaut 0,00000065, minuscule.'],
      ['28,491 &gt; 0,05 : on rejette H₀', false, 'La décision est la bonne, mais pas le raisonnement : on compare la p-valeur à α, pas la statistique. 28,491 se comparerait au quantile qchisq(0.95, 2) = 5,99.']] },
    async scene(S, r) {
      const c = { ...CFG_CH1, y: 14, lignes: cons('chisq.test(exo1)', CH1, false) };
      S.dessine(APD.console(c) + surligne(c, 'p-value = 6.505e-07'));
      S.dessine(densite({ f: dchi(2), de: 0, a: 32, grad: [0, 5.99, 10, 20, 30], titre: 'χ² sous H₀ : khi-deux à 2 ddl', x: 60, y: 190, w: 560, h: 160,
        rc: [[5.991, 32]], obs: 28.491, lab: 'χ² = 28,5', note: 'en rouge : région critique, au-delà de 5,99' }));
      await poserTampon(S, r, 770, 290, true);
    } },

  { titre: 'Où est l\'écart ? Les résidus', source: 'S8 association · partie 5 ; cas 1',
    texte: 'Le test dit <b>si</b> les variables sont liées. Les résidus disent <b>où</b>.',
    lecon: '<p>Les <b>écarts réduits</b> (résidus standardisés) se lisent comme des valeurs d\'une loi normale centrée réduite : au-delà de <b>2 en valeur absolue</b>, la case est anormale. '
      + 'Positif : plus d\'individus qu\'attendu sous l\'indépendance ; négatif : moins.</p>' + APD.r(['round(chisq.test(exo1)$stdres, 2)'], STD1),
    q: { p: 'Quelle case a, le plus nettement, plus de pièces qu\'attendu ? (tu peux cliquer dans le tableau)', o: [
      ['Court, Faible', true, '+5,07 : bien au-delà de 2. Les pièces courtes ont plus souvent une dispersion faible ; symétriquement, les longues ont plus souvent une dispersion importante (+4,16).', 'c00'],
      ['Long, Importante', false, '+4,16 est positif et anormal aussi, mais plus petit que +5,07.', 'c21'],
      ['Court, Importante', false, '−5,07 : moins de pièces qu\'attendu, pas plus.', 'c01']] },
    scene(S, r) {
      S.dessine(grille({ x: 200, y: 40, lignes: L1, cols: C1, vals: R1.map(l => l.map(v => (v > 0 ? '+' : '') + APD.num(v))), cw: 180, ch: 70, rw: 100,
        sous: (i, j) => `observé ${V1[i][j]}`, k: (i, j) => `c${i}${j}`,
        fond: (i, j) => { const v = R1[i][j]; return v > 2 ? (r.repondu && i === 0 && j === 0 ? '#9fc0ff' : '#dbe7ff') : v < -2 ? '#fde0dd' : '#fff'; } }));
      S.dessine(T(450, 330, 'bleu : plus qu\'attendu (> 2) · rouge : moins qu\'attendu (&lt; −2)', `font-size="14" font-weight="700" fill="${GRIS}"`));
    } },

  { titre: 'Cas 2 : les photographies', source: 'S8 association · cas 2',
    texte: 'Deux procédés A et B ; photos satisfaisantes (S), sur-exposées (SUE), sous-exposées (SE). Y a-t-il indépendance entre la qualité et le procédé ?',
    lecon: '<p>Même méthode. Conditions : n = 280 ≥ 50 ; effectifs attendus 117,5 ; 13,5 et 9 sur chaque ligne, tous ≥ 5 ; échantillonnage indépendant.</p>'
      + APD.r(['exo2 <- matrix(c(115, 120, 15, 12, 10, 8), nrow = 2)', 'chisq.test(exo2)'], CH2)
      + '<p>Si l\'on conserve H₀, le risque associé est le risque de seconde espèce β, qu\'il faudrait évaluer.</p>',
    q: { p: 'Quelle conclusion écris-tu ?', colonne: true, o: [
      ['0,718 &gt; 0,05 : on ne peut pas rejeter l\'indépendance ; le risque associé est β, à évaluer', true, 'C\'est la conclusion du prof : test non significatif au seuil de 5 %, avec un risque de seconde espèce qu\'il faudrait évaluer. ' + APD.verdict(false)],
      ['On a prouvé que la qualité ne dépend pas du procédé', false, 'Conserver H₀ n\'est pas la prouver : on n\'a pas assez d\'éléments pour la rejeter.'],
      ['On rejette H₀, car 0,718 est une grande p-valeur', false, 'C\'est l\'inverse : on rejette quand la p-valeur est petite (inférieure à α).']] },
    async scene(S, r) {
      S.dessine(grille({ x: 30, y: 20, lignes: L2, cols: C2, vals: V2, cw: 110, ch: 52, rw: 50, sous: (i, j) => `attendu ${['117,5', '13,5', '9'][j]}` }));
      S.dessine(densite({ f: dchi(2), de: 0, a: 12, grad: [0, 2, 4, 5.99, 8, 10, 12], titre: 'χ² sous H₀ : 2 ddl', x: 60, y: 210, w: 560, h: 140,
        rc: [[5.991, 12]], pv: r.repondu ? [[0.66194, 12]] : [], obs: 0.66194, lab: 'χ² = 0,66', note: 'p-valeur = 0,7182' }));
      S.dessine(T(600, 60, 'X-squared = 0.66194, df = 2', `font-size="14" font-weight="700" fill="${ENCRE}" text-anchor="start" ${D.MONO}`) + T(600, 84, 'p-value = 0.7182', `font-size="14" font-weight="700" fill="${ENCRE}" text-anchor="start" ${D.MONO}`));
      await poserTampon(S, r, 770, 290, false);
    } },

  { titre: 'Un 2 × 2 : Yates et Fisher', source: 'S8 association · parties 4 et 6',
    texte: 'Les souris d\'Essenbergs (Science, 1952) : groupe contrôle ou exposé à la fumée, tumeur présente ou absente.',
    lecon: '<p>Pour un tableau <b>2 × 2</b>, <code>chisq.test(tab)</code> applique <b>par défaut</b> la correction de continuité de Yates (on retire 1/2 à chaque écart) ; '
      + 'il faut <code>correct = FALSE</code> pour le khi-deux classique.</p><p>Le test <b>exact</b> de Fisher, <code>fisher.test(tab)</code>, utilise la loi hypergéométrique (tirage sans remise) : aucune condition sur les effectifs. Les quatre p-valeurs du prof :</p>'
      + H.table(['Test', 'p-valeur'], [['khi-deux, correct = FALSE', '0,0087'], ['khi-deux avec Yates (défaut)', '0,0206'], ['Fisher exact', '0,0130'], ['Barnard (package Barnard, sortie du notebook)', '0,0094']])
      + '<p>Elles diffèrent, c\'est normal : le test se choisit <b>avant</b>, d\'après les conditions, pas d\'après la p-valeur qui arrange.</p>',
    q: { p: 'Que calcule chisq.test(tab_souris), sans autre argument ?', colonne: true, o: [
      ['Le khi-deux avec la correction de Yates (p = 0,0206)', true, 'Pour un 2 × 2, R corrige par défaut : X-squared = 5,3625 au lieu de 6,8781. Il faut correct = FALSE pour la version classique.'],
      ['Le khi-deux classique (p = 0,0087)', false, 'Celui-là demande correct = FALSE. Pour un 2 × 2, R applique Yates par défaut.'],
      ['Le test exact de Fisher (p = 0,0130)', false, 'Le test exact s\'obtient avec fisher.test, pas avec chisq.test.']] },
    scene(S, r) {
      S.dessine(grille({ x: 30, y: 30, lignes: LS, cols: CS, vals: VS, cw: 110, ch: 52, rw: 100, titre: 'Souris (n = 55)' }));
      const vals = [0.0087, 0.0206, 0.0130, 0.0094], noms = ['khi-deux', 'Yates', 'Fisher', 'Barnard'];
      S.dessine(barres({ x: 420, y: 60, w: 400, h: 230, max: 0.06, series: [{ vals, c: ok => ok ? BLEU : PALE }], noms }));
      if (r.repondu) S.dessine(`<rect x="${420 + 100 + 6}" y="40" width="88" height="280" rx="10" fill="none" stroke="${JAUNE}" stroke-width="3.5"/>` + T(570, 345, 'chisq.test(tab_souris)', `font-size="13" font-weight="700" fill="${ENCRE}" ${D.MONO}`));
    } },

  { titre: 'Petits effectifs : Fisher-Freeman-Halton', source: 'S8 association · partie 7',
    texte: 'Couleur des yeux et des cheveux de 120 personnes, un tableau 4 × 4.',
    lecon: '<p>Six effectifs attendus sont ≤ 5, dont quatre ≤ 3 : le khi-deux est exclu. Au-delà de 2 × 2, <code>fisher.test</code> fait le test de <b>Fisher-Freeman-Halton</b>. '
      + 'Le nombre de tableaux à examiner est astronomique : on <b>simule</b> la p-valeur, avec <code>simulate.p.value = TRUE</code> et <code>B</code> le nombre de tableaux tirés ; '
      + '<code>set.seed</code> permet de retrouver la même valeur. (Sans simulation, R s\'arrête sur une erreur : le calcul exact est trop lourd.)</p>',
    q: { p: 'Écris l\'appel du prof : test exact sur tab_yeux_cheveux, p-valeur simulée sur 500 000 tableaux.', saisie: {
      verifier: APD.codeR(['fisher.test(tab_yeux_cheveux, simulate.p.value = TRUE, B = 500000)', 'fisher.test(tab_yeux_cheveux, simulate.p.value = TRUE, B = 5e5)', 'fisher.test(tab_yeux_cheveux, simulate.p.value = TRUE, B = 5e+05)'],
        'Forme : fisher.test(tab_yeux_cheveux, simulate.p.value = TRUE, B = …).'),
      aide: 'fisher.test(…)', essai: 'fisher.test(tab_yeux_cheveux, simulate.p.value = TRUE, B = 500000)',
      ex: 'Avec set.seed(123) : p-value = 0.000168 &lt; 0,05. Dépendance significative entre la couleur des yeux et celle des cheveux, avec un risque de première espèce de 5 %. (Le texte du notebook cite 0,000194 : une autre simulation.) ' + APD.verdict(true) } },
    async scene(S, r) {
      S.dessine(grille({ x: 20, y: 0, lignes: LY, cols: CY, vals: VY, cw: 92, ch: 44, rw: 82, sous: (i, j) => `att. ${APD.num(AY[i][j])}`, fond: (i, j) => AY[i][j] <= 5 ? '#fde0dd' : '#fff' }));
      S.dessine(`<rect x="500" y="40" width="22" height="16" rx="3" fill="#fde0dd" stroke="${PALE}"/>` + T(530, 53, 'effectif attendu ≤ 5 : 6 cases', `font-size="14" font-weight="700" fill="${ROUGE}" text-anchor="start"`)
        + T(530, 80, 'khi-deux exclu → test exact', `font-size="14" font-weight="700" fill="${ENCRE}" text-anchor="start"`));
      if (r.repondu) { await taper(S, CFG_FYC, r.anim); await poserTampon(S, r, 760, 150, true); }
      else S.dessine(APD.console({ ...CFG_FYC, lignes: ['> set.seed(123)', '> '] }));
    } },

  { titre: 'Cas 4 : les deux tests concordent', source: 'S8 association · cas 4',
    texte: 'Le prof demande de reprendre les trois cas avec un test exact. Résultats, réexécutés :',
    lecon: H.table(['Cas', 'khi-deux', 'Fisher-Freeman-Halton', 'Décision à 5 %'], [['1 · rang × dispersion', '6,5 × 10⁻⁷', '2,4 × 10⁻⁷', 'association'], ['2 · photographies', '0,718', '0,733', 'indépendance non rejetée'], ['3 · laminoir', '5,0 × 10⁻²⁹', '7,2 × 10⁻²⁴', 'association']])
      + '<p>(Cas 3, laminoir : X-squared = 130,31, df = 2. Le notebook écrit H₁ « le type et la catégorie sont indépendants » : c\'est une coquille, il faut lire « associés ».)</p>',
    q: { p: 'Pourquoi les deux tests donnent-ils ici les mêmes conclusions ?', colonne: true, o: [
      ['Les conditions du khi-deux étaient remplies : son approximation est bonne', true, 'Dans les trois cas, n ≥ 50 et tous les effectifs attendus sont ≥ 5. Le test exact confirme alors le khi-deux.'],
      ['Parce que les deux tests donnent toujours la même p-valeur', false, 'Les p-valeurs diffèrent (6,5 × 10⁻⁷ contre 2,4 × 10⁻⁷ pour le cas 1) : ce sont deux statistiques différentes. Seules les décisions coïncident.'],
      ['Parce que fisher.test ne traite que les tableaux 2 × 2', false, 'Au-delà de 2 × 2, fisher.test fait le test de Fisher-Freeman-Halton : c\'est ce qu\'il a calculé ici sur des tableaux 3 × 2 et 2 × 3.']] },
    scene(S, r) {
      const lignes = [['Cas 1', '6,5 × 10⁻⁷', '2,4 × 10⁻⁷', 'association', true], ['Cas 2', '0,718', '0,733', 'H₀ conservée', false], ['Cas 3', '5,0 × 10⁻²⁹', '7,2 × 10⁻²⁴', 'association', true]];
      let s = T(330, 50, 'chisq.test', `font-size="15" font-weight="800" fill="${ENCRE}" ${D.MONO}`) + T(540, 50, 'fisher.test', `font-size="15" font-weight="800" fill="${ENCRE}" ${D.MONO}`) + T(750, 50, 'décision', `font-size="15" font-weight="800" fill="${ENCRE}"`);
      lignes.forEach(([c, a, b, d, rej], i) => { const y = 80 + i * 90;
        s += `<rect x="60" y="${y}" width="790" height="70" rx="14" fill="#fff" stroke="${PALE}" stroke-width="2"/>` + T(130, y + 42, c, `font-size="18" font-weight="800" fill="${ENCRE}"`)
          + T(330, y + 42, a, `font-size="17" font-weight="800" fill="${rej ? ROUGE : VERT}"`) + T(540, y + 42, b, `font-size="17" font-weight="800" fill="${rej ? ROUGE : VERT}"`)
          + T(750, y + 42, d, `font-size="16" font-weight="800" fill="${rej ? ROUGE : VERT}"`); });
      if (r.repondu) s += T(450, 370, 'conditions du khi-deux remplies dans les trois cas → mêmes décisions', `font-size="15" font-weight="800" fill="${BLEU}"`);
      S.dessine(s);
    } },

  { titre: 'Plusieurs tests : p.adjust', source: 'S8 tests multiples · exercice 2 ; parties 6 et 10',
    texte: 'Dernier exercice : huit tests, huit p-valeurs 0,001 ; 0,004 ; 0,006 ; 0,011 ; 0,018 ; 0,041 ; 0,12 ; 0,48. Il faut contrôler le risque global.',
    lecon: '<p>Procédure de <b>Holm</b> : on range les p-valeurs par ordre croissant et on compare p<sub>(i)</sub> à α/(m − i + 1), soit α/8, α/7, α/6… ; '
      + 'au premier échec, on s\'arrête et tout le reste est conservé (escalier orange). En R, plus simple : on ajuste les p-valeurs et on les compare à α.</p>'
      + APD.r(['p <- c(0.001, 0.004, 0.006, 0.011, 0.018, 0.041, 0.12, 0.48)', 'p.adjust(p, method = "holm")    # ou method = "bonferroni"']),
    q: { p: 'Les 8 p-valeurs sont dans p. Écris l\'appel qui les ajuste par la méthode de Holm.', saisie: {
      verifier: APD.codeR(['p.adjust(p, method = "holm")', 'p.adjust(p, "holm")'], 'Forme : p.adjust(p, method = "…").'),
      aide: 'p.adjust(…)', essai: 'p.adjust(p, method = "holm")',
      ex: '[1] 0.008 0.028 0.036 0.055 0.072 0.123 0.240 0.480 : ce sont les p-valeurs ajustées, à comparer à 0,05.' } },
    async scene(S, r) {
      S.dessine(barres({ x: 80, y: 40, w: 720, h: 230, max: 0.06, series: [{ vals: P8, c: ok => ok ? '#f59e0b' : '#fcd9a8' }], escalier: SEUILS8, noms: P8.map(p => APD.num(p)) }));
      S.dessine(T(90, 26, 'p-valeurs brutes · escalier orange : seuils de Holm α/(m − i + 1)', `font-size="14" font-weight="700" fill="${ENCRE}" text-anchor="start"`));
      if (r.repondu) await taper(S, { x: 80, y: 300, w: 720, lignes: cons('p.adjust(p, method = "holm")', ['[1] 0.008 0.028 0.036 0.055 0.072 0.123 0.240 0.480']) }, r.anim);
    } },

  { titre: 'Lire les p-valeurs ajustées', source: 'S8 tests multiples · exercice 2',
    texte: 'Chaque p-valeur ajustée se compare directement au risque global α = 5 %.',
    lecon: APD.r(['p.adjust(p, method = "holm")'], ['[1] 0.008 0.028 0.036 0.055 0.072 0.123 0.240 0.480'])
      + '<p>C\'est la même décision que l\'escalier : à l\'étape 4, 0,011 &gt; 0,05/5 = 0,01, arrêt.</p>',
    q: { p: 'Combien d\'hypothèses rejette-t-on au risque global de 5 % ?', saisie: {
      verifier: APD.nombre(3, 0, 'Compte les p-valeurs ajustées inférieures à 0,05.'), aide: 'un entier', essai: '3',
      ex: '0,008 ; 0,028 et 0,036 sont sous 0,05 ; 0,055 ne passe pas. Trois rejets, cinq hypothèses conservées. Sans correction, on en aurait rejeté six.' } },
    async scene(S, r) {
      const g = S.dessine(`<g>${barres({ x: 80, y: 50, w: 720, h: 250, max: 0.12, series: [{ vals: HOLM8, c: ok => ok ? VERT : PALE }], noms: HOLM8.map(p => APD.num(p)) })}</g>`);
      S.dessine(T(90, 30, 'p-valeurs ajustées par Holm', `font-size="15" font-weight="800" fill="${ENCRE}" text-anchor="start"`));
      if (r.repondu) { S.dessine(T(450, 370, '3 rejets (en vert)', `font-size="18" font-weight="800" fill="${VERT}"`)); if (r.anim) await S.apparait(g, 300); }
    } },

  { titre: 'Mission accomplie', fin: true,
    texte: 'Tu as traité les tableaux du prof, du plus simple au plus délicat.'
      + H.cle('tableau de contingence : <b>matrix(c(…), nrow = …)</b> (rempli colonne par colonne), H₀ « indépendants » ; conditions <b>n ≥ 50</b> et <b>effectifs attendus ≥ 5</b> (<code>$expected</code>) ; '
        + '<b>chisq.test(tab)</b>, ddl (I − 1)(J − 1), Yates par défaut en 2 × 2 ; <code>$stdres</code> au-delà de 2 dit où est l\'écart ; sinon <b>fisher.test(tab)</b>, avec <code>simulate.p.value = TRUE</code> pour les grands tableaux. '
        + 'Plusieurs tests : <b>p.adjust(p, method = "holm")</b>, puis comparaison à α.'),
    scene(S) { S.dessine(arbre({ chemin: ['E', 'quali', 'eff', 'f8', 'f9'], padjust: true })); } }
];
const B3 = [
  { type: 'data', titre: 'Cas 1', sous: 'rang × dispersion · α = 5 %', champs: [
    [0, 'Tableau', '3 × 2, n = 1 350'], [1, 'H₀ / H₁', 'indépendants / associés'], [2, 'Saisie', 'matrix(c(470, 350, 380, 27, 50, 73), nrow = 3)'],
    [3, 'Conditions', 'n ≥ 50 · plus petit attendu 44,44 ≥ 5'], [4, 'ddl', '(3 − 1)(2 − 1) = 2'], [5, 'Test', 'chisq.test(exo1)'],
    [6, 'Sortie', 'X² = 28,491 · df = 2 · p = 6,5 × 10⁻⁷'], [6, 'Conclusion', 'H₀ rejetée : associés'], [7, 'Où ?', 'court-faible +5,07 · long-importante +4,16']] },
  { type: 'paquet', titre: 'Cas 2 et tests exacts', champs: [
    [8, 'Cas 2', 'p = 0,7182 : indépendance non rejetée'], [9, '2 × 2', 'chisq.test : Yates par défaut'],
    [10, 'Petits effectifs', 'fisher.test(…, simulate.p.value = TRUE, B = 500000)'], [11, 'Cas 4', 'mêmes décisions qu\'avec le khi-deux']] },
  { type: 'trame', titre: 'Tests multiples', champs: [[12, 'Ajustement', 'p.adjust(p, method = "holm")'], [13, 'Rejets', '3 sur 8 (6 sans correction)']] }
];
JEU.niveau('m10-n3', {
  panneauTitre: 'Ta copie',
  description: 'Les tableaux de contingence du prof, la console R, la loi du khi-deux sous H₀, les résidus et les p-valeurs ajustées',
  astuce: 'Les effectifs attendus et les résidus s\'affichent dans les cases. Ta copie, à droite, se remplit à chaque étape. Flèches ← → pour avancer ou reculer.',
  large: true,
  panneau: panneauCopie(B3, E3, 'Les réponses de ta copie s\'inscriront ici.'),
  etapes: E3
});

/* =====================================================================
   Niveau 4 · Examen blanc — S7 exercice 2 de bout en bout (variance, moyenne inconnue : arbre, H0/H1, shapiro.test,
   Q = (n − 1)σ̂²/σ0², région critique, sigma.test, décision, conclusion, taille pour une puissance de 0,95),
   puis le réseau bayésien du diabète (session4) : factorisation et P(D = OUI) par les probabilités totales.
   ===================================================================== */
const COPIE_EB = { titre: 'Examen blanc · APD', sous: 'S7 · S4', x: 20, y: 14, w: 500, lignes: [
  `${gras('Exercice A.')} On observe l'échantillon ${cod('data_exo2')} :`,
  `${cod('1.16, 2.7, -0.06, 2.01, 1.65, 0.89, …')}  (31 valeurs)`,
  '1. Tester H₀ : σ² = 4 contre H₁ : σ² ≠ 4, au risque 5 %.',
  '2. Quelle taille faut-il pour une puissance d\'au moins',
  '    0,95 si le vrai écart-type vaut 3 ?', '',
  `${gras('Exercice B.')} Réseau bayésien du diabète :`,
  'S → C,  S → D,  H → D,  D → I,  I → Hy.',
  '1. Écrire la loi jointe.   2. Calculer P(D = OUI).'] };
const DATA2 = [1.16, 2.7, -0.06, 2.01, 1.65, 0.89, 0.06, -1.28, 3.89, 3.18, -0.45, 1.93, 1.53, 2.06, 1.9, 1.27, 2.62, 0.85, 1.1, 1.37, 0.33, 3.95, 0.79, 2.08, -0.12, 1.52, 3.25, 0.89, 2.43, 2.08, 1.23];
const CFG_SH2 = { x: 20, y: 30, w: 470, lignes: cons('shapiro.test(data_exo2)', SH2) };
const CFG_SIG = { x: 20, y: 14, w: 560, taille: 13, lignes: ['> # sortie recopiée du notebook (TeachingDemos absent ici)', ...cons('TeachingDemos::sigma.test(data_exo2, sigmasq = 4)', SIG2.slice(0, 8), false)] };
const PUIS = [[5, 0.2976], [10, 0.4902], [15, 0.638], [20, 0.7477], [25, 0.8268], [30, 0.8827], [35, 0.9214], [40, 0.9479], [45, 0.9657], [50, 0.9776], [55, 0.9855], [60, 0.9907]];
/* le DAG du diabète ; fac : afficher le facteur de chaque nœud */
const DAG = { S: [300, 80], H: [560, 80], C: [160, 200], D: [430, 200], I: [580, 300], Hy: [780, 300] };
const FACT = { S: 'P(s)', H: 'P(h)', C: 'P(c | s)', D: 'P(d | h, s)', I: 'P(i | d)', Hy: 'P(hy | i)' };
function dag({ fac = false, ech = 1, dx = 0, dy = 0, lit = [] } = {}) {
  const p = k => [DAG[k][0] * ech + dx, DAG[k][1] * ech + dy], r = 28 * ech;
  let s = [['S', 'C'], ['S', 'D'], ['H', 'D'], ['D', 'I'], ['I', 'Hy']].map(([a, b]) => APD.arc(p(a), p(b), { oriente: true, r, couleur: ENCRE, ep: 3 })).join('');
  Object.keys(DAG).forEach(k => { const [x, y] = p(k);
    s += APD.noeud(x, y, k, { r, fond: lit.includes(k) ? '#fff3c4' : '#fff', couleur: '#7c3aed', taille: 15 * Math.max(ech, .8) })
      + (fac ? T(x, y + r + 22, FACT[k], `font-size="15" font-weight="800" fill="#7c3aed"`) : ''); });
  return s;
}

const E4 = [
  { titre: 'La mission', anim: true,
    texte: `<b>Examen blanc.</b> Deux exercices, comme le jour J : l'<b>exercice 2</b> de la session 7 (une variance, de bout en bout) et une question de cours sur le <b>réseau bayésien</b> du diabète.
      <p>Cette fois, c'est toi qui mènes chaque temps de la méthode. « Le cours » ne fait que rappeler la règle utile.</p>`,
    async scene(S, r) {
      S.dessine(copie(COPIE_EB));
      const X = v => 570 + (v + 1.5) / 6 * 300;
      const pile = {}; let pts = '';
      DATA2.forEach(v => { const b = Math.round(v / 0.25); pile[b] = (pile[b] || 0) + 1; pts += `<circle cx="${X(b * 0.25).toFixed(1)}" cy="${140 - (pile[b] - 1) * 9}" r="4.2" fill="${BLEU}" opacity=".8"/>`; });
      const g = S.dessine(`<g><path d="M560 146H880" stroke="${GRIS}" stroke-width="1.5"/>${[-1, 0, 1, 2, 3, 4].map(v => T(X(v), 166, v, `font-size="12.5" fill="${GRIS}"`)).join('')}${T(570, 60, 'data_exo2 (31 valeurs)', `font-size="14" font-weight="800" fill="${BLEU}" text-anchor="start" ${D.MONO}`)}${pts}`
        + `${dag({ ech: 0.42, dx: 520, dy: 200 })}</g>`);
      if (r.anim) await S.apparait(g, 700);
    } },

  { titre: 'Identifier le test', source: 'S7 · exercice 2 ; S6b · partie 4',
    texte: 'Temps 2, en premier ici : où mène l\'arbre ?',
    lecon: '<p>Rappel des questions : mesures ou catégories ? une ou deux populations (valeur de référence ?) ? moyenne ou variance ? l\'autre paramètre est-il <b>donné</b> par l\'énoncé ? '
      + 'Une variance à moyenne <b>connue</b> : khi-deux à n ddl ; à moyenne <b>inconnue</b> (estimée par x̄) : khi-deux à n − 1 ddl.</p>',
    q: { p: 'Exercice A : quelle feuille de l\'arbre ? (tu peux cliquer)', colonne: true, o: [
      ['m inconnue · pchisq(Q, n − 1), sigma.test', true, 'Une population (référence σ₀² = 4), une variance, et l\'énoncé ne donne pas la moyenne : on l\'estime, ce qui coûte un degré de liberté. Khi-deux à 30 ddl.', 'f4'],
      ['m connue · pchisq(Q, n)', false, 'Il faudrait que l\'énoncé donne la moyenne μ. Ici, seules les 31 valeurs sont données : la moyenne doit être estimée.', 'f3'],
      ['les variances · var.test(x1, x2)', false, 'var.test compare deux échantillons. Ici, un seul échantillon est comparé à une valeur de référence, σ₀² = 4.', 'f5']] },
    scene: (S, r) => arbreAnime(S, { chemin: r.repondu ? ['E', 'quanti', 'p1', 'vari', 'f4'] : ['E'], cle: !r.repondu, shapiro: r.repondu }, r.anim && r.repondu, 1) },

  { titre: 'Hypothèses et sens', source: 'S7 · exercice 2',
    texte: 'Temps 1 : H₀ : σ² = 4 contre H₁ : σ² ≠ 4.',
    lecon: '<p>H₁ « ≠ » : test <b>bilatéral</b>. La région critique a deux morceaux, α/2 = 2,5 % de chaque côté. Le sens se lit dans H₁, jamais dans les données.</p>',
    q: { p: 'Quel argument alternative ? (tu peux cliquer sur une courbe)', o: [
      ['"two.sided"', true, 'H₁ : σ² ≠ 4 regarde des deux côtés. C\'est aussi la valeur par défaut.', 'two'],
      ['"less"', false, 'La variance estimée (1,50) est plus petite que 4, mais choisir "less" pour cette raison, c\'est choisir le sens après avoir vu les données. H₁ dit « ≠ ».', 'less'],
      ['"greater"', false, '"greater" correspondrait à H₁ : σ² &gt; 4. L\'énoncé dit « ≠ ».', 'greater']] },
    scene(S, r) { S.dessine(sens({ y: 40, choisi: r.repondu ? 'two' : null, cle: !r.repondu })); S.dessine(carte(250, 285, 400, ['H₀ : σ² = 4   contre   H₁ : σ² ≠ 4'], { taille: 18 })); } },

  { titre: 'Condition : normalité', source: 'S7 · exercice 2',
    texte: 'Temps 3 : le test du khi-deux sur une variance suppose une population gaussienne.',
    lecon: '<p>Shapiro–Wilk : H₀ « normale » ; on conserve la normalité si la p-valeur dépasse α.</p>',
    q: { p: 'Écris l\'appel qui vérifie la normalité de data_exo2.', saisie: {
      verifier: APD.codeR(['shapiro.test(data_exo2)'], 'Le test de Shapiro–Wilk, sur le vecteur data_exo2.'), aide: 'shapiro.test(…)', essai: 'shapiro.test(data_exo2)',
      ex: 'W = 0,98654, p-valeur = 0,9562 &gt; 0,05 : « la normalité des données est donc acceptée au seuil de 5 % » (le prof). ' + APD.verdict(false) } },
    async scene(S, r) {
      if (!r.repondu) { S.dessine(APD.console({ ...CFG_SH2, lignes: ['> '] })); return; }
      await taper(S, CFG_SH2, r.anim);
      S.dessine(jauge({ pts: [[0.9562, 'p = 0,9562']] }));
      await poserTampon(S, r, 700, 330, false, 'NORMALITÉ CONSERVÉE');
    } },

  { titre: 'La statistique', source: 'S6b · partie 4 ; S7 · exercice 2',
    texte: 'Temps 4, à la main d\'abord.',
    lecon: '<p>Moyenne inconnue : on estime la variance par σ̂² = <code>var(x)</code> (dénominateur n − 1). Sous H₀ :</p>'
      + APD.f(`Q = ${APD.frac('(n − 1) σ̂²', 'σ₀²')}  suit une loi du khi-deux à n − 1 ddl`)
      + '<p>Ici n = 31 et <code>var(data_exo2)</code> vaut <b>1,49638</b>.</p>',
    q: { p: 'Calcule Q.', saisie: {
      verifier: APD.nombre(11.22285, 0.006, 'Q = (31 − 1) × 1,49638 / 4.'), aide: 'un nombre, par exemple 12,5', essai: '11,22',
      ex: 'Q = 30 × 1,49638 / 4 = 11,22. R donne 11.22285.' } },
    scene(S, r) { S.dessine(carte(220, 100, 460, r.repondu ? ['Q = (n − 1) σ̂² / σ₀²', '= 30 × 1,49638 / 4', '= 11,22'] : ['Q = (n − 1) σ̂² / σ₀²', 'n = 31   σ̂² = 1,49638   σ₀² = 4', '= ?'], { taille: 20 })); } },

  { titre: 'La région critique', source: 'S6b · partie 4',
    texte: 'Avant même la p-valeur, on peut situer Q par rapport aux deux bornes.',
    lecon: '<p>Bilatéral, loi du khi-deux à 30 ddl : on rejette H₀ si</p>' + APD.f('Q &lt; χ²<sub>30 ; 0,025</sub> = 16,79   ou   Q &gt; χ²<sub>30 ; 0,975</sub> = 46,98')
      + APD.r(['qchisq(c(0.025, 0.975), df = 30)'], ['[1] 16.79077 46.97924']) + '<p>La loi du khi-deux n\'est pas symétrique : deux bornes distinctes, pas de valeur absolue.</p>',
    q: { p: 'Où tombe Q = 11,22 ? (tu peux cliquer sur la courbe)', colonne: true, o: [
      ['Dans la région critique de gauche : on rejette H₀', true, '11,22 &lt; 16,79 : Q est trop petit pour une variance de 4. La variance estimée, 1,50, est bien plus petite que 4.', 'rcg'],
      ['Entre les deux bornes : on conserve H₀', false, 'Il faudrait 16,79 ≤ Q ≤ 46,98. Or 11,22 &lt; 16,79.', 'centre'],
      ['Dans la région critique de droite', false, 'Celle-là commence à 46,98 : Q = 11,22 en est très loin, de l\'autre côté.', 'rcd']] },
    async scene(S, r) {
      S.dessine(densite({ f: dchi(30), de: 0, a: 64, grad: [0, 16.79, 30, 46.98, 60], titre: 'Q sous H₀ : khi-deux à 30 ddl', x: 70, y: 60, w: 760, h: 260,
        rc: [[0, 16.79, 'rcg'], [46.98, 64, 'rcd']], obs: r.repondu ? 11.22285 : null, lab: 'Q = 11,22' }));
      if (!r.repondu) {
        const R = APD.repere({ x: 70, y: 60, w: 760, h: 260, de: 0, a: 64, ymax: maxi(dchi(30), 0, 64) });
        S.dessine(`<g data-k="centre"><path class="cadre" d="${R.aireD(dchi(30), 16.79, 46.98)}" fill="${VERT}" fill-opacity=".12" stroke="none"/></g>`);
      }
      S.dessine(T(240, 50, '2,5 %', `font-size="14" font-weight="800" fill="${ROUGE}"`) + T(700, 50, '2,5 %', `font-size="14" font-weight="800" fill="${ROUGE}"`));
      await poserTampon(S, r, 740, 130, true);
    } },

  { titre: 'Le code du prof', source: 'S7 · exercice 2',
    texte: 'Temps 4, en R. Le prof utilise une fonction du package TeachingDemos.',
    lecon: '<p><code>TeachingDemos::sigma.test(x, sigmasq = σ₀², alternative = "…")</code> : test du khi-deux d\'une variance, moyenne inconnue (n − 1 ddl). '
      + '<code>sigmasq</code> est la valeur σ₀² de H₀. Sans le package, le même calcul en R de base :</p>'
      + APD.r(['Q <- 30 * var(data_exo2) / 4', '2 * min(pchisq(Q, 30), 1 - pchisq(Q, 30))'], ['[1] 0.001461114']),
    q: { p: 'Écris l\'appel sigma.test du prof : test bilatéral, σ₀² = 4.', saisie: {
      verifier: APD.codeR(['sigma.test(data_exo2, sigmasq = 4)', 'sigma.test(data_exo2, sigmasq = 4, alternative = "two.sided")', 'sigma.test(data_exo2, sigmasq = 4, alternative = "two.sided", conf.level = 0.95)',
        'TeachingDemos::sigma.test(data_exo2, sigmasq = 4)', 'TeachingDemos::sigma.test(data_exo2, sigmasq = 4, alternative = "two.sided")', 'TeachingDemos::sigma.test(data_exo2, sigmasq = 4, alternative = "two.sided", conf.level = 0.95)'],
        'Forme : sigma.test(data_exo2, sigmasq = …, alternative = "…").'),
      aide: 'sigma.test(…)', essai: 'sigma.test(data_exo2, sigmasq = 4, alternative = "two.sided")',
      ex: 'Le prof écrit TeachingDemos::sigma.test(data_exo2, sigmasq = 4, alternative = "two.sided", conf.level = 0.95). Le package n\'est pas installé ici : la sortie affichée est celle du notebook, contrôlée en R de base (même p-valeur).' } },
    async scene(S, r) {
      if (!r.repondu) { S.dessine(APD.console({ ...CFG_SIG, lignes: ['> '] })); return; }
      await taper(S, CFG_SIG, r.anim);
    } },

  { titre: 'Lire et décider', source: 'S7 · exercice 2',
    texte: 'Temps 5 et 6.',
    lecon: APD.r(['TeachingDemos::sigma.test(data_exo2, sigmasq = 4, alternative = "two.sided")'], SIG2)
      + '<p>X-squared = 11,223 : c\'est ton Q. df = 30 = n − 1. Puis un intervalle de confiance, et la variance estimée 1,49638.</p>',
    q: { p: 'Décision au risque 5 % ?', colonne: true, o: [
      ['0,001461 &lt; 0,05 : on rejette H₀, la variance n\'est pas 4', true, 'Même décision qu\'avec la région critique : Q = 11,22 &lt; 16,79. ' + APD.verdict(true)],
      ['On conserve H₀ : X-squared = 11,22 est plus petit que df = 30', false, 'On ne compare pas la statistique aux degrés de liberté : on compare la p-valeur à α. 0,001461 &lt; 0,05.'],
      ['On rejette H₀ et on a prouvé que σ² = 1,49638', false, '1,49638 est une estimation. Le test dit seulement que σ² diffère de 4 ; la vraie variance reste inconnue.']] },
    async scene(S, r) {
      const c = { ...CFG_SIG, lignes: CFG_SIG.lignes.slice(1, 5) };
      S.dessine(APD.console(c) + surligne(c, 'p-value = 0.001461'));
      S.dessine(densite({ f: dchi(30), de: 0, a: 64, grad: [0, 16.79, 30, 46.98, 60], titre: 'khi-deux à 30 ddl', x: 60, y: 190, w: 560, h: 160,
        rc: [[0, 16.79], [46.98, 64]], pv: [[0, 11.22285], [60.83, 64]], obs: 11.22285, lab: 'Q = 11,22', note: 'p-valeur = 2 × aire à gauche de Q = 0,0015' }));
      await poserTampon(S, r, 770, 290, true);
    } },

  { titre: 'Rédiger la conclusion', source: 'S7 · exercice 2 ; S8 association · rédaction type',
    texte: 'Temps 7 : une phrase complète, avec le risque.',
    lecon: '<p>Une conclusion donne : le risque α, la décision sur H₀, son sens concret (avec l\'estimation), et le risque associé à la décision (α si l\'on rejette, β si l\'on conserve).</p>',
    q: { p: 'Quelle conclusion écris-tu ?', colonne: true, o: [
      ['Au risque 5 %, on rejette H₀ : la variance diffère significativement de 4 (estimée à 1,50) ; risque de première espèce 5 %', true, 'Tout y est : risque, décision, sens concret, risque associé. (Le notebook ne rédige pas cette conclusion : c\'est la rédaction type du prof en S8 association, appliquée ici.)'],
      ['La variance de la population vaut 1,49638', false, 'C\'est l\'estimation, pas une conclusion de test. Et la population n\'est jamais connue exactement.'],
      ['On conserve H₀, avec un risque β', false, 'La p-valeur 0,001461 est inférieure à 0,05 : on rejette H₀. Le risque associé est donc α.']] },
    async scene(S, r) {
      S.dessine(copie({ x: 120, y: 40, w: 660, titre: 'Exercice A · ma conclusion', lignes: r.repondu
        ? ['Au risque α = 5 %, on rejette H₀ (p = 0,0015 &lt; 0,05) :', 'la variance diffère significativement de 4,', 'elle est estimée à 1,50 ; risque de première espèce 5 %.']
        : ['Au risque α = 5 %, …', '', ''] }));
      await poserTampon(S, r, 640, 300, true);
    } },

  { titre: 'Question 2 : la taille d\'échantillon', source: 'S7 · exercice 2, question 2 ; S6b · partie 7',
    texte: 'Combien de mesures faut-il pour détecter, presque à coup sûr, un vrai écart-type de 3 (σ₁² = 9) ?',
    lecon: '<p>La <b>puissance</b> est la probabilité de rejeter H₀ quand H₁ est vraie : on la calcule <b>sous H₁</b> (σ₁² = 9), avec la région critique fixée <b>sous H₀</b> (σ₀² = 4). '
      + 'Aucune fonction toute faite : le prof l\'écrit avec pchisq et qchisq, la calcule pour n = 2 à 200 et prend le premier n où elle atteint 0,95.</p>'
      + APD.r(['n_required <- candidate_n[which(candidate_power >= 0.95)[1]]'], ['      n_required power_previous_n       power_at_n ', '      41.0000000        0.9478690        0.9520293 ']),
    q: { p: 'Que veut dire power_previous_n = 0,9478690 ?', colonne: true, o: [
      ['Avec 40 mesures, la puissance reste juste sous 0,95 : il en faut 41', true, 'À n = 40, le test détecterait σ = 3 dans 94,8 % des cas ; à n = 41, dans 95,2 %. 41 est la plus petite taille qui atteint 0,95.'],
      ['Avec 41 mesures, on rejette H₀ à tort dans 94,8 % des cas', false, 'Rejeter H₀ à tort, c\'est le risque α = 5 %, fixé. La puissance se calcule sous H₁ : c\'est la probabilité de rejeter H₀ à raison.'],
      ['β vaut 0,948 avec 40 mesures', false, 'β = 1 − puissance. Avec 40 mesures, β = 1 − 0,948 = 0,052.']] },
    async scene(S, r) {
      const R = APD.repere({ x: 90, y: 50, w: 740, h: 260, de: 0, a: 60, ymax: 1, grad: [0, 10, 20, 30, 40, 50, 60], titre: 'taille n' });
      let s = R.svg + [0, 0.5, 0.95].map(v => T(80, R.Y(v) + 5, APD.num(v), `font-size="12.5" fill="${GRIS}" text-anchor="end"`)).join('')
        + `<path d="M90 ${R.Y(0.95)}H830" stroke="${ROUGE}" stroke-width="2" stroke-dasharray="7 5"/>`
        + `<path d="M${PUIS.map(([n, p]) => `${R.X(n).toFixed(1)} ${R.Y(p).toFixed(1)}`).join('L')}" fill="none" stroke="${BLEU}" stroke-width="3.5"/>`
        + PUIS.map(([n, p]) => `<circle cx="${R.X(n)}" cy="${R.Y(p)}" r="4" fill="${BLEU}"/>`).join('')
        + T(100, 36, 'puissance du test bilatéral (σ₀² = 4, σ₁² = 9, α = 5 %)', `font-size="14" font-weight="800" fill="${ENCRE}" text-anchor="start"`);
      if (r.repondu) s += R.marque(41, { label: 'n = 41 : 0,952', couleur: VERT, haut: 250, pointille: false, ep: 3 }) + T(R.X(31), R.Y(0.95) - 10, '0,95', `font-size="13" font-weight="800" fill="${ROUGE}"`);
      const g = S.dessine(`<g>${s}</g>`);
      if (r.repondu && r.anim) await S.apparait(g, 300);
    } },

  { titre: 'Exercice B : la loi jointe', source: 'S4 · étape 3 (réseau bayésien)',
    texte: 'Changement d\'exercice : le réseau bayésien du diabète (cours 9). S → C, S → D, H → D, D → I, I → Hy. '
      + 'D : être diabétique ; C : avoir un cancer ; H : avoir au moins un parent diabétique ; I est liée au type de diabète (S et Hy ne sont pas décrites dans le dossier).',
    lecon: '<p><b>Factorisation</b> : la loi jointe est le produit, nœud par nœud, de la probabilité du nœud <b>sachant ses parents</b> :</p>'
      + APD.f('P(A₁, …, Aₙ) = Π P(Aᵢ | parents de Xᵢ)')
      + '<p>Un nœud sans parent apporte sa probabilité simple.</p>',
    q: { p: 'Quelle loi jointe le DAG donne-t-il ?', colonne: true, o: [
      ['P(s) P(h) P(c | s) P(d | h, s) P(i | d) P(hy | i)', true, 'Un facteur par nœud : S et H n\'ont pas de parent ; C a S ; D a H et S ; I a D ; Hy a I.'],
      ['P(s) P(h) P(c) P(d) P(i) P(hy)', false, 'Ce serait vrai si les six variables étaient indépendantes. Le DAG dit que chaque nœud dépend de ses parents.'],
      ['P(s) P(h) P(c | s) P(d | s) P(i | d) P(hy | i)', false, 'D a deux parents, H et S (H → D et S → D) : son facteur est P(d | h, s).']] },
    async scene(S, r) {
      const g = S.dessine(`<g>${dag({ fac: r.repondu })}</g>`);
      if (r.repondu) S.dessine(T(450, 385, 'P(c, d, h, hy, i, s) = P(s) P(h) P(c | s) P(d | h, s) P(i | d) P(hy | i)', `font-size="16" font-weight="800" fill="#7c3aed"`));
      if (r.repondu && r.anim) await S.apparait(g, 300);
    } },

  { titre: 'Exercice B : P(D = OUI)', source: 'S4 · étape 3 (bn.fit, querygrain)',
    texte: 'Les tables estimées par le prof (bn.fit) donnent les probabilités nécessaires.',
    lecon: '<p>P(S = OUI) = 0,4694 ; P(H = OUI) = 0,0547. Table de D sachant ses parents :</p>'
      + H.table(['', 'S oui, H oui', 'S oui, H non', 'S non, H oui', 'S non, H non'], [['P(D = OUI | h, s)', '0,9387', '0,9348', '0,4580', '0,1006']])
      + '<p><b>Probabilités totales</b> (cours 2), sur les quatre situations des parents ; H → D ← S est une connexion convergente : tant que D n\'est pas observé, H et S sont indépendants (cours 8), donc P(h, s) = P(h) P(s) :</p>'
      + APD.f('P(D = OUI) = Σ P(D = OUI | h, s) P(h) P(s)'),
    q: { p: 'Calcule P(D = OUI), à 0,001 près.', saisie: {
      verifier: APD.nombre(0.5026498, 0.0015, 'Quatre produits : P(D = OUI | h, s) × P(h) × P(s), puis la somme. P(H = NON) = 0,9453, P(S = NON) = 0,5306.'),
      aide: 'un nombre, par exemple 0,25', essai: '0,503',
      ex: '0,9387 × 0,0547 × 0,4694 + 0,9348 × 0,9453 × 0,4694 + 0,4580 × 0,0547 × 0,5306 + 0,1006 × 0,9453 × 0,5306 = 0,0241 + 0,4148 + 0,0133 + 0,0505 = 0,503. '
        + 'querygrain(jonction, nodes = "D") donne 0,5026498 (sortie du notebook ; gRain absent ici, recalculé en R de base).' } },
    async scene(S, r) {
      S.dessine(dag({ ech: 0.62, dx: -40, dy: 0, lit: ['S', 'H', 'D'] }));
      const lignes = [['S oui, H oui', '0,9387 × 0,0547 × 0,4694', '0,0241'], ['S oui, H non', '0,9348 × 0,9453 × 0,4694', '0,4148'], ['S non, H oui', '0,4580 × 0,0547 × 0,5306', '0,0133'], ['S non, H non', '0,1006 × 0,9453 × 0,5306', '0,0505']];
      let s = `<rect x="470" y="20" width="410" height="${r.repondu ? 300 : 240}" rx="14" fill="#fff" stroke="#7c3aed" stroke-width="2"/>` + T(675, 48, 'P(D = OUI | h, s) × P(h) × P(s)', `font-size="15" font-weight="800" fill="#7c3aed"`);
      lignes.forEach(([c, f, v], i) => { s += T(490, 90 + i * 46, c, `font-size="14" font-weight="800" fill="${ENCRE}" text-anchor="start"`) + T(600, 90 + i * 46, f, `font-size="14" font-weight="700" fill="${GRIS}" text-anchor="start" ${D.MONO}`)
        + (r.repondu ? T(870, 90 + i * 46, v, `font-size="15" font-weight="800" fill="${ENCRE}" text-anchor="end" ${D.MONO}`) : ''); });
      if (r.repondu) s += `<path d="M490 266H870" stroke="${ENCRE}" stroke-width="1.5"/>` + T(675, 300, 'P(D = OUI) = 0,503', `font-size="20" font-weight="800" fill="${VERT}"`);
      const g = S.dessine(`<g>${s}</g>`);
      if (r.repondu && r.anim) await S.apparait(g, 300);
    } },

  { titre: 'Mission accomplie', fin: true,
    texte: 'Examen blanc terminé : un test de bout en bout, une puissance, et une question de réseau bayésien.'
      + H.cle('le jour J : (1) <b>H₀, H₁ et le sens</b> ; (2) <b>le test</b> par l\'arbre ; (3) <b>les conditions</b> (shapiro.test…) ; (4) <b>l\'appel R</b> ; '
        + '(5) <b>la sortie</b> : statistique, df, p-value ; (6) <b>p-valeur &lt; α → rejet</b> ; (7) <b>une phrase</b> avec le risque (α si rejet, β sinon). '
        + 'Réseau bayésien : loi jointe = Π P(nœud | parents) ; une probabilité se calcule par les probabilités totales sur les parents.'),
    scene(S) { S.dessine(methode({ x: 285, y: 26, vus: 7 })); } }
];
const B4 = [
  { type: 'data', titre: 'Exercice A', sous: 'S7 · exercice 2', champs: [
    [0, 'Données', 'data_exo2 : 31 valeurs'], [1, 'Test', 'variance, m inconnue : χ² à n − 1 ddl'], [2, 'H₀ / H₁', 'σ² = 4 / σ² ≠ 4 · "two.sided"'],
    [3, 'Normalité', 'shapiro.test : p = 0,9562'], [4, 'Statistique', 'Q = 30 × 1,49638 / 4 = 11,22'], [5, 'Région critique', 'Q &lt; 16,79 ou Q &gt; 46,98'],
    [6, 'Appel', 'sigma.test(data_exo2, sigmasq = 4)'], [7, 'Décision', 'p = 0,001461 : H₀ rejetée'], [8, 'Conclusion', 'σ² ≠ 4 (estimée à 1,50), risque α'], [9, 'Puissance 0,95', 'n = 41']] },
  { type: 'paquet', titre: 'Exercice B', sous: 'réseau bayésien du diabète', champs: [
    [10, 'Loi jointe', 'P(s) P(h) P(c | s) P(d | h, s) P(i | d) P(hy | i)'], [11, 'P(D = OUI)', '0,503']] }
];
JEU.niveau('m10-n4', {
  panneauTitre: 'Ta copie',
  description: 'Une copie d\'examen blanc : l\'arbre de décision, la console R, la loi du khi-deux sous H₀, la courbe de puissance, puis le réseau bayésien du diabète',
  astuce: 'C\'est l\'examen blanc : essaie de répondre avant de relire « Le cours ». Ta copie, à droite, se remplit à chaque étape. Flèches ← → pour avancer ou reculer.',
  large: true,
  panneau: panneauCopie(B4, E4, 'Les réponses de ta copie s\'inscriront ici.'),
  etapes: E4
});
})();
