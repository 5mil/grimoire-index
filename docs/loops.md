# The Three Loops

## Loop 1 — Proof Loop (Mining → Reputation)

Every accepted share in the MagoFonte stratum pool emits a `share:accepted` event on the core event bus. The `grimoire/proof.js` module intercepts this and posts a `+0.01` reputation delta to the dir governance layer. A found block emits `+10` reputation and simultaneously creates a canonical `block` entity in the dir knowledge graph with full provenance.

Reputation formula (from dir):

```
score = CLAMP(50 + approved×2 − rejected×2 − rollbacks×5 + shares×0.01, 0, 100)
```

## Loop 2 — Record Loop (dir → Mining State)

Every time a `coin` entity is updated in the dir knowledge graph, the `grimoire/record.js` module triggers a `POST /api/v1/pool/job/new` in MagoFonte, forcing a pool job reindex. This means the knowledge graph is the **canonical config source** for the mining pool — not a separate config file.

## Loop 3 — Governance Loop (Reputation → Access)

The `grimoire/govern.js` module listens for `dir:reputation:changed` events and maps the new score to both a MagoFonte pool role and a dir governance access tier:

| Score | Pool Role | dir Access |
|-------|-----------|------------|
| ≥ 90  | admin     | Board seat candidate |
| ≥ 75  | operator  | Open-editing |
| ≥ 60  | member    | Contributor unlock |
| < 20  | banned    | Edit access revoked |
