# Token Radar 2

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/chengduuuuuu/makefun-token-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/chengduuuuuu/makefun-token-radar/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

A static, zero-network research dashboard ranking protocols whose snapshot records show no token. It reads the sealed DefiLlama snapshot, includes the full 40-row watchlist plus eligible early protocols below the floor, and sets live-token records aside.

## Run

From this directory with Node.js 22 or newer:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts --input ../kits/token-radar-01-kit/input/snapshot.json
```

`--input` accepts a snapshot JSON file or a directory containing `snapshot.json`. The default is `/input/snapshot.json`; output defaults to `MAKEFUN_OUTPUT_DIR` or `/output`. The runner writes `board.json`, `data.js`, the static dashboard and its screenshots, then writes `dossier.json` with the official vendored library.

## Model

For every pre-token row: `implied = round(effective TVL × category multiple × growth multiplier × maturity multiplier × chain multiplier)`, minimum $1. TVL above $1B is damped with exponent 0.85. Growth uses the clamped seven-day change (−60% to 120%) at half weight. Maturity rises from 0.6 to 1.0 over 1,095 days, using 365 days when age is unknown. Each additional recorded chain adds 2%, up to four. Category multiples reflect differing expected token value capture: derivatives 0.42, prediction 0.40, DEX 0.34, lending 0.24, yield 0.22, chains 0.20, bridges 0.18, staking 0.16, and a documented category map plus 0.25 default in `lib/model.ts` and the dashboard.

Airdrop pool figures are scenarios (10%, 8% or 6% of implied value by category band), not announced allocations. A protocol records no token means only that the snapshot has no token identifiers; it is not proof that no token exists. Farm steps are generic, category-aware suggestions derived from snapshot fields; they carry financial, smart-contract and eligibility risk. Values are estimates, not prices or launch predictions. This is not financial advice.

## Layout

- `main.ts`, `lib/model.ts`: snapshot-only model and deterministic output writer.
- `vendor/makefun-board.ts`: byte-for-byte official kit dossier library.
- `dashboard/`: authored static page, styles and interaction code; local files only.
- `screenshots/`: required rendered dashboard captures.
- `out/`: generated outputs (ignored by Git).
- `transcripts/`: supplied briefs and the work log available in this repository.

MIT license; see `LICENSE`. Submission has not been made. Owner claim and a complete harness transcript bundle remain requirements before submission.
