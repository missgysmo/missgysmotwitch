const form = document.getElementById('form');
const statusEl = document.getElementById('status');
const zoneBox = document.getElementById('zone-box');
const corridorLine = document.getElementById('corridor-line');
const zonePreviewEl = document.querySelector('.zone-preview');
const settingsLayoutEl = document.getElementById('settings-layout');
const previewMarkersEl = document.getElementById('preview-markers');

const fields = {
  avatarSize: { el: document.getElementById('avatarSize'), out: document.getElementById('avatarSize-out'), fmt: (v) => `${v}px` },
  transitionSeconds: { el: document.getElementById('transitionSeconds'), out: document.getElementById('transitionSeconds-out'), fmt: (v) => `${v}s` },
  moveIntervalMs: { el: document.getElementById('moveIntervalMs'), out: document.getElementById('moveIntervalMs-out'), fmt: (v) => `${(v / 1000).toFixed(1)}s` },
  moveVarianceMs: { el: document.getElementById('moveVarianceMs'), out: document.getElementById('moveVarianceMs-out'), fmt: (v) => `±${(v / 1000).toFixed(1)}s` },
  zoneTop: { el: document.getElementById('zoneTop'), out: document.getElementById('zoneTop-out'), fmt: (v) => `${v}%` },
  zoneBottom: { el: document.getElementById('zoneBottom'), out: document.getElementById('zoneBottom-out'), fmt: (v) => `${v}%` },
  zoneLeft: { el: document.getElementById('zoneLeft'), out: document.getElementById('zoneLeft-out'), fmt: (v) => `${v}%` },
  zoneRight: { el: document.getElementById('zoneRight'), out: document.getElementById('zoneRight-out'), fmt: (v) => `${v}%` },
  inactivityMinutes: { el: document.getElementById('inactivityMinutes'), out: document.getElementById('inactivityMinutes-out'), fmt: (v) => `${v} min` },
  nameFontSize: { el: document.getElementById('nameFontSize'), out: document.getElementById('nameFontSize-out'), fmt: (v) => `${v}px` },
  corridorPosition: { el: document.getElementById('corridorPosition'), out: document.getElementById('corridorPosition-out'), fmt: (v) => `${v}%` },
  ownerSize: { el: document.getElementById('ownerSize'), out: document.getElementById('ownerSize-out'), fmt: (v) => `${v}px` },
};

const ownerNameColorEl = document.getElementById('ownerNameColor');
const coHostsListEl = document.getElementById('cohosts-list');

const graffitiFields = {
  enabled: document.getElementById('graffiti-enabled'),
  cols: document.getElementById('graffiti-cols'),
  cooldown: document.getElementById('graffiti-cooldown'),
  posX: document.getElementById('graffiti-posx'),
  posXOut: document.getElementById('graffiti-posx-out'),
  posY: document.getElementById('graffiti-posy'),
  posYOut: document.getElementById('graffiti-posy-out'),
  width: document.getElementById('graffiti-width'),
  widthOut: document.getElementById('graffiti-width-out'),
  height: document.getElementById('graffiti-height'),
  heightOut: document.getElementById('graffiti-height-out'),
};

const chatOverlayFields = {
  enabled: document.getElementById('chat-enabled'),
  maxMessages: document.getElementById('chat-maxmessages'),
  fontSize: document.getElementById('chat-fontsize'),
  fontSizeOut: document.getElementById('chat-fontsize-out'),
  textColor: document.getElementById('chat-textcolor'),
  colorMode: document.getElementById('chat-colormode'),
  style: document.getElementById('chat-style'),
  rotation: document.getElementById('chat-rotation'),
  rotationOut: document.getElementById('chat-rotation-out'),
  bgColor: document.getElementById('chat-bgcolor'),
  bgOpacity: document.getElementById('chat-bgopacity'),
  bgOpacityOut: document.getElementById('chat-bgopacity-out'),
  fadeSeconds: document.getElementById('chat-fadeseconds'),
  posX: document.getElementById('chat-posx'),
  posXOut: document.getElementById('chat-posx-out'),
  posY: document.getElementById('chat-posy'),
  posYOut: document.getElementById('chat-posy-out'),
  width: document.getElementById('chat-width'),
  widthOut: document.getElementById('chat-width-out'),
  height: document.getElementById('chat-height'),
  heightOut: document.getElementById('chat-height-out'),
};

const activityFeedFields = {
  enabled: document.getElementById('activity-enabled'),
  speed: document.getElementById('activity-speed'),
  fontSize: document.getElementById('activity-fontsize'),
  fontSizeOut: document.getElementById('activity-fontsize-out'),
  textColor: document.getElementById('activity-textcolor'),
  bgColor: document.getElementById('activity-bgcolor'),
  bgOpacity: document.getElementById('activity-bgopacity'),
  bgOpacityOut: document.getElementById('activity-bgopacity-out'),
  posX: document.getElementById('activity-posx'),
  posXOut: document.getElementById('activity-posx-out'),
  posY: document.getElementById('activity-posy'),
  posYOut: document.getElementById('activity-posy-out'),
  width: document.getElementById('activity-width'),
  widthOut: document.getElementById('activity-width-out'),
  height: document.getElementById('activity-height'),
  heightOut: document.getElementById('activity-height-out'),
};

const followListFields = {
  enabled: document.getElementById('followlist-enabled'),
  mode: document.getElementById('followlist-mode'),
  speed: document.getElementById('followlist-speed'),
  fontSize: document.getElementById('followlist-fontsize'),
  fontSizeOut: document.getElementById('followlist-fontsize-out'),
  textColor: document.getElementById('followlist-textcolor'),
  bgColor: document.getElementById('followlist-bgcolor'),
  bgOpacity: document.getElementById('followlist-bgopacity'),
  bgOpacityOut: document.getElementById('followlist-bgopacity-out'),
  posX: document.getElementById('followlist-posx'),
  posXOut: document.getElementById('followlist-posx-out'),
  posY: document.getElementById('followlist-posy'),
  posYOut: document.getElementById('followlist-posy-out'),
  width: document.getElementById('followlist-width'),
  widthOut: document.getElementById('followlist-width-out'),
  height: document.getElementById('followlist-height'),
  heightOut: document.getElementById('followlist-height-out'),
};

const tamagotchiFields = {
  enabled: document.getElementById('tamagotchi-enabled'),
  name: document.getElementById('tamagotchi-name'),
  showName: document.getElementById('tamagotchi-showname'),
  needsSpeed: document.getElementById('tamagotchi-needsspeed'),
  growthSpeed: document.getElementById('tamagotchi-growthspeed'),
  onlyWhenLive: document.getElementById('tamagotchi-onlywhenlive'),
  rewardsEnabled: document.getElementById('tama-rewards-enabled'),
  chatReplies: document.getElementById('tamagotchi-chatreplies'),
  statusCommand: document.getElementById('tamagotchi-statuscommand'),
  species: document.getElementById('tamagotchi-species'),
  size: document.getElementById('tamagotchi-size'),
  sizeOut: document.getElementById('tamagotchi-size-out'),
  showBar: document.getElementById('tamagotchi-showbar'),
  decay: document.getElementById('tamagotchi-decay'),
  boostChat: document.getElementById('tamagotchi-boostchat'),
  boostFollow: document.getElementById('tamagotchi-boostfollow'),
  boostSub: document.getElementById('tamagotchi-boostsub'),
  boostCheer: document.getElementById('tamagotchi-boostcheer'),
  boostRaid: document.getElementById('tamagotchi-boostraid'),
  posX: document.getElementById('tamagotchi-posx'),
  posXOut: document.getElementById('tamagotchi-posx-out'),
  posY: document.getElementById('tamagotchi-posy'),
  posYOut: document.getElementById('tamagotchi-posy-out'),
  walkRadius: document.getElementById('tamagotchi-walkradius'),
  walkRadiusOut: document.getElementById('tamagotchi-walkradius-out'),
};

// /api/species ne renvoie que les avatars activés (et gratuits). Rechargé à chaque activation/
// désactivation dans le catalogue. Si l'avatar actuellement choisi pour le Tamagotchi vient d'être
// désactivé, on le garde dans la liste (marqué) pour ne pas changer son espèce en silence au
// prochain enregistrement.
async function loadTamagotchiSpeciesOptions() {
  const res = await fetch('/api/species');
  const list = await res.json();
  const select = tamagotchiFields.species;
  const current = select.value;
  const currentLabel = select.selectedOptions[0]?.textContent.replace(/ \(désactivé\)$/, '');
  let html = '<option value="mascot">🐾 Mascotte officielle</option>' +
    list.map((s) => `<option value="${s.id}">${escapeHtmlPanel(s.label)}</option>`).join('');
  if (current && current !== 'mascot' && !list.some((s) => s.id === current)) {
    html += `<option value="${escapeHtmlPanel(current)}">${escapeHtmlPanel(currentLabel || current)} (désactivé)</option>`;
  }
  select.innerHTML = html;
  if (current) select.value = current;
  for (const st of TAMAGOTCHI_STAGE_IDS) {
    const el = document.getElementById(`tamagotchi-stage-${st}`);
    if (!el) continue;
    const cur = el.value;
    el.innerHTML = '<option value="">✨ Par défaut</option>' +
      '<optgroup label="Images de Moka">' +
      '<option value="moka-egg">🥚 Œuf dans son nid</option>' +
      '<option value="moka-baby">🐣 Chaton dans sa coquille</option>' +
      '<option value="moka-child">🍃 Chaton à la cape de feuilles</option>' +
      '<option value="mascot">🐾 Chaton à capuche</option>' +
      '<option value="moka-adult">🌟 Chat-druide</option>' +
      '<option value="snow-egg">❄️ Œuf de neige (dessiné)</option>' +
      '</optgroup><optgroup label="Avatars du catalogue">' +
      list.map((s) => `<option value="${s.id}">${escapeHtmlPanel(s.label)}</option>`).join('') +
      '</optgroup>';
    if (cur && ![...el.options].some((o) => o.value === cur)) el.insertAdjacentHTML('beforeend', `<option value="${escapeHtmlPanel(cur)}">${escapeHtmlPanel(cur)} (désactivé)</option>`);
    el.value = cur;
  }
}
const TAMAGOTCHI_STAGE_IDS = ['egg', 'baby', 'child', 'teen', 'adult'];

const TAMAGOTCHI_REACTION_OPTIONS = [
  ['none', 'Aucune'],
  ['awaken', '✨ Se dresse, yeux brillants + feuilles'],
  ['pulse', 'Sursaut'],
  ['jump', 'Saut'],
  ['shake', 'Tremble'],
  ['spin', 'Tourne sur lui-même'],
  ['bounce', 'Rebondit'],
];
const reactionOptionsHtml = TAMAGOTCHI_REACTION_OPTIONS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');

const tamagotchiTestRowEl = document.getElementById('tamagotchi-test-row');
if (tamagotchiTestRowEl) {
  tamagotchiTestRowEl.innerHTML = TAMAGOTCHI_REACTION_OPTIONS
    .filter(([v]) => v !== 'none')
    .map(([v, l]) => `<button type="button" class="tamagotchi-test-btn" data-reaction="${v}">${l}</button>`)
    .join('');
  tamagotchiTestRowEl.addEventListener('click', async (e) => {
    const btn = e.target.closest('.tamagotchi-test-btn');
    if (!btn) return;
    await fetch(`/api/admin/test-tamagotchi-reaction/${btn.dataset.reaction}`, { method: 'POST' });
  });
}
const EVENT_TYPES_FOR_TAMAGOTCHI = ['follow', 'subscribe', 'cheer', 'raid'];
const tamagotchiEventReactionFields = {};
for (const type of EVENT_TYPES_FOR_TAMAGOTCHI) {
  const el = document.getElementById(`tamagotchi-reaction-${type}`);
  if (el) el.innerHTML = reactionOptionsHtml;
  tamagotchiEventReactionFields[type] = el;
}

const TAMAGOTCHI_ACTION_IDS = ['pet', 'feed', 'play', 'wash', 'sleep', 'heal'];
const tamagotchiActionFields = {};
for (const id of TAMAGOTCHI_ACTION_IDS) {
  const reactionEl = document.getElementById(`tamagotchi-action-${id}-reaction`);
  if (reactionEl) reactionEl.innerHTML = reactionOptionsHtml;
  tamagotchiActionFields[id] = {
    enabled: document.getElementById(`tamagotchi-action-${id}-enabled`),
    command: document.getElementById(`tamagotchi-action-${id}-command`),
    boost: document.getElementById(`tamagotchi-action-${id}-boost`),
    cooldown: document.getElementById(`tamagotchi-action-${id}-cooldown`),
    reaction: reactionEl,
  };
}

// ---------- État en direct de la mascotte + boutons pour s'en occuper ----------
const tamaLiveEls = {
  title: document.getElementById('tama-live-title'),
  flags: document.getElementById('tama-live-flags'),
  bars: document.getElementById('tama-live-bars'),
  msg: document.getElementById('tama-live-msg'),
};
function renderTamaLive(st) {
  if (!st || !tamaLiveEls.title) return;
  tamaLiveEls.title.textContent = `${st.stage === 'egg' ? '🥚' : '🐾'} ${st.name} — ${st.stageLabel}`;
  const flags = [st.asleep && '💤 dort', st.sick && '🤒 malade', st.poops && '💩'.repeat(st.poops)].filter(Boolean);
  if (st.paused) flags.unshift('⏸️ en pause (pas en live)');
  tamaLiveEls.flags.textContent = flags.length ? ' · ' + flags.join(' · ') : '';
  const bar = (label, v) => `<div class="tama-live-bar"><span>${label}</span><span class="tama-live-track ${v < 25 ? 'low' : v < 55 ? 'mid' : ''}"><i style="width:${v}%"></i></span><span>${v}%</span></div>`;
  const growth = bar(st.nextStageLabel ? `🌱 Vers « ${st.nextStageLabel} »` : '🌟 Adulte', Math.round(st.progress * 100));
  tamaLiveEls.bars.innerHTML = st.stage === 'egg'
    ? growth
    : bar('🍖 Faim comblée', st.hunger) + bar('💜 Bonheur', st.happiness) + bar('⚡ Énergie', st.energy) + bar('🫧 Propreté', st.hygiene) + growth;
}
async function refreshTamaLive() {
  try {
    const res = await fetch('/api/admin/tamagotchi');
    if (!res.ok) return;
    const data = await res.json();
    renderTamaLive(data.state);
    const r = data.rewards;
    const el = document.getElementById('tama-rewards-status');
    if (el && r) {
      el.textContent = !tamagotchiFields.rewardsEnabled.checked
        ? 'Points de chaîne désactivés.'
        : `${r.created} récompense(s) sur Twitch — ${r.visible ? `👁️ ${r.visible} visible(s) par les viewers` : '🙈 masquées'} — mascotte ${r.onScreen ? 'à l\'antenne dans OBS ✅' : 'pas à l\'antenne'}${r.error ? ` — ⚠️ ${r.error}` : ''}`;
    }
  } catch { /* bot injoignable : on réessaiera */ }
}
document.getElementById('tama-live-actions')?.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-tama-act]');
  if (!btn) return;
  if (!tamagotchiFields.enabled.checked) { tamaLiveEls.msg.textContent = "Active d'abord la mascotte (et enregistre)."; return; }
  const res = await fetch(`/api/admin/tamagotchi/action/${btn.dataset.tamaAct}`, { method: 'POST' });
  const data = await res.json().catch(() => ({}));
  tamaLiveEls.msg.textContent = data.text || data.error || '';
  if (data.state) renderTamaLive(data.state);
});
document.getElementById('tama-reset')?.addEventListener('click', async () => {
  if (!confirm("Recommencer depuis un nouvel œuf ? Ta mascotte actuelle (son âge et ses jauges) sera perdue.")) return;
  const res = await fetch('/api/admin/tamagotchi/reset', { method: 'POST' });
  const data = await res.json().catch(() => ({}));
  if (data.state) renderTamaLive(data.state);
  tamaLiveEls.msg.textContent = '🥚 Nouvel œuf !';
});
// ---------- Récap des points de chaîne de la mascotte ----------
const TAMA_ACTION_ICONS = { feed: '🍖', pet: '💜', play: '⭐', wash: '🫧', sleep: '💤', heal: '💊' };
async function refreshTamaStats() {
  const el = document.getElementById('tama-stats');
  if (!el) return;
  try {
    const res = await fetch('/api/admin/tamagotchi/stats');
    if (!res.ok) return;
    const { since, users, totals } = await res.json();
    if (!users.length) {
      el.innerHTML = '<p class="hint">Personne n\'a encore utilisé ses points pour la mascotte.</p>';
      return;
    }
    const actionCells = (a) => Object.keys(TAMA_ACTION_ICONS).map((k) => `<td class="num">${a[k] || ''}</td>`).join('');
    const sinceTxt = since ? new Date(since).toLocaleDateString('fr-FR') : '';
    el.innerHTML = `
      <div class="tama-stats-totals">
        <span><b>${totals.uses}</b> échange(s)</span>
        <span><b>${totals.spent.toLocaleString('fr-FR')}</b> points dépensés</span>
        <span><b>${totals.refunded}</b> remboursé(s)</span>
        <span><b>${users.length}</b> viewer(s)</span>
        ${sinceTxt ? `<span class="hint">depuis le ${sinceTxt}</span>` : ''}
      </div>
      <div class="tama-stats-scroll"><table class="tama-stats-table">
        <thead><tr><th>#</th><th>Viewer</th><th class="num">Total</th>${Object.values(TAMA_ACTION_ICONS).map((i) => `<th class="num">${i}</th>`).join('')}<th class="num">Points</th><th class="num">Remb.</th><th>Dernière fois</th></tr></thead>
        <tbody>${users.map((u, i) => `<tr>
          <td>${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}</td>
          <td>${escapeHtmlPanel(u.name || u.login)}</td>
          <td class="num"><b>${u.uses}</b></td>${actionCells(u.actions)}
          <td class="num">${u.spent.toLocaleString('fr-FR')}</td>
          <td class="num">${u.refunded || ''}</td>
          <td>${u.last ? new Date(u.last).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : ''}</td>
        </tr>`).join('')}</tbody>
        <tfoot><tr><td></td><td>Total</td><td class="num"><b>${totals.uses}</b></td>${actionCells(totals.actions)}<td class="num">${totals.spent.toLocaleString('fr-FR')}</td><td class="num">${totals.refunded || ''}</td><td></td></tr></tfoot>
      </table></div>`;
  } catch { /* bot injoignable : on réessaiera */ }
}
document.getElementById('tama-stats-reset')?.addEventListener('click', async () => {
  if (!confirm('Remettre le récap des points de chaîne à zéro ?')) return;
  await fetch('/api/admin/tamagotchi/stats/reset', { method: 'POST' });
  refreshTamaStats();
});

let tamaStatsTick = 0;
setInterval(() => {
  if (document.querySelector('[data-nav-panel="tamagotchi"]')?.hidden) return;
  refreshTamaLive();
  if (tamaStatsTick++ % 5 === 0) refreshTamaStats(); // toutes les 15 s
}, 3000);
refreshTamaStats();
refreshTamaLive();

const SOCIAL_PLATFORM_KEYS = ['twitter', 'discord', 'instagram', 'tiktok', 'youtube'];
const socialLinkFields = {};
for (const key of SOCIAL_PLATFORM_KEYS) {
  socialLinkFields[key] = {
    enabled: document.getElementById(`social-enable-${key}`),
    link: document.getElementById(`social-link-${key}`),
  };
}

const chatSoundFields = {
  enabled: document.getElementById('chatsound-enabled'),
  cooldown: document.getElementById('chatsound-cooldown'),
  soundFile: document.getElementById('chatsound-sound-file'),
  soundStatus: document.getElementById('chatsound-sound-status'),
  soundRemove: document.getElementById('chatsound-sound-remove'),
};

function updateChatSoundStatus(sound) {
  chatSoundFields.soundStatus.textContent = sound ? `Son actuel : ${sound.replace(/^[a-zA-Z]+-\d+/, 'fichier')}` : 'Aucun son';
  chatSoundFields.soundRemove.hidden = !sound;
}

chatSoundFields.soundFile.addEventListener('change', async () => {
  const file = chatSoundFields.soundFile.files[0];
  if (!file) return;
  chatSoundFields.soundStatus.textContent = 'Envoi...';
  const formData = new FormData();
  formData.append('sound', file);
  try {
    const res = await fetch('/api/admin/sound/chatSound', { method: 'POST', body: formData });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || 'échec');
    updateChatSoundStatus(body.sound);
  } catch (err) {
    chatSoundFields.soundStatus.textContent = `Échec de l'envoi : ${err.message}`;
    console.error(err);
  } finally {
    chatSoundFields.soundFile.value = '';
  }
});

chatSoundFields.soundRemove.addEventListener('click', async () => {
  await fetch('/api/admin/sound/chatSound', { method: 'DELETE' });
  updateChatSoundStatus(null);
});

const soCardFields = {
  duration: document.getElementById('socard-duration'),
  fontSize: document.getElementById('socard-fontsize'),
  fontSizeOut: document.getElementById('socard-fontsize-out'),
  textColor: document.getElementById('socard-textcolor'),
  bgColor: document.getElementById('socard-bgcolor'),
  bgOpacity: document.getElementById('socard-bgopacity'),
  bgOpacityOut: document.getElementById('socard-bgopacity-out'),
  posX: document.getElementById('socard-posx'),
  posXOut: document.getElementById('socard-posx-out'),
  posY: document.getElementById('socard-posy'),
  posYOut: document.getElementById('socard-posy-out'),
};

const raidCardFields = {
  enabled: document.getElementById('raidcard-enabled'),
  duration: document.getElementById('raidcard-duration'),
  fontSize: document.getElementById('raidcard-fontsize'),
  fontSizeOut: document.getElementById('raidcard-fontsize-out'),
  textColor: document.getElementById('raidcard-textcolor'),
  bgColor: document.getElementById('raidcard-bgcolor'),
  bgOpacity: document.getElementById('raidcard-bgopacity'),
  bgOpacityOut: document.getElementById('raidcard-bgopacity-out'),
  posX: document.getElementById('raidcard-posx'),
  posXOut: document.getElementById('raidcard-posx-out'),
  posY: document.getElementById('raidcard-posy'),
  posYOut: document.getElementById('raidcard-posy-out'),
};

const nowPlayingFields = {
  enabled: document.getElementById('nowplaying-enabled'),
  showArt: document.getElementById('nowplaying-showart'),
  fontSize: document.getElementById('nowplaying-fontsize'),
  fontSizeOut: document.getElementById('nowplaying-fontsize-out'),
  textColor: document.getElementById('nowplaying-textcolor'),
  bgColor: document.getElementById('nowplaying-bgcolor'),
  bgOpacity: document.getElementById('nowplaying-bgopacity'),
  bgOpacityOut: document.getElementById('nowplaying-bgopacity-out'),
  posX: document.getElementById('nowplaying-posx'),
  posXOut: document.getElementById('nowplaying-posx-out'),
  posY: document.getElementById('nowplaying-posy'),
  posYOut: document.getElementById('nowplaying-posy-out'),
  width: document.getElementById('nowplaying-width'),
  widthOut: document.getElementById('nowplaying-width-out'),
  height: document.getElementById('nowplaying-height'),
  heightOut: document.getElementById('nowplaying-height-out'),
};

const cmdListFields = {
  enabled: document.getElementById('cmdlist-enabled'),
  title: document.getElementById('cmdlist-title'),
  textColor: document.getElementById('cmdlist-textcolor'),
  bgColor: document.getElementById('cmdlist-bgcolor'),
  bgOpacity: document.getElementById('cmdlist-bgopacity'),
  bgOpacityOut: document.getElementById('cmdlist-bgopacity-out'),
  fontFamily: document.getElementById('cmdlist-fontfamily'),
  fontSize: document.getElementById('cmdlist-fontsize'),
  fontSizeOut: document.getElementById('cmdlist-fontsize-out'),
  orientation: document.getElementById('cmdlist-orientation'),
  rotation: document.getElementById('cmdlist-rotation'),
  rotationOut: document.getElementById('cmdlist-rotation-out'),
  speed: document.getElementById('cmdlist-speed'),
  posX: document.getElementById('cmdlist-posx'),
  posXOut: document.getElementById('cmdlist-posx-out'),
  posY: document.getElementById('cmdlist-posy'),
  posYOut: document.getElementById('cmdlist-posy-out'),
  width: document.getElementById('cmdlist-width'),
  widthOut: document.getElementById('cmdlist-width-out'),
  height: document.getElementById('cmdlist-height'),
  heightOut: document.getElementById('cmdlist-height-out'),
};

const donationTotalFields = {
  enabled: document.getElementById('donationtotal-enabled'),
  text: document.getElementById('donationtotal-text'),
  currency: document.getElementById('donationtotal-currency'),
  color: document.getElementById('donationtotal-color'),
  fontFamily: document.getElementById('donationtotal-fontfamily'),
  size: document.getElementById('donationtotal-size'),
  sizeOut: document.getElementById('donationtotal-size-out'),
  posX: document.getElementById('donationtotal-posx'),
  posXOut: document.getElementById('donationtotal-posx-out'),
  posY: document.getElementById('donationtotal-posy'),
  posYOut: document.getElementById('donationtotal-posy-out'),
};

const ccPlayerFields = {
  normalize: document.getElementById('cc-normalize'),
  posX: document.getElementById('cc-player-posx'),
  posXOut: document.getElementById('cc-player-posx-out'),
  posY: document.getElementById('cc-player-posy'),
  posYOut: document.getElementById('cc-player-posy-out'),
  width: document.getElementById('cc-player-width'),
  widthOut: document.getElementById('cc-player-width-out'),
  height: document.getElementById('cc-player-height'),
  heightOut: document.getElementById('cc-player-height-out'),
};

async function loadSpotifyStatus() {
  const statusEl = document.getElementById('nowplaying-status');
  if (!statusEl) return;
  try {
    const res = await fetch('/api/admin/spotify-status');
    const data = await res.json();
    if (!data.configured) {
      statusEl.innerHTML = 'Spotify n\'est pas configuré côté serveur (SPOTIFY_CLIENT_ID/SECRET manquants).';
    } else if (data.connected) {
      statusEl.innerHTML = '🟢 Spotify connecté <a href="/auth/spotify">Se reconnecter</a>';
    } else {
      statusEl.innerHTML = '⚪ Spotify non connecté <a href="/auth/spotify">Se connecter à Spotify</a>';
    }
  } catch {
    statusEl.textContent = 'Impossible de vérifier le statut Spotify.';
  }
}
loadSpotifyStatus();

document.getElementById('socard-test-btn')?.addEventListener('click', async () => {
  await fetch('/api/admin/test-shoutout-card', { method: 'POST' });
});

document.getElementById('raidcard-test-btn')?.addEventListener('click', async () => {
  await fetch('/api/admin/test-raid-card', { method: 'POST' });
});

document.getElementById('followlist-resync-btn')?.addEventListener('click', async () => {
  const btn = document.getElementById('followlist-resync-btn');
  const statusEl = document.getElementById('followlist-resync-status');
  btn.disabled = true;
  statusEl.hidden = false;
  statusEl.textContent = 'Synchronisation en cours...';
  try {
    const res = await fetch('/api/admin/people/resync', { method: 'POST' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Erreur');
    statusEl.textContent = `Terminé : ${data.followers} follower(s), ${data.subs} sub(s) importés.`;
    loadPeopleManualList();
  } catch (err) {
    statusEl.textContent = `Échec : ${err.message}`;
  } finally {
    btn.disabled = false;
  }
});

async function loadStreamlabsStatus() {
  const el = document.getElementById('streamlabs-status');
  if (!el) return;
  try {
    const res = await fetch('/api/admin/streamlabs/status');
    const data = await res.json();
    if (data.connected) el.textContent = 'Statut : ✅ connecté';
    else if (data.hasToken) el.textContent = 'Statut : ⚠️ token enregistré mais pas connecté (vérifie le token)';
    else el.textContent = 'Statut : ❌ pas de token enregistré';
  } catch {
    el.textContent = 'Statut : erreur de chargement';
  }
}

document.getElementById('streamlabs-connect-btn')?.addEventListener('click', async () => {
  const statusMsgEl = document.getElementById('streamlabs-status-msg');
  const token = document.getElementById('streamlabs-token').value.trim();
  statusMsgEl.hidden = false;
  if (!token) { statusMsgEl.textContent = 'Colle ton token avant de te connecter.'; return; }
  statusMsgEl.textContent = 'Connexion...';
  try {
    const res = await fetch('/api/admin/streamlabs/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    });
    if (!res.ok) throw new Error((await res.json()).error || 'échec');
    document.getElementById('streamlabs-token').value = '';
    statusMsgEl.textContent = 'Token enregistré.';
    setTimeout(loadStreamlabsStatus, 1000);
  } catch (err) {
    statusMsgEl.textContent = `Échec : ${err.message}`;
  }
});

document.getElementById('streamlabs-disconnect-btn')?.addEventListener('click', async () => {
  if (!confirm('Déconnecter Streamlabs ?')) return;
  await fetch('/api/admin/streamlabs/token', { method: 'DELETE' });
  loadStreamlabsStatus();
});

loadStreamlabsStatus();

document.getElementById('clip-test-btn')?.addEventListener('click', async () => {
  const btn = document.getElementById('clip-test-btn');
  const statusEl = document.getElementById('clip-test-status');
  btn.disabled = true;
  statusEl.hidden = false;
  statusEl.textContent = 'Création du clip...';
  try {
    const res = await fetch('/api/admin/clip', { method: 'POST' });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || 'échec');
    statusEl.textContent = 'Clip créé !';
  } catch (err) {
    statusEl.textContent = `Échec : ${err.message}`;
  } finally {
    btn.disabled = false;
  }
});

document.getElementById('so-test-btn')?.addEventListener('click', async () => {
  const btn = document.getElementById('so-test-btn');
  const statusEl = document.getElementById('so-test-status');
  const login = document.getElementById('so-test-login').value.trim();
  statusEl.hidden = false;
  if (!login) { statusEl.textContent = 'Écris un pseudo Twitch.'; return; }
  btn.disabled = true;
  statusEl.textContent = 'Shoutout en cours...';
  try {
    const res = await fetch('/api/admin/shoutout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ login }),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || 'échec');
    statusEl.textContent = `${body.target} — tchat : ${body.chat} · officiel : ${body.official} · fiche : ${body.card}`;
  } catch (err) {
    statusEl.textContent = `Échec : ${err.message}`;
  } finally {
    btn.disabled = false;
  }
});

async function loadDonationTotal() {
  const el = document.getElementById('donationtotal-current');
  if (!el) return;
  try {
    const res = await fetch('/api/admin/donation-total');
    const data = await res.json();
    el.textContent = `Total actuel : ${data.total}`;
  } catch {
    el.textContent = 'Total actuel : erreur de chargement';
  }
}
loadDonationTotal();

document.getElementById('donationtotal-set-btn')?.addEventListener('click', async () => {
  const value = document.getElementById('donationtotal-manual-value').value;
  if (value === '') return;
  await fetch('/api/admin/donation-total', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ total: Number(value) }),
  });
  document.getElementById('donationtotal-manual-value').value = '';
  loadDonationTotal();
});

document.getElementById('donationtotal-reset-btn')?.addEventListener('click', async () => {
  if (!confirm('Remettre le total des dons à zéro ?')) return;
  await fetch('/api/admin/donation-total', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ total: 0 }),
  });
  loadDonationTotal();
});

const PEOPLE_KIND_LABELS = { followers: '💜 Follower', subs: '⭐ Sub', cheers: '💎 Bits', raids: '🚀 Raid' };

// Les subs sont affichés à part, regroupés par ancienneté ("7 mois", "2 mois"…, du plus fidèle au
// plus récent) ; les autres entrées (follows, bits, raids) suivent, de la plus récente à la plus ancienne.
const subMonths = (p) => parseInt(p.extra, 10) || 0;

function peopleCard(p) {
  return `
    <div class="cc-card" data-kind="${p.kind}" data-login="${escapeHtmlPanel(p.login)}">
      <div class="cc-card-head">
        <span class="cc-card-title">${PEOPLE_KIND_LABELS[p.kind]}</span>
        <span class="cc-card-command">${escapeHtmlPanel(p.displayName)}${p.extra ? ` (${escapeHtmlPanel(String(p.extra))})` : ''}</span>
        <span class="hint">${p.since ? new Date(p.since).toLocaleDateString('fr-FR') : ''}</span>
        <div class="cc-card-actions">
          <button type="button" class="people-manual-remove-btn">Supprimer</button>
        </div>
      </div>
    </div>`;
}

function renderPeopleManualList(people) {
  const el = document.getElementById('people-manual-list');
  if (!el) return;
  const countsHtml = `
    <p class="hint">💜 <strong>${(people.followers || []).length}</strong> followers · ⭐ <strong>${(people.subs || []).length}</strong> subs</p>
  `;

  const subs = (people.subs || []).map((p) => ({ kind: 'subs', ...p }))
    .sort((a, b) => subMonths(b) - subMonths(a) || (b.since || 0) - (a.since || 0));
  const groups = new Map(); // nombre de mois -> subs
  for (const p of subs) {
    const m = subMonths(p);
    if (!groups.has(m)) groups.set(m, []);
    groups.get(m).push(p);
  }
  const subsHtml = subs.length
    ? `<h4 class="people-group-title">⭐ Subs (${subs.length})</h4>` + [...groups].map(([m, list]) => `
        <div class="people-subgroup-title">${m ? `${m} mois` : 'Durée inconnue (nouveaux subs ou synchro Twitch)'} · ${list.length}</div>
        ${list.map(peopleCard).join('')}`).join('')
    : '';

  const others = [];
  for (const kind of Object.keys(PEOPLE_KIND_LABELS)) {
    if (kind === 'subs') continue;
    for (const p of people[kind] || []) others.push({ kind, ...p });
  }
  others.sort((a, b) => (b.since || 0) - (a.since || 0));
  const othersHtml = others.length
    ? `<h4 class="people-group-title">Followers, bits et raids (${others.length})</h4>${others.map(peopleCard).join('')}`
    : '';

  if (!subs.length && !others.length) {
    el.innerHTML = `${countsHtml}<p class="hint">Aucune entrée.</p>`;
    return;
  }
  el.innerHTML = countsHtml + subsHtml + othersHtml;
}

async function loadPeopleManualList() {
  const res = await fetch('/api/admin/people');
  if (!res.ok) return;
  renderPeopleManualList(await res.json());
}

async function loadTwitchAuthStatus() {
  const el = document.getElementById('twitch-auth-status');
  if (!el) return;
  const res = await fetch('/api/admin/twitch-auth-status');
  if (!res.ok) return;
  const { connected, missingScopes = [] } = await res.json();
  const SCOPE_LABELS = { 'user:write:chat': 'écrire dans le chat', 'moderator:manage:shoutouts': 'shoutout', 'clips:edit': 'clips', 'channel:manage:redemptions': 'points de chaîne' };
  if (connected && missingScopes.length) {
    el.innerHTML = `🟠 Compte Twitch connecté, mais il manque des autorisations (${missingScopes.map((s) => SCOPE_LABELS[s] || s).join(', ')}) <a href="/auth">Réautoriser</a>`;
    return;
  }
  el.innerHTML = connected
    ? '🟢 Compte Twitch connecté <a href="/auth">Se reconnecter</a>'
    : '⚪ Compte Twitch non connecté — nécessaire pour les followers/subs/unfollows <a href="/auth">Se connecter à Twitch</a>';
}

function renderUnfollowsList(list) {
  const el = document.getElementById('unfollows-list');
  if (!el) return;
  if (!list.length) {
    el.innerHTML = '<p class="hint">Aucun unfollow détecté pour l\'instant.</p>';
    return;
  }
  el.innerHTML = list.map((u) => `
    <div class="cc-card">
      <div class="cc-card-head">
        <span class="cc-card-title">💔 ${escapeHtmlPanel(u.displayName || u.login)}</span>
        <span class="cc-card-command">${new Date(u.detectedAt).toLocaleString('fr-FR')}</span>
      </div>
    </div>
  `).join('');
}

async function loadUnfollowsList() {
  const res = await fetch('/api/admin/unfollows');
  if (!res.ok) return;
  renderUnfollowsList(await res.json());
}

document.getElementById('unfollows-refresh-btn')?.addEventListener('click', loadUnfollowsList);

function updatePeopleManualExtraVisibility() {
  const kind = document.getElementById('people-manual-kind').value;
  const needsExtra = kind === 'cheers' || kind === 'raids' || kind === 'subs';
  const label = document.getElementById('people-manual-extra-label');
  label.style.display = needsExtra ? '' : 'none';
  label.firstChild.textContent = kind === 'subs'
    ? 'Mois de sub (re-sub, facultatif) '
    : 'Montant (bits ou nombre de viewers du raid) ';
}
document.getElementById('people-manual-kind')?.addEventListener('change', updatePeopleManualExtraVisibility);
updatePeopleManualExtraVisibility();

document.getElementById('people-manual-add-btn')?.addEventListener('click', async () => {
  const statusEl = document.getElementById('people-manual-status');
  const kind = document.getElementById('people-manual-kind').value;
  const login = document.getElementById('people-manual-login').value;
  const extra = document.getElementById('people-manual-extra').value;
  statusEl.hidden = false;
  statusEl.textContent = 'Ajout...';
  try {
    const res = await fetch('/api/admin/people/manual', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, login, displayName: login, extra }),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || 'échec');
    statusEl.textContent = 'Ajouté.';
    document.getElementById('people-manual-login').value = '';
    document.getElementById('people-manual-extra').value = '';
    renderPeopleManualList(body.people);
  } catch (err) {
    statusEl.textContent = `Échec : ${err.message}`;
  }
});

document.getElementById('people-manual-list')?.addEventListener('click', async (e) => {
  if (!e.target.classList.contains('people-manual-remove-btn')) return;
  const card = e.target.closest('.cc-card');
  if (!card || !confirm('Supprimer cette entrée ?')) return;
  const res = await fetch(`/api/admin/people/${card.dataset.kind}/${encodeURIComponent(card.dataset.login)}`, { method: 'DELETE' });
  if (res.ok) renderPeopleManualList((await res.json()).people);
});

document.getElementById('titles-generate-btn')?.addEventListener('click', async () => {
  const game = document.getElementById('titles-game').value;
  const keywords = document.getElementById('titles-keywords').value;
  const mood = document.getElementById('titles-mood').value;
  const btn = document.getElementById('titles-generate-btn');
  btn.disabled = true;
  try {
    const res = await fetch('/api/admin/title-ideas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ game, keywords, mood }),
    });
    if (!res.ok) throw new Error(await res.text());
    const { titles, tags } = await res.json();
    const listEl = document.getElementById('titles-list');
    listEl.innerHTML = titles.map((t) => `<li><span>${escapeHtmlPanel(t)}</span><button type="button" class="titles-copy-btn" data-text="${escapeHtmlPanel(t)}">Copier</button></li>`).join('');
    document.getElementById('titles-tags').innerHTML = tags.map((t) => `<span>#${escapeHtmlPanel(t)}</span>`).join('');
    document.getElementById('titles-results').hidden = false;
    listEl.querySelectorAll('.titles-copy-btn').forEach((copyBtn) => {
      copyBtn.addEventListener('click', () => {
        navigator.clipboard?.writeText(copyBtn.dataset.text);
        copyBtn.textContent = 'Copié !';
        setTimeout(() => { copyBtn.textContent = 'Copier'; }, 1500);
      });
    });
  } catch (err) {
    console.error(err);
  } finally {
    btn.disabled = false;
  }
});

function escapeHtmlPanel(str) {
  return str.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const SOCIAL_PLATFORM_LABELS = { twitter: 'Twitter / X', discord: 'Discord', instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube' };

document.getElementById('social-generate-btn')?.addEventListener('click', async () => {
  const game = document.getElementById('social-game').value;
  const message = document.getElementById('social-message').value;
  const mood = document.getElementById('social-mood').value;
  const moment = document.getElementById('social-moment').value;
  const btn = document.getElementById('social-generate-btn');
  btn.disabled = true;
  try {
    const res = await fetch('/api/admin/social-posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ game, message, mood, moment }),
    });
    if (!res.ok) throw new Error(await res.text());
    const posts = await res.json();
    const resultsEl = document.getElementById('social-results');
    const platforms = Object.keys(posts);
    document.getElementById('social-none-hint').hidden = platforms.length > 0;
    resultsEl.hidden = platforms.length === 0;
    resultsEl.innerHTML = platforms.map((platform) => `
      <h3>${SOCIAL_PLATFORM_LABELS[platform] || platform}</h3>
      <div class="social-post-block"><pre>${escapeHtmlPanel(posts[platform])}</pre><button type="button" class="social-copy-btn">Copier</button></div>
    `).join('');
  } catch (err) {
    console.error(err);
  } finally {
    btn.disabled = false;
  }
});

document.getElementById('social-results')?.addEventListener('click', (e) => {
  const btn = e.target.closest('.social-copy-btn');
  if (!btn) return;
  const text = btn.previousElementSibling?.textContent || '';
  navigator.clipboard?.writeText(text);
  btn.textContent = 'Copié !';
  setTimeout(() => { btn.textContent = 'Copier'; }, 1500);
});

const THANKYOU_STYLES = {
  follow: { colors: ['#ff5ecb', '#7b2ff7'], title: 'Merci pour le follow !', emoji: '💜' },
  subscribe: { colors: ['#ffd633', '#ff9147'], title: 'Merci pour le sub !', emoji: '⭐' },
  cheer: { colors: ['#18dcff', '#0a6ebd'], title: 'Merci pour les bits !', emoji: '💎' },
  raid: { colors: ['#ff9f43', '#ff4757'], title: 'Merci pour le raid !', emoji: '🚀' },
  custom: { colors: ['#2ed573', '#18dcff'], title: 'Merci !', emoji: '💫' },
};

function drawThankYouCard(canvas, { displayName, avatar, type, message }) {
  const ctx = canvas.getContext('2d');
  const style = THANKYOU_STYLES[type] || THANKYOU_STYLES.custom;
  const w = canvas.width;
  const h = canvas.height;

  const gradient = ctx.createLinearGradient(0, 0, w, h);
  gradient.addColorStop(0, style.colors[0]);
  gradient.addColorStop(1, style.colors[1]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  const finishText = () => {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.shadowColor = 'rgba(0,0,0,.35)';
    ctx.shadowBlur = 8;
    ctx.fillText(`${style.emoji} ${style.title}`, w / 2, 300);
    ctx.font = '600 30px system-ui, sans-serif';
    ctx.fillText(displayName, w / 2, 345);
    if (message) {
      ctx.font = '20px system-ui, sans-serif';
      ctx.fillText(message, w / 2, 385);
    }
    ctx.shadowBlur = 0;
  };

  if (avatar) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const r = 90;
      ctx.save();
      ctx.beginPath();
      ctx.arc(w / 2, 150, r, 0, Math.PI * 2);
      ctx.closePath();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.clip();
      ctx.drawImage(img, w / 2 - r, 150 - r, r * 2, r * 2);
      ctx.restore();
      finishText();
    };
    img.onerror = finishText;
    img.src = avatar;
  } else {
    finishText();
  }
}

document.getElementById('thankyou-generate-btn')?.addEventListener('click', async () => {
  const login = document.getElementById('thankyou-login').value.trim();
  const type = document.getElementById('thankyou-type').value;
  const message = document.getElementById('thankyou-message').value.trim();
  const errorEl = document.getElementById('thankyou-error');
  const wrapEl = document.getElementById('thankyou-preview-wrap');
  errorEl.hidden = true;
  wrapEl.hidden = true;
  if (!login) return;
  const btn = document.getElementById('thankyou-generate-btn');
  btn.disabled = true;
  try {
    const res = await fetch(`/api/admin/thank-you-card/${encodeURIComponent(login)}`);
    if (!res.ok) throw new Error((await res.json()).error || 'Erreur');
    const profile = await res.json();
    const canvas = document.getElementById('thankyou-canvas');
    drawThankYouCard(canvas, { displayName: profile.displayName, avatar: profile.avatar, type, message });
    wrapEl.hidden = false;
  } catch (err) {
    errorEl.textContent = err.message || 'Impossible de générer la carte.';
    errorEl.hidden = false;
  } finally {
    btn.disabled = false;
  }
});

function formatUptime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h}h${String(m).padStart(2, '0')}` : `${m} min`;
}

function formatAgo(ts) {
  if (!ts) return 'jamais';
  const seconds = Math.floor((Date.now() - ts) / 1000);
  if (seconds < 60) return `il y a ${seconds}s`;
  if (seconds < 3600) return `il y a ${Math.floor(seconds / 60)} min`;
  return `il y a ${Math.floor(seconds / 3600)}h`;
}

async function loadHealth() {
  const res = await fetch('/api/admin/health');
  if (!res.ok) return;
  const h = await res.json();
  const statusEl = document.getElementById('health-status');
  statusEl.innerHTML = `
    <div class="health-badge"><span class="health-dot ${h.chat.connected ? 'ok' : 'bad'}"></span>Chat Twitch : ${h.chat.connected ? 'connecté' : 'déconnecté'} (dernier message ${formatAgo(h.chat.lastMessageAt)})</div>
    <div class="health-badge"><span class="health-dot ${h.eventSub.connected ? 'ok' : 'bad'}"></span>Events (follow/sub/cheer/raid) : ${h.eventSub.connected ? 'connecté' : 'déconnecté'}</div>
    <div class="health-badge"><span class="health-dot ok"></span>${h.overlayClients} overlay(s) connecté(s)</div>
    <div class="health-badge"><span class="health-dot ok"></span>En ligne depuis ${formatUptime(h.uptimeSeconds)}</div>
  `;
  const errorsEl = document.getElementById('health-errors');
  errorsEl.innerHTML = h.recentErrors.length
    ? h.recentErrors.map((line) => `<div class="health-error-line">${escapeHtmlPanel(line)}</div>`).join('')
    : '<p class="hint">Aucune erreur récente.</p>';
}

document.getElementById('health-refresh-btn')?.addEventListener('click', loadHealth);

document.getElementById('health-clear-btn')?.addEventListener('click', async () => {
  await fetch('/api/admin/debug-log', { method: 'DELETE' });
  loadHealth();
});

const OBS_MODULES = [
  { id: 'avatars', label: '🐾 Avatars des viewers' },
  { id: 'alerts', label: '🎉 Alertes (follow/sub/cheer/raid)' },
  { id: 'donation', label: '🎁 Alerte + total des dons' },
  { id: 'chat', label: '💬 Chat sur l\'overlay' },
  { id: 'chatsound', label: '🔔 Alerte sonore du tchat' },
  { id: 'canvas', label: '🎨 Graffiti collectif' },
  { id: 'timers', label: '⏱️ Chronomètres' },
  { id: 'activity', label: '📣 Activité récente' },
  { id: 'people', label: '📜 Liste followers/subs' },
  { id: 'tamagotchi', label: '🐾 Mascotte' },
  { id: 'raidcard', label: '🎴 Fiche raid' },
  { id: 'shoutout', label: '📣 Fiche shoutout' },
  { id: 'nowplaying', label: '🎵 Musique en cours' },
  { id: 'customcommands', label: '🎬 Commandes de tchat (vidéo)' },
  { id: 'commandslist', label: '📋 Liste des commandes' },
  { id: 'lastevents', label: '📌 Derniers événements' },
  { id: 'messages', label: '📰 Messages personnalisés' },
];

// Mis à jour par renderMessageBoards (chargement des réglages + chaque modif de zone) pour que le
// générateur liste toujours les zones existantes. Les coches déjà faites sont conservées.
let refreshObsBoardChecks = () => {};

function initObsLinkGenerator() {
  const checksEl = document.getElementById('obslinks-checks');
  const urlEl = document.getElementById('obslinks-generated-url');
  const boardsWrapEl = document.getElementById('obslinks-boards');
  const boardsChecksEl = document.getElementById('obslinks-boards-checks');
  if (!checksEl || !urlEl) return;

  refreshObsBoardChecks = (boards) => {
    if (!boardsChecksEl) return;
    const previous = new Map([...boardsChecksEl.querySelectorAll('.obslinks-board-check')].map((c) => [c.value, c.checked]));
    boardsChecksEl.innerHTML = boards.length
      ? boards.map((b) => `
        <label class="obslinks-check-item">
          <input type="checkbox" class="obslinks-board-check" value="${escapeHtmlPanel(b.id)}" ${previous.get(b.id) ?? true ? 'checked' : ''} />
          ${escapeHtmlPanel(b.label)}${b.enabled ? '' : ' <span class="hint">(désactivée)</span>'}
        </label>`).join('')
      : '<p class="hint">Aucune zone de messages pour le moment.</p>';
    updateUrl();
  };

  checksEl.innerHTML = OBS_MODULES.map(({ id, label }) => `
    <label class="obslinks-check-item">
      <input type="checkbox" class="obslinks-module-check" value="${id}" />
      ${label}
    </label>
  `).join('');

  function updateUrl() {
    const checked = [...checksEl.querySelectorAll('.obslinks-module-check:checked')].map((c) => c.value);
    // Le paramètre "modules" est toujours présent : vide (?modules=) signifie "aucun module actif",
    // absent voudrait dire "tout activé" (compatibilité avec les anciens liens sans ce paramètre).
    let url = `${location.origin}/overlay/?modules=${checked.join(',')}`;
    const messagesOn = checked.includes('messages');
    if (boardsWrapEl) boardsWrapEl.hidden = !messagesOn;
    // "boards" seulement si une partie des zones est décochée : tout coché = pas de filtre, donc
    // les zones créées plus tard apparaîtront aussi sur ce lien.
    const boardChecks = boardsChecksEl ? [...boardsChecksEl.querySelectorAll('.obslinks-board-check')] : [];
    if (messagesOn && boardChecks.some((c) => !c.checked)) {
      url += `&boards=${boardChecks.filter((c) => c.checked).map((c) => c.value).join(',')}`;
    }
    urlEl.textContent = url;
  }

  checksEl.addEventListener('change', updateUrl);
  boardsChecksEl?.addEventListener('change', updateUrl);

  document.getElementById('obslinks-select-all')?.addEventListener('click', () => {
    checksEl.querySelectorAll('.obslinks-module-check').forEach((c) => { c.checked = true; });
    updateUrl();
  });
  document.getElementById('obslinks-select-none')?.addEventListener('click', () => {
    checksEl.querySelectorAll('.obslinks-module-check').forEach((c) => { c.checked = false; });
    updateUrl();
  });
  document.getElementById('obslinks-copy-btn')?.addEventListener('click', (e) => {
    navigator.clipboard?.writeText(urlEl.textContent);
    const btn = e.currentTarget;
    btn.textContent = 'Copié !';
    setTimeout(() => { btn.textContent = 'Copier'; }, 1500);
  });

  updateUrl();
}
initObsLinkGenerator();

// --- Stream Deck : ouverture en fenêtre + adresses à ouvrir sur le téléphone (même Wi-Fi) ---
document.getElementById('deck-open-window')?.addEventListener('click', () => {
  window.open('/deck/', 'streamdeck', 'width=520,height=760');
});
document.querySelector('.nav-tab-btn[data-tab="streamdeck"]')?.addEventListener('click', async () => {
  const listEl = document.getElementById('deck-lan-urls');
  try {
    const res = await fetch('/api/admin/deck');
    const { lanUrls, online } = await res.json();
    if (online) {
      document.getElementById('deck-lan-hint').textContent = "Version en ligne : ouvre cette adresse depuis n'importe où (Wi-Fi ou 4G), puis « Ajouter à l'écran d'accueil ». Le mot de passe est celui de ce dashboard en ligne.";
      document.getElementById('deck-lan-tip').textContent = "Ici, les boutons OBS et raccourcis PC ne marchent pas (la version en ligne ne peut pas atteindre ton PC). Pour tout piloter, utilise le deck du bot de ton PC, avec l'option « 🌐 Bot en ligne » dans ses réglages.";
    }
    listEl.innerHTML = lanUrls.length
      ? lanUrls.map((u) => `<li><code>${escapeHtmlPanel(u)}</code></li>`).join('')
      : '<li>Aucune adresse réseau trouvée : ce PC est-il connecté au Wi-Fi / à la box ?</li>';
  } catch {
    listEl.innerHTML = '<li>Impossible de récupérer les adresses.</li>';
  }
});

let viewerNotesCache = {};
let viewerNoteEditingLogin = null;

async function loadViewerNotes() {
  const res = await fetch('/api/admin/viewer-notes');
  viewerNotesCache = await res.json();
  renderViewerNotes();
}

function renderViewerNotes() {
  const query = document.getElementById('viewernotes-search').value.trim().toLowerCase();
  const listEl = document.getElementById('viewernotes-list');
  const entries = Object.values(viewerNotesCache)
    .filter((n) => !query || n.login.includes(query) || (n.tags || []).some((t) => t.toLowerCase().includes(query)))
    .sort((a, b) => b.updatedAt - a.updatedAt);
  if (!entries.length) {
    listEl.innerHTML = '<p class="hint">Aucune note pour le moment.</p>';
    return;
  }
  listEl.innerHTML = entries.map((n) => `
    <div class="viewernote-card" data-login="${escapeHtmlPanel(n.login)}">
      <div class="viewernote-card-head">
        <span class="viewernote-card-name">${escapeHtmlPanel(n.login)}</span>
        <div class="viewernote-card-actions">
          <button type="button" class="viewernote-edit-btn">Modifier</button>
          <button type="button" class="viewernote-delete-btn">Supprimer</button>
        </div>
      </div>
      <div class="viewernote-card-tags">${(n.tags || []).map((t) => `<span>${escapeHtmlPanel(t)}</span>`).join('')}</div>
      <div class="viewernote-card-text">${escapeHtmlPanel(n.note || '')}</div>
    </div>
  `).join('');
}

document.getElementById('viewernotes-search')?.addEventListener('input', renderViewerNotes);

document.getElementById('viewernotes-list')?.addEventListener('click', async (e) => {
  const card = e.target.closest('.viewernote-card');
  if (!card) return;
  const login = card.dataset.login;
  if (e.target.classList.contains('viewernote-edit-btn')) {
    const n = viewerNotesCache[login];
    document.getElementById('viewernote-login').value = n.login;
    document.getElementById('viewernote-tags').value = (n.tags || []).join(', ');
    document.getElementById('viewernote-text').value = n.note || '';
    viewerNoteEditingLogin = login;
    document.getElementById('viewernote-cancel-btn').hidden = false;
  } else if (e.target.classList.contains('viewernote-delete-btn')) {
    if (!confirm(`Supprimer la note pour ${login} ?`)) return;
    await fetch(`/api/admin/viewer-notes/${encodeURIComponent(login)}`, { method: 'DELETE' });
    delete viewerNotesCache[login];
    renderViewerNotes();
  }
});

document.getElementById('viewernote-cancel-btn')?.addEventListener('click', () => {
  viewerNoteEditingLogin = null;
  document.getElementById('viewernote-login').value = '';
  document.getElementById('viewernote-tags').value = '';
  document.getElementById('viewernote-text').value = '';
  document.getElementById('viewernote-cancel-btn').hidden = true;
});

document.getElementById('viewernote-save-btn')?.addEventListener('click', async () => {
  const loginInput = document.getElementById('viewernote-login');
  const login = (viewerNoteEditingLogin || loginInput.value.trim()).toLowerCase();
  if (!login) return;
  const tags = document.getElementById('viewernote-tags').value.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 10);
  const note = document.getElementById('viewernote-text').value;
  const res = await fetch(`/api/admin/viewer-notes/${encodeURIComponent(login)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ note, tags }),
  });
  if (res.ok) {
    const saved = await res.json();
    viewerNotesCache[saved.login] = saved;
    renderViewerNotes();
    document.getElementById('viewernote-cancel-btn').click();
  }
});

document.getElementById('thankyou-download-btn')?.addEventListener('click', () => {
  const canvas = document.getElementById('thankyou-canvas');
  try {
    const link = document.createElement('a');
    link.download = 'merci.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  } catch {
    alert("Impossible d'exporter l'image (restriction du navigateur sur l'avatar). Fais une capture d'écran à la place.");
  }
});

const EVENT_TYPES = ['follow', 'subscribe', 'cheer', 'raid', 'donation'];
const eventFields = {};
for (const type of EVENT_TYPES) {
  eventFields[type] = {
    enabled: document.getElementById(`evt-${type}-enabled`),
    showText: document.getElementById(`evt-${type}-showtext`),
    text: document.getElementById(`evt-${type}-text`),
    color: document.getElementById(`evt-${type}-color`),
    fontFamily: document.getElementById(`evt-${type}-fontfamily`),
    size: document.getElementById(`evt-${type}-size`),
    sizeOut: document.getElementById(`evt-${type}-size-out`),
    reaction: document.getElementById(`evt-${type}-reaction`),
    posX: document.getElementById(`evt-${type}-posx`),
    posXOut: document.getElementById(`evt-${type}-posx-out`),
    posY: document.getElementById(`evt-${type}-posy`),
    posYOut: document.getElementById(`evt-${type}-posy-out`),
    rotation: document.getElementById(`evt-${type}-rotation`),
    rotationOut: document.getElementById(`evt-${type}-rotation-out`),
    textAnim: document.getElementById(`evt-${type}-textanim`),
    imageAnim: document.getElementById(`evt-${type}-imageanim`),
    imageSize: document.getElementById(`evt-${type}-imagesize`),
    imageSizeOut: document.getElementById(`evt-${type}-imagesize-out`),
    duration: document.getElementById(`evt-${type}-duration`),
    durationOut: document.getElementById(`evt-${type}-duration-out`),
    showBg: document.getElementById(`evt-${type}-showbg`),
    soundFile: document.getElementById(`evt-${type}-sound-file`),
    soundsList: document.getElementById(`evt-${type}-sounds-list`),
    soundsStatus: document.getElementById(`evt-${type}-sounds-status`),
  };
}

// Populé une seule fois depuis le <template> commun (évite de dupliquer 8 options x4 dans le HTML).
document.querySelectorAll('.lastevent-fontfamily-select').forEach((select) => {
  select.innerHTML = document.getElementById('lastevent-fontfamily-options').innerHTML;
});

const lastEventFields = {};
for (const type of EVENT_TYPES) {
  lastEventFields[type] = {
    enabled: document.getElementById(`last-${type}-enabled`),
    text: document.getElementById(`last-${type}-text`),
    color: document.getElementById(`last-${type}-color`),
    fontFamily: document.getElementById(`last-${type}-fontfamily`),
    size: document.getElementById(`last-${type}-size`),
    sizeOut: document.getElementById(`last-${type}-size-out`),
    posX: document.getElementById(`last-${type}-posx`),
    posXOut: document.getElementById(`last-${type}-posx-out`),
    posY: document.getElementById(`last-${type}-posy`),
    posYOut: document.getElementById(`last-${type}-posy-out`),
    rotation: document.getElementById(`last-${type}-rotation`),
    rotationOut: document.getElementById(`last-${type}-rotation-out`),
    tilt: document.getElementById(`last-${type}-tilt`),
    tiltOut: document.getElementById(`last-${type}-tilt-out`),
    turn: document.getElementById(`last-${type}-turn`),
    turnOut: document.getElementById(`last-${type}-turn-out`),
  };
  for (const k of ['rotation', 'tilt', 'turn']) {
    lastEventFields[type][k].addEventListener('input', () => {
      lastEventFields[type][`${k}Out`].textContent = `${lastEventFields[type][k].value}°`;
    });
  }
  lastEventFields[type].size.addEventListener('input', () => {
    lastEventFields[type].sizeOut.textContent = `${lastEventFields[type].size.value}px`;
  });
  lastEventFields[type].posX.addEventListener('input', () => {
    lastEventFields[type].posXOut.textContent = `${lastEventFields[type].posX.value}%`;
    updatePreviewMarker();
  });
  lastEventFields[type].posY.addEventListener('input', () => {
    lastEventFields[type].posYOut.textContent = `${lastEventFields[type].posY.value}%`;
    updatePreviewMarker();
  });
}

const TIMER_TYPES = ['intro', 'pause'];
const timerFields = {};
for (const type of TIMER_TYPES) {
  timerFields[type] = {
    label: document.getElementById(`timer-${type}-label`),
    duration: document.getElementById(`timer-${type}-duration`),
    color: document.getElementById(`timer-${type}-color`),
    size: document.getElementById(`timer-${type}-size`),
    sizeOut: document.getElementById(`timer-${type}-size-out`),
    posX: document.getElementById(`timer-${type}-posx`),
    posXOut: document.getElementById(`timer-${type}-posx-out`),
    posY: document.getElementById(`timer-${type}-posy`),
    posYOut: document.getElementById(`timer-${type}-posy-out`),
  };
}

const movementPatternEl = document.getElementById('movementPattern');
const mirrorOnDirectionEl = document.getElementById('mirrorOnDirection');
const transitionEffectEl = document.getElementById('transitionEffect');
const nameShowEl = document.getElementById('nameShow');
const nameColorEl = document.getElementById('nameColor');

function updateOutputs() {
  for (const f of Object.values(fields)) {
    f.out.textContent = f.fmt(Number(f.el.value));
  }
  for (const type of EVENT_TYPES) {
    eventFields[type].sizeOut.textContent = `${eventFields[type].size.value}px`;
    eventFields[type].posXOut.textContent = `${eventFields[type].posX.value}%`;
    eventFields[type].posYOut.textContent = `${eventFields[type].posY.value}%`;
    eventFields[type].rotationOut.textContent = `${eventFields[type].rotation.value}°`;
    eventFields[type].imageSizeOut.textContent = `${eventFields[type].imageSize.value}px`;
    eventFields[type].durationOut.textContent = `${eventFields[type].duration.value}s`;
  }
  for (const type of TIMER_TYPES) {
    timerFields[type].sizeOut.textContent = `${timerFields[type].size.value}px`;
    timerFields[type].posXOut.textContent = `${timerFields[type].posX.value}%`;
    timerFields[type].posYOut.textContent = `${timerFields[type].posY.value}%`;
  }
  graffitiFields.posXOut.textContent = `${graffitiFields.posX.value}%`;
  graffitiFields.posYOut.textContent = `${graffitiFields.posY.value}%`;
  graffitiFields.widthOut.textContent = `${graffitiFields.width.value}%`;
  graffitiFields.heightOut.textContent = `${graffitiFields.height.value}%`;
  chatOverlayFields.fontSizeOut.textContent = `${chatOverlayFields.fontSize.value}px`;
  chatOverlayFields.bgOpacityOut.textContent = `${chatOverlayFields.bgOpacity.value}%`;
  chatOverlayFields.rotationOut.textContent = `${chatOverlayFields.rotation.value}°`;
  chatOverlayFields.posXOut.textContent = `${chatOverlayFields.posX.value}%`;
  chatOverlayFields.posYOut.textContent = `${chatOverlayFields.posY.value}%`;
  chatOverlayFields.widthOut.textContent = `${chatOverlayFields.width.value}%`;
  chatOverlayFields.heightOut.textContent = `${chatOverlayFields.height.value}%`;
  activityFeedFields.fontSizeOut.textContent = `${activityFeedFields.fontSize.value}px`;
  activityFeedFields.bgOpacityOut.textContent = `${activityFeedFields.bgOpacity.value}%`;
  activityFeedFields.posXOut.textContent = `${activityFeedFields.posX.value}%`;
  activityFeedFields.posYOut.textContent = `${activityFeedFields.posY.value}%`;
  activityFeedFields.widthOut.textContent = `${activityFeedFields.width.value}%`;
  activityFeedFields.heightOut.textContent = `${activityFeedFields.height.value}%`;
  followListFields.fontSizeOut.textContent = `${followListFields.fontSize.value}px`;
  followListFields.bgOpacityOut.textContent = `${followListFields.bgOpacity.value}%`;
  followListFields.posXOut.textContent = `${followListFields.posX.value}%`;
  followListFields.posYOut.textContent = `${followListFields.posY.value}%`;
  followListFields.widthOut.textContent = `${followListFields.width.value}%`;
  followListFields.heightOut.textContent = `${followListFields.height.value}%`;
  tamagotchiFields.sizeOut.textContent = `${tamagotchiFields.size.value}px`;
  tamagotchiFields.posXOut.textContent = `${tamagotchiFields.posX.value}%`;
  tamagotchiFields.posYOut.textContent = `${tamagotchiFields.posY.value}%`;
  tamagotchiFields.walkRadiusOut.textContent = `${tamagotchiFields.walkRadius.value}%`;
  raidCardFields.fontSizeOut.textContent = `${raidCardFields.fontSize.value}px`;
  raidCardFields.bgOpacityOut.textContent = `${raidCardFields.bgOpacity.value}%`;
  raidCardFields.posXOut.textContent = `${raidCardFields.posX.value}%`;
  raidCardFields.posYOut.textContent = `${raidCardFields.posY.value}%`;
  soCardFields.fontSizeOut.textContent = `${soCardFields.fontSize.value}px`;
  soCardFields.bgOpacityOut.textContent = `${soCardFields.bgOpacity.value}%`;
  soCardFields.posXOut.textContent = `${soCardFields.posX.value}%`;
  soCardFields.posYOut.textContent = `${soCardFields.posY.value}%`;
  nowPlayingFields.fontSizeOut.textContent = `${nowPlayingFields.fontSize.value}px`;
  nowPlayingFields.bgOpacityOut.textContent = `${nowPlayingFields.bgOpacity.value}%`;
  nowPlayingFields.posXOut.textContent = `${nowPlayingFields.posX.value}%`;
  nowPlayingFields.posYOut.textContent = `${nowPlayingFields.posY.value}%`;
  nowPlayingFields.widthOut.textContent = `${nowPlayingFields.width.value}%`;
  nowPlayingFields.heightOut.textContent = `${nowPlayingFields.height.value}%`;
  ccPlayerFields.posXOut.textContent = `${ccPlayerFields.posX.value}%`;
  ccPlayerFields.posYOut.textContent = `${ccPlayerFields.posY.value}%`;
  ccPlayerFields.widthOut.textContent = `${ccPlayerFields.width.value}%`;
  ccPlayerFields.heightOut.textContent = `${ccPlayerFields.height.value}%`;
  cmdListFields.posXOut.textContent = `${cmdListFields.posX.value}%`;
  cmdListFields.posYOut.textContent = `${cmdListFields.posY.value}%`;
  cmdListFields.widthOut.textContent = `${cmdListFields.width.value}%`;
  cmdListFields.heightOut.textContent = `${cmdListFields.height.value}%`;
  donationTotalFields.sizeOut.textContent = `${donationTotalFields.size.value}px`;
  donationTotalFields.posXOut.textContent = `${donationTotalFields.posX.value}%`;
  donationTotalFields.posYOut.textContent = `${donationTotalFields.posY.value}%`;
  cmdListFields.bgOpacityOut.textContent = `${cmdListFields.bgOpacity.value}%`;
  cmdListFields.fontSizeOut.textContent = `${cmdListFields.fontSize.value}px`;
  cmdListFields.rotationOut.textContent = `${cmdListFields.rotation.value}°`;
  updateZonePreview();
  updatePreviewMarker();
}

function updateZonePreview() {
  const top = Number(fields.zoneTop.el.value);
  const bottom = Number(fields.zoneBottom.el.value);
  const left = Number(fields.zoneLeft.el.value);
  const right = Number(fields.zoneRight.el.value);
  zoneBox.style.top = `${top}%`;
  zoneBox.style.bottom = `${bottom}%`;
  zoneBox.style.left = `${left}%`;
  zoneBox.style.right = `${right}%`;
  updateCorridorLine();
}

function updateCorridorLine() {
  const pattern = movementPatternEl.value;
  const pos = Number(fields.corridorPosition.el.value);
  corridorLine.className = pattern === 'horizontal' ? 'horizontal' : pattern === 'vertical' ? 'vertical' : '';
  if (pattern === 'horizontal') corridorLine.style.top = `${pos}%`;
  if (pattern === 'vertical') corridorLine.style.left = `${pos}%`;
}

Object.values(fields).forEach((f) => f.el.addEventListener('input', updateOutputs));
movementPatternEl.addEventListener('input', updateCorridorLine);
for (const type of EVENT_TYPES) {
  eventFields[type].size.addEventListener('input', updateOutputs);
  eventFields[type].posX.addEventListener('input', updateOutputs);
  eventFields[type].posY.addEventListener('input', updateOutputs);
  eventFields[type].rotation.addEventListener('input', updateOutputs);
  eventFields[type].imageSize.addEventListener('input', updateOutputs);
  eventFields[type].duration.addEventListener('input', updateOutputs);
}
for (const type of TIMER_TYPES) {
  timerFields[type].size.addEventListener('input', updateOutputs);
  timerFields[type].posX.addEventListener('input', updateOutputs);
  timerFields[type].posY.addEventListener('input', updateOutputs);
}
graffitiFields.posX.addEventListener('input', updateOutputs);
graffitiFields.posY.addEventListener('input', updateOutputs);
graffitiFields.width.addEventListener('input', () => {
  // Le graffiti garde le format 16:9 de l'écran : même pourcentage en hauteur qu'en largeur.
  graffitiFields.height.value = graffitiFields.width.value;
  updateOutputs();
});
graffitiFields.height.addEventListener('input', updateOutputs);
chatOverlayFields.fontSize.addEventListener('input', updateOutputs);
chatOverlayFields.bgOpacity.addEventListener('input', updateOutputs);
chatOverlayFields.rotation.addEventListener('input', updateOutputs);
chatOverlayFields.posX.addEventListener('input', updateOutputs);
chatOverlayFields.posY.addEventListener('input', updateOutputs);
chatOverlayFields.width.addEventListener('input', updateOutputs);
chatOverlayFields.height.addEventListener('input', updateOutputs);
activityFeedFields.fontSize.addEventListener('input', updateOutputs);
activityFeedFields.bgOpacity.addEventListener('input', updateOutputs);
activityFeedFields.posX.addEventListener('input', updateOutputs);
activityFeedFields.posY.addEventListener('input', updateOutputs);
activityFeedFields.width.addEventListener('input', updateOutputs);
activityFeedFields.height.addEventListener('input', updateOutputs);
followListFields.fontSize.addEventListener('input', updateOutputs);
followListFields.bgOpacity.addEventListener('input', updateOutputs);
followListFields.posX.addEventListener('input', updateOutputs);
followListFields.posY.addEventListener('input', updateOutputs);
followListFields.width.addEventListener('input', updateOutputs);
followListFields.height.addEventListener('input', updateOutputs);
tamagotchiFields.size.addEventListener('input', updateOutputs);
tamagotchiFields.posX.addEventListener('input', updateOutputs);
tamagotchiFields.posY.addEventListener('input', updateOutputs);
tamagotchiFields.walkRadius.addEventListener('input', updateOutputs);
raidCardFields.fontSize.addEventListener('input', updateOutputs);
raidCardFields.bgOpacity.addEventListener('input', updateOutputs);
raidCardFields.posX.addEventListener('input', updateOutputs);
raidCardFields.posY.addEventListener('input', updateOutputs);
for (const key of ['fontSize', 'bgOpacity', 'posX', 'posY']) soCardFields[key].addEventListener('input', updateOutputs);
nowPlayingFields.fontSize.addEventListener('input', updateOutputs);
nowPlayingFields.bgOpacity.addEventListener('input', updateOutputs);
nowPlayingFields.posX.addEventListener('input', updateOutputs);
nowPlayingFields.posY.addEventListener('input', updateOutputs);
nowPlayingFields.width.addEventListener('input', updateOutputs);
nowPlayingFields.height.addEventListener('input', updateOutputs);
ccPlayerFields.posX.addEventListener('input', updateOutputs);
ccPlayerFields.posY.addEventListener('input', updateOutputs);
ccPlayerFields.width.addEventListener('input', updateOutputs);
ccPlayerFields.height.addEventListener('input', updateOutputs);
donationTotalFields.size.addEventListener('input', updateOutputs);
donationTotalFields.posX.addEventListener('input', updateOutputs);
donationTotalFields.posY.addEventListener('input', updateOutputs);
cmdListFields.posX.addEventListener('input', updateOutputs);
cmdListFields.posY.addEventListener('input', updateOutputs);
cmdListFields.width.addEventListener('input', updateOutputs);
cmdListFields.height.addEventListener('input', updateOutputs);
cmdListFields.bgOpacity.addEventListener('input', updateOutputs);
cmdListFields.fontSize.addEventListener('input', updateOutputs);
cmdListFields.rotation.addEventListener('input', updateOutputs);

async function loadSettings() {
  const res = await fetch('/api/settings');
  const s = await res.json();
  fields.avatarSize.el.value = s.avatarSize;
  fields.transitionSeconds.el.value = s.transitionSeconds;
  fields.moveIntervalMs.el.value = s.moveIntervalMs;
  fields.moveVarianceMs.el.value = s.moveVarianceMs;
  fields.zoneTop.el.value = s.zone.top;
  fields.zoneBottom.el.value = s.zone.bottom;
  fields.zoneLeft.el.value = s.zone.left;
  fields.zoneRight.el.value = s.zone.right;
  fields.inactivityMinutes.el.value = s.inactivityMinutes;
  fields.nameFontSize.el.value = s.nameTag.fontSize;
  fields.corridorPosition.el.value = s.corridorPosition;
  ownerNameColorEl.value = s.ownerNameColor;
  coHostsListEl.value = (s.coHosts || []).join('\n');
  fields.ownerSize.el.value = s.ownerSize;
  movementPatternEl.value = s.movementPattern;
  mirrorOnDirectionEl.checked = s.mirrorOnDirection;
  transitionEffectEl.checked = s.transitionEffect;
  nameShowEl.checked = s.nameTag.show;
  nameColorEl.value = s.nameTag.color;
  for (const type of EVENT_TYPES) {
    eventFields[type].enabled.checked = s.events[type].enabled;
    eventFields[type].showText.checked = s.events[type].showText;
    eventFields[type].text.value = s.events[type].text;
    eventFields[type].color.value = s.events[type].color;
    eventFields[type].fontFamily.value = s.events[type].fontFamily;
    eventFields[type].size.value = s.events[type].fontSize;
    eventFields[type].reaction.value = s.events[type].reaction;
    eventFields[type].posX.value = s.events[type].position.x;
    eventFields[type].posY.value = s.events[type].position.y;
    eventFields[type].rotation.value = s.events[type].rotation ?? 0;
    eventFields[type].textAnim.value = s.events[type].textAnimation ?? 'none';
    eventFields[type].imageAnim.value = s.events[type].imageAnimation ?? 'none';
    eventFields[type].imageSize.value = s.events[type].imageSize ?? 180;
    eventFields[type].duration.value = s.events[type].duration ?? 3.6;
    eventFields[type].showBg.checked = s.events[type].showBackground ?? true;
    renderEventSounds(type, [...(s.events[type].sounds || []), ...(s.events[type].sound ? [s.events[type].sound] : [])]);
    if (EVENT_IMAGE_TYPES.includes(type)) renderEventImages(type, s.events[type].images || []);
    lastEventFields[type].enabled.checked = s.lastEvents[type].enabled;
    lastEventFields[type].text.value = s.lastEvents[type].text;
    lastEventFields[type].color.value = s.lastEvents[type].color;
    lastEventFields[type].fontFamily.value = s.lastEvents[type].fontFamily;
    lastEventFields[type].size.value = s.lastEvents[type].fontSize;
    lastEventFields[type].posX.value = s.lastEvents[type].position.x;
    lastEventFields[type].posY.value = s.lastEvents[type].position.y;
    lastEventFields[type].sizeOut.textContent = `${s.lastEvents[type].fontSize}px`;
    lastEventFields[type].posXOut.textContent = `${s.lastEvents[type].position.x}%`;
    lastEventFields[type].posYOut.textContent = `${s.lastEvents[type].position.y}%`;
    for (const k of ['rotation', 'tilt', 'turn']) {
      lastEventFields[type][k].value = s.lastEvents[type][k] ?? 0;
      lastEventFields[type][`${k}Out`].textContent = `${s.lastEvents[type][k] ?? 0}°`;
    }
  }
  Object.assign(spriteFlipSaved, s.spriteFlip);
  for (const id in spriteFlipFields) {
    spriteFlipFields[id].checked = !!s.spriteFlip[id];
  }
  for (const type of TIMER_TYPES) {
    timerFields[type].label.value = s.timers[type].label;
    timerFields[type].duration.value = s.timers[type].durationSeconds;
    timerFields[type].color.value = s.timers[type].color;
    timerFields[type].size.value = s.timers[type].fontSize;
    timerFields[type].posX.value = s.timers[type].position.x;
    timerFields[type].posY.value = s.timers[type].position.y;
  }
  graffitiFields.enabled.checked = s.graffiti.enabled;
  graffitiFields.cols.value = s.graffiti.cols;
  graffitiFields.cooldown.value = s.graffiti.cooldownSeconds;
  graffitiFields.posX.value = s.graffiti.position.x;
  graffitiFields.posY.value = s.graffiti.position.y;
  graffitiFields.width.value = s.graffiti.position.width;
  graffitiFields.height.value = s.graffiti.position.height;
  chatOverlayFields.enabled.checked = s.chatOverlay.enabled;
  chatOverlayFields.maxMessages.value = s.chatOverlay.maxMessages;
  chatOverlayFields.fontSize.value = s.chatOverlay.fontSize;
  chatOverlayFields.textColor.value = s.chatOverlay.textColor;
  chatOverlayFields.colorMode.value = s.chatOverlay.colorMode;
  chatOverlayFields.style.value = s.chatOverlay.style;
  chatOverlayFields.rotation.value = s.chatOverlay.rotation;
  chatOverlayFields.bgColor.value = s.chatOverlay.bgColor;
  chatOverlayFields.bgOpacity.value = s.chatOverlay.bgOpacity;
  chatOverlayFields.fadeSeconds.value = s.chatOverlay.fadeSeconds;
  chatOverlayFields.posX.value = s.chatOverlay.position.x;
  chatOverlayFields.posY.value = s.chatOverlay.position.y;
  chatOverlayFields.width.value = s.chatOverlay.position.width;
  chatOverlayFields.height.value = s.chatOverlay.position.height;
  chatSoundFields.enabled.checked = s.chatSound.enabled;
  chatSoundFields.cooldown.value = s.chatSound.cooldownSeconds;
  updateChatSoundStatus(s.chatSound.sound);
  activityFeedFields.enabled.checked = s.activityFeed.enabled;
  activityFeedFields.speed.value = s.activityFeed.speedSeconds;
  activityFeedFields.fontSize.value = s.activityFeed.fontSize;
  activityFeedFields.textColor.value = s.activityFeed.textColor;
  activityFeedFields.bgColor.value = s.activityFeed.bgColor;
  activityFeedFields.bgOpacity.value = s.activityFeed.bgOpacity;
  activityFeedFields.posX.value = s.activityFeed.position.x;
  activityFeedFields.posY.value = s.activityFeed.position.y;
  activityFeedFields.width.value = s.activityFeed.position.width;
  activityFeedFields.height.value = s.activityFeed.position.height;
  renderMessageBoards(s.messageBoards);
  followListFields.enabled.checked = s.followList.enabled;
  followListFields.mode.value = s.followList.mode;
  followListFields.speed.value = s.followList.speedSeconds;
  followListFields.fontSize.value = s.followList.fontSize;
  followListFields.textColor.value = s.followList.textColor;
  followListFields.bgColor.value = s.followList.bgColor;
  followListFields.bgOpacity.value = s.followList.bgOpacity;
  followListFields.posX.value = s.followList.position.x;
  followListFields.posY.value = s.followList.position.y;
  followListFields.width.value = s.followList.position.width;
  followListFields.height.value = s.followList.position.height;
  tamagotchiFields.enabled.checked = s.tamagotchi.enabled;
  tamagotchiFields.name.value = s.tamagotchi.name;
  tamagotchiFields.showName.checked = s.tamagotchi.showName;
  tamagotchiFields.needsSpeed.value = s.tamagotchi.needsSpeed;
  tamagotchiFields.growthSpeed.value = s.tamagotchi.growthSpeed;
  tamagotchiFields.onlyWhenLive.checked = s.tamagotchi.onlyWhenLive !== false;
  tamagotchiFields.rewardsEnabled.checked = !!s.tamagotchi.rewards?.enabled;
  for (const id of TAMAGOTCHI_ACTION_IDS) {
    const r = s.tamagotchi.rewards?.actions?.[id];
    document.getElementById(`tama-reward-${id}-enabled`).checked = r?.enabled !== false;
    document.getElementById(`tama-reward-${id}-cost`).value = r?.cost ?? 100;
  }
  tamagotchiFields.chatReplies.checked = s.tamagotchi.chatReplies;
  tamagotchiFields.statusCommand.value = s.tamagotchi.statusCommand;
  for (const st of TAMAGOTCHI_STAGE_IDS) {
    const el = document.getElementById(`tamagotchi-stage-${st}`);
    const v = s.tamagotchi.stageSpecies?.[st] || '';
    if (v && ![...el.options].some((o) => o.value === v)) el.insertAdjacentHTML('beforeend', `<option value="${escapeHtmlPanel(v)}">${escapeHtmlPanel(v)} (désactivé)</option>`);
    el.value = v;
  }
  tamagotchiFields.species.value = s.tamagotchi.species;
  if (tamagotchiFields.species.value !== s.tamagotchi.species) {
    // Espèce enregistrée mais désactivée dans le catalogue : on l'affiche marquée plutôt qu'un menu vide.
    tamagotchiFields.species.insertAdjacentHTML('beforeend',
      `<option value="${escapeHtmlPanel(s.tamagotchi.species)}">${escapeHtmlPanel(s.tamagotchi.species)} (désactivé)</option>`);
    tamagotchiFields.species.value = s.tamagotchi.species;
  }
  tamagotchiFields.size.value = s.tamagotchi.size;
  tamagotchiFields.showBar.checked = s.tamagotchi.showBar;
  tamagotchiFields.decay.value = s.tamagotchi.decayPerMinute;
  tamagotchiFields.boostChat.value = s.tamagotchi.boostChat;
  tamagotchiFields.boostFollow.value = s.tamagotchi.boostFollow;
  tamagotchiFields.boostSub.value = s.tamagotchi.boostSub;
  tamagotchiFields.boostCheer.value = s.tamagotchi.boostCheer;
  tamagotchiFields.boostRaid.value = s.tamagotchi.boostRaid;
  tamagotchiFields.posX.value = s.tamagotchi.position.x;
  tamagotchiFields.posY.value = s.tamagotchi.position.y;
  tamagotchiFields.walkRadius.value = s.tamagotchi.walkRadius;
  for (const type of EVENT_TYPES_FOR_TAMAGOTCHI) {
    if (tamagotchiEventReactionFields[type]) tamagotchiEventReactionFields[type].value = s.tamagotchi.eventReactions[type];
  }
  for (const id of TAMAGOTCHI_ACTION_IDS) {
    const a = s.tamagotchi.chatActions[id];
    tamagotchiActionFields[id].enabled.checked = a.enabled;
    tamagotchiActionFields[id].command.value = a.command;
    tamagotchiActionFields[id].boost.value = a.boost;
    tamagotchiActionFields[id].cooldown.value = a.cooldownSeconds;
    tamagotchiActionFields[id].reaction.value = a.reaction;
  }
  raidCardFields.enabled.checked = s.raidCard.enabled;
  raidCardFields.duration.value = s.raidCard.durationSeconds;
  raidCardFields.fontSize.value = s.raidCard.fontSize;
  raidCardFields.textColor.value = s.raidCard.textColor;
  raidCardFields.bgColor.value = s.raidCard.bgColor;
  raidCardFields.bgOpacity.value = s.raidCard.bgOpacity;
  raidCardFields.posX.value = s.raidCard.position.x;
  raidCardFields.posY.value = s.raidCard.position.y;
  nowPlayingFields.enabled.checked = s.nowPlaying.enabled;
  nowPlayingFields.showArt.checked = s.nowPlaying.showArt;
  nowPlayingFields.fontSize.value = s.nowPlaying.fontSize;
  nowPlayingFields.textColor.value = s.nowPlaying.textColor;
  nowPlayingFields.bgColor.value = s.nowPlaying.bgColor;
  nowPlayingFields.bgOpacity.value = s.nowPlaying.bgOpacity;
  nowPlayingFields.posX.value = s.nowPlaying.position.x;
  nowPlayingFields.posY.value = s.nowPlaying.position.y;
  nowPlayingFields.width.value = s.nowPlaying.position.width;
  nowPlayingFields.height.value = s.nowPlaying.position.height;
  ccPlayerFields.posX.value = s.customCommandsPlayer.position.x;
  ccPlayerFields.posY.value = s.customCommandsPlayer.position.y;
  ccPlayerFields.width.value = s.customCommandsPlayer.position.width;
  ccPlayerFields.height.value = s.customCommandsPlayer.position.height;
  document.getElementById('clip-enabled').checked = s.clipCommand.enabled;
  document.getElementById('clip-command').value = s.clipCommand.command;
  document.getElementById('clip-followers').checked = s.clipCommand.followersAllowed;
  document.getElementById('clip-cooldown').value = s.clipCommand.cooldownSeconds;
  document.getElementById('so-enabled').checked = s.shoutout.enabled;
  document.getElementById('so-command').value = s.shoutout.command;
  document.getElementById('so-mods').checked = s.shoutout.modsAllowed;
  document.getElementById('so-vips').checked = s.shoutout.vipsAllowed;
  document.getElementById('so-cooldown').value = s.shoutout.cooldownSeconds;
  document.getElementById('so-chat').checked = s.shoutout.sendChatMessage;
  document.getElementById('so-message').value = s.shoutout.message;
  document.getElementById('so-official').checked = s.shoutout.officialShoutout;
  document.getElementById('so-card').checked = s.shoutout.showCard;
  document.getElementById('so-autoraid').checked = s.shoutout.autoOnRaid;
  soCardFields.duration.value = s.shoutout.card.durationSeconds;
  soCardFields.fontSize.value = s.shoutout.card.fontSize;
  soCardFields.textColor.value = s.shoutout.card.textColor;
  soCardFields.bgColor.value = s.shoutout.card.bgColor;
  soCardFields.bgOpacity.value = s.shoutout.card.bgOpacity;
  soCardFields.posX.value = s.shoutout.card.position.x;
  soCardFields.posY.value = s.shoutout.card.position.y;
  donationTotalFields.enabled.checked = s.donationTotal.enabled;
  donationTotalFields.text.value = s.donationTotal.text;
  donationTotalFields.currency.value = s.donationTotal.currency;
  donationTotalFields.color.value = s.donationTotal.color;
  donationTotalFields.fontFamily.value = s.donationTotal.fontFamily;
  donationTotalFields.size.value = s.donationTotal.fontSize;
  donationTotalFields.posX.value = s.donationTotal.position.x;
  donationTotalFields.posY.value = s.donationTotal.position.y;
  cmdListFields.enabled.checked = s.commandsList.enabled;
  cmdListFields.title.value = s.commandsList.title;
  cmdListFields.textColor.value = s.commandsList.textColor;
  cmdListFields.bgColor.value = s.commandsList.bgColor;
  cmdListFields.bgOpacity.value = s.commandsList.bgOpacity;
  cmdListFields.fontFamily.value = s.commandsList.fontFamily;
  cmdListFields.fontSize.value = s.commandsList.fontSize;
  cmdListFields.orientation.value = s.commandsList.orientation;
  cmdListFields.rotation.value = s.commandsList.rotation;
  cmdListFields.speed.value = s.commandsList.speedSeconds;
  cmdListFields.posX.value = s.commandsList.position.x;
  cmdListFields.posY.value = s.commandsList.position.y;
  cmdListFields.width.value = s.commandsList.position.width;
  cmdListFields.height.value = s.commandsList.position.height;
  ccPlayerFields.normalize.checked = s.customCommandsPlayer.normalizeVolume !== false;
  renderCustomCommands(s.customCommands);
  renderCommandsListPreview(s.customCommands, s.tamagotchi);
  for (const key of SOCIAL_PLATFORM_KEYS) {
    socialLinkFields[key].enabled.checked = s.socialPlatforms[key];
    socialLinkFields[key].link.value = s.socialLinks[key];
  }
  updateOutputs();
}

async function saveSettings() {
  statusEl.textContent = 'Enregistrement...';
  const payload = {
    avatarSize: Number(fields.avatarSize.el.value),
    transitionSeconds: Number(fields.transitionSeconds.el.value),
    moveIntervalMs: Number(fields.moveIntervalMs.el.value),
    moveVarianceMs: Number(fields.moveVarianceMs.el.value),
    zone: {
      top: Number(fields.zoneTop.el.value),
      bottom: Number(fields.zoneBottom.el.value),
      left: Number(fields.zoneLeft.el.value),
      right: Number(fields.zoneRight.el.value),
    },
    movementPattern: movementPatternEl.value,
    corridorPosition: Number(fields.corridorPosition.el.value),
    ownerNameColor: ownerNameColorEl.value,
    coHosts: coHostsListEl.value.split('\n').map((v) => v.trim()).filter(Boolean),
    ownerSize: Number(fields.ownerSize.el.value),
    mirrorOnDirection: mirrorOnDirectionEl.checked,
    inactivityMinutes: Number(fields.inactivityMinutes.el.value),
    transitionEffect: transitionEffectEl.checked,
    nameTag: {
      show: nameShowEl.checked,
      fontSize: Number(fields.nameFontSize.el.value),
      color: nameColorEl.value,
    },
    events: Object.fromEntries(EVENT_TYPES.map((type) => [type, {
      enabled: eventFields[type].enabled.checked,
      showText: eventFields[type].showText.checked,
      text: eventFields[type].text.value,
      color: eventFields[type].color.value,
      fontFamily: eventFields[type].fontFamily.value,
      fontSize: Number(eventFields[type].size.value),
      reaction: eventFields[type].reaction.value,
      position: { x: Number(eventFields[type].posX.value), y: Number(eventFields[type].posY.value) },
      rotation: Number(eventFields[type].rotation.value),
      textAnimation: eventFields[type].textAnim.value,
      imageAnimation: eventFields[type].imageAnim.value,
      imageSize: Number(eventFields[type].imageSize.value),
      duration: Number(eventFields[type].duration.value),
      showBackground: eventFields[type].showBg.checked,
    }])),
    lastEvents: Object.fromEntries(EVENT_TYPES.map((type) => [type, {
      enabled: lastEventFields[type].enabled.checked,
      text: lastEventFields[type].text.value,
      color: lastEventFields[type].color.value,
      fontFamily: lastEventFields[type].fontFamily.value,
      fontSize: Number(lastEventFields[type].size.value),
      position: { x: Number(lastEventFields[type].posX.value), y: Number(lastEventFields[type].posY.value) },
      rotation: Number(lastEventFields[type].rotation.value),
      tilt: Number(lastEventFields[type].tilt.value),
      turn: Number(lastEventFields[type].turn.value),
    }])),
    // Fusion avec les valeurs déjà enregistrées : un avatar désactivé n'a plus de case dans la liste
    // de test, mais son réglage d'orientation doit survivre pour quand il sera réactivé.
    spriteFlip: Object.assign(spriteFlipSaved,
      Object.fromEntries(Object.entries(spriteFlipFields).map(([id, cb]) => [id, cb.checked]))),
    timers: Object.fromEntries(TIMER_TYPES.map((type) => [type, {
      label: timerFields[type].label.value,
      durationSeconds: Number(timerFields[type].duration.value),
      color: timerFields[type].color.value,
      fontSize: Number(timerFields[type].size.value),
      position: { x: Number(timerFields[type].posX.value), y: Number(timerFields[type].posY.value) },
    }])),
    graffiti: {
      enabled: graffitiFields.enabled.checked,
      cols: Number(graffitiFields.cols.value),
      rows: (Number(graffitiFields.cols.value) * 9) / 16,
      cooldownSeconds: Number(graffitiFields.cooldown.value),
      position: {
        x: Number(graffitiFields.posX.value),
        y: Number(graffitiFields.posY.value),
        width: Number(graffitiFields.width.value),
        height: Number(graffitiFields.height.value),
      },
    },
    chatOverlay: {
      enabled: chatOverlayFields.enabled.checked,
      maxMessages: Number(chatOverlayFields.maxMessages.value),
      fontSize: Number(chatOverlayFields.fontSize.value),
      textColor: chatOverlayFields.textColor.value,
      colorMode: chatOverlayFields.colorMode.value,
      style: chatOverlayFields.style.value,
      rotation: Number(chatOverlayFields.rotation.value),
      bgColor: chatOverlayFields.bgColor.value,
      bgOpacity: Number(chatOverlayFields.bgOpacity.value),
      fadeSeconds: Number(chatOverlayFields.fadeSeconds.value),
      position: {
        x: Number(chatOverlayFields.posX.value),
        y: Number(chatOverlayFields.posY.value),
        width: Number(chatOverlayFields.width.value),
        height: Number(chatOverlayFields.height.value),
      },
    },
    chatSound: {
      enabled: chatSoundFields.enabled.checked,
      cooldownSeconds: Number(chatSoundFields.cooldown.value),
    },
    activityFeed: {
      enabled: activityFeedFields.enabled.checked,
      fontSize: Number(activityFeedFields.fontSize.value),
      textColor: activityFeedFields.textColor.value,
      bgColor: activityFeedFields.bgColor.value,
      bgOpacity: Number(activityFeedFields.bgOpacity.value),
      speedSeconds: Number(activityFeedFields.speed.value),
      position: {
        x: Number(activityFeedFields.posX.value),
        y: Number(activityFeedFields.posY.value),
        width: Number(activityFeedFields.width.value),
        height: Number(activityFeedFields.height.value),
      },
    },
    followList: {
      enabled: followListFields.enabled.checked,
      mode: followListFields.mode.value,
      fontSize: Number(followListFields.fontSize.value),
      textColor: followListFields.textColor.value,
      bgColor: followListFields.bgColor.value,
      bgOpacity: Number(followListFields.bgOpacity.value),
      speedSeconds: Number(followListFields.speed.value),
      position: {
        x: Number(followListFields.posX.value),
        y: Number(followListFields.posY.value),
        width: Number(followListFields.width.value),
        height: Number(followListFields.height.value),
      },
    },
    tamagotchi: {
      enabled: tamagotchiFields.enabled.checked,
      name: tamagotchiFields.name.value,
      showName: tamagotchiFields.showName.checked,
      needsSpeed: Number(tamagotchiFields.needsSpeed.value),
      growthSpeed: Number(tamagotchiFields.growthSpeed.value),
      onlyWhenLive: tamagotchiFields.onlyWhenLive.checked,
      rewards: {
        enabled: tamagotchiFields.rewardsEnabled.checked,
        actions: Object.fromEntries(TAMAGOTCHI_ACTION_IDS.map((id) => [id, {
          enabled: document.getElementById(`tama-reward-${id}-enabled`).checked,
          cost: Number(document.getElementById(`tama-reward-${id}-cost`).value),
        }])),
      },
      chatReplies: tamagotchiFields.chatReplies.checked,
      statusCommand: tamagotchiFields.statusCommand.value,
      stageSpecies: Object.fromEntries(TAMAGOTCHI_STAGE_IDS.map((st) => [st, document.getElementById(`tamagotchi-stage-${st}`).value])),
      species: tamagotchiFields.species.value,
      size: Number(tamagotchiFields.size.value),
      showBar: tamagotchiFields.showBar.checked,
      decayPerMinute: Number(tamagotchiFields.decay.value),
      boostChat: Number(tamagotchiFields.boostChat.value),
      boostFollow: Number(tamagotchiFields.boostFollow.value),
      boostSub: Number(tamagotchiFields.boostSub.value),
      boostCheer: Number(tamagotchiFields.boostCheer.value),
      boostRaid: Number(tamagotchiFields.boostRaid.value),
      position: { x: Number(tamagotchiFields.posX.value), y: Number(tamagotchiFields.posY.value) },
      walkRadius: Number(tamagotchiFields.walkRadius.value),
      eventReactions: Object.fromEntries(EVENT_TYPES_FOR_TAMAGOTCHI.map((type) => [type, tamagotchiEventReactionFields[type]?.value])),
      chatActions: Object.fromEntries(TAMAGOTCHI_ACTION_IDS.map((id) => [id, {
        enabled: tamagotchiActionFields[id].enabled.checked,
        command: tamagotchiActionFields[id].command.value,
        boost: Number(tamagotchiActionFields[id].boost.value),
        cooldownSeconds: Number(tamagotchiActionFields[id].cooldown.value),
        reaction: tamagotchiActionFields[id].reaction.value,
      }])),
    },
    raidCard: {
      enabled: raidCardFields.enabled.checked,
      durationSeconds: Number(raidCardFields.duration.value),
      fontSize: Number(raidCardFields.fontSize.value),
      textColor: raidCardFields.textColor.value,
      bgColor: raidCardFields.bgColor.value,
      bgOpacity: Number(raidCardFields.bgOpacity.value),
      position: { x: Number(raidCardFields.posX.value), y: Number(raidCardFields.posY.value) },
    },
    nowPlaying: {
      enabled: nowPlayingFields.enabled.checked,
      showArt: nowPlayingFields.showArt.checked,
      fontSize: Number(nowPlayingFields.fontSize.value),
      textColor: nowPlayingFields.textColor.value,
      bgColor: nowPlayingFields.bgColor.value,
      bgOpacity: Number(nowPlayingFields.bgOpacity.value),
      position: {
        x: Number(nowPlayingFields.posX.value),
        y: Number(nowPlayingFields.posY.value),
        width: Number(nowPlayingFields.width.value),
        height: Number(nowPlayingFields.height.value),
      },
    },
    customCommandsPlayer: {
      normalizeVolume: ccPlayerFields.normalize.checked,
      position: {
        x: Number(ccPlayerFields.posX.value),
        y: Number(ccPlayerFields.posY.value),
        width: Number(ccPlayerFields.width.value),
        height: Number(ccPlayerFields.height.value),
      },
    },
    clipCommand: {
      enabled: document.getElementById('clip-enabled').checked,
      command: document.getElementById('clip-command').value,
      followersAllowed: document.getElementById('clip-followers').checked,
      cooldownSeconds: Number(document.getElementById('clip-cooldown').value),
    },
    shoutout: {
      enabled: document.getElementById('so-enabled').checked,
      command: document.getElementById('so-command').value,
      modsAllowed: document.getElementById('so-mods').checked,
      vipsAllowed: document.getElementById('so-vips').checked,
      cooldownSeconds: Number(document.getElementById('so-cooldown').value),
      sendChatMessage: document.getElementById('so-chat').checked,
      message: document.getElementById('so-message').value,
      officialShoutout: document.getElementById('so-official').checked,
      showCard: document.getElementById('so-card').checked,
      autoOnRaid: document.getElementById('so-autoraid').checked,
      card: {
        durationSeconds: Number(soCardFields.duration.value),
        fontSize: Number(soCardFields.fontSize.value),
        textColor: soCardFields.textColor.value,
        bgColor: soCardFields.bgColor.value,
        bgOpacity: Number(soCardFields.bgOpacity.value),
        position: { x: Number(soCardFields.posX.value), y: Number(soCardFields.posY.value) },
      },
    },
    donationTotal: {
      enabled: donationTotalFields.enabled.checked,
      text: donationTotalFields.text.value,
      currency: donationTotalFields.currency.value,
      color: donationTotalFields.color.value,
      fontFamily: donationTotalFields.fontFamily.value,
      fontSize: Number(donationTotalFields.size.value),
      position: {
        x: Number(donationTotalFields.posX.value),
        y: Number(donationTotalFields.posY.value),
      },
    },
    commandsList: {
      enabled: cmdListFields.enabled.checked,
      title: cmdListFields.title.value,
      textColor: cmdListFields.textColor.value,
      bgColor: cmdListFields.bgColor.value,
      bgOpacity: Number(cmdListFields.bgOpacity.value),
      fontFamily: cmdListFields.fontFamily.value,
      fontSize: Number(cmdListFields.fontSize.value),
      orientation: cmdListFields.orientation.value,
      rotation: Number(cmdListFields.rotation.value),
      speedSeconds: Number(cmdListFields.speed.value),
      position: {
        x: Number(cmdListFields.posX.value),
        y: Number(cmdListFields.posY.value),
        width: Number(cmdListFields.width.value),
        height: Number(cmdListFields.height.value),
      },
    },
    socialLinks: Object.fromEntries(SOCIAL_PLATFORM_KEYS.map((key) => [key, socialLinkFields[key].link.value])),
    socialPlatforms: Object.fromEntries(SOCIAL_PLATFORM_KEYS.map((key) => [key, socialLinkFields[key].enabled.checked])),
  };
  try {
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(await res.text());
    statusEl.textContent = 'Réglages appliqués sur l\'overlay !';
  } catch (err) {
    statusEl.textContent = 'Erreur lors de l\'enregistrement.';
    console.error(err);
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  saveSettings();
});

// --- Catalogue d'avatars (ajout/activation, routes dédiées — pas settings.json) ---
// Sous-onglets : "De base" (gratuits pour tous), "Payants" (verrouillés contre des points de chaîne,
// regroupés par catégorie = champ "Collection") et "Exclusifs" (réservés à des pseudos, affiché
// seulement s'il y en a). L'onglet choisi est gardé quand la liste se recharge (après un verrouillage, etc.).
const CATALOG_TABS = [
  { key: 'base', label: '🎁 De base' },
  { key: 'paid', label: '💎 Payants (points de chaîne)' },
  { key: 'exclusive', label: '⭐ Exclusifs' },
];
let catalogSpecies = [];
let catalogTab = 'base';
// Sous-catégorie choisie dans "Payants" : '' (sans catégorie) ou le nom d'une collection.
// null = pas encore choisie → première catégorie.
let catalogPaidTab = null;

async function loadSpeciesCatalog() {
  const res = await fetch('/api/admin/species');
  const list = await res.json();
  // Les avatars de la streameuse sont gérés dans l'onglet "Mon avatar", pas dans le catalogue.
  catalogSpecies = list.filter((s) => !s.reserved && !s.ownerOnly);
  renderSpeciesCatalog();
}

// --- Mes avatars à moi (onglet "Mon avatar") ---
async function loadOwnerAvatars() {
  const listEl = document.getElementById('owner-avatars-list');
  if (!listEl) return;
  const res = await fetch('/api/admin/owner-avatars');
  if (!res.ok) return;
  const { list } = await res.json();
  listEl.innerHTML = list.map((s) => `
    <div class="cc-card" data-id="${escapeHtmlPanel(s.id)}">
      <div class="cc-card-head">
        <img src="${s.src}" alt="" style="width:40px;height:40px;object-fit:contain;" />
        <span class="cc-card-title">${escapeHtmlPanel(s.label)}</span>
        ${s.worn ? '<span class="cc-badge cc-badge-owner">✔ Porté</span>' : ''}
        <div class="cc-card-actions">
          ${s.worn ? '' : '<button type="button" class="owner-avatar-wear">Porter</button>'}
          ${s.custom ? '<button type="button" class="owner-avatar-delete">Supprimer</button>' : ''}
        </div>
      </div>
    </div>
  `).join('');
}

document.getElementById('owner-avatars-list')?.addEventListener('click', async (e) => {
  const card = e.target.closest('.cc-card');
  if (!card) return;
  const id = card.dataset.id;
  if (e.target.classList.contains('owner-avatar-wear')) {
    await fetch('/api/admin/owner-avatars/wear', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ speciesId: id }),
    });
    loadOwnerAvatars();
  } else if (e.target.classList.contains('owner-avatar-delete')) {
    if (!confirm('Supprimer cet avatar ?')) return;
    await fetch(`/api/admin/species/${encodeURIComponent(id)}`, { method: 'DELETE' });
    loadOwnerAvatars();
  }
});

document.getElementById('owner-avatar-add')?.addEventListener('click', async () => {
  const statusEl = document.getElementById('owner-avatar-status');
  const labelEl = document.getElementById('owner-avatar-label');
  const fileEl = document.getElementById('owner-avatar-file');
  const label = labelEl.value.trim();
  const file = fileEl.files[0];
  if (!label || !file) { statusEl.textContent = 'Nom et image requis.'; return; }
  statusEl.textContent = 'Envoi...';
  try {
    const formData = new FormData();
    formData.append('label', label);
    formData.append('forOwner', '1');
    formData.append('sprite', file);
    const res = await fetch('/api/admin/species', { method: 'POST', body: formData });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || 'échec');
    statusEl.textContent = `"${body.label}" ajouté ! Clique sur "Porter" pour l'utiliser.`;
    labelEl.value = '';
    fileEl.value = '';
    loadOwnerAvatars();
  } catch (err) {
    statusEl.textContent = `Échec : ${err.message}`;
  }
});

loadOwnerAvatars();

// Un avatar exclusif reste dans "Exclusifs" même s'il est aussi verrouillé : c'est sa restriction principale.
function catalogGroupOf(s) {
  if (s.owners?.length) return 'exclusive';
  return s.reward ? 'paid' : 'base';
}

// Catégories toujours proposées comme onglets dans "Payants" (même vides), dans cet ordre.
// Un avatar y est rangé si son champ "Collection" vaut ce nom (majuscules/accents ignorés : "ete" → Été).
const PAID_FIXED_CATEGORIES = ['Hiver', 'Printemps', 'Été', 'Automne'];
const normCategory = (c) => (c || '').trim().toLocaleLowerCase('fr').normalize('NFD').replace(/\p{Diacritic}/gu, '');

// Catégorie d'un avatar : le nom d'une catégorie fixe s'il y correspond, sinon sa collection telle quelle ('' = aucune).
function categoryOf(s) {
  const n = normCategory(s.collection);
  return PAID_FIXED_CATEGORIES.find((c) => normCategory(c) === n) || (s.collection || '').trim();
}

function catalogCollections() {
  const others = [...new Set(catalogSpecies.map(categoryOf).filter(Boolean))]
    .filter((c) => !PAID_FIXED_CATEGORIES.includes(c))
    .sort((a, b) => a.localeCompare(b, 'fr'));
  return [...PAID_FIXED_CATEGORIES, ...others];
}

function renderCatalogTabs() {
  const tabsEl = document.getElementById('species-collection-tabs');
  const datalist = document.getElementById('species-collections-datalist');
  if (!tabsEl) return;
  const counts = { base: 0, paid: 0, exclusive: 0 };
  for (const s of catalogSpecies) counts[catalogGroupOf(s)] += 1;
  const tabs = CATALOG_TABS.filter((t) => t.key !== 'exclusive' || counts.exclusive);
  if (!tabs.some((t) => t.key === catalogTab)) catalogTab = 'base';

  tabsEl.innerHTML = tabs.map((t) => `
    <button type="button" class="nav-tab-btn${t.key === catalogTab ? ' active' : ''}" data-collection-tab="${t.key}">
      ${t.label} <span class="collection-count">${counts[t.key]}</span>
    </button>`).join('');
  if (datalist) datalist.innerHTML = catalogCollections().map((c) => `<option value="${escapeHtmlPanel(c)}"></option>`).join('');
}

document.getElementById('species-collection-tabs')?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-collection-tab]');
  if (!btn) return;
  catalogTab = btn.dataset.collectionTab;
  renderSpeciesCatalog();
});

// Onglets de "Payants" : les saisons (toujours), puis les autres catégories utilisées (ordre
// alphabétique), puis "Sans catégorie" ('') s'il y en a.
function paidCategories(paid) {
  const used = new Set(paid.map(categoryOf));
  const others = [...used].filter((c) => c && !PAID_FIXED_CATEGORIES.includes(c))
    .sort((a, b) => a.localeCompare(b, 'fr'));
  return [...PAID_FIXED_CATEGORIES, ...others, ...(used.has('') ? [''] : [])];
}

function renderPaidTabs(paid) {
  const el = document.getElementById('species-paid-tabs');
  if (!el) return;
  el.hidden = catalogTab !== 'paid';
  if (el.hidden) return;
  const cats = paidCategories(paid);
  if (!cats.includes(catalogPaidTab)) catalogPaidTab = cats[0];
  const tabs = cats.map((c) => ({ key: c, label: c || 'Sans catégorie', count: paid.filter((s) => categoryOf(s) === c).length }));
  el.innerHTML = tabs.map((t) => `
    <button type="button" class="nav-tab-btn${t.key === catalogPaidTab ? ' active' : ''}" data-paid-tab="${escapeHtmlPanel(t.key)}">
      ${escapeHtmlPanel(t.label)} <span class="collection-count">${t.count}</span>
    </button>`).join('');
}

document.getElementById('species-paid-tabs')?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-paid-tab]');
  if (!btn) return;
  catalogPaidTab = btn.dataset.paidTab;
  renderSpeciesCatalog();
});

const byLabel = (a, b) => a.label.localeCompare(b.label, 'fr');

function renderSpeciesCatalog() {
  renderCatalogTabs();
  const listEl = document.getElementById('species-catalog-list');
  if (!listEl) return;
  let list = catalogSpecies.filter((s) => catalogGroupOf(s) === catalogTab);
  renderPaidTabs(list);
  if (catalogTab !== 'paid') {
    listEl.innerHTML = list.length ? list.sort(byLabel).map(catalogCardHtml).join('') : '<p class="hint">Aucun avatar.</p>';
    return;
  }
  // Payants : uniquement la sous-catégorie (onglet) choisie, triée par coût croissant puis par nom.
  list = list.filter((s) => categoryOf(s) === catalogPaidTab);
  if (!list.length) {
    listEl.innerHTML = `<p class="hint">Aucun avatar payant dans « ${escapeHtmlPanel(catalogPaidTab || 'Sans catégorie')} ». Verrouille un avatar contre des points et mets « ${escapeHtmlPanel(catalogPaidTab || '…')} » dans son champ Collection pour qu’il apparaisse ici.</p>`;
    return;
  }
  listEl.innerHTML = list.sort((a, b) => a.reward.cost - b.reward.cost || byLabel(a, b)).map(catalogCardHtml).join('');
}

function catalogCardHtml(s) {
  return `
    <div class="cc-card" data-id="${s.id}">
      <div class="cc-card-head">
        <img src="${s.src}" alt="" style="width:40px;height:40px;object-fit:contain;" />
        <span class="cc-card-title">${escapeHtmlPanel(s.label)}</span>
        <span class="cc-badge ${s.custom ? '' : 'cc-badge-owner'}">${s.custom ? '🆕 Personnalisé' : '📦 Natif'}</span>
        ${s.reward ? `<span class="cc-badge cc-badge-video">🔒 ${s.reward.cost} points</span>` : ''}
        ${s.owners?.length ? `<span class="cc-badge cc-badge-owner">⭐ Exclusif</span>` : ''}
        <div class="cc-card-actions">
          ${s.custom ? '<button type="button" class="species-delete-btn">Supprimer</button>' : ''}
        </div>
      </div>
      <div class="cc-card-body">
        <label><input type="checkbox" class="species-enabled" ${s.enabled ? 'checked' : ''} /> Sélectionnable par les followers</label>
        <label>Collection
          <input type="text" class="species-collection" list="species-collections-datalist" maxlength="30"
                 placeholder="Aucune" value="${escapeHtmlPanel(s.collection || '')}" style="width:160px" />
        </label>
      </div>
      ${s.reserved ? '' : `<div class="cc-card-body">
        <label title="Pseudos séparés par des virgules. Personne d'autre ne pourra choisir ni recevoir cet avatar ; ces viewers le trouvent dans leur page d'avatars et restent libres de choisir celui qu'ils veulent.">⭐ Réservé à
          <input type="text" class="species-owners" placeholder="Tout le monde (pseudos séparés par des virgules)"
                 value="${escapeHtmlPanel((s.owners || []).join(', '))}" style="width:280px" />
        </label>
      </div>`}
      <div class="cc-card-body">
        ${s.reward
          ? `<span class="cc-status-text">Verrouillé contre ${s.reward.cost} points de chaîne ("${escapeHtmlPanel(s.reward.title)}")</span>
             <button type="button" class="species-unlock-btn">Déverrouiller (redevient gratuit)</button>`
          : `<input type="number" class="species-cost-input" min="1" max="1000000" placeholder="Coût en points" style="width:140px" />
             <button type="button" class="species-lock-btn">Verrouiller contre des points</button>`}
        <button type="button" class="species-icons-btn" data-src="${s.src}" data-label="${escapeHtmlPanel(s.id)}">Télécharger les icônes pour Twitch</button>
      </div>
    </div>
  `;
}

document.getElementById('species-create-btn')?.addEventListener('click', async () => {
  const statusEl = document.getElementById('species-create-status');
  const labelEl = document.getElementById('species-new-label');
  const fileEl = document.getElementById('species-new-file');
  const label = labelEl.value.trim();
  const file = fileEl.files[0];
  if (!label || !file) { statusEl.textContent = 'Nom et image requis.'; return; }

  statusEl.textContent = 'Envoi...';
  try {
    const formData = new FormData();
    formData.append('label', label);
    formData.append('owners', document.getElementById('species-new-owners').value);
    formData.append('sprite', file);
    const res = await fetch('/api/admin/species', { method: 'POST', body: formData });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || 'échec');
    statusEl.textContent = `"${body.label}" ajouté !`;
    labelEl.value = '';
    fileEl.value = '';
    document.getElementById('species-new-owners').value = '';
    await Promise.all([loadSpeciesCatalog(), loadTestAvatars()]);
  } catch (err) {
    statusEl.textContent = `Échec : ${err.message}`;
  }
});

document.getElementById('species-catalog-list')?.addEventListener('click', async (e) => {
  const card = e.target.closest('.cc-card');
  if (!card) return;
  const id = card.dataset.id;

  if (e.target.classList.contains('species-delete-btn')) {
    if (!confirm('Supprimer cet avatar ? Les viewers qui l\'utilisent déjà garderont leur choix affiché, mais ça ne sera plus modifiable vers ce même avatar.')) return;
    await fetch(`/api/admin/species/${id}`, { method: 'DELETE' });
    await Promise.all([loadSpeciesCatalog(), loadTestAvatars()]);
  } else if (e.target.classList.contains('species-lock-btn')) {
    const costInput = card.querySelector('.species-cost-input');
    const cost = Number(costInput.value);
    if (!Number.isInteger(cost) || cost < 1) { costInput.focus(); return; }
    e.target.disabled = true;
    e.target.textContent = 'Création sur Twitch...';
    try {
      const res = await fetch(`/api/admin/species/${id}/reward`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cost }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'échec');
      await loadSpeciesCatalog();
    } catch (err) {
      alert(`Échec : ${err.message}`);
      e.target.disabled = false;
      e.target.textContent = 'Verrouiller contre des points';
    }
  } else if (e.target.classList.contains('species-unlock-btn')) {
    if (!confirm('Déverrouiller cet avatar ? Il redevient gratuit pour tout le monde, et la récompense est retirée de Twitch.')) return;
    await fetch(`/api/admin/species/${id}/reward`, { method: 'DELETE' });
    await loadSpeciesCatalog();
  } else if (e.target.classList.contains('species-icons-btn')) {
    await downloadRewardIcons(e.target.dataset.src, e.target.dataset.label);
  }
});

// Twitch exige 3 tailles exactes pour l'icône d'une récompense (28/56/112px), en PNG carré.
// Générées ici côté navigateur (centrées, fond transparent) plutôt que de demander à l'utilisatrice
// de les redimensionner elle-même avec un outil externe — source probable des échecs d'upload.
const REWARD_ICON_SIZES = [28, 56, 112];

function downloadRewardIcons(src, label) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      for (const size of REWARD_ICON_SIZES) {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const scale = Math.min(size / img.width, size / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
        canvas.toBlob((blob) => {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${label}-${size}x${size}.png`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
        }, 'image/png');
      }
      resolve();
    };
    img.onerror = () => { alert('Impossible de charger cette image.'); resolve(); };
    img.src = src;
  });
}

document.getElementById('species-catalog-list')?.addEventListener('change', async (e) => {
  const card = e.target.closest('.cc-card');
  if (!card) return;
  const id = card.dataset.id;

  if (e.target.classList.contains('species-enabled')) {
    const res = await fetch(`/api/admin/species/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: e.target.checked }),
    });
    if (!res.ok) { e.target.checked = !e.target.checked; return; }
    const entry = catalogSpecies.find((s) => s.id === id);
    if (entry) entry.enabled = e.target.checked;
    // Les autres listes d'avatars du dashboard (test des personnages, espèce du Tamagotchi)
    // doivent suivre l'activation/désactivation tout de suite.
    await Promise.all([loadTestAvatars(), loadTamagotchiSpeciesOptions()]);
  } else if (e.target.classList.contains('species-owners')) {
    const res = await fetch(`/api/admin/species/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ owners: e.target.value }),
    });
    if (res.ok) {
      const updated = await res.json();
      const entry = catalogSpecies.find((s) => s.id === id);
      if (entry) entry.owners = updated.owners;
      renderSpeciesCatalog();
    }
  } else if (e.target.classList.contains('species-collection')) {
    const res = await fetch(`/api/admin/species/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ collection: e.target.value }),
    });
    if (res.ok) {
      const updated = await res.json();
      const entry = catalogSpecies.find((s) => s.id === id);
      if (entry) entry.collection = updated.collection;
      renderSpeciesCatalog();
    }
  }
});

loadSpeciesCatalog();

// --- Messages personnalisés (bandeau/panneau) ---
// Mêmes principes que customCommands plus bas : items mutés via leurs propres routes,
// jamais via le formulaire de réglages classique.
// --- Zones de messages personnalisés (bandeau/panneau), plusieurs zones indépendantes ---
// Mutées via leurs propres routes dédiées (jamais via le formulaire de réglages classique),
// donc chaque action ci-dessous recharge juste les réglages plutôt que d'appeler saveSettings().
function messageItemCardHtml(boardId, m) {
  return `
    <div class="cc-card" data-board-id="${boardId}" data-id="${m.id}">
      <div class="cc-card-head">
        ${m.image ? `<img src="/message-media/${m.image}" alt="" style="width:40px;height:40px;object-fit:contain;" />` : ''}
        <div class="cc-card-actions">
          <button type="button" class="msg-delete-btn">Supprimer</button>
        </div>
      </div>
      <div class="cc-card-body">
        <label>Texte <input type="text" class="msg-text-input" maxlength="300" value="${escapeHtmlPanel(m.text)}" /></label>
        <label><input type="checkbox" class="msg-enabled-cb" ${m.enabled ? 'checked' : ''} /> Activé</label>
      </div>
      <div class="cc-card-media-row">
        <span class="cc-status-text">${m.image ? 'Image ajoutée ✅' : 'Aucune image'}</span>
        <label class="sound-upload-btn">Choisir une image<input type="file" class="msg-image-file" accept="image/*" hidden /></label>
        ${m.image ? '<button type="button" class="msg-image-remove-btn">Retirer</button>' : ''}
      </div>
      <div class="cc-card-body">
        <label>Couleur du texte <input type="color" class="msg-textcolor-input" value="${m.textColor}" /></label>
        <label>Calligraphie <select class="msg-fontfamily-select"></select></label>
        <label>Taille <input type="range" class="msg-fontsize-input" min="8" max="60" step="1" value="${m.fontSize}" /><output>${m.fontSize}px</output></label>
        <label>Couleur de fond <input type="color" class="msg-bgcolor-input" value="${m.bgColor}" /></label>
        <label>Opacité du fond (%) <input type="range" class="msg-bgopacity-input" min="0" max="100" step="1" value="${m.bgOpacity}" /><output>${m.bgOpacity}%</output></label>
        <label>Rotation à plat (°) <input type="range" class="msg-rotation-input" min="-180" max="180" step="1" value="${m.rotation}" /><output>${m.rotation}°</output></label>
        <label>Bascule 3D vers le fond (°) <input type="range" class="msg-tilt-input" min="-90" max="90" step="1" value="${m.tilt}" /><output>${m.tilt}°</output></label>
      </div>
    </div>
  `;
}

function boardCardHtml(b) {
  return `
    <div class="cc-card board-card" data-board-id="${b.id}">
      <div class="cc-card-head">
        <input type="text" class="board-label-input" maxlength="40" value="${escapeHtmlPanel(b.label)}" style="font-weight:700;" />
        <div class="cc-card-actions">
          <button type="button" class="board-delete-btn">Supprimer la zone</button>
        </div>
      </div>
      <div class="cc-card-body">
        <label><input type="checkbox" class="board-enabled-cb" ${b.enabled ? 'checked' : ''} /> Activer cette zone</label>
        <label>
          Style
          <select class="board-style-select">
            <option value="ticker" ${b.style === 'ticker' ? 'selected' : ''}>Bandeau défilant</option>
            <option value="panel" ${b.style === 'panel' ? 'selected' : ''}>Panneau (un message à la fois)</option>
          </select>
        </label>
        <label>
          Affichage
          <select class="board-displaymode-select">
            <option value="always" ${b.displayMode === 'always' ? 'selected' : ''}>En permanence</option>
            <option value="interval" ${b.displayMode === 'interval' ? 'selected' : ''}>Par intermittence</option>
          </select>
        </label>
        <label>
          Ordre des messages
          <select class="board-rotationmode-select">
            <option value="sequential" ${b.rotationMode === 'sequential' ? 'selected' : ''}>En liste (dans l'ordre)</option>
            <option value="random" ${b.rotationMode === 'random' ? 'selected' : ''}>Aléatoire</option>
          </select>
        </label>
        <label>
          Effet du texte (si panneau)
          <select class="board-texteffect-select">
            <option value="fade" ${(b.textEffect || 'fade') === 'fade' ? 'selected' : ''}>Fondu</option>
            <option value="typewriter" ${b.textEffect === 'typewriter' ? 'selected' : ''}>Lettre par lettre, puis fondu</option>
          </select>
        </label>
        <label>Toutes les (s, si intermittent) <input type="number" class="board-interval-input" min="10" max="7200" value="${b.intervalSeconds}" /></label>
        <label>Durée d'affichage (s) <input type="number" class="board-duration-input" min="3" max="600" value="${b.showDurationSeconds}" /></label>
        <label>Vitesse de défilement (s, si bandeau) <input type="number" class="board-speed-input" min="3" max="300" value="${b.speedSeconds}" /></label>
        <label>Position horizontale <input type="range" class="board-posx-input" min="0" max="100" step="1" value="${b.position.x}" /><output>${b.position.x}%</output></label>
        <label>Position verticale <input type="range" class="board-posy-input" min="0" max="100" step="1" value="${b.position.y}" /><output>${b.position.y}%</output></label>
        <label>Largeur (bandeau) <input type="range" class="board-width-input" min="5" max="100" step="1" value="${b.position.width}" /><output>${b.position.width}%</output></label>
        <label>Hauteur (bandeau) <input type="range" class="board-height-input" min="5" max="100" step="1" value="${b.position.height}" /><output>${b.position.height}%</output></label>
      </div>
      <h3>Messages de cette zone</h3>
      <div class="cc-list board-items-list">
        ${b.items.length ? b.items.map((m) => messageItemCardHtml(b.id, m)).join('') : '<p class="hint">Aucun message — ajoutes-en un ci-dessous.</p>'}
      </div>
      <label>Nouveau message <input type="text" class="board-new-text-input" maxlength="300" placeholder="Ex : Merci de suivre sur Twitter @missgysmo !" /></label>
      <button type="button" class="board-add-message-btn">➕ Ajouter</button>
      <p class="board-create-status hint" hidden></p>
    </div>
  `;
}

function renderMessageBoards(boards) {
  refreshObsBoardChecks(boards);
  const listEl = document.getElementById('msg-boards-list');
  if (!listEl) return;
  if (!boards.length) {
    listEl.innerHTML = '<p class="hint">Aucune zone pour le moment — crées-en une ci-dessous.</p>';
    return;
  }
  listEl.innerHTML = boards.map(boardCardHtml).join('');
  listEl.querySelectorAll('.msg-fontfamily-select').forEach((select) => {
    const card = select.closest('.cc-card[data-id]');
    const board = boards.find((b) => b.id === card.dataset.boardId);
    const item = board?.items.find((m) => m.id === card.dataset.id);
    select.innerHTML = document.getElementById('msg-fontfamily-options').innerHTML;
    if (item) select.value = item.fontFamily;
  });
}

async function patchBoard(boardId, body) {
  await fetch(`/api/admin/message-boards/${boardId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

async function patchMessage(boardId, itemId, body) {
  await fetch(`/api/admin/message-boards/${boardId}/items/${itemId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

document.getElementById('board-create-btn')?.addEventListener('click', async () => {
  const statusEl = document.getElementById('board-create-status');
  const labelEl = document.getElementById('board-new-label');
  statusEl.hidden = false;
  statusEl.textContent = 'Création...';
  try {
    const res = await fetch('/api/admin/message-boards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label: labelEl.value.trim() }),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || 'échec');
    statusEl.textContent = `"${body.label}" créée — ajoute des messages ci-dessous.`;
    labelEl.value = '';
    await loadSettings();
  } catch (err) {
    statusEl.textContent = `Échec : ${err.message}`;
  }
});

const BOARD_SLIDER_SUFFIX = { 'board-posx-input': '%', 'board-posy-input': '%', 'board-width-input': '%', 'board-height-input': '%' };
const MSG_SLIDER_SUFFIX = { 'msg-fontsize-input': 'px', 'msg-bgopacity-input': '%', 'msg-rotation-input': '°', 'msg-tilt-input': '°' };

document.getElementById('msg-boards-list')?.addEventListener('input', (e) => {
  const boardCls = [...e.target.classList].find((c) => c in BOARD_SLIDER_SUFFIX);
  if (boardCls) {
    e.target.nextElementSibling.textContent = `${e.target.value}${BOARD_SLIDER_SUFFIX[boardCls]}`;
    updatePreviewMarker();
    return;
  }
  const msgCls = [...e.target.classList].find((c) => c in MSG_SLIDER_SUFFIX);
  if (msgCls) e.target.nextElementSibling.textContent = `${e.target.value}${MSG_SLIDER_SUFFIX[msgCls]}`;
});

document.getElementById('msg-boards-list')?.addEventListener('click', async (e) => {
  const boardCard = e.target.closest('.board-card');
  const itemCard = e.target.closest('.cc-card[data-id]');
  const boardId = boardCard?.dataset.boardId;

  if (e.target.classList.contains('board-delete-btn')) {
    if (!confirm('Supprimer cette zone et tous ses messages ?')) return;
    await fetch(`/api/admin/message-boards/${boardId}`, { method: 'DELETE' });
    await loadSettings();
  } else if (e.target.classList.contains('board-add-message-btn')) {
    const input = boardCard.querySelector('.board-new-text-input');
    const statusEl = boardCard.querySelector('.board-create-status');
    const text = input.value.trim();
    if (!text) { input.focus(); return; }
    statusEl.hidden = false;
    statusEl.textContent = 'Ajout...';
    try {
      const res = await fetch(`/api/admin/message-boards/${boardId}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'échec');
      await loadSettings();
    } catch (err) {
      statusEl.textContent = `Échec : ${err.message}`;
    }
  } else if (itemCard && e.target.classList.contains('msg-delete-btn')) {
    if (!confirm('Supprimer ce message ?')) return;
    await fetch(`/api/admin/message-boards/${boardId}/items/${itemCard.dataset.id}`, { method: 'DELETE' });
    await loadSettings();
  } else if (itemCard && e.target.classList.contains('msg-image-remove-btn')) {
    await fetch(`/api/admin/message-boards/${boardId}/items/${itemCard.dataset.id}/image`, { method: 'DELETE' });
    await loadSettings();
  }
});

document.getElementById('msg-boards-list')?.addEventListener('change', async (e) => {
  const boardCard = e.target.closest('.board-card');
  const itemCard = e.target.closest('.cc-card[data-id]');
  if (!boardCard) return;
  const boardId = boardCard.dataset.boardId;

  // Réglages de la zone elle-même (pas d'un message en particulier)
  if (!itemCard) {
    if (e.target.classList.contains('board-label-input')) {
      const label = e.target.value.trim();
      if (!label) { e.target.focus(); return; }
      await patchBoard(boardId, { label });
    } else if (e.target.classList.contains('board-enabled-cb')) {
      await patchBoard(boardId, { enabled: e.target.checked });
    } else if (e.target.classList.contains('board-style-select')) {
      await patchBoard(boardId, { style: e.target.value });
    } else if (e.target.classList.contains('board-displaymode-select')) {
      await patchBoard(boardId, { displayMode: e.target.value });
    } else if (e.target.classList.contains('board-rotationmode-select')) {
      await patchBoard(boardId, { rotationMode: e.target.value });
    } else if (e.target.classList.contains('board-texteffect-select')) {
      await patchBoard(boardId, { textEffect: e.target.value });
    } else if (e.target.classList.contains('board-interval-input')) {
      await patchBoard(boardId, { intervalSeconds: Number(e.target.value) });
    } else if (e.target.classList.contains('board-duration-input')) {
      await patchBoard(boardId, { showDurationSeconds: Number(e.target.value) });
    } else if (e.target.classList.contains('board-speed-input')) {
      await patchBoard(boardId, { speedSeconds: Number(e.target.value) });
    } else if (e.target.classList.contains('board-posx-input')) {
      await patchBoard(boardId, { position: { x: Number(e.target.value) } });
    } else if (e.target.classList.contains('board-posy-input')) {
      await patchBoard(boardId, { position: { y: Number(e.target.value) } });
    } else if (e.target.classList.contains('board-width-input')) {
      await patchBoard(boardId, { position: { width: Number(e.target.value) } });
    } else if (e.target.classList.contains('board-height-input')) {
      await patchBoard(boardId, { position: { height: Number(e.target.value) } });
    }
    return;
  }

  // Réglages d'un message précis dans la zone
  const itemId = itemCard.dataset.id;
  if (e.target.classList.contains('msg-enabled-cb')) {
    await patchMessage(boardId, itemId, { enabled: e.target.checked });
  } else if (e.target.classList.contains('msg-text-input')) {
    const text = e.target.value.trim();
    if (!text) { e.target.focus(); return; }
    await patchMessage(boardId, itemId, { text });
  } else if (e.target.classList.contains('msg-textcolor-input')) {
    await patchMessage(boardId, itemId, { textColor: e.target.value });
  } else if (e.target.classList.contains('msg-fontfamily-select')) {
    await patchMessage(boardId, itemId, { fontFamily: e.target.value });
  } else if (e.target.classList.contains('msg-fontsize-input')) {
    await patchMessage(boardId, itemId, { fontSize: Number(e.target.value) });
  } else if (e.target.classList.contains('msg-bgcolor-input')) {
    await patchMessage(boardId, itemId, { bgColor: e.target.value });
  } else if (e.target.classList.contains('msg-bgopacity-input')) {
    await patchMessage(boardId, itemId, { bgOpacity: Number(e.target.value) });
  } else if (e.target.classList.contains('msg-rotation-input')) {
    await patchMessage(boardId, itemId, { rotation: Number(e.target.value) });
  } else if (e.target.classList.contains('msg-tilt-input')) {
    await patchMessage(boardId, itemId, { tilt: Number(e.target.value) });
  } else if (e.target.classList.contains('msg-image-file')) {
    const file = e.target.files[0];
    if (!file) return;
    const statusText = itemCard.querySelector('.cc-status-text');
    statusText.textContent = 'Envoi...';
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await fetch(`/api/admin/message-boards/${boardId}/items/${itemId}/image`, { method: 'POST', body: formData });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'échec');
      await loadSettings();
    } catch (err) {
      statusText.textContent = `Échec de l'envoi : ${err.message}`;
    }
  }
});

// --- Commandes de tchat personnalisées (soundboard) ---
// Mutées via leurs propres routes dédiées (jamais via le formulaire de réglages classique),
// donc chaque action ci-dessous recharge juste les réglages plutôt que d'appeler saveSettings().
const CC_REACTION_ANIMS = [
  ['burst', '💥 Explosion (texte qui rebondit + emojis)'],
  ['rain', "🌧️ Pluie d'emojis"],
  ['float', '🎈 Envol (emojis qui montent)'],
  ['shake', '😱 Tremblement + flash'],
  ['neon', '✨ Néon clignotant'],
];
const CC_REACTION_TEMPLATES = {
  gg: { label: 'GG', command: '!gg', text: 'GG', emoji: '🎉🏆⭐', animation: 'burst', color: '#ffd166' },
  hype: { label: 'Hype', command: '!hype', text: 'HYPE !', emoji: '🔥⚡💥', animation: 'shake', color: '#ff6b35' },
  love: { label: 'Love', command: '!love', text: 'LOVE', emoji: '💜💕💗', animation: 'float', color: '#c77dff' },
  lol: { label: 'LOL', command: '!lol', text: 'LOL', emoji: '😂🤣', animation: 'rain', color: '#ffe066' },
  rip: { label: 'RIP', command: '!rip', text: 'RIP', emoji: '💀🪦', animation: 'rain', color: '#c9d3e0' },
  wow: { label: 'Wow', command: '!wow', text: 'WOW', emoji: '😱✨', animation: 'neon', color: '#4cc9f0' },
  neige: { label: 'Neige', command: '!neige', text: '', emoji: '❄️❄️❅', animation: 'rain', color: '#ffffff' },
  bravo: { label: 'Bravo', command: '!bravo', text: 'BRAVO !', emoji: '👏🎊', animation: 'burst', color: '#80ed99' },
};

function ccMediaLabel(cmd) {
  if (cmd.type === 'reaction') return cmd.media ? 'Son ajouté ✅' : 'Pas de son (optionnel)';
  if (!cmd.media) return 'Aucun média';
  return cmd.type === 'video' ? 'Vidéo envoyée ✅' : 'Son envoyé ✅';
}

function renderCustomCommands(commands) {
  const listEl = document.getElementById('cc-list');
  if (!listEl) return;
  if (!commands.length) {
    listEl.innerHTML = '<p class="hint">Aucune commande pour le moment — crée-en une ci-dessous.</p>';
    return;
  }
  listEl.innerHTML = commands.map((cmd) => `
    <div class="cc-card" data-id="${cmd.id}">
      <div class="cc-card-head">
        <span class="cc-card-title">${escapeHtmlPanel(cmd.label)}</span>
        <span class="cc-card-command">${escapeHtmlPanel(cmd.command)}</span>
        <span class="cc-badge ${cmd.type === 'video' ? 'cc-badge-video' : 'cc-badge-sound'}">${cmd.type === 'video' ? '🎬 Vidéo + son' : cmd.type === 'reaction' ? '✨ Réaction animée' : '🔔 Son seul'}</span>
        <span class="cc-badge ${cmd.followersAllowed ? '' : 'cc-badge-owner'}">${cmd.followersAllowed ? '👥 Followers, VIP, modos + toi' : '👑 Toi uniquement'}</span>
        <div class="cc-card-actions">
          <button type="button" class="cc-test-btn" ${cmd.media || cmd.type === 'reaction' ? '' : 'disabled'}>Tester</button>
          <button type="button" class="cc-delete-btn">Supprimer</button>
        </div>
      </div>
      <div class="cc-card-body">
        <label><input type="checkbox" class="cc-enabled" ${cmd.enabled ? 'checked' : ''} /> Activée</label>
        <label><input type="checkbox" class="cc-followers" ${cmd.followersAllowed ? 'checked' : ''} /> Followers, VIP et modos autorisés</label>
        <label>Cooldown (s) <input type="number" class="cc-cooldown" min="0" max="300" value="${cmd.cooldownSeconds}" style="width:70px" /></label>
        <label>Volume <input type="range" class="cc-volume" min="0" max="200" step="5" value="${cmd.volume ?? 100}" /><output class="cc-volume-out">${cmd.volume ?? 100}%</output></label>
      </div>
      ${cmd.type === 'reaction' ? `
      <div class="cc-card-body">
        <label>Texte en grand <input type="text" class="cc-rx-text" maxlength="30" value="${escapeHtmlPanel(cmd.text || '')}" placeholder="GG" style="width:110px" /></label>
        <label>Emojis <input type="text" class="cc-rx-emoji" maxlength="24" value="${escapeHtmlPanel(cmd.emoji || '')}" placeholder="🎉⭐" style="width:110px" /></label>
        <label>Animation <select class="cc-rx-anim">${CC_REACTION_ANIMS.map(([v, l]) => `<option value="${v}" ${cmd.animation === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label>Couleur <input type="color" class="cc-rx-color" value="${cmd.color || '#ffd166'}" /></label>
      </div>` : ''}
      <div class="cc-card-media-row">
        <span class="cc-status-text">${ccMediaLabel(cmd)}</span>
        <label class="sound-upload-btn">${cmd.type === 'reaction' ? 'Ajouter un son' : 'Choisir un fichier'}<input type="file" class="cc-media-file" accept="${cmd.type === 'video' ? 'video/*' : 'audio/*'}" hidden /></label>
        ${cmd.media ? '<button type="button" class="cc-media-remove-btn">Retirer</button>' : ''}
      </div>
    </div>
  `).join('');
}

const TAMA_ACTION_LABELS = { feed: '🐾 Nourrir la mascotte', pet: '🐾 Caresser (ou réchauffer l\'œuf)', play: '🐾 Jouer', wash: '🐾 Laver', sleep: '🐾 Dodo / réveil', heal: '🐾 Soigner' };
// Commandes de la mascotte (si elle est activée), au même format que les commandes perso.
function tamagotchiCommandItems(t) {
  if (!t?.enabled) return [];
  const items = Object.entries(t.chatActions || {})
    .filter(([, a]) => a.enabled)
    .map(([id, a]) => ({ command: a.command, label: TAMA_ACTION_LABELS[id] || id }));
  if (t.statusCommand) items.push({ command: t.statusCommand, label: '🐾 État de la mascotte' });
  return items;
}

function renderCommandsListPreview(commands, tamagotchi) {
  const el = document.getElementById('cmdlist-dashboard-preview');
  if (!el) return;
  const active = (commands || []).filter((c) => c.enabled && (c.media || c.type === 'reaction'))
    .concat(tamagotchiCommandItems(tamagotchi));
  if (!active.length) {
    el.innerHTML = '<p class="hint">Aucune commande active pour le moment.</p>';
    return;
  }
  el.innerHTML = active.map((c) => `
    <div class="cmdlist-dashboard-item">
      <span class="cmdlist-dashboard-word">${escapeHtmlPanel(c.command)}</span>
      <span class="cmdlist-dashboard-label">${escapeHtmlPanel(c.label)}</span>
    </div>
  `).join('');
}

// ---------- Bibliothèque de sons intégrée ----------
let soundLibraryAudio = null;
async function loadSoundLibrary() {
  const el = document.getElementById('sound-library');
  if (!el) return;
  const res = await fetch('/api/admin/sound-library');
  if (!res.ok) return;
  const list = await res.json();
  el.innerHTML = list.map((s) => `
    <div class="sound-lib-item">
      <button type="button" class="sound-lib-play" data-url="${s.url}" title="Écouter">▶</button>
      <span class="sound-lib-name">${s.icon} ${escapeHtmlPanel(s.label)}<small>${escapeHtmlPanel(s.command)}</small></span>
      ${s.added
        ? '<span class="sound-lib-added">✅ Ajouté</span>'
        : `<button type="button" class="sound-lib-add" data-id="${s.id}">➕ Ajouter</button>`}
    </div>`).join('');
}
document.getElementById('sound-library')?.addEventListener('click', async (e) => {
  const play = e.target.closest('.sound-lib-play');
  if (play) {
    soundLibraryAudio?.pause();
    soundLibraryAudio = new Audio(play.dataset.url);
    soundLibraryAudio.play().catch(() => {});
    return;
  }
  const addBtn = e.target.closest('.sound-lib-add');
  if (!addBtn) return;
  addBtn.disabled = true;
  const res = await fetch(`/api/admin/sound-library/${addBtn.dataset.id}`, { method: 'POST' });
  const body = await res.json().catch(() => ({}));
  const statusEl = document.getElementById('cc-create-status');
  statusEl.hidden = false;
  statusEl.textContent = res.ok ? `${body.command} ajoutée ✅ — tape-la dans le chat ou ajoute-la à ton Stream Deck.` : `Échec : ${body.error || 'erreur'}`;
  await loadSettings();
  await loadSoundLibrary();
});
loadSoundLibrary();

// Modèles de réactions : crée la commande toute prête et déjà activée.
document.getElementById('cc-reaction-templates')?.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-rx]');
  const tpl = btn && CC_REACTION_TEMPLATES[btn.dataset.rx];
  if (!tpl) return;
  const statusEl = document.getElementById('cc-create-status');
  statusEl.hidden = false;
  try {
    const res = await fetch('/api/admin/custom-commands', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...tpl, type: 'reaction', enabled: true, followersAllowed: true, cooldownSeconds: 15 }),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || 'échec');
    statusEl.textContent = `${tpl.command} créée et activée ✅ — clique « Tester » pour la voir sur l'aperçu.`;
    await loadSettings();
  } catch (err) {
    statusEl.textContent = `Échec : ${err.message}`;
  }
});

document.getElementById('cc-create-btn')?.addEventListener('click', async () => {
  const statusEl = document.getElementById('cc-create-status');
  const label = document.getElementById('cc-new-label').value;
  const command = document.getElementById('cc-new-command').value;
  const type = document.getElementById('cc-new-type').value;
  const followersAllowed = document.getElementById('cc-new-followers').checked;
  const cooldownSeconds = Number(document.getElementById('cc-new-cooldown').value);
  statusEl.hidden = false;
  statusEl.textContent = 'Création...';
  try {
    const res = await fetch('/api/admin/custom-commands', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label, command, type, followersAllowed, cooldownSeconds }),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || 'échec');
    statusEl.textContent = type === 'reaction'
      ? `"${body.label}" créée — règle son texte et ses emojis ci-dessous, puis active-la.`
      : `"${body.label}" créée — ajoute un fichier ci-dessous.`;
    document.getElementById('cc-new-label').value = '';
    document.getElementById('cc-new-command').value = '';
    await loadSettings();
  } catch (err) {
    statusEl.textContent = `Échec : ${err.message}`;
  }
});

document.getElementById('cc-list')?.addEventListener('click', async (e) => {
  const card = e.target.closest('.cc-card');
  if (!card) return;
  const id = card.dataset.id;

  if (e.target.classList.contains('cc-delete-btn')) {
    if (!confirm('Supprimer cette commande ?')) return;
    await fetch(`/api/admin/custom-commands/${id}`, { method: 'DELETE' });
    await loadSettings();
    loadSoundLibrary();
  } else if (e.target.classList.contains('cc-test-btn')) {
    e.target.disabled = true;
    try {
      const res = await fetch(`/api/admin/custom-commands/${id}/test`, { method: 'POST' });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        alert(`Échec du test : ${body.error || 'erreur inconnue'}`);
      }
    } catch (err) {
      alert(`Échec du test : ${err.message}`);
    } finally {
      setTimeout(() => { e.target.disabled = false; }, 1000);
    }
  } else if (e.target.classList.contains('cc-media-remove-btn')) {
    await fetch(`/api/admin/custom-commands/${id}/media`, { method: 'DELETE' });
    await loadSettings();
  }
});

// Affiche le % en direct pendant qu'on bouge le curseur (l'enregistrement se fait au relâchement)
document.getElementById('cc-list')?.addEventListener('input', (e) => {
  if (!e.target.classList.contains('cc-volume')) return;
  const out = e.target.closest('label').querySelector('.cc-volume-out');
  if (out) out.textContent = `${e.target.value}%`;
});

document.getElementById('cc-list')?.addEventListener('change', async (e) => {
  const card = e.target.closest('.cc-card');
  if (!card) return;
  const id = card.dataset.id;

  if (e.target.classList.contains('cc-enabled') || e.target.classList.contains('cc-followers')) {
    await fetch(`/api/admin/custom-commands/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        enabled: card.querySelector('.cc-enabled').checked,
        followersAllowed: card.querySelector('.cc-followers').checked,
      }),
    });
    await loadSettings();
  } else if (e.target.classList.contains('cc-cooldown')) {
    await fetch(`/api/admin/custom-commands/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cooldownSeconds: Number(e.target.value) }),
    });
  } else if (['cc-rx-text', 'cc-rx-emoji', 'cc-rx-anim', 'cc-rx-color'].some((c) => e.target.classList.contains(c))) {
    await fetch(`/api/admin/custom-commands/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: card.querySelector('.cc-rx-text').value,
        emoji: card.querySelector('.cc-rx-emoji').value,
        animation: card.querySelector('.cc-rx-anim').value,
        color: card.querySelector('.cc-rx-color').value,
      }),
    });
    await loadSettings();
  } else if (e.target.classList.contains('cc-volume')) {
    await fetch(`/api/admin/custom-commands/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ volume: Number(e.target.value) }),
    });
  } else if (e.target.classList.contains('cc-media-file')) {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('media', file);
    const statusEl = card.querySelector('.cc-status-text');
    statusEl.textContent = 'Envoi...';
    try {
      const res = await fetch(`/api/admin/custom-commands/${id}/media`, { method: 'POST', body: formData });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'échec');
      await loadSettings();
    } catch (err) {
      statusEl.textContent = `Échec : ${err.message}`;
    }
  }
});

Promise.all([loadTestAvatars(), loadTamagotchiSpeciesOptions(), loadViewerNotes()]).then(loadSettings);
loadPeopleManualList();
loadUnfollowsList();
loadTwitchAuthStatus();
loadHealth();

// Alerte sonore jouée uniquement dans l'app de bureau (ce panel), indépendante des alertes/sons
// configurés pour l'overlay OBS — un petit carillon synthétisé (pas de fichier audio à charger).
let carillonCtx = null;
document.addEventListener('click', () => {
  if (!carillonCtx) carillonCtx = new (window.AudioContext || window.webkitAudioContext)();
  else if (carillonCtx.state === 'suspended') carillonCtx.resume();
}, { once: true });

function jouerCarillonFollow() {
  try {
    const ctx = carillonCtx || (carillonCtx = new (window.AudioContext || window.webkitAudioContext)());
    const notes = [880, 1318.5]; // la5 puis mi6 : petit "ding" ascendant
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + i * 0.12;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.25, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.4);
    });
  } catch (err) {
    console.error('Alerte sonore follow : échec de lecture', err);
  }
}

function connectDesktopAlertSocket() {
  const protocol = location.protocol === 'https:' ? 'wss' : 'ws';
  const ws = new WebSocket(`${protocol}://${location.host}/ws`);
  ws.onmessage = (msg) => {
    const data = JSON.parse(msg.data);
    if (data.type === 'last-event-preview' && data.eventType === 'channel.follow') {
      jouerCarillonFollow();
    }
  };
  ws.onclose = () => setTimeout(connectDesktopAlertSocket, 3000);
  ws.onerror = () => ws.close();
}
connectDesktopAlertSocket();

document.getElementById('logout')?.addEventListener('click', async () => {
  await fetch('/api/admin/logout', { method: 'POST' });
  location.reload();
});

const EVENT_MARKER_LABELS = { follow: 'Follow', subscribe: 'Sub', cheer: 'Cheer', raid: 'Raid' };
const EVENT_MARKER_COLORS = { follow: '#ff5ecb', subscribe: '#ffd633', cheer: '#18dcff', raid: '#ff9f43' };
const TIMER_MARKER_LABELS = { intro: 'Intro', pause: 'Pause/AFK' };
const TIMER_MARKER_COLORS = { intro: '#9147ff', pause: '#2ed573' };

function addPreviewMarker(x, y, label, color) {
  const marker = document.createElement('div');
  marker.className = 'preview-marker';
  marker.style.setProperty('--marker-color', color);
  marker.style.left = `${x}%`;
  marker.style.top = `${y}%`;
  marker.innerHTML = `<span class="preview-marker-label">${label}</span>`;
  previewMarkersEl.appendChild(marker);
}

function addPreviewBox(x, y, width, height, label, color) {
  const box = document.createElement('div');
  box.className = 'preview-box';
  box.style.setProperty('--marker-color', color);
  box.style.left = `${x}%`;
  box.style.top = `${y}%`;
  box.style.width = `${width}%`;
  box.style.height = `${height}%`;
  box.innerHTML = `<span class="preview-marker-label">${label}</span>`;
  previewMarkersEl.appendChild(box);
}

function updatePreviewMarker() {
  const category = document.querySelector('.nav-cat-btn.active')?.dataset.cat;
  previewMarkersEl.innerHTML = '';
  zonePreviewEl.classList.toggle('markers-mode', category !== 'avatars');

  if (category === 'alerts') {
    const activeTab = document.querySelector('.nav-subtabs[data-cat-group="alerts"] .nav-tab-btn.active');
    const type = activeTab?.dataset.tab;
    if (type && eventFields[type]) {
      addPreviewMarker(
        Number(eventFields[type].posX.value),
        Number(eventFields[type].posY.value),
        EVENT_MARKER_LABELS[type],
        EVENT_MARKER_COLORS[type],
      );
    } else if (type === 'shoutout') {
      addPreviewMarker(Number(soCardFields.posX.value), Number(soCardFields.posY.value), 'Fiche shoutout', '#a970ff');
    } else if (type === 'lastevents') {
      for (const evtType of EVENT_TYPES) {
        addPreviewMarker(
          Number(lastEventFields[evtType].posX.value),
          Number(lastEventFields[evtType].posY.value),
          EVENT_MARKER_LABELS[evtType],
          EVENT_MARKER_COLORS[evtType],
        );
      }
    }
  } else if (category === 'tools') {
    const activeTab = document.querySelector('.nav-subtabs[data-cat-group="tools"] .nav-tab-btn.active');
    const tool = activeTab?.dataset.tab;
    if (tool === 'timers') {
      for (const type of TIMER_TYPES) {
        addPreviewMarker(
          Number(timerFields[type].posX.value),
          Number(timerFields[type].posY.value),
          TIMER_MARKER_LABELS[type],
          TIMER_MARKER_COLORS[type],
        );
      }
    } else if (tool === 'graffiti') {
      addPreviewBox(
        Number(graffitiFields.posX.value),
        Number(graffitiFields.posY.value),
        Number(graffitiFields.width.value),
        Number(graffitiFields.height.value),
        'Graffiti',
        '#ff9f43',
      );
    } else if (tool === 'chatoverlay') {
      addPreviewBox(
        Number(chatOverlayFields.posX.value),
        Number(chatOverlayFields.posY.value),
        Number(chatOverlayFields.width.value),
        Number(chatOverlayFields.height.value),
        'Chat',
        '#18dcff',
      );
    } else if (tool === 'activity') {
      addPreviewBox(
        Number(activityFeedFields.posX.value),
        Number(activityFeedFields.posY.value),
        Number(activityFeedFields.width.value),
        Number(activityFeedFields.height.value),
        'Activité récente',
        '#ff5ecb',
      );
    } else if (tool === 'messages') {
      document.querySelectorAll('#msg-boards-list .board-card').forEach((card) => {
        const label = card.querySelector('.board-label-input')?.value || 'Zone';
        addPreviewBox(
          Number(card.querySelector('.board-posx-input').value),
          Number(card.querySelector('.board-posy-input').value),
          Number(card.querySelector('.board-width-input').value),
          Number(card.querySelector('.board-height-input').value),
          label,
          '#2ed573',
        );
      });
    } else if (tool === 'followlist') {
      addPreviewBox(
        Number(followListFields.posX.value),
        Number(followListFields.posY.value),
        Number(followListFields.width.value),
        Number(followListFields.height.value),
        'Followers/Subs',
        '#2ed573',
      );
    } else if (tool === 'tamagotchi') {
      addPreviewMarker(
        Number(tamagotchiFields.posX.value),
        Number(tamagotchiFields.posY.value),
        'Mascotte',
        '#ffd633',
      );
    } else if (tool === 'raidcard') {
      addPreviewMarker(
        Number(raidCardFields.posX.value),
        Number(raidCardFields.posY.value),
        'Fiche raid',
        '#ff9f43',
      );
    } else if (tool === 'nowplaying') {
      addPreviewBox(
        Number(nowPlayingFields.posX.value),
        Number(nowPlayingFields.posY.value),
        Number(nowPlayingFields.width.value),
        Number(nowPlayingFields.height.value),
        'Musique',
        '#2ed573',
      );
    } else if (tool === 'customcommands') {
      addPreviewBox(
        Number(ccPlayerFields.posX.value),
        Number(ccPlayerFields.posY.value),
        Number(ccPlayerFields.width.value),
        Number(ccPlayerFields.height.value),
        'Vidéo commande',
        '#ff6ec7',
      );
      addPreviewBox(
        Number(cmdListFields.posX.value),
        Number(cmdListFields.posY.value),
        Number(cmdListFields.width.value),
        Number(cmdListFields.height.value),
        'Liste commandes',
        '#9147ff',
      );
    }
  }
}

function selectTab(btn) {
  document.querySelectorAll('.nav-tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
  document.querySelectorAll('[data-nav-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.navPanel !== btn.dataset.tab;
  });
  updatePreviewMarker();
}

document.querySelectorAll('.nav-tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => selectTab(btn));
});

const avatarSizeFieldset = document.getElementById('avatar-size-fieldset');

document.querySelectorAll('.nav-cat-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-cat-btn').forEach((b) => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.nav-subtabs').forEach((group) => {
      group.hidden = group.dataset.catGroup !== btn.dataset.cat;
    });
    const firstTab = document.querySelector(`.nav-subtabs[data-cat-group="${btn.dataset.cat}"] .nav-tab-btn`);
    if (firstTab) selectTab(firstTab);
    // la taille des avatars ne concerne que la catégorie Avatars
    avatarSizeFieldset.hidden = btn.dataset.cat !== 'avatars';
    // la catégorie Contenu (générateur de titres) n'a pas de position à visualiser sur l'écran de stream
    settingsLayoutEl.classList.toggle('no-sidebar', btn.dataset.cat === 'content');
    updatePreviewMarker();
  });
});

const spriteFlipFields = { 'mon-avatar': document.getElementById('ownerFlip') };
const spriteFlipSaved = {};

async function loadTestAvatars() {
  // /api/admin/species (pas /api/species) : la liste de test doit inclure même les avatars
  // verrouillés par points, pour pouvoir les prévisualiser/régler le flip avant de les proposer.
  // Les avatars désactivés dans le catalogue n'y apparaissent pas.
  const res = await fetch('/api/admin/species');
  const list = (await res.json()).filter((s) => !s.reserved && s.enabled);
  const container = document.getElementById('test-avatar-list');
  // Reconstruite à chaque changement du catalogue : on garde l'état des cases déjà affichées
  // (même non enregistré) et on oublie celles des avatars qui ne sont plus listés.
  for (const id of Object.keys(spriteFlipFields)) {
    if (id === 'mon-avatar') continue;
    spriteFlipSaved[id] = spriteFlipFields[id].checked;
    delete spriteFlipFields[id];
  }
  container.innerHTML = '';
  list.forEach((s) => {
    const row = document.createElement('div');
    row.className = 'test-avatar-row';
    row.innerHTML = `
      <span>${s.label}</span>
      <label class="test-avatar-flip-label">
        <input type="checkbox" class="test-avatar-flip" data-species="${s.id}" />
        Inverser l'orientation
      </label>
      <button type="button" class="test-avatar-show" data-species="${s.id}">Faire apparaître</button>
      <button type="button" class="test-avatar-hide" data-species="${s.id}">Retirer</button>
    `;
    container.appendChild(row);
    spriteFlipFields[s.id] = row.querySelector('.test-avatar-flip');
    spriteFlipFields[s.id].checked = !!spriteFlipSaved[s.id];
  });
  container.querySelectorAll('.test-avatar-show').forEach((btn) => {
    btn.addEventListener('click', () => fetch(`/api/admin/test-avatar/${btn.dataset.species}`, { method: 'POST' }));
  });
  container.querySelectorAll('.test-avatar-hide').forEach((btn) => {
    btn.addEventListener('click', () => fetch(`/api/admin/test-avatar/${btn.dataset.species}`, { method: 'DELETE' }));
  });
  container.querySelectorAll('.test-avatar-flip').forEach((cb) => {
    cb.addEventListener('change', () => {
      form.requestSubmit();
    });
  });
  return list;
}

document.getElementById('clear-test-avatars').addEventListener('click', () => {
  fetch('/api/admin/test-avatar', { method: 'DELETE' });
});

document.getElementById('graffiti-reset-btn').addEventListener('click', () => {
  fetch('/api/admin/canvas/reset', { method: 'POST' });
});

// Réduit l'image si elle dépasse 1920x1080 (sans la déformer), en WebP pour rester légère
// (PNG si le navigateur ne sait pas encoder le WebP).
function toStreamFormat(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1920 / img.naturalWidth, 1080 / img.naturalHeight);
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * scale));
      c.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const g = c.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob((blob) => {
        if (blob) return resolve(blob);
        c.toBlob((png) => (png ? resolve(png) : reject(new Error('conversion impossible'))), 'image/png');
      }, 'image/webp', 0.9);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image illisible')); };
    img.src = url;
  });
}

function renderGraffitiTemplates(templates) {
  const listEl = document.getElementById('graffiti-templates-list');
  if (!listEl) return;
  if (!templates.length) {
    listEl.innerHTML = '<p class="hint">Aucun modèle pour le moment.</p>';
    return;
  }
  listEl.innerHTML = templates.map((t) => `
    <div class="cc-card" data-id="${t.id}">
      <div class="cc-card-head">
        <img src="/graffiti-templates/${escapeHtmlPanel(t.image)}" alt="" style="height:40px;border-radius:4px" />
        <span class="cc-card-title">${escapeHtmlPanel(t.label)}</span>
        <div class="cc-card-actions">
          <button type="button" class="graffiti-template-remove-btn">Supprimer</button>
        </div>
      </div>
    </div>
  `).join('');
}

async function loadGraffitiTemplates() {
  const res = await fetch('/api/admin/graffiti-templates');
  if (!res.ok) return;
  const data = await res.json();
  renderGraffitiTemplates(data.templates);
}
loadGraffitiTemplates();

document.getElementById('graffiti-template-file')?.addEventListener('change', async () => {
  const fileEl = document.getElementById('graffiti-template-file');
  const file = fileEl.files[0];
  if (!file) return;
  const statusEl = document.getElementById('graffiti-template-status');
  statusEl.hidden = false;
  statusEl.textContent = 'Envoi...';
  const formData = new FormData();
  formData.append('label', document.getElementById('graffiti-template-label').value);
  try {
    const blob = await toStreamFormat(file);
    formData.append('image', blob, blob.type === 'image/webp' ? 'modele.webp' : 'modele.png');
    const res = await fetch('/api/admin/graffiti-templates', { method: 'POST', body: formData });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || 'échec');
    statusEl.textContent = 'Modèle ajouté.';
    document.getElementById('graffiti-template-label').value = '';
    loadGraffitiTemplates();
  } catch (err) {
    statusEl.textContent = `Échec de l'envoi : ${err.message}`;
  } finally {
    fileEl.value = '';
  }
});

document.getElementById('graffiti-templates-list')?.addEventListener('click', async (e) => {
  const card = e.target.closest('.cc-card');
  if (!card) return;
  const id = card.dataset.id;

  if (e.target.classList.contains('graffiti-template-remove-btn')) {
    if (!confirm('Supprimer ce modèle ?')) return;
    await fetch(`/api/admin/graffiti-templates/${id}`, { method: 'DELETE' });
    loadGraffitiTemplates();
  }
});

// Sons des alertes : un est tiré au hasard à chaque alerte (voir pickAlertSound() côté overlay).
let eventSoundPreview = null;
function renderEventSounds(type, sounds) {
  const listEl = eventFields[type].soundsList;
  if (!sounds.length) {
    listEl.innerHTML = '<p class="hint">Aucun son pour le moment.</p>';
    return;
  }
  listEl.innerHTML = sounds.map((filename, i) => `
    <div class="cc-card" data-filename="${escapeHtmlPanel(filename)}">
      <div class="cc-card-head">
        <span class="cc-card-title">🔊 Son ${i + 1}</span>
        <div class="cc-card-actions">
          <button type="button" class="event-sound-play-btn">▶ Écouter</button>
          <button type="button" class="event-sound-remove-btn">Retirer</button>
        </div>
      </div>
    </div>
  `).join('');
}

// Galerie d'images des alertes (follow/sub/cheer/raid/don) : une image est tirée au hasard dans la
// liste à chaque alerte (voir showEvent() côté overlay).
const EVENT_IMAGE_TYPES = ['follow', 'subscribe', 'cheer', 'raid', 'donation'];
const eventImagesFields = {};
for (const type of EVENT_IMAGE_TYPES) {
  eventImagesFields[type] = {
    list: document.getElementById(`evt-${type}-images-list`),
    file: document.getElementById(`evt-${type}-images-file`),
    status: document.getElementById(`evt-${type}-images-status`),
  };
}

function renderEventImages(type, images) {
  const listEl = eventImagesFields[type].list;
  if (!images.length) {
    listEl.innerHTML = '<p class="hint">Aucune image pour le moment.</p>';
    return;
  }
  listEl.innerHTML = images.map((filename) => `
    <div class="cc-card" data-filename="${escapeHtmlPanel(filename)}">
      <div class="cc-card-head">
        <img src="/event-images/${escapeHtmlPanel(filename)}" alt="" style="height:40px;border-radius:4px" />
        <div class="cc-card-actions">
          <button type="button" class="event-image-remove-btn">Retirer</button>
        </div>
      </div>
    </div>
  `).join('');
}

for (const type of EVENT_IMAGE_TYPES) {
  eventImagesFields[type].file.addEventListener('change', async () => {
    const file = eventImagesFields[type].file.files[0];
    if (!file) return;
    const statusEl = eventImagesFields[type].status;
    statusEl.hidden = false;
    statusEl.textContent = 'Envoi...';
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await fetch(`/api/admin/event-images/${type}`, { method: 'POST', body: formData });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'échec');
      statusEl.textContent = 'Image ajoutée.';
      renderEventImages(type, body.images);
    } catch (err) {
      statusEl.textContent = `Échec de l'envoi : ${err.message}`;
    } finally {
      eventImagesFields[type].file.value = '';
    }
  });

  eventImagesFields[type].list.addEventListener('click', async (e) => {
    if (!e.target.classList.contains('event-image-remove-btn')) return;
    const filename = e.target.closest('.cc-card').dataset.filename;
    const res = await fetch(`/api/admin/event-images/${type}/${encodeURIComponent(filename)}`, { method: 'DELETE' });
    if (res.ok) renderEventImages(type, (await res.json()).images);
  });
}

for (const type of EVENT_TYPES) {
  eventFields[type].soundFile.addEventListener('change', async () => {
    const files = [...eventFields[type].soundFile.files];
    if (!files.length) return;
    const statusEl = eventFields[type].soundsStatus;
    statusEl.hidden = false;
    const failures = [];
    for (const [i, file] of files.entries()) {
      statusEl.textContent = `Envoi ${i + 1}/${files.length}...`;
      const formData = new FormData();
      formData.append('sound', file);
      try {
        const res = await fetch(`/api/admin/event-sounds/${type}`, { method: 'POST', body: formData });
        const body = await res.json();
        if (!res.ok) throw new Error(body.error || 'échec');
        renderEventSounds(type, body.sounds);
      } catch (err) {
        failures.push(`${file.name} : ${err.message}`);
      }
    }
    statusEl.textContent = failures.length
      ? `Échec pour ${failures.join(' ; ')}`
      : (files.length > 1 ? `${files.length} sons ajoutés.` : 'Son ajouté.');
    eventFields[type].soundFile.value = '';
  });

  eventFields[type].soundsList.addEventListener('click', async (e) => {
    const card = e.target.closest('.cc-card');
    if (!card) return;
    const filename = card.dataset.filename;
    if (e.target.classList.contains('event-sound-play-btn')) {
      if (eventSoundPreview) eventSoundPreview.pause();
      eventSoundPreview = new Audio(`/sounds/${filename}`);
      eventSoundPreview.play().catch(() => {});
    } else if (e.target.classList.contains('event-sound-remove-btn')) {
      const res = await fetch(`/api/admin/event-sounds/${type}/${encodeURIComponent(filename)}`, { method: 'DELETE' });
      if (res.ok) renderEventSounds(type, (await res.json()).sounds);
    }
  });
}

document.querySelectorAll('.timer-start-btn').forEach((btn) => {
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    try {
      await saveSettings();
      await fetch(`/api/admin/timer/${btn.dataset.timer}/start`, { method: 'POST' });
    } finally {
      btn.disabled = false;
    }
  });
});

document.querySelectorAll('.timer-stop-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    fetch(`/api/admin/timer/${btn.dataset.timer}/stop`, { method: 'POST' });
  });
});

document.querySelectorAll('.test-event-btn').forEach((btn) => {
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    const original = btn.textContent;
    btn.textContent = 'Envoi...';
    try {
      await fetch(`/api/admin/test-event/${btn.dataset.type}`, { method: 'POST' });
    } finally {
      btn.textContent = original;
      btn.disabled = false;
    }
  });
});

document.querySelectorAll('.test-lastevent-btn').forEach((btn) => {
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    const original = btn.textContent;
    btn.textContent = 'Envoi...';
    try {
      await fetch(`/api/admin/test-last-event/${btn.dataset.type}`, { method: 'POST' });
    } finally {
      btn.textContent = original;
      btn.disabled = false;
    }
  });
});

document.querySelectorAll('.clear-lastevent-btn').forEach((btn) => {
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    try {
      await fetch(`/api/admin/test-last-event/${btn.dataset.type}/clear`, { method: 'POST' });
    } finally {
      btn.disabled = false;
    }
  });
});

// Saisie manuelle (persistée) : pour les données que Twitch ne fournit pas rétroactivement
// (raids, bits, subs — aucune date interrogeable), ou pour corriger à la main.
document.querySelectorAll('.manual-lastevent-btn').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const type = btn.dataset.type;
    const userEl = document.querySelector(`.manual-lastevent-user[data-type="${type}"]`);
    const extraEl = document.querySelector(`.manual-lastevent-extra[data-type="${type}"]`);
    const user = userEl.value.trim();
    if (!user) { userEl.focus(); return; }
    const body = { user };
    if (extraEl && type === 'cheer') body.bits = Number(extraEl.value) || 0;
    if (extraEl && type === 'raid') body.viewers = Number(extraEl.value) || 0;
    if (extraEl && type === 'donation') body.amount = Number(extraEl.value) || 0;

    btn.disabled = true;
    const original = btn.textContent;
    btn.textContent = 'Envoi...';
    try {
      const res = await fetch(`/api/admin/last-event/${type}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(`Échec : ${data.error || 'erreur inconnue'}`);
      } else {
        userEl.value = '';
        if (extraEl) extraEl.value = '';
      }
    } catch (err) {
      alert(`Échec : ${err.message}`);
    } finally {
      btn.textContent = original;
      btn.disabled = false;
    }
  });
});


// ---------- Allées et venues ----------
let attendanceState = null;
let attendanceSort = { key: 'streams', dir: -1 };
let attendanceOpen = null;

const fmtDuration = (ms) => {
  const min = Math.round(ms / 60000);
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}`;
};
const fmtDateTime = (ts) => (ts ? new Date(ts).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—');
const streamLabel = (s) => `${new Date(s.startedAt).toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit', month: '2-digit' })} ${new Date(s.startedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}${s.title ? ` — ${s.title}` : ''}${s.endedAt ? '' : ' (en cours)'}`;

async function loadAttendance() {
  try {
    const res = await fetch('/api/admin/attendance');
    if (!res.ok) return;
    attendanceState = await res.json();
    renderAttendance();
  } catch { /* hors ligne, on réessaie au prochain tour */ }
}

function attendanceRows() {
  const { viewers } = attendanceState;
  const streamFilter = document.getElementById('attendance-stream').value;
  const query = document.getElementById('attendance-search').value.trim().toLowerCase();
  return viewers.map((v) => {
    const entries = Object.entries(v.perStream).filter(([sid]) => !streamFilter || sid === streamFilter).map(([, e]) => e);
    if (!entries.length) return null;
    const sum = (k) => entries.reduce((n, e) => n + (e[k] || 0), 0);
    return {
      v, name: v.displayName || v.login, streams: entries.length, joins: sum('joins'), parts: sum('parts'),
      messages: sum('messages'), presence: sum('presenceMs'), last: Math.max(...entries.map((e) => e.lastAt || 0)),
    };
  }).filter((r) => r && (!query || r.v.login.includes(query) || r.name.toLowerCase().includes(query)));
}

function renderAttendance() {
  if (!attendanceState) return;
  const { live, streams, ignored, twitchatKey } = attendanceState;
  const current = streams.find((s) => !s.endedAt);
  document.getElementById('attendance-status').textContent = live && current
    ? `🔴 En live depuis ${new Date(current.startedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} — ${attendanceState.viewers.filter((v) => v.here).length} viewer(s) dans le salon. ${streams.length} stream(s) enregistré(s).`
    : `⚫ Hors live — le comptage reprend au prochain live. ${streams.length} stream(s) enregistré(s).`;

  const sel = document.getElementById('attendance-stream');
  const prev = sel.value;
  sel.innerHTML = `<option value="">Tous les streams</option>${streams.map((s) => `<option value="${escapeHtmlPanel(s.id)}">${escapeHtmlPanel(streamLabel(s))}</option>`).join('')}`;
  if ([...sel.options].some((o) => o.value === prev)) sel.value = prev;

  const ta = document.getElementById('attendance-ignored');
  if (document.activeElement !== ta) ta.value = ignored.join('\n');
  document.getElementById('attendance-twitchat-url').value = `${location.origin}/api/attendance/twitchat?key=${twitchatKey}&event=join&user=PSEUDO`;

  const rows = attendanceRows();
  const { key, dir } = attendanceSort;
  rows.sort((a, b) => (key === 'name' ? a.name.localeCompare(b.name) * -dir : (a[key] - b[key]) * dir) || a.name.localeCompare(b.name));
  document.querySelectorAll('.attendance-table th').forEach((th) => {
    th.classList.toggle('sorted', th.dataset.sort === key);
    th.dataset.dir = th.dataset.sort === key ? (dir < 0 ? '▼' : '▲') : '';
  });

  const streamById = Object.fromEntries(streams.map((s) => [s.id, s]));
  const body = document.getElementById('attendance-body');
  if (!rows.length) {
    body.innerHTML = '<tr><td colspan="7" class="hint">Aucun passage enregistré pour le moment.</td></tr>';
    return;
  }
  body.innerHTML = rows.map((r) => {
    const open = attendanceOpen === r.v.login;
    const detail = open ? `<tr class="attendance-detail"><td colspan="7">${Object.entries(r.v.perStream)
      .sort(([a], [b]) => (streamById[b]?.startedAt || 0) - (streamById[a]?.startedAt || 0))
      .map(([sid, e]) => `<div>${escapeHtmlPanel(streamById[sid] ? streamLabel(streamById[sid]) : sid)} : <b>${e.joins}</b> arrivée(s), <b>${e.parts}</b> départ(s), ${e.messages} message(s), ${fmtDuration(e.presenceMs)} de présence</div>`).join('')}
      <button type="button" class="attendance-remove" data-login="${escapeHtmlPanel(r.v.login)}">Effacer ce viewer</button>
      <button type="button" class="attendance-ignore" data-login="${escapeHtmlPanel(r.v.login)}">Ignorer (bot)</button></td></tr>` : '';
    return `<tr class="attendance-row${open ? ' open' : ''}" data-login="${escapeHtmlPanel(r.v.login)}">
      <td>${r.v.here ? '🟢 ' : ''}${escapeHtmlPanel(r.name)}</td><td>${r.streams}</td><td>${r.joins}</td><td>${r.parts}</td>
      <td>${r.messages}</td><td>${fmtDuration(r.presence)}</td><td>${fmtDateTime(r.last)}</td></tr>${detail}`;
  }).join('');
}

document.querySelectorAll('.attendance-table th').forEach((th) => th.addEventListener('click', () => {
  const key = th.dataset.sort;
  attendanceSort = { key, dir: attendanceSort.key === key ? -attendanceSort.dir : (key === 'name' ? 1 : -1) };
  renderAttendance();
}));
document.getElementById('attendance-stream')?.addEventListener('change', renderAttendance);
document.getElementById('attendance-search')?.addEventListener('input', renderAttendance);
document.getElementById('attendance-body')?.addEventListener('click', async (e) => {
  const btn = e.target.closest('button');
  if (btn) {
    const login = btn.dataset.login;
    if (btn.classList.contains('attendance-remove')) {
      if (!confirm(`Effacer tous les passages de ${login} ?`)) return;
      const res = await fetch(`/api/admin/attendance/viewer/${encodeURIComponent(login)}`, { method: 'DELETE' });
      if (res.ok) { attendanceState = await res.json(); renderAttendance(); }
    } else if (btn.classList.contains('attendance-ignore')) {
      const res = await fetch('/api/admin/attendance/ignored', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ list: [...attendanceState.ignored, login] }),
      });
      if (res.ok) { attendanceState = await res.json(); renderAttendance(); }
    }
    return;
  }
  const row = e.target.closest('.attendance-row');
  if (!row) return;
  attendanceOpen = attendanceOpen === row.dataset.login ? null : row.dataset.login;
  renderAttendance();
});
document.getElementById('attendance-ignored-save')?.addEventListener('click', async () => {
  const list = document.getElementById('attendance-ignored').value.split(/[\s,;]+/).filter(Boolean);
  const res = await fetch('/api/admin/attendance/ignored', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ list }),
  });
  if (res.ok) { attendanceState = await res.json(); renderAttendance(); }
});
document.getElementById('attendance-twitchat-copy')?.addEventListener('click', () => {
  const input = document.getElementById('attendance-twitchat-url');
  navigator.clipboard?.writeText(input.value).catch(() => { input.select(); document.execCommand('copy'); });
});

// Rafraîchi toutes les 30 s tant que l'onglet est affiché
document.querySelector('.nav-tab-btn[data-tab="attendance"]')?.addEventListener('click', loadAttendance);
setInterval(() => {
  const panel = document.querySelector('[data-nav-panel="attendance"]');
  if (panel && !panel.hidden && !document.hidden) loadAttendance();
}, 30 * 1000);
loadAttendance();

// Derniers événements : « Remettre droit » remet rotation / bascule / pivot à 0 (enregistrer ensuite).
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.reset-lastevent-orient');
  if (!btn) return;
  const f = lastEventFields[btn.dataset.type];
  for (const k of ['rotation', 'tilt', 'turn']) { f[k].value = 0; f[`${k}Out`].textContent = '0°'; }
});
