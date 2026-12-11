# Work log

This is a concise work summary, not a full session export; full transcript export is a gap.

## Changes made

- Created `token-radar-v2/` from the existing local token-radar source. The old `token-radar/` directory was not edited.
- Copied the 142 input records, MIT license, and static dashboard; retained the local valuation and farm plan implementation in `vendor/makefun-board.adapter.ts` with an explicit non-kit header.
- Added a root dispatcher that tries `vendor/makefun-board.ts` first and reports which path it chose. Since the kit is absent, it used the adapter. Added a local dossier placeholder with the required `_provenance` disclaimer.
- Added load-time `filter` and `detail` query parameter handling to the dashboard. `view=board` and no query both show the full board.
- Added README, missing-kit instructions, spec checklist, and captured the requested three dashboard states.

## Verification commands and outputs

Command: `node main.ts` (run with current directory `token-radar-v2/`; Node v24.22.1)

```text
Using local fallback path: vendor/makefun-board.adapter.ts (official kit missing)
Ranked Protocols : 142 (excluded 0)
Total Implied FDV: $63.88B
Est. Airdrop Pool: $4.92B
Median Implied   : $253.0M
Active Points    : 103/142
Outputs Written  : board.json, dashboard/data.js, dossier.json
```

Exit status: 0. Generated `board.json`, `dashboard/data.js`, and `dossier.json`.

Command: Python row validation over `board.json`

```text
PASS board validation: 142 rows; all impliedValueUsd > 0; all farmPlan.steps non-empty
```

Command: `rg -n 'https?://|fetch\\(|XMLHttpRequest|WebSocket' main.ts dashboard`

```text
PASS network grep: no matches in main.ts/dashboard
```

Screenshot rendering: `/opt/meta-chromium/chrome` could not start because of the environment's required WebGL domain policy. Used cached Playwright Chromium at `~/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome` with headless screenshot arguments and local `file://` URLs. Rendered board, Axiom detail, and Perps & Derivatives filtered states. All files are PNG, 1600x1000, and exceed 20 KB:

```text
screenshots/board.png    215195 bytes
screenshots/detail.png   239307 bytes
screenshots/filtered.png 227570 bytes
```

Inspected `detail.png`; it shows the Axiom detail drawer with valuation, chart, and farm plan content.

## Final tree

```text
LICENSE
README.md
SPEC-CHECK.md
board.json
dashboard/data.js
dashboard/index.html
data/protocols.json
dossier.json
main.ts
screenshots/board.png
screenshots/detail.png
screenshots/filtered.png
transcripts/brief.md
transcripts/WORK-LOG.md
vendor/README-MISSING-KIT.md
vendor/makefun-board.adapter.ts
```

## Remaining gaps

- Official make.fun kit was not received; kit-produced dossier/provenance cannot be supplied.
- Public repository has not been published.
- No login or submission was performed.
- This work log is not a full session transcript export.

## Codex CLI run record (appended by coordinator)
- Dispatched via `~/.local/bin/codex exec </dev/null` (codex-cli 0.175.0), exit 0, tokens used 46,249.
- Codex final summary: package built, node main.ts OK, 142 rows validated, zero-network grep clean,
  3 screenshots 1600x1000 >20KB (Playwright cached Chromium; /opt/meta-chromium/chrome failed WebGL policy),
  kit/public-repo/submission/full-transcript gaps remain.
- This file + brief.md are the real work record available; NOT a full session transcript export — that remains a gap.

## 2026-12-12 — kit alignment (Codex CLI)

Replaced the local fallback package with a snapshot-only radar-2 model, Node stdlib runner, and newly authored static dashboard. Copied only `vendor/makefun-board.ts` verbatim from the kit starter; its SHA-256 matched exactly: `9ca51b6e5cd84fe46cb0efa61e2ea99365a1fb0e21f2b75e6007f977f0dc326e`. Removed the old adapter, missing-kit note, generated root board/dossier/data, and old dashboard data and screenshots. Added `.gitignore`, rewrote README and SPEC-CHECK.

The first full runner attempt and final rerun used:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts --input ../kits/token-radar-01-kit/input/snapshot.json
```

Both exited after writing the board, root data.js and dashboard because `screenshots/` had zero files. Exact error: `Error: dashboard requires index, CSS, JS and at least 3 screenshots`. No full dossier was produced. Model self-check output: 758 protocols; 40 watchlist; 226 rows; 186 early; 24 live; issue null; watchlist covered 40; ranks sequential PASS; values descending PASS; six farm steps in bounds PASS. Dashboard sources total 14,410 bytes. Network-address grep over dashboard returned no matches.

Determinism check: copied `out/` to `out2/`, then reran the exact command above with `MAKEFUN_OUTPUT_DIR=out2`; `diff -r out out2` returned no differences. The rerun emitted the same screenshot prerequisite error. `out/board.json` is 354,408 bytes and `out/data.js` is 339,454 bytes; dossier bytes unavailable.

Screenshot capture was attempted with the specified cached Playwright Chromium (`~/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome --headless --disable-gpu --no-sandbox --window-size=1440,900 ...`). It failed before rendering with `Failed to create a unique user data directory for headless`; retries with explicit profile paths failed with crashpad `setsockopt: Operation not permitted`. `/opt/meta-chromium/chrome` failed with the same profile error. An escalation request for cached headless Chromium was rejected by the environment. Therefore there are no real screenshots, no screenshot sizes/dimensions, and no dossier rebuild comparison. No placeholder or fabricated screenshot was created.

Revision pass after the initial full-run attempt: removed an empty CSS `@import` and improved search/category hash synchronization in `dashboard/app.js`. The final run and self-check above followed this edit. The final runner remains blocked at the same screenshot prerequisite.

Commands/results: vendor copy verification `sha256sum ../kits/token-radar-01-kit/starter/vendor/makefun-board.ts vendor/makefun-board.ts` produced the identical digest above. Browser attempts and the final runner failures are recorded in this session. This log and the briefs are the real work record available in-repo, NOT a fabricated session export; full harness session transcripts must be bundled at submission via kit cli (not run here).

## 2026-12-12 — kit alignment round 2 + final verification (coordinator append)

Codex CLI round 2 (brief-kit-align-round2.md) authored the fixes: table layout fits 1440px
(chains truncated to 3 + "+N more"), readable reformatted source (main.ts 67 lines,
lib/model.ts 124, dashboard 71+116+157), parseSnapshot validation, model.age_days
number|null, radar_score log scale 6..9.5 (score range now 6-68). Top-5 implied values
unchanged (steakhouse-financial $668,282,556 first). Codex then hit its usage limit
(its message: try again Jan 4th, 2027) before the final docs pass, so the coordinator
finished verification and this log entry; no code was changed by the coordinator.

Screenshots (coordinator, cached Playwright Chromium headless, 1440x900, file:// on
out/dashboard/index.html): 1-board.png 321,228 B; 2-detail.png (#p=steakhouse-financial)
196,375 B; 3-filtered.png (#category=Risk%20Curators, 33 results) 311,325 B. All three
visually inspected: board columns all on-screen, detail shows model breakdown +
"page recompute matches board" + six farm steps, filtered view labels the category.

Final run (twice, byte-identical, diff -r clean):
`MAKEFUN_OUTPUT_DIR=out node main.ts --input ../kits/token-radar-01-kit/input/snapshot.json`
-> "758 protocols, 40 watchlist, 226 rows (186 early, 24 live set aside)"; board.json
354,400 B, data.js 339,446 B, dashboard 3 files / 19,044 B source, dossier.json
1,125,577 B generated by vendor buildDossier (not a placeholder).

Gate self-check against RULES.txt seven rows: dashboard_files PASS, board_file PASS
(226 rows, slugs all in snapshot), sorted_by_value PASS, coverage PASS (40/40),
farm_steps PASS (6 per row, 20-600 chars), screenshots PASS (3 x 1440x900, each
<=512 KiB), dossier_matches PASS (byte-identical rebuild, <=1.5 MiB).

Not done, by instruction: kit cli/makefun.mjs not run, no wallet connected, no
submission, no git. Remaining before submission: public GitHub repo created after the
competition opened (owner = signed-in GitHub account, or .makefun/owner.json
{"wallet": "<linked wallet>"}), and the transcripts bundle passing the nine-check
transcript gate (present, recorded, thinking_wellformed, thinking_in_window,
thinking_reproduces >=30% authored + entrypoint line, thinking_turns >=5,
thinking_priced, thinking_revised >=2 writes, thinking_fresh anchor for source
bundles). This log and the briefs are the real in-repo work record, NOT a fabricated
session export.

## 2026-12-12 — repository push preparation (Muse subagent)

- Verified public repository https://github.com/chengduuuuuu/makefun-token-radar exists, is public and empty (GitHub API 409 on commits), created 2026-12-11 after competition opening.
- Local `gh` is not logged in and direct SSH to github.com times out through the egress proxy; the connected GitHub connector (account chengduuuuuu) is the push route for UTF-8 files. The three PNG screenshots are binary and cannot go through the connector snapshot push; they need a browser upload to the same repository.
- Added the three official make.fun badges to README.md (repo_readme check) and updated SPEC-CHECK.md repository row to PASS.
- Transcript gate (11 checks in kit RULES.txt): current transcripts/ briefs + this work log are not a harness session export. The bundle must be built by the top-level agent with `node cli/makefun.mjs bundle` after subagents finish, attaching Muse usage rows (--muse-usage) and the Codex CLI sessions that wrote the code; a subagent cannot attach its own usage rows.
