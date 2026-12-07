/* Monde 3 · Le GPS des routeurs — chapitre 3, routage dynamique.
   Niveau 1 : diapos 3 à 17 (statique ou dynamique, plan de contrôle, processus à état de liens sur R1…R5).
   Niveau 2 : diapos 18 à 29 (Dijkstra sur le graphe u, v, w, x, y, z ; tableau du cours reproduit case par case).
   Niveau 3 : diapos 31 à 39 (métrique, partage de charge, distance administrative).
   L'exercice des diapos 40 à 42 (programmer Dijkstra) reste à l'étudiant : rien ici ne le code. */
(() => {
const { D, H } = JEU;

JEU.css(`
.m3-t table.t{font-size:13px}
.m3-t table.t td,.m3-t table.t th{padding:3px 7px}
.m3-t table.t td code{font-size:12.5px}
.m3-q{color:#b42318;font-weight:800}
.m3-dij table.t{width:100%;font-size:13.5px}
.m3-dij table.t td,.m3-dij table.t th{text-align:center;padding:3px 4px;white-space:nowrap}
.m3-dij table.t td:nth-child(2){font-family:var(--mono);font-size:12.5px}
.m3-leg{font-size:13px;color:var(--gris);margin:4px 0 0}
.m3-lsp{border:2.5px solid #a16207;background:#fff8d6;border-radius:12px;padding:6px 10px;margin-top:6px}
.m3-lsp>b{display:block;font-size:14px;margin-bottom:2px}
.m3-cli{font:12.5px/1.55 var(--mono);background:#1b2440;color:#e8edf7;border-radius:10px;padding:8px 10px;white-space:pre;overflow-x:auto;margin:8px 0}
.m3-cli .ad{color:#86efac;font-weight:800}.m3-cli .met{color:#93c5fd;font-weight:800}
.m3-liste{margin:4px 0;padding-left:20px;font-size:14px}
.m3-liste li{margin:2px 0}
.m3-fond .cible:hover .halo,.m3-fond .cible:focus-visible .halo{opacity:.4}
.m3-fond .cible:hover .cadre,.m3-fond .cible:focus-visible .cadre{stroke:#1b2440;stroke-width:8}
.m3-surl,.m3-fond+.dyn{pointer-events:none}
.m3-fond+.dyn .m3-exfond,.m3-fond+.dyn .m3-exn{pointer-events:auto}
.m3-exn.cible{cursor:pointer}.m3-exn.cible circle{stroke:#f59e0b;stroke-width:6}
.m3-exn.cible:hover circle,.m3-exn.cible:focus-visible circle{fill:#1b2440}
`);

/* ---------------- outils communs aux trois niveaux ---------------- */
const routeur = (nom, ech = 1, taille = 13) =>
  `<g transform="scale(${ech})">${D.rt}<text x="0" y="27.5" text-anchor="middle" font-size="${taille}" font-weight="800" fill="#fff">${nom}</text></g>`;
const pastille = (x, y, t, c = '#7c3aed', f = '#4c1d95') =>
  `<g><circle cx="${x}" cy="${y}" r="12.5" fill="#fff" stroke="${c}" stroke-width="2"/><text x="${x}" y="${y + 4.5}" text-anchor="middle" font-size="12.5" font-weight="800" fill="${f}">${t}</text></g>`;
const etiquette = (x, y, t, { fond = '#fff', bord = '#1b2440', coul = '#1b2440', taille = 12.5 } = {}) => {
  const l = String(t).replace(/<[^>]+>/g, '').length * taille * .58 + 16, h = taille + 11;
  return `<g><rect x="${x - l / 2}" y="${y - h / 2}" width="${l}" height="${h}" rx="${h / 2}" fill="${fond}" stroke="${bord}" stroke-width="1.8"/><text x="${x}" y="${y + taille * .36}" text-anchor="middle" font-size="${taille}" font-weight="700" fill="${coul}">${t}</text></g>`;
};
const VERT = { fond: '#e3f6ec', bord: '#157347', coul: '#0f5132' };
const JAUNE = { fond: '#fff3c4', bord: '#b45309', coul: '#7c2d12' };
const ROUGE = { fond: '#fdebea', bord: '#b42318', coul: '#7a1a12' };
const VIOLET = { fond: '#f1eaff', bord: '#6d28d9', coul: '#4c1d95' };
const GRIS = { fond: '#f4f7fc', bord: '#9aa6bd', coul: '#55607a' };
const enveloppe = (t = '') =>
  `<g><rect x="-15" y="-10" width="30" height="20" rx="3" fill="#ffd84d" stroke="#a16207" stroke-width="2"/><path d="M-14 -9l14 10 14-10" fill="none" stroke="#a16207" stroke-width="2"/>${t ? `<rect x="-25" y="12" width="50" height="16" rx="5" fill="#fff" stroke="#a16207" stroke-width="1.5"/><text y="24" text-anchor="middle" font-size="11" font-weight="800" fill="#713f12">${t}</text>` : ''}</g>`;
const aTrouver = v => `<span class="m3-q">${v}</span>`;
/* à appeler en tête de chaque init : classe de portée pour le CSS, calque de surlignage sous les appareils */
const prepare = S => { S.fond.g.classList.add('m3-fond'); S.etat.surl = S.ajoute(S.fond.liens, '<g class="m3-surl"></g>'); };
const efface = S => { if (S.etat.surl) S.etat.surl.innerHTML = ''; };

/* extrémités d'un segment, raccourci au bord des appareils (rayon(k) = [rx, ry] ou null) */
function bouts(S, a, b, rayon) {
  const [x1, y1] = S.p(a), [x2, y2] = S.p(b), L = Math.hypot(x2 - x1, y2 - y1) || 1, c = (x2 - x1) / L, s = (y2 - y1) / L;
  const r = k => { const R = rayon(k); return R ? Math.hypot(R[0] * c, R[1] * s) : 0; };
  const ra = r(a), rb = r(b);
  return [x1 + c * ra, y1 + s * ra, x2 - c * rb, y2 - s * rb];
}
/* surligne des liaisons, sous les appareils (calque S.etat.surl, vidé à chaque étape) */
function surligne(S, segs, { couleur = '#f59e0b', ep = 11, op = .55, pointille = false, fleche = false, rayon = () => null } = {}) {
  let h = '';
  for (const [a, b] of segs) {
    const [x1, y1, x2, y2] = bouts(S, a, b, rayon);
    h += fleche ? D.fleche(x1, y1, x2, y2, { couleur, ep })
      : `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${couleur}" stroke-width="${ep}" stroke-linecap="round" opacity="${op}" ${pointille ? 'stroke-dasharray="12 10"' : ''}/>`;
  }
  return S.ajoute(S.etat.surl, `<g>${h}</g>`);
}
const chemin = l => l.slice(0, -1).map((k, i) => [k, l[i + 1]]);

/* =====================================================================
   Niveau 1 · Les voisins se parlent — routage à état de liens (diapos 3 à 17)
   ===================================================================== */
const P1 = { R1: [200, 235], R2: [450, 105], R3: [450, 235], R4: [450, 365], R5: [700, 235] };
const LAN1 = {
  R1: { net: '10.1.0.0/16', bout: [85, 235], v: true, lab: [85, 192, 'middle'], pil: [120, 235] },
  R2: { net: '10.5.0.0/16', bout: [450, 28], v: false, lab: [490, 33, 'start'], pil: [450, 56] },
  R3: { net: '10.6.0.0/16', bout: [548, 235], v: true, lab: [558, 240, 'start'], pil: [522, 235] },
  R4: { net: '10.8.0.0/16', bout: [450, 438], v: false, lab: [490, 443, 'start'], pil: [450, 418] },
  R5: { net: '10.11.0.0/16', bout: [815, 235], v: true, lab: [815, 192, 'middle'], pil: [768, 235] }
};
const LIENS1 = [
  { a: 'R1', b: 'R2', net: '10.2.0.0/16', c: 20, pil: [325, 170], lab: [302, 150, 'end'] },
  { a: 'R1', b: 'R3', net: '10.3.0.0/16', c: 5, pil: [325, 235], lab: [325, 262, 'middle'] },
  { a: 'R1', b: 'R4', net: '10.4.0.0/16', c: 20, pil: [325, 300], lab: [302, 328, 'end'] },
  { a: 'R3', b: 'R4', net: '10.7.0.0/16', c: 10, pil: [450, 300], lab: [468, 296, 'start'] },
  { a: 'R2', b: 'R5', net: '10.9.0.0/16', c: 10, pil: [575, 170], lab: [598, 150, 'start'] },
  { a: 'R4', b: 'R5', net: '10.10.0.0/16', c: 10, pil: [575, 300], lab: [598, 328, 'start'] }
];
const FICHES1 = {
  R1: '<b>R1</b><br>Fa0/0 · 10.1.0.1 · LAN 10.1.0.0/16 (coût 2)<br>S0/0/0 → R2 · 10.2.0.0/16 (coût 20)<br>S0/0/1 → R3 · 10.3.0.0/16 (coût 5)<br>S0/1/0 → R4 · 10.4.0.0/16 (coût 20)',
  R2: '<b>R2</b><br>LAN 10.5.0.0/16 (coût 2)<br>→ R1 · 10.2.0.0/16 (coût 20)<br>→ R5 · 10.9.0.0/16 (coût 10)',
  R3: '<b>R3</b><br>LAN 10.6.0.0/16 (coût 2)<br>→ R1 · 10.3.0.0/16 (coût 5)<br>→ R4 · 10.7.0.0/16 (coût 10)',
  R4: '<b>R4</b><br>LAN 10.8.0.0/16 (coût 2)<br>→ R1 · 10.4.0.0/16 (coût 20)<br>→ R3 · 10.7.0.0/16 (coût 10)<br>→ R5 · 10.10.0.0/16 (coût 10)',
  R5: '<b>R5</b><br>LAN 10.11.0.0/16 (coût 2)<br>→ R2 · 10.9.0.0/16 (coût 10)<br>→ R4 · 10.10.0.0/16 (coût 10)'
};
const B1 = { R1: [140, 286], R2: [496, 75], R3: [496, 205], R4: [500, 392], R5: [746, 270] };   // LSP rangés près de chaque routeur
const T1 = { R1: [140, 286], R2: [562, 98], R3: [450, 186], R4: [560, 380], R5: [700, 298] };   // étiquettes, sans cacher le nom du routeur
const ARBRE_R1 = [['R1', 'R2'], ['R1', 'R3'], ['R3', 'R4'], ['R4', 'R5']];
const ARBRE_R4 = [['R4', 'R3'], ['R3', 'R1'], ['R4', 'R5'], ['R5', 'R2']];
const LIENS_DE_R1 = [['lan-R1', 'R1'], ['R1', 'R2'], ['R1', 'R3'], ['R1', 'R4']];

function init1(S) {
  prepare(S);
  for (const [k, [x, y]] of Object.entries(P1)) S.pose(k, x, y);
  let h = '';
  for (const [k, L] of Object.entries(LAN1)) {
    const [x1, y1] = P1[k], [x2, y2] = L.bout;
    S.pose('lan-' + k, x2, y2);
    const barre = L.v ? `M${x2} ${y2 - 28}V${y2 + 28}` : `M${x2 - 30} ${y2}H${x2 + 30}`;
    h += `<g data-k="lan-${k}" aria-label="LAN ${L.net}"><path d="M${x1} ${y1}L${x2} ${y2}" stroke="transparent" stroke-width="26"/><path class="cadre" d="M${x1} ${y1}L${x2} ${y2}" stroke="#7c89a8" stroke-width="5"/><path d="${barre}" stroke="#1b2440" stroke-width="6" stroke-linecap="round"/></g>`;
  }
  for (const L of LIENS1) {
    const [x1, y1] = P1[L.a], [x2, y2] = P1[L.b];
    h += `<g data-k="l-${L.a}-${L.b}" aria-label="Liaison ${L.a}–${L.b}, ${L.net}"><path d="M${x1} ${y1}L${x2} ${y2}" stroke="transparent" stroke-width="26"/><path class="cadre" d="M${x1} ${y1}L${x2} ${y2}" stroke="#7c89a8" stroke-width="5" stroke-linecap="round"/></g>`;
  }
  // les liaisons passent sous le calque de surlignage
  S.fond.liens.insertAdjacentHTML('afterbegin', `<g>${h}</g>`);
  for (const [k, [x, y]] of Object.entries(P1)) S.appareil(k, routeur(k), x, y, { fiche: FICHES1[k], rHalo: 56 });
  const net = (x, y, a, t) => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="12.5" fill="#55607a" ${D.MONO}>${t}</text>`;
  let t = '';
  for (const L of LIENS1) t += pastille(...L.pil, L.c) + net(...L.lab, L.net);
  for (const L of Object.values(LAN1)) t += pastille(...L.pil, 2) + net(...L.lab, L.net);
  S.ajoute(S.fond.objets, `<g>${t}</g>`);
}
const destination5 = S => S.dessine(`<g><circle cx="815" cy="235" r="25" fill="none" stroke="#dc2626" stroke-width="3.5" stroke-dasharray="7 5"/>${etiquette(815, 292, 'destination', ROUGE)}</g>`);
const badges1 = (S, t, st) => S.dessine(`<g>${Object.values(T1).map(p => etiquette(...p, t, st)).join('')}</g>`);
const reposLSP = (S, keys) => S.dessine(`<g>${keys.map(k => `<g transform="translate(${B1[k][0]} ${B1[k][1]})">${enveloppe()}</g>`).join('')}</g>`);
const lspR1 = S => S.dessine(`<g transform="translate(200 172)">${enveloppe('LSP R1')}</g>`);
async function voyageChemin(S, l, anim, dessin = D.jeton('paquet')) {
  const j = S.jeton(dessin, l[0], -4);
  if (anim) await S.voyage(j, l, { dy: -4, saut: 10, duree: 650 }); else S.poser(j, l[l.length - 1], -4);
  return j;
}

const tLiensR1 = (voisins) => `<div class="m3-t">${H.table(['Interface', 'Réseau', 'Type', 'Coût', 'Voisin'],
  [['Fa0/0', '10.1.0.0/16', 'Ethernet', '2', voisins ? 'aucun' : aTrouver('?')],
   ['S0/0/0', '10.2.0.0/16', 'série', '20', voisins ? 'R2' : aTrouver('?')],
   ['S0/0/1', '10.3.0.0/16', 'série', '5', voisins ? 'R3' : aTrouver('?')],
   ['S0/1/0', '10.4.0.0/16', 'série', '20', voisins ? 'R4' : aTrouver('?')]])}</div>`;
const LSP_R1 = `<div class="m3-lsp"><b>LSP de R1</b><div class="m3-t">${H.table(['Lien', 'Réseau', 'Coût'],
  [['R1 ; réseau Ethernet', '10.1.0.0/16', '2'], ['R2 ; série point à point', '10.2.0.0/16', '20'],
   ['R3 ; série point à point', '10.3.0.0/16', '5'], ['R4 ; série point à point', '10.4.0.0/16', '20']])}</div></div>`;
const LSDB = [
  ['R1', 'son LAN', '10.1.0.0/16', 2], ['', 'R2', '10.2.0.0/16', 20], ['', 'R3', '10.3.0.0/16', 5], ['', 'R4', '10.4.0.0/16', 20],
  ['R2', 'son LAN', '10.5.0.0/16', 2], ['', 'R1', '10.2.0.0/16', 20], ['', 'R5', '10.9.0.0/16', 10],
  ['R3', 'son LAN', '10.6.0.0/16', 2], ['', 'R1', '10.3.0.0/16', 5], ['', 'R4', '10.7.0.0/16', 10],
  ['R4', 'son LAN', '10.8.0.0/16', 2], ['', 'R1', '10.4.0.0/16', 20], ['', 'R3', '10.7.0.0/16', 10], ['', 'R5', '10.10.0.0/16', 10],
  ['R5', 'son LAN', '10.11.0.0/16', 2], ['', 'R2', '10.9.0.0/16', 10], ['', 'R4', '10.10.0.0/16', 10]
];
const SPF_R1 = [['10.5.0.0/16', 'R1 → R2', '22'], ['10.6.0.0/16', 'R1 → R3', '7'], ['10.7.0.0/16', 'R1 → R3', '15'], ['10.8.0.0/16', 'R1 → R3 → R4', '17'],
  ['10.9.0.0/16', 'R1 → R2', '30'], ['10.10.0.0/16', 'R1 → R3 → R4', '25'], ['10.11.0.0/16', 'R1 → R3 → R4 → R5', '27']];
const TABLE_R1 = [['10.1.0.0/16', 'directement connecté (Fa0/0)', '—'], ['10.2.0.0/16', 'directement connecté (S0/0/0)', '—'],
  ['10.3.0.0/16', 'directement connecté (S0/0/1)', '—'], ['10.4.0.0/16', 'directement connecté (S0/1/0)', '—'],
  ['10.5.0.0/16', 'via R2, série 0/0/0', '22'], ['10.6.0.0/16', 'via R3, série 0/0/1', '7'], ['10.7.0.0/16', 'via R3, série 0/0/1', '15'],
  ['10.8.0.0/16', 'via R3, série 0/0/1', '17'], ['10.9.0.0/16', 'via R2, série 0/0/0', '30'], ['10.10.0.0/16', 'via R3, série 0/0/1', '25'],
  ['10.11.0.0/16', 'via R3, série 0/0/1', '27']];
const TABLE_R4 = [['LAN de R1 (10.1.0.0/16)', 'R4 → R3 → R1', '17'], ['LAN de R2 (10.5.0.0/16)', 'R4 → R5 → R2', '22'],
  ['LAN de R3 (10.6.0.0/16)', 'R4 → R3', '12'], ['LAN de R5 (10.11.0.0/16)', 'R4 → R5', '12']];

/* ---- « Le cours » interactif de l'étape « Qui calcule la table ? » (diapos 5 et 6) ---- */
/* écran 1 : zoom dans R1, deux étages ; un paquet d'en-tête 0111 traverse le plan de données (table d'exemple) */
const ZOOM_TABLE = [['0100', '1'], ['0111', '3'], ['1010', '2']];
const PORTS = { 1: 262, 2: 317, 3: 372 };
function zoomR1(S, c) {
  efface(S);
  const fini = c.fait && !c.anim;
  let t = `<rect width="900" height="460" fill="#eef5ff" opacity=".96"/>
    ${D.txt(450, 34, "À l'intérieur de R1", 'font-size="18" font-weight="800" fill="#1b2440"')}
    <rect x="210" y="48" width="480" height="390" rx="24" fill="#fff" stroke="#33559f" stroke-width="4"/>
    <rect x="232" y="208" width="436" height="210" rx="16" fill="#e9f0ff" stroke="#2554c7" stroke-width="2.5"/>
    <text x="250" y="232" font-size="15" font-weight="800" fill="#1e3a8a">Plan de données (data plane)</text>
    <circle cx="210" cy="300" r="9" fill="#fff" stroke="#33559f" stroke-width="3"/>${D.txt(160, 336, 'entrée', 'font-size="13" font-weight="700" fill="#55607a"')}
    ${D.txt(745, 236, 'sorties', 'font-size="13" font-weight="700" fill="#55607a"')}`;
  for (const [n, y] of Object.entries(PORTS)) t += pastille(690, y, n, '#2554c7', '#1e3a8a');
  // la table : en-tête 242-264, puis une ligne de 24 px par entrée
  t += `<rect x="400" y="242" width="156" height="94" fill="#fff" stroke="#9aa6bd" stroke-width="1.5"/><rect x="400" y="242" width="156" height="22" fill="#f4f7fc" stroke="#9aa6bd" stroke-width="1.5"/><g class="z-ligne"></g>
    <text x="445" y="258" text-anchor="middle" font-size="12.5" font-weight="800">en-tête</text><text x="523" y="258" text-anchor="middle" font-size="12.5" font-weight="800">sortie</text>
    <path d="M490 242v94" stroke="#9aa6bd" stroke-width="1.5"/>`;
  ZOOM_TABLE.forEach(([b, p], i) => { t += `<text x="445" y="${281 + 24 * i}" text-anchor="middle" font-size="13" ${D.MONO}>${b}</text><text x="523" y="${281 + 24 * i}" text-anchor="middle" font-size="13" ${D.MONO}>${p}</text>`; });
  t += `${D.txt(478, 352, "table de routage (exemple)", 'font-size="11.5" fill="#55607a"')}`;
  const tab = S.dessine(`<g>${t}</g>`);
  // l'étage du dessus, grisé tant que le paquet n'est pas passé
  const ctrl = S.dessine(`<g opacity="${fini ? 1 : .35}"><rect x="232" y="68" width="436" height="120" rx="16" fill="#f1eaff" stroke="#6d28d9" stroke-width="2.5"/>
    <text x="250" y="92" font-size="15" font-weight="800" fill="#4c1d95">Plan de contrôle (control plane)</text>
    <rect x="430" y="116" width="180" height="44" rx="10" fill="#fff" stroke="#6d28d9" stroke-width="2"/>${D.txt(520, 143, 'calcule la table', 'font-size="14" font-weight="800" fill="#4c1d95"')}</g>`);
  const fleche = () => S.dessine(`<g>${D.fleche(520, 162, 520, 240, { couleur: '#6d28d9', ep: 3 })}<text x="532" y="226" font-size="12.5" font-weight="700" fill="#4c1d95">remplit</text></g>`);
  // la ligne 0111 surlignée, sous le texte de la table
  const ligne = () => S.ajoute(tab.querySelector('.z-ligne'), '<rect x="401" y="288" width="154" height="24" fill="#fff3c4" stroke="#b45309" stroke-width="2"/>');
  const paquet = S.dessine(`<g>${enveloppe('0111')}</g>`);
  if (!c.anim) {
    paquet.setAttribute('transform', fini ? 'translate(800 372)' : 'translate(120 300)');
    if (fini) { ligne(); fleche(); }
    return;
  }
  return (async () => {
    paquet.setAttribute('transform', 'translate(120 300)');
    await S.voyage(paquet, [[120, 300], [360, 300]], { dy: 0, saut: 14, duree: 900 });
    ligne();
    await S.pause(700);
    await S.voyage(paquet, [[360, 300], [360, 372], [690, 372], [800, 372]], { dy: 0, saut: 6, duree: 550 });
    await S.tween(500, k => ctrl.setAttribute('opacity', .35 + .65 * k));
    await S.apparait(fleche());
  })();
}

/* écran 2 : le réseau R1…R5, approche traditionnelle ou SDN */
const CTRL = [80, 84];
const TABLEAU = '<g><rect x="-14" y="-11" width="28" height="22" rx="3" fill="#fff" stroke="#c2410c" stroke-width="2"/><path d="M-14 -4h28M-14 3h28M-3 -11v22" stroke="#c2410c" stroke-width="1.5"/></g>';
const PAIRES1 = LIENS1.map(L => [L.a, L.b]);
const surLien = (L, u) => { const [x1, y1] = P1[L.a], [x2, y2] = P1[L.b]; return [x1 + (x2 - x1) * u, y1 + (y2 - y1) * u]; };
async function approcheTradi(S, anim) {
  surligne(S, PAIRES1, { couleur: '#7c3aed', ep: 9, op: .3 });
  badges1(S, 'algorithme', VIOLET);
  const pose = () => S.dessine(`<g>${LIENS1.map(L => [.3, .7].map(u => `<g transform="translate(${surLien(L, u)}) scale(.7)">${enveloppe()}</g>`).join('')).join('')}</g>`);
  if (!anim) return pose();
  for (let tour = 0; tour < 2; tour++) {
    const env = LIENS1.flatMap(L => [[L.a, L.b], [L.b, L.a]]).map(ch => [S.dessine(`<g><g transform="scale(.7)">${enveloppe()}</g></g>`), ch]);
    await Promise.all(env.map(([g, ch]) => S.voyage(g, ch, { dy: 0, saut: 8, duree: 1100 })));
    env.forEach(([g]) => g.remove());
  }
  pose();
}
async function approcheSDN(S, anim) {
  surligne(S, PAIRES1, { couleur: '#ffffff', ep: 9, op: .7 });
  surligne(S, Object.keys(P1).map(k => [CTRL, k]), { couleur: '#c2410c', ep: 3, op: .75, pointille: true, rayon: k => typeof k === 'string' ? [48, 32] : null });
  S.dessine(`<g><g transform="translate(80 58) scale(.8)">${D.serveur}</g>
    <text x="112" y="52" font-size="15" font-weight="800" fill="#7c2d12">Contrôleur distant</text>
    <text x="112" y="70" font-size="12.5" fill="#55607a">(remote controller)</text>
    ${etiquette(150, 440, "pas d'échange entre routeurs", GRIS)}</g>`);
  const recues = () => S.dessine(`<g>${Object.values(T1).map(p => etiquette(...p, 'table reçue', JAUNE)).join('')}</g>`);
  if (!anim) return recues();
  const t = Object.keys(P1).map(k => [S.dessine(`<g>${TABLEAU}</g>`), k]);
  await Promise.all(t.map(([g, k]) => S.voyage(g, [CTRL, k], { dy: 0, saut: 30, duree: 1300 })));
  t.forEach(([g]) => g.remove());
  await S.apparait(recues());
}
function deuxApproches(S, c) {
  efface(S);
  if (c.choix == null) return S.dessine(`<g>${Object.values(T1).map(p => etiquette(...p, 'table ?', GRIS)).join('')}</g>`);
  return c.choix === 0 ? approcheTradi(S, c.anim) : approcheSDN(S, c.anim);
}
/* le carnet qui se remplit à droite */
const carnetPlans = vu => `<div class="m3-t">${H.table(['Étage du routeur', 'Rôle'], [
  ['plan de données', vu ? 'applique la table à chaque paquet' : aTrouver('?')],
  ['plan de contrôle', vu ? 'calcule la table' : aTrouver('?')]])}</div>`;
const carnetApproches = vus => `<div class="m3-t">${H.table(['Approche', 'Qui calcule les tables ?', 'Les routeurs se parlent ?'], [
  ['traditionnelle', vus.has(0) ? 'chaque routeur (algorithme distribué)' : aTrouver('?'), vus.has(0) ? 'oui, avec leurs voisins' : aTrouver('?')],
  ['SDN', vus.has(1) ? 'un contrôleur distant' : aTrouver('?'), vus.has(1) ? 'non' : aTrouver('?')]])}</div>`;

/* ---- « Le cours » des autres étapes du niveau 1 : la règle sur R3, R5 ou R2, la question sur R1 ou R4 ---- */
const croix = (x, y) => `<g stroke="#dc2626" stroke-width="5" stroke-linecap="round"><path d="M${x - 10} ${y - 10}l20 20M${x + 10} ${y - 10}l-20 20"/></g>`;
const LIENS_DE = k => [['lan-' + k, k], ...LIENS1.filter(L => L.a === k || L.b === k).map(L => [L.a, L.b])];
/* les lignes de la LSDB qui forment le LSP du routeur k */
const lspDe = k => { const i = LSDB.findIndex(l => l[0] === k), out = [LSDB[i]]; for (let j = i + 1; j < LSDB.length && !LSDB[j][0]; j++) out.push(LSDB[j]); return out; };
const tLSP = k => `<div class="m3-lsp"><b>LSP de ${k}</b><div class="m3-t">${H.table(['Lien', 'Réseau', 'Coût'],
  lspDe(k).map(l => [l[1] === 'son LAN' ? `${k} ; réseau Ethernet` : `${l[1]} ; série point à point`, l[2], l[3]]))}</div></div>`;
const tLiensDe = (k, voisins) => `<div class="m3-t">${H.table(['Réseau', 'Type', 'Coût', 'Voisin'],
  lspDe(k).map(l => [l[2], l[1] === 'son LAN' ? 'Ethernet' : 'série', l[3], voisins ? (l[1] === 'son LAN' ? 'aucun' : l[1]) : aTrouver('?')]))}</div>`;
const tLSDB = seul => `<div class="m3-t">${H.table(['États de liens de', 'Connecté à', 'Réseau', 'Coût'],
  (seul ? lspDe(seul) : LSDB).map(l => [l[0] ? `<b>${l[0]}</b>` : '', l[1], `<code>${l[2]}</code>`, l[3]]))}</div>`;
const envoi = (S, a, b, t) => { const j = S.jeton(enveloppe(t), a, -6); return S.voyage(j, [a, b], { dy: -6, saut: 16, duree: 900 }).then(() => j.remove()); };

/* étape « Statique ou dynamique ? » : la liaison R4–R5 tombe (diapos 3 et 4) */
const ROUTE_R4 = ['R4', 'R5', 'lan-R5'], DETOUR_R4 = ['R4', 'R3', 'R1', 'R2', 'R5', 'lan-R5'], COUPURE = [525, 326];
function panneStatique(S, c) {
  efface(S); S.halo('R4'); destination5(S);
  surligne(S, chemin(ROUTE_R4), { couleur: '#16a34a', ep: 8, op: .6 });
  S.dessine(etiquette(170, 60, 'route statique de R4 vers le LAN de R5', VERT));
  if (!c.anim && !c.fait) return;
  return (async () => {
    const x = S.dessine(croix(...COUPURE)); if (c.anim) await S.apparait(x);
    await voyageChemin(S, ['R4', COUPURE], c.anim);
    const p = S.dessine(etiquette(560, 405, 'paquet perdu', ROUGE)); if (c.anim) await S.apparait(p);
  })();
}
function panneDynamique(S, c) {
  efface(S); S.halo('R4'); destination5(S);
  S.dessine(etiquette(130, 60, 'routage dynamique', VIOLET));
  if (!c.anim && !c.fait) { surligne(S, chemin(ROUTE_R4), { couleur: '#16a34a', ep: 8, op: .6 }); return; }
  return (async () => {
    const x = S.dessine(croix(...COUPURE)); if (c.anim) await S.apparait(x);
    const d = surligne(S, chemin(DETOUR_R4), { couleur: '#16a34a', ep: 8, op: .7, pointille: true }); if (c.anim) await S.apparait(d);
    await voyageChemin(S, DETOUR_R4, c.anim);
  })();
}
const carnetStatDyn = (s, d) => `<div class="m3-t">${H.table(['', 'Statique', 'Dynamique'], [
  ['Qui écrit les routes ?', "l'administrateur, à la main", d ? 'le protocole de routage' : aTrouver('?')],
  ['Une liaison tombe', s ? "paquets perdus jusqu'à la correction à la main" : aTrouver('?'), d ? 'un nouveau chemin, trouvé tout seul' : aTrouver('?')]])}</div>`;

/* étapes 2 à 4 du processus, jouées par R3 puis R5 */
async function helloR3(S, c) {
  efface(S); S.halo('R3'); surligne(S, LIENS_DE('R3'), { couleur: '#facc15', ep: 13, op: .7 });
  if (!c.anim && !c.fait) return;
  if (c.anim) await Promise.all(['R1', 'R4', 'lan-R3'].map(b => envoi(S, 'R3', b, 'Hello')));
  const o = { taille: 12.5, couleur: '#1b2440' };
  S.bulle('R1', 'Hello, je suis R1', o);
  S.bulle('R4', 'Hello, je suis R4', { ...o, dx: -100, dy: 48 });
  S.dessine(etiquette(548, 190, 'personne', GRIS));
}
async function fabriqueLSP(S, c) {
  efface(S); S.halo('R3');
  const l = surligne(S, LIENS_DE('R3'), { couleur: '#facc15', ep: 13, op: .7 });
  if (!c.anim && !c.fait) return;
  const env = () => S.dessine(`<g transform="translate(450 168)">${enveloppe('LSP R3')}</g>`);
  if (!c.anim) { l.setAttribute('opacity', .3); return env(); }
  await S.pause(300);
  await S.tween(600, k => l.setAttribute('opacity', 1 - .7 * k));
  await S.apparait(env());
}
async function inondeR5(S, c) {
  efface(S); S.halo('R5');
  S.dessine(`<g transform="translate(700 172)">${enveloppe('LSP R5')}</g>`);
  if (!c.anim && !c.fait) return;
  if (c.anim) await Promise.all([envoi(S, 'R5', 'R2', 'LSP R5'), envoi(S, 'R5', 'R4', 'LSP R5')]);
  reposLSP(S, ['R2', 'R4']);
  if (c.anim) await Promise.all([envoi(S, 'R2', 'R1', 'LSP R5'), envoi(S, 'R4', 'R1', 'LSP R5'), envoi(S, 'R4', 'R3', 'LSP R5')]);
  reposLSP(S, ['R1', 'R3']);
  const t = S.dessine(etiquette(130, 362, 'R1 : 2ᵉ copie ignorée', GRIS)); if (c.anim) await S.apparait(t);
}
async function lsdbR2(S, c) {
  efface(S); S.halo('R2');
  if (!c.anim && !c.fait) return;
  if (c.anim) await Promise.all([['R1', 'R2'], ['R3', 'R1', 'R2'], ['R4', 'R5', 'R2'], ['R5', 'R2']].map(ch => {
    const j = S.jeton(enveloppe('LSP ' + ch[0]), ch[0], -6);
    return S.voyage(j, ch, { dy: -6, saut: 16, duree: 900 }).then(() => j.remove());
  }));
  const b = S.dessine(etiquette(...T1.R2, 'LSDB complète', VERT)); if (c.anim) await S.apparait(b);
}

/* étape 5 : SPF compare les chemins de R1 vers 10.9.0.0/16 (la liaison R2–R5, coût 10) */
const CHEMINS_109 = [
  { t: 'Par R2', ch: ['R1', 'R2'], calc: '20 + 10 = 30' },
  { t: 'Par R4', ch: ['R1', 'R4', 'R5'], calc: '20 + 10 + 10 = 40' },
  { t: 'Par R3', ch: ['R1', 'R3', 'R4', 'R5'], calc: '5 + 10 + 10 + 10 = 35' }];
function spf109(S, c) {
  efface(S); S.halo('R1');
  surligne(S, [['R2', 'R5']], { couleur: '#dc2626', ep: 9, op: .45, pointille: true });
  S.dessine(etiquette(690, 130, 'destination : 10.9.0.0/16', ROUGE));
  if (c.choix == null) return;
  const C = CHEMINS_109[c.choix];
  surligne(S, chemin(C.ch), { couleur: '#f59e0b', ep: 7, op: .95 });
  S.dessine(etiquette(150, 60, `${C.t} : ${C.calc}`, JAUNE));
  return voyageChemin(S, C.ch, c.anim);
}
const carnetSPF = vus => `<div class="m3-t">${H.table(['Chemin vers 10.9.0.0/16', 'Calcul', 'Coût'],
  CHEMINS_109.map((C, i) => vus.has(i) ? [C.t, C.calc, C.calc.split('= ')[1]] : [C.t, aTrouver('?'), aTrouver('?')]), { vu: vus.size === 3 ? 0 : -1 })}</div>`;

/* dernière étape : la table de routage, avec l'exemple de 10.10.0.0/16 (la liaison R4–R5) */
const tTableR1 = plein => `<div class="m3-t">${H.table(['Réseau', 'Route', 'Coût'],
  TABLE_R1.filter((_, i) => plein || i < 4).map((l, i) => i === 7 ? [l[0], aTrouver('?'), aTrouver('?')] : l), { vu: plein ? 9 : -1 })}</div>`;
async function tableR1(S, c) {
  efface(S); S.halo('R1');
  if (!c.anim && !c.fait) return;
  surligne(S, [['R4', 'R5']], { couleur: '#dc2626', ep: 9, op: .45, pointille: true });
  surligne(S, chemin(['R1', 'R3', 'R4']), { couleur: '#f59e0b', ep: 7, op: .95 });
  await voyageChemin(S, ['R1', 'R3', 'R4'], c.anim);
}

/* chacun son arbre : R1, puis R3 (le calcul de R3 se vérifie sur la LSDB : R2 par R1 = 25, par R4 et R5 = 30) */
const ARBRE_R3 = [['R3', 'R1'], ['R3', 'R4'], ['R1', 'R2'], ['R4', 'R5']];
async function deuxArbres(S, c) {
  efface(S);
  if (c.choix == null) return;
  const r = c.choix ? 'R3' : 'R1', A = c.choix ? ARBRE_R3 : ARBRE_R1;
  S.halo(r);
  S.dessine(etiquette(...T1[r], 'racine', VIOLET));
  for (const b of A) { const g = surligne(S, [b], { couleur: '#7c3aed', ep: 12, op: .45 }); if (c.anim) await S.apparait(g, 350); }
}
const branches = A => A.map(([a, b]) => `${a}–${b}`).join(', ');

JEU.niveau('m3-n1', {
  notions: 'routage statique ou dynamique, état de liens : Hello, LSP, LSDB, SPF',
  vue: '0 0 900 460',
  large: true,
  description: 'Cinq routeurs R1 à R5, chacun avec son LAN, reliés par des liaisons série dont le coût est écrit sur le câble',
  panneauTitre: 'Dans la mémoire de R1',
  astuce: "Clique sur un routeur pour lire ses liens et leurs coûts. Flèches ← → pour avancer ou reculer.",
  init: init1,
  etapes: [
    { titre: 'La mission',
      texte: `Voici le réseau du cours (diapos 11 à 17) : cinq routeurs, <b>R1 à R5</b>. Chacun a son réseau local (LAN), de coût 2. Les routeurs sont reliés par des liaisons série ; le <b>coût</b> de chaque liaison est écrit dans la pastille violette.<br>
        Personne n'a écrit de route à la main. <b>Ta mission :</b> suivre R1 pendant qu'il découvre le réseau tout seul, jusqu'à savoir joindre le LAN de R5, <b>10.11.0.0/16</b>.`,
      panneau: () => H.vide("R1 vient de démarrer. Il ne sait encore rien du réseau."),
      scene(S) { efface(S); S.halo('R1'); destination5(S); } },

    { titre: 'Statique ou dynamique ?',
      cours: [
        { source: 'diapo 3',
          texte: H.def('Routage statique (static routing) :', "l'administrateur configure chaque route à la main. C'est idéal pour un petit réseau sans chemin de secours (non redondant).") +
            `Ici, R4 a une route statique vers le LAN de R5, par la liaison R4–R5 (en vert).`,
          faire: 'Coupe la liaison R4–R5, puis regarde le paquet de R4.',
          action: { bouton: 'Couper la liaison R4–R5' },
          apres: `La route statique ne change pas toute seule : le paquet part toujours vers R5, et il se perd. Il faudra que l'administrateur corrige la route <b>à la main</b>.`,
          scene: panneStatique,
          panneau: c => carnetStatDyn(c.fait, false), panneauTitre: 'Ton carnet' },
        { source: 'diapo 4',
          texte: `Même réseau, même panne. Mais cette fois, les routeurs utilisent un protocole de <b>routage dynamique</b> (dynamic routing).`,
          faire: 'Coupe la liaison R4–R5 en routage dynamique.',
          action: { bouton: 'Couper la liaison R4–R5' },
          apres: `Le protocole a trouvé tout seul un autre chemin : R4 → R3 → R1 → R2 → R5. Le routage dynamique sait :
            <ul class="m3-liste"><li>découvrir les réseaux distants ;</li><li>tenir les informations à jour ;</li><li>choisir le chemin le plus approprié ;</li><li>trouver un nouveau meilleur chemin quand la topologie change.</li></ul>
            Il peut aussi partager des routes statiques par défaut avec les autres routeurs.`,
          scene: panneDynamique,
          panneau: c => carnetStatDyn(true, c.fait), panneauTitre: 'Ton carnet' }],
      texte: `Retour à R1. Il a des routes <b>statiques</b> qui passent par R2, et la liaison R1–R2 tombe (la croix rouge).`,
      q: { p: 'Que se passe-t-il pour les paquets de R1 qui passaient par R2 ?', colonne: true, o: [
        ['R1 trouve tout seul un autre chemin, par R3', false, "C'est justement ce qu'une route statique ne sait pas faire : elle ne change jamais toute seule."],
        ["Ils sont perdus, jusqu'à ce que l'administrateur corrige la route à la main", true, "Une route statique doit être ajustée manuellement à chaque changement de topologie. Le <b>routage dynamique</b>, lui, découvre les réseaux distants, tient ses informations à jour, choisit le meilleur chemin et en trouve un nouveau quand la topologie change (en vert pointillé)."],
        ['R2 prévient R1 de passer ailleurs', false, "Avec des routes statiques, les routeurs n'échangent aucune information de routage : R2 ne prévient personne."]] },
      panneau: r => r.repondu ? `<p><b>Ce que fait le routage dynamique</b> (diapo 4) :</p><ul class="m3-liste"><li>découvrir les réseaux distants ;</li><li>tenir les informations à jour ;</li><li>choisir le chemin le plus approprié ;</li><li>trouver un nouveau meilleur chemin quand la topologie change.</li></ul>` : H.vide('Réponds à la question.'),
      panneauTitre: 'Bon à savoir',
      scene(S, r) {
        efface(S); S.halo('R1');
        S.dessine(`<g stroke="#dc2626" stroke-width="5" stroke-linecap="round"><path d="M252 193l20 20M272 193l-20 20"/></g>`);
        if (r.repondu) surligne(S, [['R1', 'R3'], ['R3', 'R4'], ['R4', 'R5']], { couleur: '#16a34a', ep: 8, op: .8, pointille: true });
      } },

    { titre: 'Qui calcule la table ?', source: 'diapos 5 et 6',
      cours: [
        { source: 'diapo 5',
          texte: `Zoom à l'intérieur de R1. Un routeur fait <b>deux métiers</b>, rangés ici sur deux étages.` +
            H.def('Plan de données (data plane) :', "pour chaque paquet qui arrive, le routeur compare certains bits de l'en-tête (ici <code>0111</code>) aux entrées de sa <b>table de routage</b>, et choisit la sortie."),
          faire: 'Fais passer le paquet dans R1.',
          action: { bouton: 'Faire passer le paquet' },
          apres: `Le plan de données n'a rien calculé : il a seulement <b>lu</b> la table (ligne <code>0111</code> → sortie 3).` +
            H.def('Plan de contrôle (control plane) :', "l'étage du dessus. C'est lui qui <b>calcule</b> la table de routage.") +
            `Reste une question : <b>où</b> tourne ce calcul ?`,
          scene: zoomR1,
          panneau: c => carnetPlans(c.fait),
          panneauTitre: 'Ton carnet' },
        { texte: `Il existe <b>deux façons</b> de calculer les tables de routage. Retour au réseau R1…R5.`,
          faire: 'Bascule entre les deux approches et regarde qui parle à qui.',
          action: { bascule: ['Approche traditionnelle', 'SDN'] },
          apres: [
            H.def('Plan de contrôle traditionnel par routeur', "(traditional per-router control plane, diapo 5) : un algorithme de routage <b>distribué</b> s'exécute dans <b>tous les routeurs</b>. Chaque routeur échange des informations avec ses voisins (les enveloppes) et calcule <b>sa propre</b> table."),
            H.def('Réseau défini par logiciel', "(SDN, Software-Defined Networking, diapo 6) : un <b>contrôleur distant</b> (remote controller) calcule les tables, puis les <b>installe</b> dans les routeurs. Le calcul est <b>logiquement centralisé</b> : les routeurs ne se parlent pas entre eux pour calculer les chemins.")],
          scene: deuxApproches,
          panneau: c => carnetPlans(true) + carnetApproches(c.vus),
          panneauTitre: 'Ton carnet' }],
      texte: `Retour à la mission. Les cinq routeurs R1…R5 suivent l'<b>approche traditionnelle</b>.`,
      q: { p: "Dans l'approche traditionnelle par routeur (traditional per-router control plane), qui calcule la table de R1 ?", colonne: true, o: [
        ["R1 lui-même : chaque routeur exécute l'algorithme de routage et échange des informations avec ses voisins", true, "L'algorithme est <b>distribué</b> : il tourne dans tous les routeurs, qui coopèrent. C'est ce que tu vas suivre dans ce niveau."],
        ['Un contrôleur distant, qui installe ensuite la table dans R1', false, "Ça, c'est l'approche SDN (diapo 6) : le calcul y est centralisé et les routeurs ne se parlent pas pour calculer les chemins."],
        ["L'administrateur, ligne par ligne", false, "C'est le routage statique de l'étape précédente, pas un plan de contrôle qui calcule."]] },
      panneau: r => r.repondu ? carnetPlans(true) + carnetApproches(new Set([0, 1])) : H.vide('Réponds à la question.'),
      panneauTitre: 'Ton carnet',
      scene(S, r) { efface(S); if (r.repondu) badges1(S, 'algorithme', VIOLET); } },

    { titre: '1. Les réseaux directement connectés',
      cours: [
        { source: 'diapos 10 et 11',
          texte: `Le processus <b>à état de liens</b> (link-state) se déroule en cinq étapes. <b>Étape 1</b> : chaque routeur prend connaissance des réseaux auxquels il est <b>directement connecté</b>, grâce à ses interfaces configurées (adresse, type de réseau, coût).`,
          faire: "Clique sur R3 pour voir ce qu'il connaît au démarrage.",
          action: { clic: 'R3' },
          apres: `R3 connaît ses 3 réseaux directs (en jaune), avec leur type et leur coût. Rien au-delà : il n'a encore parlé à personne, il ne sait même pas qui sont ses voisins.`,
          scene(S, c) { efface(S); S.halo('R3'); if (c.fait) surligne(S, LIENS_DE('R3'), { couleur: '#facc15', ep: 13, op: .7 }); },
          panneau: c => c.fait ? tLiensDe('R3', false) : H.vide('Que sait R3 au démarrage ?'), panneauTitre: 'Dans la mémoire de R3' }],
      texte: `Même étape 1, cette fois pour R1.`,
      q: { p: "Que sait R1 à ce moment-là, sans avoir parlé à personne ?", colonne: true, o: [
        ['Tous les réseaux du schéma, de 10.1 à 10.11', false, "Il ne voit que ses propres interfaces. 10.11.0.0/16, par exemple, est derrière R5 : R1 n'en sait rien."],
        ['Ses 4 réseaux directs (10.1, 10.2, 10.3 et 10.4.0.0/16), avec leur type et leur coût', true, "Il les connaît par ses interfaces configurées : adresse, type de réseau, coût. Rien au-delà. Ce sont ses <b>liens</b> (surlignés en jaune)."],
        ['Rien du tout', false, "Ses interfaces sont configurées (Fa0/0 = 10.1.0.1, par exemple) : il connaît au moins les réseaux qui y sont branchés."]] },
      panneau: r => r.repondu ? tLiensR1(false) : H.vide('Que connaît R1 ?'),
      scene(S, r) { efface(S); S.halo('R1'); if (r.repondu) surligne(S, LIENS_DE_R1, { couleur: '#facc15', ep: 13, op: .7 }); } },

    { titre: '2. Dire bonjour aux voisins', anim: true,
      cours: [
        { source: 'diapo 12',
          texte: H.def('Paquet Hello :', "<b>étape 2</b>, chaque routeur envoie des paquets Hello sur ses liens pour détecter ses voisins. Deux routeurs à état de liens qui se découvrent forment une <b>contiguïté</b> (adjacency)."),
          faire: 'Fais envoyer ses Hello à R3.',
          action: { bouton: 'Envoyer les Hello de R3' },
          apres: `R1 et R4 répondent : deux voisins, deux contiguïtés. Sur le LAN de R3 (10.6.0.0/16), il n'y a pas de routeur : personne ne répond. Et si R3 cesse un jour de recevoir les Hello d'un voisin, il le considère comme <b>injoignable</b>.`,
          scene: helloR3,
          panneau: c => tLiensDe('R3', c.fait), panneauTitre: 'Dans la mémoire de R3' }],
      texte: `R1 envoie ses Hello à son tour.`,
      q: { p: 'Sur quel lien de R1 personne ne répondra « Hello » ? Clique-le sur le schéma.', o: [
        ['10.1.0.0/16, le LAN', true, "Sur ce réseau Ethernet, il n'y a pas de routeur : aucun voisin. Sur les trois liaisons série, R2, R3 et R4 répondent. Si R1 cesse un jour de recevoir les Hello d'un voisin, il le considère comme injoignable.", 'lan-R1'],
        ['10.2.0.0/16, vers R2', false, "R2 est un routeur à état de liens : il répond « Hello, je suis R2 ».", 'l-R1-R2'],
        ['10.3.0.0/16, vers R3', false, "R3 répond « Hello, je suis R3 ».", 'l-R1-R3'],
        ['10.4.0.0/16, vers R4', false, "R4 répond « Hello, je suis R4 ».", 'l-R1-R4']] },
      panneau: r => tLiensR1(r.repondu),
      async scene(S, r) {
        efface(S); S.halo('R1'); surligne(S, LIENS_DE_R1, { couleur: '#facc15', ep: 13, op: .7 });
        if (!r.repondu) return;
        if (r.anim) {
          const vol = b => { const j = S.jeton(enveloppe('Hello'), 'R1', -6); return S.voyage(j, ['R1', b], { dy: -6, saut: 16, duree: 900 }).then(() => j.remove()); };
          await Promise.all(['R2', 'R3', 'R4'].map(vol));
        }
        const o = { taille: 12.5, couleur: '#1b2440' };
        S.bulle('R2', 'Hello, je suis R2', { ...o, dx: 100, dy: -22 });
        S.bulle('R3', 'Hello, je suis R3', { ...o, dy: -36 });
        S.bulle('R4', 'Hello, je suis R4', { ...o, dx: -100, dy: 48 });
      } },

    { titre: '3. Le paquet à état de liens',
      cours: [
        { source: 'diapo 13',
          texte: H.def('Paquet à état de liens (Link-State Packet, LSP) :', "<b>étape 3</b>, chaque routeur fabrique un LSP qui décrit l'état de chacun de ses liens directs : voisin, type de réseau, réseau, coût."),
          faire: 'Fais fabriquer son LSP à R3.',
          action: { bouton: 'Fabriquer le LSP de R3' },
          apres: `Le LSP de R3 tient en trois lignes : ses propres liens, rien d'autre. Il ne connaît pas encore le reste du réseau.`,
          scene: fabriqueLSP,
          panneau: c => c.fait ? tLSP('R3') : tLiensDe('R3', true), panneauTitre: 'Dans la mémoire de R3' }],
      texte: `À R1 de fabriquer son LSP.`,
      q: { p: 'Que met R1 dans son LSP ?', colonne: true, o: [
        ["Toute sa table de routage, avec les chemins vers tous les réseaux", false, "R1 ne connaît pas encore les autres réseaux. Et à état de liens, chacun ne décrit que ses propres liens : c'est la somme de tous les LSP qui donnera la carte."],
        ['La liste de tous les routeurs du réseau', false, "Il ne connaît que ses voisins, trouvés grâce aux Hello. R5, par exemple, lui est encore inconnu."],
        ["L'état de chacun de ses liens directs : voisin, type de réseau, réseau, coût", true, "Le LSP de R1 décrit ses 4 liens (panneau de droite). Rien de plus : c'est petit, et c'est tout ce qu'il sait de façon sûre."]] },
      panneau: r => r.repondu ? LSP_R1 : tLiensR1(true),
      scene(S, r) { efface(S); S.halo('R1'); if (r.repondu) lspR1(S); } },

    { titre: '4. L\'inondation', anim: true,
      cours: [
        { source: 'diapo 14',
          texte: H.def('Inondation (flooding) :', "<b>étape 4</b>, chaque routeur diffuse son LSP à tous ses voisins, qui le recopient à leurs propres voisins, et ainsi de suite. Un LSP n'est envoyé qu'au démarrage du protocole sur le routeur, ou quand la topologie change (une liaison qui tombe, par exemple)."),
          faire: 'Fais inonder le LSP de R5.',
          action: { bouton: 'Inonder le LSP de R5' },
          apres: `R1 reçoit le LSP de R5 deux fois : par R2 et par R4.` +
            H.def('Numéro de séquence (sequence number) :', "chaque LSP en porte un, avec des informations d'obsolescence (aging). Un routeur voit ainsi qu'il a déjà reçu ce LSP, ou qu'il en a un plus récent : il ignore la copie et ne la renvoie pas."),
          scene: inondeR5,
          panneau: () => tLSP('R5'), panneauTitre: 'Le LSP qui circule' }],
      texte: `Tous les routeurs inondent leur LSP. Suivons celui de R1.`,
      q: { p: 'Le LSP de R1 arrive à R4 deux fois : directement, puis recopié par R3. Comment R4 sait-il qu\'il l\'a déjà ?', colonne: true, o: [
        ["Il ne le sait pas : il le renvoie à chaque fois", false, "Alors les LSP tourneraient en rond sans fin. Il faut un moyen de reconnaître un LSP déjà reçu."],
        ['Grâce au numéro de séquence (sequence number) écrit dans le LSP', true, "Chaque LSP porte un numéro de séquence et des informations d'obsolescence (aging). R4 voit qu'il a déjà ce LSP (ou un plus récent) : il ignore la copie et ne la renvoie pas."],
        ["Il compare l'heure d'arrivée des deux copies", false, "L'heure d'arrivée ne dit pas si le contenu est neuf. C'est un numéro porté par le LSP lui-même qui le dit."]] },
      panneau: r => LSP_R1 + (r.repondu ? `<p class="m3-leg">LSP de R1 reçu par R4 : directement (gardé), puis via R3 (déjà reçu : ignoré). Même chose pour R5, via R2 puis via R4.</p>` : ''),
      async scene(S, r) {
        efface(S); S.halo('R1'); lspR1(S);
        if (!r.repondu) return;
        const vol = (a, b) => { const j = S.jeton(enveloppe('LSP R1'), a, -6); return S.voyage(j, [a, b], { dy: -6, saut: 16, duree: 900 }).then(() => j.remove()); };
        if (r.anim) await Promise.all([vol('R1', 'R2'), vol('R1', 'R3'), vol('R1', 'R4')]);
        reposLSP(S, ['R2', 'R3', 'R4']);
        if (r.anim) await Promise.all([vol('R2', 'R5'), vol('R3', 'R4'), vol('R4', 'R5')]);
        reposLSP(S, ['R5']);
        S.dessine(`<g>${etiquette(335, 408, 'R4 : déjà reçu, ignoré', GRIS)}${etiquette(772, 302, 'R5 : déjà reçu, ignoré', GRIS)}</g>`);
      } },

    { titre: '5. La base de données d\'état de liens',
      cours: [
        { source: 'diapo 15',
          texte: H.def("Base de données d'état de liens (Link-State Database, LSDB) :", "<b>étape 5</b>, chaque routeur y range tous les LSP reçus, le sien compris. À partir d'elle, il dessine une carte complète de la topologie."),
          faire: 'Fais arriver chez R2 les LSP des autres routeurs.',
          action: { bouton: 'Remplir la LSDB de R2' },
          apres: `R2 a reçu les LSP de R3 et de R4, qui ne sont pas ses voisins : l'inondation les a relayés jusqu'à lui. Avec les 5 LSP, il a la carte complète du réseau.`,
          scene: lsdbR2,
          panneau: c => tLSDB(c.fait ? null : 'R2'), panneauTitre: 'LSDB de R2' }],
      texte: `L'inondation est finie pour tous les routeurs.`,
      q: { p: "Une fois l'inondation finie, comment est la LSDB de R4 comparée à celle de R1 ?", colonne: true, o: [
        ['Plus petite : R4 ne garde que les LSP de ses voisins', false, "Un LSP est relayé partout : R4 reçoit aussi celui de R2, qui n'est pas son voisin."],
        ["Différente : chacun n'a que son propre LSP", false, "C'est justement le but de l'inondation : faire circuler tous les LSP."],
        ['Identique : tous les routeurs ont reçu les mêmes LSP', true, "Les cinq routeurs ont la même LSDB, donc la même carte du réseau. Celle de R1 est à droite (diapo 15)."]] },
      panneau: r => r.repondu ? `<div class="m3-t">${H.table(['États de liens de', 'Connecté à', 'Réseau', 'Coût'], LSDB.map(l => [l[0] ? `<b>${l[0]}</b>` : '', l[1], `<code>${l[2]}</code>`, l[3]]))}</div>` : H.vide('R1 range les LSP reçus de R1, R2, R3, R4 et R5…'),
      scene(S, r) { efface(S); if (r.repondu) badges1(S, 'LSDB complète', VERT); else { reposLSP(S, ['R2', 'R3', 'R4', 'R5']); lspR1(S); } } },

    { titre: "5 (suite). L'arbre SPF de R1", anim: true,
      cours: [
        { source: 'diapo 16',
          texte: H.def('SPF (Shortest Path First), c\'est-à-dire Dijkstra :', "avec sa carte, le routeur additionne les coûts de chaque chemin, de lui-même jusqu'au réseau de destination, et garde le plus faible. Tous les protocoles à état de liens (OSPF, IS-IS) font ce calcul.") +
            `Le coût d'un chemin = les coûts des liaisons traversées + celui du réseau de destination. Exemple : R1 cherche son meilleur chemin vers <code>10.9.0.0/16</code>, la liaison R2–R5 (coût 10).`,
          faire: 'Compare les trois chemins possibles.',
          action: { bascule: CHEMINS_109.map(C => C.t) },
          apres: c => `${CHEMINS_109[c.choix].t} : ${CHEMINS_109[c.choix].calc}.` + (c.vus.size === 3 ? ` SPF garde le plus faible : <b>par R2, coût 30</b>.` : ''),
          scene: spf109,
          panneau: c => carnetSPF(c.vus), panneauTitre: 'Le calcul de R1' }],
      texte: `R1 applique SPF à la destination de la mission : 10.11.0.0/16, le LAN de R5.`,
      q: { p: 'Pour joindre 10.11.0.0/16 (le LAN de R5), à quel voisin R1 confie-t-il le paquet ? Clique-le.', o: [
        ['R2', false, "Par R2 : 20 + 10 + 2 = 32. Il existe moins cher.", 'R2'],
        ['R3', true, "R1 → R3 → R4 → R5, puis le LAN : 5 + 10 + 10 + 2 = 27, le plus faible. Le lien direct R1–R4 coûte 20 à lui seul : passer par R3 (5 + 10 = 15) revient moins cher. En violet, l'arbre SPF de R1.", 'R3'],
        ['R4', false, "Par R4 directement : 20 + 10 + 2 = 32. Plus cher que par R3.", 'R4']] },
      panneau: r => `<div class="m3-t">${H.table(['Destination', 'Chemin le plus court', 'Coût'],
        SPF_R1.map((l, i) => i === 6 && !r.repondu ? [l[0], aTrouver('?'), aTrouver('?')] : l), { vu: r.repondu ? 6 : -1 })}</div>`,
      panneauTitre: "L'arbre SPF de R1 (diapo 16)",
      async scene(S, r) {
        efface(S); S.halo('R1'); destination5(S);
        if (!r.repondu) return;
        surligne(S, ARBRE_R1, { couleur: '#7c3aed', ep: 12, op: .35 });
        surligne(S, chemin(['R1', 'R3', 'R4', 'R5', 'lan-R5']), { couleur: '#f59e0b', ep: 7, op: .95 });
        await voyageChemin(S, ['R1', 'R3', 'R4', 'R5', 'lan-R5'], r.anim);
      } },

    { titre: 'La table de routage de R1', anim: true,
      cours: [
        { source: 'diapo 17',
          texte: `Les meilleurs chemins trouvés par SPF entrent dans la <b>table de routage</b>, à côté des routes <b>directement connectées</b> et des routes statiques, s'il y en a. Chaque ligne donne le réseau, le voisin par lequel passer (avec l'interface de sortie) et le coût total.`,
          faire: 'Remplis la table de R1.',
          action: { bouton: 'Remplir la table de R1' },
          apres: `Exemple : pour <code>10.10.0.0/16</code> (la liaison R4–R5), SPF a trouvé R1 → R3 → R4, puis le réseau : 5 + 10 + 10 = <b>25</b>, via R3. Les 4 réseaux directement connectés, eux, n'ont pas besoin de SPF. Une ligne reste à trouver : c'est la question.`,
          scene: tableR1,
          panneau: c => tTableR1(c.fait), panneauTitre: 'Table de routage de R1 (diapo 17)' }],
      texte: `Il manque une ligne à la table de R1.`,
      q: { p: 'Quelle route R1 installe-t-il pour 10.8.0.0/16, le LAN de R4 ?', colonne: true, o: [
        ['via R4 (série 0/1/0), coût 22', false, "Le lien direct vers R4 coûte 20, plus 2 pour le LAN : 22. Par R3, c'est moins cher."],
        ['via R3 (série 0/0/1), coût 15', false, "15, c'est le coût de 10.7.0.0/16, la liaison R3–R4. Il faut encore traverser le LAN de R4 : + 2."],
        ['via R3 (série 0/0/1), coût 17', true, "R1 → R3 → R4, puis le LAN : 5 + 10 + 2 = 17."]] },
      panneau: r => `<div class="m3-t">${H.table(['Réseau', 'Route', 'Coût'], TABLE_R1.map((l, i) => i === 7 && !r.repondu ? [l[0], aTrouver('?'), aTrouver('?')] : l), { vu: r.repondu ? 7 : -1 })}</div>`,
      panneauTitre: 'Table de routage de R1 (diapo 17)',
      async scene(S, r) {
        efface(S); S.halo('R1');
        if (!r.repondu) return;
        surligne(S, chemin(['R1', 'R3', 'R4', 'lan-R4']), { couleur: '#f59e0b', ep: 7, op: .95 });
        await voyageChemin(S, ['R1', 'R3', 'R4', 'lan-R4'], r.anim);
      } },

    { titre: 'Chacun son arbre', anim: true,
      cours: [
        { source: 'diapo 16',
          texte: `Chaque routeur lance SPF <b>lui-même</b>, en se mettant à la racine : il construit <b>sa propre</b> arborescence SPF, indépendamment des autres. Même carte (même LSDB), mais une autre racine : un autre arbre.`,
          faire: "Bascule entre l'arbre de R1 et celui de R3.",
          action: { bascule: ['Racine R1', 'Racine R3'] },
          apres: [`Arbre de R1 : pour aller vers R4, il passe par R3 (5 + 10 = 15) plutôt que par le lien direct (20).`,
            `Arbre de R3 : pour aller vers R2, il passe par R1 (5 + 20 = 25) plutôt que par R4 et R5 (10 + 10 + 10 = 30).`],
          scene: deuxArbres,
          panneau: c => `<div class="m3-t">${H.table(['Racine', 'Branches de son arbre'], [['R1', c.vus.has(0) ? branches(ARBRE_R1) : aTrouver('?')], ['R3', c.vus.has(1) ? branches(ARBRE_R3) : aTrouver('?')]])}</div>`,
          panneauTitre: 'Ton carnet' }],
      texte: `Au tour de R4 de calculer son arbre (diapo 9).`,
      q: { p: 'R4 a la même LSDB que R1. Pour joindre le LAN de R2 (10.5.0.0/16), par quel voisin passe-t-il ? Clique-le.', o: [
        ['R1', false, "R4 → R1 → R2 : 20 + 20 + 2 = 42. Beaucoup plus cher.", 'R1'],
        ['R3', false, "R4 → R3 → R1 → R2 : 10 + 5 + 20 + 2 = 37. Par R5, c'est 22.", 'R3'],
        ['R5', true, "R4 → R5 → R2 : 10 + 10 + 2 = 22. Même carte que R1, mais une autre racine : donc un autre arbre (en violet).", 'R5']] },
      panneau: r => `<div class="m3-t">${H.table(['Destination', 'Chemin le plus court', 'Coût'], TABLE_R4.map((l, i) => i === 1 && !r.repondu ? [l[0], aTrouver('?'), aTrouver('?')] : l), { vu: r.repondu ? 1 : -1 })}</div>`,
      panneauTitre: "L'arbre SPF de R4 (diapo 9)",
      async scene(S, r) {
        efface(S); S.halo('R4');
        if (!r.repondu) return;
        surligne(S, ARBRE_R4, { couleur: '#7c3aed', ep: 12, op: .35 });
        surligne(S, chemin(['R4', 'R5', 'R2', 'lan-R2']), { couleur: '#f59e0b', ep: 7, op: .95 });
        await voyageChemin(S, ['R4', 'R5', 'R2', 'lan-R2'], r.anim);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: `R1 sait joindre 10.11.0.0/16, et tous les autres réseaux, sans qu'aucune route n'ait été écrite à la main.<br>
        Les familles de protocoles du cours (diapo 7) : à <b>vecteur de distance</b> (RIP, EIGRP), à <b>état de liens</b> (OSPF, IS-IS), à <b>vecteur de chemin</b> (BGP, entre systèmes autonomes).` +
        H.cle('1. réseaux directs → 2. Hello aux voisins → 3. LSP (ses propres liens) → 4. inondation → 5. LSDB identique partout, puis SPF (Dijkstra) : chaque routeur calcule son propre arbre et remplit sa table.'),
      panneau: () => `<div class="m3-t">${H.table(['Réseau', 'Route', 'Coût'], TABLE_R1, { vu: 10 })}</div>`,
      panneauTitre: 'Table de routage de R1',
      scene(S) { efface(S); S.halo('R1'); destination5(S); surligne(S, ARBRE_R1, { couleur: '#7c3aed', ep: 12, op: .35 }); surligne(S, chemin(['R1', 'R3', 'R4', 'R5', 'lan-R5']), { couleur: '#f59e0b', ep: 7, op: .95 }); } }
  ]
});

/* =====================================================================
   Niveau 2 · Le plus court chemin — Dijkstra (diapos 18 à 29)
   ===================================================================== */
const P2 = { u: [100, 215], v: [320, 105], w: [580, 105], x: [320, 325], y: [580, 325], z: [800, 215] };
const AR2 = [['u', 'v', 2, [210, 160]], ['u', 'x', 1, [210, 270]], ['v', 'w', 3, [450, 105]], ['v', 'x', 2, [320, 215]], ['x', 'w', 3, [450, 215]],
  ['x', 'y', 1, [450, 325]], ['w', 'y', 1, [580, 215]], ['w', 'z', 5, [690, 160]], ['y', 'z', 2, [690, 270]]];
const BP2 = { u: [100, 272], v: [395, 150], w: [688, 80], x: [212, 348], y: [688, 348], z: [800, 272] };
const FI2 = {
  u: '<b>u</b> (la source)<br>voisins : v (2), x (1), w (5)', v: '<b>v</b><br>voisins : u (2), w (3), x (2)',
  w: '<b>w</b><br>voisins : u (5), v (3), x (3), y (1), z (5)', x: '<b>x</b><br>voisins : u (1), v (2), w (3), y (1)',
  y: '<b>y</b><br>voisins : x (1), w (1), z (2)', z: '<b>z</b><br>voisins : w (5), y (2)'
};
const INF = '∞';
const ET2 = [
  { v: [2, 'u'], w: [5, 'u'], x: [1, 'u'], y: [INF], z: [INF] },
  { v: [2, 'u'], w: [4, 'x'], x: [1, 'u'], y: [2, 'x'], z: [INF] },
  { v: [2, 'u'], w: [3, 'y'], x: [1, 'u'], y: [2, 'x'], z: [4, 'y'] }
];
ET2.push(ET2[2], ET2[2]);
const ORDRE2 = ['u', 'x', 'y', 'v', 'w', 'z'];
const PRED = { x: 'u', y: 'x', v: 'u', w: 'y', z: 'y' };
/* tableau du cours, diapos 19 à 29 (case = D – p ; vide : nœud déjà dans N') */
const LIG2 = [
  ['Init', 'U', '2 – U', '5 – U', '1 – U', '∞', '∞'],
  ['1', 'UX', '2 – U', '4 – X', '', '2 – X', '∞'],
  ['2', 'UXY', '2 – U', '3 – Y', '', '', '4 – Y'],
  ['3', 'UXYV', '', '3 – Y', '', '', '4 – Y'],
  ['4', 'UXYVW', '', '', '', '', '4 – Y'],
  ['5', 'UXYVWZ', '', '', '', '', '']
];
/* avancement P : 0 mission ; 1 N'={u} ; 2 init ; puis alternance « nœud ajouté » / « ligne remplie » ; 11 fini */
const avance2 = r => r.i === 0 ? 0 : Math.min(11, r.i + (r.repondu ? 1 : 0));
function etat2(P) {
  const n = P === 0 ? 0 : P <= 2 ? 1 : 1 + Math.floor((P - 1) / 2);
  return { np: ORDRE2.slice(0, n), d: P < 2 ? null : ET2[Math.floor((P - 2) / 2)], frais: P === 4 ? ['w', 'y'] : P === 6 ? ['w', 'z'] : [] };
}
function tableau2(r) {
  const P = avance2(r);
  if (P === 0) return '';
  const pleines = P >= 11 ? 6 : Math.floor(P / 2), lignes = LIG2.slice(0, pleines);
  let vu = pleines - 1;
  if (P < 11 && P % 2 === 1) { lignes.push(LIG2[pleines].map((c, j) => j < 2 ? c : c === '' ? '' : aTrouver('?'))); vu = pleines; }
  const flash = r.repondu && P % 2 === 0 && P < 11 ? vu : -1;
  return `<div class="m3-dij">${H.table(['Étape', "N'", 'v', 'w', 'x', 'y', 'z'], lignes, { vu, nouv: flash })}</div>
    <p class="m3-leg">Chaque case : D(·) – p(·). Case vide : le nœud est déjà dans N'.</p>`;
}
const ray2 = k => P2[k] ? [40, 27] : null;
function init2(S) {
  prepare(S);
  for (const [k, [x, y]] of Object.entries(P2)) S.pose(k, x, y);
  let h = `<path d="M100 215C110 40 500 0 580 105" fill="none" stroke="#7c89a8" stroke-width="5"/>`;
  for (const [a, b] of AR2) h += `<path d="M${P2[a][0]} ${P2[a][1]}L${P2[b][0]} ${P2[b][1]}" stroke="#7c89a8" stroke-width="5" stroke-linecap="round"/>`;
  S.fond.liens.insertAdjacentHTML('afterbegin', `<g>${h}</g>`);
  for (const [k, [x, y]] of Object.entries(P2)) S.appareil(k, routeur(k, .8, 17), x, y, { fiche: FI2[k], rHalo: 50 });
  S.ajoute(S.fond.objets, `<g>${AR2.map(([, , c, p]) => pastille(...p, c)).join('')}${pastille(314, 55, 5)}</g>`);
}
function scene2(S, r) {
  efface(S);
  const P = avance2(r), st = etat2(P);
  if (P === 0) { S.halo('u'); return; }
  // arbre : flèche du prédécesseur vers chaque nœud de N'
  surligne(S, st.np.filter(k => k !== 'u').map(k => [PRED[k], k]), { fleche: true, couleur: '#dc2626', ep: 5, rayon: ray2 });
  let h = st.np.map(k => `<ellipse cx="${P2[k][0]}" cy="${P2[k][1] + 2}" rx="45" ry="35" fill="none" stroke="#157347" stroke-width="4"/>`).join('');
  h += etiquette(...BP2.u, 'source : D(u) = 0', VERT);
  if (st.d) for (const k of ['v', 'w', 'x', 'y', 'z']) {
    const [dv, pv] = st.d[k], dans = st.np.includes(k);
    h += etiquette(...BP2[k], dv === INF ? `D(${k}) = ∞` : `D(${k}) = ${dv}, p = ${pv}`, dans ? VERT : st.frais.includes(k) ? JAUNE : {});
  }
  S.dessine(`<g>${h}</g>`);
}
const choix2 = (cands, ok, txt) => cands.map(([k, d]) => [`${k} (D = ${d})`, ok.includes(k), txt[k], k]);
const mettreAJour = noeud => `<b>${noeud}</b> vient d'entrer dans N'. Pour chaque voisin v de ${noeud} encore <b>hors de N'</b> :<br><code>D(v) = min( D(v), D(${noeud}) + c(${noeud}, v) )</code><br>Si le chemin par ${noeud} est moins cher, D(v) baisse et p(v) devient ${noeud}.`;
const BOUCLE = "On cherche le nœud <b>hors de N'</b> dont D est le plus petit, et on l'ajoute à N' : son chemin devient définitif. Les D sont écrits à côté des nœuds.";
const NOTATIONS = H.table(['Mot', 'Symbole'], [['le coût de la liaison entre x et y (∞ s\'ils ne sont pas voisins)', 'c(x, y)'],
  ['le coût actuel du chemin de la source u jusqu\'à v', 'D(v)'], ['le prédécesseur de v sur ce chemin', 'p(v)'],
  ["l'ensemble des nœuds dont le chemin de coût minimal est définitivement connu", "N'"]]);

/* ---- « Le cours » du niveau 2 : un petit graphe d'entraînement (a…e), distinct de celui de la mission.
   Le cours y fait chaque tour ; la question fait le même tour sur le graphe du cours (u…z). ---- */
const PX = { a: [110, 210], b: [390, 80], c: [390, 210], d: [390, 340], e: [690, 80] };
const ARX = [['a', 'b', 4, [250, 145]], ['a', 'c', 1, [250, 210]], ['a', 'd', 2, [250, 275]], ['c', 'b', 2, [390, 145]],
  ['c', 'd', 5, [390, 275]], ['c', 'e', 6, [540, 145]], ['b', 'e', 1, [540, 80]]];
const BPX = { a: [95, 268], b: [390, 30], c: [505, 238], d: [510, 340], e: [690, 32] };
const EXD1 = { b: [4, 'a'], c: [1, 'a'], d: [2, 'a'], e: [INF] };
const EXD3 = { b: [3, 'c'], c: [1, 'a'], d: [2, 'a'], e: [7, 'c'] };
const EXD6 = { ...EXD3, e: [4, 'b'] };
/* états successifs : 0 rien ; 1 init ; 2 c choisi ; 3 voisins de c ; 4 d choisi ; 5 b choisi ; 6 voisins de b ; 7 e choisi, fini */
const EXS = [{ np: ['a'] }, { np: ['a'], d: EXD1 }, { np: ['a', 'c'], d: EXD1 }, { np: ['a', 'c'], d: EXD3 }, { np: ['a', 'c', 'd'], d: EXD3 },
  { np: ['a', 'c', 'd', 'b'], d: EXD3 }, { np: ['a', 'c', 'd', 'b'], d: EXD6 }, { np: ['a', 'c', 'd', 'b', 'e'], d: EXD6 }];
const boutX = (a, b, r = 31) => { const [x1, y1] = PX[a], [x2, y2] = PX[b], L = Math.hypot(x2 - x1, y2 - y1), c = (x2 - x1) / L, s = (y2 - y1) / L; return [x1 + c * r, y1 + s * r, x2 - c * r, y2 - s * r]; };
/* dessine le graphe d'entraînement dans l'état s ; voir : nœuds dont on montre D (tous par défaut) ;
   frais : étiquettes en jaune ; liens : [[a, b, couleur]] surlignés ; chem : chemin en orange */
function grapheEx(S, s, { voir = null, frais = [], liens = [], chem = null, fleches = true, dd = null } = {}) {
  const st = EXS[s], Dd = dd || st.d;
  let h = `<rect class="m3-exfond" x="0" y="0" width="900" height="400" fill="#fbfcfe"/>
    <g transform="translate(750 318)"><text text-anchor="middle" font-size="15" font-weight="800" fill="#6d28d9">Graphe d'entraînement</text><text y="20" text-anchor="middle" font-size="12.5" fill="#55607a">(ce n'est pas celui de la mission)</text></g>`;
  for (const [a, b] of ARX) h += `<path d="M${PX[a]}L${PX[b]}" stroke="#b9c2d3" stroke-width="5" stroke-linecap="round"/>`;
  if (chem) h += `<path d="M${chem.map(k => PX[k]).join('L')}" fill="none" stroke="#f59e0b" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>`;
  for (const [a, b, coul] of liens) h += `<path d="M${PX[a]}L${PX[b]}" stroke="${coul}" stroke-width="9" stroke-linecap="round" opacity=".8"/>`;
  if (fleches) for (const k of st.np) if (k !== 'a') h += D.fleche(...boutX(Dd[k][1], k), { couleur: '#dc2626', ep: 4 });
  h += ARX.map(([, , c, p]) => pastille(...p, c)).join('');
  h += st.np.map(k => `<ellipse cx="${PX[k][0]}" cy="${PX[k][1]}" rx="40" ry="34" fill="none" stroke="#157347" stroke-width="4"/>`).join('');
  for (const [k, [x, y]] of Object.entries(PX))
    h += `<g class="m3-exn" data-k="x${k}" transform="translate(${x} ${y})"><circle r="25" fill="#33415f" stroke="#fff" stroke-width="3"/><text y="7" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">${k}</text></g>`;
  h += etiquette(...BPX.a, 'source : D(a) = 0', VERT);
  if (Dd) for (const k of ['b', 'c', 'd', 'e']) {
    if (voir && !voir.includes(k)) continue;
    const [dv, pv] = Dd[k];
    h += etiquette(...BPX[k], dv === INF ? `D(${k}) = ∞` : `D(${k}) = ${dv}, p = ${pv}`, st.np.includes(k) ? VERT : frais.includes(k) ? JAUNE : {});
  }
  return S.dessine(`<g>${h}</g>`);
}
const LIGX = [['Init', 'A', '4 – A', '1 – A', '2 – A', '∞'], ['1', 'AC', '3 – C', '', '2 – A', '7 – C'], ['2', 'ACD', '3 – C', '', '', '7 – C'],
  ['3', 'ACDB', '', '', '', '4 – B'], ['4', 'ACDBE', '', '', '', '']];
/* tableau de l'exemple : n lignes pleines, plus une ligne en cours (cases '?' sauf celles de vus) */
function tableauEx(n, enCours = null) {
  const l = LIGX.slice(0, n);
  if (enCours) l.push(LIGX[n].map((c, j) => j < 2 || c === '' || enCours.includes(j) ? c : aTrouver('?')));
  return `<div class="m3-dij">${H.table(['Étape', "N'", 'b', 'c', 'd', 'e'], l, { vu: l.length - 1 })}</div><p class="m3-leg">Le tableau du cours, pour le graphe d'entraînement (source a).</p>`;
}
/* un tour « choisir » : les candidats clignotent en jaune, puis le plus petit entre dans N' */
async function choisirEx(S, c, avant, apres, cands) {
  efface(S);
  if (!c.anim && !c.fait) return grapheEx(S, avant);
  if (c.anim) {
    const g = grapheEx(S, avant, { frais: cands });
    await S.pause(1300); g.remove();
  }
  grapheEx(S, apres);
}
const lettres = c => [...c.vus].map(k => String(k).slice(1));
const carnetInit = vus => H.table(['Nœud', 'Voisin de a ?', 'D de départ'],
  [['b', 'oui, c(a, b) = 4', '4 – A'], ['e', 'non', '∞']].map(l => vus.includes(l[0]) ? l : [l[0], aTrouver('?'), aTrouver('?')]));
const VOIS_C = ['b', 'd', 'e'];
function majC(S, c) {
  efface(S);
  const vus = [...c.vus].map(i => VOIS_C[i]), dd = { ...EXD1 }, k = c.choix == null ? null : VOIS_C[c.choix];
  vus.forEach(v => { dd[v] = EXD3[v]; });
  grapheEx(S, 2, { dd, frais: k && k !== 'd' ? [k] : [], liens: k ? [['c', k, '#f59e0b']] : [] });
}
async function majVoisins(S, c, s, liens, fin, note) {
  efface(S);
  if (!c.anim && !c.fait) return grapheEx(S, s);
  if (c.anim) { const g = grapheEx(S, s, { liens: liens.map(([a, b]) => [a, b, '#f59e0b']) }); await S.pause(1100); g.remove(); }
  grapheEx(S, fin, { liens });
  if (note) S.dessine(etiquette(...note));
}
async function remonterEx(S, c) {
  efface(S); grapheEx(S, 7);
  if (!c.anim && !c.fait) return;
  if (c.anim) for (const ch of [['e', 'b'], ['e', 'b', 'c'], ['e', 'b', 'c', 'a']]) { const g = grapheEx(S, 7, { chem: ch }); await S.pause(750); g.remove(); }
  grapheEx(S, 7, { chem: ['a', 'c', 'b', 'e'] });
  S.dessine(etiquette(750, 230, 'a → c → b → e : 1 + 2 + 1 = 4', JAUNE));
}

JEU.niveau('m3-n2', {
  notions: 'algorithme de Dijkstra, tableau du cours pas à pas',
  vue: '0 0 900 400',
  large: true,
  description: 'Le graphe du cours : six routeurs u, v, w, x, y, z reliés par des liaisons de coût 1 à 5',
  panneauTitre: 'Le tableau de Dijkstra (source u)',
  astuce: "Clique sur un nœud pour voir ses voisins, ou pour le choisir quand on te le demande. Flèches ← → pour avancer ou reculer.",
  init: init2,
  panneau: tableau2,
  etapes: [
    { titre: 'La mission',
      texte: `Voici le graphe du cours (diapos 19 à 29) : six routeurs, <b>u, v, w, x, y, z</b>. Le nombre dans chaque pastille est le <b>coût</b> de la liaison. La source est <b>u</b>.<br>
        <b>Ta mission :</b> dérouler toi-même l'algorithme de Dijkstra, ligne par ligne, exactement comme le tableau du cours, puis en tirer la table de routage de u. Les notations sont à droite.`,
      panneau: () => NOTATIONS, panneauTitre: 'Les notations (diapo 18)',
      scene: scene2 },

    { titre: 'Initialisation',
      cours: [
        { source: 'diapo 18, lignes 1 à 6',
          texte: `On apprend sur un petit <b>graphe d'entraînement</b> : cinq nœuds, a à e, source <b>a</b>. Au départ, N' = {a}. Pour chaque autre nœud v :<br><code>D(v) = c(a, v)</code> si v est voisin de a,<br><code>D(v) = ∞</code> sinon.`,
          faire: 'Clique sur b, puis sur e, pour calculer leur D de départ.',
          action: { clic: ['xb', 'xe'] },
          apres: `b est voisin de a : D(b) = c(a, b) = 4, avec p(b) = a. e n'a pas de liaison avec a : <b>D(e) = ∞</b>, même si on voit un chemin sur le dessin (a → b → e) : l'algorithme ne le connaît pas encore. C'est la ligne d'initialisation du tableau.`,
          scene: (S, c) => { efface(S); grapheEx(S, 1, { voir: c.fait ? null : lettres(c), frais: c.fait ? [] : lettres(c) }); },
          panneau: c => c.fait ? tableauEx(1) : carnetInit(lettres(c)), panneauTitre: 'Ton carnet' }],
      texte: `N' = {u}. Pour chaque autre nœud v :<br><code>D(v) = c(u, v)</code> si v est voisin de u,<br><code>D(v) = ∞</code> sinon.`,
      q: { p: 'Que vaut D(y) au départ ?', o: [
        ['2, par x', false, "Le chemin u → x → y existe bien, mais l'algorithme ne le connaît pas encore : à l'initialisation, on ne regarde que les voisins directs de u."],
        ['∞', true, "y n'est pas voisin direct de u : aucun chemin connu pour l'instant. Ligne d'initialisation : v 2 – U, w 5 – U, x 1 – U, y ∞, z ∞."],
        ['1', false, "1 est le coût de la liaison u–x. Il n'y a pas de liaison u–y."]] },
      scene: scene2 },

    { titre: 'Tour 1 : choisir', texte: BOUCLE,
      cours: [
        { source: 'diapo 18, lignes 8 et 9',
          texte: `Chaque tour de boucle commence ainsi : on cherche le nœud <b>hors de N'</b> dont D est le plus petit, et on l'ajoute à N'. Son chemin devient <b>définitif</b> (cercle vert ; la flèche rouge part de son prédécesseur).`,
          faire: "Lance le tour 1 sur le graphe d'entraînement.",
          action: { bouton: 'Lancer le tour 1' },
          apres: `Hors de N' : b (4), c (1), d (2), e (∞). Le plus petit est <b>c, avec D = 1</b> : c entre dans N', avec p(c) = a.<br>Pourquoi définitif ? Tout autre chemin vers c quitterait a par b (4) ou par d (2) : il coûterait déjà plus que 1 avant d'arriver.`,
          scene: (S, c) => choisirEx(S, c, 1, 2, ['b', 'c', 'd', 'e']),
          panneau: () => tableauEx(1), panneauTitre: "Le tableau de l'exemple" }],
      q: { p: "Quel nœud entre dans N' ? Clique-le sur le graphe.", o: choix2([['v', 2], ['w', 5], ['x', 1], ['y', '∞'], ['z', '∞']], ['x'], {
        v: "D(v) = 2, mais x fait moins : D(x) = 1. On prend toujours le plus petit D hors de N'.",
        w: "5 est le plus grand coût connu. Et on va voir qu'il existe moins cher pour w.",
        x: "1 est le plus petit D hors de N'. Tout autre chemin vers x partirait d'un nœud qui coûte déjà au moins 2 : u → x est donc définitif. x entre dans N', avec p(x) = u.",
        y: "∞ veut dire : aucun chemin connu pour l'instant. Impossible de le rendre définitif.",
        z: "∞ veut dire : aucun chemin connu pour l'instant. Impossible de le rendre définitif." }) },
      scene: scene2 },

    { titre: 'Tour 1 : mettre à jour', texte: mettreAJour('x'),
      cours: [
        { source: 'diapo 18, ligne 10',
          texte: `c vient d'entrer dans N'. On met à jour <b>ses voisins encore hors de N'</b>, et seulement eux :<br><code>D(v) = min( D(v), D(c) + c(c, v) )</code><br>Si passer par c est moins cher, D(v) baisse et p(v) devient c ; sinon, rien ne change.`,
          faire: 'Fais le calcul pour chaque voisin de c : b, d et e.',
          action: { bascule: VOIS_C },
          apres: ["b : min(4, 1 + 2) = 3. Passer par c est moins cher : <b>D(b) baisse à 3, p(b) = c</b>.",
            "d : min(2, 1 + 5) = min(2, 6) = 2. Le chemin direct reste le meilleur : <b>on garde 2 – A</b>.",
            "e : min(∞, 1 + 6) = 7. Premier chemin connu vers e : <b>D(e) = 7, p(e) = c</b>."],
          scene: majC,
          panneau: c => c.vus.size === 3 ? tableauEx(2) : tableauEx(1, [...c.vus].map(i => [2, 4, 5][i])), panneauTitre: "Le tableau de l'exemple" }],
      q: { p: 'Quelle est la ligne 1 du tableau ?', colonne: true, o: [
        ['v : 3 – X · w : 4 – X · y : 2 – X · z : ∞', false, "Pour v, on garde le minimum : min(2, 1 + 2) = 2. Le chemin direct u → v reste le meilleur."],
        ['v : 2 – U · w : 5 – U · y : 2 – X · z : ∞', false, "Pour w, par x : D(x) + c(x, w) = 1 + 3 = 4, moins que 5. On met à jour : 4 – X."],
        ['v : 2 – U · w : 4 – X · y : 2 – X · z : ∞', true, "v : min(2, 1 + 2) = 2, on garde u.<br>w : min(5, 1 + 3) = 4, passer par x est moins cher.<br>y : min(∞, 1 + 1) = 2.<br>z n'est pas voisin de x : il reste à ∞."]] },
      scene: scene2 },

    { titre: 'Tour 2 : choisir', texte: BOUCLE,
      cours: [
        { source: 'diapo 18, lignes 8 et 9',
          texte: `Tour 2 sur le graphe d'entraînement : N' = {a, c}, les D sont ceux de la ligne 1.`,
          faire: 'Lance le tour 2.',
          action: { bouton: 'Lancer le tour 2' },
          apres: `Hors de N' : b (3), d (2), e (7). <b>d entre dans N'</b>, avec D = 2 et p(d) = a.<br>Et si deux nœuds avaient le même plus petit D ? On peut prendre l'un ou l'autre : les coûts trouvés à la fin sont les mêmes, seul l'ordre des lignes change.`,
          scene: (S, c) => choisirEx(S, c, 3, 4, ['b', 'd', 'e']),
          panneau: () => tableauEx(2), panneauTitre: "Le tableau de l'exemple" }],
      q: { p: "Quel nœud entre dans N' ? Clique-le.", o: choix2([['v', 2], ['w', 4], ['y', 2], ['z', '∞']], ['v', 'y'], {
        v: "v et y sont à égalité, avec D = 2 : les deux choix sont justes. Le cours prend <b>y</b> d'abord ; on suit le cours pour garder le même tableau. y entre dans N', avec p(y) = x.",
        w: "4 > 2 : v et y passent avant w.",
        y: "v et y sont à égalité, avec D = 2 : les deux choix sont justes. Le cours prend <b>y</b> d'abord ; on suit le cours pour garder le même tableau. y entre dans N', avec p(y) = x.",
        z: "∞ : aucun chemin connu vers z pour l'instant." }) },
      scene: scene2 },

    { titre: 'Tour 2 : mettre à jour', texte: mettreAJour('y'),
      cours: [
        { source: 'diapo 18, ligne 10',
          texte: `d vient d'entrer dans N'. On ne met à jour que ses voisins <b>hors de N'</b>.`,
          faire: 'Mets à jour les voisins de d.',
          action: { bouton: 'Mettre à jour les voisins de d' },
          apres: `Les voisins de d sont a et c, <b>déjà dans N'</b> : leur chemin est définitif, on n'y touche plus. b et e ne sont pas voisins de d : inchangés. La ligne 2 recopie donc la ligne 1, sans la colonne d.`,
          scene: (S, c) => majVoisins(S, c, 4, [['d', 'a', '#157347'], ['d', 'c', '#157347']], 4, [200, 372, "a et c : déjà dans N'", VERT]),
          panneau: c => c.fait ? tableauEx(3) : tableauEx(2, []), panneauTitre: "Le tableau de l'exemple" }],
      q: { p: 'Quelle est la ligne 2 du tableau ?', colonne: true, o: [
        ['v : 2 – U · w : 3 – Y · z : 4 – Y', true, "w : min(4, 2 + 1) = 3, par y.<br>z : min(∞, 2 + 2) = 4.<br>v n'est pas voisin de y : inchangé."],
        ['v : 2 – U · w : 4 – X · z : 4 – Y', false, "Pour w, par y : D(y) + c(y, w) = 2 + 1 = 3, moins que 4. On met à jour."],
        ['v : 2 – U · w : 3 – Y · z : 2 – Y', false, "2, c'est le coût de la seule liaison y–z. Il faut ajouter le chemin jusqu'à y : D(y) + c(y, z) = 2 + 2 = 4."]] },
      scene: scene2 },

    { titre: 'Tour 3 : choisir', texte: BOUCLE,
      cours: [
        { source: 'diapo 18, lignes 8 et 9',
          texte: `Tour 3 sur le graphe d'entraînement : N' = {a, c, d}.`,
          faire: 'Lance le tour 3.',
          action: { bouton: 'Lancer le tour 3' },
          apres: `Hors de N' : b (3) et e (7). <b>b entre dans N'</b>, avec p(b) = c : son meilleur chemin est a → c → b, coût 1 + 2 = 3, moins cher que la liaison directe a–b (4).`,
          scene: (S, c) => choisirEx(S, c, 4, 5, ['b', 'e']),
          panneau: () => tableauEx(3), panneauTitre: "Le tableau de l'exemple" }],
      q: { p: "Quel nœud entre dans N' ? Clique-le.", o: choix2([['v', 2], ['w', 3], ['z', 4]], ['v'], {
        v: "2 est le plus petit D hors de N'. v entre dans N', avec p(v) = u.",
        w: "3 > 2 : v passe d'abord.",
        z: "4 > 2 : v passe d'abord." }) },
      scene: scene2 },

    { titre: 'Tour 3 : mettre à jour', texte: mettreAJour('v'),
      cours: [
        { source: 'diapo 18, ligne 10',
          texte: `b vient d'entrer dans N'. Ses voisins sont a, c et e.`,
          faire: 'Regarde les deux cas.',
          action: { bascule: ["a et c", 'e'] },
          apres: ["a et c sont <b>déjà dans N'</b> : leur coût est définitif, on ne les met plus à jour.",
            "e : min(7, 3 + 1) = 4. Passer par b est moins cher que par c : <b>D(e) = 4, p(e) = b</b>."],
          scene: (S, c) => { efface(S); grapheEx(S, c.vus.has(1) ? 6 : 5, { frais: c.choix === 1 ? ['e'] : [], liens: c.choix === 0 ? [['b', 'a', '#157347'], ['b', 'c', '#157347']] : c.choix === 1 ? [['b', 'e', '#f59e0b']] : [] }); },
          panneau: c => c.vus.size === 2 ? tableauEx(4) : tableauEx(3, c.vus.has(1) ? [5] : []), panneauTitre: "Le tableau de l'exemple" }],
      q: { p: 'Quelle est la ligne 3 du tableau ?', colonne: true, o: [
        ['w : 5 – V · z : 4 – Y', false, "On garde le minimum : par v, 2 + 3 = 5, c'est plus cher que 3."],
        ['w : 3 – Y · z : 4 – Y (rien ne change)', true, "Le seul voisin de v hors de N' est w : min(3, 2 + 3) = min(3, 5) = 3. Le chemin par y reste le meilleur. u et x sont déjà dans N' : on ne les touche plus."],
        ['w : 3 – Y · z : 4 – Y · x : 4 – V', false, "x est déjà dans N' : son coût est définitif, on ne le met plus à jour."]] },
      scene: scene2 },

    { titre: 'Tour 4 : choisir', texte: BOUCLE,
      cours: [
        { source: 'diapo 18, lignes 8 et 9',
          texte: `Tour 4 sur le graphe d'entraînement : N' = {a, c, d, b}.`,
          faire: 'Lance le tour 4.',
          action: { bouton: 'Lancer le tour 4' },
          apres: `Il ne reste que e hors de N' : <b>e entre dans N'</b>, avec D = 4 et p(e) = b.`,
          scene: (S, c) => choisirEx(S, c, 6, 7, ['e']),
          panneau: () => tableauEx(4), panneauTitre: "Le tableau de l'exemple" }],
      q: { p: "Quel nœud entre dans N' ? Clique-le.", o: choix2([['w', 3], ['z', 4]], ['w'], {
        w: "3 < 4. w entre dans N', avec p(w) = y.",
        z: "4 > 3 : w passe d'abord." }) },
      scene: scene2 },

    { titre: 'Tour 4 : mettre à jour', texte: mettreAJour('w'),
      cours: [
        { source: 'diapo 18, ligne 10',
          texte: `Le <b>min</b> de la formule veut dire : on ne remplace D(v) que si le nouveau chemin est <b>strictement moins cher</b>. Revoyons le tour 1 de l'exemple : c venait d'entrer dans N', et on a recalculé D(d).`,
          faire: 'Compare les deux chemins vers d.',
          action: { bascule: ['Ancien : a → d', 'Nouveau : a → c → d'] },
          apres: ["Le chemin connu avant le tour : a → d, coût 2.",
            "Le chemin par c : a → c → d, coût 1 + 5 = 6. min(2, 6) = 2 : <b>on garde 2 – A</b>, le nouveau chemin est plus cher."],
          scene: (S, c) => { efface(S); grapheEx(S, 2, { voir: ['d'], chem: c.choix == null ? null : c.choix === 0 ? ['a', 'd'] : ['a', 'c', 'd'] }); },
          panneau: c => H.table(['Chemin vers d', 'Coût'], [['a → d', c.vus.has(0) ? '2' : aTrouver('?')], ['a → c → d', c.vus.has(1) ? '1 + 5 = 6' : aTrouver('?')]]),
          panneauTitre: 'Ton carnet' }],
      q: { p: 'Quelle est la ligne 4 du tableau ?', colonne: true, o: [
        ['z : 5 – W', false, "5 est le coût de la seule liaison w–z. Il faut ajouter D(w) = 3 : 8, plus cher que 4."],
        ['z : 8 – W', false, "3 + 5 = 8 est plus cher que 4 : on garde 4 – Y."],
        ['z : 4 – Y (inchangé)', true, "min(4, 3 + 5) = min(4, 8) = 4 : passer par w coûterait 8."]] },
      scene: scene2 },

    { titre: 'Tour 5 : le dernier nœud',
      cours: [
        { source: 'diapo 18, ligne 11',
          texte: `Ligne 11 de l'algorithme : <b>répéter jusqu'à ce que tous les nœuds appartiennent à N'</b>. Sur le graphe d'entraînement, e vient d'entrer dans N' au tour 4.`,
          faire: "Vérifie s'il reste un nœud hors de N'.",
          action: { bouton: "Chercher un nœud hors de N'" },
          apres: `Les cinq nœuds sont dans N' : il n'en reste aucun dehors, l'algorithme <b>s'arrête</b>. Inutile de mettre à jour les voisins de e (b et c, déjà dans N') ou de tout revérifier : chaque D est déjà définitif.`,
          async scene(S, c) {
            efface(S); grapheEx(S, 7);
            if (c.anim) await S.pause(900);
            if (c.anim || c.fait) S.dessine(etiquette(750, 230, "hors de N' : aucun nœud", VERT));
          },
          panneau: c => tableauEx(c.fait ? 5 : 4), panneauTitre: "Le tableau de l'exemple" }],
      texte: `Il ne reste que <b>z</b> hors de N', avec D(z) = 4.`,
      q: { p: "Que fait l'algorithme maintenant ?", colonne: true, o: [
        ["z entre dans N' (D = 4, p = y) ; tous les nœuds sont dans N' : il s'arrête", true, "Ligne 11 de l'algorithme : répéter jusqu'à ce que tous les nœuds appartiennent à N'. Ligne 5 : N' = UXYVWZ.", 'z'],
        ['Il recommence depuis u pour vérifier', false, "Inutile : chaque nœud ajouté à N' a un coût définitif. Quand N' contient tous les nœuds, c'est fini."],
        ['Il met à jour les voisins de z', false, "Les voisins de z, w et y, sont déjà dans N' : il n'y a plus rien à mettre à jour."]] },
      scene: scene2 },

    { titre: "L'arbre des plus courts chemins", anim: true,
      cours: [
        { source: 'diapo 29',
          texte: `Chaque nœud garde son prédécesseur p(·) : les flèches rouges forment l'<b>arbre des plus courts chemins</b> depuis la source. Pour lire le chemin vers un nœud, on <b>remonte</b> les prédécesseurs depuis lui jusqu'à la source.`,
          faire: "Remonte le chemin de e jusqu'à a.",
          action: { bouton: 'Remonter depuis e' },
          apres: `p(e) = b, p(b) = c, p(c) = a. Le plus court chemin est <b>a → c → b → e</b>, coût 1 + 2 + 1 = 4 : c'est bien D(e). La liaison c–e (1 + 6 = 7) et le chemin a → b → e (4 + 1 = 5) sont plus chers.`,
          scene: remonterEx,
          panneau: () => H.table(['Nœud', 'p(·)'], [['c', 'a'], ['d', 'a'], ['b', 'c'], ['e', 'b']]), panneauTitre: "Les prédécesseurs de l'exemple" }],
      texte: `Les flèches rouges relient chaque nœud à son prédécesseur p(·) : c'est l'<b>arbre des plus courts chemins</b> depuis u (diapo 29).`,
      q: { p: 'Quel est le plus court chemin de u à z ?', colonne: true, o: [
        ['u → w → z, coût 10', false, "5 + 5 = 10. Le tableau donne D(z) = 4."],
        ['u → x → w → z, coût 9', false, "1 + 3 + 5 = 9. Le tableau donne D(z) = 4."],
        ['u → x → y → z, coût 4', true, "On remonte les prédécesseurs depuis z : p(z) = y, p(y) = x, p(x) = u. Coût : 1 + 1 + 2 = 4."]] },
      panneau: r => tableau2(r) + (r.repondu ? `<p class="m3-leg">Prédécesseurs : p(v) = u, p(x) = u, p(y) = x, p(w) = y, p(z) = y.</p>` : ''),
      async scene(S, r) {
        scene2(S, r);
        if (!r.repondu) return;
        surligne(S, chemin(['u', 'x', 'y', 'z']), { couleur: '#f59e0b', ep: 14, op: .6 });
        const j = S.jeton(D.jeton('paquet'), 'u', -52);
        if (r.anim) await S.voyage(j, ['u', 'x', 'y', 'z'], { dy: -52, saut: 12, duree: 700 }); else S.poser(j, 'z', -52);
      } },

    { titre: 'La table de routage de u',
      cours: [
        { source: 'diapo 29',
          texte: `Un routeur n'a pas besoin du chemin entier : seulement du <b>premier saut</b> (next hop), le voisin à qui il confie le paquet. On le lit sur l'arbre : c'est le premier nœud après la source.`,
          faire: 'Choisis une destination de a.',
          action: { bascule: ['vers b', 'vers e', 'vers d'] },
          apres: ["Vers b : chemin a → c → b (coût 3), premier saut <b>c</b>, même si a a une liaison directe avec b (coût 4).",
            "Vers e : chemin a → c → b → e (coût 4), premier saut <b>c</b>.",
            "Vers d : chemin a → d (coût 2) : d est voisin, <b>route directe</b>."],
          scene: (S, c) => { efface(S); grapheEx(S, 7, { chem: c.choix == null ? null : [['a', 'c', 'b'], ['a', 'c', 'b', 'e'], ['a', 'd']][c.choix] }); },
          panneau: c => H.table(['Destination', 'Premier saut'], [['b', c.vus.has(0) ? 'c' : aTrouver('?')], ['c', 'route directe'], ['d', c.vus.has(2) ? 'route directe' : aTrouver('?')], ['e', c.vus.has(1) ? 'c' : aTrouver('?')]]),
          panneauTitre: 'Table de routage de a (exemple)' }],
      texte: `Un routeur n'a pas besoin du chemin entier : seulement du <b>premier saut</b> (next hop), le voisin à qui confier le paquet.`,
      q: { p: 'Pour joindre w, à quel voisin u envoie-t-il le paquet ? Clique-le.', o: [
        ['v', false, "u → v → w coûte 2 + 3 = 5, plus que 3.", 'v'],
        ['w, directement', false, "La liaison directe u–w coûte 5, plus que 3 par x puis y.", 'w'],
        ['x', true, "Chemin u → x → y → w, coût 3 : le premier saut est x. De même pour y et z : tout passe par x.", 'x']] },
      panneau: r => H.table(['Destination', 'Prochain saut'], [['v', 'route directe'], ['x', 'route directe'],
        ['w', r.repondu ? 'passer par x' : aTrouver('?')], ['y', r.repondu ? 'passer par x' : aTrouver('?')], ['z', r.repondu ? 'passer par x' : aTrouver('?')]], { vu: r.repondu ? [2, 3, 4] : -1 }),
      panneauTitre: 'Table de routage de u (diapo 29)',
      scene(S, r) {
        scene2(S, r);
        if (r.repondu) surligne(S, chemin(['u', 'x', 'y', 'w']), { couleur: '#f59e0b', ep: 14, op: .6 });
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: `Tu as rempli le tableau du cours case par case. À toi de jouer ensuite : l'exercice des diapos 40 à 42 te demande de programmer cet algorithme.` +
        H.cle("à chaque tour, le nœud hors de N' de plus petit D devient définitif ; on met à jour ses voisins hors de N' avec D(v) = min(D(v), D(w) + c(w, v)). Les D donnent les coûts, les p(·) donnent l'arbre, l'arbre donne la table de routage."),
      scene: scene2 }
  ]
});

/* =====================================================================
   Niveau 3 · Quelle route croire ? — métrique et distance administrative (diapos 31 à 39)
   ===================================================================== */
const P3 = { R1: [190, 95], R2: [560, 95], R3: [190, 300], R4: [560, 300], SW: [735, 312], PC: [845, 305] };
const VIA2 = ['R1', 'R2', 'R4', 'SW'], VIA3 = ['R1', 'R3', 'R4', 'SW'];
const FI3 = {
  R1: '<b>R1</b><br>G0/0/0 · 10.0.12.1 → R2<br>G0/0/1 · 10.0.13.1 → R3',
  R2: '<b>R2</b><br>G0/0/0 · 10.0.12.2 → R1<br>G0/0/1 · 10.0.24.1 → R4',
  R3: '<b>R3</b><br>G0/0/1 · 10.0.13.2 → R1<br>F0/0/2 · 10.0.34.1 → R4 (FastEthernet)',
  R4: '<b>R4</b><br>G0/0/1 · 10.0.24.2 → R2<br>F0/0/0 · 10.0.34.2 → R3 (FastEthernet)<br>G0/0/0 · 192.168.4.254 → LAN 192.168.4.0/24',
  SW: '<b>Switch</b> du LAN 192.168.4.0/24', PC: '<b>PC</b> sur le LAN 192.168.4.0/24'
};
const AD = [['Route directement connectée', '0'], ['Route statique', '1'], ['EIGRP', '90'], ['OSPF', '110'], ['RIP', '120']];
const tabAD = vu => `<p class="m3-leg">Distance administrative (diapo 39) :</p>${H.table(['Source', 'AD'], AD.map(([a, b]) => [a, `<b>${b}</b>`]), { vu })}`;
const routes = lignes => `<div class="m3-t">${H.table(['Protocole', 'Métrique', 'Via', 'Dans la table ?'], lignes)}</div>`;
const OUI = '<b style="color:#157347">oui</b>', NON = '<b style="color:#b42318">non</b>';
const CLI = `<div class="m3-cli">R1# show ip route
…
O  192.168.4.0/24
   [<span class="ad">110</span>/<span class="met">3</span>] via 10.0.13.2, 00:00:09,
           GigabitEthernet1/0
   [<span class="ad">110</span>/<span class="met">3</span>] via 10.0.12.2, 00:00:09,
           GigabitEthernet0/0</div>`;

function init3(S) {
  prepare(S);
  S.zone(668, 232, 222, 150, '#e2f5e6');
  for (const [k, [x, y]] of Object.entries(P3)) S.pose(k, x, y);
  const l = (a, b, st) => `<path d="M${P3[a][0]} ${P3[a][1]}L${P3[b][0]} ${P3[b][1]}" ${st} stroke-linecap="round"/>`;
  const GB = 'stroke="#33415f" stroke-width="7"', FE = 'stroke="#f59e0b" stroke-width="4" stroke-dasharray="10 7"', LAN = 'stroke="#7c89a8" stroke-width="4"';
  S.fond.liens.insertAdjacentHTML('afterbegin', `<g>${l('R1', 'R2', GB)}${l('R1', 'R3', GB)}${l('R2', 'R4', GB)}${l('R3', 'R4', FE)}${l('R4', 'SW', LAN)}${l('SW', 'PC', LAN)}</g>`);
  for (const k of ['R1', 'R2', 'R3', 'R4']) S.appareil(k, routeur(k), ...P3[k], { fiche: FI3[k], rHalo: 56 });
  S.appareil('SW', 'sw', ...P3.SW, { nom: 'Switch', fiche: FI3.SW });
  S.appareil('PC', 'pc', ...P3.PC, { nom: 'PC', fiche: FI3.PC });
  const net = (x, y, a, t) => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="12.5" fill="#55607a" ${D.MONO}>${t}</text>`;
  S.ajoute(S.fond.objets, `<g>${net(375, 80, 'middle', '10.0.12.0/30')}${net(172, 202, 'end', '10.0.13.0/30')}${net(578, 202, 'start', '10.0.24.0/30')}${net(375, 328, 'middle', '10.0.34.0/30')}
    <text x="779" y="255" text-anchor="middle" font-size="16" font-weight="800" fill="#166534">LAN 192.168.4.0/24</text>
    <text x="375" y="284" text-anchor="middle" font-size="12.5" font-weight="800" fill="#b45309">FastEthernet (plus lent)</text>
    <g transform="translate(24 384)"><path d="M0 0H40" stroke="#33415f" stroke-width="7" stroke-linecap="round"/><text x="50" y="5" font-size="13" fill="#33415f">GigabitEthernet</text>
    <path d="M180 0H220" stroke="#f59e0b" stroke-width="4" stroke-dasharray="10 7" stroke-linecap="round"/><text x="230" y="5" font-size="13" fill="#33415f">FastEthernet, plus lent</text></g></g>`);
}
const tracer3 = (S, l, couleur, op = .5) => surligne(S, chemin(l), { couleur, ep: 12, op });
const sauts = (S, sur2, sur3) => S.dessine(`<g>${sur2 ? pastille(300, 95, 1, '#16a34a', '#14532d') + pastille(560, 165, 2, '#16a34a', '#14532d') : ''}${sur3 ? pastille(190, 165, 1, '#7c3aed') + pastille(300, 300, 2, '#7c3aed') : ''}</g>`);
/* paquets envoyés vers le LAN ; ils s'arrêtent côte à côte devant le switch */
const ARRIVEES = [[712, 321], [768, 321]];
async function envois(S, chemins, anim) {
  const fin = chemins.length > 1 ? ARRIVEES : [[740, 321]];
  const tr = chemins.map((l, i) => [...l.slice(0, -1), fin[i]]);
  const js = tr.map(l => S.jeton(`<g transform="scale(.75)">${D.jeton('paquet')}</g>`, l[0], -40));
  if (anim) await Promise.all(js.map((j, i) => S.voyage(j, tr[i], { dy: -40, saut: 10, duree: 700 })));
  else js.forEach((j, i) => S.poser(j, fin[i], -40));
}
const hypotheseGigabit = S => {
  surligne(S, [['R3', 'R4']], { couleur: '#33415f', ep: 7, op: 1 });
  S.dessine(etiquette(375, 280, 'si GigabitEthernet (hypothèse)', { fond: '#fff', bord: '#33415f', coul: '#33415f' }));
};
const centre = (S, lignes) => S.dessine(`<g>${lignes.map(([t, st], i) => etiquette(375, 172 + i * 34, t, st)).join('')}</g>`);

/* ---- « Le cours » du niveau 3 ----
   Métrique et AD : sur le carré du cours, avec d'autres chemins que ceux de la question.
   Partage de charge et OSPF : sur un petit réseau d'entraînement A, B, C, D vers un réseau N (pas celui de la mission). */
const P3X = { A: [130, 200], B: [420, 92], C: [420, 308], D: [600, 308], N: [700, 200] };
const H3A = [['A', 'B', 'N'], ['A', 'C', 'D', 'N']], H3B = [['A', 'B', 'N'], ['A', 'C', 'N']];
const FE_AB = [255, 118];
function reseauEx(S, chemins, { lents = [], surl = [], notes = [] } = {}) {
  let h = `<rect class="m3-exfond" x="0" y="0" width="900" height="400" fill="#fbfcfe"/>
    <rect x="700" y="140" width="180" height="120" rx="18" fill="#e2f5e6" stroke="#16a34a" stroke-width="2"/>
    <text x="790" y="196" text-anchor="middle" font-size="16" font-weight="800" fill="#166534">réseau N</text>
    <text x="790" y="218" text-anchor="middle" font-size="12.5" fill="#166534">(destination)</text>
    <g transform="translate(170 362)"><text text-anchor="middle" font-size="15" font-weight="800" fill="#6d28d9">Réseau d'entraînement</text><text y="20" text-anchor="middle" font-size="12.5" fill="#55607a">(ce n'est pas celui de la mission)</text></g>`;
  for (const [l, coul] of surl) h += `<path d="M${l.map(k => P3X[k]).join('L')}" fill="none" stroke="${coul}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" opacity=".45"/>`;
  const faits = new Set(), noeuds = new Set();
  for (const l of chemins) for (let i = 0; i < l.length - 1; i++) {
    const a = l[i], b = l[i + 1], k = `${a}-${b}`; noeuds.add(a);
    if (faits.has(k)) continue; faits.add(k);
    h += `<path d="M${P3X[a]}L${P3X[b]}" ${lents.includes(k) ? 'stroke="#f59e0b" stroke-width="4" stroke-dasharray="10 7"' : 'stroke="#33415f" stroke-width="7"'} stroke-linecap="round"/>`;
  }
  for (const k of noeuds) h += `<g transform="translate(${P3X[k][0]} ${P3X[k][1]})">${routeur(k, .8, 17)}</g>`;
  for (const n of notes) h += etiquette(...n);
  return S.dessine(`<g>${h}</g>`);
}
/* numéros de sauts au milieu de chaque liaison (vert pour le 1er chemin, violet pour le 2e) */
const sautsEx = (S, chemins) => S.dessine(`<g>${chemins.map((l, j) => l.slice(0, -1).map((k, i) => {
  const [x1, y1] = P3X[k], [x2, y2] = P3X[l[i + 1]];
  return j ? pastille((x1 + x2) / 2, (y1 + y2) / 2 + 22, i + 1) : pastille((x1 + x2) / 2, (y1 + y2) / 2 - 22, i + 1, '#16a34a', '#14532d');
}).join('')).join('')}</g>`);
async function paquetsEx(S, chemins, anim) {
  const fin = chemins.length > 1 ? [[852, 192], [852, 252]] : [[852, 222]];
  const tr = chemins.map((l, i) => [...l.slice(0, -1).map(k => P3X[k]), fin[i]]);
  const js = tr.map(t => S.jeton(`<g transform="scale(.75)">${D.jeton('paquet')}</g>`, t[0], -36));
  if (anim) await Promise.all(js.map((j, i) => S.voyage(j, tr[i], { dy: -36, saut: 10, duree: 650 })));
  else js.forEach((j, i) => S.poser(j, tr[i].at(-1), -36));
}
const deux = ch => [[ch[0], '#16a34a'], [ch[1], '#7c3aed']];
async function egaliteEx(S, c) {
  efface(S);
  if (c.choix == null) return reseauEx(S, H3B);
  const ch = c.choix === 0 ? H3A : H3B;
  reseauEx(S, ch, { surl: c.choix === 0 ? [[ch[0], '#16a34a']] : deux(ch) }); sautsEx(S, ch);
  await paquetsEx(S, c.choix === 0 ? [ch[0]] : ch, c.anim);
}
const NOTE_FE = [...FE_AB, 'FastEthernet (lent)', JAUNE];
async function ospfEx(S, c) {
  efface(S);
  if (c.choix == null) return reseauEx(S, H3B, { lents: ['A-B'], notes: [NOTE_FE] });
  if (c.choix === 0) { reseauEx(S, H3B, { lents: ['A-B'], notes: [NOTE_FE], surl: deux(H3B) }); sautsEx(S, H3B); return paquetsEx(S, H3B, c.anim); }
  reseauEx(S, H3B, { lents: ['A-B'], surl: [[H3B[1], '#7c3aed']], notes: [NOTE_FE, [275, 290, 'tout en Gigabit', VIOLET]] });
  return paquetsEx(S, [H3B[1]], c.anim);
}
async function rapideEx(S, c) {
  efface(S);
  const avant = { lents: ['A-B'], notes: [NOTE_FE] };
  if (!c.anim && !c.fait) return reseauEx(S, H3B, { ...avant, surl: [[H3B[1], '#7c3aed']] });
  if (c.anim) { const g = reseauEx(S, H3B, avant); await S.pause(800); g.remove(); }
  reseauEx(S, H3B, { surl: deux(H3B), notes: [[...FE_AB, 'GigabitEthernet', VERT]] });
  await paquetsEx(S, H3B, c.anim);
}
const routesEx = l => `<div class="m3-t">${H.table(['Protocole', 'Métrique', 'Via', 'Dans la table ?'], l)}</div>`;
/* la métrique selon le protocole, sur le chemin R2 → R4 → R3 du carré */
const R2R4R3 = ['R2', 'R4', 'R3'];
const METRIQUES = [['RIP', 'le nombre de sauts', '2 sauts'], ['OSPF', 'un coût par lien, tiré de la bande passante', 'plus cher à cause du lien lent'], ['EIGRP', 'bande passante, délai, charge et fiabilité', 'un grand nombre']];
function metriquesR2(S, c) {
  efface(S); S.halo('R2', 'R3'); tracer3(S, R2R4R3, '#f59e0b', c.choix == null ? .25 : .5);
  if (c.choix === 0) S.dessine(`<g>${pastille(560, 197, 1, '#16a34a', '#14532d')}${pastille(470, 300, 2, '#16a34a', '#14532d')}</g>`);
  if (c.choix === 1) S.dessine(`<g>${etiquette(660, 200, 'Gigabit : coût faible', VERT)}${etiquette(375, 345, 'FastEthernet : coût plus élevé', ROUGE)}</g>`);
  if (c.choix === 2) centre(S, [['bande passante + délai + charge + fiabilité', JAUNE]]);
}
const CLI_RIP = `<div class="m3-cli">R1# show ip route
…
R  192.168.4.0/24
   [<span class="ad">120</span>/<span class="met">2</span>] via 10.0.12.2, …
   [<span class="ad">120</span>/<span class="met">2</span>] via 10.0.13.2, …</div>`;

JEU.niveau('m3-n3', {
  notions: 'métrique (RIP, OSPF), partage de charge, distance administrative',
  vue: '0 0 900 400',
  large: true,
  description: 'Quatre routeurs en carré ; le LAN 192.168.4.0/24 est derrière R4 ; le lien R3–R4 est plus lent',
  panneauTitre: 'Routes de R1 vers 192.168.4.0/24',
  astuce: "Clique sur un routeur pour lire ses interfaces. Flèches ← → pour avancer ou reculer.",
  init: init3,
  etapes: [
    { titre: 'La mission',
      texte: `Le réseau du cours (diapos 32 à 37) : quatre routeurs en carré. Le PC est sur le LAN de R4, <b>192.168.4.0/24</b>.<br>
        De R1, deux chemins y mènent : <b>par R2</b> (R1 → R2 → R4) ou <b>par R3</b> (R1 → R3 → R4). Tous les liens sont en GigabitEthernet, sauf R3–R4 en <b>FastEthernet</b>, plus lent.<br>
        <b>Ta mission :</b> prédire quelle route R1 installe selon le protocole, puis quand deux protocoles se disputent la même destination.`,
      panneau: () => H.vide("Aucune route vers 192.168.4.0/24 pour l'instant."),
      scene(S) { efface(S); S.halo('R1'); tracer3(S, VIA2, '#16a34a', .2); tracer3(S, VIA3, '#7c3aed', .2); centre(S, [['192.168.4.0/24 : par R2 ou par R3 ?', {}]]); } },

    { titre: 'La métrique de RIP',
      cours: [
        { source: 'diapo 31',
          texte: H.def('Métrique (metric) :', "la valeur qu'un protocole de routage attribue à une route pour mesurer le coût total du chemin, de la source à la destination. Le meilleur chemin est celui de plus faible coût.") +
            `Chaque protocole a sa propre métrique. Exemple : le chemin de R2 jusqu'à R3, en passant par R4 (en orange).`,
          faire: 'Regarde ce que mesure chaque protocole sur ce chemin.',
          action: { bascule: METRIQUES.map(m => m[0]) },
          apres: ["<b>RIP</b> compte les <b>sauts</b> (hop count) : R2 → R4, puis R4 → R3. Métrique : 2. Le lien FastEthernet, plus lent, compte comme un saut ordinaire : RIP ne voit pas la vitesse des liens.",
            "<b>OSPF</b> additionne un coût par lien, calculé à partir de la <b>bande passante</b> (bandwidth). Le lien FastEthernet R4–R3, plus lent, coûte plus cher qu'un lien Gigabit : il alourdit le chemin.",
            "<b>EIGRP</b> combine <b>bande passante, délai, charge et fiabilité</b> : sa métrique n'a rien à voir avec un nombre de sauts."],
          scene: metriquesR2,
          panneau: c => `<div class="m3-t">${H.table(['Protocole', 'Ce qu\'il mesure', 'Sur R2 → R4 → R3'], METRIQUES.map((m, i) => c.vus.has(i) ? m : [m[0], aTrouver('?'), aTrouver('?')]))}</div>`,
          panneauTitre: 'Ton carnet' }],
      texte: `Une <b>métrique</b> (metric) est la valeur qui mesure le coût total d'un chemin ; le meilleur chemin est celui de plus faible coût. Chaque protocole a la sienne : <b>RIP</b> compte les sauts, <b>OSPF</b> regarde la bande passante cumulée, <b>EIGRP</b> combine bande passante, délai, charge et fiabilité (diapo 31).`,
      q: { p: 'Avec RIP, la métrique est le nombre de sauts (hop count), les routeurs à franchir. Combien vaut-elle par chaque chemin ?', colonne: true, o: [
        ['2 par R2 et 4 par R3, à cause du lien lent', false, "RIP ne voit pas la vitesse des liens : il ne compte que les sauts. Deux de chaque côté."],
        ['2 par R2 et 3 par R3', false, "Compte les flèches : R1 → R3, puis R3 → R4. Deux sauts, comme par R2."],
        ['2 par R2 et 2 par R3 : égalité', true, "R1 → R2 → R4 : 2 sauts. R1 → R3 → R4 : 2 sauts aussi."]] },
      panneau: r => r.repondu ? routes([['RIP', '2 sauts', 'R2 (10.0.12.2)', aTrouver('?')], ['RIP', '2 sauts', 'R3 (10.0.13.2)', aTrouver('?')]]) : H.vide('Compte les sauts.'),
      scene(S, r) { efface(S); S.halo('R1'); if (r.repondu) { tracer3(S, VIA2, '#16a34a', .45); tracer3(S, VIA3, '#7c3aed', .45); sauts(S, true, true); } } },

    { titre: 'Égalité avec RIP', anim: true,
      cours: [
        { source: 'diapos 33, 34 et 36',
          texte: `Quand un routeur apprend plusieurs routes vers la même destination <b>par le même protocole</b>, il compare leurs métriques : la plus faible gagne. Et en cas d'égalité ? Ici, le protocole est RIP.`,
          faire: 'Compare les deux cas.',
          action: { bascule: ['2 sauts contre 3', '2 sauts contre 2'] },
          apres: ["2 sauts par B, 3 par C et D. Même protocole, métriques différentes : <b>seule la route par B</b> entre dans la table, et tout le trafic passe par elle.",
            "2 sauts de chaque côté : même protocole, même destination, même métrique. <b>Les deux routes</b> entrent dans la table, et le trafic est réparti entre elles : c'est le <b>partage de charge</b> (load balancing)."],
          scene: egaliteEx,
          panneau: c => c.choix == null ? H.vide('Choisis un cas.') : routesEx(c.choix === 0 ? [['RIP', '2 sauts', 'B', OUI], ['RIP', '3 sauts', 'C', NON]] : [['RIP', '2 sauts', 'B', OUI], ['RIP', '2 sauts', 'C', OUI]]),
          panneauTitre: "Routes de A vers N" }],
      texte: `Les deux routes ont la même métrique RIP : 2 sauts.`,
      q: { p: 'Que fait R1 ?', colonne: true, o: [
        ['Il garde la route par R2, plus rapide', false, "RIP ne connaît pas la vitesse des liens : pour lui, les deux chemins se valent."],
        ['Il installe les deux et répartit le trafic entre elles (partage de charge, load balancing)', true, "Même protocole, même destination, même métrique : les deux routes entrent dans la table, et le trafic est réparti. C'est vrai même si R3–R4 est plus lent : RIP ne le voit pas (diapo 36)."],
        ['Il garde la première route apprise et jette l\'autre', false, "À métrique égale, avec le même protocole, aucune n'est meilleure : il garde les deux."]] },
      panneau: r => routes([['RIP', '2 sauts', 'R2 (10.0.12.2)', r.repondu ? OUI : aTrouver('?')], ['RIP', '2 sauts', 'R3 (10.0.13.2)', r.repondu ? OUI : aTrouver('?')]]),
      async scene(S, r) {
        efface(S); S.halo('R1'); tracer3(S, VIA2, '#16a34a', .45); tracer3(S, VIA3, '#7c3aed', .45); sauts(S, true, true);
        if (r.repondu) await envois(S, [VIA2, VIA3], r.anim);
      } },

    { titre: 'Avec OSPF', anim: true,
      cours: [
        { source: 'diapos 31 et 37',
          texte: `Même réseau d'entraînement, mais la liaison A–B est en <b>FastEthernet</b>, plus lente ; toutes les autres sont en GigabitEthernet. Chaque chemin compte 2 sauts.`,
          faire: 'Compare le choix de RIP et celui d\'OSPF.',
          action: { bascule: ['RIP', 'OSPF'] },
          apres: ["RIP : 2 sauts de chaque côté, il ne voit pas la vitesse. Égalité : <b>les deux routes</b> sont installées, le trafic est partagé.",
            "OSPF additionne des coûts tirés de la bande passante : le lien lent A–B rend le chemin par B plus cher. <b>Seule la route par C</b> est installée : tout le trafic vers N passe par C."],
          scene: ospfEx,
          panneau: c => c.choix == null ? H.vide('Choisis un protocole.') : routesEx(c.choix === 0 ? [['RIP', '2 sauts', 'B', OUI], ['RIP', '2 sauts', 'C', OUI]] : [['OSPF', 'plus élevé (lien lent)', 'B', NON], ['OSPF', 'plus faible', 'C', OUI]]),
          panneauTitre: "Routes de A vers N" }],
      texte: `Même réseau, mais le protocole est maintenant <b>OSPF</b>. Sa métrique est un coût calculé à partir de la <b>bande passante</b> (bandwidth) des liens, additionné le long du chemin.`,
      q: { p: 'Par quel voisin R1 envoie-t-il le trafic vers 192.168.4.0/24 ? Clique-le.', o: [
        ['R2', true, "Le chemin par R2 n'a que des liens GigabitEthernet. Par R3, le lien FastEthernet R3–R4, plus lent, donne un coût OSPF plus élevé. Seule la meilleure route, par R2, est installée (diapo 37).", 'R2'],
        ['R3', false, "Le lien R3–R4 est le plus lent : OSPF lui donne un coût plus élevé, donc le chemin par R3 coûte plus cher.", 'R3'],
        ['Les deux, comme avec RIP', false, "Le partage n'a lieu qu'à métrique égale. Ici, les coûts OSPF diffèrent."]] },
      panneau: r => routes([['OSPF', 'coût le plus faible (tout en Gigabit)', 'R2 (10.0.12.2)', r.repondu ? OUI : aTrouver('?')], ['OSPF', 'coût plus élevé (lien lent)', 'R3 (10.0.13.2)', r.repondu ? NON : aTrouver('?')]]),
      async scene(S, r) {
        efface(S); S.halo('R1');
        if (!r.repondu) { tracer3(S, VIA2, '#16a34a', .2); tracer3(S, VIA3, '#7c3aed', .2); return; }
        tracer3(S, VIA2, '#16a34a', .55);
        await envois(S, [VIA2], r.anim);
      } },

    { titre: 'Et si R3–R4 était rapide ?', anim: true,
      cours: [
        { source: 'diapo 34',
          texte: `Réseau d'entraînement, protocole OSPF : à cause du lien lent A–B, seule la route par C est installée. Que se passe-t-il si A–B devient aussi rapide que les autres ?`,
          faire: 'Passe la liaison A–B en GigabitEthernet.',
          action: { bouton: 'Passer A–B en GigabitEthernet' },
          apres: `Les deux chemins sont maintenant tout en Gigabit : <b>même coût OSPF</b>. Même protocole, même destination, même métrique : les deux routes entrent dans la table, et le trafic est réparti entre elles. Le partage de charge n'est pas réservé à RIP.`,
          scene: rapideEx,
          panneau: c => routesEx(c.fait ? [['OSPF', 'même coût', 'B', OUI], ['OSPF', 'même coût', 'C', OUI]] : [['OSPF', 'plus élevé (lien lent)', 'B', NON], ['OSPF', 'plus faible', 'C', OUI]]),
          panneauTitre: "Routes de A vers N" }],
      texte: `Changeons une chose (diapos 34 et 35) : le lien R3–R4 est maintenant, lui aussi, en <b>GigabitEthernet</b>. Le protocole est toujours OSPF.`,
      q: { p: 'Que montre la table de routage de R1 pour 192.168.4.0/24 ?', colonne: true, o: [
        ['Une seule route, via R2, la première apprise', false, "Aucune des deux n'est meilleure : à coût égal, OSPF garde les deux."],
        ['Deux routes OSPF de même coût : une via 10.0.13.2 (R3), une via 10.0.12.2 (R2)', true, "Les deux chemins ont maintenant le même coût OSPF, 3. Quand un routeur apprend plusieurs routes par le même protocole, vers exactement la même destination, avec la même métrique, il les installe toutes et répartit le trafic."],
        ['Une route OSPF via R2 et une route RIP via R3', false, "Il n'y a qu'un protocole ici, OSPF : les deux routes sont des routes OSPF."]] },
      panneau: r => r.repondu ? `${CLI}<p class="m3-leg">Extrait de la diapo 35.</p>` : H.vide('Réponds à la question.'),
      async scene(S, r) {
        efface(S); S.halo('R1'); hypotheseGigabit(S);
        if (!r.repondu) return;
        tracer3(S, VIA2, '#16a34a', .45); tracer3(S, VIA3, '#7c3aed', .45);
        await envois(S, [VIA2, VIA3], r.anim);
      } },

    { titre: 'Lire [110/3]',
      cours: [
        { source: 'diapos 35, 36 et 39',
          texte: `Dans la table de routage, chaque route porte deux nombres entre crochets : <code>[AD/métrique]</code>. Exemple : les deux routes RIP de R1 vers 192.168.4.0/24 (le cas de l'égalité), telles que R1 les afficherait.`,
          faire: 'Regarde ce que veut dire chaque nombre.',
          action: { bascule: ['le 120', 'le 2'] },
          apres: ["<b>120</b> est la <b>distance administrative</b> (Administrative Distance, AD) de RIP : la confiance que R1 accorde à cette source de routes. Toute route apprise par RIP a la même, quel que soit le chemin.",
            "<b>2</b> est la <b>métrique</b> : 2 sauts, par R2 comme par R3. C'est elle qui dépend du chemin."],
          scene(S, c) {
            efface(S); S.halo('R1'); tracer3(S, VIA2, '#16a34a', .3); tracer3(S, VIA3, '#7c3aed', .3);
            if (c.choix === 0) centre(S, [['RIP : AD 120, pour toutes ses routes', VERT]]);
            if (c.choix === 1) sauts(S, true, true);
          },
          panneau: c => CLI_RIP + `<p class="m3-leg">Reconstitué à partir des diapos 36 et 39.${c.vus.size === 2 ? ' <b style="color:#157347">120</b> = AD · <b style="color:#2554c7">2</b> = métrique' : ''}</p>`,
          panneauTitre: 'Table de R1, si le protocole était RIP' }],
      texte: `Dans <code>[110/3]</code>, le second nombre, <b>3</b>, est la métrique : le coût du chemin. Le premier, <b>110</b>, est le même pour toutes les routes OSPF, quel que soit le chemin.`,
      q: { p: 'Que représente 110 ?', colonne: true, o: [
        ['Le coût du chemin en bande passante', false, "Le coût du chemin, c'est la métrique : le 3. 110 ne dépend pas du chemin."],
        ['Le temps écoulé depuis la dernière mise à jour', false, "Ce temps est écrit plus loin dans la ligne : 00:00:09."],
        ['La distance administrative (Administrative Distance, AD) d\'OSPF : la confiance que R1 accorde à cette source de routes', true, "Toute route apprise par OSPF a une AD de 110. Plus l'AD est faible, plus la source est jugée fiable. Elle va servir à l'étape suivante."]] },
      panneau: r => CLI + (r.repondu ? `<p class="m3-leg"><b style="color:#157347">110</b> = distance administrative · <b style="color:#2554c7">3</b> = métrique</p>` : ''),
      scene(S) { efface(S); S.halo('R1'); hypotheseGigabit(S); tracer3(S, VIA2, '#16a34a', .3); tracer3(S, VIA3, '#7c3aed', .3); } },

    { titre: 'Deux protocoles, deux métriques',
      cours: [
        { source: 'diapo 38',
          texte: `La métrique sert à comparer des routes apprises <b>par le même protocole</b>. Mais si R1 fait tourner deux protocoles en même temps ?`,
          faire: 'Compare les deux situations.',
          action: { bascule: ['Deux routes OSPF', 'Une route RIP, une route OSPF'] },
          apres: ["OSPF par R2 : coût 3. OSPF par R3 : coût plus élevé (lien lent). Même protocole, même façon de calculer : on compare, la plus faible gagne.",
            "RIP : 2 sauts. OSPF : coût 3. Ce ne sont pas les mêmes unités : 2 sauts ne sont pas « moins chers » qu'un coût OSPF de 3. Les métriques de protocoles différents <b>ne se comparent pas</b> directement."],
          scene(S, c) {
            efface(S); S.halo('R1');
            if (c.choix == null) return;
            tracer3(S, VIA2, '#16a34a', .4); tracer3(S, VIA3, '#7c3aed', .4);
            centre(S, c.choix === 0 ? [['OSPF par R2 : coût 3', VIOLET], ['OSPF par R3 : coût plus élevé', VIOLET]] : [['RIP : 2 sauts', JAUNE], ['OSPF : coût 3', VIOLET], ['2 sauts ou coût 3 : incomparables', ROUGE]]);
          },
          panneau: c => c.choix == null ? H.vide('Choisis une situation.') : routes(c.choix === 0 ? [['OSPF', '3', 'R2 (10.0.12.2)', OUI], ['OSPF', 'plus élevé', 'R3 (10.0.13.2)', NON]] : [['RIP', '2 sauts', '—', aTrouver('?')], ['OSPF', '3', '—', aTrouver('?')]]),
          panneauTitre: 'Routes de R1 vers 192.168.4.0/24' }],
      texte: `Une entreprise utilise d'habitude un seul protocole intérieur (Interior Gateway Protocol, IGP), souvent OSPF. Mais parfois deux tournent en même temps.<br>
        R1 apprend alors 192.168.4.0/24 deux fois : par <b>OSPF</b>, avec une métrique de <b>30</b>, et par <b>EIGRP</b>, avec une métrique de <b>33 280</b> (diapo 38).`,
      q: { p: 'R1 peut-il choisir en comparant 30 et 33 280 ?', colonne: true, o: [
        ['Oui : 30 est plus petit, la route OSPF gagne', false, "Les deux nombres ne sont pas dans la même unité : 30 n'est pas « moins cher » que 33 280."],
        ['Non : OSPF et EIGRP calculent leurs métriques de façons totalement différentes', true, "Comparer 30 « points OSPF » à 33 280 « points EIGRP », c'est comparer des kilomètres à des minutes. La métrique ne départage que des routes du même protocole."],
        ['Oui : il additionne les deux et partage le trafic', false, "Additionner des métriques de protocoles différents n'a pas de sens. Et le partage n'existe qu'entre routes du même protocole, à métrique égale."]] },
      panneau: r => routes([['OSPF', '30', '—', aTrouver('?')], ['EIGRP', '33 280', '—', aTrouver('?')]]),
      scene(S) { efface(S); S.halo('R1'); centre(S, [['OSPF : métrique 30', VIOLET], ['EIGRP : métrique 33 280', JAUNE]]); } },

    { titre: 'La distance administrative tranche',
      cours: [
        { source: 'diapo 39',
          texte: H.def('Distance administrative (Administrative Distance, AD) :', "pour départager des routes venues de <b>sources différentes</b>, le routeur compare leur AD. La plus faible gagne : c'est la source jugée la plus fiable.") +
            `Exemple : R1 apprend 192.168.4.0/24 par RIP et par OSPF. Le tableau du cours est à droite.`,
          faire: 'Compare les deux sources.',
          action: { bouton: 'Comparer les AD' },
          apres: `RIP : AD 120. OSPF : AD 110. 110 < 120 : <b>la route OSPF est installée</b>, la route RIP est écartée. On ne regarde même pas les métriques (2 sauts, coût 3).`,
          async scene(S, c) {
            efface(S); S.halo('R1');
            if (!c.anim && !c.fait) return centre(S, [['RIP : 2 sauts', JAUNE], ['OSPF : coût 3', VIOLET]]);
            if (c.anim) { const g = centre(S, [['RIP : AD 120', JAUNE], ['OSPF : AD 110', VIOLET]]); await S.pause(1000); g.remove(); }
            centre(S, [['RIP : AD 120, écartée', GRIS], ['OSPF : AD 110, installée', VERT]]);
          },
          panneau: c => routes([['RIP (AD 120)', '2 sauts', '—', c.fait ? NON : aTrouver('?')], ['OSPF (AD 110)', '3', '—', c.fait ? OUI : aTrouver('?')]]) + tabAD(c.fait ? [3, 4] : -1),
          panneauTitre: 'Routes de R1 vers 192.168.4.0/24' }],
      texte: `Pour départager des routes venues de <b>sources différentes</b>, le routeur utilise la <b>distance administrative</b> (AD) : la plus faible gagne, car elle désigne la source jugée la plus fiable. Le tableau du cours est à droite.`,
      q: { p: 'Quelle route vers 192.168.4.0/24 entre dans la table de R1 ?', o: [
        ['La route OSPF', false, "Ce n'est pas la métrique qui départage deux protocoles, c'est l'AD : OSPF 110, EIGRP 90."],
        ['La route EIGRP', true, "AD d'EIGRP : 90. AD d'OSPF : 110. 90 < 110 : la route EIGRP est installée, malgré sa grosse métrique."],
        ['Les deux', false, "Deux protocoles différents ne partagent pas le trafic : une seule source gagne, celle de plus faible AD."]] },
      panneau: r => routes([['OSPF (AD 110)', '30', '—', r.repondu ? NON : aTrouver('?')], ['EIGRP (AD 90)', '33 280', '—', r.repondu ? OUI : aTrouver('?')]]) + tabAD(r.repondu ? [2, 3] : -1),
      scene(S, r) {
        efface(S); S.halo('R1');
        centre(S, r.repondu ? [['OSPF : AD 110, écartée', GRIS], ['EIGRP : AD 90, installée', VERT]] : [['OSPF : métrique 30', VIOLET], ['EIGRP : métrique 33 280', JAUNE]]);
      } },

    { titre: 'Une route statique en plus', anim: true,
      cours: [
        { source: 'diapo 39',
          texte: `Une route <b>directement connectée</b> a l'AD la plus faible du tableau : 0. Exemple : pour R4, le LAN 192.168.4.0/24 est directement connecté. Un administrateur lui ajoute quand même une route statique vers ce LAN.`,
          faire: 'Clique sur R4 pour voir quelle route il garde.',
          action: { clic: 'R4' },
          apres: `Connectée : AD 0. Statique : AD 1. 0 < 1 : R4 garde <b>la route directement connectée</b>. Rien ne bat une route connectée ; juste derrière vient la route statique, qui bat toutes les routes apprises par un protocole.`,
          scene(S, c) {
            efface(S); S.halo('R4');
            if (c.fait) centre(S, [['connectée : AD 0, installée', VERT], ['statique : AD 1, écartée', GRIS]]);
          },
          panneau: c => tabAD(c.fait ? [0, 1] : -1), panneauTitre: 'Distance administrative (diapo 39)' }],
      texte: `L'administrateur ajoute en plus une <b>route statique</b> vers 192.168.4.0/24, par R3.`,
      q: { p: 'Quelle route est installée maintenant ?', o: [
        ['La route EIGRP reste', false, "Entre deux sources différentes, c'est l'AD qui tranche : statique 1, EIGRP 90."],
        ['La route statique', true, "AD d'une route statique : 1, plus faible que 90. Seule une route directement connectée (AD 0) ferait mieux.", 'R3'],
        ['La route OSPF revient', false, "OSPF (110) avait déjà perdu contre EIGRP (90) ; la route statique (1) bat les deux."]] },
      panneau: r => routes([['statique (AD 1)', '—', 'R3', r.repondu ? OUI : aTrouver('?')], ['EIGRP (AD 90)', '33 280', '—', r.repondu ? NON : aTrouver('?')], ['OSPF (AD 110)', '30', '—', NON]]) + tabAD(r.repondu ? 1 : -1),
      async scene(S, r) {
        efface(S); S.halo('R1');
        if (!r.repondu) { centre(S, [['statique : AD 1 ?', {}], ['EIGRP : AD 90, installée', VERT]]); return; }
        tracer3(S, VIA3, '#7c3aed', .5);
        centre(S, [['statique : AD 1, installée', VERT], ['EIGRP : AD 90, écartée', GRIS]]);
        await envois(S, [VIA3], r.anim);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: `Quand un routeur apprend plusieurs routes vers la même destination, il se pose deux questions, dans cet ordre.` +
        H.cle("sources différentes → la plus faible <b>distance administrative</b> gagne (connectée 0, statique 1, EIGRP 90, OSPF 110, RIP 120) ; même protocole → la plus faible <b>métrique</b> gagne, et à égalité les routes sont toutes installées, avec partage du trafic."),
      panneau: () => tabAD(-1),
      scene(S) { efface(S); S.halo('R1'); } }
  ]
});
})();
