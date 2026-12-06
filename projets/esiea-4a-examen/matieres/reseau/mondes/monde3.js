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
      texte: `Avec le <b>routage statique</b> (static routing), l'administrateur écrit chaque route à la main. C'est idéal pour un petit réseau sans chemin de secours.<br>
        Imagine que R1 ait des routes statiques qui passent par R2, et que la liaison R1–R2 tombe (la croix rouge).`,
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

    { titre: 'Qui calcule la table ?',
      texte: `Un routeur fait deux métiers. Le <b>plan de données</b> (data plane) : pour chaque paquet, il compare l'adresse de destination à sa table de routage et choisit la sortie. Le <b>plan de contrôle</b> (control plane) : il calcule cette table.`,
      q: { p: "Dans l'approche traditionnelle par routeur (traditional per-router control plane), qui calcule la table de R1 ?", colonne: true, o: [
        ["R1 lui-même : chaque routeur exécute l'algorithme de routage et échange des informations avec ses voisins", true, "L'algorithme est <b>distribué</b> : il tourne dans tous les routeurs, qui coopèrent. C'est ce que tu vas suivre dans ce niveau."],
        ['Un contrôleur distant, qui installe ensuite la table dans R1', false, "Ça, c'est l'autre approche, les réseaux définis par logiciel (SDN, diapo 6) : le calcul y est centralisé et les routeurs ne se parlent pas pour calculer les chemins."],
        ["L'administrateur, ligne par ligne", false, "C'est le routage statique de l'étape précédente, pas un plan de contrôle qui calcule."]] },
      panneau: r => r.repondu ? H.table(['Plan', 'Rôle'], [['contrôle', 'calcule la table de routage'], ['données', 'applique la table à chaque paquet']]) : H.vide('Réponds à la question.'),
      panneauTitre: 'Bon à savoir',
      scene(S, r) { efface(S); if (r.repondu) badges1(S, 'algorithme', VIOLET); } },

    { titre: '1. Les réseaux directement connectés',
      texte: `Le processus <b>à état de liens</b> (link-state) commence. Première étape : chaque routeur prend connaissance des réseaux auxquels il est <b>directement connecté</b>.`,
      q: { p: "Que sait R1 à ce moment-là, sans avoir parlé à personne ?", colonne: true, o: [
        ['Tous les réseaux du schéma, de 10.1 à 10.11', false, "Il ne voit que ses propres interfaces. 10.11.0.0/16, par exemple, est derrière R5 : R1 n'en sait rien."],
        ['Ses 4 réseaux directs (10.1, 10.2, 10.3 et 10.4.0.0/16), avec leur type et leur coût', true, "Il les connaît par ses interfaces configurées : adresse, type de réseau, coût. Rien au-delà. Ce sont ses <b>liens</b> (surlignés en jaune)."],
        ['Rien du tout', false, "Ses interfaces sont configurées (Fa0/0 = 10.1.0.1, par exemple) : il connaît au moins les réseaux qui y sont branchés."]] },
      panneau: r => r.repondu ? tLiensR1(false) : H.vide('Que connaît R1 ?'),
      scene(S, r) { efface(S); S.halo('R1'); if (r.repondu) surligne(S, LIENS_DE_R1, { couleur: '#facc15', ep: 13, op: .7 }); } },

    { titre: '2. Dire bonjour aux voisins', anim: true,
      texte: `Deuxième étape : chaque routeur envoie des paquets <b>Hello</b> sur ses liens pour détecter ses voisins. Deux routeurs à état de liens qui se découvrent forment une <b>contiguïté</b> (adjacency).`,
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
      texte: `Troisième étape : chaque routeur fabrique un <b>paquet à état de liens</b> (Link-State Packet, LSP).`,
      q: { p: 'Que met R1 dans son LSP ?', colonne: true, o: [
        ["Toute sa table de routage, avec les chemins vers tous les réseaux", false, "R1 ne connaît pas encore les autres réseaux. Et à état de liens, chacun ne décrit que ses propres liens : c'est la somme de tous les LSP qui donnera la carte."],
        ['La liste de tous les routeurs du réseau', false, "Il ne connaît que ses voisins, trouvés grâce aux Hello. R5, par exemple, lui est encore inconnu."],
        ["L'état de chacun de ses liens directs : voisin, type de réseau, réseau, coût", true, "Le LSP de R1 décrit ses 4 liens (panneau de droite). Rien de plus : c'est petit, et c'est tout ce qu'il sait de façon sûre."]] },
      panneau: r => r.repondu ? LSP_R1 : tLiensR1(true),
      scene(S, r) { efface(S); S.halo('R1'); if (r.repondu) lspR1(S); } },

    { titre: '4. L\'inondation', anim: true,
      texte: `Quatrième étape : chaque routeur <b>diffuse son LSP à tous ses voisins</b> (inondation, flooding), qui le recopient à leurs propres voisins, et ainsi de suite. Un LSP n'est envoyé qu'au démarrage du protocole, ou quand la topologie change (une liaison qui tombe, par exemple).`,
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
      texte: `Chaque routeur range tous les LSP reçus dans sa <b>base de données d'état de liens</b> (Link-State Database, LSDB). À partir d'elle, il dessine une carte complète de la topologie.`,
      q: { p: "Une fois l'inondation finie, comment est la LSDB de R4 comparée à celle de R1 ?", colonne: true, o: [
        ['Plus petite : R4 ne garde que les LSP de ses voisins', false, "Un LSP est relayé partout : R4 reçoit aussi celui de R2, qui n'est pas son voisin."],
        ["Différente : chacun n'a que son propre LSP", false, "C'est justement le but de l'inondation : faire circuler tous les LSP."],
        ['Identique : tous les routeurs ont reçu les mêmes LSP', true, "Les cinq routeurs ont la même LSDB, donc la même carte du réseau. Celle de R1 est à droite (diapo 15)."]] },
      panneau: r => r.repondu ? `<div class="m3-t">${H.table(['États de liens de', 'Connecté à', 'Réseau', 'Coût'], LSDB.map(l => [l[0] ? `<b>${l[0]}</b>` : '', l[1], `<code>${l[2]}</code>`, l[3]]))}</div>` : H.vide('R1 range les LSP reçus de R1, R2, R3, R4 et R5…'),
      scene(S, r) { efface(S); if (r.repondu) badges1(S, 'LSDB complète', VERT); else { reposLSP(S, ['R2', 'R3', 'R4', 'R5']); lspR1(S); } } },

    { titre: "5 (suite). L'arbre SPF de R1", anim: true,
      texte: `Avec sa carte, R1 lance l'algorithme <b>SPF</b> (Shortest Path First), c'est-à-dire <b>Dijkstra</b> : il additionne les coûts de chaque chemin, de lui-même jusqu'à chaque réseau, et garde le plus faible. Tous les protocoles à état de liens (OSPF, IS-IS) font ce calcul.`,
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
      texte: `Les meilleurs chemins trouvés par SPF entrent dans la <b>table de routage</b>, à côté des routes directement connectées (et des routes statiques, s'il y en a).`,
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
      texte: `Chaque routeur construit <b>sa propre</b> arborescence SPF, indépendamment des autres, en se mettant à la racine. Regardons R4 (diapo 9).`,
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
      texte: `N' = {u}. Pour chaque autre nœud v :<br><code>D(v) = c(u, v)</code> si v est voisin de u,<br><code>D(v) = ∞</code> sinon.`,
      q: { p: 'Que vaut D(y) au départ ?', o: [
        ['2, par x', false, "Le chemin u → x → y existe bien, mais l'algorithme ne le connaît pas encore : à l'initialisation, on ne regarde que les voisins directs de u."],
        ['∞', true, "y n'est pas voisin direct de u : aucun chemin connu pour l'instant. Ligne d'initialisation : v 2 – U, w 5 – U, x 1 – U, y ∞, z ∞."],
        ['1', false, "1 est le coût de la liaison u–x. Il n'y a pas de liaison u–y."]] },
      scene: scene2 },

    { titre: 'Tour 1 : choisir', texte: BOUCLE,
      q: { p: "Quel nœud entre dans N' ? Clique-le sur le graphe.", o: choix2([['v', 2], ['w', 5], ['x', 1], ['y', '∞'], ['z', '∞']], ['x'], {
        v: "D(v) = 2, mais x fait moins : D(x) = 1. On prend toujours le plus petit D hors de N'.",
        w: "5 est le plus grand coût connu. Et on va voir qu'il existe moins cher pour w.",
        x: "1 est le plus petit D hors de N'. Tout autre chemin vers x partirait d'un nœud qui coûte déjà au moins 2 : u → x est donc définitif. x entre dans N', avec p(x) = u.",
        y: "∞ veut dire : aucun chemin connu pour l'instant. Impossible de le rendre définitif.",
        z: "∞ veut dire : aucun chemin connu pour l'instant. Impossible de le rendre définitif." }) },
      scene: scene2 },

    { titre: 'Tour 1 : mettre à jour', texte: mettreAJour('x'),
      q: { p: 'Quelle est la ligne 1 du tableau ?', colonne: true, o: [
        ['v : 3 – X · w : 4 – X · y : 2 – X · z : ∞', false, "Pour v, on garde le minimum : min(2, 1 + 2) = 2. Le chemin direct u → v reste le meilleur."],
        ['v : 2 – U · w : 5 – U · y : 2 – X · z : ∞', false, "Pour w, par x : D(x) + c(x, w) = 1 + 3 = 4, moins que 5. On met à jour : 4 – X."],
        ['v : 2 – U · w : 4 – X · y : 2 – X · z : ∞', true, "v : min(2, 1 + 2) = 2, on garde u.<br>w : min(5, 1 + 3) = 4, passer par x est moins cher.<br>y : min(∞, 1 + 1) = 2.<br>z n'est pas voisin de x : il reste à ∞."]] },
      scene: scene2 },

    { titre: 'Tour 2 : choisir', texte: BOUCLE,
      q: { p: "Quel nœud entre dans N' ? Clique-le.", o: choix2([['v', 2], ['w', 4], ['y', 2], ['z', '∞']], ['v', 'y'], {
        v: "v et y sont à égalité, avec D = 2 : les deux choix sont justes. Le cours prend <b>y</b> d'abord ; on suit le cours pour garder le même tableau. y entre dans N', avec p(y) = x.",
        w: "4 > 2 : v et y passent avant w.",
        y: "v et y sont à égalité, avec D = 2 : les deux choix sont justes. Le cours prend <b>y</b> d'abord ; on suit le cours pour garder le même tableau. y entre dans N', avec p(y) = x.",
        z: "∞ : aucun chemin connu vers z pour l'instant." }) },
      scene: scene2 },

    { titre: 'Tour 2 : mettre à jour', texte: mettreAJour('y'),
      q: { p: 'Quelle est la ligne 2 du tableau ?', colonne: true, o: [
        ['v : 2 – U · w : 3 – Y · z : 4 – Y', true, "w : min(4, 2 + 1) = 3, par y.<br>z : min(∞, 2 + 2) = 4.<br>v n'est pas voisin de y : inchangé."],
        ['v : 2 – U · w : 4 – X · z : 4 – Y', false, "Pour w, par y : D(y) + c(y, w) = 2 + 1 = 3, moins que 4. On met à jour."],
        ['v : 2 – U · w : 3 – Y · z : 2 – Y', false, "2, c'est le coût de la seule liaison y–z. Il faut ajouter le chemin jusqu'à y : D(y) + c(y, z) = 2 + 2 = 4."]] },
      scene: scene2 },

    { titre: 'Tour 3 : choisir', texte: BOUCLE,
      q: { p: "Quel nœud entre dans N' ? Clique-le.", o: choix2([['v', 2], ['w', 3], ['z', 4]], ['v'], {
        v: "2 est le plus petit D hors de N'. v entre dans N', avec p(v) = u.",
        w: "3 > 2 : v passe d'abord.",
        z: "4 > 2 : v passe d'abord." }) },
      scene: scene2 },

    { titre: 'Tour 3 : mettre à jour', texte: mettreAJour('v'),
      q: { p: 'Quelle est la ligne 3 du tableau ?', colonne: true, o: [
        ['w : 5 – V · z : 4 – Y', false, "On garde le minimum : par v, 2 + 3 = 5, c'est plus cher que 3."],
        ['w : 3 – Y · z : 4 – Y (rien ne change)', true, "Le seul voisin de v hors de N' est w : min(3, 2 + 3) = min(3, 5) = 3. Le chemin par y reste le meilleur. u et x sont déjà dans N' : on ne les touche plus."],
        ['w : 3 – Y · z : 4 – Y · x : 4 – V', false, "x est déjà dans N' : son coût est définitif, on ne le met plus à jour."]] },
      scene: scene2 },

    { titre: 'Tour 4 : choisir', texte: BOUCLE,
      q: { p: "Quel nœud entre dans N' ? Clique-le.", o: choix2([['w', 3], ['z', 4]], ['w'], {
        w: "3 < 4. w entre dans N', avec p(w) = y.",
        z: "4 > 3 : w passe d'abord." }) },
      scene: scene2 },

    { titre: 'Tour 4 : mettre à jour', texte: mettreAJour('w'),
      q: { p: 'Quelle est la ligne 4 du tableau ?', colonne: true, o: [
        ['z : 5 – W', false, "5 est le coût de la seule liaison w–z. Il faut ajouter D(w) = 3 : 8, plus cher que 4."],
        ['z : 8 – W', false, "3 + 5 = 8 est plus cher que 4 : on garde 4 – Y."],
        ['z : 4 – Y (inchangé)', true, "min(4, 3 + 5) = min(4, 8) = 4 : passer par w coûterait 8."]] },
      scene: scene2 },

    { titre: 'Tour 5 : le dernier nœud',
      texte: `Il ne reste que <b>z</b> hors de N', avec D(z) = 4.`,
      q: { p: "Que fait l'algorithme maintenant ?", colonne: true, o: [
        ["z entre dans N' (D = 4, p = y) ; tous les nœuds sont dans N' : il s'arrête", true, "Ligne 11 de l'algorithme : répéter jusqu'à ce que tous les nœuds appartiennent à N'. Ligne 5 : N' = UXYVWZ.", 'z'],
        ['Il recommence depuis u pour vérifier', false, "Inutile : chaque nœud ajouté à N' a un coût définitif. Quand N' contient tous les nœuds, c'est fini."],
        ['Il met à jour les voisins de z', false, "Les voisins de z, w et y, sont déjà dans N' : il n'y a plus rien à mettre à jour."]] },
      scene: scene2 },

    { titre: "L'arbre des plus courts chemins", anim: true,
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
      texte: `Une <b>métrique</b> (metric) est la valeur qui mesure le coût total d'un chemin ; le meilleur chemin est celui de plus faible coût. Chaque protocole a la sienne : <b>RIP</b> compte les sauts, <b>OSPF</b> regarde la bande passante cumulée, <b>EIGRP</b> combine bande passante, délai, charge et fiabilité (diapo 31).`,
      q: { p: 'Avec RIP, la métrique est le nombre de sauts (hop count), les routeurs à franchir. Combien vaut-elle par chaque chemin ?', colonne: true, o: [
        ['2 par R2 et 4 par R3, à cause du lien lent', false, "RIP ne voit pas la vitesse des liens : il ne compte que les sauts. Deux de chaque côté."],
        ['2 par R2 et 3 par R3', false, "Compte les flèches : R1 → R3, puis R3 → R4. Deux sauts, comme par R2."],
        ['2 par R2 et 2 par R3 : égalité', true, "R1 → R2 → R4 : 2 sauts. R1 → R3 → R4 : 2 sauts aussi."]] },
      panneau: r => r.repondu ? routes([['RIP', '2 sauts', 'R2 (10.0.12.2)', aTrouver('?')], ['RIP', '2 sauts', 'R3 (10.0.13.2)', aTrouver('?')]]) : H.vide('Compte les sauts.'),
      scene(S, r) { efface(S); S.halo('R1'); if (r.repondu) { tracer3(S, VIA2, '#16a34a', .45); tracer3(S, VIA3, '#7c3aed', .45); sauts(S, true, true); } } },

    { titre: 'Égalité avec RIP', anim: true,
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
      texte: `Dans <code>[110/3]</code>, le second nombre, <b>3</b>, est la métrique : le coût du chemin. Le premier, <b>110</b>, est le même pour toutes les routes OSPF, quel que soit le chemin.`,
      q: { p: 'Que représente 110 ?', colonne: true, o: [
        ['Le coût du chemin en bande passante', false, "Le coût du chemin, c'est la métrique : le 3. 110 ne dépend pas du chemin."],
        ['Le temps écoulé depuis la dernière mise à jour', false, "Ce temps est écrit plus loin dans la ligne : 00:00:09."],
        ['La distance administrative (Administrative Distance, AD) d\'OSPF : la confiance que R1 accorde à cette source de routes', true, "Toute route apprise par OSPF a une AD de 110. Plus l'AD est faible, plus la source est jugée fiable. Elle va servir à l'étape suivante."]] },
      panneau: r => CLI + (r.repondu ? `<p class="m3-leg"><b style="color:#157347">110</b> = distance administrative · <b style="color:#2554c7">3</b> = métrique</p>` : ''),
      scene(S) { efface(S); S.halo('R1'); hypotheseGigabit(S); tracer3(S, VIA2, '#16a34a', .3); tracer3(S, VIA3, '#7c3aed', .3); } },

    { titre: 'Deux protocoles, deux métriques',
      texte: `Une entreprise utilise d'habitude un seul protocole intérieur (Interior Gateway Protocol, IGP), souvent OSPF. Mais parfois deux tournent en même temps.<br>
        R1 apprend alors 192.168.4.0/24 deux fois : par <b>OSPF</b>, avec une métrique de <b>30</b>, et par <b>EIGRP</b>, avec une métrique de <b>33 280</b> (diapo 38).`,
      q: { p: 'R1 peut-il choisir en comparant 30 et 33 280 ?', colonne: true, o: [
        ['Oui : 30 est plus petit, la route OSPF gagne', false, "Les deux nombres ne sont pas dans la même unité : 30 n'est pas « moins cher » que 33 280."],
        ['Non : OSPF et EIGRP calculent leurs métriques de façons totalement différentes', true, "Comparer 30 « points OSPF » à 33 280 « points EIGRP », c'est comparer des kilomètres à des minutes. La métrique ne départage que des routes du même protocole."],
        ['Oui : il additionne les deux et partage le trafic', false, "Additionner des métriques de protocoles différents n'a pas de sens. Et le partage n'existe qu'entre routes du même protocole, à métrique égale."]] },
      panneau: r => routes([['OSPF', '30', '—', aTrouver('?')], ['EIGRP', '33 280', '—', aTrouver('?')]]),
      scene(S) { efface(S); S.halo('R1'); centre(S, [['OSPF : métrique 30', VIOLET], ['EIGRP : métrique 33 280', JAUNE]]); } },

    { titre: 'La distance administrative tranche',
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
