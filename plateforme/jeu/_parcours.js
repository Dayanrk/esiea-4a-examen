/* Outil de test (pas chargé par les jeux) : parcourt un niveau de bout en bout, cours compris.
   Dans la console d'une page de matière :
     const s = document.createElement('script'); s.src = '/plateforme/jeu/_parcours.js'; document.head.append(s);
     puis : __parcours('m3-n1', {'Titre d’étape': 'réponse tapée'})  → promesse (le 2e argument sert aux saisies sans `reponses`) ; le résultat est aussi dans window.__res, la trace dans window.__log.
   Fait chaque action du cours (bascules, bouton, clics), donne la bonne réponse, avance, et note les erreurs.
   requestAnimationFrame est remplacé par un minuteur qui avance de 250 ms d'animation par image : les animations
   avancent même onglet masqué (où le navigateur ralentit les minuteurs), en quelques images.
   Attention : la progression est sauvée dans le localStorage (clé de la matière) ; la sauver avant, la remettre après. */
(() => {
  let horloge = 0;
  window.requestAnimationFrame = cb => setTimeout(() => cb(horloge += 250), 16);
  window.__errs = [];
  addEventListener('error', e => __errs.push(`${e.message} @${e.filename?.split('/').pop()}:${e.lineno}`));
  addEventListener('unhandledrejection', e => __errs.push('rejet : ' + (e.reason?.message || e.reason)));
  const oe = console.error;
  console.error = (...a) => { __errs.push('console : ' + a.map(x => x?.stack || x).join(' ')); oe(...a); };
  const att = ms => new Promise(r => setTimeout(r, ms));
  const $ = id => document.getElementById(id);
  async function attendre(f, max = 25000) { const t = Date.now(); while (Date.now() - t < max) { if (f()) return true; await att(150); } return false; }
  window.__parcours = async function (id = location.hash.slice(1), reps = {}) {
    const N = JEU.NIVEAUX[id], log = [];
    window.__log = log; window.__res = null;
    for (let tour = 0; tour < 200; tour++) {
      const d = $('dialogue'), h = d.querySelector('h2')?.textContent;
      const nb = d.querySelectorAll('[data-bascule]').length, bt = d.querySelector('[data-action]');
      const cib = [...document.querySelectorAll('#scene .cible')], enCours = !!d.querySelector('.lecon.interactif'), sais = d.querySelector('input');
      if (nb) {
        for (let i = 0; i < nb; i++) { $('dialogue').querySelector(`[data-bascule="${i}"]`).click(); await att(1500); }
        log.push(`${h} | bascule ${nb} | suite ${!$('suiv').disabled}`);
      } else if (bt) {
        bt.click(); log.push(`${h} | bouton | fait ${await attendre(() => !$('suiv').disabled)}`);
      } else if (enCours && cib.length && $('suiv').disabled) {
        for (const k of cib.map(c => c.dataset.k)) { document.querySelector(`#scene .cible[data-k="${k}"]`)?.dispatchEvent(new MouseEvent('click', { bubbles: true })); await att(1200); }
        log.push(`${h} | clic ${cib.length} | suite ${!$('suiv').disabled}`);
      } else if (!enCours && $('suiv').disabled) {
        const q = N.etapes.find(e => e.titre === h)?.q;
        if (q?.o) d.querySelector(`[data-o="${q.o.findIndex(o => o[1])}"]`)?.click();
        else if (q?.saisie && sais) {
          sais.value = reps[h] ?? [].concat(q.saisie.reponses ?? '')[0];
          sais.form ? sais.form.requestSubmit() : sais.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        }
        await att(1200); log.push(`${h} | question | suite ${!$('suiv').disabled}`);
      } else log.push(`${h} | ${enCours ? 'cours' : 'étape'}`);
      const ch = window.__chevauche?.() || []; if (ch.length) log.push(`  ⚠ chevauchements (${h}) : ${ch.join(' ; ')}`);
      if ($('suiv').disabled) { log.push('BLOQUÉ'); break; }
      if (!enCours && h === N.etapes.at(-1).titre) { log.push('fin'); break; }
      $('suiv').click(); await att(500);
    }
    return (window.__res = { log, errs: [...__errs] });
  };


  /* __chevauche() : paires de textes de la scène qui se recouvrent (marge de 2 px) ; vide si tout est lisible */
  window.__chevauche = function () {
    const cache = e => { for (; e && e.id !== 'scene'; e = e.parentElement) { const s = getComputedStyle(e); if (s.opacity === '0' || s.visibility === 'hidden' || s.display === 'none') return true; } return false; };
    const t = [...document.querySelectorAll('#scene text')].filter(e => e.textContent.trim() && !cache(e))
      .map(e => ({ e, r: e.getBoundingClientRect() })).filter(o => o.r.width > 0);
    const out = [];
    for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) {
      const a = t[i].r, b = t[j].r;
      if (a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 2 && b.top < a.bottom - 2) out.push(`« ${t[i].e.textContent.trim()} » × « ${t[j].e.textContent.trim()} »`);
    }
    return out;
  };
  /* __aller('Titre', n) : avance (en faisant les actions et en répondant juste) jusqu'à l'écran n du cours de cette
     étape (0 = sa question), pour regarder la scène. Rend 'ici', ou 'bloqué …'. */
  window.__aller = async function (titre, ecran = 0, reps = {}) {
    const N = JEU.NIVEAUX[location.hash.slice(1)];
    for (let t = 0; t < 200; t++) {
      const d = $('dialogue'), h = d.querySelector('h2')?.textContent;
      const m = (d.querySelector('.lecon.interactif .lecon-t')?.textContent || '').match(/(\d+) \/ \d+/), i = m ? +m[1] : 0;
      if (h === titre && i === ecran) return 'ici';
      const nb = d.querySelectorAll('[data-bascule]').length, bt = d.querySelector('[data-action]'), enCours = !!d.querySelector('.lecon.interactif');
      const cib = [...document.querySelectorAll('#scene .cible')], sais = d.querySelector('input');
      if ($('suiv').disabled) {
        if (nb) for (let k = 0; k < nb; k++) { $('dialogue').querySelector(`[data-bascule="${k}"]`).click(); await att(200); }
        else if (bt) { bt.click(); await attendre(() => !$('suiv').disabled); }
        else if (enCours && cib.length) for (const k of cib.map(c => c.dataset.k)) { document.querySelector(`#scene .cible[data-k="${k}"]`)?.dispatchEvent(new MouseEvent('click', { bubbles: true })); await att(200); }
        else if (!enCours) {
          const q = N.etapes.find(e => e.titre === h)?.q;
          if (q?.o) d.querySelector(`[data-o="${q.o.findIndex(o => o[1])}"]`)?.click();
          else if (sais) { sais.value = reps[h] ?? [].concat(q.saisie.reponses ?? '')[0]; sais.form.requestSubmit(); }
          await attendre(() => !$('suiv').disabled, 8000);
        }
      }
      if ($('suiv').disabled) return 'bloqué ' + h;
      $('suiv').click(); await att(300);
    }
  };
})();
