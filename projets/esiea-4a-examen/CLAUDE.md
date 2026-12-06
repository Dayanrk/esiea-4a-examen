# ESIEA 4A examen

Règles propres au projet (complètent `campus/CLAUDE.md`).

- **Objectif** (Dayan, 2026-12-05) : réussir les examens de 4A à l'ESIEA. Une **matière** par cours d'école, apprise
  en jouant, sur le modèle de *Mission Réseau* (format validé le 2026-12-03, règle « Le cours » le 2026-12-04).
- Ce projet ne suit pas le schéma « un projet = des pages de cours » : son contenu est dans `matieres/`.
  Dates d'examen et rythme : à fixer avec Dayan, à noter dans `ROADMAP.md`.

## Structure
- `matieres/index.html` : l'accueil des matières (cartes, progression lue dans le `localStorage`). Une ligne
  `<script src="<id>/matiere.js">` par matière.
- `matieres/<id>/` : une matière = `index.html` (charge le moteur, `matiere.js`, puis `mondes/*.js`), `matiere.js`
  (`JEU.matiere({...})` : titre du jeu, cours, code, prof, couleur, clé de sauvegarde, mondes et niveaux),
  `mondes/` (un fichier par monde), et ses propres `CLAUDE.md` (source, règles), `ROADMAP.md`, `SUIVI.md`.
- Le moteur est commun au campus : `/plateforme/jeu/moteur.js` et `jeu.css`. On le modifie là, jamais dans une matière.
  L'API (matière, niveau, étape, `lecon`) est documentée en tête de `moteur.js`.
- Ajouter une matière : demander à Dayan les supports du cours (PDF, notebooks), créer `matieres/<id>/` sur le modèle
  de `reseau/`, ajouter sa ligne dans `matieres/index.html`, la ligne du tableau dans `README.md` et dans `ROADMAP.md`.

## Règles de tous les niveaux
- **Le jeu remplace les diapos** : Dayan ne lit pas le cours avant de jouer. Chaque notion est d'abord **enseignée
  à l'écran** (encadré « Le cours », champ `lecon` + `source` : la diapo ; scène animée), puis vérifiée par une
  question à laquelle on peut répondre avec ce qui vient d'être montré ou un niveau précédent. Jamais de question sur
  une notion pas encore expliquée. Tout ce qui est à savoir dans les supports doit apparaître dans le jeu.
- Contenu, exemples, adresses et chiffres **du prof**, vérifiés sur la source. Une erreur dans les supports se
  signale dans l'explication de l'étape et à Dayan.
- 1re étape = la mission avec l'énoncé complet ; une notion par étape ; chaque mauvaise réponse a son explication ;
  clic sur la scène quand la réponse est un lieu ; dernière étape = « À retenir ». Chaque étape se redessine seule.
- Les exercices de programmation des cours restent ceux de Dayan : Claude ne les code pas sans demande explicite.
- **Tests dans le navigateur** : la progression de Dayan est dans le `localStorage` (clé `cle` de chaque matière).
  Avant un test automatique, sauver la valeur de cette clé, puis la remettre à la fin. Ne jamais l'effacer sans le dire.
