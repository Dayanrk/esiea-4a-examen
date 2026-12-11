/* Moteur de jeu du campus, commun à toutes les matières (carte des mondes, déroulé des niveaux, « Le cours »,
 * questions, XP, étoiles, sauvegarde). On le modifie ici, une fois, jamais dans une matière.
 *
 * Une matière = un dossier avec :
 *   index.html   → <link rel="stylesheet" href="/plateforme/jeu/jeu.css">, puis les scripts /plateforme/jeu/moteur.js,
 *                  matiere.js, mondes/*.js, et enfin <script>JEU.demarrer()</script> (le moteur construit la page).
 *   matiere.js   → JEU.matiere({ id, titre, cours, code, prof, couleur, cle (clé localStorage), etat, logo (svg),
 *                    retour: { texte, href }, chemin (path svg de la carte, facultatif),
 *                    mondes: [{ id: 'm1', nom, chap, c (couleur), x, y (facultatifs), phare, niveaux: [[titre, notions], …] }],
 *                    decors: [svg d'île, …] (facultatif),
 *                    examen: { nom, chap, c, x, y } (facultatif : île de l'examen final au bout de la carte,
 *                      avec /plateforme/jeu/examen.js chargé juste après moteur.js et les banques examen/<monde>.js) })
 *
 * Un niveau s'écrit dans mondes/<monde>.js :
 *
 *   JEU.niveau('m2-n3', {
 *     titre, notions,                 // facultatif : sinon ceux de la carte (MONDES ci-dessous)
 *     vue: '0 0 900 400',             // viewBox de la scène
 *     panneauTitre: "Dans l'enveloppe",
 *     large: true,                    // panneau de droite de 420 px au lieu de 340
 *     astuce: '…',                    // phrase sous la scène
 *     init(S) {…},                    // décor fixe, dessiné une fois : S.zone, S.appareil, S.lien, S.ajoute(S.fond.objets, svg)
 *     panneau(r, S) { return html },  // panneau de droite, recalculé à chaque étape (une étape peut avoir le sien)
 *     etapes: [{
 *       titre, texte,                 // texte : html, ou fonction r => html
 *       cours: [{ … }, …],            // « Le cours » interactif : 2 à 4 écrans joués AVANT la question (voir plus bas)
 *       lecon, source,                // ancien « Le cours » en texte seul (html | r => html), et la diapo
 *       q: { p: 'question', o: [['réponse', juste, 'explication', cléScène?], …], colonne: true },
 *       q: { p: 'question', saisie: { reponses: ['…'], verifier: v => true | 'indice', aide: 'exemple', ex: 'explication' } },
 *       scene(S, r) {…},              // état dynamique de l'étape, dessiné dans S.dyn (vidé avant chaque appel) ; peut être async
 *       anim: true,                   // l'étape contient une animation : bouton « Revoir l'animation »
 *       panneau(r, S) {…},            // facultatif
 *       fin: true                     // dernière étape : étoiles, niveau suivant
 *     }, …]
 *   });
 *
 * r = { i, repondu, anim, faux } — anim vaut true à l'entrée d'une étape SANS question (bouton Continuer),
 *   juste après la bonne réponse d'une étape AVEC question, et sur « Revoir ». Sinon : poser l'état final, sans animer.
 * Chaque étape doit pouvoir se dessiner seule (bouton Précédent) : calculer l'état à partir de r.i, pas d'effets de bord.
 * Règle (Dayan, 2026-12-04) : le jeu remplace les diapos. Une question ne porte que sur ce qui a déjà été enseigné,
 *   dans la « lecon » de l'étape ou plus tôt. Jamais de question sur une notion pas encore expliquée.
 * Option avec cléScène : cliquer l'élément de la scène qui porte data-k="cléScène" vaut ce choix.
 *
 * « Le cours » interactif (Dayan, 2026-12-06) : chaque question est précédée d'écrans où l'on AGIT sur la scène.
 *   cours: [{
 *     texte,                          // ce qu'on enseigne (html | c => html)
 *     faire: 'consigne',              // ce que l'élève doit faire (« Fais passer un paquet. »)
 *     action: { bouton: 'Libellé' }   // un bouton lance l'animation de la scène ; fait quand elle est finie
 *           | { bascule: ['Cas A', 'Cas B'] }   // boutons à bascule ; fait quand tous les cas ont été vus
 *           | { clic: 'clé' | ['clé', …] },     // cliquer ces éléments data-k de la scène ; fait quand tous l'ont été
 *                                     // sans action : écran de lecture, fait d'emblée
 *     apres,                          // ce qu'on comprend APRÈS l'action (html | c => html | [html par cas de bascule])
 *     scene(S, c) {…},                // dessin de l'écran ; c = { i, fait, choix, vus, dernier, anim } ; peut être async
 *     panneau(c, S), panneauTitre,    // facultatifs : le carnet qui se remplit à droite
 *     source                          // diapo, sinon celle de l'étape
 *   }, …]
 *   c.anim vaut true quand l'élève vient d'agir (et à l'entrée d'un écran sans action) : animer ; sinon poser l'état.
 *
 * R dans le navigateur (facultatif) : charger /plateforme/jeu/r.js juste après ce fichier et mettre r: {…} dans
 *   JEU.matiere. Deux ajouts, documentés en tête de r.js :
 *     q: { p, r: { depart, choix, … } }                     // code à trous : un menu par ___, exécuté par R puis vérifié
 *     action: { r: 'code R', choix, valeurs }               // écran du cours : le code tourne pour de vrai
 *   r.R (question) et c.R (cours) : les valeurs lues dans R après la dernière exécution, pour la scène.
 *   Le bouton « Continuer » reste grisé tant que l'action n'est pas faite ; après le dernier écran vient la question.
 *   « Précédent » revient d'écran en écran ; « Revoir le cours » rejoue la séquence depuis le début.
 */
'use strict';
const JEU = (() => {
const $ = id => document.getElementById(id);
const REDUIT = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ANNULE = Symbol('animation annulée');
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------------- Matière : configuration donnée par matieres/<id>/matiere.js ---------------- */
let CONF = null, MONDES = [], DECORS = [], ordre = [], CLE = '', SAUVE = {};
let EXAM = null;           // module de l'examen final (examen.js), branché par JEU.brancherExamen
const brancherExamen = m => { EXAM = m; };
let RM = null;             // module R (r.js), branché par JEU.brancherR
const brancherR = m => { RM = m; };
const cleQ = () => `${nid}:${pas}`, cleC = () => `${nid}:${pas}:${cpas}`;
const valeursR = cle => RM?.MEM[cle]?.valeurs || {};
const avecExamen = () => !!(EXAM && CONF?.examen);
/* île de l'examen : une coupe et une copie cochée */
const decorExamen = c => `<path d="M-30 -52h44v14a22 22 0 0 1-44 0z" fill="#fbbf24" stroke="#92400e" stroke-width="2.5"/><path d="M-30 -46h-9a9 9 0 0 0 9 15M14 -46h9a9 9 0 0 1-9 15" fill="none" stroke="#92400e" stroke-width="2.5"/><rect x="-13" y="-16" width="10" height="12" fill="#f59e0b" stroke="#92400e" stroke-width="2"/><rect x="-25" y="-5" width="34" height="9" rx="2" fill="#78350f"/><g transform="translate(36 -20) rotate(8)"><rect x="-15" y="-20" width="30" height="38" rx="3" fill="#fff" stroke="${c}" stroke-width="2.5"/><path d="M-9 -9l3 3 6-6M-9 3l3 3 6-6" stroke="#157347" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M4 -7h6M4 5h6" stroke="${c}" stroke-width="2" opacity=".5"/></g>`;
/* décor par défaut d'une île : un livre ouvert, à la couleur du monde */
const decorLivre = c => `<path d="M-40 -30q20 -10 40 0v40q-20 -10 -40 0z" fill="#fff" stroke="${c}" stroke-width="3"/><path d="M40 -30q-20 -10 -40 0v40q20 -10 40 0z" fill="#fff" stroke="${c}" stroke-width="3"/><path d="M-32 -18q12 -5 24 0M-32 -8q12 -5 24 0M8 -18q12 -5 24 0M8 -8q12 -5 24 0" stroke="${c}" stroke-width="2" fill="none" opacity=".6"/>`;
/* place les îles sans x, y : 3 par rangée (4 s'il n'y a que 4 mondes), en serpentin ; renvoie la hauteur de la carte */
function placer(mondes) {
  const n = mondes.length, parRangee = n === 4 ? 4 : 3, rangees = Math.ceil(n / parRangee);
  mondes.forEach((m, i) => {
    if (m.x != null && m.y != null) return;
    const r = Math.floor(i / parRangee), k = i % parRangee, dansRangee = Math.min(parRangee, n - r * parRangee);
    const pas = 900 / parRangee, j = r % 2 ? dansRangee - 1 - k : k;
    const decale = (parRangee - dansRangee) * pas / 2;
    m.x = Math.round(decale + pas * (j + .5)); m.y = 100 + r * 230 + (j % 2 ? 40 : 0);
  });
  return 100 + (rangees - 1) * 230 + 175;
}
let hauteurCarte = 340;
function matiere(c) {
  CONF = c; MONDES = c.mondes || []; DECORS = c.decors || [];
  hauteurCarte = MONDES.every(m => m.x != null) ? (c.hauteurCarte || 340) : placer(MONDES);
  ordre = MONDES.flatMap(m => (m.niveaux || []).map((_, j) => `${m.id}-n${j + 1}`));
  CLE = c.cle || `jeu-${c.id}-v1`;
  try { SAUVE = JSON.parse(localStorage.getItem(CLE)) || {}; } catch { SAUVE = {}; }
}
const NIVEAUX = {};
const niveau = (id, def) => { NIVEAUX[id] = def; };
const css = t => { const s = document.createElement('style'); s.textContent = t; document.head.append(s); };

/* ---------------- Sauvegarde ---------------- */
const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(SAUVE)); } catch {} };
const xpTotal = () => Object.values(SAUVE).reduce((s, n) => s + (n.xp || 0), 0);
const majXP = () => { $('xp').textContent = xpTotal() + ' XP'; };

/* ---------------- Dessins SVG (centrés en 0,0) ---------------- */
const txt = (x, y, t, o = '') => `<text x="${x}" y="${y}" ${/text-anchor/.test(o) ? '' : 'text-anchor="middle"'} ${o}>${t}</text>`;
const MONO = 'font-family="ui-monospace,Menlo,monospace"';
const D = {
  txt, MONO,
  pc:`<rect x="-36" y="-34" width="72" height="48" rx="7" fill="#2b3553"/><rect x="-30" y="-28" width="60" height="36" rx="3" fill="#bfe3ff"/><path d="M-30 8L0 -28h16L-14 8z" fill="#fff" opacity=".45"/><path d="M-7 14h14l3 10h-20z" fill="#9aa6bd"/><rect x="-24" y="23" width="48" height="7" rx="3.5" fill="#6b7894"/>`,
  sw:`<path d="M-44 -8l15-15h78L34 -8z" fill="#99dbe0"/><path d="M34 -8l15-15v28L34 20z" fill="#1c6670"/><rect x="-44" y="-8" width="78" height="28" rx="3" fill="#2a8894"/><g fill="#0f3d44"><rect x="-37" y="3" width="9" height="9"/><rect x="-25" y="3" width="9" height="9"/><rect x="-13" y="3" width="9" height="9"/><rect x="-1" y="3" width="9" height="9"/><rect x="11" y="3" width="9" height="9"/></g><circle cx="-34" cy="-2" r="2.5" fill="#6dfc8f"/><circle cx="-22" cy="-2" r="2.5" fill="#6dfc8f"/><circle cx="2" cy="-2" r="2.5" fill="#6dfc8f"/>`,
  hub:`<path d="M-44 -8l15-15h78L34 -8z" fill="#e7dcc4"/><path d="M34 -8l15-15v28L34 20z" fill="#8a7a55"/><rect x="-44" y="-8" width="78" height="28" rx="3" fill="#b7a57a"/><g fill="#5c4f30"><rect x="-37" y="3" width="9" height="9"/><rect x="-25" y="3" width="9" height="9"/><rect x="-13" y="3" width="9" height="9"/><rect x="-1" y="3" width="9" height="9"/></g><text x="22" y="12" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">HUB</text>`,
  rt:`<path d="M-46 -8v24a46 17 0 0 0 92 0V-8z" fill="#33559f"/><ellipse cy="-8" rx="46" ry="17" fill="#6f93e6"/><g stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-30 -8h20M-17 -13l7 5-7 5"/><path d="M30 -8H10M17 -13l-7 5 7 5"/><path d="M0 -10v-10M-5 -16l5-6 5 6"/><path d="M0 -6V4M-5 0l5 6 5-6"/></g>`,
  serveur:`<rect x="-26" y="-40" width="52" height="68" rx="6" fill="#3a4663"/><rect x="-20" y="-33" width="40" height="11" rx="2" fill="#56648a"/><rect x="-20" y="-18" width="40" height="11" rx="2" fill="#56648a"/><rect x="-20" y="-3" width="40" height="11" rx="2" fill="#56648a"/><circle cx="13" cy="-27.500" r="2.500" fill="#6dfc8f"/><circle cx="13" cy="-12.500" r="2.500" fill="#6dfc8f"/><circle cx="13" cy="2.500" r="2.500" fill="#ffd84d"/><rect x="-14" y="15" width="28" height="4" rx="2" fill="#8592b3"/>`,
  nuage:`<path d="M-62 22a24 24 0 0 1 4-46 34 34 0 0 1 62-14 28 28 0 0 1 50 16 22 22 0 0 1 2 44z" fill="#fff" stroke="#9db0d8" stroke-width="3"/>`,
  /* le message, avec sa couche d'emballage visible : data, segment, paquet, trame */
  jeton(couche = 'data') {
    const yeux = '<circle cx="-7" cy="6" r="2.6" fill="#1b2440"/><circle cx="7" cy="6" r="2.6" fill="#1b2440"/><path d="M-4 11q4 3.5 8 0" fill="none" stroke="#1b2440" stroke-width="2" stroke-linecap="round"/>';
    const env = (f, s) => `<rect x="-28" y="-18" width="56" height="38" rx="7" fill="${f}" stroke="${s}" stroke-width="3"/><path d="M-25 -14L0 1 25 -14" fill="none" stroke="${s}" stroke-width="2.5"/>`;
    const tag = (c, t) => `<rect x="13" y="-26" width="26" height="17" rx="4" fill="${c}"/><text x="26" y="-14" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">${t}</text>`;
    if (couche === 'trame') return env('#ffc477', '#b45309') + tag('#2554c7', 'IP') + yeux;
    if (couche === 'paquet') return env('#b9cdff', '#2554c7') + tag('#6d28d9', 'L4') + yeux;
    if (couche === 'segment') return env('#dccbff', '#6d28d9') + yeux;
    return '<path d="M-19 -22h28l11 11v34h-39z" fill="#fff" stroke="#157347" stroke-width="3"/><path d="M9 -22v11h11" fill="none" stroke="#157347" stroke-width="2.5"/>' + yeux;
  },
  /* bulle de dialogue dont la pointe est en (x, y) */
  bulle(x, y, t, { couleur = '#1b2440', fond = '#fff', taille = 14 } = {}) {
    const l = Math.max(40, String(t).replace(/<[^>]+>/g, '').length * taille * .56 + 22), h = taille + 16;
    return `<g class="bulle"><path d="M${x - l / 2} ${y - 10 - h}h${l}v${h}H${x + 8}l-8 10-8-10H${x - l / 2}z" fill="${fond}" stroke="${couleur}" stroke-width="2" stroke-linejoin="round"/>${txt(x, y - 10 - h / 2 + taille * .36, t, `font-size="${taille}" font-weight="700" fill="${couleur}"`)}</g>`;
  },
  /* flèche droite de (x1,y1) vers (x2,y2) */
  fleche(x1, y1, x2, y2, { couleur = '#1b2440', ep = 3, label = '', pointille = false } = {}) {
    const a = Math.atan2(y2 - y1, x2 - x1), t = 12, c = Math.cos(a), s = Math.sin(a);
    const bx = x2 - c * t, by = y2 - s * t;
    const p = `${x2},${y2} ${bx - s * 6},${by + c * 6} ${bx + s * 6},${by - c * 6}`;
    const lab = label ? txt((x1 + x2) / 2 - s * 14, (y1 + y2) / 2 + c * 14 + 4, label, `font-size="13" font-weight="700" fill="${couleur}"`) : '';
    return `<g><path d="M${x1} ${y1}L${bx} ${by}" stroke="${couleur}" stroke-width="${ep}" ${pointille ? 'stroke-dasharray="7 6"' : ''} stroke-linecap="round"/><polygon points="${p}" fill="${couleur}"/>${lab}</g>`;
  },
  etoile: (on, t = 44) => `<svg width="${t}" height="${t}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 6.9L12 17.5 5.8 21l1.4-6.9L2 9.3l7-.8z" fill="${on ? '#f59e0b' : '#e5e9f2'}" stroke="#92400e" stroke-width="1.2" stroke-linejoin="round"/></svg>`
};

/* ---------------- Morceaux HTML pour le panneau et le dialogue ---------------- */
const H = {
  esc,
  env: (type, titre, sous, contenu) => `<div class="env ${type}"><b>${titre} <span>${sous || ''}</span></b>${contenu || ''}</div>`,
  champ: (nom, val, marque = '') => `<div class="champ${marque === 'new' ? ' flash' : ''}"><span>${nom} ${marque === 'new' ? '<span class="marque">nouvelle</span>' : marque === 'eq' ? '<span class="marque eq">inchangée</span>' : ''}</span><code>${val}</code></div>`,
  /* lignes : tableau de tableaux de cellules html ; o.vu : index (ou liste) de lignes surlignées ; o.nouv : index flashé */
  table(entetes, lignes, o = {}) {
    const vu = [].concat(o.vu ?? []);
    return `<table class="t">${entetes ? `<tr>${entetes.map(e => `<th>${e}</th>`).join('')}</tr>` : ''}${lignes.map((l, i) =>
      `<tr class="${vu.includes(i) ? 'vu' : ''} ${o.nouv === i ? 'nouv' : ''}">${l.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
  },
  /* code numéroté ; ici = index de la ligne en cours (-1 : aucune), les lignes avant « ici » sont grisées si o.passe */
  code: (lignes, ici = -1, o = {}) => `<div class="code" role="group" aria-label="Code">${lignes.map((l, i) =>
    `<div class="${i === ici ? 'ici' : o.passe && i < ici ? 'passe' : ''}"><i>${i + 1}</i>${esc(l) || ' '}</div>`).join('')}</div>`,
  cle: h => `<div class="cle"><b>À retenir :</b> ${h}</div>`,
  /* définition encadrée dans une leçon : H.def('Encapsulation', 'texte') */
  def: (terme, h) => `<div class="def"><b>${terme}</b> ${h}</div>`,
  vide: t => `<p class="pan-vide">${t}</p>`
};

/* ---------------- Scène ---------------- */
const svg = () => $('scene');
let gen = 0;               // génération d'affichage : une animation d'une ancienne étape s'arrête d'elle-même
let FICHES = {}, POS = {};
const S = {
  etat: {},
  get svg() { return svg(); },
  fond: null, dyn: null,
  ajoute(parent, chaine) { parent.insertAdjacentHTML('beforeend', chaine); return parent.lastElementChild; },
  dessine(chaine) { return S.ajoute(S.dyn, chaine); },
  p(at) { if (Array.isArray(at)) return at; const p = POS[at]; if (!p) throw new Error('position inconnue : ' + at); return p; },
  pose(k, x, y) { POS[k] = [x, y]; },
  zone(x, y, w, h, couleur, titre = '', couleurTitre = '#1b2440') {
    S.ajoute(S.fond.zones, `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="40" fill="${couleur}"/>${titre ? txt(x + w / 2, y + 30, titre, `font-size="17" font-weight="800" fill="${couleurTitre}"`) : ''}</g>`);
  },
  /* appareil fixe : type = pc | sw | hub | rt | serveur | nuage | chaîne SVG ; o = {nom, sous, fiche, dyNom} */
  appareil(k, type, x, y, o = {}) {
    POS[k] = [x, y];
    if (o.fiche) FICHES[k] = o.fiche;
    const dessin = D[type] && typeof D[type] === 'string' ? D[type] : type;
    const dy = o.dyNom ?? (type === 'nuage' ? 44 : type === 'serveur' ? 48 : 50);
    return S.ajoute(S.fond.objets, `<g class="app-svg" data-k="${k}" ${o.fiche ? `tabindex="0" role="button" aria-label="Carte d'identité de ${esc(o.nom || k)}"` : ''} transform="translate(${x} ${y})">
      <ellipse class="halo" cy="2" rx="${o.rHalo || 58}" ry="${(o.rHalo || 58) * .8}" fill="#ffd84d" opacity="0"/>${type === 'nuage' ? '' : '<ellipse cy="30" rx="42" ry="8" fill="#1b2440" opacity=".12"/>'}${dessin}
      ${o.nom ? txt(0, dy, o.nom, 'font-size="17" font-weight="800" fill="#1b2440"') : ''}
      ${o.sous ? txt(0, dy + 18, o.sous, `font-size="14" fill="#1b2440" ${MONO}`) : ''}</g>`);
  },
  lien(a, b, o = {}) {
    const [x1, y1] = S.p(a), [x2, y2] = S.p(b);
    S.ajoute(S.fond.liens, `<g><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${o.couleur || '#7c89a8'}" stroke-width="${o.ep || 5}" stroke-linecap="round" ${o.pointille ? 'stroke-dasharray="9 8"' : ''}/>${o.label ? txt((x1 + x2) / 2 + (o.lx || 0), (y1 + y2) / 2 + (o.ly ?? -10), o.label, `font-size="${o.taille || 13}" font-weight="700" fill="${o.couleurLabel || '#33415f'}"`) : ''}</g>`);
  },
  halo(...keys) { keys.flat().forEach(k => svg().querySelectorAll(`[data-k="${k}"] .halo`).forEach(h => h.setAttribute('opacity', '.55'))); },
  jeton(dessin, at, dy = -60) { const g = S.dessine(`<g class="jeton">${dessin}</g>`); S.poser(g, at, dy); return g; },
  poser(g, at, dy = -60) { const [x, y] = S.p(at); g.setAttribute('transform', `translate(${x} ${y + dy})`); },
  /* animation générique : f(k) avec k de 0 à 1 (adouci) ; rejette ANNULE si l'étape a changé */
  tween(duree, f) {
    const g0 = gen;
    return new Promise((ok, ko) => {
      if (REDUIT) { f(1); return ok(); }
      let t0 = null;
      const pas = ts => {
        if (g0 !== gen) return ko(ANNULE);
        t0 ??= ts; const u = Math.min(1, (ts - t0) / duree), k = u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
        f(k, u); u < 1 ? requestAnimationFrame(pas) : ok();
      };
      requestAnimationFrame(pas);
    });
  },
  pause(ms) { const g0 = gen; return new Promise((ok, ko) => setTimeout(() => g0 === gen ? ok() : ko(ANNULE), REDUIT ? 0 : ms)); },
  /* déplace g le long d'un chemin de positions (clés ou [x,y]), en petits sauts */
  async voyage(g, chemin, { duree = 900, dy = -60, saut = 36 } = {}) {
    for (let i = 0; i + 1 < chemin.length; i++) {
      const [ax, ay] = S.p(chemin[i]), [bx, by] = S.p(chemin[i + 1]);
      await S.tween(duree, (k, u) => g.setAttribute('transform', `translate(${ax + (bx - ax) * k} ${ay + (by - ay) * k + dy - saut * Math.sin(Math.PI * u)})`));
    }
  },
  apparait(el, duree = 350) { el.style.opacity = 0; return S.tween(duree, k => { el.style.opacity = k; }); },
  bulle(at, t, o = {}) { const [x, y] = S.p(at); return S.dessine(D.bulle(x + (o.dx || 0), y + (o.dy ?? -50), t, o)); },
  fleche(a, b, o = {}) { const [x1, y1] = S.p(a), [x2, y2] = S.p(b); return S.dessine(D.fleche(x1, y1, x2, y2, o)); },
  fiche(html) { const f = $('fiche'); f.innerHTML = html + '<button aria-label="Fermer">×</button>'; f.hidden = false; },
  fiches: k => FICHES
};

/* ---------------- Déroulé d'un niveau ---------------- */
let NIV = null, nid = null, pas = 0, rep = {}, faux = {}, xpRun = 0, gainEtape = {}, enregistre = false;

function lancer(id) {
  NIV = NIVEAUX[id]; nid = id;
  const [mi, ni] = id.match(/m(\d+)-n(\d+)/).slice(1).map(Number), M = MONDES[mi - 1], ref = M.niveaux[ni - 1] || [];
  $('niv-monde').textContent = `Monde ${mi} · ${M.nom} · niveau ${ni}`;
  $('niv-monde').style.color = M.c;
  $('vue-niveau').style.setProperty('--monde', M.c);
  $('niv-titre').textContent = NIV.titre || ref[0];
  document.title = `${NIV.titre || ref[0]} · ${CONF.titre}`;
  $('astuce').textContent = NIV.astuce || "Clique sur un appareil pour lire sa carte d'identité. Flèches ← → pour avancer ou reculer.";
  $('bas').classList.toggle('large', !!NIV.large);
  gen++;
  const s = svg();
  s.setAttribute('viewBox', NIV.vue || '0 0 900 400');
  s.setAttribute('aria-label', NIV.description || `Scène du niveau ${NIV.titre || ref[0]}`);
  s.innerHTML = '<g class="fond"><g class="zones"></g><g class="liens"></g><g class="objets"></g></g><g class="dyn"></g>';
  S.fond = { g: s.querySelector('.fond'), zones: s.querySelector('.zones'), liens: s.querySelector('.liens'), objets: s.querySelector('.objets') };
  S.dyn = s.querySelector('.dyn');
  S.etat = {}; FICHES = {}; POS = {};
  try { NIV.init?.(S); } catch (e) { console.error(e); }
  pas = 0; rep = {}; faux = {}; xpRun = 0; gainEtape = {}; enregistre = false; coursVu = new Set();
  RM?.ouvrirNiveau(id, NIV);
  entrerEtape();
  afficher(cpas !== null ? 'entree' : null);
}

/* ---------------- « Le cours » interactif : les écrans joués avant la question ---------------- */
// cpas : écran du cours affiché (null = on est sur la question) ; cfait : l'action de l'écran est faite
let cpas = null, cfait = false, cchoix = null, cvus = new Set(), cdernier = null, canime = false, coursVu = new Set();
const ecran = () => NIV.etapes[pas].cours[cpas];
const cibles = a => a?.clic ? [].concat(a.clic).map(String) : [];
const val = (v, x) => typeof v === 'function' ? v(x) : v;
function ecranNeuf() { const a = ecran().action; cfait = !a || !!(a.r && RM?.MEM[cleC()]?.ok); cchoix = null; cvus = new Set(); cdernier = null; canime = false; }
function ecranFini() {
  const a = ecran().action; cfait = true; canime = false; cdernier = null;
  if (a?.bascule) { cvus = new Set(a.bascule.map((_, i) => i)); cchoix = a.bascule.length - 1; }
  else { cvus = new Set(cibles(a)); cchoix = null; }
}
/* en arrivant sur une étape (en avançant) : son cours d'abord, s'il n'a pas déjà été suivi dans cette partie */
function entrerEtape() { cpas = NIV.etapes[pas].cours?.length && !coursVu.has(pas) ? 0 : null; if (cpas !== null) ecranNeuf(); }
const etatCours = anim => ({ i: cpas, fait: cfait, choix: cchoix, vus: cvus, dernier: cdernier, anim, R: valeursR(cleC()) });

function nettoyerScene() {
  S.dyn.innerHTML = '';
  $('fiche').hidden = true;
  const s = svg();
  s.querySelectorAll('.halo').forEach(h => h.setAttribute('opacity', '0'));
  s.querySelectorAll('.cible').forEach(c => { c.classList.remove('cible'); if (!FICHES[c.dataset.k]) { c.removeAttribute('tabindex'); c.removeAttribute('role'); } });
}
const barreEtapes = () => { $('etapes').innerHTML = NIV.etapes.map((_, i) => `<i class="${i < pas ? 'fait' : i === pas ? 'ici' : ''}"></i>`).join(''); };

function dialogueCours() {
  const e = NIV.etapes[pas], E = ecran(), a = E.action, n = e.cours.length, c = etatCours(false), src = E.source || e.source;
  let h = `<p class="sous">Étape ${pas + 1} sur ${NIV.etapes.length}</p><h2>${e.titre}</h2>
    <section class="lecon interactif" aria-label="Le cours"><p class="lecon-t">Le cours · ${cpas + 1} / ${n}${src ? ` <span>${src}</span>` : ''}</p>${val(E.texte, c) || ''}`;
  if (E.faire) {
    const total = a?.bascule ? a.bascule.length : cibles(a).length;
    h += `<p class="faire ${cfait ? 'ok' : ''}">${E.faire}${!cfait && total > 1 ? ` <span>(${cvus.size} / ${total})</span>` : ''}</p>`;
  }
  if (a?.bascule) h += `<div class="bascule" role="group">${a.bascule.map((o, i) => `<button data-bascule="${i}" aria-pressed="${cchoix === i}" class="${cvus.has(i) ? 'vu' : ''}">${o}</button>`).join('')}</div>`;
  if (a?.bouton) h += `<p><button class="btn bouton-cours" data-action ${canime ? 'disabled' : ''}>${canime && !cfait ? 'Regarde…' : cfait ? 'Rejouer' : a.bouton}</button></p>`;
  if (a?.r) h += RM ? RM.cours(a, cleC(), { fait: cfait }) : '<p class="retour ko">Cet écran a besoin de R : la page doit charger /plateforme/jeu/r.js.</p>';
  const montrer = a?.bascule ? cchoix != null : cfait;
  const apres = montrer && (Array.isArray(E.apres) ? E.apres[cchoix] : val(E.apres, c));
  if (apres) h += `<div class="apres">${apres}</div>`;
  $('dialogue').innerHTML = h + '</section>';
  if (a?.r && RM) RM.monter($('dialogue'), { depart: a.r, choix: a.choix, valeurs: a.valeurs || [],
    apresExec: res => { if (!res.ok) return; RM.MEM[cleC()].ok = true; const neuf = !cfait; cfait = true; if (neuf) afficherCours('action'); else redessinerScene(); } });
  $('prec').disabled = pas === 0 && cpas === 0;
  $('revoir').hidden = true; $('revoir-cours').hidden = true;
  $('suiv').textContent = cpas < n - 1 ? 'Continuer' : e.q ? 'À la question' : 'Continuer';
  $('suiv').disabled = !cfait;
}
function panneauCours(c) {
  const e = NIV.etapes[pas], E = ecran();
  $('pan-titre').textContent = E.panneauTitre || e.panneauTitre || NIV.panneauTitre || '';
  let ph = '';
  try { ph = E.panneau ? E.panneau(c, S) : NIV.panneau ? NIV.panneau({ i: pas, repondu: false, anim: false, faux: new Set() }, S) : ''; } catch (err) { console.error(err); }
  $('pan').innerHTML = ph || '';
  $('pan').parentElement.hidden = !(E.panneau || NIV.panneau);
}
function afficherCours(ev) {
  const E = ecran(), a = E.action;
  gen++;
  nettoyerScene();
  barreEtapes();
  const anim = ev === 'action' || (ev === 'entree' && !a);
  if (ev === 'action' && a?.bouton) canime = true;
  const c = etatCours(anim);
  dialogueCours();
  panneauCours(c);
  const g0 = gen;
  let p;
  try { p = E.scene?.(S, c); } catch (err) { if (err !== ANNULE) console.error(err); }
  // le bouton n'est « fait » qu'une fois l'animation terminée
  Promise.resolve(p).then(() => {
    if (g0 !== gen || !canime) return;
    canime = false; cfait = true;
    dialogueCours(); panneauCours(etatCours(false));
  }, err => { if (err !== ANNULE) console.error(err); });
  const s = svg();
  cibles(a).filter(k => !cvus.has(k)).forEach(k => s.querySelectorAll(`[data-k="${k}"]`).forEach(el => { el.classList.add('cible'); el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button'); }));
}
function basculer(i) {
  const a = cpas !== null && ecran().action; if (!a?.bascule) return;
  cchoix = i; cvus.add(i); cfait = cfait || cvus.size === a.bascule.length;
  afficherCours('action');
}
function agirCours() { if (cpas === null || canime || !ecran().action?.bouton) return; afficherCours('action'); }
/* clic sur la scène pendant le cours : vrai si le clic était attendu */
function cliquerCours(k) {
  const a = cpas !== null && ecran().action; if (!a?.clic || !cibles(a).includes(k)) return false;
  cvus.add(k); cdernier = k; cfait = cfait || cibles(a).every(x => cvus.has(x));
  afficherCours('action');
  return true;
}
function revoirCours() { if (!NIV.etapes[pas].cours?.length) return; cpas = 0; ecranNeuf(); afficherCours('entree'); }

const fautes = () => Object.values(faux).reduce((s, x) => s + x.size, 0);
const etoilesDe = n => n === 0 ? 3 : n <= 2 ? 2 : 1;
const suivantDe = id => ordre.slice(ordre.indexOf(id) + 1).find(k => NIVEAUX[k]);

function afficher(ev) {
  if (cpas !== null) return afficherCours(ev);
  const e = NIV.etapes[pas], repondu = pas in rep;
  gen++;
  nettoyerScene();
  const s = svg();
  const anim = ev === 'revoir' || ev === 'reponse' || (ev === 'entree' && !e.q);
  const r = { i: pas, repondu, anim, faux: faux[pas] || new Set(), R: valeursR(cleQ()) };

  barreEtapes();
  const texte = typeof e.texte === 'function' ? e.texte(r) : (e.texte || '');
  let h = `<p class="sous">Étape ${pas + 1} sur ${NIV.etapes.length}</p><h2>${e.titre}</h2><div>${texte}</div>`;
  const lecon = typeof e.lecon === 'function' ? e.lecon(r) : e.lecon;
  if (lecon) h += `<section class="lecon" aria-label="Le cours"><p class="lecon-t">Le cours${e.source ? ` <span>${e.source}</span>` : ''}</p>${lecon}</section>`;
  if (e.q) {
    const q = e.q;
    h += `<p><b>${q.p}</b></p>`;
    if (q.r) {
      h += RM ? RM.question(q.r, cleQ(), { repondu, valeur: rep[pas], gain: gainEtape[pas] }) : '<p class="retour ko">Cette question a besoin de R : la page doit charger /plateforme/jeu/r.js.</p>';
    } else if (q.saisie) {
      const z = q.saisie;
      h += `<form class="saisie" id="f-saisie"><input id="saisie" autocomplete="off" spellcheck="false" aria-label="Ta réponse" placeholder="${esc(z.aide || '')}" ${repondu ? `disabled value="${esc(rep[pas])}"` : ''}><button class="btn" ${repondu ? 'disabled' : ''}>Vérifier</button></form>`;
      if (repondu) h += `<div class="retour ok"><b>Juste.</b> ${z.ex || ''}${gainEtape[pas] ? `<span class="gain">+${gainEtape[pas]} XP</span>` : ''}</div>`;
      else if (r.faux.size) h += `<div class="retour ko"><b>Pas encore.</b> ${esc(S.etat._indice || z.indice || 'Relis la question et réessaie.')}</div>`;
    } else {
      h += `<div class="choix ${q.colonne ? 'colonne' : ''}">` + q.o.map((o, i) => {
        const cl = repondu && o[1] ? 'juste' : r.faux.has(i) ? 'faux' : '';
        return `<button data-o="${i}" class="${cl}" ${repondu || r.faux.has(i) ? 'disabled' : ''}>${cl === 'juste' ? '✓ ' : cl === 'faux' ? '✗ ' : ''}${o[0]}</button>`;
      }).join('') + '</div>';
      const dernier = repondu ? q.o.findIndex(o => o[1]) : (r.faux.size ? [...r.faux].pop() : -1);
      if (dernier >= 0) h += `<div class="retour ${repondu ? 'ok' : 'ko'}">${repondu ? '<b>Juste.</b> ' : '<b>Pas encore.</b> '}${q.o[dernier][2] || ''}${repondu && gainEtape[pas] ? `<span class="gain">+${gainEtape[pas]} XP</span>` : ''}</div>`;
    }
  }
  if (e.fin) {
    const et = etoilesDe(fautes()), suiv = suivantDe(nid);
    if (!enregistre) {
      enregistre = true;
      const avant = SAUVE[nid] || {};
      SAUVE[nid] = { etoiles: Math.max(avant.etoiles || 0, et), xp: Math.max(avant.xp || 0, xpRun) };
      sauver(); majXP();
    }
    h += `<div class="etoiles" role="img" aria-label="${et} étoiles sur 3">${[0, 1, 2].map(i => D.etoile(i < et)).join('')}</div>
      <p class="sous">${fautes() === 0 ? 'Sans faute !' : fautes() + (fautes() > 1 ? ' erreurs' : ' erreur')} · ${xpRun} XP gagnés dans ce niveau.</p>
      <div class="controles" style="margin-top:4px"><button class="btn" data-rejouer>Rejouer</button>${suiv ? `<a class="btn" href="#${suiv.split('-')[0]}">Carte</a>` : ''}</div>`;
  }
  $('dialogue').innerHTML = h;
  if (e.q?.r && RM) RM.monter($('dialogue'), { q: e.q.r, depart: e.q.r.depart, valeurs: e.q.r.valeurs || [],
    juste: v => { gagner(v); afficher('reponse'); },
    faux: k => { (faux[pas] ??= new Set()).add(k); },
    redessiner: () => afficher(null),
    apresExec: () => redessinerScene() });
  const pan = e.panneau || NIV.panneau;
  $('pan-titre').textContent = e.panneauTitre || NIV.panneauTitre || '';
  let ph = '';
  try { ph = pan ? pan(r, S) : ''; } catch (err) { console.error(err); }
  $('pan').innerHTML = ph || '';
  $('pan').parentElement.hidden = !pan;
  $('prec').disabled = pas === 0 && !e.cours?.length;
  $('revoir').hidden = !(e.anim && (!e.q || repondu));
  $('revoir-cours').hidden = !e.cours?.length;
  const suiv = e.fin ? suivantDe(nid) : null;
  $('suiv').textContent = e.fin ? (suiv ? 'Niveau suivant' : 'Retour à la carte') : 'Continuer';
  $('suiv').disabled = !!e.q && !repondu;
  try {
    const p = e.scene?.(S, r);
    if (p && p.then) p.catch(err => { if (err !== ANNULE) console.error(err); });
  } catch (err) { if (err !== ANNULE) console.error(err); }
  if (e.q?.o && !repondu) e.q.o.forEach(o => { if (o[3] != null) s.querySelectorAll(`[data-k="${o[3]}"]`).forEach(c => { c.classList.add('cible'); c.setAttribute('tabindex', '0'); c.setAttribute('role', 'button'); }); });
}

/* après une exécution R : la scène seule est redessinée (le dialogue et l'éditeur restent), animée */
function redessinerScene() {
  if (!NIV) return;
  gen++;
  S.dyn.innerHTML = '';
  let p;
  try {
    if (cpas !== null) p = ecran().scene?.(S, etatCours(true));
    else p = NIV.etapes[pas].scene?.(S, { i: pas, repondu: pas in rep, anim: true, faux: faux[pas] || new Set(), R: valeursR(cleQ()) });
  } catch (err) { if (err !== ANNULE) console.error(err); }
  Promise.resolve(p).catch(err => { if (err !== ANNULE) console.error(err); });
}
function repondre(i) {
  const e = NIV.etapes[pas]; if (!e.q || pas in rep) return;
  const o = e.q.o[i]; if (!o || faux[pas]?.has(i)) return;
  if (o[1]) gagner(true); else (faux[pas] ??= new Set()).add(i);
  afficher(o[1] ? 'reponse' : null);
}
function gagner(val) {
  const g = faux[pas]?.size ? 5 : 10;
  rep[pas] = val; gainEtape[pas] = g; xpRun += g;
}
const norm = v => String(v).trim().toLowerCase().replace(/\s+/g, ' ');
function verifierSaisie(v) {
  const z = NIV.etapes[pas].q.saisie; if (pas in rep || !norm(v)) return;
  let res;
  if (z.verifier) res = z.verifier(v.trim());
  else res = (z.reponses || []).some(a => norm(a) === norm(v) || norm(a).replace(/ /g, '') === norm(v).replace(/ /g, ''));
  if (res === true) { gagner(v.trim()); S.etat._indice = null; afficher('reponse'); }
  else { (faux[pas] ??= new Set()).add(norm(v)); S.etat._indice = typeof res === 'string' ? res : null; afficher(null); setTimeout(() => $('saisie')?.focus(), 0); }
}

function suivant() {
  if ($('suiv').disabled) return;
  if (cpas !== null) {   // dans le cours : écran suivant, puis la question
    if (cpas < NIV.etapes[pas].cours.length - 1) { cpas++; ecranNeuf(); return afficherCours('entree'); }
    coursVu.add(pas); cpas = null; return afficher('entree');
  }
  if (NIV.etapes[pas].fin) { const s = suivantDe(nid); location.hash = s ? s : 'carte'; return; }
  pas++; entrerEtape(); afficher('entree');
}
function precedent() {
  if (cpas !== null) {   // dans le cours : écran précédent, puis la question de l'étape d'avant
    if (cpas > 0) { cpas--; ecranFini(); return afficherCours(null); }
    if (pas > 0) { pas--; cpas = null; afficher(null); }
    return;
  }
  const n = NIV.etapes[pas].cours?.length;
  if (n) { cpas = n - 1; ecranFini(); return afficherCours(null); }   // de la question au dernier écran du cours
  if (pas > 0) { pas--; afficher(null); }
}

/* ---------------- Carte ---------------- */
let mondeChoisi = 0;
/* courbe douce qui passe par les îles (Catmull-Rom → Bézier) */
function courbe(pts) {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [pts[i - 1] || pts[i], pts[i], pts[i + 1], pts[i + 2] || pts[i + 1]];
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`;
  }
  return d;
}
function dessinerCarte() {
  const X = avecExamen() ? CONF.examen : null;
  const chemin = CONF.chemin || courbe(MONDES.map(m => [m.x, m.y + 15]).concat(X ? [[X.x, X.y + 15]] : []));
  $('carte').setAttribute('viewBox', `0 0 900 ${hauteurCarte}`);
  $('carte').setAttribute('aria-label', `Carte des mondes de ${CONF.titre}, un par chapitre${X ? ', puis l\'examen final' : ''}`);
  const ileExamen = X ? `<g class="monde examen" data-i="examen" tabindex="0" role="button" aria-pressed="${mondeChoisi === 'examen'}" aria-label="${esc(X.nom || 'Examen final')}" transform="translate(${X.x} ${X.y})">
      <ellipse class="anneau" cy="12" rx="104" ry="46" fill="none" stroke="${X.c || '#1b2440'}" stroke-width="4" stroke-dasharray="10 8"/>
      <g class="ile"><ellipse cy="22" rx="90" ry="34" fill="#c9a36b"/><ellipse cy="9" rx="90" ry="34" fill="#fde68a"/>${decorExamen(X.c || '#1b2440')}</g>
      ${txt(0, 82, esc(X.nom || 'Examen final'), 'font-size="19" font-weight="800" fill="#1b2440"')}
      ${txt(0, 102, esc(X.chap || ''), 'font-size="13.5" fill="#55607a"')}
      ${txt(0, 121, esc(EXAM.resume?.() || ''), `font-size="13" font-weight="800" fill="${X.c || '#1b2440'}"`)}</g>` : '';
  $('carte').innerHTML =
    `<path d="${chemin}" fill="none" stroke="#9db0d8" stroke-width="12" stroke-linecap="round"/><path d="${chemin}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>` + ileExamen +
    MONDES.map((m, i) => {
      const ids = (m.niveaux || []).map((_, j) => `${m.id}-n${j + 1}`), et = ids.reduce((s, k) => s + (SAUVE[k]?.etoiles || 0), 0);
      return `<g class="monde" data-i="${i}" tabindex="0" role="button" aria-pressed="${i === mondeChoisi}" aria-label="Monde ${i + 1} : ${m.nom}" transform="translate(${m.x} ${m.y})">
      <ellipse class="anneau" cy="12" rx="104" ry="46" fill="none" stroke="${m.c}" stroke-width="4" stroke-dasharray="10 8"/>
      <g class="ile"><ellipse cy="22" rx="90" ry="34" fill="#c9a36b"/><ellipse cy="9" rx="90" ry="34" fill="#b7e4a8"/>${DECORS[i] || decorLivre(m.c)}</g>
      ${txt(0, 82, `${i + 1}. ${m.nom}`, 'font-size="19" font-weight="800" fill="#1b2440"')}
      ${txt(0, 102, m.chap, 'font-size="13.5" fill="#55607a"')}
      ${txt(0, 121, ids.length ? `★ ${et} / ${ids.length * 3}` : 'bientôt', `font-size="13" font-weight="800" fill="${m.c}"`)}</g>`;
    }).join('');
  if (mondeChoisi === 'examen' && X) { $('carte-panneau').innerHTML = EXAM.panneau(); return; }
  const m = MONDES[mondeChoisi], ids = (m.niveaux || []).map((_, j) => `${m.id}-n${j + 1}`);
  if (!ids.length) { $('carte-panneau').innerHTML = `<h2 style="color:${m.c}">Monde ${mondeChoisi + 1} · ${m.nom}</h2><p class="sous">${m.phare || ''}</p><p>Les niveaux de ce monde sont en construction.</p>`; return; }
  const finis = ids.filter(k => SAUVE[k]).length, et = ids.reduce((s, k) => s + (SAUVE[k]?.etoiles || 0), 0);
  $('carte-panneau').innerHTML = `<h2 style="color:${m.c}">Monde ${mondeChoisi + 1} · ${m.nom}</h2><p class="sous">${m.phare}</p>
    <p class="bilan"><span>${finis} / ${ids.length} niveaux terminés</span><span>${et} / ${ids.length * 3} étoiles</span></p>
    <ul class="niveaux">${m.niveaux.map((n, j) => {
      const id = ids[j], def = NIVEAUX[id], sv = SAUVE[id];
      return `<li class="${sv ? 'fini' : ''}"><span class="num" style="background:${m.c}">${j + 1}</span>
        <span class="t"><b>${def?.titre || n[0]}</b>${sv ? `<span class="mini-et" aria-label="${sv.etoiles} étoiles sur 3">${[0, 1, 2].map(i => D.etoile(i < sv.etoiles, 15)).join('')}</span>` : ''}<small>${def?.notions || n[1]}</small></span>
        ${def ? `<a class="btn ${sv ? '' : 'go'} petit" href="#${id}">${sv ? 'Rejouer' : 'Jouer'}</a>` : '<button class="btn petit" disabled>Bientôt</button>'}</li>`;
    }).join('')}</ul>`;
}
function choisirMonde(i, focus) {
  mondeChoisi = i; history.replaceState(null, '', '#' + (i === 'examen' ? 'examen' : MONDES[i].id)); dessinerCarte();
  if (focus) $('carte').querySelector(`[data-i="${i}"]`)?.focus();
}

/* ---------------- Navigation ---------------- */
function route() {
  const h = location.hash.slice(1);
  const niv = /^m\d+-n\d+$/.test(h) && NIVEAUX[h];
  const exa = avecExamen() && /^examen-/.test(h);
  $('vue-carte').hidden = !!(niv || exa); $('vue-niveau').hidden = !niv; $('vue-examen').hidden = !exa;
  $('b-carte').classList.toggle('on', !niv && !exa);
  gen++;   // arrête l'animation d'un niveau quitté
  if (niv) { lancer(h); scrollTo(0, 0); return; }
  if (exa) { mondeChoisi = 'examen'; EXAM.ouvrir(h.slice(7)); scrollTo(0, 0); return; }
  document.title = CONF.titre;
  if (h === 'examen' && avecExamen()) mondeChoisi = 'examen';
  const m = MONDES.findIndex(x => x.id === (h.match(/^m\d+/) || [])[0]);
  if (m >= 0) mondeChoisi = m;
  dessinerCarte();
}

/* la page commune : en-tête, carte, vue d'un niveau */
const COQUE = `<div class="app">
  <header>
    <a class="logo" href="#carte"><span id="logo"></span><span id="titre-jeu"></span></a>
    <a class="btn" id="retour" href="/">Campus</a>
    <button class="btn" id="b-carte">Carte des mondes</button>
    <div class="xp" aria-live="polite" title="Expérience gagnée (meilleur score de chaque niveau)"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 1 4 14h6l-1 9 11-15h-7z" fill="#f59e0b"/></svg><span id="xp">0 XP</span></div>
  </header>
  <main id="vue-carte">
    <div class="carte-box"><svg id="carte" viewBox="0 0 900 340"></svg></div>
    <section class="bloc" id="carte-panneau" aria-live="polite"></section>
  </main>
  <main id="vue-niveau" hidden>
    <div class="niv-tete"><div style="flex:1;min-width:200px"><div class="monde-nom" id="niv-monde"></div><h1 id="niv-titre"></h1></div></div>
    <div class="etapes" id="etapes" aria-hidden="true"></div>
    <div class="scene-box"><svg id="scene" viewBox="0 0 900 400"></svg><div class="fiche" id="fiche" role="status" hidden></div></div>
    <p class="astuce" id="astuce"></p>
    <div class="bas" id="bas">
      <section class="bloc" aria-live="polite">
        <div id="dialogue"></div>
        <div class="controles"><button class="btn" id="prec">Précédent</button><button class="btn" id="revoir">Revoir l'animation</button><button class="btn" id="revoir-cours" hidden>Revoir le cours</button><button class="btn go" id="suiv">Continuer</button></div>
      </section>
      <aside class="bloc"><h2 id="pan-titre"></h2><div id="pan"></div></aside>
    </div>
  </main>
  <main id="vue-examen" hidden></main>
</div>`;

function demarrer() {
  if (!CONF) throw new Error('JEU.matiere({...}) doit être appelé avant JEU.demarrer()');
  if (!$('vue-carte')) document.body.insertAdjacentHTML('afterbegin', COQUE);
  $('logo').innerHTML = CONF.logo || '';
  $('titre-jeu').textContent = CONF.titre;
  const r = CONF.retour || { texte: 'Campus', href: '/' };
  $('retour').textContent = r.texte; $('retour').href = r.href;
  const ile = g => g.dataset.i === 'examen' ? 'examen' : +g.dataset.i;
  $('carte').addEventListener('click', e => { const g = e.target.closest('.monde'); if (g) choisirMonde(ile(g)); });
  $('carte').addEventListener('keydown', e => { const g = e.target.closest('.monde'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); choisirMonde(ile(g), true); } });
  $('b-carte').onclick = () => { location.hash = mondeChoisi === 'examen' ? 'examen' : MONDES[mondeChoisi].id; };
  $('dialogue').addEventListener('click', e => {
    const b = e.target.closest('[data-o]'); if (b) return repondre(+b.dataset.o);
    const bb = e.target.closest('[data-bascule]'); if (bb) return basculer(+bb.dataset.bascule);
    if (e.target.closest('[data-action]')) return agirCours();
    if (e.target.closest('[data-rejouer]')) lancer(nid);
  });
  $('dialogue').addEventListener('submit', e => { e.preventDefault(); verifierSaisie($('saisie').value); });
  const clicScene = el => {
    const g = el.closest('[data-k]'); if (!g) return;
    const k = g.dataset.k, q = cpas === null ? NIV?.etapes[pas]?.q : null;
    if (cliquerCours(k)) return;
    if (q?.o && !(pas in rep)) { const i = q.o.findIndex(o => o[3] != null && String(o[3]) === k); if (i >= 0) return repondre(i); }
    if (FICHES[k]) S.fiche(FICHES[k]);
  };
  $('scene').addEventListener('click', e => clicScene(e.target));
  $('scene').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const g = e.target.closest('[data-k]'); if (g) { e.preventDefault(); clicScene(g); } } });
  $('fiche').addEventListener('click', e => { if (e.target.closest('button')) $('fiche').hidden = true; });
  $('suiv').onclick = suivant; $('prec').onclick = precedent;
  $('revoir').onclick = () => afficher('revoir');
  $('revoir-cours').onclick = revoirCours;
  addEventListener('keydown', e => {
    if ($('vue-niveau').hidden || e.target.closest('input,textarea')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); suivant(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); precedent(); }
  });
  addEventListener('hashchange', route);
  EXAM?.demarrer?.();
  RM?.demarrer?.();
  majXP(); route();
}

return { matiere, niveau, css, demarrer, brancherExamen, brancherR, D, H, S, NIVEAUX, ANNULE,
  get MONDES() { return MONDES; }, get CONF() { return CONF; }, get CLE() { return CLE; }, get SAUVE() { return SAUVE; } };
})();
