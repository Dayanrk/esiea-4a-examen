# Suivi — Réseau

## 2026-12-03
- Création du projet à partir des 4 chapitres du cours Réseaux Informatiques 2.
- Format validé par Dayan sur une maquette : un site façon jeu, *Mission Réseau*.
- Construit : le moteur du jeu et les 18 niveaux des 4 mondes.
- À faire : jouer le Monde 1 et dire ce qui ne va pas (difficulté, quantité de texte, scènes).

## 2026-12-04
- Remarque de Dayan : des questions portaient sur des notions pas encore vues. Règle : le jeu remplace les diapos,
  chaque notion est enseignée (encadré « Le cours ») avant sa question.
- Niveau 1 refait sur ce modèle (16 étapes, diapos 5-10, 13, 17, 23-25). README écrit.

## 2026-12-05
- Réseau devient une matière du projet ESIEA 4A examen (`matieres/reseau/`) ; moteur dans `plateforme/jeu/`.
- À faire : refaire les 17 autres niveaux au format « Le cours » ; jouer le Monde 1.


## 2026-12-07
- Dayan a montré 7 questions types de l'examen final (100 questions Moodle). Demande : 100 questions de ce type,
  à la fin des mondes, pour Réseau seulement.
- Construit : l'examen final (moteur commun `plateforme/jeu/examen.js`, île après le monde 4) et la banque de
  100 questions (`examen/m1.js` … `m4.js`), chacune reliée à sa diapo et au niveau qui l'enseigne.
- Vérifié : examen blanc joué par un robot avec les bonnes réponses → 100,00 / 100 ; entraînement, erreurs, niveaux OK.
- `serveur.py` : file d'attente portée de 5 à 128 connexions (1 requête sur 10 échouait quand une page charge
  ses ~15 scripts d'un coup). Le serveur du port 8001 doit être relancé pour en profiter.
- **Notions des diapos absentes du jeu** (donc sans question d'examen), à ajouter aux mondes :
  - chap. 1 : masque, adresse réseau, diffusion, nombre d'hôtes (diapos 28-32) ; OUI des adresses MAC (15) ;
    les 5 rôles de la couche transport (66) ; routage statique ou dynamique (44-45).
  - chap. 2 : tableau protocoles / ports SMTP 25, POP3 110, IMAP 143, TFTP 69… (diapos 11-13) ; client-serveur
    ou P2P en détail (10).
  - chap. 3 : familles de protocoles, IGP / EGP (7) ; codes C et L de `show ip route` (32).
  - chap. 4 : **anycast** (44) ; NAT et confidentialité (9) ; LLA fe80 à febf (48) ; configuration Windows / Linux
    (56-58) ; vie privée d'EUI-64 (64) ; table de routage IPv6 (69).
