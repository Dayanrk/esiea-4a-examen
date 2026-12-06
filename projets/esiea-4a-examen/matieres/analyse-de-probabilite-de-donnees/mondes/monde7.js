/* Monde 7 · Tests multiples — cours 7 : niveaux 1 à 3.
   Source : APD_S8_Tests_multiples_Bonferroni_Dunn_Sidak (1).ipynb (S8 tests multiples) : 1. les capteurs,
   2. le FWER, 3. Bonferroni, 4. Dunn–Šidák, 5. simulation de l'inflation, 6. procédures séquentielles, 7. Holm–Bonferroni,
   8. Holm–Šidák, 9. exemple sur 10 tests, 10. p-valeurs ajustées, 11. puissance, 12. dépendance, 13. lignes de
   production, 14. résumé, exercices 1 à 5, 16. points à retenir. Page de cours : projet campus, cours/07-tests-multiples.md.
   Chaque sortie R affichée a été exécutée avec R 4.6.1 et les mêmes set.seed que le notebook, simulations comprises
   (123, 456, 789, 321) : identique au notebook. Ajouts du jeu, vérifiés avec R : les 20 p-valeurs et les 12 premiers
   tours de la simulation (set.seed(123)), une version réduite de simulate_global_null (colonne « sans correction »
   seule, même sortie 0.6444), 1 - (1 - 0.05)^c(5, 10, 20, 50, 100), p.adjust(p, method = "holm") sur les p-valeurs du
   notebook, et la sortie de l'exercice 1 (cellule non exécutée dans le notebook). */
(() => {
const { D, H } = JEU;
const ORANGE = '#c2410c', ABRICOT = '#fdba74', CREME = '#fff7ed', ROUGE = '#b42318', VERT = '#157347', BLEU = '#2554c7', GRIS = '#55607a', ENCRE = '#1b2440', GRISC = '#cbd5e1';
const vu = (r, k) => r.i > k || (r.i === k && r.repondu);
const neuf = (r, k) => (r.i === k && r.repondu ? 'new' : '');
const t = (x, y, s, o = '') => D.txt(x, y, s, o);
const att = (taille, coul = ENCRE, gras = 700) => `font-size="${taille}" font-weight="${gras}" fill="${coul}"`;
const G = 'text-anchor="start"', DR = 'text-anchor="end"';
const sup = s => `<tspan baseline-shift="super" font-size="70%">${s}</tspan>`;
const sub = s => `<tspan baseline-shift="sub" font-size="70%">${s}</tspan>`;
const RANG = i => `p${sub(`(${i})`)}`;
const HALO = 'paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round"';

/* --- console R avec des zones cliquables sur des morceaux de ligne : zones = [[ligne, début, fin, clé], …] --- */
const CW = 8.4; // largeur d'un caractère de la console (14 px, chasse fixe)
async function consoleR(S, cfg, anim, zones = [], allume = []) {
  await APD.taper(S, cfg, anim);
  if (!zones.length) return;
  const { x = 40, y = 30 } = cfg;
  S.dessine(`<g>${zones.map(([l, a, b, k]) => { const on = allume.includes(k);
    return `<g data-k="${k}"><rect class="cadre" x="${(x + 14 + a * CW - 6).toFixed(1)}" y="${y + 50 + l * 21 - 16}" width="${((b - a) * CW + 12).toFixed(1)}" height="22" rx="5" fill="#ffd84d" fill-opacity="${on ? 0.45 : 0.001}" stroke="${on ? '#b45309' : 'none'}" stroke-width="2"/></g>`; }).join('')}</g>`);
}
/* zone sur la 1re (ou la dernière) occurrence d'un texte dans une ligne de console */
const Z = (lignes, l, s, k, dernier = false) => { const a = dernier ? lignes[l].lastIndexOf(s) : lignes[l].indexOf(s);
  if (a < 0) throw new Error('zone introuvable : ' + s); return [l, a, a + s.length, k]; };

/* --- p-valeurs sur une échelle logarithmique (chaque graduation divise par 10) --- */
const ETQ = ['1', '0,1', '0,01', '0,001', '0,0001', '10⁻⁵', '10⁻⁶', '10⁻⁷'];
const ST = { rejet: [ABRICOT, ORANGE], neutre: [GRISC, GRIS], garde: ['#f1f5f9', '#94a3b8'], stop: ['#fee2e2', ROUGE] };
function axeP(o) {
  const { x, y, w, h, pmin = 3e-4 } = o, bas = y + h, L = -Math.log10(pmin);
  const LY = p => bas - (Math.log10(Math.max(p, pmin)) + L) / L * h;
  let s = '';
  for (let k = 0; 10 ** -k >= pmin * 0.999; k++) { const yy = LY(10 ** -k).toFixed(1);
    s += `<path d="M${x} ${yy}H${x + w}" stroke="#e2e8f0" stroke-width="1.5"/><path d="M${x - 6} ${yy}H${x}" stroke="${GRIS}" stroke-width="2"/>` + t(x - 10, +yy + 5, ETQ[k], `font-size="13" fill="${GRIS}" ${DR}`); }
  s += `<path d="M${x} ${bas}H${x + w}" stroke="${GRIS}" stroke-width="2"/><path d="M${x} ${bas}V${y - 8}" stroke="${GRIS}" stroke-width="2"/>`;
  if (o.titre !== false) s += t(x - 52, y - 26, o.titre || 'p-valeur (une graduation = ÷ 10)', `font-size="13" font-weight="700" fill="${GRIS}" ${G}`);
  return { LY, bas, svg: s };
}
/* rangée de barres : o = { x, y, w, h, pmin, vals, noms, sous, etat(i), k(i), hl(i), larg } → { s, A, cx, pas, bw } */
function barresP(o) {
  const A = axeP(o), n = o.vals.length, pas = o.w / n, bw = Math.min(o.larg || 40, pas * 0.62);
  const cx = i => o.x + pas * (i + 0.5);
  let s = A.svg;
  o.vals.forEach((p, i) => {
    const [f, c] = ST[o.etat ? o.etat(i) : 'neutre'], yy = A.LY(p);
    s += `<g ${o.k ? `data-k="${o.k(i)}"` : ''}>`
      + (o.hl && o.hl(i) ? `<rect x="${(cx(i) - pas / 2 + 3).toFixed(1)}" y="${o.y - 4}" width="${(pas - 6).toFixed(1)}" height="${A.bas - o.y + 48}" rx="10" fill="#ffd84d" opacity=".55"/>` : '')
      + `<rect class="cadre" data-b="${i}" x="${(cx(i) - bw / 2).toFixed(1)}" y="${yy.toFixed(1)}" width="${bw.toFixed(1)}" height="${(A.bas - yy).toFixed(1)}" rx="3" fill="${f}" stroke="${c}" stroke-width="2"/>`
      + (o.noms ? t(cx(i), A.bas + 20, o.noms[i], att(o.tn || 13, ENCRE, 700)) : '')
      + (o.sous ? t(cx(i), A.bas + 38, o.sous[i], `font-size="12" font-weight="600" fill="${GRIS}"`) : '') + '</g>';
  });
  return { s, A, cx, pas, bw };
}
/* ligne de seuil horizontale, étiquetée à droite */
const ligneP = (A, x1, x2, p, label, c = ROUGE, o = {}) => { const yy = A.LY(p).toFixed(1);
  return `<g ${o.pale ? 'opacity=".45"' : ''}><path d="M${x1} ${yy}H${x2}" stroke="${c}" stroke-width="${o.ep || 3}" ${o.plein ? '' : 'stroke-dasharray="9 6"'}/>`
    + (label ? t(x2 + 6, +yy + (o.dy || 5), label, `${att(14, c, 800)} ${G}`) : '') + '</g>'; };
/* escalier de seuils, un palier au-dessus de chaque barre */
function escalier(R, seuils, o = {}) {
  if (!seuils.length) return '';
  let d = '';
  seuils.forEach((s, i) => { const yy = R.A.LY(s).toFixed(1), x1 = (R.cx(i) - R.pas / 2).toFixed(1), x2 = (R.cx(i) + R.pas / 2).toFixed(1); d += (i ? `L${x1} ${yy}` : `M${x1} ${yy}`) + `L${x2} ${yy}`; });
  return `<path d="${d}" fill="none" stroke="${o.c || BLEU}" stroke-width="3" ${o.pale ? 'stroke-opacity=".35" stroke-dasharray="6 5"' : ''} stroke-linejoin="round"/>`;
}
/* anime des barres (rect[data-b]) de « de » vers « a » (p-valeurs), couleur selon seuil */
async function animBarres(S, g, A, de, a, seuil) {
  const bars = [...g.querySelectorAll('[data-b]')];
  const pose = k => bars.forEach(b => { const i = +b.getAttribute('data-b'), p = 10 ** (Math.log10(de[i]) + k * (Math.log10(a[i]) - Math.log10(de[i]))), y = A.LY(p);
    b.setAttribute('y', y.toFixed(1)); b.setAttribute('height', (A.bas - y).toFixed(1));
    if (seuil) { const [f, c] = ST[p <= seuil ? 'rejet' : 'neutre']; b.setAttribute('fill', f); b.setAttribute('stroke', c); } });
  pose(0); await S.tween(1400, pose);
}
/* ligne de seuil qui glisse de p0 à p1 ; les barres passent orange quand elles sont dessous */
async function glisse(S, gb, gl, A, vals, p0, p1) {
  const y0 = A.LY(p0), y1 = A.LY(p1), bars = [...gb.querySelectorAll('[data-b]')];
  await S.tween(1500, k => {
    const yy = y0 + (y1 - y0) * k; gl.setAttribute('transform', `translate(0 ${(yy - y1).toFixed(1)})`);
    bars.forEach(b => { const i = +b.getAttribute('data-b'), [f, c] = ST[A.LY(vals[i]) >= yy - 0.01 ? 'rejet' : 'neutre']; b.setAttribute('fill', f); b.setAttribute('stroke', c); });
  });
}

/* --- la famille de 10 tests du notebook (S8, partie 9) --- */
const P10 = [0.0008, 0.004, 0.009, 0.013, 0.021, 0.031, 0.044, 0.071, 0.18, 0.62];
const P10T = ['0,0008', '0,004', '0,009', '0,013', '0,021', '0,031', '0,044', '0,071', '0,18', '0,62'];
const TESTS10 = P10.map((_, i) => `test ${i + 1}`);
const HOLM10 = [0.005, 0.005555556, 0.00625, 0.007142857, 0.008333333, 0.01, 0.0125, 0.016666667, 0.025, 0.05];   // R : alpha/remaining
const HOLM10T = ['0,005', '0,00556', '0,00625', '0,00714', '0,00833', '0,01', '0,0125', '0,0167', '0,025', '0,05'];
const F10 = { x: 120, y: 56, w: 640, h: 262, pmin: 3e-4 };
const famille = (o = {}) => barresP({ ...F10, vals: o.vals || P10, noms: o.noms || P10T, sous: o.sous || TESTS10, etat: o.etat, hl: o.hl, k: o.k ? (i => `b${i + 1}`) : null });
const ligneA = (R, o = {}) => ligneP(R.A, F10.x - 4, F10.x + F10.w + 4, 0.05, 'α = 0,05', ROUGE, o);

/* =====================================================================
   Niveau 1 · Trop de tests — 20 capteurs, un test par capteur (H0j : δj = 0, Zj ∼ 𝒩(δj, 1), pj = 2{1 − Φ(|Zj|)}),
   faux positif, P(aucun faux rejet) = (1 − α)^m, P(au moins un) = 1 − (1 − α)^m, inflation avec m, FWER = P(V ≥ 1),
   contrôle (fort) du FWER, simulation sous l'hypothèse nulle globale (any, mean, logical, seq_len), exercice 3.
   S8 tests multiples, parties 1, 2, 5 et exercice 3. R 4.6.1 : 0.6415141 ; set.seed(123) : z[18] = -1.966617,
   p[18] = 0.04922736 ; simulation 0.6444 ; exercice 3 : 0.22485 0.40310 0.64300 0.92175 0.99505.
   ===================================================================== */
const P20 = [0.5752, 0.8180, 0.1191, 0.9438, 0.8971, 0.0863, 0.6449, 0.2058, 0.4922, 0.6558, 0.2209, 0.7190, 0.6886, 0.9119, 0.5783, 0.0740, 0.6186, 0.0492, 0.4831, 0.6364]; // R : round(p, 4)
const TOURS = [[18], [], [4], [10, 12], [17], [], [15], [9], [4, 14], [16], [1], []];   // R : which(p <= 0.05), tours 1 à 12

/* un capteur centré en (x, y) */
function capteur(x, y, num, alerte, o = {}) {
  const s = o.e || 1;
  return `<g ${o.k ? `data-k="${o.k}"` : ''} transform="translate(${x} ${y}) scale(${s})">`
    + (alerte ? `<circle cy="-30" r="17" fill="${ROUGE}" opacity=".22"/>` : '')
    + `<rect class="cadre" x="-27" y="-20" width="54" height="42" rx="8" fill="#fff" stroke="${ENCRE}" stroke-width="2.5"/>`
    + `<path d="M-20 2q5 -12 10 0t10 0t10 0t10 0" fill="none" stroke="${alerte ? ROUGE : BLEU}" stroke-width="2.5"/>`
    + `<circle cy="-30" r="7" fill="${alerte ? ROUGE : '#22c55e'}" stroke="${ENCRE}" stroke-width="1.5"/>`
    + (num ? t(0, 40, String(num), att(14, ENCRE, 800)) : '') + '</g>';
}
const CAP = j => [75 + (j % 10) * 83, j < 10 ? 112 : 252];
function capteurs(S, o = {}) {
  let h = '';
  for (let j = 0; j < 20; j++) { const [x, y] = CAP(j); h += capteur(x, y, j + 1, (o.alerte || []).includes(j)); }
  return S.dessine(`<g>${h}</g>`);
}

/* la loi 𝒩(0, 1) de Z sous H0, avec les deux queues de la p-valeur */
const RN = APD.repere({ x: 420, y: 60, w: 450, h: 230, de: -4, a: 4, ymax: 0.42, grad: [-4, -2, 0, 2, 4], titre: 'Z sous H₀' });
function normale(S, o = {}) {
  const f = x => APD.loi.dnorm(x), z = 1.966617;
  let h = RN.svg + RN.aire(f, -4, -z, { couleur: ORANGE, opacite: 0.55 }) + RN.aire(f, z, 4, { couleur: ORANGE, opacite: 0.55 }) + RN.courbe(f)
    + t(RN.X(0), RN.Y(0.4) - 10, o.hl ? '𝒩(0, 1)' : '𝒩(0, 1) ?', att(17, o.hl ? ORANGE : ENCRE, 800))
    + RN.marque(-z, { label: 'Z₁₈ = −1,967', couleur: ORANGE, haut: 130 }) + RN.marque(z, { label: '+1,967', couleur: GRIS, haut: 130 });
  h += t(RN.X(-3.2), RN.Y(0.11), 'queue', att(13, ORANGE)) + t(RN.X(3.2), RN.Y(0.11), 'queue', att(13, ORANGE));
  if (o.p) h += o.p.map((l, j) => t(RN.X(2.75), RN.Y(0.36) + j * 20, l, att(j ? 13 : 16, ORANGE, j ? 700 : 800))).join('');
  return S.dessine(`<g>${h}</g>`);
}

/* la probabilité qu'aucun des k premiers tests ne se trompe : une barre qui fond */
const PX = 100, PW = 700;
const JALONS = [[2, '0,9025'], [5, '0,774'], [10, '0,599'], [20, '0,358']];   // R : 0.95^c(2, 5, 10, 20)
function produitSvg(k, toutJalons) {
  const w = PW * 0.95 ** k;
  let h = t(PX, 66, 'probabilité qu\'aucun des tests déjà faits ne rejette à tort (toutes les H₀ vraies)', `${att(15, ENCRE, 800)} ${G}`)
    + `<rect x="${PX}" y="150" width="${PW}" height="56" rx="6" fill="#f8fafc" stroke="${GRIS}" stroke-width="2"/>`
    + `<rect x="${PX}" y="150" width="${w.toFixed(1)}" height="56" rx="6" fill="#bbf7d0" stroke="${VERT}" stroke-width="2.5"/>`
    + [0, 0.25, 0.5, 0.75, 1].map(v => `<path d="M${PX + PW * v} 206v8" stroke="${GRIS}" stroke-width="2"/>` + t(PX + PW * v, 232, String(v).replace('.', ','), `font-size="13" fill="${GRIS}"`)).join('');
  JALONS.forEach(([kk, lab]) => { if (kk > k || (!toutJalons && kk !== 2)) return; const x = PX + PW * 0.95 ** kk;
    h += `<path d="M${x.toFixed(1)} 128V150" stroke="${VERT}" stroke-width="2.5"/>` + t(x, 102, `${kk} tests`, `font-size="12" fill="${GRIS}"`) + t(x, 121, lab, att(15, VERT, 800)); });
  for (let j = 0; j < 20; j++) h += `<rect x="${PX + j * 35 + 3}" y="270" width="29" height="24" rx="5" fill="${j < k ? '#dbeafe' : '#fff'}" stroke="${j < k ? BLEU : GRISC}" stroke-width="2"/>` + t(PX + j * 35 + 17.5, 287, String(j + 1), `font-size="11" fill="${j < k ? BLEU : GRIS}"`);
  h += t(450, 330, `${k} test${k > 1 ? 's' : ''} sur 20 : chaque test multiplie la barre par 0,95`, att(15, BLEU, 700));
  return h;
}

/* « aucun » et « au moins un » se partagent la barre */
function partage(S, r) {
  const w = PW * 0.3584859;
  let h = `<rect x="${PX}" y="226" width="${w.toFixed(1)}" height="56" rx="6" fill="#bbf7d0" stroke="${VERT}" stroke-width="2.5"/>`
    + `<rect x="${(PX + w).toFixed(1)}" y="226" width="${(PW - w).toFixed(1)}" height="56" rx="6" fill="${r.repondu ? ABRICOT : '#f8fafc'}" stroke="${r.repondu ? ORANGE : GRIS}" stroke-width="2.5"/>`
    + t(PX + w / 2, 260, '0,358', att(17, VERT, 800)) + t(PX + w / 2, 306, 'aucun faux positif', att(14, VERT))
    + t(PX + w + (PW - w) / 2, 260, r.repondu ? '0,642' : '?', att(17, r.repondu ? ORANGE : GRIS, 800)) + t(PX + w + (PW - w) / 2, 306, 'au moins un faux positif', att(14, r.repondu ? ORANGE : GRIS))
    + t(PX + PW / 2, 350, 'les deux événements sont contraires : ils se partagent la barre (total 1)', att(14, GRIS, 600));
  S.dessine(`<g>${h}</g>`);
}

/* le FWER sans correction en fonction de m */
const RF = APD.repere({ x: 110, y: 46, w: 620, h: 262, de: 0, a: 100, ymax: 1, grad: [0, 20, 40, 60, 80, 100], titre: 'nombre de tests m' });
const fw = m => 1 - 0.95 ** m;
const PTS = [[5, 0.2262191, '0,226'], [10, 0.4012631, '0,401'], [20, 0.6415141, '0,642'], [50, 0.9230550, '0,923'], [100, 0.9940795, '0,994']];
const LABP = [[10, 14, 'start'], [10, 13, 'start'], [10, 13, 'start'], [10, 22, 'start'], [-10, 22, 'end']];
const SIM = [0.22485, 0.40310, 0.64300, 0.92175, 0.99505], SIMB = [0.04745, 0.05185, 0.04990, 0.04825, 0.04755], SIMS = [0.04870, 0.05320, 0.05155, 0.04940, 0.04880];
function axeY(R, x, w, ticks) {
  return ticks.map(([v, l]) => `<path d="M${x} ${R.Y(v).toFixed(1)}H${x + w}" stroke="#e2e8f0" stroke-width="1.5"/>` + t(x - 8, R.Y(v) + 5, l, `font-size="13" fill="${GRIS}" ${DR}`)).join('')
    + `<path d="M${x} ${R.base}V${(R.Y(ticks.at(-1)[0]) - 10).toFixed(1)}" stroke="${GRIS}" stroke-width="2"/>`;
}
async function fwer(S, o = {}) {
  let h = axeY(RF, 110, 620, [[0, '0'], [0.25, '0,25'], [0.5, '0,5'], [0.75, '0,75'], [1, '1']]) + RF.svg
    + `<path d="M110 ${RF.Y(0.05).toFixed(1)}H730" stroke="${ROUGE}" stroke-width="2.5" stroke-dasharray="8 6"/>` + t(736, RF.Y(0.05) + 5, 'α = 0,05', `${att(13, ROUGE, 800)} ${G}`)
    + RF.courbe(fw, { couleur: ORANGE, ep: 3, de: 1 })
    + t(60, 26, `FWER sans correction = 1 − 0,95${sup('m')}`, `${att(15, ORANGE, 800)} ${G}`);
  S.dessine(`<g>${h}</g>`);
  if (o.anim) {
    const g = S.dessine(`<g><circle r="9" fill="${ORANGE}" stroke="#fff" stroke-width="3"/></g>`);
    await S.tween(2200, k => { const m = 1 + 99 * k; g.setAttribute('transform', `translate(${RF.X(m).toFixed(1)} ${RF.Y(fw(m)).toFixed(1)})`); });
    g.remove();
  }
  h = '';
  if (o.bonf) {
    const pl = (v, c, d) => `<path d="M${PTS.map(([m], j) => `${RF.X(m).toFixed(1)} ${RF.Y(v[j]).toFixed(1)}`).join('L')}" fill="none" stroke="${c}" stroke-width="2.5" ${d ? 'stroke-dasharray="6 4"' : ''}/>`;
    h += pl(SIMB, VERT) + pl(SIMS, BLEU, true) + PTS.map(([m], j) => `<rect x="${RF.X(m) - 5}" y="${(RF.Y(SIMB[j]) - 5).toFixed(1)}" width="10" height="10" fill="${VERT}"/>`).join('')
      + t(250, 282, 'avec Bonferroni ou Šidák (simulation) : FWER ≈ 0,05', `${att(13, VERT, 800)} ${G}`);
  }
  PTS.forEach(([m, v, s], j) => {
    const x = RF.X(m), y = RF.Y(v), [dx, dy, an] = LABP[j], on = o.hl === `m${m}`;
    h += `<g ${o.k ? `data-k="m${m}"` : ''}>${on ? `<circle cx="${x}" cy="${y.toFixed(1)}" r="17" fill="#ffd84d" opacity=".75"/>` : ''}<circle cx="${x}" cy="${y.toFixed(1)}" r="16" fill="#fff" fill-opacity=".01"/>`
      + `<circle class="cadre" cx="${x}" cy="${y.toFixed(1)}" r="7" fill="#fff" stroke="${ORANGE}" stroke-width="3"/>`
      + t(x + dx, y + dy, `m = ${m} : ${s}`, `${att(13, ENCRE, 800)} text-anchor="${an}"`) + '</g>';
    if (o.sim) h += `<path d="M${x - 7} ${(RF.Y(SIM[j]) - 7).toFixed(1)}l14 14m0 -14l-14 14" stroke="${BLEU}" stroke-width="3"/>`;
  });
  if (o.sim) h += `<circle cx="470" cy="112" r="6" fill="#fff" stroke="${ORANGE}" stroke-width="3"/>` + t(484, 117, `formule 1 − 0,95${sup('m')}`, `${att(13)} ${G}`)
    + `<path d="M464 128l12 12m0 -12l-12 12" stroke="${BLEU}" stroke-width="3"/>` + t(484, 139, 'simulation sans correction', `${att(13, BLEU)} ${G}`);
  S.dessine(`<g>${h}</g>`);
}

/* jauge : un test seul contre la famille */
function jauge(S, o = {}) {
  const base = 330, hh = 260, Y = v => base - v * hh;
  let h = [0, 0.25, 0.5, 0.75, 1].map(v => `<path d="M230 ${Y(v)}H720" stroke="#e2e8f0" stroke-width="1.5"/>` + t(222, Y(v) + 5, String(v).replace('.', ','), `font-size="13" fill="${GRIS}" ${DR}`)).join('')
    + `<path d="M230 ${base}V${Y(1) - 10}" stroke="${GRIS}" stroke-width="2"/><path d="M230 ${base}H720" stroke="${GRIS}" stroke-width="2"/>`
    + t(150, 40, 'P(au moins un faux positif)', `${att(14, GRIS, 800)} ${G}`);
  [[340, 0.05, '0,05', '1 test seul', ABRICOT, ORANGE], [560, 0.6415141, '0,642', '20 tests, sans correction', '#fecaca', ROUGE]].forEach(([x, v, lab, nom, f, c]) => {
    h += `<rect x="${x - 55}" y="${Y(v).toFixed(1)}" width="110" height="${(v * hh).toFixed(1)}" rx="4" fill="${f}" stroke="${c}" stroke-width="2.5"/>` + t(x, Y(v) - 10, lab, att(17, c, 800)) + t(x, base + 24, nom, att(14));
  });
  h += `<path d="M230 ${Y(0.05)}H720" stroke="${ROUGE}" stroke-width="2.5" stroke-dasharray="8 6"/>` + t(726, Y(0.05) + 5, 'α = 0,05', `${att(13, ROUGE, 800)} ${G}`);
  if (o.verdict) h += APD.tampon(690, 104, 'NON CONTRÔLÉ');
  S.dessine(`<g>${h}</g>`);
}

/* les 12 premiers tours de la simulation */
function tours(S, r) {
  let h = t(60, 50, 'tour', `${att(13, GRIS, 800)} ${G}`) + t(375, 50, 'les 20 capteurs : rouge si p ≤ 0,05', att(13, GRIS, 800)) + t(712, 50, 'any(p &lt;= alpha)', `${att(13, GRIS, 800)} ${D.MONO}`);
  TOURS.forEach((l, b) => {
    const y = 64 + b * 23;
    h += t(60, y + 14, String(b + 1), `font-size="13" font-weight="700" fill="${ENCRE}" ${G}`);
    for (let j = 0; j < 20; j++) { const on = l.includes(j + 1); h += `<rect x="${125 + j * 25}" y="${y}" width="21" height="17" rx="3" fill="${on ? '#fecaca' : '#f1f5f9'}" stroke="${on ? ROUGE : GRISC}" stroke-width="${on ? 2.5 : 1.5}"/>`; }
    h += r.repondu ? t(712, y + 14, l.length ? 'TRUE' : 'FALSE', `font-size="14" font-weight="800" fill="${l.length ? ORANGE : GRIS}" ${D.MONO}`) : t(712, y + 14, '?', att(14, GRIS, 800));
  });
  h += t(375, 360, '… et ainsi de suite jusqu\'au tour 20 000', att(14, GRIS, 600));
  if (r.repondu) h += t(712, 360, '9 TRUE sur 12', att(14, ORANGE, 800));
  S.dessine(`<g>${h}</g>`);
}

const CONS_P = ['> set.seed(123)', '> z <- rnorm(20)', '> z[18]', '[1] -1.966617', '> p <- 2 * (1 - pnorm(abs(z)))', '> p[18]', '[1] 0.04922736'];
const CONS_FW = ['> alpha <- 0.05', '> m <- 20', '> 1 - (1 - alpha)^m', '[1] 0.6415141'];

function dossier1(r) {
  const d = H.champ('Système', '20 capteurs, un test chacun') + H.champ('Niveau de chaque test', 'α = 5 %');
  let te = '';
  if (vu(r, 1)) te += H.champ('H<sub>0j</sub> / H<sub>1j</sub>', 'δ<sub>j</sub> = 0 / δ<sub>j</sub> ≠ 0', neuf(r, 1)) + H.champ('Loi de Z<sub>j</sub> sous H<sub>0j</sub>', '𝒩(0, 1)', neuf(r, 1));
  if (vu(r, 2)) te += H.champ('p-valeurs', '2 * (1 - pnorm(abs(z)))', neuf(r, 2)) + H.champ('Capteur 18', 'Z = −1,967 ; p = 0,0492', neuf(r, 2));
  if (vu(r, 3)) te += H.champ('Alarme du capteur 18', 'faux positif (H₀ vraie)', neuf(r, 3));
  let f = '';
  if (vu(r, 4)) f += H.champ('P(aucun faux rejet)', '0,95²⁰ = 0,358', neuf(r, 4));
  if (vu(r, 5)) f += H.champ('P(au moins un)', '1 − 0,95<sup>20</sup> = 0,642', neuf(r, 5));
  if (vu(r, 6)) f += H.champ('Avec m = 100', '0,994', neuf(r, 6));
  if (vu(r, 8)) f += H.champ('FWER', 'P(V ≥ 1) ; ce matin V = 1', neuf(r, 8));
  if (vu(r, 9)) f += H.champ('Contrôlé à 5 % ?', 'non : 0,642 &gt; 0,05', neuf(r, 9));
  if (vu(r, 11)) f += H.champ('Simulation (20 000 tours)', 'mean(any_naive) = 0,6444', neuf(r, 11));
  return H.env('data', 'Les données', 'ce matin', d) + (te ? H.env('paquet', 'Un test', 'le capteur j', te) : '')
    + (f ? H.env('trame', 'La famille', 'les 20 tests ensemble', f) : '')
    + (r.i < 1 ? H.vide('Le test d\'un capteur, puis le risque de la famille, s\'ajouteront ici.') : '');
}

JEU.niveau('m7-n1', {
  panneauTitre: 'Le dossier',
  description: 'Vingt capteurs testés chacun au risque de 5 % : une fausse alerte devient presque certaine',
  astuce: 'Lis « Le cours » avant de répondre. Le dossier, à droite, garde ce que tu as établi. Flèches ← → pour avancer ou reculer.',
  panneau: dossier1,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Un système comporte <b>20 capteurs</b>. Chaque matin, on teste chaque capteur : son signal moyen est-il conforme à la valeur de référence ? Chaque test est fait au risque <b>α = 5 %</b>.
        <p>Ce matin, le <b>capteur 18</b> sonne l'alarme : sa p-valeur vaut 0,049, juste sous 0,05. Panne réelle, ou simple hasard ?</p>
        <p>Ta mission : comprendre ce que devient le risque d'erreur quand on fait <b>beaucoup de tests à la fois</b> : les <b>tests multiples</b> (multiple testing).</p>`,
      async scene(S, r) {
        capteurs(S, { alerte: r.anim ? [] : [17] });
        if (!r.anim) { S.dessine(D.bulle(656, 212, 'p = 0,049', { couleur: ROUGE })); return; }
        await S.pause(900);
        const [x, y] = CAP(17);
        const g = S.dessine(capteur(x, y, 18, true));
        await S.apparait(g, 500);
        const b = S.dessine(D.bulle(656, 212, 'p = 0,049', { couleur: ROUGE }));
        await S.apparait(b, 300);
      } },

    { titre: 'Un test par capteur', source: 'S8 tests multiples · partie 1',
      texte: 'Chaque capteur a son propre test. On reprend le raisonnement du monde 3.',
      lecon: H.def('Situation :', 'pour le capteur j, la statistique standardisée Z<sub>j</sub> suit une loi normale de moyenne δ<sub>j</sub> (le décalage du signal) et d\'écart-type 1 : Z<sub>j</sub> ∼ 𝒩(δ<sub>j</sub>, 1).')
        + H.table(['Étape', 'Pour le capteur j'], [
          ['Hypothèses', 'H<sub>0j</sub> : δ<sub>j</sub> = 0 (conforme) contre H<sub>1j</sub> : δ<sub>j</sub> ≠ 0 (test bilatéral)'],
          ['Statistique', 'Z<sub>j</sub>'],
          ['Loi sous H<sub>0j</sub>', 'celle de Z<sub>j</sub> quand δ<sub>j</sub> = 0'],
          ['p-valeur', 'p<sub>j</sub> = 2 {1 − Φ(|Z<sub>j</sub>|)}, où Φ est la fonction de répartition de 𝒩(0, 1)'],
          ['Décision', 'H<sub>0j</sub> rejetée si p<sub>j</sub> ≤ α']])
        + '<p>La p-valeur est l\'aire des <b>deux queues</b> de la courbe au-delà de |Z<sub>j</sub>| (scène) : le test est bilatéral.</p>',
      q: { p: 'Sous H<sub>0j</sub>, quelle est la loi de Z<sub>j</sub> ?', o: [
        ['𝒩(0, 1)', true, 'Sous H<sub>0j</sub>, le décalage est nul (δ<sub>j</sub> = 0) : Z<sub>j</sub> ∼ 𝒩(0, 1). C\'est la courbe de la scène ; c\'est elle qui donne la p-valeur, l\'aire des deux queues.'],
        ['𝒩(δ<sub>j</sub>, 1) avec δ<sub>j</sub> ≠ 0', false, 'Ça, c\'est sous H<sub>1j</sub> : le signal est décalé. Sous H<sub>0j</sub>, δ<sub>j</sub> = 0, donc Z<sub>j</sub> ∼ 𝒩(0, 1).'],
        ['Une loi du khi-deux', false, 'Le khi-deux sert aux tests d\'adéquation (monde 4). Ici la statistique standardisée suit une loi normale : 𝒩(0, 1) sous H<sub>0j</sub>.']] },
      scene(S, r) {
        S.dessine(`<g>${capteur(150, 120, '', true, { e: 1.8 })}${t(150, 200, 'capteur 18', att(17, ENCRE, 800))}`
          + t(150, 236, 'Z₁₈ = −1,967', `${att(17, ORANGE, 800)}`) + t(150, 278, 'H₀ : δ₁₈ = 0', att(15)) + t(150, 302, 'H₁ : δ₁₈ ≠ 0', att(15)) + '</g>');
        normale(S, { hl: r.repondu });
      } },

    { titre: 'La p-valeur en R', source: 'S8 tests multiples · partie 1',
      texte: 'En R, la formule de la p-valeur se tape presque telle quelle.',
      lecon: '<p>Les 20 statistiques de ce matin sont dans le vecteur <code>z</code> (R l\'a fabriqué avec <code>set.seed(123)</code> puis <code>z &lt;- rnorm(20)</code> : on verra pourquoi à l\'étape suivante). En R :</p>'
        + '<ul><li>Φ s\'écrit <code>pnorm</code> ;</li><li>|Z| s\'écrit <code>abs(z)</code> (valeur absolue) ;</li><li>la formule s\'applique aux 20 valeurs d\'un coup (calcul sur les vecteurs, cours 1).</li></ul>'
        + APD.f('p<sub>j</sub> = 2 {1 − Φ(|Z<sub>j</sub>|)}'),
      q: { p: 'Tape l\'expression R qui calcule les 20 p-valeurs à partir du vecteur <code>z</code>.', saisie: {
        verifier: APD.codeR(['2 * (1 - pnorm(abs(z)))', '2 * (1 - pnorm(abs(z[18])))'], 'Traduis la formule : 2 * (1 - pnorm(…)), avec abs(z) à l\'intérieur.'),
        aide: 'une expression R', essai: '2 * (1 - pnorm(abs(z)))',
        ex: 'C\'est la ligne du notebook, <code>p &lt;- 2 * (1 - pnorm(abs(z)))</code> (console). Pour le capteur 18 : <code>z[18]</code> vaut −1,967 et <code>p[18]</code> 0,0492, sous 0,05 : alarme.' } },
      async scene(S, r) {
        const cfg = { x: 24, y: 70, w: 350, titre: 'Console R', lignes: r.repondu ? CONS_P : [...CONS_P.slice(0, 4), '> p <- ???'] };
        await APD.taper(S, cfg, r.anim);
        normale(S, { hl: true, p: r.repondu ? ['p₁₈ = 0,0492', '(les deux queues)'] : ['p₁₈ = ?'] });
      } },

    { titre: 'Une fausse alerte', source: 'S8 tests multiples · partie 5',
      texte: 'Le secret de ce matin.',
      lecon: '<p>Les 20 valeurs de <code>z</code> viennent de <code>rnorm(20)</code> : une loi 𝒩(0, 1) pour <b>chaque</b> capteur. Tous les δ<sub>j</sub> sont donc nuls : les 20 hypothèses H<sub>0j</sub> sont <b>vraies</b>. '
        + 'C\'est l\'<b>hypothèse nulle globale</b>, et ce matin est le premier tour de la simulation du notebook (partie 5, <code>set.seed(123)</code>).</p>'
        + '<p>La scène montre les 20 p-valeurs. Échelle : chaque graduation divise par 10 ; une barre plus courte est une p-valeur plus petite. La ligne rouge est α = 0,05 : une barre qui finit <b>sous la ligne</b> veut dire H<sub>0j</sub> rejetée.</p>',
      q: { p: 'Aucun capteur n\'est en panne. Que représente l\'alarme du capteur 18 ?', colonne: true, o: [
        ['Un faux positif : H₀ est vraie et on l\'a rejetée (erreur de première espèce)', true, 'Exactement : rejeter une H₀ vraie, c\'est l\'erreur de première espèce du monde 3, de probabilité α = 5 % pour un test. Le capteur 18 n\'a rien : seul le hasard a poussé Z₁₈ à −1,967.'],
        ['Une vraie panne du capteur 18', false, 'Impossible ici : z a été tiré par rnorm(20), donc δ₁₈ = 0. L\'alarme vient du hasard seul : c\'est un faux positif.'],
        ['Une erreur de deuxième espèce', false, 'L\'erreur de deuxième espèce (β), c\'est conserver H₀ alors qu\'elle est fausse. Ici H₀ est vraie et on la rejette : erreur de première espèce, un faux positif.']] },
      scene(S, r) {
        const R = barresP({ x: 110, y: 96, w: 660, h: 226, pmin: 1e-3, vals: P20, noms: P20.map((_, j) => String(j + 1)), tn: 12, larg: 22, etat: j => j === 17 ? 'rejet' : 'neutre' });
        let h = R.s + ligneP(R.A, 106, 774, 0.05, 'α = 0,05') + t(R.cx(17), R.A.LY(0.0492) - 30, '0,0492', att(13, ORANGE, 800)) + t(440, 362, 'capteur', att(13, GRIS));
        if (r.repondu) h += APD.tampon(640, 46, 'FAUX POSITIF');
        S.dessine(`<g>${h}</g>`);
      } },

    { titre: 'Aucun faux positif sur 20', source: 'S8 tests multiples · partie 1',
      texte: 'Le capteur 18 n\'a pas eu de chance ? Calculons les chances d\'une matinée <b>sans aucune</b> fausse alerte.',
      lecon: '<p>On se place sous l\'hypothèse nulle globale, avec des tests <b>indépendants</b>.</p>'
        + '<ol><li>Un test ne rejette pas à tort avec probabilité 1 − α = 0,95.</li><li>Les tests sont indépendants : la probabilité qu\'<b>aucun</b> des m tests ne se trompe est le <b>produit</b> des m probabilités (règle du produit, cours 2).</li></ol>'
        + APD.f('P(aucun faux rejet) = (1 − α)<sup>m</sup>') + '<p>Avec 2 tests : 0,95 × 0,95 = 0,9025 (scène).</p>',
      q: { p: 'Que vaut P(aucun faux rejet) pour m = 20 tests ? (3 chiffres après la virgule)', saisie: {
        verifier: APD.nombre(0.3584859, 0.0006, 'Calcule 0,95 puissance 20 : 0,95 multiplié 20 fois par lui-même.'), aide: 'un nombre, par exemple 0,5', essai: '0,358',
        ex: '0,95<sup>20</sup> = 0,358 : à peine plus d\'une chance sur trois d\'avoir une matinée <b>sans</b> fausse alerte, alors que tous les capteurs sont conformes. La barre verte fond à chaque test.' } },
      async scene(S, r) {
        if (!r.repondu) { S.dessine(`<g>${produitSvg(2, false)}${t(600, 121, 'après 20 tests : ?', att(16, BLEU, 800))}</g>`); return; }
        if (r.anim) for (let k = 3; k < 20; k++) { const g = S.dessine(`<g>${produitSvg(k, true)}</g>`); await S.pause(130); g.remove(); }
        S.dessine(`<g>${produitSvg(20, true)}</g>`);
      } },

    { titre: 'Au moins un faux positif', source: 'S8 tests multiples · partie 1',
      texte: '« Au moins un » est le contraire de « aucun ».',
      lecon: APD.f('P(au moins un rejet erroné) = 1 − (1 − α)<sup>m</sup>')
        + '<p>Valable si les tests sont indépendants et si toutes les hypothèses nulles sont vraies. Pour m = 20 : 1 − 0,358 = 0,642.</p>'
        + '<p>En R, la puissance s\'écrit <code>^</code> (par exemple <code>0.95^20</code>). Le notebook range α et m dans des variables <code>alpha</code> et <code>m</code>.</p>',
      q: { p: 'Avec <code>alpha &lt;- 0.05</code> et <code>m &lt;- 20</code>, tape l\'expression R de la probabilité d\'au moins un faux positif.', saisie: {
        verifier: APD.codeR(['1 - (1 - alpha)^m', '1 - (1 - 0.05)^20', '1 - 0.95^20', '1 - (1 - alpha)^20', '1 - (1 - 0.05)^m'], 'La formule 1 − (1 − α)^m, avec alpha, m et ^ pour la puissance.'),
        aide: 'une expression R', essai: '1 - (1 - alpha)^m',
        ex: 'R répond <code>[1] 0.6415141</code> (console) : avec 20 tests à 5 %, environ <b>64 %</b> de chances d\'au moins une fausse alerte. Multiplier les tests sans correction change profondément le risque global.' } },
      async scene(S, r) {
        await APD.taper(S, { x: 100, y: 34, w: 330, titre: 'Console R', lignes: r.repondu ? CONS_FW : [...CONS_FW.slice(0, 2), '>'] }, r.anim);
        partage(S, r);
      } },

    { titre: 'Plus de tests, plus de risque', source: 'S8 tests multiples · exercice 3',
      texte: 'Et avec 5, 10, 50 ou 100 capteurs ?',
      lecon: '<p>La même formule, pour plusieurs valeurs de m d\'un coup (R calcule sur le vecteur) :</p>'
        + APD.r(['1 - (1 - 0.05)^c(5, 10, 20, 50, 100)'], ['[1] 0.2262191 0.4012631 0.6415141 0.9230550 0.9940795'])
        + '<p>Le risque d\'au moins un faux positif <b>grimpe avec m</b> et tend vers 1 (la courbe de la scène) : avec 100 tests, une fausse alerte est quasi certaine (99,4 %).</p>',
      q: { p: 'Parmi les points de la courbe, lequel est le premier au-dessus de 50 % ? (tu peux cliquer dessus)', o: [
        ['m = 20', true, '0,642 : c\'est le premier des cinq points au-dessus de 0,5. Avec 10 tests on n\'en est qu\'à 0,401.', 'm20'],
        ['m = 10', false, 'À m = 10, le risque vaut 0,401 : sous la moitié. Le premier point au-dessus de 0,5 est m = 20 (0,642).', 'm10'],
        ['m = 50', false, 'À m = 50 (0,923), on est bien au-dessus de 0,5, mais m = 20 l\'était déjà (0,642).', 'm50']] },
      async scene(S, r) { await fwer(S, { k: true, hl: r.repondu ? 'm20' : null, anim: r.repondu && r.anim }); } },

    { titre: 'Le piège', source: 'S8 tests multiples · partie 1',
      texte: 'Retour au capteur 18.',
      lecon: '<p>Chaque test, pris <b>seul</b>, respecte bien son risque de 5 %. C\'est la <b>famille</b> des 20 tests qui ne le respecte plus : 64 % de chances d\'au moins une fausse alerte.</p>'
        + '<p>Trouver « un capteur significatif sur vingt » n\'est donc pas une découverte : c\'est ce que le hasard produit le plus souvent.</p>',
      q: { p: 'Le capteur 18 a p = 0,049 &lt; 0,05, parmi 20 tests. Que conclure ?', colonne: true, o: [
        ['Rien de solide : sur 20 tests, une alerte isolée est très probable même si tout est conforme', true, 'Oui : sans correction, la famille a 64 % de chances de produire au moins une fausse alerte. Une p-valeur juste sous 0,05 parmi 20 ne prouve rien. Les niveaux 2 et 3 donnent les corrections.'],
        ['Le capteur 18 est en panne, au risque de 5 %', false, 'Le risque de 5 % vaut pour un test isolé. Ici on a regardé 20 tests : le risque d\'au moins une fausse alerte est de 64 %, pas de 5 %.'],
        ['Le test du capteur 18 est faux : il faut le refaire', false, 'Le test est correct : seul, il se trompe avec probabilité 5 %. Le problème vient du nombre de tests, pas d\'un test en particulier.']] },
      scene(S, r) {
        capteurs(S, { alerte: [17] });
        S.dessine(`<g>${t(450, 352, r.repondu ? '1 test seul : 5 % de risque ; 20 tests : 64 % de risque d\'au moins une alerte' : '1 alerte sur 20 tests : découverte ou hasard ?', att(16, r.repondu ? ORANGE : ENCRE, 800))}</g>`);
      } },

    { titre: 'Le FWER', source: 'S8 tests multiples · partie 2',
      texte: 'Le risque de la famille mérite un nom.',
      lecon: H.def('V :', 'le nombre de rejets erronés parmi les hypothèses nulles vraies.')
        + H.def('FWER', '(Family-Wise Error Rate, risque global de première espèce) : la probabilité d\'au moins un rejet erroné dans la famille de tests.')
        + APD.f('FWER = P(V ≥ 1)')
        + '<p>C\'est le risque de première espèce de la famille entière : la probabilité de se tromper <b>au moins une fois</b>. Sans correction, sous l\'hypothèse nulle globale et avec des tests indépendants, FWER = 1 − (1 − α)<sup>m</sup>.</p>',
      q: { p: 'Ce matin (20 H₀ vraies, seul le capteur 18 rejeté), que vaut V ?', o: [
        ['V = 1', true, 'Un seul rejet, et il est erroné (H₀ est vraie pour le capteur 18) : V = 1. L\'événement V ≥ 1, dont le FWER est la probabilité, s\'est produit.'],
        ['V = 0', false, 'V compte les rejets erronés. Le capteur 18 a été rejeté alors que son H₀ est vraie : c\'est un rejet erroné, donc V = 1.'],
        ['V = 19', false, '19, ce sont les capteurs non rejetés : pour eux, la décision est juste. V ne compte que les rejets erronés : le seul capteur 18, donc V = 1.']] },
      scene(S, r) {
        capteurs(S, { alerte: [17] });
        S.dessine(`<g><rect x="160" y="326" width="580" height="48" rx="12" fill="${CREME}" stroke="${ORANGE}" stroke-width="2"/>`
          + t(450, 357, `H₀ vraies : 20 · rejets : 1 (capteur 18) · ${r.repondu ? 'V = 1, donc V ≥ 1' : 'V = ?'}`, att(16, ORANGE, 800)) + '</g>');
      } },

    { titre: 'Contrôler le FWER', source: 'S8 tests multiples · partie 2',
      texte: 'Ce qu\'on voudrait : que la famille garde le risque qu\'avait un test seul.',
      lecon: H.def('Contrôle du FWER au niveau α :', 'une procédure contrôle le FWER au niveau α si P(V ≥ 1) ≤ α.')
        + '<p>Le contrôle est dit <b>fort</b> s\'il est assuré quelle que soit la configuration des hypothèses vraies et fausses (quels que soient les capteurs réellement en panne).</p>'
        + '<p>Contrôler le FWER, c\'est rendre à la famille la garantie qu\'un test seul avait.</p>',
      q: { p: 'Sans correction, 20 tests indépendants à 5 % : le FWER est-il contrôlé au niveau 5 % ?', colonne: true, o: [
        ['Non : sous l\'hypothèse nulle globale il vaut 0,642, bien plus que 0,05', true, 'P(V ≥ 1) = 0,642 &gt; 0,05 : la garantie est perdue. Il faut une correction : c\'est l\'objet des niveaux 2 et 3.'],
        ['Oui : chaque test est fait à 5 %', false, 'Chaque test respecte 5 %, mais le contrôle porte sur P(V ≥ 1), la famille : 0,642 &gt; 0,05. Non contrôlé.'],
        ['Oui, parce que les tests sont indépendants', false, 'L\'indépendance ne protège pas : c\'est justement sous indépendance qu\'on trouve 1 − 0,95²⁰ = 0,642 &gt; 0,05. Non contrôlé.']] },
      scene(S, r) { jauge(S, { verdict: r.repondu }); } },

    { titre: 'Vérifier par simulation', source: 'S8 tests multiples · partie 5',
      texte: 'La formule suppose l\'indépendance et l\'hypothèse nulle globale. Le notebook la vérifie en <b>simulant</b> des milliers de matinées.',
      lecon: '<p>On recommence B = 20 000 fois : tirer 20 statistiques sous H₀ (<code>rnorm(m)</code>), calculer les 20 p-valeurs, noter si <b>au moins une</b> est ≤ α. Version réduite de la fonction du notebook (sans les corrections, vues au niveau 2) :</p>'
        + APD.r(['simulate_naive <- function(B = 20000, m = 20, alpha = 0.05) {', '  any_naive <- logical(B)', '  for (b in seq_len(B)) {', '    z <- rnorm(m)', '    p <- 2 * (1 - pnorm(abs(z)))', '    any_naive[b] <- ???', '  }', '  mean(any_naive)', '}'])
        + '<ul><li><code>logical(B)</code> crée un vecteur de B valeurs <code>FALSE</code> ;</li><li><code>seq_len(B)</code> est la suite 1, 2, …, B ;</li>'
        + '<li><code>p &lt;= alpha</code> donne 20 valeurs <code>TRUE</code> (rejet) ou <code>FALSE</code> ;</li><li><code>any(v)</code> vaut <code>TRUE</code> si au moins un élément du vecteur logique v est <code>TRUE</code> ;</li>'
        + '<li><code>mean</code> d\'un vecteur logique donne la proportion de <code>TRUE</code>.</li></ul>',
      q: { p: 'Remplace les <code>???</code> : la ligne doit valoir <code>TRUE</code> si au moins un des 20 tests rejette au risque <code>alpha</code>.', saisie: {
        verifier: APD.codeR(['any(p <= alpha)', 'any(p <= 0.05)'], 'Utilise any(…) sur le vecteur logique « p inférieur ou égal à alpha », qui s\'écrit p <= alpha.'),
        aide: 'un appel R', essai: 'any(p <= alpha)',
        ex: '<code>any_naive[b] &lt;- any(p &lt;= alpha)</code>. La scène montre les 12 premiers tours (set.seed(123)) : le tour 1 est ce matin (capteur 18). 9 tours sur 12 ont au moins une fausse alerte.' } },
      scene(S, r) { tours(S, r); } },

    { titre: 'Le résultat de la simulation', source: 'S8 tests multiples · partie 5 et exercice 3',
      texte: 'On lance la simulation.',
      lecon: APD.r(['set.seed(123)', 'simulate_naive()'], ['[1] 0.6444'])
        + '<p>L\'exercice 3 du notebook refait la simulation pour plusieurs m (colonne sans correction, croix de la scène) :</p>'
        + H.table(['m', '5', '10', '20', '50', '100'], [['simulation', '0,225', '0,403', '0,643', '0,922', '0,995'], ['1 − 0,95<sup>m</sup>', '0,226', '0,401', '0,642', '0,923', '0,994']])
        + '<p class="sous">L\'exercice 3 enchaîne les m après un seul <code>set.seed(123)</code> : d\'où 0,643 pour m = 20 au lieu de 0,6444. Une simulation fluctue un peu.</p>',
      q: { p: 'Que représente <code>0.6444</code> ?', colonne: true, o: [
        ['La proportion des 20 000 matinées simulées avec au moins un faux positif : une estimation du FWER', true, 'C\'est mean(any_naive). Elle colle à la formule : 0,6444 contre 1 − 0,95²⁰ = 0,642. La simulation confirme le calcul.'],
        ['La proportion de tests qui rejettent à tort, parmi les 20 × 20 000', false, 'Cette proportion-là serait proche de α = 0,05 : chaque test se trompe 5 fois sur 100. 0,6444 compte les matinées avec AU MOINS UN faux positif (any), d\'où un nombre bien plus grand.'],
        ['La p-valeur moyenne des 20 capteurs', false, 'La fonction renvoie mean(any_naive) : la moyenne d\'un vecteur de TRUE / FALSE, donc une proportion de matinées avec au moins une alerte. Pas une p-valeur.']] },
      async scene(S, r) {
        await fwer(S, { sim: true });
        await APD.taper(S, { x: 470, y: 162, w: 250, titre: 'Console R', lignes: ['> set.seed(123)', '> simulate_naive()', '[1] 0.6444'] }, false);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: '<p>Le capteur 18 n\'était pas en panne : avec 20 tests à 5 %, une fausse alerte quelque part est plus probable qu\'improbable.</p>'
        + H.cle('un test au niveau α se trompe avec probabilité α ; une <b>famille</b> de m tests indépendants, toutes H₀ vraies, a une probabilité <b>1 − (1 − α)<sup>m</sup></b> d\'au moins un faux positif '
        + '(0,642 pour m = 20 ; elle tend vers 1 quand m grandit). Ce risque global est le <b>FWER</b> = P(V ≥ 1), V = nombre de rejets erronés. Une procédure le <b>contrôle</b> au niveau α si P(V ≥ 1) ≤ α '
        + '(contrôle fort : quelle que soit la configuration des hypothèses vraies et fausses) ; sans correction, ce n\'est pas le cas. '
        + 'R : <code>2 * (1 - pnorm(abs(z)))</code>, <code>1 - (1 - alpha)^m</code>, <code>any(p &lt;= alpha)</code>, <code>mean</code> d\'un vecteur logique = proportion de TRUE.'),
      scene(S) {
        capteurs(S, { alerte: [17] });
        S.dessine(APD.tampon(450, 350, '20 TESTS : FWER = 0,642'));
      } }
  ]
});

/* =====================================================================
   Niveau 2 · Bonferroni et Šidák — la famille de 10 tests, inégalité de Bonferroni, seuil α/m, aucune hypothèse
   d'indépendance, seuils pour m = 2…100, p-valeur ajustée min(m p, 1), p.adjust(p, method = "bonferroni"),
   Dunn–Šidák 1 − (1 − α)^(1/m) (sous indépendance), comparaison, simulation (0.64440 0.05205 0.05320), exercice 1.
   S8 tests multiples, parties 3, 4, 5, 9, 10, 12 et exercices 1 et 3.
   ===================================================================== */
const BONF10 = [0.008, 0.040, 0.090, 0.130, 0.210, 0.310, 0.440, 0.710, 1, 1];   // R : p.adjust(p, method = "bonferroni")
const BONF10T = ['0,008', '0,040', '0,090', '0,130', '0,210', '0,310', '0,440', '0,710', '1', '1'];
const CONS_SB = ['> alpha <- 0.05', '> m <- c(2, 5, 10, 20, 50, 100)', '> data.frame(m = m, seuil_Bonferroni = alpha/m)',
  '    m seuil_Bonferroni', '1   2           0.0250', '2   5           0.0100', '3  10           0.0050', '4  20           0.0025', '5  50           0.0010', '6 100           0.0005'];
const CONS_DS = ['> data.frame(m = m, Bonferroni = alpha/m,', '+            Dunn_Sidak = 1 - (1 - alpha)^(1/m))',
  '    m Bonferroni   Dunn_Sidak', '1   2     0.0250 0.0253205655', '2   5     0.0100 0.0102062183', '3  10     0.0050 0.0051161969',
  '4  20     0.0025 0.0025613788', '5  50     0.0010 0.0010253399', '6 100     0.0005 0.0005128014'];
const CONS_PB = ['> p <- c(0.0008, 0.004, 0.009, 0.013, 0.021,', '+        0.031, 0.044, 0.071, 0.18, 0.62)', '> p.adjust(p, method = "bonferroni")',
  ' [1] 0.008 0.040 0.090 0.130 0.210 0.310 0.440 0.710 1.000 1.000'];
const CONS_SIM = ['> set.seed(123)', '> simulate_global_null()', 'Sans_correction      Bonferroni      Dunn_Sidak ', '        0.64440         0.05205         0.05320 '];
const CONS_EX1 = ['> c(Bonferroni = 0.05 / 30, Dunn_Sidak = 1 - (1 - 0.05)^(1/30))', ' Bonferroni  Dunn_Sidak ', '0.001666667 0.001708316 '];

/* bandeau de p-valeurs ajustées sous une console : vals (texte), ok(i) */
function bandeau(y, titre, vals, ok) {
  let h = t(40, y - 14, titre, `${att(14, ENCRE, 800)} ${G}`);
  vals.forEach((v, i) => { const x = 40 + i * 82, on = ok(i);
    h += `<rect x="${x}" y="${y}" width="76" height="46" rx="8" fill="${on ? ABRICOT : '#fff'}" stroke="${on ? ORANGE : GRISC}" stroke-width="2"/>`
      + t(x + 38, y + 29, v, att(15, on ? ORANGE : GRIS, 800)) + t(x + 38, y + 66, `test ${i + 1}`, `font-size="12" fill="${GRIS}"`); });
  return h;
}
/* trois événements E1, E2, E3 dans l'ensemble des matinées possibles */
function venn(S, o = {}) {
  const C = o.fort ? [[255, 175], [305, 175], [280, 220]] : [[205, 160], [330, 160], [268, 255]], rr = 82;
  let h = `<rect x="50" y="40" width="460" height="320" rx="16" fill="#fff" stroke="${GRIS}" stroke-width="2"/>` + t(64, 64, 'toutes les matinées possibles', `${att(13, GRIS, 700)} ${G}`)
    + C.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="${ORANGE}" fill-opacity=".22" stroke="${ORANGE}" stroke-width="2.5"/>`).join('');
  const lab = o.fort ? [[160, 120], [400, 120], [280, 334]] : [[112, 112], [424, 112], [166, 318]];
  h += lab.map(([x, y], j) => t(x, y, `E${'₁₂₃'[j]}`, att(18, ORANGE, 800))).join('');
  const ix = (C[0][0] + C[1][0]) / 2, iy = C[0][1] - (o.fort ? 30 : 10);
  h += `<g data-k="inter"><circle class="cadre" cx="${ix}" cy="${iy}" r="15" fill="#ffd84d" fill-opacity="${o.hl ? 0.7 : 0.25}" stroke="#b45309" stroke-width="2" stroke-dasharray="4 3"/></g>`;
  if (o.hl) h += t(ix, iy - 22, 'compté 2 fois', `${att(13, '#b45309', 800)} ${HALO}`);
  const tx = 545;
  h += t(tx, 90, 'E<tspan baseline-shift="sub" font-size="70%">j</tspan> : le test j rejette à tort', `${att(15)} ${G}`)
    + t(tx, 140, 'P(⋃ E<tspan baseline-shift="sub" font-size="70%">j</tspan>) : la surface orange totale', `${att(15, ORANGE, 800)} ${G}`)
    + t(tx, 164, '(au moins une erreur)', `font-size="14" fill="${GRIS}" ${G}`)
    + t(tx, 212, 'Σ P(E<tspan baseline-shift="sub" font-size="70%">j</tspan>) : disque 1 + disque 2 + disque 3', `${att(15, ORANGE, 800)} ${G}`)
    + t(tx, 236, 'les zones communes comptent 2 ou 3 fois', `font-size="14" fill="${GRIS}" ${G}`)
    + t(tx, 296, 'donc  P(⋃ E<tspan baseline-shift="sub" font-size="70%">j</tspan>) ≤ Σ P(E<tspan baseline-shift="sub" font-size="70%">j</tspan>)', `${att(17, ENCRE, 800)} ${G}`);
  if (o.fort) h += t(tx, 336, 'erreurs liées : gros recouvrement, ≤ reste vrai', `${att(14, VERT, 800)} ${G}`);
  S.dessine(`<g>${h}</g>`);
}
/* une case de formule */
const boite = (x, y, w, l1, l2, c = ORANGE) => `<g><rect x="${x}" y="${y}" width="${w}" height="66" rx="12" fill="#fff" stroke="${c}" stroke-width="2.5"/>`
  + t(x + w / 2, y + 27, l1, att(15, c, 800)) + t(x + w / 2, y + 51, l2, att(15)) + '</g>';
/* les deux corrections, en cartes */
function cartesCorr(S, hl) {
  const C = [['c-bonf', 'Bonferroni', `p${sub('j')} ≤ α/m`, 'seuil pour m = 10 : 0,005', 'dépendance arbitraire', VERT],
    ['c-sidak', 'Dunn–Šidák', `p${sub('j')} ≤ 1 − (1 − α)${sup('1/m')}`, 'seuil pour m = 10 : 0,00512', 'indépendance seulement', '#b45309']];
  let h = '';
  C.forEach(([k, nom, regle, seuil, gar, c], j) => { const x = 90 + j * 400;
    h += `<g data-k="${k}">${hl === k ? `<rect x="${x - 8}" y="42" width="336" height="316" rx="24" fill="#ffd84d" opacity=".65"/>` : ''}`
      + `<rect class="cadre" x="${x}" y="50" width="320" height="300" rx="18" fill="#fff" stroke="${ORANGE}" stroke-width="2.5"/>`
      + t(x + 160, 92, nom, att(21, ORANGE, 800)) + t(x + 160, 150, regle, att(18)) + t(x + 160, 190, seuil, `font-size="15" fill="${GRIS}"`)
      + t(x + 160, 262, 'garantie FWER ≤ α :', att(15, GRIS, 700)) + `<rect x="${x + 30}" y="280" width="260" height="40" rx="10" fill="${c}" fill-opacity=".12" stroke="${c}" stroke-width="2"/>`
      + t(x + 160, 306, gar, att(16, c, 800)) + '</g>';
  });
  S.dessine(`<g>${h}</g>`);
}
/* seuils de Bonferroni et de Šidák en fonction de m (graphique du notebook) */
function courbesSeuils() {
  const R = APD.repere({ x: 80, y: 70, w: 300, h: 220, de: 1, a: 100, ymax: 0.05, grad: [1, 25, 50, 75, 100], titre: 'nombre de tests m' });
  return axeY(R, 80, 300, [[0, '0'], [0.01, '0,01'], [0.02, '0,02'], [0.03, '0,03'], [0.04, '0,04'], [0.05, '0,05']]) + R.svg
    + R.courbe(m => 0.05 / m, { couleur: ROUGE, ep: 3 }) + R.courbe(m => 1 - 0.95 ** (1 / m), { couleur: ENCRE, ep: 2.5, pointille: true })
    + `<path d="M190 100h34" stroke="${ROUGE}" stroke-width="3"/>` + t(230, 105, 'Bonferroni α/m', `${att(13, ROUGE)} ${G}`)
    + `<path d="M190 124h34" stroke="${ENCRE}" stroke-width="2.5" stroke-dasharray="8 6"/>` + t(230, 129, 'Dunn–Šidák', `${att(13)} ${G}`)
    + t(80, 44, 'seuil individuel', `${att(13, GRIS, 800)} ${G}`) + t(230, 160, 'presque confondues', `font-size="13" font-style="italic" fill="${GRIS}" ${G}`);
}

function dossier2(r) {
  let d = H.champ('Famille', 'm = 10 p-valeurs') + H.champ('Risque global visé', 'α = 5 %');
  if (vu(r, 1)) d += H.champ('Sans correction', '7 rejets (p ≤ 0,05)', neuf(r, 1));
  let b = '';
  if (vu(r, 3)) b += H.champ('Seuil α/m', '0,05 / 10 = 0,005', neuf(r, 3)) + H.champ('Rejets', 'tests 1 et 2', neuf(r, 3));
  if (vu(r, 4)) b += H.champ('Garantie', 'sans hypothèse d\'indépendance', neuf(r, 4));
  if (vu(r, 6)) b += H.champ('p ajustée', 'min(10 p, 1) ; test 3 : 0,09', neuf(r, 6));
  if (vu(r, 7)) b += H.champ('En R', 'p.adjust(p, method = "bonferroni")', neuf(r, 7));
  let s = '';
  if (vu(r, 8)) s += H.champ('Seuil 1 − (1 − α)<sup>1/m</sup>', '0,00512 : tests 1 et 2', neuf(r, 8));
  if (vu(r, 9)) s += H.champ('Comparé à α/m', 'un peu plus grand', neuf(r, 9));
  if (vu(r, 10)) s += H.champ('Garantie', 'sous indépendance seulement', neuf(r, 10));
  if (vu(r, 11)) s += H.champ('FWER simulé (m = 20)', '0,644 · 0,052 · 0,053', neuf(r, 11));
  return H.env('data', 'Les données', 'la famille de 10 tests', d) + (b ? H.env('paquet', 'Bonferroni', 'seuil α/m', b) : '')
    + (s ? H.env('trame', 'Dunn–Šidák', 'seuil sous indépendance', s) : '')
    + (r.i < 3 ? H.vide('Les deux corrections et leurs décisions s\'ajouteront ici.') : '');
}

JEU.niveau('m7-n2', {
  panneauTitre: 'Le dossier',
  description: 'Deux corrections qui ramènent le risque global à 5 % : le seuil α/m de Bonferroni et celui de Dunn–Šidák',
  astuce: 'Barres : les p-valeurs (une graduation = ÷ 10). Sous la ligne du seuil : H₀ rejetée. Flèches ← → pour avancer ou reculer.',
  panneau: dossier2,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: 'Au niveau 1, le risque global (le FWER) a explosé. Il faut une règle qui le ramène à α = 5 %.'
        + '<p>Le notebook donne une famille de <b>10 tests</b> (dix capteurs, un test bilatéral de conformité chacun) et leurs p-valeurs :</p>'
        + APD.f('0,0008 &nbsp; 0,004 &nbsp; 0,009 &nbsp; 0,013 &nbsp; 0,021 &nbsp; 0,031 &nbsp; 0,044 &nbsp; 0,071 &nbsp; 0,18 &nbsp; 0,62')
        + '<p>Ta mission : appliquer deux <b>corrections</b>, celle de <b>Bonferroni</b> et celle de <b>Dunn–Šidák</b>, à la main puis avec R, et dire quels capteurs signaler.</p>',
      async scene(S, r) {
        const g = S.dessine(`<g>${famille().s}</g>`);
        if (r.anim) await S.apparait(g, 700);
      } },

    { titre: 'Sans correction', source: 'S8 tests multiples · partie 9',
      texte: 'D\'abord, ce que donnerait la règle habituelle.',
      lecon: '<p>Sans correction, on compare chaque p-valeur à α = 0,05. Sur la scène, la ligne rouge est α ; échelle : chaque graduation divise par 10, et une barre qui finit <b>sous la ligne</b> veut dire H₀ rejetée.</p>'
        + '<p>Mais avec 10 tests, si toutes les H₀ étaient vraies (et les tests indépendants), le FWER vaudrait 1 − 0,95<sup>10</sup> = 0,401 (niveau 1).</p>',
      q: { p: 'Quelle est la plus grande p-valeur encore sous la ligne α ? (tu peux cliquer sur sa barre)', o: [
        ['0,044 (test 7)', true, 'Sept p-valeurs sont ≤ 0,05, de 0,0008 à 0,044. Sans correction, on signalerait 7 capteurs, avec un FWER qui pourrait atteindre 40 %.', 'b7'],
        ['0,071 (test 8)', false, '0,071 &gt; 0,05 : la barre du test 8 dépasse la ligne. La dernière sous la ligne est 0,044 (test 7).', 'b8'],
        ['0,031 (test 6)', false, '0,031 est bien sous la ligne, mais 0,044 (test 7) aussi, et elle est plus grande.', 'b6']] },
      scene(S, r) {
        const R = famille({ k: true, etat: i => r.repondu && P10[i] <= 0.05 ? 'rejet' : 'neutre', hl: i => r.repondu && i === 6 });
        S.dessine(`<g>${R.s}${ligneA(R)}${r.repondu ? t(330, 120, '7 rejets sans correction', att(16, ORANGE, 800)) : ''}</g>`);
      } },

    { titre: 'L\'inégalité de Bonferroni', source: 'S8 tests multiples · partie 3',
      texte: 'L\'outil de la correction : une inégalité sur « au moins une erreur ».',
      lecon: '<p>Notons E<sub>j</sub> l\'événement « le test j rejette à tort H<sub>0j</sub> ». Le symbole ⋃ se lit « au moins un des événements ».</p>'
        + '<p><b>Inégalité de Bonferroni :</b></p>' + APD.f('P(⋃<sub>j=1</sub><sup>m</sup> E<sub>j</sub>) ≤ Σ<sub>j=1</sub><sup>m</sup> P(E<sub>j</sub>)')
        + '<p>La probabilité qu\'au moins une erreur se produise est au plus la <b>somme</b> des probabilités de chaque erreur.</p>',
      q: { p: 'Sur la scène, pourquoi la somme des trois disques dépasse-t-elle la surface orange totale ?', colonne: true, o: [
        ['Les zones communes (erreurs simultanées) sont comptées plusieurs fois dans la somme', true, 'C\'est tout le principe : dans Σ P(E<sub>j</sub>), une zone où deux erreurs arrivent ensemble compte deux fois, alors que la réunion ne la compte qu\'une fois. D\'où ≤.', 'inter'],
        ['Parce que les tests sont indépendants', false, 'L\'inégalité ne demande rien sur la dépendance : c\'est le double comptage des zones communes qui fait que la somme majore la réunion.'],
        ['Parce que chaque disque a une aire supérieure à 5 %', false, 'Les aires ne comptent pas : quelles qu\'elles soient, la somme compte deux fois les zones communes, donc elle majore la réunion.']] },
      scene(S, r) { venn(S, { hl: r.repondu }); } },

    { titre: 'La correction de Bonferroni', source: 'S8 tests multiples · partie 3',
      texte: 'On choisit le niveau de chaque test pour que la somme fasse α.',
      lecon: '<p>Si chaque test est effectué au niveau</p>' + APD.f('α<sub>ind</sub> = α / m')
        + '<p>alors chaque P(E<sub>j</sub>) vaut au plus α/m, et l\'inégalité donne FWER ≤ m × α/m = α. La règle :</p>'
        + APD.f('p<sub>j</sub> ≤ α / m &nbsp;⟹&nbsp; rejet de H<sub>0j</sub>'),
      q: { p: 'Pour la famille de 10 tests, que vaut le seuil de Bonferroni ?', saisie: {
        verifier: APD.nombre(0.005, 0.00001, 'Divise α = 0,05 par le nombre de tests.'), aide: 'un nombre, par exemple 0,01', essai: '0,005',
        ex: '0,05 / 10 = 0,005. La ligne descend de 0,05 à 0,005 : seules 0,0008 et 0,004 restent dessous. Bonferroni rejette H₀ pour les capteurs 1 et 2 seulement.' } },
      async scene(S, r) {
        if (!r.repondu) { const R = famille(); S.dessine(`<g>${R.s}${ligneA(R)}</g>`); return; }
        const R = famille({ etat: i => P10[i] <= (r.anim ? 0.05 : 0.005) ? 'rejet' : 'neutre' });
        const gb = S.dessine(`<g>${R.s}${ligneA(R, { pale: true, dy: -6 })}</g>`);
        const gl = S.dessine(ligneP(R.A, F10.x - 4, F10.x + F10.w + 4, 0.005, 'α/m = 0,005', ORANGE, { plein: true }));
        if (r.anim) await glisse(S, gb, gl, R.A, P10, 0.05, 0.005);
      } },

    { titre: 'Aucune hypothèse d\'indépendance', source: 'S8 tests multiples · partie 3',
      texte: 'Un point important, qui distingue Bonferroni.',
      lecon: '<p>La garantie de Bonferroni ne demande <b>aucune hypothèse d\'indépendance</b> entre les tests : l\'inégalité est vraie pour des événements quelconques, même s\'ils se recouvrent beaucoup.</p>'
        + '<p>Par exemple, plusieurs capteurs peuvent subir la même perturbation : leurs tests sont alors <b>dépendants</b>, leurs erreurs arrivent ensemble (les disques se recouvrent).</p>',
      q: { p: 'Les 10 capteurs subissent la même perturbation. La règle p<sub>j</sub> ≤ α/m garantit-elle encore FWER ≤ α ?', colonne: true, o: [
        ['Oui : l\'inégalité de Bonferroni vaut pour des événements quelconques', true, 'Oui. La dépendance fait se recouvrir les disques : la somme majore encore, et plus largement. FWER ≤ α tient toujours.'],
        ['Non : il faut des tests indépendants', false, 'C\'est vrai pour la formule 1 − (1 − α)<sup>m</sup> du niveau 1, pas pour Bonferroni : l\'inégalité ne suppose rien sur la dépendance.'],
        ['Seulement si m est petit', false, 'm × α/m = α quel que soit m. La garantie ne dépend ni de m, ni de la dépendance.']] },
      scene(S) { venn(S, { fort: true }); } },

    { titre: 'Les seuils en R', source: 'S8 tests multiples · partie 3',
      texte: 'Le notebook calcule le seuil α/m pour plusieurs tailles de famille.',
      lecon: APD.r(['alpha <- 0.05', 'm <- c(2, 5, 10, 20, 50, 100)', 'data.frame(m = m, seuil_Bonferroni = alpha/m)'])
        + '<p><code>data.frame</code> range des colonnes côte à côte ; <code>alpha/m</code> divise 0,05 par chaque valeur de m. Plus m est grand, plus le seuil est <b>sévère</b>, et plus il devient difficile de détecter un vrai effet : le contrôle du FWER se paie en <b>puissance</b> (niveau 3).</p>',
      q: { p: 'Dans la sortie, où lit-on le seuil pour 50 tests ? (tu peux cliquer sur la valeur)', o: [
        ['0.0010', true, 'Ligne m = 50 : 0,05 / 50 = 0,001. Chacun des 50 tests devrait avoir p ≤ 0,001 pour être rejeté.', 'z-50'],
        ['0.0005', false, '0,0005, c\'est la ligne m = 100 (0,05 / 100). Pour m = 50, lis la ligne 5 : 0.0010.', 'z-100'],
        ['0.0250', false, '0,025, c\'est la ligne m = 2 (0,05 / 2). Pour m = 50 : 0.0010.', 'z-2']] },
      async scene(S, r) {
        await consoleR(S, { x: 24, y: 40, w: 440, titre: 'Console R', lignes: CONS_SB }, false,
          [Z(CONS_SB, 4, '0.0250', 'z-2'), Z(CONS_SB, 8, '0.0010', 'z-50'), Z(CONS_SB, 9, '0.0005', 'z-100')], r.repondu ? ['z-50'] : []);
        const A = axeP({ x: 620, y: 56, w: 140, h: 262, pmin: 3e-4, titre: false });
        let h = A.svg + t(560, 36, 'le seuil descend', `${att(13, GRIS, 800)} ${G}`) + ligneP(A, 616, 764, 0.05, 'α', ROUGE);
        [[2, 0.025], [5, 0.01], [10, 0.005], [20, 0.0025], [50, 0.001], [100, 0.0005]].forEach(([m, s]) => { h += ligneP(A, 616, 764, s, `m = ${m}`, m === 50 && r.repondu ? ORANGE : BLEU, { plein: true, ep: m === 50 && r.repondu ? 4 : 2.5 }); });
        S.dessine(`<g>${h}</g>`);
      } },

    { titre: 'La p-valeur ajustée', source: 'S8 tests multiples · parties 3 et 10',
      texte: 'Une autre façon d\'écrire la même règle.',
      lecon: '<p>Au lieu d\'abaisser le seuil, on peut <b>remonter les p-valeurs</b> et les comparer toujours à α. C\'est la <b>p-valeur ajustée</b> de Bonferroni :</p>'
        + APD.f('p<sub>j</sub><sup>Bonf</sup> = min(m p<sub>j</sub>, 1)')
        + '<p><code>min(…, 1)</code> plafonne à 1 (une probabilité ne dépasse pas 1). Les deux écritures donnent les <b>mêmes décisions</b> : p<sub>j</sub> ≤ α/m revient à m p<sub>j</sub> ≤ α.</p>',
      q: { p: 'Que vaut la p-valeur ajustée de Bonferroni du test 3 (p = 0,009, m = 10) ?', saisie: {
        verifier: APD.nombre(0.09, 0.0005, 'Multiplie la p-valeur par m = 10 (puis plafonne à 1 si besoin).'), aide: 'un nombre, par exemple 0,2', essai: '0,09',
        ex: '10 × 0,009 = 0,09 &gt; 0,05 : H₀ conservée, comme avec le seuil (0,009 &gt; 0,005). Sur la scène, chaque barre monte d\'une graduation (× 10) ; seules 0,008 et 0,04 restent sous α.' } },
      async scene(S, r) {
        if (!r.repondu) {
          const R = famille();
          S.dessine(`<g>${R.s}${ligneA(R)}${P10.map((_, i) => t(R.cx(i), R.A.LY(P10[i]) - 10, '× 10', att(12, BLEU, 800))).join('')}</g>`);
          return;
        }
        if (r.anim) {
          const R = famille({ etat: i => P10[i] <= 0.05 ? 'rejet' : 'neutre' });
          const g = S.dessine(`<g>${R.s}${ligneA(R)}</g>`);
          await animBarres(S, g, R.A, P10, BONF10, 0.05);
          g.remove();
        }
        const R = famille({ vals: BONF10, noms: BONF10T, etat: i => BONF10[i] <= 0.05 ? 'rejet' : 'neutre' });
        const fant = P10.map((p, i) => { const y = R.A.LY(p); return `<rect x="${(R.cx(i) - R.bw / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${R.bw.toFixed(1)}" height="${(R.A.bas - y).toFixed(1)}" fill="none" stroke="${BLEU}" stroke-width="1.5" stroke-dasharray="4 3"/>`; }).join('');
        S.dessine(`<g>${R.s}${fant}${ligneA(R)}${t(600, 28, 'p ajustée = min(10 p, 1) ; pointillés : p de départ', att(14, BLEU, 800))}</g>`);
      } },

    { titre: 'p.adjust en R', source: 'S8 tests multiples · partie 10',
      texte: 'R de base fait l\'ajustement en une ligne.',
      lecon: '<p>La fonction <code>p.adjust</code> prend le vecteur des p-valeurs, puis la méthode : <code>method = "bonferroni"</code>. Elle renvoie les p-valeurs ajustées, à comparer à α.</p>'
        + APD.r(['p <- c(0.0008, 0.004, 0.009, 0.013, 0.021, 0.031, 0.044, 0.071, 0.18, 0.62)']),
      q: { p: 'Tape l\'appel R qui donne les p-valeurs ajustées de Bonferroni du vecteur <code>p</code>.', saisie: {
        verifier: APD.codeR(['p.adjust(p, method = "bonferroni")', 'p.adjust(p, "bonferroni")'], 'p.adjust(vecteur, method = "nom de la méthode"), le nom entre guillemets.'),
        aide: 'un appel R', essai: 'p.adjust(p, method = "bonferroni")',
        ex: 'R répond <code>[1] 0.008 0.040 0.090 0.130 0.210 0.310 0.440 0.710 1.000 1.000</code>. Deux valeurs ≤ 0,05 : tests 1 et 2. Les deux dernières (10 × 0,18 et 10 × 0,62) sont plafonnées à 1.' } },
      async scene(S, r) {
        await APD.taper(S, { x: 24, y: 40, w: 600, titre: 'Console R', lignes: r.repondu ? CONS_PB : [...CONS_PB.slice(0, 2), '>'] }, r.anim);
        if (r.repondu) S.dessine(`<g>${bandeau(232, 'p ajustée de Bonferroni ≤ 0,05 ?', BONF10T, i => BONF10[i] <= 0.05)}</g>`);
      } },

    { titre: 'Dunn–Šidák : l\'idée', source: 'S8 tests multiples · partie 4',
      texte: 'Une deuxième correction, qui part de la formule du niveau 1.',
      lecon: '<p>Sous <b>indépendance</b>, si chaque test est fait au niveau α<sub>ind</sub> :</p>' + APD.f('P(aucun faux rejet) = (1 − α<sub>ind</sub>)<sup>m</sup>')
        + '<p>On lit la formule <b>à l\'envers</b> : on fixe le FWER à α (sous l\'hypothèse nulle globale) et on cherche α<sub>ind</sub>.</p>'
        + '<ol><li>On veut 1 − (1 − α<sub>ind</sub>)<sup>m</sup> = α.</li><li>On isole : (1 − α<sub>ind</sub>)<sup>m</sup> = 1 − α.</li><li>On prend la racine m-ième (puissance 1/m) : 1 − α<sub>ind</sub> = (1 − α)<sup>1/m</sup>.</li></ol>'
        + APD.f('α<sub>ind</sub> = 1 − (1 − α)<sup>1/m</sup>') + '<p>En R, la puissance 1/m s\'écrit <code>^(1/m)</code>, avec les parenthèses.</p>',
      q: { p: 'Avec <code>alpha &lt;- 0.05</code> et <code>m &lt;- 10</code>, tape l\'expression R du seuil de Dunn–Šidák.', saisie: {
        verifier: APD.codeR(['1 - (1 - alpha)^(1/m)', '1 - (1 - 0.05)^(1/10)', '1 - 0.95^(1/10)', '1 - (1 - alpha)^(1/10)', '1 - 0.95^0.1', '1 - (1 - 0.05)^0.1'], 'La formule 1 − (1 − α)^(1/m) : attention aux parenthèses autour de 1/m.'),
        aide: 'une expression R', essai: '1 - (1 - alpha)^(1/m)',
        ex: 'R répond <code>[1] 0.005116197</code> : le seuil de Šidák vaut 0,00512, à peine plus que celui de Bonferroni (0,005). Les mêmes tests passent : 1 et 2.' } },
      async scene(S, r) {
        let h = t(40, 50, 'Niveau 1 : du niveau de chaque test au risque global', `${att(14, GRIS, 800)} ${G}`)
          + boite(40, 64, 170, 'α<tspan baseline-shift="sub" font-size="70%">ind</tspan>', 'chaque test', BLEU) + D.fleche(218, 97, 282, 97, { couleur: BLEU })
          + boite(290, 64, 230, 'risque global', `1 − (1 − α${'<tspan baseline-shift="sub" font-size="70%">ind</tspan>'})${sup('m')}`, BLEU)
          + t(40, 200, 'Dunn–Šidák : on part du risque global visé', `${att(14, GRIS, 800)} ${G}`)
          + boite(290, 214, 230, 'risque global', 'fixé à α', ORANGE) + D.fleche(282, 247, 218, 247, { couleur: ORANGE })
          + boite(40, 214, 170, 'α<tspan baseline-shift="sub" font-size="70%">ind</tspan>', r.repondu ? `1 − (1 − α)${sup('1/m')}` : '?', ORANGE);
        S.dessine(`<g>${h}</g>`);
        if (r.repondu) await APD.taper(S, { x: 560, y: 150, w: 300, titre: 'Console R', lignes: ['> alpha <- 0.05', '> m <- 10', '> 1 - (1 - alpha)^(1/m)', '[1] 0.005116197'] }, r.anim);
      } },

    { titre: 'Šidák contre Bonferroni', source: 'S8 tests multiples · partie 4',
      texte: 'Les deux seuils, côte à côte (avec <code>m &lt;- c(2, 5, 10, 20, 50, 100)</code>).',
      lecon: APD.r(['data.frame(m = m, Bonferroni = alpha/m,', '           Dunn_Sidak = 1 - (1 - alpha)^(1/m))'])
        + '<p>Le seuil de Dunn–Šidák est toujours <b>un peu plus grand</b> que α/m (les deux courbes du notebook, presque confondues, à gauche). '
        + 'Une procédure <b>conservatrice</b> est prudente : elle rejette difficilement H₀. Dunn–Šidák est donc légèrement <b>moins conservatrice</b> que Bonferroni, dans le cadre d\'indépendance.</p>',
      q: { p: 'Dans la sortie, pour m = 20, quel seuil est le plus grand ? (tu peux cliquer sur la valeur)', o: [
        ['Dunn–Šidák : 0.0025613788', true, 'Oui : 0,00256 &gt; 0,0025. Šidák laisse passer un tout petit peu plus de tests : il rejette (un peu) plus facilement.', 'z-s20'],
        ['Bonferroni : 0.0025', false, '0,0025 &lt; 0,00256 : le seuil de Bonferroni est le plus petit, donc le plus sévère. Šidák est très légèrement au-dessus, pour tout m.', 'z-b20'],
        ['Ils sont égaux', false, 'Ils sont très proches, mais pas égaux : 0,0025 contre 0,0025613788. Šidák est toujours un peu au-dessus.']] },
      async scene(S, r) {
        S.dessine(`<g>${courbesSeuils()}</g>`);
        await consoleR(S, { x: 436, y: 56, w: 444, titre: 'Console R', lignes: CONS_DS }, false,
          [Z(CONS_DS, 6, '0.0025', 'z-b20'), Z(CONS_DS, 6, '0.0025613788', 'z-s20')], r.repondu ? ['z-s20'] : []);
      } },

    { titre: 'Le prix de Šidák', source: 'S8 tests multiples · parties 4 et 12',
      texte: 'Ce petit gain n\'est pas gratuit.',
      lecon: '<p>La formule de Dunn–Šidák vient du produit (1 − α<sub>ind</sub>)<sup>m</sup> : elle repose sur l\'<b>indépendance</b> des tests. On ne doit pas invoquer sa garantie sous une dépendance arbitraire entre tests, contrairement à Bonferroni.</p>'
        + H.table(['Correction', 'Règle', 'Garantie'], [['Bonferroni', 'p<sub>j</sub> ≤ α/m', 'dépendance arbitraire'], ['Dunn–Šidák', 'p<sub>j</sub> ≤ 1 − (1 − α)<sup>1/m</sup>', 'indépendance']]),
      q: { p: 'Des capteurs subissent la même perturbation : leurs tests sont dépendants. Quelle correction garde sa garantie ? (tu peux cliquer sur une carte)', o: [
        ['Bonferroni', true, 'Bonferroni ne suppose rien sur la dépendance : FWER ≤ α reste garanti. Šidák, lui, est justifié sous indépendance.', 'c-bonf'],
        ['Dunn–Šidák', false, 'Sa formule vient du produit (1 − α<sub>ind</sub>)<sup>m</sup>, valable sous indépendance. Sous dépendance arbitraire, on ne peut pas invoquer sa garantie. Bonferroni, oui.', 'c-sidak'],
        ['Les deux', false, 'Seul Bonferroni est garanti sous dépendance arbitraire. Šidák repose sur l\'indépendance.']] },
      scene(S, r) { cartesCorr(S, r.repondu ? 'c-bonf' : null); } },

    { titre: 'La simulation du notebook', source: 'S8 tests multiples · partie 5 et exercice 3',
      texte: 'Les deux corrections tiennent-elles leur promesse ? La fonction complète du notebook ajoute à la simulation du niveau 1 les deux corrections.',
      lecon: APD.r(['simulate_global_null <- function(B = 20000, m = 20, alpha = 0.05) {', '  any_naive <- any_bonf <- any_sidak <- logical(B)', '  bonf <- alpha/m', '  sidak <- 1 - (1 - alpha)^(1/m)',
        '  for (b in seq_len(B)) {', '    z <- rnorm(m)', '    p <- 2 * (1 - pnorm(abs(z)))', '    any_naive[b] <- any(p <= alpha)', '    any_bonf[b] <- any(p <= bonf)', '    any_sidak[b] <- any(p <= sidak)', '  }',
        '  c(Sans_correction = mean(any_naive), Bonferroni = mean(any_bonf),', '    Dunn_Sidak = mean(any_sidak))', '}', 'set.seed(123)', 'simulate_global_null()'])
        + '<p>L\'exercice 3 la refait pour m = 5, 10, 20, 50 et 100 (scène) : sans correction le FWER grimpe vers 1 ; avec Bonferroni il reste entre 0,047 et 0,052, avec Šidák entre 0,049 et 0,053.</p>',
      q: { p: 'Dans la sortie (console), quelle valeur estime le FWER de Bonferroni ? (tu peux cliquer dessus)', o: [
        ['0.05205', true, 'Environ 5 % : Bonferroni ramène le FWER de 64 % à 5 %. Une simulation donne une estimation qui fluctue un peu autour de la vraie valeur : d\'où 0,052 et non exactement 0,05 ou moins.', 'z-b'],
        ['0.64440', false, '0,6444, c\'est la colonne Sans_correction : le FWER sans correction (niveau 1). Bonferroni : 0.05205.', 'z-n'],
        ['0.05320', false, '0,0532, c\'est Dunn–Šidák, un peu au-dessus car son seuil est un peu plus grand. Bonferroni : 0.05205.', 'z-s']] },
      async scene(S, r) {
        await fwer(S, { bonf: true });
        await consoleR(S, { x: 446, y: 132, w: 432, titre: 'Console R', lignes: CONS_SIM }, false,
          [Z(CONS_SIM, 3, '0.64440', 'z-n'), Z(CONS_SIM, 3, '0.05205', 'z-b'), Z(CONS_SIM, 3, '0.05320', 'z-s')], r.repondu ? ['z-b'] : []);
      } },

    { titre: 'Exercice : m = 30', source: 'S8 tests multiples · exercice 1',
      texte: 'Un calcul d\'examen.',
      lecon: '<p>Exercice 1 du notebook : pour m = 30 tests et α = 0,05, calculer les seuils de Bonferroni et de Dunn–Šidák.</p>'
        + APD.f('α<sub>Bonf</sub> = α / m &nbsp;&nbsp;&nbsp;&nbsp; α<sub>DS</sub> = 1 − (1 − α)<sup>1/m</sup>'),
      q: { p: 'Que vaut le seuil de Bonferroni pour m = 30 ?', saisie: {
        verifier: APD.nombre(0.05 / 30, 0.000005, 'Divise α = 0,05 par 30 (garde au moins 3 chiffres significatifs, par exemple 0,00123).'), aide: 'un nombre, par exemple 0,00125', essai: '0,001667',
        ex: '0,05 / 30 ≈ 0,001667. En R, avec Šidák (console) : 0,001708, légèrement plus grand. Sous indépendance, Šidák est un peu moins conservatrice.' } },
      async scene(S, r) {
        S.dessine(`<g><rect x="190" y="40" width="520" height="160" rx="18" fill="#fff" stroke="${ORANGE}" stroke-width="2.5"/>`
          + t(450, 80, 'm = 30 tests, α = 0,05', att(19, ORANGE, 800))
          + t(450, 124, `Bonferroni : α/m = ${r.repondu ? '0,001667' : '?'}`, att(17))
          + t(450, 162, `Dunn–Šidák : 1 − (1 − α)${sup('1/m')} = ${r.repondu ? '0,001708' : '?'}`, att(17)) + '</g>');
        if (r.repondu) await APD.taper(S, { x: 40, y: 236, w: 600, titre: 'Console R', lignes: CONS_EX1 }, r.anim);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: '<p>Avec Bonferroni comme avec Dunn–Šidák, on signale les <b>capteurs 1 et 2</b>, avec un risque global d\'au plus 5 %, au lieu de 7 capteurs sans contrôle.</p>'
        + H.cle('pour contrôler le FWER, <b>Bonferroni</b> teste chaque hypothèse au seuil <b>α/m</b> (ou compare la p-valeur ajustée min(m p<sub>j</sub>, 1) à α : <code>p.adjust(p, method = "bonferroni")</code>) ; '
        + 'sa garantie vient de l\'inégalité de Bonferroni et vaut <b>sans hypothèse d\'indépendance</b>. <b>Dunn–Šidák</b> prend <b>1 − (1 − α)<sup>1/m</sup></b>, à peine plus grand, donc un peu moins conservatrice, '
        + 'mais garantie seulement <b>sous indépendance</b>. Plus m est grand, plus le seuil est sévère : on y perd en puissance.'),
      scene(S) {
        const R = famille({ etat: i => P10[i] <= 0.005 ? 'rejet' : 'neutre' });
        S.dessine(`<g>${R.s}${ligneA(R, { pale: true, dy: -6 })}${ligneP(R.A, F10.x - 4, F10.x + F10.w + 4, 0.005, 'α/m = 0,005', ORANGE, { plein: true, dy: 18 })}`
          + `${ligneP(R.A, F10.x - 4, F10.x + F10.w + 4, 0.005116197, 'Šidák 0,00512', ENCRE, { dy: -6 })}${APD.tampon(330, 112, 'CAPTEURS 1 ET 2')}</g>`);
      } }
  ]
});

/* =====================================================================
   Niveau 3 · Holm et p-valeurs ajustées — p-valeurs ordonnées, seuils α/(m − i + 1), règle d'arrêt, Holm ≥ Bonferroni
   (contrôle fort, sans indépendance), holm_decision (order, break), Holm–Šidák, comparaison des 5 méthodes,
   p-valeurs ajustées (Holm : max des (m − j + 1) p(j) ; Šidák, Holm–Šidák : cummax, pmin), p.adjust(p, method = "holm"),
   puissance (m = 20, 3 anomalies δ = 2,8 ; exercice 4), dépendance (Σ équicorrélée ; exercice 5), 12 lignes de production
   (binom.test, sapply), exercice 2, résumé. S8 tests multiples, parties 6 à 14 et exercices 2, 4, 5.
   ===================================================================== */
const P8 = [0.001, 0.004, 0.006, 0.011, 0.018, 0.041, 0.12, 0.48], P8T = ['0,001', '0,004', '0,006', '0,011', '0,018', '0,041', '0,12', '0,48'];
const HOLM8 = [0.00625, 0.007142857, 0.008333333, 0.01, 0.0125, 0.016666667, 0.025, 0.05];   // R : seuil_Holm de l'exercice 2
const HOLM8T = ['0,00625', '0,00714', '0,00833', '0,01', '0,0125', '0,0167', '0,025', '0,05'];
const HOLMADJ = [0.008, 0.036, 0.072, 0.091, 0.126, 0.155, 0.176, 0.213, 0.360, 0.620];   // R : p.adjust(p, method = "holm")
const HOLMADJT = ['0,008', '0,036', '0,072', '0,091', '0,126', '0,155', '0,176', '0,213', '0,36', '0,62'];
const MULT = ['× 10', '× 9', '× 8', '× 7', '× 6', '× 5', '× 4', '× 3', '× 2', '× 1'];
const CFG10 = { cadre: F10, vals: P10, noms: P10T, sous: HOLM10T, seuils: HOLM10, k: true };
const CFG8 = { cadre: { x: 150, y: 56, w: 600, h: 262, pmin: 3e-4 }, vals: P8, noms: P8T, sous: HOLM8T, seuils: HOLM8 };
const CONS_HD = ['> holm_decision(p)', '   test p_value reject', '1     1  0.0008   TRUE', '2     2  0.0040   TRUE', '3     3  0.0090  FALSE', '4     4  0.0130  FALSE', '5     5  0.0210  FALSE',
  '6     6  0.0310  FALSE', '7     7  0.0440  FALSE', '8     8  0.0710  FALSE', '9     9  0.1800  FALSE', '10   10  0.6200  FALSE'];
const CONS_HS = ['> data.frame(rang = i, test = ord, p_ordonne = ps,', '+   seuil_Holm = alpha/remaining,', '+   seuil_Holm_Sidak = 1 - (1 - alpha)^(1/remaining))',
  '   rang test p_ordonne  seuil_Holm seuil_Holm_Sidak', '1     1    1    0.0008 0.005000000      0.005116197', '2     2    2    0.0040 0.005555556      0.005683045',
  '3     3    3    0.0090 0.006250000      0.006391151', '4     4    4    0.0130 0.007142857      0.007300832', '5     5    5    0.0210 0.008333333      0.008512445',
  '6     6    6    0.0310 0.010000000      0.010206218', '7     7    7    0.0440 0.012500000      0.012741455', '8     8    8    0.0710 0.016666667      0.016952428',
  '9     9    9    0.1800 0.025000000      0.025320566', '10   10   10    0.6200 0.050000000      0.050000000'];
const CONS_PH = ['> p <- c(0.0008, 0.004, 0.009, 0.013, 0.021,', '+        0.031, 0.044, 0.071, 0.18, 0.62)', '> p.adjust(p, method = "holm")',
  ' [1] 0.008 0.036 0.072 0.091 0.126 0.155 0.176 0.213 0.360 0.620'];
const CONS_ADJ = ['> data.frame(p = p, Bonferroni = p.adjust(p, "bonferroni"), Holm = p.adjust(p, "holm"),', '+   Dunn_Sidak = 1 - (1 - p)^length(p), Holm_Sidak = holm_sidak_adjust(p))',
  '        p Bonferroni  Holm  Dunn_Sidak  Holm_Sidak', '1  0.0008      0.008 0.008 0.007971261 0.007971261', '2  0.0040      0.040 0.036 0.039287626 0.035429344',
  '3  0.0090      0.090 0.072 0.086441117 0.069772368', '4  0.0130      0.130 0.091 0.122652735 0.087526903', '5  0.0210      0.210 0.126 0.191226490 0.119567327',
  '6  0.0310      0.310 0.155 0.270143012 0.145683321', '7  0.0440      0.440 0.176 0.362355053 0.164720988', '8  0.0710      0.710 0.213 0.521196695 0.198234911',
  '9  0.1800      1.000 0.360 0.862551969 0.327600000', '10 0.6200      1.000 0.620 0.999937218 0.620000000'];
const DEF = [9, 9, 3, 3, 4, 4, 5, 4, 5, 15, 16, 19];   // R : rbinom(12, 100, p_true), set.seed(321)
const CONS_LP = ['> holm <- p.adjust(p_binom, method = "holm")', '> data.frame(Defauts = x, p_value = p_binom, Holm = holm)', '   Defauts      p_value         Holm',
  '1        9 1.001708e-01 9.015372e-01', '2        9 1.001708e-01 9.015372e-01', '3        3 4.918247e-01 1.000000e+00', '4        3 4.918247e-01 1.000000e+00',
  '5        4 8.199822e-01 1.000000e+00', '6        4 8.199822e-01 1.000000e+00', '7        5 1.000000e+00 1.000000e+00', '8        4 8.199822e-01 1.000000e+00',
  '9        5 1.000000e+00 1.000000e+00', '10      15 1.358542e-04 1.358542e-03', '11      16 3.705408e-05 4.075948e-04', '12      19 5.012689e-07 6.015227e-06'];

/* Holm pas à pas : etape = nombre de comparaisons faites (0 : aucune) */
function holmDessin(cfg, etape, o = {}) {
  const n = cfg.vals.length, a = cfg.vals.findIndex((p, i) => p > cfg.seuils[i]), fin = a < 0 ? n : a, fait = Math.min(etape, fin + 1);
  const etat = i => i < Math.min(fait, fin) ? 'rejet' : (i === fin && fait > fin) ? 'stop' : fait > fin ? 'garde' : 'neutre';
  const R = barresP({ ...cfg.cadre, vals: cfg.vals, noms: cfg.noms, sous: o.cache != null ? cfg.sous.map((s, i) => i === o.cache ? '?' : s) : cfg.sous, etat,
    k: cfg.k ? (i => `b${i + 1}`) : null, hl: i => etape > 0 && etape <= fin + 1 && i === fait - 1 });
  let s = R.s + escalier(R, cfg.seuils, { pale: true }) + escalier(R, cfg.seuils.slice(0, fait));
  for (let i = 0; i < fait; i++) s += t(R.cx(i), R.A.LY(cfg.seuils[i]) - 9, i < fin ? 'rejet' : 'arrêt', `${att(13, i < fin ? ORANGE : ROUGE, 800)} ${HALO}`);
  if (fait > fin && fin < n - 1) { const x1 = R.cx(fin + 1) - R.pas / 2 + 4, x2 = R.cx(n - 1) + R.pas / 2 - 4, yb = cfg.cadre.y - 4;
    s += `<path d="M${x1} ${yb + 8}V${yb}H${x2}V${yb + 8}" fill="none" stroke="${GRIS}" stroke-width="2"/>` + t((x1 + x2) / 2, yb - 7, 'conservées, sans être comparées', att(13, GRIS, 700)); }
  s += t(cfg.cadre.x - 14, R.A.bas + 38, 'seuil', `font-size="12" font-weight="800" fill="${BLEU}" ${DR}`);
  return s;
}
async function holmPas(S, cfg, r) {
  const a = cfg.vals.findIndex((p, i) => p > cfg.seuils[i]), fin = a < 0 ? cfg.vals.length : a;
  if (!r.repondu) { S.dessine(`<g>${holmDessin(cfg, 0)}</g>`); return; }
  if (r.anim) for (let e = 0; e <= fin; e++) { const g = S.dessine(`<g>${holmDessin(cfg, e)}</g>`); await S.pause(e ? 950 : 450); g.remove(); }
  S.dessine(`<g>${holmDessin(cfg, fin + 1)}</g>`);
}
/* tableau SVG : colonnes [[titre, largeur], …], lignes de cellules (texte ou [texte, fond, couleur]) */
function tableau(x, y, cols, lignes, o = {}) {
  const hh = o.hh || 26;
  let h = '', cx = x;
  cols.forEach(([titre, w]) => { h += `<rect x="${cx}" y="${y}" width="${w}" height="${o.he || 30}" fill="${CREME}" stroke="${ABRICOT}" stroke-width="1.5"/>` + t(cx + w / 2, y + 20, titre, att(o.te || 13, ORANGE, 800)); cx += w; });
  lignes.forEach((l, j) => { let xx = x; const yy = y + (o.he || 30) + j * hh;
    l.forEach((c, k) => { const [txt, fond, coul] = Array.isArray(c) ? c : [c, '#fff', ENCRE], w = cols[k][1];
      h += `<rect x="${xx}" y="${yy}" width="${w}" height="${hh}" fill="${fond}" stroke="#e2e8f0" stroke-width="1.5"/>` + t(xx + w / 2, yy + hh / 2 + 5, txt, att(o.tc || 13, coul, 700)); xx += w; }); });
  return h;
}

function dossier3(r) {
  let d = H.champ('Famille', '10 p-valeurs, déjà rangées') + H.champ('Risque global visé', 'α = 5 %');
  let h = '';
  if (vu(r, 2)) h += H.champ('Seuil à l\'étape i', 'α / (m − i + 1)', neuf(r, 2));
  if (vu(r, 3)) h += H.champ('Étapes 1 et 2', '0,0008 ≤ 0,005 ; 0,004 ≤ 0,00556', neuf(r, 3)) + H.champ('Étape 3', '0,009 &gt; 0,00625 : arrêt', neuf(r, 3)) + H.champ('Rejets', 'tests 1 et 2', neuf(r, 3));
  if (vu(r, 6)) h += H.champ('Holm–Šidák, étape 3', '0,009 &gt; 0,00639 : arrêt', neuf(r, 6));
  if (vu(r, 8)) h += H.champ('p ajustée 4ᵉ', 'max(0,072 ; 7 × 0,013) = 0,091', neuf(r, 8));
  if (vu(r, 9)) h += H.champ('En R', 'p.adjust(p, method = "holm")', neuf(r, 9));
  let b = '';
  if (vu(r, 11)) b += H.champ('Puissance moyenne', '0,795 sans correction ; ≈ 0,42 avec', neuf(r, 11));
  if (vu(r, 12)) b += H.champ('Dépendance', 'Bonferroni et Holm restent valides', neuf(r, 12));
  if (vu(r, 13)) b += H.champ('Lignes de production', 'signaler 10, 11 et 12', neuf(r, 13));
  if (vu(r, 14)) b += H.champ('Exercice 2', '3 rejets, arrêt à l\'étape 4', neuf(r, 14));
  return H.env('data', 'Les données', 'la famille de 10 tests', d) + (h ? H.env('paquet', 'Holm', 'pas à pas', h) : '')
    + (b ? H.env('trame', 'Le bilan', 'puissance, dépendance, usine', b) : '')
    + (r.i < 2 ? H.vide('Les étapes de Holm et leurs décisions s\'ajouteront ici.') : '');
}

JEU.niveau('m7-n3', {
  panneauTitre: 'Le dossier',
  large: true,
  description: 'La procédure séquentielle de Holm sur la famille de 10 tests, les p-valeurs ajustées, puis le prix en puissance et la dépendance',
  astuce: 'Barres : les p-valeurs rangées (une graduation = ÷ 10) ; escalier bleu : les seuils de Holm. Flèches ← → pour avancer ou reculer.',
  panneau: dossier3,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: 'Bonferroni applique le même seuil sévère, α/m, à tous les tests. Il existe mieux, et tout aussi sûr : la procédure de <b>Holm</b> (Holm–Bonferroni), une procédure <b>séquentielle</b>.'
        + '<p>Ta mission : appliquer Holm pas à pas à la famille des 10 tests, puis avec <code>p.adjust</code> ; mesurer ce que coûtent les corrections en <b>puissance</b> et ce que change la <b>dépendance</b> entre tests ; enfin, contrôler 12 lignes de production.</p>',
      async scene(S, r) {
        const R = famille();
        const g = S.dessine(`<g>${R.s}${ligneP(R.A, F10.x - 4, F10.x + F10.w + 4, 0.005, 'Bonferroni', ORANGE, { dy: 18 })}${escalier(R, HOLM10)}`
          + t(F10.x + F10.w + 10, R.A.LY(0.05) - 4, 'Holm ?', `${att(14, BLEU, 800)} ${G}`) + '</g>');
        if (r.anim) await S.apparait(g, 700);
      } },

    { titre: 'Ranger les p-valeurs', source: 'S8 tests multiples · partie 6',
      texte: 'Les procédures séquentielles commencent par un classement.',
      lecon: '<p>On range les p-valeurs par ordre croissant :</p>' + APD.f('p<sub>(1)</sub> ≤ p<sub>(2)</sub> ≤ … ≤ p<sub>(m)</sub>')
        + '<p>p<sub>(i)</sub> est la i-ème plus petite. <b>L\'idée</b> : une fois les plus petites p-valeurs rejetées, il reste moins d\'hypothèses en jeu ; les suivantes peuvent être comparées à des seuils <b>moins sévères</b>.</p>'
        + '<p>En R, <code>order(p)</code> donne les indices qui trient <code>p</code>, et <code>p[order(p)]</code> le vecteur trié. Ici, les dix p-valeurs du notebook sont déjà rangées.</p>',
      q: { p: 'Dans p<sub>(i)</sub>, que désigne i ?', o: [
        ['Le rang de la p-valeur dans le classement croissant', true, 'p<sub>(1)</sub> est la plus petite, p<sub>(2)</sub> la deuxième… Ici le rang et le numéro du test coïncident, parce que le notebook donne les p-valeurs déjà rangées ; en général, ce n\'est pas le cas.'],
        ['Le numéro du capteur', false, 'Le numéro du capteur, c\'est j dans p<sub>j</sub>. Les parenthèses de p<sub>(i)</sub> signalent un rang : la i-ème plus petite.'],
        ['Le nombre de tests', false, 'Le nombre de tests, c\'est m. i est un rang, de 1 (la plus petite) à m (la plus grande).']] },
      scene(S) {
        const R = famille({ sous: P10.map((_, i) => RANG(i + 1)) });
        S.dessine(`<g>${R.s}${D.fleche(330, 34, F10.x + F10.w - 10, 34, { couleur: GRIS, ep: 2.5 })}${t(545, 24, 'de la plus petite à la plus grande', att(13, GRIS, 700))}</g>`);
      } },

    { titre: 'Des seuils qui montent', source: 'S8 tests multiples · partie 7',
      texte: 'Le seuil change à chaque étape.',
      lecon: H.def('Procédure de Holm–Bonferroni :', 'à l\'étape i, on compare p<sub>(i)</sub> au seuil')
        + APD.f(`p<sub>(i)</sub> &nbsp; à &nbsp; ${APD.frac('α', 'm − i + 1')}`)
        + '<p>On commence par α/m (le seuil de Bonferroni), puis α/(m − 1), α/(m − 2)… jusqu\'à α/1 = α. Le dénominateur m − i + 1 est le nombre d\'hypothèses <b>encore en jeu</b> à l\'étape i. Sur la scène : l\'escalier bleu des seuils.</p>',
      q: { p: 'Pour m = 10, que vaut le seuil de Holm à l\'étape 3 ?', saisie: {
        verifier: APD.nombre(0.00625, 0.000002, 'Calcule m − i + 1 avec m = 10 et i = 3, puis divise 0,05 par ce nombre.'), aide: 'un nombre, par exemple 0,004', essai: '0,00625',
        ex: 'm − i + 1 = 10 − 3 + 1 = 8, donc 0,05 / 8 = 0,00625. Les seuils montent : 0,005 ; 0,00556 ; 0,00625 ; … ; 0,05.' } },
      scene(S, r) {
        const R = famille({ sous: r.repondu ? HOLM10T : HOLM10T.map((s, i) => i === 2 ? '?' : s), hl: i => r.repondu && i === 2 });
        S.dessine(`<g>${R.s}${escalier(R, HOLM10)}${HOLM10.map((s, i) => t(R.cx(i), R.A.LY(s) - 9, `α/${10 - i}`, `${att(12.5, BLEU, 800)} ${HALO}`)).join('')}`
          + t(F10.x - 14, R.A.bas + 38, 'seuil', `font-size="12" font-weight="800" fill="${BLEU}" ${DR}`) + '</g>');
      } },

    { titre: 'Pas à pas, jusqu\'au premier échec', source: 'S8 tests multiples · parties 7 et 9',
      texte: 'La règle qui fait de Holm une procédure séquentielle.',
      lecon: '<p>La procédure de Holm est <b>descendante</b> (step-down) : on part de la plus petite p-valeur et on descend dans le classement.</p>'
        + '<ol><li>Si p<sub>(i)</sub> ≤ α/(m − i + 1) : on rejette H<sub>0</sub> et on passe à l\'étape suivante.</li><li><b>Dès qu\'une comparaison échoue, on s\'arrête</b> : cette hypothèse et toutes les suivantes sont conservées.</li></ol>'
        + '<p><b>Le piège</b> : l\'arrêt est définitif. Une p-valeur plus loin dans le classement pourrait être sous <b>son</b> seuil : elle reste conservée, car une p-valeur avant elle a échoué.</p>',
      q: { p: 'À quelle étape Holm s\'arrête-t-il sur la famille des 10 tests ? (tu peux cliquer sur la barre)', colonne: true, o: [
        ['Étape 3 : 0,009 &gt; 0,00625', true, 'Étapes 1 et 2 : 0,0008 ≤ 0,005 et 0,004 ≤ 0,00556, rejets. Étape 3 : 0,009 &gt; 0,05/8 = 0,00625, échec : arrêt. Holm rejette les tests 1 et 2 et conserve les 8 autres.', 'b3'],
        ['Étape 2 : 0,004', false, '0,004 ≤ 0,05/9 = 0,00556 : la comparaison réussit, on rejette et on continue. L\'échec arrive à l\'étape 3 (0,009 &gt; 0,00625).', 'b2'],
        ['Étape 8 : 0,071, la première au-dessus de 0,05', false, 'Holm compare à α/(m − i + 1), pas à α. Dès l\'étape 3, 0,009 &gt; 0,05/8 = 0,00625 : la procédure s\'arrête bien avant.', 'b8']] },
      async scene(S, r) { await holmPas(S, CFG10, r); } },

    { titre: 'Au moins aussi bien que Bonferroni', source: 'S8 tests multiples · partie 7',
      texte: 'Pourquoi préférer Holm.',
      lecon: '<p>Le premier seuil de Holm est α/m, celui de Bonferroni ; tous les suivants sont <b>plus grands</b>. Donc tout ce que Bonferroni rejette, Holm le rejette aussi : Holm est <b>au moins aussi puissante</b> que Bonferroni simple.</p>'
        + '<p>Et elle est aussi sûre : Holm <b>contrôle fortement</b> le FWER au niveau α, <b>sans hypothèse d\'indépendance</b>.</p>',
      q: { p: 'Holm peut-elle rejeter moins d\'hypothèses que Bonferroni sur la même famille ?', colonne: true, o: [
        ['Non : ses seuils sont tous au moins égaux à α/m', true, 'Exactement : au pire elle fait comme Bonferroni (ici, les mêmes 2 rejets) ; si plusieurs p-valeurs sont petites, ses seuils plus grands lui permettent d\'aller plus loin.'],
        ['Oui, à cause de la règle d\'arrêt', false, 'Les p-valeurs que Bonferroni rejette (≤ α/m) sont les plus petites, donc en tête du classement : elles passent toutes les premières étapes de Holm, dont les seuils sont ≥ α/m. Holm les rejette aussi.'],
        ['Oui, car Holm suppose l\'indépendance', false, 'Holm ne suppose pas l\'indépendance : comme Bonferroni, elle contrôle le FWER sous dépendance arbitraire. Et ses seuils sont tous ≥ α/m : elle rejette au moins autant.']] },
      scene(S, r) {
        const R = famille({ etat: i => r.repondu && i < 2 ? 'rejet' : 'neutre' }), yb = R.A.LY(0.005);
        const gain = HOLM10.map((s, i) => { const yy = R.A.LY(s); return `<rect x="${(R.cx(i) - R.pas / 2).toFixed(1)}" y="${yy.toFixed(1)}" width="${R.pas.toFixed(1)}" height="${(yb - yy).toFixed(1)}" fill="${BLEU}" fill-opacity=".2"/>`; }).join('');
        S.dessine(`<g>${gain}${R.s}${ligneP(R.A, F10.x - 4, F10.x + F10.w + 4, 0.005, 'Bonferroni', ORANGE, { plein: true, dy: 18 })}${escalier(R, HOLM10)}`
          + t(F10.x + F10.w + 10, R.A.LY(0.05) + 5, 'Holm', `${att(14, BLEU, 800)} ${G}`) + t(300, 112, 'zone bleue : ce que Holm peut rejeter en plus', att(14, BLEU, 800)) + '</g>');
      } },

    { titre: 'Holm en R', source: 'S8 tests multiples · partie 7',
      texte: 'La fonction du notebook, ligne par ligne.',
      lecon: APD.r(['holm_decision <- function(p, alpha = 0.05) {', '  m <- length(p)', '  ord <- order(p)', '  ps <- p[ord]', '  threshold <- alpha/(m - seq_len(m) + 1)', '  reject_sorted <- logical(m)',
        '  for (i in seq_len(m)) {', '    if (ps[i] <= threshold[i]) reject_sorted[i] <- TRUE else break', '  }', '  reject <- logical(m); reject[ord] <- reject_sorted',
        '  data.frame(test = seq_len(m), p_value = p, reject = reject)', '}'])
        + '<p><code>ps</code> est le vecteur trié, <code>threshold</code> l\'escalier des seuils α/(m − i + 1), <code>logical(m)</code> part de m valeurs <code>FALSE</code>. La dernière ligne remet les décisions dans l\'ordre d\'origine des tests. La scène montre la boucle sur notre famille et la sortie de <code>holm_decision(p)</code>.</p>',
      q: { p: 'Quelle instruction arrête la boucle au premier échec ?', o: [
        ['<code>break</code>', true, '<code>if (…) … else break</code> : dès que ps[i] dépasse threshold[i], break sort de la boucle for ; les reject_sorted suivants restent FALSE (conservées). C\'est la règle d\'arrêt.'],
        ['<code>order(p)</code>', false, 'order(p) donne l\'ordre de tri des p-valeurs, avant la boucle. C\'est <code>break</code> qui arrête la boucle au premier échec.'],
        ['<code>logical(m)</code>', false, 'logical(m) crée m valeurs FALSE : toutes les hypothèses partent « conservées ». C\'est <code>break</code> qui arrête la boucle.']] },
      async scene(S, r) {
        await APD.taper(S, { x: 24, y: 60, w: 470, titre: 'la boucle, tour par tour', lignes: ['i = 1 : 0.0008 <= 0.005000  ->  TRUE', 'i = 2 : 0.0040 <= 0.005556  ->  TRUE',
          `i = 3 : 0.0090 >  0.006250  ->  ${r.repondu ? 'break' : '???'}`, 'i = 4 à 10 : jamais atteints  ->  FALSE'] }, false);
        await APD.taper(S, { x: 580, y: 40, w: 290, titre: 'Console R', lignes: CONS_HD }, false);
        if (r.repondu) S.dessine(`<g>${t(260, 250, 'break : sortie de la boucle for', att(16, ROUGE, 800))}</g>`);
      } },

    { titre: 'Holm–Šidák', source: 'S8 tests multiples · parties 8 et 9',
      texte: 'Le même principe, avec le seuil de Šidák.',
      lecon: '<p>La version séquentielle de Dunn–Šidák utilise à l\'étape i le seuil</p>' + APD.f('α<sub>i</sub> = 1 − (1 − α)<sup>1/(m − i + 1)</sup>')
        + '<p>Même principe descendant : dès le premier non-rejet, on s\'arrête. Sous indépendance, elle est légèrement moins conservatrice que Holm–Bonferroni. Le notebook calcule les deux escaliers :</p>'
        + APD.r(['ord <- order(p); ps <- p[ord]; i <- seq_along(ps); remaining <- m - i + 1', 'data.frame(rang = i, test = ord, p_ordonne = ps,', '  seuil_Holm = alpha/remaining,', '  seuil_Holm_Sidak = 1 - (1 - alpha)^(1/remaining))'])
        + '<p><code>seq_along(ps)</code> est la suite 1, 2, …, longueur de <code>ps</code>.</p>',
      q: { p: 'Dans la sortie, quel seuil Holm–Šidák applique-t-il à l\'étape 3 ? (tu peux cliquer sur la valeur)', o: [
        ['0.006391151', true, 'Ligne 3, colonne seuil_Holm_Sidak : 0,00639. Or 0,009 &gt; 0,00639 : Holm–Šidák s\'arrête aussi à l\'étape 3, avec les mêmes 2 rejets.', 'z-hs3'],
        ['0.006250000', false, 'C\'est la colonne seuil_Holm : 0,05/8 pour Holm–Bonferroni. Holm–Šidák est juste à côté : 0.006391151, un peu plus grand.', 'z-h3'],
        ['0.0090', false, 'C\'est p<sub>(3)</sub>, la p-valeur à tester, pas un seuil. Le seuil de Holm–Šidák est dans la dernière colonne : 0.006391151.', 'z-p3']] },
      async scene(S, r) {
        await consoleR(S, { x: 190, y: 24, w: 500, titre: 'Console R', lignes: CONS_HS }, false,
          [Z(CONS_HS, 6, '0.0090', 'z-p3'), Z(CONS_HS, 6, '0.006250000', 'z-h3'), Z(CONS_HS, 6, '0.006391151', 'z-hs3')], r.repondu ? ['z-hs3'] : []);
        if (r.repondu) S.dessine(`<g>${t(796, 160, '0,009 &gt; 0,00639', att(15, ROUGE, 800))}${t(796, 184, 'arrêt à l\'étape 3', att(14, ROUGE, 700))}</g>`);
      } },

    { titre: 'Cinq règles, une famille', source: 'S8 tests multiples · partie 9',
      texte: 'Le notebook compare toutes les décisions sur la famille des 10 tests (<code>TRUE</code> = H₀ rejetée).',
      lecon: '<p>Sans correction : 7 rejets. Bonferroni, Dunn–Šidák, Holm et Holm–Šidák : 2 rejets, les tests 1 et 2 (tableau de la scène).</p>'
        + '<p>Les procédures séquentielles gagnent surtout lorsque <b>plusieurs</b> p-valeurs sont petites : ici, après 0,0008 et 0,004, la suivante (0,009) est trop loin de son seuil.</p>',
      q: { p: 'Sans correction, on rejette 7 hypothèses. Pourquoi les méthodes corrigées n\'en gardent-elles que 2 ?', colonne: true, o: [
        ['Elles contrôlent le FWER : sans correction, plusieurs des 7 rejets risquent d\'être des faux positifs', true, 'Oui : avec 10 tests à 5 %, le risque d\'au moins une fausse alerte peut atteindre 40 %. Les corrections ne gardent que ce qui résiste à un risque global de 5 %.'],
        ['Elles se trompent sur les tests 3 à 7', false, 'On ne sait pas si les tests 3 à 7 sont de vraies anomalies : les corrections refusent seulement de les signaler avec un risque global de 5 %. Sans correction, le FWER n\'est pas contrôlé.'],
        ['Parce que les p-valeurs 0,009 à 0,044 sont supérieures à 0,05', false, 'Non, elles sont inférieures à 0,05 (c\'est pour ça que « sans correction » les rejette). Mais elles dépassent les seuils corrigés : 0,005 pour Bonferroni, 0,00625 pour Holm à l\'étape 3.']] },
      scene(S, r) {
        const V = c => c ? ['TRUE', ABRICOT, ORANGE] : ['FALSE', '#fff', '#94a3b8'];
        const lignes = P10.map((p, i) => [String(i + 1), P10T[i], V(p <= 0.05), V(i < 2), V(i < 2), V(i < 2), V(i < 2)]);
        let h = tableau(70, 30, [['test', 60], ['p', 90], ['Sans correction', 140], ['Bonferroni', 130], ['Dunn–Šidák', 130], ['Holm', 110], ['Holm–Šidák', 120]], lignes);
        if (r.repondu) h += t(450, 380, '7 rejets sans contrôle du FWER, 2 avec chacune des quatre corrections', att(15, ORANGE, 800));
        S.dessine(`<g>${h}</g>`);
      } },

    { titre: 'La p-valeur ajustée de Holm', source: 'S8 tests multiples · partie 10',
      texte: 'Comme pour Bonferroni, on peut ajuster les p-valeurs plutôt que les seuils.',
      lecon: '<p>Pour Holm, après classement :</p>' + APD.f('p<sub>(i)</sub><sup>adj</sup> = max<sub>j ≤ i</sub> min{(m − j + 1) p<sub>(j)</sub>, 1}')
        + '<p>On multiplie la j-ème plus petite p-valeur par le nombre d\'hypothèses encore en jeu, m − j + 1. Le <b>maximum</b> sur les rangs précédents traduit la règle d\'arrêt : une p-valeur ajustée ne peut pas être plus petite que celles qui la précèdent. Exemple, la 3<sup>e</sup> :</p>'
        + APD.f('max(10 × 0,0008 ; 9 × 0,004 ; 8 × 0,009) = max(0,008 ; 0,036 ; 0,072) = 0,072'),
      q: { p: 'Que vaut la p-valeur ajustée de Holm de la 4<sup>e</sup> (p<sub>(4)</sub> = 0,013) ?', saisie: {
        verifier: APD.nombre(0.091, 0.0005, 'Multiplie 0,013 par m − 4 + 1 = 7, puis prends le maximum avec la précédente (0,072).'), aide: 'un nombre, par exemple 0,05', essai: '0,091',
        ex: '7 × 0,013 = 0,091, plus grand que la précédente (0,072) : le maximum vaut 0,091 &gt; 0,05, H₀ conservée. Sur la scène, chaque barre est multipliée par le nombre d\'hypothèses encore en jeu.' } },
      async scene(S, r) {
        if (!r.repondu) {
          const R = famille();
          S.dessine(`<g>${R.s}${ligneA(R)}${P10.map((_, i) => t(R.cx(i), R.A.LY(P10[i]) - 10, MULT[i], att(12, BLEU, 800))).join('')}</g>`);
          return;
        }
        if (r.anim) {
          const R = famille({ etat: i => P10[i] <= 0.05 ? 'rejet' : 'neutre' });
          const g = S.dessine(`<g>${R.s}${ligneA(R)}</g>`);
          await animBarres(S, g, R.A, P10, HOLMADJ, 0.05);
          g.remove();
        }
        const R = famille({ vals: HOLMADJ, noms: HOLMADJT, sous: MULT, etat: i => HOLMADJ[i] <= 0.05 ? 'rejet' : 'neutre', hl: i => i === 3 });
        const fant = P10.map((p, i) => { const y = R.A.LY(p); return `<rect x="${(R.cx(i) - R.bw / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${R.bw.toFixed(1)}" height="${(R.A.bas - y).toFixed(1)}" fill="none" stroke="${BLEU}" stroke-width="1.5" stroke-dasharray="4 3"/>`; }).join('');
        S.dessine(`<g>${R.s}${fant}${ligneA(R)}${t(600, 28, 'p ajustée de Holm ; pointillés : p de départ', att(14, BLEU, 800))}</g>`);
      } },

    { titre: 'p.adjust, méthode « holm »', source: 'S8 tests multiples · partie 10',
      texte: 'R de base fait le calcul.',
      lecon: '<p>La fonction <code>p.adjust</code> du niveau 2 connaît aussi Holm : il suffit de changer la méthode, <code>method = "holm"</code>.</p>'
        + APD.r(['p <- c(0.0008, 0.004, 0.009, 0.013, 0.021, 0.031, 0.044, 0.071, 0.18, 0.62)']),
      q: { p: 'Tape l\'appel R qui donne les p-valeurs ajustées de Holm du vecteur <code>p</code>.', saisie: {
        verifier: APD.codeR(['p.adjust(p, method = "holm")', 'p.adjust(p, "holm")'], 'Même fonction qu\'au niveau 2, p.adjust, avec la méthode "holm" entre guillemets.'),
        aide: 'un appel R', essai: 'p.adjust(p, method = "holm")',
        ex: 'R répond <code>[1] 0.008 0.036 0.072 0.091 0.126 0.155 0.176 0.213 0.360 0.620</code> : deux valeurs ≤ 0,05, les tests 1 et 2. Mêmes décisions que la procédure pas à pas.' } },
      async scene(S, r) {
        await APD.taper(S, { x: 24, y: 40, w: 600, titre: 'Console R', lignes: r.repondu ? CONS_PH : [...CONS_PH.slice(0, 2), '>'] }, r.anim);
        if (r.repondu) S.dessine(`<g>${bandeau(232, 'p ajustée de Holm ≤ 0,05 ?', HOLMADJT, i => HOLMADJ[i] <= 0.05)}</g>`);
      } },

    { titre: 'Les quatre ajustements', source: 'S8 tests multiples · partie 10',
      texte: 'Pour les versions de Šidák, il n\'y a pas de méthode dans <code>p.adjust</code> : le notebook les écrit à la main.',
      lecon: APD.f('Dunn–Šidák : p<sub>j</sub><sup>adj</sup> = 1 − (1 − p<sub>j</sub>)<sup>m</sup>')
        + APD.f('Holm–Šidák : p<sub>(i)</sub><sup>adj</sup> = max<sub>j ≤ i</sub> [1 − (1 − p<sub>(j)</sub>)<sup>m − j + 1</sup>]')
        + APD.r(['holm_sidak_adjust <- function(p) {', '  m <- length(p); ord <- order(p); ps <- p[ord]', '  raw <- 1 - (1 - ps)^(m - seq_len(m) + 1)', '  adj_sorted <- pmin(cummax(raw), 1)', '  adj <- numeric(m); adj[ord] <- adj_sorted', '  adj', '}'])
        + '<p><code>cummax</code> est le maximum cumulé (le « max sur j ≤ i »), <code>pmin(v, 1)</code> plafonne chaque valeur à 1. La scène compare les quatre ajustements.</p>',
      q: { p: 'D\'après la sortie, quels tests Holm–Šidák rejette-t-il au risque global de 5 % ? (tu peux cliquer sur la dernière valeur rejetée)', colonne: true, o: [
        ['Les tests 1 et 2 (0,0080 et 0,0354)', true, 'Ce sont les deux seules valeurs ≤ 0,05 de la colonne Holm_Sidak. Dans chaque colonne, seules les deux premières sont sous 0,05 : les quatre méthodes prennent les mêmes décisions. Note : Holm donne 0,036 pour le test 2, soit 9 × 0,004 (Bonferroni : 10 × 0,004).', 'z-r2'],
        ['Le test 1 seulement', false, 'La 2ᵉ valeur de Holm_Sidak, 0,0354, est aussi ≤ 0,05 : tests 1 et 2.', 'z-r1'],
        ['Les tests 1 à 3', false, 'La 3ᵉ valeur, 0,0698, dépasse 0,05 : H₀ conservée pour le test 3. Holm–Šidák rejette les tests 1 et 2.', 'z-r3']] },
      async scene(S, r) {
        await consoleR(S, { x: 46, y: 36, w: 800, titre: 'Console R', lignes: CONS_ADJ }, false,
          [Z(CONS_ADJ, 3, '0.007971261', 'z-r1', true), Z(CONS_ADJ, 4, '0.035429344', 'z-r2'), Z(CONS_ADJ, 5, '0.069772368', 'z-r3')], r.repondu ? ['z-r2'] : []);
      } },

    { titre: 'Le prix : la puissance', source: 'S8 tests multiples · partie 11 et exercice 4',
      texte: 'Contrôler le FWER rend prudent. Combien de vraies anomalies perd-on ?',
      lecon: '<p>Expérience du notebook : m = 20 tests dont <b>trois vraies anomalies</b> (δ<sub>j</sub> = 2,8 pour j = 1, 2, 3) et 17 hypothèses nulles vraies. Sur 10 000 simulations (<code>set.seed(456)</code>), on mesure le FWER sur les 17 et la <b>puissance moyenne</b> : la proportion moyenne d\'anomalies détectées parmi les 3 (sortie du notebook, retrouvée avec R).</p>'
        + H.table(['Méthode', 'FWER', 'Puissance moyenne'], [['sans correction', '0,5853', '0,7947'], ['Bonferroni', '0,0421', '0,4137'], ['Dunn–Šidák', '0,0430', '0,4169'], ['Holm', '0,0456', '0,4185'], ['Holm–Šidák', '0,0468', '0,4214']])
        + '<p>L\'exercice 4 fait varier δ de 1,5 à 3,5 : la puissance augmente avec δ (Bonferroni : de 0,0646 à 0,6885 ; Holm : de 0,0649 à 0,6969). Elle est la plus forte sans correction, mais au prix d\'un FWER d\'environ 0,58.</p>',
      q: { p: 'Que coûte le contrôle du FWER ?', colonne: true, o: [
        ['De la puissance : on détecte en moyenne 41 à 42 % des anomalies au lieu de 79 %', true, 'Oui : le FWER passe de 0,585 à moins de 0,05, mais la puissance moyenne tombe de 0,795 à environ 0,42. Les écarts entre les quatre corrections sont minuscules : le vrai choix est entre corriger et ne pas corriger.'],
        ['Rien : on garde la même puissance avec un FWER sous 5 %', false, 'Regarde la colonne puissance : 0,795 sans correction, environ 0,42 avec. Le contrôle du FWER a un coût en puissance.'],
        ['Des fausses alertes : le FWER augmente', false, 'C\'est l\'inverse : avec correction, le FWER baisse (0,585 → entre 0,042 et 0,047). Ce qu\'on paie, c\'est la puissance (0,795 → 0,42).']] },
      scene(S, r) {
        const M = [['sans correction', 0.5853, '0,5853', 0.7947333, '0,7947'], ['Bonferroni', 0.0421, '0,0421', 0.4137333, '0,4137'], ['Dunn–Šidák', 0.0430, '0,0430', 0.4169, '0,4169'], ['Holm', 0.0456, '0,0456', 0.4185, '0,4185'], ['Holm–Šidák', 0.0468, '0,0468', 0.4213667, '0,4214']];
        const base = 330, hh = 250, Y = v => base - v * hh;
        let h = [0, 0.5, 1].map(v => `<path d="M70 ${Y(v)}H860" stroke="#e2e8f0" stroke-width="1.5"/>` + t(62, Y(v) + 5, String(v).replace('.', ','), `font-size="13" fill="${GRIS}" ${DR}`)).join('')
          + `<path d="M70 ${base}H860" stroke="${GRIS}" stroke-width="2"/>`;
        M.forEach(([nom, f, ft, p, pt], j) => { const cx = 150 + j * 158;
          h += `<rect x="${cx - 50}" y="${Y(f).toFixed(1)}" width="46" height="${(f * hh).toFixed(1)}" fill="#fecaca" stroke="${ROUGE}" stroke-width="2"/>` + t(cx - 27, Y(f) - 8, ft, att(12, ROUGE, 800))
            + `<rect x="${cx + 4}" y="${Y(p).toFixed(1)}" width="46" height="${(p * hh).toFixed(1)}" fill="#bbf7d0" stroke="${VERT}" stroke-width="2"/>` + t(cx + 27, Y(p) - 8, pt, att(12, VERT, 800))
            + t(cx, base + 22, nom, att(13, j ? ENCRE : ORANGE, 800)); });
        h += `<path d="M70 ${Y(0.05)}H860" stroke="${ROUGE}" stroke-width="2" stroke-dasharray="7 5"/>`
          + `<rect x="300" y="40" width="16" height="16" fill="#fecaca" stroke="${ROUGE}"/>` + t(322, 53, 'FWER (fausses alertes)', `${att(14, ROUGE)} ${G}`)
          + `<rect x="520" y="40" width="16" height="16" fill="#bbf7d0" stroke="${VERT}"/>` + t(542, 53, 'puissance moyenne (anomalies vues)', `${att(14, VERT)} ${G}`);
        if (r.repondu) h += t(560, 110, 'corriger : FWER &lt; 0,05, mais puissance ≈ 0,42', att(15, ENCRE, 800));
        S.dessine(`<g>${h}</g>`);
      } },

    { titre: 'La dépendance entre tests', source: 'S8 tests multiples · partie 12 et exercice 5',
      texte: 'Plusieurs capteurs peuvent subir la même perturbation : leurs statistiques sont alors <b>corrélées</b>.',
      lecon: '<p>Le notebook simule, sous l\'hypothèse nulle globale (m = 20), des statistiques gaussiennes ayant toutes la même corrélation ρ deux à deux, de matrice de covariance</p>'
        + APD.f('Σ = (1 − ρ) I<sub>m</sub> + ρ J<sub>m</sub>')
        + '<p>(I<sub>m</sub> : matrice identité, J<sub>m</sub> : matrice de 1 ; donc des 1 sur la diagonale et ρ partout ailleurs ; ρ = 0 : tests indépendants). FWER simulés, exercice 5 (<code>set.seed(789)</code>, sortie du notebook retrouvée avec R) :</p>'
        + H.table(['ρ', 'sans corr.', 'Bonferroni', 'Dunn–Šidák', 'Holm', 'Holm–Šidák'], [['0', '0,63850', '0,04920', '0,05020', '0,04920', '0,05020'], ['0,2', '0,59045', '0,04975', '0,05095', '0,04975', '0,05095'],
          ['0,5', '0,41410', '0,03645', '0,03730', '0,03645', '0,03730'], ['0,8', '0,22215', '0,01885', '0,01925', '0,01885', '0,01925']])
        + '<p>(Partie 12, ρ = 0,6 : 0,35350 sans correction, 0,02815 avec Bonferroni.) Bonferroni et Holm gardent leur garantie sous dépendance arbitraire. Les procédures de Šidák sont justifiées sous indépendance : qu\'elles restent ici sous 5 % avec une corrélation positive ne constitue pas une garantie générale. '
        + 'Sous l\'hypothèse nulle globale, Holm et Bonferroni ont le même FWER (colonnes identiques) : « au moins un rejet » se joue à la première étape de Holm, au seuil α/m. De même pour Dunn–Šidák et Holm–Šidák.</p>',
      q: { p: 'Quand la corrélation ρ augmente, que devient le FWER ?', colonne: true, o: [
        ['Il baisse pour toutes les méthodes : les tests se trompent ensemble', true, 'Oui : de 0,6385 à 0,222 sans correction, de 0,0492 à 0,019 avec Bonferroni. Les corrections deviennent conservatrices (1,9 % au lieu de 5 % pour ρ = 0,8), et Bonferroni et Holm restent garantis.'],
        ['Il augmente : les erreurs s\'additionnent', false, 'C\'est l\'inverse : quand les tests sont corrélés, leurs erreurs arrivent ensemble, donc « au moins une erreur » devient plus rare. Le FWER baisse : 0,6385 → 0,222 sans correction.'],
        ['Il ne change pas', false, 'Il change beaucoup : sans correction, 0,6385 pour ρ = 0 et 0,222 pour ρ = 0,8 ; avec Bonferroni, 0,0492 puis 0,019.']] },
      scene(S, r) {
        const RH = [0, 0.2, 0.5, 0.8], NA = [0.6385, 0.59045, 0.4141, 0.22215], NAT = ['0,6385', '0,5905', '0,4141', '0,2222'];
        const BO = [0.0492, 0.04975, 0.03645, 0.01885], BOT = ['0,0492', '0,0498', '0,0365', '0,0189'], SI = [0.0502, 0.05095, 0.0373, 0.01925];
        const RG = APD.repere({ x: 80, y: 70, w: 300, h: 230, de: 0, a: 0.8, ymax: 1, grad: [[0, '0'], [0.2, '0,2'], [0.5, '0,5'], [0.8, '0,8']], titre: 'ρ' });
        const RD = APD.repere({ x: 520, y: 70, w: 300, h: 230, de: 0, a: 0.8, ymax: 0.06, grad: [[0, '0'], [0.2, '0,2'], [0.5, '0,5'], [0.8, '0,8']], titre: 'ρ' });
        const ligne = (R, v, c, d) => `<path d="M${RH.map((x, j) => `${R.X(x).toFixed(1)} ${R.Y(v[j]).toFixed(1)}`).join('L')}" fill="none" stroke="${c}" stroke-width="3" ${d ? 'stroke-dasharray="7 5"' : ''}/>`
          + RH.map((x, j) => `<circle cx="${R.X(x).toFixed(1)}" cy="${R.Y(v[j]).toFixed(1)}" r="5" fill="${c}"/>`).join('');
        let h = axeY(RG, 80, 300, [[0, '0'], [0.5, '0,5'], [1, '1']]) + RG.svg + ligne(RG, NA, ORANGE) + RH.map((x, j) => t(RG.X(x) + 4, RG.Y(NA[j]) - 12, NAT[j], att(12, ORANGE, 800))).join('')
          + t(80, 46, 'FWER sans correction', `${att(14, ORANGE, 800)} ${G}`)
          + axeY(RD, 520, 300, [[0, '0'], [0.02, '0,02'], [0.04, '0,04'], [0.06, '0,06']]) + RD.svg
          + `<path d="M520 ${RD.Y(0.05).toFixed(1)}H820" stroke="${ROUGE}" stroke-width="2" stroke-dasharray="7 5"/>` + t(826, RD.Y(0.05) + 5, 'α', `${att(14, ROUGE, 800)} ${G}`)
          + ligne(RD, SI, BLEU, true) + ligne(RD, BO, VERT) + RH.map((x, j) => t(RD.X(x) + 4, RD.Y(BO[j]) + 20, BOT[j], att(12, VERT, 800))).join('')
          + t(520, 46, 'FWER corrigé', `${att(14, ENCRE, 800)} ${G}`) + t(640, 46, 'Bonferroni = Holm', `${att(13, VERT, 800)} ${G}`) + t(640, 62, 'Šidák = Holm–Šidák (pointillés)', `${att(13, BLEU, 700)} ${G}`);
        if (r.repondu) h += t(450, 380, 'plus ρ est grand, plus les erreurs arrivent ensemble : le FWER baisse partout', att(14, ENCRE, 800));
        S.dessine(`<g>${h}</g>`);
      } },

    { titre: 'Douze lignes de production', source: 'S8 tests multiples · partie 13',
      texte: 'Une seconde situation du notebook : le contrôle simultané de taux de défaut.',
      lecon: '<p>Une entreprise suit m = 12 lignes de production. Pour chaque ligne j, on contrôle n = 100 pièces et on teste son taux de défaut p<sub>j</sub> :</p>'
        + APD.f('H<sub>0j</sub> : p<sub>j</sub> = p<sub>0</sub> = 0,05 &nbsp; contre &nbsp; H<sub>1j</sub> : p<sub>j</sub> ≠ p<sub>0</sub>')
        + '<p>Statistique : le nombre de défauts, de loi binomiale ℬ(100 ; 0,05) sous H<sub>0j</sub> (5 défauts attendus). Chaque ligne donne un <b>test binomial exact</b> : <code>binom.test(x, n, p = p0)</code> fournit la p-valeur. Douze tests à la fois : le problème des tests multiples réapparaît.</p>'
        + APD.r(['p_binom <- sapply(x, function(xj)', '  binom.test(xj, n, p = p0, alternative = "two.sided")$p.value)', 'holm <- p.adjust(p_binom, method = "holm")', 'data.frame(Defauts = x, p_value = p_binom, Holm = holm)'])
        + '<p><code>sapply</code> applique le test à chacun des 12 nombres de défauts. <code>1.358542e-04</code> se lit 1,358542 × 10<sup>−4</sup> = 0,000136. '
        + 'Remarque : les lignes 1 et 2 ont la même p-valeur ajustée, 0,9015. La ligne 2, classée juste après la ligne 1, reçoit 8 × 0,1002 = 0,80, mais le maximum avec la précédente (9 × 0,1002 = 0,9015) l\'emporte : c\'est le « max » de la formule de Holm.</p>',
      q: { p: 'D\'après la sortie (scène), quelles lignes signaler au risque global de 5 % ?', colonne: true, o: [
        ['Les lignes 10, 11 et 12', true, 'Leurs p-valeurs ajustées de Holm (0,00136 ; 0,00041 ; 0,000006) sont ≤ 0,05 : on rejette H₀, leur taux de défaut diffère de 5 %. Toutes les autres ont une p-valeur ajustée ≥ 0,90. Dans le notebook, ces trois lignes ont bien des taux réels de 0,12, 0,15 et 0,20 : Holm les retrouve, sans fausse alerte.'],
        ['Les lignes 1, 2, 10, 11 et 12 (au moins 9 défauts)', false, 'Les lignes 1 et 2 (9 défauts) ont p = 0,10 avant même la correction, et 0,90 après : H₀ conservée. Seules les lignes 10, 11 et 12 passent sous 0,05.'],
        ['Aucune : la correction est trop sévère', false, 'Les p-valeurs ajustées des lignes 10 à 12 (de l\'ordre de 10⁻³ et moins) sont très inférieures à 0,05 : on les signale malgré la correction.']] },
      async scene(S, r) {
        const base = 330, Y = v => base - v * 11.5, X = j => 52 + j * 25;
        let h = t(28, 50, 'défauts sur 100 pièces', `${att(13, GRIS, 800)} ${G}`) + `<path d="M36 ${base}H350" stroke="${GRIS}" stroke-width="2"/>`;
        DEF.forEach((d, j) => { const on = r.repondu && j >= 9;
          h += `<rect x="${X(j) - 9}" y="${Y(d)}" width="18" height="${d * 11.5}" rx="2" fill="${on ? ABRICOT : GRISC}" stroke="${on ? ORANGE : GRIS}" stroke-width="2"/>`
            + t(X(j), Y(d) - 6, String(d), att(12, on ? ORANGE : ENCRE, 800)) + t(X(j), base + 18, String(j + 1), `font-size="11" fill="${GRIS}"`); });
        h += `<path d="M36 ${Y(5)}H350" stroke="${BLEU}" stroke-width="2" stroke-dasharray="6 4"/>` + `<path d="M28 72h26" stroke="${BLEU}" stroke-width="2" stroke-dasharray="6 4"/>` + t(60, 77, '5 défauts attendus sous H₀', `${att(12, BLEU, 800)} ${G}`) + t(190, base + 38, 'ligne', `font-size="12" fill="${GRIS}"`);
        S.dessine(`<g>${h}</g>`);
        await consoleR(S, { x: 368, y: 18, w: 512, titre: 'Console R', lignes: CONS_LP }, false, r.repondu ? [[12, 0, 2, 'l10'], [13, 0, 2, 'l11'], [14, 0, 2, 'l12']] : [], ['l10', 'l11', 'l12']);
      } },

    { titre: 'Exercice : Holm à la main', source: 'S8 tests multiples · exercice 2',
      texte: 'Un exercice d\'examen, sans R.',
      lecon: '<p>Exercice 2 du notebook : appliquer Holm à la main aux 8 p-valeurs (déjà rangées)</p>'
        + APD.f('0,001 &nbsp; 0,004 &nbsp; 0,006 &nbsp; 0,011 &nbsp; 0,018 &nbsp; 0,041 &nbsp; 0,12 &nbsp; 0,48')
        + '<p>avec α = 0,05 et m = 8 : à l\'étape i, le seuil est 0,05/(8 − i + 1), soit 0,05/8, 0,05/7, 0,05/6… (escalier de la scène). Identifier l\'étape d\'arrêt.</p>',
      q: { p: 'Combien d\'hypothèses Holm rejette-t-il ?', saisie: {
        verifier: APD.nombre(3, 0, 'Compare chaque p-valeur à son seuil, dans l\'ordre, et arrête-toi au premier échec.'), aide: 'un nombre entier', essai: '3',
        ex: '0,001 &lt; 0,05/8 = 0,00625 ; 0,004 &lt; 0,05/7 = 0,00714 ; 0,006 &lt; 0,05/6 = 0,00833 ; puis 0,011 &gt; 0,05/5 = 0,01 : arrêt à l\'étape 4. <b>3 rejets</b>, 5 hypothèses conservées. '
          + 'Vérification en R : <code>p.adjust(p, method = "holm")</code> donne 0,008 ; 0,028 ; 0,036 ; 0,055 ; 0,072 ; 0,123 ; 0,240 ; 0,480 : seules les trois premières sont ≤ 0,05.' } },
      async scene(S, r) { await holmPas(S, CFG8, r); } },

    { titre: 'Mission accomplie', fin: true,
      texte: '<p>Sur la famille des 10 tests, Holm signale les capteurs 1 et 2 ; dans l\'usine, les lignes 10, 11 et 12. Résumé du notebook (scène).</p>'
        + H.cle('<b>Holm</b> (Holm–Bonferroni) range les p-valeurs, compare p<sub>(i)</sub> à <b>α/(m − i + 1)</b> et <b>s\'arrête au premier échec</b> ; elle contrôle fortement le FWER sans hypothèse d\'indépendance et rejette au moins autant que Bonferroni. '
        + '<b>Holm–Šidák</b> : seuil 1 − (1 − α)<sup>1/(m − i + 1)</sup>, sous indépendance. P-valeurs ajustées : <code>p.adjust(p, method = "holm")</code> (ou <code>"bonferroni"</code>), à comparer à α. '
        + 'Les procédures séquentielles gagnent surtout quand plusieurs p-valeurs sont petites. Le contrôle du FWER coûte de la puissance, d\'autant plus que m est grand ; sous dépendance, Bonferroni et Holm restent valides. '
        + 'Sans hypothèse sur la dépendance, Holm est souvent préférable à Bonferroni simple.'),
      scene(S) {
        const lignes = [['Bonferroni', 'simultanée', `p${sub('j')} ≤ α/m`, ['dépendance arbitraire', '#dcfce7', VERT]],
          ['Dunn–Šidák', 'simultanée', `p${sub('j')} ≤ 1 − (1 − α)${sup('1/m')}`, ['indépendance', '#fef3c7', '#b45309']],
          ['Holm–Bonferroni', 'descendante', `p${sub('(i)')} ≤ α/(m − i + 1)`, ['dépendance arbitraire', '#dcfce7', VERT]],
          ['Holm–Šidák', 'descendante', `p${sub('(i)')} ≤ 1 − (1 − α)${sup('1/(m − i + 1)')}`, ['indépendance', '#fef3c7', '#b45309']]];
        S.dessine(`<g>${tableau(40, 60, [['Procédure', 180], ['Type', 140], ['Règle', 320], ['Garantie utilisée', 180]], lignes, { hh: 56, he: 36, te: 15, tc: 15 })}`
          + t(450, 350, 'contrôler le FWER sans hypothèse sur la dépendance : Holm', att(16, ORANGE, 800)) + '</g>');
      } }
  ]
});
})();
