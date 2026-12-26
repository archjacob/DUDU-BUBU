import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { selectAirborneFrame } from './CharacterAnimator';
import { getBubuPortraitClipForExpression, type BearAnimationManifest } from './CharacterStates';
import type { BubuExpression } from '../../config/messageMilestones';

function sha256(file: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function pngHeader(file: string): { w: number; h: number; colorType: number } {
  const b = fs.readFileSync(file);
  assert.equal(b.slice(0, 8).toString('hex'), '89504e470d0a1a0a', `${file} must be a valid PNG`);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), colorType: b[25] };
}

test('all 3 primary sprite sheets and animations.json are copied byte-for-byte with 1280x1280 RGBA PNG format', () => {
  for (const name of ['Dudu.png', 'Bubu.png', 'Together.png']) {
    const srcHash = sha256(name);
    const dstHash = sha256(`public/sprites/${name}`);
    assert.equal(dstHash, srcHash, `public/sprites/${name} must match root ${name}`);
    const hdr = pngHeader(`public/sprites/${name}`);
    assert.equal(hdr.w, 1280);
    assert.equal(hdr.h, 1280);
    assert.equal(hdr.colorType, 6, `${name} must preserve RGBA alpha channel`);
  }
  assert.equal(sha256('public/sprites/animations.json'), sha256('animations.json'));
});

test('animations.json defines valid 0..15 frame sequences across all 25 clips', () => {
  const manifest = JSON.parse(fs.readFileSync('public/sprites/animations.json', 'utf8')) as BearAnimationManifest;
  let totalClips = 0;
  for (const sheet of ['Dudu', 'Bubu', 'Together'] as const) {
    const data = manifest[sheet];
    assert.equal(data.frameWidth, 320);
    assert.equal(data.frameHeight, 320);
    assert.equal(data.frames.length, 16);
    assert.equal(data.origin[0], 0.5);
    assert.equal(data.origin[1], 308 / 320);
    for (const [name, clip] of Object.entries(data.animations)) {
      totalClips += 1;
      assert.ok(clip.frames.length > 0, `${sheet}.${name} must have frames`);
      assert.ok(clip.fps > 0, `${sheet}.${name} must have positive fps`);
      for (const fi of clip.frames) {
        assert.ok(Number.isInteger(fi) && fi >= 0 && fi <= 15, `${sheet}.${name} invalid frame ${fi}`);
      }
    }
  }
  assert.equal(totalClips, 25);
});

test('all 48 individual source frames exist in Frames/ as 320x320 transparent PNGs', () => {
  let count = 0;
  for (const dir of ['Dudu', 'Bubu', 'Together']) {
    const files = fs.readdirSync(`Frames/${dir}`).filter((f) => f.endsWith('.png'));
    assert.equal(files.length, 16);
    for (const f of files) {
      const hdr = pngHeader(`Frames/${dir}/${f}`);
      assert.equal(hdr.w, 320);
      assert.equal(hdr.h, 320);
      assert.equal(hdr.colorType, 6);
      count += 1;
    }
  }
  assert.equal(count, 48);
});

test('physics-driven jump frame helper and Bubu expression portrait mappings stay within 0..15', () => {
  assert.equal(selectAirborneFrame(-200), 9);
  assert.equal(selectAirborneFrame(0), 10);
  assert.equal(selectAirborneFrame(200), 11);

  const expressions: BubuExpression[] = [
    'encourage',
    'worried',
    'pleading',
    'playful',
    'laughing',
    'impatient',
    'confused',
    'holdingLaugh',
    'armsFolded',
    'blushing',
  ];
  for (const expr of expressions) {
    const clip = getBubuPortraitClipForExpression(expr);
    assert.ok(clip.frames.length > 0);
    for (const f of clip.frames) {
      assert.ok(f >= 0 && f <= 15);
    }
  }
});
