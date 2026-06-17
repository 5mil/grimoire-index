/**
 * grimoire/proof.js
 * LOOP 1 — Mining events → dir reputation events
 * Accepted share → +1 rep | Found block → +10 rep | Node heartbeat → heartbeat
 */

class ProofLoop {
  constructor(grimoire) {
    this.dir = grimoire.dir;
  }

  async onShareAccepted(miner, coin) {
    await this.dir.post('/api/v1/dir/reputation/event', {
      user:  miner,
      type:  'share_accepted',
      delta: 0.01,
      meta:  { coin }
    });
  }

  async onBlockFound(miner, coin, blockHash) {
    // Reputation boost
    await this.dir.post('/api/v1/dir/reputation/event', {
      user:  miner,
      type:  'block_found',
      delta: 10,
      meta:  { coin, blockHash }
    });
    // Write block as dir entity
    await this.dir.post('/api/v1/dir/entities', {
      type:        'block',
      title:       `${coin.toUpperCase()} Block ${blockHash.slice(0, 8)}`,
      fields: {
        hash:      blockHash,
        coin,
        miner,
        timestamp: new Date().toISOString()
      },
      provenance:  { source: 'grimoire:proof', miner }
    });
  }

  async onNodeHeartbeat(coin, uptime) {
    await this.dir.post('/api/v1/dir/reputation/heartbeat', { coin, uptime });
  }
}

module.exports = { ProofLoop };
