import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { boardIssue, buildRadar, dataScript, parseSnapshot } from './lib/model.ts';
import { buildDossier } from './vendor/makefun-board.ts';

const root = fileURLToPath(new URL('.', import.meta.url));

function arg(name: string, fallback: string): string {
  const flag = `--${name}`;
  const index = process.argv.indexOf(flag);
  if (index >= 0 && process.argv[index + 1]) return process.argv[index + 1]!;
  const assigned = process.argv.find(value => value.startsWith(`${flag}=`));
  return assigned ? assigned.slice(flag.length + 1) : fallback;
}

const inputArg = arg('input', '/input');
const inputPath = inputArg.endsWith('.json') ? inputArg : join(inputArg, 'snapshot.json');
if (!existsSync(inputPath)) {
  console.error(`token radar: no snapshot at ${inputPath}`);
  process.exit(2);
}

const outputPath = arg('output', process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const snapshot = parseSnapshot(readFileSync(inputPath, 'utf8'));
const { board, radar } = buildRadar(snapshot);
const issue = boardIssue(board, snapshot);
if (issue) {
  console.error(`token radar: board gate: ${issue}`);
  process.exit(1);
}

mkdirSync(outputPath, { recursive: true });
writeFileSync(join(outputPath, 'board.json'), JSON.stringify({ rows: board }) + '\n');
writeFileSync(join(outputPath, 'data.js'), dataScript(radar));

// Copy only direct files so the generated dossier has a predictable payload.
function copyFiles(source: string, destination: string): string[] {
  mkdirSync(destination, { recursive: true });
  const names: string[] = [];
  for (const name of readdirSync(source)) {
    if (name.startsWith('.')) continue;
    const sourcePath = join(source, name);
    if (!statSync(sourcePath).isFile()) continue;
    copyFileSync(sourcePath, join(destination, name));
    names.push(name);
  }
  return names;
}

const dashboardFiles = copyFiles(join(root, 'dashboard'), join(outputPath, 'dashboard'));
const screenshotFiles = copyFiles(join(root, 'screenshots'), join(outputPath, 'screenshots'));
if (dashboardFiles.length < 3 || !dashboardFiles.includes('index.html') || screenshotFiles.length < 3) {
  throw new Error('dashboard requires index, CSS, JS and at least 3 screenshots');
}
if (screenshotFiles.some(name => !/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name))) {
  throw new Error('invalid screenshot filename');
}

const dossier = buildDossier(outputPath, {
  text_max_bytes: 65536,
  screenshots: { max: 4, max_bytes: 524288 },
  dashboard: { max_files: 400, max_bytes: 4194304 },
});
writeFileSync(join(outputPath, 'dossier.json'), dossier);
console.log(`token radar: ${snapshot.protocols.length} protocols, ${snapshot.watchlist.length} watchlist, ${board.length} rows (${radar.early_size} early, ${radar.live_size} live set aside)`);
console.log(`token radar: wrote board.json, data.js, dashboard (${dashboardFiles.length} files), screenshots (${screenshotFiles.length} images), dossier.json`);
