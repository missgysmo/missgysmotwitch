// Mascotte "Tamagotchi" : un petit être qui a des besoins (faim, bonheur, énergie, propreté), peut
// tomber malade, dort, fait ses besoins… et grandit : œuf → bébé → enfant → ado → adulte.
// Le chat (commandes !nourrir, !caresse…) et la streameuse (dashboard / Stream Deck) s'en occupent.
//
// Le temps ne passe que quand le bot tourne ET que la mascotte est activée : elle ne meurt pas de
// faim entre deux lives. Elle ne meurt jamais : au pire elle est malade et triste, et arrête de grandir.

const STAGES = [
  { id: 'egg', label: 'Œuf', xp: 0 },
  { id: 'baby', label: 'Bébé', xp: 30 },
  { id: 'child', label: 'Enfant', xp: 240 },
  { id: 'teen', label: 'Ado', xp: 720 },
  { id: 'adult', label: 'Adulte', xp: 1500 },
];
const STAGE_IDS = STAGES.map((s) => s.id);
const ACTION_IDS = ['pet', 'feed', 'play', 'wash', 'sleep', 'heal'];
const STATS = ['hunger', 'happiness', 'energy', 'hygiene'];

const clamp = (v) => Math.max(0, Math.min(100, v));
const round1 = (v) => Math.round(v * 10) / 10;

function newEgg() {
  return {
    version: 2, stage: 'egg', xp: 0,
    hunger: 80, happiness: 70, energy: 90, hygiene: 100,
    poops: 0, sick: false, asleep: false,
    bornAt: Date.now(), hatchedAt: null, minutesSinceMeal: 0, updatedAt: Date.now(),
  };
}

// Ancien format ({ mood }) : on garde l'humeur comme bonheur et on repart d'un œuf.
function migrate(saved) {
  if (saved && saved.version === 2 && STAGE_IDS.includes(saved.stage)) {
    const s = { ...newEgg(), ...saved };
    for (const k of STATS) s[k] = clamp(Number(s[k]) || 0);
    s.poops = Math.max(0, Math.min(4, Math.floor(Number(s.poops) || 0)));
    s.xp = Math.max(0, Number(s.xp) || 0);
    return s;
  }
  const egg = newEgg();
  if (saved && Number.isFinite(saved.mood)) egg.happiness = clamp(saved.mood);
  return egg;
}

function stageIndex(stage) { return Math.max(0, STAGE_IDS.indexOf(stage)); }

function createTamagotchiService({
  store, broadcast, twitchEvents, follower, CLIENT_ID, CLIENT_SECRET, logError,
  tickMs = 60 * 1000, random = Math.random, isLive: isLiveOverride = null, liveCheckMs = 60 * 1000,
}) {
  let s = migrate(store.getTamagotchiState());
  const cfg = () => store.getSettings().tamagotchi;

  // ---------- En live ? (le temps de la mascotte ne passe que pendant les lives, si onlyWhenLive) ----------
  let live = false;
  async function refreshLive() {
    if (isLiveOverride) return;
    try {
      if (!store.getTokens()) { live = false; return; }
      const broadcasterId = await follower.ensureBroadcasterId();
      if (!broadcasterId) return;
      const wasLive = live;
      live = !!(await twitchEvents.getStream({ clientId: CLIENT_ID, clientSecret: CLIENT_SECRET, broadcasterId }));
      if (wasLive !== live) emit();
    } catch (err) {
      logError?.('tamagotchi-live', err); // on garde l'état précédent
    }
  }
  const liveTimer = isLiveOverride ? null : setInterval(refreshLive, liveCheckMs);
  liveTimer?.unref?.();
  if (!isLiveOverride && twitchEvents?.getStream) setTimeout(refreshLive, 3000).unref?.();
  const isLive = () => (isLiveOverride ? !!isLiveOverride() : live);
  // En pause = hors live (si réglé ainsi) : ni besoins, ni croissance.
  const paused = () => cfg().onlyWhenLive !== false && !isLive();

  // ---------- Sauvegarde (regroupée : le chat peut écrire plusieurs fois par seconde) ----------
  let saveTimer = null;
  function saveSoon() {
    s.updatedAt = Date.now();
    if (saveTimer) return;
    saveTimer = setTimeout(() => { saveTimer = null; store.setTamagotchiState(s); }, 2000);
    saveTimer.unref?.();
  }
  function saveNow() {
    clearTimeout(saveTimer); saveTimer = null;
    s.updatedAt = Date.now();
    store.setTamagotchiState(s);
  }

  // ---------- État public ----------
  function wellbeing() {
    if (s.stage === 'egg') return 100;
    const avg = STATS.reduce((sum, k) => sum + s[k], 0) / STATS.length;
    return clamp(Math.round(avg - (s.sick ? 20 : 0) - s.poops * 3));
  }

  function publicState() {
    const i = stageIndex(s.stage);
    const cur = STAGES[i];
    const next = STAGES[i + 1] || null;
    const progress = next ? Math.min(1, (s.xp - cur.xp) / (next.xp - cur.xp)) : 1;
    return {
      name: cfg().name,
      stage: s.stage, stageLabel: cur.label, stageIndex: i,
      nextStageLabel: next ? next.label : null, progress: round1(progress * 100) / 100,
      xp: Math.floor(s.xp),
      hunger: Math.round(s.hunger), happiness: Math.round(s.happiness),
      energy: Math.round(s.energy), hygiene: Math.round(s.hygiene),
      poops: s.poops, sick: s.sick, asleep: s.asleep,
      mood: wellbeing(),
      bornAt: s.bornAt,
      paused: paused(),
    };
  }

  function emit() { broadcast({ type: 'tamagotchi', mood: wellbeing(), state: publicState() }); }

  // ---------- Chat (réponses de la mascotte) ----------
  async function say(message) {
    if (!cfg().chatReplies || !twitchEvents?.sendChatMessage) return;
    try {
      const broadcasterId = await follower.ensureBroadcasterId();
      if (!broadcasterId) return;
      await twitchEvents.sendChatMessage({ clientId: CLIENT_ID, clientSecret: CLIENT_SECRET, broadcasterId, message: message.slice(0, 480) });
    } catch (err) {
      logError?.('tamagotchi-chat', err);
    }
  }

  // ---------- Croissance ----------
  function addXp(amount) {
    if (amount <= 0 || paused()) return;
    const before = stageIndex(s.stage);
    s.xp += amount * cfg().growthSpeed;
    let i = before;
    while (STAGES[i + 1] && s.xp >= STAGES[i + 1].xp) i++;
    if (i === before) return;
    s.stage = STAGES[i].id;
    if (before === 0) {
      s.hatchedAt = Date.now();
      s.hunger = 60; s.happiness = 80; s.energy = 80; s.hygiene = 100; s.minutesSinceMeal = 0;
    }
    saveNow();
    const name = cfg().name;
    broadcast({ type: 'tamagotchi-evolve', stage: s.stage, label: STAGES[i].label, hatched: before === 0 });
    say(before === 0
      ? `🥚✨ L'œuf a éclos ! ${name} est né·e ! Prenez soin de lui/elle avec !nourrir, !caresse, !jouer, !laver, !dodo et !soigner 💜`
      : `✨ ${name} a grandi : ${STAGES[before].label} → ${STAGES[i].label} ! Merci à tout le chat d'en prendre soin 💜`);
  }

  // ---------- Le temps qui passe (1 fois par minute) ----------
  function tick() {
    const t = cfg();
    if (!t.enabled || paused()) return;
    const sp = t.needsSpeed;

    if (s.stage === 'egg') { // l'œuf n'a pas de besoins : il se réchauffe tout seul
      addXp(1);
      saveSoon(); emit();
      return;
    }

    if (s.asleep) {
      s.energy = clamp(s.energy + 4);
      s.hunger = clamp(s.hunger - 0.5 * sp);
      if (s.energy >= 100) {
        s.asleep = false;
        broadcast({ type: 'tamagotchi-action', act: 'wake', ok: true, text: 'Bien dormi ! ☀️' });
      }
    } else {
      s.energy = clamp(s.energy - 0.7 * sp);
      s.hunger = clamp(s.hunger - 1.2 * sp);
      const sadFactor = (s.sick ? 2 : 1) * (s.hunger < 20 ? 1.5 : 1) * (s.poops >= 2 ? 1.3 : 1);
      s.happiness = clamp(s.happiness - t.decayPerMinute * sadFactor);
      if (s.energy <= 8) {
        s.asleep = true;
        broadcast({ type: 'tamagotchi-action', act: 'sleep', ok: true, text: 'Épuisé·e… s\'endort 💤' });
      }
    }
    s.hygiene = clamp(s.hygiene - (0.4 + 0.6 * s.poops) * sp);

    // Petit caca, de temps en temps après avoir mangé (minutes de vie, pas l'heure réelle)
    s.minutesSinceMeal = (s.minutesSinceMeal || 0) + 1;
    const sinceMeal = s.minutesSinceMeal;
    if (s.poops < 4 && sinceMeal >= 10 && sinceMeal <= 90 && random() < 0.05 * sp) {
      s.poops++;
      broadcast({ type: 'tamagotchi-action', act: 'poop', ok: true, text: 'Oups… 💩' });
    }

    // Tombe malade si on la néglige
    if (!s.sick && (s.hunger < 10 || s.hygiene < 15 || s.poops >= 3) && random() < 0.08 * sp) {
      s.sick = true;
      broadcast({ type: 'tamagotchi-action', act: 'sick', ok: true, text: 'Pas bien… 🤒' });
      say(`🤒 ${t.name} est malade ! Tapez ${t.chatActions.heal.command} pour la/le soigner.`);
    }

    // Grandit seulement si elle va bien
    if (!s.sick && wellbeing() >= 45) addXp(1);

    saveSoon(); emit();
  }
  const tickTimer = setInterval(tick, tickMs);
  tickTimer.unref?.();

  // ---------- Actions (chat, dashboard, Stream Deck) ----------
  // Renvoie { ok, text } : text = petite bulle affichée au-dessus de la mascotte (et réponse au dashboard).
  function act(actionId, { user = null } = {}) {
    const t = cfg();
    if (!ACTION_IDS.includes(actionId)) return { ok: false, text: 'Action inconnue.' };
    const a = t.chatActions[actionId];
    const boost = a.boost;
    let res;

    if (s.stage === 'egg') {
      if (actionId === 'pet') {
        addXp(2);
        res = { ok: true, text: 'Réchauffe l\'œuf 🥚💜' };
      } else {
        res = { ok: false, text: 'C\'est encore un œuf ! Réchauffe-le avec ' + t.chatActions.pet.command };
      }
    } else {
      switch (actionId) {
        case 'feed':
          if (s.asleep) res = { ok: false, text: 'Chut… dort 💤' };
          else if (s.hunger >= 95) { s.happiness = clamp(s.happiness - 2); res = { ok: false, text: 'N\'a plus faim ! 🙅' }; }
          else { s.hunger = clamp(s.hunger + boost); s.happiness = clamp(s.happiness + 3); s.minutesSinceMeal = 0; res = { ok: true, text: 'Miam ! 🍖' }; }
          break;
        case 'pet':
          s.happiness = clamp(s.happiness + boost);
          res = { ok: true, text: s.asleep ? 'Ronronne en dormant 💤💜' : 'Câlin ! 💜' };
          break;
        case 'play':
          if (s.asleep) res = { ok: false, text: 'Chut… dort 💤' };
          else if (s.energy < 15) res = { ok: false, text: 'Trop fatigué·e… 🥱' };
          else if (s.sick) res = { ok: false, text: 'Trop malade pour jouer 🤒' };
          else { s.happiness = clamp(s.happiness + boost); s.energy = clamp(s.energy - 8); s.hunger = clamp(s.hunger - 4); res = { ok: true, text: 'Youpi ! ⭐' }; }
          break;
        case 'wash':
          if (s.hygiene >= 95 && s.poops === 0) res = { ok: false, text: 'Déjà tout propre ! ✨' };
          else { s.hygiene = clamp(s.hygiene + boost); s.poops = 0; s.happiness = clamp(s.happiness + 2); res = { ok: true, text: 'Tout propre ! 🫧' }; }
          break;
        case 'sleep':
          if (s.asleep) { s.asleep = false; res = { ok: true, text: 'Debout ! ☀️' }; }
          else if (s.energy >= 90) res = { ok: false, text: 'Pas fatigué·e ! 😤' };
          else { s.asleep = true; res = { ok: true, text: 'Bonne nuit… 💤' }; }
          break;
        case 'heal':
          if (!s.sick) res = { ok: false, text: 'Pas malade ! 💪' };
          else { s.sick = false; s.happiness = clamp(s.happiness - 5); res = { ok: true, text: 'Beurk, le sirop… mais ça va mieux ! 💊' }; }
          break;
        default:
          res = { ok: false, text: 'Action inconnue.' };
      }
      if (res.ok && actionId !== 'sleep') addXp(0.5);
    }

    broadcast({ type: 'tamagotchi-action', act: actionId, user, ok: res.ok, text: res.text });
    if (res.ok && a.reaction && a.reaction !== 'none') broadcastReaction(a.reaction);
    saveSoon(); emit();
    return res;
  }

  // Gain de bonheur générique (alertes, messages du chat).
  function boost(amount) {
    if (s.stage !== 'egg') s.happiness = clamp(s.happiness + amount);
    saveSoon(); emit();
  }

  function broadcastReaction(reaction) {
    if (!reaction || reaction === 'none') return;
    broadcast({ type: 'tamagotchi-reaction', reaction });
  }

  // clé "action:login" -> dernier déclenchement, pour le cooldown des actions de chat par viewer
  const actionCooldowns = new Map();
  let lastStatusAt = 0;
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, ts] of actionCooldowns) {
      if (now - ts > 60 * 60 * 1000) actionCooldowns.delete(key);
    }
  }, 30 * 60 * 1000);
  cleanupTimer.unref?.();

  function statusText() {
    const p = publicState();
    if (p.stage === 'egg') return `🥚 ${p.name} est encore dans son œuf (éclosion : ${Math.round(p.progress * 100)}%). Réchauffez-le avec ${cfg().chatActions.pet.command} !`;
    const flags = [p.asleep && '💤 dort', p.sick && '🤒 malade', p.poops && `💩×${p.poops}`].filter(Boolean).join(' · ');
    const next = p.nextStageLabel ? ` — vers ${p.nextStageLabel} : ${Math.round(p.progress * 100)}%` : ' — taille adulte 🌟';
    return `🐾 ${p.name} (${p.stageLabel}) — 🍖 ${p.hunger}% · 💜 ${p.happiness}% · ⚡ ${p.energy}% · 🫧 ${p.hygiene}%${flags ? ' · ' + flags : ''}${next}`;
  }

  // Appelé pour chaque message de chat reçu : petit bonheur passif + commandes.
  // isFollower doit avoir été déterminé par l'appelant (seuls les followers peuvent agir sur la mascotte).
  function handleChatMessage(login, message, isFollower) {
    const t = cfg();
    if (!t.enabled) return;
    const text = message.trim().toLowerCase();

    if (t.statusCommand && text === t.statusCommand) {
      if (Date.now() - lastStatusAt >= 30 * 1000) { lastStatusAt = Date.now(); say(statusText()); }
      return;
    }

    if (s.stage === 'egg') addXp(0.3); // le chat qui parle réchauffe l'œuf
    boost(t.boostChat);
    if (!isFollower) return;

    for (const actionId of ACTION_IDS) {
      const action = t.chatActions[actionId];
      if (!action?.enabled || text !== action.command) continue;
      const cooldownKey = `${actionId}:${login}`;
      const lastUse = actionCooldowns.get(cooldownKey) || 0;
      if (Date.now() - lastUse < action.cooldownSeconds * 1000) break;
      actionCooldowns.set(cooldownKey, Date.now());
      act(actionId, { user: login });
      break;
    }
  }

  function handleTwitchEvent(kind) {
    const t = cfg();
    if (!t.enabled) return;
    const boostByKind = { follow: t.boostFollow, subscribe: t.boostSub, cheer: t.boostCheer, raid: t.boostRaid };
    const amount = boostByKind[kind] || 0;
    addXp(amount); // les alertes font aussi grandir (et éclore l'œuf plus vite)
    boost(amount);
    broadcastReaction(t.eventReactions[kind]);
  }

  function reset() {
    s = newEgg();
    saveNow();
    broadcast({ type: 'tamagotchi-evolve', stage: 'egg', label: STAGES[0].label, reset: true });
    emit();
    return publicState();
  }

  return {
    getMood: wellbeing,
    getState: publicState,
    boost,
    act,
    reset,
    tick,
    broadcastReaction,
    handleChatMessage,
    handleTwitchEvent,
    isLive,
    stop() { clearInterval(tickTimer); clearInterval(cleanupTimer); clearTimeout(saveTimer); if (liveTimer) clearInterval(liveTimer); },
  };
}

module.exports = { createTamagotchiService, STAGES, ACTION_IDS };
