/* Examen final d'une matière : une île au bout de la carte des mondes, des questions au format de l'examen (Moodle).
 * Commun à toutes les matières : on le modifie ici, jamais dans une matière.
 *
 * Brancher l'examen dans une matière :
 *   index.html   → /plateforme/jeu/moteur.js, PUIS /plateforme/jeu/examen.js, matiere.js, mondes/*.js,
 *                  les banques examen/<monde>.js, et enfin JEU.demarrer().
 *   matiere.js   → examen: { nom: 'Examen final', chap: '100 questions type examen', c: '#1b2440', x, y }
 *                  (x, y : l'île sur la carte ; prévoir hauteurCarte et le chemin qui y mène).
 *   examen/m1.js → JEU.questions('m1', [ question, … ])   (une banque par monde)
 *
 * Une question : { id: 'm1-01', niveau: 'm1-n5' (le niveau du jeu qui ENSEIGNE la notion), source: 'diapo 72', type,
 *   p: 'énoncé (html)', code: 'facultatif, affiché en police fixe', contexte: { entetes, lignes } (facultatif : tableau),
 *   ex: 'explication montrée à la correction' }, et selon le type :
 *   multi  : o: [['affirmation', vrai|faux, 'pourquoi, si faux'], …]   cases à cocher, une ou plusieurs justes
 *   unique : o: idem, exactement une vraie                               boutons radio
 *   saisie : reponses: ['connect', …]                                     casse et espaces ignorés
 *   assoc  : paires: [['question', 'réponse'], …], leurres: [...]         un menu par ligne (réponses + leurres)
 *   trou   : p contient des [[réponse]], leurres: [...]                   un menu par trou (réponses + leurres)
 * Notation (comme Moodle) : 1 point par question. multi : +1/(nb de vraies) par bonne case cochée, −1/(nb de fausses)
 *   par mauvaise, plancher 0 ; assoc et trou : part des menus justes ; unique et saisie : 0 ou 1.
 * Adresses : #examen (l'île choisie sur la carte) ; #examen-blanc (toutes les questions mélangées, correction à la fin) ;
 *   #examen-m1 … (entraînement d'un monde, correction après chaque question) ; #examen-erreurs (questions ratées).
 * Sauvegarde : localStorage « <cle de la matière>-examen », à part de la progression des niveaux. Un essai en cours
 *   par mode, repris là où on l'a laissé.
 * Vérifier une banque : node plateforme/jeu/_examen-verif.js <dossier de la matière>
 */
'use strict';
(() => {
const $ = id => document.getElementById(id);
const { H } = JEU, esc = H.esc;
const BANQUE = {};
let INDEX = null;
JEU.questions = (monde, liste) => { (BANQUE[monde] ??= []).push(...liste.map(q => Object.assign({ monde }, q))); INDEX = null; };

/* ---------------- Données ---------------- */
const toutes = () => JEU.MONDES.flatMap(m => BANQUE[m.id] || []);
const Q = id => { if (!INDEX) INDEX = new Map(toutes().map(q => [q.id, q])); return INDEX.get(id); };
let D = { essais: {}, historique: [], stats: {} }, CLEX = '';
function charger() {
  CLEX = JEU.CLE + '-examen';
  try { D = JSON.parse(localStorage.getItem(CLEX)) || {}; } catch { D = {}; }
  D.essais ??= {}; D.historique ??= []; D.stats ??= {};
}
const sauver = () => { try { localStorage.setItem(CLEX, JSON.stringify(D)); } catch {} };

const melange = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const numNiv = q => +(q.niveau.match(/-n(\d+)$/) || [0, 0])[1];
const trous = q => [...String(q.p).matchAll(/\[\[(.+?)\]\]/g)].map(m => m[1]);
const sansHtml = s => String(s).replace(/<[^>]+>/g, '');
const unique = a => [...new Map(a.map(x => [sansHtml(x).trim().toLowerCase(), x])).values()];
const menuDe = q => unique(q.type === 'assoc' ? q.paires.map(p => p[1]).concat(q.leurres || []) : trous(q).concat(q.leurres || []));
const compte = (k, mot) => `${k} question${k > 1 ? 's' : ''} ${mot}${k > 1 ? 's' : ''}`;
const fr = n => n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const nomMonde = id => { const i = JEU.MONDES.findIndex(m => m.id === id); return i < 0 ? id : `Monde ${i + 1} · ${JEU.MONDES[i].nom}`; };
function nomNiveau(id) {
  const [mi, ni] = (id.match(/m(\d+)-n(\d+)/) || []).slice(1).map(Number), M = JEU.MONDES[mi - 1];
  if (!M) return id;
  return `Monde ${mi} · niveau ${ni} — ${JEU.NIVEAUX[id]?.titre || M.niveaux[ni - 1]?.[0] || ''}`;
}
const MODES = () => ({ blanc: 'Examen blanc', erreurs: 'Mes erreurs', ...Object.fromEntries(JEU.MONDES.map(m => [m.id, 'Entraînement · ' + nomMonde(m.id)])) });
const correction = mode => mode !== 'blanc';   // entraînement : corrigé question par question
const aRevoir = () => toutes().filter(q => D.stats[q.id] != null && D.stats[q.id] < 1);

/* ---------------- Notation ---------------- */
const norm = v => String(v ?? '').trim().toLowerCase().replace(/\s+/g, '');
function noter(q, r) {
  if (r == null) return 0;
  if (q.type === 'unique') return q.o[r]?.[1] ? 1 : 0;
  if (q.type === 'multi') {
    const nV = q.o.filter(o => o[1]).length, nF = q.o.length - nV;
    const s = r.reduce((t, i) => t + (q.o[i]?.[1] ? 1 / nV : -1 / nF), 0);
    return Math.max(0, Math.min(1, Math.round(s * 1000) / 1000));
  }
  if (q.type === 'saisie') return q.reponses.some(a => norm(a) === norm(r)) ? 1 : 0;
  const justes = q.type === 'assoc' ? q.paires.map(p => p[1]) : trous(q);
  return Math.round(justes.filter((j, k) => norm(sansHtml(r[k])) === norm(sansHtml(j))).length / justes.length * 1000) / 1000;
}
function repondu(q, r) {
  if (r == null) return false;
  if (q.type === 'multi') return r.length > 0;
  if (q.type === 'saisie') return String(r).trim() !== '';
  if (q.type === 'assoc' || q.type === 'trou') return r.some(x => x);
  return true;
}
const etatNote = n => n >= 1 ? 'ok' : n > 0 ? 'partiel' : 'ko';
const motNote = n => n >= 1 ? 'Correct' : n > 0 ? 'Partiellement correct' : 'Incorrect';

/* ---------------- Essais ---------------- */
function nouvelEssai(mode) {
  let qs;
  if (mode === 'blanc') qs = melange(toutes());
  else if (mode === 'erreurs') qs = melange(aRevoir());
  else qs = (BANQUE[mode] || []).slice().sort((a, b) => numNiv(a) - numNiv(b) || a.id.localeCompare(b.id));
  const e = { mode, ids: qs.map(q => q.id), ordres: {}, reps: {}, notes: {}, i: 0, debut: Date.now(), fini: false };
  qs.forEach(q => { e.ordres[q.id] = q.o ? melange(q.o.map((_, k) => k)) : q.type === 'assoc' || q.type === 'trou' ? melange(menuDe(q)) : null; });
  D.essais[mode] = e; sauver();
  return e;
}
/* un essai reste valable tant que ses questions et leurs options n'ont pas changé dans la banque */
const valide = e => e && e.ids.length && e.ids.every(id => {
  const q = Q(id), o = e.ordres[id]; if (!q) return false;
  if (q.o) return Array.isArray(o) && o.length === q.o.length;
  if (q.type === 'assoc' || q.type === 'trou') return Array.isArray(o) && o.length === menuDe(q).length && o.every(x => menuDe(q).includes(x));
  return true;
});
let E = null, confirmer = false;
/* note une question ; « Mes erreurs » ne retient que les questions répondues */
function noterQuestion(q) {
  const r = E.reps[q.id], n = noter(q, r); E.notes[q.id] = n;
  if (repondu(q, r)) D.stats[q.id] = n;
  return n;
}
const nbFaits = e => e.ids.filter(id => correction(e.mode) ? id in e.notes : repondu(Q(id) || {}, e.reps[id])).length;
function terminer() {
  E.ids.forEach(id => { const q = Q(id); if (q && !(id in E.notes)) noterQuestion(q); });
  E.fini = true; E.i = 0; confirmer = false;
  const parMonde = {};
  E.ids.forEach(id => { const q = Q(id); if (!q) return; const p = parMonde[q.monde] ??= [0, 0]; p[0] += E.notes[id]; p[1]++; });
  const note = E.ids.reduce((s, id) => s + (E.notes[id] || 0), 0);
  D.historique.push({ date: new Date().toISOString().slice(0, 10), mode: E.mode, note: Math.round(note * 100) / 100, sur: E.ids.length, parMonde });
  sauver();
}

/* ---------------- Dessin d'une question ---------------- */
function formulation(q, corrige) {
  const r = E.reps[q.id], ord = E.ordres[q.id], dis = corrige ? 'disabled' : '';
  let h = '';
  if (q.type !== 'trou') h += `<div class="ex-enonce">${q.p}</div>`;
  if (q.contexte) h += H.table(q.contexte.entetes || null, q.contexte.lignes.map(l => l.map(c => esc(c))));
  if (q.code) h += `<pre class="ex-code">${esc(q.code)}</pre>`;
  if (q.type === 'multi' || q.type === 'unique') {
    const multi = q.type === 'multi', choisis = multi ? (r || []) : (r == null ? [] : [r]);
    h += `<p class="ex-consigne">${multi ? 'Veuillez choisir au moins une réponse.' : 'Veuillez choisir une réponse.'}</p><fieldset class="ex-reponses"><legend class="sr">Réponses</legend>`;
    h += ord.map((k, j) => {
      const o = q.o[k], coche = choisis.includes(k);
      const cl = !corrige ? '' : coche && o[1] ? 'ok' : coche ? 'ko' : o[1] ? 'oubli' : '';
      const marque = !corrige ? '' : coche && o[1] ? '<span class="ex-m ok" aria-label="juste">✓</span>' : coche ? '<span class="ex-m ko" aria-label="faux">✗</span>' : o[1] ? '<span class="ex-m oubli">à cocher</span>' : '';
      const pourquoi = corrige && !o[1] && o[2] && (coche || multi) ? `<small class="ex-pourquoi">${o[2]}</small>` : '';
      return `<label class="ex-opt ${cl}"><input type="${multi ? 'checkbox' : 'radio'}" name="ex-${esc(q.id)}" data-o="${k}" ${coche ? 'checked' : ''} ${dis}><span class="ex-lettre">${String.fromCharCode(97 + j)}.</span><span class="ex-txt">${o[0]}${pourquoi}</span>${marque}</label>`;
    }).join('') + '</fieldset>';
    if (!multi && !corrige) h += `<button class="ex-lien" data-act="effacer" ${r == null ? 'hidden' : ''}>Effacer mon choix</button>`;
  }
  if (q.type === 'saisie') {
    const juste = corrige && noter(q, r) === 1;
    h += `<label class="ex-saisie ${corrige ? (juste ? 'ok' : 'ko') : ''}">Réponse : <input data-s autocomplete="off" spellcheck="false" value="${esc(r ?? '')}" ${dis}>${corrige ? `<span class="ex-m ${juste ? 'ok' : 'ko'}">${juste ? '✓' : '✗'}</span>` : ''}</label>`;
  }
  const menu = (k, bonne) => {
    const v = (r || [])[k] || '', juste = norm(sansHtml(v)) === norm(sansHtml(bonne));
    return `<span class="ex-menu ${corrige ? (juste ? 'ok' : 'ko') : ''}"><select data-m="${k}" aria-label="Choix ${k + 1}" ${dis}><option value=""${v ? '' : ' selected'}>Choisir…</option>${ord.map(x => `<option${x === v ? ' selected' : ''}>${esc(sansHtml(x))}</option>`).join('')}</select>${corrige ? (juste ? '<span class="ex-m ok">✓</span>' : `<span class="ex-m ko">✗</span><small class="ex-attendu">${bonne}</small>`) : ''}</span>`;
  };
  if (q.type === 'assoc') h += `<div class="ex-assoc">${q.paires.map((p, k) => `<div class="ex-ligne"><span>${p[0]}</span>${menu(k, p[1])}</div>`).join('')}</div>`;
  if (q.type === 'trou') { let k = 0; h += `<div class="ex-enonce ex-trou">${q.p.replace(/\[\[(.+?)\]\]/g, (_, b) => menu(k++, b))}</div>`; }
  return h;
}
function bonneReponse(q) {
  if (q.type === 'multi') { const v = q.o.filter(o => o[1]).map(o => o[0]); return `${v.length > 1 ? 'Les réponses correctes sont' : 'La réponse correcte est'} : ${v.join(' ; ')}`; }
  if (q.type === 'unique') return `La réponse correcte est : ${q.o.find(o => o[1])[0]}`;
  if (q.type === 'saisie') return `Réponse attendue : <code>${esc(q.reponses[0])}</code>`;
  if (q.type === 'assoc') return 'La réponse correcte est : ' + q.paires.map(p => `${p[0]} → <b>${p[1]}</b>`).join(' ; ');
  return 'La réponse correcte est : ' + q.p.replace(/\[\[(.+?)\]\]/g, '<b>$1</b>');
}
function retour(q) {
  const n = E.notes[q.id];
  return `<div class="retour ex-retour ${etatNote(n)}"><p><b>${motNote(n)}.</b> Note de ${fr(n)} sur 1,00</p>
    ${n < 1 ? `<p class="ex-bonne">${bonneReponse(q)}</p>` : ''}<p>${q.ex}</p>
    <p class="ex-src">${esc(q.source)} · <a href="#${esc(q.niveau)}">Revoir dans le jeu : ${esc(nomNiveau(q.niveau))}</a></p></div>`;
}

/* ---------------- Vue d'un essai ---------------- */
const etatSimple = (q, id) => repondu(q, E.reps[id]) ? 'Réponse enregistrée<br>Noté sur 1,00' : 'Pas encore répondu<br>Noté sur 1,00';
function caseNav(id, k) {
  const q = Q(id), noteVue = id in E.notes && (correction(E.mode) || E.fini);
  const cl = [k === E.i ? 'ici' : '', noteVue ? etatNote(E.notes[id]) : q && repondu(q, E.reps[id]) ? 'rep' : ''].join(' ');
  return `<button class="ex-case ${cl}" data-aller="${k}" aria-label="Question ${k + 1}"${k === E.i ? ' aria-current="true"' : ''}>${k + 1}</button>`;
}
function vueQuestion() {
  const id = E.ids[E.i], q = Q(id), n = E.ids.length, corrige = E.fini || (correction(E.mode) && id in E.notes);
  const fait = nbFaits(E);
  const etat = corrige ? `${motNote(E.notes[id])}<br>Note de ${fr(E.notes[id])} sur 1,00` : etatSimple(q, id);
  const sansRep = E.ids.filter(x => !repondu(Q(x) || {}, E.reps[x])).length;
  let ctrl = `<button class="btn" data-act="prec" ${E.i === 0 ? 'disabled' : ''}>Précédent</button>`;
  if (E.fini) ctrl += `<button class="btn" data-act="bilan">Retour au bilan</button>`;
  else if (correction(E.mode) && !corrige) ctrl += `<button class="btn go-bleu" data-act="verifier" ${repondu(q, E.reps[id]) ? '' : 'disabled'}>Vérifier</button>`;
  ctrl += E.i < n - 1 ? `<button class="btn go" data-act="suiv">Suivant</button>` : E.fini ? '' : `<button class="btn go" data-act="terminer">${correction(E.mode) ? 'Voir le bilan' : 'Terminer l\'examen…'}</button>`;
  const conf = confirmer ? `<div class="retour ko ex-confirme"><p><b>${sansRep ? `Il reste ${sansRep} question${sansRep > 1 ? 's' : ''} sans réponse.` : 'Toutes les questions ont une réponse.'}</b> Une fois l'examen terminé, les réponses ne peuvent plus être changées.</p><div class="controles"><button class="btn" data-act="annuler">Revenir à l'examen</button><button class="btn go" data-act="confirmer">Tout envoyer et terminer</button></div></div>` : '';
  $('vue-examen').innerHTML = `
    <div class="niv-tete"><div style="flex:1;min-width:200px"><div class="monde-nom" style="color:${JEU.CONF.examen.c || '#1b2440'}">${esc(JEU.CONF.examen.nom || 'Examen final')} · ${esc(MODES()[E.mode] || E.mode)}${E.fini ? ' · relecture' : ''}</div><h1>Question ${E.i + 1} sur ${n}</h1></div></div>
    <div class="ex-barre" role="progressbar" aria-label="${correction(E.mode) ? 'Questions corrigées' : 'Questions répondues'}" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${fait}"><i style="width:${100 * fait / n}%"></i></div>
    <div class="ex-grille">
      <section class="bloc ex-carte">
        <div class="ex-q">
          <aside class="ex-info"><b>Question ${E.i + 1}</b><span id="ex-etat">${etat}</span>${corrige ? `<a href="#${esc(q.niveau)}">${esc(nomMonde(q.monde).split(' · ')[0])} · niv. ${numNiv(q)}</a>` : ''}</aside>
          <div class="ex-formulation" id="ex-form">${formulation(q, corrige)}</div>
        </div>
        <div aria-live="polite">${corrige ? retour(q) : ''}${conf}</div>
        <div class="controles">${ctrl}</div>
      </section>
      <aside class="bloc ex-nav"><h2>Navigation du test</h2><div class="ex-cases">${E.ids.map(caseNav).join('')}</div>
        ${E.fini ? '<button class="btn petit" data-act="bilan">Bilan</button>' : `<button class="ex-lien" data-act="terminer">${correction(E.mode) ? 'Terminer et voir le bilan' : 'Terminer l\'examen…'}</button>`}
        <p class="ex-legende">${correction(E.mode) || E.fini ? '<i class="ok"></i> juste <i class="partiel"></i> en partie <i class="ko"></i> faux' : '<i class="rep"></i> répondu'}</p></aside>
    </div>`;
  document.title = `Question ${E.i + 1} · ${JEU.CONF.examen.nom || 'Examen final'} · ${JEU.CONF.titre}`;
}

function vueBilan() {
  const n = E.ids.length, note = E.ids.reduce((s, id) => s + (E.notes[id] || 0), 0);
  const parMonde = {}, parNiv = {};
  E.ids.forEach(id => {
    const q = Q(id); if (!q) return;
    const p = parMonde[q.monde] ??= [0, 0]; p[0] += E.notes[id]; p[1]++;
    const v = parNiv[q.niveau] ??= [0, 0]; v[0] += E.notes[id]; v[1]++;
  });
  const faibles = Object.entries(parNiv).filter(([, v]) => v[0] / v[1] < .75).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]);
  const err = aRevoir().length;
  $('vue-examen').innerHTML = `
    <div class="niv-tete"><div style="flex:1;min-width:200px"><div class="monde-nom" style="color:${JEU.CONF.examen.c || '#1b2440'}">${esc(JEU.CONF.examen.nom || 'Examen final')} · ${esc(MODES()[E.mode] || E.mode)}</div><h1>Bilan</h1></div></div>
    <div class="ex-grille">
      <section class="bloc">
        <p class="ex-note"><b>${fr(note)}</b> / ${fr(n)}</p>
        <p class="sous">soit ${fr(note / n * 20)} / 20 · ${compte(E.ids.filter(id => E.notes[id] >= 1).length, 'juste')}, ${E.ids.filter(id => E.notes[id] > 0 && E.notes[id] < 1).length} en partie, ${compte(E.ids.filter(id => !E.notes[id]).length, 'fausse')} ou sans réponse.</p>
        ${H.table(['Monde', 'Questions', 'Note', ''], JEU.MONDES.filter(m => parMonde[m.id]).map(m => [m.id, parMonde[m.id]]).map(([m, [s, t]]) => [esc(nomMonde(m)), t, `${fr(s)} / ${t}`, `<span class="ex-mini"><i style="width:${100 * s / t}%"></i></span>`]))}
        ${faibles.length ? `<h2>À retravailler</h2><ul class="ex-faibles">${faibles.map(([k, [s, t]]) => `<li><a href="#${k}">${esc(nomNiveau(k))}</a> <span class="sous">${fr(s)} / ${t}</span></li>`).join('')}</ul>` : '<p class="cle"><b>Rien à retravailler :</b> au moins 75 % dans chaque niveau.</p>'}
        <div class="controles"><button class="btn" data-act="relire">Relire la correction</button>${err ? `<a class="btn" href="#examen-erreurs" data-act="erreurs">Revoir mes erreurs (${err})</a>` : ''}<button class="btn go" data-act="nouveau">${E.mode === 'blanc' ? 'Nouvel examen blanc' : 'Recommencer'}</button></div>
      </section>
      <aside class="bloc ex-nav"><h2>Correction</h2><div class="ex-cases">${E.ids.map(caseNav).join('').replace(/ ici/, '')}</div>
        <p class="ex-legende"><i class="ok"></i> juste <i class="partiel"></i> en partie <i class="ko"></i> faux</p></aside>
    </div>`;
  document.title = `Bilan · ${JEU.CONF.examen.nom || 'Examen final'} · ${JEU.CONF.titre}`;
}
let bilan = false;
const afficher = () => { if (bilan && E.fini) vueBilan(); else vueQuestion(); };

/* ---------------- Ouverture d'un mode (#examen-<mode>) ---------------- */
function ouvrir(mode) {
  charger();
  if (!(mode in MODES())) { location.hash = 'examen'; return; }
  confirmer = false;
  E = D.essais[mode];
  if (mode === 'erreurs' && (!E || E.fini)) {   // « Mes erreurs » repart toujours des erreurs du moment
    if (!aRevoir().length) {
      $('vue-examen').innerHTML = `<div class="niv-tete"><div style="flex:1"><h1>Mes erreurs</h1></div></div><section class="bloc"><p>Aucune question ratée à revoir pour l'instant.</p></section>`;
      return;
    }
    E = null;
  }
  if (!valide(E)) E = nouvelEssai(mode);
  bilan = E.fini;
  afficher();
}

/* ---------------- Panneau de l'île sur la carte ---------------- */
function panneau() {
  charger();
  const X = JEU.CONF.examen, n = toutes().length, err = aRevoir().length;
  const blancs = D.historique.filter(h => h.mode === 'blanc'), meilleur = blancs.reduce((m, h) => Math.max(m, h.note / h.sur), -1);
  const enCours = m => { const e = D.essais[m]; return e && !e.fini && valide(e) ? e : null; };
  const libelle = (m, neuf) => { const e = enCours(m); return e ? `Reprendre (${nbFaits(e)} / ${e.ids.length})` : neuf; };
  const sv = JEU.SAUVE;
  return `<h2 style="color:${X.c || '#1b2440'}">${esc(X.nom || 'Examen final')} · ${n} questions</h2>
    <p class="sous">Les questions au format de l'examen : cases à cocher, choix unique, menus à associer, phrases à compléter, réponse à écrire. Chaque correction renvoie au niveau qui enseigne la notion.</p>
    <p class="bilan"><span>${blancs.length ? `Meilleur examen blanc : ${fr(meilleur * 20)} / 20` : 'Aucun examen blanc passé'}</span><span>${blancs.length} essai${blancs.length > 1 ? 's' : ''}</span><span>${err} question${err > 1 ? 's' : ''} à revoir</span></p>
    <div class="controles ex-modes" style="margin:0 0 12px"><a class="btn go" href="#examen-blanc">${libelle('blanc', `Examen blanc · ${n} questions`)}</a>${err || enCours('erreurs') ? `<a class="btn" href="#examen-erreurs">${libelle('erreurs', `Revoir mes erreurs (${err})`)}</a>` : ''}</div>
    <ul class="niveaux">${JEU.MONDES.map((m, i) => {
      const qs = BANQUE[m.id] || [], ids = (m.niveaux || []).map((_, j) => `${m.id}-n${j + 1}`), finis = ids.filter(k => sv[k]).length;
      if (!qs.length) return '';
      const vus = qs.filter(q => D.stats[q.id] != null), justes = qs.filter(q => D.stats[q.id] >= 1).length;
      return `<li class="${vus.length === qs.length && justes === qs.length ? 'fini' : ''}"><span class="num" style="background:${m.c}">${i + 1}</span>
        <span class="t"><b>Entraînement · ${esc(m.nom)}</b><small>${qs.length} questions · ${vus.length ? `${justes} / ${qs.length} justes la dernière fois` : 'pas encore faites'}${finis < ids.length ? ` · niveaux finis : ${finis} / ${ids.length}` : ''}</small></span>
        <a class="btn petit ${vus.length ? '' : 'go'}" href="#examen-${m.id}">${libelle(m.id, vus.length ? 'Refaire' : 'Commencer')}</a></li>`;
    }).join('')}</ul>
    <p class="sous" style="margin-top:10px">Conseil : finis les niveaux d'un monde avant son entraînement ; l'examen blanc mélange tout, correction à la fin.</p>`;
}
function resume() {
  charger();
  const b = D.historique.filter(h => h.mode === 'blanc');
  return b.length ? `Dernier : ${fr(b[b.length - 1].note / b[b.length - 1].sur * 20)} / 20` : `${toutes().length} questions`;
}

/* ---------------- Interactions ---------------- */
function lireReponse() {
  const id = E.ids[E.i], q = Q(id), f = $('ex-form'); if (!f || E.fini || (correction(E.mode) && id in E.notes)) return;
  if (q.type === 'multi') E.reps[id] = [...f.querySelectorAll('input[data-o]:checked')].map(x => +x.dataset.o);
  else if (q.type === 'unique') { const x = f.querySelector('input[data-o]:checked'); E.reps[id] = x ? +x.dataset.o : null; }
  else if (q.type === 'saisie') E.reps[id] = f.querySelector('[data-s]').value;
  else E.reps[id] = [...f.querySelectorAll('select[data-m]')].map(s => s.value);
  sauver();
  // mise à jour sans tout redessiner (garde le focus) : état, bouton Vérifier, « Effacer », case de navigation, barre
  const ok = repondu(q, E.reps[id]), v = $('vue-examen');
  $('ex-etat').innerHTML = etatSimple(q, id);
  v.querySelector('[data-act="verifier"]')?.toggleAttribute('disabled', !ok);
  v.querySelector('[data-act="effacer"]')?.toggleAttribute('hidden', E.reps[id] == null);
  v.querySelector(`[data-aller="${E.i}"]`)?.classList.toggle('rep', ok && !correction(E.mode));
  if (!correction(E.mode)) { const b = v.querySelector('.ex-barre'), n = nbFaits(E); b.setAttribute('aria-valuenow', n); b.firstElementChild.style.width = `${100 * n / E.ids.length}%`; }
}
function aller(k) { if (k < 0 || k >= E.ids.length) return; E.i = k; confirmer = false; sauver(); afficher(); scrollTo({ top: 0 }); }
function action(a) {
  const id = E.ids[E.i], q = Q(id);
  if (a === 'prec') return aller(E.i - 1);
  if (a === 'suiv') return aller(E.i + 1);
  if (a === 'effacer') { E.reps[id] = null; sauver(); return afficher(); }
  if (a === 'verifier') { lireReponse(); if (!repondu(q, E.reps[id])) return; noterQuestion(q); sauver(); return afficher(); }
  if (a === 'terminer') {
    if (correction(E.mode)) { terminer(); bilan = true; return afficher(); }
    confirmer = true; return afficher();
  }
  if (a === 'annuler') { confirmer = false; return afficher(); }
  if (a === 'confirmer') { terminer(); bilan = true; afficher(); return scrollTo({ top: 0 }); }
  if (a === 'bilan') { bilan = true; return afficher(); }
  if (a === 'relire') { bilan = false; E.i = 0; return afficher(); }
  if (a === 'nouveau') { E = nouvelEssai(E.mode); bilan = false; afficher(); return scrollTo({ top: 0 }); }
  if (a === 'erreurs' && location.hash === '#examen-erreurs') ouvrir('erreurs');   // même adresse : pas de hashchange
}
function demarrer() {
  charger();
  const v = $('vue-examen');
  v.addEventListener('change', lireReponse);
  v.addEventListener('input', e => { if (e.target.matches('[data-s]')) lireReponse(); });
  v.addEventListener('click', e => {
    const c = e.target.closest('[data-aller]'); if (c) { bilan = false; return aller(+c.dataset.aller); }
    const b = e.target.closest('[data-act]'); if (b) { if (b.tagName !== 'A') e.preventDefault(); action(b.dataset.act); }
  });
  v.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.matches('[data-s]')) { e.preventDefault(); lireReponse(); v.querySelector('[data-act="verifier"]:not(:disabled), [data-act="suiv"]')?.click(); }
  });
}

JEU.brancherExamen({ demarrer, ouvrir, panneau, resume });
JEU.EXAMEN = { BANQUE, Q, noter, get essai() { return E; } };   // pour les tests et la console
})();
