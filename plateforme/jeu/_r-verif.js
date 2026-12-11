/* Vérifie les niveaux « R » d'une matière (r.js) : exécute dans Rscript tout le code R que le joueur peut lancer.
 *   node plateforme/jeu/_r-verif.js <dossier de la matière> [--monde m5] [--niveau m5-n2] [--detail]
 * Charge moteur.js (avec un faux DOM), matiere.js, outils.js puis tous les mondes/*.js, et pour chaque niveau :
 *  - format : un menu par ___ ; dans un menu, la 1re option est la bonne, chaque autre option est ['code', 'explication']
 *    ou ['code', true] (variante juste) ; indices et ex présents ; options de QCM expliquées ; fin: true à la fin ;
 *    aucun renvoi aux supports (« le cours », « notebook », « diapo »…) dans le texte affiché ;
 *  - R (même aide que r.js : chaque exécution dans un environnement neuf, prélude du niveau) :
 *    écrans du cours (menus sur la 1re option, puis chaque autre valeur), questions avec les bonnes options (aucune
 *    erreur permise), puis chaque option seule changée : une variante juste doit donner les mêmes objets et la même
 *    sortie ; un piège qui donne exactement le même résultat que la bonne réponse est signalé.
 * Les fonctions des paquets absents en local (pwr, TeachingDemos, gRain…) sont signalées « à vérifier dans webR ».
 * --detail affiche la sortie de R de chaque bonne réponse (pour vérifier les nombres cités dans les textes).
 * Code de sortie 1 s'il y a une erreur. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), os = require('os'), { execFileSync } = require('child_process');

const args = process.argv.slice(2);
const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const valeursOpt = new Set(['--monde', '--niveau'].map(n => args.indexOf(n) + 1).filter(i => i > 0));
args.forEach((a, k) => { if (a === '--source') valeursOpt.add(k + 1); });
const dossier = path.resolve(args.find((a, i) => !a.startsWith('--') && !valeursOpt.has(i)) || '.');
const filtreMonde = opt('--monde'), filtreNiveau = opt('--niveau'), detail = args.includes('--detail');
const sources = args.map((a, i) => a === '--source' ? args[i + 1] : null).filter(Boolean);

const CAMPUS = path.resolve(__dirname, '..', '..');

/* ---------- faux DOM : tout appel renvoie un objet inerte ---------- */
const inerte = new Proxy(function () {}, {
  get: (t, p) => p === Symbol.toPrimitive ? () => '' : p === 'then' ? undefined : p === 'matches' ? false : inerte,
  apply: () => inerte, construct: () => inerte, set: () => true
});
const ctx = vm.createContext({ console, document: inerte, window: inerte, matchMedia: () => ({ matches: false }), localStorage: { getItem: () => null, setItem() {} },
  addEventListener() {}, location: inerte, navigator: inerte, setTimeout, clearTimeout, requestAnimationFrame: () => 0, performance: { now: () => 0 } });
ctx.globalThis = ctx;
const charger = f => vm.runInContext(fs.readFileSync(f, 'utf8') + '\n;globalThis.JEU = typeof JEU !== "undefined" ? JEU : globalThis.JEU;', ctx, { filename: f });
charger(path.join(CAMPUS, 'plateforme/jeu/moteur.js'));
const JEU = ctx.JEU;
const erreurs = [], avert = [], webr = [];
const err = (ou, m) => erreurs.push(`${ou} : ${m}`), warn = (ou, m) => avert.push(`${ou} : ${m}`);
for (const f of ['matiere.js', 'outils.js']) if (fs.existsSync(path.join(dossier, f))) charger(path.join(dossier, f));
const dosM = path.join(dossier, 'mondes');
const fichiers = fs.existsSync(dosM) ? fs.readdirSync(dosM).filter(f => /\.js$/.test(f)).sort((a, b) => a.localeCompare(b, 'fr', { numeric: true })) : [];
for (const f of fichiers) { try { charger(path.join(dosM, f)); } catch (e) { err(`mondes/${f}`, `ne se charge pas : ${e.message}`); } }
const CONF = JEU.CONF, NIV = JEU.NIVEAUX;

/* ---------- renvois interdits aux supports (le jeu se suffit à lui-même) ---------- */
const INTERDITS = /\b(le cours du prof|la prof|le prof|notebook|diapo|polycopi|les supports|le support du cours|dans le cours,|vu en cours)\b/i;
for (const f of fichiers) {
  const sans = fs.readFileSync(path.join(dosM, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  sans.split('\n').forEach((l, i) => { const m = l.match(INTERDITS); if (m) err(`mondes/${f}:${i + 1}`, `renvoi aux supports « ${m[0]} » (les étudiants ne les ont pas)`); });
}

/* ---------- format ---------- */
const trous = s => (String(s).match(/___/g) || []).length;
const remplir = (code, choix, sel) => { let k = 0; return String(code).replace(/___/g, () => { const o = choix[k][sel[k++] ?? 0]; return Array.isArray(o) ? o[0] : o; }); };
const ordre = (CONF?.mondes || []).flatMap(m => (m.niveaux || []).map((_, j) => `${m.id}-n${j + 1}`));
const ids = Object.keys(NIV).filter(id => (!filtreMonde || id.startsWith(filtreMonde + '-')) && (!filtreNiveau || id === filtreNiveau))
  .sort((a, b) => ordre.indexOf(a) - ordre.indexOf(b));
for (const id of Object.keys(NIV)) if (!ordre.includes(id)) err(id, 'niveau absent de matiere.js');

const niveaux = [];
for (const id of ids) {
  const d = NIV[id], cas = [];
  const et = d.etapes || [];
  if (!et.length) { err(id, 'aucune étape'); continue; }
  if (!et[et.length - 1].fin) err(id, 'la dernière étape doit avoir fin: true (« À retenir »)');
  if (d.source || et.some(e => e.source || (e.cours || []).some(c => c.source))) err(id, 'champ source affiché : la source se cite en commentaire, pas à l\'écran');
  et.forEach((e, i) => {
    const ou = `${id} étape ${i + 1}${e.titre ? ` (${e.titre})` : ''}`;
    if (!e.titre) warn(ou, 'étape sans titre');
    (e.cours || []).forEach((c, j) => {
      const a = c.action, o2 = `${ou} écran ${j + 1}`;
      if (!a) return;
      if (a.r != null) {
        const n = trous(a.r), ch = a.choix || [];
        if (n !== ch.length) return err(o2, `${n} ___ dans le code mais ${ch.length} menus`);
        cas.push({ id: `${o2}`, code: remplir(a.r, ch, []), valeurs: a.valeurs || [], role: 'base' });
        ch.forEach((liste, k) => liste.slice(1).forEach((_, jj) => {
          const sel = ch.map(() => 0); sel[k] = jj + 1;
          cas.push({ id: `${o2} menu ${k + 1} = « ${[].concat(liste[jj + 1])[0]} »`, code: remplir(a.r, ch, sel), valeurs: [], role: 'cours-variante' });
        }));
      }
    });
    const q = e.q;
    if (!q) return;
    if (q.o) q.o.forEach((o, k) => { if (!Array.isArray(o) || o.length < 3 || !String(o[2] || '').trim()) err(ou, `option ${k + 1} du QCM sans explication`); });
    if (q.o && !q.o.some(o => o[1] === true)) err(ou, 'QCM sans bonne réponse');
    const r = q.r;
    if (!r) return;
    if (!r.ex) err(ou, 'question de code sans ex (explication après la bonne réponse)');
    if (!(r.indices || []).length) warn(ou, 'question de code sans indices');
    if (r.choix) {
      const n = trous(r.depart);
      if (n !== r.choix.length) return err(ou, `${n} ___ dans depart mais ${r.choix.length} menus`);
      r.choix.forEach((liste, k) => {
        if (!Array.isArray(liste) || liste.length < 2) return err(ou, `menu ${k + 1} : au moins deux options`);
        if (typeof liste[0] !== 'string') err(ou, `menu ${k + 1} : la 1re option (la bonne) doit être une simple chaîne`);
        liste.slice(1).forEach((o, j) => {
          if (typeof o === 'string') err(ou, `menu ${k + 1}, option « ${o} » : piège sans explication ([\'code\', \'pourquoi c\'est faux\'])`);
          else if (!Array.isArray(o) || (o[1] !== true && !String(o[1] || '').trim())) err(ou, `menu ${k + 1}, option ${j + 2} : format ['code', 'explication'] ou ['code', true]`);
        });
        const codes = liste.map(o => [].concat(o)[0]);
        if (new Set(codes).size !== codes.length) err(ou, `menu ${k + 1} : deux options identiques`);
      });
      cas.push({ id: ou, code: remplir(r.depart, r.choix, []), valeurs: r.valeurs || [], role: 'base', q: true });
      r.choix.forEach((liste, k) => liste.slice(1).forEach((o, jj) => {
        const sel = r.choix.map(() => 0); sel[k] = jj + 1;
        cas.push({ id: `${ou} · menu ${k + 1} = « ${o[0]} »`, code: remplir(r.depart, r.choix, sel), valeurs: r.valeurs || [], role: o[1] === true ? 'equiv' : 'piege', base: ou });
      }));
    } else if (r.solution) cas.push({ id: ou, code: r.solution, valeurs: r.valeurs || [], role: 'base', q: true });
    else err(ou, 'question de code sans choix ni solution');
  });
  niveaux.push({ id, prelude: d.r?.prelude || '', paquets: d.r?.paquets || [], cas });
}

/* ---------- exécution dans Rscript ---------- */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'r-verif-'));
for (const [nom, url] of Object.entries(CONF?.r?.fichiers || {})) {
  const src = url.startsWith('/') ? path.join(CAMPUS, url) : path.join(dossier, url);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(tmp, nom)); else err('matiere.js', `fichier R introuvable : ${url}`);
}
const rjs = fs.readFileSync(path.join(CAMPUS, 'plateforme/jeu/r.js'), 'utf8');
const AIDE = rjs.match(/const AIDE_R = String\.raw`([\s\S]*?)`;/)[1];
fs.writeFileSync(path.join(tmp, 'aide.R'), AIDE);
fs.writeFileSync(path.join(tmp, 'cas.json'), JSON.stringify({ prelude: CONF?.r?.prelude || '', niveaux }));
const PILOTE = String.raw`
suppressMessages(library(jsonlite))
source("aide.R")
options(width = 64, digits = 7, warn = 1)
local({
J <- fromJSON("cas.json", simplifyVector = FALSE)
if (nzchar(J$prelude)) eval(parse(text = J$prelude), globalenv())
.jeu$base <- ls(globalenv())
sig1 <- function(v) {
  if (inherits(v, "htest")) return(sprintf("htest %.6g %.6g", unname(v$statistic[1]), v$p.value))
  if (is.function(v)) return("fonction")
  if (is.data.frame(v) || is.matrix(v) || is.table(v)) v <- unlist(as.vector(as.matrix(v)))
  if (is.numeric(v) || is.logical(v)) return(paste(signif(head(as.numeric(v), 60), 7), collapse = ","))
  if (is.character(v) || is.factor(v)) return(paste(head(as.character(v), 60), collapse = ","))
  if (is.list(v)) return(paste(vapply(head(v, 30), function(e) tryCatch(sig1(e), error = function(e) "?"), ""), collapse = ";"))
  paste(class(v), collapse = "/")
}
res <- list()
for (N in J$niveaux) {
  rm(list = setdiff(ls(globalenv()), .jeu$base), envir = globalenv())
  pe <- tryCatch({ if (nzchar(N$prelude)) eval(parse(text = N$prelude), globalenv()); "" }, error = function(e) conditionMessage(e))
  out <- list()
  for (C in N$cas) {
    msg <- capture.output(sortie <- capture.output(ok <- .jeu$run(C$code)), type = "message")
    noms <- ls(.jeu$env)
    sig <- lapply(noms, function(n) tryCatch(sig1(get(n, .jeu$env)), error = function(e) "?")); names(sig) <- noms
    vals <- if (length(C$valeurs)) as.list(.jeu$vals(unlist(C$valeurs))) else list()
    out[[length(out) + 1]] <- list(ok = isTRUE(ok), sortie = sortie, msg = msg, sig = sig, vals = vals)
  }
  res[[N$id]] <- list(prelude = pe, cas = out)
}
writeLines(toJSON(res, auto_unbox = TRUE, null = "null", digits = NA), "res.json")
})
`;
fs.writeFileSync(path.join(tmp, 'pilote.R'), PILOTE);
let R = {};
if (niveaux.some(n => n.cas.length)) {
  try { execFileSync('Rscript', ['pilote.R'], { cwd: tmp, env: { ...process.env, LANG: 'en_US.UTF-8', LC_ALL: 'en_US.UTF-8', LANGUAGE: 'en' }, stdio: ['ignore', 'ignore', 'pipe'], maxBuffer: 1 << 26 }); R = JSON.parse(fs.readFileSync(path.join(tmp, 'res.json'), 'utf8')); }
  catch (e) { err('Rscript', String(e.stderr || e.message).slice(0, 800)); }
}

/* ---------- comparaison ---------- */
const arr = x => x == null ? [] : Array.isArray(x) ? x : [x];
const ABSENT = /there is no package called|could not find function|impossible de trouver la fonction|aucun package/;
const resultat = s => arr(s.sortie).filter(l => !l.startsWith('\u0001'));
const resume = [];
for (const N of niveaux) {
  const RN = R[N.id]; if (!RN) continue;
  if (RN.prelude) err(N.id, `le prélude du niveau plante : ${RN.prelude}`);
  const bases = {};
  N.cas.forEach((c, i) => {
    const s = RN.cas[i]; if (!s) return;
    const msg = arr(s.msg).join(' ').trim(); s.vals = arr(s.vals);
    if (c.role === 'base') {
      bases[c.id] = s;
      if (!s.ok) { (ABSENT.test(msg) ? webr : erreurs).push(`${c.id} : ${ABSENT.test(msg) ? 'paquet absent en local, à vérifier dans webR' : 'la bonne réponse plante dans R'} → ${msg.slice(0, 220)}`); }
      else if (msg && /avertissement|warning/i.test(msg)) warn(c.id, `avertissement de R avec la bonne réponse : ${msg.slice(0, 160)}`);
      const nv = (c.valeurs || []).filter((v, k) => s.vals?.[k] == null);
      if (s.ok && nv.length) warn(c.id, `valeurs non numériques après exécution : ${nv.join(', ')}`);
      if (detail || !s.ok) resume.push(`\n— ${c.id}\n` + arr(s.sortie).map(l => '   ' + l.replace(/^\u0001/, '')).join('\n') + (msg ? `\n   [R] ${msg.slice(0, 300)}` : ''));
    } else if (c.role === 'cours-variante') {
      if (!s.ok && !ABSENT.test(msg)) warn(c.id, `cette valeur du menu plante : ${msg.slice(0, 160)}`);
    } else {
      const b = bases[c.base]; if (!b || !b.ok) return;
      const memesObjets = Object.keys(b.sig || {}).every(k => (s.sig || {})[k] === b.sig[k]);
      const memeSortie = JSON.stringify(resultat(s)) === JSON.stringify(resultat(b));
      if (c.role === 'equiv') { if (!s.ok || !memesObjets || !memeSortie) err(c.id, `variante marquée juste (true) mais R ne donne pas la même chose${s.ok ? '' : ' : ' + msg.slice(0, 160)}`); }
      else if (s.ok && memesObjets && memeSortie) warn(c.id, 'ce piège donne exactement le même résultat que la bonne réponse : est-il vraiment faux ? (sinon, [\'code\', true])');
    }
  });
  const nq = N.cas.filter(c => c.q).length, nc = N.cas.filter(c => c.role === 'base' && !c.q).length, np = N.cas.filter(c => c.role === 'piege').length;
  console.log(`${N.id.padEnd(7)} ${String(NIV[N.id].etapes.length).padStart(2)} étapes · ${nq} questions R · ${nc} codes du cours · ${np} pièges exécutés`);
}
/* ---------- --source : chaque ligne du code juste doit venir des notebooks ---------- */
if (sources.length) {
  const norm = t => t.replace(/'/g, '"').replace(/[ \t\r]+/g, '');
  const sansCom = l => { let q = null; for (let i = 0; i < l.length; i++) { const c = l[i]; if (q) { if (c === '\\') i++; else if (c === q) q = null; } else if (c === '"' || c === "'") q = c; else if (c === '#') return l.slice(0, i); } return l; };
  const cellules = [];
  const lire = d => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) lire(p); else if (f.endsWith('.ipynb')) { try { for (const c of JSON.parse(fs.readFileSync(p, 'utf8')).cells || []) if (c.cell_type === 'code' || c.cell_type === 'raw') cellules.push(norm([].concat(c.source).join('').split('\n').map(sansCom).join('\n'))); } catch (e) {} } else if (f.endsWith('.R') || f.endsWith('.r')) cellules.push(norm(fs.readFileSync(p, 'utf8').split('\n').map(sansCom).join('\n'))); } };
  sources.forEach(d => lire(path.resolve(d)));
  const id = /[A-Za-z0-9._]/;
  const trouve = l => cellules.some(c => { let i = c.indexOf(l); while (i >= 0) { if (!(i > 0 && id.test(c[i - 1]) && id.test(l[0])) && !(id.test(c[i + l.length] || '') && id.test(l[l.length - 1]))) return true; i = c.indexOf(l, i + 1); } return false; });
  const hors = [];
  for (const N of niveaux) {
    const vus = new Set();
    const lignes = [['prélude', N.prelude], ...N.cas.filter(c => c.role === 'base' || c.role === 'equiv').map(c => [c.id, c.code])];
    for (const [ou, code] of lignes) for (const brute of String(code || '').split(/\n|;(?=(?:[^"']*["'][^"']*["'])*[^"']*$)/)) {
      const l = norm(sansCom(brute)); if (!l || /^[A-Za-z_.][A-Za-z0-9_.]*$/.test(l) || /^[{}()]+$/.test(l)) continue;
      if (vus.has(l)) continue; vus.add(l);
      if (!trouve(l)) hors.push(`${N.id} ${ou === 'prélude' ? 'prélude' : ou.replace(N.id + ' ', '')} : ${sansCom(brute).trim()}`);
    }
  }
  console.log(hors.length ? `\nCode absent des notebooks (${hors.length} lignes) :\n- ` + hors.join('\n- ') : `\nTout le code juste vient des notebooks (${cellules.length} cellules lues).`);
}
if (resume.length) console.log(resume.join('\n'));
if (webr.length) console.log(`\nÀ vérifier dans webR (${webr.length}) :\n- ` + webr.join('\n- '));
if (avert.length) console.log(`\nAvertissements (${avert.length}) :\n- ` + avert.join('\n- '));
if (erreurs.length) { console.log(`\nERREURS (${erreurs.length}) :\n- ` + erreurs.join('\n- ')); process.exitCode = 1; }
else console.log(`\nAucune erreur (${niveaux.length} niveau${niveaux.length > 1 ? 'x' : ''}).`);
fs.rmSync(tmp, { recursive: true, force: true });
