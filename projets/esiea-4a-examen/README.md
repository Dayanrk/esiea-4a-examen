# Réviser les examens ESIEA 4A en jouant

Trois jeux pour réviser, un par matière :

| Jeu | Matière | Contenu |
|---|---|---|
| **Réseaux Informatiques 2** | Réseaux Informatiques 2 (INF4032) | pas un jeu : tout le cours (4 chapitres) sur une seule page à lire, en détail, avec les exemples et les chiffres du prof et les exercices corrigés |
| **Mission Probas** | Analyse probabiliste des données (APD) | 13 mondes, 54 niveaux, avec un vrai R dans la page : bases de R, lois, probabilités, tests d'hypothèses, tests multiples, réseau bayésien, et un monde « L'examen » ; le code se choisit dans des menus et tourne pour de vrai |
| **Numerical in Python** | Numerical in Python (MAT4052) | pas un jeu : tout le cours sur une seule page théorique (optimisation, programmation linéaire, simplexe, deux phases et dualité, dérivées, gradient, Newton), avec démonstrations et fiche de révision |

Pas besoin d'avoir lu le cours : chaque niveau t'explique une notion (« Le cours »), puis te pose une question dessus.

## Lancer

Il faut **Python 3**. Il est déjà installé sur Mac ; sur Windows, installe-le depuis [python.org](https://www.python.org/downloads/).

0. Récupère le dossier : sur la page GitHub, bouton vert **Code** → **Download ZIP**, puis dézippe-le
   (ou `git clone https://github.com/Dayanrk/esiea-4a-examen.git`).
1. Ouvre un terminal **dans le dossier qui contient `plateforme` et `projets`** (le dossier dézippé).
   - Mac : clic droit sur le dossier → *Services* → *Nouveau terminal au dossier*.
   - Windows : ouvre le dossier dans l'Explorateur, tape `cmd` dans la barre d'adresse, puis Entrée.
2. Lance le serveur :
   - Mac / Linux :
     ```bash
     python3 -m http.server 8001
     ```
   - Windows :
     ```bash
     py -m http.server 8001
     ```
3. Ouvre **http://localhost:8001/projets/esiea-4a-examen/matieres/** dans ton navigateur et choisis un jeu.

Pour arrêter : `Ctrl + C` dans le terminal.

Ouvrir directement les fichiers `index.html` (double-clic) ne marche pas : il faut passer par le serveur.

## Jouer

- Joue les mondes dans l'ordre, niveau par niveau, depuis la carte.
- À chaque étape : lis **« Le cours »**, regarde l'animation, puis réponds. Une mauvaise réponse t'explique pourquoi.
- Parfois, on répond en **cliquant dans l'image**, ou en **tapant au clavier** un nombre.
- Dans **Mission Probas**, un vrai R tourne dans la page : le code se complète avec des **menus déroulants**, « ▶ Exécuter »
  le lance pour de vrai, « Vérifier » compte. Les lignes pâles sont déjà écrites (du R que tu connais déjà). Il faut
  **internet la première fois** : R se télécharge (quelques dizaines de secondes, le badge « R prêt » s'allume).
- **Flèches ← →** pour avancer ou revenir ; « Revoir l'animation » rejoue la scène.
- **Étoiles** : 3 sans faute, 2 avec une ou deux erreurs, 1 au-delà. Tu peux rejouer un niveau.
- Ta progression est gardée **dans ton navigateur** : reviens avec le même navigateur et la même adresse.

## Ça ne marche pas ?

- **Page blanche ou « 404 »** : le terminal n'est pas dans le bon dossier. La commande `ls` (Mac) ou `dir` (Windows)
  doit afficher `plateforme` et `projets`.
- **« Address already in use »** : le port 8001 est pris. Remplace `8001` par `8002` dans la commande et dans l'adresse.
- **`python3` ou `py` introuvable** : essaie `python -m http.server 8001`, sinon installe Python.
- **« R ne se charge pas »** (Mission Probas) : vérifie ta connexion internet, puis recharge la page.
- Le bouton **« Campus »** ne marche que sur l'ordinateur de Dayan : ignore-le.

---

*Pour Dayan : depuis le campus, `cd ~/Documents/campus && python3 serveur.py` marche aussi (même adresse).*
