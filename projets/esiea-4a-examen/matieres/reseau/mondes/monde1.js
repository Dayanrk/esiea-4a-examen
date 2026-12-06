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
  h += boite(24, 206, '#e2f5e6') + ti(127, 74, 'Dispositifs terminaux')
    + g(80, 132, .85, D.pc) + t(80, 176, 'PC') + g(175, 132, .85, D.serveur) + t(175, 176, 'Serveur')
    + g(127, 262, 1, IMPRIMANTE) + t(127, 306, 'Imprimante');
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
  h += boite(672, 210, '#f1eaff') + ti(777, 74, 'Services et applications')
    + g(777, 140, 1, NAVIGATEUR) + t(777, 186, 'Navigateur Web')
    + g(777, 258, .8, D.serveur) + t(777, 300, 'Serveur Web')
    + t(777, 338, 'messagerie, partage', 'font-weight="500"') + t(777, 356, 'de fichiers…', 'font-weight="500"');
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
      texte: 'Avant de suivre la requête, voyons de quoi est fait un réseau.',
      lecon: H.def('Réseau informatique :', 'un ensemble d\'équipements communicants, appelés <b>hôtes</b> (hosts), qui échangent des données grâce à des <b>protocoles</b> de communication et à du matériel réseau.')
        + `<ul><li><b>Dispositifs terminaux</b> : le message y naît ou y arrive. PC, serveur, imprimante.</li>
        <li><b>Dispositifs intermédiaires</b> : ils relaient le message. Routeur, switch (commutateur), hub.</li>
        <li><b>Médias</b> (supports de communication) : <b>guidés</b>, le signal suit un câble (câble coaxial, paires torsadées, fibre optique) ; <b>non guidés</b>, sans fil.</li>
        <li><b>Logiciel</b> : les services et applications réseau, comme le navigateur et le serveur Web.</li></ul>`,
      q: { p: 'Le câble qui relie PC-A et PC-B, c\'est…', o: [
        ['Un média guidé', true, 'Le signal suit un support physique, le câble (par exemple des paires torsadées, le câble Ethernet). Le Wi-Fi, lui, serait un média non guidé.', 'guide'],
        ['Un dispositif intermédiaire', false, 'Un dispositif intermédiaire est un appareil qui relaie le message : switch, routeur, hub. Le câble est le support sur lequel le message voyage.', 'inter'],
        ['Un média non guidé', false, 'Non guidé veut dire sans fil : le signal se propage dans l\'air. Un câble, au contraire, guide le signal.', 'libre']] },
      scene(S) { pieces(S); } },
    { titre: 'Le modèle OSI', source: 'diapos 8-9',
      texte: 'Pour organiser l\'envoi, on découpe le travail en <b>couches</b> (layers) : chacune a un rôle et rend service à celle du dessus. Le modèle de référence, <b>OSI</b> (Open Systems Interconnection), compte 7 couches, numérotées de bas en haut. Il est dessiné au milieu de la scène.',
      lecon: H.table(['N°', 'Couche OSI', 'Rôle'], OSI.map(([n, nom, role]) => [n, `<b>${nom}</b>`, role])),
      q: { p: 'Quelle couche OSI chiffre et compresse les données ? (tu peux cliquer dans la colonne)', o: [
        ['6 · Présentation', true, 'La couche Présentation met les données dans une forme que l\'autre machine comprendra (conversion), et peut les chiffrer et les compresser.', 'osi-6'],
        ['7 · Application', false, 'L\'Application est le point d\'accès de l\'utilisateur aux services réseau. La conversion, le chiffrement et la compression, c\'est la couche juste en dessous.', 'osi-7'],
        ['4 · Transport', false, 'Le Transport gère la connexion de bout en bout, le contrôle de flux et le découpage en segments, pas le chiffrement.', 'osi-4']] },
      scene(S) { colonneOSI(S); } },
    { titre: 'Le modèle TCP/IP', source: 'diapo 8',
      texte: 'Internet n\'utilise pas OSI tel quel, mais le modèle <b>TCP/IP</b>, plus compact. Les piles de PC-A et de PC-B sont dessinées en TCP/IP ; les bandes colorées montrent à quelles couches OSI correspond chacune de leurs couches.',
      lecon: '<p>Le modèle TCP/IP classique a <b>4 couches</b> : Application, Transport, Internet, Accès réseau. Certaines sources, et ce jeu, en comptent <b>5</b> : elles coupent l\'accès réseau en liaison de données et physique.</p>'
        + H.table(['OSI', 'TCP/IP', 'Nom du message (PDU)'], [['7 Application, 6 Présentation, 5 Session', '<b>Application</b>', 'Données'], ['4 Transport', '<b>Transport</b>', 'Segment'],
          ['3 Réseau', '<b>Internet</b> (réseau)', 'Paquet'], ['2 Liaison de données', '<b>Liaison de données</b>', 'Trame'], ['1 Physique', '<b>Physique</b>', 'Bits']])
        + '<p>Le <b>PDU</b> (Protocol Data Unit) est le nom du message à chaque couche.</p>',
      q: { p: 'Dans TCP/IP, quelle couche se charge du chiffrement ?', o: [
        ['Application', true, 'TCP/IP n\'a pas de couche Présentation : sa couche Application fait le travail des couches OSI 7, 6 et 5, donc aussi le chiffrement.', 'A-app'],
        ['Transport', false, 'La couche Transport de TCP/IP correspond à la couche OSI 4 : connexion, contrôle de flux, segments. Le chiffrement vient de la couche OSI 6, regroupée dans l\'Application.', 'A-tr'],
        ['Aucune : TCP/IP ne chiffre pas', false, 'Le rôle de la couche Présentation n\'a pas disparu : c\'est la couche Application de TCP/IP qui s\'en charge.']] },
      scene(S) { colonneOSI(S, { liens: true }); } },
    { titre: 'L\'encapsulation', source: 'diapo 7',
      texte: 'La requête du navigateur est prête dans la couche Application de PC-A. Elle va maintenant descendre la pile.',
      lecon: H.def('Encapsulation', '(encapsulation) : avant d\'être envoyé, chaque message est emballé dans un format précis, comme une lettre dans une enveloppe. En descendant, <b>chaque couche ajoute son en-tête</b> (header) devant ce que lui donne la couche du dessus.')
        + H.def('Désencapsulation', '(decapsulation) : à l\'arrivée, chaque couche lit son en-tête puis le retire, dans l\'ordre inverse.')
        + '<p>Un message mal formaté n\'est pas livré à sa destination.</p>',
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
      texte: 'La requête descend à la couche transport. Elle devient un <b>segment</b> (segment).',
      lecon: '<p>Rôle de la couche transport : connexion <b>de bout en bout</b> (end to end), contrôle de flux, découpage des données en segments puis réassemblage.</p>'
        + H.def('Numéro de port :', 'il désigne une <b>application</b> sur une machine. Le serveur Web attend les requêtes sur le port <b>80</b>. Le navigateur, lui, prend un port libre pour sa conversation, ici <b>50000</b>.')
        + '<p>L\'en-tête du segment porte le <b>port source</b> (l\'application qui envoie) et le <b>port de destination</b> (l\'application qui doit recevoir). Le Web utilise le protocole de transport <b>TCP</b>, que tu verras au niveau 5.</p>',
      q: { p: 'Quels ports la couche transport de PC-A écrit-elle sur le segment ?', colonne: true, o: [
        ['Port source 50000, port de destination 80', true, 'Le segment part du navigateur (50000) et va au serveur Web (80). PC-B saura ainsi à quelle application le donner, et où renvoyer la page.'],
        ['Port source 80, port de destination 50000', false, 'C\'est l\'inverse : 80 est le port du serveur Web, le destinataire. Cet ordre sera celui de la réponse de PC-B.'],
        ['Source 10.10.10.10, destination 10.10.10.20', false, 'Ce sont les adresses IP des machines : la couche réseau les écrit, juste en dessous.']] },
      scene: etage('A', 'tr') },
    { titre: 'Couche réseau : le paquet', source: 'diapos 9, 23-25',
      texte: 'Le segment descend à la couche réseau, qui l\'emballe dans un <b>paquet IPv4</b> (packet).',
      lecon: '<p>Rôle de la couche réseau : gérer les <b>adresses IP</b> et le <b>routage</b> (choisir le chemin le plus efficace pour les paquets). L\'adresse IP désigne une <b>machine</b>, du départ à l\'arrivée.</p>'
        + H.table(['Champ de l\'en-tête IPv4', 'Ce qu\'il contient'], [
          ['Version', '4 bits, 0100 : c\'est un paquet IPv4'],
          ['Services différenciés (DS)', '8 bits : priorité du paquet (ancien nom : Type of Service, ToS)'],
          ['Durée de vie (TTL)', '8 bits : limite la vie du paquet (étape suivante)'],
          ['<b>Protocole</b>', 'ce que transporte le paquet : <b>1</b> = ICMP, <b>6</b> = TCP, <b>17</b> = UDP'],
          ['@IP source', '32 bits : l\'adresse de l\'expéditeur, toujours une adresse unicast'],
          ['@IP destination', '32 bits : l\'adresse du destinataire'],
          ['Longueur d\'en-tête, longueur totale, somme de contrôle', 'identifier et vérifier le paquet'],
          ['Identification, indicateurs, décalage de fragment', 'suivre un paquet découpé en fragments'],
          ['Options, remplissage', 'rarement utilisés']]),
      q: { p: 'Que vaut le champ Protocole du paquet de PC-A ?', o: [
        ['6', true, 'Le paquet transporte un segment TCP, et TCP porte le numéro 6. À l\'arrivée, ce champ dira à PC-B de donner le contenu à TCP.'],
        ['80', false, '80 est un numéro de port, écrit dans le segment. Le champ Protocole désigne le protocole de transport, pas l\'application.'],
        ['17', false, '17 désigne UDP. Le Web utilise TCP.']] },
      scene: etage('A', 're') },
    { titre: 'La durée de vie (TTL)', source: 'diapo 24',
      texte: 'Un champ de l\'en-tête IPv4 mérite un zoom : la durée de vie.',
      lecon: H.def('TTL (Time To Live) :', 'l\'expéditeur lui donne une valeur de départ. Chaque <b>routeur</b> qui traite le paquet lui retire 1. Si le TTL tombe à 0, le routeur <b>rejette</b> le paquet. Ainsi, un paquet pris dans une boucle ne tourne pas sans fin.'),
      q: { p: 'Un paquet part avec un TTL de 64 et traverse 3 routeurs. Quel est son TTL à l\'arrivée ?', saisie: {
        reponses: ['61'], aide: 'un nombre', indice: 'Chaque routeur retire 1 au TTL.',
        ex: '64 − 3 = 61. Dans notre mission, PC-A et PC-B sont sur le même réseau : aucun routeur entre eux, le TTL arrive à 64.' } },
      scene: etage('A', 're') },
    { titre: 'Couche liaison : la trame', source: 'diapos 9, 12-13',
      texte: 'Le paquet descend à la couche liaison de données, qui l\'emballe dans une <b>trame Ethernet</b> (frame), au format 802.3.',
      lecon: '<p>Rôle de la couche liaison : faire passer la trame d\'une interface réseau à la suivante, directement reliée. Elle ne s\'occupe pas du trajet complet : c\'est la livraison <b>saut par saut</b> (hop by hop). '
        + 'Elle utilise les <b>adresses MAC</b> (Media Access Control) : 48 bits écrits en 12 chiffres hexadécimaux, une adresse unique par carte réseau.</p>'
        + H.table(['Champ de la trame', 'Taille', 'Rôle'], [
          ['Préambule', '7 octets', '0 et 1 alternés (10101010) : le récepteur se synchronise'],
          ['SFD (Start Frame Delimiter)', '1 octet', '10101011 : annonce le début de la trame'],
          ['@MAC destination, @MAC source', '6 octets chacune', 'la carte qui doit recevoir, la carte qui envoie'],
          ['Longueur / Type', '2 octets', 'la longueur des données, ou le type du contenu (ici IPv4)'],
          ['Données', 'variable', 'le paquet'],
          ['<b>FCS</b> (Frame Check Sequence)', '4 octets', 'contrôle de redondance cyclique (CRC) : le récepteur refait le calcul pour <b>détecter une trame abîmée</b>']]),
      q: { p: 'À quoi sert la FCS, à la fin de la trame ?', colonne: true, o: [
        ['À détecter une trame abîmée pendant le voyage', true, 'Le récepteur refait le calcul du CRC : s\'il ne trouve pas la même valeur que la FCS, la trame a été corrompue en route.'],
        ['À dire au routeur quel chemin prendre', false, 'Le chemin se décide avec l\'adresse IP, à la couche réseau. La FCS est un contrôle d\'erreur.'],
        ['À synchroniser le récepteur', false, 'C\'est le rôle du préambule, au début de la trame. La FCS est à la fin.']] },
      scene: etage('A', 'li') },
    { titre: 'La taille d\'une trame', source: 'diapo 13',
      texte: 'Une trame Ethernet a une taille minimale et une taille maximale.',
      lecon: `<ul><li>Taille d'une trame : de <b>64</b> à <b>1518 octets</b>, préambule non compté.</li>
        <li>Moins de 64 octets : <b>fragment de collision</b> (trame avorton, runt).</li>
        <li>Plus de 1518 octets : <b>trame jumbo</b> (baby giant).</li>
        <li>Trop petite ou trop grande : le récepteur <b>abandonne</b> la trame.</li>
        <li>Champ Longueur / Type : une valeur inférieure à 1518 donne la longueur des données ; une valeur supérieure à 1536 donne le type du contenu.</li></ul>`,
      q: { p: 'Une trame de 40 octets arrive sur la carte de PC-B. Que se passe-t-il ?', colonne: true, o: [
        ['Elle est abandonnée : c\'est un fragment de collision', true, '40 octets, c\'est moins que le minimum de 64 : la carte abandonne la trame.'],
        ['Elle est acceptée, car seule la MAC de destination compte', false, 'La taille compte aussi : en dessous de 64 octets, la trame est abandonnée.'],
        ['Elle est acceptée, car elle fait moins de 1518 octets', false, '1518 est le maximum. Il faut aussi respecter le minimum, 64 octets.']] },
      scene: etage('A', 'li') },
    { titre: 'Couche physique : les bits', source: 'diapos 9-10',
      texte: 'La trame arrive à la couche physique.',
      lecon: '<p>Rôle de la couche physique : <b>encodage du signal</b>, câblage, transmission des <b>bits</b> (0 et 1) sur le média : courant électrique dans un câble, lumière dans une fibre, ondes radio sans fil. Elle ne comprend pas le message : elle fait passer des bits d\'un point à un autre.</p>',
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
      texte: 'PC-B remonte sa pile : c\'est la <b>désencapsulation</b>. Les bits sont redevenus une trame, et la couche liaison lit l\'@MAC de destination.',
      lecon: `<p>Ce que fait un dispositif terminal d'une trame reçue :</p><ul>
        <li>MAC de destination <b>FFFF.FFFF.FFFF</b>, la diffusion (broadcast) : il l'accepte.</li>
        <li>MAC de destination = <b>sa propre MAC</b> : il l'accepte, retire l'en-tête et la queue de la trame, et passe le paquet à la couche réseau.</li>
        <li>Une autre MAC : il la <b>rejette</b>.</li></ul>`,
      q: { p: 'La trame porte la MAC de destination 0060.3ED9.772B. Que fait PC-B ?', colonne: true, o: [
        ['Il l\'accepte et passe le paquet à la couche réseau', true, '0060.3ED9.772B est la MAC de sa propre carte (elle est écrite sous son nom) : la trame est pour lui.'],
        ['Il la rejette', false, 'Il ne rejette que les trames adressées à une autre MAC. Regarde la MAC de PC-B, sous son nom.'],
        ['Il l\'accepte, car un PC accepte toutes les trames', false, 'Non : une trame adressée à une autre carte est rejetée.']] },
      scene: etage('B', 'li') },
    { titre: 'Chez PC-B : la couche réseau',
      texte: 'L\'@IP de destination est 10.10.10.20 : c\'est bien PC-B, le paquet est accepté. Reste à savoir à qui donner son contenu.',
      q: { p: 'Le champ Protocole vaut 6. À qui la couche réseau remet-elle le contenu ?', colonne: true, o: [
        ['À TCP, dans la couche transport', true, '6 = TCP (étape « Couche réseau : le paquet »). La couche réseau sait ainsi quel protocole du dessus attend le contenu ; 17 aurait voulu dire UDP.'],
        ['À l\'application qui écoute le port 6', false, 'Le champ Protocole n\'est pas un port : il désigne le protocole de transport.'],
        ['À la couche liaison, pour un nouveau saut', false, 'Le paquet est arrivé à destination : il monte, il ne redescend pas.']] },
      scene: etage('B', 're') },
    { titre: 'Chez PC-B : la couche transport',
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
      texte: 'Le hub est l\'un des plus anciens appareils réseau : il relie plusieurs PC Ethernet sur un même réseau.',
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
      texte: `On remplace le hub par un <b>switch</b>. Il travaille à la couche 2 : il lit les adresses MAC. Il tient une <b>table d'adresses MAC</b> (aussi appelée table CAM, Content Addressable Memory), vide au démarrage.
        <p>Pour chaque trame : 1. il <b>apprend</b> avec l'@MAC source ; 2. il <b>transfère</b> avec l'@MAC de destination. PC-A renvoie sa trame pour PC-B.</p>`,
      q: { p: 'La trame arrive sur le port 1. Quelle ligne le switch écrit-il dans sa table ?', colonne: true, o: [
        ['aaaa.aaaa.aaaa → port 1', true, 'L\'@MAC source dit qui est branché derrière le port 1 : PC-A. C\'est la phase d\'apprentissage.'],
        ['bbbb.bbbb.bbbb → port 2', false, 'Le switch ne sait pas encore où est PC-B : rien dans cette trame ne le lui dit. Il n\'apprend que de l\'@MAC source.'],
        ['10.10.10.10 → port 1', false, 'Un switch de couche 2 ne lit pas les adresses IP.']] },
      scene(S) { centre2(S, 1, true); S.jeton(D.jeton('trame'), 'X'); } },
    { titre: 'Destination inconnue',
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
      texte: 'Chaque appareil garde en mémoire une <b>table ARP</b> (cache ARP) : des couples @IPv4 → @MAC, gardés environ 20 minutes.',
      q: { p: 'PC-C est sur le réseau local. Quelle correspondance PC-A cherche-t-il dans sa table ?', colonne: true, o: [
        ['L\'IP de PC-C → la MAC de PC-C', true, 'Destination locale : il cherche directement 10.10.10.30. Sa table est vide : il met le paquet en mémoire tampon et prépare une requête ARP.', 'C'],
        ['L\'IP de la passerelle → la MAC de R', false, 'Ce serait le cas pour une destination sur un autre réseau. PC-C est sur le même réseau que PC-A.', 'R'],
        ['La MAC de PC-C → le port du switch', false, 'Ça, c\'est la table du switch (niveau 2). La table ARP associe des IP à des MAC.']] },
      scene(S) { S.halo('A'); S.jeton(D.jeton('paquet'), 'A'); } },
    { titre: 'Préparer la requête ARP',
      texte: 'La requête ARP a quatre champs : @IPv4 source, @MAC source, @IPv4 cible, @MAC cible.',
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
      texte: 'La requête ARP est encapsulée dans une trame Ethernet.',
      q: { p: 'Quelle @MAC de destination met-on sur cette trame ?', colonne: true, o: [
        ['FFFF.FFFF.FFFF : tout le réseau', true, 'PC-A ne sait pas qui a 10.10.10.30 : il demande à tout le monde, en diffusion (broadcast).'],
        ['0000.0000.0000', false, 'Ce zéro est dans la requête (MAC cible inconnue). Une trame adressée à 0000.0000.0000 n\'arriverait chez personne.'],
        ['cccc.cccc.cccc', false, 'Si PC-A la connaissait, il n\'aurait pas besoin d\'ARP.']] },
      scene(S, r) { S.halo('A'); S.jeton(jARP(false), 'A'); if (r.repondu) S.bulle('A', 'Qui a 10.10.10.30 ?', { dx: 130, dy: -40 }); } },
    { titre: 'La diffusion', anim: true,
      texte: 'Le switch voit FFFF.FFFF.FFFF : il envoie la trame sur tous ses ports, sauf celui de PC-A. PC-B, PC-C et R la reçoivent.',
      async scene(S, r) { S.halo('X'); await diffuse(S, 'A', 'X', ['B', 'C', 'R'], jARP(false), r.anim); } },
    { titre: 'Pas pour moi',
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
      texte: 'PC-C trouve sa propre IP dans la requête. Avant de répondre, il profite de ce qu\'il vient d\'apprendre.',
      q: { p: 'Quelle ligne PC-C ajoute-t-il à sa table ARP ?', colonne: true, o: [
        ['10.10.10.10 → aaaa.aaaa.aaaa (PC-A)', true, 'La requête contient l\'IP et la MAC de PC-A : PC-C les note. Il saura lui répondre sans poser de question.'],
        ['10.10.10.30 → cccc.cccc.cccc (lui-même)', false, 'Un appareil connaît sa propre MAC : inutile de la mettre dans sa table.'],
        ['Aucune : il répond seulement', false, 'Il note PC-A : il en a besoin tout de suite pour adresser sa réponse.']] },
      scene(S, r) { S.halo('C'); S.jeton(jARP(false), 'C'); pastille(S, 'C', true); if (r.repondu) S.bulle('C', '10.10.10.30, c\'est moi', { dx: -150, dy: -40 }); } },
    { titre: 'La réponse ARP',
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
      texte: 'La couche réseau met le message dans un <b>paquet</b>.',
      q: { p: 'Quelle adresse IP de destination écris-tu sur le paquet ?', o: [
        ['10.10.10.1 — la passerelle', false, "La passerelle n'est qu'un passage. Le paquet doit porter l'adresse du destinataire final."],
        ['20.20.20.20 — PC-D', true, 'Les adresses IP désignent le départ et l\'arrivée de tout le voyage.', 'D'],
        ['20.20.20.1 — R1 côté droit', false, "C'est une interface du routeur, pas le destinataire du message."]] },
      scene(S, r) { S.halo('A'); S.jeton(D.jeton(r.repondu ? 'paquet' : 'data'), 'A'); } },
    { titre: 'Emballer la trame (frame)',
      texte: 'Pour voyager sur le câble, le paquet entre dans une <b>trame</b>. (PC-A connaît déjà les adresses MAC utiles grâce à ARP : niveau 3.)',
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
      texte: `R1 lit l'IP de destination, <b>20.20.20.20</b>, puis consulte sa table.
        ${H.table(['Réseau', 'Interface de sortie'], [['10.10.10.0/24', 'G0/0/0'], ['20.20.20.0/24', 'G0/0/1']])}`,
      q: { p: 'Par quelle interface le paquet sort-il ?', o: [
        ['G0/0/0', false, 'G0/0/0 mène au réseau 10.10.10.0, d\'où le paquet vient.'],
        ['G0/0/1', true, '20.20.20.20 appartient au réseau 20.20.20.0/24.']] },
      scene(S) { S.halo('R1'); S.jeton(D.jeton('paquet'), 'R1'); } },
    { titre: 'Une nouvelle trame',
      texte: 'R1 remballe le paquet dans une trame neuve pour le second réseau.',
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
