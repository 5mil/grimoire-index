/**
 * grimoire/api.js
 * Unified REST endpoints: /api/v1/grimoire/*
 */

const express = require('express');
const router  = express.Router();

module.exports = function(grimoire) {
  // System health
  router.get('/status', async (req, res) => {
    const [dirStatus, poolStatus] = await Promise.allSettled([
      grimoire.dir.get('/api/v1/pool/status'),
      grimoire.pool.get('/api/v1/pool/status')
    ]);
    res.json({
      grimoire: 'active',
      dir:  dirStatus.status  === 'fulfilled' ? dirStatus.value.data  : 'unreachable',
      pool: poolStatus.status === 'fulfilled' ? poolStatus.value.data : 'unreachable'
    });
  });

  // Combined reputation score for a user
  router.get('/reputation/:user', async (req, res) => {
    const r = await grimoire.dir.get(`/api/v1/dir/reputation/${req.params.user}`);
    res.json(r.data);
  });

  // Manual coin sync: dir entity → pool loader
  router.post('/sync/coin', async (req, res) => {
    await grimoire.sync.onCoinEntityCreated(req.body);
    res.json({ ok: true });
  });

  // Manual block write: mined block → dir entity
  router.post('/sync/block', async (req, res) => {
    const { miner, coin, blockHash } = req.body;
    await grimoire.proof.onBlockFound(miner, coin, blockHash);
    res.json({ ok: true });
  });

  // Loop event logs
  router.get('/loop/proof',      async (req, res) => res.json(await grimoire.dir.get('/api/v1/dir/events?type=proof').then(r => r.data)));
  router.get('/loop/record',     async (req, res) => res.json(await grimoire.dir.get('/api/v1/dir/events?type=record').then(r => r.data)));
  router.get('/loop/governance', async (req, res) => res.json(await grimoire.dir.get('/api/v1/dir/events?type=governance').then(r => r.data)));

  return router;
};
