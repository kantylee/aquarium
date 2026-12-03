// 水缸背景場景：
// 支援雙主題切換：「🏮 港風賽博夜市（沉沒霓虹招牌 / 龍門牌坊 / 懸浮燈籠）」與「🌊 經典深海」
// 並包含水面波紋、投餵光門、敲缸聲波、進化光環、章魚霓虹墨雲、雙親融合光束與逗魚光點

import { NEON_PALETTE, TANK_CONFIG } from '../shared/config.js';
import { neonCircle, neonDot, neonLine, neonStroke } from './neon-draw.js';

export class Scenery {
  constructor() {
    this.w = TANK_CONFIG.refWidth;
    this.h = TANK_CONFIG.refHeight;
    this.theme = 'hk_cyber'; // 'hk_cyber' | 'deep_sea'
    this.ripples = [];
    this.shockwaves = [];
    this.feedBeams = [];
    this.inkParticles = [];
    this.fusionArcs = [];
    this.bubbles = [];
    this.lure = { active: false, x: this.w * 0.5, y: this.h * 0.45, trail: [] };

    this.kelpClusters = [];
    this.anemone = {
      x: 248,
      tentacles: 13,
      palette: NEON_PALETTE.magenta,
    };
    this._rebuildDecor();

    for (let i = 0; i < 16; i++) {
      this.bubbles.push(this._makeBubble(Math.random() * this.h));
    }
  }

  setTheme(theme) {
    this.theme = theme === 'deep_sea' ? 'deep_sea' : 'hk_cyber';
  }

  _rebuildDecor() {
    const w = this.w;
    const clusters = [
      { x: w * 0.09, stalks: 4, height: 150, palette: NEON_PALETTE.lime },
      { x: w * 0.16, stalks: 3, height: 112, palette: NEON_PALETTE.teal },
      { x: w * 0.83, stalks: 4, height: 158, palette: NEON_PALETTE.lime },
      { x: w * 0.90, stalks: 3, height: 122, palette: NEON_PALETTE.teal },
    ];
    if (w >= 780) {
      clusters.push({ x: w * 0.65, stalks: 3, height: 126, palette: NEON_PALETTE.teal });
    }
    this.kelpClusters = clusters;
    this.anemone.x = w * 0.34;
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
    if (this.bubbles.length > 42) return;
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

  addFeedBeam(x, color = NEON_PALETTE.amber.core) {
    this.feedBeams.push({
      x,
      color,
      life: 0.7,
      maxLife: 0.7,
    });
  }

  addShockwave(x, y, strength = 1.0, palette = NEON_PALETTE.white) {
    this.shockwaves.push({
      x,
      y,
      radius: 6,
      maxRadius: 145 * strength,
      alpha: 0.95,
      palette,
    });
  }

  addInkCloud(x, y) {
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 18 + Math.random() * 52;
      this.inkParticles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: 3 + Math.random() * 6,
        life: 1.5 + Math.random() * 0.9,
        maxLife: 2.4,
      });
    }
  }

  addFusionArc(x1, y1, x2, y2, palette = NEON_PALETTE.magenta) {
    this.fusionArcs.push({
      x1, y1, x2, y2,
      palette,
      life: 0.95,
      maxLife: 0.95,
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
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      b.y -= b.vy * dt;
      b.x += Math.sin(time * 2.5 + b.phase) * 8 * dt;
      if (b.y < TANK_CONFIG.waterSurfaceY + 2) {
        if (this.bubbles.length <= 16) this.bubbles[i] = this._makeBubble();
        else this.bubbles.splice(i, 1);
      }
    }

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.radius += 58 * dt;
      r.alpha = Math.max(0, 1 - r.radius / r.maxRadius);
      if (r.radius >= r.maxRadius) this.ripples.splice(i, 1);
    }

    for (let i = this.feedBeams.length - 1; i >= 0; i--) {
      this.feedBeams[i].life -= dt;
      if (this.feedBeams[i].life <= 0) this.feedBeams.splice(i, 1);
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.radius += 250 * dt;
      s.alpha = Math.max(0, 1 - s.radius / s.maxRadius);
      if (s.radius >= s.maxRadius) this.shockwaves.splice(i, 1);
    }

    for (let i = this.inkParticles.length - 1; i >= 0; i--) {
      const p = this.inkParticles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.inkParticles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(0.18, dt);
      p.vy *= Math.pow(0.18, dt);
      p.r += 3.5 * dt;
    }

    for (let i = this.fusionArcs.length - 1; i >= 0; i--) {
      this.fusionArcs[i].life -= dt;
      if (this.fusionArcs[i].life <= 0) this.fusionArcs.splice(i, 1);
    }

    if (this.lure.active) {
      this.lure.trail.push({ x: this.lure.x, y: this.lure.y, life: 0.35 });
      if (this.lure.trail.length > 18) this.lure.trail.shift();
    }
    for (let i = this.lure.trail.length - 1; i >= 0; i--) {
      this.lure.trail[i].life -= dt;
      if (this.lure.trail[i].life <= 0) this.lure.trail.splice(i, 1);
    }
  }

  _drawHkCyberBackdrop(ctx, time, holoMode) {
    const w = this.w;
    const baseAlpha = holoMode ? 0.36 : 0.44;

    // 1. 水底「龍門」霓虹牌坊（中央偏右，讓魚群穿梭其間）
    const gateX = w * 0.54;
    const gateBaseY = this.getSandY(gateX) + 4;
    const gateW = Math.min(138, w * 0.2);
    const gateH = 128;

    neonStroke(ctx, NEON_PALETTE.crimson, (c) => {
      // 雙柱
      c.moveTo(gateX - gateW * 0.34, gateBaseY);
      c.lineTo(gateX - gateW * 0.30, gateBaseY - gateH);
      c.moveTo(gateX + gateW * 0.34, gateBaseY);
      c.lineTo(gateX + gateW * 0.30, gateBaseY - gateH);
      // 下橫樑
      c.moveTo(gateX - gateW * 0.46, gateBaseY - gateH + 22);
      c.lineTo(gateX + gateW * 0.46, gateBaseY - gateH + 22);
      // 飛簷上樑（微翹東方屋簷線）
      c.moveTo(gateX - gateW * 0.56, gateBaseY - gateH - 7);
      c.quadraticCurveTo(gateX, gateBaseY - gateH + 10, gateX + gateW * 0.56, gateBaseY - gateH - 7);
      c.moveTo(gateX - gateW * 0.48, gateBaseY - gateH + 4);
      c.lineTo(gateX + gateW * 0.48, gateBaseY - gateH + 4);
    }, 1.35, baseAlpha * 0.85);

    // 牌坊正中匾額線條
    neonStroke(ctx, NEON_PALETTE.gold, (c) => {
      c.rect(gateX - 16, gateBaseY - gateH + 7, 32, 13);
    }, 1.0, baseAlpha * 0.9);

    // 2. 兩盞水底輕輕搖晃的霓虹小燈籠
    const lanterns = [
      { x: gateX - gateW * 0.44, topY: gateBaseY - gateH + 22, phase: 0.4, pal: NEON_PALETTE.crimson },
      { x: gateX + gateW * 0.44, topY: gateBaseY - gateH + 22, phase: 2.1, pal: NEON_PALETTE.amber },
    ];
    for (const lt of lanterns) {
      const sway = Math.sin(time * 1.7 + lt.phase) * 5;
      const cx = lt.x + sway;
      const cy = lt.topY + 21;
      neonLine(ctx, NEON_PALETTE.gold, lt.x, lt.topY, cx, cy - 10, 0.9, baseAlpha * 0.8);
      neonStroke(ctx, lt.pal, (c) => {
        c.ellipse(cx, cy, 8, 10, 0, 0, Math.PI * 2);
        c.moveTo(cx, cy - 10);
        c.lineTo(cx, cy + 10);
        // 底部流蘇
        c.moveTo(cx, cy + 10);
        c.lineTo(cx + sway * 0.3, cy + 18);
      }, 1.1, baseAlpha * 1.15);
    }

    // 3. 左右港風復古豎排霓虹招牌（帶輕微電流閃爍感）
    const flickerL = Math.sin(time * 23) * Math.sin(time * 3.7) > 0.92 ? 0.25 : 1.0;
    const flickerR = Math.sin(time * 19 + 2) * Math.sin(time * 2.9) > 0.94 ? 0.3 : 1.0;

    this._drawNeonSign(ctx, w * 0.14, 118, ['摸', '魚'], NEON_PALETTE.magenta, NEON_PALETTE.cyan, baseAlpha * flickerL);
    if (w >= 540) {
      this._drawNeonSign(ctx, w * 0.86, 126, ['龍', '門'], NEON_PALETTE.amber, NEON_PALETTE.crimson, baseAlpha * flickerR);
    }
  }

  _drawNeonSign(ctx, cx, topY, chars, borderPal, textPal, alpha) {
    const boxW = 32;
    const boxH = chars.length * 28 + 16;
    const x = cx - boxW / 2;

    // 支架小橫桿
    neonLine(ctx, borderPal, x + boxW, topY + 14, x + boxW + 14, topY + 14, 1.0, alpha * 0.7);
    neonLine(ctx, borderPal, x + boxW, topY + boxH - 14, x + boxW + 14, topY + boxH - 14, 1.0, alpha * 0.7);

    // 雙層霓虹招牌外框
    neonStroke(ctx, borderPal, (c) => {
      c.roundRect(x, topY, boxW, boxH, 5);
    }, 1.15, alpha * 0.85);

    // 豎排霓虹漢字
    ctx.save();
    ctx.globalAlpha = Math.min(1, alpha * 1.15);
    ctx.font = '700 17px "PingFang TC", "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = textPal.core;
    ctx.shadowColor = textPal.core;
    ctx.shadowBlur = 12;
    chars.forEach((ch, idx) => {
      ctx.fillText(ch, cx, topY + 22 + idx * 28);
    });
    ctx.restore();
  }

  drawBack(ctx, time, holoMode = false) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, this.w, this.h);

    if (!holoMode) {
      // 柔和深海／港風夜色氛圍光暈
      const grad = ctx.createRadialGradient(
        this.w * 0.5, TANK_CONFIG.waterSurfaceY + 20, 20,
        this.w * 0.5, this.h * 0.58, this.w * 0.72
      );
      if (this.theme === 'hk_cyber') {
        grad.addColorStop(0, 'rgba(28, 14, 52, 0.26)');
        grad.addColorStop(0.55, 'rgba(6, 20, 38, 0.14)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else {
        grad.addColorStop(0, 'rgba(10, 48, 68, 0.22)');
        grad.addColorStop(0.6, 'rgba(4, 16, 28, 0.08)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.w, this.h);

      // 極柔和的水下光束
      ctx.save();
      for (let i = 0; i < 3; i++) {
        const bx = this.w * (0.24 + i * 0.26) + Math.sin(time * 0.4 + i * 2) * 28;
        const rayGrad = ctx.createLinearGradient(bx, TANK_CONFIG.waterSurfaceY, bx + 45, this.h * 0.85);
        rayGrad.addColorStop(0, this.theme === 'hk_cyber' ? 'rgba(94, 252, 255, 0.05)' : 'rgba(94, 252, 255, 0.06)');
        rayGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(bx - 16, TANK_CONFIG.waterSurfaceY);
        ctx.lineTo(bx + 24, TANK_CONFIG.waterSurfaceY);
        ctx.lineTo(bx + 85, this.h * 0.85);
        ctx.lineTo(bx - 25, this.h * 0.85);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 港風賽博水底場景
    if (this.theme === 'hk_cyber') {
      this._drawHkCyberBackdrop(ctx, time, holoMode);
    }

    // 水草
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
            c.lineTo(baseX + sway, baseY - stalkH * t);
          }
        }, 1.45, 0.78);

        for (let k = 2; k <= segs - 1; k += 2) {
          const t = k / segs;
          const sway = Math.sin(time * 1.45 + phase + t * 2.4) * (14 * t * t);
          const lx = baseX + sway;
          const ly = baseY - stalkH * t;
          const dir = (k + s) % 2 === 0 ? 1 : -1;
          neonStroke(ctx, cluster.palette, (c) => {
            c.moveTo(lx, ly);
            c.quadraticCurveTo(lx + dir * 11, ly - 5, lx + dir * 15, ly - 11);
          }, 1.0, 0.52);
        }
      }
    }

    // 海葵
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

    // 沙丘底線
    neonStroke(ctx, NEON_PALETTE.amber, (c) => {
      c.moveTo(0, this.getSandY(0));
      for (let x = 8; x <= this.w; x += 8) {
        c.lineTo(x, this.getSandY(x));
      }
    }, 1.6, 0.82);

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
    // 隔空投餵光門光束
    for (const bm of this.feedBeams) {
      const a = Math.max(0, bm.life / bm.maxLife);
      const pal = { core: bm.color, glow: NEON_PALETTE.cyan.glow };
      ctx.save();
      const grad = ctx.createLinearGradient(bm.x, 0, bm.x, TANK_CONFIG.waterSurfaceY + 55);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.55, bm.color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = a * 0.28;
      ctx.fillStyle = grad;
      ctx.fillRect(bm.x - 14, 0, 28, TANK_CONFIG.waterSurfaceY + 55);
      ctx.restore();

      neonStroke(ctx, pal, (c) => {
        c.ellipse(bm.x, TANK_CONFIG.waterSurfaceY - 4, 18 * (1.2 - a * 0.3), 4.5, 0, 0, Math.PI * 2);
      }, 1.3, a * 0.85);
    }

    // 章魚霓虹墨雲
    for (const p of this.inkParticles) {
      const a = Math.max(0, p.life / p.maxLife);
      neonCircle(ctx, NEON_PALETTE.violet, p.x, p.y, p.r, 1.0, a * 0.55);
    }

    // 變異魚融合能量弧線
    for (const arc of this.fusionArcs) {
      const a = Math.max(0, arc.life / arc.maxLife);
      const mx = (arc.x1 + arc.x2) / 2;
      const my = (arc.y1 + arc.y2) / 2 - 14;
      neonStroke(ctx, arc.palette, (c) => {
        c.moveTo(arc.x1, arc.y1);
        c.quadraticCurveTo(mx, my, arc.x2, arc.y2);
      }, 1.8, a);
      neonCircle(ctx, NEON_PALETTE.white, mx, (arc.y1 + arc.y2) / 2, (1 - a) * 28 + 4, 1.2, a);
    }

    // 氣泡
    for (const b of this.bubbles) {
      neonCircle(ctx, NEON_PALETTE.cyan, b.x, b.y, b.r, 1.0, 0.65);
    }

    // 入水波紋
    for (const r of this.ripples) {
      const pal = { core: r.color, glow: NEON_PALETTE.cyan.glow };
      neonStroke(ctx, pal, (c) => {
        c.ellipse(r.x, TANK_CONFIG.waterSurfaceY, r.radius, r.radius * 0.18, 0, 0, Math.PI * 2);
      }, 1.2, r.alpha * 0.8);
    }

    // 敲玻璃聲波 / 進化光環
    for (const s of this.shockwaves) {
      const pal = s.palette || NEON_PALETTE.white;
      neonCircle(ctx, pal, s.x, s.y, s.radius, 1.6, s.alpha * 0.85);
      if (s.radius > 16) {
        neonCircle(ctx, NEON_PALETTE.cyan, s.x, s.y, s.radius * 0.68, 1.0, s.alpha * 0.5);
      }
    }

    // 逗魚光點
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
