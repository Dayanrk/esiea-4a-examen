/* Joueur automatique des matières à R (Mission Probas…), pour tester dans le navigateur.
   Usage : ouvrir la matière (http://localhost:8001/…/matieres/<id>/), puis coller ce fichier dans la console
   (ou javascript_tool), puis :
     await TEST.niveau('m5-n2')            → { id, fini, log }   (log vide = tout va bien)
     await TEST.mondes(['m1-n1', 'm1-n2'])  → un résultat par niveau
     TEST.nettoyer()                        → efface les clés __test__… du localStorage
   Ce qu'il fait, étape par étape : écrans du cours (bascules, bouton d'action, clics sur les .cible, ▶ Exécuter),
   questions à menus (1re option de chaque menu = la bonne, puis « Vérifier »), QCM (essaie jusqu'à la bonne réponse).
   À la dernière étape, il recule jusqu'à la première avec « Précédent » puis revient (chaque étape doit se redessiner
   seule). Il relève : erreurs R affichées (.rl-err), étapes bloquées, erreurs JavaScript (window.onerror,
   console.error, promesses rejetées).
   La progression de Dayan n'est jamais touchée : les clés `mission-probas-v2…` sont redirigées vers `__test__…`
   (changer PREFIXE pour une autre matière). Recharger la page enlève la redirection. */
window.TEST = (() => {
  const PREFIXE = 'mission-probas-v2';
  const att = ms => new Promise(r => setTimeout(r, ms));
  const D = () => document.getElementById('dialogue');
  const P = Storage.prototype;
  if (!P.__patch) {
    const set = P.setItem, get = P.getItem, rem = P.removeItem, map = k => k && k.startsWith(PREFIXE) ? '__test__' + k : k;
    P.setItem = function (k, v) { return set.call(this, map(k), v); };
    P.getItem = function (k) { return get.call(this, map(k)); };
    P.removeItem = function (k) { return rem.call(this, map(k)); };
    P.__patch = true;
  }
  window.__ERRS = window.__ERRS || [];
  const ou = () => location.hash + ' ' + (D()?.innerText.split('\n')[0] || '');
  if (!window.__hookErr) {
    window.__hookErr = true;
    window.addEventListener('error', e => window.__ERRS.push(ou() + ' : ' + e.message));
    window.addEventListener('unhandledrejection', e => window.__ERRS.push(ou() + ' (promesse) : ' + (e.reason?.message || e.reason)));
    const ce = console.error;
    console.error = function (...a) { window.__ERRS.push(ou() + ' : ' + a.map(x => x?.message || String(x)).join(' ').slice(0, 200)); return ce.apply(this, a); };
  }
  const suiv = () => document.getElementById('suiv'), prec = () => document.getElementById('prec');
  async function attendre(cond, max = 20000) { const t = Date.now(); while (Date.now() - t < max) { if (cond()) return true; await att(200); } return false; }
  async function executer() {
    const ex = D().querySelector('.r-exec'); if (!ex) return;
    const avant = D().querySelector('.r-console')?.innerText || '';
    ex.click();
    await attendre(() => { const c = D().querySelector('.r-console')?.innerText || ''; return c && c !== avant && !/s'affichera ici/.test(c); }, 25000);
    await att(300);
  }
  async function ecran() {
    for (let k = 0; k < 8; k++) { const b = D().querySelector(`[data-bascule="${k}"]:not(.vu)`); if (b) { b.click(); await att(800); } }
    const act = D().querySelector('[data-action]');
    if (act && !/Rejouer/.test(act.textContent)) { act.click(); await att(400); await attendre(() => !D().querySelector('[data-action][disabled]'), 15000); await att(300); }
    for (let pass = 0; pass < 4; pass++) {
      const c = [...document.querySelectorAll('#scene .cible')]; if (!c.length) break;
      for (const e of c) { e.dispatchEvent(new MouseEvent('click', { bubbles: true })); await att(600); }
    }
    if (D().querySelector('.r-exec') && suiv().disabled) await executer();
  }
  async function question() {
    const sels = [...D().querySelectorAll('select.r-trou:not([disabled])')];
    if (sels.length) {
      sels.forEach(s => { s.value = '0'; s.dispatchEvent(new Event('change', { bubbles: true })); });
      await att(100); D().querySelector('.r-verif')?.click();
      await attendre(() => D().querySelector('.retour'), 25000); await att(300);
      return D().querySelector('.retour.ok') ? '' : 'menus : pas juste → ' + (D().querySelector('.retour')?.innerText || '').slice(0, 200);
    }
    if (D().querySelector('[data-o]')) {
      for (let i = 0; i < 8; i++) { const b = D().querySelector(`[data-o="${i}"]:not([disabled])`); if (!b) continue; b.click(); await att(500); if (D().querySelector('[data-o].juste')) return ''; }
      return 'QCM sans bonne réponse trouvée';
    }
    if (D().querySelector('input')) return 'saisie libre (non jouée)';
    return '';
  }
  async function arriere(id) {
    let n = 0, m = 0;
    while (!prec().disabled && !prec().hidden && n++ < 120) { prec().click(); await att(200); }
    while (!suiv().disabled && m++ < 120) {
      const mm = D().innerText.split('\n')[0].match(/Étape (\d+) sur (\d+)/); if (mm && mm[1] === mm[2]) break;
      suiv().click(); await att(200); if (location.hash !== '#' + id) break;
    }
    return { n, m };
  }
  async function niveau(id, o = {}) {
    location.hash = '#' + id; await att(1500);
    await attendre(() => !document.querySelector('.r-attente:not([hidden])'), 30000);
    const log = [], vus = new Set(), e0 = window.__ERRS.length; let garde = 0, recule = false;
    while (garde++ < 120 && location.hash === '#' + id) {
      const d = D(); if (!d) break;
      const tete = d.innerText.split('\n').filter(Boolean).slice(0, 2).join(' · ');
      const cours = !!d.querySelector('.lecon.interactif');
      const cle = tete + (cours ? d.querySelector('.lecon-t')?.textContent : 'Q');
      if (vus.has(cle) && !suiv().disabled) { suiv().click(); await att(500); continue; }
      vus.add(cle);
      const pb = cours ? (await ecran(), '') : await question();
      const errs = [...d.querySelectorAll('.rl-err')].map(e => e.textContent.trim()).filter(Boolean);
      if (errs.length) log.push(`${tete}${cours ? ' (cours)' : ''} · R : ${errs.join(' | ').slice(0, 260)}`);
      if (pb) log.push(`${tete} · ${pb}`);
      if (suiv().disabled) await attendre(() => !suiv().disabled, 8000);
      if (suiv().disabled) { log.push(`BLOQUÉ : ${tete}${cours ? ' (cours ' + d.querySelector('.lecon-t')?.textContent + ')' : ''}`); break; }
      const mm = d.innerText.split('\n')[0].match(/Étape (\d+) sur (\d+)/);
      if (o.arriere !== false && !recule && mm && mm[1] === mm[2]) {
        recule = true; const a = await arriere(id);
        if (a.n < 2) log.push('Précédent : recul de ' + a.n + ' seulement');
      }
      suiv().click(); await att(500);
    }
    window.__ERRS.slice(e0).forEach(e => log.push('JS : ' + e));
    return { id, fini: location.hash !== '#' + id, log };
  }
  async function mondes(ids, o) { const r = []; for (const id of ids) r.push(await niveau(id, o)); return r; }
  const nettoyer = () => {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i); if (k.startsWith('__test__')) Object.getPrototypeOf(localStorage).removeItem.call(localStorage, k);
    }
  };
  return { niveau, mondes, nettoyer };
})();
'TEST prêt';
