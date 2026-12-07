/* Monde 1 · Optimiser — niveaux m1-n1 à m1-n5.
   Source : Cours 1 (« Numerical in Python - Course 1 - FR »), diapos 3 à 32 :
     n1 : diapos 3 à 8 (définition, minimiser / maximiser, intérêt, quantité et configuration, relation d'ordre,
          critères d'un trajet, panier à plus de 50 €, métro sous contraintes) ;
     n2 : diapos 10 à 15 (cycle hamiltonien s, A, B, C ; enclos de 10 m ; applications, enjeux, défis) ;
     n3 : diapos 17 à 21 (fonction objectif, X, C, minimiseur / minimum, maximiseur / maximum, point admissible,
          solution optimale) ;
     n4 : diapos 23 à 27 (min f et max −f, problèmes équivalents M et N, exemple −x² sur [0, 1] et −y² sur [−1, 1],
          (D′), unicité du minimum) ;
     n5 : diapos 29 à 32 (−x² pour x ≤ 0, exp(x) pour x ≤ 0, sin sur [−π, 2π], ln x pour x ≥ e).
   Chiffres vérifiés en Python : les 6 itinéraires de la diapo 11 font
   74, 77, 77, 81, 81 et 74 min (1 h 14 … 1 h 14, dans l'ordre de la diapo) ; S(l) = (5 − l) l : S(1) = 4, S(2) = 6,
   S(2,5) = 6,25 = S max, S(1,5) = 5,25 ; −x² sur [0, 1] : x* = 1, min −1 ; −y² sur [−1, 1] : y* = ±1, min −1 ;
   sin sur [−π, 2π] : minimiseurs −π/2 et 3π/2, min −1 ; ln(e) = 1 (m1/verif_m1c.py pour n4 et n5 : F(−1) = 2, F(1) = −2,
   F(2) = −1 ; −y² sur [−2, 2] : ±2, min −4 ; sur [−1, 2] : 2 seul ; −(−20)² = −400, −(−21)² = −441 ; exp(−1) ≈ 0,368,
   exp(−2) ≈ 0,135, exp(−5) ≈ 0,0067, exp(−6) ≈ 0,0025, exp(−10) ≈ 0,0000454, exp(−11) ≈ 0,0000167 ; ln(2e) ≈ 1,69,
   ln(3e) ≈ 2,10 ; sin sur [0, 2π] : 3π/2 seul ; ln sur [1, +∞[ : x* = 1, min 0).
   Aucune erreur trouvée dans ces diapos. Imprécision : la diapo 12 pose l ≤ L (donc l ≤ 2,5) mais trace S sur [0, 5] ;
   le jeu suit la figure du prof.
   Exemples d'entraînement inventés (le cours montre la règle sur un cas, la question l'applique à un autre) :
     n1 : le réseau de métro (4 itinéraires : 22, 25, 28, 33 min ; 9,8, 8,1, 7,4, 10,6 km ; 2, 1, 2, 1 correspondances ;
          seul le 4 accessible ; zones 2, 2, 1, 1), les barres « production » (120, 80, 150 kg) et « dépense » (45, 30,
          60 €), les paniers 38, 56, 52, 64 € (cours) et 47, 53, 59 € (question), l'empreinte carbone (critère de la
          diapo 6) ;
     n2 : l'itinéraire 4 à additionner (dans la diapo), l = 1,5 m (S = 5,25), un enclos de 12 m (S′ = 6 − 2l, l = 3,
          S max = 9), le GPS qui recalcule après un bouchon ;
     n3 : f(x) = (x − 2)² + 1, g(x) = (x − 1)² + 3, h(x) = 9 − (x − 3)², C = [3, 5] et C = [−1, 0] ; l = 3 pour l'enclos ;
     n4 : F(x) = (x − 1)² − 2 sur [−1, 2] (et −F) ; (D) maximiser x² sur [0, 1], associé au (P) de la diapo 25 ;
          −x² sur [0, 2] et −y² sur [−2, 2] (N(−2) = 2) ; (D) max x² sur [0, 1] et (D′) max y² sur [−1, 1] ; −y² sur [−1, 2] ;
     n5 : x = −21 pour −x² ; les candidats x = −1, −5, −10 pour exp ; les points 2e et 3e pour ln ; puis, contrainte
          changée : −x² pour x ≥ 0 (aucune solution), exp(x) pour x ≥ 0 (x* = 0, min 1), sin sur [0, 2π] (3π/2 seul),
          ln x pour x ≥ 1 (x* = 1, min 0). */
(() => {
const { D, H } = JEU;
const IND = '#4f46e5', ROUGE = '#b42318', VERT = '#16a34a', ORANGE = '#f59e0b', BLEU = '#2563eb', ENCRE = '#1b2440',
  GRIS = '#55607a', PALE = '#9aa6bd', FOND = '#f7f9fd';

/* --- aides communes au monde --- */
/* texte SVG (accepte « x<A> » pour les indices) */
const T = (x, y, t, o = {}) => NUM.t(x, y, t, `font-size="${o.taille || 15}" font-weight="${o.gras || 700}" fill="${o.c || ENCRE}" text-anchor="${o.ancre || 'start'}"${o.mono ? ' ' + D.MONO : ''}`);
/* lignes de texte : [texte, couleur, taille, graisse] */
const lignes = (x, y, ls, pas = 28) => ls.map((l, i) => l[0] ? T(x, y + i * pas, l[0], { c: l[1], taille: l[2], gras: l[3] }) : '').join('');
const cadre = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 16}" fill="${o.fond || '#fff'}" stroke="${o.trait || '#d6deee'}" stroke-width="2"/>`;
const pale = t => `<span style="color:${PALE}">${t}</span>`;
const dPts = pts => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
/* étiquettes d'axe : abscisse sous l'axe horizontal, ordonnée à côté de l'axe vertical */
const largeur = (t, taille = 13) => String(t).length * taille * 0.56 + 18;
const tagX = (P, v, t, c, k, dy = 17) => NUM.etiquette(P.X(v), P.Y(0) + dy, t, c, { taille: 13, k });
const tagY = (P, v, t, c, k, cote = 1) => NUM.etiquette(P.X(0) + cote * (largeur(t) / 2 + 6), P.Y(v), t, c, { taille: 13, k });
/* pointillés d'un point vers les deux axes */
const reperes = (P, x, y, c = GRIS) => P.seg(x, 0, x, y, { couleur: c, ep: 2, pointille: true }) + P.seg(0, y, x, y, { couleur: c, ep: 2, pointille: true });
/* bande d'un ensemble de contraintes [a, b] sur l'axe horizontal (et halo vertical léger) */
const bandeC = (P, a, b, o = {}) => `<rect x="${P.X(a)}" y="${P.y}" width="${P.X(b) - P.X(a)}" height="${P.h}" fill="${VERT}" opacity=".09"/>`
  + `<rect x="${P.X(a)}" y="${P.Y(0) - 5}" width="${P.X(b) - P.X(a)}" height="10" rx="5" fill="${VERT}" opacity=".85"/>`
  + (o.label ? T((P.X(a) + P.X(b)) / 2, P.Y(0) - 12, o.label, { ancre: 'middle', taille: 14, gras: 800, c: VERT }) : '');
/* zone grise : hors contraintes */
const gris = (P, a, b) => `<rect x="${P.X(Math.max(a, P.xmin))}" y="${P.y}" width="${P.X(Math.min(b, P.xmax)) - P.X(Math.max(a, P.xmin))}" height="${P.h}" fill="#9aa6bd" opacity=".22"/>`;
/* saisie d'une durée : « 81 », « 81 min », « 1h21 », « 1 h 21 » */
const duree = (val, indice) => v => {
  const s = String(v).toLowerCase().replace(/\s+/g, '').replace(/min(utes?)?$/, '');
  const m = s.match(/^(\d+)h(\d{1,2})?$/);
  const x = m ? 60 * +m[1] + (+m[2] || 0) : NUM.lireNombre(s);
  if (Number.isNaN(x)) return 'Écris une durée, par exemple 74 ou 1 h 14.';
  return x === val ? true : indice;
};

JEU.css(`
.m1-t table.t{font-size:13px;width:100%}
.m1-t table.t td,.m1-t table.t th{padding:3px 6px}
`);

/* ======================================================================================================
   m1-n1 · Qu'est-ce qu'optimiser ? (diapos 3 à 8)
   ====================================================================================================== */
{
const ITI = [
  { k: 'i1', n: 1, t: 22, d: 9.8, c: 2, acc: false, z: 2, y: 58, coul: ['#f59e0b', '#2563eb', '#db2777'] },
  { k: 'i2', n: 2, t: 25, d: 8.1, c: 1, acc: false, z: 2, y: 128, coul: ['#16a34a', '#7c3aed'] },
  { k: 'i3', n: 3, t: 28, d: 7.4, c: 2, acc: false, z: 1, y: 292, coul: ['#0891b2', '#f59e0b', '#7c3aed'] },
  { k: 'i4', n: 4, t: 33, d: 10.6, c: 1, acc: true, z: 1, y: 362, coul: ['#db2777', '#2563eb'] }];
const SX = 95, SY = 215, EX = 500;
const CONTR = [
  { nom: 'Au plus 1 correspondance', ok: it => it.c <= 1, ecart: 'écartés : 1 et 3 (2 corresp.)' },
  { nom: 'Lignes accessibles', ok: it => it.acc, ecart: 'écartés : 1, 2 et 3' },
  { nom: 'Rester en zone 1', ok: it => it.z === 1, ecart: 'écartés : 1 et 2 (zone 2)' }];
const meilleur = ok => ITI.filter(ok).reduce((a, b) => (b.t < a.t ? b : a));
const etatsDe = ok => Object.fromEntries(ITI.map(it => [it.k, !ok(it) ? 'exclu' : it === meilleur(ok) ? 'opt' : 'normal']));
CONTR.forEach(c => { c.opt = meilleur(c.ok); });

/* un itinéraire : lignes de métro colorées, correspondances (cercles blancs), étiquette */
function route(it, o = {}) {
  const y = it.y, tx = it.c === 2 ? [250, 350] : it.c === 1 ? [300] : [];
  const stops = [[SX, SY], [170, y], ...tx.map(x => [x, y]), [430, y], [EX, SY]];
  const idx = [0, ...tx.map((_, j) => 2 + j), stops.length - 1];
  const segs = idx.slice(0, -1).map((a, j) => stops.slice(a, idx[j + 1] + 1));
  const lab = o.crit === 'temps' ? ` · ${it.t} min` : o.crit === 'dist' ? ` · ${NUM.n(it.d)} km` : o.crit === 'deux' ? ` · ${it.t} min · ${NUM.n(it.d)} km` : '';
  return `<g ${o.k ? `data-k="${it.k}"` : ''} opacity="${o.etat === 'exclu' ? 0.2 : 1}">`
    + (o.k ? `<path class="cadre" d="${dPts(stops)}" stroke="transparent" stroke-width="26" fill="none" stroke-linejoin="round"/>` : '')
    + (o.etat === 'opt' ? `<path d="${dPts(stops)}" stroke="#fde047" stroke-width="20" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` : '')
    + segs.map((s, j) => `<path d="${dPts(s)}" stroke="${it.coul[j]}" stroke-width="7" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`).join('')
    + tx.map(x => `<circle cx="${x}" cy="${y}" r="7" fill="#fff" stroke="${ENCRE}" stroke-width="3"/>`).join('')
    + T(300, y - 14, `Itinéraire ${it.n}${lab}`, { ancre: 'middle', taille: 14, gras: 800 })
    + (it.acc ? T(300, y + 26, 'lignes accessibles aux fauteuils', { ancre: 'middle', taille: 13, c: VERT }) : '')
    + '</g>';
}
/* le plan du métro (dessiné à chaque étape) : o = { etats, crit, cles } ; rend les groupes des itinéraires */
function carte(S, o = {}) {
  S.dessine(`<g><rect x="20" y="20" width="540" height="150" rx="14" fill="#eef2ff"/><path d="M20 170H560" stroke="${IND}" stroke-width="2" stroke-dasharray="6 6" opacity=".5"/>
    ${T(548, 42, 'zone 2', { ancre: 'end', taille: 13, c: IND })}${T(548, 404, 'zone 1', { ancre: 'end', taille: 13, c: IND })}</g>`);
  const rs = ITI.map(it => S.dessine(route(it, { etat: o.etats?.[it.k], crit: o.crit, k: (o.cles || []).includes(it.k) })));
  S.dessine(`<g><circle cx="${SX}" cy="${SY}" r="13" fill="#fff" stroke="${ENCRE}" stroke-width="4"/><circle cx="${EX}" cy="${SY}" r="13" fill="#fff" stroke="${ENCRE}" stroke-width="4"/>
    ${T(SX - 20, SY + 5, 'Départ', { ancre: 'end', taille: 15, gras: 800 })}${T(EX + 20, SY + 5, 'École', { ancre: 'start', taille: 15, gras: 800 })}</g>`);
  return rs;
}
const info = (S, ls, pas = 30) => S.dessine(`<g>${lignes(598, 60, ls, pas)}</g>`);

/* barres « production » et « dépense » (diapo 4) */
const BARRES = [{ t: 'Optimiser une production', u: 'kg', v: [120, 80, 150], sens: 'max', e: 1.5 }, { t: 'Optimiser une dépense', u: '€', v: [45, 30, 60], sens: 'min', e: 3.6 }];
function barres(b) {
  const best = b.v.indexOf(b.sens === 'max' ? Math.max(...b.v) : Math.min(...b.v));
  let s = `<path d="M50 340H460" stroke="${GRIS}" stroke-width="2"/>` + T(50, 50, b.t, { taille: 17, gras: 800 });
  b.v.forEach((v, i) => {
    const x = 110 + i * 130, h = v * b.e;
    s += `<rect x="${x - 40}" y="${340 - h}" width="80" height="${h}" rx="6" fill="${i === best ? IND : '#c7d2fe'}"/>`
      + T(x, 330 - h, `${v} ${b.u}`, { ancre: 'middle', taille: 15, gras: 800, c: i === best ? IND : GRIS })
      + T(x, 364, `Choix ${'ABC'[i]}`, { ancre: 'middle', taille: 14, c: GRIS });
  });
  const up = b.sens === 'max';
  return s + D.fleche(515, up ? 320 : 110, 515, up ? 110 : 320, { couleur: IND, ep: 5 }) + T(515, 92, up ? 'maximiser' : 'minimiser', { ancre: 'middle', taille: 15, gras: 800, c: IND });
}
/* l'intérêt de l'optimisation (diapo 5) : trois cartes */
const INTERETS = [{ k: 'c1', t: 'Réduire des coûts', s: 'financiers, énergétiques…', sens: 'minimiser' },
  { k: 'c2', t: 'Réduire le temps ou la durée', s: "d'une activité", sens: 'minimiser' },
  { k: 'c3', t: 'Augmenter les profits', s: '', sens: 'maximiser' }];
const carteInteret = (I, i, vu) => `<g data-k="${I.k}">${cadre(40, 50 + i * 110, 500, 84, { fond: vu ? '#eef2ff' : '#fff', trait: vu ? IND : '#c9d3e6' }).replace('<rect', '<rect class="cadre"')}
  ${T(64, 86 + i * 110, I.t, { taille: 17, gras: 800 })}${I.s ? T(64, 110 + i * 110, I.s, { taille: 14, c: GRIS }) : ''}
  ${vu ? T(516, 98 + i * 110, '→ ' + I.sens, { ancre: 'end', taille: 17, gras: 800, c: IND }) : ''}</g>`;

/* le panier (diapo 7) : un axe en euros, des paniers posés dessus */
const EUR = v => 60 + (v - 30) * 12;
const axeEuros = () => `<path d="M50 300H550" stroke="${GRIS}" stroke-width="2.5"/>` + [30, 40, 50, 60, 70].map(v => `<path d="M${EUR(v)} 294V306" stroke="${GRIS}" stroke-width="2"/>${T(EUR(v), 326, v + ' €', { ancre: 'middle', taille: 14, c: GRIS })}`).join('');
const seuil = () => `<rect x="50" y="138" width="${EUR(50) - 50}" height="172" fill="#fecaca" opacity=".45"/><path d="M${EUR(50)} 138V312" stroke="${ROUGE}" stroke-width="3" stroke-dasharray="7 6"/>`
  + T(EUR(50) + 10, 156, 'plus de 50 € : port offert →', { taille: 14, gras: 800, c: ROUGE });
function panier(v, nom, etat, k) {
  const x = EUR(v), f = etat === 'opt' ? IND : etat === 'exclu' ? '#e5e7eb' : '#c7d2fe';
  return `<g ${k ? `data-k="${k}"` : ''} opacity="${etat === 'exclu' ? 0.45 : 1}">${k ? `<rect class="cadre" x="${x - 30}" y="208" width="60" height="88" rx="10" fill="transparent" stroke="transparent" stroke-width="2"/>` : ''}
    <path d="M${x - 13} 254l5-14h16l5 14" fill="none" stroke="${ENCRE}" stroke-width="2.5"/><path d="M${x - 22} 254h44l-7 28h-30z" fill="${f}" stroke="${ENCRE}" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="${x - 9}" cy="${288}" r="4" fill="${ENCRE}"/><circle cx="${x + 9}" cy="288" r="4" fill="${ENCRE}"/>
    ${nom ? T(x, 273, nom, { ancre: 'middle', taille: 13, gras: 800, c: etat === 'opt' ? '#fff' : ENCRE }) : ''}
    ${T(x, 230, v + ' €', { ancre: 'middle', taille: 15, gras: 800, c: etat === 'opt' ? IND : ENCRE })}
    ${etat === 'opt' ? NUM.etiquette(x, 196, 'optimal', IND, { taille: 13 }) : ''}</g>`;
}
const PANIERS = [['A', 38], ['B', 56], ['C', 52], ['D', 64]];

/* le carnet */
function carnet(o) {
  const cols = ['It.', 'Temps', ...(o.dist ? ['Dist.'] : []), 'Corr.', 'Fauteuil', 'Zone'];
  const rows = ITI.map(it => [it.n, `${it.t} min`, ...(o.dist ? [`${NUM.n(it.d)} km`] : []), it.c, it.acc ? 'oui' : 'non', it.z]);
  let h = H.env('data', 'Le métro', 'Départ → École', `<div class="m1-t">${H.table(cols, rows)}</div>`);
  let op = '';
  if (o.prod) op += H.champ('Une production', 'maximiser');
  if (o.dep) op += H.champ('Une dépense', 'minimiser');
  if (o.interets) op += H.champ('Coûts, durée', 'minimiser') + H.champ('Profits', 'maximiser');
  if (o.carbone) op += H.champ('Empreinte carbone', 'minimiser');
  if (o.criteres) op += H.champ('Le meilleur', 'dépend du critère');
  if (o.quant) op += H.champ('Quantité (minimum)', '22 min');
  if (o.config) op += H.champ('Configuration (minimiseur)', 'itinéraire 1');
  if (o.configDist) op += H.champ('Critère distance', 'itinéraire 3 ; 7,4 km');
  if (op) h += H.env('paquet', 'Optimiser', 'le meilleur, selon un critère', op);
  let ct = '';
  if (o.panier) ct += H.champ('Panier de plus de 50 €', 'C : 52 €');
  if (o.panierQ) ct += H.champ('Paniers 47, 53, 59 €', '53 €');
  (o.contraintes || []).forEach(j => { ct += H.champ(CONTR[j].nom, `itinéraire ${CONTR[j].opt.n}`); });
  if (o.combo) ct += H.champ('Zone 1 et ≤ 1 corresp.', 'itinéraire 4');
  if (ct) h += H.env('trame', 'Sous contraintes', 'la solution change', ct);
  return h + (o.vide ? H.vide(o.vide) : '');
}
const acquis = (i, rep) => ({ prod: i >= 1, dep: i >= 1, interets: i >= 1, carbone: i > 1 || (i === 1 && rep),
  dist: i >= 2, criteres: i >= 2, quant: i >= 3, config: i >= 3, configDist: i > 3 || (i === 3 && rep),
  panier: i >= 4, panierQ: i > 4 || (i === 4 && rep), contraintes: i >= 5 ? [0, 1, 2] : [], combo: i > 5 || (i === 5 && rep) });

JEU.niveau('m1-n1', {
  vue: '0 0 900 420',
  large: true,
  panneauTitre: 'Le carnet',
  description: 'Un plan de métro avec quatre itinéraires de Départ à École, deux zones tarifaires, et une zone d\'information à droite',
  astuce: 'Lis « Le cours » et fais ce qu\'il demande sur la figure. Le carnet, à droite, garde ce que tu as trouvé. Flèches ← → pour avancer ou reculer.',
  init(S) { S.ajoute(S.fond.objets, cadre(580, 20, 300, 380, { fond: FOND })); },
  panneau: r => carnet({ ...acquis(r.i, r.repondu), vide: r.i === 0 ? 'Le carnet se remplira au fil des étapes.' : '' }),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le cours commence par deux problèmes de tous les jours (diapos 7 et 8).
        <p><b>Le trajet :</b> aller de la station Départ à l'École en métro. Quatre itinéraires sont possibles (sur la scène, détails dans le carnet).</p>
        <p><b>Le panier :</b> un site de vente en ligne offre les frais de port pour une commande de plus de 50 €.</p>
        <p><b>Ta mission :</b> dire ce qu'on optimise, trouver la meilleure solution, et voir ce que changent les contraintes.</p>`,
      async scene(S, r) {
        const rs = carte(S, { crit: 'temps' });
        info(S, [['Problème 1 : le trajet', IND, 17, 800], ['4 itinéraires de Départ', GRIS, 15], ["à l'École : lequel choisir ?", GRIS, 15], [''],
          ['Problème 2 : le panier', IND, 17, 800], ['frais de port offerts', GRIS, 15], ['au-delà de 50 € :', GRIS, 15], ['quel panier valider ?', GRIS, 15]]);
        if (r.anim) { rs.forEach(g => { g.style.opacity = 0; }); for (const g of rs) await S.apparait(g, 380); }
      } },

    { titre: 'Minimiser ou maximiser', source: 'Cours 1 · diapos 3 à 5',
      cours: [
        { texte: `Optimiser, c'est obtenir <b>le meilleur</b>, selon un ensemble de critères (diapo 4).
            ${H.def('Optimisation (diapo 3) :', 'chercher un <b>extremum</b> d\'une fonction : la <b>minimiser</b> ou la <b>maximiser</b> sur un ensemble. Ses entrées peuvent être soumises à des <b>contraintes</b>.')}`,
          faire: 'Regarde les deux exemples du cours.',
          action: { bascule: ['Une production', 'Une dépense'] },
          apres: ['Optimiser une production, c\'est la <b>maximiser</b> : le meilleur choix est le plus grand, C (150 kg).',
            'Optimiser une dépense, c\'est la <b>minimiser</b> : le meilleur choix est le plus petit, B (30 €).'],
          scene(S, c) {
            if (c.choix == null) { info(S, [['Choisis un exemple.', GRIS, 15]]); return; }
            S.dessine(`<g>${barres(BARRES[c.choix])}</g>`);
            info(S, c.choix === 0 ? [['Une production', GRIS, 15], ['→ maximiser', IND, 20, 800], ['le meilleur : C, 150 kg,', GRIS, 15], ['le plus grand', GRIS, 15]]
              : [['Une dépense', GRIS, 15], ['→ minimiser', IND, 20, 800], ['le meilleur : B, 30 €,', GRIS, 15], ['le plus petit', GRIS, 15]]);
          },
          panneau: c => carnet({ ...acquis(1, false), prod: c.vus.has(0), dep: c.vus.has(1), interets: false, carbone: false }) },
        { texte: 'Pourquoi optimiser ? Le cours cite trois intérêts (diapo 5).',
          faire: 'Ouvre les trois cartes.',
          action: { clic: INTERETS.map(I => I.k) },
          apres: 'Deux minimisations, une maximisation. Le cours ajoute que ces points sont importants : ils <b>clarifient le problème mathématique</b> caché derrière l\'optimisation.',
          scene(S, c) {
            S.dessine(`<g>${INTERETS.map((I, i) => carteInteret(I, i, c.vus.has(I.k))).join('')}</g>`);
            const d = INTERETS.find(I => I.k === c.dernier);
            info(S, d ? [[d.t, GRIS, 15], ['→ ' + d.sens, IND, 20, 800]] : [['Clique sur une carte.', GRIS, 15]]);
          },
          panneau: c => carnet({ ...acquis(1, false), interets: c.fait, carbone: false }) }],
      texte: 'Retour à la mission : pour un trajet, le cours cite aussi l\'<b>empreinte carbone</b> (diapo 6).',
      q: { p: 'Optimiser l\'empreinte carbone du trajet, c\'est…', o: [
        ['La minimiser', true, 'Comme un coût ou une dépense : le meilleur trajet est celui qui en produit le moins.'],
        ['La maximiser', false, 'Une empreinte carbone est un coût pour la planète : on veut la plus petite, comme une dépense.'],
        ['Ni l\'un ni l\'autre', false, 'C\'est une quantité qu\'on mesure par un nombre : on peut comparer deux trajets, donc l\'optimiser. Ici, la minimiser.']] },
      scene(S, r) {
        carte(S, { crit: 'temps' });
        info(S, [['Un critère de la diapo 6 :', GRIS, 15], ["l'empreinte carbone", IND, 18, 800], ['du trajet', IND, 18, 800], [''],
          [r.repondu ? '→ la minimiser' : 'minimiser ou maximiser ?', r.repondu ? VERT : GRIS, r.repondu ? 18 : 15, 800]]);
      } },

    { titre: 'Le critère', source: 'Cours 1 · diapo 6',
      cours: [
        { texte: `Pour un trajet, le cours propose plusieurs critères : le <b>temps de parcours</b>, la <b>distance parcourue</b>, le <b>coût</b>, l'<b>empreinte carbone</b>.
            Minimiser ou maximiser suppose de pouvoir <b>comparer</b> : il faut une <b>relation d'ordre</b>. Ici, chaque critère donne à chaque itinéraire un <b>nombre réel</b>.`,
          faire: 'Change de critère.',
          action: { bascule: ['Temps de parcours', 'Distance parcourue'] },
          apres: ['Le plus rapide : l\'<b>itinéraire 1</b>, 22 min.', 'Le plus court : l\'<b>itinéraire 3</b>, 7,4 km. Le meilleur itinéraire <b>dépend du critère</b>.'],
          scene(S, c) {
            const crit = c.choix === 0 ? 'temps' : c.choix === 1 ? 'dist' : null;
            carte(S, { crit, etats: crit ? { [crit === 'temps' ? 'i1' : 'i3']: 'opt' } : {} });
            info(S, c.choix == null ? [['Choisis un critère.', GRIS, 15]]
              : c.choix === 0 ? [['Critère : le temps', GRIS, 15], ['22 < 25 < 28 < 33', ENCRE, 17, 800], ['→ itinéraire 1', IND, 20, 800]]
              : [['Critère : la distance', GRIS, 15], ['7,4 < 8,1 < 9,8 < 10,6', ENCRE, 17, 800], ['→ itinéraire 3', IND, 20, 800]]);
          },
          panneau: c => carnet({ ...acquis(2, false), dist: c.vus.has(1), criteres: c.fait }) }],
      texte: 'Retour à la mission : Dayan affirme « l\'itinéraire 3 est le meilleur ». Son ami répond « non, c\'est le 1 ».',
      q: { p: 'Qui a raison ?', colonne: true, o: [
        ['Les deux, chacun pour son critère : il faut d\'abord choisir le critère', true, 'Le 3 est le plus court (7,4 km), le 1 le plus rapide (22 min). « Le meilleur » n\'a de sens qu\'une fois le critère choisi.'],
        ['Dayan : 7,4 est plus petit que 22', false, 'On ne compare pas des kilomètres et des minutes : la relation d\'ordre compare les valeurs d\'un même critère.'],
        ['L\'ami : le temps est toujours le bon critère', false, 'Le cours cite quatre critères possibles pour un trajet (temps, distance, coût, empreinte carbone). Le choix du critère fait partie du problème.']] },
      scene(S, r) {
        carte(S, { crit: 'deux', etats: r.repondu ? { i1: 'opt', i3: 'opt' } : {} });
        info(S, [['Dayan : « le 3 »', ENCRE, 17, 800], ['Son ami : « le 1 »', ENCRE, 17, 800], [''],
          ...(r.repondu ? [['le 3 pour la distance,', IND, 16, 800], ['le 1 pour le temps', IND, 16, 800]] : [['Qui a raison ?', GRIS, 15]])]);
      } },

    { titre: 'Quantité et configuration', source: 'Cours 1 · diapo 6',
      cours: [
        { texte: 'Optimiser un temps de trajet donne <b>deux</b> réponses (diapo 6) : le temps <b>minimal</b>, et l\'<b>itinéraire optimal</b>, celui qui permet de l\'atteindre.',
          faire: 'Clique sur l\'itinéraire le plus rapide.',
          action: { clic: 'i1' },
          apres: `Le temps minimal, <b>22 min</b>, est la <b>quantité</b> optimale : un nombre réel. L'itinéraire 1 est la <b>configuration</b> qui l'atteint.
            Le cours insiste : distinguer le <b>minimiseur</b> (l'itinéraire) du <b>minimum</b> (22 min).`,
          scene(S, c) {
            carte(S, { crit: 'temps', cles: ['i1'], etats: c.fait ? { i1: 'opt' } : {} });
            info(S, c.fait ? [['Quantité optimale', GRIS, 15], ['22 min : le minimum', IND, 18, 800], [''], ['Configuration optimale', GRIS, 15], ['itinéraire 1 :', IND, 18, 800], ['le minimiseur', IND, 18, 800]]
              : [['Clique sur l\'itinéraire', GRIS, 15], ['le plus rapide.', GRIS, 15]]);
          },
          panneau: c => carnet({ ...acquis(3, false), quant: c.fait, config: c.fait }) }],
      texte: 'Retour à la mission : on prend maintenant la <b>distance</b> comme critère.',
      q: { p: 'Quelle est la <b>configuration</b> optimale ? (tu peux cliquer sur la carte)', o: [
        ['L\'itinéraire 3', true, 'C\'est l\'itinéraire qui atteint la plus petite distance : la configuration optimale (le minimiseur). 7,4 km est la quantité optimale (le minimum).', 'i3'],
        ['7,4 km', false, 'C\'est la quantité optimale, le minimum de la distance. La configuration, c\'est l\'itinéraire qui l\'atteint.'],
        ['L\'itinéraire 1', false, 'C\'est le plus rapide, pas le plus court : 9,8 km contre 7,4 km.', 'i1']] },
      scene(S, r) {
        carte(S, { crit: 'dist', cles: r.repondu ? [] : ['i1', 'i3'], etats: r.repondu ? { i3: 'opt' } : {} });
        info(S, r.repondu ? [['Critère : la distance', GRIS, 15], ['Configuration :', GRIS, 15], ['itinéraire 3', IND, 18, 800], ['Quantité :', GRIS, 15], ['7,4 km', IND, 18, 800]]
          : [['Critère : la distance', GRIS, 15], ['Configuration optimale ?', IND, 17, 800]]);
      } },

    { titre: 'Sous contrainte : le panier', source: 'Cours 1 · diapo 7',
      cours: [
        { texte: `Exemple 1 du cours : un site offre les frais de port pour une commande de <b>plus de 50 €</b>. On veut un panier au montant <b>aussi petit que possible</b>,
            tout en restant <b>au-dessus de 50 €</b>. Ce « au-dessus de 50 € » est une <b>contrainte</b>.`,
          faire: 'Compare les deux situations.',
          action: { bascule: ['Sans contrainte', 'Avec « plus de 50 € »'] },
          apres: ['Le plus petit montant est celui du panier A, 38 €… mais on paie les frais de port.',
            'Le panier A ne respecte pas la contrainte : on l\'écarte. Le plus petit des autres : le panier <b>C, 52 €</b>. La contrainte a <b>changé la solution</b>.'],
          scene(S, c) {
            const avec = c.choix === 1;
            S.dessine(`<g>${avec ? seuil() : ''}${axeEuros()}${PANIERS.map(([n, v]) => panier(v, n, c.choix == null ? 'normal' : avec ? (v <= 50 ? 'exclu' : v === 52 ? 'opt' : 'normal') : (v === 38 ? 'opt' : 'normal'))).join('')}</g>`);
            info(S, c.choix == null ? [['Minimiser le montant', GRIS, 15], ['du panier.', GRIS, 15]]
              : avec ? [['Contrainte :', ROUGE, 16, 800], ['plus de 50 €', ROUGE, 16, 800], ['A est écarté', GRIS, 15], ['→ panier C, 52 €', IND, 19, 800]]
              : [['Minimiser le montant', GRIS, 15], ['→ panier A, 38 €', IND, 19, 800], ['mais avec les frais', GRIS, 15], ['de port', GRIS, 15]]);
          },
          panneau: c => carnet({ ...acquis(4, false), panier: c.vus.has(1) }) }],
      texte: 'Retour à la mission : le panier. Sur un autre site, avec la même offre, Dayan hésite entre trois paniers : 47 €, 53 € et 59 €.',
      q: { p: 'Lequel valider ? (tu peux cliquer sur le panier)', o: [
        ['53 €', true, 'Il respecte la contrainte (plus de 50 €), et c\'est le plus petit de ceux qui la respectent.', 'q53'],
        ['47 €', false, 'C\'est le plus petit montant, mais il est sous 50 € : il ne respecte pas la contrainte, on paierait les frais de port.', 'q47'],
        ['59 €', false, 'Il respecte la contrainte, mais 53 € aussi, et 53 &lt; 59.', 'q59']] },
      scene(S, r) {
        S.dessine(`<g>${seuil()}${axeEuros()}${[47, 53, 59].map(v => panier(v, '', r.repondu ? (v === 53 ? 'opt' : v < 50 ? 'exclu' : 'normal') : 'normal', r.repondu ? null : 'q' + v)).join('')}</g>`);
        info(S, r.repondu ? [['47 € : sous 50 €, écarté', GRIS, 15], ['53 € et 59 € : permis', GRIS, 15], ['→ 53 €', IND, 20, 800]]
          : [['Contrainte : plus de 50 €', ROUGE, 16, 800], ['Lequel valider ?', GRIS, 15]]);
      } },

    { titre: 'Sous contraintes : le métro', source: 'Cours 1 · diapo 8',
      cours: [
        { texte: `Exemple 2 du cours : le trajet en métro, sous des contraintes différentes. On garde le critère du <b>temps</b>.
            Le cours prévient : chaque contrainte peut mener à une <b>solution différente</b>.`,
          faire: 'Applique chacune des trois contraintes du cours.',
          action: { bascule: CONTR.map(c => c.nom) },
          apres: ['Les itinéraires 1 et 3 ont 2 correspondances : écartés. Le plus rapide des autres : l\'<b>itinéraire 2</b> (25 min).',
            'Seul l\'itinéraire 4 n\'emprunte que des lignes accessibles aux fauteuils roulants : <b>itinéraire 4</b> (33 min).',
            'Les itinéraires 1 et 2 passent en zone 2 : écartés. Le plus rapide des autres : l\'<b>itinéraire 3</b> (28 min).'],
          scene(S, c) {
            const C = CONTR[c.choix];
            carte(S, { crit: 'temps', etats: C ? etatsDe(C.ok) : { i1: 'opt' } });
            info(S, C ? [['Sans contrainte : it. 1', GRIS, 15], [C.nom, ROUGE, 16, 800], [C.ecart, GRIS, 15], [`→ itinéraire ${C.opt.n}, ${C.opt.t} min`, IND, 18, 800]]
              : [['Sans contrainte :', GRIS, 15], ['itinéraire 1, 22 min', IND, 18, 800], ['Choisis une contrainte.', GRIS, 15]]);
          },
          panneau: c => carnet({ ...acquis(5, false), contraintes: [...c.vus].sort() }) }],
      texte: 'Retour à la mission : Dayan veut rester en <b>zone 1</b> et faire <b>au plus 1 correspondance</b>.',
      q: { p: 'Quel itinéraire est optimal ? (tu peux cliquer sur la carte)', o: [
        ['L\'itinéraire 4 (33 min)', true, 'Zone 1 : itinéraires 3 et 4. Au plus 1 correspondance : le 3 en a 2. Il reste le 4, le seul qui respecte les deux contraintes.', 'i4'],
        ['L\'itinéraire 3 (28 min)', false, 'Il reste en zone 1, mais il a 2 correspondances.', 'i3'],
        ['L\'itinéraire 2 (25 min)', false, 'Il a 1 correspondance, mais il passe en zone 2.', 'i2']] },
      scene(S, r) {
        carte(S, { crit: 'temps', cles: r.repondu ? [] : ['i2', 'i3', 'i4'], etats: r.repondu ? etatsDe(it => it.z === 1 && it.c <= 1) : {} });
        info(S, r.repondu ? [['Zone 1 : it. 3 et 4', GRIS, 15], ['≤ 1 corresp. : it. 2 et 4', GRIS, 15], ['→ itinéraire 4, 33 min', IND, 18, 800]]
          : [['Contraintes :', ROUGE, 16, 800], ['rester en zone 1', ROUGE, 16, 800], ['et au plus 1 corresp.', ROUGE, 16, 800]]);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais dire ce qu\'on optimise, et ce que change une contrainte.'
        + H.cle('optimiser, c\'est <b>minimiser</b> (un coût, une durée, une dépense) ou <b>maximiser</b> (une production, un profit) selon un <b>critère</b>, '
          + 'qui donne un nombre réel pour pouvoir comparer (relation d\'ordre). On distingue la <b>quantité</b> optimale (le minimum : 22 min) et la '
          + '<b>configuration</b> qui l\'atteint (le minimiseur : l\'itinéraire 1). Une <b>contrainte</b> peut changer la solution.'),
      scene(S) {
        carte(S, { crit: 'temps', etats: { i1: 'opt' } });
        info(S, [['Sans contrainte : it. 1', IND, 16, 800], ['≤ 1 corresp. : it. 2', GRIS, 15], ['Accessible : it. 4', GRIS, 15], ['Zone 1 : it. 3', GRIS, 15], ['Les deux : it. 4', GRIS, 15], [''], ['Panier : 52 € puis 53 €', GRIS, 15]]);
      } }
  ]
});
}

/* ======================================================================================================
   m1-n2 · Deux façons de chercher (diapos 10 à 15)
   ====================================================================================================== */
{
/* le diagramme de la diapo 11 (mêmes positions relatives que la figure du prof) */
const NO = { s: [350, 205], A: [420, 62], B: [470, 372], C: [90, 132] };
const AR = { sA: 15, sB: 25, sC: 21, AB: 18, AC: 17, BC: 20 };
const POSE = { sA: [369, 126], sB: [395, 299], sC: [215, 186], AB: [463, 214], AC: [251, 79], BC: [270, 267] };
const cleAr = (a, b) => (AR[a + b] != null ? a + b : b + a);
const TOURS = ['ABC', 'ACB', 'BCA', 'BAC', 'CAB', 'CBA'].map((o, i) => {
  const p = ['s', ...o, 's'], parts = p.slice(1).map((b, j) => AR[cleAr(p[j], b)]);
  return { k: 'r' + (i + 1), n: i + 1, p, parts, t: parts.reduce((a, b) => a + b) };
});
const hm = t => `${Math.floor(t / 60)} h ${String(t % 60).padStart(2, '0')}`;
const fl = p => p.join(' → ');
const boite = S => S.dessine(`<g>${cadre(560, 20, 320, 380, { fond: FOND })}</g>`);

/* le graphe : o = { chemin, n (arêtes parcourues), montre (le reste du chemin en pointillés), tok : [x, y] } */
function graphe(o = {}) {
  const ch = o.chemin || [], n = o.n || 0, faits = new Set(ch.slice(0, n).map((a, j) => cleAr(a, ch[j + 1])));
  let s = Object.keys(AR).map(k => `<path d="M${NO[k[0]]}L${NO[k[1]]}" stroke="#c9d3e6" stroke-width="4"/>`).join('');
  if (o.montre) for (let j = n; j < ch.length - 1; j++) s += NUM.arc(NO[ch[j]], NO[ch[j + 1]], { r: 26, oriente: true, couleur: '#a5b4fc', ep: 4, pointille: true });
  for (let j = 0; j < Math.min(n, ch.length - 1); j++) s += NUM.arc(NO[ch[j]], NO[ch[j + 1]], { r: 26, oriente: true, couleur: IND, ep: 6 });
  s += Object.keys(AR).map(k => NUM.etiquette(POSE[k][0], POSE[k][1], AR[k] + ' min', faits.has(k) ? IND : GRIS, { taille: 13 })).join('');
  s += Object.entries(NO).map(([k, [x, y]]) => NUM.noeud(x, y, k, { r: 24, fond: k === 's' ? '#fde68a' : '#fff' })).join('');
  if (o.tok) s += `<circle cx="${o.tok[0]}" cy="${o.tok[1]}" r="10" fill="${ORANGE}" stroke="${ENCRE}" stroke-width="2.5"/>`;
  return s;
}
/* la somme d'un itinéraire, dans la boîte de droite */
function somme(t, n, titre) {
  const parts = t.parts.slice(0, n), tot = parts.reduce((a, b) => a + b, 0);
  return lignes(580, 60, [[titre || `Itinéraire ${t.n}`, IND, 17, 800], [fl(t.p), ENCRE, 16, 700], [''],
    [parts.length ? parts.join(' + ') : 'on part de s', parts.length ? ENCRE : GRIS, 18, 800],
    [n === 4 ? `= ${t.t} min = ${hm(t.t)}` : parts.length ? `= ${tot} min` : '', n === 4 ? IND : GRIS, n === 4 ? 20 : 16, 800]], 30);
}
/* les six itinéraires, en liste cliquable */
function liste(vus, dernier, o = {}) {
  let s = T(578, 48, 'Les 6 itinéraires (diapo 11)', { taille: 14, gras: 800, c: GRIS });
  TOURS.forEach((t, j) => {
    const y = 62 + j * 40, vu = vus.has(t.k), surl = o.opt && t.t === 74, ici = t.k === dernier;
    s += `<g ${o.k ? `data-k="${t.k}"` : ''}><rect class="cadre" x="572" y="${y}" width="296" height="32" rx="9" fill="${surl ? '#fef08a' : ici ? '#eef2ff' : '#fff'}" stroke="${ici ? IND : '#c9d3e6'}" stroke-width="2"/>`
      + T(588, y + 22, String(t.n), { taille: 15, gras: 800, c: IND }) + T(608, y + 22, fl(t.p), { taille: 14 })
      + T(856, y + 22, vu ? hm(t.t) : '?', { ancre: 'end', taille: 15, gras: 800, c: vu ? ENCRE : PALE }) + '</g>';
  });
  return s;
}

/* l'enclos (diapo 12) : rectangle à l'échelle (1 m = 56 px) et courbe S(l) */
const M = 56, RX = 40, RY = 62;
const S5 = l => (5 - l) * l;
const PE = NUM.plan({ x: 480, y: 28, w: 370, h: 310, xmin: 0, xmax: 5, ymin: 0, ymax: 10, gradX: [0, 1, 2, 3, 4, 5], gradY: [0, 2, 4, 6, 8, 10], titreX: 'l (m)', titreY: 'S (m²)' });
function enclos(l, L = 5 - l, o = {}) {
  const w = L * M, h = l * M, c = '#92400e';
  return `<rect x="${RX}" y="${RY}" width="${w}" height="${h}" fill="#dcfce7" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`
    + T(RX + w / 2, RY - 14, o.cacheL ? 'L = ?' : `L = ${NUM.n(L, 2)} m`, { ancre: 'middle', taille: 15, gras: 800, c })
    + T(RX + w + 14, RY + h / 2 + 5, `l = ${NUM.n(l, 2)} m`, { taille: 15, gras: 800, c });
}
const sous = ls => lignes(40, 372, ls, 28);

/* applications, enjeux, défis (diapos 13 à 15) */
const APPS = [{ k: 'a1', t: 'GPS, Google Maps', l: ["recherche d'itinéraire,", 'mise à jour en temps réel'] },
  { k: 'a2', t: "Restauration d'images", l: ['chercher un minimiseur', "d'une certaine fonction"] },
  { k: 'a3', t: "Segmentation d'images", l: ['chercher un minimiseur', "d'une certaine fonction"] },
  { k: 'a4', t: 'Colorisation de vidéos', l: ['automatique : encore', 'un minimiseur à chercher'] }];
function carteApp(A, i, vu, o = {}) {
  const x = 30 + (i % 2) * 260, y = 40 + Math.floor(i / 2) * 140;
  return `<g ${o.k ? `data-k="${A.k}"` : ''}><rect class="cadre" x="${x}" y="${y}" width="240" height="120" rx="14" fill="${o.surl ? '#fef08a' : vu ? '#eef2ff' : '#fff'}" stroke="${vu ? IND : '#c9d3e6'}" stroke-width="2"/>`
    + T(x + 16, y + 36, A.t, { taille: 16, gras: 800 }) + (vu ? lignes(x + 16, y + 70, A.l.map(t => [t, GRIS, 14]), 24) : T(x + 16, y + 72, 'clique pour lire', { taille: 13, c: PALE })) + '</g>';
}
const LISTES = [
  { t: 'Les enjeux (diapo 14)', l: [['• résoudre un grand nombre de problèmes', ENCRE], ['• une résolution numérique suffisamment', ENCRE], ['   rapide', ENCRE], ['• et suffisamment précise', ENCRE]] },
  { t: 'Les défis (diapo 15)', l: [['Pour certaines classes (linéaire,', ENCRE], ['quadratique, convexe lisse…) :', ENCRE], ['une méthode de résolution adaptée.', ENCRE], [''], ['Mais on ne sait pas résoudre', ROUGE], ["un grand nombre de problèmes", ROUGE], ["d'optimisation à l'heure actuelle.", ROUGE]] }];

function carnet(o) {
  let h = '';
  const tours = TOURS.filter(t => (o.tours || []).includes(t.n));
  if (tours.length) h += H.env('data', 'Le tour de s', 'temps en minutes', H.table(['It.', 'Parcours', 'Durée'], tours.map(t => [t.n, t.p.join('→'), hm(t.t)]),
    { vu: o.opt ? tours.map((t, i) => (t.t === 74 ? i : -1)).filter(i => i >= 0) : [] }) + (o.opt ? H.champ('Durée minimale', '1 h 14 : it. 1 et 6') : ''));
  let e = '';
  if (o.enclos) e += H.champ('Barrière', '2 × (L + l) ≤ 10') + H.champ('Surface, l fixé', 'S(l) = (5 − l) × l');
  if (o.pts?.length) e += H.table(['l (m)', 'L (m)', 'S (m²)'], o.pts.map(l => [NUM.n(l), NUM.n(5 - l), NUM.n(S5(l))]));
  if (o.deriv) e += H.champ('Dérivée', 'S′(l) = 5 − 2 × l') + H.champ('Optimum', 'l = L = 2,5 m ; 6,25 m²');
  if (o.douze) e += H.champ('Avec 12 m', 'l = 3 m ; 9 m²');
  if (e) h += H.env('paquet', "L'enclos", 'étudier les variations', e);
  let a = '';
  if (o.apps) a += H.champ('Applications', 'GPS, images, vidéos');
  if (o.enjeux) a += H.champ('Enjeux', 'nombreux, rapide, précis');
  if (o.defis) a += H.champ('Défis', 'beaucoup restent sans méthode');
  if (o.gps) a += H.champ('GPS en temps réel', 'résolution rapide');
  if (a) h += H.env('trame', "Aujourd'hui", 'diapos 13 à 15', a);
  return h || H.vide('Le carnet se remplira au fil des étapes.');
}
const acquis = (i, rep) => ({
  tours: i === 1 ? (rep ? [1, 4] : [1]) : i >= 2 ? [1, 2, 3, 4, 5, 6] : [], opt: i > 2 || (i === 2 && rep),
  enclos: i >= 3, pts: i === 3 ? (rep ? [1, 1.5, 2, 2.5] : [1, 2, 2.5]) : i > 3 ? [1, 1.5, 2, 2.5] : [],
  deriv: i >= 4, douze: i > 4 || (i === 4 && rep), apps: i >= 5, enjeux: i >= 5, defis: i >= 5, gps: i > 5 || (i === 5 && rep) });

JEU.niveau('m1-n2', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'Le diagramme des temps de trajet entre s, A, B et C, puis l\'enclos du fermier et la courbe de sa surface',
  astuce: 'Lis « Le cours » et fais ce qu\'il demande sur la figure. Le carnet, à droite, garde ce que tu as trouvé. Flèches ← → pour avancer ou reculer.',
  panneau: r => carnet(acquis(r.i, r.repondu)),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Comment trouver une solution optimale ? Le cours montre deux façons, sur deux exemples (diapo 10).
        <p><b>Le tour :</b> partir de s, passer par les lieux A, B et C, et revenir en s, le plus vite possible. Les temps de trajet sont sur le diagramme (diapo 11).</p>
        <p><b>L'enclos :</b> un fermier a 10 m de barrière pour un enclos rectangulaire, et veut la plus grande surface (diapo 12).</p>
        <p><b>Ta mission :</b> résoudre les deux, chacun avec sa méthode.</p>`,
      async scene(S, r) {
        boite(S);
        const g = S.dessine(`<g>${graphe()}</g>`);
        S.dessine(`<g>${lignes(580, 60, [['Problème 1 : le tour', IND, 17, 800], ['de s à s par A, B et C :', GRIS, 15], ['le plus vite possible ?', GRIS, 15], [''],
          ["Problème 2 : l'enclos", IND, 17, 800], ['10 m de barrière :', GRIS, 15], ['la plus grande surface ?', GRIS, 15]], 30)}</g>`);
        if (r.anim) await S.apparait(g, 600);
      } },

    { titre: 'Additionner les durées', source: 'Cours 1 · diapo 11',
      cours: [
        { texte: `Le tour part de <b>s</b>, passe une fois par <b>A</b>, <b>B</b> et <b>C</b>, et revient en s : le cours l'appelle un <b>cycle hamiltonien</b>.
            Sa durée est la <b>somme</b> des temps de trajet du diagramme.`,
          faire: 'Fais faire au jeton l\'itinéraire 1 du cours : s → A → B → C → s.',
          action: { bouton: 'Lancer l\'itinéraire 1' },
          apres: '15 + 18 + 20 + 21 = <b>74 min</b>, soit <b>1 h 14</b> : c\'est la durée que donne la diapo 11.',
          async scene(S, c) {
            boite(S);
            const t = TOURS[0], g = S.dessine('<g></g>'), inf = S.dessine('<g></g>');
            const poser = (n, tok) => { g.innerHTML = graphe({ chemin: t.p, n, montre: true, tok }); inf.innerHTML = somme(t, n); };
            if (!c.anim) { poser(c.fait ? 4 : 0, c.fait ? null : NO.s); return; }
            for (let j = 0; j < 4; j++) {
              const [ax, ay] = NO[t.p[j]], [bx, by] = NO[t.p[j + 1]];
              await S.tween(800, k => poser(j, [ax + (bx - ax) * k, ay + (by - ay) * k]));
              poser(j + 1, [bx, by]);
              await S.pause(250);
            }
            poser(4, null);
          },
          panneau: c => carnet({ ...acquis(1, false), tours: c.fait ? [1] : [] }) }],
      texte: 'Retour à la mission : l\'itinéraire 4 du cours, s → B → A → C → s.',
      q: { p: 'Combien de minutes dure-t-il ?', saisie: {
        verifier: duree(81, 'Additionne les 4 temps : s → B, B → A, A → C, puis C → s.'), aide: 'en minutes, ou 1 h …', essai: '81',
        ex: 's → B : 25, B → A : 18, A → C : 17, C → s : 21. 25 + 18 + 17 + 21 = 81 min = 1 h 21, comme sur la diapo.' } },
      scene(S, r) {
        boite(S);
        const t = TOURS[3];
        S.dessine(`<g>${graphe({ chemin: t.p, n: r.repondu ? 4 : 0, montre: true })}</g>`);
        S.dessine(`<g>${r.repondu ? somme(t, 4) : lignes(580, 60, [['Itinéraire 4', IND, 17, 800], [fl(t.p), ENCRE, 16, 700], [''], ['… + … + … + …', GRIS, 18, 800], ['= ? min', GRIS, 16, 800]], 30)}</g>`);
      } },

    { titre: 'Tester tous les itinéraires', source: 'Cours 1 · diapo 11',
      cours: [
        { texte: 'Avec trois lieux, il y a <b>six</b> ordres de visite : les six itinéraires de la diapo 11. La méthode du cours : « <b>tester tous les itinéraires possibles</b> ».',
          faire: 'Clique sur chaque itinéraire pour calculer sa durée.',
          action: { clic: TOURS.map(t => t.k) },
          apres: 'Six itinéraires, six durées : 1 h 14, 1 h 17, 1 h 17, 1 h 21, 1 h 21, 1 h 14. On les a <b>tous testés</b> : c\'est la première façon de chercher une solution optimale.',
          scene(S, c) {
            boite(S);
            const d = TOURS.find(t => t.k === c.dernier);
            S.dessine(`<g>${graphe(d ? { chemin: d.p, n: 4 } : {})}</g>`);
            S.dessine(`<g>${liste(c.vus, c.dernier, { k: true })}${d ? lignes(578, 334, [[d.parts.join(' + '), ENCRE, 16, 800], [`= ${d.t} min = ${hm(d.t)}`, IND, 17, 800]], 28)
              : T(578, 340, 'Clique sur un itinéraire.', { taille: 15, c: GRIS })}</g>`);
          },
          panneau: c => carnet({ ...acquis(2, false), tours: [...new Set([1, 4, ...TOURS.filter(t => c.vus.has(t.k)).map(t => t.n)])].sort() }) }],
      texte: 'Retour à la mission : les six itinéraires sont testés.',
      q: { p: 'Lesquels sont optimaux ?', colonne: true, o: [
        ['Les itinéraires 1 et 6 : 1 h 14', true, 'Le temps minimal, 74 min, est atteint deux fois : l\'itinéraire 6 est le 1 parcouru dans l\'autre sens. Une seule quantité optimale, deux configurations.'],
        ['Seulement l\'itinéraire 1 : 1 h 14', false, 'Le 6 aussi : 21 + 20 + 18 + 15 = 74 min.'],
        ['Les itinéraires 4 et 5 : 1 h 21', false, 'Ce sont les plus longs. On cherche le temps minimal.']] },
      scene(S, r) {
        boite(S);
        const tous = new Set(TOURS.map(t => t.k));
        S.dessine(`<g>${graphe(r.repondu ? { chemin: TOURS[0].p, n: 4 } : {})}</g>`);
        S.dessine(`<g>${liste(tous, null, { opt: r.repondu })}${lignes(578, 334, r.repondu ? [['Minimum : 74 min = 1 h 14', IND, 16, 800], ['itinéraires 1 et 6', IND, 16, 800]] : [['Quel temps minimal ?', GRIS, 15], ['Quels itinéraires ?', GRIS, 15]], 28)}</g>`);
      } },

    { titre: 'Une surface qui dépend de l', source: 'Cours 1 · diapo 12',
      cours: [
        { texte: `Le fermier a <b>10 m</b> de barrière pour un enclos rectangulaire de longueur L et de largeur l ≤ L. Le périmètre vaut 2 × (L + l) ≤ 10,
            d'où 0 ≤ l ≤ L ≤ 5 − l. Pour l fixé, la surface est la plus grande avec L = 5 − l :${NUM.f('S(l) = L(l) × l = (5 − l) × l')}`,
          faire: 'Essaie trois largeurs.',
          action: { bascule: ['l = 1 m', 'l = 2 m', 'l = 2,5 m'] },
          apres: ['L = 4 m, S = 4 × 1 = 4 m².', 'L = 3 m, S = 3 × 2 = 6 m².', 'L = 2,5 m, S = 2,5 × 2,5 = 6,25 m² : la plus grande des trois.'],
          scene(S, c) {
            const LS = [1, 2, 2.5], l = LS[c.choix];
            let s = PE.svg + [...c.vus].map(i => PE.point(LS[i], S5(LS[i]), { r: 6, fond: i === c.choix ? ORANGE : '#fff' })).join('');
            s += l != null ? enclos(l) + sous([[`L = 5 − ${NUM.n(l)} = ${NUM.n(5 - l)} m`, GRIS, 15], [`S = ${NUM.n(5 - l)} × ${NUM.n(l)} = ${NUM.n(S5(l))} m²`, IND, 18, 800]])
              : T(40, 120, 'Choisis une largeur.', { taille: 15, c: GRIS });
            S.dessine(`<g>${s}</g>`);
          },
          panneau: c => carnet({ ...acquis(3, false), pts: [1, 2, 2.5].filter((_, i) => c.vus.has(i)) }) }],
      texte: 'Retour à la mission : le fermier essaie une largeur de <b>1,5 m</b>.',
      q: { p: 'Quelle surface S(1,5) obtient-il, en m² ?', saisie: {
        verifier: NUM.nombre(5.25, 1e-9, 'Calcule d\'abord L = 5 − 1,5, puis S = L × l.'), aide: 'un nombre, par exemple 4,5', essai: '5,25',
        ex: 'L = 5 − 1,5 = 3,5 m, et S = 3,5 × 1,5 = 5,25 m². Le point (1,5 ; 5,25) s\'ajoute sous la courbe du cours.' } },
      scene(S, r) {
        const pts = [1, 2, 2.5, ...(r.repondu ? [1.5] : [])];
        S.dessine(`<g>${PE.svg}${pts.map(l => PE.point(l, S5(l), { r: 6, fond: l === 1.5 ? ORANGE : '#fff' })).join('')}${enclos(1.5, 3.5, { cacheL: !r.repondu })}
          ${sous(r.repondu ? [['L = 5 − 1,5 = 3,5 m', GRIS, 15], ['S = 3,5 × 1,5 = 5,25 m²', IND, 18, 800]] : [['L = 5 − 1,5 = ?', GRIS, 15], ['S = L × l = ? m²', IND, 18, 800]])}</g>`);
      } },

    { titre: 'Étudier les variations', source: 'Cours 1 · diapos 3 et 12',
      cours: [
        { texte: 'Pour l\'enclos, le cours ne teste pas les largeurs une à une : il <b>étudie les variations</b> de la fonction S, qui est <b>dérivable</b> (diapo 12).',
          faire: 'Fais varier la largeur l de 0 à 5 m.',
          action: { bouton: 'Faire varier l' },
          apres: 'La surface <b>augmente</b>, atteint un sommet, puis <b>diminue</b> : c\'est la courbe de la diapo 12. Reste à trouver le sommet par le calcul.',
          async scene(S, c) {
            const g = S.dessine('<g></g>');
            const poser = (l, fin) => {
              g.innerHTML = PE.svg + PE.courbe(S5, { de: 0, a: fin ? 5 : Math.max(l, 0.001), couleur: ROUGE, n: Math.max(2, Math.round(l * 60)) })
                + PE.point(l, S5(l), { r: 7, fond: ORANGE }) + enclos(l) + sous([[`S = ${NUM.n(5 - l, 2)} × ${NUM.n(l, 2)} = ${NUM.n(S5(l), 2)} m²`, IND, 18, 800]]);
            };
            if (!c.anim) { poser(c.fait ? 2.5 : 0, c.fait); return; }
            await S.tween(5200, (k, u) => poser(5 * u, false));
            await S.pause(300);
            poser(2.5, true);
          },
          panneau: c => carnet({ ...acquis(4, false), deriv: false }) },
        { texte: `Le cours donne la dérivée de S :${NUM.f('S′(l) = 5 − 2 × l')}Son <b>signe</b> dit si S augmente ou diminue.`,
          faire: 'Regarde le signe de S′ avant, en et après 2,5.',
          action: { bascule: ['l = 1', 'l = 2,5', 'l = 4'] },
          apres: ['S′(1) = 5 − 2 = 3 &gt; 0 : S <b>augmente</b>.',
            'S′(2,5) = 5 − 5 = 0 : c\'est le sommet. <b>S<sub>max</sub> = 6,25 m²</b>, atteinte pour l = L = 2,5 m (diapo 12). Trouver l\'optimum par le calcul, c\'est le résoudre <b>analytiquement</b> (diapo 3).',
            'S′(4) = 5 − 8 = −3 &lt; 0 : S <b>diminue</b>.'],
          scene(S, c) {
            const LS = [1, 2.5, 4], l = LS[c.choix];
            let s = PE.svg + PE.courbe(S5, { de: 0, a: 5, couleur: '#fca5a5' });
            if (c.choix === 0) s += PE.courbe(S5, { de: 0, a: 2.5, couleur: VERT, ep: 5 });
            if (c.choix === 2) s += PE.courbe(S5, { de: 2.5, a: 5, couleur: ROUGE, ep: 5 });
            if (c.choix === 1) s += PE.seg(1.4, 6.25, 3.6, 6.25, { couleur: IND, ep: 3, pointille: true });
            s += l != null ? PE.point(l, S5(l), { r: 7, fond: ORANGE }) + enclos(l)
              + sous([[`S′(${NUM.n(l)}) = 5 − 2 × ${NUM.n(l)} = ${NUM.n(5 - 2 * l)}`, ENCRE, 17, 800],
                [['S′ > 0 : S augmente', 'S′ = 0 : le sommet, 6,25 m²', 'S′ < 0 : S diminue'][c.choix], [VERT, IND, ROUGE][c.choix], 17, 800]])
              : sous([['S′(l) = 5 − 2 × l', IND, 18, 800], ['Choisis une largeur.', GRIS, 15]]);
            S.dessine(`<g>${s}</g>`);
          },
          panneau: c => carnet({ ...acquis(4, false), deriv: c.fait }) }],
      texte: 'Retour à la mission : un autre fermier a <b>12 m</b> de barrière. Pour l fixé, S(l) = (6 − l) × l et S′(l) = 6 − 2 × l.',
      q: { p: 'Où S′ s\'annule-t-elle, et quelle est la surface maximale ? Écris l ; S<sub>max</sub>.', saisie: {
        verifier: NUM.nombres([3, 9], 1e-9, 'Résous 6 − 2l = 0, puis calcule S(l) en ce point.'), aide: 'l ; Smax', essai: '3 ; 9',
        ex: '6 − 2l = 0 donne l = 3 m. Alors L = 6 − 3 = 3 m et S<sub>max</sub> = 3 × 3 = 9 m² : encore un carré.' } },
      scene(S, r) {
        let s = PE.svg + PE.courbe(S5, { de: 0, a: 5, couleur: '#fca5a5' });
        if (r.repondu) s += PE.courbe(l => (6 - l) * l, { de: 0, a: 5, couleur: IND, ep: 4 }) + PE.point(3, 9, { r: 7, fond: ORANGE, label: '(3 ; 9)', dy: -14 }) + enclos(3, 3)
          + sous([['S′(3) = 6 − 2 × 3 = 0', ENCRE, 17, 800], ['S max = 3 × 3 = 9 m²', IND, 18, 800]]);
        else s += T(40, 120, '12 m de barrière', { taille: 18, gras: 800, c: '#92400e' }) + T(40, 148, 'en rose : la courbe du fermier à 10 m', { taille: 14, c: GRIS })
          + sous([['S(l) = (6 − l) × l', ENCRE, 17, 800], ['S′(l) = 6 − 2 × l', IND, 18, 800]]);
        S.dessine(`<g>${s}</g>`);
      } },

    { titre: 'À quoi ça sert ?', source: 'Cours 1 · diapos 13 à 15',
      cours: [
        { texte: 'L\'optimisation sert beaucoup en recherche d\'itinéraire, et dans d\'autres problèmes (diapo 13).',
          faire: 'Ouvre les quatre exemples du cours.',
          action: { clic: APPS.map(A => A.k) },
          apres: 'Pour le GPS s\'ajoute la <b>mise à jour en temps réel</b>. Dans les trois problèmes d\'images et de vidéos, on cherche un <b>minimiseur</b> d\'une certaine fonction, qui peut être complexe.',
          scene(S, c) {
            boite(S);
            S.dessine(`<g>${APPS.map((A, i) => carteApp(A, i, c.vus.has(A.k), { k: true })).join('')}</g>`);
            const d = APPS.find(A => A.k === c.dernier);
            S.dessine(`<g>${lignes(580, 60, d ? [[d.t, IND, 16, 800], ...d.l.map(t => [t, GRIS, 15])] : [['Clique sur un exemple.', GRIS, 15]], 30)}</g>`);
          },
          panneau: c => carnet({ ...acquis(5, false), apps: c.fait, enjeux: false, defis: false }) },
        { texte: 'Pour être utile et utilisable, l\'optimisation doit satisfaire plusieurs critères (diapo 14). Et elle a ses limites (diapo 15).',
          faire: 'Lis les deux listes.',
          action: { bascule: ['Les enjeux', 'Les défis'] },
          apres: ['Résoudre un <b>grand nombre</b> de problèmes, avec une résolution numérique <b>suffisamment rapide</b> et <b>suffisamment précise</b>.',
            'Pour certaines classes de problèmes (linéaire, quadratique, convexe lisse…), on a une méthode adaptée. Mais on <b>ne sait pas résoudre</b> un grand nombre de problèmes d\'optimisation à l\'heure actuelle.'],
          scene(S, c) {
            boite(S);
            const Lc = LISTES[c.choix];
            S.dessine(`<g>${Lc ? T(40, 60, Lc.t, { taille: 18, gras: 800, c: IND }) + lignes(40, 110, Lc.l.map(([t, col]) => [t, col, 16, 700]), 34) : T(40, 60, 'Choisis une liste.', { taille: 15, c: GRIS })}</g>`);
            S.dessine(`<g>${lignes(580, 60, c.choix === 0 ? [['3 critères :', GRIS, 15], ['beaucoup de problèmes,', IND, 16, 800], ['rapide,', IND, 16, 800], ['précis', IND, 16, 800]]
              : c.choix === 1 ? [['Une limite :', GRIS, 15], ['beaucoup de problèmes', ROUGE, 16, 800], ['restent sans méthode', ROUGE, 16, 800]] : [['Enjeux et défis', GRIS, 15]], 30)}</g>`);
          },
          panneau: c => carnet({ ...acquis(5, false), enjeux: c.vus.has(0), defis: c.vus.has(1) }) }],
      texte: 'Retour à la mission : un bouchon apparaît sur ta route, et le GPS doit proposer un nouvel itinéraire tout de suite.',
      q: { p: 'Quel critère de la diapo 14 compte le plus ici ?', colonne: true, o: [
        ['Une résolution numérique suffisamment rapide', true, 'C\'est la mise à jour en temps réel de la diapo 13 : le nouvel itinéraire ne sert que s\'il arrive vite.'],
        ['Savoir résoudre tous les problèmes d\'optimisation', false, 'Le cours dit l\'inverse (diapo 15) : on ne sait pas résoudre un grand nombre de problèmes d\'optimisation.'],
        ['Augmenter les profits', false, 'C\'est un intérêt de l\'optimisation (diapo 5), pas un critère de la diapo 14 : beaucoup de problèmes, rapide, précis.']] },
      scene(S, r) {
        boite(S);
        S.dessine(`<g>${APPS.map((A, i) => carteApp(A, i, true, { surl: i === 0 })).join('')}</g>`);
        S.dessine(`<g>${lignes(580, 60, [['Un bouchon apparaît :', GRIS, 15], ['le GPS recalcule', ENCRE, 16, 800], ["l'itinéraire tout de suite.", ENCRE, 16, 800], [''],
          [r.repondu ? '→ résolution rapide' : 'Quel critère compte ?', r.repondu ? VERT : GRIS, r.repondu ? 17 : 15, 800]], 30)}</g>`);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu as résolu les deux problèmes du cours, chacun avec sa méthode.'
        + H.cle('deux façons de chercher une solution optimale. <b>Tester tous les cas</b> : les six itinéraires du tour ; le meilleur dure 1 h 14 '
          + '(itinéraires 1 et 6). <b>Étudier les variations</b> d\'une fonction dérivable : S′(l) = 5 − 2l s\'annule en l = 2,5, d\'où S<sub>max</sub> = 6,25 m². '
          + 'Une bonne méthode résout beaucoup de problèmes, vite et précisément ; beaucoup de problèmes restent sans méthode.'),
      scene(S) {
        boite(S);
        S.dessine(`<g>${graphe({ chemin: TOURS[0].p, n: 4 })}</g>`);
        S.dessine(`<g>${lignes(580, 60, [['Tester tous les cas', IND, 17, 800], ['6 itinéraires testés :', GRIS, 15], ['1 h 14 (it. 1 et 6)', ENCRE, 17, 800], [''],
          ['Étudier les variations', IND, 17, 800], ['S′(l) = 5 − 2l = 0', GRIS, 15], ['l = 2,5 m ; 6,25 m²', ENCRE, 17, 800]], 30)}</g>`);
      } }
  ]
});
}

/* ======================================================================================================
   m1-n3 · Le vocabulaire (diapos 17 à 21)
   ====================================================================================================== */
{
const P = NUM.plan({ x: 60, y: 22, w: 400, h: 340, xmin: -1.5, xmax: 5.5, ymin: -1, ymax: 11, gradX: [-1, 0, 1, 2, 3, 4, 5], gradY: [0, 2, 4, 6, 8, 10], titreX: 'x', titreY: 'y' });
const f = x => (x - 2) ** 2 + 1, g = x => (x - 1) ** 2 + 3, h = x => 9 - (x - 3) ** 2, S5 = l => (5 - l) * l;
const courbe = (fn, c, o = {}) => P.courbe(fn, { couleur: c, ep: o.ep || 3.5, de: o.de, a: o.a, pointille: o.pointille });
const nom = (x, y, t, c) => P.texte(x, y, t, `font-size="18" font-weight="800" font-style="italic" fill="${c}"`);
const CF = () => courbe(f, IND) + nom(5.32, 9.6, 'f', IND);
const haut = (S, ls, pas = 28) => S.dessine(`<g>${lignes(510, 52, ls, pas)}</g>`);
const bas = (S, ls, pas = 28) => S.dessine(`<g>${lignes(510, 236, ls, pas)}</g>`);
/* un optimum marqué : point, pointillés vers les axes, étiquettes x* (axe horizontal) et valeur (axe vertical) */
function marque(x, y, tx, ty, o = {}) {
  return reperes(P, x, y) + P.point(x, y, { r: 8, fond: o.fond || IND, couleur: ENCRE })
    + (tx ? tagX(P, x, tx, IND, o.kx) : '') + (ty ? tagY(P, y, ty, ROUGE, o.ky, o.cote || 1) : '');
}
/* les trois morceaux du problème (P) (diapo 17) */
const PIECES = [{ k: 'pf', t: 'f : X → ℝ', sens: 'la fonction objectif' }, { k: 'pX', t: 'X', sens: 'un espace vectoriel' }, { k: 'pC', t: 'C ⊂ X', sens: "l'ensemble des contraintes" }];
const pieces = (vus, k) => PIECES.map((p, i) => {
  const y = 112 + i * 30, w = largeur(p.t, 14);
  return NUM.etiquette(512 + w / 2, y, p.t, vus.has(p.k) ? IND : ENCRE, { taille: 14, k: k ? p.k : null, fond: vus.has(p.k) ? '#eef2ff' : '#fff' })
    + (vus.has(p.k) ? T(512 + w + 12, y + 5, p.sens, { taille: 14, c: IND }) : '');
}).join('');
const ENONCE = [['(P)  Minimiser f(x)', ENCRE, 17, 800], ['sous les contraintes x ∈ C', ENCRE, 16, 700]];
const ADM = [{ k: 'a0', x: 0 }, { k: 'a2', x: 2 }, { k: 'a35', x: 3.5 }, { k: 'a45', x: 4.5 }];
const dansC = x => x >= 3 && x <= 5;

const EX = [['f', 'min f sur X', '2', '1'], ['g', 'min g sur X', '1', '3'], ['h', 'max h sur X', '3', '9'], ['S', 'max S (enclos)', '2,5', '6,25'],
  ['f35', 'min f sur [3, 5]', '3', '2'], ['fmax', 'max f sur [3, 5]', '5', '10'], ['f10', 'min f sur [−1, 0]', '0', '5']];
function carnet(o) {
  let v = '';
  if (o.f) v += H.champ('f : X → ℝ', 'fonction objectif (critère)');
  if (o.X) v += H.champ('X', 'espace vectoriel');
  if (o.C) v += H.champ('C ⊂ X', 'ensemble des contraintes');
  if (o.min) v += H.champ('Minimiseur x*', 'f(x*) ≤ f(x) pour tout x') + H.champ('Minimum', 'la valeur f(x*)');
  if (o.max) v += H.champ('Maximiseur x*', 'f(x*) ≥ f(x) pour tout x') + H.champ('Maximum', 'la valeur f(x*)');
  if (o.adm) v += H.champ('Point admissible', 'x ∈ C');
  if (o.sol) v += H.champ('Solution optimale', 'admissible, et meilleure que tout point admissible');
  let s = v ? H.env('data', 'Le vocabulaire', 'diapos 17 à 21', v) : '';
  const ex = EX.filter(e => (o.ex || []).includes(e[0]));
  if (ex.length) s += H.env('paquet', 'Sur les figures', 'x* et sa valeur', H.table(['Problème', 'x*', 'Valeur'], ex.map(e => e.slice(1))));
  let a = '';
  if (o.admEx) a += H.champ('C = [3, 5]', '3,5 et 4,5 admissibles ; 0 et 2 non');
  if (o.l3) a += H.champ('Enclos, l = 3', 'pas admissible');
  if (a) s += H.env('trame', 'Points admissibles', 'x ∈ C ?', a);
  return s || H.vide('Le carnet se remplira au fil des étapes.');
}
const BASE = ['f', 'g', 'h', 'S'];
const acquis = (i, rep) => ({ f: i >= 1, X: i >= 1, C: i >= 1, min: i >= 2, max: i >= 3, adm: i >= 4, sol: i >= 5,
  ex: [...(i >= 2 ? ['f'] : []), ...(i > 2 || (i === 2 && rep) ? ['g'] : []), ...(i >= 3 ? ['h'] : []), ...(i > 3 || (i === 3 && rep) ? ['S'] : []),
    ...(i >= 5 ? ['f35', 'fmax'] : []), ...(i > 5 || (i === 5 && rep) ? ['f10'] : [])],
  admEx: i >= 4, l3: i > 4 || (i === 4 && rep) });

JEU.niveau('m1-n3', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'Un repère avec la courbe d\'une fonction, l\'énoncé du problème en haut à droite et une zone d\'information en bas à droite',
  astuce: 'Lis « Le cours » et fais ce qu\'il demande sur la figure. Le carnet, à droite, garde ce que tu as trouvé. Flèches ← → pour avancer ou reculer.',
  init(S) { S.ajoute(S.fond.objets, `<g>${P.svg}${cadre(490, 20, 390, 168)}${cadre(490, 198, 390, 202, { fond: FOND })}</g>`); },
  panneau: r => carnet(acquis(r.i, r.repondu)),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le cours donne un nom précis à chaque objet d'un problème d'optimisation (diapos 17 à 21). Sur la scène, la courbe d'une fonction f.
        <p><b>Ta mission :</b> savoir montrer sur une figure la fonction objectif, un minimiseur et le minimum, un maximiseur et le maximum,
        un point admissible et une solution optimale, sans jamais confondre <b>minimiseur</b> et <b>minimum</b>.</p>`,
      async scene(S, r) {
        const c = S.dessine(`<g>${CF()}</g>`);
        haut(S, [['Minimiser f', ENCRE, 17, 800], ['f(x) = (x − 2)² + 1', IND, 16, 700]]);
        bas(S, [['Le point le plus bas : son x ?', GRIS, 15], ['sa valeur ? Et avec des', GRIS, 15], ['contraintes ?', GRIS, 15]]);
        if (r.anim) await S.apparait(c, 700);
      } },

    { titre: 'Le problème (P)', source: 'Cours 1 · diapo 17',
      cours: [
        { texte: 'Le cours écrit un problème de minimisation ainsi :' + NUM.f('(P) Minimiser f(x) sous les contraintes x ∈ C') + 'Chaque lettre a un nom.',
          faire: 'Clique sur les trois morceaux de l\'encadré.',
          action: { clic: PIECES.map(p => p.k) },
          apres: '<b>f : X → ℝ</b> est la <b>fonction objectif</b>, ou le <b>critère</b> à optimiser. <b>X</b> est un <b>espace vectoriel</b> (ici, la droite des réels). <b>C ⊂ X</b> est l\'<b>ensemble des contraintes</b>.',
          scene(S, c) {
            S.dessine(`<g>${CF()}</g>`);
            haut(S, ENONCE);
            S.dessine(`<g>${pieces(c.vus, true)}</g>`);
            const d = PIECES.find(p => p.k === c.dernier);
            bas(S, d ? [[d.t, ENCRE, 17, 800], [d.sens, IND, 17, 800]] : [['Clique sur un morceau.', GRIS, 15]]);
          },
          panneau: c => carnet({ ...acquis(1, false), f: c.vus.has('pf'), X: c.vus.has('pX'), C: c.vus.has('pC') }) }],
      texte: 'Retour à la mission : le fermier du niveau 2 cherche à <b>maximiser S(l) = (5 − l) × l</b> sous les contraintes <b>0 ≤ l ≤ L ≤ 5 − l</b>.',
      q: { p: 'Quelle est la fonction objectif ?', colonne: true, o: [
        ['S, la surface de l\'enclos', true, 'C\'est le critère qu\'on optimise (ici, qu\'on maximise). l est la variable, et 0 ≤ l ≤ L ≤ 5 − l décrit l\'ensemble C des contraintes.'],
        ['l, la largeur', false, 'l est la variable : c\'est elle qu\'on choisit. La fonction objectif est ce qu\'on veut rendre le plus grand : S(l).'],
        ['0 ≤ l ≤ L ≤ 5 − l', false, 'Ce sont les contraintes : elles décrivent l\'ensemble C des largeurs permises.']] },
      scene(S, r) {
        S.dessine(`<g>${courbe(S5, VERT, { de: 0, a: 5 })}${nom(4.8, 2.6, 'S', VERT)}</g>`);
        haut(S, [['Maximiser S(l) = (5 − l) × l', ENCRE, 17, 800], ['sous 0 ≤ l ≤ L ≤ 5 − l', ENCRE, 16, 700], ['(ici, x = l)', GRIS, 14]]);
        bas(S, r.repondu ? [['S : la fonction objectif', IND, 16, 800], ['l : la variable', GRIS, 15], ['0 ≤ l ≤ L ≤ 5 − l :', GRIS, 15], ['les contraintes', GRIS, 15]] : [['Quelle est la fonction', GRIS, 15], ['objectif ?', GRIS, 15]]);
      } },

    { titre: 'Minimiseur et minimum', source: 'Cours 1 · diapo 18',
      cours: [
        { texte: `Sans contrainte (C = X), on cherche le point le plus bas de la courbe.
            ${H.def('Minimiseur, minimum (diapo 18) :', 'x* ∈ X est un <b>minimiseur</b> de f si, pour tout x ∈ X, f(x*) ≤ f(x). La valeur f(x*) est alors le <b>minimum</b> de f.')}`,
          faire: 'Clique sur le point le plus bas de la courbe.',
          action: { clic: 'bas' },
          apres: 'Le minimiseur se lit sur l\'axe horizontal : <b>x* = 2</b>. Le minimum, sur l\'axe vertical : <b>f(x*) = 1</b>. On dit aussi que x* est une <b>solution optimale</b> du problème « minimiser f sur X ».',
          scene(S, c) {
            S.dessine(`<g>${CF()}${c.fait ? marque(2, 1, 'x* = 2', 'f(x*) = 1') : P.point(2, 1, { r: 8, fond: '#fff', k: 'bas' })}</g>`);
            haut(S, [['Minimiser f sur X', ENCRE, 17, 800], ['sans contrainte : C = X', GRIS, 15], ['f(x) = (x − 2)² + 1', IND, 16, 700]]);
            bas(S, c.fait ? [['minimiseur : x* = 2', IND, 18, 800], ["(sur l'axe horizontal)", GRIS, 14], ['minimum : f(x*) = 1', ROUGE, 18, 800], ["(sur l'axe vertical)", GRIS, 14]] : [['Où est le point', GRIS, 15], ['le plus bas ?', GRIS, 15]]);
          },
          panneau: c => carnet({ ...acquis(2, false), min: c.fait, ex: c.fait ? ['f'] : [] }) },
        { texte: '« Pour tout x ∈ X » : aucun point de la courbe n\'est plus bas que f(x*) = 1.',
          faire: 'Promène x sur toute la courbe.',
          action: { bouton: 'Promener x' },
          apres: 'Partout, f(x) ≥ 1 = f(2) : 2 est bien un minimiseur, et 1 le minimum.',
          async scene(S, c) {
            haut(S, [['Minimiser f sur X', ENCRE, 17, 800], ['sans contrainte : C = X', GRIS, 15], ['f(x) = (x − 2)² + 1', IND, 16, 700]]);
            S.dessine(`<g>${CF()}${P.seg(-1.5, 1, 5.5, 1, { couleur: ROUGE, ep: 2, pointille: true })}${marque(2, 1, 'x* = 2', 'f(x*) = 1')}</g>`);
            const g = S.dessine('<g></g>'), inf = S.dessine('<g></g>');
            const poser = x => { g.innerHTML = P.point(x, f(x), { r: 7, fond: ORANGE }); inf.innerHTML = lignes(510, 236, [[`x = ${NUM.n(x, 1)}`, ENCRE, 17, 800], [`f(x) = ${NUM.n(f(x), 2)} ≥ 1`, ROUGE, 18, 800]], 28); };
            if (!c.anim) { if (c.fait) inf.innerHTML = lignes(510, 236, [['partout, f(x) ≥ 1', ROUGE, 18, 800], ['= f(x*)', ROUGE, 18, 800]], 28); else poser(-1); return; }
            await S.tween(4500, (k, u) => poser(-1 + 6.1 * u));
            g.innerHTML = '';
            inf.innerHTML = lignes(510, 236, [['partout, f(x) ≥ 1', ROUGE, 18, 800], ['= f(x*)', ROUGE, 18, 800]], 28);
          },
          panneau: () => carnet({ ...acquis(2, false), ex: ['f'] }) }],
      texte: 'Retour à la mission : une autre fonction, <b>g(x) = (x − 1)² + 3</b>, en bleu.',
      q: { p: 'Quel est le <b>minimum</b> de g ? (tu peux cliquer sur l\'étiquette d\'un axe)', o: [
        ['3', true, 'Le minimum est la valeur g(x*), lue sur l\'axe vertical : g(1) = 3. Le minimiseur, lui, est x* = 1.', 'ty3'],
        ['1', false, 'C\'est le minimiseur x*, lu sur l\'axe horizontal. Le minimum est la valeur g(x*) = 3.', 'tx1'],
        ['(1, 3)', false, 'C\'est le point le plus bas de la courbe : son abscisse 1 est le minimiseur, son ordonnée 3 est le minimum.']] },
      scene(S, r) {
        S.dessine(`<g>${courbe(g, BLEU)}${nom(4.1, 10.3, 'g', BLEU)}${marque(1, 3, '1', '3', { fond: r.repondu ? BLEU : '#fff', kx: r.repondu ? null : 'tx1', ky: r.repondu ? null : 'ty3' })}</g>`);
        haut(S, [['Minimiser g sur X', ENCRE, 17, 800], ['g(x) = (x − 1)² + 3', BLEU, 16, 700]]);
        bas(S, r.repondu ? [['minimiseur : x* = 1', IND, 18, 800], ['minimum : g(x*) = 3', ROUGE, 18, 800]] : [['Le point le plus bas de g.', GRIS, 15], ['Quel est le minimum ?', GRIS, 15]]);
      } },

    { titre: 'Maximiseur et maximum', source: 'Cours 1 · diapo 19',
      cours: [
        { texte: `De la même manière, le cours définit le point le plus haut.
            ${H.def('Maximiseur, maximum (diapo 19) :', 'x* ∈ X est un <b>maximiseur</b> de f si, pour tout x ∈ X, f(x*) ≥ f(x). La valeur f(x*) est alors le <b>maximum</b> de f.')}`,
          faire: 'Clique sur le point le plus haut de la courbe orange, h(x) = 9 − (x − 3)².',
          action: { clic: 'haut' },
          apres: 'Maximiseur <b>x* = 3</b> (axe horizontal), maximum <b>h(x*) = 9</b> (axe vertical). x* est une <b>solution optimale</b> du problème « maximiser h sur X ».',
          scene(S, c) {
            S.dessine(`<g>${courbe(h, ORANGE)}${nom(5.25, 5.6, 'h', '#b45309')}${c.fait ? marque(3, 9, 'x* = 3', 'h(x*) = 9', { fond: ORANGE }) : P.point(3, 9, { r: 8, fond: '#fff', k: 'haut' })}</g>`);
            haut(S, [['Maximiser h sur X', ENCRE, 17, 800], ['h(x) = 9 − (x − 3)²', '#b45309', 16, 700]]);
            bas(S, c.fait ? [['maximiseur : x* = 3', IND, 18, 800], ['maximum : h(x*) = 9', ROUGE, 18, 800]] : [['Où est le point', GRIS, 15], ['le plus haut ?', GRIS, 15]]);
          },
          panneau: c => carnet({ ...acquis(3, false), max: c.fait, ex: ['f', 'g', ...(c.fait ? ['h'] : [])] }) }],
      texte: 'Retour à la mission : la surface de l\'enclos du niveau 2, <b>S(l) = (5 − l) × l</b> (diapo 12), en vert.',
      q: { p: 'Écris son maximiseur et son maximum : l* ; S(l*).', saisie: {
        verifier: NUM.nombres([2.5, 6.25], 1e-9, 'Le maximiseur se lit sur l\'axe horizontal, le maximum sur l\'axe vertical (diapo 12).'), aide: 'l* ; S(l*)', essai: '2,5 ; 6,25',
        ex: 'Maximiseur l* = 2,5 m (la largeur qu\'on choisit), maximum S(l*) = 6,25 m² (la plus grande surface).' } },
      scene(S, r) {
        S.dessine(`<g>${courbe(S5, VERT, { de: 0, a: 5 })}${nom(4.8, 2.6, 'S', VERT)}${r.repondu ? reperes(P, 2.5, 6.25) + P.point(2.5, 6.25, { r: 8, fond: VERT, label: '(2,5 ; 6,25)', dy: -16 }) + tagX(P, 2.5, 'l* = 2,5', IND) : ''}</g>`);
        haut(S, [['Maximiser S(l) = (5 − l) × l', ENCRE, 17, 800], ['(ici, x = l)', GRIS, 14]]);
        bas(S, r.repondu ? [['maximiseur : l* = 2,5 m', IND, 18, 800], ['maximum : S(l*) = 6,25 m²', ROUGE, 18, 800]] : [['maximiseur l* = ?', GRIS, 16], ['maximum S(l*) = ?', GRIS, 16]]);
      } },

    { titre: 'Point admissible', source: 'Cours 1 · diapo 20',
      cours: [
        { texte: `Ajoutons des contraintes : <b>C = [3, 5]</b>, en vert sur l'axe.
            ${H.def('Point admissible (diapo 20) :', 'x ∈ X est un <b>point admissible</b> du problème (P) si x ∈ C. Le cours appelle « admissible » l\'ensemble de ces points.')}`,
          faire: 'Clique sur les quatre points marqués.',
          action: { clic: ADM.map(a => a.k) },
          apres: '3,5 et 4,5 sont dans C : ce sont des <b>points admissibles</b>. 0 et 2 ne le sont pas, même si f y est plus petite.',
          scene(S, c) {
            S.dessine(`<g>${bandeC(P, 3, 5, { label: 'C' })}${CF()}${ADM.map(a => {
              const vu = c.vus.has(a.k), ok = dansC(a.x);
              return (vu ? P.seg(a.x, 0, a.x, f(a.x), { couleur: ok ? VERT : ROUGE, ep: 2, pointille: true }) + tagX(P, a.x, NUM.n(a.x), ok ? VERT : ROUGE) : '')
                + P.point(a.x, f(a.x), { r: 8, k: a.k, fond: vu ? (ok ? VERT : ROUGE) : '#fff' });
            }).join('')}</g>`);
            haut(S, [...ENONCE, ['C = [3, 5]', VERT, 17, 800]]);
            const d = ADM.find(a => a.k === c.dernier);
            bas(S, d ? (dansC(d.x) ? [[`x = ${NUM.n(d.x)}`, ENCRE, 17, 800], [`${NUM.n(d.x)} ∈ [3, 5] :`, VERT, 17, 800], ['point admissible', VERT, 17, 800]]
              : [[`x = ${NUM.n(d.x)}`, ENCRE, 17, 800], [`${NUM.n(d.x)} ∉ [3, 5] :`, ROUGE, 17, 800], ['pas admissible', ROUGE, 17, 800]]) : [['Clique sur un point.', GRIS, 15]]);
          },
          panneau: c => carnet({ ...acquis(4, false), admEx: c.fait }) }],
      texte: 'Retour à la mission : l\'enclos, avec les contraintes <b>0 ≤ l ≤ L ≤ 5 − l</b>.',
      q: { p: 'La largeur l = 3 m est-elle un point admissible ?', colonne: true, o: [
        ['Non : il faudrait 3 ≤ L ≤ 5 − 3 = 2, c\'est impossible', true, 'Avec l = 3, la contrainte l ≤ L ≤ 5 − l devient 3 ≤ L ≤ 2 : aucune longueur ne convient. l = 3 n\'est pas dans C. Les largeurs admissibles vérifient l ≤ 5 − l, soit l ≤ 2,5.'],
        ['Oui : 3 est entre 0 et 5', false, 'La contrainte n\'est pas seulement 0 ≤ l ≤ 5 : il faut aussi l ≤ L ≤ 5 − l, ici 3 ≤ L ≤ 2.'],
        ['Oui : la surface S(3) = 2 × 3 = 6 m² est positive', false, 'Être admissible, c\'est être dans C, pas avoir une bonne valeur. Ici l ≤ L ≤ 5 − l impose 3 ≤ L ≤ 2 : impossible.']] },
      scene(S, r) {
        S.dessine(`<g>${r.repondu ? bandeC(P, 0, 2.5, { label: 'C' }) : ''}${courbe(S5, VERT, { de: 0, a: 5 })}${nom(4.8, 2.6, 'S', VERT)}${P.point(3, 6, { r: 8, fond: r.repondu ? ROUGE : '#fff' })}${tagX(P, 3, 'l = 3', r.repondu ? ROUGE : ENCRE)}</g>`);
        haut(S, [['Maximiser S(l) = (5 − l) × l', ENCRE, 17, 800], ['sous 0 ≤ l ≤ L ≤ 5 − l', ENCRE, 16, 700]]);
        bas(S, r.repondu ? [['l = 3 : 3 ≤ L ≤ 2', ROUGE, 17, 800], ['impossible : pas admissible', ROUGE, 17, 800], ['C : 0 ≤ l ≤ 2,5', VERT, 17, 800]] : [['l = 3 m', ENCRE, 17, 800], ['admissible ?', GRIS, 15]]);
      } },

    { titre: 'Solution optimale', source: 'Cours 1 · diapos 20 et 21',
      cours: [
        { texte: H.def('Solution optimale (diapo 20) :', 'x* est une solution optimale du problème de minimisation (P) si <b>1.</b> x* est un point admissible, et <b>2.</b> pour tout x admissible, f(x*) ≤ f(x).'),
          faire: 'Compare le problème sans contrainte et avec C = [3, 5].',
          action: { bascule: ['Sans contrainte', 'Avec C = [3, 5]'] },
          apres: ['Tout x est admissible : le plus bas de la courbe, x* = 2, minimum 1.',
            'x = 2 n\'est plus admissible. Parmi les points de C, le plus bas est au bord : <b>x* = 3</b>, minimum <b>f(3) = 2</b>. La contrainte a changé la solution.'],
          scene(S, c) {
            const avec = c.choix === 1;
            S.dessine(`<g>${avec ? bandeC(P, 3, 5, { label: 'C' }) : ''}${CF()}${c.choix == null ? '' : avec ? P.point(2, 1, { r: 7, fond: '#fff', couleur: PALE }) + marque(3, 2, 'x* = 3', 'f(x*) = 2', { cote: -1 }) : marque(2, 1, 'x* = 2', 'f(x*) = 1')}</g>`);
            haut(S, avec ? [...ENONCE, ['C = [3, 5]', VERT, 17, 800]] : [['Minimiser f sur X', ENCRE, 17, 800], ['C = X', GRIS, 15]]);
            bas(S, c.choix == null ? [['Choisis un cas.', GRIS, 15]] : avec ? [['2 n\'est plus admissible', GRIS, 15], ['le plus bas des admissibles :', GRIS, 15], ['x* = 3 ; minimum f(3) = 2', IND, 18, 800]]
              : [['tout x est admissible', GRIS, 15], ['x* = 2 ; minimum f(2) = 1', IND, 18, 800]]);
          },
          panneau: c => carnet({ ...acquis(5, false), sol: c.fait, ex: [...BASE, ...(c.vus.has(1) ? ['f35'] : [])] }) },
        { texte: 'Pour un problème de <b>maximisation</b>, la définition est la même avec <b>f(x*) ≥ f(x)</b> pour tout x admissible (diapo 21).',
          faire: 'Maximise f sur C = [3, 5].',
          action: { bouton: 'Chercher le point admissible le plus haut' },
          apres: 'Le plus haut point admissible est à l\'autre bord : <b>x* = 5</b>, maximum <b>f(5) = 10</b>. 1. 5 ∈ C ; 2. f(5) ≥ f(x) pour tout x de C.',
          async scene(S, c) {
            haut(S, [['(P)  Maximiser f(x)', ENCRE, 17, 800], ['sous les contraintes x ∈ C', ENCRE, 16, 700], ['C = [3, 5]', VERT, 17, 800]]);
            S.dessine(`<g>${bandeC(P, 3, 5, { label: 'C' })}${CF()}</g>`);
            const g = S.dessine('<g></g>'), inf = S.dessine('<g></g>');
            const fin = () => { g.innerHTML = marque(5, 10, 'x* = 5', 'f(x*) = 10'); inf.innerHTML = lignes(510, 236, [['le plus haut des admissibles :', GRIS, 15], ['x* = 5 ; maximum f(5) = 10', IND, 18, 800]], 28); };
            const poser = x => { g.innerHTML = P.point(x, f(x), { r: 7, fond: ORANGE }); inf.innerHTML = lignes(510, 236, [[`x = ${NUM.n(x, 1)} ∈ C`, ENCRE, 17, 800], [`f(x) = ${NUM.n(f(x), 2)}`, ROUGE, 18, 800]], 28); };
            if (!c.anim) { if (c.fait) fin(); else poser(3); return; }
            await S.tween(3500, (k, u) => poser(3 + 2 * u));
            fin();
          },
          panneau: c => carnet({ ...acquis(5, false), ex: [...BASE, 'f35', ...(c.fait ? ['fmax'] : [])] }) }],
      texte: 'Retour à la mission : on <b>minimise</b> f avec, cette fois, <b>C = [−1, 0]</b>.',
      q: { p: 'Quelle est la solution optimale x*, et le minimum ? Écris x* ; f(x*).', saisie: {
        verifier: NUM.nombres([0, 5], 1e-9, 'Sur [−1, 0], où est le point admissible le plus bas ? Calcule f en ce point avec f(x) = (x − 2)² + 1.'), aide: 'x* ; f(x*)', essai: '0 ; 5',
        ex: 'Sur [−1, 0], la courbe descend : le point admissible le plus bas est au bord droit, x* = 0, et f(0) = (0 − 2)² + 1 = 5.' } },
      scene(S, r) {
        S.dessine(`<g>${bandeC(P, -1, 0, { label: 'C' })}${CF()}${r.repondu ? P.point(0, 5, { r: 8, fond: IND, label: 'f(0) = 5', dx: 44, dy: -8 }) + tagX(P, 0, 'x* = 0', IND) : ''}</g>`);
        haut(S, [...ENONCE, ['C = [−1, 0]', VERT, 17, 800], ['f(x) = (x − 2)² + 1', IND, 16, 700]]);
        bas(S, r.repondu ? [['sur [−1, 0], f descend', GRIS, 15], ['x* = 0 (le bord droit)', IND, 18, 800], ['f(0) = (0 − 2)² + 1 = 5', ROUGE, 18, 800]] : [['x* = ?', GRIS, 16], ['f(x*) = ?', GRIS, 16]]);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais nommer chaque objet d\'un problème d\'optimisation.'
        + H.cle('pour (P) « minimiser f(x) sous les contraintes x ∈ C » : f est la <b>fonction objectif</b>, C ⊂ X l\'<b>ensemble des contraintes</b>, '
          + 'un <b>point admissible</b> est un x de C. Une <b>solution optimale</b> x* est admissible et fait au moins aussi bien que tout point admissible. '
          + 'x* est le <b>minimiseur</b> (axe horizontal), f(x*) le <b>minimum</b> (axe vertical) ; de même pour maximiseur et maximum.'),
      scene(S) {
        S.dessine(`<g>${bandeC(P, 3, 5, { label: 'C' })}${CF()}${marque(3, 2, 'x* = 3', 'f(x*) = 2', { cote: -1 })}</g>`);
        haut(S, [...ENONCE, ['C = [3, 5]', VERT, 17, 800]]);
        bas(S, [['f : fonction objectif', ENCRE, 15], ['C : les contraintes', VERT, 15], ['x* = 3 : minimiseur', IND, 15, 800], ['f(x*) = 2 : minimum', ROUGE, 15, 800], ['x* : solution optimale', ENCRE, 15]], 30);
      } }
  ]
});
}

/* ======================================================================================================
   m1-n4 · Problèmes équivalents (diapos 23 à 27)
   ====================================================================================================== */
{
/* quatre repères : PA pour F et −F, PC pour x² et −x² sur [0, 1], PB et PD (zoom) pour −x² et −y² */
const PA = NUM.plan({ x: 60, y: 22, w: 380, h: 340, xmin: -1.5, xmax: 2.5, ymin: -3, ymax: 3, gradX: [-1, 0, 1, 2], gradY: [-2, -1, 0, 1, 2], titreX: 'x' });
const PC = NUM.plan({ x: 60, y: 22, w: 380, h: 340, xmin: -0.5, xmax: 1.5, ymin: -1.5, ymax: 1.5, gradX: [0, 0.5, 1], gradY: [-1, -0.5, 0, 0.5, 1], titreX: 'x' });
const PB = NUM.plan({ x: 60, y: 22, w: 380, h: 340, xmin: -2.5, xmax: 2.5, ymin: -5, ymax: 1.5, gradX: [-2, -1, 0, 1, 2], gradY: [-4, -3, -2, -1, 0, 1], titreX: 'x ou y' });
const PD = NUM.plan({ x: 60, y: 22, w: 380, h: 340, xmin: -1.6, xmax: 1.6, ymin: -2, ymax: 0.6, gradX: [-1, -0.5, 0, 0.5, 1], gradY: [-1.5, -1, -0.5, 0, 0.5], titreX: 'x ou y' });
const OR = '#b45309';
const F = x => (x - 1) ** 2 - 2, mF = x => -F(x), moins = x => -x * x, plus = x => x * x;
const haut = (S, ls, pas = 28) => S.dessine(`<g>${lignes(490, 52, ls, pas)}</g>`);
const bas = (S, ls, pas = 28) => S.dessine(`<g>${lignes(490, 242, ls, pas)}</g>`);
const crb = (P, fn, c, de, a, o = {}) => P.courbe(fn, { de, a, couleur: c, ep: o.ep || 3.5, pointille: o.pointille });
const pt = (P, x, y, c, o = {}) => P.point(x, y, { r: o.r || 8, fond: c, couleur: ENCRE, k: o.k, label: o.label, dx: o.dx ?? 0, dy: o.dy ?? -16, ancre: o.ancre });
const jeton = (x, y, t, c, fond = '#fff') => NUM.etiquette(x, y, t, c, { taille: 14, fond });

/* étape 2 : F, −F */
const ENP = [['(P)  minimiser F(x)', IND, 17, 800], ['sous x ∈ C = [−1, 2]', ENCRE, 16, 700], ['F(x) = (x − 1)² − 2', GRIS, 15]];
const END = [['(D)  maximiser −F(x)', OR, 17, 800], ['sous x ∈ C = [−1, 2]', ENCRE, 16, 700], ['−F(x) = 2 − (x − 1)²', GRIS, 15]];
const figP = () => crb(PA, F, IND, -1, 2) + reperes(PA, 1, -2) + pt(PA, 1, -2, IND, { label: 'F(1) = −2', dy: 30 }) + tagX(PA, 1, 'x* = 1', IND, null, -17);
const figD = () => crb(PA, mF, ORANGE, -1, 2) + reperes(PA, 1, 2) + pt(PA, 1, 2, ORANGE, { label: '−F(1) = 2' }) + tagX(PA, 1, 'x* = 1', IND);
const BAS_P = [['minimiseur de F : x* = 1', IND, 17, 800], ['minimum : F(1) = −2', ROUGE, 17, 800]];
const BAS_D = [['maximiseur de −F : x* = 1', IND, 17, 800], ['maximum : −F(1) = 2', ROUGE, 17, 800], ['même x*, valeur opposée', GRIS, 15]];

/* étape 3 : le schéma de la diapo 24, (P) en haut, (P′) en bas ; M descend, N remonte */
const boite = (y, t1, t2, c) => cadre(60, y, 360, 90, { trait: c }) + T(80, y + 36, t1, { taille: 16, gras: 800, c }) + T(80, y + 66, t2, { taille: 15, c: GRIS, gras: 600 });
const schemaMN = () => boite(40, '(P)  minimiser f(x)', 'sous x ∈ C ⊂ X', IND) + boite(250, '(P′)  minimiser g(y)', 'sous y ∈ C′ ⊂ Y', OR)
  + D.fleche(300, 136, 300, 244, { couleur: IND, ep: 4 }) + T(286, 196, 'M', { ancre: 'end', taille: 18, gras: 800, c: IND })
  + D.fleche(380, 244, 380, 136, { couleur: OR, ep: 4 }) + T(394, 196, 'N', { taille: 18, gras: 800, c: OR })
  + T(80, 180, 'M : X → Y', { taille: 15, c: IND }) + T(80, 210, 'N : Y → X', { taille: 15, c: OR });
const DEF24 = [['(P) et (P′) équivalents si :', ENCRE, 16, 800], ['x* solution optimale de (P)', IND, 15, 700], ['⇒ M(x*) solution de (P′)', IND, 15, 800],
  ['y* solution optimale de (P′)', OR, 15, 700], ['⇒ N(y*) solution de (P)', OR, 15, 800]];
const EX25 = [['(P)  min −x², x ∈ [0, 1]', IND, 16, 800], ['(P′) min −y², y ∈ [−1, 1]', OR, 16, 800], ['M(x) = x ;  N(y) = |y|', ENCRE, 16, 700]];

/* étape 4 : les quatre problèmes de la diapo 26 */
const ABS = { P: ['(P)  min f(x)', 'x ∈ C'], Pp: ['(P′)  min g(y)', 'y ∈ C′'], D: ['(D)  max −f(x)', 'x ∈ C'], Dp: ['(D′)  max −g(y)', 'y ∈ C′'] };
const CON = { P: ['(P)  min −x²', 'x ∈ [0, 1]'], Pp: ['(P′)  min −y²', 'y ∈ [−1, 1]'], D: ['(D)  max x²', 'x ∈ [0, 1]'], Dp: ['(D′)  max y²', 'y ∈ [−1, 1]'] };
/* o.on : boîtes mises en avant ; o.liens : { haut, gauche, droite } en couleur ; o.diag / o.bas : '✓' ou '?' sur ce lien */
function carre4(tx, o = {}) {
  const on = o.on || [], L = o.liens || {};
  const B = (x, y, [t1, t2], c, k) => cadre(x, y, 170, 90, { trait: on.includes(k) ? c : '#c9d3e6', fond: on.includes(k) ? '#eef2ff' : '#fff' })
    + T(x + 16, y + 36, t1, { taille: 16, gras: 800, c }) + T(x + 16, y + 64, t2, { taille: 15, c: GRIS, gras: 600 });
  const lien = (x1, y1, x2, y2, oui, c = IND) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${oui ? c : '#c9d3e6'}" stroke-width="${oui ? 5 : 3}" stroke-linecap="round"/>`;
  let s = lien(210, 85, 280, 85, L.haut) + lien(125, 130, 125, 250, L.gauche) + lien(365, 130, 365, 250, L.droite)
    + T(245, 72, 'M, N', { ancre: 'middle', taille: 13, c: L.haut ? IND : GRIS }) + T(135, 196, 'diapo 23', { taille: 13, c: L.gauche ? IND : GRIS })
    + T(375, 196, 'diapo 23', { taille: 13, c: L.droite ? IND : GRIS });
  if (o.diag) s += lien(210, 130, 280, 250, true, o.diag === '?' ? ORANGE : VERT) + jeton(245, 190, o.diag, o.diag === '?' ? OR : VERT);
  if (o.bas) s += lien(210, 295, 280, 295, true, o.bas === '?' ? ORANGE : VERT) + jeton(245, 295, o.bas, o.bas === '?' ? OR : VERT);
  return s + B(40, 40, tx.P, IND, 'P') + B(280, 40, tx.Pp, OR, 'Pp') + B(40, 250, tx.D, IND, 'D') + B(280, 250, tx.Dp, OR, 'Dp');
}

/* le carnet */
const EX4 = [['F', 'min F sur [−1, 2]', '1', '−2'], ['mF', 'max −F sur [−1, 2]', '1', '2'], ['x2', 'min −x² sur [0, 1]', '1', '−1'],
  ['y2', 'min −y² sur [−1, 1]', '−1 et 1', '−1'], ['x22', 'min −x² sur [0, 2]', '2', '−4'], ['y22', 'min −y² sur [−2, 2]', '−2 et 2', '−4'],
  ['y12', 'min −y² sur [−1, 2]', '2', '−4']];
function carnet(o) {
  let s = '';
  if (o.signe) s += H.env('data', 'Minimiser ou maximiser', 'diapo 23', H.champ('(P) min f sur C', '(D) max −f sur C') + H.champ('Solution optimale', 'la même x*') + H.champ('Valeurs', 'opposées'));
  let e = '';
  if (o.MN) e += H.champ('M : X → Y', 'solution de (P) → de (P′)') + H.champ('N : Y → X', 'solution de (P′) → de (P)');
  if (o.ex25) e += H.champ('Diapo 25', 'M(x) = x ; N(y) = |y|');
  if (o.D26) e += H.champ('(P) et (D′)', 'équivalents aussi') + H.champ('(D) et (D′)', 'équivalents aussi');
  if (e) s += H.env('paquet', 'Problèmes équivalents', 'diapos 24 à 26', e);
  if (o.unic) s += H.env('trame', 'Unicité', 'diapo 27', H.champ('Le minimum', 'unique, s\'il existe') + H.champ('Les minimiseurs', 'pas forcément uniques'));
  const ex = EX4.filter(x => (o.ex || []).includes(x[0]));
  if (ex.length) s += H.env('segment', 'Sur les figures', 'solution et valeur', `<div class="m1-t">${H.table(['Problème', 'x* ou y*', 'Valeur'], ex.map(x => x.slice(1)))}</div>`);
  return s || H.vide('Le carnet se remplira au fil des étapes.');
}
const acquis = (i, rep) => ({ signe: i >= 1, MN: i >= 2, ex25: i >= 2, D26: i >= 3, unic: i >= 4,
  ex: [...(i >= 1 ? ['F', 'mF'] : []), ...(i > 1 || (i === 1 && rep) ? ['x2'] : []), ...(i >= 2 ? ['y2'] : []), ...(i > 2 || (i === 2 && rep) ? ['x22'] : []),
    ...(i >= 4 ? ['y22'] : []), ...(i > 4 || (i === 4 && rep) ? ['y12'] : [])] });

JEU.niveau('m1-n4', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'Un repère avec les courbes des problèmes (ou un schéma des problèmes équivalents), l\'énoncé en haut à droite et une zone d\'information en bas à droite',
  astuce: 'Lis « Le cours » et fais ce qu\'il demande sur la figure. Le carnet, à droite, garde ce que tu as trouvé. Flèches ← → pour avancer ou reculer.',
  init(S) { S.ajoute(S.fond.objets, `<g>${cadre(470, 20, 410, 180)}${cadre(470, 210, 410, 190, { fond: FOND })}</g>`); },
  panneau: r => carnet(acquis(r.i, r.repondu)),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Deux problèmes d'allure différente peuvent avoir « les mêmes » solutions optimales (diapos 23 à 27). Sur la scène, les deux
        problèmes de la diapo 25 : en bleu, minimiser −x² sur [0, 1] ; en orange, minimiser −y² sur [−1, 1].
        <p><b>Ta mission :</b> passer d'un problème de minimisation à un problème de maximisation, reconnaître deux problèmes
        <b>équivalents</b>, retrouver les solutions de l'un à partir de celles de l'autre, et compter minimum et minimiseurs.</p>`,
      async scene(S, r) {
        S.dessine(`<g>${PD.svg}</g>`);
        const c = S.dessine(`<g>${crb(PD, moins, ORANGE, -1, 1, { ep: 7 })}${crb(PD, moins, IND, 0, 1)}</g>`);
        haut(S, [['(P)  minimiser −x²', IND, 17, 800], ['sous x ∈ [0, 1]', ENCRE, 16, 700], ['(P′)  minimiser −y²', OR, 17, 800], ['sous y ∈ [−1, 1]', ENCRE, 16, 700]]);
        bas(S, [['Deux problèmes différents :', GRIS, 15], ['les « mêmes » solutions ?', GRIS, 15], ['Et minimiser f, maximiser −f ?', GRIS, 15]]);
        if (r.anim) await S.apparait(c, 700);
      } },

    { titre: 'Minimiser f, maximiser −f', source: 'Cours 1 · diapo 23',
      cours: [
        { texte: `Diapo 23 : si x* est une solution optimale de (P) « minimiser f(x) sous x ∈ C », alors x* ∈ C et, pour tout x ∈ C,
            f(x*) ≤ f(x), soit <b>−f(x*) ≥ −f(x)</b>. Voyons-le sur F(x) = (x − 1)² − 2, avec C = [−1, 2].`,
          faire: 'Change le signe de F.',
          action: { bouton: 'Changer F en −F' },
          apres: 'Le point le plus bas de F devient le point le plus haut de −F : <b>même x* = 1</b>, valeur opposée (−2 devient 2). x* est une solution optimale de « maximiser −F(x) sous x ∈ C ».',
          async scene(S, c) {
            S.dessine(`<g>${PA.svg}${bandeC(PA, -1, 2, { label: 'C' })}</g>`);
            const hg = S.dessine('<g></g>'), g = S.dessine('<g></g>'), inf = S.dessine('<g></g>');
            const debut = () => { hg.innerHTML = lignes(490, 52, ENP, 28); g.innerHTML = figP(); inf.innerHTML = lignes(490, 242, [...BAS_P, ['Et pour −F ?', GRIS, 15]], 28); };
            const fin = () => {
              hg.innerHTML = lignes(490, 52, [...ENP, ['(D)  maximiser −F(x)', OR, 17, 800], ['sous x ∈ C', ENCRE, 16, 700]], 28);
              g.innerHTML = crb(PA, F, PALE, -1, 2, { ep: 2.5, pointille: true }) + pt(PA, 1, -2, '#fff', { label: 'F(1) = −2', dy: 30 }) + figD();
              inf.innerHTML = lignes(490, 242, BAS_D, 28);
            };
            if (!c.anim) { if (c.fait) fin(); else debut(); return; }
            debut();
            await S.pause(400);
            inf.innerHTML = lignes(490, 242, [['chaque valeur change de signe', GRIS, 15]], 28);
            await S.tween(2600, k => { const m = 1 - 2 * k; g.innerHTML = crb(PA, x => m * F(x), IND, -1, 2) + pt(PA, 1, -2 * m, ORANGE); });
            fin();
          },
          panneau: c => carnet({ ...acquis(0), ex: c.fait ? ['F', 'mF'] : ['F'] }) },
        { texte: H.def('Problèmes (P) et (D) (diapo 23) :', '(P) minimiser f(x) sous x ∈ C ; (D) maximiser −f(x) sous x ∈ C. Une solution optimale de (P) est une solution optimale de (D) : les problèmes (P) et (D) sont <b>équivalents</b>. Pour résoudre un problème de minimisation, on peut donc résoudre un problème de maximisation.'),
          faire: 'Regarde les deux problèmes.',
          action: { bascule: ['(P) minimiser F', '(D) maximiser −F'] },
          apres: ['(P) : solution optimale x* = 1, minimum F(1) = −2.',
            '(D) : solution optimale x* = 1 aussi, maximum −F(1) = 2. Même solution optimale, valeurs opposées.'],
          scene(S, c) {
            S.dessine(`<g>${PA.svg}${bandeC(PA, -1, 2, { label: 'C' })}${c.choix === 0 ? figP() : c.choix === 1 ? figD() : crb(PA, F, IND, -1, 2, { ep: 2.5 }) + crb(PA, mF, ORANGE, -1, 2, { ep: 2.5 })}</g>`);
            haut(S, c.choix === 1 ? END : ENP);
            bas(S, c.choix == null ? [['Choisis un problème.', GRIS, 15]] : c.choix === 0 ? BAS_P : BAS_D);
          },
          panneau: c => carnet({ ...acquis(0), signe: c.fait, ex: ['F', 'mF'] }) }],
      texte: 'Retour à la mission : (P) <b>minimiser −x² sous x ∈ [0, 1]</b> (diapo 25). Son problème (D) est « maximiser x² sous x ∈ [0, 1] », en orange : son point le plus haut est en x = 1, où x² = 1.',
      q: { p: 'Écris la solution optimale de (P) et son minimum : x* ; minimum.', saisie: {
        verifier: NUM.nombres([1, -1], 1e-9, '(P) et (D) ont la même solution optimale, et leurs valeurs optimales sont opposées (diapo 23).'), aide: 'x* ; minimum', essai: '1 ; −1',
        ex: 'x* = 1, comme pour (D). Le minimum de (P) est −1, l\'opposé du maximum 1 de (D) : −1² = −1 ≤ −x² pour tout x de [0, 1].' } },
      scene(S, r) {
        S.dessine(`<g>${PC.svg}${bandeC(PC, 0, 1)}${crb(PC, plus, ORANGE, 0, 1)}${pt(PC, 1, 1, ORANGE, { label: 'x² = 1' })}
          ${r.repondu ? crb(PC, moins, IND, 0, 1) + pt(PC, 1, -1, IND, { label: '−1² = −1', dy: 30 }) + tagX(PC, 1, 'x* = 1', IND) : ''}</g>`);
        haut(S, [['(P)  minimiser −x²', IND, 17, 800], ['sous x ∈ [0, 1]', ENCRE, 16, 700], ['(D)  maximiser x²', OR, 17, 800], ['sous x ∈ [0, 1]', ENCRE, 16, 700]]);
        bas(S, r.repondu ? [['(D) : x = 1, maximum 1', OR, 17, 800], ['(P) : x* = 1, minimum −1', IND, 17, 800], ['même x*, valeur opposée', GRIS, 15]]
          : [['(D) : le plus haut est en x = 1,', GRIS, 15], ['où x² = 1. Et pour (P) ?', GRIS, 15]]);
      } },

    { titre: 'Problèmes équivalents', source: 'Cours 1 · diapos 24 et 25',
      cours: [
        { texte: `Deux problèmes de minimisation : (P) minimiser f(x) sous x ∈ C ⊂ X, et (P′) minimiser g(y) sous y ∈ C′ ⊂ Y.
            ${H.def('Problèmes équivalents (diapo 24) :', '(P) et (P′) sont <b>équivalents</b> s\'il existe deux fonctions M : X → Y et N : Y → X telles que : x* solution optimale de (P) ⇒ M(x*) solution optimale de (P′) ; y* solution optimale de (P′) ⇒ N(y*) solution optimale de (P).')}`,
          faire: 'Envoie x* par M, puis y* par N.',
          action: { bouton: 'Envoyer les solutions' },
          apres: 'M transforme une solution optimale de (P) en solution optimale de (P′) ; N fait le chemin inverse. Connaître les solutions de l\'un donne celles de l\'autre.',
          source: 'Cours 1 · diapo 24',
          async scene(S, c) {
            S.dessine(`<g>${schemaMN()}${jeton(300, 85, 'x*', IND)}${jeton(380, 295, 'y*', OR)}</g>`);
            haut(S, DEF24);
            const a = S.dessine('<g></g>'), b = S.dessine('<g></g>'), inf = S.dessine('<g></g>');
            const fin = () => {
              a.innerHTML = jeton(300, 295, 'M(x*)', IND, '#eef2ff'); b.innerHTML = jeton(380, 85, 'N(y*)', OR, '#fff7ed');
              inf.innerHTML = lignes(490, 242, [['M(x*) : solution de (P′)', IND, 16, 800], ['N(y*) : solution de (P)', OR, 16, 800], ['(P) et (P′) sont équivalents', ENCRE, 16, 800]], 28);
            };
            if (!c.anim) { if (c.fait) fin(); else inf.innerHTML = lignes(490, 242, [['Envoie x* par M,', GRIS, 15], ['puis y* par N.', GRIS, 15]], 28); return; }
            await S.tween(1400, k => { a.innerHTML = jeton(300, 85 + 210 * k, 'x*', IND); });
            a.innerHTML = jeton(300, 295, 'M(x*)', IND, '#eef2ff');
            await S.tween(1400, k => { b.innerHTML = jeton(380, 295 - 210 * k, 'y*', OR); });
            fin();
          },
          panneau: c => carnet({ ...acquis(1, true), MN: c.fait }) },
        { texte: 'L\'exemple du cours (diapo 25) : (P) minimiser −x² sous x ∈ [0, 1], en bleu ; (P′) minimiser −y² sous y ∈ [−1, 1], en orange. (P) a une solution optimale, x* = 1, et M(x) = x l\'envoie sur 1, solution optimale de (P′).',
          faire: 'Clique sur les deux solutions optimales de (P′) : N(y) = |y| les renvoie vers (P).',
          action: { clic: ['ym', 'yp'] },
          apres: 'Les deux solutions optimales de (P′), −1 et 1, donnent par N la même solution optimale de (P) : |−1| = |1| = 1. Avec M(x) = x et N(y) = |y|, (P) et (P′) sont <b>équivalents</b> (diapo 25).',
          source: 'Cours 1 · diapo 25',
          scene(S, c) {
            const vm = c.vus.has('ym'), vp = c.vus.has('yp');
            S.dessine(`<g>${PD.svg}${crb(PD, moins, ORANGE, -1, 1, { ep: 7 })}${crb(PD, moins, IND, 0, 1)}${jeton(PD.X(1) + 36, PD.Y(-1) - 30, 'x* = 1', IND)}
              ${vm ? jeton(PD.X(-1), PD.Y(-1) + 28, 'y* = −1', OR) + D.fleche(PD.X(-1) + 22, 286, PD.X(1) - 22, 286, { couleur: OR, ep: 3 }) + T(250, 314, 'N(−1) = |−1| = 1', { ancre: 'middle', taille: 14, c: OR }) : ''}
              ${vp ? jeton(PD.X(1), PD.Y(-1) + 28, 'y* = 1', OR) + T(250, 340, 'N(1) = |1| = 1', { ancre: 'middle', taille: 14, c: OR }) : ''}
              ${pt(PD, -1, -1, vm ? ORANGE : '#fff', { k: 'ym' })}${pt(PD, 1, -1, vp ? ORANGE : '#fff', { k: 'yp' })}</g>`);
            haut(S, [...EX25, ['x* = 1 : solution de (P)', GRIS, 15]]);
            const d = c.dernier;
            bas(S, d === 'ym' ? [['y* = −1 : solution de (P′)', OR, 16, 800], ['N(−1) = |−1| = 1', OR, 16, 800], ['1 : solution de (P)', IND, 16, 800], ...(c.fait ? [['et M(1) = 1 : solution de (P′)', GRIS, 15]] : [])]
              : d === 'yp' ? [['y* = 1 : solution de (P′)', OR, 16, 800], ['N(1) = |1| = 1', OR, 16, 800], ['1 : solution de (P)', IND, 16, 800], ...(c.fait ? [['et M(1) = 1 : solution de (P′)', GRIS, 15]] : [])]
              : [['Clique sur une solution', GRIS, 15], ['optimale de (P′).', GRIS, 15]]);
          },
          panneau: c => carnet({ ...acquis(1, true), MN: true, ex25: c.fait, ex: [...acquis(1, true).ex, ...(c.fait ? ['y2'] : [])] }) }],
      texte: 'Retour à la mission : on agrandit les contraintes. (P) <b>minimiser −x² sous x ∈ [0, 2]</b> et (P′) <b>minimiser −y² sous y ∈ [−2, 2]</b>, avec les mêmes M et N.',
      q: { p: 'y* = −2 est une solution optimale de (P′). Quelle solution optimale de (P) la fonction N en déduit-elle ? (tu peux cliquer sur une étiquette)', o: [
        ['2', true, 'N(−2) = |−2| = 2. Vérification : 2 ∈ [0, 2], et −2² = −4 est la plus petite valeur de −x² sur [0, 2].', 'q2'],
        ['−2', false, '−2 n\'est pas dans [0, 2] : ce n\'est même pas un point admissible de (P). C\'est pour cela que N prend la valeur absolue : N(−2) = |−2| = 2.', 'qm2'],
        ['4', false, '4 = (−2)², ce n\'est pas N(−2) : N(y) = |y| donne N(−2) = 2. (Et −4 est la valeur du minimum, pas la solution.)']] },
      scene(S, r) {
        S.dessine(`<g>${PB.svg}${crb(PB, moins, ORANGE, -2, 2, { ep: 7 })}${crb(PB, moins, IND, 0, 2)}
          ${r.repondu ? D.fleche(122, 290, 378, 290, { couleur: OR, ep: 3 }) + T(250, 274, 'N(−2) = |−2| = 2', { ancre: 'middle', taille: 14, c: OR }) : ''}
          ${pt(PB, -2, -4, ORANGE)}${pt(PB, 2, -4, r.repondu ? IND : '#fff')}
          ${NUM.etiquette(PB.X(-2), PB.Y(-4) + 28, '−2', OR, { taille: 14, k: r.repondu ? null : 'qm2' })}${NUM.etiquette(PB.X(2), PB.Y(-4) + 28, '2', IND, { taille: 14, k: r.repondu ? null : 'q2' })}</g>`);
        haut(S, [['(P)  min −x², x ∈ [0, 2]', IND, 16, 800], ['(P′) min −y², y ∈ [−2, 2]', OR, 16, 800], ['y* = −2 : solution de (P′)', ENCRE, 16, 700], ['N(y) = |y|', GRIS, 15]]);
        bas(S, r.repondu ? [['N(−2) = |−2| = 2', OR, 17, 800], ['x* = 2 : solution de (P)', IND, 17, 800], ['(−2 n\'est pas dans [0, 2])', GRIS, 15]]
          : [['Quelle solution de (P)', GRIS, 15], ['N en déduit-elle ?', GRIS, 15]]);
      } },

    { titre: 'Minimisation et maximisation', source: 'Cours 1 · diapo 26',
      cours: [
        { texte: `Au problème (P′), on associe, comme à la diapo 23, (D′) maximiser −g(y) sous y ∈ C′.
            ${H.def('Diapo 26 :', 'le problème de minimisation (P) et le problème de maximisation (D′) sont dits <b>équivalents</b> si (P) et (P′) le sont. De même, les problèmes de maximisation (D) et (D′) sont dits équivalents si (P) et (P′) le sont.')}`,
          faire: 'Regarde les deux paires.',
          action: { bascule: ['(P) et (D′)', '(D) et (D′)'] },
          apres: ['(P) minimise, (D′) maximise : ils sont équivalents dès que (P) et (P′) le sont. Un problème de minimisation peut être équivalent à un problème de maximisation.',
            '(D) et (D′) maximisent tous les deux : ils sont équivalents dès que (P) et (P′) le sont.'],
          scene(S, c) {
            const ch = c.choix;
            S.dessine(`<g>${carre4(ABS, ch == null ? {} : ch === 0 ? { on: ['P', 'Dp'], liens: { haut: true, droite: true }, diag: '✓' } : { on: ['D', 'Dp'], liens: { haut: true, droite: true, gauche: true }, bas: '✓' })}</g>`);
            haut(S, [['Diapo 26 : si (P) et (P′)', ENCRE, 16, 800], ['sont équivalents, alors', ENCRE, 16, 800], ['(P) et (D′) le sont,', IND, 16, 800], ['(D) et (D′) aussi.', IND, 16, 800]]);
            bas(S, ch == null ? [['Choisis une paire.', GRIS, 15]] : ch === 0 ? [['(P) minimise, (D′) maximise', GRIS, 15], ['(P) et (P′) équivalents', ENCRE, 16, 800], ['donc (P) et (D′) aussi', IND, 17, 800]]
              : [['(D) et (D′) maximisent', GRIS, 15], ['(P) et (P′) équivalents', ENCRE, 16, 800], ['donc (D) et (D′) aussi', IND, 17, 800]]);
          },
          panneau: c => carnet({ ...acquis(2, true), D26: c.fait }) }],
      texte: 'Retour à la mission : (D) <b>maximiser x² sous x ∈ [0, 1]</b> et (D′) <b>maximiser y² sous y ∈ [−1, 1]</b>.',
      q: { p: 'Ces deux problèmes de maximisation sont-ils équivalents ?', colonne: true, o: [
        ['Oui : x² = −(−x²), ce sont les (D) et (D′) de (P) et (P′) de la diapo 25, qui sont équivalents', true, 'Maximiser x², c\'est maximiser −(−x²) : (D) est associé à (P), (D′) à (P′). (P) et (P′) sont équivalents (diapo 25), donc (D) et (D′) le sont aussi (diapo 26).'],
        ['Non : les contraintes [0, 1] et [−1, 1] ne sont pas les mêmes', false, '(P) et (P′) n\'ont pas non plus les mêmes contraintes, et ils sont équivalents (diapo 25). L\'équivalence passe par M et N, pas par des contraintes identiques.'],
        ['Non : seuls un problème de minimisation et un problème de maximisation peuvent être équivalents', false, 'La diapo 26 définit aussi l\'équivalence de deux problèmes de maximisation, (D) et (D′) : ils le sont dès que (P) et (P′) le sont.']] },
      scene(S, r) {
        S.dessine(`<g>${carre4(CON, { on: ['D', 'Dp'], liens: { haut: true, gauche: r.repondu, droite: r.repondu }, bas: r.repondu ? '✓' : '?' })}</g>`);
        haut(S, [['(P) et (P′) : diapo 25,', ENCRE, 16, 800], ['équivalents (M et N)', ENCRE, 16, 700], ['(D)  max x², x ∈ [0, 1]', IND, 16, 800], ['(D′) max y², y ∈ [−1, 1]', OR, 16, 800]]);
        bas(S, r.repondu ? [['x² = −(−x²) : (D) va avec (P)', GRIS, 15], ['y² = −(−y²) : (D′) avec (P′)', GRIS, 15], ['(D) et (D′) : équivalents', IND, 17, 800]]
          : [['(D) et (D′)', GRIS, 15], ['sont-ils équivalents ?', GRIS, 15]]);
      } },

    { titre: 'Un minimum, des minimiseurs', source: 'Cours 1 · diapo 27',
      cours: [
        { texte: H.def('Existence, unicité (diapo 27) :', 'S\'il existe, le <b>minimum</b> d\'une fonction est <b>unique</b>. En revanche, les <b>minimiseurs</b> peuvent ne pas être uniques.') + 'Exemple : (P′) minimiser −y² sous y ∈ [−2, 2].',
          faire: 'Clique sur les points les plus bas de la courbe.',
          action: { clic: ['m2', 'p2'] },
          apres: 'Deux minimiseurs, y* = −2 et y* = 2, mais une seule valeur : le minimum <b>−4</b>.',
          scene(S, c) {
            const vm = c.vus.has('m2'), vp = c.vus.has('p2');
            S.dessine(`<g>${PB.svg}${crb(PB, moins, ORANGE, -2, 2)}
              ${vm ? reperes(PB, -2, -4) + tagX(PB, -2, 'y* = −2', IND, null, -17) : ''}${vp ? reperes(PB, 2, -4) + tagX(PB, 2, 'y* = 2', IND, null, -17) : ''}
              ${c.fait ? jeton(PB.X(0), PB.Y(-4), 'minimum −4', ROUGE) : ''}
              ${pt(PB, -2, -4, vm ? IND : '#fff', { k: 'm2' })}${pt(PB, 2, -4, vp ? IND : '#fff', { k: 'p2' })}</g>`);
            haut(S, [['(P′)  minimiser −y²', OR, 17, 800], ['sous y ∈ [−2, 2]', ENCRE, 16, 700]]);
            const ls = [];
            if (vm) ls.push(['y = −2 : −(−2)² = −4', ENCRE, 16, 700]);
            if (vp) ls.push(['y = 2 : −2² = −4', ENCRE, 16, 700]);
            if (c.fait) ls.push(['deux minimiseurs : −2 et 2', IND, 17, 800], ['un seul minimum : −4', ROUGE, 17, 800]);
            bas(S, ls.length ? ls : [['Où sont les points', GRIS, 15], ['les plus bas ?', GRIS, 15]]);
          },
          panneau: c => carnet({ ...acquis(3, true), unic: c.fait, ex: [...acquis(3, true).ex, ...(c.fait ? ['y22'] : [])] }) },
        { texte: 'Le minimum est une <b>valeur</b> : la plus petite que prend −y² sur C′. Vérifions-le en parcourant C′.',
          faire: 'Promène y sur [−2, 2].',
          action: { bouton: 'Promener y' },
          apres: 'Partout, −y² ≥ −4 : la valeur −4 est atteinte deux fois, en y = −2 et en y = 2. Un minimum, deux minimiseurs.',
          async scene(S, c) {
            S.dessine(`<g>${PB.svg}${crb(PB, moins, ORANGE, -2, 2)}${PB.seg(-2.5, -4, 2.5, -4, { couleur: ROUGE, ep: 2, pointille: true })}${jeton(PB.X(0), PB.Y(-4), 'minimum −4', ROUGE)}
              ${tagX(PB, -2, 'y* = −2', IND, null, -17)}${tagX(PB, 2, 'y* = 2', IND, null, -17)}${pt(PB, -2, -4, IND)}${pt(PB, 2, -4, IND)}</g>`);
            haut(S, [['(P′)  minimiser −y²', OR, 17, 800], ['sous y ∈ [−2, 2]', ENCRE, 16, 700]]);
            const g = S.dessine('<g></g>'), inf = S.dessine('<g></g>');
            const fin = () => { g.innerHTML = ''; inf.innerHTML = lignes(490, 242, [['partout, −y² ≥ −4', ROUGE, 17, 800], ['−4 est atteint deux fois :', GRIS, 15], ['en y = −2 et en y = 2', IND, 17, 800]], 28); };
            const pose = y => { g.innerHTML = pt(PB, y, -y * y, ORANGE, { r: 7 }); inf.innerHTML = lignes(490, 242, [[`y = ${NUM.n(y, 1)}`, ENCRE, 17, 800], [`−y² = ${NUM.n(-y * y, 2)} ≥ −4`, ROUGE, 17, 800]], 28); };
            if (!c.anim) { if (c.fait) fin(); else pose(-2); return; }
            await S.tween(4000, (k, u) => pose(-2 + 4 * u));
            fin();
          },
          panneau: () => carnet({ ...acquis(3, true), unic: true, ex: [...acquis(3, true).ex, 'y22'] }) }],
      texte: 'Retour à la mission : on minimise −y² sous <b>y ∈ C′ = [−1, 2]</b>.',
      q: { p: 'Combien de minimiseurs, et quel minimum ?', colonne: true, o: [
        ['Un seul minimiseur, y* = 2, et un minimum, −4', true, '−(−1)² = −1 et −2² = −4 : seul y = 2 atteint la plus petite valeur, −4. Ici le minimiseur est unique ; le minimum, lui, l\'est toujours (diapo 27).', 'q2'],
        ['Deux minimiseurs, −1 et 2, aux deux bords', false, 'Les deux bords ne donnent pas la même valeur : −(−1)² = −1 mais −2² = −4. Seul y = 2 donne la plus petite valeur.'],
        ['Deux minimums, −1 et −4', false, 'Le minimum est une seule valeur, la plus petite : −4 (diapo 27). −1 est plus grand que −4.']] },
      scene(S, r) {
        S.dessine(`<g>${PB.svg}${bandeC(PB, -1, 2, { label: 'C′' })}${crb(PB, moins, ORANGE, -1, 2)}
          ${r.repondu ? T(PB.X(-1) - 14, PB.Y(-1) + 5, '−(−1)² = −1', { ancre: 'end', taille: 14, c: GRIS }) + reperes(PB, 2, -4) + tagX(PB, 2, 'y* = 2', IND, null, -17) + jeton(PB.X(0), PB.Y(-4), 'minimum −4', ROUGE) : ''}
          ${pt(PB, -1, -1, '#fff')}${pt(PB, 2, -4, r.repondu ? IND : '#fff', { k: r.repondu ? null : 'q2' })}</g>`);
        haut(S, [['(P′)  minimiser −y²', OR, 17, 800], ['sous y ∈ C′ = [−1, 2]', ENCRE, 16, 700]]);
        bas(S, r.repondu ? [['−(−1)² = −1 ;  −2² = −4', ENCRE, 16, 700], ['un seul minimiseur : y* = 2', IND, 17, 800], ['un seul minimum : −4', ROUGE, 17, 800]]
          : [['Les deux bords : y = −1 et y = 2.', GRIS, 15], ['Combien de minimiseurs ?', GRIS, 15], ['Quel minimum ?', GRIS, 15]]);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais passer d\'un problème à un problème équivalent.'
        + H.cle('minimiser f sur C et maximiser −f sur C : <b>même solution optimale</b>, valeurs opposées (diapo 23). (P) et (P′) sont <b>équivalents</b> '
          + 's\'il existe M : X → Y et N : Y → X qui envoient les solutions optimales de l\'un sur celles de l\'autre (diapo 24) ; exemple : −x² sur [0, 1] '
          + 'et −y² sur [−1, 1], avec M(x) = x et N(y) = |y| (diapo 25). Alors (P) et (D′), (D) et (D′) sont dits équivalents aussi (diapo 26). '
          + 'Le minimum, s\'il existe, est <b>unique</b> ; les minimiseurs, pas forcément (diapo 27).'),
      scene(S) {
        S.dessine(`<g>${PD.svg}${crb(PD, moins, ORANGE, -1, 1, { ep: 7 })}${crb(PD, moins, IND, 0, 1)}${reperes(PD, -1, -1)}${reperes(PD, 1, -1)}${jeton(PD.X(0), PD.Y(-1), 'minimum −1', ROUGE)}
          ${pt(PD, -1, -1, ORANGE)}${pt(PD, 1, -1, IND)}${tagX(PD, -1, 'y* = −1', OR, null, -17)}${tagX(PD, 1, 'x* = y* = 1', IND, null, -17)}</g>`);
        haut(S, [['(P) min f et (D) max −f :', ENCRE, 15, 800], ['même x*, valeurs opposées', IND, 15, 800], ['(P) et (P′) équivalents :', ENCRE, 15, 800], ['M et N échangent les solutions', IND, 15, 800]], 30);
        bas(S, [['Le minimum : unique', ROUGE, 17, 800], ['Les minimiseurs : pas', IND, 17, 800], ['forcément (−1 et 1 pour (P′))', IND, 17, 800]]);
      } }
  ]
});
}

/* ======================================================================================================
   m1-n5 · Existe-t-il une solution ? (diapos 29 à 32)
   ====================================================================================================== */
{
const PI = Math.PI, E = Math.E, OR = '#b45309';
const G = { x: 60, y: 22, w: 420, h: 340 };
const P1 = NUM.plan({ ...G, xmin: -22, xmax: 3, ymin: -500, ymax: 50, gradX: [-20, -15, -10, -5, 0], gradY: [-400, -300, -200, -100, 0], titreX: 'x' });
const P1b = NUM.plan({ ...G, xmin: -3, xmax: 22, ymin: -500, ymax: 100, gradX: [0, 5, 10, 15, 20], gradY: [-400, -300, -200, -100, 0], titreX: 'x' });
const P2 = NUM.plan({ ...G, xmin: -11, xmax: 1.5, ymin: -0.15, ymax: 1.25, gradX: [-10, -8, -6, -4, -2, 0], gradY: [0, 0.2, 0.4, 0.6, 0.8, 1], titreX: 'x' });
const P2b = NUM.plan({ ...G, xmin: -1.5, xmax: 3, ymin: -0.6, ymax: 5.5, gradX: [-1, 0, 1, 2, 3], gradY: [0, 1, 2, 3, 4, 5], titreX: 'x' });
const P3 = NUM.plan({ ...G, xmin: -3.8, xmax: 7, ymin: -1.6, ymax: 1.6, gradY: [-1, 0, 1], titreX: 'x' });
const P4 = NUM.plan({ ...G, xmin: -0.4, xmax: 9.6, ymin: -2.6, ymax: 2.8, gradY: [-2, -1, 0, 1, 2], titreX: 'x' });
const moins = x => -x * x;
/* graduations à étiquettes libres (π, e…) : [[valeur, 'texte'], …] ; pas de trait sur l'axe vertical */
const grad = (P, vals) => vals.map(([v, t]) => (v ? `<path d="M${P.X(v)} ${P.y}V${P.y + P.h}" stroke="#e3e8f2" stroke-width="1.5"/>` : '')
  + T(P.X(v), P.y + P.h + 18, t, { ancre: 'middle', taille: 13, gras: 600, c: '#33415f' })).join('');
const GPI = [[-PI, '−π'], [-PI / 2, '−π/2'], [0, '0'], [PI / 2, 'π/2'], [PI, 'π'], [3 * PI / 2, '3π/2'], [2 * PI, '2π']];
const GE = [[0, '0'], [E, 'e'], [2 * E, '2e'], [3 * E, '3e']];
const GE1 = [[0, '0'], [1, '1'], [E, 'e'], [2 * E, '2e'], [3 * E, '3e']];
/* fond d'un repère : grille, graduations libres, zones grises (non admissibles) */
const fond = (P, g, zones) => P.svg + (g ? grad(P, g) : '') + zones.map(([a, b]) => gris(P, a, b)).join('');
const haut = (S, ls, pas = 28) => S.dessine(`<g>${lignes(540, 52, ls, pas)}</g>`);
const bas = (S, ls, pas = 28) => S.dessine(`<g>${lignes(540, 242, ls, pas)}</g>`);
const crb = (P, fn, c, de, a, o = {}) => P.courbe(fn, { de, a, couleur: c, ep: o.ep || 3.5, pointille: o.pointille, n: 400 });
const pt = (P, x, y, c, o = {}) => P.point(x, y, { r: o.r || 8, fond: c, couleur: ENCRE, k: o.k, label: o.label, dx: o.dx ?? 0, dy: o.dy ?? -16, ancre: o.ancre });
const jeton = (x, y, t, c) => NUM.etiquette(x, y, t, c, { taille: 14 });

/* les quatre problèmes du cours, en vignettes */
const MINI = [
  { t: '−x², x ≤ 0', f: moins, w: [-22, 3, -500, 50], de: -20, a: 0, gr: [[0, 3]], v: 'aucune solution' },
  { t: 'exp(x), x ≤ 0', f: Math.exp, w: [-11, 1.5, -0.15, 1.25], de: -10, a: 0, gr: [[0, 1.5]], v: 'aucune solution' },
  { t: 'sin(x), −π ≤ x ≤ 2π', f: Math.sin, w: [-3.8, 7, -1.6, 1.6], de: -PI, a: 2 * PI, gr: [[-3.8, -PI], [2 * PI, 7]], v: 'deux solutions', pts: [[-PI / 2, -1], [3 * PI / 2, -1]] },
  { t: 'ln(x), x ≥ e', f: Math.log, w: [-0.4, 9.6, -2.6, 2.8], de: E, a: 9.6, gr: [[-0.4, E]], v: 'une solution', pts: [[E, 1]] }];
function mini(m, i, fin) {
  const x = 40 + (i % 2) * 240, y = 48 + Math.floor(i / 2) * 200;
  const P = NUM.plan({ x, y, w: 200, h: 120, xmin: m.w[0], xmax: m.w[1], ymin: m.w[2], ymax: m.w[3] });
  return P.svg + m.gr.map(([a, b]) => gris(P, a, b)).join('') + P.courbe(m.f, { de: m.de, a: m.a, couleur: IND, ep: 3, n: 300 })
    + T(x, y - 10, m.t, { taille: 14, gras: 800 })
    + (fin ? (m.pts || []).map(([u, v]) => P.point(u, v, { r: 6, fond: IND })).join('') + T(x + 100, y + 144, m.v, { ancre: 'middle', taille: 15, gras: 800, c: m.pts ? IND : ROUGE }) : '');
}

/* exp : trois candidats (diapo 30) */
const CANDS = [{ x: -1, v: '0,368', x2: -2, v2: '0,135', lab: 'exp(−1) ≈ 0,368', o: { dx: -14, dy: 5, ancre: 'end' } },
  { x: -5, v: '0,0067', x2: -6, v2: '0,0025', lab: 'exp(−5) ≈ 0,0067', o: { dy: -30 } },
  { x: -10, v: '0,0000454', x2: -11, v2: '0,0000167', lab: 'exp(−10) ≈ 0,0000454', o: { dx: -10, dy: -30, ancre: 'start' } }];

/* le carnet */
const CAS = [['c1', '−x², x ≤ 0', 'aucune (vers −∞)'], ['c2', 'exp(x), x ≤ 0', 'aucune (0 non atteint)'], ['c3', 'sin, [−π, 2π]', 'deux : −π/2, 3π/2'], ['c4', 'ln(x), x ≥ e', 'une : x* = e, min 1']];
const MES = [['q1', '−x², x ≥ 0', 'aucune'], ['q2', 'exp(x), x ≥ 0', 'une : x* = 0, min 1'], ['q3', 'sin, [0, 2π]', 'une : 3π/2'], ['q4', 'ln(x), x ≥ 1', 'une : x* = 1, min 0']];
function carnet(o) {
  const a = CAS.filter(c => (o.cas || []).includes(c[0])).map(c => H.champ(c[1], c[2])).join('');
  const b = MES.filter(c => (o.mes || []).includes(c[0])).map(c => H.champ(c[1], c[2])).join('');
  let s = a ? H.env('data', 'Les exemples du cours', 'diapos 29 à 32', a) : '';
  if (b) s += H.env('paquet', 'Contrainte changée', 'tes réponses', b);
  if (o.regle) s += H.env('trame', 'Combien de solutions ?', 'à retenir', H.champ('Aucune', 'f descend sans fin (−x²)') + H.champ('Aucune', 'valeur non atteinte (exp)') + H.champ('Plusieurs', 'possible (sin)'));
  return s || H.vide('Le carnet se remplira au fil des étapes.');
}
const acquis = (i, rep) => ({ cas: CAS.slice(0, Math.min(i, 4)).map(c => c[0]), mes: MES.filter((m, k) => k + 1 < i || (k + 1 === i && rep)).map(m => m[0]), regle: i >= 5 });
/* carnet d'un écran de cours de l'étape i : l'exemple i s'ajoute quand l'action est faite */
const pc = (i, ok) => { const a = acquis(i - 1, true); return carnet({ ...a, cas: [...a.cas, ...(ok ? [CAS[i - 1][0]] : [])] }); };

JEU.niveau('m1-n5', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'Un repère avec la courbe du problème (zone grise : points non admissibles), l\'énoncé en haut à droite et une zone d\'information en bas à droite',
  astuce: 'Lis « Le cours » et fais ce qu\'il demande sur la figure. Le carnet, à droite, garde ce que tu as trouvé. Flèches ← → pour avancer ou reculer.',
  init(S) { S.ajoute(S.fond.objets, `<g>${cadre(520, 20, 360, 180)}${cadre(520, 210, 360, 190, { fond: FOND })}</g>`); },
  panneau: r => carnet(acquis(r.i, r.repondu)),
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Une solution optimale est un point admissible au moins aussi bon que tous les autres (niveau 3). Mais existe-t-elle toujours ?
        Le prof étudie quatre problèmes de minimisation (diapos 29 à 32) ; la zone grise contient les points non admissibles.
        <p><b>Ta mission :</b> pour chacun, dire s'il a aucune, une ou plusieurs solutions optimales, et pourquoi ; puis refaire le
        raisonnement quand la contrainte change.</p>`,
      async scene(S, r) {
        const g = S.dessine(`<g>${MINI.map((m, i) => mini(m, i, false)).join('')}</g>`);
        haut(S, [['Minimiser f(x) s. c. x ∈ C', ENCRE, 17, 800], ['« s. c. » : sous les contraintes', GRIS, 15], ['quatre exemples du cours', GRIS, 15]]);
        bas(S, [['Une solution optimale', GRIS, 15], ['existe-t-elle toujours ?', GRIS, 15], ['Et combien y en a-t-il ?', GRIS, 15]]);
        if (r.anim) await S.apparait(g, 700);
      } },

    { titre: '−x² : toujours plus bas', source: 'Cours 1 · diapo 29',
      cours: [
        { texte: 'Premier exemple (diapo 29) : <b>minimiser −x² s. c. x ≤ 0</b>. La zone grise, x > 0, n\'est pas admissible.',
          faire: 'Fais glisser x vers la gauche.',
          action: { bouton: 'Faire glisser x' },
          apres: 'Plus x part à gauche, plus −x² descend : −100 en x = −10, −400 en x = −20.',
          async scene(S, c) {
            S.dessine(`<g>${fond(P1, null, [[0, 3]])}${crb(P1, moins, IND, -20, 0)}</g>`);
            haut(S, [['Minimiser −x²', ENCRE, 17, 800], ['s. c. x ≤ 0', ENCRE, 16, 700]]);
            const g = S.dessine('<g></g>'), inf = S.dessine('<g></g>');
            const pose = x => { g.innerHTML = pt(P1, x, -x * x, ORANGE, { r: 7 }); inf.innerHTML = lignes(540, 242, [[`x = ${NUM.n(Math.round(x))}`, ENCRE, 17, 800], [`−x² = ${NUM.n(-(Math.round(x) ** 2))}`, ROUGE, 17, 800]], 28); };
            const fin = () => { g.innerHTML = pt(P1, -20, -400, ORANGE, { label: '(−20 ; −400)', dx: 14, dy: 5, ancre: 'start' }); inf.innerHTML = lignes(540, 242, [['x = −20 : −x² = −400', ENCRE, 17, 800], ['et la courbe descend encore…', GRIS, 15]], 28); };
            if (!c.anim) { if (c.fait) fin(); else pose(0); return; }
            await S.tween(4000, (k, u) => pose(-20 * u));
            fin();
          },
          panneau: c => pc(1, false) },
        { texte: 'Le prof trace la courbe jusqu\'à x = −20. Le point le plus bas de la figure serait-il une solution optimale ?',
          faire: 'Clique sur le point le plus bas de la figure.',
          action: { clic: 'bas' },
          apres: 'Non : x = −21 donne −(−21)² = −441, plus bas que −400 ; x = −30 donnerait −900. Pour tout point admissible, il y en a un plus bas : ce problème <b>n\'a pas de solution optimale</b>. La fonction tend vers −∞ lorsque x tend vers −∞ (diapo 29).',
          scene(S, c) {
            S.dessine(`<g>${fond(P1, null, [[0, 3]])}${crb(P1, moins, IND, -20, 0)}
              ${c.fait ? crb(P1, moins, IND, -22, -20, { pointille: true }) + pt(P1, -21, -441, ORANGE, { label: '(−21 ; −441)', dx: 14, dy: 5, ancre: 'start' }) : ''}
              ${pt(P1, -20, -400, c.fait ? '#c7d2fe' : '#fff', { k: 'bas', label: '(−20 ; −400)', dx: 14, dy: 5, ancre: 'start' })}</g>`);
            haut(S, [['Minimiser −x²', ENCRE, 17, 800], ['s. c. x ≤ 0', ENCRE, 16, 700]]);
            bas(S, c.fait ? [['x = −20 : −400', ENCRE, 16, 700], ['x = −21 : −441, plus bas', ROUGE, 17, 800], ['aucun point n\'est le plus bas :', GRIS, 15], ['pas de solution optimale', IND, 17, 800]]
              : [['Le plus bas de la figure :', GRIS, 15], ['une solution optimale ?', GRIS, 15]]);
          },
          panneau: c => pc(1, c.fait) }],
      texte: 'Retour à la mission : on garde −x², mais avec la contrainte <b>x ≥ 0</b>.',
      q: { p: 'Ce problème a-t-il une solution optimale ? (tu peux cliquer sur un point)', colonne: true, o: [
        ['Non : −x² tend vers −∞ lorsque x tend vers +∞', true, 'Pour x ≥ 0, plus x grandit, plus −x² descend : x = 20 donne −400, x = 21 donne −441… Aucun point admissible n\'est le plus bas.'],
        ['Oui : x* = 0, et le minimum est 0', false, 'En x = 0, −x² vaut 0 : c\'est le point admissible le plus <b>haut</b> (un maximiseur), pas le plus bas.', 'q0'],
        ['Oui : x* = 20, et le minimum est −400', false, 'x = 21 donne −441, plus bas encore : 20 n\'est pas un minimiseur. Ici, aucun point ne l\'est.', 'q20']] },
      scene(S, r) {
        S.dessine(`<g>${fond(P1b, null, [[-3, 0]])}${crb(P1b, moins, IND, 0, 20)}
          ${r.repondu ? crb(P1b, moins, IND, 20, 22, { pointille: true }) + T(P1b.X(20) - 14, 330, 'x = 21 : −441', { ancre: 'end', taille: 14, c: ROUGE }) : ''}
          ${pt(P1b, 0, 0, '#fff', { k: r.repondu ? null : 'q0', label: r.repondu ? 'x = 0 : le plus haut' : '', dx: 10, dy: -14, ancre: 'start' })}${pt(P1b, 20, -400, '#fff', { k: r.repondu ? null : 'q20' })}</g>`);
        haut(S, [['Minimiser −x²', ENCRE, 17, 800], ['s. c. x ≥ 0', ENCRE, 16, 700], ['(la contrainte a changé de sens)', GRIS, 14]]);
        bas(S, r.repondu ? [['vers la droite, −x² descend', GRIS, 15], ['sans fin : vers −∞', ENCRE, 16, 800], ['pas de solution optimale', IND, 17, 800]]
          : [['Une solution optimale ?', GRIS, 15]]);
      } },

    { titre: 'exp : jamais atteint', source: 'Cours 1 · diapo 30',
      cours: [
        { texte: 'Deuxième exemple (diapo 30) : <b>minimiser exp(x) s. c. x ≤ 0</b>. Cette fois, la courbe ne descend pas sans fin : elle reste au-dessus de l\'axe horizontal.',
          faire: 'Fais glisser x vers la gauche.',
          action: { bouton: 'Faire glisser x' },
          apres: 'exp(x) diminue quand x part à gauche, mais reste <b>strictement positif</b> : exp(−10) ≈ 0,0000454 > 0.',
          async scene(S, c) {
            S.dessine(`<g>${fond(P2, null, [[0, 1.5]])}${crb(P2, Math.exp, IND, -11, 0)}</g>`);
            haut(S, [['Minimiser exp(x)', ENCRE, 17, 800], ['s. c. x ≤ 0', ENCRE, 16, 700]]);
            const g = S.dessine('<g></g>'), inf = S.dessine('<g></g>');
            const pose = x => { g.innerHTML = pt(P2, x, Math.exp(x), ORANGE, { r: 7 }); inf.innerHTML = lignes(540, 242, [[`x = ${NUM.n(x, 1)}`, ENCRE, 17, 800], [`exp(x) ≈ ${NUM.n(Math.exp(x), 7)}`, ROUGE, 17, 800], ['> 0', GRIS, 15]], 28); };
            const fin = () => { g.innerHTML = pt(P2, -10, Math.exp(-10), ORANGE, { r: 7 }); inf.innerHTML = lignes(540, 242, [['x = −10', ENCRE, 17, 800], ['exp(x) ≈ 0,0000454', ROUGE, 17, 800], ['toujours au-dessus de 0', GRIS, 15]], 28); };
            if (!c.anim) { if (c.fait) fin(); else pose(0); return; }
            await S.tween(4000, (k, u) => pose(-10 * u));
            fin();
          },
          panneau: c => pc(2, false) },
        { texte: 'Une solution optimale serait un point admissible où exp(x) est le plus petit. Essaie des candidats.',
          faire: 'Essaie trois points admissibles.',
          action: { bascule: CANDS.map(k => `x = ${NUM.n(k.x)}`) },
          apres: c => { const k = CANDS[c.choix]; return `exp(${NUM.n(k.x)}) ≈ ${k.v}. Mais x = ${NUM.n(k.x2)} est admissible, et exp(${NUM.n(k.x2)}) ≈ ${k.v2} est plus petit.`
            + (c.fait ? ' Aucun candidat ne gagne : exp(x) tend vers 0 lorsque x tend vers −∞, mais sans jamais l\'atteindre. <b>Pas de solution optimale</b> (diapo 30).' : ''); },
          scene(S, c) {
            const k = CANDS[c.choix];
            S.dessine(`<g>${fond(P2, null, [[0, 1.5]])}${crb(P2, Math.exp, IND, -11, 0)}
              ${k ? pt(P2, k.x2, Math.exp(k.x2), '#fff', { r: 6 }) + pt(P2, k.x, Math.exp(k.x), ORANGE, { label: k.lab, ...k.o }) : ''}</g>`);
            haut(S, [['Minimiser exp(x)', ENCRE, 17, 800], ['s. c. x ≤ 0', ENCRE, 16, 700]]);
            bas(S, k ? [[`x = ${NUM.n(k.x)} : exp ≈ ${k.v}`, ENCRE, 16, 800], [`x = ${NUM.n(k.x2)} : exp ≈ ${k.v2}`, ROUGE, 16, 800], ['plus petit, et toujours > 0', GRIS, 15]]
              : [['Choisis un candidat.', GRIS, 15]]);
          },
          panneau: c => pc(2, c.fait) }],
      texte: 'Retour à la mission : on garde exp(x), mais avec la contrainte <b>x ≥ 0</b>.',
      q: { p: 'Ce problème a-t-il une solution optimale ? (tu peux cliquer sur un point)', colonne: true, o: [
        ['Oui : x* = 0, et le minimum est exp(0) = 1', true, 'Avec x ≥ 0, x ne peut plus partir vers −∞. exp grandit avec x : le point admissible le plus bas est x = 0, et la valeur exp(0) = 1 est atteinte.', 'p01'],
        ['Non : exp(x) tend vers 0 sans l\'atteindre', false, 'C\'était vrai pour x ≤ 0 (diapo 30). Avec x ≥ 0, le plus petit x admissible est 0, et exp(0) = 1 est atteint.'],
        ['Oui : x* = 0, et le minimum est 0', false, 'Le minimiseur est bien x* = 0, mais le minimum est la valeur exp(0) = 1, pas 0.']] },
      scene(S, r) {
        S.dessine(`<g>${fond(P2b, null, [[-1.5, 0]])}${crb(P2b, Math.exp, PALE, -1.5, 0, { pointille: true, ep: 2.5 })}${crb(P2b, Math.exp, IND, 0, 3)}
          ${r.repondu ? tagX(P2b, 0, 'x* = 0', IND) : ''}
          ${pt(P2b, 0, 1, r.repondu ? IND : '#fff', { k: r.repondu ? null : 'p01', label: r.repondu ? 'exp(0) = 1' : '', dx: -14, dy: -6, ancre: 'end' })}</g>`);
        haut(S, [['Minimiser exp(x)', ENCRE, 17, 800], ['s. c. x ≥ 0', ENCRE, 16, 700]]);
        bas(S, r.repondu ? [['exp grandit avec x :', GRIS, 15], ['x* = 0, le bord de C', IND, 17, 800], ['minimum : exp(0) = 1', ROUGE, 17, 800]] : [['Une solution optimale ?', GRIS, 15]]);
      } },

    { titre: 'sin : deux solutions', source: 'Cours 1 · diapo 31',
      cours: [
        { texte: 'Troisième exemple (diapo 31) : <b>minimiser sin(x) s. c. −π ≤ x ≤ 2π</b>. Sur cet intervalle, la courbe descend deux fois jusqu\'à −1.',
          faire: 'Clique sur les points les plus bas de la courbe.',
          action: { clic: ['s1', 's2'] },
          apres: 'Ce problème a <b>deux solutions optimales</b>, x* = −π/2 et x* = 3π/2 (diapo 31), pour un seul minimum, −1. C\'est la diapo 27 : le minimum est unique, les minimiseurs pas forcément.',
          scene(S, c) {
            const v1 = c.vus.has('s1'), v2 = c.vus.has('s2');
            S.dessine(`<g>${fond(P3, GPI, [[-3.8, -PI], [2 * PI, 7]])}${crb(P3, Math.sin, IND, -PI, 2 * PI)}
              ${v1 ? reperes(P3, -PI / 2, -1) + tagX(P3, -PI / 2, 'x* = −π/2', IND) : ''}${v2 ? reperes(P3, 3 * PI / 2, -1) + tagX(P3, 3 * PI / 2, 'x* = 3π/2', IND) : ''}
              ${c.fait ? jeton(P3.X(0), P3.Y(-1), 'minimum −1', ROUGE) : ''}
              ${pt(P3, -PI / 2, -1, v1 ? IND : '#fff', { k: 's1' })}${pt(P3, 3 * PI / 2, -1, v2 ? IND : '#fff', { k: 's2' })}</g>`);
            haut(S, [['Minimiser sin(x)', ENCRE, 17, 800], ['s. c. −π ≤ x ≤ 2π', ENCRE, 16, 700]]);
            const ls = [];
            if (v1) ls.push(['x = −π/2 : sin(x) = −1', ENCRE, 16, 700]);
            if (v2) ls.push(['x = 3π/2 : sin(x) = −1', ENCRE, 16, 700]);
            if (c.fait) ls.push(['deux solutions optimales', IND, 17, 800], ['un seul minimum : −1', ROUGE, 17, 800]);
            bas(S, ls.length ? ls : [['Où sont les points', GRIS, 15], ['les plus bas ?', GRIS, 15]]);
          },
          panneau: c => pc(3, c.fait) },
        { texte: 'Vérifions la définition : en une solution optimale, sin(x*) ≤ sin(x) pour tout x admissible.',
          faire: 'Promène x de −π à 2π.',
          action: { bouton: 'Promener x' },
          apres: 'Partout sur [−π, 2π], sin(x) ≥ −1 : −π/2 et 3π/2 sont bien deux solutions optimales.',
          async scene(S, c) {
            S.dessine(`<g>${fond(P3, GPI, [[-3.8, -PI], [2 * PI, 7]])}${P3.seg(-PI, -1, 2 * PI, -1, { couleur: ROUGE, ep: 2, pointille: true })}${crb(P3, Math.sin, IND, -PI, 2 * PI)}
              ${tagX(P3, -PI / 2, 'x* = −π/2', IND)}${tagX(P3, 3 * PI / 2, 'x* = 3π/2', IND)}${jeton(P3.X(0), P3.Y(-1), 'minimum −1', ROUGE)}${pt(P3, -PI / 2, -1, IND)}${pt(P3, 3 * PI / 2, -1, IND)}</g>`);
            haut(S, [['Minimiser sin(x)', ENCRE, 17, 800], ['s. c. −π ≤ x ≤ 2π', ENCRE, 16, 700]]);
            const g = S.dessine('<g></g>'), inf = S.dessine('<g></g>');
            const pose = x => { g.innerHTML = pt(P3, x, Math.sin(x), ORANGE, { r: 7 }); inf.innerHTML = lignes(540, 242, [[`x ≈ ${NUM.n(x, 2)}`, ENCRE, 17, 800], [`sin(x) ≈ ${NUM.n(Math.sin(x), 2)} ≥ −1`, ROUGE, 17, 800]], 28); };
            const fin = () => { g.innerHTML = ''; inf.innerHTML = lignes(540, 242, [['partout, sin(x) ≥ −1', ROUGE, 17, 800], ['−1 est atteint deux fois :', GRIS, 15], ['en −π/2 et en 3π/2', IND, 17, 800]], 28); };
            if (!c.anim) { if (c.fait) fin(); else pose(-PI); return; }
            await S.tween(5000, (k, u) => pose(-PI + 3 * PI * u));
            fin();
          },
          panneau: () => pc(3, true) }],
      texte: 'Retour à la mission : on garde sin(x), mais avec la contrainte <b>0 ≤ x ≤ 2π</b>.',
      q: { p: 'Combien de solutions optimales ? (tu peux cliquer sur un point)', colonne: true, o: [
        ['Une seule : x* = 3π/2', true, '−π/2 n\'est plus dans [0, 2π] : il n\'est plus admissible. Il reste un seul point admissible où sin vaut −1 : 3π/2.', 'q32'],
        ['Deux : x* = −π/2 et x* = 3π/2', false, '−π/2 < 0 : avec 0 ≤ x ≤ 2π, ce n\'est plus un point admissible.', 'qm12'],
        ['Aucune : sin n\'a pas de point le plus bas', false, 'sin atteint −1 en 3π/2, qui est dans [0, 2π] : c\'est le point admissible le plus bas.']] },
      scene(S, r) {
        S.dessine(`<g>${fond(P3, GPI, [[-3.8, 0], [2 * PI, 7]])}${crb(P3, Math.sin, PALE, -PI, 0, { pointille: true, ep: 2.5 })}${crb(P3, Math.sin, IND, 0, 2 * PI)}
          ${r.repondu ? reperes(P3, 3 * PI / 2, -1) + tagX(P3, 3 * PI / 2, 'x* = 3π/2', IND) + T(P3.X(-PI / 2), 330, '−π/2 hors de C', { ancre: 'middle', taille: 14, c: ROUGE }) : ''}
          ${pt(P3, -PI / 2, -1, '#fff', { k: r.repondu ? null : 'qm12' })}${pt(P3, 3 * PI / 2, -1, r.repondu ? IND : '#fff', { k: r.repondu ? null : 'q32' })}</g>`);
        haut(S, [['Minimiser sin(x)', ENCRE, 17, 800], ['s. c. 0 ≤ x ≤ 2π', ENCRE, 16, 700]]);
        bas(S, r.repondu ? [['−π/2 n\'est plus admissible', GRIS, 15], ['une seule solution optimale :', GRIS, 15], ['x* = 3π/2 ; minimum −1', IND, 17, 800]]
          : [['Combien de solutions', GRIS, 15], ['optimales, cette fois ?', GRIS, 15]]);
      } },

    { titre: 'ln : une seule solution', source: 'Cours 1 · diapo 32',
      cours: [
        { texte: 'Dernier exemple (diapo 32) : <b>minimiser ln(x) s. c. x ≥ e</b>. La zone grise, x < e, n\'est pas admissible.',
          faire: 'Clique sur les trois points admissibles marqués.',
          action: { clic: ['pe', 'p2e', 'p3e'] },
          apres: 'ln(e) = 1, ln(2e) ≈ 1,69, ln(3e) ≈ 2,10 : plus x est petit, plus ln(x) est petit. Le plus petit x admissible est e.',
          scene(S, c) {
            const PTS = [['pe', E, 1, 'x = e : ln(x) = 1'], ['p2e', 2 * E, Math.log(2 * E), 'x = 2e : ln(x) ≈ 1,69'], ['p3e', 3 * E, Math.log(3 * E), 'x = 3e : ln(x) ≈ 2,10']];
            S.dessine(`<g>${fond(P4, GE, [[-0.4, E]])}${crb(P4, Math.log, PALE, 0.05, E, { pointille: true, ep: 2.5 })}${crb(P4, Math.log, IND, E, 9.6)}
              ${PTS.map(([k, x, y]) => (c.vus.has(k) ? reperes(P4, x, y) : '') + pt(P4, x, y, c.vus.has(k) ? IND : '#fff', { k })).join('')}</g>`);
            haut(S, [['Minimiser ln(x)', ENCRE, 17, 800], ['s. c. x ≥ e', ENCRE, 16, 700]]);
            const ls = PTS.filter(p => c.vus.has(p[0])).map(p => [p[3], ENCRE, 16, 700]);
            if (c.fait) ls.push(['le plus bas : x = e', IND, 17, 800]);
            bas(S, ls.length ? ls : [['Clique sur un point.', GRIS, 15]]);
          },
          panneau: c => pc(4, false) },
        { texte: 'Allons chercher plus bas : plus à gauche, ln(x) diminue. Mais la contrainte x ≥ e arrête x.',
          faire: 'Fais glisser x vers la gauche.',
          action: { bouton: 'Faire glisser x' },
          apres: 'x s\'arrête au bord de la zone admissible, en e. Ce problème a une <b>unique solution optimale</b>, x* = e, et le minimum vaut alors ln(e) = <b>1</b> (diapo 32).',
          async scene(S, c) {
            S.dessine(`<g>${fond(P4, GE, [[-0.4, E]])}${crb(P4, Math.log, PALE, 0.05, E, { pointille: true, ep: 2.5 })}${crb(P4, Math.log, IND, E, 9.6)}</g>`);
            haut(S, [['Minimiser ln(x)', ENCRE, 17, 800], ['s. c. x ≥ e', ENCRE, 16, 700]]);
            const g = S.dessine('<g></g>'), inf = S.dessine('<g></g>');
            const pose = x => { g.innerHTML = pt(P4, x, Math.log(x), ORANGE, { r: 7 }); inf.innerHTML = lignes(540, 242, [[`x ≈ ${NUM.n(x, 2)}`, ENCRE, 17, 800], [`ln(x) ≈ ${NUM.n(Math.log(x), 2)}`, ROUGE, 17, 800]], 28); };
            const fin = () => {
              g.innerHTML = reperes(P4, E, 1) + pt(P4, E, 1, IND) + tagX(P4, E, 'x* = e', IND);
              inf.innerHTML = lignes(540, 242, [['x* = e : le bord de C', IND, 17, 800], ['minimum : ln(e) = 1', ROUGE, 17, 800], ['une seule solution optimale', GRIS, 15]], 28);
            };
            if (!c.anim) { if (c.fait) fin(); else pose(3 * E); return; }
            await S.tween(3500, (k, u) => pose(3 * E - 2 * E * u));
            fin();
          },
          panneau: c => pc(4, c.fait) }],
      texte: 'Retour à la mission : on garde ln(x), mais avec la contrainte <b>x ≥ 1</b>.',
      q: { p: 'Écris la solution optimale et le minimum : x* ; ln(x*).', saisie: {
        verifier: NUM.nombres([1, 0], 1e-9, 'Comme pour x ≥ e : le point admissible le plus bas est le plus petit x permis. Lis sa valeur sur la courbe : elle coupe l\'axe horizontal en x = 1.'), aide: 'x* ; ln(x*)', essai: '1 ; 0',
        ex: 'ln(x) grandit avec x : le plus petit x admissible, x* = 1, donne le minimum ln(1) = 0 (la courbe coupe l\'axe horizontal en x = 1).' } },
      scene(S, r) {
        S.dessine(`<g>${fond(P4, GE1, [[-0.4, 1]])}${crb(P4, Math.log, PALE, 0.05, 1, { pointille: true, ep: 2.5 })}${crb(P4, Math.log, IND, 1, 9.6)}
          ${r.repondu ? pt(P4, 1, 0, IND) + tagX(P4, 1, 'x* = 1', IND) : ''}</g>`);
        haut(S, [['Minimiser ln(x)', ENCRE, 17, 800], ['s. c. x ≥ 1', ENCRE, 16, 700]]);
        bas(S, r.repondu ? [['ln grandit avec x :', GRIS, 15], ['x* = 1, le bord de C', IND, 17, 800], ['minimum : ln(1) = 0', ROUGE, 17, 800]] : [['x* = ?', GRIS, 16], ['ln(x*) = ?', GRIS, 16]]);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais dire si un problème de minimisation a une solution optimale, et combien.'
        + H.cle('un problème peut n\'avoir <b>aucune</b> solution optimale : la fonction descend sans fin (−x², x ≤ 0 : vers −∞) ou s\'approche '
          + 'd\'une valeur sans l\'atteindre (exp(x), x ≤ 0 : vers 0). Il peut en avoir <b>plusieurs</b> (sin sur [−π, 2π] : −π/2 et 3π/2) '
          + 'ou <b>une seule</b> (ln(x), x ≥ e : x* = e, minimum 1). Changer la contrainte peut tout changer.'),
      scene(S) {
        S.dessine(`<g>${MINI.map((m, i) => mini(m, i, true)).join('')}</g>`);
        haut(S, [['Aucune solution :', ROUGE, 16, 800], ['la valeur descend sans fin (−x²)', GRIS, 15], ['ou n\'est jamais atteinte (exp)', GRIS, 15], ['deux pour sin ; une pour ln', IND, 16, 800]]);
        bas(S, [['Le minimum, s\'il existe,', ENCRE, 16, 800], ['est unique ; les minimiseurs,', ENCRE, 16, 800], ['pas forcément.', ENCRE, 16, 800]]);
      } }
  ]
});
}

})();
