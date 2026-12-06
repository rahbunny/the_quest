-- Plum Blossom Prism: SCHEMA DESIGN DRAFT ONLY
-- DO NOT APPLY TO PRODUCTION until authenticated RPC implementations,
-- rollback plan, and full Autumn regression tests have been reviewed.
--
-- Based on read-only inspection of actual Supabase database on 2026-12-06.
-- Scope: enable per-run memory/shadow tracking and two distinct spend types.
-- Existing 0-row quest_coin_ledger at inspection time does not guarantee it
-- will still be empty at deployment: migration must remain safe with data.
BEGIN;

-- The live ledger currently has TWO amount constraints; the legacy check
-- excludes return_bonus. Remove only the redundant, narrower check after
-- verifying the newer amount + kind constraints remain in place.
ALTER TABLE public.quest_coin_ledger
  DROP CONSTRAINT IF EXISTS quest_coin_ledger_check;

-- Existing unique spend index allows only one spend per run.
-- Replace with per-purpose uniqueness; legacy spend rows that have no source
-- must be treated as guild_hint and remain unique.
DROP INDEX IF EXISTS public.quest_coin_one_hint_per_run;
CREATE UNIQUE INDEX IF NOT EXISTS quest_coin_spend_once_per_purpose_run
  ON public.quest_coin_ledger
    (player_id, run_id, (COALESCE(detail->>'source','guild_hint')))
  WHERE kind='spend';

-- Historical +1 earned-coin uniqueness per edition stays intact; Plum hidden
-- pickup uses earn (+1). Independent returning verified account bonus uses
-- return_bonus (+1), protected by its existing independent unique index.
-- No update, deletion, or replay of existing ledger rows is needed.

CREATE TABLE IF NOT EXISTS public.quest_plum_run_state (
  run_id uuid PRIMARY KEY
    REFERENCES public.quest_runs_dynamic(id) ON DELETE CASCADE,
  player_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  current_node text NOT NULL,
  visited_rooms jsonb NOT NULL DEFAULT '[]'::jsonb
    CHECK (jsonb_typeof(visited_rooms)='array'),
  viewed_memories jsonb NOT NULL DEFAULT '[]'::jsonb
    CHECK (jsonb_typeof(viewed_memories)='array'),
  shadow_rolls jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(shadow_rolls)='object'),
  picked_coin boolean NOT NULL DEFAULT false,
  guild_hint_bought boolean NOT NULL DEFAULT false,
  legendary_spent boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS quest_plum_run_state_player
  ON public.quest_plum_run_state(player_id);
ALTER TABLE public.quest_plum_run_state ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.quest_plum_run_state FROM PUBLIC, anon, authenticated;
-- Intentionally NO client-facing RLS policies or data grants: privileged,
-- tightly verified RPCs will be the only interaction with this state.
COMMIT;

-- NEXT MIGRATIONS REQUIRED (not included):
--   1. Validate edition owner, active run, saved config node and transitions.
--   2. Roll shadow visibility server-side exactly once per choice / run;
--      persist the result before returning the choice list to browser.
--   3. Record viewed memories via validated transitions and check all three.
--   4. Award hidden coin immediately once/player/edition on verified choice.
--   5. Deduct hint or Legendary coin using a player-scoped advisory lock,
--      valid current balance, distinct ledger detail.source and idempotency.
--   6. Support special nonfatal no-item outcome without recording a win/death.
--   7. Verify preview runs never call financial/collectible RPCs.
--   8. Restrict all RPC EXECUTE grants to authenticated as appropriate,
--      with auth.uid() ownership and security definer hardening.
