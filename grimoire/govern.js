/**
 * grimoire/govern.js
 * LOOP 3 — Reputation thresholds → MagoFonte role promotion / demotion
 */

const THRESHOLDS = [
  { min: 90, role: 'admin',    dirMode: 'Board-Governance'   },
  { min: 75, role: 'operator', dirMode: 'Open-Editing'       },
  { min: 60, role: 'member',   dirMode: 'contributor-unlock' },
  { min: 20, role: 'member',   dirMode: null                 },
  { min:  0, role: 'banned',   dirMode: 'revoked'            }
];

class GovernanceLoop {
  constructor(grimoire) {
    this.pool = grimoire.pool;
    this.dir  = grimoire.dir;
  }

  targetRole(score) {
    return THRESHOLDS.find(t => score >= t.min) || THRESHOLDS[THRESHOLDS.length - 1];
  }

  async onReputationChanged(userId, newScore) {
    const { role, dirMode } = this.targetRole(newScore);

    await this.pool.patch(`/api/v1/ward/users/${userId}/role`, { role });

    if (dirMode) {
      await this.dir.post(`/api/v1/dir/governance/access`, {
        user: userId, mode: dirMode, score: newScore
      });
    }

    console.log(`[grimoire:govern] user=${userId} score=${newScore} → pool_role=${role} dir_mode=${dirMode}`);
  }
}

module.exports = { GovernanceLoop };
