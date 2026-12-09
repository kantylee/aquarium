// 魚缸微型生態系統 AI：
// - 15 種生物（含 4 種原創東方賽博生物）進出場輪換與自訂鎖定
// - 煉金藥水變異（⚡電弧超頻 / 👑龍王金冠 / 🌈幻彩超頻）＋星塵拖尾
// - 兩隻變異魚相遇誕生「混色變異魚苗」並緩慢長大！
// - 河豚膨脹、機械章魚噴星光墨雲、海龜換氣、螃蟹撿漏、逗魚光點追逐

import { MUTATIONS, TANK_CONFIG } from '../shared/config.js';
import { computeMatrixForce } from '../shared/species-matrix.js';
import { SPECIES, drawCreature } from './fish-species.js';

const MARINE_MATRIX = {
  tetras: { tetras: 0.85, shark: -0.9, angler: -0.8 },
  goldfish: { goldfish: 0.45, koi: 0.35, shark: -0.85, angler: -0.75 },
  koi: { koi: 0.42, goldfish: 0.3, shark: -0.6 },
  clownfish: { clownfish: 0.55, shark: -0.85, angler: -0.8 },
  angelfish: { angelfish: 0.32, shark: -0.75 },
  seahorse: { seahorse: 0.35, shark: -0.7 },
  jellyfish: { jellyfish: -0.35 },
  shark: { tetras: 0.22, goldfish: 0.18, shark: -0.45 },
  angler: { angler: -0.5, '*': 0.12 },
};

export class Ecosystem {
  constructor(scenery, foodSystem, callbacks = {}) {
    this.scenery = scenery;
    this.food = foodSystem;
    this.onFishAte = callbacks.onFishAte || (() => {});
    this.onSpook = callbacks.onSpook || (() => {});
    this.onMutate = callbacks.onMutate || (() => {});
    this.onBirth = callbacks.onBirth || (() => {});

    this.creatures = [];
    this.totalEaten = 0;
    this.spawnTimer = 1.5;
    this.breedCooldown = 8.0;
    this.autoRotate = true;
    this.maxCreatures = 14;
    this.enabledSpecies = new Set(SPECIES.map((s) => s.id));

    // 首發陣容展示港風賽博原創角色＋經典角色
    const starterIds = ['koi', 'arowana', 'puffer', 'cyber_octo', 'clownfish', 'crab'];
    for (const id of starterIds) {
      this._spawnById(id, true);
    }
  }

  getActiveCreatures() {
    return this.creatures.filter((c) => !c.leaving);
  }

  getSpeciesCounts() {
    const counts = {};
    for (const s of SPECIES) counts[s.id] = 0;
    for (const c of this.creatures) {
      if (!c.leaving) counts[c.spec.id] = (counts[c.spec.id] || 0) + 1;
    }
    return counts;
  }

  setAutoRotate(enabled) {
    this.autoRotate = Boolean(enabled);
    if (this.autoRotate) {
      this.spawnTimer = 1.0;
    } else {
      for (const c of this.creatures) {
        if (!c.manualLeave) c.leaving = false;
      }
    }
  }

  addSpecies(id, insideTank = false) {
    if (this.getActiveCreatures().length >= this.maxCreatures) {
      return { ok: false, reason: `魚缸最多同時容納 ${this.maxCreatures} 隻生物` };
    }
    const created = this._spawnById(id, insideTank);
    if (!created) return { ok: false, reason: '找不到此魚種' };
    this.enabledSpecies.add(id);
    return { ok: true, creature: created };
  }

  removeSpecies(id) {
    const target = this.creatures.find((c) => c.spec.id === id && !c.leaving);
    if (!target) return false;
    target.leaving = true;
    target.manualLeave = true;
    target.leaveDir = target.x > this.scenery.w * 0.5 ? 1 : -1;
    return true;
  }

  applyPreset(speciesIds, { lockCustom = true } = {}) {
    for (const c of this.creatures) {
      c.leaving = true;
      c.manualLeave = true;
      c.leaveDir = c.x > this.scenery.w * 0.5 ? 1 : -1;
    }
    this.autoRotate = !lockCustom;
    this.enabledSpecies = new Set(lockCustom ? speciesIds : SPECIES.map((s) => s.id));
    for (const id of speciesIds.slice(0, this.maxCreatures)) {
      this._spawnById(id, false);
    }
  }

  randomizeTank() {
    const pool = [...SPECIES].sort(() => Math.random() - 0.5);
    const chosen = [];
    let slots = 0;
    for (const s of pool) {
      if (slots + s.slots <= TANK_CONFIG.maxSlots + 1) {
        chosen.push(s.id);
        slots += s.slots;
      }
    }
    this.applyPreset(chosen, { lockCustom: false });
    return chosen;
  }

  _usedSlots() {
    return this.getActiveCreatures().reduce((sum, c) => sum + c.spec.slots, 0);
  }

  _spawnById(id, insideTank = false, overrides = {}) {
    const spec = SPECIES.find((s) => s.id === id);
    if (!spec) return null;

    const w = this.scenery.w;
    const waterTop = TANK_CONFIG.waterSurfaceY + 26;
    const waterBot = this.scenery.h - 74;
    const span = Math.max(120, waterBot - waterTop);

    const fromLeft = Math.random() < 0.5;
    let x = overrides.x ?? (insideTank
      ? 70 + Math.random() * Math.max(120, w - 140)
      : (fromLeft ? -spec.radius - 28 : w + spec.radius + 28));
    let y = overrides.y ?? (waterTop + (spec.layer[0] + Math.random() * (spec.layer[1] - spec.layer[0])) * span);

    if (spec.habit === 'crab') {
      y = this.scenery.getSandY(x) - 10;
    } else if (spec.habit === 'anemone' && insideTank && overrides.x == null) {
      x = this.scenery.anemone.x + (Math.random() - 0.5) * 90;
    } else if (spec.habit === 'seahorse' && insideTank && overrides.x == null) {
      x = w * 0.14 + (Math.random() - 0.5) * 40;
    }

    const dir = insideTank ? (Math.random() < 0.5 ? 1 : -1) : (fromLeft ? 1 : -1);
    const creature = {
      id: `${spec.id}-${Math.random().toString(36).slice(2, 6)}`,
      spec,
      x,
      y,
      vx: dir * spec.speed * 0.7,
      vy: 0,
      facing: dir,
      tilt: 0,
      scale: overrides.scale ?? 1.0,
      targetScale: overrides.targetScale ?? 1.0,
      mutation: overrides.mutation ?? null, // 'volt' | 'crown' | 'prism' | null
      customPalette: overrides.customPalette ?? null,
      customAccent: overrides.customAccent ?? null,
      trail: [],
      trailTimer: 0,
      phase: Math.random() * Math.PI * 2,
      targetX: 80 + Math.random() * Math.max(120, w - 160),
      targetY: y,
      retargetTimer: 1.5 + Math.random() * 3.5,
      stayTimer: 32 + Math.random() * 40,
      leaving: false,
      manualLeave: false,
      leaveDir: Math.random() < 0.5 ? 1 : -1,
      eatenCount: 0,
      belly: 0,
      digestTimer: 0,
      puff: 0,
      puffHold: 0,
      breathTimer: 12 + Math.random() * 14,
      breathing: false,
      spookTimer: 0,
      happyTimer: overrides.happyTimer ?? 0,
    };

    this.creatures.push(creature);
    return creature;
  }

  _trySpawnReplacement() {
    if (!this.autoRotate) return;
    const free = TANK_CONFIG.maxSlots - this._usedSlots();
    if (free <= 0) return;

    const activeIds = new Set(this.getActiveCreatures().map((c) => c.spec.id));
    const candidates = SPECIES.filter(
      (s) => s.slots <= free && !activeIds.has(s.id) && this.enabledSpecies.has(s.id)
    );
    if (candidates.length === 0) return;

    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    this._spawnById(pick.id, false);
  }

  _handleEat(c, foodItem) {
    const s = c.spec;
    foodItem.eaten = true;
    c.eatenCount = Math.min(s.maxFull, c.eatenCount + 1);
    c.digestTimer = 0;
    c.happyTimer = 1.2;
    this.totalEaten += 1;

    if (foodItem.type.isPotion && foodItem.type.mutation) {
      const mutId = foodItem.type.mutation;
      const mut = MUTATIONS[mutId];
      c.mutation = mutId;
      // 喝藥水延長停留時間，讓玩家盡情欣賞變異魚！
      c.stayTimer = Math.max(c.stayTimer, 95);
      this.food.spawnEatSparkle(foodItem.x, foodItem.y, mut.palette, 14);
      this.scenery.addShockwave(c.x, c.y, 0.85, mut.palette);
      this.onMutate(s.name, mutId, `${mut.badge} ${mut.name}`);
    } else {
      this.food.spawnEatSparkle(foodItem.x, foodItem.y, s.palette, 6);
    }

    this.scenery.spawnBubble(c.x + c.facing * 10, c.y - 4, 2.0);
    this.onFishAte(s.name, foodItem.type.id, this.totalEaten);
  }

  _tryMutantBreeding(dt) {
    this.breedCooldown = Math.max(0, this.breedCooldown - dt);
    if (this.breedCooldown > 0) return;

    const active = this.getActiveCreatures();
    if (active.length >= this.maxCreatures) return;

    const mutated = active.filter((c) => c.mutation && c.scale >= 0.9 && c.spec.habit !== 'crab');
    if (mutated.length < 2) return;

    for (let i = 0; i < mutated.length; i++) {
      for (let j = i + 1; j < mutated.length; j++) {
        const a = mutated[i];
        const b = mutated[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 52) {
          this.breedCooldown = 22.0;
          const midX = (a.x + b.x) * 0.5;
          const midY = (a.y + b.y) * 0.5;
          const parentSpec = Math.random() < 0.5 ? a.spec : b.spec;
          const babyMut = a.mutation === b.mutation ? a.mutation : 'prism';
          const mixedPal = a.spec.palette;
          const mixedAcc = b.spec.accent;

          this._spawnById(parentSpec.id, true, {
            x: midX,
            y: midY,
            scale: 0.54,
            targetScale: 0.92,
            mutation: babyMut,
            customPalette: mixedPal,
            customAccent: mixedAcc,
            happyTimer: 1.8,
          });

          this.scenery.addFusionArc(a.x, a.y, b.x, b.y, MUTATIONS[babyMut]?.palette || mixedPal);
          this.food.spawnEatSparkle(midX, midY, MUTATIONS[babyMut]?.palette || mixedPal, 16);
          this.onBirth(`${parentSpec.name}小苗`, babyMut);
          return;
        }
      }
    }
  }

  onGlassTap(x, y, strength = 1.0) {
    this.scenery.addShockwave(x, y, strength);
    let spookedSpecies = null;

    for (const c of this.creatures) {
      const dx = c.x - x;
      const dy = c.y - y;
      const dist = Math.hypot(dx, dy);

      if (c.spec.habit === 'puffer' && dist < 240) {
        c.puffHold = 4.2;
        spookedSpecies = '微光河豚';
      } else if (c.spec.habit === 'octopus' && dist < 240) {
        this.scenery.addInkCloud(c.x, c.y + 8);
        if (!spookedSpecies) spookedSpecies = '機械電子章魚';
      }

      if (dist < 220 && c.spec.habit !== 'jelly') {
        const push = (1 - dist / 220) * 135 * strength + 35;
        const nx = dist > 1 ? dx / dist : (Math.random() < 0.5 ? 1 : -1);
        const ny = dist > 1 ? dy / dist : -0.3;
        c.vx += nx * push;
        if (c.spec.habit !== 'crab') c.vy += ny * push * 0.7;
        c.spookTimer = 1.4;
      }
    }

    if (spookedSpecies) {
      this.onSpook(spookedSpecies);
    }
  }

  getStats() {
    const active = this.getActiveCreatures();
    const fullCount = active.filter((c) => c.eatenCount >= c.spec.maxFull).length;
    const mutatedCount = active.filter((c) => Boolean(c.mutation)).length;
    return {
      creatures: active.length,
      fullCount,
      mutatedCount,
      foodCount: this.food.items.length,
      totalEaten: this.totalEaten,
    };
  }

  update(dt, time) {
    const w = this.scenery.w;
    const waterTop = TANK_CONFIG.waterSurfaceY + 22;
    const waterBot = this.scenery.h - 70;
    const span = Math.max(120, waterBot - waterTop);

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this._trySpawnReplacement();
      this.spawnTimer = 3.2 + Math.random() * 2.5;
    }

    this._tryMutantBreeding(dt);

    const lure = this.scenery.lure;

    for (let i = this.creatures.length - 1; i >= 0; i--) {
      const c = this.creatures[i];
      const s = c.spec;
      const mutBoost = c.mutation ? (MUTATIONS[c.mutation]?.speedBoost || 1.15) : 1.0;

      // 魚苗緩慢長大
      if (c.scale < c.targetScale) {
        c.scale = Math.min(c.targetScale, c.scale + dt * 0.008);
      }

      // 變異星塵尾跡
      if (c.mutation) {
        c.trailTimer -= dt;
        if (c.trailTimer <= 0) {
          c.trailTimer = 0.085;
          c.trail.push({ x: c.x - c.facing * s.radius * 0.5, y: c.y, life: 0.55, maxLife: 0.55 });
          if (c.trail.length > 10) c.trail.shift();
        }
      }
      for (let t = c.trail.length - 1; t >= 0; t--) {
        c.trail[t].life -= dt;
        if (c.trail[t].life <= 0) c.trail.splice(t, 1);
      }

      c.happyTimer = Math.max(0, c.happyTimer - dt);
      c.spookTimer = Math.max(0, c.spookTimer - dt);

      if (c.puffHold > 0) {
        c.puffHold -= dt;
        c.puff = Math.min(1, c.puff + dt * 4.5);
      } else {
        c.puff = Math.max(0, c.puff - dt * 1.1);
      }

      if (c.eatenCount > 0) {
        c.digestTimer += dt;
        if (c.digestTimer >= 9.5) {
          c.digestTimer = 0;
          c.eatenCount = Math.max(0, c.eatenCount - 1);
        }
      }
      const targetBelly = c.eatenCount / s.maxFull;
      c.belly += (targetBelly - c.belly) * Math.min(1, dt * 3.5);
      const isFull = c.eatenCount >= s.maxFull;

      if (this.autoRotate && this.food.items.length === 0 && !c.mutation) {
        c.stayTimer -= dt;
      }
      if (this.autoRotate && c.stayTimer <= 0 && !c.leaving && this.getActiveCreatures().length > 4) {
        c.leaving = true;
        c.leaveDir = c.x > w * 0.5 ? 1 : -1;
      }

      // 1. 尋找飼料或煉金藥水（藥水就算吃飽了也忍不住被吸引！）
      let targetFood = null;
      if (!c.leaving && c.spookTimer <= 0 && s.habit !== 'jelly') {
        let bestScore = Infinity;
        for (const f of this.food.items) {
          if (f.eaten) continue;
          if (isFull && !f.type.isPotion) continue;
          if (s.habit === 'crab' && !f.onSand && f.y < waterBot - 48) continue;
          const d = Math.hypot(f.x - c.x, f.y - c.y);
          const score = d / (f.type.attractiveness || 1);
          if (score < bestScore && d < 350) {
            bestScore = score;
            targetFood = f;
          }
        }
      }

      let desiredVx = c.vx;
      let desiredVy = c.vy;

      if (c.leaving) {
        const exitSpeed = c.manualLeave ? Math.max(85, s.speed * 2.1) : s.speed * 1.05;
        desiredVx = c.leaveDir * exitSpeed;
        desiredVy = Math.sin(time * 2 + c.phase) * 8;
        if (c.x < -s.radius - 70 || c.x > w + s.radius + 70) {
          this.creatures.splice(i, 1);
          continue;
        }
      } else if (s.habit === 'crab') {
        if (targetFood) {
          const dx = targetFood.x - c.x;
          desiredVx = Math.sign(dx) * Math.min(s.chaseSpeed * mutBoost, Math.abs(dx) * 3);
        } else {
          c.retargetTimer -= dt;
          if (c.retargetTimer <= 0 || Math.abs(c.targetX - c.x) < 12) {
            c.targetX = 55 + Math.random() * Math.max(120, w - 110);
            c.retargetTimer = 2.5 + Math.random() * 4.5;
          }
          const dx = c.targetX - c.x;
          desiredVx = Math.abs(dx) < 8 ? 0 : Math.sign(dx) * s.speed * mutBoost;
        }
        desiredVy = 0;
      } else if (s.habit === 'jelly') {
        const pulseLift = Math.max(0, Math.sin(time * 3.0 + c.phase));
        c.retargetTimer -= dt;
        if (c.retargetTimer <= 0) {
          c.targetX = 70 + Math.random() * Math.max(120, w - 140);
          c.targetY = waterTop + (0.18 + Math.random() * 0.48) * span;
          c.retargetTimer = 4 + Math.random() * 5;
        }
        desiredVx = Math.max(-18, Math.min(18, (c.targetX - c.x) * 0.25));
        desiredVy = (c.targetY - c.y) * 0.35 - pulseLift * 18 + 9;
      } else if (targetFood) {
        const dx = targetFood.x - c.x;
        const dy = targetFood.y - c.y;
        const dist = Math.hypot(dx, dy) || 1;
        desiredVx = (dx / dist) * s.chaseSpeed * mutBoost;
        desiredVy = (dy / dist) * s.chaseSpeed * mutBoost;

        if (dist < s.radius * c.scale * 0.72 + 8) {
          this._handleEat(c, targetFood);
        }
      } else if (lure.active && c.spookTimer <= 0 && s.habit !== 'seahorse') {
        const dx = lure.x - c.x;
        const dy = lure.y - c.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist > 34) {
          desiredVx = (dx / dist) * s.chaseSpeed * 0.85 * mutBoost;
          desiredVy = (dy / dist) * s.chaseSpeed * 0.85 * mutBoost;
        } else {
          desiredVx = (-dy / dist) * s.speed * mutBoost;
          desiredVy = (dx / dist) * s.speed * mutBoost;
        }
      } else {
        if (s.habit === 'breather') {
          c.breathTimer -= dt;
          if (c.breathTimer <= 0) c.breathing = true;
        }

        if (c.breathing) {
          desiredVx = c.facing * s.speed * 0.5;
          desiredVy = -s.speed * 1.1;
          if (c.y <= waterTop + 8) {
            c.breathing = false;
            c.breathTimer = 15 + Math.random() * 14;
            this.scenery.addRipple(c.x, 0.75, s.palette.core);
            this.scenery.spawnBubble(c.x + c.facing * 14, c.y + 2, 3.0);
          }
        } else {
          c.retargetTimer -= dt;
          if (c.retargetTimer <= 0 || Math.hypot(c.targetX - c.x, c.targetY - c.y) < 28) {
            if (s.habit === 'anemone') {
              c.targetX = this.scenery.anemone.x + (Math.random() - 0.5) * 165;
            } else if (s.habit === 'kelp' || s.habit === 'seahorse') {
              const anchor = Math.random() < 0.5 ? w * 0.14 : w * 0.85;
              c.targetX = anchor + (Math.random() - 0.5) * 120;
            } else if (s.habit === 'cruiser') {
              c.targetX = c.x > w * 0.5 ? Math.max(75, w * 0.1) : w - Math.max(75, w * 0.1);
            } else {
              c.targetX = 55 + Math.random() * Math.max(120, w - 110);
            }
            c.targetX = Math.max(45, Math.min(w - 45, c.targetX));
            c.targetY = waterTop + (s.layer[0] + Math.random() * (s.layer[1] - s.layer[0])) * span;
            c.retargetTimer = 2.6 + Math.random() * 4.0;
          }

          const dx = c.targetX - c.x;
          const dy = c.targetY - c.y;
          const dist = Math.hypot(dx, dy) || 1;
          const cruise = (isFull ? s.speed * 0.72 : s.speed) * mutBoost;
          desiredVx = (dx / dist) * cruise;
          desiredVy = (dy / dist) * cruise + Math.sin(time * 2.1 + c.phase) * 5;
        }
      }

      // 螃蟹吃食判定
      if (s.habit === 'crab' && targetFood && Math.hypot(targetFood.x - c.x, targetFood.y - c.y) < 22) {
        this._handleEat(c, targetFood);
      }

      // 群體避讓 + 跨物種吸引/排斥力矩陣
      if (!c.leaving && s.habit !== 'crab') {
        const sepWeight = targetFood ? 0.25 : 1.0;
        for (const other of this.creatures) {
          if (other === c || other.spec.habit === 'crab') continue;
          const dx = c.x - other.x;
          const dy = c.y - other.y;
          const minDist = (s.radius * c.scale + other.spec.radius * other.scale) * 1.1;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.1 && dist < minDist) {
            const push = ((minDist - dist) / minDist) * 40 * sepWeight;
            desiredVx += (dx / dist) * push;
            desiredVy += (dy / dist) * push;
          }
        }
        if (!targetFood && c.spookTimer <= 0) {
          const mf = computeMatrixForce(s.id, c.x, c.y, this.creatures, MARINE_MATRIX, {
            rMin: 36,
            rMax: 165,
            strength: 22,
            getId: (o) => o.spec.id,
            skip: (o) => o === c || o.spec.habit === 'crab' || o.leaving,
          });
          desiredVx += mf.fx;
          desiredVy += mf.fy * 0.65;
        }
      }

      const smooth = c.spookTimer > 0 ? 1.8 : (targetFood ? 5.2 : 2.6);
      c.vx += (desiredVx - c.vx) * Math.min(1, dt * smooth);
      c.vy += (desiredVy - c.vy) * Math.min(1, dt * smooth);

      c.x += c.vx * dt;
      c.y += c.vy * dt;

      if (!c.leaving) {
        const margin = Math.min(34, s.radius);
        if (c.x < margin) { c.x = margin; c.vx = Math.abs(c.vx) * 0.5; }
        if (c.x > w - margin) { c.x = w - margin; c.vx = -Math.abs(c.vx) * 0.5; }
      }

      if (s.habit === 'crab') {
        c.y = this.scenery.getSandY(c.x) - 10;
      } else {
        const topLim = TANK_CONFIG.waterSurfaceY + 14;
        const botLim = this.scenery.getSandY(c.x) - s.radius * c.scale * 0.65 - 6;
        if (c.y < topLim) { c.y = topLim; c.vy = Math.abs(c.vy) * 0.3; }
        if (c.y > botLim) { c.y = botLim; c.vy = -Math.abs(c.vy) * 0.3; }
      }

      if (Math.abs(c.vx) > 4) c.facing = c.vx >= 0 ? 1 : -1;
      const targetTilt = Math.max(-0.38, Math.min(0.38, (c.vy / (Math.abs(c.vx) + 40)) * c.facing * 0.7));
      c.tilt += (targetTilt - c.tilt) * Math.min(1, dt * 6);

      // 魚游過時撥動水草與海葵觸手
      if (Math.hypot(c.vx, c.vy) > 12) {
        this.scenery.disturbWater(c.x, c.y, c.vx, c.vy, Math.max(46, s.radius * c.scale * 2.4));
      }
    }
  }

  draw(ctx, time) {
    for (const c of this.creatures) {
      drawCreature(ctx, c, time);
    }
  }
}
