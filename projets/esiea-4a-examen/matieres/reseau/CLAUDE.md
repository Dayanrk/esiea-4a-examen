# Matière : Réseau (Mission Réseau)

Règles propres à la matière. Elles complètent `esiea-4a-examen/CLAUDE.md` (règles de tous les niveaux) et `campus/CLAUDE.md`.

- **Cours** : Réseaux Informatiques 2 (INF4032, 4A, Youssef Fakih).
- **Source** : les 4 PDF du cours (`~/Downloads/Chapitre 1 … 4 - *.pdf`, deux diapos par page). Exemples, adresses et
  chiffres du prof, vérifiés diapo par diapo.
- **Fichiers** : `index.html`, `matiere.js` (4 mondes, clé de sauvegarde `mission-reseau-v1`), un fichier par monde dans
  `mondes/` : `monde1.js` (niveaux 1 à 4), `monde1-transport.js` (5 à 7), `monde2.js`, `monde3.js`, `monde4.js`.
  Un monde ajoute ses styles avec `JEU.css(...)`.
- **Examen final** (2026-12-07) : `examen/m1.js` … `m4.js`, 100 questions au format de l'examen réel (Moodle) :
  30 (chap. 1), 30 (chap. 2), 15 (chap. 3), 25 (chap. 4). Île « Examen final » après le monde 4 ; `#examen-blanc`,
  `#examen-m1` …, `#examen-erreurs`. Chaque question : sa diapo et le niveau qui enseigne la notion. Vérifier :
  `node plateforme/jeu/_examen-verif.js projets/esiea-4a-examen/matieres/reseau` (depuis `campus`).
- Adresse : `http://localhost:8001/projets/esiea-4a-examen/matieres/reseau/` ; un niveau : `#m2-n3` (monde 2, niveau 3).
- **État du format** (2026-12-06) : toutes les étapes à question ont un **cours interactif** (`cours`, voir
  `esiea-4a-examen/CLAUDE.md`) : 2 à 4 écrans où Dayan agit, carnet à droite, diapo citée. Le texte de la question
  commence par « Retour à la mission : … ». Une nouvelle question doit arriver avec son cours.
- **Exemples d'entraînement inventés** (le cours montre la règle sur un cas, la question l'applique à celui du prof) :
  m1-n2 `dddd.dddd.dddd` ; m1-n4 destinations 192.168.10.5, 10.1.1.10, 8.8.8.8 ; m1-n5 numéros 100/300, port 8080 ;
  m1-n6 mot « RÉSEAUX », fichier de 8 segments, MTU 1400, segments de 1000 octets, fenêtre 5000 ; m1-n7 ports 49153,
  50123, 8080, connexion suspecte 185.10.20.30:4444 ; m2-n1 objets sur example.com, `POST /commentaires`, IP FTP
  10.0.0.7 et 10.0.0.99 ; m2-n2 première visite chez eBay (8734), IP 192.168.1.20 et 10.20.30.40, videos.example.net,
  visiteur 5120 (velos / meteo.example.com), logo.png du 10/02 puis du 12/02, `max-age=3600` ; m2-n3 ligne
  `.harvard – 192.0.66.20`, scénario du TTL (30 min, 3 h), cisco.com et example.net dans la table racine ; m2-n4
  serveur sur le port 8080 (192.168.1.10), port client 52044, mot « merci », programmes `input()` / `while True`,
  téléphone contre lettres ; m3-n2 graphe a–e ; m3-n3 réseau A–D→N ; m4-n1 ports 5000/6000 ;
  m4-n3 `2001:0:0:5:0:0:6:7` ; m4-n4 MAC `00:1a:2b:3c:4d:5e`.
- **Hors diapos, ajouté et signalé** : adresse multicast sollicitée `ff02::1:ff` + 24 bits (RFC 4291), MAC multicast
  `33:33` (RFC 2464), raison du recalcul de la somme de contrôle à chaque routeur.
- **Erreurs des diapos** (signalées dans les explications) : diapo 84 appelle « port source dynamique » les ports
  1099/1100, alors que la diapo 86 définit les ports dynamiques comme 49152–65535 ; diapo 42 « 7493: NY Times arts,
  2/15/22 » au lieu de 2/17/22 ; « Referrer » (diapos 40-42) contre « Referer » (diapo 29) ; diapo 93, bit Z nommé
  « AA (Authentificated Answer) », confondu avec le drapeau AA ; « .micorsoft » (DNS récursif) ; « dÚfaut » dans la
  capture nslookup (encodage).
  Relevées le 2026-12-07 (banque d'examen) : chap. 1 diapo 82, Longueur UDP = « longueur de l'en-tête » (c'est tout le
  datagramme, RFC 768 ; corrigé dans le jeu) ; chap. 3 diapos 19-29, colonne « D(V) – P(W) » au lieu de D(W) ;
  chap. 4 diapo 26 « 73.2.2.35 » au lieu de 73.8.2.35, diapo 54 ULA « fc00::/10 » au lieu de fc00::/7 et LLA
  « …:7g8h » (g, h non hexadécimaux), diapo 87 PC-B « ::1120 » au lieu de ::120, diapo 91 « IPv4 » au lieu d'IPv6.
- Le chapitre 2 se termine par un projet chat (diapo 112) : exercice de Dayan, Claude ne le code pas.
- **Tests** : `/plateforme/jeu/_parcours.js` (`__parcours(reps)` joue un niveau entier et signale blocages, écrans
  sans état final, chevauchements ; `__aller(titre, écran, reps)` ouvre un écran). Le panneau du navigateur intégré,
  caché, ralentit les minuteries : lancer plutôt un Chrome sans interface (`--headless=new --remote-debugging-port`)
  avec un profil à part, ce qui laisse aussi la sauvegarde de Dayan intacte.
- Le chapitre 3 demande de programmer Dijkstra (diapos 40-42) : c'est l'exercice de Dayan, Claude ne le code pas.
