const WebSocket = require('ws');
const store = require('./store');

const EVENTSUB_WS_URL = 'wss://eventsub.wss.twitch.tv/ws';
const SCOPES = ['moderator:read:followers', 'channel:read:subscriptions', 'bits:read', 'channel:manage:redemptions', 'clips:edit', 'user:write:chat', 'moderator:manage:shoutouts'];

function getAuthUrl({ clientId, redirectUri, state }) {
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: SCOPES.join(' '),
    state,
    // Toujours afficher l'écran d'accord : sinon Twitch peut renvoyer directement l'ancienne
    // autorisation, sans les permissions ajoutées depuis (écrire dans le chat, shoutout…).
    force_verify: 'true',
  });
  return `https://id.twitch.tv/oauth2/authorize?${params.toString()}`;
}

async function exchangeCode({ clientId, clientSecret, redirectUri, code }) {
  const params = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    code,
    grant_type: 'authorization_code',
    redirect_uri: redirectUri,
  });
  const res = await fetch('https://id.twitch.tv/oauth2/token', { method: 'POST', body: params });
  if (!res.ok) throw new Error(`exchangeCode failed: ${res.status} ${await res.text()}`);
  return res.json();
}

async function refreshAccessToken({ clientId, clientSecret, refreshToken }) {
  const params = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
  });
  const res = await fetch('https://id.twitch.tv/oauth2/token', { method: 'POST', body: params });
  if (!res.ok) throw new Error(`refreshAccessToken failed: ${res.status} ${await res.text()}`);
  return res.json();
}

// Refait la requête avec un token rafraîchi si la première tentative échoue en 401
// (token expiré — Twitch n'indique pas de date d'expiration exploitable côté client).
async function withFreshToken({ clientId, clientSecret }, doFetch) {
  const tokens = store.getTokens();
  if (!tokens) throw new Error('Pas de token Twitch — passe par /auth pour autoriser l\'app.');
  let res = await doFetch(tokens.access_token);
  if (res.status === 401 && tokens.refresh_token) {
    console.log('[twitchEvents] token expiré, rafraîchissement...');
    const refreshed = await refreshAccessToken({ clientId, clientSecret, refreshToken: tokens.refresh_token });
    store.setTokens(refreshed);
    res = await doFetch(refreshed.access_token);
  }
  return res;
}

async function getUserId({ clientId, clientSecret, login }) {
  const res = await withFreshToken({ clientId, clientSecret }, (accessToken) => fetch(
    `https://api.twitch.tv/helix/users?login=${encodeURIComponent(login)}`,
    { headers: { 'Client-Id': clientId, Authorization: `Bearer ${accessToken}` } },
  ));
  if (!res.ok) throw new Error(`getUserId failed: ${res.status} ${await res.text()}`);
  const body = await res.json();
  if (!body.data || !body.data.length) throw new Error(`Utilisateur Twitch introuvable: ${login}`);
  return body.data[0].id;
}

async function checkFollower({ clientId, clientSecret, broadcasterId, userId }) {
  const params = new URLSearchParams({ broadcaster_id: broadcasterId, user_id: userId });
  const res = await withFreshToken({ clientId, clientSecret }, (accessToken) => fetch(
    `https://api.twitch.tv/helix/channels/followers?${params.toString()}`,
    { headers: { 'Client-Id': clientId, Authorization: `Bearer ${accessToken}` } },
  ));
  if (!res.ok) throw new Error(`checkFollower failed: ${res.status} ${await res.text()}`);
  const body = await res.json();
  return (body.total || 0) > 0;
}

// Liste complète des followers actuels (pagination Twitch), pour préremplir la liste
// défilante du dashboard au lieu de partir d'une liste vide qui ne se remplit qu'avec
// les nouveaux follows à venir.
async function getAllFollowers({ clientId, clientSecret, broadcasterId }) {
  const results = [];
  let cursor = null;
  do {
    const params = new URLSearchParams({ broadcaster_id: broadcasterId, first: '100' });
    if (cursor) params.set('after', cursor);
    const res = await withFreshToken({ clientId, clientSecret }, (accessToken) => fetch(
      `https://api.twitch.tv/helix/channels/followers?${params.toString()}`,
      { headers: { 'Client-Id': clientId, Authorization: `Bearer ${accessToken}` } },
    ));
    if (!res.ok) throw new Error(`getAllFollowers failed: ${res.status} ${await res.text()}`);
    const body = await res.json();
    for (const f of body.data || []) {
      results.push({ login: f.user_login, displayName: f.user_name, since: new Date(f.followed_at).getTime() });
    }
    cursor = body.pagination?.cursor || null;
  } while (cursor);
  return results;
}

// Clip natif Twitch (scope clips:edit) : pas besoin d'OBS ni de rien côté PC, Twitch génère le clip
// à partir de son propre buffer vidéo côté serveur. Échoue si la chaîne n'est pas en direct — Twitch
// ne garde pas de buffer vidéo hors live.
async function createClip({ clientId, clientSecret, broadcasterId }) {
  const params = new URLSearchParams({ broadcaster_id: broadcasterId });
  const res = await withFreshToken({ clientId, clientSecret }, (accessToken) => fetch(
    `https://api.twitch.tv/helix/clips?${params.toString()}`,
    { method: 'POST', headers: { 'Client-Id': clientId, Authorization: `Bearer ${accessToken}` } },
  ));
  if (!res.ok) {
    const text = await res.text();
    if (res.status === 404) throw new Error('Impossible de créer un clip : la chaîne doit être en direct.');
    throw new Error(`createClip failed: ${res.status} ${text}`);
  }
  const body = await res.json();
  const clip = body.data?.[0];
  if (!clip) throw new Error('Twitch n\'a renvoyé aucun clip.');
  return { id: clip.id, editUrl: clip.edit_url };
}

// Idem pour les abonnés actuels — nécessite le token du streamer lui-même (scope channel:read:subscriptions).
async function getAllSubscribers({ clientId, clientSecret, broadcasterId }) {
  const results = [];
  let cursor = null;
  do {
    const params = new URLSearchParams({ broadcaster_id: broadcasterId, first: '100' });
    if (cursor) params.set('after', cursor);
    const res = await withFreshToken({ clientId, clientSecret }, (accessToken) => fetch(
      `https://api.twitch.tv/helix/subscriptions?${params.toString()}`,
      { headers: { 'Client-Id': clientId, Authorization: `Bearer ${accessToken}` } },
    ));
    if (!res.ok) throw new Error(`getAllSubscribers failed: ${res.status} ${await res.text()}`);
    const body = await res.json();
    for (const s of body.data || []) {
      results.push({ login: s.user_login, displayName: s.user_name, since: Date.now() });
    }
    cursor = body.pagination?.cursor || null;
  } while (cursor);
  return results;
}

// Juste le pseudo affiché + l'avatar d'un viewer (carte de remerciement, etc.)
async function getUserProfile({ clientId, clientSecret, login }) {
  const res = await withFreshToken({ clientId, clientSecret }, (accessToken) => fetch(
    `https://api.twitch.tv/helix/users?login=${encodeURIComponent(login)}`,
    { headers: { 'Client-Id': clientId, Authorization: `Bearer ${accessToken}` } },
  ));
  if (!res.ok) throw new Error(`getUserProfile failed: ${res.status} ${await res.text()}`);
  const body = await res.json();
  const user = body.data?.[0];
  if (!user) throw new Error(`Utilisateur Twitch introuvable: ${login}`);
  return { login: user.login, displayName: user.display_name, avatar: user.profile_image_url };
}

// Fiche mémoire raid : avatar + dernier jeu/titre du canal qui raid, pour l'afficher sur l'overlay.
async function getChannelInfo({ clientId, clientSecret, login }) {
  const userRes = await withFreshToken({ clientId, clientSecret }, (accessToken) => fetch(
    `https://api.twitch.tv/helix/users?login=${encodeURIComponent(login)}`,
    { headers: { 'Client-Id': clientId, Authorization: `Bearer ${accessToken}` } },
  ));
  if (!userRes.ok) throw new Error(`getChannelInfo (users) failed: ${userRes.status} ${await userRes.text()}`);
  const userBody = await userRes.json();
  const user = userBody.data?.[0];
  if (!user) throw new Error(`Utilisateur Twitch introuvable: ${login}`);

  const channelRes = await withFreshToken({ clientId, clientSecret }, (accessToken) => fetch(
    `https://api.twitch.tv/helix/channels?broadcaster_id=${encodeURIComponent(user.id)}`,
    { headers: { 'Client-Id': clientId, Authorization: `Bearer ${accessToken}` } },
  ));
  if (!channelRes.ok) throw new Error(`getChannelInfo (channels) failed: ${channelRes.status} ${await channelRes.text()}`);
  const channelBody = await channelRes.json();
  const channel = channelBody.data?.[0] || {};

  return {
    id: user.id,
    login: user.login,
    displayName: user.display_name,
    avatar: user.profile_image_url,
    game: channel.game_name || null,
    title: channel.title || null,
  };
}

// Message dans le tchat, envoyé avec le compte du streamer (scope user:write:chat).
async function sendChatMessage({ clientId, clientSecret, broadcasterId, message }) {
  const res = await withFreshToken({ clientId, clientSecret }, (accessToken) => fetch(
    'https://api.twitch.tv/helix/chat/messages',
    {
      method: 'POST',
      headers: { 'Client-Id': clientId, Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ broadcaster_id: broadcasterId, sender_id: broadcasterId, message: message.slice(0, 500) }),
    },
  ));
  if (res.status === 401 || res.status === 403) {
    throw new Error('Permission manquante — repasse par /auth pour réautoriser l\'app.');
  }
  if (!res.ok) throw new Error(`sendChatMessage failed: ${res.status} ${await res.text()}`);
  const body = await res.json();
  const result = body.data?.[0];
  if (result && !result.is_sent) throw new Error(`Message refusé par Twitch : ${result.drop_reason?.message || 'raison inconnue'}`);
}

// Shoutout officiel Twitch (scope moderator:manage:shoutouts). Twitch impose : être en live, un
// shoutout max toutes les 2 minutes, et pas deux fois la même chaîne en moins d'une heure.
async function sendShoutout({ clientId, clientSecret, broadcasterId, targetId }) {
  const params = new URLSearchParams({ from_broadcaster_id: broadcasterId, to_broadcaster_id: targetId, moderator_id: broadcasterId });
  const res = await withFreshToken({ clientId, clientSecret }, (accessToken) => fetch(
    `https://api.twitch.tv/helix/chat/shoutouts?${params.toString()}`,
    { method: 'POST', headers: { 'Client-Id': clientId, Authorization: `Bearer ${accessToken}` } },
  ));
  if (res.ok) return;
  const text = await res.text();
  if (res.status === 401 || res.status === 403) throw new Error('Permission manquante — repasse par /auth pour réautoriser l\'app.');
  if (res.status === 429) throw new Error('Limite Twitch atteinte (1 shoutout toutes les 2 min, et 1 par chaîne par heure).');
  if (res.status === 400 && /live/i.test(text)) throw new Error('Il faut être en direct pour un shoutout officiel.');
  if (res.status === 400 && /yourself|same/i.test(text)) throw new Error('Impossible de se faire un shoutout à soi-même.');
  throw new Error(`sendShoutout failed: ${res.status} ${text}`);
}

// Crée une récompense à points de chaîne (pour débloquer un avatar saisonnier). Nécessite le
// scope channel:manage:redemptions. is_enabled: true par défaut, visible immédiatement dans le chat.
// extra : champs Twitch facultatifs (prompt, background_color, is_enabled…), ajoutés tels quels.
async function createCustomReward({ clientId, clientSecret, broadcasterId, title, cost, extra = {} }) {
  const res = await withFreshToken({ clientId, clientSecret }, (accessToken) => fetch(
    `https://api.twitch.tv/helix/channel_points/custom_rewards?broadcaster_id=${broadcasterId}`,
    {
      method: 'POST',
      headers: { 'Client-Id': clientId, Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      // skip_request_queue: false — l'échange arrive "en attente" et c'est le bot qui le valide
      // (FULFILLED) ou le rembourse (CANCELED) aussitôt, selon que le viewer avait déjà l'avatar.
      // Twitch ne permet de rembourser que les échanges encore en attente.
      body: JSON.stringify({ title, cost, is_enabled: true, should_redemptions_skip_request_queue: false, ...extra }),
    },
  ));
  if (!res.ok) throw new Error(`createCustomReward failed: ${res.status} ${await res.text()}`);
  const body = await res.json();
  return body.data[0];
}

// Modifie une récompense existante (uniquement celles créées par cette app, contrainte Twitch).
async function updateCustomReward({ clientId, clientSecret, broadcasterId, rewardId, fields }) {
  const params = new URLSearchParams({ broadcaster_id: broadcasterId, id: rewardId });
  const res = await withFreshToken({ clientId, clientSecret }, (accessToken) => fetch(
    `https://api.twitch.tv/helix/channel_points/custom_rewards?${params.toString()}`,
    {
      method: 'PATCH',
      headers: { 'Client-Id': clientId, Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(fields),
    },
  ));
  if (!res.ok) throw new Error(`updateCustomReward failed: ${res.status} ${await res.text()}`);
}

async function deleteCustomReward({ clientId, clientSecret, broadcasterId, rewardId }) {
  const res = await withFreshToken({ clientId, clientSecret }, (accessToken) => fetch(
    `https://api.twitch.tv/helix/channel_points/custom_rewards?broadcaster_id=${broadcasterId}&id=${rewardId}`,
    { method: 'DELETE', headers: { 'Client-Id': clientId, Authorization: `Bearer ${accessToken}` } },
  ));
  // 404 = déjà supprimée côté Twitch (ex: streamer l'a retirée à la main) : pas une vraie erreur ici.
  if (!res.ok && res.status !== 404) throw new Error(`deleteCustomReward failed: ${res.status} ${await res.text()}`);
}

// FULFILLED = points définitivement consommés, CANCELED = rembourse automatiquement le viewer.
async function updateRedemptionStatus({ clientId, clientSecret, broadcasterId, rewardId, redemptionId, status }) {
  const params = new URLSearchParams({ id: redemptionId, broadcaster_id: broadcasterId, reward_id: rewardId });
  const res = await withFreshToken({ clientId, clientSecret }, (accessToken) => fetch(
    `https://api.twitch.tv/helix/channel_points/custom_rewards/redemptions?${params.toString()}`,
    {
      method: 'PATCH',
      headers: { 'Client-Id': clientId, Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    },
  ));
  if (!res.ok) throw new Error(`updateRedemptionStatus failed: ${res.status} ${await res.text()}`);
}

async function subscribe({ clientId, clientSecret, type, version, condition, sessionId }) {
  const res = await withFreshToken({ clientId, clientSecret }, (accessToken) => fetch(
    'https://api.twitch.tv/helix/eventsub/subscriptions',
    {
      method: 'POST',
      headers: {
        'Client-Id': clientId,
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        type,
        version,
        condition,
        transport: { method: 'websocket', session_id: sessionId },
      }),
    },
  ));
  if (!res.ok) {
    const message = `échec abonnement ${type}: ${res.status} ${await res.text()}`;
    console.error(`[twitchEvents] ${message}`);
    // Chargé ici (et pas en haut du fichier) pour éviter une dépendance circulaire au démarrage.
    require('./lib/logger').logError('eventsub-abonnement', new Error(message));
  }
}

// Connecte le websocket EventSub et s'abonne aux events follow/sub/cheer/raid.
// onEvent(type, event) est appelé à chaque notification.
async function connectEventSub({ clientId, clientSecret, broadcasterId, onEvent, onStatusChange }) {
  if (!store.getTokens()) throw new Error('Pas de token Twitch — passe par /auth pour autoriser l\'app.');

  // Le socket actif : sert à ignorer les events "close" d'un socket déjà remplacé
  // (cas de session_reconnect), pour ne jamais programmer deux reconnexions en parallèle.
  let activeWs = null;

  function attachHandlers(ws, { isReconnect }) {
    ws.on('message', async (raw) => {
      const msg = JSON.parse(raw.toString());
      const type = msg.metadata?.message_type;

      if (type === 'session_welcome') {
        const sessionId = msg.payload.session.id;
        if (!isReconnect) {
          // Sur une reconnexion (session_reconnect), Twitch transfère automatiquement les
          // abonnements existants vers la nouvelle session : pas besoin de se réabonner.
          console.log('[twitchEvents] EventSub connecté, abonnement aux events...');
          const condition = { broadcaster_user_id: broadcasterId };
          const moderatorCondition = { broadcaster_user_id: broadcasterId, moderator_user_id: broadcasterId };

          await subscribe({ clientId, clientSecret, type: 'channel.follow', version: '2', condition: moderatorCondition, sessionId });
          await subscribe({ clientId, clientSecret, type: 'channel.subscribe', version: '1', condition, sessionId });
          // Re-subs : Twitch ne les envoie pas dans channel.subscribe (nouveaux subs et subs offerts
          // seulement), mais dans channel.subscription.message quand le viewer partage son re-sub dans le tchat.
          await subscribe({ clientId, clientSecret, type: 'channel.subscription.message', version: '1', condition, sessionId });
          await subscribe({ clientId, clientSecret, type: 'channel.cheer', version: '1', condition, sessionId });
          await subscribe({ clientId, clientSecret, type: 'channel.raid', version: '1', condition: { to_broadcaster_user_id: broadcasterId }, sessionId });
          await subscribe({ clientId, clientSecret, type: 'channel.channel_points_custom_reward_redemption.add', version: '1', condition, sessionId });
        } else {
          console.log('[twitchEvents] reconnecté à EventSub (abonnements conservés)');
        }
        if (onStatusChange) onStatusChange(true);
      }

      if (type === 'notification') {
        const subType = msg.payload.subscription.type;
        onEvent(subType, msg.payload.event);
      }

      if (type === 'session_reconnect') {
        const reconnectUrl = msg.payload.session.reconnect_url;
        const newWs = new WebSocket(reconnectUrl);
        attachHandlers(newWs, { isReconnect: true });
        const staleWs = ws;
        activeWs = newWs;
        // Le socket qu'on remplace ne doit plus déclencher sa propre reconnexion en se fermant.
        staleWs.removeAllListeners('close');
        staleWs.close();
      }
    });

    ws.on('close', () => {
      if (ws !== activeWs) return; // socket déjà remplacé, rien à faire
      console.log('[twitchEvents] connexion EventSub fermée, nouvelle tentative dans 5s...');
      if (onStatusChange) onStatusChange(false);
      setTimeout(connectSocket, 5000);
    });

    ws.on('error', (err) => {
      console.error('[twitchEvents] erreur websocket EventSub:', err.message);
    });
  }

  function connectSocket() {
    const ws = new WebSocket(EVENTSUB_WS_URL);
    activeWs = ws;
    attachHandlers(ws, { isReconnect: false });
  }

  connectSocket();
}

// Stream en cours de la chaîne (null si hors ligne)
async function getStream({ clientId, clientSecret, broadcasterId }) {
  const res = await withFreshToken({ clientId, clientSecret }, (accessToken) => fetch(
    `https://api.twitch.tv/helix/streams?user_id=${encodeURIComponent(broadcasterId)}`,
    { headers: { 'Client-Id': clientId, Authorization: `Bearer ${accessToken}` } },
  ));
  if (!res.ok) throw new Error(`getStream failed: ${res.status} ${await res.text()}`);
  const body = await res.json();
  return body.data?.[0] || null;
}

// Permissions demandées mais absentes du jeton enregistré (ex. autorisation faite avant leur ajout).
function missingScopes(tokens) {
  const granted = new Set(Array.isArray(tokens?.scope) ? tokens.scope : String(tokens?.scope || '').split(' '));
  return SCOPES.filter((s) => !granted.has(s));
}

module.exports = {
  SCOPES, missingScopes,
  getStream,
  getAuthUrl, exchangeCode, refreshAccessToken, getUserId, checkFollower, getChannelInfo, getUserProfile,
  getAllFollowers, getAllSubscribers, connectEventSub, createCustomReward, updateCustomReward, deleteCustomReward, updateRedemptionStatus, createClip,
  sendChatMessage, sendShoutout,
};
