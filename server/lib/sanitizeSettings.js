// Toute la validation des réglages en un seul endroit : chaque champ envoyé par le dashboard est
// borné/vérifié avant d'être enregistré, avec repli sur la valeur actuellement enregistrée (jamais
// sur les valeurs d'usine) pour qu'un champ absent du payload ne réinitialise rien d'autre.
const species = require('../species');

const MOVEMENT_PATTERNS = ['random', 'horizontal', 'vertical', 'circular'];
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
const EVENT_REACTIONS = ['none', 'pulse', 'jump', 'shake', 'spin', 'rain', 'bounce'];
const TAMAGOTCHI_REACTIONS = ['none', 'pulse', 'jump', 'shake', 'spin', 'bounce', 'awaken'];
const EVENT_FONTS = ['system-ui', 'Bangers', 'Permanent Marker', 'Pacifico', 'Press Start 2P', 'Russo One', 'Caveat', 'Creepster'];
const POPUP_ANIMATIONS = ['none', 'spin', 'blink', 'pulse', 'shake', 'swing', 'bounce', 'float', 'rainbow'];
const TWITCH_LOGIN_RE = /^[a-zA-Z0-9_]{1,25}$/;
const MAX_COHOSTS = 5;

const clamp = (v, min, max, d) => (Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d);

function sanitizeCoHosts(input, fallback) {
  if (!Array.isArray(input)) return fallback;
  const cleaned = input
    .filter((v) => typeof v === 'string')
    .map((v) => v.trim().toLowerCase())
    .filter((v) => TWITCH_LOGIN_RE.test(v));
  return [...new Set(cleaned)].slice(0, MAX_COHOSTS);
}

function sanitizeEventConfig(input, fallback) {
  return {
    enabled: typeof input?.enabled === 'boolean' ? input.enabled : fallback.enabled,
    showText: typeof input?.showText === 'boolean' ? input.showText : fallback.showText,
    text: typeof input?.text === 'string' && input.text.trim() ? input.text.slice(0, 200) : fallback.text,
    color: HEX_COLOR.test(input?.color) ? input.color : fallback.color,
    fontFamily: EVENT_FONTS.includes(input?.fontFamily) ? input.fontFamily : fallback.fontFamily,
    fontSize: clamp(input?.fontSize, 8, 40, fallback.fontSize),
    reaction: EVENT_REACTIONS.includes(input?.reaction) ? input.reaction : fallback.reaction,
    position: {
      x: clamp(input?.position?.x, 0, 100, fallback.position.x),
      y: clamp(input?.position?.y, 0, 100, fallback.position.y),
    },
    rotation: clamp(input?.rotation, -180, 180, fallback.rotation ?? 0),
    textAnimation: POPUP_ANIMATIONS.includes(input?.textAnimation) ? input.textAnimation : (fallback.textAnimation ?? 'none'),
    imageAnimation: POPUP_ANIMATIONS.includes(input?.imageAnimation) ? input.imageAnimation : (fallback.imageAnimation ?? 'none'),
    imageSize: clamp(input?.imageSize, 40, 800, fallback.imageSize ?? 180),
    showBackground: typeof input?.showBackground === 'boolean' ? input.showBackground : (fallback.showBackground ?? true),
    duration: clamp(input?.duration, 2, 15, fallback.duration ?? 3.6),
    // pas envoyé par le formulaire de réglages classique — géré à part par l'upload de son/image,
    // donc on garde la valeur existante tant qu'on ne reçoit pas explicitement une string ou null
    sound: (typeof input?.sound === 'string' || input?.sound === null) ? input.sound : fallback.sound,
    image: (typeof input?.image === 'string' || input?.image === null) ? input.image : fallback.image,
    // pas envoyé non plus par le formulaire classique — géré par ses propres routes d'upload/retrait
    // (une image à la fois ajoutée/retirée du tableau, jamais tout le tableau remplacé d'un coup).
    images: Array.isArray(input?.images) ? input.images.filter((v) => typeof v === 'string') : fallback.images,
    // Liste de sons (un tiré au hasard à chaque alerte) : mêmes règles que les images ci-dessus.
    sounds: Array.isArray(input?.sounds) ? input.sounds.filter((v) => typeof v === 'string') : (fallback.sounds || []),
  };
}

function sanitizeLastEventConfig(input, fallback) {
  return {
    enabled: typeof input?.enabled === 'boolean' ? input.enabled : fallback.enabled,
    text: typeof input?.text === 'string' && input.text.trim() ? input.text.slice(0, 200) : fallback.text,
    color: HEX_COLOR.test(input?.color) ? input.color : fallback.color,
    fontFamily: EVENT_FONTS.includes(input?.fontFamily) ? input.fontFamily : fallback.fontFamily,
    fontSize: clamp(input?.fontSize, 8, 40, fallback.fontSize),
    position: {
      x: clamp(input?.position?.x, 0, 100, fallback.position.x),
      y: clamp(input?.position?.y, 0, 100, fallback.position.y),
    },
    // Orientation pour coller le texte dans un emplacement du décor (écran de jeu en biais…) :
    // rotation à plat, bascule avant/arrière (3D), pivot gauche/droite (3D), en degrés.
    rotation: clamp(input?.rotation, -180, 180, fallback.rotation ?? 0),
    tilt: clamp(input?.tilt, -80, 80, fallback.tilt ?? 0),
    turn: clamp(input?.turn, -80, 80, fallback.turn ?? 0),
  };
}

function sanitizeTimerConfig(input, fallback) {
  return {
    label: typeof input?.label === 'string' && input.label.trim() ? input.label.slice(0, 100) : fallback.label,
    durationSeconds: clamp(input?.durationSeconds, 5, 7200, fallback.durationSeconds),
    color: HEX_COLOR.test(input?.color) ? input.color : fallback.color,
    fontSize: clamp(input?.fontSize, 12, 80, fallback.fontSize),
    position: {
      x: clamp(input?.position?.x, 0, 100, fallback.position.x),
      y: clamp(input?.position?.y, 0, 100, fallback.position.y),
    },
  };
}

// Grilles possibles, toutes en 16:9 comme le stream (1920x1080) : colonnes → lignes = colonnes × 9/16.
const GRAFFITI_COLS = [64, 96, 128, 160, 192];

function sanitizeGraffitiConfig(input, fallback) {
  const cols = GRAFFITI_COLS.includes(input?.cols) ? input.cols : fallback.cols;
  // Même pourcentage en largeur et en hauteur : garde le format 16:9 de l'écran.
  const size = clamp(input?.position?.width, 5, 100, fallback.position.width);
  return {
    enabled: typeof input?.enabled === 'boolean' ? input.enabled : fallback.enabled,
    cols,
    rows: (cols * 9) / 16,
    cooldownSeconds: clamp(input?.cooldownSeconds, 1, 120, fallback.cooldownSeconds),
    position: {
      x: clamp(input?.position?.x, 0, 100 - size, Math.min(fallback.position.x, 100 - size)),
      y: clamp(input?.position?.y, 0, 100 - size, Math.min(fallback.position.y, 100 - size)),
      width: size,
      height: size,
    },
    format: '16:9',
  };
}

function sanitizeChatOverlayConfig(input, fallback) {
  return {
    enabled: typeof input?.enabled === 'boolean' ? input.enabled : fallback.enabled,
    maxMessages: clamp(input?.maxMessages, 1, 30, fallback.maxMessages),
    fontSize: clamp(input?.fontSize, 8, 40, fallback.fontSize),
    textColor: HEX_COLOR.test(input?.textColor) ? input.textColor : fallback.textColor,
    colorMode: ['twitch', 'palette', 'off'].includes(input?.colorMode) ? input.colorMode : fallback.colorMode,
    style: ['list', 'bubbles'].includes(input?.style) ? input.style : fallback.style,
    rotation: clamp(input?.rotation, -45, 45, fallback.rotation),
    bgColor: HEX_COLOR.test(input?.bgColor) ? input.bgColor : fallback.bgColor,
    bgOpacity: clamp(input?.bgOpacity, 0, 100, fallback.bgOpacity),
    fadeSeconds: clamp(input?.fadeSeconds, 0, 86400, fallback.fadeSeconds),
    position: {
      x: clamp(input?.position?.x, 0, 100, fallback.position.x),
      y: clamp(input?.position?.y, 0, 100, fallback.position.y),
      width: clamp(input?.position?.width, 5, 100, fallback.position.width),
      height: clamp(input?.position?.height, 5, 100, fallback.position.height),
    },
  };
}

function sanitizeChatSoundConfig(input, fallback) {
  return {
    enabled: typeof input?.enabled === 'boolean' ? input.enabled : fallback.enabled,
    cooldownSeconds: clamp(input?.cooldownSeconds, 0, 60, fallback.cooldownSeconds),
    sound: (typeof input?.sound === 'string' || input?.sound === null) ? input.sound : fallback.sound,
  };
}

const CLIP_COMMAND_RE = /^!\S{1,20}$/;

function sanitizeClipCommandConfig(input, fallback) {
  return {
    enabled: typeof input?.enabled === 'boolean' ? input.enabled : fallback.enabled,
    command: typeof input?.command === 'string' && CLIP_COMMAND_RE.test(input.command.trim()) ? input.command.trim().toLowerCase() : fallback.command,
    followersAllowed: typeof input?.followersAllowed === 'boolean' ? input.followersAllowed : fallback.followersAllowed,
    cooldownSeconds: clamp(input?.cooldownSeconds, 5, 600, fallback.cooldownSeconds),
  };
}

function sanitizeShoutoutConfig(input, fallback) {
  const bool = (k) => (typeof input?.[k] === 'boolean' ? input[k] : fallback[k]);
  return {
    enabled: bool('enabled'),
    command: typeof input?.command === 'string' && CLIP_COMMAND_RE.test(input.command.trim()) ? input.command.trim().toLowerCase() : fallback.command,
    modsAllowed: bool('modsAllowed'),
    vipsAllowed: bool('vipsAllowed'),
    cooldownSeconds: clamp(input?.cooldownSeconds, 0, 600, fallback.cooldownSeconds),
    sendChatMessage: bool('sendChatMessage'),
    message: typeof input?.message === 'string' && input.message.trim() ? input.message.trim().slice(0, 400) : fallback.message,
    officialShoutout: bool('officialShoutout'),
    showCard: bool('showCard'),
    autoOnRaid: bool('autoOnRaid'),
    // même forme que la fiche raid (sans "enabled", déjà couvert par showCard ci-dessus)
    card: (({ enabled, ...rest }) => rest)(sanitizeRaidCardConfig(input?.card, { enabled: true, ...fallback.card })),
  };
}

function sanitizeActivityFeedConfig(input, fallback) {
  return {
    enabled: typeof input?.enabled === 'boolean' ? input.enabled : fallback.enabled,
    fontSize: clamp(input?.fontSize, 8, 40, fallback.fontSize),
    textColor: HEX_COLOR.test(input?.textColor) ? input.textColor : fallback.textColor,
    bgColor: HEX_COLOR.test(input?.bgColor) ? input.bgColor : fallback.bgColor,
    bgOpacity: clamp(input?.bgOpacity, 0, 100, fallback.bgOpacity),
    speedSeconds: clamp(input?.speedSeconds, 3, 120, fallback.speedSeconds),
    position: {
      x: clamp(input?.position?.x, 0, 100, fallback.position.x),
      y: clamp(input?.position?.y, 0, 100, fallback.position.y),
      width: clamp(input?.position?.width, 5, 100, fallback.position.width),
      height: clamp(input?.position?.height, 2, 100, fallback.position.height),
    },
  };
}

function sanitizeFollowListConfig(input, fallback) {
  return {
    enabled: typeof input?.enabled === 'boolean' ? input.enabled : fallback.enabled,
    mode: ['followers', 'subs', 'both'].includes(input?.mode) ? input.mode : fallback.mode,
    fontSize: clamp(input?.fontSize, 8, 40, fallback.fontSize),
    textColor: HEX_COLOR.test(input?.textColor) ? input.textColor : fallback.textColor,
    bgColor: HEX_COLOR.test(input?.bgColor) ? input.bgColor : fallback.bgColor,
    bgOpacity: clamp(input?.bgOpacity, 0, 100, fallback.bgOpacity),
    speedSeconds: clamp(input?.speedSeconds, 3, 300, fallback.speedSeconds),
    position: {
      x: clamp(input?.position?.x, 0, 100, fallback.position.x),
      y: clamp(input?.position?.y, 0, 100, fallback.position.y),
      width: clamp(input?.position?.width, 5, 100, fallback.position.width),
      height: clamp(input?.position?.height, 5, 100, fallback.position.height),
    },
  };
}

const URL_LIKE = /^$|^[^\s<>"]{1,200}$/;

function sanitizeSocialLinks(input, fallback) {
  const out = {};
  for (const key of Object.keys(fallback)) {
    const v = input?.[key];
    out[key] = typeof v === 'string' && URL_LIKE.test(v) ? v : fallback[key];
  }
  return out;
}

function sanitizeSocialPlatforms(input, fallback) {
  const out = {};
  for (const key of Object.keys(fallback)) {
    out[key] = typeof input?.[key] === 'boolean' ? input[key] : fallback[key];
  }
  return out;
}

function sanitizeRaidCardConfig(input, fallback) {
  return {
    enabled: typeof input?.enabled === 'boolean' ? input.enabled : fallback.enabled,
    durationSeconds: clamp(input?.durationSeconds, 3, 60, fallback.durationSeconds),
    fontSize: clamp(input?.fontSize, 8, 40, fallback.fontSize),
    textColor: HEX_COLOR.test(input?.textColor) ? input.textColor : fallback.textColor,
    bgColor: HEX_COLOR.test(input?.bgColor) ? input.bgColor : fallback.bgColor,
    bgOpacity: clamp(input?.bgOpacity, 0, 100, fallback.bgOpacity),
    position: {
      x: clamp(input?.position?.x, 0, 100, fallback.position.x),
      y: clamp(input?.position?.y, 0, 100, fallback.position.y),
    },
  };
}

function sanitizeNowPlayingConfig(input, fallback) {
  return {
    enabled: typeof input?.enabled === 'boolean' ? input.enabled : fallback.enabled,
    showArt: typeof input?.showArt === 'boolean' ? input.showArt : fallback.showArt,
    fontSize: clamp(input?.fontSize, 8, 40, fallback.fontSize),
    textColor: HEX_COLOR.test(input?.textColor) ? input.textColor : fallback.textColor,
    bgColor: HEX_COLOR.test(input?.bgColor) ? input.bgColor : fallback.bgColor,
    bgOpacity: clamp(input?.bgOpacity, 0, 100, fallback.bgOpacity),
    position: {
      x: clamp(input?.position?.x, 0, 100, fallback.position.x),
      y: clamp(input?.position?.y, 0, 100, fallback.position.y),
      width: clamp(input?.position?.width, 5, 100, fallback.position.width),
      height: clamp(input?.position?.height, 5, 100, fallback.position.height),
    },
  };
}


function sanitizeCustomCommandsPlayerConfig(input, fallback) {
  return {
    normalizeVolume: typeof input?.normalizeVolume === 'boolean' ? input.normalizeVolume : (fallback.normalizeVolume ?? true),
    position: {
      x: clamp(input?.position?.x, 0, 100, fallback.position.x),
      y: clamp(input?.position?.y, 0, 100, fallback.position.y),
      width: clamp(input?.position?.width, 5, 100, fallback.position.width),
      height: clamp(input?.position?.height, 5, 100, fallback.position.height),
    },
  };
}

function sanitizeDonationTotalConfig(input, fallback) {
  return {
    enabled: typeof input?.enabled === 'boolean' ? input.enabled : fallback.enabled,
    text: typeof input?.text === 'string' && input.text.trim() ? input.text.slice(0, 200) : fallback.text,
    currency: typeof input?.currency === 'string' ? input.currency.slice(0, 5) : fallback.currency,
    color: HEX_COLOR.test(input?.color) ? input.color : fallback.color,
    fontFamily: EVENT_FONTS.includes(input?.fontFamily) ? input.fontFamily : fallback.fontFamily,
    fontSize: clamp(input?.fontSize, 8, 60, fallback.fontSize),
    position: {
      x: clamp(input?.position?.x, 0, 100, fallback.position.x),
      y: clamp(input?.position?.y, 0, 100, fallback.position.y),
    },
  };
}

const COMMANDS_LIST_ORIENTATIONS = ['vertical', 'horizontal'];

function sanitizeCommandsListConfig(input, fallback) {
  return {
    enabled: typeof input?.enabled === 'boolean' ? input.enabled : fallback.enabled,
    title: typeof input?.title === 'string' && input.title.trim() ? input.title.trim().slice(0, 40) : fallback.title,
    textColor: HEX_COLOR.test(input?.textColor) ? input.textColor : fallback.textColor,
    bgColor: HEX_COLOR.test(input?.bgColor) ? input.bgColor : fallback.bgColor,
    bgOpacity: clamp(input?.bgOpacity, 0, 100, fallback.bgOpacity),
    fontFamily: EVENT_FONTS.includes(input?.fontFamily) ? input.fontFamily : fallback.fontFamily,
    fontSize: clamp(input?.fontSize, 8, 60, fallback.fontSize),
    orientation: COMMANDS_LIST_ORIENTATIONS.includes(input?.orientation) ? input.orientation : fallback.orientation,
    rotation: clamp(input?.rotation, -180, 180, fallback.rotation),
    speedSeconds: clamp(input?.speedSeconds, 3, 300, fallback.speedSeconds),
    position: {
      x: clamp(input?.position?.x, 0, 100, fallback.position.x),
      y: clamp(input?.position?.y, 0, 100, fallback.position.y),
      width: clamp(input?.position?.width, 5, 100, fallback.position.width),
      height: clamp(input?.position?.height, 5, 100, fallback.position.height),
    },
  };
}

function sanitizeTamagotchiChatAction(input, fallback) {
  return {
    enabled: typeof input?.enabled === 'boolean' ? input.enabled : fallback.enabled,
    command: typeof input?.command === 'string' && /^!\S{1,20}$/.test(input.command.trim()) ? input.command.trim().toLowerCase() : fallback.command,
    boost: Number.isFinite(input?.boost) ? Math.min(100, Math.max(0, input.boost)) : fallback.boost,
    cooldownSeconds: Number.isFinite(input?.cooldownSeconds) ? Math.min(600, Math.max(0, input.cooldownSeconds)) : fallback.cooldownSeconds,
    reaction: TAMAGOTCHI_REACTIONS.includes(input?.reaction) ? input.reaction : fallback.reaction,
  };
}

// Si deux actions activées partagent la même commande de chat, seule la première (dans cet ordre)
// resterait déclenchable — on désactive silencieusement les suivantes plutôt que de laisser
// une action configurée mais qui ne se déclenchera jamais sans que personne ne le sache.
const TAMAGOTCHI_ACTION_IDS = ['pet', 'feed', 'play', 'wash', 'sleep', 'heal'];
const TAMAGOTCHI_STAGES = ['egg', 'baby', 'child', 'teen', 'adult'];
// Images intégrées pour l'apparence par âge (voir TAMA_BUILTIN_SPRITES dans overlay.js)
const TAMAGOTCHI_BUILTIN_LOOKS = ['moka-egg', 'moka-baby', 'moka-child', 'moka-adult', 'snow-egg'];
const validTamagotchiSpecies = (v) => v === 'mascot' || !!species.getById(v);
const validStageLook = (v) => validTamagotchiSpecies(v) || TAMAGOTCHI_BUILTIN_LOOKS.includes(v);

function dedupeTamagotchiCommands(actions, statusCommand) {
  const seen = new Set(statusCommand ? [statusCommand] : []);
  for (const id of TAMAGOTCHI_ACTION_IDS) {
    const action = actions[id];
    if (!action.enabled) continue;
    if (seen.has(action.command)) action.enabled = false;
    else seen.add(action.command);
  }
  return actions;
}

function sanitizeTamagotchiConfig(input, fallback) {
  const out = {
    enabled: typeof input?.enabled === 'boolean' ? input.enabled : fallback.enabled,
    name: typeof input?.name === 'string' && input.name.trim() ? input.name.trim().slice(0, 24) : fallback.name,
    showName: typeof input?.showName === 'boolean' ? input.showName : fallback.showName,
    species: validTamagotchiSpecies(input?.species) ? input.species : fallback.species,
    stageSpecies: Object.fromEntries(TAMAGOTCHI_STAGES.map((st) => {
      const v = input?.stageSpecies?.[st];
      return [st, v === '' || validStageLook(v) ? v : (fallback.stageSpecies?.[st] ?? '')];
    })),
    needsSpeed: clamp(input?.needsSpeed, 0, 5, fallback.needsSpeed),
    growthSpeed: clamp(input?.growthSpeed, 0, 20, fallback.growthSpeed),
    onlyWhenLive: typeof input?.onlyWhenLive === 'boolean' ? input.onlyWhenLive : fallback.onlyWhenLive,
    chatReplies: typeof input?.chatReplies === 'boolean' ? input.chatReplies : fallback.chatReplies,
    rewards: {
      enabled: typeof input?.rewards?.enabled === 'boolean' ? input.rewards.enabled : fallback.rewards.enabled,
      actions: Object.fromEntries(TAMAGOTCHI_ACTION_IDS.map((id) => {
        const i = input?.rewards?.actions?.[id];
        const f = fallback.rewards.actions[id];
        return [id, {
          enabled: typeof i?.enabled === 'boolean' ? i.enabled : f.enabled,
          cost: Number.isFinite(i?.cost) ? Math.min(1000000, Math.max(1, Math.round(i.cost))) : f.cost,
        }];
      })),
    },
    statusCommand: typeof input?.statusCommand === 'string' && (input.statusCommand.trim() === '' || /^!\S{1,20}$/.test(input.statusCommand.trim()))
      ? input.statusCommand.trim().toLowerCase() : fallback.statusCommand,
    size: clamp(input?.size, 24, 300, fallback.size),
    showBar: typeof input?.showBar === 'boolean' ? input.showBar : fallback.showBar,
    decayPerMinute: clamp(input?.decayPerMinute, 0, 20, fallback.decayPerMinute),
    boostChat: clamp(input?.boostChat, 0, 20, fallback.boostChat),
    boostFollow: clamp(input?.boostFollow, 0, 100, fallback.boostFollow),
    boostSub: clamp(input?.boostSub, 0, 100, fallback.boostSub),
    boostCheer: clamp(input?.boostCheer, 0, 100, fallback.boostCheer),
    boostRaid: clamp(input?.boostRaid, 0, 100, fallback.boostRaid),
    position: {
      x: clamp(input?.position?.x, 0, 100, fallback.position.x),
      y: clamp(input?.position?.y, 0, 100, fallback.position.y),
    },
    walkRadius: clamp(input?.walkRadius, 0, 40, fallback.walkRadius),
    eventReactions: {
      follow: TAMAGOTCHI_REACTIONS.includes(input?.eventReactions?.follow) ? input.eventReactions.follow : fallback.eventReactions.follow,
      subscribe: TAMAGOTCHI_REACTIONS.includes(input?.eventReactions?.subscribe) ? input.eventReactions.subscribe : fallback.eventReactions.subscribe,
      cheer: TAMAGOTCHI_REACTIONS.includes(input?.eventReactions?.cheer) ? input.eventReactions.cheer : fallback.eventReactions.cheer,
      raid: TAMAGOTCHI_REACTIONS.includes(input?.eventReactions?.raid) ? input.eventReactions.raid : fallback.eventReactions.raid,
    },
    chatActions: (Object.fromEntries(TAMAGOTCHI_ACTION_IDS.map((id) => [
      id, sanitizeTamagotchiChatAction(input?.chatActions?.[id], fallback.chatActions[id]),
    ]))),
  };
  // La commande d'état passe avant les actions : une action avec la même commande serait inaccessible.
  dedupeTamagotchiCommands(out.chatActions, out.statusCommand);
  return out;
}

// Point d'entrée unique : construit l'objet réglages complet à partir du payload reçu (body) et
// des réglages actuellement enregistrés (current, utilisé comme repli champ par champ).
function sanitizeSettings(body, current) {
  const {
    avatarSize, zone, moveIntervalMs, moveVarianceMs, transitionSeconds,
    movementPattern, corridorPosition, mirrorOnDirection, inactivityMinutes, transitionEffect,
    nameTag, events, lastEvents, spriteFlip, ownerNameColor, ownerSize, timers, graffiti, chatOverlay, chatSound,
    activityFeed, followList, tamagotchi, raidCard, nowPlaying, socialLinks, socialPlatforms, customCommandsPlayer,
    commandsList, coHosts, donationTotal, clipCommand, shoutout,
  } = body;
  const d = current;

  const settings = {
    avatarSize: clamp(avatarSize, 24, 200, d.avatarSize),
    zone: {
      top: clamp(zone?.top, 0, 45, d.zone.top),
      right: clamp(zone?.right, 0, 45, d.zone.right),
      bottom: clamp(zone?.bottom, 0, 45, d.zone.bottom),
      left: clamp(zone?.left, 0, 45, d.zone.left),
    },
    moveIntervalMs: clamp(moveIntervalMs, 500, 20000, d.moveIntervalMs),
    moveVarianceMs: clamp(moveVarianceMs, 0, 10000, d.moveVarianceMs),
    transitionSeconds: clamp(transitionSeconds, 0.5, 15, d.transitionSeconds),
    movementPattern: MOVEMENT_PATTERNS.includes(movementPattern) ? movementPattern : d.movementPattern,
    corridorPosition: clamp(corridorPosition, 0, 100, d.corridorPosition),
    mirrorOnDirection: typeof mirrorOnDirection === 'boolean' ? mirrorOnDirection : d.mirrorOnDirection,
    inactivityMinutes: clamp(inactivityMinutes, 1, 120, d.inactivityMinutes),
    transitionEffect: typeof transitionEffect === 'boolean' ? transitionEffect : d.transitionEffect,
    nameTag: {
      show: typeof nameTag?.show === 'boolean' ? nameTag.show : d.nameTag.show,
      fontSize: clamp(nameTag?.fontSize, 8, 32, d.nameTag.fontSize),
      color: HEX_COLOR.test(nameTag?.color) ? nameTag.color : d.nameTag.color,
    },
    events: {
      follow: sanitizeEventConfig(events?.follow, d.events.follow),
      subscribe: sanitizeEventConfig(events?.subscribe, d.events.subscribe),
      cheer: sanitizeEventConfig(events?.cheer, d.events.cheer),
      raid: sanitizeEventConfig(events?.raid, d.events.raid),
      donation: sanitizeEventConfig(events?.donation, d.events.donation),
    },
    lastEvents: {
      follow: sanitizeLastEventConfig(lastEvents?.follow, d.lastEvents.follow),
      subscribe: sanitizeLastEventConfig(lastEvents?.subscribe, d.lastEvents.subscribe),
      cheer: sanitizeLastEventConfig(lastEvents?.cheer, d.lastEvents.cheer),
      raid: sanitizeLastEventConfig(lastEvents?.raid, d.lastEvents.raid),
      donation: sanitizeLastEventConfig(lastEvents?.donation, d.lastEvents.donation),
    },
    ownerNameColor: HEX_COLOR.test(ownerNameColor) ? ownerNameColor : d.ownerNameColor,
    ownerSize: clamp(ownerSize, 24, 200, d.ownerSize),
    // Union des clés déjà connues et de celles envoyées par le formulaire : sinon un avatar
    // ajouté après coup (catalogue d'avatars personnalisés) ne peut jamais être enregistré ici,
    // puisqu'il n'existe dans aucune des deux listes avant son tout premier enregistrement.
    spriteFlip: Object.fromEntries(
      [...new Set([...Object.keys(d.spriteFlip), ...Object.keys(spriteFlip || {})])]
        .map((id) => [id, typeof spriteFlip?.[id] === 'boolean' ? spriteFlip[id] : (d.spriteFlip[id] ?? false)])
    ),
    timers: {
      intro: sanitizeTimerConfig(timers?.intro, d.timers.intro),
      pause: sanitizeTimerConfig(timers?.pause, d.timers.pause),
    },
    graffiti: sanitizeGraffitiConfig(graffiti, d.graffiti),
    chatOverlay: sanitizeChatOverlayConfig(chatOverlay, d.chatOverlay),
    chatSound: sanitizeChatSoundConfig(chatSound, d.chatSound),
    clipCommand: sanitizeClipCommandConfig(clipCommand, d.clipCommand),
    shoutout: sanitizeShoutoutConfig(shoutout, d.shoutout),
    activityFeed: sanitizeActivityFeedConfig(activityFeed, d.activityFeed),
    followList: sanitizeFollowListConfig(followList, d.followList),
    tamagotchi: sanitizeTamagotchiConfig(tamagotchi, d.tamagotchi),
    raidCard: sanitizeRaidCardConfig(raidCard, d.raidCard),
    nowPlaying: sanitizeNowPlayingConfig(nowPlaying, d.nowPlaying),
    socialLinks: sanitizeSocialLinks(socialLinks, d.socialLinks),
    socialPlatforms: sanitizeSocialPlatforms(socialPlatforms, d.socialPlatforms),
    customCommandsPlayer: sanitizeCustomCommandsPlayerConfig(customCommandsPlayer, d.customCommandsPlayer),
    commandsList: sanitizeCommandsListConfig(commandsList, d.commandsList),
    donationTotal: sanitizeDonationTotalConfig(donationTotal, d.donationTotal),
    coHosts: sanitizeCoHosts(coHosts, d.coHosts),
    // Jamais touché ici : customCommands ne se modifie que via ses propres routes (créer/éditer/
    // supprimer/uploader un média), pour ne jamais risquer de l'écraser via le formulaire général.
    customCommands: d.customCommands,
    // Même principe pour messageBoards (voir server/routes/messages.js) : tableau de taille
    // variable, entièrement géré par ses propres routes, jamais par le formulaire classique.
    messageBoards: d.messageBoards,
    // Même principe pour les modèles de graffiti (voir server/routes/canvas.js).
    graffitiTemplates: d.graffitiTemplates,
    activeGraffitiTemplateId: d.activeGraffitiTemplateId,
  };

  return settings;
}

module.exports = { sanitizeSettings, HEX_COLOR, TAMAGOTCHI_REACTIONS, EVENT_REACTIONS, MOVEMENT_PATTERNS };
