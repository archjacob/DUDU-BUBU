import { drawHeartShape } from '../art/PlatformArt';

export type ParticleKind = 'dust' | 'heart' | 'sparkle' | 'petal' | 'snow' | 'firefly' | 'wind' | 'debris';

interface Particle {
  active: boolean;
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  rot: number;
  vrot: number;
}

const POOL_SIZE = 220;

export class ParticleSystem {
  private pool: Particle[];
  private cursor = 0;

  constructor() {
    this.pool = Array.from({ length: POOL_SIZE }, () => ({
      active: false,
      kind: 'dust',
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 4,
      alpha: 1,
      life: 0,
      maxLife: 1,
      color: '#FFFFFF',
      rot: 0,
      vrot: 0,
    }));
  }

  clear(): void {
    for (let i = 0; i < POOL_SIZE; i++) {
      this.pool[i].active = false;
    }
  }

  spawn(
    kind: ParticleKind,
    x: number,
    y: number,
    vx: number,
    vy: number,
    size: number,
    maxLife: number,
    color: string
  ): void {
    const p = this.pool[this.cursor];
    this.cursor = (this.cursor + 1) % POOL_SIZE;
    p.active = true;
    p.kind = kind;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.size = size;
    p.alpha = 1;
    p.life = 0;
    p.maxLife = maxLife;
    p.color = color;
    p.rot = Math.random() * Math.PI * 2;
    p.vrot = (Math.random() - 0.5) * 4;
  }

  burstDust(x: number, y: number, count = 6, color = '#FFF0DC'): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.PI + (Math.random() - 0.5) * 2.2;
      const speed = 30 + Math.random() * 75;
      this.spawn(
        'dust',
        x + (Math.random() - 0.5) * 16,
        y - 2,
        Math.cos(angle) * speed,
        -25 - Math.random() * 55,
        4 + Math.random() * 4.5,
        0.35 + Math.random() * 0.25,
        color
      );
    }
  }

  burstHearts(x: number, y: number, count = 8, color = '#F47C98'): void {
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const speed = 55 + Math.random() * 110;
      this.spawn(
        'heart',
        x + (Math.random() - 0.5) * 18,
        y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed - 35,
        6 + Math.random() * 4.5,
        0.65 + Math.random() * 0.4,
        color
      );
    }
  }

  burstSparkles(x: number, y: number, count = 10, color = '#FFE49A'): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
      const speed = 55 + Math.random() * 90;
      this.spawn(
        'sparkle',
        x,
        y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
        3.5 + Math.random() * 3,
        0.4 + Math.random() * 0.25,
        color
      );
    }
  }

  burstDebris(x: number, y: number, color = '#C98E58', count = 8): void {
    for (let i = 0; i < count; i++) {
      this.spawn(
        'debris',
        x + (Math.random() - 0.5) * 30,
        y,
        (Math.random() - 0.5) * 170,
        -120 - Math.random() * 120,
        4 + Math.random() * 4,
        0.65 + Math.random() * 0.25,
        color
      );
    }
  }

  update(dt: number): void {
    for (let i = 0; i < POOL_SIZE; i++) {
      const p = this.pool[i];
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        continue;
      }
      if (p.kind === 'debris') {
        p.vy += 650 * dt;
      } else if (p.kind === 'heart') {
        p.vy -= 45 * dt;
        p.vx *= 0.96;
      } else if (p.kind === 'dust') {
        p.vx *= 0.92;
        p.vy *= 0.92;
      } else if (p.kind === 'petal' || p.kind === 'snow') {
        p.vx += Math.sin(p.life * 2.5 + p.rot) * 18 * dt;
      } else if (p.kind === 'firefly') {
        p.vx += Math.sin(p.life * 3.1 + p.rot) * 28 * dt;
        p.vy += Math.cos(p.life * 2.4 + p.rot) * 28 * dt;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      p.alpha = 1 - p.life / p.maxLife;
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    for (let i = 0; i < POOL_SIZE; i++) {
      const p = this.pool[i];
      if (!p.active) continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));

      if (p.kind === 'heart') {
        drawHeartShape(ctx, p.x, p.y, p.size, p.color, '', false);
      } else if (p.kind === 'petal') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'firefly') {
        const pulse = 0.5 + 0.5 * Math.sin(p.life * 6 + p.rot);
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha * (0.4 + pulse * 0.6)));
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'wind') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.size * 4, p.y);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }
}
