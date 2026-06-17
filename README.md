# ⚗ grimoire-index

> *From the Old French **grimoire** (book of spells) · from **gramarye** (grammar, occult learning)*  
> *A Grimoire encodes the source. An Index encodes the record. This is both.*

---

`grimoire-index` is a **sovereign knowledge forge** — a self-hosted platform where your mining infrastructure *writes* the knowledge graph it powers, and your knowledge graph *governs* the mining infrastructure it records.

This is the operational fusion of:
- **[dir](https://github.com/5mil/dir)** — entity-centric knowledge platform, the next-generation Wikipedia
- **[MagoFonte](https://github.com/5mil/MagoFonte)** — home server mining wizard, self-hosted pool + node control plane

Neither project is a plugin of the other. They are wired together at the **event bus**, the **reputation layer**, and the **governance model** — three interlocking loops that make them a single system.

---

## ✦ The Three Loops

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          grimoire-index                                 │
│                                                                         │
│   ┌──────────────────────────────────────────────────────────────────┐  │
│   │  LOOP 1 — PROOF LOOP (Mining → Reputation)                       │  │
│   │                                                                  │  │
│   │   MagoFonte pool                                                 │  │
│   │   accepted share ──▶ POST /api/v1/dir/reputation/+1              │  │
│   │   found block    ──▶ POST /api/v1/dir/reputation/+10             │  │
│   │   node uptime    ──▶ POST /api/v1/dir/reputation/heartbeat       │  │
│   │                                                                  │  │
│   │   Reputation score = CLAMP(50 + approved×2 − rejected×2         │  │
│   │                            − rollbacks×5 + shares×0.01, 0, 100) │  │
│   └──────────────────────────────────────────────────────────────────┘  │
│                                                                         │
│   ┌──────────────────────────────────────────────────────────────────┐  │
│   │  LOOP 2 — RECORD LOOP (dir → Mining State)                       │  │
│   │                                                                  │  │
│   │   Every entity in the knowledge graph has a `mining_node` field  │  │
│   │   dir entity updated ──▶ POST /api/v1/pool/job/new (reindex)     │  │
│   │   block entity created ──▶ canonical chain record in dir         │  │
│   │   coin entity = live config source for MagoFonte coin loader     │  │
│   └──────────────────────────────────────────────────────────────────┘  │
│                                                                         │
│   ┌──────────────────────────────────────────────────────────────────┐  │
│   │  LOOP 3 — GOVERNANCE LOOP (Reputation → Access)                  │  │
│   │                                                                  │  │
│   │   rep ≥ 60 ──▶ dir contributor unlock (can submit edits)         │  │
│   │   rep ≥ 75 ──▶ MagoFonte operator role granted                   │  │
│   │   rep ≥ 90 ──▶ dir board seat candidacy + pool admin access      │  │
│   │   rep  < 20 ──▶ miner banned from pool + edit access revoked     │  │
│   └──────────────────────────────────────────────────────────────────┘  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## ⚙ Module Map

| Module | Origin | Role in grimoire-index |
|--------|--------|------------------------|
| `core` | MagoFonte | Process supervisor, HTTP :8080, shared event bus |
| `node` | MagoFonte | Coin daemon manager — spawns, monitors, signals |
| `pool` | MagoFonte | Full stratum pool — JobEngine, VarDiff, PPLNS payout |
| `console` | MagoFonte | Terminal control plane — TUI with monetization panel |
| `ward` | MagoFonte → dir | Unified JWT auth + dir 3-tier governance (Solo / Board / Open) |
| `sigil` | MagoFonte | Web dashboard — mining + knowledge graph control in one UI |
| `coins` | MagoFonte | Coin definitions — each coin also has a dir entity |
| `plugin-dir-entities` | dir | Content nodes — entities, relations, provenance |
| `plugin-dir-content` | dir | Content engine — versioning, citations, diffs |
| `plugin-dir-ui` | dir | Psychology-driven UI, fast entity lookup |
| `plugin-dir-governance` | dir | WikiTrust reputation, contribution pipeline |
| `student-os` | dir | Linux installer — provisions the full stack on bare metal |
| `mining-fennac` | dir | Fennac FWSMP/stunnel/WireBruce integration |
| `mining-dgb-skein` | dir | DigiByte Skein stratum integration |
| `bridge` | MagoFonte | HTTP↔stratum adapter |
| `forge` | MagoFonte | Worker dispatch (GHA, Wandbox, local CPU) |
| `stream` | MagoFonte | WebSocket telemetry → sigil + dir live feed |
| `vault` | MagoFonte | Wallet + credential storage |
| `mesh` | MagoFonte | Peer discovery — each peer is a dir entity |
| `grimoire` | **NEW** | The bridge layer — event router between dir and MagoFonte |

---

## 🔮 The `grimoire` Bridge Layer

The `grimoire/` module is the original contribution of this repository — it does not exist in either parent project. It is the connective tissue:

```
grimoire/
├── index.js         Event router — subscribes to both core buses
├── proof.js         Share/block → reputation event translator
├── record.js        dir entity change → pool job trigger
├── govern.js        Reputation threshold → role promotion/demotion
├── sync.js          Coin entity in dir ↔ MagoFonte coin loader sync
└── api.js           Unified REST: /api/v1/grimoire/*
```

### grimoire REST API

```
GET  /api/v1/grimoire/status           — health of both subsystems
GET  /api/v1/grimoire/reputation/:user — combined rep score
POST /api/v1/grimoire/sync/coin        — push dir coin entity → pool loader
POST /api/v1/grimoire/sync/block       — push mined block → dir entity
GET  /api/v1/grimoire/loop/proof       — recent proof loop events
GET  /api/v1/grimoire/loop/record      — recent record loop events
GET  /api/v1/grimoire/loop/governance  — recent governance promotions
```

---

## 🏗 Architecture

```
grimoire-index/
├── core/                  MagoFonte core (event bus + HTTP :8080)
├── node/                  Coin daemon manager
├── pool/                  Stratum pool engine
├── console/               TUI control plane
├── ward/                  Auth + unified governance
├── sigil/                 Web dashboard (mining + knowledge)
├── coins/                 Coin definitions (also dir entities)
│
├── grimoire/              ← THE BRIDGE (new in this repo)
│   ├── index.js
│   ├── proof.js
│   ├── record.js
│   ├── govern.js
│   ├── sync.js
│   └── api.js
│
├── nocobase-plugins/      dir NocoBase plugin layer
│   ├── plugin-dir-entities/
│   ├── plugin-dir-content/
│   ├── plugin-dir-ui/
│   ├── plugin-dir-governance/
│   └── student-os/
│
├── mining/                dir mining integrations
│   ├── mining-fennac/
│   └── mining-dgb-skein/
│
├── deploy/
│   ├── self-hosted/       Docker + NocoBase + MagoFonte compose
│   └── cloud/             Render + GCloud deployment
│
├── docs/
│   ├── loops.md           The three loops in depth
│   ├── grimoire-api.md    Bridge API reference
│   ├── reputation.md      Full reputation formula and thresholds
│   └── steps-51-100.md    dir phases 6–10 (carried from dir)
│
└── logs/
    └── 2026/
        └── June/
            └── TECHNICIAN_LOG.md
```

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| Backend (knowledge) | NocoBase, Node.js, PostgreSQL |
| Backend (mining) | MagoFonte core, Node.js, Stratum v1 |
| Database | PostgreSQL (`tsvector` GIN + `pg_trgm`) |
| Runtime | Docker / Docker Compose |
| Proxy | Nginx + Let's Encrypt SSL |
| UI | NocoBase React blocks + sigil HTML dashboard |
| Auth | JWT (ward) + WikiTrust reputation (dir governance) |
| Mining | Fennac FWSMP/stunnel + DigiByte Skein Stratum |
| Bridge | grimoire event router (this repo) |

---

## 🚀 Quick Start

```bash
git clone https://github.com/5mil/grimoire-index
cd grimoire-index
npm install
cp .env.example .env
npm start
```

Open `http://localhost:8080` — first login creates the **owner** account (MagoFonte ward system). Your owner account is automatically seeded with reputation 100 in the dir governance layer.

Then press `c` in the terminal to launch a coin:
- Paste or select a coin from `coins/`
- Every coin has a corresponding dir entity — it auto-creates on first launch
- The pool comes online; shares begin posting reputation events to the knowledge graph

---

## 📊 Governance Model

Three-tier dir governance is unified with MagoFonte's role system:

| dir Mode | MagoFonte Role | Reputation Threshold |
|----------|---------------|---------------------|
| Solo-Maintainer | owner | Assigned at setup |
| Board-Governance | admin | rep ≥ 90 |
| Open-Editing | operator | rep ≥ 75 |
| — | member | rep ≥ 60 (can submit edits) |
| — | banned | rep < 20 |

---

## ⛏ Mining Stack

```
Fennacminer (4433)
  → WireBruce tunnel (127.0.0.1:4435)
  → stunnel TLS 1.3 (pool.fennac.io:4434)
  → Fennac pool
  → grimoire/proof.js → dir reputation +1 per accepted share

DigiByte Skein miner
  → stunnel TLS 1.3 (127.0.0.1:14433)
  → dgb-skein pool (Mining Dutch / Zergpool / Prohashing)
  → grimoire/proof.js → dir reputation +1 per accepted share

MagoFonte stratum (:3333)
  → pool/index.js (JobEngine, VarDiff, PPLNS)
  → grimoire/proof.js → dir reputation events
  → grimoire/record.js → block entities written to dir on block found
```

---

## 🗺 Build Queue

| Branch | What | State |
|--------|------|-------|
| `main` | Stable release + log | ✅ current |
| `dev` | Active development integration | 🔴 unbuilt |
| `grimoire-bridge` | grimoire/ event router initial implementation | 🔴 unbuilt |
| `self-hosted` | Docker + NocoBase + MagoFonte compose automation | 🔴 unbuilt |
| `cloud-hosting` | Render + GCloud deployment automation | 🔴 unbuilt |
| `open-source-release` | LICENSE, CONTRIBUTING, CI/CD release workflow | 🔴 unbuilt |
| `stream-loop` | WebSocket telemetry → sigil + dir live feed | 🔴 unbuilt |
| `vault-integration` | Wallet addresses as dir entities | 🔴 unbuilt |
| `mesh-discovery` | Peer nodes as dir entities with live status | 🔴 unbuilt |

---

## 📡 Monetization Registry

Inherited from MagoFonte — each running node unlocks revenue streams, and each revenue stream is recorded as a dir entity with provenance:

| Type | Coins | dir Entity Type |
|------|-------|----------------|
| ⛏ PoW Mining | Any PoW | `block`, `share_event` |
| ⚡ Lightning Routing | BTC, LTC, DGB | `payment_route` |
| 🔌 Public RPC | Any node | `rpc_call_log` |
| 🥩 PoS Staking | PoS chains | `validator_epoch` |
| ⛓ Merge Mining | DGB (Scrypt) | `merge_block` |
| 🔍 Mempool Services | Any node | `mempool_snapshot` |

---

## 🌀 Project Vision

`dir` asked: *What if knowledge had provenance, governance, and speed — superior to Wikipedia?*  
`MagoFonte` asked: *What if a single server could be a sovereign mining empire — no cloud, no middleman?*  

`grimoire-index` answers both at once: **Proof of work is proof of contribution. The index is the ledger. The grimoire is the source.**

Your mining cluster writes the knowledge graph. Your knowledge graph governs your mining cluster. The loop closes.

---

*"The old order changeth, yielding place to new... and God fulfils himself in many ways."*  
*— Tennyson, Idylls of the King*

---

**Parent repositories:** [5mil/dir](https://github.com/5mil/dir) · [5mil/MagoFonte](https://github.com/5mil/MagoFonte)  
License: Apache 2.0  
*Stardate 2026.168 | 2026-06-17 — East Syracuse, NY*
