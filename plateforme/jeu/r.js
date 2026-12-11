/* R dans le navigateur pour les jeux du campus (webR : R compilé en WebAssembly, exécuté dans la page).
 * Chargé juste après moteur.js : <script src="/plateforme/jeu/r.js"></script>. Une matière l'active avec
 *   JEU.matiere({ …, r: { paquets: ['pwr'], prelude: 'code R commun', fichiers: { 'Diabete_dataset.rds': 'donnees/Diabete_dataset.rds' } } })
 * R se charge en arrière-plan dès l'ouverture du jeu (internet la première fois, puis le cache du navigateur) ;
 * une pastille dans l'en-tête dit où il en est. Les fichiers sont copiés dans le dossier de travail de R.
 *
 * Un niveau peut ajouter ses données : JEU.niveau(id, { r: { prelude: 'x <- c(…)', paquets: ['gRain'] }, … }).
 *   À l'ouverture du niveau, l'environnement global est vidé (sauf ce que la matière y a mis), puis le prélude y tourne.
 *   Chaque exécution part d'un environnement neuf dont le parent est l'environnement global : comme « Source » dans RStudio.
 *
 * Question « code à trous » (Dayan, 2026-12-07 : on choisit, on ne tape pas) : chaque ___ du code devient un menu.
 *   q: { p: 'consigne', r: {
 *     depart: 'n <- length(x)\nt_crit <- ___(1 - alpha/2, df = ___)',
 *     choix: [ ['qt', ['pt', 'pt donne une aire, pas un quantile'], 'qnorm'],      // un tableau par ___, dans l'ordre
 *              ['n - 1', ['n', 'Student : n − 1 degrés de liberté']] ],
 *              // la PREMIÈRE option est la bonne (l'affichage mélange) ; ['code', 'explication'] pour une option fausse,
 *              // ['code', true] pour une autre bonne réponse équivalente
 *     indices: ['question guide', 'indice'],   // donnés un par un (bouton « Indice »)
 *     valeurs: ['t_crit'],                     // nombres lus après chaque exécution : r.R.t_crit dans scene(S, r)
 *     ex: 'explication affichée après la bonne réponse' } }
 *   ▶ Exécuter fait tourner le code avec les choix (gratuit : on voit ce que donne une mauvaise option). « Vérifier » :
 *   juste si chaque menu porte une bonne option ; sinon le menu fautif passe en rouge avec son explication (une erreur).
 *   La solution est proposée après 2 « Vérifier » faux.
 *   Sans choix, l'éditeur libre (on tape le code) : solution, verifier: ['t_obs', ['p', 'indice']] (expressions comparées
 *   à la solution, all.equal à 1e-6 ; un htest par statistique et p-valeur), requis / interdit (texte), lignes.
 *
 * « Le cours » interactif : action: { r: 'code R', choix, valeurs: ['t_crit'], etiquette: 'Exécuter' }
 *   le code s'affiche avec un bouton ; il tourne dans R et la vraie sortie s'affiche ; l'écran est fait quand le code a
 *   tourné sans erreur. c.R = { t_crit: … } dans scene(S, c). choix : menus préremplis avec la première option, que
 *   l'élève change avant de relancer (ex. alpha) ; modifiable: true donne l'éditeur libre.
 *
 * Mini-console libre : JEU.R.executer(code, ['nom', …]) → { ok, sortie: [{t: 'code' | 'out' | 'err', x}], images, valeurs }.
 */
'use strict';
(() => {
const VERSION = 'v0.6.1', CDN = `https://webr.r-wasm.org/${VERSION}/`;
const esc = JEU.H.esc;
const DELAI = 20000;   // au-delà, on suppose une boucle infinie : R est relancé

/* ---------------- Côté R : exécuter un script comme la console de RStudio ---------------- */
const AIDE_R = String.raw`
.jeu <- new.env()
.jeu$env <- globalenv()
.jeu$base <- character(0)
.jeu$ok <- TRUE
.jeu$run <- function(code) {
  .jeu$env <- new.env(parent = globalenv())
  .jeu$ok <- FALSE
  lignes <- strsplit(code, "\n", fixed = TRUE)[[1]]
  exprs <- tryCatch(parse(text = code, keep.source = TRUE), error = function(e) e)
  if (inherits(exprs, "error")) {
    msg <- sub("^<text>:", "ligne ", conditionMessage(exprs))
    cat("Erreur de syntaxe, ", msg, "\n", sep = "", file = stderr())
    return(invisible(FALSE))
  }
  refs <- attr(exprs, "srcref")
  fin <- 0
  for (i in seq_along(exprs)) {
    l1 <- refs[[i]][1]; l2 <- refs[[i]][3]
    if (l1 > fin + 1) {   # commentaires entre deux expressions : une invite chacun
      avant <- lignes[(fin + 1):(l1 - 1)]
      avant <- avant[cumsum(nzchar(trimws(avant))) > 0]
      if (length(avant)) cat(paste0("\001> ", avant), sep = "\n")
    }
    if (l2 >= max(l1, fin + 1)) {
      corps <- lignes[max(l1, fin + 1):l2]
      cat(paste0("\001", c("> ", rep("+ ", length(corps) - 1)), corps), sep = "\n")
    }
    fin <- max(fin, l2)
    ok <- tryCatch(withCallingHandlers({
        res <- withVisible(eval(exprs[[i]], .jeu$env))
        if (res$visible) print(res$value)
        TRUE
      }, warning = function(w) {
        cat("Message d'avertissement : ", conditionMessage(w), "\n", sep = "", file = stderr())
        invokeRestart("muffleWarning")
      }, message = function(m) {
        cat(conditionMessage(m), file = stderr())
        invokeRestart("muffleMessage")
      }),
      error = function(e) {
        appel <- conditionCall(e)
        interne <- is.null(appel) || (is.call(appel) && identical(appel[[1]], quote(eval)))
        lieu <- if (interne) "" else paste0(" dans ", paste(deparse(appel, nlines = 1), collapse = ""))
        cat("Erreur", lieu, " : ", conditionMessage(e), "\n", sep = "", file = stderr())
        FALSE
      })
    if (!isTRUE(ok)) return(invisible(FALSE))
  }
  .jeu$ok <- TRUE
  invisible(TRUE)
}
.jeu$vals <- function(noms) {
  vapply(noms, function(n) {
    v <- tryCatch(eval(parse(text = n), .jeu$env), error = function(e) NULL)
    if (is.logical(v) && length(v)) v <- as.numeric(v)
    x <- if (is.numeric(v) && length(v)) as.numeric(v[1]) else NA_real_
    if (is.na(x)) Inf else x  # webR refuse un NA dans number[] ; Inf devient null côté JS
  }, numeric(1), USE.NAMES = FALSE)
}
.jeu$pareil <- function(a, b) {
  if (inherits(b, "htest")) {
    if (!inherits(a, "htest")) return(FALSE)
    return(isTRUE(all.equal(unname(a$statistic), unname(b$statistic), tolerance = 1e-6)) &&
           isTRUE(all.equal(a$p.value, b$p.value, tolerance = 1e-6)))
  }
  if (is.function(b)) return(is.function(a))
  if (is.numeric(b) && is.numeric(a)) return(isTRUE(all.equal(as.vector(a), as.vector(b), tolerance = 1e-6, check.attributes = FALSE)))
  isTRUE(all.equal(a, b, check.attributes = FALSE)) || identical(a, b)
}
.jeu$montre <- function(v) {
  s <- tryCatch(capture.output(print(v)), error = function(e) "?")
  s <- s[nzchar(trimws(s))]
  paste(utils::head(s, 3), collapse = " ")
}
.jeu$verif <- function(solution, exprs) {
  env_e <- .jeu$env
  env_s <- new.env(parent = globalenv())
  sol <- tryCatch({ invisible(capture.output(eval(parse(text = solution), env_s))); TRUE }, error = function(e) conditionMessage(e))
  if (!isTRUE(sol)) return(c("0", "solution", sol))
  for (i in seq_along(exprs)) {
    a <- tryCatch(eval(parse(text = exprs[i]), env_e), error = function(e) structure(list(conditionMessage(e)), class = "jeu_err"))
    b <- eval(parse(text = exprs[i]), env_s)
    if (inherits(a, "jeu_err")) return(c(as.character(i), "absent", a[[1]]))
    if (!.jeu$pareil(a, b)) return(c(as.character(i), "different", .jeu$montre(a)))
  }
  c("0", "ok", "")
}
`;

/* ---------------- Chargement ---------------- */
let webR = null, charge = null, etat = 'arret', motif = '';
const MESSAGES = { arret: 'R', charge: 'R · chargement…', pret: 'R prêt', erreur: 'R indisponible' };
function pastille() {
  let b = document.getElementById('r-etat');
  const xp = document.querySelector('header .xp');
  if (!b && xp) { xp.insertAdjacentHTML('beforebegin', '<span id="r-etat" class="r-etat" role="status"></span>'); b = document.getElementById('r-etat'); }
  if (!b) return;
  b.className = 'r-etat ' + etat;
  b.textContent = MESSAGES[etat];
  b.title = etat === 'erreur' ? `R n'a pas pu se charger (${motif}). Il faut internet la première fois.` : etat === 'charge' ? 'R se télécharge une fois, puis il reste dans le cache du navigateur.' : 'R tourne dans ton navigateur (webR).';
  document.querySelectorAll('.r-attente').forEach(el => { el.hidden = etat === 'pret'; el.textContent = etat === 'erreur' ? 'R n\'a pas pu se charger : vérifie ta connexion, puis recharge la page.' : 'R se charge dans ton navigateur (une fois, quelques secondes)…'; });
}
function charger() {
  if (charge) return charge;
  etat = 'charge'; pastille();
  charge = (async () => {
    const { WebR } = await import(CDN + 'webr.mjs');
    webR = new WebR({ baseUrl: CDN, interactive: false });
    await webR.init();
    const conf = JEU.CONF?.r || {};
    if (conf.paquets?.length) await webR.installPackages(conf.paquets, { quiet: true });
    for (const [nom, url] of Object.entries(conf.fichiers || {})) {
      const rep = await fetch(url); if (!rep.ok) throw new Error(`fichier ${url} introuvable`);
      await webR.FS.writeFile('/home/web_user/' + nom, new Uint8Array(await rep.arrayBuffer()));
    }
    await webR.evalRVoid(AIDE_R);
    await webR.evalRVoid('options(width = 64, digits = 7, warn = 1)');
    if (conf.prelude) await webR.evalRVoid(conf.prelude);
    await webR.evalRVoid('.jeu$base <- ls(globalenv())');
    etat = 'pret'; pastille();
    return webR;
  })().catch(e => { console.error(e); etat = 'erreur'; motif = String(e?.message || e); pastille(); charge = null; throw e; });
  return charge;
}
/* relance après une boucle infinie */
async function relancer() { try { webR?.close(); } catch {} webR = null; charge = null; paquetsVus.clear(); await charger(); await preparer(nivId, nivDef); }

/* une seule chose à la fois dans R */
let file = Promise.resolve();
const enFile = f => { const p = file.then(f, f); file = p.catch(() => {}); return p; };

/* ---------------- Niveau : données et paquets ---------------- */
let nivId = null, nivDef = null, nivPret = null;
const paquetsVus = new Set();
async function preparer(id, def) {
  await charger();
  const r = def?.r || {};
  const neufs = (r.paquets || []).filter(p => !paquetsVus.has(p));
  if (neufs.length) { await webR.installPackages(neufs, { quiet: true }); neufs.forEach(p => paquetsVus.add(p)); }
  await enFile(async () => {
    await webR.evalRVoid('rm(list = setdiff(ls(globalenv()), .jeu$base), envir = globalenv())');
    if (r.prelude) await webR.evalRVoid(r.prelude);
  });
}
function ouvrirNiveau(id, def) {
  nivId = id; nivDef = def;
  Object.keys(MEM).filter(k => k.startsWith(id + ':')).forEach(k => delete MEM[k]);   // « Rejouer » repart de zéro
  nivPret = preparer(id, def).catch(e => console.error('prélude R du niveau', id, e));
}

/* ---------------- Exécuter ---------------- */
const avecDelai = (p, ms) => Promise.race([p, new Promise((_, ko) => setTimeout(() => ko(new Error('délai')), ms))]);
async function executer(code, valeurs = []) {
  await charger();
  await nivPret;
  return enFile(async () => {
    const sh = await new webR.Shelter();
    try {
      const graph = typeof OffscreenCanvas !== 'undefined' ? { width: 620, height: 400 } : false;
      const cap = await avecDelai(sh.captureR(`.jeu$run(${JSON.stringify(code)})`, { captureStreams: true, captureConditions: false, withAutoprint: false, captureGraphics: graph }), DELAI);
      const ok = await webR.evalRBoolean('.jeu$ok');
      const sortie = [];
      for (const o of cap.output) {
        if (o.type !== 'stdout' && o.type !== 'stderr') continue;
        for (const l of String(o.data).split('\n')) {
          if (o.type === 'stdout' && l.startsWith('\u0001')) sortie.push({ t: 'code', x: l.slice(1) });
          else sortie.push({ t: o.type === 'stderr' ? 'err' : 'out', x: l });
        }
      }
      let vals = {};
      if (valeurs.length) {
        const v = await webR.evalRRaw(`.jeu$vals(${rVec(valeurs)})`, 'number[]');
        valeurs.forEach((n, i) => { vals[n] = Number.isFinite(v[i]) ? v[i] : null; });
      }
      return { ok, sortie, images: cap.images || [], valeurs: vals };
    } catch (e) {
      if (String(e?.message) === 'délai') {
        relancer().catch(console.error);
        return { ok: false, sortie: [{ t: 'err', x: 'Ton code tourne depuis plus de 20 secondes (une boucle sans fin ?). R redémarre.' }], images: [], valeurs: {} };
      }
      return { ok: false, sortie: [{ t: 'err', x: 'Erreur : ' + String(e?.message || e) }], images: [], valeurs: {} };
    } finally { sh.purge().catch(() => {}); }
  });
}
const rVec = l => `c(${l.map(x => JSON.stringify(String(x))).join(', ')})`;
/* compare le dernier code exécuté (environnement de l'élève) à la solution */
async function comparer(solution, exprs) {
  return enFile(async () => {
    const r = await webR.evalRRaw(`.jeu$verif(${JSON.stringify(solution)}, ${rVec(exprs)})`, 'string[]');
    return { i: Number(r[0]), statut: r[1], detail: r[2] };
  });
}

/* ---------------- Mémoire des blocs (le moteur redessine souvent le dialogue) ---------------- */
const MEM = {};
const mem = (cle, depart, defaut) => (MEM[cle] ??= { code: depart || '', sel: defaut || [], sortie: null, images: [], valeurs: {}, indices: 0, essais: 0, retour: null, solutionVue: false });

/* ---------------- Code à trous : chaque ___ du code devient un menu ----------------
   choix : une liste d'options par trou, dans l'ordre des ___ ; la PREMIÈRE option est la bonne (l'affichage les mélange).
   Une option : 'code' | ['code', 'pourquoi c\'est faux'] | ['code', true] (une autre bonne réponse). */
const opt = o => { const [code, info] = [].concat(o); return { code: String(code), juste: info === true, info: typeof info === 'string' ? info : '' }; };
const options = choix => (choix || []).map(l => l.map(opt).map((o, i) => (i === 0 ? { ...o, juste: true } : o)));
function graine(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; }
/* ordre d'affichage stable, mélangé (pour que la bonne option ne soit pas toujours la première) */
function ordre(cle, k, n, melanger) {
  const idx = [...Array(n).keys()]; if (!melanger) return idx;
  const r = graine(cle + '#' + k);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return idx;
}
const morceaux = depart => String(depart).split(/___+/);
function assembler(depart, choix, sel) {
  const ops = options(choix), p = morceaux(depart);
  return p.map((s, k) => s + (k < p.length - 1 ? (sel[k] != null && ops[k]?.[sel[k]] ? ops[k][sel[k]].code : '___') : '')).join('');
}
const solutionDe = q => q.solution || assembler(q.depart, q.choix, (q.choix || []).map(() => 0));

/* ---------------- Coloration syntaxique ---------------- */
const MOTS = /^(function|if|else|for|while|repeat|in|return|next|break|TRUE|FALSE|NULL|NA|NA_real_|Inf|NaN|T|F)$/;
function colorer(code, finLigne = '\n') {
  let h = '', i = 0;
  const re = /(#[^\n]*)|("(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?)|(___+)|(\b\d+\.?\d*(?:e[-+]?\d+)?\b|\.\d+\b)|([A-Za-z.][\w.]*)(?=\s*\()|([A-Za-z.][\w.]*)|(<-|->|==|!=|<=|>=|&&|\|\||[-+*\/^<>=!&|$~:])/g;
  let m;
  while ((m = re.exec(code))) {
    h += esc(code.slice(i, m.index));
    const [t] = m;
    if (m[1]) h += `<span class="rc-com">${esc(t)}</span>`;
    else if (m[2]) h += `<span class="rc-str">${esc(t)}</span>`;
    else if (m[3]) h += `<span class="rc-trou">${esc(t)}</span>`;
    else if (m[4]) h += `<span class="rc-num">${esc(t)}</span>`;
    else if (m[5]) h += MOTS.test(t) ? `<span class="rc-mot">${esc(t)}</span>` : `<span class="rc-fn">${esc(t)}</span>`;
    else if (m[6]) h += MOTS.test(t) ? `<span class="rc-mot">${esc(t)}</span>` : esc(t);
    else h += `<span class="rc-op">${esc(t)}</span>`;
    i = m.index + t.length;
  }
  return h + esc(code.slice(i)) + finLigne;
}

/* ---------------- HTML ---------------- */
function consoleHTML(m) {
  if (!m.sortie) return '<div class="r-console vide" aria-live="polite"><span>La sortie de R s\'affichera ici.</span></div>';
  const l = m.sortie.slice();
  while (l.length && l[l.length - 1].t !== 'code' && !l[l.length - 1].x.trim()) l.pop();
  return `<div class="r-console" aria-live="polite"><pre>${l.map(o => `<span class="rl-${o.t}">${esc(o.x)}</span>`).join('\n') || '<span class="rl-out">(rien à afficher)</span>'}</pre>${m.images.length ? '<div class="r-images"></div>' : ''}</div>`;
}
function editeurHTML(m, o) {
  const nc = m.code.split('\n').length;
  const n = o.lecture ? Math.max(nc, 2) : Math.max(o.lignes || 0, nc + 1, 3);
  return `<div class="r-editeur" style="--lignes:${Math.min(n, 18)}"><div class="r-num" aria-hidden="true">${Array.from({ length: Math.max(n, m.code.split('\n').length) }, (_, i) => i + 1).join('<br>')}</div>
    <div class="r-zone"><pre class="r-calque" aria-hidden="true">${colorer(m.code)}</pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Ton code R" ${o.lecture ? 'readonly' : ''}>${esc(m.code)}</textarea></div></div>`;
}
/* le code avec un menu par trou ; o.melanger : options mélangées ; o.fige : menus bloqués (réponse trouvée) ; o.marques : {k: 'ok'|'ko'} */
function trousHTML(cle, depart, choix, m, o = {}) {
  const ops = options(choix);
  let k = 0;
  const lignes = String(depart).split('\n').map(ligne => {
    const p = ligne.split('___');
    if (p.length === 1) return o.acquis && ligne.trim() ? `<span class="r-acquis">${colorer(ligne, '')}</span>` : colorer(ligne, '');
    let h = '';
    p.forEach((s, j) => {
      h += colorer(s, '');
      if (j === p.length - 1) return;
      const t = k++, l = ops[t] || [], ord = ordre(cle, t, l.length, o.melanger), v = m.sel[t];
      h += `<select class="r-trou ${v == null ? 'vide' : ''} ${o.marques?.[t] || ''}" data-t="${t}" aria-label="Menu ${t + 1}" ${o.fige ? 'disabled' : ''}>`
        + (v == null ? '<option value="" selected disabled>choisis…</option>' : '')
        + ord.map(i => `<option value="${i}" ${v === i ? 'selected' : ''}>${esc(l[i].code)}</option>`).join('') + '</select>';
    });
    return h;
  });
  return `<div class="r-trous"><div class="r-num" aria-hidden="true">${lignes.map((_, i) => i + 1).join('<br>')}</div><pre>${lignes.join('\n')}</pre></div>`;
}
const attente = () => etat === 'pret' ? '' : `<p class="r-attente">${etat === 'erreur' ? 'R n\'a pas pu se charger : vérifie ta connexion, puis recharge la page.' : 'R se charge dans ton navigateur (une fois, quelques secondes)…'}</p>`;

/* question : html complet du bloc */
function question(q, cle, ctx) {
  const avecTrous = !!q.choix;
  const m = mem(cle, q.depart, []), fini = ctx.repondu;
  if (fini && !avecTrous && ctx.valeur && m.code !== ctx.valeur && !m.sortie) m.code = ctx.valeur;
  if (fini && avecTrous && m.sel.length < morceaux(q.depart).length - 1) { m.sel = q.choix.map(() => 0); m.code = assembler(q.depart, q.choix, m.sel); }
  const nInd = (q.indices || []).length;
  let h = `<div class="r-bloc" data-r-cle="${esc(cle)}">`
    + (avecTrous ? trousHTML(cle, q.depart, q.choix, m, { melanger: true, acquis: true, fige: fini, marques: fini ? Object.fromEntries(q.choix.map((_, k) => [k, 'ok'])) : m.marques }) : editeurHTML(m, { lignes: q.lignes, lecture: fini }))
    + `<div class="r-boutons"><button class="btn petit r-exec" title="Ctrl + Entrée">▶ Exécuter</button>`;
  if (!fini) {
    h += `<button class="btn petit go r-verif">Vérifier</button>`;
    if (nInd) h += `<button class="btn petit r-indice" ${m.indices >= nInd ? 'disabled' : ''}>Indice ${Math.min(m.indices + 1, nInd)} / ${nInd}</button>`;
    if (m.essais >= 2 && !m.solutionVue) h += `<button class="btn petit r-sol">Voir la solution</button>`;
    h += `<button class="btn petit r-raz" title="${avecTrous ? 'Vider les menus' : 'Remettre le code de départ'}">↺</button>`;
  }
  h += `</div>${attente()}`;
  if (avecTrous && !fini && !m.sortie) h += `<p class="r-astuce">Choisis le code dans chaque menu${/^(?!.*___).*\S/m.test(q.depart) ? ' ; les lignes pâles sont déjà écrites, tu les connais' : ''}. ▶ Exécuter montre ce que R calcule avec tes choix (gratuit) ; « Vérifier » compte.</p>`;
  if (m.indices) h += `<div class="r-indices">${(q.indices || []).slice(0, m.indices).map((t, i) => `<p><b>Indice ${i + 1}.</b> ${t}</p>`).join('')}</div>`;
  h += consoleHTML(m);
  if (fini) h += `<div class="retour ok"><b>Juste.</b> ${q.ex || ''}${ctx.gain ? `<span class="gain">+${ctx.gain} XP</span>` : ''}</div>`;
  else if (m.retour) h += `<div class="retour ${m.retour.ok ? 'ok' : 'ko'} r-retour">${m.retour.html}</div>`;
  return h + '</div>';
}
/* écran du cours : code (avec menus si a.choix, préremplis avec la première option) + bouton */
function cours(a, cle, ctx) {
  const avecTrous = !!a.choix;
  const m = mem(cle, a.r, avecTrous ? a.choix.map(() => 0) : []);
  if (avecTrous) m.code = assembler(a.r, a.choix, m.sel);
  return `<div class="r-bloc cours" data-r-cle="${esc(cle)}">${avecTrous ? trousHTML(cle, a.r, a.choix, m) : editeurHTML(m, { lignes: a.lignes, lecture: !a.modifiable })}
    <div class="r-boutons"><button class="btn petit bouton-cours r-exec" title="Ctrl + Entrée">▶ ${esc(a.etiquette || (ctx.fait ? 'Exécuter encore' : 'Exécuter dans R'))}</button>${avecTrous ? '<span class="r-astuce">Change la valeur dans le menu, puis relance.</span>' : a.modifiable ? '<span class="r-astuce">Tu peux modifier le code, puis relancer.</span>' : ''}</div>
    ${attente()}${consoleHTML(m)}</div>`;
}

/* ---------------- Brancher les événements après chaque rendu ---------------- */
function monter(racine, o) {
  const bloc = racine.querySelector('.r-bloc'); if (!bloc) return;
  const m = MEM[bloc.dataset.rCle], ta = bloc.querySelector('textarea'), calque = bloc.querySelector('.r-calque'), num = bloc.querySelector('.r-num');
  const choix = o.q?.choix || o.choix, depart = o.depart || '';
  const images = () => { const z = bloc.querySelector('.r-images'); if (!z) return; m.images.forEach(img => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; c.getContext('2d').drawImage(img, 0, 0); z.append(c); }); };
  images();
  if (ta) {
    const majCalque = () => {
      calque.innerHTML = colorer(ta.value);
      const n = Math.max(ta.value.split('\n').length, +getComputedStyle(bloc.querySelector('.r-editeur')).getPropertyValue('--lignes') || 3);
      num.innerHTML = Array.from({ length: n }, (_, i) => i + 1).join('<br>');
    };
    ta.addEventListener('input', () => { m.code = ta.value; majCalque(); });
    ta.addEventListener('scroll', () => { calque.scrollTop = ta.scrollTop; calque.scrollLeft = ta.scrollLeft; num.scrollTop = ta.scrollTop; });
    ta.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); bloc.querySelector('.r-exec')?.click(); return; }
      if (ta.readOnly) return;
      const deb = ta.selectionStart, finSel = ta.selectionEnd, v = ta.value;
      if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); ta.setRangeText('  ', deb, finSel, 'end'); m.code = ta.value; majCalque(); }
      else if (e.key === 'Enter' && !e.shiftKey) {
        const ligne = v.slice(v.lastIndexOf('\n', deb - 1) + 1, deb), ind = ligne.match(/^\s*/)[0] + (/[{(]\s*$/.test(ligne) ? '  ' : '');
        e.preventDefault(); ta.setRangeText('\n' + ind, deb, finSel, 'end'); m.code = ta.value; majCalque();
      } else if (e.key === '}' && /^\s+$/.test(v.slice(v.lastIndexOf('\n', deb - 1) + 1, deb))) {
        const debL = v.lastIndexOf('\n', deb - 1) + 1, ind = v.slice(debL, deb);
        e.preventDefault(); ta.setRangeText(ind.slice(0, Math.max(0, ind.length - 2)) + '}', debL, finSel, 'end'); m.code = ta.value; majCalque();
      }
    });
  }
  bloc.querySelectorAll('select.r-trou').forEach(s => s.addEventListener('change', () => {
    const k = +s.dataset.t; m.sel[k] = +s.value; m.code = assembler(depart, choix, m.sel);
    s.classList.remove('vide', 'ko', 'ok'); if (m.marques) delete m.marques[k];
  }));
  const boutons = on => bloc.querySelectorAll('.r-boutons button').forEach(b => { b.disabled = !on; });
  const rendreConsole = () => { bloc.querySelector('.r-console').outerHTML = consoleHTML(m); images(); };
  const lancer = async () => {
    boutons(false);
    const ex = bloc.querySelector('.r-exec'), t0 = ex.textContent; ex.textContent = '… R calcule';
    let res;
    try { res = await executer(m.code, o.valeurs || []); }
    catch (e) { res = { ok: false, sortie: [{ t: 'err', x: 'R n\'a pas pu se charger : vérifie ta connexion, puis recharge la page.' }], images: [], valeurs: {} }; }
    m.sortie = res.sortie; m.images = res.images; m.valeurs = res.valeurs;
    if (!bloc.isConnected) return res;
    ex.textContent = t0; boutons(true); rendreConsole();
    bloc.querySelector('.r-astuce')?.remove?.();
    return res;
  };
  bloc.querySelector('.r-exec')?.addEventListener('click', async () => {
    if (choix && /___/.test(m.code)) { m.sortie = [{ t: 'err', x: 'Choisis d\'abord une option dans chaque menu.' }]; rendreConsole(); return; }
    const res = await lancer(); o.apresExec?.(res);
  });
  bloc.querySelector('.r-raz')?.addEventListener('click', () => {
    if (choix) { m.sel = []; m.marques = {}; m.code = assembler(depart, choix, m.sel); return o.redessiner(); }
    m.code = depart; ta.value = m.code; ta.dispatchEvent(new Event('input')); ta.focus();
  });
  bloc.querySelector('.r-indice')?.addEventListener('click', () => { m.indices++; o.redessiner(); });
  bloc.querySelector('.r-sol')?.addEventListener('click', () => {
    m.solutionVue = true;
    if (choix) { m.sel = choix.map(() => 0); m.marques = {}; m.code = assembler(depart, choix, m.sel); }
    else m.code = solutionDe(o.q);
    m.retour = { ok: false, html: 'Voici la solution. Lis-la ligne par ligne, exécute-la, puis clique sur « Vérifier ».' };
    o.faux('solution'); o.redessiner();
  });
  bloc.querySelector('.r-verif')?.addEventListener('click', async () => {
    const q = o.q, code = m.code;
    const dire = (ok, html, cle) => { m.retour = { ok, html }; if (!ok) { m.essais++; o.faux(cle || code); } o.redessiner(); };
    if (choix) {
      if (/___/.test(code)) { m.retour = { ok: false, html: 'Choisis une option dans chaque menu avant de vérifier.' }; return o.redessiner(); }
      const ops = options(choix), faux = m.sel.map((v, k) => ops[k][v]?.juste ? null : k).filter(k => k != null);
      const res = await lancer(); if (!res) return;
      o.apresExec?.(res);
      if (!faux.length) { m.retour = null; m.marques = {}; return o.juste(code); }
      m.marques = Object.fromEntries(faux.map(k => [k, 'ko']));
      const k = faux[0], info = ops[k][m.sel[k]].info;
      const plus = faux.length > 1 ? ` (${faux.length} menus sont à revoir, en rouge.)` : '';
      return dire(false, `Menu ${k + 1} : <code>${esc(ops[k][m.sel[k]].code)}</code> ne convient pas. ${info || 'Regarde ce que R a calculé avec ce choix, et relis la consigne.'}${plus}`, m.sel.join(','));
    }
    if (/___/.test(code)) return dire(false, 'Il reste des <code>___</code> : remplace-les par ton code.', null);
    for (const x of q.requis || []) { const [t, msg] = [].concat(x); if (!code.includes(t)) return dire(false, msg || `Ton code doit utiliser <code>${esc(t)}</code>.`); }
    for (const x of q.interdit || []) { const [t, msg] = [].concat(x); if (code.includes(t)) return dire(false, msg || `Ici, n'utilise pas <code>${esc(t)}</code> : écris le calcul toi-même.`); }
    const res = await lancer(); if (!res) return;
    if (!res.ok) return dire(false, 'Ton code s\'arrête sur une erreur : lis le message rouge dans la console, corrige, puis réessaie.');
    o.apresExec?.(res);
    const exprs = (q.verifier || []).map(v => [].concat(v));
    let c;
    try { c = await comparer(solutionDe(q), exprs.map(v => v[0])); } catch (e) { return dire(false, 'La vérification n\'a pas pu tourner : ' + esc(e?.message || e)); }
    if (c.statut === 'ok') { m.retour = null; return o.juste(code); }
    if (c.statut === 'solution') { console.error('solution du jeu en erreur :', c.detail); return dire(false, 'La solution du jeu ne tourne pas (erreur du jeu, à signaler) : ' + esc(c.detail)); }
    const [expr, ind] = exprs[c.i - 1] || ['?'];
    if (c.statut === 'absent') return dire(false, `<code>${esc(expr)}</code> n'existe pas après ton code (${esc(c.detail)}).${ind ? ' ' + ind : ''}`);
    return dire(false, `<code>${esc(expr)}</code> ne vaut pas ce qu'on attend (chez toi : <code>${esc(c.detail)}</code>).${ind ? ' ' + ind : ' Relis la consigne.'}`);
  });
}

/* ---------------- Branchement au moteur ---------------- */
JEU.css(`
.r-etat{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:5px 12px;border-radius:99px;border:2px solid var(--trait);background:var(--papier);font:800 13px/1 var(--mono)}
.r-etat::before{content:'';width:9px;height:9px;border-radius:50%;background:#9aa6bd}
.r-etat.charge::before{background:var(--jaune);animation:rclign 1s infinite}
.r-etat.pret::before{background:var(--vert)}
.r-etat.erreur{color:var(--rouge)} .r-etat.erreur::before{background:var(--rouge)}
@keyframes rclign{50%{opacity:.25}}
.r-bloc{margin:8px 0}
.r-editeur{display:flex;border-radius:12px;overflow:hidden;background:#1e293b;border:2px solid #0f172a;--lh:21px;height:calc(var(--lignes) * var(--lh) + 16px);min-height:80px;resize:vertical}
.r-num{flex:none;width:34px;padding:8px 6px 8px 0;text-align:right;color:#64748b;font:13px/var(--lh) var(--mono);background:#172033;overflow:hidden;user-select:none}
.r-zone{position:relative;flex:1;min-width:0}
.r-zone pre,.r-zone textarea{position:absolute;inset:0;margin:0;padding:8px 10px;font:14px/var(--lh) var(--mono);white-space:pre;overflow:auto;tab-size:2;border:0;letter-spacing:0;word-spacing:0}
.r-calque{color:#e2e8f0;pointer-events:none;overflow:hidden!important}
.r-zone textarea{background:transparent;color:transparent;caret-color:#fff;resize:none;outline:none}
.r-zone textarea::selection{background:#475569;color:transparent}
.r-zone textarea:focus-visible{box-shadow:inset 0 0 0 2px #60a5fa}
.rc-com{color:#94a3b8;font-style:italic} .rc-str{color:#86efac} .rc-num{color:#fdba74} .rc-fn{color:#7dd3fc} .rc-mot{color:#f0abfc;font-weight:700} .rc-op{color:#fcd34d}
.rc-trou{background:#facc15;color:#1b2440;border-radius:3px}
.r-boutons{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}
.r-astuce{color:var(--gris);font-size:13.5px}
.r-attente{color:#92400e;background:#fff7e0;border-radius:10px;padding:4px 10px;font-size:14px;margin:4px 0}
.r-console{background:#0f172a;border-radius:12px;padding:8px 12px;margin:6px 0;max-height:320px;overflow:auto}
.r-console.vide{background:#f4f7fc;border:2px dashed var(--trait);color:var(--gris);font-size:14px}
.r-console pre{margin:0;font:13.5px/1.5 var(--mono);white-space:pre;color:#e2e8f0}
.rl-code{color:#7dd3fc} .rl-err{color:#fca5a5} .rl-out{color:#e2e8f0}
.r-images canvas{display:block;max-width:100%;height:auto;background:#fff;border-radius:8px;margin-top:8px}
.r-indices p{background:#fffbea;border-left:4px solid #e7c66b;border-radius:8px;padding:4px 10px;margin:6px 0}
.r-trous{display:flex;border-radius:12px;overflow:hidden;background:#1e293b;border:2px solid #0f172a}
.r-trous .r-num{padding:8px 6px 8px 0;line-height:34px}
.r-trous .r-acquis{opacity:.5}
.r-trous pre{flex:1;min-width:0;margin:0;padding:8px 10px;font:14px/34px var(--mono);color:#e2e8f0;white-space:pre;overflow-x:auto}
select.r-trou{font:600 14px var(--mono);color:#fde68a;background:#334155;border:2px solid #facc15;border-radius:8px;padding:2px 4px;margin:0 1px;min-height:30px;cursor:pointer;max-width:100%}
select.r-trou.vide{color:#cbd5e1;border-style:dashed;background:#273449}
select.r-trou.ko{border-color:#f87171;background:#4c1d24}
select.r-trou.ok{border-color:#4ade80;background:#14532d;color:#dcfce7;opacity:1}
select.r-trou:focus-visible{outline:3px solid #60a5fa;outline-offset:1px}
select.r-trou option{color:#1b2440;background:#fff}
`);
JEU.brancherR({
  demarrer() { if (JEU.CONF?.r) { pastille(); charger().catch(() => {}); } },
  ouvrirNiveau, question, cours, monter, mem, executer, MEM,
  get pret() { return etat === 'pret'; }
});
JEU.R = { executer: (code, valeurs) => executer(code, valeurs), charger, get etat() { return etat; } };
})();
