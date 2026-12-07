/* Matière « Réseaux Informatiques 2 » (INF4032, 4A, Youssef Fakih) : la configuration lue par le moteur
   /plateforme/jeu/moteur.js. Un monde = un chapitre du cours ; les niveaux sont dans mondes/. */
JEU.matiere({
  id: 'reseau',
  titre: 'Mission Réseau',
  cours: 'Réseaux Informatiques 2',
  code: 'INF4032',
  prof: 'Youssef Fakih',
  couleur: '#2554c7',
  cle: 'mission-reseau-v1',
  etat: 'en cours',
  retour: { texte: 'Matières', href: '/projets/esiea-4a-examen/matieres/' },
  chemin: 'M120 215 C200 230 250 100 340 130 S470 250 560 225 S700 100 780 135 C920 175 910 305 780 360',
  hauteurCarte: 480,
  examen: { nom: 'Examen final', chap: 'Questions type examen', c: '#1b2440', x: 780, y: 345 },
  logo: '<svg width="34" height="26" viewBox="0 0 34 26" aria-hidden="true"><rect x="1" y="1" width="32" height="24" rx="5" fill="#ffb454" stroke="#1b2440" stroke-width="2"/><path d="M3 4l14 10L31 4" fill="none" stroke="#1b2440" stroke-width="2"/></svg>',
  mondes: [
   {id:'m1', nom:'La Livraison', chap:'Chap. 1 · Rappels et couche transport', c:'#b45309', x:120, y:200,
    phare:"Tu conduis un message d'un PC à un autre : tu l'emballes, tu traverses switchs et routeurs, puis TCP et UDP le livrent à la bonne application.",
    niveaux:[['Les enveloppes','encapsulation, modèles OSI et TCP/IP'],['Le switch apprend','hub, switch, table d\'adresses MAC'],
     ['Qui a cette IP ?','requête et réponse ARP'],['Passer la frontière','passerelle, trame et paquet'],
     ['La poignée de main','TCP : SYN, SYN-ACK, ACK'],['Colis perdu !','retransmission, fenêtre, MSS'],['TCP ou UDP ?','UDP, numéros de port, netstat']]},
   {id:'m2', nom:'La Ville du Web', chap:'Chap. 2 · Couche application', c:'#0f766e', x:340, y:115,
    phare:"Tu commandes une page Web : tu parles HTTP, tu gardes des cookies, tu cherches l'adresse du site de serveur DNS en serveur DNS, puis tu écris l'application toi-même avec des sockets.",
    niveaux:[['Le guichet HTTP','requêtes, réponses, codes de statut, HTTPS'],['Mémoire du Web','cookies, proxy, GET conditionnel'],
     ['La chasse à l\'adresse','DNS récursif ou itératif, enregistrements'],['Les prises','sockets UDP et TCP, le code pas à pas']]},
   {id:'m3', nom:'Le GPS des routeurs', chap:'Chap. 3 · Routage dynamique', c:'#6d28d9', x:560, y:210,
    phare:"Les routeurs se racontent leurs liens, construisent la carte du réseau et calculent le plus court chemin avec Dijkstra.",
    niveaux:[['Les voisins se parlent','routage à état de liens, LSP'],['Le plus court chemin','algorithme de Dijkstra'],
     ['Quelle route croire ?','métrique, distance administrative']]},
   {id:'m4', nom:'La Douane', chap:'Chap. 4 · NAT et IPv6', c:'#be185d', x:780, y:120,
    phare:"Tu es le douanier : tu réécris les adresses à la frontière, tu tiens la table NAT, puis tu passes à IPv6 et à ses nouveaux voisins.",
    niveaux:[['Un seul passeport','NAT, PAT (surcharge)'],['Portes ouvertes','NAT statique, NAT dynamique, PAT statique'],
     ['L\'adresse géante','écrire et compresser une adresse IPv6'],['Nouveaux voisins','SLAAC, EUI-64, ICMPv6, découverte de voisins']]}
  ],
  decors: [
   `<path d="M-34 -28 L0 -52 34 -28Z" fill="#c2410c"/><rect x="-30" y="-28" width="60" height="36" fill="#ffedd5"/><rect x="-8" y="-12" width="16" height="20" fill="#9a3412"/><rect x="38" y="-14" width="24" height="17" rx="3" fill="#ffb454" stroke="#7c2d12" stroke-width="2"/><path d="M39 -12l11 8 11-8" fill="none" stroke="#7c2d12" stroke-width="2"/>`,
   `<rect x="-44" y="-38" width="18" height="46" fill="#99f6e4"/><rect x="26" y="-52" width="20" height="60" fill="#5eead4"/><circle cx="0" cy="-24" r="25" fill="#38bdf8"/><path d="M-25 -24h50M0 -49c-16 13-16 37 0 50M0 -49c16 13 16 37 0 50" fill="none" stroke="#fff" stroke-width="2.5"/>`,
   `<rect x="-4" y="-50" width="8" height="58" rx="3" fill="#78350f"/><path d="M4 -48h34l10 9-10 9H4z" fill="#a78bfa"/><path d="M-4 -26h-34l-10 9 10 9h34z" fill="#c4b5fd"/><circle cx="34" cy="-2" r="8" fill="#6d28d9"/>`,
   `<rect x="-46" y="-34" width="28" height="42" fill="#fbcfe8"/><path d="M-50 -34l18-14 18 14z" fill="#be185d"/><rect x="-14" y="-12" width="7" height="20" fill="#4b5563"/><g transform="rotate(-16 -10 -12)"><rect x="-12" y="-16" width="62" height="9" rx="4" fill="#fff" stroke="#be185d" stroke-width="2"/><path d="M4 -16h10v9H4zM26 -16h10v9H26z" fill="#be185d"/></g>`
  ]
});
