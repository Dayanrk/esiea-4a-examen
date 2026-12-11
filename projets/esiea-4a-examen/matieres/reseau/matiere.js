/* Matière « Réseaux Informatiques 2 » (INF4032, Youssef Fakih) : une seule page de lecture (index.html), pas un jeu.
   Refaite le 2026-12-11 à la demande de Dayan : l'ancien jeu « Mission Réseau » était trop superficiel pour l'examen.
   Ce fichier ne sert qu'à la carte de l'accueil des matières (format: 'page' → bouton « Lire le cours »). */
JEU.matiere({
  id: 'reseau',
  format: 'page',
  titre: 'Réseaux Informatiques 2',
  cours: 'Le cours complet, sur une page',
  code: 'INF4032',
  prof: 'Youssef Fakih',
  couleur: '#2554c7',
  cle: 'reseau-page',
  etat: 'en cours',
  logo: '<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><rect x="2" y="2" width="26" height="26" rx="6" fill="#fff" stroke="#1b2440" stroke-width="2"/><circle cx="15" cy="9" r="3" fill="#2554c7"/><circle cx="8" cy="21" r="3" fill="#2554c7"/><circle cx="22" cy="21" r="3" fill="#2554c7"/><path d="M15 12v3M15 15l-6 4M15 15l6 4" stroke="#1b2440" stroke-width="1.6"/></svg>',
  mondes: [
    { id: 'c1', nom: 'Rappels et couche transport' },
    { id: 'c2', nom: 'La couche application' },
    { id: 'c3', nom: 'Routage dynamique' },
    { id: 'c4', nom: 'NAT et IPv6' }
  ]
});
