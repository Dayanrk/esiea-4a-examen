/* Monde 3 · Tests d'hypothèses — cours 3, présentation générale : niveau 1 (les niveaux 2 à 6 sont dans monde3-suite.js).
   Source : APD_S5a_Tests_hypotheses_presentation_generale_SY02 (1).ipynb, parties 1 et 2 (exemple des écoles,
   notations, bonnes et mauvaises décisions). Page de cours correspondante : projet campus, cours/03-tests-hypotheses.md.
   C'est le niveau modèle de la matière : chaque notion est enseignée dans « Le cours » avant sa question. */
(() => {
const { D, H } = JEU;

/* =====================================================================
   Niveau 1 · Deux hypothèses, deux erreurs — population, échantillon, estimation p̂, H0 et H1, règle de décision,
   D1 et D̄1, les quatre cas, α, β, puissance, asymétrie des risques, « conserver n'est pas prouver ».
   S5a, parties 1-2. Nombres du notebook : n = 100, p̂ = 0,25, H0 : p = 0,2, H1 : p = 0,3, s = 0,28, β = 0,296
   (vérifié en R : pbinom(27, 100, 0.3) = 0,2963662 ; la cellule du notebook affiche 0,377 à cause d'un arrondi,
   voir la page de cours, section 1).
   ===================================================================== */
const BLEU = '#2554c7', VERT = '#157347', ROUGE = '#b42318';

/* --- les 100 écoles de l'échantillon, dont 25 concernées (tirage fixe, pour que la scène soit toujours la même) --- */
const CONCERNEES = (() => { const s = new Set(); let a = 7; while (s.size < 25) { a = (a * 21 + 11) % 100; s.add(a); } return s; })();
const ECOLE = (c, fond) => `<path d="M-13 1L0 -10L13 1V12H-13Z" fill="${fond}" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><rect x="-3" y="4" width="6" height="8" fill="${c}" opacity=".55"/>`;
async function ecoles(S, anim) {
  let h = '';
  for (let i = 0; i < 100; i++) {
    const x = 74 + (i % 10) * 38, y = 46 + Math.floor(i / 10) * 33;
    h += `<g class="ec" data-i="${i}" transform="translate(${x} ${y})">${ECOLE('#7c89a8', '#fff')}</g>`;
  }
  const g = S.dessine(`<g>${h}</g>`);
  const colorer = i => { const e = g.querySelector(`[data-i="${i}"]`); e.innerHTML = ECOLE(BLEU, '#bfd3ff'); };
  if (!anim) { CONCERNEES.forEach(colorer); return; }
  for (const i of [...CONCERNEES].sort((a, b) => a - b)) { await S.pause(55); colorer(i); }
}
const resume = (S, p) => S.dessine(`<g>${D.txt(660, 92, 'Échantillon : n = 100 écoles', 'font-size="19" font-weight="800" fill="#1b2440"')}
  <g transform="translate(560 140)">${ECOLE(BLEU, '#bfd3ff')}</g>${D.txt(584, 146, 'concernées : X = 25', 'font-size="18" font-weight="700" fill="#1b2440" text-anchor="start"')}
  <g transform="translate(560 182)">${ECOLE('#7c89a8', '#fff')}</g>${D.txt(584, 188, 'non concernées : 75', 'font-size="18" font-weight="700" fill="#55607a" text-anchor="start"')}
  ${p ? `<rect x="500" y="232" width="330" height="70" rx="16" fill="#e9f0ff" stroke="${BLEU}" stroke-width="2.5"/>${D.txt(665, 276, 'p̂ = X / n = 25 / 100 = 0,25', `font-size="21" font-weight="800" fill="${BLEU}"`)}
     ${D.txt(665, 336, 'p, la vraie proportion : inconnue', 'font-size="16" font-weight="700" fill="#55607a"')}` : ''}</g>`);

/* --- la droite des valeurs de p̂, avec les deux hypothèses, le seuil et la valeur observée --- */
const R1 = APD.repere({ x: 70, y: 70, w: 760, h: 200, de: 0.1, a: 0.4, ymax: 1, grad: [0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4], titre: 'valeur de p̂' });
const drapeau = (v, t, c) => { const x = R1.X(v), b = R1.base; return `<g><path d="M${x} ${b}V${b - 168}" stroke="${c}" stroke-width="3"/><path d="M${x} ${b - 168}h96l-12 15 12 15h-96z" fill="${c}"/>${D.txt(x + 42, b - 147, t, 'font-size="15" font-weight="800" fill="#fff"')}</g>`; };
const observe = () => { const x = R1.X(0.25), b = R1.base; return `<g><path d="M${x} ${b - 4}l-11 -20h22z" fill="#1b2440"/>${D.txt(x, b - 32, 'p̂ = 0,25', 'font-size="16" font-weight="800" fill="#1b2440"')}</g>`; };
function droite(S, o = {}) {
  let h = '';
  if (o.region) {
    const xs = R1.X(0.28), b = R1.base;
    h += `<rect x="${xs}" y="${b - 196}" width="${R1.X(0.4) - xs}" height="196" fill="${BLEU}" opacity=".10"/><rect x="${R1.X(0.1)}" y="${b - 196}" width="${xs - R1.X(0.1)}" height="196" fill="${VERT}" opacity=".07"/>`
      + D.txt((xs + R1.X(0.4)) / 2, b - 205, 'choisir H₁ (D₁)', `font-size="15" font-weight="800" fill="${BLEU}"`)
      + D.txt((xs + R1.X(0.1)) / 2, b - 205, 'conserver H₀ (D̄₁)', `font-size="15" font-weight="800" fill="${VERT}"`)
      + R1.marque(0.28, { label: o.seuil ? 's = 0,28' : 's = ?', haut: 196, couleur: BLEU, ep: 3, pointille: false, dx: 34 });
  }
  if (o.hyp) h += drapeau(0.2, 'H₀ : p = 0,2', VERT) + drapeau(0.3, 'H₁ : p = 0,3', BLEU);
  return S.dessine(`<g>${R1.svg}${h}${observe()}</g>`);
}

/* --- le tableau des quatre cas : vérité (lignes) × décision (colonnes) --- */
const CASES = {
  c00: ['Erreur de 1re espèce', 'α = P(D₁ | H₀)', 'err'], c01: ['Bonne décision', '1 − α', 'ok'],
  c10: ['Bonne décision', 'puissance 1 − β = P(D₁ | H₁)', 'ok'], c11: ['Erreur de 2de espèce', 'β = P(D̄₁ | H₁)', 'err']
};
const TX = [260, 560], TY = [100, 230], TW = 300, TH = 130;
function tableau(S, o = {}) {
  const rev = o.rev || [], halo = o.halo || [];
  let h = `<rect x="40" y="30" width="820" height="330" rx="18" fill="#fff" stroke="#d6deee" stroke-width="2"/>`
    + D.txt(150, 62, 'vérité ↓  décision →', 'font-size="14" font-weight="700" fill="#55607a"')
    + D.txt(410, 72, 'D₁ : choisir H₁', `font-size="18" font-weight="800" fill="${BLEU}"`)
    + D.txt(710, 72, 'D̄₁ : conserver H₀', `font-size="18" font-weight="800" fill="${VERT}"`)
    + D.txt(150, 172, 'H₀ vraie', 'font-size="19" font-weight="800" fill="#1b2440"')
    + D.txt(150, 302, 'H₁ vraie', 'font-size="19" font-weight="800" fill="#1b2440"');
  if (o.ligne != null) h += `<rect x="46" y="${TY[o.ligne] + 4}" width="808" height="${TH - 8}" rx="14" fill="#ffd84d" opacity=".25"/>`;
  if (o.col != null) h += `<rect x="${TX[o.col] + 4}" y="36" width="${TW - 8}" height="318" rx="14" fill="#ffd84d" opacity=".3"/>`;
  [0, 1].forEach(li => [0, 1].forEach(co => {
    const k = `c${li}${co}`, [titre, formule, type] = CASES[k], x = TX[co] + 10, y = TY[li] + 8, w = TW - 20, hh = TH - 16;
    const vu = rev.includes(k), err = type === 'err';
    const fond = vu ? (err ? '#fdebea' : '#e3f6ec') : '#f4f7fc', bord = vu ? (err ? ROUGE : VERT) : '#c3cde0';
    h += `<g data-k="${k}">${halo.includes(k) ? `<rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${hh + 12}" rx="18" fill="#ffd84d" opacity=".75"/>` : ''}
      <rect class="cadre" x="${x}" y="${y}" width="${w}" height="${hh}" rx="14" fill="${fond}" stroke="${bord}" stroke-width="2.5"/>`
      + (vu ? D.txt(x + w / 2, y + 40, titre, `font-size="18" font-weight="800" fill="${err ? ROUGE : VERT}"`)
          + D.txt(x + w / 2, y + 70, formule, 'font-size="15" font-weight="700" fill="#1b2440"')
          + (o.val?.[k] ? D.txt(x + w / 2, y + 98, o.val[k], `font-size="16" font-weight="800" fill="#1b2440" ${D.MONO}`) : '')
        : D.txt(x + w / 2, y + 66, '?', 'font-size="30" font-weight="800" fill="#9aa6bd"'))
      + (o.tag?.[k] ? `<g transform="translate(${x + w - 62} ${y + 4})"><rect width="64" height="22" rx="11" fill="#1b2440"/>${D.txt(32, 15, o.tag[k], 'font-size="12" font-weight="800" fill="#fff"')}</g>` : '')
      + '</g>';
  }));
  return S.dessine(`<g>${h}</g>`);
}
const TOUT = ['c00', 'c01', 'c10', 'c11'];

/* --- le dossier (panneau de droite) : ce qu'on sait, étape après étape --- */
const vu = (r, k) => r.i > k || (r.i === k && r.repondu);
const neuf = (r, k) => r.i === k && r.repondu ? 'new' : '';
function dossier(r) {
  let h = H.champ('Proportion p (population)', 'inconnue') + H.champ('Échantillon', 'n = 100 écoles') + H.champ('Écoles concernées', 'X = 25');
  if (vu(r, 1)) h += H.champ('Estimation', 'p̂ = 0,25', neuf(r, 1));
  let hyp = vu(r, 2) ? H.champ('H₀ (référence)', 'p = 0,2', neuf(r, 2)) + H.champ('H₁ (alternative)', 'p = 0,3', neuf(r, 2)) : '';
  if (vu(r, 3)) hyp += H.champ('Règle', 'H₁ si p̂ ≥ s', neuf(r, 3));
  if (vu(r, 4)) hyp += H.champ('Seuil (niveau 2)', 's = 0,28', neuf(r, 4)) + H.champ('Décision', 'D̄₁ : H₀ conservée', neuf(r, 4));
  let ris = '';
  if (vu(r, 6)) ris += H.champ('Risque de 1re espèce', 'α = 5 %', neuf(r, 6));
  if (vu(r, 7)) ris += H.champ('Risque de 2de espèce', 'β = 0,296', neuf(r, 7)) + H.champ('Puissance', '1 − β = 0,704', neuf(r, 7));
  return H.env('data', 'Les données', 'ce qu\'on observe', h)
    + (hyp ? H.env('paquet', 'Le test', 'ce qu\'on décide', hyp) : '')
    + (ris ? H.env('trame', 'Les risques', 'ce qu\'on contrôle', ris) : '')
    + (r.i < 2 ? H.vide('Les hypothèses et la règle s\'ajouteront ici.') : '');
}

JEU.niveau('m3-n1', {
  panneauTitre: 'Le dossier',
  description: 'Un échantillon de 100 écoles, la droite des valeurs de p̂, puis le tableau des quatre cas',
  astuce: 'Lis « Le cours » avant de répondre. Le dossier, à droite, garde tout ce que tu as établi. Flèches ← → pour avancer ou reculer.',
  panneau: dossier,
  etapes: [
    { titre: 'La mission', anim: true,
      texte: `Le cours part d'un exemple : des <b>écoles</b> et des <b>ordinateurs</b>. Dans toute la population, une proportion <b>p</b> d'écoles est concernée, mais personne ne la connaît.
        On observe un <b>échantillon de 100 écoles</b> : 25 sont concernées (en bleu).
        <p>Deux affirmations s'opposent : « p vaut 0,2 » et « p vaut 0,3 ». Ta mission : <b>décider entre les deux</b> à partir de ces 100 écoles, et savoir quel <b>risque de te tromper</b> tu prends.
        C'est exactement ce que fait un <b>test d'hypothèses</b>.</p>`,
      scene: (S, r) => { resume(S, false); return ecoles(S, r.anim); } },

    { titre: 'Population, échantillon, estimation', source: 'S5a · partie 1',
      texte: 'Avant de décider, il faut séparer ce qu\'on cherche de ce qu\'on voit.',
      lecon: H.def('Population :', 'toutes les écoles. La <b>proportion p</b> d\'écoles concernées y est <b>inconnue</b> : c\'est elle qui nous intéresse.')
        + H.def('Échantillon :', 'les <b>n</b> écoles qu\'on observe vraiment, ici n = 100. On y compte <b>X</b>, le nombre d\'écoles concernées.')
        + H.def('Estimation :', 'la proportion mesurée sur l\'échantillon, notée <b>p̂</b> (« p chapeau »). Le chapeau signale une valeur <b>calculée sur l\'échantillon</b>, pas la vraie valeur.')
        + APD.f(`p̂ = ${APD.frac('X', 'n')} = ${APD.frac('25', '100')} = 0,25`),
      q: { p: 'Que sait-on de p, la vraie proportion ?', colonne: true, o: [
        ['p̂ = 0,25 l\'estime, mais p reste inconnue', true, 'p̂ est calculée sur 100 écoles seulement : c\'est une estimation de p. Toute la question du test est de savoir ce qu\'on peut en conclure sur p.'],
        ['p vaut exactement 0,25', false, '0,25 est la proportion de l\'échantillon, p̂. La proportion de toute la population, p, n\'a pas été mesurée : elle reste inconnue.'],
        ['p vaut 0,2, puisque c\'est l\'une des deux affirmations', false, '0,2 est une affirmation sur p, pas une mesure. On ne sait pas encore laquelle des deux affirmations retenir : c\'est le travail du test.']] },
      scene(S) { ecoles(S, false); resume(S, true); } },

    { titre: 'Les deux hypothèses', source: 'S5a · parties 1-2',
      texte: 'Les deux affirmations sur p deviennent les deux <b>hypothèses</b> du test. Elles ne jouent pas le même rôle.',
      lecon: H.def('Hypothèse nulle H₀ :', 'l\'hypothèse de <b>référence</b>, conservée <b>par défaut</b>.')
        + H.def('Hypothèse alternative H₁ :', 'celle qu\'on ne choisit que si l\'échantillon <b>contredit H₀ assez nettement</b>.')
        + '<p>Les deux hypothèses sont <b>incompatibles</b> (elles ne peuvent pas être vraies ensemble), mais pas forcément <b>complémentaires</b> : ici, p pourrait valoir une troisième valeur. '
        + 'Dans l\'exemple du cours, on ne veut abandonner « p = 0,2 » que si les 100 écoles la contredisent nettement.</p>',
      q: { p: 'Dans l\'exemple des écoles, quelle est l\'hypothèse nulle H₀ ?', o: [
        ['p = 0,2', true, 'C\'est la valeur qu\'on garde par défaut et qu\'on n\'abandonne que si l\'échantillon la contredit nettement. H₁ est donc p = 0,3.'],
        ['p = 0,3', false, 'p = 0,3 est l\'alternative : on ne la choisit que si les données y poussent. L\'hypothèse de référence est celle qu\'on veut abandonner seulement en cas de contradiction nette.'],
        ['p̂ = 0,25', false, 'Une hypothèse porte sur la vraie proportion p, inconnue. p̂ = 0,25 est l\'observation : c\'est elle qui servira à trancher.']] },
      async scene(S, r) {
        const g = droite(S, { hyp: r.repondu });
        if (r.repondu && r.anim) await S.apparait(g, 500);
      } },

    { titre: 'La règle de décision', source: 'S5a · partie 1',
      texte: 'Il faut maintenant une <b>règle</b> qui transforme l\'observation p̂ en décision.',
      lecon: '<p>Une <b>grande</b> valeur de p̂ est défavorable à H₀ : elle va dans le sens de H₁, puisque 0,3 &gt; 0,2. On fixe donc une règle de la forme :</p>'
        + APD.f('choisir H₁ si p̂ ≥ s')
        + '<p><b>s</b> est le <b>seuil</b>, à déterminer. Si p̂ ≥ s, on choisit H₁ ; sinon, on conserve H₀. Le seuil se calcule à partir de la <b>loi de p̂ sous H₀</b>, pour maîtriser le risque de rejeter H₀ à tort : ce sera le niveau 2.</p>',
      q: { p: 'Si H₁ avait été « p = 0,1 » (plus petit que 0,2), quelle règle aurait-on prise ?', colonne: true, o: [
        ['Choisir H₁ si p̂ ≤ s', true, 'Ce sont alors les petites valeurs de p̂ qui vont dans le sens de H₁ : la région où l\'on choisit H₁ passe à gauche. La forme de la règle suit toujours la position de H₁ par rapport à H₀.'],
        ['Choisir H₁ si p̂ ≥ s', false, 'Une grande valeur de p̂ irait vers 0,3 ou plus, pas vers 0,1 : elle ne plaiderait pas pour H₁. La règle regarde du côté de H₁.'],
        ['La même règle : elle ne dépend pas de H₁', false, 'Elle en dépend : on choisit H₁ quand p̂ s\'écarte de H₀ dans la direction de H₁.']] },
      async scene(S, r) {
        const g = droite(S, { hyp: true, region: true });
        if (r.anim) await S.apparait(g, 500);
      } },

    { titre: 'Les deux décisions', source: 'S5a · partie 2',
      texte: 'Une règle de décision n\'a que deux issues possibles. Le cours leur donne un nom.',
      lecon: H.def('Règle de décision :', 'elle choisit entre H₀ et H₁ à partir de l\'échantillon.')
        + `<ul><li><b>D₁</b> : la décision de <b>choisir H₁</b> (on rejette H₀).</li><li><b>D̄₁</b> (« D₁ barre ») : la décision contraire, on <b>conserve H₀</b>.</li></ul>`
        + '<p>Le niveau 2 calculera le seuil : pour un risque de 5 %, il vaut <b>s = 0,28</b>.</p>',
      q: { p: 'Avec s = 0,28 et p̂ = 0,25, quelle décision prend-on ?', colonne: true, o: [
        ['D̄₁ : on conserve H₀', true, '0,25 &lt; 0,28 : p̂ n\'atteint pas le seuil, elle est dans la zone verte. L\'échantillon ne contredit pas assez H₀.'],
        ['D₁ : on choisit H₁', false, 'Il faudrait p̂ ≥ 0,28. Or 0,25 est à gauche du seuil.'],
        ['On ne peut pas décider', false, 'Une règle décide toujours : soit p̂ ≥ s, soit p̂ &lt; s. Ici, 0,25 &lt; 0,28.']] },
      async scene(S, r) {
        droite(S, { hyp: true, region: true, seuil: true });
        if (!r.repondu) return;
        const t = S.dessine(APD.tampon(250, 330, 'H₀ CONSERVÉE', VERT));
        if (r.anim) await S.apparait(t, 400);
      } },

    { titre: 'Bonnes et mauvaises décisions', source: 'S5a · partie 2',
      texte: 'La vérité (H₀ ou H₁) est inconnue ; la décision (D₁ ou D̄₁) est la nôtre. On peut donc se tromper.',
      lecon: '<p>Deux vérités possibles, deux décisions possibles : quatre cas, deux bons et deux erreurs.</p>'
        + H.table(['Vérité', 'Décision D₁', 'Décision D̄₁'], [['<b>H₀ vraie</b>', 'erreur de <b>première espèce</b>', 'bonne décision'], ['<b>H₁ vraie</b>', 'bonne décision', 'erreur de <b>seconde espèce</b>']]),
      q: { p: 'Choisir H₁ alors que H₀ est vraie : quelle case ? (tu peux cliquer dans le tableau)', o: [
        ['Erreur de première espèce', true, 'Ligne « H₀ vraie », colonne D₁ : on a rejeté une hypothèse vraie.', 'c00'],
        ['Erreur de seconde espèce', false, 'L\'erreur de seconde espèce est l\'inverse : conserver H₀ (D̄₁) alors que H₁ est vraie. Ligne du bas, colonne de droite.', 'c11'],
        ['Bonne décision', false, 'Choisir H₁ n\'est une bonne décision que si H₁ est vraie. Ici H₀ est vraie : c\'est une erreur.', 'c10']] },
      async scene(S, r) {
        const g = tableau(S, { rev: r.repondu ? TOUT : [], halo: r.repondu ? ['c00'] : [] });
        if (r.repondu && r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Le risque α', source: 'S5a · partie 2',
      texte: 'À chaque erreur, on associe sa <b>probabilité</b>. Commençons par la première.',
      lecon: H.def('Risque de première espèce α :', 'la probabilité de choisir H₁ alors que H₀ est vraie.')
        + APD.f('α = P(D₁ | H₀)')
        + '<p>C\'est une <b>probabilité conditionnelle</b> (cours 2) : on se place dans le monde où H₀ est vraie, et on demande la probabilité de la rejeter quand même. '
        + 'α est <b>fixé à l\'avance</b>, avant de regarder les données ; le cours prend 5 % ou 10 %. On l\'appelle aussi le <b>seuil de significativité</b>.</p>',
      q: { p: 'α = 5 % signifie…', colonne: true, o: [
        ['Si H₀ est vraie, la règle la rejette à tort au plus 5 fois sur 100', true, 'α se calcule en supposant H₀ vraie : c\'est la fréquence des rejets à tort dans ce monde-là. Ligne « H₀ vraie », colonne D₁.'],
        ['H₀ a 5 % de chances d\'être vraie', false, 'Piège classique. α est calculé en supposant que H₀ est vraie : ce n\'est pas la probabilité que H₀ soit vraie.'],
        ['On se trompe dans 5 % des décisions, quelles qu\'elles soient', false, 'α ne mesure qu\'une erreur : rejeter H₀ alors qu\'elle est vraie. L\'autre erreur, conserver H₀ à tort, a son propre risque, vu à l\'étape suivante.']] },
      scene(S, r) { tableau(S, { rev: TOUT, ligne: 0, halo: ['c00'], val: r.repondu ? { c00: 'ici : α = 5 %' } : {} }); } },

    { titre: 'Le risque β et la puissance', source: 'S5a · partie 2',
      texte: 'Passons dans l\'autre monde : celui où H₁ est vraie.',
      lecon: H.def('Risque de seconde espèce β :', 'la probabilité de conserver H₀ alors que H₁ est vraie.')
        + APD.f('β = P(D̄₁ | H₁)')
        + H.def('Puissance du test :', 'la probabilité de choisir H₁ quand elle est vraie, c\'est-à-dire de la <b>détecter</b>.')
        + APD.f('1 − β = P(D₁ | H₁)')
        + '<p>Dans chaque ligne du tableau, les deux probabilités font 1 : si H₁ est vraie, soit on la choisit (1 − β), soit on la manque (β). Pour les écoles, avec s = 0,28, le cours trouve <b>β = 0,296</b>.</p>',
      q: { p: 'Avec β = 0,296, que vaut la puissance du test des écoles ?', saisie: {
        verifier: APD.nombre(0.704, 0.0006, 'La puissance et β se complètent à 1 dans la ligne « H₁ vraie ».'), aide: 'un nombre, par exemple 0,5', essai: '0,704',
        ex: '1 − 0,296 = 0,704 : si p vaut vraiment 0,3, la règle « p̂ ≥ 0,28 » le détecte environ 7 fois sur 10.' } },
      scene(S, r) { tableau(S, { rev: TOUT, ligne: 1, halo: ['c10', 'c11'], val: r.repondu ? { c10: '0,704', c11: '0,296' } : { c11: '0,296' } }); } },

    { titre: 'Qui fixe quoi ?', source: 'S5a · partie 2',
      texte: 'Les deux risques ne se traitent pas de la même façon.',
      lecon: '<p>Dans ce cours, <b>α est fixé a priori</b>, avant de voir les données ; on en déduit le seuil. <b>β est évalué ensuite</b>, pour caractériser la puissance du test.</p>'
        + '<p>Les deux hypothèses ne jouent donc pas le même rôle : on <b>protège H₀</b>. On ne l\'abandonne qu\'avec un risque de le faire à tort que l\'on a choisi soi-même.</p>',
      q: { p: 'Dans quel ordre travaille-t-on ?', colonne: true, o: [
        ['On fixe α, on en déduit le seuil, puis on évalue β', true, 'Tout est décidé avant de regarder p̂ : α d\'abord, le seuil ensuite (niveau 2), puis β pour savoir ce que la règle détecte (niveau 3).'],
        ['On regarde p̂, puis on choisit α', false, 'Si l\'on choisissait α (donc le seuil) après avoir vu p̂, on pourrait toujours obtenir la conclusion voulue : le risque de 5 % ne voudrait plus rien dire.'],
        ['On fixe β, puis on évalue α', false, 'C\'est l\'inverse : α est fixé a priori, β est évalué ensuite.']] },
      scene(S, r) { tableau(S, { rev: TOUT, halo: r.repondu ? ['c00', 'c11'] : [], tag: { c00: 'fixé avant', ...(r.repondu ? { c11: 'évalué' } : {}) } }); } },

    { titre: 'Quelle erreur pour notre décision ?', source: 'S5a · partie 1',
      texte: 'Revenons aux écoles. La décision est prise : on a conservé H₀, car 0,25 &lt; 0,28.',
      lecon: '<p>Une fois la décision prise, une seule <b>colonne</b> du tableau compte :</p><ul>'
        + '<li>on a <b>rejeté</b> H₀ (D₁) : la seule erreur possible est de <b>première espèce</b>, de risque α ;</li>'
        + '<li>on a <b>conservé</b> H₀ (D̄₁) : la seule erreur possible est de <b>seconde espèce</b>, et il faut calculer β.</li></ul>',
      q: { p: 'Pour les écoles, quelle erreur a-t-on pu commettre ? (tu peux cliquer dans le tableau)', colonne: true, o: [
        ['Une erreur de seconde espèce, de risque β = 0,296', true, 'On est dans la colonne D̄₁. Si H₁ est vraie, on s\'est trompé, et cela arrive avec une probabilité de 0,296.', 'c11'],
        ['Une erreur de première espèce, de risque α = 5 %', false, 'α concerne la colonne D₁, celle où l\'on rejette H₀. Nous avons conservé H₀.', 'c00'],
        ['Aucune : on a conservé H₀, donc H₀ est vraie', false, 'Conserver H₀ ne la rend pas vraie : si H₁ est vraie, la décision est fausse. C\'est l\'erreur de seconde espèce.']] },
      scene(S, r) { tableau(S, { rev: TOUT, col: 1, halo: r.repondu ? ['c11'] : [], val: { c11: 'β = 0,296', c10: '' } }); } },

    { titre: 'Conserver n\'est pas prouver', source: 'S5a · partie 1',
      texte: 'Dernier point, le plus important pour rédiger une conclusion.',
      lecon: '<p>β = 0,296 : même si p valait vraiment 0,3, la règle conserverait H₀ <b>presque une fois sur trois</b>.</p>'
        + H.def('Conserver H₀', 'veut dire : l\'échantillon ne la contredit <b>pas assez nettement</b> pour la rejeter, au risque α choisi. Cela <b>ne prouve pas</b> que H₀ est vraie.'),
      q: { p: 'Comment rédiger la conclusion du test des écoles ?', colonne: true, o: [
        ['Au risque α = 5 %, l\'échantillon ne permet pas de rejeter p = 0,2', true, 'C\'est la formulation juste : on dit ce que les données permettent, sans prétendre avoir démontré H₀.'],
        ['Nous avons prouvé que p = 0,2', false, 'Avec β = 0,296, on aurait conservé H₀ presque une fois sur trois même si p valait 0,3 : rien n\'est prouvé.'],
        ['Nous avons prouvé que p = 0,3 est faux', false, 'On n\'a rien démontré sur H₁ : on l\'a seulement pas choisie, et cette décision a un risque d\'erreur β = 0,296.']] },
      async scene(S, r) {
        droite(S, { hyp: true, region: true, seuil: true });
        S.dessine(APD.tampon(250, 330, 'H₀ CONSERVÉE', VERT));
        if (!r.repondu) return;
        const g = S.dessine(`<g>${APD.tampon(640, 330, '≠ H₀ PROUVÉE', ROUGE)}</g>`);
        if (r.anim) await S.apparait(g, 400);
      } },

    { titre: 'Mission accomplie', fin: true,
      texte: 'Tu as mené ta première décision statistique, et tu sais quel risque elle comporte.'
        + H.cle('un test choisit entre <b>H₀</b> (la référence, conservée par défaut) et <b>H₁</b> à partir d\'une observation, avec une règle du type « choisir H₁ si p̂ ≥ s ». '
          + 'Deux erreurs sont possibles : <b>α = P(D₁ | H₀)</b>, rejeter H₀ à tort, fixé à l\'avance ; <b>β = P(D̄₁ | H₁)</b>, conserver H₀ à tort, évalué ensuite. '
          + 'La <b>puissance</b> vaut 1 − β. Conserver H₀ ne prouve pas H₀.'),
      scene(S) { tableau(S, { rev: TOUT, val: { c00: 'α = 5 %', c11: 'β = 0,296', c10: '0,704' } }); } }
  ]
});
})();
