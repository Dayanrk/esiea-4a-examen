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
#scene:has(.m2-voile) .fond .app-svg,#scene:has(.m2-voile) .fond .liens{display:none}
#scene:has(.m2-voile-tout) .fond{display:none}
#scene:has(.m2-sans-sous) .fond [data-k="web"] text+text{display:none}
#scene:has(.m2-sans-url) .fond [data-k^="u-"]{display:none}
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

/* ---------- « Le cours » : outils des cours interactifs du monde 2 ---------- */
const GRIS = '#55607a', VIOLET = '#6d28d9', ORANGE = '#b45309', ROSE = '#be185d';
const FOND = { [BLEU]: '#dbe7ff', [VERT]: '#d9f5e3', [ROUGE]: '#fde2e0', [VIOLET]: '#efe9ff', [ORANGE]: '#ffedd5', [ROSE]: '#fdf2f8', [GRIS]: '#eef1f6' };
const carte2 = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="#fff" stroke="#d6deee" stroke-width="2"/>`;
const tg = (x, y, t, o = '') => `<text x="${x}" y="${y}" ${o}>${t}</text>`;   // texte aligné à gauche
const titreSc = (x, y, t) => txt(x, y, t, 'font-size="15" font-weight="800" fill="#1b2440"');
const VOILE = '<g class="m2-voile"/>', VOILE_TOUT = '<g class="m2-voile-tout"/>', SANS_SOUS = '<g class="m2-sans-sous"/>', SANS_URL = '<g class="m2-sans-url"/>';
const LISIBLE2 = 'stroke="#fff" stroke-width="4" paint-order="stroke" stroke-linejoin="round"';
/* case de la scène : cliquable si k, colorée si vu */
const case2 = (k, x, y, w, h, vu, c, contenu, rx = 10) => `<g ${k ? `data-k="${k}"` : ''}><rect class="cadre" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${vu ? FOND[c] || '#eef1f6' : '#fafbfe'}" stroke="${vu ? c : '#c5cfe2'}" stroke-width="${vu ? 2.5 : 1.5}"/>${contenu}</g>`;
const defs2 = (t, items) => titre(t) + (items.length ? items.map(([a, b]) => H.def(a, b)).join('') : H.vide('Rien pour l’instant.'));
const vusDe = (c, ordre) => ordre.filter(k => c.vus.has(k));
const ordreVus = c => [...c.vus].sort((a, b) => a - b);
/* lignes d'un message en texte (police à chasse fixe) ; hl : indices surlignés */
function lignes2(x, y, L, { pas = 24, taille = 12.5, hl = [], larg = 470, couleur = BLEU } = {}) {
  return L.map((l, i) => (hl.includes(i) ? `<rect x="${x - 8}" y="${y + i * pas - taille - 3}" width="${larg}" height="${taille + 9}" rx="5" fill="${FOND[couleur]}" stroke="${couleur}" stroke-width="1.5"/>` : '')
    + tg(x, y + i * pas, l ? H.esc(l) : '↵ (ligne vide)', `font-size="${taille}" ${l ? 'fill="#1b2440"' : `fill="${GRIS}" font-style="italic"`} ${hl.includes(i) ? 'font-weight="700"' : ''} ${MONO}`)).join('');
}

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
  S.dessine(`${SANS_URL}<rect x="${x + 16}" y="${y + 28}" width="${w - 32}" height="22" fill="#fff"/><text x="${x + 24}" y="${y + 44}" font-size="14" fill="#1b2440" ${MONO}>${H.esc(texte)}</text>`);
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

/* ---- « Le cours » du niveau 1 : exemples du prof (diapos 7-9, 21-34, 51-52), sur une carte à droite ---- */
const CARTE1 = VOILE + carte2(366, 12, 522, 376);
const URIURL = [['URI', 'Uniform Resource Identifier', 'urn:isbn:0451450523', 'identifie la ressource : ici, un livre', VIOLET],
  ['URL', 'Uniform Resource Locator', 'https://example.com/livres/0451450523', 'donne son adresse et le protocole pour y accéder', BLEU]];
function uriEx(S, c) {
  let h = CARTE1 + titreSc(627, 44, 'Un même livre, deux façons de le désigner');
  URIURL.forEach(([n, long, val, role, col], i) => {
    const y = 66 + i * 150;
    h += case2('', 388, y, 478, 128, c.choix === i, col, tg(404, y + 32, `<tspan font-weight="800" fill="${col}">${n}</tspan> · ${long}`, 'font-size="15" fill="#1b2440"')
      + tg(404, y + 68, val, `font-size="14.5" font-weight="700" fill="#1b2440" ${MONO}`) + (c.vus.has(i) ? tg(404, y + 102, '→ ' + role, `font-size="13.5" fill="${GRIS}"`) : ''));
  });
  S.dessine(`<g>${h}</g>`);
}
const OBJ1 = [['o-html', 'fichier HTML de base', 'https://example.com/index.html'], ['o-img', 'image JPEG', 'https://example.com/img/photo.jpg'], ['o-son', 'fichier audio', 'https://example.com/son/intro.mp3']];
const ICONE1 = {
  'o-html': `<rect x="-18" y="-22" width="36" height="44" rx="4" fill="#fff" stroke="${BLEU}" stroke-width="2.5"/>${txt(0, 5, '&lt;/&gt;', `font-size="13" font-weight="800" fill="${BLEU}"`)}`,
  'o-img': `<rect x="-22" y="-17" width="44" height="34" rx="4" fill="#e0f2fe" stroke="${BLEU}" stroke-width="2.5"/><path d="M-18 13l12-14 9 9 6-6 9 11z" fill="#60a5fa"/><circle cx="10" cy="-7" r="4" fill="#fbbf24"/>`,
  'o-son': `<circle r="20" fill="#fdf2f8" stroke="${ROSE}" stroke-width="2.5"/><path d="M-3 7V-11l11-3v17" fill="none" stroke="${ROSE}" stroke-width="2.5"/><circle cx="-6" cy="7" r="4" fill="${ROSE}"/><circle cx="5" cy="4" r="4" fill="${ROSE}"/>` };
function objetsEx(S, c) {
  let h = CARTE1 + titreSc(627, 44, 'Une page Web : un fichier HTML de base + des objets');
  OBJ1.forEach(([k, nom, url], i) => {
    const y = 110 + i * 96, vu = c.vus.has(k);
    h += `<g data-k="${k}"><rect class="cadre" x="388" y="${y - 38}" width="478" height="76" rx="12" fill="${vu ? '#eef4ff' : '#fafbfe'}" stroke="${vu ? BLEU : '#c5cfe2'}" stroke-width="2"/><g transform="translate(428 ${y})">${ICONE1[k]}</g>`
      + tg(468, y - 6, nom, 'font-size="14.5" font-weight="800" fill="#1b2440"') + tg(468, y + 18, vu ? url : 'clique pour voir son URL', `font-size="13" ${vu ? `fill="${BLEU}" font-weight="700" ${MONO}` : 'fill="#9aa6bd"'}`) + '</g>';
  });
  S.dessine(`<g>${h}</g>`);
}
const URLEX = [['e-proto', 'https://', VIOLET, 'le protocole (schéma) : comment parler'], ['e-hote', 'example.com', BLEU, 'le nom du serveur : à qui parler'], ['e-res', '/livres/0451450523', VERT, 'la ressource demandée sur ce serveur']];
function urlEx(S, c) {
  let h = CARTE1 + titreSc(627, 44, 'L’URL du livre, en trois morceaux');
  const ch = 10.8; let x = 627 - 37 * ch / 2;
  URLEX.forEach(([k, t, col, role], i) => {
    const l = t.length * ch, vu = c.vus.has(k);
    h += `<g data-k="${k}"><rect class="cadre" x="${x - 2}" y="94" width="${l + 4}" height="36" rx="6" fill="${vu ? FOND[col] : '#fafbfe'}" stroke="${vu ? col : '#c5cfe2'}" stroke-width="1.5"/>${tg(x, 119, t, `font-size="18" font-weight="700" fill="${vu ? col : '#1b2440'}" ${MONO}`)}</g>`;
    if (vu) { const cw = t.length * 7.8 + 18, y = 196 + i * 58;
      h += `<rect x="392" y="${y - 16}" width="${cw}" height="28" rx="14" fill="${FOND[col]}" stroke="${col}" stroke-width="2"/>` + tg(401, y + 3, t, `font-size="13" font-weight="800" fill="${col}" ${MONO}`) + tg(392 + cw + 12, y + 3, role, 'font-size="13.5" fill="#1b2440"'); }
    x += l;
  });
  S.dessine(`<g>${h}</g>`);
}
const NOMS1 = [['Jean', '06 66 66 66 66', 'personne'], ['Yves', '06 77 77 77 77', 'personne'], ['harvard.edu', '192.0.66.20', 'serveur']];
function annuaireEx(S, c) {
  let h = CARTE1 + titreSc(627, 44, 'Un nom pour retenir, une adresse pour joindre');
  NOMS1.forEach(([nom, num, type], i) => {
    const y = 110 + i * 92, vu = c.vus.has(i), col = type === 'serveur' ? BLEU : VERT;
    h += case2('', 388, y - 36, 478, 72, c.choix === i, col,
      (type === 'serveur' ? `<g transform="translate(424 ${y + 4}) scale(.55)">${D.serveur}</g>` : `<g transform="translate(424 ${y})"><circle cy="-8" r="11" fill="#f3d2b5"/><path d="M-18 22c0-14 8-20 18-20s18 6 18 20z" fill="${col}"/></g>`)
      + tg(462, y + 6, nom, `font-size="17" font-weight="800" fill="#1b2440" ${type === 'serveur' ? MONO : ''}`)
      + tg(640, y + 6, vu ? num : '?', `font-size="16" font-weight="700" fill="${vu ? col : '#9aa6bd'}" ${MONO}`) + D.fleche(590, y, 626, y, { couleur: '#9aa6bd', ep: 2 }));
  });
  S.dessine(`<g>${h}</g>`);
}
async function harvardEx(S, c) {
  S.halo('dns');
  if (!c.anim && !c.fait) return void S.jeton(pilule('harvard.edu ?', ROUGE), 'cm', -40);
  if (c.anim) {
    await envoi(S, pilule('Where is harvard.edu ?', ROUGE), ['cm', 'net', 'dns'], { dy: -20 });
    await envoi(S, pilule('It is at 192.0.66.20', VERT), ['dns', 'net', 'cm'], { dy: -20 });
  }
  S.jeton(pilule('harvard.edu = 192.0.66.20', VERT), [472, 200], 0);
}
function transportEx(S, c) {
  let h = CARTE1 + titreSc(627, 44, 'Une page découpée en 4 morceaux');
  if (c.choix != null) {
    const tcp = c.choix === 0, col = tcp ? VERT : ORANGE;
    h += txt(627, 82, tcp ? 'TCP : connexion d’abord, puis tout arrive, dans l’ordre' : 'UDP : pas de connexion, rien n’est vérifié', `font-size="14" font-weight="800" fill="${col}"`);
    [1, 2, 3, 4].forEach((n, i) => {
      const perdu = !tcp && n === 2, x = 450 + i * 120, y = tcp ? 200 : [190, 0, 230, 175][i];
      h += perdu ? `<g transform="translate(570 300)"><rect x="-22" y="-18" width="44" height="36" rx="7" fill="#fde2e0" stroke="${ROUGE}" stroke-width="2" stroke-dasharray="5 4"/>${txt(0, 6, '2', `font-size="16" font-weight="800" fill="${ROUGE}"`)}</g>` + txt(570, 345, 'perdu', `font-size="13" font-weight="800" fill="${ROUGE}"`)
        : `<g transform="translate(${x} ${y})"><rect x="-22" y="-18" width="44" height="36" rx="7" fill="${FOND[col]}" stroke="${col}" stroke-width="2.5"/>${txt(0, 6, n, `font-size="16" font-weight="800" fill="${col}"`)}</g>`;
    });
    if (!tcp) h += txt(627, 140, 'le 2 s’est perdu, et personne ne le renvoie', `font-size="13" fill="${GRIS}"`);
  } else [1, 2, 3, 4].forEach((n, i) => { h += `<g transform="translate(${450 + i * 120} 200)"><rect x="-22" y="-18" width="44" height="36" rx="7" fill="#fafbfe" stroke="#c5cfe2" stroke-width="2"/>${txt(0, 6, n, `font-size="16" font-weight="800" fill="${GRIS}"`)}</g>`; });
  S.dessine(`<g>${h}</g>`);
}
const DIAL1 = [['TCP : SYN', 1], ['SYN+ACK', 0], ['ACK', 1], ['HTTP GET request', 1], ['ACK', 0], ['HTTP reply', 0], ['FIN+ACK', 0], ['ACK', 1], ['FIN+ACK', 1], ['ACK', 0]];
const XC1 = 420, XS1 = 840;
const fleche1 = i => { const [lab, versS] = DIAL1[i], y = 92 + i * 28, [a, b] = versS ? [XC1, XS1] : [XS1, XC1], col = i < 3 || i > 5 ? BLEU : VERT;
  return D.fleche(a, y, b, y + 14, { couleur: col, ep: 2.5 }) + txt(630, y + 2, lab, `font-size="12.5" font-weight="800" fill="${col}" ${LISIBLE2}`); };
async function dialogueEx(S, c) {
  let h = CARTE1 + txt(XC1, 50, 'Client Web', 'font-size="14" font-weight="800" fill="#1b2440"') + txt(XS1, 50, 'Serveur Web', 'font-size="14" font-weight="800" fill="#1b2440"')
    + txt(XS1, 68, 'port 80', `font-size="12" fill="${GRIS}"`)
    + `<path d="M${XC1} 76V378M${XS1} 76V378" stroke="#9aa6bd" stroke-width="2.5" stroke-dasharray="2 6" stroke-linecap="round"/>`;
  S.dessine(`<g>${h}</g>`);
  if (!c.anim && !c.fait) return;
  for (let i = 0; i < DIAL1.length; i++) {
    const f = S.dessine(`<g>${fleche1(i)}</g>`);
    if (c.anim) await S.apparait(f, 260);
  }
}
const DIAL1_PAN = H.table(['Phase', 'Messages'], [['Ouvrir la connexion TCP', 'SYN, SYN+ACK, ACK'], ['Échange HTTP', 'GET request, ACK, HTTP reply'], ['Fermer la connexion', 'FIN+ACK, ACK, FIN+ACK, ACK']]);
const PROTO1 = [['p-types', '1. Types de messages', ['quels messages existent :', 'requête, réponse…'], BLEU], ['p-syntaxe', '2. Syntaxe', ['leur forme :', 'les champs et leur ordre'], VIOLET],
  ['p-sens', '3. Sémantique', ['le sens des champs :', 'GET veut dire « obtenir »'], VERT], ['p-actions', '4. Actions', ['ce que fait chacun avant', 'et après un envoi', 'ou une réception'], ORANGE]];
function protocoleEx(S, c) {
  let h = CARTE1 + titreSc(627, 40, 'Un protocole fixe quatre choses');
  PROTO1.forEach(([k, t, d, col], i) => {
    const x = 384 + (i % 2) * 248, y = 60 + Math.floor(i / 2) * 160, vu = c.vus.has(k);
    h += case2(k, x, y, 236, 146, vu, col, txt(x + 118, y + 40, t, `font-size="15" font-weight="800" fill="${col}"`)
      + (vu ? d.map((l, j) => txt(x + 118, y + 76 + j * 22, l, 'font-size="12.5" fill="#1b2440"')).join('') : txt(x + 118, y + 86, 'clique', 'font-size="12.5" fill="#9aa6bd"')));
  });
  S.dessine(`<g>${h}</g>`);
}
const UMASS = ['GET /index.html HTTP/1.1', 'Host: www-net.cs.umass.edu', 'User-Agent: Firefox/3.6.10', 'Accept: text/html,application/xhtml+xml', 'Accept-Language: en-us,en;q=0.5',
  'Accept-Encoding: gzip,deflate', 'Accept-Charset: ISO-8859-1,utf-8;q=0.7', 'Keep-Alive: 115', 'Connection: keep-alive', ''];
const PARTIES1 = [['m-ligne', [0], 'ligne de requête'], ['m-entetes', [1, 2, 3, 4, 5, 6, 7, 8], 'en-têtes, un par ligne'], ['m-vide', [9], 'ligne vide obligatoire']];
function requeteEx(S, c, { clic = false, hl = [] } = {}) {
  let h = CARTE1 + titreSc(627, 40, 'Une requête HTTP (exemple du cours)');
  if (clic) PARTIES1.forEach(([k, ls, nom]) => {
    const vu = c.vus.has(k), y0 = 72 + ls[0] * 24 - 18, haut = ls.length * 24;
    h += `<g data-k="${k}"><rect class="cadre" x="382" y="${y0}" width="490" height="${haut}" rx="7" fill="${vu ? '#eef4ff' : '#fafbfe'}" stroke="${vu ? BLEU : '#c5cfe2'}" stroke-width="1.5"/></g>`;
    if (vu) h += `<rect x="${862 - nom.length * 7.3 - 14}" y="${y0 + haut / 2 - 12}" width="${nom.length * 7.3 + 14}" height="24" rx="12" fill="${BLEU}"/>` + txt(862 - (nom.length * 7.3 + 14) / 2, y0 + haut / 2 + 4.5, nom, 'font-size="12" font-weight="800" fill="#fff"');
  });
  h += `<g pointer-events="none">${lignes2(392, 72, UMASS, { hl, larg: 474 })}</g>`;
  if (clic && c.fait) h += tg(392, 340, 'Corps du message : optionnel, vide ici.', `font-size="13" font-weight="700" fill="${GRIS}"`);
  S.dessine(`<g>${h}</g>`);
}
const ENTETES1 = [[0], [1], [2], [3, 4, 5, 6], [7, 8]];
const SENS1 = ['La ligne de requête : la méthode <code>GET</code>, la ressource demandée <code>/index.html</code> et la version du protocole, <code>HTTP/1.1</code>.',
  '<code>Host</code> : le nom de domaine (ou l’adresse) du serveur qui héberge la ressource, tel qu’il apparaît dans l’URL. Ici, www-net.cs.umass.edu.',
  '<code>User-Agent</code> : le logiciel client, ici Firefox 3.6.10.',
  '<code>Accept</code> : les types de contenu acceptés (HTML, XHTML). <code>Accept-Language</code> : la langue préférée (anglais US, puis anglais à 0,5). <code>Accept-Encoding</code> : la compression acceptée (gzip, deflate). <code>Accept-Charset</code> : les jeux de caractères (ISO-8859-1, puis UTF-8 à 0,7).',
  '<code>Connection: keep-alive</code> : garder la connexion TCP ouverte après la réponse, pour ne pas en recréer une. <code>Keep-Alive: 115</code> : combien de temps (ou de requêtes) la garder.'];
function methodesEx(S, c) {
  let h = CARTE1 + titreSc(627, 40, c.choix == null ? 'Deux méthodes de HTTP' : c.choix ? 'POST : le client envoie des données' : 'GET : le client demande des données');
  h += `<g transform="translate(430 200) scale(.8)">${D.pc}</g>` + txt(430, 248, 'client', 'font-size="13" font-weight="800" fill="#1b2440"')
    + `<g transform="translate(830 200) scale(.75)">${D.serveur}</g>` + txt(830, 250, 'serveur', 'font-size="13" font-weight="800" fill="#1b2440"');
  if (c.choix === 0) h += D.fleche(480, 160, 780, 160, { couleur: BLEU, ep: 2.5 }) + txt(630, 150, 'GET /index.html', `font-size="13" font-weight="800" fill="${BLEU}" ${MONO}`)
    + D.fleche(780, 230, 480, 230, { couleur: VERT, ep: 9 }) + txt(630, 262, '← la page : beaucoup de données', `font-size="13" font-weight="800" fill="${VERT}"`);
  if (c.choix === 1) h += D.fleche(480, 160, 780, 160, { couleur: BLEU, ep: 9 }) + txt(630, 140, 'POST /commentaires', `font-size="13" font-weight="800" fill="${BLEU}" ${MONO}`)
    + txt(630, 192, 'corps : « Super article ! »', `font-size="13" fill="${BLEU}"`) + D.fleche(780, 240, 480, 240, { couleur: VERT, ep: 2.5 }) + txt(630, 262, '200 OK', `font-size="13" font-weight="800" fill="${VERT}" ${MONO}`);
  S.dessine(`<g>${h}</g>`);
}
const CHAMPS1 = [['h-ref', 'Referer', 'l’URL de la page d’où part la requête'], ['h-ua', 'User-Agent', 'le navigateur, ou le logiciel client'], ['h-host', 'Host', 'le nom d’hôte de l’URL demandée'],
  ['h-cookie', 'Cookie', 'des paramètres que le serveur a donnés au client'], ['h-accept', 'Accept', 'les types de contenu que le client accepte']];
function champsEx(S, c) {
  let h = CARTE1 + titreSc(627, 40, 'D’autres en-têtes de requête');
  CHAMPS1.forEach(([k, nom, sens], i) => {
    const y = 62 + i * 64, vu = c.vus.has(k);
    h += case2(k, 388, y, 478, 52, vu, VIOLET, tg(404, y + 32, nom + ':', `font-size="15" font-weight="800" fill="${VIOLET}" ${MONO}`) + (vu ? tg(530, y + 32, sens, 'font-size="13" fill="#1b2440"') : tg(530, y + 32, 'clique', 'font-size="13" fill="#9aa6bd"')));
  });
  S.dessine(`<g>${h}</g>`);
}
const REP05 = ['HTTP/1.1 200 OK', 'Date: Mon, 23 May 2005 22:38:34 GMT', 'Server: Apache/1.3.27 (unix) (Red-Hat/Linux)', 'Last-Modified: Wed, 08 Jan 2003 23:11:55 GMT', 'ETag: "3f80f-1b6-3e1cb03b"',
  'Accept-Ranges: bytes', 'Content-Length: 438', 'Connection: close', 'Content-Type: text/html; charset=UTF-8', '', '<html><head><title>Cisco Systems Inc…'];
const PARTIES_R = [['r-statut', [0], 'ligne de statut'], ['r-entetes', [1, 2, 3, 4, 5, 6, 7, 8], 'en-têtes'], ['r-vide', [9], 'ligne vide'], ['r-corps', [10], 'corps : le HTML']];
function reponseEx(S, c, { clic = false, hl = [] } = {}) {
  let h = CARTE1 + titreSc(627, 38, 'Une réponse HTTP (exemple du cours, diapo 23)');
  if (clic) PARTIES_R.forEach(([k, ls, nom]) => {
    const vu = c.vus.has(k), y0 = 68 + ls[0] * 26 - 18, haut = ls.length * 26;
    h += `<g data-k="${k}"><rect class="cadre" x="380" y="${y0}" width="494" height="${haut}" rx="7" fill="${vu ? '#eef4ff' : '#fafbfe'}" stroke="${vu ? BLEU : '#c5cfe2'}" stroke-width="1.5"/></g>`;
    if (vu) h += `<rect x="${868 - nom.length * 7.3 - 14}" y="${y0 + haut / 2 - 12}" width="${nom.length * 7.3 + 14}" height="24" rx="12" fill="${BLEU}"/>` + txt(868 - (nom.length * 7.3 + 14) / 2, y0 + haut / 2 + 4.5, nom, 'font-size="12" font-weight="800" fill="#fff"');
  });
  h += `<g pointer-events="none">${lignes2(390, 68, REP05, { hl, pas: 26, taille: 12.5, larg: 478 })}</g>`;
  S.dessine(`<g>${h}</g>`);
}
const ENTETES_R = [[0], [1, 2], [3, 4], [5], [6], [7, 8]];
const SENS_R = ['<code>HTTP/1.1 200 OK</code> : la version, le <b>code de statut</b> (200 : succès) et une phrase qui l’explique (reason phrase).',
  '<code>Date</code> : quand le serveur a produit la réponse. <code>Server</code> : le logiciel serveur et sa version, ici Apache 1.3.27.',
  '<code>Last-Modified</code> : la date de dernière modification de la ressource. <code>ETag</code> : un identifiant unique de sa version, pour savoir si elle a changé sans la télécharger à nouveau (utile au cache).',
  '<code>Accept-Ranges: bytes</code> : le serveur accepte les requêtes partielles, par exemple pour reprendre un téléchargement interrompu à partir d’un octet.',
  '<code>Content-Length: 438</code> : la <b>taille du corps</b> du message, en octets. Ici, le code HTML envoyé fait 438 octets.',
  '<code>Connection: close</code> : la connexion TCP sera fermée après la réponse (<code>Keep-Alive</code> la garderait ouverte). <code>Content-Type</code> : le type du contenu (type MIME) et son encodage, ici du HTML en UTF-8.'];
const FAM1 = [['f1', '1xx', 'Informationnel', 'des informations sur le traitement de la requête', GRIS], ['f2', '2xx', 'Succès', 'la requête a été traitée avec succès', VERT],
  ['f3', '3xx', 'Redirection', 'le client doit aller chercher une autre ressource', BLEU], ['f4', '4xx', 'Erreur côté client', 'la requête contient une erreur', ORANGE],
  ['f5', '5xx', 'Erreur côté serveur', 'le serveur n’a pas pu traiter la requête', ROUGE]];
function famillesEx(S, c) {
  let h = CARTE1 + titreSc(627, 38, 'Le 1er chiffre du code de statut donne la famille');
  FAM1.forEach(([k, code, nom, sens, col], i) => {
    const y = 56 + i * 64, vu = c.vus.has(k);
    h += case2(k, 388, y, 478, 54, vu, col, txt(432, y + 34, code, `font-size="20" font-weight="800" fill="${col}" ${MONO}`)
      + (vu ? tg(482, y + 23, nom, `font-size="14" font-weight="800" fill="${col}"`) + tg(482, y + 42, sens, 'font-size="12.5" fill="#1b2440"') : tg(482, y + 33, 'clique', 'font-size="13" fill="#9aa6bd"')));
  });
  S.dessine(`<g>${h}</g>`);
}
function codesEx(S, c) {
  S.dessine(`${SANS_SOUS}<text x="800" y="266" text-anchor="middle" font-size="14" fill="#1b2440" ${MONO}>example.com</text>`);
  if (c.choix == null) { barre(S, 'http://example.com/…'); S.halo('web'); return; }
  barre(S, c.choix ? 'http://example.com/missingpage.html' : 'http://example.com/index.html');
  S.jeton(lettre(c.choix ? '404' : '200 OK'), 'cm', -50);
  if (c.choix === 0) page(S); else S.dessine(txt(NAV.x + NAV.w / 2, NAV.y + 110, '404 Not Found', `font-size="22" font-weight="800" fill="${ORANGE}"`) + txt(NAV.x + NAV.w / 2, NAV.y + 138, 'La page demandée n’existe pas.', `font-size="13" fill="${GRIS}"`));
}
const FAUTE1 = [['404 Not Found', 'erreur du client', 'http://example.com/missingpage.html', ORANGE], ['5xx', 'erreur du serveur', 'le serveur a un problème', ROUGE]];
function fauteEx(S, c) {
  let h = CARTE1 + titreSc(627, 38, 'Faute du client ou faute du serveur ?');
  h += `<g transform="translate(450 190) scale(.8)">${D.pc}</g>` + txt(450, 238, 'client', 'font-size="13" font-weight="800" fill="#1b2440"')
    + `<g transform="translate(810 190) scale(.75)">${D.serveur}</g>` + txt(810, 240, 'serveur', 'font-size="13" font-weight="800" fill="#1b2440"');
  if (c.choix === 0) h += `<g transform="translate(480 110)">${pilule('GET /missingpage.html', ORANGE, '#fff', 12)}</g>` + txt(627, 300, 'la requête vise une ressource absente', `font-size="13" font-weight="800" fill="${ORANGE}"`)
    + `<g transform="translate(810 120)">${pilule('404 Not Found', ORANGE, '#fff', 12.5)}</g>`;
  if (c.choix === 1) h += `<g transform="translate(470 110)">${pilule('requête correcte', VERT, '#fff', 12)}</g>` + txt(627, 300, 'le serveur ne peut pas la traiter', `font-size="13" font-weight="800" fill="${ROUGE}"`)
    + `<g transform="translate(810 120)">${pilule('5xx', ROUGE, '#fff', 13)}</g>` + `<g transform="translate(846 168)"><circle r="13" fill="${ROUGE}"/>${txt(0, 5, '!', 'font-size="16" font-weight="800" fill="#fff"')}</g>`;
  S.dessine(`<g>${h}</g>`);
}
const LIGNE1 = [['l-meth', 'GET', 'la méthode', VIOLET], ['l-res', ' /index.html', 'la ressource', VERT], ['l-ver', ' HTTP/1.1', 'la version de HTTP que parle le client', BLEU]];
function versionEx(S, c) {
  let h = CARTE1 + titreSc(627, 38, 'La ligne de requête, morceau par morceau');
  const ch = 10.8; let x = 627 - 24 * ch / 2;
  LIGNE1.forEach(([k, t, nom, col], i) => {
    const l = t.length * ch, vu = c.vus.has(k);
    h += `<g data-k="${k}"><rect class="cadre" x="${x - 2}" y="92" width="${l + 4}" height="36" rx="6" fill="${vu ? FOND[col] : '#fafbfe'}" stroke="${vu ? col : '#c5cfe2'}" stroke-width="1.5"/>${tg(x, 117, t.replace(/ /g, '&#160;'), `font-size="18" font-weight="700" fill="${vu ? col : '#1b2440'}" ${MONO}`)}</g>`;
    if (vu) h += tg(400, 190 + i * 44, `<tspan font-weight="800" fill="${col}" ${MONO}>${t.trim()}</tspan>  ${nom}`, 'font-size="14" fill="#1b2440"');
    x += l;
  });
  if (c.fait) h += tg(400, 336, 'Version non prise en charge par le serveur → erreur 5xx.', `font-size="13" font-weight="800" fill="${ROUGE}"`);
  S.dessine(`<g>${h}</g>`);
}
function ftpEx(S, c) {
  let h = CARTE1 + titreSc(627, 38, 'FTP reconnaît l’utilisateur à son adresse IP');
  const ip = c.choix === 1 ? '10.0.0.99' : '10.0.0.7';
  h += `<g transform="translate(450 200) scale(.8)">${D.pc}</g>` + txt(450, 248, 'client FTP', 'font-size="13" font-weight="800" fill="#1b2440"') + txt(450, 266, 'IP ' + ip, `font-size="13" fill="${c.choix === 1 ? ROUGE : '#1b2440'}" font-weight="700" ${MONO}`)
    + `<g transform="translate(810 200) scale(.75)">${D.serveur}</g>` + txt(810, 250, 'serveur FTP', 'font-size="13" font-weight="800" fill="#1b2440"')
    + `<path d="M500 200H760" stroke="#9aa6bd" stroke-width="4" stroke-dasharray="8 7"/>`;
  if (c.choix === 0) h += D.bulle(770, 150, 'Je te reconnais : 10.0.0.7', { couleur: VERT, taille: 13 });
  if (c.choix === 1) h += D.bulle(770, 150, '10.0.0.99 ? Reconnecte-toi.', { couleur: ROUGE, taille: 13 });
  S.dessine(`<g>${h}</g>`);
}
async function sansEtatEx(S, c) {
  let h = CARTE1 + titreSc(627, 38, 'Deux requêtes, le même client');
  h += `<g transform="translate(440 200) scale(.8)">${D.pc}</g>` + txt(440, 248, 'client', 'font-size="13" font-weight="800" fill="#1b2440"')
    + `<g transform="translate(820 190) scale(.75)">${D.serveur}</g>` + txt(820, 240, 'serveur Web', 'font-size="13" font-weight="800" fill="#1b2440"')
    + `<rect x="745" y="270" width="150" height="70" rx="10" fill="#f7f9fd" stroke="#c5cfe2" stroke-width="2"/>` + txt(820, 292, 'mémoire du serveur', `font-size="12" font-weight="700" fill="${GRIS}"`)
    + txt(820, 320, 'rien', `font-size="15" font-weight="800" fill="#9aa6bd"`);
  S.dessine(`<g>${h}</g>`);
  if (!c.anim && !c.fait) return;
  if (c.anim) for (const n of [1, 2]) {
    await envoi(S, lettre('GET'), [[440, 160], [820, 160]], { dy: 0, duree: 700 });
    const b = S.dessine(D.bulle(760, 140, n === 1 ? 'Bonjour, inconnu !' : 'Bonjour, inconnu… encore ?', { taille: 13 }));
    await S.pause(800); b.remove();
  }
  S.dessine(D.bulle(760, 140, 'Qui es-tu ? Je ne garde rien.', { couleur: ROUGE, taille: 13 }));
}
async function espionRepEx(S, c) {
  urlCouleurs(S, false); page(S);
  S.dessine(`<g transform="translate(488 340)">${ESPION}</g>`);
  if (!c.anim && !c.fait) { S.halo('web'); return void S.jeton(lettre('200 OK'), 'web', -50); }
  const g = S.jeton(lettre('200 OK'), 'web', -50);
  if (c.anim) await S.voyage(g, ['web', 'net'], { dy: -45, duree: 800 }); else S.poser(g, 'net', -45);
  const b = S.dessine(D.bulle(478, 298, '200 OK · Your time is now…', { couleur: ROUGE, taille: 13 }));
  if (c.anim) await S.apparait(b, 400);
}
function httpsEx(S, c) {
  page(S);
  S.dessine(`<g transform="translate(488 340)">${ESPION}</g>`);
  if (c.choix == null) return void S.jeton(lettre('200 OK'), 'net', -45);
  const tls = c.choix === 1;
  if (tls) S.dessine(`${SANS_URL}<rect x="${NAV.x + 16}" y="${NAV.y + 28}" width="${NAV.w - 32}" height="22" fill="#fff"/>${cadenas(NAV.x + 30, NAV.y + 37)}<text x="${NAV.x + 44}" y="${NAV.y + 44}" font-size="13" fill="${VERT}" font-weight="700" ${MONO}>https://www.cisco.com/index.html</text>`);
  else urlCouleurs(S, false);
  S.jeton(tls ? lettre('TLS', VERT, '#d7f5e4') : lettre('200 OK'), 'net', -45);
  S.dessine(D.bulle(478, 298, tls ? 'x7#Qp9!kZ… illisible' : '200 OK · Your time is now…', { couleur: ROUGE, taille: 13 }));
  S.halo(tls ? 'web' : 'net');
}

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
      cours: [
        { source: 'diapo 21',
          texte: 'Pour désigner une ressource sur le Web, il y a deux mots qui se ressemblent. Exemple du cours : un livre.',
          faire: 'Bascule entre URI et URL.',
          action: { bascule: ['URI', 'URL'] },
          apres: ['Un <b>URI</b> (Uniform Resource Identifier) <b>identifie</b> une ressource : ce numéro ISBN désigne un livre, sans dire où le trouver.',
            'Une <b>URL</b> (Uniform Resource Locator) donne en plus l’<b>adresse</b> de la ressource et le <b>protocole</b> pour y accéder : on peut aller la chercher.'],
          scene: uriEx,
          panneau: c => defs2('URI ou URL', ordreVus(c).map(i => [URIURL[i][0], URIURL[i][3] + '.'])),
          panneauTitre: 'Le carnet' },
        { source: 'diapo 21',
          texte: 'Une page Web n’est pas un seul fichier.',
          faire: 'Clique sur les trois morceaux de la page.',
          action: { clic: OBJ1.map(o => o[0]) },
          apres: 'Une page Web = un <b>fichier HTML de base</b> + des <b>objets</b> qu’il référence (image JPEG, fichier audio…), chacun avec sa propre URL. Le navigateur (client Web, l’agent utilisateur) les demande au <b>serveur Web</b> qui les héberge. <b>HTTP</b> fixe comment le client demande et comment le serveur envoie.',
          scene: objetsEx,
          panneau: c => defs2('Une page, plusieurs URL', vusDe(c, OBJ1.map(o => o[0])).map(k => { const o = OBJ1.find(x => x[0] === k); return [o[1], `<code>${o[2]}</code>`]; })),
          panneauTitre: 'Le carnet' },
        { source: 'diapo 22',
          texte: 'Le navigateur commence toujours par couper l’URL en trois morceaux. Exemple : l’URL du livre.',
          faire: 'Clique sur les trois morceaux de l’URL.',
          action: { clic: URLEX.map(u => u[0]) },
          apres: 'Trois morceaux : le <b>protocole</b> (schéma), le <b>nom du serveur</b> à contacter, puis la <b>ressource</b> demandée sur ce serveur.',
          scene: urlEx,
          panneau: c => defs2('Les morceaux d’une URL', vusDe(c, URLEX.map(u => u[0])).map(k => { const u = URLEX.find(x => x[0] === k); return [`<code>${u[1]}</code>`, u[3] + '.']; })),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : le navigateur coupe l'URL <code>http://www.cisco.com/index.html</code> en trois morceaux.",
      q: { p: "Quel morceau désigne la machine à contacter ? Clique-le dans la barre d'adresse.", o: [
        ['http://', false, "C'est le protocole (schéma) : il dit <b>comment</b> parler, pas à qui.", 'u-proto'],
        ['www.cisco.com', true, "C'est le nom du serveur Web. <code>/index.html</code> est le fichier demandé sur ce serveur.", 'u-hote'],
        ['/index.html', false, "C'est le fichier demandé, une fois arrivé sur le serveur.", 'u-fichier']] },
      scene(S, r) { if (r.repondu) urlCouleurs(S); S.jeton(D.jeton('data'), 'cm', -40); } },
    { titre: 'Un nom, pas une adresse',
      cours: [
        { source: 'diapo 51',
          texte: 'Pour appeler quelqu’un, il te faut son numéro. Pour joindre une machine, il te faut son adresse IP.',
          faire: 'Bascule entre les trois contacts.',
          action: { bascule: NOMS1.map(n => n[0]) },
          apres: ['Tu retiens « Jean », mais le téléphone a besoin du numéro.', 'Même chose pour Yves : un nom à retenir, un numéro pour appeler.',
            'Un site aussi : le nom <b>harvard.edu</b> est facile à retenir, mais pour joindre le serveur il faut son adresse IP, <b>192.0.66.20</b>.'],
          scene: annuaireEx,
          panneau: c => defs2('Nom → adresse', ordreVus(c).map(i => [NOMS1[i][0], `<code>${NOMS1[i][1]}</code>`])),
          panneauTitre: 'Le carnet' },
        { source: 'diapos 51-52',
          texte: 'Exemple du cours : un PC veut joindre <b>harvard.edu</b>. Il n’a que le nom.',
          faire: 'Pose la question.',
          action: { bouton: 'Demander' },
          apres: 'Le serveur <b>DNS</b> (Domain Name System) traduit le nom de domaine en adresse IP : c’est sa fonction principale. Le DNS est un protocole de la couche application, transparent pour l’utilisateur : tu tapes un nom, le navigateur demande l’adresse.',
          scene: harvardEx,
          panneau: c => c.fait ? H.def('DNS', 'nom de domaine du site Web ⟹ adresse IP de la machine qui héberge le site.') + H.table(['Question', 'Réponse'], [['Where is harvard.edu ?', 'It is at 192.0.66.20']]) : H.vide('Pose la question.'),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : pour envoyer un paquet au serveur, il faut son <b>adresse IP</b>. Or tu n'as qu'un <b>nom</b> : www.cisco.com.",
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
      cours: [
        { source: 'diapo 24',
          texte: 'HTTP doit livrer une page entière. Quel transport choisir ? Exemple : une page découpée en 4 morceaux.',
          faire: 'Bascule entre TCP et UDP.',
          action: { bascule: ['TCP', 'UDP'] },
          apres: ['TCP ouvre une connexion, numérote les morceaux, renvoie ceux qui se perdent et les remet dans l’ordre : la page arrive entière.',
            'UDP envoie sans connexion et ne vérifie rien : un morceau peut se perdre, et l’ordre n’est pas garanti. <b>HTTP utilise donc TCP.</b>'],
          scene: transportEx,
          panneau: c => H.table(['', 'TCP', 'UDP'], [['Connexion avant d’envoyer', 'oui', 'non'], ['Tout arrive, dans l’ordre', 'oui', 'non garanti']]),
          panneauTitre: 'Le carnet' },
        { source: 'diapo 24',
          texte: 'Le dialogue complet entre un client Web et un serveur Web, sur le schéma du cours.',
          faire: 'Déroule le dialogue.',
          action: { bouton: 'Dérouler' },
          apres: 'Le client <b>crée une socket</b> et ouvre une connexion TCP vers le <b>port 80</b> du serveur (SYN, SYN+ACK, ACK) ; le serveur l’accepte. Les messages HTTP passent ensuite dans cette connexion, puis elle est fermée.',
          scene: dialogueEx,
          panneau: c => c.fait ? DIAL1_PAN : H.vide('Déroule le dialogue.'),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : tu as l'adresse IP de www.cisco.com.",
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
      cours: [
        { source: 'diapo 9',
          texte: 'HTTP est un <b>protocole</b> de la couche application. Un protocole, ce sont des règles de communication.',
          faire: 'Clique sur les quatre cartes.',
          action: { clic: PROTO1.map(x => x[0]) },
          apres: 'Un protocole fixe les <b>types</b> de messages, leur <b>syntaxe</b> (leur forme), leur <b>sémantique</b> (leur sens) et les <b>actions</b> de chacun avant et après l’envoi ou la réception.',
          scene: protocoleEx,
          panneau: c => defs2('Un protocole fixe…', vusDe(c, PROTO1.map(x => x[0])).map(k => { const x = PROTO1.find(y => y[0] === k); return [x[1].slice(3), x[2].join(' ') + '.']; })),
          panneauTitre: 'Le carnet' },
        { source: 'diapos 26-27',
          texte: 'Deux types de messages HTTP : la requête et la réponse. Voici une requête du cours, écrite en texte.',
          faire: 'Clique sur les trois parties de la requête.',
          action: { clic: PARTIES1.map(x => x[0]) },
          apres: 'Tout message HTTP : une 1re ligne, des <b>en-têtes</b> (un par ligne), une <b>ligne vide obligatoire</b>, puis un <b>corps</b> optionnel. Dans une requête, la 1re ligne s’appelle la <b>ligne de requête</b>.',
          scene: (S, c) => requeteEx(S, c, { clic: true }),
          panneau: c => defs2('Un message HTTP', vusDe(c, PARTIES1.map(x => x[0])).map(k => { const x = PARTIES1.find(y => y[0] === k); return [x[2], '']; })),
          panneauTitre: 'Le carnet' },
        { source: 'diapos 28-29',
          texte: 'Que dit chaque ligne de cette requête ?',
          faire: 'Bascule entre les lignes.',
          action: { bascule: ['Ligne de requête', 'Host', 'User-Agent', 'Accept…', 'Connexion'] },
          apres: SENS1,
          scene: (S, c) => requeteEx(S, c, { hl: c.choix == null ? [] : ENTETES1[c.choix] }),
          panneau: c => titre('Requête du cours') + msg(UMASS.map(l => [l, '']), c.choix == null ? [] : ENTETES1[c.choix]),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : tu écris ta requête pour www.cisco.com. Elle est à droite.",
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
      cours: [
        { source: 'diapo 29',
          texte: 'La 1re ligne d’une requête commence par une <b>méthode</b>. Le cours en donne deux.',
          faire: 'Bascule entre GET et POST.',
          action: { bascule: ['GET', 'POST'] },
          apres: ['<code>GET</code> : le client <b>demande et obtient</b> des données du serveur, par exemple une page.',
            '<code>POST</code> : le client <b>transmet</b> des données au serveur. Ici, le commentaire qu’il a tapé sous un article.'],
          scene: methodesEx,
          panneau: c => H.table(['Méthode', 'Sert à'], ordreVus(c).map(i => [['<code>GET</code>', 'demander et obtenir des données'], ['<code>POST</code>', 'transmettre des données au serveur']][i])),
          panneauTitre: 'Le carnet' },
        { source: 'diapo 29',
          texte: 'Après la méthode viennent les en-têtes. Le cours en cite cinq.',
          faire: 'Clique sur les cinq en-têtes.',
          action: { clic: CHAMPS1.map(x => x[0]) },
          apres: 'Ce sont des <b>en-têtes</b> (headers), pas des méthodes : chacun donne une information au serveur.',
          scene: champsEx,
          panneau: c => H.table(['En-tête', 'Dit au serveur'], vusDe(c, CHAMPS1.map(x => x[0])).map(k => { const x = CHAMPS1.find(y => y[0] === k); return [`<code>${x[1]}</code>`, x[2]]; })),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : ta requête pour www.cisco.com utilise <code>GET</code>.",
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
      cours: [
        { source: 'diapos 23 et 30',
          texte: 'Voici une réponse HTTP du cours (diapo 23), envoyée par un serveur Apache en 2005.',
          faire: 'Clique sur les quatre parties de la réponse.',
          action: { clic: PARTIES_R.map(x => x[0]) },
          apres: 'Même forme qu’une requête. La 1re ligne s’appelle la <b>ligne de statut</b> ; après la ligne vide vient le <b>corps</b> : ici, le code HTML de la page.',
          scene: (S, c) => reponseEx(S, c, { clic: true }),
          panneau: c => defs2('Une réponse HTTP', vusDe(c, PARTIES_R.map(x => x[0])).map(k => [PARTIES_R.find(y => y[0] === k)[2], ''])),
          panneauTitre: 'Le carnet' },
        { source: 'diapos 31-32',
          texte: 'Que dit chaque ligne de cette réponse ?',
          faire: 'Bascule entre les lignes.',
          action: { bascule: ['Statut', 'Date, Server', 'Last-Modified, ETag', 'Accept-Ranges', 'Content-Length', 'Connection, Content-Type'] },
          apres: SENS_R,
          scene: (S, c) => reponseEx(S, c, { hl: c.choix == null ? [] : ENTETES_R[c.choix] }),
          panneau: c => titre('Réponse du cours (diapo 23)') + msg(REP05.slice(0, 10).map(l => [l, '']), c.choix == null ? [] : ENTETES_R[c.choix]),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : le serveur Apache de www.cisco.com trouve <code>index.html</code> et répond. Sa réponse est à droite.",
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
      cours: [
        { source: 'diapo 33',
          texte: 'Toute réponse a un <b>code de statut</b> de trois chiffres dans sa 1re ligne. Il y a cinq familles.',
          faire: 'Clique sur les cinq familles.',
          action: { clic: FAM1.map(f => f[0]) },
          apres: 'Le 1er chiffre suffit pour savoir ce qui s’est passé. Pour une <b>redirection</b> (3xx), le serveur donne la nouvelle adresse dans l’en-tête <code>Location</code> ; le navigateur y va tout seul.',
          scene: famillesEx,
          panneau: c => H.table(['Famille', 'Sens'], vusDe(c, FAM1.map(f => f[0])).map(k => { const f = FAM1.find(x => x[0] === k); return [`<b>${f[1]}</b>`, `${f[2]} : ${f[3]}`]; })),
          panneauTitre: 'Le carnet' },
        { source: 'diapos 33-34',
          texte: 'Deux exemples du cours, sur un autre site.',
          faire: 'Bascule entre les deux adresses tapées.',
          action: { bascule: ['index.html', 'missingpage.html'] },
          apres: ['<b>200 OK</b> (succès) : la demande est reçue, comprise et traitée ; la page est dans le corps de la réponse.',
            '<b>404 Not Found</b> (erreur du client) : le serveur ne trouve pas la ressource. Elle a peut-être été supprimée, ou le client a tapé une mauvaise URL.'],
          scene: codesEx,
          panneau: c => tableCodes(c.choix == null ? [] : c.choix ? 3 : 1),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : un autre jour, tu tapes l'adresse d'un site qui a déménagé (familles de codes à droite).",
      q: { p: "Un site a déménagé pour toujours de <code>http://oldsite.com</code> vers <code>http://newsite.com</code>. Tu tapes l'ancienne adresse. Que répond le serveur ?", o: [
        ['200 OK', false, "200 voudrait dire que la page demandée est ici et envoyée. Elle n'y est plus."],
        ['301 Moved Permanently', true, "Redirection (3xx) : la nouvelle adresse est dans l'en-tête <code>Location</code>. Le navigateur y va tout seul."],
        ['404 Not Found', false, "404 dit que la ressource est introuvable. Ici le serveur sait où elle est partie : il te redirige."]] },
      async scene(S, r) {
        barre(S, 'http://oldsite.com');
        S.dessine(`${SANS_SOUS}<text x="800" y="266" text-anchor="middle" font-size="14" fill="#1b2440" ${MONO}>oldsite.com</text>`);
        const g = S.jeton(lettre(r.repondu ? '301' : '???'), 'web', -50);
        if (!r.repondu) { S.halo('web'); return; }
        if (r.anim) await S.voyage(g, ['web', 'net', 'cm'], { dy: -50, duree: 700 }); else S.poser(g, 'cm', -50);
        S.jeton(pilule('Location: http://newsite.com', BLEU, '#fff', 12.5), [470, 330], 0);
      }, anim: true },
    { titre: 'Faute du client ou du serveur ?',
      cours: [
        { source: 'diapos 33-34',
          texte: 'Deux familles d’erreurs : 4xx et 5xx. Qui est fautif ?',
          faire: 'Bascule entre les deux cas.',
          action: { bascule: ['La requête est fausse', 'Le serveur ne peut pas'] },
          apres: ['Tu demandes <code>http://example.com/missingpage.html</code>, qui n’existe pas : <b>404 Not Found</b>. Erreur du <b>client</b> (4xx) : c’est la requête qui vise mal.',
            'La requête est correcte, mais le serveur ne peut pas ou ne veut pas la traiter : erreur du <b>serveur</b> (5xx).'],
          scene: fauteEx,
          panneau: c => tableCodes(c.choix == null ? [] : c.choix ? 4 : 3),
          panneauTitre: 'Le carnet' },
        { source: 'diapos 27 et 34',
          texte: 'La ligne de requête dit aussi quelle version de HTTP parle le client.',
          faire: 'Clique sur les trois morceaux de la ligne.',
          action: { clic: LIGNE1.map(l => l[0]) },
          apres: 'Le client annonce la version de HTTP qu’il parle. Si le serveur ne prend pas cette version en charge, la requête est bien écrite mais lui ne peut pas la traiter : c’est une erreur de la famille <b>5xx</b>.',
          scene: versionEx,
          panneau: c => defs2('La ligne de requête', vusDe(c, LIGNE1.map(l => l[0])).map(k => { const l = LIGNE1.find(x => x[0] === k); return [`<code>${l[1].trim()}</code>`, l[2] + '.']; })),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : ton navigateur a une mauvaise surprise de version.",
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
      cours: [
        { source: 'diapos 7-8',
          texte: 'Qui se souvient d’un utilisateur ? Dans le modèle OSI, c’est le rôle de la <b>couche session</b> : créer et gérer le dialogue entre deux applications, le maintenir, le reprendre s’il est interrompu. Exemple du cours : FTP, qui n’a pas de session à lui.',
          faire: 'Bascule entre les deux cas.',
          action: { bascule: ['Même adresse IP', 'Adresse IP changée'] },
          apres: ['FTP s’appuie sur les couches 3 et 4 (adresse IP, port) pour reconnaître l’utilisateur : même adresse, même session.',
            'Si l’adresse IP de l’utilisateur change pendant la session, FTP ne le reconnaît plus : il doit se <b>reconnecter</b>.'],
          scene: ftpEx,
          panneau: c => H.def('Couche session', 'crée et gère la communication entre deux applications ; maintient le dialogue ; redémarre les sessions interrompues.') + (c.fait ? H.def('FTP', 'reconnaît l’utilisateur par son adresse IP : si elle change, il faut se reconnecter.') : ''),
          panneauTitre: 'Le carnet' },
        { source: 'diapo 24',
          texte: 'Et HTTP ? Un client envoie deux requêtes de suite au même serveur.',
          faire: 'Envoie les deux requêtes.',
          action: { bouton: 'Envoyer' },
          apres: 'HTTP est <b>sans état</b> (stateless) : le serveur ne conserve <b>aucune information</b> sur les demandes passées. Chaque requête est traitée comme la première.',
          scene: sansEtatEx,
          panneau: c => c.fait ? H.def('Sans état', 'le serveur HTTP ne garde aucune information sur les requêtes passées des clients.') : H.vide('Envoie les deux requêtes.'),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : la réponse <code>200 OK</code> est arrivée. Le navigateur déchiffre le code HTML et met la page en forme dans sa fenêtre. Puis la connexion TCP se ferme.",
      q: { p: "Tu recharges la page une minute plus tard. Le serveur se souvient-il de ta première visite ?", colonne: true, o: [
        ["Oui, il garde l'historique de chaque client", false, "Non : il n'a rien noté. Chaque requête est traitée comme si c'était la première."],
        ['Non : HTTP est sans état (stateless)', true, "Le serveur ne conserve aucune information sur les requêtes passées. Pour se souvenir de toi, il faudra des cookies : niveau suivant."],
        ['Oui, tant que ton adresse IP ne change pas', false, "HTTP ne mémorise rien, même avec la même adresse IP."]] },
      scene(S, r) {
        urlCouleurs(S, false); page(S);
        if (r.repondu) S.bulle('web', 'Qui es-tu ?', { dy: -52 });
      } },
    { titre: 'Un espion sur le réseau',
      cours: [
        { source: 'diapo 25',
          texte: 'Un espion écoute le réseau. Le serveur renvoie la page à Firefox.',
          faire: 'Laisse passer la réponse du serveur.',
          action: { bouton: 'Envoyer la réponse' },
          apres: 'Les réponses du serveur, souvent des pages HTML, <b>ne sont pas chiffrées</b> : l’espion lit la page comme toi. Les messages HTTP voyagent en <b>texte clair</b>.',
          scene: espionRepEx,
          panneau: c => c.fait ? titre('Ce que l’espion lit') + msg(REP.slice(0, 2).concat([['<html> … Your time is now …', 'le corps, en clair']]), [0, 2]) : H.vide('Laisse passer la réponse.'),
          panneauTitre: 'Le carnet' },
        { source: 'diapo 25',
          texte: 'Même réponse, interceptée deux fois : en HTTP, puis en HTTPS.',
          faire: 'Bascule entre HTTP et HTTPS.',
          action: { bascule: ['HTTP', 'HTTPS'] },
          apres: ['En HTTP, la réponse se lit telle quelle.',
            '<b>HTTPS</b> (HTTP Secure) garde le même dialogue requête → réponse, mais le flux est <b>chiffré par TLS</b> (Transport Layer Security) avant de partir, et le site est authentifié. L’espion ne voit que du charabia.'],
          scene: httpsEx,
          panneau: c => H.table(['', 'HTTP', 'HTTPS'], [['Chiffré', 'non : texte clair', 'oui, par TLS'], ['Site authentifié', 'non', 'oui']]),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : l'espion, sur un Wi-Fi public, intercepte cette fois ta requête.",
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
        S.dessine(`${SANS_URL}<rect x="${NAV.x + 16}" y="${NAV.y + 28}" width="${NAV.w - 32}" height="22" fill="#fff"/>${cadenas(NAV.x + 30, NAV.y + 37)}<text x="${NAV.x + 44}" y="${NAV.y + 44}" font-size="13" fill="${VERT}" font-weight="700" ${MONO}>https://www.cisco.com/index.html</text>`);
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

/* ---- « Le cours » du niveau 2 : diapos 29-48 ; une carte posée dans le quartier visité ---- */
const CARTE2 = q => VOILE + carte2(q + 40, 64, 820, 312);
const lignesListe = (x, y, L, o = 'font-size="13" fill="#1b2440"') => L.map((l, j) => tg(l.startsWith('  ') ? x + 14 : x, y + j * 26, l.trim(), o)).join('');
const AVINC = [['Avantages', VERT, ['• simplifient la navigation et', '  le shopping en ligne', '• permettent au site de personnaliser', '  le contenu selon l’utilisateur']],
  ['Inconvénients', ROUGE, ['• peuvent servir à suivre ton', '  comportement de navigation', '• parfois perçus comme une atteinte à', '  la vie privée : ils collectent des infos', '  sur toi sans que tu le saches toujours']]];
function avantagesEx(S, c) {
  camera(S, QA);
  let h = CARTE2(QA) + titreSc(450, 98, 'Les cookies : de petits fichiers pour suivre et mémoriser')
    + txt(450, 122, 'tes actions ou tes préférences : ton panier, ta langue préférée, les pages visitées…', `font-size="13" fill="${GRIS}"`);
  AVINC.forEach(([t, col, L], i) => {
    const x = 70 + i * 390, vu = c.vus.has(i);
    h += case2('', x, 144, 370, 212, c.choix === i, col, txt(x + 185, 176, t, `font-size="16" font-weight="800" fill="${vu ? col : '#9aa6bd'}"`)
      + (vu ? lignesListe(x + 26, 210, L) : txt(x + 185, 262, '?', 'font-size="30" font-weight="800" fill="#c5cfe2"')));
  });
  S.dessine(`<g>${h}</g>`);
}
/* une petite scène « ton navigateur ↔ serveur eBay » sur une carte (l'histoire du cookie ebay 8734 du cours) */
const EB = { pc: [QA + 170, 170], srv: [QA + 640, 170] };
function ebayDecor(S, quand, fichier, base, ip = '') {
  S.dessine(`<g>${CARTE2(QA)}${tg(QA + 64, 96, quand, `font-size="14" font-weight="800" fill="${ORANGE}"`)}
    <path d="M${QA + 222} 170H${QA + 588}" stroke="#7c89a8" stroke-width="4" stroke-dasharray="9 8"/>
    <g transform="translate(${EB.pc[0]} ${EB.pc[1]})">${D.pc}</g>${txt(EB.pc[0], 222, 'ton navigateur', 'font-size="14" font-weight="800" fill="#1b2440"')}
    <g transform="translate(${EB.srv[0]} ${EB.srv[1]})">${D.serveur}</g>${txt(EB.srv[0], 218, 'Serveur eBay', 'font-size="14" font-weight="800" fill="#1b2440"')}
    ${ip ? tg(QA + 232, 200, ip, `font-size="13" font-weight="700" fill="${BLEU}" ${MONO}`) : ''}
    <rect x="${QA + 70}" y="246" width="250" height="110" rx="12" fill="#fdf2f8" stroke="${ROSE}" stroke-width="2"/>${tg(QA + 86, 270, 'fichier cookie (ton ordinateur)', `font-size="12.5" font-weight="800" fill="${ROSE}"`)}
    <rect x="${QA + 500}" y="246" width="340" height="110" rx="12" fill="#eef2f9" stroke="#3a4663" stroke-width="2"/>${tg(QA + 516, 270, 'base de données d’eBay (serveur)', 'font-size="12.5" font-weight="800" fill="#3a4663"')}</g>`);
  fichier.forEach((t, k) => S.dessine(puce(QA + 86, 300 + k * 30, t)));
  base.forEach((t, k) => S.dessine(puce(QA + 516, 300 + k * 30, t, '#3a4663', '#eef2f9')));
  const vide = x => S.dessine(tg(x, 305, 'vide', 'font-size="13" fill="#9aa6bd" font-style="italic"'));
  return { fic: fichier.length ? null : vide(QA + 86), base: base.length ? null : vide(QA + 516) };
}
async function ebayEx(S, c) {
  camera(S, QA);
  if (!c.anim && !c.fait) return void ebayDecor(S, 'Il y a un mois…', [], []);
  const v = ebayDecor(S, 'Il y a un mois…', [], c.anim ? [] : ['8734 : nouvel utilisateur']);
  if (c.anim) await envoi(S, lettre('GET'), [EB.pc, EB.srv], { dy: -40 });
  const b = S.dessine(D.bulle(EB.srv[0], 122, 'Inconnu ! Je crée l’ID 8734', { taille: 13 }));
  if (!c.anim) return;
  await S.apparait(b);
  v.base.remove(); await S.apparait(S.dessine(puce(QA + 516, 300, '8734 : nouvel utilisateur', '#3a4663', '#eef2f9')));
}
async function setCookieEx(S, c) {
  camera(S, QA);
  const base = ['8734 : nouvel utilisateur'];
  if (!c.anim && !c.fait) { ebayDecor(S, 'Il y a un mois…', [], base); return void S.jeton(lettre('Set-Cookie: 8734'), EB.srv, -40); }
  if (!c.anim) return void ebayDecor(S, 'Il y a un mois…', ['ebay 8734'], base);
  const v = ebayDecor(S, 'Il y a un mois…', [], base);
  await envoi(S, lettre('Set-Cookie: 8734'), [EB.srv, EB.pc], { dy: -40 });
  v.fic.remove();
  const g = S.jeton(puce(0, 0, 'ebay 8734'), [QA + 150, 236], 0);
  await S.voyage(g, [[QA + 150, 236], [QA + 86, 300]], { dy: 0, duree: 600, saut: 0 });
}
const docIcone = (x, y, c = VERT) => `<g transform="translate(${x} ${y})"><path d="M-18 -24h24l12 12v36h-36z" fill="#fff" stroke="${c}" stroke-width="2.5"/><path d="M6 -24v12h12" fill="none" stroke="${c}" stroke-width="2"/><path d="M-11 0h22M-11 8h22M-11 16h14" stroke="${c}" stroke-width="2"/></g>`;
const TAB36 = [['cookie_id', 'utilisateur', 'préférences'], ['abc123', 'user1', 'fr, dark mode'], ['def456', 'user2', 'fr, light mode']];
function cotesEx(S, c) {
  camera(S, QA);
  const vC = c.vus.has(0), vS = c.vus.has(1);
  let h = CARTE2(QA) + titreSc(450, 98, 'Qui garde quoi ? Exemple de la diapo 36')
    + case2('', 70, 124, 330, 232, c.choix === 0, VERT, txt(235, 154, 'Navigateur (client)', `font-size="15" font-weight="800" fill="${VERT}"`)
      + (vC ? docIcone(120, 236) + tg(160, 214, 'cookie.txt', 'font-size="13" font-weight="800" fill="#1b2440"') + tg(160, 242, 'www.example.com', `font-size="12.5" fill="#1b2440" ${MONO}`)
        + tg(160, 266, 'sessionId=abc123', `font-size="12.5" font-weight="700" fill="${VERT}" ${MONO}`) + txt(235, 326, 'un fichier, géré par le navigateur', `font-size="12.5" fill="${GRIS}"`) : txt(235, 250, '?', 'font-size="30" font-weight="800" fill="#c5cfe2"')))
    + case2('', 430, 124, 400, 232, c.choix === 1, VIOLET, txt(630, 154, 'Serveur (site Web)', `font-size="15" font-weight="800" fill="${VIOLET}"`)
      + (vS ? `<g transform="translate(480 236) scale(.7)">${BDD}</g>` + TAB36.map((l, j) => l.map((t, k) => tg([530, 618, 700][k], 206 + j * 30, t, `font-size="12.5" ${j ? 'fill="#1b2440"' : `font-weight="800" fill="${VIOLET}"`} ${k === 0 && j ? MONO : ''}`)).join('')).join('')
        + txt(630, 326, 'une base de données : ce que le site sait', `font-size="12.5" fill="${GRIS}"`) : txt(630, 250, '?', 'font-size="30" font-weight="800" fill="#c5cfe2"')));
  S.dessine(`<g>${h}</g>`);
}
const MSG36 = [['HTTP/1.1 200 OK', 'Set-Cookie: sessionId=abc123;', 'Path=/; Expires=Wed, 21 May 2025 10:00:00 GMT'], ['GET /page HTTP/1.1', 'Host: www.example.com', 'Cookie: sessionId=abc123']];
function enTetesEx(S, c) {
  camera(S, QA);
  let h = CARTE2(QA) + titreSc(450, 98, c.choix == null ? 'Deux lignes d’en-tête pour un cookie' : c.choix ? 'Requête : le client renvoie le cookie' : 'Réponse : le serveur pose le cookie')
    + `<g transform="translate(${QA + 120} 200)">${D.pc}</g>` + txt(QA + 120, 252, 'navigateur', 'font-size="13" font-weight="800" fill="#1b2440"')
    + `<g transform="translate(${QA + 780} 196)">${D.serveur}</g>` + txt(QA + 780, 244, 'www.example.com', `font-size="12.5" font-weight="700" fill="#1b2440" ${MONO}`);
  if (c.choix != null) {
    const rep = c.choix === 0, col = rep ? VIOLET : VERT;
    h += (rep ? D.fleche(QA + 720, 300, QA + 180, 300, { couleur: col, ep: 3 }) : D.fleche(QA + 180, 300, QA + 720, 300, { couleur: col, ep: 3 }))
      + txt(QA + 450, 330, rep ? 'du serveur vers le navigateur' : 'du navigateur vers le serveur', `font-size="13" font-weight="800" fill="${col}"`)
      + `<rect x="${QA + 196}" y="140" width="508" height="104" rx="10" fill="#f7f9fd" stroke="${col}" stroke-width="2"/>` + lignes2(QA + 214, 170, MSG36[c.choix], { pas: 28, hl: [rep ? 1 : 2], larg: 476, couleur: col });
  }
  S.dessine(`<g>${h}</g>`);
}
const FIC4 = [['ebay 8734', 'www.ebay.com', ['GET / HTTP/1.1', 'Host: www.ebay.com', 'Cookie: 8734']], ['example abc123', 'www.example.com', ['GET /page HTTP/1.1', 'Host: www.example.com', 'Cookie: sessionId=abc123']]];
function quelCookieEx(S, c) {
  camera(S, QA);
  let h = CARTE2(QA) + titreSc(450, 98, 'Ton fichier cookie contient deux cookies')
    + `<rect x="${QA + 70}" y="130" width="230" height="130" rx="12" fill="#fdf2f8" stroke="${ROSE}" stroke-width="2"/>` + tg(QA + 86, 154, 'fichier cookie', `font-size="12.5" font-weight="800" fill="${ROSE}"`);
  FIC4.forEach(([t], i) => {
    const on = c.choix === i;
    h += puce(QA + 86, 190 + i * 40, t, on ? VERT : '#be185d', on ? '#d9f5e3' : '#fdf2f8');
  });
  if (c.choix != null) {
    const [, host, L] = FIC4[c.choix];
    h += D.fleche(QA + 310, 200, QA + 400, 200, { couleur: VERT, ep: 3 }) + `<rect x="${QA + 410}" y="140" width="420" height="104" rx="10" fill="#f7f9fd" stroke="${VERT}" stroke-width="2"/>`
      + lignes2(QA + 428, 170, L, { pas: 28, hl: [2], larg: 390, couleur: VERT }) + txt(QA + 620, 290, `requête vers ${host}`, `font-size="13" font-weight="800" fill="${VERT}"`)
      + txt(QA + 450, 336, `l’autre cookie reste dans le fichier`, `font-size="13" fill="${GRIS}"`);
  }
  S.dessine(`<g>${h}</g>`);
}
async function ipEx(S, c) {
  camera(S, QA);
  const base = ['8734 : tes visites'], cafe = c.choix === 1;
  ebayDecor(S, c.choix == null ? 'Deux visites chez eBay' : cafe ? 'Une semaine plus tard, au café' : 'Chez toi', ['ebay 8734'], base, c.choix == null ? '' : cafe ? 'IP 10.20.30.40' : 'IP 192.168.1.20');
  if (c.choix == null) return;
  const g = S.jeton(lettre('Cookie: 8734'), EB.pc, -40);
  if (c.anim) await S.voyage(g, [EB.pc, EB.srv], { dy: -40, duree: 700 }); else S.poser(g, EB.srv, -40);
  g.remove();
  const b = S.dessine(D.bulle(EB.srv[0], 122, 'Re-bonjour, 8734 !', { taille: 13, couleur: VERT }));
  if (c.anim) await S.apparait(b);
}
const PIECES = [['k-rep', '1', 'Set-Cookie (réponse)', 'le serveur envoie une ligne d’en-tête dans sa réponse pour créer ou mettre à jour un cookie sur le navigateur.', BLEU],
  ['k-req', '2', 'Cookie (requête)', 'à chaque visite suivante, le navigateur renvoie le cookie au serveur, qui t’identifie et adapte sa réponse.', VERT],
  ['k-fic', '3', 'Fichier cookie', 'stocké sous forme de fichier sur ton système, et géré par ton navigateur.', ROSE],
  ['k-base', '4', 'Base de données côté serveur', 'le site y garde les informations associées aux cookies, pour suivre tes préférences ou ton comportement.', VIOLET]];
function piecesEx(S, c) {
  camera(S, QA);
  const vu = k => c.vus.has(k), num = (x, y, n, col) => `<circle cx="${x}" cy="${y}" r="11" fill="${col}"/>${txt(x, y + 4.5, n, 'font-size="13" font-weight="800" fill="#fff"')}`;
  let h = CARTE2(QA) + titreSc(450, 96, 'Les quatre pièces d’un cookie (diapo 36)')
    + `<g transform="translate(${QA + 330} 210)">${D.pc}</g>` + txt(QA + 330, 262, 'navigateur', 'font-size="13" font-weight="800" fill="#1b2440"')
    + `<g transform="translate(${QA + 570} 206)">${D.serveur}</g>` + txt(QA + 570, 254, 'serveur', 'font-size="13" font-weight="800" fill="#1b2440"')
    + D.fleche(QA + 540, 150, QA + 370, 150, { couleur: BLEU, ep: 2.5 }) + D.fleche(QA + 370, 290, QA + 540, 290, { couleur: VERT, ep: 2.5 });
  const [rep, req, fic, base] = PIECES;
  h += case2('k-rep', QA + 330, 112, 240, 28, vu('k-rep'), BLEU, txt(QA + 450, 131, 'Set-Cookie: sessionId=abc123', `font-size="12" font-weight="700" fill="${BLEU}" ${MONO}`)) + num(QA + 330, 112, '1', BLEU)
    + case2('k-req', QA + 330, 300, 240, 28, vu('k-req'), VERT, txt(QA + 450, 319, 'Cookie: sessionId=abc123', `font-size="12" font-weight="700" fill="${VERT}" ${MONO}`)) + num(QA + 330, 300, '2', VERT)
    + case2('k-fic', QA + 70, 150, 150, 130, vu('k-fic'), ROSE, docIcone(QA + 145, 200, ROSE) + txt(QA + 145, 252, 'cookie.txt', `font-size="13" font-weight="700" fill="#1b2440" ${MONO}`)) + num(QA + 70, 150, '3', ROSE)
    + case2('k-base', QA + 680, 150, 150, 130, vu('k-base'), VIOLET, `<g transform="translate(${QA + 755} 204) scale(.8)">${BDD}</g>` + txt(QA + 755, 256, 'base de données', 'font-size="13" font-weight="700" fill="#1b2440"')) + num(QA + 680, 150, '4', VIOLET);
  S.dessine(`<g>${h}</g>`);
}
/* quartier B : une page qui assemble deux serveurs (exemple inventé, le cas du cours est celui de la mission) */
const PG = { x: QB + 70, y: 100, w: 300, h: 250 }, SRV_A = [QB + 700, 140], SRV_B = [QB + 700, 290];
function pageDecor(S, video, cookiesVus = null) {
  const { x, y, w, h } = PG;
  return S.dessine(`<g>${CARTE2(QB)}<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#fff" stroke="#2b3553" stroke-width="2.5"/><rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="24" rx="9" fill="#e8edf6"/>
    ${tg(x + 14, y + 18, 'www.example.com', `font-size="12" font-weight="700" fill="#33415f" ${MONO}`)}
    <rect x="${x + 16}" y="${y + 40}" width="${w * .6}" height="12" rx="5" fill="#1b2440"/><rect x="${x + 16}" y="${y + 62}" width="${w - 32}" height="8" rx="4" fill="#d6deee"/><rect x="${x + 16}" y="${y + 78}" width="${w * .7}" height="8" rx="4" fill="#d6deee"/>
    <rect x="${x + 16}" y="${y + 100}" width="${w - 32}" height="104" rx="8" fill="${video ? '#1b2440' : '#f1f5f9'}" stroke="#a78bfa" stroke-width="2" stroke-dasharray="${video ? '0' : '6 5'}"/>
    ${video ? `<path d="M${x + w / 2 - 14} ${y + 134}v36l30-18z" fill="#fff"/>` + txt(x + w / 2, y + 196, 'vidéo de videos.example.net', 'font-size="11.5" fill="#cbd5e1"') : txt(x + w / 2, y + 156, 'ici : une vidéo hébergée ailleurs', 'font-size="12" fill="#7c879e"')}
    <rect x="${x + 16}" y="${y + 218}" width="${w * .5}" height="8" rx="4" fill="#d6deee"/>
    <g transform="translate(${SRV_A[0]} ${SRV_A[1]})">${D.serveur}</g>${txt(SRV_A[0], SRV_A[1] + 50, 'www.example.com', `font-size="13" font-weight="700" fill="#1b2440" ${MONO}`)}
    <g transform="translate(${SRV_B[0]} ${SRV_B[1]})">${D.serveur}</g>${txt(SRV_B[0], SRV_B[1] + 50, 'videos.example.net', `font-size="13" font-weight="700" fill="#1b2440" ${MONO}`)}</g>`);
}
const ETAPES_PG = ['Le navigateur contacte www.example.com et récupère le fichier HTML de base.', 'Il y trouve une référence vers une vidéo, hébergée chez videos.example.net.',
  'Il contacte videos.example.net pour télécharger la vidéo.', 'Il assemble tout et affiche la page complète.'];
async function pageEx(S, c) {
  camera(S, QB);
  if (!c.anim) return void pageDecor(S, c.fait);
  const g0 = pageDecor(S, false);
  const nav = [QB + 380, 200];
  await envoi(S, lettre('GET'), [nav, SRV_A], { dy: -20 });
  await envoi(S, lettre('HTML'), [SRV_A, nav], { dy: -20 });
  const b = S.dessine(D.bulle(PG.x + PG.w / 2, PG.y + 112, 'Une référence : la vidéo est ailleurs', { taille: 12.5, couleur: VIOLET }));
  await S.apparait(b); await S.pause(700); b.remove();
  await envoi(S, lettre('GET'), [nav, SRV_B], { dy: -20 });
  await envoi(S, lettre('vidéo'), [SRV_B, nav], { dy: -20 });
  g0.remove(); pageDecor(S, true);
}
function tiersEx(S, c) {
  camera(S, QB);
  pageDecor(S, true);
  if (c.choix == null) return;
  const interne = c.choix === 0, srv = interne ? SRV_A : SRV_B, col = interne ? '#b91c1c' : VIOLET;
  S.dessine(`<g>${D.fleche(srv[0] - 40, srv[1] + (interne ? 10 : -10), QB + 400, srv[1] + (interne ? 40 : -40), { couleur: col, ep: 3 })}`
    + `<g transform="translate(${QB + 540} ${srv[1] + (interne ? 52 : -52)})">${pilule('Set-Cookie', col, '#fff', 12)}</g>`
    + txt(QB + 450, 92, interne ? 'cookie interne : du site que tu as choisi de visiter' : 'cookie tiers : d’un site que tu n’as pas choisi de visiter', `font-size="13.5" font-weight="800" fill="${col}"`) + '</g>');
}
const REQ40 = [['l-get', 'HTTP GET', ''], ['l-ref', 'Referrer: NY Times Sports', 'l’URL d’où part la requête : la rubrique Sports du New York Times'], ['l-set', 'Set cookie: 7493', 'AdX pose son cookie et note la visite dans sa base']];
function referrerEx(S, c) {
  camera(S, QB);
  let h = CARTE2(QB) + tg(QB + 64, 96, 'Le 15/02, la pub de la page Sports', `font-size="14" font-weight="800" fill="${ORANGE}"`)
    + `<g transform="translate(${QB + 130} 200)">${D.pc}</g>` + txt(QB + 130, 252, 'ton navigateur', 'font-size="13" font-weight="800" fill="#1b2440"')
    + `<g transform="translate(${QB + 780} 196)">${D.serveur}</g>` + txt(QB + 780, 244, 'AdX.com', 'font-size="14" font-weight="800" fill="#1b2440"')
    + D.fleche(QB + 190, 150, QB + 730, 150, { couleur: BLEU, ep: 2.5 }) + D.fleche(QB + 730, 262, QB + 190, 262, { couleur: VIOLET, ep: 2.5 })
    + tg(QB + 250, 136, 'HTTP GET', `font-size="13" font-weight="700" fill="${BLEU}" ${MONO}`) + tg(QB + 250, 292, 'HTTP reply', `font-size="13" font-weight="700" fill="${VIOLET}" ${MONO}`);
  h += case2('l-ref', QB + 400, 166, 250, 30, c.vus.has('l-ref'), BLEU, txt(QB + 525, 186, 'Referrer: NY Times Sports', `font-size="12.5" font-weight="700" fill="${BLEU}" ${MONO}`))
    + case2('l-set', QB + 400, 222, 250, 30, c.vus.has('l-set'), VIOLET, txt(QB + 525, 242, 'Set cookie: 7493', `font-size="12.5" font-weight="700" fill="${VIOLET}" ${MONO}`));
  if (c.vus.has('l-set')) h += puce(QB + 560, 338, '7493 : NY Times sports, 2/15/22', '#6d28d9', '#f5f3ff') + tg(QB + 420, 343, 'base d’AdX :', `font-size="12.5" font-weight="700" fill="${VIOLET}"`);
  S.dessine(`<g>${h}</g>`);
}
const CHAMPS40 = [['f-id', '7493', 'le numéro du cookie : c’est toi, pour AdX'], ['f-site', 'NY Times sports', 'la page où tu as vu la pub (le Referrer)'], ['f-date', '2/15/22', 'la date de la visite (15/02/22)']];
function ligneAdxEx(S, c) {
  camera(S, QB);
  let h = CARTE2(QB) + titreSc(450, 98, 'Une ligne de la base de données d’AdX.com') + `<g transform="translate(${QB + 120} 196) scale(.9)">${BDD}</g>`;
  let x = QB + 190;
  CHAMPS40.forEach(([k, t, sens], i) => {
    const w = t.length * 9.6 + 28, vu = c.vus.has(k), col = [VIOLET, BLEU, ORANGE][i];
    h += case2(k, x, 172, w, 44, vu, col, txt(x + w / 2, 200, t, `font-size="16" font-weight="800" fill="${vu ? col : '#1b2440'}" ${MONO}`));
    if (vu) h += tg(QB + 190, 262 + i * 30, `<tspan font-weight="800" fill="${col}">${t}</tspan> : ${sens}`, 'font-size="13.5" fill="#1b2440"');
    x += w + 14;
  });
  S.dessine(`<g>${h}</g>`);
}
const velo = (x, y) => `<g transform="translate(${x} ${y})" fill="none" stroke="#0f766e" stroke-width="3"><circle cx="-16" cy="6" r="11"/><circle cx="16" cy="6" r="11"/><path d="M-16 6l9-16h16l7 16M-7 -10l9 16 7-16M-10 -14h8"/></g>`;
function cibleEx(S, c) {
  camera(S, QB);
  let h = CARTE2(QB) + tg(QB + 64, 96, 'La même page, deux visiteurs', `font-size="14" font-weight="800" fill="${ORANGE}"`)
    + `<rect x="${QB + 70}" y="120" width="300" height="230" rx="10" fill="#fff" stroke="#2b3553" stroke-width="2.5"/><rect x="${QB + 71}" y="121" width="298" height="24" rx="9" fill="#e8edf6"/>`
    + tg(QB + 84, 138, 'meteo.example.com', `font-size="12" font-weight="700" fill="#33415f" ${MONO}`) + `<rect x="${QB + 86}" y="160" width="180" height="12" rx="5" fill="#1b2440"/>`
    + `<rect x="${QB + 86}" y="190" width="268" height="90" rx="8" fill="#fff" stroke="#a78bfa" stroke-width="2"/>`
    + `<rect x="${QB + 520}" y="200" width="320" height="110" rx="12" fill="#f5f3ff" stroke="${VIOLET}" stroke-width="2"/>` + tg(QB + 536, 224, 'base d’AdX.com', `font-size="12.5" font-weight="800" fill="${VIOLET}"`)
    + `<g transform="translate(${QB + 680} 150) scale(.8)">${D.serveur}</g>` + txt(QB + 680, 116, 'AdX.com', 'font-size="13" font-weight="800" fill="#1b2440"');
  if (c.choix === 0) h += velo(QB + 140, 236) + tg(QB + 180, 232, 'Vélos à -20 % !', 'font-size="14" font-weight="800" fill="#0f766e"') + tg(QB + 180, 252, 'pub AdX', `font-size="11.5" fill="${GRIS}"`)
    + puce(QB + 536, 254, '5120 : velos.example.com', '#6d28d9', '#f5f3ff') + tg(QB + 86, 318, 'requête vers AdX : Cookie: 5120', `font-size="12" font-weight="700" fill="${VIOLET}" ${MONO}`);
  if (c.choix === 1) h += txt(QB + 220, 232, 'Pub au hasard', 'font-size="14" font-weight="800" fill="#7c879e"') + txt(QB + 220, 254, 'pub AdX', `font-size="11.5" fill="${GRIS}"`)
    + tg(QB + 536, 260, 'rien sur ce visiteur', 'font-size="13" fill="#9aa6bd" font-style="italic"') + tg(QB + 86, 318, 'requête vers AdX : aucun cookie AdX', `font-size="12" font-weight="700" fill="${GRIS}" ${MONO}`);
  S.dessine(`<g>${h}</g>`);
}
function rgpdEx(S, c) {
  camera(S, QB);
  let h = CARTE2(QB) + titreSc(450, 98, 'Le bandeau des cookies')
    + `<rect x="${QB + 90}" y="122" width="330" height="140" rx="12" fill="#fff" stroke="#2b3553" stroke-width="2.5"/>` + txt(QB + 255, 152, 'Ce site utilise des cookies.', 'font-size="14" font-weight="800" fill="#1b2440"')
    + txt(QB + 255, 176, 'Acceptez-vous les cookies non nécessaires ?', 'font-size="12.5" fill="#1b2440"')
    + `<rect x="${QB + 120}" y="200" width="120" height="36" rx="18" fill="${c.choix === 0 ? VERT : '#fff'}" stroke="${VERT}" stroke-width="2"/>` + txt(QB + 180, 223, 'Accepter', `font-size="13" font-weight="800" fill="${c.choix === 0 ? '#fff' : VERT}"`)
    + `<rect x="${QB + 270}" y="200" width="120" height="36" rx="18" fill="${c.choix === 1 ? ROUGE : '#fff'}" stroke="${ROUGE}" stroke-width="2"/>` + txt(QB + 330, 223, 'Refuser', `font-size="13" font-weight="800" fill="${c.choix === 1 ? '#fff' : ROUGE}"`)
    + `<rect x="${QB + 470}" y="122" width="360" height="200" rx="12" fill="#fdf2f8" stroke="${ROSE}" stroke-width="2"/>` + tg(QB + 486, 146, 'ton fichier cookie', `font-size="12.5" font-weight="800" fill="${ROSE}"`);
  if (c.choix != null) {
    h += puce(QB + 486, 180, 'panier : nécessaire au site', VERT, '#d9f5e3');
    if (c.choix === 0) h += puce(QB + 486, 216, 'AdX : cookie tiers (pub)', '#6d28d9', '#f5f3ff');
    else h += tg(QB + 486, 226, 'rien d’autre : pas de suivi', 'font-size="13" fill="#9aa6bd" font-style="italic"');
  }
  S.dessine(`<g>${h}</g>`);
}
/* quartier C */
const DELAIS = [['d-trait', 'Délai de traitement', ['temps pour traiter', 'la requête']], ['d-prop', 'Délai de propagation', ['temps de trajet des', 'données (distance)']],
  ['d-file', 'Délai de file d’attente', ['attente quand le', 'réseau est chargé']], ['d-trans', 'Délai de transmission', ['temps pour envoyer', 'tous les bits sur le lien']]];
function latenceEx(S, c) {
  camera(S, QC);
  let h = CARTE2(QC) + titreSc(QC + 450, 96, 'La latence : pourquoi une page met du temps à s’afficher')
    + `<path d="M${QC + 150} 160H${QC + 720}" stroke="#7c89a8" stroke-width="4"/>`
    + `<g transform="translate(${QC + 120} 160) scale(.8)">${D.pc}</g>` + txt(QC + 120, 206, 'client', 'font-size="13" font-weight="800" fill="#1b2440"')
    + `<g transform="translate(${QC + 290} 160) scale(.45)">${D.rt}</g>` + txt(QC + 290, 200, 'réseau local', 'font-size="12.5" font-weight="700" fill="#1b2440"')
    + `<g transform="translate(${QC + 490} 160) scale(.7)">${D.nuage}</g>` + txt(QC + 490, 165, 'Internet', 'font-size="13" font-weight="800" fill="#1b2440"')
    + `<g transform="translate(${QC + 760} 156) scale(.8)">${D.serveur}</g>` + txt(QC + 760, 204, 'serveur Web distant', 'font-size="12.5" font-weight="800" fill="#1b2440"');
  DELAIS.forEach(([k, t, d], i) => {
    const x = QC + 60 + i * 200, vu = c.vus.has(k);
    h += case2(k, x, 226, 186, 96, vu, ORANGE, txt(x + 93, 250, t, `font-size="12.5" font-weight="800" fill="${vu ? ORANGE : '#1b2440'}"`)
      + (vu ? d.map((l, j) => txt(x + 93, 276 + j * 20, l, 'font-size="12" fill="#1b2440"')).join('') : txt(x + 93, 286, 'clique', 'font-size="12" fill="#9aa6bd"')));
    if (i) h += txt(x - 7, 280, '+', `font-size="18" font-weight="800" fill="${ORANGE}"`);
  });
  if (c.fait) h += txt(QC + 450, 350, '= un temps de réponse total élevé : la page met longtemps à s’afficher', `font-size="13.5" font-weight="800" fill="${ROUGE}"`);
  S.dessine(`<g>${h}</g>`);
}
async function doubleRoleEx(S, c) {
  quartierC(S);
  if (c.choix == null) return void S.halo('proxy');
  const clients = c.choix === 0;
  if (clients) {
    S.halo('c1', 'c2');
    S.dessine(D.fleche(QC + 170, 140, QC + 400, 200, { couleur: BLEU, ep: 3 }) + D.fleche(QC + 400, 232, QC + 170, 292, { couleur: VERT, ep: 3 }));
    S.dessine(D.bulle(QC + 450, 150, 'Pour vous, je suis le serveur', { taille: 13, couleur: BLEU }));
  } else {
    S.halo('orig');
    S.dessine(D.fleche(QC + 500, 175, QC + 745, 175, { couleur: BLEU, ep: 3 }) + D.fleche(QC + 745, 250, QC + 500, 250, { couleur: VERT, ep: 3 }));
    S.dessine(D.bulle(QC + 450, 150, 'Pour toi, je suis un client', { taille: 13, couleur: VERT }));
  }
}
const AVANTAGES46 = [['temps de réponse plus court', 'le cache est plus proche des utilisateurs'], ['moins de trafic', 'sur le lien d’accès à Internet'], ['moins de charge', 'pour le serveur d’origine'], ['meilleure expérience', 'et utilisation plus efficace des ressources réseau']];
const CC = [['Expires', 'Expires: <date>', 'la copie est valable jusqu’à cette date'], ['max-age', 'Cache-Control: max-age=3600', 'garder la copie au plus 3600 s (1 h)'], ['no-cache', 'Cache-Control: no-cache', 'ne pas garder cet objet en cache']];
async function cacheControlEx(S, c) {
  quartierC(S);
  if (c.choix == null) { S.halo('orig'); return void S.jeton(lettre('logo.png'), 'orig', -55); }
  const [, entete, sens] = CC[c.choix], garde = c.choix < 2;
  const g = S.jeton(lettre('logo.png'), 'orig', -55);
  if (c.anim) await S.voyage(g, ['orig', 'proxy'], { dy: -55, duree: 700 }); else S.poser(g, 'proxy', -55);
  S.dessine(`<g transform="translate(${QC + 620} 300)">${pilule(entete, BLEU, '#fff', 12)}</g>` + txt(QC + 620, 336, sens, `font-size="13" font-weight="700" fill="${garde ? VERT : ROUGE}"`));
  if (garde) S.dessine(`<g transform="translate(${QC + 330} 300)"><path d="M-14 -18h20l9 9v27h-29z" fill="#fff" stroke="${VERT}" stroke-width="2.5"/>${txt(0, 34, 'copie gardée', `font-size="12.5" font-weight="700" fill="${VERT}"`)}</g>`);
  else S.dessine(`<g transform="translate(${QC + 330} 300)"><path d="M-14 -18h20l9 9v27h-29z" fill="#fff" stroke="${ROUGE}" stroke-width="2.5" stroke-dasharray="4 3"/><path d="M-18 -20l30 36M12 -20l-30 36" stroke="${ROUGE}" stroke-width="3"/>${txt(0, 34, 'pas de copie', `font-size="12.5" font-weight="700" fill="${ROUGE}"`)}</g>`);
}
async function getCondEx(S, c) {
  quartierC(S);
  S.dessine(`<g transform="translate(${QC + 330} 300)"><path d="M-14 -18h20l9 9v27h-29z" fill="#fff" stroke="${VERT}" stroke-width="2.5"/>${txt(0, 34, 'copie de logo.png', `font-size="12.5" font-weight="700" fill="${VERT}"`)}${txt(0, 52, 'du 10/02', `font-size="12.5" fill="${GRIS}"`)}</g>`);
  if (c.choix == null) { S.halo('orig'); return void S.jeton(lettre('If-Modified-Since: 10/02'), 'proxy', -55); }
  const modif = c.choix === 0;
  S.halo('orig');
  S.dessine(`<g transform="translate(${QC + 760} 300)">${pilule(modif ? 'modifié le 12/02' : 'pas modifié depuis le 10/02', modif ? ORANGE : GRIS, '#fff', 12)}</g>`);
  const g = S.jeton(lettre('If-Modified-Since: 10/02'), 'proxy', -55);
  if (c.anim) await S.voyage(g, ['proxy', 'orig'], { dy: -55, duree: 700 });
  g.remove();
  const r = S.jeton(modif ? lettre('200 OK + logo.png', VERT, '#d7f5e4') : lettre('304 Not Modified'), 'orig', -55);
  if (c.anim) await S.voyage(r, ['orig', 'proxy'], { dy: -55, duree: 700 }); else S.poser(r, 'proxy', -55);
}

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
      cours: [
        { source: 'diapo 35',
          texte: 'Avant Amazon, regardons ce qu’est un cookie, et ce qu’on en pense.',
          faire: 'Bascule entre avantages et inconvénients.',
          action: { bascule: ['Avantages', 'Inconvénients'] },
          apres: ['Les cookies simplifient la navigation et le shopping en ligne, et permettent aux sites de personnaliser le contenu selon l’utilisateur.',
            'Mais ils peuvent servir à suivre ton comportement de navigation sur Internet : on les voit parfois comme une atteinte à la vie privée, car ils collectent des informations sur toi sans que tu en aies toujours conscience.'],
          scene: avantagesEx,
          panneau: c => defs2('Les cookies', [['Définition', 'petits fichiers que les sites Web utilisent pour suivre et mémoriser les actions ou préférences d’un utilisateur.']].concat(ordreVus(c).map(i => [AVINC[i][0], AVINC[i][2].join(' ').replace(/ {2,}/g, ' ')]))),
          panneauTitre: 'Le carnet' },
        { source: 'diapos 36-37',
          texte: 'Ton cookie eBay, <code>ebay 8734</code>, est né un jour. Il y a un mois, ton navigateur est allé sur eBay pour la première fois.',
          faire: 'Envoie la toute première requête vers eBay.',
          action: { bouton: 'Première visite chez eBay' },
          apres: 'La requête n’a aucun cookie eBay. Le serveur eBay ne te connaît pas : il <b>crée un identifiant</b>, 8734, et une <b>entrée</b> à ce numéro dans sa <b>base de données</b> (backend). Tout ce qu’il apprendra sur toi sera rangé sous 8734.',
          scene: ebayEx,
          panneau: c => titre('Base de données d’eBay') + (c.fait ? H.table(['Identifiant', 'Ce qu’eBay sait'], [['8734', 'nouvel utilisateur']], { nouv: 0 }) : H.vide('vide')),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : ta première requête part vers Amazon. Elle ne contient aucun cookie Amazon : tu n'en as pas encore.",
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
      cours: [
        { source: 'diapos 32 et 36',
          texte: 'Suite de la première visite chez eBay : le serveur répond, avec une ligne d’en-tête en plus.',
          faire: 'Laisse passer la réponse d’eBay.',
          action: { bouton: 'Répondre' },
          apres: 'L’en-tête <code>Set-Cookie</code> envoie le cookie au navigateur ; il sera renvoyé au serveur dans les requêtes suivantes. Le navigateur range « ebay 8734 » dans le <b>fichier cookie</b>, sur ton ordinateur.',
          scene: setCookieEx,
          panneau: c => titre('Fichier cookie (ton ordinateur)') + (c.fait ? cookies(['ebay 8734'], 0) : H.vide('vide')) + titre('Base de données d’eBay') + H.table(['Identifiant', 'Ce qu’eBay sait'], [['8734', 'nouvel utilisateur']]),
          panneauTitre: 'Le carnet' },
        { source: 'diapo 36',
          texte: 'Un cookie, c’est donc deux mémoires, de chaque côté. Exemple de la diapo 36 : un cookie <code>sessionId=abc123</code>.',
          faire: 'Bascule entre le côté client et le côté serveur.',
          action: { bascule: ['Côté client', 'Côté serveur'] },
          apres: ['Le cookie est stocké sous forme de <b>fichier</b> sur le système de l’utilisateur, et <b>géré par son navigateur</b>.',
            'Le site Web garde dans une <b>base de données</b> les informations associées aux cookies, pour suivre les préférences ou le comportement de chaque utilisateur. Le cookie n’est qu’un numéro ; le reste est chez le serveur.'],
          scene: cotesEx,
          panneau: c => defs2('Deux mémoires', ordreVus(c).map(i => [['Fichier cookie', 'chez le client, géré par le navigateur.'], ['Base de données', 'chez le serveur : ce qu’il sait de chaque numéro.']][i])),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : Amazon répond, avec la ligne d'en-tête <code>Set-Cookie: 1678</code>.",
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
      cours: [
        { source: 'diapos 29, 32 et 36',
          texte: 'Deux lignes d’en-tête se ressemblent : <code>Set-Cookie</code> et <code>Cookie</code>. Exemple de la diapo 36.',
          faire: 'Bascule entre la réponse et la requête.',
          action: { bascule: ['Réponse du serveur', 'Requête du client'] },
          apres: ['<code>Set-Cookie</code> est dans une <b>réponse</b>, du serveur vers le navigateur : il crée ou met à jour le cookie (<code>Path</code> : les pages concernées, <code>Expires</code> : la date limite).',
            '<code>Cookie</code> est dans une <b>requête</b>, du navigateur vers le serveur : il transmet des paramètres que le serveur a attribués au client.'],
          scene: enTetesEx,
          panneau: c => H.table(['En-tête', 'Dans', 'Sens'], ordreVus(c).map(i => [['<code>Set-Cookie</code>', 'la réponse', 'serveur → navigateur'], ['<code>Cookie</code>', 'la requête', 'navigateur → serveur']][i])),
          panneauTitre: 'Le carnet' },
        { source: 'diapo 37',
          texte: 'Ton fichier cookie contient plusieurs cookies, de sites différents. Lequel part dans une requête ?',
          faire: 'Bascule entre les deux sites visités.',
          action: { bascule: ['Vers www.ebay.com', 'Vers www.example.com'] },
          apres: ['Vers eBay, le navigateur envoie <code>Cookie: 8734</code>, le cookie d’eBay, et seulement lui.',
            'Vers www.example.com, il envoie le cookie de ce site, <code>sessionId=abc123</code>. Chaque site ne reçoit que <b>ses propres</b> cookies.'],
          scene: quelCookieEx,
          panneau: c => titre('Qui reçoit quoi') + H.table(['Requête vers', 'Ligne envoyée'], ordreVus(c).map(i => [FIC4[i][1], `<code>${FIC4[i][2][2]}</code>`])),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : tu ajoutes un livre à ton panier, une nouvelle requête part vers Amazon.",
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
      cours: [
        { source: 'diapos 8 et 37',
          texte: 'FTP reconnaît l’utilisateur à son adresse IP (niveau 1). Et un site qui utilise des cookies ? Deux visites chez eBay, depuis deux réseaux.',
          faire: 'Bascule entre les deux visites.',
          action: { bascule: ['Chez toi', 'Au café'] },
          apres: ['Chez toi, la requête porte <code>Cookie: 8734</code> : eBay retrouve ton entrée.',
            'Au café, l’adresse IP a changé, pas le fichier cookie : la requête porte toujours <code>Cookie: 8734</code>. Le cookie voyage <b>dans la requête HTTP</b> ; il ne dépend pas du réseau.'],
          scene: ipEx,
          panneau: c => H.table(['', 'Adresse IP', 'eBay te reconnaît ?'], ordreVus(c).map(i => [['Chez toi', '192.168.1.20', 'oui : Cookie: 8734'], ['Au café', '10.20.30.40', 'oui : Cookie: 8734']][i])),
          panneauTitre: 'Le carnet' },
        { source: 'diapo 36',
          texte: 'HTTP reste sans état. Le souvenir tient en quatre pièces.',
          faire: 'Clique sur les quatre pièces.',
          action: { clic: PIECES.map(x => x[0]) },
          apres: 'Le serveur pose le cookie (1), le navigateur le garde dans son fichier (3) et le renvoie dans chaque requête (2) ; le serveur retrouve l’entrée dans sa base (4). Le serveur ne se souvient de rien : c’est le cookie qui lui rappelle qui tu es.',
          scene: piecesEx,
          panneau: c => defs2('Les quatre pièces', vusDe(c, PIECES.map(x => x[0])).map(k => { const x = PIECES.find(y => y[0] === k); return [`${x[1]}. ${x[2]}`, x[3]]; })),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : tu reviens sur Amazon une semaine plus tard, depuis le Wi-Fi d'un café. Nouveau réseau, nouvelle adresse IP.",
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
      cours: [
        { source: 'diapo 38',
          texte: 'Une page Web peut assembler des éléments venus de plusieurs serveurs. Exemple : une page de www.example.com qui contient une vidéo.',
          faire: 'Charge la page.',
          action: { bouton: 'Charger la page' },
          apres: 'Le navigateur récupère d’abord le fichier HTML de base, y trouve une <b>référence</b> vers un élément hébergé ailleurs, <b>contacte ce deuxième serveur</b> pour le télécharger, puis assemble tout et affiche la page.',
          scene: pageEx,
          panneau: c => titre('Ce que fait le navigateur') + (c.fait ? `<ol class="m2-journal">${ETAPES_PG.map(e => `<li>${e}</li>`).join('')}</ol>` : H.vide('Charge la page.')),
          panneauTitre: 'Le carnet' },
        { source: 'diapo 40',
          texte: 'Deux serveurs ont répondu : chacun peut poser son cookie. Ils n’ont pas le même nom.',
          faire: 'Bascule entre les deux cookies.',
          action: { bascule: ['Cookie interne (first party)', 'Cookie tiers (third party)'] },
          apres: ['Cookie <b>interne</b> (first party) : il vient du site que tu as choisi de visiter, celui qui fournit le fichier HTML principal. Ici, www.example.com.',
            'Cookie <b>tiers</b> (third party) : il vient d’un site que tu n’as pas choisi de visiter. Ici, videos.example.net.'],
          scene: tiersEx,
          panneau: c => defs2('Deux sortes de cookies', ordreVus(c).map(i => [['Interne (first party)', 'du site choisi, qui fournit le HTML principal.'], ['Tiers (third party)', 'd’un site que tu n’as pas choisi de visiter.']][i])),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission, dans un nouveau quartier : le 15/02, tu ouvres la rubrique Sports de <b>nytimes.com</b>. Au milieu, une publicité est hébergée chez <b>AdX.com</b>, une régie publicitaire.",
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
      cours: [
        { source: 'diapos 29 et 40',
          texte: 'Retour au 15/02, sur la page Sports du New York Times. Regarde de près la requête envoyée à AdX.com, et sa réponse.',
          faire: 'Clique sur les deux lignes encadrées.',
          action: { clic: ['l-ref', 'l-set'] },
          apres: 'L’en-tête <b>Referer</b> donne l’URL de la page d’où part la requête (diapo 29 ; les diapos 40-42 l’écrivent « Referrer »). AdX sait donc sur quelle page tu as vu sa pub, et range cela sous ton numéro de cookie.',
          scene: referrerEx,
          panneau: c => defs2('Requête vers AdX.com', vusDe(c, ['l-ref', 'l-set']).map(k => { const x = REQ40.find(y => y[0] === k); return [`<code>${x[1]}</code>`, x[2] + '.']; })),
          panneauTitre: 'Le carnet' },
        { source: 'diapo 40',
          texte: 'AdX garde une ligne par visite.',
          faire: 'Clique sur les trois morceaux de la ligne.',
          action: { clic: CHAMPS40.map(x => x[0]) },
          apres: 'Numéro de cookie, page d’origine, date : AdX garde ainsi l’historique de chaque numéro de cookie.',
          scene: ligneAdxEx,
          panneau: c => H.table(['Morceau', 'Sens'], vusDe(c, CHAMPS40.map(x => x[0])).map(k => { const x = CHAMPS40.find(y => y[0] === k); return [`<code>${x[1]}</code>`, x[2]]; })),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : le lendemain, 16/02, tu visites <b>socks.com</b>, un site de chaussettes. Lui aussi affiche des pubs AdX.",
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
      cours: [
        { source: 'diapo 41',
          texte: 'Une autre page, qui affiche elle aussi des pubs AdX. Deux personnes l’ouvrent.',
          faire: 'Bascule entre les deux visiteurs.',
          action: { bascule: ['Visiteur 5120', 'Visiteur sans cookie AdX'] },
          apres: ['Son navigateur renvoie <code>Cookie: 5120</code> à AdX. AdX lit l’historique noté sous 5120 (un site de vélos) et renvoie une pub de vélos : une <b>pub ciblée</b>.',
            'Sans cookie AdX, aucun historique : AdX ne sait rien de ce visiteur, la pub n’est pas ciblée.'],
          scene: cibleEx,
          panneau: c => defs2('AdX.com', [['Suit', 'ta navigation sur tous les sites qui affichent des pubs AdX.'], ['Cible', 'ses pubs selon ton historique de navigation.']]),
          panneauTitre: 'Le carnet' },
        { source: 'diapo 43',
          texte: 'Le <b>RGPD</b> (Règlement général sur la protection des données, mai 2018), considérant 30 : les identifiants en ligne, comme les adresses IP ou les identifiants de cookies, laissent des traces qui permettent de créer des profils des personnes et de les identifier.',
          faire: 'Clique Accepter, puis Refuser.',
          action: { bascule: ['Accepter', 'Refuser'] },
          apres: ['Quand un cookie permet d’identifier une personne, c’est une <b>donnée personnelle</b>, protégée par le RGPD. Ici tu as donné ton <b>consentement explicite</b> : les cookies non nécessaires sont activés.',
            'Sans ton consentement, seuls les cookies <b>strictement nécessaires</b> au fonctionnement du site sont activés. L’utilisateur garde le contrôle.'],
          scene: rgpdEx,
          panneau: c => H.def('RGPD', 'un cookie qui identifie une personne est une donnée personnelle ; les cookies non strictement nécessaires exigent ton consentement explicite.'),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : le 17/02, tu lis la rubrique Arts du New York Times. Une pub de chaussettes apparaît !",
      q: { p: "Pourquoi cette pub de chaussettes ?", colonne: true, o: [
        ['AdX relie tes visites grâce au même cookie 7493', true, "Le cookie tiers suit ta navigation sur tous les sites qui affichent des pubs AdX. AdX cible ses pubs selon ton historique. (La diapo 42 date cette visite « 2/15/22 » : c'est une erreur, la rubrique Arts est lue le 2/17/22.)"],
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
      cours: [
        { source: 'diapo 44',
          texte: 'Pourquoi un cache ? Parce qu’une page lointaine met du temps à arriver : c’est la <b>latence</b>.',
          faire: 'Clique sur les quatre délais.',
          action: { clic: DELAIS.map(x => x[0]) },
          apres: 'Quatre délais s’additionnent : traitement, propagation, file d’attente, transmission. Au total, un temps de réponse élevé.',
          scene: latenceEx,
          panneau: c => defs2('Les délais', vusDe(c, DELAIS.map(x => x[0])).map(k => { const x = DELAIS.find(y => y[0] === k); return [x[1], x[2].join(' ') + '.']; })),
          panneauTitre: 'Le carnet' },
        { source: 'diapo 46',
          texte: 'Le cache Web est entre les clients et le serveur d’origine. Il joue un double rôle.',
          faire: 'Bascule entre les deux points de vue.',
          action: { bascule: ['Face aux clients', 'Face au serveur d’origine'] },
          apres: ['Vis-à-vis des clients, le cache agit comme un <b>serveur</b> : ils lui envoient leurs requêtes, il leur répond.',
            'Vis-à-vis du serveur d’origine, le cache agit comme un <b>client</b> : il lui demande les objets qu’il n’a pas.'],
          scene: doubleRoleEx,
          panneau: c => titre('Avantages du cache Web') + H.table(null, AVANTAGES46.map(([a, b]) => [`<b>${a}</b>`, b])),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : juste après, client 2 demande le même objet.",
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
      cours: [
        { source: 'diapos 32 et 46',
          texte: 'Le serveur d’origine peut dire au cache combien de temps garder un objet. Exemple : une image, <code>logo.png</code>.',
          faire: 'Bascule entre les trois en-têtes.',
          action: { bascule: ['Expires', 'max-age', 'no-cache'] },
          apres: ['<code>Expires</code> donne la durée de validité du contenu : on peut utiliser la copie en cache jusqu’à cette date.',
            '<code>Cache-Control: max-age=&lt;secondes&gt;</code> : la durée maximale pendant laquelle l’objet peut rester dans le cache. Ici 3600 s, une heure.',
            '<code>Cache-Control: no-cache</code> : l’objet ne doit pas être mis en cache.'],
          scene: cacheControlEx,
          panneau: c => H.table(['En-tête', 'Règle'], ordreVus(c).map(i => [`<code>${H.esc(CC[i][1])}</code>`, CC[i][2]])),
          panneauTitre: 'Le carnet' },
        { source: 'diapos 47-48',
          texte: 'Problème : la copie du cache peut être <b>obsolète</b>, si l’original a été modifié depuis. Pour vérifier, le cache envoie un <b>GET conditionnel</b>, avec l’en-tête <code>If-Modified-Since: &lt;date de sa copie&gt;</code>. Le cache a une copie de logo.png du 10/02.',
          faire: 'Bascule entre les deux cas.',
          action: { bascule: ['logo.png modifié depuis', 'logo.png pas modifié'] },
          apres: ['L’original a été modifié après la date : le serveur répond <code>HTTP/1.0 200 OK</code> avec la nouvelle version de l’objet.',
            'L’original n’a pas changé depuis la date : le serveur répond <code>HTTP/1.0 304 Not Modified</code>, <b>sans</b> l’objet. La copie du cache est à jour.'],
          scene: getCondEx,
          panneau: c => titre('GET conditionnel') + msg([['GET /logo.png HTTP/1.1', ''], ['If-Modified-Since: 10/02', 'date de la copie']], [1]) + H.table(['Objet', 'Réponse'], ordreVus(c).map(i => [['modifié après', '<code>200 OK</code> + l’objet'], ['pas modifié', '<code>304 Not Modified</code>, sans objet']][i])),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : depuis, le serveur d'origine a peut-être modifié l'objet. Le cache envoie un <b>GET conditionnel</b>, avec <code>If-Modified-Since: &lt;date de sa copie&gt;</code>.",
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

/* ---- « Le cours » du niveau 3 : l'exemple des diapos 51-52 (PC1 cherche harvard.edu = 192.0.66.20) sur une carte
   qui cache le décor ; arbre racine → edu (TLD), tables à la manière de la diapo 56 ---- */
const HV = { pc: [100, 368], fh: [300, 222], root: [610, 82], edu: [610, 232], host: [610, 368] };
const HVM = { pc: [120, 306], fh: [300, 160], root: [505, 82], edu: [505, 232] };
const TAB_HV = { root: ['.com – IP1', '.edu – IP2', '.net – IP3'], edu: ['.harvard – 192.0.66.20', '…'] };
const LAB3 = 'font-size="14" font-weight="800" fill="#1b2440"';
const tableHV = (k, hl = -1) => { const L = TAB_HV[k], [x, y] = HV[k], h = L.length * 18 + 6, y0 = y - h / 2 - 6;
  return `<rect x="665" y="${y0}" width="210" height="${h}" rx="4" fill="#eef2f9" stroke="#c5cfe2"/>` + L.map((l, j) => (j === hl ? `<rect x="667" y="${y0 + 4 + j * 18}" width="206" height="18" rx="3" fill="#fff1b8"/>` : '')
    + tg(672, y0 + 17 + j * 18, l, `font-size="11.5" fill="#1b2440" ${j === hl ? 'font-weight="800"' : ''} ${MONO}`)).join(''); };
/* o : titre, halo [clés], cacheFH, cachePC (listes), arbre (seulement l'arbre), hl {root: i, edu: i} */
function hvDecor(S, o = {}) {
  const halo = o.halo || [], hl = o.hl || {};
  let h = VOILE_TOUT + carte2(14, 10, 872, 440) + tg(34, 40, o.titre || 'Exemple du cours : PC1 cherche harvard.edu', 'font-size="15" font-weight="800" fill="#1b2440"');
  h += `<g stroke="#3f6fb5" stroke-width="3.5" stroke-dasharray="8 7" fill="none">${o.arbre ? '' : `<path d="M${HV.pc[0]} ${HV.pc[1]}L${HV.fh[0]} ${HV.fh[1]}M${HV.fh[0]} ${HV.fh[1]}L${HV.root[0]} ${HV.root[1]}"/>`}<path d="M${HV.root[0]} ${HV.root[1]}V${HV.host[1]}"/></g>`;
  halo.forEach(k => { h += `<ellipse cx="${HV[k][0]}" cy="${HV[k][1] + 2}" rx="54" ry="44" fill="#ffd84d" opacity=".55"/>`; });
  if (!o.arbre) {
    h += `<g transform="translate(${HV.pc[0]} ${HV.pc[1]})">${D.pc}</g>` + txt(HV.pc[0], HV.pc[1] + 50, 'PC1', LAB3) + txt(HV.pc[0], HV.pc[1] + 67, '172.128.1.33', `font-size="12" fill="${GRIS}" ${MONO}`)
      + `<g transform="translate(${HV.fh[0]} ${HV.fh[1]})">${D.serveur}</g>` + txt(HV.fh[0], HV.fh[1] + 48, 'Résolveur (FHDNS)', LAB3);
    if (o.cacheFH) h += `<rect x="200" y="286" width="200" height="${26 + o.cacheFH.length * 20}" rx="6" fill="#f7f9fd" stroke="#c5cfe2"/>` + tg(210, 304, 'cache du résolveur', `font-size="11.5" font-weight="800" fill="${GRIS}"`)
      + (o.cacheFH.length ? o.cacheFH.map((l, j) => tg(210, 324 + j * 20, l, `font-size="11.5" fill="#1b2440" ${MONO}`)).join('') : '');
    if (o.cachePC) h += `<rect x="168" y="392" width="196" height="${26 + Math.max(1, o.cachePC.length) * 20}" rx="6" fill="#f7f9fd" stroke="#c5cfe2"/>` + tg(178, 410, 'cache local de PC1', `font-size="11.5" font-weight="800" fill="${GRIS}"`)
      + (o.cachePC.length ? o.cachePC.map((l, j) => tg(178, 430 + j * 20, l, `font-size="11.5" fill="#1b2440" ${MONO}`)).join('') : tg(178, 430, 'vide', 'font-size="11.5" fill="#9aa6bd" font-style="italic"'));
  }
  h += `<g transform="translate(${HV.root[0]} ${HV.root[1]})">${D.serveur}</g>` + txt(HV.root[0], HV.root[1] + 48, 'Racine « . »', LAB3) + tableHV('root', hl.root ?? -1)
    + `<g transform="translate(${HV.edu[0]} ${HV.edu[1]})">${D.serveur}</g>` + txt(HV.edu[0], HV.edu[1] + 48, 'edu (TLD)', LAB3) + tableHV('edu', hl.edu ?? -1)
    + `<g transform="translate(${HV.host[0]} ${HV.host[1]})">${D.serveur.replace('#3a4663', '#1f6b52')}</g>` + txt(HV.host[0], HV.host[1] + 48, 'harvard (serveur Web)', LAB3) + txt(HV.host[0], HV.host[1] + 65, '192.0.66.20', `font-size="12" fill="${GRIS}" ${MONO}`);
  S.dessine(`<g>${h}</g>`);
}
const pillDNS = (S, t, at, rep) => S.jeton(rep ? R(t) : Q(t), at, 0);
async function vol(S, t, de, vers, rep, garder = false) { return envoi(S, rep ? R(t) : Q(t), [de, vers], { dy: 0, duree: 800, saut: 20, garder }); }
/* étape 2 */
const NOEUDS = [['n-root', 'root', 'Racine « . »', '13 serveurs racines, gérés par l’autorité centrale (IANA)', 148],
  ['n-edu', 'edu', 'edu, serveur de premier niveau (TLD)', 'géré lui aussi par l’autorité centrale', 298], ['n-host', 'host', 'harvard', 'la machine qui héberge le site : pas un serveur DNS', 0]];
function arbreEx(S, c) {
  hvDecor(S, { arbre: true, titre: 'L’arbre du DNS, sur l’exemple harvard.edu', halo: NOEUDS.filter(n => c.vus.has(n[0])).map(n => n[1]) });
  let h = '';
  NOEUDS.forEach(([k, n, , role, y]) => {
    const [x, yy] = HV[n];
    h += `<g data-k="${k}"><rect class="cadre" x="${x - 40}" y="${yy - 46}" width="80" height="82" rx="10" fill="#fff" fill-opacity="0" stroke="#2554c7" stroke-width="0"/></g>`;
    if (c.vus.has(k)) h += n === 'host' ? tg(300, 362, role.split(' : ')[0] + ' :', `font-size="13" font-weight="700" fill="${VERT}"`) + tg(300, 381, role.split(' : ')[1], `font-size="13" font-weight="700" fill="${VERT}"`)
      : txt(x, y, role, `font-size="12.5" font-weight="700" fill="${BLEU}" ${LISIBLE2}`);
  });
  if (c.fait) h += tg(40, 110, 'Relation parent-enfant :', 'font-size="14" font-weight="800" fill="#1b2440"') + tg(40, 134, 'chaque serveur ne sait joindre', 'font-size="13.5" fill="#1b2440"')
    + tg(40, 154, 'que les serveurs juste en dessous', 'font-size="13.5" fill="#1b2440"') + tg(40, 174, 'de lui (sa table, en gris).', 'font-size="13.5" fill="#1b2440"');
  S.dessine(`<g>${h}</g>`);
}
const PARTS_N = [['p-host', 'harvard', 'host', VERT, 'la machine du site'], ['p-edu', '.edu', 'edu', BLEU, 'le TLD'], ['p-racine', '.', 'root', ROUGE, 'la racine']];
function nomEnversEx(S, c) {
  hvDecor(S, { arbre: true, titre: 'Lire le nom complet : harvard.edu.', halo: PARTS_N.filter(p => c.vus.has(p[0])).map(p => p[2]) });
  let h = '', x = 60;
  PARTS_N.forEach(([k, t, n, col, role]) => {
    const w = t.length * 14.5 + 16, vu = c.vus.has(k), [nx, ny] = HV[n];
    h += case2(k, x, 168, w, 46, vu, col, tg(x + 8, 200, t, `font-size="24" font-weight="800" fill="${vu ? col : '#1b2440'}" ${MONO}`));
    if (vu) h += `<path d="M${x + w / 2} 214Q${x + w / 2 + 120} ${ny} ${nx - 46} ${ny}" fill="none" stroke="${col}" stroke-width="2" stroke-dasharray="5 5"/>` + txt(x + w / 2, 236, role, `font-size="12.5" font-weight="800" fill="${col}"`);
    x += w + 6;
  });
  if (c.fait) h += D.fleche(300, 128, 70, 128, { couleur: GRIS, ep: 2.5, pointille: true }) + txt(185, 116, 'on lit de droite à gauche', `font-size="13" font-weight="700" fill="${GRIS}"`);
  S.dessine(`<g>${h}</g>`);
}
/* étape 3 */
async function cacheLocalEx(S, c) {
  const deja = c.choix === 0;
  hvDecor(S, { cachePC: c.choix == null ? [] : deja ? ['harvard.edu – 192.0.66.20'] : [], halo: c.choix == null ? ['pc'] : deja ? ['pc'] : ['fh'] });
  if (c.choix == null) return void pillDNS(S, 'harvard.edu ?', HVM.pc, false);
  if (deja) return void S.dessine(D.bulle(HV.pc[0] + 40, HV.pc[1] - 44, 'Déjà en cache : 192.0.66.20', { taille: 12.5, couleur: VERT }));
  if (c.anim) await vol(S, 'harvard.edu ?', HVM.pc, HVM.fh, false, true); else pillDNS(S, 'harvard.edu ?', HVM.fh, false);
}
const CFG3 = [['À la main', 'Serveur DNS préféré :', '10.8.33.105'], ['Par DHCP', 'Obtenir l’adresse du serveur DNS automatiquement', '10.8.33.105'], ['Le vérifier', '', '']];
function configDnsEx(S, c) {
  let h = VOILE_TOUT + carte2(14, 10, 872, 440) + tg(34, 40, 'Comment PC1 connaît-il l’adresse de son résolveur ?', 'font-size="15" font-weight="800" fill="#1b2440"')
    + `<g transform="translate(110 170)">${D.pc}</g>` + txt(110, 220, 'PC1', LAB3);
  if (c.choix === 0) h += `<rect x="190" y="110" width="400" height="130" rx="10" fill="#fff" stroke="#2b3553" stroke-width="2"/><rect x="191" y="111" width="398" height="24" rx="9" fill="#e8edf6"/>`
    + tg(204, 128, 'Paramètres réseau', 'font-size="12" font-weight="700" fill="#33415f"') + tg(210, 170, 'Serveur DNS préféré :', 'font-size="13.5" fill="#1b2440"')
    + `<rect x="370" y="152" width="180" height="28" rx="5" fill="#fff" stroke="${BLEU}" stroke-width="2"/>` + tg(380, 171, '10.8.33.105', `font-size="14" font-weight="700" fill="${BLEU}" ${MONO}`)
    + tg(210, 215, 'saisi par l’utilisateur (configuration statique)', `font-size="12.5" fill="${GRIS}"`);
  if (c.choix === 1) h += `<g transform="translate(520 170)">${D.serveur}</g>` + txt(520, 218, 'serveur DHCP', LAB3)
    + D.fleche(480, 150, 160, 150, { couleur: VERT, ep: 3 }) + `<g transform="translate(320 128)">${pilule('serveur DNS = 10.8.33.105', VERT, '#fff', 12.5)}</g>`
    + tg(170, 196, 'adresse obtenue automatiquement (dynamique)', `font-size="12.5" fill="${GRIS}"`);
  if (c.choix === 2) {
    h += `<rect x="190" y="96" width="660" height="176" rx="10" fill="#1b2440"/>` + lignes2(208, 124, ['$ grep "nameserver" /etc/resolv.conf', 'nameserver 10.8.33.105', '', 'C:\\WINDOWS\\system32> ipconfig /all', '   Serveurs DNS. . . . . . . . . . : 10.8.33.105'], { pas: 28 }).replace(/fill="#1b2440"/g, 'fill="#e2e8f0"').replace(/↵ \(ligne vide\)/, '');
    h += tg(208, 300, 'Kali Linux, puis Windows : les deux affichent l’adresse du serveur DNS configuré.', `font-size="12.5" fill="${GRIS}"`);
  }
  if (c.fait) h += `<rect x="40" y="330" width="820" height="100" rx="12" fill="#eef4ff" stroke="${BLEU}" stroke-width="1.5"/>`
    + tg(60, 360, 'Le résolveur (FHDNS, First Hop DNS) est l’interface entre toi et le système DNS.', 'font-size="13.5" fill="#1b2440"')
    + tg(60, 384, 'Il est partagé par plusieurs utilisateurs, et il connaît les adresses IP des serveurs racines.', 'font-size="13.5" fill="#1b2440"')
    + tg(60, 408, 'Ici 10.8.33.105 : Valles.adm-p.esiea.fr, le serveur DNS de l’école (diapo 88).', `font-size="13" fill="${GRIS}"`);
  S.dessine(`<g>${h}</g>`);
}
/* étape 4 */
async function casEx(S, c) {
  const cas1 = c.choix === 0;
  hvDecor(S, { cacheFH: c.choix == null ? ['.Root – IP'] : cas1 ? ['.Root – IP', 'harvard.edu – 192.0.66.20'] : ['.Root – IP'], halo: c.choix == null ? ['fh'] : cas1 ? ['fh', 'pc'] : ['fh', 'root'] });
  if (c.choix == null) return void pillDNS(S, 'harvard.edu ?', HVM.fh, false);
  if (cas1) { if (c.anim) await vol(S, '192.0.66.20', HVM.fh, HVM.pc, true, true); else pillDNS(S, '192.0.66.20', HVM.pc, true); return; }
  if (c.anim) await vol(S, 'harvard.edu ?', HVM.fh, HVM.root, false, true); else pillDNS(S, 'harvard.edu ?', HVM.root, false);
}
async function racineEx(S, c) {
  hvDecor(S, { cacheFH: ['.Root – IP'], halo: ['root'], hl: c.anim || c.fait ? { root: 1 } : {} });
  if (!c.anim && !c.fait) return void pillDNS(S, 'harvard.edu ?', HVM.fh, false);
  if (c.anim) { await vol(S, 'harvard.edu ?', HVM.fh, HVM.root, false); await vol(S, 'réf. : .edu – IP2', HVM.root, HVM.fh, true, true); }
  else pillDNS(S, 'réf. : .edu – IP2', HVM.fh, true);
}
/* étape 5 */
async function descendreEx(S, c) {
  hvDecor(S, { cacheFH: ['.Root – IP'], halo: c.anim || c.fait ? ['edu'] : ['fh'] });
  if (!c.anim && !c.fait) return void pillDNS(S, 'réf. : .edu – IP2', HVM.fh, true);
  if (c.anim) await vol(S, 'harvard.edu ?', HVM.fh, HVM.edu, false, true); else pillDNS(S, 'harvard.edu ?', HVM.edu, false);
}
const TABS5 = [['t-root', 'root', 'La racine connaît les TLD : .com, .edu, .net. Pas harvard.'], ['t-edu', 'edu', 'edu connaît ses enfants : .harvard. Pas .com, ni la racine.']];
function tablesEx(S, c) {
  hvDecor(S, { arbre: true, titre: 'Qui connaît qui ?' });
  let h = '';
  TABS5.forEach(([k, n, t], i) => {
    const L = TAB_HV[n], hh = L.length * 18 + 6, y0 = HV[n][1] - hh / 2 - 6, vu = c.vus.has(k);
    h += `<g data-k="${k}"><rect class="cadre" x="660" y="${y0 - 5}" width="220" height="${hh + 10}" rx="6" fill="${vu ? '#fff1b8' : '#fff'}" fill-opacity="${vu ? .5 : 0}" stroke="${vu ? ORANGE : BLEU}" stroke-width="2" stroke-dasharray="${vu ? '0' : '5 4'}"/></g>`;
    if (vu) h += tg(40, 140 + i * 60, t, `font-size="13.5" font-weight="700" fill="#1b2440"`);
  });
  if (c.fait) h += tg(40, 280, 'Un serveur ne sait atteindre directement', 'font-size="14" font-weight="800" fill="#1b2440"') + tg(40, 302, 'que les serveurs juste en dessous de lui.', 'font-size="14" font-weight="800" fill="#1b2440"');
  S.dessine(`<g>${h}</g>`);
}
/* étape 6 : la table de la racine en grand (diapo 56) */
const RACINE6 = [['.com', 'IP1'], ['.edu', 'IP2'], ['.net', 'IP3']];
function grandeTable(S, c, { clic = false, hl = -1 } = {}) {
  let h = VOILE_TOUT + carte2(14, 10, 872, 440) + tg(34, 40, 'La table du serveur racine (diapo 56)', 'font-size="15" font-weight="800" fill="#1b2440"')
    + `<g transform="translate(130 200)">${D.serveur}</g>` + txt(130, 248, 'Racine « . »', LAB3);
  const x0 = 260, y0 = 110, wN = 230, wI = 200;
  const col = (k, x, w, t, vu) => clic ? case2(k, x, y0, w, 40, vu, BLEU, txt(x + w / 2, y0 + 26, t, 'font-size="14" font-weight="800" fill="#1b2440"'), 6)
    : `<rect x="${x}" y="${y0}" width="${w}" height="40" rx="6" fill="#eef2f9" stroke="#c5cfe2"/>` + txt(x + w / 2, y0 + 26, t, 'font-size="14" font-weight="800" fill="#1b2440"');
  h += col('c-nom', x0, wN, 'DNS Server Name', c.vus.has('c-nom')) + col('c-ip', x0 + wN + 8, wI, 'IP Address', c.vus.has('c-ip'));
  RACINE6.forEach(([n, ip], i) => {
    const y = y0 + 52 + i * 44, on = i === hl;
    h += `<rect x="${x0}" y="${y}" width="${wN + wI + 8}" height="38" rx="6" fill="${on ? '#fff1b8' : '#fafbfe'}" stroke="${on ? ORANGE : '#d6deee'}" stroke-width="${on ? 2 : 1}"/>`
      + txt(x0 + wN / 2, y + 25, n, `font-size="15" font-weight="${on ? 800 : 600}" fill="#1b2440" ${MONO}`) + txt(x0 + wN + 8 + wI / 2, y + 25, ip, `font-size="15" font-weight="${on ? 800 : 600}" fill="#1b2440" ${MONO}`);
  });
  if (clic && c.vus.has('c-nom')) h += tg(x0, 330, 'Nom : le domaine de l’étage du dessous (un TLD).', `font-size="13.5" fill="${BLEU}" font-weight="700"`);
  if (clic && c.vus.has('c-ip')) h += tg(x0, 356, 'Adresse IP : celle du serveur DNS de ce domaine.', `font-size="13.5" fill="${BLEU}" font-weight="700"`);
  return h;
}
const NOMS6 = [['harvard.edu', 1], ['cisco.com', 0], ['example.net', 2]];
function lireTableEx(S, c) {
  let h = grandeTable(S, c, { hl: c.choix == null ? -1 : NOMS6[c.choix][1] });
  if (c.choix != null) { const [n, i] = NOMS6[c.choix]; h += `<g transform="translate(375 330)">${Q(n + ' ?')}</g>` + tg(500, 336, `→ prochaine requête vers ${RACINE6[i][1]}`, `font-size="14" font-weight="800" fill="${VERT}"`); }
  S.dessine(`<g>${h}</g>`);
}
/* étape 7 */
async function definitiveEx(S, c) {
  hvDecor(S, { cacheFH: ['.Root – IP'], halo: ['edu'], hl: c.anim || c.fait ? { edu: 0 } : {} });
  if (!c.anim && !c.fait) return void pillDNS(S, 'harvard.edu ?', HVM.edu, false);
  if (c.anim) await vol(S, 'réponse : 192.0.66.20', HVM.edu, HVM.fh, true, true); else pillDNS(S, 'réponse : 192.0.66.20', HVM.fh, true);
}
function typesReponseEx(S, c) {
  let h = VOILE_TOUT + carte2(14, 10, 872, 440) + tg(34, 40, 'Deux sortes de réponses DNS', 'font-size="15" font-weight="800" fill="#1b2440"');
  [['Réponse de référence (referral)', 'la racine : « je ne sais pas, demande au serveur .edu, à IP2 »', 'réf. : .edu – IP2', BLEU],
    ['Réponse définitive', 'edu : « harvard, c’est 192.0.66.20 » (ou un message d’erreur)', 'réponse : 192.0.66.20', VERT]].forEach(([t, d, pil, col], i) => {
    const y = 80 + i * 170, vu = c.vus.has(i);
    h += case2('', 50, y, 800, 140, c.choix === i, col, tg(74, y + 36, t, `font-size="16" font-weight="800" fill="${vu ? col : '#9aa6bd'}"`)
      + (vu ? `<g transform="translate(${74 + 110} ${y + 80})">${R(pil)}</g>` + tg(74, y + 120, d, 'font-size="13.5" fill="#1b2440"') : txt(450, y + 90, '?', 'font-size="28" font-weight="800" fill="#c5cfe2"')));
  });
  S.dessine(`<g>${h}</g>`);
}
/* étape 8 */
async function majCacheEx(S, c) {
  const fin = c.anim || c.fait;
  hvDecor(S, { cacheFH: c.anim ? ['.Root – IP', ''] : fin ? ['.Root – IP', 'harvard.edu – 192.0.66.20'] : ['.Root – IP'], cachePC: c.anim ? [''] : fin ? ['harvard.edu – 192.0.66.20'] : [], halo: ['fh', 'pc'] });
  if (!c.anim && !c.fait) return void pillDNS(S, 'réponse : 192.0.66.20', HVM.fh, true);
  if (!c.anim) return;
  const l1 = S.dessine(tg(210, 344, 'harvard.edu – 192.0.66.20', `font-size="11.5" font-weight="800" fill="${VERT}" ${MONO}`)); await S.apparait(l1, 500);
  await vol(S, '192.0.66.20', HVM.fh, HVM.pc, true);
  await S.apparait(S.dessine(tg(178, 430, 'harvard.edu – 192.0.66.20', `font-size="11.5" font-weight="800" fill="${VERT}" ${MONO}`)), 500);
}
async function ttlEx(S, c) {
  const ok = c.choix === 0;
  hvDecor(S, { cacheFH: c.choix == null || ok ? ['.Root – IP', 'harvard.edu – 192.0.66.20'] : ['.Root – IP'], halo: ['fh'], titre: 'L’entrée du cache a une durée de vie : TTL = 7200 s (2 h)' });
  if (c.choix == null) return;
  S.dessine(`<g transform="translate(150 106)">${pilule(ok ? '30 min plus tard (1800 s)' : '3 h plus tard (10 800 s)', ORANGE, '#fff', 12.5)}</g>`);
  if (ok) { if (c.anim) await vol(S, '192.0.66.20 (cache)', HVM.fh, HVM.pc, true, true); else pillDNS(S, '192.0.66.20 (cache)', HVM.pc, true); }
  else { if (c.anim) await vol(S, 'harvard.edu ?', HVM.fh, HVM.root, false, true); else pillDNS(S, 'harvard.edu ?', HVM.root, false); }
}
/* étape 9 */
const RI = [['Qui fait la tournée ?', 'le résolveur DNS', 'le client DNS (le PC)'], ['Il continue grâce…', 'aux réponses de référence', 'aux réponses de référence'],
  ['Ce que reçoit le client', 'une réponse définitive :|résolution ou message d’erreur', 'les réponses de référence,|puis la réponse définitive'], ['La charge incombe…', 'au résolveur DNS', 'au client DNS']];
function recItEx(S, c) {
  let h = VOILE_TOUT + carte2(14, 10, 872, 440) + tg(34, 40, 'Deux façons de mener la chasse (diapo 83)', 'font-size="15" font-weight="800" fill="#1b2440"');
  [['Récursif', BLEU], ['Itératif', VIOLET]].forEach(([t, col], i) => {
    const x = 330 + i * 270, vu = c.vus.has(i), on = c.choix === i;
    h += `<rect x="${x}" y="70" width="256" height="44" rx="8" fill="${on ? FOND[col] : '#fafbfe'}" stroke="${vu ? col : '#c5cfe2'}" stroke-width="2"/>` + txt(x + 128, 98, t, `font-size="16" font-weight="800" fill="${vu ? col : '#9aa6bd'}"`);
    RI.forEach((l, j) => { const y = 128 + j * 74;
      h += `<rect x="${x}" y="${y}" width="256" height="64" rx="8" fill="${on ? FOND[col] : '#fff'}" stroke="#d6deee"/>`;
      if (vu) { const mots = l[i + 1].split('|'); h += mots.map((m, q) => txt(x + 128, y + 37 + q * 20 - (mots.length - 1) * 10, m, 'font-size="12.5" fill="#1b2440"')).join(''); }
    });
  });
  RI.forEach((l, j) => { h += tg(44, 128 + j * 74 + 37, l[0], 'font-size="13.5" font-weight="800" fill="#1b2440"'); });
  S.dessine(`<g>${h}</g>`);
}
async function iteratifEx(S, c) {
  hvDecor(S, { cacheFH: ['.Root – IP'], halo: ['pc'], titre: 'Mode itératif : PC1 fait la tournée lui-même' });
  if (!c.anim && !c.fait) return void pillDNS(S, 'harvard.edu ?', HVM.pc, false);
  if (c.anim) {
    await vol(S, 'harvard.edu ?', HVM.pc, HVM.fh, false); await vol(S, 'réf. : demande à la racine', HVM.fh, HVM.pc, true);
    await vol(S, 'harvard.edu ?', HVM.pc, HVM.root, false); await vol(S, 'réf. : .edu – IP2', HVM.root, HVM.pc, true);
    await vol(S, 'harvard.edu ?', HVM.pc, HVM.edu, false); await vol(S, 'réponse : 192.0.66.20', HVM.edu, HVM.pc, true, true);
  } else pillDNS(S, 'réponse : 192.0.66.20', HVM.pc, true);
}
/* étape 10 */
const RR10 = [['r-nom', 'www.esiea.fr', 'Nom', 'le domaine où se trouve le RR'], ['r-type', 'A', 'Type (16 bits)', 'le type de donnée du RR'], ['r-classe', 'IN', 'Classe (16 bits)', 'la famille de protocoles : IN, Internet, la seule usuelle'],
  ['r-ttl', '2946', 'TTL (32 bits)', 'durée de vie en secondes : combien de temps un cache peut le garder'], ['r-long', '4', 'Longueur (16 bits)', 'la longueur des données qui suivent (4 octets pour une IPv4)'], ['r-don', '149.62.158.57', 'Données', 'la ressource : ici l’adresse IPv4']];
function rrEx(S, c) {
  let h = VOILE_TOUT + carte2(14, 10, 872, 440) + tg(34, 40, 'Un enregistrement de ressource (RR) : la réponse de la capture Wireshark (diapo 90)', 'font-size="15" font-weight="800" fill="#1b2440"');
  let x = 40;
  RR10.forEach(([k, t, nom, sens], i) => {
    const w = Math.max(64, t.length * 10.5 + 26), vu = c.vus.has(k), col = [BLEU, VIOLET, GRIS, ORANGE, ROSE, VERT][i];
    h += case2(k, x, 80, w, 50, vu, col, txt(x + w / 2, 111, t, `font-size="17" font-weight="800" fill="${vu ? col : '#1b2440'}" ${MONO}`));
    if (vu) h += tg(48, 172 + i * 42, `<tspan font-weight="800" fill="${col}">${nom}</tspan> : ${sens}`, 'font-size="13.5" fill="#1b2440"');
    x += w + 10;
  });
  S.dessine(`<g>${h}</g>`);
}
const TYPES10 = [['A', 'esiea.fr', '149.62.158.57', 'associe un domaine à l’adresse IPv4 de la machine qui héberge ses services'],
  ['AAAA', 'google.com', '2a00:1450:4007:80c0:0000:0000:0000:200e', 'associe un domaine à une adresse IPv6'],
  ['CNAME', 'www.esiea.fr', 'esiea.fr', 'pointe un alias vers le nom canonique (le nom réel), jamais vers une adresse IP'],
  ['MX', 'example.com', '10 mail1.example.com · 20 mail2.example.com', 'dirige les e-mails du domaine vers ses serveurs de messagerie (priorité 10 avant 20)'],
  ['NS', 'example.com', 'ns1.example.com · ns2.example.com', 'donne la liste des serveurs DNS qui font autorité pour le domaine']];
function typesRrEx(S, c) {
  let h = VOILE_TOUT + carte2(14, 10, 872, 440) + tg(34, 40, 'Les types d’enregistrements (diapos 85-86), TTL 7200 s', 'font-size="15" font-weight="800" fill="#1b2440"');
  if (c.choix != null) {
    const [t, nom, val, sens] = TYPES10[c.choix];
    h += `<rect x="40" y="90" width="820" height="54" rx="8" fill="#eef2f9" stroke="#c5cfe2"/>` + ['Type', 'Nom', 'Valeur', 'TTL'].map((e, j) => tg([56, 160, 330, 790][j], 122, e, 'font-size="13" font-weight="800" fill="#55607a"')).join('')
      + `<rect x="40" y="152" width="820" height="60" rx="8" fill="${FOND[VIOLET]}" stroke="${VIOLET}" stroke-width="2"/>`
      + tg(56, 188, t, `font-size="17" font-weight="800" fill="${VIOLET}" ${MONO}`) + tg(160, 188, nom, `font-size="13.5" fill="#1b2440" ${MONO}`)
      + tg(330, 188, val, `font-size="${val.length > 34 ? 12 : 13.5}" fill="#1b2440" ${MONO}`) + tg(790, 188, '7200', `font-size="13.5" fill="#1b2440" ${MONO}`)
      + tg(56, 260, `${t} : ${sens}.`, 'font-size="14" font-weight="700" fill="#1b2440"');
  }
  S.dessine(`<g>${h}</g>`);
}
async function inscriptionEx(S, c) {
  const fait = c.anim || c.fait;
  let h = VOILE_TOUT + carte2(14, 10, 872, 440) + tg(34, 40, 'Tu veux héberger www.example.com (diapo 58)', 'font-size="15" font-weight="800" fill="#1b2440"')
    + `<g transform="translate(120 200)">${D.pc}</g>` + txt(120, 250, 'toi', LAB3)
    + `<g transform="translate(380 200)">${D.serveur}</g>` + txt(380, 248, 'bureau d’enregistrement', LAB3)
    + `<g transform="translate(690 120)">${D.serveur}</g>` + txt(690, 168, 'serveur du TLD .com', LAB3)
    + `<rect x="540" y="190" width="320" height="${fait ? 96 : 40}" rx="6" fill="#eef2f9" stroke="#c5cfe2"/>` + tg(552, 212, 'table de .com', `font-size="11.5" font-weight="800" fill="${GRIS}"`);
  S.dessine(`<g>${h}</g>`);
  if (!fait) return;
  const L = ['(example.com, dns1.example.com, NS)', '(dns1.example.com, 212.212.212.1, A)'];
  if (c.anim) {
    await envoi(S, pilule('paiement', ORANGE, '#fff', 12.5), [[160, 160], [380, 160]], { dy: 0, duree: 700 });
    await envoi(S, pilule('2 RR : NS et A', BLEU, '#fff', 12.5), [[380, 160], [640, 160]], { dy: 0, duree: 700 });
  }
  for (const [j, l] of L.entries()) { const e = S.dessine(tg(552, 240 + j * 26, l, `font-size="12.5" font-weight="700" fill="${BLEU}" ${MONO}`)); if (c.anim) await S.apparait(e, 400); }
  S.dessine(tg(60, 330, 'Ton serveur Web doit ensuite tourner, connecté à Internet avec l’adresse publique 212.212.212.1.', `font-size="13" fill="${GRIS}"`));
}
/* étape 11 */
const NSL = [['C:\\Users> nslookup', 'Default Server:  dns-sj.cisco.com', 'Address:  171.70.168.183', '> www.cisco.com', 'Name:    origin-www.cisco.com', 'Addresses:  2001:420:1101:1::a', '            173.37.145.84', 'Aliases:  www.cisco.com'],
  ['C:\\Users\\youssef.fakih.ADM-P>nslookup', 'Serveur par défaut :   Valles.adm-p.esiea.fr', 'Address:  10.8.33.105', '> set type=ptr', '> 173.37.145.84', 'Réponse ne faisant pas autorité :', '84.145.37.173.in-addr.arpa      name = www2.cisco.com']];
function nslookupEx(S, c) {
  let h = VOILE_TOUT + carte2(14, 10, 872, 440) + tg(34, 40, 'La commande nslookup (diapos 87-88)', 'font-size="15" font-weight="800" fill="#1b2440"');
  if (c.choix != null) h += `<rect x="40" y="62" width="820" height="${NSL[c.choix].length * 28 + 24}" rx="10" fill="#1b2440"/>`
    + NSL[c.choix].map((l, j) => tg(60, 92 + j * 28, H.esc(l), `font-size="13.5" fill="${/^>|nslookup$/.test(l) ? '#fde68a' : '#e2e8f0'}" xml:space="preserve" ${MONO}`)).join('');
  S.dessine(`<g>${h}</g>`);
}
const ENT11 = [['h-id', 'Transaction ID : 0x76b0', 'Id (16 bits) : recopié dans la réponse, pour que le PC reconnaisse la réponse à sa question.'],
  ['h-flags', 'Flags : 0x8180', 'les drapeaux : 16 bits qui décrivent le message (prochain écran).'],
  ['h-count', 'Questions : 1 · Answer RRs : 1 · Authority RRs : 0 · Additional RRs : 0', 'Qdcount, Ancount, Nscount, Arcount (16 bits chacun) : le nombre d’entrées|des sections Question, Réponse, Autorité et Additionnel.']];
function enteteDnsEx(S, c) {
  let h = VOILE_TOUT + carte2(14, 10, 872, 440) + tg(34, 40, 'L’en-tête de la réponse DNS pour www.esiea.fr (Wireshark, diapo 90)', 'font-size="15" font-weight="800" fill="#1b2440"');
  ENT11.forEach(([k, t, sens], i) => {
    const y = 70 + i * 120, vu = c.vus.has(k);
    h += case2(k, 40, y, 820, 44, vu, BLEU, tg(58, y + 28, H.esc(t), `font-size="14" font-weight="700" fill="${vu ? BLEU : '#1b2440'}" ${MONO}`));
    if (vu) h += sens.split('|').map((l, j) => tg(58, y + 70 + j * 20, l, 'font-size="13" fill="#1b2440"')).join('');
  });
  S.dessine(`<g>${h}</g>`);
}
/* les 16 bits de 0x8180 : QR | Opcode (4) | AA | TC | RD | RA | Z (3) | Rcode (4) */
const BITS11 = [['b-qr', 'QR', '1', 1, 'Qr : 0 = requête, 1 = réponse. Ici 1 : c’est une réponse.'], ['b-op', 'Opcode', '0000', 4, 'Opcode : 0 = requête standard, 1 = requête inverse, 2 = status d’un serveur.'],
  ['b-aa', 'AA', '0', 1, 'Aa (Authoritative Answer) : réponse d’une entité qui fait autorité. Ici 0.'], ['b-tc', 'TC', '0', 1, 'Tc : le message a été tronqué. Ici 0.'],
  ['b-rd', 'RD', '1', 1, 'Rd : mis à 1, il demande la récursivité. Recopié de la requête.'], ['b-ra', 'RA', '1', 1, 'Ra : la récursivité est disponible sur ce serveur.'],
  ['b-z', 'Z', '000', 3, 'Z : réservé, à 0 (le cours y range aussi deux bits d’authentification).'], ['b-rcode', 'Rcode', '0000', 4, 'Rcode : 0 = pas d’erreur, 1 = format, 2 = serveur, 3 = nom inexistant, 4 = non implémenté, 5 = refus.']];
function bitsEx(S, c) {
  let h = VOILE_TOUT + carte2(14, 10, 872, 440) + tg(34, 40, 'Les 16 bits de Flags = 0x8180 (diapos 92-93)', 'font-size="15" font-weight="800" fill="#1b2440"')
    + tg(40, 72, '0x8180 = 1000 0001 1000 0000', `font-size="15" font-weight="800" fill="${GRIS}" ${MONO}`);
  let x = 40; const u = 50;
  BITS11.forEach(([k, nom, v, n], i) => {
    const w = n * u, vu = c.vus.has(k), col = vu ? (v.includes('1') ? VERT : BLEU) : '#1b2440';
    h += case2(k, x, 90, w - 4, 70, vu, v.includes('1') ? VERT : BLEU, txt(x + (w - 4) / 2, 116, nom, `font-size="13" font-weight="800" fill="${col}"`) + txt(x + (w - 4) / 2, 146, v.split('').join(' '), `font-size="17" font-weight="800" fill="${col}" ${MONO}`), 6);
    x += w;
  });
  const der = c.dernier && BITS11.find(b => b[0] === c.dernier);
  if (der) h += tg(40, 206, der[4], 'font-size="14" font-weight="700" fill="#1b2440"');
  if (c.fait) h += tg(40, 250, 'Dans la requête, Flags = 0x0100 : seuls changent QR (0) et RA (pas encore donnée).', `font-size="13.5" fill="${GRIS}"`);
  S.dessine(`<g>${h}</g>`);
}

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
      cours: [
        { source: 'diapos 53-55',
          texte: 'Le DNS est un groupe de serveurs répartis dans le monde, qui travaillent ensemble. Exemple du cours : harvard.edu, à l’adresse 192.0.66.20.',
          faire: 'Clique sur les trois machines de l’arbre.',
          action: { clic: NOEUDS.map(n => n[0]) },
          apres: 'Les serveurs DNS forment un <b>arbre</b> : relation parent-enfant. Un serveur ne sait atteindre directement que les serveurs juste en dessous. En haut, la <b>racine</b> (13 serveurs racines) ; dessous, les serveurs de premier niveau (<b>TLD</b>, Top-Level Domain). Racine et TLD sont gérés par l’autorité centrale (IANA) ; les serveurs plus bas font autorité sur leur domaine et sont gérés par eux-mêmes.',
          scene: arbreEx,
          panneau: c => defs2('L’arbre', vusDe(c, NOEUDS.map(n => n[0])).map(k => { const n = NOEUDS.find(x => x[0] === k); return [n[2], n[3] + '.']; })),
          panneauTitre: 'Le carnet' },
        { source: 'diapo 57',
          texte: 'Un nom de site est une suite de serveurs de l’arbre, écrite <b>dans l’ordre inverse</b>. Le nom complet finit par un point.',
          faire: 'Clique sur les trois morceaux du nom.',
          action: { clic: PARTS_N.map(p => p[0]) },
          apres: 'Le « . » final représente la racine ; puis vient le TLD (.edu) ; le dernier morceau lu, harvard, est le nom de la machine qui héberge le site.',
          scene: nomEnversEx,
          panneau: c => defs2('harvard.edu.', vusDe(c, PARTS_N.map(p => p[0])).map(k => { const p = PARTS_N.find(x => x[0] === k); return [`<code>${p[1]}</code>`, p[4] + '.']; })),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : le nom complet du site, avec son point final, est <code>www.customer.support.microsoft.com.</code>",
      q: { p: "Quel serveur est tout en haut de l'arbre ? Clique-le.", o: [
        ['Le « . » final : la racine', true, "La racine (root) connaît les serveurs de premier niveau, les TLD comme .com. Puis viennent microsoft et support, des serveurs DNS. « customer » est le nom du serveur Web, pas un serveur DNS.", 'root'],
        ['com', false, "com est un serveur de premier niveau (TLD), juste sous la racine.", 'com'],
        ['customer', false, "customer est la machine qui héberge le site : c'est le bout du chemin, pas le haut.", 'www']] },
      scene(S, r) { nomDomaine(S, r.repondu); if (r.repondu) S.halo('root'); } },
    { titre: 'Le premier relais',
      cours: [
        { source: 'diapos 59 et 83',
          texte: 'PC1 veut joindre harvard.edu. Il vérifie d’abord son <b>cache DNS local</b>, où il garde les noms déjà résolus.',
          faire: 'Bascule entre les deux cas.',
          action: { bascule: ['Nom déjà en cache', 'Nom pas en cache'] },
          apres: ['Le nom est dans le cache : PC1 a l’adresse tout de suite, sans rien envoyer. Sous Windows, <code>ipconfig /displaydns</code> affiche ce cache.',
            'Pas de correspondance : PC1 envoie une requête DNS à son <b>résolveur</b> (FHDNS, First Hop DNS Server).'],
          scene: cacheLocalEx,
          panneau: c => H.table(['Cache local', 'PC1 fait'], ordreVus(c).map(i => [['harvard.edu trouvé', 'rien : il a l’adresse'], ['vide', 'requête DNS au résolveur']][i])),
          panneauTitre: 'Le carnet' },
        { source: 'diapos 59 et 88',
          texte: 'Le résolveur est l’interface entre toi et le système DNS. Comment PC1 connaît-il son adresse ?',
          faire: 'Bascule entre les trois cas.',
          action: { bascule: CFG3.map(x => x[0]) },
          apres: ['L’adresse du résolveur peut être configurée à la main (statiquement)…', '… ou obtenue automatiquement d’un serveur DHCP.',
            'Pour la voir : <code>grep "nameserver" /etc/resolv.conf</code> sous Kali Linux, <code>ipconfig /all</code> sous Windows.'],
          scene: configDnsEx,
          panneau: c => defs2('Le résolveur (FHDNS)', [['Adresse', 'à la main ou par DHCP.'], ['Partagé', 'par plusieurs utilisateurs.'], ['Connaît', 'les adresses IP des serveurs racines.']]),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : ton PC regarde d'abord son cache DNS local. Il est vide : il n'a jamais visité ce site.",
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
      cours: [
        { source: 'diapo 59',
          texte: 'La requête de PC1 arrive au résolveur. Lui aussi regarde d’abord son propre cache.',
          faire: 'Bascule entre le cas 1 et le cas 2.',
          action: { bascule: ['Cas 1', 'Cas 2'] },
          apres: ['<b>Cas 1</b> : le résolveur a l’adresse dans son cache ; il renvoie la réponse DNS tout de suite.',
            '<b>Cas 2</b> : il n’a pas l’adresse du serveur qui héberge le site. Il n’a que celle des racines (« .Root – IP ») : il interroge le serveur racine.'],
          scene: casEx,
          panneau: c => H.table(['Cas', 'Le résolveur'], ordreVus(c).map(i => [['Cas 1', 'répond depuis son cache'], ['Cas 2', 'interroge la racine']][i])),
          panneauTitre: 'Le carnet' },
        { source: 'diapos 60-71 et 83',
          texte: 'Cas 2, en mode <b>récursif</b> : le résolveur prend la responsabilité d’obtenir la résolution finale. Il interroge la racine pour harvard.edu.',
          faire: 'Envoie la requête à la racine.',
          action: { bouton: 'Interroger la racine' },
          apres: 'La racine ne connaît pas harvard, seulement l’étage du dessous. Elle renvoie une <b>réponse de référence</b> (referral) : la ligne <code>.edu – IP2</code> de sa table. Le résolveur continuera vers le serveur suivant, grâce à cette référence.',
          scene: racineEx,
          panneau: c => c.fait ? H.def('Mode récursif', 'le résolveur fait toute la tournée ; il continue de serveur en serveur selon les réponses de référence ; la charge lui incombe.') + H.table(['Question', 'Réponse de la racine'], [['harvard.edu ?', 'réf. : .edu – IP2']]) : H.vide('Envoie la requête.'),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : le résolveur n'a pas l'adresse de customer dans son cache (cas 2). En mode récursif, il interroge la racine.",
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
      cours: [
        { source: 'diapos 60-71',
          texte: 'Le résolveur a reçu la référence <code>.edu – IP2</code>.',
          faire: 'Envoie la requête suivante.',
          action: { bouton: 'Continuer la chasse' },
          apres: 'Le résolveur <b>descend d’un étage</b> : il envoie la même question au serveur du TLD .edu, à l’adresse IP2.',
          scene: descendreEx,
          panneau: c => titre('Journal') + `<ol class="m2-journal"><li>résolveur → racine : harvard.edu ?</li><li class="rep">racine → résolveur : réf. .edu – IP2</li>${c.fait ? '<li class="der">résolveur → edu (IP2) : harvard.edu ?</li>' : ''}</ol>`,
          panneauTitre: 'Le carnet' },
        { source: 'diapo 55',
          texte: 'Pourquoi ne pas aller directement chez harvard ? Regarde ce que chaque serveur connaît.',
          faire: 'Clique sur les deux tables.',
          action: { clic: TABS5.map(t => t[0]) },
          apres: 'Les serveurs du haut ne savent atteindre directement que les serveurs juste en dessous d’eux. Il faut donc descendre l’arbre <b>étage par étage</b>.',
          scene: tablesEx,
          panneau: c => defs2('Qui connaît qui', vusDe(c, TABS5.map(t => t[0])).map(k => { const t = TABS5.find(x => x[0] === k); return [t[1] === 'root' ? 'Racine' : 'edu', t[2]]; })),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : le résolveur a reçu la référence vers le serveur .com (premier niveau, TLD).",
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
      cours: [
        { source: 'diapo 56',
          texte: 'Chaque serveur DNS a une table. Voici celle de la racine, comme sur la diapo.',
          faire: 'Clique sur les deux colonnes.',
          action: { clic: ['c-nom', 'c-ip'] },
          apres: 'Une ligne = un domaine de l’étage du dessous et l’adresse IP de son serveur DNS.',
          scene: (S, c) => S.dessine(`<g>${grandeTable(S, c, { clic: true })}</g>`),
          panneau: c => H.table(['Colonne', 'Contient'], [['DNS Server Name', c.vus.has('c-nom') ? 'le domaine du dessous' : '?'], ['IP Address', c.vus.has('c-ip') ? 'l’adresse de son serveur DNS' : '?']]),
          panneauTitre: 'Le carnet' },
        { source: 'diapo 56',
          texte: 'La racine reçoit trois questions différentes. Quelle ligne lit-elle pour chacune ?',
          faire: 'Bascule entre les trois noms.',
          action: { bascule: NOMS6.map(n => n[0]) },
          apres: ['harvard.edu finit par .edu : ligne <code>.edu – IP2</code>. La requête suivante part vers IP2.',
            'cisco.com finit par .com : ligne <code>.com – IP1</code>. La requête suivante part vers IP1.',
            'example.net finit par .net : ligne <code>.net – IP3</code>. La requête suivante part vers IP3.'],
          scene: lireTableEx,
          panneau: c => H.table(['Nom demandé', 'Ligne lue', 'Requête suivante vers'], ordreVus(c).map(i => [NOMS6[i][0], RACINE6[NOMS6[i][1]][0], RACINE6[NOMS6[i][1]][1]])),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : com a répondu avec une ligne de sa table (cadre gris à côté de com).",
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
      cours: [
        { source: 'diapos 60-71',
          texte: 'Le serveur edu reçoit la question « harvard.edu ? ». Il regarde sa table.',
          faire: 'Laisse edu répondre.',
          action: { bouton: 'Répondre' },
          apres: 'edu a la ligne <code>.harvard – 192.0.66.20</code>. harvard n’est pas un serveur DNS : c’est la machine du site. edu donne donc son adresse, la <b>réponse définitive</b>.',
          scene: definitiveEx,
          panneau: c => titre('Journal') + `<ol class="m2-journal"><li>résolveur → racine : harvard.edu ?</li><li class="rep">racine : réf. .edu – IP2</li><li>résolveur → edu : harvard.edu ?</li>${c.fait ? '<li class="rep der">edu : réponse 192.0.66.20</li>' : ''}</ol>`,
          panneauTitre: 'Le carnet' },
        { source: 'diapo 83',
          texte: 'Le résolveur a reçu deux sortes de réponses pendant sa chasse.',
          faire: 'Bascule entre les deux.',
          action: { bascule: ['Référence', 'Définitive'] },
          apres: ['Une <b>réponse de référence</b> dit « je ne sais pas, demande à tel serveur » : le résolveur doit continuer.',
            'Une <b>réponse définitive</b> clôt la chasse : la résolution DNS (l’adresse), ou un message d’erreur.'],
          scene: typesReponseEx,
          panneau: c => H.table(['Réponse', 'Contient'], ordreVus(c).map(i => [['de référence', 'le serveur suivant à interroger'], ['définitive', 'l’adresse cherchée, ou une erreur']][i])),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : le résolveur interroge enfin le serveur support, à l'adresse 211.132.1.2.",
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
      cours: [
        { source: 'diapos 59 et 83',
          texte: 'Le résolveur a la réponse définitive pour harvard.edu.',
          faire: 'Termine la chasse.',
          action: { bouton: 'Terminer' },
          apres: 'Le résolveur met la réponse dans son <b>cache</b>, puis la renvoie à PC1, qui la met aussi dans son cache local.',
          scene: majCacheEx,
          panneau: c => c.fait ? titre('Cache du résolveur') + H.table(null, [['.Root', 'adresses des racines'], ['harvard.edu', '192.0.66.20']], { nouv: 1 }) + titre('Cache de PC1') + H.table(null, [['harvard.edu', '192.0.66.20']], { nouv: 0 }) : H.vide('Termine la chasse.'),
          panneauTitre: 'Le carnet' },
        { source: 'diapos 84-86',
          texte: 'Une entrée de cache ne reste pas pour toujours : elle a une durée de vie, le <b>TTL</b> (Time To Live), en secondes. Ici 7200 s, la valeur des exemples du cours. PC1 redemande harvard.edu au résolveur.',
          faire: 'Bascule entre les deux moments.',
          action: { bascule: ['30 min plus tard', '3 h plus tard'] },
          apres: ['1800 s &lt; 7200 s : l’entrée est encore valable. Le résolveur répond depuis son cache (cas 1).',
            '10 800 s &gt; 7200 s : l’entrée a expiré et a été effacée. Le résolveur refait la chasse depuis la racine (cas 2).'],
          scene: ttlEx,
          panneau: c => H.def('TTL', 'durée de vie d’un enregistrement (32 bits, en secondes) : pendant ce temps, un cache peut le resservir.'),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : le résolveur et ton PC ont mis 212.182.1.2 dans leur cache. Ton PC peut ouvrir une connexion vers ce serveur.",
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
      cours: [
        { source: 'diapo 83',
          texte: 'Le cours compare deux modes de requête DNS.',
          faire: 'Bascule entre les deux modes.',
          action: { bascule: ['Récursif', 'Itératif'] },
          apres: ['<b>Récursif</b> : le résolveur fait la tournée ; le client reçoit une réponse définitive. La charge incombe au résolveur.',
            '<b>Itératif</b> : le client DNS doit travailler lui-même ; il reçoit les réponses de référence et envoie lui-même chaque requête suivante. La charge incombe au client.'],
          scene: recItEx,
          panneau: c => H.table(['', 'Récursif', 'Itératif'], RI.map(l => l.map(x => x.replace('|', ' ')))),
          panneauTitre: 'Le carnet' },
        { source: 'diapos 72-82',
          texte: 'La chasse de harvard.edu, en mode itératif.',
          faire: 'Lance la tournée.',
          action: { bouton: 'Lancer' },
          apres: 'Le résolveur répond seulement « demande à la racine ». PC1 interroge alors la racine, puis edu, et reçoit enfin la réponse définitive.',
          scene: iteratifEx,
          panneau: c => titre('Journal (itératif)') + (c.fait ? '<ol class="m2-journal"><li>PC1 → résolveur ; réf. : « demande à la racine »</li><li>PC1 → racine ; réf. : .edu – IP2</li><li class="rep der">PC1 → edu ; réponse : 192.0.66.20</li></ol>' : H.vide('Lance la tournée.')),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : rejouons la chasse de www.customer.support.microsoft.com en mode itératif. Le résolveur répond seulement « demande à la racine », avec son adresse.",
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
      cours: [
        { source: 'diapos 84 et 90',
          texte: 'La base de données d’un serveur DNS est faite d’<b>enregistrements de ressources</b> (Resource Records, RR). Voici celui de la réponse capturée pour www.esiea.fr.',
          faire: 'Clique sur les six champs.',
          action: { clic: RR10.map(r => r[0]) },
          apres: 'Six champs : nom, type, classe, TTL, longueur, données. Ce qu’on met dans les données dépend du type.',
          scene: rrEx,
          panneau: c => H.table(['Champ', 'Ici'], vusDe(c, RR10.map(r => r[0])).map(k => { const r = RR10.find(x => x[0] === k); return [r[2], `<code>${r[1]}</code>`]; })),
          panneauTitre: 'Le carnet' },
        { source: 'diapos 85-86',
          texte: 'Le <b>type</b> dit ce que contient la fiche. Cinq types, avec les exemples du cours.',
          faire: 'Bascule entre les cinq types.',
          action: { bascule: TYPES10.map(t => t[0]) },
          apres: TYPES10.map(([t, , , sens]) => `<b>${t}</b> : ${sens}.`),
          scene: typesRrEx,
          panneau: c => H.table(['Type', 'Rôle'], ordreVus(c).map(i => [`<b>${TYPES10[i][0]}</b>`, TYPES10[i][3]])),
          panneauTitre: 'Le carnet' },
        { source: 'diapo 58',
          texte: 'D’où viennent ces fiches ? Tu veux que tout le monde puisse ouvrir www.example.com : il faut inscrire ton domaine dans le serveur du TLD .com.',
          faire: 'Inscris ton domaine.',
          action: { bouton: 'Inscrire example.com' },
          apres: 'Tu le demandes à l’autorité centrale, et tu paies. Le bureau d’enregistrement insère deux RR dans le serveur du TLD .com : un <b>NS</b> (le serveur DNS du domaine) et un <b>A</b> (son adresse).',
          scene: inscriptionEx,
          panneau: c => c.fait ? H.table(['RR inséré dans .com', 'Type'], [['example.com → dns1.example.com', 'NS'], ['dns1.example.com → 212.212.212.1', 'A']]) : H.vide('Inscris ton domaine.'),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : les fiches du cours sont à droite.",
      q: { p: "Tu envoies un e-mail à quelqu'un@example.com. Quel type d'enregistrement dit à quel serveur le livrer ?", o: [
        ['A', false, "A associe un nom à une adresse IPv4 : esiea.fr → 149.62.158.57."],
        ['MX', true, "MX (Mail Exchanger) désigne les serveurs de messagerie du domaine. mail1.example.com (priorité 10) passe avant mail2 (priorité 20)."],
        ['CNAME', false, "CNAME pointe un alias vers le vrai nom (www.esiea.fr → esiea.fr), jamais vers une adresse."],
        ['NS', false, "NS donne les serveurs DNS qui font autorité pour le domaine : ns1 et ns2.example.com."]] },
      scene(S, r) { nomDomaine(S, true); S.halo('sup'); S.jeton(R('réponse : 212.182.1.2'), 'm-pc', 0); if (r.repondu) S.jeton(pilule('MX example.com → mail1, mail2', '#6d28d9', '#fff', 12.5), [480, 297], 0); } },
    { titre: 'Sous la loupe',
      cours: [
        { source: 'diapos 87-88',
          texte: '<code>nslookup</code> interroge à la main le serveur DNS configuré sur ta machine. Il affiche d’abord ce serveur par défaut.',
          faire: 'Bascule entre les deux requêtes.',
          action: { bascule: ['Requête directe', 'Requête inverse'] },
          apres: ['Requête directe : un nom → ses adresses. www.cisco.com est un alias (Aliases) de origin-www.cisco.com, qui a une adresse IPv6 et une IPv4, 173.37.145.84.',
            'Requête inverse (<code>set type=ptr</code>) : une adresse connue → le nom d’hôte associé. Utile pour la sécurité : savoir avec qui on échange.'],
          scene: nslookupEx,
          panneau: c => defs2('nslookup', [['Sert à', 'interroger à la main le serveur DNS configuré, et dépanner la résolution de noms.']].concat(ordreVus(c).map(i => [['Directe', 'nom → adresses.'], ['Inverse', 'adresse → nom (set type=ptr).']][i]))),
          panneauTitre: 'Le carnet' },
        { source: 'diapos 89-90 et 92-94',
          texte: 'Wireshark capture la réponse DNS pour www.esiea.fr. Regarde son en-tête.',
          faire: 'Clique sur les trois lignes.',
          action: { clic: ENT11.map(e => e[0]) },
          apres: 'L’Id relie la réponse à la requête ; les compteurs disent combien d’entrées suivent ; les Flags tiennent en 16 bits.',
          scene: enteteDnsEx,
          panneau: c => defs2('En-tête DNS', vusDe(c, ENT11.map(e => e[0])).map(k => { const e = ENT11.find(x => x[0] === k); return [e[1].split(' : ')[0], e[2].replace('|', ' ')]; })),
          panneauTitre: 'Le carnet' },
        { source: 'diapos 92-93',
          texte: 'Les Flags de cette réponse valent 0x8180. Chaque bit, ou groupe de bits, a un nom.',
          faire: 'Clique sur les huit champs.',
          action: { clic: BITS11.map(b => b[0]) },
          apres: 'Réponse (QR = 1), requête standard, récursivité demandée (RD) et disponible (RA), pas d’erreur (Rcode = 0).',
          scene: bitsEx,
          panneau: c => H.table(['Champ', 'Valeur', 'Sens'], vusDe(c, BITS11.map(b => b[0])).map(k => { const b = BITS11.find(x => x[0] === k); return [b[1], `<code>${b[2]}</code>`, b[4].split(' : ').slice(1).join(' : ')]; })),
          panneauTitre: 'Le carnet' }],
      texte: "Retour à la mission : la requête de ton PC pour www.esiea.fr (capture Wireshark du cours) a Transaction ID 0x76b0 et Flags 0x0100 : seul le bit <b>RD</b> vaut 1.",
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

/* ---- « Le cours » du niveau 4 : diapos 97-111 (et chapitre 1, diapos 69 et 83) sur une carte qui cache le décor.
   Exemples inventés : un serveur sur le port 8080 (adresse 192.168.1.10 de la diapo 102), port client 52044, le mot
   « merci », les programmes input() et while True, le téléphone et les lettres ---- */
const CARTE4 = t => VOILE_TOUT + carte2(14, 10, 872, 380) + tg(34, 40, t, 'font-size="15" font-weight="800" fill="#1b2440"');
const LAB4 = 'font-size="13" font-weight="800" fill="#1b2440"', PETIT4 = `font-size="12.5" fill="${GRIS}"`;
const boite4 = (x, y, w, h, c, t1, t2 = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${FOND[c]}" stroke="${c}" stroke-width="2"/>`
  + txt(x + w / 2, y + (t2 ? h / 2 - 2 : h / 2 + 5), t1, `font-size="13" font-weight="800" fill="${c}"`) + (t2 ? txt(x + w / 2, y + h / 2 + 15, t2, 'font-size="11.5" fill="#55607a"') : '');
const at4 = (x, y, d) => `<g transform="translate(${x} ${y})">${d}</g>`;
const code4 = (x, y, L, hl = [], larg = 400) => `<rect x="${x - 14}" y="${y - 24}" width="${larg}" height="${L.length * 26 + 16}" rx="10" fill="#f7f9fd" stroke="#c5cfe2"/>`
  + lignes2(x, y, L, { pas: 26, taille: 13, hl, larg: larg - 12, couleur: ORANGE });
const PORTE_ECOUTE = { c: '#2f7a57', port: 'port 8080' }, PORTE_CNX = { c: '#a16207' };
const vide4 = (x, y) => txt(x, y, '?', 'font-size="30" font-weight="800" fill="#c5cfe2"');
/* étape 2 */
const MOD4 = [['Client', 'Serveur', VERT, BLEU, 'demande', 'réponse', 'Le client initie la communication ; le serveur attend et reçoit les demandes.'],
  ['Pair', 'Pair', ORANGE, ORANGE, 'message', 'message', 'Chaque pair est un processus qui envoie et reçoit des messages.']];
async function modelesEx(S, c) {
  const vide = c.choix == null, m = MOD4[c.choix ?? 0];
  let h = CARTE4('Des processus qui s’échangent des messages (diapo 98)')
    + '<path d="M210 152V212M690 152V212" stroke="#9aa6bd" stroke-width="2" stroke-dasharray="4 4"/>'
    + at4(210, 250, D.pc) + txt(210, 302, 'Hôte A', LAB4) + at4(690, 250, c.choix === 0 ? D.serveur : D.pc) + txt(690, 302, 'Hôte B', LAB4);
  if (vide) h += boite4(135, 96, 150, 54, GRIS, 'processus') + boite4(615, 96, 150, 54, GRIS, 'processus') + vide4(450, 134);
  else h += boite4(135, 96, 150, 54, m[2], m[0], '(processus)') + boite4(615, 96, 150, 54, m[3], m[1], '(processus)')
    + D.fleche(295, 112, 605, 112, { couleur: m[2], ep: 2.5 }) + txt(450, 102, m[4], `font-size="12.5" font-weight="700" fill="${m[2]}"`)
    + D.fleche(605, 136, 295, 136, { couleur: m[3], ep: 2.5 }) + txt(450, 156, m[5], `font-size="12.5" font-weight="700" fill="${m[3]}"`)
    + txt(450, 350, m[6], 'font-size="13" font-weight="700" fill="#1b2440"');
  S.dessine(`<g>${h}</g>`);
  if (!c.anim || vide) return;
  await envoi(S, lettre('', m[2], FOND[m[2]]), [[320, 124], [580, 124]], { dy: 0, duree: 700, saut: 18 });
  await envoi(S, lettre('', m[3], FOND[m[3]]), [[580, 124], [320, 124]], { dy: 0, duree: 700, saut: 18 });
}
const XA = 250, XB = 650, PILE4 = [['Transport (TCP/UDP)', VERT], ['Réseau (IP)', BLEU], ['Liaison', ORANGE]];
const pile4 = x => PILE4.map(([t, col], j) => `<rect x="${x - 85}" y="${250 + j * 28}" width="170" height="24" rx="5" fill="${FOND[col]}" stroke="${col}" stroke-width="1.5"/>`
  + txt(x, 266 + j * 28, t, `font-size="12" font-weight="700" fill="${col}"`)).join('');
async function socketEx(S, c) {
  const h = CARTE4('La socket : la porte entre le programme et le transport (diapos 99-101)')
    + boite4(XA - 80, 58, 160, 48, VERT, 'Processus A', 'émetteur') + boite4(XB - 80, 58, 160, 48, BLEU, 'Processus B', 'récepteur')
    + porte(XA, 160, 'socket A') + porte(XB, 160, 'socket B')
    + '<path d="M40 226H860" stroke="#9aa6bd" stroke-width="1.5" stroke-dasharray="6 5"/>'
    + txt(450, 218, 'au-dessus : le programme (espace utilisateur)', PETIT4) + txt(450, 244, 'au-dessous : le système d’exploitation', PETIT4)
    + pile4(XA) + pile4(XB) + `<g transform="translate(450 352) scale(.8)">${D.nuage}</g>` + txt(450, 356, 'réseau', PETIT4);
  S.dessine(`<g>${h}</g>`);
  if (c.anim) {
    const g = S.jeton(lettre('', VERT, FOND[VERT]), [XA, 82], 0);
    await S.voyage(g, [[XA, 82], [XA, 160], [XA, 318], [450, 340], [XB, 318], [XB, 160], [XB, 82]], { dy: 0, duree: 480, saut: 0 });
    g.remove();
  }
  if (c.anim || c.fait) S.dessine(txt(XB, 124, 'message reçu', `font-size="12.5" font-weight="800" fill="${VERT}"`));
}
const pin4 = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 26C-12 10-18 2-18-8a18 18 0 0 1 36 0c0 10-6 18-18 34z" fill="${BLEU}"/><circle cy="-8" r="7" fill="#fff"/></g>`;
function endpointEx(S, c) {
  const vI = c.vus.has('e-ip'), vP = c.vus.has('e-port'), T = 'font-size="13" fill="#1b2440"';
  let h = CARTE4('Adresser l’autre extrémité : un endpoint (diapo 102)')
    + case2('e-ip', 70, 62, 340, 178, vI, BLEU, pin4(118, 140) + tg(160, 104, '1. Adresse IP', `font-size="14" font-weight="800" fill="${BLEU}"`)
      + (vI ? tg(160, 132, 'identifie l’hôte', T) + tg(160, 152, 'sur le réseau', T) : tg(160, 140, '?', 'font-size="22" font-weight="800" fill="#c5cfe2"'))
      + tg(160, 208, 'Ex. : 192.168.1.10', `font-size="13" font-weight="700" fill="#1b2440" ${MONO}`))
    + txt(450, 164, '+', 'font-size="34" font-weight="800" fill="#1b2440"')
    + case2('e-port', 490, 62, 340, 178, vP, VIOLET, porte(540, 136, '') + tg(580, 104, '2. Numéro de port', `font-size="14" font-weight="800" fill="${VIOLET}"`)
      + (vP ? tg(580, 132, 'identifie le service,', T) + tg(580, 152, 'le processus, sur cet hôte', T) : tg(580, 140, '?', 'font-size="22" font-weight="800" fill="#c5cfe2"'))
      + tg(580, 208, 'Ex. : 8080', `font-size="13" font-weight="700" fill="#1b2440" ${MONO}`));
  if (c.fait) h += `<rect x="110" y="262" width="680" height="96" rx="12" fill="#f7f9fd" stroke="#c5cfe2" stroke-width="2"/>`
    + txt(450, 298, 'Adresse complète d’un endpoint = (adresse IP, numéro de port)', LAB4)
    + txt(450, 332, 'Exemple : (192.168.1.10, 8080)', `font-size="14" font-weight="800" fill="${BLEU}" ${MONO}`);
  S.dessine(`<g>${h}</g>`);
}
async function bindEx(S, c) {
  const libre = c.choix === 0, pris = c.choix === 1;
  let h = CARTE4('bind() : attacher sa socket à un port (exemple inventé)')
    + code4(54, 92, ["s.bind(('', 8080))"], c.choix == null ? [] : [0], 260) + tg(40, 134, 's : la socket du serveur', PETIT4)
    + `<rect x="370" y="62" width="490" height="300" rx="14" fill="#f7f9fd" stroke="#c5cfe2" stroke-width="2"/>`
    + tg(390, 88, 'machine 192.168.1.10', `font-size="13" font-weight="800" fill="#1b2440" ${MONO}`)
    + porte(470, 160, 'occupé', { c: '#9aa6bd', port: 'port 22' }) + porte(610, 160, 'occupé', { c: '#9aa6bd', port: 'port 80' })
    + porte(760, 160, libre ? 'ta socket' : pris ? 'autre processus' : 'libre ?', { c: libre ? '#2f7a57' : pris ? '#9aa6bd' : '#8b5a2b', port: 'port 8080' })
    + at4(130, 300, D.pc) + txt(130, 352, 'un client', LAB4);
  if (libre && !c.anim) h += `<path d="M175 320H760V236" fill="none" stroke="${VERT}" stroke-width="2.5" stroke-dasharray="7 6"/>` + D.fleche(760, 250, 760, 222, { couleur: VERT, ep: 2.5 })
    + tg(392, 312, 'les clients viennent à (192.168.1.10, 8080)', `font-size="12.5" font-weight="700" fill="${VERT}"`);
  if (pris) h += D.bulle(760, 100, 'déjà pris', { taille: 12.5, couleur: ROUGE }) + tg(40, 168, 'bind() renvoie une erreur :', `font-size="13" font-weight="800" fill="${ROUGE}"`)
    + tg(40, 188, 'le port est déjà utilisé', `font-size="13" fill="${ROUGE}"`);
  S.dessine(`<g>${h}</g>`);
  if (libre && c.anim) {
    await envoi(S, lettre('', VERT, FOND[VERT]), [[180, 320], [760, 320], [760, 200]], { dy: 0, duree: 600, saut: 0 });
    S.dessine(`<g><path d="M175 320H760V236" fill="none" stroke="${VERT}" stroke-width="2.5" stroke-dasharray="7 6"/>${D.fleche(760, 250, 760, 222, { couleur: VERT, ep: 2.5 })}`
      + tg(392, 312, 'les clients viennent à (192.168.1.10, 8080)', `font-size="12.5" font-weight="700" fill="${VERT}"`) + '</g>');
  }
}
/* étape 3 */
const BLOQ = ["nom = input('Ton prénom ? ')", "print('Bonjour', nom)"];
async function bloqueEx(S, c) {
  const etat = k => S.dessine(`<g>${CARTE4('Un appel bloquant (exemple inventé)') + code4(54, 96, BLOQ, k === 1 ? [0] : [], 380)
    + terminal(470, 70, 380, 'exemple.py', ['$ python3 exemple.py', ...(k === 1 ? ['Ton prénom ? '] : k === 2 ? ['Ton prénom ? Ada', 'Bonjour Ada'] : [])])
    + (k === 1 ? sablier(660, 196) + tg(54, 190, 'Le programme est arrêté sur la ligne 1 :', 'font-size="13" fill="#1b2440"') + tg(54, 210, 'il attend la saisie au clavier.', 'font-size="13" fill="#1b2440"') : '')
    + (k === 2 ? tg(54, 190, 'La réponse est arrivée :', 'font-size="13" fill="#1b2440"') + tg(54, 210, 'le programme a continué à la ligne 2.', 'font-size="13" fill="#1b2440"') : '')}</g>`);
  if (!c.anim) return void etat(c.fait ? 2 : 0);
  const g = etat(1); await S.pause(2200); g.remove();
  await S.apparait(etat(2), 400);
}
const BOUCLE = ['while True:', "    print('tic')", "print('fin')"];
async function boucleEx(S, c) {
  const etat = (n, hl) => S.dessine(`<g>${CARTE4('Une boucle sans fin (exemple inventé)') + code4(54, 96, BOUCLE, hl, 290)
    + `<path d="M318 122H364V92" fill="none" stroke="${ORANGE}" stroke-width="2.5"/>` + D.fleche(364, 92, 324, 92, { couleur: ORANGE, ep: 2.5 })
    + (n ? tg(352, 152, '← jamais atteinte', PETIT4) : '')
    + terminal(470, 70, 380, 'boucle.py', ['$ python3 boucle.py', ...Array(Math.min(n, 4)).fill('tic'), ...(n > 4 ? ['…  (sans fin)'] : [])])
    + (n > 4 ? tg(54, 214, 'Après le bloc indenté, retour à while True :', 'font-size="13" fill="#1b2440"') + tg(54, 234, 'le programme recommence, pour toujours.', 'font-size="13" fill="#1b2440"') : '')}</g>`);
  if (!c.anim) return void etat(c.fait ? 5 : 0, []);
  let g = etat(0, [0]);
  for (let n = 1; n <= 4; n++) { await S.pause(380); g.remove(); g = etat(n - 1, [1]); await S.pause(380); g.remove(); g = etat(n, [0]); }
  g.remove(); etat(5, []);
}
/* étape 4 */
const TY4 = ['SOCK_STREAM', 'SOCK_DGRAM'];
const octet4 = (x, y, t, col = BLEU) => `<g transform="translate(${x} ${y})"><rect x="-11" y="-11" width="22" height="22" rx="4" fill="#fff" stroke="${col}" stroke-width="2"/>${txt(0, 5, t, `font-size="13" font-weight="800" fill="${col}" ${MONO}`)}</g>`;
function typesEx(S, c) {
  const v0 = c.vus.has(0), v1 = c.vus.has(1);
  let h = CARTE4('Créer une socket : socket(famille, type)')
    + txt(450, 92, `s = socket(AF_INET, ${c.choix == null ? '?' : TY4[c.choix]})`, `font-size="17" font-weight="800" fill="#1b2440" ${MONO}`)
    + txt(450, 122, 'AF_INET : IPv4 (adresses Internet)', PETIT4)
    + case2('', 60, 146, 370, 214, c.choix === 0, VERT, v0 ? txt(245, 176, 'SOCK_STREAM', `font-size="15" font-weight="800" fill="${VERT}" ${MONO}`)
      + `<path d="M110 236H380" stroke="#86d6ac" stroke-width="26" stroke-linecap="round" opacity=".6"/>` + [...'flux'].map((t, j) => octet4(190 + j * 30, 236, t, VERT)).join('')
      + txt(245, 296, 'un flux d’octets, dans une connexion', 'font-size="13" fill="#1b2440"') + txt(245, 334, '→ socket TCP', `font-size="15" font-weight="800" fill="${VERT}"`) : vide4(245, 262))
    + case2('', 470, 146, 370, 214, c.choix === 1, BLEU, v1 ? txt(655, 176, 'SOCK_DGRAM', `font-size="15" font-weight="800" fill="${BLEU}" ${MONO}`)
      + [560, 655, 750].map(x => `<g transform="translate(${x} 240) scale(.7)">${lettre('', BLEU, FOND[BLEU])}</g>`).join('')
      + txt(655, 296, 'des datagrammes séparés, sans connexion', 'font-size="13" fill="#1b2440"') + txt(655, 334, '→ socket UDP', `font-size="15" font-weight="800" fill="${BLEU}"`) : vide4(655, 262));
  S.dessine(`<g>${h}</g>`);
}
async function portsEx(S, c) {
  const v0 = c.vus.has(0), v1 = c.vus.has(1), C = `font-size="12.5" font-weight="700" fill="#1b2440" ${MONO}`;
  let h = CARTE4('Qui choisit le numéro de port ? (exemple inventé)')
    + case2('', 60, 60, 370, 300, c.choix === 0, VIOLET, at4(245, 132, D.serveur) + txt(245, 186, 'serveur', LAB4) + txt(245, 226, "s.bind(('', 8080))", C)
      + (v0 ? txt(245, 306, 'fixé par le programme, avec bind() :', 'font-size="13" fill="#1b2440"') + txt(245, 328, 'les clients doivent le connaître', PETIT4) : ''))
    + case2('', 470, 60, 370, 300, c.choix === 1, ORANGE, at4(655, 132, D.pc) + txt(655, 186, 'client', LAB4) + txt(655, 226, 'socket(AF_INET, SOCK_DGRAM)', C) + txt(655, 246, 'pas de bind()', PETIT4)
      + (v1 ? txt(655, 306, 'un port libre, choisi par', 'font-size="13" fill="#1b2440"') + txt(655, 328, 'le système d’exploitation', PETIT4) : ''));
  S.dessine(`<g>${h}</g>`);
  const pil = [];
  if (v0) pil.push([0, S.dessine(`<g transform="translate(245 272)">${pilule('port 8080', VIOLET)}</g>`)]);
  if (v1) pil.push([1, S.dessine(`<g transform="translate(655 276)">${pilule('port 52044', ORANGE)}</g>`)]);
  if (c.anim) { const d = pil.find(p => p[0] === c.choix); if (d) await S.apparait(d[1], 500); }
}
/* étape 5 */
const PERS4 = '<circle cy="-24" r="14" fill="#f3d2b5" stroke="#1b2440" stroke-width="2"/><path d="M-24 28c0-22 10-32 24-32s24 10 24 32z" fill="#7c89a8"/>';
const lettre4 = t => `<g><rect x="-72" y="-22" width="144" height="44" rx="6" fill="#fff7e6" stroke="${ORANGE}" stroke-width="2"/><path d="M-70 -20L0 4 70 -20" fill="none" stroke="${ORANGE}" stroke-width="1.5" opacity=".5"/>${txt(0, 15, t, `font-size="11.5" font-weight="700" fill="#1b2440"`)}</g>`;
const MSG4 = ['allô ?', 'ça va ?', 'à demain'];
async function courrierEx(S, c) {
  const tel = c.choix === 0, let_ = c.choix === 1;
  let h = CARTE4('Avec ou sans connexion ? (comparaison inventée)') + at4(110, 200, PERS4) + txt(110, 252, 'toi', LAB4) + at4(790, 200, PERS4) + txt(790, 252, 'ton ami', LAB4);
  if (tel) h += `<path d="M150 210H750" stroke="${VERT}" stroke-width="4"/>` + `<g transform="translate(450 100)">${pilule('numéro composé une fois', VERT, '#fff', 12.5)}</g>`
    + txt(450, 300, 'la ligne est établie : on parle sans redonner le numéro', 'font-size="13" font-weight="700" fill="#1b2440"');
  if (let_) h += txt(450, 300, 'rien n’est établi : chaque lettre porte l’adresse', 'font-size="13" font-weight="700" fill="#1b2440"');
  if (c.choix == null) h += vide4(450, 210);
  S.dessine(`<g>${h}</g>`);
  if (c.choix == null) return;
  const X = [280, 450, 620], des = i => tel ? pilule(MSG4[i], '#fff', VERT, 12.5) : lettre4('à : 12 rue des Lilas');
  for (let i = 0; i < 3; i++) {
    const y = tel ? 180 : 196;
    if (c.anim) { const g = S.jeton(des(i), [170, y], 0); await S.voyage(g, [[170, y], [X[i], y]], { dy: 0, duree: 520, saut: 10 }); }
    else S.jeton(des(i), [X[i], y], 0);
  }
}
const SENDTO4 = "clientSocket.sendto('merci'.encode(), ('hostname', 12000))";
async function sendtoEx(S, c) {
  const pc = [120, 210], dns = [450, 322], srv = [790, 210], T = 'font-size="12.5" fill="#1b2440"';
  const base = CARTE4('sendto() : ce qui se passe à l’envoi (diapo 106)') + tg(40, 76, H.esc(SENDTO4), `font-size="13" font-weight="700" fill="#1b2440" ${MONO}`)
    + at4(...pc, D.pc) + txt(120, 262, 'client', LAB4) + at4(...dns, D.serveur) + txt(450, 378, 'serveur DNS', LAB4)
    + at4(...srv, D.serveur) + txt(790, 258, 'hostname', `font-size="13" font-weight="800" fill="#1b2440" ${MONO}`);
  const t1 = tg(40, 120, "1. 'merci' → b'merci'", `font-size="12.5" font-weight="700" fill="${BLEU}" ${MONO}`) + tg(40, 140, 'encode() : texte → octets', T);
  const t2 = tg(520, 318, '2. nom → adresse IP :', `font-size="12.5" font-weight="700" fill="${ROUGE}"`) + tg(520, 338, 'requête DNS, automatique', T);
  const t3 = D.fleche(168, 222, 742, 222, { couleur: BLEU, ep: 2.5 }) + txt(450, 246, '3. à : (adresse IP de hostname, port 12000)', `font-size="12.5" font-weight="700" fill="${BLEU}"`);
  if (!c.anim) {
    S.dessine(`<g>${base + (c.fait ? t1 + t2 + t3 : '')}</g>`);
    if (c.fait) S.jeton(lettre("b'merci'", BLEU, FOND[BLEU]), [450, 196], 0);
    return;
  }
  S.dessine(`<g>${base}</g>`);
  await S.apparait(S.dessine(t1), 500); await S.pause(500);
  await envoi(S, Q('hostname ?'), [[160, 250], [420, 300]], { dy: 0, duree: 700, saut: 14 });
  await envoi(S, R('adresse IP'), [[420, 300], [160, 250]], { dy: 0, duree: 700, saut: 14 });
  await S.apparait(S.dessine(t2), 400);
  S.dessine(t3);
  const g = S.jeton(lettre("b'merci'", BLEU, FOND[BLEU]), [180, 196], 0);
  await S.voyage(g, [[180, 196], [450, 196]], { dy: 0, duree: 800, saut: 14 });
}
/* étape 6 */
async function enveloppeEx(S, c) {
  const recto = c.choix === 0, verso = c.choix === 1;
  let h = CARTE4('Pour répondre à une lettre (comparaison inventée)')
    + `<rect x="250" y="80" width="400" height="200" rx="12" fill="#fff7e6" stroke="${ORANGE}" stroke-width="2.5"/>`;
  if (c.choix == null) h += vide4(450, 192);
  if (recto) h += `<rect x="578" y="96" width="52" height="58" rx="4" fill="#fde2e0" stroke="${ROUGE}" stroke-width="2" stroke-dasharray="4 3"/>`
    + tg(300, 206, 'Destinataire :', 'font-size="13" font-weight="800" fill="#1b2440"') + tg(300, 232, '12 rue des Lilas', 'font-size="15" fill="#1b2440"')
    + txt(450, 326, 'cette adresse guide la lettre jusqu’au destinataire', 'font-size="13" font-weight="700" fill="#1b2440"');
  if (verso) h += `<path d="M252 82L450 182 648 82" fill="none" stroke="${ORANGE}" stroke-width="2"/>`
    + tg(300, 236, 'Expéditeur :', 'font-size="13" font-weight="800" fill="#1b2440"') + tg(300, 260, '3 place du Port', 'font-size="15" fill="#1b2440"')
    + txt(450, 326, 'pour répondre, on écrit à cette adresse', `font-size="13" font-weight="700" fill="${VERT}"`);
  const g = S.dessine(`<g>${h}</g>`);
  if (c.anim && c.choix != null) await S.apparait(g, 400);
}
const CH4 = 8.43, RV4 = "modifiedMessage, serverAddress = clientSocket.recvfrom(2048)";
function recvfromEx(S, c) {
  const vM = c.vus.has('r-msg'), vA = c.vus.has('r-adr'), x0 = 60, y = 112, M = `font-size="14" font-weight="700" fill="#1b2440" ${MONO}`, T = 'font-size="13" fill="#1b2440"';
  const morceau = (k, i0, n, vu, col) => `<g data-k="${k}"><rect class="cadre" x="${x0 + i0 * CH4 - 4}" y="${y - 19}" width="${n * CH4 + 8}" height="27" rx="5" fill="${vu ? FOND[col] : '#fff'}" stroke="${col}" stroke-width="${vu ? 2 : 1.2}"/>`
    + tg(x0 + i0 * CH4, y, RV4.slice(i0, i0 + n), M) + '</g>';
  let h = CARTE4('Le client reçoit la réponse : recvfrom() (diapo 106)')
    + morceau('r-msg', 0, 15, vM, VERT) + tg(x0 + 15 * CH4, y, ',', M) + morceau('r-adr', 17, 13, vA, VIOLET) + tg(x0 + 31 * CH4, y, RV4.slice(31), M)
    + `<rect x="40" y="170" width="330" height="104" rx="12" fill="${vM ? FOND[VERT] : '#fafbfe'}" stroke="${vM ? VERT : '#c5cfe2'}" stroke-width="1.5"/>`
    + `<rect x="400" y="170" width="460" height="104" rx="12" fill="${vA ? FOND[VIOLET] : '#fafbfe'}" stroke="${vA ? VIOLET : '#c5cfe2'}" stroke-width="1.5"/>`
    + `<path d="M123 124L160 168M258 124L520 168" stroke="#9aa6bd" stroke-width="2" stroke-dasharray="4 4"/>`
    + (vM ? tg(56, 198, 'modifiedMessage', `font-size="13" font-weight="800" fill="${VERT}" ${MONO}`) + tg(56, 222, 'le message reçu, en octets :', T) + tg(56, 248, "b'MERCI'", `font-size="13" font-weight="700" fill="#1b2440" ${MONO}`) : vide4(205, 232))
    + (vA ? tg(416, 198, 'serverAddress', `font-size="13" font-weight="800" fill="${VIOLET}" ${MONO}`) + tg(416, 222, 'l’adresse de l’expéditeur du message :', T)
      + tg(416, 248, '(adresse IP du serveur, 12000)', `font-size="13" font-weight="700" fill="#1b2440" ${MONO}`) : vide4(630, 232));
  if (c.fait) h += txt(450, 320, 'recvfrom(2048) lit au plus 2048 octets et renvoie deux valeurs.', 'font-size="13" font-weight="700" fill="#1b2440"')
    + txt(450, 344, 'Ici, l’expéditeur du message est le serveur.', PETIT4);
  S.dessine(`<g>${h}</g>`);
}
/* étape 7 */
const TX4 = [["'merci'", 'encode()', "b'merci'", 'texte → octets', BLEU], ["b'merci'", 'decode()', "'merci'", 'octets → texte', VERT], ["'merci'", 'upper()', "'MERCI'", 'en majuscules', VIOLET]];
async function texteEx(S, c) {
  let h = CARTE4('Texte et octets (exemple : merci)');
  const fins = [];
  TX4.forEach(([a, m, b, d, col], i) => {
    const y = 96 + i * 92, vu = c.vus.has(i), V = `font-size="16" font-weight="800" ${MONO}`;
    h += case2('', 60, y - 34, 780, 70, c.choix === i, col, txt(190, y + 6, a, `${V} fill="#1b2440"`) + D.fleche(300, y, 560, y, { couleur: col, ep: 2.5 })
      + txt(430, y - 10, m, `font-size="14" font-weight="800" fill="${col}" ${MONO}`) + (vu ? txt(430, y + 22, d, PETIT4) : ''));
    fins.push([i, vu ? txt(690, y + 6, b, `${V} fill="${col}"`) : vide4(690, y + 10)]);
  });
  S.dessine(`<g>${h}</g>`);
  for (const [i, f] of fins) { const g = S.dessine(f); if (c.anim && i === c.choix) await S.apparait(g, 500); }
}
async function repondreEx(S, c) {
  const fin = c.anim || c.fait;
  S.dessine(`<g>${CARTE4('Le serveur répond à l’expéditeur (diapo 107)') + at4(150, 220, D.pc) + txt(150, 272, 'client', LAB4) + txt(150, 292, '(IP du client, 52044)', `font-size="12" fill="${GRIS}" ${MONO}`)
    + at4(750, 220, D.serveur) + txt(750, 268, 'serveur', LAB4) + txt(750, 288, 'port 12000', `font-size="12" fill="${GRIS}" ${MONO}`)
    + `<g transform="translate(560 96)">${pilule('expéditeur : (IP du client, 52044)', GRIS, '#fff', 12)}</g>`}</g>`);
  S.jeton(lettre("b'merci'", BLEU, FOND[BLEU]), [680, 150], 0);
  if (!fin) return;
  const t = D.fleche(704, 232, 196, 232, { couleur: VERT, ep: 2.5 }) + txt(450, 256, "sendto(b'MERCI', clientAddress)", `font-size="12.5" font-weight="700" fill="${VERT}" ${MONO}`);
  if (c.anim) {
    const g = S.jeton(lettre("b'MERCI'", VERT, FOND[VERT]), [690, 196], 0);
    await S.voyage(g, [[690, 196], [230, 196]], { dy: 0, duree: 1100, saut: 18 });
    S.dessine(t); await S.apparait(S.dessine(txt(450, 330, 'UDP : pas d’accusé de réception, le serveur n’attend aucune confirmation', 'font-size="13" font-weight="700" fill="#1b2440"')), 500);
  } else {
    S.jeton(lettre("b'MERCI'", VERT, FOND[VERT]), [230, 196], 0);
    S.dessine(`<g>${t + txt(450, 330, 'UDP : pas d’accusé de réception, le serveur n’attend aucune confirmation', 'font-size="13" font-weight="700" fill="#1b2440"')}</g>`);
  }
}
/* étape 9 */
const ECOUTE4 = ['s = socket(AF_INET, SOCK_STREAM)', "s.bind(('', 8080))", 's.listen(1)'];
async function ecouteEx(S, c) {
  const apres = c.choix === 1;
  let h = CARTE4('Une socket TCP de serveur (exemple inventé : port 8080)') + code4(54, 92, ECOUTE4, c.choix == null ? [] : [apres ? 2 : 1], 330)
    + (c.choix === 0 ? tg(380, 144, '← pas encore exécutée', PETIT4) : '')
    + at4(780, 200, D.serveur) + txt(780, 248, 'serveur TCP', LAB4)
    + (apres ? `<ellipse cx="620" cy="198" rx="44" ry="46" fill="#ffd84d" opacity=".5"/>` : '') + porte(620, 200, 'socket d’écoute', PORTE_ECOUTE)
    + at4(150, 300, D.pc) + txt(150, 352, 'un client', LAB4);
  S.dessine(`<g>${h}</g>`);
  if (c.choix == null) return;
  if (c.anim) await envoi(S, pilule('demande de connexion', BLEU, '#fff', 12), [[190, 290], [560, 230]], { dy: 0, duree: 900, saut: 16 });
  const r = S.dessine(apres ? txt(560, 300, 'reçue : la socket est en écoute', `font-size="13" font-weight="800" fill="${VERT}"`)
    : `<g><path d="M550 218l24 24M574 218l-24 24" stroke="${ROUGE}" stroke-width="4" stroke-linecap="round"/>${txt(560, 300, 'refusée : personne n’écoute', `font-size="13" font-weight="800" fill="${ROUGE}"`)}</g>`);
  if (c.anim) await S.apparait(r, 400);
}
async function accueilEx(S, c) {
  const fin = c.anim || c.fait, cnx = '<path d="M239 270H621" stroke="#86d6ac" stroke-width="22" opacity=".55"/>';
  S.dessine(`<g>${CARTE4('accept() : une nouvelle socket pour un client (diapo 108)') + at4(220, 130, D.pc) + txt(220, 182, 'client', LAB4)
    + porte(220, 270, 'socket du client') + at4(800, 190, D.serveur) + txt(800, 238, 'serveur', LAB4) + porte(640, 110, 'socket d’écoute', PORTE_ECOUTE)}</g>`);
  if (!fin) return void S.dessine(sablier(730, 104) + txt(730, 160, 'accept()', `font-size="12" font-weight="700" fill="${GRIS}" ${MONO}`));
  const reste = `${cnx}${porte(640, 270, 'socket de connexion', PORTE_CNX)}`
    + D.fleche(245, 250, 612, 128, { couleur: BLEU, ep: 2, pointille: true }) + txt(392, 168, 'demande de connexion', `font-size="12.5" font-weight="700" fill="${BLEU}"`)
    + txt(430, 248, 'les données passent par la nouvelle socket', `font-size="12.5" font-weight="700" fill="${VERT}"`);
  if (!c.anim) return void S.dessine(`<g>${reste}</g>`);
  const sab = S.dessine(sablier(730, 104));
  await envoi(S, pilule('demande de connexion', BLEU, '#fff', 12), [[250, 248], [610, 130]], { dy: 0, duree: 1000, saut: 10 });
  sab.remove();
  await S.apparait(S.dessine(`<g>${reste}</g>`), 600);
  await envoi(S, pilule('données', VERT, '#fff', 12), [[250, 270], [630, 270]], { dy: 0, duree: 900, saut: 0 });
}
/* étape 10 */
const HS4 = [['SYN', 'je veux me connecter', 240, 120, 660, 170, 80], ['SYN+ACK', 'd’accord', 660, 190, 240, 240, 680], ['ACK', 'bien reçu', 240, 260, 660, 310, 80]];
async function poigneeEx(S, c) {
  let h = CARTE4('La poignée de main en trois temps (chapitre 1, diapo 69)') + boite4(170, 56, 140, 36, BLEU, 'client') + boite4(560, 56, 200, 36, VERT, 'serveur (port 8080)')
    + '<path d="M240 96V340M660 96V340" stroke="#9aa6bd" stroke-width="2" stroke-dasharray="5 5"/>';
  const n = c.choix ?? -1;
  HS4.forEach(([t, note, x1, y1, x2, y2, xn], i) => {
    if (i > n || (c.anim && i === n)) return;
    h += D.fleche(x1, y1, x2, y2, { couleur: i === 1 ? VERT : BLEU, ep: 2.5 }) + `<g transform="translate(450 ${(y1 + y2) / 2})">${pilule(t, i === 1 ? VERT : BLEU, '#fff', 12)}</g>`
      + tg(xn, (y1 + y2) / 2 - 18, note, PETIT4);
  });
  if (n === 2 && !c.anim) h += txt(450, 368, 'connexion établie : les données peuvent passer', `font-size="13.5" font-weight="800" fill="${VERT}"`);
  S.dessine(`<g>${h}</g>`);
  if (!c.anim || n < 0) return;
  const [t, note, x1, y1, x2, y2, xn] = HS4[n];
  await envoi(S, pilule(t, n === 1 ? VERT : BLEU, '#fff', 12), [[x1, y1], [x2, y2]], { dy: 0, duree: 900, saut: 0 });
  S.dessine(`<g>${D.fleche(x1, y1, x2, y2, { couleur: n === 1 ? VERT : BLEU, ep: 2.5 })}<g transform="translate(450 ${(y1 + y2) / 2})">${pilule(t, n === 1 ? VERT : BLEU, '#fff', 12)}</g>${tg(xn, (y1 + y2) / 2 - 18, note, PETIT4)}`
    + (n === 2 ? txt(450, 368, 'connexion établie : les données peuvent passer', `font-size="13.5" font-weight="800" fill="${VERT}"`) : '') + '</g>');
}
const CLI4 = [['A', 200], ['B', 320]];
async function deuxClientsEx(S, c) {
  const fin = c.anim || c.fait;
  S.dessine(`<g>${CARTE4('Deux clients, un serveur TCP (diapo 111)') + porte(660, 92, 'socket d’écoute', PORTE_ECOUTE)
    + CLI4.map(([n, y]) => porte(250, y, 'client ' + n) + at4(110, y, D.pc)).join('')}</g>`);
  const tuyauX = y => `<path d="M269 ${y}H641" stroke="#86d6ac" stroke-width="18" opacity=".55"/>`;
  const cnx = ([n, y]) => `<g>${tuyauX(y)}${porte(660, y, 'connexion ' + n, PORTE_CNX)}</g>`;
  if (!fin) return void S.dessine(sablier(770, 90));
  if (!c.anim) { CLI4.forEach(k => S.dessine(cnx(k))); return; }
  for (const k of CLI4) {
    const sab = S.dessine(sablier(770, 90));
    await envoi(S, pilule('connexion ?', BLEU, '#fff', 12), [[270, k[1] - 10], [630, 110]], { dy: 0, duree: 900, saut: 10 });
    sab.remove();
    await S.apparait(S.dessine(cnx(k)), 500);
  }
}
/* étape 11 */
async function fluxEx(S, c) {
  const fin = c.anim || c.fait;
  S.dessine(`<g>${CARTE4('Un flux d’octets dans la connexion (diapo 108)') + '<path d="M190 200H710" stroke="#86d6ac" stroke-width="58" stroke-linecap="round" opacity=".5"/>'
    + porte(170, 200, 'socket du client') + porte(730, 200, 'socket de connexion', PORTE_CNX)
    + tg(220, 156, 'vers le serveur →', `font-size="12.5" font-weight="700" fill="${BLEU}"`) + tg(560, 256, '← vers le client', `font-size="12.5" font-weight="700" fill="${VERT}"`)}</g>`);
  const aller = [...'merci'], retour = [...'MERCI'];
  if (!fin) return;
  if (c.anim) {
    for (let j = 0; j < 5; j++) { const g = S.jeton(octet4(0, 0, aller[j]), [215, 186], 0); S.voyage(g, [[215, 186], [690 - (4 - j) * 28, 186]], { dy: 0, duree: 1100, saut: 0 }).catch(() => {}); await S.pause(260); }
    await S.pause(1000);
    for (let j = 0; j < 5; j++) { const g = S.jeton(octet4(0, 0, retour[j], VERT), [685, 214], 0); S.voyage(g, [[685, 214], [210 + (4 - j) * 28, 214]], { dy: 0, duree: 1100, saut: 0 }).catch(() => {}); await S.pause(260); }
    await S.pause(1000);
  } else {
    aller.forEach((t, j) => S.jeton(octet4(0, 0, t), [690 - (4 - j) * 28, 186], 0));
    retour.forEach((t, j) => S.jeton(octet4(0, 0, t, VERT), [210 + (4 - j) * 28, 214], 0));
  }
  S.dessine(txt(450, 300, 'les octets sortent dans l’ordre où ils sont entrés, dans les deux sens', 'font-size="13" font-weight="700" fill="#1b2440"'));
}
const MET4 = [
  [['socket(AF_INET, SOCK_DGRAM)', 'sendto(données, (nom, port))', 'recvfrom(2048)', 'close()'], [1],
    ['socket(AF_INET, SOCK_DGRAM)', "bind(('', port))", 'recvfrom(2048)', 'sendto(réponse, clientAddress)'], [3]],
  [['socket(AF_INET, SOCK_STREAM)', 'connect((nom, port))', 'send(données)', 'recv(1024)', 'close()'], [1],
    ['socket(AF_INET, SOCK_STREAM)', "bind(('', port))", 'listen(1)', 'accept() → connectionSocket', 'connectionSocket.recv(1024)', 'connectionSocket.send(réponse)', 'connectionSocket.close()'], []]];
function methodesEx(S, c) {
  let h = CARTE4(`Les méthodes ${c.choix == null ? 'en UDP et en TCP' : c.choix ? 'en TCP' : 'en UDP'} (diapos 105-111)`) + titreSc(240, 76, 'Client') + titreSc(660, 76, 'Serveur');
  if (c.choix == null) h += vide4(240, 200) + vide4(660, 200);
  else {
    const [cl, hc, sv, hs] = MET4[c.choix];
    h += lignes2(70, 112, cl, { pas: 26, hl: hc, larg: 340, couleur: ORANGE }) + lignes2(490, 112, sv, { pas: 26, hl: hs, larg: 340, couleur: ORANGE })
      + txt(450, 316, 'surligné : là où apparaît l’adresse de l’autre extrémité', PETIT4)
      + (c.choix ? txt(450, 340, 'send() se fait sur connectionSocket, pas sur la socket d’écoute (diapo 111)', PETIT4) : '');
  }
  S.dessine(`<g>${h}</g>`);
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
      cours: [
        { source: 'diapos 97-98',
          texte: 'Une application réseau est composée de <b>plusieurs processus</b> (des programmes en cours d’exécution) qui communiquent par des messages. Le cours montre deux modèles.',
          faire: 'Bascule entre les deux modèles.',
          action: { bascule: ['Client-serveur', 'Pair-à-pair (P2P)'] },
          apres: ['Le <b>client</b> initie la communication ; le <b>serveur</b> attend et reçoit les demandes. Ce ne sont pas des programmes uniques : chacun est écrit, compilé et exécuté séparément, et devient un processus quand il tourne.',
            'En pair-à-pair, chaque pair est un processus qui envoie et reçoit. Dans les deux modèles : des processus sur des hôtes différents, qui communiquent en échangeant des messages.'],
          scene: modelesEx,
          panneau: c => H.table(['Modèle', 'Qui fait quoi ?'], ordreVus(c).map(i => [['Client-serveur', 'le client initie ; le serveur attend les demandes'], ['Pair-à-pair', 'chaque pair envoie et reçoit']][i])),
          panneauTitre: 'Le carnet' },
        { source: 'diapos 97 et 99-101',
          texte: 'Internet est complexe, mais une application peut masquer cette complexité : elle n’a besoin de connaître que les services du transport et l’interface (API) qui y donne accès. Cette API s’appelle la <b>socket</b>.',
          faire: 'Clique sur « Envoyer un message ».',
          action: { bouton: 'Envoyer un message' },
          apres: 'Le processus envoie et reçoit ses messages à travers sa <b>socket</b> : la porte de communication entre le programme (couche application, espace utilisateur) et la couche transport (TCP ou UDP, dans le système d’exploitation). <b>Deux sockets</b> dans toute communication : une côté émetteur, une côté récepteur. Le réseau en dessous assure l’acheminement.',
          scene: socketEx,
          panneau: c => defs2('La socket', c.fait ? [['Socket', 'porte entre l’application (espace utilisateur) et le transport (système d’exploitation).'], ['Deux sockets', 'une côté émetteur, une côté récepteur.'], ['En dessous', 'transport, réseau (IP), liaison : l’acheminement.']] : []),
          panneauTitre: 'Le carnet' },
        { source: 'diapo 102',
          texte: 'Pour envoyer un message à l’autre extrémité, il faut son <b>adresse</b>. Exemple du cours : un service de la machine 192.168.1.10.',
          faire: 'Clique sur les deux informations.',
          action: { clic: ['e-ip', 'e-port'] },
          apres: 'Une socket est identifiée par deux informations : l’<b>adresse IP</b> (l’hôte) et le <b>numéro de port</b> (le service, ou le processus, sur cet hôte). Adresse complète d’un endpoint : (adresse IP, numéro de port).',
          scene: endpointEx,
          panneau: c => defs2('Endpoint', vusDe(c, ['e-ip', 'e-port']).map(k => k === 'e-ip' ? ['Adresse IP', 'identifie l’hôte : 192.168.1.10.'] : ['Numéro de port', 'identifie le service sur cet hôte : 8080.'])),
          panneauTitre: 'Le carnet' },
        { source: 'diapos 102 et 107',
          texte: 'Un serveur doit être joignable à une adresse connue. La méthode <code>bind()</code> associe sa socket à un numéro de port. Exemple : un serveur qui veut le port 8080.',
          faire: 'Bascule entre les deux cas.',
          action: { bascule: ['Port 8080 libre', 'Port 8080 déjà pris'] },
          apres: ['<code>bind()</code> attache la socket au port 8080 de la machine. Les clients savent où joindre ce service : (192.168.1.10, 8080).',
            'Le port est déjà utilisé par un autre processus : <code>bind()</code> renvoie une erreur. Le code du cours ne vérifie pas les erreurs, ce qu’il devrait faire (remarque de la diapo 107).'],
          scene: bindEx,
          panneau: c => H.table(['Port 8080', 'bind()'], ordreVus(c).map(i => [['libre', 'réussit : la socket est attachée au port'], ['déjà pris', 'erreur : port déjà utilisé']][i])),
          panneauTitre: 'Le carnet' }],
      texte: r => `Retour à la mission : le serveur démarre le premier. Ligne 3 : il crée sa socket UDP. Ligne 4 : <code>bind</code>.` + code('serveur_udp.py', UDP_SRV, [2, 3]),
      q: { p: "Pourquoi le serveur appelle-t-il <code>bind(('', serverPort))</code> ?", colonne: true, o: [
        ['Pour attacher sa socket au port 12000, où les clients le trouveront', true, "Le serveur doit être joignable à une adresse connue : son IP + le port 12000. Si le port était déjà pris, bind() échouerait."],
        ['Pour se connecter au client', false, "En UDP il n'y a aucune connexion. Et le serveur ne connaît pas encore ses clients."],
        ["Pour choisir l'adresse IP du client", false, "Le serveur ne choisit rien pour le client : il apprendra son adresse en recevant un datagramme."]] },
      scene(S, r) { decor4(S, 1, r.repondu); S.halo('srv'); S.dessine(porte(...PC4.srv, 'serverSocket', { port: r.repondu ? 'port 12000' : '' })); } },
    { titre: 'Serveur UDP : attendre',
      cours: [
        { source: 'diapos 107 et 111',
          texte: 'Certaines lignes d’un programme ne se terminent pas tout de suite : elles attendent quelque chose qui vient de l’extérieur.',
          faire: 'Lance le programme.',
          action: { bouton: 'Lancer le programme' },
          apres: 'Sur la ligne 1, le programme s’arrête : <code>input()</code> <b>bloque</b> tant que l’utilisateur n’a rien tapé. Il ne plante pas et ne saute pas la ligne : il attend. Dès que la réponse arrive, il passe à la ligne 2. Le cours dit la même chose d’<code>accept()</code> (diapo 111) : « cette méthode bloque jusqu’à… ».',
          scene: bloqueEx,
          panneau: c => defs2('Appel bloquant', c.fait ? [['input()', 'attend la saisie au clavier : le programme reste sur la ligne.'], ['Ensuite', 'la donnée arrive, le programme continue.']] : []),
          panneauTitre: 'Le carnet' },
        { source: 'diapo 107',
          texte: 'Une boucle <code>while</code> répète un bloc de lignes tant que sa condition est vraie.',
          faire: 'Lance le programme.',
          action: { bouton: 'Lancer' },
          apres: '<code>while True</code> : la condition est toujours vraie. Le programme répète le bloc indenté sans fin, et la ligne <code>print(\'fin\')</code> n’est jamais atteinte. L’organigramme du serveur UDP (diapo 107) boucle de la même façon : après avoir répondu, « continuer à servir d’autres requêtes ? oui » ramène à l’attente d’un message.',
          scene: boucleEx,
          panneau: c => defs2('La boucle', c.fait ? [['while True:', 'répète le bloc indenté sans fin.'], ['À la fin du bloc', 'retour en haut de la boucle.']] : []),
          panneauTitre: 'Le carnet' }],
      texte: `Retour à la mission : ligne 5, le serveur affiche un message. Ligne 6 : <code>while True</code>. Ligne 7 : <code>recvfrom(2048)</code> lit un datagramme de 2048 octets au plus.` + code('serveur_udp.py', UDP_SRV, [4, 5, 6]),
      q: { p: "Le serveur arrive à <code>recvfrom(2048)</code> et aucun client n'a encore écrit. Que fait-il ?", colonne: true, o: [
        ["Il attend : l'appel bloque jusqu'à l'arrivée d'un datagramme", true, "Le programme reste sur la ligne 7 tant que rien n'arrive. Il ne consomme rien, il patiente."],
        ["Il s'arrête avec une erreur : il n'y a rien à lire", false, "recvfrom ne renvoie pas d'erreur quand rien n'est arrivé : il attend."],
        ['Il renvoie un message vide au client', false, "Il ne connaît encore aucun client : il ne peut rien envoyer."]] },
      scene(S, r) { decor4(S, 2, r.repondu); S.halo('srv'); S.dessine(porte(...PC4.srv, 'serverSocket', { port: 'port 12000' })); if (r.repondu) S.dessine(sablier(598, 112)); } },
    { titre: 'Client UDP : sa socket',
      cours: [
        { source: 'diapos 105 et 110',
          texte: 'Une socket se crée avec <code>socket(famille, type)</code>. La famille <code>AF_INET</code> veut dire IPv4. Le type choisit le <b>transport</b> : la socket est entre l’application et le transport, elle ne choisit pas un protocole d’application comme HTTP.',
          faire: 'Bascule entre les deux types.',
          action: { bascule: ['SOCK_STREAM', 'SOCK_DGRAM'] },
          apres: ['<code>SOCK_STREAM</code> : un flux d’octets dans une connexion, donc une socket <b>TCP</b> (remarque de la diapo 110).',
            '<code>SOCK_DGRAM</code> : des datagrammes envoyés un par un, sans connexion, donc une socket <b>UDP</b>.'],
          scene: typesEx,
          panneau: c => H.table(['Type', 'Transport'], ordreVus(c).map(i => [['<code>SOCK_STREAM</code>', 'TCP : flux d’octets, connexion'], ['<code>SOCK_DGRAM</code>', 'UDP : datagrammes, sans connexion']][i])),
          panneauTitre: 'Le carnet' },
        { source: 'diapos 105-107',
          texte: 'Chaque socket a un numéro de port. Mais qui le choisit ?',
          faire: 'Bascule entre le serveur et le client.',
          action: { bascule: ['Le serveur', 'Le client'] },
          apres: ['Le serveur appelle <code>bind()</code> : son port est fixé par le programme, et les clients doivent le connaître.',
            'Le client n’appelle pas <code>bind()</code> : le système d’exploitation donne à sa socket un port libre (ici 52044).'],
          scene: portsEx,
          panneau: c => H.table(['', 'Port', 'Choisi par'], ordreVus(c).map(i => [['Serveur', '8080', 'le programme, avec <code>bind()</code>'], ['Client', '52044', 'le système d’exploitation']][i])),
          panneauTitre: 'Le carnet' }],
      texte: `Retour à la mission, côté client. Lignes 2 et 3 : le nom et le port du serveur. Ligne 4 : la socket du client, sans <code>bind</code>.` + code('client_udp.py', UDP_CLI, [1, 2, 3]),
      q: { p: "<code>socket(AF_INET, SOCK_DGRAM)</code> : quel transport le client choisit-il ?", o: [
        ['UDP', true, "SOCK_DGRAM = des datagrammes, donc UDP. En TCP, on écrirait SOCK_STREAM."],
        ['TCP', false, "TCP s'écrit SOCK_STREAM : un flux d'octets dans une connexion."],
        ['HTTP', false, "HTTP est un protocole d'application ; une socket choisit un transport : UDP ou TCP."]] },
      scene(S, r) {
        decor4(S, 3, r.repondu); S.dessine(porte(...PC4.srv, 'serverSocket', { port: 'port 12000' }) + sablier(598, 112));
        S.halo('cli'); if (r.repondu) S.dessine(porte(...PC4.cli, 'clientSocket'));
      } },
    { titre: 'Client UDP : envoyer',
      cours: [
        { source: 'diapo 104 (comparaison inventée)',
          texte: 'Deux façons d’envoyer plusieurs messages à la même personne.',
          faire: 'Bascule entre les deux cas.',
          action: { bascule: ['Au téléphone', 'Par lettres'] },
          apres: ['Au téléphone, on compose le numéro <b>une fois</b> : la ligne est établie, puis on parle sans le redonner. C’est un service <b>avec connexion</b>.',
            'Par courrier, rien n’est établi à l’avance : <b>chaque lettre</b> porte l’adresse du destinataire, et la poste ne garde aucun lien entre deux lettres. C’est un service <b>sans connexion</b>.'],
          scene: courrierEx,
          panneau: c => H.table(['Service', 'L’adresse est donnée…'], ordreVus(c).map(i => [['téléphone : avec connexion', 'une fois, à l’établissement'], ['courrier : sans connexion', 'sur chaque message']][i])),
          panneauTitre: 'Le carnet' },
        { source: 'diapo 106',
          texte: 'La méthode <code>sendto(message, (nom_serveur, port))</code> envoie un datagramme. Exemple : le mot <code>merci</code>.',
          faire: 'Clique sur « Envoyer ».',
          action: { bouton: 'Envoyer' },
          apres: '<code>encode()</code> transforme le texte en octets (bytes) : <code>b\'merci\'</code>. On donne à <code>sendto()</code> le <b>nom</b> du serveur, pas son adresse IP : la conversion du nom en adresse IP se fait automatiquement dans <code>sendto()</code>, par une requête DNS. Le datagramme part avec l’adresse IP et le port du serveur.',
          scene: sendtoEx,
          panneau: c => defs2('sendto()', c.fait ? [['encode()', 'texte → octets : <code>b\'merci\'</code>.'], ['Nom → IP', 'requête DNS automatique, dans sendto().'], ['Le datagramme', 'porte l’IP et le port du serveur.']] : []),
          panneauTitre: 'Le carnet' }],
      texte: `Retour à la mission : ligne 5, l'utilisateur tape <code>salut</code>. Ligne 6 : <code>encode()</code>, puis <code>sendto</code> envoie le datagramme.` + code('client_udp.py', UDP_CLI, [4, 5]),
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
      cours: [
        { source: 'diapo 104 (comparaison inventée)',
          texte: 'Tu reçois une lettre et tu veux répondre. Où trouver l’adresse ?',
          faire: 'Regarde les deux faces de l’enveloppe.',
          action: { bascule: ['Recto', 'Verso'] },
          apres: ['Le recto porte l’adresse du <b>destinataire</b> : c’est elle qui guide la lettre.',
            'Le verso porte l’adresse de l’<b>expéditeur</b>. Sans lien établi entre vous, c’est la seule façon de savoir à qui répondre.'],
          scene: enveloppeEx,
          panneau: c => H.table(['Face', 'Adresse', 'Sert à'], ordreVus(c).map(i => [['recto', 'du destinataire', 'acheminer la lettre'], ['verso', 'de l’expéditeur', 'répondre']][i])),
          panneauTitre: 'Le carnet' },
        { source: 'diapo 106',
          texte: 'Côté client, à la ligne 7, le client attend la réponse du serveur avec <code>recvfrom(2048)</code>.',
          faire: 'Clique sur les deux variables à gauche du signe =.',
          action: { clic: ['r-msg', 'r-adr'] },
          apres: '<code>recvfrom()</code> renvoie <b>deux valeurs</b> : le message reçu, et l’adresse de l’<b>expéditeur</b> de ce message. Ici, côté client, l’expéditeur est le serveur.',
          scene: recvfromEx,
          panneau: c => defs2('recvfrom(2048)', vusDe(c, ['r-msg', 'r-adr']).map(k => k === 'r-msg' ? ['<code>modifiedMessage</code>', 'le message reçu, en octets.'] : ['<code>serverAddress</code>', 'l’adresse de l’expéditeur : (IP du serveur, 12000).'])),
          panneauTitre: 'Le carnet' }],
      texte: `Retour à la mission : le datagramme arrive, <code>recvfrom</code> se débloque et renvoie deux valeurs, le message et <code>clientAddress</code>.` + code('serveur_udp.py', UDP_SRV, [6]),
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
      cours: [
        { source: 'diapo 107',
          texte: 'Le réseau transporte des octets, le programme manipule du texte. Trois méthodes Python, sur l’exemple <code>merci</code>.',
          faire: 'Essaie les trois méthodes.',
          action: { bascule: ['encode()', 'decode()', 'upper()'] },
          apres: ['<code>encode()</code> : du texte vers des octets (bytes), la forme que transporte le réseau.', '<code>decode()</code> : des octets vers du texte, à la réception.', '<code>upper()</code> : met le texte en majuscules.'],
          scene: texteEx,
          panneau: c => H.table(['Méthode', 'Avant', 'Après'], ordreVus(c).map(i => [`<code>${TX4[i][1]}</code>`, `<code>${H.esc(TX4[i][0])}</code>`, `<code>${H.esc(TX4[i][2])}</code>`])),
          panneauTitre: 'Le carnet' },
        { source: 'diapo 107 et chapitre 1, diapo 83',
          texte: 'Le serveur a reçu <code>b\'merci\'</code> d’un client. Il connaît l’adresse de l’expéditeur.',
          faire: 'Clique sur « Répondre ».',
          action: { bouton: 'Répondre' },
          apres: 'Pour répondre, le serveur utilise l’adresse IP et le numéro de port de l’expéditeur obtenus avec <code>recvfrom()</code>. En UDP, aucun accusé de réception : comme une lettre standard (chapitre 1), le serveur n’attend aucune confirmation.',
          scene: repondreEx,
          panneau: c => defs2('Répondre en UDP', c.fait ? [['Adresse', 'celle de l’expéditeur, lue par recvfrom().'], ['Accusé de réception', 'aucun en UDP.']] : []),
          panneauTitre: 'Le carnet' }],
      texte: `Retour à la mission : ligne 8, <code>decode()</code> puis <code>upper()</code>. Ligne 9 : <code>sendto</code> renvoie <code>SALUT</code> à <code>clientAddress</code>.` + code('serveur_udp.py', UDP_SRV, [7, 8]),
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
      cours: [
        { source: 'diapo 111',
          texte: 'En TCP, le serveur prépare une socket pour les clients qui veulent se connecter. Exemple inventé : un serveur TCP sur le port 8080.',
          faire: 'Bascule entre avant et après <code>listen()</code>.',
          action: { bascule: ['Avant listen()', 'Après listen()'] },
          apres: ['Après <code>bind()</code>, la socket a son port mais n’écoute pas encore : la demande de connexion est refusée.',
            '<code>listen()</code> met la socket en <b>mode écoute</b> (listening mode) : le serveur est prêt à recevoir des demandes de connexion. Cette <b>socket d’écoute</b> reste ouverte et sert uniquement à accepter les nouvelles connexions.'],
          scene: ecouteEx,
          panneau: c => H.table(['Socket', 'Demande de connexion'], ordreVus(c).map(i => [['avant listen()', 'refusée'], ['après listen() : en écoute', 'reçue']][i])),
          panneauTitre: 'Le carnet' },
        { source: 'diapos 108 et 111',
          texte: 'Le serveur appelle <code>accept()</code> sur sa socket d’écoute. Un client se présente.',
          faire: 'Clique sur « Un client se présente ».',
          action: { bouton: 'Un client se présente' },
          apres: '<code>accept()</code> bloque jusqu’à ce qu’un client se connecte. Le système crée alors une <b>nouvelle socket de connexion</b>, réservée à ce client : ses données passent par elle. La socket d’écoute (welcoming socket) ne transporte aucune donnée.',
          scene: accueilEx,
          panneau: c => defs2('Deux sockets côté serveur', c.fait ? [['Socket d’écoute', 'reçoit les demandes de connexion ; reste ouverte.'], ['Socket de connexion', 'créée par accept() pour un client ; transporte ses données.']] : []),
          panneauTitre: 'Le carnet' }],
      texte: `Retour à la mission : la même application en TCP. Ligne 3 : <code>SOCK_STREAM</code>. Ligne 4 : <code>bind</code> sur le port 12000. Ligne 5 : <code>listen(1)</code>. Ligne 8 : <code>accept()</code>.` + code('serveur_tcp.py', TCP_SRV, [2, 3, 4, 7]),
      q: { p: "Le serveur attend sur <code>accept()</code>. À quoi sert <code>serverSocket</code> ?", colonne: true, o: [
        ["C'est la socket d'accueil (welcoming socket) : elle reçoit les demandes de connexion", true, "Elle ne transporte aucune donnée. Pour chaque client accepté, accept() crée une nouvelle socket : connectionSocket."],
        ['Elle transporte les phrases des clients', false, "Ce rôle revient à connectionSocket, créée par accept() pour un client précis."],
        ['Elle ne sert plus après bind()', false, "listen(1) la met en écoute : c'est elle qui reçoit les demandes de connexion."]] },
      scene(S, r) { decor4(S, 8, r.repondu); S.halo('srv'); S.dessine(porte(...PC4.acc, "serverSocket", { c: '#2f7a57', port: 'port 12000' }) + sablier(598, 84)); } },
    { titre: 'Client TCP : se connecter',
      cours: [
        { source: 'chapitre 1, diapo 69 ; diapo 108',
          texte: 'Avant tout échange de données, TCP établit la connexion : la <b>poignée de main en trois temps</b> (three-way handshake), vue au chapitre 1. Exemple : un client et le serveur du port 8080.',
          faire: 'Joue les trois temps.',
          action: { bascule: ['1. SYN', '2. SYN+ACK', '3. ACK'] },
          apres: ['Le client demande l’établissement d’une session : SYN.', 'Le serveur accuse réception (ACK) et demande lui aussi l’établissement de la session (SYN) : SYN+ACK.',
            'Le client accuse réception : ACK. La connexion est établie ; ces trois messages sont échangés par les systèmes, avant les données.'],
          scene: poigneeEx,
          panneau: c => H.table(['', 'Message', 'Sens'], ordreVus(c).map(i => [i + 1, HS4[i][0], i === 1 ? 'serveur → client' : 'client → serveur'])),
          panneauTitre: 'Le carnet' },
        { source: 'diapo 111',
          texte: 'Deux clients, A et B, se connectent au même serveur TCP (port 8080).',
          faire: 'Clique sur « Deux clients se connectent ».',
          action: { bouton: 'Deux clients se connectent' },
          apres: 'Chaque fois qu’<code>accept()</code> se termine, elle renvoie une <b>nouvelle socket de connexion</b> dédiée à un client, et l’adresse de ce client. Le serveur possède une socket d’écoute, plus une socket de connexion par client.',
          scene: deuxClientsEx,
          panneau: c => H.table(['Socket du serveur', 'Rôle'], c.fait ? [['écoute (port 8080)', 'reçoit les demandes'], ['connexion A', 'données du client A'], ['connexion B', 'données du client B']] : []),
          panneauTitre: 'Le carnet' }],
      texte: `Retour à la mission : ligne 4, la socket du client, en <code>SOCK_STREAM</code>. Ligne 5 : <code>connect((serverName,serverPort))</code>.` + code('client_tcp.py', TCP_CLI, [3, 4]),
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
      cours: [
        { source: 'diapo 108',
          texte: 'La connexion est établie entre la socket du client et la socket de connexion du serveur. Le client envoie le mot <code>merci</code>.',
          faire: 'Clique sur « Envoyer ».',
          action: { bouton: 'Envoyer' },
          apres: 'Les deux sockets sont reliées par la connexion, comme un tuyau : les octets entrent d’un côté et sortent de l’autre <b>dans l’ordre</b>, dans les deux sens. C’est un <b>flux d’octets</b> (stream).',
          scene: fluxEx,
          panneau: c => defs2('La connexion TCP', c.fait ? [['Flux d’octets', 'les octets arrivent dans l’ordre d’envoi.'], ['Deux sens', 'du client au serveur, et retour.']] : []),
          panneauTitre: 'Le carnet' },
        { source: 'diapos 105-111',
          texte: 'Les mêmes étapes, en UDP puis en TCP : les méthodes appelées de chaque côté.',
          faire: 'Bascule entre UDP et TCP.',
          action: { bascule: ['UDP', 'TCP'] },
          apres: ['UDP : l’adresse de l’autre extrémité apparaît dans <code>sendto()</code>, à chaque envoi ; <code>recvfrom()</code> donne celle de l’expéditeur.',
            'TCP : l’adresse du serveur n’apparaît qu’une fois, dans <code>connect()</code>. Ensuite viennent <code>send()</code> et <code>recv()</code> ; côté serveur, sur la socket de connexion, jamais sur la socket d’écoute.'],
          scene: methodesEx,
          panneau: c => H.table(['', 'Envoyer', 'Recevoir'], ordreVus(c).map(i => [['UDP', '<code>sendto()</code>', '<code>recvfrom()</code>'], ['TCP', '<code>send()</code>', '<code>recv()</code>']][i])),
          panneauTitre: 'Le carnet' }],
      texte: r => `Retour à la mission : ligne 6, l'utilisateur tape <code>salut</code>. Ligne 7 : <code>send</code>. Côté serveur : <code>recv</code>, <code>upper()</code>, puis <code>send</code> sur connectionSocket. Ligne 8 du client : <code>recv(1024)</code>, puis l'affichage.` + code('client_tcp.py', TCP_CLI, r.repondu ? [6, 7, 8] : [5, 6]),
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
