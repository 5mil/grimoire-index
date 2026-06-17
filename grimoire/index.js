/**
 * grimoire/index.js
 * Event router — bridges MagoFonte core event bus ↔ dir knowledge graph
 */

const proof    = require('./proof');
const record   = require('./record');
const govern   = require('./govern');
const sync     = require('./sync');
const api      = require('./api');

class Grimoire {
  constructor({ coreEventBus, dirClient, poolClient }) {
    this.bus    = coreEventBus;  // MagoFonte core event bus
    this.dir    = dirClient;     // dir NocoBase HTTP client
    this.pool   = poolClient;    // MagoFonte pool HTTP client

    this.proof  = new proof.ProofLoop(this);
    this.record = new record.RecordLoop(this);
    this.govern = new govern.GovernanceLoop(this);
    this.sync   = new sync.SyncEngine(this);
  }

  start() {
    // LOOP 1 — Mining events → reputation
    this.bus.on('share:accepted', ({ miner, coin }) =>
      this.proof.onShareAccepted(miner, coin));
    this.bus.on('block:found', ({ miner, coin, blockHash }) =>
      this.proof.onBlockFound(miner, coin, blockHash));
    this.bus.on('node:heartbeat', ({ coin, uptime }) =>
      this.proof.onNodeHeartbeat(coin, uptime));

    // LOOP 2 — dir entity changes → pool actions
    this.bus.on('dir:entity:updated', ({ entityId, entityType, data }) =>
      this.record.onEntityUpdated(entityId, entityType, data));
    this.bus.on('dir:coin:created', ({ coinEntity }) =>
      this.sync.onCoinEntityCreated(coinEntity));

    // LOOP 3 — Reputation threshold → role changes
    this.bus.on('dir:reputation:changed', ({ userId, newScore }) =>
      this.govern.onReputationChanged(userId, newScore));

    console.log('[grimoire] event router active — all three loops wired');
  }
}

module.exports = { Grimoire };
