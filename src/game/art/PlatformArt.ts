import type { CheckpointDef, CollectibleDef, EnemyDef, PlatformDef, SwitchDef } from '../types/levelTypes';
import { VISUAL_TOKENS } from '../../config/visualTokens';

export interface PlatformRenderState {
  x: number;
  y: number;
  visible: boolean;
  alpha: number;
  shakeX: number;
  shakeY: number;
  bounceSquash: number;
  openProgress: number; // 0 = closed, 1 = open (for gates)
}

export function drawHeartShape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  fill: string,
  outline: string = VISUAL_TOKENS.chocolateOutline,
  gloss = true
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, size * 0.78);
  ctx.bezierCurveTo(-size * 1.15, size * 0.05, -size * 1.1, -size * 0.92, -size * 0.42, -size * 0.9);
  ctx.bezierCurveTo(-size * 0.1, -size * 0.88, 0, -size * 0.56, 0, -size * 0.46);
  ctx.bezierCurveTo(0, -size * 0.56, size * 0.1, -size * 0.88, size * 0.42, -size * 0.9);
  ctx.bezierCurveTo(size * 1.1, -size * 0.92, size * 1.15, size * 0.05, 0, size * 0.78);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = Math.max(1.6, size * 0.16);
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  if (gloss) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.beginPath();
    ctx.ellipse(-size * 0.36, -size * 0.42, size * 0.2, size * 0.12, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawFlower(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1,
  petalColor = '#B98CFF'
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#16875D';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -18);
  ctx.stroke();
  ctx.fillStyle = petalColor;
  ctx.strokeStyle = VISUAL_TOKENS.chocolateOutline;
  ctx.lineWidth = 1.4;
  for (let p = 0; p < 5; p++) {
    const a = (p * Math.PI * 2) / 5;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 6, -20 + Math.sin(a) * 6, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = VISUAL_TOKENS.gold;
  ctx.beginPath();
  ctx.arc(0, -20, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawPlatform(
  ctx: CanvasRenderingContext2D,
  plat: PlatformDef,
  st: PlatformRenderState,
  time: number
): void {
  if (!st.visible || st.alpha <= 0.02) return;
  const { w, h } = plat;
  const style =
    plat.style ??
    (plat.kind === 'ice'
      ? 'ice'
      : plat.kind === 'sticky'
        ? 'honey'
        : plat.kind === 'bounce'
          ? 'mushroom'
          : 'grass');
  const outline = VISUAL_TOKENS.chocolateOutline;

  ctx.save();
  ctx.globalAlpha = st.alpha;
  ctx.translate(st.x + st.shakeX, st.y + st.shakeY);

  // Slope platform (Level 4 ice slide)
  if (plat.kind === 'slope' && plat.slopeDrop) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, plat.slopeDrop);
    ctx.lineTo(w, plat.slopeDrop + h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = '#73D6FF';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = outline;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, plat.slopeDrop);
    ctx.lineTo(w, plat.slopeDrop + 18);
    ctx.lineTo(0, 18);
    ctx.closePath();
    ctx.fillStyle = '#EEFAFF';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Gate (rises smoothly when linked switch is triggered)
  if (plat.kind === 'gate') {
    const lift = st.openProgress * (h - 14);
    ctx.translate(0, -lift);
    ctx.fillStyle = '#756185';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = VISUAL_TOKENS.gold;
    ctx.fillRect(6, 12, 5, h - 24);
    ctx.fillRect(w - 11, 12, 5, h - 24);
    ctx.restore();
    return;
  }

  // Bounce mushroom / flower spring
  if (plat.kind === 'bounce') {
    ctx.translate(w / 2, h);
    ctx.scale(1 + st.bounceSquash * 0.3, 1 - st.bounceSquash * 0.35);
    ctx.translate(-w / 2, -h);

    if (style === 'cloud') {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#62B6EA';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(0, 0, w, h, 16);
      ctx.fill();
      ctx.stroke();
    } else if (style === 'flower') {
      ctx.fillStyle = '#32B77A';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.5;
      ctx.fillRect(w / 2 - 7, 12, 14, h - 10);
      ctx.strokeRect(w / 2 - 7, 12, 14, h - 10);
      ctx.fillStyle = '#FF80AB';
      ctx.beginPath();
      ctx.ellipse(w / 2, 11, w * 0.5, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = VISUAL_TOKENS.gold;
      ctx.beginPath();
      ctx.ellipse(w / 2, 10, w * 0.16, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = VISUAL_TOKENS.cream;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(w / 2 - 14, 14, 28, h - 12, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = VISUAL_TOKENS.coralRed;
      ctx.beginPath();
      ctx.ellipse(w / 2, 16, w * 0.5, 17, 0, Math.PI, 0);
      ctx.lineTo(w, 18);
      ctx.quadraticCurveTo(w / 2, 23, 0, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFFDF5';
      ctx.beginPath();
      ctx.arc(w * 0.28, 10, 5.5, 0, Math.PI * 2);
      ctx.arc(w * 0.54, 6, 6.5, 0, Math.PI * 2);
      ctx.arc(w * 0.77, 11, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // Cloud platform
  if (style === 'cloud') {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#62B6EA';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(0, 4, w, h - 2, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    for (let cx = 22; cx < w - 16; cx += 34) {
      ctx.beginPath();
      ctx.arc(cx, 8, 15, Math.PI, 0);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(18, 9);
    ctx.lineTo(w - 18, 9);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Vibrant base colors per style
  let bodyColor = '#B06A3E';
  let bodyDeep = '#874D2A';
  let topColor: string = VISUAL_TOKENS.limeGrass;
  let topAccent: string = VISUAL_TOKENS.emerald;

  if (style === 'wood' || style === 'bridge' || style === 'branch') {
    bodyColor = style === 'branch' ? '#8C5232' : '#CE8B4E';
    bodyDeep = '#724124';
    topColor = style === 'branch' ? '#A66942' : '#E8B372';
    topAccent = '#724124';
  } else if (style === 'ice') {
    bodyColor = '#8AD9FF';
    bodyDeep = '#58B6EB';
    topColor = '#EEFAFF';
    topAccent = '#50C8FF';
  } else if (style === 'snow') {
    bodyColor = '#91A8C7';
    bodyDeep = '#6F86A6';
    topColor = '#FFFFFF';
    topAccent = '#CFE8FC';
  } else if (style === 'stone' || style === 'castle') {
    bodyColor = style === 'castle' ? '#79658B' : '#9B939D';
    bodyDeep = '#5B496B';
    topColor = style === 'castle' ? '#A792BA' : '#C7C1C8';
    topAccent = '#4E3E5C';
  } else if (style === 'honey') {
    bodyColor = '#B06A3E';
    bodyDeep = '#874D2A';
    topColor = VISUAL_TOKENS.honey;
    topAccent = VISUAL_TOKENS.amber;
  } else if (style === 'flower') {
    bodyColor = '#B06A3E';
    bodyDeep = '#874D2A';
    topColor = '#7BD84A';
    topAccent = VISUAL_TOKENS.softPink;
  }

  // Rounded body with subtle two-tone depth
  const bodyGrad = ctx.createLinearGradient(0, 0, 0, h);
  bodyGrad.addColorStop(0, bodyColor);
  bodyGrad.addColorStop(1, bodyDeep);
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, h <= 36 ? 10 : [14, 14, 0, 0]);
  ctx.fill();
  ctx.stroke();

  // Embedded rounded stones on soil/grass platforms
  if ((style === 'grass' || style === 'flower' || style === 'honey') && h >= 44) {
    ctx.fillStyle = 'rgba(72, 38, 24, 0.22)';
    for (let sx = 28; sx < w - 24; sx += 92) {
      ctx.beginPath();
      ctx.ellipse(sx, 36, 9, 5, 0.2, 0, Math.PI * 2);
      ctx.fill();
      if (h > 85) {
        ctx.beginPath();
        ctx.ellipse(sx + 38, 66, 12, 6, -0.15, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Plank seams & nails on wood/bridge, bricks on stone/castle
  if (style === 'wood' || style === 'bridge') {
    ctx.strokeStyle = 'rgba(57, 35, 29, 0.35)';
    ctx.lineWidth = 2;
    for (let px = 36; px < w - 10; px += 36) {
      ctx.beginPath();
      ctx.moveTo(px, 2);
      ctx.lineTo(px, h - 2);
      ctx.stroke();
      ctx.fillStyle = '#39231D';
      ctx.beginPath();
      ctx.arc(px - 6, 10, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (style === 'stone' || style === 'castle') {
    ctx.strokeStyle = 'rgba(52, 32, 56, 0.28)';
    ctx.lineWidth = 2;
    for (let by = 28; by < h; by += 28) {
      ctx.beginPath();
      ctx.moveTo(2, by);
      ctx.lineTo(w - 2, by);
      ctx.stroke();
      const shift = (Math.floor(by / 28) % 2) * 28;
      for (let bx = 24 + shift; bx < w - 10; bx += 56) {
        ctx.beginPath();
        ctx.moveTo(bx, by - 28);
        ctx.lineTo(bx, by);
        ctx.stroke();
      }
    }
  }

  // Lush top cap
  const capH = Math.min(21, h * 0.56);
  ctx.fillStyle = topColor;
  ctx.beginPath();
  ctx.roundRect(-2, -1, w + 4, capH, [10, 10, 6, 6]);
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  if (style === 'honey') {
    ctx.fillStyle = topColor;
    for (let hx = 18; hx < w - 18; hx += 46) {
      const drip = 8 + Math.sin(time * 2 + hx) * 2;
      ctx.beginPath();
      ctx.arc(hx, capH + drip * 0.5, 7.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.fillRect(10, 2, w - 20, 4);
  } else if (style === 'grass' || style === 'flower') {
    ctx.fillStyle = topAccent;
    for (let gx = 16; gx < w - 16; gx += 38) {
      if (style === 'flower') {
        ctx.beginPath();
        ctx.arc(gx, 4, 4.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx + 5, -6);
        ctx.lineTo(gx + 10, 0);
        ctx.fill();
      }
    }
  } else if (style === 'ice') {
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    for (let ix = 16; ix < w - 32; ix += 78) {
      ctx.beginPath();
      ctx.moveTo(ix, 2);
      ctx.lineTo(ix + 18, 2);
      ctx.lineTo(ix + 6, capH);
      ctx.lineTo(ix - 4, capH);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Subtle crack overlay for falling/fake platforms
  if (plat.kind === 'falling' || plat.kind === 'fake') {
    ctx.strokeStyle = 'rgba(57, 35, 29, 0.48)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.48, 2);
    ctx.lineTo(w * 0.42, h * 0.45);
    ctx.lineTo(w * 0.53, h * 0.88);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawCollectible(
  ctx: CanvasRenderingContext2D,
  c: CollectibleDef,
  time: number,
  alpha = 1
): void {
  const bob = Math.sin(time * 4 + c.x * 0.03) * 5;
  const pulse = 1 + Math.sin(time * 5 + c.x * 0.02) * 0.06;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(c.x, c.y + bob);
  ctx.scale(pulse, pulse);

  if (c.kind === 'heart') {
    drawHeartShape(ctx, 0, 0, 12.8, VISUAL_TOKENS.primaryPink, VISUAL_TOKENS.chocolateOutline, true);
  } else if (c.kind === 'golden') {
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
    glow.addColorStop(0, 'rgba(255, 212, 71, 0.86)');
    glow.addColorStop(1, 'rgba(255, 212, 71, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
    drawHeartShape(ctx, 0, 0, 15.8, VISUAL_TOKENS.gold, VISUAL_TOKENS.chocolateOutline, true);
  } else if (c.kind === 'memory') {
    const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 38);
    glow.addColorStop(0, 'rgba(185, 140, 255, 0.72)');
    glow.addColorStop(1, 'rgba(185, 140, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 38, 0, Math.PI * 2);
    ctx.fill();

    switch (c.memoryItem) {
      case 'picnicPhoto':
        ctx.rotate(-0.08);
        ctx.fillStyle = VISUAL_TOKENS.warmPaper;
        ctx.strokeStyle = VISUAL_TOKENS.chocolateOutline;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(-14, -15, 28, 30, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#71DCFF';
        ctx.fillRect(-10, -11, 20, 15);
        ctx.fillStyle = VISUAL_TOKENS.limeGrass;
        ctx.fillRect(-10, -1, 20, 5);
        drawHeartShape(ctx, 0, -4, 4.2, VISUAL_TOKENS.primaryPink, '', false);
        break;
      case 'strawberry':
        ctx.fillStyle = VISUAL_TOKENS.coralRed;
        ctx.strokeStyle = VISUAL_TOKENS.chocolateOutline;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(0, 16);
        ctx.bezierCurveTo(-15, 6, -15, -12, 0, -10);
        ctx.bezierCurveTo(15, -12, 15, 6, 0, 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = VISUAL_TOKENS.emerald;
        ctx.beginPath();
        ctx.ellipse(0, -11, 11, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = VISUAL_TOKENS.gold;
        ctx.beginPath();
        ctx.arc(-4, -1, 1.4, 0, Math.PI * 2);
        ctx.arc(4, 0, 1.4, 0, Math.PI * 2);
        ctx.arc(0, 6, 1.4, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'loveLetter':
        ctx.fillStyle = VISUAL_TOKENS.cream;
        ctx.strokeStyle = VISUAL_TOKENS.chocolateOutline;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(-16, -11, 32, 22, 4);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-16, -11);
        ctx.lineTo(0, 2);
        ctx.lineTo(16, -11);
        ctx.stroke();
        drawHeartShape(ctx, 0, 2.5, 5.4, VISUAL_TOKENS.primaryPink, VISUAL_TOKENS.chocolateOutline, false);
        break;
      case 'snowGlobe':
        ctx.fillStyle = '#B8EAFF';
        ctx.strokeStyle = VISUAL_TOKENS.chocolateOutline;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, -3, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(0, 5, 10, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        drawHeartShape(ctx, 0, -2, 4.4, VISUAL_TOKENS.primaryPink, '', false);
        ctx.fillStyle = VISUAL_TOKENS.duduFur;
        ctx.beginPath();
        ctx.roundRect(-11, 8, 22, 8, 3);
        ctx.fill();
        ctx.stroke();
        break;
      case 'note':
        ctx.fillStyle = VISUAL_TOKENS.warmPaper;
        ctx.strokeStyle = VISUAL_TOKENS.chocolateOutline;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(-14, -15, 28, 30, 4);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#C8A28B';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-8, -6);
        ctx.lineTo(8, -6);
        ctx.moveTo(-8, 0);
        ctx.lineTo(8, 0);
        ctx.moveTo(-8, 6);
        ctx.lineTo(3, 6);
        ctx.stroke();
        drawHeartShape(ctx, 6, 7, 4, VISUAL_TOKENS.primaryPink, '', false);
        break;
      case 'pendant':
        ctx.strokeStyle = VISUAL_TOKENS.honey;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, -8, 9, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        drawHeartShape(ctx, 0, 5, 11.8, VISUAL_TOKENS.primaryPink, VISUAL_TOKENS.chocolateOutline, true);
        break;
      default:
        drawHeartShape(ctx, 0, 0, 12.8, VISUAL_TOKENS.primaryPink, VISUAL_TOKENS.chocolateOutline, true);
        break;
    }
  }

  ctx.restore();
}

export function drawCheckpoint(
  ctx: CanvasRenderingContext2D,
  cp: CheckpointDef,
  activated: boolean,
  time: number
): void {
  ctx.save();
  ctx.translate(cp.x, cp.y);

  ctx.fillStyle = '#8C5232';
  ctx.strokeStyle = VISUAL_TOKENS.chocolateOutline;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-4, -68, 8, 68, 4);
  ctx.fill();
  ctx.stroke();

  const wave = activated ? Math.sin(time * 6) * 4 : 0;
  ctx.fillStyle = activated ? VISUAL_TOKENS.primaryPink : '#E6D6C0';
  ctx.beginPath();
  ctx.moveTo(4, -64);
  ctx.quadraticCurveTo(22, -62 + wave, 38, -54 + wave);
  ctx.lineTo(38, -32 + wave);
  ctx.quadraticCurveTo(22, -38 + wave, 4, -36);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (activated) {
    drawHeartShape(ctx, 20, -49 + wave * 0.6, 6.2, VISUAL_TOKENS.warmPaper, '', false);
  }

  ctx.fillStyle = activated ? VISUAL_TOKENS.gold : '#E6D6C0';
  ctx.beginPath();
  ctx.arc(0, -70, 6.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawSwitch(
  ctx: CanvasRenderingContext2D,
  sw: SwitchDef,
  active: boolean
): void {
  ctx.save();
  ctx.translate(sw.x, sw.y);
  ctx.strokeStyle = VISUAL_TOKENS.chocolateOutline;
  ctx.lineWidth = 2.6;

  ctx.fillStyle = '#8F8291';
  ctx.beginPath();
  ctx.roundRect(-22, -10, 44, 12, 5);
  ctx.fill();
  ctx.stroke();

  const pressY = active ? -12 : -22;
  ctx.fillStyle = active ? VISUAL_TOKENS.limeGrass : VISUAL_TOKENS.gold;
  ctx.beginPath();
  ctx.roundRect(-14, pressY, 28, 12, 6);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawSign(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tilt: number,
  isFakeFinish = false
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.strokeStyle = VISUAL_TOKENS.chocolateOutline;
  ctx.lineWidth = 2.6;

  ctx.fillStyle = '#8C5232';
  ctx.fillRect(-4, -52, 8, 52);
  ctx.strokeRect(-4, -52, 8, 52);

  ctx.fillStyle = isFakeFinish ? VISUAL_TOKENS.primaryPink : '#F2CA8A';
  ctx.beginPath();
  ctx.roundRect(-26, -68, 52, 30, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isFakeFinish ? '#FFFFFF' : VISUAL_TOKENS.chocolateOutline;
  ctx.font = '700 13px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(isFakeFinish ? 'END?' : '!', 0, -53);
  ctx.restore();
}

export function drawEnemy(
  ctx: CanvasRenderingContext2D,
  enemy: EnemyDef,
  x: number,
  y: number,
  angle: number,
  time: number,
  facing: 1 | -1
): void {
  ctx.save();
  ctx.translate(x, y);

  switch (enemy.kind) {
    case 'bee':
    case 'chaserBee': {
      ctx.scale(facing, 1);
      const wingFlap = Math.sin(time * 28) * 0.45;
      ctx.save();
      ctx.rotate(wingFlap);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.strokeStyle = VISUAL_TOKENS.chocolateOutline;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(-4, -14, 9, 6, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = enemy.kind === 'chaserBee' ? VISUAL_TOKENS.amber : VISUAL_TOKENS.gold;
      ctx.strokeStyle = VISUAL_TOKENS.chocolateOutline;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = VISUAL_TOKENS.chocolateOutline;
      ctx.fillRect(-7, -11, 5, 22);
      ctx.fillRect(2, -11, 5, 22);

      ctx.fillStyle = VISUAL_TOKENS.chocolateOutline;
      ctx.beginPath();
      ctx.arc(11, -3, 2.4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'honeyDrop': {
      ctx.fillStyle = VISUAL_TOKENS.honey;
      ctx.strokeStyle = VISUAL_TOKENS.chocolateOutline;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.bezierCurveTo(10, 0, 11, 12, 0, 13);
      ctx.bezierCurveTo(-11, 12, -10, 0, 0, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'icicle': {
      ctx.fillStyle = '#C8F1FF';
      ctx.strokeStyle = '#3B7EA8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-11, -18);
      ctx.lineTo(11, -18);
      ctx.lineTo(0, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'snowball': {
      const r = enemy.radius ?? 20;
      ctx.rotate(angle);
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#6287AD';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#D7ECFB';
      ctx.beginPath();
      ctx.arc(-r * 0.3, -r * 0.25, r * 0.25, 0, Math.PI * 2);
      ctx.arc(r * 0.25, r * 0.3, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'pendulum': {
      const len = enemy.rangeY ?? 180;
      const bobX = Math.sin(angle) * len;
      const bobY = Math.cos(angle) * len;
      ctx.strokeStyle = VISUAL_TOKENS.chocolateOutline;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(bobX, bobY);
      ctx.stroke();
      ctx.fillStyle = '#7C6D85';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = VISUAL_TOKENS.gold;
      ctx.beginPath();
      ctx.arc(bobX, bobY, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF3B0';
      ctx.beginPath();
      ctx.arc(bobX - 6, bobY - 6, 7, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'spinner': {
      const r = enemy.radius ?? 46;
      const px = Math.cos(angle) * r;
      const py = Math.sin(angle) * r;
      ctx.strokeStyle = 'rgba(255, 212, 71, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#5C4D66';
      ctx.strokeStyle = '#362738';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = VISUAL_TOKENS.coralRed;
      ctx.beginPath();
      ctx.arc(px, py, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = VISUAL_TOKENS.gold;
      ctx.beginPath();
      ctx.arc(px - 3, py - 3, 4.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}
