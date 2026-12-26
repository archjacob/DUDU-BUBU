import { PHYSICS_CONFIG } from '../../config/physicsConfig';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface JumpEnvelope {
  singleHeight: number;
  doubleHeight: number;
  bounceHeight: number;
  singleWalkDist: number;
  singleRunDist: number;
  doubleWalkDist: number;
  doubleRunDist: number;
}

export function computeJumpEnvelope(cfg = PHYSICS_CONFIG): JumpEnvelope {
  const g = cfg.gravity;
  const v1 = Math.abs(cfg.jumpVelocity);
  const v2 = Math.abs(cfg.doubleJumpVelocity);
  const vb = Math.abs(cfg.bounceVelocity);

  const singleHeight = (v1 * v1) / (2 * g);
  const singleAirTime = (2 * v1) / g;

  const extraHeight = (v2 * v2) / (2 * g);
  const doubleHeight = singleHeight + extraHeight;
  const doubleAirTime = v1 / g + v2 / g + Math.sqrt((2 * doubleHeight) / g);

  const bounceHeight = (vb * vb) / (2 * g);

  return {
    singleHeight,
    doubleHeight,
    bounceHeight,
    singleWalkDist: cfg.walkSpeed * singleAirTime,
    singleRunDist: cfg.runSpeed * singleAirTime,
    doubleWalkDist: cfg.walkSpeed * doubleAirTime,
    doubleRunDist: cfg.runSpeed * doubleAirTime,
  };
}

export function rectsOverlap(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function damp(current: number, target: number, lambda: number, dt: number): number {
  return lerp(current, target, 1 - Math.exp(-lambda * dt));
}

export function moveTowards(current: number, target: number, maxDelta: number): number {
  if (Math.abs(target - current) <= maxDelta) return target;
  return current + Math.sign(target - current) * maxDelta;
}

/**
 * Evaluate surface Y of a sloped platform at world X.
 */
export function getSlopeSurfaceY(
  x: number,
  platX: number,
  platY: number,
  platW: number,
  slopeDrop: number
): number {
  const t = clamp((x - platX) / Math.max(1, platW), 0, 1);
  return platY + t * slopeDrop;
}
