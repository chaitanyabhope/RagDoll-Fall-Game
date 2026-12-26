import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateEventScore,
  canAfford,
  computeCoinsEarned,
  computeLaunchVector,
  computeStarRating,
  createDefaultSaveData,
  getComboMultiplier,
  getPerformanceRating,
  isCollisionCoolingDown,
  pixelsToMeters,
  sanitizeSaveData,
  unlockEligibleSkins,
} from './rules';

test('combo multiplier scales properly from x1 to x4', () => {
  assert.equal(getComboMultiplier(0), 1);
  assert.equal(getComboMultiplier(1), 1);
  assert.equal(getComboMultiplier(2), 2);
  assert.equal(getComboMultiplier(3), 3);
  assert.equal(getComboMultiplier(4), 4);
  assert.equal(getComboMultiplier(9), 4);
});

test('event scoring multiplies base points by combo tier', () => {
  assert.equal(calculateEventScore(50, 1), 50);
  assert.equal(calculateEventScore(50, 2), 100);
  assert.equal(calculateEventScore(100, 3), 300);
  assert.equal(calculateEventScore(75, 5), 300);
});

test('performance ratings match specified score brackets', () => {
  assert.equal(getPerformanceRating(0), 'ROOKIE FALLER');
  assert.equal(getPerformanceRating(499), 'ROOKIE FALLER');
  assert.equal(getPerformanceRating(500), 'BOUNCE BEGINNER');
  assert.equal(getPerformanceRating(999), 'BOUNCE BEGINNER');
  assert.equal(getPerformanceRating(1000), 'CHAOS MASTER');
  assert.equal(getPerformanceRating(1999), 'CHAOS MASTER');
  assert.equal(getPerformanceRating(2000), 'PROFESSIONAL CRASHER');
  assert.equal(getPerformanceRating(3999), 'PROFESSIONAL CRASHER');
  assert.equal(getPerformanceRating(4000), 'LEGENDARY RAGDOLL');
  assert.equal(getPerformanceRating(9500), 'LEGENDARY RAGDOLL');
});

test('computeLaunchVector applies slingshot inversion and clamps power bounds', () => {
  const shot = computeLaunchVector(-120, -40, 1.0);
  assert.ok(shot.vx > 0, 'dragging left should launch right');
  assert.ok(shot.vy > 0, 'dragging up should launch down');
  assert.ok(shot.power >= 0.25 && shot.power <= 1.0);

  const hugeDrag = computeLaunchVector(-9999, 9999, 1.5);
  assert.equal(hugeDrag.power, 1.0);

  const tapShot = computeLaunchVector(0, 0, 1.0);
  assert.ok(tapShot.vx > 0 && tapShot.power > 0.25);
});

test('pixelsToMeters never returns negative values', () => {
  assert.equal(pixelsToMeters(-50), 0);
  assert.equal(pixelsToMeters(220), 10);
});

test('computeStarRating rewards completion and score thresholds', () => {
  assert.equal(computeStarRating(5000, false, [500, 1200, 2200]), 0);
  assert.equal(computeStarRating(400, true, [500, 1200, 2200]), 1);
  assert.equal(computeStarRating(1400, true, [500, 1200, 2200]), 2);
  assert.equal(computeStarRating(2600, true, [500, 1200, 2200]), 3);
});

test('sanitizeSaveData safely recovers from corrupted or partial input', () => {
  assert.deepEqual(sanitizeSaveData(null), createDefaultSaveData());
  assert.deepEqual(sanitizeSaveData('corrupted'), createDefaultSaveData());

  const partial = sanitizeSaveData({
    bestScore: -50,
    coins: 350,
    unlockedLevels: [1, 2, 99, -5, 'bad'],
    unlockedSkins: ['classic', 'ninja', 'invalid_skin'],
    selectedSkin: 'invalid_skin',
    settings: { musicVolume: 5, sfxVolume: -1, graphicsQuality: 'ultra' },
  });

  assert.equal(partial.bestScore, 0);
  assert.equal(partial.coins, 350);
  assert.deepEqual(partial.unlockedLevels, [1, 2]);
  assert.equal(partial.selectedSkin, 'classic');
  assert.equal(partial.settings.musicVolume, 1);
  assert.equal(partial.settings.sfxVolume, 0);
  assert.equal(partial.settings.graphicsQuality, 'high');
});

test('unlockEligibleSkins unlocks ninja on 1000 score and robot on level 3 clear', () => {
  const save = createDefaultSaveData();
  save.bestScore = 1050;
  save.levelProgress[3] = { completed: true, bestScore: 1200, bestDistance: 90, stars: 2 };
  const unlocked = unlockEligibleSkins(save);
  assert.ok(unlocked.includes('ninja'));
  assert.ok(unlocked.includes('robot'));
  assert.ok(!unlocked.includes('banana'));
});

test('collision cooldown prevents continuous scoring spam', () => {
  assert.equal(isCollisionCoolingDown(undefined, 1000, 260), false);
  assert.equal(isCollisionCoolingDown(900, 1000, 260), true);
  assert.equal(isCollisionCoolingDown(700, 1000, 260), false);
});

test('coins earned and affordability checks stay non-negative', () => {
  assert.equal(canAfford(100, 100), true);
  assert.equal(canAfford(99, 100), false);
  assert.ok(computeCoinsEarned(120, 1800, true, 100, 30, true) > 130);
});

test('ragdoll created static releases with finite mass and moves cleanly under gravity', async () => {
  const Matter = (await import('matter-js')).default;
  const { Ragdoll } = await import('./Ragdoll');
  const engine = Matter.Engine.create({ gravity: { x: 0, y: 1.28, scale: 0.001 } });
  const r = new Ragdoll(220, 150, true);
  Matter.Composite.add(engine.world, r.composite);
  r.releaseAndLaunch(12, 4);
  assert.ok(Number.isFinite(r.parts.torso.mass) && r.parts.torso.mass > 0);
  for (let i = 0; i < 30; i++) {
    Matter.Engine.update(engine, 1000 / 60);
  }
  assert.ok(Number.isFinite(r.parts.torso.position.x));
  assert.ok(Number.isFinite(r.parts.torso.position.y));
  assert.ok(r.parts.torso.position.y > 160, 'ragdoll should fall downward under gravity');
});
