// 飼料模組：入水、緩慢搖曳下沉、觸底停留（供螃蟹撿食）、超時溶解

import { FOOD_TYPES, TANK_CONFIG } from '../shared/config.js';
import { neonDot, neonStroke } from './neon-draw.js';

export class FoodSystem {
  constructor() {
    this.items = [];
    this.sparkles = [];
  }

  spawn(x, count = 1, foodTypeId = 'pellet', scenery = null) {
    const type = FOOD_TYPES[foodTypeId] || FOOD_TYPES.pellet;
    const [minLife, maxLife] = type.lifetime;
    const worldW = scenery ? scenery.w : TANK_CONFIG.refWidth;

    for (let i = 0; i < count; i++) {
      if (this.items.length >= TANK_CONFIG.maxFood) {
        this.items.shift();
      }
      const jitterX = (Math.random() - 0.5) * 28;
      const fx = Math.max(24, Math.min(worldW - 24, x + jitterX));
      const fy = TANK_CONFIG.waterSurfaceY + 2 + Math.random() * 8;
      this.items.push({
        x: fx,
        y: fy,
        vx: (Math.random() - 0.5) * 18,
        vy: type.sinkSpeed * (0.8 + Math.random() * 0.45),
        phase: Math.random() * Math.PI * 2,
        age: 0,
        maxAge: minLife + Math.random() * (maxLife - minLife),
        type,
        onSand: false,
        eaten: false,
      });
      if (scenery && i === 0) {
        scenery.addRipple(fx, 1.0, type.core);
      }
    }
  }

  spawnEatSparkle(x, y, palette) {
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI * 2 * i) / 6 + Math.random() * 0.4;
      const spd = 25 + Math.random() * 35;
      this.sparkles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        palette,
      });
    }
  }

  update(dt, scenery) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const f = this.items[i];
      f.age += dt;
      if (f.eaten || f.age >= f.maxAge) {
        this.items.splice(i, 1);
        continue;
      }

      const floorY = scenery.getSandY(f.x) - 3;
      if (!f.onSand) {
        f.vx *= Math.pow(0.18, dt);
        const wobble = Math.sin(f.age * 3.8 + f.phase) * 12;
        f.x += (f.vx + wobble) * dt;
        f.y += f.vy * dt;
        f.x = Math.max(16, Math.min(scenery.w - 16, f.x));
        if (f.y >= floorY) {
          f.y = floorY;
          f.onSand = true;
        }
      }
    }

    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.sparkles.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= Math.pow(0.08, dt);
      s.vy *= Math.pow(0.08, dt);
    }
  }

  draw(ctx, time) {
    for (const f of this.items) {
      const fade = Math.min(1, (f.maxAge - f.age) / 2.2);
      const pal = { core: f.type.core, glow: f.type.glow };

      if (f.type.id === 'shrimp') {
        // 霓虹豐年蝦：迷你小彎弧
        const wig = Math.sin(time * 12 + f.phase) * 1.4;
        neonStroke(ctx, pal, (c) => {
          c.moveTo(f.x - 4, f.y - 1 + wig);
          c.quadraticCurveTo(f.x, f.y - 3, f.x + 4, f.y + 1 - wig);
        }, 1.5, fade);
      } else if (f.type.id === 'algae') {
        // 發光藍藻：旋轉小菱形
        const r = f.type.radius;
        neonStroke(ctx, pal, (c) => {
          c.moveTo(f.x, f.y - r);
          c.lineTo(f.x + r, f.y);
          c.lineTo(f.x, f.y + r);
          c.lineTo(f.x - r, f.y);
          c.closePath();
        }, 1.3, fade);
      } else {
        // 黃金魚糧：發光圓粒
        neonDot(ctx, pal, f.x, f.y, f.type.radius, fade);
      }
    }

    for (const s of this.sparkles) {
      const a = Math.max(0, s.life / s.maxLife);
      neonDot(ctx, s.palette, s.x, s.y, 1.6 * a + 0.6, a);
    }
  }
}
