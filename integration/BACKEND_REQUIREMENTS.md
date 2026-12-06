# Plum Blossom Prism · backend integration safety contract

**Status: design and Studio metadata only. Not installed in Supabase. Do not publish.**

## Existing production contract checked
The local Phase 2B installation script defines `quest_coin_ledger` with:
- `kind = earn|spend` and amount constrained to +1 / negative costs.
- A unique earned coin per `(player_id, edition_id)`.
- A unique spend entry per `(player_id, run_id)`.
- `quest_collect_path_coin`, `quest_coin_balance`, and `quest_buy_guild_hint` as authenticated RPCs.
- The coin-award RPC currently verifies a finished, claimed path; the in-story pickup must happen immediately, even if the Traveler dies.

These assumptions conflict with Plum requirements:
1. **Automatic coin for a verified edition win** and **an additional +1 for picking up the hidden coin** must both be possible. A single `earn` row per edition is insufficient.
2. A Guild hint **and** a later Legendary purchase may both happen in the same run. A single `spend` row per run is insufficient.
3. The story pickup occurs before completion; credit cannot depend on a claimed ending.
4. A no-item nonfatal escape is neither a collectible win nor a death.

**Do not drop existing indexes without replacing them with narrower source-specific uniqueness and regression testing.**

## Proposed server-side design (requires schema inspection and SQL migration)
- Edition-scoped immutable event IDs: `plum-path-coin`, `plum-guild-hint:<run>`, `plum-legendary:<run>`; preserve existing first-win awards as separate event sources.
- A dedicated immutable progression record for each active run storing eligible shadow rolls, visited rooms, viewed memories, and current scene; explicitly distinguish immutable awarded coin from replay navigation.
- All progression is authorized against the run's **saved server config snapshot**, with player ownership/claim secret and current scene validated on the server. Do not accept client-reported "viewed all memories" as proof.
- Server-generated 20% shadow decisions, cached per `(run_id,node_id,choice_id)` and returned consistently on revisit.
- Path coin grant is idempotent **per player and edition**, not per browser or run. Failed/dead runs still retain a legitimately collected coin. Auto completion coin is independent.
- Guild and Legendary debits occur under a per-player transaction lock with balance recomputed from ledger; no negative balances, and distinct idempotency keys for different actions.
- Guild hint is exactly one tier above original official first-win Guild rank; when no rank exists target BASIC; do not overwrite first-win rank/time/attempts on replay.
- Legendary awards a **spectral companion** and preserves the real imprisoned Will-o'-Wisp.
- No-item escape receives a special nonfatal outcome with no collectible, and must not trigger BAD death logic.
- Maintain current post-win replay and first-BAD newsletter/cooldown rules.

## Deployment gates
1. Inspect the **actual current Supabase schema and installed RPC definitions** against the Phase 2B SQL script, not only the historical ZIP.
2. Write an additive migration plus idempotent upgrade path, rollback guidance, and tests for accounts with existing coin ledger records.
3. Verify Old Autumn: first win, replay, BAD retry, hint, coin balance, inventory and leaderboard unchanged.
4. Verify Plum: pickup on a failed run, retry/revisit without duplicate coin, hint plus Legendary in one run, insufficient balance, concurrent debit attempts, first win permanence, and per-choice shadow determinism.
5. Extend Quest Studio preview simulation without persisting coins; do not expose publish action for Plum until gates 1-4 pass and the user explicitly approves.

## Current files in this draft PR
- `integration/plum-rules.js`: deterministic helper, **not an authorization layer**.
- `integration/plum-rules.test.js`: unit tests.
- `integration/audit-plum-config.js`: draft graph audit.
- `admin/studio.js`: Plum-only editing controls and JSON importer.
- Corrected template/artwork from `PLUM_PRISM_INTEGRATION_CORRECTED_CONTENT.zip` **not yet uploaded to GitHub**.
