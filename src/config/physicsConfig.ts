export const PHYSICS_CONFIG = {
  gravity: 1500,
  walkSpeed: 245,
  runSpeed: 345,
  groundAccel: 2200,
  groundDecel: 2600,
  airAccel: 1700,
  airDecel: 600,
  iceAccel: 520,
  iceDecel: 190,
  stickySpeedFactor: 0.52,
  stickyJumpFactor: 0.72,
  jumpVelocity: -610,
  doubleJumpVelocity: -530,
  jumpCutMultiplier: 0.46,
  maxFallVelocity: 900,
  bounceVelocity: -840,
  superBounceVelocity: -960,
  coyoteTimeMs: 120,
  jumpBufferMs: 150,
  playerHitboxWidth: 36,
  playerHitboxHeight: 50,
  windForceMax: 210,
} as const;

export type DifficultyMultiplier = {
  enemySpeed: number;
  trapDelayScale: number;
  windScale: number;
};

/**
 * Adjust these multipliers to tune overall difficulty without editing level layouts.
 */
export const DIFFICULTY_PRESETS: Record<'cozy' | 'normal' | 'spicy', DifficultyMultiplier> = {
  cozy: { enemySpeed: 0.75, trapDelayScale: 1.35, windScale: 0.65 },
  normal: { enemySpeed: 1.0, trapDelayScale: 1.0, windScale: 1.0 },
  spicy: { enemySpeed: 1.25, trapDelayScale: 0.75, windScale: 1.25 },
};

export const ACTIVE_DIFFICULTY: keyof typeof DIFFICULTY_PRESETS = 'normal';
