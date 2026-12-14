'use strict';

/* =========================================================
   Lista — a shopping list that sorts itself by shop area (PWA)
   Everything lives in this device's localStorage.
   Nothing is sent anywhere.
   ========================================================= */

const DATA_KEY = 'lista-v1';
const SETTINGS_KEY = 'lista-settings';
const COFFEE_URL = 'https://buymeacoffee.com/gionzana';
const MORE_APPS_URL = 'https://rb-gith.github.io/';
const NAME_LEN = 80, NOTE_LEN = 500, AREA_LEN = 40;
const MAX_HISTORY = 400, MAX_LEARNED = 400, MAX_SUGGEST = 4;
const AREA_KEYS = ['fruit', 'bakery', 'dairy', 'meat', 'pantry', 'frozen', 'drinks', 'home', 'care', 'other'];

const $ = sel => document.querySelector(sel);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const pad = n => String(n).padStart(2, '0');
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const isDate = k => typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k);
const capital = s => s ? s.charAt(0).toLocaleUpperCase() + s.slice(1) : s;

/* ---------- Settings and language ---------- */
function cleanSettings(s) {
  s = s && typeof s === 'object' ? s : {};
  return {
    lang: s.lang === 'en' || s.lang === 'it' ? s.lang : null,
    lastBackup: isDate(s.lastBackup) ? s.lastBackup : null,
  };
}
let settings = cleanSettings(null);
try { settings = cleanSettings(JSON.parse(localStorage.getItem(SETTINGS_KEY))); } catch (e) { /* use the defaults */ }
function saveSettings() {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) { /* storage blocked */ }
}
const phoneLang = navigator.language || '';
let lang = settings.lang || (/^it\b/i.test(phoneLang) ? 'it' : 'en');
const tr = (key, ...args) => args.reduce((s, a) => s.replace('{}', () => a), TEXT[lang][key]);
const locale = () => phoneLang.toLowerCase().startsWith(lang) ? phoneLang : lang === 'it' ? 'it-IT' : 'en-GB';
function setLang(next) {
  lang = next;
  settings.lang = next;
  saveSettings();
  staticText();
  render();
}

/* ---------- Recognising words ----------
   "2 kg Tomatoes!" → "tomatoes": lower case, no accents, no quantity, no little words. */
const STOP = new Set(['di', 'da', 'del', 'della', 'dello', 'dei', 'degli', 'delle', 'al', 'alla', 'allo', 'ai', 'per', 'il', 'lo',
  'la', 'i', 'gli', 'le', 'un', 'una', 'uno', 'd', 'l', 'of', 'for', 'the', 'a', 'an', 'and', 'e', 'con', 'with', 'some', 'x']);
const UNITS = '(?:x|kg|g|gr|hg|l|lt|ml|cl|pz|pcs|pack|packs|conf|bottles?|bottiglie|cans?|lattine|boxes?|scatole|vasetti|jars?)';
const LEAD_QTY = new RegExp(`^(?:\\d+(?:[.,]\\d+)?\\s*${UNITS}?\\.?\\s+|x\\s*\\d+\\s+)+`);
const TAIL_QTY = new RegExp(`(?:\\s+(?:x\\s*)?\\d+(?:[.,]\\d+)?\\s*${UNITS}?\\.?)+$`);
function norm(s) {
  return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9.,]+/g, ' ').replace(/\s+/g, ' ').trim();
}
/* The thing itself, with the quantity taken off but still readable: "2 kg tomatoes" → "tomatoes" */
function withoutQty(typed) {
  const t = typed.trim();
  const lead = t.match(new RegExp(LEAD_QTY.source, 'i'));
  let s = lead ? t.slice(lead[0].length) : t;
  const tail = s.match(new RegExp(TAIL_QTY.source, 'i'));
  if (tail && tail.index > 0) s = s.slice(0, tail.index);
  return s.trim() || t;
}
function core(typed) {
  return norm(withoutQty(typed)).replace(/[.,]/g, ' ').split(' ').filter(w => w && !STOP.has(w)).join(' ');
}
const stem = w => w.length >= 4 && /[aeios]$/.test(w) ? w.slice(0, -1) : w;
const wordIndex = new Map(), stemIndex = new Map();
Object.keys(WORDS).forEach(area => {
  WORDS[area].split(/[\s;]+/).filter(Boolean).forEach(raw => {
    const c = core(raw.replace(/-/g, ' '));
    if (!c || wordIndex.has(c)) return;
    wordIndex.set(c, area);
    if (!c.includes(' ') && !stemIndex.has(stem(c))) stemIndex.set(stem(c), area);
  });
});
function englishSingulars(w) {
  const out = [];
  if (w.endsWith('ies')) out.push(w.slice(0, -3) + 'y');
  if (w.endsWith('es')) out.push(w.slice(0, -2));
  if (w.endsWith('s')) out.push(w.slice(0, -1));
  return out;
}
function knownWord(w) {
  if (wordIndex.has(w)) return wordIndex.get(w);
  for (const s of englishSingulars(w)) if (wordIndex.has(s)) return wordIndex.get(s);
  return stemIndex.get(stem(w)) || null;
}
const FROZEN = new Set(['frozen', 'surgelati', 'surgelato', 'surgelata', 'surgelate', 'congelato', 'congelati', 'congelata', 'congelate']);
const IT_LINKS = /(^| )(di|d|del|della|dello|dei|delle|al|alla|allo|ai|per|con|da) /;
const EN_LINKS = /(^| )(of|with|for) /;
/* Which area a thing belongs to (an area key from WORDS, or null).
   raw is the typed text, used to tell "latte di mandorla" from "almond milk". */
function guessKey(c, raw) {
  if (!c) return null;
  if (wordIndex.has(c)) return wordIndex.get(c);
  const words = c.split(' ');
  if (words.some(w => FROZEN.has(w))) return 'frozen';
  for (let n = 0; n < words.length - 1; n++) {
    const two = words[n] + ' ' + words[n + 1];
    if (wordIndex.has(two)) return wordIndex.get(two);
  }
  /* English puts the main word last ("almond milk"), Italian first ("latte di mandorla") */
  const r = ' ' + norm(raw || c).replace(/[.,]/g, ' ') + ' ';
  const italian = IT_LINKS.test(r) ? true : EN_LINKS.test(r) ? false : lang === 'it';
  const order = italian ? words : words.slice().reverse();
  for (const w of order) { const k = knownWord(w); if (k) return k; }
  return null;
}

/* ---------- The list ----------
   areas: [{ id, key, name }]   items: [{ id, name, note, area, done, added }]
   learned: { '#core': areaId }  — where the user moved a thing, used first next time
   history: { '#core': { name, n, t } } — what was added before, for suggestions
   A ready-made area keeps its key and an empty name, so it follows the language until renamed. */
let data = freshData();
const areaName = a => a.name || (a.key && TEXT[lang]['a_' + a.key]) || '?';
const areaById = id => data.areas.find(a => a.id === id);
const otherArea = () => data.areas.find(a => a.key === 'other') || data.areas[data.areas.length - 1];
const itemById = id => data.items.find(i => i.id === id);

function freshData() {
  return { areas: AREA_KEYS.map(k => ({ id: uid() + k, key: k, name: '' })), items: [], learned: {}, history: {} };
}
function areaFor(name) {
  const c = core(name);
  const learnt = data.learned['#' + c];
  if (learnt && areaById(learnt)) return learnt;
  const key = guessKey(c, name);
  const a = key && data.areas.find(x => x.key === key);
  return (a || otherArea()).id;
}

/* Everything read from storage or a backup file is reduced to known fields and types */
const text = (v, max) => typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, max) : '';
const cleanId = v => typeof v === 'string' && /^[\w-]{1,60}$/.test(v) ? v : null;
const plainKey = k => typeof k === 'string' && k.length <= NAME_LEN + 1 && k.charAt(0) === '#';
function cleanData(d) {
  d = d && typeof d === 'object' ? d : {};
  const areas = [], seen = new Set();
  (Array.isArray(d.areas) ? d.areas : []).forEach(a => {
    if (!a || typeof a !== 'object') return;
    const id = cleanId(a.id) || uid();
    const key = typeof a.key === 'string' && AREA_KEYS.includes(a.key) ? a.key : null;
    const name = text(a.name, AREA_LEN);
    if (seen.has(id) || (!key && !name) || (key === 'other' && areas.some(x => x.key === 'other'))) return;
    seen.add(id);
    areas.push({ id, key, name });
  });
  /* "Other" always exists and is always last */
  let other = areas.find(a => a.key === 'other');
  if (other) areas.splice(areas.indexOf(other), 1);
  else { other = { id: uid() + 'other', key: 'other', name: '' }; seen.add(other.id); }
  areas.push(other);

  const items = [], seenItems = new Set();
  (Array.isArray(d.items) ? d.items : []).forEach(i => {
    if (!i || typeof i !== 'object') return;
    const id = cleanId(i.id) || uid();
    const name = text(i.name, NAME_LEN);
    if (seenItems.has(id) || !name) return;
    seenItems.add(id);
    items.push({
      id, name,
      note: typeof i.note === 'string' ? i.note.trim().slice(0, NOTE_LEN) : '',
      area: seen.has(i.area) ? i.area : other.id,
      done: i.done === true,
      added: Number(i.added) || Date.now(),
    });
  });

  const learned = {};
  if (d.learned && typeof d.learned === 'object') {
    Object.keys(d.learned).slice(0, MAX_LEARNED).forEach(k => { if (plainKey(k) && seen.has(d.learned[k])) learned[k] = d.learned[k]; });
  }
  const history = {};
  if (d.history && typeof d.history === 'object') {
    Object.keys(d.history).slice(0, MAX_HISTORY).forEach(k => {
      const h = d.history[k];
      const name = h && text(h.name, NAME_LEN);
      if (plainKey(k) && name) history[k] = { name, n: Math.max(1, Math.min(9999, Math.round(Number(h.n)) || 1)), t: Number(h.t) || 0 };
    });
  }
  return { areas, items, learned, history };
}
const copyData = () => JSON.parse(JSON.stringify(data));

let askedPersist = false;
function save(next) {
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(next));
  } catch (e) {
    toast(tr('saveFailed'));
    return false;
  }
  data = next;
  if (!askedPersist) {
    /* Ask the browser not to clear the list when the phone runs low on space */
    askedPersist = true;
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  }
  return true;
}

/* ---------- Navigation: each page is a history entry, so the phone's back button works ---------- */
const ui = { route: null, y: 0, flash: null };
history.scrollRestoration = 'manual';
const depth = () => (history.state && history.state.d) || 0;
function go(hash) {
  history.pushState({ d: depth() + 1 }, '', '#' + hash);
  render();
}
function back() {
  if (depth() > 0) { history.back(); return; }
  history.replaceState({ d: 0 }, '', location.pathname + location.search);
  render();
}
addEventListener('popstate', render);
function currentRoute() {
  const [name, arg] = location.hash.slice(1).split('/');
  return { name: name || 'home', arg: arg ? decodeURIComponent(arg) : null };
}

/* ---------- Rendering ----------
   The home page and its add box are built once, so typing is never interrupted
   and the keyboard stays open; only the list under it is redrawn. */
const home = $('#home'), page = $('#page'), listEl = $('#list'), addInput = $('#add-input'), suggEl = $('#sugg');
function staticText() {
  document.documentElement.lang = lang;
  $('#home-title').textContent = tr('title');
  $('#menu-btn').setAttribute('aria-label', tr('menu'));
  addInput.placeholder = tr('addPlaceholder');
  $('#add-btn').setAttribute('aria-label', tr('addBtn'));
}
function render() {
  const key = location.hash;
  const sameRoute = key === ui.route;
  if (ui.route === '') ui.y = scrollY;
  if (!sameRoute) closeSheet();
  const { name, arg } = currentRoute();
  if (name === 'home') {
    page.hidden = true; page.innerHTML = '';
    home.hidden = false;
    renderList();
  } else {
    if (name === 'item' && itemById(arg)) page.innerHTML = itemHtml(itemById(arg));
    else if (name === 'menu') page.innerHTML = menuHtml();
    else { back(); return; }
    home.hidden = true;
    page.hidden = false;
  }
  const wasRoute = ui.route;
  ui.route = key;
  if (!sameRoute) scrollTo(0, name === 'home' ? ui.y : 0);
  if (wasRoute === null && name === 'home') addInput.focus();
}

const creditHtml = () => `<footer class="credit">
  <p>${tr('madeBy')} · <a href="${COFFEE_URL}" target="_blank" rel="noopener">${tr('coffee')}</a></p>
  <p>${tr('moreApps')} <a href="${MORE_APPS_URL}" target="_blank" rel="noopener">${tr('moreAppsLink')}</a></p>
</footer>`;

function itemsIn(areaId) {
  const inArea = data.items.filter(i => i.area === areaId);
  return inArea.filter(i => !i.done).sort((a, b) => a.added - b.added)
    .concat(inArea.filter(i => i.done).sort((a, b) => a.added - b.added));
}
function rowHtml(i) {
  return `<div class="row${i.done ? ' done' : ''}" data-row="${esc(i.id)}">
    <button class="tick" data-act="tick" data-id="${esc(i.id)}" role="checkbox" aria-checked="${i.done}" aria-label="${esc(tr('tick'))}: ${esc(i.name)}"><span class="circle"></span></button>
    <button class="nm" data-act="open" data-id="${esc(i.id)}" aria-label="${esc(tr('openItem', i.name))}"><span class="nm-text">${esc(i.name)}</span>${i.note ? `<span class="nt">${esc(i.note)}</span>` : ''}</button>
  </div>`;
}
function renderList() {
  const toBuy = data.items.filter(i => !i.done).length;
  const bought = data.items.length - toBuy;
  const body = data.areas.map(a => {
    const rows = itemsIn(a.id);
    return `<section class="area${rows.length ? '' : ' empty'}">
      <h2>${esc(areaName(a))}</h2>
      ${rows.map(rowHtml).join('')}
    </section>`;
  }).join('');
  listEl.innerHTML = `
    <p class="status">${!data.items.length ? '' : toBuy ? esc(tr('toBuy', toBuy)) : '✓ ' + esc(tr('allBought'))}</p>
    ${data.items.length ? '' : `<p class="hint">${esc(tr('emptyList'))}</p>`}
    ${body}
    ${bought ? `<div class="clear-wrap"><button class="clear-btn" data-act="clear">${esc(tr('clearBought', bought))}</button></div>` : ''}
    ${data.items.length ? `<p class="tip">${esc(tr('tapTip'))}</p>` : ''}
    ${creditHtml()}`;
  if (ui.flash) {
    const row = listEl.querySelector(`[data-row="${CSS.escape(ui.flash)}"]`);
    ui.flash = null;
    if (row) {
      row.classList.add('flash');
      row.scrollIntoView({ block: 'nearest' });
    }
  }
}

/* ---------- Adding ---------- */
function suggestions(typed) {
  const c = norm(typed);
  if (!c) return [];
  const onList = new Set(data.items.filter(i => !i.done).map(i => core(i.name)));
  const found = [];
  Object.keys(data.history).forEach(k => {
    const h = data.history[k];
    if (onList.has(k.slice(1))) return;
    const n = norm(h.name);
    if (n === c) return;
    if (n.startsWith(c) || n.includes(' ' + c)) found.push(h);
  });
  return found.sort((a, b) => b.n - a.n || b.t - a.t).slice(0, MAX_SUGGEST);
}
function showSuggestions() {
  const list = suggestions(addInput.value);
  suggEl.innerHTML = list.map(h => `<button type="button" class="chip" data-act="sugg" data-name="${esc(h.name)}">${esc(h.name)}</button>`).join('');
  suggEl.hidden = !list.length;
}
function addItem(typedRaw) {
  const typed = capital(text(typedRaw, NAME_LEN));
  if (!typed) return;
  const c = core(typed) || norm(typed);
  const twin = data.items.find(i => norm(i.name) === norm(typed));
  const next = copyData();
  let id, msg;
  if (twin && !twin.done) {
    ui.flash = twin.id;
    renderList();
    toast(tr('alreadyOn', twin.name));
    return;
  }
  if (twin) {
    /* Bought before and still on the list: just untick it */
    id = twin.id;
    const it = next.items.find(i => i.id === id);
    it.done = false;
    it.added = Date.now();
    msg = tr('backOnList', twin.name);
  } else {
    id = uid();
    next.items.push({ id, name: typed, note: '', area: areaFor(typed), done: false, added: Date.now() });
  }
  /* Remember it for suggestions, without the quantity */
  const hk = '#' + c;
  const old = next.history[hk];
  next.history[hk] = { name: capital(withoutQty(typed)), n: old ? Math.min(9999, old.n + 1) : 1, t: Date.now() };
  const keys = Object.keys(next.history);
  if (keys.length > MAX_HISTORY) {
    keys.sort((a, b) => next.history[a].t - next.history[b].t).slice(0, keys.length - MAX_HISTORY).forEach(k => delete next.history[k]);
  }
  if (!save(next)) return;
  ui.flash = id;
  renderList();
  const it = itemById(id);
  if (msg) toast(msg);
  else toast(tr('movedTo', it.name, areaName(areaById(it.area))), tr('change'), () => openAreaSheet(id), 4500);
}
function submitAdd() {
  const v = addInput.value;
  addInput.value = '';
  showSuggestions();
  addItem(v);
  addInput.focus();
}

/* ---------- Ticking and clearing ---------- */
function toggle(id) {
  const next = copyData();
  const it = next.items.find(i => i.id === id);
  if (!it) return;
  it.done = !it.done;
  if (!save(next)) return;
  renderList();
  if (it.done && next.items.every(i => i.done)) toast(tr('allBought'));
}
function clearBought() {
  const before = copyData();
  const next = copyData();
  next.items = next.items.filter(i => !i.done);
  if (!save(next)) return;
  renderList();
  toast(tr('cleared'), tr('undo'), () => { if (save(before)) renderList(); }, 6000);
}

/* ---------- Moving a thing to another area (and learning it) ---------- */
const sheet = $('#sheet');
function openAreaSheet(id) {
  const it = itemById(id);
  if (!it) return;
  sheet.innerHTML = `<h3>${esc(tr('moveTitle', it.name))}</h3>
    <div class="area-pick">${data.areas.map(a => `<button class="${a.id === it.area ? 'on' : ''}" data-act="pick-area" data-id="${esc(id)}" data-area="${esc(a.id)}">${esc(areaName(a))}</button>`).join('')}</div>
    <div class="btns"><button class="btn" data-act="sheet-close">${esc(tr('cancel'))}</button></div>`;
  sheet.showModal();
}
function learn(next, name, areaId) {
  next.learned['#' + (core(name) || norm(name))] = areaId;
  const keys = Object.keys(next.learned);
  if (keys.length > MAX_LEARNED) delete next.learned[keys[0]];
}
function moveItem(id, areaId) {
  const next = copyData();
  const it = next.items.find(i => i.id === id);
  if (!it || !next.areas.some(a => a.id === areaId)) return;
  it.area = areaId;
  learn(next, it.name, areaId);
  if (!save(next)) return;
  closeSheet();
  ui.flash = id;
  render();
  toast(tr('movedTo', it.name, areaName(areaById(areaId))));
}
function closeSheet() { if (sheet.open) sheet.close(); }

/* ---------- The item page ---------- */
function itemHtml(it) {
  return `<form id="item-form" novalidate data-id="${esc(it.id)}">
    <header class="topbar form-bar">
      <button type="button" class="link-btn" data-act="back">${esc(tr('cancel'))}</button>
      <h2>${esc(tr('item'))}</h2>
      <button class="save-pill">${esc(tr('save'))}</button>
    </header>
    <label class="field"><span>${esc(tr('name'))}</span>
      <input type="text" name="name" value="${esc(it.name)}" maxlength="${NAME_LEN}" placeholder="${esc(tr('namePlaceholder'))}" autocomplete="off"></label>
    <p class="error" id="name-error" hidden>${esc(tr('nameError'))}</p>
    <label class="field"><span>${esc(tr('area'))}</span><select name="area">${data.areas.map(a => `<option value="${esc(a.id)}" ${a.id === it.area ? 'selected' : ''}>${esc(areaName(a))}</option>`).join('')}</select></label>
    <label class="field"><span>${esc(tr('note'))}</span>
      <textarea name="note" rows="3" maxlength="${NOTE_LEN}" placeholder="${esc(tr('notePlaceholder'))}">${esc(it.note)}</textarea></label>
    <div class="btns center"><button type="button" class="btn danger" data-act="delete-item" data-id="${esc(it.id)}">${esc(tr('deleteItem'))}</button></div>
  </form>`;
}
function submitItem(form) {
  const old = itemById(form.dataset.id);
  if (!old) { back(); return; }
  const name = capital(text(form.elements.name.value, NAME_LEN));
  if (!name) {
    $('#name-error').hidden = false;
    form.elements.name.focus();
    return;
  }
  const next = copyData();
  const it = next.items.find(i => i.id === old.id);
  const area = next.areas.some(a => a.id === form.elements.area.value) ? form.elements.area.value : it.area;
  it.name = name;
  it.note = form.elements.note.value.trim().slice(0, NOTE_LEN);
  if (area !== old.area) learn(next, name, area);
  it.area = area;
  if (!save(next)) return;
  toast(tr('saved'));
  back();
}
function deleteItem(id) {
  const it = itemById(id);
  if (!it) return;
  const before = copyData();
  const next = copyData();
  next.items = next.items.filter(i => i.id !== id);
  if (!save(next)) return;
  back();
  toast(tr('deleted', it.name), tr('undo'), () => { if (save(before)) render(); }, 6000);
}

/* ---------- Areas: add and rename in a small sheet ---------- */
function openAreaForm(area) {
  sheet.innerHTML = `<form id="area-form" novalidate data-id="${area ? esc(area.id) : ''}">
    <h3>${esc(tr(area ? 'renameArea' : 'newArea'))}</h3>
    <label class="field"><span>${esc(tr('areaName'))}</span>
      <input type="text" name="aname" value="${area ? esc(areaName(area)) : ''}" maxlength="${AREA_LEN}" placeholder="${esc(tr('areaPlaceholder'))}" autocomplete="off"></label>
    <p class="error" id="area-error" hidden>${esc(tr('areaError'))}</p>
    <div class="btns">
      <button type="button" class="btn" data-act="sheet-close">${esc(tr('cancel'))}</button>
      <button class="btn primary grow">${esc(tr('save'))}</button>
    </div>
  </form>`;
  sheet.showModal();
  sheet.querySelector('input').focus();
}
function submitArea(form) {
  const typed = text(form.elements.aname.value, AREA_LEN);
  if (!typed) { $('#area-error').hidden = false; return; }
  const next = copyData();
  const old = form.dataset.id && next.areas.find(a => a.id === form.dataset.id);
  if (old) {
    /* A ready-made area renamed back to its own name follows the language again */
    old.name = old.key && typed === TEXT[lang]['a_' + old.key] ? '' : typed;
  } else {
    next.areas.splice(next.areas.length - 1, 0, { id: uid(), key: null, name: typed });
  }
  if (!save(next)) return;
  closeSheet();
  render();
}
function moveAreaUp(id) {
  const next = copyData();
  const at = next.areas.findIndex(a => a.id === id);
  if (at < 1 || next.areas[at].key === 'other') return;
  [next.areas[at - 1], next.areas[at]] = [next.areas[at], next.areas[at - 1]];
  if (save(next)) render();
}
function deleteArea(id) {
  const a = areaById(id);
  if (!a || a.key === 'other') return;
  const inside = data.items.filter(i => i.area === id).length;
  if (!confirm(inside ? tr('confirmDeleteArea', areaName(a), inside) : tr('confirmDeleteAreaEmpty', areaName(a)))) return;
  const next = copyData();
  const other = next.areas.find(x => x.key === 'other');
  next.areas = next.areas.filter(x => x.id !== id);
  next.items.forEach(i => { if (i.area === id) i.area = other.id; });
  Object.keys(next.learned).forEach(k => { if (next.learned[k] === id) delete next.learned[k]; });
  if (save(next)) render();
}

/* ---------- Menu ---------- */
function menuHtml() {
  const last = settings.lastBackup
    ? ' ' + tr('backupLast', new Date(settings.lastBackup + 'T12:00').toLocaleDateString(locale(), { dateStyle: 'medium' })) : '';
  const rows = data.areas.map((a, n) => {
    const isOther = a.key === 'other';
    const count = data.items.filter(i => i.area === a.id).length;
    return `<li>
      <span class="area-name">${esc(areaName(a))}${count ? ` <span class="sub">${count}</span>` : ''}</span>
      ${n && !isOther ? `<button class="mini" data-act="area-up" data-id="${esc(a.id)}" aria-label="${esc(tr('moveUp', areaName(a)))}">↑</button>` : '<span class="mini-gap"></span>'}
      <button class="mini" data-act="area-rename" data-id="${esc(a.id)}">${esc(tr('rename'))}</button>
      ${isOther ? '<span class="mini-gap"></span>' : `<button class="mini danger-text" data-act="area-delete" data-id="${esc(a.id)}" aria-label="${esc(tr('deleteArea', areaName(a)))}">×</button>`}
    </li>`;
  }).join('');
  return `<header class="topbar">
      <button class="icon-btn" data-act="back" aria-label="${esc(tr('back'))}">‹</button>
      <h2>${esc(tr('menu'))}</h2>
    </header>
    <div class="menu">
    <h3>${esc(tr('language'))}</h3>
    <div class="seg">
      <button data-act="lang" data-lang="en" aria-pressed="${lang === 'en'}">English</button>
      <button data-act="lang" data-lang="it" aria-pressed="${lang === 'it'}">Italiano</button>
    </div>
    <h3>${esc(tr('areas'))}</h3>
    <p class="note">${esc(tr('areasNote'))}</p>
    <ul class="area-list">${rows}</ul>
    <button class="btn" data-act="area-new">+ ${esc(tr('newArea'))}</button>
    <h3>${esc(tr('suggestions'))}</h3>
    <p class="note">${esc(tr('suggestionsNote', Object.keys(data.history).length))}</p>
    <button class="btn" data-act="forget">${esc(tr('forget'))}</button>
    <h3>${esc(tr('backup'))}</h3>
    <p class="note">${esc(tr('backupNote') + last)}</p>
    <div class="btns">
      <button class="btn primary" data-act="export">${esc(tr('exportBackup'))}</button>
      <label class="btn">${esc(tr('importBackup'))}<input type="file" accept=".json,application/json" id="import-file" hidden></label>
    </div>
    <section class="danger-zone">
      <h3>${esc(tr('resetList'))}</h3>
      <p class="note">${esc(tr('resetNote'))}</p>
      <button class="btn danger" data-act="reset">${esc(tr('resetList'))}</button>
    </section>
    <p class="note privacy">${esc(tr('privacy'))}</p>
    ${creditHtml()}
    </div>`;
}
function forget() {
  if (!confirm(tr('confirmForget'))) return;
  const next = copyData();
  next.history = {};
  next.learned = {};
  if (save(next)) { toast(tr('forgotten')); render(); }
}
function exportBackup() {
  try {
    const out = { app: 'lista', version: 1, areas: data.areas, items: data.items, learned: data.learned, history: data.history };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' }));
    const stamp = todayKey();
    a.download = `lista-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    settings.lastBackup = stamp;
    saveSettings();
    toast(tr('backupSaved'));
    render();
  } catch (e) {
    toast(tr('backupFailed'));
  }
}
async function importBackup(file) {
  let d;
  try {
    if (file.size > 5e6) throw new Error('too big');
    d = JSON.parse(await file.text());
    if (!d || d.app !== 'lista' || !Array.isArray(d.items)) throw new Error('bad data');
  } catch (e) {
    toast(tr('notBackup'));
    return;
  }
  if (!confirm(tr('confirmImport'))) return;
  if (!save(cleanData(d))) return;
  settings.lastBackup = todayKey();
  saveSettings();
  toast(tr('backupRestored'));
  render();
}
function resetAll() {
  if (!confirm(tr('confirmReset'))) return;
  if (save(freshData())) { toast(tr('resetDone')); render(); }
}

/* ---------- Toast, with an optional button (Change, Undo) ---------- */
let toastTimer, toastAction = null;
const toastEl = $('#toast');
function toast(msg, actionLabel, action, ms) {
  toastEl.querySelector('.toast-msg').textContent = msg;
  const btn = toastEl.querySelector('.toast-btn');
  btn.hidden = !actionLabel;
  btn.textContent = actionLabel || '';
  toastAction = action || null;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, ms || 2600);
}
function hideToast() {
  clearTimeout(toastTimer);
  toastEl.hidden = true;
  toastAction = null;
}

/* ---------- Events ---------- */
/* Tapping a suggestion or + must not take the focus from the box, or the keyboard would close */
document.addEventListener('pointerdown', e => {
  if (e.target.closest('.chip, #add-btn')) e.preventDefault();
});
addInput.addEventListener('input', showSuggestions);

document.addEventListener('click', e => {
  if (e.target.closest('.toast-btn')) {
    const act = toastAction;
    hideToast();
    if (act) act();
    return;
  }
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const id = b.dataset.id;
  switch (b.dataset.act) {
    case 'back': back(); break;
    case 'menu': go('menu'); break;
    case 'tick': toggle(id); break;
    case 'open': if (itemById(id)) go('item/' + encodeURIComponent(id)); break;
    case 'sugg': addInput.value = ''; showSuggestions(); addItem(b.dataset.name); addInput.focus(); break;
    case 'clear': clearBought(); break;
    case 'pick-area': moveItem(id, b.dataset.area); break;
    case 'sheet-close': closeSheet(); break;
    case 'delete-item': deleteItem(id); break;
    case 'area-new': openAreaForm(null); break;
    case 'area-rename': { const a = areaById(id); if (a) openAreaForm(a); break; }
    case 'area-up': moveAreaUp(id); break;
    case 'area-delete': deleteArea(id); break;
    case 'forget': forget(); break;
    case 'lang': setLang(b.dataset.lang); break;
    case 'export': exportBackup(); break;
    case 'reset': resetAll(); break;
  }
});
sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });

document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'add-form') submitAdd();
  else if (e.target.id === 'item-form') submitItem(e.target);
  else if (e.target.id === 'area-form') submitArea(e.target);
});
document.addEventListener('input', e => {
  if (e.target.name === 'name' && $('#name-error')) $('#name-error').hidden = true;
  if (e.target.name === 'aname' && $('#area-error')) $('#area-error').hidden = true;
});
document.addEventListener('change', e => {
  if (e.target.id === 'import-file') {
    const file = e.target.files[0];
    e.target.value = '';
    if (file) importBackup(file);
  }
});

/* ---------- Start ---------- */
(() => {
  staticText();
  let saved = null;
  try {
    saved = localStorage.getItem(DATA_KEY);
    data = saved ? cleanData(JSON.parse(saved)) : freshData();
  } catch (e) {
    if (saved === null) {
      home.hidden = true;
      page.hidden = false;
      page.innerHTML = `<p class="hint">${esc(tr('storageError'))}</p>`;
      return;
    }
    data = freshData();
  }
  render();
})();

/* ---------- Offline support ---------- */
if ('serviceWorker' in navigator) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) location.reload(); });
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
