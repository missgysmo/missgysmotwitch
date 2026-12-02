// Récompenses à points de chaîne de la mascotte (nourrir, caresser, jouer, laver, dodo, soigner).
//
// Elles ne sont VISIBLES des viewers (is_enabled sur Twitch) que lorsque la mascotte est activée
// ET affichée à l'écran : une source OBS de l'overlay qui montre la mascotte est à l'antenne
// (OBS prévient la page via obsSourceActiveChanged, voir overlay.js). Le reste du temps, elles
// existent toujours sur Twitch mais sont masquées.
//
// Un échange est validé si la mascotte a pu faire l'action, sinon remboursé (elle dort, c'est un
// œuf, elle n'a plus faim…) — d'où should_redemptions_skip_request_queue: false à la création.

const { ACTION_IDS } = require('./tamagotchiService');

const DEFAULT_TITLES = {
  feed: '🍖 Nourrir {name}',
  pet: '💜 Caresser {name}',
  play: '⭐ Jouer avec {name}',
  wash: '🫧 Laver {name}',
  sleep: '💤 Coucher / réveiller {name}',
  heal: '💊 Soigner {name}',
};
const PROMPTS = {
  feed: '{name} a faim ? Donne-lui à manger ! (remboursé si elle n\'a plus faim ou si elle dort)',
  pet: 'Un câlin pour {name} (ou réchauffe son œuf s\'il n\'a pas encore éclos).',
  play: 'Joue avec {name} ! (remboursé si elle dort, est trop fatiguée ou malade)',
  wash: 'Un bon bain et on ramasse les petits cacas. (remboursé si elle est déjà toute propre)',
  sleep: 'Couche {name} si elle est fatiguée, ou réveille-la. (remboursé si elle n\'est pas fatiguée)',
  heal: 'Soigne {name} quand elle est malade. (remboursé si elle va bien)',
};
const COLORS = { feed: '#E07B24', pet: '#B14CFF', play: '#3F7FD9', wash: '#1AA1A1', sleep: '#3A2373', heal: '#1F9D55' };

function createTamagotchiRewards({
  store, tamagotchi, twitchEvents, follower, CLIENT_ID, CLIENT_SECRET, logError, isMascotOnScreen,
  checkEveryMs = 15 * 1000,
}) {
  let running = false;
  let again = false;
  let lastError = null;
  let debounce = null;

  const fill = (tpl, name) => tpl.split('{name}').join(name);

  // État voulu sur Twitch pour chaque action (null = pas de récompense)
  function desired() {
    const t = store.getSettings().tamagotchi;
    const visible = !!t.enabled && isMascotOnScreen();
    const name = (t.name || 'la mascotte').trim();
    const out = {};
    for (const id of ACTION_IDS) {
      const a = t.rewards?.actions?.[id];
      out[id] = t.rewards?.enabled && a?.enabled
        ? { title: fill(DEFAULT_TITLES[id], name).slice(0, 45), cost: a.cost, isEnabled: visible, prompt: fill(PROMPTS[id], name).slice(0, 200) }
        : null;
    }
    return out;
  }

  async function syncOnce() {
    if (!store.getTokens()) return; // pas encore autorisé : rien à faire
    const want = desired();
    const saved = store.getTamagotchiRewards();
    const needsWork = ACTION_IDS.some((id) => {
      const w = want[id]; const s = saved[id];
      if (!w) return !!s;
      return !s || s.title !== w.title || s.cost !== w.cost || s.isEnabled !== w.isEnabled;
    });
    if (!needsWork) return;

    const broadcasterId = await follower.ensureBroadcasterId();
    if (!broadcasterId) return;
    const base = { clientId: CLIENT_ID, clientSecret: CLIENT_SECRET, broadcasterId };
    const errors = [];

    for (const id of ACTION_IDS) {
      const w = want[id];
      const s = saved[id];
      try {
        if (!w && s) {
          await twitchEvents.deleteCustomReward({ ...base, rewardId: s.rewardId });
          delete saved[id];
        } else if (w && !s) {
          const reward = await twitchEvents.createCustomReward({
            ...base, title: w.title, cost: w.cost,
            extra: { is_enabled: w.isEnabled, prompt: w.prompt, background_color: COLORS[id] },
          });
          saved[id] = { rewardId: reward.id, title: w.title, cost: w.cost, isEnabled: w.isEnabled };
        } else if (w && (s.title !== w.title || s.cost !== w.cost || s.isEnabled !== w.isEnabled)) {
          try {
            await twitchEvents.updateCustomReward({
              ...base, rewardId: s.rewardId,
              fields: { title: w.title, cost: w.cost, is_enabled: w.isEnabled, prompt: w.prompt },
            });
            saved[id] = { ...s, title: w.title, cost: w.cost, isEnabled: w.isEnabled };
          } catch (err) {
            // Supprimée à la main sur Twitch : on la recrée au prochain passage
            if (/ 404 /.test(err.message)) delete saved[id];
            else throw err;
          }
        }
      } catch (err) {
        errors.push(`${id} : ${err.message}`);
      }
      store.setTamagotchiRewards(saved);
    }
    lastError = errors.length ? errors.join(' | ') : null;
    if (lastError) logError?.('tamagotchi-rewards', new Error(lastError));
  }

  // Une seule synchro à la fois ; une demande pendant une synchro en relance une juste après.
  async function sync() {
    if (running) { again = true; return; }
    running = true;
    try {
      do { again = false; await syncOnce(); } while (again);
    } catch (err) {
      lastError = err.message;
      logError?.('tamagotchi-rewards', err);
    } finally {
      running = false;
    }
  }

  // Changement de scène dans OBS : on attend un peu (les changements rapides n'appellent Twitch qu'une fois)
  function scheduleSync(delayMs = 2500) {
    clearTimeout(debounce);
    debounce = setTimeout(sync, delayMs);
    debounce.unref?.();
  }

  // Filet de sécurité : réglages changés depuis le dashboard, nouvelle autorisation Twitch…
  const timer = setInterval(sync, checkEveryMs);
  timer.unref?.();

  async function setStatus(event, status) {
    try {
      await twitchEvents.updateRedemptionStatus({
        clientId: CLIENT_ID, clientSecret: CLIENT_SECRET,
        broadcasterId: event.broadcaster_user_id, rewardId: event.reward.id, redemptionId: event.id, status,
      });
      return true;
    } catch (err) {
      logError?.('tamagotchi-reward-status', err);
      return false;
    }
  }

  async function say(message) {
    const t = store.getSettings().tamagotchi;
    if (!t.chatReplies) return;
    try {
      const broadcasterId = await follower.ensureBroadcasterId();
      await twitchEvents.sendChatMessage({ clientId: CLIENT_ID, clientSecret: CLIENT_SECRET, broadcasterId, message });
    } catch (err) {
      logError?.('tamagotchi-reward-chat', err);
    }
  }

  // Récap : une ligne par viewer (compteurs par action, points dépensés / remboursés)
  function recordStat(event, actionId, ok, refunded) {
    const login = String(event.user_login || event.user_name || '?').toLowerCase();
    const stats = store.getTamagotchiStats();
    const u = stats.users[login] || (stats.users[login] = { name: event.user_name || login, uses: 0, spent: 0, refunded: 0, actions: {}, last: null });
    u.name = event.user_name || u.name;
    u.uses += 1;
    u.actions[actionId] = (u.actions[actionId] || 0) + 1;
    const cost = Number(event.reward?.cost) || 0;
    if (refunded) u.refunded += 1;
    else u.spent += cost;
    if (!ok && !refunded) u.failed = (u.failed || 0) + 1;
    u.last = Date.now();
    store.setTamagotchiStats(stats);
  }

  function stats() {
    const st = store.getTamagotchiStats();
    const users = Object.entries(st.users).map(([login, u]) => ({ login, ...u }))
      .sort((a, b) => b.uses - a.uses || b.spent - a.spent);
    const totals = { uses: 0, spent: 0, refunded: 0, actions: {} };
    for (const u of users) {
      totals.uses += u.uses; totals.spent += u.spent; totals.refunded += u.refunded;
      for (const [a, n] of Object.entries(u.actions)) totals.actions[a] = (totals.actions[a] || 0) + n;
    }
    return { since: st.since, users, totals };
  }

  function resetStats() { store.setTamagotchiStats({ since: Date.now(), users: {} }); }

  // Renvoie true si l'échange concernait une récompense de la mascotte (sinon : pas pour nous).
  async function handleRedemption(event) {
    const saved = store.getTamagotchiRewards();
    const actionId = ACTION_IDS.find((id) => saved[id]?.rewardId === event.reward?.id);
    if (!actionId) return false;
    const pending = event.status === 'unfulfilled';
    const name = event.user_name || event.user_login;
    const t = store.getSettings().tamagotchi;

    let result;
    if (!t.enabled) result = { ok: false, text: 'La mascotte n\'est pas là pour le moment.' };
    else result = tamagotchi.act(actionId, { user: name });

    const refunded = pending && !result.ok ? await setStatus(event, 'CANCELED') : false;
    if (pending && result.ok) await setStatus(event, 'FULFILLED');
    recordStat(event, actionId, result.ok, refunded);
    if (!result.ok) {
      await say(`@${name} ${t.name || 'La mascotte'} : ${result.text}${pending ? ` Tes ${event.reward.cost} points t'ont été remboursés.` : ''}`);
    }
    return true;
  }

  function status() {
    const saved = store.getTamagotchiRewards();
    return {
      onScreen: isMascotOnScreen(),
      created: ACTION_IDS.filter((id) => saved[id]).length,
      visible: ACTION_IDS.filter((id) => saved[id]?.isEnabled).length,
      error: lastError,
    };
  }

  return { sync, scheduleSync, handleRedemption, status, stats, resetStats, stop() { clearInterval(timer); clearTimeout(debounce); } };
}

module.exports = { createTamagotchiRewards, DEFAULT_TITLES };
