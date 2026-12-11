# Suivi — Analyse probabiliste des données (Mission Probas)

## 2026-12-05
- Demande de Dayan : « le même cours que réseau » pour APD, à partir des notebooks R du cours. Examen : code R sur un
  énoncé simple, théorie des tests d'hypothèses, réseaux bayésiens, bases de probabilités ; il part de zéro sur les tests
  et les réseaux bayésiens.
- Construit : `outils.js` (aides communes : lois, repère et région critique, console R animée, saisies de code R et de
  nombres), le niveau modèle `m3-n1` (Deux hypothèses, deux erreurs), puis les 10 mondes, 44 niveaux, écrits en parallèle
  par un agent par chapitre sur ce modèle. Monde 10 ajouté : « L'examen » (exercices S7 et S8 de bout en bout).
- Vérifications : chaque monde passe un vérificateur automatique (structure, une bonne réponse, explications, saisies,
  scènes exécutées) ; toutes les sorties R affichées ont été recalculées avec Rscript 4.6.1 ; les 44 niveaux ont été
  joués de bout en bout dans le navigateur (aucune erreur), en avant puis en arrière (chaque étape se redessine seule),
  avec un contrôle automatique des textes qui se chevauchent (5 cas corrigés).
- Packages absents (`bnlearn`, `gRain`, `TeachingDemos`, `Barnard`, `vcd`) : sorties recopiées des notebooks, signalées dans
  les consoles, recalculées en R de base quand c'est possible.
- Écarts des notebooks signalés dans les étapes concernées (en plus de ceux déjà notés dans le projet campus) :
  sorties S6b d'un autre état du générateur (z, F « calcul explicite » 0,40 au lieu de 0,554, ν = 58,85 calculé sur
  d'autres données) ; S7 exercice 5 « taille 10 » pour 40 valeurs ; S8 cas 3, H₁ écrite « indépendants » ; « data: exo41 » ;
  Fisher-Freeman-Halton simulé 0,000194 dans le texte, 0,000168 en sortie ; cellules vides (S8 cas 4, P(C | D), MAP sans
  `nodes`).
- Pages de cours du projet campus corrigées : page 8, l'orientation I → Hy est imposée par les données (seul C − S reste
  libre) ; page 3, π(24) = 0,924 (et non 0,925).
- À faire : Dayan joue le monde 3 en premier et dit ce qui ne va pas (difficulté, quantité de texte, scènes).

## 2026-12-07 — version 2
- Demande de Dayan : tout refaire. (1) Le jeu supposait que les étudiants avaient les supports du cours (« le notebook dit… »,
  sources affichées) : faux, il doit se suffire à lui-même. (2) L'examen se passe sur ordinateur avec R ; il est très orienté
  tests et réseaux bayésiens, et la difficulté est d'**implémenter** : le jeu doit apprendre à écrire le code R.
- Fait : R dans la page (`/plateforme/jeu/r.js`, webR 0.6.1) branché au moteur commun : question « écris le code » (exécuter,
  vérifier contre la solution, indices, solution après 2 erreurs) et écrans du cours où le code tourne pour de vrai, la scène
  suivant les valeurs calculées. Nouveau plan : 13 mondes, 55 niveaux (`ROADMAP.md`). Niveau modèle `m5-n2` (test de
  Student : à la main, puis `t.test`) joué de bout en bout dans le navigateur, sorties identiques à Rscript 4.6.1.
  Ancienne version rangée dans `ancien/`, toujours jouable.
- `bnlearn` absent de webR : à remplacer par une version légère en R de base pour les mondes 11 et 12.
- Même jour, Dayan : taper le code ligne par ligne est trop pénible → **menus déroulants**. Les questions de code sont des
  « codes à trous » : chaque `___` est un menu (bonne réponse, variantes équivalentes, pièges expliqués) ; le code choisi
  tourne pour de vrai dans R. Un menu faux passe en rouge avec son explication. Les écrans du cours peuvent aussi avoir un
  menu (ex. α = 0,05 / 0,10 / 0,01) : la scène suit la valeur calculée. `m5-n2` converti et rejoué de bout en bout.
- À faire : Dayan joue `m5-n2` et dit si le format convient ; puis réécriture de tous les mondes sur ce modèle.

## 2026-12-08 — version 2 : réécriture de tous les mondes
- Demande de Dayan (2026-12-07) : tout passer en menus, **progressif** : « ce qu'on a déjà appris en R, on le réutilisera de
  moins en moins ». Règle dans `PROGRESSION-R.md` : une brique est nouvelle (menus au mot près, enseignée), puis en rappel
  (un menu pour l'expression entière), puis acquise (déjà écrite, en pâle dans la question). Le moteur `r.js` affiche en
  pâle les lignes sans menu.
- Outil `plateforme/jeu/_r-verif.js` : exécute dans Rscript tout le R d'une matière (cours, bonnes réponses, pièges).
  `donnees/bnlearn-leger.R` : `bnlearn` en R de base pour webR (vérifié contre les notebooks et le vrai `gRain`).
- Mondes réécrits (un agent par monde, puis relus) ; chacun passe l'outil sans erreur et a été joué de bout en bout dans le
  navigateur (sauvegarde de test, jamais celle de Dayan). Paquets vérifiés dans webR, nombres identiques au jeu :
  `TeachingDemos::sigma.test` (p = 0,001461), `Barnard::barnard.test` (0,0052676 / 0,00938447), `pwr::pwr.t2n.test`
  (0,5325073 ; 0,9830964 ; 0,5878994), `vcd::assoc`, Fisher-Freeman-Halton simulé (0,000168, < 1 s).
- Moteur : `.jeu$vals` (r.js) renvoyait `NA` pour un élément absent (`tailles[4]` d'un vecteur de 3) et webR refusait toute
  la conversion (« Can't convert object of type double to number[] ») : un nombre absent arrive maintenant comme `null`.
- Corrigé au test : m12-n4 étape 6, la scène plantait (`c.vus` est un `Set`, pas un tableau) et bloquait le niveau ;
  `as.grain` (bnlearn-leger) refuse maintenant un graphe sans tables avec le message de bnlearn (« no applicable method »).
- Monde 12 et 13 dans webR (vrai `gRain`) : P(D) = 0,5026498, P(D | C = NON) = 0,220753, P(C | D) = 0,7755358,
  P(C | D, H = NON) = 0,7885834, MAP 0,5582982 ; loi jointe rangée S, D, I, Hy ; les pièges `compile(rb)`, `querygrain(rb)`,
  `type = "jointe"` plantent comme l'annoncent leurs explications.
- Joueur automatique rangé dans `plateforme/jeu/_joueur.js` : joue chaque niveau, recule jusqu'au début avec « Précédent »
  (chaque étape se redessine seule), relève erreurs R, blocages et erreurs JavaScript.
- `dbinom` retiré des notions (absent de toute la source) : P(X = k) = `pbinom(k)` − `pbinom(k − 1)`.
- **Erreurs des supports** trouvées pendant la réécriture (le jeu donne la version juste) :
  - S5a, seuil 0,28 : `ceiling(100 * 0.28)` vaut 29 (100 × 0,28 = 28,000000000000004). Avec le seuil 28 : α = 0,0342 et
    β = 0,296 ; le code des supports affiche α = 0,0200 et β = 0,377 (seuil 29). Enseigné en m4-n3.
  - Seuil commun : (m0 + m1)/2 = 1,66 (α = β = 0,0808), pas (m0 − m1)/2.
  - S6b partie 1 : la sortie affichée (moyenne 9,843 ; z = −0,495 ; p = 0,620) ne correspond pas à `set.seed(30)`, qui donne
    10,38166 ; 1,206929 ; 0,2274594.
  - S6b partie 5 : F « calcul explicite » = 0,4004587 (et non 0,5543541). S6b 6.2 : ν = 58,85 calculé sur les données de 6.1 ;
    sur celles de Welch, ν = 53,48.
  - S7 exercice 4 : Student appliqué alors que `var.test` donne p = 0,0366 < 0,05 (le jeu fait Welch). Exercice 5 : « taille 10 »
    pour 40 valeurs. Exercice 3 : variances arrondies ; les valeurs exactes donnent F = 2,398.
  - S8 : H₁ écrite « indépendants » (lire « associés ») ; « data: exo41 / exo47 » ; Fisher-Freeman-Halton 0,000194 dans le
    texte, 0,000168 en sortie ; khi-deux simulé 0,000500 dans le texte, 0,0009995 en sortie (graine non refixée) ;
    « 8,06 × 10^283 tableaux » = dénominateur de P(γ), pas un nombre de tableaux ; légende de la mosaïque (lire « résidu < −2 ») ;
    D(γ) : produit sur j = 1..k ; `names.arg` du barplot rangé par ligne alors que `as.vector` lit par colonne ; `breaks` 5 / 10
    donnent 4 / 8 classes.
  - session1 : `tirerCarte` renvoie `carte` au lieu de `cartes` (fonction non utilisée) ; P(A | B) jamais calculé.
  - session4 : cellule P(C | D) vide, `querygrain(…, nodes =)` laissé vide, chemin H – C sachant I sans corrigé (le jeu
    répond : actif).
- Remarques : sur toutes les
  données de la source, Holm rejette les mêmes tests que Bonferroni (son avantage est montré par un QCM).

## 2026-12-08 (suite) — réalignement : uniquement le code de la prof
- Dayan : « on veut pas du code qui ne soit pas de la prof, on veut que du code de la prof ». Le style du niveau modèle
  (m5-n2) avait été recopié partout, avec des fonctions et des données inventées. Chaque ligne de code juste (cours,
  bonnes réponses, préludes) reprend maintenant une ligne des notebooks : mêmes noms, mêmes formules, mêmes données, même
  ordre des `set.seed`. Seuls les pièges s'écartent (variantes fausses de ses lignes).
- Outil : `_r-verif.js … --source "<dossier>"` compare chaque ligne aux cellules des notebooks (cellules code et raw).
  Avant : 1 266 lignes hors source. Après : 26, toutes justifiées : les trous des exercices de la prof remplis (indepTest :
  `n >= 50`, `expected > 5`, `fisher.test` ; `p_valeurs_ci` ; les deux `updateArc`), et le préfixe `bnlearn::` retiré.
  54 niveaux, 0 erreur ; tous rejoués dans le navigateur (en avant puis en arrière), 0 erreur JavaScript.
- Enseigné **sans code** (scène, bascule ou QCM) faute de code de la prof : `pt` / `pf`, `lower.tail`, simulation de α / β,
  p-valeurs binomiales, « 2 × min », T de Welch à la main, X² / ddl / résidus à la main, les simulations du monde 3, Bayes
  P(A | B), la règle de la chaîne et la couverture de Markov (m12-n1), les démonstrations « change X, regarde Z » de la
  d-séparation, `nbr` / `intersect`, `setdiff`. `sd()` a disparu (elle écrit `sqrt(var(x))`). m4-n1 n'a plus de question de
  code. Les décisions `if (…)` du monde 13 deviennent des QCM.
- S5a : le jeu suit son code (seuil 29, α = 0,0200, β = 0,377) et explique l'arrondi (28 → 29) dans une étape.
- Titres changés : m3-n1 (« estimation par maximum de vraisemblance, sabot mélangé »), m10 (« Dunn–Šidák », simulation),
  m5-n4 (« Une fonction de test » : `test_variance_mu_connue`), m1, m2, m7-n1, m9-n1.
- Doutes à trancher avec Dayan : m4-n4 exécute `t.test` avant m5-n2 et m4-n5 la statistique centrée avant m5-n1 (ordre
  des notebooks) ; m11 affiche quelques nombres calculés hors notebook dans des QCM (C, D sachant S : 0,193 / 0,0911) ;
  `library(gRain)` affiche « Loading required package: gRbase » en rouge, comme dans RStudio.

- À faire : Dayan joue (monde 1 ou directement les tests, mondes 4 à 10) et dit si la progression des menus lui convient
  (trop facile, trop de code déjà écrit, pas assez) ; puis l'île « Examen final » (banque `examen/`, format Moodle).
