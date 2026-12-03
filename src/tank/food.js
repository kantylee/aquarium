// 飼料與煉金藥水模組：入水光門、搖曳下沉、發光藥水魔珠、被魚吃下觸發變異

import { FOOD_TYPES, TANK_CONFIG } from '../shared/config.js';
import { glowCircle, glowDot, glowStroke } from './glow-draw.js';

export class FoodSystem {
  constructor() {
    this.items = [];
    this.sparkles = [];
  }

  spawn(x, count = 1, foodTypeId = 'pellet', scenery = null) {
    const type = FOOD_TYPES[foodTypeId] || FOOD_TYPES.pellet;
    const [minLife, maxLife] = type.lifetime;
    const worldW = scenery ? scenery.w : TANK_CONFIG.refWidth;

    if (scenery) {
      scenery.addRipple(x, type.isPotion ? 1.25 : 1.0, type.core);
      scenery.addFeedBeam(x, type.core);
    }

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
    }
  }

  spawnEatSparkle(x, y, palette, burstCount = 6) {
    for (let i = 0; i < burstCount; i++) {
      const ang = (Math.PI * 2 * i) / burstCount + Math.random() * 0.4;
      const spd = 25 + Math.random() * (burstCount > 8 ? 65 : 35);
      this.sparkles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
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
      let pal = { core: f.type.core, glow: f.type.glow };

      if (f.type.id === 'potion_prism') {
        const hue = (time * 160 + f.phase * 60) % 360;
        pal = { core: `hsl(${hue}, 100%, 70%)`, glow: `hsl(${hue}, 95%, 36%)` };
      }

      if (f.type.isPotion) {
        // 煉金藥水發光魔珠：核心亮珠 + 外層脈動雙環 + 環繞微光點
        const pulse = f.type.radius + Math.sin(time * 9 + f.phase) * 1.0;
        glowCircle(ctx, pal, f.x, f.y, pulse + 1.5, 1.1, fade * 0.78);
        glowDot(ctx, pal, f.x, f.y, f.type.radius * 0.7, fade);
        const orbAng = time * 6 + f.phase;
        glowDot(
          ctx,
          { core: '#ffffff', glow: pal.core },
          f.x + Math.cos(orbAng) * (pulse + 2.5),
          f.y + Math.sin(orbAng) * (pulse + 2.5),
          1.1,
          fade * 0.9
        );
      } else if (f.type.id === 'algae') {
        const r = f.type.radius;
        glowStroke(ctx, pal, (c) => {
          c.moveTo(f.x, f.y - r);
          c.lineTo(f.x + r, f.y);
          c.lineTo(f.x, f.y + r);
          c.lineTo(f.x - r, f.y);
          c.closePath();
        }, 1.3, fade);
      } else {
        glowDot(ctx, pal, f.x, f.y, f.type.radius, fade);
      }
    }

    for (const s of this.sparkles) {
      const a = Math.max(0, s.life / s.maxLife);
      glowDot(ctx, s.palette, s.x, s.y, 1.7 * a + 0.6, a);
    }
  }
}
