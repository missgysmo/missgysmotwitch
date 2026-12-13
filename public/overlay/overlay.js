const stage = document.getElementById('stage');
const eventLayer = document.getElementById('event-layer');
const timerLayer = document.getElementById('timer-layer');
const GRAFFITI_CELL_PX = 8;
const graffitiCanvas = document.getElementById('graffiti-canvas');
const graffitiCtx = graffitiCanvas.getContext('2d');
const chatOverlayEl = document.getElementById('chat-overlay');
const chatOverlayListEl = document.getElementById('chat-overlay-list');
const activityFeedEl = document.getElementById('activity-feed');
const activityFeedTrackEl = document.getElementById('activity-feed-track');
const followListEl = document.getElementById('follow-list');
const followListTrackEl = document.getElementById('follow-list-track');
const tamagotchiEl = document.getElementById('tamagotchi');
const tamagotchiImgEl = document.getElementById('tamagotchi-img');
const tamagotchiBodyEl = document.getElementById('tamagotchi-body');
const tamagotchiLabelEl = document.getElementById('tamagotchi-label');
const tamagotchiStatsEl = document.getElementById('tamagotchi-stats');
const tamagotchiNeedsEl = document.getElementById('tamagotchi-needs');
const tamagotchiPoopsEl = document.getElementById('tamagotchi-poops');
const tamagotchiSayEl = document.getElementById('tamagotchi-say');
const raidCardEl = document.getElementById('raid-card');
const shoutoutCardEl = document.getElementById('shoutout-card');
const nowPlayingEl = document.getElementById('now-playing');
const nowPlayingArtEl = document.getElementById('now-playing-art');
const nowPlayingTitleEl = document.getElementById('now-playing-title');
const nowPlayingArtistEl = document.getElementById('now-playing-artist');
// Zones de messages personnalisés (bandeau défilant ou panneau), plusieurs zones indépendantes
// possibles (ex: un bandeau sponsors en haut + un panneau annonces en bas) : les éléments DOM sont
// créés/détruits dynamiquement par board (voir applyMessageBoards plus bas), pas de const fixe ici.
const messageBoardEls = new Map(); // boardId -> { tickerEl, tickerTrackEl, panelEl, panelInnerEl, panelImgEl, panelTextEl, timer, rotationIndex }

// Affichage permanent "Dernier follow/sub/bits/raid : {user}", indépendant des alertes
// temporaires (showEvent) : créé une fois ici (avant le tout premier applySettings() plus bas,
// sinon applyLastEventsLayout() planterait en référençant un objet pas encore déclaré), reste
// à l'écran, se met juste à jour au prochain événement du même type.
const lastEventEls = {};
for (const key of ['follow', 'subscribe', 'cheer', 'raid', 'donation']) {
  const el = document.createElement('div');
  el.className = 'last-event';
  el.style.display = 'none';
  document.body.appendChild(el);
  lastEventEls[key] = el;
}
let donationTotalAmount = 0;
const donationTotalEl = document.createElement('div');
donationTotalEl.className = 'last-event donation-total';
donationTotalEl.style.display = 'none';
document.body.appendChild(donationTotalEl);

const customCommandPlayerEl = document.getElementById('custom-command-player');
const customCommandVideoEl = document.getElementById('custom-command-video');
const commandsListEl = document.getElementById('commands-list-panel');
const commandsListTitleEl = document.getElementById('commands-list-title');
const commandsListItemsEl = document.getElementById('commands-list-items');

// Déplacement + gestes de repos de la mascotte : un seul sprite, donc tout est simulé par
// transformation CSS sur l'image (pas de vraies poses dessinées) plutôt qu'un changement d'image.
// Déclarés ici (avant applySettings() plus bas) pour éviter une erreur d'accès avant initialisation.
let tamagotchiBehaviorStarted = false;
let tamagotchiWalkTimer = null;
let tamagotchiWalkEndTimer = null;
let tamagotchiIdleTimer = null;
const TAMAGOTCHI_IDLE_GESTURES = ['idle-stretch', 'idle-look-left', 'idle-look-right'];
// Dernier état reçu du serveur (besoins, étape d'évolution…) ; null tant qu'il n'est pas arrivé.
let tamaState = null;
// Déclarées ici (avant applySettings() plus bas) : utilisées dès le premier affichage de la mascotte.
const TAMA_STAGE_SCALE = { egg: 0.62, baby: 0.55, child: 0.7, teen: 0.85, adult: 1 };
// Images intégrées utilisables à chaque âge (dashboard → Mascotte → Apparence à chaque âge)
const TAMA_BUILTIN_SPRITES = {
  'moka-egg': '/overlay/sprites/moka-egg.png',
  'moka-baby': '/overlay/sprites/moka-baby.png',
  'moka-child': '/overlay/sprites/moka-child.png',
  'moka-adult': '/overlay/sprites/moka-adult.png',
  mascot: '/overlay/sprites/mascot.png',
};
// Avec la mascotte officielle, chaque âge a par défaut son image de Moka (planche de la streameuse) :
// œuf du nid → bébé dans sa coquille → enfant à la cape de feuilles → ado = chaton à capuche → chat-druide adulte.
const TAMA_MOKA_LINE = { egg: 'moka-egg', baby: 'moka-baby', child: 'moka-child', teen: 'mascot', adult: 'moka-adult' };

// Permet d'ajouter chaque module comme source OBS indépendante :
// /overlay/?modules=avatars,chat,canvas,timers — sans le paramètre du tout : tous activés
// (compatibilité avec les anciens liens). Avec le paramètre présent mais vide (?modules=) :
// aucun module activé, ce qui permet au générateur du dashboard de représenter "rien coché".
const obsUrlParams = new URLSearchParams(location.search);
const ENABLED_MODULES = obsUrlParams.has('modules')
  ? new Set((obsUrlParams.get('modules') || '').split(',').map((m) => m.trim()).filter(Boolean))
  : null;
// Zones de messages affichées par CE lien : /overlay/?boards=id1,id2 — sans le paramètre, toutes
// les zones (anciens liens, et nouvelles zones créées après coup) ; présent mais vide : aucune.
// Permet des messages différents selon l'overlay/la scène OBS.
const ENABLED_BOARDS = obsUrlParams.has('boards')
  ? new Set((obsUrlParams.get('boards') || '').split(',').map((b) => b.trim()).filter(Boolean))
  : null;
function moduleEnabled(name) {
  return !ENABLED_MODULES || ENABLED_MODULES.has(name);
}
if (!moduleEnabled('avatars')) document.body.classList.add('module-avatars-off');
if (!moduleEnabled('chat')) document.body.classList.add('module-chat-off');
if (!moduleEnabled('canvas')) document.body.classList.add('module-canvas-off');
if (!moduleEnabled('timers')) document.body.classList.add('module-timers-off');
if (!moduleEnabled('activity')) document.body.classList.add('module-activity-off');
if (!moduleEnabled('people')) document.body.classList.add('module-people-off');
if (!moduleEnabled('tamagotchi')) document.body.classList.add('module-tamagotchi-off');
if (!moduleEnabled('raidcard')) document.body.classList.add('module-raidcard-off');
if (!moduleEnabled('shoutout')) document.body.classList.add('module-shoutout-off');
if (!moduleEnabled('nowplaying')) document.body.classList.add('module-nowplaying-off');
if (!moduleEnabled('customcommands')) document.body.classList.add('module-customcommands-off');
if (!moduleEnabled('lastevents')) document.body.classList.add('module-lastevents-off');
if (!moduleEnabled('alerts')) document.body.classList.add('module-alerts-off');
if (!moduleEnabled('donation')) document.body.classList.add('module-donation-off');
if (!moduleEnabled('messages')) document.body.classList.add('module-messages-off');
if (!moduleEnabled('commandslist')) document.body.classList.add('module-commandslist-off');

const SPECIES_FILES = {
  'mon-avatar': 'mon-avatar.png',
  cat: 'cat.png',
  'cosmic-cat': 'cosmic-cat.png',
  'cyber-unicorn': 'cyber-unicorn.png',
  dino: 'dino.png',
  girl: 'girl.png',
  'grunge-boy': 'grunge-boy.png',
  unicorn: 'unicorn.png',
  alien: 'alien.png',
  boy: 'boy.png',
  'cyber-triceratops': 'cyber-triceratops.png',
  'cyber-raptor': 'cyber-raptor.png',
  'cyber-puppy': 'cyber-puppy.png',
  'cyber-wolf': 'cyber-wolf.png',
  'gothic-girl': 'gothic-girl.png',
  guerriere: 'guerriere.png',
  ninja: 'ninja.png',
  panda: 'panda.png',
  pizza: 'pizza.png',
  'skate-boy': 'skate-boy.png',
  witch: 'witch.png',
};

// Avatars personnalisés ajoutés par l'admin (en plus de SPECIES_FILES ci-dessus, codé en dur) :
// chargés au démarrage, puis rechargés dès qu'un avatar inconnu apparaît (avatar ajouté après
// l'ouverture de l'overlay dans OBS) ; les avatars déjà affichés sont alors redessinés.
const CUSTOM_SPECIES_SRC = {};
let speciesLoading = null;
let lastSpeciesLoad = 0;
function loadCustomSpecies() {
  if (speciesLoading) return speciesLoading;
  lastSpeciesLoad = Date.now();
  speciesLoading = fetch('/api/species/sprites').then((r) => r.json()).then((list) => {
    for (const s of list) {
      if (s.src && !SPECIES_FILES[s.id]) CUSTOM_SPECIES_SRC[s.id] = s.src;
    }
    refreshSpriteUsers();
  }).catch(() => {}).finally(() => { speciesLoading = null; });
  return speciesLoading;
}
loadCustomSpecies();

// Avatar inconnu : on recharge la liste (au plus toutes les 10 s, pour ne pas spammer le serveur).
function requestSpeciesReload() {
  if (!speciesLoading && Date.now() - lastSpeciesLoad > 10000) loadCustomSpecies();
}

// Redessine tout ce qui affiche un sprite, maintenant que la liste est à jour.
function refreshSpriteUsers() {
  for (const entry of avatars.values()) {
    if (entry.el && entry.el._skin) applySkin(entry.el, entry.el._skin);
  }
  for (const species of Object.keys(stickerImages)) {
    if (CUSTOM_SPECIES_SRC[species] && stickerImages[species].dataset.fallback) delete stickerImages[species];
  }
  if (typeof redrawGraffitiCanvas === 'function') redrawGraffitiCanvas();
  if (settings.tamagotchi) updateTamagotchiSprite();
}

// Version du sprite sans le vide transparent qui l'entoure : sans ça, un personnage avec beaucoup
// de marge dans son image paraît plus petit que les autres à taille égale. Calculée une fois par
// image (canvas), puis réutilisée ; en attendant (ou en cas d'échec), l'image d'origine est utilisée.
const trimmedSprites = new Map(); // src -> dataURL | Promise | null
function trimmedSpriteSrc(src, onReady) {
  const cached = trimmedSprites.get(src);
  if (typeof cached === 'string') return cached;
  if (cached === undefined) {
    trimmedSprites.set(src, new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
          let minX = width, minY = height, maxX = -1, maxY = -1;
          for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
              if (data[(y * width + x) * 4 + 3] > 10) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
              }
            }
          }
          if (maxX < 0) { trimmedSprites.set(src, null); return resolve(null); }
          const out = document.createElement('canvas');
          out.width = maxX - minX + 1;
          out.height = maxY - minY + 1;
          out.getContext('2d').drawImage(canvas, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
          const url = out.toDataURL('image/png');
          trimmedSprites.set(src, url);
          resolve(url);
        } catch {
          trimmedSprites.set(src, null);
          resolve(null);
        }
      };
      img.onerror = () => { trimmedSprites.set(src, null); resolve(null); };
      img.src = src;
    }));
  }
  const pending = trimmedSprites.get(src);
  if (pending instanceof Promise && onReady) pending.then((url) => { if (url) onReady(url); });
  return src;
}

function spriteSrcFor(species) {
  if (SPECIES_FILES[species]) return `/overlay/sprites/${SPECIES_FILES[species]}`;
  if (CUSTOM_SPECIES_SRC[species]) return CUSTOM_SPECIES_SRC[species];
  if (species && species !== 'mascot') requestSpeciesReload();
  return `/overlay/sprites/${SPECIES_FILES.cat}`;
}

const avatars = new Map(); // login -> { el, moveTimer }

let settings = {
  avatarSize: 64,
  zone: { top: 8, right: 5, bottom: 8, left: 5 },
  moveIntervalMs: 4500,
  moveVarianceMs: 2000,
  transitionSeconds: 4,
  movementPattern: 'random',
  corridorPosition: 50,
  mirrorOnDirection: true,
  transitionEffect: true,
  nameTag: { show: true, fontSize: 13, color: '#ffffff' },
  ownerNameColor: '#ffd633',
  ownerSize: 64,
  graffiti: { enabled: true, cols: 128, rows: 72, cooldownSeconds: 8, position: { x: 0, y: 0, width: 100, height: 100 } },
  chatOverlay: {
    enabled: false, maxMessages: 8, fontSize: 14, textColor: '#ffffff', colorMode: 'twitch', style: 'list', rotation: 0,
    bgColor: '#000000', bgOpacity: 55, fadeSeconds: 12, position: { x: 78, y: 55, width: 20, height: 40 },
  },
  spriteFlip: {
    cat: true, 'cosmic-cat': true, 'cyber-unicorn': true, dino: false,
    girl: false, 'grunge-boy': false, unicorn: false, 'mon-avatar': true,
    alien: false, boy: false, 'cyber-triceratops': true, 'cyber-raptor': false,
    'cyber-puppy': false, 'cyber-wolf': false, 'gothic-girl': false, guerriere: false,
    ninja: false, panda: false, pizza: false, 'skate-boy': false, witch: false,
  },
  events: {
    follow: { enabled: true, showText: true, text: '💜 {user} vient de follow !', color: '#ffffff', fontFamily: 'system-ui', fontSize: 16, reaction: 'pulse', position: { x: 50, y: 14 } },
    subscribe: { enabled: true, showText: true, text: '⭐ {user} vient de s\'abonner !', color: '#ffffff', fontFamily: 'system-ui', fontSize: 16, reaction: 'jump', position: { x: 50, y: 14 } },
    cheer: { enabled: true, showText: true, text: '💎 {user} a cheer {bits} bits !', color: '#ffffff', fontFamily: 'system-ui', fontSize: 16, reaction: 'shake', position: { x: 50, y: 14 } },
    raid: { enabled: true, showText: true, text: '🚀 Raid de {user} ({viewers} viewers) !', color: '#ffffff', fontFamily: 'system-ui', fontSize: 16, reaction: 'bounce', position: { x: 50, y: 14 } },
  },
  lastEvents: {
    follow: { enabled: false, text: 'Dernier follow : {user}', color: '#ffffff', fontFamily: 'system-ui', fontSize: 18, position: { x: 2, y: 2 } },
    subscribe: { enabled: false, text: 'Dernier sub : {user}', color: '#ffffff', fontFamily: 'system-ui', fontSize: 18, position: { x: 2, y: 7 } },
    cheer: { enabled: false, text: 'Derniers bits : {user} ({bits})', color: '#ffffff', fontFamily: 'system-ui', fontSize: 18, position: { x: 2, y: 12 } },
    raid: { enabled: false, text: 'Dernier raid : {user} ({viewers} viewers)', color: '#ffffff', fontFamily: 'system-ui', fontSize: 18, position: { x: 2, y: 17 } },
  },
  activityFeed: {
    enabled: false, fontSize: 15, textColor: '#ffffff', bgColor: '#000000', bgOpacity: 55, speedSeconds: 18,
    position: { x: 25, y: 92, width: 50, height: 6 },
  },
  followList: {
    enabled: false, mode: 'both', fontSize: 14, textColor: '#ffffff', bgColor: '#000000', bgOpacity: 55, speedSeconds: 30,
    position: { x: 2, y: 2, width: 20, height: 50 },
  },
  tamagotchi: {
    enabled: false, name: 'Mascotte', showName: true, species: 'mascot', size: 96, showBar: true, walkRadius: 10,
    stageSpecies: { baby: '', child: '', teen: '', adult: '' },
    position: { x: 90, y: 85 },
  },
  raidCard: {
    enabled: true, durationSeconds: 12, fontSize: 16, textColor: '#ffffff', bgColor: '#000000', bgOpacity: 70,
    position: { x: 50, y: 50 },
  },
  nowPlaying: {
    enabled: false, showArt: true, fontSize: 15, textColor: '#ffffff', bgColor: '#000000', bgOpacity: 60,
    position: { x: 2, y: 88, width: 26, height: 10 },
  },
  customCommandsPlayer: {
    position: { x: 20, y: 15, width: 60, height: 60 },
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
  messageBoards: [],
};

// Résolution de référence sur laquelle les tailles d'avatar (en px) ont été pensées.
// Sans ça, une source OBS plus petite/plus grande que les autres garde les mêmes px fixes,
// ce qui déforme la zone de déplacement (marges en %, avatar en px fixe) au point de parfois
// bloquer tout mouvement horizontal/vertical (donc plus de flip, et un arrêt avant le bord).
const REF_WIDTH = 1920;
const REF_HEIGHT = 1080;

function resolutionScale() {
  const scale = Math.min(window.innerWidth / REF_WIDTH, window.innerHeight / REF_HEIGHT);
  return Math.min(2, Math.max(0.3, scale || 1));
}

function scaledAvatarSize() {
  return settings.avatarSize * resolutionScale();
}

function scaledOwnerSize() {
  return settings.ownerSize * resolutionScale();
}

function applySettings(newSettings) {
  settings = newSettings;
  const root = document.documentElement.style;
  root.setProperty('--avatar-size', `${scaledAvatarSize()}px`);
  root.setProperty('--avatar-transition', `${settings.transitionSeconds}s`);
  root.setProperty('--name-font-size', `${settings.nameTag.fontSize}px`);
  root.setProperty('--name-color', settings.nameTag.color);
  document.body.classList.toggle('hide-names', !settings.nameTag.show);
  const ownerEntry = [...avatars.values()].find((e) => e.el.dataset.owner === '1');
  if (ownerEntry) {
    const size = scaledOwnerSize();
    const ownerImg = ownerEntry.el.querySelector('.avatar');
    ownerImg.style.maxWidth = `${size * 2}px`;
    ownerImg.style.maxHeight = '';
    ownerImg.style.width = 'auto';
    ownerImg.style.height = `${size}px`;
    ownerEntry.el.querySelector('.avatar-name').style.color = settings.ownerNameColor;
  }
  applyGraffitiLayout();
  applyChatOverlayLayout();
  applyActivityFeedLayout();
  applyFollowListLayout();
  applyTamagotchiLayout();
  applyRaidCardLayout();
  applyShoutoutCardLayout();
  applyNowPlayingLayout();
  applyCustomCommandsPlayerLayout();
  applyCommandsListLayout();
  applyLastEventsLayout();
  applyDonationTotalLayout();
  applyMessageBoards();
}

applySettings(settings);
window.addEventListener('resize', () => applySettings(settings));

function zoneBounds() {
  const { top, right, bottom, left } = settings.zone;
  const size = scaledAvatarSize();
  let minX = (left / 100) * window.innerWidth;
  let maxX = window.innerWidth - (right / 100) * window.innerWidth - size;
  let minY = (top / 100) * window.innerHeight;
  let maxY = window.innerHeight - (bottom / 100) * window.innerHeight - size;
  // Si les marges configurées + la taille de l'avatar laissent une zone de largeur/hauteur
  // nulle ou négative, on retombe sur tout l'écran plutôt que de coller tous les avatars
  // au même coin (minX/minY) sans aucune marge de déplacement.
  if (maxX <= minX) { minX = 0; maxX = Math.max(0, window.innerWidth - size); }
  if (maxY <= minY) { minY = 0; maxY = Math.max(0, window.innerHeight - size); }
  return { minX, maxX, minY, maxY };
}

function randomPos() {
  const { minX, maxX, minY, maxY } = zoneBounds();
  return {
    x: minX + Math.random() * (maxX - minX),
    y: minY + Math.random() * (maxY - minY),
  };
}

function nextPos(entry) {
  const bounds = zoneBounds();
  const pattern = settings.movementPattern;
  const corridor = settings.corridorPosition / 100;

  if (pattern === 'horizontal') {
    const laneY = bounds.minY + corridor * (bounds.maxY - bounds.minY);
    entry.dirX = entry.dirX === 1 ? -1 : 1;
    return { x: entry.dirX === 1 ? bounds.maxX : bounds.minX, y: laneY };
  }

  if (pattern === 'vertical') {
    const laneX = bounds.minX + corridor * (bounds.maxX - bounds.minX);
    entry.dirY = entry.dirY === 1 ? -1 : 1;
    return { x: laneX, y: entry.dirY === 1 ? bounds.maxY : bounds.minY };
  }

  if (pattern === 'circular') {
    if (!entry.circle) {
      const cx = (bounds.minX + bounds.maxX) / 2;
      const cy = (bounds.minY + bounds.maxY) / 2;
      const r = Math.min((bounds.maxX - bounds.minX) / 2, (bounds.maxY - bounds.minY) / 2);
      entry.circle = { cx, cy, r, angle: Math.random() * Math.PI * 2 };
    }
    entry.circle.angle += Math.PI / 4;
    const { cx, cy, r, angle } = entry.circle;
    return {
      x: Math.min(bounds.maxX, Math.max(bounds.minX, cx + r * Math.cos(angle))),
      y: Math.min(bounds.maxY, Math.max(bounds.minY, cy + r * Math.sin(angle))),
    };
  }

  return randomPos();
}

function initialPos(entry) {
  const bounds = zoneBounds();
  const pattern = settings.movementPattern;
  const corridor = settings.corridorPosition / 100;

  // Point de départ réparti au hasard le long du couloir (plutôt que toujours le même bord) :
  // sinon plusieurs avatars créés d'affilée (ex: tester plusieurs personnages) se retrouvent
  // tous empilés exactement au même endroit jusqu'à leur premier déplacement.
  if (pattern === 'horizontal') {
    entry.dirX = -1;
    return { x: bounds.minX + Math.random() * (bounds.maxX - bounds.minX), y: bounds.minY + corridor * (bounds.maxY - bounds.minY) };
  }
  if (pattern === 'vertical') {
    entry.dirY = -1;
    return { x: bounds.minX + corridor * (bounds.maxX - bounds.minX), y: bounds.minY + Math.random() * (bounds.maxY - bounds.minY) };
  }
  return randomPos();
}

function createAvatarEl(login, skin, entry) {
  const wrap = document.createElement('div');
  wrap.className = 'avatar-wrap';
  wrap.innerHTML = `
    <div class="avatar-name">${escapeHtml(login)}</div>
    <img class="avatar" alt="" />
  `;
  applySkin(wrap, skin);
  stage.appendChild(wrap);
  const pos = initialPos(entry);
  wrap.style.left = `${pos.x}px`;
  wrap.style.top = `${pos.y}px`;
  if (settings.transitionEffect) {
    wrap.style.opacity = '0';
    requestAnimationFrame(() => requestAnimationFrame(() => { wrap.style.opacity = '1'; }));
  }
  return wrap;
}

function removeAvatarEl(entry) {
  clearTimeout(entry.moveTimer);
  if (settings.transitionEffect) {
    entry.el.style.opacity = '0';
    setTimeout(() => entry.el.remove(), settings.transitionSeconds * 1000);
  } else {
    entry.el.remove();
  }
}

function applySkin(el, skin) {
  const img = el.querySelector('.avatar');
  const name = el.querySelector('.avatar-name');
  el._skin = skin; // gardé pour le redessiner quand la liste des avatars perso est rechargée
  const src = spriteSrcFor(skin.species);
  if (img.dataset.rawSrc !== src) {
    img.dataset.rawSrc = src;
    img.src = trimmedSpriteSrc(src, (url) => { if (img.dataset.rawSrc === src) img.src = url; });
  }
  el.dataset.species = skin.species;
  const isOwner = !!skin.owner || skin.species === 'mon-avatar';
  el.dataset.owner = isOwner ? '1' : '';

  if (isOwner) {
    const size = scaledOwnerSize();
    img.style.maxWidth = `${size * 2}px`;
    img.style.maxHeight = '';
    img.style.width = 'auto';
    img.style.height = `${size}px`;
    img.style.filter = 'none';
    name.style.color = settings.ownerNameColor;
  } else {
    img.style.maxWidth = '';
    img.style.maxHeight = '';
    img.style.width = '';
    img.style.height = '';
    img.style.filter = skin.hue ? `hue-rotate(${skin.hue}deg)` : 'none';
    name.style.color = '';
  }
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function wander(login) {
  const entry = avatars.get(login);
  if (!entry) return;
  const pos = nextPos(entry);
  if (settings.mirrorOnDirection) {
    // parseFloat('0px') vaut 0, qui est "falsy" : un `||` ici écraserait par erreur une vraie
    // position de départ à 0 (ex: bord gauche de la zone) et masquerait le tout premier mouvement.
    const parsedLeft = parseFloat(entry.el.style.left);
    const prevX = Number.isNaN(parsedLeft) ? pos.x : parsedLeft;
    if (Math.abs(pos.x - prevX) > 1) {
      const movingLeft = pos.x < prevX;
      const mirror = settings.spriteFlip[entry.el.dataset.species] ? !movingLeft : movingLeft;
      entry.el.querySelector('.avatar').style.transform = mirror ? 'scaleX(-1)' : 'scaleX(1)';
    }
  }
  entry.el.style.left = `${pos.x}px`;
  entry.el.style.top = `${pos.y}px`;
  // laisse toujours le trajet en cours se terminer avant d'en lancer un nouveau,
  // sinon l'avatar est sans cesse redirigé avant d'atteindre sa destination
  const wait = Math.max(settings.moveIntervalMs, settings.transitionSeconds * 1000) + Math.random() * settings.moveVarianceMs;
  entry.moveTimer = setTimeout(() => wander(login), wait);
}

// --- Graffiti collectif (!pixel / !sticker) ---
let graffitiState = { cols: 60, rows: 34, cells: {} };
const stickerImages = {};
function getStickerImage(species) {
  if (!stickerImages[species]) {
    const img = new Image();
    img.src = spriteSrcFor(species);
    if (!SPECIES_FILES[species] && !CUSTOM_SPECIES_SRC[species]) img.dataset.fallback = '1';
    stickerImages[species] = img;
  }
  return stickerImages[species];
}

function drawGraffitiCell(x, y, cell) {
  const px = x * GRAFFITI_CELL_PX;
  const py = y * GRAFFITI_CELL_PX;
  graffitiCtx.clearRect(px, py, GRAFFITI_CELL_PX, GRAFFITI_CELL_PX);
  if (!cell) return;
  if (cell.type === 'pixel') {
    graffitiCtx.fillStyle = cell.color;
    graffitiCtx.fillRect(px, py, GRAFFITI_CELL_PX, GRAFFITI_CELL_PX);
  } else if (cell.type === 'sticker') {
    const size = GRAFFITI_CELL_PX * 3;
    const img = getStickerImage(cell.species);
    const draw = () => graffitiCtx.drawImage(img, px - GRAFFITI_CELL_PX, py - GRAFFITI_CELL_PX, size, size);
    if (img.complete) draw();
    else img.addEventListener('load', draw, { once: true });
  }
}

function redrawGraffitiCanvas() {
  graffitiCtx.clearRect(0, 0, graffitiCanvas.width, graffitiCanvas.height);
  for (const key in graffitiState.cells) {
    const [x, y] = key.split(',').map(Number);
    drawGraffitiCell(x, y, graffitiState.cells[key]);
  }
}

function initGraffitiCanvas(data) {
  graffitiState = { cols: data.cols, rows: data.rows, cells: data.cells || {} };
  graffitiCanvas.width = graffitiState.cols * GRAFFITI_CELL_PX;
  graffitiCanvas.height = graffitiState.rows * GRAFFITI_CELL_PX;
  redrawGraffitiCanvas();
}

function applyGraffitiLayout() {
  const g = settings.graffiti;
  graffitiCanvas.style.display = g.enabled ? 'block' : 'none';
  graffitiCanvas.style.left = `${g.position.x}%`;
  graffitiCanvas.style.top = `${g.position.y}%`;
  graffitiCanvas.style.width = `${g.position.width}%`;
  graffitiCanvas.style.height = `${g.position.height}%`;
}

function applyChatOverlayLayout() {
  const c = settings.chatOverlay;
  chatOverlayEl.style.display = c.enabled ? 'flex' : 'none';
  chatOverlayEl.style.left = `${c.position.x}%`;
  chatOverlayEl.style.top = `${c.position.y}%`;
  chatOverlayEl.style.width = `${c.position.width}%`;
  chatOverlayEl.style.height = `${c.position.height}%`;
  chatOverlayEl.style.fontSize = `${c.fontSize}px`;
  chatOverlayEl.style.color = c.textColor;
  chatOverlayEl.style.transform = `rotate(${c.rotation}deg)`;
  chatOverlayEl.classList.toggle('style-bubbles', c.style === 'bubbles');
  chatOverlayEl.classList.toggle('style-list', c.style !== 'bubbles');
  const rgb = hexToRgb(c.bgColor);
  chatOverlayEl.style.background = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${c.bgOpacity / 100})`;
}

function applyActivityFeedLayout() {
  const a = settings.activityFeed;
  activityFeedEl.style.display = a.enabled ? 'block' : 'none';
  activityFeedEl.style.left = `${a.position.x}%`;
  activityFeedEl.style.top = `${a.position.y}%`;
  activityFeedEl.style.width = `${a.position.width}%`;
  activityFeedEl.style.height = `${a.position.height}%`;
  activityFeedEl.style.fontSize = `${a.fontSize}px`;
  activityFeedEl.style.color = a.textColor;
  const rgb = hexToRgb(a.bgColor);
  activityFeedEl.style.background = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${a.bgOpacity / 100})`;
  activityFeedTrackEl.style.animationDuration = `${a.speedSeconds}s`;
}

function applyFollowListLayout() {
  const f = settings.followList;
  followListEl.style.display = f.enabled ? 'block' : 'none';
  followListEl.style.left = `${f.position.x}%`;
  followListEl.style.top = `${f.position.y}%`;
  followListEl.style.width = `${f.position.width}%`;
  followListEl.style.height = `${f.position.height}%`;
  followListEl.style.fontSize = `${f.fontSize}px`;
  followListEl.style.color = f.textColor;
  const rgb = hexToRgb(f.bgColor);
  followListEl.style.background = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${f.bgOpacity / 100})`;
  followListTrackEl.style.animationDuration = `${f.speedSeconds}s`;
}

const ACTIVITY_LABELS = {
  follow: (a) => `💜 ${a.displayName} vient de follow !`,
  subscribe: (a) => (a.extra ? `⭐ ${a.displayName} se réabonne (${a.extra}) !` : `⭐ ${a.displayName} vient de s'abonner !`),
  cheer: (a) => `💎 ${a.displayName} a cheer ${a.extra} bits !`,
  raid: (a) => `🚀 Raid de ${a.displayName} (${a.extra} viewers) !`,
  donation: (a) => `🎁 ${a.displayName} a fait un don de ${a.extra} !`,
};

function renderActivity(recent) {
  const items = recent.slice(0, RECENT_ACTIVITY_DISPLAY_MAX).map((a) => {
    const label = ACTIVITY_LABELS[a.kind];
    return label ? `<span class="activity-feed-item">${escapeHtml(label(a))}</span>` : '';
  });
  // dupliqué pour un défilement continu sans trou visible
  activityFeedTrackEl.innerHTML = items.join('') + items.join('');
}

function renderPeople(people) {
  const mode = settings.followList.mode;
  const nameItems = (list, tag) => (list || []).map((p) => `<span class="follow-list-item">${tag} ${escapeHtml(p.displayName)}${p.extra ? ` (${p.extra})` : ''}</span>`);

  let items;
  if (mode === 'followers') {
    items = nameItems(people.followers, '💜');
  } else if (mode === 'subs') {
    items = nameItems(people.subs, '⭐');
  } else {
    // Groupé par section (Followers, Subs, Bits, Raids) plutôt que mélangé, pour que ce soit
    // lisible en défilant — séparées par une barre multicolore plutôt qu'un simple titre discret.
    const divider = `<span class="follow-list-divider"></span>`;
    items = [
      `<span class="follow-list-header">Followers</span>`,
      ...nameItems(people.followers, '💜'),
      divider,
      `<span class="follow-list-header">Subs</span>`,
      ...nameItems(people.subs, '⭐'),
      divider,
      `<span class="follow-list-header">Bits</span>`,
      ...nameItems(people.cheers, '💎'),
      divider,
      `<span class="follow-list-header">Raids</span>`,
      ...nameItems(people.raids, '🚀'),
      divider,
    ];
  }
  followListTrackEl.innerHTML = items.join('') + items.join('');
}

function applyTamagotchiLayout() {
  const t = settings.tamagotchi;
  tamagotchiEl.style.display = t.enabled ? 'flex' : 'none';
  tamagotchiEl.style.left = `${t.position.x}%`;
  tamagotchiEl.style.top = `${t.position.y}%`;
  tamagotchiEl.style.width = `${t.size}px`;
  tamagotchiEl.classList.toggle('hide-bar', !t.showBar);
  if (tamaState) renderTamagotchiState(tamaState); else updateTamagotchiSprite();
  startTamagotchiBehavior();
}

function tamagotchiMoodFactor() {
  if (tamagotchiEl.classList.contains('mood-sad')) return 1.6; // triste : bouge moins souvent
  if (tamagotchiEl.classList.contains('mood-happy')) return 0.65; // contente : plus agitée
  return 1;
}

function walkTamagotchi() {
  const t = settings.tamagotchi;
  if (!t.enabled || t.walkRadius <= 0) return;
  if (tamaState && (tamaState.asleep || tamaState.stage === 'egg')) return; // un œuf ou une mascotte endormie ne se promène pas
  const radiusPx = (t.walkRadius / 100) * Math.min(window.innerWidth, window.innerHeight);
  const angle = Math.random() * Math.PI * 2;
  const dist = Math.random() * radiusPx;
  const dx = Math.cos(angle) * dist;
  const dy = Math.sin(angle) * dist;
  tamagotchiEl.classList.remove(...TAMAGOTCHI_IDLE_GESTURES);
  tamagotchiEl.classList.add('walking');
  // translate/scale séparés (pas transform combiné) : le flip de direction doit être instantané,
  // sinon le passage transitoire par scaleX(0) pendant l'interpolation écrase le sprite en une ligne.
  tamagotchiEl.style.translate = `${dx}px ${dy}px`;
  // Seul le corps se retourne (pas le nom ni les jauges, qui seraient écrits à l'envers).
  tamagotchiBodyEl.style.scale = `${dx < 0 ? -1 : 1} 1`;
  clearTimeout(tamagotchiWalkEndTimer);
  tamagotchiWalkEndTimer = setTimeout(() => tamagotchiEl.classList.remove('walking'), 1800);
}

function scheduleNextTamagotchiWalk() {
  clearTimeout(tamagotchiWalkTimer);
  const delay = (6000 + Math.random() * 8000) * tamagotchiMoodFactor();
  tamagotchiWalkTimer = setTimeout(() => {
    walkTamagotchi();
    scheduleNextTamagotchiWalk();
  }, delay);
}

function scheduleNextTamagotchiIdleGesture() {
  clearTimeout(tamagotchiIdleTimer);
  const delay = (4000 + Math.random() * 6000) * tamagotchiMoodFactor();
  tamagotchiIdleTimer = setTimeout(() => {
    if (settings.tamagotchi.enabled && !tamagotchiEl.classList.contains('walking') && !(tamaState && (tamaState.asleep || tamaState.stage === 'egg'))) {
      const gesture = TAMAGOTCHI_IDLE_GESTURES[Math.floor(Math.random() * TAMAGOTCHI_IDLE_GESTURES.length)];
      tamagotchiEl.classList.add(gesture);
      setTimeout(() => tamagotchiEl.classList.remove(gesture), 1800);
    }
    scheduleNextTamagotchiIdleGesture();
  }, delay);
}

function startTamagotchiBehavior() {
  if (tamagotchiBehaviorStarted) return;
  tamagotchiBehaviorStarted = true;
  scheduleNextTamagotchiWalk();
  scheduleNextTamagotchiIdleGesture();
}

function renderTamagotchiMood(mood) {
  tamagotchiEl.classList.toggle('mood-happy', mood >= 70);
  tamagotchiEl.classList.toggle('mood-neutral', mood >= 35 && mood < 70);
  tamagotchiEl.classList.toggle('mood-sad', mood < 35);
}

const TAMAGOTCHI_REACTION_CLASSES = ['react-pulse', 'react-jump', 'react-shake', 'react-spin', 'react-bounce', 'react-awaken'];
let tamagotchiReactionTimer = null;
function spawnTamagotchiLeaves() {
  const LEAVES = ['🍃', '🍂', '🌿'];
  for (let i = 0; i < 8; i++) {
    const leaf = document.createElement('span');
    leaf.className = 'tamagotchi-leaf';
    leaf.textContent = LEAVES[Math.floor(Math.random() * LEAVES.length)];
    const angle = (i / 8) * Math.PI * 2 + Math.random() * 0.4;
    const radius = 60 + Math.random() * 40;
    leaf.style.setProperty('--leaf-x', `${Math.cos(angle) * radius}px`);
    leaf.style.setProperty('--leaf-y', `${Math.sin(angle) * radius}px`);
    leaf.style.setProperty('--leaf-r', `${Math.round(Math.random() * 360)}deg`);
    leaf.style.animationDelay = `${Math.random() * 150}ms`;
    tamagotchiEl.appendChild(leaf);
    setTimeout(() => leaf.remove(), 1600);
  }
}

// ---------- Besoins, évolution, actions (Tamagotchi) ----------
const TAMA_STAGES = Object.keys(TAMA_STAGE_SCALE);
const TAMA_STATS = [['hunger', '🍖'], ['happiness', '💜'], ['energy', '⚡'], ['hygiene', '🫧']];
const TAMA_PARTICLES = {
  feed: ['🍖', '🍓', '🍪', '🍎'], pet: ['💜', '💕', '💗'], play: ['⭐', '🎾', '✨'], wash: ['🫧', '🫧', '💧'],
  heal: ['💊', '✨', '💚'], sleep: ['💤'], wake: ['☀️', '✨'], sick: ['🤢'], evolve: ['✨', '⭐', '💫', '❄️'],
};

function tamagotchiSpriteSrc() {
  const t = settings.tamagotchi;
  const stage = tamaState?.stage || 'adult';
  const id = t.stageSpecies?.[stage]
    || (t.species === 'mascot' ? TAMA_MOKA_LINE[stage] : (stage === 'egg' ? 'snow-egg' : t.species));
  if (id === 'snow-egg') return tamaState?.progress >= 0.6 ? '/overlay/sprites/egg-cracked.svg' : '/overlay/sprites/egg.svg';
  return TAMA_BUILTIN_SPRITES[id] || spriteSrcFor(id);
}

// Les avatars ont souvent beaucoup de vide transparent autour du personnage : on utilise la version
// rognée (comme pour les avatars du chat), sinon la mascotte paraît minuscule. L'œuf (SVG) est déjà ajusté.
function updateTamagotchiSprite() {
  const raw = tamagotchiSpriteSrc();
  if (tamagotchiImgEl.dataset.rawSrc === raw) return;
  tamagotchiImgEl.dataset.rawSrc = raw;
  tamagotchiImgEl.src = raw.endsWith('.svg')
    ? raw
    : trimmedSpriteSrc(raw, (url) => { if (url && tamagotchiImgEl.dataset.rawSrc === raw) tamagotchiImgEl.src = url; });
}

function renderTamagotchiState(st) {
  tamaState = st;
  const t = settings.tamagotchi;
  renderTamagotchiMood(st.mood);
  for (const id of TAMA_STAGES) tamagotchiEl.classList.toggle(`stage-${id}`, st.stage === id);
  tamagotchiEl.classList.toggle('asleep', !!st.asleep);
  tamagotchiEl.classList.toggle('sick', !!st.sick);
  tamagotchiEl.style.setProperty('--stage-scale', TAMA_STAGE_SCALE[st.stage] || 1);
  tamagotchiEl.style.setProperty('--egg-progress', st.stage === 'egg' ? st.progress : 0);
  updateTamagotchiSprite();

  tamagotchiLabelEl.textContent = t.showName ? `${st.name} · ${st.stageLabel}` : '';

  const bar = (icon, value) => {
    const level = value < 25 ? 'low' : value < 55 ? 'mid' : '';
    return `<span>${icon}</span><span class="tama-bar ${level}"><i style="width:${Math.max(0, Math.min(100, value))}%"></i></span>`;
  };
  tamagotchiStatsEl.innerHTML = st.stage === 'egg'
    ? bar('🥚', Math.round(st.progress * 100))
    : TAMA_STATS.map(([k, icon]) => bar(icon, st[k])).join('');

  // Bulle des besoins : ce qui ne va pas, par ordre d'urgence (2 maximum)
  const needs = [];
  if (st.stage !== 'egg') {
    if (st.sick) needs.push('🤒');
    if (st.asleep) needs.push('💤');
    if (st.hunger < 25) needs.push('🍖');
    if (!st.asleep && st.energy < 20) needs.push('🥱');
    if (st.hygiene < 25) needs.push('🫧');
    if (st.happiness < 25) needs.push('💔');
  }
  tamagotchiNeedsEl.textContent = needs.slice(0, 2).join('');
  tamagotchiPoopsEl.textContent = '💩'.repeat(st.stage === 'egg' ? 0 : st.poops || 0);
}

function spawnTamagotchiParticles(list, count = 7) {
  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    p.className = 'tamagotchi-leaf';
    p.textContent = list[Math.floor(Math.random() * list.length)];
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.4;
    const radius = 50 + Math.random() * 45;
    p.style.setProperty('--leaf-x', `${Math.cos(angle) * radius}px`);
    p.style.setProperty('--leaf-y', `${Math.sin(angle) * radius}px`);
    p.style.setProperty('--leaf-r', `${Math.round((Math.random() - 0.5) * 120)}deg`);
    p.style.animationDelay = `${Math.random() * 250}ms`;
    tamagotchiEl.appendChild(p);
    setTimeout(() => p.remove(), 1800);
  }
}

let tamagotchiSayTimer = null;
function tamagotchiSay(text, ms = 3200) {
  tamagotchiSayEl.textContent = text;
  tamagotchiSayEl.classList.remove('show');
  void tamagotchiSayEl.offsetWidth;
  tamagotchiSayEl.classList.add('show');
  clearTimeout(tamagotchiSayTimer);
  tamagotchiSayTimer = setTimeout(() => tamagotchiSayEl.classList.remove('show'), ms);
}

function showTamagotchiAction(data) {
  if (!settings.tamagotchi?.enabled) return;
  tamagotchiSay(data.user ? `${data.user} : ${data.text}` : data.text);
  if (data.ok && TAMA_PARTICLES[data.act]) spawnTamagotchiParticles(TAMA_PARTICLES[data.act]);
  if (!data.ok) {
    tamagotchiEl.classList.remove('tama-no');
    void tamagotchiEl.offsetWidth;
    tamagotchiEl.classList.add('tama-no');
    setTimeout(() => tamagotchiEl.classList.remove('tama-no'), 700);
  }
}

let tamagotchiEvolveTimer = null;
function showTamagotchiEvolve(data) {
  if (!settings.tamagotchi?.enabled) return;
  tamagotchiEl.classList.remove('evolving');
  void tamagotchiEl.offsetWidth;
  tamagotchiEl.classList.add('evolving');
  spawnTamagotchiParticles(TAMA_PARTICLES.evolve, 14);
  setTimeout(() => spawnTamagotchiParticles(TAMA_PARTICLES.evolve, 10), 900);
  if (data.reset) tamagotchiSay('🥚 Un nouvel œuf…', 4000);
  else if (data.hatched) tamagotchiSay('🐣 Éclosion !', 5000);
  else tamagotchiSay(`✨ Évolution : ${data.label} !`, 5000);
  clearTimeout(tamagotchiEvolveTimer);
  tamagotchiEvolveTimer = setTimeout(() => tamagotchiEl.classList.remove('evolving'), 2600);
}

function playTamagotchiReaction(reaction) {
  const cls = `react-${reaction}`;
  if (!TAMAGOTCHI_REACTION_CLASSES.includes(cls)) return;
  tamagotchiEl.classList.remove(...TAMAGOTCHI_REACTION_CLASSES);
  // force le reflow pour pouvoir relancer la même animation deux fois de suite
  void tamagotchiEl.offsetWidth;
  tamagotchiEl.classList.add(cls);
  if (reaction === 'awaken') spawnTamagotchiLeaves();
  clearTimeout(tamagotchiReactionTimer);
  tamagotchiReactionTimer = setTimeout(() => tamagotchiEl.classList.remove(cls), 1400);
}

let raidCardHideTimer = null;
function applyRaidCardLayout() {
  const r = settings.raidCard;
  raidCardEl.style.left = `${r.position.x}%`;
  raidCardEl.style.top = `${r.position.y}%`;
  raidCardEl.style.fontSize = `${r.fontSize}px`;
  raidCardEl.style.color = r.textColor;
  const rgb = hexToRgb(r.bgColor);
  raidCardEl.style.background = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${r.bgOpacity / 100})`;
}

function showRaidCard(data) {
  const r = settings.raidCard;
  if (!r.enabled) return;
  raidCardEl.innerHTML = `
    <img class="raid-card-avatar" src="${escapeHtml(data.avatar || '')}" alt="" />
    <div class="raid-card-info">
      <div class="raid-card-name">🚀 ${escapeHtml(data.displayName || data.login)}</div>
      ${data.game ? `<div class="raid-card-game">${escapeHtml(data.game)}</div>` : ''}
      ${data.title ? `<div class="raid-card-title">${escapeHtml(data.title)}</div>` : ''}
      <div class="raid-card-viewers">${data.viewers ?? '?'} viewers</div>
    </div>
  `;
  raidCardEl.classList.add('visible');
  clearTimeout(raidCardHideTimer);
  raidCardHideTimer = setTimeout(() => raidCardEl.classList.remove('visible'), r.durationSeconds * 1000);
}

// Fiche shoutout : sa propre source OBS (module "shoutout") et ses propres réglages (settings.shoutout.card)
let shoutoutCardHideTimer = null;
function applyShoutoutCardLayout() {
  const c = settings.shoutout?.card;
  if (!c) return;
  shoutoutCardEl.style.left = `${c.position.x}%`;
  shoutoutCardEl.style.top = `${c.position.y}%`;
  shoutoutCardEl.style.fontSize = `${c.fontSize}px`;
  shoutoutCardEl.style.color = c.textColor;
  const rgb = hexToRgb(c.bgColor);
  shoutoutCardEl.style.background = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${c.bgOpacity / 100})`;
}

function showShoutoutCard(data) {
  const c = settings.shoutout?.card;
  if (!c) return;
  shoutoutCardEl.innerHTML = `
    <img class="raid-card-avatar" src="${escapeHtml(data.avatar || '')}" alt="" />
    <div class="raid-card-info">
      <div class="raid-card-name">📣 ${escapeHtml(data.displayName || data.login)}</div>
      ${data.game ? `<div class="raid-card-game">${escapeHtml(data.game)}</div>` : ''}
      ${data.title ? `<div class="raid-card-title">${escapeHtml(data.title)}</div>` : ''}
      <div class="raid-card-viewers">twitch.tv/${escapeHtml(data.login)}</div>
    </div>
  `;
  shoutoutCardEl.classList.add('visible');
  clearTimeout(shoutoutCardHideTimer);
  shoutoutCardHideTimer = setTimeout(() => shoutoutCardEl.classList.remove('visible'), c.durationSeconds * 1000);
}

function applyNowPlayingLayout() {
  const n = settings.nowPlaying;
  nowPlayingEl.style.left = `${n.position.x}%`;
  nowPlayingEl.style.top = `${n.position.y}%`;
  nowPlayingEl.style.width = `${n.position.width}%`;
  nowPlayingEl.style.height = `${n.position.height}%`;
  nowPlayingEl.style.fontSize = `${n.fontSize}px`;
  nowPlayingEl.style.color = n.textColor;
  const rgb = hexToRgb(n.bgColor);
  nowPlayingEl.style.background = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${n.bgOpacity / 100})`;
  nowPlayingEl.classList.toggle('hide-art', !n.showArt);
  // Si le module est désactivé pendant qu'un titre est affiché, le serveur ne renvoie plus jamais
  // de message "now-playing" pour le masquer (son sondage s'arrête net) : il faut le cacher ici.
  if (!n.enabled) nowPlayingEl.classList.remove('visible');
}

function renderNowPlaying(track) {
  const n = settings.nowPlaying;
  const show = n.enabled && track && track.isPlaying;
  nowPlayingEl.classList.toggle('visible', !!show);
  if (!show) return;
  nowPlayingArtEl.src = track.art || '';
  nowPlayingTitleEl.textContent = track.title;
  nowPlayingArtistEl.textContent = track.artist;
}

// Commandes de chat personnalisées (soundboard) : un son (privé, pas d'affichage) ou une vidéo
// (visible de tout le monde, dans un cadre positionnable). Le serveur ne diffuse ce message que
// si la commande est activée, la permission (follower/streamer) respectée et le cooldown passé.
function applyCustomCommandsPlayerLayout() {
  preloadCustomCommandSounds();
  const c = settings.customCommandsPlayer;
  customCommandPlayerEl.style.left = `${c.position.x}%`;
  customCommandPlayerEl.style.top = `${c.position.y}%`;
  customCommandPlayerEl.style.width = `${c.position.width}%`;
  customCommandPlayerEl.style.height = `${c.position.height}%`;
}

// Panneau "aide-mémoire" listant les commandes de tchat actives, pour que la streameuse puisse
// l'afficher rapidement à l'écran (visibilité de la source OBS) sans avoir à l'improviser en vocal.
function renderDonationTotal() {
  const c = settings.donationTotal;
  donationTotalEl.textContent = c.text.replace(/\{(\w+)\}/g, (_, k) => {
    if (k === 'total') return donationTotalAmount;
    if (k === 'currency') return c.currency;
    return '';
  });
}

function applyDonationTotalLayout() {
  const c = settings.donationTotal;
  donationTotalEl.style.display = (c.enabled && moduleEnabled('donation')) ? 'block' : 'none';
  donationTotalEl.style.left = `${c.position.x}%`;
  donationTotalEl.style.top = `${c.position.y}%`;
  donationTotalEl.style.color = c.color;
  donationTotalEl.style.fontFamily = c.fontFamily && c.fontFamily !== 'system-ui' ? `'${c.fontFamily}', system-ui` : '';
  donationTotalEl.style.fontSize = `${c.fontSize}px`;
  renderDonationTotal();
}

function applyCommandsListLayout() {
  const c = settings.commandsList;
  commandsListEl.style.left = `${c.position.x}%`;
  commandsListEl.style.top = `${c.position.y}%`;
  commandsListEl.style.width = `${c.position.width}%`;
  commandsListEl.style.height = `${c.position.height}%`;
  commandsListEl.style.transform = `rotate(${c.rotation}deg)`;
  commandsListEl.style.color = c.textColor;
  commandsListEl.style.fontFamily = c.fontFamily;
  commandsListEl.style.fontSize = `${c.fontSize}px`;
  const { r, g, b } = hexToRgb(c.bgColor);
  commandsListEl.style.background = `rgba(${r}, ${g}, ${b}, ${c.bgOpacity / 100})`;
  commandsListItemsEl.classList.toggle('commands-list-items-horizontal', c.orientation === 'horizontal');
  commandsListItemsEl.style.animationDuration = `${c.speedSeconds}s`;
  commandsListTitleEl.textContent = c.title;
  document.body.classList.toggle('commands-list-disabled', !c.enabled);
  renderCommandsList();
}

function renderCommandsList() {
  const commands = (settings.customCommands || []).filter((cmd) => cmd.enabled && (cmd.media || cmd.type === 'reaction'));
  // + les commandes de la mascotte quand elle est activée (!nourrir, !caresse…)
  const t = settings.tamagotchi;
  if (t?.enabled) {
    for (const a of Object.values(t.chatActions || {})) if (a.enabled) commands.push({ command: a.command });
    if (t.statusCommand) commands.push({ command: t.statusCommand });
  }
  if (!commands.length) {
    commandsListItemsEl.classList.remove('commands-list-items-horizontal');
    commandsListItemsEl.style.animationName = 'none';
    commandsListItemsEl.innerHTML = '<div class="commands-list-empty">Aucune commande active</div>';
    return;
  }
  commandsListItemsEl.style.animationName = '';
  const items = commands.map((cmd) => `<span class="commands-list-item">${escapeHtml(cmd.command)}</span>`);
  // dupliqué pour un défilement continu sans trou visible (même technique que activity-feed/follow-list)
  commandsListItemsEl.innerHTML = items.join('') + items.join('');
}

// --- Volume des commandes : égalisation automatique + réglage par commande ---
// Chaque fichier est décodé une fois pour mesurer son volume moyen (sur les passages non silencieux),
// puis joué avec le gain qui l'amène au niveau cible. Un compresseur en sortie évite que les sons
// très bas, une fois remontés, ne saturent sur leurs pics.
const CC_TARGET_RMS = 0.12; // ≈ -18 dBFS, niveau habituel d'un son "normal"
const CC_MIN_GAIN = 0.1;
const CC_MAX_GAIN = 4;
const CC_CACHE_MAX = 40;
let ccAudioCtx = null;
let ccOutputNode = null;
let ccVideoGainNode = null;
const ccLoudness = new Map(); // media -> Promise<{ gain, buffer|null }>

function ccAudio() {
  if (!ccAudioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    ccAudioCtx = new Ctx();
    ccOutputNode = ccAudioCtx.createDynamicsCompressor();
    ccOutputNode.threshold.value = -6;
    ccOutputNode.knee.value = 6;
    ccOutputNode.ratio.value = 12;
    ccOutputNode.attack.value = 0.003;
    ccOutputNode.release.value = 0.2;
    ccOutputNode.connect(ccAudioCtx.destination);
  }
  if (ccAudioCtx.state === 'suspended') ccAudioCtx.resume().catch(() => {});
  return ccAudioCtx;
}

function measureNormalizeGain(buffer) {
  const win = Math.max(1, Math.floor(buffer.sampleRate * 0.05));
  const channels = [];
  for (let c = 0; c < buffer.numberOfChannels; c++) channels.push(buffer.getChannelData(c));
  let loudEnergy = 0;
  let loudWindows = 0;
  for (let start = 0; start < buffer.length; start += win) {
    const end = Math.min(start + win, buffer.length);
    let sum = 0;
    let n = 0;
    for (const data of channels) {
      for (let i = start; i < end; i += 2) { sum += data[i] * data[i]; n++; }
    }
    const rms = Math.sqrt(sum / Math.max(1, n));
    if (rms > 0.01) { loudEnergy += rms * rms; loudWindows++; } // ignore les silences
  }
  if (!loudWindows) return 1;
  const rms = Math.sqrt(loudEnergy / loudWindows);
  return Math.min(CC_MAX_GAIN, Math.max(CC_MIN_GAIN, CC_TARGET_RMS / rms));
}

// keepBuffer : on garde le son décodé pour le rejouer directement (sons seuls) ; pour les vidéos
// on ne garde que le gain mesuré (la vidéo est jouée par la balise <video>).
function ccAnalyze(media, keepBuffer) {
  if (ccLoudness.has(media)) return ccLoudness.get(media);
  const ctx = ccAudio();
  if (!ctx) return Promise.resolve({ gain: 1, buffer: null });
  const promise = fetch(`/media/${media}`)
    .then((res) => res.arrayBuffer())
    .then((bytes) => ctx.decodeAudioData(bytes))
    .then((buffer) => ({ gain: measureNormalizeGain(buffer), buffer: keepBuffer ? buffer : null }))
    .catch((err) => {
      console.warn('[commande] mesure du volume impossible:', media, err.message || err);
      return { gain: 1, buffer: null };
    });
  ccLoudness.set(media, promise);
  if (ccLoudness.size > CC_CACHE_MAX) ccLoudness.delete(ccLoudness.keys().next().value);
  return promise;
}

// Prépare les sons à l'avance (dès le chargement des réglages) pour que la première lecture ne
// prenne pas de retard le temps du décodage. Les vidéos, plus lourdes, sont mesurées à la demande.
function preloadCustomCommandSounds() {
  if (!moduleEnabled('customcommands')) return;
  for (const cmd of settings.customCommands || []) {
    if (cmd.enabled && cmd.media && (cmd.type === 'sound' || cmd.type === 'reaction')) ccAnalyze(cmd.media, true);
  }
}

function withTimeout(promise, ms, fallback) {
  return Promise.race([promise, new Promise((resolve) => setTimeout(() => resolve(fallback), ms))]);
}

// ---------- Réactions animées à l'écran (commandes de type "reaction", ex. !gg) ----------
const REACTION_DURATION_MS = 3400;
function splitEmojis(str) {
  const s = String(str || '').replace(/\s+/g, '');
  if (!s) return [];
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    return [...new Intl.Segmenter('fr', { granularity: 'grapheme' }).segment(s)].map((x) => x.segment);
  }
  return [...s];
}

function playReaction(data) {
  const layer = document.createElement('div');
  const anim = ['burst', 'rain', 'float', 'shake', 'neon'].includes(data.animation) ? data.animation : 'burst';
  layer.className = `reaction-fx reaction-${anim}`;
  layer.style.setProperty('--rx-color', /^#[0-9a-fA-F]{6}$/.test(data.color || '') ? data.color : '#ffd166');

  if (data.text) {
    const text = document.createElement('div');
    text.className = 'reaction-text';
    text.textContent = data.text;
    layer.appendChild(text);
  }

  const emojis = splitEmojis(data.emoji);
  if (emojis.length) {
    const count = anim === 'rain' ? 42 : anim === 'float' ? 30 : anim === 'neon' ? 18 : 34;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'reaction-particle';
      p.textContent = emojis[i % emojis.length];
      const size = 26 + Math.random() * 34;
      p.style.fontSize = `${size}px`;
      p.style.animationDelay = `${Math.random() * (anim === 'burst' || anim === 'shake' ? 250 : 1400)}ms`;
      if (anim === 'burst' || anim === 'shake') {
        const angle = Math.random() * Math.PI * 2;
        const dist = 22 + Math.random() * 30; // en vmin
        p.style.setProperty('--rx-x', `${Math.cos(angle) * dist}vmin`);
        p.style.setProperty('--rx-y', `${Math.sin(angle) * dist}vmin`);
      } else {
        p.style.left = `${Math.random() * 100}%`;
        if (anim === 'neon') p.style.top = `${10 + Math.random() * 80}%`;
      }
      p.style.setProperty('--rx-r', `${Math.round((Math.random() - 0.5) * 540)}deg`);
      layer.appendChild(p);
    }
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), REACTION_DURATION_MS + 1600);
}

async function playCustomCommand(data) {
  if (!moduleEnabled('customcommands')) return;
  if (data.mediaType === 'reaction') {
    playReaction(data);
    if (!data.media) return;
    data = { ...data, mediaType: 'sound' }; // son optionnel de la réaction : joué comme un son seul
  }
  if (!data.media) return;
  const normalize = settings.customCommandsPlayer?.normalizeVolume !== false;
  const userVolume = (data.volume ?? 100) / 100;

  if (data.mediaType === 'sound') {
    const ctx = ccAudio();
    const info = ctx ? await ccAnalyze(data.media, true) : null;
    if (ctx && info?.buffer) {
      const source = ctx.createBufferSource();
      source.buffer = info.buffer;
      const gainNode = ctx.createGain();
      gainNode.gain.value = (normalize ? info.gain : 1) * userVolume;
      source.connect(gainNode).connect(ccOutputNode);
      source.start();
      return;
    }
    // repli (navigateur sans Web Audio ou fichier non décodable) : volume simple, plafonné à 100 %
    const audio = new Audio(`/media/${data.media}`);
    audio.volume = Math.min(1, userVolume);
    audio.play().catch((err) => console.error('[commande] lecture impossible:', err.message));
  } else if (data.mediaType === 'video') {
    // Mesure du volume de la vidéo : on n'attend pas plus de 1,5 s (la mesure reste en cache
    // pour les fois suivantes, même si elle arrive trop tard pour cette lecture-ci).
    const info = normalize ? await withTimeout(ccAnalyze(data.media, false), 1500, { gain: 1 }) : { gain: 1 };
    const gain = (normalize ? info.gain : 1) * userVolume;
    const ctx = ccAudio();
    // Branchement de la vidéo sur Web Audio (permet d'aller au-delà de 100 %), seulement si le
    // contexte audio tourne : sinon la vidéo serait muette. Sinon, simple volume plafonné à 100 %.
    if (ctx && ctx.state === 'running' && !ccVideoGainNode) {
      try {
        ccVideoGainNode = ctx.createGain();
        ctx.createMediaElementSource(customCommandVideoEl).connect(ccVideoGainNode).connect(ccOutputNode);
      } catch (err) {
        console.warn('[commande] Web Audio indisponible pour la vidéo:', err.message);
        ccVideoGainNode = null;
      }
    }
    if (ccVideoGainNode) {
      customCommandVideoEl.volume = 1;
      ccVideoGainNode.gain.value = gain;
    } else {
      customCommandVideoEl.volume = Math.min(1, gain);
    }
    customCommandVideoEl.src = `/media/${data.media}`;
    customCommandPlayerEl.classList.add('visible');
    customCommandVideoEl.currentTime = 0;
    customCommandVideoEl.play().catch((err) => console.error('[commande] lecture vidéo impossible:', err.message));
    customCommandVideoEl.onended = () => customCommandPlayerEl.classList.remove('visible');
  }
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

// Couleur stable par pseudo (mode "palette"), utile quand Twitch ne fournit pas de couleur perso.
const RECENT_ACTIVITY_DISPLAY_MAX = 15;
const CHAT_PALETTE = ['#ff6ec7', '#18dcff', '#ffd633', '#2ed573', '#9147ff', '#ff9f43', '#ff4757', '#3742fa', '#7bed9f', '#eccc68'];
function paletteColorFor(login) {
  let hash = 0;
  for (const c of login) hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
  return CHAT_PALETTE[hash % CHAT_PALETTE.length];
}

function nameColorFor(c, data) {
  if (c.colorMode === 'twitch') return data.color || paletteColorFor(data.login);
  if (c.colorMode === 'palette') return paletteColorFor(data.login);
  return c.textColor;
}

function addChatLogMessage(data) {
  const c = settings.chatOverlay;
  if (!c.enabled) return;

  const nameColor = nameColorFor(c, data);
  const row = document.createElement('div');
  row.className = 'chat-overlay-msg';
  if (data.id) row.dataset.msgId = data.id;
  row.dataset.login = data.login;
  if (c.style === 'bubbles') row.style.setProperty('--msg-color', nameColor);
  const nameEl = document.createElement('span');
  nameEl.className = 'chat-overlay-name';
  nameEl.textContent = `${data.displayName}: `;
  nameEl.style.color = nameColor;
  row.appendChild(nameEl);
  row.appendChild(document.createTextNode(data.text));
  chatOverlayListEl.appendChild(row);

  while (chatOverlayListEl.children.length > c.maxMessages) {
    chatOverlayListEl.removeChild(chatOverlayListEl.firstChild);
  }

  if (c.fadeSeconds > 0) {
    setTimeout(() => {
      row.classList.add('fading');
      setTimeout(() => row.remove(), 1300);
    }, c.fadeSeconds * 1000);
  }
}

function removeChatLogMessage(id) {
  if (!id) return;
  const row = chatOverlayListEl.querySelector(`[data-msg-id="${id}"]`);
  if (row) row.remove();
}

function clearChatLogMessages(login) {
  const rows = login
    ? chatOverlayListEl.querySelectorAll(`[data-login="${login}"]`)
    : chatOverlayListEl.querySelectorAll('.chat-overlay-msg');
  rows.forEach((row) => row.remove());
}

const timerEls = {}; // id -> { el, interval }

function formatTimer(ms) {
  const total = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function handleTimerMessage(data) {
  const existing = timerEls[data.id];

  if (data.action === 'stop' || (data.action === 'start' && data.endAt <= Date.now())) {
    if (existing) {
      clearInterval(existing.interval);
      existing.el.remove();
      delete timerEls[data.id];
    }
    return;
  }

  if (existing) {
    clearInterval(existing.interval);
    existing.el.remove();
  }

  const el = document.createElement('div');
  el.className = 'timer-box';
  el.style.left = `${data.cfg.position.x}%`;
  el.style.top = `${data.cfg.position.y}%`;
  el.style.color = data.cfg.color;
  el.style.fontSize = `${data.cfg.fontSize}px`;
  el.innerHTML = `<div class="timer-label">${escapeHtml(data.cfg.label)}</div><div class="timer-value"></div>`;
  timerLayer.appendChild(el);

  const valueEl = el.querySelector('.timer-value');
  function tick() {
    const remaining = data.endAt - Date.now();
    if (remaining <= 0) {
      valueEl.textContent = formatTimer(0);
      clearInterval(timerEls[data.id].interval);
      setTimeout(() => { el.remove(); delete timerEls[data.id]; }, 1500);
      return;
    }
    valueEl.textContent = formatTimer(remaining);
  }
  tick();
  const interval = setInterval(tick, 250);
  timerEls[data.id] = { el, interval };
}

const CHAT_BUBBLE_MS = 5000;

function showChatBubble(login, text) {
  const entry = avatars.get(login.toLowerCase());
  if (!entry) return;
  const wrap = entry.el;

  const existing = wrap.querySelector('.chat-bubble');
  if (existing) existing.remove();

  const bubble = document.createElement('div');
  bubble.className = 'chat-bubble';
  bubble.textContent = text;
  wrap.insertBefore(bubble, wrap.firstChild);
  requestAnimationFrame(() => bubble.classList.add('show'));

  setTimeout(() => {
    bubble.classList.remove('show');
    setTimeout(() => bubble.remove(), 300);
  }, CHAT_BUBBLE_MS);
}

function syncState(viewers) {
  const seen = new Set();
  for (const { login, skin } of viewers) {
    seen.add(login);
    if (avatars.has(login)) {
      applySkin(avatars.get(login).el, skin);
    } else {
      const entry = { el: null, moveTimer: null, login };
      entry.el = createAvatarEl(login, skin, entry);
      avatars.set(login, entry);
      entry.moveTimer = setTimeout(() => wander(login), Math.max(settings.moveIntervalMs, settings.transitionSeconds * 1000));
    }
  }
  for (const [login, entry] of avatars) {
    // ne retire pas un avatar temporaire (ex: rebond de raid) avant la fin de sa réaction
    if (!seen.has(login) && !entry.temporary) {
      removeAvatarEl(entry);
      avatars.delete(login);
    }
  }
}

const EVENT_KEYS = {
  'channel.follow': 'follow',
  'channel.subscribe': 'subscribe',
  'channel.cheer': 'cheer',
  'channel.raid': 'raid',
  'streamlabs.donation': 'donation',
};

function applyLastEventsLayout() {
  for (const key of Object.keys(lastEventEls)) {
    const cfg = settings.lastEvents?.[key];
    const el = lastEventEls[key];
    if (!cfg) continue;
    el.style.display = cfg.enabled ? 'block' : 'none';
    el.style.left = `${cfg.position.x}%`;
    el.style.top = `${cfg.position.y}%`;
    el.style.color = cfg.color;
    el.style.fontFamily = cfg.fontFamily && cfg.fontFamily !== 'system-ui' ? `'${cfg.fontFamily}', system-ui` : '';
    el.style.fontSize = `${cfg.fontSize}px`;
    // Pivote autour du début du texte (le pseudo s'allonge vers la droite) ; perspective pour la 3D.
    el.style.transform = (cfg.rotation || cfg.tilt || cfg.turn)
      ? `perspective(600px) rotateX(${cfg.tilt || 0}deg) rotateY(${cfg.turn || 0}deg) rotate(${cfg.rotation || 0}deg)`
      : '';
  }
}

// transform = inclinaison à plat (rotation, rotateZ) + bascule en profondeur (tilt, rotateX,
// l'effet "vers le fond") ; perspective sur le parent nécessaire pour que rotateX ait un effet 3D visible.
function messageItemTransform(item) {
  return `rotateX(${item.tilt || 0}deg) rotate(${item.rotation || 0}deg)`;
}

function messageItemHtml(item) {
  const img = item.image ? `<img src="/message-media/${item.image}" alt="" />` : '';
  const rgb = hexToRgb(item.bgColor);
  const bg = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${item.bgOpacity / 100})`;
  const fontFamily = item.fontFamily && item.fontFamily !== 'system-ui' ? `'${item.fontFamily}', system-ui` : 'inherit';
  const style = `color:${item.textColor};font-family:${fontFamily};font-size:${item.fontSize}px;background:${bg};transform:${messageItemTransform(item)};`;
  return `<span class="messages-ticker-item" style="${style}">${img}${escapeHtml(item.text)}</span>`;
}

// Crée (une seule fois par board) les éléments DOM d'une zone de messages, retirés dès que la
// zone correspondante n'existe plus côté réglages (voir applyMessageBoards).
function ensureBoardEls(boardId) {
  if (messageBoardEls.has(boardId)) return messageBoardEls.get(boardId);

  const tickerEl = document.createElement('div');
  tickerEl.className = 'messages-ticker';
  const tickerTrackEl = document.createElement('div');
  tickerTrackEl.className = 'messages-ticker-track';
  tickerEl.appendChild(tickerTrackEl);

  const panelEl = document.createElement('div');
  panelEl.className = 'messages-panel';
  const panelInnerEl = document.createElement('div');
  panelInnerEl.className = 'messages-panel-inner';
  const panelImgEl = document.createElement('img');
  panelImgEl.className = 'messages-panel-img';
  panelImgEl.alt = '';
  const panelTextEl = document.createElement('span');
  panelTextEl.className = 'messages-panel-text';
  panelInnerEl.append(panelImgEl, panelTextEl);
  panelEl.appendChild(panelInnerEl);

  document.body.append(tickerEl, panelEl);

  const state = { tickerEl, tickerTrackEl, panelEl, panelInnerEl, panelImgEl, panelTextEl, timer: null, typeTimer: null, rotationIndex: 0 };
  messageBoardEls.set(boardId, state);
  return state;
}

function removeBoardEls(boardId) {
  const state = messageBoardEls.get(boardId);
  if (!state) return;
  clearTimeout(state.timer);
  clearInterval(state.typeTimer);
  state.tickerEl.remove();
  state.panelEl.remove();
  messageBoardEls.delete(boardId);
}

// Effet "lettre par lettre" : chaque caractère est posé d'avance, invisible, puis révélé un à un —
// la taille du panneau est donc fixée dès le début (pas de cadre qui grandit pendant l'écriture).
// Rythme adapté à la longueur : l'écriture prend au plus la moitié de la durée d'affichage.
function typeBoardPanelText(state, text, showDurationSeconds) {
  clearInterval(state.typeTimer);
  const chars = Array.from(text); // Array.from : un emoji = un seul caractère
  state.panelTextEl.innerHTML = '';
  const spans = chars.map((c) => {
    const span = document.createElement('span');
    span.className = 'tw-char';
    span.textContent = c;
    state.panelTextEl.appendChild(span);
    return span;
  });
  const stepMs = Math.max(15, Math.min(60, (showDurationSeconds * 1000 * 0.5) / Math.max(1, chars.length)));
  let i = 0;
  state.typeTimer = setInterval(() => {
    if (i >= spans.length) { clearInterval(state.typeTimer); return; }
    spans[i].classList.add('on');
    i += 1;
  }, stepMs);
}

function showBoardPanelItem(state, item, board) {
  state.panelEl.style.display = 'block';
  state.panelImgEl.hidden = !item.image;
  if (item.image) state.panelImgEl.src = `/message-media/${item.image}`;
  const typewriter = board?.textEffect === 'typewriter';
  state.panelEl.classList.toggle('typewriter', typewriter);
  if (typewriter) typeBoardPanelText(state, item.text, board.showDurationSeconds);
  else {
    clearInterval(state.typeTimer);
    state.panelTextEl.textContent = item.text;
  }
  const rgb = hexToRgb(item.bgColor);
  state.panelInnerEl.style.background = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${item.bgOpacity / 100})`;
  state.panelInnerEl.style.color = item.textColor;
  state.panelInnerEl.style.fontFamily = item.fontFamily && item.fontFamily !== 'system-ui' ? `'${item.fontFamily}', system-ui` : '';
  state.panelInnerEl.style.fontSize = `${item.fontSize}px`;
  state.panelInnerEl.style.transform = messageItemTransform(item);
  requestAnimationFrame(() => state.panelEl.classList.add('visible'));
}

// rotationMode 'sequential' avance dans l'ordre de la liste (état gardé sur le board, d'un
// affichage à l'autre) ; 'random' pioche à chaque fois, sans mémoire.
function pickNextIndex(board, items, state) {
  if (board.rotationMode === 'random') return Math.floor(Math.random() * items.length);
  const idx = state.rotationIndex % items.length;
  state.rotationIndex += 1;
  return idx;
}

function tickerTrackHtml(board, items) {
  const order = board.rotationMode === 'random' ? [...items].sort(() => Math.random() - 0.5) : items;
  const html = order.map(messageItemHtml).join('');
  return html + html; // dupliqué pour un défilement continu sans trou visible
}

// Durée du fondu de sortie en mode "lettre par lettre" (doit correspondre au CSS .messages-panel.typewriter).
const TYPEWRITER_FADE_OUT_MS = 1000;

function applyOneBoard(board) {
  const state = ensureBoardEls(board.id);
  clearTimeout(state.timer);
  clearInterval(state.typeTimer);
  state.timer = null;

  for (const el of [state.tickerEl, state.panelEl]) {
    el.style.left = `${board.position.x}%`;
    el.style.top = `${board.position.y}%`;
  }
  state.tickerEl.style.width = `${board.position.width}%`;
  state.tickerEl.style.height = `${board.position.height}%`;
  state.tickerTrackEl.style.animationDuration = `${board.speedSeconds}s`;

  state.tickerEl.style.display = 'none';
  state.panelEl.style.display = 'none';
  state.panelEl.classList.remove('visible');

  const items = (board.items || []).filter((i) => i.enabled && i.text);
  if (!board.enabled || !items.length) return;

  state.rotationIndex = 0;

  if (board.displayMode === 'always') {
    if (board.style === 'ticker') {
      state.tickerTrackEl.innerHTML = tickerTrackHtml(board, items);
      state.tickerEl.style.display = 'block';
    } else {
      const showNext = () => {
        showBoardPanelItem(state, items[pickNextIndex(board, items, state)], board);
        if (board.textEffect !== 'typewriter') {
          state.timer = setTimeout(showNext, board.showDurationSeconds * 1000);
          return;
        }
        // Lettre par lettre : fondu de sortie complet avant d'écrire le message suivant.
        state.timer = setTimeout(() => {
          state.panelEl.classList.remove('visible');
          state.timer = setTimeout(showNext, TYPEWRITER_FADE_OUT_MS);
        }, board.showDurationSeconds * 1000);
      };
      showNext();
    }
  } else {
    const cycle = () => {
      if (board.style === 'ticker') {
        state.tickerTrackEl.innerHTML = tickerTrackHtml(board, items);
        state.tickerEl.style.display = 'block';
      } else {
        showBoardPanelItem(state, items[pickNextIndex(board, items, state)], board);
      }
      state.timer = setTimeout(() => {
        state.tickerEl.style.display = 'none';
        state.panelEl.classList.remove('visible');
        state.timer = setTimeout(cycle, board.intervalSeconds * 1000);
      }, board.showDurationSeconds * 1000);
    };
    state.timer = setTimeout(cycle, 500);
  }
}

function applyMessageBoards() {
  const boards = (settings.messageBoards || []).filter((b) => !ENABLED_BOARDS || ENABLED_BOARDS.has(b.id));
  const seenIds = new Set(boards.map((b) => b.id));
  for (const id of [...messageBoardEls.keys()]) {
    if (!seenIds.has(id)) removeBoardEls(id);
  }
  for (const board of boards) applyOneBoard(board);
}

function updateLastEvent(eventType, event) {
  const key = EVENT_KEYS[eventType];
  const cfg = settings.lastEvents?.[key];
  const el = lastEventEls[key];
  if (!cfg || !el) return;
  el.textContent = buildEventText(eventType, event, cfg);
}

function buildEventText(eventType, event, cfg) {
  const vars = {
    user: event.user_name || event.from_broadcaster_user_name || 'Quelqu\'un',
    bits: event.bits,
    viewers: event.viewers,
    amount: event.amount,
    currency: event.currency,
    message: event.message,
  };
  return cfg.text.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? vars[k] : ''));
}

const RAIN_FALL_MS = 1500;
const RAIN_PAUSE_MS = 500;
const RAIN_REPEATS = 3;

function rainDrop(entry, color, remaining) {
  const bounds = zoneBounds();
  const x = bounds.minX + Math.random() * (bounds.maxX - bounds.minX);
  const landingY = bounds.maxY;

  entry.el.style.setProperty('--event-glow', color);
  entry.el.classList.add('event-rain');

  // téléporte au-dessus de l'écran, sans transition, puis relance la chute vers le bas
  entry.el.style.transition = 'none';
  entry.el.style.left = `${x}px`;
  entry.el.style.top = `${-scaledAvatarSize()}px`;
  entry.el.offsetHeight; // force le navigateur à appliquer la position avant de ré-activer la transition
  entry.el.style.transition = '';
  entry.el.style.top = `${landingY}px`;

  entry.moveTimer = setTimeout(() => {
    if (remaining > 1) {
      rainDrop(entry, color, remaining - 1);
    } else {
      entry.el.classList.remove('event-rain');
      wander(entry.login);
    }
  }, RAIN_FALL_MS + RAIN_PAUSE_MS);
}

function makeItRain(entry, color) {
  clearTimeout(entry.moveTimer);
  rainDrop(entry, color, RAIN_REPEATS);
}

const BOUNCE_FRAME_MS = 20;
const BOUNCE_DURATION_MS = 8000;

function bounceFrame(entry, state) {
  if (Date.now() >= state.endAt) {
    entry.el.classList.remove('event-bounce');
    entry.el.style.transition = '';
    if (entry.temporary) {
      removeAvatarEl(entry);
      avatars.delete(entry.login);
    } else {
      wander(entry.login);
    }
    return;
  }
  const maxX = Math.max(0, window.innerWidth - scaledAvatarSize());
  const maxY = Math.max(0, window.innerHeight - scaledAvatarSize());
  state.x += state.vx;
  state.y += state.vy;
  if (state.x <= 0) { state.x = 0; state.vx = Math.abs(state.vx); }
  else if (state.x >= maxX) { state.x = maxX; state.vx = -Math.abs(state.vx); }
  if (state.y <= 0) { state.y = 0; state.vy = Math.abs(state.vy); }
  else if (state.y >= maxY) { state.y = maxY; state.vy = -Math.abs(state.vy); }
  entry.el.style.left = `${state.x}px`;
  entry.el.style.top = `${state.y}px`;
  entry.moveTimer = setTimeout(() => bounceFrame(entry, state), BOUNCE_FRAME_MS);
}

function makeItBounce(entry, color) {
  clearTimeout(entry.moveTimer);
  entry.el.style.setProperty('--event-glow', color);
  entry.el.classList.add('event-bounce');
  entry.el.style.transition = 'none';
  const speed = 18 + Math.random() * 12; // px par frame
  const angle = Math.random() * Math.PI * 2;
  const state = {
    x: parseFloat(entry.el.style.left) || 0,
    y: parseFloat(entry.el.style.top) || 0,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    endAt: Date.now() + BOUNCE_DURATION_MS,
  };
  bounceFrame(entry, state);
}

// Fait apparaître temporairement (le temps du rebond) tous les avatars connus mais absents du chat actif
function ensureCastAvatars(cast) {
  if (!cast) return;
  for (const { login, skin } of cast) {
    if (!avatars.has(login)) {
      const entry = { el: null, moveTimer: null, login, temporary: true };
      entry.el = createAvatarEl(login, skin, entry);
      avatars.set(login, entry);
    }
  }
}

// Petite confirmation visuelle qu'un clip vient d'être sauvegardé côté OBS (déclenché par !clip ou
// le bouton "Tester" du dashboard) — pas de configuration dédiée, volontairement minimal.
function showClipToast() {
  if (!moduleEnabled('alerts')) return;
  const toast = document.createElement('div');
  toast.className = 'event-popup clip-toast';
  toast.style.left = '50%';
  toast.style.top = '90%';
  toast.textContent = '🎬 Clip créé !';
  eventLayer.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// Un son au hasard parmi ceux de l'alerte, en évitant de rejouer le même deux fois d'affilée.
const lastAlertSound = {};
function pickAlertSound(key, cfg) {
  const pool = [...(cfg.sounds || []), ...(cfg.sound ? [cfg.sound] : [])];
  if (!pool.length) return null;
  const choices = pool.length > 1 ? pool.filter((f) => f !== lastAlertSound[key]) : pool;
  const chosen = choices[Math.floor(Math.random() * choices.length)];
  lastAlertSound[key] = chosen;
  return chosen;
}

function showEvent(eventType, event, cast) {
  // L'alerte de don a sa propre source OBS indépendante ("donation"), séparée du module
  // "alerts" qui couvre follow/sub/cheer/raid — pour pouvoir l'afficher seule, ailleurs.
  const requiredModule = eventType === 'streamlabs.donation' ? 'donation' : 'alerts';
  if (!moduleEnabled(requiredModule)) return;
  const key = EVENT_KEYS[eventType];
  const cfg = settings.events?.[key];
  if (!cfg || !cfg.enabled) return;

  const chosenSound = pickAlertSound(key, cfg);
  if (chosenSound) {
    const audio = new Audio(`/sounds/${chosenSound}`);
    audio.play().catch((err) => console.error('[son] lecture impossible:', err.message));
  }

  if (cfg.reaction === 'rain') {
    for (const entry of avatars.values()) makeItRain(entry, cfg.color);
  } else if (cfg.reaction === 'bounce') {
    ensureCastAvatars(cast);
    for (const entry of avatars.values()) makeItBounce(entry, cfg.color);
  } else if (cfg.reaction !== 'none') {
    const cls = `event-${cfg.reaction}`;
    for (const entry of avatars.values()) {
      entry.el.style.setProperty('--event-glow', cfg.color);
      entry.el.classList.add(cls);
      // fige le déplacement normal le temps de la réaction, pour ne pas la parasiter
      clearTimeout(entry.moveTimer);
      entry.moveTimer = setTimeout(() => wander(entry.login), 3600);
      setTimeout(() => entry.el.classList.remove(cls), 3600);
    }
  }

  // Galerie (cfg.images) prioritaire sur l'ancienne image unique (cfg.image), gardée en repli pour
  // ne pas perdre une image déjà choisie avant l'ajout de la galerie.
  const imagePool = cfg.images?.length ? cfg.images : (cfg.image ? [cfg.image] : []);
  const chosenImage = imagePool.length ? imagePool[Math.floor(Math.random() * imagePool.length)] : null;

  if (cfg.showText || chosenImage) {
    const popup = document.createElement('div');
    popup.className = 'event-popup';
    popup.style.left = `${cfg.position.x}%`;
    popup.style.top = `${cfg.position.y}%`;
    popup.style.color = cfg.color;
    popup.style.fontFamily = cfg.fontFamily && cfg.fontFamily !== 'system-ui' ? `'${cfg.fontFamily}', system-ui` : '';
    popup.style.fontSize = `${cfg.fontSize}px`;
    const durationMs = (cfg.duration ?? 3.6) * 1000;
    popup.style.setProperty('--popup-rot', `${cfg.rotation ?? 0}deg`);
    popup.style.setProperty('--popup-duration', `${durationMs - 100}ms`);
    if (cfg.showBackground === false) popup.classList.add('no-bg');
    if (chosenImage) {
      const img = document.createElement('img');
      img.className = 'event-popup-img';
      if (cfg.imageAnimation && cfg.imageAnimation !== 'none') img.classList.add(`popup-anim-${cfg.imageAnimation}`);
      // Le plus grand côté de l'image prend exactement la taille réglée (agrandit aussi les petites
      // images, pas seulement les réduire), en gardant ses proportions.
      const targetSize = cfg.imageSize ?? 180;
      img.style.maxWidth = img.style.maxHeight = 'none';
      img.style.width = `${targetSize}px`;
      img.onload = () => {
        if (img.naturalHeight > img.naturalWidth) {
          img.style.width = 'auto';
          img.style.height = `${targetSize}px`;
        }
      };
      img.src = `/event-images/${chosenImage}`;
      popup.appendChild(img);
    }
    if (cfg.showText) {
      const textEl = document.createElement('div');
      textEl.className = 'event-popup-text';
      if (cfg.textAnimation && cfg.textAnimation !== 'none') textEl.classList.add(`popup-anim-${cfg.textAnimation}`);
      textEl.textContent = buildEventText(eventType, event, cfg);
      popup.appendChild(textEl);
    }
    eventLayer.appendChild(popup);
    setTimeout(() => popup.remove(), durationMs);
  }
}

const PREVIEW_MODE = new URLSearchParams(location.search).get('preview') === '1';

// ---------- Présence : les récompenses à points de la mascotte ne sont visibles que quand elle est à l'écran ----------
// OBS prévient la page quand sa source passe à l'antenne ou en sort (obsSourceActiveChanged). Il ne donne pas
// l'état de départ : on suppose la source à l'antenne jusqu'au premier événement.
const IS_OBS = typeof window.obsstudio !== 'undefined';
let obsSourceActive = true;
let overlaySocket = null;
function sendPresence() {
  if (!overlaySocket || overlaySocket.readyState !== WebSocket.OPEN) return;
  overlaySocket.send(JSON.stringify({
    type: 'overlay-presence',
    obs: IS_OBS,
    mascot: moduleEnabled('tamagotchi') && !PREVIEW_MODE,
    active: IS_OBS ? obsSourceActive : document.visibilityState === 'visible',
  }));
}
window.addEventListener('obsSourceActiveChanged', (e) => { obsSourceActive = !!e.detail?.active; sendPresence(); });

function connect() {
  const protocol = location.protocol === 'https:' ? 'wss' : 'ws';
  const ws = new WebSocket(`${protocol}://${location.host}/ws${PREVIEW_MODE ? '?preview=1' : ''}`);

  ws.onmessage = (msg) => {
    const data = JSON.parse(msg.data);
    if (data.type === 'settings') applySettings(data.settings);
    if (data.type === 'state') syncState(data.viewers);
    // Volontairement découplé de "Derniers événements" : ce message sert aussi aux tests d'alerte
    // (qui ne doivent pas toucher l'affichage permanent). Les vrais events mettent à jour ce dernier
    // via leur propre message dédié ('last-event-preview', envoyé en plus de celui-ci côté serveur).
    if (data.type === 'event') showEvent(data.eventType, data.event, data.cast);
    if (data.type === 'last-events') {
      // état initial restauré depuis le disque (survit aux redémarrages) : met juste à jour le
      // texte, sans rejouer l'alerte transitoire/son/réaction d'avatar comme le ferait showEvent.
      for (const kind of Object.keys(data.data)) {
        const stored = data.data[kind];
        if (stored) updateLastEvent(stored.eventType, stored.event);
      }
    }
    if (data.type === 'last-event-preview') updateLastEvent(data.eventType, data.event);
    if (data.type === 'last-event-clear') { const el = lastEventEls[data.kind]; if (el) el.textContent = ''; }
    if (data.type === 'donation-total') { donationTotalAmount = data.total; renderDonationTotal(); }
    if (data.type === 'clip-created') showClipToast();
    if (data.type === 'chat') showChatBubble(data.login, data.text);
    if (data.type === 'timer') handleTimerMessage(data);
    if (data.type === 'canvas-init') initGraffitiCanvas(data);
    if (data.type === 'canvas-update') drawGraffitiCell(data.x, data.y, data.cell);
    if (data.type === 'chatlog') addChatLogMessage(data);
    if (data.type === 'chat-sound' && data.sound && moduleEnabled('chatsound')) {
      new Audio(`/sounds/${data.sound}`).play().catch((err) => console.error('[son tchat] lecture impossible:', err.message));
    }
    if (data.type === 'chatlog-delete') removeChatLogMessage(data.id);
    if (data.type === 'chatlog-clear') clearChatLogMessages(data.login);
    if (data.type === 'activity') {
      renderActivity(data.recent);
      renderPeople(data.people);
    }
    if (data.type === 'tamagotchi') {
      if (data.state) renderTamagotchiState(data.state); else renderTamagotchiMood(data.mood);
    }
    if (data.type === 'tamagotchi-action') showTamagotchiAction(data);
    if (data.type === 'tamagotchi-evolve') showTamagotchiEvolve(data);
    if (data.type === 'tamagotchi-reaction') playTamagotchiReaction(data.reaction);
    if (data.type === 'raid-card') showRaidCard(data);
    if (data.type === 'shoutout-card') showShoutoutCard(data);
    if (data.type === 'now-playing') renderNowPlaying(data.track);
    if (data.type === 'custom-command') playCustomCommand(data);
  };

  overlaySocket = ws;
  ws.onopen = sendPresence;
  ws.onclose = () => setTimeout(connect, 3000);
  ws.onerror = () => ws.close();
}

connect();
