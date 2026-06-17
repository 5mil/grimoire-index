/**
 * grimoire/record.js
 * LOOP 2 — dir entity changes → MagoFonte pool actions
 * Coin entity updated → pool job reindex
 */

class RecordLoop {
  constructor(grimoire) {
    this.pool = grimoire.pool;
  }

  async onEntityUpdated(entityId, entityType, data) {
    if (entityType === 'coin') {
      // A coin definition changed in dir — trigger pool to reindex
      await this.pool.post('/api/v1/pool/job/new', {
        reason: 'dir:coin:updated',
        entityId,
        data
      });
    }
  }
}

module.exports = { RecordLoop };
