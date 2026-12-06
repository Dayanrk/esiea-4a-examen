/* Monde 1 · La Livraison — chapitre 1, partie 2 (couche transport) : niveaux 5 à 7.
   Exemples du cours : diapos 61-62 (Moodle, ports 50000 / 60000 → 443), 69-71 (poignée de main, fermeture, états),
   72-75 (en-tête TCP, processus serveur), 76-80 (fiabilité, fenêtre, MSS, encombrement), 81-87 (UDP, ports, netstat). */
(() => {
const { D, H } = JEU;
const ORANGE = '#d9691e', VERT = '#1f8a4c', VIOLET = '#6d28d9', ROUGE = '#c0362c', BLEU = '#2554c7', TEAL = '#0f766e';
const MONO = D.MONO;
// D.txt impose text-anchor="middle" : un second text-anchor serait ignoré, d'où cette variante.
const T = (x, y, t, o = '') => /text-anchor=/.test(o) ? `<text x="${x}" y="${y}" ${o}>${t}</text>` : D.txt(x, y, t, o);
const LISIBLE = 'stroke="#fff" stroke-width="5" paint-order="stroke" stroke-linejoin="round"';
const nb = n => Number(n).toLocaleString('fr-FR');

JEU.css(`
.m1t-flags{display:flex;gap:4px;margin:4px 0 2px;flex-wrap:wrap}
.m1t-flags span{font:800 12px var(--mono);border:1.5px solid var(--trait);border-radius:6px;padding:1px 6px;color:#9aa6bd;background:#fff}
.m1t-flags span.on{background:var(--segment);border-color:var(--segment);color:#fff}
.m1t-note{font-size:13.5px;color:var(--gris);margin:6px 0 0}
`);

/* ---------------- petits dessins communs ---------------- */
function badge(x, y, t, fond, encre, o = {}) {
  const tl = o.taille || 13, w = o.w || (String(t).length * tl * .62 + 22), h = o.h || 26;
  return `<g><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${fond}" stroke="${encre}" stroke-width="1.5"/>${T(x, y + tl * .36, t, `font-size="${tl}" font-weight="800" fill="${encre}" ${o.mono === false ? '' : MONO}`)}</g>`;
}
const croix = (x, y, t = 9) => `<path d="M${x - t} ${y - t}L${x + t} ${y + t}M${x + t} ${y - t}L${x - t} ${y + t}" stroke="${ROUGE}" stroke-width="4.5" stroke-linecap="round"/>`;
const tete = (x1, y1, x2, y2, c) => {
  const a = Math.atan2(y2 - y1, x2 - x1), t = 13, co = Math.cos(a), si = Math.sin(a), bx = x2 - co * t, by = y2 - si * t;
  return `<polygon points="${x2},${y2} ${bx - si * 6.5},${by + co * 6.5} ${bx + si * 6.5},${by - co * 6.5}" fill="${c}"/>`;
};
const petitJeton = (couche = 'segment') => `<g transform="scale(.62)">${D.jeton(couche)}</g>`;
/* boîte numérotée : un segment (violet) ou un datagramme UDP (vert d'eau) */
const boite = (n, o = {}) => `<g><rect x="-16" y="-14" width="32" height="28" rx="6" fill="${o.fond || '#dccbff'}" stroke="${o.trait || VIOLET}" stroke-width="2.5"/>${T(0, 5, n, `font-size="${String(n).length > 2 ? 10 : 13}" font-weight="800" fill="${o.encre || '#3b1a7a'}"`)}</g>`;
const DATAG = { fond: '#d7f3ef', trait: TEAL, encre: '#0b4f49' };
/* étiquette d'accusé de réception */
const ackJeton = t => { const w = t.length * 8.3 + 24; return `<g><rect x="${-w / 2}" y="-14" width="${w}" height="28" rx="14" fill="#d9f5e3" stroke="${VERT}" stroke-width="2.5"/>${T(0, 5, t, `font-size="13.5" font-weight="800" fill="#0f5132" ${MONO}`)}</g>`; };

/* flèche de (x1,y1) à (x2,y2) ; o.anim : un segment la parcourt et la flèche pousse derrière lui ; o.perdu : s'arrête à mi-chemin sur une croix */
async function trait(S, x1, y1, x2, y2, o = {}) {
  const c = o.couleur || ORANGE;
  const xe = o.perdu ? x1 + (x2 - x1) * .55 : x2, ye = o.perdu ? y1 + (y2 - y1) * .55 : y2;
  const lab = o.label ? T((x1 + x2) / 2 + (o.lx || 0), (y1 + y2) / 2 - 9, o.label, `font-size="${o.taille || 14}" font-weight="800" fill="${o.encre || c}" ${LISIBLE}`) : '';
  const ligne = (x, y) => `<path d="M${x1} ${y1}L${x} ${y}" stroke="${c}" stroke-width="3.5" stroke-linecap="round" ${o.pointille ? 'stroke-dasharray="8 7"' : ''}/>`;
  const g = S.dessine('<g></g>');
  const fin = () => { g.innerHTML = ligne(xe, ye) + (o.perdu ? croix(xe, ye) : tete(x1, y1, x2, y2, c)) + lab; };
  if (!o.anim) { fin(); return g; }
  g.innerHTML = ligne(x1, y1);
  const p = g.firstElementChild, j = S.dessine(`<g>${o.jeton || petitJeton()}</g>`);
  await S.tween(o.duree || 1100, k => {
    const x = x1 + (xe - x1) * k, y = y1 + (ye - y1) * k;
    p.setAttribute('d', `M${x1} ${y1}L${x} ${y}`); j.setAttribute('transform', `translate(${x} ${y - 2})`);
  });
  j.remove(); fin(); return g;
}
/* appareil dessiné dans la couche dynamique (les niveaux 7 changent d'appareils à chaque étape) */
function poste(S, k, type, x, y, nom, sous) {
  S.pose(k, x, y);
  const dy = type === 'serveur' ? 48 : 50;
  return S.dessine(`<g data-k="${k}" transform="translate(${x} ${y})"><ellipse class="halo" cy="2" rx="58" ry="46" fill="#ffd84d" opacity="0"/><ellipse cy="30" rx="42" ry="8" fill="#1b2440" opacity=".12"/>${D[type]}
    ${nom ? T(0, dy, nom, 'font-size="16" font-weight="800" fill="#1b2440"') : ''}${sous ? T(0, dy + 18, sous, `font-size="13.5" fill="#1b2440" ${MONO}`) : ''}</g>`);
}
const cibleAttr = (k, label, actif) => actif ? `data-k="${k}" class="cible" tabindex="0" role="button" aria-label="${label}"` : `data-k="${k}"`;

/* en-tête TCP dessiné comme sur la diapo 72 : 32 bits par ligne ; o.cibles = champs cliquables, o.juste = champ surligné */
function enteteTCP(S, x0, y0, W, o = {}) {
  const h = o.h || 32, u = W / 32, court = W < 450, ts = court ? 11 : 12.5;
  const champs = [['psrc', 'Port source (16)', 0, 16, 0], ['pdst', 'Port destination (16)', 16, 16, 0],
    ['seq', 'Numéro de séquence (32)', 0, 32, 1], ['ack', "Numéro d'accusé de réception (32)", 0, 32, 2],
    ['lg', court ? 'Lg' : 'Long. (4)', 0, 4, 3], ['res', court ? 'Rés.' : 'Réservé (6)', 4, 6, 3], ['ctl', court ? 'Ctrl' : 'Contrôle (6)', 10, 6, 3], ['fen', 'Fenêtre (16)', 16, 16, 3],
    ['chk', 'Somme de contrôle (16)', 0, 16, 4], ['urg', 'Urgent (16)', 16, 16, 4], ['opt', 'Options (0 ou 32)', 0, 32, 5]];
  const cibles = o.cibles || [];
  let s = '';
  for (const [k, lab, b, n, row] of champs) {
    const x = x0 + b * u, y = y0 + row * h, ok = o.juste === k, act = cibles.includes(k);
    s += `<g ${act ? cibleAttr(k, lab, true) : ''}><rect class="cadre" x="${x}" y="${y}" width="${n * u}" height="${h}" fill="${ok ? '#d9f5e3' : '#efe7ff'}" stroke="${ok ? VERT : VIOLET}" stroke-width="${ok ? 3 : 1.5}"/>${T(x + n * u / 2, y + h / 2 + ts * .36, lab, `font-size="${ts}" font-weight="${act || ok ? 800 : 600}" fill="${ok ? '#0f5132' : '#3b1a7a'}"`)}</g>`;
  }
  s += `<rect x="${x0}" y="${y0 + 6 * h}" width="${W}" height="${h}" fill="#eef1f6" stroke="#9aa6bd" stroke-width="1.5"/>${T(x0 + W / 2, y0 + 6.5 * h + 4, "Données de l'application (taille variable)", `font-size="${ts}" fill="#55607a"`)}`;
  return S.dessine(`<g>${s}</g>`);
}

/* =====================================================================
   Niveau 5 · La poignée de main — TCP, connexion, en-tête, fermeture
   ===================================================================== */
const XC = 150, XS = 750, YT = 186, YB = 452;
const COUL_ETAT = { CLOSED: ['#eef1f6', '#55607a'], LISTEN: ['#dbe7ff', BLEU], SYN_SENT: ['#fff3c4', '#92400e'], SYN_RECEIVED: ['#fff3c4', '#92400e'], ESTABLISHED: ['#d9f5e3', '#157347'] };
const etatBadge = (x, nom) => { const [f, e] = COUL_ETAT[nom] || ['#ffe8d1', '#b45309']; return badge(x, 166, nom, f, e, { taille: 12.5 }); };
const etats = (S, c, s) => { const g = S.dessine(`<g>${etatBadge(XC, c)}${etatBadge(XS, s)}</g>`); g.maj = (a, b) => { g.innerHTML = etatBadge(XC, a) + etatBadge(XS, b); }; return g; };
function axes(S) {
  S.dessine(`<g>${[XC, XS].map(x => `<path d="M${x} ${YT}V${YB}" stroke="#9aa6bd" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>`).join('')}
    <path d="M40 205V430" stroke="#c4cddd" stroke-width="2.5"/>${tete(40, 205, 40, 438, '#c4cddd')}${T(40, 196, 'temps', 'font-size="12" fill="#8a96b0"')}</g>`);
}
const POIGNEE = [
  { de: 'C', y: 208, label: '① SYN · Seq = x' },
  { de: 'S', y: 266, label: '② SYN-ACK · Seq = y, Ack = x + 1' },
  { de: 'C', y: 324, label: '③ ACK · Seq = x + 1, Ack = y + 1' }];
const FERME = [{ de: 'C', y: 226, label: '① FIN' }, { de: 'S', y: 276, label: '② ACK' }, { de: 'S', y: 326, label: '③ FIN' }, { de: 'C', y: 376, label: '④ ACK' }];
const fl = (S, f, anim) => { const [x1, x2] = f.de === 'C' ? [XC, XS] : [XS, XC]; return trait(S, x1, f.y, x2, f.y + 24, { couleur: f.de === 'C' ? ORANGE : VERT, label: f.label, anim }); };
async function poignee(S, n, animDernier) { for (let i = 0; i < n; i++) await fl(S, POIGNEE[i], animDernier && i === n - 1); }
const etablie = S => S.dessine(badge(450, 392, '✓ Connexion établie', '#d9f5e3', '#157347', { taille: 14, mono: false }));
const plusTard = S => S.dessine(T(450, 200, '… plus tard : la page Moodle est chargée …', 'font-size="13.5" font-style="italic" fill="#55607a"'));
async function fermeture(S, n, animDes = 99) { for (let i = 0; i < n; i++) await fl(S, FERME[i], i >= animDes); }

const FLAGS = ['URG', 'ACK', 'PSH', 'RST', 'SYN', 'FIN'];
const flags = on => `<div class="m1t-flags">${FLAGS.map(f => `<span class="${on.includes(f) ? 'on' : ''}">${f}</span>`).join('')}</div>`;
const seg = (titre, ps, pd, seq, ack, on) => H.env('segment', titre, 'couche 4 · transport',
  H.champ('Port source', ps) + H.champ('Port destination', pd) + (seq != null ? H.champ('N° de séquence', seq) : '') +
  (ack != null ? H.champ("N° d'accusé de réception", ack) : '') + '<div class="champ"><span>Bits de contrôle</span></div>' + flags(on));
const T_POIGNEE = H.table(['Segment', 'Bits', 'Seq', 'Ack'], [['① PC → serveur', 'SYN', 'x', '—'], ['② serveur → PC', 'SYN, ACK', 'y', 'x + 1'], ['③ PC → serveur', 'ACK', 'x + 1', 'y + 1']]);
const T_FERME = H.table(['Segment', 'Sens', 'Bits'], [['①', 'PC → serveur', 'FIN'], ['②', 'serveur → PC', 'ACK'], ['③', 'serveur → PC', 'FIN'], ['④', 'PC → serveur', 'ACK']]);

JEU.niveau('m1-n5', {
  notions: 'TCP : poignée de main, en-tête, fermeture',
  vue: '0 0 900 465',
  panneauTitre: 'Le segment en cours',
  description: 'Ton PC et le serveur Moodle, chacun avec sa ligne du temps',
  init(S) {
    S.appareil('C', 'pc', XC, 75, { nom: 'Ton PC', sous: '10.0.0.10', fiche: '<b>Ton PC (client)</b><br>IP 10.0.0.10 · MAC AA:AA:AA:AA:AA:AA<br>Port source : 50000, choisi par le système' });
    S.appareil('S', 'serveur', XS, 75, { nom: 'Serveur Moodle', sous: '20.0.0.20', fiche: "<b>Serveur Moodle</b><br>IP 20.0.0.20 · MAC BB:BB:BB:BB:BB:BB<br>Service HTTPS à l'écoute sur le port 443" });
  },
  panneau(r) {
    const i = r.i, ok = r.repondu;
    switch (i) {
      case 0: return H.vide("Aucun segment n'est encore parti.") + H.table(['État', 'Sens'], [['CLOSED', 'connexion fermée'], ['LISTEN', "à l'écoute d'un port"]]);
      case 1: return ok ? H.table(['Champ', 'Sert à'], [['Port source', "désigner l'application qui envoie"], ['Port destination', "désigner l'application qui reçoit"],
        ['N° de séquence', 'remettre les données dans l\'ordre'], ["N° d'accusé", 'dire quel octet est attendu ensuite'], ['Bits de contrôle', 'SYN, ACK, FIN… : le rôle du segment'],
        ['Fenêtre', 'octets que le récepteur peut accepter'], ['Somme de contrôle', 'détecter les erreurs']]) : H.vide("Clique sur un champ de l'en-tête dans la scène.");
      case 2: return H.table(['Port ouvert', 'Service'], [['443', 'HTTPS (Moodle)'], ['25', 'SMTP (courrier)']].concat(ok ? [['443 ?', '<b>refusé</b> : déjà pris']] : []));
      case 3: return seg('① PC → serveur', '50000', '443', 'x', '—', ok ? ['SYN'] : []) + (ok ? '' : '<p class="m1t-note">Quel bit allumer ?</p>');
      case 4: return seg('② serveur → PC', ok ? '443' : '?', ok ? '50000' : '?', '?', '?', []);
      case 5: return seg('② serveur → PC', '443', '50000', ok ? 'y' : '?', ok ? 'x + 1' : '?', ok ? ['SYN', 'ACK'] : []);
      case 6: return seg('③ PC → serveur', '50000', '443', ok ? 'x + 1' : '?', ok ? 'y + 1' : '?', ok ? ['ACK'] : []);
      case 7: return T_POIGNEE;
      case 8: return seg('① PC → serveur', '50000', '443', null, null, ok ? ['FIN'] : []);
      case 9: return ok ? T_FERME : seg('① PC → serveur', '50000', '443', null, null, ['FIN']);
      default: return '<p class="m1t-note">Ouverture</p>' + T_POIGNEE + '<p class="m1t-note">Fermeture</p>' + T_FERME;
    }
  },
  etapes: [
    { titre: 'La mission',
      texte: `Tu ouvres Moodle. Ton PC (10.0.0.10) doit parler au <b>serveur Moodle</b> (20.0.0.20), à son service HTTPS, sur le <b>port 443</b>.<br>
        Avec TCP (Transmission Control Protocol), on n'envoie pas la page tout de suite. TCP est <b>orienté connexion</b> (connection-oriented) : il ouvre d'abord une connexion, comme on décroche avant de parler.
        <br>Sous chaque machine, son <b>état</b> : ton PC est fermé (CLOSED), le serveur écoute (LISTEN).`,
      scene(S) { axes(S); etats(S, 'CLOSED', 'LISTEN'); S.halo('C', 'S'); } },
    { titre: "L'en-tête TCP (header)",
      texte: 'Chaque segment TCP ajoute <b>20 octets</b> (160 bits) d\'en-tête devant les données de l\'application. Voici ses champs, 32 bits par ligne.',
      q: { p: "Sur le serveur tournent plusieurs services. Clique sur le champ qui désigne l'application qui doit recevoir ce segment.", o: [
        ['Port source', false, "Il désigne l'application qui envoie, sur ton PC (ici 50000).", 'psrc'],
        ['Port destination', true, "16 bits qui identifient l'application de destination : ici 443, le service HTTPS de Moodle.", 'pdst'],
        ['Numéro de séquence', false, 'Il sert à remettre les données dans l\'ordre (réassemblage), pas à choisir l\'application.', 'seq'],
        ['Bits de contrôle', false, 'Ces 6 indicateurs (SYN, ACK, FIN…) disent à quoi sert le segment, pas à qui il est destiné.', 'ctl']] },
      scene(S, r) {
        S.dessine(`<rect x="150" y="150" width="600" height="300" rx="18" fill="#fff" stroke="#d6deee" stroke-width="2"/>${T(450, 178, 'En-tête TCP : 20 octets (160 bits) devant les données', 'font-size="15" font-weight="800" fill="#1b2440"')}`);
        enteteTCP(S, 180, 194, 540, { cibles: r.repondu ? [] : ['psrc', 'pdst', 'seq', 'ctl'], juste: r.repondu ? 'pdst' : null });
      } },
    { titre: 'Un port par service',
      texte: `Le serveur Moodle sert aussi le courrier (SMTP, port 25). Chaque application serveur a son <b>numéro de port</b>, attribué automatiquement ou configuré par l'administrateur.
        Quand un port est ouvert, la couche transport lui remet les segments qui lui sont adressés.`,
      q: { p: 'Un nouveau service veut écouter, lui aussi, sur le port 443 de ce serveur. Est-ce possible ?', colonne: true, o: [
        ['Oui, les deux services se partageront les segments', false, "Le segment n'aurait plus de destinataire unique : la couche transport ne saurait pas à quelle application le remettre."],
        ['Non : deux services ne peuvent pas partager le même port sur un même serveur', true, 'Un port ouvert = une application. Le serveur peut en revanche ouvrir plusieurs ports à la fois : 443 pour HTTPS, 25 pour SMTP…'],
        ["Non : un serveur ne peut ouvrir qu'un seul port", false, 'Faux : un serveur peut avoir plusieurs ports ouverts en même temps, chacun associé à un service différent.']] },
      scene(S, r) {
        axes(S); etats(S, 'CLOSED', 'LISTEN'); S.halo('S');
        S.dessine(badge(610, 232, '443 · HTTPS', '#dbe7ff', BLEU, { w: 150 }) + badge(610, 280, '25 · SMTP', '#dbe7ff', BLEU, { w: 150 }) +
          `<path d="M685 232H750M685 280H750" stroke="${BLEU}" stroke-width="2.5"/>`);
        S.dessine(`<g><rect x="535" y="315" width="150" height="28" rx="14" fill="#fff" stroke="#9aa6bd" stroke-width="2" stroke-dasharray="6 5"/>${T(610, 334, '443 · nouveau ?', `font-size="13" font-weight="800" fill="#55607a" ${MONO}`)}${r.repondu ? croix(700, 329, 9) + T(610, 365, 'refusé : 443 déjà pris', `font-size="13" font-weight="800" fill="${ROUGE}"`) : ''}</g>`);
      } },
    { titre: 'Temps ① : SYN', anim: true,
      texte: "Ton PC choisit un numéro de séquence de départ, qu'on appelle <b>x</b>, et demande l'ouverture d'une session avec le serveur.",
      q: { p: 'Quel indicateur (flag) ton PC allume-t-il dans ce premier segment ?', o: [
        ['SYN', true, "SYN (synchronize) synchronise les numéros de séquence : « j'ouvre une session, je commence à x ». Ton PC passe à l'état SYN_SENT."],
        ['ACK', false, "ACK accuse réception. Ton PC n'a encore rien reçu : il n'a rien à acquitter."],
        ['FIN', false, "FIN sert à fermer : plus de données à envoyer. On n'a même pas commencé."],
        ['RST', false, "RST réinitialise une connexion en cas d'erreur ou de délai dépassé. Rien ne va mal ici."]] },
      async scene(S, r) {
        axes(S); const e = etats(S, r.repondu ? 'SYN_SENT' : 'CLOSED', 'LISTEN'); S.halo('C');
        if (r.repondu) { await poignee(S, 1, r.anim); }
        e.maj(r.repondu ? 'SYN_SENT' : 'CLOSED', 'LISTEN');
      } },
    { titre: 'Les ports de la réponse',
      texte: 'Le SYN est arrivé au port 443. Le serveur prépare sa réponse, qui doit revenir au bon programme de ton PC.',
      q: { p: 'Quels ports porte la réponse du serveur ?', colonne: true, o: [
        ['Source 50000 → destination 443', false, "Ce sont les ports de ton segment à toi. La réponse va dans l'autre sens."],
        ['Source 443 → destination 50000', true, 'Le serveur reprend le port source de ta demande comme port de destination : la réponse revient au programme de ton PC qui attend sur le port 50000.'],
        ['Source 443 → destination 443', false, "443 est le port du service sur le serveur. Sur ton PC, le programme qui attend la réponse utilise le port 50000."]] },
      async scene(S, r) {
        axes(S); etats(S, 'SYN_SENT', 'LISTEN'); S.halo('S'); await poignee(S, 1, false);
        if (r.repondu) S.dessine(badge(600, 300, '443 → 50000', '#d9f5e3', VERT, { taille: 14 }));
      } },
    { titre: 'Temps ② : SYN-ACK', anim: true,
      texte: 'Le serveur fait deux choses dans un seul segment : il accuse réception de ton SYN, et il demande lui aussi l\'ouverture d\'une session vers toi.',
      q: { p: 'Que contient ce segment ?', colonne: true, o: [
        ['SYN-ACK · Seq = y, Ack = x + 1', true, "Le serveur choisit son propre numéro de départ y (SYN) et annonce le prochain octet qu'il attend de toi, x + 1 (ACK). Il passe à l'état SYN_RECEIVED."],
        ['ACK · Ack = x + 1', false, "L'accusé est juste, mais il manque le SYN : le serveur doit aussi ouvrir sa propre session vers toi."],
        ['SYN-ACK · Seq = x, Ack = y', false, "Chaque côté choisit son propre numéro : le serveur ne reprend pas x. Et Ack annonce le prochain octet attendu, donc x + 1."]] },
      async scene(S, r) {
        axes(S); etats(S, 'SYN_SENT', r.repondu ? 'SYN_RECEIVED' : 'LISTEN'); S.halo('S');
        await poignee(S, r.repondu ? 2 : 1, r.anim);
      } },
    { titre: 'Temps ③ : ACK', anim: true,
      texte: 'Ton PC reçoit SYN-ACK (Seq = y, Ack = x + 1). Il répond par un dernier segment ACK.',
      q: { p: 'Quels numéros porte ce dernier segment ?', colonne: true, o: [
        ['Seq = x + 1, Ack = y + 1', true, 'Ton PC continue sa propre numérotation (x + 1, ce que le serveur attend) et acquitte le SYN du serveur : prochain octet attendu, y + 1.'],
        ['Seq = x + 1, Ack = y', false, 'Ack annonce le prochain octet attendu, donc un de plus que le numéro reçu : y + 1.'],
        ['Seq = y + 1, Ack = x + 1', false, "C'est inversé : Seq suit ta propre numérotation (partie de x), Ack suit celle du serveur (partie de y)."]] },
      async scene(S, r) {
        axes(S); const e = etats(S, 'SYN_SENT', 'SYN_RECEIVED'); S.halo('C');
        await poignee(S, r.repondu ? 3 : 2, r.anim);
        if (r.repondu) { e.maj('ESTABLISHED', 'ESTABLISHED'); etablie(S); }
      } },
    { titre: 'Pourquoi trois temps ?',
      texte: 'La connexion est établie (ESTABLISHED des deux côtés). Les données de la page peuvent maintenant circuler.',
      q: { p: 'Pourquoi cette poignée de main en trois temps (three-way handshake) avant d\'envoyer la page ?', colonne: true, o: [
        ["Chacun annonce son numéro de départ et vérifie que l'autre l'a reçu", true, 'SYN de toi, ACK + SYN du serveur, ACK de toi : les deux sens sont ouverts et synchronisés. TCP peut maintenant suivre chaque octet de la conversation.'],
        ['Pour envoyer la page Moodle en trois morceaux', false, 'Aucune donnée de la page ne voyage pendant la poignée de main : seulement des en-têtes.'],
        ["Pour trouver le chemin jusqu'au serveur", false, 'Trouver le chemin, c\'est le routage, à la couche 3 (chapitre 3). TCP ne choisit pas la route.']] },
      async scene(S) { axes(S); etats(S, 'ESTABLISHED', 'ESTABLISHED'); await poignee(S, 3, false); etablie(S); } },
    { titre: 'Fermer : ① FIN', anim: true,
      texte: "Plus tard, la page est chargée. Ton PC n'a plus de données à envoyer : il ferme la conversation. (La fin peut être lancée par le client ou par le serveur.)",
      q: { p: 'Quel segment ton PC envoie-t-il ?', o: [
        ['FIN', true, "FIN : « je n'ai plus de données à envoyer ». Ton PC passe à l'état FIN_WAIT_1."],
        ['RST', false, "RST coupe brutalement, en cas d'erreur ou de délai dépassé. Ici tout s'est bien passé : on ferme proprement."],
        ['SYN', false, 'SYN ouvre une session. On veut la fermer.']] },
      async scene(S, r) {
        axes(S); plusTard(S); etats(S, r.repondu ? 'FIN_WAIT_1' : 'ESTABLISHED', 'ESTABLISHED'); S.halo('C');
        if (r.repondu) await fermeture(S, 1, r.anim ? 0 : 99);
      } },
    { titre: 'Quatre échanges', anim: true,
      texte: 'Le serveur vient de recevoir ton FIN.',
      q: { p: 'Que se passe-t-il ensuite ?', colonne: true, o: [
        ['Il répond ACK, puis envoie son propre FIN, que ton PC acquitte par un ACK', true, 'Chaque sens de la conversation se ferme séparément : FIN puis ACK dans un sens, FIN puis ACK dans l\'autre. Quatre segments en tout.'],
        ['Il coupe tout, sans rien répondre', false, 'Sans ACK, ton PC ne saurait pas que son FIN est arrivé : TCP accuse réception de chaque étape.'],
        ['Il renvoie un SYN pour rouvrir la session', false, "Personne n'a demandé de nouvelle session : on est en train de fermer."]] },
      async scene(S, r) {
        axes(S); plusTard(S); const e = etats(S, 'FIN_WAIT_1', 'ESTABLISHED');
        await fermeture(S, 1);
        if (!r.repondu) return;
        if (!r.anim) { await fermeture(S, 4); e.maj('TIME_WAIT', 'CLOSED'); return; }
        await fl(S, FERME[1], true); e.maj('FIN_WAIT_2', 'CLOSE_WAIT');
        await fl(S, FERME[2], true); e.maj('FIN_WAIT_2', 'LAST_ACK');
        await fl(S, FERME[3], true); e.maj('TIME_WAIT', 'CLOSED');
      } },
    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu as ouvert puis fermé une conversation TCP complète. Après une courte attente (TIME_WAIT), ton PC repasse lui aussi à CLOSED.' +
        H.cle('TCP ouvre une connexion en 3 temps (SYN, SYN-ACK, ACK) et la ferme en 4 (FIN, ACK, FIN, ACK). Les ports désignent les applications ; Seq et Ack suivent les octets échangés.'),
      async scene(S) { axes(S); plusTard(S); etats(S, 'CLOSED', 'CLOSED'); await fermeture(S, 4); } }
  ]
});

/* =====================================================================
   Niveau 6 · Colis perdu ! — ordre, perte, retransmission, MSS, fenêtre, encombrement
   ===================================================================== */
const YR = 150, XR0 = 140, XR1 = 760;
function route(S) {
  S.dessine(`<g><path d="M${XR0} ${YR}H${XR1}" stroke="#d3dbeb" stroke-width="18" stroke-linecap="round"/><path d="M${XR0} ${YR}H${XR1}" stroke="#fff" stroke-width="2.5" stroke-dasharray="10 12"/></g>`);
}
const caseSeg = (n, e) => {
  if (e === 'ok' || e === 'double') return `<rect x="-17" y="-17" width="34" height="34" rx="7" fill="#d9f5e3" stroke="#157347" stroke-width="2.5"/>${T(0, 5, n, 'font-size="14" font-weight="800" fill="#0f5132"')}${e === 'double' ? `<g transform="translate(14 -19)"><rect x="-13" y="-9" width="26" height="18" rx="9" fill="#b45309"/>${T(0, 4, '×2', 'font-size="11" font-weight="800" fill="#fff"')}</g>` : ''}`;
  if (e === 'perdu') return `<rect x="-17" y="-17" width="34" height="34" rx="7" fill="#fdebea" stroke="${ROUGE}" stroke-width="2" stroke-dasharray="5 4"/>${T(0, 5, n, 'font-size="14" font-weight="800" fill="#b42318"')}`;
  return `<rect x="-17" y="-17" width="34" height="34" rx="7" fill="#fff" stroke="#b8c2d6" stroke-width="2" stroke-dasharray="5 4"/>${T(0, 5, n, 'font-size="14" font-weight="700" fill="#9aa6bd"')}`;
};
/* étagère de réception de PC-B : et = {numéro: 'ok' | 'perdu' | 'double'} */
function etagere(S, et = {}, { n = 12, titre = 'Reçu par PC-B', y = 334 } = {}) {
  const e = { ...et };
  const g = S.dessine(`<g>${T(450, y - 46, titre, 'font-size="15" font-weight="800" fill="#1b2440"')}${Array.from({ length: n }, (_, i) =>
    `<g data-n="${i + 1}" transform="translate(${450 + (i - (n - 1) / 2) * 40} ${y})">${caseSeg(i + 1, e[i + 1])}</g>`).join('')}</g>`);
  g.maj = (k, v) => { e[k] = v; g.querySelector(`[data-n="${k}"]`).innerHTML = caseSeg(k, v); };
  g.recoit = k => g.maj(k, e[k] === 'ok' || e[k] === 'double' ? 'double' : 'ok');
  return g;
}
const remplis = (de, a, v = 'ok', base = {}) => { const o = { ...base }; for (let k = de; k <= a; k++) o[k] = v; return o; };
const marquesPerte = (S, nums) => nums.forEach((n, i) => S.dessine(`<g>${croix(420 + i * 40, YR, 10)}${T(420 + i * 40, YR - 20, n, 'font-size="12" font-weight="800" fill="#b42318"')}</g>`));
/* envoie des segments numérotés de A vers B, l'un après l'autre */
async function envoi(S, nums, { perdus = [], et = null, gap = 260, duree = 1300, style } = {}) {
  await Promise.all(nums.map(async (n, i) => {
    await S.pause(i * gap);
    const perdu = perdus.includes(n), xf = perdu ? 420 + perdus.indexOf(n) * 40 : XR1;
    const j = S.dessine(`<g transform="translate(${XR0} ${YR})">${boite(n, style)}</g>`);
    await S.tween(perdu ? duree * .55 : duree, k => j.setAttribute('transform', `translate(${XR0 + (xf - XR0) * k} ${YR})`));
    if (perdu) {
      j.insertAdjacentHTML('beforeend', croix(0, 0, 12));
      await S.tween(450, k => { j.setAttribute('transform', `translate(${xf} ${YR + 46 * k})`); j.style.opacity = 1 - k; });
      j.remove(); S.dessine(`<g>${croix(xf, YR, 10)}${T(xf, YR - 20, n, 'font-size="12" font-weight="800" fill="#b42318"')}</g>`);
    } else { j.remove(); et?.recoit(n); }
  }));
}
/* accusé de réception qui revient de B vers A, sur la voie du bas */
async function ack(S, t, anim, y = YR + 46) {
  const w = t.length * 8.3 + 24, xa = XR0 + w / 2 + 4, xd = XR1 - w / 2;
  const j = S.dessine(ackJeton(t));
  if (!anim) { j.setAttribute('transform', `translate(${xa} ${y})`); return j; }
  await S.tween(1300, k => j.setAttribute('transform', `translate(${xd + (xa - xd) * k} ${y})`));
  return j;
}
/* chronomètre de retransmission au-dessus de PC-A ; fr = fraction écoulée */
const chrono = (fr, rouge) => {
  const a = Math.min(fr, .999) * 2 * Math.PI, R = 22, x = R * Math.sin(a), y = -R * Math.cos(a);
  return `<g transform="translate(250 70)"><rect x="-6" y="-38" width="12" height="9" rx="2" fill="#1b2440"/><circle r="28" fill="#fff" stroke="${rouge ? ROUGE : '#1b2440'}" stroke-width="3.5"/>
    <path d="M0 0L0 ${-R}A${R} ${R} 0 ${a > Math.PI ? 1 : 0} 1 ${x} ${y}Z" fill="${rouge ? '#f6b8b2' : '#ffe08a'}"/><path d="M0 0L${x} ${y}" stroke="#1b2440" stroke-width="3" stroke-linecap="round"/><circle r="3.5" fill="#1b2440"/>
    ${T(0, 46, rouge ? 'délai dépassé !' : 'minuteur', `font-size="13" font-weight="800" fill="${rouge ? ROUGE : '#55607a'}"`)}</g>`;
};
/* règle des octets (diapo 78) : 0 à 15 000 octets */
const X0 = 110, X1 = 790, Y_REGLE = 360, oct = n => X0 + (X1 - X0) * n / 15000;
function regle(S, { blocs = [], fen = null, ancienne = null } = {}) {
  let s = `<path d="M${X0} ${Y_REGLE}H${X1}" stroke="#1b2440" stroke-width="2.5"/>`;
  for (let n = 0; n <= 15000; n += 2500) s += `<path d="M${oct(n)} ${Y_REGLE}v7" stroke="#1b2440" stroke-width="2"/>${T(oct(n), Y_REGLE + 22, nb(n), 'font-size="12" fill="#55607a"')}`;
  s += T(450, Y_REGLE + 42, 'numéro des octets du fichier', 'font-size="12.5" font-style="italic" fill="#55607a"');
  for (const b of blocs) s += `<rect x="${oct(b.de - 1)}" y="${Y_REGLE - 24}" width="${oct(b.a) - oct(b.de - 1)}" height="22" rx="4" fill="${b.ok ? '#d9f5e3' : '#ffe2c6'}" stroke="${b.ok ? VERT : ORANGE}" stroke-width="2"/>${T((oct(b.de - 1) + oct(b.a)) / 2, Y_REGLE - 8, nb(b.a - b.de + 1), `font-size="11" font-weight="800" fill="${b.ok ? '#0f5132' : '#8a3a07'}"`)}`;
  if (ancienne) s += `<rect x="${oct(ancienne[0] - 1)}" y="${Y_REGLE - 62}" width="${oct(ancienne[1]) - oct(ancienne[0] - 1)}" height="26" rx="6" fill="none" stroke="#9aa6bd" stroke-width="2" stroke-dasharray="6 5"/>`;
  const g = S.dessine(`<g>${s}<g class="fen"></g></g>`);
  g.fenetre = (a, b) => {
    g.querySelector('.fen').innerHTML = `<rect x="${oct(a - 1)}" y="${Y_REGLE - 62}" width="${oct(b) - oct(a - 1)}" height="26" rx="6" fill="#fff3d6" stroke="#b45309" stroke-width="2.5"/>${T((oct(a - 1) + oct(b)) / 2, Y_REGLE - 44, `fenêtre d'envoi : octets ${nb(a)} à ${nb(b)}`, 'font-size="12.5" font-weight="800" fill="#8a3a07"')}`;
  };
  if (fen) g.fenetre(...fen);
  return g;
}
const PROMESSES = [['Numéroter', 'chaque segment porte un numéro'], ['Accuser réception', 'le destinataire renvoie un ACK'], ['Retransmettre', "ce qui n'est pas acquitté à temps"],
  ['Remettre en ordre', 'les segments arrivés dans le désordre'], ['Contrôler le flux', 'envoyer au rythme du destinataire']];
const FLUX = [['A → B', 'Seq 1 · 1 460 octets', 'B reçoit 1 à 1 460'], ['A → B', 'Seq 1 461 · 1 460 octets', 'B reçoit 1 461 à 2 920'],
  ['B → A', 'ACK 2 921 · fenêtre 10 000', 'A peut envoyer jusqu\'à 12 920'], ['A → B', 'Seq 2 921 · 1 460 octets', 'B reçoit 2 921 à 4 380'], ['B → A', 'ACK 4 381 · fenêtre 10 000', 'A peut envoyer jusqu\'à 14 380']];

JEU.niveau('m1-n6', {
  notions: 'ordre, perte, retransmission, MSS, fenêtre, encombrement',
  vue: '0 0 900 420',
  panneauTitre: 'Ce que TCP garantit',
  description: 'PC-A envoie des segments numérotés à PC-B sur une route',
  init(S) {
    S.appareil('A', 'pc', 70, YR, { nom: 'PC-A', fiche: '<b>PC-A</b> : il envoie le fichier.' });
    S.appareil('B', 'pc', 830, YR, { nom: 'PC-B', fiche: '<b>PC-B</b> : il reçoit le fichier et renvoie les accusés de réception.' });
  },
  panneau(r) {
    const i = r.i, ok = r.repondu;
    const vu = [[0], [3], [0, 1], [1], [2], [1, 2], [2], [4], [1, 4], [4], [4], [0, 1, 2, 3, 4]][i];
    let h = H.table(null, PROMESSES.map(([a, b]) => [`<b>${a}</b>`, b]), { vu });
    if (i === 7) h += ok ? H.table(null, [['Paquet IP (MTU)', '1 500 octets'], ['− en-tête IPv4', '20 octets'], ['− en-tête TCP', '20 octets'], ['<b>= MSS</b>', '<b>1 460 octets</b>']]) : '';
    if (i === 8) h += H.table(['Sens', 'Segment', 'Effet'], FLUX.slice(0, ok ? 3 : 2).map((l, j) => j === 2 ? [l[0], l[1], '?'] : l));
    if (i === 9) h += H.table(['Sens', 'Segment', 'Effet'], ok ? FLUX : FLUX.slice(0, 3).map((l, j) => j === 2 ? [l[0], l[1], '?'] : l), { vu: 2 });
    if (i === 10 && ok) h += '<p class="m1t-note">Moins d\'octets en vol avant chaque ACK : moins de pertes sur un réseau encombré.</p>';
    return h;
  },
  etapes: [
    { titre: 'La mission',
      texte: `PC-A envoie un gros fichier à PC-B. Le fichier ne tient pas dans un seul segment : TCP le <b>découpe en segments numérotés</b> (segmentation).
        Ta mission : comprendre comment TCP garantit que <b>tout arrive, dans l'ordre et sans perte</b>, même quand le réseau se trompe.`,
      scene(S) {
        route(S); S.halo('A');
        S.dessine(`<g transform="translate(240 70)"><path d="M-22 -30h32l14 14v46h-46z" fill="#fff" stroke="#157347" stroke-width="3"/><path d="M10 -30v14h14" fill="none" stroke="#157347" stroke-width="2.5"/>${T(0, 50, 'le fichier', 'font-size="13" fill="#55607a"')}</g>`);
        S.dessine(`<g>${T(450, 290, 'Découpé en segments numérotés', 'font-size="15" font-weight="800" fill="#1b2440"')}${Array.from({ length: 10 }, (_, i) => `<g transform="translate(${450 + (i - 4.5) * 44} 330)">${boite(i + 1)}</g>`).join('')}</g>`);
      } },
    { titre: 'Arrivés dans le désordre', anim: true,
      texte: `Ici le fichier fait 6 segments. Ils ne prennent pas tous la même route : certains passent par des routeurs plus lents.
        Chez PC-B, ils arrivent dans l'ordre <b>1, 2, 6, 5, 4, 3</b>.`,
      q: { p: 'Que fait TCP chez PC-B avant de donner le fichier à l\'application ?', colonne: true, o: [
        ['Il remet les segments dans l\'ordre grâce à leur numéro', true, 'Chaque segment porte un numéro de séquence : TCP réordonne 1 à 6 avant de livrer. Livraison garantie et ordonnée.'],
        ['Il les donne tels quels à l\'application', false, "L'application recevrait un fichier mélangé. C'est ce que ferait UDP, qui livre les données comme elles arrivent."],
        ['Il jette tout et redemande le fichier', false, 'Rien n\'est perdu : tous les segments sont là, seulement dans le désordre. Les numéros suffisent à les ranger.']] },
      async scene(S, r) {
        S.halo('B');
        const rt = '<g transform="scale(.5)">' + D.rt + '</g>', R = [[300, 70], [600, 70], [300, 230], [600, 230]];
        S.dessine(`<g fill="none" stroke-linecap="round">
          <path d="M130 140L300 70L600 70L770 140" stroke="#d3dbeb" stroke-width="10"/><path d="M130 160L300 230L600 230L770 160" stroke="#d3dbeb" stroke-width="10"/><path d="M300 70L600 230" stroke="#e4e9f3" stroke-width="7"/></g>
          ${R.map(([x, y]) => `<g transform="translate(${x} ${y})">${rt}</g>`).join('')}
          ${T(450, 58, 'route rapide : 1, 2', 'font-size="13" font-weight="700" fill="#55607a"')}${T(450, 256, 'routes plus lentes : 3, 4, 5, 6', 'font-size="13" font-weight="700" fill="#55607a"')}`);
        const arr = [1, 2, 6, 5, 4, 3], xs = i => 450 + (i - 2.5) * 46;
        S.dessine(`<g>${T(110, 314, "ordre d'arrivée", 'font-size="13.5" font-weight="800" fill="#1b2440" text-anchor="start"')}${T(110, 384, 'livré par TCP', 'font-size="13.5" font-weight="800" fill="#1b2440" text-anchor="start"')}
          ${[0, 1, 2, 3, 4, 5].map(i => `<g transform="translate(${xs(i)} 380)">${caseSeg(i + 1, '')}</g>`).join('')}</g>`);
        S.dessine(`<g opacity=".3">${arr.map((n, i) => `<g transform="translate(${xs(i)} 310)">${boite(n)}</g>`).join('')}</g>`);
        const bs = arr.map((n, i) => S.dessine(`<g transform="translate(${xs(i)} 310)">${boite(n)}</g>`));
        if (!r.repondu) return;
        const fin = (b, n, k) => { const i = arr.indexOf(n); b.setAttribute('transform', `translate(${xs(i) + (xs(n - 1) - xs(i)) * k} ${310 + 70 * k})`); };
        if (!r.anim) { bs.forEach((b, i) => fin(b, arr[i], 1)); return; }
        await S.tween(1400, k => bs.forEach((b, i) => fin(b, arr[i], k)));
      } },
    { titre: 'Deux segments perdus', anim: true,
      texte: 'Retour au fichier de 10 segments. PC-A les envoie l\'un après l\'autre… mais les segments <b>3 et 4 se perdent</b> en route (un routeur surchargé les a jetés).',
      async scene(S, r) {
        route(S); S.halo('B');
        if (!r.anim) { marquesPerte(S, [3, 4]); etagere(S, { ...remplis(1, 10), 3: 'perdu', 4: 'perdu' }); return; }
        const et = etagere(S, {});
        await envoi(S, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], { perdus: [3, 4], et });
        et.maj(3, 'perdu'); et.maj(4, 'perdu');
      } },
    { titre: "L'accusé de réception (ACK)", anim: true,
      texte: 'PC-B a reçu 1, 2, puis 5 à 10. Il renvoie un accusé de réception. (Sur ce schéma du cours, on compte en segments.)',
      q: { p: 'Quel accusé de réception PC-B envoie-t-il ?', o: [
        ['ACK 3', true, "L'ACK annonce le prochain segment attendu. B a tout jusqu'au 2 et attend toujours le 3."],
        ['ACK 11', false, 'Ce serait dire « j\'ai tout reçu jusqu\'au 10 ». Faux : 3 et 4 manquent.'],
        ['ACK 5', false, "B a bien reçu 5, mais un ACK ne saute pas un trou : il annonce le premier segment manquant."]] },
      async scene(S, r) {
        route(S); marquesPerte(S, [3, 4]); etagere(S, { ...remplis(1, 10), 3: 'perdu', 4: 'perdu' }); S.halo('B');
        if (r.repondu) await ack(S, '← ACK 3', r.anim);
      } },
    { titre: 'Renvoyer, sans plus d\'information', anim: true,
      texte: 'PC-A reçoit seulement « ACK 3 ». Il ne sait pas que 5 à 10 sont bien arrivés.',
      q: { p: 'Que renvoie PC-A ?', colonne: true, o: [
        ['Les segments 3 à 10', true, 'Sans autre information, A renvoie tout à partir du 3. Les segments 5 à 10 arrivent en double (duplicate segments). B répond ensuite ACK 11.'],
        ['Seulement 3 et 4', false, "A ne sait pas que 5 à 10 sont arrivés : l'ACK dit seulement « j'attends le 3 »."],
        ['Tout le fichier depuis le segment 1', false, 'ACK 3 confirme que 1 et 2 sont arrivés : inutile de les renvoyer.']] },
      async scene(S, r) {
        route(S); S.halo('A');
        if (!r.repondu) { marquesPerte(S, [3, 4]); etagere(S, { ...remplis(1, 10), 3: 'perdu', 4: 'perdu' }); await ack(S, '← ACK 3', false); return; }
        if (!r.anim) { etagere(S, remplis(5, 10, 'double', remplis(1, 4))); await ack(S, '← ACK 11', false); return; }
        const et = etagere(S, { ...remplis(1, 10), 3: 'perdu', 4: 'perdu' }), a = await ack(S, '← ACK 3', false);
        await envoi(S, [3, 4, 5, 6, 7, 8, 9, 10], { et, gap: 220, duree: 1100 });
        a.remove(); await ack(S, '← ACK 11', true);
      } },
    { titre: "L'accusé sélectif (SACK)", anim: true,
      texte: 'Rejouons la même perte. Cette fois, PC-B donne plus d\'informations : <b>« ACK 3, SACK 5-10 »</b>, un accusé sélectif (selective acknowledgement) : « j\'attends le 3, et j\'ai déjà 5 à 10 ».',
      q: { p: 'Que renvoie PC-A ?', colonne: true, o: [
        ['Seulement les segments 3 et 4', true, 'SACK 5-10 dit que 5 à 10 sont arrivés : A renvoie juste les trous, puis continue avec 11 et 12. B répond ACK 13. Pas de doublons.'],
        ['Les segments 3 à 10', false, 'SACK 5-10 dit justement que 5 à 10 sont arrivés : les renvoyer créerait des doublons inutiles.'],
        ['Rien : il attend', false, 'Sans renvoi, 3 et 4 n\'arriveront jamais. TCP garantit la livraison : il doit retransmettre.']] },
      async scene(S, r) {
        route(S); S.halo('A');
        if (!r.repondu) { marquesPerte(S, [3, 4]); etagere(S, { ...remplis(1, 10), 3: 'perdu', 4: 'perdu' }); await ack(S, '← ACK 3, SACK 5-10', false); return; }
        if (!r.anim) { etagere(S, remplis(1, 12)); await ack(S, '← ACK 13', false); return; }
        const et = etagere(S, { ...remplis(1, 10), 3: 'perdu', 4: 'perdu' }), a = await ack(S, '← ACK 3, SACK 5-10', false);
        await envoi(S, [3, 4, 11, 12], { et, gap: 300 });
        a.remove(); await ack(S, '← ACK 13', true);
      } },
    { titre: 'Le minuteur', anim: true,
      texte: 'PC-A envoie le segment 3. Il se perd. Cette fois, <b>rien ne revient</b> : ni ACK, ni message.',
      q: { p: 'Comment PC-A sait-il qu\'il doit renvoyer le segment 3 ?', colonne: true, o: [
        ["Un minuteur expire : pas d'ACK dans le délai, donc il retransmet", true, "À chaque envoi, TCP lance un minuteur. Si l'accusé n'arrive pas dans le délai imparti, le segment est retransmis."],
        ['PC-B lui envoie un message « segment perdu ! »', false, "B ne peut pas signaler un segment dont il ignore l'existence : il ne l'a jamais vu."],
        ['Le routeur qui l\'a perdu le prévient', false, 'Les routeurs ne suivent pas les segments TCP. TCP fonctionne de bout en bout, entre A et B seulement.']] },
      async scene(S, r) {
        route(S); S.halo('A');
        const ch = S.dessine(chrono(.65, false));
        if (!r.repondu) { marquesPerte(S, [3]); return; }
        if (!r.anim) { ch.innerHTML = chrono(1, true); S.dessine(`<g transform="translate(${XR1} ${YR})">${boite(3, { fond: '#d9f5e3', trait: VERT, encre: '#0f5132' })}</g>`); await ack(S, '← ACK 4', false); return; }
        marquesPerte(S, [3]);
        await S.tween(900, k => { ch.innerHTML = chrono(.65 + .35 * k, k > .97); });
        await envoi(S, [3]);
        S.dessine(`<g transform="translate(${XR1} ${YR})">${boite(3, { fond: '#d9f5e3', trait: VERT, encre: '#0f5132' })}</g>`);
        await ack(S, '← ACK 4', true);
      } },
    { titre: 'Taille maximale du segment (MSS)', anim: true,
      texte: `Combien de données met-on dans un segment ? Sur Ethernet, une trame transporte un <b>paquet IP de 1 500 octets au plus</b> (MTU, Maximum Transmission Unit).
        Dans ces 1 500 octets il y a l'en-tête IPv4 (20 octets), l'en-tête TCP (20 octets) et les données.`,
      q: { p: 'Combien d\'octets de données au maximum par segment (MSS, Maximum Segment Size) ?', saisie: {
        aide: 'un nombre d\'octets',
        verifier: v => {
          const n = +v.replace(/[\s.,\u202f\u00a0]/g, '').replace(/octets?$/i, '');
          if (n === 1460) return true;
          if (n === 1480) return "Tu n'as retiré qu'un en-tête : il faut enlever IPv4 (20 octets) ET TCP (20 octets).";
          if (n === 1500) return '1 500 octets, c\'est tout le paquet IP, en-têtes compris.';
          return 'Pars de 1 500 et retire les deux en-têtes de 20 octets.';
        },
        ex: '1 500 − 20 − 20 = <b>1 460 octets</b>. B annonce sa MSS pendant la poignée de main, pour que A ne fabrique jamais de segment trop gros.' } },
      async scene(S, r) {
        route(S);
        const parts = [['Ethernet', 80, '#ede4ff', VIOLET, ''], ['IPv4', 110, '#e6e9f0', '#55607a', '20 octets'], ['TCP', 110, '#d7f3ef', TEAL, '20 octets'],
          ['Données', 280, '#dbe7ff', BLEU, r.repondu ? '1 460 octets = MSS' : '? octets'], ['FCS', 70, '#ede4ff', VIOLET, '']];
        let x = 125, s = '';
        for (const [n, w, f, c, sous] of parts) {
          s += `<rect x="${x}" y="285" width="${w}" height="40" fill="${f}" stroke="${c}" stroke-width="2"/>${T(x + w / 2, 310, n, `font-size="14" font-weight="800" fill="${c}"`)}${sous ? T(x + w / 2, 346, sous, `font-size="13" font-weight="800" fill="${n === 'Données' && r.repondu ? VERT : '#33415f'}"`) : ''}`;
          x += w;
        }
        s += `<path d="M205 272V262H705V272" fill="none" stroke="#1b2440" stroke-width="2"/>${T(455, 254, 'paquet IP : 1 500 octets au plus (MTU)', 'font-size="13.5" font-weight="800" fill="#1b2440"')}`;
        S.dessine(`<g>${T(450, 228, 'Une trame Ethernet', 'font-size="15" font-weight="800" fill="#1b2440"')}${s}</g>`);
        const j = S.jeton(petitJeton(), 'A', 0);
        if (r.repondu && r.anim) await S.voyage(j, [[XR0, YR], [XR1, YR]], { dy: 0, saut: 0, duree: 1300 });
        else j.setAttribute('transform', `translate(${XR0} ${YR})`);
      } },
    { titre: 'On numérote les octets', anim: true,
      texte: `Jusqu'ici on comptait en segments, comme sur le schéma du cours. En vrai, TCP numérote les <b>octets</b>.<br>
        Pendant la poignée de main, PC-B a annoncé : <b>fenêtre (window) 10 000 octets</b>, MSS 1 460. PC-A envoie donc deux segments : Seq 1 (octets 1 à 1 460), puis Seq 1 461 (octets 1 461 à 2 920).`,
      q: { p: 'PC-B répond « ACK 2 921 ». Pourquoi 2 921 ?', colonne: true, o: [
        ['C\'est le prochain octet attendu : B a bien reçu les octets 1 à 2 920', true, "L'accusé annonce toujours le prochain octet attendu de la source."],
        ['C\'est le nombre d\'octets reçus', false, 'B a reçu 2 920 octets, pas 2 921. L\'ACK n\'est pas un compteur : c\'est le numéro du prochain octet attendu.'],
        ['C\'est un numéro choisi au hasard par B', false, 'Seul le numéro de départ (pendant la poignée de main) est choisi. Ensuite, Seq et Ack suivent exactement les octets.']] },
      async scene(S, r) {
        route(S); S.halo('B');
        const g = regle(S, { blocs: [{ de: 1, a: 1460, ok: r.repondu && !r.anim }, { de: 1461, a: 2920, ok: r.repondu && !r.anim }], fen: [1, 10000] });
        S.dessine(`<g transform="translate(${XR1 - 60} ${YR})">${boite('1')}</g><g transform="translate(${XR1 - 20} ${YR})">${boite('1461')}</g>`);
        if (!r.repondu) return;
        await ack(S, '← ACK 2 921 · fenêtre 10 000', r.anim);
        if (r.anim) { g.remove(); regle(S, { blocs: [{ de: 1, a: 1460, ok: true }, { de: 1461, a: 2920, ok: true }], fen: [1, 10000] }); }
      } },
    { titre: 'La fenêtre glisse', anim: true,
      texte: `La <b>fenêtre</b> est le nombre d'octets que PC-B peut accepter à ce moment : PC-A peut envoyer jusqu'à 10 000 octets sans attendre d'accusé. C'est le <b>contrôle de flux</b> (flow control) : ne pas noyer le récepteur.<br>
        PC-A vient de recevoir <b>ACK 2 921, fenêtre 10 000</b>.`,
      q: { p: "Jusqu'à quel octet PC-A peut-il maintenant envoyer ?", saisie: {
        aide: 'un numéro d\'octet',
        verifier: v => {
          const n = +v.replace(/[\s.,\u202f\u00a0]/g, '');
          if (n === 12920) return true;
          if (n === 12921) return 'Presque : la fenêtre compte 10 000 octets à partir de l\'octet 2 921, donc de 2 921 à 12 920.';
          if (n === 10000) return 'La fenêtre ne reste pas fixe : elle repart du dernier octet acquitté.';
          return 'Pars du prochain octet attendu (2 921) : la fenêtre couvre les 10 000 octets suivants.';
        },
        ex: '2 920 + 10 000 = <b>12 920</b>. La fenêtre glisse à chaque ACK. Ensuite, A envoie Seq 2 921 ; B répond ACK 4 381, fenêtre 10 000 : A peut aller jusqu\'à 14 380.' } },
      async scene(S, r) {
        route(S); S.halo('A');
        const g = regle(S, { blocs: [{ de: 1, a: 1460, ok: true }, { de: 1461, a: 2920, ok: true }], ancienne: r.repondu ? [1, 10000] : null, fen: r.repondu && r.anim ? null : r.repondu ? [2921, 12920] : [1, 10000] });
        await ack(S, '← ACK 2 921 · fenêtre 10 000', false);
        if (r.repondu && r.anim) await S.tween(1200, k => g.fenetre(1 + Math.round(2920 * k), 10000 + Math.round(2920 * k)));
      } },
    { titre: 'Prévenir les encombrements', anim: true,
      texte: 'PC-A envoie les segments 1 à 4. Les segments <b>2 et 3 se perdent</b> : PC-B répond « ACK 2 ». PC-A ne reçoit pas les accusés qu\'il attendait.',
      q: { p: 'En plus de renvoyer 2 et 3, que fait PC-A ?', colonne: true, o: [
        ['Il réduit le nombre d\'octets envoyés avant d\'attendre un accusé', true, 'Des pertes signalent souvent un réseau encombré (congestion). En envoyant moins à la fois, A aide le réseau à se désengorger : c\'est la prévention des encombrements (congestion avoidance).'],
        ['Il envoie plus vite pour rattraper le retard', false, 'Si le réseau perd des segments parce qu\'il est encombré, envoyer plus aggraverait la situation.'],
        ['Il passe en UDP, plus rapide', false, "On ne change pas de protocole en cours de route. Et UDP ne retransmettrait pas les segments perdus."]] },
      async scene(S, r) {
        route(S); S.halo('A');
        const jauge = S.dessine('<g></g>'), dessJ = f => { jauge.innerHTML = `${T(250, 40, "octets envoyés avant d'attendre un ACK", 'font-size="12.5" font-weight="700" fill="#55607a"')}<rect x="150" y="50" width="200" height="16" rx="8" fill="#eef1f6" stroke="#b8c2d6"/><rect x="150" y="50" width="${200 * f}" height="16" rx="8" fill="${f > .7 ? ORANGE : VERT}"/>`; };
        dessJ(r.repondu && !r.anim ? .45 : 1);
        if (!r.repondu) { marquesPerte(S, [2, 3]); etagere(S, { 1: 'ok', 2: 'perdu', 3: 'perdu', 4: 'ok' }, { n: 4 }); await ack(S, '← ACK 2', false); return; }
        if (!r.anim) { etagere(S, remplis(1, 4), { n: 4 }); S.bulle([XR0 + 30, YR - 30], "J'envoie moins à la fois", { dy: 0, taille: 13 }); return; }
        const et = etagere(S, { 1: 'ok', 2: 'perdu', 3: 'perdu', 4: 'ok' }, { n: 4 }); marquesPerte(S, [2, 3]); await ack(S, '← ACK 2', false);
        await S.tween(900, k => dessJ(1 - .55 * k));
        S.bulle([XR0 + 30, YR - 30], "J'envoie moins à la fois", { dy: 0, taille: 13 });
        await envoi(S, [2, 3], { et, gap: 500 });
      } },
    { titre: 'Fichier livré', fin: true,
      texte: 'Tous les segments sont arrivés, dans l\'ordre, sans trou.' +
        H.cle('TCP numérote les octets, accuse réception (ACK = prochain octet attendu), retransmet ce qui n\'est pas acquitté à temps, remet en ordre, et règle son débit : fenêtre du récepteur (contrôle de flux), MSS, et moins d\'envois quand le réseau sature.'),
      scene(S) { route(S); S.halo('A', 'B'); etagere(S, remplis(1, 12)); } }
  ]
});

/* =====================================================================
   Niveau 7 · TCP ou UDP ? — service à service, ports, netstat, UDP
   ===================================================================== */
const ongletCarte = (x, y, t, c) => `<g><rect x="${x}" y="${y}" width="210" height="32" rx="8" fill="#fff" stroke="${c}" stroke-width="2.5"/><circle cx="${x + 16}" cy="${y + 16}" r="6" fill="${c}"/>${T(x + 28, y + 21, t, `font-size="13" font-weight="700" fill="#1b2440" text-anchor="start"`)}</g>`;
const fluxJeton = (c, t) => `<g>${petitJeton()}<rect x="-40" y="16" width="80" height="20" rx="10" fill="${c}"/>${T(0, 30, t, `font-size="11.5" font-weight="800" fill="#fff" ${MONO}`)}</g>`;
/* même jeton, étiquette à droite : pour le poser à côté d'un onglet */
const fluxJetonD = (c, t) => `<g>${petitJeton()}<rect x="20" y="-10" width="92" height="20" rx="10" fill="${c}"/>${T(66, 4, t, `font-size="11.5" font-weight="800" fill="#fff" ${MONO}`)}</g>`;
const HAUT = [[160, 222], [300, 196], [450, 188], [600, 196], [740, 222]], BAS = [[160, 246], [300, 276], [450, 284], [600, 276], [740, 246]];
const courbe = (pts, c) => `<path d="M${pts.map(p => p.join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>`;
function scene61(S) {
  poste(S, 'C', 'pc', 100, 234, "PC de l'étudiant", '10.0.0.10');
  poste(S, 'M', 'serveur', 800, 234, 'Serveur Moodle', '20.0.0.20');
  S.dessine(`<g transform="translate(450 236) scale(.9)">${D.nuage}</g>${T(450, 244, 'Internet', 'font-size="14" font-weight="800" fill="#55607a"')}`);
  S.dessine(ongletCarte(10, 60, 'Réseaux informatiques', BLEU) + ongletCarte(10, 100, 'Programmation en Python', ORANGE));
  S.dessine(badge(800, 140, 'HTTPS · port 443', '#dbe7ff', BLEU, { w: 150 }));
  S.dessine(courbe(HAUT, BLEU) + courbe(BAS, ORANGE));
}
const NETSTAT = [
  ['TCP', '127.0.0.1:49702', 'I1203:49703', 'ESTABLISHED'], ['TCP', '127.0.0.1:49703', 'I1203:49702', 'ESTABLISHED'], ['TCP', '127.0.0.1:49704', 'I1203:49705', 'ESTABLISHED'],
  ['TCP', '127.0.0.1:49705', 'I1203:49704', 'ESTABLISHED'], ['TCP', '127.0.0.1:49737', 'I1203:49738', 'ESTABLISHED'], ['TCP', '127.0.0.1:49738', 'I1203:49737', 'ESTABLISHED'],
  ['TCP', '127.0.0.1:63520', 'I1203:63521', 'ESTABLISHED'], ['TCP', '127.0.0.1:63521', 'I1203:63520', 'ESTABLISHED'],
  ['TCP', '192.168.1.11:49682', '3.125.53.81:https', 'CLOSE_WAIT'], ['TCP', '192.168.1.11:49685', '3.125.53.81:https', 'CLOSE_WAIT']];
function terminal(S, x, y, w, lignes, surligne = []) {
  const cols = [0, 70, 270, 470];
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${36 + lignes.length * 21}" rx="12" fill="#1d2333"/><circle cx="${x + 18}" cy="${y + 15}" r="5" fill="#ff6b6b"/><circle cx="${x + 34}" cy="${y + 15}" r="5" fill="#ffd84d"/><circle cx="${x + 50}" cy="${y + 15}" r="5" fill="#6dfc8f"/>`;
  lignes.forEach((l, i) => {
    const yy = y + 48 + i * 21;
    if (surligne.includes(i)) s += `<rect x="${x + 8}" y="${yy - 15}" width="${w - 16}" height="20" rx="4" fill="#3a3214"/>`;
    s += Array.isArray(l) ? l.map((c, j) => `<text x="${x + 22 + cols[j]}" y="${yy}" font-size="13" fill="${c === 'CLOSE_WAIT' ? '#ffcf6b' : c === 'ESTABLISHED' ? '#8be3a5' : '#e8ecf6'}" ${MONO}>${c}</text>`).join('')
      : `<text x="${x + 22}" y="${yy}" font-size="13" fill="#a8b3cc" ${MONO}>${l}</text>`;
  });
  return S.dessine(`<g>${s}</g>`);
}
const zonesPorts = (actif, marque) => {
  const Z = [['res', 'Ports réservés', '0 – 1023', '#dbe7ff', BLEU], ['ins', 'Ports inscrits', '1024 – 49151', '#ede4ff', VIOLET], ['dyn', 'Ports dynamiques', '49152 – 65535', '#d9f5e3', VERT]];
  return Z.map(([k, n, p, f, c], i) => `<g ${cibleAttr(k, n, actif)}><rect class="cadre" x="${90 + i * 240}" y="205" width="240" height="72" fill="${f}" stroke="${c}" stroke-width="2.5"/>${T(210 + i * 240, 235, n, `font-size="15" font-weight="800" fill="${c}"`)}${T(210 + i * 240, 259, p, `font-size="14" font-weight="700" fill="#1b2440" ${MONO}`)}</g>`).join('') +
    T(450, 300, '(règle pas à l\'échelle : la 1re zone est minuscule en vrai)', 'font-size="12" font-style="italic" fill="#55607a"') +
    (marque ? `<g><path d="M${90 + 240 * 2 + 50} 186V205" stroke="#1b2440" stroke-width="3"/>${badge(90 + 240 * 2 + 50, 176, '49682', '#fff', '#1b2440', { taille: 13 })}<path d="M140 186V205" stroke="#1b2440" stroke-width="3"/>${badge(140, 176, 'https = 443', '#fff', '#1b2440', { taille: 12.5 })}</g>` : '');
};
const carteApp = (k, x, y, t, c, o = {}) => `<g ${cibleAttr(k, t, o.cible)}><rect class="cadre" x="${x}" y="${y}" width="${o.w || 196}" height="34" rx="9" fill="${o.ok ? '#d9f5e3' : '#fff'}" stroke="${o.ok ? VERT : c}" stroke-width="${o.ok ? 3 : 2.2}"/>${T(x + (o.w || 196) / 2, y + 22, t, `font-size="13" font-weight="800" fill="#1b2440"`)}</g>`;
function mallette(x, y, titre, c, f) { return `<g><rect x="${x}" y="${y}" width="340" height="180" rx="18" fill="${f}" stroke="${c}" stroke-width="3"/>${T(x + 170, y + 28, titre, `font-size="16" font-weight="800" fill="${c}"`)}</g>`; }
const APPS = [['VoIP', 'udp'], ['DNS', 'udp'], ['HTTP / HTTPS', 'tcp'], ['DHCP', 'udp'], ['SMTP / IMAP', 'tcp'], ['TFTP', 'udp'], ['FTP', 'tcp'], ['SNMP', 'udp'], ['SSH', 'tcp'], ['Vidéoconférence', 'udp']];
function lettre(x, y, titre, sous, c, ar) {
  return `<g transform="translate(${x} ${y})"><rect x="-80" y="-50" width="160" height="100" rx="8" fill="#fff" stroke="${c}" stroke-width="3"/><path d="M-76 -46L0 8 76 -46" fill="none" stroke="${c}" stroke-width="2.5"/>
    ${ar ? `<g transform="translate(52 22) rotate(-12)"><circle r="20" fill="none" stroke="${ROUGE}" stroke-width="3"/>${T(0, 6, 'AR', `font-size="15" font-weight="800" fill="${ROUGE}"`)}</g>` : ''}
    ${T(0, 78, titre, `font-size="16" font-weight="800" fill="${c}"`)}${T(0, 98, sous, 'font-size="13" fill="#55607a"')}</g>`;
}

JEU.niveau('m1-n7', {
  notions: 'service à service, ports, netstat, UDP',
  vue: '0 0 900 420',
  large: true,
  panneauTitre: 'Carnet de bord',
  astuce: 'Quand la question le propose, réponds en cliquant dans la scène. Flèches ← → pour avancer ou reculer.',
  description: 'Des clients et des serveurs qui échangent des segments et des datagrammes',
  panneau(r) {
    const i = r.i, ok = r.repondu;
    const t61 = H.table(['Flux', 'IP source → destination', 'Port source → destination'], [['1', '10.0.0.10 → 20.0.0.20', '50000 → 443'], ['2', '10.0.0.10 → 20.0.0.20', '60000 → 443']]) +
      '<p class="m1t-note">MAC : AA:AA:AA:AA:AA:AA → BB:BB:BB:BB:BB:BB pour les deux flux.</p>';
    switch (i) {
      case 0: case 1: return t61;
      case 2: return H.table(['Conversation', 'Interface client', 'Interface serveur'], [['Web (HTTP)', '192.168.1.5:1099', '192.168.1.7:80'], ['FTP', '192.168.1.5:1100', '192.168.1.7:21']], { vu: ok ? 1 : [] }) +
        '<p class="m1t-note">Interface de connexion (socket) = adresse IP + port.</p>';
      case 3: return H.table(['Port', 'Protocole', 'Application'], [['22', 'TCP', 'SSH'], ['23', 'TCP', 'Telnet'], ['53', 'UDP, TCP', 'DNS'], ['67', 'UDP', 'Serveur DHCP'], ['68', 'UDP', 'Client DHCP'], ['80', 'TCP', 'HTTP'], ['443', 'TCP', 'HTTPS']], { vu: ok ? 6 : [] });
      case 4: return H.table(['Groupe', 'Numéros', 'Pour qui ?'], [['Réservés', '0 – 1023', 'services courants (Web, mail, accès à distance)'], ['Inscrits', '1024 – 49151', "applications particulières, enregistrées auprès de l'IANA"], ['Dynamiques (éphémères)', '49152 – 65535', 'attribués par le système du client, le temps d\'une conversation']], { vu: ok ? 2 : [] });
      case 5: return H.table(['Colonne', 'Sens'], [['Proto', 'TCP ou UDP'], ['Adresse locale', 'IP:port de ta machine'], ['Adresse distante', "IP:port de l'autre bout"], ['État', 'ESTABLISHED, CLOSE_WAIT… (niveau 5)']]);
      case 6: return H.table(null, [['<b>Plus rapide</b>', 'pas de fiabilité ni de contrôle de flux à gérer'], ['<b>Sans connexion</b>', 'pas de poignée de main'], ['<b>Meilleur effort</b> (best effort)', 'aucune garantie de livraison'], ['<b>Pas d\'accusé</b>', "l'expéditeur n'apprend jamais si c'est arrivé"]]);
      case 7: return H.table(['Champ UDP', 'Taille'], [['Port source', '16 bits'], ['Port destination', '16 bits'], ['Longueur', '16 bits'], ['Somme de contrôle', '16 bits'], ['<b>Total</b>', '<b>8 octets</b>']]);
      case 8: return H.table(['', 'UDP', 'TCP'], [['Priorité', 'vitesse', 'fiabilité'], ['Surcharge', 'faible (8 octets)', '20 octets'], ['Accusés', 'non', 'oui'], ['Données perdues', 'pas renvoyées', 'renvoyées'], ['Ordre', 'livré comme ça arrive', 'remis dans l\'ordre']]);
      default: return H.table(['', 'TCP', 'UDP'], [['Image', 'lettre recommandée', 'lettre ordinaire'], ['Connexion', 'oui (3 temps)', 'non'], ['Garantie', 'réception, ordre', 'aucune'], ['Exemples', 'HTTP(S), SMTP, FTP, SSH', 'DNS, DHCP, VoIP, TFTP']]);
    }
  },
  etapes: [
    { titre: 'La mission',
      texte: `Ton PC (10.0.0.10) a <b>deux onglets</b> ouverts sur le même serveur Moodle (20.0.0.20, HTTPS, port 443) : le cours « Réseaux informatiques » et le cours « Programmation en Python ».
        L'adresse IP amène les données au bon <b>hôte</b>. Mais quel <b>onglet</b> doit les recevoir ? C'est le travail de la couche transport : livrer de <b>service à service</b> (service-to-service delivery).`,
      scene(S) { scene61(S); S.halo('C'); } },
    { titre: 'Deux flux, un seul PC', anim: true,
      texte: 'Le tableau de droite montre les en-têtes des deux flux, comme dans le cours.',
      q: { p: 'Même PC, même serveur, mêmes adresses MAC. Qu\'est-ce qui distingue les deux flux ?', colonne: true, o: [
        ['Le port source : 50000 pour le flux 1, 60000 pour le flux 2', true, "Le système de ton PC donne un port source différent à chaque conversation. La réponse revient sur ce port, donc dans le bon onglet."],
        ["L'adresse MAC", false, 'Les deux flux ont les mêmes MAC : AA:… vers BB:…. Et la MAC change à chaque réseau traversé.'],
        ['Le port de destination', false, 'Les deux vont vers le port 443 : le même service HTTPS de Moodle.']] },
      async scene(S, r) {
        scene61(S);
        if (!r.repondu) return;
        const j1 = S.dessine(fluxJeton(BLEU, '50000 → 443')), j2 = S.dessine(fluxJeton(ORANGE, '60000 → 443'));
        const auxOnglets = () => { j1.innerHTML = fluxJetonD(BLEU, '443 → 50000'); j2.innerHTML = fluxJetonD(ORANGE, '443 → 60000'); };
        if (!r.anim) { auxOnglets(); j1.setAttribute('transform', 'translate(250 76)'); j2.setAttribute('transform', 'translate(250 116)'); return; }
        await Promise.all([S.voyage(j1, HAUT, { dy: -10, saut: 0, duree: 380 }), (async () => { await S.pause(300); await S.voyage(j2, BAS, { dy: -10, saut: 0, duree: 380 }); })()]);
        S.halo('M');
        j1.innerHTML = fluxJeton(BLEU, '443 → 50000'); j2.innerHTML = fluxJeton(ORANGE, '443 → 60000');
        await Promise.all([S.voyage(j1, [...HAUT].reverse(), { dy: -10, saut: 0, duree: 380 }), (async () => { await S.pause(300); await S.voyage(j2, [...BAS].reverse(), { dy: -10, saut: 0, duree: 380 }); })()]);
        auxOnglets();
        await S.tween(500, k => { j1.setAttribute('transform', `translate(${160 + 90 * k} ${212 - 136 * k})`); j2.setAttribute('transform', `translate(${160 + 90 * k} ${236 - 120 * k})`); });
      } },
    { titre: 'Adresse + port = interface de connexion',
      texte: `Autre exemple du cours. L'hôte client 192.168.1.5 ouvre deux demandes vers le serveur 192.168.1.7 : une page Web et un transfert de fichier (FTP).
        Une <b>interface de connexion</b> (socket), c'est une adresse IP plus un port : par exemple 192.168.1.5:1099.`,
      q: { p: 'La demande FTP arrive au port 21 du serveur. Clique sur l\'application qui la reçoit.', o: [
        ['Serveur FTP', true, 'Port 21 = service FTP. La couche transport lit le port de destination et remet le segment à l\'application qui a ouvert ce port. La paire { 192.168.1.5:1100 ↔ 192.168.1.7:21 } identifie cette conversation.', 'ftp'],
        ['Serveur Web (HTTP)', false, 'Le serveur Web écoute le port 80 : il reçoit la demande partie du port 1099, pas celle-ci.', 'web']] },
      async scene(S, r) {
        poste(S, 'C', 'pc', 100, 240, 'Hôte client', '192.168.1.5'); poste(S, 'V', 'serveur', 800, 240, 'Serveur distant', '192.168.1.7');
        S.dessine(carteApp('nav', 10, 70, 'Navigateur Web', BLEU) + carteApp('fcl', 10, 112, 'Client FTP', VERT));
        S.dessine(carteApp('web', 690, 70, 'Serveur Web (HTTP) · 80', BLEU, { cible: !r.repondu, w: 205 }) + carteApp('ftp', 690, 112, 'Serveur FTP · 21', VERT, { cible: !r.repondu, ok: r.repondu, w: 205 }));
        await trait(S, 165, 200, 735, 200, { couleur: BLEU, label: '192.168.1.5:1099 → 192.168.1.7:80', taille: 13.5 });
        await trait(S, 165, 268, 735, 268, { couleur: VERT, label: '192.168.1.5:1100 → 192.168.1.7:21', taille: 13.5 });
        if (r.repondu) S.dessine(badge(450, 330, '{ 192.168.1.5:1100 ↔ 192.168.1.7:21 }', '#d9f5e3', VERT, { taille: 13.5 }));
      } },
    { titre: 'Les ports bien connus', anim: true,
      texte: "L'IANA (Internet Assigned Numbers Authority) attribue les numéros de port, sur 16 bits : de 0 à 65 535. Les services courants ont un port <b>réservé</b>, connu de tous.",
      q: { p: 'Pourquoi le serveur Web utilise-t-il un port bien connu (443), alors que le client prend un numéro quelconque ?', colonne: true, o: [
        ['Pour que tous les clients sachent où frapper sans rien demander', true, "Le port réservé permet aux clients d'identifier facilement le service. Le client, lui, n'a besoin d'être retrouvé que par la réponse : un numéro attribué au moment de la conversation suffit."],
        ['Parce que les petits numéros sont transmis plus vite', false, 'Un port est un nombre de 16 bits dans l\'en-tête : 443 ou 50000 prennent exactement la même place.'],
        ["Parce que le client n'a pas de port", false, 'Le client a bien un port source : son système en choisit un pour chaque conversation.']] },
      async scene(S, r) {
        poste(S, 'C', 'pc', 100, 240, 'Client', '');
        S.bulle([100, 190], 'Je veux une page HTTPS', { dy: 0, taille: 13 });
        const P = [['22', 'SSH'], ['23', 'Telnet'], ['53', 'DNS'], ['67', 'DHCP'], ['80', 'HTTP'], ['443', 'HTTPS']];
        let s = `<rect x="520" y="60" width="360" height="300" rx="14" fill="#f4f7fc" stroke="#9aa6bd" stroke-width="2.5"/><path d="M510 64L700 22 890 64" fill="#dbe2f0" stroke="#9aa6bd" stroke-width="2.5"/>${T(700, 54, 'Ports réservés', 'font-size="15" font-weight="800" fill="#33415f"')}`;
        P.forEach(([p, n], i) => {
          const x = 560 + (i % 3) * 110, y = 90 + Math.floor(i / 3) * 135, ok = r.repondu && p === '443';
          s += `<rect x="${x}" y="${y}" width="80" height="110" rx="10" fill="${ok ? '#d9f5e3' : '#fff'}" stroke="${ok ? VERT : '#55607a'}" stroke-width="2.5"/><circle cx="${x + 68}" cy="${y + 88}" r="4" fill="#55607a"/>${T(x + 40, y + 36, p, `font-size="20" font-weight="800" fill="#1b2440" ${MONO}`)}${T(x + 40, y + 62, n, 'font-size="13" font-weight="700" fill="#55607a"')}`;
        });
        S.dessine(`<g>${s}</g>`);
        if (!r.repondu) return;
        const j = S.jeton(petitJeton(), [165, 240], 0);
        if (r.anim) await S.voyage(j, [[165, 240], [450, 300], [820, 314]], { dy: 0, saut: 20, duree: 700 }); else S.poser(j, [820, 314], 0);
      } },
    { titre: 'Trois familles de ports',
      texte: `L'IANA a rangé les 65 536 numéros en <b>trois groupes</b>. Voici une ligne réelle de la commande netstat, sur un PC du cours :`,
      q: { p: 'Le port local 49682 appartient à quelle famille ? Clique dans la règle.', o: [
        ['Ports réservés', false, '0 à 1023 : réservés aux services courants côté serveur (Web, mail…). 49682 est bien plus grand.', 'res'],
        ['Ports inscrits', false, "1024 à 49151 : affectés par l'IANA à des applications particulières. 49682 dépasse 49151.", 'ins'],
        ['Ports dynamiques', true, "49152 à 65535 : ports privés ou éphémères, attribués par le système du client quand il lance une connexion. En face, « https » veut dire port 443, un port réservé.", 'dyn']] },
      scene(S, r) {
        terminal(S, 90, 60, 720, [['TCP', '192.168.1.11:49682', '3.125.53.81:https', 'CLOSE_WAIT']]);
        S.dessine(`<g>${zonesPorts(!r.repondu, r.repondu)}</g>`);
      } },
    { titre: 'La commande netstat',
      texte: "Voici la sortie complète de <code>netstat</code> sur ce PC. Elle liste les connexions TCP actives : protocole, adresse locale, adresse distante et état.",
      q: { p: 'Pourquoi un administrateur lance-t-il netstat sur un poste ?', colonne: true, o: [
        ['Repérer une connexion TCP inexpliquée, qui peut signaler un intrus', true, "Une connexion que personne n'explique peut vouloir dire que quelque chose ou quelqu'un est connecté à la machine : un risque de sécurité majeur. netstat permet de vérifier."],
        ['Accélérer les connexions ouvertes', false, 'netstat ne fait qu\'afficher : il ne change rien aux connexions.'],
        ["Trouver l'adresse MAC du routeur", false, "netstat montre des adresses IP et des ports, pas des MAC. Pour les MAC, c'est la table ARP (niveau 3)."]] },
      scene(S, r) {
        terminal(S, 70, 22, 760, ['C:\\> netstat', '', 'Connexions actives', ['Proto', 'Adresse locale', 'Adresse distante', 'État'], ...NETSTAT], r.repondu ? [12, 13] : []);
      } },
    { titre: 'UDP, la lettre ordinaire', anim: true,
      texte: `UDP (User Datagram Protocol) est le transport simple et <b>sans connexion</b>. Pas de poignée de main : l'expéditeur envoie ses <b>datagrammes</b> directement.
        Le datagramme 3 se perd en route.`,
      q: { p: 'Que se passe-t-il pour le datagramme 3 ?', colonne: true, o: [
        ["Rien : personne ne le renvoie, et l'expéditeur n'est même pas prévenu", true, "UDP livre au mieux (best effort) : pas d'accusé de réception, pas de retransmission. Comme une lettre ordinaire déposée à la poste : on ne sait pas si elle arrive."],
        ['Le destinataire renvoie un « ACK 3 »', false, "UDP n'a pas d'accusé de réception. C'est TCP qui fait ça."],
        ["L'expéditeur le renvoie après un délai", false, "Pas de minuteur ni de retransmission en UDP : c'est le travail de TCP."]] },
      async scene(S, r) {
        poste(S, 'E', 'pc', 70, 150, 'Expéditeur', ''); poste(S, 'R', 'serveur', 830, 150, 'Destinataire', '');
        route(S);
        S.dessine(`<g transform="translate(450 330)"><rect x="-22" y="-8" width="10" height="70" fill="#55607a"/><rect x="-50" y="-60" width="70" height="56" rx="26" fill="#2554c7"/><rect x="-38" y="-36" width="44" height="6" rx="3" fill="#1b2440"/>
          <g transform="translate(60 -40) rotate(8)"><rect x="-26" y="-17" width="52" height="34" rx="4" fill="#fff" stroke="#1b2440" stroke-width="2.5"/><path d="M-24 -15L0 2 24 -15" fill="none" stroke="#1b2440" stroke-width="2"/></g>
          ${T(10, 84, 'UDP = lettre ordinaire : aucun suivi', 'font-size="14" font-weight="800" fill="#1b2440"')}</g>`);
        const recus = S.dessine('<g></g>'), poser = ns => { recus.innerHTML = ns.map((n, i) => `<g transform="translate(${662 + i * 38} 236)">${boite(n, DATAG)}</g>`).join('') + T(720, 272, 'reçus', 'font-size="13" fill="#55607a"'); };
        if (!r.repondu || !r.anim) { marquesPerte(S, [3]); poser([1, 2, 4]); if (r.repondu) S.bulle([140, 100], 'Arrivé ? Je ne le saurai jamais.', { dy: 0, taille: 13 }); return; }
        const got = []; poser(got);
        await Promise.all([1, 2, 3, 4].map(async (n, i) => {
          await S.pause(i * 320);
          const j = S.dessine(`<g transform="translate(${XR0} ${YR})">${boite(n, DATAG)}</g>`), perdu = n === 3, xf = perdu ? 420 : XR1;
          await S.tween(perdu ? 700 : 1200, k => j.setAttribute('transform', `translate(${XR0 + (xf - XR0) * k} ${YR})`));
          if (perdu) { j.insertAdjacentHTML('beforeend', croix(0, 0, 12)); await S.tween(450, k => { j.setAttribute('transform', `translate(${xf} ${YR + 46 * k})`); j.style.opacity = 1 - k; }); j.remove(); marquesPerte(S, [3]); }
          else { j.remove(); got.push(n); poser(got); }
        }));
        await S.pause(400);
        S.bulle([140, 100], 'Arrivé ? Je ne le saurai jamais.', { dy: 0, taille: 13 });
      } },
    { titre: "L'en-tête UDP : 8 octets",
      texte: 'À gauche l\'en-tête TCP (20 octets), à droite l\'en-tête UDP (8 octets) : quatre champs de 16 bits seulement.',
      q: { p: "Clique, dans l'en-tête TCP, sur le champ qui n'existe pas en UDP.", o: [
        ['Numéro de séquence', true, 'Sans connexion ni accusé de réception, UDP n\'a rien à numéroter ni à remettre dans l\'ordre. Il garde seulement les ports, la longueur et la somme de contrôle.', 'seq'],
        ['Port destination', false, 'UDP doit, lui aussi, livrer au bon service : il garde les ports source et destination.', 'pdst'],
        ['Somme de contrôle (checksum)', false, "UDP vérifie aussi les erreurs : la somme de contrôle est l'un de ses quatre champs.", 'chk']] },
      scene(S, r) {
        S.dessine(`${T(220, 52, 'TCP : 20 octets', 'font-size="16" font-weight="800" fill="#6d28d9"')}${T(680, 52, 'UDP : 8 octets', `font-size="16" font-weight="800" fill="${TEAL}"`)}`);
        enteteTCP(S, 40, 70, 360, { h: 34, cibles: r.repondu ? [] : ['seq', 'pdst', 'chk'], juste: r.repondu ? 'seq' : null });
        const x0 = 500, W = 360, h = 34, c = (x, y, w, t) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#d7f3ef" stroke="${TEAL}" stroke-width="1.5"/>${T(x + w / 2, y + 22, t, `font-size="12.5" font-weight="700" fill="#0b4f49"`)}`;
        S.dessine(`<g>${c(x0, 70, W / 2, 'Port source (16)')}${c(x0 + W / 2, 70, W / 2, 'Port destination (16)')}${c(x0, 104, W / 2, 'Longueur (16)')}${c(x0 + W / 2, 104, W / 2, 'Somme de contrôle (16)')}
          <rect x="${x0}" y="138" width="${W}" height="${h}" fill="#eef1f6" stroke="#9aa6bd" stroke-width="1.5"/>${T(x0 + W / 2, 160, "Données de l'application", 'font-size="12.5" fill="#55607a"')}
          <path d="M${x0 + W + 12} 70V138" stroke="${TEAL}" stroke-width="2.5"/>${T(x0 + W + 12, 62, '8 o', `font-size="12" font-weight="800" fill="${TEAL}"`)}</g>`);
        if (r.repondu) S.dessine(`<g>${T(680, 230, 'Pas de numéro de séquence,', 'font-size="14" font-weight="700" fill="#1b2440"')}${T(680, 250, "pas d'accusé, pas de fenêtre :", 'font-size="14" font-weight="700" fill="#1b2440"')}${T(680, 270, 'plus léger, plus rapide.', 'font-size="14" font-weight="700" fill="#1b2440"')}</g>`);
      } },
    { titre: 'Choisir son transport', anim: true,
      texte: `Chaque application choisit son transport selon ce qui compte pour elle : <b>TCP</b> si tout doit arriver dans l'ordre, <b>UDP</b> si la vitesse compte plus qu'un morceau perdu.`,
      q: { p: 'La VoIP (téléphonie sur IP) : quel transport ? Clique sur le bon bac.', o: [
        ['UDP', true, "Une syllabe qui arrive en retard ne sert plus à rien : la VoIP veut la vitesse et peu de surcharge, et accepte de perdre un peu. Le DNS, le DHCP, le TFTP, le SNMP et la vidéoconférence choisissent aussi UDP.", 'udp'],
        ['TCP', false, 'TCP renverrait chaque morceau perdu… qui arriverait trop tard pour la conversation. Pour la voix en direct, la vitesse compte plus que la perfection.', 'tcp']] },
      async scene(S, r) {
        S.dessine(`<g ${cibleAttr('udp', 'Bac UDP', !r.repondu)}>${mallette(50, 215, 'UDP · vitesse', TEAL, '#e2f7f4').replace('<rect', '<rect class="cadre"')}</g><g ${cibleAttr('tcp', 'Bac TCP', !r.repondu)}>${mallette(510, 215, 'TCP · fiabilité', BLEU, '#e9f0ff').replace('<rect', '<rect class="cadre"')}</g>`);
        const depart = i => [100 + (i % 5) * 175, 60 + Math.floor(i / 5) * 56];
        let nu = 0, nt = 0;
        const arrivee = APPS.map(([, b]) => b === 'udp' ? (n => [80 + (n % 2) * 140, 265 + Math.floor(n / 2) * 42])(nu++) : (n => [540 + (n % 2) * 140, 265 + Math.floor(n / 2) * 42])(nt++));
        const carte = (t, v) => `<g><rect x="0" y="0" width="${t === 'Vidéoconférence' ? 136 : 128}" height="32" rx="9" fill="${v ? '#fff3d6' : '#fff'}" stroke="${v ? '#b45309' : '#55607a'}" stroke-width="${v ? 3 : 2}"/>${T(t === 'Vidéoconférence' ? 68 : 64, 21, t, 'font-size="13" font-weight="800" fill="#1b2440"')}</g>`;
        const cs = APPS.map(([t], i) => { const g = S.dessine(carte(t, i === 0)); const [x, y] = depart(i); g.setAttribute('transform', `translate(${x} ${y})`); return g; });
        if (!r.repondu) return;
        const pose = k => cs.forEach((g, i) => { const [x0, y0] = depart(i), [x1, y1] = arrivee[i]; g.setAttribute('transform', `translate(${x0 + (x1 - x0) * k} ${y0 + (y1 - y0) * k})`); });
        if (r.anim) await S.tween(1500, pose); else pose(1);
      } },
    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu sais maintenant comment la couche transport livre chaque message à la bonne application, et quand choisir TCP ou UDP.' +
        H.cle("l'adresse IP mène à l'hôte, le port mène au service. TCP est une lettre recommandée : connexion, accusés, retransmission, ordre. UDP est une lettre ordinaire : 8 octets d'en-tête, rapide, sans garantie."),
      scene(S) { S.dessine(lettre(250, 180, 'TCP', 'lettre recommandée', BLEU, true) + lettre(650, 180, 'UDP', 'lettre ordinaire', TEAL, false)); } }
  ]
});
})();
