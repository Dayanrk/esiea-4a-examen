/* Examen final · Monde 2 (chapitre 2 : couche application) — 30 questions type examen.
   Format : en tête de /plateforme/jeu/examen.js. Contenu vérifié sur les diapos du prof. */
JEU.questions('m2', [

  /* ---------- m2-n1 · Le guichet HTTP ---------- */
  { id: 'm2-01', niveau: 'm2-n1', source: 'diapos 8, 24 et 29', type: 'multi',
    p: 'Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ['HTTP utilise TCP : le client initie une connexion TCP vers le port 80 du serveur.', true],
      ['HTTP utilise UDP : la requête part sans établissement de connexion préalable.', false, "HTTP utilise TCP : le client crée une socket et ouvre la connexion vers le port 80 avant d'envoyer sa requête."],
      ["HTTP est « sans état » : le serveur ne conserve aucune information sur les demandes passées des clients.", true],
      ["La méthode GET sert à transmettre au serveur les données d'un formulaire.", false, "C'est le rôle de POST. GET sert à demander et obtenir des données depuis le serveur."],
      ["FTP identifie une session utilisateur indépendamment des couches inférieures : si l'adresse IP de l'utilisateur change, la session continue.", false, "C'est l'inverse : FTP s'appuie sur les informations des couches 3 et 4. Si l'adresse IP change pendant la session, l'utilisateur doit se reconnecter."]
    ],
    ex: "Diapo 24 : HTTP utilise TCP (connexion vers le port 80, messages HTTP, puis fermeture) et il est sans état. Diapo 29 : GET demande des données, POST en transmet. Diapo 8 : FTP n'a pas de mécanisme de session propre." },

  { id: 'm2-02', niveau: 'm2-n1', source: 'diapo 21', type: 'unique',
    p: "Dans le cours, <code>urn:isbn:0451450523</code> sert d'exemple. De quoi s'agit-il ?",
    o: [
      ["D'un URI : il identifie une ressource (un livre) sans dire où la trouver", true],
      ["D'une URL : il donne l'adresse de la ressource et le protocole pour y accéder", false, "L'exemple d'URL du cours est <code>https://example.com/livres/0451450523</code> : c'est lui qui donne l'adresse et le protocole d'accès."],
      ["D'un enregistrement DNS de type CNAME", false, "Un CNAME pointe un alias vers un nom de domaine canonique ; il n'y a ici aucun nom de domaine."],
      ["D'un en-tête HTTP qui identifie le navigateur", false, "Le navigateur est décrit par l'en-tête User-Agent, par exemple <code>User-Agent: Firefox/3.6.10</code>."]
    ],
    ex: "URI (Uniform Resource Identifier) : identifie une ressource. URL (Uniform Resource Locator) : spécifie l'adresse et le protocole d'accès." },

  { id: 'm2-03', niveau: 'm2-n1', source: 'diapo 22', type: 'trou',
    p: "Complétez la phrase. Pour l'URL <code>http://www.cisco.com/index.html</code>, le navigateur interprète <code>http</code> comme [[le protocole (schéma)]], <code>www.cisco.com</code> comme [[le nom du serveur]] et <code>index.html</code> comme [[le nom du fichier demandé]].",
    leurres: ['le numéro de port', 'la méthode HTTP', 'la version de HTTP'],
    ex: "Étape 1 du fonctionnement du Web (diapo 22) : le navigateur interprète les trois parties de l'URL. À l'étape 2, il demande à un serveur DNS l'adresse IP de www.cisco.com." },

  { id: 'm2-04', niveau: 'm2-n1', source: 'diapos 30-32', type: 'saisie',
    p: "Voici la réponse HTTP du cours, sans son corps. Le code HTML qui suit la ligne vide fait 2652 octets. Quel en-tête remplace ??? ? Donnez uniquement le nom de l'en-tête, sans les deux-points.",
    code: 'HTTP/1.1 200 OK\nDate: Sun, 26 Sep 2010 20:09:20 GMT\nServer: Apache/2.0.52 (CentOS)\nLast-Modified: Tue, 30 Oct 2007 17:00:02 GMT\nETag: "17dc6-a5c-bf716880"\nAccept-Ranges: bytes\n???: 2652\nKeep-Alive: timeout=10, max=100\nConnection: Keep-Alive\nContent-Type: text/html; charset=ISO-8859-1',
    reponses: ['Content-Length'],
    ex: "Content-Length indique la taille du corps du message, en octets (diapos 31-32). Ici la page HTML envoyée fait 2652 octets." },

  { id: 'm2-05', niveau: 'm2-n1', source: 'diapos 33-34', type: 'assoc',
    p: "Associez chaque situation au code de statut renvoyé par le serveur, d'après les exemples du cours.",
    paires: [
      ['Un navigateur demande index.html et le serveur renvoie la page correctement.', '200 OK'],
      ["Le site a déménagé définitivement de http://oldsite.com à http://newsite.com ; on demande l'ancienne adresse.", '301 Moved Permanently'],
      ["On demande http://example.com/missingpage.html, qui n'existe pas.", '404 Not Found'],
      ['Le client utilise HTTP/1.0 alors que seul HTTP/1.1 est accepté.', '505 HTTP Version Not Supported']
    ],
    leurres: ['304 Not Modified'],
    ex: "Le premier chiffre donne la famille (diapo 33) : 2xx succès, 3xx redirection (la nouvelle URI est dans l'en-tête Location), 4xx erreur côté client, 5xx erreur côté serveur." },

  { id: 'm2-06', niveau: 'm2-n1', source: 'diapos 27-29', type: 'multi',
    p: 'Voici la requête HTTP du cours. Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.',
    code: 'GET /index.html HTTP/1.1\nHost: www-net.cs.umass.edu\nUser-Agent: Firefox/3.6.10\nAccept: text/html,application/xhtml+xml\nAccept-Language: en-us,en;q=0.5\nAccept-Encoding: gzip,deflate\nAccept-Charset: ISO-8859-1,utf-8;q=0.7\nKeep-Alive: 115\nConnection: keep-alive\n(ligne vide)',
    o: [
      ['La ligne de requête contient la méthode GET, la ressource /index.html et la version HTTP/1.1.', true],
      ['Host indique le nom de domaine du serveur qui héberge la ressource demandée.', true],
      ['User-Agent indique le logiciel du serveur Web qui va répondre.', false, "User-Agent décrit le logiciel client, ici Firefox 3.6.10. Le logiciel serveur apparaît dans l'en-tête Server de la réponse."],
      ['Accept-Encoding: gzip,deflate indique les langues que le client préfère.', false, "Accept-Encoding donne les méthodes de compression acceptées. La langue préférée est dans Accept-Language."],
      ["La ligne vide finale peut être omise, puisque cette requête n'a pas de corps.", false, "La ligne vide sépare les en-têtes du corps : elle est obligatoire même si aucun corps n'est présent (diapo 28)."]
    ],
    ex: "Diapos 26-28 : la 1re ligne d'une requête donne la méthode, la ressource et la version ; puis un en-tête par ligne ; puis une ligne vide obligatoire ; puis un corps optionnel." },

  { id: 'm2-07', niveau: 'm2-n1', source: 'diapos 30-32', type: 'multi',
    p: "Voici le début d'une réponse HTTP du cours. Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.",
    code: 'HTTP/1.1 200 OK\nDate: Sun, 26 Sep 2010 20:09:20 GMT\nServer: Apache/2.0.52 (CentOS)\nLast-Modified: Tue, 30 Oct 2007 17:00:02 GMT\nETag: "17dc6-a5c-bf716880"',
    o: [
      ['La ligne de statut contient la version HTTP, le code de statut et une phrase descriptive (reason phrase).', true],
      ['Last-Modified donne la date de dernière modification de la ressource envoyée.', true],
      ['Date donne la date de dernière modification de la ressource envoyée.', false, "Date est la date et l'heure auxquelles le serveur a généré la réponse. La dernière modification est dans Last-Modified."],
      ['Server: Apache/2.0.52 (CentOS) décrit le navigateur du client.', false, "Server indique le logiciel serveur HTTP et sa version : Apache 2.0.52 sous CentOS."]
    ],
    ex: "Diapos 31-32 : ligne de statut = version, code, phrase. Date = moment de la réponse ; Server = logiciel serveur ; Last-Modified = dernière modification de la ressource ; ETag = identifiant de sa version, utile au cache." },

  { id: 'm2-08', niveau: 'm2-n1', source: 'diapo 25', type: 'unique',
    p: "Selon le cours, qu'apporte HTTPS par rapport à HTTP ?",
    o: [
      ["Le flux de données est chiffré avec TLS avant d'être transporté, et le site est authentifié ; le dialogue requête-réponse reste le même", true],
      ["Il remplace le dialogue requête-réponse de HTTP par un autre processus d'échange", false, "HTTPS utilise le même processus de demande client - réponse serveur que HTTP."],
      ["Il chiffre seulement les réponses du serveur ; les requêtes restent en clair", false, "Avec HTTPS, tout le flux de données est chiffré par TLS, requêtes comprises."],
      ["Il compresse les messages avec gzip, ce qui les rend illisibles en chemin", false, "gzip est une méthode de compression (en-tête Accept-Encoding), pas un chiffrement. HTTPS chiffre avec TLS (Transport Layer Security)."]
    ],
    ex: "Diapo 25 : en HTTP, requêtes et réponses circulent en texte clair et peuvent être interceptées et lues. HTTPS utilise l'authentification et le chiffrement TLS pour sécuriser les données pendant leur transfert." },

  /* ---------- m2-n2 · Mémoire du Web ---------- */
  { id: 'm2-09', niveau: 'm2-n2', source: 'diapo 36', type: 'multi',
    p: 'Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ["Set-Cookie est une ligne d'en-tête de la réponse HTTP : le serveur crée ou met à jour un cookie sur le navigateur.", true],
      ["Set-Cookie est une ligne d'en-tête de la requête HTTP : le navigateur renvoie son cookie au serveur.", false, "Dans la requête, le navigateur écrit Cookie. Set-Cookie va du serveur vers le navigateur, dans une réponse."],
      ["Le fichier cookie est stocké sur le système de l'utilisateur et géré par son navigateur.", true],
      ["Le fichier cookie est stocké dans la base de données du serveur, qui le renvoie au navigateur à chaque visite.", false, "Le fichier cookie est côté client. Côté serveur, le site garde une base de données des informations associées aux cookies."]
    ],
    ex: "Diapo 36, les quatre pièces d'un cookie : (1) Set-Cookie dans la réponse, (2) Cookie dans chaque requête suivante, (3) le fichier cookie chez l'utilisateur, géré par le navigateur, (4) la base de données côté serveur." },

  { id: 'm2-10', niveau: 'm2-n2', source: 'diapo 37', type: 'assoc',
    p: "Exemple du cours : ton fichier cookie contient déjà <code>ebay 8734</code>, et tu vas pour la première fois sur Amazon, qui t'attribue l'identifiant 1678. Associez chaque message à ce qu'il contient comme cookie.",
    paires: [
      ['Ta première requête vers Amazon', 'aucun cookie Amazon'],
      ["La réponse d'Amazon à cette première requête", 'Set-Cookie: 1678'],
      ['Ta requête vers Amazon une semaine plus tard', 'Cookie: 1678'],
      ['Ta requête suivante vers eBay', 'Cookie: 8734']
    ],
    leurres: ['Set-Cookie: 8734', 'Cookie: 1678 et 8734'],
    ex: "Diapo 37 : Amazon crée l'ID 1678 et une entrée dans sa base de données, puis l'envoie par Set-Cookie. Le navigateur le range dans son fichier cookie et le renvoie (Cookie: 1678) à chaque requête vers Amazon, même une semaine plus tard. Chaque site ne reçoit que ses propres cookies." },

  { id: 'm2-11', niveau: 'm2-n2', source: 'diapos 29 et 38-41', type: 'multi',
    p: "Exemple du cours : la page Sports de nytimes.com contient une publicité hébergée par AdX.com. Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.",
    o: [
      ["Le cookie posé par nytimes.com est un cookie « first party » (interne) : il vient du site que l'on a choisi de visiter.", true],
      ["Le cookie posé par AdX.com est aussi un cookie « first party », puisque la publicité s'affiche dans la page.", false, "AdX.com est un site que l'on n'a pas choisi de visiter : son cookie est un cookie « third party » (tiers)."],
      ["Dans la requête envoyée à AdX.com, l'en-tête Referer indique la page d'où part la requête : la rubrique Sports du New York Times.", true],
      ["nytimes.com apprend que l'utilisateur a visité socks.com, car il reçoit aussi le cookie 7493.", false, "nytimes.com ne reçoit que son propre cookie (1634). C'est AdX.com, présent sur les deux sites, qui relie les visites grâce au cookie 7493."]
    ],
    ex: "Diapos 40-41 : le cookie tiers d'AdX (7493) revient vers AdX sur chaque site qui affiche ses pubs ; AdX suit ainsi la navigation et cible ses publicités. Les diapos 40-42 écrivent « Referrer » ; l'en-tête HTTP s'écrit « Referer » (diapo 29)." },

  { id: 'm2-12', niveau: 'm2-n2', source: 'diapos 47-48', type: 'trou',
    p: "Complétez la phrase. Pour vérifier qu'une copie en cache est à jour, le cache envoie un GET conditionnel avec l'en-tête [[If-Modified-Since]] ; si l'objet n'a pas été modifié depuis cette date, le serveur répond [[304 Not Modified]], sans renvoyer l'objet.",
    leurres: ['Last-Modified', 'Set-Cookie', '200 OK', '301 Moved Permanently'],
    ex: "Diapos 47-48 : la copie d'un objet en cache peut être obsolète. Objet non modifié depuis la date : HTTP/1.0 304 Not Modified, sans données. Objet modifié après la date : HTTP/1.0 200 OK avec l'objet." },

  { id: 'm2-13', niveau: 'm2-n2', source: 'diapos 45-46', type: 'multi',
    p: 'Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ["Le cache Web agit comme un serveur vis-à-vis des clients et comme un client vis-à-vis du serveur d'origine.", true],
      ["Le cache Web agit comme un client vis-à-vis des clients et comme un serveur vis-à-vis du serveur d'origine.", false, "C'est l'inverse : les clients lui envoient leurs requêtes (il est leur serveur), et il demande les objets qu'il n'a pas au serveur d'origine (il est son client)."],
      ["Avec l'en-tête <code>Cache-Control: no-cache</code>, le serveur d'origine indique qu'un objet ne doit pas être mis en cache.", true],
      ["Le cache Web augmente le trafic sur le lien d'accès à Internet, puisqu'il garde des copies des objets.", false, "Il le réduit : un objet déjà en cache est servi sans repasser par le lien d'accès à Internet."]
    ],
    ex: "Diapos 45-46 : un cache Web, aussi appelé serveur proxy, répond aux requêtes HTTP au nom du serveur d'origine et garde sur son disque des copies des objets récemment demandés. Avantages : temps de réponse plus court, moins de trafic sur le lien d'accès, moins de charge pour le serveur d'origine. Règles : <code>Cache-Control: max-age=&lt;seconds&gt;</code> ou <code>no-cache</code>." },

  { id: 'm2-14', niveau: 'm2-n2', source: 'diapo 44', type: 'unique',
    p: "Parmi les délais qui composent la latence perçue par l'utilisateur, lequel correspond au temps pour envoyer tous les bits sur le lien ?",
    o: [
      ['Le délai de propagation', false, "C'est le temps de trajet des données, qui dépend de la distance."],
      ['Le délai de traitement', false, "C'est le temps pour traiter la requête."],
      ["Le délai de mise en file d'attente", false, "C'est l'attente quand le réseau est chargé."],
      ['Le délai de transmission', true]
    ],
    ex: "Diapo 44 : traitement + propagation + mise en file d'attente + transmission donnent un temps de réponse total élevé : la page met du temps à s'afficher." },

  { id: 'm2-15', niveau: 'm2-n2', source: 'diapo 43', type: 'unique',
    p: "D'après le RGPD, tel que le présente le cours, quand un site peut-il activer les cookies qui ne sont pas strictement nécessaires à son fonctionnement ?",
    o: [
      ["Seulement après le consentement explicite de l'utilisateur", true],
      ["Dès la première visite, sans rien demander à l'utilisateur", false, "Les cookies non strictement nécessaires ne peuvent être activés qu'après un consentement explicite."],
      ["Jamais : le RGPD interdit tous les cookies", false, "Les cookies strictement nécessaires au fonctionnement du site restent permis ; les autres demandent un consentement explicite."],
      ["Seulement si l'adresse IP de l'utilisateur ne change pas", false, "Le RGPD ne pose pas cette condition. Il exige le consentement explicite de l'utilisateur."]
    ],
    ex: "Diapo 43 (RGPD, considérant 30, mai 2018) : adresses IP et identifiants de cookies peuvent servir à créer des profils et à identifier des personnes. Un cookie qui identifie une personne est une donnée personnelle ; les cookies non strictement nécessaires ne sont activés qu'après un consentement explicite." },

  /* ---------- m2-n3 · La chasse à l'adresse ---------- */
  { id: 'm2-16', niveau: 'm2-n3', source: 'diapos 85-86', type: 'assoc',
    p: 'Analysez les enregistrements DNS du tableau. Ne déduisez aucun enregistrement supplémentaire. Associez chaque question à la valeur correspondante.',
    contexte: { entetes: ['Nom / Name', 'Type', 'Valeur / Value'], lignes: [
      ['site5.example', 'A', '192.0.2.45'],
      ['site5.example', 'AAAA', '2001:0db8:0000:0000:0000:0000:0000:0045'],
      ['www.site5.example', 'CNAME', 'site5.example'],
      ['site5.example', 'MX', 'mail.site5.example'],
      ['site5.example', 'NS', 'ns1.site5.example']
    ] },
    paires: [
      ['Quelle adresse IPv4 correspond au domaine principal ?', '192.0.2.45'],
      ['Quelle adresse IPv6 correspond au domaine principal ?', '2001:0db8:0000:0000:0000:0000:0000:0045'],
      ['Quel nom canonique correspond à www.site5.example ?', 'site5.example'],
      ['Quel serveur reçoit le courrier du domaine ?', 'mail.site5.example'],
      ['Quel serveur de noms est annoncé pour le domaine ?', 'ns1.site5.example']
    ],
    leurres: ['www.site5.example'],
    ex: "Diapos 85-86 : A associe un domaine à une adresse IPv4, AAAA à une adresse IPv6 ; CNAME pointe un alias vers le nom canonique ; MX dirige les e-mails vers les serveurs de messagerie ; NS donne les serveurs DNS faisant autorité." },

  { id: 'm2-17', niveau: 'm2-n3', source: 'diapos 89-94', type: 'multi',
    p: 'Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ["ANCOUNT donne le nombre d'entrées de la section Réponse.", true],
      ["ANCOUNT donne le nombre d'entrées de la section Question.", false, "Celle-là, c'est QDCOUNT. ANCOUNT compte la section Réponse, NSCOUNT la section Autorité, ARCOUNT la section Additionnel."],
      ["Le champ Id, sur 16 bits, est recopié dans la réponse, ce qui permet d'identifier le datagramme de retour.", true],
      ['Le bit QR vaut 1 dans une requête et 0 dans une réponse.', false, "C'est l'inverse : QR = 0 pour une requête, 1 pour une réponse (Flags 0x0100 dans la requête capturée, 0x8180 dans la réponse)."]
    ],
    ex: "Diapos 92-94 : l'en-tête DNS contient l'Id (16 bits), les drapeaux (QR, Opcode, AA, TC, RD, RA, Z, Rcode) et quatre compteurs de 16 bits : QDCOUNT, ANCOUNT, NSCOUNT, ARCOUNT." },

  { id: 'm2-18', niveau: 'm2-n3', source: 'diapo 59', type: 'unique',
    p: "D'après le cours, comment un PC connaît-il l'adresse de son résolveur DNS (FHDNS, First Hop DNS) ?",
    o: [
      ["Elle est configurée statiquement (à la main) ou obtenue dynamiquement auprès d'un serveur DHCP", true],
      ["Il la demande au serveur DNS racine à chaque démarrage", false, "C'est le résolveur qui connaît les adresses IP des serveurs racines, pas le PC."],
      ["Il la lit dans l'enregistrement MX de son domaine", false, "Un enregistrement MX désigne les serveurs de messagerie d'un domaine, pas le résolveur."],
      ["Le serveur Web la lui donne dans l'en-tête Host", false, "Host est un en-tête de requête HTTP, écrit par le client, qui nomme le serveur visé."]
    ],
    ex: "Diapo 59 : le FHDNS (DNS Resolver) est l'interface entre le PC et le système DNS. Son adresse est configurée statiquement ou obtenue par DHCP ; il est partagé par plusieurs utilisateurs et connaît les adresses IP des serveurs racines." },

  { id: 'm2-19', niveau: 'm2-n3', source: 'diapo 93', type: 'saisie',
    p: "Un serveur DNS répond que le nom demandé n'existe pas. Quelle valeur prend le champ Rcode de sa réponse ? Donnez uniquement un nombre.",
    reponses: ['3'],
    ex: "Diapo 93 : Rcode (4 bits) : 0 pas d'erreur, 1 erreur de format dans la requête, 2 problème sur serveur, 3 le nom n'existe pas, 4 non implémenté, 5 refus, 6-15 réservés." },

  { id: 'm2-20', niveau: 'm2-n3', source: 'diapos 55 et 83', type: 'multi',
    p: 'Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ["En requête récursive, le résolveur DNS prend la responsabilité d'obtenir la résolution finale : la charge lui incombe.", true],
      ["En requête itérative, le client DNS reçoit les réponses de référence puis la réponse définitive : la charge lui incombe.", true],
      ["En requête itérative, le résolveur fait toute la tournée et le client ne reçoit que la réponse définitive.", false, "Cela décrit le mode récursif. En itératif, le client DNS envoie lui-même chaque requête suivante, en fonction des réponses de référence."],
      ["Le serveur racine connaît l'adresse IP de chaque site Web : il donne toujours une réponse définitive.", false, "Un serveur supérieur ne sait atteindre directement que les serveurs juste en dessous de lui : la racine renvoie une réponse de référence vers un TLD (par exemple .com)."]
    ],
    ex: "Diapo 83 : en récursif, la charge incombe au résolveur et le client reçoit une réponse définitive (résolution ou message d'erreur) ; en itératif, la charge incombe au client, qui reçoit les réponses de référence et la réponse définitive. Diapo 55 : relation parent-enfant entre les serveurs DNS." },

  { id: 'm2-21', niveau: 'm2-n3', source: 'diapo 57', type: 'trou',
    p: "Complétez la phrase. Dans le nom <code>www.customer.support.microsoft.com.</code>, le « . » final représente [[le serveur DNS racine]], <code>.com</code> est [[le serveur de premier niveau (TLD)]] et <code>customer</code> est [[le serveur qui héberge le site Web]].",
    leurres: ['le résolveur (FHDNS)', 'le serveur DHCP', 'un cache Web (proxy)'],
    ex: "Diapo 57 : un nom de site est une séquence de serveurs de l'arbre DNS, dans l'ordre inverse : la racine « . », le TLD .com, puis les serveurs DNS .microsoft et .support ; customer est le nom du serveur Web, ce n'est pas un serveur DNS." },

  { id: 'm2-22', niveau: 'm2-n3', source: 'diapos 84-85', type: 'multi',
    p: 'Quelles affirmations suivantes sur les enregistrements de ressources (RR) sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ["Le TTL d'un RR, codé sur 32 bits, indique en secondes combien de temps l'information peut rester valable dans un cache.", true],
      ["Le TTL d'un RR indique le nombre de serveurs DNS que la requête peut encore traverser.", false, "Le TTL d'un RR est une durée de vie en secondes, utilisée par les solveurs de noms qui gardent les RR en cache (diapo 84)."],
      ["La seule classe d'enregistrement usuellement employée est la classe Internet (IN).", true],
      ['Un enregistrement CNAME peut pointer un alias directement vers une adresse IP.', false, "Un CNAME pointe un alias vers un autre nom de domaine (le nom canonique), jamais vers une adresse IP : www.esiea.fr → esiea.fr."]
    ],
    ex: "Diapo 84 : un RR contient le nom du domaine, le type (16 bits), la classe (16 bits), le TTL (32 bits, en secondes), la longueur (16 bits) et les données, qui dépendent du type." },

  { id: 'm2-23', niveau: 'm2-n3', source: 'diapos 83 et 87-88', type: 'multi',
    p: 'Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ["Sous Windows, <code>ipconfig /displaydns</code> affiche les entrées DNS mises en cache par le PC.", true],
      ["Avec nslookup, une requête inverse (<code>set type=ptr</code>) renvoie le nom d'hôte associé à une adresse IP connue.", true],
      ["Une requête inverse renvoie l'adresse IP associée à un nom d'hôte connu.", false, "C'est la requête directe (un nom → ses adresses). La requête inverse part d'une adresse IP connue pour obtenir le nom d'hôte, par exemple pour savoir avec qui on échange."],
      ["Sous Windows, le cours donne <code>ipconfig /displaydns</code> pour connaître l'adresse IP de son serveur DNS.", false, "Pour l'adresse du serveur DNS, le cours donne <code>ipconfig /all</code> sous Windows et <code>grep \"nameserver\" /etc/resolv.conf</code> sous Kali Linux."]
    ],
    ex: "Diapo 83 : le client DNS de Windows garde en mémoire les noms déjà résolus (ipconfig /displaydns). Diapos 87-88 : nslookup interroge à la main le serveur DNS configuré, en l'affichant d'abord ; la requête inverse va de l'adresse IP au nom." },

  { id: 'm2-24', niveau: 'm2-n3', source: 'diapos 53-55', type: 'unique',
    p: 'Selon le cours, qui gère les serveurs DNS racines et les serveurs de premier niveau (TLD) ?',
    o: [
      ["L'autorité centrale, l'IANA (Internet Assigned Numbers Authority)", true],
      ["Chaque entreprise propriétaire d'un domaine, par exemple Microsoft", false, "Microsoft gère ses propres serveurs DNS, qui font autorité sur son domaine. La racine et les TLD relèvent de l'autorité centrale."],
      ["Le résolveur DNS (FHDNS) de chaque fournisseur d'accès", false, "Le résolveur est l'interface entre le client et le système DNS : il interroge la racine, il ne la gère pas."],
      ["Les serveurs DHCP, qui distribuent les adresses des serveurs DNS", false, "Un serveur DHCP peut donner au PC l'adresse de son résolveur, mais il ne gère aucun serveur DNS."]
    ],
    ex: "Diapos 53-55 : la racine (13 serveurs racines) et les TLD sont gérés par l'autorité centrale (IANA) ; les serveurs DNS faisant autorité sont gérés par eux-mêmes. Un serveur ne sait atteindre directement que les serveurs juste en dessous de lui." },

  /* ---------- m2-n4 · Les prises ---------- */
  { id: 'm2-25', niveau: 'm2-n4', source: 'diapos 99-102', type: 'multi',
    p: 'Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ["L'interface entre la couche application et la couche transport utilise l'abstraction socket.", true],
      ["L'interface entre la couche application et la couche transport utilise l'abstraction LSDB.", false, "La LSDB (base de données d'état de liens) appartient au routage (chapitre 3). L'API entre application et transport s'appelle socket."],
      ['Une socket est identifiée par une adresse IP et un numéro de port, par exemple (192.168.1.10, 8080).', true],
      ['Une socket est identifiée par une adresse MAC et un numéro de port.', false, "Ce sont l'adresse IP, qui identifie l'hôte, et le numéro de port, qui identifie le service ou le processus sur cet hôte (diapo 102)."]
    ],
    ex: "Diapos 99-102 : la socket est la porte de communication entre le programme (couche application, espace utilisateur) et la couche transport (système d'exploitation). Deux sockets dans toute communication. Adresse d'un endpoint = (adresse IP, numéro de port)." },

  { id: 'm2-26', niveau: 'm2-n4', source: 'diapos 105-106', type: 'saisie',
    p: "Le client de l'application de conversion en majuscules utilise UDP. Quelle constante remplace ??? ? Donnez uniquement son nom.",
    code: "from socket import *\nserverName = 'hostname'\nserverPort = 12000\nclientSocket = socket(AF_INET, ???)",
    reponses: ['SOCK_DGRAM'],
    ex: "SOCK_DGRAM : des datagrammes, sans connexion, donc UDP (diapos 105-106). En TCP, on écrit SOCK_STREAM (diapo 110). AF_INET désigne IPv4." },

  { id: 'm2-27', niveau: 'm2-n4', source: 'diapo 111', type: 'saisie',
    p: "Le serveur TCP attend un client. Il doit obtenir la socket de connexion de ce client et son adresse. Quelle méthode remplace ??? ? Donnez uniquement le nom de la méthode, sans parenthèses.",
    code: "serverSocket.listen(1)\nprint('The server is ready to receive')\nwhile True:\n    connectionSocket, addr = serverSocket.???()\n    sentence = connectionSocket.recv(1024).decode()",
    reponses: ['accept'],
    ex: "Diapo 111 : accept() bloque jusqu'à ce qu'un client se connecte ; le système crée alors une socket de connexion (connectionSocket) pour ce client et renvoie aussi son adresse (addr). La socket d'écoute serverSocket reste ouverte pour les clients suivants." },

  { id: 'm2-28', niveau: 'm2-n4', source: 'diapos 106-111', type: 'assoc',
    p: "Associez chaque action du programme de conversion en majuscules à la méthode Python du cours qui la réalise.",
    paires: [
      ['Client UDP : envoyer un datagramme en précisant le nom et le port du serveur', 'sendto()'],
      ["Serveur UDP : lire un datagramme et l'adresse de son expéditeur", 'recvfrom()'],
      ['Client TCP : établir la connexion avec le serveur', 'connect()'],
      ['Serveur : associer sa socket au port 12000', 'bind()']
    ],
    leurres: ['send()', 'listen()', 'close()'],
    ex: "UDP : sendto() porte l'adresse du destinataire à chaque envoi, recvfrom() renvoie le message et l'adresse de l'expéditeur (diapos 106-107). TCP : connect() établit la connexion (diapo 110). Côté serveur, bind() associe la socket au port 12000, puis en TCP listen() la met en écoute (diapos 107 et 111)." },

  { id: 'm2-29', niveau: 'm2-n4', source: 'diapos 108 et 111', type: 'trou',
    p: "Complétez la phrase. En TCP, le serveur reçoit les demandes de connexion sur sa [[socket d'accueil (welcoming socket)]] ; pour chaque client accepté, il crée une [[socket de connexion (connection socket)]], par laquelle passent les octets échangés avec ce client.",
    leurres: ['socket client (client socket)', 'socket UDP (SOCK_DGRAM)'],
    ex: "Diapo 108 : la poignée de main en trois temps (three-way handshake) vise la welcoming socket ; les octets passent ensuite entre la client socket et la connection socket. Diapo 111 : la socket d'écoute reste ouverte ; connectionSocket est fermée après chaque client." },

  { id: 'm2-30', niveau: 'm2-n4', source: 'diapos 104, 106 et 110', type: 'multi',
    p: "Quelles affirmations suivantes sur l'application de conversion en majuscules sont exactes ? Sélectionnez toutes les réponses correctes.",
    o: [
      ["En UDP, le client doit inclure l'adresse IP et le numéro de port du serveur dans ses envois, car il n'existe aucune connexion.", true],
      ["En TCP, send() n'a pas besoin de l'adresse du destinataire, car la connexion est déjà établie.", true],
      ["En UDP, le serveur connaît l'adresse du client dès l'appel à bind(), avant même de recevoir un datagramme.", false, "bind() associe seulement la socket du serveur au port 12000. Le serveur extrait l'adresse IP et le port du client du datagramme reçu, avec recvfrom()."],
      ["Dans sendto(), le client doit donner l'adresse IP du serveur : un nom comme 'hostname' n'est pas accepté.", false, "On peut donner le nom du serveur : la conversion du nom en adresse IP se fait automatiquement dans sendto(), par une requête DNS (remarque de la diapo 106)."]
    ],
    ex: "Diapo 104 : avec UDP, aucune connexion ni négociation préalable ; le client inclut l'adresse IP et le port du serveur, le serveur extrait ceux du client. Diapo 110 : en TCP, send() se passe d'adresse, la connexion étant établie." }
]);
