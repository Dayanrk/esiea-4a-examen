/* Monde 1 · La Livraison — chapitre 1, partie 1 (rappels) : niveaux 1 à 4.
   Topologie et adresses du cours : chapitre 1, diapos 47-48 (PC-A … PC-D, S1, R1, S2). */
(() => {
const { D, H } = JEU;

/* ---- la topologie du cours, partagée par les niveaux du monde 1 ---- */
const N = {
  A:{x:85,y:105,nom:'PC-A',type:'pc',ip:'10.10.10.10',mac:'0001.C930.09B2',gw:'10.10.10.1'},
  B:{x:85,y:290,nom:'PC-B',type:'pc',ip:'10.10.10.20',mac:'0060.3ED9.772B',gw:'10.10.10.1'},
  S1:{x:260,y:200,nom:'S1',type:'sw'},
  R1:{x:450,y:200,nom:'R1',type:'rt'},
  S2:{x:640,y:200,nom:'S2',type:'sw'},
  C:{x:815,y:105,nom:'PC-C',type:'pc',ip:'20.20.20.10',mac:'0005.5E85.705C',gw:'20.20.20.1'},
  D:{x:815,y:290,nom:'PC-D',type:'pc',ip:'20.20.20.20',mac:'0060.3EC9.0D9D',gw:'20.20.20.1'}
};
const R1 = { g0:{ip:'10.10.10.1',mac:'00E0.B084.EC01'}, g1:{ip:'20.20.20.1',mac:'00E0.B084.EC02'} };
const ficheDe = (k) => {
  const n = N[k];
  if (k === 'R1') return `<b>R1 (routeur)</b><br>G0/0/0 · ${R1.g0.ip} · ${R1.g0.mac}<br>G0/0/1 · ${R1.g1.ip} · ${R1.g1.mac}`;
  if (n.type === 'sw') return `<b>${n.nom} (switch)</b><br>Il lit les adresses MAC, pas les IP.`;
  return `<b>${n.nom}</b><br>IP ${n.ip} /24 (masque 255.255.255.0)<br>Passerelle ${n.gw}<br>MAC ${n.mac}`;
};
function topologie(S, { droite = true } = {}) {
  S.zone(12, 14, 404, 372, '#e2f5e6', 'Réseau 10.10.10.0', '#166534');
  if (droite) S.zone(484, 14, 404, 372, '#efe9ff', 'Réseau 20.20.20.0', '#5b21b6');
  for (const [k, n] of Object.entries(N)) {
    if (!droite && ['S2', 'C', 'D'].includes(k)) continue;
    S.appareil(k, n.type, n.x, n.y, { nom: n.nom, sous: n.ip, fiche: ficheDe(k) });
  }
  const liens = [['A','S1'],['B','S1'],['S1','R1']].concat(droite ? [['R1','S2'],['S2','C'],['S2','D']] : []);
  liens.forEach(([a, b]) => S.lien(a, b));
  S.ajoute(S.fond.objets, D.txt(390, 186, 'G0/0/0', 'font-size="12" fill="#33415f"') + D.txt(336, 219, 'Fa0/3', 'font-size="12" fill="#33415f"') +
    (droite ? D.txt(512, 186, 'G0/0/1', 'font-size="12" fill="#33415f"') : ''));
}

const YEUX = '<circle cx="-7" cy="6" r="2.6" fill="#1b2440"/><circle cx="7" cy="6" r="2.6" fill="#1b2440"/><path d="M-4 11q4 3.5 8 0" fill="none" stroke="#1b2440" stroke-width="2" stroke-linecap="round"/>';
/* pastille ✓ / ✗ à côté d'un appareil */
const pastille = (S, k, ok) => { const [x, y] = S.p(k); return S.dessine(`<g transform="translate(${x + 50} ${y - 22})"><circle r="13" fill="${ok ? '#157347' : '#b42318'}"/><path d="${ok ? 'M-6 0l4 4 8-8' : 'M-5 -5l10 10M5 -5l-10 10'}" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>`); };
/* une trame part de « de », passe par le centre, puis se copie vers chaque destination en même temps */
async function diffuse(S, de, centre, vers, dessin, anim) {
  if (!anim) { vers.forEach(v => S.jeton(dessin, v)); return; }
  const j = S.jeton(dessin, de);
  if (de !== centre) await S.voyage(j, [de, centre]);
  j.remove();
  await Promise.all(vers.map(v => S.voyage(S.jeton(dessin, centre), [centre, v])));
}

/* =====================================================================
   Niveau 1 · Les enveloppes — réseau et composants, modèles OSI et TCP/IP, encapsulation, segment,
   paquet IPv4 (TTL, protocole), trame Ethernet (champs, tailles), couche physique, désencapsulation.
   Chapitre 1, diapos 5-10, 13, 17, 23-25. Chaque notion est enseignée (« Le cours ») avant sa question.
   ===================================================================== */
const note1 = t => `<p class="sous">${t}</p>`;
const COUCHES = [
  { id: 'app', nom: 'Application', osi: '7·6·5', c: '#f8b49c' },
  { id: 'tr', nom: 'Transport', osi: '4', c: '#dedd9b' },
  { id: 're', nom: 'Réseau', osi: '3', c: '#fbf3a0' },
  { id: 'li', nom: 'Liaison de données', osi: '2', c: '#fbe3c0' },
  { id: 'ph', nom: 'Physique', osi: '1', c: '#ffffff' }
];
/* les 7 couches OSI et leur rôle (diapo 9) */
const OSI = [
  ['7', 'Application', 'interface entre l\'humain et le réseau ; point d\'accès aux services et applications réseau', '#f8b49c'],
  ['6', 'Présentation', 'conversion, chiffrement et compression des données', '#f8b49c'],
  ['5', 'Session', 'communication de bout en bout ; gestion des sessions de communication', '#f8b49c'],
  ['4', 'Transport', 'connexion de bout en bout ; contrôle de flux ; segmentation et réassemblage des données', '#dedd9b'],
  ['3', 'Réseau', 'gestion des adresses IP ; routage : choisir le chemin le plus efficace pour les paquets', '#fbf3a0'],
  ['2', 'Liaison de données', 'transmission des trames grâce aux adresses MAC ; détection et correction des erreurs', '#fbe3c0'],
  ['1', 'Physique', 'encodage du signal, câblage, transmission des bits', '#ffffff']
];
const GET = 'GET /index.html HTTP/1.1';
const BITS = `<rect x="-62" y="-15" width="124" height="30" rx="9" fill="#1b2440"/>${D.txt(0, 5, '0 1 0 1 1 0 1', `font-size="15" font-weight="700" fill="#6dfc8f" ${D.MONO}`)}`;
function pile(S, cote, x0, titre, sous) {
  S.ajoute(S.fond.objets, D.txt(x0 + 100, 30, titre, 'font-size="17" font-weight="800" fill="#1b2440"') + D.txt(x0 + 100, 50, sous, `font-size="13" fill="#33415f" ${D.MONO}`));
  COUCHES.forEach((c, i) => {
    const y = 66 + i * 54;
    S.pose(`${cote}-${c.id}`, cote === 'A' ? x0 + 245 : x0 - 45, y + 23);
    S.ajoute(S.fond.objets, `<g data-k="${cote}-${c.id}"><rect class="halo" x="${x0 - 6}" y="${y - 6}" width="212" height="58" rx="14" fill="#ffd84d" opacity="0"/>
      <rect x="${x0}" y="${y}" width="200" height="46" rx="10" fill="${c.c}" stroke="#1b2440" stroke-width="1.5"/>
      ${D.txt(x0 + 18, y + 28, c.osi, 'font-size="12" fill="#55607a" font-weight="700"')}
      ${D.txt(x0 + 115, y + 29, c.nom, 'font-size="15" font-weight="800" fill="#1b2440"')}</g>`);
  });
}
/* la colonne OSI au milieu de la scène ; liens : bandes qui relient chaque couche TCP/IP à ses couches OSI */
const OY = i => 66 + i * 37.4;
function colonneOSI(S, { liens = false } = {}) {
  let h = D.txt(450, 52, 'Modèle OSI', 'font-size="14" font-weight="800" fill="#1b2440"');
  if (liens) [[0, 0, 2], [1, 3, 3], [2, 4, 4], [3, 5, 5], [4, 6, 6]].forEach(([t, a, b]) => {
    const y1 = 66 + t * 54, y2 = y1 + 46, o1 = OY(a), o2 = OY(b) + 32, c = COUCHES[t].c;
    h += `<path d="M350 ${y1}L385 ${o1}L385 ${o2}L350 ${y2}Z" fill="${c}" stroke="#1b2440" stroke-width="1.2"/>`
      + `<path d="M550 ${y1}L515 ${o1}L515 ${o2}L550 ${y2}Z" fill="${c}" stroke="#1b2440" stroke-width="1.2"/>`;
  });
  OSI.forEach(([n, nom, , c], i) => {
    const y = OY(i);
    h += `<g data-k="osi-${n}"><rect x="385" y="${y}" width="130" height="32" rx="7" fill="${c}" stroke="#1b2440" stroke-width="1.5"/>`
      + D.txt(396, y + 21, n, 'font-size="11.5" font-weight="800" fill="#55607a"') + D.txt(461, y + 21, nom, 'font-size="11.5" font-weight="800" fill="#1b2440"') + '</g>';
  });
  return S.dessine(`<g>${h}</g>`);
}
/* les composants d'un réseau (diapo 6), par-dessus les piles */
const IMPRIMANTE = '<rect x="-16" y="-30" width="32" height="18" fill="#fff" stroke="#3a4663" stroke-width="2"/><rect x="-28" y="-14" width="56" height="28" rx="6" fill="#3a4663"/><rect x="-16" y="6" width="32" height="16" fill="#fff" stroke="#3a4663" stroke-width="2"/><circle cx="18" cy="-4" r="3" fill="#6dfc8f"/>';
const NAVIGATEUR = '<rect x="-34" y="-26" width="68" height="50" rx="6" fill="#fff" stroke="#3a4663" stroke-width="2.5"/><path d="M-34 -14h68" stroke="#3a4663" stroke-width="2.5"/><g fill="#f87171"><circle cx="-26" cy="-20" r="2.5"/></g><circle cx="-18" cy="-20" r="2.5" fill="#fbbf24"/><circle cx="-10" cy="-20" r="2.5" fill="#34d399"/><path d="M-24 -4h48M-24 4h36M-24 12h42" stroke="#9aa6bd" stroke-width="3" stroke-linecap="round"/>';
function pieces(S) {
  const g = (x, y, s, d) => `<g transform="translate(${x} ${y}) scale(${s})">${d}</g>`;
  const t = (x, y, s, o = '') => D.txt(x, y, s, `font-size="13" font-weight="700" fill="#33415f" ${o}`);
  const ti = (x, y, s) => D.txt(x, y, s, 'font-size="15" font-weight="800" fill="#1b2440"');
  const boite = (x, w, c) => `<rect x="${x}" y="46" width="${w}" height="334" rx="16" fill="${c}"/>`;
  let h = '<rect x="12" y="8" width="876" height="384" rx="22" fill="#fff" stroke="#d6deee" stroke-width="2"/>'
    + D.txt(341, 34, 'Matériel (éléments physiques)', 'font-size="13" font-weight="800" fill="#55607a" letter-spacing="1"')
    + D.txt(778, 34, 'Logiciel (éléments abstraits)', 'font-size="13" font-weight="800" fill="#55607a" letter-spacing="1"');
  h += '<g data-k="term">' + boite(24, 206, '#e2f5e6') + ti(127, 74, 'Dispositifs terminaux')
    + g(80, 132, .85, D.pc) + t(80, 176, 'PC') + g(175, 132, .85, D.serveur) + t(175, 176, 'Serveur')
    + g(127, 262, 1, IMPRIMANTE) + t(127, 306, 'Imprimante') + '</g>';
  h += `<g data-k="inter">${boite(240, 206, '#e9f0ff')}${ti(343, 74, 'Dispositifs intermédiaires')}`
    + g(343, 126, .8, D.rt) + t(343, 170, 'Routeur') + g(343, 222, .8, D.sw) + t(343, 256, 'Switch') + g(343, 304, .8, D.hub) + t(343, 338, 'Hub') + '</g>';
  h += boite(456, 206, '#fff2df') + ti(559, 74, 'Médias');
  h += `<g data-k="guide"><rect x="466" y="86" width="186" height="148" rx="12" fill="#fff" opacity=".7"/>${t(559, 106, 'guidés', 'fill="#b45309"')}`
    + '<path d="M478 132h46" stroke="#1b2440" stroke-width="9" stroke-linecap="round"/><path d="M478 132h46" stroke="#b7a57a" stroke-width="3"/>' + t(534, 137, 'Câble coaxial', 'text-anchor="start"')
    + '<path d="M478 170q6 -8 11.5 0t11.5 0t11.5 0t11.5 0" fill="none" stroke="#2554c7" stroke-width="3"/><path d="M478 170q6 8 11.5 0t11.5 0t11.5 0t11.5 0" fill="none" stroke="#f59e0b" stroke-width="3"/>' + t(534, 175, 'Paires torsadées', 'text-anchor="start"')
    + '<path d="M478 208h46" stroke="#fde68a" stroke-width="7" stroke-linecap="round"/><path d="M478 208h46" stroke="#f97316" stroke-width="2"/>' + t(534, 213, 'Fibre optique', 'text-anchor="start"') + '</g>';
  h += `<g data-k="libre"><rect x="466" y="246" width="186" height="124" rx="12" fill="#fff" opacity=".7"/>${t(559, 266, 'non guidés', 'fill="#b45309"')}`
    + '<g transform="translate(559 326)" fill="none" stroke="#1b2440" stroke-width="4" stroke-linecap="round"><path d="M-30 -14a42 42 0 0 1 60 0"/><path d="M-19 -3a27 27 0 0 1 38 0"/><path d="M-8 8a12 12 0 0 1 16 0"/></g><circle cx="559" cy="340" r="4" fill="#1b2440"/>'
    + t(559, 362, 'Sans fil') + '</g>';
  h += '<g data-k="logi">' + boite(672, 210, '#f1eaff') + ti(777, 74, 'Services et applications')
    + g(777, 140, 1, NAVIGATEUR) + t(777, 186, 'Navigateur Web')
    + g(777, 258, .8, D.serveur) + t(777, 300, 'Serveur Web')
    + t(777, 338, 'messagerie, partage', 'font-weight="500"') + t(777, 356, 'de fichiers…', 'font-weight="500"') + '</g>';
  return S.dessine(`<g>${h}</g>`);
}
const E1 = {
  data: () => H.env('appli', 'Données', 'couche application', `<code>${GET}</code>`),
  segment: (m, x) => H.env('segment', 'Segment', 'couche 4 · transport', H.champ('Port source', '50000', m) + H.champ('Port destination', '80', m) + x),
  paquet: (m, x) => H.env('paquet', 'Paquet', 'couche 3 · réseau', H.champ('@IP source', '10.10.10.10', m) + H.champ('@IP destination', '10.10.10.20', m) + H.champ('TTL', '64', m) + H.champ('Protocole', '6 (TCP)', m) + x),
  trame: (m, x) => H.env('trame', 'Trame Ethernet', 'couche 2 · liaison', H.champ('Préambule + SFD', '8 octets', m) + H.champ('@MAC destination', '0060.3ED9.772B', m) + H.champ('@MAC source', '0001.C930.09B2', m) + H.champ('Type', 'IPv4', m) + x + H.champ('FCS (CRC)', '4 octets', m)),
  bits: () => `<div class="env" style="border-color:#1b2440;background:#1b2440;color:#6dfc8f"><b style="color:#fff">Bits <span style="color:#c9d3ea">couche 1 · physique</span></b><code style="font-size:13px;word-break:break-word">10101010 ×7 · 10101011 · 00000000 01100000 00111110 …</code><div style="color:#c9d3ea;font-size:13px">préambule · SFD · début de la MAC de destination (00-60-3E…)</div></div>`
};
function enveloppe1(niv, nouveau) {
  if (niv === 4) return E1.bits();
  const m = k => (k === nouveau ? 'new' : '');
  let h = E1.data();
  if (niv >= 1) h = E1.segment(m(1), h);
  if (niv >= 2) h = E1.paquet(m(2), h);
  if (niv >= 3) h = E1.trame(m(3), h);
  return h;
}
/* enveloppe à chaque étape : [avant la réponse, après] ; 0 données, 1 segment, 2 paquet, 3 trame, 4 bits */
const ENV1 = [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 1], [1, 2], [2, 2], [2, 3], [3, 3], [3, 4], [4, 4], [3, 2], [2, 1], [1, 0], [0, 0]];
const NIV1 = (i, a) => ENV1[i][a ? 1 : 0];
const JETON1 = n => n === 4 ? BITS : D.jeton(['data', 'segment', 'paquet', 'trame'][n]);
/* étape de descente (côté A) ou de remontée (côté B) : le jeton change d'enveloppe après la réponse */
const etage = (cote, couche) => async (S, r) => {
  S.halo(`${cote}-${couche}`);
  const j = S.jeton(JETON1(NIV1(r.i, r.repondu)), `${cote}-${couche}`, 0);
  if (r.anim) await S.apparait(j);
};
/* ---- « Le cours » interactif du niveau 1 : panneaux dessinés par-dessus les piles ---- */
const PANNEAU1 = '<rect x="12" y="8" width="876" height="384" rx="22" fill="#fff" stroke="#d6deee" stroke-width="2"/>';
const ENC1 = '#1b2440', VERT1 = '#157347', ROUGE1 = '#b42318', ROSE1 = '#be185d';
const coche1 = (x, y, ok = true) => `<g transform="translate(${x} ${y})"><circle r="12" fill="${ok ? VERT1 : ROUGE1}"/><path d="${ok ? 'M-6 0l4 4 8-8' : 'M-5 -5l10 10M5 -5l-10 10'}" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
const etiq1 = (x, y, t, c = ENC1, o = '') => { const w = String(t).replace(/<[^>]+>/g, '').length * 7.4 + 20; return `<g><rect x="${x - w / 2}" y="${y - 13}" width="${w}" height="26" rx="8" fill="#fff" stroke="${c}" stroke-width="2"/>${D.txt(x, y + 5, t, `font-size="13" font-weight="800" fill="${c}" ${o}`)}</g>`; };
/* jeton + étiquette dessous */
const jetonEtiq = (type, t, c = ENC1) => `${D.jeton(type)}<g transform="translate(0 40)">${etiq1(0, 0, t, c, D.MONO)}</g>`;
/* les familles du réseau (diapos 5-6) */
const FAM = { term: ['Dispositifs terminaux', 'le message y naît ou y arrive', 'PC, serveur, imprimante', 214, 62],
  inter: ['Dispositifs intermédiaires', 'ils relaient le message', 'routeur, switch, hub', 430, 62],
  guide: ['Médias guidés', 'le signal suit un câble', 'câble coaxial, paires torsadées, fibre optique', 636, 98],
  libre: ['Médias non guidés', 'sans fil : le signal passe dans l’air', 'Wi-Fi', 636, 258],
  logi: ['Logiciel', 'services et applications réseau', 'navigateur, serveur Web, messagerie', 866, 62] };
function famillesEx(S, c) { pieces(S); c.vus.forEach(k => S.dessine(coche1(FAM[k][3], FAM[k][4]))); }
/* la colonne OSI, couches vues cochées */
function osiEx(S, c) { colonneOSI(S); c.vus.forEach(k => S.dessine(coche1(372, OY(7 - +k.slice(4)) + 16))); }
const TCPIP = { app: ['7 Application, 6 Présentation, 5 Session', 'Données'], tr: ['4 Transport', 'Segment'], re: ['3 Réseau', 'Paquet'], li: ['2 Liaison de données', 'Trame'], ph: ['1 Physique', 'Bits'] };
function tcpipEx(S, c) { colonneOSI(S, { liens: true }); c.vus.forEach(k => S.halo(k)); }
function quatreCinq(S, c) {
  colonneOSI(S, { liens: true });
  if (c.choix === 0) S.dessine(`<rect x="144" y="222" width="212" height="112" rx="14" fill="none" stroke="${ROSE1}" stroke-width="3" stroke-dasharray="8 5"/>`
    + D.txt(138, 283, 'Accès réseau', `font-size="14" font-weight="800" fill="${ROSE1}" text-anchor="end"`) + D.txt(138, 202, 'Internet', `font-size="14" font-weight="800" fill="${ROSE1}" text-anchor="end"`));
  if (c.choix === 1) S.dessine(D.txt(138, 256, 'Liaison', `font-size="14" font-weight="800" fill="${ROSE1}" text-anchor="end"`) + D.txt(138, 310, 'Physique', `font-size="14" font-weight="800" fill="${ROSE1}" text-anchor="end"`));
}
/* PC-B déballe une trame (désencapsulation) */
async function deballeEx(S, c) {
  S.halo('B-li');
  if (!c.anim && !c.fait) return void S.jeton(D.jeton('trame'), 'B-li', 0);
  if (!c.anim) { S.halo('B-app'); return void S.jeton(D.jeton('data'), 'B-app', 0); }
  const j = S.jeton(D.jeton('trame'), 'B-li', 0);
  for (const [de, a, type] of [['B-li', 'B-re', 'paquet'], ['B-re', 'B-tr', 'segment'], ['B-tr', 'B-app', 'data']]) {
    await S.pause(350);
    await S.voyage(j, [de, a], { dy: 0, saut: 10, duree: 600 });
    j.innerHTML = D.jeton(type); S.halo(a);
  }
}
/* les applications et leurs ports */
function portsEx(S, c) {
  if (c.vus.has('A-app')) S.dessine(etiq1(95, 89, 'port 50000', '#0f766e'));
  if (c.vus.has('B-app')) S.dessine(etiq1(805, 89, 'port 80', '#0f766e'));
  c.vus.forEach(k => S.halo(k));
}
async function reponseEx(S, c) {
  S.halo('B-tr');
  const d = jetonEtiq('segment', '80 → 50000', '#6d28d9');
  if (!c.anim && !c.fait) return void S.jeton(d, 'B-tr', 0);
  const j = S.jeton(d, 'B-tr', 0);
  if (c.anim) await S.voyage(j, ['B-tr', 'A-tr'], { dy: 0, saut: 30, duree: 1300 }); else S.poser(j, 'A-tr', 0);
  S.halo('A-tr');
}
/* l'en-tête IPv4 (diapos 23-25) : quelques champs cliquables */
const CH4 = { ver: ['Version', '4 bits, 0100 : c’est un paquet IPv4'], ttl: ['Durée de vie (TTL)', '8 bits : limite la vie du paquet'],
  proto: ['Protocole', 'ce que transporte le paquet, par un numéro'], src: ['@IP source', '32 bits : l’expéditeur, toujours une adresse unicast'], dst: ['@IP destination', '32 bits : le destinataire'] };
function enteteIPv4(S, c) {
  const x0 = 130, u = 20, y0 = 60, h = 34;
  const champ = (b0, nb, row, t, k) => { const x = x0 + b0 * u, y = y0 + row * h, vu = k && c.vus.has(k);
    const r = `<rect class="cadre" x="${x}" y="${y}" width="${nb * u}" height="${h}" fill="${vu ? '#fbf3a0' : k ? '#fff' : '#f4f6fa'}" stroke="${k ? '#2554c7' : '#c4cde0'}" stroke-width="${k ? 2 : 1.2}"/>${D.txt(x + nb * u / 2, y + 22, t, `font-size="12.5" font-weight="${k ? 800 : 600}" fill="${k ? ENC1 : '#7b8494'}"`)}`;
    return k ? `<g data-k="${k}">${r}</g>` : r; };
  S.dessine(PANNEAU1 + D.txt(450, 42, 'En-tête d’un paquet IPv4 · clique sur les champs en bleu', `font-size="15" font-weight="800" fill="${ENC1}"`)
    + champ(0, 4, 0, 'Version', 'ver') + champ(4, 4, 0, 'Lg en-tête') + champ(8, 8, 0, 'Services diff. (DS)') + champ(16, 16, 0, 'Longueur totale')
    + champ(0, 16, 1, 'Identification') + champ(16, 3, 1, 'Ind.') + champ(19, 13, 1, 'Décalage de fragment')
    + champ(0, 8, 2, 'TTL', 'ttl') + champ(8, 8, 2, 'Protocole', 'proto') + champ(16, 16, 2, 'Somme de contrôle')
    + champ(0, 32, 3, '@IP source · 32 bits', 'src') + champ(0, 32, 4, '@IP destination · 32 bits', 'dst') + champ(0, 24, 5, 'Options') + champ(24, 8, 5, 'Remplissage'));
  if (c.dernier) S.dessine(etiq1(450, 290 + 50, `${CH4[c.dernier][0]} : ${CH4[c.dernier][1]}`, '#2554c7'));
}
const PROTOS = [['1', 'ICMP', 'messages de contrôle, comme ping'], ['6', 'TCP', 'transport fiable (le Web)'], ['17', 'UDP', 'transport rapide, sans connexion']];
function protoEx(S, c) {
  S.dessine(PANNEAU1 + D.txt(450, 50, 'Champ Protocole : que transporte le paquet ?', `font-size="16" font-weight="800" fill="${ENC1}"`));
  PROTOS.forEach(([n, nom], i) => S.dessine(etiq1(250 + i * 200, 110, `Protocole = ${n}`, c.choix === i ? ROSE1 : '#9aa6bd', D.MONO)));
  if (c.choix == null) return;
  const [n, nom, role] = PROTOS[c.choix];
  S.dessine(`<g transform="translate(450 215) scale(1.6)">${D.jeton('paquet')}</g>` + D.txt(450, 290, `${n} → ${nom}`, `font-size="26" font-weight="800" fill="${ROSE1}" ${D.MONO}`) + D.txt(450, 325, role, 'font-size="15" font-weight="700" fill="#33415f"'));
}
/* TTL : deux routeurs, puis une boucle */
const PC1G = '<g transform="translate(0 0)">' + D.pc + '</g>';
function cheminTTL() {
  let h = PANNEAU1 + '<path d="M110 220H790" stroke="#7c89a8" stroke-width="5"/>';
  [[110, 'pc', 'départ'], [330, 'rt', 'routeur 1'], [570, 'rt', 'routeur 2'], [790, 'pc', 'arrivée']].forEach(([x, t, n]) =>
    h += `<g transform="translate(${x} 220)">${D[t]}</g>` + D.txt(x, 272, n, 'font-size="14" font-weight="800" fill="#1b2440"'));
  return h;
}
const pqTTL = (ttl, c = '#2554c7') => `<g transform="scale(.8)">${D.jeton('paquet')}</g><g transform="translate(0 34)">${etiq1(0, 0, 'TTL ' + ttl, c, D.MONO)}</g>`;
async function ttlEx(S, c) {
  S.dessine(cheminTTL());
  if (!c.anim) return void S.jeton(pqTTL(c.fait ? 62 : 64), c.fait ? [790, 220] : [110, 220], -95);
  const j = S.jeton(pqTTL(64), [110, 220], -95);
  for (const [x, ttl] of [[330, 63], [570, 62], [790, 62]]) {
    await S.voyage(j, [[x - (x === 330 ? 220 : x === 570 ? 240 : 220), 220], [x, 220]], { dy: -95, duree: 800 });
    if (x !== 790) { j.innerHTML = pqTTL(ttl, '#be185d'); await S.pause(450); j.innerHTML = pqTTL(ttl); }
  }
}
const BOUCLE = [[450, 110], [640, 290], [260, 290]];
function decorBoucle() {
  let h = PANNEAU1 + `<path d="M450 110L640 290L260 290Z" fill="none" stroke="#7c89a8" stroke-width="5"/>`;
  BOUCLE.forEach(([x, y], i) => h += `<g transform="translate(${x} ${y})">${D.rt}</g>` + D.txt(x, y + 48, 'routeur ' + (i + 1), 'font-size="13" font-weight="800" fill="#1b2440"'));
  return h + D.txt(450, 372, 'une erreur de configuration : les routeurs se renvoient le paquet', 'font-size="14" font-weight="700" fill="#55607a"');
}
async function boucleEx(S, c) {
  S.dessine(decorBoucle());
  if (!c.anim) { if (c.fait) S.dessine(`<g transform="translate(450 110)">${coche1(60, -30, false)}</g>` + D.txt(450, 220, 'TTL 0 : paquet rejeté', `font-size="18" font-weight="800" fill="${ROUGE1}"`)); return void (c.fait || S.jeton(pqTTL(3), BOUCLE[0], -70)); }
  const j = S.jeton(pqTTL(3), BOUCLE[0], -70);
  for (const [i, ttl] of [[1, 2], [2, 1], [0, 0]]) {
    await S.voyage(j, [BOUCLE[(i + 2) % 3], BOUCLE[i]], { dy: -70, duree: 700 });
    j.innerHTML = pqTTL(ttl, ttl ? '#be185d' : ROUGE1); await S.pause(400);
  }
  j.remove();
  await S.apparait(S.dessine(`<g><g transform="translate(450 110)">${coche1(60, -30, false)}</g>${D.txt(450, 220, 'TTL 0 : paquet rejeté', `font-size="18" font-weight="800" fill="${ROUGE1}"`)}</g>`));
}
/* la trame Ethernet (diapos 12-13) : champs cliquables */
const CHT = [['pre', 'Préambule', '7 octets', 'des 0 et des 1 alternés (10101010) : le récepteur se synchronise', 112],
  ['sfd', 'SFD', '1 octet', '10101011 : « la trame commence »', 62], ['mac', '@MAC dest.', '6 octets', 'la carte qui doit recevoir', 120],
  ['mac', '@MAC source', '6 octets', 'la carte qui envoie', 120], ['type', 'Type', '2 octets', 'longueur des données, ou type du contenu (ici IPv4)', 76],
  ['data', 'Données', 'variable', 'le paquet', 190], ['fcs', 'FCS', '4 octets', 'contrôle de redondance cyclique (CRC) : le récepteur refait le calcul et le compare', 86]];
function trameEx(S, c) {
  S.dessine(PANNEAU1 + D.txt(450, 50, 'Une trame Ethernet (802.3) · clique sur chaque champ', `font-size="16" font-weight="800" fill="${ENC1}"`));
  let x = 450 - CHT.reduce((a, l) => a + l[4], 0) / 2;
  CHT.forEach(([k, nom, taille, , w]) => {
    const vu = c.vus.has(k);
    S.dessine(`<g data-k="${k}"><rect class="cadre" x="${x}" y="100" width="${w}" height="64" fill="${vu ? '#fbe3c0' : '#fff'}" stroke="#b45309" stroke-width="2"/>${D.txt(x + w / 2, 128, nom, 'font-size="13" font-weight="800" fill="#1b2440"')}${D.txt(x + w / 2, 150, taille, 'font-size="12" fill="#55607a"')}</g>`);
    x += w;
  });
  if (c.dernier) { const l = CHT.find(l => l[0] === c.dernier); S.dessine(D.txt(450, 230, `${l[1]} : ${l[3]}`, 'font-size="14.5" font-weight="700" fill="#33415f"')); }
}
/* la taille d'une trame : règle de 0 à 2000 octets */
const TAILLES = [[1000, 'acceptée', VERT1, ''], [30, 'abandonnée', ROUGE1, 'fragment de collision (trame avorton, runt)'], [2000, 'abandonnée', ROUGE1, 'trame jumbo (baby giant)']];
function tailleEx(S, c) {
  const X = n => 100 + n * .35;
  let h = PANNEAU1 + D.txt(450, 46, 'Taille d’une trame, préambule non compté', `font-size="16" font-weight="800" fill="${ENC1}"`)
    + `<rect x="${X(0)}" y="150" width="${X(64) - X(0)}" height="16" fill="#fde2e2"/><rect x="${X(64)}" y="150" width="${X(1518) - X(64)}" height="16" fill="#d9f2df"/><rect x="${X(1518)}" y="150" width="${X(2000) - X(1518)}" height="16" fill="#fde2e2"/>`;
  [[0, '0'], [64, '64'], [1518, '1518'], [2000, '2000 octets']].forEach(([n, t]) => h += `<path d="M${X(n)} 144V172" stroke="#1b2440" stroke-width="2"/>` + D.txt(X(n), 192, t, 'font-size="13" font-weight="800" fill="#1b2440"'));
  S.dessine(h);
  if (c.choix == null) return;
  const [n, verdict, coul, nom] = TAILLES[c.choix];
  S.dessine(`<rect x="${X(0)}" y="100" width="${Math.max(6, X(n) - X(0))}" height="30" rx="5" fill="#fbe3c0" stroke="#b45309" stroke-width="2"/>` + D.txt(X(n) + (n > 1500 ? -10 : 12), 121, `trame de ${n} octets`, `font-size="14" font-weight="800" fill="#b45309" text-anchor="${n > 1500 ? 'end' : 'start'}"`)
    + D.txt(450, 262, verdict, `font-size="26" font-weight="800" fill="${coul}"`) + (nom ? D.txt(450, 296, nom, `font-size="16" font-weight="700" fill="${coul}"`) : ''));
}
/* trois médias, toujours des bits */
const MEDIAS = [['câble en cuivre', 'courant électrique'], ['fibre optique', 'impulsions de lumière'], ['sans fil', 'ondes radio']];
function mediaEx(S, c) {
  let h = PANNEAU1 + D.txt(450, 46, 'La couche physique fait passer des bits', `font-size="16" font-weight="800" fill="${ENC1}"`)
    + `<g transform="translate(110 200)">${D.pc}</g><g transform="translate(790 200)">${D.pc}</g>`;
  const bits = [0, 1, 0, 1, 1, 0, 1];
  if (c.choix === 0) h += `<path d="M160 205H740" stroke="#b45309" stroke-width="6"/><path d="M180 205${bits.map((b, i) => `V${b ? 160 : 190}H${260 + i * 80}`).join('')}V205" fill="none" stroke="#2554c7" stroke-width="3"/>`;
  if (c.choix === 1) h += `<path d="M160 205H740" stroke="#fde68a" stroke-width="10"/>` + bits.map((b, i) => b ? `<circle cx="${220 + i * 80}" cy="205" r="11" fill="#f97316"/>` : `<circle cx="${220 + i * 80}" cy="205" r="7" fill="none" stroke="#9aa6bd" stroke-width="2"/>`).join('');
  if (c.choix === 2) h += [1, 2, 3, 4].map(r => `<path d="M${160 + r * 40} ${150} q40 55 0 110" fill="none" stroke="#2554c7" stroke-width="3" opacity="${1 - r * .18}"/>`).join('') + [1, 2, 3, 4].map(r => `<path d="M${740 - r * 40} 150 q-40 55 0 110" fill="none" stroke="#2554c7" stroke-width="3" opacity="${1 - r * .18}"/>`).join('');
  if (c.choix != null) h += D.txt(450, 300, bits.join(' '), `font-size="26" font-weight="800" fill="${ENC1}" ${D.MONO}`) + D.txt(450, 335, `${MEDIAS[c.choix][1]} : des 0 et des 1, rien d’autre`, 'font-size="15" font-weight="700" fill="#33415f"');
  S.dessine(h);
}
/* trois trames arrivent sur la carte de PC-A */
const DESTS = [['FFFF.FFFF.FFFF', 'acceptée : c’est une diffusion', true], ['0001.C930.09B2', 'acceptée : c’est sa propre MAC', true], ['0060.3ED9.772B', 'rejetée : c’est la MAC de PC-B', false]];
function carteEx(S, c) {
  S.halo('A-li');
  if (c.choix == null) return;
  const [mac, verdict, ok] = DESTS[c.choix];
  S.jeton(jetonEtiq('trame', '→ ' + mac, '#b45309'), [450, 236], 0);
  S.dessine(coche1(510, 222, ok) + D.txt(450, 318, verdict, `font-size="14" font-weight="800" fill="${ok ? VERT1 : ROUGE1}"`));
}
/* deux autres valeurs du champ Protocole chez PC-B */
const PROTO_B = [['1', 'ICMP', 'un message de contrôle (ping)'], ['17', 'UDP', 'UDP, dans la couche transport']];
function protoB(S, c) {
  S.halo('B-re');
  if (c.choix == null) return;
  const [n, nom, qui] = PROTO_B[c.choix];
  S.jeton(jetonEtiq('paquet', `Protocole : ${n}`, '#2554c7'), [450, 180], 0);
  S.dessine(D.txt(450, 268, `→ ${nom}`, `font-size="20" font-weight="800" fill="${ROSE1}"`));
}
/* la réponse de PC-B arrive chez PC-A : TCP choisit l'application */
async function portArrivee(S, c) {
  S.halo('A-tr');
  const d = jetonEtiq('segment', 'port destination 50000', '#6d28d9');
  if (!c.anim && !c.fait) return void S.jeton(d, [450, 143], 0);
  if (!c.anim) { S.halo('A-app'); S.dessine(etiq1(75, 89, 'navigateur', '#0f766e')); return void S.jeton(D.jeton('data'), 'A-app', 0); }
  const j = S.jeton(d, [450, 143], 0);
  await S.pause(500);
  await S.voyage(j, [[450, 143], 'A-tr'], { dy: 0, saut: 10, duree: 600 });
  j.innerHTML = D.jeton('data');
  await S.voyage(j, ['A-tr', 'A-app'], { dy: 0, saut: 10, duree: 600 });
  S.halo('A-app');
  await S.apparait(S.dessine(etiq1(75, 89, 'navigateur', '#0f766e')));
}

JEU.niveau('m1-n1', {
  panneauTitre: "Dans l'enveloppe",
  description: 'Les piles de couches de PC-A et de PC-B, reliées par un câble',
  astuce: 'Les barres sont les couches de chaque PC (numéros OSI à gauche). Lis « Le cours » avant de répondre. Flèches ← → pour avancer ou reculer.',
  init(S) {
    S.ajoute(S.fond.liens, `<path d="M250 328V364H650V328" fill="none" stroke="#2c4f8f" stroke-width="9" stroke-linejoin="round"/><path d="M250 328V364H650V328" fill="none" stroke="#7aa0e0" stroke-width="3" stroke-linejoin="round"/>`);
    pile(S, 'A', 150, 'PC-A · navigateur', '10.10.10.10 · 0001.C930.09B2');
    pile(S, 'B', 550, 'PC-B · serveur Web', '10.10.10.20 · 0060.3ED9.772B');
    S.pose('cabA', 330, 364); S.pose('cabB', 570, 364);
  },
  panneau(r) {
    const n = NIV1(r.i, r.repondu), nouveau = r.repondu && [5, 6, 8].includes(r.i) ? n : -1;
    let h = enveloppe1(n, nouveau);
    if (r.i >= 12 && r.i <= 14) h = `<p class="sous">PC-B a retiré : ${['la trame', 'la trame et l\'en-tête IP', 'la trame, l\'en-tête IP et l\'en-tête TCP'][r.i - 12 + (r.repondu ? 0 : -1)] || 'rien encore'}.</p>` + h;
    return h;
  },
  etapes: [
    { titre: 'La mission',
      texte: `PC-A (10.10.10.10, MAC 0001.C930.09B2) et PC-B (10.10.10.20, MAC 0060.3ED9.772B) sont sur le même réseau, celui du cours.
        Le <b>navigateur</b> de PC-A demande la page <code>/index.html</code> au <b>serveur Web</b> de PC-B.
        <p>Tu vas suivre cette requête : comment PC-A l'emballe, comment elle voyage, comment PC-B la déballe.
        À chaque étape, l'encadré <b>« Le cours »</b> t'apprend une notion, puis une question vérifie que tu l'as comprise.</p>`,
      scene(S) { S.halo('A-app'); S.jeton(D.jeton('data'), 'A-app', 0); } },
    { titre: 'Les pièces d\'un réseau', source: 'diapos 5-6',
      cours: [
        { texte: H.def('Réseau informatique :', 'un ensemble d’équipements communicants, appelés <b>hôtes</b> (hosts), qui échangent des données grâce à des <b>protocoles</b> de communication et à du matériel réseau.') + 'Il est fait de quatre familles d’éléments.',
          faire: 'Clique sur chaque famille.',
          action: { clic: ['term', 'inter', 'guide', 'libre', 'logi'] },
          apres: 'Le matériel : terminaux, intermédiaires et médias. Le logiciel : les services et applications.',
          scene: famillesEx,
          panneau: c => H.table(['Famille', 'Rôle', 'Exemples'], Object.entries(FAM).map(([k, [n, r, e]]) => c.vus.has(k) ? [`<b>${n}</b>`, r, e] : [n, '?', '?'])),
          panneauTitre: 'Ton carnet' }],
      texte: 'Avant de suivre la requête, voyons de quoi est fait un réseau.',
      q: { p: 'Le câble qui relie PC-A et PC-B, c\'est…', o: [
        ['Un média guidé', true, 'Le signal suit un support physique, le câble (par exemple des paires torsadées, le câble Ethernet). Le Wi-Fi, lui, serait un média non guidé.', 'guide'],
        ['Un dispositif intermédiaire', false, 'Un dispositif intermédiaire est un appareil qui relaie le message : switch, routeur, hub. Le câble est le support sur lequel le message voyage.', 'inter'],
        ['Un média non guidé', false, 'Non guidé veut dire sans fil : le signal se propage dans l\'air. Un câble, au contraire, guide le signal.', 'libre']] },
      scene(S) { pieces(S); } },
    { titre: 'Le modèle OSI', source: 'diapos 8-9',
      cours: [
        { texte: 'Pour organiser l’envoi, on découpe le travail en <b>couches</b> (layers) : chacune a un rôle et rend service à celle du dessus. Le modèle de référence, <b>OSI</b> (Open Systems Interconnection), compte 7 couches, numérotées de bas en haut.',
          faire: 'Clique sur chaque couche pour voir son rôle.',
          action: { clic: OSI.map(o => 'osi-' + o[0]) },
          apres: 'De bas en haut : Physique, Liaison, Réseau, Transport, Session, Présentation, Application.',
          scene: osiEx,
          panneau: c => H.table(['N°', 'Couche', 'Rôle'], OSI.map(([n, nom, role]) => c.vus.has('osi-' + n) ? [n, `<b>${nom}</b>`, role] : [n, nom, '?'])),
          panneauTitre: 'Ton carnet' }],
      texte: 'Le modèle OSI est dessiné au milieu de la scène.',
      q: { p: 'Avant l’envoi, la requête est chiffrée et compressée. Quelle couche OSI fait ce travail ? (tu peux cliquer dans la colonne)', o: [
        ['6 · Présentation', true, 'La couche Présentation met les données dans une forme que l\'autre machine comprendra (conversion), et peut les chiffrer et les compresser.', 'osi-6'],
        ['7 · Application', false, 'L\'Application est le point d\'accès de l\'utilisateur aux services réseau. La conversion, le chiffrement et la compression, c\'est la couche juste en dessous.', 'osi-7'],
        ['4 · Transport', false, 'Le Transport gère la connexion de bout en bout, le contrôle de flux et le découpage en segments, pas le chiffrement.', 'osi-4']] },
      scene(S) { colonneOSI(S); } },
    { titre: 'Le modèle TCP/IP', source: 'diapo 8',
      cours: [
        { texte: 'Internet n’utilise pas OSI tel quel, mais le modèle <b>TCP/IP</b>, plus compact. Les piles de PC-A et de PC-B sont en TCP/IP ; les bandes colorées relient chacune de leurs couches aux couches OSI. Le nom du message à chaque couche est le <b>PDU</b> (Protocol Data Unit).',
          faire: 'Clique sur chaque couche de PC-A.',
          action: { clic: ['A-app', 'A-tr', 'A-re', 'A-li', 'A-ph'] },
          apres: 'Une couche TCP/IP peut regrouper plusieurs couches OSI : l’Application de TCP/IP fait le travail des couches OSI 7, 6 et 5.',
          scene: tcpipEx,
          panneau: c => H.table(['TCP/IP', 'Couches OSI', 'PDU'], COUCHES.map(k => c.vus.has('A-' + k.id) ? [`<b>${k.nom}</b>`, ...TCPIP[k.id]] : [k.nom, '?', '?'])),
          panneauTitre: 'Ton carnet' },
        { texte: 'Combien de couches a TCP/IP ? Les sources ne comptent pas toutes pareil.',
          faire: 'Compare les deux façons de compter.',
          action: { bascule: ['4 couches', '5 couches'] },
          apres: ['Le modèle classique : Application, Transport, Internet, <b>Accès réseau</b> (qui regroupe liaison et physique).', 'Certaines sources, et ce jeu, coupent l’accès réseau en <b>liaison de données</b> et <b>physique</b>.'],
          scene: quatreCinq,
          panneau: c => H.table(['4 couches', '5 couches'], [['Application', 'Application'], ['Transport', 'Transport'], ['Internet', 'Réseau (Internet)'], ['Accès réseau', 'Liaison de données + Physique']]),
          panneauTitre: 'Ton carnet' }],
      texte: 'Les piles de PC-A et de PC-B sont dessinées en TCP/IP, reliées aux couches OSI.',
      q: { p: 'Dans TCP/IP, quelle couche se charge du chiffrement ?', o: [
        ['Application', true, 'TCP/IP n\'a pas de couche Présentation : sa couche Application fait le travail des couches OSI 7, 6 et 5, donc aussi le chiffrement.', 'A-app'],
        ['Transport', false, 'La couche Transport de TCP/IP correspond à la couche OSI 4 : connexion, contrôle de flux, segments. Le chiffrement vient de la couche OSI 6, regroupée dans l\'Application.', 'A-tr'],
        ['Aucune : TCP/IP ne chiffre pas', false, 'Le rôle de la couche Présentation n\'a pas disparu : c\'est la couche Application de TCP/IP qui s\'en charge.']] },
      scene(S) { colonneOSI(S, { liens: true }); } },
    { titre: 'L\'encapsulation', source: 'diapo 7',
      cours: [
        { texte: H.def('Encapsulation', '(encapsulation) : avant d’être envoyé, chaque message est emballé dans un format précis, comme une lettre dans une enveloppe. En descendant, <b>chaque couche ajoute son en-tête</b> (header) devant ce que lui donne la couche du dessus.')
            + H.def('Désencapsulation', '(decapsulation) : à l’arrivée, chaque couche lit son en-tête puis le retire, dans l’ordre inverse. Un message mal formaté n’est pas livré.'),
          faire: 'Regarde PC-B déballer un message qui arrive.',
          action: { bouton: 'Déballer' },
          apres: 'En montant, PC-B retire une enveloppe par couche : trame → paquet → segment → données. L’emballage, à l’envoi, suit le chemin inverse.',
          scene: deballeEx,
          panneau: c => c.fait ? H.table(['Couche de PC-B', 'Elle retire', 'Il reste'], [['Liaison', 'l’en-tête et la queue de la trame', 'un paquet'], ['Réseau', 'l’en-tête IP', 'un segment'], ['Transport', 'l’en-tête TCP', 'les données']]) : H.vide('Clique sur « Déballer ».'),
          panneauTitre: 'Chez PC-B' }],
      texte: 'La requête du navigateur est prête dans la couche Application de PC-A. Elle va maintenant descendre la pile.',
      q: { p: 'Dans quel ordre la requête de PC-A est-elle emballée ?', colonne: true, o: [
        ['Segment, puis paquet, puis trame, puis bits', true, 'On descend la pile : Transport (segment), Réseau (paquet), Liaison (trame), Physique (bits). Chaque enveloppe contient la précédente.'],
        ['Trame, puis paquet, puis segment', false, 'C\'est l\'ordre du déballage chez PC-B, qui remonte sa pile. À l\'envoi, on descend : la couche transport emballe en premier.'],
        ['Paquet, puis segment, puis trame', false, 'Le paquet (couche 3) contient le segment (couche 4) : le segment doit donc exister avant lui.']] },
      async scene(S, r) {
        S.halo('A-app'); S.jeton(D.jeton('data'), 'A-app', 0);
        if (!r.repondu) return;
        const noms = [['données', '#0f766e'], ['segment', '#6d28d9'], ['paquet', '#2554c7'], ['trame', '#b45309'], ['bits', '#1b2440']];
        const g = S.dessine(`<g>${D.fleche(134, 74, 134, 316, { couleur: '#1b2440', ep: 3 })}${D.fleche(766, 316, 766, 74, { couleur: '#1b2440', ep: 3, pointille: true })}`
          + noms.map(([n, c], i) => D.txt(122, 66 + i * 54 + 28, n, `font-size="14" font-weight="800" fill="${c}" text-anchor="end"`)
            + D.txt(778, 66 + i * 54 + 28, n, `font-size="14" font-weight="800" fill="${c}" text-anchor="start"`)).join('')
          + D.txt(134, 346, 'encapsulation', 'font-size="13" font-weight="800" fill="#1b2440"') + D.txt(766, 346, 'désencapsulation', 'font-size="13" font-weight="800" fill="#1b2440"') + '</g>');
        if (r.anim) await S.apparait(g, 700);
      } },
    { titre: 'Couche transport : le segment', source: 'diapo 9',
      cours: [
        { texte: 'Rôle de la couche transport : connexion <b>de bout en bout</b> (end to end), contrôle de flux, découpage des données en segments puis réassemblage.'
            + H.def('Numéro de port :', 'il désigne une <b>application</b> sur une machine.'),
          faire: 'Clique sur l’application de chaque PC.',
          action: { clic: ['A-app', 'B-app'] },
          apres: 'Le serveur Web attend toujours sur le port <b>80</b>. Le navigateur, lui, prend un port libre pour cette conversation : <b>50000</b>.',
          scene: portsEx,
          panneau: c => H.table(['Application', 'Port'], [['navigateur de PC-A', c.vus.has('A-app') ? '50000' : '?'], ['serveur Web de PC-B', c.vus.has('B-app') ? '80' : '?']]),
          panneauTitre: 'Ton carnet' },
        { texte: 'L’en-tête du segment porte le <b>port source</b> (l’application qui envoie) et le <b>port de destination</b> (celle qui doit recevoir). Exemple : la page que PC-B renverra plus tard. Le Web utilise le protocole de transport <b>TCP</b> (niveau 5).',
          faire: 'Regarde le segment de la réponse (port source → port de destination).',
          action: { bouton: 'Voir la réponse de PC-B' },
          apres: 'La réponse part du serveur Web : port source <b>80</b>, port de destination <b>50000</b>, le navigateur qui attend la page.',
          scene: reponseEx,
          panneau: c => H.env('segment', 'Segment de la réponse', 'de PC-B vers PC-A', H.champ('Port source', '80') + H.champ('Port destination', '50000')),
          panneauTitre: 'Ton carnet' }],
      texte: 'La requête descend à la couche transport. Elle devient un <b>segment</b> (segment).',
      q: { p: 'Quels ports la couche transport de PC-A écrit-elle sur le segment ?', colonne: true, o: [
        ['Port source 50000, port de destination 80', true, 'Le segment part du navigateur (50000) et va au serveur Web (80). PC-B saura ainsi à quelle application le donner, et où renvoyer la page.'],
        ['Port source 80, port de destination 50000', false, 'C\'est l\'inverse : 80 est le port du serveur Web, le destinataire. Cet ordre sera celui de la réponse de PC-B.'],
        ['Source 10.10.10.10, destination 10.10.10.20', false, 'Ce sont les adresses IP des machines : la couche réseau les écrit, juste en dessous.']] },
      scene: etage('A', 'tr') },
    { titre: 'Couche réseau : le paquet', source: 'diapos 9, 23-25',
      cours: [
        { texte: 'Rôle de la couche réseau : gérer les <b>adresses IP</b> et le <b>routage</b> (choisir le chemin le plus efficace). L’adresse IP désigne une <b>machine</b>, du départ à l’arrivée. Le segment est emballé dans un <b>paquet IPv4</b> (packet).',
          faire: 'Clique sur les cinq champs en bleu.',
          action: { clic: Object.keys(CH4) },
          apres: 'Les autres champs servent à identifier et vérifier le paquet (longueurs, somme de contrôle), à suivre un paquet découpé (identification, indicateurs, décalage), ou sont rarement utilisés (options).',
          scene: enteteIPv4,
          panneau: c => H.table(['Champ', 'Ce qu’il contient'], Object.entries(CH4).map(([k, [n, r]]) => c.vus.has(k) ? [`<b>${n}</b>`, r] : [n, '?']))
            + note1('Services différenciés (DS) : la priorité du paquet (ancien nom : Type of Service, ToS).'),
          panneauTitre: 'Ton carnet' },
        { texte: 'Le champ <b>Protocole</b> dit au destinataire à quel protocole du dessus donner le contenu, par un numéro.',
          faire: 'Regarde les trois valeurs du cours.',
          action: { bascule: PROTOS.map(p => p[1]) },
          apres: ['<b>1</b> = ICMP : messages de contrôle, comme ping.', '<b>6</b> = TCP.', '<b>17</b> = UDP.'],
          scene: protoEx,
          panneau: c => H.table(['Protocole', 'Numéro'], PROTOS.map(([n, nom], i) => [nom, c.vus.has(i) ? n : '?'])),
          panneauTitre: 'Ton carnet' }],
      texte: 'Le segment descend à la couche réseau, qui l\'emballe dans un <b>paquet IPv4</b> (packet).',
      q: { p: 'Que vaut le champ Protocole du paquet de PC-A ?', o: [
        ['6', true, 'Le paquet transporte un segment TCP, et TCP porte le numéro 6. À l\'arrivée, ce champ dira à PC-B de donner le contenu à TCP.'],
        ['80', false, '80 est un numéro de port, écrit dans le segment. Le champ Protocole désigne le protocole de transport, pas l\'application.'],
        ['17', false, '17 désigne UDP. Le Web utilise TCP.']] },
      scene: etage('A', 're') },
    { titre: 'La durée de vie (TTL)', source: 'diapo 24',
      cours: [
        { texte: H.def('TTL (Time To Live) :', 'l’expéditeur lui donne une valeur de départ. Chaque <b>routeur</b> qui traite le paquet lui retire 1.'),
          faire: 'Fais traverser deux routeurs à un paquet.',
          action: { bouton: 'Envoyer' },
          apres: 'Deux routeurs, deux fois −1 : 64 → 63 → 62. Les switchs, eux, ne touchent pas au TTL.',
          scene: ttlEx,
          panneau: c => H.table(['Où ?', 'TTL'], [['au départ', '64'], ['après le routeur 1', c.fait ? '63' : '?'], ['après le routeur 2', c.fait ? '62' : '?']]),
          panneauTitre: 'Ton carnet' },
        { texte: 'Pourquoi ce compte à rebours ? Si le TTL tombe à 0, le routeur <b>rejette</b> le paquet.',
          faire: 'Regarde un paquet pris dans une boucle.',
          action: { bouton: 'Lancer' },
          apres: 'TTL 3 → 2 → 1 → 0 : rejeté. Sans le TTL, un paquet pris dans une boucle tournerait sans fin.',
          scene: boucleEx,
          panneau: c => H.table(['Passage', 'TTL'], [['départ', '3'], ['routeur 2', c.fait ? '2' : '?'], ['routeur 3', c.fait ? '1' : '?'], ['routeur 1', c.fait ? '0 : rejeté' : '?']]),
          panneauTitre: 'Ton carnet' }],
      texte: 'Applique la règle du TTL à un autre trajet.',
      q: { p: 'Un paquet part avec un TTL de 64 et traverse 3 routeurs. Quel est son TTL à l\'arrivée ?', saisie: {
        reponses: ['61'], aide: 'un nombre', indice: 'Chaque routeur retire 1 au TTL.',
        ex: '64 − 3 = 61. Dans notre mission, PC-A et PC-B sont sur le même réseau : aucun routeur entre eux, le TTL arrive à 64.' } },
      scene: etage('A', 're') },
    { titre: 'Couche liaison : la trame', source: 'diapos 9, 12-13',
      cours: [
        { texte: 'Rôle de la couche liaison : faire passer la trame d’une interface à la suivante, directement reliée : la livraison <b>saut par saut</b> (hop by hop). Elle utilise les <b>adresses MAC</b> (Media Access Control) : 48 bits en 12 chiffres hexadécimaux, une par carte réseau. Le paquet est emballé dans une <b>trame Ethernet</b> (frame).',
          faire: 'Clique sur chaque champ de la trame.',
          action: { clic: ['pre', 'sfd', 'mac', 'type', 'data', 'fcs'] },
          apres: 'Avant les données : de quoi se synchroniser et savoir qui reçoit. Après : de quoi vérifier la trame.',
          scene: trameEx,
          panneau: c => H.table(['Champ', 'Taille', 'Rôle'], CHT.filter((l, i) => i !== 3).map(([k, n, t, r]) => c.vus.has(k) ? [`<b>${k === 'mac' ? '@MAC destination, @MAC source' : n}</b>`, t, r] : [k === 'mac' ? '@MAC dest., source' : n, t, '?'])),
          panneauTitre: 'Ton carnet' }],
      texte: 'Le paquet descend à la couche liaison de données, qui l\'emballe dans une <b>trame Ethernet</b> (frame), au format 802.3.',
      q: { p: 'À quoi sert la FCS, à la fin de la trame ?', colonne: true, o: [
        ['À détecter une trame abîmée pendant le voyage', true, 'Le récepteur refait le calcul du CRC : s\'il ne trouve pas la même valeur que la FCS, la trame a été corrompue en route.'],
        ['À dire au routeur quel chemin prendre', false, 'Le chemin se décide avec l\'adresse IP, à la couche réseau. La FCS est un contrôle d\'erreur.'],
        ['À synchroniser le récepteur', false, 'C\'est le rôle du préambule, au début de la trame. La FCS est à la fin.']] },
      scene: etage('A', 'li') },
    { titre: 'La taille d\'une trame', source: 'diapo 13',
      cours: [
        { texte: 'Une trame Ethernet fait de <b>64</b> à <b>1518 octets</b>, préambule non compté. Trop petite ou trop grande : le récepteur l’<b>abandonne</b>.',
          faire: 'Essaie trois tailles.',
          action: { bascule: TAILLES.map(t => t[0] + ' octets') },
          apres: ['Entre 64 et 1518 : la trame est acceptée.', 'Moins de 64 octets : un <b>fragment de collision</b> (trame avorton, runt), abandonné.', 'Plus de 1518 octets : une <b>trame jumbo</b> (baby giant), abandonnée.'],
          scene: tailleEx,
          panneau: c => H.table(['Taille', 'Verdict'], TAILLES.map(([n, v, , nom], i) => [n + ' octets', c.vus.has(i) ? v + (nom ? ' : ' + nom : '') : '?']))
            + note1('Champ Longueur / Type : une valeur inférieure à 1518 donne la longueur des données ; supérieure à 1536, le type du contenu.'),
          panneauTitre: 'Ton carnet' }],
      texte: 'Une trame abîmée arrive parfois très courte.',
      q: { p: 'Une trame de 40 octets arrive sur la carte de PC-B. Que se passe-t-il ?', colonne: true, o: [
        ['Elle est abandonnée : c\'est un fragment de collision', true, '40 octets, c\'est moins que le minimum de 64 : la carte abandonne la trame.'],
        ['Elle est acceptée, car seule la MAC de destination compte', false, 'La taille compte aussi : en dessous de 64 octets, la trame est abandonnée.'],
        ['Elle est acceptée, car elle fait moins de 1518 octets', false, '1518 est le maximum. Il faut aussi respecter le minimum, 64 octets.']] },
      scene: etage('A', 'li') },
    { titre: 'Couche physique : les bits', source: 'diapos 9-10',
      cours: [
        { texte: 'Rôle de la couche physique : <b>encodage du signal</b>, câblage, transmission des <b>bits</b> (0 et 1) sur le média.',
          faire: 'Regarde trois médias.',
          action: { bascule: MEDIAS.map(m => m[0]) },
          apres: ['Dans un câble en cuivre, des variations de courant électrique.', 'Dans une fibre, des impulsions de lumière.', 'Sans fil, des ondes radio. Dans les trois cas, des 0 et des 1 : le média ne sait pas ce qu’ils veulent dire.'],
          scene: mediaEx,
          panneau: c => H.table(['Média', 'Les bits deviennent…'], MEDIAS.map(([m, s], i) => [m, c.vus.has(i) ? s : '?'])),
          panneauTitre: 'Ton carnet' }],
      texte: 'La trame arrive à la couche physique.',
      q: { p: 'La couche physique lit-elle les adresses de la trame ?', colonne: true, o: [
        ['Non : elle transporte des 0 et des 1 sans comprendre le message', true, 'Câble, fibre ou sans fil : son rôle est de faire passer les bits d\'un point à un autre.'],
        ['Oui : elle lit la MAC de destination pour choisir le câble', false, 'Lire une adresse MAC, c\'est le travail de la couche 2. La couche 1 ne connaît que des bits.'],
        ['Oui : elle lit l\'IP pour savoir si le paquet est arrivé', false, 'L\'IP est lue par la couche réseau, deux étages au-dessus.']] },
      async scene(S, r) {
        S.halo('A-ph');
        if (!r.repondu) return void S.jeton(D.jeton('trame'), 'A-ph', 0);
        const j = S.jeton(BITS, 'cabA', 0); if (r.anim) await S.apparait(j);
      } },
    { titre: 'Le voyage', anim: true,
      texte: 'Les bits traversent le câble jusqu\'à la carte réseau de PC-B. Le préambule lui permet de se synchroniser ; le SFD lui annonce le début de la trame.',
      async scene(S, r) {
        S.halo('B-ph'); const j = S.jeton(BITS, 'cabA', 0);
        if (r.anim) await S.voyage(j, ['cabA', 'cabB'], { dy: 0, saut: 0, duree: 1600 }); else S.poser(j, 'cabB', 0);
      } },
    { titre: 'Chez PC-B : la couche liaison', source: 'diapo 17',
      cours: [
        { texte: 'Ce que fait un dispositif terminal d’une trame reçue : MAC de destination <b>FFFF.FFFF.FFFF</b> (diffusion, broadcast) : il l’accepte. Sa <b>propre MAC</b> : il l’accepte, retire l’en-tête et la queue de la trame et passe le paquet à la couche réseau. <b>Une autre MAC</b> : il la rejette.',
          faire: 'Envoie trois trames à la carte de PC-A (MAC 0001.C930.09B2).',
          action: { bascule: DESTS.map(d => d[0]) },
          apres: DESTS.map(d => d[1].replace(/^(\S+)/, '<b>$1</b>') + '.'),
          scene: carteEx,
          panneau: c => H.table(['MAC de destination', 'PC-A…'], DESTS.map(([m, v], i) => [`<code>${m}</code>`, c.vus.has(i) ? v.split(' :')[0] : '?'])),
          panneauTitre: 'Ton carnet' }],
      texte: 'PC-B remonte sa pile : c\'est la <b>désencapsulation</b>. Les bits sont redevenus une trame, et la couche liaison lit l\'@MAC de destination.',
      q: { p: 'La trame porte la MAC de destination 0060.3ED9.772B. Que fait PC-B ?', colonne: true, o: [
        ['Il l\'accepte et passe le paquet à la couche réseau', true, '0060.3ED9.772B est la MAC de sa propre carte (elle est écrite sous son nom) : la trame est pour lui.'],
        ['Il la rejette', false, 'Il ne rejette que les trames adressées à une autre MAC. Regarde la MAC de PC-B, sous son nom.'],
        ['Il l\'accepte, car un PC accepte toutes les trames', false, 'Non : une trame adressée à une autre carte est rejetée.']] },
      scene: etage('B', 'li') },
    { titre: 'Chez PC-B : la couche réseau',
      cours: [
        { source: 'diapo 25',
          texte: 'La couche réseau de PC-B vérifie l’@IP de destination, puis lit le champ <b>Protocole</b> pour savoir à quel protocole du dessus donner le contenu.',
          faire: 'Regarde deux autres valeurs que celle de la mission.',
          action: { bascule: PROTO_B.map(p => 'Protocole ' + p[0]) },
          apres: ['1 = ICMP : le contenu est un message de contrôle, comme un ping.', '17 = UDP : le contenu monte à UDP, dans la couche transport.'],
          scene: protoB,
          panneau: c => H.table(['Protocole', 'Le contenu va à…'], PROTO_B.map(([n, nom, q], i) => [n, c.vus.has(i) ? q : '?'])),
          panneauTitre: 'Ton carnet' }],
      texte: 'L\'@IP de destination est 10.10.10.20 : c\'est bien PC-B, le paquet est accepté. Reste à savoir à qui donner son contenu.',
      q: { p: 'Le champ Protocole vaut 6. À qui la couche réseau remet-elle le contenu ?', colonne: true, o: [
        ['À TCP, dans la couche transport', true, '6 = TCP (étape « Couche réseau : le paquet »). La couche réseau sait ainsi quel protocole du dessus attend le contenu ; 17 aurait voulu dire UDP.'],
        ['À l\'application qui écoute le port 6', false, 'Le champ Protocole n\'est pas un port : il désigne le protocole de transport.'],
        ['À la couche liaison, pour un nouveau saut', false, 'Le paquet est arrivé à destination : il monte, il ne redescend pas.']] },
      scene: etage('B', 're') },
    { titre: 'Chez PC-B : la couche transport',
      cours: [
        { source: 'diapo 9',
          texte: 'La couche transport lit le <b>port de destination</b> pour choisir l’application. Exemple : la page renvoyée par PC-B, quand elle arrivera chez PC-A.',
          faire: 'Fais monter la réponse chez PC-A.',
          action: { bouton: 'Faire monter' },
          apres: 'Port de destination 50000 : la page va au navigateur, et à lui seul.',
          scene: portArrivee,
          panneau: c => H.table(['Port de destination', 'Application'], [['50000', c.fait ? 'le navigateur de PC-A' : '?']]),
          panneauTitre: 'Ton carnet' }],
      texte: 'TCP lit les ports du segment.',
      q: { p: 'Le port de destination vaut 80. Qui reçoit la requête ?', colonne: true, o: [
        ['Le serveur Web de PC-B', true, 'Le port 80 est celui du serveur Web. Le port source, 50000, servira à renvoyer la page au navigateur de PC-A.'],
        ['Le navigateur de PC-A', false, 'Le navigateur est l\'expéditeur : son port, 50000, est le port source.'],
        ['Toutes les applications de PC-B', false, 'Le port sert justement à choisir une seule application parmi toutes celles de la machine.']] },
      async scene(S, r) {
        S.halo('B-tr');
        if (!r.repondu) return void S.jeton(D.jeton('segment'), 'B-tr', 0);
        const j = S.jeton(D.jeton('data'), 'B-tr', 0);
        if (r.anim) await S.voyage(j, ['B-tr', 'B-app'], { dy: 0, saut: 10, duree: 700 }); else S.poser(j, 'B-app', 0);
      } },
    { titre: 'Mission accomplie', fin: true,
      texte: `Le serveur Web lit <code>${GET}</code> : il peut préparer la page.`
        + H.cle('un réseau, ce sont des terminaux, des intermédiaires, des médias et des logiciels. OSI a 7 couches, TCP/IP 4 (ou 5). En descendant, chaque couche ajoute son en-tête : ports (segment), IP, TTL et protocole (paquet), MAC et FCS (trame), puis des bits. En montant, chaque couche lit et retire le sien, dans l\'ordre inverse.'),
      scene(S) { S.halo('B-app'); S.jeton(D.jeton('data'), 'B-app', 0); } }
  ]
});

/* =====================================================================
   Niveau 2 · Le switch apprend — hub, switch, table d'adresses MAC (diapos 11, 14-20)
   ===================================================================== */
const P2 = {
  A: { x: 130, y: 300, nom: 'PC-A', ip: '10.10.10.10', mac: 'aaaa.aaaa.aaaa', port: 1 },
  B: { x: 770, y: 300, nom: 'PC-B', ip: '10.10.10.20', mac: 'bbbb.bbbb.bbbb', port: 2 },
  C: { x: 270, y: 80, nom: 'PC-C', ip: '10.10.10.30', mac: 'cccc.cccc.cccc', port: 3 }
};
const L2 = { a: ['aaaa.aaaa.aaaa', '1'], b: ['bbbb.bbbb.bbbb', '2'], c: ['cccc.cccc.cccc', '3'] };
const centre2 = (S, sw, halo) => S.dessine(`<g transform="translate(450 240)">${halo ? '<ellipse cy="2" rx="64" ry="48" fill="#ffd84d" opacity=".55"/>' : ''}<ellipse cy="30" rx="42" ry="8" fill="#1b2440" opacity=".12"/>${sw ? D.sw : D.hub}${D.txt(0, 50, sw ? 'Switch' : 'Hub', 'font-size="17" font-weight="800" fill="#1b2440"')}</g>`);
/* l'état de chaque étape : boîtier, trame en cours, table */
const T2 = [
  { sw: 0, tr: ['bbbb.bbbb.bbbb', 'aaaa.aaaa.aaaa', 'Trame de PC-A pour PC-B', 1] },
  { sw: 0, tr: ['bbbb.bbbb.bbbb', 'aaaa.aaaa.aaaa', 'Trame de PC-A pour PC-B', 1] },
  { sw: 0, tr: ['bbbb.bbbb.bbbb', 'aaaa.aaaa.aaaa', 'Trame reçue par PC-C', 1] },
  { sw: 1, tr: ['bbbb.bbbb.bbbb', 'aaaa.aaaa.aaaa', 'Trame de PC-A pour PC-B', 1], t: a => a ? [L2.a] : [], nouv: 0 },
  { sw: 1, tr: ['bbbb.bbbb.bbbb', 'aaaa.aaaa.aaaa', 'Trame de PC-A pour PC-B', 1], t: () => [L2.a] },
  { sw: 1, tr: ['aaaa.aaaa.aaaa', 'bbbb.bbbb.bbbb', 'Réponse de PC-B', 2], t: a => a ? [L2.a, L2.b] : [L2.a], nouv: 1 },
  { sw: 1, tr: ['aaaa.aaaa.aaaa', 'bbbb.bbbb.bbbb', 'Réponse de PC-B', 2], t: () => [L2.a, L2.b] },
  { sw: 1, tr: ['FFFF.FFFF.FFFF', 'cccc.cccc.cccc', 'Diffusion de PC-C', 3], t: a => a ? [L2.a, L2.b, L2.c] : [L2.a, L2.b], nouv: 2 },
  { sw: 1, tr: ['cccc.cccc.cccc', 'aaaa.aaaa.aaaa', 'Trame de PC-A pour PC-C', 1], t: () => [L2.a, L2.b, L2.c], vu: 0 },
  { sw: 1, t: () => [L2.a, L2.b, L2.c] }
];
/* ---- « Le cours » du niveau 2 : un exemple à part, sur un switch neuf où PC-C parle le premier (diapos 11, 17-20) ---- */
function tableEx2(S, lignes, o = {}) {
  let h = `<rect x="590" y="28" width="280" height="${48 + Math.max(1, lignes.length) * 28}" rx="12" fill="#fff" stroke="#be185d" stroke-width="2"/>` + D.txt(730, 52, 'Table MAC de l’exemple', 'font-size="14" font-weight="800" fill="#be185d"');
  if (!lignes.length) h += D.txt(730, 84, 'vide', 'font-size="13" fill="#9aa6bd"');
  lignes.forEach(([mac, port], i) => {
    const y = 84 + i * 28;
    h += (i === o.nouv ? `<rect x="600" y="${y - 18}" width="260" height="26" rx="6" fill="#fde2ef"/>` : '')
      + D.txt(612, y, mac, `font-size="14" font-weight="800" fill="#1b2440" text-anchor="start" ${D.MONO}`) + D.txt(800, y, 'port ' + port, 'font-size="14" font-weight="800" fill="#1b2440"')
      + (i === o.minut ? D.txt(850, y + 1, '⟳', 'font-size="18" font-weight="800" fill="#157347"') : '');
  });
  return S.dessine(`<g>${h}</g>`);
}
const trEx2 = (dst, src, titre, port) => H.env('trame', titre, `entre par le port ${port}`, H.champ('@MAC destination', dst) + H.champ('@MAC source', src));
const tabEx2 = (lignes, o = {}) => '<p style="margin:12px 0 0"><b>Table de l’exemple</b></p>' + (lignes.length ? H.table(['@MAC', 'Port'], lignes.map(l => [`<code>${l[0]}</code>`, l[1]]), o) : H.vide('Vide : le switch vient de démarrer.'));
const jetonMac = mac => `${D.jeton('trame')}<g transform="translate(0 -38)"><rect x="-74" y="-13" width="148" height="24" rx="7" fill="#fff" stroke="#b45309" stroke-width="2"/>${D.txt(0, 4, '→ ' + mac, `font-size="12.5" font-weight="800" fill="#b45309" ${D.MONO}`)}</g>`;
const TRI2 = [['aaaa.aaaa.aaaa', 'Ni sa MAC ni la diffusion : PC-B la <b>rejette</b>.', false], ['FFFF.FFFF.FFFF', 'La diffusion : PC-B la <b>garde</b>.', true], ['bbbb.bbbb.bbbb', 'Sa propre MAC : PC-B la <b>garde</b> et passe le paquet à la couche réseau.', true]];
function deuxPhases(S, c) {
  centre2(S, 1, true);
  const lig = (y, nom, mac, on) => (on ? `<rect x="600" y="${y - 19}" width="260" height="28" rx="6" fill="#fde2ef"/>` : '') + D.txt(612, y, nom, 'font-size="13" font-weight="700" fill="#55607a" text-anchor="start"') + D.txt(850, y, mac, `font-size="14" font-weight="800" fill="#1b2440" text-anchor="end" ${D.MONO}`);
  S.dessine(`<g><rect x="590" y="28" width="280" height="112" rx="12" fill="#fff" stroke="#b45309" stroke-width="2"/>${D.txt(730, 52, 'La trame qui arrive', 'font-size="14" font-weight="800" fill="#b45309"')}`
    + lig(84, 'destination', 'bbbb.bbbb.bbbb', c.choix === 1) + lig(118, 'source', 'cccc.cccc.cccc', c.choix === 0) + '</g>');
  if (c.choix != null) S.dessine(D.bulle(450, 150, c.choix === 0 ? '1. apprentissage' : '2. transfert', { couleur: '#be185d', taille: 15 }));
}
async function apprendEx(S, c) {
  centre2(S, 1, true);
  if (!c.anim) { tableEx2(S, c.fait ? [L2.c] : [], { nouv: 0 }); return void S.jeton(D.jeton('trame'), c.fait ? 'X' : 'C'); }
  const t = tableEx2(S, []), j = S.jeton(D.jeton('trame'), 'C');
  await S.voyage(j, ['C', 'X']);
  t.remove(); await S.apparait(tableEx2(S, [L2.c], { nouv: 0 }), 500);
}
async function inondeEx(S, c) {
  centre2(S, 1, true); tableEx2(S, [L2.c]);
  if (!c.anim && !c.fait) return void S.jeton(D.jeton('trame'), 'X');
  await diffuse(S, 'X', 'X', ['A', 'B'], D.jeton('trame'), c.anim);
  pastille(S, 'A', false); pastille(S, 'B', true);
}
async function ordreEx(S, c) {
  centre2(S, 1, true);
  if (!c.anim) { tableEx2(S, c.fait ? [L2.c, L2.a] : [L2.c], { nouv: c.fait ? 1 : -1 }); return void S.jeton(D.jeton('trame'), c.fait ? 'C' : 'A'); }
  const t = tableEx2(S, [L2.c]), j = S.jeton(D.jeton('trame'), 'A');
  await S.voyage(j, ['A', 'X']);
  t.remove(); await S.apparait(tableEx2(S, [L2.c, L2.a], { nouv: 1 }), 500);
  await S.pause(500);
  await S.voyage(j, ['X', 'C']);
}
const CONNU = [['cccc.cccc.cccc', ['C'], 'dans la table'], ['dddd.dddd.dddd', ['A', 'C'], 'absente']];
async function connuEx(S, c) {
  centre2(S, 1, true); tableEx2(S, [L2.c, L2.a]); S.halo('B');
  if (c.choix == null) return void S.jeton(D.jeton('trame'), 'B');
  await diffuse(S, 'B', 'X', CONNU[c.choix][1], jetonMac(CONNU[c.choix][0]), c.anim);
}
async function diffEx(S, c) {
  centre2(S, 1, true); tableEx2(S, [L2.c, L2.a]); S.halo('A');
  if (!c.anim && !c.fait) return void S.jeton(jetonMac('FFFF.FFFF.FFFF'), 'A');
  await diffuse(S, 'A', 'X', ['B', 'C'], jetonMac('FFFF.FFFF.FFFF'), c.anim);
}
function minuterieEx(S, c) {
  centre2(S, 1, true); S.halo('C');
  if (c.choix == null) return void tableEx2(S, [L2.a]);
  S.jeton(D.jeton('trame'), 'X');
  if (c.choix === 0) tableEx2(S, [L2.a, L2.c], { nouv: 1 }); else tableEx2(S, [L2.a, L2.c], { minut: 1 });
}

JEU.niveau('m1-n2', {
  panneauTitre: 'Trame et table MAC',
  description: 'Trois PC reliés à un hub, puis à un switch',
  init(S) {
    S.pose('X', 450, 240);
    for (const [k, p] of Object.entries(P2)) {
      S.appareil(k, 'pc', p.x, p.y, { nom: p.nom, sous: p.ip, fiche: `<b>${p.nom}</b><br>IP ${p.ip} /24<br>MAC ${p.mac}<br>Branché sur le port ${p.port}` });
      S.lien(k, 'X');
      const x = 450 + .3 * (p.x - 450), y = 240 + .3 * (p.y - 240);
      S.ajoute(S.fond.objets, `<g><circle cx="${x}" cy="${y}" r="13" fill="#fff" stroke="#1b2440" stroke-width="2"/>${D.txt(x, y + 5, p.port, 'font-size="14" font-weight="800" fill="#1b2440"')}</g>`);
    }
  },
  panneau(r) {
    const e = T2[r.i], a = r.repondu;
    let h = e.tr ? H.env('trame', e.tr[2], `entre par le port ${e.tr[3]}`, H.champ('@MAC destination', e.tr[0]) + H.champ('@MAC source', e.tr[1])) : '';
    if (!e.sw) return h + '<p style="margin-top:12px"><b>Le hub n\'a pas de table</b> : il ne lit aucune adresse.</p>';
    const lignes = e.t(a);
    h += '<p style="margin:12px 0 0"><b>Table d\'adresses MAC du switch</b></p>';
    h += lignes.length ? H.table(['@MAC', 'Port'], lignes.map(l => [`<code>${l[0]}</code>`, l[1]]), { nouv: a ? e.nouv : undefined, vu: a ? e.vu : undefined }) : H.vide('Vide : le switch vient de démarrer.');
    if (r.i === 8 && a) h += '<p class="sous">Ligne de PC-A revue : minuterie relancée.</p>';
    return h;
  },
  etapes: [
    { titre: 'La mission',
      texte: `Trois PC sont reliés au même boîtier central : PC-A (10.10.10.10, MAC aaaa.aaaa.aaaa) sur le port 1, PC-B (10.10.10.20, MAC bbbb.bbbb.bbbb) sur le port 2, PC-C (10.10.10.30, MAC cccc.cccc.cccc) sur le port 3.
        <p>PC-A envoie une trame à PC-B. Pour l'instant, le boîtier est un <b>hub</b> (concentrateur) ; ensuite, ce sera un <b>switch</b> (commutateur).</p>`,
      scene(S) { centre2(S, 0); S.halo('A'); S.jeton(D.jeton('trame'), 'A'); } },
    { titre: 'Le hub',
      cours: [
        { source: 'diapo 11',
          texte: 'Le <b>hub</b> (concentrateur) est l’un des plus anciens appareils réseau : il relie plusieurs PC Ethernet sur un même réseau (4 à 16 ports, 10 à 100 Mbit/s). Il travaille à la couche 1 : il ne lit <b>aucune adresse</b>.',
          faire: 'Fais envoyer une trame de PC-C à PC-A.',
          action: { bouton: 'Envoyer' },
          apres: 'Le hub répète la trame sur tous ses ports sauf celui d’arrivée, sans pouvoir cibler ni exclure. PC-B la reçoit aussi, alors qu’elle n’est pas pour lui : un traitement inutile.',
          async scene(S, c) {
            centre2(S, 0, true);
            if (!c.anim && !c.fait) return void S.jeton(D.jeton('trame'), 'C');
            await diffuse(S, 'C', 'X', ['A', 'B'], D.jeton('trame'), c.anim);
          },
          panneau: () => trEx2('aaaa.aaaa.aaaa', 'cccc.cccc.cccc', 'Trame de PC-C pour PC-A', 3) + '<p style="margin-top:12px"><b>Le hub n’a pas de table</b> : il ne lit aucune adresse.</p>' }],
      texte: 'Retour à la mission : PC-A envoie sa trame pour PC-B. Le boîtier est un hub.',
      q: { p: 'Le hub reçoit la trame sur le port 1. Où l\'envoie-t-il ?', colonne: true, o: [
        ['Sur tous les ports sauf le port 1 : vers PC-B et PC-C', true, 'Le hub ne lit aucune adresse : il répète le signal partout, sans pouvoir cibler ni exclure.'],
        ['Seulement vers PC-B', false, 'Pour viser PC-B, il faudrait lire l\'adresse MAC de destination. Un hub en est incapable.', 'B'],
        ['Nulle part : il attend que PC-B se manifeste', false, 'Un hub ne garde rien en mémoire : il retransmet aussitôt.']] },
      async scene(S, r) {
        centre2(S, 0, true);
        if (!r.repondu) return void S.jeton(D.jeton('trame'), 'A');
        await diffuse(S, 'A', 'X', ['B', 'C'], D.jeton('trame'), r.anim);
      } },
    { titre: 'Une trame qui n\'est pas pour moi',
      cours: [
        { source: 'diapo 17',
          texte: 'Rappel du niveau 1 : une carte réseau garde une trame adressée à <b>sa MAC</b> ou à la <b>diffusion</b>, et rejette les autres. Avec un hub, chaque PC fait ce tri.',
          faire: 'Envoie trois trames à PC-B (MAC bbbb.bbbb.bbbb).',
          action: { bascule: TRI2.map(t => 'vers ' + t[0]) },
          apres: TRI2.map(t => t[1]),
          scene(S, c) { centre2(S, 0); S.halo('B'); if (c.choix == null) return; S.jeton(jetonMac(TRI2[c.choix][0]), 'B'); pastille(S, 'B', TRI2[c.choix][2]); },
          panneau: c => H.table(['@MAC destination', 'PC-B…'], TRI2.map(([m, , ok], i) => [`<code>${m}</code>`, c.vus.has(i) ? (ok ? 'la garde' : 'la rejette') : '?'])),
          panneauTitre: 'Ton carnet' }],
      texte: 'PC-C reçoit aussi la trame. Sa carte réseau lit l\'@MAC de destination : bbbb.bbbb.bbbb.',
      q: { p: 'Que fait PC-C ?', o: [
        ['Il rejette la trame', true, 'La destination n\'est ni sa MAC (cccc.cccc.cccc) ni la diffusion : il la jette. Avec un hub, chaque PC fait ce tri pour rien.'],
        ['Il l\'accepte et lit le paquet', false, 'Il n\'accepte que les trames adressées à sa MAC ou à la diffusion (FFFF.FFFF.FFFF).'],
        ['Il la renvoie à PC-B', false, 'Un PC ne relaie pas les trames des autres.']] },
      scene(S, r) {
        centre2(S, 0); S.halo('C'); S.jeton(D.jeton('trame'), 'B');
        if (r.repondu) { pastille(S, 'C', false); pastille(S, 'B', true); } else S.jeton(D.jeton('trame'), 'C');
      } },
    { titre: 'Voici le switch',
      cours: [
        { source: 'diapo 18',
          texte: 'On remplace le hub par un <b>switch</b> (commutateur) : un appareil de couche 2, qui décide seulement avec les adresses MAC. Il tient une <b>table d’adresses MAC</b> (ou table CAM, Content Addressable Memory). Pour chaque trame, il fait deux choses, dans cet ordre.',
          faire: 'Regarde les deux étapes.',
          action: { bascule: ['Étape 1 : @MAC source', 'Étape 2 : @MAC destination'] },
          apres: ['Étape 1, <b>apprentissage</b> : avec l’@MAC <b>source</b>, le switch note derrière quel port se trouve l’expéditeur.', 'Étape 2, <b>transfert</b> : avec l’@MAC de <b>destination</b>, il cherche dans sa table le port où envoyer la trame.'],
          scene: deuxPhases,
          panneau: c => H.table(['Étape', 'Elle lit…', 'Pour…'], [['1. apprentissage', c.vus.has(0) ? '@MAC source' : '?', c.vus.has(0) ? 'remplir la table' : '?'], ['2. transfert', c.vus.has(1) ? '@MAC destination' : '?', c.vus.has(1) ? 'choisir le port' : '?']]),
          panneauTitre: 'Ton carnet' },
        { source: 'diapo 19',
          texte: 'Exemple, sur un autre switch qui vient de démarrer (table vide) : PC-C envoie une trame à PC-B. Elle entre par le port 3.',
          faire: 'Envoie la trame de PC-C.',
          action: { bouton: 'Envoyer' },
          apres: 'Le switch lit l’@MAC source et écrit <b>cccc.cccc.cccc → port 3</b> : PC-C est derrière le port 3. De PC-B, cette trame ne lui apprend rien.',
          scene: apprendEx,
          panneau: c => trEx2('bbbb.bbbb.bbbb', 'cccc.cccc.cccc', 'Trame de PC-C pour PC-B', 3) + tabEx2(c.fait ? [L2.c] : [], { nouv: 0 }),
          panneauTitre: 'L’exemple' }],
      texte: 'Retour à la mission : le vrai switch vient de démarrer, sa table est vide. PC-A renvoie sa trame pour PC-B ; elle entre par le port 1.',
      q: { p: 'La trame arrive sur le port 1. Quelle ligne le switch écrit-il dans sa table ?', colonne: true, o: [
        ['aaaa.aaaa.aaaa → port 1', true, 'L\'@MAC source dit qui est branché derrière le port 1 : PC-A. C\'est la phase d\'apprentissage.'],
        ['bbbb.bbbb.bbbb → port 2', false, 'Le switch ne sait pas encore où est PC-B : rien dans cette trame ne le lui dit. Il n\'apprend que de l\'@MAC source.'],
        ['10.10.10.10 → port 1', false, 'Un switch de couche 2 ne lit pas les adresses IP.']] },
      scene(S) { centre2(S, 1, true); S.jeton(D.jeton('trame'), 'X'); } },
    { titre: 'Destination inconnue',
      cours: [
        { source: 'diapo 20',
          texte: 'Suite de l’exemple : le switch cherche l’@MAC de destination, bbbb.bbbb.bbbb, dans sa table. Elle n’y est pas.',
          faire: 'Laisse le switch transférer la trame.',
          action: { bouton: 'Transférer' },
          apres: 'Destination inconnue : le switch envoie la trame sur <b>tous les ports sauf celui d’arrivée</b> (inondation, flooding), comme un hub, mais pour cette trame seulement. PC-A la rejette, PC-B la garde.',
          scene: inondeEx,
          panneau: () => trEx2('bbbb.bbbb.bbbb', 'cccc.cccc.cccc', 'Trame de PC-C pour PC-B', 3) + tabEx2([L2.c]),
          panneauTitre: 'L’exemple' }],
      texte: 'Le switch cherche maintenant l\'@MAC de destination, bbbb.bbbb.bbbb, dans sa table.',
      q: { p: 'bbbb.bbbb.bbbb n\'est pas dans la table. Où part la trame ?', colonne: true, o: [
        ['Sur tous les ports sauf le port 1', true, 'Destination inconnue : le switch inonde (flooding) comme un hub, pour cette trame-là seulement. PC-C la rejettera.'],
        ['Seulement sur le port 2', false, 'Le switch ne sait pas encore que PC-B est derrière le port 2.', 'B'],
        ['Nulle part : la trame est jetée', false, 'Le switch ne jette pas une trame parce qu\'il ne connaît pas la destination : il l\'envoie partout pour qu\'elle arrive.']] },
      async scene(S, r) {
        centre2(S, 1, true);
        if (!r.repondu) return void S.jeton(D.jeton('trame'), 'X');
        await diffuse(S, 'X', 'X', ['B', 'C'], D.jeton('trame'), r.anim);
        pastille(S, 'C', false);
      } },
    { titre: 'PC-B répond',
      cours: [
        { source: 'diapos 18-20',
          texte: 'Suite de l’exemple : PC-A envoie une trame à PC-C (@MAC source aaaa.aaaa.aaaa, destination cccc.cccc.cccc). Elle entre par le port 1.',
          faire: 'Envoie la trame de PC-A.',
          action: { bouton: 'Envoyer' },
          apres: 'D’abord la source : aaaa.aaaa.aaaa n’était pas dans la table, le switch l’<b>ajoute</b> avec le port 1. Ensuite la destination : cccc.cccc.cccc est sur le port 3.',
          scene: ordreEx,
          panneau: c => trEx2('cccc.cccc.cccc', 'aaaa.aaaa.aaaa', 'Trame de PC-A pour PC-C', 1) + tabEx2(c.fait ? [L2.c, L2.a] : [L2.c], { nouv: c.fait ? 1 : undefined }),
          panneauTitre: 'L’exemple' }],
      texte: 'PC-B renvoie une trame à PC-A : @MAC destination aaaa.aaaa.aaaa, @MAC source bbbb.bbbb.bbbb. Elle entre par le port 2.',
      q: { p: 'Que fait le switch en premier ?', colonne: true, o: [
        ['Il ajoute bbbb.bbbb.bbbb → port 2', true, 'Toujours la même règle : une @MAC source absente de la table y entre, avec le port d\'arrivée.'],
        ['Il efface la ligne de PC-A', false, 'Les lignes restent jusqu\'à l\'expiration de leur minuterie.'],
        ['Rien : il ne regarde que la destination', false, 'La source est analysée en premier : c\'est la phase d\'apprentissage.']] },
      async scene(S, r) {
        centre2(S, 1, r.repondu); S.halo('B');
        const j = S.jeton(D.jeton('trame'), 'B');
        if (r.anim) await S.voyage(j, ['B', 'X']); else if (r.repondu) S.poser(j, 'X');
      } },
    { titre: 'Destination connue',
      cours: [
        { source: 'diapo 20',
          texte: 'Pour une destination unicast, le switch cherche son port dans la table. Exemple : PC-B envoie deux trames, avec la table de l’exemple.',
          faire: 'Compare les deux cas.',
          action: { bascule: CONNU.map(k => 'vers ' + k[0]) },
          apres: ['Destination <b>dans la table</b> : la trame part sur le seul port indiqué, le 3. PC-A ne la voit même pas.', 'Destination <b>absente</b> (dddd.dddd.dddd, une carte que le switch n’a jamais vue) : tous les ports sauf celui d’arrivée.'],
          scene: connuEx,
          panneau: c => tabEx2([L2.c, L2.a]) + H.table(['Destination', 'Ports de sortie'], CONNU.map(([m, v], i) => [`<code>${m}</code>`, c.vus.has(i) ? (i ? 'tous sauf le 2' : 'le 3 seulement') : '?'])),
          panneauTitre: 'L’exemple' }],
      texte: 'Le switch cherche aaaa.aaaa.aaaa dans sa table. Tu peux aussi cliquer sur la bonne destination dans la scène.',
      q: { p: 'aaaa.aaaa.aaaa est dans la table, sur le port 1. Où part la trame ?', colonne: true, o: [
        ['Seulement sur le port 1, vers PC-A', true, 'Destination connue : la trame part sur le seul port indiqué. PC-C ne la voit même pas.', 'A'],
        ['Sur les ports 1 et 3', false, 'Le switch sait exactement où est PC-A : inutile d\'envoyer ailleurs.'],
        ['Sur tous les ports sauf le port 2', false, 'C\'est le comportement pour une destination inconnue. Celle-ci est connue.']] },
      async scene(S, r) {
        centre2(S, 1, true);
        const j = S.jeton(D.jeton('trame'), 'X');
        if (r.anim) await S.voyage(j, ['X', 'A']); else if (r.repondu) S.poser(j, 'A');
      } },
    { titre: 'Une diffusion',
      cours: [
        { source: 'diapo 20',
          texte: 'Une trame de <b>diffusion</b> (broadcast) a pour @MAC de destination FFFF.FFFF.FFFF : elle est pour tout le monde. FFFF.FFFF.FFFF n’est la MAC d’aucune carte : elle n’est jamais dans la table.',
          faire: 'Fais envoyer une diffusion par PC-A.',
          action: { bouton: 'Envoyer' },
          apres: 'Le switch reconnaît la diffusion et l’envoie sur <b>tous les ports sauf le port d’arrivée</b>, ici le 1.',
          scene: diffEx,
          panneau: () => trEx2('FFFF.FFFF.FFFF', 'aaaa.aaaa.aaaa', 'Diffusion de PC-A', 1) + tabEx2([L2.c, L2.a]),
          panneauTitre: 'L’exemple' }],
      texte: 'PC-C envoie une trame de diffusion (broadcast) : @MAC destination FFFF.FFFF.FFFF, par exemple une requête ARP (niveau 3). Elle entre par le port 3.',
      q: { p: 'Où le switch l\'envoie-t-il ?', colonne: true, o: [
        ['Sur tous les ports sauf le port 3', true, 'Une diffusion est pour tout le monde : le switch l\'envoie partout sauf au port d\'arrivée. Au passage, il apprend cccc.cccc.cccc → port 3.'],
        ['Nulle part : FFFF.FFFF.FFFF n\'est pas dans la table', false, 'FFFF.FFFF.FFFF n\'est la MAC d\'aucune carte : elle ne sera jamais dans la table. Le switch la reconnaît comme une diffusion.'],
        ['Seulement sur le port 3', false, 'Le port 3 est le port d\'arrivée : on ne renvoie jamais une trame à son expéditeur.', 'C']] },
      async scene(S, r) {
        centre2(S, 1, true); S.halo('C');
        if (!r.repondu) return void S.jeton(D.jeton('trame'), 'C');
        await diffuse(S, 'C', 'X', ['A', 'B'], D.jeton('trame'), r.anim);
      } },
    { titre: 'Une ligne déjà connue',
      cours: [
        { source: 'diapo 20',
          texte: 'Chaque ligne de la table a une <b>minuterie</b> : une ligne qu’on ne revoit plus finit par expirer. Quand une trame arrive, son @MAC source est traitée de deux façons. Exemple : une trame de PC-C, port 3.',
          faire: 'Compare les deux cas.',
          action: { bascule: ['cccc.cccc.cccc absente', 'cccc.cccc.cccc déjà là'] },
          apres: ['Absente : le switch l’<b>ajoute</b>, avec le numéro du port d’arrivée.', 'Déjà là : le switch <b>met à jour sa minuterie de rafraîchissement</b> (refresh timer) ⟳ : la ligne repart pour un tour.'],
          scene: minuterieEx,
          panneau: c => H.table(['@MAC source', 'Le switch…'], [['absente de la table', c.vus.has(0) ? 'ajoute la ligne' : '?'], ['déjà dans la table', c.vus.has(1) ? 'relance sa minuterie' : '?']]),
          panneauTitre: 'Ton carnet' }],
      texte: 'PC-A envoie maintenant une trame à PC-C. Elle entre par le port 1, avec l\'@MAC source aaaa.aaaa.aaaa.',
      q: { p: 'aaaa.aaaa.aaaa est déjà dans la table. Que fait le switch de cette ligne ?', colonne: true, o: [
        ['Il relance sa minuterie (refresh timer)', true, 'Chaque ligne a une durée de vie. La revoir prouve que PC-A est toujours là : la minuterie repart. Puis la trame part sur le port 3 seulement.'],
        ['Il ajoute une deuxième ligne pour PC-A', false, 'Une @MAC n\'a qu\'une ligne : le switch met à jour celle qui existe.'],
        ['Il l\'efface pour la réapprendre', false, 'Inutile : la ligne est juste. Il remet seulement sa minuterie à zéro.']] },
      async scene(S, r) {
        centre2(S, 1, true); S.halo('A');
        const j = S.jeton(D.jeton('trame'), 'A');
        if (r.anim) await S.voyage(j, ['A', 'X', 'C']); else if (r.repondu) S.poser(j, 'C');
      } },
    { titre: 'Mission accomplie', fin: true,
      texte: 'Le switch connaît maintenant les trois PC : chaque trame ne va plus qu\'où elle doit aller.' +
        H.cle('le hub répète tout partout (couche 1). Le switch apprend avec l\'@MAC <b>source</b> et transfère avec l\'@MAC de <b>destination</b>. Destination inconnue ou diffusion : tous les ports sauf celui d\'arrivée.'),
      scene(S) { centre2(S, 1, true); } }
  ]
});

/* =====================================================================
   Niveau 3 · Qui a cette IP ? — table ARP, requête et réponse ARP (diapos 50, 53-60)
   ===================================================================== */
const P3 = {
  A: { x: 150, y: 85, nom: 'PC-A', ip: '10.10.10.10', mac: 'aaaa.aaaa.aaaa', type: 'pc' },
  R: { x: 750, y: 85, nom: 'R', ip: '10.10.10.1', mac: '00E0.B084.EC01', type: 'rt' },
  B: { x: 150, y: 315, nom: 'PC-B', ip: '10.10.10.20', mac: 'bbbb.bbbb.bbbb', type: 'pc' },
  C: { x: 750, y: 315, nom: 'PC-C', ip: '10.10.10.30', mac: 'cccc.cccc.cccc', type: 'pc' }
};
const jARP = rep => `<rect x="-28" y="-18" width="56" height="38" rx="7" fill="#ffc477" stroke="#b45309" stroke-width="3"/><path d="M-25 -14L0 1 25 -14" fill="none" stroke="#b45309" stroke-width="2.5"/><rect x="4" y="-29" width="46" height="18" rx="4" fill="${rep ? '#157347' : '#9333ea'}"/>${D.txt(27, -16, rep ? 'ARP ✓' : 'ARP ?', 'font-size="11" font-weight="800" fill="#fff"')}` + YEUX;
const rouge = t => `<span style="color:#b42318">${t}</span>`;
const ARP = (titre, sous, ipS, macS, ipC, macC, m = '') => H.env('appli', titre, sous, H.champ('@IPv4 source', ipS) + H.champ('@MAC source', macS) + H.champ('@IPv4 cible', ipC) + H.champ('@MAC cible', macC, m));
const PAQ3 = H.env('paquet', 'Paquet', 'en attente', H.champ('@IP source', '10.10.10.10') + H.champ('@IP destination', '10.10.10.30'));
/* ---- « Le cours » du niveau 3 : l'exemple de PC-B, qui cherche la MAC de PC-A (diapos 50, 53-60) ---- */
const LR3 = ['10.10.10.1', '00E0.B084.EC01'], LA3 = ['10.10.10.10', 'aaaa.aaaa.aaaa'], LB3 = ['10.10.10.20', 'bbbb.bbbb.bbbb'];
const tabARP3 = (nom, l, nouv) => `<p style="margin:0"><b>Table ARP de ${nom}</b></p>` + (l.length ? H.table(['@IPv4', '@MAC', 'TTL'], l.map(x => [`<code>${x[0]}</code>`, `<code>${x[1]}</code>`, '20 min']), { nouv }) : H.vide('Vide.'));
const REQB3 = ARP('Requête ARP de PC-B', '', '10.10.10.20', 'bbbb.bbbb.bbbb', '10.10.10.10', '0000.0000.0000');
const CAS3 = [['10.10.10.10', '10.10.10.10', 'A'], ['20.20.20.20', '10.10.10.1', 'R']];
function casEx3(S, c) {
  S.halo('B');
  if (c.choix == null) return;
  const [dst, cherche, k] = CAS3[c.choix];
  S.jeton(D.jeton('paquet'), 'B');
  S.bulle('B', `pour ${dst} : MAC de ${cherche} ?`, { dx: 175, dy: -45 });
  S.halo(k);
}
const CH3 = [['ips', '@IPv4 source', '10.10.10.20', 'l’IP de PC-B, qui demande'], ['macs', '@MAC source', 'bbbb.bbbb.bbbb', 'la MAC de PC-B'],
  ['ipc', '@IPv4 cible', '10.10.10.10', 'l’IP dont PC-B cherche la MAC'], ['macc', '@MAC cible', '0000.0000.0000', 'inconnue : c’est la question, on met des zéros']];
function requeteEx3(S, c) {
  S.halo('B');
  let h = `<rect x="270" y="18" width="360" height="156" rx="12" fill="#fff" stroke="#9333ea" stroke-width="2.5"/>` + D.txt(450, 40, 'Requête ARP de PC-B', 'font-size="15" font-weight="800" fill="#9333ea"');
  CH3.forEach(([k, nom, v], i) => {
    const y = 50 + i * 30, vu = c.vus.has(k);
    h += `<g data-k="${k}"><rect class="cadre" x="282" y="${y}" width="336" height="26" rx="6" fill="${vu ? '#f3e8ff' : '#fafafa'}" stroke="#c4b5fd" stroke-width="1.5"/>`
      + D.txt(294, y + 18, nom, 'font-size="13" font-weight="700" fill="#55607a" text-anchor="start"') + D.txt(606, y + 18, vu ? v : '?', `font-size="14" font-weight="800" fill="#1b2440" text-anchor="end" ${D.MONO}`) + '</g>';
  });
  S.dessine(`<g>${h}</g>`);
}
async function envoiB3(S, c) {
  S.halo('B');
  if (!c.anim && !c.fait) return void S.jeton(jARP(false), 'B');
  S.halo('X');
  await diffuse(S, 'B', 'X', ['A', 'C', 'R'], jARP(false), c.anim);
}
const QUI3 = { A: ['10.10.10.10', true], C: ['10.10.10.30', false], R: ['10.10.10.1', false] };
function compareEx3(S, c) {
  ['A', 'C', 'R'].forEach(k => { S.jeton(jARP(false), k); if (c.vus.has(k)) pastille(S, k, QUI3[k][1]); });
  if (c.vus.has('A')) S.bulle('A', '10.10.10.10, c’est moi', { dx: 150, dy: -10 });
}
async function apprendA3(S, c) {
  S.halo('A'); S.jeton(jARP(false), 'A');
  if (!c.anim && !c.fait) return;
  const b = S.bulle('A', 'je note PC-B', { dx: 140, dy: -10 });
  pastille(S, 'A', true);
  if (c.anim) await S.apparait(b, 500);
}
async function repondA3(S, c) {
  S.halo('A');
  const j = S.jeton(jARP(true), 'A');
  if (c.anim) await S.voyage(j, ['A', 'X', 'B']); else if (c.fait) S.poser(j, 'B');
}
async function loinEx3(S, c) {
  S.halo('B');
  if (!c.anim && !c.fait) return void S.jeton(jARP(false), 'B');
  await diffuse(S, 'B', 'X', ['A', 'C', 'R'], jARP(false), c.anim);
  pastille(S, 'R', false);
  const b = S.bulle('R', 'je ne la transmets pas', { dx: -150, dy: -10 });
  if (c.anim) await S.apparait(b, 500);
}

JEU.niveau('m1-n3', {
  panneauTitre: 'Tables ARP et messages',
  description: 'PC-A, PC-B, PC-C et le routeur R reliés à un switch',
  init(S) {
    S.appareil('X', 'sw', 450, 200, { nom: 'Switch', fiche: '<b>Switch</b><br>Il transfère les trames ; une diffusion part sur tous les ports sauf celui d\'arrivée.' });
    for (const [k, p] of Object.entries(P3)) {
      S.appareil(k, p.type, p.x, p.y, { nom: p.nom, sous: p.ip, fiche: `<b>${p.nom}${k === 'R' ? ' (routeur, passerelle)' : ''}</b><br>IP ${p.ip} /24<br>MAC ${p.mac}${k !== 'R' ? '<br>Passerelle 10.10.10.1' : ''}` });
      S.lien(k, 'X');
    }
  },
  panneau(r) {
    const i = r.i, a = r.repondu;
    const tA = i >= 8 || (i === 7 && a) ? [['10.10.10.30', 'cccc.cccc.cccc', '20 min']] : [];
    const tC = i >= 7 || (i === 6 && a) ? [['10.10.10.10', 'aaaa.aaaa.aaaa', '20 min']] : [];
    const tab = (nom, l, nv) => `<p style="margin:0"><b>Table ARP de ${nom}</b></p>` + (l.length ? H.table(['@IPv4', '@MAC', 'TTL'], l.map(x => [`<code>${x[0]}</code>`, `<code>${x[1]}</code>`, x[2]]), { nouv: nv ? 0 : undefined }) : H.vide('Vide.'));
    let msg;
    if (i <= 1) msg = H.env('trame', 'Trame', 'en préparation', H.champ('@MAC destination', rouge('inconnue')) + H.champ('@MAC source', 'aaaa.aaaa.aaaa') + PAQ3);
    else if (i === 2) msg = ARP('Requête ARP', 'à remplir', '10.10.10.10', 'aaaa.aaaa.aaaa', '10.10.10.30', a ? '0000.0000.0000' : rouge('?'), a ? 'new' : '');
    else if (i <= 6) msg = H.env('trame', 'Trame portant la requête', 'diffusion', H.champ('@MAC destination', i === 3 && !a ? rouge('?') : 'FFFF.FFFF.FFFF', i === 3 && a ? 'new' : '') + H.champ('@MAC source', 'aaaa.aaaa.aaaa') +
      ARP('Requête ARP', '', '10.10.10.10', 'aaaa.aaaa.aaaa', '10.10.10.30', '0000.0000.0000'));
    else if (i === 7) msg = H.env('trame', 'Trame portant la réponse', a ? 'unicast' : '', H.champ('@MAC destination', a ? 'aaaa.aaaa.aaaa' : rouge('?'), a ? 'new' : '') + H.champ('@MAC source', 'cccc.cccc.cccc') +
      ARP('Réponse ARP', '', '10.10.10.30', 'cccc.cccc.cccc', '10.10.10.10', 'aaaa.aaaa.aaaa'));
    else msg = H.env('trame', 'La trame du début', 'complète', H.champ('@MAC destination', 'cccc.cccc.cccc', i === 8 ? 'new' : '') + H.champ('@MAC source', 'aaaa.aaaa.aaaa') + PAQ3.replace('en attente', 'part enfin'));
    return tab('PC-A', tA, i === 7 && a) + tab('PC-C', tC, i === 6 && a) + msg;
  },
  etapes: [
    { titre: 'La mission',
      texte: `PC-A (10.10.10.10, MAC aaaa.aaaa.aaaa) veut envoyer un paquet à PC-C (10.10.10.30, MAC cccc.cccc.cccc). Ils sont sur le même réseau 10.10.10.0, avec PC-B et le routeur R (10.10.10.1), la passerelle.
        <p>PC-A connaît l'IP de PC-C (le DNS la lui a donnée, chapitre 2), mais pas sa MAC : impossible de remplir la trame. C'est le rôle d'<b>ARP</b> (Address Resolution Protocol).</p>`,
      scene(S) { S.halo('A'); S.jeton(D.jeton('paquet'), 'A'); S.bulle('A', 'MAC de 10.10.10.30 ?', { dx: 120, dy: -40 }); } },
    { titre: 'La table ARP',
      cours: [
        { source: 'diapos 52-54',
          texte: 'Pour remplir la trame, il faut l’@MAC de destination. Chaque appareil garde une <b>table ARP</b> (cache ARP) : des couples @IPv4 → @MAC, gardés environ 20 minutes. Exemple : PC-B, dont la table connaît déjà la passerelle R.',
          faire: 'Regarde ce que PC-B cherche dans sa table, selon la destination.',
          action: { bascule: ['vers 10.10.10.10 (local)', 'vers 20.20.20.20 (distant)'] },
          apres: ['Destination <b>locale</b> : PC-B cherche l’IP du destinataire lui-même, 10.10.10.10. Elle n’est pas dans sa table : il devra envoyer une <b>requête ARP</b>.', 'Destination <b>distante</b> : la trame ira à la passerelle. PC-B cherche donc l’IP de la passerelle, 10.10.10.1. Elle est dans sa table : il utilise 00E0.B084.EC01.'],
          scene: casEx3,
          panneau: c => tabARP3('PC-B', [LR3]) + H.table(['Destination', 'PC-B cherche…'], CAS3.map(([d, ch], i) => [`<code>${d}</code>`, c.vus.has(i) ? `<code>${ch}</code>` : '?'])),
          panneauTitre: 'L’exemple de PC-B' }],
      texte: 'Retour à la mission : PC-A veut écrire à PC-C (10.10.10.30). Sa table ARP est vide.',
      q: { p: 'PC-C est sur le réseau local. Quelle correspondance PC-A cherche-t-il dans sa table ?', colonne: true, o: [
        ['L\'IP de PC-C → la MAC de PC-C', true, 'Destination locale : il cherche directement 10.10.10.30. Sa table est vide : il met le paquet en mémoire tampon et prépare une requête ARP.', 'C'],
        ['L\'IP de la passerelle → la MAC de R', false, 'Ce serait le cas pour une destination sur un autre réseau. PC-C est sur le même réseau que PC-A.', 'R'],
        ['La MAC de PC-C → le port du switch', false, 'Ça, c\'est la table du switch (niveau 2). La table ARP associe des IP à des MAC.']] },
      scene(S) { S.halo('A'); S.jeton(D.jeton('paquet'), 'A'); } },
    { titre: 'Préparer la requête ARP',
      cours: [
        { source: 'diapos 55-56',
          texte: 'Suite de l’exemple : PC-B met son paquet en attente et prépare une <b>requête ARP</b>. Elle a quatre champs.',
          faire: 'Clique sur chaque champ de la requête.',
          action: { clic: CH3.map(x => x[0]) },
          apres: 'Les champs source décrivent celui qui demande, les champs cible celui qu’on cherche. La seule chose inconnue est la MAC cible.',
          scene: requeteEx3,
          panneau: c => H.table(['Champ', 'Valeur', 'Pourquoi'], CH3.map(([k, n, v, r]) => c.vus.has(k) ? [n, `<code>${v}</code>`, r] : [n, '?', '?'])),
          panneauTitre: 'L’exemple de PC-B' }],
      texte: 'PC-A prépare sa requête pour 10.10.10.30.',
      q: { p: 'Que vaut le champ @MAC cible de la requête ?', colonne: true, o: [
        ['0000.0000.0000 : elle est inconnue', true, 'C\'est justement ce que PC-A demande : il laisse le champ à zéro.'],
        ['cccc.cccc.cccc', false, 'PC-A ne la connaît pas : c\'est la question qu\'il pose !'],
        ['FFFF.FFFF.FFFF', false, 'Ça, c\'est l\'adresse de diffusion. Elle ira dans la TRAME qui porte la requête, pas dans la requête.']] },
      async scene(S, r) {
        S.halo('A');
        if (!r.repondu) return void S.jeton(D.jeton('paquet'), 'A');
        const j = S.jeton(jARP(false), 'A'); if (r.anim) await S.apparait(j);
      } },
    { titre: 'La trame qui porte la requête',
      cours: [
        { source: 'diapos 57-58',
          texte: 'La requête est emballée dans une trame Ethernet. Mais PC-B ne sait pas qui a 10.10.10.10 : il doit poser la question à <b>tout le réseau</b>.',
          faire: 'Envoie la requête de PC-B.',
          action: { bouton: 'Envoyer' },
          apres: 'La trame part en <b>diffusion</b> (broadcast) : le switch la copie sur tous ses ports sauf celui de PC-B. Dans la requête, la MAC cible reste 0000.0000.0000.',
          scene: envoiB3,
          panneau: c => H.env('trame', 'Trame de PC-B', c.fait ? 'diffusion' : '', H.champ('@MAC destination', c.fait ? 'FFFF.FFFF.FFFF' : rouge('?'), c.fait ? 'new' : '') + H.champ('@MAC source', 'bbbb.bbbb.bbbb') + REQB3),
          panneauTitre: 'L’exemple de PC-B' }],
      texte: 'PC-A emballe sa requête dans une trame Ethernet.',
      q: { p: 'Quelle @MAC de destination met-on sur cette trame ?', colonne: true, o: [
        ['FFFF.FFFF.FFFF : tout le réseau', true, 'PC-A ne sait pas qui a 10.10.10.30 : il demande à tout le monde, en diffusion (broadcast).'],
        ['0000.0000.0000', false, 'Ce zéro est dans la requête (MAC cible inconnue). Une trame adressée à 0000.0000.0000 n\'arriverait chez personne.'],
        ['cccc.cccc.cccc', false, 'Si PC-A la connaissait, il n\'aurait pas besoin d\'ARP.']] },
      scene(S, r) { S.halo('A'); S.jeton(jARP(false), 'A'); if (r.repondu) S.bulle('A', 'Qui a 10.10.10.30 ?', { dx: 130, dy: -40 }); } },
    { titre: 'La diffusion', anim: true,
      texte: 'Le switch voit FFFF.FFFF.FFFF : il envoie la trame sur tous ses ports, sauf celui de PC-A. PC-B, PC-C et R la reçoivent.',
      async scene(S, r) { S.halo('X'); await diffuse(S, 'A', 'X', ['B', 'C', 'R'], jARP(false), r.anim); } },
    { titre: 'Pas pour moi',
      cours: [
        { source: 'diapo 58',
          texte: 'Suite de l’exemple : PC-A, PC-C et R reçoivent la diffusion de PC-B. Chacun ouvre la trame et compare l’@IPv4 cible, 10.10.10.10, à sa propre IP.',
          faire: 'Clique sur PC-A, PC-C et R.',
          action: { clic: ['A', 'C', 'R'] },
          apres: 'Seul le propriétaire de l’IP cible, PC-A, répondra. Les autres se taisent : ARP n’a pas de réponse négative. Et R ne fait jamais passer une diffusion vers ses autres réseaux.',
          scene: compareEx3,
          panneau: c => H.table(['Appareil', 'Son IP', 'Il…'], Object.entries(QUI3).map(([k, [ip, ok]]) => [k === 'R' ? 'R' : 'PC-' + k, `<code>${ip}</code>`, c.vus.has(k) ? (ok ? 'va répondre' : 'jette la trame, sans répondre') : '?'])),
          panneauTitre: 'L’exemple de PC-B' }],
      texte: 'Chacun ouvre la trame (c\'est une diffusion), lit la requête et compare l\'@IPv4 cible, 10.10.10.30, à sa propre IP.',
      q: { p: 'Que font PC-B (10.10.10.20) et R (10.10.10.1) ?', colonne: true, o: [
        ['Ils rejettent la requête, sans répondre', true, 'Pas de correspondance : ils jettent la trame. Seul le propriétaire de l\'IP cible répond.'],
        ['Ils répondent « ce n\'est pas moi »', false, 'ARP ne prévoit pas de réponse négative : on se tait.'],
        ['R la transmet à ses autres réseaux', false, 'Un routeur ne transmet jamais une diffusion à ses autres interfaces : elle reste sur le réseau local.', 'R']] },
      scene(S, r) {
        S.jeton(jARP(false), 'C');
        if (r.repondu) { pastille(S, 'B', false); pastille(S, 'R', false); } else { S.jeton(jARP(false), 'B'); S.jeton(jARP(false), 'R'); }
      } },
    { titre: 'C\'est moi !',
      cours: [
        { source: 'diapo 59',
          texte: 'Suite de l’exemple : PC-A a trouvé sa propre IP dans la requête de PC-B. Avant de répondre, il lit les champs source.',
          faire: 'Fais lire la requête à PC-A.',
          action: { bouton: 'Lire la requête' },
          apres: 'La requête contient l’IP et la MAC de celui qui demande : PC-A note <b>10.10.10.20 → bbbb.bbbb.bbbb</b>. Il saura répondre à PC-B sans poser de question.',
          scene: apprendA3,
          panneau: c => tabARP3('PC-A', c.fait ? [LB3] : [], 0) + REQB3,
          panneauTitre: 'L’exemple de PC-B' }],
      texte: 'PC-C trouve sa propre IP dans la requête. Avant de répondre, il profite de ce qu\'il vient d\'apprendre.',
      q: { p: 'Quelle ligne PC-C ajoute-t-il à sa table ARP ?', colonne: true, o: [
        ['10.10.10.10 → aaaa.aaaa.aaaa (PC-A)', true, 'La requête contient l\'IP et la MAC de PC-A : PC-C les note. Il saura lui répondre sans poser de question.'],
        ['10.10.10.30 → cccc.cccc.cccc (lui-même)', false, 'Un appareil connaît sa propre MAC : inutile de la mettre dans sa table.'],
        ['Aucune : il répond seulement', false, 'Il note PC-A : il en a besoin tout de suite pour adresser sa réponse.']] },
      scene(S, r) { S.halo('C'); S.jeton(jARP(false), 'C'); pastille(S, 'C', true); if (r.repondu) S.bulle('C', '10.10.10.30, c\'est moi', { dx: -150, dy: -40 }); } },
    { titre: 'La réponse ARP',
      cours: [
        { source: 'diapos 59-60',
          texte: 'Suite de l’exemple : PC-A prépare sa <b>réponse ARP</b>, avec son IP et sa MAC en source.',
          faire: 'Envoie la réponse de PC-A.',
          action: { bouton: 'Répondre' },
          apres: 'PC-A connaît la MAC de PC-B depuis la requête : la réponse part en <b>unicast</b>, vers bbbb.bbbb.bbbb. Le switch l’envoie sur le seul port de PC-B : personne d’autre n’est dérangé.',
          scene: repondA3,
          panneau: () => H.env('trame', 'Trame de PC-A', 'unicast', H.champ('@MAC destination', 'bbbb.bbbb.bbbb') + H.champ('@MAC source', 'aaaa.aaaa.aaaa') + ARP('Réponse ARP de PC-A', '', '10.10.10.10', 'aaaa.aaaa.aaaa', '10.10.10.20', 'bbbb.bbbb.bbbb')),
          panneauTitre: 'L’exemple de PC-B' }],
      texte: 'PC-C prépare la réponse ARP : @IPv4 source 10.10.10.30, @MAC source cccc.cccc.cccc, cible PC-A.',
      q: { p: 'Comment la trame de réponse part-elle ?', colonne: true, o: [
        ['En unicast, vers aaaa.aaaa.aaaa', true, 'PC-C connaît maintenant la MAC de PC-A : inutile de déranger tout le réseau. Le switch l\'envoie sur le seul port de PC-A.', 'A'],
        ['En diffusion, vers FFFF.FFFF.FFFF', false, 'La diffusion servait à trouver un inconnu. PC-A n\'est plus un inconnu pour PC-C.'],
        ['Elle ne part pas : PC-A devinera', false, 'Sans réponse, PC-A ne pourrait jamais remplir sa trame.']] },
      async scene(S, r) {
        S.halo('C');
        const j = S.jeton(jARP(true), 'C');
        if (r.anim) await S.voyage(j, ['C', 'X', 'A']); else if (r.repondu) S.poser(j, 'A');
      } },
    { titre: 'Le paquet peut partir', anim: true,
      texte: 'PC-A ajoute 10.10.10.30 → cccc.cccc.cccc à sa table. Il reprend le paquet mis en attente, complète la trame et l\'envoie : cette fois en unicast, directement à PC-C.',
      async scene(S, r) {
        S.halo('A'); const j = S.jeton(D.jeton('trame'), 'A');
        if (r.anim) await S.voyage(j, ['A', 'X', 'C']); else S.poser(j, 'C');
      } },
    { titre: 'Et si c\'était loin ?',
      cours: [
        { source: 'diapos 53 et 58',
          texte: 'Et si PC-B demandait directement la MAC d’une machine d’un autre réseau, 20.20.20.20 ? Sa requête part en diffusion, comme toujours.',
          faire: 'Envoie cette requête.',
          action: { bouton: 'Envoyer' },
          apres: 'La diffusion s’arrête au routeur : 20.20.20.20 n’entend jamais la question, et personne ne répond. C’est pour ça qu’une destination distante passe par la passerelle (étape 2).',
          scene: loinEx3,
          panneau: () => H.env('trame', 'Trame de PC-B', 'diffusion', H.champ('@MAC destination', 'FFFF.FFFF.FFFF') + H.champ('@MAC source', 'bbbb.bbbb.bbbb') + ARP('Requête ARP', 'une erreur', '10.10.10.20', 'bbbb.bbbb.bbbb', '20.20.20.20', '0000.0000.0000')),
          panneauTitre: 'L’exemple de PC-B' }],
      texte: 'Dernière question avant de passer la frontière (niveau 4).',
      q: { p: 'PC-A veut maintenant écrire à 20.20.20.20, sur un autre réseau. De quelle IP demande-t-il la MAC ?', colonne: true, o: [
        ['10.10.10.1, la passerelle R', true, 'Destination distante : la trame va à la passerelle. PC-A cherche donc la MAC de R, et R s\'occupera de la suite.', 'R'],
        ['20.20.20.20, le destinataire', false, 'La requête ARP est une diffusion : elle ne traverse pas le routeur. Le destinataire ne l\'entendrait jamais.'],
        ['Aucune : il envoie la trame en diffusion', false, 'Une diffusion reste sur le réseau local : elle n\'irait jamais jusqu\'à 20.20.20.20.']] },
      scene(S) { S.halo('R'); } },
    { titre: 'Mission accomplie', fin: true,
      texte: 'PC-A et PC-C se connaissent : les prochaines trames partiront sans question, jusqu\'à l\'expiration des lignes.' +
        H.cle('la requête ARP part en <b>diffusion</b> (trame vers FFFF.FFFF.FFFF, MAC cible 0000.0000.0000). Seul le propriétaire de l\'IP répond, en <b>unicast</b>. Les deux tables ARP apprennent. Destination distante : on demande la MAC de la passerelle.'),
      scene(S) { S.jeton(D.jeton('trame'), 'C'); S.halo('A', 'C'); } }
  ]
});

/* =====================================================================
   Niveau 4 · Passer la frontière (exemple de référence pour l'API)
   ===================================================================== */
/* ---- « Le cours » du niveau 4 : passerelle, adresses de la trame, routage (chapitre 1, diapos 12, 16, 35-43).
   Exemples : PC-B → PC-C et PC-C → PC-B sur la topologie du cours ; le PC1 et le R1 du prof (diapos 39, 41). ---- */
const VIOLET4 = '#6d28d9', BLEU4 = '#2554c7', ORANGE4 = '#b45309', GRIS4 = '#55607a';
/* flèches le long d'un chemin de la topologie, raccourcies pour ne pas couvrir les appareils */
function fl4(S, chemin, couleur) {
  for (let i = 0; i + 1 < chemin.length; i++) {
    const [x1, y1] = S.p(chemin[i]), [x2, y2] = S.p(chemin[i + 1]), r = 50 / Math.hypot(x2 - x1, y2 - y1);
    S.dessine(D.fleche(x1 + (x2 - x1) * r, y1 + (y2 - y1) * r, x2 - (x2 - x1) * r, y2 - (y2 - y1) * r, { couleur, ep: 4 }));
  }
}
const carnet4 = (titre, lignes) => `<p style="margin:0 0 6px"><b>${titre}</b></p>` + (lignes.length ? lignes.map(([t, h]) => H.def(t, h)).join('') : H.vide('Rien pour l’instant.'));

/* étape « Emballer le paquet » */
const DEST4 = [
  ['À lui-même', 'ping 127.0.0.1 : la boucle locale (loopback), pour tester sa pile TCP/IP. Rien ne sort de la machine.'],
  ['Un hôte local', 'même adresse réseau (10.10.10.0) : pas besoin de routeur.'],
  ['Un hôte distant', 'adresses réseau différentes (10.10.10.0 → 20.20.20.0) : il faut un routeur, la passerelle par défaut.']];
function destEx4(S, c) {
  S.halo('B');
  if (c.choix === 0) {
    S.bulle('B', 'ping 127.0.0.1', { dy: -45, couleur: VERT1 });
    S.dessine(`<g transform="translate(140 262)"><circle r="16" fill="#fff" stroke="${VERT1}" stroke-width="2.5"/>${D.txt(0, 7, '↻', `font-size="21" font-weight="800" fill="${VERT1}"`)}</g>`);
  } else if (c.choix === 1) {
    S.halo('A'); fl4(S, ['B', 'S1', 'A'], VERT1);
    S.bulle('S1', 'même réseau : 10.10.10.0', { dy: -40, couleur: VERT1 });
  } else if (c.choix === 2) {
    S.halo('R1', 'C'); fl4(S, ['B', 'S1', 'R1', 'S2', 'C'], VIOLET4);
    S.bulle('R1', 'réseaux différents : un routeur', { couleur: VIOLET4 });
  }
}
function porteEx4(S, c) {
  S.halo('B');
  if (c.fait) { S.halo('R1'); S.bulle('R1', 'la porte : G0/0/0 · 10.10.10.1', { couleur: VERT1 }); }
}
/* la table de routage de PC1, diapo 39 (deux lignes sur onze) */
const PC1_4 = [['0.0.0.0', '0.0.0.0', '192.168.10.1', '192.168.10.10', '25'], ['192.168.10.0', '255.255.255.0', 'On-link', '192.168.10.10', '281']];
const COL4 = [58, 212, 380, 560, 760];
const pc41 = (x, y, nom, ip) => `<g transform="translate(${x} ${y}) scale(.7)">${D.pc}</g>` + D.txt(x, y + 32, nom, 'font-size="15" font-weight="800" fill="#1b2440"') + D.txt(x, y + 48, ip, `font-size="12.5" fill="#1b2440" ${D.MONO}`);
const rt41 = (x, y) => `<g transform="translate(${x} ${y}) scale(.7)">${D.rt}</g>`;
function hoteEx4(S, c) {
  let h = PANNEAU1 + D.txt(450, 36, 'L’exemple du prof (diapo 39) : PC1 dans le réseau 192.168.10.0/24', `font-size="14" font-weight="800" fill="${GRIS4}"`);
  h += `<path d="M180 105H330M410 105H560" stroke="#7c89a8" stroke-width="5" stroke-linecap="round"/>`;
  h += pc41(140, 100, 'PC1', '192.168.10.10') + `<g transform="translate(370 105) scale(.8)">${D.sw}</g>` + rt41(600, 105)
    + D.txt(600, 145, 'R1', 'font-size="15" font-weight="800" fill="#1b2440"') + D.txt(600, 162, '192.168.10.1', `font-size="12.5" fill="#1b2440" ${D.MONO}`);
  if (c.choix === 0) h += D.fleche(185, 88, 325, 88, { couleur: VERT1, ep: 4 });
  if (c.choix === 1) h += D.fleche(185, 88, 555, 88, { couleur: VIOLET4, ep: 4 });
  h += `<rect x="40" y="196" width="820" height="150" rx="12" fill="#1b2440"/>` + D.txt(58, 222, 'C:\\Users\\PC1> netstat -r', `font-size="14" font-weight="700" fill="#6dfc8f" text-anchor="start" ${D.MONO}`);
  ['Destination', 'Masque', 'Passerelle', 'Interface', 'Métrique'].forEach((t, i) => { h += D.txt(COL4[i], 256, t, `font-size="13" font-weight="700" fill="#9aa6bd" text-anchor="start"`); });
  PC1_4.forEach((l, j) => {
    const y = 288 + j * 34, vu = c.choix === (j === 0 ? 1 : 0);
    if (vu) h += `<rect x="48" y="${y - 20}" width="804" height="28" rx="6" fill="${j === 0 ? VIOLET4 : VERT1}"/>`;
    l.forEach((t, i) => { h += D.txt(COL4[i], y, t, `font-size="14" fill="#fff" text-anchor="start" ${D.MONO}`); });
  });
  S.dessine(`<g>${h}</g>`);
}
async function ipFinEx4(S, c) {
  S.halo('B');
  const j = S.jeton(D.jeton('paquet'), 'B');
  if (!c.anim && !c.fait) return void S.bulle('B', 'IP dest. 20.20.20.10', { dx: 150, dy: -10, couleur: BLEU4 });
  S.halo('C');
  if (c.anim) await S.voyage(j, ['B', 'S1', 'R1', 'S2', 'C'], { duree: 650 }); else S.poser(j, 'C');
  const b = S.bulle('C', '20.20.20.10, c’est moi', { dx: -150, dy: -10, couleur: BLEU4 });
  if (c.anim) await S.apparait(b, 400);
}

/* étape « Emballer la trame » */
const IF4 = { g0: ['G0/0/0', R1.g0.ip, R1.g0.mac, 'la porte du réseau 10.10.10.0 (PC-A, PC-B)', 385], g1: ['G0/0/1', R1.g1.ip, R1.g1.mac, 'la porte du réseau 20.20.20.0 (PC-C, PC-D)', 515] };
function interfacesEx4(S, c) {
  S.halo('R1');
  let h = '';
  for (const [k, [nom, ip, mac, , x]] of Object.entries(IF4)) {
    const vu = c.vus.has(k), col = k === 'g0' ? VERT1 : VIOLET4;
    h += `<g data-k="${k}"><rect class="cadre" x="${x - 55}" y="66" width="110" height="30" rx="9" fill="${vu ? (k === 'g0' ? '#e2f5e6' : '#efe9ff') : '#fff'}" stroke="${col}" stroke-width="2.5"/>${D.txt(x, 86, nom, `font-size="14" font-weight="800" fill="${col}"`)}</g>`;
    if (vu) h += D.txt(x, 116, ip, `font-size="12.5" font-weight="700" fill="#1b2440" ${D.MONO}`) + D.txt(x, 133, mac, `font-size="12" fill="#1b2440" ${D.MONO}`)
      + `<path d="M${x} 140L${k === 'g0' ? 418 : 482} 186" stroke="${col}" stroke-width="2" stroke-dasharray="5 4"/>`;
  }
  S.dessine(`<g>${h}</g>`);
}
const MODES4 = [
  ['FFFF.FFFF.FFFF', 'tout le réseau 20.20.20.0', ['C', 'S2', 'D'], 'D'],
  [N.D.mac, 'PC-D', ['C', 'S2', 'D'], 'D'],
  [R1.g1.mac, 'R1, interface G0/0/1', ['C', 'S2', 'R1'], 'R1']];
function modesEx4(S, c) {
  S.halo('C'); S.jeton(D.jeton('trame'), 'C');
  if (c.choix == null) return;
  const [mac, , chemin, k] = MODES4[c.choix];
  S.halo(k); fl4(S, chemin, ORANGE4);
  if (c.choix === 0) { S.halo('R1'); fl4(S, ['S2', 'R1'], ORANGE4); }
  S.bulle('S2', '→ ' + mac, { couleur: ORANGE4 });
  if (c.choix === 2) S.bulle('R1', 'la trame s’arrête ici', { couleur: ORANGE4 });
}
const trameC4 = ch => {
  const [mac, qui] = MODES4[ch], ipd = ch === 2 ? N.A.ip : ch === 1 ? N.D.ip : '…';
  return H.env('trame', 'Trame de PC-C', `vers ${qui}`, H.champ('@MAC destination', mac, 'new') + H.champ('@MAC source', N.C.mac)
    + (ch === 0 ? '' : H.env('paquet', 'Paquet', '', H.champ('@IP destination', ipd) + H.champ('@IP source', N.C.ip))));
};

/* étape « La table de routage » */
const RECU4 = [[R1.g1.mac, 'sa propre MAC', true], ['FFFF.FFFF.FFFF', 'la diffusion', true], [N.D.mac, 'la MAC de PC-D', false]];
function recuEx4(S, c) {
  S.halo('R1');
  if (c.choix == null) return void S.jeton(D.jeton('trame'), 'R1');
  const [mac, , ok] = RECU4[c.choix];
  S.jeton(D.jeton(ok ? 'paquet' : 'trame'), 'R1');
  S.bulle('R1', '→ ' + mac, { dy: -95, couleur: ORANGE4 });
  pastille(S, 'R1', ok);
  S.dessine(etiq1(450, 300, ok ? 'trame retirée : reste le paquet' : 'trame rejetée', ok ? VERT1 : ROUGE1));
}
/* le R1 du prof, diapo 41 (lignes simplifiées) */
const ROUTES4 = [
  ['rgw', ['Gateway of last resort is not set']],
  ['rD', ['D  10.1.1.0/24 via 209.165.200.226, S0/0/0', 'D  10.1.2.0/24 via 209.165.200.226, S0/0/0']],
  ['rC', ['C  192.168.10.0/24 directly connected, G0/0', 'C  192.168.11.0/24 directly connected, G0/1', 'C  209.165.200.224/30 directly connected, S0/0/0']]];
const DECIS4 = [
  ['192.168.11.10', '192.168.11.0', [2, 1], 'sortie G0/1, vers PC2', VERT1],
  ['10.1.2.10', '10.1.2.0', [1, 1], 'sortie S0/0/0, vers R2', VIOLET4],
  ['8.8.8.8', '8.8.8.0', null, 'aucune route : abandonné', ROUGE1]];
function prof41(S, c, { clic = false, decision = null } = {}) {
  const vus = clic ? c.vus : new Set(['rC', 'rD', 'rgw']), connu = vus.has('rC'), dist = vus.has('rD');
  const vertC = `font-size="12.5" font-weight="${connu ? 800 : 600}" fill="${connu ? VERT1 : GRIS4}" ${D.MONO}`;
  let h = PANNEAU1 + D.txt(240, 34, 'L’exemple du prof (diapos 40-41)', `font-size="14" font-weight="800" fill="${GRIS4}"`);
  h += '<path d="M80 90L230 200M80 290L230 200M230 200H400M400 85V200M400 200V315" stroke="#7c89a8" stroke-width="4" stroke-linecap="round"/>';
  h += [[400, 70, '10.1.1.0/24'], [400, 330, '10.1.2.0/24']].map(([x, y, t]) => `<rect x="${x - 58}" y="${y - 15}" width="116" height="30" rx="15" fill="${dist ? '#efe9ff' : '#fff'}" stroke="${dist ? VIOLET4 : '#9aa6bd'}" stroke-width="2"/>` + D.txt(x, y + 5, t, `font-size="12.5" font-weight="700" fill="${dist ? VIOLET4 : GRIS4}" ${D.MONO}`)).join('');
  h += pc41(80, 90, 'PC1', '192.168.10.10') + pc41(80, 290, 'PC2', '192.168.11.10') + rt41(230, 200) + rt41(400, 200)
    + D.txt(230, 240, 'R1', 'font-size="15" font-weight="800" fill="#1b2440"') + D.txt(448, 205, 'R2', 'font-size="15" font-weight="800" fill="#1b2440"');
  h += D.txt(218, 122, '192.168.10.0/24', vertC) + D.txt(190, 290, '192.168.11.0/24', vertC) + D.txt(305, 226, '209.165.200.224/30', vertC.replace('12.5', '11'));
  h += D.txt(196, 150, 'G0/0', `font-size="12" fill="${GRIS4}"`) + D.txt(180, 254, 'G0/1', `font-size="12" fill="${GRIS4}"`) + D.txt(290, 190, 'S0/0/0', `font-size="12" fill="${GRIS4}"`);
  h += D.txt(492, 40, 'R1# show ip route', `font-size="14" font-weight="800" fill="#1b2440" text-anchor="start" ${D.MONO}`);
  let y = 56;
  ROUTES4.forEach(([k, lignes], g) => {
    const haut = lignes.length * 22 + 10, vu = vus.has(k), col = k === 'rC' ? VERT1 : k === 'rD' ? VIOLET4 : ROSE1;
    const fond = clic ? (vu ? (k === 'rC' ? '#e2f5e6' : k === 'rD' ? '#efe9ff' : '#fdebf3') : '#fafafa') : '#fafafa';
    h += `<g ${clic ? `data-k="${k}"` : ''}><rect class="cadre" x="482" y="${y}" width="394" height="${haut}" rx="8" fill="${fond}" stroke="${clic && vu ? col : '#d6deee'}" stroke-width="2"/>`;
    lignes.forEach((t, j) => {
      const choisie = decision && DECIS4[decision.i][2]?.[0] === g && DECIS4[decision.i][2][1] === j;
      if (choisie) h += `<rect x="486" y="${y + 4 + j * 22}" width="386" height="22" rx="5" fill="${DECIS4[decision.i][4]}"/>`;
      h += D.txt(494, y + 20 + j * 22, t, `font-size="12.5" font-weight="${choisie ? 800 : 600}" fill="${choisie ? '#fff' : '#1b2440'}" text-anchor="start" ${D.MONO}`);
    });
    h += '</g>';
    y += haut + 12;
  });
  h += D.txt(679, y + 8, '(lignes simplifiées : sans les routes L ni les compteurs)', `font-size="11" fill="${GRIS4}"`);
  if (decision) {
    const [ip, res, , verdict, col] = DECIS4[decision.i];
    h += `<g transform="translate(530 ${y + 62})">${D.jeton('paquet')}</g>`
      + D.txt(580, y + 50, 'pour ' + ip, `font-size="14" font-weight="800" fill="#1b2440" text-anchor="start" ${D.MONO}`)
      + D.txt(580, y + 71, 'réseau ' + res, `font-size="13" fill="${GRIS4}" text-anchor="start" ${D.MONO}`)
      + D.txt(580, y + 94, verdict, `font-size="14" font-weight="800" fill="${col}" text-anchor="start"`);
    if (decision.i === 0) h += D.fleche(205, 215, 112, 272, { couleur: VERT1, ep: 4 });
    if (decision.i === 1) h += D.fleche(265, 200, 362, 200, { couleur: VIOLET4, ep: 4 });
    if (decision.i === 2) h += `<g transform="translate(230 160)"><circle r="14" fill="${ROUGE1}"/><path d="M-5 -5l10 10M5 -5l-10 10" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`;
  }
  S.dessine(`<g>${h}</g>`);
}
const SORTES4 = {
  rC: ['Routes directement connectées (C)', 'les réseaux des interfaces actives du routeur, configurées avec une adresse IP : 192.168.10.0, 192.168.11.0 et 209.165.200.224.'],
  rD: ['Routes distantes', 'des réseaux reliés à d’autres routeurs (ici derrière R2), appris manuellement (routage statique) ou dynamiquement (la lettre D : appris dynamiquement).'],
  rgw: ['Route par défaut', 'la passerelle de dernier recours, utilisée s’il n’existe aucune autre route vers le réseau voulu. Sur ce R1 : « not set », pas configurée.']};

/* étape « Une nouvelle trame » : la réponse de PC-C à PC-B */
const SAUTS4 = [
  ['S2', ['C', 'S2', 'R1'], ['C', 'R1'], R1.g1.mac, N.C.mac, 'Saut 1', 'réseau 20.20.20.0', 0],
  ['S1', ['R1', 'S1', 'B'], ['R1', 'B'], N.B.mac, R1.g0.mac, 'Saut 2', 'réseau 10.10.10.0', 15]];
function sautsEx4(S, c) {
  if (c.choix == null) { S.halo('C'); return void S.jeton(D.jeton('trame'), 'C'); }
  const [k, chemin, halos, dst, src, , , dx] = SAUTS4[c.choix];
  S.halo(...halos); fl4(S, chemin, ORANGE4);
  S.jeton(D.jeton('trame'), k);
  S.bulle(k, `${src} → ${dst}`, { dy: -100, dx, couleur: ORANGE4, taille: 13 });
}
const trameSaut4 = (i, flash) => {
  const [, , , dst, src, titre, sous] = SAUTS4[i], m = i === 1 ? 'new' : '', e = i === 1 ? 'eq' : '';
  return H.env('trame', titre, sous, H.champ('@MAC destination', dst, flash ? m : '') + H.champ('@MAC source', src, flash ? m : '')
    + H.env('paquet', 'Paquet', '', H.champ('@IP destination', N.B.ip, e) + H.champ('@IP source', N.C.ip, e)));
};
async function travailR1Ex4(S, c) {
  S.halo('R1');
  const j = S.jeton(D.jeton('trame'), 'R1');
  if (!c.anim && !c.fait) return;
  if (c.anim) {
    for (const [t, txt] of [['paquet', '1. je retire la trame'], ['paquet', '2. table : sortie G0/0/0 · TTL − 1'], ['trame', '3. trame neuve, nouvelles MAC']]) {
      j.innerHTML = D.jeton(t);
      const b = S.bulle('R1', txt, { dy: -100, couleur: ORANGE4 });
      await S.apparait(b, 350); await S.pause(900); b.remove();
    }
  }
  S.bulle('R1', 'trame neuve pour le réseau 10.10.10.0', { dy: -100, couleur: ORANGE4 });
}

const SALUT = H.env('data', 'Données', '', '« Salut ! »');
JEU.niveau('m1-n4', {
  panneauTitre: "Dans l'enveloppe",
  description: 'Deux réseaux reliés par le routeur R1',
  init(S) { topologie(S); },
  /* ce que contient l'enveloppe à l'étape i (avant ou après la réponse) */
  panneau(r) {
    const i = r.i, att = !r.repondu;
    const paquet = !(i === 0 || (i === 1 && att));
    let trame = [0, 0, 1, 1, -1, -1, 2, 2, -2][i];
    if (i === 2 && att) trame = 0;
    if (i === 6 && att) trame = -1;
    const eq = i >= 6 && !(i === 6 && att) ? 'eq' : '';
    const p = paquet
      ? H.env('paquet', 'Paquet', 'couche 3 · réseau', H.champ('@IP destination', '20.20.20.20', eq) + H.champ('@IP source', '10.10.10.10', eq) + SALUT)
      : H.env('paquet absent', 'Paquet', 'pas encore emballé', SALUT);
    const T = { 1: [R1.g0.mac, N.A.mac, ''], 2: [N.D.mac, R1.g1.mac, 'new'] }[trame];
    return T
      ? H.env('trame', `Trame ${trame}`, 'couche 2 · liaison', H.champ('@MAC destination', T[0], T[2]) + H.champ('@MAC source', T[1], T[2]) + p)
      : H.env('trame absent', 'Trame', trame === -1 ? 'retirée par R1' : trame === -2 ? 'retirée par PC-D' : 'pas encore emballé', p);
  },
  etapes: [
    { titre: 'La mission',
      texte: 'PC-A veut envoyer « Salut ! » à <b>PC-D</b>. PC-D est sur un <b>autre réseau</b> : le message devra passer par le routeur R1.',
      scene(S) { S.halo('A'); S.jeton(D.jeton('data'), 'A'); } },
    { titre: 'Emballer le paquet (packet)',
      cours: [
        { source: 'diapos 35-36',
          texte: 'Avant d’envoyer un paquet, l’hôte regarde où est la destination. Il y a trois cas. Exemple : PC-B.',
          faire: 'Bascule entre les trois cas.',
          action: { bascule: DEST4.map(d => d[0]) },
          apres: ['Pour <b>tester sa pile TCP/IP</b>, un hôte s’envoie un paquet à lui-même : <code>ping 127.0.0.1</code>, la boucle locale (loopback).',
            'Même <b>adresse réseau</b> (10.10.10.0) : le paquet reste dans le réseau local, <b>sans routeur</b>.',
            'Adresses réseau <b>différentes</b> (10.10.10.0 et 20.20.20.0) : il faut un <b>routeur</b>, la passerelle par défaut.'],
          scene: destEx4,
          panneau: c => carnet4('Où va le paquet ?', [...c.vus].sort().map(i => DEST4[i])),
          panneauTitre: 'Le carnet' },
        { source: 'diapos 37-38',
          texte: 'La <b>passerelle par défaut</b> (default gateway, DGW), c’est la porte de la pièce : le routeur qui mène hors du réseau local.',
          faire: 'Clique sur la porte de sortie du réseau de PC-B.',
          action: { clic: ['R1'] },
          apres: 'Pour PC-B, la passerelle est l’interface de R1 reliée à son réseau : <b>G0/0/0, 10.10.10.1</b>. Un PC qui ne la connaît pas, c’est une personne qui ne sait pas où est la porte : elle parle aux gens de la pièce, mais ne peut pas en sortir.',
          scene: porteEx4,
          panneau: c => c.fait ? H.def('Passerelle par défaut', 'l’interface du routeur connectée au réseau local.') + '<ul style="margin:6px 0 0;padding-left:18px">'
            + '<li>Son IP est dans la même gamme que le réseau local (10.10.10.<b>1</b>).</li><li>Elle accepte les données du réseau local et les transfère hors de lui, vers d’autres réseaux.</li>'
            + '<li>L’hôte reçoit son adresse par DHCP (Dynamic Host Configuration Protocol) ou en configuration statique.</li></ul>' : H.vide('Clique sur la porte.'),
          panneauTitre: 'Le carnet' },
        { source: 'diapos 38-39',
          texte: 'Configurer la passerelle crée une <b>route par défaut</b> dans la <b>table de routage</b> de l’hôte. Sous Windows, on l’affiche avec <code>route print</code> ou <code>netstat -r</code>.',
          faire: 'PC1 envoie deux paquets. Bascule pour voir quelle ligne de sa table sert.',
          action: { bascule: ['Vers 192.168.10.5', 'Vers 10.1.1.10'] },
          apres: ['192.168.10.5 est dans 192.168.10.0/24 : ligne <b>On-link</b>. Le paquet est livré directement dans le réseau local.',
            '10.1.1.10 n’est dans aucun réseau de la table : c’est la <b>route par défaut</b> 0.0.0.0 qui sert, en dernier recours. Le paquet part vers la passerelle, 192.168.10.1.'],
          scene: hoteEx4,
          panneau: c => carnet4('Table de PC1', [...c.vus].sort().map(i => i ? ['0.0.0.0 → 192.168.10.1', 'la route par défaut : tout ce qui n’est pas local part vers la passerelle.'] : ['192.168.10.0 → On-link', 'le réseau local : livraison directe.'])),
          panneauTitre: 'Le carnet' },
        { source: 'diapo 12',
          texte: 'Dernière chose avant d’emballer : quelle IP de destination écrire ? Exemple : PC-B envoie un paquet à PC-C, dans l’autre réseau.',
          faire: 'Envoie le paquet de PC-B et regarde son IP de destination à l’arrivée.',
          action: { bouton: 'Envoyer' },
          apres: 'PC-B écrit l’IP du <b>destinataire final</b>, PC-C (20.20.20.10), pas celle de la passerelle. La couche 3 gère le trajet complet ; la couche 2 ne va que jusqu’au prochain appareil (saut par saut).',
          scene: ipFinEx4,
          panneau: c => H.env('paquet', 'Paquet de PC-B', c.fait ? 'arrivé chez PC-C' : 'au départ', H.champ('@IP destination', N.C.ip, c.fait ? 'eq' : '') + H.champ('@IP source', N.B.ip, c.fait ? 'eq' : '')),
          panneauTitre: 'L’exemple de PC-B' }],
      texte: 'Retour à la mission : PC-A met « Salut ! » dans un <b>paquet</b>, pour PC-D.',
      q: { p: 'Quelle adresse IP de destination écris-tu sur le paquet ?', o: [
        ['10.10.10.1 — la passerelle', false, "La passerelle n'est qu'un passage. Le paquet doit porter l'adresse du destinataire final."],
        ['20.20.20.20 — PC-D', true, 'Les adresses IP désignent le départ et l\'arrivée de tout le voyage.', 'D'],
        ['20.20.20.1 — R1 côté droit', false, "C'est une interface du routeur, pas le destinataire du message."]] },
      scene(S, r) { S.halo('A'); S.jeton(D.jeton(r.repondu ? 'paquet' : 'data'), 'A'); } },
    { titre: 'Emballer la trame (frame)',
      cours: [
        { source: 'diapos 36-38',
          texte: 'Avant d’adresser la trame, regarde R1 de plus près : il touche deux réseaux.',
          faire: 'Clique sur les deux interfaces de R1.',
          action: { clic: ['g0', 'g1'] },
          apres: 'Un routeur a <b>une interface par réseau</b>, chacune avec son IP et sa MAC. La passerelle d’un PC est l’interface de <b>son</b> réseau, dans la même gamme d’adresses : pour PC-C (20.20.20.10), c’est G0/0/1, 20.20.20.1.',
          scene: interfacesEx4,
          panneau: c => c.vus.size ? ['g0', 'g1'].filter(k => c.vus.has(k)).map(k => H.def(IF4[k][0], `<code>${IF4[k][1]}</code> · <code>${IF4[k][2]}</code><br>${IF4[k][3]}.`)).join('') : H.vide('Clique sur une interface.'),
          panneauTitre: 'Les deux portes de R1' },
        { source: 'diapo 16',
          texte: 'Le paquet entre dans une trame. MAC <b>source</b> : celle de la carte qui envoie. MAC de <b>destination</b> : elle dépend du mode de livraison. Exemple : PC-C, dans le réseau 20.20.20.0.',
          faire: 'Bascule entre les trois cas.',
          action: { bascule: ['Diffusion', 'Vers PC-D (local)', 'Vers PC-A (distant)'] },
          apres: ['<b>Diffusion</b> (broadcast) : <code>FFFF.FFFF.FFFF</code>. Tout le réseau local la reçoit, routeur compris, mais elle ne va pas plus loin (exemple : la requête ARP).',
            'Destination <b>locale</b> : PC-D est dans le réseau de PC-C. MAC de destination = celle du <b>dispositif final</b>, PC-D.',
            'Destination <b>distante</b> : PC-A est dans un autre réseau, et une trame ne sort pas de son réseau local. MAC de destination = celle de la <b>passerelle par défaut</b> de PC-C (R1, G0/0/1). L’IP de destination reste celle de PC-A.'],
          scene: modesEx4,
          panneau: c => c.choix == null ? H.vide('Choisis un cas.') : trameC4(c.choix),
          panneauTitre: 'L’exemple de PC-C' }],
      texte: 'Retour à la mission : PC-A met son paquet dans une <b>trame</b>. (Il connaît déjà les adresses MAC utiles grâce à ARP : niveau 3.)',
      q: { p: 'PC-D est sur un autre réseau. Quelle adresse MAC de destination mets-tu sur la trame ?', colonne: true, o: [
        ['0060.3EC9.0D9D — PC-D', false, "Une trame ne sort pas de son réseau local. PC-D n'est pas sur celui de PC-A."],
        ['FFFF.FFFF.FFFF — tout le monde', false, "C'est l'adresse de diffusion (broadcast), utilisée par exemple par une requête ARP."],
        ['00E0.B084.EC01 — R1, interface G0/0/0', true, 'Destination distante : la trame est adressée à la passerelle par défaut (default gateway).', 'R1']] },
      scene(S, r) { S.halo('A'); S.jeton(D.jeton(r.repondu ? 'trame' : 'paquet'), 'A'); } },
    { titre: 'Premier saut : le switch', anim: true,
      texte: 'S1 lit la MAC de destination et envoie la trame sur son port Fa0/3. <b>Un switch ne modifie rien</b> à la trame.',
      async scene(S, r) {
        S.halo('S1'); const j = S.jeton(D.jeton('trame'), 'A');
        if (r.anim) await S.voyage(j, ['A', 'S1']); else S.poser(j, 'S1');
      } },
    { titre: 'Arrivée chez R1', anim: true,
      texte: 'R1 reconnaît sa propre adresse MAC : la trame est pour lui. Il <b>retire la trame</b> et regarde le paquet.',
      async scene(S, r) {
        S.halo('R1'); const j = S.jeton(D.jeton('trame'), 'S1');
        if (r.anim) await S.voyage(j, ['S1', 'R1']); else S.poser(j, 'R1');
        j.innerHTML = D.jeton('paquet');
      } },
    { titre: 'La table de routage',
      cours: [
        { source: 'diapo 42',
          texte: 'Une trame arrive sur un routeur. Comme un PC, il lit d’abord la MAC de destination. Exemple : trois trames arrivent sur G0/0/1.',
          faire: 'Bascule entre les trois trames.',
          action: { bascule: RECU4.map(r => r[1][0].toUpperCase() + r[1].slice(1)) },
          apres: ['Sa propre MAC : la trame est pour lui. R1 la <b>désencapsule</b> et récupère le paquet.',
            'La diffusion : R1 la désencapsule aussi, comme tout le réseau local.',
            'Ni sa MAC ni la diffusion : R1 <b>rejette</b> la trame.'],
          scene: recuEx4,
          panneau: c => H.table(['@MAC de destination', 'R1…'], [...c.vus].sort().map(i => [`<code>${RECU4[i][0]}</code>`, RECU4[i][2] ? 'désencapsule' : 'rejette']), { vu: c.choix == null ? [] : [...c.vus].sort().indexOf(c.choix) })
            + (c.fait ? '<p class="sous">Avec le paquet : il lit l’IP de destination, en déduit l’adresse réseau, puis consulte sa <b>table de routage</b>.</p>' : ''),
          panneauTitre: 'Le carnet' },
        { source: 'diapos 40-41',
          texte: 'La table de routage dit où envoyer chaque paquet. Exemple du prof : un R1 relié à deux réseaux locaux et, par une liaison série (S0/0/0), à R2, derrière lequel il y a deux autres réseaux.',
          faire: 'Clique sur les trois sortes de lignes de la table.',
          action: { clic: ['rC', 'rD', 'rgw'] },
          apres: 'Une table de routage stocke trois sortes de routes : <b>connectées</b>, <b>distantes</b> et la <b>route par défaut</b>.',
          scene: (S, c) => prof41(S, c, { clic: true }),
          panneau: c => carnet4('Trois sortes de routes', ['rC', 'rD', 'rgw'].filter(k => c.vus.has(k)).map(k => SORTES4[k])),
          panneauTitre: 'Le carnet' },
        { source: 'diapo 43',
          texte: 'R1 reçoit trois paquets. Pour chacun : IP de destination → adresse réseau (masque /24 ici) → ligne de la table qui correspond.',
          faire: 'Bascule entre les trois paquets.',
          action: { bascule: DECIS4.map(d => 'Vers ' + d[0]) },
          apres: ['192.168.11.10 → réseau 192.168.11.0/24 : une ligne C correspond. Le paquet sort par <b>G0/1</b>, vers PC2.',
            '10.1.2.10 → réseau 10.1.2.0/24 : une ligne D correspond. Le paquet sort par <b>S0/0/0</b>, vers R2 (209.165.200.226), qui le rapprochera de sa destination.',
            '8.8.8.8 : <b>aucune</b> ligne ne correspond. Avec une passerelle de dernier recours, le paquet partirait vers elle ; ici elle n’est pas configurée : le paquet est <b>abandonné</b>.'],
          scene: (S, c) => prof41(S, c, { decision: c.choix == null ? null : { i: c.choix } }),
          panneau: c => H.table(['Paquet pour', 'Décision'], [...c.vus].sort().map(i => [`<code>${DECIS4[i][0]}</code>`, DECIS4[i][3]]), { vu: c.choix == null ? [] : [...c.vus].sort().indexOf(c.choix) }),
          panneauTitre: 'Les décisions de R1' }],
      texte: `Retour à la mission : R1 a reçu le paquet de PC-A. Il lit l'IP de destination, <b>20.20.20.20</b>, puis consulte sa table.
        ${H.table(['Réseau', 'Interface de sortie'], [['10.10.10.0/24', 'G0/0/0'], ['20.20.20.0/24', 'G0/0/1']])}`,
      q: { p: 'Par quelle interface le paquet sort-il ?', o: [
        ['G0/0/0', false, 'G0/0/0 mène au réseau 10.10.10.0, d\'où le paquet vient.'],
        ['G0/0/1', true, '20.20.20.20 appartient au réseau 20.20.20.0/24.']] },
      scene(S) { S.halo('R1'); S.jeton(D.jeton('paquet'), 'R1'); } },
    { titre: 'Une nouvelle trame',
      cours: [
        { source: 'diapo 12',
          texte: 'PC-C répond à PC-B (10.10.10.20). Le message traverse deux réseaux : il fait deux <b>sauts</b> (hop by hop).',
          faire: 'Bascule entre les deux sauts.',
          action: { bascule: ['Saut 1 : PC-C → R1', 'Saut 2 : R1 → PC-B'] },
          apres: ['Saut 1, dans le réseau 20.20.20.0 : de PC-C à sa passerelle, R1 (G0/0/1).',
            'Saut 2, dans le réseau 10.10.10.0 : de R1 (G0/0/0) à PC-B. Compare les deux trames du carnet : les MAC sont <b>nouvelles</b>, les IP <b>inchangées</b>. La couche 2 ne vaut que pour un saut ; la couche 3, pour tout le trajet.'],
          scene: sautsEx4,
          panneau: c => [...c.vus].sort().map(i => trameSaut4(i, c.vus.size === 2)).join('') || H.vide('Choisis un saut.'),
          panneauTitre: 'La réponse de PC-C' },
        { source: 'diapos 42-43',
          texte: 'Que fait R1 entre le saut 1 et le saut 2 ?',
          faire: 'Regarde R1 travailler.',
          action: { bouton: 'Regarder R1' },
          apres: 'R1 <b>désencapsule</b> la trame, lit l’IP de destination, choisit la sortie dans sa table de routage, diminue le TTL de 1, puis <b>encapsule</b> le paquet dans une <b>nouvelle trame</b> : MAC source = son interface G0/0/0, MAC destination = PC-B.',
          scene: travailR1Ex4,
          panneau: c => c.fait ? '<ol style="margin:0;padding-left:20px"><li>Retirer la trame (désencapsuler).</li><li>Lire l’IP de destination, consulter la table : sortie G0/0/0.</li><li>TTL − 1.</li><li>Nouvelle trame : G0/0/0 → PC-B.</li></ol>' : H.vide('Regarde R1.'),
          panneauTitre: 'Le travail de R1' }],
      texte: 'Retour à la mission : R1 remballe le paquet de PC-A dans une trame neuve, pour le réseau de PC-D.',
      q: { p: 'Depuis le départ de PC-A, quelles adresses vont changer ?', o: [
        ['Les adresses IP seulement', false, 'Les IP gardent le départ (PC-A) et l\'arrivée (PC-D).'],
        ['Les adresses MAC seulement', true, 'Les MAC valent pour un seul réseau ; les IP pour tout le trajet. (Le TTL du paquet, lui, diminue de 1.)'],
        ['Les IP et les MAC', false, 'Regarde bien : qui envoie le message et qui doit le recevoir n\'a pas changé.']] },
      scene(S, r) { S.halo('R1'); S.jeton(D.jeton(r.repondu ? 'trame' : 'paquet'), 'R1'); } },
    { titre: 'Dernier saut', anim: true,
      texte: 'La trame traverse S2, qui ne modifie rien, et arrive chez PC-D.',
      async scene(S, r) {
        S.halo('D'); const j = S.jeton(D.jeton('trame'), 'R1');
        if (r.anim) await S.voyage(j, ['R1', 'S2', 'D']); else S.poser(j, 'D');
      } },
    { titre: 'Mission accomplie', fin: true,
      texte: 'PC-D retire la trame, puis l\'en-tête IP, et lit « Salut ! ».' + H.cle('les adresses IP restent, les adresses MAC changent à chaque réseau traversé.'),
      scene(S) { S.halo('D'); S.jeton(D.jeton('data'), 'D'); } }
  ]
});

JEU.m1 = { N, R1, topologie, ficheDe };
})();
