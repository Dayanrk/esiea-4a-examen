/* Monde 4 · La Douane — chapitre 4 du cours (NAT et IPv6) : niveaux 1 à 4.
   Adresses et exemples du professeur : PAT (surcharge), NAT dynamique, NAT statique, PAT statique,
   puis IPv6 : notation, types d'adresses, SLAAC, EUI-64, DAD, découverte de voisins, en-tête. */
(() => {
const { D, H } = JEU;
const T = D.txt, MONO = D.MONO;
const ROSE = '#be185d', ROSE_F = '#fde2ef', ROUGE = '#b42318', VERT = '#157347', BLEU = '#2554c7', ENCRE = '#1b2440';

JEU.css(`
.m4-note{font-size:13.5px;color:var(--gris);margin:6px 0 0}
.m4-gros{font:800 15px var(--mono);background:#fff;border:2px solid var(--trait);border-radius:10px;padding:6px 10px;margin:6px 0;word-break:break-all}
.m4-gros b{color:${ROSE}}
`);

/* ---------------- petits dessins communs ---------------- */
const note = t => `<p class="m4-note">${t}</p>`;
const cibler = (el, nom) => { el.classList.add('cible'); el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button'); if (nom) el.setAttribute('aria-label', nom); return el; };
/* pastille ronde ✓ (ok) ou ✗ */
const pastille = (x, y, ok) => `<g transform="translate(${x} ${y})"><circle r="15" fill="${ok ? VERT : ROUGE}"/><path d="${ok ? 'M-7 0l5 5 9-10' : 'M-6 -6l12 12M6 -6l-12 12'}" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>`;
/* étiquette arrondie centrée en (x, y) */
function badge(x, y, t, o = {}) {
  const tl = o.taille || 13, nb = String(t).replace(/<[^>]+>/g, '').length;
  const w = o.w || nb * tl * (o.mono === false ? .56 : .62) + 22, h = o.h || 26, c = o.encre || ROSE;
  return `<g><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${o.rx ?? 8}" fill="${o.fond || '#fff'}" stroke="${c}" stroke-width="${o.ep || 2}" ${o.pointille ? 'stroke-dasharray="6 4"' : ''}/>${T(x, y + tl * .36, t, `font-size="${tl}" font-weight="800" fill="${o.texte || c}" ${o.mono === false ? '' : MONO}`)}</g>`;
}
/* la guérite de douane, posée sur le routeur de bordure */
const GUERITE = `<path d="M-46 -20L0 -46 46 -20z" fill="${ROSE}"/><rect x="-37" y="-20" width="74" height="42" rx="3" fill="#fce7f3" stroke="${ROSE}" stroke-width="2.5"/><rect x="-28" y="-13" width="56" height="16" rx="3" fill="#bfe3ff" stroke="${ROSE}" stroke-width="1.5"/>${T(0, 16, 'DOUANE', `font-size="10.5" font-weight="800" fill="${ROSE}" letter-spacing="1"`)}`;
const ROUTEUR_DOUANE = `<g transform="translate(0 -70)">${GUERITE}</g>${D.rt}`;
/* paquet avec son étiquette « de … / à … » ; o.m = 'de' | 'a' : ligne réécrite, surlignée */
function colis(de, a, o = {}) {
  const n = Math.max(de.length, a.length), w = Math.round(n * 7.6 + 42), c = o.c || BLEU;
  const ligne = (y, lab, v, on) => (on ? `<rect x="${-w / 2 + 3}" y="${y - 12}" width="${w - 6}" height="16" rx="4" fill="${o.fondM || ROSE_F}"/>` : '') +
    `<text x="${-w / 2 + 8}" y="${y}" font-size="11" font-weight="700" fill="#55607a">${lab}</text><text x="${-w / 2 + 30}" y="${y}" font-size="12.5" font-weight="800" fill="${on ? (o.encreM || ROSE) : ENCRE}" ${MONO}>${v}</text>`;
  return `<g transform="scale(.7)">${D.jeton(o.couche || 'paquet')}</g><g transform="translate(0 20)"><rect x="${-w / 2}" y="0" width="${w}" height="40" rx="8" fill="#fff" stroke="${c}" stroke-width="2"/>${ligne(16, 'de', de, o.m === 'de')}${ligne(34, 'à', a, o.m === 'a')}</g>`;
}
/* petit message ICMPv6 avec sa légende */
function msg(t, o = {}) {
  const w = Math.round(t.length * 7.6 + 18), c = o.c || BLEU;
  return `<g transform="scale(.62)">${D.jeton(o.couche || 'paquet')}</g><rect x="${-w / 2}" y="16" width="${w}" height="20" rx="10" fill="${c}"/>${T(0, 30, t, `font-size="12" font-weight="800" fill="#fff" ${MONO}`)}`;
}
const pq = (titre, sous, de, a, m = {}) => H.env('paquet', titre, sous, H.champ('Source', de, m.de) + H.champ('Destination', a, m.a));

/* décor qui change selon l'étape : appareils et câbles rangés dans deux groupes vidés à chaque dessin */
const groupes = S => { S.etat.lg = S.ajoute(S.fond.liens, '<g></g>'); S.etat.og = S.ajoute(S.fond.objets, '<g></g>'); };
const nettoie = S => { S.etat.lg.innerHTML = ''; S.etat.og.innerHTML = ''; };
const dev = (S, k, type, x, y, o = {}) => { const el = S.appareil(k, type, x, y, o); S.etat.og.append(el); return el; };
const cable = (S, a, b, o = {}) => { S.lien(a, b, o); S.etat.lg.append(S.fond.liens.lastElementChild); };
const deco = (S, svg) => S.etat.og.insertAdjacentHTML('beforeend', svg);
const cibles = (S, r, ks) => { if (!r.repondu) ks.forEach(k => S.svg.querySelectorAll(`[data-k="${k}"]`).forEach(el => cibler(el))); };

/* =====================================================================
   Niveau 1 · Un seul passeport — pourquoi la NAT, vocabulaire, PAT (surcharge)
   Exemple du cours : A, B, C derrière 32.8.2.66, ports publics 7777, 8888, 9999.
   ===================================================================== */
const PUB = '32.8.2.66';
const CONV = [
  { k: 'A', ip: '10.6.6.61', p: '2222', pub: '7777', srv: '28.2.4.6' },
  { k: 'B', ip: '10.6.6.62', p: '3333', pub: '8888', srv: '28.2.4.6' },
  { k: 'C', ip: '10.6.6.63', p: '3333', pub: '9999', srv: '28.2.4.7' }];
const P1 = { A: [90, 95], B: [90, 210], C: [90, 325] };
const GUICHET = [450, 52], DEHORS = [640, 140];
const jet = (S, de, a, at, o) => S.jeton(colis(de, a, o), at, 0);
const tableNAT = (n, o = {}) => n
  ? H.table(['Intérieur (privé)', 'Extérieur (public)', 'Destination'], CONV.slice(0, n).map(c => [`<code>${c.ip}:${c.p}</code>`, `<code>${PUB}:${c.pub}</code>`, `<code>${c.srv}:80</code>`]), o)
  : H.vide('Table NAT vide : aucune conversation en cours.');

JEU.niveau('m4-n1', {
  vue: '0 0 900 420', large: true, panneauTitre: 'À la frontière',
  description: 'Trois PC du réseau privé 10.6.6.0/24 derrière le routeur R1, qui a une seule adresse publique, 32.8.2.66 ; deux serveurs sur Internet',
  astuce: 'Clique sur un appareil pour lire sa carte d’identité. Le panneau montre l’en-tête du paquet et la table NAT.',
  init(S) {
    S.zone(12, 14, 420, 392, '#e2f5e6', 'Réseau privé 10.6.6.0/24', '#166534');
    S.zone(468, 14, 420, 392, '#e8f0ff', 'Internet', '#1e40af');
    CONV.forEach(c => S.appareil(c.k, 'pc', ...P1[c.k], { nom: 'PC-' + c.k, sous: c.ip, fiche: `<b>PC-${c.k}</b><br>IP privée ${c.ip}<br>Il parle depuis son port ${c.p} au serveur ${c.srv}, port 80.` }));
    S.appareil('R1', ROUTEUR_DOUANE, 450, 250, { nom: 'R1', sous: PUB, fiche: `<b>R1, routeur de bordure : la douane</b><br>Côté Internet : ${PUB}, la seule adresse publique.<br>Il tient la table NAT.` });
    S.appareil('N', 'nuage', 640, 250);
    S.appareil('S6', 'serveur', 810, 105, { nom: 'Serveur 1', sous: '28.2.4.6', fiche: '<b>Serveur 1</b><br>28.2.4.6, port 80 (Web)' });
    S.appareil('S7', 'serveur', 810, 330, { nom: 'Serveur 2', sous: '28.2.4.7', fiche: '<b>Serveur 2</b><br>28.2.4.7, port 80 (Web)' });
    ['A', 'B', 'C'].forEach(k => S.lien(k, 'R1'));
    S.lien('R1', 'N'); S.lien('N', 'S6'); S.lien('N', 'S7');
  },
  panneau(r) {
    const ok = r.repondu;
    switch (r.i) {
      case 0: return H.table(['PC', 'Source (IP:port)', 'Destination'], CONV.map(c => [`PC-${c.k}`, `<code>${c.ip}:${c.p}</code>`, `<code>${c.srv}:80</code>`]))
        + note(`Une seule adresse publique pour les trois : <code>${PUB}</code>.`);
      case 1: return H.table(['Plage privée (RFC 1918)', 'Préfixe'], [['<code>10.0.0.0 – 10.255.255.255</code>', '/8'], ['<code>172.16.0.0 – 172.31.255.255</code>', '/12'], ['<code>192.168.0.0 – 192.168.255.255</code>', '/16']], { vu: ok ? 0 : [] })
        + note('Ces adresses ne sont jamais routées sur Internet. Ton réseau, 10.6.6.0/24, est dans la première plage.');
      case 2: return ok
        ? H.table(['Terme', 'Adresse', 'Qui, vu d’où ?'], [
            ['inside local', '<code>10.6.6.61</code>', 'PC-A, vu de chez toi'],
            ['inside global', `<code>${PUB}</code>`, 'PC-A, vu d’Internet'],
            ['outside local', '<code>28.2.4.6</code>', 'le serveur, vu de chez toi'],
            ['outside global', '<code>28.2.4.6</code>', 'le serveur, vu d’Internet']], { vu: 1 })
          + note('Exemple de la diapo 14 : 192.168.1.10 (inside local) sort en 203.0.113.5 (inside global) vers 8.8.8.8.')
        : H.table(['Mot', 'Sens'], [['inside', 'une machine de ton réseau'], ['outside', 'une machine d’Internet'], ['local', 'son adresse vue de l’intérieur'], ['global', 'son adresse vue de l’extérieur']]);
      case 3: return ok
        ? pq('Paquet de PC-A', 'après la douane', `${PUB}:7777`, '28.2.4.6:80', { de: 'new', a: 'eq' }) + tableNAT(1, { nouv: 0 })
        : pq('Paquet de PC-A', 'à la douane', '10.6.6.61:2222', '28.2.4.6:80') + tableNAT(0);
      case 4: return ok
        ? tableNAT(3, { vu: [1, 2], nouv: 2 }) + note('Même adresse publique, un port public différent pour chaque conversation.')
        : pq('PC-B, port gardé', 'hypothèse', `${PUB}:3333`, '28.2.4.6:80') + pq('PC-C, port gardé', 'hypothèse', `${PUB}:3333`, '28.2.4.7:80') + tableNAT(1);
      case 5: return (ok
        ? pq('Réponse du serveur 1', 'après la douane', '28.2.4.6:80', '10.6.6.62:3333', { de: 'eq', a: 'new' })
        : pq('Réponse du serveur 1', 'arrive à la douane', '28.2.4.6:80', `${PUB}:8888`)) + tableNAT(3, ok ? { vu: 1 } : {});
      case 6: return H.table(['Champ', 'Taille', 'Valeurs'], [['Port source', '16 bits', '0 à 65 535']]) + tableNAT(3)
        + note('Chaque ligne a aussi un minuteur (colonne « Temps » du cours) : sans trafic, elle s’efface et le port se libère.');
      case 7: return pq('Paquet venu d’Internet', ok ? 'jeté' : 'arrive à la douane', '54.4.5.9:4444', `${PUB}:5555`) + tableNAT(3)
        + (ok ? note('Aucune ligne avec le port public 5555 : pas de traduction possible.') : '');
      default: return tableNAT(3) + note('La table note aussi le protocole (TCP ici) et le temps restant de chaque ligne.');
    }
  },
  etapes: [
    { titre: 'La mission',
      texte: `Tu es le douanier de <b>R1</b>, le routeur entre un réseau privé et Internet. Derrière toi, trois PC ont des adresses privées : 10.6.6.61, .62 et .63.
        Le fournisseur d’accès ne t’a donné qu’<b>une seule adresse publique</b> : ${PUB}.<br>
        Les trois PC veulent aller sur le Web en même temps : PC-A et PC-B vers le serveur 28.2.4.6, PC-C vers 28.2.4.7 (port 80).
        Ton travail : réécrire les adresses à la frontière, c’est la <b>NAT</b> (Network Address Translation), et tenir la <b>table NAT</b>.`,
      scene(S) { S.halo('A', 'B', 'C'); S.bulle('R1', `Une seule adresse publique : ${PUB}`, { dy: -118, couleur: ROSE }); } },
    { titre: 'Pourquoi traduire ?',
      texte: 'IPv4 n’a que 4,3 milliards d’adresses : trop peu pour tous les appareils. On réserve donc des <b>plages privées</b> (RFC 1918), réutilisées dans chaque maison et chaque entreprise. Imagine que R1 laisse sortir le paquet de PC-A sans rien changer.',
      q: { p: 'Pourquoi ce paquet ne peut-il pas faire l’aller-retour ainsi ?', colonne: true, o: [
        ['Le serveur refuse les paquets qui viennent du port 2222', false, 'Le port source du client est libre : n’importe lequel convient. Le problème est l’adresse 10.6.6.61.'],
        ['Les routeurs d’Internet ne routent pas les adresses privées : la réponse vers 10.6.6.61 ne saurait pas où aller', true, 'Des millions de réseaux utilisent 10.x.x.x en même temps : sur Internet, cette adresse ne désigne personne. Il faut la remplacer par une adresse publique à la sortie.'],
        ['Une adresse privée est chiffrée : le serveur ne peut pas la lire', false, 'Rien n’est chiffré. « Privée » veut dire réservée à l’usage interne, pas secrète.'],
        ['Le paquet est trop gros pour sortir', false, 'La taille n’y est pour rien : c’est l’adresse source qui pose problème.']] },
      async scene(S, r) {
        S.halo('A');
        jet(S, '10.6.6.61:2222', '28.2.4.6:80', DEHORS, { m: 'de', c: r.repondu ? ROUGE : BLEU, encreM: r.repondu ? ROUGE : ROSE });
        if (r.repondu) { const p = S.dessine(pastille(735, 122, false)); if (r.anim) await S.apparait(p); }
      } },
    { titre: 'Quatre noms pour deux machines',
      texte: 'Le cours nomme chaque adresse avec deux mots : <b>qui</b> elle désigne (inside, outside) et <b>d’où</b> on la voit (local, global). Le panneau donne le sens des mots. R1 va remplacer 10.6.6.61, l’adresse de PC-A, par 32.8.2.66.',
      q: { p: 'Comment s’appelle 32.8.2.66, l’adresse de PC-A vue d’Internet ?', o: [
        ['Inside local', false, 'Inside local, c’est 10.6.6.61 : PC-A vu de chez lui.'],
        ['Inside global', true, 'Inside : elle désigne une machine de ton réseau, PC-A. Global : c’est l’adresse que voit l’extérieur.'],
        ['Outside local', false, 'Outside désigne une machine d’Internet : ici, le serveur 28.2.4.6 vu de chez toi.'],
        ['Outside global', false, 'Outside global, c’est le serveur 28.2.4.6 vu d’Internet. Ici, il a la même adresse vu des deux côtés.']] },
      scene(S, r) {
        S.halo('A', 'R1');
        S.dessine(badge(235, 150, 'inside local · 10.6.6.61', { encre: '#166534' }));
        S.dessine(badge(450, 70, `${r.repondu ? 'inside global' : '?'} · ${PUB}`, { encre: ROSE }));
        S.dessine(badge(640, 150, 'outside · 28.2.4.6', { encre: '#1e40af' }));
      } },
    { titre: 'Le paquet de PC-A',
      texte: 'Le paquet de PC-A arrive à ta guérite : source 10.6.6.61:2222, destination 28.2.4.6:80. Tu fais de la <b>PAT</b> (Port Address Translation), aussi appelée <b>surcharge</b> (overload) : tous les PC sortent avec la même adresse publique.',
      q: { p: 'Que réécris-tu avant de laisser sortir le paquet ?', colonne: true, o: [
        ['La destination : 28.2.4.6 devient 32.8.2.66', false, 'La destination est le serveur : elle doit rester 28.2.4.6, sinon le paquet n’y arrive pas.'],
        ['La source : 10.6.6.61:2222 devient 32.8.2.66:7777', true, 'L’adresse privée est remplacée par l’adresse publique, avec un port public choisi par R1. Une ligne s’ajoute à la table NAT pour s’en souvenir.'],
        ['La source et la destination', false, 'La destination 28.2.4.6 est déjà publique et juste. Seule la source privée pose problème.'],
        ['Rien : un routeur ne fait que transmettre', false, 'Le paquet sortirait avec 10.6.6.61 : la réponse se perdrait (étape 2).']] },
      async scene(S, r) {
        S.halo('R1');
        const c = CONV[0], g = jet(S, `${c.ip}:${c.p}`, `${c.srv}:80`, GUICHET);
        if (!r.repondu) return;
        if (r.anim) await S.pause(500);
        g.innerHTML = colis(`${PUB}:${c.pub}`, `${c.srv}:80`, { m: 'de' });
        if (r.anim) { await S.pause(900); await S.voyage(g, [GUICHET, DEHORS], { dy: 0, duree: 800 }); } else S.poser(g, DEHORS, 0);
        S.halo('S6');
      } },
    { titre: 'Le piège du port 3333',
      texte: 'PC-B et PC-C ont choisi tous les deux le port source <b>3333</b>. Imagine une douane paresseuse qui garde le port d’origine : B et C sortiraient tous les deux en 32.8.2.66:3333.',
      q: { p: 'Quel problème cela pose-t-il ?', colonne: true, o: [
        ['Les serveurs refusent deux connexions qui viennent du même port', false, 'Chaque serveur ne voit qu’une connexion : B parle à 28.2.4.6, C à 28.2.4.7. Le problème est au retour, chez toi.'],
        ['Aucun : le port ne sert qu’à l’aller', false, 'Au contraire : au retour, le port public est la seule chose qui distingue B de C.'],
        ['Au retour, deux lignes de la table répondent à 32.8.2.66:3333 : R1 ne sait pas à qui rendre la réponse', true, 'R1 retrouve le destinataire grâce au couple adresse publique + port. Deux fois le même couple, et les paquets sont jetés (diapo 19). R1 donne donc un port libre à chacun : 8888 pour B, 9999 pour C.']] },
      async scene(S, r) {
        const fin = [[600, 110], [600, 325]];
        if (!r.repondu) {
          S.halo('B', 'C');
          fin.forEach((at, j) => jet(S, `${PUB}:3333`, `${CONV[j + 1].srv}:80`, at, { m: 'de', c: ROUGE, encreM: ROUGE }));
          S.bulle('R1', 'Pour :3333, B ou C ?', { dy: -118, couleur: ROUGE });
          return;
        }
        for (const [j, c] of CONV.slice(1).entries()) {
          if (!r.anim) { jet(S, `${PUB}:${c.pub}`, `${c.srv}:80`, fin[j], { m: 'de' }); continue; }
          S.halo(c.k);
          const g = jet(S, `${c.ip}:${c.p}`, `${c.srv}:80`, P1[c.k]);
          await S.voyage(g, [P1[c.k], GUICHET], { dy: 0, duree: 800 });
          await S.pause(300);
          g.innerHTML = colis(`${PUB}:${c.pub}`, `${c.srv}:80`, { m: 'de' });
          await S.pause(700);
          await S.voyage(g, [GUICHET, fin[j]], { dy: 0, duree: 700 });
        }
      } },
    { titre: 'La réponse revient',
      texte: 'Le serveur 1 répond : source 28.2.4.6:80, destination <b>32.8.2.66:8888</b>. Tu cherches le port 8888 dans ta table NAT.',
      q: { p: 'À qui rends-tu ce paquet ? (clique sur le PC)', o: [
        ['PC-A', false, 'PC-A est sorti avec le port public 7777, pas 8888.', 'A'],
        ['PC-B', true, 'Ligne 8888 → 10.6.6.62:3333. R1 réécrit la destination et livre PC-B, qui ne saura jamais qu’il a été traduit.', 'B'],
        ['PC-C', false, 'PC-C est sorti avec le port public 9999, et il parle au serveur 2.', 'C'],
        ['Les trois PC', false, 'La table donne une seule réponse : pas besoin de copier le paquet.']] },
      async scene(S, r) {
        S.halo('R1');
        const g = jet(S, '28.2.4.6:80', `${PUB}:8888`, GUICHET, { m: 'a' });
        if (!r.repondu) return;
        if (r.anim) await S.pause(400);
        g.innerHTML = colis('28.2.4.6:80', '10.6.6.62:3333', { m: 'a' });
        S.halo('B');
        if (r.anim) { await S.pause(800); await S.voyage(g, [GUICHET, [250, 165]], { dy: 0, duree: 800 }); } else S.poser(g, [250, 165], 0);
      } },
    { titre: 'Combien de passagers ?',
      texte: 'Un numéro de port s’écrit sur <b>16 bits</b>. Chaque conversation qui sort occupe un port public de 32.8.2.66.',
      q: { p: 'Combien de conversations à la fois une seule adresse publique peut-elle porter, à peu près ?', o: [
        ['3, une par PC', false, 'Un même PC ouvre souvent plusieurs conversations : chacune prend son port public.'],
        ['254, comme les hôtes d’un /24', false, '254, c’est le nombre d’hôtes d’un réseau /24. Ici, c’est le nombre de ports qui limite.'],
        ['Environ 60 000', true, '16 bits donnent 65 536 valeurs ; sans les ports réservés, il en reste environ 60 000 (diapo 19). Une maison entière tient derrière une adresse.'],
        ['Une infinité', false, 'Le port est un nombre de 16 bits : il y a un maximum.']] },
      scene(S) { S.halo('R1'); S.dessine(badge(450, 70, 'port : 16 bits → 0 à 65 535', { taille: 14 })); } },
    { titre: 'Sens unique',
      texte: 'Un hôte d’Internet, 54.4.5.9, veut <b>ouvrir</b> une connexion vers 32.8.2.66:5555. Personne chez toi ne lui a parlé avant.',
      q: { p: 'Que fait la douane ?', colonne: true, o: [
        ['Elle le donne à PC-A, la première ligne de la table', false, 'La ligne 1 a le port public 7777. R1 ne devine pas : sans correspondance exacte, il ne livre pas.'],
        ['Elle l’envoie aux trois PC', false, 'Un routeur ne copie jamais un paquet inconnu vers tout son réseau.'],
        ['Elle le jette : aucune ligne de la table ne correspond au port 5555', true, 'La PAT ne crée une ligne que pour une conversation <b>partie de l’intérieur</b>. Une connexion ouverte depuis Internet est bloquée (diapo 21). C’est une protection… et un souci si tu héberges un serveur : niveau suivant.']] },
      async scene(S, r) {
        S.dessine(`<path d="M640 272L652 306" stroke="#7c89a8" stroke-width="5" stroke-linecap="round" stroke-dasharray="9 8"/><g transform="translate(655 338)"><g transform="scale(.8)">${D.pc}</g>${T(0, 44, 'Hôte externe', `font-size="15" font-weight="800" fill="${ENCRE}"`)}${T(0, 61, '54.4.5.9', `font-size="13" fill="${ENCRE}" ${MONO}`)}</g>`);
        S.halo('R1');
        const g = jet(S, '54.4.5.9:4444', `${PUB}:5555`, GUICHET, { m: 'a', c: r.repondu ? ROUGE : BLEU });
        if (!r.repondu) return;
        const p = S.dessine(pastille(545, 40, false));
        if (r.anim) { await S.apparait(p); await S.tween(500, k => g.setAttribute('opacity', 1 - .6 * k)); } else g.setAttribute('opacity', .4);
      } },
    { titre: 'Douane tenue', fin: true,
      texte: 'Trois PC, une seule adresse publique, et chaque réponse a retrouvé son PC.'
        + H.cle('la <b>PAT</b> (surcharge) remplace l’adresse source privée par l’adresse publique et un <b>port</b> unique. La table NAT garde le lien privé ↔ public pour traduire les réponses. Un paquet venu d’Internet sans ligne dans la table est jeté : la PAT dynamique ne marche que dans un sens.'),
      scene(S) {
        S.halo('A', 'B', 'C', 'R1');
        CONV.forEach((c, j) => S.dessine(badge(255, [150, 228, 292][j], `${c.ip}:${c.p} ↔ :${c.pub}`, { encre: VERT, taille: 12 })));
      } }
  ]
});

/* =====================================================================
   Niveau 2 · Portes ouvertes — NAT dynamique (pool), NAT statique, PAT statique, NAT ou PAT
   Exemples du cours : pool 54.5.4.1-3 ; serveur 10.2.2.33 ↔ 73.8.2.33 ; 73.8.2.44:80 → 10.4.4.41:8080.
   ===================================================================== */
const H2 = [
  { k: 'A', ip: '10.7.7.71', d: '86.8.6.6', y: 92 },
  { k: 'B', ip: '10.7.7.72', d: '86.8.6.7', y: 172 },
  { k: 'C', ip: '10.7.7.73', d: '86.8.6.8', y: 252 },
  { k: 'D', ip: '10.7.7.74', d: '86.8.6.9', y: 332 }];
/* liseré couleur de zone autour du texte : le câble vers R1 passe derrière l'étiquette sans la barrer */
const LISERE = 'paint-order="stroke" stroke="#e2f5e6" stroke-width="6" stroke-linejoin="round"';
const pcCote = (nom, ip) => `<g transform="scale(.72)">${D.pc}</g><text x="34" y="-2" font-size="15" font-weight="800" fill="${ENCRE}" ${LISERE}>${nom}</text><text x="34" y="15" font-size="13" fill="${ENCRE}" ${MONO} ${LISERE}>${ip}</text>`;
/* encadré posé sous la douane : la configuration en cours (pool, ligne statique…) */
function boite(titre, lignes) {
  const n = Math.max(titre.length * .85, ...lignes.map(l => l.t.length)), w = Math.round(n * 7.6 + 26), x = 450 - w / 2, y = 322;
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${26 + lignes.length * 19}" rx="10" fill="#fff" stroke="${ROSE}" stroke-width="2"/>${T(450, y + 17, titre, `font-size="12.5" font-weight="800" fill="${ROSE}"`)}`
    + lignes.map((l, i) => `${l.on ? `<rect x="${x + 5}" y="${y + 23 + i * 19}" width="${w - 10}" height="17" rx="4" fill="${l.on === 'rouge' ? '#fdebea' : ROSE_F}"/>` : ''}${T(450, y + 36 + i * 19, l.t, `font-size="12.5" font-weight="800" fill="${l.gris ? '#8a94ab' : l.on === 'rouge' ? ROUGE : ENCRE}" ${MONO}`)}`).join('') + '</g>';
}
const lignesPool = own => own.map((o, i) => o ? { t: `54.5.4.${i + 1} → PC-${o}`, on: true } : { t: `54.5.4.${i + 1} · libre`, gris: true });
const carte2 = (x, titre, lignes, c) => `<g><rect x="${x}" y="70" width="360" height="200" rx="16" fill="#fff" stroke="${c}" stroke-width="2.5"/>${T(x + 180, 104, titre, `font-size="19" font-weight="800" fill="${c}"`)}`
  + lignes.map((l, i) => T(x + 180, 142 + i * 34, l, `font-size="14" font-weight="700" fill="${ENCRE}" ${i === 1 ? MONO : ''}`)).join('') + '</g>';
function decor2(S, phase) {
  nettoie(S);
  /* le nuage (posé par init) dépasserait sous la carte PAT de la comparaison : on le masque dans cette phase */
  const nuage = document.querySelector('#scene [data-k="N"]');
  if (nuage) nuage.style.opacity = phase === 'cmp' ? 0 : '';
  const titre = { dyn: 'Réseau privé 10.7.7.0/24', stat: 'Réseau privé 10.2.2.0/24', spat: 'Réseau privé 10.4.4.0/24' }[phase];
  if (titre) deco(S, T(222, 44, titre, 'font-size="17" font-weight="800" fill="#166534"'));
  if (phase === 'dyn') {
    H2.forEach(h => { dev(S, h.k, pcCote('PC-' + h.k, h.ip), 80, h.y, { rHalo: 36, fiche: `<b>PC-${h.k}</b><br>IP privée ${h.ip}<br>Il veut joindre ${h.d}.` }); cable(S, h.k, 'R1'); });
    deco(S, T(640, 300, '86.8.6.6 … 86.8.6.9', `font-size="13" fill="#1e40af" font-weight="700" ${MONO}`));
  }
  if (phase === 'stat') {
    dev(S, 'SV', 'serveur', 150, 230, { nom: 'Serveur Web', sous: '10.2.2.33', fiche: '<b>Serveur Web</b><br>10.2.2.33 /24, passerelle 10.2.2.1<br>Adresse publique fixe : 73.8.2.33' });
    dev(S, 'H', 'pc', 790, 230, { nom: 'Hôte Internet', sous: '54.4.5.9', fiche: '<b>Hôte sur Internet</b><br>54.4.5.9' });
    cable(S, 'SV', 'R1'); cable(S, 'N', 'H');
  }
  if (phase === 'spat') {
    dev(S, 'SV1', 'serveur', 150, 120, { nom: 'Serveur 1', sous: '10.4.4.41', fiche: '<b>Serveur 1</b><br>10.4.4.41 /24, passerelle 10.4.4.1<br>Web (HTTP) sur le port 8080' });
    dev(S, 'SV2', 'serveur', 150, 320, { nom: 'Serveur 2', sous: '10.4.4.42', fiche: '<b>Serveur 2</b><br>10.4.4.42 /24, passerelle 10.4.4.1<br>Web sécurisé (HTTPS) sur le port 443' });
    dev(S, 'CA', 'pc', 790, 120, { nom: 'Client A', fiche: '<b>Client A</b>, quelque part sur Internet' });
    dev(S, 'CB', 'pc', 790, 320, { nom: 'Client B', fiche: '<b>Client B</b>, quelque part sur Internet' });
    cable(S, 'SV1', 'R1'); cable(S, 'SV2', 'R1'); cable(S, 'N', 'CA'); cable(S, 'N', 'CB');
  }
}
/* le paquet se fait refuser à la guérite */
async function refuse(S, r, g, x = 545) {
  const p = S.dessine(pastille(x, 40, false));
  if (r.anim) { await S.apparait(p); await S.tween(500, k => g.setAttribute('opacity', 1 - .6 * k)); } else g.setAttribute('opacity', .4);
}
const lp = {
  A: ['10.7.7.71', '54.5.4.1', '86.8.6.6'], B: ['10.7.7.72', '54.5.4.2', '86.8.6.7'],
  C: ['10.7.7.73', '54.5.4.3', '86.8.6.8'], D: ['10.7.7.74', '54.5.4.1', '86.8.6.9'] };
const tPool = (ks, o) => H.table(['Privée (inside local)', 'Publique (pool)', 'Destination'], ks.map(k => lp[k].map(c => `<code>${c}</code>`)), o);
const tStat = (n, o) => H.table(['Privée (inside local)', 'Publique (inside global)'], [['10.2.2.33', '73.8.2.33'], ['10.2.2.34', '73.8.2.34'], ['10.2.2.35', '73.8.2.35']].slice(0, n).map(l => l.map(c => `<code>${c}</code>`)), o);
const tSpat = o => H.table(['Public', 'Privé', 'Service'], [['<code>73.8.2.44:80</code>', '<code>10.4.4.41:8080</code>', 'Web (HTTP), serveur 1'], ['<code>73.8.2.44:443</code>', '<code>10.4.4.42:443</code>', 'Web sécurisé (HTTPS), serveur 2']], o);
const tTypes = complet => H.table(complet ? ['Type', 'Ce qui est traduit', 'Qui ouvre la conversation ?'] : ['Type', 'Qui ouvre la conversation ?'], [
  ['PAT dynamique (surcharge)', 'adresse + port', 'l’intérieur seulement'],
  ['NAT dynamique', 'adresse (prise au pool)', 'l’intérieur ; ensuite, les deux sens tant que la ligne existe'],
  ['NAT statique', 'adresse, en permanence', 'les deux côtés, tous les ports'],
  ['PAT statique', 'adresse + port, en permanence', 'les deux côtés, ports choisis seulement']].map(l => complet ? l : [l[0], l[2]]));

JEU.niveau('m4-n2', {
  vue: '0 0 900 420', large: true, panneauTitre: 'À la frontière',
  description: 'Le routeur R1, sa guérite de douane, un réseau privé à gauche et Internet à droite ; les appareils changent selon le chantier',
  astuce: 'Clique sur un appareil pour lire sa carte d’identité. L’encadré sous la douane montre ce que l’administrateur a configuré.',
  init(S) {
    S.zone(12, 14, 420, 392, '#e2f5e6');
    S.zone(468, 14, 420, 392, '#e8f0ff', 'Internet', '#1e40af');
    S.appareil('R1', ROUTEUR_DOUANE, 450, 250, { nom: 'R1', fiche: '<b>R1, routeur de bordure : la douane</b><br>Il applique la traduction configurée par l’administrateur.' });
    S.appareil('N', 'nuage', 640, 250);
    S.lien('R1', 'N');
    groupes(S);
  },
  panneau(r) {
    const ok = r.repondu;
    switch (r.i) {
      case 0: return H.table(['', 'Besoin', 'Outil'], [['1', 'quatre PC, trois adresses publiques', 'NAT dynamique'], ['2', 'un serveur joignable depuis Internet', 'NAT statique'], ['3', 'n’ouvrir que les ports utiles', 'PAT statique']]);
      case 1: return tPool(['A', 'B', 'C'], { nouv: 2 }) + note('Seule l’adresse change : les ports restent ceux des PC (NAT, couche 3).');
      case 2: return pq('Paquet de PC-D', ok ? 'jeté' : 'à la douane', '10.7.7.74', '86.8.6.9') + tPool(['A', 'B', 'C'])
        + note(ok ? 'Pool vide : PC-D doit attendre qu’une adresse se libère.' : 'Les trois adresses du pool sont prêtées.');
      case 3: return ok
        ? pq('Paquet de PC-D', 'après la douane', '54.5.4.1', '86.8.6.9', { de: 'new', a: 'eq' }) + tPool(['B', 'C', 'D'], { nouv: 2 })
        : tPool(['B', 'C']) + note('La ligne de PC-A a expiré : 54.5.4.1 est libre.');
      case 4: return (ok ? pq('Paquet de l’hôte', 'avant la douane', '54.4.5.9', '73.8.2.33') + pq('Paquet de l’hôte', 'après la douane', '54.4.5.9', '10.2.2.33', { de: 'eq', a: 'new' }) : '')
        + tStat(1, ok ? { vu: 0 } : {}) + note('Ligne écrite par l’administrateur : elle existe avant tout trafic.');
      case 5: return (ok ? pq('Réponse du serveur', 'après la douane', '73.8.2.33', '54.4.5.9', { de: 'new', a: 'eq' }) : pq('Réponse du serveur', 'arrive à la douane', '10.2.2.33', '54.4.5.9'))
        + tStat(1, ok ? { vu: 0 } : {}) + (ok ? note('Entrant : destination traduite. Sortant : source traduite. Une seule ligne pour les deux sens.') : '');
      case 6: return tStat(3) + note('Un pour un : trois serveurs, trois adresses publiques.')
        + (ok ? note('Depuis Internet, 73.8.2.33 mène à tous les ports de 10.2.2.33 : 80, 443, 21, 23…') : '');
      case 7: return tSpat(ok ? { vu: 0 } : {}) + (ok
        ? pq('Requête du client A', 'après la douane', 'client A', '10.4.4.41:8080', { de: 'eq', a: 'new' })
        : pq('Requête du client A', 'à la douane', 'client A', '73.8.2.44:80'));
      case 8: return tSpat() + pq('Requête du client B', ok ? 'jetée' : 'à la douane', 'client B', '73.8.2.44:23')
        + (ok ? note('Ports 21 (FTP) et 23 (Telnet) : aucune ligne, donc fermés.') : '');
      case 9: return ok
        ? H.table(['', 'NAT', 'PAT'], [['Correspondance', 'une privée ↔ une publique', 'plusieurs privées → une publique'], ['Ce qui change', 'l’adresse IPv4', 'l’adresse et le port TCP/UDP'],
            ['Exemple (diapo 32)', '<code>192.168.10.10</code> ↔ <code>209.165.200.226</code>', '<code>192.168.10.10:2031</code> ↔ <code>209.165.200.226:2031</code>']]) + tTypes(true)
        : tTypes(false);
      default: return tTypes(true);
    }
  },
  etapes: [
    { titre: 'La mission',
      texte: `Trois chantiers t’attendent à la douane de R1.<br>
        <b>1.</b> Quatre PC (10.7.7.71 à .74) doivent sortir avec un <b>pool</b> de trois adresses publiques : 54.5.4.1, .2 et .3.<br>
        <b>2.</b> Un serveur Web interne, 10.2.2.33, doit être joignable depuis Internet à l’adresse publique 73.8.2.33.<br>
        <b>3.</b> Deux serveurs derrière une seule adresse publique, 73.8.2.44 : on n’ouvre que le Web (port 80) et le Web sécurisé (port 443).`,
      scene(S) { decor2(S, 'dyn'); S.halo('A', 'B', 'C', 'D'); S.dessine(boite('Pool NAT', lignesPool([null, null, null]))); } },
    { titre: 'NAT dynamique : on puise dans le pool', anim: true,
      texte: 'PC-A, PC-B et PC-C sortent vers 86.8.6.6, .7 et .8. À chaque nouvelle conversation, R1 prête la <b>première adresse libre</b> du pool. C’est la <b>NAT dynamique</b> : une adresse publique par PC.',
      async scene(S, r) {
        decor2(S, 'dyn');
        const pb = S.dessine('<g></g>'), own = r.anim ? [null, null, null] : ['A', 'B', 'C'];
        pb.innerHTML = boite('Pool NAT', lignesPool(own));
        if (!r.anim) { S.halo('A', 'B', 'C'); return; }
        for (const [i, h] of H2.slice(0, 3).entries()) {
          S.halo(h.k);
          const g = jet(S, h.ip, h.d, [80, h.y]);
          await S.voyage(g, [[80, h.y], GUICHET], { dy: 0, duree: 750 });
          own[i] = h.k; pb.innerHTML = boite('Pool NAT', lignesPool(own));
          g.innerHTML = colis(`54.5.4.${i + 1}`, h.d, { m: 'de' });
          await S.pause(700);
          await S.voyage(g, [GUICHET, DEHORS], { dy: 0, duree: 650 });
          await S.pause(200); g.remove();
        }
      } },
    { titre: 'Le pool est vide',
      texte: 'PC-D (10.7.7.74) veut joindre 86.8.6.9. Les trois adresses du pool sont prêtées.',
      q: { p: 'Que fait R1 du paquet de PC-D ?', colonne: true, o: [
        ['Il lui prête aussi 54.5.4.1, en plus de PC-A', false, 'Sans numéro de port pour les distinguer, deux PC sur la même adresse, c’est la confusion. Partager une adresse avec des ports, c’est la PAT, pas la NAT dynamique.'],
        ['Il le laisse sortir avec 10.7.7.74', false, 'Une adresse privée ne revient jamais d’Internet : la réponse serait perdue.'],
        ['Il prend 54.5.4.4, l’adresse suivante', false, 'Le pool contient ce que l’administrateur a configuré, de .1 à .3. R1 ne peut pas inventer une adresse publique.'],
        ['Il le jette : plus aucune adresse publique libre', true, 'En NAT dynamique, une adresse publique ne sert qu’à un PC à la fois. Pool vide : PC-D est refusé (diapo 23).']] },
      async scene(S, r) {
        decor2(S, 'dyn'); S.halo('D');
        S.dessine(boite('Pool NAT', lignesPool(['A', 'B', 'C'])));
        const g = jet(S, '10.7.7.74', '86.8.6.9', GUICHET, { c: r.repondu ? ROUGE : BLEU });
        if (r.repondu) await refuse(S, r, g, 535);
      } },
    { titre: 'Une place se libère',
      texte: 'PC-A a fini. Après un délai sans trafic, R1 efface sa ligne : <b>54.5.4.1 redevient libre</b>. PC-D réessaie.',
      q: { p: 'Avec quelle adresse source PC-D sort-il maintenant ?', o: [
        ['54.5.4.3, la dernière du pool', false, '54.5.4.3 est toujours prêtée à PC-C.'],
        ['54.5.4.1, rendue par PC-A', true, 'L’adresse est prêtée, pas donnée : elle revient au pool et sert au suivant (diapo 24). Tant que la ligne existe, la traduction marche dans les deux sens.'],
        ['10.7.7.74, son adresse privée', false, 'Elle ne sort jamais telle quelle : R1 la traduit toujours.']] },
      async scene(S, r) {
        decor2(S, 'dyn'); S.halo('D');
        S.dessine(badge(236, 88, 'fini', { encre: '#55607a', mono: false, taille: 12 }));
        S.dessine(boite('Pool NAT', lignesPool([r.repondu ? 'D' : null, 'B', 'C'])));
        const g = jet(S, '10.7.7.74', '86.8.6.9', GUICHET);
        if (!r.repondu) return;
        g.innerHTML = colis('54.5.4.1', '86.8.6.9', { m: 'de' });
        if (r.anim) { await S.pause(800); await S.voyage(g, [GUICHET, DEHORS], { dy: 0, duree: 700 }); } else S.poser(g, DEHORS, 0);
      } },
    { titre: 'NAT statique : une adresse fixe',
      texte: 'Deuxième chantier. Le serveur Web 10.2.2.33 doit être joignable depuis Internet. L’administrateur écrit une ligne <b>permanente</b> : 73.8.2.33 ↔ 10.2.2.33. C’est la <b>NAT statique</b>. L’hôte 54.4.5.9 veut ouvrir la page.',
      q: { p: 'À quelle adresse l’hôte envoie-t-il son paquet ?', colonne: true, o: [
        ['10.2.2.33, l’adresse du serveur', false, 'Adresse privée : aucun routeur d’Internet ne sait la joindre.'],
        ['73.8.2.33, l’adresse publique du serveur', true, 'Depuis Internet, on ne connaît que l’adresse publique. R1 réécrit la <b>destination</b> en 10.2.2.33. Ici, c’est l’extérieur qui ouvre la conversation : la ligne existait d’avance.'],
        ['10.2.2.1, la passerelle du réseau privé', false, 'C’est l’interface interne de R1 : privée elle aussi, et ce n’est pas le serveur.']] },
      async scene(S, r) {
        decor2(S, 'stat');
        S.dessine(boite('NAT statique', [{ t: '73.8.2.33 ↔ 10.2.2.33', on: r.repondu }]));
        S.halo('H');
        const g = jet(S, '54.4.5.9', r.repondu ? '73.8.2.33' : '?', DEHORS, { m: 'a' });
        if (!r.repondu) return;
        if (r.anim) await S.voyage(g, [DEHORS, GUICHET], { dy: 0, duree: 700 });
        g.innerHTML = colis('54.4.5.9', '10.2.2.33', { m: 'a' });
        S.halo('SV');
        if (r.anim) { await S.pause(800); await S.voyage(g, [GUICHET, [285, 150]], { dy: 0, duree: 700 }); } else S.poser(g, [285, 150], 0);
      } },
    { titre: 'La réponse du serveur',
      texte: 'Le serveur répond à 54.4.5.9. Sa réponse arrive à la douane avec la source 10.2.2.33.',
      q: { p: 'Quel champ R1 réécrit-il cette fois ?', o: [
        ['La destination, 54.4.5.9', false, '54.4.5.9 est déjà une adresse publique, celle de l’hôte : on n’y touche pas.'],
        ['Aucun', false, 'La réponse sortirait avec la source 10.2.2.33 : l’hôte ne la reconnaîtrait pas, et l’adresse privée fuirait.'],
        ['La source : 10.2.2.33 devient 73.8.2.33', true, 'Entrant : on traduit la destination. Sortant : on traduit la source. La même ligne sert dans les deux sens : la NAT statique est bidirectionnelle.']] },
      async scene(S, r) {
        decor2(S, 'stat');
        S.dessine(boite('NAT statique', [{ t: '73.8.2.33 ↔ 10.2.2.33', on: r.repondu }]));
        S.halo('SV');
        const g = jet(S, '10.2.2.33', '54.4.5.9', GUICHET);
        if (!r.repondu) return;
        if (r.anim) await S.pause(400);
        g.innerHTML = colis('73.8.2.33', '54.4.5.9', { m: 'de' });
        S.halo('H');
        if (r.anim) { await S.pause(800); await S.voyage(g, [GUICHET, DEHORS], { dy: 0, duree: 700 }); } else S.poser(g, DEHORS, 0);
      } },
    { titre: 'Toutes les portes ouvertes',
      texte: 'La ligne statique relie l’adresse entière : 73.8.2.33 ↔ 10.2.2.33. Imagine que le serveur ait aussi FTP (port 21) et Telnet (port 23) en marche, comme sur la diapo 28. Et pour trois serveurs, il faut trois adresses publiques : c’est du un pour un.',
      q: { p: 'Depuis Internet, quels ports de 10.2.2.33 sont joignables ?', colonne: true, o: [
        ['Seulement le port 80, celui du Web', false, 'La NAT statique ne regarde pas les ports : elle traduit l’adresse, pour tous les ports.'],
        ['Aucun, tant que le serveur n’a pas parlé', false, 'Ça, c’est la PAT dynamique du niveau 1. La ligne statique existe en permanence, dans les deux sens.'],
        ['Tous : 80 et 443, mais aussi 21 et 23', true, 'Tout le serveur est exposé, même les services qu’on ne voulait pas publier. C’est le défaut de la NAT statique.']] },
      async scene(S, r) {
        decor2(S, 'stat');
        S.dessine(boite('NAT statique', [{ t: '73.8.2.33 ↔ 10.2.2.33' }, { t: '73.8.2.34 ↔ 10.2.2.34', gris: true }, { t: '73.8.2.35 ↔ 10.2.2.35', gris: true }]));
        [[':80', 'Web'], [':443', 'Web sécurisé'], [':21', 'FTP'], [':23', 'Telnet']].forEach(([p, n], i) =>
          S.dessine(badge(268, 172 + i * 38, `${p} ${n}`, { encre: r.repondu ? ROUGE : '#55607a', fond: r.repondu ? '#fdebea' : '#fff', taille: 12 })));
        if (r.repondu) { S.halo('SV'); const b = S.bulle([268, 152], 'tout est joignable', { couleur: ROUGE, taille: 13 }); if (r.anim) await S.apparait(b); }
      } },
    { titre: 'PAT statique : une porte par service',
      texte: 'Troisième chantier : une seule adresse publique, 73.8.2.44, pour deux serveurs. Le serveur 1 (10.4.4.41) sert le Web sur le port 8080, le serveur 2 (10.4.4.42) le Web sécurisé sur 443. La <b>PAT statique</b> relie un <b>port</b> public à une adresse et un port privés. Le client A envoie une requête vers 73.8.2.44:80.',
      q: { p: 'Qui la reçoit ? (clique sur le serveur)', o: [
        ['Le serveur 1, sur le port 8080', true, 'Ligne :80 → 10.4.4.41:8080. R1 réécrit l’adresse et le port de destination. Le client ne voit jamais le 8080.', 'SV1'],
        ['Le serveur 2', false, 'Le serveur 2 reçoit ce qui arrive sur le port public 443.', 'SV2'],
        ['Personne : 8080 n’est pas 80', false, 'Le port public (80) et le port privé (8080) peuvent différer : la ligne de la table fait le lien.']] },
      async scene(S, r) {
        decor2(S, 'spat');
        S.dessine(boite('PAT statique', [{ t: '73.8.2.44:80 → 10.4.4.41:8080', on: r.repondu }, { t: '73.8.2.44:443 → 10.4.4.42:443' }]));
        cibles(S, r, ['SV1', 'SV2']);
        S.halo('CA');
        const g = jet(S, 'client A', '73.8.2.44:80', GUICHET, { m: 'a' });
        if (!r.repondu) return;
        if (r.anim) await S.pause(400);
        g.innerHTML = colis('client A', '10.4.4.41:8080', { m: 'a' });
        S.halo('SV1');
        if (r.anim) { await S.pause(800); await S.voyage(g, [GUICHET, [300, 160]], { dy: 0, duree: 700 }); } else S.poser(g, [300, 160], 0);
      } },
    { titre: 'La porte fermée',
      texte: 'Le client B tente une connexion Telnet : 73.8.2.44:23.',
      q: { p: 'Que fait la douane ?', colonne: true, o: [
        ['Elle l’envoie au serveur 1', false, 'Le serveur 1 ne reçoit que ce qui arrive sur le port public 80.'],
        ['Elle le jette : aucune ligne pour le port 23', true, 'Seuls 80 et 443 sont ouverts. FTP et Telnet restent bloqués : la PAT statique est plus sûre que la NAT statique (diapo 28).'],
        ['Elle l’envoie aux deux serveurs', false, 'Un routeur ne copie jamais un paquet vers plusieurs machines au hasard.']] },
      async scene(S, r) {
        decor2(S, 'spat');
        S.dessine(boite('PAT statique', [{ t: '73.8.2.44:80 → 10.4.4.41:8080' }, { t: '73.8.2.44:443 → 10.4.4.42:443' }].concat(r.repondu ? [{ t: '73.8.2.44:23 → aucune ligne', on: 'rouge' }] : [])));
        S.halo('CB');
        const g = jet(S, 'client B', '73.8.2.44:23', GUICHET, { m: 'a', c: r.repondu ? ROUGE : BLEU });
        if (r.repondu) await refuse(S, r, g);
      } },
    { titre: 'NAT ou PAT ?',
      texte: 'Tu as vu quatre façons de traduire. Le panneau les range selon qui peut ouvrir la conversation.',
      q: { p: 'Qu’est-ce qui permet à la PAT de mettre plusieurs machines derrière une seule adresse publique ?', colonne: true, o: [
        ['Un pool d’adresses plus grand', false, 'Le pool, c’est la NAT dynamique : toujours une adresse publique par machine.'],
        ['Le numéro de port, ajouté à l’adresse', true, 'La NAT traduit seulement l’adresse (couche 3) : un pour un. La PAT traduit l’adresse et le port TCP/UDP (couche 4) : plusieurs pour un (diapo 32).'],
        ['L’adresse MAC des machines', false, 'Les adresses MAC ne sortent pas du réseau local : la douane ne s’en sert pas.']] },
      scene(S, r) {
        decor2(S, 'cmp');
        S.dessine(carte2(40, 'NAT', ['une privée ↔ une publique', '10.7.7.71 → 54.5.4.1', 'seule l’adresse change', '(couche 3)'], '#166534'));
        S.dessine(carte2(500, 'PAT (surcharge)', ['plusieurs privées → une publique', '10.6.6.62:3333 → 32.8.2.66:8888', r.repondu ? 'l’adresse et le port changent' : '?', r.repondu ? '(couches 3 et 4)' : ''], ROSE));
      } },
    { titre: 'Portes bien gardées', fin: true,
      texte: 'Trois chantiers bouclés.'
        + H.cle('<b>NAT dynamique</b> : une adresse du pool prêtée à chaque PC, rendue après usage ; pool vide = refusé. <b>NAT statique</b> : une ligne permanente une publique ↔ une privée, dans les deux sens, tous les ports exposés. <b>PAT statique</b> : un port public → une adresse et un port privés ; les autres ports restent fermés.'),
      scene(S) {
        decor2(S, 'cmp');
        S.dessine(carte2(40, 'NAT', ['une privée ↔ une publique', '10.7.7.71 → 54.5.4.1', 'seule l’adresse change', '(couche 3)'], '#166534'));
        S.dessine(carte2(500, 'PAT (surcharge)', ['plusieurs privées → une publique', '10.6.6.62:3333 → 32.8.2.66:8888', 'l’adresse et le port changent', '(couches 3 et 4)'], ROSE));
      } }
  ]
});

/* =====================================================================
   Niveau 3 · L'adresse géante — IPv6 : taille, hextets, règles 1 et 2, structure d'une GUA, types
   ===================================================================== */
const hex4 = n => n.toString(16).padStart(4, '0');
const valeurs = plein => plein.split(':').map(x => parseInt(x, 16));
/* forme la plus courte : « :: » sur la plus longue suite de 0 (au moins deux hextets), la première en cas d'égalité */
function compresse(g) {
  let best = -1, len = 1;
  for (let i = 0; i < 8;) {
    if (g[i] !== 0) { i++; continue; }
    let j = i; while (j < 8 && g[j] === 0) j++;
    if (j - i > len) { best = i; len = j - i; }
    i = j;
  }
  const h = g.map(n => n.toString(16));
  return best < 0 ? h.join(':') : h.slice(0, best).join(':') + '::' + h.slice(best + len).join(':');
}
/* vérifie une adresse tapée : même valeur que « plein », puis la forme demandée (r1 : règle 1 seule ; r2 : forme courte ; plein : forme complète).
   Renvoie true ou un indice précis (texte brut). mot.t reçoit une remarque à ajouter au corrigé si la forme est valide sans être la meilleure. */
function verifV6(plein, mode, mot) {
  const C = valeurs(plein), best = compresse(C);
  return v => {
    mot.t = '';
    const s = v.toLowerCase().replace(/\s+/g, '');
    if (s.includes('.')) return 'Une adresse IPv6 sépare ses hextets par des « : », pas par des points.';
    if (/[^0-9a-f:]/.test(s)) return 'Seuls les chiffres 0 à 9, les lettres a à f et les « : » sont permis.';
    if (s.includes(':::')) return 'Trois « : » d’affilée n’existent pas : « :: » remplace les zéros, un « : » sépare deux hextets.';
    const m = s.split('::');
    if (m.length > 2) return 'Tu as mis « :: » deux fois. La règle 2 ne s’utilise qu’une fois : sinon, impossible de savoir combien de zéros remettre de chaque côté.';
    const dc = m.length === 2;
    let toks;
    if (dc) {
      const g = m[0] ? m[0].split(':') : [], d = m[1] ? m[1].split(':') : [];
      if ([...g, ...d].some(t => t === '')) return 'Un « : » en trop ou en moins : deux hextets sont séparés par un seul « : ».';
      if (g.length + d.length > 7) return 'Avec « :: », il reste moins de 8 hextets écrits : « :: » remplace au moins un hextet de zéros.';
      toks = [...g, ...Array(8 - g.length - d.length).fill(null), ...d];
    } else {
      toks = s.split(':');
      if (toks.some(t => t === '')) return 'Un « : » en trop ou en moins : deux hextets sont séparés par un seul « : ».';
      if (toks.length !== 8) return `Tu as écrit ${toks.length} hextets. Sans « :: », il en faut exactement 8 : aucun ne disparaît.`;
    }
    if (toks.some(t => t && t.length > 4)) return 'Un hextet a au plus 4 chiffres hexadécimaux.';
    const val = toks.map(t => t === null ? 0 : parseInt(t, 16));
    for (let i = 0; i < 8; i++) {
      if (val[i] === C[i]) continue;
      const t = toks[i], e = hex4(C[i]).replace(/^0+/, '');
      if (t && /0$/.test(e) && e.replace(/0+$/, '') === t.replace(/^0+/, '')) return `Hextet n°${i + 1} : « ${t} » ne vaut pas « ${e} ». On enlève les zéros de tête (à gauche), jamais ceux de la fin.`;
      if (mode === 'plein') return `L’hextet n°${i + 1} ne correspond pas. Compte les hextets écrits de chaque côté de « :: » : combien en manque-t-il pour arriver à 8 ?`;
      if (dc) return `Ton adresse, développée, donne ${hex4(val[i])} en hextet n°${i + 1} au lieu de ${hex4(C[i])} : vérifie combien de hextets « :: » remplace.`;
      return `L’hextet n°${i + 1} vaut ${hex4(val[i])} au lieu de ${hex4(C[i])} : recopie-le avec soin.`;
    }
    const tete = toks.find(t => t && t.length > 1 && t[0] === '0');
    if (mode === 'plein') {
      if (dc) return 'Juste en valeur, mais on demande la forme complète : remplace « :: » par les hextets de zéros.';
      const court = toks.find(t => t.length < 4);
      return court ? `Forme complète : chaque hextet a 4 chiffres. Complète « ${court} » avec des zéros à gauche.` : true;
    }
    if (mode === 'r1') {
      if (dc) return 'Juste en valeur, mais ici on applique seulement la règle 1 : garde les 8 hextets, sans « :: ».';
      return tete ? `Il reste un zéro de tête dans « ${tete} » : la règle 1 l’enlève.` : true;
    }
    if (tete) return `Il reste un zéro de tête dans « ${tete} » : applique aussi la règle 1.`;
    if (!dc) return best.includes('::') ? 'Juste en valeur, mais il reste une suite de hextets à 0 : remplace-la par « :: » (règle 2).' : true;
    const gl = m[0] ? m[0].split(':').length : 0, nz = toks.filter(t => t === null).length;
    if ((gl > 0 && val[gl - 1] === 0) || (gl + nz < 8 && val[gl + nz] === 0)) return '« :: » doit avaler toute la suite de zéros : il reste un 0 collé à « :: ».';
    if (s !== best) mot.t = ` Ta forme est valide. La bonne pratique (la plus longue suite de zéros, la première en cas d’égalité) donne <code>${best}</code>.`;
    return true;
  };
}
/* dessins : boîtes d'hextets (w = 96, écart 10, de x = 31 à 869) */
const HX = i => 31 + i * 106;
const boiteHex = (i, t, e = '', y = 200) => `<rect x="${HX(i)}" y="${y - 24}" width="96" height="48" rx="9" fill="${e === 'on' ? ROSE_F : e === 'z' ? '#f4f7fc' : e === 'v' ? '#e2f5e6' : e === 'b' ? '#e8f0ff' : '#fff'}" stroke="${e === 'on' ? ROSE : e === 'v' ? '#166534' : e === 'b' ? '#1e40af' : '#9db0d8'}" stroke-width="2"/>`
  + T(HX(i) + 48, y + 8, t, `font-size="22" font-weight="800" fill="${e === 'z' ? '#9aa6bd' : ENCRE}" ${MONO}`);
const hextets = (txts, y, etats = []) => txts.map((t, i) => boiteHex(i, t, etats[i], y) + (i < 7 ? T(HX(i) + 101, y + 7, ':', 'font-size="20" font-weight="800" fill="#55607a"') : '')).join('');
const legende = (x, y, t, att = '') => `<text x="${x}" y="${y}" font-size="14" font-weight="700" fill="#55607a" ${att}>${t}</text>`;
const teteGrise = h => { const m = h.match(/^0+(?=.)/); return m ? `<tspan fill="#c3cbdc" text-decoration="line-through">${m[0]}</tspan>${h.slice(m[0].length)}` : h; };
const grand = (y, t, taille = 30) => T(450, y, t.replace('::', `<tspan fill="${ROSE}">::</tspan>`), `font-size="${taille}" font-weight="800" fill="${ENCRE}" ${MONO}`);
const EX1 = '2001:0db8:0000:1111:0000:0000:0000:0200', EX1r1 = '2001:db8:0:1111:0:0:0:200';
const EX2 = '2001:0db8:0000:0000:0001:0000:0000:0001';
const EX3 = '2001:0db8:2233:4455:6677:0000:0000:0101';
const M3 = { r1: { t: '' }, r2: { t: '' }, eg: { t: '' }, pl: { t: '' } };
function barres(S) {
  return S.dessine(`<g>${legende(50, 92, 'IPv4 · 32 bits')}<rect x="50" y="102" width="200" height="34" rx="6" fill="#d9e5ff" stroke="${BLEU}" stroke-width="2"/>${T(150, 125, '32 bits', `font-size="14" font-weight="800" fill="${BLEU}"`)}
    ${legende(50, 192, 'IPv6 · 128 bits = 8 hextets de 16 bits')}<g class="m4-v6">${[...Array(8)].map((_, i) => `<rect x="${50 + i * 100}" y="202" width="100" height="34" fill="${i % 2 ? '#fbcfe8' : ROSE_F}" stroke="${ROSE}" stroke-width="1.5"/>${T(100 + i * 100, 225, '16 bits', `font-size="12.5" font-weight="700" fill="${ROSE}"`)}`).join('')}</g></g>`);
}
const typesV6 = (cache = '') => H.table(['Type', 'Préfixe', 'Comme en IPv4'], [
  ['Globale (GUA)', '<code>2000::/3</code>', 'adresse publique'],
  ['Link-local (LLA)', '<code>fe80::/10</code>', '169.254.0.0/16 (APIPA), mais obligatoire'],
  ['Boucle locale (loopback)', '<code>::1/128</code>', '127.0.0.1'],
  ['Non spécifiée', '<code>::/128</code>', '0.0.0.0'],
  ['Locale unique (ULA)', '<code>fc00::/7</code>', cache === 'ula' ? '?' : 'privée (RFC 1918)'],
  ['Multicast', '<code>ff00::/8</code>', 'remplace la diffusion, qui n’existe plus']]);
const IMPRIMANTE = `<rect x="-26" y="-44" width="52" height="28" rx="2" fill="#fff" stroke="#9aa6bd" stroke-width="2"/><rect x="-44" y="-20" width="88" height="40" rx="8" fill="#56648a"/><rect x="-30" y="12" width="60" height="22" rx="2" fill="#fff" stroke="#9aa6bd" stroke-width="2"/><circle cx="30" cy="-8" r="3.5" fill="#6dfc8f"/><path d="M-20 20h40M-20 26h28" stroke="#9aa6bd" stroke-width="2"/>`;
/* étiquette cliquable de la scène */
const cliquable = (k, nom, actif, svg) => `<g data-k="${k}" ${actif ? `class="cible" tabindex="0" role="button" aria-label="${H.esc(nom)}"` : ''}>${svg}</g>`;
const carteV4 = (k, y, t, actif, o = {}) => cliquable(k, t, actif, `<rect class="cadre" x="40" y="${y}" width="360" height="54" rx="12" fill="${o.on ? '#e2f5e6' : '#fff'}" stroke="${o.on ? VERT : BLEU}" stroke-width="${o.on ? 3 : 2}"/>${T(220, y + 33, t, `font-size="15" font-weight="800" fill="${ENCRE}"`)}`);
const carteV6 = (y, t, c = ROSE) => `<g><rect x="500" y="${y}" width="360" height="54" rx="12" fill="#fff" stroke="${c}" stroke-width="2"/>${T(680, y + 33, t, `font-size="15" font-weight="800" fill="${ENCRE}"`)}</g>`;

JEU.niveau('m4-n3', {
  vue: '0 0 900 400', large: true, panneauTitre: 'Le carnet du douanier',
  description: 'Une adresse IPv6 découpée en 8 hextets, que l’on compresse et que l’on lit morceau par morceau',
  astuce: 'Majuscules ou minuscules : c’est pareil en hexadécimal. Flèches ← → pour avancer ou reculer.',
  panneau(r) {
    const ok = r.repondu, gros = t => `<div class="m4-gros">${t}</div>`;
    switch (r.i) {
      case 0: return H.table(['Registre régional (RIR)', 'Plus d’IPv4 à distribuer'], [['LACNIC (Amérique latine)', 'avril 2011'], ['RIPE NCC (Europe)', 'septembre 2012'], ['APNIC (Asie-Pacifique)', 'juin 2014'], ['ARIN (Amérique du Nord)', 'juillet 2015'], ['AfriNIC (Afrique)', '2020']])
        + note('Pas de date de bascule : IPv4 et IPv6 cohabitent. Trois techniques de transition : la double pile (dual-stack), le tunnel (tunneling) et la traduction NAT64.');
      case 1: return H.table(['', 'IPv4', 'IPv6'], [['Taille', '32 bits', '128 bits'], ['Adresses', '2³² ≈ 4,3 milliards', ok ? '2¹²⁸ ≈ 3,4 × 10³⁸' : '?']])
        + (ok ? note('Le cours dit « 340 undecillions », à l’anglaise.') : '');
      case 2: return H.table(['Hexadécimal', 'Binaire'], [['0', '0000'], ['d (13)', '1101'], ['b (11)', '1011'], ['8', '1000']].map(l => ok ? l : [l[0], '?']))
        + note('Les lettres a à f valent 10 à 15.');
      case 3: return gros(EX1) + note('<b>Règle 1</b> : dans chaque hextet, on enlève les zéros de tête (à gauche), jamais ceux de la fin.') + (ok ? gros(EX1r1) : '');
      case 4: return gros(EX1r1) + note('<b>Règle 2</b> : une suite continue de hextets à 0 devient « :: », une seule fois par adresse. Bonne pratique : la plus longue suite ; la première en cas d’égalité.')
        + (ok ? gros('2001:db8:0:1111<b>::</b>200') : '');
      case 5: return gros(EX2) + H.table(['Suite de zéros', 'Hextets', 'Longueur'], [['1re', 'n°3 et n°4', '2'], ['2e', 'n°6 et n°7', '2']], { vu: ok ? 0 : [] })
        + (ok ? gros('2001:db8<b>::</b>1:0:0:1') : '');
      case 6: return gros('2001:db8:2233:4455:6677::101') + H.table(['Hextets écrits', 'Remplacés par « :: »'], [['6', ok ? '8 − 6 = 2' : '?']]) + (ok ? gros(EX3) : '');
      case 7: return ok
        ? H.table(['Partie', 'Bits', 'Ici', 'Qui la choisit ?'], [['Préfixe de routage global', '48', '<code>2001:db8:acad</code>', 'le fournisseur d’accès'], ['ID de sous-réseau', '16', '<code>1</code>', 'l’administrateur du site'], ['ID d’interface', '64', '<code>::10</code>', 'la machine ou l’administrateur']], { vu: 1 })
        : note('Le fournisseur d’accès donne <code>2001:db8:acad::/48</code> au site. Chaque réseau local est un /64.') + H.table(['', 'Bits'], [['Préfixe /48', '48'], ['?', '16'], ['Machine', '64']]);
      case 8: return H.table(['Sous-réseaux du cours'], [1, 2, 3, 4, 5].map(n => [`<code>2001:db8:acad:${n}::/64</code>`]))
        + note('2¹⁶ = 65 536 sous-réseaux possibles, de <code>acad:0000</code> à <code>acad:ffff</code> ; chacun peut contenir 2⁶⁴ ≈ 1,8 × 10¹⁹ adresses.');
      case 9: return ok ? typesV6() : H.table(['Adresse de l’imprimante', 'Premier hextet'], [['<code>fe80::1a2b:3c4d:5e6f</code>', '<code>fe80</code>'], ['<code>2001:db8::1</code>', '<code>2001</code>']]) + note('Une interface IPv6 a toujours plusieurs adresses.');
      case 10: return typesV6(ok ? '' : 'ula');
      default: return typesV6() + note('Les adresses IPv4 peuvent aussi s’écrire dans une IPv6 : ::ffff:192.168.1.1.');
    }
  },
  etapes: [
    { titre: 'La mission', anim: true,
      texte: 'IPv4 s’épuise : les registres régionaux (RIR) n’ont plus d’adresses à distribuer (dates dans le panneau). La relève s’appelle <b>IPv6</b>, et ses adresses sont géantes : <b>128 bits</b>.<br>Ta mission : mesurer leur taille, les écrire, les <b>compresser</b> avec les deux règles du cours, puis lire leur structure et leur type.',
      async scene(S, r) {
        const v6 = barres(S).querySelector('.m4-v6');
        S.dessine(T(150, 160, '≈ 4,3 milliards d’adresses', `font-size="14" font-weight="700" fill="${BLEU}"`));
        if (r.anim) await S.tween(1400, k => v6.setAttribute('transform', `translate(50 0) scale(${.25 + .75 * k} 1) translate(-50 0)`));
      } },
    { titre: 'Combien d’adresses ?',
      texte: 'IPv4 : 32 bits. IPv6 : 128 bits, quatre fois plus de bits.',
      q: { p: 'Le nombre d’adresses est multiplié par…', o: [
        ['4', false, 'C’est le nombre de bits qui est multiplié par 4. Or chaque bit en plus <b>double</b> le nombre d’adresses.'],
        ['96', false, '96, c’est le nombre de bits en plus. Chacun double le compte : on multiplie 96 fois par 2.'],
        ['2⁹⁶', true, '2¹²⁸ ÷ 2³² = 2⁹⁶. Au total, 2¹²⁸ ≈ 3,4 × 10³⁸ adresses : de quoi en donner à chaque objet de la planète, sans NAT.'],
        ['2³²', false, '2³² est le nombre total d’adresses IPv4, pas le facteur.']] },
      scene(S, r) {
        barres(S);
        S.dessine(T(150, 160, '2³² ≈ 4,3 milliards', `font-size="14" font-weight="700" fill="${BLEU}"`));
        if (r.repondu) S.dessine(T(450, 290, '2¹²⁸ ≈ 3,4 × 10³⁸ adresses', `font-size="24" font-weight="800" fill="${ROSE}"`) + T(450, 324, '2¹²⁸ ÷ 2³² = 2⁹⁶ fois plus qu’IPv4', `font-size="16" font-weight="700" fill="${ENCRE}"`));
      } },
    { titre: 'Les hextets',
      texte: 'On découpe les 128 bits en <b>8 hextets</b> de 16 bits, séparés par « : ». Chaque hextet s’écrit avec <b>4 chiffres hexadécimaux</b>. Exemple du cours : 2001:0db8:0000:1111:0000:0000:0000:0200.',
      q: { p: 'Pourquoi 4 chiffres hexadécimaux suffisent-ils pour 16 bits ?', colonne: true, o: [
        ['Parce qu’un hextet contient 4 octets', false, '4 octets feraient 32 bits. Un hextet, c’est 16 bits, soit 2 octets.'],
        ['Un chiffre hexadécimal code exactement 4 bits : 4 × 4 = 16', true, '16 valeurs (0 à f) = 2⁴ : un chiffre hexadécimal vaut 4 bits. Les 32 chiffres d’une adresse font bien 128 bits.'],
        ['C’est une convention, sans lien avec les bits', false, 'Le lien est exact : l’hexadécimal a été choisi justement parce qu’un chiffre = 4 bits.']] },
      scene(S, r) {
        S.dessine(legende(31, 72, 'forme complète : 8 hextets') + hextets(EX1.split(':'), 110, ['', 'on']));
        S.dessine(`<path d="M${HX(1)} 134L252 206M${HX(1) + 96} 134L648 206" stroke="${ROSE}" stroke-width="2" stroke-dasharray="5 5" fill="none"/>`);
        ['0', 'd', 'b', '8'].forEach((c, i) => {
          const x = 252 + i * 102;
          S.dessine(`<rect x="${x}" y="206" width="90" height="48" rx="9" fill="#fff" stroke="${ROSE}" stroke-width="2"/>${T(x + 45, 238, c, `font-size="24" font-weight="800" fill="${ENCRE}" ${MONO}`)}`
            + T(x + 45, 288, r.repondu ? ['0000', '1101', '1011', '1000'][i] : '? ? ? ?', `font-size="18" font-weight="800" fill="${r.repondu ? BLEU : '#9aa6bd'}" ${MONO}`));
        });
        if (r.repondu) S.dessine(T(450, 340, '4 chiffres × 4 bits = 16 bits', `font-size="18" font-weight="800" fill="${ROSE}"`));
      } },
    { titre: 'Règle 1 : les zéros de tête',
      texte: '<b>Règle 1</b> : dans chaque hextet, on peut enlever les zéros <b>de tête</b> (à gauche). Jamais ceux de la fin : 0200 devient 200, pas 2.',
      q: { p: 'Applique seulement la règle 1 à 2001:0db8:0000:1111:0000:0000:0000:0200.', saisie: {
        aide: 'ton adresse', verifier: verifV6(EX1, 'r1', M3.r1),
        get ex() { return 'Chaque hextet perd ses zéros de tête, et 0000 devient 0. Il reste bien 8 hextets.' + M3.r1.t; } } },
      async scene(S, r) {
        const t = EX1.split(':');
        S.dessine(legende(31, 82, 'forme complète') + hextets(r.repondu ? t.map(teteGrise) : t, 120));
        if (!r.repondu) return;
        const g = S.dessine(`<g>${legende(31, 222, 'après la règle 1')}${hextets(EX1r1.split(':'), 260)}</g>`);
        if (r.anim) await S.apparait(g, 700);
      } },
    { titre: 'Règle 2 : les deux-points doubles',
      texte: '<b>Règle 2</b> : une suite continue de hextets à 0 peut être remplacée par <b>::</b> (deux-points doubles), une seule fois par adresse. Bonne pratique : remplacer la plus longue suite.',
      q: { p: 'Écris la forme la plus courte de 2001:db8:0:1111:0:0:0:200.', saisie: {
        aide: 'ton adresse', verifier: verifV6(EX1, 'r2', M3.r2),
        get ex() { return 'Les trois 0 consécutifs disparaissent dans « :: ». Pour relire, on remet autant de 0 qu’il faut pour revenir à 8 hextets.' + M3.r2.t; } } },
      async scene(S, r) {
        S.dessine(legende(31, 82, 'après la règle 1') + hextets(EX1r1.split(':'), 120, r.repondu ? ['', '', '', '', 'on', 'on', 'on'] : []));
        if (!r.repondu) return;
        const g = S.dessine(`<g>${legende(31, 222, 'après la règle 2')}${grand(280, '2001:db8:0:1111::200')}</g>`);
        if (r.anim) await S.apparait(g, 700);
      } },
    { titre: 'Égalité !',
      texte: 'Exercice de la diapo 42 : 2001:0db8:0000:0000:0001:0000:0000:0001. Attention : il y a <b>deux</b> suites de zéros de même longueur.',
      q: { p: 'Écris sa forme la plus courte.', saisie: {
        aide: 'ton adresse', verifier: verifV6(EX2, 'r2', M3.eg),
        get ex() { return 'Deux suites de deux 0 : « :: » n’en remplace qu’une, l’autre s’écrit 0:0. À égalité, on prend la première.' + M3.eg.t; } } },
      async scene(S, r) {
        if (!r.repondu) { S.dessine(legende(31, 82, 'forme complète') + hextets(EX2.split(':'), 120)); return; }
        S.dessine(legende(31, 82, 'après la règle 1') + hextets(['2001', 'db8', '0', '0', '1', '0', '0', '1'], 120, ['', '', 'on', 'on', '', 'z', 'z']));
        const g = S.dessine(`<g>${legende(31, 222, 'après la règle 2')}${grand(280, '2001:db8::1:0:0:1')}${T(450, 330, 'deux suites de même longueur : « :: » prend la première', `font-size="15" font-weight="700" fill="#55607a"`)}</g>`);
        if (r.anim) await S.apparait(g, 700);
      } },
    { titre: 'Dans l’autre sens',
      texte: 'Pour lire une adresse compressée, on la <b>développe</b>. Exercice de la diapo 42 : 2001:db8:2233:4455:6677::101.',
      q: { p: 'Écris sa forme complète : 8 hextets de 4 chiffres.', saisie: {
        aide: 'ton adresse', verifier: verifV6(EX3, 'plein', M3.pl),
        ex: 'Six hextets sont écrits : « :: » en remplace donc 8 − 6 = 2. Et 101 reprend son zéro de tête : 0101.' } },
      async scene(S, r) {
        S.dessine(legende(31, 72, 'forme compressée') + grand(122, '2001:db8:2233:4455:6677::101'));
        if (!r.repondu) return;
        const z = t => `<tspan fill="${ROSE}">0</tspan>${t}`;
        const g = S.dessine(`<g>${legende(31, 212, 'forme complète')}${hextets(['2001', z('db8'), '2233', '4455', '6677', '0000', '0000', z('101')], 250, ['', '', '', '', '', 'on', 'on', ''])}`
          + `${T(450, 318, 'en rose : ce que « :: » et la règle 1 avaient effacé', `font-size="14" font-weight="700" fill="${ROSE}"`)}</g>`);
        if (r.anim) await S.apparait(g, 700);
      } },
    { titre: 'Trois morceaux',
      texte: 'Une adresse globale (GUA, Global Unicast Address) se lit en trois morceaux. Le fournisseur d’accès donne au site le préfixe <b>2001:db8:acad::/48</b>. Chaque réseau local reçoit un <b>/64</b> : 64 bits de réseau, 64 bits pour la machine. Exemple : un PC en 2001:db8:acad:1::10/64.',
      q: { p: 'Pour créer un autre réseau local, quelle partie l’administrateur fait-il varier ? (clique sur la scène)', o: [
        ['Les 48 premiers bits', false, 'Ils viennent du fournisseur d’accès et sont les mêmes pour tout le site : c’est le préfixe de routage global.', 'gp'],
        ['Les 16 bits du milieu', true, 'Entre le /48 du fournisseur et le /64 du réseau local, il reste 16 bits : l’<b>ID de sous-réseau</b>. Ici, « 1 ».', 'sid'],
        ['Les 64 derniers bits', false, 'Ils désignent la machine dans son réseau : l’ID d’interface. Les changer, c’est changer de machine, pas de réseau.', 'iid']] },
      scene(S, r) {
        const ok = r.repondu, t = '2001:0db8:acad:0001:0000:0000:0000:0010'.split(':'), y = 150;
        S.dessine(grand(70, '2001:db8:acad:1::10/64', 26));
        const grp = [['gp', 'préfixe de routage global', 0, 3, 'v', '48 bits'], ['sid', 'ID de sous-réseau', 3, 4, 'on', '16 bits'], ['iid', 'ID d’interface', 4, 8, 'b', '64 bits']];
        grp.forEach(([k, nom, a, b, e, bits], j) => {
          const x1 = HX(a) - 4, x2 = HX(b - 1) + 100, cx = (x1 + x2) / 2, ly = j === 1 ? 252 : 222, c = { v: '#166534', on: ROSE, b: '#1e40af' }[e];
          const boites = t.slice(a, b).map((h, i) => boiteHex(a + i, h, e, y)).join('');
          S.dessine(cliquable(k, nom, !ok, `<rect class="cadre" x="${x1}" y="${y - 30}" width="${x2 - x1}" height="60" rx="12" fill="transparent" stroke="transparent" stroke-width="2"/>${boites}`)
            + `<path d="M${x1 + 4} 184v8H${x2 - 4}v-8M${cx} 192V${ly - 16}" fill="none" stroke="${c}" stroke-width="2"/>`
            + T(cx, ly, ok ? `${nom} · ${bits}` : bits, `font-size="14" font-weight="800" fill="${c}"`));
        });
        for (let i = 0; i < 7; i++) S.dessine(T(HX(i) + 101, y + 7, ':', 'font-size="20" font-weight="800" fill="#55607a"'));
        if (ok) S.dessine(T(450, 320, '/48 du fournisseur + 16 bits de sous-réseau = /64', `font-size="16" font-weight="700" fill="${ENCRE}"`));
      } },
    { titre: 'Le sous-réseau suivant',
      texte: 'L’ID de sous-réseau fait 16 bits : de 0000 à ffff, soit 65 536 réseaux /64 pour le site. Le cours en utilise cinq, de 2001:db8:acad:1::/64 à 2001:db8:acad:5::/64. On continue d’en ajouter.',
      q: { p: 'Quel sous-réseau vient juste après 2001:db8:acad:9::/64 ?', colonne: true, o: [
        ['2001:db8:acad:10::/64', false, 'Piège : on compte en hexadécimal. Après 9 viennent a, b, c, d, e, f, et seulement ensuite 10.'],
        ['2001:db8:acad:a::/64', true, 'En hexadécimal, 9 + 1 = a. Les sous-réseaux se comptent en hexadécimal, pas en décimal.'],
        ['2001:db8:acae::/64', false, 'Là, tu as touché au préfixe du fournisseur (/48) : ce n’est plus ton site.']] },
      scene(S, r) {
        const tuile = (x, t, on) => `<rect x="${x - 135}" y="120" width="270" height="56" rx="12" fill="${on ? ROSE_F : '#fff'}" stroke="${on ? ROSE : '#9db0d8'}" stroke-width="2"/>${T(x, 155, t, `font-size="17" font-weight="800" fill="${ENCRE}" ${MONO}`)}`;
        S.dessine(tuile(160, '2001:db8:acad:8::/64') + tuile(450, '2001:db8:acad:9::/64') + tuile(740, `2001:db8:acad:${r.repondu ? 'a' : '?'}::/64`, true));
        S.dessine(`<path d="M298 148h13m-6-6l6 6l-6 6M588 148h13m-6-6l6 6l-6 6" fill="none" stroke="#55607a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`);
        if (r.repondu) S.dessine(T(450, 240, 'compter en hexadécimal : … 8, 9, a, b, c, d, e, f, 10, 11 …', `font-size="17" font-weight="800" fill="${ROSE}" ${MONO}`)
          + T(450, 285, '16 bits de sous-réseau → 65 536 réseaux /64', `font-size="16" font-weight="700" fill="${ENCRE}"`));
      } },
    { titre: 'L’imprimante',
      texte: 'Une imprimante a deux adresses IPv6 : fe80::1a2b:3c4d:5e6f et 2001:db8::1. Un PC d’un <b>autre réseau</b>, derrière un routeur, veut imprimer.',
      q: { p: 'Quelle adresse vise-t-il ? (clique sur l’étiquette)', o: [
        ['fe80::1a2b:3c4d:5e6f', false, 'fe80::/10 est une <b>link-local</b> (LLA) : elle ne traverse jamais un routeur. Elle sert sur le lien seulement, comme APIPA (169.254.x.x) en IPv4, mais elle est obligatoire.', 'lla'],
        ['2001:db8::1', true, '2000::/3 : une adresse <b>globale</b> (GUA), routable sur Internet, comme une IPv4 publique.', 'gua'],
        ['::1', false, '::1 est la boucle locale (loopback), comme 127.0.0.1 : un paquet vers ::1 ne quitte jamais la machine qui l’envoie.']] },
      async scene(S, r) {
        const ok = r.repondu;
        S.dessine(`<rect x="12" y="14" width="500" height="372" rx="40" fill="#e2f5e6"/><rect x="540" y="14" width="348" height="372" rx="40" fill="#e8f0ff"/>${T(262, 44, 'Le réseau de l’imprimante', 'font-size="17" font-weight="800" fill="#166534"')}${T(714, 44, 'Un autre réseau', 'font-size="17" font-weight="800" fill="#1e40af"')}
          <path d="M190 300H760" stroke="#7c89a8" stroke-width="5" stroke-linecap="round"/>
          <g transform="translate(190 300)">${IMPRIMANTE}${T(0, 58, 'Imprimante', `font-size="16" font-weight="800" fill="${ENCRE}"`)}</g>
          <g transform="translate(526 300)">${D.rt}${T(0, 50, 'Routeur', `font-size="16" font-weight="800" fill="${ENCRE}"`)}</g>
          <g transform="translate(760 300)">${D.pc}${T(0, 52, 'PC', `font-size="16" font-weight="800" fill="${ENCRE}"`)}</g>`);
        S.dessine(cliquable('lla', 'fe80::1a2b:3c4d:5e6f', !ok, badge(190, 120, 'fe80::1a2b:3c4d:5e6f', { taille: 14, h: 32, encre: ok ? '#55607a' : ROSE }))
          + cliquable('gua', '2001:db8::1', !ok, badge(190, 180, '2001:db8::1', { taille: 14, h: 32, encre: ok ? VERT : ROSE, fond: ok ? '#e2f5e6' : '#fff', ep: ok ? 3 : 2 })));
        S.dessine(`<path d="M190 196V250" stroke="#9aa6bd" stroke-width="2" stroke-dasharray="4 4"/>`);
        if (!ok) return;
        S.dessine(legende(300, 125, 'LLA : reste sur le lien') + legende(300, 185, 'GUA : routable partout'));
        const g = S.jeton(msg('→ 2001:db8::1', { c: VERT }), [760, 236], 0);
        if (r.anim) await S.voyage(g, [[760, 236], [526, 236], [300, 236]], { dy: 0, duree: 800, saut: 20 }); else S.poser(g, [300, 236], 0);
      } },
    { titre: 'Une adresse locale unique',
      texte: 'Il existe aussi des adresses <b>locales uniques</b> (ULA, Unique Local Address), dans fc00::/7 : par exemple fd12:3456:789a::1. Elles circulent dans tout le site, mais ne sont pas routées sur Internet.',
      q: { p: 'À quelle adresse IPv4 ressemble-t-elle le plus ? (clique)', colonne: true, o: [
        ['127.0.0.1, la boucle locale', false, 'L’équivalent de 127.0.0.1, c’est ::1. Une ULA, elle, sort de la machine et traverse les routeurs du site.', 'v4loop'],
        ['8.8.8.8, une adresse publique', false, 'L’équivalent d’une adresse publique, c’est la GUA (2000::/3). Une ULA n’est pas routée sur Internet.', 'v4pub'],
        ['169.254.x.x, APIPA', false, 'APIPA correspond à la link-local fe80::/10, limitée au lien. Une ULA traverse les routeurs du site.', 'v4apipa'],
        ['192.168.x.x, une adresse privée (RFC 1918)', true, 'Comme les plages RFC 1918 : utilisable dans tout le site, jamais sur Internet (RFC 4193).', 'v4priv']] },
      async scene(S, r) {
        const ok = r.repondu, L = [['v4loop', '127.0.0.1 · boucle locale', '::1'], ['v4pub', '8.8.8.8 · publique', '2000::/3 · GUA'], ['v4apipa', '169.254.x.x · APIPA', 'fe80::/10 · LLA'], ['v4priv', '192.168.x.x · privée (RFC 1918)', 'fc00::/7 · ULA']];
        S.dessine(T(220, 50, 'IPv4', `font-size="17" font-weight="800" fill="${BLEU}"`) + T(680, 50, 'IPv6', `font-size="17" font-weight="800" fill="${ROSE}"`));
        L.forEach(([k, t], i) => S.dessine(carteV4(k, 70 + i * 80, t, !ok, { on: ok && k === 'v4priv' })));
        if (!ok) { S.dessine(carteV6(190, 'fd12:3456:789a::1 · ULA')); return; }
        L.slice(0, 3).forEach(([, , v6], i) => S.dessine(carteV6(70 + i * 80, v6, '#9aa6bd') + `<path d="M406 ${97 + i * 80}H494" stroke="#9aa6bd" stroke-width="2" stroke-dasharray="5 5"/>`));
        const u = S.dessine(`<g>${carteV6(310, 'fd12:3456:789a::1 · ULA')}<path d="M406 337H494" stroke="${VERT}" stroke-width="3"/></g>`);
        if (r.anim) await S.tween(700, k => u.setAttribute('transform', `translate(0 ${-120 * (1 - k)})`));
      } },
    { titre: 'Adresse maîtrisée', fin: true,
      texte: 'Tu sais écrire, compresser et lire une adresse IPv6.'
        + H.cle('IPv6 = 128 bits = 8 hextets de 4 chiffres hexadécimaux. <b>Règle 1</b> : enlever les zéros de tête. <b>Règle 2</b> : « :: » remplace une seule suite de hextets à 0, la plus longue. Une GUA se lit : préfixe global /48 + sous-réseau 16 bits + interface 64 bits. Types : GUA 2000::/3, link-local fe80::/10, ::1, ::, ULA fc00::/7, multicast ff00::/8 ; plus de diffusion.'),
      scene(S) {
        S.dessine(grand(90, '2001:db8:0:1111::200'));
        [['GUA', '2000::/3'], ['LLA', 'fe80::/10'], ['ULA', 'fc00::/7'], ['boucle', '::1'], ['non spécifiée', '::'], ['multicast', 'ff00::/8']].forEach(([n, p], i) =>
          S.dessine(badge(170 + (i % 3) * 280, 190 + Math.floor(i / 3) * 70, `${n} · ${p}`, { taille: 15, h: 40, w: 240, encre: ROSE })));
      } }
  ]
});

/* =====================================================================
   Niveau 4 · Nouveaux voisins — link-local, SLAAC (RS/RA), options du RA, EUI-64, DAD, NS/NA, en-tête IPv6
   Exemples du cours : R1 2001:db8:acad:1::1 et fe80::1, PC1 de MAC fc:99:47:75:ce:e0 ;
   découverte de voisins : A ::110 (00-0A), B ::120 (00-0B), C ::50 (00-0C), R1 ::1 (00-0D).
   ===================================================================== */
const MAC1 = 'fc:99:47:75:ce:e0', ID1 = 'fe99:47ff:fe75:cee0';
const GUA1 = '2001:db8:acad:1:' + ID1, LLA1 = 'fe80::' + ID1;
const ND = { A: { ip: '::110', mac: '00-0A', x: 130, y: 320 }, B: { ip: '::120', mac: '00-0B', x: 450, y: 325 }, C: { ip: '::50', mac: '00-0C', x: 770, y: 320 } };
const etiq = (x, y, t, o = {}) => { const tl = o.taille || 12, w = t.length * tl * .62 + 22; return badge(x + w / 2, y, t, { taille: tl, w, ...o }); };
function decor4(S, phase, r, cles = []) {
  nettoie(S);
  if (phase !== 'lien' && phase !== 'nd') return;
  deco(S, `<text x="36" y="44" font-size="17" font-weight="800" fill="#9d174d">Lien 2001:db8:acad:1::/64</text>`);
  const nd = phase === 'nd';
  dev(S, 'R1', 'rt', 450, 80, { nom: 'R1', sous: nd ? '2001:db8:acad:1::1' : 'fe80::1', fiche: `<b>R1</b> · G0/0/0<br>2001:db8:acad:1::1/64<br>link-local fe80::1${nd ? '<br>MAC 00-0D' : ''}` });
  dev(S, 'S1', 'sw', 450, 210, { fiche: '<b>S1 (switch)</b><br>Il envoie les trames multicast sur tous ses ports.' });
  cable(S, 'R1', 'S1');
  if (nd) Object.entries(ND).forEach(([k, n]) => { dev(S, k, 'pc', n.x, n.y, { nom: 'PC-' + k, sous: '2001:db8:acad:1' + n.ip, fiche: `<b>PC-${k}</b><br>2001:db8:acad:1${n.ip}<br>MAC ${n.mac}` }); cable(S, 'S1', k); });
  else {
    dev(S, 'PC1', 'pc', 110, 300, { nom: 'PC1', sous: MAC1, fiche: `<b>PC1</b><br>MAC ${MAC1}<br>Il vient de se brancher.` });
    dev(S, 'PC2', 'pc', 560, 330, { nom: 'PC2', fiche: '<b>PC2</b>, un voisin déjà configuré' });
    dev(S, 'PC3', 'pc', 790, 300, { nom: 'PC3', fiche: '<b>PC3</b>, un voisin déjà configuré' });
    ['PC1', 'PC2', 'PC3'].forEach(k => cable(S, 'S1', k));
  }
  cibles(S, r, cles);
}
/* ce que PC1 sait de lui-même, affiché à côté de lui */
function tagsPC1(S, e) {
  let s = '';
  if (e.gw) s += etiq(148, 206, 'passerelle fe80::1', { encre: '#1e40af' });
  if (e.lla) s += etiq(148, 236, 'LLA ' + LLA1, { encre: '#166534' });
  /* GUA en pointillés tant que la DAD n'a pas conclu ; ✓ quand elle est vérifiée unique */
  if (e.gua) s += etiq(148, 266, (e.dad ? '✓ ' : '') + 'GUA ' + GUA1, e.dad ? { encre: VERT, fond: '#e2f5e6' } : { encre: '#55607a', pointille: true });
  return S.dessine(`<g>${s}</g>`);
}
/* EUI-64 : la MAC (48 bits) puis l'identifiant (64 bits) */
const OCT = 70, OX = (i, n) => 450 - (n * OCT + (n - 1) * 10) / 2 + i * (OCT + 10);
const octet = (x, y, t, e = '') => `<rect x="${x}" y="${y - 22}" width="${OCT}" height="44" rx="8" fill="${e === 'on' ? ROSE_F : e === 'v' ? '#e2f5e6' : '#fff'}" stroke="${e === 'on' ? ROSE : e === 'v' ? VERT : '#9db0d8'}" stroke-width="2" ${e === 'n' ? 'stroke-dasharray="6 4"' : ''}/>${T(x + OCT / 2, y + 7, t, `font-size="20" font-weight="800" fill="${e === 'n' ? '#9aa6bd' : ENCRE}" ${MONO}`)}`;
function eui(S, o = {}) {
  const mac = MAC1.split(':');
  let s = legende(60, 38, 'MAC de PC1 · 48 bits') + mac.map((b, i) => octet(OX(i, 6), 70, b)).join('');
  s += mac.map((_, i) => `<path d="M${OX(i, 6) + 35} 93L${OX(i < 3 ? i : i + 2, 8) + 35} 142" stroke="#9aa6bd" stroke-width="2" stroke-dasharray="4 4"/>`).join('');
  /* liseré couleur du fond : les pointillés passent derrière la légende sans la barrer */
  s += legende(60, 133, 'identifiant EUI-64 · 64 bits', 'paint-order="stroke" stroke="#fdf2f8" stroke-width="8" stroke-linejoin="round"');
  const e64 = [o.flip ? 'fe' : 'fc', '99', '47', o.insere ? 'ff' : '?', o.insere ? 'fe' : '?', '75', 'ce', 'e0'];
  s += e64.map((b, i) => octet(OX(i, 8), 165, b, i === 3 || i === 4 ? (o.insere ? 'on' : 'n') : i === 0 && o.vise ? (o.flip ? 'v' : 'on') : '')).join('');
  return S.dessine(`<g>${s}</g>`);
}
function bitsFc(S, flip) {
  let s = legende(60, 272, flip ? 'fe en binaire' : 'fc en binaire');
  (flip ? '11111110' : '11111100').split('').forEach((v, i) => {
    const x = 253 + i * 50, on = i === 6;
    s += T(x + 22, 240, String(i + 1), `font-size="12" font-weight="700" fill="${on ? ROSE : '#9aa6bd'}"`)
      + `<rect x="${x}" y="246" width="44" height="40" rx="7" fill="${on ? (flip ? '#e2f5e6' : ROSE_F) : '#fff'}" stroke="${on ? (flip ? VERT : ROSE) : '#9db0d8'}" stroke-width="2"/>`
      + T(x + 22, 273, v, `font-size="20" font-weight="800" fill="${ENCRE}" ${MONO}`);
  });
  s += T(253 + 6 * 50 + 22, 222, '7e bit', `font-size="12" font-weight="800" fill="${ROSE}"`);
  return S.dessine(`<g>${s}</g>`);
}
const resultatEUI = S => S.dessine(`<g>${T(450, 340, `ID d’interface : ${ID1}`, `font-size="22" font-weight="800" fill="${VERT}" ${MONO}`)}${T(450, 374, `adresse globale : ${GUA1}`, `font-size="15" font-weight="700" fill="${ENCRE}" ${MONO}`)}</g>`);
const verifBit7 = v => {
  const s = v.toLowerCase().replace(/\s+/g, '').replace(/^0x/, '');
  if (s === 'fe' || s === '11111110') return true;
  if (s === 'fd' || s === '11111101') return 'Tu as inversé le dernier bit, le 8e. Le 7e est l’avant-dernier.';
  if (s === 'fc' || s === '11111100') return 'C’est l’octet de départ : il faut changer un bit.';
  if (s === '7c' || s === '01111100') return 'Tu as inversé le 1er bit. Compte 7 bits en partant de la gauche.';
  if (s.length > 2 && !/^[01]{8}$/.test(s)) return 'On demande seulement le premier octet : deux chiffres hexadécimaux.';
  return 'Écris fc en binaire (1111 1100), change le 7e chiffre en partant de la gauche, puis repasse en hexadécimal.';
};
function enteteV6(S, ok) {
  const x0 = 130, u = 20, y0 = 70, h = 30;
  const champ = (b0, nb, row, rows, t, on) => { const x = x0 + b0 * u, y = y0 + row * h; return `<rect x="${x}" y="${y}" width="${nb * u}" height="${rows * h}" fill="${on ? ROSE_F : '#eef3ff'}" stroke="${on ? ROSE : BLEU}" stroke-width="${on ? 3 : 1.5}"/>${T(x + nb * u / 2, y + rows * h / 2 + 5, t, `font-size="13.5" font-weight="${on ? 800 : 700}" fill="${ENCRE}"`)}`; };
  return S.dessine(T(450, 36, 'En-tête IPv6 · 40 octets, toujours', `font-size="16" font-weight="800" fill="${ENCRE}"`)
    + T(x0 + 4, 62, '0', 'font-size="11" fill="#55607a"') + T(x0 + 32 * u - 8, 62, '31', 'font-size="11" fill="#55607a"')
    + champ(0, 4, 0, 1, 'Version 6') + champ(4, 8, 0, 1, 'Classe de trafic') + champ(12, 20, 0, 1, 'Étiquette de flux (20 bits)')
    + champ(0, 16, 1, 1, 'Longueur des données') + champ(16, 8, 1, 1, 'En-tête suivant') + champ(24, 8, 1, 1, 'Limite de sauts', ok)
    + champ(0, 32, 2, 4, 'Adresse source · 128 bits') + champ(0, 32, 6, 4, 'Adresse de destination · 128 bits')
    + (ok ? `<text x="${x0 + 32 * u + 8}" y="${y0 + 1.5 * h + 5}" font-size="13" font-weight="800" fill="${ROSE}">ex-TTL</text>` : ''));
}
const etatPC1 = (lla, gw, gua, dad) => H.table(['PC1', ''], [['MAC', `<code>${MAC1}</code>`], ['Link-local', lla ? `<code>${LLA1}</code>` : '—'],
  ['Préfixe', gw ? '<code>2001:db8:acad:1::/64</code>' : '—'], ['Passerelle', gw ? '<code>fe80::1</code>' : '—'], ['Globale', gua ? `<code>${GUA1}</code>${dad ? '' : ' (pas encore vérifiée)'}` : '—']]);
const CODE_R1 = ['R1(config)# ipv6 unicast-routing', 'R1(config)# interface g0/0/0', 'R1(config-if)# ipv6 address 2001:db8:acad:1::1/64', 'R1(config-if)# ipv6 address fe80::1 link-local'];
JEU.css(`#pan table.t code{word-break:break-all}`);

JEU.niveau('m4-n4', {
  vue: '0 0 900 400', large: true, panneauTitre: 'Carnet de bord',
  description: 'Un lien IPv6 : le routeur R1, un switch et des PC qui obtiennent leur adresse et se découvrent',
  init(S) { S.zone(12, 14, 876, 372, '#fdf2f8'); groupes(S); },
  panneau(r) {
    const ok = r.repondu;
    switch (r.i) {
      case 0: return H.code(CODE_R1) + note('Configuration statique de R1 : pas d’espace avant /64. Sans <code>ipv6 unicast-routing</code>, R1 n’envoie aucun RA.') + etatPC1();
      case 1: return etatPC1(ok);
      case 2: return etatPC1(true, ok) + (ok
        ? H.env('appli', 'ICMPv6 · RA', 'de fe80::1 vers ff02::1', H.champ('Préfixe', '2001:db8:acad:1::/64') + H.champ('Passerelle', 'fe80::1, la source du RA'))
        : H.env('appli', 'ICMPv6 · RS', 'Router Solicitation', H.champ('Source', LLA1) + H.champ('Destination', '?')));
      case 3: return ok
        ? H.table(['Méthode', 'Adresse', 'DNS', 'Drapeaux'], [['SLAAC seul', 'le PC (préfixe du RA)', '—', 'A=1 O=0 M=0'], ['SLAAC + DHCPv6 sans état', 'le PC (préfixe du RA)', 'serveur DHCPv6', 'A=1 O=1 M=0'], ['DHCPv6 avec état', 'serveur DHCPv6', 'serveur DHCPv6', 'M=1 A=0']], { vu: 1 })
          + note('Dans les trois cas, la passerelle vient du RA. Ordre des messages en DHCPv6 sans état : RS, RA, SLAAC, DAD, puis SOLICIT, ADVERTISE, INFORMATION-REQUEST, REPLY.')
        : H.table(['Drapeau du RA', 'Il dit au PC…'], [['A', 'fabrique ton adresse avec mon préfixe'], ['O', 'demande les autres informations à un serveur DHCPv6'], ['M', 'demande ton adresse à un serveur DHCPv6']]);
      case 4: return H.table(['EUI-64', ''], [['1. Couper la MAC en deux', '<code>fc:99:47 | 75:ce:e0</code>'], ['2. Insérer au milieu', ok ? '<code>ff:fe</code>' : '?'], ['3. Inverser le 7e bit', 'étape suivante']]);
      case 5: return H.table(['EUI-64', ''], [['1. Couper la MAC en deux', '<code>fc:99:47 | 75:ce:e0</code>'], ['2. Insérer au milieu', '<code>ff:fe</code>'], ['3. Inverser le 7e bit', ok ? '<code>fc → fe</code>' : '?']])
        + (ok ? etatPC1(true, true, true) + note('Les diapos 62, 64 et 67 affichent fc99:47ff:fe75:cee0 (bit non inversé) ; le calcul de la diapo 63 donne fe99.') : '');
      case 6: return (ok ? H.env('appli', 'ICMPv6 · NS (DAD)', 'Neighbor Solicitation', H.champ('Source', ':: (non spécifiée)') + H.champ('Destination', 'ff02::1:ff75:cee0') + H.champ('Adresse cible', GUA1)) : '')
        + etatPC1(true, true, true, ok);
      case 7: return (ok
        ? H.env('trame', 'Trame', 'couche 2', H.champ('MAC destination', '33:33:ff:00:00:50') + H.champ('MAC source', '00-0A')
          + H.env('paquet', 'Paquet IPv6', 'couche 3', H.champ('Source', '2001:db8:acad:1::110') + H.champ('Destination', 'ff02::1:ff00:50', 'new') + H.env('appli', 'ICMPv6 · NS', '', H.champ('Adresse cible', '2001:db8:acad:1::50'))))
        : H.env('paquet', 'Paquet IPv6', 'couche 3', H.champ('Source', '2001:db8:acad:1::110') + H.champ('Destination', '?') + H.env('appli', 'ICMPv6 · NS', '', H.champ('Adresse cible', '2001:db8:acad:1::50'))))
        + note('Nœud sollicité : ff02::1:ff suivi des 24 derniers bits de l’adresse cherchée.');
      case 8: return H.table(['Carte', 'Son groupe', 'Garde la trame ?'], [['PC-B', '<code>ff02::1:ff00:120</code>', ok ? 'non, jetée' : '?'], ['PC-C', '<code>ff02::1:ff00:50</code>', ok ? 'oui' : '?'], ['R1', '<code>ff02::1:ff00:1</code>', ok ? 'non, jetée' : '?']], { vu: ok ? 1 : [] })
        + note('La trame part vers 33:33:ff:00:00:50 : la carte compare cette MAC multicast à ses abonnements, sans déranger le système.');
      case 9: return (ok
        ? H.env('trame', 'Trame', 'couche 2', H.champ('MAC destination', '00-0A', 'new') + H.champ('MAC source', '00-0C')
          + H.env('appli', 'ICMPv6 · NA', 'de ::50 vers ::110', H.champ('Adresse cible', '2001:db8:acad:1::50') + H.champ('MAC cible', '00-0C', 'new')))
        : '') + H.table(['Cache de voisins de…', 'Adresse', 'MAC'], [['PC-C', '<code>…::110</code>', '<code>00-0A</code>'], ['PC-A', ok ? '<code>…::50</code>' : '—', ok ? '<code>00-0C</code>' : '—']], ok ? { nouv: 1 } : {});
      case 10: return H.table(['', 'IPv4', 'IPv6'], [['Taille', '20 octets + options', '40 octets fixes'], ['Durée de vie', 'TTL', 'limite de sauts (hop limit)'], ['Ce qu’il transporte', 'protocole', 'en-tête suivant (next header)'],
        ['Priorité', 'DS (type de service)', 'classe de trafic'], ['Flux', '—', 'étiquette de flux (flow label)'], ['Somme de contrôle', 'oui', ok ? 'supprimée' : '?'], ['Fragmentation', 'identification, drapeaux, décalage', 'retirée de l’en-tête'], ['Options, bourrage', 'oui', 'retirés']]);
      default: return H.table(['Message ICMPv6', 'Envoyé à', 'Sert à'], [['RS', 'ff02::2, les routeurs', 'demander le préfixe'], ['RA', 'ff02::1, tout le lien', 'donner préfixe et passerelle'], ['NS', 'nœud sollicité', 'trouver une MAC ; DAD'], ['NA', 'celui qui a demandé', 'donner sa MAC'], ['Redirect', 'un hôte', 'indiquer un meilleur premier saut']])
        + note('Les cinq messages de la découverte de voisins (Neighbor Discovery, RFC 4861).');
    }
  },
  etapes: [
    { titre: 'La mission',
      texte: `PC1 se branche sur le lien de R1, le réseau <b>2001:db8:acad:1::/64</b>. R1 a été configuré à la main (le code est dans le panneau) : 2001:db8:acad:1::1/64 et l’adresse link-local fe80::1. PC1, lui, n’a <b>aucune adresse</b> : seulement sa carte réseau, de MAC ${MAC1}.<br>
        Ta mission : lui faire obtenir une adresse tout seul, vérifier qu’elle est unique, puis trouver un voisin <b>sans ARP</b>.`,
      scene(S, r) { decor4(S, 'lien', r); S.halo('PC1'); S.bulle('PC1', 'Aucune adresse !', { dy: -44, couleur: ROSE }); } },
    { titre: 'Première adresse',
      texte: 'Une interface IPv6 a toujours une adresse <b>link-local</b> (LLA), valable sur son lien seulement. PC1 la fabrique seul, avant de parler à qui que ce soit.',
      q: { p: 'Pourquoi PC1 peut-il se donner une adresse link-local sans aucune aide ?', colonne: true, o: [
        ['Le routeur la lui a envoyée à l’avance', false, 'R1 n’a encore rien envoyé, et la link-local ne dépend d’aucun routeur.'],
        ['Le préfixe fe80::/10 est le même sur tous les liens : il suffit d’y coller son propre identifiant', true, 'Une LLA ne sort jamais du lien : pas besoin d’un préfixe propre au réseau. PC1 y colle son identifiant d’interface (calculé aux étapes 5 et 6) : fe80::fe99:47ff:fe75:cee0.'],
        ['Elle est tirée de son adresse IPv4', false, 'PC1 n’a pas d’IPv4 ici, et IPv6 n’en a pas besoin.'],
        ['Toutes les machines prennent la même : fe80::1', false, 'fe80::1 est celle que l’administrateur a donnée à R1. Deux fois la même sur un lien, ce serait un conflit.']] },
      async scene(S, r) {
        decor4(S, 'lien', r); S.halo('PC1');
        if (!r.repondu) { S.bulle('PC1', 'Aucune adresse !', { dy: -44, couleur: ROSE }); return; }
        const t = tagsPC1(S, { lla: true });
        if (r.anim) await S.apparait(t, 600);
      } },
    { titre: 'Appel au routeur',
      texte: 'Pour une adresse globale, PC1 doit connaître le <b>préfixe</b> du réseau. Il envoie un <b>Router Solicitation</b> (RS, un message ICMPv6), depuis sa link-local.',
      q: { p: 'À quelle adresse PC1 envoie-t-il son RS ?', colonne: true, o: [
        ['ff02::1, tous les nœuds du lien', false, 'Tous les PC seraient dérangés pour rien : PC1 ne cherche que les routeurs.'],
        ['fe80::1, l’adresse de R1', false, 'PC1 ne connaît pas encore R1 : il ne peut pas l’appeler par son adresse.'],
        ['ff02::2, tous les routeurs du lien', true, 'Seuls les routeurs écoutent ce groupe multicast. R1 répond par un <b>Router Advertisement</b> (RA) envoyé à ff02::1, tout le lien. Le RA porte le préfixe 2001:db8:acad:1::/64, et sa source, fe80::1, devient la <b>passerelle par défaut</b> de PC1. R1 en envoie aussi un toutes les 200 secondes.'],
        ['ff:ff:ff:ff:ff:ff, la diffusion', false, 'La diffusion (broadcast) n’existe plus en IPv6 : on utilise des groupes multicast.']] },
      async scene(S, r) {
        decor4(S, 'lien', r); S.halo('PC1');
        tagsPC1(S, { lla: true, gw: r.repondu && !r.anim });
        if (!r.repondu) { S.jeton(msg('RS → ?'), [230, 300], 0); return; }
        if (!r.anim) { S.halo('R1'); return; }
        const g = S.jeton(msg('RS → ff02::2'), [230, 300], 0);
        await S.voyage(g, [[230, 300], 'S1', 'R1'], { dy: 0, duree: 700 }); g.remove(); S.halo('R1');
        const fins = [[110, 250], [560, 280], [790, 250]];
        await Promise.all(fins.map(at => S.voyage(S.jeton(msg('RA → ff02::1', { c: VERT }), 'R1', 0), ['R1', 'S1', at], { dy: 0, duree: 700 })));
        await S.pause(400);
        S.dyn.querySelectorAll('.jeton').forEach(j => j.remove());
        const t = tagsPC1(S, { gw: true });
        await S.apparait(t, 500);
      } },
    { titre: 'Trois façons de répondre',
      texte: 'Le RA dit aussi à PC1 <b>comment</b> finir sa configuration, avec trois drapeaux (panneau) : A, O et M. Ici, l’administrateur veut que PC1 fabrique lui-même son adresse, mais qu’il reçoive l’adresse du serveur DNS.',
      q: { p: 'Quelle méthode R1 annonce-t-il ?', colonne: true, o: [
        ['SLAAC seul', false, 'SLAAC seul donne le préfixe et la passerelle, rien de plus : dans le cours, pas de DNS.'],
        ['SLAAC + DHCPv6 sans état (stateless)', true, 'A=1, O=1, M=0 : PC1 fabrique son adresse avec le préfixe du RA, puis demande le reste (DNS, nom de domaine) à un serveur DHCPv6, qui ne retient rien sur lui.'],
        ['DHCPv6 avec état (stateful)', false, 'M=1 : c’est le serveur DHCPv6 qui attribue l’adresse et s’en souvient. Ici, on voulait que PC1 la fabrique.']] },
      scene(S, r) {
        decor4(S, 'lien', r); S.halo('R1');
        tagsPC1(S, { lla: true, gw: true });
        const v = r.repondu ? ['1', '1', '0'] : ['?', '?', '?'];
        S.dessine(legende(560, 52, 'drapeaux du RA') + ['A', 'O', 'M'].map((f, i) => `<rect x="${560 + i * 56}" y="64" width="46" height="40" rx="8" fill="${r.repondu && v[i] === '1' ? ROSE_F : '#fff'}" stroke="${ROSE}" stroke-width="2"/>${T(583 + i * 56, 82, f, `font-size="13" font-weight="800" fill="${ROSE}"`)}${T(583 + i * 56, 99, v[i], `font-size="15" font-weight="800" fill="${ENCRE}" ${MONO}`)}`).join(''));
      } },
    { titre: 'EUI-64 : allonger la MAC',
      texte: 'Avec SLAAC, PC1 fabrique son <b>identifiant d’interface</b> de 64 bits. Méthode <b>EUI-64</b> : partir de la MAC, qui n’a que 48 bits. On la coupe en deux : fc:99:47 | 75:ce:e0.',
      q: { p: 'Que met-on au milieu pour passer de 48 à 64 bits ?', o: [
        ['0000', false, '16 bits, oui, mais la norme impose une valeur reconnaissable : fffe.'],
        ['fffe', true, 'fc:99:47 + ff:fe + 75:ce:e0. Ces 16 bits fixes signalent un identifiant fabriqué à partir d’une MAC.'],
        ['La MAC une deuxième fois', false, 'Ça ferait 96 bits : beaucoup trop.'],
        ['Rien : on complète avec des zéros à gauche', false, 'EUI-64 insère toujours au milieu, et la valeur est fixée : fffe.']] },
      async scene(S, r) {
        decor4(S, 'eui', r);
        eui(S, { insere: r.repondu && !r.anim });
        if (r.repondu && r.anim) await S.apparait(S.dessine(`<g>${octet(OX(3, 8), 165, 'ff', 'on')}${octet(OX(4, 8), 165, 'fe', 'on')}</g>`), 700);
      } },
    { titre: 'EUI-64 : le 7e bit',
      texte: 'Dernière retouche : on <b>inverse le 7e bit</b> du premier octet, en comptant à partir de la gauche. Le premier octet est fc, soit 1111 1100 en binaire.',
      q: { p: 'Quel octet obtiens-tu ? (en hexadécimal)', saisie: {
        aide: 'deux chiffres hexadécimaux', verifier: verifBit7,
        ex: `1111 1100 → 1111 1110 = <b>fe</b>. L’identifiant devient <code>${ID1}</code> et l’adresse globale <code>${GUA1}</code>. Attention : les diapos 62, 64 et 67 affichent fc99:…, sans le bit inversé ; le calcul de la diapo 63 donne bien fe99. (Windows préfère souvent un identifiant tiré au hasard, comme 50a5:8a35:a5bb:66e1, pour protéger la vie privée.)` } },
      async scene(S, r) {
        decor4(S, 'eui', r);
        const fini = r.repondu && !r.anim;
        let e = eui(S, { insere: true, vise: true, flip: fini }), b = bitsFc(S, fini);
        if (fini) resultatEUI(S);
        if (!r.repondu || !r.anim) return;
        await S.pause(700);
        e.remove(); b.remove();
        eui(S, { insere: true, vise: true, flip: true }); bitsFc(S, true);
        await S.apparait(resultatEUI(S), 700);
      } },
    { titre: 'Unique ?',
      texte: `Avant d’utiliser ${GUA1}, PC1 vérifie que personne ne l’a déjà : c’est la <b>détection d’adresse dupliquée</b> (DAD, Duplicate Address Detection).`,
      q: { p: 'Comment PC1 s’y prend-il ?', colonne: true, o: [
        ['Il demande à R1 la liste des adresses utilisées', false, 'Avec SLAAC, R1 ne tient aucune liste : il annonce seulement le préfixe.'],
        ['Rien : avec 64 bits, deux machines n’ont jamais le même identifiant', false, 'Rare, mais possible : une adresse tapée à la main, une MAC clonée… La vérification ne coûte qu’un message.'],
        ['Il envoie un Neighbor Solicitation (NS) qui demande sa propre adresse : si aucun Neighbor Advertisement (NA) ne revient, elle est libre', true, 'Il demande « qui a cette adresse ? » sur le lien, avec la source :: (il n’a pas encore le droit d’utiliser la sienne). Silence = adresse unique.'],
        ['Il envoie un ping à ff02::1 et compte les réponses', false, 'Tout le lien répondrait, et un ping ne dit pas qui possède quelle adresse.']] },
      async scene(S, r) {
        decor4(S, 'lien', r); S.halo('PC1');
        const fini = r.repondu && !r.anim;
        const t = tagsPC1(S, { lla: true, gw: true, gua: true, dad: fini });
        if (!r.repondu || !r.anim) return;
        const g = S.jeton(msg('NS (DAD)'), [230, 300], 0);
        await S.voyage(g, [[230, 300], 'S1'], { dy: 0, duree: 700 }); g.remove();
        await Promise.all([[560, 80], [650, 300], [700, 240]].map(at => S.voyage(S.jeton(msg('NS'), 'S1', 0), ['S1', at], { dy: 0, duree: 600 })));
        const b = S.bulle([450, 150], 'silence : aucun NA', { couleur: VERT, taille: 13 });
        await S.pause(1000);
        S.dyn.querySelectorAll('.jeton').forEach(j => j.remove()); b.remove();
        t.remove(); tagsPC1(S, { lla: true, gw: true });
        await S.apparait(tagsPC1(S, { gua: true, dad: true }));
      } },
    { titre: 'Qui a ::50 ?',
      texte: 'Autre lien du cours (diapos 87 à 91). PC-A (2001:db8:acad:1::110) veut parler à PC-C (::50), mais ne connaît pas sa MAC. IPv6 n’a plus d’ARP : PC-A envoie un <b>NS</b>. Pour ne pas réveiller tout le lien, il vise l’adresse <b>multicast de nœud sollicité</b> (solicited-node) de ::50 : ff02::1:ff suivi des 24 derniers bits de l’adresse.',
      q: { p: 'À quelle adresse IPv6 PC-A envoie-t-il son NS ?', colonne: true, o: [
        ['ff02::1, tous les nœuds', false, 'Ça marcherait, mais tous les appareils traiteraient le message : c’est le défaut de la diffusion ARP qu’IPv6 évite.'],
        ['ff02::1:ff00:50', true, 'Les 24 derniers bits de ::50 sont 00:0050. Seules les machines dont l’adresse finit pareil écoutent ce groupe : en pratique, PC-C seul.'],
        ['2001:db8:acad:1::50, directement', false, 'Sans la MAC de PC-C, PC-A ne peut pas fabriquer une trame qui lui est adressée : c’est justement ce qu’il cherche.'],
        ['ff02::2, tous les routeurs', false, 'PC-C n’est pas un routeur : il n’écoute pas ce groupe.']] },
      async scene(S, r) {
        decor4(S, 'nd', r); S.halo('A');
        if (!r.repondu) { S.jeton(msg('NS → ?'), [240, 285], 0); return; }
        const g = S.jeton(msg('NS → ff02::1:ff00:50'), [240, 285], 0);
        if (r.anim) await S.voyage(g, [[240, 285], [320, 240]], { dy: 0, duree: 700 }); else S.poser(g, [320, 240], 0);
      } },
    { titre: 'Quelle carte réagit ?',
      texte: 'La trame part vers une MAC multicast, 33:33:ff:00:00:50 ; le switch la transmet sur tous ses ports. Chaque <b>carte réseau</b> compare cette MAC à ses abonnements.',
      q: { p: 'Qui passe le message à son système ? (clique)', o: [
        ['PC-B', false, 'Le groupe de PC-B (::120) est ff02::1:ff00:120. Sa carte voit que la MAC ne lui correspond pas et jette la trame, sans même déranger le système (diapo 89).', 'B'],
        ['PC-C', true, 'Sa carte est abonnée à 33:33:ff:00:00:50 : elle garde la trame. PC-C lit le NS, voit la cible ::50, la sienne, et range au passage l’adresse et la MAC de PC-A dans son cache de voisins.', 'C'],
        ['R1', false, 'Le groupe de R1 (::1) est ff02::1:ff00:1 : sa carte filtre la trame.', 'R1'],
        ['Tous les trois', false, 'C’est ce qui se passait avec la diffusion ARP. Ici, le tri se fait dans la carte réseau.']] },
      async scene(S, r) {
        decor4(S, 'nd', r, ['B', 'C', 'R1']); S.halo('A');
        const pos = { B: [530, 290], C: [690, 290], R1: [560, 80] };
        const cop = {};
        Object.entries(pos).forEach(([k, at]) => { cop[k] = S.jeton(msg('NS'), at, 0); });
        if (!r.repondu) return;
        S.halo('C');
        const marques = ['B', 'R1'].map(k => S.dessine(pastille(pos[k][0] + 32, pos[k][1] - 12, false))).concat(S.dessine(pastille(pos.C[0] + 32, pos.C[1] - 12, true)));
        if (r.anim) { await Promise.all(marques.map(m => S.apparait(m))); await S.tween(500, k => ['B', 'R1'].forEach(x => cop[x].setAttribute('opacity', 1 - .65 * k))); }
        else ['B', 'R1'].forEach(x => cop[x].setAttribute('opacity', .35));
      } },
    { titre: 'La réponse NA',
      texte: 'PC-C répond par un <b>Neighbor Advertisement</b> (NA).',
      q: { p: 'Comment PC-C envoie-t-il ce NA ?', colonne: true, o: [
        ['En multicast à ff02::1, pour que tout le monde apprenne', false, 'Inutile : seul PC-A a posé la question. Et le NS contenait déjà la MAC de PC-A.'],
        ['En unicast à PC-A, avec sa MAC 00-0C dans le message', true, 'PC-C connaît déjà PC-A grâce au NS : trame directe vers 00-0A. PC-A range ::50 → 00-0C dans son cache de voisins. Comme la réponse ARP, mais sans avoir dérangé personne.'],
        ['En unicast, avec son adresse IPv6 ::50 comme réponse', false, 'PC-A connaissait déjà ::50 : il cherchait la MAC qui va avec.']] },
      async scene(S, r) {
        decor4(S, 'nd', r); S.halo('C');
        if (!r.repondu) { S.jeton(msg('NA'), [690, 290], 0); return; }
        S.halo('A');
        const g = S.jeton(msg('NA → 00-0A', { c: VERT }), [690, 290], 0);
        if (r.anim) await S.voyage(g, [[690, 290], 'S1', [210, 260]], { dy: 0, duree: 750 }); else S.poser(g, [210, 260], 0);
      } },
    { titre: 'Un en-tête allégé',
      texte: 'Dernier coup d’œil : l’en-tête IPv6 fait <b>40 octets fixes</b>, contre 20 octets plus des options en IPv4. La <b>limite de sauts</b> (hop limit) remplace le TTL : chaque routeur la diminue de 1 ; à 0, le paquet est jeté et un message ICMPv6 « temps dépassé » repart.',
      q: { p: 'IPv6 a supprimé la somme de contrôle (checksum) de l’en-tête. Pourquoi est-ce un gain ?', colonne: true, o: [
        ['IPv6 ne fait jamais d’erreurs de transmission', false, 'Les erreurs existent toujours : elles sont détectées par les couches 2 et 4.'],
        ['La somme de contrôle est cachée dans l’étiquette de flux', false, 'L’étiquette de flux (20 bits) sert à reconnaître les paquets d’un même flux, pas à vérifier les erreurs.'],
        ['La limite de sauts change à chaque routeur, donc la somme devait être recalculée à chaque saut ; Ethernet (FCS) et TCP/UDP vérifient déjà les erreurs', true, 'Moins de travail à chaque saut : des routeurs plus rapides. Même idée pour la fragmentation, faite seulement par l’émetteur.'],
        ['Les routeurs IPv6 ne lisent plus l’en-tête', false, 'Ils lisent toujours la destination et la limite de sauts.']] },
      scene(S, r) { decor4(S, 'entete', r); enteteV6(S, r.repondu); } },
    { titre: 'Voisins rencontrés', fin: true,
      texte: 'PC1 s’est configuré seul, et PC-A a trouvé PC-C sans déranger le lien.'
        + H.cle('Une interface IPv6 a toujours une <b>link-local</b> (fe80::/10). Avec <b>SLAAC</b>, le PC demande le préfixe (RS vers ff02::2), le routeur répond (RA vers ff02::1) et devient sa passerelle. L’identifiant vient d’<b>EUI-64</b> (MAC coupée, fffe au milieu, 7e bit inversé) ou du hasard. La <b>DAD</b> vérifie l’unicité : un NS sans réponse. <b>NS/NA</b> vers l’adresse de nœud sollicité remplacent ARP, sans diffusion.'),
      scene(S, r) {
        decor4(S, 'nd', r); S.halo('A', 'C');
        S.dessine(etiq(36, 150, 'cache de PC-A : ::50 → 00-0C', { encre: VERT }) + etiq(600, 150, 'cache de PC-C : ::110 → 00-0A', { encre: VERT }));
      } }
  ]
});
})();
