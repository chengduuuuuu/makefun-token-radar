# Brief: token-radar kit alignment (2026-12-12, coordinator -> Codex CLI)

Align `~/workspace/make-fun/token-radar-v2/` to the official kit starter at
`~/workspace/make-fun/kits/token-radar-01-kit/starter/` (read its main.ts, lib/model.ts,
dashboard/, and RULES.txt gate/dashboard/dossier sections in the kit root). Real snapshot:
`~/workspace/make-fun/kits/token-radar-01-kit/input/snapshot.json` (758 protocols, watchlist 40,
floor $50M, as_of 2026-11-14).

## Hard safety rules
- Do NOT run kit `cli/makefun.mjs`, do not submit, do not connect any wallet, no network calls
  in the entry/dashboard, no git init/commit/push.
- `vendor/makefun-board.ts` must be a byte-for-byte copy of starter's (cp it, verify sha256 equal).
  That is the ONLY file copied verbatim. Every other code file (main.ts, lib/model.ts,
  dashboard/*) you must AUTHOR yourself in this session (write via heredoc/python), informed by
  the starter but not cp'd — transcript authorship counts only lines your session wrote.
- After first full run + screenshots, make at least one genuine revision edit to a code file
  (e.g. fix/improve something you observe in a screenshot or output) and re-run + re-shoot if
  visual. Narrate progress in text between steps (several assistant turns with text).

## Final repo layout (token-radar-v2/)
- `main.ts` (root, Node22 stdlib only, erasable TS): reads `/input/snapshot.json` by default,
  `--input <file|dir>` override; output dir = `--output` or env `MAKEFUN_OUTPUT_DIR` or `/output`.
  Writes `<out>/board.json` ({rows:[...]}), `<out>/data.js` (window.RADAR=...), copies
  `dashboard/` -> `<out>/dashboard/`, `screenshots/` -> `<out>/screenshots/` (require >=3, plain
  names), LAST writes `<out>/dossier.json` via `buildDossier` from `./vendor/makefun-board.ts`
  with caps {text_max_bytes:65536, screenshots:{max:4,max_bytes:524288},
  dashboard:{max_files:400,max_bytes:4194304}}. Runs boardIssue gate before writing; exit 1 with
  message if issue. Deterministic: same input -> same bytes (no timestamps/random in outputs).
- `lib/model.ts`: snapshot parse, model, board build, farm steps, boardIssue, dataScript.
- `vendor/makefun-board.ts`: verbatim kit copy. DELETE old `vendor/makefun-board.adapter.ts`
  and `vendor/README-MISSING-KIT.md`.
- `dashboard/index.html` + `dashboard/app.css` + `dashboard/app.js` (all three; total source
  < 60KB so dossier text shows it whole; index loads `../data.js` then `app.js`, stylesheet
  `app.css`; NO http/https in any attribute/CSS/JS import; no fetch).
  DELETE old `dashboard/data.js` (data.js now lives in output root) and old 77KB index.html.
- `screenshots/1-board.png`, `2-detail.png`, `3-filtered.png`: real renders of the NEW dashboard
  at 1440x900 (gate: long side <=1440, short >=800, each <=512KiB, aim 150-350KB).
  DELETE old screenshots/board.png|detail.png|filtered.png (1600x1000 fails gate).
- DELETE root `board.json`, `dossier.json`, `data/protocols.json` (+data/ dir): starter layout
  has no generated/curated data in repo; outputs go to out/. Keep LICENSE.
- `.gitignore` with `out/`.
- `README.md`, `SPEC-CHECK.md`: rewrite to kit-aligned reality (below).
- `transcripts/`: keep brief.md, WORK-LOG.md, this brief; append alignment record to WORK-LOG.md.

## Model: merge our 142-row model's strengths, snapshot-fields only
Old model (vendor adapter being deleted; read it first): category TVL multiples, TVL damping
above $1B (exponent 0.85), activity/points/funding adjustments, airdrop pool %, radar score,
category farm plans with sybil notes. Snapshot has ONLY: slug,name,category,chains,tvl_usd,
change_7d,mcap_usd,listed_at,gecko_id,symbol. No fees/funding/points/activity — do NOT invent
them. Adapt what transfers, keep starter's judge-aligned core (TVL x growth x maturity, same
function every row, no name special-casing, live-token set aside):
- implied = effective_tvl x category_multiple x growth_mult x maturity_mult x chain_mult, rounded,
  min 1. effective_tvl = damping above $1B exponent 0.85 (our model). growth: clamp(change_7d,
  -60,120), mult=1+pct/100*0.5, null->0. maturity: 0.6+min(age,1095)/1095*0.4, unknown age 365.
  chain_mult = 1 + min(max(chains-1,0),4)*0.02 (breadth, stated).
- category_multiple map over snapshot categories (token value-capture differs by category;
  document rationale in code + dashboard): Derivatives/Interest Rate Derivatives 0.42,
  Prediction Market 0.40, Dexs 0.34, Risk Curators 0.30, Onchain Capital Allocator 0.30,
  RWA 0.28, CDP/CDP Manager 0.26, Lending 0.24, Yield/Yield Aggregator/Liquidity Manager/
  Leveraged Farming/Farm 0.22, Basis Trading 0.24, Chain 0.20, Bridge/Canonical Bridge/
  Cross Chain Bridge 0.18, Liquid Staking/Liquid Restaking/Restaking/Staking Pool/Anchor BTC/
  Restaked BTC 0.16, Stablecoin Wrapper/Dual-Token Stablecoin/CeDeFi 0.18, default/other/null 0.25.
  (Adjust only if a category in board is missing from map -> default; list map in dashboard.)
- Selection: starter logic — all 40 watchlist + early: rankable (pre-token: mcap/gecko/symbol
  all null; category != CEX; name not version-suffixed) below floor, by TVL desc. Starter caps
  early at 160; instead take ALL of them (186 at this snapshot -> board 226 rows; cap constant
  400 for safety). Live rows: non-pre-token, category != CEX, by mcap desc, top 24, set aside.
- Board row fields: rank, slug, name, category, chains, tvl_usd, change_7d, mcap_usd, listed_at,
  gecko_id, symbol, token_status:'pre-token', age_days, implied_value_usd,
  est_airdrop_pool_usd (implied x pool_pct by category band: 10% derivatives/dex/prediction,
  8% curators/allocator/rwa/yield, 6% rest — scenario, labelled estimate),
  radar_score (0-100: 55 log-implied + 20 growth + 15 maturity + 10 chain breadth, rounded),
  watchlist: boolean, model:{category_multiple, effective_tvl_usd, growth_pct, growth_multiplier,
  maturity_multiplier, chain_multiplier, age_days}, farm_steps: string[6] each 20-600 chars.
- Farm steps: 6 steps, category-specific action (lend/dex/bridge/staking/perps/prediction/
  curator/stable/rwa/insurance/default like starter), capital by TVL tier ($50/100/150/250),
  hold days by age (60/45/30), each step text+Cost+Time; step 5 or 6 carries a category
  anti-sybil note adapted from old model (perp self-trade, lending TVL-time, dex wash loops,
  bridge ticket sizes, curator epoch boundaries, generic distinct-funding/months). Derived from
  record only, no hand-written per-name plans.
- boardIssue(board, snapshot): starter checks (watchlist coverage, ranks 1..N, implied
  non-increasing by rank, not all equal, farm steps 3-12 x 20-600 chars, implied positive safe
  int) PLUS rows>=100.
- MODEL_VERSION = 'radar-2'. RadarData for data.js: as_of, source, floor_usd, model constants
  incl. category map + pool bands, model_version, watchlist_size, board_size, early_size,
  live_size, rows (compact incl. radar_score, est_airdrop_pool_usd, watchlist, multipliers so
  page recomputes implied exactly), live.

## Dashboard (author fresh, our dark radar look, starter functionality+)
Dark theme like old v2 (deep navy canvas, emerald/cyan accents, mono numerals) but compact
(<60KB total). Must have: header w/ as_of + counts; lede explaining model in plain words +
"records no token" wording (never "has no token"), estimate disclaimer; facts (watchlist 40,
board rows, early, live set aside); controls: search input, category select, Pre-token/Live
tabs; sortable table (rank/name/TVL/7d/age/implied + score), watchlist badge, category, chains,
implied, pool scenario; row click -> detail dialog: model breakdown (effective TVL, multiples,
recompute check equals board), radar score, pool scenario, 6 farm steps; model panel listing
formula + category multiples + damping/growth/maturity/chain rules; live table (market mcap).
Hash deep links: #q=, #category=, #p=<slug> opens detail on load (for screenshots).
Page recompute of implied from row fields must match board value exactly — design row fields
so it does (carry effective_tvl + multipliers rounded consistently, or recompute from raw
tvl/category/chains/age/change with same constants; verify in node by simulating? at least
ensure formula identical and rounding identical).

## Run + verify (do all, paste outputs into WORK-LOG append)
1. `cd ~/workspace/make-fun/token-radar-v2 && rm -rf out && mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input ../kits/token-radar-01-kit/input/snapshot.json`
2. Determinism: run twice into out/ and out2/, `diff -r` identical, remove out2.
3. Gate self-check script (python or node, inline): board rows count, watchlist coverage 40/40,
   ranks 1..N, implied sorted desc, farm steps bounds, slugs all in snapshot, dashboard files
   (index+css+js, no http in attrs/css/imports), screenshots 3, dims, sizes, dossier size
   <=1.5MiB and dossier rebuild equality: small node snippet importing vendor buildDossier on
   out/ and byte-compare with out/dossier.json. Report each PASS/FAIL.
4. Screenshots: serve nothing; use cached Playwright chromium
   `~/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome --headless --disable-gpu
   --no-sandbox --window-size=1440,900 --screenshot=... 'file://.../out/dashboard/index.html'`
   (dashboard in out/ so ../data.js resolves). Board = plain; detail = #p=<top slug>;
   filtered = #category=<a category with several rows, URL-encoded>. Wait/virtual-time budget
   if needed for render. Check PNG dims/sizes; view at least detail shot file exists >20KB.
   NOTE: screenshots in repo must match out/screenshots copies in dossier — shoot into repo
   screenshots/, then re-run main.ts so out/ copies + dossier regenerate from final shots.
   Order: build -> run -> shoot repo screenshots from out/dashboard -> re-run -> verify.
5. Revision pass (above), then final re-run + re-verify. If revision is visual, re-shoot.

## README / SPEC-CHECK / WORK-LOG
README: what it is, run command (above), layout, model formula + category multiples summary,
caveats (records-no-token, estimates not prices, farm risk, not financial advice), license MIT,
submission NOT done (public repo + owner claim + transcripts still needed).
SPEC-CHECK: table vs gate 7 rows + layout items with evidence; remaining gaps: public GitHub
repo created after competition open (owner = signed-in GitHub account OR .makefun/owner.json
{"wallet":...} naming linked wallet), transcripts bundle (nine-check gate), submission itself.
WORK-LOG append: dated section, what changed, exact commands + outputs (board rows, dossier
bytes, gate checks), screenshot method, note: this log + briefs are the real work record
available in-repo, NOT a fabricated session export; full harness session transcripts must be
bundled at submission via kit cli (not run here).

Final message: summary + numbers (rows, dossier bytes, screenshot sizes/dims, gate results,
files changed/deleted, revision made).
