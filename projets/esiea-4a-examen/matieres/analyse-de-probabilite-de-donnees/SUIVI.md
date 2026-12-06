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
