/* Vérifie la banque de questions d'examen d'une matière (format : en tête de /plateforme/jeu/examen.js).
 *   node plateforme/jeu/_examen-verif.js projets/esiea-4a-examen/matieres/reseau
 * Lit matiere.js (niveaux existants) et examen/*.js (JEU.questions('m1', [...])), signale les erreurs de format,
 * puis compte les questions par monde, par type et par niveau. Code de sortie 1 s'il y a une erreur. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const dossier = path.resolve(process.argv[2] || '.');
let conf = null;
const banque = {};
const JEU = {
  matiere: c => { conf = c; },
  questions: (monde, liste) => { (banque[monde] ??= []).push(...liste); },
  examen: () => {}
};
const lire = f => vm.runInNewContext(fs.readFileSync(f, 'utf8'), { JEU, console }, { filename: f });
lire(path.join(dossier, 'matiere.js'));
const dosEx = path.join(dossier, 'examen');
const fichiers = fs.existsSync(dosEx) ? fs.readdirSync(dosEx).filter(f => f.endsWith('.js')).sort() : [];
const erreurs = [];
for (const f of fichiers) { try { lire(path.join(dosEx, f)); } catch (e) { erreurs.push(`${f} : ${e.message}`); } }

const niveaux = new Set(conf.mondes.flatMap(m => (m.niveaux || []).map((_, j) => `${m.id}-n${j + 1}`)));
const TYPES = ['multi', 'unique', 'saisie', 'assoc', 'trou'];
const ids = new Set();
const texte = s => typeof s === 'string' && s.trim().length > 0;
const net = s => String(s).replace(/<[^>]+>/g, '').trim().toLowerCase();
for (const [monde, liste] of Object.entries(banque)) {
  liste.forEach((q, i) => {
    const ou = `${monde}[${i}]${q && q.id ? ' ' + q.id : ''}`, e = m => erreurs.push(`${ou} : ${m}`);
    if (!q || typeof q !== 'object') return e('pas un objet');
    if (!texte(q.id)) e('id manquant'); else if (ids.has(q.id)) e('id en double'); else ids.add(q.id);
    if (!niveaux.has(q.niveau)) e(`niveau inconnu « ${q.niveau} »`);
    else if (!q.niveau.startsWith(monde + '-')) e(`niveau ${q.niveau} hors du monde ${monde}`);
    if (!texte(q.source)) e('source (diapo) manquante');
    if (!TYPES.includes(q.type)) return e(`type inconnu « ${q.type} »`);
    if (!texte(q.p)) e('énoncé p manquant');
    if (!texte(q.ex)) e('explication ex manquante');
    if (q.code != null && !texte(q.code)) e('code vide');
    if (q.contexte != null && !(Array.isArray(q.contexte.lignes) && q.contexte.lignes.length)) e('contexte : { entetes, lignes } attendu');
    if (q.type === 'multi' || q.type === 'unique') {
      if (!Array.isArray(q.o) || q.o.length < 3) return e('au moins 3 options');
      const justes = q.o.filter(o => o[1] === true).length;
      q.o.forEach((o, j) => { if (!Array.isArray(o) || !texte(o[0]) || typeof o[1] !== 'boolean') e(`option ${j} : [texte, vrai|faux, pourquoi?]`); });
      if (new Set(q.o.map(o => net(o[0]))).size !== q.o.length) e('deux options identiques');
      if (q.type === 'unique' && justes !== 1) e(`unique : ${justes} bonnes réponses au lieu d'une`);
      if (q.type === 'multi' && (justes < 1 || justes === q.o.length)) e('multi : au moins une bonne et une fausse');
    }
    if (q.type === 'saisie' && !(Array.isArray(q.reponses) && q.reponses.length && q.reponses.every(texte))) e('saisie : reponses [] attendu');
    if (q.type === 'assoc') {
      if (!Array.isArray(q.paires) || q.paires.length < 2) e('assoc : au moins 2 paires');
      else q.paires.forEach((p, j) => { if (!Array.isArray(p) || !texte(p[0]) || !texte(p[1])) e(`paire ${j} : ['question', 'réponse']`); });
      const rep = new Set((q.paires || []).map(p => net(p[1])));
      (q.leurres || []).forEach(l => { if (rep.has(net(l))) e(`leurre « ${l} » égal à une réponse`); });
    }
    if (q.type === 'trou') {
      const trous = [...String(q.p).matchAll(/\[\[(.+?)\]\]/g)].map(m => m[1]);
      if (!trous.length) e('trou : aucun [[réponse]] dans p');
      if (!Array.isArray(q.leurres) || !q.leurres.length) e('trou : leurres [] attendu');
      const rep = new Set(trous.map(net));
      (q.leurres || []).forEach(l => { if (rep.has(net(l))) e(`leurre « ${l} » égal à une réponse`); });
    }
  });
}

const tout = Object.values(banque).flat();
console.log(`${fichiers.length} fichier(s), ${tout.length} questions`);
for (const [monde, liste] of Object.entries(banque)) {
  const parType = TYPES.map(t => `${t} ${liste.filter(q => q.type === t).length}`).join(', ');
  const parNiv = [...new Set(liste.map(q => q.niveau))].sort().map(n => `${n}: ${liste.filter(q => q.niveau === n).length}`).join(', ');
  console.log(`  ${monde} : ${liste.length} questions (${parType})\n    ${parNiv}`);
}
if (erreurs.length) { console.log(`\n${erreurs.length} erreur(s) :\n  ` + erreurs.join('\n  ')); process.exit(1); }
console.log('Aucune erreur de format.');
