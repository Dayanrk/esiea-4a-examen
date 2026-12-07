/* Examen final · Monde 3 (chapitre 3 : routage dynamique) — 15 questions type examen.
   Format : en tête de /plateforme/jeu/examen.js. Contenu vérifié sur les diapos du prof. */
(() => {
/* le réseau R1…R5 du cours (diapos 8 à 17) */
const R15 = { entetes: ['Liaison', 'Réseau', 'Coût'], lignes: [
  ['R1 – R2', '10.2.0.0/16', '20'], ['R1 – R3', '10.3.0.0/16', '5'], ['R1 – R4', '10.4.0.0/16', '20'],
  ['R3 – R4', '10.7.0.0/16', '10'], ['R2 – R5', '10.9.0.0/16', '10'], ['R4 – R5', '10.10.0.0/16', '10'],
  ['LAN de R2', '10.5.0.0/16', '2'], ['LAN de R3', '10.6.0.0/16', '2']] };
/* le graphe u…z de l'algorithme de Dijkstra (diapos 19 à 29) */
const UZ = { entetes: ['Liaison', 'Coût'], lignes: [
  ['u – v', '2'], ['u – w', '5'], ['u – x', '1'], ['v – w', '3'], ['v – x', '2'],
  ['w – x', '3'], ['x – y', '1'], ['w – y', '1'], ['w – z', '5'], ['y – z', '2']] };
/* le carré R1…R4 (diapos 32 à 37) */
const CARRE = { entetes: ['Liaison', 'Réseau', 'Type'], lignes: [
  ['R1 – R2', '10.0.12.0/30', 'GigabitEthernet'], ['R1 – R3', '10.0.13.0/30', 'GigabitEthernet'],
  ['R2 – R4', '10.0.24.0/30', 'GigabitEthernet'], ['R3 – R4', '10.0.34.0/30', 'FastEthernet (plus lente)'],
  ['R4 – LAN', '192.168.4.0/24', 'réseau de destination']] };

JEU.questions('m3', [
  /* ---------- Niveau 1 · Les voisins se parlent ---------- */
  { id: 'm3-01', niveau: 'm3-n1', source: 'diapos 3-4', type: 'multi',
    p: 'Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ["Une route statique doit être ajustée manuellement par l'administrateur en cas de modification de la topologie.", true],
      ["Une route statique s'adapte automatiquement lorsqu'une liaison tombe.", false, "C'est le routage dynamique qui trouve un nouveau meilleur chemin quand la topologie change ; une route statique ne change pas tant que l'administrateur ne la corrige pas."],
      ['Le routage statique est idéal pour les petits réseaux non redondants.', true],
      ['Le routage statique est idéal pour les grands réseaux redondants.', false, "Le cours dit l'inverse : il est idéal pour les petits réseaux non redondants (diapo 3)."]
    ],
    ex: "Routage statique : configuré et ajusté à la main, idéal pour les petits réseaux non redondants (diapo 3). Le routage dynamique découvre les réseaux distants, tient ses informations à jour, choisit le meilleur chemin et en trouve un nouveau quand la topologie change (diapo 4)." },

  { id: 'm3-02', niveau: 'm3-n1', source: 'diapos 5-6', type: 'multi',
    p: 'Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ["Dans l'approche traditionnelle par routeur, un algorithme de routage distribué s'exécute dans l'ensemble des routeurs du réseau.", true],
      ["Dans l'approche traditionnelle par routeur, un contrôleur distant calcule les tables de routage, puis les installe dans les routeurs.", false, "Le contrôleur distant (remote controller) appartient à l'approche SDN (diapo 6). Dans l'approche traditionnelle, chaque routeur exécute l'algorithme lui-même."],
      ['Dans une architecture SDN, les calculs du plan de contrôle sont logiquement centralisés.', true],
      ['Dans une architecture SDN, les routeurs interagissent directement entre eux pour calculer les chemins.', false, "C'est le contraire : en SDN, les routeurs n'interagissent pas entre eux pour calculer les chemins ; le contrôleur distant calcule pour eux."]
    ],
    ex: "Approche traditionnelle (diapo 5) : un algorithme de routage distribué tourne dans chaque routeur, qui calcule sa propre table. SDN, Software-Defined Networking (diapo 6) : un contrôleur distant calcule les tables et les installe dans les routeurs ; le plan de contrôle est logiquement centralisé." },

  { id: 'm3-03', niveau: 'm3-n1', source: 'diapo 12', type: 'trou',
    p: "Complétez la phrase. Chaque routeur utilise un protocole [[Hello]] pour détecter les voisins sur ses liaisons ; lorsque deux routeurs à état de liens apprennent qu'ils sont voisins, ils forment une [[contiguïté]].",
    leurres: ['SYN', 'inondation', 'LSDB'],
    ex: "Deuxième étape du routage à état de liens (diapo 12) : les paquets Hello détectent les voisins, et deux voisins forment une contiguïté (adjacency). Si un routeur cesse de recevoir les Hello d'un voisin, ce voisin est considéré comme injoignable." },

  { id: 'm3-04', niveau: 'm3-n1', source: 'diapos 13-14', type: 'multi',
    p: 'Quelles affirmations suivantes sur les paquets à état de liens (LSP) sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ['Un LSP doit être envoyé uniquement au démarrage initial du protocole de routage sur le routeur et à chaque modification de la topologie.', true],
      ['Un LSP est renvoyé à intervalles réguliers, même quand la topologie ne change pas.', false, "Le cours dit « uniquement » : au démarrage du protocole sur le routeur (un redémarrage, par exemple) et à chaque modification de la topologie (une liaison qui tombe, par exemple)."],
      ["Le LSP de R1 décrit l'état de ses liens directement connectés, par exemple : R3 ; réseau série point à point ; 10.3.0.0/16 ; coût 5.", true],
      ['Le LSP de R1 contient sa table de routage complète, avec les chemins vers tous les réseaux.', false, "Un LSP ne décrit que les liens directement connectés du routeur : pour R1, ses 4 liens (10.1, 10.2, 10.3 et 10.4.0.0/16) avec leur coût."],
      ["Les numéros de séquence et les informations sur l'obsolescence d'un LSP permettent à un routeur de déterminer s'il a déjà reçu ce LSP.", true]
    ],
    ex: "Étape 3 (diapo 13) : chaque routeur crée un LSP contenant l'état de chacun de ses liens directs. Étape 4 (diapo 14) : il le diffuse à tous ses voisins, seulement au démarrage et à chaque changement de topologie ; le numéro de séquence et l'obsolescence (aging) indiquent si le LSP est déjà reçu ou s'il apporte des informations plus récentes." },

  { id: 'm3-05', niveau: 'm3-n1', source: 'diapos 11-15', type: 'assoc',
    p: 'Associez chaque action à son rang dans le processus de routage à état de liens, selon le cours.',
    paires: [
      ['Chaque routeur prend connaissance de ses réseaux directement connectés', '1re étape'],
      ['Chaque routeur utilise un protocole Hello pour détecter les voisins sur ses liaisons', '2e étape'],
      ["Chaque routeur crée un LSP contenant l'état de chaque lien directement connecté", '3e étape'],
      ['Chaque routeur diffuse le LSP à tous ses voisins', '4e étape'],
      ['Chaque routeur utilise la LSDB pour créer une carte topologique complète et calcule le meilleur chemin vers chaque réseau', '5e étape (étape finale)']
    ],
    ex: "Ordre du cours : réseaux directement connectés (diapo 11) → Hello et contiguïtés (diapo 12) → création du LSP (diapo 13) → diffusion du LSP (diapo 14) → LSDB, carte complète de la topologie et calcul du meilleur chemin avec Dijkstra (diapo 15)." },

  { id: 'm3-06', niveau: 'm3-n1', source: 'diapo 16', type: 'unique',
    p: "Après l'inondation, les routeurs R1 à R5 du cours ont tous reçu les LSP des autres. Quelle affirmation est exacte ?",
    o: [
      ['Chaque routeur construit sa propre arborescence SPF, indépendamment des autres routeurs.', true],
      ['Tous les routeurs obtiennent la même arborescence SPF, puisque leurs LSDB sont identiques.', false, "La carte est la même, mais chaque routeur se place à la racine de son propre arbre : l'arbre de R1 et celui de R4 sont différents (diapos 9 et 16)."],
      ["Seul R1 calcule l'arborescence SPF, puis la transmet aux autres routeurs.", false, "Aucun routeur ne calcule pour les autres : chacun applique lui-même l'algorithme SPF à sa LSDB."],
      ['Chaque routeur ne garde dans sa LSDB que les LSP de ses voisins directs.', false, "Les LSP sont relayés dans tout le réseau : chaque routeur range dans sa LSDB les LSP de tous les routeurs, ce qui lui donne la carte complète."]
    ],
    ex: "Chaque routeur utilise la LSDB et l'algorithme SPF (Dijkstra) pour construire son arborescence SPF, indépendamment des autres routeurs (diapo 16). Ses meilleurs chemins entrent ensuite dans sa table de routage, avec les routes directement connectées et les routes statiques (diapo 17)." },

  { id: 'm3-07', niveau: 'm3-n1', source: 'diapo 8', type: 'saisie',
    p: "Réseau R1 à R5 du cours (liaisons et coûts ci-dessous). Un hôte du LAN de R2 veut joindre un hôte du LAN de R3. Comme dans le cours, le coût d'un chemin est la somme des coûts des liaisons traversées depuis R2, plus le coût du LAN de destination. Quel est le coût du plus court chemin ? Donnez uniquement un nombre.",
    contexte: R15,
    reponses: ['27'],
    ex: "Par R1 : de R2 à R1 (20) + de R1 à R3 (5) + LAN de R3 (2) = 27. Par R5 puis R4 : 10 + 10 + 10 + 2 = 32, plus cher. C'est l'exemple de la diapo 8 : chaque routeur détermine son propre coût vers chaque destination de la topologie." },

  /* ---------- Niveau 2 · Le plus court chemin (Dijkstra) ---------- */
  { id: 'm3-08', niveau: 'm3-n2', source: 'diapo 18', type: 'trou',
    p: "Complétez la phrase. Dans l'algorithme de Dijkstra, [[N']] désigne l'ensemble des nœuds dont le chemin de coût minimal depuis la source est définitivement connu, et [[p(v)]] le nœud prédécesseur de v sur le chemin allant de la source à v.",
    leurres: ['D(v)', 'c(x, y)', 'LSDB'],
    ex: "Notations de la diapo 18 : c(x, y) est le coût de la liaison entre x et y (∞ s'ils ne sont pas voisins directs), D(v) le coût actuel du chemin de la source à v, p(v) le prédécesseur de v sur ce chemin, N' l'ensemble des nœuds dont le chemin de coût minimal est définitivement connu." },

  { id: 'm3-09', niveau: 'm3-n2', source: 'diapos 19-21', type: 'saisie',
    p: "Graphe du cours (liaisons et coûts ci-dessous), source u. On applique l'algorithme de Dijkstra. Quelle est la valeur de D(w) à la fin de l'étape 1, quand N' = {u, x} ? Donnez uniquement un nombre.",
    contexte: UZ,
    reponses: ['4'],
    ex: "Initialisation : w est voisin de u, D(w) = c(u, w) = 5. Étape 1 : x (D = 1) entre dans N' ; w est voisin de x, donc D(w) = min(D(w), D(x) + c(x, w)) = min(5, 1 + 3) = 4, avec p(w) = x. D(w) baissera encore à 3 à l'étape 2, par y." },

  { id: 'm3-10', niveau: 'm3-n2', source: 'diapos 19-29', type: 'unique',
    p: "Graphe du cours (liaisons et coûts ci-dessous), source u. D'après le tableau du cours, dans quel ordre les nœuds entrent-ils dans N' ?",
    contexte: UZ,
    o: [
      ['u, x, y, v, w, z', true],
      ['u, v, x, w, y, z', false, "À l'état initial, D(x) = 1 est plus petit que D(v) = 2 : x entre dans N' juste après u."],
      ['u, x, y, w, v, z', false, "À l'étape 3, D(v) = 2 est plus petit que D(w) = 3 : v entre avant w."],
      ['u, x, y, v, z, w', false, "À l'étape 4, D(w) = 3 est plus petit que D(z) = 4 : w entre avant z."]
    ],
    ex: "À chaque étape, le nœud hors de N' de plus petit D entre dans N' : x (1), y (2), v (2), w (3), puis z (4) ; à l'étape 5, N' = UXYVWZ. À l'étape 2, v et y sont à égalité (D = 2) : le cours prend y, mais prendre v d'abord serait aussi juste, avec les mêmes coûts finaux." },

  { id: 'm3-11', niveau: 'm3-n2', source: 'diapos 19-29', type: 'multi',
    p: 'Graphe du cours (liaisons et coûts ci-dessous), source u. Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.',
    contexte: UZ,
    o: [
      ["À l'état initial, D(y) = ∞, car y n'est pas un voisin direct de u.", true],
      ["À l'état initial, D(y) = 2, par le chemin u → x → y.", false, "À l'initialisation, seuls les voisins directs de u ont un coût fini ; le chemin par x n'est découvert qu'à l'étape 1."],
      ['Le plus court chemin de u à w est u → x → y → w, de coût 3.', true],
      ['Dans la table de routage de u, la destination z a pour prochain saut y, son prédécesseur p(z).', false, "Le prochain saut est le premier nœud après u sur le chemin u → x → y → z : c'est x. Le prédécesseur p(z) = y est le dernier nœud avant z."],
      ['Dans la table de routage de u, la destination z a pour prochain saut x.', true]
    ],
    ex: "Résultat final (diapo 29) : v 2 – U, w 3 – Y, x 1 – U, y 2 – X, z 4 – Y. On lit un chemin en remontant les prédécesseurs (p(w) = y, p(y) = x, p(x) = u). La table de routage ne garde que le premier saut : w, y et z passent par x ; v et x sont des routes directes." },

  /* ---------- Niveau 3 · Quelle route croire ? ---------- */
  { id: 'm3-12', niveau: 'm3-n3', source: 'diapo 39', type: 'unique',
    p: "Quelle est la distance administrative d'une route directement connectée dans le tableau du cours ?",
    o: [
      ['90', false, "90 est la distance administrative d'EIGRP."],
      ['1', false, "1 est la distance administrative d'une route statique."],
      ['110', false, "110 est la distance administrative d'OSPF."],
      ['0', true]
    ],
    ex: "Tableau de la diapo 39 : route directement connectée 0, route statique 1, EIGRP 90, OSPF 110, RIP 120. Une distance administrative plus faible est préférée : aucune source ne bat une route directement connectée." },

  { id: 'm3-13', niveau: 'm3-n3', source: 'diapo 39', type: 'assoc',
    p: 'Associez chaque source de route à sa distance administrative, selon le tableau du cours.',
    paires: [['Route statique', '1'], ['EIGRP', '90'], ['OSPF', '110'], ['RIP', '120']],
    leurres: ['0', '30'],
    ex: "Tableau de la diapo 39 : route directement connectée 0, route statique 1, EIGRP 90, OSPF 110, RIP 120. 30 est la métrique OSPF de l'exemple de la diapo 38, pas une distance administrative." },

  { id: 'm3-14', niveau: 'm3-n3', source: 'diapos 31-37', type: 'multi',
    p: 'Réseau du cours (liaisons ci-dessous) : R1 peut joindre le LAN 192.168.4.0/24 de R4 par R2 (R1 → R2 → R4) ou par R3 (R1 → R3 → R4). Toutes les liaisons sont en GigabitEthernet, sauf R3–R4, plus lente. Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.',
    contexte: CARRE,
    o: [
      ['Avec RIP, la métrique est le nombre de sauts : les deux chemins comptent 2 sauts, les deux routes peuvent être installées et le trafic réparti entre elles.', true],
      ['Avec RIP, seule la route par R2 est installée, car la liaison R3–R4 est plus lente.', false, "RIP ne compte que les sauts : 2 de chaque côté, même si la liaison R3–R4 est plus lente (diapo 36). Les deux routes ont le même coût."],
      ['Avec OSPF, la métrique est un coût basé sur la bande passante cumulée : seule la route par R2 est installée.', true],
      ['Avec OSPF, les deux routes sont installées et le trafic est réparti entre elles, car elles comptent chacune 2 sauts.', false, "OSPF ne compte pas les sauts : la liaison lente R3–R4 donne au chemin par R3 un coût plus élevé, et le partage n'a lieu qu'à métrique égale (diapo 37)."],
      ["Avec EIGRP, la métrique serait le nombre de sauts, comme pour RIP.", false, "La métrique d'EIGRP combine bande passante, délai, charge et fiabilité (diapo 31)."]
    ],
    ex: "Métriques (diapo 31) : RIP compte les sauts, OSPF un coût basé sur la bande passante cumulée, EIGRP combine bande passante, délai, charge et fiabilité. Même protocole, même destination, même métrique : toutes les routes sont installées et le trafic est réparti (load balancing, diapos 34 et 36) ; sinon seule la meilleure est installée (diapo 37)." },

  { id: 'm3-15', niveau: 'm3-n3', source: 'diapos 35-39', type: 'multi',
    p: 'R1 apprend le réseau 192.168.4.0/24 à la fois par OSPF, avec une métrique de 30, et par EIGRP, avec une métrique de 33 280. Quelles affirmations suivantes sont exactes ? Sélectionnez toutes les réponses correctes.',
    o: [
      ["R1 installe la route EIGRP, car la distance administrative d'EIGRP (90) est plus faible que celle d'OSPF (110).", true],
      ['R1 installe la route OSPF, car sa métrique (30) est plus faible que 33 280.', false, "Les métriques de deux protocoles différents ne peuvent pas être directement comparées : c'est la distance administrative qui tranche."],
      ['Une distance administrative plus faible indique que la source de routage est considérée comme plus fiable par le routeur.', true],
      ['Une distance administrative plus élevée indique que la source de routage est considérée comme plus fiable par le routeur.', false, "C'est l'inverse : la plus faible est préférée, car elle désigne la source jugée la plus fiable (diapo 39)."],
      ['Dans une entrée de table de routage notée <code>[110/3]</code>, 110 est la métrique et 3 la distance administrative.', false, "C'est l'inverse : <code>[AD/métrique]</code>. 110 est la distance administrative d'OSPF et 3 la métrique du chemin (diapo 35)."]
    ],
    ex: "La métrique compare des routes apprises par le même protocole ; entre sources différentes, le routeur compare la distance administrative (AD) et garde la plus faible (diapos 38 et 39). EIGRP (90) bat donc OSPF (110), malgré sa métrique de 33 280." }
]);
})();
