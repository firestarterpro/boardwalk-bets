import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const scratch = mkdtempSync(join(tmpdir(), 'boardwalk-sim-'));
const output = spawnSync(process.execPath, ['--input-type=module', '-e', `
  globalThis.localStorage = { data: null, getItem() { return this.data; }, setItem(key, value) { this.data = value; } };
  const game = await import(${JSON.stringify(pathToFileURL(join(process.cwd(), 'public/src/game.js')).href)});
  const storage = await import(${JSON.stringify(pathToFileURL(join(process.cwd(), 'public/src/storage.js')).href)});
  const content = await import(${JSON.stringify(pathToFileURL(join(process.cwd(), 'public/src/content.js')).href)});

  // 1. Legacy v1 -> v2 migration
  const sample = storage.emptySave();
  const oldSave = { ...sample, version: 1, bonuses: { harbor: sample.bonuses.harbor, starboard: sample.bonuses.starboard } };
  const migrated = storage.validateSave(oldSave);
  assert.equal(migrated.bonuses.mission.tier, 0, 'older saves gain new cabinet progress records');
  assert.equal(migrated.settings.volume, 0.7, 'migrated saves receive default volume');

  // 2. Deterministic round, commit-before-presentation, exactly-once settlement
  sample.location = { scene: 'casino', x: 5, y: 4, facing: 'up' };
  const a = game.makeRound(sample, 'harbor', 10, 1);
  const b = game.makeRound(sample, 'harbor', 10, 1);
  assert.deepEqual(a.reels, b.reels, 'same committed state must produce same reels');
  game.commitRound(sample, a);
  assert.equal(sample.pendingRound.id, a.id);
  const before = sample.credits;
  game.settleRound(sample);
  const afterOneSettle = sample.credits;
  game.settleRound(sample);
  assert.equal(sample.credits, afterOneSettle, 're-settlement must not duplicate award');
  assert.equal(before, 500, 'Free Play must not deduct credits');

  // 3. Mode label accuracy
  assert.equal(game.getModeLabel({ creditRisk: 'free', matchProfile: 'easy', bonusIntensity: 'standard' }), 'FREE PLAY · EASY WIN');
  assert.equal(game.getModeLabel({ creditRisk: 'virtual', matchProfile: 'real', bonusIntensity: 'standard' }), 'CASINO REAL FEEL');
  assert.equal(game.getModeLabel({ creditRisk: 'virtual', matchProfile: 'super', bonusIntensity: 'quick' }), 'SUPER BONUS');
  assert.equal(game.getModeLabel({ creditRisk: 'virtual', matchProfile: 'easy', bonusIntensity: 'standard' }), 'EASY WIN');

  // 4. Five-tier bonus reachability & independence
  for (let spin = 0; spin < 20 && sample.bonuses.harbor.tier < 5; spin++) {
    if (sample.bonuses.harbor.pendingPrize) game.revealBonus(sample, 'harbor');
    const round = game.makeRound(sample, 'harbor', 1, spin + 2);
    game.commitRound(sample, round);
    game.settleRound(sample);
    if (sample.bonuses.harbor.pendingPrize) game.revealBonus(sample, 'harbor');
  }
  assert.equal(sample.bonuses.harbor.tier, 5, 'five-tier path must be reachable');
  assert.equal(sample.discovered.filter(item => item.startsWith('tier-')).length, 5);
  assert.equal(sample.bonuses.starboard.tier, 0, 'bonus progress is independent between cabinets');

  // 5. Virtual stake, export/import mid-round, exactly-once settle
  sample.settings.creditRisk = 'virtual';
  const creditsBeforeWager = sample.credits;
  const wager = game.makeRound(sample, 'starboard', 20, 1);
  game.commitRound(sample, wager);
  assert.equal(sample.credits, creditsBeforeWager - 20, 'virtual risk deducts stake before presentation');
  const restored = storage.importSave(await storage.exportSave(sample).text());
  assert.equal(restored.pendingRound.id, wager.id, 'committed result survives export and import');
  game.settleRound(restored);
  const settledCredits = restored.credits;
  game.settleRound(restored);
  assert.equal(restored.credits, settledCredits, 'imported round settles exactly once');

  // 6. Tier 5 cap & bonus waits for spin settlement
  restored.settings.matchProfile = 'easy';
  restored.settings.creditRisk = 'free';
  restored.bonuses.harbor.charge = 3;
  restored.bonuses.harbor.streak = 0;
  restored.bonuses.harbor.tier = 4;
  const featureRound = game.makeRound(restored, 'harbor', 10, 80);
  assert.equal(featureRound.feature, true);
  game.commitRound(restored, featureRound);
  assert.equal(restored.bonuses.harbor.pendingPrize.tier, 5);
  assert.equal(restored.bonuses.harbor.pendingPrize.mechanic, 'vault_cascade');
  assert.equal(game.revealBonus(restored, 'harbor'), null, 'bonus waits for committed spin');
  game.settleRound(restored);
  const t5Reward = game.revealBonus(restored, 'harbor', 0, { bonusCredits: 250 });
  assert.ok(t5Reward.amount >= 500, 'Tier 5 vault finale pays major award');
  assert.equal(restored.bonuses.harbor.tier, 5);

  // 7. Pending bonus preserved across export/import and reload (not auto-settled)
  restored.bonuses.mission.charge = 3;
  restored.bonuses.mission.streak = 0;
  restored.bonuses.mission.tier = 0;
  const mRound = game.makeRound(restored, 'mission', 10, 1);
  game.commitRound(restored, mRound);
  game.settleRound(restored);
  const reimported = storage.importSave(await storage.exportSave(restored).text());
  assert.ok(reimported.bonuses.mission.pendingPrize, 'pending bonus survives export/import');
  assert.equal(reimported.bonuses.mission.pendingPrize.mechanic, 'restore_lights');

  // 8. Legacy v1 pendingRound migration
  const classic = game.makeRound(storage.emptySave(), 'harbor', 10, 1);
  const legacy = {
    ...storage.emptySave(),
    version: 1,
    pendingRound: { ...classic, grid: undefined, winningLines: undefined, winningRows: classic.winningLines.map(line => line[0][1]) },
  };
  assert.deepEqual(storage.validateSave(legacy).pendingRound.winningLines, classic.winningLines);

  // 9. Pattern scoring: horizontal, diagonal, vertical, zigzag (V-wave)
  assert.equal(game.scoreLines(Array.from({ length: 5 }, () => Array(5).fill('A'))).length, 15);
  const diagonal = [['A', 'B', 'C'], ['C', 'A', 'B'], ['B', 'C', 'A']];
  assert.equal(game.scoreLines(diagonal).length, 0);
  assert.equal(game.scoreLines(diagonal, true).length, 1);
  const vWave = [['A', 'B', 'C'], ['C', 'A', 'B'], ['A', 'C', 'B']];
  assert.ok(game.scoreLines(vWave, false, false, true).length >= 1, 'V-Wave zigzag scoring works');

  // 10. Placed stretched wild column
  const wpSave = storage.emptySave();
  wpSave.cabinets.mission = { nextSequence: 1, bet: 10, grid: 'tower', modifier: 'stretched_wild', placedWildCol: 2 };
  const wpRound = game.makeRound(wpSave, 'mission', 10, 1);
  assert.ok(wpRound.reels[2].every(s => s === '✦'), 'stretched_wild fills placed column with wilds');

  // 11. Super Spin variants (expanded-wild, chosen-symbol, preview-pattern, center-wild)
  const ssSave = storage.emptySave();
  ssSave.tickets = 2;
  ssSave.cabinets.mission = { nextSequence: 1, bet: 10, grid: 'classic' };
  const ssExp = game.makeRound(ssSave, 'mission', 10, 1, true, { superVariant: 'expanded-wild' });
  assert.ok(ssExp.reels[1].every(s => s === '✦'), 'expanded-wild Super Spin fills reel 2 with wilds');
  const ssPrev = game.makeRound(ssSave, 'signal', 10, 1, true, { superVariant: 'preview-pattern' });
  assert.equal(ssPrev.diagonals, true, 'preview-pattern Super Spin activates diagonals');
  assert.equal(ssPrev.zigzag, true, 'preview-pattern Super Spin activates V-wave');

  // 12. Write failure rollback & cross-tab concurrency guard
  const grand = storage.emptySave();
  grand.cabinets.starboard = { nextSequence: 1, bet: 10, grid: 'grand-tower' };
  const grandRound = game.makeRound(grand, 'starboard', 10, 1);
  const origSet = localStorage.setItem;
  const beforeFail = structuredClone(grand);
  localStorage.setItem = () => { throw Error('write failure'); };
  assert.throws(() => game.commitRound(grand, grandRound), /write failure/);
  assert.deepEqual(grand, beforeFail, 'failed commit leaves state intact');
  localStorage.setItem = origSet;
  game.commitRound(grand, grandRound);
  const oldTab = storage.loadSave();
  const newTab = storage.loadSave();
  game.settleRound(newTab);
  assert.throws(() => game.settleRound(oldTab), /saved game changed/);

  // 13. All 30 core bonus tiers across 6 owner-locked families & mechanic variety check
  assert.deepEqual(
    Object.keys(content.CORE_BONUS_TIERS),
    ['harbor', 'mission', 'signal', 'starboard', 'internet', 'entertainment'],
    'six core families must match owner-locked campaign roster'
  );
  const seenMechanics = new Set();
  for (const [id, tiers] of Object.entries(content.CORE_BONUS_TIERS)) {
    let walk = storage.emptySave();
    for (let tier = 0; tier < tiers.length; tier++) {
      walk.bonuses[id].charge = 3;
      const round = game.makeRound(walk, id, 10, tier + 1);
      game.commitRound(walk, round);
      const resumed = storage.loadSave();
      game.settleRound(resumed);
      const prize = resumed.bonuses[id].pendingPrize;
      assert.equal(prize.title, tiers[tier].title);
      seenMechanics.add(prize.mechanic);
      const choice = Math.max(0, prize.options.findIndex(o => o.effect));
      const result = game.revealBonus(resumed, id, choice);
      assert.ok(result && result.amount > 0);
      assert.equal(game.revealBonus(resumed, id, choice), null, 'bonus settles exactly once');
      walk = resumed;
    }
    assert.equal(walk.bonuses[id].tier, 5);
  }
  assert.ok(seenMechanics.size >= 8, '30-tier backbone uses at least 8 distinct interactive mechanics');

  // 14. Both zero-credit story paths (active & passive) with contact selection
  for (const path of ['active', 'passive']) {
    const story = storage.emptySave();
    story.credits = 0;
    story.storyPoints = 30;
    for (const scene of content.STORY) {
      assert.equal(game.completeStory(story, scene.id, path, scene.id === 'reply' ? 'flight-director' : null), true);
      assert.equal(game.completeStory(story, scene.id, path), false);
    }
    assert.equal(game.nextStory(story), null);
    assert.equal(story.credits, 0);
    assert.equal(story.storyContact, 'flight-director');
  }

  // 15. All 22 cabinets × 3 grids simulation & per-pattern breakdown integrity
  const cabinets = Object.keys(game.CABINETS);
  assert.equal(cabinets.length, 22);
  assert.equal(new Set(Object.values(game.BOARDS).flatMap(board => board.machines.map(m => m.placementId))).size, 22);
  for (const id of cabinets) {
    for (const grid of Object.values(game.GRIDS)) {
      const player = storage.emptySave();
      player.tickets = 1;
      player.cabinets[id] = { nextSequence: 1, bet: 10, grid: grid.id };
      const round = game.makeRound(player, id, 10, 1, true);
      assert.equal(round.reels.length, grid.columns);
      assert.ok(round.reels.every(column => column.length === grid.rows));
      game.commitRound(player, round);
      assert.equal(player.tickets, 0);
      game.settleRound(player);
      const stats = game.simulate(id, 4000, 10, 'easy', 'virtual', grid.id);
      assert.ok(Number.isFinite(stats.returnRate));
    }
  }

  const worldMaps = await import(${JSON.stringify(pathToFileURL(join(process.cwd(), 'public/src/world-maps.js')).href)});

  // 16. Distinct Tier 5 mechanics across all 6 core families
  const tier5Mechanics = new Set(Object.values(content.CORE_BONUS_TIERS).map(tiers => tiers[4].mechanic));
  assert.equal(tier5Mechanics.size, 6, 'all 6 core families must have distinct Tier 5 finale mechanics');

  // 17. Corrupt-save detection preserves raw storage without silent overwrite
  localStorage.setItem(storage.SAVE_KEY, '{corrupt-json');
  const corruptRes = storage.loadSaveWithStatus();
  assert.equal(corruptRes.corrupted, true);
  assert.equal(localStorage.getItem(storage.SAVE_KEY), '{corrupt-json');

  // 18. Map-aware collision, Seafarer center runway, door spawns, & 22 physical cabinet bays
  assert.equal(worldMaps.canStandAt('casino', 6.0, 6.0), false, 'casino left table pit must block movement');
  assert.equal(worldMaps.canStandAt('casino', 9.0, 6.75), true, 'Tennessee Talkin centerpiece approach must be walkable');
  assert.equal(worldMaps.canStandAt('casino', 9.0, 4.4), true, 'Seafarer center runway must be walkable');
  assert.equal(worldMaps.canStandAt('casino', 3.35, 4.15), true, 'Harbor Lights bay approach must be walkable');
  assert.equal(worldMaps.canStandAt('boardwalk', 2.0, 2.0), false, 'boardwalk water must block movement');
  for (const [scene, bays] of Object.entries(worldMaps.PHYSICAL_BAYS)) {
    for (const bay of bays) {
      assert.equal(worldMaps.canStandAt(scene, bay.approachX, bay.approachY), true, 'bay ' + bay.id + ' approach must be walkable');
    }
  }
  for (const board of Object.values(game.BOARDS)) {
    for (const exit of board.exits) {
      assert.equal(worldMaps.canStandAt(exit.to, exit.tx, exit.ty), true, 'exit to ' + exit.to + ' spawn must be walkable');
    }
  }

  // 19. Tennessee Talkin': 5-tier ladder, Butterfly Transform, Golden Egg exactly-once, Story (0-credit active & passive)
  const ttSave = storage.emptySave();
  ttSave.credits = 0;
  for (let tier = 0; tier < 5; tier++) {
    ttSave.bonuses.tennessee.charge = 3;
    const r = game.makeRound(ttSave, 'tennessee', 10, tier + 1);
    assert.deepEqual(r.reels, game.makeRound(ttSave, 'tennessee', 10, tier + 1).reels, 'tennessee deterministic replay');
    game.commitRound(ttSave, r);
    game.settleRound(ttSave);
    if (ttSave.cabinets.tennessee?.pendingEgg) {
      const egg1 = game.revealGoldenEgg(ttSave, 'tennessee');
      assert.ok(egg1 && egg1.amount > 0, 'Golden Egg settles reward');
      assert.equal(game.revealGoldenEgg(ttSave, 'tennessee'), null, 'Golden Egg settles exactly once');
    }
    const prize = ttSave.bonuses.tennessee.pendingPrize;
    assert.ok(prize, 'tennessee tier ' + (tier + 1) + ' triggered');
    const res = game.revealBonus(ttSave, 'tennessee', 0);
    assert.ok(res && res.amount > 0);
  }
  assert.equal(ttSave.bonuses.tennessee.tier, 5, 'tennessee 5-tier ladder reachable');
  assert.equal(ttSave.cabinets.tennessee.stageLevel, 3, 'tennessee reaches Cinderella stage at Tier 5');
  assert.equal(game.completeTennesseeStory(ttSave, 'active', 'spotlight'), true, 'tennessee 0-credit story completes');
  assert.equal(game.completeTennesseeStory(ttSave, 'passive', 'stage-manager'), false, 'tennessee story completes once');

  // 20. Tennessee Talkin': Cinderella Encore (Promenade) defaults to 5x5 Grand Tower
  const encoreRound = game.makeRound(storage.emptySave(), 'tennessee-encore', 10, 1);
  assert.equal(encoreRound.grid, 'grand-tower', 'tennessee-encore defaults to 5x5 grand-tower');

  // 21. Non-overlapping Seafarer alcove bays & multi-room NPC schedule coverage
  for (const [scene, bays] of Object.entries(worldMaps.PHYSICAL_BAYS)) {
    for (let i = 0; i < bays.length; i++) {
      for (let j = i + 1; j < bays.length; j++) {
        const d = Math.hypot(bays[i].x - bays[j].x, bays[i].y - bays[j].y);
        assert.ok(d >= 0.85, scene + ' bays ' + bays[i].id + ' and ' + bays[j].id + ' must not overlap (d=' + d.toFixed(2) + ')');
      }
    }
  }
  const npcsMod = await import(${JSON.stringify(pathToFileURL(join(process.cwd(), 'public/src/npcs.js')).href)});
  const seenScenes = new Set();
  for (let ts = 0; ts < 300000; ts += 5000) {
    for (const sc of ['boardwalk', 'corridor', 'casino', 'lounge', 'deck']) {
      if (npcsMod.getActiveSceneNpcs(sc, ts).length > 0) seenScenes.add(sc);
    }
  }
  assert.equal(seenScenes.size, 5, 'living ship NPCs must populate all 5 scenes');
  const firstStep = npcsMod.stepSceneNpcs('casino', 16, null);
  assert.ok(firstStep.length > 0, 'casino has active NPCs');
  const targetNpc = firstStep[0];
  const frozen1 = npcsMod.stepSceneNpcs('casino', 500, { x: targetNpc.x, y: targetNpc.y }).find(n => n.id === targetNpc.id);
  const frozen2 = npcsMod.stepSceneNpcs('casino', 500, { x: targetNpc.x, y: targetNpc.y }).find(n => n.id === targetNpc.id);
  assert.equal(frozen1.nearPlayer, true, 'NPC pauses when player is near');
  assert.equal(frozen1.x, frozen2.x, 'frozen NPC x does not drift');
  assert.equal(frozen1.y, frozen2.y, 'frozen NPC y does not drift');

  // 22. Subtypes, Hero RPG stats, & Progressive Jackpot meters
  const heroesMod = await import(${JSON.stringify(pathToFileURL(join(process.cwd(), 'public/src/heroes.js')).href)});
  assert.equal(heroesMod.PLAYABLE_HEROES.length, 5);
  for (const h of heroesMod.PLAYABLE_HEROES) {
    assert.ok(h.stats && h.stats.luck >= 1 && h.walkSheet && h.brawlCutout, 'hero ' + h.id + ' has RPG stats and assets');
  }
  assert.equal(heroesMod.getHeroCabinetAffinity(1, 'roadtrip').bonusPct, 25, 'Tourist gets +25% on roadtrip');
  assert.equal(heroesMod.getHeroCabinetAffinity(1, 'harbor').bonusPct, 10, 'Tourist gets +10% on harbor');
  for (const cab of Object.values(game.CABINETS)) {
    assert.ok([1, 2, 3].includes(cab.subtype), cab.id + ' has valid subtype');
    assert.ok(cab.difficulty >= 1 && cab.difficulty <= 5, cab.id + ' has valid difficulty');
  }
  const progSave = storage.emptySave();
  const progBefore = progSave.progressives.grand;
  const progRound = game.makeRound(progSave, 'tennessee', 10, 1);
  game.commitRound(progSave, progRound);
  assert.ok(progSave.progressives.grand > progBefore, 'Subtype 3 spin increments progressive grand meter');
  game.settleRound(progSave);
  const progRestored = storage.importSave(await storage.exportSave(progSave).text());
  assert.equal(progRestored.progressives.minor, progSave.progressives.minor, 'progressives survive export/import');

  // 23. VIP Velvet Vault walkability & NPC brawl cutouts
  assert.equal(worldMaps.canStandAt('vip', 14.8, 5.8), true, 'VIP Velvet Vault east spawn is walkable');
  for (const npc of npcsMod.SHIP_NPCS) {
    assert.ok(npc.brawlCutoutSrc && npc.portraitSrc, npc.id + ' has dedicated NPC portrait and brawl cutout');
  }

  process.stdout.write('PASS: 22 cabinets x 3 grids, 30 core + Tennessee 5-tier ladders, 22 non-overlapping bays, 5-scene NPC schedules, center runway, door spawns, collision, corrupt-save guard, zero-credit story, save migration & recovery.');
`], { encoding: 'utf8' });
rmSync(scratch, { recursive: true, force: true });
if (output.status !== 0) {
  process.stderr.write(output.stderr);
  process.exit(output.status ?? 1);
}
process.stdout.write(`${output.stdout}\n`);
