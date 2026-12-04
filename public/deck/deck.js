// Stream Deck : grille de boutons par pages, configurables directement ici (mode édition).
// Un appui envoie seulement l'id du bouton ; le serveur rejoue l'action enregistrée (routes/deck.js).

const $ = (id) => document.getElementById(id);

// Types d'actions : catégorie, libellé, champs à remplir, et icône/texte proposés par défaut.
// options : nom d'une liste venant de /api/admin/deck/options (ou tableau fixe) ;
// free : saisie libre autorisée (avec suggestions), utile quand OBS n'est pas connecté.
const ACTIONS = {
  'obs.scene': { cat: 'obs', label: 'Changer de scène', icon: '🎬', fields: [{ k: 'scene', label: 'Scène', options: 'scenes', free: true }],
    hint: "Le bouton s'allume quand cette scène est à l'écran." },
  'obs.mute': { cat: 'obs', label: 'Couper / réactiver un son (micro, musique…)', icon: '🎙️', fields: [{ k: 'input', label: 'Source audio', options: 'inputs', free: true }],
    hint: 'Le bouton affiche « COUPÉ » quand le son est coupé.' },
  'obs.source': { cat: 'obs', label: 'Afficher / masquer une source', icon: '👁️', fields: [
    { k: 'scene', label: 'Scène', options: 'scenes', free: true },
    { k: 'source', label: 'Source (dans cette scène)', options: 'sources', free: true }],
    hint: "Le bouton s'allume quand la source est visible." },
  'obs.stream': { cat: 'obs', label: 'Lancer / arrêter le stream', icon: '🔴', fields: [], confirm: true,
    hint: 'Demande une confirmation avant de lancer ou couper le live.' },
  'obs.record': { cat: 'obs', label: "Lancer / arrêter l'enregistrement", icon: '⏺️', fields: [] },

  'bot.command': { cat: 'bot', label: 'Son, vidéo ou réaction animée (commandes de tchat)', icon: '🔊', fields: [{ k: 'commandId', label: 'Commande', options: 'commands' }],
    hint: 'Joue le son, la vidéo ou la réaction (ex. !gg) sur ton overlay, sans attendre le délai entre deux utilisations. Crée-les dans le dashboard → Commandes de tchat.' },
  'bot.graffiti': { cat: 'bot', label: 'Graffiti', icon: '🎨', fields: [{ k: 'act', label: 'Action', options: [['toggle', 'Ouvrir / fermer le dessin au chat'], ['reset', 'Effacer tout le dessin']] }],
    hint: "« Ouvrir / fermer » s'allume quand le chat peut dessiner. « Effacer » demande une confirmation." },
  'bot.alert': { cat: 'bot', label: 'Alerte de test (visible en live)', icon: '🎉', fields: [{ k: 'eventType', label: 'Alerte', options: 'alerts' }],
    hint: "Affiche une fausse alerte sur le vrai overlay (visible par tes viewers)." },
  'bot.timer': { cat: 'bot', label: 'Chronomètre (début / pause)', icon: '⏱️', fields: [
    { k: 'timerId', label: 'Chronomètre', options: 'timers' },
    { k: 'mode', label: 'Action', options: [['start', 'Démarrer'], ['stop', 'Arrêter']] }] },
  'bot.clip': { cat: 'bot', label: 'Créer un clip', icon: '🎞️', fields: [], hint: 'Crée un vrai clip Twitch (il faut être en live).' },
  'bot.shoutout': { cat: 'bot', label: 'Shoutout', icon: '📣', fields: [{ k: 'login', label: 'Pseudo de la chaîne (vide = demandé à chaque appui)', placeholder: 'chaine_amie' }] },
  'bot.tama': { cat: 'bot', label: 'Mascotte (Tamagotchi)', icon: '🐾', fields: [{ k: 'act', label: 'Action', options: [
    ['feed', '🍖 Nourrir'], ['pet', '💜 Caresser / réchauffer l’œuf'], ['play', '⭐ Jouer'], ['wash', '🫧 Laver'], ['sleep', '💤 Dodo / réveil'], ['heal', '💊 Soigner']] }],
    hint: "Comme les commandes du chat, mais sans délai. Le bouton « Dodo » s'allume quand elle dort." },
  'bot.feed': { cat: 'bot', label: 'Nourrir la mascotte (ancien bouton)', icon: '🍪', fields: [] },
  'bot.board': { cat: 'bot', label: 'Activer / couper une zone de messages', icon: '📰', fields: [{ k: 'boardId', label: 'Zone de messages', options: 'boards' }],
    hint: "Le bouton s'allume quand la zone est active." },

  'chat.message': { cat: 'chat', label: 'Envoyer un message dans le chat', icon: '💬', fields: [{ k: 'text', label: 'Message', textarea: true, placeholder: 'Ex : Retrouve-moi sur Insta : …' }],
    hint: 'Envoyé avec ton compte Twitch (500 caractères max).' },

  'pc.open': { cat: 'pc', label: 'Ouvrir un programme ou un site', icon: '🚀', fields: [{ k: 'target', label: 'Site ou programme', placeholder: 'https://… ou C:\\Program Files\\…\\appli.exe' }],
    hint: "Astuce : pour un programme, clic droit sur son raccourci → « Copier en tant que chemin d'accès », puis colle ici (les guillemets sont retirés tout seuls)." },
  'pc.keys': { cat: 'pc', label: 'Raccourci clavier', icon: '⌨️', fields: [{ k: 'keys', label: 'Touches', placeholder: 'ctrl+shift+m' }],
    hint: 'Touches séparées par « + » : ctrl, shift, alt, win, a-z, 0-9, f1-f24, enter, esc, space, tab, flèches (up/down/left/right), playpause, next, prev, mute, volumeup, volumedown… Va à la fenêtre active, ou à l\'appli si c\'est un raccourci global (OBS, Discord…). Astuce : utilise f13-f24 comme raccourcis OBS/Discord, ils ne gênent rien d\'autre.' },
};
const ALERT_LABELS = { follow: 'Follow', subscribe: 'Sub', cheer: 'Cheer (bits)', raid: 'Raid', donation: 'Don' };
const EMOJIS = ['🎬', '☕', '🙋', '👋', '🎙️', '🔇', '🎵', '📷', '🔴', '⏺️', '🎉', '💜', '⭐', '🚀', '📣', '💬', '🔗', '⏱️', '🍪', '🎮', '🌙', '❄️', '🔥', '✨'];
// Palette néon (les anciennes couleurs restent valables : elles sont ravivées à l'affichage)
const COLORS = ['#b14cff', '#ff2bd6', '#00e5ff', '#4d7cff', '#39ff88', '#c6ff00', '#ffe600', '#ff8a00', '#ff3d71', '#ff5ea8', '#7a5cff', '#e0e0ff'];
const CAT_ICONS = { obs: '🎬', bot: '🤖', chat: '💬', pc: '🖥️' };

let deck = null; // { columns, obs, pages }
let lanUrls = [];
let pcActions = true;
let pageId = null;
let editing = false;
let options = null;
let activeState = {};
let editTarget = null; // { pageIndex, buttonIndex|null }
let toastTimer = null;
let pollTimer = null;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function api(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) { showLogin(); throw new Error('Session expirée, reconnecte-toi.'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Erreur ${res.status}`);
  return data;
}

function toast(msg, ok = false) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.toggle('ok', ok);
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, ok ? 1800 : 4500);
}

// ---------- Connexion ----------

function showLogin() {
  $('app').hidden = true;
  $('login').hidden = false;
  clearInterval(pollTimer);
  $('login-password').focus();
}

$('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('login-status').textContent = '';
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: $('login-password').value }),
  });
  if (res.ok) init();
  else $('login-status').textContent = res.status === 429 ? 'Trop de tentatives, réessaie dans quelques minutes.' : 'Mot de passe incorrect.';
});

// ---------- Chargement ----------

async function init() {
  let data;
  try {
    const res = await fetch('/api/admin/deck');
    if (res.status === 401) { showLogin(); return; }
    data = await res.json();
  } catch {
    document.body.innerHTML = '<p class="empty">Impossible de joindre le bot. Il est bien lancé sur ton PC ?</p>';
    return;
  }
  $('login').hidden = true;
  $('app').hidden = false;
  deck = data.deck;
  lanUrls = data.lanUrls;
  if (data.online) {
    $('set-urls-hint').textContent = "Version en ligne : ouvre cette adresse depuis n'importe où (Wi-Fi ou 4G), puis « Ajouter à l'écran d'accueil ». Le mot de passe est celui de ce dashboard en ligne.";
    $('set-urls-tip').textContent = "Ici, les boutons OBS et raccourcis PC ne marchent pas (la version en ligne ne peut pas atteindre ton PC). Pour tout piloter, utilise le deck du bot de ton PC, avec l'option « 🌐 Bot en ligne » dans ses réglages.";
  }
  pcActions = data.pcActions;
  const saved = localStorageGet('deck-page');
  pageId = deck.pages.some((p) => p.id === saved) ? saved : deck.pages[0].id;
  render();
  startPolling();
}

function localStorageGet(k) { try { return localStorage.getItem(k); } catch { return null; } }
function localStorageSet(k, v) { try { localStorage.setItem(k, v); } catch { /* navigation privée */ } }

const currentPage = () => deck.pages.find((p) => p.id === pageId) || deck.pages[0];

async function saveDeck() {
  const data = await api('PUT', '/api/admin/deck', { pages: deck.pages, columns: deck.columns, tileSize: deck.tileSize || 0 });
  deck = data.deck;
}

// ---------- Affichage ----------

// Disposition : taille fixe des touches (le nombre par ligne s'adapte à l'écran) ou N touches par ligne.
function applyLayout(columns, tileSize) {
  document.documentElement.style.setProperty('--columns', columns);
  document.documentElement.style.setProperty('--tile-size', `${tileSize || 120}px`);
  $('grid').classList.toggle('fixed-size', !!tileSize);
}

function render() {
  applyLayout(deck.columns, deck.tileSize);
  renderPages();
  renderGrid();
  $('edit-bar').hidden = !editing;
  $('edit-toggle').classList.toggle('on', editing);
  $('grid').classList.toggle('editing', editing);
}

function renderPages() {
  const nav = $('pages');
  nav.innerHTML = deck.pages.map((p) => `<button type="button" class="page-tab${p.id === currentPage().id ? ' active' : ''}" data-page="${esc(p.id)}">${esc(p.name)}</button>`).join('')
    + (editing ? '<button type="button" class="page-tab add" data-page-add>＋ Page</button>' : '');
}

function badgeFor(b, active) {
  const t = b.action.type;
  if (t === 'obs.mute') return active ? '<span class="badge live">COUPÉ</span>' : '';
  if (t === 'obs.stream') return active ? '<span class="badge live">EN LIVE</span>' : '';
  if (t === 'obs.record') return active ? '<span class="badge live">REC</span>' : '';
  if (t === 'bot.board' || t === 'obs.source') return `<span class="badge">${active ? 'ON' : 'OFF'}</span>`;
  return '';
}

// Police majuscule large : au-delà de 8 lettres d'affilée, on réduit le texte du bouton pour que le mot tienne.
function labelScale(label) {
  const longest = Math.max(0, ...String(label || '').split(/\s+/).map((w) => w.length));
  return longest > 8 ? ` style="--label-scale:${Math.max(0.55, 8 / longest).toFixed(2)}"` : '';
}

function tileHtml(b) {
  const has = Object.hasOwn(activeState, b.id);
  const active = activeState[b.id];
  // Micro coupé = mis en avant comme "actif" (rouge) ; les autres boutons à état sont grisés quand éteints.
  const cls = has ? (active ? ' active' : (b.action.type === 'obs.mute' ? '' : ' inactive')) : '';
  return `<button type="button" class="tile${cls}" data-id="${esc(b.id)}" style="--tile:${esc(b.color)}">
    ${badgeFor(b, active)}
    ${editing ? '<span class="tile-del" data-del title="Retirer ce bouton">✕</span>' : ''}
    <span class="tile-icon">${esc(b.icon || ACTIONS[b.action.type]?.icon || '')}</span>
    <span class="tile-label"${labelScale(b.label)}>${esc(b.label)}</span>
  </button>`;
}

function renderGrid() {
  const page = currentPage();
  const grid = $('grid');
  let html = page.buttons.map(tileHtml).join('');
  if (editing) html += '<button type="button" class="tile add" data-add><span class="tile-icon">＋</span><span class="tile-label">Ajouter</span></button>';
  else if (!page.buttons.length) html = '<p class="empty">Cette page est vide.<br>Touche ✏️ en haut pour ajouter tes boutons.</p>';
  grid.innerHTML = html;
}

// Met à jour uniquement les classes/badges (pas de reconstruction pendant un appui).
function applyActiveState() {
  if (editing) return;
  for (const el of $('grid').querySelectorAll('.tile[data-id]')) {
    const b = currentPage().buttons.find((x) => x.id === el.dataset.id);
    if (!b) continue;
    const tmp = document.createElement('div');
    tmp.innerHTML = tileHtml(b);
    const fresh = tmp.firstElementChild;
    el.className = fresh.className + [...el.classList].filter((c) => c.startsWith('flash') || c === 'busy').map((c) => ` ${c}`).join('');
    const oldBadge = el.querySelector('.badge');
    const newBadge = fresh.querySelector('.badge');
    if (oldBadge && !newBadge) oldBadge.remove();
    else if (newBadge && !oldBadge) el.prepend(newBadge);
    else if (newBadge && oldBadge && oldBadge.outerHTML !== newBadge.outerHTML) oldBadge.replaceWith(newBadge);
  }
}

// ---------- État en direct (OBS, zones de messages…) ----------

async function pollState() {
  if (document.hidden || !deck) return;
  try {
    const data = await api('GET', '/api/admin/deck/state');
    activeState = data.active;
    const pill = $('obs-pill');
    pill.className = `obs-pill ${data.obs.status}`;
    pill.hidden = data.obs.status === 'disabled';
    pill.title = data.obs.status === 'connected' ? 'Connecté à OBS' : (data.obs.message || 'OBS non connecté');
    pill.textContent = data.obs.status === 'connected' ? 'OBS ●' : 'OBS ✕';
    $('set-obs-status').textContent = obsStatusText(data.obs);
    const r = data.remote || { enabled: false };
    const rp = $('remote-pill');
    rp.hidden = !r.enabled;
    rp.className = `obs-pill ${r.error ? 'error' : 'connected'}`;
    rp.textContent = r.error ? 'En ligne ✕' : 'En ligne ●';
    rp.title = r.error || `Boutons « Bot » envoyés au bot en ligne (${r.url || ''})`;
    if (r.enabled) $('set-remote-status').textContent = r.error ? `❌ ${r.error}` : '✅ Connecté au bot en ligne.';
    applyActiveState();
  } catch { /* hors ligne : on réessaie au prochain tour */ }
}

function obsStatusText(o) {
  if (o.status === 'disabled') return 'Connexion à OBS désactivée.';
  if (o.status === 'connected') return `✅ Connecté à OBS${o.currentScene ? ` — scène actuelle : ${o.currentScene}` : ''}.`;
  if (o.status === 'connecting') return '⏳ Connexion à OBS…';
  return `❌ ${o.message || 'Non connecté.'}`;
}

function startPolling() {
  clearInterval(pollTimer);
  pollState();
  pollTimer = setInterval(pollState, 1500);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) pollState(); });

// ---------- Appui sur un bouton ----------

async function press(el, b) {
  if (el.classList.contains('busy')) return;
  const def = ACTIONS[b.action.type];
  const body = {};
  if (b.action.type === 'bot.shoutout' && !b.action.login) {
    const login = prompt('Shoutout pour quelle chaîne ?');
    if (!login) return;
    body.login = login.trim().replace(/^@/, '');
  }
  if (def?.confirm) {
    const live = activeState[b.id];
    if (!confirm(live ? 'Arrêter le stream ?' : 'Lancer le stream ?')) return;
  }
  if (b.action.type === 'bot.graffiti' && b.action.act === 'reset' && !confirm('Effacer tout le graffiti ?')) return;
  navigator.vibrate?.(15);
  el.classList.add('busy');
  try {
    const res = await api('POST', `/api/admin/deck/press/${encodeURIComponent(b.id)}`, body);
    flash(el, 'flash-ok');
    if (res?.text) toast(res.text, true); // réponse de la mascotte (« Miam ! 🍖 »…)
    setTimeout(pollState, 250);
  } catch (err) {
    flash(el, 'flash-err');
    navigator.vibrate?.([30, 40, 30]);
    toast(err.message);
  } finally {
    el.classList.remove('busy');
  }
}

function flash(el, cls) {
  el.classList.remove('flash-ok', 'flash-err');
  void el.offsetWidth; // relance l'animation
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), 700);
}

$('grid').addEventListener('click', async (e) => {
  const page = currentPage();
  if (e.target.closest('[data-add]')) { openEditor(deck.pages.indexOf(page), null); return; }
  const el = e.target.closest('.tile[data-id]');
  if (!el) return;
  const idx = page.buttons.findIndex((b) => b.id === el.dataset.id);
  if (idx < 0) return;
  // ✕ en mode édition : retire le bouton tout de suite
  if (editing && e.target.closest('[data-del]')) {
    const [removed] = page.buttons.splice(idx, 1);
    await persist();
    toast(`« ${removed.label || 'Bouton'} » retiré.`, true);
    return;
  }
  if (editing) openEditor(deck.pages.indexOf(page), idx);
  else press(el, page.buttons[idx]);
});

// ---------- Pages ----------

$('pages').addEventListener('click', async (e) => {
  if (e.target.closest('[data-page-add]')) {
    const name = prompt('Nom de la nouvelle page ?', 'Scènes');
    if (!name?.trim()) return;
    const page = { id: Math.random().toString(36).slice(2, 10), name: name.trim().slice(0, 30), buttons: [] };
    deck.pages.push(page);
    pageId = page.id;
    await persist();
    return;
  }
  const tab = e.target.closest('[data-page]');
  if (!tab) return;
  pageId = tab.dataset.page;
  localStorageSet('deck-page', pageId);
  render();
  applyActiveState();
});

async function persist() {
  try {
    await saveDeck();
    if (!deck.pages.some((p) => p.id === pageId)) pageId = deck.pages[0].id;
  } catch (err) {
    toast(`Pas enregistré : ${err.message}`);
  }
  render();
}

// ---------- Sélecteur de commandes (sons, vidéos, réactions) : cocher = bouton ajouté sur la page ----------

const CMD_TYPE_ICON = { sound: '🔔', video: '🎬', reaction: '✨' };
const CMD_TYPE_COLOR = { sound: '#2f6fde', video: '#d63f8c', reaction: '#5b3fd1' };

function commandTileLabel(c) {
  const name = (c.name || '').trim();
  const word = (c.command || '').replace(/^!/, '');
  return (name && name.length <= 16 ? name : word || name).slice(0, 40);
}

function renderCmdPicker() {
  const page = currentPage();
  const onPage = new Set(page.buttons.filter((b) => b.action.type === 'bot.command').map((b) => b.action.commandId));
  const q = $('cmd-picker-search').value.trim().toLowerCase();
  const list = (options?.commands || []).filter((c) => !q || c.label.toLowerCase().includes(q));
  $('cmd-picker-count').textContent = `${onPage.size} sur cette page`;
  $('cmd-picker-list').innerHTML = list.length
    ? list.map((c) => `<label class="cmd-pick${onPage.has(c.id) ? ' on' : ''}"><input type="checkbox" data-cmd="${esc(c.id)}" ${onPage.has(c.id) ? 'checked' : ''} /> <span>${esc(c.label)}</span></label>`).join('')
    : `<p class="hint">${options?.commands?.length ? 'Aucune commande ne correspond.' : 'Aucune commande trouvée. Crée-les dans le dashboard → Commandes de tchat.'}</p>`;
}

$('cmd-picker-open').addEventListener('click', async () => {
  $('cmd-picker-title').textContent = `Commandes sur « ${currentPage().name} »`;
  $('cmd-picker-search').value = '';
  $('cmd-picker-list').innerHTML = '<p class="hint">Chargement…</p>';
  $('cmd-picker').showModal();
  await loadOptions();
  renderCmdPicker();
  $('cmd-picker-search').focus();
});
$('cmd-picker-search').addEventListener('input', renderCmdPicker);
$('cmd-picker-close').addEventListener('click', () => $('cmd-picker').close());
$('cmd-picker-list').addEventListener('change', async (e) => {
  const box = e.target.closest('[data-cmd]');
  if (!box) return;
  const page = currentPage();
  const c = (options?.commands || []).find((x) => x.id === box.dataset.cmd);
  if (box.checked) {
    if (page.buttons.length >= 60) { box.checked = false; toast('60 boutons maximum par page : crée une autre page.'); return; }
    page.buttons.push({
      id: Math.random().toString(36).slice(2, 14),
      label: commandTileLabel(c || {}),
      icon: CMD_TYPE_ICON[c?.type] || '🔊',
      color: CMD_TYPE_COLOR[c?.type] || '#2a2a3a',
      action: { type: 'bot.command', commandId: box.dataset.cmd },
    });
  } else {
    page.buttons = page.buttons.filter((b) => !(b.action.type === 'bot.command' && b.action.commandId === box.dataset.cmd));
  }
  await persist();
  renderCmdPicker();
});

$('edit-toggle').addEventListener('click', () => { editing = !editing; render(); if (!editing) applyActiveState(); });
$('edit-done').addEventListener('click', () => { editing = false; render(); applyActiveState(); });

$('page-rename').addEventListener('click', async () => {
  const page = currentPage();
  const name = prompt('Nouveau nom de la page ?', page.name);
  if (!name?.trim()) return;
  page.name = name.trim().slice(0, 30);
  await persist();
});

$('page-delete').addEventListener('click', async () => {
  if (deck.pages.length <= 1) { toast('Il faut garder au moins une page.'); return; }
  const page = currentPage();
  if (!confirm(`Supprimer la page « ${page.name} » et ses ${page.buttons.length} bouton(s) ?`)) return;
  deck.pages = deck.pages.filter((p) => p !== page);
  pageId = deck.pages[0].id;
  await persist();
});

// ---------- Éditeur de bouton ----------

async function loadOptions() {
  try {
    options = await api('GET', '/api/admin/deck/options');
  } catch (err) {
    toast(err.message); // ex. bot en ligne injoignable : listes de commandes vides
    options = options || { commands: [], timers: [], boards: [], alerts: [], obs: { scenes: [], inputs: [] } };
  }
}

function optionList(name) {
  if (Array.isArray(name)) return name;
  if (!options) return [];
  if (name === 'scenes') return options.obs.scenes.map((s) => [s, s]);
  if (name === 'inputs') return options.obs.inputs.map((s) => [s, s]);
  if (name === 'sources') return (options.sources || []).map((s) => [s, s]);
  if (name === 'alerts') return options.alerts.map((a) => [a, ALERT_LABELS[a] || a]);
  return (options[name] || []).map((o) => [o.id, o.label]);
}

function fillTypeSelect(cat, selected) {
  const sel = $('ed-type');
  sel.innerHTML = Object.entries(ACTIONS)
    .filter(([, d]) => d.cat === cat)
    .map(([t, d]) => `<option value="${t}"${t === selected ? ' selected' : ''}>${esc(d.label)}</option>`).join('');
}

function renderFields(action) {
  const def = ACTIONS[$('ed-type').value];
  const wrap = $('ed-fields');
  wrap.innerHTML = def.fields.map((f) => {
    const val = action?.[f.k] ?? '';
    if (f.textarea) return `<label>${esc(f.label)}<textarea data-k="${f.k}" maxlength="500" placeholder="${esc(f.placeholder || '')}">${esc(val)}</textarea></label>`;
    if (f.options && f.free) {
      const list = optionList(f.options);
      return `<label>${esc(f.label)}<input type="text" data-k="${f.k}" list="dl-${f.k}" value="${esc(val)}" placeholder="${list.length ? 'Choisis ou tape le nom exact' : 'Nom exact, comme dans OBS'}" />
        <datalist id="dl-${f.k}">${list.map(([v]) => `<option value="${esc(v)}"></option>`).join('')}</datalist></label>`;
    }
    if (f.options) {
      const list = optionList(f.options);
      const known = list.some(([v]) => v === val);
      const opts = list.map(([v, l]) => `<option value="${esc(v)}"${v === val ? ' selected' : ''}>${esc(l)}</option>`).join('');
      const missing = val && !known ? `<option value="${esc(val)}" selected>(introuvable : ${esc(val)})</option>` : '';
      const empty = list.length ? '' : '<option value="">Rien à choisir pour le moment</option>';
      return `<label>${esc(f.label)}<select data-k="${f.k}">${missing}${empty}${opts}</select></label>`;
    }
    return `<label>${esc(f.label)}<input type="text" data-k="${f.k}" value="${esc(val)}" placeholder="${esc(f.placeholder || '')}" /></label>`;
  }).join('');

  let hint = def.hint || '';
  if (def.cat === 'obs' && options && !options.obs.connected) hint = `⚠️ OBS n'est pas connecté (⚙️ Réglages) : tape les noms exacts, ou connecte OBS pour les choisir dans une liste. ${hint}`;
  if (def.cat === 'pc' && !pcActions) hint = `⚠️ Le bot ne tourne pas sur un PC Windows : ce bouton ne marchera pas. ${hint}`;
  $('ed-hint').textContent = hint;

  // Sources de la scène choisie (afficher/masquer une source).
  const sceneInput = wrap.querySelector('[data-k="scene"]');
  if ($('ed-type').value === 'obs.source' && sceneInput) {
    const refresh = async () => {
      if (!options?.obs.connected || !sceneInput.value) return;
      try {
        const { sources } = await api('GET', `/api/admin/deck/obs-sources?scene=${encodeURIComponent(sceneInput.value)}`);
        const dl = wrap.querySelector('#dl-source');
        if (dl) dl.innerHTML = sources.map((s) => `<option value="${esc(s)}"></option>`).join('');
      } catch { /* scène inconnue : saisie libre */ }
    };
    sceneInput.addEventListener('change', refresh);
    refresh();
  }
}

function readEditor() {
  const type = $('ed-type').value;
  const action = { type };
  for (const el of $('ed-fields').querySelectorAll('[data-k]')) {
    let v = el.value.trim();
    if (type === 'pc.open' && el.dataset.k === 'target') v = v.replace(/^"(.*)"$/, '$1');
    action[el.dataset.k] = v;
  }
  return {
    label: $('ed-label').value.trim(),
    icon: $('ed-icon').value.trim(),
    color: $('ed-color').value,
    action,
  };
}

function updatePreview() {
  const b = readEditor();
  const prev = $('editor-preview');
  prev.style.setProperty('--tile', b.color);
  prev.querySelector('.tile-icon').textContent = b.icon || ACTIONS[b.action.type]?.icon || '';
  prev.querySelector('.tile-label').textContent = b.label;
  for (const s of $('ed-colors').children) s.classList.toggle('selected', s.dataset.color === b.color);
}

// Texte proposé à partir de l'action choisie, tant que l'utilisatrice n'a pas écrit le sien.
function suggestLabel() {
  if ($('ed-label').dataset.touched) return;
  const b = readEditor();
  const a = b.action;
  const sel = (k) => $('ed-fields').querySelector(`[data-k="${k}"]`);
  const selText = (k) => { const el = sel(k); return el?.tagName === 'SELECT' ? el.selectedOptions[0]?.textContent : el?.value; };
  let label = '';
  if (a.type === 'obs.scene') label = a.scene;
  else if (a.type === 'obs.mute') label = a.input;
  else if (a.type === 'obs.source') label = a.source;
  else if (a.type === 'obs.stream') label = 'Live';
  else if (a.type === 'obs.record') label = 'Enregistrer';
  else if (a.type === 'bot.command') label = (selText('commandId') || '').replace(/^!\S+\s*/, '') || selText('commandId');
  else if (a.type === 'bot.alert') label = `Test ${ALERT_LABELS[a.eventType] || ''}`.trim();
  else if (a.type === 'bot.timer') label = selText('timerId');
  else if (a.type === 'bot.clip') label = 'Clip';
  else if (a.type === 'bot.shoutout') label = a.login ? `SO ${a.login}` : 'Shoutout';
  else if (a.type === 'bot.feed') label = 'Mascotte';
  else if (a.type === 'bot.graffiti') label = a.act === 'reset' ? 'Effacer graffiti' : 'Graffiti';
  else if (a.type === 'bot.tama') label = (selText('act') || '').replace(/^\S+\s/, '').split(' / ')[0];
  else if (a.type === 'bot.board') label = selText('boardId');
  else if (a.type === 'pc.keys') label = a.keys;
  $('ed-label').value = (label || '').slice(0, 40);
}

async function openEditor(pageIndex, buttonIndex) {
  editTarget = { pageIndex, buttonIndex };
  const b = buttonIndex === null ? null : deck.pages[pageIndex].buttons[buttonIndex];
  $('editor-title').textContent = b ? 'Modifier le bouton' : 'Nouveau bouton';
  $('ed-error').textContent = '';
  $('ed-delete').hidden = !b;
  $('ed-left').hidden = !b;
  $('ed-right').hidden = !b;
  await loadOptions();

  const type = b?.action.type || 'obs.scene';
  $('ed-label').value = b?.label || '';
  $('ed-label').dataset.touched = b?.label ? '1' : '';
  $('ed-icon').value = b?.icon || '';
  $('ed-color').value = b?.color || '#2a2a3a';
  $('ed-cat').value = ACTIONS[type].cat;
  fillTypeSelect(ACTIONS[type].cat, type);
  renderFields(b?.action);
  if (!b) suggestLabel();
  updatePreview();
  $('editor').showModal();
}

$('ed-emojis').innerHTML = EMOJIS.map((e) => `<button type="button" data-emoji="${e}">${e}</button>`).join('');
$('ed-colors').innerHTML = COLORS.map((c) => `<button type="button" class="swatch" data-color="${c}" style="background:${c}"></button>`).join('');
$('ed-emojis').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-emoji]');
  if (!btn) return;
  $('ed-icon').value = btn.dataset.emoji;
  updatePreview();
});
$('ed-colors').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-color]');
  if (!btn) return;
  $('ed-color').value = btn.dataset.color;
  updatePreview();
});
$('ed-label').addEventListener('input', () => { $('ed-label').dataset.touched = $('ed-label').value ? '1' : ''; updatePreview(); });
$('ed-icon').addEventListener('input', updatePreview);
$('ed-color').addEventListener('input', updatePreview);
$('ed-cat').addEventListener('change', () => {
  fillTypeSelect($('ed-cat').value);
  renderFields();
  suggestLabel();
  updatePreview();
});
$('ed-type').addEventListener('change', () => { renderFields(); suggestLabel(); updatePreview(); });
$('ed-fields').addEventListener('input', () => { suggestLabel(); updatePreview(); });
$('ed-fields').addEventListener('change', () => { suggestLabel(); updatePreview(); });
$('ed-cancel').addEventListener('click', () => $('editor').close());

$('editor-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = readEditor();
  const def = ACTIONS[data.action.type];
  const missing = def.fields.find((f) => f.k !== 'login' && !data.action[f.k]);
  if (missing) { $('ed-error').textContent = `Remplis « ${missing.label} ».`; return; }
  if (!data.label && !data.icon) { $('ed-error').textContent = 'Mets au moins un texte ou un emoji.'; return; }

  const page = deck.pages[editTarget.pageIndex];
  const before = structuredClone(deck.pages);
  if (editTarget.buttonIndex === null) page.buttons.push({ id: '', ...data });
  else Object.assign(page.buttons[editTarget.buttonIndex], data);
  try {
    await saveDeck();
    $('editor').close();
    render();
  } catch (err) {
    deck.pages = before;
    $('ed-error').textContent = err.message;
  }
});

$('ed-delete').addEventListener('click', async () => {
  if (!confirm('Supprimer ce bouton ?')) return;
  deck.pages[editTarget.pageIndex].buttons.splice(editTarget.buttonIndex, 1);
  $('editor').close();
  await persist();
});

for (const [id, delta] of [['ed-left', -1], ['ed-right', 1]]) {
  $(id).addEventListener('click', async () => {
    const list = deck.pages[editTarget.pageIndex].buttons;
    const i = editTarget.buttonIndex;
    const j = i + delta;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    editTarget.buttonIndex = j;
    await persist();
  });
}

// ---------- Réglages ----------

$('settings-open').addEventListener('click', () => {
  $('set-columns').value = deck.columns;
  $('set-columns-out').textContent = deck.columns;
  $('set-size-auto').checked = !deck.tileSize;
  $('set-tilesize').value = deck.tileSize || 120;
  $('set-tilesize-out').textContent = `${deck.tileSize || 120} px`;
  updateSizeRows();
  $('set-urls').innerHTML = lanUrls.length
    ? lanUrls.map((u) => `<li>${esc(u)}</li>`).join('')
    : '<li>Aucune adresse réseau trouvée (PC hors Wi-Fi ?)</li>';
  $('set-obs-enabled').checked = deck.obs.enabled;
  $('set-obs-host').value = deck.obs.host;
  $('set-obs-port').value = deck.obs.port;
  $('set-obs-password').value = '';
  $('set-remote-enabled').checked = !!deck.remote?.enabled;
  $('set-remote-url').value = deck.remote?.url || '';
  $('set-remote-password').value = '';
  $('set-remote-password').placeholder = deck.remote?.hasPassword ? '•••••• (inchangé si vide)' : 'Mot de passe du dashboard en ligne';
  if (!deck.remote?.enabled) $('set-remote-status').textContent = '';
  $('set-obs-password').placeholder = deck.obs.hasPassword ? '•••••• (inchangé si vide)' : 'Laisse vide si OBS n\'en demande pas';
  // Déjà dans une petite fenêtre (ouverte par ce bouton) : inutile de le reproposer.
  $('set-window-row').hidden = !!window.opener || window.innerWidth < 700;
  $('settings').showModal();
});
// Taper un mot de passe ou une adresse = vouloir se connecter : on coche la case pour elle
// (oublier de la cocher faisait croire qu'OBS refusait la connexion).
for (const id of ['set-obs-password', 'set-obs-host', 'set-obs-port']) {
  $(id).addEventListener('input', () => { $('set-obs-enabled').checked = true; });
}
for (const id of ['set-remote-url', 'set-remote-password']) {
  $(id).addEventListener('input', () => { $('set-remote-enabled').checked = true; });
}
function chosenTileSize() { return $('set-size-auto').checked ? 0 : Number($('set-tilesize').value); }
function updateSizeRows() {
  $('set-columns-row').hidden = !$('set-size-auto').checked;
  $('set-tilesize-row').hidden = $('set-size-auto').checked;
}
// Aperçu en direct derrière la fenêtre des réglages
$('set-size-auto').addEventListener('change', () => { updateSizeRows(); applyLayout(Number($('set-columns').value), chosenTileSize()); });
$('set-tilesize').addEventListener('input', () => {
  $('set-tilesize-out').textContent = `${$('set-tilesize').value} px`;
  applyLayout(Number($('set-columns').value), chosenTileSize());
});
$('set-columns').addEventListener('input', () => {
  $('set-columns-out').textContent = $('set-columns').value;
  applyLayout(Number($('set-columns').value), chosenTileSize());
});
$('set-cancel').addEventListener('click', () => {
  applyLayout(deck.columns, deck.tileSize);
  $('settings').close();
});
$('set-open-window').addEventListener('click', () => {
  window.open('/deck/', 'streamdeck', 'width=520,height=760');
});
$('set-logout').addEventListener('click', async () => {
  await fetch('/api/admin/logout', { method: 'POST' });
  $('settings').close();
  showLogin();
});

$('settings-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    deck.columns = Number($('set-columns').value);
    deck.tileSize = chosenTileSize();
    await saveDeck();
    const data = await api('PUT', '/api/admin/deck/obs', {
      enabled: $('set-obs-enabled').checked,
      host: $('set-obs-host').value,
      port: Number($('set-obs-port').value),
      password: $('set-obs-password').value,
    });
    deck = data.deck;
    const remoteChanged = $('set-remote-enabled').checked !== !!deck.remote?.enabled
      || $('set-remote-url').value.trim() !== (deck.remote?.url || '') || $('set-remote-password').value !== '';
    if (remoteChanged) {
      const r = await api('PUT', '/api/admin/deck/remote', {
        enabled: $('set-remote-enabled').checked,
        url: $('set-remote-url').value,
        password: $('set-remote-password').value,
      });
      deck = r.deck;
      options = null; // listes (commandes, chronos…) à recharger depuis le bon bot
      if (r.test && !r.test.ok) { $('set-remote-status').textContent = `❌ ${r.test.error}`; toast(r.test.error); return; }
    }
    $('settings').close();
    render();
    toast('Réglages enregistrés.', true);
    setTimeout(pollState, 1500);
  } catch (err) {
    toast(err.message);
  }
});

init();
