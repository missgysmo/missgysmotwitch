// Connexion du Stream Deck (bot du PC) au bot EN LIGNE (ex. Railway) : les boutons « Bot » (sons,
// réactions, mascotte, graffiti, chronos…) sont exécutés là-bas, puisque c'est lui qu'affiche OBS.
// Les boutons OBS, chat et PC restent exécutés sur le PC. Même mot de passe que le dashboard en ligne.

function normalizeUrl(raw) {
  const s = String(raw || '').trim().replace(/\/+$/, '');
  if (!s) return '';
  let u;
  try { u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`); } catch { return null; }
  if (!['http:', 'https:'].includes(u.protocol)) return null;
  return `${u.protocol}//${u.host}${u.pathname.replace(/\/(settings|deck)\/?$/, '').replace(/\/+$/, '')}`;
}

function createRemoteBot({ getConfig, timeoutMs = 8000 }) {
  let cookie = null;
  let cookieFor = '';
  let lastError = null;

  const cfg = () => {
    const c = getConfig() || {};
    return { enabled: !!c.enabled && !!c.url, url: c.url || '', password: c.password || '' };
  };

  async function login(c) {
    const res = await fetch(`${c.url}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: c.password }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (res.status === 401) throw new Error('Mot de passe refusé par le bot en ligne.');
    if (res.status === 429) throw new Error('Trop de tentatives de connexion au bot en ligne, réessaie dans quelques minutes.');
    if (!res.ok) throw new Error(`Bot en ligne : connexion impossible (${res.status}).`);
    const setCookie = res.headers.get('set-cookie') || '';
    const m = setCookie.match(/admin_token=([^;]+)/);
    if (!m) throw new Error('Bot en ligne : pas de session reçue.');
    cookie = `admin_token=${m[1]}`;
    cookieFor = `${c.url}|${c.password}`;
  }

  // Appel authentifié ; se reconnecte une fois si la session a expiré.
  async function call(method, path, body) {
    const c = cfg();
    if (!c.enabled) throw new Error('Bot en ligne non configuré.');
    try {
      if (!cookie || cookieFor !== `${c.url}|${c.password}`) await login(c);
      let res = await send(c, method, path, body);
      if (res.status === 401) { await login(c); res = await send(c, method, path, body); }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Bot en ligne : erreur ${res.status}`);
      lastError = null;
      return data;
    } catch (err) {
      lastError = err.name === 'TimeoutError' ? 'Bot en ligne injoignable (délai dépassé).'
        : err.message === 'fetch failed' ? 'Bot en ligne injoignable — vérifie l\'adresse (et ta connexion internet).'
          : err.message;
      throw new Error(lastError);
    }
  }

  function send(c, method, path, body) {
    return fetch(`${c.url}${path}`, {
      method,
      headers: { Cookie: cookie, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(timeoutMs),
    });
  }

  return {
    isEnabled: () => cfg().enabled,
    status: () => (cfg().enabled ? { enabled: true, url: cfg().url, error: lastError } : { enabled: false }),
    run: (action, extra) => call('POST', '/api/admin/deck/run', { action, extra }),
    states: (actions) => call('POST', '/api/admin/deck/states', { actions }),
    options: () => call('GET', '/api/admin/deck/options'),
    test: async () => { cookie = null; await call('GET', '/api/admin/deck/options'); return true; },
    reset: () => { cookie = null; lastError = null; },
  };
}

module.exports = { createRemoteBot, normalizeUrl };
