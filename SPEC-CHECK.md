# Spec check

| Gate / layout item | Status | Evidence |
|---|---|---|
| Official dossier library | PASS | `vendor/makefun-board.ts` SHA-256 matches starter copy |
| Snapshot-only model and ranking | PASS | `lib/model.ts`: category TVL, growth, maturity and chain breadth; board gate |
| Runner output and deterministic inputs | PASS | `main.ts`: board, root `data.js`, dashboard, screenshots, dossier last |
| Watchlist, rank order, positive values, farm steps | PASS | Runner's `boardIssue`; full checks recorded in `transcripts/WORK-LOG.md` |
| Static dashboard and category/search controls | PASS | `dashboard/index.html`, `app.css`, `app.js`; no remote dependencies |
| Three real screenshots at gate dimensions | PASS | `screenshots/1-board.png` 321,228 B, `2-detail.png` 196,375 B, `3-filtered.png` 311,325 B; all 1440x900 real renders of the new dashboard (board / Steakhouse Financial detail / Risk Curators filter) |
| Dossier exact rebuild | PASS | `out/dossier.json` 1,125,577 B (<=1.5 MiB), schema makefun/dossier/v1; byte-identical to vendor `buildDossier('out',{text_max_bytes:65536})` rebuild |
| Public repository created after competition opened | PASS | https://github.com/chengduuuuuu/makefun-token-radar created 2026-12-11, public |
| Owner claim | GAP | Signed-in GitHub owner or `.makefun/owner.json` linked wallet |
| Transcript bundle (nine-check gate) | GAP | This repository log and supplied briefs are not a harness session export |
| Submission | NOT DONE | Explicitly not performed |

Gate self-check (2026-12-12, real snapshot): all seven rows PASS — dashboard_files, board_file (226 rows), sorted_by_value, coverage (40/40), farm_steps, screenshots, dossier_matches. Two consecutive runs byte-identical (`diff -r` clean).

Remaining competition-entry gaps: owner claim (wallet in `.makefun/owner.json` or GitHub login linked to the make.fun account), full transcript bundle, repo About (homepage + makefun topic), and submission.
