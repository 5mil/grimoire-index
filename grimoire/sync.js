/**
 * grimoire/sync.js
 * Coin entity in dir ↔ MagoFonte coin loader sync
 * When a new coin entity is created in dir, auto-register it in MagoFonte
 */

class SyncEngine {
  constructor(grimoire) {
    this.pool = grimoire.pool;
  }

  async onCoinEntityCreated(coinEntity) {
    const { fields } = coinEntity;
    // Map dir coin entity fields → MagoFonte coin definition JSON
    const coinDef = {
      name:       fields.name,
      ticker:     fields.ticker,
      algorithm:  fields.algorithm,
      rpcport:    fields.rpcport,
      port:       fields.stratum_port || 3333,
      diff:       fields.diff || 1,
      reward:     fields.block_reward || 0
    };
    await this.pool.post('/api/v1/node/register', coinDef);
    console.log(`[grimoire:sync] coin entity '${fields.ticker}' synced to pool loader`);
  }
}

module.exports = { SyncEngine };
