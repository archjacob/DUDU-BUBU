import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_LEVELS } from './index';
import { computeJumpEnvelope } from '../systems/physicsMath';

test('levels 1-6 have 20 hearts, 1 golden heart, 1 memory (120/6/6 total) and level 7 is collectible-free', () => {
  assert.equal(ALL_LEVELS.length, 7);

  let totalHearts = 0;
  let totalGolden = 0;
  let totalMemories = 0;

  for (let i = 0; i < ALL_LEVELS.length; i++) {
    const lv = ALL_LEVELS[i];
    assert.equal(lv.id, i + 1);
    const hearts = lv.collectibles.filter((c) => c.kind === 'heart');
    const goldens = lv.collectibles.filter((c) => c.kind === 'golden');
    const memories = lv.collectibles.filter((c) => c.kind === 'memory');

    if (lv.id <= 6) {
      assert.equal(hearts.length, 20, `Level ${lv.id} should have exactly 20 hearts`);
      assert.equal(goldens.length, 1, `Level ${lv.id} should have 1 golden heart`);
      assert.equal(memories.length, 1, `Level ${lv.id} should have 1 memory item`);
      assert.notEqual(lv.memoryItem, 'none', `Level ${lv.id} should define a memory item`);

      const uniqueHeartIds = new Set(hearts.map((h) => h.id));
      assert.equal(uniqueHeartIds.size, 20, `Level ${lv.id} heart IDs must be unique`);
    } else {
      assert.equal(hearts.length, 0, 'Level 7 must have 0 standard hearts');
      assert.equal(goldens.length, 0, 'Level 7 must have 0 golden hearts');
      assert.equal(memories.length, 0, 'Level 7 must have 0 memory items');
      assert.equal(lv.memoryItem, 'none', 'Level 7 memoryItem must be none');
    }

    totalHearts += hearts.length;
    totalGolden += goldens.length;
    totalMemories += memories.length;

    assert.ok(lv.spawnX >= 0 && lv.spawnX < lv.worldWidth);
    assert.ok(lv.goalX > lv.spawnX && lv.goalX <= lv.worldWidth);
    assert.ok(lv.deathY > lv.worldHeight);
  }

  assert.equal(totalHearts, 120);
  assert.equal(totalGolden, 6);
  assert.equal(totalMemories, 6);
});

test('all main-path horizontal gaps across all 7 levels are within Dudu jump reach', () => {
  const env = computeJumpEnvelope();
  // Safe reachable gap allowing double jump + moving travel
  const maxSafeGap = env.doubleRunDist * 0.9;

  for (const lv of ALL_LEVELS) {
    // Sort solid non-secret platforms by left edge
    const mainPlats = lv.platforms
      .filter((p) => p.kind !== 'gate' && p.kind !== 'fake' && !p.id.includes('secret'))
      .sort((a, b) => a.x - b.x);

    let maxReachX = mainPlats[0].x + mainPlats[0].w + (mainPlats[0].moveX ?? 0);
    for (let i = 1; i < mainPlats.length; i++) {
      const p = mainPlats[i];
      const gap = p.x - maxReachX;
      assert.ok(
        gap <= maxSafeGap,
        `Level ${lv.id} gap before platform ${p.id} is ${gap.toFixed(0)}px (exceeds safe ${maxSafeGap.toFixed(0)}px)`
      );
      const rightEdge = p.x + p.w + Math.max(0, p.moveX ?? 0);
      if (rightEdge > maxReachX) maxReachX = rightEdge;
    }
    assert.ok(maxReachX >= lv.goalX, `Level ${lv.id} platforms must reach goalX=${lv.goalX}`);
  }
});
