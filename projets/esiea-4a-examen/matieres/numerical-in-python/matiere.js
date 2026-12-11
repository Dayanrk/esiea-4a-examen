/* Matière « Numerical in Python » (MAT4052, Siba Haidar et Antoun Yaacoub) : une seule page de lecture (index.html), pas un jeu.
   Refaite le 2026-12-11 à la demande de Dayan : « moins interactif, plus théorique, bien structuré, sur une seule page ».
   L'ancien jeu « Mission Optimum » (7 mondes, 37 niveaux) est dans ~/.Trash/numerical-jeu-2026-12-11.
   Ce fichier ne sert qu'à la carte de l'accueil des matières (format: 'page' → bouton « Lire le cours »). */
JEU.matiere({
  id: 'numerical-in-python',
  format: 'page',
  titre: 'Numerical in Python',
  cours: 'Le cours complet, sur une page',
  code: 'MAT4052',
  prof: 'Siba Haidar, Antoun Yaacoub',
  couleur: '#4f46e5',
  cle: 'numerical-page',
  etat: 'en cours',
  logo: '<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><rect x="2" y="2" width="26" height="26" rx="6" fill="#fff" stroke="#1b2440" stroke-width="2"/><path d="M6 8C9 22 12 24 15 24S21 22 24 8" fill="none" stroke="#4f46e5" stroke-width="2.6" stroke-linecap="round"/><circle cx="15" cy="24" r="2.6" fill="#f59e0b" stroke="#1b2440" stroke-width="1.2"/></svg>',
  mondes: [
    { id: 'p1', nom: 'Optimiser : le vocabulaire' },
    { id: 'p2', nom: 'Programmation linéaire' },
    { id: 'p3', nom: 'Le simplexe' },
    { id: 'p4', nom: 'Deux phases et dualité' },
    { id: 'p5', nom: 'Dériver pour optimiser (1D)' },
    { id: 'p6', nom: 'Le gradient en dimension n' }
  ]
});
