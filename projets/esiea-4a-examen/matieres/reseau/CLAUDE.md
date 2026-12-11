# Matière : Réseaux Informatiques 2 (page de cours)

Règles propres à la matière. Elles complètent `esiea-4a-examen/CLAUDE.md` et `campus/CLAUDE.md`.

- **Cours** : Réseaux Informatiques 2 (INF4032, 4A, Youssef Fakih).
- **Format** (Dayan, 2026-12-11) : **une seule page de lecture**, pas un jeu. « Le jeu était trop superficiel par
  rapport à mon examen. » Tout le cours, en détail, concret, avec beaucoup d'intuition, sans blabla et **sans rien
  d'interactif** : Dayan lit la page et doit y trouver l'intégralité du cours. L'ancien jeu (Mission Réseau, 18 niveaux,
  examen de 100 questions) est dans `~/.Trash/reseau-jeu-2026-12-11`.
- **Fichiers** : `index.html` (la page, autonome : CSS et schémas SVG dedans, aucune dépendance à `/plateforme`),
  `matiere.js` (seulement la carte de l'accueil des matières, `format: 'page'`).
- **Source** : les 4 PDF du cours (`~/Downloads/Chapitre 1 … 4 - *.pdf`, deux diapos par page ; beaucoup de diapos
  sont des images, à lire en image). Exemples, adresses et chiffres du prof. Les étudiants n'ont pas les diapos :
  jamais de renvoi « voir diapo N ».
- **Structure de la page** : une section par chapitre (`#ch1` … `#ch4`), des sous-parties `h3` avec ancre (sommaire
  fixe à gauche), puis `#fiche` (nombres et pièges). Encadrés : `.def` définition, `.intu` intuition, `.ex` exemple
  calculé, `.piege` piège d'examen, `.ret` à retenir. En-têtes de protocole en grille `.hdr`, trames en `.strip`.
- **Exercices de programmation du cours** (chat TCP du chapitre 2, Dijkstra du chapitre 3) : ce sont ceux de Dayan,
  la page les énonce sans les coder. Les exercices papier (sous-réseaux, compression IPv6, tables R1–R5) sont corrigés.
- **Erreurs des diapos**, signalées dans la page (en petit, sans citer la diapo) : seuil type/longueur Ethernet écrit
  « < 1518 » (norme ≤ 1500) ; champ Longueur UDP = datagramme entier, pas l'en-tête ; ports 1099/1100 hors plage
  dynamique ; cookie AdX « NY Times arts, 2/15/22 » au lieu de 2/17/22 ; DNS : 2e bit de Z appelé « AA » (c'est AD) ;
  tableau Dijkstra titré « D(V) – P(W) » au lieu de D(W) ; NAT statique entrant : c'est l'IP destination qui est
  remplacée, pas la source ; ULA « fc00::/10 » (c'est fc00::/7) ; LLA « 7g8h » (pas hexadécimal) ; capture ipconfig
  avec « fc99 » non inversé (EUI-64 donne fe99) ; ND : « ::1120 » au lieu de ::120 et « adresse IPv4 » au lieu d'IPv6.
- **Ajouté hors diapos** (pour comprendre) : calcul 64/1518 d'une trame, méthode du « bloc » pour les sous-réseaux,
  états TCP avec numéros d'exemple (100/300), forme ff02::1:ffXX:XXXX d'une adresse de nœud sollicité.
- Adresse : `http://localhost:8001/projets/esiea-4a-examen/matieres/reseau/`.
