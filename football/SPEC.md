# كيرا فوتبول (Kira Football): spec notes

## Competitions (user-requested)
1. Egyptian league, all divisions (top flight and the lower divisions)
2. Egypt Cup (knockout)
3. CAF Champions League (added Dec 4, 2026): continental club tournament

## Plan for competitions
- One competition model: `{ id, name, type: league | cup | groups_knockout, teams, rounds, tiebreakers }`. The match scene and HUD take team, kit and competition label as data, so adding a competition does not touch the match code.
- League: round-robin table, points, goal difference tiebreakers, promotion and relegation between divisions.
- Egypt Cup: single-leg knockout, extra time and penalties on a draw.
- CAF Champions League: qualifying rounds (two legs, away goals rule off by default as a setting), group stage (round-robin, top two advance), then knockout rounds (two legs, final single match). Needs two-leg aggregate logic, group tables and a fixtures calendar that fits around the domestic league.
- Calendar: one season schedule that interleaves league, Egypt Cup and CAF dates.
- HUD: competition chip next to the score (text only, e.g. «دوري أبطال أفريقيا»).
- Commentary: add event keys later if needed (`round_won`, `group_qualified`), no change to the pack format. Missing keys stay silent.

## Names and identity: decided with the user
- The game ships with team, player and competition names altered by one letter. No real crests, logos, kits or faces ship in the game. The user was told once that a one-letter change is not legal protection and accepted it. Do not raise it again.
- A separate pluggable identity pack, loaded by the user himself, carries real names, player looks and club crests. This covers clubs, players, the Egyptian league divisions, the Egypt Cup and the CAF Champions League names and logos. We do not source or ship that content.
- Pack shape follows the commentary pack: `identity/<pack-name>/pack.json` with `name`, `language`, `teams`, `players`, `competitions`, and image paths for crests and logos. Missing fields fall back to the shipped altered names; nothing breaks without a pack. A selector in settings lists the packs and can load a folder from the device.
- Competition ids (`egypt_league_d1..dN`, `egypt_cup`, `caf_cl`) are stable keys, so a pack only supplies display names and logos.
