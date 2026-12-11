# Brief: token-radar-v2 package rebuild (make.fun token-radar-01)

You are Codex CLI doing hands-on work. Build a NEW package at ~/workspace/make-fun/token-radar-v2/
by adapting the existing ~/workspace/make-fun/token-radar/ (main.ts, data/protocols.json,
dashboard/index.html, board.json with 142 rows, README.md, LICENSE MIT).
Do NOT modify the old directory. Do NOT login anywhere, do NOT create positions, do NOT submit,
do NOT use network. Work only with local files.

## Official spec to satisfy (make.fun API token-radar-01, deadline 2026-12-14T10:00Z, entryFee 0)
1. public repo / source bundle, OSI license (MIT already) -> LICENSE at root, README.
2. main.ts at root, runs on Node 22+ stdlib only: `node main.ts` regenerates board.json
   and dashboard/data.js from data/protocols.json. Zero dependencies, zero network.
3. vendor/makefun-board.ts comes from the official kit. WE DO NOT HAVE THE KIT.
   HONESTY RULE: do NOT fabricate vendor/makefun-board.ts, do NOT fabricate a sealed
   snapshot, do NOT fabricate a kit dossier generator.
   Instead create:
   - vendor/README-MISSING-KIT.md explaining: kit not received, what file is expected
     (vendor/makefun-board.ts from kit), what it presumably provides (board/dossier
     generation against sealed snapshot), and exact steps to drop it in when it arrives.
   - vendor/makefun-board.adapter.ts : a clearly-labelled LOCAL adapter stub defining
     the interface main.ts uses (types + a local fallback implementation reading
     data/protocols.json), with a header comment: NOT the kit file, replace with kit.
   - main.ts must try to dynamically import ./vendor/makefun-board.ts if present,
     else fall back to the adapter, and log which path was used. Keep it working today.
4. dashboard/ static, zero network: index.html + data.js, works from file://.
   No http(s):// references, no fetch/XHR/WebSocket, no CDN/fonts.
   Add deep-link support so screenshots are real rendered states:
   - ?view=board (default full board)
   - ?detail=<protocol-id> opens that protocol detail drawer/panel on load
   - ?filter=<text-or-category> applies a filter on load (e.g. category or search)
   Keep existing UI/features; only add this load-time param handling if missing.
5. board.json >= 100 rows, whole watchlist, each row implied value + farm plan.
   Existing data has 142 rows; keep all. Verify every row has impliedValueUsd>0 and
   farmPlan with steps. NOTE: an old record said 6-12 rows; API spec >=100 wins.
6. screenshots/ 3 real rendered PNGs: board.png, detail.png, filtered.png
   Render the actual dashboard headlessly. Chrome is at /opt/meta-chromium/chrome
   (try --headless=new --no-sandbox --disable-gpu --window-size=1600,1000
   --virtual-time-budget=5000 --screenshot=... "file://.../dashboard/index.html?view=board"
   etc). Playwright chromium also cached at ~/.cache/ms-playwright if needed.
   Screenshots must show real content (not blank/error). Check file sizes >20KB.
7. dossier.json: spec says generated from vendor/makefun-board.ts. Since kit missing,
   generate dossier.json LOCALLY from board.json (summary: counts, top rows, model,
   methodology, caveats) and stamp it clearly inside the JSON:
   "_provenance": "LOCAL-GENERATED placeholder, NOT produced by vendor/makefun-board.ts kit; regenerate with kit before submission"
   plus generatedBy field. Never claim kit provenance.
8. transcripts/: put brief.md (copy of this brief, provided at /tmp/token-radar-v2-brief.md)
   and WORK-LOG.md (your own summary of what you did, commands run, outputs).
   Note in WORK-LOG.md: this is not a full session export; full transcript export is a gap.
9. SPEC-CHECK.md at root: table, each spec item -> status (done / gap), evidence
   (file path, row count, command), honest gaps (kit, public repo not yet published,
   login/submission not done, transcripts not full export).
10. README.md updated for v2: how to run, structure, missing-kit honesty, caveats,
    not financial advice, snapshot estimates disclaimer.

## Verify before finishing (run and paste results into WORK-LOG.md)
- node main.ts exits 0, regenerates board.json + dashboard/data.js + dossier.json
- python3 count board rows >=100, all impliedValueUsd>0, all farmPlan.steps non-empty
- grep dashboard + main.ts for http:// https:// fetch( XMLHttpRequest WebSocket -> none
  (license/readme URLs in comments: avoid entirely to keep grep clean)
- 3 screenshots exist, PNG, >20KB each
- list final tree

Keep code changes minimal and robust. If chrome screenshot fails, try playwright
chromium binary under ~/.cache/ms-playwright/*/chrome-linux/chrome or headless shell.
Report honestly anything you could not do.
