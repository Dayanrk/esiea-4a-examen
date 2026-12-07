/* Examen final · Monde 4 (chapitre 4 : NAT et IPv6) — 25 questions type examen.
   Format : en tête de /plateforme/jeu/examen.js. Contenu vérifié sur les diapos du prof.
   Numéros de diapo : ceux du pied de page du PDF « Chapitre 4 - NAT - IPv6 ».
   Répartition : m4-n1 5, m4-n2 4, m4-n3 7, m4-n4 9 ; multi 10, unique 5, assoc 4, trou 4, saisie 2. */
JEU.questions('m4', [
  /* ---------- Niveau 1 · Un seul passeport : adresses privées, PAT (surcharge), terminologie ---------- */
  { id: 'm4-01', niveau: 'm4-n1', source: 'diapos 8 et 9', type: 'trou',
    p: "Complétez la phrase. Les adresses IP [[privées]] peuvent être réutilisées dans un très grand nombre de réseaux locaux. Cette réutilisation permet de [[réduire la consommation]] des adresses IPv4 publiques et de prolonger l'utilisation d'IPv4.",
    leurres: ['publiques', 'ff02::1', 'doubler le nombre'],
    ex: "Diapo 9 : les adresses privées (RFC 1918) sont réutilisées dans chaque réseau local, et le NAT les traduit en adresses publiques. Une adresse publique est unique au monde : elle ne se réutilise pas, et le NAT n'en crée aucune." },

  { id: 'm4-02', niveau: 'm4-n1', source: 'diapos 5, 7 et 8', type: 'multi',
    p: 'Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ["172.31.10.1 appartient à une plage d'adresses IPv4 privées (RFC 1918).", true],
      ["172.32.10.1 appartient à une plage d'adresses IPv4 privées (RFC 1918).", false, "La plage privée 172.16.0.0 – 172.31.255.255 s'arrête à 172.31 : 172.32.10.1 est une adresse publique."],
      ['Les adresses IP privées ne sont pas routées directement sur Internet.', true],
      ["210.26.98.1, l'adresse du routeur NAT de la diapo 7, est une adresse privée.", false, "Elle n'est dans aucune des trois plages privées : c'est l'adresse publique unique que partagent les quatre équipements du réseau domestique."]
    ],
    ex: 'Les trois plages privées (diapo 5) : 10.0.0.0 – 10.255.255.255, 172.16.0.0 – 172.31.255.255 et 192.168.0.0 – 192.168.255.255. Sur Internet, seules les adresses publiques sont routées (diapo 8).' },

  { id: 'm4-03', niveau: 'm4-n1', source: 'diapos 14, 15 et 30', type: 'assoc',
    p: 'Le routeur R2 de la diapo 30 fait du NAT pour PC1, qui envoie un paquet au serveur Web. Associez chaque adresse du paquet à son nom.',
    contexte: { entetes: ['Paquet de PC1', 'Adresse source', 'Adresse destination'],
      lignes: [['Dans le réseau interne (avant R2)', '192.168.10.10', '209.165.201.1'], ['Sur Internet (après R2)', '209.165.200.226', '209.165.201.1']] },
    paires: [
      ['192.168.10.10 (source, avant R2)', 'Inside local (adresse locale interne)'],
      ['209.165.200.226 (source, après R2)', 'Inside global (adresse globale interne)'],
      ['209.165.201.1 (destination, avant R2)', 'Outside local (adresse locale externe)'],
      ['209.165.201.1 (destination, après R2)', 'Outside global (adresse globale externe)']
    ],
    ex: "Inside désigne l'hôte interne (PC1), outside l'hôte externe (le serveur) ; local = vue de l'intérieur, global = vue de l'extérieur (diapos 14 et 15). Le serveur garde la même adresse des deux côtés : outside local = outside global = 209.165.201.1, comme dans la table NAT de R2 (diapo 30)." },

  { id: 'm4-04', niveau: 'm4-n1', source: 'diapos 7 et 18', type: 'unique',
    p: "Voici la table du routeur NAT de la diapo 7. Une réponse arrive d'Internet avec la destination 210.26.98.1:1013. À quel équipement le routeur la remet-il ?",
    contexte: { entetes: ['Adresse privée', 'Adresse publique'],
      lignes: [['192.168.1.11 (smartphone)', '210.26.98.1:1011'], ['192.168.1.22 (ordinateur)', '210.26.98.1:1012'], ['192.168.1.33 (tablette)', '210.26.98.1:1013'], ['192.168.1.44 (imprimante)', '210.26.98.1:1014']] },
    o: [
      ['Au smartphone, 192.168.1.11', false, 'Le smartphone sort avec le port public 1011, pas 1013.'],
      ["Aux quatre équipements, puisqu'ils partagent l'adresse 210.26.98.1", false, "L'adresse publique est partagée, mais le port 1013 désigne une seule ligne de la table : le routeur ne copie pas la réponse."],
      ['À la tablette, 192.168.1.33', true],
      ["À personne : un paquet venu d'Internet est toujours rejeté", false, "Seule une connexion ouverte depuis Internet, sans ligne dans la table, est rejetée. Ici, la ligne existe : c'est la réponse à une connexion de la tablette."]
    ],
    ex: 'Au retour, le routeur cherche le couple adresse publique + port dans sa table : 210.26.98.1:1013 → 192.168.1.33. Il réécrit la destination et livre la tablette (même principe que la diapo 18).' },

  { id: 'm4-05', niveau: 'm4-n1', source: 'diapos 17, 19 et 21', type: 'multi',
    p: 'Quelles affirmations sur la PAT dynamique (NAT overload) sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ['Si les hôtes B et C choisissent le même port source (3333), le routeur attribue à chacun un port source public différent.', true],
      ['Si les hôtes B et C choisissent le même port source (3333), le routeur garde le port 3333 pour les deux.', false, 'Les deux réponses arriveraient sur 32.8.2.66:3333 : le routeur ne saurait pas à qui les rendre et les rejetterait (diapo 19).'],
      ["Un hôte externe qui ouvre une nouvelle connexion vers l'adresse publique 32.8.2.66 est bloqué : la table ne contient aucune entrée correspondante.", true],
      ["Un hôte externe peut ouvrir une connexion vers un hôte interne dès qu'il connaît l'adresse publique 32.8.2.66.", false, "La PAT dynamique ne crée une entrée que pour une connexion initiée depuis l'intérieur : la traduction ne fonctionne que dans un seul sens (diapo 21)."]
    ],
    ex: "Diapo 19 : le routeur réattribue les ports (8888 pour B, 9999 pour C) pour que chaque réponse retrouve son hôte. Diapo 21 : sans entrée dans la table, un paquet venu d'Internet est rejeté." },

  /* ---------- Niveau 2 · Portes ouvertes : NAT statique, NAT dynamique, PAT statique, NAT ou PAT ---------- */
  { id: 'm4-06', niveau: 'm4-n2', source: 'diapos 22, 26 et 28', type: 'multi',
    p: 'Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ["En NAT statique, pour un paquet entrant (Internet → serveur), le routeur traduit l'adresse IP de destination.", true],
      ["En NAT statique, pour un paquet entrant (Internet → serveur), le routeur traduit l'adresse IP source.", false, "La source est l'adresse de l'hôte d'Internet, déjà publique. Entrant : destination traduite ; sortant : source traduite (diapo 26)."],
      ["En NAT dynamique, quand toutes les adresses du pool sont attribuées, le paquet d'un nouvel hôte est rejeté.", true],
      ["En NAT dynamique, quand toutes les adresses du pool sont attribuées, le nouvel hôte partage l'adresse publique d'un hôte déjà connecté.", false, "Partager une adresse publique grâce aux numéros de port, c'est la PAT. En NAT dynamique, l'hôte D attend qu'une adresse se libère (diapos 22 et 23)."],
      ['En NAT statique, seuls les ports explicitement configurés du serveur sont accessibles depuis Internet.', false, "C'est la PAT statique. La NAT statique traduit l'adresse entière : tous les ports du serveur sont exposés, même FTP (21) et Telnet (23) (diapo 28)."]
    ],
    ex: "NAT statique : correspondance un-à-un fixée par l'administrateur, bidirectionnelle, tous les ports ouverts. NAT dynamique : une adresse du pool par hôte ; pool vide = paquet rejeté (diapo 22)." },

  { id: 'm4-07', niveau: 'm4-n2', source: 'diapos 16, 22, 25 et 27', type: 'assoc',
    p: 'Associez chaque situation au type de traduction qui y correspond.',
    paires: [
      ['Les hôtes A, B et C sortent tous avec la même adresse publique, 32.8.2.66 ; le routeur les distingue par le port source.', 'PAT dynamique (NAT overload)'],
      ['Le routeur prend pour chaque hôte une adresse libre du pool 54.5.4.1 – 54.5.4.3.', 'NAT dynamique'],
      ["L'administrateur relie en permanence le serveur 10.2.2.33 à l'adresse publique 73.8.2.33.", 'NAT statique'],
      ["L'administrateur relie en permanence 73.8.2.44:80 à 10.4.4.41:8080 et 73.8.2.44:443 à 10.4.4.42:443.", 'PAT statique']
    ],
    leurres: ['NAT64'],
    ex: "PAT dynamique : une adresse publique partagée, ports réattribués (diapos 16 à 19). NAT dynamique : une adresse du pool par hôte (diapo 22). NAT statique : une ligne fixe un-à-un (diapo 25). PAT statique : adresse et port fixés par l'administrateur (diapo 27). NAT64 est une technique de migration vers IPv6 (diapo 38)." },

  { id: 'm4-08', niveau: 'm4-n2', source: 'diapo 27', type: 'unique',
    p: "Voici la table de PAT statique de la diapo 27. Le serveur 1 répond au client A : sa réponse arrive au routeur avec la source 10.4.4.41:8080. Quelle adresse source porte-t-elle quand elle sort vers Internet ?",
    contexte: { entetes: ['IP publique : port public', 'IP privée : port privé'],
      lignes: [['73.8.2.44:80', '10.4.4.41:8080'], ['73.8.2.44:443', '10.4.4.42:443']] },
    o: [
      ['73.8.2.44:8080', false, 'Le port est traduit lui aussi : la ligne de la table relie 10.4.4.41:8080 à 73.8.2.44:80, le port que le client A avait contacté.'],
      ['10.4.4.41:8080', false, "Une adresse privée ne sort jamais telle quelle : le routeur traduit la source des paquets sortants."],
      ['73.8.2.44:443', false, 'Le port public 443 correspond au serveur 2 (10.4.4.42:443), pas au serveur 1.'],
      ['73.8.2.44:80', true]
    ],
    ex: "Trafic sortant (diapo 27) : le routeur remplace l'adresse IP et le port source, 10.4.4.41:8080 → 73.8.2.44:80. C'est la même ligne que pour l'entrée, lue dans l'autre sens." },

  { id: 'm4-09', niveau: 'm4-n2', source: 'diapos 10 et 32', type: 'multi',
    p: 'Quelles affirmations comparant la NAT et la PAT sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ['La NAT utilise uniquement les adresses IPv4 dans le processus de traduction.', true],
      ["La NAT modifie l'en-tête de couche 3 et l'en-tête de couche 4.", false, "La NAT ne modifie que l'en-tête de couche 3 (les adresses IP) : les ports restent inchangés (diapo 10)."],
      ['La PAT utilise les adresses IPv4 et les numéros de port source TCP ou UDP dans le processus de traduction.', true],
      ['En NAT, une seule adresse globale interne (inside global) peut être partagée par plusieurs hôtes internes.', false, "C'est la PAT. En NAT, il faut une adresse globale interne unique pour chaque hôte interne qui accède au réseau externe (diapo 32)."]
    ],
    ex: 'Diapo 32 : NAT = mappage un-à-un, adresses IPv4 seules ; PAT = une adresse globale interne pour de nombreuses adresses locales internes, grâce aux ports. Exemple : 192.168.10.10:2031 ↔ 209.165.200.226:2031.' },

  /* ---------- Niveau 3 · L'adresse géante : notation, compression, structure, types ---------- */
  { id: 'm4-10', niveau: 'm4-n3', source: 'diapos 40 à 42', type: 'saisie',
    p: "Écrivez l'adresse suivante sous sa forme la plus compressée (règles 1 et 2 du cours).",
    code: '2001:0db8:85a3:0000:0000:8a2e:0370:7334',
    reponses: ['2001:db8:85a3::8a2e:370:7334'],
    ex: 'Règle 1 : on enlève les zéros de tête (0db8 → db8, 0370 → 370). Règle 2 : les deux hextets 0000 consécutifs deviennent « :: ». Résultat : 2001:db8:85a3::8a2e:370:7334 (exercice de la diapo 42).' },

  { id: 'm4-11', niveau: 'm4-n3', source: 'diapos 40 à 42', type: 'unique',
    p: "Quelle est la forme privilégiée (complète) de l'adresse 2013:ef12:123:4567:89ab:cdef::1 ?",
    o: [
      ['2013:ef12:1230:4567:89ab:cdef:0000:0001', false, 'La règle 1 enlève les zéros de tête : 123 redevient 0123, pas 1230.'],
      ['2013:ef12:0123:4567:89ab:cdef:0000:0000:0001', false, 'Cela fait 9 hextets. Sept hextets sont écrits : « :: » en remplace 8 − 7 = 1, pas 2.'],
      ['2013:ef12:0123:4567:89ab:cdef:0000:0001', true],
      ['2013:ef12:0123:4567:89ab:cdef:0001:0000', false, "« :: » est placé avant le 1 : l'hextet de zéros se remet à cet endroit, pas après."]
    ],
    ex: 'Sept hextets sont écrits : « :: » remplace donc 8 − 7 = 1 hextet, 0000. Puis chaque hextet reprend ses 4 chiffres avec des zéros de tête : 123 → 0123, 1 → 0001 (exercice de la diapo 42).' },

  { id: 'm4-12', niveau: 'm4-n3', source: 'diapo 41', type: 'trou',
    p: "Complétez la phrase. Le double deux-points (::) peut être utilisé [[une seule fois]] dans une adresse IPv6. Si l'adresse contient plusieurs suites d'hextets à zéro, on l'applique à la suite la plus [[longue]] ; à égalité, à la [[première]].",
    leurres: ['deux fois', 'courte', 'dernière'],
    ex: "Diapo 41 : deux « :: » rendraient l'adresse ambiguë (combien de zéros de chaque côté ?). Bonne pratique : « :: » sur la chaîne la plus longue ; si les chaînes sont égales, sur la première." },

  { id: 'm4-13', niveau: 'm4-n3', source: 'diapos 45, 48, 52 et 73', type: 'assoc',
    p: "Associez chaque type d'adresse IPv6 à son préfixe.",
    paires: [
      ['Globale unicast (GUA)', '2000::/3'],
      ['Link-local (LLA)', 'fe80::/10'],
      ['Locale unique (ULA)', 'fc00::/7'],
      ['Multicast', 'ff00::/8']
    ],
    leurres: ['::1/128', '169.254.0.0/16'],
    ex: "Diapos 45 et 73 : GUA 2000::/3, LLA fe80::/10, ULA fc00::/7, multicast ff00::/8. ::1/128 est la boucle locale ; 169.254.0.0/16 est la plage APIPA d'IPv4, l'équivalent de la LLA. Attention : la diapo 54 écrit « fc00::/10 » pour l'ULA, les diapos 45, 52 et 73 donnent fc00::/7." },

  { id: 'm4-14', niveau: 'm4-n3', source: 'diapos 40 et 42', type: 'multi',
    p: "Quelles écritures représentent la même adresse que fe80:0000:0000:0000:0202:b3ff:fe1e:8329 ? Sélectionnez toutes les réponses correctes.",
    o: [
      ['fe80::202:b3ff:fe1e:8329', true],
      ['fe80::22:b3ff:fe1e:8329', false, "La règle 1 n'enlève que les zéros de tête : 0202 devient 202, pas 22."],
      ['fe80:0:0:0:202:b3ff:fe1e:8329', true],
      ['fe8::202:b3ff:fe1e:8329', false, "Le 0 de fe80 est un zéro de queue : on ne l'enlève jamais, sinon fe8 vaudrait 0fe8."]
    ],
    ex: 'La règle 1 seule donne fe80:0:0:0:202:b3ff:fe1e:8329, forme valide ; la règle 2 remplace les trois 0 par « :: » : fe80::202:b3ff:fe1e:8329, la forme la plus courte (exercice de la diapo 42).' },

  { id: 'm4-15', niveau: 'm4-n3', source: 'diapos 44, 48, 49 et 51', type: 'multi',
    p: 'Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ['Chaque interface compatible IPv6 doit avoir une adresse link-local (LLA).', true],
      ["Un routeur transmet vers les autres réseaux les paquets dont l'adresse source est link-local.", false, 'Les routeurs ne transmettent aucun paquet avec une adresse source ou de destination link-local : une LLA ne vaut que sur sa liaison (diapo 49).'],
      ["IPv6 n'a pas d'adresse de diffusion (broadcast) ; une adresse multicast destinée à tous les nœuds donne globalement le même résultat.", true],
      ["L'adresse de boucle locale (loopback) IPv6 s'écrit ::, l'équivalent de 127.0.0.1.", false, ":: (128 bits à 0) est l'adresse non spécifiée. La boucle locale s'écrit ::1 (diapo 51)."]
    ],
    ex: 'LLA obligatoire sur chaque interface et jamais routée (diapos 49 et 53). Plus de broadcast en IPv6 (diapo 44). ::1 = boucle locale, :: = adresse non spécifiée (diapo 51).' },

  { id: 'm4-16', niveau: 'm4-n3', source: 'diapos 47, 76 et 77', type: 'multi',
    p: "Une entreprise a reçu le préfixe de routage global 2001:db8:acad::/48 et crée des sous-réseaux /64. Quelles affirmations sont exactes ? Sélectionnez toutes les réponses correctes.",
    o: [
      ["Une GUA comporte un préfixe de routage global de 48 bits, un ID de sous-réseau de 16 bits et un ID d'interface de 64 bits.", true],
      ["Une GUA comporte un préfixe de routage global de 64 bits, un ID de sous-réseau de 16 bits et un ID d'interface de 48 bits.", false, "Les tailles sont inversées : 48 bits de préfixe global, 16 bits de sous-réseau, 64 bits d'interface (diapo 47)."],
      ['Après le sous-réseau 2001:db8:acad:000f::/64 vient le sous-réseau 2001:db8:acad:0010::/64.', true],
      ["L'ID de sous-réseau de 16 bits permet de créer jusqu'à 256 sous-réseaux /64.", false, "16 bits donnent 2¹⁶ = 65 536 sous-réseaux (diapo 76) ; 256, c'est 2⁸."]
    ],
    ex: "/48 + 16 bits d'ID de sous-réseau = /64 (diapo 76). Seul l'hextet de sous-réseau change, et il se compte en hexadécimal : …, 000e, 000f, 0010, 0011… (diapo 77)." },

  /* ---------- Niveau 4 · Nouveaux voisins : SLAAC, EUI-64, ICMPv6, découverte de voisins, en-tête ---------- */
  { id: 'm4-17', niveau: 'm4-n4', source: 'diapo 74', type: 'trou',
    p: 'Complétez la phrase. Le groupe de tous les nœuds du lien est [[ff02::1]].',
    leurres: ['ff02::2', 'privé', 'réduire leur consommation'],
    ex: 'Diapo 74 : ff02::1 est le groupe multicast de tous les nœuds (les RA y sont envoyés) ; ff02::2 est celui de tous les routeurs (les RS y sont envoyés).' },

  { id: 'm4-18', niveau: 'm4-n4', source: 'diapos 70 et 72', type: 'trou',
    p: "Complétez la phrase. L'en-tête IPv6 a une taille fixe de [[40]] octets ; le champ [[limite de saut]] y remplace le champ TTL d'IPv4.",
    leurres: ['20', 'en-tête suivant', 'étiquette de flux'],
    ex: "Diapo 72 : en-tête fixe de 40 octets (20 octets plus les options en IPv4). La limite de saut (hop limit) remplace le TTL ; l'en-tête suivant équivaut au champ protocole ; l'étiquette de flux (20 bits) est un champ nouveau." },

  { id: 'm4-19', niveau: 'm4-n4', source: 'diapos 63 et 85', type: 'saisie',
    p: "L'adresse MAC de PC1 (diapo 85) est 00:aa:bb:cc:dd:ee. Avec la méthode EUI-64, quel est son identifiant d'interface ? Écrivez les 64 bits en 4 hextets séparés par « : ».",
    code: 'MAC : 00:aa:bb:cc:dd:ee',
    reponses: ['02aa:bbff:fecc:ddee', '2aa:bbff:fecc:ddee'],
    ex: "Couper la MAC en deux (00:aa:bb | cc:dd:ee), insérer fffe au milieu, puis inverser le 7e bit du premier octet : 00 = 0000 0000 → 0000 0010 = 02. Identifiant : 02aa:bbff:fecc:ddee (diapo 63). Les diapos 62, 64 et 67 oublient cette inversion (fc99:… au lieu de fe99:…)." },

  { id: 'm4-20', niveau: 'm4-n4', source: 'diapos 60 et 66', type: 'unique',
    p: "Un hôte obtient sa GUA par DHCPv6 avec état (stateful). D'où vient l'adresse de sa passerelle par défaut ?",
    o: [
      ['Du serveur DHCPv6 avec état, en même temps que la GUA et les adresses DNS', false, "Le serveur DHCPv6, avec ou sans état, ne fournit pas l'adresse de la passerelle par défaut (diapo 66)."],
      ["Du message RA : c'est l'adresse link-local du routeur qui l'a envoyé", true],
      ["D'un serveur DNS", false, 'Le DNS ne donne pas la passerelle : dans cette méthode, ses adresses viennent du serveur DHCPv6.'],
      ["L'hôte la calcule lui-même avec la méthode EUI-64", false, "EUI-64 fabrique l'identifiant d'interface de l'hôte à partir de sa propre MAC, pas l'adresse du routeur."]
    ],
    ex: "Diapo 66 : la passerelle par défaut ne s'obtient dynamiquement que par le message RA. Quelle que soit la méthode (SLAAC, SLAAC + DHCPv6 sans état, DHCPv6 avec état), c'est la LLA du routeur (diapo 60)." },

  { id: 'm4-21', niveau: 'm4-n4', source: 'diapos 60, 65 et 66', type: 'assoc',
    p: 'Associez chaque description à la méthode de configuration dynamique de la GUA.',
    paires: [
      ["L'hôte crée sa GUA avec le préfixe du RA et n'obtient aucune adresse DNS.", 'SLAAC'],
      ["L'hôte crée sa GUA avec le préfixe du RA, puis demande l'adresse DNS à un serveur DHCPv6 qui n'alloue pas de GUA.", 'SLAAC + DHCPv6 sans état'],
      ['Un serveur DHCPv6 fournit la GUA, la longueur de préfixe et les adresses DNS.', 'DHCPv6 avec état'],
      ['Le RA porte les drapeaux M = 1 et A = 0.', 'DHCPv6 avec état']
    ],
    leurres: ["DAD (détection d'adresse dupliquée)"],
    ex: "Diapo 60 : SLAAC donne préfixe, longueur et passerelle, mais pas de DNS. Diapo 65 : SLAAC + DHCPv6 sans état (A = 1, O = 1, M = 0) ; le serveur sans état n'alloue pas de GUA. Diapo 66 : DHCPv6 avec état (M = 1, A = 0), comme DHCP en IPv4. La DAD vérifie qu'une adresse est unique : ce n'est pas une méthode d'attribution." },

  { id: 'm4-22', niveau: 'm4-n4', source: 'diapos 75 et 85', type: 'unique',
    p: "R1 connaît l'adresse IPv6 de PC1, 2001:db8:acad:1::10, mais pas son adresse MAC (diapo 85). Vers quelle adresse IPv6 de destination envoie-t-il son message NS ?",
    o: [
      ["ff02::1:ff00:1, l'adresse multicast de nœud sollicité de R1", false, "R1 est l'émetteur : on vise le groupe de l'adresse cherchée (la cible ::10), pas celui de l'émetteur (::1)."],
      ["ff02::1:ff00:10, l'adresse multicast de nœud sollicité de PC1", true],
      ['ff02::2, le groupe de tous les routeurs', false, "PC1 n'est pas un routeur : il n'écoute pas ce groupe."],
      ['2001:db8:acad:1::10, directement en unicast', false, "Sans la MAC de PC1, R1 ne peut pas construire une trame qui lui est adressée : c'est justement ce qu'il cherche."]
    ],
    ex: "Le NS part vers l'adresse de nœud sollicité et contient l'adresse ciblée (diapo 85 ; « SN Multicast » sur les diapos 88 à 90) : ff02::1:ff suivie des 24 derniers bits de la cible, ici 00:0010, soit ff02::1:ff00:10. Cette formule vient de la norme (RFC 4291), pas des diapos ; le jeu l'enseigne au niveau 4. Quand la diapo 85 écrit « R1 envoie un message NS à 2001:db8:acad:1::10 », il s'agit de l'adresse ciblée, pas de la destination du paquet." },

  { id: 'm4-23', niveau: 'm4-n4', source: 'diapos 61, 74 et 83', type: 'multi',
    p: 'Quelles affirmations sur les messages RS et RA sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ['Un routeur IPv6 envoie un message RA environ toutes les 200 secondes, même sans demande.', true],
      ['Un hôte envoie son message RS au groupe multicast de tous les nœuds, ff02::1.', false, 'Le RS ne vise que les routeurs : il part vers ff02::2 (diapo 74).'],
      ['Un hôte envoie son message RS au groupe multicast de tous les routeurs, ff02::2.', true],
      ['Un routeur répond à un message RS par un message NA (Neighbor Advertisement).', false, 'Il répond par un RA (diapo 83). Le NA répond à un NS.']
    ],
    ex: "Diapo 61 : RA toutes les 200 secondes, ou tout de suite en réponse à un RS (diapo 83). Diapo 74 : RS vers ff02::2 (tous les routeurs), RA vers ff02::1 (tous les nœuds). Le routeur doit être activé avec ipv6 unicast-routing." },

  { id: 'm4-24', niveau: 'm4-n4', source: 'diapos 51, 62 et 84', type: 'multi',
    p: "Un appareil vérifie que sa nouvelle adresse IPv6 est unique avec la détection d'adresse dupliquée (DAD). Quelles affirmations sont exactes ? Sélectionnez toutes les réponses correctes.",
    o: [
      ["Il envoie un message NS dont l'adresse IPv6 ciblée est sa propre adresse.", true],
      ["Si aucun message NA ne revient dans un certain délai, l'adresse est déjà utilisée par un autre appareil.", false, "C'est l'inverse : un NA signifie qu'un autre appareil possède l'adresse ; le silence signifie qu'elle est libre (diapo 84)."],
      ["Si aucun message NA ne revient dans un certain délai, l'adresse est unique et peut être utilisée.", true],
      ["Il met l'adresse de boucle locale ::1 comme adresse source de son NS.", false, "Il utilise l'adresse non spécifiée :: (diapo 51) : il n'a pas encore le droit d'utiliser sa propre adresse."]
    ],
    ex: "Diapo 62 : la DAD ressemble à une requête ARP pour sa propre adresse ; en l'absence de réponse, l'adresse est unique. La RFC 4861 recommande la DAD sur les adresses unicast (diapo 84)." },

  { id: 'm4-25', niveau: 'm4-n4', source: 'diapos 75, 79, 86 et 91', type: 'multi',
    p: "Quelles affirmations sur la résolution d'adresse en IPv6 sont exactes ? Sélectionnez toutes les réponses correctes.",
    o: [
      ["Pour trouver l'adresse MAC d'un voisin, un hôte IPv6 utilise ARP, comme en IPv4.", false, "ICMPv6 intègre la fonction d'ARP : en IPv6, c'est la découverte des voisins (ND), avec les messages NS et NA (diapo 79)."],
      ["Pour trouver l'adresse MAC d'un voisin, un hôte IPv6 envoie un message ICMPv6 NS ; l'appareil ciblé répond par un NA qui contient sa MAC.", true],
      ["Le NS est envoyé à une adresse multicast Ethernet spéciale : la carte réseau peut filtrer la trame sans la passer au système d'exploitation.", true],
      ["Le NA est envoyé au groupe ff02::1, pour que tout le lien apprenne la MAC de l'appareil ciblé.", false, "Le NA va directement (unicast) à l'appareil qui a posé la question : diapo 91, PC-C répond à PC-A (2001:db8:acad:1::110, MAC 00-0A)."]
    ],
    ex: "Diapo 86 : NS et NA assurent la résolution d'adresse. Diapo 75 : grâce à la MAC multicast de nœud sollicité, chaque carte réseau trie seule les trames, sans déranger le système." }
]);
