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
  const sample = storage.emptySave();
  const oldSave = { ...sample, version: 1, bonuses: { harbor: sample.bonuses.harbor, starboard: sample.bonuses.starboard } };
  const migrated = storage.validateSave(oldSave);
  assert.equal(migrated.bonuses.mission.tier,0,'older saves gain the new cabinet progress records');
  sample.location = { scene:'casino',x:5,y:4,facing:'up' };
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
  sample.settings.creditRisk = 'virtual';
  const creditsBeforeWager = sample.credits;
  const wager = game.makeRound(sample,'starboard',20,1);
  game.commitRound(sample,wager);
  assert.equal(sample.credits,creditsBeforeWager - 20,'virtual risk deducts the chosen stake before presentation');
  const restored = storage.importSave(await storage.exportSave(sample).text());
  assert.equal(restored.pendingRound.id,wager.id,'committed result survives export and import');
  game.settleRound(restored);
  const settledCredits = restored.credits;
  game.settleRound(restored);
  assert.equal(restored.credits,settledCredits,'imported round reward settles exactly once');
  restored.settings.matchProfile = 'easy';
  restored.settings.creditRisk = 'free';
  restored.bonuses.harbor.charge = 3;
  restored.bonuses.harbor.streak = 0;
  restored.bonuses.harbor.tier = 4;
  const featureRound = game.makeRound(restored,'harbor',10,80);
  assert.equal(featureRound.feature,true,'bonus ladder triggers at the configured threshold');
  game.commitRound(restored,featureRound);
  assert.equal(restored.bonuses.harbor.pendingPrize.tier,5,'the final bonus step is tier five');
  assert.equal(game.revealBonus(restored,'harbor'), null, 'bonus waits for its committed spin');
  game.settleRound(restored);
  game.revealBonus(restored,'harbor');
  assert.equal(restored.bonuses.harbor.tier,5);
  restored.pendingRound = null;
  restored.bonuses.harbor.charge = 3;
  restored.bonuses.harbor.streak = 0;
  assert.equal(game.makeRound(restored,'harbor',10,81).feature,false,'the bonus trail stops after tier five');
  restored.bonuses.starboard.charge = 3;
  restored.bonuses.starboard.streak = 0;
  const returnRound = game.makeRound(restored,'starboard',10,82);
  game.commitRound(restored,returnRound);
  const awaitingFeature = storage.importSave(await storage.exportSave(restored).text());
  game.settleRound(awaitingFeature);
  const pendingPrize = awaitingFeature.bonuses.starboard.pendingPrize;
  const prizeTotal = awaitingFeature.credits;
  game.settleBonusForReturn(awaitingFeature,'starboard');
  assert.equal(awaitingFeature.credits,prizeTotal + pendingPrize.tier * 50,'return settles earned feature reward');
  const afterReturn = awaitingFeature.credits;
  game.settleBonusForReturn(awaitingFeature,'starboard');
  assert.equal(awaitingFeature.credits,afterReturn,'return settlement is idempotent');
  const exported = storage.exportSave(sample);
  assert.equal(storage.importSave(await exported.text()).version, 2);
  const classic = game.makeRound(storage.emptySave(), 'harbor', 10, 1);
  const legacy = { ...storage.emptySave(), version: 1, pendingRound: {
    ...classic, grid: undefined, winningLines: undefined, winningRows: classic.winningLines.map(line => line[0][1]),
  } };
  assert.deepEqual(storage.validateSave(legacy).pendingRound.winningLines, classic.winningLines);
  assert.equal(game.scoreLines(Array.from({length:5},()=>Array(5).fill('A'))).length,15);
  const diagonal = [['A','B','C'],['C','A','B'],['B','C','A']];
  assert.equal(game.scoreLines(diagonal).length,0);
  assert.equal(game.scoreLines(diagonal,true).length,1);
  const grand = storage.emptySave();
  grand.cabinets.starboard = {nextSequence:1,bet:10,grid:'grand-tower'};
  const grandRound = game.makeRound(grand,'starboard',10,1);
  assert.equal(grandRound.reels.length,5);
  assert.ok(grandRound.reels.every(column => column.length === 5));
  const failWrite = localStorage.setItem;
  const beforeFailure = structuredClone(grand);
  localStorage.setItem = () => { throw Error('write failure'); };
  assert.throws(() => game.commitRound(grand,grandRound), /write failure/);
  assert.deepEqual(grand,beforeFailure,'failed commit leaves wallet, bonus and sequence intact');
  localStorage.setItem = failWrite;
  game.commitRound(grand,grandRound);
  const oldTab = storage.loadSave();
  const newTab = storage.loadSave();
  game.settleRound(newTab);
  assert.throws(() => game.settleRound(oldTab), /saved game changed/);
  assert.equal(oldTab.pendingRound.id,grandRound.id);
  assert.equal(storage.loadSave().credits,newTab.credits);
  const content = await import(${JSON.stringify(pathToFileURL(join(process.cwd(), 'public/src/content.js')).href)});
  const cabinets = Object.keys(game.CABINETS);
  assert.equal(cabinets.length, 20);
  assert.equal(new Set(Object.values(game.BOARDS).flatMap(board => board.machines.map(machine => machine.placementId))).size, 20);
  for (const [id, tiers] of Object.entries(content.CORE_FEATURES)) {
    let walk = storage.emptySave();
    for (let tier = 0; tier < tiers.length; tier++) {
      walk.bonuses[id].charge = 3;
      const round = game.makeRound(walk,id,10,tier + 1);
      game.commitRound(walk,round);
      const resumed = storage.loadSave();
      game.settleRound(resumed);
      const prize = resumed.bonuses[id].pendingPrize;
      assert.equal(prize.title,tiers[tier][0]);
      const choice = prize.options.findIndex(option => option.effect);
      const result = game.revealBonus(resumed,id,choice);
      assert.equal(result.effect,tiers[tier][3]);
      assert.equal(game.revealBonus(resumed,id,choice),null);
      if (result.effect === 'ticket') assert.ok(resumed.tickets > 0);
      else assert.equal(resumed.cabinets[id].modifier,result.effect);
      walk = resumed;
    }
    assert.equal(walk.bonuses[id].tier,5);
  }
  for (const path of ['active','passive']) {
    const story = storage.emptySave();
    story.credits = 0;
    story.storyPoints = 30;
    for (const scene of content.STORY) {
      assert.equal(game.completeStory(story,scene.id,path),true);
      assert.equal(game.completeStory(story,scene.id,path),false);
    }
    assert.equal(game.nextStory(story),null);
    assert.equal(story.credits,0);
  }
  for (const id of cabinets) for (const grid of Object.values(game.GRIDS)) {
    const player = storage.emptySave();
    player.tickets = 1;
    player.cabinets[id] = {nextSequence:1,bet:10,grid:grid.id};
    const round = game.makeRound(player,id,10,1,true);
    assert.equal(round.reels.length,grid.columns);
    assert.ok(round.reels.every(column => column.length === grid.rows));
    assert.equal(round.reels[1][Math.floor(grid.rows / 2)],'✦');
    game.commitRound(player,round);
    assert.equal(player.tickets,0);
    game.settleRound(player);
    const stats = game.simulate(id,10000,10,'easy','virtual',grid.id);
    assert.ok(Number.isFinite(stats.returnRate));
  }
  process.stdout.write('Verified all 20 cabinets on three grids, 30 bonus choices, both zero-credit story paths, save migration, and award recovery.');
`], { encoding: 'utf8' });
rmSync(scratch, { recursive: true, force: true });
if (output.status !== 0) { process.stderr.write(output.stderr); process.exit(output.status ?? 1); }
process.stdout.write(`${output.stdout}\n`);
