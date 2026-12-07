/* Monde 3 · Résolution graphique — niveau 2 « Faire glisser l'objectif » : LE NIVEAU MODÈLE de la matière.
   Les autres niveaux du monde 3 sont dans monde3.js.
   Source : Cours 1, diapos 51 à 56 (représentation graphique, terminologie, résolution : droites 4x_A + 5x_B = 0, 1000,
   2200, 2900), diapo 61 (points OK et KO) et diapo 71 (optimum en (300, 200), 4x_A + 5x_B = 2200).
   Chiffres vérifiés en Python (scipy.optimize.linprog : optimum 2200 en (300, 200) ; sommets (0,0) 0, (400,0) 1600,
   (300,200) 2200, (100,300) 1900, (0,300) 1500).
   Exemples d'entraînement inventés (le cours montre sur un point, la question applique à un autre) : points (250,0),
   (0,200), (125,100) de la droite z = 1000 ; point (100,120) ; profit 2500 ; point (200,250).
   Patron d'un niveau : chaque étape à question a un « cours » interactif (2 à 4 écrans où l'on agit : clic, bascule,
   bouton), un carnet à droite qui se remplit, la diapo citée ; la question applique la règle à un autre cas. */
(() => {
const { D, H } = JEU;
const BLEU = '#2563eb', ORANGE = '#f59e0b', VERT = '#16a34a', ROUGE = '#b42318', ENCRE = '#1b2440';

/* --- le repère des yaourts (comme les figures du prof : x_A en abscisse, x_B en ordonnée) --- */
const P = NUM.plan({ x: 80, y: 20, w: 350, h: 350, xmin: -30, xmax: 450, ymin: -30, ymax: 450,
  gradX: [0, 100, 200, 300, 400], gradY: [0, 100, 200, 300, 400], titreX: 'x<A>', titreY: 'x<B>' });
const CS = [[2, 1, 800], [1, 2, 700], [0, 1, 300], [-1, 0, 0], [0, -1, 0]];
const REG = P.region(CS);
const COINS = [{ k: 'c0', p: [0, 0] }, { k: 'c1', p: [400, 0] }, { k: 'c2', p: [300, 200] }, { k: 'c3', p: [100, 300] }, { k: 'c4', p: [0, 300] }];
const z = (a, b) => 4 * a + 5 * b;
const prof = (a, b) => `4 × ${a} + 5 × ${b} = ${NUM.n(z(a, b))}`;

/* décor fixe : repère, région réalisable, les trois droites des contraintes, le programme à droite */
function init(S) {
  const prog = [['max', '4x<A> + 5x<B>', ROUGE], ['s. c.', '2x<A> + x<B> ≤ 800', BLEU], ['', 'x<A> + 2x<B> ≤ 700', ORANGE], ['', 'x<B> ≤ 300', VERT], ['', 'x<A>, x<B> ≥ 0', '#55607a']];
  S.ajoute(S.fond.objets, `<g>${P.svg}${P.poly(REG, { fond: '#bbf7d0', couleur: VERT, opacite: .7 })}
    ${P.droite(2, 1, 800, { couleur: BLEU, ep: 2.5 })}${P.droite(1, 2, 700, { couleur: ORANGE, ep: 2.5 })}${P.droite(0, 1, 300, { couleur: VERT, ep: 2.5 })}
    <rect x="480" y="20" width="400" height="166" rx="16" fill="#fff" stroke="#d6deee" stroke-width="2"/>
    ${NUM.t(500, 44, 'Les yaourts (Cours 1)', 'font-size="14" font-weight="800" fill="#55607a" text-anchor="start"')}
    ${prog.map(([a, b, c], i) => `${NUM.t(530, 72 + i * 24, a, 'font-size="15" font-weight="800" fill="#1b2440" text-anchor="end"')}<rect x="542" y="${61 + i * 24}" width="14" height="5" rx="2" fill="${c}"/>${NUM.t(566, 72 + i * 24, b, `font-size="15" font-weight="700" fill="${ENCRE}" text-anchor="start" ${D.MONO}`)}`).join('')}
    <rect x="480" y="198" width="400" height="172" rx="16" fill="#f7f9fd" stroke="#d6deee" stroke-width="2"/></g>`);
}
/* zone d'information (en bas à droite) : lignes de texte */
const info = (S, lignes, o = {}) => S.dessine(`<g>${lignes.map((l, i) => NUM.t(500, 230 + i * (o.pas || 26), l[0], `font-size="${l[2] || 16}" font-weight="${l[3] || 700}" fill="${l[1] || ENCRE}" text-anchor="start"`)).join('')}</g>`);

/* une droite de profit : pointillés rouges, et en trait plein son morceau dans la région */
function droiteZ(S, v, o = {}) {
  const c = P.corde(REG, 4, 5, v);
  return S.dessine(`<g opacity="${o.pale ? .35 : 1}">${P.droite(4, 5, v, { couleur: ROUGE, pointille: true, ep: o.pale ? 2 : 3 })}`
    + (c && !o.pale ? (Math.hypot(c[0][0] - c[1][0], c[0][1] - c[1][1]) > 1 ? P.seg(c[0][0], c[0][1], c[1][0], c[1][1], { couleur: ROUGE, ep: 7 }) : P.point(c[0][0], c[0][1], { r: 6, fond: ROUGE })) : '') + '</g>');
}
/* étiquette « z = … » posée sur la droite, dans le coin haut-droit du repère (zone vide) */
const POSE = { 0: [-14, 11, 'bas'], 1000: [275, -20], 2200: [415, 108], 2900: [420, 244], 1400: [230, 96], 2500: [400, 180] };
function etiquetteZ(S, v) {
  const [a, b, bas] = POSE[v] || [0, 0];
  return S.dessine(NUM.etiquette(P.X(a) + (bas ? 34 : 0), P.Y(b) + (bas ? 20 : -16), `z = ${NUM.n(v)}`, ROUGE, { taille: 13 }));
}
const coin = (S, k, o = {}) => { const C = COINS.find(c => c.k === k); return S.dessine(P.point(C.p[0], C.p[1], { r: 7, ...o })); };

/* --- le carnet (panneau de droite) --- */
const aTrouver = t => `<span style="color:#9aa6bd">${t}</span>`;
function carnet(o) {
  let h = H.champ('Profit', 'z = 4x<sub>A</sub> + 5x<sub>B</sub>') + H.champ('Région réalisable', 'en vert');
  let dr = '';
  if (o.points) dr += H.table(['Point', 'Profit z'], o.points.map(([a, b, vu]) => vu ? [`(${a}, ${b})`, NUM.n(z(a, b))] : [`(${a}, ${b})`, aTrouver('?')]));
  if (o.droites) dr += H.champ('Droites tracées', o.droites);
  if (o.glisse) dr += H.champ('La droite glisse', 'z augmente ⇒ parallèle, vers le haut à droite', o.glisse === 'new' ? 'new' : '');
  if (o.max) dr += H.champ('Dernière droite qui touche', 'z = 2200', o.max === 'new' ? 'new' : '');
  let co = '';
  if (o.coins) co += H.table(['Coin', 'Profit z'], COINS.filter(c => o.coins.includes(c.k)).map(c => [`(${c.p[0]}, ${c.p[1]})`, NUM.n(z(...c.p))]), { vu: o.coins.indexOf('c2') >= 0 && o.surligne ? COINS.filter(c => o.coins.includes(c.k)).findIndex(c => c.k === 'c2') : -1 });
  if (o.calc) co += o.calc;
  if (o.optimum) co += H.champ('Production optimale', '(300, 200)', o.optimum === 'new' ? 'new' : '') + H.champ('Profit maximal', 'z = 2200 €', o.optimum === 'new' ? 'new' : '');
  return H.env('data', 'Le problème', 'yaourts A et B', h)
    + (dr ? H.env('paquet', 'Les droites de profit', '4x<sub>A</sub> + 5x<sub>B</sub> = z', dr) : '')
    + (co ? H.env('trame', 'L\'optimum', 'sur la région verte', co) : '')
    + (o.vide ? H.vide(o.vide) : '');
}
const CALC = `<div class="formule" style="font-size:15px;line-height:1.6">x<sub>A</sub> + 2x<sub>B</sub> = 700 ⇒ x<sub>A</sub> = 700 − 2x<sub>B</sub><br>2(700 − 2x<sub>B</sub>) + x<sub>B</sub> = 800<br>1400 − 3x<sub>B</sub> = 800 ⇒ x<sub>B</sub> = 200<br>x<sub>A</sub> = 700 − 400 = 300</div>`;

/* étape « une droite, un profit » : trois points de la droite z = 1000 */
const PTS1000 = [{ k: 'p1', p: [250, 0] }, { k: 'p2', p: [0, 200] }, { k: 'p3', p: [125, 100] }];
const Z_BASCULE = [0, 1000, 2200, 2900];

JEU.niveau('m3-n2', {
  vue: '0 0 900 420',
  panneauTitre: 'Le carnet',
  description: 'Le repère x_A, x_B des yaourts : la région réalisable en vert, les droites des trois contraintes, et les droites de profit en rouge',
  astuce: 'Lis « Le cours » et fais ce qu\'il demande sur la figure. Le carnet, à droite, garde ce que tu as trouvé. Flèches ← → pour avancer ou reculer.',
  init,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Retour aux yaourts du cours : le fabricant gagne <b>4 €</b> par kg de yaourt A et <b>5 €</b> par kg de yaourt B. Son profit est
        <b>z = 4x<sub>A</sub> + 5x<sub>B</sub></b>. Au niveau 1, tu as dessiné la <b>région réalisable</b> (en vert) : toutes les productions qui respectent
        les stocks de fraises, de lait et de sucre.
        <p><b>Ta mission :</b> trouver, dans la région verte, la production qui rapporte <b>le plus</b>, rien qu'avec la figure.</p>`,
      panneau: () => carnet({ vide: 'Le carnet se remplira au fil des étapes.' }),
      async scene(S, r) {
        const g = S.dessine(P.poly(REG, { fond: '#86efac', couleur: VERT, opacite: .55 }));
        if (r.anim) await S.apparait(g, 700);
        info(S, [['Quelle production (x<A>, x<B>)', '#55607a', 15], ['rapporte le plus ?', '#55607a', 15], ['z = 4x<A> + 5x<B> = ?', ROUGE, 20, 800]], { pas: 30 });
      } },

    { titre: 'Une droite, un profit', source: 'Cours 1 · diapo 56',
      cours: [
        { texte: `Fixons un profit, par exemple <b>z = 1000 €</b>. Les productions qui rapportent exactement 1000 € vérifient
            ${NUM.f('4x<sub>A</sub> + 5x<sub>B</sub> = 1000')}C'est l'équation d'une <b>droite</b>. Trois de ses points sont marqués sur la figure.`,
          faire: 'Clique sur les trois points pour calculer leur profit.',
          action: { clic: ['p1', 'p2', 'p3'] },
          apres: `Les trois points rapportent <b>le même profit, 1000 €</b> : ils sont sur la même droite (en rouge). Chaque valeur de z a sa droite ;
            le morceau en trait plein, dans la région verte, regroupe les productions <b>réalisables</b> qui rapportent 1000 €.`,
          scene(S, c) {
            if (c.fait) { droiteZ(S, 1000); etiquetteZ(S, 1000); }
            PTS1000.forEach(({ k, p }) => S.dessine(P.point(p[0], p[1], { k, r: 8, fond: c.vus.has(k) ? ROUGE : '#fff', couleur: c.vus.has(k) ? ROUGE : ENCRE })));
            const d = PTS1000.find(q => q.k === c.dernier);
            info(S, d ? [[`Point (${d.p[0]}, ${d.p[1]})`, '#55607a', 15], [prof(...d.p), ROUGE, 19, 800]] : [['Clique sur un point marqué.', '#55607a', 15]], { pas: 34 });
          },
          panneau: c => carnet({ points: PTS1000.map(({ k, p }) => [p[0], p[1], c.vus.has(k)]) }), panneauTitre: 'Le carnet' }],
      texte: 'Retour à la mission. Une production plus équilibrée : <b>100 kg de A et 120 kg de B</b>.',
      q: { p: 'La production (100, 120) est-elle sur la droite 4x<sub>A</sub> + 5x<sub>B</sub> = 1000 ?', colonne: true, o: [
        ['Oui : elle rapporte exactement 1000 €', true, '4 × 100 + 5 × 120 = 400 + 600 = 1000. Elle est sur la même droite que les trois points du cours, et dans la région verte : c\'est une production réalisable à 1000 €.'],
        ['Non : elle rapporte 980 €', false, 'Tu as échangé les coefficients (5 × 100 + 4 × 120 = 980). Le yaourt A rapporte 4 €, le B 5 € : z = 4 × 100 + 5 × 120.'],
        ['Non : elle est dans la région verte, donc elle rapporte plus que 1000 €', false, 'Être dans la région verte veut dire « réalisable », pas « rentable ». Calcule : 4 × 100 + 5 × 120 = 1000.']] },
      panneau: r => carnet({ points: PTS1000.map(({ p }) => [p[0], p[1], true]).concat(r.repondu ? [[100, 120, true]] : []) }),
      scene(S, r) {
        droiteZ(S, 1000); etiquetteZ(S, 1000);
        PTS1000.forEach(({ p }) => S.dessine(P.point(p[0], p[1], { r: 6, fond: ROUGE, couleur: ROUGE })));
        S.dessine(P.point(100, 120, { r: 8, fond: r.repondu ? ROUGE : '#fff', label: '(100, 120)', dx: -40, dy: 28 }));
        info(S, r.repondu ? [['Point (100, 120)', '#55607a', 15], [prof(100, 120), ROUGE, 19, 800]] : [['Point (100, 120)', '#55607a', 15], ['4 × 100 + 5 × 120 = ?', ROUGE, 19, 800]], { pas: 34 });
      } },

    { titre: 'Faire glisser la droite', source: 'Cours 1 · diapo 56',
      cours: [
        { texte: 'Sur sa figure, le cours trace <b>quatre</b> droites de profit : z = 0, 1000, 2200 et 2900.',
          faire: 'Affiche chacune des quatre droites.',
          action: { bascule: Z_BASCULE.map(v => `z = ${v}`) },
          apres: [
            'Seul le point (0, 0), <b>ne rien produire</b>, rapporte 0 €.',
            'La droite <b>traverse</b> la région verte : beaucoup de productions réalisables rapportent 1000 €.',
            'La droite ne touche plus la région <b>qu\'en un seul point</b>, un coin.',
            'La droite passe <b>au-dessus</b> de la région verte : aucune production réalisable ne rapporte 2900 €.'],
          scene(S, c) {
            Z_BASCULE.forEach((v, i) => { if (c.vus.has(i) && i !== c.choix) droiteZ(S, v, { pale: true }); });
            if (c.choix != null) { droiteZ(S, Z_BASCULE[c.choix]); etiquetteZ(S, Z_BASCULE[c.choix]); }
            const v = Z_BASCULE[c.choix];
            info(S, c.choix == null ? [['Choisis une droite.', '#55607a', 15]]
              : [[`4x<A> + 5x<B> = ${v}`, ROUGE, 19, 800], [v === 2900 ? 'aucun point vert' : v === 2200 ? 'un seul point vert' : v === 0 ? 'un seul point : (0, 0)' : 'un segment de points verts', '#55607a', 15]], { pas: 32 });
          },
          panneau: c => carnet({ droites: [...c.vus].sort().map(i => `z = ${Z_BASCULE[i]}`).join(', ') || '—' }) },
        { texte: `Les quatre droites sont <b>parallèles</b> : seul z change. Quand z augmente, la droite glisse vers le haut et vers la droite.`,
          faire: 'Fais glisser la droite de z = 0 à z = 2900, et regarde le morceau en trait plein.',
          action: { bouton: 'Faire glisser la droite' },
          apres: `Tant que la droite coupe la région verte, une production réalisable rapporte z. Après <b>z = 2200</b>, plus aucune :
            le meilleur profit est celui de la <b>dernière droite qui touche</b> la région.`,
          async scene(S, c) {
            const g = S.dessine('<g></g>'), t = S.dessine('<g></g>');
            const poser = v => {
              const cc = P.corde(REG, 4, 5, v);
              g.innerHTML = P.droite(4, 5, v, { couleur: ROUGE, pointille: true }) + (cc ? (Math.hypot(cc[0][0] - cc[1][0], cc[0][1] - cc[1][1]) > 1 ? P.seg(cc[0][0], cc[0][1], cc[1][0], cc[1][1], { couleur: ROUGE, ep: 7 }) : P.point(cc[0][0], cc[0][1], { r: 6, fond: ROUGE })) : '');
              t.innerHTML = [NUM.t(500, 236, `z = ${NUM.n(Math.round(v / 10) * 10)}`, `font-size="24" font-weight="900" fill="${ROUGE}" text-anchor="start"`),
                NUM.t(500, 270, cc ? 'la droite coupe la région' : 'plus aucun point vert', `font-size="16" font-weight="700" fill="${cc ? VERT : ROUGE}" text-anchor="start"`)].join('');
            };
            if (!c.anim) { if (c.fait) droiteZ(S, 2200, { pale: true }); poser(c.fait ? 2900 : 0); return; }
            await S.tween(4200, (k, u) => poser(2900 * u));
            droiteZ(S, 2200, { pale: true });
          },
          panneau: c => carnet({ droites: 'z = 0, 1000, 2200, 2900', glisse: true, max: c.fait ? 'new' : false }) }],
      texte: 'Retour à la mission. Le fabricant voudrait gagner <b>2500 €</b>.',
      q: { p: 'Existe-t-il une production réalisable qui rapporte 2500 € ?', colonne: true, o: [
        ['Non : la droite z = 2500 est au-delà de 2200, elle ne rencontre plus la région verte', true, 'La droite z = 2500 est parallèle aux autres, entre z = 2200 et z = 2900 : elle passe au-dessus de la région. Aucune production qui respecte les stocks ne rapporte 2500 €.'],
        ['Oui : 500 kg de yaourt B, car 5 × 500 = 2500', false, 'Ce point est sur la droite, mais pas dans la région verte : la contrainte du sucre impose x<sub>B</sub> ≤ 300.'],
        ['Oui : 625 kg de yaourt A, car 4 × 625 = 2500', false, 'Ce point n\'est pas réalisable : il faudrait 2 × 625 = 1250 kg de fraises, pour 800 kg en stock.']] },
      panneau: r => carnet({ droites: 'z = 0, 1000, 2200, 2900', glisse: true, max: true }),
      scene(S, r) {
        droiteZ(S, 2200, { pale: true });
        droiteZ(S, 2500); etiquetteZ(S, 2500);
        info(S, [['4x<A> + 5x<B> = 2500', ROUGE, 19, 800], [r.repondu ? 'au-delà de 2200 : aucun point vert' : 'touche-t-elle la région verte ?', '#55607a', 15]], { pas: 32 });
      } },

    { titre: 'Les coins de la région', source: 'Cours 1 · diapos 56 et 71',
      cours: [
        { texte: 'La droite z = 2200 touche la région en un seul point : un <b>coin</b>, là où la droite des fraises (bleue) croise celle du lait (orange).',
          faire: 'Clique sur ce coin.',
          action: { clic: 'c2' },
          apres: `En ce coin, les deux contraintes sont des <b>égalités</b> : 2x<sub>A</sub> + x<sub>B</sub> = 800 et x<sub>A</sub> + 2x<sub>B</sub> = 700.
            On résout ce système de deux équations (carnet) : le coin est <b>(300, 200)</b>.`,
          scene(S, c) {
            droiteZ(S, 2200, { pale: true });
            coin(S, 'c2', { k: 'c2', r: 9, fond: c.fait ? ROUGE : '#fff', label: c.fait ? '(300, 200)' : '', dx: 46, dy: -12 });
            info(S, c.fait ? [['2x<A> + x<B> = 800', BLEU, 17, 800], ['x<A> + 2x<B> = 700', '#b45309', 17, 800], ['⇒ x<A> = 300, x<B> = 200', ENCRE, 18, 800]] : [['Où la droite z = 2200', '#55607a', 15], ['touche-t-elle la région ?', '#55607a', 15]], { pas: 32 });
          },
          panneau: c => carnet({ droites: 'z = 0, 1000, 2200, 2900', max: true, calc: c.fait ? CALC : '' }) }],
      texte: 'Retour à la mission. Un autre coin de la région verte : là où la droite du <b>lait</b> (orange) croise celle du <b>sucre</b> (verte).',
      q: { p: 'Quelles sont les coordonnées de ce coin ? Écris x<sub>A</sub> ; x<sub>B</sub>.', saisie: {
        verifier: NUM.nombres([100, 300], 0, 'La droite du sucre donne x_B = 300 ; remplace dans x_A + 2x_B = 700.'), aide: 'x_A ; x_B', essai: '100 ; 300',
        ex: 'Sucre : x<sub>B</sub> = 300. Lait : x<sub>A</sub> + 2 × 300 = 700, donc x<sub>A</sub> = 100. Le coin est (100, 300).' } },
      panneau: r => carnet({ droites: 'z = 0, 1000, 2200, 2900', max: true, calc: CALC, coins: r.repondu ? ['c2', 'c3'] : ['c2'] }),
      scene(S, r) {
        coin(S, 'c2', { r: 7, fond: ROUGE, label: '(300, 200)', dx: 46, dy: -12 });
        coin(S, 'c3', { r: 9, fond: r.repondu ? ROUGE : '#fff', label: r.repondu ? '(100, 300)' : '?', dx: 0, dy: -16 });
        info(S, r.repondu ? [['x<B> = 300', VERT, 17, 800], ['x<A> + 2 × 300 = 700 ⇒ x<A> = 100', '#b45309', 17, 800]] : [['x<B> = 300  (sucre)', VERT, 17, 800], ['x<A> + 2x<B> = 700  (lait)', '#b45309', 17, 800]], { pas: 32 });
      } },

    { titre: 'Le meilleur coin', source: 'Cours 1 · diapos 56 et 71',
      cours: [
        { texte: 'La région verte a <b>cinq</b> coins. La droite qui glisse quitte la région par l\'un d\'eux.',
          faire: 'Clique sur les cinq coins pour calculer leur profit.',
          action: { clic: COINS.map(c => c.k) },
          apres: 'Le plus grand profit des cinq coins est <b>2200 €</b>, en (300, 200) : c\'est bien le coin par lequel la droite de profit quitte la région.',
          scene(S, c) {
            COINS.forEach(C => coin(S, C.k, { k: C.k, r: 8, fond: c.vus.has(C.k) ? ROUGE : '#fff' }));
            const d = COINS.find(C => C.k === c.dernier);
            info(S, d ? [[`Coin (${d.p[0]}, ${d.p[1]})`, '#55607a', 15], [prof(...d.p), ROUGE, 19, 800]] : [['Clique sur un coin.', '#55607a', 15]], { pas: 34 });
          },
          panneau: c => carnet({ coins: COINS.filter(C => c.vus.has(C.k)).map(C => C.k), surligne: c.fait }) }],
      texte: 'Retour à la mission. Le fabricant hésite entre ces cinq productions.',
      q: { p: 'Laquelle maximise son profit ? (tu peux cliquer sur le coin)', o: [
        ['(300, 200)', true, '4 × 300 + 5 × 200 = 2200 : c\'est le plus grand profit, et le coin que touche la dernière droite de profit.', 'c2'],
        ['(100, 300)', false, '4 × 100 + 5 × 300 = 1900 : moins que 2200. Produire le maximum de B ne suffit pas, car B consomme beaucoup de lait.', 'c3'],
        ['(400, 0)', false, '4 × 400 + 5 × 0 = 1600 : moins que 2200. On utilise toutes les fraises, mais on ne fait aucun yaourt B.', 'c1'],
        ['(0, 300)', false, '4 × 0 + 5 × 300 = 1500 : moins que 2200.', 'c4']] },
      panneau: r => carnet({ coins: COINS.map(C => C.k), surligne: true, optimum: r.repondu ? 'new' : false }),
      scene(S, r) {
        if (r.repondu) { droiteZ(S, 2200); etiquetteZ(S, 2200); }
        COINS.forEach(C => coin(S, C.k, { k: C.k, r: 8, fond: r.repondu && C.k === 'c2' ? ROUGE : '#fff' }));
        info(S, r.repondu ? [['Production optimale', '#55607a', 15], ['x<A> = 300 kg, x<B> = 200 kg', ENCRE, 18, 800], ['z = 2200 €', ROUGE, 22, 900]] : [['Cinq coins, cinq profits.', '#55607a', 15]], { pas: 32 });
      } },

    { titre: 'Réalisable n\'est pas optimal', source: 'Cours 1 · diapos 55 et 61',
      cours: [
        { texte: `Sur sa figure, le cours marque deux points : un <b>bleu</b>, « OK », et un <b>rouge</b>, « KO ».
            ${H.def('Solution réalisable :', 'une production qui satisfait <b>toutes</b> les contraintes (diapo 55).')}`,
          faire: 'Regarde chacun des deux points.',
          action: { bascule: ['Point bleu (100, 200)', 'Point rouge (300, 400)'] },
          apres: [
            `Fraises 2 × 100 + 200 = 400 ≤ 800, lait 100 + 2 × 200 = 500 ≤ 700, sucre 200 ≤ 300 : <b>réalisable</b> (OK). Mais il ne rapporte que
              4 × 100 + 5 × 200 = <b>1400 €</b> : la droite z = 1400 coupe encore la région, on peut la faire glisser plus loin.`,
            `Lait : 300 + 2 × 400 = 1100 &gt; 700, et sucre : 400 &gt; 300. Ce point est <b>hors</b> de la région verte : <b>non réalisable</b> (KO).`],
          scene(S, c) {
            S.dessine(P.point(100, 200, { r: 8, fond: BLEU, couleur: BLEU, label: 'OK', dx: -24, dy: 5 }));
            S.dessine(P.point(300, 400, { r: 8, fond: ROUGE, couleur: ROUGE, label: 'KO', dx: 26, dy: 5 }));
            if (c.choix === 0) { droiteZ(S, 1400); etiquetteZ(S, 1400); }
            info(S, c.choix === 0 ? [['(100, 200) : réalisable', BLEU, 17, 800], [prof(100, 200), ROUGE, 18, 800], ['< 2200 : pas optimal', '#55607a', 15]]
              : c.choix === 1 ? [['(300, 400) : non réalisable', ROUGE, 17, 800], ['lait : 300 + 800 = 1100 > 700', '#b45309', 16, 700], ['sucre : 400 > 300', VERT, 16, 700]]
              : [['Choisis un point.', '#55607a', 15]], { pas: 32 });
          },
          panneau: () => carnet({ coins: COINS.map(C => C.k), surligne: true, optimum: true }) }],
      texte: 'Retour à la mission. Un employé propose <b>200 kg de A et 250 kg de B</b>.',
      q: { p: 'Que vaut cette production (200, 250) ?', colonne: true, o: [
        ['Réalisable, mais pas optimale : elle rapporte 2050 €, moins que 2200 €', true, 'Fraises 400 + 250 = 650 ≤ 800, lait 200 + 500 = 700 ≤ 700, sucre 250 ≤ 300 : réalisable. Profit 4 × 200 + 5 × 250 = 2050 &lt; 2200.'],
        ['Non réalisable : elle dépasse le stock de lait', false, 'Lait : 200 + 2 × 250 = 700. Le stock est de 700 kg et la contrainte est « ≤ 700 » : l\'égalité est permise.'],
        ['Réalisable et optimale, puisqu\'elle utilise tout le lait', false, 'Utiliser tout le lait ne suffit pas : elle rapporte 4 × 200 + 5 × 250 = 2050 €, moins que les 2200 € de (300, 200).']] },
      panneau: r => carnet({ coins: COINS.map(C => C.k), surligne: true, optimum: true }),
      scene(S, r) {
        coin(S, 'c2', { r: 7, fond: ROUGE, label: '(300, 200)', dx: 46, dy: -12 });
        S.dessine(P.point(200, 250, { r: 8, fond: r.repondu ? BLEU : '#fff', label: '(200, 250)', dx: -48, dy: -10 }));
        info(S, r.repondu ? [['(200, 250) : réalisable', BLEU, 17, 800], [prof(200, 250), ROUGE, 18, 800], ['< 2200 : pas optimal', '#55607a', 15]] : [['(200, 250) : réalisable ?', '#55607a', 16], ['optimale ?', '#55607a', 16]], { pas: 32 });
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu as trouvé l\'optimum des yaourts rien qu\'avec la figure.'
        + H.cle('les productions qui rapportent un profit z forment la droite <b>4x<sub>A</sub> + 5x<sub>B</sub> = z</b>. Toutes ces droites sont parallèles. '
          + 'On fait <b>glisser</b> la droite dans le sens où z augmente : la <b>dernière</b> qui touche la région réalisable donne l\'optimum, ici en un coin, '
          + '<b>(300, 200)</b>, pour <b>z = 2200 €</b>. Une solution réalisable n\'est pas forcément optimale.'),
      panneau: () => carnet({ coins: COINS.map(C => C.k), surligne: true, optimum: true }),
      scene(S) { droiteZ(S, 2200); etiquetteZ(S, 2200); coin(S, 'c2', { r: 9, fond: ROUGE, label: '(300, 200)', dx: 46, dy: -12 }); info(S, [['Optimum : (300, 200)', ENCRE, 18, 800], ['z = 2200 €', ROUGE, 24, 900]], { pas: 34 }); } }
  ]
});
})();
