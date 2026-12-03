// 水缸背景場景：霓虹水面、入水波紋、敲缸聲波、沙地、水草、海葵、上升氣泡、逗魚光點

import { NEON_PALETTE, TANK_CONFIG } from '../shared/config.js';
import { neonCircle, neonDot, neonStroke } from './neon-draw.js';

export class Scenery {
  constructor() {
    this.w = TANK_CONFIG.refWidth;
    this.h = TANK_CONFIG.refHeight;
    this.ripples = [];
    this.shockwaves = [];
    this.bubbles = [];
    this.lure = { active: false, x: this.w * 0.5, y: this.h * 0.45, trail: [] };

    // 水草群與海葵（會隨畫面寬度等比例佈局，寬屏自動展開不拉扁）
    this.kelpClusters = [];
    this.anemone = {
      x: 248,
      tentacles: 13,
      palette: NEON_PALETTE.magenta,
    };
    this._rebuildDecor();

    // 預設初始化少量上升氣泡
    for (let i = 0; i < 16; i++) {
      this.bubbles.push(this._makeBubble(Math.random() * this.h));
    }
  }

  _rebuildDecor() {
    const w = this.w;
    const clusters = [
      { x: w * 0.10, stalks: 4, height: 155, palette: NEON_PALETTE.lime },
      { x: w * 0.17, stalks: 3, height: 118, palette: NEON_PALETTE.teal },
      { x: w * 0.82, stalks: 4, height: 165, palette: NEON_PALETTE.lime },
      { x: w * 0.89, stalks: 3, height: 128, palette: NEON_PALETTE.teal },
    ];
    // 寬屏時在中右側多補一叢水草，讓全景畫面更豐滿自然
    if (w >= 780) {
      clusters.push({ x: w * 0.62, stalks: 3, height: 132, palette: NEON_PALETTE.teal });
    }
    this.kelpClusters = clusters;
    this.anemone.x = w * 0.38;
  }

  resize(worldW, worldH) {
    const prevW = this.w || TANK_CONFIG.refWidth;
    this.w = Math.max(360, worldW);
    this.h = Math.max(320, worldH);
    this._rebuildDecor();
    const ratio = this.w / prevW;
    for (const b of this.bubbles) {
      b.x = Math.max(24, Math.min(this.w - 24, b.x * ratio));
    }
  }

  getSandY(x) {
    const base = this.h - 48;
    return base + Math.sin(x * 0.011) * 10 + Math.cos(x * 0.025 + 1.2) * 5;
  }

  _makeBubble(startY = null) {
    const x = 40 + Math.random() * (this.w - 80);
    return {
      x,
      y: startY ?? (this.getSandY(x) - 4),
      r: 1.5 + Math.random() * 2.8,
      vy: 18 + Math.random() * 26,
      phase: Math.random() * Math.PI * 2,
    };
  }

  spawnBubble(x, y, r = 2.2) {
    if (this.bubbles.length > 36) return;
    this.bubbles.push({
      x,
      y,
      r,
      vy: 26 + Math.random() * 20,
      phase: Math.random() * Math.PI * 2,
    });
  }

  addRipple(x, strength = 1.0, color = NEON_PALETTE.cyan.core) {
    this.ripples.push({
      x,
      radius: 4,
      maxRadius: 52 * strength,
      alpha: 0.9,
      color,
    });
  }

  addShockwave(x, y, strength = 1.0) {
    this.shockwaves.push({
      x,
      y,
      radius: 6,
      maxRadius: 145 * strength,
      alpha: 0.95,
    });
  }

  setLure(active, xNorm, yNorm) {
    this.lure.active = !!active;
    if (active) {
      this.lure.x = Math.max(24, Math.min(this.w - 24, xNorm * this.w));
      this.lure.y = Math.max(TANK_CONFIG.waterSurfaceY + 14, Math.min(this.h - 72, yNorm * this.h));
    }
  }

  update(dt, time) {
    // 氣泡上升
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      b.y -= b.vy * dt;
      b.x += Math.sin(time * 2.5 + b.phase) * 8 * dt;
      if (b.y < TANK_CONFIG.waterSurfaceY + 2) {
        if (this.bubbles.length <= 16) {
          this.bubbles[i] = this._makeBubble();
        } else {
          this.bubbles.splice(i, 1);
        }
      }
    }

    // 水面波紋
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.radius += 58 * dt;
      r.alpha = Math.max(0, 1 - r.radius / r.maxRadius);
      if (r.radius >= r.maxRadius) this.ripples.splice(i, 1);
    }

    // 敲缸聲波
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.radius += 260 * dt;
      s.alpha = Math.max(0, 1 - s.radius / s.maxRadius);
      if (s.radius >= s.maxRadius) this.shockwaves.splice(i, 1);
    }

    // 逗魚光點尾跡
    if (this.lure.active) {
      this.lure.trail.push({ x: this.lure.x, y: this.lure.y, life: 0.35 });
      if (this.lure.trail.length > 18) this.lure.trail.shift();
    }
    for (let i = this.lure.trail.length - 1; i >= 0; i--) {
      this.lure.trail[i].life -= dt;
      if (this.lure.trail[i].life <= 0) this.lure.trail.splice(i, 1);
    }
  }

  drawBack(ctx, time, holoMode = false) {
    // 純黑背景（稜鏡模式保持絕對純黑）
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, this.w, this.h);

    if (!holoMode) {
      // 極微弱的深海光暈氛圍
      const grad = ctx.createRadialGradient(
        this.w * 0.5, TANK_CONFIG.waterSurfaceY + 20, 20,
        this.w * 0.5, this.h * 0.55, this.w * 0.72
      );
      grad.addColorStop(0, 'rgba(10, 48, 68, 0.22)');
      grad.addColorStop(0.6, 'rgba(4, 16, 28, 0.08)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.w, this.h);
    }

    // 水草（後景）
    for (const cluster of this.kelpClusters) {
      for (let s = 0; s < cluster.stalks; s++) {
        const baseX = cluster.x + (s - (cluster.stalks - 1) / 2) * 14;
        const baseY = this.getSandY(baseX) + 2;
        const stalkH = cluster.height * (0.72 + ((s * 37) % 10) * 0.032);
        const segs = 9;
        const phase = baseX * 0.05 + s * 1.1;

        neonStroke(ctx, cluster.palette, (c) => {
          c.moveTo(baseX, baseY);
          for (let k = 1; k <= segs; k++) {
            const t = k / segs;
            const sway = Math.sin(time * 1.45 + phase + t * 2.4) * (14 * t * t);
            const px = baseX + sway;
            const py = baseY - stalkH * t;
            c.lineTo(px, py);
          }
        }, 1.5, 0.8);

        // 小葉片
        for (let k = 2; k <= segs - 1; k += 2) {
          const t = k / segs;
          const sway = Math.sin(time * 1.45 + phase + t * 2.4) * (14 * t * t);
          const lx = baseX + sway;
          const ly = baseY - stalkH * t;
          const dir = (k + s) % 2 === 0 ? 1 : -1;
          neonStroke(ctx, cluster.palette, (c) => {
            c.moveTo(lx, ly);
            c.quadraticCurveTo(lx + dir * 11, ly - 5, lx + dir * 15, ly - 11);
          }, 1.0, 0.55);
        }
      }
    }

    // 海葵（小丑魚的家）
    const ax = this.anemone.x;
    const ay = this.getSandY(ax) + 1;
    neonStroke(ctx, this.anemone.palette, (c) => {
      c.ellipse(ax, ay - 2, 22, 6, 0, Math.PI, 0);
    }, 1.4, 0.75);

    for (let i = 0; i < this.anemone.tentacles; i++) {
      const ratio = i / (this.anemone.tentacles - 1) - 0.5;
      const sx = ax + ratio * 36;
      const len = 32 + (1 - Math.abs(ratio) * 1.5) * 20;
      const sway = Math.sin(time * 2.2 + i * 0.7) * 9;
      const tipX = sx + ratio * 22 + sway;
      const tipY = ay - len;
      neonStroke(ctx, this.anemone.palette, (c) => {
        c.moveTo(sx, ay - 3);
        c.quadraticCurveTo(sx + sway * 0.4, ay - len * 0.55, tipX, tipY);
      }, 1.2, 0.78);
      neonDot(ctx, NEON_PALETTE.amber, tipX, tipY, 1.4, 0.85);
    }

    // 沙丘底線與紋理
    neonStroke(ctx, NEON_PALETTE.amber, (c) => {
      c.moveTo(0, this.getSandY(0));
      for (let x = 8; x <= this.w; x += 8) {
        c.lineTo(x, this.getSandY(x));
      }
    }, 1.6, 0.82);

    // 沙地微光輔助線
    neonStroke(ctx, NEON_PALETTE.amber, (c) => {
      c.moveTo(30, this.getSandY(30) + 16);
      for (let x = 38; x <= this.w - 30; x += 18) {
        c.lineTo(x, this.getSandY(x) + 16 + Math.sin(x * 0.04) * 3);
      }
    }, 0.9, 0.35);

    // 波動水面線
    const surfY = TANK_CONFIG.waterSurfaceY;
    neonStroke(ctx, NEON_PALETTE.cyan, (c) => {
      for (let x = 0; x <= this.w; x += 6) {
        let dy = Math.sin(x * 0.025 + time * 2.1) * 2.5 + Math.cos(x * 0.055 - time * 1.5) * 1.2;
        for (const rip of this.ripples) {
          const dist = Math.abs(x - rip.x);
          if (dist < rip.radius + 14 && dist > rip.radius - 14) {
            dy += Math.cos((dist - rip.radius) * 0.35) * 4.5 * rip.alpha;
          }
        }
        if (x === 0) c.moveTo(x, surfY + dy);
        else c.lineTo(x, surfY + dy);
      }
    }, 1.7, 0.9);
  }

  drawFront(ctx, time) {
    // 氣泡
    for (const b of this.bubbles) {
      neonCircle(ctx, NEON_PALETTE.cyan, b.x, b.y, b.r, 1.0, 0.65);
    }

    // 入水波紋圓環（透視扁橢圓）
    for (const r of this.ripples) {
      const pal = { core: r.color, glow: NEON_PALETTE.cyan.glow };
      neonStroke(ctx, pal, (c) => {
        c.ellipse(r.x, TANK_CONFIG.waterSurfaceY, r.radius, r.radius * 0.18, 0, 0, Math.PI * 2);
      }, 1.2, r.alpha * 0.8);
    }

    // 敲玻璃聲波紋
    for (const s of this.shockwaves) {
      neonCircle(ctx, NEON_PALETTE.white, s.x, s.y, s.radius, 1.6, s.alpha * 0.85);
      if (s.radius > 16) {
        neonCircle(ctx, NEON_PALETTE.cyan, s.x, s.y, s.radius * 0.68, 1.0, s.alpha * 0.5);
      }
    }

    // 逗魚霓虹光點
    for (const tr of this.lure.trail) {
      const a = tr.life / 0.35;
      neonDot(ctx, NEON_PALETTE.magenta, tr.x, tr.y, 2.5 * a, a * 0.65);
    }
    if (this.lure.active) {
      const pulse = 7 + Math.sin(time * 9) * 2.2;
      neonCircle(ctx, NEON_PALETTE.magenta, this.lure.x, this.lure.y, pulse, 1.4, 0.85);
      neonDot(ctx, NEON_PALETTE.white, this.lure.x, this.lure.y, 3.2, 1.0);
    }
  }
}
