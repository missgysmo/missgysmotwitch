const { spawn } = require('child_process');

// Raccourcis PC du Stream Deck : uniquement quand le bot tourne sur le PC de la streameuse (Windows).
// Rien de ce qui arrive d'une requête n'est exécuté tel quel : un bouton ne fait que rejouer
// l'action enregistrée dans sa config (routes/deck.js), et les touches passent par une liste fermée
// de noms → codes clavier (seuls des nombres atteignent PowerShell).

const isWindows = process.platform === 'win32';

// Codes "virtual-key" Windows. Les touches marquées EXT ont besoin du drapeau "touche étendue".
const VK = {
  ctrl: 0x11, shift: 0x10, alt: 0x12, win: 0x5b,
  enter: 0x0d, esc: 0x1b, space: 0x20, tab: 0x09, backspace: 0x08,
  delete: 0x2e, insert: 0x2d, home: 0x24, end: 0x23, pageup: 0x21, pagedown: 0x22,
  up: 0x26, down: 0x28, left: 0x25, right: 0x27, printscreen: 0x2c, pause: 0x13,
  playpause: 0xb3, next: 0xb0, prev: 0xb1, stop: 0xb2,
  volumeup: 0xaf, volumedown: 0xae, mute: 0xad,
};
const ALIASES = {
  control: 'ctrl', ctl: 'ctrl', maj: 'shift', windows: 'win', cmd: 'win', entree: 'enter', entrée: 'enter',
  echap: 'esc', escape: 'esc', espace: 'space', suppr: 'delete', del: 'delete', haut: 'up', bas: 'down',
  gauche: 'left', droite: 'right', retour: 'backspace', 'impr': 'printscreen', lecture: 'playpause',
  suivant: 'next', precedent: 'prev', précédent: 'prev', 'volume+': 'volumeup', 'volume-': 'volumedown',
};
const EXTENDED = new Set([0x2e, 0x2d, 0x24, 0x23, 0x21, 0x22, 0x26, 0x28, 0x25, 0x27, 0x5b,
  0xb3, 0xb0, 0xb1, 0xb2, 0xaf, 0xae, 0xad]);
for (let i = 0; i < 26; i++) VK[String.fromCharCode(97 + i)] = 0x41 + i; // a-z
for (let i = 0; i <= 9; i++) {
  VK[String(i)] = 0x30 + i; // 0-9
  VK[`num${i}`] = 0x60 + i; // pavé numérique
}
for (let i = 1; i <= 24; i++) VK[`f${i}`] = 0x6f + i; // F1-F24

// "ctrl+shift+m" → [0x11, 0x10, 0x4d] ; lève une erreur lisible si une touche est inconnue.
function parseKeys(combo) {
  const names = String(combo || '').toLowerCase().split('+').map((k) => k.trim()).filter(Boolean);
  if (!names.length) throw new Error('Aucune touche indiquée.');
  if (names.length > 5) throw new Error('5 touches maximum par raccourci.');
  return names.map((n) => {
    const vk = VK[ALIASES[n] || n];
    if (vk === undefined) throw new Error(`Touche inconnue : « ${n} ».`);
    return vk;
  });
}

function ensureWindows() {
  if (!isWindows) throw new Error('Les raccourcis PC ne marchent que quand le bot tourne sur ton PC Windows.');
}

function runPowerShell(script) {
  return new Promise((resolve, reject) => {
    const ps = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', script], {
      windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'],
    });
    let stderr = '';
    ps.stderr.on('data', (c) => { stderr += c; });
    ps.on('error', reject);
    ps.on('close', (code) => (code === 0 ? resolve() : reject(new Error(stderr.trim() || `PowerShell a échoué (${code})`))));
  });
}

// Appuie sur toutes les touches dans l'ordre, puis les relâche dans l'ordre inverse (comme une vraie
// combinaison). Les touches vont à la fenêtre active — ou à l'appli concernée si c'est un raccourci global
// (raccourcis OBS, Discord, touches multimédia…).
async function sendKeys(combo) {
  ensureWindows();
  const vks = parseKeys(combo);
  const flag = (vk, up) => (EXTENDED.has(vk) ? 1 : 0) | (up ? 2 : 0);
  const down = vks.map((vk) => `[D.K]::keybd_event(${vk},0,${flag(vk, false)},[UIntPtr]::Zero)`);
  const up = [...vks].reverse().map((vk) => `[D.K]::keybd_event(${vk},0,${flag(vk, true)},[UIntPtr]::Zero)`);
  const script = [
    "Add-Type -Namespace D -Name K -MemberDefinition '[DllImport(\"user32.dll\")] public static extern void keybd_event(byte v, byte s, uint f, System.UIntPtr e);'",
    ...down, 'Start-Sleep -Milliseconds 40', ...up,
  ].join('; ');
  await runPowerShell(script);
}

// Ouvre un site (https://…), un programme (.exe), un raccourci (.lnk) ou un fichier, comme un
// double-clic. explorer.exe reçoit la cible comme UN argument : pas d'interprétation par un shell.
function openTarget(target) {
  ensureWindows();
  const t = String(target || '').trim();
  if (!t) throw new Error('Aucun programme ou site indiqué.');
  const child = spawn('explorer.exe', [t], { detached: true, stdio: 'ignore', windowsHide: false });
  child.on('error', () => {});
  child.unref();
}

module.exports = { isWindows, parseKeys, sendKeys, openTarget };
