const crypto = require('crypto');
const WebSocket = require('ws');

// Client OBS WebSocket v5 (intégré à OBS 28+ : Outils > Paramètres du serveur WebSocket).
// Connexion persistante avec reconnexion automatique, et suivi de l'état utile au Stream Deck
// (scène en cours, micros coupés, sources visibles, stream/enregistrement) via les événements OBS,
// pour que les boutons s'allument sans interroger OBS à chaque rafraîchissement du deck.
//
// Protocole : https://github.com/obsproject/obs-websocket/blob/master/docs/generated/protocol.md
const OP = { HELLO: 0, IDENTIFY: 1, IDENTIFIED: 2, EVENT: 5, REQUEST: 6, REQUEST_RESPONSE: 7 };
// General | Scenes | Inputs | Outputs | SceneItems
const EVENT_SUBSCRIPTIONS = 1 | 4 | 8 | 64 | 128;
const RECONNECT_MS = 5000;
const REQUEST_TIMEOUT_MS = 5000;

const sha256b64 = (s) => crypto.createHash('sha256').update(s).digest('base64');

function createObsClient({ logError = () => {} } = {}) {
  let config = null; // { enabled, host, port, password }
  let ws = null;
  let reconnectTimer = null;
  let requestSeq = 0;
  const pending = new Map(); // requestId -> { resolve, reject, timer }

  const state = {
    status: 'disabled', // disabled | connecting | connected | auth_failed | error
    message: '',
    currentScene: null,
    streaming: false,
    recording: false,
    muted: new Map(), // inputName -> bool
    sceneItems: new Map(), // `${scene}\n${source}` -> { id, enabled }
  };

  function setStatus(status, message = '') {
    state.status = status;
    state.message = message;
  }

  function clearPending(reason) {
    for (const { reject, timer } of pending.values()) {
      clearTimeout(timer);
      reject(new Error(reason));
    }
    pending.clear();
  }

  function scheduleReconnect() {
    clearTimeout(reconnectTimer);
    if (!config?.enabled || state.status === 'auth_failed') return;
    reconnectTimer = setTimeout(connect, RECONNECT_MS);
  }

  function connect() {
    clearTimeout(reconnectTimer);
    if (ws) {
      ws.removeAllListeners();
      ws.on('error', () => {});
      ws.terminate();
      ws = null;
    }
    clearPending('connexion OBS réinitialisée');
    state.muted.clear();
    state.sceneItems.clear();
    if (!config?.enabled) { setStatus('disabled'); return; }

    setStatus('connecting');
    const socket = new WebSocket(`ws://${config.host}:${config.port}`, 'obswebsocket.json', { handshakeTimeout: 5000 });
    ws = socket;

    socket.on('message', (raw) => {
      let msg;
      try { msg = JSON.parse(raw); } catch { return; }
      handleMessage(socket, msg);
    });
    socket.on('error', (err) => {
      if (state.status === 'connecting') setStatus('error', `OBS injoignable (${err.code || err.message}). OBS est-il ouvert, avec le serveur WebSocket activé ?`);
    });
    socket.on('close', (code) => {
      if (ws !== socket) return;
      ws = null;
      clearPending('connexion OBS fermée');
      // 4009 = authentification refusée : inutile de réessayer en boucle avec le même mot de passe.
      if (code === 4009) setStatus('auth_failed', 'Mot de passe OBS WebSocket incorrect.');
      else if (state.status === 'connected') setStatus('error', 'Connexion à OBS perdue, nouvelle tentative…');
      else if (state.status === 'connecting') setStatus('error', state.message || 'OBS a refusé la connexion.');
      scheduleReconnect();
    });
  }

  function handleMessage(socket, msg) {
    const d = msg.d || {};
    if (msg.op === OP.HELLO) {
      const identify = { rpcVersion: 1, eventSubscriptions: EVENT_SUBSCRIPTIONS };
      if (d.authentication) {
        if (!config.password) {
          setStatus('auth_failed', 'OBS demande un mot de passe : renseigne-le dans les réglages du deck.');
          socket.close();
          return;
        }
        const secret = sha256b64(config.password + d.authentication.salt);
        identify.authentication = sha256b64(secret + d.authentication.challenge);
      }
      socket.send(JSON.stringify({ op: OP.IDENTIFY, d: identify }));
    } else if (msg.op === OP.IDENTIFIED) {
      setStatus('connected');
      refreshState().catch((err) => logError('obs-refresh', err));
    } else if (msg.op === OP.REQUEST_RESPONSE) {
      const p = pending.get(d.requestId);
      if (!p) return;
      pending.delete(d.requestId);
      clearTimeout(p.timer);
      if (d.requestStatus?.result) p.resolve(d.responseData || {});
      else p.reject(new Error(d.requestStatus?.comment || `OBS a refusé ${d.requestType} (code ${d.requestStatus?.code})`));
    } else if (msg.op === OP.EVENT) {
      handleEvent(d.eventType, d.eventData || {});
    }
  }

  function handleEvent(type, data) {
    if (type === 'CurrentProgramSceneChanged') state.currentScene = data.sceneName;
    else if (type === 'InputMuteStateChanged') state.muted.set(data.inputName, data.inputMuted);
    else if (type === 'StreamStateChanged') state.streaming = !!data.outputActive;
    else if (type === 'RecordStateChanged') state.recording = !!data.outputActive;
    else if (type === 'SceneItemEnableStateChanged') {
      for (const item of state.sceneItems.values()) {
        if (item.scene === data.sceneName && item.id === data.sceneItemId) item.enabled = data.sceneItemEnabled;
      }
    } else if (type === 'InputNameChanged' || type === 'SceneNameChanged' || type === 'SceneItemCreated' || type === 'SceneItemRemoved') {
      // Noms/ids changés : on oublie le cache, il sera reconstruit à la demande.
      state.muted.clear();
      state.sceneItems.clear();
    } else if (type === 'ExitStarted') {
      setStatus('error', 'OBS a été fermé.');
    }
  }

  function request(requestType, requestData) {
    return new Promise((resolve, reject) => {
      if (!ws || state.status !== 'connected') {
        reject(new Error(state.message || "OBS n'est pas connecté."));
        return;
      }
      const requestId = `deck-${++requestSeq}`;
      const timer = setTimeout(() => {
        pending.delete(requestId);
        reject(new Error(`OBS ne répond pas (${requestType}).`));
      }, REQUEST_TIMEOUT_MS);
      pending.set(requestId, { resolve, reject, timer });
      ws.send(JSON.stringify({ op: OP.REQUEST, d: { requestType, requestId, requestData } }));
    });
  }

  async function refreshState() {
    const [scene, stream, record] = await Promise.all([
      request('GetCurrentProgramScene'),
      request('GetStreamStatus'),
      request('GetRecordStatus'),
    ]);
    state.currentScene = scene.currentProgramSceneName ?? scene.sceneName ?? null;
    state.streaming = !!stream.outputActive;
    state.recording = !!record.outputActive;
  }

  async function getSceneItem(scene, source) {
    const key = `${scene}\n${source}`;
    if (state.sceneItems.has(key)) return state.sceneItems.get(key);
    const { sceneItemId } = await request('GetSceneItemId', { sceneName: scene, sourceName: source });
    const { sceneItemEnabled } = await request('GetSceneItemEnabled', { sceneName: scene, sceneItemId });
    const item = { scene, id: sceneItemId, enabled: sceneItemEnabled };
    state.sceneItems.set(key, item);
    return item;
  }

  async function getMuted(input) {
    if (state.muted.has(input)) return state.muted.get(input);
    const { inputMuted } = await request('GetInputMute', { inputName: input });
    state.muted.set(input, inputMuted);
    return inputMuted;
  }

  return {
    configure(next) {
      config = next;
      if (state.status === 'auth_failed') setStatus('disabled');
      connect();
    },
    getStatus: () => ({
      status: state.status, message: state.message, currentScene: state.currentScene,
      streaming: state.streaming, recording: state.recording,
    }),
    isConnected: () => state.status === 'connected',

    // --- Actions ---
    // Mise à jour immédiate de la scène en cours (sans attendre l'événement OBS) pour que le bouton
    // s'allume dès le rafraîchissement suivant du deck.
    async setScene(scene) {
      await request('SetCurrentProgramScene', { sceneName: scene });
      state.currentScene = scene;
    },
    toggleMute: (input) => request('ToggleInputMute', { inputName: input }),
    async toggleSource(scene, source) {
      const item = await getSceneItem(scene, source);
      await request('SetSceneItemEnabled', { sceneName: scene, sceneItemId: item.id, sceneItemEnabled: !item.enabled });
      item.enabled = !item.enabled;
    },
    toggleStream: () => request('ToggleStream'),
    toggleRecord: () => request('ToggleRecord'),

    // --- État des boutons (allumé/éteint) ; null si inconnu (OBS déconnecté, source introuvable…) ---
    async isMuted(input) {
      if (state.status !== 'connected') return null;
      try { return await getMuted(input); } catch { return null; }
    },
    async isSourceVisible(scene, source) {
      if (state.status !== 'connected') return null;
      try { return (await getSceneItem(scene, source)).enabled; } catch { return null; }
    },

    // --- Listes pour configurer les boutons ---
    async listScenes() {
      const { scenes } = await request('GetSceneList');
      // OBS les renvoie dans l'ordre inverse de son interface.
      return scenes.map((s) => s.sceneName).reverse();
    },
    async listInputs() {
      const { inputs } = await request('GetInputList');
      return inputs.map((i) => i.inputName);
    },
    async listSceneSources(scene) {
      const { sceneItems } = await request('GetSceneItemList', { sceneName: scene });
      return sceneItems.map((i) => i.sourceName);
    },
  };
}

module.exports = { createObsClient };
