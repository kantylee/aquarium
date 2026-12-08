// 水缸背景場景：
// 支援雙主題切換：「🏮 港風賽博夜市（沉沒港風招牌 / 龍門牌坊 / 懸浮燈籠）」與「🌊 經典深海」
// 並包含水面波紋、投餵光門、敲缸聲波、進化光環、章魚星光墨雲、雙親融合光束與逗魚光點

import { GLOW_PALETTE, TANK_CONFIG } from '../shared/config.js';
import { VerletRope } from '../shared/verlet-rope.js';
import { glowCircle, glowDot, glowLine, glowStroke } from './glow-draw.js';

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
    this.kelpRopes = [];
    this.anemoneRopes = [];
    this.anemone = {
      x: 248,
      tentacles: 13,
      palette: GLOW_PALETTE.magenta,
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
      { x: w * 0.09, stalks: 4, height: 150, palette: GLOW_PALETTE.lime },
      { x: w * 0.16, stalks: 3, height: 112, palette: GLOW_PALETTE.teal },
      { x: w * 0.83, stalks: 4, height: 158, palette: GLOW_PALETTE.lime },
      { x: w * 0.90, stalks: 3, height: 122, palette: GLOW_PALETTE.teal },
    ];
    if (w >= 780) {
      clusters.push({ x: w * 0.65, stalks: 3, height: 126, palette: GLOW_PALETTE.teal });
    }
    this.kelpClusters = clusters;
    this.anemone.x = w * 0.34;

    // 建立 Verlet 互動水草鏈
    this.kelpRopes = [];
    for (const cluster of clusters) {
      for (let s = 0; s < cluster.stalks; s++) {
        const baseX = cluster.x + (s - (cluster.stalks - 1) / 2) * 14;
        const baseY = this.getSandY(baseX) + 2;
        const stalkH = cluster.height * (0.72 + ((s * 37) % 10) * 0.032);
        const segs = 8;
        this.kelpRopes.push({
          stalkIdx: s,
          phase: baseX * 0.05 + s * 1.1,
          palette: cluster.palette,
          rope: new VerletRope({
            x: baseX,
            y: baseY,
            segments: segs,
            segLen: stalkH / segs,
            angle: -Math.PI / 2,
            gravityY: -220,
            damping: 0.94,
            stiffness: 0.045,
            iterations: 4,
          }),
        });
      }
    }

    // 建立 Verlet 互動海葵觸手
    const ax = this.anemone.x;
    const ay = this.getSandY(ax) + 1;
    this.anemoneRopes = [];
    for (let i = 0; i < this.anemone.tentacles; i++) {
      const ratio = i / (this.anemone.tentacles - 1) - 0.5;
      const sx = ax + ratio * 36;
      const len = 32 + (1 - Math.abs(ratio) * 1.5) * 20;
      const segs = 4;
      this.anemoneRopes.push({
        phase: i * 0.7,
        rope: new VerletRope({
          x: sx,
          y: ay - 3,
          segments: segs,
          segLen: len / segs,
          angle: -Math.PI / 2 + ratio * 0.65,
          gravityY: -180,
          damping: 0.91,
          stiffness: 0.08,
          iterations: 4,
        }),
      });
    }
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

  addRipple(x, strength = 1.0, color = GLOW_PALETTE.cyan.core) {
    this.ripples.push({
      x,
      radius: 4,
      maxRadius: 52 * strength,
      alpha: 0.9,
      color,
    });
  }

  addFeedBeam(x, color = GLOW_PALETTE.amber.core) {
    this.feedBeams.push({
      x,
      color,
      life: 0.7,
      maxLife: 0.7,
    });
  }

  addShockwave(x, y, strength = 1.0, palette = GLOW_PALETTE.white) {
    this.shockwaves.push({
      x,
      y,
      radius: 6,
      maxRadius: 145 * strength,
      alpha: 0.95,
      palette,
    });
    const pushDir = x < this.w * 0.5 ? 180 : -180;
    this.disturbWater(x, y, pushDir * strength, -90 * strength, 155 * strength);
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

  addFusionArc(x1, y1, x2, y2, palette = GLOW_PALETTE.magenta) {
    this.fusionArcs.push({
      x1, y1, x2, y2,
      palette,
      life: 0.95,
      maxLife: 0.95,
    });
  }

  disturbWater(x, y, vx = 0, vy = 0, radius = 72) {
    const fx = Math.max(-2.6, Math.min(2.6, vx * 0.011));
    const fy = Math.max(-2.6, Math.min(2.6, vy * 0.011));
    for (const k of this.kelpRopes) {
      k.rope.applyImpulse(x, y, radius, fx, fy);
    }
    for (const t of this.anemoneRopes) {
      t.rope.applyImpulse(x, y, radius * 0.85, fx, fy);
    }
  }

  setLure(active, xNorm, yNorm) {
    const wasActive = this.lure.active;
    const prevX = this.lure.x;
    const prevY = this.lure.y;
    this.lure.active = !!active;
    if (active) {
      this.lure.x = Math.max(24, Math.min(this.w - 24, xNorm * this.w));
      this.lure.y = Math.max(TANK_CONFIG.waterSurfaceY + 14, Math.min(this.h - 72, yNorm * this.h));
      if (wasActive) {
        this.disturbWater(this.lure.x, this.lure.y, (this.lure.x - prevX) * 16, (this.lure.y - prevY) * 16, 78);
      }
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

    // 更新 Verlet 水草與海葵觸手
    for (const k of this.kelpRopes) {
      k.rope.applyWaveForce(time, 14, 1.45, k.phase);
      k.rope.step(dt);
    }
    for (const t of this.anemoneRopes) {
      t.rope.applyWaveForce(time, 9, 2.2, t.phase);
      t.rope.step(dt);
    }
  }

  _drawHkCyberBackdrop(ctx, time, holoMode) {
    const w = this.w;
    const baseAlpha = holoMode ? 0.36 : 0.44;

    // 1. 水底「龍門」流光牌坊（中央偏右，讓魚群穿梭其間）
    const gateX = w * 0.54;
    const gateBaseY = this.getSandY(gateX) + 4;
    const gateW = Math.min(138, w * 0.2);
    const gateH = 128;

    glowStroke(ctx, GLOW_PALETTE.crimson, (c) => {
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
    glowStroke(ctx, GLOW_PALETTE.gold, (c) => {
      c.rect(gateX - 16, gateBaseY - gateH + 7, 32, 13);
    }, 1.0, baseAlpha * 0.9);

    // 2. 兩盞水底輕輕搖晃的流光小燈籠
    const lanterns = [
      { x: gateX - gateW * 0.44, topY: gateBaseY - gateH + 22, phase: 0.4, pal: GLOW_PALETTE.crimson },
      { x: gateX + gateW * 0.44, topY: gateBaseY - gateH + 22, phase: 2.1, pal: GLOW_PALETTE.amber },
    ];
    for (const lt of lanterns) {
      const sway = Math.sin(time * 1.7 + lt.phase) * 5;
      const cx = lt.x + sway;
      const cy = lt.topY + 21;
      glowLine(ctx, GLOW_PALETTE.gold, lt.x, lt.topY, cx, cy - 10, 0.9, baseAlpha * 0.8);
      glowStroke(ctx, lt.pal, (c) => {
        c.ellipse(cx, cy, 8, 10, 0, 0, Math.PI * 2);
        c.moveTo(cx, cy - 10);
        c.lineTo(cx, cy + 10);
        // 底部流蘇
        c.moveTo(cx, cy + 10);
        c.lineTo(cx + sway * 0.3, cy + 18);
      }, 1.1, baseAlpha * 1.15);
    }

    // 3. 左右港風復古豎排港風招牌（帶輕微電流閃爍感）
    const flickerL = Math.sin(time * 23) * Math.sin(time * 3.7) > 0.92 ? 0.25 : 1.0;
    const flickerR = Math.sin(time * 19 + 2) * Math.sin(time * 2.9) > 0.94 ? 0.3 : 1.0;

    this._drawGlowSign(ctx, w * 0.14, 118, ['摸', '魚'], GLOW_PALETTE.magenta, GLOW_PALETTE.cyan, baseAlpha * flickerL);
    if (w >= 540) {
      this._drawGlowSign(ctx, w * 0.86, 126, ['龍', '門'], GLOW_PALETTE.amber, GLOW_PALETTE.crimson, baseAlpha * flickerR);
    }
  }

  _drawGlowSign(ctx, cx, topY, chars, borderPal, textPal, alpha) {
    const boxW = 32;
    const boxH = chars.length * 28 + 16;
    const x = cx - boxW / 2;

    // 支架小橫桿
    glowLine(ctx, borderPal, x + boxW, topY + 14, x + boxW + 14, topY + 14, 1.0, alpha * 0.7);
    glowLine(ctx, borderPal, x + boxW, topY + boxH - 14, x + boxW + 14, topY + boxH - 14, 1.0, alpha * 0.7);

    // 雙層港風招牌外框
    glowStroke(ctx, borderPal, (c) => {
      c.roundRect(x, topY, boxW, boxH, 5);
    }, 1.15, alpha * 0.85);

    // 豎排發光漢字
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

    // 水草（Verlet 物理互動）
    for (const k of this.kelpRopes) {
      const pts = k.rope.points;
      if (!pts || pts.length < 2) continue;

      glowStroke(ctx, k.palette, (c) => {
        c.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          const mx = (pts[i].x + pts[i + 1].x) * 0.5;
          const my = (pts[i].y + pts[i + 1].y) * 0.5;
          c.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
        }
        const tip = pts[pts.length - 1];
        c.lineTo(tip.x, tip.y);
      }, 1.45, 0.78);

      for (let i = 2; i < pts.length - 1; i += 2) {
        const p = pts[i];
        const prev = pts[i - 1];
        const stemAng = Math.atan2(p.y - prev.y, p.x - prev.x);
        const dir = (i + k.stalkIdx) % 2 === 0 ? 1 : -1;
        const leafAng = stemAng + dir * 0.72;
        glowStroke(ctx, k.palette, (c) => {
          c.moveTo(p.x, p.y);
          c.quadraticCurveTo(
            p.x + Math.cos(leafAng - dir * 0.25) * 9,
            p.y + Math.sin(leafAng - dir * 0.25) * 9,
            p.x + Math.cos(leafAng) * 16,
            p.y + Math.sin(leafAng) * 16
          );
        }, 1.0, 0.52);
      }
    }

    // 海葵（Verlet 物理觸手）
    const ax = this.anemone.x;
    const ay = this.getSandY(ax) + 1;
    glowStroke(ctx, this.anemone.palette, (c) => {
      c.ellipse(ax, ay - 2, 22, 6, 0, Math.PI, 0);
    }, 1.4, 0.75);

    for (const t of this.anemoneRopes) {
      const pts = t.rope.points;
      if (!pts || pts.length < 2) continue;
      const tip = pts[pts.length - 1];
      glowStroke(ctx, this.anemone.palette, (c) => {
        c.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          const mx = (pts[i].x + pts[i + 1].x) * 0.5;
          const my = (pts[i].y + pts[i + 1].y) * 0.5;
          c.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
        }
        c.lineTo(tip.x, tip.y);
      }, 1.2, 0.78);
      glowDot(ctx, GLOW_PALETTE.amber, tip.x, tip.y, 1.4, 0.85);
    }

    // 沙丘底線
    glowStroke(ctx, GLOW_PALETTE.amber, (c) => {
      c.moveTo(0, this.getSandY(0));
      for (let x = 8; x <= this.w; x += 8) {
        c.lineTo(x, this.getSandY(x));
      }
    }, 1.6, 0.82);

    glowStroke(ctx, GLOW_PALETTE.amber, (c) => {
      c.moveTo(30, this.getSandY(30) + 16);
      for (let x = 38; x <= this.w - 30; x += 18) {
        c.lineTo(x, this.getSandY(x) + 16 + Math.sin(x * 0.04) * 3);
      }
    }, 0.9, 0.35);

    // 波動水面線
    const surfY = TANK_CONFIG.waterSurfaceY;
    glowStroke(ctx, GLOW_PALETTE.cyan, (c) => {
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
      const pal = { core: bm.color, glow: GLOW_PALETTE.cyan.glow };
      ctx.save();
      const grad = ctx.createLinearGradient(bm.x, 0, bm.x, TANK_CONFIG.waterSurfaceY + 55);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.55, bm.color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = a * 0.28;
      ctx.fillStyle = grad;
      ctx.fillRect(bm.x - 14, 0, 28, TANK_CONFIG.waterSurfaceY + 55);
      ctx.restore();

      glowStroke(ctx, pal, (c) => {
        c.ellipse(bm.x, TANK_CONFIG.waterSurfaceY - 4, 18 * (1.2 - a * 0.3), 4.5, 0, 0, Math.PI * 2);
      }, 1.3, a * 0.85);
    }

    // 章魚星光墨雲
    for (const p of this.inkParticles) {
      const a = Math.max(0, p.life / p.maxLife);
      glowCircle(ctx, GLOW_PALETTE.violet, p.x, p.y, p.r, 1.0, a * 0.55);
    }

    // 變異魚融合能量弧線
    for (const arc of this.fusionArcs) {
      const a = Math.max(0, arc.life / arc.maxLife);
      const mx = (arc.x1 + arc.x2) / 2;
      const my = (arc.y1 + arc.y2) / 2 - 14;
      glowStroke(ctx, arc.palette, (c) => {
        c.moveTo(arc.x1, arc.y1);
        c.quadraticCurveTo(mx, my, arc.x2, arc.y2);
      }, 1.8, a);
      glowCircle(ctx, GLOW_PALETTE.white, mx, (arc.y1 + arc.y2) / 2, (1 - a) * 28 + 4, 1.2, a);
    }

    // 氣泡
    for (const b of this.bubbles) {
      glowCircle(ctx, GLOW_PALETTE.cyan, b.x, b.y, b.r, 1.0, 0.65);
    }

    // 入水波紋
    for (const r of this.ripples) {
      const pal = { core: r.color, glow: GLOW_PALETTE.cyan.glow };
      glowStroke(ctx, pal, (c) => {
        c.ellipse(r.x, TANK_CONFIG.waterSurfaceY, r.radius, r.radius * 0.18, 0, 0, Math.PI * 2);
      }, 1.2, r.alpha * 0.8);
    }

    // 敲玻璃聲波 / 進化光環
    for (const s of this.shockwaves) {
      const pal = s.palette || GLOW_PALETTE.white;
      glowCircle(ctx, pal, s.x, s.y, s.radius, 1.6, s.alpha * 0.85);
      if (s.radius > 16) {
        glowCircle(ctx, GLOW_PALETTE.cyan, s.x, s.y, s.radius * 0.68, 1.0, s.alpha * 0.5);
      }
    }

    // 逗魚光點
    for (const tr of this.lure.trail) {
      const a = tr.life / 0.35;
      glowDot(ctx, GLOW_PALETTE.magenta, tr.x, tr.y, 2.5 * a, a * 0.65);
    }
    if (this.lure.active) {
      const pulse = 7 + Math.sin(time * 9) * 2.2;
      glowCircle(ctx, GLOW_PALETTE.magenta, this.lure.x, this.lure.y, pulse, 1.4, 0.85);
      glowDot(ctx, GLOW_PALETTE.white, this.lure.x, this.lure.y, 3.2, 1.0);
    }
  }
}
