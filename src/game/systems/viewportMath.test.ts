import test from 'node:test';
import assert from 'node:assert/strict';
import { computeJoystickOutput, computeViewportLayout } from './viewportMath';
import { InputSystem } from './InputSystem';

test('computeViewportLayout fills portrait and landscape viewports with no black letterbox bars', () => {
  const portrait = computeViewportLayout(390, 844);
  assert.equal(portrait.isPortrait, true);
  assert.ok(portrait.viewW >= 620 && portrait.viewW <= 700, `portrait viewW=${portrait.viewW}`);
  assert.ok(Math.abs(portrait.viewW * portrait.scale - 390) < 0.01);
  assert.ok(Math.abs(portrait.viewH * portrait.scale - 844) < 1.5);
  assert.ok(portrait.playerAnchorY < 0.6, 'portrait lifts player above bottom thumb controls');

  const landscapePhone = computeViewportLayout(844, 390);
  assert.equal(landscapePhone.isPortrait, false);
  assert.equal(landscapePhone.isCompactHeight, true);
  assert.equal(landscapePhone.viewH, 720);
  assert.ok(landscapePhone.viewW > 1280, `wide landscape viewW=${landscapePhone.viewW}`);
  assert.ok(Math.abs(landscapePhone.viewW * landscapePhone.scale - 844) < 1.5);

  const hd = computeViewportLayout(1280, 720);
  assert.equal(hd.viewW, 1280);
  assert.equal(hd.viewH, 720);
  assert.equal(hd.scale, 1);
  assert.equal(hd.isPortrait, false);

  const desktop = computeViewportLayout(1440, 900);
  assert.equal(desktop.isPortrait, false);
  assert.equal(desktop.isCompactHeight, false);
  assert.equal(desktop.viewW, 1280);
  assert.equal(desktop.viewH, 800);
});

test('computeJoystickOutput applies deadzone, symmetry, and radial clamping', () => {
  const center = computeJoystickOutput(0, 0, 38, 0.18);
  assert.equal(center.axis, 0);
  assert.equal(center.active, false);
  assert.equal(center.knobX, 0);
  assert.equal(center.knobY, 0);

  const insideDeadzone = computeJoystickOutput(5, 2, 38, 0.18);
  assert.equal(insideDeadzone.axis, 0);
  assert.equal(insideDeadzone.active, false);

  const right = computeJoystickOutput(38, 0, 38, 0.18);
  const left = computeJoystickOutput(-38, 0, 38, 0.18);
  assert.equal(right.active, true);
  assert.equal(left.active, true);
  assert.ok(Math.abs(right.axis - 1) < 1e-6);
  assert.ok(Math.abs(left.axis + 1) < 1e-6);

  const overPulled = computeJoystickOutput(120, 90, 38, 0.18);
  const dist = Math.hypot(overPulled.knobX, overPulled.knobY);
  assert.ok(Math.abs(dist - 38) < 1e-6, `knob clamped to radius 38, got ${dist}`);
  assert.ok(overPulled.axis > 0 && overPulled.axis <= 1);
});

test('InputSystem decouples Run from movement and supports continuous joystick axis and touch restart', () => {
  const input = new InputSystem();

  // Touching move buttons should NOT automatically force Run
  input.setTouchMove('right', true);
  assert.equal(input.moveAxis, 1);
  assert.equal(input.runHeld, false);

  input.setTouchRun(true);
  assert.equal(input.runHeld, true);
  input.setTouchRun(false);
  assert.equal(input.runHeld, false);

  // Continuous joystick axis takes precedence cleanly over digital buttons when active
  input.setTouchAxis(-0.55);
  assert.ok(Math.abs(input.moveAxis + 0.55) < 1e-6);
  input.setTouchAxis(null);
  assert.equal(input.moveAxis, 1);

  // Touch restart is one-shot
  assert.equal(input.consumeRestartPressed(), false);
  input.triggerTouchRestart();
  assert.equal(input.consumeRestartPressed(), true);
  assert.equal(input.consumeRestartPressed(), false);

  // clearTouch resets all touch flags cleanly
  input.setTouchRun(true);
  input.setTouchAxis(0.8);
  input.triggerTouchRestart();
  input.clearTouch();
  assert.equal(input.moveAxis, 0);
  assert.equal(input.runHeld, false);
  assert.equal(input.consumeRestartPressed(), false);
});
