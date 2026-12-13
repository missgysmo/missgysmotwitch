const fs = require('fs');
const path = require('path');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const AVATARS_PATH = path.join(DATA_DIR, 'avatars.json');
const TOKENS_PATH = path.join(DATA_DIR, 'tokens.json');
const SETTINGS_PATH = path.join(DATA_DIR, 'settings.json');
const CANVAS_PATH = path.join(DATA_DIR, 'canvas.json');
const PEOPLE_PATH = path.join(DATA_DIR, 'people.json');
const TAMAGOTCHI_PATH = path.join(DATA_DIR, 'tamagotchi.json');
// Récompenses à points de chaîne de la mascotte créées sur Twitch : action -> { rewardId, title, cost, isEnabled }
const TAMAGOTCHI_REWARDS_PATH = path.join(DATA_DIR, 'tamagotchiRewards.json');
// Récap des échanges de points de la mascotte : qui, quoi, combien de fois, points dépensés/remboursés
const TAMAGOTCHI_STATS_PATH = path.join(DATA_DIR, 'tamagotchiStats.json');
const VIEWER_NOTES_PATH = path.join(DATA_DIR, 'viewerNotes.json');
const SPOTIFY_TOKENS_PATH = path.join(DATA_DIR, 'spotifyTokens.json');
const STREAMLABS_TOKEN_PATH = path.join(DATA_DIR, 'streamlabsToken.json');
const OBS_CONFIG_PATH = path.join(DATA_DIR, 'obsConfig.json');
const LAST_EVENTS_PATH = path.join(DATA_DIR, 'lastEvents.json');
const DONATION_TOTAL_PATH = path.join(DATA_DIR, 'donationTotal.json');
const CUSTOM_SPECIES_PATH = path.join(DATA_DIR, 'customSpecies.json');
const SPECIES_ENABLED_PATH = path.join(DATA_DIR, 'speciesEnabled.json');
const SPECIES_REWARDS_PATH = path.join(DATA_DIR, 'speciesRewards.json');
const UNLOCKED_AVATARS_PATH = path.join(DATA_DIR, 'unlockedAvatars.json');
const SPECIES_COLLECTIONS_PATH = path.join(DATA_DIR, 'speciesCollections.json');
const SPECIES_OWNERS_PATH = path.join(DATA_DIR, 'speciesOwners.json');
const UNFOLLOWS_PATH = path.join(DATA_DIR, 'unfollows.json');
const ATTENDANCE_PATH = path.join(DATA_DIR, 'attendance.json');
const DECK_PATH = path.join(DATA_DIR, 'deck.json');
const MAX_UNFOLLOWS_KEPT = 100;

const DEFAULT_SETTINGS = {
  avatarSize: 64,
  zone: { top: 8, right: 5, bottom: 8, left: 5 },
  moveIntervalMs: 4500,
  moveVarianceMs: 2000,
  transitionSeconds: 4,
  movementPattern: 'random',
  corridorPosition: 50,
  mirrorOnDirection: true,
  inactivityMinutes: 10,
  transitionEffect: true,
  nameTag: { show: true, fontSize: 13, color: '#ffffff' },
  ownerNameColor: '#ffd633',
  ownerSize: 64,
  coHosts: [],
  spriteFlip: {
    cat: true,
    'cosmic-cat': true,
    'cyber-unicorn': true,
    dino: false,
    girl: false,
    'grunge-boy': false,
    unicorn: false,
    'mon-avatar': true,
    alien: false,
    boy: false,
    'cyber-triceratops': true,
    'cyber-raptor': false,
    'cyber-puppy': false,
    'cyber-wolf': false,
    'gothic-girl': false,
    guerriere: false,
    ninja: false,
    panda: false,
    pizza: false,
    'skate-boy': false,
    witch: false,
  },
  timers: {
    intro: { label: 'Le stream démarre dans...', durationSeconds: 300, color: '#ffffff', fontSize: 32, position: { x: 50, y: 50 } },
    pause: { label: 'De retour dans...', durationSeconds: 300, color: '#ffffff', fontSize: 32, position: { x: 50, y: 50 } },
  },
  // Format du stream (1920x1080) : grille en 16:9, plein écran par défaut.
  graffiti: {
    enabled: true,
    cols: 128,
    rows: 72,
    cooldownSeconds: 8,
    position: { x: 0, y: 0, width: 100, height: 100 },
    format: '16:9',
  },
  chatOverlay: {
    enabled: false,
    maxMessages: 8,
    fontSize: 14,
    textColor: '#ffffff',
    colorMode: 'twitch', // 'twitch' | 'palette' | 'off'
    style: 'list', // 'list' | 'bubbles'
    rotation: 0,
    bgColor: '#000000',
    bgOpacity: 55,
    fadeSeconds: 12,
    position: { x: 78, y: 55, width: 20, height: 40 },
  },
  // Ping sonore joué (côté overlay/OBS) à chaque nouveau message du chat, pour prévenir le streamer.
  chatSound: {
    enabled: false,
    sound: null,
    cooldownSeconds: 4,
  },
  clipCommand: {
    enabled: false,
    command: '!clip',
    followersAllowed: true,
    cooldownSeconds: 30,
  },
  shoutout: {
    enabled: false,
    command: '!so',
    modsAllowed: true,
    vipsAllowed: true,
    cooldownSeconds: 10,
    sendChatMessage: true,
    message: '📣 Allez faire un tour chez {name} ! Dernier jeu : {game} 👉 {url}',
    officialShoutout: true,
    showCard: true,
    autoOnRaid: false,
    // Fiche shoutout sur l'overlay : indépendante de la fiche raid (sa propre source OBS, son style)
    card: {
      durationSeconds: 12, fontSize: 16, textColor: '#ffffff', bgColor: '#6441a5', bgOpacity: 85,
      position: { x: 50, y: 30 },
    },
  },
  activityFeed: {
    enabled: false,
    fontSize: 15,
    textColor: '#ffffff',
    bgColor: '#000000',
    bgOpacity: 55,
    speedSeconds: 18,
    position: { x: 25, y: 92, width: 50, height: 6 },
  },
  followList: {
    enabled: false,
    mode: 'both', // 'followers' | 'subs' | 'both'
    fontSize: 14,
    textColor: '#ffffff',
    bgColor: '#000000',
    bgOpacity: 55,
    speedSeconds: 30,
    position: { x: 2, y: 2, width: 20, height: 50 },
  },
  socialLinks: {
    twitter: '',
    discord: '',
    instagram: '',
    tiktok: '',
    youtube: '',
  },
  socialPlatforms: {
    twitter: true,
    discord: true,
    instagram: true,
    tiktok: false,
    youtube: false,
  },
  raidCard: {
    enabled: true,
    durationSeconds: 12,
    fontSize: 16,
    textColor: '#ffffff',
    bgColor: '#000000',
    bgOpacity: 70,
    position: { x: 50, y: 50 },
  },
  nowPlaying: {
    enabled: false,
    showArt: true,
    fontSize: 15,
    textColor: '#ffffff',
    bgColor: '#000000',
    bgOpacity: 60,
    position: { x: 2, y: 88, width: 26, height: 10 },
  },
  // Zones de messages personnalisés (bandeau défilant ou panneau) : plusieurs zones indépendantes
  // possibles (ex: un bandeau sponsors en haut + un panneau annonces en bas), chacune avec son
  // propre style/affichage/position et sa propre liste de messages. Entièrement mutées via
  // server/routes/messages.js, jamais via le formulaire de réglages classique (même principe que
  // customCommands) — un tableau de taille variable ne s'y prête pas.
  messageBoards: [],
  // Modèles de dessin (images de référence) pour le graffiti collectif : gérés par leurs propres
  // routes (server/routes/canvas.js), jamais via le formulaire de réglages classique — même principe
  // que customCommands/messageBoards ci-dessus.
  graffitiTemplates: [],
  activeGraffitiTemplateId: null,
  // Commandes de chat personnalisées (soundboard) : mutées uniquement via leurs propres routes
  // (server/routes/customCommands.js), jamais via le formulaire de réglages classique — comme ça
  // pas de risque qu'une sauvegarde de réglages sans rapport n'écrase la liste ou les médias uploadés.
  customCommands: [],
  // Position/taille du lecteur vidéo pour les commandes "audio + vidéo" (visibles de tout le monde)
  customCommandsPlayer: {
    position: { x: 20, y: 15, width: 60, height: 60 },
    // met tous les sons/vidéos des commandes au même volume perçu (mesuré côté overlay)
    normalizeVolume: true,
  },
  commandsList: {
    enabled: false,
    title: 'Commandes',
    textColor: '#ffffff',
    bgColor: '#140a1e',
    bgOpacity: 75,
    fontFamily: 'system-ui',
    fontSize: 15,
    orientation: 'vertical',
    rotation: 0,
    speedSeconds: 20,
    position: { x: 2, y: 20, width: 20, height: 40 },
  },
  donationTotal: {
    enabled: false,
    text: 'Total des dons : {total}{currency}',
    currency: '€',
    color: '#ffffff',
    fontFamily: 'system-ui',
    fontSize: 20,
    position: { x: 2, y: 27 },
  },
  tamagotchi: {
    enabled: false,
    // nom affiché au-dessus d'elle et utilisé dans ses messages de chat
    name: 'Mascotte',
    showName: true,
    species: 'mascot',
    // apparence par étape d'évolution ('' = même personnage que "species", juste plus petit)
    stageSpecies: { egg: '', baby: '', child: '', teen: '', adult: '' },
    // vitesse à laquelle les besoins (faim, fatigue, saleté) augmentent ; 1 = normal
    needsSpeed: 1,
    // vitesse de croissance œuf → adulte ; 1 = normal (environ 25 h de live jusqu'à l'âge adulte)
    growthSpeed: 1,
    // le temps de la mascotte (besoins + croissance) ne passe que pendant les lives Twitch
    onlyWhenLive: true,
    // la mascotte parle dans le chat (éclosion, évolution, maladie, réponse à la commande d'état)
    chatReplies: true,
    statusCommand: '!mascotte',
    // Récompenses à points de chaîne (visibles seulement quand la mascotte est activée ET à l'écran dans OBS)
    rewards: {
      enabled: false,
      actions: {
        feed: { enabled: true, cost: 100 },
        pet: { enabled: true, cost: 50 },
        play: { enabled: true, cost: 100 },
        wash: { enabled: true, cost: 150 },
        sleep: { enabled: true, cost: 200 },
        heal: { enabled: true, cost: 300 },
      },
    },
    size: 96,
    showBar: true,
    decayPerMinute: 1,
    boostChat: 1,
    boostFollow: 8,
    boostSub: 15,
    boostCheer: 10,
    boostRaid: 20,
    position: { x: 90, y: 85 },
    // rayon (en % de l'écran) autour de sa position dans lequel elle se déplace toute seule ; 0 = reste immobile
    walkRadius: 10,
    // réaction (animation) jouée sur la mascotte pour chaque type d'alerte
    eventReactions: { follow: 'awaken', subscribe: 'awaken', cheer: 'awaken', raid: 'awaken' },
    // actions déclenchables par les followers via une commande de chat
    chatActions: {
      pet: { enabled: true, command: '!caresse', boost: 4, cooldownSeconds: 20, reaction: 'awaken' },
      feed: { enabled: true, command: '!nourrir', boost: 25, cooldownSeconds: 60, reaction: 'jump' },
      play: { enabled: true, command: '!jouer', boost: 6, cooldownSeconds: 30, reaction: 'bounce' },
      wash: { enabled: true, command: '!laver', boost: 60, cooldownSeconds: 60, reaction: 'shake' },
      sleep: { enabled: true, command: '!dodo', boost: 0, cooldownSeconds: 120, reaction: 'none' },
      heal: { enabled: true, command: '!soigner', boost: 0, cooldownSeconds: 60, reaction: 'pulse' },
    },
  },
  events: {
    follow: { enabled: true, showText: true, text: '💜 {user} vient de follow !', color: '#ffffff', fontFamily: 'system-ui', fontSize: 16, reaction: 'pulse', position: { x: 50, y: 14 }, sound: null, sounds: [], image: null, images: [], rotation: 0, textAnimation: 'none', imageAnimation: 'none', imageSize: 180, showBackground: true, duration: 3.6 },
    subscribe: { enabled: true, showText: true, text: '⭐ {user} vient de s\'abonner !', color: '#ffffff', fontFamily: 'system-ui', fontSize: 16, reaction: 'jump', position: { x: 50, y: 14 }, sound: null, sounds: [], image: null, images: [], rotation: 0, textAnimation: 'none', imageAnimation: 'none', imageSize: 180, showBackground: true, duration: 3.6 },
    cheer: { enabled: true, showText: true, text: '💎 {user} a cheer {bits} bits !', color: '#ffffff', fontFamily: 'system-ui', fontSize: 16, reaction: 'shake', position: { x: 50, y: 14 }, sound: null, sounds: [], image: null, images: [], rotation: 0, textAnimation: 'none', imageAnimation: 'none', imageSize: 180, showBackground: true, duration: 3.6 },
    raid: { enabled: true, showText: true, text: '🚀 Raid de {user} ({viewers} viewers) !', color: '#ffffff', fontFamily: 'system-ui', fontSize: 16, reaction: 'bounce', position: { x: 50, y: 14 }, sound: null, sounds: [], image: null, images: [], rotation: 0, textAnimation: 'none', imageAnimation: 'none', imageSize: 180, showBackground: true, duration: 3.6 },
    donation: { enabled: true, showText: true, text: '🎁 {user} a fait un don de {amount}{currency} !', color: '#ffffff', fontFamily: 'system-ui', fontSize: 16, reaction: 'bounce', position: { x: 50, y: 14 }, sound: null, sounds: [], image: null, images: [], rotation: 0, textAnimation: 'none', imageAnimation: 'none', imageSize: 180, showBackground: true, duration: 3.6 },
  },
  // Affichage permanent (contrairement aux alertes "events" ci-dessus qui disparaissent après
  // quelques secondes) : reste à l'écran et se met à jour au prochain événement du même type.
  // Remis à zéro à chaque redémarrage du serveur, comme le reste de l'activité de la session en cours.
  lastEvents: {
    follow: { enabled: false, text: 'Dernier follow : {user}', color: '#ffffff', fontFamily: 'system-ui', fontSize: 18, position: { x: 2, y: 2 }, rotation: 0, tilt: 0, turn: 0 },
    subscribe: { enabled: false, text: 'Dernier sub : {user}', color: '#ffffff', fontFamily: 'system-ui', fontSize: 18, position: { x: 2, y: 7 }, rotation: 0, tilt: 0, turn: 0 },
    cheer: { enabled: false, text: 'Derniers bits : {user} ({bits})', color: '#ffffff', fontFamily: 'system-ui', fontSize: 18, position: { x: 2, y: 12 }, rotation: 0, tilt: 0, turn: 0 },
    raid: { enabled: false, text: 'Dernier raid : {user} ({viewers} viewers)', color: '#ffffff', fontFamily: 'system-ui', fontSize: 18, position: { x: 2, y: 17 }, rotation: 0, tilt: 0, turn: 0 },
    donation: { enabled: false, text: 'Dernier don : {user} ({amount}{currency})', color: '#ffffff', fontFamily: 'system-ui', fontSize: 18, position: { x: 2, y: 22 }, rotation: 0, tilt: 0, turn: 0 },
  },
};

function readJson(filePath, fallback) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    // ENOENT = fichier pas encore créé, normal au premier lancement — pas la peine de logger.
    // Toute autre erreur (JSON corrompu par ex.) doit rester visible au lieu de se taire.
    if (err.code !== 'ENOENT') {
      console.error(`[store] échec de lecture de ${filePath}, retour aux valeurs par défaut:`, err.message);
    }
    return fallback;
  }
}

function writeJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  // Écriture atomique : fichier temporaire puis renommage, pour ne jamais laisser
  // le fichier final à moitié écrit si le process s'arrête pile à ce moment-là.
  const tmpPath = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2));
  fs.renameSync(tmpPath, filePath);
}

function getAllAvatars() {
  return readJson(AVATARS_PATH, {});
}

// Canvas graffiti collectif : cells = { "x,y": { type: 'pixel', color } | { type: 'sticker', species } }
function getCanvas() {
  return readJson(CANVAS_PATH, { cols: DEFAULT_SETTINGS.graffiti.cols, rows: DEFAULT_SETTINGS.graffiti.rows, cells: {} });
}

function setCanvasCell(x, y, cell) {
  const canvas = getCanvas();
  const key = `${x},${y}`;
  if (cell) canvas.cells[key] = cell;
  else delete canvas.cells[key];
  writeJson(CANVAS_PATH, canvas);
  return canvas;
}

function resetCanvas(cols, rows) {
  const canvas = { cols, rows, cells: {} };
  writeJson(CANVAS_PATH, canvas);
  return canvas;
}

// Liste complète des followers/subs connus, mise à jour au fil des events (persiste entre les lives)
function getPeople() {
  return readJson(PEOPLE_PATH, { followers: [], subs: [], cheers: [], raids: [] });
}

// extra : bits cumulés (cheers) ou viewers du dernier raid (raids) — ignoré pour followers/subs.
// bump: true = remet la personne en tête de liste avec la date du jour (ex : re-sub), au lieu de
// seulement mettre à jour sa ligne existante là où elle est.
function addPerson(kind, login, displayName, since, extra, { bump = false } = {}) {
  const people = getPeople();
  const list = people[kind] || (people[kind] = []);
  const lower = (login || '').toLowerCase();
  const existing = list.find((p) => p.login === lower);
  if (existing && bump) {
    list.splice(list.indexOf(existing), 1);
    list.unshift({ ...existing, displayName: displayName || existing.displayName, since: since || Date.now(), extra });
  } else if (existing) {
    existing.displayName = displayName || existing.displayName;
    if (extra !== undefined) existing.extra = kind === 'cheers' ? (existing.extra || 0) + extra : extra;
  } else {
    list.unshift({ login: lower, displayName: displayName || login, since: since || Date.now(), extra });
  }
  writeJson(PEOPLE_PATH, people);
  return people;
}

// Ajout manuel depuis le dashboard (si la synchro Twitch/EventSub est en panne) ou retrait d'une
// entrée erronée — mêmes listes que addPerson(), juste déclenchées à la main plutôt que par un event.
function removePerson(kind, login) {
  const people = getPeople();
  const list = people[kind] || [];
  const lower = (login || '').toLowerCase();
  people[kind] = list.filter((p) => p.login !== lower);
  writeJson(PEOPLE_PATH, people);
  return people;
}

// Historique des unfollows détectés (Twitch ne fournit aucun événement officiel "unfollow" —
// voir unfollowService.js qui les détecte en comparant périodiquement la liste des followers).
// Allées et venues des viewers par stream (voir attendanceService.js)
function getAttendance() {
  return readJson(ATTENDANCE_PATH, {});
}

function setAttendance(data) {
  writeJson(ATTENDANCE_PATH, data);
}

function getUnfollows() {
  return readJson(UNFOLLOWS_PATH, []);
}

function addUnfollow(entry) {
  const list = getUnfollows();
  list.unshift(entry);
  writeJson(UNFOLLOWS_PATH, list.slice(0, MAX_UNFOLLOWS_KEPT));
  return list;
}

// Dernier follow/sub/cheer/raid connu (pour l'affichage permanent "Dernier follow : {user}") :
// contrairement au fil "activité récente" (recentActivity, en mémoire), ça survit aux redémarrages.
function getLastEvents() {
  return readJson(LAST_EVENTS_PATH, { follow: null, subscribe: null, cheer: null, raid: null });
}

// skipIfOlder : utilisé par le rétro-remplissage depuis l'API Twitch (resync), pour ne jamais
// écraser un événement réel plus récent par une donnée historique plus ancienne.
function setLastEvent(kind, data, skipIfOlder = false) {
  const lastEvents = getLastEvents();
  if (skipIfOlder && lastEvents[kind] && lastEvents[kind].ts > data.ts) return lastEvents;
  lastEvents[kind] = data;
  writeJson(LAST_EVENTS_PATH, lastEvents);
  return lastEvents;
}

// Cumul des dons reçus (event caritatif), persiste entre les redémarrages. Séparé des settings
// classiques car c'est une donnée qui s'accumule au fil du direct, pas un réglage qu'on configure.
function getDonationTotal() {
  return readJson(DONATION_TOTAL_PATH, { total: 0 }).total;
}

function addDonationAmount(amount) {
  const total = getDonationTotal() + (Number(amount) || 0);
  writeJson(DONATION_TOTAL_PATH, { total });
  return total;
}

function setDonationTotal(total) {
  const clean = Number(total) || 0;
  writeJson(DONATION_TOTAL_PATH, { total: clean });
  return clean;
}

// Avatars personnalisés ajoutés par l'admin (en plus du catalogue codé en dur dans species.js) :
// {id, label, file} — file pointe vers un sprite uploadé, servi depuis /avatar-sprites.
function getCustomSpecies() {
  return readJson(CUSTOM_SPECIES_PATH, []);
}

function addCustomSpecies(entry) {
  const list = getCustomSpecies();
  list.push(entry);
  writeJson(CUSTOM_SPECIES_PATH, list);
  return list;
}

function removeCustomSpecies(id) {
  const list = getCustomSpecies().filter((s) => s.id !== id);
  writeJson(CUSTOM_SPECIES_PATH, list);
  return list;
}

// Activé/désactivé par avatar (codé en dur ou personnalisé) — absent de la map = activé par défaut,
// pour que tout le catalogue existant reste sélectionnable sans migration au moment de l'ajout de cette fonctionnalité.
function getSpeciesEnabled() {
  return readJson(SPECIES_ENABLED_PATH, {});
}

function setSpeciesEnabled(id, enabled) {
  const map = getSpeciesEnabled();
  map[id] = enabled;
  writeJson(SPECIES_ENABLED_PATH, map);
  return map;
}

// Avatars verrouillés contre des points de chaîne : id -> { rewardId, cost, title } (rewardId =
// la récompense Twitch créée via l'API, pour pouvoir la retrouver/supprimer plus tard).
function getSpeciesRewards() {
  return readJson(SPECIES_REWARDS_PATH, {});
}

function setSpeciesReward(id, reward) {
  const map = getSpeciesRewards();
  map[id] = reward;
  writeJson(SPECIES_REWARDS_PATH, map);
  return map;
}

function removeSpeciesReward(id) {
  const map = getSpeciesRewards();
  delete map[id];
  writeJson(SPECIES_REWARDS_PATH, map);
  return map;
}

// Collection de chaque avatar (onglets du catalogue et de la page /customize/) : id -> nom.
// Absent de la map = pas de collection (rangé dans "Autres").
function getSpeciesCollections() {
  return readJson(SPECIES_COLLECTIONS_PATH, {});
}

function setSpeciesCollection(id, name) {
  const map = getSpeciesCollections();
  if (name) map[id] = name;
  else delete map[id];
  writeJson(SPECIES_COLLECTIONS_PATH, map);
  return map;
}

// Avatars exclusifs : id -> [logins] des seuls viewers qui peuvent le porter (comme "mon-avatar"
// pour la streameuse). Absent de la map = avatar ouvert à tous (selon les autres règles).
function getSpeciesOwners() {
  return readJson(SPECIES_OWNERS_PATH, {});
}

function setSpeciesOwners(id, logins) {
  const map = getSpeciesOwners();
  if (logins.length) map[id] = logins;
  else delete map[id];
  writeJson(SPECIES_OWNERS_PATH, map);
  return map;
}

// Avatars débloqués par viewer (définitif, une fois échangé contre des points) : login -> [speciesId, ...]
function getUnlockedAvatars(login) {
  const map = readJson(UNLOCKED_AVATARS_PATH, {});
  return map[(login || '').toLowerCase()] || [];
}

function unlockAvatarForUser(login, speciesId) {
  const map = readJson(UNLOCKED_AVATARS_PATH, {});
  const key = (login || '').toLowerCase();
  const list = map[key] || (map[key] = []);
  if (!list.includes(speciesId)) list.push(speciesId);
  writeJson(UNLOCKED_AVATARS_PATH, map);
  return list;
}

// Humeur du mascotte (0-100), persiste entre les redémarrages du serveur
function getTamagotchiRewards() {
  return readJson(TAMAGOTCHI_REWARDS_PATH, {});
}

function setTamagotchiRewards(map) {
  writeJson(TAMAGOTCHI_REWARDS_PATH, map);
}

function getTamagotchiStats() {
  return readJson(TAMAGOTCHI_STATS_PATH, { since: Date.now(), users: {} });
}

function setTamagotchiStats(stats) {
  writeJson(TAMAGOTCHI_STATS_PATH, stats);
}

function getTamagotchiState() {
  return readJson(TAMAGOTCHI_PATH, { mood: 70, updatedAt: Date.now() });
}

function setTamagotchiState(state) {
  writeJson(TAMAGOTCHI_PATH, state);
  return state;
}

// Carnet de bord privé des viewers réguliers : notes admin seulement, jamais exposées côté overlay/viewer.
function getViewerNotes() {
  return readJson(VIEWER_NOTES_PATH, {});
}

function setViewerNote(login, data) {
  const notes = getViewerNotes();
  const lower = login.toLowerCase();
  notes[lower] = { ...data, login: lower, updatedAt: Date.now() };
  writeJson(VIEWER_NOTES_PATH, notes);
  return notes[lower];
}

function deleteViewerNote(login) {
  const notes = getViewerNotes();
  delete notes[login.toLowerCase()];
  writeJson(VIEWER_NOTES_PATH, notes);
}

function getAvatar(login) {
  const avatars = getAllAvatars();
  return avatars[login.toLowerCase()] || null;
}

function setAvatar(login, skin) {
  const avatars = getAllAvatars();
  avatars[login.toLowerCase()] = skin;
  writeJson(AVATARS_PATH, avatars);
  return avatars[login.toLowerCase()];
}

// Oublie l'avatar choisi : le viewer retombe sur son avatar par défaut.
function removeAvatar(login) {
  const avatars = getAllAvatars();
  delete avatars[login.toLowerCase()];
  writeJson(AVATARS_PATH, avatars);
}

function getTokens() {
  return readJson(TOKENS_PATH, null);
}

function setTokens(tokens) {
  writeJson(TOKENS_PATH, tokens);
}

function getSpotifyTokens() {
  return readJson(SPOTIFY_TOKENS_PATH, null);
}

function setSpotifyTokens(tokens) {
  writeJson(SPOTIFY_TOKENS_PATH, tokens);
}

function getStreamlabsToken() {
  const data = readJson(STREAMLABS_TOKEN_PATH, null);
  return data?.token || null;
}

function setStreamlabsToken(token) {
  if (token) writeJson(STREAMLABS_TOKEN_PATH, { token });
  else fs.rm(STREAMLABS_TOKEN_PATH, { force: true }, () => {});
}

// Stream Deck (page /deck/) : boutons + connexion OBS WebSocket. Fichier à part (pas settings.json) :
// structure libre gérée uniquement par server/routes/deck.js, et contient le mot de passe OBS.
function getDeck() {
  return readJson(DECK_PATH, null);
}

function setDeck(deck) {
  writeJson(DECK_PATH, deck);
}

function getObsConfig() {
  return readJson(OBS_CONFIG_PATH, null);
}

function setObsConfig(config) {
  if (config) writeJson(OBS_CONFIG_PATH, config);
  else fs.rm(OBS_CONFIG_PATH, { force: true }, () => {});
}

function mergeEventConfig(defaults, saved) {
  return { ...defaults, ...(saved || {}), position: { ...defaults.position, ...(saved?.position || {}) } };
}

// Réglages en cache mémoire : évite de relire/re-parser le fichier disque à chaque appel
// (ex: getSettings() était sinon appelé à chaque message de chat). Invalidé sur setSettings().
let settingsCache = null;

function getSettings() {
  if (settingsCache) return settingsCache;
  const saved = readJson(SETTINGS_PATH, {});
  settingsCache = {
    ...DEFAULT_SETTINGS,
    ...saved,
    zone: { ...DEFAULT_SETTINGS.zone, ...(saved.zone || {}) },
    nameTag: { ...DEFAULT_SETTINGS.nameTag, ...(saved.nameTag || {}) },
    spriteFlip: { ...DEFAULT_SETTINGS.spriteFlip, ...(saved.spriteFlip || {}) },
    timers: {
      intro: { ...DEFAULT_SETTINGS.timers.intro, ...(saved.timers?.intro || {}), position: { ...DEFAULT_SETTINGS.timers.intro.position, ...(saved.timers?.intro?.position || {}) } },
      pause: { ...DEFAULT_SETTINGS.timers.pause, ...(saved.timers?.pause || {}), position: { ...DEFAULT_SETTINGS.timers.pause.position, ...(saved.timers?.pause?.position || {}) } },
    },
    graffiti: {
      ...DEFAULT_SETTINGS.graffiti,
      ...(saved.graffiti || {}),
      position: { ...DEFAULT_SETTINGS.graffiti.position, ...(saved.graffiti?.position || {}) },
    },
    chatOverlay: {
      ...DEFAULT_SETTINGS.chatOverlay,
      ...(saved.chatOverlay || {}),
      position: { ...DEFAULT_SETTINGS.chatOverlay.position, ...(saved.chatOverlay?.position || {}) },
    },
    chatSound: {
      ...DEFAULT_SETTINGS.chatSound,
      ...(saved.chatSound || {}),
    },
    clipCommand: {
      ...DEFAULT_SETTINGS.clipCommand,
      ...(saved.clipCommand || {}),
    },
    shoutout: {
      ...DEFAULT_SETTINGS.shoutout,
      ...(saved.shoutout || {}),
      card: {
        ...DEFAULT_SETTINGS.shoutout.card,
        ...(saved.shoutout?.card || {}),
        position: { ...DEFAULT_SETTINGS.shoutout.card.position, ...(saved.shoutout?.card?.position || {}) },
      },
    },
    activityFeed: {
      ...DEFAULT_SETTINGS.activityFeed,
      ...(saved.activityFeed || {}),
      position: { ...DEFAULT_SETTINGS.activityFeed.position, ...(saved.activityFeed?.position || {}) },
    },
    followList: {
      ...DEFAULT_SETTINGS.followList,
      ...(saved.followList || {}),
      position: { ...DEFAULT_SETTINGS.followList.position, ...(saved.followList?.position || {}) },
    },
    socialLinks: {
      ...DEFAULT_SETTINGS.socialLinks,
      ...(saved.socialLinks || {}),
    },
    socialPlatforms: {
      ...DEFAULT_SETTINGS.socialPlatforms,
      ...(saved.socialPlatforms || {}),
    },
    raidCard: {
      ...DEFAULT_SETTINGS.raidCard,
      ...(saved.raidCard || {}),
      position: { ...DEFAULT_SETTINGS.raidCard.position, ...(saved.raidCard?.position || {}) },
    },
    nowPlaying: {
      ...DEFAULT_SETTINGS.nowPlaying,
      ...(saved.nowPlaying || {}),
      position: { ...DEFAULT_SETTINGS.nowPlaying.position, ...(saved.nowPlaying?.position || {}) },
    },
    messageBoards: Array.isArray(saved.messageBoards) ? saved.messageBoards : DEFAULT_SETTINGS.messageBoards,
    graffitiTemplates: Array.isArray(saved.graffitiTemplates) ? saved.graffitiTemplates : DEFAULT_SETTINGS.graffitiTemplates,
    activeGraffitiTemplateId: typeof saved.activeGraffitiTemplateId === 'string' || saved.activeGraffitiTemplateId === null
      ? (saved.activeGraffitiTemplateId ?? null)
      : DEFAULT_SETTINGS.activeGraffitiTemplateId,
    coHosts: Array.isArray(saved.coHosts) ? saved.coHosts : DEFAULT_SETTINGS.coHosts,
    customCommands: Array.isArray(saved.customCommands) ? saved.customCommands : DEFAULT_SETTINGS.customCommands,
    customCommandsPlayer: {
      ...DEFAULT_SETTINGS.customCommandsPlayer,
      ...(saved.customCommandsPlayer || {}),
      position: { ...DEFAULT_SETTINGS.customCommandsPlayer.position, ...(saved.customCommandsPlayer?.position || {}) },
    },
    commandsList: {
      ...DEFAULT_SETTINGS.commandsList,
      ...(saved.commandsList || {}),
      position: { ...DEFAULT_SETTINGS.commandsList.position, ...(saved.commandsList?.position || {}) },
    },
    donationTotal: {
      ...DEFAULT_SETTINGS.donationTotal,
      ...(saved.donationTotal || {}),
      position: { ...DEFAULT_SETTINGS.donationTotal.position, ...(saved.donationTotal?.position || {}) },
    },
    tamagotchi: {
      ...DEFAULT_SETTINGS.tamagotchi,
      ...(saved.tamagotchi || {}),
      position: { ...DEFAULT_SETTINGS.tamagotchi.position, ...(saved.tamagotchi?.position || {}) },
      stageSpecies: { ...DEFAULT_SETTINGS.tamagotchi.stageSpecies, ...(saved.tamagotchi?.stageSpecies || {}) },
      rewards: {
        ...DEFAULT_SETTINGS.tamagotchi.rewards,
        ...(saved.tamagotchi?.rewards || {}),
        actions: Object.fromEntries(Object.entries(DEFAULT_SETTINGS.tamagotchi.rewards.actions).map(([id, d]) => [
          id, { ...d, ...(saved.tamagotchi?.rewards?.actions?.[id] || {}) },
        ])),
      },
      eventReactions: { ...DEFAULT_SETTINGS.tamagotchi.eventReactions, ...(saved.tamagotchi?.eventReactions || {}) },
      chatActions: {
        pet: { ...DEFAULT_SETTINGS.tamagotchi.chatActions.pet, ...(saved.tamagotchi?.chatActions?.pet || {}) },
        feed: { ...DEFAULT_SETTINGS.tamagotchi.chatActions.feed, ...(saved.tamagotchi?.chatActions?.feed || {}) },
        play: { ...DEFAULT_SETTINGS.tamagotchi.chatActions.play, ...(saved.tamagotchi?.chatActions?.play || {}) },
        wash: { ...DEFAULT_SETTINGS.tamagotchi.chatActions.wash, ...(saved.tamagotchi?.chatActions?.wash || {}) },
        sleep: { ...DEFAULT_SETTINGS.tamagotchi.chatActions.sleep, ...(saved.tamagotchi?.chatActions?.sleep || {}) },
        heal: { ...DEFAULT_SETTINGS.tamagotchi.chatActions.heal, ...(saved.tamagotchi?.chatActions?.heal || {}) },
      },
    },
    events: {
      follow: mergeEventConfig(DEFAULT_SETTINGS.events.follow, saved.events?.follow),
      subscribe: mergeEventConfig(DEFAULT_SETTINGS.events.subscribe, saved.events?.subscribe),
      cheer: mergeEventConfig(DEFAULT_SETTINGS.events.cheer, saved.events?.cheer),
      raid: mergeEventConfig(DEFAULT_SETTINGS.events.raid, saved.events?.raid),
      donation: mergeEventConfig(DEFAULT_SETTINGS.events.donation, saved.events?.donation),
    },
    lastEvents: {
      follow: mergeEventConfig(DEFAULT_SETTINGS.lastEvents.follow, saved.lastEvents?.follow),
      subscribe: mergeEventConfig(DEFAULT_SETTINGS.lastEvents.subscribe, saved.lastEvents?.subscribe),
      cheer: mergeEventConfig(DEFAULT_SETTINGS.lastEvents.cheer, saved.lastEvents?.cheer),
      raid: mergeEventConfig(DEFAULT_SETTINGS.lastEvents.raid, saved.lastEvents?.raid),
      donation: mergeEventConfig(DEFAULT_SETTINGS.lastEvents.donation, saved.lastEvents?.donation),
    },
  };
  migrateGraffitiTo169(saved);
  return settingsCache;
}

// Ancien graffiti (petite zone, grille 60x34) → format du stream 1920x1080 en plein écran.
// Fait une seule fois ; le dessin existant est gardé (ses cases restent dans la nouvelle grille).
function migrateGraffitiTo169(saved) {
  if (!saved.graffiti || saved.graffiti.format === '16:9') return;
  const { cols, rows, position, format } = DEFAULT_SETTINGS.graffiti;
  settingsCache.graffiti = { ...settingsCache.graffiti, cols, rows, position: { ...position }, format };
  writeJson(SETTINGS_PATH, { ...saved, graffiti: settingsCache.graffiti });
  const canvas = getCanvas();
  writeJson(CANVAS_PATH, { ...canvas, cols, rows });
  console.log('[graffiti] passage au format 1920x1080 (grille 128x72, plein écran)');
}

function setSettings(settings) {
  writeJson(SETTINGS_PATH, settings);
  settingsCache = null; // invalidé, sera recalculé au prochain getSettings()
  return settings;
}

module.exports = {
  getAllAvatars,
  getAvatar,
  setAvatar,
  getTokens,
  setTokens,
  getSpotifyTokens,
  setSpotifyTokens,
  getStreamlabsToken,
  setStreamlabsToken,
  getObsConfig,
  setObsConfig,
  getDeck,
  setDeck,
  getSettings,
  setSettings,
  getCanvas,
  setCanvasCell,
  resetCanvas,
  getPeople,
  addPerson,
  getAttendance,
  setAttendance,
  removePerson,
  getUnfollows,
  addUnfollow,
  getLastEvents,
  setLastEvent,
  getDonationTotal,
  addDonationAmount,
  setDonationTotal,
  getCustomSpecies,
  addCustomSpecies,
  removeCustomSpecies,
  getSpeciesEnabled,
  setSpeciesEnabled,
  getSpeciesRewards,
  setSpeciesReward,
  removeSpeciesReward,
  getSpeciesCollections,
  setSpeciesCollection,
  getSpeciesOwners,
  setSpeciesOwners,
  removeAvatar,
  getUnlockedAvatars,
  unlockAvatarForUser,
  getTamagotchiState,
  getTamagotchiRewards,
  getTamagotchiStats,
  setTamagotchiStats,
  setTamagotchiRewards,
  setTamagotchiState,
  getViewerNotes,
  setViewerNote,
  deleteViewerNote,
  DEFAULT_SETTINGS,
  DATA_DIR,
};
