# Plum Blossom Prism integration tests — 2026-12-06

All GitHub changes remain in a draft PR; no production database DDL executed.

## Tests
- PASS: 8/8 isolated branching/coin rule tests against code on GitHub.
- PASS: GitHub Studio and rules JavaScript syntax checks.
- PASS: local four-path playtest JavaScript syntax (two files) and corrected story JSON parsing.
- PASS: corrected story has 26 nodes, 58 choices and four shadow entrances.
- FAIL: 3 special destinations unsupported by current production engine: special__empty_escape, special__coin, special__hint.
- FAIL: all four shadow entrances lack explicit shadow_chance=0.20 in config.
- FAIL: Observe choice missing plum_requires=all_three for server authorization.
- BLOCKED: Chromium browser E2E by ERR_BLOCKED_BY_ADMINISTRATOR on file:// and localhost.
- NOT RUN: nonproduction migration tests; no Supabase development branch exists and creating one can incur charges.
- NOT RUN: authenticated end-to-end player coin/companion/replay tests; required RPCs not built.
- PASS: live Supabase read-only schema/constraint inspection; critical security issues returned none.

## Supabase blockers verified in live schema
- quest_coin_ledger has unique earn/player+edition, return_bonus/player+edition, and spend/player+run indexes.
- Existing quest_coin_ledger_check excludes return_bonus although a newer amount check permits it.
- quest_collect_path_coin currently returns deprecated=true without awarding a coin.
- quest_buy_guild_hint reads any existing spend row in the run; simply loosening the index would break mixed Guild+Legendary purchases.
- quest_finish_live only supports death/five reward endings; no nonfatal no-item escape.
- Current shadow validation relies on run-wide shadow_enabled, not four independent server-saved choice rolls.

## Five remaining release gates
1. Upload exact approved story/assets and repair graph/shadow/Observe markers.
2. Test and implement secure schema plus authenticated RPCs in an isolated database.
3. Wire current Quest runtime to real coins, first-win rank, replay, and all Plum endings.
4. Finish Studio edit/preview validation and authenticated browser/mobile testing.
5. Final Autumn regression + release approval, then merge/publish.

Autumn production remains unchanged.
