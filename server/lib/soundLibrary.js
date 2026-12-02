// Bibliothèque de sons intégrée (fichiers générés par scripts/generate-sounds.js dans public/sound-library).
// Dans le dashboard, un clic crée la commande de tchat correspondante avec son son déjà attaché.
const path = require('path');

const SOUND_LIBRARY_DIR = path.join(__dirname, '..', '..', 'public', 'sound-library');

const SOUND_LIBRARY = [
  { id: 'fouet', label: 'Coup de fouet', command: '!fouet', icon: '🪢' },
  { id: 'badumtss', label: 'Ba-dum-tss', command: '!badumtss', icon: '🥁' },
  { id: 'klaxon', label: 'Klaxon', command: '!klaxon', icon: '📯' },
  { id: 'boing', label: 'Boing', command: '!boing', icon: '🌀' },
  { id: 'fail', label: 'Trombone triste', command: '!fail', icon: '🎺' },
  { id: 'tada', label: 'Ta-da !', command: '!tada', icon: '🎊' },
  { id: 'ding', label: 'Ding', command: '!ding', icon: '🔔' },
  { id: 'pop', label: 'Pop', command: '!pop', icon: '🫧' },
  { id: 'pew', label: 'Pew pew', command: '!pew', icon: '🔫' },
  { id: 'piece', label: 'Pièce', command: '!piece', icon: '🪙' },
  { id: 'roulement', label: 'Roulement de tambour', command: '!roulement', icon: '🥁' },
  { id: 'applaudir', label: 'Applaudissements', command: '!applaudir', icon: '👏' },
  { id: 'criquet', label: 'Criquets (silence gênant)', command: '!criquet', icon: '🦗' },
];

module.exports = { SOUND_LIBRARY, SOUND_LIBRARY_DIR };
