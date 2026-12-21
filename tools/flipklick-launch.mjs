// Start Protocol Flipklick Launch — lightweight read-only status, safety checks,
// numbered menu (A-F), and live copy-ready prompts for Copilot, ChatGPT, and Codex.
// Never resets, discards, merges, deploys, pushes, changes permissions, or runs CI.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const REPO_SLUG = 'firestarterpro/boardwalk-bets';
const REPO_URL = `https://github.com/${REPO_SLUG}.git`;
const TARGET_USER = 'flipklick';
const TARGET_BRANCH = 'flipklick';

const args = process.argv.slice(2);
const flag = name => args.includes(name);
const option = name => {
  const idx = args.indexOf(name);
  return idx >= 0 ? args[idx + 1] : undefined;
};

const noFetch = flag('--no-fetch');
const promptMode = option('--prompt'); // copilot | chatgpt | codex | all
const repoOverride = option('--repo');

function run(cmd, cmdArgs, cwd) {
  try {
    return {
      ok: true,
      out: execFileSync(cmd, cmdArgs, {
        cwd,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      }).trim(),
    };
  } catch (err) {
    return {
      ok: false,
      out: `${err.stdout ?? ''}\n${err.stderr ?? ''}`.trim(),
    };
  }
}

function findDesktopCandidates() {
  const desktops = new Set();
  if (process.platform === 'win32') {
    const ps = run('powershell', [
      '-NoProfile',
      '-Command',
      "[Environment]::GetFolderPath('Desktop')",
    ]);
    if (ps.ok && ps.out) desktops.add(ps.out);
    desktops.add(join(homedir(), 'OneDrive', 'Desktop'));
  }
  desktops.add(join(homedir(), 'Desktop'));

  const folderNames = ['Boardwalk bets', 'Boardwalk Bets', 'boardwalk-bets'];
  const matches = [];
  for (const d of desktops) {
    for (const f of folderNames) {
      const candidate = join(d, f);
      if (existsSync(candidate)) matches.push(candidate);
    }
  }
  const preferredDesktop = [...desktops][0] ?? join(homedir(), 'Desktop');
  return { matches: [...new Set(matches)], defaultTarget: join(preferredDesktop, 'Boardwalk bets') };
}

function checkGhAuth() {
  const res = run('gh', ['auth', 'status', '--hostname', 'github.com']);
  if (!res.ok && !res.out) return { status: 'missing', active: null, raw: 'GitHub CLI (gh) not found.' };
  const activeMatch = res.out.match(/Logged in to github\.com account (\S+)[\s\S]*?Active account:\s*true/i)
    ?? res.out.match(/Logged in to github\.com(?: as| account)\s+(\S+)/i);
  const active = activeMatch ? activeMatch[1].replace(/[.,)]+$/, '') : null;
  if (!active) return { status: 'logged-out', active: null, raw: res.out || 'Not signed in to GitHub.' };
  if (active.toLowerCase() === TARGET_USER) return { status: 'ok', active, raw: res.out };
  return { status: 'wrong-account', active, raw: res.out };
}

const readJson = path => JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));

async function readLiveState(repoDir) {
  const pkg = existsSync(join(repoDir, 'package.json'))
    ? readJson(join(repoDir, 'package.json'))
    : { version: 'unknown' };

  const swPath = join(repoDir, 'public', 'sw.js');
  const swMatch = existsSync(swPath)
    ? readFileSync(swPath, 'utf8').match(/CACHE = '(boardwalk-bets-shell-v\d+)'/)
    : null;
  const swCache = swMatch ? swMatch[1] : 'unknown';

  const tracksPath = join(repoDir, 'public', 'assets', 'music', 'tracks.json');
  const musicCount = existsSync(tracksPath) ? readJson(tracksPath).length : 0;

  const voicesPath = join(repoDir, 'public', 'assets', 'voices', 'manifest.json');
  const voiceCount = existsSync(voicesPath) ? readJson(voicesPath).length : 0;

  let cabinetCount = 0;
  let boardCount = 0;
  let boardNames = [];
  const gamePath = join(repoDir, 'public', 'src', 'core', 'game.js');
  if (existsSync(gamePath)) {
    globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
    try {
      const game = await import(pathToFileURL(gamePath).href);
      cabinetCount = Object.keys(game.CABINETS ?? {}).length;
      boardNames = Object.keys(game.BOARDS ?? {});
      boardCount = boardNames.length;
    } catch {
      cabinetCount = 0;
    }
  }

  const head = run('git', ['rev-parse', '--short', 'HEAD'], repoDir).out || 'unknown';
  const branch = run('git', ['branch', '--show-current'], repoDir).out || '(detached)';
  const statusOut = run('git', ['status', '--short'], repoDir).out;
  const dirtyLines = statusOut ? statusOut.split(/\r?\n/).filter(Boolean) : [];
  const masterPlanExists = existsSync(join(repoDir, 'docs', 'MASTER_PLAN.md'));
  const hasBrawl = existsSync(join(repoDir, 'public', 'src', 'brawl', 'brawl.js'));

  let originFlipklick = 'unknown';
  let originMain = 'unknown';
  let originOwner = 'unknown';
  let fetchNote = 'skipped (--no-fetch)';
  if (!noFetch) {
    const f = run('git', ['fetch', 'origin', '--prune'], repoDir);
    fetchNote = f.ok ? 'fetched origin' : `fetch failed: ${f.out.split(/\r?\n/)[0]}`;
  }
  const fk = run('git', ['rev-parse', '--short', 'origin/flipklick'], repoDir);
  if (fk.ok) originFlipklick = fk.out;
  const mn = run('git', ['rev-parse', '--short', 'origin/main'], repoDir);
  if (mn.ok) originMain = mn.out;
  const ow = run('git', ['rev-parse', '--short', 'origin/feat/gameplay-reconstruction'], repoDir);
  if (ow.ok) originOwner = ow.out;

  const prRes = run('gh', ['pr', 'list', '--repo', REPO_SLUG, '--state', 'open', '--limit', '10'], repoDir);
  const openPrs = prRes.ok ? (prRes.out || 'None') : 'Unavailable (check gh auth / network)';

  const gitUser = run('git', ['config', 'user.name'], repoDir).out || '(unset)';
  const gitEmail = run('git', ['config', 'user.email'], repoDir).out || '(unset)';

  return {
    repoDir,
    version: pkg.version,
    swCache,
    cabinetCount,
    boardCount,
    boardNames,
    musicCount,
    voiceCount,
    head,
    branch,
    dirtyLines,
    masterPlanExists,
    hasBrawl,
    originFlipklick,
    originMain,
    originOwner,
    fetchNote,
    openPrs,
    gitUser,
    gitEmail,
  };
}

function buildPrompts(s) {
  const rooms = s.boardNames.length ? s.boardNames.join(', ') : 'boardwalk, corridor, casino, lounge, deck, vip';
  const brawlLine = s.hasBrawl
    ? '- Joint decision pending: Funk Brawls (`public/src/brawl/brawl.js` / `brawlPerk`) exists in the build, while `docs/MASTER_PLAN.md` §19 excludes combat/character stats. Do not expand or delete it without joint approval with firestarterpro.'
    : '- Funk Brawls not detected in `public/src/brawl/brawl.js`.';

  const copilot = [
    `Inspect GitHub repo ${REPO_SLUG} on branch \`${TARGET_BRANCH}\` (commit \`${s.originFlipklick !== 'unknown' ? s.originFlipklick : s.head}\`; version v${s.version}, cache ${s.swCache}).`,
    `Read README.md, AGENTS.md, docs/MASTER_PLAN.md, docs/CABINET_CATALOG.md, and docs/DECISIONS.md.`,
    `Give me a concise breakdown of:`,
    `1. All ${s.cabinetCount} playable slot cabinets grouped by theme, and where faces (\`public/assets/cabinets/\`) and symbols (\`public/assets/themes/<theme>/\`) live.`,
    `2. The ${s.boardCount} scenes (${rooms}), 6-chapter story, 3 built word puzzles (+ \`Word Dice\` planned as a joint decision), ${s.musicCount} music tracks, ${s.voiceCount} voice clips, and Funk Brawls (joint decision vs. MASTER_PLAN.md §19).`,
    `3. Clean talking points I can share with firestarterpro before making edits on \`${TARGET_BRANCH}\`.`,
    `Rules: website-first noncommercial gift for Mom, no real money, no ads, no GitHub Actions, no direct merge to main or deploy.`,
  ].join('\n');

  const chatgpt = [
    `Act as director and brainstorming partner for **Boardwalk Bets** (${REPO_SLUG}, my branch: \`${TARGET_BRANCH}\`, commit \`${s.head}\`, v${s.version}).`,
    `Current verified game:`,
    `- Dependency-free native ES-module JS, HTML5 Canvas, CSS, Web Audio, offline Service Worker (${s.swCache}), Cloudflare Worker password gate.`,
    `- ${s.cabinetCount} playable slot cabinets across 10 themes, 3 grids (3x3, 3x5, 5x5), 30 core interactive bonus tiers + Tennessee 5-tier ladder.`,
    `- ${s.boardCount} scenes (${rooms}), 6-chapter story (finishable at 0 credits), 16 playable stars, 3 word puzzles (Boardwalk Words, Lucky Letter Wheel, Cargo Shuffle; \`Word Dice\` is planned), ${s.musicCount} music tracks, ${s.voiceCount} voice clips, Christmas welcome card.`,
    brawlLine,
    `- Folder map: \`public/assets/cabinets/\`, \`public/assets/themes/<theme>/\`, \`public/assets/characters/{portraits,walking,brawl}/\`, \`public/assets/{music,voices}/\`, \`public/src/{core,slots,world,brawl,audio}/\`.`,
    `Help me design focused changes (like updating slot faces, symbols, or UX polish) and turn chosen ideas into short implementation briefs for OpenCode on \`${TARGET_BRANCH}\`. Separate verified facts from new proposals; never suggest GitHub Actions, real money, ads, or unapproved deploys.`,
  ].join('\n');

  const codex = [
    `Work only in my local checkout of ${REPO_SLUG} on branch \`${TARGET_BRANCH}\` (base commit \`${s.head}\`, v${s.version}, ${s.swCache}).`,
    `First read AGENTS.md, CLAUDE.md, README.md, docs/MASTER_PLAN.md, and docs/CABINET_CATALOG.md. Run \`git status\` first and preserve any uncommitted edits.`,
    `Verified layout: ${s.cabinetCount} cabinets, ${s.boardCount} scenes (${rooms}), ${s.musicCount} music tracks, ${s.voiceCount} voice clips. Paths: \`public/assets/cabinets/\`, \`public/assets/themes/<theme>/\`, \`public/assets/characters/\`, \`public/src/{core,slots,world,brawl,audio}/\`.`,
    brawlLine,
    `- Also keep \`Word Dice\` flagged as a joint decision before building.`,
    `Task: <PASTE ONE SCOPED TASK HERE>.`,
    `At completion run \`npm run check && npm run simulate\`, bump \`public/sw.js\` cache if assets changed, and stop before pushing, merging, deploying, changing permissions, or triggering GitHub Actions.`,
  ].join('\n');

  return { copilot, chatgpt, codex };
}

function printMissingRepo(defaultTarget, auth) {
  console.log('=== Start Protocol Flipklick Launch ===');
  console.log(`GitHub auth: ${auth.status}${auth.active ? ` (${auth.active})` : ''}`);
  if (auth.status === 'missing') {
    console.log('  Install GitHub CLI (winget install GitHub.cli), then run:');
    console.log('    gh auth login --hostname github.com');
  } else if (auth.status === 'logged-out') {
    console.log('  Sign in as flipklick:');
    console.log('    gh auth login --hostname github.com');
  } else if (auth.status === 'wrong-account') {
    console.log(`  WARNING: Active gh account is "${auth.active}", not "${TARGET_USER}".`);
    console.log(`  Switch or log in as ${TARGET_USER}:`);
    console.log('    gh auth login --hostname github.com   # or: gh auth switch --user flipklick');
  }
  console.log(`\nLocal checkout NOT found in Desktop "Boardwalk bets" folder.`);
  console.log(`Target folder: ${defaultTarget}`);
  console.log('\nSafe clone commands (run only if that folder does not hold other files):');
  console.log(`  git clone ${REPO_URL} "${defaultTarget}"`);
  console.log(`  cd "${defaultTarget}"`);
  console.log(`  git checkout -B ${TARGET_BRANCH} origin/${TARGET_BRANCH}`);
  console.log('  npm run check && npm run simulate');
  console.log('\nThen re-run: Start Protocol Flipklick Launch');
}

function printMenu() {
  console.log('\n=== Choose Next Step (A-F) ===');
  console.log('  A. Play/test the game locally.               (npm run check && npm run simulate, then npm run dev)');
  console.log('  B. Develop features using OpenCode.          (stay on flipklick; never overwrite uncommitted edits)');
  console.log('  C. Collaborate through Microsoft Copilot.    (node tools/flipklick-launch.mjs --prompt copilot)');
  console.log('  D. Collaborate through ChatGPT/Codex.        (node tools/flipklick-launch.mjs --prompt chatgpt | codex)');
  console.log('  E. Push changes to GitHub through a reviewed PR. (push origin flipklick -> open PR; do not merge)');
  console.log('  F. Prepare a shareable website preview.      (local/LAN preview only; NO deploy/publish without owner approval)');
}

async function main() {
  const auth = checkGhAuth();
  let repoDir = repoOverride ? resolve(repoOverride) : null;
  let defaultTarget = repoDir ?? '';

  if (!repoDir) {
    const found = findDesktopCandidates();
    defaultTarget = found.defaultTarget;
    repoDir = found.matches[0] ?? null;
  }

  if (!repoDir || !existsSync(join(repoDir, '.git'))) {
    printMissingRepo(defaultTarget || repoDir, auth);
    printMenu();
    process.exit(0);
  }

  const state = await readLiveState(repoDir);
  if (promptMode) {
    const prompts = buildPrompts(state);
    if (promptMode === 'copilot' || promptMode === 'chatgpt' || promptMode === 'codex') {
      console.log(prompts[promptMode]);
    } else if (promptMode === 'all') {
      console.log('--- COPILOT PROMPT ---\n' + prompts.copilot);
      console.log('\n--- CHATGPT PROMPT ---\n' + prompts.chatgpt);
      console.log('\n--- CODEX PROMPT ---\n' + prompts.codex);
    } else {
      console.error(`Unknown --prompt value "${promptMode}". Use: copilot | chatgpt | codex | all`);
      process.exit(1);
    }
    return;
  }

  console.log('=== Start Protocol Flipklick Launch ===');
  console.log(`Repo checkout : ${state.repoDir}`);
  console.log(`GitHub auth   : ${auth.status}${auth.active ? ` (${auth.active})` : ''}`);
  if (auth.status === 'wrong-account') {
    console.log(`  WARNING     : Active account is "${auth.active}", expected "${TARGET_USER}". Run: gh auth switch --user ${TARGET_USER}`);
  } else if (auth.status !== 'ok') {
    console.log(`  ACTION      : Authenticate as "${TARGET_USER}" via: gh auth login --hostname github.com`);
  }
  console.log(`Git identity  : ${state.gitUser} <${state.gitEmail}>`);
  console.log(`Branch / HEAD : ${state.branch} @ ${state.head} (${state.fetchNote})`);
  console.log(`Remote refs   : origin/flipklick=${state.originFlipklick} | origin/main=${state.originMain} | origin/feat/gameplay-reconstruction=${state.originOwner}`);
  console.log(`Working tree  : ${state.dirtyLines.length ? `${state.dirtyLines.length} uncommitted change(s) — DO NOT OVERWRITE` : 'clean'}`);
  if (state.dirtyLines.length) {
    state.dirtyLines.slice(0, 10).forEach(line => console.log(`    ${line}`));
    if (state.dirtyLines.length > 10) console.log(`    ... and ${state.dirtyLines.length - 10} more`);
  }
  if (state.branch !== TARGET_BRANCH) {
    console.log(`  NOTE        : Not on "${TARGET_BRANCH}". Only switch if clean or after stashing with approval:`);
    console.log(`                git checkout -B ${TARGET_BRANCH} origin/${TARGET_BRANCH}`);
  }
  console.log(`Open PRs      : ${state.openPrs}`);

  console.log('\n=== Live Game & Rules Snapshot ===');
  console.log(`Version / SW  : v${state.version} | ${state.swCache}`);
  console.log(`Playable game : ${state.cabinetCount} cabinets | ${state.boardCount} scenes (${state.boardNames.join(', ')})`);
  console.log(`Audio assets  : ${state.musicCount} music tracks | ${state.voiceCount} voice clips`);
  console.log(`Master plan   : ${state.masterPlanExists ? 'docs/MASTER_PLAN.md present' : 'MISSING docs/MASTER_PLAN.md'}`);
  console.log(`Joint flags   :`);
  console.log(`  - Funk Brawls (public/src/brawl/brawl.js / brawlPerk) vs. MASTER_PLAN.md §19 combat exclusion — joint decision, do NOT auto-change.`);
  console.log(`  - Word Dice (4th word puzzle listed in MASTER_PLAN.md §19) — planned, joint decision before building.`);
  console.log(`Safety rails  : No GitHub Actions, no merge to main, no deploy/publish, no permission changes without owner approval.`);
  printMenu();
}

await main();
