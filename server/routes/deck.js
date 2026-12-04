const express = require('express');
const os = require('os');
const crypto = require('crypto');
const pc = require('../lib/pcActions');
const { isPlayable, commandPayload } = require('../customCommandsService');
const { createRemoteBot, normalizeUrl } = require('../lib/remoteBot');

// Stream Deck (page /deck/, téléphone ou fenêtre sur le PC) : des pages de boutons, chacun
// rattaché à UNE action enregistrée ici (OBS, bot, chat, raccourci PC). Appuyer sur un bouton
// n'envoie que son id : le serveur rejoue l'action de sa config — jamais une commande venue du client.
// Tout est réservé à l'admin (même cookie que le dashboard).

const MAX_PAGES = 12;
const MAX_BUTTONS = 60;
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const newId = () => crypto.randomBytes(6).toString('hex');
// typeof d'abord : /regex/.test(undefined) teste le texte "undefined", qui passerait le filtre.
const validId = (v) => typeof v === 'string' && /^[a-z0-9]{4,24}$/.test(v);

// Champs propres à chaque type d'action (tout le reste est ignoré à l'enregistrement).
const ACTION_FIELDS = {
  'obs.scene': { scene: 200 },
  'obs.mute': { input: 200 },
  'obs.source': { scene: 200, source: 200 },
  'obs.stream': {},
  'obs.record': {},
  'bot.command': { commandId: 64 },
  'bot.alert': { eventType: 20 },
  'bot.timer': { timerId: 40, mode: 10 },
  'bot.clip': {},
  'bot.shoutout': { login: 25 },
  'bot.feed': {},
  'bot.tama': { act: 10 },
  'bot.graffiti': { act: 10 },
  'bot.board': { boardId: 64 },
  'chat.message': { text: 500 },
  'pc.open': { target: 500 },
  'pc.keys': { keys: 80 },
};

const DEFAULT_DECK = {
  columns: 4,
  // Taille fixe des touches en px (0 = automatique : la largeur est partagée selon « columns »)
  tileSize: 0,
  // Activé par défaut (adresse/port standard d'OBS) : il ne reste que le mot de passe à donner.
  obs: { enabled: true, host: '127.0.0.1', port: 4455, password: '' },
  // Bot en ligne (celui qu'affiche OBS) : les boutons « Bot » y sont exécutés quand c'est activé.
  remote: { enabled: false, url: '', password: '' },
  pages: [{ id: 'main', name: 'Principal', buttons: [] }],
};

function sanitizeTileSize(v) {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n > 0 ? Math.min(240, Math.max(56, n)) : 0;
}

function sanitizeAction(input) {
  const type = Object.hasOwn(ACTION_FIELDS, input?.type) ? input.type : 'chat.message';
  const action = { type };
  for (const [field, max] of Object.entries(ACTION_FIELDS[type])) action[field] = str(input?.[field], max);
  if (type === 'bot.timer' && action.mode !== 'stop') action.mode = 'start';
  if (type === 'pc.keys' && action.keys) pc.parseKeys(action.keys); // refuse dès l'enregistrement une touche inconnue
  return action;
}

function sanitizeButton(input) {
  return {
    id: validId(input?.id) ? input.id : newId(),
    label: str(input?.label, 40),
    icon: str(input?.icon, 16),
    color: HEX_COLOR.test(input?.color) ? input.color : '#2a2a3a',
    action: sanitizeAction(input?.action),
  };
}

function sanitizePages(input) {
  const pages = (Array.isArray(input) ? input : []).slice(0, MAX_PAGES).map((p) => ({
    id: validId(p?.id) ? p.id : newId(),
    name: str(p?.name, 30) || 'Page',
    buttons: (Array.isArray(p?.buttons) ? p.buttons : []).slice(0, MAX_BUTTONS).map(sanitizeButton),
  }));
  return pages.length ? pages : structuredClone(DEFAULT_DECK.pages);
}

// Adresses à ouvrir depuis le téléphone (même Wi-Fi) : IPv4 locales du PC.
// Version en ligne (Railway…) : l'adresse publique du deck — les IP du conteneur ne servent à rien.
function publicDeckUrl() {
  const base = process.env.PUBLIC_URL
    ? process.env.PUBLIC_URL.replace(/\/+$/, '')
    : (process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : '');
  return base ? `${base}/deck/` : '';
}

function lanUrls(port) {
  const pub = publicDeckUrl();
  if (pub) return [pub];
  const urls = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list || []) {
      if (a.family === 'IPv4' && !a.internal) urls.push(`http://${a.address}:${port}/deck/`);
    }
  }
  return urls;
}

function createDeckRouter({
  store, requireAdmin, broadcast, obs, follower, twitchEvents, CLIENT_ID, CLIENT_SECRET,
  timers, testSandbox, clipService, shoutoutService, tamagotchi, port,
}) {
  const router = express.Router();

  function getDeck() {
    const saved = store.getDeck() || {};
    return {
      columns: Math.min(8, Math.max(2, Number(saved.columns) || DEFAULT_DECK.columns)),
      tileSize: sanitizeTileSize(saved.tileSize),
      obs: { ...DEFAULT_DECK.obs, ...(saved.obs || {}) },
      remote: { ...DEFAULT_DECK.remote, ...(saved.remote || {}) },
      pages: Array.isArray(saved.pages) && saved.pages.length ? saved.pages : structuredClone(DEFAULT_DECK.pages),
    };
  }

  // Les mots de passe (OBS, bot en ligne) ne repartent jamais vers le navigateur.
  function publicDeck(deck) {
    const { password, ...obsRest } = deck.obs;
    const { password: remotePassword, ...remoteRest } = deck.remote;
    return { ...deck, obs: { ...obsRest, hasPassword: !!password }, remote: { ...remoteRest, hasPassword: !!remotePassword } };
  }

  obs.configure(getDeck().obs);
  const remote = createRemoteBot({ getConfig: () => getDeck().remote });
  // Boutons exécutés sur le bot en ligne quand il est configuré (tout ce qui touche l'overlay et ses données).
  const isRemoteAction = (action) => remote.isEnabled() && action.type.startsWith('bot.');
  // Types qu'un autre deck (celui du PC) peut demander d'exécuter ici via /run.
  const RUNNABLE_FROM_REMOTE = (type) => type.startsWith('bot.') || type === 'chat.message';

  function findButton(deck, id) {
    for (const page of deck.pages) {
      const b = page.buttons.find((x) => x.id === id);
      if (b) return b;
    }
    return null;
  }

  function tamaAct(act) {
    if (!store.getSettings().tamagotchi.enabled) throw new Error("La mascotte est désactivée (dashboard → Mascotte).");
    const r = tamagotchi.act(act, { user: null });
    if (!r.ok) throw new Error(r.text);
    return r;
  }

  async function runAction(action, extra) {
    if (isRemoteAction(action)) return remote.run(action, extra);
    return runLocalAction(action, extra);
  }

  async function runLocalAction(action, extra) {
    const s = store.getSettings();
    switch (action.type) {
      case 'obs.scene': return obs.setScene(action.scene);
      case 'obs.mute': return obs.toggleMute(action.input);
      case 'obs.source': return obs.toggleSource(action.scene, action.source);
      case 'obs.stream': return obs.toggleStream();
      case 'obs.record': return obs.toggleRecord();

      case 'bot.command': {
        const cmd = s.customCommands.find((c) => c.id === action.commandId);
        if (!cmd) throw new Error('Commande introuvable (supprimée ?).');
        if (!isPlayable(cmd)) throw new Error("Cette commande n'a pas de son ni de vidéo.");
        broadcast(commandPayload(cmd));
        return;
      }
      case 'bot.alert': return testSandbox.triggerTestEvent(action.eventType);
      case 'bot.timer':
        if (action.mode === 'stop') return timers.stopTimer(action.timerId);
        return timers.startTimer(action.timerId);
      case 'bot.clip': return clipService.triggerClip();
      case 'bot.shoutout': {
        const login = action.login || str(extra?.login, 25);
        if (!login) throw new Error('Indique le pseudo de la chaîne.');
        return shoutoutService.triggerShoutout(login);
      }
      case 'bot.feed': return tamaAct('feed');
      case 'bot.tama': return tamaAct(action.act);
      case 'bot.graffiti': {
        if (action.act === 'reset') {
          const canvas = store.resetCanvas(s.graffiti.cols, s.graffiti.rows);
          broadcast({ type: 'canvas-init', ...canvas });
          return;
        }
        s.graffiti.enabled = !s.graffiti.enabled;
        store.setSettings(s);
        broadcast({ type: 'settings', settings: s });
        return;
      }
      case 'bot.board': {
        const board = s.messageBoards.find((b) => b.id === action.boardId);
        if (!board) throw new Error('Zone de messages introuvable (supprimée ?).');
        board.enabled = !board.enabled;
        store.setSettings(s);
        broadcast({ type: 'settings', settings: s });
        return;
      }

      case 'chat.message': {
        if (!action.text) throw new Error('Message vide.');
        const broadcasterId = await follower.ensureBroadcasterId();
        return twitchEvents.sendChatMessage({ clientId: CLIENT_ID, clientSecret: CLIENT_SECRET, broadcasterId, message: action.text });
      }

      case 'pc.open': return pc.openTarget(action.target);
      case 'pc.keys': return pc.sendKeys(action.keys);
      default: throw new Error('Action inconnue.');
    }
  }

  // "Allumé" pour les boutons qui ont un état : scène en cours, micro coupé, source visible,
  // live/enregistrement en cours, zone de messages active. null = pas d'état (bouton simple) ou inconnu.
  async function buttonActive(action, s, status) {
    switch (action.type) {
      case 'obs.scene': return status.status === 'connected' ? status.currentScene === action.scene : null;
      case 'obs.mute': return obs.isMuted(action.input);
      case 'obs.source': return obs.isSourceVisible(action.scene, action.source);
      case 'obs.stream': return status.status === 'connected' ? status.streaming : null;
      case 'obs.record': return status.status === 'connected' ? status.recording : null;
      case 'bot.board': return s.messageBoards.find((b) => b.id === action.boardId)?.enabled ?? null;
      case 'bot.tama': return action.act === 'sleep' ? tamagotchi.getState().asleep : null;
      case 'bot.graffiti': return action.act === 'reset' ? null : !!s.graffiti.enabled;
      default: return null;
    }
  }

  router.get('/api/admin/deck', requireAdmin, (req, res) => {
    res.json({ deck: publicDeck(getDeck()), lanUrls: lanUrls(port), online: !!publicDeckUrl(), pcActions: pc.isWindows });
  });

  // Enregistre les pages/boutons/colonnes (le deck entier, envoyé par l'éditeur du deck).
  router.put('/api/admin/deck', requireAdmin, (req, res) => {
    const deck = getDeck();
    try {
      deck.pages = sanitizePages(req.body?.pages);
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }
    if (req.body?.columns !== undefined) deck.columns = Math.min(8, Math.max(2, Number(req.body.columns) || 4));
    if (req.body?.tileSize !== undefined) deck.tileSize = sanitizeTileSize(req.body.tileSize);
    store.setDeck(deck);
    res.json({ deck: publicDeck(deck) });
  });

  // Connexion OBS : mot de passe gardé tel quel s'il n'est pas renvoyé (champ laissé vide).
  router.put('/api/admin/deck/obs', requireAdmin, (req, res) => {
    const deck = getDeck();
    const b = req.body || {};
    deck.obs = {
      enabled: b.enabled === true,
      host: str(b.host, 100).replace(/[^a-zA-Z0-9.\-:[\]]/g, '') || '127.0.0.1',
      port: Math.min(65535, Math.max(1, Number(b.port) || 4455)),
      password: typeof b.password === 'string' && b.password !== '' ? b.password.slice(0, 200)
        : (b.clearPassword ? '' : deck.obs.password),
    };
    store.setDeck(deck);
    obs.configure(deck.obs);
    res.json({ deck: publicDeck(deck) });
  });

  router.post('/api/admin/deck/press/:buttonId', requireAdmin, async (req, res) => {
    const button = findButton(getDeck(), req.params.buttonId);
    if (!button) return res.status(404).json({ error: 'Bouton introuvable, recharge le deck.' });
    try {
      const result = await runAction(button.action, req.body);
      res.json({ ok: true, text: typeof result?.text === 'string' ? result.text : undefined });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  router.get('/api/admin/deck/state', requireAdmin, async (req, res) => {
    const deck = getDeck();
    const s = store.getSettings();
    const status = obs.getStatus();
    const active = {};
    const buttons = deck.pages.flatMap((p) => p.buttons);
    const remoteButtons = buttons.filter((b) => isRemoteAction(b.action));
    await Promise.all(buttons.filter((b) => !isRemoteAction(b.action)).map(async (b) => {
      const v = await buttonActive(b.action, s, status);
      if (v !== null && v !== undefined) active[b.id] = v;
    }));
    // États des boutons « Bot » demandés au bot en ligne, en un seul appel
    const withState = remoteButtons.filter((b) => ['bot.board', 'bot.graffiti', 'bot.tama'].includes(b.action.type));
    if (withState.length) {
      try {
        const { states } = await remote.states(withState.map((b) => b.action));
        withState.forEach((b, i) => { if (states?.[i] !== null && states?.[i] !== undefined) active[b.id] = states[i]; });
      } catch { /* bot en ligne injoignable : boutons sans état */ }
    }
    res.json({ obs: status, active, remote: remote.status() });
  });

  // Appelés par le deck du PC quand ce bot-ci est « le bot en ligne » : exécuter une action / lire des états.
  router.post('/api/admin/deck/run', requireAdmin, async (req, res) => {
    try {
      if (!RUNNABLE_FROM_REMOTE(String(req.body?.action?.type || ''))) throw new Error('Action non autorisée à distance.');
      const action = sanitizeAction(req.body.action);
      const result = await runLocalAction(action, req.body?.extra);
      res.json({ ok: true, text: typeof result?.text === 'string' ? result.text : undefined });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  router.post('/api/admin/deck/states', requireAdmin, async (req, res) => {
    const s = store.getSettings();
    const list = Array.isArray(req.body?.actions) ? req.body.actions.slice(0, 100) : [];
    const states = await Promise.all(list.map(async (a) => {
      try { return await buttonActive(sanitizeAction(a), s, obs.getStatus()); } catch { return null; }
    }));
    res.json({ states });
  });

  // Connexion au bot en ligne : mot de passe gardé tel quel s'il n'est pas renvoyé (champ laissé vide).
  router.put('/api/admin/deck/remote', requireAdmin, async (req, res) => {
    const deck = getDeck();
    const b = req.body || {};
    const url = normalizeUrl(b.url);
    if (url === null) return res.status(400).json({ error: 'Adresse du bot en ligne invalide.' });
    deck.remote = {
      enabled: b.enabled === true && !!url,
      url,
      password: typeof b.password === 'string' && b.password !== '' ? b.password.slice(0, 200) : deck.remote.password,
    };
    store.setDeck(deck);
    remote.reset();
    let test = null;
    if (deck.remote.enabled) {
      try { await remote.test(); test = { ok: true }; } catch (err) { test = { ok: false, error: err.message }; }
    }
    res.json({ deck: publicDeck(deck), test });
  });

  // Listes pour l'éditeur de boutons (menus déroulants).
  router.get('/api/admin/deck/options', requireAdmin, async (req, res) => {
    if (remote.isEnabled() && req.query.local !== '1') {
      // Listes (commandes, chronos, zones…) du bot en ligne, scènes/sons OBS du PC
      try {
        const r = await remote.options();
        const out = { commands: r.commands || [], timers: r.timers || [], boards: r.boards || [], alerts: r.alerts || [],
          obs: { connected: obs.isConnected(), scenes: [], inputs: [] }, remote: true };
        if (obs.isConnected()) {
          try { [out.obs.scenes, out.obs.inputs] = await Promise.all([obs.listScenes(), obs.listInputs()]); } catch { /* saisie libre */ }
        }
        return res.json(out);
      } catch (err) {
        return res.status(502).json({ error: err.message });
      }
    }
    const s = store.getSettings();
    const out = {
      commands: s.customCommands.map((c) => ({
        id: c.id,
        label: `${c.type === 'reaction' ? '✨' : c.type === 'video' ? '🎬' : '🔔'} ${c.command || ''} ${c.label || ''}`.trim(),
        command: c.command, name: c.label, type: c.type,
      })),
      timers: Object.entries(s.timers).map(([id, t]) => ({ id, label: t.label || id })),
      boards: s.messageBoards.map((b) => ({ id: b.id, label: b.label })),
      alerts: testSandbox.testEventTypes,
      obs: { connected: obs.isConnected(), scenes: [], inputs: [] },
    };
    if (obs.isConnected()) {
      try {
        [out.obs.scenes, out.obs.inputs] = await Promise.all([obs.listScenes(), obs.listInputs()]);
      } catch { /* listes vides : l'éditeur propose la saisie libre */ }
    }
    res.json(out);
  });

  router.get('/api/admin/deck/obs-sources', requireAdmin, async (req, res) => {
    try {
      res.json({ sources: await obs.listSceneSources(str(req.query.scene, 200)) });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  return router;
}

module.exports = { createDeckRouter };
