# Plum Blossom Prism — integration staging

This branch is **not a playable production integration yet**. It provides a source-of-truth manifest and marks the exact mechanics and assets required before the new edition can be published.

## Preserve the live game
- Do not replace the existing main-branch `game.js`, `quest.js`, `index.html`, `auth.js`, or `admin/studio.js` with the older standalone preview versions.
- Do not publish a draft edition until backend verification works.
- Do not alter Autumn Castle records or previously earned player ranks, coins, or inventory.
- Do not redesign the Traveler. Continue using the exact original Traveler files already in the repo.

## Local staged playtest
The user-approved four-path standalone prototype is available in the companion ZIP generated in ChatGPT: `PLUM_PRISM_SAFE_INTEGRATION_STAGE1.zip`. It includes the current shadow-covered Basilisk preview and is **not** wired to Supabase. Do not assume its story logic is validated server-side.

## Server/Studio tasks
1. Port the approved branching story and one-time encounter motion into the main game's existing layout and edition selection.
2. Make the three recolored cell backgrounds and latest shadow-covered Basilisk selectable in Studio.
3. Store per-run memory visits and shadow decisions, permitting room revisits without replay/coin duplication.
4. Validate each 20% shadow choice once per eligible decision (not globally).
5. Make the coin pickup exactly once per player/edition, server-authoritatively; a coin pickup must persist even if the player later dies.
6. Charge the Guild hint and Legendary award atomically, once, and deny negative balances.
7. Keep the real Will-o'-Wisp imprisoned; Legendary awards only a harmless spectral companion.
8. Preserve historic first-win rank/time/attempt count across replays and editions.
9. Test no-item escape versus BAD outcomes; preserve appropriate cooldown rules after first win.
10. Support Draft → Preview → Approve → Publish in Quest Studio, with no changes published before explicit approval.

## Studio editing
Keep stories, node transitions, choice probabilities, art paths and reward rules in edition configuration where possible. New coin-gating and per-run memory rules require runtime and server validation, not only an editable JSON value.

## Release gate
Only merge/publish after comparing the current main files, implementing and testing all server-side mechanics, and user approval.
