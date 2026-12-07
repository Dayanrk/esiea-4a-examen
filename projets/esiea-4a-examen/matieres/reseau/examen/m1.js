/* Examen final · Monde 1 (chapitre 1 : rappels et couche transport) — 30 questions type examen.
   Format : en tête de /plateforme/jeu/examen.js. Contenu vérifié sur les diapos du prof. */
JEU.questions('m1', [
  /* ---------- Niveau 1 · Les enveloppes ---------- */
  { id: 'm1-01', niveau: 'm1-n1', source: 'diapo 9', type: 'multi',
    p: 'Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ['Le chiffrement et la compression des données relèvent de la couche Présentation.', true],
      ['Le chiffrement et la compression des données relèvent de la couche Session.', false, "La couche Session gère la communication de bout en bout et les sessions de communication ; la conversion, le chiffrement et la compression sont le rôle de la couche Présentation."],
      ['La détection et la correction des erreurs de transmission relèvent de la couche Liaison de données.', true],
      ['La détection et la correction des erreurs de transmission relèvent de la couche Physique.', false, "La couche Physique s'occupe de l'encodage du signal, du câblage et de la transmission binaire ; les erreurs de transmission des trames sont traitées par la couche Liaison de données."],
      ['Le routage, qui détermine le chemin le plus efficace pour les paquets, relève de la couche Transport.', false, "Le routage est le rôle de la couche Réseau ; la couche Transport assure la connexion de bout en bout, le contrôle de flux, la segmentation et le réassemblage."]
    ],
    ex: "Diapo 9 : Application (accès aux services réseau), Présentation (conversion, chiffrement, compression), Session (gestion des sessions), Transport (bout en bout, contrôle de flux, segmentation), Réseau (adresses IP, routage), Liaison de données (trames, adresses MAC, détection et correction des erreurs), Physique (signal, câblage, bits)." },

  { id: 'm1-02', niveau: 'm1-n1', source: 'diapo 8', type: 'unique',
    p: 'Dans le modèle TCP/IP classique à quatre couches, quelle couche regroupe les couches Liaison de données et Physique du modèle OSI ?',
    o: [
      ['Accès réseau', true],
      ['Internet', false, "La couche Internet correspond à la seule couche Réseau (3) du modèle OSI."],
      ['Transport', false, "La couche Transport de TCP/IP correspond à la seule couche 4 du modèle OSI."],
      ['Application', false, "La couche Application de TCP/IP regroupe les couches OSI 7, 6 et 5 (Application, Présentation, Session)."]
    ],
    ex: "Diapo 8 : TCP/IP à quatre couches = Application (OSI 7 à 5), Transport (4), Internet (3), Accès réseau (2 et 1). Certaines sources comptent cinq couches, en séparant l'accès réseau en Liaison de données et Physique." },

  { id: 'm1-03', niveau: 'm1-n1', source: 'diapo 13', type: 'multi',
    p: 'Quelles affirmations suivantes sur la trame Ethernet 802.3 sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ['La séquence de contrôle de trame (FCS) est un CRC de 4 octets qui permet de détecter les données corrompues.', true],
      ['La séquence de contrôle de trame (FCS) est un champ de 7 octets qui permet au récepteur de se synchroniser.', false, "C'est le rôle du préambule (7 octets de 0 et de 1 alternés), au début de la trame. La FCS, à la fin, est un CRC de 4 octets."],
      ["Une trame de moins de 64 octets est un fragment de collision : le récepteur l'abandonne.", true],
      ["Une trame de plus de 1518 octets est acceptée tant que son @MAC de destination est correcte.", false, "Au-delà de 1518 octets, c'est une trame jumbo (baby giant) : le récepteur l'abandonne, quelle que soit sa destination."],
      ["Le préambule est compté dans la taille d'une trame Ethernet.", false, "Le champ de préambule n'est pas inclus dans la taille d'une trame (64 à 1518 octets)."]
    ],
    ex: "Diapo 13 : préambule (7 octets, synchronisation), SFD (1 octet), @MAC de destination et source, Longueur/Type, données, FCS (CRC de 4 octets). Taille de 64 à 1518 octets, préambule non compté ; en dessous (fragment de collision) ou au-dessus (trame jumbo), la trame est abandonnée." },

  { id: 'm1-04', niveau: 'm1-n1', source: 'diapo 24', type: 'trou',
    p: "Complétez la phrase. Dans l'en-tête d'un paquet IPv4, le champ Protocole vaut [[6]] quand le paquet transporte un segment TCP et [[17]] quand il transporte un datagramme UDP ; le champ [[TTL]] est décrémenté par chaque routeur qui traite le paquet.",
    leurres: ['1', '80', 'Services différenciés (DS)'],
    ex: "Diapo 24 : Protocole = ICMP (1), TCP (6), UDP (17) ; il dit à quel protocole de la couche supérieure remettre le contenu. Le TTL (8 bits) est fixé par l'expéditeur et diminue de 1 à chaque routeur ; à 0, le paquet est rejeté. 80 est un numéro de port, pas un protocole ; le champ DS donne la priorité du paquet (diapo 23)." },

  /* ---------- Niveau 2 · Le switch apprend ---------- */
  { id: 'm1-05', niveau: 'm1-n2', source: 'diapos 11-19', type: 'multi',
    p: 'Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ['Un hub transmet chaque trame reçue à tous les appareils connectés, sans pouvoir en cibler ni en exclure.', true],
      ["Un hub transmet chaque trame reçue au seul appareil dont l'@MAC est la destination de la trame.", false, "Le hub ne lit aucune adresse : même les récepteurs non concernés reçoivent la trame."],
      ["Un switch construit sa table d'adresses MAC en examinant l'@MAC source des trames reçues.", true],
      ["Un switch construit sa table d'adresses MAC en examinant l'@MAC de destination des trames reçues.", false, "L'@MAC de destination sert à la phase de transfert (choisir le port de sortie) ; l'apprentissage se fait avec l'@MAC source."],
      ['Un switch est un dispositif de couche 3 qui prend ses décisions avec les adresses IP.', false, "Le switch est un dispositif intermédiaire de couche 2 : il utilise uniquement les adresses MAC."]
    ],
    ex: "Diapo 11 : le hub envoie la trame à tous les appareils, d'où un traitement inutile. Diapos 18-19 : le switch (couche 2) analyse d'abord l'@MAC source (apprentissage), puis l'@MAC de destination (transfert), grâce à sa table d'adresses MAC, aussi appelée table CAM." },

  { id: 'm1-06', niveau: 'm1-n2', source: 'diapos 19-20', type: 'assoc',
    p: "Un switch à 3 ports relie PC-A (aaaa.aaaa.aaaa) au port 1, PC-B (bbbb.bbbb.bbbb) au port 2 et PC-C (cccc.cccc.cccc) au port 3. Sa table d'adresses MAC est donnée ci-dessous. Associez chaque trame à ses ports de sortie (chaque trame est traitée avec cette table).",
    contexte: { entetes: ['@MAC', 'Port'], lignes: [['aaaa.aaaa.aaaa', '1'], ['cccc.cccc.cccc', '3']] },
    paires: [
      ['Trame entrée par le port 1, @MAC de destination cccc.cccc.cccc', 'port 3 seulement'],
      ['Trame entrée par le port 3, @MAC de destination bbbb.bbbb.bbbb', 'ports 1 et 2'],
      ['Trame entrée par le port 2, @MAC de destination FFFF.FFFF.FFFF', 'ports 1 et 3'],
      ['Trame entrée par le port 2, @MAC de destination aaaa.aaaa.aaaa', 'port 1 seulement']
    ],
    leurres: ['ports 1, 2 et 3', 'aucun : la trame est rejetée'],
    ex: "Diapo 19 : destination présente dans la table → le seul port indiqué ; destination absente de la table (ici bbbb.bbbb.bbbb) ou diffusion (FFFF.FFFF.FFFF) → tous les ports sauf le port d'entrée. Une trame ne repart jamais par son port d'arrivée." },

  { id: 'm1-07', niveau: 'm1-n2', source: 'diapo 19', type: 'trou',
    p: "Complétez la phrase. Quand l'@MAC source d'une trame n'existe pas dans sa table, le switch [[l'ajoute avec le numéro du port]] ; quand elle y existe déjà, il [[met à jour sa minuterie de rafraîchissement]].",
    leurres: ['envoie la trame à tous les ports sauf le port entrant', 'rejette la trame', 'efface la ligne'],
    ex: "Diapo 19, phase d'apprentissage : @MAC source absente → ajoutée à la table avec le numéro du port d'arrivée ; déjà présente → la minuterie de rafraîchissement de sa ligne est mise à jour. Envoyer à tous les ports sauf le port entrant, c'est la phase de transfert, pour une destination inconnue ou une diffusion." },

  /* ---------- Niveau 3 · Qui a cette IP ? ---------- */
  { id: 'm1-08', niveau: 'm1-n3', source: 'diapos 54-59', type: 'multi',
    p: 'Quelles affirmations suivantes sur ARP sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ['Dans une requête ARP, le champ @MAC cible vaut 0000.0000.0000.', true],
      ['Dans une requête ARP, le champ @MAC cible vaut FFFF.FFFF.FFFF.', false, "FFFF.FFFF.FFFF est l'@MAC de destination de la trame qui porte la requête ; dans la requête, l'@MAC cible, inconnue, vaut 0000.0000.0000."],
      ['La trame qui porte une requête ARP est envoyée en broadcast.', true],
      ['La trame qui porte une réponse ARP est envoyée en broadcast.', false, "La réponse part en unicast, vers l'@MAC du demandeur, que la requête lui a fait connaître."],
      ['Un routeur transmet les requêtes ARP reçues à ses autres interfaces.', false, "Un routeur ne transmet pas les diffusions aux autres interfaces : la requête reste sur le réseau local."]
    ],
    ex: "Diapos 54-55 : la requête ARP contient l'@IPv4 et l'@MAC du demandeur, l'@IPv4 cible et une @MAC cible inconnue (0000.0000.0000) ; elle voyage dans une trame vers FFFF.FFFF.FFFF. Seul le propriétaire de l'IP cible répond, en unicast (diapos 58-59)." },

  { id: 'm1-09', niveau: 'm1-n3', source: 'diapos 53-60', type: 'assoc',
    p: "PC-B (10.10.10.20, MAC bbbb.bbbb.bbbb) veut envoyer un paquet à 20.20.20.20, sur un autre réseau. Sa passerelle par défaut est le routeur R (10.10.10.1, MAC 00E0.B084.EC01). La table ARP de PC-B est vide. Associez chaque champ à sa valeur.",
    paires: [
      ['@IPv4 cible de la requête ARP de PC-B', '10.10.10.1'],
      ['@IPv4 source de la requête ARP de PC-B', '10.10.10.20'],
      ['@MAC source de la réponse ARP de R', '00E0.B084.EC01'],
      ['@MAC de destination de la trame qui porte la réponse de R', 'bbbb.bbbb.bbbb']
    ],
    leurres: ['20.20.20.20', '0000.0000.0000', 'FFFF.FFFF.FFFF'],
    ex: "Diapo 53 : pour une destination distante, le dispositif cherche l'@MAC de sa passerelle par défaut, pas celle du destinataire (une requête ARP, diffusée, ne traverse pas le routeur). Diapos 58-59 : R répond avec son IP et sa MAC en source, en unicast vers la MAC de PC-B." },

  { id: 'm1-10', niveau: 'm1-n3', source: 'diapo 56', type: 'unique',
    p: "PC-A veut envoyer un paquet à PC-C, sur le même réseau local. Sa table ARP ne contient aucune correspondance pour l'@IPv4 de PC-C. Que fait PC-A ?",
    o: [
      ['Il met le paquet en attente (mémoire tampon) et prépare une requête ARP', true],
      ['Il envoie le paquet dans une trame adressée à FFFF.FFFF.FFFF', false, "C'est la requête ARP, et non le paquet, qui part en diffusion ; le paquet attend la réponse."],
      ['Il envoie le paquet à sa passerelle par défaut', false, "PC-C est sur le réseau local : la passerelle ne sert que pour joindre un réseau distant."],
      ['Il abandonne le paquet', false, "Une @MAC inconnue n'est pas une erreur : ARP sert justement à la trouver."]
    ],
    ex: "Diapo 56 : table ARP sans correspondance, @MAC inconnue → le paquet est placé dans une mémoire tampon et le dispositif prépare une requête ARP. Une fois la réponse reçue, il complète sa table et envoie le paquet initialement prévu (diapo 60)." },

  /* ---------- Niveau 4 · Passer la frontière ---------- */
  { id: 'm1-11', niveau: 'm1-n4', source: 'diapos 47-49', type: 'multi',
    p: "PC-A envoie un paquet à PC-D, sur un autre réseau, à travers le routeur R1 (topologie du cours, adresses ci-dessous). La trame 1 va de PC-A à R1, la trame 2 de R1 à PC-D. Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.",
    contexte: { entetes: ['Appareil', '@IP', '@MAC'], lignes: [['PC-A', '10.10.10.10', '0001.C930.09B2'], ['R1, interface G0/0/0', '10.10.10.1', '00E0.B084.EC01'], ['R1, interface G0/0/1', '20.20.20.1', '00E0.B084.EC02'], ['PC-D', '20.20.20.20', '0060.3EC9.0D9D']] },
    o: [
      ["Dans la trame 1, l'@MAC de destination est 00E0.B084.EC01.", true],
      ["Dans la trame 1, l'@MAC de destination est 0060.3EC9.0D9D.", false, "Une trame ne sort pas de son réseau local : pour un réseau distant, elle est adressée à la passerelle par défaut, l'interface G0/0/0 de R1."],
      ["Dans la trame 2, l'@MAC source est 00E0.B084.EC02.", true],
      ["Dans la trame 2, l'@MAC source est 0001.C930.09B2.", false, "R1 encapsule le paquet dans une nouvelle trame : l'@MAC source est celle de son interface de sortie, G0/0/1."],
      ["Dans le paquet reçu par PC-D, l'@IP source est 20.20.20.1.", false, "Les adresses IP ne changent pas en route : la source reste PC-A, 10.10.10.10."]
    ],
    ex: "Diapos 47-48 : trame 1 = 0001.C930.09B2 → 00E0.B084.EC01 ; trame 2 = 00E0.B084.EC02 → 0060.3EC9.0D9D ; le paquet garde 10.10.10.10 → 20.20.20.20. Diapo 49 : les @MAC changent à chaque réseau traversé, les @IP restent celles de la source et du destinataire final." },

  { id: 'm1-12', niveau: 'm1-n4', source: 'diapo 43', type: 'unique',
    p: "Un routeur reçoit un paquet dont le réseau de destination ne correspond à aucune ligne de sa table de routage, et aucune passerelle de dernier recours n'est configurée. Que fait-il du paquet ?",
    o: [
      ["Il l'abandonne", true],
      ["Il l'envoie sur toutes ses interfaces, comme un switch face à une destination inconnue", false, "Un routeur ne diffuse pas un paquet sans route : sans correspondance ni passerelle de dernier recours, il l'abandonne."],
      ["Il le renvoie par l'interface sur laquelle il est arrivé", false, "Sans route correspondante, le routeur n'a aucune sortie à utiliser, pas même l'interface d'arrivée."],
      ["Il l'envoie par une de ses routes directement connectées", false, "Une route directement connectée ne sert qu'aux paquets destinés à ce réseau ; ici, aucune ligne ne correspond."]
    ],
    ex: "Diapo 43 : correspondance → le paquet part selon la table de routage, dans une nouvelle trame ; pas de correspondance → vers la passerelle de dernier recours si elle est configurée, sinon le paquet est abandonné. Le R1 du cours affiche « Gateway of last resort is not set » (diapo 41)." },

  { id: 'm1-13', niveau: 'm1-n4', source: 'diapos 35-39', type: 'trou',
    p: "Complétez la phrase. Pour tester sa pile de protocoles TCP/IP, un hôte s'envoie un paquet à lui-même avec la commande ping [[127.0.0.1]] ; sur un hôte Windows, la commande route print ou [[netstat -r]] affiche sa table de routage.",
    leurres: ['0.0.0.0', '10.10.10.1', 'netstat'],
    ex: "Diapo 35 : ping 127.0.0.1, l'adresse de bouclage (loopback), teste la pile TCP/IP. Diapo 39 : route print ou netstat -r affichent la table de routage de l'hôte, où 0.0.0.0 est la route par défaut vers la passerelle. netstat seul liste les connexions TCP actives (diapo 87)." },

  /* ---------- Niveau 5 · La poignée de main ---------- */
  { id: 'm1-14', niveau: 'm1-n5', source: 'diapos 72-74', type: 'multi',
    p: "Quelles affirmations suivantes sur l'en-tête TCP sont exactes ? Sélectionnez toutes les réponses correctes.",
    o: [
      ['Le numéro de séquence est un champ de 32 bits utilisé pour le réassemblage des données.', true],
      ['Le numéro de séquence est un champ de 16 bits utilisé pour le réassemblage des données.', false, "Les numéros de séquence et d'accusé de réception font 32 bits ; les ports, la fenêtre, la somme de contrôle et le champ Urgent font 16 bits."],
      ["La somme de contrôle (checksum) sert à vérifier les erreurs de l'en-tête et des données du segment.", true],
      ["La somme de contrôle (checksum) indique le prochain octet attendu de la source.", false, "C'est le rôle du numéro d'accusé de réception (32 bits)."],
      ["Le champ Longueur d'en-tête indique la longueur des données de l'application.", false, "Ce champ de 4 bits, appelé « offset de données », indique la longueur de l'en-tête du segment TCP."]
    ],
    ex: "Diapos 72-74 : port source et port de destination (16 bits chacun), numéro de séquence ou d'ordre (32), numéro d'accusé de réception (32), longueur d'en-tête (4), réservé (6), bits de contrôle (6), fenêtre (16), somme de contrôle (16), urgent (16)." },

  { id: 'm1-15', niveau: 'm1-n5', source: 'diapo 73', type: 'multi',
    p: 'Quelles affirmations suivantes sur les bits de contrôle TCP sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ["Le bit SYN sert à synchroniser les numéros de séquence lors de l'établissement de la connexion.", true],
      ["Le bit RST sert à fermer normalement la session quand l'expéditeur n'a plus de données à envoyer.", false, "C'est le rôle de FIN. RST réinitialise la connexion en cas d'erreur ou de dépassement de délai."],
      ["Le bit PSH demande d'envoyer les données immédiatement à l'autre côté, sans attendre d'autres données.", true],
      ['Le bit URG indique un accusé de réception.', false, "L'accusé de réception, c'est le bit ACK ; URG signale que le champ pointeur urgent est significatif."]
    ],
    ex: "Diapo 73 : six bits de contrôle. URG (pointeur urgent significatif), ACK (accusé de réception), PSH (envoyer tout de suite), RST (réinitialiser après une erreur ou un délai dépassé), SYN (synchroniser les numéros, ouverture), FIN (plus de données de l'expéditeur, fin de session)." },

  { id: 'm1-16', niveau: 'm1-n5', source: 'diapo 69', type: 'saisie',
    p: "Un client ouvre une connexion TCP : son segment SYN porte Seq = 4000. Le serveur répond par un segment SYN-ACK avec Seq = 9000. Quel numéro d'accusé de réception (Ack) le client écrit-il dans le troisième segment de la poignée de main ? Donnez uniquement un nombre.",
    reponses: ['9001'],
    ex: "Diapo 69 : ① SYN (Seq = x), ② SYN-ACK (Seq = y, Ack = x + 1), ③ ACK (Seq = x + 1, Ack = y + 1). Ici y = 9000, donc Ack = 9001, le prochain numéro attendu du serveur ; le Seq de ce troisième segment vaut 4001." },

  { id: 'm1-17', niveau: 'm1-n5', source: 'diapo 70', type: 'unique',
    p: "Le client n'a plus de données à envoyer : il envoie un segment FIN au serveur. D'après le cours, quelle est la suite de la fermeture ?",
    o: [
      ['Le serveur envoie ACK, puis FIN ; le client répond par ACK', true],
      ['Le serveur envoie FIN ; le client répond par ACK', false, "Il manque l'ACK par lequel le serveur accuse réception du FIN du client : chaque sens se ferme par FIN puis ACK."],
      ['Le serveur envoie ACK ; la connexion est alors fermée dans les deux sens', false, "Cet ACK ne ferme que la session du client vers le serveur ; le serveur doit encore fermer la sienne par un FIN, que le client acquitte."],
      ['Le serveur envoie RST pour confirmer la fin', false, "RST réinitialise la connexion en cas d'erreur ou de dépassement de délai ; il ne sert pas à une fin normale."]
    ],
    ex: "Diapo 70 : quatre échanges pour mettre fin aux deux sessions : ① FIN du client, ② ACK du serveur, ③ FIN du serveur, ④ ACK du client. La terminaison peut aussi être initiée par le serveur." },

  { id: 'm1-18', niveau: 'm1-n5', source: 'diapos 69-75', type: 'multi',
    p: 'Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ['Au premier temps de la poignée de main, le client envoie un segment SYN.', true],
      ['Au premier temps de la poignée de main, le client envoie un segment SYN-ACK.', false, "SYN-ACK est le deuxième temps : le serveur accuse réception (ACK) et demande à son tour l'établissement d'une session (SYN)."],
      ["La terminaison d'une connexion TCP peut être initiée par le client ou par le serveur.", true],
      ["La terminaison d'une connexion TCP ne peut être initiée que par le client.", false, "Diapo 70 : la terminaison peut être initiée par le client ou par le serveur."],
      ['Deux services peuvent partager le même port sur un même serveur.', false, "Chaque application serveur utilise un port unique : deux services ne peuvent pas partager le même port sur un même serveur. Un serveur peut en revanche avoir plusieurs ports ouverts à la fois."]
    ],
    ex: "Diapo 69 : SYN, SYN-ACK, ACK. Diapo 70 : quatre échanges pour fermer, à l'initiative du client ou du serveur. Diapo 75 : un port unique par application serveur, plusieurs ports ouverts simultanément, chacun associé à un service différent." },

  /* ---------- Niveau 6 · Colis perdu ! ---------- */
  { id: 'm1-19', niveau: 'm1-n6', source: 'diapo 79', type: 'saisie',
    p: "Sur Ethernet, la MTU IP vaut 1 500 octets. L'en-tête IPv4 fait 20 octets et l'en-tête TCP 20 octets. Quelle est la taille maximale des données d'un segment TCP (MSS, Maximum Segment Size), en octets ? Donnez uniquement un nombre.",
    reponses: ['1460'],
    ex: "Diapo 79 : MSS = 1 500 − 20 − 20 = 1 460 octets. L'en-tête Ethernet et la FCS sont hors de la MTU IP. Le récepteur annonce sa MSS pendant la poignée de main (diapo 78)." },

  { id: 'm1-20', niveau: 'm1-n6', source: 'diapo 78', type: 'saisie',
    p: "Pendant la poignée de main, B a annoncé une fenêtre de 10 000 octets. A envoie le segment de numéro de séquence 2 921 (1 460 octets), puis reçoit de B « ACK 4 381, fenêtre 10 000 ». Jusqu'à quel octet A peut-il maintenant envoyer sans attendre d'autre accusé ? Donnez uniquement un nombre.",
    reponses: ['14380', '14,380', '14.380'],
    ex: "Diapo 78 : la fenêtre repart du prochain octet attendu. B a reçu jusqu'à l'octet 4 380 (ACK 4 381) ; A peut donc envoyer jusqu'à 4 380 + 10 000 = 14 380 (« Send window 14,380 »)." },

  { id: 'm1-21', niveau: 'm1-n6', source: 'diapos 68-77', type: 'multi',
    p: 'Quelles affirmations suivantes sur la fiabilité de TCP sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ["Les segments d'un même message peuvent prendre des routes différentes et arriver dans le désordre.", true],
      ["TCP livre les segments à l'application dans l'ordre où ils arrivent.", false, "TCP remet d'abord les segments dans l'ordre d'origine grâce à leur numéro de séquence : la livraison est garantie et ordonnée."],
      ["Si l'accusé de réception d'un segment n'arrive pas dans le délai imparti, l'émetteur retransmet ce segment.", true],
      ["Si l'accusé de réception d'un segment n'arrive pas dans le délai imparti, l'émetteur abandonne ce segment.", false, "TCP garantit la livraison : un segment non acquitté à temps est retransmis."]
    ],
    ex: "Diapo 76 : les segments peuvent prendre des routes différentes ; TCP les réordonne avant de les livrer. Diapos 68 et 77 : chaque segment reçu est acquitté, et toute donnée non acquittée après un certain temps est retransmise." },

  { id: 'm1-22', niveau: 'm1-n6', source: 'diapo 77', type: 'assoc',
    p: "A envoie les segments 1 à 10 à B. Les segments 3 et 4 se perdent, tous les autres arrivent (exemple de la diapo 77). Associez chaque situation à ce qui se passe.",
    paires: [
      ['Accusé envoyé par B, sans SACK', 'ACK 3'],
      ['Segments renvoyés par A après avoir reçu « ACK 3 » seul', 'segments 3 à 10'],
      ['Segments renvoyés par A après avoir reçu « ACK 3, SACK 5-10 »', 'segments 3 et 4'],
      ['Accusé envoyé par B une fois les segments 1 à 10 tous reçus', 'ACK 11']
    ],
    leurres: ['ACK 5', 'ACK 10', 'segments 1 à 10'],
    ex: "Diapo 77 : l'ACK annonce le premier segment manquant (3), jamais au-delà d'un trou. Sans autre information, A renvoie tout à partir du 3 : les segments 5 à 10 arrivent en double (duplicate segments), puis B répond ACK 11. Avec « SACK 5-10 », A ne renvoie que 3 et 4." },

  { id: 'm1-23', niveau: 'm1-n6', source: 'diapo 80', type: 'unique',
    p: "A envoie les segments TCP 1 à 4 à B ; les segments 2 et 3 se perdent, et A ne reçoit pas les accusés qu'il attendait. Pour prévenir les encombrements (congestion avoidance), que fait A en plus de retransmettre ?",
    o: [
      ["Il réduit le nombre d'octets envoyés avant d'attendre un accusé de réception", true],
      ["Il augmente le nombre d'octets envoyés pour rattraper le retard", false, "Des pertes signalent souvent un réseau encombré : envoyer davantage aggraverait l'encombrement."],
      ['Il envoie un segment RST pour réinitialiser la connexion', false, "RST sert en cas d'erreur ou de dépassement de délai ; il n'aide pas le réseau à se désengorger."],
      ["Il augmente la taille maximale de ses segments (MSS)", false, "La MSS est annoncée par le récepteur pendant la poignée de main et limitée par la MTU ; elle ne sert pas à prévenir les encombrements."]
    ],
    ex: "Diapo 80 : « je ne reçois pas les accusés que j'attends de B, donc je réduis le nombre d'octets que j'envoie avant d'obtenir un accusé ». B a répondu par un accusé pour le segment 2, et A a renvoyé les segments 2 et 3." },

  { id: 'm1-24', niveau: 'm1-n6', source: 'diapos 78-79', type: 'trou',
    p: "Complétez la phrase. Pendant la poignée de main, B annonce à A une [[taille de fenêtre]] de 10 000 octets, le nombre d'octets qu'il peut accepter, et une [[MSS]] de 1 460 octets, la taille maximale des données d'un segment.",
    leurres: ['MTU', 'somme de contrôle', "longueur d'en-tête"],
    ex: "Diapo 78 : « Window size 10,000, MSS 1,460 », annoncés pendant la poignée de main. La fenêtre sert au contrôle de flux ; la MSS limite les données de chaque segment. La MTU (1 500 octets) est la taille maximale du paquet IP (diapo 79)." },

  /* ---------- Niveau 7 · TCP ou UDP ? ---------- */
  { id: 'm1-25', niveau: 'm1-n7', source: 'diapo 61', type: 'multi',
    p: "Le PC de l'étudiant (10.0.0.10) a deux onglets ouverts sur le serveur Moodle (20.0.0.20) ; le tableau donne les en-têtes des deux flux. Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.",
    contexte: { entetes: ['Flux', 'MAC dest.', 'MAC source', 'IP dest.', 'IP source', 'Port dest.', 'Port source'],
      lignes: [['Flux 1', 'BB:BB:BB:BB:BB:BB', 'AA:AA:AA:AA:AA:AA', '20.0.0.20', '10.0.0.10', '443', '50000'], ['Flux 2', 'BB:BB:BB:BB:BB:BB', 'AA:AA:AA:AA:AA:AA', '20.0.0.20', '10.0.0.10', '443', '60000']] },
    o: [
      ['Les deux flux se distinguent par leur port source.', true],
      ['Les deux flux se distinguent par leur port de destination.', false, "Les deux flux vont au port 443 : le même service HTTPS du serveur Moodle."],
      ["Le port de destination 443 permet de sélectionner l'application destinataire sur le serveur.", true],
      ['Les deux flux se distinguent par le nombre de bits de leurs adresses IP.', false, "Les deux flux ont les mêmes adresses IP, de 32 bits chacune : seule la couche transport les distingue."],
      ["Le port de destination permet de sélectionner l'@MAC du routeur.", false, "Un port désigne une application ; l'@MAC de destination d'une trame se trouve avec ARP, à la couche liaison."]
    ],
    ex: "Diapo 61 : même PC, même serveur, mêmes @MAC et mêmes @IP ; seul le port source change (50000 et 60000), attribué par le système du client à chaque conversation. Le port de destination (443) désigne le service sur le serveur : c'est la livraison de service à service." },

  { id: 'm1-26', niveau: 'm1-n7', source: 'diapos 72, 82 et 87', type: 'multi',
    p: 'Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ['Un en-tête TCP sans option ajoute 20 octets aux données.', true],
      ['Un en-tête TCP sans option ajoute 40 octets aux données.', false, "40 octets, c'est l'en-tête IPv4 (20) plus l'en-tête TCP (20), qu'on retire de la MTU pour obtenir la MSS ; l'en-tête TCP seul fait 20 octets (160 bits)."],
      ['Un en-tête UDP ajoute 20 octets aux données.', false, "L'en-tête UDP n'a que quatre champs de 16 bits : 8 octets."],
      ["L'utilitaire qui permet d'examiner les connexions TCP actives est netstat.", true],
      ["L'utilitaire qui permet d'examiner les connexions TCP actives est nslookup.", false, "nslookup interroge un serveur DNS (chapitre 2) ; c'est netstat qui liste les connexions TCP actives d'un hôte."]
    ],
    ex: "Diapo 72 : un segment TCP ajoute 20 octets (160 bits) d'en-tête. Diapo 82 : l'en-tête UDP fait 8 octets (ports source et destination, longueur, somme de contrôle). Diapo 87 : netstat est l'utilitaire qui vérifie les connexions TCP actives." },

  { id: 'm1-27', niveau: 'm1-n7', source: 'diapo 85', type: 'assoc',
    p: "Associez chaque application à son numéro de port, d'après le tableau du cours.",
    paires: [['SSH', '22'], ['Telnet', '23'], ['DNS', '53'], ['Client DHCP', '68'], ['HTTPS', '443']],
    leurres: ['21', '67', '80'],
    ex: "Diapo 85 : SSH 22 (TCP), Telnet 23 (TCP), DNS 53 (UDP, TCP), serveur DHCP 67 et client DHCP 68 (UDP), HTTP 80 (TCP), HTTPS 443 (TCP). Le port 21 est celui du serveur FTP (diapo 84)." },

  { id: 'm1-28', niveau: 'm1-n7', source: 'diapos 85-87', type: 'multi',
    p: 'Voici un extrait de la sortie de la commande netstat sur le PC du cours. Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.',
    code: 'C:\\> netstat\n\nConnexions actives\n\n  Proto  Adresse locale        Adresse distante      État\n  TCP    127.0.0.1:49702       I1203:49703           ESTABLISHED\n  TCP    192.168.1.11:49682    3.125.53.81:https     CLOSE_WAIT\n  TCP    192.168.1.11:49685    3.125.53.81:https     CLOSE_WAIT',
    o: [
      ['Le port local 49685 appartient aux ports dynamiques (éphémères).', true],
      ['Le port local 49685 appartient aux ports inscrits.', false, "Les ports inscrits vont de 1024 à 49151 ; 49685 est dans la plage 49152-65535 des ports dynamiques."],
      ['Dans la colonne Adresse distante, « https » désigne le port 443.', true],
      ['netstat affiche les adresses MAC des machines distantes.', false, "netstat affiche, pour chaque connexion, le protocole, les adresses IP et ports local et distant, et l'état ; les @MAC sont dans la table ARP."]
    ],
    ex: "Diapo 86 : ports réservés 0-1023, inscrits 1024-49151, dynamiques ou privés 49152-65535, attribués par le système du client. Diapo 85 : HTTPS = 443. Diapo 87 : netstat vérifie les connexions TCP actives ; une connexion inexpliquée est un risque de sécurité majeur." },

  { id: 'm1-29', niveau: 'm1-n7', source: 'diapo 83', type: 'unique',
    p: "D'après le schéma « TCP ou UDP ? » du cours, lequel de ces protocoles d'application utilise UDP ?",
    o: [
      ['TFTP', true],
      ['FTP', false, "FTP utilise TCP, comme SMTP, HTTP et SSH : un fichier doit arriver entier et dans l'ordre."],
      ['SSH', false, "SSH utilise TCP (port 22)."],
      ['SMTP', false, "SMTP (courrier électronique) utilise TCP : il exige que les données arrivent toutes."]
    ],
    ex: "Diapo 83 : au-dessus d'UDP, DNS, DHCP, SNMP, TFTP, VoIP et vidéoconférence (rapidité, faible surcharge) ; au-dessus de TCP, FTP, SMTP, HTTP et SSH (fiabilité, accusés, retransmission, ordre)." },

  { id: 'm1-30', niveau: 'm1-n7', source: 'diapos 81-83', type: 'trou',
    p: "Complétez la phrase. UDP est un protocole [[sans connexion]] ; le cours le compare à une lettre [[standard]] : plus rapide que TCP, mais sans garantie de réception.",
    leurres: ['orienté connexion', 'recommandée', 'fiable'],
    ex: "Diapo 81 : UDP est sans connexion (pas de poignée de main) et livre au meilleur effort, sans accusé de réception. Diapo 83 : TCP est comme une lettre recommandée (réception garantie, mais plus lent), UDP comme une lettre standard (« lettre ordinaire » sur la diapo 81)." }
]);
