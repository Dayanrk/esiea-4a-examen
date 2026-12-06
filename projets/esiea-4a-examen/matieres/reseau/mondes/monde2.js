/* Monde 2 · La Ville du Web — chapitre 2 (couche application) : HTTP, cookies et cache, DNS, sockets.
   Exemples et nombres du cours : www.cisco.com/index.html, cookies Amazon 1678 / eBay 8734, nytimes.com / AdX.com 7493,
   www.customer.support.microsoft.com (121.1.1.1, 211.132.1.2, 212.182.1.2), capture DNS www.esiea.fr, application « majuscules ». */
(() => {
const { D, H } = JEU;
const { txt, MONO } = D;

JEU.css(`
.m2 .cible:hover .halo,.m2 .cible:focus-visible .halo{opacity:.4}
.m2 .cible:hover .cadre{fill-opacity:.12;fill:#2554c7}
.m2-msg{font:12.5px/1.55 var(--mono);background:#f7f9fd;border:2px solid var(--trait);border-radius:12px;padding:6px 0;margin:6px 0}
.m2-msg div{padding:0 10px;white-space:pre-wrap;word-break:break-word}
.m2-msg div.vu{background:#fff1b8;box-shadow:inset 4px 0 0 var(--jaune)}
.m2-msg small{color:var(--gris);font:12px system-ui,sans-serif}
.m2-msg .vide{color:#9aa6bd}
.m2-titre{font-weight:800;font-size:14px;margin:10px 0 2px}
.m2-titre:first-child{margin-top:0}
.m2-journal{margin:4px 0;padding-left:24px;font-size:13.5px}
.m2-journal li{margin:3px 0}
.m2-journal li.rep{color:#157347}
.m2-journal li.der{font-weight:700}
.m2-pot{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0}
.m2-cookie{font:700 13px var(--mono);background:#fdf2f8;border:2px solid #be185d;border-radius:99px;padding:1px 10px}
.m2-cookie.nouv{animation:flash 1.2s ease-out}
.m2-cookie small{font:600 11.5px system-ui,sans-serif;color:var(--gris)}
.m2-fichier{font:700 12.5px var(--mono);color:#33415f;background:#e6ebf5;border-radius:8px 8px 0 0;padding:3px 12px;margin:10px 0 0;display:block;width:max-content}
.m2-fichier + .code{margin-top:0;border-top-left-radius:0}
.m2-vars td:first-child{font:700 13px var(--mono)}
.m2-vars td:last-child{font:13px var(--mono)}
.m2-vars tr.nouv td{animation:flash 1.2s ease-out}
`);

/* ---------- petits dessins communs ---------- */
const yeux = '<circle cx="-7" cy="6" r="2.6" fill="#1b2440"/><circle cx="7" cy="6" r="2.6" fill="#1b2440"/><path d="M-4 11q4 3.5 8 0" fill="none" stroke="#1b2440" stroke-width="2" stroke-linecap="round"/>';
/* une lettre (message) avec une étiquette : GET, 200 OK, Set-Cookie… */
function lettre(tag = '', c = '#0f766e', f = '#bfeee6') {
  const t = H.esc(tag), w = Math.max(28, tag.length * 7.3 + 14);
  return `<rect x="-28" y="-18" width="56" height="38" rx="7" fill="${f}" stroke="${c}" stroke-width="3"/><path d="M-25 -14L0 1 25 -14" fill="none" stroke="${c}" stroke-width="2.5"/>` +
    (tag ? `<rect x="10" y="-30" width="${w}" height="19" rx="5" fill="${c}"/><text x="${10 + w / 2}" y="-16.5" text-anchor="middle" font-size="12" font-weight="800" fill="#fff" ${MONO}>${t}</text>` : '') + yeux;
}
/* une pastille de texte (requête DNS en rouge, réponse en vert, comme sur les diapos) */
function pilule(t, fond, encre = '#fff', taille = 13) {
  const w = String(t).length * taille * .6 + 24;
  return `<g><rect x="${-w / 2}" y="-14" width="${w}" height="28" rx="14" fill="${fond}" stroke="#fff" stroke-width="2"/>${txt(0, 4.5, H.esc(t), `font-size="${taille}" font-weight="800" fill="${encre}"`)}</g>`;
}
const ROUGE = '#c8281e', VERT = '#157347', BLEU = '#2554c7';
const cadenas = (x, y, c = VERT) => `<g transform="translate(${x} ${y})"><rect x="-7" y="-2" width="14" height="11" rx="2" fill="${c}"/><path d="M-4.5 -2v-4a4.5 4.5 0 0 1 9 0v4" fill="none" stroke="${c}" stroke-width="2.4"/></g>`;
const POT = `<rect x="-24" y="-34" width="48" height="12" rx="4" fill="#5fb38a" stroke="#2f7a57" stroke-width="2"/><path d="M-22 -22h44v44a8 8 0 0 1-8 8h-28a8 8 0 0 1-8-8z" fill="#fdf2f8" stroke="#be185d" stroke-width="2.5"/><circle cx="-8" cy="8" r="9" fill="#d9a05b"/><circle cx="9" cy="14" r="8" fill="#c98b45"/><circle cx="4" cy="-7" r="7.5" fill="#e2b06d"/><g fill="#6b3f1d"><circle cx="-10" cy="6" r="1.6"/><circle cx="-5" cy="11" r="1.6"/><circle cx="8" cy="12" r="1.6"/><circle cx="11" cy="17" r="1.6"/><circle cx="3" cy="-8" r="1.6"/></g>`;
const BDD = `<path d="M-26 -22v40a26 9 0 0 0 52 0v-40" fill="#8b95b8" stroke="#3a4663" stroke-width="2.5"/><ellipse cy="-22" rx="26" ry="9" fill="#b9c2dd" stroke="#3a4663" stroke-width="2.5"/><path d="M-26 -6a26 9 0 0 0 52 0M-26 8a26 9 0 0 0 52 0" fill="none" stroke="#3a4663" stroke-width="2"/>`;
const chaussette = (x, y, s = 1, c = '#e11d48') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 -16h12v18l8 6a6 6 0 0 1-6 10h-6l-12-8a6 6 0 0 1-2-6z" fill="${c}" stroke="#7f1d1d" stroke-width="1.5"/><rect x="-6" y="-16" width="12" height="5" fill="#fff"/></g>`;
const ESPION = `<ellipse cy="34" rx="26" ry="6" fill="#1b2440" opacity=".12"/><path d="M-22 32c0-20 10-28 22-28s22 8 22 28z" fill="#4b5563"/><circle cy="-10" r="15" fill="#f3d2b5"/><path d="M-22 -16h44l-6-6h-32z" fill="#1f2937"/><path d="M-13 -22c2-12 24-12 26 0z" fill="#1f2937"/><rect x="-12" y="-13" width="10" height="6" rx="2" fill="#111827"/><rect x="2" y="-13" width="10" height="6" rx="2" fill="#111827"/><path d="M-2 -10h4" stroke="#111827" stroke-width="2"/><circle cx="28" cy="2" r="10" fill="#dbeafe" stroke="#1f2937" stroke-width="3"/><path d="M21 10l-9 10" stroke="#1f2937" stroke-width="4" stroke-linecap="round"/>`;
const proxyDessin = D.serveur.replace('#3a4663', '#1f6b52').replace(/#56648a/g, '#3f9474') + `<g transform="translate(34 14) scale(.55)">${BDD}</g>`;

/* envoie un dessin le long d'un chemin ; le jeton reste à l'arrivée sauf si garder = false */
async function envoi(S, dessin, chemin, { dy = -40, duree = 650, saut = 26, garder = false } = {}) {
  const g = S.jeton(dessin, chemin[0], dy);
  await S.voyage(g, chemin, { dy, duree, saut });
  if (!garder) g.remove();
  return g;
}
/* message HTTP : lignes [texte, note], indices surlignés */
function msg(lignes, vu = []) {
  return `<div class="m2-msg">${lignes.map(([l, n], i) => `<div class="${vu.includes(i) ? 'vu' : ''}">${l ? H.esc(l) : '<span class="vide">↵ (ligne vide)</span>'}${n ? ` <small>← ${n}</small>` : ''}</div>`).join('')}</div>`;
}
const titre = t => `<div class="m2-titre">${t}</div>`;
const cookies = (liste, nouv = -1) => `<div class="m2-pot">${liste.map((c, i) => `<span class="m2-cookie ${i === nouv ? 'nouv' : ''}">${c}</span>`).join('')}</div>`;

/* =====================================================================
   Niveau 1 · Le guichet HTTP
   ===================================================================== */
const URL_P = [['u-proto', 'http://', '#6d28d9', 'protocole'], ['u-hote', 'www.cisco.com', BLEU, 'nom du serveur'], ['u-fichier', '/index.html', VERT, 'fichier']];
const NAV = { x: 20, y: 40, w: 330, h: 290 }, CH = 8.43;
function navigateur(S) {
  const { x, y, w, h } = NAV;
  let ux = x + 24;
  const parts = URL_P.map(([k, t]) => {
    const l = t.length * CH;
    const g = `<g data-k="${k}"><rect class="cadre" x="${ux - 2}" y="${y + 28}" width="${l + 4}" height="22" rx="5" fill="#fff" fill-opacity="0" stroke="#1b2440" stroke-width="0"/><text x="${ux}" y="${y + 44}" font-size="14" fill="#1b2440" ${MONO}>${t}</text></g>`;
    ux += l; return g;
  }).join('');
  S.ajoute(S.fond.objets, `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#fff" stroke="#2b3553" stroke-width="3"/>
    <path d="M${x + 1.5} ${y + 58}V${y + 12}a10.5 10.5 0 0 1 10.5-10.5h${w - 24}a10.5 10.5 0 0 1 10.5 10.5V${y + 58}z" fill="#e8edf6"/>
    <circle cx="${x + 18}" cy="${y + 14}" r="5" fill="#ff6159"/><circle cx="${x + 34}" cy="${y + 14}" r="5" fill="#ffbd2e"/><circle cx="${x + 50}" cy="${y + 14}" r="5" fill="#28c941"/>
    <text x="${x + w - 14}" y="${y + 18}" text-anchor="end" font-size="12" font-weight="700" fill="#55607a">Firefox · client Web</text>
    <rect x="${x + 12}" y="${y + 26}" width="${w - 24}" height="26" rx="13" fill="#fff" stroke="#c5cfe2" stroke-width="1.5"/>
    ${parts}
    ${txt(x + w / 2, y + h / 2 + 40, 'En attente de la page…', 'font-size="14" fill="#9aa6bd"')}</g>`);
}
function urlCouleurs(S, etiquettes = true) {
  let ux = NAV.x + 24; const y = NAV.y;
  URL_P.forEach(([, t, c, nom], i) => {
    const l = t.length * CH;
    S.dessine(`<rect x="${ux}" y="${y + 49}" width="${l}" height="4" rx="2" fill="${c}"/>`);
    if (etiquettes) S.dessine(`<path d="M${ux + l / 2} ${y + 56}V${y + 66 + i % 2 * 18}" stroke="${c}" stroke-width="1.5"/>` + txt(ux + l / 2, y + 80 + i % 2 * 18, nom, `font-size="13" font-weight="800" fill="${c}"`));
    ux += l;
  });
}
function barre(S, texte) {
  const { x, y, w } = NAV;
  S.dessine(`<rect x="${x + 16}" y="${y + 28}" width="${w - 32}" height="22" fill="#fff"/><text x="${x + 24}" y="${y + 44}" font-size="14" fill="#1b2440" ${MONO}>${H.esc(texte)}</text>`);
}
function page(S) {
  const x = NAV.x + 12, y = NAV.y + 64, w = NAV.w - 24;
  S.dessine(`<g><rect x="${x}" y="${y}" width="${w}" height="34" rx="6" fill="#049fd9"/><text x="${x + 14}" y="${y + 23}" font-size="17" font-weight="800" fill="#fff">cisco</text>
    <rect x="${x + w - 92}" y="${y + 11}" width="78" height="12" rx="6" fill="#fff" opacity=".5"/>
    <rect x="${x}" y="${y + 44}" width="${w}" height="86" rx="6" fill="#1b2440"/><circle cx="${x + w - 50}" cy="${y + 78}" r="26" fill="#2b6cb0" opacity=".6"/>
    ${txt(x + w / 2 - 20, y + 92, 'Your time is now', 'font-size="16" font-weight="700" fill="#fff"')}
    <rect x="${x}" y="${y + 142}" width="${w * .7}" height="9" rx="4" fill="#d6deee"/><rect x="${x}" y="${y + 159}" width="${w * .9}" height="9" rx="4" fill="#d6deee"/><rect x="${x}" y="${y + 176}" width="${w * .5}" height="9" rx="4" fill="#d6deee"/></g>`);
}
const REQ = [['GET /index.html HTTP/1.1', 'ligne de requête'], ['Host: www.cisco.com', 'serveur visé'], ['User-Agent: Firefox/3.6.10', 'logiciel client'],
  ['Accept: text/html,application/xhtml+xml', 'types acceptés'], ['Accept-Language: en-us,en;q=0.5', 'langue préférée'], ['Connection: keep-alive', 'garder la connexion TCP'], ['', 'fin des en-têtes']];
const REP = [['HTTP/1.1 200 OK', 'ligne de statut'], ['Date: Sun, 26 Sep 2010 20:09:20 GMT', ''], ['Server: Apache/2.0.52 (CentOS)', 'logiciel serveur'],
  ['Last-Modified: Tue, 30 Oct 2007 17:00:02 GMT', ''], ['ETag: "17dc6-a5c-bf716880"', ''], ['Accept-Ranges: bytes', ''], ['Content-Length: 2652', 'taille du corps'],
  ['Keep-Alive: timeout=10, max=100', ''], ['Connection: Keep-Alive', ''], ['Content-Type: text/html; charset=ISO-8859-1', 'type du contenu'], ['', 'fin des en-têtes'], ['<html> … le code HTML de la page', 'corps']];
const CODES = [['1xx', 'Information', ''], ['2xx', 'Succès', '200 OK'], ['3xx', 'Redirection', '301 Moved Permanently'], ['4xx', 'Erreur du client', '404 Not Found'], ['5xx', 'Erreur du serveur', '505 HTTP Version Not Supported']];
const tableCodes = vu => H.table(['Code', 'Famille', 'Exemple du cours'], CODES.map(c => [`<b>${c[0]}</b>`, c[1], c[2] ? `<code>${c[2]}</code>` : '—']), { vu });

JEU.niveau('m2-n1', {
  titre: 'Le guichet HTTP',
  notions: 'URL, DNS, requête et réponse HTTP, codes de statut, HTTPS',
  description: 'Le navigateur Firefox, le serveur DNS, Internet et le serveur Web www.cisco.com',
  panneauTitre: 'Ce qui circule',
  large: true,
  astuce: "Clique sur un serveur pour lire sa fiche. Quand une question porte sur un objet de la scène, tu peux cliquer dessus. Flèches ← → pour avancer ou reculer.",
  init(S) {
    S.fond.g.classList.add('m2');
    navigateur(S);
    S.pose('cli', NAV.x + NAV.w, 185); S.pose('cm', 394, 202);
    S.appareil('net', 'nuage', 575, 270, { nom: 'Internet' });
    S.appareil('dns', 'serveur', 575, 95, { nom: 'Serveur DNS', fiche: '<b>Serveur DNS</b><br>Traduit un nom de domaine en adresse IP.<br>Service sur UDP, port 53.' });
    S.appareil('web', 'serveur', 800, 200, { nom: 'Serveur Web', sous: 'www.cisco.com', fiche: '<b>Serveur Web www.cisco.com</b><br>Logiciel : Apache.<br>HTTP : TCP, port 80. HTTPS : port 443.' });
    S.lien('cli', 'net'); S.lien('net', 'dns'); S.lien('net', 'web');
  },
  panneau(r) {
    const i = r.i, rep = r.repondu;
    const url = '<p><code>http://www.cisco.com/index.html</code></p>';
    const decoupe = H.table(['Morceau', 'Rôle'], [['<code>http</code>', 'protocole (schéma) : comment parler'], ['<code>www.cisco.com</code>', 'nom du serveur : à qui parler'], ['<code>/index.html</code>', 'fichier demandé']], { vu: 1 });
    if (i === 0) return titre("Barre d'adresse") + url + H.vide("Rien n'est encore parti. Une page Web = un fichier HTML de base + des objets (images, sons…), chacun avec son URL.");
    if (i === 1) return titre("Barre d'adresse") + (rep ? decoupe : url + H.vide('URL : Uniform Resource Locator. Elle donne l\'adresse de la ressource et le protocole pour y accéder.'));
    if (i === 2) return titre("Barre d'adresse") + decoupe + titre('Adresse IP du serveur') + (rep ? '<p>Obtenue auprès du <b>serveur DNS</b>.</p>' : '<p><b>inconnue</b> : tu n\'as qu\'un nom.</p>');
    if (i === 3) return titre('Connexion TCP') + (rep ? H.table(['Sens', 'Segment'], [['client → serveur', '<code>SYN</code>'], ['serveur → client', '<code>SYN+ACK</code>'], ['client → serveur', '<code>ACK</code>']]) + '<p>Connexion ouverte vers le <b>port 80</b> du serveur.</p>' : H.vide('Pas encore de connexion.'));
    if (i === 4) return titre('Requête HTTP (texte)') + msg(REQ, rep ? [1] : [0]);
    if (i === 5) return titre('Requête HTTP (texte)') + msg(REQ, [0]) + (rep ? H.table(['Méthode', 'Sert à'], [['<code>GET</code>', 'demander et obtenir une ressource'], ['<code>POST</code>', 'envoyer des données (formulaire)']]) : '');
    if (i === 6) return titre('Réponse HTTP (texte)') + msg(REP, rep ? [6] : [0]);
    if (i === 7) return titre('Les cinq familles de codes') + tableCodes(rep ? 2 : []);
    if (i === 8) return titre('Les cinq familles de codes') + tableCodes(rep ? 4 : []);
    if (i === 9) return titre('Le dialogue complet (diapo du cours)') + H.table(['Sens', 'Message'], [['→', 'TCP : SYN'], ['←', 'SYN+ACK'], ['→', 'ACK'], ['→', '<b>HTTP GET request</b>'], ['←', 'ACK'], ['←', '<b>HTTP reply</b>'], ['→ ←', 'FIN+ACK, ACK (fermeture)']], { vu: [3, 5] });
    if (i === 10) return titre("Ce que l'espion voit") + (rep ? msg(REQ.slice(0, 3), [0, 1]) + '<p>En <b>texte clair</b> : lisible tel quel.</p>' : H.vide('Que peut-il lire ?'));
    return titre('HTTP ou HTTPS') + H.table(['', 'HTTP', 'HTTPS'], [['Requête → réponse', 'oui', 'oui, le même dialogue'], ['Chiffrement', 'non, texte clair', 'oui, par TLS'], ['Authentifie le site', 'non', 'oui'], ['Port', '80', '443']]);
  },
  etapes: [
    { titre: 'La mission',
      texte: `Tu es <b>Firefox</b>, le navigateur (client Web) de Dayan. Il tape <code>http://www.cisco.com/index.html</code> et appuie sur Entrée. Ta mission : afficher cette page.
        <p>Pour l'obtenir, tu vas parler <b>HTTP</b> (HyperText Transfer Protocol), un protocole de la <b>couche application</b> (couche 7). Cette couche est l'interface entre ton application et le réseau. Un protocole y fixe les messages échangés, leur forme, leur sens et ce que chacun fait en les recevant.</p>`,
      scene(S) { S.jeton(D.jeton('data'), 'cm', -40); } },
    { titre: "Lire l'URL",
      texte: "Une <b>URL</b> (Uniform Resource Locator) dit <b>où</b> se trouve une ressource et <b>comment</b> y accéder. Le navigateur la coupe en trois morceaux.",
      q: { p: "Quel morceau désigne la machine à contacter ? Clique-le dans la barre d'adresse.", o: [
        ['http://', false, "C'est le protocole (schéma) : il dit <b>comment</b> parler, pas à qui.", 'u-proto'],
        ['www.cisco.com', true, "C'est le nom du serveur Web. <code>/index.html</code> est le fichier demandé sur ce serveur.", 'u-hote'],
        ['/index.html', false, "C'est le fichier demandé, une fois arrivé sur le serveur.", 'u-fichier']] },
      scene(S, r) { if (r.repondu) urlCouleurs(S); S.jeton(D.jeton('data'), 'cm', -40); } },
    { titre: 'Un nom, pas une adresse',
      texte: "Pour envoyer un paquet, il faut l'<b>adresse IP</b> du serveur. Or tu n'as qu'un <b>nom</b> : www.cisco.com.",
      q: { p: "À qui demandes-tu l'adresse IP de www.cisco.com ? Clique-le.", o: [
        ['Au serveur Web lui-même', false, "Pour le joindre, il faudrait déjà son adresse IP : c'est justement ce qui te manque.", 'web'],
        ['Au serveur DNS', true, "Le DNS (Domain Name System) traduit un nom de domaine en adresse IP. Le niveau 3 de ce monde montre comment il la trouve.", 'dns'],
        ['À Internet', false, "Internet transporte les paquets ; il ne traduit pas les noms.", 'net']] },
      async scene(S, r) {
        urlCouleurs(S);
        if (!r.repondu) { S.jeton(D.jeton('data'), 'cm', -40); return; }
        S.halo('dns');
        if (r.anim) {
          await envoi(S, pilule('www.cisco.com ?', ROUGE), ['cm', 'net', 'dns'], { dy: -20 });
          await envoi(S, pilule('voici son @IP', VERT), ['dns', 'net', 'cm'], { dy: -20 });
        }
        S.jeton(pilule('@IP de www.cisco.com : connue', VERT), [470, 200], 0);
      }, anim: true },
    { titre: 'Ouvrir la connexion',
      texte: "Tu as l'adresse IP. HTTP s'appuie sur <b>TCP</b>, à la couche transport, et un serveur Web attend ses clients sur le <b>port 80</b>.",
      q: { p: "Que fais-tu avant d'envoyer ta demande de page ?", colonne: true, o: [
        ["J'ouvre une connexion TCP vers le port 80 du serveur", true, "Le client crée une socket et ouvre la connexion : SYN, SYN+ACK, ACK. Le serveur l'accepte. Les messages HTTP passeront dans cette connexion."],
        ["J'envoie la demande en UDP, c'est plus rapide", false, "HTTP utilise TCP : une page doit arriver complète et dans l'ordre."],
        ["Je demande au serveur DNS d'ouvrir la connexion pour moi", false, "Le DNS donne seulement l'adresse. C'est le client qui ouvre la connexion TCP."]] },
      async scene(S, r) {
        urlCouleurs(S);
        if (!r.repondu) { S.jeton(D.jeton('data'), 'cm', -40); return; }
        S.halo('web');
        if (r.anim) {
          await envoi(S, pilule('SYN', BLEU), ['cm', 'net', 'web'], { dy: -20, duree: 500 });
          await envoi(S, pilule('SYN+ACK', BLEU), ['web', 'net', 'cm'], { dy: -20, duree: 500 });
          await envoi(S, pilule('ACK', BLEU), ['cm', 'net', 'web'], { dy: -20, duree: 500 });
        }
        S.dessine(`<path d="M350 185L575 270L800 200" fill="none" stroke="${VERT}" stroke-width="12" stroke-linejoin="round" opacity=".22"/>`);
        S.jeton(pilule('TCP · port 80', VERT, '#fff', 12.5), [452, 160], 0);
      }, anim: true },
    { titre: 'La requête (request)',
      texte: `Tu écris ta demande : un message de <b>requête</b> HTTP, en texte. Il est à droite.
        <p>La 1re ligne, la <b>ligne de requête</b>, contient la méthode <code>GET</code>, la ressource <code>/index.html</code> et la version <code>HTTP/1.1</code>. Puis viennent les <b>en-têtes</b> (headers), un par ligne, et une <b>ligne vide</b> obligatoire qui les sépare du corps (vide ici).</p>`,
      q: { p: "Un même serveur peut héberger plusieurs sites. Quel en-tête lui dit quel site tu veux ?", o: [
        ['Host: www.cisco.com', true, "Host donne le nom du serveur visé, tel qu'il apparaît dans l'URL."],
        ['User-Agent: Firefox/3.6.10', false, "User-Agent décrit le logiciel client (ici Firefox), pas le site demandé."],
        ['Accept: text/html,…', false, "Accept dit quels types de contenu tu acceptes en réponse (HTML, XHTML…)."]] },
      async scene(S, r) {
        urlCouleurs(S);
        S.dessine(`<path d="M350 185L575 270L800 200" fill="none" stroke="${VERT}" stroke-width="12" stroke-linejoin="round" opacity=".22"/>`);
        if (!r.repondu) { S.jeton(lettre('GET'), 'cm', -50); return; }
        S.halo('web');
        const g = S.jeton(lettre('GET'), 'cm', -50);
        if (r.anim) await S.voyage(g, ['cm', 'net', 'web'], { dy: -50, duree: 700 }); else S.poser(g, 'web', -50);
      }, anim: true },
    { titre: 'Les méthodes',
      texte: "<code>GET</code> sert à <b>obtenir</b> une ressource. Ce n'est pas la seule méthode de HTTP.",
      q: { p: "Sur un autre site, tu remplis un formulaire d'inscription et tu cliques « Envoyer ». Quelle méthode porte tes données vers le serveur ?", o: [
        ['GET', false, "GET demande des données au serveur ; il n'est pas fait pour lui en envoyer."],
        ['POST', true, "POST transmet des données au serveur, par exemple un formulaire."],
        ['Host', false, "Host est un en-tête, pas une méthode : il nomme le serveur visé."]] },
      scene(S) {
        urlCouleurs(S); S.halo('web');
        S.dessine(`<path d="M350 185L575 270L800 200" fill="none" stroke="${VERT}" stroke-width="12" stroke-linejoin="round" opacity=".22"/>`);
        S.jeton(lettre('GET'), 'web', -50);
      } },
    { titre: 'La réponse (response)',
      texte: `Le serveur Apache trouve <code>index.html</code> et répond. La 1re ligne, la <b>ligne de statut</b>, contient la version, un <b>code de statut</b> et une phrase : <code>HTTP/1.1 200 OK</code>. Puis les en-têtes, la ligne vide, et le corps : le code HTML.`,
      q: { p: "Dans la réponse, <code>Content-Length: 2652</code>. Que mesure ce nombre ?", colonne: true, o: [
        ['La taille du corps (le code HTML), en octets', true, "Le navigateur sait ainsi quand la page est arrivée en entier : 2652 octets après la ligne vide."],
        ["Le nombre de lignes d'en-tête", false, "Les en-têtes s'arrêtent à la ligne vide ; aucun champ ne les compte."],
        ['La durée de validité de la page, en secondes', false, "Ce rôle revient à Expires ou à Cache-Control (niveau 2)."]] },
      async scene(S, r) {
        urlCouleurs(S);
        S.dessine(`<path d="M350 185L575 270L800 200" fill="none" stroke="${VERT}" stroke-width="12" stroke-linejoin="round" opacity=".22"/>`);
        const g = S.jeton(lettre('200 OK'), 'web', -50);
        if (!r.repondu) { S.halo('web'); return; }
        S.halo('net');
        if (r.anim) await S.voyage(g, ['web', 'net', 'cm'], { dy: -50, duree: 700 }); else S.poser(g, 'cm', -50);
      }, anim: true },
    { titre: 'Les codes 3xx',
      texte: "Le code de statut résume le résultat en trois chiffres. Le premier donne la famille (tableau à droite).",
      q: { p: "Un site a déménagé pour toujours de <code>http://oldsite.com</code> vers <code>http://newsite.com</code>. Tu tapes l'ancienne adresse. Que répond le serveur ?", o: [
        ['200 OK', false, "200 voudrait dire que la page demandée est ici et envoyée. Elle n'y est plus."],
        ['301 Moved Permanently', true, "Redirection (3xx) : la nouvelle adresse est dans l'en-tête <code>Location</code>. Le navigateur y va tout seul."],
        ['404 Not Found', false, "404 dit que la ressource est introuvable. Ici le serveur sait où elle est partie : il te redirige."]] },
      async scene(S, r) {
        barre(S, 'http://oldsite.com');
        S.dessine(`<rect x="735" y="253" width="130" height="19" fill="#fff"/><text x="800" y="266" text-anchor="middle" font-size="14" fill="#1b2440" ${MONO}>oldsite.com</text>`);
        const g = S.jeton(lettre(r.repondu ? '301' : '???'), 'web', -50);
        if (!r.repondu) { S.halo('web'); return; }
        if (r.anim) await S.voyage(g, ['web', 'net', 'cm'], { dy: -50, duree: 700 }); else S.poser(g, 'cm', -50);
        S.jeton(pilule('Location: http://newsite.com', BLEU, '#fff', 12.5), [470, 330], 0);
      }, anim: true },
    { titre: 'Faute du client ou du serveur ?',
      texte: "Si tu demandes <code>http://example.com/missingpage.html</code>, qui n'existe pas, le serveur répond <code>404 Not Found</code> : erreur du client, la requête vise une mauvaise URL.",
      q: { p: "Cette fois, ton client parle HTTP/1.0 et le serveur n'accepte que HTTP/1.1. Quel code reçois-tu ?", colonne: true, o: [
        ['404 Not Found', false, "La page existe bien. Le problème vient de la version du protocole."],
        ['505 HTTP Version Not Supported', true, "Famille 5xx : le serveur refuse de prendre en charge cette version de HTTP."],
        ['200 OK', false, "Le serveur ne peut pas traiter la demande : ce n'est pas un succès."]] },
      async scene(S, r) {
        urlCouleurs(S, false);
        S.jeton(pilule('Firefox parle HTTP/1.0', '#55607a', '#fff', 12.5), [185, 190], 0);
        const g = S.jeton(lettre(r.repondu ? '505' : '???'), 'web', -50);
        if (!r.repondu) { S.halo('web'); return; }
        if (r.anim) await S.voyage(g, ['web', 'net', 'cm'], { dy: -50, duree: 700 }); else S.poser(g, 'cm', -50);
      }, anim: true },
    { titre: "La page s'affiche",
      texte: "Retour à notre réponse <code>200 OK</code>. Le navigateur déchiffre le code HTML et met la page en forme dans sa fenêtre. Puis la connexion TCP se ferme.",
      q: { p: "Tu recharges la page une minute plus tard. Le serveur se souvient-il de ta première visite ?", colonne: true, o: [
        ["Oui, il garde l'historique de chaque client", false, "Non : il n'a rien noté. Chaque requête est traitée comme si c'était la première."],
        ['Non : HTTP est sans état (stateless)', true, "Le serveur ne conserve aucune information sur les requêtes passées. Pour se souvenir de toi, il faudra des cookies : niveau suivant."],
        ['Oui, tant que ton adresse IP ne change pas', false, "HTTP ne mémorise rien, même avec la même adresse IP."]] },
      scene(S, r) {
        urlCouleurs(S, false); page(S);
        if (r.repondu) S.bulle('web', 'Qui es-tu ?', { dy: -52 });
      } },
    { titre: 'Un espion sur le réseau',
      texte: "Un espion écoute le réseau, par exemple un Wi-Fi public, et intercepte tes messages.",
      q: { p: "Que peut-il lire dans ta requête HTTP ?", colonne: true, o: [
        ['Tout : la ligne de requête, Host, les en-têtes…', true, "HTTP envoie ses messages en <b>texte clair</b> : la requête, et aussi la réponse, se lisent telles quelles."],
        ['Rien : HTTP chiffre les messages', false, "C'est HTTPS qui chiffre, pas HTTP."],
        ['Seulement les adresses IP', false, "Les adresses IP sont visibles, et le message HTTP aussi, en clair."]] },
      scene(S, r) {
        urlCouleurs(S, false); page(S);
        S.dessine(`<g transform="translate(488 340)">${ESPION}</g>`);
        S.jeton(lettre('GET'), 'net', -45);
        if (r.repondu) S.dessine(D.bulle(478, 298, 'Host: www.cisco.com…', { couleur: ROUGE }));
      } },
    { titre: 'HTTPS', fin: true,
      texte: `La solution : <b>HTTPS</b> (HTTP Secure). Même dialogue requête → réponse, mais le flux est <b>chiffré par TLS</b> (Transport Layer Security) avant de partir, et le site est authentifié. Port 443.` +
        H.cle("URL → DNS → connexion TCP (port 80) → requête GET → réponse avec un code de statut → affichage. HTTP est sans état et en clair ; HTTPS chiffre avec TLS."),
      scene(S) {
        page(S);
        S.dessine(`<rect x="${NAV.x + 16}" y="${NAV.y + 28}" width="${NAV.w - 32}" height="22" fill="#fff"/>${cadenas(NAV.x + 30, NAV.y + 37)}<text x="${NAV.x + 44}" y="${NAV.y + 44}" font-size="13" fill="${VERT}" font-weight="700" ${MONO}>https://www.cisco.com/index.html</text>`);
        S.dessine(`<g transform="translate(488 340)">${ESPION}</g>`);
        S.jeton(lettre('TLS', VERT, '#d7f5e4'), 'net', -45);
        S.dessine(D.bulle(478, 298, 'x7#Qp9!kZ…', { couleur: ROUGE }));
        S.halo('web');
      } }
  ]
});

/* =====================================================================
   Niveau 2 · Mémoire du Web (cookies, cache, GET conditionnel)
   Trois quartiers côte à côte : la caméra glisse de l'un à l'autre.
   ===================================================================== */
const QA = 0, QB = 1100, QC = 2200;
function camera(S, x) {
  const svg = S.svg, de = S.etat.camX ?? x;
  S.etat.camX = x;
  if (de === x) { svg.setAttribute('viewBox', `${x} 0 900 400`); return; }
  svg.setAttribute('viewBox', `${de} 0 900 400`);
  S.tween(800, k => svg.setAttribute('viewBox', `${de + (x - de) * k} 0 900 400`)).catch(() => {});
}
const puce = (x, y, t, c = '#be185d', f = '#fdf2f8') => {
  const w = t.length * 7.4 + 18;
  return `<g><rect x="${x}" y="${y - 12}" width="${w}" height="24" rx="12" fill="${f}" stroke="${c}" stroke-width="2"/><text x="${x + w / 2}" y="${y + 4.5}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${c}" ${MONO}>${H.esc(t)}</text></g>`;
};
function miniNav(S, x, y, titreP, pub) {
  S.dessine(`<g transform="translate(${x} ${y})"><rect width="220" height="128" rx="10" fill="#fff" stroke="#2b3553" stroke-width="2.5"/><rect x="1" y="1" width="218" height="22" rx="9" fill="#e8edf6"/>
    <circle cx="13" cy="12" r="4" fill="#ff6159"/><circle cx="25" cy="12" r="4" fill="#ffbd2e"/><circle cx="37" cy="12" r="4" fill="#28c941"/>
    <text x="50" y="16" font-size="11.5" fill="#33415f" font-weight="700">${titreP}</text>
    <text x="12" y="44" font-size="13" font-weight="800" fill="#1b2440" font-family="Georgia,serif">The New York Times</text>
    <rect x="12" y="52" width="196" height="40" rx="5" fill="${pub ? '#fff1f2' : '#f1f5f9'}" stroke="#a78bfa" stroke-width="2" stroke-dasharray="${pub ? '0' : '5 4'}"/>
    ${pub ? chaussette(40, 72, .9) + chaussette(62, 74, .9, '#2563eb') + `<text x="84" y="70" font-size="12" font-weight="800" fill="#be123c">Chaussettes !</text><text x="84" y="85" font-size="10.5" fill="#55607a">pub AdX.com</text>` : txt(110, 77, 'publicité (AdX.com)', 'font-size="11.5" fill="#7c879e"')}
    <rect x="12" y="100" width="150" height="7" rx="3" fill="#d6deee"/><rect x="12" y="112" width="110" height="7" rx="3" fill="#d6deee"/></g>`);
}
/* contenu de la scène, quartier par quartier, à l'étape i */
function quartierA(S, i, r) {
  camera(S, QA);
  const pot = i < 2 || (i === 2 && !r.repondu) ? ['ebay 8734'] : ['ebay 8734', 'amazon 1678'];
  pot.forEach((c, k) => S.dessine(puce(178, 306 + k * 28, c)));
  if (i > 1 || (i === 1 && r.repondu)) S.dessine(puce(QA + 560, 320, i >= 3 && (i > 3 || r.repondu) ? '1678 : panier' : 'entrée 1678', '#3a4663', '#eef2f9'));
  if (i === 4) S.dessine(`<g transform="translate(430 104)"><rect x="-92" y="-18" width="184" height="34" rx="10" fill="#fffbea" stroke="#e7c66b" stroke-width="2"/>${txt(0, 4, 'une semaine plus tard…', 'font-size="14" font-weight="800" fill="#92400e"')}</g>`);
}
function quartierB(S, i, r) {
  camera(S, QB);
  const posé = i > 5 || (i === 5 && r.repondu);
  if (!posé) return;
  S.dessine(puce(QB + 112, 316, 'NY Times: 1634', '#b91c1c', '#fef2f2')); S.dessine(puce(QB + 112, 344, 'AdX: 7493', '#6d28d9', '#f5f3ff'));
  const vu = i === 5 ? 'NY Times sports' : i === 6 && !r.repondu ? 'NY Times sports' : i === 6 || !r.repondu ? 'sports · socks.com' : 'sports · socks · arts';
  S.dessine(puce(QB + 640, 370, '7493 : ' + vu, '#6d28d9', '#f5f3ff'));
}
function quartierC(S) { camera(S, QC); }
const copie = (S, ok) => S.dessine(`<g transform="translate(${QC + 520} 300)"><path d="M-14 -18h20l9 9v27h-29z" fill="#fff" stroke="${VERT}" stroke-width="2.5"/><path d="M6 -18v9h9" fill="none" stroke="${VERT}" stroke-width="2"/>${ok ? `<circle cx="14" cy="12" r="9" fill="${VERT}"/><path d="M9.500 12l3 3 6-6" fill="none" stroke="#fff" stroke-width="2.5"/>` : ''}${txt(0, 34, 'copie en cache', `font-size="12.5" font-weight="700" fill="${VERT}"`)}</g>`);

JEU.niveau('m2-n2', {
  titre: 'Mémoire du Web',
  notions: 'cookies, cookies tiers, cache Web (proxy), GET conditionnel',
  description: 'Trois quartiers : ton navigateur et Amazon, puis nytimes.com et AdX.com, puis un cache Web',
  panneauTitre: 'Mémoires',
  large: true,
  astuce: "Clique sur un objet de la scène pour lire sa fiche, ou pour répondre quand la question le demande. Flèches ← → pour avancer ou reculer.",
  init(S) {
    S.fond.g.classList.add('m2');
    /* quartier A : ton navigateur et Amazon */
    S.zone(QA + 14, 14, 872, 372, '#fdf6ec', 'Quartier des boutiques', '#9a3412');
    S.appareil('cli', 'pc', QA + 140, 175, { nom: 'Ton navigateur', fiche: '<b>Ton navigateur</b><br>Il garde les cookies dans un fichier de ton ordinateur.' });
    S.appareil('pot', POT, QA + 120, 320, { nom: 'fichier cookie', dyNom: 52, fiche: '<b>Fichier cookie</b><br>Stocké sur ton ordinateur, géré par le navigateur.' });
    S.appareil('amz', 'serveur', QA + 720, 175, { nom: 'Serveur Amazon', fiche: '<b>Serveur Amazon</b><br>Il crée un identifiant par nouvel utilisateur.' });
    S.appareil('bdd', BDD, QA + 800, 320, { nom: 'base de données', dyNom: 52, fiche: '<b>Base de données d\'Amazon</b> (backend)<br>Une entrée par identifiant de cookie.' });
    S.lien('cli', 'amz', { pointille: true, label: 'Internet' }); S.lien('amz', 'bdd');
    /* quartier B : nytimes.com, AdX.com, socks.com */
    S.zone(QB + 14, 14, 872, 372, '#f3f0ff');
    S.ajoute(S.fond.zones, txt(QB + 510, 44, 'Quartier des journaux', 'font-size="17" font-weight="800" fill="#5b21b6"'));
    S.appareil('cli2', 'pc', QB + 330, 300, { nom: 'Ton navigateur' });
    S.appareil('pot2', POT, QB + 70, 330, { nom: 'fichier cookie', dyNom: 52 });
    S.appareil('nyt', 'serveur', QB + 330, 72, { nom: 'nytimes.com', fiche: '<b>nytimes.com</b><br>Le site que tu as choisi de visiter : son cookie est <b>interne</b> (first party).' });
    S.appareil('adx', 'serveur', QB + 720, 300, { nom: 'AdX.com', fiche: '<b>AdX.com</b><br>Régie publicitaire : ses pubs sont intégrées à d\'autres sites. Son cookie est <b>tiers</b> (third party).' });
    S.appareil('socks', 'serveur', QB + 690, 72, { nom: 'socks.com', fiche: '<b>socks.com</b><br>Un site de chaussettes qui affiche des pubs AdX.' });
    S.ajoute(S.fond.objets, chaussette(QB + 742, 60, 1.1) + chaussette(QB + 762, 66, 1.1, '#2563eb'));
    S.lien('cli2', 'nyt', { pointille: true }); S.lien('cli2', 'adx', { pointille: true }); S.lien('cli2', 'socks', { pointille: true });
    /* quartier C : cache Web */
    S.zone(QC + 14, 14, 872, 372, '#ecfdf3', 'Quartier du cache', '#166534');
    S.appareil('c1', 'pc', QC + 120, 130, { nom: 'Client 1' });
    S.appareil('c2', 'pc', QC + 120, 300, { nom: 'Client 2' });
    S.appareil('proxy', proxyDessin, QC + 450, 215, { nom: 'Cache Web (proxy)', dyNom: 50, fiche: '<b>Cache Web = serveur proxy</b><br>Serveur pour les clients, client pour le serveur d\'origine. Garde des copies des objets récents sur son disque.' });
    S.appareil('orig', 'serveur', QC + 790, 215, { nom: "Serveur d'origine", fiche: "<b>Serveur d'origine</b><br>Il possède l'objet original. Il peut fixer les règles du cache : <code>Cache-Control: max-age=…</code> ou <code>no-cache</code>." });
    S.lien('c1', 'proxy'); S.lien('c2', 'proxy'); S.lien('proxy', 'orig', { label: 'Internet', ly: -14 });
  },
  panneau(r) {
    const i = r.i, rep = r.repondu;
    if (i <= 4) {
      const pot = i < 2 || (i === 2 && !rep) ? ['ebay 8734'] : ['ebay 8734', 'amazon 1678'];
      const bdd = i < 1 || (i === 1 && !rep) ? [] : [['1678', i > 3 || (i === 3 && rep) ? 'panier : 1 livre' : 'nouvel utilisateur']];
      const M = [null,
        [['GET / HTTP/1.1', ''], ['Host: www.amazon.com', ''], ['(aucun cookie Amazon)', '']],
        [['HTTP/1.1 200 OK', ''], ['Set-Cookie: 1678', 'pose le cookie']],
        [['GET /panier HTTP/1.1', ''], ['Host: www.amazon.com', ''], ['Cookie: 1678', 'renvoie le cookie']],
        [['GET / HTTP/1.1', ''], ['Host: www.amazon.com', ''], ['Cookie: 1678', 'renvoie le cookie']]][i];
      return titre('Fichier cookie (ton ordinateur)') + cookies(pot, i === 2 && rep ? 1 : -1) +
        titre("Base de données d'Amazon") + (bdd.length ? H.table(['Identifiant', 'Ce qu\'Amazon sait'], bdd, { nouv: (i === 1 || i === 3) && rep ? 0 : -1 }) : H.vide('vide')) +
        (M && (rep || i === 2) ? titre('Dernier message') + msg(M, [M.length - 1]) : '');
    }
    if (i <= 7) {
      const posé = i > 5 || (i === 5 && rep);
      const adx = [['7493', 'NY Times sports, 15/02/22']];
      if (i > 6 || (i === 6 && rep)) adx.push(['7493', 'socks.com, 16/02/22']);
      if (i === 7 && rep) adx.push(['7493', 'NY Times arts, 17/02/22']);
      const nyt = [['1634', 'sports, 15/02/22']].concat(i === 7 && rep ? [['1634', 'arts, 17/02/22']] : []);
      return titre('Fichier cookie (ton ordinateur)') + (posé ? `<div class="m2-pot"><span class="m2-cookie">NY Times: 1634 <small>interne</small></span><span class="m2-cookie">AdX: 7493 <small>tiers</small></span></div>` : H.vide('Aucun cookie de ces sites pour l\'instant.')) +
        (posé ? titre('Base de nytimes.com') + H.table(null, nyt) + titre('Base d\'AdX.com') + H.table(null, adx, { nouv: rep ? adx.length - 1 : -1 }) : '');
    }
    if (i <= 9) return titre('Disque du cache Web') + (i === 8 ? '<p>Copie de l\'objet, gardée au passage.</p>' : '<p>Copie de l\'objet : <b>servie au client 2</b>.</p>') +
      H.table(['Avantage du cache'], [['temps de réponse plus court'], ['moins de trafic sur le lien Internet'], ['moins de charge pour le serveur d\'origine']]);
    return titre('GET conditionnel') + msg([['GET /objet HTTP/1.1', ''], ['If-Modified-Since: <date de la copie>', 'date de la copie']], [1]) +
      (rep || i > 10 ? msg([['HTTP/1.0 304 Not Modified', 'pas de corps'], ['', '']], [0]) + '<p>Si l\'objet avait changé : <code>HTTP/1.0 200 OK</code> + la nouvelle version.</p>' : '');
  },
  etapes: [
    { titre: 'La mission',
      texte: `HTTP est sans état : un serveur oublie tout entre deux requêtes. Pourtant Amazon se souvient de ton panier. Comment ?
        <p>Grâce aux <b>cookies</b> : de petits fichiers que les sites utilisent pour mémoriser tes actions ou tes préférences (panier, langue, pages vues).</p>
        <p>Situation du cours : ton navigateur a déjà un cookie d'eBay, <code>ebay 8734</code>. Tu ouvres Amazon pour la première fois.</p>`,
      scene(S, r) { quartierA(S, 0, r); S.halo('cli'); S.jeton(lettre('GET'), 'cli', -60); } },
    { titre: 'Première visite',
      texte: "Ta première requête part vers Amazon. Elle ne contient aucun cookie Amazon : tu n'en as pas encore.",
      q: { p: "Amazon ne t'a jamais vu. Que fait son serveur en recevant cette requête ?", colonne: true, o: [
        ["Il crée un identifiant, 1678, et une entrée à ce numéro dans sa base de données", true, "Le serveur t'attribue un numéro et rangera ce qu'il sait de toi sous ce numéro, dans sa base (backend database)."],
        ["Il refuse : il ne connaît pas ton adresse IP", false, "Un site public répond à tout le monde. Et un cookie ne dépend pas de l'adresse IP."],
        ["Il te demande ton nom et ton adresse", false, "Il n'a besoin de rien te demander : un simple numéro suffit pour te reconnaître."]] },
      async scene(S, r) {
        quartierA(S, 1, r);
        const g = S.jeton(lettre('GET'), 'cli', -60);
        if (!r.repondu) return;
        S.halo('bdd');
        if (r.anim) await S.voyage(g, ['cli', 'amz'], { dy: -60, duree: 900 }); else S.poser(g, 'amz', -60);
      }, anim: true },
    { titre: 'Set-Cookie',
      texte: "Amazon répond comme d'habitude, avec une ligne d'en-tête en plus : <code>Set-Cookie: 1678</code>.",
      q: { p: "Où le navigateur range-t-il ce numéro ? Clique-le.", colonne: true, o: [
        ['Dans le fichier cookie de ton ordinateur', true, "Le navigateur ajoute « amazon 1678 » à son fichier cookie, à côté de « ebay 8734 ».", 'pot'],
        ["Dans la base de données d'Amazon", false, "La base d'Amazon a déjà l'entrée 1678. Le cookie, lui, est gardé côté client.", 'bdd'],
        ["Nulle part : il l'affiche puis l'oublie", false, "Sans le garder, le navigateur ne pourrait pas le renvoyer à la visite suivante."]] },
      async scene(S, r) {
        quartierA(S, 2, r);
        const g = S.jeton(lettre('Set-Cookie: 1678'), 'amz', -60);
        if (!r.repondu) return;
        S.halo('pot');
        if (r.anim) await S.voyage(g, ['amz', 'cli'], { dy: -60, duree: 900 }); else S.poser(g, 'cli', -60);
      }, anim: true },
    { titre: 'Le cookie revient',
      texte: "Tu ajoutes un livre à ton panier : une nouvelle requête part vers Amazon.",
      q: { p: "Quelle ligne d'en-tête ta requête porte-t-elle ?", o: [
        ['Cookie: 1678', true, "À chaque requête vers Amazon, le navigateur renvoie le cookie. Le serveur retrouve ton entrée et agit selon elle (action spécifique au cookie)."],
        ['Set-Cookie: 1678', false, "Set-Cookie va du serveur vers le client, dans une réponse. Dans une requête, on écrit Cookie."],
        ['Cookie: 1678 et Cookie: 8734', false, "Le navigateur n'envoie à un site que ses propres cookies : Amazon ne voit pas celui d'eBay."]] },
      async scene(S, r) {
        quartierA(S, 3, r);
        const g = S.jeton(lettre(r.repondu ? 'Cookie: 1678' : '?'), 'cli', -60);
        if (!r.repondu) return;
        S.halo('bdd');
        if (r.anim) await S.voyage(g, ['cli', 'amz'], { dy: -60, duree: 900 }); else S.poser(g, 'amz', -60);
        S.bulle('bdd', 'accès : 1678', { dy: -42 });
      }, anim: true },
    { titre: 'Une semaine plus tard',
      texte: "Tu reviens sur Amazon une semaine plus tard, depuis le Wi-Fi d'un café : nouveau réseau, nouvelle adresse IP.",
      q: { p: "Amazon te reconnaît-il ?", colonne: true, o: [
        ['Oui : le navigateur renvoie Cookie: 1678', true, "Le cookie est dans ton fichier, pas lié au réseau. Le serveur retrouve l'entrée 1678."],
        ['Non : HTTP est sans état', false, "HTTP seul oublie tout, mais le cookie remet le souvenir dans chaque requête."],
        ['Non : ton adresse IP a changé', false, "Le cookie ne dépend pas de l'adresse IP : il voyage dans la requête HTTP."]] },
      async scene(S, r) {
        quartierA(S, 4, r);
        const g = S.jeton(lettre('Cookie: 1678'), 'cli', -60);
        if (!r.repondu) return;
        if (r.anim) await S.voyage(g, ['cli', 'amz'], { dy: -60, duree: 900 }); else S.poser(g, 'amz', -60);
        S.halo('amz');
        S.bulle('amz', 'Bon retour, 1678 !', { dy: -98 });
      }, anim: true },
    { titre: 'Une pub venue d\'ailleurs',
      texte: "Nouveau quartier. Une page Web peut assembler des morceaux venus de plusieurs serveurs. Le 15/02, tu ouvres la rubrique Sports de <b>nytimes.com</b> ; au milieu, une publicité est hébergée chez <b>AdX.com</b>, une régie publicitaire.",
      q: { p: "Que fait ton navigateur pour afficher cette publicité ?", colonne: true, o: [
        ['Il contacte aussi AdX.com pour la télécharger', true, "Deux serveurs, deux cookies : nytimes.com pose 1634, un cookie <b>interne</b> (first party), venu du site choisi. AdX.com pose 7493, un cookie <b>tiers</b> (third party), venu d'un site que tu n'as pas choisi de visiter. La requête vers AdX dit d'où tu viens : <code>Referrer: NY Times Sports</code>."],
        ['Rien : nytimes.com envoie la pub déjà incluse', false, "La page contient seulement une référence vers la pub. Le navigateur doit aller la chercher chez AdX.com."],
        ['Il demande la pub au serveur DNS', false, "Le DNS donne l'adresse d'AdX.com, mais c'est AdX.com qui envoie la pub."]] },
      async scene(S, r) {
        quartierB(S, 5, r);
        if (!r.repondu) { S.halo('cli2'); S.jeton(lettre('GET'), 'cli2', -60); return; }
        S.halo('adx');
        if (r.anim) {
          await S.pause(800);
          await envoi(S, lettre('GET'), ['cli2', 'nyt'], { dy: -55 });
          await envoi(S, lettre('Set-Cookie: 1634', '#b91c1c', '#fee2e2'), ['nyt', 'cli2'], { dy: -55 });
          await envoi(S, lettre('GET · Referrer: NY Times'), ['cli2', 'adx'], { dy: -55 });
          await envoi(S, lettre('Set-Cookie: 7493', '#6d28d9', '#ede9fe'), ['adx', 'cli2'], { dy: -55 });
        }
        miniNav(S, QB + 30, 120, 'nytimes.com · Sports', false);
      }, anim: true },
    { titre: 'Le cookie tiers te suit',
      texte: "Le lendemain, 16/02, tu visites <b>socks.com</b>, un site de chaussettes. Lui aussi affiche des pubs AdX.",
      q: { p: "Pour afficher cette pub, que reçoit AdX.com ?", colonne: true, o: [
        ['« Referrer: socks.com, cookie: 7493 »', true, "Le navigateur renvoie à AdX son cookie 7493. AdX note : 7493 → socks.com, 16/02/22."],
        ['Rien sur toi : tu es sur un autre site', false, "Le navigateur renvoie le cookie d'AdX à chaque pub AdX, quel que soit le site visité."],
        ['Un nouveau cookie, différent de 7493', false, "AdX a déjà posé 7493 : le navigateur le renvoie, et AdX garde le même numéro."]] },
      async scene(S, r) {
        quartierB(S, 6, r);
        if (!r.repondu) { S.halo('socks'); S.jeton(lettre('GET'), 'cli2', -60); return; }
        S.halo('adx');
        if (r.anim) {
          await envoi(S, lettre('GET'), ['cli2', 'socks'], { dy: -55 });
          await envoi(S, lettre('page + pub AdX'), ['socks', 'cli2'], { dy: -55 });
          await envoi(S, lettre('Cookie: 7493', '#6d28d9', '#ede9fe'), ['cli2', 'adx'], { dy: -55, garder: true });
        } else S.jeton(lettre('Cookie: 7493', '#6d28d9', '#ede9fe'), 'adx', -55);
      }, anim: true },
    { titre: 'Des chaussettes partout',
      texte: r => "Le 17/02, tu lis la rubrique Arts du New York Times. Une pub de chaussettes apparaît !" + (r.repondu ?
        `<p class="cle"><b>RGPD</b> (Règlement général sur la protection des données, 2018) : un identifiant de cookie qui permet de t'identifier est une donnée personnelle. Un cookie qui n'est pas strictement nécessaire au site ne peut être activé qu'avec ton consentement explicite : c'est le bandeau « Accepter / Refuser ».</p>` : ''),
      q: { p: "Pourquoi cette pub de chaussettes ?", colonne: true, o: [
        ['AdX relie tes visites grâce au même cookie 7493', true, "Le cookie tiers suit ta navigation sur tous les sites qui affichent des pubs AdX. AdX cible ses pubs selon ton historique."],
        ['nytimes.com sait que tu as visité socks.com', false, "nytimes.com ne voit que son cookie 1634 et ses rubriques (sports, arts)."],
        ["C'est le hasard", false, "AdX a noté 7493 → socks.com la veille : la pub est ciblée."]] },
      async scene(S, r) {
        quartierB(S, 7, r);
        miniNav(S, QB + 30, 120, 'nytimes.com · Arts', r.repondu);
        if (!r.repondu) { S.halo('cli2'); return; }
        S.halo('adx');
        if (r.anim) {
          await envoi(S, lettre('Cookie: 7493', '#6d28d9', '#ede9fe'), ['cli2', 'adx'], { dy: -55 });
          await envoi(S, lettre('pub ciblée', '#be123c', '#ffe4e6'), ['adx', 'cli2'], { dy: -55 });
        }
      }, anim: true },
    { titre: 'Le cache Web (proxy)', anim: true,
      texte: "Dernier quartier. Un <b>cache Web</b>, aussi appelé <b>serveur proxy</b>, répond aux requêtes HTTP à la place du serveur d'origine. Il garde sur son disque des copies des objets récemment demandés.<p>Client 1 demande un objet que le cache n'a pas encore : le cache le demande au serveur d'origine, en garde une copie, puis le transmet.</p>",
      async scene(S, r) {
        quartierC(S);
        if (r.anim) {
          await S.pause(800);
          S.halo('c1');
          await envoi(S, lettre('GET'), ['c1', 'proxy'], { dy: -55 });
          await envoi(S, lettre('GET'), ['proxy', 'orig'], { dy: -55 });
          await envoi(S, lettre('objet'), ['orig', 'proxy'], { dy: -55 });
          copie(S, false);
          await envoi(S, lettre('objet'), ['proxy', 'c1'], { dy: -55, garder: true });
        } else { copie(S, false); S.jeton(lettre('objet'), 'c1', -55); }
        S.halo('proxy');
      } },
    { titre: 'Deuxième demande',
      texte: "Juste après, client 2 demande le même objet.",
      q: { p: "Qui lui répond ? Clique-le.", o: [
        ['Le cache Web', true, "Il a une copie : il répond tout de suite, sans déranger le serveur d'origine. Réponse plus rapide, moins de trafic sur le lien Internet, moins de charge pour le serveur.", 'proxy'],
        ["Le serveur d'origine", false, "Inutile d'aller si loin : le cache a gardé une copie de l'objet.", 'orig'],
        ['Client 1', false, "Les clients ne se servent pas entre eux : tout passe par le cache.", 'c1']] },
      async scene(S, r) {
        quartierC(S); copie(S, false);
        if (!r.repondu) { S.halo('c2'); S.jeton(lettre('GET'), 'c2', -55); return; }
        S.halo('proxy');
        if (r.anim) { await envoi(S, lettre('GET'), ['c2', 'proxy'], { dy: -55 }); await envoi(S, lettre('objet'), ['proxy', 'c2'], { dy: -55, garder: true }); }
        else S.jeton(lettre('objet'), 'c2', -55);
      }, anim: true },
    { titre: 'GET conditionnel',
      texte: "Problème : depuis, le serveur d'origine a peut-être modifié l'objet. La copie du cache serait alors périmée. Pour vérifier, le cache envoie un <b>GET conditionnel</b>, avec l'en-tête <code>If-Modified-Since: &lt;date de sa copie&gt;</code>.",
      q: { p: "L'objet n'a pas changé depuis cette date. Que répond le serveur d'origine ?", colonne: true, o: [
        ["304 Not Modified, sans l'objet", true, "Le serveur ne renvoie pas l'objet : la copie du cache est à jour et peut servir. On économise le transfert."],
        ["200 OK avec l'objet", false, "C'est la réponse quand l'objet a été modifié après la date : il envoie la nouvelle version."],
        ['404 Not Found', false, "L'objet existe toujours ; il n'a juste pas changé."]] },
      async scene(S, r) {
        quartierC(S); copie(S, r.repondu);
        S.halo('orig');
        const g = S.jeton(lettre('If-Modified-Since'), 'proxy', -55);
        if (!r.repondu) return;
        if (r.anim) { await S.voyage(g, ['proxy', 'orig'], { dy: -55, duree: 800 }); g.remove(); await envoi(S, lettre('304 Not Modified'), ['orig', 'proxy'], { dy: -55, garder: true }); }
        else { g.remove(); S.jeton(lettre('304 Not Modified'), 'proxy', -55); }
      }, anim: true },
    { titre: 'Bilan', fin: true,
      texte: "Le serveur d'origine peut aussi régler le cache avec l'en-tête <code>Cache-Control</code> : <code>max-age=&lt;secondes&gt;</code> (durée de conservation) ou <code>no-cache</code>." +
        H.cle("HTTP est sans état ; le cookie (<code>Set-Cookie</code> dans la réponse, puis <code>Cookie</code> dans chaque requête) permet au serveur de te reconnaître. Un cookie tiers suit ta navigation d'un site à l'autre. Le cache Web garde des copies ; le GET conditionnel vérifie qu'elles sont à jour (<code>304 Not Modified</code>)."),
      scene(S) { quartierC(S); copie(S, true); S.halo('proxy'); S.jeton(lettre('objet à jour', VERT, '#d7f5e4'), 'proxy', -55); } }
  ]
});

/* =====================================================================
   Niveau 3 · La chasse à l'adresse (DNS)
   ===================================================================== */
const ARBRE = [['root', 'Racine « . »', 58, ['.com – IP1', '.edu – IP2', '.net – IP3']], ['com', 'com', 163, ['.google – 8.8.8.8', '.microsoft – 121.1.1.1']],
  ['ms', 'microsoft', 268, ['.support – 211.132.1.2', '…']], ['sup', 'support', 373, ['.customer – 212.182.1.2', '…']]];
const NOM = [['www.', '#55607a', ''], ['customer', VERT, 'serveur Web'], ['.support', '#6d28d9', 'DNS'], ['.microsoft', '#6d28d9', 'DNS'], ['.com', BLEU, 'TLD'], ['.', ROUGE, 'racine']];
function nomDomaine(S, details) {
  let x = 22; const y = 40, ch = 10.1;
  NOM.forEach(([t, c, n], i) => {
    const l = t.length * ch;
    S.dessine(`<text x="${x}" y="${y}" font-size="17" font-weight="800" fill="${details ? c : '#1b2440'}" ${MONO}>${t}</text>`);
    if (details && n) S.dessine(`<rect x="${x + 2}" y="${y + 6}" width="${l - 4}" height="3.5" rx="1.5" fill="${c}"/>` + txt(x + l / 2, y + 24 + (i + 1) % 2 * 16, n, `font-size="12" font-weight="700" fill="${c}"`));
    x += l;
  });
  if (details) S.dessine(D.fleche(400, 106, 30, 106, { couleur: '#55607a', ep: 2.5, label: 'on lit de droite à gauche', pointille: true }));
}
const Q = t => pilule(t, ROUGE), R = t => pilule(t, VERT);
/* journal des échanges : [étape, texte, réponse ?, visible seulement après la bonne réponse ?] */
const JOURNAL = [
  [2, 'Ton PC → résolveur : « www.customer.support.microsoft.com ? »', false, true],
  [3, 'Résolveur → racine : même question', false, false], [3, 'Racine → résolveur : « demande au serveur .com »', true, true],
  [4, 'Résolveur → com', false, true], [4, 'com → résolveur : « microsoft = 121.1.1.1 »', true, true],
  [5, 'Résolveur → microsoft (121.1.1.1)', false, true], [5, 'microsoft → résolveur : « support = 211.132.1.2 »', true, true],
  [6, 'Résolveur → support (211.132.1.2)', false, false], [6, 'support → résolveur : réponse définitive « 212.182.1.2 »', true, true],
  [7, 'Résolveur → ton PC : « 212.182.1.2 »', true, false]];
const ITER = ['PC → résolveur ; réf. : « demande à la racine »', 'PC → racine ; réf. : « demande à .com »', 'PC → com ; réf. : « microsoft = 121.1.1.1 »',
  'PC → microsoft ; réf. : « support = 211.132.1.2 »', 'PC → support ; réponse : « 212.182.1.2 »'];

JEU.niveau('m2-n3', {
  titre: "La chasse à l'adresse",
  notions: 'arbre DNS, résolveur, requête récursive ou itérative, cache, enregistrements',
  description: "Ton PC, le résolveur DNS et l'arbre des serveurs DNS : racine, com, microsoft, support",
  vue: '0 0 900 460',
  panneauTitre: 'Carnet du résolveur',
  large: true,
  astuce: "Clique sur un serveur pour lire sa fiche, ou pour répondre quand la question le demande. Flèches ← → pour avancer ou reculer.",
  init(S) {
    S.fond.g.classList.add('m2');
    S.appareil('pc', 'pc', 80, 380, { nom: 'Ton PC', fiche: '<b>Ton PC</b> (client DNS)<br>Il a un petit cache DNS local.<br>Windows : <code>ipconfig /displaydns</code> l\'affiche.' });
    S.ajoute(S.fond.objets, `<g transform="translate(152 398) scale(.55)">${BDD}</g>`);
    S.appareil('fh', 'serveur', 270, 200, { nom: 'Résolveur (FHDNS)', fiche: '<b>Résolveur DNS, ou FHDNS</b> (First Hop DNS)<br>Son adresse est donnée à ton PC, à la main ou par DHCP.<br>Partagé par les clients du FAI. Il connaît l\'adresse des serveurs racines.' });
    S.ajoute(S.fond.objets, `<g transform="translate(270 272)"><rect x="-58" y="-11" width="116" height="22" rx="4" fill="#eef2f9" stroke="#c5cfe2"/>${txt(0, 4.5, '.Root – IP', `font-size="12.5" fill="#1b2440" ${MONO}`)}</g>`);
    S.appareil('www', 'pc', 480, 375, { nom: 'customer', sous: '212.182.1.2', fiche: '<b>customer</b> : le serveur Web qui héberge le site.<br>Ce n\'est <b>pas</b> un serveur DNS.' });
    const F = { root: '<b>Serveur racine « . »</b><br>13 serveurs racines dans le monde, sous l\'autorité centrale (IANA). Il connaît les serveurs de premier niveau (TLD) : .com, .edu, .net…',
      com: '<b>Serveur de premier niveau .com</b> (TLD, Top-Level Domain)<br>Microsoft y a payé son inscription : .microsoft – 121.1.1.1.',
      ms: '<b>Serveur DNS microsoft</b><br>Géré par Microsoft lui-même. Il connaît son sous-domaine .support.',
      sup: '<b>Serveur DNS support</b><br>Il fait autorité pour customer.support.microsoft.com.' };
    ARBRE.forEach(([k, nom, y, lignes]) => {
      S.appareil(k, 'serveur', 690, y, { nom, fiche: F[k] });
      const h = lignes.length * 18 + 6, y0 = y - h / 2 - 6;
      S.ajoute(S.fond.objets, `<g><rect x="722" y="${y0}" width="177" height="${h}" rx="4" fill="#eef2f9" stroke="#c5cfe2"/>${lignes.map((l, j) => `<text x="728" y="${y0 + 17 + j * 18}" font-size="11.5" fill="#1b2440" ${MONO}>${l}</text>`).join('')}</g>`);
    });
    S.lien('root', 'com', { pointille: true, couleur: '#3f6fb5', ep: 4 }); S.lien('com', 'ms', { pointille: true, couleur: '#3f6fb5', ep: 4 }); S.lien('ms', 'sup', { pointille: true, couleur: '#3f6fb5', ep: 4 });
    S.lien('sup', 'www', { pointille: true, couleur: '#7fb89a', ep: 3 });
    S.lien('pc', 'fh', { pointille: true, couleur: '#3f6fb5', ep: 4 }); S.lien('fh', 'root', { pointille: true, couleur: '#3f6fb5', ep: 4 });
    [['m-pc', 80, 318], ['m-fh', 270, 138], ['m-root', 590, 58], ['m-com', 590, 163], ['m-ms', 590, 268], ['m-sup', 590, 373], ['m-pc2', 140, 175]].forEach(([k, x, y]) => S.pose(k, x, y));
  },
  panneau(r) {
    const i = r.i, rep = r.repondu;
    if (i === 9) return titre('Enregistrements de ressources (RR), exemples du cours') + H.table(['Type', 'Nom', 'Valeur', 'TTL'], [
      ['<b>A</b>', 'esiea.fr', '149.62.158.57', '7200'], ['<b>AAAA</b>', 'google.com', '2a00:1450:4007:80c0:0000:0000:0000:200e', '7200'],
      ['<b>CNAME</b>', 'www.esiea.fr', 'esiea.fr', '7200'], ['<b>MX</b>', 'example.com', '10 mail1.example.com<br>20 mail2.example.com', '7200'],
      ['<b>NS</b>', 'example.com', 'ns1.example.com<br>ns2.example.com', '7200']], { vu: rep ? 3 : [] }) + '<p class="sous">Chaque RR : nom, type, classe (IN), TTL en secondes, longueur, données.</p>';
    if (i === 10) return titre('Capture Wireshark : www.esiea.fr, type A') + H.table(['Champ', 'Requête', 'Réponse'], [
      ['Transaction ID', '0x76b0', '0x76b0'], ['Flags', '0x0100', '0x8180'], ['QR (requête 0 / réponse 1)', '0', '1'], ['Opcode (0 = standard)', '0', '0'],
      ['RD (récursivité demandée)', '<b>1</b>', '1'], ['RA (récursivité disponible)', '—', rep ? '<b>1</b>' : '?'], ['Rcode (0 = pas d\'erreur)', '—', '0'],
      ['Questions / Réponses', '1 / 0', '1 / 1']], { vu: rep ? [4, 5] : 4 }) + (rep ? '<p>Réponse : <code>www.esiea.fr → 149.62.158.57</code>, TTL 2946 s.</p>' : '');
    if (i >= 8) {
      const n = i === 8 && !rep ? 1 : ITER.length;
      return titre('Mode itératif : ton PC fait la tournée') + `<ol class="m2-journal">${ITER.slice(0, n).map((t, k) => `<li class="rep ${k === n - 1 ? 'der' : ''}">${t}</li>`).join('')}</ol>` +
        (i === 8 && rep || i === 11 ? H.table(['', 'Récursif', 'Itératif'], [['Qui fait la tournée ?', 'le résolveur', 'le client (ton PC)'], ['Ce que reçoit ton PC', 'la réponse définitive', 'les références puis la réponse'], ['La charge incombe…', 'au résolveur', 'au client']]) : '');
    }
    const lignes = JOURNAL.filter(([e, , , apres]) => e < i || (e === i && (!apres || rep)));
    const caches = i >= 7;
    return titre('Journal (mode récursif)') + (lignes.length ? `<ol class="m2-journal">${lignes.map(([, t, rp], k) => `<li class="${rp ? 'rep' : ''} ${k === lignes.length - 1 ? 'der' : ''}">${t}</li>`).join('')}</ol>` : H.vide('Rien n\'est encore parti.')) +
      titre('Cache du résolveur') + H.table(null, [['<code>.Root</code>', 'adresses des serveurs racines']].concat(caches ? [['<code>www.customer.support.microsoft.com</code>', '212.182.1.2']] : []), { nouv: i === 7 ? 1 : -1 }) +
      titre('Cache de ton PC') + (caches ? H.table(null, [['<code>www.customer.support.microsoft.com</code>', '212.182.1.2']], { nouv: i === 7 ? 0 : -1 }) : H.vide('vide'));
  },
  etapes: [
    { titre: 'La mission',
      texte: `Dayan veut ouvrir <code>www.customer.support.microsoft.com</code>. Ton PC doit trouver l'<b>adresse IP</b> de la machine qui héberge ce site.
        <p>Le <b>DNS</b> (Domain Name System) fait ce travail. Ce n'est pas un seul serveur : c'est un arbre de serveurs répartis dans le monde. Chaque serveur ne connaît que les serveurs <b>juste en dessous</b> de lui, et leurs adresses sont notées dans sa table (les cadres gris à droite).</p>`,
      scene(S) { nomDomaine(S, false); S.halo('pc'); } },
    { titre: "Lire le nom à l'envers",
      texte: "Un nom de site est une suite de serveurs DNS de l'arbre, écrite dans l'ordre inverse. Le nom complet finit par un point : <code>www.customer.support.microsoft.com.</code>",
      q: { p: "Quel serveur est tout en haut de l'arbre ? Clique-le.", o: [
        ['Le « . » final : la racine', true, "La racine (root) connaît les serveurs de premier niveau, les TLD comme .com. Puis viennent microsoft et support, des serveurs DNS. « customer » est le nom du serveur Web, pas un serveur DNS.", 'root'],
        ['com', false, "com est un serveur de premier niveau (TLD), juste sous la racine.", 'com'],
        ['customer', false, "customer est la machine qui héberge le site : c'est le bout du chemin, pas le haut.", 'www']] },
      scene(S, r) { nomDomaine(S, r.repondu); if (r.repondu) S.halo('root'); } },
    { titre: 'Le premier relais',
      texte: "Ton PC regarde d'abord son <b>cache DNS local</b> : il est vide, il n'a jamais visité ce site.",
      q: { p: "À qui ton PC envoie-t-il sa requête DNS ? Clique-le.", o: [
        ['Au résolveur (FHDNS)', true, "Le résolveur DNS (First Hop DNS) est l'interface entre toi et le système DNS. Ton PC a reçu son adresse à la main ou par DHCP. C'est lui qui connaît l'adresse des serveurs racines.", 'fh'],
        ['À la racine', false, "Ton PC ne connaît pas l'adresse des serveurs racines. Le résolveur, lui, la connaît.", 'root'],
        ['À customer', false, "Pour joindre customer, il faudrait déjà son adresse IP : c'est ce que tu cherches.", 'www']] },
      async scene(S, r) {
        nomDomaine(S, true);
        if (!r.repondu) { S.halo('pc'); S.jeton(Q('nom ?'), 'm-pc', 0); return; }
        S.halo('fh');
        const g = S.jeton(Q('nom ?'), 'm-pc', 0);
        if (r.anim) await S.voyage(g, ['m-pc', 'm-fh'], { dy: 0, duree: 800, saut: 20 }); else S.poser(g, 'm-fh', 0);
      }, anim: true },
    { titre: 'Cas 2 : direction la racine',
      texte: "Le résolveur regarde son propre cache. S'il avait déjà l'adresse, il répondrait tout de suite (cas 1). Il ne l'a pas (cas 2) : il n'a que l'adresse des racines. En mode <b>récursif</b>, c'est lui qui va faire toute la chasse. Il interroge la racine.",
      q: { p: "La racine ne connaît pas l'adresse de customer. Que répond-elle ?", colonne: true, o: [
        ["L'adresse du serveur .com : une réponse de référence (referral)", true, "Elle ne connaît que l'étage du dessous. Elle renvoie vers lui : « demande au serveur .com »."],
        ['Une erreur : nom inconnu', false, "Le nom existe ; la racine ne sait juste pas tout. Elle sait qui interroger ensuite."],
        ['Elle pose elle-même la question à com', false, "Dans le mode récursif du cours, c'est le résolveur qui continue la tournée. Les serveurs de l'arbre répondent par des références."]] },
      async scene(S, r) {
        nomDomaine(S, true); S.halo('root');
        if (!r.repondu) { S.jeton(Q('nom ?'), 'm-root', 0); return; }
        const g = S.jeton(R('réf. : serveur .com'), 'm-root', 0);
        if (r.anim) await S.voyage(g, ['m-root', 'm-fh'], { dy: 0, duree: 900, saut: 20 }); else S.poser(g, 'm-fh', 0);
      }, anim: true },
    { titre: 'Descendre d\'un étage',
      texte: "Le résolveur a l'adresse du serveur .com (premier niveau, TLD).",
      q: { p: "Qui interroge-t-il maintenant ? Clique-le.", o: [
        ['com', true, "Il descend d'un étage. com regarde sa table et renvoie : « .microsoft – 121.1.1.1 ».", 'com'],
        ['microsoft', false, "Le résolveur ne connaît pas encore l'adresse de microsoft : c'est com qui la donne.", 'ms'],
        ['La racine', false, "Elle a déjà répondu : elle ne connaît que l'étage .com.", 'root']] },
      async scene(S, r) {
        nomDomaine(S, true);
        if (!r.repondu) { S.halo('fh'); S.jeton(R('réf. : serveur .com'), 'm-fh', 0); return; }
        S.halo('com');
        if (r.anim) await envoi(S, Q('nom ?'), ['m-fh', 'm-com'], { dy: 0, duree: 900, saut: 20 });
        const g = S.jeton(R('réf. : microsoft = 121.1.1.1'), 'm-com', 0);
        if (r.anim) await S.voyage(g, ['m-com', 'm-fh'], { dy: 0, duree: 900, saut: 20 }); else S.poser(g, 'm-fh', 0);
      }, anim: true },
    { titre: 'Lire la table',
      texte: "com a répondu avec une ligne de sa table (cadre gris à côté de com).",
      q: { p: "À quelle adresse le résolveur envoie-t-il sa prochaine requête ?", o: [
        ['121.1.1.1', true, "C'est la ligne .microsoft de la table de com. Le serveur microsoft connaît l'étage suivant : il répond « .support – 211.132.1.2 »."],
        ['8.8.8.8', false, "C'est la ligne .google de la même table : mauvais domaine."],
        ['211.132.1.2', false, "C'est l'adresse du serveur support. Pour l'instant, seul microsoft la connaît."]] },
      async scene(S, r) {
        nomDomaine(S, true);
        if (!r.repondu) { S.halo('com'); S.jeton(R('réf. : microsoft = 121.1.1.1'), 'm-fh', 0); return; }
        S.halo('ms');
        if (r.anim) await envoi(S, Q('nom ?'), ['m-fh', 'm-ms'], { dy: 0, duree: 900, saut: 20 });
        const g = S.jeton(R('réf. : support = 211.132.1.2'), 'm-ms', 0);
        if (r.anim) await S.voyage(g, ['m-ms', 'm-fh'], { dy: 0, duree: 900, saut: 20 }); else S.poser(g, 'm-fh', 0);
      }, anim: true },
    { titre: 'Le dernier serveur',
      texte: "Le résolveur interroge enfin le serveur support, à l'adresse 211.132.1.2.",
      q: { p: "Que lui répond support ?", colonne: true, o: [
        ['La réponse définitive : customer = 212.182.1.2', true, "customer n'est pas un serveur DNS : c'est la machine qui héberge le site. support connaît son adresse et la donne."],
        ['Une référence vers le serveur DNS customer', false, "customer n'est pas un serveur DNS, c'est le serveur Web lui-même."],
        ["Une erreur : le nom n'existe pas", false, "support a bien la ligne .customer – 212.182.1.2 dans sa table."]] },
      async scene(S, r) {
        nomDomaine(S, true); S.halo('sup');
        if (!r.repondu) { S.jeton(Q('nom ?'), 'm-sup', 0); return; }
        S.halo('www');
        const g = S.jeton(R('réponse : 212.182.1.2'), 'm-sup', 0);
        if (r.anim) await S.voyage(g, ['m-sup', 'm-fh'], { dy: 0, duree: 900, saut: 20 }); else S.poser(g, 'm-fh', 0);
      }, anim: true },
    { titre: 'Mise en cache',
      texte: "Le résolveur met son cache à jour, puis renvoie la réponse à ton PC, qui met aussi son cache à jour. Fin de la chasse : ton PC peut ouvrir une connexion vers 212.182.1.2.",
      q: { p: "Cinq minutes plus tard, ta voisine, cliente du même FAI, demande le même nom au même résolveur. Que se passe-t-il ?", colonne: true, o: [
        ['Le résolveur répond tout de suite, depuis son cache', true, "C'est le cas 1. L'entrée reste valable pendant sa durée de vie : le TTL (Time To Live), en secondes."],
        ['Il refait toute la chasse depuis la racine', false, "Inutile : il a gardé la réponse en cache après la première chasse."],
        ['La racine lui répond directement 212.182.1.2', false, "La racine ne connaît que les serveurs du niveau en dessous (com, edu, net…)."]] },
      async scene(S, r) {
        nomDomaine(S, true); S.halo('pc', 'fh');
        S.jeton(R('212.182.1.2'), 'm-pc', 0);
        S.dessine(`<g transform="translate(140 225)">${D.pc}${txt(0, 48, 'ta voisine', 'font-size="15" font-weight="800" fill="#1b2440"')}</g>`);
        if (!r.repondu) return;
        if (r.anim) { await envoi(S, Q('même nom ?'), ['m-pc2', 'm-fh'], { dy: 0, duree: 800, saut: 20 }); await envoi(S, R('cache : 212.182.1.2'), ['m-fh', 'm-pc2'], { dy: 0, duree: 800, saut: 20, garder: true }); }
        else S.jeton(R('cache : 212.182.1.2'), 'm-pc2', 0);
      }, anim: true },
    { titre: 'Et en mode itératif ?',
      texte: "Rejouons la chasse autrement. En mode <b>itératif</b>, le résolveur ne fait pas la tournée : il répond seulement « demande à la racine », avec son adresse.",
      q: { p: "Qui envoie ensuite la requête DNS à la racine ? Clique-le.", o: [
        ['Ton PC, le client DNS', true, "Il fait la tournée lui-même : racine, com, microsoft, support. Il reçoit les réponses de référence puis la réponse définitive. La charge incombe au client.", 'pc'],
        ['Le résolveur (FHDNS)', false, "C'était le cas en récursif. En itératif, le résolveur renvoie juste une référence.", 'fh'],
        ['Le serveur com', false, "com est interrogé après la racine. Et un serveur de l'arbre répond aux questions, il ne les pose pas.", 'com']] },
      async scene(S, r) {
        nomDomaine(S, true);
        if (!r.repondu) { S.halo('fh'); S.jeton(R('réf. : demande à la racine'), 'm-pc', 0); return; }
        S.halo('pc');
        if (r.anim) {
          const o = { dy: 0, duree: 650, saut: 20 };
          await envoi(S, Q('nom ?'), ['m-pc', 'm-root'], o); await envoi(S, R('réf. : .com'), ['m-root', 'm-pc'], o);
          await envoi(S, Q('nom ?'), ['m-pc', 'm-com'], o); await envoi(S, R('réf. : 121.1.1.1'), ['m-com', 'm-pc'], o);
          await envoi(S, Q('nom ?'), ['m-pc', 'm-ms'], o); await envoi(S, R('réf. : 211.132.1.2'), ['m-ms', 'm-pc'], o);
          await envoi(S, Q('nom ?'), ['m-pc', 'm-sup'], o);
          await envoi(S, R('réponse : 212.182.1.2'), ['m-sup', 'm-pc'], { ...o, garder: true });
        } else S.jeton(R('réponse : 212.182.1.2'), 'm-pc', 0);
      }, anim: true },
    { titre: 'Les fiches du DNS',
      texte: "La base de données d'un serveur DNS est faite d'<b>enregistrements de ressources</b> (Resource Records, RR). Le type dit ce que contient la fiche. Exemples du cours à droite.",
      q: { p: "Tu envoies un e-mail à quelqu'un@example.com. Quel type d'enregistrement dit à quel serveur le livrer ?", o: [
        ['A', false, "A associe un nom à une adresse IPv4 : esiea.fr → 149.62.158.57."],
        ['MX', true, "MX (Mail Exchanger) désigne les serveurs de messagerie du domaine. mail1.example.com (priorité 10) passe avant mail2 (priorité 20)."],
        ['CNAME', false, "CNAME pointe un alias vers le vrai nom (www.esiea.fr → esiea.fr), jamais vers une adresse."],
        ['NS', false, "NS donne les serveurs DNS qui font autorité pour le domaine : ns1 et ns2.example.com."]] },
      scene(S, r) { nomDomaine(S, true); S.halo('sup'); S.jeton(R('réponse : 212.182.1.2'), 'm-pc', 0); if (r.repondu) S.jeton(pilule('MX example.com → mail1, mail2', '#6d28d9', '#fff', 12.5), [480, 297], 0); } },
    { titre: 'Sous la loupe',
      texte: `La commande <code>nslookup</code> interroge à la main le serveur DNS configuré (exemple du cours : <code>&gt; www.cisco.com</code> → <code>Address: 173.37.145.84</code>).
        <p>Dans le cours, une capture Wireshark de la requête pour <code>www.esiea.fr</code> : Transaction ID 0x76b0, Flags 0x0100. Dans ces Flags, seul le bit <b>RD</b> (Recursion Desired) vaut 1.</p>`,
      q: { p: "Que demande ton PC en mettant RD à 1 ?", colonne: true, o: [
        ['Que le serveur fasse toute la recherche pour lui (récursivité)', true, "La réponse revient avec Flags 0x8180 : QR = 1 (c'est une réponse), RD = 1, et RA = 1 : la récursivité est disponible."],
        ["Une réponse d'un serveur qui fait autorité", false, "Ce serait le bit AA (Authoritative Answer), mis par le serveur dans sa réponse."],
        ["Une requête inverse : le nom à partir de l'adresse", false, "Le type de requête est dans Opcode : 0 = standard, 1 = inverse. Ici Opcode vaut 0."]] },
      async scene(S, r) {
        S.halo('fh');
        if (!r.repondu) { S.jeton(Q('www.esiea.fr ? · RD = 1'), 'm-pc', 0); return; }
        if (r.anim) await envoi(S, Q('www.esiea.fr ? · RD = 1'), ['m-pc', 'm-fh'], { dy: 0, duree: 800, saut: 20 });
        const g = S.jeton(R('149.62.158.57 · RA = 1'), 'm-fh', 0);
        if (r.anim) await S.voyage(g, ['m-fh', 'm-pc'], { dy: 0, duree: 800, saut: 20 }); else S.poser(g, 'm-pc', 0);
      }, anim: true },
    { titre: 'Adresse trouvée', fin: true,
      texte: "Ton PC connaît enfin l'adresse du site : 212.182.1.2." +
        H.cle("le nom se lit de droite à gauche : racine, TLD (.com), puis les serveurs qui font autorité. En récursif, le résolveur fait la tournée et met la réponse en cache ; en itératif, ton PC la fait lui-même. Les RR (A, AAAA, CNAME, MX, NS) sont les fiches du DNS."),
      scene(S) { nomDomaine(S, true); S.halo('www'); S.jeton(R('212.182.1.2'), 'm-pc', 0); } }
  ]
});

/* =====================================================================
   Niveau 4 · Les prises (sockets) — le code du cours, pas à pas
   ===================================================================== */
const UDP_CLI = ["from socket import *", "serverName = 'hostname'", "serverPort = 12000", "clientSocket = socket(AF_INET, SOCK_DGRAM)",
  "message = input('Input lowercase sentence:')", "clientSocket.sendto(message.encode(),(serverName, serverPort))",
  "modifiedMessage, serverAddress = clientSocket.recvfrom(2048)", "print(modifiedMessage.decode())", "clientSocket.close()"];
const UDP_SRV = ["from socket import *", "serverPort = 12000", "serverSocket = socket(AF_INET, SOCK_DGRAM)", "serverSocket.bind(('', serverPort))",
  "print('The server is ready to receive')", "while True:", "    message, clientAddress = serverSocket.recvfrom(2048)",
  "    modifiedMessage = message.decode().upper()", "    serverSocket.sendto(modifiedMessage.encode(), clientAddress)"];
const TCP_CLI = ["from socket import *", "serverName = 'servername'", "serverPort = 12000", "clientSocket = socket(AF_INET, SOCK_STREAM)",
  "clientSocket.connect((serverName,serverPort))", "sentence = input('Input lowercase sentence:')", "clientSocket.send(sentence.encode())",
  "modifiedSentence = clientSocket.recv(1024)", "print ('From Server:', modifiedSentence.decode())", "clientSocket.close()"];
const TCP_SRV = ["from socket import *", "serverPort = 12000", "serverSocket = socket(AF_INET,SOCK_STREAM)", "serverSocket.bind(('',serverPort))",
  "serverSocket.listen(1)", "print('The server is ready to receive')", "while True:", "    connectionSocket, addr = serverSocket.accept()",
  "    sentence = connectionSocket.recv(1024).decode()", "    capitalizedSentence = sentence.upper()",
  "    connectionSocket.send(capitalizedSentence.encode())", "    connectionSocket.close()"];
const code = (fichier, lignes, ici = []) => `<div class="m2-fichier">${fichier}</div><div class="code">${lignes.map((l, i) =>
  `<div class="${ici.includes(i) ? 'ici' : ''}"><i>${i + 1}</i>${H.esc(l) || ' '}</div>`).join('')}</div>`;
function porte(x, y, nom, { c = '#8b5a2b', port = '' } = {}) {
  return `<g transform="translate(${x} ${y})"><rect x="-19" y="-31" width="38" height="60" rx="5" fill="#5b3a1a"/><rect x="-15" y="-27" width="30" height="54" rx="3" fill="${c}"/>
    <rect x="-10" y="-22" width="20" height="18" rx="2" fill="#fff" opacity=".2"/><rect x="-10" y="2" width="20" height="18" rx="2" fill="#fff" opacity=".2"/><circle cx="9" cy="3" r="2.8" fill="#ffd84d"/>
    ${txt(0, 46, nom, `font-size="12.5" font-weight="700" fill="#1b2440" ${MONO}`)}
    ${port ? `<g transform="translate(0 -46)"><rect x="-46" y="-11" width="92" height="21" rx="10.5" fill="#1b2440"/>${txt(0, 4.5, port, 'font-size="12" font-weight="800" fill="#fff"')}</g>` : ''}</g>`;
}
function terminal(x, y, w, titreT, lignes) {
  return `<g transform="translate(${x} ${y})"><rect width="${w}" height="${30 + Math.max(1, lignes.length) * 17}" rx="8" fill="#1b2440"/><circle cx="12" cy="11" r="3.5" fill="#ff6159"/><circle cx="24" cy="11" r="3.5" fill="#ffbd2e"/><circle cx="36" cy="11" r="3.5" fill="#28c941"/>
    <text x="50" y="15" font-size="11" fill="#9aa6bd" ${MONO}>${titreT}</text>${(lignes.length ? lignes : ['$']).map((l, i) => `<text x="10" y="${36 + i * 17}" font-size="12" fill="#c7f9d8" ${MONO}>${H.esc(l)}</text>`).join('')}</g>`;
}
const sablier = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-9 -13h18M-9 13h18" stroke="#1b2440" stroke-width="3" stroke-linecap="round"/><path d="M-7 -13c0 9 14 9 14 26M7 -13c0 9-14 9-14 26" fill="none" stroke="#1b2440" stroke-width="2.5"/><path d="M-4 9h8l-4-5z" fill="#f59e0b"/>${txt(0, 30, 'attend…', 'font-size="12" font-weight="700" fill="#55607a"')}</g>`;
const PC4 = { cli: [235, 170], srv: [680, 170], acc: [680, 92], con: [680, 238] };
const tuyau = S => S.dessine(`<path d="M${PC4.cli[0] + 20} ${PC4.cli[1]}Q450 300 ${PC4.con[0] - 20} ${PC4.con[1]}" fill="none" stroke="#86d6ac" stroke-width="22" stroke-linecap="round" opacity=".55"/>` + txt(450, 292, 'connexion TCP : un flux d\'octets', `font-size="12.5" font-weight="700" fill="${VERT}"`));
/* variables visibles à l'étape i (après ou avant la réponse) : [côté, nom, valeur, nouvelle ?] */
function variables(i, rep) {
  const v = [], ok = rep || false;
  if (i >= 1 && i <= 7) {
    v.push(['s', 'serverPort', '12000'], ['s', 'serverSocket', i === 1 && !ok ? 'socket UDP (pas encore de port)' : 'socket UDP · port 12000', i === 1 && ok]);
    if (i >= 3) v.push(['c', 'serverName', "'hostname'"], ['c', 'serverPort', '12000'], ['c', 'clientSocket', i === 3 && !ok ? '?' : i === 7 ? 'fermée' : 'socket UDP', i === 3 && ok || i === 7]);
    if (i >= 4) v.push(['c', 'message', "'salut'", i === 4]);
    if (i >= 5) v.push(['s', 'message', "b'salut'", i === 5], ['s', 'clientAddress', i === 5 && !ok ? '?' : '(IP du client, port du client)', i === 5 && ok]);
    if (i >= 6) v.push(['s', 'modifiedMessage', "'SALUT'", i === 6]);
    if (i >= 7) v.push(['c', 'modifiedMessage', "b'SALUT'", true], ['c', 'serverAddress', '(IP du serveur, 12000)', true]);
  }
  if (i >= 8) {
    v.push(['s', 'serverPort', '12000'], ['s', 'serverSocket', "socket TCP d'accueil · port 12000 · en écoute"]);
    if (i >= 9) v.push(['c', 'serverName', "'servername'"], ['c', 'serverPort', '12000'], ['c', 'clientSocket', i === 11 ? 'fermée' : i === 9 && !ok ? 'socket TCP' : 'socket TCP connectée', i === 9 && ok || i === 11]);
    if (i > 9 || (i === 9 && ok)) v.push(['s', 'connectionSocket', i === 11 ? 'fermée' : 'nouvelle socket, reliée au client', i === 9 || i === 11], ['s', 'addr', '(IP du client, port du client)', i === 9]);
    if (i >= 10) v.push(['c', 'sentence', "'salut'", i === 10]);
    if (i > 10 || (i === 10 && ok)) v.push(['s', 'sentence', "'salut'", i === 10], ['s', 'capitalizedSentence', "'SALUT'", i === 10], ['c', 'modifiedSentence', "b'SALUT'", i === 10]);
  }
  return v;
}
function tableVars(liste) {
  return liste.length ? `<table class="t m2-vars">${liste.map(([, n, val, nv]) => `<tr class="${nv ? 'nouv' : ''}"><td>${n}</td><td>${H.esc(val)}</td></tr>`).join('')}</table>` : H.vide('aucune');
}
/* écrans des deux terminaux à l'étape i */
function ecrans(i, rep) {
  const s = [], c = [];
  if ((i >= 2 && i <= 7) && (i > 2 || rep || true)) s.push('The server is ready to receive');
  if (i >= 4 && i <= 7) c.push('Input lowercase sentence:salut');
  if (i === 7) c.push('SALUT');
  if (i >= 8) s.push('The server is ready to receive');
  if (i >= 10) c.push('Input lowercase sentence:salut');
  if (i > 10 || (i === 10 && rep)) c.push('From Server: SALUT');
  return { s, c };
}
function decor4(S, i, rep) {
  const tcp = i >= 8, e = ecrans(i, rep);
  S.dessine(terminal(14, 290, 290, tcp ? 'client_tcp.py' : 'client_udp.py', e.c));
  S.dessine(terminal(596, 300, 290, tcp ? 'serveur_tcp.py' : 'serveur_udp.py', e.s));
}

JEU.niveau('m2-n4', {
  titre: 'Les prises',
  notions: 'sockets UDP et TCP : le code du cours, ligne par ligne',
  description: "Un client et un serveur, leurs sockets dessinées comme des portes, et les messages qui passent",
  panneauTitre: 'Variables du programme',
  large: true,
  astuce: "Le code s'exécute ligne par ligne : la ligne surlignée en jaune est celle qui tourne. Flèches ← → pour avancer ou reculer.",
  init(S) {
    S.fond.g.classList.add('m2');
    S.appareil('cli', 'pc', 110, 170, { nom: 'Client', fiche: '<b>Le client</b><br>Il lit une phrase au clavier, l\'envoie au serveur, puis affiche la réponse.' });
    S.appareil('net', 'nuage', 450, 165, { nom: 'Internet' });
    S.appareil('srv', 'serveur', 800, 170, { nom: 'Serveur', fiche: '<b>Le serveur</b><br>Il reçoit la phrase, la met en majuscules et la renvoie.' });
    S.lien('cli', 'net', { ep: 3 }); S.lien('net', 'srv', { ep: 3 });
    Object.entries(PC4).forEach(([k, [x, y]]) => S.pose('p-' + k, x, y));
  },
  panneau(r) {
    const v = variables(r.i, r.repondu);
    return '<div class="m2-titre">Côté client</div>' + tableVars(v.filter(x => x[0] === 'c')) + '<div class="m2-titre">Côté serveur</div>' + tableVars(v.filter(x => x[0] === 's')) +
      (r.i === 0 ? '<p class="sous">Les variables apparaîtront ici à mesure que le code s\'exécute.</p>' : '');
  },
  etapes: [
    { titre: 'La mission',
      texte: `Une application réseau, ce sont des <b>processus</b> qui s'échangent des messages. Celle du cours : <b>la conversion en majuscules</b>.
        <p>Le client lit une ligne au clavier et l'envoie au serveur. Le serveur la met en majuscules et la renvoie. Le client l'affiche.</p>
        <p>Entre le programme (couche application) et le transport (TCP ou UDP, dans le système d'exploitation), il y a une porte : la <b>socket</b>. Une socket est repérée par une <b>adresse IP + un numéro de port</b>.</p>
        <p>Tu vas voir le code Python du cours s'exécuter ligne par ligne : d'abord en UDP, puis en TCP.</p>`,
      scene(S) { decor4(S, 0, false); S.halo('cli', 'srv'); } },
    { titre: 'Serveur UDP : ouvrir sa porte',
      texte: r => `Le serveur démarre le premier. Ligne 3 : il crée une socket UDP (<code>SOCK_DGRAM</code>, des datagrammes ; <code>AF_INET</code>, IPv4). Ligne 4 : <code>bind</code>.` + code('serveur_udp.py', UDP_SRV, [2, 3]),
      q: { p: "Pourquoi le serveur appelle-t-il <code>bind(('', serverPort))</code> ?", colonne: true, o: [
        ['Pour attacher sa socket au port 12000, où les clients le trouveront', true, "Le serveur doit être joignable à une adresse connue : son IP + le port 12000. Si le port était déjà pris, bind() échouerait."],
        ['Pour se connecter au client', false, "En UDP il n'y a aucune connexion. Et le serveur ne connaît pas encore ses clients."],
        ["Pour choisir l'adresse IP du client", false, "Le serveur ne choisit rien pour le client : il apprendra son adresse en recevant un datagramme."]] },
      scene(S, r) { decor4(S, 1, r.repondu); S.halo('srv'); S.dessine(porte(...PC4.srv, 'serverSocket', { port: r.repondu ? 'port 12000' : '' })); } },
    { titre: 'Serveur UDP : attendre',
      texte: `Ligne 5 : il affiche un message. Ligne 6 : une boucle sans fin, <code>while True</code>. Ligne 7 : <code>recvfrom(2048)</code> lit un datagramme de 2048 octets au plus.` + code('serveur_udp.py', UDP_SRV, [4, 5, 6]),
      q: { p: "Le serveur arrive à <code>recvfrom(2048)</code> et aucun client n'a encore écrit. Que fait-il ?", colonne: true, o: [
        ["Il attend : l'appel bloque jusqu'à l'arrivée d'un datagramme", true, "Le programme reste sur la ligne 7 tant que rien n'arrive. Il ne consomme rien, il patiente."],
        ["Il s'arrête avec une erreur : il n'y a rien à lire", false, "recvfrom ne renvoie pas d'erreur quand rien n'est arrivé : il attend."],
        ['Il renvoie un message vide au client', false, "Il ne connaît encore aucun client : il ne peut rien envoyer."]] },
      scene(S, r) { decor4(S, 2, r.repondu); S.halo('srv'); S.dessine(porte(...PC4.srv, 'serverSocket', { port: 'port 12000' })); if (r.repondu) S.dessine(sablier(598, 112)); } },
    { titre: 'Client UDP : sa socket',
      texte: `Côté client. Lignes 2 et 3 : le nom et le port du serveur. Ligne 4 : la socket du client. Le client n'appelle pas <code>bind</code> : le système lui choisit un port libre.` + code('client_udp.py', UDP_CLI, [1, 2, 3]),
      q: { p: "<code>socket(AF_INET, SOCK_DGRAM)</code> : quel transport le client choisit-il ?", o: [
        ['UDP', true, "SOCK_DGRAM = des datagrammes, donc UDP. En TCP, on écrirait SOCK_STREAM."],
        ['TCP', false, "TCP s'écrit SOCK_STREAM : un flux d'octets dans une connexion."],
        ['HTTP', false, "HTTP est un protocole d'application ; une socket choisit un transport : UDP ou TCP."]] },
      scene(S, r) {
        decor4(S, 3, r.repondu); S.dessine(porte(...PC4.srv, 'serverSocket', { port: 'port 12000' }) + sablier(598, 112));
        S.halo('cli'); if (r.repondu) S.dessine(porte(...PC4.cli, 'clientSocket'));
      } },
    { titre: 'Client UDP : envoyer',
      texte: `Ligne 5 : l'utilisateur tape <code>salut</code>. Ligne 6 : <code>encode()</code> transforme le texte en octets (bytes), et <code>sendto</code> envoie le datagramme. Le nom 'hostname' est traduit en adresse IP par une requête DNS, automatiquement.` + code('client_udp.py', UDP_CLI, [4, 5]),
      q: { p: "Pourquoi <code>sendto</code> reçoit-il <code>(serverName, serverPort)</code> à chaque envoi ?", colonne: true, o: [
        ["En UDP, il n'y a pas de connexion : chaque datagramme doit porter l'adresse du destinataire", true, "Rien n'a été établi avant : le client doit dire, à chaque fois, l'IP et le port du serveur."],
        ['Parce que le serveur a oublié le client depuis le dernier message', false, "Le serveur n'a jamais rien gardé : ce n'est pas la raison. La raison est l'absence de connexion."],
        ['Pour chiffrer le message', false, "Une adresse ne chiffre rien. UDP n'offre aucun chiffrement."]] },
      async scene(S, r) {
        decor4(S, 4, r.repondu); S.dessine(porte(...PC4.srv, 'serverSocket', { port: 'port 12000' }) + porte(...PC4.cli, 'clientSocket'));
        if (!r.repondu) { S.dessine(sablier(598, 112)); S.halo('cli'); S.bulle('cli', 'salut', { dy: -46 }); return; }
        S.halo('srv');
        const g = S.jeton(lettre("b'salut'", BLEU, '#dbe6ff'), 'p-cli', -100);
        if (r.anim) await S.voyage(g, ['p-cli', 'net', 'p-srv'], { dy: -100, duree: 800 }); else S.poser(g, 'p-srv', -100);
      }, anim: true },
    { titre: 'Serveur UDP : recevoir',
      texte: `Le datagramme arrive : <code>recvfrom</code> se débloque et renvoie deux valeurs, le message et <code>clientAddress</code>.` + code('serveur_udp.py', UDP_SRV, [6]),
      q: { p: "Que contient <code>clientAddress</code> ?", colonne: true, o: [
        ["L'adresse IP et le port du client", true, "Sans connexion, c'est le seul moyen pour le serveur de savoir à qui répondre : il l'extrait du datagramme reçu."],
        ['Le nom du serveur', false, "Le serveur connaît déjà son nom. clientAddress dit qui a écrit."],
        ['Le port 12000', false, "12000 est le port du serveur. Le client, lui, a un port choisi par son système."]] },
      scene(S, r) {
        decor4(S, 5, r.repondu); S.dessine(porte(...PC4.srv, 'serverSocket', { port: 'port 12000' }) + porte(...PC4.cli, 'clientSocket'));
        S.halo('srv'); S.jeton(lettre("b'salut'", BLEU, '#dbe6ff'), 'p-srv', -100);
        if (r.repondu) S.jeton(pilule('de : IP + port du client', BLEU, '#fff', 12), [520, 70], 0);
      } },
    { titre: 'Serveur UDP : répondre',
      texte: `Ligne 8 : <code>decode()</code> refait du texte, <code>upper()</code> le met en majuscules. Ligne 9 : <code>sendto</code> renvoie <code>SALUT</code> à <code>clientAddress</code>.` + code('serveur_udp.py', UDP_SRV, [7, 8]),
      q: { p: "Après la ligne 9, le serveur revient à la ligne 7. Pourquoi ?", colonne: true, o: [
        ["C'est la boucle while True : il attend le client suivant", true, "Le serveur ne s'arrête jamais : il sert un datagramme, puis se remet à attendre."],
        ['Il attend que le même client confirme la réception', false, "UDP n'a pas d'accusé de réception : le serveur ne vérifie rien."],
        ["Il s'arrête après avoir répondu", false, "Il n'y a pas de fin dans while True : le serveur tourne en continu."]] },
      async scene(S, r) {
        decor4(S, 6, r.repondu); S.dessine(porte(...PC4.srv, 'serverSocket', { port: 'port 12000' }) + porte(...PC4.cli, 'clientSocket'));
        const g = S.jeton(lettre("b'SALUT'", BLEU, '#dbe6ff'), 'p-srv', -100);
        if (!r.repondu) { S.halo('srv'); return; }
        S.halo('cli'); S.dessine(sablier(598, 112));
        if (r.anim) await S.voyage(g, ['p-srv', 'net', 'p-cli'], { dy: -100, duree: 800 }); else S.poser(g, 'p-cli', -100);
      }, anim: true },
    { titre: 'Client UDP : afficher', anim: true,
      texte: `Ligne 7 : <code>recvfrom</code> lit la réponse. Ligne 8 : le client affiche <code>SALUT</code>. Ligne 9 : il ferme sa socket. Le serveur, lui, attend toujours le client suivant.` + code('client_udp.py', UDP_CLI, [6, 7, 8]),
      async scene(S, r) {
        decor4(S, 7, true); S.dessine(porte(...PC4.srv, 'serverSocket', { port: 'port 12000' }) + sablier(598, 112));
        S.halo('cli');
        const p = S.dessine(porte(...PC4.cli, 'clientSocket'));
        if (r.anim) { await S.pause(900); await S.tween(500, k => { p.style.opacity = 1 - k; }); }
        p.remove();
        S.jeton(pilule('clientSocket.close()', '#55607a', '#fff', 12), PC4.cli, 0);
      } },
    { titre: 'Serveur TCP : la porte d\'accueil',
      texte: `Même application en <b>TCP</b>. Ligne 3 : <code>SOCK_STREAM</code>, un flux d'octets. Ligne 4 : <code>bind</code> sur le port 12000. Ligne 5 : <code>listen(1)</code> met la socket en écoute. Ligne 8 : <code>accept()</code> attend un client.` + code('serveur_tcp.py', TCP_SRV, [2, 3, 4, 7]),
      q: { p: "Le serveur attend sur <code>accept()</code>. À quoi sert <code>serverSocket</code> ?", colonne: true, o: [
        ["C'est la socket d'accueil (welcoming socket) : elle reçoit les demandes de connexion", true, "Elle ne transporte aucune donnée. Pour chaque client accepté, accept() crée une nouvelle socket : connectionSocket."],
        ['Elle transporte les phrases des clients', false, "Ce rôle revient à connectionSocket, créée par accept() pour un client précis."],
        ['Elle ne sert plus après bind()', false, "listen(1) la met en écoute : c'est elle qui reçoit les demandes de connexion."]] },
      scene(S, r) { decor4(S, 8, r.repondu); S.halo('srv'); S.dessine(porte(...PC4.acc, "serverSocket", { c: '#2f7a57', port: 'port 12000' }) + sablier(598, 84)); } },
    { titre: 'Client TCP : se connecter',
      texte: `Ligne 4 : la socket du client, en <code>SOCK_STREAM</code>. Ligne 5 : <code>connect((serverName,serverPort))</code>.` + code('client_tcp.py', TCP_CLI, [3, 4]),
      q: { p: "Que déclenche <code>clientSocket.connect(...)</code> ?", colonne: true, o: [
        ['La poignée de main TCP en trois temps (three-way handshake) avec la socket d\'accueil', true, "SYN, SYN+ACK, ACK. Côté serveur, accept() se débloque et renvoie connectionSocket : une socket réservée à ce client."],
        ["L'envoi de la phrase au serveur", false, "La phrase n'est pas encore tapée : connect() établit seulement la connexion."],
        ['Rien côté serveur : TCP attend le premier envoi', false, "Au contraire : la connexion est établie avant tout échange de données."]] },
      async scene(S, r) {
        decor4(S, 9, r.repondu);
        S.dessine(porte(...PC4.acc, "serverSocket", { c: '#2f7a57', port: 'port 12000' }) + porte(...PC4.cli, 'clientSocket'));
        if (!r.repondu) { S.halo('cli'); S.dessine(sablier(598, 84)); return; }
        S.halo('srv');
        if (r.anim) {
          const o = { dy: -45, duree: 600, saut: 20 };
          await envoi(S, pilule('SYN', BLEU), ['p-cli', 'p-acc'], o);
          await envoi(S, pilule('SYN+ACK', BLEU), ['p-acc', 'p-cli'], o);
          await envoi(S, pilule('ACK', BLEU), ['p-cli', 'p-acc'], o);
        }
        tuyau(S);
        const c = S.dessine(porte(...PC4.con, 'connectionSocket', { c: '#a16207' }));
        if (r.anim) await S.apparait(c, 500);
      }, anim: true },
    { titre: 'TCP : échanger',
      texte: r => `Ligne 6 : l'utilisateur tape <code>salut</code>. Ligne 7 : <code>send</code>. Côté serveur : <code>recv</code>, <code>upper()</code>, puis <code>send</code> sur connectionSocket. Ligne 8 du client : <code>recv(1024)</code>, puis l'affichage.` + code('client_tcp.py', TCP_CLI, r.repondu ? [6, 7, 8] : [5, 6]),
      q: { p: "Pourquoi <code>send()</code> ne précise aucune adresse, alors que <code>sendto()</code> en UDP en avait besoin ?", colonne: true, o: [
        ['La connexion TCP est établie : la socket sait déjà où envoyer', true, "Les octets passent dans le « tuyau » de la connexion, de clientSocket à connectionSocket, dans l'ordre."],
        ["TCP retrouve l'adresse par le DNS à chaque envoi", false, "Le nom a été résolu une seule fois, pour connect(). send() n'a besoin de rien de plus."],
        ["Le serveur l'a déjà lue dans un datagramme précédent", false, "Il n'y a pas de datagramme en TCP : un flux d'octets dans une connexion."]] },
      async scene(S, r) {
        decor4(S, 10, r.repondu); tuyau(S);
        S.dessine(porte(...PC4.acc, "serverSocket", { c: '#2f7a57', port: 'port 12000' }) + porte(...PC4.cli, 'clientSocket') + porte(...PC4.con, 'connectionSocket', { c: '#a16207' }));
        if (!r.repondu) { S.halo('cli'); return; }
        S.halo('srv');
        const o = { dy: 0, duree: 700, saut: 14 }, mil = [450, 252];
        if (r.anim) {
          await envoi(S, pilule("b'salut'", BLEU, '#fff', 12), ['p-cli', mil, 'p-con'], o);
          await S.pause(300);
          const g = await envoi(S, pilule("b'SALUT'", VERT, '#fff', 12), ['p-con', mil, 'p-cli'], { ...o, garder: true });
          S.poser(g, 'p-cli', -56);
        } else S.jeton(pilule("b'SALUT'", VERT, '#fff', 12), 'p-cli', -56);
      }, anim: true },
    { titre: 'Fermer', fin: true,
      texte: `Le serveur ferme <code>connectionSocket</code> (ligne 12) et revient à <code>accept()</code> : la socket d'accueil reste ouverte pour le client suivant. Le client ferme sa socket.` + code('serveur_tcp.py', TCP_SRV, [8, 9, 10, 11]) +
        H.cle("une socket est la porte entre l'application et le transport, repérée par (adresse IP, port). En UDP, pas de connexion : sendto() porte l'adresse à chaque datagramme et recvfrom() donne celle de l'expéditeur. En TCP, connect() fait la poignée de main, accept() crée une socket par client, puis send() et recv() suffisent."),
      scene(S) { decor4(S, 11, true); S.halo('srv'); S.dessine(porte(...PC4.acc, "serverSocket", { c: '#2f7a57', port: 'port 12000' }) + sablier(598, 84)); } }
  ]
});
})();
