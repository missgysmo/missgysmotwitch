const express = require('express');
const { ACTION_IDS } = require('../tamagotchiService');

// Dashboard : état en direct de la mascotte + boutons pour s'en occuper soi-même (sans cooldown).
function createTamagotchiRouter({ requireAdmin, tamagotchi, tamagotchiRewards }) {
  const router = express.Router();

  router.get('/api/admin/tamagotchi', requireAdmin, (req, res) => {
    res.json({ state: tamagotchi.getState(), live: tamagotchi.isLive(), rewards: tamagotchiRewards?.status() || null });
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

  // Récap des échanges de points de chaîne de la mascotte
  router.get('/api/admin/tamagotchi/stats', requireAdmin, (req, res) => {
    res.json(tamagotchiRewards ? tamagotchiRewards.stats() : { users: [], totals: { uses: 0, spent: 0, refunded: 0, actions: {} } });
  });
  router.post('/api/admin/tamagotchi/stats/reset', requireAdmin, (req, res) => {
    tamagotchiRewards?.resetStats();
    res.json({ ok: true });
  });

  router.post('/api/admin/tamagotchi/reset', requireAdmin, (req, res) => {
    res.json({ ok: true, state: tamagotchi.reset() });
  });

  return router;
}

module.exports = { createTamagotchiRouter };
