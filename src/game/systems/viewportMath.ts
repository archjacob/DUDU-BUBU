export interface ViewportLayout {
  cssW: number;
  cssH: number;
  aspect: number;
  viewW: number;
  viewH: number;
  scale: number;
  isPortrait: boolean;
  isCompactHeight: boolean;
  /** Preferred player Y anchor as fraction of visible view height */
  playerAnchorY: number;
  /** Preferred player X anchor as fraction of visible view width */
  playerAnchorX: number;
}

export interface JoystickOutput {
  /** Normalized horizontal movement axis in [-1, 1] after deadzone */
  axis: number;
  /** Clamped visual knob X offset in CSS pixels */
  knobX: number;
  /** Clamped visual knob Y offset in CSS pixels */
  knobY: number;
  /** True when displacement exceeds deadzone */
  active: boolean;
}

const BASE_LOGICAL_W = 1280;
const BASE_LOGICAL_H = 720;
const WIDE_ASPECT = BASE_LOGICAL_W / BASE_LOGICAL_H; // 16/9 ≈ 1.7778
const NARROW_TRANSITION_ASPECT = 1.15;
const MIN_PORTRAIT_VIEW_W = 620;
const PORTRAIT_REF_ASPECT = 0.45;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Computes an edge-to-edge full-viewport projection while preserving the fixed
 * 720px world physics height and eliminating black letterbox bars in both
 * portrait and landscape orientations.
 */
export function computeViewportLayout(rawW: number, rawH: number): ViewportLayout {
  const cssW = Math.max(1, Math.round(rawW));
  const cssH = Math.max(1, Math.round(rawH));
  const aspect = cssW / cssH;
  const isPortrait = aspect < 1.0;
  const isCompactHeight = cssH <= 500;

  let viewW = BASE_LOGICAL_W;
  let viewH = BASE_LOGICAL_H;

  if (aspect >= WIDE_ASPECT) {
    // Wide landscape: keep exact 720px height and expand horizontal vista
    viewH = BASE_LOGICAL_H;
    viewW = Math.round(BASE_LOGICAL_H * aspect);
  } else if (aspect >= NARROW_TRANSITION_ASPECT) {
    // Standard desktop / tablet landscape (e.g. 16:10, 4:3): keep 1280px width
    viewW = BASE_LOGICAL_W;
    viewH = Math.round(BASE_LOGICAL_W / aspect);
  } else {
    // Narrow / portrait phone: smoothly zoom in so Dudu and nearby platforms stay crisp & readable
    const t = clamp(
      (NARROW_TRANSITION_ASPECT - aspect) / (NARROW_TRANSITION_ASPECT - PORTRAIT_REF_ASPECT),
      0,
      1
    );
    viewW = Math.round(BASE_LOGICAL_W - (BASE_LOGICAL_W - MIN_PORTRAIT_VIEW_W) * t);
    viewH = Math.round(viewW / aspect);
  }

  const scale = cssW / viewW;
  // On portrait phones, lift the player slightly higher so bottom thumb controls never hide Dudu
  const playerAnchorY = isPortrait ? 0.52 : 0.68;
  const playerAnchorX = isPortrait ? 0.42 : 0.44;

  return {
    cssW,
    cssH,
    aspect,
    viewW,
    viewH,
    scale,
    isPortrait,
    isCompactHeight,
    playerAnchorY,
    playerAnchorX,
  };
}

/**
 * Converts pointer displacement from joystick pad center into a clamped visual
 * knob offset and deadzone-filtered horizontal movement axis in [-1, 1].
 */
export function computeJoystickOutput(
  dx: number,
  dy: number,
  maxRadius: number,
  deadzone = 0.18
): JoystickOutput {
  const safeRadius = Math.max(1, maxRadius);
  const safeDeadzone = clamp(deadzone, 0, 0.8);
  const dist = Math.hypot(dx, dy);

  if (dist === 0) {
    return { axis: 0, knobX: 0, knobY: 0, active: false };
  }

  const clampedDist = Math.min(dist, safeRadius);
  const nx = dx / dist;
  const ny = dy / dist;
  const knobX = nx * clampedDist;
  const knobY = ny * clampedDist;

  const normX = clamp(dx / safeRadius, -1, 1);
  const absX = Math.abs(normX);
  if (absX < safeDeadzone) {
    return { axis: 0, knobX, knobY, active: false };
  }

  // Smoothly rescale past deadzone so movement feels progressive right away
  const scaled = (absX - safeDeadzone) / (1 - safeDeadzone);
  const axis = Math.sign(normX) * clamp(scaled, 0, 1);
  return { axis, knobX, knobY, active: true };
}
