# Round 2 fixes (coordinator review of round 1 render + code)

Round 1 model numbers are right (226 rows, 40/40, 186 early, 24 live). Coordinator rendered
out/dashboard at 1440x900 outside your sandbox (Chromium works there; coordinator will take
the final screenshots after this round). Problems to fix, authoring all edits yourself:

1. TABLE OVERFLOW (critical): numeric columns (TVL/7d/age/implied/pool/score) render off-screen
   right; only # and PROTOCOL visible, horizontal scrollbar. Fix layout so ALL columns fit
   1440px with no horizontal scroll: table-layout fixed or sensible column widths, protocol
   cell truncates chains to first 3 + "+N more", numbers right-aligned mono, smaller paddings.
   Hero can shrink a bit so more rows show above fold (aim >=8 rows visible at 900px height).
2. READABLE SOURCE: main.ts/lib/model.ts/dashboard files are minified to 1-43 lines. Reformat
   to normal readable code (one statement per line, comments explaining model/dashboard).
   Judge reads dashboard source; transcript authorship counts lines. Keep dashboard total
   <60KB, functionality identical or better. Do not just run a formatter blindly — rewrite
   files in readable form yourself, preserving behavior, then re-verify numbers unchanged
   (226 rows, same top-5 slugs/implied as before: check board.json before/after).
3. lib/model.ts fixes: BoardRow model.age_days type `number|null`; parseSnapshot validate
   as_of/source/floor_usd and protocol field types (throw clear errors); radar_score log
   scale: implied range in board is roughly $1M-$3B, use log10 range 6..9.5 so scores spread
   (state in code); keep score formula weights 55/20/15/10.
4. Dashboard detail dialog + model notes: verify #p=<slug> opens detail on load, #category=
   filters, #q= searches (coordinator screenshots depend on these). Detail must show model
   breakdown, recompute-equals-board line, radar score, pool scenario, 6 farm steps, and fit
   within 1440x900 (scrollable dialog ok, but heading+breakdown+first steps visible).
   Filtered view must show the active category clearly.
5. Re-run: `MAKEFUN_OUTPUT_DIR=out node main.ts --input ../kits/token-radar-01-kit/input/snapshot.json`
   — it will still stop at missing screenshots (coordinator shoots next); confirm board/data/
   dashboard written, boardIssue null via your self-check, top5 unchanged, dashboard bytes,
   no http/https in dashboard. Update WORK-LOG with a round-2 section (real commands/outputs).
   Do NOT touch screenshots/, README/SPEC-CHECK numbers yet (final round after screenshots).
   No kit cli, no git, no wallet, no network.
