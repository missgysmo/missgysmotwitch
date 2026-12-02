const express = require('express');
const { ACTION_IDS } = require('../tamagotchiService');

// Dashboard : état en direct de la mascotte + boutons pour s'en occuper soi-même (sans cooldown).
function createTamagotchiRouter({ requireAdmin, tamagotchi }) {
  const router = express.Router();

  router.get('/api/admin/tamagotchi', requireAdmin, (req, res) => {
    res.json({ state: tamagotchi.getState() });
  });

  router.post('/api/admin/tamagotchi/action/:act', requireAdmin, (req, res) => {
    if (!ACTION_IDS.includes(req.params.act)) return res.status(400).json({ error: 'Action inconnue.' });
    const result = tamagotchi.act(req.params.act, { user: null });
    res.json({ ...result, state: tamagotchi.getState() });
  });

  // Ancien bouton "Nourrir la mascotte"
  router.post('/api/admin/tamagotchi/feed', requireAdmin, (req, res) => {
    const result = tamagotchi.act('feed', { user: null });
    res.json({ ...result, mood: tamagotchi.getMood(), state: tamagotchi.getState() });
  });

  router.post('/api/admin/tamagotchi/reset', requireAdmin, (req, res) => {
    res.json({ ok: true, state: tamagotchi.reset() });
  });

  return router;
}

module.exports = { createTamagotchiRouter };
