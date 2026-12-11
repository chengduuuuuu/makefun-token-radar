import { readFileSync } from 'node:fs';

export interface Protocol {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  gecko_id: string | null;
  symbol: string | null;
}
export interface Snapshot {
  as_of: string;
  source: string;
  floor_usd: number;
  protocols: Protocol[];
  watchlist: string[];
}
export const MODEL_VERSION = 'radar-2';
export const CATEGORY_MULTIPLES: Record<string, number> = {
  'Derivatives':0.42,'Interest Rate Derivatives':0.42,'Prediction Market':0.40,'Dexs':0.34,'Risk Curators':0.30,'Onchain Capital Allocator':0.30,'RWA':0.28,'CDP':0.26,'CDP Manager':0.26,'Lending':0.24,'Basis Trading':0.24,
  'Yield':0.22,'Yield Aggregator':0.22,'Liquidity Manager':0.22,'Leveraged Farming':0.22,'Farm':0.22,'Chain':0.20,'Bridge':0.18,'Canonical Bridge':0.18,'Cross Chain Bridge':0.18,'Liquid Staking':0.16,'Liquid Restaking':0.16,'Restaking':0.16,'Staking Pool':0.16,'Anchor BTC':0.16,'Restaked BTC':0.16,'Stablecoin Wrapper':0.18,'Dual-Token Stablecoin':0.18,'CeDeFi':0.18
};
export const POOL_BANDS = { high: 0.10, mid: 0.08, base: 0.06 };
export const MULTIPLES_REASON = 'Multiples reflect differing token value capture: trading and derivatives capture more direct activity; capital, lending and yield categories capture less; bridges, staking and infrastructure receive lower multiples.';

// Validate external snapshot fields before the model relies on their shape.
export function parseSnapshot(text: string): Snapshot {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error('Invalid snapshot JSON');
  }
  if (!value || typeof value !== 'object') throw new Error('Invalid snapshot: expected an object');
  const x = value as Record<string, unknown>;
  if (typeof x.as_of !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(x.as_of) || !Number.isFinite(Date.parse(`${x.as_of}T00:00:00Z`))) {
    throw new Error('Invalid snapshot: as_of must be a valid YYYY-MM-DD date');
  }
  if (typeof x.source !== 'string' || !x.source.trim()) throw new Error('Invalid snapshot: source must be a non-empty string');
  if (typeof x.floor_usd !== 'number' || !Number.isFinite(x.floor_usd) || x.floor_usd <= 0) throw new Error('Invalid snapshot: floor_usd must be a positive number');
  if (!Array.isArray(x.protocols)) throw new Error('Invalid snapshot: protocols must be an array');
  if (!Array.isArray(x.watchlist) || x.watchlist.some((slug) => typeof slug !== 'string')) throw new Error('Invalid snapshot: watchlist must contain strings');
  const nullableString = (v: unknown) => v === null || typeof v === 'string';
  for (const [i, item] of x.protocols.entries()) {
    if (!item || typeof item !== 'object') throw new Error(`Invalid snapshot: protocols[${i}] must be an object`);
    const p = item as Record<string, unknown>;
    if (typeof p.slug !== 'string' || !p.slug || typeof p.name !== 'string' || !p.name) throw new Error(`Invalid snapshot: protocols[${i}] needs slug and name strings`);
    if (!nullableString(p.category)) throw new Error(`Invalid snapshot: protocols[${i}].category must be a string or null`);
    if (!Array.isArray(p.chains) || p.chains.some((c) => typeof c !== 'string')) throw new Error(`Invalid snapshot: protocols[${i}].chains must contain strings`);
    if (typeof p.tvl_usd !== 'number' || !Number.isFinite(p.tvl_usd) || p.tvl_usd < 0) throw new Error(`Invalid snapshot: protocols[${i}].tvl_usd must be a non-negative number`);
    for (const key of ['change_7d', 'mcap_usd']) if (!(p[key] === null || (typeof p[key] === 'number' && Number.isFinite(p[key])))) throw new Error(`Invalid snapshot: protocols[${i}].${key} must be a number or null`);
    for (const key of ['listed_at', 'gecko_id', 'symbol']) if (!nullableString(p[key])) throw new Error(`Invalid snapshot: protocols[${i}].${key} must be a string or null`);
  }
  return x as unknown as Snapshot;
}
export function readSnapshot(path: string): Snapshot { return parseSnapshot(readFileSync(path, 'utf8')); }
const ageDays = (as: string, listed: string | null) => { if (!listed) return null; const a = Date.parse(as + 'T00:00:00Z'), b = Date.parse(listed + 'T00:00:00Z'); return Number.isFinite(a) && Number.isFinite(b) ? Math.max(0, Math.floor((a - b) / 86400000)) : null; };
const round = (n: number) => Math.max(1, Math.round(n));
const eff = (n: number) => n <= 1e9 ? n : Math.round(1e9 + Math.pow(n - 1e9, .85) * Math.pow(1e9, .15));
const catMult = (c: string | null) => CATEGORY_MULTIPLES[c ?? ''] ?? .25;
const poolPct = (c: string | null) => { const x = (c ?? '').toLowerCase(); if (x.includes('derivative') || x.includes('dex') || x.includes('prediction')) return POOL_BANDS.high; if (x.includes('curator') || x.includes('allocator') || x.includes('rwa') || x.includes('yield')) return POOL_BANDS.mid; return POOL_BANDS.base; };
const versioned = /\s(?:V\d+(?:\.\d+)?|v\d+(?:\.\d+)?|\d+\.\d+)$/;
const rankable = (p: Protocol) => p.mcap_usd === null && p.gecko_id === null && p.symbol === null && p.category !== 'CEX' && !versioned.test(p.name);
function stepText(p: Protocol, age: number | null): string[] {
 const c=(p.category??'').toLowerCase(),chain=p.chains[0]??'its main chain',capital=p.tvl_usd>=5e9?250:p.tvl_usd>=1e9?150:p.tvl_usd>=1e8?100:50,hold=age===null?30:age<180?60:age<365?45:30;
 let action=`Deposit $${capital} of USDC into ${p.name} on ${chain} and keep the position open.`;
 if(/lend|cdp|collateral/.test(c))action=`Supply $${capital} of USDC to ${p.name} on ${chain}; monitor collateral and borrowing costs.`;
 else if(/dex|yield|farm|liquidity/.test(c))action=`Provide $${capital} of liquidity to ${p.name}'s main pool on ${chain}; track fees and impermanent loss.`;
 else if(/bridge/.test(c))action=`Bridge $${capital} through ${p.name} to ${chain} and use the funds there; verify the destination before signing.`;
 else if(/staking|restak/.test(c))action=`Stake $${capital} of the chain asset through ${p.name}; check lockups and withdrawal queues.`;
 else if(/derivative|perp/.test(c))action=`Deposit $${capital} as margin on ${p.name} and place one small, risk-limited hedge; avoid self-trades.`;
 else if(/prediction/.test(c))action=`Fund $${capital} on ${p.name} and take a small position in a market you understand.`;
 else if(/curator|allocator/.test(c))action=`Deposit $${capital} into a ${p.name} vault on ${chain}; review the vault strategy and epoch boundary.`;
 else if(/stable/.test(c))action=`Mint or deposit $${capital} of the stable asset through ${p.name} on ${chain}; verify redemption terms.`;
 else if(/rwa/.test(c))action=`Acquire $${capital} of ${p.name}'s yield asset on ${chain} after reviewing eligibility and redemption rules.`;
 else if(/insurance/.test(c))action=`Buy a small amount of cover from ${p.name} on ${chain}; read exclusions before committing capital.`;
 const anti=/derivative|perp/.test(c)?'Avoid matched trades between linked accounts; perp venues detect self-trading.':/lend|cdp/.test(c)?'Lending rewards often weigh TVL over time; avoid short-lived deposits and wallet splitting.':/dex/.test(c)?'Avoid wash loops; prioritize real pairs, time in pool and organic fees.':/bridge/.test(c)?'Use realistic tickets over multiple weeks rather than dust transfers.':/curator|allocator|yield/.test(c)?'Keep a position across epoch boundaries and check withdrawal queues.':'Use distinct funding sources and sustain genuine activity across multiple months.';
 return [`Use a wallet you control, secure its recovery phrase offline, and confirm the official app URL before connecting. Cost: no protocol deposit. Time: 5 minutes.`,`${action} Cost: $${capital} capital plus network fees. Time: 15 minutes to set up.`,`Make one genuine, useful action each week and keep a record of transactions. Cost: gas and any market fees. Time: 10 minutes weekly.`,`Maintain the position for about ${hold} days if its terms and risks remain acceptable; do not borrow simply to qualify. Cost: capital remains exposed. Time: ${hold} days.`,`Review the protocol's published rewards and eligibility rules before changing the position. ${anti} Cost: no fee to review. Time: 10 minutes.`,`Exit only after checking withdrawal delays, fees and taxes; record the outcome and never pay an unofficial claim link. Cost: exit fees may apply. Time: 10 minutes.`];
}
export interface BoardRow {rank:number;slug:string;name:string;category:string|null;chains:string[];tvl_usd:number;change_7d:number|null;mcap_usd:number|null;listed_at:string|null;gecko_id:string|null;symbol:string|null;token_status:'pre-token';age_days:number|null;implied_value_usd:number;est_airdrop_pool_usd:number;radar_score:number;watchlist:boolean;model:{category_multiple:number;effective_tvl_usd:number;growth_pct:number;growth_multiplier:number;maturity_multiplier:number;chain_multiplier:number;age_days:number|null};farm_steps:string[]}
export function buildRadar(s: Snapshot) {
  const idx = new Map(s.protocols.map(p => [p.slug, p]));
  const chosen = new Map<string, Protocol>();
  for (const slug of s.watchlist) { const p = idx.get(slug); if (p) chosen.set(slug, p); }
  const early = s.protocols.filter(p => !chosen.has(p.slug) && rankable(p) && p.tvl_usd < s.floor_usd)
    .sort((a, b) => b.tvl_usd - a.tvl_usd || a.slug.localeCompare(b.slug));
  for (const p of early) chosen.set(p.slug, p);
  if (chosen.size > 400) throw new Error('Board exceeds 400-row safety cap');

  // Radar score keeps the documented 55/20/15/10 weighting. Implied value
  // uses a 6..9.5 log10 band so this board's $1M-$3B range spreads visibly.
  const board = [...chosen.values()].map(p => {
    const age = ageDays(s.as_of, p.listed_at);
    const ageModel = age ?? 365;
    const effective = eff(p.tvl_usd);
    const cm = catMult(p.category);
    const growth = Math.min(120, Math.max(-60, p.change_7d ?? 0));
    const gm = 1 + growth / 100 * .5;
    const mm = .6 + Math.min(ageModel, 1095) / 1095 * .4;
    const chm = 1 + Math.min(Math.max(p.chains.length - 1, 0), 4) * .02;
    const implied = round(effective * cm * gm * mm * chm);
    const pool = round(implied * poolPct(p.category));
    const log = Math.max(0, Math.min(1, (Math.log10(Math.max(1, implied)) - 6) / (9.5 - 6)));
    const score = Math.round(55 * log + 20 * ((growth + 60) / 180) + 15 * ((mm - .6) / .4) + 10 * ((chm - 1) / .08));
    return { p, age, effective, cm, growth, gm, mm, chm, implied, pool, score };
  }).sort((a, b) => b.implied - a.implied || a.p.slug.localeCompare(b.p.slug))
    .map((x, i): BoardRow => ({
      rank: i + 1, slug: x.p.slug, name: x.p.name, category: x.p.category, chains: x.p.chains,
      tvl_usd: x.p.tvl_usd, change_7d: x.p.change_7d, mcap_usd: x.p.mcap_usd,
      listed_at: x.p.listed_at, gecko_id: x.p.gecko_id, symbol: x.p.symbol,
      token_status: 'pre-token', age_days: x.age, implied_value_usd: x.implied,
      est_airdrop_pool_usd: x.pool, radar_score: x.score, watchlist: s.watchlist.includes(x.p.slug),
      model: { category_multiple: x.cm, effective_tvl_usd: x.effective, growth_pct: x.growth,
        growth_multiplier: x.gm, maturity_multiplier: x.mm, chain_multiplier: x.chm, age_days: x.age },
      farm_steps: stepText(x.p, x.age),
    }));
 const live=s.protocols.filter(p=>!rankable(p)&&p.category!=='CEX'&&(p.mcap_usd!==null||p.gecko_id!==null||p.symbol!==null)).sort((a,b)=>(b.mcap_usd??0)-(a.mcap_usd??0)||a.slug.localeCompare(b.slug)).slice(0,24);
 const radar={as_of:s.as_of,source:s.source,floor_usd:s.floor_usd,model_version:MODEL_VERSION,watchlist_size:s.watchlist.length,board_size:board.length,early_size:board.filter(r=>!r.watchlist).length,live_size:live.length,constants:{category_multiples:CATEGORY_MULTIPLES,pool_bands:POOL_BANDS,damping:{threshold_usd:1e9,exponent:.85},growth:{floor:-60,cap:120,weight:.5},maturity:{floor:.6,range:.4,days:1095,unknown_age_days:365},chain:{per_additional_chain:.02,max_additional_chains:4}},rows:board.map(r=>({rank:r.rank,slug:r.slug,name:r.name,category:r.category,chains:r.chains,tvl_usd:r.tvl_usd,change_7d:r.change_7d,listed_at:r.listed_at,age_days:r.age_days,implied_value_usd:r.implied_value_usd,est_airdrop_pool_usd:r.est_airdrop_pool_usd,radar_score:r.radar_score,watchlist:r.watchlist,...r.model,farm_steps:r.farm_steps})),live};return {board,radar};}
export function boardIssue(board:BoardRow[],s:Snapshot):string|null {if(board.length<100)return 'board must have at least 100 rows';const slugs=new Set(board.map(r=>r.slug));if(s.watchlist.some(x=>!slugs.has(x)))return 'watchlist coverage failed';if(board.some((r,i)=>r.rank!==i+1))return 'ranks must be 1..N';if(board.some((r,i)=>i>0&&board[i-1]!.implied_value_usd<r.implied_value_usd))return 'implied values rise by rank';if(new Set(board.map(r=>r.implied_value_usd)).size<2)return 'all implied values equal';for(const r of board){if(!Number.isSafeInteger(r.implied_value_usd)||r.implied_value_usd<1)return `invalid implied value: ${r.slug}`;if(!s.protocols.some(p=>p.slug===r.slug))return `unknown slug: ${r.slug}`;if(r.farm_steps.length<3||r.farm_steps.length>12||r.farm_steps.some(x=>x.trim().length<20||x.trim().length>600))return `invalid farm steps: ${r.slug}`;}return null;}
export function dataScript(r:any){return `window.RADAR=${JSON.stringify(r)};\n`;}
