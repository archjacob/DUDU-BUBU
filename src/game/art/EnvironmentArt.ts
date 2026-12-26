import type { BiomeId } from '../types/gameTypes';
import type { DecorationDef } from '../types/levelTypes';
import { characterAssets } from '../characters/CharacterAssets';
import { SPRITE_CHARACTER_CONFIG } from '../characters/CharacterConfig';
import { VISUAL_TOKENS } from '../../config/visualTokens';

interface BiomePalette {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  sunColor: string;
  sunX: number;
  sunY: number;
  cloudColor: string;
  cloudShade: string;
  farHill: string;
  midHill: string;
  nearHill: string;
  outline: string;
  particleColor: string;
}

export const BIOME_PALETTES: Record<BiomeId, BiomePalette> = {
  meadow: {
    skyTop: '#2CAEFF',
    skyMid: '#71DCFF',
    skyBottom: '#FFF6D8',
    sunColor: '#FFE888',
    sunX: 0.78,
    sunY: 0.21,
    cloudColor: '#FFFDF8',
    cloudShade: '#D4EEFA',
    farHill: '#65CE8C',
    midHill: '#52C175',
    nearHill: '#79D943',
    outline: VISUAL_TOKENS.chocolateOutline,
    particleColor: '#FFF394',
  },
  woodland: {
    skyTop: '#28C0E8',
    skyMid: '#73E8EC',
    skyBottom: '#E9FFC9',
    sunColor: '#FFD96B',
    sunX: 0.7,
    sunY: 0.19,
    cloudColor: '#FFFDF5',
    cloudShade: '#CFECE8',
    farHill: '#46C08A',
    midHill: '#32B77A',
    nearHill: '#16875D',
    outline: VISUAL_TOKENS.chocolateOutline,
    particleColor: '#FFE17D',
  },
  sky: {
    skyTop: '#31B8FF',
    skyMid: '#8BE9FF',
    skyBottom: '#FFE6F4',
    sunColor: '#FFF2B2',
    sunX: 0.82,
    sunY: 0.22,
    cloudColor: '#FFFFFF',
    cloudShade: '#D4EAFC',
    farHill: '#9CD9FA',
    midHill: '#7CC6F2',
    nearHill: '#53E2C3',
    outline: VISUAL_TOKENS.chocolateOutline,
    particleColor: '#FFFFFF',
  },
  snow: {
    skyTop: '#56A4EB',
    skyMid: '#AEE1FF',
    skyBottom: '#F5FBFF',
    sunColor: '#FFF8D6',
    sunX: 0.75,
    sunY: 0.18,
    cloudColor: '#FFFFFF',
    cloudShade: '#D4E6F8',
    farHill: '#9EC5EA',
    midHill: '#7FAED9',
    nearHill: '#DCEFFA',
    outline: '#3D485E',
    particleColor: '#FFFFFF',
  },
  nightForest: {
    skyTop: '#162145',
    skyMid: '#26396E',
    skyBottom: '#435C96',
    sunColor: '#FFF4C9',
    sunX: 0.8,
    sunY: 0.18,
    cloudColor: '#3E5085',
    cloudShade: '#283661',
    farHill: '#1F335E',
    midHill: '#192C4F',
    nearHill: '#142640',
    outline: '#241B2E',
    particleColor: '#76FFF0',
  },
  castle: {
    skyTop: '#5C3A93',
    skyMid: '#D86DA9',
    skyBottom: '#FFD08E',
    sunColor: '#FFE599',
    sunX: 0.72,
    sunY: 0.27,
    cloudColor: '#FFEAF0',
    cloudShade: '#D69EC0',
    farHill: '#6E468A',
    midHill: '#563770',
    nearHill: '#442A58',
    outline: '#342038',
    particleColor: '#FFD980',
  },
  sunsetGarden: {
    skyTop: '#4A57A3',
    skyMid: '#FF8AB5',
    skyBottom: '#FFE19E',
    sunColor: '#FFF1B8',
    sunX: 0.56,
    sunY: 0.36,
    cloudColor: '#FFF0EA',
    cloudShade: '#F6A8BE',
    farHill: '#B77AA8',
    midHill: '#8F6BA8',
    nearHill: '#56B87A',
    outline: VISUAL_TOKENS.chocolateOutline,
    particleColor: '#FFB8CE',
  },
};

function drawFluffyCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  color: string,
  shade: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.beginPath();
  ctx.ellipse(0, 8, 56, 18, 0, 0, Math.PI * 2);
  ctx.fillStyle = shade;
  ctx.fill();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(-28, 2, 22, 0, Math.PI * 2);
  ctx.arc(0, -10, 28, 0, Math.PI * 2);
  ctx.arc(30, 0, 21, 0, Math.PI * 2);
  ctx.ellipse(0, 4, 48, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Cinematic nighttime lake landscape for the Main Menu, Ending, and Statistics screens.
 * Features deep blue night sky, crescent moon, stars, mountains, peaceful shimmering lake,
 * glowing village windows, overhanging tree branch with flickering hanging lantern, grass/flowers, and fireflies.
 */
export function drawNightMenuBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  quality: 'high' | 'medium' | 'low',
  showHangingLantern = true,
  groundFraction = 0.84
): number {
  const groundY = height * groundFraction;
  const lakeTop = Math.max(height * 0.28, groundY - height * 0.23);
  const lakeBottom = groundY + 14;

  // 1. Deep blue twilight-night sky
  const sky = ctx.createLinearGradient(0, 0, 0, lakeTop + 20);
  sky.addColorStop(0, '#0D1736');
  sky.addColorStop(0.45, '#1B2D5F');
  sky.addColorStop(0.8, '#2C4983');
  sky.addColorStop(1, '#4C6CA1');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Soft aurora-like ambient wash near moon
  const moonX = width * 0.72;
  const moonY = height * 0.21;
  const moonHalo = ctx.createRadialGradient(moonX, moonY, 16, moonX, moonY, Math.min(width, height) * 0.34);
  moonHalo.addColorStop(0, 'rgba(255, 244, 198, 0.36)');
  moonHalo.addColorStop(0.35, 'rgba(130, 185, 255, 0.16)');
  moonHalo.addColorStop(1, 'rgba(130, 185, 255, 0)');
  ctx.fillStyle = moonHalo;
  ctx.beginPath();
  ctx.arc(moonX, moonY, Math.min(width, height) * 0.34, 0, Math.PI * 2);
  ctx.fill();

  // 2. Twinkling stars
  const starCount = quality === 'low' ? 30 : 62;
  for (let i = 0; i < starCount; i++) {
    const sx = ((i * 227 + 31) % width);
    const sy = ((i * 97 + 19) % Math.max(80, lakeTop - 40));
    const twinkle = 0.35 + 0.65 * Math.sin(time * (1.4 + (i % 4) * 0.5) + i * 2.1);
    const sr = i % 7 === 0 ? 2.6 : i % 3 === 0 ? 1.8 : 1.2;
    ctx.fillStyle = `rgba(255, 248, 224, ${twinkle.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Glowing crescent moon (true two-arc crescent so sky halo shines cleanly inside)
  ctx.save();
  ctx.translate(moonX, moonY);
  ctx.rotate(-0.42);
  const mr = Math.max(28, Math.min(46, width * 0.036));
  const innerR = mr * 0.84;
  const offset = mr * 0.44;
  const cosAlpha = (mr * mr + offset * offset - innerR * innerR) / (2 * mr * offset);
  const alpha = Math.acos(Math.max(-1, Math.min(1, cosAlpha)));
  const ix = mr * Math.cos(alpha);
  const iy = mr * Math.sin(alpha);
  const beta = Math.atan2(iy, ix - offset);
  const moonGrad = ctx.createRadialGradient(-mr * 0.25, -mr * 0.1, mr * 0.1, 0, 0, mr);
  moonGrad.addColorStop(0, '#FFFDF0');
  moonGrad.addColorStop(0.65, '#FFF0B8');
  moonGrad.addColorStop(1, '#F7DC88');
  ctx.fillStyle = moonGrad;
  ctx.beginPath();
  ctx.arc(0, 0, mr, alpha, Math.PI * 2 - alpha, false);
  ctx.arc(offset, 0, innerR, -beta, beta, true);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 4. Layered soft misty mountains
  const drawMountainLayer = (baseY: number, amp: number, freq: number, color: string, phase: number) => {
    ctx.beginPath();
    ctx.moveTo(0, lakeTop + 4);
    for (let sx = 0; sx <= width + 40; sx += 40) {
      const hy =
        baseY -
        Math.abs(Math.sin(sx * freq + phase)) * amp -
        Math.sin(sx * freq * 0.48 + phase * 1.4) * (amp * 0.32);
      ctx.lineTo(sx, hy);
    }
    ctx.lineTo(width, lakeTop + 4);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };
  drawMountainLayer(lakeTop - 16, height * 0.2, 0.0024, '#213564', 0.4);
  drawMountainLayer(lakeTop - 4, height * 0.13, 0.0038, '#1A2D54', 1.7);

  // 5. Distant cozy village silhouette along far shore with warm glowing windows
  const villageBaseY = lakeTop - 2;
  const houses = [
    { rx: 0.48, w: 34, h: 24 },
    { rx: 0.525, w: 42, h: 30 },
    { rx: 0.575, w: 32, h: 22 },
    { rx: 0.625, w: 44, h: 34 },
    { rx: 0.675, w: 28, h: 20 },
  ];
  for (let i = 0; i < houses.length; i++) {
    const h = houses[i];
    const hx = width * h.rx;
    const hy = villageBaseY - h.h;
    ctx.fillStyle = '#14223F';
    ctx.fillRect(hx, hy, h.w, h.h + 4);
    ctx.beginPath();
    ctx.moveTo(hx - 4, hy);
    ctx.lineTo(hx + h.w / 2, hy - 14);
    ctx.lineTo(hx + h.w + 4, hy);
    ctx.closePath();
    ctx.fill();
    // Warm lit window
    const glow = 0.72 + 0.25 * Math.sin(time * 2 + i * 1.8);
    ctx.fillStyle = `rgba(255, 212, 108, ${glow.toFixed(2)})`;
    ctx.fillRect(hx + h.w * 0.25, hy + h.h * 0.34, 7, 7);
    if (h.w > 34) {
      ctx.fillRect(hx + h.w * 0.58, hy + h.h * 0.34, 7, 7);
    }
  }

  // 6. Peaceful lake with moonlight & warm village reflections
  const lakeGrad = ctx.createLinearGradient(0, lakeTop, 0, lakeBottom);
  lakeGrad.addColorStop(0, '#2B4A80');
  lakeGrad.addColorStop(0.5, '#1D3766');
  lakeGrad.addColorStop(1, '#122449');
  ctx.fillStyle = lakeGrad;
  ctx.fillRect(0, lakeTop, width, lakeBottom - lakeTop);

  // Shimmering moon reflection lines
  for (let i = 0; i < 10; i++) {
    const ry = lakeTop + 10 + i * ((lakeBottom - lakeTop - 22) / 10);
    const rw = 24 + i * 6 + Math.sin(time * 2 + i) * 10;
    const rx = moonX - rw / 2 + Math.sin(time * 1.5 + i * 0.9) * 8;
    ctx.fillStyle = `rgba(255, 240, 185, ${(0.28 - i * 0.018).toFixed(2)})`;
    ctx.beginPath();
    ctx.roundRect(rx, ry, rw, 3.2, 2);
    ctx.fill();
  }
  // Warm village light reflections
  for (const h of houses) {
    const rx = width * h.rx + h.w * 0.35;
    const shimmer = 0.22 + 0.1 * Math.sin(time * 2.4 + rx);
    ctx.fillStyle = `rgba(255, 200, 96, ${shimmer.toFixed(2)})`;
    for (let j = 0; j < 4; j++) {
      ctx.fillRect(rx - j * 2 + Math.sin(time * 2 + j) * 3, lakeTop + 6 + j * 10, 10 + j * 3, 2.5);
    }
  }

  // 7. Rolling foreground grassy bank
  ctx.beginPath();
  ctx.moveTo(0, groundY + 18);
  ctx.quadraticCurveTo(width * 0.28, groundY - 26, width * 0.56, groundY - 4);
  ctx.quadraticCurveTo(width * 0.78, groundY - 30, width, groundY - 10);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  const bankGrad = ctx.createLinearGradient(0, groundY - 30, 0, height);
  bankGrad.addColorStop(0, '#2A6B5C');
  bankGrad.addColorStop(0.5, '#1D5249');
  bankGrad.addColorStop(1, '#123833');
  ctx.fillStyle = bankGrad;
  ctx.fill();

  // Gentle grass tufts & softly glowing wildflowers along the shore
  const flowerColors = ['#FF80AB', '#FFD447', '#C8A6FF', '#FFF3DC'];
  for (let i = 0; i < 16; i++) {
    const fx = (i + 0.4) * (width / 16);
    const fy = groundY + (i % 3 === 0 ? 12 : i % 2 === 0 ? 2 : 24) - (fx > width * 0.55 ? 8 : 0);
    const sway = Math.sin(time * 1.8 + i) * 2;
    ctx.strokeStyle = '#3F9A77';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(fx, fy + 10);
    ctx.quadraticCurveTo(fx + sway, fy + 2, fx + sway, fy);
    ctx.stroke();
    ctx.fillStyle = flowerColors[i % flowerColors.length];
    ctx.beginPath();
    ctx.arc(fx + sway, fy, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // 8. Overhanging tree branch from upper-right with warm hanging lantern
  if (showHangingLantern) {
    const lanternAnchorX = width * 0.87;
    const lanternAnchorY = height * 0.28;
    const swing = Math.sin(time * 1.45) * 0.08;

    ctx.save();
    // Curved dark-brown branch from right edge
    ctx.strokeStyle = '#2B1B17';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(width + 20, height * 0.09);
    ctx.quadraticCurveTo(width * 0.91, height * 0.21, lanternAnchorX - 95, height * 0.24);
    ctx.stroke();
    ctx.strokeStyle = '#4A2F25';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(width + 20, height * 0.085);
    ctx.quadraticCurveTo(width * 0.91, height * 0.205, lanternAnchorX - 95, height * 0.236);
    ctx.stroke();

    // Soft leaf clusters framing the top-right corner
    ctx.fillStyle = '#173E3A';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(width - i * 38, height * 0.05 + (i % 2) * 28, 44 - i * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#255D54';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(width - 12 - i * 34, height * 0.04 + (i % 2) * 22, 30 - i * 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Swinging lantern
    ctx.translate(lanternAnchorX, height * 0.19);
    ctx.rotate(swing);
    const cordLen = Math.max(46, lanternAnchorY - height * 0.19);
    ctx.strokeStyle = '#57352A';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, cordLen);
    ctx.stroke();

    const flicker = 0.88 + 0.12 * Math.sin(time * 5.2) * Math.cos(time * 2.7);
    const lGlow = ctx.createRadialGradient(0, cordLen + 18, 6, 0, cordLen + 18, 128 * flicker);
    lGlow.addColorStop(0, 'rgba(255, 224, 130, 0.72)');
    lGlow.addColorStop(0.45, 'rgba(255, 168, 72, 0.28)');
    lGlow.addColorStop(1, 'rgba(255, 168, 72, 0)');
    ctx.fillStyle = lGlow;
    ctx.beginPath();
    ctx.arc(0, cordLen + 18, 128 * flicker, 0, Math.PI * 2);
    ctx.fill();

    // Lantern cap & base
    ctx.fillStyle = '#39231D';
    ctx.beginPath();
    ctx.roundRect(-14, cordLen, 28, 7, 3);
    ctx.roundRect(-12, cordLen + 31, 24, 6, 3);
    ctx.fill();
    // Warm glass glow
    ctx.fillStyle = '#FFE38A';
    ctx.strokeStyle = '#39231D';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-11, cordLen + 6, 22, 26, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFDF0';
    ctx.beginPath();
    ctx.ellipse(0, cordLen + 19, 5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 9. Floating golden fireflies
  const fireflyCount = quality === 'low' ? 10 : 24;
  for (let i = 0; i < fireflyCount; i++) {
    const fx = ((i * 173 + 60) % width) + Math.sin(time * (0.9 + (i % 3) * 0.3) + i) * 28;
    const fy = height * 0.36 + ((i * 89) % (height * 0.5)) + Math.cos(time * 1.1 + i * 1.5) * 18;
    const alpha = 0.25 + 0.7 * Math.max(0, Math.sin(time * 2.1 + i * 1.9));
    const r = 2 + (i % 2) * 1.1;
    const fg = ctx.createRadialGradient(fx, fy, 0.5, fx, fy, r * 4.5);
    fg.addColorStop(0, `rgba(255, 240, 140, ${alpha.toFixed(2)})`);
    fg.addColorStop(1, 'rgba(255, 220, 100, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(fx, fy, r * 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 252, 210, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(fx, fy, r * 0.75, 0, Math.PI * 2);
    ctx.fill();
  }

  return groundY;
}

export function drawBackground(
  ctx: CanvasRenderingContext2D,
  biome: BiomeId,
  width: number,
  height: number,
  camX: number,
  time: number,
  quality: 'high' | 'medium' | 'low',
  horizonY?: number
): void {
  const pal = BIOME_PALETTES[biome];
  const groundH = horizonY !== undefined ? Math.max(260, Math.min(height, horizonY)) : height;
  const skyTopOffset = Math.max(0, groundH - 720);

  // 1. Vibrant atmospheric sky gradient (reaches cleanly down to horizon)
  const grad = ctx.createLinearGradient(0, 0, 0, groundH);
  grad.addColorStop(0, pal.skyTop);
  grad.addColorStop(0.55, pal.skyMid);
  grad.addColorStop(1, pal.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Sky islands rainbow arc & distant hot air balloons (Level 3)
  if (biome === 'sky' && quality !== 'low') {
    ctx.save();
    ctx.globalAlpha = 0.28;
    const rx = width * 0.45 - camX * 0.03;
    const ry = height * 0.78;
    const colors = ['#FF4F83', '#FF913D', '#FFD447', '#79D943', '#50C8FF', '#B98CFF'];
    colors.forEach((c, idx) => {
      ctx.strokeStyle = c;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(rx, ry, 340 - idx * 10, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    });
    ctx.restore();

    // Distant floating pastel balloons
    for (let i = 0; i < 3; i++) {
      const bx = (((i * 420 + 210 - camX * 0.06) % (width + 200)) + (width + 200)) % (width + 200) - 100;
      const by = 140 + i * 48 + Math.sin(time * 0.9 + i * 2) * 14;
      ctx.save();
      ctx.translate(bx, by);
      ctx.fillStyle = i === 0 ? '#FF80AB' : i === 1 ? '#FFD447' : '#B98CFF';
      ctx.strokeStyle = 'rgba(57, 35, 29, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#B96F3D';
      ctx.fillRect(-4, 21, 8, 6);
      ctx.restore();
    }
  }

  // Stars in night forest
  if (biome === 'nightForest') {
    for (let i = 0; i < 48; i++) {
      const sx = ((i * 197 + 41) % width);
      const sy = ((i * 89 + 29) % (height * 0.56));
      const twinkle = 0.4 + 0.6 * Math.sin(time * 2.2 + i * 1.7);
      ctx.fillStyle = `rgba(255, 246, 220, ${twinkle.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, i % 3 === 0 ? 2.4 : 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Sun or Moon with smooth soft radial halo
  const sunX = width * pal.sunX - camX * 0.02;
  const sunY = skyTopOffset + Math.min(groundH, 720) * pal.sunY;
  const sunR = biome === 'sunsetGarden' ? 76 : biome === 'nightForest' ? 46 : 52;
  ctx.save();
  const halo = ctx.createRadialGradient(sunX, sunY, sunR * 0.4, sunX, sunY, sunR * 2.5);
  if (biome === 'nightForest') {
    halo.addColorStop(0, 'rgba(255, 244, 201, 0.36)');
    halo.addColorStop(1, 'rgba(255, 244, 201, 0)');
  } else {
    halo.addColorStop(0, 'rgba(255, 244, 198, 0.62)');
    halo.addColorStop(0.55, 'rgba(255, 224, 168, 0.24)');
    halo.addColorStop(1, 'rgba(255, 224, 168, 0)');
  }
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR * 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.sunColor;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  ctx.fill();
  if (biome === 'nightForest') {
    ctx.fillStyle = pal.skyTop;
    ctx.beginPath();
    ctx.arc(sunX + 16, sunY - 8, sunR * 0.85, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 2. Parallax clouds
  const cloudCount = quality === 'low' ? 4 : 6;
  for (let i = 0; i < cloudCount; i++) {
    const span = width + 360;
    const rawX = i * 290 + time * (8 + (i % 3) * 4) - camX * 0.08;
    const cx = ((rawX % span) + span) % span - 180;
    const cy = skyTopOffset + 90 + (i % 3) * 65;
    drawFluffyCloud(ctx, cx, cy, 0.72 + (i % 3) * 0.2, pal.cloudColor, pal.cloudShade);
  }

  // Subtle flying birds in daytime biomes
  if (quality !== 'low' && biome !== 'nightForest' && biome !== 'snow') {
    ctx.strokeStyle = 'rgba(57, 35, 29, 0.36)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const bx = ((i * 380 + time * 26 - camX * 0.05) % (width + 120) + width + 120) % (width + 120) - 60;
      const by = skyTopOffset + 145 + Math.sin(time * 2 + i * 2) * 14 + (i % 2) * 35;
      const flap = Math.sin(time * 6 + i * 1.4) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 10, by + flap);
      ctx.quadraticCurveTo(bx - 5, by - 5, bx, by);
      ctx.quadraticCurveTo(bx + 5, by - 5, bx + 10, by + flap);
      ctx.stroke();
    }
  }

  // 3. Distant mountains / layered hills
  const drawHillWave = (
    parallax: number,
    baseY: number,
    amp: number,
    freq: number,
    color: string,
    phase: number
  ): void => {
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let sx = 0; sx <= width + 64; sx += 64) {
      const wx = sx + camX * parallax;
      const hy =
        baseY -
        Math.abs(Math.sin(wx * freq + phase)) * amp -
        Math.sin(wx * freq * 0.45 + phase) * (amp * 0.35);
      ctx.lineTo(sx, hy);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };

  if (biome === 'snow') {
    const peakSpan = 340;
    const offset = -((camX * 0.14) % peakSpan);
    for (let px = offset - peakSpan; px < width + peakSpan; px += peakSpan) {
      const peakH = 260 + (((Math.floor((px + camX * 0.14) / peakSpan) * 37) % 50) + 50);
      ctx.beginPath();
      ctx.moveTo(px - 220, height);
      ctx.lineTo(px, groundH - peakH);
      ctx.lineTo(px + 220, height);
      ctx.closePath();
      ctx.fillStyle = pal.farHill;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(px, groundH - peakH);
      ctx.lineTo(px - 68, groundH - peakH + 88);
      ctx.lineTo(px - 20, groundH - peakH + 74);
      ctx.lineTo(px + 18, groundH - peakH + 92);
      ctx.lineTo(px + 68, groundH - peakH + 85);
      ctx.closePath();
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    }
    drawHillWave(0.28, groundH - 115, 75, 0.0028, pal.midHill, 0.8);
  } else if (biome === 'castle') {
    drawHillWave(0.14, groundH - 165, 110, 0.0022, pal.farHill, 0.3);
    const spireSpan = 560;
    const off = -((camX * 0.22) % spireSpan);
    ctx.fillStyle = pal.midHill;
    for (let sx = off - spireSpan; sx < width + spireSpan; sx += spireSpan) {
      ctx.fillRect(sx + 120, skyTopOffset + 295, 58, height);
      ctx.beginPath();
      ctx.moveTo(sx + 110, skyTopOffset + 295);
      ctx.lineTo(sx + 149, skyTopOffset + 232);
      ctx.lineTo(sx + 188, skyTopOffset + 295);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(sx + 178, skyTopOffset + 355, 120, height);
      ctx.fillRect(sx + 298, skyTopOffset + 275, 48, height);
      ctx.beginPath();
      ctx.moveTo(sx + 290, skyTopOffset + 275);
      ctx.lineTo(sx + 322, skyTopOffset + 222);
      ctx.lineTo(sx + 354, skyTopOffset + 275);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFD447';
      ctx.fillRect(sx + 142, skyTopOffset + 322, 14, 20);
      ctx.fillRect(sx + 315, skyTopOffset + 305, 14, 20);
      ctx.fillStyle = pal.midHill;
    }
    drawHillWave(0.32, groundH - 95, 52, 0.0034, pal.nearHill, 1.5);
  } else {
    drawHillWave(0.12, groundH - 155, 95, 0.0019, pal.farHill, 0.2);
    drawHillWave(0.24, groundH - 110, 72, 0.0029, pal.midHill, 1.4);
    if (biome !== 'sky') {
      drawHillWave(0.36, groundH - 68, 45, 0.0042, pal.nearHill, 2.7);
    }
  }

  if (biome === 'sky' || biome === 'sunsetGarden') {
    for (let i = 0; i < 8; i++) {
      const span = width + 320;
      const cx = (((i * 230 + time * 12 - camX * 0.22) % span) + span) % span - 160;
      drawFluffyCloud(ctx, cx, groundH - 30 + (i % 2) * 18, 1.05, pal.cloudColor, pal.cloudShade);
    }
  }

  // On tall portrait viewports, deepen the lower valley band below world bottom so platforms stand out cleanly
  if (height > groundH + 24) {
    const deep = ctx.createLinearGradient(0, groundH, 0, height);
    deep.addColorStop(0, biome === 'sky' ? 'rgba(139, 233, 255, 0)' : 'rgba(20, 32, 48, 0.08)');
    deep.addColorStop(1, biome === 'sky' ? 'rgba(83, 180, 224, 0.35)' : 'rgba(20, 32, 48, 0.42)');
    ctx.fillStyle = deep;
    ctx.fillRect(0, groundH, width, height - groundH);
  }
}

export function drawDecoration(
  ctx: CanvasRenderingContext2D,
  deco: DecorationDef,
  biome: BiomeId,
  time: number,
  alpha = 1,
  companionInWindow = false
): void {
  const s = deco.scale ?? 1;
  const outline = biome === 'nightForest' || biome === 'castle' ? '#2A1D32' : VISUAL_TOKENS.chocolateOutline;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(deco.x, deco.y);
  ctx.scale(s, s);

  switch (deco.kind) {
    case 'tree':
    case 'bigTree': {
      const isBig = deco.kind === 'bigTree';
      const trunkW = isBig ? 42 : 24;
      const trunkH = isBig ? 148 : 88;
      ctx.fillStyle = biome === 'nightForest' ? '#513A4B' : VISUAL_TOKENS.soilBrown;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-trunkW / 2, -trunkH, trunkW, trunkH + 4, 8);
      ctx.fill();
      ctx.stroke();

      const leafMain =
        biome === 'nightForest'
          ? '#2F8A8C'
          : biome === 'sunsetGarden'
            ? '#FF8AB5'
            : biome === 'woodland'
              ? '#4CD47C'
              : '#79D943';
      const leafShade =
        biome === 'nightForest'
          ? '#1E5B66'
          : biome === 'sunsetGarden'
            ? '#E06290'
            : biome === 'woodland'
              ? '#16875D'
              : '#32B77A';

      const sway = Math.sin(time * 1.4 + deco.x * 0.01) * 3;
      ctx.translate(sway, 0);
      const r = isBig ? 62 : 38;
      ctx.fillStyle = leafShade;
      ctx.beginPath();
      ctx.arc(-r * 0.52, -trunkH + 10, r * 0.72, 0, Math.PI * 2);
      ctx.arc(r * 0.52, -trunkH + 12, r * 0.7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = leafMain;
      ctx.beginPath();
      ctx.arc(0, -trunkH - r * 0.25, r * 0.92, 0, Math.PI * 2);
      ctx.arc(-r * 0.45, -trunkH + 2, r * 0.65, 0, Math.PI * 2);
      ctx.arc(r * 0.48, -trunkH + 4, r * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -trunkH - r * 0.25, r * 0.92, Math.PI * 0.95, Math.PI * 2.05);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 240, 0.3)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.22, -trunkH - r * 0.52, r * 0.34, r * 0.18, -0.4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'pine': {
      ctx.fillStyle = VISUAL_TOKENS.soilBrown;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.6;
      ctx.fillRect(-10, -40, 20, 42);
      ctx.strokeRect(-10, -40, 20, 42);
      const layers = [
        { y: -32, w: 48, h: 48 },
        { y: -64, w: 38, h: 42 },
        { y: -92, w: 28, h: 38 },
      ];
      for (const l of layers) {
        ctx.fillStyle = '#208A68';
        ctx.beginPath();
        ctx.moveTo(0, l.y - l.h);
        ctx.lineTo(-l.w, l.y);
        ctx.lineTo(l.w, l.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(0, l.y - l.h);
        ctx.lineTo(-l.w * 0.55, l.y - l.h * 0.48);
        ctx.lineTo(0, l.y - l.h * 0.62);
        ctx.lineTo(l.w * 0.55, l.y - l.h * 0.48);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'cottage':
    case 'cabin': {
      const isCabin = deco.kind === 'cabin';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3;
      ctx.fillStyle = '#8F7A70';
      ctx.fillRect(24, -118, 16, 36);
      ctx.strokeRect(24, -118, 16, 36);
      const puffY = (time * 18) % 28;
      ctx.fillStyle = `rgba(255, 250, 244, ${(0.55 - puffY / 56).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(32 + Math.sin(time * 2) * 5, -128 - puffY, 7 + puffY * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isCabin ? '#B96F3D' : '#FFF3DC';
      ctx.beginPath();
      ctx.roundRect(-52, -74, 104, 74, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isCabin ? '#6D4230' : '#FF4F83';
      ctx.beginPath();
      ctx.moveTo(-64, -70);
      ctx.lineTo(0, -122);
      ctx.lineTo(64, -70);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (isCabin) {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(-60, -70);
        ctx.lineTo(0, -120);
        ctx.lineTo(60, -70);
        ctx.lineTo(40, -70);
        ctx.lineTo(0, -104);
        ctx.lineTo(-40, -70);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#8C5B3D';
      ctx.beginPath();
      ctx.roundRect(-14, -42, 28, 42, [14, 14, 0, 0]);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFD447';
      ctx.beginPath();
      ctx.roundRect(22, -48, 20, 20, 4);
      ctx.roundRect(-42, -48, 20, 20, 4);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'fence': {
      ctx.fillStyle = '#DEAC72';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.4;
      ctx.fillRect(-52, -26, 104, 7);
      ctx.strokeRect(-52, -26, 104, 7);
      ctx.fillRect(-52, -13, 104, 7);
      ctx.strokeRect(-52, -13, 104, 7);
      for (let i = -44; i <= 44; i += 22) {
        ctx.beginPath();
        ctx.roundRect(i - 4, -36, 9, 38, [4, 4, 0, 0]);
        ctx.fill();
        ctx.stroke();
      }
      break;
    }

    case 'bush': {
      ctx.fillStyle = biome === 'nightForest' ? '#1E5B66' : '#32B77A';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(-18, -12, 16, Math.PI, 0);
      ctx.arc(0, -18, 22, Math.PI, 0);
      ctx.arc(20, -12, 15, Math.PI, 0);
      ctx.lineTo(35, 0);
      ctx.lineTo(-34, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'flowerPatch': {
      const colors = ['#FF80AB', '#FFD447', '#B98CFF', '#FFFFFF'];
      const sway = Math.sin(time * 2.5 + deco.x * 0.02) * 2.2;
      for (let i = 0; i < 4; i++) {
        const fx = -34 + i * 22;
        ctx.beginPath();
        ctx.moveTo(fx, 0);
        ctx.quadraticCurveTo(fx + sway, -10, fx + sway, -18);
        ctx.strokeStyle = '#16875D';
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.fillStyle = colors[i % colors.length];
        ctx.beginPath();
        ctx.arc(fx + sway, -19, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFD447';
        ctx.beginPath();
        ctx.arc(fx + sway, -19, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'beehive': {
      const swing = Math.sin(time * 2 + deco.x) * 0.06;
      ctx.rotate(swing);
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, -50);
      ctx.lineTo(0, -24);
      ctx.stroke();
      ctx.fillStyle = '#FFB51B';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(0, -16 + i * 11, 20 - i * 2, 8.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#39231D';
      ctx.beginPath();
      ctx.arc(0, -5, 5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'mushroomDeco':
    case 'glowMushroom': {
      const glow = deco.kind === 'glowMushroom';
      if (glow) {
        const r = ctx.createRadialGradient(0, -26, 6, 0, -26, 78);
        r.addColorStop(0, 'rgba(83, 226, 195, 0.55)');
        r.addColorStop(0.55, 'rgba(185, 140, 255, 0.25)');
        r.addColorStop(1, 'rgba(185, 140, 255, 0)');
        ctx.fillStyle = r;
        ctx.beginPath();
        ctx.arc(0, -26, 78, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#FFF3DC';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-8, -22, 16, 24, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = glow ? '#53E2C3' : '#FF315F';
      ctx.beginPath();
      ctx.ellipse(0, -22, 22, 12, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFDF5';
      ctx.beginPath();
      ctx.arc(-8, -27, 3, 0, Math.PI * 2);
      ctx.arc(7, -28, 2.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'lantern':
    case 'lampPost': {
      const isPost = deco.kind === 'lampPost';
      const ly = isPost ? -86 : 0;
      if (isPost) {
        ctx.strokeStyle = outline;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -76);
        ctx.stroke();
      }
      const pulse = 0.85 + 0.15 * Math.sin(time * 3.4 + deco.x);
      const glow = ctx.createRadialGradient(0, ly, 4, 0, ly, 92 * pulse);
      glow.addColorStop(0, 'rgba(255, 212, 71, 0.72)');
      glow.addColorStop(1, 'rgba(255, 212, 71, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, ly, 92 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFE38A';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-10, ly - 14, 20, 26, 6);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'waterfall': {
      const w = 78;
      ctx.fillStyle = 'rgba(80, 200, 255, 0.76)';
      ctx.fillRect(-w / 2, -200, w, 400);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 4;
      for (let i = 0; i < 4; i++) {
        const fy = ((time * 140 + i * 95) % 360) - 180;
        const fx = -24 + i * 16;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(fx, fy + 42);
        ctx.stroke();
      }
      break;
    }

    case 'castleWindow': {
      ctx.fillStyle = '#3B284E';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-36, 40);
      ctx.lineTo(-36, -24);
      ctx.arc(0, -24, 36, Math.PI, 0);
      ctx.lineTo(36, 40);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFE19E';
      ctx.beginPath();
      ctx.moveTo(-28, 34);
      ctx.lineTo(-28, -22);
      ctx.arc(0, -22, 28, Math.PI, 0);
      ctx.lineTo(28, 34);
      ctx.closePath();
      ctx.fill();

      if (companionInWindow) {
        const waveFrame = Math.floor(time * 4.5) % 2 === 0 ? 12 : 13;
        characterAssets.drawFrame(ctx, 'Bubu', {
          x: 0,
          y: 34,
          frame: waveFrame,
          scale: SPRITE_CHARACTER_CONFIG.bubu.gameplayScale * 0.85,
          flipX: true,
          shadow: false,
        });
      }
      ctx.strokeStyle = '#6D5A74';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-30, 8);
      ctx.lineTo(30, 8);
      ctx.stroke();
      break;
    }

    case 'arch': {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3.2;
      ctx.fillStyle = '#9D8CA8';
      ctx.beginPath();
      ctx.moveTo(-64, 0);
      ctx.lineTo(-64, -95);
      ctx.arc(0, -95, 64, Math.PI, 0);
      ctx.lineTo(64, 0);
      ctx.lineTo(42, 0);
      ctx.lineTo(42, -92);
      ctx.arc(0, -92, 42, 0, Math.PI, true);
      ctx.lineTo(-42, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'banner': {
      const flap = Math.sin(time * 3 + deco.x) * 4;
      ctx.fillStyle = '#FF4F83';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.lineTo(16, 0);
      ctx.lineTo(16 + flap, 56);
      ctx.lineTo(flap, 44);
      ctx.lineTo(-16 + flap, 56);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'bridgeRail': {
      ctx.strokeStyle = outline;
      ctx.fillStyle = '#CE985E';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(0, -40, 340, 8, 4);
      ctx.fill();
      ctx.stroke();
      for (let rx = 8; rx <= 332; rx += 54) {
        ctx.fillRect(rx - 5, -48, 10, 50);
        ctx.strokeRect(rx - 5, -48, 10, 50);
      }
      break;
    }
  }

  ctx.restore();
}
