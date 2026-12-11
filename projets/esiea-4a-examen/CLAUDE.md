# ESIEA 4A examen

Règles propres au projet (complètent `campus/CLAUDE.md`).

- **Objectif** (Dayan, 2026-12-05) : réussir les examens de 4A à l'ESIEA. Une **matière** par cours d'école, apprise
  en jouant, sur le modèle de *Mission Réseau* (format validé le 2026-12-03, règle « Le cours » le 2026-12-04).
- **Exception Réseau** (Dayan, 2026-12-11) : le jeu *Mission Réseau* était trop superficiel pour l'examen ; il est
  remplacé par **une seule page de lecture** (`matieres/reseau/index.html`) : tout le cours en détail, concret, avec
  beaucoup d'intuition, rien d'interactif. Une telle matière a `format: 'page'` dans son `matiere.js`. Règles :
  `matieres/reseau/CLAUDE.md`. **Numerical in Python** aussi (Dayan, 2026-12-11) : page théorique, pour comprendre
  la théorie ; règles : `matieres/numerical-in-python/CLAUDE.md`.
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
- **Examen final** (Dayan, 2026-12-07) : une île « Examen final » au bout de la carte, avec des questions au format de
  l'examen réel (Moodle : cases à cocher, choix unique, menus à associer, phrase à compléter, réponse à écrire).
  Banque dans `matieres/<id>/examen/<monde>.js`, moteur `/plateforme/jeu/examen.js` (format en tête). Chaque question
  cite sa diapo et le niveau du jeu qui enseigne la notion (lien dans la correction) : jamais de question d'examen sur
  une notion absente du jeu. Sauvegarde à part : clé `<cle>-examen`.
- Ajouter une matière : demander à Dayan les supports du cours (PDF, notebooks), créer `matieres/<id>/` sur le modèle
  de `analyse-de-probabilite-de-donnees/` (jeu) ou de `reseau/` (page de lecture, `format: 'page'`), ajouter sa ligne dans `matieres/index.html`, la ligne du tableau dans `README.md` et dans `ROADMAP.md`.

## Règles de tous les niveaux
- **Le jeu remplace les diapos** : Dayan ne lit pas le cours avant de jouer. Chaque notion est d'abord **enseignée
  à l'écran** (encadré « Le cours », champ `lecon` + `source` : la diapo ; scène animée), puis vérifiée par une
  question à laquelle on peut répondre avec ce qui vient d'être montré ou un niveau précédent. Jamais de question sur
  une notion pas encore expliquée. Tout ce qui est à savoir dans les supports doit apparaître dans le jeu.
- **Le cours est interactif** (Dayan, 2026-12-06) : avant chaque question, 2 à 4 écrans (champ `cours` de l'étape)
  où Dayan **agit** sur la scène (bouton qui lance l'animation, bascule entre deux cas, clic sur un objet), avec un
  carnet qui se remplit à droite. Un encadré de texte seul (`lecon`) ne suffit plus, et une notion expliquée seulement
  après la réponse (dans l'explication ou le panneau) compte comme non enseignée. API en tête de `moteur.js`.
  Format validé par Dayan le 2026-12-06 (prototype : ancien Réseau `m3-n1`, étape 3, supprimé le 2026-12-11), à appliquer à toutes les matières.
  Le cours montre la règle sur un exemple, la question l'applique à un autre cas : elle ne recopie pas le cours.
- Contenu, exemples, adresses et chiffres **du prof**, vérifiés sur la source. Une erreur dans les supports se
  signale dans l'explication de l'étape et à Dayan.
- 1re étape = la mission avec l'énoncé complet ; une notion par étape ; chaque mauvaise réponse a son explication ;
  clic sur la scène quand la réponse est un lieu ; dernière étape = « À retenir ». Chaque étape se redessine seule.
- Les exercices de programmation des cours restent ceux de Dayan : Claude ne les code pas sans demande explicite.
- **Tests dans le navigateur** : la progression de Dayan est dans le `localStorage` (clé `cle` de chaque matière).
  Avant un test automatique, sauver la valeur de cette clé, puis la remettre à la fin. Ne jamais l'effacer sans le dire.
